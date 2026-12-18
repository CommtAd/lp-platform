# sakura-shinjuku-sanchome4 — 顧客確認事項

Pilates SAKURA 新宿三丁目店のリニューアル版LP。現行LP `sakura-shinjuku-sanchome2` は上書きせず、
参考LP `ism-azabujuban` の構成・デザインで新規に作成した。

## 公開前にやること（社内）

1. ダッシュボードで枠を作る（slug: `sakura-shinjuku-sanchome4`、業種: fitness）。
   slug を変える場合はフォルダ名・`config.ts` の `slug`・`registry.ts`・`bookedSlugs`・0048 を合わせて直す。
2. `supabase/migrations/0048_sakura_shinjuku_sanchome4_settings.sql` を手動で反映する
   （sanchome2 の Meta Pixel・CVイベント・通知先・自動返信文面を写す）。
3. `npm run check-slug-sync` を通す。

## 顧客に確認したいこと

| # | 項目 | 現状の記載 | 根拠 |
|---|---|---|---|
| 1 | 最寄り出口 | **E1出口**より徒歩3分 | 公式サイトの店舗ページ。現行LPは「C8出口」表記で食い違う |
| 2 | キャンペーン期間・先着10名 | 「OPEN記念・先着10名様限定」をそのまま継続 | 現行LP。オープン（11/1）から1か月半経過しており、継続可否・残数を確認したい |
| 3 | 入会金0円・ソックスの条件 | 現行LPの注記をそのまま使用（体験受講・先着10名が対象） | 現行LP |
| 4 | 「骨格調整」という表現 | FV・見出しで「マシンピラティス×骨格調整」 | 依頼書。公式サイトでは「姿勢改善」中心の表現 |
| 5 | お客様の声 | 公式サイト掲載のSAKURA各店の声3件（新宿三丁目店に限らない旨を注記） | 公式サイト |
| 6 | 「会員様の80%が未経験」 | SAKURA全店の割合として注記 | 公式サイト |
| 7 | 写真・動画の撮影場所 | 店舗内観としては使わず、アクセスは地図で案内 | 支給動画に撮影店舗の記載なし |

## 素材

- 写真・動画はすべて支給ドライブの動画から切り出し（生成画像なし・同じカットの重複なし）。
  切り出し元の動画と秒数は `config.ts` 冒頭のコメントに記載。
- ロゴは公式サイトのSVG。

## 予約枠

- 空き枠は `sakura-shinjuku-sanchome2/config.ts` の `HACOMONO_OPEN_SLOTS`（2026-12-18時点の写し、12/19〜1/7）を共用。
  同じ写しを sanchome2 / sanchome3 も使っている。期限が切れると日付が選べなくなるので、定期的に更新が必要。
- LP経由で入った予約は sanchome2〜4 の3本を合算して除外する（`bookedSlugs`）。
