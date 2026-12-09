import LPShell from "@/components/LPShell";
import LPCanvas from "@/components/LPCanvas";
import ImageSlot from "@/components/ImageSlot";
import config from "./config";
import CtaButton from "./CtaButton";
import { GiftPair, PriceRow, ReserveBy } from "./OfferBlocks";
import {
  Bow,
  Crystal,
  Divider,
  FrameCorners,
  Garland,
  Lights,
  SnowField,
  Sparkles,
} from "./Ornaments";
import Reveal from "./Reveal";
import Survey from "./Survey";
import { CSS } from "./styles";
import { C, FONT, GOLD_GRAD } from "./theme";

/**
 * STUDIO IVY 藤沢店 — 2026 CHRISTMAS CAMPAIGN（アンケートLP）。
 *
 * コンセプトは「大人の女性に贈る、上質なクリスマス」。子供向けのポップな
 * クリスマスではなく、高級コスメブランドのホリデーキャンペーンの質感で組む。
 * 配色は公式サイトのブランド（ロゴのブルー × 白〜淡いピンクベージュ × グレー）に
 * 寄せた「雪のクリスマス」。ゴールド・雪・リボン・ガーランドでクリスマス感を残す。
 * 「STUDIO IVY」の表記は文字組みせず、顧客支給のロゴ画像（config.logo）を使う。
 *
 *   配色: theme.ts（ブルー #3B7BA6 / シャンパンゴールド #C5A46D / スノー #FCFAF8 / ブラッシュ #F4EDE8）
 *   構成: FV（キャンペーン＋入会特典）→ アンケート3問 → 回答完了（ギフト開封）
 *         → STUDIO IVYのポイント → クロージング → 店舗情報
 *   CTA : FV・回答完了・クロージングの3箇所。いずれも公式と同じ予約ページへ。
 *
 * 守っていること:
 *   - 幅390pxの1枚のキャンバス（`<LPCanvas>`）。中で vw / vh は使わない（CLAUDE.md §16-17）。
 *   - 料金・特典条件・店舗情報・予約URLは本番LPと同一（config.ts 冒頭）。
 *   - 期限・残席・カウントダウンは置かない（未確認のため）。
 *   - 特典（入会金無料・ソックス）は「体験後にご入会された方が対象」と必ず併記。
 */

const c = config;

/* ── FV ─────────────────────────────────────────────────────── */

