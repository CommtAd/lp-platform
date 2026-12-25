import type { ClientStatus } from "@shared/index";

/**
 * マシンピラティススタジオ Calia（カリア）阪急洛西口 — 新春キャンペーンLP（2027-01）。
 *
 * 構成（ユーザー指定・順序固定）:
 *   ヘッダー → MV → キャンペーン詳細 → お悩み共感 → 解決の提案 → 医療専門職監修 →
 *   選ばれる4つの理由 → 中間CTA → 目指せる未来 → レッスン紹介 → お客様の声 →
 *   初回体験 → 料金プラン → FAQ → アクセス → 最終CTA → 追従CTA。
 *
 * 前半（MV〜理由）で「身体の悩み」「医療専門職監修」「初心者でも安心」の3つを伝えきる。
 *
 * 予約導線は公式サイトと同じ hacomono。**予約URLは `reserve.url` の1か所だけで持つ。**
 * 全CTA（追従フッター含む）がここを参照し、`ReserveTracker` がクリックを計測する。
 * ページ内フォームは持たないため `scripts/check-rules.ts` の FORM_EXEMPT に登録している。
 *
 * キャンペーン内容は `campaign` の1か所で全セクションに反映される。
 * `endsAt` を過ぎると特典表示が全箇所から外れ、初回体験2,200円だけの訴求に切り替わる。
 * 3月以降の「新生活応援キャンペーン」への差し替えは CONFIRM.md を参照。
 */

export interface Slot {
  placeholder: string;
  src?: string | null;
  position?: string;
}

export type BodyIllustName = "shoulder" | "nekoze" | "waist";

export interface CaliaConfig {
  slug: string;
  status?: ClientStatus;
  meta: { title: string; description: string; ogpImage?: string };

  brand: { name: string; kana: string; tagline: string };
  header: { area: string; access: string };

  mv: {
    photo: Slot;
    /** MVの動画（縦長・音声なし）。`poster` は1コマ目の静止画。null なら photo を出す。 */
    video: { src: string; poster: string; position: string } | null;
    /** MVのコピー部分の背景に薄く敷くテクスチャ。 */
    texture: string;
    supervised: string;
    target: string;
    catch: string;
    sub: string;
    /** 丸アイコン。icon は Illust.tsx の FeatureIcon の名前。 */
    features: { label: string; icon: "woman" | "group" | "sprout" }[];
    access: string;
  };

  campaign: {
    /** ISO 8601（JST）。この時刻を過ぎたら全箇所から外れる。null は無期限。 */
    endsAt: string | null;
    /** MV最上部の1行（＼ ／ で囲む）。 */
    headline: string;
    kicker: string;
    name: string;
    period: string;
    lead: string;
    tableLead: string;
    rows: { plan: string; gift: string; total: string; popular?: boolean }[];
    closing: string;
    /** 要約（MV・中間CTA・最終CTA・追従CTA）。 */
    short: { label: string; num: string; unit: string; suffix: string };
    /** オファー枠のチケットに添える注釈。 */
    ticketNote: string;
    notes: string[];
  };

  /**
   * 新生活応援キャンペーン（2027年3月〜）。`startsAt` を過ぎると新春キャンペーンと同じ枠
   * （MV帯・キャンペーン詳細・オファー・料金表・FAQ・追従CTA）に自動で差し替わる。
   */
  spring: {
    /** ISO 8601（JST）。この時刻から表示する。 */
    startsAt: string;
    /** ISO 8601（JST）。null は終了日未定（表示し続ける）。 */
    endsAt: string | null;
    headline: string;
    kicker: string;
    name: string;
    period: string;
    lead: string;
    benefits: { label: string; was?: string; now: string; unit: string; sub: string }[];
    /** 契約期間のイメージ（横帯）。months は帯の幅の比率。 */
    schedule: { term: string; text: string; months: number; half?: boolean }[];
    minimum: string;
    planChange: { up: string; down: string };
    conditions: string[];
    closing: string;
    /** 料金表に足す入会金の行。 */
    entryFee: { was: string; now: string };
    /** 追従CTAの1行。 */
    short: string;
    notes: string[];
  };

  trial: { name: string; price: string; taxNote: string; /** 価格の下に添える体験時間。 */ time: string };

  /** 医療専門職監修による安心感（キャンペーン詳細とお悩み共感の間）。 */
  safety: {
    badge: string;
    heading: string;
    lead: string;
    points: { title: string; text: string }[];
    forYou: { heading: string; items: string[] };
  };

