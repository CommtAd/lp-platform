import type { ClientStatus } from "@shared/index";

/**
 * Michelle PILATES（ミシェルピラティス）四條畷 — Meta広告用LP（2026-12 リニューアル版）。
 *
 * 構成は ism-azabujuban（Pilates isM 麻布十番店）の流れを踏襲している:
 *   ヘッダー → オファー帯 → FV → 信頼の数字帯 → お悩み → 体験レッスン → 当日入会特典 →
 *   マシンピラティス×整体 → 監修者 → 他との違い → 通いやすさ → 選ばれる5つの理由 →
 *   お客様の声 → 体験の流れ → 料金 → FAQ → 店舗案内 → 最終CTA → 追従CTA。
 * isM の英字キッカー・ピル・グラデ・影つきカードは持ち込まない（指示書 §5）。
 *
 * 配色は指示書 §5（アイボリー × ベージュ × ブラウン × テラコッタ）と、
 * 配信中の広告（ベージュ地にブラウンの文字）に合わせている。値は page.tsx 冒頭。
 *
 * 予約導線は hacomono。**予約URLは `reserve.url` の1か所だけで持つ。**
 * 全CTA（追従フッター含む）がここを参照し、`ReserveTracker` がクリックを計測する。
 * ページ内フォームは持たないため `scripts/check-rules.ts` の FORM_EXEMPT に登録している。
 *
 * キャンペーン内容は `campaign` の1か所で全セクションに反映される。
 * `endsAt` を入れるとその時刻で自動的に外れ、`afterCampaign` の文言に差し替わる（null の間は常に表示）。
 */

export interface Slot {
  placeholder: string;
  src?: string | null;
  position?: string;
  /** 写真の出典を小さく添える（連携院サイトの写真など）。 */
  credit?: string;
}

export interface MichelleConfig {
  slug: string;
  status?: ClientStatus;
  meta: { title: string; description: string; ogpImage?: string };

  header: { area: string; access: string };

  fv: {
    /** 写真の上に置く1行。 */
    badge: string;
    /** 左右に並べる写真（整体 × ピラティス）。 */
    photos: { label: string; img: Slot }[];
    area: string;
    supervised: string;
    catchTop: string;
    catchBottom: string;
    sub: string;
    lead: string;
    features: string[];
  };

  trust: {
    heading: string;
    items: { pre: string; num: string; unit: string }[];
    note: string;
  };

  campaign: {
    /** ISO 8601（JST）。この時刻を過ぎたら全箇所から外れる。null は無期限。 */
    endsAt: string | null;
    /** 期間の表示（無ければ出さない）。例: "12月限定" */
    periodLabel?: string;
    trial: { name: string; minutes: string; regular: string; price: string; taxNote: string };
    joinLabel: string;
    benefitsTitle: string;
    benefits: { title: string; regular?: string; now: string }[];
    present: { kicker: string; title: string; suffix: string; place: string; unique: string; img: Slot };
    notes: string[];
  };

  afterCampaign: { title: string; lead: string; ctaLabel: string; stickyNote: string };

  worry: {
    heading: string;
    items: { label: string; illust: "nekoze" | "sorigoshi" | "burden" | "asymmetry" | "stiff" | "inactive" }[];
    closing: string;
  };

  trialLesson: {
    lead: string;
    photos: [Slot, Slot];
    items: { title: string; body: string }[];
    notes: string[];
  };

  concept: {
    heading: string;
    sides: { name: string; role: string; text: string; img: Slot }[];
    summary: string;
  };

  supervisor: {
    heading: string;
    photo: Slot;
    role: string;
    name: string;
    kana: string;
    licenses: string[];
    body: string;
    staffNote: string;
  };

  difference: {
    heading: string;
    steps: { num: string; word: string; title: string; text: string }[];
  };

  location: {
    heading: string;
    lead: string;
    photo: Slot;
    route: string[];
    routeNote: string;
  };

  reasons: { heading: string; items: { num: string; title: string; text: string; img: Slot; tall?: boolean }[] };

