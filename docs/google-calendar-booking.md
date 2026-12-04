# Google カレンダー連携（予約 → 担当者カレンダー＋Google Meet）

LPの予約カレンダーを、担当者1人の Google カレンダーと連動させる仕組み。
最初の利用者は `pilates`（コミットアド for ピラティス）。

## 何が起きるか

1. 予約カレンダーを開くと、担当者のカレンダーで予定が入っている時間が × になる
   （Edge Function `calendar-busy`。返すのは時間帯だけで、件名などは返さない）。
2. 「この日時で予約する」を押すと、`form-submit` が送信の記録より先に、次の順で処理する。
   - Google 上でその時間がまだ空いているかを確かめる。埋まっていたら 409 を返して予約を受けない
   - 担当者のカレンダーに **Google Meet 付きの予定** を作り、お客様を招待する。お客様には Google から招待メールが届く
   - Meet のURLを `form_data.meet_url` として保存し、管理者宛・お客様宛の通知メールにも載せる
3. Google 側で失敗しても予約自体は受け付ける。その場合、管理者宛メールに `calendar_error` が載るので、
   予定と Meet を手動で作る。

有効にするのはクライアントごとで、`clients.confirmation_meta.calendar` が設定の実体
（pilates は `supabase/migrations/0043_pilates_booking_mail.sql`）。

```json
"calendar": { "enabled": true, "durationMinutes": 30, "summary": "【無料相談】{{company}} {{name}}様" }
```

`durationMinutes` は LP の `config.ts` → `schedule.slotMinutes` と必ず揃えること。

## お客様による日程変更・キャンセル

予約完了メールの「予約の確認・変更・キャンセル」ボタンから、お客様が自分で操作できる。
ページは `/{slug}/booking?t=<トークン>`（`apps/lp/app/[slug]/booking`・`clientBookingRegistry`）。
処理は Edge Function `booking-manage` が受ける。

- **トークン**: 予約時に form-submit が `form_data.booking_token` に入れる推測不能な値。
  これを知っている人だけが、その予約を操作できる
- **締め切り**: 開始の `confirmation_meta.calendar.changeDeadlineMinutes` 分前まで（既定60）。
  過ぎるとページに「招待メールからご返信ください」と出る
- **日程変更**: Google の予定を新しい時間へ移す（Meet のURLは変わらない）→ `date1` / `time1` を書き換える →
  変更メールを送る（お客様宛・担当者宛）。変更前の枠は自動で空く
- **キャンセル**: Google の予定を削除する（お客様にも Google から通知）→ `booking_status = "cancelled"` →
  キャンセルメールを送る。`get_booked_slots` はキャンセル済みを返さない（0045）
- ページは LPShell を使わない（広告タグ・ヒートマップを載せない）。検索にも出さない

担当者が Google カレンダー側で予定を動かした・消した場合は、LP側には反映されない
（お客様が変更すると、消えていた予定は作り直される）。

## 初期設定（1回だけ・担当者のGoogleアカウントで行う）

前提: 担当者は Google Workspace のアカウント。同意画面を「内部」にできるので、
審査は不要で、トークンも失効しない。

### 1. Google Cloud で OAuth クライアントを作る

1. https://console.cloud.google.com/ で、会社の Workspace 組織にプロジェクトを作る（既存のものでも可）
2. 「APIとサービス → ライブラリ」で **Google Calendar API** を有効にする
3. 「APIとサービス → OAuth 同意画面」を開き、ユーザーの種類を **内部** にする。アプリ名とサポートメールだけ入れればよい
4. 「APIとサービス → 認証情報 → 認証情報を作成 → OAuth クライアント ID」を開き、
   アプリケーションの種類に **デスクトップ アプリ** を選ぶ
5. 表示された **クライアント ID** と **クライアント シークレット** を控える

### 2. 担当者の許可と Supabase への保存

先に、CommitAd_rusk 組織のアカウントで Supabase CLI にログインしておく（`supabase login`）。
そのうえでリポジトリ直下で実行し、聞かれる順に入力する。

```bash
npx tsx scripts/google-calendar-auth.ts
```

1. 手順1でダウンロードした JSON のパスを入れる（ターミナルにドラッグ＆ドロップで可）。
   JSON が無ければ空のまま Enter を押し、クライアントIDとシークレットを手入力する（シークレットは画面に表示されない）
2. ブラウザが開くので、**予約を入れたいカレンダーの持ち主（担当者本人）** でログインし、すべて許可する
3. 予約を入れるカレンダーを聞かれる。メインカレンダーなら空のまま Enter、共有カレンダーなら
   そのカレンダーID（`xxxx@group.calendar.google.com`）を入れる
4. 「保存しますか？」で `y` を入れると、`supabase secrets set` まで自動で実行される

リフレッシュトークンは画面に出ず、Supabase へ直接渡される。

### 3. 関数をデプロイし、設定を流す（この順番で）

```bash
supabase functions deploy form-submit --no-verify-jwt
supabase functions deploy calendar-busy --no-verify-jwt
supabase db query --linked -f supabase/migrations/0043_pilates_booking_mail.sql
```

### 4. 確認

```bash
curl "https://iqnpypvlpvhneiveihns.supabase.co/functions/v1/calendar-busy?slug=pilates&from=2026-12-07T00:00:00%2B09:00&to=2026-12-14T00:00:00%2B09:00"
```

`{"busy":[...]}` が返り、担当者の予定の時間帯が入っていれば成功。
その後、LPから自分のメールアドレスで1件予約し、次の3点を確かめる。

- 担当者のカレンダーに Meet 付きの予定が入る
- 自分のアドレスに Google の招待メールと、予約確定メールが届く
- 予約した枠が × になる

確認できたら、テスト予約はカレンダーから削除する。

## 止めたいとき

`confirmation_meta.calendar.enabled` を `false` にする。予約カレンダーは
LPで入った予約だけを × にする動きに戻り、Meet の自動発行も止まる。

## 注意

- `calendar-busy` が返すのは時間帯だけ。それでも「担当者がいつ忙しいか」は外から見えるので、
  `enabled` にするのは自社の担当者カレンダーに限る。
- トークンを発行した担当者が退職・権限変更したら、別の担当者で手順2をやり直す。
- 予定を担当者がカレンダーで削除・移動しても、LPの通知メールやダッシュボードには反映されない。
