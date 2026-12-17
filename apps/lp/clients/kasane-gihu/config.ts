/**
 * Pilates KASANE MEGAドン・キホーテUNY岐阜店 — Meta広告用LPのデータ。
 * 文言・画像・URLの変更はすべてこのファイルで行う。指示書の要点は brief.md、
 * 公開前の確認事項は CONFIRM.md。
 *
 * 書いてよい事実は brief.md の「事実情報」だけ。定員の人数、徒歩・車の所要時間、
 * 講師の資格、体験の通常価格は書かない（根拠が無い、または表記が揺れている）。
 */

const IMG = "/clients/kasane-gihu";

/** 公式の店舗ページから取得した岐阜店の体験予約（2026-12-16 に岐阜店の画面であることを確認）。 */
const HACOMONO_URL = "https://pilates-kasane.hacomono.jp/reserve/schedule/72/115";

export interface Photo {
  src: string;
  alt: string;
  /** 写真の縦横比（CSS aspect-ratio）。 */
  ratio: string;
}

const config = {
  slug: "kasane-gihu",

  meta: {
    title: "体験50分0円｜ピラティスKASANE MEGAドン・キホーテUNY岐阜店｜無料駐車場・手ぶらOK",
    description:
      "岐阜市加納のMEGAドン・キホーテUNY岐阜3Fにある少人数制マシンピラティス。無料駐車場、ウェア無料レンタルで手ぶらOK。初めての方向けの体験レッスン50分0円。",
    // metadataBase が無いため、相対パスだとブライダルのドメインに解決される。絶対URLで書く。
    ogpImage: `https://fitness-lp.commitad.com${IMG}/ogp.jpg`,
  },

  /**
   * 予約導線。全CTAがここだけを見る。
   * `defaultUtm` は広告のURLにUTMが無いときの初期値。LPのURLに付いたUTMがあれば
   * ReserveTracker がそちらで上書きする。utm_content={{ad.name}} はMeta広告マネージャの
   * 「URLパラメータ」に設定する（ここに書いても置換されず、文字のまま送られる）。
   */
  reserve: {
    url: HACOMONO_URL,
    defaultUtm: { utm_source: "meta", utm_medium: "paid_social", utm_campaign: "gifu_trial" },
    label: "空き状況を見て予約する",
    free: "無料",
  },

  /** 0円表記には必ず付ける（顧客法務の要請。文言は kasane-toyohashi と同じ顧客原稿）。 */
  trialTerm: "※体験0円は、初めて体験レッスンをご利用の方が対象です。",

  header: {
    brand: "ピラティスKASANE",
    place: "MEGAドン・キホーテUNY岐阜 3F",
    parking: "無料駐車場あり",
  },

  /** ヘッダー直下の帯。0円の注記（trialTerm・benefit.notes）はFVの予約ボタンの下に出す。 */
  offerBar: { text: "体験レッスン50分 0円", sub: "体験当日のご入会で 入会金・初月会費 0円" },

  fv: {
    badge: "MEGAドン・キホーテUNY岐阜 3F｜無料駐車場",
    /** 写真の下に2行。2行目に色を付ける。 */
    catch: ["いつもの毎日に、", "50分だけ自分の時間を"],
    offer: { who: "初めての方", label: "体験レッスン50分", kind: "少人数制マシンピラティス" },
    under: "手ぶらでOK。ウェアもソックスも無料でお貸しします",
    tags: ["少人数制", "手ぶらでOK", "無料駐車場"],
    /**
     * 約16秒・12カット・音声トラックなし。レッスン写真5カットと岐阜店の店内写真7カットで作った。
     * 1カット1枚をゆっくり動かす（2枚を重ねると二重写りに見える）。
     * 全員の頭・手先・足先が枠に収まる写真だけを使う。支給のリール動画は、撮影の時点で
     * つま先や頭が画面の端にかかっているので使わない（2026-12-16「見切れている」の指摘）。
     * `motion` は自動再生を止められた端末用の動く画像、`poster` は1コマ目。作り直すときは3つとも揃える。
     */
    video: `${IMG}/fv.mp4`,
    motion: `${IMG}/fv-motion.webp`,
    poster: `${IMG}/fv.webp`,
    alt: "リフォーマーで腰を持ち上げる参加者と、そばで支えるインストラクター",
  },

  /**
   * 入会特典。FVの0円の下、月会費・乗りかえ割と同じ「入会特典と料金」のまとまりと、最後の予約ブロックの3か所に出る。
   * 根拠（2026-12-16 確認）: 公式トップの12月バナー「もれなく全員 入会金・初月会費0円」と
   * その対象外の注記、公式FAQ「体験レッスン後その場でご入会いただいた方は入会金を無料」。
   * 在籍期間の注記は kasane-toyohashi と同じKASANEの固定表記。特典を変えたら注記も見直す。
   */
  benefit: {
    heading: "入会特典",
    ribbon: "Special Offer",
    condition: "体験当日のご入会で",
    items: [
      { label: "入会金", value: "0円" },
      { label: "初月会費", value: "0円" },
    ],
    notes: [
      "※体験・入会金・初月会費の0円は、\n過去にご入会いただいたことがある方は対象外です。",
      "※入会プランにより3ヶ月〜6ヶ月の在籍が必須です。",
    ],
  },

  /** MVの下の帯。店舗の基本情報（access.rows と同じ事実）を数字で見せる。 */
  stats: {
    heading: "買い物のついでに、通えます",
    items: [
      { label: "年中無休", value: "9:00〜21:00" },
      { label: "駐車場", value: "無料" },
    ],
    place: "MEGAドン・キホーテUNY岐阜 3F",
  },

  /** 悩みは「〜な方へ」と断定せず、本人の独り言として書く（Metaの個人属性ポリシー）。 */
  who: {
    heading: "運動、久しぶりの方へ",
    items: [
      { lead: "一日、座りっぱなし", body: "姿勢が気になるし、\n体も硬くなった気がする。" },
      { lead: "何か始めたいけれど", body: "大人数のレッスンだと、\nついていけるか不安。" },
      { lead: "前のピラティスは続かなかった", body: "人が多くて、\nあまり見てもらえなかった。" },
      { lead: "遠くまでは通えない", body: "名古屋や駅前より、仕事や家事の\n合間に寄れる場所がいい。" },
    ],
    closing: { pre: "そんな方に、", main: "少人数制のマシンピラティス" },
  },

  /** 体験レッスンの中身。 */
  trial: {
    heading: "50分の体験レッスンが",
    value: "0",
    unit: "円",
    photos: [
      { src: `${IMG}/who.webp`, alt: "ガラス越しに見える、リフォーマーで体を伸ばす女性とインストラクター", ratio: "168 / 200" },
      { src: `${IMG}/trial.webp`, alt: "リフォーマーに片足をかけて体を伸ばす参加者", ratio: "168 / 200" },
    ] as Photo[],
    items: [
      { icon: "reformer", lead: "少人数制のマシンピラティス", body: "初めての方向けの基本クラスを50分。" },
      { icon: "hanger", lead: "ウェアもソックスも無料", body: "手ぶらでお越しください。" },
      { icon: "car", lead: "駐車場も無料", body: "ドン・キホーテの駐車場を使えます。" },
    ],
  },

  /** 基本クラスの紹介。 */
  classes: {
    title: "はじめての方は、\n3つの基本クラスから",
    body: "マシンが動きを支えるので、\n運動が苦手な方も無理なく。",
    /** クラスの正式名は「Relax〜呼吸〜」「Core〜骨盤〜」「Stretch〜背骨〜」。 */
    items: [
      { name: "Relax", theme: "呼吸" },
      { name: "Core", theme: "骨盤" },
      { name: "Stretch", theme: "背骨" },
    ],
    minutes: "どのクラスも50分",
    img: { src: `${IMG}/classes.webp`, alt: "リフォーマーにあおむけになり、脚を動かす参加者たち", ratio: "346 / 252" } as Photo,
  },

  /** 選ばれる理由。3つ目は studio。 */
  reasons: {
    heading: "KASANE岐阜店が\n選ばれる3つの理由",
    parking: {
      title: "ドンキに停めて、\nそのまま3階へ",
      // 駐車場は屋外なので「店内に入れば」を外さないこと。
      body: "駐車場は無料です。\n店内に入れば、雨の日も寒い日も\n屋内で移動できます。",
      img: { src: `${IMG}/parking.webp`, alt: "MEGAドン・キホーテUNY岐阜店の建物と、その前の駐車場", ratio: "346 / 250" } as Photo,
    },
    lesson: {
      title: "少人数制だから、\n見てもらえる",
      body: "インストラクターが一人ひとりの\n動きを確認しながら進めます。",
      img: { src: `${IMG}/lesson.webp`, alt: "体を横に伸ばす参加者の腕に手を添えるインストラクター", ratio: "346 / 390" } as Photo,
    },
  },

  /** すべて岐阜店の店内写真。他店舗の写真は混ぜない。 */
  studio: {
    heading: "和モダンの、\n落ち着いた空間",
    body: "障子風の間仕切りに、木のマシン。\n受付では盆栽がお迎えします。",
    main: { src: `${IMG}/studio.webp`, alt: "障子風の間仕切りに沿ってリフォーマーが並ぶ岐阜店のスタジオ", ratio: "346 / 230" } as Photo,
    photos: [
      { label: "受付", img: { src: `${IMG}/reception.webp`, alt: "丸い看板が灯る、木のカウンターの受付", ratio: "110 / 130" } as Photo },
      { label: "盆栽", img: { src: `${IMG}/bonsai.webp`, alt: "白い壁の前に置かれた受付の盆栽", ratio: "110 / 130" } as Photo },
      { label: "キャデラック", img: { src: `${IMG}/cadillac.webp`, alt: "キャデラックとマットが置かれたスペース", ratio: "110 / 130" } as Photo },
    ],
  },

  facility: {
    heading: "仕事の前後にも\n寄れます",
    badge: "男女別ロッカー",
    body: "男女別のロッカーと、\nパウダースペースがあります。",
    img: { src: `${IMG}/powder.webp`, alt: "横長の鏡と木のカウンターがあるパウダースペース", ratio: "346 / 236" } as Photo,
  },

  free: {
    heading: "着替えもソックスも、\n持ってこなくて大丈夫",
    body: "無料でお貸しします。\nミネラルウォーターもあります。",
    items: ["トップス", "レギンス", "ソックス"],
    img: { src: `${IMG}/wear.webp`, alt: "棚にたたんで並ぶレンタルウェアと、かごに入ったソックス", ratio: "346 / 250" } as Photo,
  },

  flow: {
    heading: "体験の流れ",
    img: { src: `${IMG}/flow.webp`, alt: "しゃがんで参加者の動きを確認するインストラクター", ratio: "346 / 248" } as Photo,
    steps: [
      { title: "Webで予約", time: "", body: "空いている日時を選ぶだけです。" },
      { title: "来店", time: "20分前まで", body: "手ぶらでOKです。\nカウンセリングやマシン説明があるため、\n初回は通常より早めにお越しください。" },
      { title: "体験レッスン", time: "50分", body: "続けたいと思ったら、\nインストラクターにお声がけください。" },
    ],
  },

  /** 乗りかえ割。`note` の6か月の制限は、必ず特典と同じブロックに出す（外すの禁止）。 */
  switchOffer: {
    heading: "他のスタジオ・ジムから\n乗りかえる方へ",
    img: { src: `${IMG}/switch.webp`, alt: "リフォーマーに足をかけた参加者と、すぐそばで支えるインストラクター", ratio: "346 / 300" } as Photo,
    half: { period: "2か月目から3か月間", label: "月会費", value: "半額" },
    zero: { label: "入会金・初月会費", value: "0円" },
    note: "※入会月から6か月目の末日までは、\n退会・休会・プラン変更ができません。\n適用条件はスタッフにご確認ください。",
  },

  price: {
    heading: "月会費",
    tax: "税込",
    perLabel: "1回あたり",
    /** 表の下に大きく出す1回あたりの金額（plans の月8回と同じ値）。 */
    highlight: { label: "月8回プランなら", price: "3,025" },
    plans: [
      { times: "4", price: "15,400", per: "3,850" },
      { times: "6", price: "19,800", per: "3,300" },
      { times: "8", price: "24,200", per: "3,025" },
    ],
    note: "特典を利用しない場合、入会時は\n入会金と初月・翌月分の月会費が必要です。",
  },

  access: {
    heading: "MEGAドン・キホーテ\nUNY岐阜の3階です",
    name: "ピラティスKASANE\nMEGAドン・キホーテUNY岐阜店",
    img: { src: `${IMG}/entrance.webp`, alt: "3階にあるKASANE岐阜店の入口。木の外壁に看板が灯る", ratio: "346 / 236" } as Photo,
    tel: "058-216-3017",
    rows: [
      { label: "住所", value: "〒500-8462\n岐阜県岐阜市加納神明町6-1\nMEGAドン・キホーテ\nUNY岐阜店 3F" },
      { label: "営業時間", value: "9:00〜21:00（年中無休）" },
      { label: "電話", value: "tel" },
      { label: "駐車場", value: "無料（MEGAドン・キホーテ\nUNY岐阜店の駐車場）" },
      { label: "車", value: "岐南ICから西へ3km、\n茜部中島交差点を右折して\n北へ1.5km" },
      { label: "バス", value: "JR岐阜駅北口の岐阜バス\n5・6番乗場から、加納新本町経由\n「加納竜興町」下車" },
    ],
    parking: {
      heading: "駐車場からの行き方",
      body: "駐車場の「店内入口」から入り、\nエスカレーターで3階へ。右へ進み、\nドン・キホーテの店内を突き当りまで\n進んだ右側が入口です。",
    },
    /** 「駐車場の店内入口」ではなく正面入口からのルートの写真。見出しを取り違えないこと。 */
    route: {
      heading: "正面入口からの道順",
      steps: [
        { text: "正面入口から入ります", img: { src: `${IMG}/route-1.webp`, alt: "赤い格子扉が並ぶ正面入口", ratio: "4 / 3" } as Photo },
        { text: "エスカレーターで3階へ", img: { src: `${IMG}/route-2.webp`, alt: "入口を入った先にある上りエスカレーター", ratio: "4 / 3" } as Photo },
        { text: "フロアを進みます", img: { src: `${IMG}/route-3.webp`, alt: "売場の間をまっすぐ伸びる3階の通路", ratio: "4 / 3" } as Photo },
        { text: "KASANEの入口です", img: { src: `${IMG}/route-4.webp`, alt: "木の外壁に看板が灯るKASANEの入口", ratio: "4 / 3" } as Photo },
      ],
    },
    map: { label: "Googleマップで見る", url: "https://maps.app.goo.gl/pXDbS2fCf3e75WcbA" },
  },

  faq: {
    heading: "よくある質問",
    items: [
      { q: "運動経験がなくても大丈夫ですか？", a: "初めての方向けの基本クラスがあります。" },
      { q: "持ち物は？", a: "手ぶらでOKです。\nウェア上下とソックスを無料でお貸しします。" },
      { q: "男性も通えますか？", a: "はい。男女別のロッカールームがあります。" },
      { q: "駐車場はありますか？", a: "MEGAドン・キホーテUNY岐阜店の駐車場を\n無料でご利用いただけます。" },
      { q: "支払い方法は？", a: "クレジットカード・各種電子マネーです。\n現金はご利用いただけません。" },
    ],
  },

  final: {
    heading: "買い物のついでに、\n50分だけ来てみませんか",
    lead: "空いている日時を選ぶだけです。",
    offers: [
      { label: "50分体験", value: "0円" },
      { label: "入会金", value: "0円" },
      { label: "初月会費", value: "0円" },
    ],
    offersNote: "入会金・初月会費の0円は、体験当日のご入会で",
    under: "手ぶらでOK。駐車場は無料です",
    img: { src: `${IMG}/final.webp`, alt: "リフォーマーが奥まで並ぶ岐阜店のスタジオ", ratio: "346 / 220" } as Photo,
  },

  /** リンクと会社情報は修正指示（2026-12-16）で削除。店名だけを出す。 */
  footer: {
    name: "ピラティスKASANE\nMEGAドン・キホーテUNY岐阜店",
    /** FVの動画とレッスン写真は他店舗の撮影の可能性があるため、まとめて1か所に書く（指示書 §2・§10）。 */
    note: "※レッスン風景の写真・映像はイメージです。",
  },

  /** 画面下の固定CTA。注記を置けないので、条件つきの入会金・初月会費の0円は出さない。 */
  sticky: [
    { label: "初めての方の50分体験", value: "0円" },
    { label: "駐車場", value: "無料" },
  ],
};

export default config;
