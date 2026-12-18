import type { ClientStatus } from "@shared/index";
import type { LPFormField } from "@/components/LPForm";
import { HACOMONO_OPEN_SLOTS, SLOTS_SNAPSHOT_LAST_DATE } from "../sakura-shinjuku-sanchome2/config";

/**
 * Pilates SAKURA 新宿三丁目店 — Meta広告用LP（`ism-azabujuban` の構成・デザインを踏襲したリニューアル版）。
 *
 * 依頼: 「Pilates SAKURA 新宿三丁目店｜LPリニューアル依頼」（2026-12-18）
 *   現状LP `sakura-shinjuku-sanchome2` は上書きせず、別slugの新規LPとして作る。
 *   参考LP `ism-azabujuban` のセクション順・見せ方をベースに、写真・文言・配色をSAKURAに置き換える。
 *
 * 予約フォーム・計測は現状LP（sakura-shinjuku-sanchome2）の仕様をそのまま引き継ぐ:
 *   - フォームの項目名（name / tel / email / date1 / time1 / date2 / time2 / note）は同一。
 *     自動返信メールの控え（confirmation_meta.echoFields）がこの名前で項目を拾うため、変えないこと。
 *   - 日時の選択肢は現状LPと同じ hacomono 空き枠の写し（HACOMONO_OPEN_SLOTS。1か所で管理）。
 *   - 送信後は /{slug}/thanks（thanks.tsx）へ遷移。CVイベントは LPForm が送信時に撃つ（ダッシュボードの設定に従う）。
 *   - MetaピクセルID・通知先メール・自動返信の文面はダッシュボード（clients 行）側。コードには書かない。
 *
 * 掲載情報の出典:
 *   - 公式店舗ページ https://sakura-pilates.jp/studios/shinjuku-sanchome/（2026-12-18 確認）
 *     住所・E1出口徒歩3分・営業時間・定休日・料金・体験の流れ・道順・FAQ・インストラクター全員女性
 *   - 公式 https://sakura-pilates.jp/concept/ ・ /reviews/（コンセプト文・お客様の声）
 *   - キャンペーン（先着10名・3大特典・通常価格・注記）は現状LP sakura-shinjuku-sanchome2 の記載どおり
 *   - 「マシンピラティス×骨格調整」「女性専用」「完全マンツーマン」は依頼書の訴求内容
 */

/** 写真1枚。`src` が空ならプレースホルダが出る。 */
export interface Slot {
  placeholder: string;
  src?: string | null;
  /** 切り抜き位置（object-position）。既定 "center"。 */
  position?: string;
  /** 枠の高さ(px)。省略時はセクション既定の高さ。 */
  height?: number;
}

export interface SakuraRenewalConfig {
  slug: string;
  status?: ClientStatus;
  meta: { title: string; description: string; ogpImage?: string };

  header: { logo: string; brand: string; lines: { label: string; value: string }[] };
  offerBar: { text: string; sub: string };

  fv: {
    video: string;
    motion: string;
    poster: string;
    alt: string;
    catchTop: string;
    store: string;
    catchLines: [string, string];
    lead: string;
    offer: {
      label: string;
      trial: { name: string; was: string; price: string };
      rows: { name: string; was?: string; value: string; unit?: string }[];
    };
    tags: string[];
  };

  stats: {
    heading: string;
    items: { pre: string; num: string; unit: string }[];
    media: string;
    notes: string[];
  };

  worry: { heading: string; items: string[]; closingPre: string; closingHighlight: string };

  trial: {
    eyebrow: string;
    headingPre: string;
    was: string;
    headingHighlight: string;
    lead: string;
    photos: [Slot, Slot];
    items: { title: string; body: string }[];
    notes: string[];
  };

  campaign: {
    ribbonEn: string;
    ribbonJa: string;
    heading: string;
    perks: { no: string; name: string; was?: string; value: string; unit?: string }[];
    plansHeading: string;
    plans: { name: string; detail: string; price: string; per: string }[];
    perLesson: { label: string; formula: string; price: string; unit: string };
    benefitsHeading: string;
    benefits: { title: string; body: string }[];
    notes: string[];
  };

