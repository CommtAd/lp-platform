import type { ClientStatus } from "@shared/index";

const ASSET = "/clients/estudio2";

/** 店舗名。公式HP・予約ページの表記に合わせる。 */
const STORE_NAME = "Pilates E-studio";

/**
 * 体験の対象条件（出典: 予約ページの「予約時の注意事項」）。体験価格の近くに必ず置く。
 * 「2回目も980円」の施策は、実施条件と予約導線が決まるまで載せない（CONFIRM.md C-6）。
 */
const TRIAL_NOTE = "※体験レッスンは、当スタジオのご利用が初めての女性の方が対象です（女性専用スタジオ）。";

/** 予約ボタンの共通文言（再修正指示書 ②）。 */
const CTA_TEXT = "980円の体験を予約する";

/** An image position in the layout. `src` empty → placeholder box. */
export interface Slot {
  placeholder: string;
  src?: string | null;
  position?: string;
  /** 枠の高さ(px)。縦長写真で全身を見せたいときだけ指定。省略時はセクション既定の高さ。 */
  height?: number;
}

/**
 * 型は studio-ivy-fujisawa の IvyConfig と同じ並び。
 * E-studio に該当するものがない項目（通常価格・入会特典・おすすめ表示）は省略可能にしてある。
 */
export interface EstudioConfig {
  slug: string;
  status?: ClientStatus;
  /** 全CTAの共通遷移先（STORES予約の体験メニュー）。予約URLはここ1か所だけに書く。 */
  ctaUrl: string;
  meta: { title: string; description: string; ogpImage?: string };

  header: {
    /** ロゴ画像がないため、店名を文字で組む。`accent` の1文字だけブラウンにする。 */
    brand: string;
    accent: string;
    access: { station: string; walk: string }[];
  };

  /** ヘッダー直下のオファー帯 */
  offerBar: { text: string; sub?: string };

  fv: {
    catchTop: string;
    /** 改行しない設定。1行目は全角15字、2行目は全角13字まで。 */
    catchLines: [string, string];
    lead: string;
    hero: Slot;
    /** `was`（通常価格の打ち消し）は確認が取れるまで省略する（CONFIRM.md A-5）。 */
    trial: { label: string; sub: string; was?: string; price: string; unit: string; tax?: string };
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
    was?: string;
    headingHighlight: string;
    lead: string;
    items: { icon: string; title: string; body: string }[];
    photos: [Slot, Slot];
    notes: string[];
    ctaText: string;
  };

  /** 月額料金。入会特典はないので `gift` は省略。 */
  campaign: {
    ribbonEn: string;
    ribbonJa: string;
    heading: string;
    gift?: { label: string; lead: string; name: string; badge: string };
    plansHeading?: string;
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
    points: { icon: string; label: string; desc: string }[];
    note: string;
  };

  reasons: {
    heading: string;
    items: { num: string; img: Slot; title: string; body: string }[];
    ctaText: string;
    ctaSub: string;
  };

  /** STORES予約のレビューの要約。原文の転載ではない（対応は CONFIRM.md B-5）。 */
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
      hours: string[];
      routes: string[];
      mapQuery: string;
    };
  };

  /** 末尾の予約導線（予約システムへの誘導CTA）。 */
  reserve: {
    heading: string;
    lead: string;
    offers: { label: string; value: string }[];
    ctaText: string;
    notes: string[];
  };

  sticky: {
    /** `compact` は値が長い（文字の）ときに指定。1行に収まる文字サイズにする。 */
    offers: { label: string; value: string; compact?: boolean }[];
    buttonText: string;
  };

  footer: { lines: string[] };
}

