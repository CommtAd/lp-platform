import type { ClientStatus } from "@shared/index";

const ASSET = "/clients/swan-sakuramachi";

/**
 * 予約システム（hacomono）の桜町店・体験予約ウィジェット（widgets/7、2026-12-17 顧客指定）。**予約URLはここだけで管理する。**
 * 全CTA（FV・体験・キャンペーン・理由・末尾・追従フッター）の共通遷移先。
 * ページ内フォームは持たないため `scripts/check-rules.ts` の FORM_EXEMPT に登録している。
 */
const CTA_URL =
  "https://pilates-studio-swan.hacomono.jp/widgets/7?isShowProgramName=true&studioId=5";

/** An image position in the layout. `src` empty → placeholder box. */
export interface Slot {
  placeholder: string;
  src?: string | null;
  position?: string;
  /** 枠の高さ(px)。縦長写真で全身を見せたいときだけ指定。省略時はセクション既定の高さ。 */
  height?: number;
}

export interface SwanSakuramachiConfig {
  slug: string;
  status?: ClientStatus;
  ctaUrl: string;
  meta: { title: string; description: string; ogpImage?: string };

  header: {
    logo: string;
    brand: string;
    access: { station: string; walk: string }[];
  };

  /** ヘッダー直下のオファー帯 */
  offerBar: { text: string; sub: string };

  fv: {
    catchTop: string;
    catchLines: [string, string];
    lead: string;
    hero: Slot;
    trial: { label: string; sub: string; was: string; price: string; unit: string };
    /** 月会費の訴求。`was` は打ち消し線で出す。 */
    hook: { icon: string; label: string; was: string; price: string; condition: string };
    /** 月会費無料などの期間限定オファー。条件は `notes` に必ず書く（`mark` は注釈への目印）。 */
    campaign?: { label: string; chip: string; lead: string; main: string; mark?: string };
    tags: string[];
    notes: string[];
    ctaText: string;
  };

  /** 出典のある実績だけを載せる（時点は notes に書く）。 */
  stats: {
    heading: string;
    items: { pre: string; num: string; unit: string }[];
    opened: string;
    notes: string[];
  };

  worry: {
    heading: string;
    items: string[];
    closingPre: string;
    closingHighlight: string;
  };

  trial: {
    eyebrow: string;
    headingPre: string;
    was: string;
    headingHighlight: string;
    lead: string;
    items: { icon: string; title: string; body: string }[];
    photos: [Slot, Slot];
    notes: string[];
    ctaText: string;
  };

  /** 新春キャンペーンと料金 */
  campaign: {
    ribbonEn: string;
    ribbonJa: string;
    heading: string;
    /** `was` があれば打ち消し線、無ければ `lead` を主役の上に小さく出す。 */
    offers: { label: string; was?: string; lead?: string; main: string; chip: string }[];
    plansHeading: string;
    plansColumns: [string, string, string];
    plans: { name: string; tag?: string; was?: string; now: string }[];
    entry: { name: string; price: string };
    /** 1回あたりの価格（月会費 ÷ 月の受講回数）。 */
    perLesson: { label: string; formula: string; price: string; unit: string };
    notes: string[];
    ctaText: string;
  };

  method: {
    eyebrow: string;
    heading: string;
    img: Slot;
    body: string;
    focusHeading: string;
    focus: { title: string; area: string }[];
    points: { icon: string; label: string; desc: string }[];
    note: string;
  };

  reasons: {
    heading: string;
    items: { num: string; img: Slot; title: string; body: string; note?: string }[];
    ctaText: string;
    ctaSub: string;
  };

  /** Googleクチコミ。`quote` は原文の抜粋（改変しない）、`topics` は多かった内容の要約。 */
  voices: {
    heading: string;
    quote: { meta: string; source: string; text: string };
    topicsHeading: string;
    topics: string[];
    notes: string[];
  };

  flow: {
    heading: string;
    steps: { num: string; title: string; body: string }[];
    notes: string[];
  };

  faq: { heading: string; items: { q: string; a: string }[] };

  access: {
    heading: string;
    store: {
      img: Slot;
      name: string;
      zip: string;
      address: string;
      hours: string;
      hoursNote: string;
      holiday: string;
      routes: string[];
    };
  };

