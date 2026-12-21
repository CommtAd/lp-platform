import type { ClientStatus } from "@shared/index";

const ASSET = "/clients/estudio2";

/** 店舗名。公式HP・予約ページの表記に合わせる。 */
const STORE_NAME = "Pilates E-studio";

/** 予約ページ（STORES予約）の体験メニュー。全CTAの遷移先はここ1か所。 */
const RESERVE_URL = "https://sanguubashi.stores.jp/reserve/pilates-e-studio88/1479210";

/**
 * 体験の対象条件（出典: 予約ページの「予約時の注意事項」）。体験価格の近くに必ず置く。
 * 「2回目も980円」の施策は利用条件が決まるまで載せない（依頼書 §7）。
 */
const TRIAL_NOTE = "※体験レッスンは、当スタジオのご利用が初めての女性の方が対象です（女性専用スタジオ）。";

/** An image position in the layout. `src` empty → placeholder box. */
export interface Slot {
  placeholder: string;
  src?: string | null;
  position?: string;
  /** 枠の高さ(px)。省略時はセクション既定の高さ。 */
  height?: number;
}

export interface EstudioConfig {
  slug: string;
  status?: ClientStatus;
  /** 全CTAの共通遷移先（STORES予約の体験メニュー）。 */
  ctaUrl: string;
  meta: { title: string; description: string; ogpImage?: string };

  header: { brand: string; sub: string; access: string };

  /** ヘッダー直下の細い帯。価格を大きく出さず、事実だけを並べる。 */
  offerBar: string;

  fv: {
    hero: Slot;
    /** 写真の下に置く小さな前置き。 */
    kicker: string;
    /** 改行しない設定。各行 全角13字まで（25px × 13 = 325px）。 */
    catchLines: string[];
    sub: [string, string];
    /** 2×2 で並べる。各行 全角9字まで。 */
    points: { label: string; value: string }[];
    trial: { label: string; minutes: string; price: string };
    ctaText: string;
    notes: string[];
  };

  worry: {
    heading: string;
    img: Slot;
    items: string[];
    /** 改行しない設定。各行 全角17字まで。 */
    closing: [string, string];
  };

  trial: {
    eyebrow: string;
    heading: string;
    priceLabel: string;
    price: string;
    photos: [Slot, Slot];
    steps: { num: string; title: string; body: string }[];
    /** レンタル・持ち物など、来店前の不安を消す短い事実。 */
    includes: string[];
    notes: string[];
    ctaText: string;
  };

  method: {
    eyebrow: string;
    heading: string;
    img: Slot;
    body: string[];
    points: { title: string; body: string }[];
    note: string;
  };

  reasons: {
    eyebrow: string;
    heading: string;
    items: {
      num: string;
      img: Slot;
      title: string;
      body: string;
      /** インストラクターの紹介（公式HPの掲載内容）。理由02だけに付ける。 */
      profile?: { role: string; name: string; certs: string[] };
    }[];
    ctaText: string;
    ctaSub: string;
  };

  compare: {
    eyebrow: string;
    heading: string;
    lead: string;
    img: Slot;
    columns: [string, string];
    rows: { item: string; group: string; ours: string }[];
    note: string;
  };

  /** STORES予約のレビューの要約。原文の転載ではない（対応は CONFIRM.md）。 */
  voices: {
    eyebrow: string;
    heading: string;
    items: { meta: string; date: string; title: string; body: string }[];
    chipsHeading: string;
    chips: string[];
    notes: string[];
  };

  price: {
    eyebrow: string;
    heading: string;
    columns: [string, string];
    plans: { name: string; pace: string; monthly: string }[];
    single: { name: string; price: string };
    notes: string[];
    ctaText: string;
  };

  faq: { eyebrow: string; heading: string; items: { q: string; a: string }[] };

  access: {
    eyebrow: string;
    heading: string;
    img: Slot;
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
    priceLabel: string;
    price: string;
    ctaText: string;
    notes: string[];
  };

  sticky: { label: string; value: string; buttonText: string };

