-- sakura-shinjuku-sanchome4（Pilates SAKURA 新宿三丁目店・ism-azabujuban の構成で作り直したリニューアル版LP）に、
-- 現行LP sakura-shinjuku-sanchome2 の計測・通知の設定をそのまま写す。
--
-- 依頼書の「現在のLPのフォーム・予約仕様をそのまま使用する」「広告計測を崩さない」を満たすため。
-- フォームの項目名（name / tel / email / date1 / time1 / date2 / time2 / note）は sanchome2 と同一なので、
-- 送信者宛の控え（confirmation_meta.echoFields）もそのまま使える。
--
--   写すもの: Meta Pixel / CVイベント名 / 計測するCV / GA4・GTM・LINEタグ / ドメイン認証 /
--             店舗宛の通知先 / 送信者宛の文面（confirmation_meta）
--   写さないもの: name・status・industry（ダッシュボードで枠を作ったときの値を使う）
--
-- **先にダッシュボードで slug = sakura-shinjuku-sanchome4 の枠を作ること。**
-- 枠が無いと何も更新しない（0行更新で終わるだけで、エラーにはならない）。
-- 反映は手動: supabase db query --linked -f supabase/migrations/0048_sakura_shinjuku_sanchome4_settings.sql

update public.clients as dst
set meta_pixel_id            = src.meta_pixel_id,
    meta_cv_event            = src.meta_cv_event,
    cv_events                = src.cv_events,
    ga4_id                   = src.ga4_id,
    gtm_id                   = src.gtm_id,
    line_tag_id              = src.line_tag_id,
    meta_domain_verification = src.meta_domain_verification,
    notify_emails            = src.notify_emails,
    confirmation_meta        = src.confirmation_meta
from public.clients as src
where src.slug = 'sakura-shinjuku-sanchome2'
  and dst.slug = 'sakura-shinjuku-sanchome4';