  method: {
    eyebrow: string;
    heading: string;
    img: Slot;
    body: string;
    focusHeading: string;
    focus: { title: string; area: string }[];
    machinesHeading: string;
    machines: { en: string; ja: string; body: string; img: Slot }[];
    note: string;
  };

  message: { eyebrow: string; quote: string; sub: string; body: string };

  system: { eyebrow: string; heading: string; img: Slot; badge: string; body: string; note: string };

  tebura: { heading: string; body: string; scenes: string[]; img: Slot; note: string };

  reasons: {
    heading: string;
    items: { num: string; img: Slot; title: string; body: string; note?: string }[];
    ctaSub: string;
  };

  voices: {
    heading: string;
    items: { title: string; comment: string; meta: string }[];
    notes: string[];
  };

  flow: { heading: string; steps: { title: string; body: string }[]; note: string };

  faq: { heading: string; items: { q: string; a: string }[] };

  access: {
    heading: string;
    name: string;
    address: string;
    hours: string;
    holiday: string;
    station: string;
    routeHeading: string;
    route: string[];
    /** ビル名を付けると Google 側で特定できずピンが立たないので番地まで（sakura-shinjuku-sanchome2 で確認済み）。 */
    mapQuery: string;
  };

  form: {
    eyebrow: string;
    heading: string;
    lead: string;
    photo: Slot;
    fields: LPFormField[];
    submitLabel: string;
    microcopy: string;
    disclaimer: string;
    errorMessage: string;
    thanks: { heading: string; body: string };
    /** LPで予約が入った枠を除外するときに参照するLP（同じ店舗の別LPも含める）。 */
    bookedSlugs: string[];
  };

  /** 特典の注記。0円を出すブロックには必ず添える。 */
  perkNotes: string[];
  cta: { text: string; sub: string };
  sticky: { note: string; offers: string[] };
  footer: { lines: string[] };
}

const IMG = "/clients/sakura-shinjuku-sanchome4";

/* ── 予約フォームの時間（現状LPと同じ仕様） ── */
const toOptions = (times: string[]) => times.map((t) => ({ value: t, label: `${t}〜` }));
const SLOT_OPTIONS_BY_DATE = Object.fromEntries(
  Object.entries(HACOMONO_OPEN_SLOTS).map(([d, times]) => [d, toOptions(times)]),
);
const timeField = (dateField: string) => ({
  dateField,
  // 写していない日付は選択肢なし（満席扱い）。
  weekday: [],
  weekend: [],
  byDate: SLOT_OPTIONS_BY_DATE,
});

/** 特典の注記（現状LP sakura-shinjuku-sanchome2 の `notes` と同じ文言）。 */
const PERK_NOTES = [
  "※特典はOPEN記念キャンペーン期間中に体験レッスンを受講された、先着10名様が対象です。",
  "※金額はすべて税込です。特典の詳しい適用条件は体験時にご案内します。",
];

/**
 * 写真・動画はすべて SAKURA の撮影動画（依頼書の素材フォルダ
 * drive.google.com/drive/folders/1gwBxbvyjFMpZId2lTMrcKPvMH6tRtgyS）から切り出したもの。AI生成・加工なし。
 * ファイル ← 元動画（秒）:
 *   fv.mp4（12.9秒・無音・780x720＝表示390x360の2倍）← リフォーマー⑦(16.6s) → リフォーマー⑥(19.2s) → チェア②(23.4s) → タワー②(11.2s)
 *     を3.6秒ずつ0.5秒のクロスフェードでつなぎ、末尾は先頭カットへ戻す（ループの継ぎ目が出ない）。
 *     fv-poster.jpg は先頭フレーム、fv-motion.webp は自動再生を止められた端末用の同内容の動く画像（8fps）。
 *   trial-counsel   ← カウンセリングシーン①（28.1s）
 *   trial-check     ← 立ち姿-姿勢評価シーン④（25.8s）
 *   method          ← リフォーマー-レッスン動画②（13.6s）
 *   machine-reformer← リフォーマー-レッスン動画①（8.9s）
 *   machine-chair   ← チェア-レッスン動画③（2.45s）
 *   machine-tower   ← タワー-レッスン動画①（16.9s）
 *   booking         ← リフォーマー-レッスン動画⑧（8.5s）
 *   tebura          ← 来店シーン②（14.6s）
 *   reason-1        ← リフォーマー-レッスン動画⑩（26.7s）
 *   reason-2        ← レッスン後IRと楽しそうなシーン③（6.5s・自撮りの鏡像を左右反転して文字を正像に戻した）
 *   reason-3        ← バンザイ-姿勢評価シーン①（1.8s）
 *   reason-4        ← リフォーマー-レッスン動画⑨（10.3s）
 *   reason-5        ← 来店出迎えシーン（3.4s）
 *   closing         ← IR2ショット（3.0s・同上、左右反転）
 *   ogp.jpg         ← リフォーマー-レッスン動画⑦ (2)（13.5s・横位置）
 * 顔のアップのカット（タワー-レッスン動画④⑤）は使わない（現状LPのMV制作時の顧客指示）。
 * 撮影場所が新宿三丁目店かは未確認のため、店舗の案内（アクセス）には写真を使わず地図にしている。
 */