  voices: {
    heading: string;
    beforeAfter: { img: Slot; count: string; title: string; text: string }[];
    baNote: string;
    reviewsHeading: string;
    source: string;
    reviews: { text: string; name: string }[];
    note: string;
  };

  flow: {
    heading: string;
    steps: { num: string; title: string; text: string; img: Slot }[];
    note: string;
    distinction: string;
  };

  price: {
    heading: string;
    initial: { name: string; regular: string; campaign: string; note: string }[];
    plansTitle: string;
    plans: { name: string; price: string; desc: string; badge?: string }[];
    notes: string[];
  };

  store: {
    heading: string;
    name: string;
    zip: string;
    address: string;
    access: string;
    hours: string[];
    closed: string;
    payment: string;
    mapEmbedSrc: string;
    mapUrl: string;
  };

  /** `campaignOnly` の問いはキャンペーン終了後に自動で消える。 */
  faq: { heading: string; items: { q: string; a: string; campaignOnly?: boolean }[] };

  closing: { heading: string; lead: string; photo: Slot };

  /** 予約CTA。全CTAがこの1つのURLを参照する。 */
  reserve: { url: string; label: string; note: string };

  sticky: { note: string; buttonText: string; showAfter: number };
}

const ASSET = "/clients/michelle-pilates-shijonawate";
const HANAMARU = "写真：はなまる鍼灸整骨院";

const ADDRESS = "大阪府四條畷市楠公1-9-17";

