import type { ClientStatus } from "@shared/index";
import type { LPFormField } from "@/components/LPForm";

const ASSET = "/clients/eaglebase-gym";

/**
 * 予約はページ内の予約フォーム（LPForm）で受ける（2026-12-22、ご依頼「CTAボタンは予約フォームでいい」）。
 * 空の間は全CTAが末尾の予約フォーム（#reserve）へスクロールする。
 * 外部の予約ページに切り替えるときだけURLを入れる（全ボタンが別タブで開き、ReserveTracker の計測が有効になる）。
 */
const CTA_URL = "";

/** An image position in the layout. `src` empty → placeholder box. */
export interface Slot {
  placeholder: string;
  src?: string | null;
  position?: string;
  /** 枠の高さ(px)。縦長写真で全身を見せたいときだけ指定。省略時はセクション既定の高さ。 */
  height?: number;
}

export interface EagleBaseConfig {
  slug: string;
  status?: ClientStatus;
  /** 外部の予約ページURL。空なら全CTAがページ内の予約フォーム（#reserve）へ。 */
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
    /** `was`（打ち消しの通常価格）は根拠のある金額が決まるまで省略する。 */
    trial: { label: string; sub: string; parts?: { name: string; count: string }[]; was?: string; price: string; unit: string; tax?: string };
    /** 体験価格カードの下に添える入会金キャンペーン */
    bonus?: { badge: string; label: string; was?: string; price: string; unit: string };
    tags: string[];
    notes: string[];
    ctaText: string;
  };

  /** 運営実績（出典: 公式サイト） */
  stats: {
    heading: string;
    items: { pre: string; num: string; unit: string; post: string }[];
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
    was?: string;
    headingHighlight: string;
    headingTax?: string;
    lead: string;
    items: { icon: string; title: string; body: string }[];
    photos: [Slot, Slot];
    notes: string[];
    ctaText: string;
  };

  /** 料金（入会金はキャンペーンで0円。`was` は公式サイト記載の通常の入会金） */
  price: {
    ribbonEn: string;
    ribbonJa: string;
    heading: string;
    entry: { label: string; value: string; note: string; was?: string; badge?: string };
    plansHeading: string;
    plans: { name: string; count: string; price: string; badge?: string }[];
    perLesson: { label: string; formula: string; price: string; unit: string; note: string };
    notes: string[];
    ctaText: string;
  };

  method: {
    eyebrow: string;
    heading: string;
    img: Slot;
    body: string;
    focusHeading: string;
    focus: { rank: string; title: string; area: string }[];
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
    steps: { num: string; time: string; title: string; body: string }[];
    note: string;
  };

  faq: { heading: string; items: { q: string; a: string }[] };

  /**
   * 体験の実施店舗の一覧（2026-12-22 ご依頼者からの実施店舗リスト）。
   * 実施していない店舗は載せない。アクセスは公式サイトの店舗一覧による。
   * badge は開業予定などの補足（任意）。
   */
  access: {
    heading: string;
    img: Slot;
    name: string;
    lead: string;
    hours: string;
    holiday: string;
    areas: { area: string; stores: { name: string; route: string; badge?: string }[] }[];
    notes: string[];
  };

  /** 末尾の予約フォーム。 */
  reserve: {
    heading: string;
    lead: string;
    /** ctaUrl を入れて外部予約に切り替えたときのボタン文言 */
    ctaText: string;
    note: string;
    form: {
      fields: LPFormField[];
      submitLabel: string;
      microcopy: string;
      disclaimer: string;
      errorMessage: string;
    };
  };

  sticky: {
    offers: { label: string; value: string }[];
    buttonText: string;
  };

  footer: { lines: string[] };
}

/** 体験の実施店舗（店舗一覧と予約フォームの店舗選択で共用） */
/**
 * 予約フォームの開始時間（1時間単位）。営業時間 平日10:00〜23:00／土日9:00〜20:00 から、
 * 閉店1時間前までを開始時刻として出す。祝日は平日扱い（LPFormは曜日でしか分けない）。
 * 最終受付時刻・祝日の営業時間は未確認（CONFIRM.md A-6）。
 */
const hourOptions = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, k) => {
    const t = `${from + k}:00`;
    return { value: t, label: `${t}〜` };
  });
const timeField = (dateField: string) => ({
  dateField,
  weekday: hourOptions(10, 22),
  weekend: hourOptions(9, 19),
});

