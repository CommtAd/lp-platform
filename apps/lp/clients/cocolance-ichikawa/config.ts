import type { ClientStatus } from "@shared/index";

/**
 * COCOLANCE（ココランス）市川店 — 女性専門・完全個室のパーソナルマシンピラティス。
 * Meta広告（Instagram / Facebook）用LP。
 *
 * 構成は seren-pilates / swan-pilates-gamagori のLP（FV → 特典 → お悩み → … → 最終CTA）を
 * 踏襲しつつ、指示書の20セクション順に並べている。文言・金額・写真はすべてこのファイルで変える。
 *
 * 配色は公式サイト（cocolance.jp/location/ichikawa/）の実測値から起こした。
 *   - ブランドブラウン #7E6A59 … 公式の見出し・本文・ロゴの色。白地 5.1:1。
 *     淡いサンド地では 4.4:1 に落ちるので、本文サイズの文字には使わず、ロゴ・罫線・大きな数字に使う。
 *   - 深いブラウン #5E4D40 … CTAの地・見出し。白地 8.3:1、サンド地 7.0:1。
 *   - オリーブ #4B4F3E … 公式のフッター地。濃色セクションの地に使う（白文字 8.9:1）。
 *   - 地色 #FBF8F3（アイボリー）/ #F4EFE5（サンド）/ #EEEDE7（リネン）… 公式のセクション地。
 *   - 見出しは Zen Old Mincho（公式と同じ）、本文は Noto Sans JP。書体は2種類だけ。
 *
 * 予約導線: **予約は hacomono で受ける。ページ内フォームは持たない**
 * （`scripts/check-rules.ts` の FORM_EXEMPT に登録済み）。
 * 全CTA（ヘッダー・FV・各CTA・追従CTA）は `reserve.url` の1か所を参照する。
 * hacomono のURLが決まったらここに入れるだけで、全ボタンが新しいタブで予約ページを開く。
 * 空のあいだは最終CTA（#reserve）へのページ内リンクになる。他店舗の予約URLは流用しないこと。
 *
 * 公開前に確認が必要な項目は同じフォルダの CONFIRM.md にまとめてある。
 */

export interface Slot {
  /** public/clients/cocolance-ichikawa/ 配下の画像。 */
  src: string;
  alt: string;
  /** object-position。顔や手元が切れないよう写真ごとに指定する。 */
  position?: string;
}

export interface Benefit {
  label: string;
  title: string;
  /** 適用条件。省略禁止の条件（当日入会など）は必ずここに書く。 */
  condition?: string;
  /** 通常価格（税込・「円」はレイアウト側で付ける）。無ければ二重価格を出さない。 */
  regular?: string;
  /** 「0円」「プレゼント」など。 */
  now: string;
}

export interface CocolanceConfig {
  slug: string;
  status?: ClientStatus;
  meta: { title: string; description: string; ogpImage?: string };

  brand: { name: string; store: string; service: string; access: string };

  fv: {
    hero: Slot;
    catch: string;
    service: string;
    features: string[];
    support: string[];
  };

  campaign: {
    heading: string;
    trial: Benefit;
    admission: Benefit;
    /**
     * 口コミ特典。**対象媒体の規約確認が済むまで公開前必須の確認項目（CONFIRM.md A3）。**
     * `enabled: false` にすると特典03がLP全体（FV・特典・最終CTA・FAQ）から消える。
     */
    reviewGift: Benefit & { enabled: boolean };
    plus: string;
    reassurance: string[];
    priceNote: string;
  };

  worry: { heading: string; items: string[]; closing: string; photo: Slot };

  posture: {
    eyebrow: string;
    heading: string;
    sub: string;
    body: string[];
    photo: Slot;
    sidePhotos: Slot[];
    steps: { num: string; title: string; text: string }[];
    appeal: string[];
    ctaLabel: string;
  };

  future: {
    heading: string;
    items: { num: string; title: string; text: string; img: Slot }[];
  };

  reasons: {
    heading: string;
    items: { num: string; title: string; lead: string; text: string; img: Slot }[];
  };

  midCampaign: { heading: string; items: string[] };

  beginner: {
    heading: string;
    body: string[];
    photo: Slot;
    merits: string[];
    compare: { heading: string; rows: { label: string; personal: string; group: string }[]; note: string };
  };

