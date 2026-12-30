-- masterpiece-rest-shindan（Masterpiece ReST 診断LP）の店舗宛通知メールを読みやすくする
-- （2026-12-30 お客様からのご指摘）。
--
-- フォームの項目名を hour1 / hour2 / message から、店舗宛メールの既定書式が拾う
-- time1 / time2 / note に揃えた。これで希望時間が「体験希望日 第一希望: 2027年01月05日 14:00」と
-- 日付の横に並び、ご質問・ご相談内容も所定の行に入る（それまでは英字キーで末尾に出ていた）。
--
--   - adminHideStore: 1店舗のみで常に空欄になる「店舗名」の行を出さない。
--   - confirmationBody: お客様宛メールの差し込みを新しい項目名に合わせる。
--     未送信の項目は空文字になるため、新旧の項目名を並べておけば、LPの反映前後や
--     古いページを開いたままの人からの送信でも時間が抜けない。
--     ダッシュボードで編集された場合に備え、本文全体は上書きせず差し込み部分だけ置き換える。
--
-- form-submit の変更は不要。LPのマージより**先に**流す。
--   supabase db query --linked -f supabase/migrations/0053_masterpiece_rest_shindan_admin_mail.sql

update public.clients
set confirmation_meta = replace(replace(replace(
      confirmation_meta::text,
      '{{date1}} {{hour1}}〜',   '{{date1}} {{time1}}{{hour1}}〜'),
      '{{date2}} {{hour2}}〜',   '{{date2}} {{time2}}{{hour2}}〜'),
      '相談内容：{{message}}',    '相談内容：{{note}}{{message}}')::jsonb
    || '{ "adminHideStore": true }'::jsonb
where slug = 'masterpiece-rest-shindan';

-- 確認用:
--   select confirmation_meta from public.clients where slug = 'masterpiece-rest-shindan';
