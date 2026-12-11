-- お客様自身による予約の日程変更・キャンセル（Edge Function booking-manage・2026-12-04）。
--
-- 1. get_booked_slots: キャンセルした予約（form_data.booking_status = 'cancelled'）を
--    「埋まった枠」として返さない。日程変更は date1 / time1 をその場で書き換えるので、
--    新しい日時だけが埋まる（変更前の枠は自動で空く）。
--    既存の利用者（sakura-shinjuku-sanchome2/3）の送信は booking_status を持たないので影響なし。
-- 2. pilates: 締め切り（開始の60分前）と、予約完了メールの注記を設定する。
--
-- **関数のデプロイが先**（form-submit がトークンを付け、booking-manage が受ける）:
--   supabase functions deploy form-submit --no-verify-jwt
--   supabase functions deploy booking-manage --no-verify-jwt
--   supabase db query --linked -f supabase/migrations/0045_booking_manage.sql

create or replace function public.get_booked_slots(p_slug text)
returns table (slot_date text, slot_time text)
language sql
security definer
stable
set search_path = public
as $$
  with subs as (
    select s.form_data
    from public.submissions s
    join public.clients c on c.id = s.client_id
    where c.slug = p_slug
      and s.event_type = 'form_submit'
      and s.occurred_at > now() - interval '120 days'
      and coalesce(s.form_data ->> 'booking_status', '') <> 'cancelled'
  ),
  pairs as (
    select form_data ->> 'date1' as d, form_data ->> 'time1' as t from subs
    union
    select form_data ->> 'date2', form_data ->> 'time2' from subs
  )
  select d, t
  from pairs
  where d ~ '^\d{4}-\d{2}-\d{2}$'
    and coalesce(t, '') <> ''
    and d >= to_char(now() at time zone 'Asia/Tokyo', 'YYYY-MM-DD');
$$;

revoke all on function public.get_booked_slots(text) from public;
grant execute on function public.get_booked_slots(text) to anon, authenticated;

-- booking-manage はトークンで1行を引く。件数は少ないが、全件走査を避けるため索引を張る。
create index if not exists submissions_booking_token_idx
  on public.submissions ((form_data ->> 'booking_token'))
  where form_data ? 'booking_token';

update public.clients
set confirmation_meta = jsonb_set(
  jsonb_set(confirmation_meta, '{calendar,changeDeadlineMinutes}', '60'::jsonb),
  '{scheduled,bookingCard,noteLines}',
  '[
    "日程の変更・キャンセルは、開始の1時間前まで「予約の確認・変更・キャンセル」ボタンから行えます。",
    "それ以降は、Googleカレンダーの招待メールからご返信ください。担当者より折り返しご連絡いたします。"
  ]'::jsonb
)
where slug = 'pilates';

-- 確認用:
--   select confirmation_meta -> 'calendar' -> 'changeDeadlineMinutes',
--          confirmation_meta -> 'scheduled' -> 'bookingCard' -> 'noteLines'
--   from public.clients where slug = 'pilates';