function Hero() {
  const h = c.hero;
  return (
    <header
      style={{
        position: "relative",
        background: `radial-gradient(120% 60% at 50% 0%, #5C9FCB 0%, ${C.blue} 42%, ${C.blueDeep} 100%)`,
        color: C.snow,
        overflow: "hidden",
      }}
    >
      {/* 上部帯 */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          padding: "10px 12px",
          textAlign: "center",
          fontFamily: FONT.gothic,
          fontSize: 12.5,
          fontWeight: 700,
          letterSpacing: "0.14em",
          color: C.goldLight,
          background: C.blueDeep,
          borderBottom: `1px solid ${C.gold}`,
          boxShadow: `inset 0 -3px 0 ${C.blueDeep}, inset 0 -4px 0 rgba(197,164,109,0.4)`,
        }}
      >
        {c.topBand}
      </div>

      <SnowField count={15} fall={620} seed={3} tone="light" />

      {/* 額縁（細いゴールドの罫と四隅の飾り） */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 9,
          zIndex: 3,
          pointerEvents: "none",
          border: "1px solid rgba(230,211,166,0.5)",
          borderRadius: 2,
        }}
      />
      <div
        aria-hidden="true"
        style={{ position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none" }}
      >
        <FrameCorners inset={9} size={16} />
      </div>

      {/* ガーランド（上部に渡す） */}
      <div
        aria-hidden="true"
        style={{ position: "absolute", top: 40, left: 0, zIndex: 3, pointerEvents: "none" }}
      >
        <Garland />
      </div>

      <Sparkles
        items={[
          { x: 70, y: 150, size: 16, delay: 0.4 },
          { x: 318, y: 138, size: 20, delay: 1.6 },
          { x: 36, y: 262, size: 12, delay: 2.4 },
          { x: 352, y: 292, size: 14, delay: 0.9 },
          { x: 200, y: 112, size: 12, delay: 3.1 },
          { x: 120, y: 400, size: 18, delay: 1.2 },
          { x: 290, y: 430, size: 14, delay: 2.8 },
        ]}
      />

      {/* コピー */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          padding: "70px 24px 0",
          textAlign: "center",
        }}
      >
        <p
          className="xs-foil"
          style={{
            margin: 0,
            fontFamily: FONT.script,
            fontStyle: "italic",
            fontWeight: 600,
            fontSize: 36,
            lineHeight: 1.15,
            letterSpacing: "0.02em",
          }}
        >
          {h.script}
        </p>
        <div style={{ margin: "12px auto 0", maxWidth: 230 }}>
          <Divider color={C.gold} />
        </div>
        <h1
          style={{
            margin: "18px 0 0",
            fontFamily: FONT.mincho,
            fontWeight: 700,
            fontSize: 25,
            lineHeight: 1.6,
            letterSpacing: "0.03em",
            textShadow: "0 2px 14px rgba(18,44,66,0.45)",
          }}
        >
          {h.copy.map((line, i) => (
            <span key={i} style={{ display: "block" }}>
              {line.split("プレゼント").map((part, j, arr) => (
                <span key={j}>
                  {part}
                  {j < arr.length - 1 && (
                    <span className="xs-foil">プレゼント</span>
                  )}
                </span>
              ))}
            </span>
          ))}
        </h1>
        <p
          style={{
            margin: "14px 0 0",
            fontFamily: FONT.gothic,
            fontSize: 14.5,
            fontWeight: 700,
            letterSpacing: "0.08em",
            color: C.snow,
          }}
        >
          {h.sub}
        </p>
        <p
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            margin: "10px 0 0",
            padding: "5px 16px",
            border: `1px solid ${C.gold}`,
            borderRadius: 999,
            fontFamily: FONT.gothic,
            fontSize: 13.5,
            fontWeight: 700,
            letterSpacing: "0.08em",
            color: C.goldLight,
            background: "rgba(22,58,86,0.35)",
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: 7,
              height: 7,
              borderRadius: "50% 50% 50% 0",
              transform: "rotate(-45deg)",
              background: C.gold,
            }}
          />
          {h.access}
        </p>
      </div>

      {/* 写真：実際のレッスン風景。上下をボルドーとアイボリーへ溶かす */}
      <div style={{ position: "relative", marginTop: 18, zIndex: 2 }}>
        <ImageSlot
          src={h.photo.src}
          alt={h.photo.alt}
          placeholder="レッスン風景"
          objectPosition={h.photo.position}
          style={{ width: "100%", height: 214 }}
        />
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(180deg, rgba(39,90,125,0.42) 0%, rgba(39,90,125,0) 14%, rgba(39,90,125,0) 62%, rgba(22,58,86,0.78) 100%)`,
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            height: 1,
            background: C.gold,
            opacity: 0.7,
          }}
        />
        <Lights
          items={[
            { x: 28, y: 36, size: 34, delay: 0 },
            { x: 300, y: 70, size: 44, delay: 1.4 },
            { x: 330, y: 186, size: 26, delay: 2.6 },
            { x: 150, y: 14, size: 22, delay: 3.4 },
            { x: 62, y: 190, size: 30, delay: 0.8 },
          ]}
        />
      </div>

      {/* キャンペーンカード（写真に重ねる）。
          アンケートを主役にするため、カードは小さく・低くしてある。 */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          margin: "-40px 16px 0",
          padding: "26px 14px 14px",
          background: `linear-gradient(${C.snow}, ${C.snow}) padding-box, ${GOLD_GRAD} border-box`,
          border: "2.5px solid transparent",
          borderRadius: 8,
          color: C.ink,
          boxShadow: `0 0 0 3px ${C.blue}, 0 0 0 4px rgba(197,164,109,0.6), 0 14px 28px rgba(16,40,60,0.4), 0 0 34px rgba(230,211,166,0.18)`,
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: -21,
            left: "50%",
            marginLeft: -30,
            filter: "drop-shadow(0 3px 5px rgba(22,58,86,0.4))",
          }}
        >
          <Bow width={60} />
        </div>

        <p
          style={{
            margin: "0 0 6px",
            textAlign: "center",
            fontFamily: FONT.mincho,
            fontWeight: 700,
            fontSize: 15,
            color: C.ink,
          }}
        >
          {c.offer.label}
        </p>
        <PriceRow size={60} />

        <div style={{ margin: "10px 0 8px" }}>
          <ReserveBy compact />
        </div>
        <p
          style={{
            margin: "12px 0 8px",
            textAlign: "center",
            fontFamily: FONT.mincho,
            fontWeight: 700,
            fontSize: 13,
            color: C.navy,
          }}
        >
          {c.offer.giftLead}
        </p>
        <GiftPair compact />
        <p
          style={{
            margin: "8px 0 0",
            textAlign: "center",
            fontFamily: FONT.gothic,
            fontSize: 11.5,
            fontWeight: 500,
            color: C.inkSoft,
          }}
        >
          {c.offer.note}
        </p>

        <CtaButton marginTop={12} compact />
      </div>

      {/* アンケートへの誘導（FVの主役） */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          padding: "22px 16px 28px",
          textAlign: "center",
        }}
      >
        <p
          style={{
            margin: "0 0 10px",
            fontFamily: FONT.script,
            fontStyle: "italic",
            fontWeight: 500,
            fontSize: 17,
            letterSpacing: "0.1em",
            color: C.goldLight,
          }}
        >
          簡単30秒・全3問
        </p>
        <a
          href="#survey"
          className="xs-cta xs-shine"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            minHeight: 64,
            padding: "0 18px",
            borderRadius: 999,
            background: GOLD_GRAD,
            color: C.blueDeep,
            textDecoration: "none",
            fontFamily: FONT.gothic,
            fontSize: 16.5,
            fontWeight: 800,
            letterSpacing: "0.06em",
            boxShadow: "0 0 0 3px rgba(197,164,109,0.3), 0 10px 22px rgba(16,40,60,0.45)",
          }}
        >
          理想の身体を、30秒でチェック
          <span aria-hidden="true" style={{ fontSize: 18, lineHeight: 1 }}>
            ↓
          </span>
        </a>
      </div>
    </header>
  );
}

/* ── ロゴ（顧客支給の画像） ───────────────────────────────── */

function Logo({ width }: { width: number }) {
  const l = c.logo;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={l.src}
      alt={l.alt}
      width={width}
      height={Math.round((width * l.height) / l.width)}
      style={{ display: "block", margin: "0 auto", width, height: "auto" }}
    />
  );
}

/* ── STUDIO IVY のポイント ────────────────────────────────── */

function Points() {
  const p = c.points;
  return (
    <section
      style={{
        position: "relative",
        background: C.snow,
        padding: "56px 22px 52px",
      }}
    >
      <Reveal>
        <Logo width={168} />
        <h2
          style={{
            margin: "14px 0 0",
            textAlign: "center",
            fontFamily: FONT.mincho,
            fontWeight: 700,
            fontSize: 25,
            lineHeight: 1.6,
            color: C.blue,
            whiteSpace: "pre-line",
          }}
        >
          {p.heading}
        </h2>
        <div style={{ margin: "14px auto 0", maxWidth: 200 }}>
          <Divider color={C.goldDeep} />
        </div>
      </Reveal>

      {/* 写真2枚を少しずらして並べる */}
      <Reveal style={{ marginTop: 26 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
          <div
            style={{
              flex: "1 1 52%",
              padding: 5,
              border: `1px solid ${C.gold}`,
              background: "#FFFFFF",
            }}
          >
            <ImageSlot
              src={p.studioPhoto.src}
              alt={p.studioPhoto.alt}
              objectPosition={p.studioPhoto.position}
              style={{ width: "100%", aspectRatio: "3 / 4" }}
            />
          </div>
          <div
            style={{
              flex: "1 1 48%",
              marginTop: 34,
              padding: 5,
              border: `1px solid ${C.gold}`,
              background: "#FFFFFF",
            }}
          >
            <ImageSlot
              src={p.guidePhoto.src}
              alt={p.guidePhoto.alt}
              objectPosition={p.guidePhoto.position}
              style={{ width: "100%", aspectRatio: "3 / 4" }}
            />
          </div>
        </div>
      </Reveal>

      <ol style={{ listStyle: "none", margin: "34px 0 0", padding: 0 }}>
        {p.items.map((it, i) => (
          <li key={it.num}>
            <Reveal delay={i * 0.08}>
              <div
                style={{
                  display: "flex",
                  gap: 16,
                  padding: "18px 0",
                  borderTop: `1px solid #E4D6B4`,
                  borderBottom:
                    i === p.items.length - 1 ? `1px solid #E4D6B4` : "none",
                }}
              >
                <span
                  style={{
                    flexShrink: 0,
                    width: 44,
                    fontFamily: FONT.script,
                    fontStyle: "italic",
                    fontWeight: 600,
                    fontSize: 34,
                    lineHeight: 1,
                    color: C.gold,
                  }}
                >
                  {it.num}
                </span>
                <div>
                  <h3
                    style={{
                      margin: 0,
                      fontFamily: FONT.mincho,
                      fontWeight: 700,
                      fontSize: 18.5,
                      color: C.navy,
                    }}
                  >
                    {it.title}
                  </h3>
                  <p
                    style={{
                      margin: "6px 0 0",
                      fontFamily: FONT.gothic,
                      fontSize: 14,
                      fontWeight: 500,
                      lineHeight: 1.8,
                      color: C.ink,
                    }}
                  >
                    {it.body}
                  </p>
                </div>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ── クロージング ─────────────────────────────────────────── */