  worry: {
    /** 見出し：lead（小）／ em（大）＋ tail（中）の2行。 */
    heading: { lead: string; em: string; tail: string };
    /** `{}` で囲んだ部分をセージで強調する。 */
    items: string[];
    closing: string;
    /** カードの背後に淡く敷く写真。 */
    photo: Slot;
  };

  solution: {
    heading: string;
    lead: string[];
    items: { illust: BodyIllustName; title: string; text: string; /** 円形に切り抜いて表示する写真。 */ photo: string }[];
  };

  medical: {
    heading: string;
    badge: string;
    lead: string;
    staff: { role: string; title: string; text: string; photo: Slot; name?: string; license?: string }[];
    photoNote?: string;
    note: string;
  };

  reasons: { heading: string; items: { num: string; title: string; text: string; img: Slot }[] };

  midCta: { heading: string };

  future: { heading: string; items: { text: string; img: Slot }[]; photo: Slot };

  lessons: {
    heading: string;
    lead: string;
    featured: { name: string; level: string; text: string; img: Slot }[];
    note: string;
  };

  voices: { heading: string; items: { text: string; tag: string }[]; note: string };

  flow: {
    heading: string;
    steps: { num: string; title: string; text: string }[];
    time: string;
    belongings: string;
  };

  price: {
    heading: string;
    /** gift = 新春特典、half = 新生活応援の半額（最初の3ヶ月）。 */
    plans: { name: string; price: string; desc: string; gift: string; half: string; popular?: boolean }[];
    others: { name: string; price: string; note?: string }[];
    notes: string[];
  };

  /** campaign を付けた項目は、そのキャンペーンの期間中だけ表示する。 */
  faq: { heading: string; items: { q: string; a: string; campaign?: "newyear" | "spring" }[] };

  store: {
    heading: string;
    name: string;
    zip: string;
    address: string;
    building: string;
    access: string;
    rows: { k: string; v: string }[];
    tel: string;
    lineUrl: string;
    mapEmbedSrc: string;
    mapUrl: string;
    photo: Slot;
  };

  closing: { heading: string; lead: string };

  /** 予約CTA。全CTAがこの1つのURLを参照する。 */
  reserve: { url: string; label: string; note: string };

  sticky: { buttonText: string; showAfter: number };
}

const ADDRESS = "京都府京都市西京区川島六ノ坪町29-2";

