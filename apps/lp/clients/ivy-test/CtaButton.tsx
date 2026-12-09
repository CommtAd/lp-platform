import config from "./config";
import { C, FONT } from "./theme";

/**
 * 予約CTA。公式サイトと同じ、ブルーのフラットな角丸ボタン。
 * 金縁・発光・光が走る演出は付けない。
 * 文言は「無料体験を予約する」で統一。遷移先は config.cta.url（公式の予約システム）。
 */
export default function CtaButton({
  marginTop = 0,
  note = true,
  noteColor = C.inkSoft,
  compact = false,
  onDark = false,
}: {
  marginTop?: number;
  /** ボタン下の「通常4,500円の体験レッスンが、初回0円」。 */
  note?: boolean;
  noteColor?: string;
  /** FVなど、他の要素を主役にしたい場所で使う小さめの寸法。注記も出さない。 */
  compact?: boolean;
  /** 深緑のキャンペーン枠の中に置くとき。白いボタンにする。 */
  onDark?: boolean;
}) {
  const fg = onDark ? C.pine : C.white;
  return (
    <div style={{ marginTop, textAlign: "center" }}>
      <a
        href={config.cta.url}
        target="_blank"
        rel="noopener noreferrer"
        className="xs-cta"
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: compact ? 52 : 58,
          padding: "0 40px",
          borderRadius: 999,
          background: onDark ? C.white : C.blue,
          color: fg,
          textDecoration: "none",
          fontFamily: FONT.gothic,
          fontSize: compact ? 15.5 : 16.5,
          fontWeight: 700,
          letterSpacing: "0.08em",
        }}
      >
        {config.cta.label}
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 22,
            top: "50%",
            width: 8,
            height: 8,
            marginTop: -4,
            borderTop: `1.5px solid ${fg}`,
            borderRight: `1.5px solid ${fg}`,
            transform: "rotate(45deg)",
          }}
        />
      </a>
      {note && !compact && (
        <p
          style={{
            margin: "10px 0 0",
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