function Closing() {
  const k = c.closing;
  return (
    <section
      style={{
        position: "relative",
        overflow: "hidden",
        background: `radial-gradient(120% 80% at 50% 0%, #5C9FCB 0%, ${C.blue} 48%, ${C.blueDeep} 100%)`,
        color: C.snow,
        padding: "58px 22px 50px",
        textAlign: "center",
      }}
    >
      <SnowField count={11} fall={560} seed={44} tone="gold" />
      <Sparkles
        items={[
          { x: 36, y: 90, size: 16, delay: 0.5 },
          { x: 330, y: 70, size: 20, delay: 1.9 },
          { x: 348, y: 360, size: 12, delay: 2.7 },
          { x: 24, y: 420, size: 14, delay: 1.3 },
        ]}
      />
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          background: GOLD_GRAD,
        }}
      />
      <div style={{ position: "relative", zIndex: 2 }}>
        <Reveal>
          <div aria-hidden="true" style={{ display: "flex", justifyContent: "center" }}>
            <Bow width={78} />
          </div>
          <p
            className="xs-foil"
            style={{
              margin: "14px 0 0",
              fontFamily: FONT.script,
              fontStyle: "italic",
              fontWeight: 600,
              fontSize: 27,
              letterSpacing: "0.06em",
            }}
          >
            {k.kicker}
          </p>
          <h2
            style={{
              margin: "10px 0 0",
              fontFamily: FONT.mincho,
              fontWeight: 700,
              fontSize: 25,
              lineHeight: 1.65,
              letterSpacing: "0.03em",
            }}
          >
            {k.heading.map((line, i) => (
              <span key={i} style={{ display: "block" }}>
                {line}
              </span>
            ))}
          </h2>
          <p
            style={{
              margin: "14px 0 0",
              fontFamily: FONT.gothic,
              fontSize: 14.5,
              fontWeight: 500,
              lineHeight: 1.9,
              color: "rgba(255,255,255,0.92)",
              whiteSpace: "pre-line",
            }}
          >
            {k.body}
          </p>
        </Reveal>

        <Reveal delay={0.1} style={{ marginTop: 26 }}>
          <div
            style={{
              padding: "22px 14px 20px",
              border: `1px solid ${C.gold}`,
              borderRadius: 8,
              background: "rgba(22,58,86,0.4)",
              boxShadow: `inset 0 0 0 3px ${C.blueDeep}, inset 0 0 0 4px rgba(197,164,109,0.4)`,
            }}
          >
            <p
              style={{
                margin: "0 0 10px",
                fontFamily: FONT.mincho,
                fontWeight: 700,
                fontSize: 17,
              }}
            >
              {c.offer.label}
            </p>
            <PriceRow tone="dark" size={92} />
            <Divider color={C.gold} style={{ margin: "16px 6px 12px" }} />
            <p
              style={{
                margin: 0,
                fontFamily: FONT.mincho,
                fontWeight: 700,
                fontSize: 14.5,
                lineHeight: 1.7,
                color: C.goldLight,
              }}
            >
              ご入会で、入会金無料＆
              <br />
              ピラティスソックスプレゼント
            </p>
            <p
              style={{
                margin: "6px 0 0",
                fontFamily: FONT.gothic,
                fontSize: 12,
                color: "rgba(255,255,255,0.8)",
              }}
            >
              {c.offer.note}
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.1} style={{ marginTop: 18 }}>
          <ReserveBy tone="dark" />
        </Reveal>

        <Reveal delay={0.15} style={{ marginTop: 22 }}>
          <CtaButton noteColor="rgba(255,255,255,0.85)" />
        </Reveal>
      </div>
    </section>
  );
}

