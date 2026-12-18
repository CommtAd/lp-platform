import type { ReactNode } from "react";

/**
 * お悩みセクションの線画（指示書 ③「写真やシンプルなイラストを活用」）。
 * 同じ線幅・同じ人体比率で6種類。ブラウンの線で人体、テラコッタで「気になる場所」だけを示す。
 * 顔・表情・装飾は描かない（イラストが主張しすぎないように）。
 */

export type WorryIllustName = "nekoze" | "sorigoshi" | "burden" | "asymmetry" | "stiff" | "inactive";

interface Props {
  name: WorryIllustName;
  size?: number;
  line: string;
  accent: string;
  guide: string;
}

export default function WorryIllust({ name, size = 92, line, accent, guide }: Props) {
  const body = { fill: "none", stroke: line, strokeWidth: 2.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const mark = { fill: "none", stroke: accent, strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const spot = { fill: accent, fillOpacity: 0.28, stroke: "none" };
  const floor = <path d="M22 93H78" stroke={guide} strokeWidth={1.5} strokeLinecap="round" />;

  let g: ReactNode = null;
  switch (name) {
    /* 横から。頭が前に出て、背中が丸い。 */
    case "nekoze":
      g = (
        <>
          <path d="M50 6V93" stroke={guide} strokeWidth={1.2} strokeDasharray="3 3" />
          {floor}
          <circle cx={39} cy={20} r={7} {...body} />
          <path d="M44 27C56 31 59 44 53 57" {...body} />
          <path d="M47 31L42 44L41 56" {...body} />
          <path d="M53 57L54 74L52 91L45 92" {...body} />
          <path d="M56 29C64 35 64 45 59 53" {...mark} />
        </>
      );
      break;
    /* 横から。腰が前に反り、骨盤が前に傾く。 */
    case "sorigoshi":
      g = (
        <>
          <path d="M50 6V93" stroke={guide} strokeWidth={1.2} strokeDasharray="3 3" />
          {floor}
          <circle cx={50} cy={18} r={7} {...body} />
          <path d="M50 25C52 33 50 39 47 45C44 51 47 55 54 58" {...body} />
          <path d="M50 30L53 43L54 53" {...body} />
          <path d="M53 58L51 75L51 91L44 92" {...body} />
          <path d="M45 53L61 63" {...mark} />
          <path d="M42 41C38 48 40 54 45 57" {...mark} />
        </>
      );
      break;
    /* 後ろから。肩と腰に負担。 */
    case "burden":
      g = (
        <>
          {floor}
          <circle cx={39} cy={31} r={6.5} {...spot} />
          <circle cx={61} cy={31} r={6.5} {...spot} />
          <circle cx={50} cy={51} r={8} {...spot} />
          <circle cx={50} cy={16} r={7} {...body} />
          <path d="M50 23V28" {...body} />
          <path d="M36 30H64L61 57H39Z" {...body} />
          <path d="M36 30L32 46L31 60M64 30L68 46L69 60" {...body} />
          <path d="M44 57L43 91M56 57L57 91" {...body} />
        </>
      );
      break;
    /* 前から。肩と骨盤の高さが左右で違う。 */
    case "asymmetry":
      g = (
        <>
          {floor}
          <path d="M24 28.5L76 33.5" {...mark} strokeWidth={1.8} strokeDasharray="4 3" />
          <path d="M28 57.5L72 52.5" {...mark} strokeWidth={1.8} strokeDasharray="4 3" />
          <circle cx={50} cy={16} r={7} {...body} />
          <path d="M50 23V30" {...body} />
          <path d="M36 29.5L64 32.5L60 53L40 57Z" {...body} />
          <path d="M36 29.5L33 58M64 32.5L67 61" {...body} />
          <path d="M43 56.5L43 91M57 54L57 91" {...body} />
        </>
      );
      break;
    /* 前屈して、手が床に届かない。 */
    case "stiff":
      g = (
        <>
          {floor}
          <path d="M64 47L64 70L64 91L57 92" {...body} />
          <path d="M64 47C58 39 46 41 41 51" {...body} />
          <circle cx={38} cy={58} r={6.5} {...body} />
          <path d="M44 50L42 63L41 73" {...body} />
          <path d="M41 78V89" {...mark} strokeWidth={2.2} />
          <path d="M38 80.5L41 77.5L44 80.5M38 86.5L41 89.5L44 86.5" {...mark} strokeWidth={2} />
        </>
      );
      break;
    /* 椅子に座りっぱなしで、背中が丸い。 */
    case "inactive":
      g = (
        <>
          {floor}
          <path d="M48 62H73M73 62V36M51 62V92M71 62V92" stroke={guide} strokeWidth={2.4} strokeLinecap="round" />
          <circle cx={48} cy={29} r={7} {...body} />
          <path d="M53 35C63 40 66 50 62 60" {...body} />
          <path d="M62 60L44 62L44 90L38 91" {...body} />
          <path d="M56 38L50 49L44 54" {...body} />
          <rect x={37} y={48} width={6} height={10} rx={1} transform="rotate(-18 40 53)" {...mark} strokeWidth={2.2} />
        </>
      );
      break;
  }

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      {g}
    </svg>
  );
}
