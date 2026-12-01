import config from "./config";
import { C, FONT, GOLD_GRAD } from "./theme";

/**
 * 予約CTA。ボルドー地にゴールドの二重罫で、高級コスメのホリデー用ボタンの質感にする。
 * 文言は「無料体験を予約する」で統一。遷移先は config.cta.url（公式の予約システム）。
 * 地色が深緑／ボルドーの面に置いても罫が見えるよう、外周に薄い金の縁を付けている。
 */
export default function CtaButton({
  marginTop = 0,
  note = true,
  noteColor = C.inkSoft,
  compact = false,
}: {
  marginTop?: number;
  /** ボタン下の「通常4,500円の体験レッスンが、初回0円」。 */
  note?: boolean;
  noteColor?: string;
  /** FVなど、他の要素を主役にしたい場所で使う小さめの寸法。注記も出さない。 */
  compact?: boolean;
}) {
  return (
    <div style={{ marginTop, textAlign: "center" }}>
      <a
        href={config.cta.url}
        target="_blank"
        rel="noopener noreferrer"
        className="xs-cta xs-shine"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
          minHeight: compact ? 50 : 62,
          padding: "0 22px",
          borderRadius: 999,
          background: `linear-gradient(180deg, #98343F 0%, ${C.bordeaux} 55%, #6E2230 100%) padding-box, ${GOLD_GRAD} border-box`,
          color: C.ivory,
          textDecoration: "none",
          fontFamily: FONT.gothic,
          fontSize: compact ? 15 : 17,
          fontWeight: 800,
          letterSpacing: "0.1em",
          border: "2px solid transparent",
          boxShadow: `0 0 0 3px rgba(197,164,109,0.22), inset 0 0 0 3px ${C.bordeaux}, inset 0 0 0 4px rgba(230,211,166,0.55), 0 10px 22px rgba(92,27,38,0.38), 0 0 26px rgba(197,164,109,0.25)`,
        }}
      >
        {config.cta.label}
        <span
          aria-hidden="true"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 24,
            height: 24,
            borderRadius: "50%",
            background: C.gold,
            color: C.bordeauxDeep,
            fontSize: 13,
            lineHeight: 1,
          }}
        >
          ›
        </span>
      </a>
      {note && !compact && (
        <p
          style={{
            margin: "11px 0 0",
            fontFamily: FONT.gothic,
            fontSize: 12.5,
            fontWeight: 500,
            letterSpacing: "0.04em",
            color: noteColor,
          }}
        >
          {config.cta.note}
        </p>
      )}
    </div>
  );
}
