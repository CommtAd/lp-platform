import type { ClientStatus } from "@shared/index";
import type { LPFormField } from "@/components/LPForm";

/**
 * コミットアドforピラティス — 集客シミュレーションLP。
 *
 * 対象: ピラティススタジオのオーナー（BtoB）。Meta広告からのスマホ流入が中心。
 * 導線: 店舗情報入力 → 集客予測を表示 → 同じ画面の下でTimeRex日程予約 → 予約完了。
 *
 * **最終CVは「TimeRex予約完了」（`Schedule`）で、フォーム送信ではない。**
 * フォーム送信では LPForm が `clients.meta_cv_event`（fitness既定 = Lead）を
 * 発火する＝中間指標。広告側の最適化イベントは `Schedule` に向けること。
 * 実装は `SimulationSection.tsx`。
 *
 * **PatternBConfig は使わない。** 参照元（pilates.commitad.com/lp/simulation/）が
 * 「MV → 訴求 → フォーム」だけの極端に短いLPで、パターンBの
 * problem / solution / benefits / advantage / closing を持たないため。
 * 使わないセクションのconfigを残すと「直したのに反映されない」罠になるので、
 * このLP専用の型にしてある。
 *
 * 配色は参照元から継承: ブランドパープル #C88DC2 / CTA緑 #39BA36。
 * ただし #C88DC2 は白地で 2.6:1 しか出ないため、文字・数字には
 * 深いプラム #4A2F47 を使う（`SimulationSection.tsx` の PLUM）。
 */

interface Img {
  src: string;
  /** 画像本来の縦横比（例 "640 / 1225"）。 */
  aspect: string;
}

export interface PilatesConfig {
  slug: string;
  status?: ClientStatus;
  meta: { title: string; description: string; ogpImage?: string };

  /**
   * 参照元の画像をそのまま使う（ページ部分は参照元と完全一致・2026-12-04）。
   * 訴求文言はすべて画像に焼き込まれているので config には持たない。
   * `aspect` は画像の実寸比。ImageSlot は cover なので実寸に合わせてトリミングを防ぐ。
   */
  images: {
    hero: Img;
    /** MVに重ねるCTA画像。 */
    heroCta: Img;
    point: Img;
    banner: Img;
    /** 画面下の追従ボタン。 */
    follow: Img;
  };

  form: {
    heading: string;
    lead: string;
    /** カードを包む帯の煽り。参照元どおり後半（big）を一回り大きくする。 */
    band: { small: string; big: string };
    fields: LPFormField[];
    submitLabel: string;
    disclaimer: string;
    errorMessage: string;
  };

  footer: string;
}

