import type { ClientStatus } from "@shared/index";
import type { LPFormField } from "@/components/LPForm";

/**
 * Masterpiece ReST（名古屋駅）— Meta広告用LP（既存LPのリニューアル版）。
 *
 * 旧LP（画像スタック・別システム）: https://pilates.commitad.com/masterpiece-rest/01/
 * 旧LPは上書きしない。このLPは新しいURL（/masterpiece-rest）で並行して配信する。
 *
 * このファイルの `content` は、アンケート型LP（`masterpiece-rest-shindan`）と共有している。
 * 2本はMeta広告のABテスト用なので、診断以外の訴求・料金・店舗情報は同じでなければならない。
 * 文言を変えるときは両方のLPの見た目を確認すること。出典は brief.md、未確認は CONFIRM.md。
 *
 * 画像は `public/clients/masterpiece-rest/` に置き、2本のLPで共有する。
 */
const ASSET = "/clients/masterpiece-rest";

/** 旧LPの希望時間（9:00〜20:00 の1時間刻み）。営業時間 9:00〜21:00、最終レッスン枠 20:00〜。 */
const hourOptions = [
  "9:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00",
  "16:00", "17:00", "18:00", "19:00", "20:00",
].map((t) => ({ value: t, label: t }));

/** 予約フォーム。旧LPのフォーム（thanks.php）と同じ項目を LPForm で受ける。 */
export const formFields: LPFormField[] = [
  { name: "name", label: "お名前", type: "text", required: true, placeholder: "山田 花子" },
  { name: "email", label: "メールアドレス", type: "email", required: true, placeholder: "example@mail.com" },
  { name: "tel", label: "電話番号", type: "tel", required: true, placeholder: "09012345678" },
  {
    name: "date1",
    label: "体験希望日 第一希望",
    type: "date",
    required: true,
    hint: "日曜日・毎月29日〜31日は定休日です。",
  },
  { name: "hour1", label: "希望時間（第一希望）", type: "select", required: true, options: hourOptions, placeholder: "選択してください" },
  { name: "date2", label: "体験希望日 第二希望", type: "date", required: true },
  { name: "hour2", label: "希望時間（第二希望）", type: "select", required: true, options: hourOptions, placeholder: "選択してください" },
  { name: "message", label: "ご質問・ご相談内容", type: "textarea", rows: 4, optionalTag: "任意", placeholder: "気になっている身体のこと、ご質問などがあればご記入ください。" },
];

