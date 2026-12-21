import type { ClientStatus } from "@shared/index";

const ASSET = "/clients/estudio2";

/** 店舗名。公式HP・予約ページの表記に合わせる。 */
const STORE_NAME = "Pilates E-studio";

/** 予約ページ（STORES予約）の体験メニュー。全CTAの遷移先はここ1か所。 */
const RESERVE_URL = "https://sanguubashi.stores.jp/reserve/pilates-e-studio88/1479210";

/**
 * 体験の対象条件（出典: 予約ページの「予約時の注意事項」）。体験価格の近くに必ず置く。
 * 「2回目も980円」の施策は、実施条件と予約導線が決まるまで載せない（修正指示書 §11）。
 */
const TRIAL_NOTE = "※体験レッスンは、当スタジオのご利用が初めての女性の方が対象です（女性専用スタジオ）。";

/** 全CTA共通の文言（修正指示書 §13）。 */
const CTA_TEXT = "体験予約の空き状況を見る";

/** An image position in the layout. `src` empty → placeholder box. */
export interface Slot {
  placeholder: string;
  src?: string | null;
  position?: string;
  alt?: string;
}

/** 体験の価格表記。価格の近くにCTAを置くため、各所で同じものを使う。 */
export interface TrialPrice {
  label: string;
  price: string;
  tax: string;
}

export interface EstudioConfig {
  slug: string;
  status?: ClientStatus;
  /** 全CTAの共通遷移先（STORES予約の体験メニュー）。 */
  ctaUrl: string;
  ctaText: string;
  meta: { title: string; description: string; ogpImage?: string };

  header: { access: string };
  trial: TrialPrice;
  trialNote: string;

  fv: {
    hero: Slot;
    /** 写真の上に置く小さな前置き（公式HPのタイトルから）。 */
    kicker: string;
    /** 改行しない設定。各行 全角7字まで（36px）。 */
    catchLines: [string, string, string];
    /** 改行しない設定。全角18字まで（18px）。 */
    catchSub: string;
    /** 価格の下に置く説明。 */
    leadTitle: [string, string];
    lead: string;
    points: string[];
  };

  worry: {
    /** 改行しない設定。各行 全角13字まで（24px）。 */
    heading: [string, string, string];
    img: Slot;
    items: string[];
    closing: [string, string];
  };

  points: {
    heading: string;
    items: { num: string; img: Slot; heading: string[]; body: string }[];
  };

  machines: {
    heading: [string, string];
    lead: string;
    overview: Slot;
    items: { name: string; en: string; img: Slot; body: string }[];
    note: string;
  };

  access1: {
    heading: [string, string];
    station: string;
    route: string;
    img: Slot;
    amenitiesHeading: string;
    amenities: string[];
    amenitiesNote: string;
  };

  instructor: {
    img: Slot;
    role: string;
    name: string;
    /** 公式HPのインストラクター紹介文（確認済みの掲載文のみ）。 */
    profile: string;
    certs: string[];
  };

  compare: {
    heading: [string, string];
    lead: string;
    columns: [string, string];
    rows: { item: string; group: string; ours: string }[];
    note: string;
  };

  offer: {
    img: Slot;
    heading: string;
    steps: { num: string; title: string; body: string }[];
    includes: string;
    notes: string[];
  };

  /** STORES予約のレビューの要約。原文の転載ではない（対応は CONFIRM.md）。 */
  voices: {
    heading: [string, string];
    items: { meta: string; date: string; title: string; body: string }[];
    tagsHeading: string;
    tags: string[];
    notes: string[];
  };

  price: {
    heading: [string, string];
    columns: [string, string];
    plans: { name: string; pace: string; monthly: string }[];
    single: { name: string; price: string };
    notes: string[];
  };

  faq: { heading: string; items: { q: string; a: string }[] };

  access: {
    heading: string;
    name: string;
    address: string;
    route: string;
    hours: string[];
    mapQuery: string;
  };

  final: {
    img: Slot;
    heading: [string, string];
    lead: string;
    notes: string[];
  };

  footer: { lines: string[] };
}

