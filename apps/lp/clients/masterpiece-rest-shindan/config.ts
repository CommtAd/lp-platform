import type { ClientStatus } from "@shared/index";
import { formFields } from "../masterpiece-rest/config";

/**
 * Masterpiece ReST — アンケート型LP（YES／NO診断・ABテストのB）。
 *
 * 診断以外の訴求・店舗情報・フォーム項目は `masterpiece-rest/config.ts` の `content` と共有している
 * （ABテストで差を出すのは診断の有無だけにするため）。部品は `masterpiece-rest/parts.tsx`。
 * 画像も `public/clients/masterpiece-rest/` を共有する。
 *
 * 導線: 診断開始 → 質問に回答 → 診断結果 → サービス説明 → 体験予約（指示書 10）。
 * 結果は3種類（A/B/C）で、どの回答でも「おすすめ」にはしない（指示書 5-B・7）。
 */

export type QuestionId = "q1" | "q2" | "q3" | "q4";
export type ResultId = "A" | "B" | "C";
export type Next = QuestionId | ResultId;

export interface Question {
  id: QuestionId;
  /** 画面に出す番号。Q4 は2問目・3問目のどちらにもなるので、表示番号は回答数から決める。 */
  text: string;
  yes: Next;
  no: Next;
}

/** 指示書 6-② の分岐そのまま。どの経路でも最大3問で結果に着く。 */
export const questions: Record<QuestionId, Question> = {
  q1: { id: "q1", text: "姿勢や身体の使い方を見直したいと思っていますか？", yes: "q2", no: "q4" },
  q2: { id: "q2", text: "大人数よりも、少人数で丁寧に指導を受けたいですか？", yes: "q3", no: "q4" },
  q3: {
    id: "q3",
    text: "一時的な変化だけでなく、継続して身体を整える習慣を身につけたいですか？",
    yes: "A",
    no: "B",
  },
  q4: {
    id: "q4",
    text: "ダイエットの結果・料金の安さ・大人数での楽しさを最優先にしていますか？",
    yes: "C",
    no: "B",
  },
};

export const MAX_QUESTIONS = 3;

export interface Result {
  id: ResultId;
  label: string;
  heading: string;
  body: string[];
  cta: { label: string; href: string };
  /** 結果Aだけ、特徴を先に見たい人のための控えめな導線を添える。 */
  sub?: { label: string; href: string };
}

/** 指示書 7 の診断結果。CTAの遷移先は page.tsx のセクションID。 */
export const results: Record<ResultId, Result> = {
  A: {
    id: "A",
    label: "Masterpiece ReSTがおすすめの方",
    heading: "あなたには、身体の使い方を大切にするピラティスが合っているかもしれません",
    body: [
      "姿勢や身体の使い方を見直し、少人数で丁寧に身体を整えていきたい方には、Masterpiece ReSTのレッスンスタイルがおすすめです。",
    ],
    cta: { label: "90分体験を申し込む", href: "#form" },
    sub: { label: "先にMasterpiece ReSTの特徴を見る", href: "#features" },
  },
  B: {
    id: "B",
    label: "目的に合わせて検討したい方",
    heading: "あなたが目指す身体の変化に合わせて、運動方法を選びましょう",
    body: [
      "運動の目的によって、自分に合ったレッスンは異なります。",
      "Masterpiece ReSTでは、姿勢や身体の使い方を大切にしながら、少人数で継続的に身体を整えることを重視しています。",
    ],
    cta: { label: "Masterpiece ReSTの特徴を見る", href: "#features" },
  },
  C: {
    id: "C",
    label: "別のスタイルが合う可能性がある方",
    heading: "目的によっては、別のレッスンスタイルが合うかもしれません",
    body: [
      "短期間のダイエットや料金の安さ、大人数での楽しさを最優先にする場合は、別のスタイルが合う可能性もあります。",
      "Masterpiece ReSTでは、姿勢や身体の使い方を理解しながら、継続的に身体を整えることを大切にしています。",
    ],
    cta: { label: "Masterpiece ReSTの考え方を見る", href: "#choice" },
  },
};

const config = {
  slug: "masterpiece-rest-shindan",
  status: "draft" as ClientStatus,
  meta: {
    title: "あなたに合ったスタジオ診断｜Masterpiece ReST（名古屋駅）",
    description:
      "その身体の悩み、どんな方法で整えますか？YES／NOで答えるだけのスタジオ診断（無料）。名古屋駅徒歩1分、女性専用・少人数×スクール制のピラティススタジオ Masterpiece ReST。90分体験 1,000円（税込）。",
    ogpImage: "/clients/masterpiece-rest/fv.jpg",
  },
  fv: {
    title: "その身体の悩み、\nどんな方法で整えますか？",
    sub: "姿勢や身体の使い方を見直したい方へ。\nあなたに合った身体の整え方をチェック。",
    image: { src: "/clients/masterpiece-rest/group-3.jpg", alt: "インストラクターと一緒にリフォーマーで身体を動かす様子" },
    diagnosisTitle: "YES／NOでわかる！\nあなたに合ったスタジオ診断",
    button: "無料で相性をチェックする",
    freeNote: "※無料なのは診断です。90分体験の料金は1,000円（税込）です。",
  },
  form: { fields: formFields },
};

export default config;
