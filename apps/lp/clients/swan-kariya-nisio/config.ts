import type { ClientStatus } from "@shared/index";

const ASSET = "/clients/swan-kariya-nisio";

/**
 * 予約システム（hacomono）の体験予約ページ。**予約URLはこの2つだけで管理する。**
 * 2店舗合同のLPなので、CTAはどの場所でも「西尾店／刈谷店」の2つのボタンを並べ、
 * 必ずこの `STORES` の `reserveUrl` を参照する（page.tsx の CtaButtons / ReserveSticky）。
 * ページ内フォームは持たないため `scripts/check-rules.ts` の FORM_EXEMPT に登録している。
 */
const STORES: [Store, Store] = [
  {
    key: "nishio",
    short: "西尾店",
    name: "Swan西尾店",
    area: "西尾市上町",
    zip: "〒445-0894",
    address: "愛知県西尾市上町山崎21-1",
    hours: "営業時間 9:00〜21:00",
    hoursNote: "最終受付 20:00",
    station: "名鉄西尾駅から徒歩21分",
    parking: "駐車場 14台（共同駐車場）",
    mapUrl: "https://maps.app.goo.gl/1NzaJ9VFn6KGNLtL8",
    img: { placeholder: "西尾店の内観写真", src: `${ASSET}/store-nishio.jpg`, position: "center 60%" },
    reserveUrl:
      "https://pilates-studio-swan.hacomono.jp/widgets/4?isFilterableByCategory=true&isShowStudioInfo=true&studioIds=1",
  },
  {
    key: "kariya",
    short: "刈谷店",
    name: "Swan刈谷店",
    area: "刈谷市半城土中町",
    zip: "〒448-0805",
    address: "愛知県刈谷市半城土中町1丁目2-5 B号室",
    hours: "営業時間 9:00〜21:00",
    hoursNote: "最終受付 20:00",
    station: "JR野田新町駅から徒歩16分",
    parking: "駐車場 4台",
    mapUrl: "https://maps.app.goo.gl/XBaymQ1GK6BSPimb9",
    img: { placeholder: "刈谷店の内観写真", src: `${ASSET}/store-kariya.jpg`, position: "center 70%" },
    reserveUrl:
      "https://pilates-studio-swan.hacomono.jp/widgets/3?isFilterableByCategory=true&isShowStudioInfo=true&studioIds=4",
  },
];

/** An image position in the layout. `src` empty → placeholder box. */
export interface Slot {
  placeholder: string;
  src?: string | null;
  position?: string;
  /** 枠の高さ(px)。縦長写真で全身を見せたいときだけ指定。省略時はセクション既定の高さ。 */
  height?: number;
}

export interface Store {
  /** 計測用の識別子（reserve_click の `store`）。 */
  key: string;
  /** 予約ボタンに出す短い店舗名。 */
  short: string;
  name: string;
  area: string;
  zip: string;
  address: string;
  hours: string;
  hoursNote: string;
  /** 最寄り駅と徒歩分数（顧客回答 2026-12-17） */
  station: string;
  parking: string;
  mapUrl: string;
  img: Slot;
  reserveUrl: string;
}

export interface SwanJointConfig {
  slug: string;
  status?: ClientStatus;
  stores: [Store, Store];
  meta: { title: string; description: string; ogpImage?: string };

  header: { logo: string; brand: string };

  /** ヘッダー直下のオファー帯 */
  offerBar: { text: string; sub: string };

  fv: {
    catchTop: string;
    catchLines: [string, string];
    lead: string;
    hero: Slot;
    trial: { label: string; sub: string; was: string; price: string; unit: string };
    hook: { icon: string; label: string; text: string };
    tags: string[];
    notes: string[];
    ctaText: string;
  };