const config: MichelleConfig = {
  slug: "michelle-pilates-shijonawate",
  status: "draft",
  meta: {
    title: "Michelle PILATES 四條畷｜マシンピラティス × 整体｜国家資格者監修・四条畷駅徒歩4分",
    description:
      "JR四条畷駅から徒歩4分。柔道整復師・鍼灸師が監修する、整体の視点を取り入れたマシンピラティス。最大5名の少人数制。60分体験レッスン980円（税込）、体験当日のご入会で入会金・事務手数料・初月月会費0円＋骨盤骨格の分析・矯正をプレゼント（隣接の「はなまる鍼灸整骨院」にて提供）。",
    ogpImage: "https://fitness-lp.commitad.com/clients/michelle-pilates-shijonawate/ogp.jpg",
  },

  header: { area: "大阪・四條畷", access: "JR四条畷駅 徒歩4分" },

  fv: {
    badge: "国家資格者監修",
    photos: [
      { label: "整体", img: { placeholder: "整体の施術", src: `${ASSET}/seitai.webp`, position: "42% 50%", credit: HANAMARU } },
      { label: "マシンピラティス", img: { placeholder: "マシンピラティス", src: `${ASSET}/hp-support.webp`, position: "40% 40%" } },
    ],
    area: "大阪・四條畷｜四条畷駅から徒歩4分",
    supervised: "国家資格者監修",
    catchTop: "マシンピラティス",
    catchBottom: "整体",
    sub: "整えるだけでなく、\n整った姿勢を支えられる身体へ。",
    lead: "骨盤・骨格から見直す\n新しいボディメンテナンス。",
    features: ["柔道整復師・\n鍼灸師監修", "鍼灸整骨院\nとの連携", "最大5名の\n少人数制"],
  },

  trust: {
    heading: "身体の専門家が監修するピラティススタジオ",
    items: [
      { pre: "連携する鍼灸整骨院", num: "18", unit: "年の実績" },
      { pre: "1クラス最大", num: "5", unit: "名" },
      { pre: "JR四条畷駅から徒歩", num: "4", unit: "分" },
    ],
    note: "※18年は、連携する「はなまる鍼灸整骨院」の実績です。",
  },

  campaign: {
    /* 公式HPでは体験980円を「12月限定」と表記（2026-12-18確認）。期間が確定したらここに入れる。 */
    endsAt: null,
    trial: { name: "体験レッスン", minutes: "60分", regular: "5,500", price: "980", taxNote: "（税込）" },
    joinLabel: "体験当日のご入会限定！",
    benefitsTitle: "豪華3大特典",
    benefits: [
      { title: "入会金", regular: "11,000円", now: "0" },
      { title: "事務手数料", now: "0" },
      { title: "初月月会費", now: "0" },
    ],
    present: {
      kicker: "さらにプレゼント！",
      title: "骨盤骨格の分析・\n骨盤骨格矯正",
      suffix: "をプレゼント",
      place: "※隣接する「はなまる鍼灸整骨院」にて提供",
      unique: "鍼灸整骨院と連携する\nMichelle PILATESならではの入会特典です。",
      img: { placeholder: "骨盤骨格の分析", src: `${ASSET}/seitai-check.webp`, position: "50% 42%", credit: HANAMARU },
    },
    notes: [
      "※3大特典・骨盤骨格の分析・矯正は、体験当日にご入会いただいた方が対象です。",
      "※骨盤骨格の分析・矯正は体験レッスンの内容には含まれません。",
      "※体験料は当日スタジオでお支払いください（クレジットカードのみ・現金不可）。",
    ],
  },

  afterCampaign: {
    title: "60分体験レッスン 受付中",
    lead: "姿勢分析つきの体験レッスンを受付中です。",
    ctaLabel: "体験レッスンを予約する",
    stickyNote: "姿勢分析つき 60分体験",
  },

  worry: {
    heading: "こんな身体のお悩み、\nありませんか？",
    items: [
      { label: "猫背・巻き肩", illust: "nekoze" },
      { label: "反り腰・骨盤の傾き", illust: "sorigoshi" },
      { label: "肩や腰への負担", illust: "burden" },
      { label: "身体の左右差", illust: "asymmetry" },
      { label: "身体の硬さ", illust: "stiff" },
      { label: "運動不足", illust: "inactive" },
    ],
    closing: "整体やマッサージだけではなく、\n身体の使い方から\n見直してみませんか？",
  },

  trialLesson: {
    lead: "カウンセリングと姿勢分析で今の身体を知り、\n少人数のマシンピラティスを体験。\n最後に、これからの身体づくりをご説明します。",
    photos: [
      { placeholder: "マシンピラティス", src: `${ASSET}/lesson-strap.webp`, position: "50% 60%" },
      { placeholder: "レッスン", src: `${ASSET}/lesson-twist.webp`, position: "55% 50%" },
    ],
    items: [
      { title: "カウンセリング・姿勢分析", body: "お悩みや運動経験を伺い、骨盤や背骨のバランスなど、今の身体の状態を確認します。" },
      { title: "マシンピラティス体験", body: "最大5名の少人数制。身体の状態に合わせて、インストラクターが丁寧にサポートします。" },
      { title: "フィードバック", body: "今の身体の状態と、これからの身体づくりの進め方をご説明します。" },
    ],
    notes: ["※体験レッスンは1人1回のみです。"],
  },

  concept: {
    heading: "整体で整える。\nピラティスで支える。",
    sides: [
      {
        name: "整体",
        role: "身体を整える",
        text: "骨盤・骨格や筋肉、関節など、身体の状態に合わせてアプローチ。",
        img: { placeholder: "整体", src: `${ASSET}/seitai-neck.webp`, position: "55% 40%", credit: HANAMARU },
      },
      {
        name: "マシンピラティス",
        role: "身体を支える",
        text: "姿勢を支える筋肉や身体の使い方を身につける。",
        img: { placeholder: "マシンピラティス", src: `${ASSET}/lesson-strap-support.webp`, position: "45% 45%" },
      },
    ],
    summary: "身体を整えることと、\n整った姿勢を支える身体づくり。\n両方の視点からアプローチする\nMichelle PILATES。",
  },

  supervisor: {
    heading: "身体の専門家が、\nプログラムを監修。",
    photo: { placeholder: "代表", src: `${ASSET}/supervisor.webp`, position: "50% 20%" },
    role: "代表",
    name: "井澤 大介",
    kana: "いざわ だいすけ",
    licenses: ["柔道整復師", "鍼灸師"],
    body: "18年の実績を持つ「はなまる鍼灸整骨院」と連携し、国家資格者の知見にもとづいて、姿勢分析とプログラムを設計しています。",
    staffNote: "レッスンを担当するインストラクターも、全員が資格保持者です。",
  },

  difference: {
    heading: "ただ鍛えるだけではない、\n身体を知ることから\n始めるピラティス。",
    steps: [
      { num: "01", word: "知る", title: "身体を知る", text: "独自の姿勢分析で、自分の身体の状態を確認。" },
      { num: "02", word: "整える", title: "身体を整える", text: "鍼灸整骨院との連携による、整体の視点を取り入れた身体づくり。" },
      { num: "03", word: "支える", title: "身体を支える", text: "マシンピラティスで姿勢を支える筋肉や身体の使い方を身につける。" },
    ],
  },

  location: {
    heading: "JR四条畷駅から",
    lead: "連携する「はなまる鍼灸整骨院」のすぐ隣。\n青いドアが目印です。",
    photo: { placeholder: "外観", src: `${ASSET}/exterior.webp`, position: "50% 55%" },
    route: [
      "JR四条畷駅の東口を出て、線路沿いをまっすぐ",
      "線路を渡り、そのまま直進",
      "左手にLucky・ダイソー。その向かいが「はなまる鍼灸整骨院」",
      "整骨院の横、青いドアが Michelle PILATES",
    ],
    routeNote: "お仕事帰りやお買い物のついでにも通いやすい立地です。",
  },

  reasons: {
    heading: "Michelle PILATESが\n選ばれる5つの理由",
    items: [
      {
        num: "01",
        title: "国家資格者が監修した\nプログラム",
        text: "柔道整復師・鍼灸師の知見を取り入れ、骨盤・骨格・姿勢から身体を見直すプログラムです。",
        img: { placeholder: "指導", src: `${ASSET}/hp-stretch.webp`, position: "50% 45%" },
        tall: true,
      },
      {
        num: "02",
        title: "隣接する\n鍼灸整骨院との連携",
        text: "隣の「はなまる鍼灸整骨院」と連携。整体とピラティス、両方の視点から身体づくりをサポートします。",
        img: { placeholder: "整骨院", src: `${ASSET}/seitai-counsel.webp`, position: "50% 45%", credit: HANAMARU },
        tall: true,
      },
      {
        num: "03",
        title: "独自の姿勢分析",
        text: "今の姿勢や身体の状態を確認し、一人ひとりの身体づくりにつなげます。",
        img: { placeholder: "姿勢分析", src: `${ASSET}/posture-analysis.webp`, position: "40% 40%" },
      },
      {
        num: "04",
        title: "最大5名の少人数制",
        text: "一人ひとりの姿勢や動きに目が届く、丁寧なレッスンです。",
        img: { placeholder: "少人数制", src: `${ASSET}/lesson-wide.webp`, position: "50% 50%" },
      },
      {
        num: "05",
        title: "初心者でも\n始めやすいレッスン",
        text: "マシンが動きをサポートするため、運動が苦手な方や身体が硬い方でも始めやすいレッスンです。",
        img: { placeholder: "初心者", src: `${ASSET}/support-sit.webp`, position: "62% 45%" },
      },
    ],
  },

  voices: {
    heading: "お客様の声",
    beforeAfter: [
      {
        img: { placeholder: "ビフォーアフター1", src: `${ASSET}/ba-1.webp` },
        count: "5回目",
        title: "長年の猫背が変わった！",
        text: "腰が反って猫背タイプでしたが、5回目でスラっとまっすぐに！立ち仕事も楽に！！",
      },
      {
        img: { placeholder: "ビフォーアフター2", src: `${ASSET}/ba-2.webp` },
        count: "4回目",
        title: "反り腰も変わり、バストの位置も変わった！",
        text: "反り腰とO脚が気になって通ったピラティス！パッと鏡を見た時に「あれ！姿勢がイイ」とびっくり！",
      },
      {
        img: { placeholder: "ビフォーアフター3", src: `${ASSET}/ba-3.webp` },
        count: "8回目",
        title: "硬くて前屈できなかった体が…",
        text: "体の硬さがびっくりするくらい変わっていきました！8回目では床に手がつくほどに！！",
      },
    ],
    baNote: "※Michelle PILATES会員様の写真・感想です（公式サイト掲載）。個人の感想であり、実感には個人差があります。",
    reviewsHeading: "Googleの口コミ",
    source: "原文のまま掲載しています",
    reviews: [
      { text: "一回で姿勢が変わった気がします。丁寧に指導してくださったのでわかりやすかったです。", name: "O.Nさま" },
      { text: "大人数のピラティスへ通っていましたが、なかなか分かりづらく、こちらへ体験に来ました。少人数なのでしっかり見ていただき、お腹の力抜けているのも見逃されず、しっかりレッスンできました。", name: "K.Nさま" },
      { text: "一回でも肩が楽になった感じがすごくありました。少人数なので、一人一人丁寧に指導されてました。", name: "K.Jさま" },
      { text: "丁寧な指導で身体が少しずつ変わっているのを実感できて楽しく通っています！", name: "Yさま" },
      { text: "ピラティス歴3ヶ月の初心者です。思いきって始めてみて良かったです。頑張って続けます。", name: "Wさま" },
    ],
    note: "※個人の感想であり、実感には個人差があります。",
  },

  flow: {
    heading: "体験レッスンの流れ",
    steps: [
      { num: "01", title: "WEB予約", text: "24時間いつでも予約OK。ご希望の日時をお選びください。", img: { placeholder: "予約", src: `${ASSET}/logo-wall.webp`, position: "50% 35%" } },
      { num: "02", title: "ご来店", text: "JR四条畷駅から徒歩4分。開始5分前までにお越しください。", img: { placeholder: "店内", src: `${ASSET}/interior.webp`, position: "50% 60%" } },
      { num: "03", title: "カウンセリング", text: "お身体のお悩みや目標、運動経験を伺います。", img: { placeholder: "カウンセリング", src: `${ASSET}/counseling.webp`, position: "35% 40%" } },
      { num: "04", title: "姿勢分析", text: "骨盤や背骨のバランスなど、今の身体の状態を確認します。", img: { placeholder: "姿勢分析", src: `${ASSET}/feedback2.webp`, position: "40% 45%" } },
      { num: "05", title: "マシンピラティス体験", text: "身体の状態に合わせて、少人数でマシンピラティスを体験。", img: { placeholder: "レッスン", src: `${ASSET}/lesson-arms.webp`, position: "55% 50%" } },
      { num: "06", title: "フィードバック", text: "今の身体の状態と、これからの身体づくりをご説明します。", img: { placeholder: "フィードバック", src: `${ASSET}/feedback.webp`, position: "60% 40%" } },
    ],
    note: "体験レッスンは約60分です。",
    distinction:
      "骨盤骨格の分析・骨盤骨格矯正は、体験レッスンの内容には含まれません。体験当日にご入会いただいた方への特典として、隣接する「はなまる鍼灸整骨院」でご提供します。",
  },

  price: {
    heading: "料金プラン",
    initial: [
      { name: "体験料", regular: "5,500円", campaign: "980円", note: "1人1回のみ" },
      { name: "入会金", regular: "11,000円", campaign: "体験当日のご入会で0円", note: "" },
    ],
    plansTitle: "月会費プラン（グループレッスン）",
    plans: [
      { name: "月2回", price: "9,900", desc: "初めての方におすすめ" },
      { name: "月4回", price: "18,700", desc: "適度なペースで楽しく通いたい方に" },
      { name: "月6回", price: "22,000", desc: "無理なく習慣化したい方に" },
      { name: "月8回", price: "25,300", desc: "身体を変えたい方におすすめ", badge: "人気No.1" },
      { name: "月10回", price: "27,500", desc: "本格的に取り組みたい方に" },
    ],
    notes: ["※価格はすべて税込です。", "※お支払いはクレジットカードのみ（現金不可）。"],
  },

  store: {
    heading: "店舗のご案内",
    name: "Michelle PILATES 四條畷",
    zip: "〒575-0023",
    address: ADDRESS,
    access: "JR四条畷駅から徒歩4分",
    hours: ["平日 9:30〜21:00", "土日祝 9:00〜19:30"],
    closed: "不定休",
    payment: "クレジットカードのみ（体験料はキャッシュレス決済）",
    mapEmbedSrc: "https://maps.google.com/maps?q=" + encodeURIComponent("〒575-0023 " + ADDRESS) + "&z=16&output=embed",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Michelle PILATES " + ADDRESS),
  },

  faq: {
    heading: "よくあるご質問",
    items: [
      {
        q: "ピラティスが初めてでも大丈夫ですか？",
        a: "はい、大丈夫です。マシンピラティスはマシンの補助があるため、初めての方でも正しいフォームで取り組めます。最大5名の少人数制なので、体力やペースに合わせて丁寧にお伝えします。",
      },
      {
        q: "身体が硬くても大丈夫ですか？",
        a: "はい、ご安心ください。身体が硬い方にこそピラティスはおすすめです。無理に曲げるのではなく、呼吸に合わせてゆっくり関節や筋肉を動かし、少しずつ動ける範囲を広げていきます。",
      },
      {
        q: "整体とピラティスの違いは何ですか？",
        a: "整体は、施術者が骨盤・骨格や筋肉、関節にアプローチして身体を整えるものです。ピラティスは、ご自身で姿勢を支える筋肉を鍛え、身体の使い方を身につけるものです。役割が違うため、組み合わせることで「整った状態を自分で保てる身体」を目指せます。",
      },
      {
        q: "骨盤骨格矯正の特典はどこで受けられますか？",
        a: "スタジオに隣接する「はなまる鍼灸整骨院」でご提供します。体験当日にご入会いただいた方への特典で、体験レッスンの内容には含まれません。",
        campaignOnly: true,
      },
      {
        q: "身体に痛みがある場合でも参加できますか？",
        a: "カウンセリングで今の状態を伺い、無理のない範囲でレッスンを行います。痛みが強い時期や、医療機関で治療中の方は、事前に医師にご相談のうえご予約ください。",
      },
      {
        q: "体験レッスンは何分ですか？",
        a: "カウンセリング・姿勢分析・レッスン・ご説明を含めて約60分です。",
      },
      {
        q: "持ち物は何が必要ですか？",
        a: "動きやすい服装、お飲み物、スマートフォン、クレジットカードをお持ちください。スタジオ内は裸足で行うためシューズは不要です。ピラティス用のソックスがあるとより快適です。体験料は当日スタジオでお支払いください（キャッシュレスのみ）。",
      },
      {
        q: "体験後に必ず入会する必要はありますか？",
        a: "いいえ、ご入会は必須ではありません。無理な勧誘は一切ございませんので、体験後にゆっくりご検討ください。",
      },
    ],
  },

  closing: {
    heading: "身体を整えるだけでなく、\n自分で支えられる身体へ。",
    lead: "国家資格者監修\nマシンピラティス×整体の新しい身体づくり。",
    photo: { placeholder: "クロージング", src: `${ASSET}/posture-sit.webp`, position: "66% 40%" },
  },

  reserve: {
    /*
       予約URL（全CTA共通）。変更するときはここだけ差し替える。
       顧客から受領した hacomono の体験予約ウィジェット（2026-12-01）。リニューアル前と同一。
    */
    url: "https://michelle.hacomono.jp/widgets/2?isShowProgramName=true&studioId=1",
    label: "980円で体験レッスンを予約する",
    note: "WEBで24時間予約OK（約3分）／無理な勧誘は一切ございません",
  },

  sticky: {
    note: "60分体験 980円",
    buttonText: "980円で体験レッスンを予約する",
    showAfter: 640,
  },
};

export default config;
