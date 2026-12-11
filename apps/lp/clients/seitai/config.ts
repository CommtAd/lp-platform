import type { ClientStatus } from "@shared/index";
import type { LPFormField } from "@/components/LPForm";
import type { ConsultOption, ResultContent, StyleOption } from "./SimulationSection";
import type { ScheduleConfig } from "./BookingCalendar";

/**
 * コミットアド for 整体 — 集客シミュレーションLP。
 *
 * 対象: 整体院の経営者・オーナー（BtoB）。CVは商談（無料相談の予約）。
 * 導線: 店舗情報入力 → 獲得見込みを表示 → 同じ画面の下で日時を選んで予約 → 予約完了。
 *
 * `pilates/`（コミットアド for ピラティス）を複製して作った（2026-12-09）。
 * 導線・CV設計は pilates と同じで、**最終CVは「予約完了」（`Schedule`）**。
 * フォーム送信で LPForm が撃つ `clients.meta_cv_event`（fitness既定 = Lead）は中間指標。
 *
 * pilates との違い（すべてデザインデータ seitai-sm.psd に合わせたもの）:
 *   - 配色: 生成り × グリーン（帯 #9ABD6B・CTA #38BA36・見出し #65981F）。
 *   - STEP1 は「整体のタイプは？」6択、STEP2 に「前月の体験予約数」（任意）が増える。
 *   - 獲得見込みは pilates のエリア別レンジではなく、デザインどおり一律の文言
 *     （`result.forecast`）。**エリアで件数を出し分ける根拠を受け取っていないため**、
 *     forecast() のような計算は持たない。
 *   - 結果画面がデザインの「30分の打ち合わせ内容」「資料プレゼント」の構成になる。
 *
 * MV・訴求・返金バナーは画像に文言が焼き込まれている（PSDから書き出し）。
 * それらの文言を変えるときは画像の差し替えが必要。結果画面の文言は `result` で変えられる。
 */

interface Img {
  src: string;
  /** 画像本来の縦横比（例 "640 / 1206"）。 */
  aspect: string;
}

export interface SeitaiConfig {
  slug: string;
  status?: ClientStatus;
  meta: { title: string; description: string; ogpImage?: string };

  images: {
    /** MV。CTAボタンも画像に焼き込まれている（`heroCta` の位置に透明リンクを重ねる）。 */
    hero: Img;
    point: Img;
    banner: Img;
  };

  /** MV画像の中のボタンの位置（画像に対する%）。PSD の mv/btn レイヤーの座標から算出。 */
  heroCta: { left: string; top: string; width: string; height: string; label: string };

  form: {
    heading: string;
    lead: string;
    band: { small: string; big: string };
    /** STEP1「整体のタイプは？」。value がそのまま送信値になる。 */
    styleQuestion: string;
    styles: StyleOption[];
    /** STEP2 の見出し。 */
    areaQuestion: string;
    prefectures: string[];
    /** STEP3「貴社の情報」。ここだけ LPForm が描画・送信する。 */
    contactFields: LPFormField[];
    submitLabel: string;
    errorMessage: string;
  };

  /** 送信後の結果画面（デザインの「アンケート/04」）。 */
  result: ResultContent;

  /** 送信後に出す無料相談の予約カレンダー（`BookingCalendar.tsx`）。 */
  schedule: ScheduleConfig;

  /** 予約カレンダーの上で選ぶ「当日のご相談内容」。先頭が初期選択。 */
  consult: { heading: string; options: ConsultOption[] };

  /** 画面下の追従ボタン。 */
  follow: { line1: string; line2: string };

  footer: string;
}