  /** 店舗数とマシン。どちらも公式サイトに掲載のある事実だけを載せる。 */
  stats: {
    heading: string;
    items: { pre: string; num: string; unit: string }[];
    area: string;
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

  /** 新春キャンペーンと通常料金 */
  campaign: {
    ribbonEn: string;
    ribbonJa: string;
    heading: string;
    /** キャンペーンの対象期間。見出しの下に帯で出す。 */
    period: string;
    /** `was` があれば打ち消し線、無ければ `lead` を主役の上に小さく出す。 */
    offers: { label: string; was?: string; lead?: string; main: string; chip: string }[];
    plansHeading: string;
    plansColumns: [string, string, string];
    plans: { name: string; price: string; perLesson: string }[];
    otherFees: { name: string; price: string }[];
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

  flow: {
    heading: string;
    steps: { num: string; title: string; body: string }[];
    notes: string[];
  };

  faq: { heading: string; items: { q: string; a: string }[] };

  access: { heading: string; mapText: string; holiday: string };

  /** 末尾の予約導線（予約システムへの誘導CTA）。 */
  reserve: {
    heading: string;
    lead: string;
    ctaText: string;
    note: string;
  };

  sticky: { offers: { label: string; value: string }[] };

  footer: { lines: string[] };
}

const CTA_TEXT = "店舗を選んで無料体験を予約";
const PERIOD = "2027年1月1日（金）〜1月31日（日）";
const TRIAL_NOTE = `※初めての方限定。西尾店・刈谷店のパーソナル体験レッスン（通常5,500円・税込）が対象です。${PERIOD}のご予約が対象で、ご来店は2月でも構いません。`;
const LOTTERY_NOTE =
  "※くじ引きは、体験の方もご入会の方も全員ご参加いただけます。割引は店舗で販売しているXEXYMIX商品が対象です。";
const PERSONAL_DIFF = "※見た目や姿勢の変化には個人差があります。";

const config: SwanJointConfig = {
  slug: "swan-kariya-nisio",
  status: "draft",
  stores: STORES,
  meta: {
    title: "Swan西尾店・刈谷店｜見た目痩せを目指すマシンピラティス 45分体験0円",
    description:
      "西尾市・刈谷市のマシンピラティス専門店、ピラティススタジオSwan。マンツーマンで大人女性の見た目痩せを目指します。姿勢診断つき45分体験レッスンが通常5,500円→0円（初めての方限定）。ハズレなしの新春くじ引きも実施。",
  },

  header: {
    logo: `${ASSET}/logo.png`,
    brand: "ピラティススタジオSwan 西尾店・刈谷店",
  },

  offerBar: {
    text: "＼ 新春キャンペーン 体験レッスン0円 ／",
    sub: "1月31日（日）までのご予約が対象｜ハズレなしくじ引きも",
  },

  fv: {
    catchTop: "西尾店・刈谷店｜マンツーマンレッスン",
    catchLines: ["大人女性の見た目痩せを", "目指すマシンピラティス"],
    lead: "体重の数字よりも、見た目のきれいを。\n背骨と骨盤の使い方から、姿勢を整えます。",
    hero: { placeholder: "マシンピラティスのレッスン写真（全面）", src: `${ASSET}/hero.jpg`, position: "42% 30%" },
    trial: {
      label: "45分体験レッスン",
      sub: "姿勢診断つき",
      was: "通常5,500円",
      price: "0",
      unit: "円",
    },
    hook: {
      icon: "gift",
      label: "新春くじ引き",
      text: "ハズレなし！XEXYMIX商品が\n最大30%OFFになる割引券",
    },
    tags: ["マンツーマン", "姿勢診断つき", "駐車場あり"],
    notes: [
      TRIAL_NOTE,
      LOTTERY_NOTE,
      PERSONAL_DIFF,
    ],
    ctaText: CTA_TEXT,
  },

  stats: {
    heading: "見た目痩せに特化したピラティススタジオ",
    items: [
      { pre: "全国に", num: "24", unit: "店舗" },
      { pre: "各店にピラティスマシン", num: "5", unit: "種類" },
    ],
    area: "愛知・三重・静岡・福井・徳島・福岡に展開中",
    notes: [
      "※店舗数は2026年12月15日時点で営業中の店舗です（公式サイト掲載、開業前の店舗を除く）。",
      "※リフォーマー・キャデラック・チェア・バレル・スパインコレクターの5種類です。",
    ],
  },

  worry: {
    heading: "こんなお悩み、ありませんか？",
    items: [
      "体重は昔と変わらないのに、体型が全然違う",
      "下腹ぽっこりが気になる",
      "お尻や太もも、下半身太りが気になる",
      "太ってはいないけれど、O脚が気になる",
      "運動が苦手で、筋肉も少ない",
      "何をしても変わらなかった悩みがある",
    ],
    closingPre: "そのお悩み、",
    closingHighlight: "Swanのマシンピラティスで。",
  },

  trial: {
    eyebrow: "TRIAL LESSON",
    headingPre: "45分体験レッスンが",
    was: "通常5,500円",
    headingHighlight: "0円",
    lead: "姿勢診断からマシンピラティス、\nレッスン前後の写真の比較まで。\nマンツーマンのレッスンを体験できます。",
    items: [
      {
        icon: "camera",
        title: "カウンセリング・姿勢診断",
        body: "お悩みや目標をうかがい、今のお身体の状態をチェック。一人ひとりに合わせたメニューを組み立てます。",
      },
      {
        icon: "reformer",
        title: "マシンピラティス",
        body: "なりたい身体に必要なエクササイズを、マシンを使って行います。やり方やポイントも丁寧にお伝えします。",
      },
      {
        icon: "chart",
        title: "レッスン後の姿勢診断",
        body: "前後の写真を見比べながら、変化と今後のレッスン内容をご説明します。",
      },
    ],
    photos: [
      { placeholder: "カウンセリングの写真", src: `${ASSET}/trial-1.jpg`, position: "75% center" },
      { placeholder: "マンツーマン指導の写真", src: `${ASSET}/trial-2.jpg`, position: "70% center" },
    ],
    notes: [TRIAL_NOTE],
    ctaText: CTA_TEXT,
  },

  campaign: {
    ribbonEn: "New Year Campaign",
    ribbonJa: "新春キャンペーン",
    heading: "新しい年のはじまりに、\n見た目から整える習慣を",
    period: `${PERIOD}のご予約が対象`,
    offers: [
      { label: "体験", was: "通常5,500円", main: "0円", chip: "45分・姿勢診断つき" },
      { label: "くじ引き", lead: "XEXYMIX商品の割引券", main: "最大30%OFF", chip: "ハズレなし" },
      { label: "月4回", was: "通常27,500円", main: "22,000円", chip: "2ヶ月間" },
    ],
    plansHeading: "ご入会後の料金（税込）",
    plansColumns: ["プラン", "月会費", "1回あたり"],
    plans: [
      { name: "月4回", price: "27,500円", perLesson: "6,875円" },
      { name: "月8回", price: "44,880円", perLesson: "5,610円" },
    ],
    otherFees: [
      { name: "入会金", price: "11,000円" },
      { name: "キャンペーンでのご入会", price: "3ヶ月間の継続" },
    ],
    notes: [
      TRIAL_NOTE,
      LOTTERY_NOTE,
      "※料金はパーソナルレッスンの通常料金です。1レッスン45分。",
      "※1回あたりは、月会費をスタジオでのレッスン回数で割った金額です（27,500円÷4回、44,880円÷8回）。入会金は含みません。",
      "※新春キャンペーンでのご入会は、3ヶ月間の継続が条件です。",
      "※2ヶ月割引は、新春キャンペーンでご入会の方が対象です。月4回プランの月会費が、ご入会から2ヶ月間22,000円（税込・通常27,500円）になります。3ヶ月目からは通常の月会費です。",
    ],
    ctaText: CTA_TEXT,
  },

  method: {
    eyebrow: "METHOD",
    heading: "体重よりも、見た目。\n見た目痩せのピラティス",
    img: { placeholder: "リフォーマーでのマンツーマンレッスン写真", src: `${ASSET}/method.jpg`, height: 440, position: "center 75%" },
    body: "生活習慣による背骨や骨盤の歪みは、見た目の崩れにつながります。Swanでは、マシンピラティスで背骨や骨盤の正しい使い方を覚え、筋肉や骨のバランスを整えながら、女性らしいきれいなボディラインを目指します。",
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
        icon: "leaf",
        label: "食事制限やきつい筋トレに頼らない",
        desc: "体重を減らすことだけを目標にせず、見た目のバランスに目を向けたレッスンです。",
      },
      {
        icon: "clock",
        label: "1レッスン45分",
        desc: "お仕事や家事の合間にも取り入れやすい長さです。",
      },
    ],
    note: PERSONAL_DIFF,
  },

