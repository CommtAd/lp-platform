import config from "./config";
import { C, FONT } from "./theme";

/**
 * キャンペーン表示の共通部品（FV／回答完了画面／クロージングで使い回す）。
 * 金額は本番LP（ivy-fujisawa）と同じ「通常4,500円 → 初回0円」。
 * 0円は最大の要素として置く。飾りは付けず、文字の大小と余白で見せる。
 */

/** 通常4,500円 → 0円。 */
export function PriceRow({
  tone = "light",
  size = 88,
}: {
  tone?: "light" | "dark";
  size?: number;
}) {
  const dark = tone === "dark";
  const o = config.offer;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
      }}
    >
      <div style={{ textAlign: "center", flexShrink: 0 }}>
        <div
          style={{
            fontFamily: FONT.gothic,
            fontSize: 12,
            fontWeight: 500,
            letterSpacing: "0.1em",
            color: dark ? "rgba(255,255,255,0.85)" : C.inkSoft,
          }}
        >
          通常
        </div>
        <div
          style={{
            fontFamily: FONT.gothic,
            fontSize: 16,
            fontWeight: 500,
            color: dark ? "rgba(255,255,255,0.85)" : C.inkSoft,
            textDecoration: "line-through",
            textDecorationThickness: "1px",
            whiteSpace: "nowrap",
          }}
        >
          {o.was.replace("通常", "")}
        </div>
      </div>
      <span
        aria-hidden="true"
        style={{
          display: "block",
          width: 9,
          height: 9,
          borderTop: `1.5px solid ${dark ? C.white : C.inkSoft}`,
          borderRight: `1.5px solid ${dark ? C.white : C.inkSoft}`,
          transform: "rotate(45deg)",
          flexShrink: 0,
        }}
      />
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          lineHeight: 1,
          color: dark ? C.white : C.blue,
        }}
      >
        <span
          style={{
            fontFamily: FONT.serifEn,
            fontWeight: 600,
            fontSize: size,
            letterSpacing: "-0.02em",
          }}
        >
          {o.now}
        </span>
        <span
          style={{
            fontFamily: FONT.gothic,
            fontWeight: 700,
            fontSize: size * 0.26,
            marginLeft: 4,
          }}
        >
          {o.nowUnit}
        </span>
      </div>
    </div>
  );
}

/** 入会特典 1 / 2。白い面に細い罫だけ。 */
export function GiftPair({ compact = false }: { compact?: boolean }) {
  // 白いカードなので、地が深緑でもそのまま使える。
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 8,
      }}
    >
      {config.offer.gifts.map((g) => (
        <div
          key={g.no}
          style={{
            padding: compact ? "10px 6px 11px" : "14px 6px 15px",
            textAlign: "center",
            background: C.white,
            border: `1px solid ${C.line}`,
            borderRadius: 6,
          }}
        >
          <div
            style={{
              fontFamily: FONT.gothic,
              fontWeight: 700,
              fontSize: 11.5,
              letterSpacing: "0.12em",
              color: C.holly,
            }}
          >
            {g.no}
          </div>
          <div
            style={{
              marginTop: 3,
              fontFamily: FONT.gothic,
              fontWeight: 700,
              fontSize: compact ? 14 : 15,
              lineHeight: 1.5,
              color: C.ink,
              whiteSpace: "pre-line",
            }}
          >
            {g.text}
          </div>
        </div>
      ))}
    </div>
  );
}

/** 「さらに、ご入会で…」の小見出し。 */
export function GiftLead({ dark = false }: { dark?: boolean }) {
  return (
    <p
      style={{
        margin: 0,
        textAlign: "center",
        fontFamily: FONT.gothic,
        fontWeight: 700,
        fontSize: 14,
        lineHeight: 1.6,
        letterSpacing: "0.04em",
        color: dark ? C.white : C.ink,
      }}
    >
      {config.offer.giftLead}
    </p>
  );
}

/**
 * 期間限定の条件表示。「予約日が期限内なら、来店日が期間外でも適用」を一目で伝える。
 * 締切の日付はここ（config.offer.reserveBy）だけで管理する。
 */
export function ReserveBy({
  compact = false,
  tone = "light",
}: {
  compact?: boolean;
  tone?: "light" | "dark";
}) {
  const r = config.offer.reserveBy;
  const dark = tone === "dark";
  return (
    <div
      style={{
        textAlign: "center",
        padding: compact ? "9px 8px 10px" : "12px 12px 13px",
        borderRadius: 6,
        background: dark ? "rgba(255,255,255,0.14)" : C.mist,
      }}
    >
      <p
        style={{
          margin: 0,
          fontFamily: FONT.gothic,
          fontWeight: 700,
          fontSize: compact ? 15 : 16.5,
          letterSpacing: "0.04em",
          color: dark ? C.white : C.blue,
        }}
      >
        {r.lead}
      </p>
      <p
        style={{
          margin: "2px 0 0",
          fontFamily: FONT.gothic,
          fontWeight: 500,
          fontSize: compact ? 12 : 13,
          letterSpacing: "0.02em",
          color: dark ? C.white : C.ink,
        }}
      >
        {r.body}
      </p>
    </div>
  );
}