const config: SeitaiConfig = {
  slug: "seitai",
  status: "draft",
  meta: {
    title: "整体集客シミュレーション｜コミットアド for 整体",
    description:
      "あなたの整体院なら毎月何件の体験予約が見込める？店舗情報を入力するだけで、整体院専門の集客支援「コミットアド for 整体」による集客の見込みを無料でシミュレーションできます。カンタン30秒。",
    /* 絶対URLで指定する（相対だと metadataBase 未設定のため別ドメインで解決される）。 */
    ogpImage: "https://fitness-lp.commitad.com/clients/seitai/ogp.jpg",
  },
  images: {
    hero: { src: "/clients/seitai/mv-sp.jpg", aspect: "640 / 1206" },
    point: { src: "/clients/seitai/point-sp.jpg", aspect: "640 / 864" },
    banner: { src: "/clients/seitai/banner-sp.jpg", aspect: "640 / 602" },
  },
  /* mv/btn: x 29〜612, y 902〜1005（画像 640x1206） */
  heroCta: { left: "4.53%", top: "74.79%", width: "91.09%", height: "8.54%", label: "今すぐ集客を始める" },

  form: {
    heading: "整体集客\nシミュレーション",
    lead: "貴社の店舗についてご入力ください\n入力完了画面で「前月の予約数を上回れるか」を\nご確認いただけます。",
    band: { small: "カンタン", big: "30秒!!" },
    styleQuestion: "整体のタイプは？",
    styles: [
      { value: "骨盤矯正", image: "/clients/seitai/step1-kotsuban.png" },
      { value: "姿勢矯正", image: "/clients/seitai/step1-shisei.png" },
      { value: "猫背矯正", image: "/clients/seitai/step1-nekoze.png" },
      { value: "ストレッチ整体", image: "/clients/seitai/step1-stretch.png" },
      { value: "全身整体", image: "/clients/seitai/step1-zenshin.png" },
      { value: "その他", image: "/clients/seitai/step1-other.png" },
    ],
    /* デザインは「物件のエリアは？」だが、他業種テンプレの消し忘れと判断して「店舗」にした。 */
    areaQuestion: "店舗のエリアは？",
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

  /* 結果画面の文言はデザインデータのまま。
     ※「1ヶ月で20件以上の体験予約を確約」「100店舗以上の整体集客支援」「全額返金」は
       デザインデータ記載の内容で、根拠資料はこちらでは未確認（公開前に要確認）。 */
  result: {
    forecast: "体験予約20件以上",
    headline: { small: "体験予約20件以上の", big: "獲得が見込めます！" },
    cta1: "30分で集客方法を聞いてみる",
    howTitle: { before: "この「", em: "20件以上", after: "」を、", line2: "あなたの店舗でどう実現する？" },
    howLead: "シミュレーション結果をもとに、\nあなたの店舗で20件以上の体験予約を\n目指すための集客方法を、\n30分でわかりやすくご共有します！",
    proof: {
      marks: ["100店舗以上の整体集客支援", "蓄積した実績"],
      text: "{0}で\n{1}をもとに、\n広告・予約導線・体験特典まで、\n「まず何を変えるべきか」を\n店舗に合わせて整理します。",
    },
    meetingTitle: "お打ち合わせは30分だけ！",
    meeting: [
      { minutes: "10分", title: "現在の集客状況を確認", text: "現在の体験予約数や集客方法、店舗の状況を簡単にお伺いします。" },
      {
        minutes: "15分",
        title: "あなたの店舗に合った集客方法\nをご提案",
        text: "シミュレーション結果をもとに、広告クリエイティブ・予約導線・体験特典など、具体的な改善方法をご共有します",
      },
      { minutes: "5分", title: "ご質問・ご相談", text: "「自分の店舗ならどうすればいい？」など、気になることをご相談いただけます！" },
    ],
    gift: {
      ribbon: { before: "このページから", em: "日程調整いただいた方", after: "限定！" },
      lead: "下記の内容をまとめた",
      title: "「整体集客改善資料」",
      free: "無料",
      after: "でプレゼントします！",
      image: { src: "/clients/seitai/gift.png", aspect: "380 / 199" },
      items: ["成果につながりやすい広告クリエイティブ", "来店率を高める予約導線", "入会につながる体験特典", "優先すべき改善ポイント"],
    },
    closing: "まずは30分、\nあなたの店舗の集客について一緒に\n整理してみませんか？",
    facts: [
      { label: "所要時間", value: "約30分" },
      { label: "参加方法", value: "オンライン" },
      { label: "費用", value: "無料" },
    ],
    cta2: "日程調整して資料を受け取る",
    illust: { src: "/clients/seitai/result-illust.png", aspect: "302 / 227" },
  },

  /* 無料相談（オンライン30分）の受付枠。pilates と同じ値で仮置き。
     担当者・受付時間が pilates と同じかは未確認（公開前に要確認）。 */
  schedule: {
    weekdays: [1, 2, 3, 4, 5],
    open: "10:00",
    close: "19:00",
    slotMinutes: 30,
    leadDays: 1,
    weeks: 4,
    closedDates: [
      "2026-12-29", "2026-12-30", "2026-12-31",
      "2027-01-01", "2027-01-02", "2027-01-03", "2027-01-11",
      "2027-02-11", "2027-02-23", "2027-03-22",
    ],
  },

  consult: {
    heading: "当日のご相談内容をお選びください",
    options: [
      { value: "まずはお話を聞いてみる", label: "まずはお話を\n聞いてみる", tag: "お話希望" },
      { value: "サービスについて詳しく知りたい", label: "サービスについて\n詳しく知りたい", tag: "サービス希望" },
    ],
  },

  /* デザインは「あなたの式場の集客見込みを」だが、他業種の消し忘れと判断して「店舗」にした。 */
  follow: { line1: "あなたの店舗の集客見込みを", line2: "今すぐシミュレーション" },

  footer: "© 2026 rusk Inc.",
};

export default config;