const STORE_AREAS: { area: string; stores: { name: string; route: string; badge?: string }[] }[] = [
  {
    area: "東京",
    stores: [
      { name: "武蔵小山ANNEX店", route: "東急目黒線「武蔵小山駅」徒歩3分" },
      { name: "石川台店", route: "東急池上線「石川台駅」徒歩1分" },
      { name: "大山店", route: "東武東上線「大山駅」徒歩30秒" },
      { name: "大塚店", route: "JR山手線「大塚駅」徒歩5分" },
    ],
  },
  {
    area: "神奈川",
    stores: [
      { name: "日吉店", route: "東急東横線・目黒線「日吉駅」徒歩3分" },
      { name: "星川店", route: "相鉄線「星川駅」徒歩2分" },
      { name: "センター北店", route: "横浜市営地下鉄「センター北駅」徒歩5分" },
      { name: "天王町店", route: "相鉄線「天王町駅」徒歩1分" },
      { name: "金沢八景店", route: "京急本線「金沢八景駅」徒歩5分" },
      { name: "都筑ふれあいの丘店", route: "横浜市営地下鉄グリーンライン「都筑ふれあいの丘駅」徒歩3分" },
      // 公式サイト未掲載の新店。アクセスの詳細は未確認（CONFIRM.md）
      { name: "鷺沼店", route: "東急田園都市線「鷺沼駅」（詳細は開業時にご案内）", badge: "2027年1月OPEN予定" },
    ],
  },
];

const TRIAL_SUMMARY = "パーソナル＋ピラティス 体験2回 1,000円（税込）";
/** 入会金キャンペーン（通常の入会金は公式サイトの料金ページ記載の33,000円・税込） */
const ENTRY_FEE_WAS = "33,000円";
const ENTRY_NOTE = "※入会金0円はキャンペーン特典です。通常の入会金は33,000円（税込）です。";

