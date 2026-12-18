import type { ClientStatus } from "@shared/index";
import type { LPFormField } from "@/components/LPForm";
import type { StyleOption } from "./SimulationSection";
import type { ScheduleConfig } from "./BookingCalendar";
import type { ConsultOption } from "./SimulationSection";

/**
 * コミットアドforピラティス — 集客シミュレーションLP。
 *
 * 対象: ピラティススタジオのオーナー（BtoB）。Meta広告からのスマホ流入が中心。
 * 導線: 店舗情報入力 → 獲得見込みを表示 → 同じ画面の下で日時を選んで予約 → 予約完了。
 *
 * **最終CVは「予約完了」（`Schedule`）で、シミュレーションの送信ではない。**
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
    /** STEP1「ピラティスのタイプは？」。value がそのまま送信値になる。 */
    styles: StyleOption[];
    prefectures: string[];
    /** STEP3「貴社の情報」。ここだけ LPForm が描画・送信する。 */
    contactFields: LPFormField[];
    submitLabel: string;
    errorMessage: string;
  };

  /** 送信後に出す無料相談の予約カレンダー（`BookingCalendar.tsx`）。 */
  schedule: ScheduleConfig;

  /**
   * 予約カレンダーの上で選んでもらう「当日のご相談内容」。商談に来るスタンスを
   * 事前に知るため（2026-12-09・営業指定）。先頭が初期選択。
   * value は予約の form_data.stance にそのまま入り、メールに出る。
   * tag は Google カレンダーの予定の件名の頭に【】で付く（form_data.stance_tag）。
   */
  consult: { heading: string; options: ConsultOption[] };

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

  /* 入力部分は参照元と完全一致（2026-12-04・営業指定）。参照元との差は
     「無料体験の有無」を あり／なし の2択にしている点だけ（`forecast()` が使うため）。
     連絡先4項目は参照元どおり必須。2026-09-02 に一度任意にしたが、予約まで
     進まなかった訪問者の連絡先が残らないため必須に戻した（2026-12-04・営業判断）。 */
  form: {
    heading: "ピラティス集客シミュレーション",
    lead: "貴社の店舗についてご入力ください\n入力完了画面で「何件の集客が可能か」を\nご確認いただけます。",
    band: { small: "カンタン", big: "30秒!!" },
    styles: [
      { value: "マットピラティス", image: "/clients/pilates/step1-opt1.png" },
      { value: "マシンピラティス", image: "/clients/pilates/step1-opt2.png" },
      { value: "その他", image: "/clients/pilates/step1-opt3.png" },
    ],
    prefectures: [
      "北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県",
      "茨城県", "栃木県", "群馬県", "埼玉県", "千葉県", "東京都", "神奈川県",
      "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県",
      "岐阜県", "静岡県", "愛知県", "三重県",
      "滋賀県", "京都府", "大阪府", "兵庫県", "奈良県", "和歌山県",
      "鳥取県", "島根県", "岡山県", "広島県", "山口県",
      "徳島県", "香川県", "愛媛県", "高知県",
      "福岡県", "佐賀県", "長崎県", "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県",
    ],
    contactFields: [
      { type: "text", name: "company", label: "企業名", required: true },
      { type: "text", name: "name", label: "氏名", required: true },
      { type: "email", name: "email", label: "メールアドレス", required: true },
      { type: "tel", name: "tel", label: "電話番号", required: true },
    ],
    submitLabel: "集客数を確認する",
    errorMessage: "送信に失敗しました。時間をおいて再度お試しください。",
  },

  /* 無料相談（オンライン30分）の受付枠。担当者の都合に合わせてここを直す。
     埋まった枠は予約が入った時点で自動的に × になる（get_booked_slots）。 */
  schedule: {
    weekdays: [1, 2, 3, 4, 5],
    open: "10:00",
    close: "19:00",
    slotMinutes: 30,
    /* 予約の後ろ30分は予備として埋める（連続で予約が入ると余裕がないため・2026-12-18 営業指定）。 */
    bufferMinutes: 30,
    leadDays: 1,
    weeks: 4,
    /* 祝日・年末年始。過ぎた日付は消してよい。 */
    closedDates: [
      "2026-12-29", "2026-12-30", "2026-12-31",
      "2027-01-01", "2027-01-02", "2027-01-03", "2027-01-11",
      "2027-02-11", "2027-02-23", "2027-03-22",
    ],
  },

  consult: {
    heading: "当日のご相談内容をお選びください",
    options: [
      /* 2026-12-09 に「まずは分析結果を知りたい」から変更（営業指定）。 */
      { value: "まずはお話を聞いてみる", label: "まずはお話を\n聞いてみる", tag: "お話希望" },
      { value: "サービスについて詳しく知りたい", label: "サービスについて\n詳しく知りたい", tag: "サービス希望" },
    ],
  },

  footer: "© 2025 rusk Inc.",
};

export default config;
