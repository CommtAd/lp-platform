-- pilates（コミットアド for ピラティス｜集客シミュレーション）の予約をTimeRexから
-- LP内の予約カレンダーに置き換えた（2026-12-04）のに合わせて、通知メールを直す。
--
-- このLPは同じ訪問者から form_submit が2回届く:
--   1. シミュレーション送信（顧客情報＋店舗情報）… 予約は未確定
--   2. 予約カレンダーでの予約（1の内容＋ date1 / time1 / forecast）… 予約確定
-- 2のメールは `confirmation_meta.scheduled` の文面に切り替わる
-- （form-submit の resolveMeta。form_data.date1 があるときだけ上書き）。
--
-- 2の予約は `confirmation_meta.calendar` により担当者の Google カレンダーに
-- Meet 付きで登録され、Meet のURLが form_data.meet_url としてメールに載る。
-- お客様には Google からも招待メールが届く。
--
-- **反映の順番は docs/google-calendar-booking.md の手順どおり。** 要点:
--   1. Google の secrets を設定（未設定でも壊れないが、予約は「手動で作成してください」になる）
--   2. supabase functions deploy form-submit --no-verify-jwt
--      supabase functions deploy calendar-busy --no-verify-jwt
--   3. supabase db query --linked -f supabase/migrations/0043_pilates_booking_mail.sql
-- 旧コードは `scheduled` / `calendar` を知らないので、3を先に流すと予約のメールも
-- 「予約は未確定」の文面のまま届き、カレンダーにも入らない。

update public.clients
set confirmation_meta = coalesce(confirmation_meta, '{}'::jsonb) || '{
  "adminGreeting": "{{name}}様が集客シミュレーションに入力しました。この時点では日程予約は完了していません。予約が確定した場合は「予約確定」の通知が別途届きます。",
  "calendar": {
    "enabled": true,
    "durationMinutes": 30,
    "summary": "【無料相談】{{company}} {{name}}様（コミットアド for ピラティス）"
  },
  "scheduled": {
    "adminSubject": "【予約確定】{{name}}様から無料相談のご予約が入りました",
    "adminGreeting": "{{name}}様が無料相談を予約しました。Googleカレンダーに Meet 付きの予定を登録し、お客様を招待済みです。",
    "confirmationSubject": "【{{clientName}}】無料相談のご予約を承りました",
    "confirmationLines": [
      "この度は、{{clientName}}の",
      "無料相談をご予約いただきありがとうございます。",
      "当日はシミュレーション結果をもとに、さらに詳しい分析結果をお伝えします。",
      "お時間になりましたら、下記の Google Meet のURLからご参加ください。"
    ],
    "echoHeading": "ご予約内容",
    "formFields": [
      { "name": "date1",      "label": "ご予約日時", "time": "time1" },
      { "name": "meet_url",   "label": "Google Meet" },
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
