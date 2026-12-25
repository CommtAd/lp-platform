import type { ClientStatus } from "@shared/index";

const ASSET = "/clients/ivy-sagamiono";

/**
 * 店舗名。公式HP・ロゴと同じ大文字表記（2026-12-17 顧客回答「店舗名は大文字、掲載はお任せ」）。
 */
const BRAND = "STUDIO IVY";
const STORE_NAME = `${BRAND} 相模大野店`;

/**
 * 全CTAの共通遷移先＝相模大野店の予約ページ（2026-12-25 ご依頼の指示）。
 * 全ボタンが別タブで開き、クリックは ReserveTracker が計測する。
 */
const CTA_URL = "https://mypage.pilates-ivy.jp/reserve/schedule/187/154";

/** 体験無料の対象条件と期間。体験価格の近くに必ず置く（出典: 公式HP・予約ページ）。 */
const TRIAL_NOTE = `※体験無料は、${BRAND}各店のご利用が初めての方が対象です（いずれかの店舗でおひとり様1回まで）。`;
const PERIOD_NOTE = "※キャンペーン期間は2027年1月31日（日）までです。";

/**
 * 人物が写る写真は系列店で撮影したもの。スタジオ内観・建物の写真（reason-4 / benefit / studio）は
 * 相模大野店の実写（2026-12-17 顧客提供）なので、その3か所には付けない。
 */
const PHOTO_NOTE = "※人物の写真は系列店で撮影したイメージです。";

/** An image position in the layout. `src` empty → placeholder box. */
export interface Slot {
  placeholder: string;
  src?: string | null;
  position?: string;
  /** 枠の高さ(px)。縦長写真で全身を見せたいときだけ指定。省略時はセクション既定の高さ。 */
  height?: number;
}

export interface IvyConfig {
  slug: string;
  status?: ClientStatus;
  /** 全CTAの共通遷移先（外部の予約ページ）。空ならリンクなし。 */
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
    /** 改行しない設定。1行目は全角15字、2行目は全角13字まで。 */
    catchLines: [string, string];
    lead: string;
    hero: Slot;
    /** was（打ち消しの通常価格）は通常価格での提供実績がある場合だけ入れる。 */
    trial: { label: string; sub: string; was?: string; price: string; unit: string };
    /** 会員特典の枠 */
    hook: { label: string; text: string };
    /** 改行しない設定。各全角8字まで。 */
    tags: string[];
    notes: string[];
    ctaText: string;
  };

  /** ブランド全体の実績（出典は公式HPと既存LP） */
  stats: {
    heading: string;
    /** pre は改行しない設定で全角13字まで。lead は数字の前に置く小さな文字（「約」など）。 */
    items: { pre: string; lead?: string; num: string; unit: string; post: string }[];
    media: string;
    notes: string[];
  };

  worry: {
    heading: string;
    items: string[];
    closingPre: string;
    /** 改行しない設定。全角17字まで。 */
    closingHighlight: string;
  };

  trial: {
    eyebrow: string;
    headingPre: string;
    /** 通常価格での提供実績がある場合だけ入れる。 */
    was?: string;
    headingHighlight: string;
    lead: string;
    items: { icon: string; title: string; body: string }[];
    photos: [Slot, Slot];
    notes: string[];
    ctaText: string;
  };

  /** 体験当日入会の特典と月謝プラン */
  campaign: {
    ribbonEn: string;
    ribbonJa: string;
    heading: string;
    /** desc は打ち消しにしない説明。was は通常価格での提供実績がある場合だけ入れる。 */
    entry: { label: string; desc?: string; was?: string; now: string; off: string };
    plansHeading: string;
    plansColumns: [string, string, string];
    plans: { name: string; was: string; now: string; recommend?: boolean }[];
    perLesson: { label: string; formula: string; price: string; unit: string; note: string };
    benefitsHeading: string;
    benefits: { icon: string; title: string; body: string }[];
    notes: string[];
    ctaText: string;
  };

  method: {
    eyebrow: string;
    heading: string;
    img: Slot;
    body: string;
    focusHeading: string;
    /** よくある相談の例。集計した順位ではないので番号は付けない。 */
    focus: { icon: string; title: string; area: string }[];
    points: { icon: string; label: string; desc: string }[];
    note: string;
  };

  /** 会員特典: 全国の店舗を利用できる */
  benefit: {
    eyebrow: string;
    heading: string;
    img: Slot;
    body: string;
    badge: string;
    note: string;
  };

  reasons: {
    heading: string;
    items: { num: string; img: Slot; title: string; body: string; note?: string }[];
    ctaText: string;
    ctaSub: string;
  };

  /** インストラクターの日報に記録された声の要約。原文の引用ではない（対応は CONFIRM.md）。 */
  voices: {
    heading: string;
    items: { meta: string; worry: string; comment: string }[];
    chipsHeading: string;
    chips: string[];
    notes: string[];
  };

  flow: {
    heading: string;
    steps: { num: string; time: string; title: string; body: string }[];
    note: string;
  };

  faq: { heading: string; items: { q: string; a: string }[] };

  access: {
    heading: string;
    store: {
      img: Slot;
      imgNote?: string;
      name: string;
      address: string;
      hours: string;
      routes: string[];
    };
  };

  /** 末尾の予約導線 */
  reserve: {
    heading: string;
    lead: string;
    ctaText: string;
    note: string;
    notes: string[];
  };

  sticky: {
    /** 予約セクションの枠と共用。note（適用条件）は予約セクションの枠にだけ出す。 */
    offers: { label: string; value: string; note?: string }[];
    buttonText: string;
  };

  /** logo があれば1行目の上に置く（紺地なので白一色で表示） */
  footer: { logo?: string; lines: string[] };
}