  reasons: {
    heading: "Swan西尾店・刈谷店が\n選ばれる5つの理由",
    items: [
      {
        num: "01",
        img: { placeholder: "側屈のレッスン写真", src: `${ASSET}/reason-1.jpg`, position: "center 55%" },
        title: "見た目痩せに特化した\nレッスンメニュー",
        body: "ピラティスで期待できることはたくさんありますが、Swanが大切にしているのは女性の「美」。見た目痩せを目指すメニューに特化しています。",
        note: PERSONAL_DIFF,
      },
      {
        num: "02",
        img: { placeholder: "マンツーマン指導の写真", src: `${ASSET}/reason-2.jpg`, position: "center 20%" },
        title: "マンツーマンの\nオーダーメイドレッスン",
        body: "お客様お一人にトレーナーが一人。その日の体調やお身体の変化に合わせてメニューを組み、細かい動きまでしっかりサポートします。",
      },
      {
        num: "03",
        img: { placeholder: "マシンが並ぶスタジオの写真", src: `${ASSET}/reason-3.jpg`, position: "center 80%" },
        title: "5種類のマシンを備えた\n本格的なスタジオ",
        body: "リフォーマー、キャデラック、チェア、バレル、スパインコレクターを完備。豊富なマシンを使い分けて、お悩みや目標に合わせた幅広いエクササイズができます。",
      },
      {
        num: "04",
        img: { placeholder: "姿勢の写真を見ながら説明する場面", src: `${ASSET}/reason-4.jpg`, position: "center 25%" },
        title: "レッスン前後の姿勢診断で\n変化を見比べられる",
        body: "体験では、レッスンの前と後に写真を撮って比較。今の姿勢のクセや変化を目で見ながら、これからのレッスン内容をご説明します。",
      },
      {
        num: "05",
        img: { placeholder: "笑顔で指導するトレーナーの写真", src: `${ASSET}/reason-5.jpg`, position: "center 15%" },
        title: "マシンが支えてくれるから\n初めてでも始めやすい",
        body: "マシンが動きをサポートしてくれるので、運動が苦手な方や筋力に自信がない方も、正しいフォームに取り組みやすいのが特徴です。",
      },
    ],
    ctaText: CTA_TEXT,
    ctaSub: "45分体験レッスン 通常5,500円 → 0円",
  },