const config: SakuraRenewalConfig = {
  slug: "sakura-shinjuku-sanchome4",
  status: "draft",
  meta: {
    title: "Pilates SAKURA 新宿三丁目店｜女性専用・完全マンツーマンのマシンピラティス｜体験0円・入会金0円",
    description:
      "新宿三丁目駅徒歩3分。女性専用・完全マンツーマンのマシンピラティス×骨格調整「Pilates SAKURA 新宿三丁目店」。OPEN記念・先着10名様限定で、体験レッスン（通常5,500円）0円・入会金（通常33,000円）0円・ピラティスソックスプレゼント。",
    // 相対パスだと metadataBase が別ドメインに解決されるため絶対URLで固定する。
    ogpImage: "https://fitness-lp.commitad.com/clients/sakura-shinjuku-sanchome4/ogp.jpg",
  },

  header: {
    logo: `${IMG}/logo.svg`,
    brand: "Pilates SAKURA",
    lines: [
      { label: "新宿三丁目駅", value: "徒歩3分" },
      { label: "営業時間", value: "8:00〜21:30" },
    ],
  },

  offerBar: {
    text: "＼ OPEN記念・先着10名様限定 ／",
    sub: "体験レッスン0円・入会金0円・ピラティスソックスプレゼント",
  },

  fv: {
    video: `${IMG}/fv.mp4`,
    motion: `${IMG}/fv-motion.webp`,
    poster: `${IMG}/fv-poster.jpg`,
    alt: "リフォーマーやチェアで、インストラクターとマンツーマンでレッスンする女性",
    catchTop: "新宿三丁目駅 徒歩3分｜女性専用×完全マンツーマン",
    store: "Pilates SAKURA 新宿三丁目店",
    catchLines: ["マシンピラティス×骨格調整で", "姿勢とボディラインを整える"],
    lead: "一人ひとりの身体の状態に合わせて、\n担当インストラクターがマンツーマンで指導します。",
    offer: {
      label: "OPEN記念・先着10名様限定の3大特典",
      trial: { name: "60分体験レッスン", was: "通常5,500円", price: "0" },
      rows: [
        { name: "入会金", was: "通常33,000円", value: "0", unit: "円" },
        { name: "ピラティスソックス", value: "プレゼント" },
      ],
    },
    tags: ["女性専用", "完全マンツーマン", "初心者歓迎"],
  },

  stats: {
    heading: "はじめての方が中心のスタジオです",
    items: [
      { pre: "ピラティス未経験から\n始めた会員様", num: "80", unit: "%" },
      { pre: "スタジオも\nインストラクターも", num: "全員", unit: "女性" },
    ],
    media: "全米スポーツ医学協会の有資格者が監修したプログラム",
    notes: ["※SAKURA全店の会員様に占める割合です。"],
  },

  worry: {
    heading: "こんなお悩み、\nありませんか？",
    items: [
      "猫背・巻き肩・反り腰が気になる",
      "筋肉質にならずにボディラインを整えたい",
      "お腹・お尻・脚を引き締めたい",
      "むくみや冷え、身体の硬さが気になる",
      "運動が苦手で、自分にできるか不安",
      "人目を気にせず、自分のペースで続けたい",
    ],
    closingPre: "そのお悩み、",
    closingHighlight: "マシンピラティス×骨格調整で。",
  },

  trial: {
    eyebrow: "TRIAL LESSON",
    headingPre: "60分の体験レッスンが",
    was: "通常5,500円",
    headingHighlight: "0円",
    lead: "カウンセリングから姿勢のチェック、\nマシンピラティスまで。\n入会後と同じマンツーマンのレッスンです。",
    photos: [
      { placeholder: "カウンセリングの様子", src: `${IMG}/trial-counsel.webp` },
      { placeholder: "立ち姿の姿勢チェック", src: `${IMG}/trial-check.webp` },
    ],
    items: [
      {
        title: "カウンセリング",
        body: "お悩みや、なりたい身体のイメージを伺い、その日のメニューをご提案します。",
      },
      {
        title: "姿勢・身体の状態をチェック",
        body: "立ち姿や腕の上がり方などから、骨格のバランスや身体のクセを一緒に確認します。",
      },
      {
        title: "マシンピラティス",
        body: "リフォーマーなどの専用マシンで、インストラクターがマンツーマンで一つひとつの動きをサポートします。",
      },
    ],
    notes: [
      "※所要時間は、お着替えやプランのご説明を含めて60分です。",
      "※体験レッスンでは、ウェアと靴下を無料でお貸しします。",
    ],
  },

  campaign: {
    ribbonEn: "Open Campaign",
    ribbonJa: "OPEN記念・先着10名様限定",
    heading: "今だけの\n豪華3大特典",
    perks: [
      { no: "特典1", name: "体験レッスン", was: "通常5,500円", value: "0", unit: "円" },
      { no: "特典2", name: "入会金", was: "通常33,000円", value: "0", unit: "円" },
      { no: "特典3", name: "ピラティスソックス", value: "プレゼント" },
    ],
    plansHeading: "料金プラン（税込）",
    plans: [
      { name: "月4回コース", detail: "毎月1日〜末日に4回", price: "33,000円/月", per: "8,250円" },
      { name: "月8回コース", detail: "毎月1日〜末日に8回", price: "63,800円/月", per: "7,975円" },
      { name: "回数券8枚", detail: "有効期限内に8回", price: "70,400円", per: "8,800円" },
    ],
    perLesson: {
      label: "月8回コースなら",
      formula: "マンツーマンレッスンが1回あたり",
      price: "7,975",
      unit: "円",
    },
    benefitsHeading: "続けやすい仕組み",
    benefits: [
      {
        title: "月額制は、回数を繰り越せます",
        body: "月額制のコースは、使いきれなかった回数を制限なく翌月以降に繰り越せます。",
      },
      {
        title: "予約の変更は前日21時まで",
        body: "レッスンは予約ページから事前に予約。前日の21時までなら変更できます。",
      },
      {
        title: "ウェアのレンタルあり",
        body: "トップス・パンツ・靴下を各330円でお貸しします（体験時は無料）。",
      },
    ],
    notes: [
      ...PERK_NOTES,
      "※お支払いはクレジットカード決済・銀行振込に対応しています。",
    ],
  },

  method: {
    eyebrow: "METHOD",
    heading: "マシンピラティス×骨格調整",
    img: { placeholder: "リフォーマーでのレッスン", src: `${IMG}/method.webp`, height: 440 },
    body: "体重を落とすだけのボディメイクではなく、習慣になっている身体の使い方を見直し、奥深いところから鍛えていくのがSAKURAのレッスンです。姿勢のチェックで骨格のバランスや身体のクセを確かめ、専用マシンのスプリングで正しい位置へ導きながら、しなやかで美しいボディラインを目指します。",
    focusHeading: "こんなお悩みに",
    focus: [
      { title: "姿勢", area: "猫背・巻き肩\n反り腰" },
      { title: "ボディライン", area: "お腹・お尻\n脚" },
      { title: "不調", area: "むくみ・冷え\n肩こり" },
    ],
    machinesHeading: "3種類のマシンを使い分けます",
    machines: [
      {
        en: "Reformer",
        ja: "リフォーマー",
        body: "スライドする台とスプリングの負荷で、寝た姿勢・座った姿勢から全身を動かします。",
        img: { placeholder: "リフォーマーのレッスン", src: `${IMG}/machine-reformer.webp` },
      },
      {
        en: "Chair",
        ja: "チェア",
        body: "コンパクトな台とペダルを使い、座る・立つ姿勢でバランスを整えます。",
        img: { placeholder: "チェアのレッスン", src: `${IMG}/machine-chair.webp` },
      },
      {
        en: "Tower",
        ja: "タワー",
        body: "壁面のバーとスプリングを使い、伸ばす動きもしっかりサポートします。",
        img: { placeholder: "タワーのレッスン", src: `${IMG}/machine-tower.webp` },
      },
    ],
    note: "※効果には個人差があります。",
  },

  message: {
    eyebrow: "CONCEPT",
    quote: "いつからでも、\nいつまでも、\n心と身体を美しく。",
    sub: "桜の花言葉は「優美、精神美、円熟した美」",
    body: "SAKURAは、何歳からでも身体と心の美しさを手に入れられ、その美しさがずっと続く場所でありたいと考えています。姿勢改善・むくみ・冷え性・ボディメイクなど、一人ひとりのお悩みに完全パーソナルのレッスンで向き合います。",
  },

  system: {
    eyebrow: "RESERVATION",
    heading: "パーソナルなのに、\n予約が取りやすい。",
    img: { placeholder: "リフォーマーで笑顔でレッスンする女性", src: `${IMG}/booking.webp`, height: 360 },
    badge: "朝8:00〜夜21:30 営業",
    body: "予約が一気に解放されるスタジオとは異なり、SAKURAでは独自の仕組みで、できるだけ予約を取りやすくしています。朝8時から営業しているので、出社前や仕事帰りの時間も選べます。",
    note: "※その日の最終レッスンは20:30開始です。",
  },

  tebura: {
    heading: "仕事帰りに、\n手ぶらで寄れる。",
    body: "新宿三丁目駅E1出口から徒歩3分。伊勢丹新宿店や新宿マルイも徒歩圏内なので、仕事帰りやお買い物のついでに立ち寄れます。体験時はウェアと靴下を無料でお貸しするので、手ぶらでお越しください。",
    scenes: ["出社前に", "仕事帰りに", "お買い物ついでに"],
    img: { placeholder: "スタジオに来店する女性", src: `${IMG}/tebura.webp`, height: 400 },
    note: "※入会後のレンタルウェアは有料です（トップス・パンツ・靴下 各330円）。",
  },

  reasons: {
    heading: "SAKURA新宿三丁目店が\n選ばれる5つの理由",
    items: [
      {
        num: "01",
        img: { placeholder: "インストラクターが身体を支えるレッスン", src: `${IMG}/reason-1.webp`, height: 300 },
        title: "完全マンツーマン×完全個室",
        body: "担当のインストラクターが、最初から最後までお一人を担当します。身体の状態やその日の体調に合わせてメニューを組み立て、一つひとつの動きを丁寧にサポートします。",
      },
      {
        num: "02",
        img: { placeholder: "笑顔の会員様とインストラクター", src: `${IMG}/reason-2.webp`, height: 300 },
        title: "女性専用スタジオ。\nインストラクターも全員女性",
        body: "スタジオもインストラクターも、すべて女性。人目を気にせず、自分の身体とじっくり向き合える落ち着いた空間です。",
      },
      {
        num: "03",
        img: { placeholder: "両腕を上げた姿勢のチェック", src: `${IMG}/reason-3.webp`, height: 440 },
        title: "姿勢のチェックにもとづく\nオーダーメイドのレッスン",
        body: "立ち姿や腕の上がり方から、骨格のバランスや身体のクセを確認。全米スポーツ医学協会の有資格者が監修したプログラムをもとに、お悩みに合わせてメニューを組み立てます。",
      },
      {
        num: "04",
        img: { placeholder: "リフォーマーの上で腕を広げる女性", src: `${IMG}/reason-4.webp`, height: 300 },
        title: "ピラティスが初めてでも\n始めやすい",
        body: "会員様の80%がピラティス未経験からのスタート。専用マシンのスプリングが動きを支えてくれるので、運動が苦手な方や身体が硬い方も無理なく取り組めます。",
        note: "※SAKURA全店の会員様に占める割合です。",
      },
      {
        num: "05",
        img: { placeholder: "スタジオの入口で出迎えるインストラクター", src: `${IMG}/reason-5.webp`, height: 300 },
        title: "新宿三丁目駅から徒歩3分。\n仕事帰りにも通いやすい",
        body: "東京メトロ新宿三丁目駅E1出口から徒歩3分。朝8時から夜21時30分まで営業しているので、平日・休日を問わず予定に合わせて通えます。",
      },
    ],
    ctaSub: "60分体験レッスン 通常5,500円 → 0円",
  },

  /* 出典: SAKURA公式サイト「お客様の声」（https://sakura-pilates.jp/reviews/、2026-12-18 確認）。全店共通の掲載で、新宿三丁目店の声ではない。 */
  voices: {
    heading: "お客様の声",
    items: [
      {
        title: "パーソナルだから安心！",
        comment:
          "グループレッスンだと周囲が気になったりついていけないことも多かったのですが、パーソナルなので気にせず取り組むことができます。レッスン内容だけでなく先生方の人柄もよく、非常に満足しています。",
        meta: "Y様（51歳）",
      },
      {
        title: "楽しく通えています",
        comment:
          "身体が硬く体力がないのが悩みだったので自分に出来るか不安でしたが、インストラクターさんがペースを合わせ丁寧に教えてくださるので、楽しく通う事が出来ております。",
        meta: "A様（35歳）",
      },
      {
        title: "私に合うトレーニング法を教えていただきました！",
        comment:
          "レクチャーはとてもわかりやすく、私の悩みに集中したトレーニング法を教えて頂きました。1回で背筋が伸びて会社の人に褒められたのと、パーソナルなのに予約が取りやすいので、これから通おうと思います。",
        meta: "M様（30歳）",
      },
    ],
    notes: [
      "※SAKURA公式サイトに掲載されている、SAKURA各店のお客様の声です。",
      "※個人の感想です。効果には個人差があります。",
    ],
  },

  flow: {
    heading: "体験レッスンの流れ",
    steps: [
      { title: "ご予約", body: "このページのフォームから、ご希望の日時をお送りください。担当より日程確定のご連絡をいたします。" },
      { title: "ご来店", body: "前のお客様がいらっしゃる場合があるため、予約時間ちょうどにお越しください。" },
      { title: "お着替え", body: "ウェアと靴下は体験時無料でお貸しします。" },
      { title: "カウンセリング", body: "ご希望やお悩みを伺い、メニューを決めます。" },
      { title: "レッスン", body: "マンツーマンで丁寧にサポートします。" },
      { title: "プランのご案内", body: "SAKURAのプランをご説明します。ご入会の場合は、その場で手続きもできます。" },
    ],
    note: "※所要時間は、お着替えやプランのご説明を含めて60分です。ご入会を希望される場合は、クレジットカードをお持ちください。",
  },

  faq: {
    heading: "よくあるご質問",
    items: [
      {
        q: "ピラティス初心者でも大丈夫ですか？",
        a: "はい、大丈夫です。SAKURAの会員様の80%は、ピラティス未経験から始めた方です。マンツーマンでペースに合わせて進めますので、安心してお越しください。",
      },
      {
        q: "運動が苦手・身体が硬くても参加できますか？",
        a: "はい。インストラクターが身体の状態や体調を確認しながらメニューを組み立てます。マシンが動きを支えてくれるので、無理なく始めていただけます。",
      },
      {
        q: "体験レッスンの持ち物はありますか？",
        a: "体験レッスンではウェアと靴下を無料でお貸ししますので、手ぶらでお越しいただけます（入会後のレンタルは有料です）。ご入会を希望される場合は、クレジットカードをお持ちください。",
      },
      {
        q: "体験レッスンの所要時間はどのくらいですか？",
        a: "お着替えやプランのご説明を含めて60分です。",
      },
      {
        q: "料金プランを教えてください。",
        a: "月4回コース33,000円/月（1回あたり8,250円）、月8回コース63,800円/月（1回あたり7,975円）、回数券8枚コース70,400円（1回あたり8,800円）です（税込）。月額制のコースは、使いきれなかった回数を制限なく繰り越せます。",
      },
      {
        q: "入会後の予約や変更はどうすればいいですか？",
        a: "予約ページから、ご都合のよい枠を事前にご予約ください。予約は前日の21時まで変更できます。",
      },
    ],
  },

  access: {
    heading: "店舗のご案内",
    name: "Pilates SAKURA 新宿三丁目店",
    address: "〒160-0022 東京都新宿区新宿5丁目18-11 谷川ビル 3階",
    hours: "営業時間 8:00〜21:30",
    holiday: "定休日 年末年始（12/29〜1/3）",
    station: "東京メトロ「新宿三丁目駅」E1出口より徒歩3分",
    routeHeading: "E1出口からの道順",
    route: [
      "新宿三丁目駅のE1出口を出る",
      "VELOCEを左折",
      "並木道を進む",
      "ファミリーマートを左折",
      "ドトールの手前の道を左折",
      "路地を進むと左手に谷川ビル（3階）",
    ],
    mapQuery: "東京都新宿区新宿5丁目18-11",
  },

  form: {
    eyebrow: "RESERVATION",
    heading: "無料体験のご予約",
    lead: "ご希望の日時を選んで、お申し込みください。\n担当より日程確定のご連絡をいたします。",
    photo: { placeholder: "スタジオで手を振るインストラクター", src: `${IMG}/closing.webp` },
    // 項目名は現状LP（sakura-shinjuku-sanchome2）と同一。自動返信メールの控えがこの名前で拾う。
    fields: [
      { type: "text", name: "name", label: "お名前", required: true, placeholder: "山田 花子" },
      { type: "tel", name: "tel", label: "電話番号", required: true, placeholder: "090-0000-0000" },
      { type: "email", name: "email", label: "メールアドレス", required: true, placeholder: "example@mail.com" },
      // 下限は LPForm 既定の「翌日以降」、上限は hacomono の空き枠を写した最終日。
      { type: "date", name: "date1", label: "ご希望日（第1希望）", required: true, max: SLOTS_SNAPSHOT_LAST_DATE },
      { type: "select", name: "time1", label: "時間", required: true, placeholder: "選択してください", dateLinkedOptions: timeField("date1") },
      { type: "date", name: "date2", label: "ご希望日（第2希望）", optionalTag: "任意", max: SLOTS_SNAPSHOT_LAST_DATE },
      { type: "select", name: "time2", label: "時間", optionalTag: "任意", placeholder: "選択してください", dateLinkedOptions: timeField("date2") },
      {
        type: "textarea",
        name: "note",
        label: "ご質問・ご要望",
        optionalTag: "任意",
        placeholder: "気になるお悩みや、ご質問があればご記入ください。",
        rows: 3,
      },
    ],
    submitLabel: "無料体験を予約する",
    microcopy: "＼ OPEN記念・先着10名様限定 ／",
    disclaimer: "ご入力いただいた内容は体験予約のご連絡のみに利用します。\nしつこい勧誘はいたしません。",
    errorMessage: "未入力の必須項目があります。",
    thanks: {
      heading: "ご予約ありがとうございます",
      body: "内容を確認のうえ、担当より\n日程確定のご連絡をいたします。\nご来店を心よりお待ちしております。",
    },
    bookedSlugs: ["sakura-shinjuku-sanchome4", "sakura-shinjuku-sanchome2", "sakura-shinjuku-sanchome3"],
  },

  perkNotes: PERK_NOTES,
  cta: { text: "無料体験を予約する", sub: "体験レッスン0円｜入会金0円｜ソックスプレゼント" },
  sticky: { note: "＼ OPEN記念・先着10名様限定 ／", offers: ["体験 0円", "入会金 0円", "ソックス進呈"] },
  footer: {
    lines: [
      "Pilates SAKURA 新宿三丁目店",
      "〒160-0022 東京都新宿区新宿5丁目18-11 谷川ビル 3階",
      "営業時間 8:00〜21:30｜定休日 年末年始（12/29〜1/3）",
    ],
  },
};

export default config;
