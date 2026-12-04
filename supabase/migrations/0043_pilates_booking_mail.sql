-- pilates（コミットアド for ピラティス｜集客シミュレーション）の予約をTimeRexから
-- LP内の予約カレンダーに置き換えた（2026-12-04）のに合わせて、通知メールを直す。
--
-- このLPは同じ訪問者から form_submit が2回届く:
--   1. シミュレーション送信（顧客情報＋店舗情報）… 予約は未確定
--   2. 予約カレンダーでの予約（1の内容＋ date1 / time1 / forecast）… 予約確定
-- 2のメールは `confirmation_meta.scheduled` の文面に切り替わる
-- （form-submit の resolveMeta。form_data.date1 があるときだけ上書き）。
--
-- **form-submit の再デプロイが先。** 旧コードは `scheduled` を知らないので、
-- 先にこのSQLだけ流すと予約のメールも「予約は未確定」の文面のまま届く。
--   supabase functions deploy form-submit --no-verify-jwt
--   supabase db query --linked -f supabase/migrations/0043_pilates_booking_mail.sql

update public.clients
set confirmation_meta = coalesce(confirmation_meta, '{}'::jsonb) || '{
  "adminGreeting": "{{name}}様が集客シミュレーションに入力しました。この時点では日程予約は完了していません。予約が確定した場合は「予約確定」の通知が別途届きます。",
  "scheduled": {
    "adminSubject": "【予約確定】{{name}}様から無料相談のご予約が入りました",
    "adminGreeting": "{{name}}様が無料相談を予約しました。打ち合わせ方法（Google MeetのURLなど）をお客様へメールでご案内してください。",
    "confirmationSubject": "【{{clientName}}】無料相談のご予約を承りました",
    "confirmationLines": [
      "この度は、{{clientName}}の",
      "無料相談をご予約いただきありがとうございます。",
      "当日はシミュレーション結果をもとに、さらに詳しい分析結果をお伝えします。",
      "打ち合わせの方法は、担当者より追ってメールでご案内いたします。"
    ],
    "echoHeading": "ご予約内容",
    "formFields": [
      { "name": "date1",      "label": "ご予約日時", "time": "time1" },
      { "name": "company",    "label": "企業名" },
      { "name": "name",       "label": "氏名" },
      { "name": "tel",        "label": "電話番号" },
      { "name": "email",      "label": "メールアドレス" },
      { "name": "forecast",   "label": "獲得見込み" },
      { "name": "style",      "label": "ピラティスのタイプ" },
      { "name": "prefecture", "label": "店舗のエリア（都道府県）" },
      { "name": "city",       "label": "市区町村" },
      { "name": "taiken",     "label": "無料体験の有無" }
    ]
  }
}'::jsonb
where slug = 'pilates';

-- フォームの項目名を参照元に揃えた（企業名・店舗名 → 企業名、ご担当者名 → 氏名）ので、
-- シミュレーション送信のメールのラベルも揃える。
update public.clients
set confirmation_meta = jsonb_set(
  confirmation_meta,
  '{formFields}',
  '[
    { "name": "company",    "label": "企業名" },
    { "name": "name",       "label": "氏名" },
    { "name": "tel",        "label": "電話番号" },
    { "name": "email",      "label": "メールアドレス" },
    { "name": "style",      "label": "ピラティスのタイプ" },
    { "name": "prefecture", "label": "店舗のエリア（都道府県）" },
    { "name": "city",       "label": "市区町村" },
    { "name": "taiken",     "label": "無料体験の有無" }
  ]'::jsonb
)
where slug = 'pilates';

-- 確認用:
--   select confirmation_meta -> 'scheduled' -> 'adminSubject',
--          confirmation_meta -> 'adminGreeting'
--   from public.clients where slug = 'pilates';
