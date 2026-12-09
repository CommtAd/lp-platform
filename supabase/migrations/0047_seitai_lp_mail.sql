-- seitai（コミットアド for 整体｜整体集客シミュレーション）の通知メール・予約設定（2026-12-09）。
--
-- LPは pilates の複製で、同じ訪問者から form_submit が2回届く:
--   1. シミュレーション送信（顧客情報＋店舗情報）… 予約は未確定
--   2. 予約カレンダーでの予約（1の内容＋ date1 / time1 / forecast / stance）… 予約確定
-- 2のメールは `scheduled` の文面（カード形式 `bookingCard`）に切り替わる。
-- 仕組みは pilates の 0024 / 0025 / 0043 / 0044 / 0045 / 0046 と同じで、
-- それらを流し終えた pilates の最終形を、整体の項目・文言で1本にまとめている。
--
-- **前提: ダッシュボードで slug = 'seitai' の枠を作ってから流す**（行が無いと何も更新されない）。
--   業種（industry）は fitness を選ぶ（公開ドメインが fitness-lp.commitad.com のため）。
--   notify_emails（担当者宛通知の宛先）はダッシュボードで設定する。空だと誰にも届かない。
--
-- **要確認: Google カレンダー連携の担当者は pilates と共通**（secrets が1組しかない）。
--   整体の商談を別の担当者が受けるなら、`calendar.enabled` を false にして流し、
--   予定は手動で作る運用にすること（予約自体は受け付けられる）。
--
-- 反映（Edge Function は pilates で反映済みのため、デプロイは不要）:
--   supabase db query --linked -f supabase/migrations/0047_seitai_lp_mail.sql

update public.clients
set confirmation_meta = coalesce(confirmation_meta, '{}'::jsonb) || '{
  "adminSubject": "{{name}}様が整体集客シミュレーションに入力しました（予約は未確定）",
  "adminGreeting": "{{name}}様が整体集客シミュレーションに入力しました。この時点では日程予約は完了していません。予約が確定した場合は「予約確定」の通知が別途届きます。",
  "confirmationSubject": "【{{clientName}}】整体集客シミュレーションのご利用ありがとうございます。",
  "confirmationLines": [
    "この度は、{{clientName}}の",
    "整体集客シミュレーションをご利用いただきありがとうございます。",
    "担当より追ってご連絡いたしますので、今しばらくお待ちください。"
  ],
  "formFields": [
    { "name": "company",    "label": "企業名" },
    { "name": "name",       "label": "氏名" },
    { "name": "tel",        "label": "電話番号" },
    { "name": "email",      "label": "メールアドレス" },
    { "name": "style",      "label": "整体のタイプ" },
    { "name": "prefecture", "label": "店舗のエリア（都道府県）" },
    { "name": "city",       "label": "市区町村" },
    { "name": "taiken",     "label": "無料体験の有無" },
    { "name": "last_month", "label": "前月の体験予約数" }
  ],
  "calendar": {
    "enabled": true,
    "durationMinutes": 30,
    "changeDeadlineMinutes": 60,
    "summary": "【{{stance_tag}}】【無料相談】{{company}} {{name}}様（コミットアド for 整体）"
  },
  "scheduled": {
    "adminSubject": "【予約確定】{{name}}様から無料相談のご予約が入りました",
    "adminGreeting": "{{name}}様が無料相談を予約しました。Googleカレンダーに Meet 付きの予定を登録し、お客様を招待済みです。",
    "confirmationSubject": "【{{clientName}}】無料相談のご予約を承りました",
    "confirmationLines": [
      "この度は、{{clientName}}の",
      "無料相談をご予約いただきありがとうございます。",
      "当日はシミュレーション結果をもとに、あなたの店舗に合った集客方法をご共有します。",
      "お時間になりましたら、下記の Google Meet のURLからご参加ください。"
    ],
    "echoHeading": "ご予約内容",
    "formFields": [
      { "name": "date1",      "label": "ご予約日時", "time": "time1" },
      { "name": "stance",     "label": "ご相談内容" },
      { "name": "meet_url",   "label": "Google Meet" },
      { "name": "company",    "label": "企業名" },
      { "name": "name",       "label": "氏名" },
      { "name": "tel",        "label": "電話番号" },
      { "name": "email",      "label": "メールアドレス" },
      { "name": "forecast",   "label": "獲得見込み" },
      { "name": "style",      "label": "整体のタイプ" },
      { "name": "prefecture", "label": "店舗のエリア（都道府県）" },
      { "name": "city",       "label": "市区町村" },
      { "name": "taiken",     "label": "無料体験の有無" },
      { "name": "last_month", "label": "前月の体験予約数" }
    ],
    "bookingCard": {
      "menu": "オンライン無料相談",
      "durationLabel": "30分",
      "durationMinutes": 30,
      "place": "オンライン（Google Meet）",
      "leadFields": [
        { "name": "stance", "label": "ご相談内容" }
      ],
      "inputFields": [
        { "name": "company",    "label": "企業名" },
        { "name": "forecast",   "label": "獲得見込み" },
        { "name": "style",      "label": "整体のタイプ" },
        { "name": "prefecture", "label": "店舗のエリア（都道府県）" },
        { "name": "city",       "label": "市区町村" },
        { "name": "taiken",     "label": "無料体験の有無" },
        { "name": "last_month", "label": "前月の体験予約数" }
      ],
      "noteTitle": "【予約の変更・キャンセルについて】",
      "noteLines": [
        "日程の変更・キャンセルは、開始の1時間前まで「予約の確認・変更・キャンセル」ボタンから行えます。",
        "それ以降は、Googleカレンダーの招待メールからご返信ください。担当者より折り返しご連絡いたします。"
      ]
    }
  }
}'::jsonb
where slug = 'seitai';

-- 確認用:
--   select slug, confirmation_meta -> 'calendar', confirmation_meta -> 'scheduled' -> 'bookingCard'
--   from public.clients where slug = 'seitai';