const config: EstudioConfig = {
  slug: "estudio2",
  status: "draft",
  ctaUrl: RESERVE_URL,
  ctaText: CTA_TEXT,
  meta: {
    title: `${STORE_NAME}｜参宮橋駅徒歩1分 完全個室・マンツーマンのマシンピラティス`,
    description:
      "小田急線「参宮橋駅」西口より徒歩1分。完全個室で、女性インストラクターがマンツーマンで指導するマシンピラティススタジオ。4種類以上の専用マシンと1,000種類以上のエクササイズから、一人ひとりの身体に合わせたレッスンを。初回体験60分980円（税込）。",
    // 相対パスだとブライダルのドメインで解決されるため絶対URLで書く。
    ogpImage: `https://fitness-lp.commitad.com${ASSET}/ogp.jpg`,
  },

  header: { access: "参宮橋駅 徒歩1分" },
  trial: { label: "初回体験レッスン 60分", price: "980", tax: "（税込）" },
  trialNote: TRIAL_NOTE,

  fv: {
    hero: {
      placeholder: "マシンピラティスのレッスン風景（全面）",
      src: `${ASSET}/hero.webp`,
      position: "center 22%",
      alt: "インストラクターがマンツーマンでマシンピラティスを指導している様子",
    },
    kicker: "参宮橋の完全マンツーマン・マシンピラティス",
    catchLines: ["身体を知る。", "正しく動く。", "美しく整える。"],
    catchSub: "あなただけのオーダーメイドピラティス",
    leadTitle: ["4種類以上の専用マシンと", "1,000種類以上のエクササイズ"],
    lead: "一人ひとりの身体に合わせた\n完全マンツーマンレッスン",
    points: ["完全個室", "女性インストラクター", "参宮橋駅 徒歩1分", "手ぶらでOK"],
  },

  worry: {
    heading: ["もっと、自分の身体に合った", "ピラティスを受けたいと", "思ったことはありませんか？"],
    img: {
      placeholder: "インストラクターが立ち姿勢を確認している写真",
      src: `${ASSET}/worry.webp`,
      position: "center 28%",
    },
    items: [
      "グループレッスンでは\n正しく動けているか分からない",
      "猫背や巻き肩など、姿勢のクセが気になる",
      "体重よりも、見た目や身体のラインを整えたい",
      "自分の身体の状態を詳しく知りたい",
      "もっと丁寧に、\n一つひとつの動きを見てもらいたい",
    ],
    closing: ["そのお悩み、", "一人ひとりに合わせたピラティスで。"],
  },

  points: {
    heading: "E-studioの3つの特長",
    items: [
      {
        num: "01",
        img: {
          placeholder: "キャデラックを使ったレッスンの写真",
          src: `${ASSET}/method.webp`,
          position: "center 40%",
        },
        heading: ["1,000種類以上の", "エクササイズから", "私の身体に合ったレッスンを"],
        body: "身体の状態や目的に合わせ、使用するマシンやエクササイズを選択。決められたメニューではなく、一人ひとりに合わせたレッスンをご提案します。",
      },
      {
        num: "02",
        img: {
          placeholder: "インストラクターがフォームを確認している写真",
          src: `${ASSET}/form-check.webp`,
          position: "center 26%",
        },
        heading: ["一つひとつの動きまで", "丁寧に見てもらえる", "マンツーマン指導"],
        body: "女性インストラクターが身体の動きやフォームを確認しながらレッスンを進めます。自分では気づきにくい身体のクセにも向き合える環境です。",
      },
      {
        num: "03",
        img: {
          placeholder: "スタジオで一人レッスンを受ける女性の写真",
          src: `${ASSET}/private.webp`,
          position: "center 62%",
        },
        heading: ["自分の身体と向き合う", "完全個室の", "プライベート空間"],
        body: "周囲の目を気にせず、レッスンに集中できる空間。自分自身の身体を大切にする時間をお過ごしいただけます。",
      },
    ],
  },

  machines: {
    heading: ["豊富な専用マシンで", "身体に合わせたアプローチを"],
    lead: "リフォーマーをはじめとした本格的なマシンを、\n4種類以上完備しています。",
    overview: {
      placeholder: "マシンが並ぶスタジオ内観の写真",
      src: `${ASSET}/studio.webp`,
      position: "center 60%",
      alt: "リフォーマー・チェア・キャデラックが並ぶスタジオ",
    },
    items: [
      {
        name: "リフォーマー",
        en: "Reformer",
        img: { placeholder: "リフォーマーの写真", src: `${ASSET}/reformer.webp`, position: "center 55%" },
        body: "スプリングの負荷を調整できる、動く台のついたマシン。寝る・座る・立つなど、さまざまな姿勢で使います。",
      },
      {
        name: "キャデラック",
        en: "Cadillac",
        img: { placeholder: "キャデラックでのレッスン写真", src: `${ASSET}/cadillac.webp`, position: "center 42%" },
        body: "ベッドの上にフレームを組んだマシン。バーやストラップに支えられながら、身体を伸ばす・引き上げる動きができます。",
      },
      {
        name: "チェア",
        en: "Chair",
        img: { placeholder: "チェアでのレッスン写真", src: `${ASSET}/custom.webp`, position: "center 42%" },
        body: "ペダルを踏み込んで使うコンパクトなマシン。バランスをとりながら、身体の軸を意識して動きます。",
      },
    ],
    note: "※このほかの専用マシンも、身体の状態や目的に合わせて使い分けます。",
  },

  access1: {
    heading: ["仕事帰りにも、休日にも。", "自分を整える時間を日常に。"],
    station: "参宮橋駅",
    route: "小田急線「参宮橋駅」西口より",
    img: {
      placeholder: "レッスン中の女性の写真",
      src: `${ASSET}/access-walk.webp`,
      position: "center 30%",
    },
    amenitiesHeading: "手ぶらで通える",
    amenities: ["レンタルウェア", "ソックス", "お水"],
    amenitiesNote: "すべてスタジオでご用意しています。",
  },

  instructor: {
    img: {
      placeholder: "インストラクターの写真",
      src: `${ASSET}/instructor.webp`,
      position: "center 18%",
      alt: "インストラクター ERINA",
    },
    role: "Instructor",
    name: "ERINA",
    profile:
      "女性ならではのお悩みに寄りそい、姿勢評価をもとにお一人おひとりに合わせたマンツーマン指導を行います。はじめての方も安心してお越しください。",
    certs: [
      "PHI Pilates Mat I / II",
      "PHI Pilates Reformer I",
      "PHI Pilates Tower",
      "PHI Pilates Barrel",
      "PHI Pilates Props",
      "ヴィオラトリコロール\nマタニティピラティスインストラクター",
    ],
  },

  compare: {
    heading: ["グループでは気づけなかった、", "自分の身体のクセに向き合う。"],
    lead: "グループレッスンで身につけた基礎を、\nマンツーマンで自分の身体に合わせて深める。",
    columns: ["グループレッスン", "E-studio"],
    rows: [
      { item: "指導方法", group: "インストラクター1名が\n複数名を指導", ours: "インストラクターと\n1対1のマンツーマン" },
      { item: "レッスン内容", group: "参加者全員で\n共通のメニュー", ours: "身体の状態や目的に\n合わせて組み立てる" },
      { item: "フォームの確認", group: "全体を見ながらの\n声かけ", ours: "一つひとつの動きを\nすぐそばで確認" },
    ],
    note: "※一般的な傾向です。グループレッスンの内容はスタジオによって異なります。",
  },

  offer: {
    img: {
      placeholder: "カウンセリングの写真",
      src: `${ASSET}/trial-counseling.webp`,
      position: "center 24%",
    },
    heading: "まずは体験レッスンから",
    steps: [
      { num: "01", title: "カウンセリング", body: "姿勢や身体のお悩み、運動経験、理想の身体をうかがいます。" },
      { num: "02", title: "マシンピラティス体験", body: "身体の状態や目的に合わせ、マンツーマンで指導します。" },
      { num: "03", title: "フィードバック", body: "レッスンで感じたことや、今後の通い方をご相談いただけます。" },
    ],
    includes: "レンタルウェア・ソックス・お水つき。\n手ぶらでお越しください。",
    notes: [TRIAL_NOTE],
  },

  voices: {
    heading: ["実際に体験された", "お客様の声"],
    items: [
      {
        meta: "40代 女性",
        date: "2026年5月",
        title: "フォームを細かく\n直してもらえた",
        body: "インストラクターが丁寧で分かりやすく、身体の状態を見ながら的確にアドバイスしてもらえた。フォームを細かく直してもらえたのがよかった。",
      },
      {
        meta: "女性",
        date: "2026年5月",
        title: "自分のクセが分かった",
        body: "とても丁寧で分かりやすいレッスンで、自分のクセが分かった。スタジオもきれいで、通いやすい場所だった。",
      },
      {
        meta: "20代 女性",
        date: "2026年5月",
        title: "マシンが初めてでも、すぐに理解できた",
        body: "参宮橋駅からすぐで通いやすい。マンツーマンで一人ひとりに合ったメニューにしてもらえる。マシンピラティスは初めてだったが、分かりやすく教えてもらえた。",
      },
    ],
    tagsHeading: "レビューで挙がっていたこと",
    tags: ["丁寧で分かりやすい指導", "自分の身体のクセが分かる", "スタジオがきれい", "駅から近く通いやすい"],
    notes: [
      "※STORES予約に寄せられたレビューから、口コミを要約して掲載しています。",
      "※個人の感想です。効果の感じ方には個人差があります。",
    ],
  },

  price: {
    heading: ["自分のペースで", "続けられる料金プラン"],
    columns: ["プラン", "月額（税込）"],
    plans: [
      { name: "月3回プラン", pace: "ご自身のペースで", monthly: "29,700" },
      { name: "月4回プラン", pace: "週1回のペース", monthly: "38,400" },
      { name: "月6回プラン", pace: "週1〜2回のペース", monthly: "56,400" },
      { name: "月8回プラン", pace: "週2回のペース", monthly: "73,600" },
    ],
    single: { name: "単発レッスン", price: "13,200" },
    notes: ["※価格はすべて税込です。", "※ご契約の条件は、体験の際にスタッフへご確認ください。"],
  },

  faq: {
    heading: "よくあるご質問",
    items: [
      {
        q: "ピラティスが初めてでも大丈夫ですか？",
        a: "はい、大丈夫です。ピラティスが初めての方にも、インストラクターがマンツーマンで動き方から丁寧にお伝えします。",
      },
      {
        q: "身体が硬くても受けられますか？",
        a: "専用のマシンが動きをサポートするため、運動が苦手な方や筋力に自信がない方も取り組みやすいレッスンです。体験ではお身体の状態をうかがってから、無理のないペースで進めます。",
      },
      {
        q: "持ち物は必要ですか？",
        a: "レンタルウェア・ソックス・お水を完備していますので、手ぶらでお越しいただけます。当日のご入会をお考えの方は、お手続き用にクレジットカードと身分証明書をご用意ください。",
      },
      {
        q: "どんな服装で行けばいいですか？",
        a: "レンタルウェアをご用意していますので、お仕事帰りやお出かけの服装のままお越しいただけます。",
      },
      {
        q: "おすすめの通う頻度はありますか？",
        a: "目的やペースに合わせてお選びいただけます。ピラティスを習慣にしたい方には週1回ペースの月4回プラン、しっかり通いたい方には週1〜2回ペースの月6回プランや週2回ペースの月8回プランがあります。体験の際に、通い方もご相談いただけます。",
      },
      {
        q: "体験後は必ず入会する必要がありますか？",
        a: "ご入会は体験後にご検討いただけます。強引な勧誘はいたしませんので、通い方や料金について気になることはお気軽にご相談ください。",
      },
      {
        q: "男性も体験できますか？",
        a: "当スタジオは女性専用です。女性のお客様に安心してお過ごしいただける空間づくりを大切にしているため、男性の方は原則として既存の会員様のご紹介がある場合に限らせていただいています。",
      },
    ],
  },

  access: {
    heading: "スタジオ案内",
    name: STORE_NAME,
    address: "〒151-0053 東京都渋谷区代々木4-6-2 宍戸ビル202",
    route: "小田急線「参宮橋駅」西口より徒歩1分",
    hours: ["平日・土曜 9:00〜21:00", "日祝 9:00〜19:00", "不定休"],
    mapQuery: "東京都渋谷区代々木4-6-2 宍戸ビル",
  },

  final: {
    img: {
      placeholder: "マシンピラティスのレッスン写真",
      src: `${ASSET}/final.webp`,
      position: "center 28%",
    },
    heading: ["今の自分の身体を、", "もっと好きになるために。"],
    lead: "一人ひとりの身体に合わせた、\n完全マンツーマンのマシンピラティス。",
    notes: [
      TRIAL_NOTE,
      "※完全マンツーマンのため、ご予約の時間はお一人ずつ専用の枠を確保しています。ご都合が悪くなった場合は、前日までにご連絡ください。",
      "※事前のご連絡なくご来店されなかった場合は、体験料980円をご請求させていただきます。",
    ],
  },

  footer: {
    lines: ["〒151-0053 東京都渋谷区代々木4-6-2 宍戸ビル202", "小田急線「参宮橋駅」西口より徒歩1分"],
  },
};

export default config;
