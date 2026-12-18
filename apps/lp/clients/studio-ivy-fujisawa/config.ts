import type { ClientStatus } from "@shared/index";

const ASSET = "/clients/studio-ivy-fujisawa";

/**
 * 店舗名。ご依頼時の「正式表記」に従う。公式HP・予約ページ・ロゴは「STUDIO IVY 藤沢店」表記なので、
 * 顧客確認で表記が変わったらこの1行だけ直す（CONFIRM.md 参照）。
 */
const STORE_NAME = "Pilates IVY 藤沢店";

/** 体験無料の対象条件（出典: 予約ページの「初めての方へ」）。体験価格の近くに必ず置く。 */
const TRIAL_NOTE =
  "※体験無料は、STUDIO IVY各店のご利用が初めての方が対象です（いずれかの店舗でおひとり様1回まで）。";

/** 入会特典の条件。進呈の時期・対象プランは未確認なので、断定せず店舗確認に寄せている。 */
const GIFT_NOTE =
  "※ピラティスソックスは、藤沢店にご入会の方への特典です。進呈の条件は体験時にスタッフへご確認ください。";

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
  /** 全CTAの共通遷移先（外部の予約システム）。予約URLはここ1か所だけに書く。 */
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
    trial: { label: string; sub: string; was: string; price: string; unit: string };
    /** 改行しない設定。各全角8字まで。 */
    tags: string[];
    notes: string[];
    ctaText: string;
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
    was: string;
    headingHighlight: string;
    lead: string;
    items: { icon: string; title: string; body: string }[];
    photos: [Slot, Slot];
    notes: string[];
    ctaText: string;
  };

  /** ご入会特典と月額料金 */
  campaign: {
    ribbonEn: string;
    ribbonJa: string;
    heading: string;
    gift: { label: string; lead: string; name: string; badge: string };
    plansHeading: string;
    plansColumns: [string, string, string];
    plans: { name: string; monthly: string; perLesson: string; recommend?: boolean }[];
    perLesson: { label: string; formula: string; pre: string; price: string; unit: string };
    notes: string[];
    ctaText: string;
  };

  method: {
    eyebrow: string;
    heading: string;
    img: Slot;
    body: string;
    focusHeading: string;
    /** 訴求候補であって相談件数の順位ではないので、番号は付けない。 */
    focus: { icon: string; title: string; area: string }[];
    points: { icon: string; label: string; desc: string }[];
    note: string;
  };

  reasons: {
    heading: string;
    items: { num: string; img: Slot; title: string; body: string }[];
    ctaText: string;
    ctaSub: string;
  };

  /** Googleマップの口コミの要約。原文の引用ではない（出典の対応は CONFIRM.md）。 */
  voices: {
    heading: string;
    items: { meta: string; before: string; comment: string }[];
    chipsHeading: string;
    chips: string[];
    notes: string[];
  };

  flow: {
    heading: string;
    steps: { num: string; title: string; body: string }[];
    note: string;
  };

  faq: { heading: string; items: { q: string; a: string }[] };

  access: {
    heading: string;
    store: {
      img: Slot;
      name: string;
      address: string;
      hours: string;
      routes: string[];
    };
  };

  /** 末尾の予約導線（予約システムへの誘導CTA）。 */
  reserve: {
    heading: string;
    lead: string;
    ctaText: string;
    ctaSub: string;
    notes: string[];
  };

  sticky: {
    /** `compact` は値が長い（文字の）ときに指定。1行に収まる文字サイズにする。 */
    offers: { label: string; value: string; compact?: boolean }[];
    buttonText: string;
  };

  /** フッター。先頭にロゴ（`logo`、代替テキストは `name`）、続けて住所などの行。 */
  footer: { logo: string; name: string; lines: string[] };
}