const config: PilatesConfig = {
  slug: "pilates",
  status: "draft",
  meta: {
    title: "ピラティス集客シミュレーション｜コミットアド for ピラティス",
    description:
      "あなたのスタジオなら毎月何件の新規集客が期待できる？店舗情報を入力するだけで、ピラティス専門の集客支援「コミットアド for ピラティス」による集客予測を無料でシミュレーションできます。カンタン30秒。",
    /* 絶対URLで指定する。`metadataBase` が未設定のため、相対パスだと Next.js が
       Vercel の先頭ドメイン（bridal-lp.commitad.com）で解決してしまい、
       フィットネスのLPにブライダルのドメインが出る（本番で実測）。 */
    ogpImage: "https://fitness-lp.commitad.com/clients/pilates/mv.jpg",
  },
  images: {
    /* PC版 mv.jpg（1920x1000）は390pxキャンバスだと焼き込みの見出しが読めないため
       スマホ版を使う。PC版はOGPにだけ使っている。 */
    hero: { src: "/clients/pilates/mv-sp.jpg", aspect: "640 / 1225" },
    heroCta: { src: "/clients/pilates/btn.png", aspect: "660 / 110" },
    point: { src: "/clients/pilates/point-sp.jpg", aspect: "640 / 868" },
    banner: { src: "/clients/pilates/banner-sp.png", aspect: "640 / 596" },
    follow: { src: "/clients/pilates/btn-follow.png", aspect: "660 / 136" },
  },

  form: {
    heading: "ピラティス集客シミュレーション",
    lead: "貴社の店舗についてご入力ください\n入力完了画面で「何件の集客が可能か」を\nご確認いただけます。",
    band: { small: "カンタン", big: "30秒!!" },
    fields: [
      {
        type: "toggle",
        name: "style",
        label: "ピラティスのタイプ",
        required: true,
        columns: 2,
        options: [
          { value: "マットピラティス", label: "マット" },
          { value: "マシンピラティス", label: "マシン" },
          { value: "両方", label: "両方" },
          { value: "その他", label: "その他" },
        ],
      },
      {
        type: "select",
        name: "prefecture",
        label: "店舗のエリア（都道府県）",
        required: true,
        placeholder: "選択してください",
        options: [
          "北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県",
          "茨城県", "栃木県", "群馬県", "埼玉県", "千葉県", "東京都", "神奈川県",
          "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県",
          "岐阜県", "静岡県", "愛知県", "三重県",
          "滋賀県", "京都府", "大阪府", "兵庫県", "奈良県", "和歌山県",
          "鳥取県", "島根県", "岡山県", "広島県", "山口県",
          "徳島県", "香川県", "愛媛県", "高知県",
          "福岡県", "佐賀県", "長崎県", "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県",
        ].map((p) => ({ value: p, label: p })),
      },
      {
        type: "text",
        name: "city",
        label: "市区町村",
        optionalTag: "任意",
        placeholder: "例：渋谷区",
      },
      {
        type: "toggle",
        name: "taiken",
        label: "無料体験の有無",
        required: true,
        columns: 2,
        options: [
          { value: "あり", label: "あり" },
          { value: "なし", label: "なし" },
        ],
      },
      /* 連絡先4項目の前に、入力する意味を伝える説明ブロックを置く。
         文言は営業判断で確定（2026-09-02）。

         **重要: ここで挙げた4項目はLP上の数値では出ない。**
         `forecast()` が見るのは taiken と prefecture だけで、連絡先も市区町村も
         件数を一切動かさない（同じ体験有無・同じ都道府県なら必ず同じ件数が出る）。
         とくに「想定CPA・獲得件数」はLPに一切実装がなく、画面に出るのは
         `forecast()` のレンジだけ。したがってこの4項目は**無料相談で人が提示する
         約束**であり、LPの表示で満たされるものではない。
         この文言のままLPだけを触る場合、実装の追加は不要（表示は変わらない）。
         逆に「入力すると画面の予測が変わる」ように見せたくなったら、先に条件表
         （顧客指定・2026-09-01）の改訂が必要。 */
      {
        type: "note",
        name: "contactNote",
        label: "店舗情報をご入力いただくと、より詳しい集客予測がわかります！",
        body: "入力内容をもとに、あなたの店舗に合わせて",
        items: [
          "店舗に合った集客方法",
          "狙うべきユーザー層",
          "体験予約を増やす改善ポイント",
          "想定CPA・獲得件数",
        ],
        outro: "まで、詳しくチェックできます。",
      },
      /* 連絡先4項目は任意（2026-09-02・顧客指定）。集客予測の算出に必要な入力
         （style / prefecture / taiken）は上でぜんぶ必須にしてあるので、予測は
         連絡先が空でも出せる。氏名とメールは後段の TimeRex 予約フォームが改めて
         必須で取るため、ここで必須にすると二重入力になり、予測を見る前の離脱要因
         になる。入力があれば TimeRex へ自動転記される
         （`SimulationSection.tsx` の guest_* / url_params）。
         **予約まで進まなかった訪問者は連絡先が残らない**点に注意。
         フォーム送信のLeadは件数の指標としてのみ使い、リストとしては使えない。 */
      {
        type: "text",
        name: "company",
        label: "企業名・店舗名",
        optionalTag: "任意",
        placeholder: "例：株式会社コミットアド",
      },
      { type: "text", name: "name", label: "ご担当者名", optionalTag: "任意", placeholder: "例：山田 太郎" },
      { type: "email", name: "email", label: "メールアドレス", optionalTag: "任意", placeholder: "例：info@example.com" },
      { type: "tel", name: "tel", label: "電話番号", optionalTag: "任意", placeholder: "例：0312345678" },
    ],
    submitLabel: "結果を見る",
    disclaimer:
      "ご入力内容は無料相談のご案内にのみ使用します。\n算出される件数は運用実績をもとにした参考値であり、成果を保証するものではありません。",
    errorMessage: "必須項目をご入力ください。",
  },

  footer: "© 2025 rusk Inc.",
};

export default config;