/* ── 店舗情報 ─────────────────────────────────────────────── */

function Store() {
  const s = c.store;
  return (
    <section style={{ background: C.snow, padding: "54px 22px 36px" }}>
      <Reveal>
        <p
          className="xs-foil-deep"
          style={{
            margin: 0,
            textAlign: "center",
            fontFamily: FONT.script,
            fontStyle: "italic",
            fontWeight: 600,
            fontSize: 21,
            letterSpacing: "0.16em",
          }}
        >
          {s.kicker}
        </p>
        <h2
          style={{
            margin: "6px 0 0",
            textAlign: "center",
            fontFamily: FONT.mincho,
            fontWeight: 700,
            fontSize: 24,
            color: C.blue,
          }}
        >
          {s.heading}
        </h2>

        <div
          style={{
            marginTop: 22,
            padding: 5,
            border: `1px solid ${C.gold}`,
            background: "#FFFFFF",
          }}
        >
          <ImageSlot
            src={s.exterior.src}
            alt={s.exterior.alt}
            style={{ width: "100%", aspectRatio: "16 / 9" }}
          />
        </div>

        <dl style={{ margin: "22px 0 0", padding: 0 }}>
          {s.rows.map((row) => (
            <div
              key={row.k}
              style={{
                display: "flex",
                gap: 14,
                padding: "13px 0",
                borderTop: "1px solid #E4D6B4",
              }}
            >
              <dt
                style={{
                  flexShrink: 0,
                  width: 74,
                  fontFamily: FONT.gothic,
                  fontSize: 13,
                  fontWeight: 700,
                  color: C.goldDeep,
                }}
              >
                {row.k}
              </dt>
              <dd
                style={{
                  margin: 0,
                  fontFamily: FONT.gothic,
                  fontSize: 14.5,
                  fontWeight: 500,
                  lineHeight: 1.75,
                  color: C.ink,
                  whiteSpace: "pre-line",
                }}
              >
                {row.v}
              </dd>
            </div>
          ))}
          <div style={{ borderTop: "1px solid #E4D6B4" }} />
        </dl>

        <p
          style={{
            margin: "6px 0 16px",
            fontFamily: FONT.gothic,
            fontSize: 12.5,
            lineHeight: 1.8,
            color: C.inkSoft,
          }}
        >
          {s.note}
        </p>

        <div
          style={{
            border: `1px solid ${C.gold}`,
            padding: 4,
            background: "#FFFFFF",
          }}
        >
          <iframe
            title="STUDIO IVY 藤沢店の地図"
            src={s.mapEmbedSrc}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            style={{ display: "block", width: "100%", height: 210, border: 0 }}
          />
        </div>
        <a
          href={s.mapHref}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "block",
            marginTop: 12,
            textAlign: "center",
            fontFamily: FONT.gothic,
            fontSize: 14,
            fontWeight: 700,
            color: C.blue,
            textUnderlineOffset: 4,
          }}
        >
          {s.mapLinkLabel}
        </a>
      </Reveal>
    </section>
  );
}