  /** 末尾の予約導線（予約システムへの誘導CTA）。 */
  reserve: {
    heading: string;
    lead: string;
    ctaText: string;
    note: string;
  };

  sticky: {
    offers: { label: string; value: string }[];
    buttonText: string;
  };

  footer: { lines: string[] };
}

const CTA_TEXT = "無料体験を予約する";
const TRIAL_NOTE = "※体験0円（通常2,200円・税込）は、初めての方が対象です。";
const PLAN_NOTE =
  "※月会費は月4回の受講料金です。9,900円は1年契約の場合の金額で、1か月契約は13,200円（いずれも税込）。別途、入会金11,000円（税込）がかかります（キャンペーンの対象の方を除く）。";
const PERSONAL_DIFF = "※見た目や姿勢の変化には個人差があります。";

const config: SwanSakuramachiConfig = {
  slug: "swan-sakuramachi",
  status: "draft",
  ctaUrl: CTA_URL,
  meta: {
    title: "Swan 桜町店｜少人数マシンピラティス 60分体験0円",
    description:
      "西尾市・桜町前駅徒歩5分、駐車場完備。少人数セミパーソナルで、見た目痩せを目指すマシンピラティス。姿勢診断つき60分体験レッスンが通常2,200円→0円。1月31日まで新春キャンペーン実施中。",
  },

  header: {
    logo: `${ASSET}/logo.png`,
    brand: "ピラティススタジオSwan 桜町店",
    access: [
      { station: "桜町前駅", walk: "徒歩5分" },
      { station: "お車でも", walk: "駐車場完備" },
    ],
  },

  offerBar: {
    text: "＼ 新春キャンペーン 体験レッスン0円 ／",
    sub: "先着5名さま1ヶ月分月会費無料＆全員参加のくじ引きも",
  },

  fv: {
    catchTop: "西尾市・桜町前駅 徒歩5分",
    catchLines: ["大人の見た目痩せを目指す", "少人数マシンピラティス"],
    lead: "6名までのセミパーソナルレッスンで、\nトレーナーが姿勢やフォームを見ながら進めます。",
    hero: { placeholder: "少人数マシンピラティスのレッスン写真（全面）", src: `${ASSET}/hero.jpg`, position: "center 30%" },
    trial: {
      label: "60分体験レッスン",
      sub: "姿勢診断つき",
      was: "通常2,200円",
      price: "0",
      unit: "円",
    },
    hook: {
      icon: "calendar",
      label: "続けやすい月会費",
      was: "13,200円",
      price: "9,900円",
      condition: "1年契約の場合",
    },
    campaign: {
      label: "新春キャンペーン",
      chip: "先着5名さま",
      lead: "1年契約でご入会なら",
      main: "1ヶ月分月会費無料",
      mark: "※",
    },
    tags: ["6名までの少人数", "更衣室完備", "駐車場完備"],
    notes: [
      TRIAL_NOTE,
      PLAN_NOTE,
      "※1ヶ月分月会費無料は、1年契約でご入会の方に限ります（新春キャンペーン期間〈2027年1月1日〜1月31日〉中にご予約の先着5名さま）。",
      "※くじ引きの条件は、キャンペーン欄の注意書きをご確認ください。",
      PERSONAL_DIFF,
    ],
    ctaText: CTA_TEXT,
  },

  stats: {
    heading: "大人のためのピラティススタジオ",
    items: [
      { pre: "Googleクチコミ評価", num: "4.8", unit: "点" },
      { pre: "Swanグループ全国", num: "24", unit: "店舗" },
    ],
    opened: "桜町店は2024年12月オープンのスタジオです",
    notes: [
      "※クチコミ評価は5点満点、91件の平均です（2026年12月16日時点、Googleマップの桜町店の表示）。",
      "※店舗数は2026年12月15日時点で営業中の店舗です（公式サイト掲載、開業前の店舗を除く）。",
    ],
  },

  worry: {
    heading: "こんなお悩み、ありませんか？",
    items: [
      "体重は昔と変わらないのに、体型が全然違う",
      "下腹ぽっこりや、下半身太りが気になる",
      "太ってはいないけれど、O脚が気になる",
      "運動が苦手で、筋肉も少ない",
      "費用を抑えて、無理なくレッスンを続けたい",
      "一人では続かない。友達や家族と通いたい",
    ],
    closingPre: "そのお悩み、",
    closingHighlight: "Swanの少人数ピラティスで。",
  },

  trial: {
    eyebrow: "TRIAL LESSON",
    headingPre: "60分体験レッスンが",
    was: "通常2,200円",
    headingHighlight: "0円",
    lead: "カウンセリングと姿勢診断から、\nマシンピラティス、前後の写真の比較まで。\nいつもの少人数レッスンを体験できます。",
    items: [
      {
        icon: "camera",
        title: "カウンセリング・姿勢診断",
        body: "お悩みや目標をうかがい、今のお身体の状態と姿勢をチェックします。カウンセリングも無料です。",
      },
      {
        icon: "reformer",
        title: "少人数のマシンピラティス",
        body: "トレーナーが姿勢やポジションを確認しながら進めます。初めての方にも、動きのポイントを丁寧にお伝えします。",
      },
      {
        icon: "chart",
        title: "レッスン後の姿勢診断",
        body: "レッスン前後の写真を見比べながら、姿勢の変化とこれからの通い方をご説明します。",
      },
    ],
    photos: [
      { placeholder: "タブレットで姿勢を説明する写真", src: `${ASSET}/trial-1.jpg`, position: "center 30%" },
      { placeholder: "トレーナーがフォームを確認する写真", src: `${ASSET}/trial-2.jpg`, position: "center 30%" },
    ],
    notes: [TRIAL_NOTE],
    ctaText: CTA_TEXT,
  },

  campaign: {
    ribbonEn: "New Year Campaign",
    ribbonJa: "新春キャンペーン 1/1〜1/31",
    heading: "新しい年のはじまりに、\n見た目から整える習慣を",
    offers: [
      { label: "体験", was: "通常2,200円", main: "0円", chip: "60分・姿勢診断つき" },
      { label: "月会費", lead: "1年契約でご入会の方", main: "1ヶ月分無料", chip: "先着5名さま" },
      { label: "入会金", was: "通常11,000円", main: "0円", chip: "体験当日のご入会で" },
      { label: "くじ引き", lead: "体験に来られた方 全員参加", main: "XEXYMIX", chip: "商品がおトクに" },
    ],
    plansHeading: "月会費（月4回）は、1年契約で割引に",
    plansColumns: ["ご契約", "通常", "月会費"],
    plans: [
      { name: "1年契約", tag: "割引対象", was: "13,200円", now: "9,900円" },
      { name: "1か月契約", now: "13,200円" },
    ],
    entry: { name: "入会金", price: "11,000円" },
    perLesson: { label: "1年契約なら", formula: "月会費9,900円 ÷ 月4回", price: "2,475", unit: "円" },
    notes: [
      "※キャンペーン期間は2027年1月1日（金）〜1月31日（日）です。期間中にご予約いただければ、体験日は2月でも対象です。",
      TRIAL_NOTE,
      "※1ヶ月分月会費無料は、1年契約でご入会の方に限ります（先着5名さま）。",
      "※入会金0円は、月会費無料の対象の方が体験当日にご入会された場合に限ります。",
      "※くじ引きは、キャンペーン期間中に体験に来られた方全員が参加できます。店舗で販売しているXEXYMIX商品が対象で、内容は店舗でご案内します。",
      "※月会費（月4回）の9,900円は、1年契約の場合の金額です。",
      "※1年契約は4ヶ月目以降に解約できます。契約期間の途中で解約される場合は、解約金25,000円（税抜／税込27,500円）がかかります。",
      "※料金はすべて税込です（解約金の税抜表記を除く）。",
    ],
    ctaText: CTA_TEXT,
  },

  method: {
    eyebrow: "METHOD",
    heading: "体重よりも、見た目。\n見た目痩せのピラティス",
    img: { placeholder: "リフォーマーでのレッスン写真（全身）", src: `${ASSET}/method.jpg`, height: 440, position: "center 60%" },
    body: "生活習慣による背骨や骨盤の歪みは、見た目の崩れにつながります。Swanでは、マシンピラティスで背骨や骨盤の正しい使い方を覚え、筋肉や骨のバランスを整えながら、きれいなボディラインを目指します。",
    focusHeading: "こんなお悩みの方に",
    focus: [
      { title: "下腹ぽっこり", area: "お腹まわり" },
      { title: "下半身太り", area: "お尻・太もも" },
      { title: "O脚", area: "脚のライン" },
    ],
    points: [
      {
        icon: "body",
        label: "背骨と骨盤の使い方から",
        desc: "身体の動きのクセを見直し、姿勢の土台からボディラインを整えていきます。",
      },
      {
        icon: "reformer",
        label: "リフォーマーで、全身をバランスよく",
        desc: "500種目ほどの動きができる万能なマシン。マシンが動きを支えるので、初めての方も取り組みやすいのが特徴です。",
      },
      {
        icon: "chair",
        label: "チェアで、体幹の使い方を身につける",
        desc: "体幹を使う感覚がつかみやすいマシンです。\nふだんの姿勢や動作も意識しやすくなります。",
      },
    ],
    note: PERSONAL_DIFF,
  },

  reasons: {
    heading: "Swan 桜町店が\n選ばれる5つの理由",
    items: [
      {
        num: "01",
        img: { placeholder: "少人数レッスンの写真", src: `${ASSET}/reason-1.jpg`, position: "center 35%" },
        title: "6名までの少人数だから\n姿勢まで目が届く",
        body: "担当トレーナーが、一人ひとりの姿勢やポジションをチェックしながら進めるセミパーソナルレッスン。グループが初めての方も、ご自分のペースで取り組めます。",
      },
      {
        num: "02",
        img: { placeholder: "チェアとリフォーマーを使ったレッスンの写真", src: `${ASSET}/reason-2.jpg`, position: "center 25%" },
        title: "2種類のマシンを使うから\n飽きずに続けられる",
        body: "王道の「リフォーマー」に加えて、「チェア」も使います。2種類を組み合わせることでエクササイズの幅が広がり、いろいろな動きを楽しめます。",
      },
      {
        num: "03",
        img: { placeholder: "姿勢の写真を見ながら説明する場面", src: `${ASSET}/reason-3.jpg`, position: "center 25%" },
        title: "レッスン前後の写真で\n姿勢を見比べられる",
        body: "体験では、レッスンの前と後に写真を撮って比較。今の姿勢のクセを目で確かめながら、これからのレッスンについてご説明します。",
        note: PERSONAL_DIFF,
      },
      {
        num: "04",
        img: { placeholder: "トレーナーが動きをサポートする写真", src: `${ASSET}/reason-4.jpg`, position: "center 20%" },
        title: "1年契約なら月9,900円\n続けやすい月会費",
        body: "通常13,200円の月会費が、1年契約なら9,900円に。月4回のレッスンで、1回あたり2,475円です。費用を抑えながら、マシンピラティスを生活の一部にできます。",
        note: PLAN_NOTE,
      },
      {
        num: "05",
        img: { placeholder: "マシンが並ぶ広いスタジオの写真", src: `${ASSET}/reason-5.jpg`, position: "center 45%" },
        title: "ゆとりのある開放的な空間\n駅からも車でも通いやすい",
        body: "マシンの間隔にゆとりがあり、自分の動きに集中しやすいスタジオです。更衣室も完備。桜町前駅から徒歩5分、駐車場もあります。",
      },
    ],
    ctaText: CTA_TEXT,
    ctaSub: "60分体験レッスン 通常2,200円 → 0円",
  },

  voices: {
    heading: "お客様の声",
    quote: {
      meta: "体験された方",
      source: "Googleクチコミより抜粋",
      text: "一つ一つ丁寧に教えてくださったので、安心して取り組むことができました",
    },
    topicsHeading: "ほかにも、こんな内容のクチコミをいただいています",
    topics: [
      "少人数で、一人ひとりを見てもらえた",
      "前後の写真で、姿勢の変化がわかった",
      "運動が苦手でも、楽しく体験できた",
      "スタジオがきれいで、清潔感がある",
    ],
    notes: [
      "※「ほかにも」の4つは、Googleマップのクチコミの内容を\n要約したものです（2026年12月16日時点）。",
      "※個人の感想です。感じ方や変化には個人差があります。",
    ],
  },

  flow: {
    heading: "60分体験レッスンの流れ",
    steps: [
      {
        num: "1",
        title: "カウンセリング・姿勢診断",
        body: "お身体の状態やお悩み、目標をうかがい、姿勢を確認します。",
      },
      {
        num: "2",
        title: "体験レッスン",
        body: "少人数で、マシンを使ったエクササイズを行います。やり方やポイントを丁寧にご説明します。",
      },
      {
        num: "3",
        title: "レッスン後の姿勢診断",
        body: "レッスン前後の写真を見比べて、姿勢の変化をご説明します。",
      },
      {
        num: "4",
        title: "ご入会方法のご案内",
        body: "料金やシステムと、これからの通い方をお伝えします。ご不明な点もお気軽にご相談ください。",
      },
    ],
    notes: [
      "※持ち物：動ける服装、靴下（ピラティス用）、タオル、水分",
      "※お怪我の心配があるため、お子様連れでのご来店はご遠慮いただいております。",
      "※キャンセル・日程変更は、前日21時までにご連絡ください。",
    ],
  },

  faq: {
    heading: "よくあるご質問",
    items: [
      {
        q: "運動初心者ですが大丈夫ですか？",
        a: "はい、ご安心ください。ピラティスは初心者の方も無理なく取り組めるエクササイズです。6名までの少人数で、トレーナーが姿勢やポジションを確認しながら進めます。",
      },
      {
        q: "どのくらい通えばいいですか？",
        a: "週1回・3ヶ月（10回）ほどの継続を目安としてご案内しています。変化の感じ方には個人差があります。",
      },
      {
        q: "年齢制限はありますか？",
        a: "ピラティスは年齢に関係なく行えるエクササイズです。どなたでもレッスンを受けていただけます。",
      },
      {
        q: "体験の持ち物を教えてください。",
        a: "動ける服装、靴下（ピラティス用）、タオル、水分をお持ちください。",
      },
      {
        q: "料金を教えてください。",
        a: "入会金11,000円、月会費（月4回）は1年契約9,900円・1か月契約13,200円です（すべて税込）。お支払いはクレジットカードまたは口座振替です。月の途中からのご入会は日割り計算となります。",
      },
      {
        q: "途中で辞められますか？",
        a: "1年契約は、4ヶ月目以降に解約できます。\n契約の途中で解約される場合は、\n解約金25,000円（税抜／税込27,500円）がかかります。",
      },
      {
        q: "駐車場はありますか？",
        a: "はい、駐車場を完備しています。電車の場合は、桜町前駅から徒歩5分です。",
      },
    ],
  },

  access: {
    heading: "スタジオのご案内",
    store: {
      img: { placeholder: "桜町店の外観写真", src: `${ASSET}/store.jpg`, position: "center 62%" },
      name: "Swan 桜町店",
      zip: "〒445-0804",
      address: "愛知県西尾市緑町5丁目35　Gスクエア2階",
      hours: "月〜日 9:00〜21:00",
      hoursNote: "最終受付 20:00",
      holiday: "不定休",
      routes: ["桜町前駅 徒歩5分", "駐車場・更衣室完備"],
    },
  },

  reserve: {
    heading: "無料体験のご予約",
    lead: "予約ページで空き状況をご確認のうえ、\nご希望の日時をお選びください。",
    ctaText: "予約ページで空き枠を見る",
    note: "60分体験レッスン 通常2,200円 → 0円",
  },

  sticky: {
    offers: [
      { label: "60分体験", value: "¥0" },
      { label: "1年契約", value: "月9,900円" },
    ],
    buttonText: CTA_TEXT,
  },

  footer: {
    lines: [
      "ピラティススタジオSwan 桜町店",
      "〒445-0804 愛知県西尾市緑町5丁目35　Gスクエア2階",
      "9:00〜21:00（最終受付 20:00）｜不定休",
    ],
  },
};

export default config;
