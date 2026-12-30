import type { LPFormField } from "@/components/LPForm";

/**
 * Masterpiece ReST アンケート型LP — 診断以外の訴求・店舗情報・フォーム項目。
 * 診断の質問・結果・FVは `config.ts`。出典は brief.md、未確認は CONFIRM.md。
 *
 * 旧LP（画像スタック・別システム）: https://pilates.commitad.com/masterpiece-rest/01/ は上書きしない。
 */
const ASSET = "/clients/masterpiece-rest-shindan";

/** 旧LPの希望時間（9:00〜20:00 の1時間刻み）。営業時間 9:00〜21:00、最終レッスン枠 20:00〜。 */
const hourOptions = [
  "9:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00",
  "16:00", "17:00", "18:00", "19:00", "20:00",
].map((t) => ({ value: t, label: t }));

/** 体験希望日のカレンダーで選べない曜日（0=日）。2026-12-30 ご依頼。毎月29日〜31日は注記のみで、選べる。 */
const CLOSED_WEEKDAYS = [0];

/**
 * 予約フォーム。旧LPのフォーム（thanks.php）と同じ項目を LPForm で受ける。
 * 時間は time1 / time2、相談内容は note という名前にすること。店舗宛メールの既定書式が
 * この名前で拾う（別名だと「hour1: 14:00」のように末尾へ離れて出る。2026-12-30 に発生）。
 */
export const formFields: LPFormField[] = [
  { name: "name", label: "お名前", type: "text", required: true, placeholder: "山田 花子" },
  { name: "email", label: "メールアドレス", type: "email", required: true, placeholder: "example@mail.com" },
  { name: "tel", label: "電話番号", type: "tel", required: true, placeholder: "09012345678" },
  {
    name: "date1",
    label: "体験希望日 第一希望",
    type: "date",
    required: true,
    closedWeekdays: CLOSED_WEEKDAYS,
    hint: "日曜日・毎月29日〜31日は定休日です。",
  },
  { name: "time1", label: "希望時間（第一希望）", type: "select", required: true, options: hourOptions, placeholder: "選択してください" },
  { name: "date2", label: "体験希望日 第二希望", type: "date", required: true, closedWeekdays: CLOSED_WEEKDAYS },
  { name: "time2", label: "希望時間（第二希望）", type: "select", required: true, options: hourOptions, placeholder: "選択してください" },
  { name: "note", label: "ご質問・ご相談内容", type: "textarea", rows: 4, optionalTag: "任意", placeholder: "気になっているからだのこと、ご質問などがあればご記入ください。" },
];

/**
 * 年末年始休業（2026-12-30 お客様指示: 12/29〜1/3）。体験希望日は reopen より前を選べない。
 * お知らせは reopen 当日に自動で消える。次の年末年始は日付と文言を書き換える。
 */
export const holiday = {
  reopen: "2027-01-04",
  title: "年末年始休業のお知らせ",
  body: "12/29（火）〜1/3（日）は休業いたします。\n体験希望日は1/4（月）以降をお選びください。",
  hint: "年末年始（12/29〜1/3）は休業です。",
  error: "必須項目と体験希望日をご確認ください。12/29〜1/3は休業のため、1/4以降でお選びください。",
};

/** 固定クラスに通いにくい方向けの補足（2026-12-24 お客様指示）。スクール制を説明する2か所に添える。 */
const PLAN_NOTE = "シフト制の方などには、月の中で自由に振り替えられるプランもご用意しています。";

/** 診断以外のセクションの訴求・店舗情報。 */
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
    detail: "マンツーマンレッスン\n＋\nPosturemake®リカバリー整体",
    heading: "まずはマンツーマンで、\n自分のからだと向き合う90分",
    items: [
      "マンツーマンでの個別対応",
      "Posturemake®リカバリー整体",
      "姿勢やからだの使い方を\n見直すきっかけづくり",
    ],
    points: [
      "マンツーマンで、ご自身のからだと向き合えます",
      "一人ひとりのからだの状態に合わせてアプローチします",
      "通常レッスンを検討する前に、個別に体験できます",
    ],
    image: { src: `${ASSET}/trial.jpg`, alt: "インストラクターがからだの動きを確認している様子" },
    /** 体験と入会後の形式の違い。期待値調整のため必ず体験の近くに置く。 */
    formatNote:
      "体験はマンツーマンで行います。ご入会後の通常レッスンは、少人数（最大4名）×スクール制のグループレッスンです。",
  },

  cta: "90分体験を申し込む",

  /** こんな方におすすめ（指示書 8-①）。 */
  recommend: {
    heading: "Masterpiece ReSTは、\nこんな方におすすめです",
    items: [
      "姿勢やからだの使い方を見直したい",
      "猫背・巻き肩・反り腰などが気になる",
      "自分のからだのクセを知りたい",
      "少人数で丁寧に指導を受けたい",
      "運動が苦手でも\nからだを動かす習慣をつくりたい",
      "一時的ではなく、\n継続してからだを整えていきたい",
    ],
  },

  /** スタジオの特徴（公式HPの記載から）。 */
  features: {
    heading: "Masterpiece ReSTの特徴",
    lead: "姿勢やからだの使い方を理解しながら、継続してからだを整えることを大切にしています。",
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
        planNote: PLAN_NOTE,
        image: { src: `${ASSET}/group-1.jpg`, alt: "少人数のグループレッスンの様子" },
      },
      {
        num: "03",
        title: "姿勢と足元をチェックして、\n自分のからだのクセを知る",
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
      { label: "アプローチ", value: "姿勢・からだの使い方を重視" },
      { label: "目指すこと", value: "継続してからだを整える\n習慣づくり" },
      { label: "指導形式", value: "一人ひとりの状態に\n目を向けた指導" },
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
        note: PLAN_NOTE,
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
        body: "Masterpiece ReSTは、体重を減らすことだけでなく、姿勢やからだの使い方を重視したい方におすすめです。",
      },
      {
        title: "大人数で楽しくからだを動かしたい方",
        body: "Masterpiece ReSTでは、少人数で一人ひとりに目が届くレッスンを大切にしています。",
      },
      {
        title: "とにかくリーズナブルな料金を重視したい方",
        body: "料金の安さだけでなく、指導内容やからだへのアプローチを重視する方におすすめです。",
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
    heading: "自分のからだに合った整え方を、\nまずは体験から。",
  },

  form: {
    heading: "90分体験のお申し込み",
    lead: "ご希望の日時を2つお選びください。スタジオから日程確定のご連絡をいたします。",
    submitLabel: "この内容で申し込む",
    disclaimer:
      "ご入力いただいた情報は、体験のご案内にのみ使用します。\n当スタジオは女性専用です。",
  },
};