/* ── フッター ─────────────────────────────────────────────── */

function Footer() {
  return (
    <footer
      style={{
        background: C.blush,
        borderTop: `1px solid ${C.gold}`,
        color: C.inkSoft,
        padding: "32px 22px 34px",
        textAlign: "center",
      }}
    >
      <div style={{ color: C.gold, display: "flex", justifyContent: "center" }}>
        <Crystal size={18} strokeWidth={1.2} />
      </div>
      <div style={{ marginTop: 12 }}>
        <Logo width={150} />
      </div>
      <p
        style={{
          margin: "8px 0 18px",
          fontFamily: FONT.gothic,
          fontSize: 12,
          letterSpacing: "0.2em",
          color: C.ink,
        }}
      >
        {c.footer.sub}
      </p>
      <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {c.terms.map((t) => (
          <li
            key={t}
            style={{
              fontFamily: FONT.gothic,
              fontSize: 11.5,
              lineHeight: 1.85,
              textAlign: "left",
            }}
          >
            {t}
          </li>
        ))}
      </ul>
      <p
        style={{
          margin: "16px 0 0",
          fontFamily: FONT.gothic,
          fontSize: 11,
        }}
      >
        © STUDIO IVY
      </p>
    </footer>
  );
}

/* ── ページ ───────────────────────────────────────────────── */

export default function Page() {
  return (
    <LPShell
      clientSlug={c.slug}
      fallback={{ name: "STUDIO IVY 藤沢店（クリスマス）", status: c.status }}
    >
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      {/* キャンバスの外側。地色を画面いっぱいに敷くためのビューポート高さは、
          キャンバス外なので拡大縮小の影響を受けない唯一の例外（CLAUDE.md §17）。 */}
      <div className="xs-root" style={{ background: "#E9F0F5", minHeight: "100vh" }}>
        <LPCanvas background={C.snow} boxShadow="0 0 40px rgba(22,58,86,0.18)">
          <Hero />
          <Survey />
          <Points />
          <Closing />
          <Store />
          <Footer />
        </LPCanvas>
      </div>
    </LPShell>
  );
}