  flow: {
    heading: "45分体験レッスンの流れ",
    steps: [
      {
        num: "1",
        title: "カウンセリング・姿勢診断",
        body: "お身体の状態を確認し、姿勢診断を行います。現状と目標に合わせてメニューを組み立てます。",
      },
      {
        num: "2",
        title: "体験レッスン",
        body: "ピラティスマシンを使って、なりたい身体に必要なエクササイズを行います。初めての方にも丁寧にご説明します。",
      },
      {
        num: "3",
        title: "レッスン後の姿勢診断",
        body: "レッスン前後の写真を比較してご説明します。今後のレッスン内容もこのときに詳しくお話しします。",
      },
      {
        num: "4",
        title: "ご入会方法のご案内",
        body: "料金やシステムのご案内と、これからのボディメイクプランをお伝えします。",
      },
    ],
    notes: [
      "※持ち物：動ける服装、靴下（ピラティス用）、タオル、水分",
      "※ウェア・タオルのレンタルはございません。",
      "※お怪我の心配があるため、お子様連れでのご来店はご遠慮いただいております。",
      "※キャンセル・日程変更は、前日21時までにご連絡ください。",
    ],
  },

  faq: {
    heading: "よくあるご質問",
    items: [
      {
        q: "運動初心者ですが大丈夫ですか？",
        a: "はい、ご安心ください。ピラティスは初心者の方も無理なく取り組めるエクササイズです。お客様お一人にトレーナーが一人つくので、ご自分のペースで進められます。",
      },
      {
        q: "マットピラティスとは何が違いますか？",
        a: "マシンが動きを助けてくれるため、初めての方には難しいエクササイズも正しいフォームで行いやすくなります。マットよりもマシンのほうが、初心者の方に向いています。",
      },
      {
        q: "どのくらい通えばいいですか？",
        a: "週1回・3ヶ月（10回）ほどの継続を目安としてご案内しています。1回のレッスンで変化を感じる方もいらっしゃいますが、感じ方には個人差があります。",
      },
      {
        q: "年齢制限はありますか？",
        a: "ピラティスは年齢に関係なく行えるエクササイズです。どなたでもレッスンを受けていただけます。",
      },
      {
        q: "男性も受けられますか？",
        a: "はい、男性の方も受講いただけます。",
      },
      {
        q: "体験の持ち物を教えてください。",
        a: "動ける服装、靴下（ピラティス用）、タオル、水分をお持ちください。ウェアやタオルのレンタルはございません。",
      },
      {
        q: "料金プランを教えてください。",
        a: "入会金11,000円、月会費は月4回27,500円・月8回44,880円です（税込、1レッスン45分）。新春キャンペーンでご入会の場合は、月4回プランの月会費がご入会から2ヶ月間22,000円（税込）になります。キャンペーンでのご入会は、3ヶ月間の継続が条件となります。",
      },
      {
        q: "駐車場はありますか？",
        a: "西尾店は14台（共同駐車場）、刈谷店は4台の駐車場がございます。最寄り駅からは、西尾店が名鉄西尾駅から徒歩21分、刈谷店がJR野田新町駅から徒歩16分です。",
      },
      {
        q: "月の途中からでも入会できますか？",
        a: "はい、可能です。月会費は日割り計算となります。お支払いはクレジットカードまたは銀行引き落としです。",
      },
      {
        q: "体験の日程を変更できますか？",
        a: "キャンセルや日程変更は、前日21時までにご連絡ください。当日体調がすぐれない場合は、一度ご相談ください。",
      },
    ],
  },

  access: { heading: "スタジオのご案内", mapText: "Googleマップで見る", holiday: "定休日 不定休" },

  reserve: {
    heading: "無料体験のご予約",
    lead: "通いやすい店舗を選び、予約ページで\nご希望の日時をお選びください。",
    ctaText: "ご希望の店舗をお選びください",
    note: "45分体験レッスン 通常5,500円 → 0円",
  },

  sticky: {
    offers: [
      { label: "45分体験", value: "¥0" },
      { label: "くじ引き", value: "最大30%OFF" },
    ],
  },

  footer: {
    lines: [
      "ピラティススタジオSwan",
      ...STORES.map((s) => `${s.short}　${s.address}`),
      "営業時間 9:00〜21:00（最終受付 20:00）／不定休",
    ],
  },
};

export default config;
