-- masterpiece-rest-shindan（Masterpiece ReST 診断LP）の**送信者宛**自動返信メールの本文を、
-- お客様指定の文面（2026-12-27）にする。
--
-- それまで confirmation_meta は未設定（{}）で、共通の既定文面だけが届いていた。
--
-- confirmationBody は本文をまるごと差し替える設定で、{{項目名}} に入力値が入る
-- （項目名は apps/lp/clients/masterpiece-rest-shindan/content.ts の formFields と一致）。
-- 診断結果（diagnosis）はお客様宛には出さない。店舗宛の通知には従来どおり載る。
-- 件名と店舗宛の通知メールは変更しない。
--
-- 順序: 先に form-submit をデプロイしてから流す（confirmationBody を知らない版だと無視される）。
--   supabase functions deploy form-submit --project-ref iqnpypvlpvhneiveihns
--   supabase db query --linked -f supabase/migrations/0050_masterpiece_rest_shindan_confirmation.sql

update public.clients
set confirmation_meta = coalesce(confirmation_meta, '{}'::jsonb) || '{
  "confirmationBody": [
    "{{name}}様",
    "",
    "この度は、体験予約にお申し込みいただきありがとうございます。",
    "",
    "お申し込み内容を確認後、担当者よりご連絡させていただきます。",
    "なお、ご連絡の際は以下の電話番号よりお電話させていただきます。",
    "",
    "052-526-7821",
    "070-5447-9452",
    "",
    "このメールは送信専用のメールアドレスから配信しております。",
    "本メールにご返信いただいてもご対応いたしかねますので、あらかじめご了承ください。",
    "",
    "===========",
    "",
    "お問い合わせ内容",
    "",
    "お名前：{{name}} 様",
    "メールアドレス：{{email}}",
    "電話番号：{{tel}}",
    "体験希望日 第一希望：{{date1}} {{hour1}}〜",
    "体験希望日 第二希望：{{date2}} {{hour2}}〜",
    "ご質問・ご相談内容：{{message}}",
    "",
    "==========="
  ]
}'::jsonb
where slug = 'masterpiece-rest-shindan';

-- 確認用:
--   select slug, confirmation_meta -> 'confirmationBody'
--   from public.clients where slug = 'masterpiece-rest-shindan';
