import config from "./config";
import { Medal, RibbonTag, RuledLabel } from "./Heading";
import { C, CARD_GRAD, FONT } from "./theme";

/**
 * キャンペーン表示の共通部品（FV／回答完了画面／クロージングで使い回す）。
 * 金額は本番LP（ivy-fujisawa）と同じ「通常4,500円 → 初回0円」。
 * 入会特典は「体験後にご入会された方が対象」と必ず併記する（config.offer.note）。
 */

/** 通常4,500円 → 0円。 */
export function PriceRow({ size = 64 }: { size?: number }) {
  const o = config.offer;
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
      <div style={{ paddingBottom: size * 0.14, lineHeight: 1.3 }}>
        <div
          style={{
            fontFamily: FONT.gothic,
            fontSize: 11,
            fontWeight: 500,
            color: C.inkSoft,
          }}
        >
          通常
        </div>
        <div
          style={{
            fontFamily: FONT.gothic,
            fontSize: 14,
            fontWeight: 500,
            color: C.inkSoft,
            textDecoration: "line-through",
            textDecorationColor: C.red,
            whiteSpace: "nowrap",
          }}
        >
          {o.was.replace("通常", "")}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "baseline", lineHeight: 0.9, color: C.red }}>
        <span
          style={{
            fontFamily: FONT.serifEn,
            fontWeight: 700,
            fontSize: size,
          }}
        >
          {o.now}
        </span>
        <span
          style={{
            fontFamily: FONT.mincho,
            fontWeight: 700,
            fontSize: size * 0.34,
            marginLeft: 2,
          }}
        >
          {o.nowUnit}
        </span>
      </div>
    </div>
  );
}

/** 入会特典 1 / 2。 */
export function GiftPair() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
      {config.offer.gifts.map((g) => (
        <div
          key={g.no}
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            minHeight: 58,
            padding: "7px 6px 8px",
            textAlign: "center",
            background: C.white,
            border: `1px solid ${C.line}`,
            borderRadius: 4,
          }}
        >
          <div
            style={{
              fontFamily: FONT.mincho,
              fontWeight: 700,
              fontSize: 11,
              letterSpacing: "0.1em",
              color: C.red,
            }}
          >
            {g.no}
          </div>
          <div
            style={{
              marginTop: 2,
              fontFamily: FONT.gothic,
              fontWeight: 700,
              fontSize: 13,
              lineHeight: 1.4,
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

/**
 * キャンペーンのカード。生成りのカード＋金の二重罫、右上に期間のリボンタグ、
 * 左に金のメダル、右に「初回体験レッスン 通常4,500円 → 0円」。
 */
export function OfferCard({ gifts = true }: { gifts?: boolean }) {
  const o = config.offer;
  return (
    <div
      style={{
        position: "relative",
        padding: "24px 14px 14px",
        background: CARD_GRAD,
        border: `1px solid ${C.gold}`,
        borderRadius: 8,
        boxShadow: `inset 0 0 0 3px ${C.ivory}, inset 0 0 0 4px rgba(201,169,97,0.45), 0 6px 18px rgba(90,70,40,0.14)`,
      }}
    >
      <div style={{ position: "absolute", top: -12, right: -6 }}>
        <RibbonTag head={o.ribbon.head}>{o.ribbon.text}</RibbonTag>
      </div>

      <RuledLabel>{o.cardLabel}</RuledLabel>

      <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 10 }}>
        <Medal lines={o.medal} />
        <div style={{ minWidth: 0 }}>
          <p
            style={{
              margin: 0,
              fontFamily: FONT.mincho,
              fontWeight: 600,
              fontSize: 12.5,
              letterSpacing: "0.04em",
              color: C.inkSoft,
            }}
          >
            {o.sublabel}
          </p>
          <p
            style={{
              display: "inline-block",
              margin: "2px 0 0",
              paddingBottom: 2,
              fontFamily: FONT.mincho,
              fontWeight: 700,
              fontSize: 21,
              letterSpacing: "0.06em",
              color: C.ink,
              borderBottom: `1px solid ${C.gold}`,
            }}
          >
            {o.label}
          </p>
          <div style={{ marginTop: 6 }}>
            <PriceRow />
          </div>
        </div>
      </div>

      {gifts && (
        <>
          <p
            style={{
              margin: "12px 0 6px",
              textAlign: "center",
              fontFamily: FONT.mincho,
              fontWeight: 700,
              fontSize: 13,
              letterSpacing: "0.06em",
              color: C.goldText,
            }}
          >
            {o.giftLead}
          </p>
          <GiftPair />
        </>
      )}

      <p
        style={{
          margin: "8px 0 0",
          textAlign: "center",
          fontFamily: FONT.gothic,
          fontSize: 10.5,
          fontWeight: 500,
          lineHeight: 1.6,
          color: C.inkSoft,
          whiteSpace: "pre-line",
        }}
      >
        {o.cardNote}
      </p>
    </div>
  );
}

/** 回答完了画面の「キャンペーン概要」2×2。 */
export function InfoGrid() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
      {config.offer.info.map((it) => (
        <div
          key={it.k}
          style={{
            padding: "10px 8px 11px",
            textAlign: "center",
            background: C.skyPale,
            border: `1px solid ${C.skyLine}`,
            borderRadius: 4,
          }}
        >
          <div
            style={{
              fontFamily: FONT.mincho,
              fontWeight: 700,
              fontSize: 12,
              letterSpacing: "0.08em",
              color: C.skyText,
            }}
          >
            {it.k}
          </div>
          <div
            style={{
              marginTop: 4,
              fontFamily: FONT.gothic,
              fontWeight: 700,
              fontSize: 13,
              lineHeight: 1.5,
              color: C.ink,
              whiteSpace: "pre-line",
            }}
          >
            {it.v}
          </div>
        </div>
      ))}
    </div>
  );
}