/** 2本のLPで共有する訴求・店舗情報。 */
export const content = {
  asset: ASSET,
  logo: `${ASSET}/logo.png`,
  brand: "Masterpiece ReST",
  brandKana: "マスターピース リスタ",
  brandSub: "女性専用 少人数×スクール制ピラティススタジオ",
  access: "名古屋駅 ユニモール15番出口 徒歩1分",

  /** 90分体験（今回のキャンペーン）。通常価格・期間・適用条件は未確認のため出さない（CONFIRM.md）。 */
  trial: {
    label: "90分体験",
    price: "1,000",
    unit: "円",
    tax: "（税込）",
    detail: "マンツーマン＋Posturemake®リカバリー整体",
    heading: "まずはマンツーマンで、\n自分の身体と向き合う90分",
    items: [
      "マンツーマンでの個別対応",
      "Posturemake®リカバリー整体",
      "姿勢や身体の使い方を見直すきっかけづくり",
    ],
    points: [
      "マンツーマンで、ご自身の身体と向き合えます",
      "一人ひとりの身体の状態に合わせてアプローチします",
      "通常レッスンを検討する前に、個別に体験できます",
    ],
    image: { src: `${ASSET}/trial.jpg`, alt: "インストラクターが体の動きを確認している様子" },
    /** 体験と入会後の形式の違い。期待値調整のため必ず体験の近くに置く。 */
    formatNote:
      "体験はマンツーマンで行います。ご入会後の通常レッスンは、少人数（最大4名）×スクール制のグループレッスンです。",
  },

  cta: "90分体験を申し込む",

  /** こんな方におすすめ（指示書 8-①）。 */
  recommend: {
    heading: "Masterpiece ReSTは、\nこんな方におすすめです",
    items: [
      "姿勢や身体の使い方を見直したい",
      "猫背・巻き肩・反り腰などが気になる",
      "自分の身体のクセを知りたい",
      "少人数で丁寧に指導を受けたい",
      "運動が苦手でも身体を動かす習慣をつくりたい",
      "一時的ではなく、継続して身体を整えていきたい",
    ],
  },

  /** 悩み（指示書 3. 主な悩み）。リニューアル版のFV直下で使う。 */
  worries: {
    heading: "こんなお悩みはありませんか？",
    items: [
      "猫背・巻き肩・反り腰など、姿勢が気になる",
      "デスクワークで、身体が疲れやすく動かしづらい",
      "身体が硬くなってきた、体力が落ちてきた",
      "整体やマッサージに通っているが、身体の使い方も見直したい",
      "自分に合った運動方法が分からない",
      "大人数ではなく、少人数で丁寧に見てもらいたい",
    ],
  },

  /** スタジオの特徴（公式HPの記載から）。 */
  features: {
    heading: "Masterpiece ReSTの特徴",
    lead: "姿勢や身体の使い方を理解しながら、継続して身体を整えることを大切にしています。",
    items: [
      {
        num: "01",
        title: "独自メソッド\n「ポスチャーメイク®」",
        body: "姿勢づくりに特化した独自メソッドです。「整える」「動かす」「鍛える」の3つの段階で、立ち方・座り方・歩き方など日常の動作から姿勢を見直していきます。",
        note: "ANAグループの新入社員研修に採択（2023年度〜）",
        image: { src: `${ASSET}/reformer.jpg`, alt: "リフォーマーでレッスンを受ける女性" },
      },
      {
        num: "02",
        title: "少人数×スクール制の\nグループレッスン",
        body: "1クラス最大4名。曜日・時間・メンバーが決まったクラスに通うスクール制なので、運動の習慣をつくりやすい形です。ご入会後は初回オリエンテーションで、グループレッスンについていけるよう個別にフォローします。",
        image: { src: `${ASSET}/group-1.jpg`, alt: "少人数のグループレッスンの様子" },
      },
      {
        num: "03",
        title: "姿勢と足元をチェックして、\n自分の身体のクセを知る",
        body: "正面・横から撮影した姿勢をAIがスコア化する姿勢評価システムと、立ち姿勢の重心のかかり方を測る足圧測定を備えています。",
        image: { src: `${ASSET}/foot-check.jpg`, alt: "足圧測定の結果を見ながら説明を受ける様子" },
      },
      {
        num: "04",
        title: "週1回の研修で、\nどの講師でも同じ質のレッスンを",
        body: "毎週の研修でお客様の状況を共有しているので、どのインストラクターのクラスでも安心してご参加いただけます。",
        image: { src: `${ASSET}/instructors.jpg`, alt: "Masterpiece ReSTのインストラクター" },
      },
    ],
  },

  /** 他スタジオとの違い（指示書 8-④）。競合を否定せず、自スタジオの特徴だけを並べる。 */
  compare: {
    heading: "ほかのスタジオとの違い",
    lead: "ピラティススタジオごとに、レッスンの形式や大切にしていることは異なります。Masterpiece ReSTの特徴は次のとおりです。",
    rows: [
      { label: "初回体験", value: "マンツーマン＋リカバリー整体" },
      { label: "通常レッスン", value: "少人数（最大4名）×スクール制" },
      { label: "アプローチ", value: "姿勢・身体の使い方を重視" },
      { label: "目指すこと", value: "継続して身体を整える習慣づくり" },
      { label: "指導形式", value: "一人ひとりの状態に目を向けた指導" },
    ],
  },

  /** 入会後のレッスン形式（体験との違いを明確にする）。 */
  format: {
    heading: "体験からご入会後までの流れ",
    lead: "体験はマンツーマン、ご入会後は少人数のグループレッスンです。",
    steps: [
      {
        tag: "体験",
        title: "90分体験（マンツーマン）",
        body: "マンツーマンのレッスンと、Posturemake®リカバリー整体を体験していただけます。",
      },
      {
        tag: "ご入会後",
        title: "初回オリエンテーション",
        body: "グループレッスンについていけるよう、個別にフォローします。",
      },
      {
        tag: "通常レッスン",
        title: "少人数×スクール制のレッスン",
        body: "1クラス最大4名。曜日・時間・メンバーが決まったクラスに、月2回・月4回・月8回のコースで通っていただきます。",
      },
    ],
    image: { src: `${ASSET}/group-2.jpg`, alt: "インストラクターの指導を受けながらリフォーマーで動く参加者" },
  },

  /** 別のスタイルが合う可能性のある方（指示書 8-②・最重要）。 */
  choice: {
    heading: "スタジオ選びで\n大切にしたいこと",
    lead: "ピラティススタジオにも、さまざまな特徴があります。そのため、目的によってはMasterpiece ReST以外のスタイルが合う場合もあります。",
    items: [
      {
        title: "短期間でのダイエットを最優先にしたい方",
        body: "Masterpiece ReSTは、体重を減らすことだけでなく、姿勢や身体の使い方を重視したい方におすすめです。",
      },
      {
        title: "大人数で楽しく身体を動かしたい方",
        body: "Masterpiece ReSTでは、少人数で一人ひとりに目が届くレッスンを大切にしています。",
      },
      {
        title: "とにかくリーズナブルな料金を重視したい方",
        body: "料金の安さだけでなく、指導内容や身体へのアプローチを重視する方におすすめです。",
      },
    ],
    outro: "ご自身の目的に合うかどうかを確かめたうえで、体験にお越しください。",
  },

  /** アクセス（公式HP ACCESS）。 */
  studio: {
    heading: "スタジオのご案内",
    name: "Masterpiece ReST（マスターピース リスタ）",
    address: "〒450-0002\n愛知県名古屋市中村区名駅4-16-34 第二赤林ビル3F・4F",
    stations: [
      "名古屋駅ユニモール15番出口 徒歩1分",
      "国際センター駅4番出口 徒歩2分",
      "名鉄名古屋駅 徒歩6分",
      "JR名古屋駅 徒歩8分",
    ],
    hours: "9:00〜21:00（最終レッスン枠 20:00〜）",
    closed: "日曜日・毎月29日・30日・31日",
    tel: "052-526-7821",
    parking: "駐車場はありません。近隣のコインパーキングをご利用ください。",
    mapEmbed:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1630.7086015061736!2d136.88770209464516!3d35.171152797901684!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x60037778bdc0ff03%3A0xd2a23c49d2c0c26e!2z44CQ5bCR5Lq65pWww5fjgrnjgq_jg7zjg6vliLbjg5Tjg6njg4bjgqPjgrnjgrnjgr_jgrjjgqrjgJFNYXN0ZXJwaWVjZSBSZVNU77yI44Oe44K544K_44O844OU44O844K544Oq44K544K_77yJ5ZCN5Y-k5bGL6aeF5bqX!5e0!3m2!1sja!2sjp!4v1782376373957!5m2!1sja!2sjp",
    photos: [
      { src: `${ASSET}/studio-3f.jpg`, alt: "3階スタジオ" },
      { src: `${ASSET}/studio-reception.jpg`, alt: "受付" },
      { src: `${ASSET}/studio-4f.jpg`, alt: "4階スタジオ" },
    ],
  },

  /** 最終CTA（指示書 8-⑥）。 */
  closing: {
    heading: "自分の身体に合った整え方を、\nまずは体験から。",
  },

  form: {
    heading: "90分体験のお申し込み",
    lead: "ご希望の日時を2つお選びください。スタジオから日程確定のご連絡をいたします。",
    submitLabel: "この内容で申し込む",
    disclaimer:
      "ご入力いただいた情報は、体験のご案内にのみ使用します。\n当スタジオは女性専用です。",
  },
};

const config = {
  slug: "masterpiece-rest",
  status: "draft" as ClientStatus,
  meta: {
    title: "Masterpiece ReST｜90分体験 1,000円｜名古屋駅の少人数ピラティス",
    description:
      "名古屋駅徒歩1分、女性専用・少人数×スクール制のピラティススタジオ。姿勢や身体の使い方を見直したい方へ。マンツーマン＋Posturemake®リカバリー整体の90分体験 1,000円（税込）。",
    ogpImage: `${ASSET}/fv.jpg`,
  },
  fv: {
    image: { src: `${ASSET}/fv.jpg`, alt: "インストラクターが姿勢を確認しながら指導する様子" },
    kicker: "姿勢や身体の使い方を、見直したい方へ",
    title: "身体の整え方を、\n一人ひとりに合わせて。",
    body: "Masterpiece ReSTは、姿勢づくりに特化した独自メソッド「ポスチャーメイク®」と少人数×スクール制のレッスンで、身体を整える習慣づくりをサポートするピラティススタジオです。",
  },
  form: { fields: formFields },
};

export default config;
