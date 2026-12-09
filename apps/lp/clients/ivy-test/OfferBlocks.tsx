import config from "./config";
import { Crystal, GiftBox } from "./Ornaments";
import { C, FONT } from "./theme";

/**
 * キャンペーン表示の共通部品（FV／回答完了画面／クロージングで使い回す）。
 * 金額は本番LP（ivy-fujisawa）と同じ「通常4,500円 → 初回0円」。
 * 0円は最大の要素として置く。
 */

/** 通常4,500円 → 0円。 */
export function PriceRow({
  tone = "light",
  size = 104,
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
        gap: 14,
      }}
    >
      <div style={{ textAlign: "center", flexShrink: 0 }}>
        <div
          style={{
            fontFamily: FONT.gothic,
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: "0.1em",
            color: dark ? C.goldLight : C.goldDeep,
          }}
        >
          通常
        </div>
        <div
          style={{
            fontFamily: FONT.mincho,
            fontSize: 17,
            fontWeight: 600,
            color: dark ? "rgba(255,255,255,0.78)" : C.inkSoft,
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
          fontFamily: FONT.script,
          fontSize: 26,
          color: dark ? C.gold : C.goldDeep,
          flexShrink: 0,
        }}
      >
        →
      </span>
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          lineHeight: 1,
          color: dark ? C.snow : C.blue,
          textShadow: dark
            ? "0 2px 18px rgba(197,164,109,0.35)"
            : "0 2px 0 rgba(197,164,109,0.35)",
        }}
      >
        <span
          style={{
            fontFamily: FONT.mincho,
            fontWeight: 700,
            fontSize: size,
            letterSpacing: "-0.02em",
          }}
        >
          {o.now}
        </span>
        <span
          style={{
            fontFamily: FONT.mincho,
            fontWeight: 700,
            fontSize: size * 0.3,
            marginLeft: 2,
            color: dark ? C.gold : C.goldDeep,
            textShadow: "none",
          }}
        >
          {o.nowUnit}
        </span>
      </div>
    </div>
  );
}

/** GIFT 01 / GIFT 02。深緑の面にゴールドの罫で、ギフトタグのように見せる。 */
export function GiftPair({ compact = false }: { compact?: boolean }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 10,
      }}
    >
      {config.offer.gifts.map((g) => (
        <div
          key={g.no}
          style={{
            position: "relative",
            padding: compact ? "9px 4px 10px" : "16px 4px 16px",
            textAlign: "center",
            background: `linear-gradient(180deg, ${C.navy} 0%, ${C.navyDeep} 100%)`,
            border: `1px solid ${C.gold}`,
            borderRadius: 6,
            boxShadow: `inset 0 0 0 3px ${C.navy}, inset 0 0 0 4px rgba(197,164,109,0.45)`,
          }}
        >
          {!compact && (
            <GiftBox size={40} style={{ margin: "0 auto 4px" }} />
          )}
          <div
            style={{
              fontFamily: FONT.script,
              fontStyle: "italic",
              fontWeight: 600,
              fontSize: compact ? 14 : 17,
              letterSpacing: "0.08em",
              color: C.gold,
            }}
          >
            {g.no}
          </div>
          <div
            style={{
              marginTop: compact ? 2 : 4,
              fontFamily: FONT.mincho,
              fontWeight: 700,
              fontSize: compact ? 13.5 : 14,
              lineHeight: 1.5,
              color: C.snow,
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

/** 「さらに、ご入会で…」の見出し（結晶の罫付き）。 */
export function GiftLead({ dark = false }: { dark?: boolean }) {
  const col = dark ? C.goldLight : C.goldDeep;
  return (
    <div style={{ textAlign: "center" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          color: col,
          marginBottom: 8,
        }}
        aria-hidden="true"
      >
        <span style={{ width: 28, height: 1, background: col, opacity: 0.6 }} />
        <Crystal size={14} strokeWidth={1.2} />
        <span style={{ width: 28, height: 1, background: col, opacity: 0.6 }} />
      </div>
      <p
        style={{
          margin: 0,
          fontFamily: FONT.mincho,
          fontWeight: 700,
          /* 15pxだと結果画面の枠内で「ト」1文字だけ折り返すため14px。 */
          fontSize: 14,
          lineHeight: 1.6,
          color: dark ? C.snow : C.navy,
        }}
      >
        {config.offer.giftLead}
      </p>
    </div>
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
        padding: compact ? "7px 8px 8px" : "11px 12px 12px",
        border: `1.5px solid ${dark ? C.gold : C.blue}`,
        borderRadius: 6,
        background: dark ? "rgba(197,164,109,0.12)" : "rgba(59,123,166,0.05)",
      }}
    >
      <p
        style={{
          margin: 0,
          fontFamily: FONT.mincho,
          fontWeight: 800,
          fontSize: compact ? 15 : 18,
          letterSpacing: "0.04em",
          color: dark ? C.goldLight : C.blue,
        }}
      >
        {r.lead}
      </p>
      <p
        style={{
          margin: compact ? "2px 0 0" : "3px 0 0",
          fontFamily: FONT.gothic,
          fontWeight: 700,
          fontSize: compact ? 12 : 13.5,
          letterSpacing: "0.02em",
          color: dark ? C.snow : C.ink,
        }}
      >
        {r.body}
      </p>
    </div>
  );
}
