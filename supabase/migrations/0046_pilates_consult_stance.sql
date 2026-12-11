-- pilates: 予約時に選ぶ「当日のご相談内容」（まずは分析結果を知りたい／サービスについて
-- 詳しく知りたい）を、担当者が商談前に見られるようにする（2026-12-09・営業指定）。
--
-- 予約の form_data に stance（選んだ文言）と stance_tag（分析希望／サービス希望）が入る。
--   - 予定の件名の頭に【{{stance_tag}}】を付ける（Googleカレンダーを見ただけで分かるように）
--   - カード形式のメールでは日時のすぐ下に太字で出す（bookingCard.leadFields）
--   - 従来形式の formFields にも日時の次に足しておく
-- 反映前の予約は stance_tag を持たないが、件名の空の【】は自動で消える（renderEventSummary）。
--
-- **関数のデプロイが先**:
--   supabase functions deploy form-submit --no-verify-jwt
--   supabase functions deploy booking-manage --no-verify-jwt
--   supabase db query --linked -f supabase/migrations/0046_pilates_consult_stance.sql

update public.clients
set confirmation_meta = jsonb_insert(
  jsonb_set(
    jsonb_set(
      confirmation_meta,
      '{calendar,summary}',
      '"【{{stance_tag}}】【無料相談】{{company}} {{name}}様（コミットアド for ピラティス）"'::jsonb
    ),
    '{scheduled,bookingCard,leadFields}',
    '[{ "name": "stance", "label": "ご相談内容" }]'::jsonb
  ),
  '{scheduled,formFields,1}',
  '{ "name": "stance", "label": "ご相談内容" }'::jsonb
)
where slug = 'pilates';

-- 確認用:
--   select confirmation_meta -> 'calendar' ->> 'summary',
--          confirmation_meta -> 'scheduled' -> 'bookingCard' -> 'leadFields',
--          confirmation_meta -> 'scheduled' -> 'formFields' -> 1
--   from public.clients where slug = 'pilates';