const config: EstudioConfig = {
  slug: "estudio2",
  status: "draft",
  ctaUrl: "https://sanguubashi.stores.jp/reserve/pilates-e-studio88/1479210",
  meta: {
    title: `${STORE_NAME}｜参宮橋駅徒歩1分 完全個室のマシンピラティス 60分体験980円`,
    description:
      "小田急線「参宮橋駅」西口より徒歩1分。完全個室で、女性インストラクターがマンツーマンで指導するマシンピラティススタジオ。4種類以上の専用マシンと1,000種類以上のエクササイズから、一人ひとりの身体に合わせたレッスンを。初回60分体験レッスン980円（税込）。",
    // 相対パスだとブライダルのドメインで解決されるため絶対URLで書く。
    ogpImage: `https://fitness-lp.commitad.com${ASSET}/ogp.jpg`,
  },

  header: {
    brand: STORE_NAME,
    accent: "E",
    access: [{ station: "参宮橋駅", walk: "徒歩1分" }],
  },

  offerBar: {
    text: "＼ 初回60分体験レッスン 980円 ／",
  },

  fv: {
    catchTop: "参宮橋駅 徒歩1分｜完全マンツーマン",
    catchLines: ["姿勢とボディラインを整える", "完全個室のマシンピラティス"],
    lead: "4種類以上の専用マシンと\n1,000種類以上のエクササイズから、\n一人ひとりの身体に合わせたレッスンを。",
    hero: {
      placeholder: "マシンピラティスの指導シーン（全面）",
      src: `${ASSET}/hero.webp`,
      position: "center 40%",
    },
    trial: {
      label: "60分体験レッスン",
      sub: "初回限定",
      price: "980",
      unit: "円",
      tax: "（税込）",
    },
    tags: ["完全個室", "マンツーマン", "手ぶらOK"],
    notes: [TRIAL_NOTE],
    ctaText: CTA_TEXT,
  },

  worry: {
    heading: "こんなお悩み、ありませんか？",
    items: [
      "猫背・巻き肩など、姿勢のクセが気になる",
      "お腹や脚など、身体のラインを整えたい",
      "体重よりも見た目を重視したい",
      "グループレッスンでは\n正しく動けているか分からない",
      "自分の身体の状態やクセを詳しく知りたい",
      "もっと自分に合ったレッスンを受けたい",
    ],
    closingPre: "そのお悩み、",
    closingHighlight: "あなたに合わせた個別レッスンで。",
  },

  trial: {
    eyebrow: "TRIAL LESSON",
    headingPre: "60分体験レッスンが",
    headingHighlight: "980円",
    lead: "お悩みのヒアリングからマシンピラティスまで。\n完全マンツーマンのレッスンを\nそのまま体験できます。",
    items: [
      {
        icon: "chat",
        title: "ヒアリング",
        body: "現在の身体の状態やお悩み、目指したい身体についてお伺いします。",
      },
      {
        icon: "reformer",
        title: "マシンピラティス体験",
        body: "身体の状態や目的に合わせて、\nインストラクターがマンツーマンで\n丁寧に指導します。",
      },
      {
        icon: "calendar",
        title: "料金・通い方のご案内",
        body: "目標やライフスタイルに合わせた\n通い方をご案内します。",
      },
    ],
    photos: [
      { placeholder: "カウンセリングの写真", src: `${ASSET}/trial-counseling.webp`, position: "center 28%" },
      { placeholder: "マンツーマン指導の写真", src: `${ASSET}/form-check.webp`, position: "center 30%" },
    ],
    notes: [TRIAL_NOTE, "※体験料は980円（税込）です。"],
    ctaText: CTA_TEXT,
  },

  campaign: {
    ribbonEn: "Price Plan",
    ribbonJa: "月額料金プラン",
    heading: "自分のペースで続けられる\n月額料金プラン",
    plansColumns: ["プラン", "月額（税込）", "1回あたり"],
    plans: [
      { name: "月3回プラン", monthly: "29,700円", perLesson: "9,900円" },
      { name: "月4回プラン", monthly: "38,400円", perLesson: "9,600円" },
      { name: "月6回プラン", monthly: "56,400円", perLesson: "9,400円" },
      { name: "月8回プラン", monthly: "73,600円", perLesson: "9,200円" },
    ],
    perLesson: {
      label: "週1回ペースで通える、月4回プランなら",
      formula: "月額38,400円 ÷ 月4回",
      pre: "1回あたり",
      price: "9,600",
      unit: "円",
    },
    notes: [
      "※料金はすべて税込です。",
      "※1回あたりの料金は「月額料金÷月のレッスン回数」で計算しています（例：月4回プラン 38,400円÷4回＝9,600円）。",
      "※単発レッスンは1回13,200円（税込）です。",
      "※ご契約の条件は、体験の際にスタッフへご確認ください。",
    ],
    ctaText: CTA_TEXT,
  },

  method: {
    eyebrow: "METHOD",
    heading: "一人ひとりに合わせる\nオーダーメイドピラティス",
    img: {
      placeholder: "キャデラックを使ったレッスン写真",
      src: `${ASSET}/method.webp`,
      height: 440,
      position: "center 45%",
    },
    body: "E-studioでは、4種類以上の専用マシンと1,000種類以上のエクササイズから、一人ひとりの身体の状態や目的に合わせたレッスンを組み立てます。\n姿勢や身体の使い方を意識しながら、理想のボディラインを目指す身体づくりをサポートします。",
    points: [
      {
        icon: "posture",
        label: "姿勢や身体のバランスを整える",
        desc: "姿勢や身体の使い方を意識しながら進めます。",
      },
      {
        icon: "chat",
        label: "自分の身体のクセに向き合う",
        desc: "自分では気づきにくいクセにも向き合えます。",
      },
      {
        icon: "list",
        label: "身体に合わせたオーダーメイドレッスン",
        desc: "身体に合わせて、マシンや動きを選びます。",
      },
    ],
    note: "※効果の感じ方には個人差があります。",
  },

  reasons: {
    heading: "E-studioが\n選ばれる5つの理由",
    items: [
      {
        num: "01",
        img: { placeholder: "完全個室でレッスンを受ける女性の写真", src: `${ASSET}/private.webp`, position: "center 62%" },
        title: "完全個室で\n自分の身体と向き合える",
        body: "インストラクターと1対1で向き合う完全個室。グループレッスンのような全員共通のメニューではなく、周囲の目を気にせず、自分の身体とレッスンに集中できます。",
      },
      {
        num: "02",
        img: {
          placeholder: "インストラクターが立ち姿勢を確認している写真",
          src: `${ASSET}/worry.webp`,
          height: 320,
          position: "center 50%",
        },
        title: "女性インストラクターによる\n丁寧なマンツーマン指導",
        body: "女性インストラクターがすぐそばで、一つひとつの動きやフォームを確認しながら進めます。インストラクターのERINAは、PHI Pilates（マット・リフォーマーほか）の資格を保有しています。",
      },
      {
        num: "03",
        img: {
          placeholder: "専用マシンを使ったレッスンの写真",
          src: `${ASSET}/final.webp`,
          position: "center 40%",
        },
        title: "4種類以上の専用マシンと\n1,000種類以上のエクササイズ",
        body: "リフォーマーをはじめとした本格的なマシンを4種類以上完備。1,000種類以上のエクササイズから、身体の状態や目的に合わせて選びます。",
      },
      {
        num: "04",
        img: {
          placeholder: "チェアを使ったレッスンの写真",
          src: `${ASSET}/custom.webp`,
          position: "center 22%",
        },
        title: "一人ひとりの身体に合わせた\nオーダーメイドレッスン",
        body: "身体の状態や目的に合わせて、使用するマシンやエクササイズを選択。決められたメニューではなく、一人ひとりに合わせたレッスンをご提案します。",
      },
      {
        num: "05",
        img: {
          placeholder: "レンタルウェアでレッスンを受ける女性の写真",
          src: `${ASSET}/access-walk.webp`,
          position: "center 35%",
        },
        title: "参宮橋駅徒歩1分\n手ぶらで通えるスタジオ",
        body: "小田急線「参宮橋駅」西口より徒歩1分。レンタルウェア・ソックス・お水をご用意しているので、お仕事帰りにも手ぶらで通えます。",
      },
    ],
    ctaText: CTA_TEXT,
    ctaSub: "初回60分体験レッスン 980円（税込）",
  },

  voices: {
    heading: "予約サイトに寄せられた口コミ",
    items: [
      {
        meta: "40代 女性",
        before: "フォームを細かく直してもらえた",
        comment:
          "インストラクターが丁寧で分かりやすく、身体の状態を見ながら的確にアドバイスしてもらえた。フォームを細かく直してもらえたのがよかった、というお声です。",
      },
      {
        meta: "女性",
        before: "自分のクセが分かった",
        comment:
          "とても丁寧で分かりやすいレッスンで、自分のクセが分かった。スタジオもきれいで、通いやすい場所だった、というお声です。",
      },
      {
        meta: "20代 女性",
        before: "マシンピラティスは初めて",
        comment:
          "参宮橋駅からすぐで通いやすい。マンツーマンで一人ひとりに合ったメニューにしてもらえ、初めてのマシンピラティスも分かりやすく教えてもらえた、というお声です。",
      },
    ],
    chipsHeading: "口コミで多く挙がっていたこと",
    chips: ["丁寧で分かりやすい指導", "自分の身体のクセが分かる", "スタジオがきれい", "駅から近く通いやすい"],
    notes: [
      "※STORES予約のレビューを、当ページ用に要約しています。",
      "※個人の感想です。効果の感じ方には個人差があります。",
    ],
  },

  flow: {
    heading: "体験レッスンの流れ",
    steps: [
      { num: "1", title: "ご来店", body: "参宮橋駅徒歩1分のスタジオへお越しください。" },
      { num: "2", title: "カウンセリング", body: "身体のお悩みや目標、\nこれまでの運動経験などをお伺いします。" },
      { num: "3", title: "マシンピラティス体験", body: "身体の状態に合わせたマンツーマンレッスンを\nご体験いただきます。" },
      { num: "4", title: "フィードバック・ご案内", body: "レッスンの振り返りや\n今後の通い方をご案内します。" },
    ],
    note: "※レンタルウェア・ソックス・お水をご用意しておりますので、手ぶらでお越しいただけます。",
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
        q: "持ち物や服装について教えてください。",
        a: "レンタルウェア・ソックス・お水をご用意していますので、手ぶらで、お仕事帰りやお出かけの服装のままお越しいただけます。当日のご入会をお考えの方は、お手続き用にクレジットカードと身分証明書をご用意ください。",
      },
      {
        q: "体験当日は何分前に行けばよいですか？",
        a: "ご予約の時間に合わせてお越しください。レンタルウェアにお着替えされる方は、少し余裕をもってお越しいただくと安心です。",
      },
      {
        q: "男性も体験できますか？",
        a: "当スタジオは女性専用です。女性のお客様に安心してお過ごしいただける空間づくりを大切にしているため、男性の方は原則として既存の会員様のご紹介がある場合に限らせていただいています。",
      },
      {
        q: "料金プランを教えてください。",
        a: "月3回プラン29,700円、月4回プラン38,400円、月6回プラン56,400円、月8回プラン73,600円です（すべて税込・月額）。単発レッスンは1回13,200円（税込）です。",
      },
    ],
  },

  access: {
    heading: "スタジオのご案内",
    store: {
      img: {
        placeholder: "スタジオ内観の写真",
        src: `${ASSET}/studio.webp`,
        position: "center 60%",
      },
      name: STORE_NAME,
      address: "〒151-0053 東京都渋谷区代々木4-6-2\n宍戸ビル202",
      hours: ["営業時間 平日・土曜 9:00〜21:00", "日祝 9:00〜19:00／不定休"],
      routes: ["小田急線「参宮橋駅」西口より徒歩1分"],
      mapQuery: "東京都渋谷区代々木4-6-2 宍戸ビル",
    },
  },

  reserve: {
    heading: "体験レッスンのご予約",
    lead: "予約ページでご希望の日時を選択し、\n体験レッスンをご予約ください。",
    offers: [{ label: "初回60分体験レッスン", value: "980円（税込）" }],
    ctaText: "予約ページで空き枠を見る",
    notes: [
      TRIAL_NOTE,
      "※完全マンツーマンレッスンのため、ご予約時間はお一人ずつ専用の枠を確保しております。ご都合が悪くなった場合は、前日までにご連絡をお願いいたします。",
      "※事前のご連絡なくご来店されなかった場合は、体験料980円をご請求させていただきます。",
    ],
  },

  sticky: {
    offers: [{ label: "初回60分体験", value: "980円" }],
    buttonText: CTA_TEXT,
  },

  footer: {
    lines: ["〒151-0053 東京都渋谷区代々木4-6-2 宍戸ビル202", "小田急線「参宮橋駅」西口より徒歩1分"],
  },
};

export default config;
