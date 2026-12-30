# Masterpiece ReST — LP制作の出典（2026-12-21）

指示書「Claude CodeへのLP制作指示書｜Masterpiece ReST｜既存LP修正＋アンケート型LP新規制作」に基づく。

## 制作物

| slug | 役割 | URL（公開後） |
|---|---|---|
| `masterpiece-rest-shindan` | アンケート型LP（YES／NO診断） | https://fitness-lp.commitad.com/masterpiece-rest-shindan |

- 旧LP https://pilates.commitad.com/masterpiece-rest/01/ は別システム（画像スタック＋thanks.php）。**上書きしていない。**
- 指示書A（既存LPのリニューアル版 `masterpiece-rest`）は一旦見送り（2026-12-21 指示）。診断LPのみ制作。
- 診断の質問・結果・FVは `config.ts`、それ以外の訴求・店舗情報・フォーム項目は `content.ts`、部品は `parts.tsx`。

## 文言・情報の出典

| 項目 | 出典 |
|---|---|
| 90分体験 1,000円／マンツーマン＋Posturemake®リカバリー整体 | 指示書 4 |
| 「体験時はマンツーマン、通常は少人数×スクール制」 | 指示書 4・公式HP（REASON.01、最大4人） |
| 悩み・おすすめ・スタジオ選び・違いの表・診断の質問と結果 | 指示書 3・6・7・8（ほぼ原文のまま） |
| ポスチャーメイク®（整える・動かす・鍛える）、ANAグループ新入社員研修に採択（2023年度〜） | 公式HP・旧LP |
| 初回オリエンテーションで個別フォロー、週1回の研修 | 公式HP（REASON.02・03、特徴01） |
| AI姿勢評価システム・足圧測定 | 公式HP（PROGRAM） |
| 月2回・月4回・月8回のコース | 公式HP（PRICE）。金額は載せていない（CONFIRM.md） |
| 住所・駅からの距離・営業時間・定休日・電話・駐車場 | 公式HP（ACCESS） |
| 当日の持ち物（サンクスページ） | 公式HP（FIRST TRIAL） |
| フォーム項目（第1・第2希望の日時、9:00〜20:00） | 旧LPのフォーム |

旧LPの「2回体験」「90%OFF」「入会5大特典」「根本改善」「あらゆる不調を整える」「Before/After（効果を実感）」は使っていない
（指示書 4・11）。

## 写真

| ファイル | 元 |
|---|---|
| fv.jpg | 公式HP `top-reason-img02.jpg`（Googleドライブ「画像素材」にも同名ファイルあり） |
| trial.jpg | 公式HP `top-reason-img01.jpg` |
| group-1.jpg / group-2.jpg | Googleドライブ「画像素材」`top-reason-img04.jpg` / `top-reason-img05.jpg` |
| reformer.jpg | Googleドライブ「画像素材」`top-sec02-img01-01.jpg` |
| group-3.jpg | 公式HP `top-reason-img03.jpg` |
| instructors.jpg | 公式HP `top-sec02-img01-02.jpg` |
| foot-check.jpg | 公式HP `top-sec02-02-img01-01.jpg` |
| studio-3f.jpg / studio-reception.jpg / studio-4f.jpg | 公式HP `top-studio3f-img01/03.jpg` `top-studio4f-img03.jpg` |
| logo.png | 公式HP `logo02.png` |

旧LPの人物写真（MV・悩み・ポスチャーメイクの女性モデル等）は、指示書 9「AI生成感の強い人物画像」に当たる可能性があるため使っていない。

## 計測

| イベント | 発火タイミング | 送り先 |
|---|---|---|
| `diagnosis_start` | 診断で最初に回答したとき | dataLayer |
| `diagnosis_complete`（`diagnosis_result`, `diagnosis_path`） | 診断結果が出たとき | dataLayer |
| `DiagnosisComplete`（`diagnosis_result`） | 同上 | Meta Pixel（trackCustom） |
| `Lead`（clients.meta_cv_event） | 予約フォーム送信成功時（LPForm） | Meta Pixel＋CAPI |
| `trial_reservation_complete`（`lp`, `diagnosis_result`） | サンクスページ表示時（1回） | dataLayer |
| `tel_tap` | 電話番号タップ | submissions |

アンケート型LPからの申し込みは、送信データに `診断結果`（例: `A（Masterpiece ReSTがおすすめの方）`）が入り、通知メールにも載る。

## 修正履歴

- 2026-12-24 お客様指示: 「身体」→「からだ」にひらがな統一／FVの※注記を2行に改行／体験内容を「マンツーマンレッスン ＋ Posturemake®リカバリー整体」の3行表記に変更／スクール制の説明2か所に、シフト制の方向けの振替プランの補足を追加。
- 2026-12-27 お客様指示: 送信者宛の自動返信メールをご指定の文面に変更（`supabase/migrations/0050`、`confirmation_meta.confirmationBody`）。フォーム項目の `name` を変えるときは、メール側の `{{項目名}}` も揃えること。
- 2026-12-30 お客様指示: 年末年始休業（12/29〜1/3）のお知らせを予約フォームに追加し、1/4より前の体験希望日を選べないようにした（`content.ts` の `holiday`。お知らせは1/4に自動で消える）。日曜日も選べないカレンダーに変更（`LPForm` の `closedWeekdays`）。店舗宛メールで希望時間が末尾に離れて出ていたため、フォームの項目名を共通の `time1` / `time2` / `note` に揃えた（`supabase/migrations/0053`）。