  amenities: {
    heading: string;
    sub: string;
    items: { name: string; kind: "rental" | "free" }[];
    note: string;
    photos: Slot[];
    closing: string;
  };

  kids: {
    heading: string;
    sub: string;
    body: string[];
    photo: Slot;
    items: string[];
    note: string;
  };

  studio: { heading: string; body: string; main: Slot; grid: Slot[] };

  price: {
    heading: string;
    plans: { name: string; monthly: string; perLesson: string }[];
    lessonLength: string;
    single: string;
    notes: string[];
  };

  flow: {
    heading: string;
    steps: { num: string; title: string; text: string; img: Slot }[];
    note: string;
  };

  reserveCta: { heading: string; lead: string; chips: string[] };

  relief: { heading: string; items: string[]; closing: string };

  store: {
    name: string;
    service: string;
    zip: string;
    address: string;
    access: string;
    hours: string;
    closed: string;
    photo: Slot;
    mapEmbedSrc: string;
    mapUrl: string;
  };

  faq: { heading: string; items: { q: string; a: string; reviewGiftOnly?: boolean }[] };

  closing: { heading: string; tags: string; photo: Slot };

  /** 予約。全CTAがここを参照する。 */
  reserve: {
    /** hacomono の体験予約URL。空文字のあいだは最終CTA（#reserve）へのページ内リンク。 */
    url: string;
    label: string;
    note: string;
  };

  footer: { company: string; privacyUrl: string; copyright: string };

  sticky: { note: string; buttonText: string; showAfter: number };
}

const ASSET = "/clients/cocolance-ichikawa";
const ADDRESS = "千葉県市川市新田5丁目18-15 フィル・パーク3階";

