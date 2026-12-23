-- マシンピラティススタジオ Calia（カリア）阪急洛西口（新春キャンペーンLP, slug=calia-pilates）の
-- clients 行を作成する。
--
-- LPコードは apps/lp/clients/calia-pilates/。ページ表示（/calia-pilates ルーティング）
-- だけでなく、LPShell が同じ slug で clients 行を引いてタグ注入・noindex・CV転送を行うため、
-- この行が無いとページは200で出るのにタグが一切入らない（days-pilates / bee-pilates-ebisu で
-- 実際に発生した不具合クラス。CLAUDE.md §13 / check-slug-sync 参照）。
-- フォルダ名 calia-pilates と clients.slug を必ず一致させること。
--
-- 予約は外部の hacomono へ遷移する（ページ内フォームなし・FORM_EXEMPT 登録済み）ため、
-- LP側で取れるCVは tel_tap / line_tap だけ。form_submit は使わない。
--
-- 既にダッシュボードで枠を作ってある場合を考慮して `do nothing` にしている。
-- ダッシュボード側の設定（Pixel ID・通知先など）を、このマイグレーションが後から
-- 空で上書きしてしまうのを防ぐため。行が既にあるなら、このファイルは何もしない。
--
-- meta_pixel_id / ga4_id / gtm_id / notify_emails は未設定。広告配信前にダッシュボードから
-- 必ず設定すること。status は draft。公開はダッシュボードの公開ボタンで行う。
--
-- 反映は手動: supabase db query --linked -f supabase/migrations/0049_seed_calia_pilates_client.sql

insert into public.clients (slug, name, status, industry, cv_events)
values (
  'calia-pilates',
  'マシンピラティススタジオ Calia（カリア）阪急洛西口',
  'draft',
  'fitness',
  '{"form_submit": false, "tel_tap": true, "line_tap": true}'::jsonb
)
on conflict (slug) do nothing;

-- 確認用:
--   select slug, name, status, industry, cv_events from public.clients where slug = 'calia-pilates';