const config: IvyConfig = {
  slug: "ivy-sagamiono",
  status: "draft",
  ctaUrl: CTA_URL,
  meta: {
    title: `${STORE_NAME}｜完全個室のパーソナルマシンピラティス 初回体験0円`,
    description:
      "相模大野駅徒歩3分。完全個室・マンツーマンのパーソナルマシンピラティス。姿勢やボディラインが気になる方、グループレッスンが合わなかった方へ。初回体験レッスンは0円（初めての方対象、2027年1月31日まで）。",
    ogpImage: `${ASSET}/hero.jpg`,
  },

  header: {
    logo: `${ASSET}/logo.png`,
    brand: STORE_NAME,
    access: [{ station: "相模大野駅", walk: "徒歩3分" }],
  },

  offerBar: {
    text: "＼ 1/31まで 初回体験レッスン 0円 ／",
    sub: "体験当日のご入会で 入会金0円＋2ヶ月目の月謝20%OFF",
  },

  fv: {
    catchTop: "相模大野駅 徒歩3分｜完全マンツーマン",
    catchLines: ["姿勢を整え、引き締まった体へ", "完全個室マシンピラティス"],
    lead: "一人ひとりのお悩みと目標に合わせて、\nその場でフォームもメニューも調整します。",
    hero: { placeholder: "マンツーマン指導の写真（全面）", src: `${ASSET}/hero.jpg` },
    trial: {
      label: "初回体験レッスン",
      sub: "カウンセリングつき",
      price: "0",
      unit: "円",
    },
    hook: {
      label: "会員特典",
      text: "コースの回数内なら、\n全国150店舗以上でレッスンできます。",
    },
    tags: ["完全個室", "マンツーマン", "初心者歓迎"],
    notes: [TRIAL_NOTE, PERIOD_NOTE, "※店舗数は2026年11月現在です。", PHOTO_NOTE],
    ctaText: "無料体験を予約する",
  },

  stats: {
    heading: "全国に広がるパーソナル専門スタジオ",
    items: [
      { pre: "全国の店舗数", num: "150", unit: "店舗", post: "以上" },
      { pre: "ご入会者のうち初心者", lead: "約", num: "8", unit: "割", post: "" },
    ],
    media: "雑誌『anan』『Poco'ce』で紹介されました",
    notes: [
      `※${BRAND}全体の実績です。店舗数は2026年11月現在。`,
      "※初心者の割合は公式サイトの記載によります。",
    ],
  },

  worry: {
    heading: "こんなお悩み、ありませんか？",
    items: [
      "反り腰・猫背・ストレートネックなど、姿勢が気になる",
      "デスクワークや家事で、肩や腰がつらい",
      "グループレッスンでは、正しく動けているか分からない",
      "産後の体型や、お腹まわりを引き締めたい",
      "挙式に向けて、姿勢やラインを整えたい",
      "激しい運動は苦手。自分のペースで続けたい",
    ],
    closingPre: "そのお悩み、",
    closingHighlight: "あなただけの個別レッスンで。",
  },

  trial: {
    eyebrow: "TRIAL LESSON",
    headingPre: "初回体験レッスンが",
    headingHighlight: "0円",
    lead: "カウンセリングからマシンピラティス、\nビフォーアフターの確認まで。\nパーソナルのレッスンをそのまま体験できます。",
    items: [
      {
        icon: "chat",
        title: "カウンセリング",
        body: "お悩みや目的、これまでの運動習慣をうかがい、その日のメニューを決めていきます。",
      },
      {
        icon: "reformer",
        title: "マンツーマンのマシンピラティス",
        body: "専用マシンを使った約40分のレッスン。その場でフォームを直しながら、体の使い方を丁寧にお伝えします。",
      },
      {
        icon: "camera",
        title: "ビフォーアフター写真をLINEで",
        body: "レッスン前後の姿勢を撮影し、当日中にLINEでお届け。ご自身の目で見比べられます。",
      },
    ],
    photos: [
      { placeholder: "カウンセリングの写真", src: `${ASSET}/trial-1.jpg` },
      { placeholder: "マンツーマン指導の写真", src: `${ASSET}/trial-2.jpg` },
    ],
    notes: [TRIAL_NOTE, PERIOD_NOTE],
    ctaText: "無料体験を予約する",
  },

  campaign: {
    ribbonEn: "Special Offer",
    ribbonJa: "体験当日のご入会限定特典",
    heading: "体験したその日のご入会で\nはじめやすく",
    entry: { label: "入会金", desc: "入会金・事務手数料が", now: "0円", off: "1/31まで" },
    plansHeading: "さらに、2ヶ月目の月謝が20%OFF",
    plansColumns: ["プラン", "通常（月額）", "2ヶ月目"],
    plans: [
      { name: "月2回コース", was: "15,000円", now: "12,000円" },
      { name: "月4回コース", was: "28,000円", now: "22,400円", recommend: true },
      { name: "月8回コース", was: "52,000円", now: "41,600円" },
      { name: "月12回コース", was: "75,000円", now: "60,000円" },
    ],
    perLesson: {
      label: "週1回ペースの月4回コースなら",
      formula: "通常月額28,000円 ÷ 月4回",
      price: "7,000",
      unit: "円",
      note: "※割引前の通常料金で計算しています",
    },
    benefitsHeading: "さらに、会員さまはずっと",
    benefits: [
      {
        icon: "pin",
        title: "全国の店舗でレッスンが受けられる",
        body: "コースの回数内なら、お好きな店舗を予約できます。職場の近くやお出かけ先でも。",
      },
      {
        icon: "camera",
        title: "姿勢の変化を随時チェック",
        body: "ご入会後も姿勢を確認しながら、そのときの体に合わせてメニューを組み立てます。",
      },
    ],
    notes: [
      "※入会金・事務手数料が0円、2ヶ月目の月謝が20%OFFになるのは、2027年1月31日（日）までに体験当日にご入会いただいた方です。",
      "※20%OFFは2ヶ月目のみです。1ヶ月目と3ヶ月目以降は通常料金となります。",
      "※最低契約期間は2ヶ月です。期間内の退会・休会・プラン変更はできません。",
      "※1回あたり7,000円は、月4回コースの通常月額28,000円を4回で割った金額です。",
      "※料金はすべて税込です。",
    ],
    ctaText: "無料体験を予約する",
  },

  method: {
    eyebrow: "METHOD",
    heading: "一人ひとりに合わせる\nパーソナルマシンピラティス",
    img: { placeholder: "マシンで全身を使うレッスン写真", src: `${ASSET}/method.jpg`, height: 440 },
    body: "専用マシン「リフォーマー」を使い、体の深いところにあるインナーマッスルへアプローチするピラティス。呼吸を意識しながら、ゆっくり丁寧に動きます。うかがったお悩みや目標をもとに、負荷も動きも一人ひとりに合わせて調整。姿勢を整えながら、しなやかで引き締まった体を目指します。",
    focusHeading: "ご相談の多いお悩み",
    focus: [
      { icon: "shoulder", title: "肩・首", area: "肩こり・首のこり" },
      { icon: "posture", title: "姿勢", area: "反り腰・猫背" },
      { icon: "line", title: "ライン", area: "引き締め・産後" },
    ],
    points: [
      {
        icon: "core",
        label: "インナーマッスルを意識する",
        desc: "硬い筋肉ではなく、しなやかで\n安定した体幹づくりを目指します。",
      },
      {
        icon: "reformer",
        label: "マシンが動きを支える",
        desc: "専用マシンが動きをサポート。\n初めての方も取り組みやすいレッスンです。",
      },
      {
        icon: "list",
        label: "その日の体に合わせたメニュー",
        desc: "動きを見ながら、その場で\n負荷や種目を組み替えます。",
      },
    ],
    note: "※効果の感じ方には個人差があります。",
  },

  benefit: {
    eyebrow: "MEMBERS",
    heading: "全国の店舗を、\nいつものコースで",
    img: { placeholder: "スタジオのマシンの写真", src: `${ASSET}/benefit.jpg` },
    body: `ご契約コースの回数内なら、全国の${BRAND}でレッスンを受けられます。平日は職場の近く、休日は相模大野と、予定に合わせて使い分けも。予約はどの店舗も同じ予約サイトから行えます。`,
    badge: "会員特典 全国150店舗以上",
    note: "※店舗数は2026年11月現在。写真は相模大野店です。",
  },

  reasons: {
    heading: `${STORE_NAME}が\n選ばれる5つの理由`,
    items: [
      {
        num: "01",
        img: { placeholder: "マンツーマン指導の写真", src: `${ASSET}/reason-1.jpg` },
        title: "完全個室×マンツーマンの\nプライベート空間",
        body: "インストラクターと1対1の完全個室。まわりの目を気にせず、自分の体とレッスンに集中できます。グループレッスンの雰囲気が合わなかった方にも選ばれています。",
      },
      {
        num: "02",
        img: { placeholder: "フォームを直している手元の写真", src: `${ASSET}/reason-2.jpg`, position: "center top" },
        title: "その場で直すから\n正しい動きが分かる",
        body: "言葉と手で、フォームをその場で修正。動きを見ながらメニューも組み替えるので、「どこに効かせるのか」を確かめながら進められます。",
      },
      {
        num: "03",
        img: { placeholder: "姿勢を確認している写真", src: `${ASSET}/reason-3.jpg`, position: "center top" },
        title: "ビフォーアフター写真で\n姿勢を見比べられる",
        body: "体験レッスンの前後に姿勢を撮影し、当日中にLINEでお送りします。ご入会後も随時チェックし、次のレッスンに活かします。",
      },
      {
        num: "04",
        img: { placeholder: "明るいスタジオ内観の写真", src: `${ASSET}/reason-4.jpg` },
        title: "駅から徒歩3分\n白を基調とした清潔な空間",
        body: "相模大野駅の南口から歩いて3分。営業は朝8:00から夜21:00まで。保育園の送りのあとや、お仕事帰りにも通いやすいスタジオです。",
      },
      {
        num: "05",
        img: { placeholder: "レッスンシーンの写真", src: `${ASSET}/reason-5.jpg`, position: "center top" },
        title: "パーソナルでも\n続けやすい月謝制",
        body: "月2回15,000円から、ペースに合わせて選べる4つのコース。完全マンツーマンのレッスンを、1回あたり6,250円から受けられます。",
        note: "※1回あたり6,250円は、月12回コース（月額75,000円・税込）を12回で割った金額です。",
      },
    ],
    ctaText: "無料体験を予約する",
    ctaSub: "初回体験 0円（初めての方対象・1/31まで）",
  },

  voices: {
    heading: "お客様の声",
    items: [
      {
        meta: "グループレッスン経験者",
        worry: "以前はグループレッスンに通っていた",
        comment:
          "細かい部分への意識が、以前のグループレッスンとは全然違う。レッスンの前後で、体に良い変化を感じる、というお声です。",
      },
      {
        meta: "ピラティスは初めて",
        worry: "体験レッスンを受けて",
        comment:
          "姿勢分析と、ピラティスの楽しさに感動した。体験のあと、その場でご入会を決められました。",
      },
      {
        meta: "お仕事帰りに通う会員さま",
        worry: "遅い時間のレッスンを利用",
        comment: "仕事の疲れがリセットされるのが良い。そう話しながら、遅い時間のレッスンに通われています。",
      },
    ],
    chipsHeading: "ご入会の決め手として多い声",
    chips: ["グループレッスンより効きを実感できた", "店舗がきれいで清潔感がある", "パーソナルなのに手頃な価格"],
    notes: [
      "※相模大野店・海老名店のお客様の声を、インストラクターの記録をもとに要約しています。",
      "※個人の感想です。効果の感じ方には個人差があります。",
    ],
  },

  flow: {
    heading: "初回体験レッスンの流れ",
    steps: [
      {
        num: "1",
        time: "開始5分前",
        title: "ご来店・お着替え",
        body: "お着替えの時間がありますので、開始5分前を目安にお越しください。更衣室もございます。",
      },
      { num: "2", time: "約5分", title: "カウンセリング", body: "お悩みや目的、運動習慣をうかがいます。" },
      {
        num: "3",
        time: "約40分",
        title: "マシンピラティスレッスン",
        body: "うかがった内容に合わせたメニューを、インストラクターがマンツーマンで進めます。",
      },
      {
        num: "4",
        time: "約10分",
        title: "プランのご案内",
        body: "目標やペースに合わせた通い方をご提案します。ご入会の手続きもこの時間に行えます。",
      },
      {
        num: "5",
        time: "約5分",
        title: "お着替え・お帰り",
        body: "レッスン前後の姿勢を比べたビフォーアフター写真を、当日中にLINEでお送りします。",
      },
    ],
    note: "※動きやすいウェアと靴下をお持ちください。ウェア・タオルの貸し出しはございません。",
  },

  faq: {
    heading: "よくあるご質問",
    items: [
      {
        q: "ピラティスが未経験でも大丈夫？",
        a: "はい、大丈夫です。インストラクターがマンツーマンで、姿勢や動きを丁寧にお伝えします。体験レッスンでは初めにカウンセリングを行い、お一人おひとりに合わせた内容で進めます。",
      },
      {
        q: "持ち物や服装を教えてください。",
        a: "動きやすいウェアと靴下をお持ちください。伸縮性のあるTシャツや、スパッツなど曲げ伸ばししやすいボトムスがおすすめです。ウェアやタオルの貸し出しはございません。ウォーターサーバーがありますので、お水はお持ちいただかなくても大丈夫です。",
      },
      {
        q: "男性も通えますか？",
        a: "はい、男性の方も制限なくご受講いただけます。ジムと併用して通われている方もいらっしゃいます。",
      },
      {
        q: "子ども連れでも受けられますか？",
        a: "お子様連れでのご来店も可能です。ただし、お子様専用のスペースはございません。小さなお子様の場合は、安全面などからレッスンが難しいことがあります。",
      },
      {
        q: "駐車場や駐輪場はありますか？",
        a: "専用の駐車場・駐輪場はございません。お車の場合は近隣のコインパーキングをご利用ください（料金はお客様のご負担となります）。",
      },
      {
        q: "入会後のレッスンは何分ですか？",
        a: "1レッスン50分です。",
      },
      {
        q: "料金プランを教えてください。",
        a: "月額は月2回コース15,000円・月4回コース28,000円・月8回コース52,000円・月12回コース75,000円（税込）です。2027年1月31日までに体験当日にご入会いただくと、入会金・事務手数料が0円になり、2ヶ月目の月謝も20%OFFになります（最低契約期間2ヶ月）。",
      },
    ],
  },

  access: {
    heading: "スタジオのご案内",
    store: {
      img: { placeholder: "スタジオが入る建物の外観", src: `${ASSET}/studio.jpg`, position: "center 78%" },
      name: STORE_NAME,
      address: "〒252-0303 神奈川県相模原市南区相模大野8-4-4\nデュオステージ相模大野1002",
      hours: "営業時間 8:00〜21:00",
      routes: ["「相模大野駅」南口から徒歩3分", "※専用の駐車場・駐輪場はございません。"],
    },
  },

  reserve: {
    heading: "無料体験のご予約",
    lead: "ご希望の日時をお選びください。\n初めての方も、お気軽にどうぞ。",
    ctaText: "無料体験を予約する",
    note: "初回体験レッスン 0円",
    notes: [
      TRIAL_NOTE,
      PERIOD_NOTE,
      "※前日19:00以降のキャンセルには、キャンセル料がかかります。",
    ],
  },

  sticky: {
    offers: [
      { label: "初回体験", value: "¥0" },
      { label: "入会金", value: "¥0", note: "体験当日のご入会で" },
    ],
    buttonText: "無料体験を予約する",
  },

  footer: {
    logo: `${ASSET}/logo.png`,
    lines: [
      "相模大野店",
      "〒252-0303 神奈川県相模原市南区相模大野8-4-4",
      "デュオステージ相模大野1002",
      "営業時間 8:00〜21:00",
    ],
  },
};

export default config;
