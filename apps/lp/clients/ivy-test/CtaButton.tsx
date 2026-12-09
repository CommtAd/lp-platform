import config from "./config";
import { C, FONT, RED_GRAD } from "./theme";

/**
 * 予約CTA。深紅の角丸ボタン＋内側の細い金罫。
 * 文言は config.cta.label で統一。遷移先は config.cta.url（公式の予約システム）。
 */
export default function CtaButton({
  marginTop = 0,
  note = true,
}: {
  marginTop?: number;
  /** ボタン下の「通常4,500円の体験レッスンが、初回0円」。 */
  note?: boolean;
}) {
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
          minHeight: 60,
          padding: "0 48px",
          borderRadius: 999,
          background: RED_GRAD,
          boxShadow: `inset 0 0 0 3px ${C.redDeep}, inset 0 0 0 4px rgba(217,190,122,0.75), 0 4px 12px rgba(138,15,35,0.28)`,
          color: C.white,
          textDecoration: "none",
          fontFamily: FONT.mincho,
          fontSize: 17,
          fontWeight: 700,
          letterSpacing: "0.08em",
        }}
      >
        {config.cta.label}
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 16,
            top: "50%",
            width: 24,
            height: 24,
            marginTop: -12,
            borderRadius: "50%",
            background: C.white,
          }}
        >
          <span
            style={{
              position: "absolute",
              left: 7,
              top: 8,
              width: 7,
              height: 7,
              borderTop: `2px solid ${C.red}`,
              borderRight: `2px solid ${C.red}`,
              transform: "rotate(45deg)",
            }}
          />
        </span>
      </a>
      {note && (
        <p
          style={{
            margin: "10px 0 0",
            fontFamily: FONT.gothic,
            fontSize: 12.5,
            fontWeight: 500,
            letterSpacing: "0.04em",
            color: C.inkSoft,
          }}
        >
          {config.cta.note}
        </p>
      )}
    </div>
  );
}
