import type { ClientStatus } from "@shared/index";

/**
 * Michelle PILATES（ミシェルピラティス）四條畷 — Meta広告用LP。
 *
 * 構成は swan-pilates-gamagori を踏襲（FV → 特典 → 悩み → … → 店舗 → FAQ → 最終CTA → 追従CTA）。
 * 訴求軸は「整体 × マシンピラティス」「国家資格者監修」「骨盤骨格の分析・矯正プレゼント」の3つ。
 *
 * 配色は公式HP（michelle-pilates.com）の実測値に合わせている。
 *   - ブランドグリーン #0F8B66 … 公式HPの見出し帯・装飾。白地 4.3:1 なので**小さい文字には使わない**。
 *     文字には深いグリーン #0A6B4F（白地 6.6:1）を使う。
 *   - ミント地 #E7F3EF … 公式HPのFV地色。
 *   - ラズベリー #C41E3A … 公式HPの「60分の体験レッスンを予約する！」ボタン。CTAはこの色。
 *   - ゴールドはキャンペーンのアクセントのみ（指示書で許可）。中間トーンなので文字は深い金 #8C6B2F。
 *
 * 予約導線は hacomono。**予約URLは `reserve.url` の1か所だけで持つ。**
 * 全CTA（追従フッター含む）がここを参照する。ページ内フォームは持たないため
 * `scripts/check-rules.ts` の FORM_EXEMPT に登録している。
 *
 * キャンペーン内容は `campaign` の1か所で全セクション（FV・特典・理由の後・流れの後・
 * 料金・最終CTA・追従CTA・FAQ）に反映される。`endsAt` を入れるとその時刻で自動的に外れ、
 * `afterCampaign` の文言に差し替わる（null の間は常に表示）。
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
    hero: Slot;
    /** 写真左上に重ねる帯。1行ずつ。 */
    tag: string;
    catchLeft: string;
    catchRight: string;
    /** メインキャッチ。"\n" で改行。 */
    catch: string;
    sub: string;
    duo: { label: string; img: Slot }[];
    features: string[];
  };

  campaign: {
    /** ISO 8601（JST）。この時刻を過ぎたら全箇所から外れる。null は無期限。 */
    endsAt: string | null;
    /** 期間の表示（無ければ出さない）。例: "12月限定" */
    periodLabel?: string;
    trial: { name: string; minutes: string; regular: string; price: string; taxNote: string };
    joinLabel: string;
    benefitsTitle: string;
    benefits: { label: string; title: string; regular?: string; now: string }[];
    present: { lead: string; title: string; suffix: string; note: string; img: Slot };
    payNote: string;
  };

  afterCampaign: { title: string; lead: string; ctaLabel: string; stickyNote: string };

  worry: { heading: string; photo: Slot; items: string[]; closing: string };

  concept: {
    heading: string;
    sides: { name: string; role: string; text: string; img: Slot }[];
    together: { title: string; text: string };
  };

  body: { heading: string; items: { num: string; title: string; img: Slot }[] };

  reasons: { heading: string; items: { num: string; title: string; text: string; img: Slot }[] };

  posture: { heading: string; lead: string; text: string; photo: Slot; items: { name: string; desc: string }[]; note: string };

  voices: {
    heading: string;
    source: string;
    items: { text: string; name: string }[];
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
    name: string;
    photos: Slot[];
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
  faq: { items: { q: string; a: string; campaignOnly?: boolean }[] };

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
    title: "Michelle PILATES 四條畷｜整体 × マシンピラティス｜国家資格者監修の姿勢改善特化型スタジオ",
    description:
      "JR四条畷駅徒歩4分。柔道整復師・鍼灸師が監修する、整体の知見を取り入れたマシンピラティス。最大5名の少人数制。60分体験レッスン980円、体験当日のご入会で入会金・事務手数料・初月月会費0円＋骨盤骨格の分析・矯正プレゼント（隣接のはなまる鍼灸整骨院にて提供）。",
    ogpImage: "https://fitness-lp.commitad.com/clients/michelle-pilates-shijonawate/ogp.jpg",
  },

  header: { area: "大阪・四條畷", access: "JR四条畷駅 徒歩4分" },

  fv: {
    /* 公式HPの写真。インストラクターが背中に手を添えて姿勢をサポート。 */
    hero: { placeholder: "FV メイン写真", src: `${ASSET}/hp-support.webp`, position: "58% 20%" },
    tag: "国家資格者監修の姿勢改善特化型スタジオ",
    catchLeft: "整体",
    catchRight: "マシンピラティス",
    catch: "整えるだけでなく、\n整った姿勢を維持できる身体へ。",
    sub: "骨盤・骨格・身体の使い方から見直す\n身体のプロが監修したマシンピラティス。",
    duo: [
      { label: "整体", img: { placeholder: "整体", src: `${ASSET}/seitai.webp`, position: "50% 40%", credit: HANAMARU } },
      { label: "姿勢分析", img: { placeholder: "姿勢分析", src: `${ASSET}/posture-analysis.webp`, position: "40% 40%" } },
      { label: "ピラティス", img: { placeholder: "レッスン", src: `${ASSET}/support-sit.webp`, position: "62% 50%" } },
    ],
    features: ["柔道整復師・鍼灸師が監修", "隣接の鍼灸整骨院と連携", "最大5名の少人数制"],
  },

  campaign: {
    /* 公式HPでは体験980円を「12月限定」と表記（2026-12-01確認）。期間が確定したらここに入れる。 */
    endsAt: null,
    trial: { name: "体験レッスン", minutes: "60分", regular: "5,500", price: "980", taxNote: "（税込）" },
    joinLabel: "体験当日のご入会限定！",
    benefitsTitle: "豪華3大特典",
    benefits: [
      { label: "特典 01", title: "入会金", regular: "11,000", now: "0円" },
      { label: "特典 02", title: "事務手数料", now: "0円" },
      { label: "特典 03", title: "初月月会費", now: "0円" },
    ],
    present: {
      lead: "ピラティスと組み合わせて身体を整える",
      title: "骨盤骨格の分析・\n骨盤骨格矯正",
      suffix: "をプレゼント！",
      note: "※ご提供は隣接の「はなまる鍼灸整骨院」となります。",
      img: { placeholder: "骨盤骨格矯正", src: `${ASSET}/seitai.webp`, position: "50% 45%", credit: HANAMARU },
    },
    payNote: "※体験料は当日スタジオでお支払いください（キャッシュレスのみ・現金不可）。",
  },

  afterCampaign: {
    title: "60分体験レッスン 受付中",
    lead: "姿勢分析つきの体験レッスンを受付中です。",
    ctaLabel: "体験レッスンを予約する",
    stickyNote: "姿勢分析つき 60分体験",
  },

  worry: {
    heading: "こんな身体のお悩み、\nありませんか？",
    photo: { placeholder: "お悩み", src: `${ASSET}/counseling.webp`, position: "40% 40%" },
    items: [
      "猫背・巻き肩・反り腰が気になる",
      "肩や腰に負担を感じる",
      "整体やマッサージに定期的に通っている",
      "骨盤の傾きや身体の左右差が気になる",
      "O脚・X脚が気になる",
      "年齢とともに身体が硬くなってきた",
      "自分に合った運動方法がわからない",
    ],
    closing: "姿勢や身体の使い方から見直す\n新しい身体づくりを始めませんか？",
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
        text: "インナーマッスルや姿勢を支える筋肉を鍛え、身体の使い方を身につける。",
        img: { placeholder: "マシンピラティス", src: `${ASSET}/lesson-arms.webp`, position: "55% 45%" },
      },
    ],
    together: {
      title: "整体 × マシンピラティス",
      text: "身体を整えることと、整った姿勢を維持するための身体づくり。両方の視点からアプローチできることが、Michelle PILATESの特徴です。",
    },
  },

  body: {
    heading: "骨盤・姿勢から見直す\nしなやかに動ける身体へ。",
    items: [
      { num: "01", title: "猫背・巻き肩・反り腰\nなどの姿勢改善", img: { placeholder: "姿勢", src: `${ASSET}/posture-sit.webp`, position: "68% 40%" } },
      { num: "02", title: "骨盤や身体の\nバランスを整える", img: { placeholder: "バランス", src: `${ASSET}/lesson-twist.webp`, position: "45% 50%" } },
      { num: "03", title: "肩や腰に負担の\nかかりにくい身体づくり", img: { placeholder: "肩・腰", src: `${ASSET}/lesson-lying.webp`, position: "60% 55%" } },
      { num: "04", title: "柔軟でしなやかな\n身体づくり", img: { placeholder: "柔軟性", src: `${ASSET}/hp-stretch.webp`, position: "40% 50%" } },
    ],
  },

  reasons: {
    heading: "Michelle PILATESが\n選ばれる5つの理由",
    items: [
      {
        num: "01",
        title: "国家資格者が監修",
        text: "柔道整復師・鍼灸師の専門的な知識を取り入れたピラティスプログラム。",
        img: { placeholder: "国家資格者", src: `${ASSET}/seitai-check.webp`, position: "50% 30%", credit: HANAMARU },
      },
      {
        num: "02",
        title: "鍼灸整骨院との連携",
        text: "隣接する「はなまる鍼灸整骨院」と連携。整体とピラティスの両方の視点から身体づくりをサポートします。",
        img: { placeholder: "整骨院", src: `${ASSET}/seitai-counsel.webp`, position: "50% 45%", credit: HANAMARU },
      },
      {
        num: "03",
        title: "独自の姿勢分析",
        text: "現在の姿勢や身体の状態を把握し、一人ひとりの身体づくりにつなげます。",
        img: { placeholder: "姿勢分析", src: `${ASSET}/feedback2.webp`, position: "40% 50%" },
      },
      {
        num: "04",
        title: "最大5名の少人数制",
        text: "一人ひとりの姿勢や動きに配慮した、丁寧なレッスン。",
        img: { placeholder: "少人数制", src: `${ASSET}/lesson-wide.webp`, position: "50% 50%" },
      },
      {
        num: "05",
        title: "初心者でも始めやすい",
        text: "専用マシンが身体の動きをサポートするため、運動が苦手な方や身体が硬い方でも始めやすい。",
        img: { placeholder: "初心者", src: `${ASSET}/support-sit.webp`, position: "62% 45%" },
      },
    ],
  },

  posture: {
    heading: "まずは、自分の身体を\n知ることから。",
    lead: "柔道整復師監修のオリジナル姿勢分析",
    text: "体験レッスンでは、カウンセリングと姿勢分析で今の身体の状態を確認します。",
    photo: { placeholder: "姿勢分析", src: `${ASSET}/posture-analysis.webp`, position: "40% 40%" },
    items: [
      { name: "骨盤の傾き", desc: "前後・左右の傾き" },
      { name: "背骨のバランス", desc: "猫背・反り腰の傾向" },
      { name: "肩の位置", desc: "巻き肩・肩の高さ" },
      { name: "身体の左右差", desc: "重心のかたより" },
      { name: "脚のライン", desc: "股関節〜膝〜足首" },
    ],
    note: "※項目は一例です。お身体の状態やお悩みに合わせて確認します。",
  },

  voices: {
    heading: "お客様の声",
    source: "Googleの口コミより（原文のまま掲載）",
    items: [
      { text: "一回で姿勢が変わった気がします。丁寧に指導してくださったのでわかりやすかったです。", name: "O.Nさま" },
      { text: "大人数のピラティスへ通っていましたが、なかなか分かりづらく、こちらへ体験に来ました。少人数なのでしっかり見ていただき、お腹の力抜けているのも見逃されず、しっかりレッスンできました。", name: "K.Nさま" },
      { text: "一回でも肩が楽になった感じがすごくありました。少人数なので、一人一人丁寧に指導されてました。", name: "K.Jさま" },
      { text: "丁寧な指導で身体が少しずつ変わっているのを実感できて楽しく通っています！", name: "Yさま" },
      { text: "ピラティス歴3ヶ月の初心者です。思いきって始めてみて良かったです。頑張って続けます。", name: "Wさま" },
    ],
    note: "※感じ方には個人差があります。",
  },

  flow: {
    heading: "体験レッスンの流れ",
    steps: [
      { num: "01", title: "WEBから体験予約", text: "24時間いつでも予約OK。ご希望の日時をお選びください。", img: { placeholder: "予約", src: `${ASSET}/logo-wall.webp`, position: "50% 35%" } },
      { num: "02", title: "ご来店", text: "JR四条畷駅から徒歩4分。開始5分前までにお越しください。", img: { placeholder: "外観", src: `${ASSET}/exterior.webp`, position: "50% 45%" } },
      { num: "03", title: "カウンセリング", text: "お身体のお悩みや目標、運動経験を伺います。", img: { placeholder: "カウンセリング", src: `${ASSET}/counseling.webp`, position: "35% 40%" } },
      { num: "04", title: "姿勢分析", text: "骨盤や背骨のバランスなど、今の身体の状態を確認します。", img: { placeholder: "姿勢分析", src: `${ASSET}/posture-analysis.webp`, position: "40% 40%" } },
      { num: "05", title: "マシンピラティス体験", text: "身体の状態に合わせて、少人数でマシンピラティスを体験。", img: { placeholder: "レッスン", src: `${ASSET}/lesson-twist.webp`, position: "50% 50%" } },
      { num: "06", title: "フィードバック", text: "今の身体の状態とこれからの身体づくりをご説明します。", img: { placeholder: "フィードバック", src: `${ASSET}/feedback.webp`, position: "60% 40%" } },
    ],
    note: "体験レッスン：約60分",
    distinction:
      "骨盤骨格の分析・骨盤骨格矯正は、体験レッスンの内容には含まれません。体験当日にご入会いただいた方への特典として、隣接の「はなまる鍼灸整骨院」でご提供します。",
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
    name: "Michelle PILATES 四條畷",
    photos: [
      { placeholder: "外観", src: `${ASSET}/exterior.webp`, position: "50% 50%" },
      { placeholder: "店内", src: `${ASSET}/interior.webp`, position: "50% 55%" },
    ],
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
    heading: "これからは、\n自分で身体を整える習慣を。",
    lead: "国家資格者監修\n整体の知見を取り入れたマシンピラティス",
    photo: { placeholder: "クロージング", src: `${ASSET}/posture-sit.webp`, position: "66% 40%" },
  },

  reserve: {
    /*
       予約URL（全CTA共通）。変更するときはここだけ差し替える。
       顧客から受領した hacomono の体験予約ウィジェット（2026-12-01）。
    */
    url: "https://michelle.hacomono.jp/widgets/2?isShowProgramName=true&studioId=1",
    label: "980円で体験レッスンを予約する",
    note: "WEBで24時間予約OK（約3分）／無理な勧誘は一切ございません",
  },

  sticky: {
    note: "60分体験 980円",
    buttonText: "体験レッスンを予約する",
    showAfter: 640,
  },
};

export default config;