const config: CocolanceConfig = {
  slug: "cocolance-ichikawa",
  status: "draft",
  meta: {
    title: "COCOLANCE 市川店｜女性専門・完全個室パーソナルマシンピラティス｜無料体験・姿勢分析",
    description:
      "市川駅徒歩4分。女性専門・完全個室のパーソナルマシンピラティス、COCOLANCE市川店。解剖学・運動学に基づく無料姿勢分析。手ぶらOK・お子様連れOK。初回無料体験受付中。",
    /* 相対パスだと metadataBase が別ドメインに解決されるため、本番の絶対URLで持つ。 */
    ogpImage: "https://fitness-lp.commitad.com/clients/cocolance-ichikawa/ogp.jpg",
  },

  brand: {
    name: "COCOLANCE",
    store: "市川店",
    service: "女性専門パーソナルマシンピラティス",
    access: "市川駅 徒歩4分",
  },

  fv: {
    /* 広告用素材 IMG_9742（市川店・ラダーバレルでの指導風景）。 */
    hero: {
      src: `${ASSET}/fv.webp`,
      alt: "女性インストラクターが、ラダーバレルで身体を伸ばすお客様の腕を支えている様子",
      position: "62% 30%",
    },
    catch: "私だけの空間で、\n私らしい身体づくり。",
    service: "女性専門\nパーソナルマシンピラティス",
    features: ["完全個室", "マンツーマン", "無料姿勢分析"],
    support: ["手ぶらOK", "初心者歓迎", "お子様連れOK"],
  },

  campaign: {
    heading: "まずは無料体験から、\n自分の身体を知ることから\n始めませんか？",
    trial: { label: "特典01", title: "初回体験レッスン", regular: "7,700", now: "0円" },
    admission: {
      label: "特典02",
      title: "入会金",
      condition: "体験当日のご入会で",
      regular: "33,000",
      now: "0円",
    },
    reviewGift: {
      enabled: true,
      label: "特典03",
      title: "ピラティスソックス",
      condition: "口コミのご記入で",
      now: "プレゼント",
    },
    plus: "解剖学・運動学に基づく姿勢分析も無料",
    reassurance: ["手ぶらOK", "お子様連れOK", "無理な勧誘なし"],
    priceNote: "※金額はすべて税込です。",
  },

  worry: {
    heading: "こんなお悩み、\nありませんか？",
    items: [
      "猫背や巻き肩など、姿勢が気になる",
      "お腹まわりやボディラインを整えたい",
      "自分に合った運動が分からない",
      "グループレッスンについていけるか不安",
      "周りの目を気にせず運動したい",
      "子育て中で自分の時間がなかなか取れない",
    ],
    closing: "そんな女性のための、\n完全個室パーソナルピラティス。",
    /* 広告用素材 S__4128830（市川店の個室。窓際のマシン）。 */
    photo: {
      src: `${ASSET}/private-room.webp`,
      alt: "窓から自然光が入る、COCOLANCE市川店の個室スタジオ",
      position: "50% 60%",
    },
  },

  posture: {
    eyebrow: "解剖学・運動学に基づく",
    heading: "まずは、\n自分の身体を知ることから。",
    sub: "解剖学・運動学に基づく\n姿勢分析が無料で受けられる。",
    body: [
      "COCOLANCEでは、解剖学・運動学に基づき、一人ひとりの姿勢や身体の状態を確認します。",
      "身体の特徴や動き方を把握したうえで、お客様の目的や身体に合わせたレッスンをご提案します。",
    ],
    /* 広告用素材 S__4128831（肩の位置を確認する様子）。 */
    photo: {
      src: `${ASSET}/posture.webp`,
      alt: "インストラクターがお客様の肩の位置に手を添えて、立ち姿勢を確認している様子",
      position: "50% 35%",
    },
    /* 体験の流れの動画（Canva Video Export(3)）から切り出した静止画。 */
    sidePhotos: [
      {
        src: `${ASSET}/posture-check.webp`,
        alt: "立った姿勢で、インストラクターが背中の状態を確認している様子",
        position: "45% 40%",
      },
      {
        src: `${ASSET}/posture-bend.webp`,
        alt: "前屈の動きで、身体の使い方を確認している様子",
        position: "45% 50%",
      },
    ],
    steps: [
      { num: "01", title: "姿勢・身体の状態を確認", text: "立ち姿勢や、前屈などの動きを見ながら、今の身体の状態を確認します。" },
      { num: "02", title: "身体の特徴や課題を把握", text: "確認した内容とお悩み・目標をもとに、身体の特徴を整理します。" },
      { num: "03", title: "一人ひとりに合わせたレッスン", text: "把握した内容に合わせて、マシンや動きを選んでレッスンを組み立てます。" },
    ],
    /* 「ただ身体を動かすだけではなく、〜アプローチ。」は顧客指示で削除（2026-12-01）。 */
    appeal: ["姿勢分析から始める\nオーダーメイドピラティス。"],
    ctaLabel: "無料体験・姿勢分析を予約する",
  },

  future: {
    heading: "自分の身体が、\nもっと好きになる。",
    items: [
      {
        num: "01",
        title: "すっきりとした\n美しい姿勢へ",
        text: "身体のバランスや使い方を意識し、美しい立ち姿を目指します。",
        img: { src: `${ASSET}/future-01.webp`, alt: "キャデラックの前で、背すじを伸ばして立つインストラクター", position: "62% 30%" },
      },
      {
        num: "02",
        title: "しなやかな\nボディラインへ",
        text: "身体を支える筋肉を使いながら、しなやかなボディラインを目指します。",
        img: { src: `${ASSET}/future-02.webp`, alt: "ラダーバレルで脚を伸ばすエクササイズ", position: "55% 40%" },
      },
      {
        num: "03",
        title: "軽やかに動ける\n身体へ",
        text: "柔軟性や身体の使い方を意識し、日常生活でも動きやすい身体づくりをサポートします。",
        img: { src: `${ASSET}/future-03.webp`, alt: "キャデラックで脚を高く上げるエクササイズ", position: "45% 35%" },
      },
      {
        num: "04",
        title: "心地よい\n自分時間へ",
        text: "呼吸と身体の動きに集中し、自分自身と向き合う時間を。",
        img: { src: `${ASSET}/future-04.webp`, alt: "やわらかな照明の中、マシンにつかまって微笑む様子", position: "48% 25%" },
      },
    ],
  },

  reasons: {
    heading: "COCOLANCEが選ばれる\n6つの理由",
    items: [
      {
        num: "01",
        title: "完全個室の\nプライベート空間",
        lead: "周りの目を気にせず、自分のペースで。",
        text: "完全個室だからこそ、周囲を気にすることなくレッスンに集中できます。",
        img: { src: `${ASSET}/studio-wide.webp`, alt: "木目の壁と円形のミラーがある、COCOLANCE市川店の個室", position: "50% 55%" },
      },
      {
        num: "02",
        title: "解剖学・運動学に基づく\n姿勢分析",
        lead: "自分の身体を知ることから始める。",
        text: "姿勢や身体の状態を確認し、一人ひとりの身体に合わせたレッスンをご提案します。",
        img: { src: `${ASSET}/counseling.webp`, alt: "インストラクターが、お客様と向き合って身体の状態を説明している様子", position: "62% 40%" },
      },
      {
        num: "03",
        title: "オーダーメイドの\nマンツーマンレッスン",
        lead: "身体も目標も、人それぞれだから。",
        text: "運動経験や身体の状態、目的に合わせて、インストラクターが丁寧にサポートします。",
        img: { src: `${ASSET}/manto.webp`, alt: "インストラクターが、腕を伸ばすお客様の腰に手を添えてサポートしている様子", position: "60% 35%" },
      },
      {
        num: "04",
        title: "女性専門・\n女性インストラクター",
        lead: "女性ならではの身体の悩みに寄り添う。",
        text: "初めての方でも相談しやすく、安心してレッスンを受けられる環境をご用意しています。",
        img: { src: `${ASSET}/instructor.webp`, alt: "笑顔でお客様と話す女性インストラクター", position: "60% 35%" },
      },
      {
        num: "05",
        title: "充実した無料レンタル・\nアメニティ",
        lead: "必要なものは、すべてスタジオに。",
        text: "ウェアやソックス、タオル、お水などをご用意しているため、手ぶらで気軽にお越しいただけます。",
        img: { src: `${ASSET}/reception.webp`, alt: "スタジオの受付で、インストラクターがお客様をご案内している様子", position: "50% 45%" },
      },
      {
        num: "06",
        title: "お子様連れでも\n通える",
        lead: "子育て中も、自分のための時間を。",
        text: "おもちゃやベビーサークルを完備。お子様と一緒にご来店いただけます。",
        img: { src: `${ASSET}/kids-toys.webp`, alt: "スタジオに用意しているお子様向けのおもちゃと絵本", position: "55% 50%" },
      },
    ],
  },

  midCampaign: {
    heading: "まずは無料で、\n自分に合った\nピラティスを体験。",
    items: ["初回体験0円", "無料姿勢分析", "当日入会で\n入会金0円", "手ぶらOK"],
  },

  beginner: {
    heading: "初めてのピラティス\nだからこそ、\nマンツーマンという選択。",
    body: [
      "インストラクターが一人ひとりの動きを確認し、身体の状態や運動経験に合わせてサポートします。",
      "身体が硬い方や運動が苦手な方でも、自分のペースで始められます。",
    ],
    /* 広告用素材 IMG_9736（リフォーマーで手を取ってサポートする様子）。 */
    photo: {
      src: `${ASSET}/beginner.webp`,
      alt: "リフォーマーに座るお客様の手を取り、インストラクターが動きを伝えている様子",
      position: "40% 45%",
    },
    merits: [
      "自分に合った運動強度",
      "丁寧なフォームサポート",
      "身体の状態に合わせたメニュー",
      "周りを気にせず質問できる",
      "自分のペースでレッスンできる",
    ],
    compare: {
      heading: "パーソナルとグループの違い",
      rows: [
        { label: "指導", personal: "あなた一人に合わせて", group: "参加者全体に向けて" },
        { label: "ペース", personal: "自分のペースで", group: "クラスの進行に合わせて" },
        { label: "質問", personal: "その場で気軽に", group: "レッスンの前後に" },
        { label: "空間", personal: "完全個室", group: "ほかの参加者と一緒" },
      ],
      note: "大勢で楽しめるグループにも良さがあります。初めての方や、自分の身体に合わせて進めたい方にはパーソナルがおすすめです。",
    },
  },

  amenities: {
    heading: "持ち物は、\n必要ありません。",
    sub: "仕事帰りも、お出かけついでも。\n手ぶらで通えるピラティス。",
    /* レンタル（お返しいただくもの）と無料提供（お使いいただけるもの）の区分は CONFIRM.md B6。 */
    items: [
      { name: "ウェア", kind: "rental" },
      { name: "ピラティスソックス", kind: "rental" },
      { name: "タオル", kind: "rental" },
      { name: "ヘアゴム", kind: "free" },
      { name: "汗拭きシート", kind: "free" },
      { name: "お水", kind: "free" },
    ],
    note: "すべて無料でご利用いただけます。",
    /* 店舗紹介の動画（Canva Video Export）から切り出した静止画。 */
    photos: [
      { src: `${ASSET}/amenity-basket.webp`, alt: "更衣スペースに置かれたかごと、スキンケアシートなどのアメニティ", position: "50% 50%" },
      { src: `${ASSET}/shelf.webp`, alt: "ランプとタオルが置かれた棚", position: "40% 60%" },
    ],
    closing: "思い立ったときに、気軽に通える。\n忙しい毎日にも、ピラティスを。",
  },

  kids: {
    heading: "ママになっても、\n自分のための時間を。",
    sub: "お子様と一緒に通える\n完全個室パーソナルピラティス。",
    body: [
      "子育て中の方にも気軽にお越しいただけるよう、お子様連れでのご来店に対応しています。",
      "完全個室の空間で、周囲を気にすることなくレッスンを受けていただけます。",
    ],
    /* 広告用素材 S__4128837。ベビーサークルの写真はまだ無い（CONFIRM.md C2）。 */
    photo: {
      src: `${ASSET}/kids-toys.webp`,
      alt: "スタジオに用意しているお子様向けのおもちゃと絵本",
      position: "55% 50%",
    },
    items: ["おもちゃ完備", "ベビーサークル完備", "お子様連れでのご来店OK"],
    note: "※お子様のお預かり（託児）は行っておりません。",
  },

  studio: {
    heading: "日常を離れ、\n自分と向き合う\nプライベート空間。",
    body: "木の温もりと、やわらかな灯り。バリの空気をまとった落ち着いた個室で、レッスンの時間をお過ごしください。",
    main: { src: `${ASSET}/studio-01.webp`, alt: "リフォーマー・キャデラック・バレルが並ぶスタジオ", position: "50% 55%" },
    grid: [
      { src: `${ASSET}/studio-02.webp`, alt: "窓から光が入る明るいスタジオ", position: "50% 50%" },
      { src: `${ASSET}/studio-03.webp`, alt: "木目の壁と円形ミラーのあるスタジオ", position: "50% 50%" },
      { src: `${ASSET}/studio-05.webp`, alt: "円形ミラーとキャデラックのある個室", position: "50% 50%" },
      { src: `${ASSET}/studio-04.webp`, alt: "スタジオへ続く白い廊下", position: "50% 50%" },
    ],
  },

  price: {
    heading: "ライフスタイルに合わせて\n選べる料金プラン",
    plans: [
      { name: "月4回", monthly: "35,200", perLesson: "8,800" },
      { name: "月8回", monthly: "68,640", perLesson: "8,580" },
      { name: "月12回", monthly: "100,320", perLesson: "8,360" },
    ],
    lessonLength: "1レッスン55分",
    single: "9,350",
    notes: ["金額はすべて税込です。", "レンタル用品・アメニティも無料でご利用いただけます。"],
  },

  flow: {
    heading: "初めてでも安心。\n無料体験レッスンの流れ。",
    steps: [
      {
        num: "01",
        title: "体験予約",
        text: "予約ページからご希望の日程を選択してください。",
        img: { src: `${ASSET}/flow-01.webp`, alt: "COCOLANCE市川店の入口の看板", position: "50% 50%" },
      },
      {
        num: "02",
        title: "ご来店・お着替え",
        text: "ウェアやソックスなどをご用意していますので、手ぶらでお越しいただけます。",
        img: { src: `${ASSET}/flow-02.webp`, alt: "スタジオの入口でお客様をお迎えする様子", position: "50% 50%" },
      },
      {
        num: "03",
        title: "カウンセリング",
        text: "身体のお悩みや運動経験、目標についてお伺いします。",
        img: { src: `${ASSET}/flow-03.webp`, alt: "向かい合ってお話を伺うカウンセリングの様子", position: "50% 40%" },
      },
      {
        num: "04",
        title: "無料姿勢分析",
        text: "解剖学・運動学に基づき、姿勢や身体の状態を確認します。",
        img: { src: `${ASSET}/flow-04.webp`, alt: "インストラクターが背中に手を当てて姿勢を確認する様子", position: "50% 45%" },
      },
      {
        num: "05",
        title: "マシンピラティス体験",
        text: "姿勢分析の内容やお悩みに合わせた、マンツーマンレッスンをご体験いただきます。",
        img: { src: `${ASSET}/flow-05.webp`, alt: "リフォーマーでのマンツーマンレッスン", position: "50% 50%" },
      },
      {
        num: "06",
        title: "フィードバック・ご案内",
        text: "身体の状態や今後のレッスンについてご案内します。",
        img: { src: `${ASSET}/flow-06.webp`, alt: "レッスン後に身体の状態をお伝えする様子", position: "50% 45%" },
      },
    ],
    note: "無理な勧誘はございませんので、安心してご体験ください。",
  },

  reserveCta: {
    heading: "まずは、\n自分の身体を知ることから。",
    lead: "無料姿勢分析付き\nパーソナルマシンピラティス体験",
    chips: ["手ぶらOK", "お子様連れOK", "無理な勧誘なし"],
  },

  relief: {
    heading: "初めての方も、\n安心してお越しください。",
    items: [
      "女性専門",
      "完全個室",
      "運動初心者歓迎",
      "身体が硬くてもOK",
      "無料姿勢分析",
      "手ぶらOK",
      "お子様連れOK",
      "無理な勧誘なし",
    ],
    closing: "まずは体験して、\n自分に合うかどうかを\nお確かめください。",
  },

  store: {
    name: "COCOLANCE 市川店",
    service: "女性専門パーソナルマシンピラティス",
    zip: "〒272-0035",
    address: "千葉県市川市新田5丁目18-15\nフィル・パーク3階",
    access: "市川駅 徒歩4分",
    hours: "9:00〜21:45",
    closed: "年末年始",
    /* 広告用素材 S__4128835（市川店の外観）。 */
    photo: { src: `${ASSET}/exterior.webp`, alt: "COCOLANCE市川店が入る、白い3階建ての建物の外観", position: "50% 55%" },
    mapEmbedSrc: "https://maps.google.com/maps?q=" + encodeURIComponent(ADDRESS) + "&z=16&output=embed",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(ADDRESS),
  },

  faq: {
    heading: "よくあるご質問",
    items: [
      {
        q: "ピラティスが初めてでも大丈夫ですか？",
        a: "はい。運動経験や身体の状態に合わせてインストラクターが丁寧にサポートします。",
      },
      { q: "身体が硬くても大丈夫ですか？", a: "はい。無理のない範囲でレッスンを進めますので、ご安心ください。" },
      {
        q: "体験レッスンに必要な持ち物はありますか？",
        a: "ウェア・ピラティスソックス・ヘアゴム・タオル・汗拭きシート・お水をご用意しています。手ぶらでお越しいただけます。",
      },
      {
        q: "子どもを連れて行くことはできますか？",
        a: "はい。おもちゃやベビーサークルを完備していますので、お子様と一緒にご来店いただけます。",
      },
      { q: "姿勢分析は追加料金がかかりますか？", a: "いいえ。解剖学・運動学に基づく姿勢分析を無料で実施しています。" },
      { q: "他の利用者と一緒にレッスンを受けますか？", a: "完全個室でのマンツーマンレッスンとなります。" },
      { q: "入会金が無料になる条件はありますか？", a: "体験レッスン当日にご入会いただいた方が対象となります。" },
      {
        q: "体験後に入会しなくても大丈夫ですか？",
        a: "はい。無理な勧誘は行っておりません。まずはお気軽に体験レッスンへお越しください。",
      },
    ],
  },

  closing: {
    heading: "私のための時間が、\nこれからの私をつくる。",
    tags: "女性専門・完全個室・マンツーマン",
    /* 広告用素材 S__4128834（キャデラックでのマンツーマンレッスン）。 */
    photo: { src: `${ASSET}/closing.webp`, alt: "キャデラックで行うマンツーマンレッスン", position: "45% 45%" },
  },

  reserve: {
    /*
       予約URL（全CTA共通）。hacomono の体験予約URLが決まったらここだけ差し替える。
       例: "https://xxxx.hacomono.jp/reserve/..."（他店舗のURLは使わない）
       空のあいだは最終CTA（#reserve）へのページ内リンクになる。
    */
    url: "",
    label: "無料体験レッスンを予約する",
    note: "無理な勧誘はございません。",
  },

  footer: {
    company: "運営：株式会社EMILUS",
    privacyUrl: "https://cocolance.jp/privacy-policy/",
    copyright: "© COCOLANCE",
  },

  sticky: { note: "初回体験 0円｜無料姿勢分析付き", buttonText: "無料体験レッスンを予約する", showAfter: 700 },
};

export default config;
