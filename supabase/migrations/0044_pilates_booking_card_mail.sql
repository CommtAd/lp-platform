-- pilates の無料相談予約メールを、rusk-reservation の予約メールと同じ形式
-- （グレー地に白カード・「見出し＋値」の行・黒ボタン1つ）にする（2026-12-04・営業指定）。
--
-- `confirmation_meta.scheduled.bookingCard` を設定すると、日時付きの送信（＝予約）の
-- メールだけがカード形式になる（form-submit の buildCardCustomerMail / buildCardAdminMail）。
--   - お客様宛: 件名「【ご予約完了】{clientName} {日時}」・ボタン「Google Meet に参加する」
--   - 担当者宛: 件名「【新規予約】{name}様 {日時}」・お客様情報カード・ボタン「Google Meet を開く」
-- シミュレーション送信（日時なし）のメールは従来の形式のまま。
--
-- **form-submit の再デプロイが先。**
--   supabase functions deploy form-submit --no-verify-jwt
--   supabase db query --linked -f supabase/migrations/0044_pilates_booking_card_mail.sql

update public.clients
set confirmation_meta = jsonb_set(
  confirmation_meta,
  '{scheduled,bookingCard}',
  '{
    "menu": "オンライン無料相談",
    "durationLabel": "30分",
    "durationMinutes": 30,
    "place": "オンライン（Google Meet）",
    "inputFields": [
      { "name": "company",    "label": "企業名" },
      { "name": "forecast",   "label": "獲得見込み" },
      { "name": "style",      "label": "ピラティスのタイプ" },
      { "name": "prefecture", "label": "店舗のエリア（都道府県）" },
      { "name": "city",       "label": "市区町村" },
      { "name": "taiken",     "label": "無料体験の有無" }
    ],
    "noteTitle": "【予約の変更・キャンセルについて】",
    "noteLines": [
      "日程の変更・キャンセルをご希望の場合は、Googleカレンダーの招待メールからご返信ください。",
      "担当者より折り返しご連絡いたします。"
    ]
  }'::jsonb
)
where slug = 'pilates';

-- 確認用:
--   select confirmation_meta -> 'scheduled' -> 'bookingCard' from public.clients where slug = 'pilates';
