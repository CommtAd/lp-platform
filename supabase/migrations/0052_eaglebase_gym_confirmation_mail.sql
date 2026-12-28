-- eaglebase-gym（EAGLE BASE）の**送信者宛**確認メールを、共通の既定文面
-- （「〜へのお申し込み・お問い合わせを受け付けました。担当より追ってご連絡いたします」だけ）から、
-- お礼・体験の内容・当日の持ち物・お申し込み内容の控えが入った文面にする（2026-12-28 ご依頼「淡白すぎる」）。
--
-- 文面に書いたのはLPとサンクスページに載せている事実だけ（体験の内容、持ち物）。
-- 「ご予約は担当からのご連絡をもって確定」は運用の確認が必要（CONFIRM.md A-8）。
--
-- 使う設定（既存の generic 書式の差し替え部分のみ。店舗宛の通知メールは変えない）:
--   confirmationSubject … 件名
--   confirmationLines   … 本文（宛名「◯◯ 様」は自動で先頭に入る）
--   echoFields / echoHeading … 本文の下に「お申し込み内容（控え）」として入力内容を並べる
--   confirmationFooter  … 末尾の灰色の注記
-- echoFields の項目名は apps/lp/clients/eaglebase-gym/config.ts の reserve.form.fields と一致させる。
--
-- 順序: 先に form-submit をデプロイしてから流す（"list" を知らない版だと、
-- 「体験で相談したいこと」が「ボディメイク,姿勢改善」のようにカンマ区切りのまま出る）。
--   supabase functions deploy form-submit --project-ref iqnpypvlpvhneiveihns
--   supabase db query --linked -f supabase/migrations/0051_eaglebase_gym_admin_mail_labels.sql  （未適用なら）
--   supabase db query --linked -f supabase/migrations/0052_eaglebase_gym_confirmation_mail.sql

update public.clients
set confirmation_meta = coalesce(confirmation_meta, '{}'::jsonb) || '{
  "confirmationSubject": "【EAGLE BASE】体験のお申し込みありがとうございます",
  "confirmationLines": [
    "このたびは、EAGLE BASE の体験にお申し込みいただき、誠にありがとうございます。",
    "お申し込みを受け付けました。",
    "",
    "ご希望の店舗・日時を確認のうえ、担当より順次ご連絡いたします。",
    "ご予約は、担当からのご連絡をもって確定となります。今しばらくお待ちください。",
    "",
    "■ 体験の内容",
    "パーソナルトレーニング1回＋マシンピラティス1回（計2回で1,000円・税込）",
    "",
    "■ 当日の持ち物",
    "運動のできる服装、シューズ、お飲み物をお持ちください。",
    "※体験当日にご入会され、クレジットカードでお支払いされる方は、カードもお持ちください。",
    "",
    "当日お会いできることを、スタッフ一同楽しみにお待ちしております。"
  ],
  "echoHeading": "お申し込み内容（控え）",
  "echoFields": [
    { "name": "name", "label": "お名前" },
    { "name": "kana", "label": "フリガナ" },
    { "name": "tel", "label": "電話番号" },
    { "name": "email", "label": "メールアドレス" },
    { "name": "store", "label": "ご希望の店舗" },
    { "name": "date1", "time": "time1", "label": "第1希望" },
    { "name": "date2", "time": "time2", "label": "第2希望" },
    { "name": "date3", "time": "time3", "label": "第3希望" },
    { "name": "trainer_gender", "label": "トレーナーの性別のご希望" },
    { "name": "experience", "label": "運動経験" },
    { "name": "goals", "label": "体験で相談したいこと", "list": true },
    { "name": "kids", "label": "お子さま連れ", "list": true, "valueLabels": { "お子さま連れで来店予定": "あり" } },
    { "name": "note", "label": "ご質問・ご要望" }
  ],
  "confirmationFooter": "※このメールは送信専用のアドレスからお送りしています。ご返信いただいてもお答えできませんので、ご了承ください。"
}'::jsonb
where slug = 'eaglebase-gym';

-- 確認用:
--   select slug, confirmation_meta - 'adminExtraFields'
--   from public.clients where slug = 'eaglebase-gym';