  footer: { lines: string[] };
}

const config: EstudioConfig = {
  slug: "estudio2",
  status: "draft",
  ctaUrl: RESERVE_URL,
  meta: {
    title: `${STORE_NAME}｜参宮橋駅徒歩1分 完全個室・マンツーマンのマシンピラティス`,
    description:
      "小田急線「参宮橋駅」西口より徒歩1分。完全個室で、女性インストラクターがマンツーマンで指導するマシンピラティススタジオ。姿勢やボディラインが気になる方へ、一人ひとりの身体に合わせたオーダーメイドレッスン。初回体験60分980円。",
    // 相対パスだとブライダルのドメインで解決されるため絶対URLで書く。
    ogpImage: `https://fitness-lp.commitad.com${ASSET}/ogp.jpg`,
  },

  header: {
    brand: STORE_NAME,
    sub: "参宮橋のマシンピラティス",
    access: "参宮橋駅 西口 徒歩1分",
  },

  offerBar: "完全個室・完全予約制｜女性専用スタジオ",

  fv: {
    hero: {
      placeholder: "マシンピラティスのレッスン風景（全面）",
      src: `${ASSET}/hero.webp`,
      position: "center 38%",
    },
    kicker: "完全個室 × マンツーマン",
    catchLines: ["姿勢も、ボディラインも。", "私だけのマシンピラティスで", "整える。"],
    sub: ["一人ひとりの身体に合わせた", "オーダーメイドレッスン"],
    points: [
      { label: "アクセス", value: "参宮橋駅 徒歩1分" },
      { label: "指導", value: "女性インストラクター\nのマンツーマン" },
      { label: "設備", value: "4種類以上の\n専用マシン" },
      { label: "持ち物", value: "手ぶらで体験OK" },
    ],
    trial: { label: "初回体験", minutes: "60分", price: "980" },
    ctaText: "980円の体験レッスンを予約する",
    notes: [TRIAL_NOTE],
  },

  worry: {
    heading: "こんなお悩み、ありませんか？",
    img: {
      placeholder: "インストラクターが立ち姿勢を確認している写真",
      src: `${ASSET}/worry.webp`,
      position: "center 30%",
    },
    items: [
      "猫背・巻き肩など、姿勢のクセが気になる",
      "お腹や脚など、身体のラインを整えたい",
      "自分の身体の状態やクセを詳しく知りたい",
      "グループレッスンでは正しく動けているか不安",
      "もっと自分に合ったレッスンを受けたい",
      "年齢とともに身体の変化を感じている",
    ],
    closing: ["そのお悩み、", "一人ひとりに合わせたピラティスで。"],
  },

  trial: {
    eyebrow: "Trial Lesson",
    heading: "まずは60分、\nあなたの身体と向き合う時間を。",
    priceLabel: "初回体験 60分",
    price: "980",
    photos: [
      { placeholder: "カウンセリングの写真", src: `${ASSET}/trial-counseling.webp`, position: "center 25%" },
      { placeholder: "マンツーマン指導の写真", src: `${ASSET}/trial-lesson.webp`, position: "center 30%" },
    ],
    steps: [
      {
        num: "01",
        title: "カウンセリング",
        body: "姿勢や身体のお悩み、これまでの運動経験、理想の身体についてうかがいます。",
      },
      {
        num: "02",
        title: "マシンピラティス体験",
        body: "身体の状態や目的に合わせて、インストラクターがマンツーマンで指導します。ピラティスが初めての方にも、動き方から丁寧にお伝えします。",
      },
      {
        num: "03",
        title: "フィードバック",
        body: "レッスンで感じたことや、今後の通い方についてご相談いただけます。",
      },
    ],
    includes: ["レンタルウェア", "ソックス", "お水"],
    notes: [TRIAL_NOTE],
    ctaText: "体験予約の空き状況を見る",
  },

  method: {
    eyebrow: "Machine Pilates",
    heading: "1,000種類以上の\nエクササイズから、\nあなたに合ったレッスンを。",
    img: {
      placeholder: "マシンを使ったレッスンの写真",
      src: `${ASSET}/method.webp`,
      height: 400,
      position: "center 35%",
    },
    body: [
      "E-studioでは4種類以上の専用マシンを活用し、一人ひとりの身体の状態や目的に合わせてレッスンを組み立てます。",
      "決まった動きを全員で行うのではなく、その日の身体の状態に合わせたオーダーメイドレッスンを提供します。",
    ],
    points: [
      { title: "姿勢を意識した身体づくり", body: "姿勢のクセを確認しながら、身体の使い方を見直します。" },
      { title: "体幹を使ったエクササイズ", body: "マシンの負荷を調整しながら、体幹を意識して動きます。" },
      { title: "身体のバランスを整える", body: "左右差や動きのクセに合わせて、エクササイズを選びます。" },
      { title: "ボディラインを意識したレッスン", body: "お腹・脚・お尻など、整えたい部位に合わせて組み立てます。" },
    ],
    note: "※効果の感じ方には個人差があります。",
  },

  reasons: {
    eyebrow: "Reason",
    heading: "E-studioが\n選ばれる5つの理由",
    items: [
      {
        num: "01",
        img: {
          placeholder: "スタジオでマシンを使う女性の写真",
          src: `${ASSET}/private.webp`,
          position: "center 58%",
        },
        title: "完全個室の\nプライベート空間",
        body: "スタジオは完全個室・完全予約制。周囲を気にせず、自分の身体と向き合える環境です。",
      },
      {
        num: "02",
        img: {
          placeholder: "インストラクターの写真",
          src: `${ASSET}/instructor.webp`,
          position: "center 22%",
          height: 260,
        },
        title: "女性インストラクターによる\nマンツーマン",
        body: "一人ひとりの身体の状態を丁寧に確認しながら指導します。動きやフォームも、その場で細かくお伝えします。",
        profile: {
          role: "インストラクター",
          name: "ERINA",
          certs: [
            "PHI Pilates Mat I / II",
            "PHI Pilates Reformer I",
            "PHI Pilates Tower",
            "PHI Pilates Barrel",
            "PHI Pilates Props",
            "ヴィオラトリコロール マタニティピラティスインストラクター",
          ],
        },
      },
      {
        num: "03",
        img: {
          placeholder: "チェアを使ったレッスンの写真",
          src: `${ASSET}/custom.webp`,
          position: "center 35%",
        },
        title: "オーダーメイド\nレッスン",
        body: "身体の悩みや目的に合わせて、その人だけのレッスンを組み立てます。カウンセリングで、身体のクセや理想の身体をうかがってから始めます。",
      },
      {
        num: "04",
        img: {
          placeholder: "マシンが並ぶスタジオ内観の写真",
          src: `${ASSET}/machines.webp`,
          position: "center 60%",
        },
        title: "4種類以上の\n専用マシン",
        body: "リフォーマーをはじめとした本格的なマシンを完備。豊富なマシンとエクササイズで、さまざまな身体の状態や目的に対応します。",
      },
      {
        num: "05",
        img: {
          placeholder: "レッスン中の女性の写真",
          src: `${ASSET}/access-walk.webp`,
          position: "center 30%",
        },
        title: "参宮橋駅徒歩1分\n手ぶらでOK",
        body: "小田急線「参宮橋駅」西口より徒歩1分。レンタルウェア・ソックス・お水を完備しているので、仕事帰りや予定の前後にも通いやすい環境です。",
      },
    ],
    ctaText: "980円の体験を予約する",
    ctaSub: "初回体験 60分 980円｜レンタルウェア・ソックス・お水つき",
  },

  compare: {
    eyebrow: "Personal Lesson",
    heading: "グループでは気づけなかった、\n自分の身体のクセに向き合う。",
    lead: "グループレッスンで身につけた基礎を、\nマンツーマンで自分の身体に合わせて深める。",
    img: {
      placeholder: "インストラクターがフォームを確認している写真",
      src: `${ASSET}/form-check.webp`,
      position: "center 28%",
    },
    columns: ["一般的なグループレッスン", "E-studio"],
    rows: [
      { item: "指導方法", group: "インストラクター1名が複数名を指導", ours: "インストラクターと1対1のマンツーマン" },
      { item: "レッスン内容", group: "参加者全員で共通のメニュー", ours: "身体の状態や目的に合わせたオーダーメイド" },
      { item: "フォームの確認", group: "全体を見ながらの声かけ", ours: "一つひとつの動きをすぐそばで確認" },
      { item: "身体の状態に合わせた調整", group: "全員で同じ強度・ペース", ours: "その日の身体の状態に合わせて負荷や動きを調整" },
      { item: "レッスン環境", group: "ほかの参加者と同じ空間", ours: "4種類以上の専用マシンがある完全個室" },
    ],
    note: "※一般的な傾向をまとめたものです。グループレッスンの内容はスタジオによって異なります。",
  },

  voices: {
    eyebrow: "Voice",
    heading: "実際に体験された\nお客様の声",
    items: [
      {
        meta: "40代 女性",
        date: "2026年5月",
        title: "フォームを細かく直してもらえた",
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
        title: "マシンピラティスは初めてでも理解できた",
        body: "参宮橋駅からすぐで通いやすい。マンツーマンで一人ひとりに合ったメニューにしてもらえる。マシンピラティスは初めてだったが、分かりやすく教えてもらえてすぐに理解できた。",
      },
    ],
    chipsHeading: "レビューで挙がっていたこと",
    chips: ["丁寧で分かりやすい指導", "自分の身体のクセが分かる", "スタジオがきれい", "駅から近く通いやすい"],
    notes: [
      "※STORES予約に寄せられたレビューから、口コミを要約して掲載しています。",
      "※個人の感想です。効果の感じ方には個人差があります。",
    ],
  },

  price: {
    eyebrow: "Price",
    heading: "自分のペースで\n続けられる料金プラン",
    columns: ["プラン", "月額（税込）"],
    plans: [
      { name: "月3回プラン", pace: "ご自身のペースで", monthly: "29,700円" },
      { name: "月4回プラン", pace: "週1回のペース", monthly: "38,400円" },
      { name: "月6回プラン", pace: "週1〜2回のペース", monthly: "56,400円" },
      { name: "月8回プラン", pace: "週2回のペース", monthly: "73,600円" },
    ],
    single: { name: "単発レッスン", price: "13,200円" },
    notes: [
      "※価格はすべて税込です。",
      "※ご契約の条件は、体験レッスンの際にスタッフへご確認ください。",
    ],
    ctaText: "まずは980円の体験から",
  },

  faq: {
    eyebrow: "Q&A",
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
        q: "どのくらいの頻度で通うのがおすすめですか？",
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
    eyebrow: "Access",
    heading: "参宮橋駅から徒歩1分",
    img: {
      placeholder: "スタジオ内観の写真",
      src: `${ASSET}/studio.webp`,
      position: "center 55%",
    },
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
      position: "center 30%",
    },
    heading: ["今の自分の身体を、", "もっと好きになるために。"],
    lead: "一人ひとりの身体に合わせた、\n完全マンツーマンのマシンピラティス。",
    priceLabel: "初回体験 60分",
    price: "980",
    ctaText: "体験レッスンを予約する",
    notes: [
      TRIAL_NOTE,
      "※完全マンツーマンのため、ご予約の時間はお一人ずつ専用の枠を確保しています。ご都合が悪くなった場合は、前日までにご連絡ください。",
      "※事前のご連絡なくご来店されなかった場合は、体験料980円をご請求させていただきます。",
    ],
  },

  sticky: { label: "初回体験 60分", value: "980円", buttonText: "980円の体験を予約する" },

  footer: {
    lines: ["〒151-0053 東京都渋谷区代々木4-6-2 宍戸ビル202", "小田急線「参宮橋駅」西口より徒歩1分"],
  },
};

export default config;