const config: EagleBaseConfig = {
  slug: "eaglebase-gym",
  status: "draft",
  ctaUrl: CTA_URL,
  meta: {
    title: "EAGLE BASE｜パーソナルトレーニング＆マシンピラティス 体験2回1,000円・入会金0円",
    description:
      "東京・神奈川の11店舗で、パーソナルトレーニング体験とマシンピラティス体験の2回が1,000円（税込）。キャンペーンで入会金も0円。採用倍率5%以下のトレーナーが担当制で指導する、駅から徒歩圏内の完全個室パーソナルジム。",
  },

  header: {
    logo: `${ASSET}/logo.svg`,
    brand: "EAGLE BASE",
    access: [
      { station: "東京・神奈川", walk: "11店舗で実施" },
      { station: "全店", walk: "駅から徒歩圏内" },
    ],
  },

  offerBar: {
    text: "＼ 体験2回 1,000円（税込）＋ 入会金0円 ／",
    sub: "パーソナル1回＋ピラティス1回｜対象11店舗",
  },

  fv: {
    catchTop: "11店舗 駅から徒歩圏内｜完全個室",
    catchLines: ["姿勢も体型も、整えていく", "筋トレ×マシンピラティス"],
    lead: "厳選されたトレーナーが、目的に合わせて\nトレーニングとピラティスをご提案します。",
    hero: { placeholder: "マシンピラティスの指導シーン（全面）", src: `${ASSET}/hero.jpg`, position: "center 45%" },
    trial: {
      label: "計2回",
      sub: "パーソナル＋ピラティス",
      parts: [
        { name: "パーソナル\nトレーニング", count: "1回" },
        { name: "マシン\nピラティス", count: "1回" },
      ],
      price: "1,000",
      unit: "円",
      tax: "税込",
    },
    bonus: { badge: "キャンペーン", label: "入会金", was: ENTRY_FEE_WAS, price: "0", unit: "円" },
    tags: ["完全個室", "マンツーマン", "子連れOK"],
    notes: [
      "※体験料金1,000円（税込）で、パーソナルトレーニング体験1回とピラティス体験1回の計2回を受けられます。",
      ENTRY_NOTE,
      "※体験は東京・神奈川の11店舗で実施しています。実施店舗は、下の店舗一覧をご確認ください。",
    ],
    ctaText: "体験を予約する",
  },

  stats: {
    heading: "厳選トレーナーが指導するパーソナルジム",
    items: [
      { pre: "東京・神奈川・愛知に", num: "22", unit: "店舗", post: "展開" },
      { pre: "トレーナー採用倍率", num: "5", unit: "%", post: "以下" },
    ],
    notes: [
      "※店舗数は2026年12月時点の公式サイトの店舗一覧によります。体験の実施店舗は11店舗です（下の店舗一覧）。",
      "※採用倍率は運営会社の公表値です（公式サイト記載）。",
    ],
  },

  worry: {
    heading: "こんなお悩み、ありませんか？",
    items: [
      "運動が久しぶりで、ついていけるか不安",
      "自己流のジム通いでは、続かなかった",
      "年齢的に、今から始めても大丈夫か心配",
      "猫背や肩こり・腰痛など、姿勢が気になる",
      "筋トレもピラティスも、試してみたい",
      "子どもがいて、運動の時間が取れない",
    ],
    closingPre: "そのお悩み、",
    closingHighlight: "パーソナル×ピラティスで。",
  },

  trial: {
    eyebrow: "TRIAL LESSON",
    headingPre: "2つの体験レッスンが",
    headingHighlight: "1,000円",
    headingTax: "（税込）",
    lead: "パーソナルトレーニングとマシンピラティスを\n1回ずつ体験。自分に合う通い方を\nトレーナーと一緒に見つけられます。",
    items: [
      {
        icon: "chat",
        title: "カウンセリング",
        body: "現在の体調や運動習慣、理想のカラダづくりの目標を丁寧にうかがいます。疑問や不安もお気軽にご相談ください。",
      },
      {
        icon: "dumbbell",
        title: "パーソナルトレーニング体験",
        body: "目的に合わせたオーダーメイドのトレーニングを体験。初めての方も、フォームや呼吸法から丁寧にサポートします。",
      },
      {
        icon: "reformer",
        title: "マシンピラティス体験",
        body: "マシンを使った、体幹強化と姿勢改善のエクササイズを体験。トレーニングと組み合わせた通い方もご相談いただけます。",
      },
    ],
    photos: [
      { placeholder: "カウンセリングの写真", src: `${ASSET}/trial-counseling.jpg`, position: "center 35%" },
      { placeholder: "トレーニング指導の写真", src: `${ASSET}/trial-training.jpg`, position: "center 30%" },
    ],
    notes: [
      "※体験料金は1,000円（税込）で、パーソナルトレーニング体験1回とピラティス体験1回の計2回です。",
      "※体験は東京・神奈川の11店舗で実施しています。日程はご予約時にご確認ください。",
    ],
    ctaText: "体験を予約する",
  },

  price: {
    ribbonEn: "Price Plan",
    ribbonJa: "料金・コース",
    heading: "目的と通い方に合わせて\n選べる料金プラン",
    entry: { label: "入会金", was: ENTRY_FEE_WAS, value: "0円", note: "（税込）", badge: "キャンペーン中" },
    plansHeading: "パーソナルトレーニングの料金",
    plans: [
      { name: "月4回プラン", count: "60分×月4回", price: "31,900円〜", badge: "1回あたり最安" },
      { name: "トライアル", count: "60分×8回", price: "77,000円〜" },
      { name: "スタンダード", count: "60分×16回", price: "149,600円〜" },
    ],
    perLesson: {
      label: "月4回プランなら",
      formula: "31,900円（税込）÷ 月4回",
      price: "7,975",
      unit: "円",
      note: "※1回60分のパーソナルトレーニングの料金です",
    },
    notes: [
      "※料金はすべて税込です（公式サイト記載の料金）。",
      ENTRY_NOTE,
      "※1回あたり7,975円は、月4回プラン31,900円（税込）を4回で割った金額です。",
      "※有効期限はプランにより1年間または2年間です。",
      "※上記のほかにも、回数や通い方に合わせたプランがあります。ペアでのご利用（通常料金の1.5倍）もご相談いただけます。",
    ],
    ctaText: "体験を予約する",
  },

  method: {
    eyebrow: "METHOD",
    heading: "筋トレも、ピラティスも。\n目的に合わせて選べる",
    img: { placeholder: "マシンピラティスの指導シーン", src: `${ASSET}/method.jpg`, height: 260, position: "42% center" },
    body: "EAGLE BASEでは、本格的なウェイトトレーニングと、マシンピラティス（導入店舗のみ）のどちらも受けられます。筋トレ中心、ピラティス中心、あるいはその両方と、目的や体の状態に合わせてトレーナーがご案内。流行のメソッドではなく、続けられる本質的なトレーニングをお届けします。",
    focusHeading: "目的に合わせたトレーニング",
    focus: [
      { rank: "01", title: "ボディメイク", area: "筋力トレーニングで理想の体へ" },
      { rank: "02", title: "ピラティス", area: "体幹強化と姿勢改善のエクササイズ" },
      { rank: "03", title: "姿勢改善", area: "猫背や肩こり・腰痛が気になる方に" },
      { rank: "04", title: "ダイエット", area: "無理のない減量をサポート" },
      { rank: "05", title: "ブライダル", area: "挙式に向けた短期集中ボディメイク" },
      { rank: "06", title: "マタニティ", area: "妊娠前・妊娠期の体づくり" },
    ],
    points: [
      {
        icon: "dumbbell",
        label: "結果につなげる本格トレーニング",
        desc: "高品質な機材をそろえ、フォームや呼吸法から丁寧に指導。運動が久しぶりの方も、無理なく始められます。",
      },
      {
        icon: "reformer",
        label: "マシンピラティスも選べる",
        desc: "マシンピラティス導入店舗では、体幹強化と姿勢改善を目的としたピラティスも受けられます。",
      },
      {
        icon: "list",
        label: "極端な食事制限はしません",
        desc: "カウンセリングをもとに、一人ひとりに合わせた食事のアドバイスをご案内。一時的ではなく、理想の状態を保てることを大切にしています。",
      },
    ],
    note: "※マシンピラティスは導入店舗のみで実施しています。※効果には個人差があります。",
  },

  reasons: {
    heading: "EAGLE BASEが\n選ばれる5つの理由",
    items: [
      {
        num: "01",
        img: { placeholder: "トレーナーの写真", src: `${ASSET}/reason-trainers.jpg`, position: "center", height: 311 },
        title: "採用倍率5%以下の\n厳選トレーナー",
        body: "お客さまに寄り添える人間性を重視して採用し、徹底した社内研修カリキュラムに合格したトレーナーが指導します。定期研修・店舗巡回・お客さまアンケートで、指導の質を保っています。",
        note: "※採用倍率は運営会社の公表値です（公式サイト記載）。",
      },
      {
        num: "02",
        img: { placeholder: "担当トレーナーの指導シーン", src: `${ASSET}/reason-charge.jpg`, position: "center 15%" },
        title: "担当制だから、\n一貫した指導内容",
        body: "メイン担当制で、担当トレーナーが進捗を把握したうえで指導します。代わりのトレーナーが担当する場合も、社内で進捗を共有します。相性が合わないときは、担当の変更もご相談いただけます。",
      },
      {
        num: "03",
        img: { placeholder: "スタジオ内観の写真", src: `${ASSET}/reason-private.jpg`, position: "center 55%" },
        title: "完全個室の\nプライベート空間",
        body: "個室型のプライベートジムなので、まわりの目を気にせずトレーニングに集中できます。ご予約いただいたお時間からの入室です。",
      },
      {
        num: "04",
        img: { placeholder: "店舗入口でのお出迎えの写真", src: `${ASSET}/reason-access.jpg`, position: "center 35%" },
        title: "全店舗が駅近。\n通う時間も選びやすい",
        body: "EAGLE BASEは全店舗が、駅から徒歩圏内。営業時間は平日10:00〜23:00、土日9:00〜20:00なので、お仕事の前後にも通いやすい時間帯です。",
        note: "※営業時間・定休日は店舗により異なります。",
      },
      {
        num: "05",
        img: { placeholder: "お子さま連れでのレッスン風景", src: `${ASSET}/reason-kids.jpg`, position: "center 55%" },
        title: "お子さま連れでも\n通いやすい",
        body: "お子さま連れのお客さまにも、安心して通っていただいています。場合によっては、ベビーサークルもご用意できます。",
        note: "※ベビーサークルのご用意は状況により異なります。ご予約時にご相談ください。",
      },
    ],
    ctaText: "体験を予約する",
    ctaSub: TRIAL_SUMMARY,
  },

  flow: {
    heading: "体験の流れ",
    steps: [
      {
        num: "1",
        time: "約3分",
        title: "ご予約",
        body: "ご希望の店舗・日程を選んで、ご予約ください。",
      },
      {
        num: "2",
        time: "約20分",
        title: "ご来店・カウンセリング",
        body: "現在の体調や運動習慣、理想のカラダづくりの目標を丁寧にうかがいます。",
      },
      {
        num: "3",
        time: "約30分",
        title: "体験トレーニング",
        body: "パーソナルトレーニングとマシンピラティスを1回ずつ体験。初めての方も、フォームや呼吸法から丁寧にサポートします。",
      },
      {
        num: "4",
        time: "約15分",
        title: "プランのご案内",
        body: "目的や通い方に合わせたプランをご案内します。ご入会を希望される方は、その場でお手続きいただけます。",
      },
    ],
    note: "※所要時間は公式サイトに記載の目安です。当日は運動のできる服装・シューズ・お飲み物をお持ちください。",
  },

  faq: {
    heading: "よくあるご質問",
    items: [
      {
        q: "久しぶりの運動でも大丈夫ですか？",
        a: "ご入会される方の大半は、運動の習慣が少ない方です。運動をあまりしない方でも楽しみながらトレーニングできるよう、パーソナルトレーナーが丁寧にサポートしますので、ご安心ください。",
      },
      {
        q: "年齢的に、ついていけるか心配です。",
        a: "お客さま一人ひとりの年齢に合わせたトレーニングプランをご提案しますので、ご安心ください。学生の方から定年を迎えられた方まで、幅広い世代の方にご利用いただいています。",
      },
      {
        q: "体験時の持ち物を教えてください。",
        a: "運動のできる服装、シューズ、お飲み物をお持ちください。体験当日にご入会され、クレジットカードでお支払いされる方はカードもお持ちください。",
      },
      {
        q: "厳しい食事制限はありますか？",
        a: "極端にカロリーを制限するような食事指導は行いません。一時的に目標を達成するのではなく、ご自身の理想の状態を保ち続けられることが大切だからです。カウンセリングをもとに、一人ひとりに合わせた食事のアドバイスをご案内します。",
      },
      {
        q: "トレーナーは毎回同じですか？",
        a: "担当制で、基本的に同じトレーナーが担当します。担当トレーナーと相性が合わない場合は変更もできますので、遠慮なくお申し付けください。",
      },
      {
        q: "仕事が忙しくても、通えますか？",
        a: "平日は10:00〜23:00、土日は9:00〜20:00の間で、ライフスタイルに合わせてトレーニングの時間を調整できます。お仕事の前後など、空いた時間にご利用ください（営業時間・定休日は店舗により異なります）。",
      },
      {
        q: "子どもを連れて行っても大丈夫ですか？",
        a: "大丈夫です。お子さま連れのお客さまにも、安心して通っていただいています。場合によっては、ベビーサークルもご用意できます。",
      },
      {
        q: "体験はどの店舗で受けられますか？",
        a: "東京・神奈川の11店舗で実施しています（武蔵小山ANNEX店・石川台店・大山店・大塚店・日吉店・星川店・センター北店・天王町店・金沢八景店・都筑ふれあいの丘店・鷺沼店）。鷺沼店は2027年1月オープン予定です。各店舗のアクセスは、下の店舗一覧をご確認ください。",
      },
    ],
  },

  access: {
    heading: "体験の実施店舗",
    img: { placeholder: "ジム内観の写真", src: `${ASSET}/studio.jpg`, position: "center 50%" },
    name: "EAGLE BASE",
    lead: "東京・神奈川の11店舗で\n体験を実施しています。",
    hours: "営業時間 平日10:00〜23:00／土日9:00〜20:00",
    holiday: "定休日は店舗により異なります",
    areas: STORE_AREAS,
    notes: [
      "※上記以外の店舗では、今回の体験は実施していません。",
      "※鷺沼店は2027年1月オープン予定です。",
      "※各店舗の住所・営業時間・定休日は、公式サイトの店舗ページをご確認ください。",
    ],
  },

  reserve: {
    heading: "体験のご予約",
    lead: "ご希望の店舗・日時を選んで、\nお気軽にお申し込みください。\n担当より順次ご連絡いたします。",
    ctaText: "体験を予約する",
    note: TRIAL_SUMMARY,
    form: {
      fields: [
        { type: "text", name: "name", label: "お名前", required: true, placeholder: "山田 花子" },
        { type: "text", name: "kana", label: "フリガナ", required: true, placeholder: "ヤマダ ハナコ" },
        { type: "tel", name: "tel", label: "電話番号", required: true, placeholder: "090-0000-0000" },
        { type: "email", name: "email", label: "メールアドレス", required: true, placeholder: "example@mail.com" },
        {
          type: "select",
          name: "store",
          label: "ご希望の店舗",
          required: true,
          placeholder: "店舗を選択してください",
          groups: STORE_AREAS.map((a) => ({
            label: a.area,
            options: a.stores.map((s) => ({ value: s.name, label: s.badge ? `${s.name}（${s.badge}）` : s.name })),
          })),
        },
        // 時間は希望日に連動（平日／土日で営業時間が違うため）。1時間単位の開始時刻。
        { type: "date", name: "date1", label: "ご希望日（第1希望）", required: true },
        { type: "select", name: "time1", label: "開始時間（第1希望）", required: true, placeholder: "選択してください", hint: "営業時間は平日10〜23時、土日9〜20時です（店舗により異なります）。", dateLinkedOptions: timeField("date1") },
        { type: "date", name: "date2", label: "ご希望日（第2希望）", required: true },
        { type: "select", name: "time2", label: "開始時間（第2希望）", required: true, placeholder: "選択してください", dateLinkedOptions: timeField("date2") },
        { type: "date", name: "date3", label: "ご希望日（第3希望）", optionalTag: "任意" },
        { type: "select", name: "time3", label: "開始時間（第3希望）", optionalTag: "任意", placeholder: "選択してください", dateLinkedOptions: timeField("date3") },
        {
          type: "toggle",
          name: "trainer_gender",
          label: "トレーナーの性別のご希望",
          optionalTag: "任意",
          hint: "店舗・日時によっては、ご希望に沿えない場合があります。",
          options: [
            { value: "指定なし", label: "指定なし" },
            { value: "女性トレーナー希望", label: "女性" },
            { value: "男性トレーナー希望", label: "男性" },
          ],
          columns: 3,
        },
        {
          type: "toggle",
          name: "experience",
          label: "運動経験",
          optionalTag: "任意",
          options: [
            { value: "ほとんどない", label: "ほとんどない" },
            { value: "以前していた", label: "以前していた" },
            { value: "現在もしている", label: "現在もしている" },
          ],
          columns: 3,
        },
        {
          type: "checkboxGroup",
          name: "goals",
          label: "体験で相談したいこと",
          optionalTag: "複数選択可",
          options: [
            { value: "ボディメイク", label: "ボディメイク" },
            { value: "筋力アップ", label: "筋力アップ" },
            { value: "姿勢改善", label: "姿勢改善" },
            { value: "体幹強化", label: "体幹強化" },
            { value: "運動習慣をつけたい", label: "運動習慣をつけたい" },
            { value: "肩こり・腰痛", label: "肩こり・腰痛" },
          ],
          columns: 2,
        },
        {
          type: "checkboxGroup",
          name: "kids",
          label: "お子さま連れについて",
          optionalTag: "任意",
          hint: "ベビーサークルのご用意は状況により異なります。",
          options: [{ value: "お子さま連れで来店予定", label: "お子さま連れで来店予定" }],
          columns: 1,
        },
        {
          type: "textarea",
          name: "note",
          label: "ご質問・ご要望",
          optionalTag: "任意",
          placeholder: "ご質問など、お気軽にどうぞ。",
          rows: 4,
        },
      ],
      submitLabel: "この内容で体験を予約する",
      microcopy: "体験2回 1,000円（税込）＋ 入会金0円",
      disclaimer: "ご入力いただいた内容は、体験のご予約の対応にのみ利用します。",
      errorMessage: "「必須」の項目をすべて入力・選択してください。",
    },
  },

  sticky: {
    offers: [
      { label: "体験2回", value: "¥1,000" },
      { label: "入会金", value: "¥0" },
    ],
    buttonText: "体験を予約する",
  },

  footer: {
    lines: [
      "EAGLE BASE",
      "体験実施店舗：東京・神奈川の11店舗",
      "営業時間 平日10:00〜23:00｜土日9:00〜20:00",
      "※営業時間・定休日は店舗により異なります",
    ],
  },
};

export default config;