const config: CaliaConfig = {
  slug: "calia-pilates",
  status: "draft",
  meta: {
    title: "マシンピラティススタジオCalia（カリア）｜作業療法士・看護師監修｜阪急洛西口駅 徒歩3分",
    description:
      "阪急洛西口駅から徒歩3分。作業療法士・看護師が監修する、大人の女性のためのマシンピラティス。女性専用・少人数制・運動初心者歓迎。初回体験2,200円。新春キャンペーン（2027年1月1日〜31日）は月額プランにレッスンチケット最大5枚プレゼント。",
  },

  brand: { name: "Calia", kana: "カリア", tagline: "MACHINE PILATES STUDIO" },
  header: { area: "京都・洛西口", access: "阪急洛西口駅 徒歩3分" },

  mv: {
    photo: { placeholder: "MV写真：35〜45歳の日本人女性がリフォーマーで自然に笑顔で身体を動かしている様子", position: "50% 40%" },
    video: { src: "/clients/calia-pilates/mv-2027-15s.mp4", poster: "/clients/calia-pilates/mv-2027-poster.jpg", position: "center 50%" },
    texture: "/clients/calia-pilates/mv-texture.webp",
    supervised: "作業療法士・看護師監修",
    target: "肩こり・猫背・腰痛が気になるあなたへ",
    catch: "私を整える\n新しい習慣",
    sub: "大人の女性のためのマシンピラティス",
    features: [
      { label: "女性専用", icon: "woman" },
      { label: "少人数制", icon: "group" },
      { label: "運動初心者\n歓迎", icon: "sprout" },
    ],
    access: "阪急洛西口駅 徒歩3分",
  },

  campaign: {
    endsAt: "2027-01-31T23:59:59+09:00",
    headline: "2027年、身体を整えることから始めよう。",
    kicker: "2027年、健やかな私へ。",
    name: "新春キャンペーン",
    period: "2027年1月1日(金)〜1月31日(日)",
    lead: "新しい年の始まりに、\n自分の身体と向き合う時間を。",
    tableLead: "いつもの月額プランにプラスして、\nレッスンチケットをプレゼント！",
    rows: [
      { plan: "月4回", gift: "＋2枚", total: "6回", popular: true },
      { plan: "月6回", gift: "＋3枚", total: "9回" },
      { plan: "月8回", gift: "＋4枚", total: "12回" },
      { plan: "月12回", gift: "＋5枚", total: "17回" },
    ],
    closing: "新年の身体づくりを、カリアが応援します。",
    short: { label: "レッスンチケット", num: "最大5枚", unit: "", suffix: "プレゼント！" },
    ticketNote: "※チケット1枚 2,500円相当",
    notes: ["※キャンペーン期間中に月額プランへご入会の方が対象です。"],
  },

  spring: {
    startsAt: "2027-03-01T00:00:00+09:00",
    endsAt: null,
    headline: "新生活応援 入会金・月会費が半額",
    kicker: "新しい季節は、身体づくりから。",
    name: "新生活応援キャンペーン",
    period: "2027年3月〜",
    lead: "新生活のスタートに合わせて、\n始めやすい特典をご用意しました。",
    benefits: [
      { label: "入会金", was: "10,000円", now: "5,000", unit: "円", sub: "通常の半額でご入会いただけます" },
      { label: "月会費", now: "3ヶ月間 半額", unit: "", sub: "例）月4回 9,980円 → 4,990円" },
    ],
    schedule: [
      { term: "1〜3ヶ月目", text: "月会費半額", months: 3, half: true },
      { term: "4〜9ヶ月目", text: "通常月会費", months: 6 },
      { term: "10ヶ月目〜", text: "通常契約", months: 2.6 },
    ],
    minimum: "最低継続期間 合計9ヶ月間",
    planChange: { up: "回数アップ", down: "回数ダウン" },
    conditions: [
      "新規ご入会の方が対象です。",
      "ご入会から合計9ヶ月間の継続が条件です。",
      "継続期間中、プランの回数を減らすことはできません（増やすことは可能です）。",
      "ご入会時に適用条件をご説明し、ご同意いただいた上でのご契約となります。",
    ],
    closing: "新生活の身体づくりを、\nカリアが応援します。",
    entryFee: { was: "10,000円", now: "5,000円" },
    short: "新生活応援 月会費3ヶ月半額",
    notes: ["※10ヶ月目以降は通常の契約条件に準じます。"],
  },

  trial: { name: "初回体験", price: "2,200", taxNote: "", time: "体験時間はトータル約1時間（レッスン30分）" },

  safety: {
    badge: "作業療法士・看護師監修",
    heading: "運動に不安があっても\n始めやすい理由",
    lead: "カリアのレッスンは、身体の専門家である{作業療法士・看護師が監修}。身体の状態や体調に配慮したプログラムだから、運動が久しぶりの方も{安心して始められます}。",
    points: [
      {
        title: "専門家の視点で、身体の使い方を",
        text: "作業療法士の視点を取り入れ、姿勢や動作のクセに合わせた{無理のない動き方}をお伝えします。",
      },
      {
        title: "体調面にも配慮したプログラム",
        text: "看護師監修のもと、{体調や身体の不安に配慮}したレッスンづくり。気になることは気軽にご相談ください。",
      },
      {
        title: "マシンのサポートで、無理なく",
        text: "マシンが動きを支えるので、身体が硬い方や体力に自信がない方も、{自分のペースで始められます}。",
      },
    ],
    forYou: {
      heading: "こんな方にもおすすめです",
      items: ["運動が久しぶり", "身体が硬い", "体力に自信がない", "肩や腰の負担が気になる"],
    },
  },

  worry: {
    heading: { lead: "今年こそ、自分の身体を", em: "大切に", tail: "しませんか？" },
    items: [
      "慢性的な{肩こり}に悩んでいる",
      "写真に写る自分の{猫背}が気になる",
      "家事や仕事で{腰がつらい}",
      "年々、{疲れが取れにくく}なってきた",
      "運動を始めても、{なかなか続かない}",
      "{身体が硬くて}、運動に自信がない",
    ],
    closing: "そんなあなたに、\nカリアのマシンピラティス。",
    photo: { placeholder: "背景写真：レッスンで身体を伸ばす女性（淡く表示）", src: "/clients/calia-pilates/worry-bg.jpg", position: "center 40%" },
  },

  solution: {
    heading: "身体の不調に、\n姿勢と動きからアプローチ。",
    lead: [
      "日々の生活で、無意識に繰り返している\n身体の使い方。",
      "カリアでは、一人ひとりの姿勢や身体のクセに着目し、\n無理なく動きながら身体のバランスを整えていきます。",
    ],
    items: [
      {
        illust: "shoulder",
        photo: "/clients/calia-pilates/approach-shoulder.jpg",
        title: "肩こりが気になる方へ",
        text: "前に出た肩や縮こまった胸まわりを、マシンのサポートでやさしく動かし、肩に負担のかかりにくい姿勢を目指します。",
      },
      {
        illust: "nekoze",
        photo: "/clients/calia-pilates/approach-nekoze.jpg",
        title: "猫背が気になる方へ",
        text: "背骨を一つずつ動かすエクササイズと、姿勢を支える背中の筋肉へのアプローチで、自然に背筋が伸びる身体へ。",
      },
      {
        illust: "waist",
        photo: "/clients/calia-pilates/approach-waist.jpg",
        title: "腰の負担が気になる方へ",
        text: "骨盤まわりと体幹を安定させる動きを身につけ、家事や仕事で腰にかかる負担を減らしていきます。",
      },
    ],
  },

  medical: {
    /** {} で囲んだ語は薄い黄色で強調する。 */
    heading: "身体を知る専門家が、\nあなたの{身体づくり}を{サポート}。",
    badge: "作業療法士 × 看護師 監修",
    lead: "身体の専門知識を活かしたレッスンで、運動が久しぶりの方も\n安心して始められる環境を整えています。",
    staff: [
      {
        role: "作業療法士",
        title: "姿勢・動作へのアプローチ",
        text: "日常の動作や姿勢のクセを見て、無理のない身体の使い方をレッスンに取り入れています。",
        photo: { placeholder: "スタッフ写真（作業療法士）", src: "/clients/calia-pilates/staff-ot.jpg", position: "center 30%" },
      },
      {
        role: "看護師",
        title: "身体や体調の相談",
        text: "体調や身体の不安を気軽に相談できるので、運動に不安がある方も安心です。",
        photo: { placeholder: "スタッフ写真（看護師）", src: "/clients/calia-pilates/staff-nurse.jpg", position: "center 30%" },
      },
      {
        role: "栄養士",
        title: "食生活のサポート",
        text: "“運動＋栄養”の両面から、続けやすい身体づくりをサポートします。",
        photo: { placeholder: "スタッフ写真（栄養士）", src: "/clients/calia-pilates/staff-nutrition.jpg", position: "center 30%" },
      },
    ],
    photoNote: "※写真はイメージです",
    note: "運営の株式会社グリッドは、80名を超える医療職が訪問看護・リハビリテーションを軸に活動しています。",
  },

  reasons: {
    heading: "カリアが選ばれる\n4つの理由",
    items: [
      {
        num: "01",
        title: "作業療法士・看護師が監修\n安心のレッスン",
        text: "身体の専門家が監修したプログラムだから、運動が久しぶりの方も安心。姿勢や動作のクセに合わせて、無理なく進めます。",
        img: { placeholder: "リフォーマーでのレッスン風景", src: "/clients/calia-pilates/reason-reformer.jpg", position: "center 45%" },
      },
      {
        num: "02",
        title: "アプリを使った姿勢分析で\n身体のクセが見える",
        text: "専用アプリで姿勢を撮影・分析。自分では気づきにくい身体のクセや、通う中での変化が目で見てわかるので、目的を持って続けられます。",
        img: { placeholder: "タブレットのアプリで姿勢分析の結果を確認する様子", src: "/clients/calia-pilates/reason-app.jpg", position: "center 50%" },
      },
      {
        num: "03",
        title: "最大9名の少人数制\nセミパーソナルレッスン",
        text: "インストラクターの目が届く人数だから、一人ひとりに合わせた声かけやサポートが受けられます。",
        img: { placeholder: "少人数のグループレッスン", src: "/clients/calia-pilates/reason-group.jpg", position: "center 35%" },
      },
      {
        num: "04",
        title: "新しくきれいな\nスタジオで心地よく",
        text: "新しいスタジオは、明るく清潔な空間。更衣室もきれいに整っていて、女性専用なので周りの目を気にせず自分のペースで通えます。",
        img: { placeholder: "スタジオ内観", src: "/clients/calia-pilates/reason-studio.jpg", position: "center 60%" },
      },
    ],
  },

  midCta: { heading: "新しい年、新しい身体習慣" },

  future: {
    heading: "これからも、軽やかに。\n私らしく過ごせる身体へ。",
    items: [
      { text: "肩や腰の負担が\n気になりにくい毎日", img: { placeholder: "イラスト", src: "/clients/calia-pilates/future-relief.jpg" } },
      { text: "自然と背筋が伸びた\n美しい姿勢", img: { placeholder: "イラスト", src: "/clients/calia-pilates/future-posture.jpg" } },
      { text: "疲れにくく\n動きやすい身体", img: { placeholder: "イラスト", src: "/clients/calia-pilates/future-walk.jpg" } },
      { text: "すっきりとした\nボディライン", img: { placeholder: "イラスト", src: "/clients/calia-pilates/future-line.jpg" } },
    ],
    photo: { placeholder: "腕を大きく伸ばしてレッスンを楽しむ女性", src: "/clients/calia-pilates/future.jpg", position: "center 45%" },
  },

  lessons: {
    heading: "身体のお悩みに合わせて\n選べる7種類のレッスン",
    lead: "その日の体調や目的に合わせて、レッスンを選べます。",
    featured: [
      {
        name: "ベーシック",
        level: "初心者向け",
        text: "マシンの使い方や呼吸、姿勢など、ピラティスの基本の動きを丁寧に。はじめての方はまずここから。",
        img: { placeholder: "ベーシックレッスンの様子", src: "/clients/calia-pilates/lesson-basic-2.jpg", position: "center 40%" },
      },
      {
        name: "姿勢リセット",
        level: "猫背・肩こりが気になる方に",
        text: "背骨や肩まわりを中心に動かし、丸まりがちな姿勢をリセット。デスクワークや家事の合間の身体に。",
        img: { placeholder: "姿勢リセットレッスンの様子", src: "/clients/calia-pilates/lesson-posture-2.jpg", position: "center 40%" },
      },
      {
        name: "骨盤リセット",
        level: "腰まわりが気になる方に",
        text: "骨盤まわりと体幹をバランスよく動かし、腰に負担のかかりにくい身体の使い方を身につけます。",
        img: { placeholder: "骨盤リセットレッスンの様子", src: "/clients/calia-pilates/lesson-pelvis-3.jpg", position: "center 50%" },
      },
    ],
    note: "ほか全7種類のレッスンをご用意しています。",
  },

  voices: {
    heading: "カリアで始めた\n私の新しい習慣",
    items: [
      { text: "始まる前はできるか不安だったけど、少しずつ出来る動きがふえて、今は楽しく通っています。", tag: "運動に不安があった方" },
      { text: "日常生活ではなかなか使えていない筋肉や、自分の弱いと感じている部分を動かす事ができました！", tag: "身体の使い方が気になっていた方" },
      { text: "レッスンを受けた後、身体が元気になります。筋肉の痛みをほどよく感じながら楽しく続けて行きます。", tag: "続けられるか心配だった方" },
      { text: "清潔な空間で、スタッフの方々の笑顔に癒されています。", tag: "通いやすさを重視した方" },
    ],
    note: "※会員さまの声（公式サイト掲載）。感じ方には個人差があります。",
  },

  flow: {
    heading: "まずは、自分の身体を\n知ることから。",
    steps: [
      { num: "01", title: "受付・カウンセリング・着替え", text: "身体のお悩みや運動経験を伺います。更衣室でお着替えください。" },
      { num: "02", title: "マシンピラティス体験", text: "マシンの使い方・呼吸・姿勢を丁寧にご説明しながら、基本の動きを中心に無理のない範囲で行います。" },
      { num: "03", title: "ご案内・入会手続き", text: "料金プランや通い方をご案内します。ご入会はその場で決めなくても大丈夫です。" },
    ],
    time: "所要時間 約60分（レッスン30分）",
    belongings: "持ち物：動きやすい服、タオル、滑り止め付き靴下、ドリンク（靴下・ドリンクは店頭でも販売しています）",
  },

  price: {
    heading: "自分のペースで続けられる\n料金プラン",
    plans: [
      { name: "月4回", price: "9,980", desc: "週1回の身体ケアに", gift: "＋2枚", half: "4,990", popular: true },
      { name: "月6回", price: "14,700", desc: "運動を習慣化したい", gift: "＋3枚", half: "7,350" },
      { name: "月8回", price: "19,200", desc: "集中して通いたい", gift: "＋4枚", half: "9,600" },
      { name: "月12回", price: "24,000", desc: "しっかり身体づくり", gift: "＋5枚", half: "12,000" },
    ],
    others: [
      { name: "初回体験", price: "2,200円" },
      { name: "1回チケット", price: "2,500円", note: "会員限定" },
    ],
    notes: [
      "※月会費のお支払いはクレジット決済・口座振替です。",
      "※レッスンのキャンセルは24時間前までに予約サイトでお手続きください。",
    ],
  },

  faq: {
    heading: "よくあるご質問",
    items: [
      { q: "ピラティスは初めてでも大丈夫ですか？", a: "はい、大丈夫です。初めての方は無理のない基本の動きからスタートします。マシンの使い方や呼吸もインストラクターが丁寧にご説明します。" },
      { q: "運動が苦手でもついていけますか？", a: "激しい動きではなく、ゆっくり身体を整えるトレーニングです。少人数制なので、ご自身のペースで進められます。" },
      { q: "どのくらいの頻度で通えばいいですか？", a: "初めは週1〜2回から始め、慣れてきたら週2〜3回に増やすのがおすすめです。大切なのは、回数より続けることです。" },
      { q: "服装や持ち物は？", a: "Tシャツとパンツなど動きやすい服装で大丈夫です。タオル、滑り止め付き靴下、ドリンクをお持ちください。更衣室もご用意しています。靴下・ドリンクは店頭でも販売しています。" },
      { q: "新春キャンペーンの対象は？", a: "キャンペーン期間（2027年1月1日〜1月31日）中に月額プランへご入会の方が対象です。ご契約プランに応じてレッスンチケットを2〜5枚プレゼントします。", campaign: "newyear" },
      { q: "新生活応援キャンペーンの条件は？", a: "新規ご入会の方が対象です。入会金が通常10,000円のところ5,000円、月会費がご入会から3ヶ月間半額になります。適用には、半額期間を含めて合計9ヶ月間の継続が条件です。継続期間中にプランの回数を増やすことはできますが、減らすことはできません。", campaign: "spring" },
      { q: "キャンセルはできますか？", a: "レッスンの24時間前までに予約サイト上でお手続きください。キャンセルにより月間回数に満たない場合も、月会費は通常どおり頂戴します。" },
      { q: "駐車場・駐輪場はありますか？", a: "自転車・バイクは、TauT阪急洛西口のお客様専用駐輪場（プログラボさん南横）を無料でご利用いただけます。お車の方は近隣のコインパーキングをご利用ください（駐車料金はお客様負担です）。" },
    ],
  },

  store: {
    heading: "店舗のご案内",
    name: "マシンピラティススタジオ Calia（カリア）",
    zip: "〒615-8103",
    address: ADDRESS,
    building: "TauT 阪急洛西口 N12（陸上自衛隊桂入口前）",
    access: "阪急京都線「洛西口駅」徒歩3分",
    rows: [
      { k: "目印", v: "TauT阪急洛西口 とーとひろば南側" },
      { k: "駐輪場", v: "TauT阪急洛西口のお客様専用駐輪場を無料でご利用いただけます" },
      { k: "お車", v: "近隣のコインパーキングをご利用ください" },
    ],
    tel: "075-323-7501",
    lineUrl: "https://line.me/R/ti/p/@635rxnwp",
    mapEmbedSrc: "https://maps.google.com/maps?q=" + encodeURIComponent(ADDRESS) + "&z=16&output=embed",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Calia ピラティス " + ADDRESS),
    photo: { placeholder: "スタジオ外観（TauT 阪急洛西口）", src: "/clients/calia-pilates/store.jpg", position: "center 60%" },
  },

  closing: {
    heading: "来年も、その先も、\n健やかに過ごせる私へ。",
    lead: "今の自分にできることから、\n少しずつ始めてみませんか？",
  },

  reserve: {
    /*
       予約URL（全CTA共通）。変更するときはここだけ差し替える。
       公式サイト（pilates-studio-calia.com）の予約ボタンと同じ hacomono のスケジュールページ（2026-12-22 確認）。
    */
    url: "https://grid.hacomono.jp/reserve/schedule/4/4",
    label: "体験レッスンを予約する",
    note: "WEBで24時間予約OK／無理な勧誘はいたしません",
  },

  sticky: { buttonText: "体験レッスンを予約する", showAfter: 640 },
};

export default config;