const config: IvyConfig = {
  slug: "studio-ivy-fujisawa",
  status: "draft",
  ctaUrl: "https://mypage.pilates-ivy.jp/reserve/schedule/157/140",
  meta: {
    title: `${STORE_NAME}｜完全パーソナルのマシンピラティス 50分体験0円`,
    description:
      "藤沢駅徒歩5分。完全個室・マンツーマンのパーソナルマシンピラティス。姿勢やボディラインが気になる方、運動が久しぶりの方へ。初めての方は50分体験レッスンが通常4,500円→0円。",
    ogpImage: `${ASSET}/hero.jpg`,
  },

  header: {
    logo: `${ASSET}/logo.png`,
    brand: STORE_NAME,
    access: [{ station: "藤沢駅", walk: "徒歩5分" }],
  },

  offerBar: {
    text: "＼ 50分体験レッスン 0円 受付中 ／",
    sub: "藤沢店限定 ご入会でピラティスソックスプレゼント",
  },

  fv: {
    catchTop: "藤沢駅 徒歩5分｜完全パーソナル",
    catchLines: ["姿勢とボディラインを整える", "完全個室のマシンピラティス"],
    lead: "一人ひとりの身体の状態と目標に合わせて、\nインストラクターがマンツーマンでサポート。",
    hero: {
      placeholder: "マシンピラティスの指導シーン（全面）",
      src: `${ASSET}/hero.jpg`,
      position: "center",
    },
    trial: {
      label: "50分体験レッスン",
      sub: "カウンセリングつき",
      was: "通常4,500円",
      price: "0",
      unit: "円",
    },
    tags: ["完全個室", "マンツーマン", "初心者歓迎"],
    notes: [TRIAL_NOTE],
    ctaText: "無料体験を予約する",
  },

  worry: {
    heading: "こんなお悩み、ありませんか？",
    items: [
      "猫背・巻き肩など、姿勢のクセが気になる",
      "肩まわりのこわばりや、身体の重さを感じる",
      "下半身やお腹まわりのラインを整えたい",
      "運動が久しぶりで、ついていけるか不安",
      "グループレッスンだと、正しく動けているか分からない",
      "ピラティスは初めて。基礎から教わりたい",
    ],
    closingPre: "そのお悩み、",
    closingHighlight: "あなたに合わせた個別レッスンで。",
  },

  trial: {
    eyebrow: "TRIAL LESSON",
    headingPre: "50分体験レッスンが",
    was: "通常4,500円",
    headingHighlight: "0円",
    lead: "お悩みのヒアリングからマシンピラティスまで。\n完全パーソナルのレッスンを\nそのまま体験できます。",
    items: [
      {
        icon: "chat",
        title: "ヒアリング",
        body: "現在の身体の状態やお悩み、これまでの運動習慣、目指したい姿をうかがいます。",
      },
      {
        icon: "reformer",
        title: "マシンピラティス体験",
        body: "うかがった内容をもとに、インストラクターがマンツーマンで丁寧に進めます。",
      },
      {
        icon: "calendar",
        title: "料金・通い方のご案内",
        body: "目標やペースに合わせて、料金プランと通い方をご案内します。",
      },
    ],
    photos: [
      { placeholder: "カウンセリングの写真", src: `${ASSET}/trial-counseling.jpg` },
      { placeholder: "マンツーマン指導の写真", src: `${ASSET}/trial-lesson.jpg` },
    ],
    notes: [TRIAL_NOTE],
    ctaText: "無料体験を予約する",
  },

  campaign: {
    ribbonEn: "Special Gift",
    ribbonJa: "藤沢店限定 ご入会特典",
    heading: "ご入会の方へ\n藤沢店だけのプレゼント",
    gift: {
      label: "特典",
      lead: "レッスンですぐに使える",
      name: "ピラティスソックス",
      badge: "プレゼント",
    },
    plansHeading: "選べる月額料金プラン",
    plansColumns: ["プラン", "月額（税込）", "1回あたり"],
    plans: [
      { name: "月2回プラン", monthly: "15,000円", perLesson: "7,500円" },
      { name: "月4回プラン", monthly: "28,000円", perLesson: "7,000円", recommend: true },
      { name: "月8回プラン", monthly: "52,000円", perLesson: "6,500円" },
      { name: "月12回プラン", monthly: "75,000円", perLesson: "6,250円" },
    ],
    perLesson: {
      label: "週1回ペースで通える、月4回プランなら",
      formula: "月額28,000円 ÷ 月4回",
      pre: "1回あたり",
      price: "7,000",
      unit: "円",
    },
    notes: [
      GIFT_NOTE,
      "※料金はすべて税込です。",
      "※1回あたりの料金は「月額料金÷月のレッスン回数」で計算しています（例：月4回プラン 28,000円÷4回＝7,000円）。",
      "※ご契約条件の詳細は、ご入会前に店舗でご確認ください。",
    ],
    ctaText: "無料体験を予約する",
  },

  method: {
    eyebrow: "METHOD",
    heading: "一人ひとりに合わせる\nマシンピラティス",
    img: {
      placeholder: "マシンの上で全身を使うレッスン写真",
      src: `${ASSET}/method.jpg`,
      height: 440,
      position: "center 40%",
    },
    body: "専用マシン「リフォーマー」を使い、身体の深層部にあるインナーマッスルへアプローチするピラティス。カウンセリングでうかがった身体の状態や目標をもとに、負荷や動きを一人ひとりに合わせて調整します。姿勢を整えながら、引き締まったボディラインを目指す身体づくりをサポートします。",
    focusHeading: "こんなお悩みに向き合います",
    focus: [
      { icon: "posture", title: "姿勢", area: "猫背・巻き肩" },
      { icon: "shoulder", title: "肩まわり", area: "こわばり・重さ" },
      { icon: "line", title: "ライン", area: "下半身・お腹まわり" },
    ],
    points: [
      {
        icon: "core",
        label: "インナーマッスルにアプローチ",
        desc: "しなやかで安定した体幹づくりを目指します。",
      },
      {
        icon: "reformer",
        label: "マシンが動きをサポート",
        desc: "専用マシンが動きを支えるので、運動が苦手な方や初めての方も取り組みやすいレッスンです。",
      },
      {
        icon: "list",
        label: "目標に合わせたオーダーメイド",
        desc: "体力や目的に合わせて、無理のない負荷と内容をご提案します。",
      },
    ],
    note: "※効果の感じ方には個人差があります。",
  },

  reasons: {
    heading: `${STORE_NAME}が\n選ばれる5つの理由`,
    items: [
      {
        num: "01",
        img: { placeholder: "マンツーマン指導の写真", src: `${ASSET}/reason-personal.jpg` },
        title: "完全パーソナルで\n一人ひとりと向き合う",
        body: "インストラクターとお客様が1対1で向き合う、完全プライベート制。まわりの目を気にせず、自分の身体とレッスンに集中できます。",
      },
      {
        num: "02",
        img: {
          placeholder: "カウンセリングの写真",
          src: `${ASSET}/reason-custom.jpg`,
          height: 320,
        },
        title: "身体の状態や目標に\n合わせたレッスン",
        body: "丁寧なカウンセリングで、現在の状態と理想の姿をヒアリング。その内容をもとに、ペースや目標に合わせたオーダーメイドのプログラムをご提案します。",
      },
      {
        num: "03",
        img: {
          placeholder: "マシンを使ったレッスンの写真",
          src: `${ASSET}/reason-machine.jpg`,
          position: "center 60%",
        },
        title: "マシンが支えるから\n正しい動きを身につけやすい",
        body: "ピラティス専用マシンが動きをサポート。フォームを確かめながら、使いたい部位を意識して身体を動かせます。",
      },
      {
        num: "04",
        img: {
          placeholder: "ビルの外観写真",
          src: `${ASSET}/reason-access.jpg`,
          position: "center 85%",
        },
        title: "藤沢駅から徒歩5分の\n通いやすい立地",
        body: "駅から歩いて通えて、営業時間は8:00〜21:00。お仕事の前後やお出かけのついでなど、毎日の予定に組み込みやすいスタジオです。",
      },
      {
        num: "05",
        img: {
          placeholder: "スタッフとお客様が話している写真",
          src: `${ASSET}/reason-beginner.jpg`,
          position: "center 30%",
        },
        title: "初めてでも\n相談しやすい体験レッスン",
        body: "体験はヒアリングからスタート。運動が久しぶりの方も、気になることや不安なことを先に相談してから、レッスンに入れます。",
      },
    ],
    ctaText: "無料体験を予約する",
    ctaSub: "50分体験レッスン 通常4,500円 → 0円（初めての方対象）",
  },

  voices: {
    heading: "Googleに寄せられた口コミ",
    items: [
      {
        meta: "グループレッスン経験者",
        before: "正しく動けているか分からなかった",
        comment:
          "その日の身体の状態やペースに合わせて、レッスンを組み立ててもらえるのが魅力。動きも細かく見て直してもらえるので、前向きに続けられている、というお声です。",
      },
      {
        meta: "ピラティスを始めて2ヶ月",
        before: "身体が硬く、始めた頃は筋肉痛も",
        comment:
          "回数を重ねるごとに、レッスン後の心地よさを感じるように。室内が清潔で、トレーナーの説明も分かりやすい、というお声です。",
      },
      {
        meta: "マシンは初めて",
        before: "身体が硬い",
        comment:
          "パーソナル空間なので、人目を気にせず快適に受けられた。意識する部位や呼吸の仕方まで細かく教わり、普段の姿勢を意識するきっかけになった、というお声です。",
      },
    ],
    chipsHeading: "口コミで多く挙がっていたこと",
    chips: ["スタジオに清潔感がある", "説明が丁寧で分かりやすい", "自分の身体に合わせてくれる"],
    notes: [
      "※Googleマップの口コミを、当ページ用に要約しています。",
      "※個人の感想です。効果の感じ方には個人差があります。",
    ],
  },

  flow: {
    heading: "体験レッスンの流れ",
    steps: [
      {
        num: "1",
        title: "ご来店",
        body: "お着替えの時間がありますので、開始5分前を目安にお越しください。更衣室もございます。",
      },
      {
        num: "2",
        title: "ヒアリング",
        body: "お悩みや目標、現在の身体の状態、これまでの運動習慣をうかがいます。",
      },
      {
        num: "3",
        title: "マシンピラティス体験",
        body: "うかがった内容をもとに、インストラクターがマンツーマンでレッスンを進めます。",
      },
      {
        num: "4",
        title: "料金・通い方のご案内",
        body: "目標やペースに合わせて、料金プランと通い方をご案内します。",
      },
    ],
    note: "※動きやすいウェアと靴下をお持ちください。",
  },

  faq: {
    heading: "よくあるご質問",
    items: [
      {
        q: "ピラティスが未経験でも大丈夫ですか？",
        a: "はい、大丈夫です。インストラクターがマンツーマンで、姿勢や動きを丁寧にお伝えします。体験レッスンでは初めにカウンセリングを行い、お一人おひとりに合わせた内容をご提案します。",
      },
      {
        q: "無料体験は誰でも受けられますか？",
        a: "STUDIO IVY各店のご利用が初めての方が対象です。いずれかの店舗で、おひとり様1回までとさせていただいています。",
      },
      {
        q: "持ち物や服装を教えてください。",
        a: "動きやすいウェアと靴下をご持参ください。ヨガウェアやピラティスウェアのほか、伸縮性のあるTシャツやスパッツなどがおすすめです。ウォーターサーバーがありますので、お水はお持ちいただかなくても大丈夫です。",
      },
      {
        q: "着替える場所はありますか？",
        a: "はい、更衣室がございます。",
      },
      {
        q: "何分前に行けばよいですか？",
        a: "レッスン開始の5分前を目安にお越しください。早く着きすぎると、前のお客様のレッスン中でスタジオに入れないことがありますので、ご注意ください。",
      },
      {
        q: "男性も受けられますか？",
        a: "はい、男性の方にもお受けいただいています。",
      },
      {
        q: "料金プランを教えてください。",
        a: "月2回プラン15,000円、月4回プラン28,000円、月8回プラン52,000円、月12回プラン75,000円です（すべて税込）。レッスンは1回50分です。お支払いはWEB決済のみとなります。",
      },
    ],
  },

  access: {
    heading: "スタジオのご案内",
    store: {
      img: {
        placeholder: "スタジオ内観の写真",
        src: `${ASSET}/studio.jpg`,
        position: "center 60%",
      },
      name: STORE_NAME,
      address: "〒251-0052 神奈川県藤沢市藤沢991-36\nFJ9フロアビル402号",
      hours: "営業時間 8:00〜21:00",
      routes: [
        "「藤沢駅」徒歩5分",
        "ビルの4階です。1階のインターホンを押していただくと、オートロックを解除いたします。",
      ],
    },
  },

  reserve: {
    heading: "無料体験のご予約",
    lead: "予約ページでご希望の日時を選び、\n「トライアル予約」へお進みください。",
    ctaText: "予約ページで空き枠を見る",
    ctaSub: "50分体験レッスン 通常4,500円 → 0円",
    notes: [
      TRIAL_NOTE,
      "※前日19:00以降のキャンセルには、キャンセル料がかかります。詳しくは予約ページをご確認ください。",
    ],
  },

  sticky: {
    offers: [
      { label: "50分体験", value: "¥0" },
      { label: "入会特典", value: "ピラティスソックス", compact: true },
    ],
    buttonText: "無料体験を予約する",
  },

  footer: {
    logo: `${ASSET}/logo.png`,
    name: STORE_NAME,
    lines: [
      "〒251-0052 神奈川県藤沢市藤沢991-36 FJ9フロアビル402号",
      "営業時間 8:00〜21:00",
    ],
  },
};

export default config;
