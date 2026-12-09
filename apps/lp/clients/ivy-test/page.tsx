import LPShell from "@/components/LPShell";
import LPCanvas from "@/components/LPCanvas";
import ImageSlot from "@/components/ImageSlot";
import config from "./config";
import CtaButton from "./CtaButton";
import { GiftStripe, Holly, Kicker, SectionTitle } from "./Heading";
import { GiftLead, GiftPair, PriceRow, ReserveBy } from "./OfferBlocks";
import Reveal from "./Reveal";
import Survey from "./Survey";
import { CSS } from "./styles";
import { C, FONT } from "./theme";

/**
 * STUDIO IVY 藤沢店 — 2026 CHRISTMAS CAMPAIGN（アンケートLP）。
 *
 * トーンは公式サイト（https://www.pilates-ivy.jp/studio/fujisawa）に揃える。
 * 白地・グレーの本文・ロゴのブルー・細い罫・広めの余白。写真で見せる。
 * 顧客から「トーンと装飾でAI生成感が強い」との指摘を受け、
 * ガーランド・オーナメント・リボン・きらめき・雪・金箔アニメ・多重の金縁・
 * 筆記体の英字見出し・ギフト開封演出はすべて撤去した。**足し戻さないこと。**
 * クリスマスはキャンペーン名と特典の言葉、深緑×柊の赤の面、
 * リボン柄の細い帯（GiftStripe）、フラットな柊のイラストで伝える（すべて静止・フラット）。
 * 「STUDIO IVY」の表記は文字組みせず、顧客支給のロゴ画像（config.logo）を使う。
 *
 *   配色: theme.ts（ブルー #3B7BA6 / 淡いピンクベージュ #F7F1EE / 淡いブルー #EEF4F8 / グレー）
 *   構成: ヘッダー → FV（キャンペーン＋入会特典）→ アンケート3問 → 回答完了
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

/* ── ロゴ（顧客支給の画像） ───────────────────────────────── */

function Logo({ width, center = true }: { width: number; center?: boolean }) {
  const l = c.logo;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={l.src}
      alt={l.alt}
      width={width}
      height={Math.round((width * l.height) / l.width)}
      style={{
        display: "block",
        margin: center ? "0 auto" : 0,
        width,
        height: "auto",
      }}
    />
  );
}

/* ── FV ─────────────────────────────────────────────────────── */

function Hero() {
  const h = c.hero;
  return (
    <header style={{ background: C.white }}>
      {/* 上部帯 */}
      <p
        style={{
          margin: 0,
          padding: "8px 12px",
          textAlign: "center",
          fontFamily: FONT.gothic,
          fontSize: 12,
          fontWeight: 500,
          letterSpacing: "0.12em",
          color: C.white,
          background: C.pine,
        }}
      >
        {c.topBand}
      </p>
      <GiftStripe />

      {/* ロゴ */}
      <div style={{ padding: "14px 20px 12px" }}>
        <Logo width={104} center={false} />
      </div>

      {/* 写真。左下にキャンペーンのラベルを1枚だけ重ねる */}
      <div style={{ position: "relative" }}>
        <ImageSlot
          src={h.photo.src}
          alt={h.photo.alt}
          placeholder="レッスン風景"
          objectPosition={h.photo.position}
          style={{ width: "100%", height: 250 }}
        />
        <p
          style={{
            position: "absolute",
            left: 0,
            bottom: 16,
            margin: 0,
            padding: "7px 14px 7px 16px",
            background: C.holly,
            color: C.white,
            fontFamily: FONT.serifEn,
            fontWeight: 600,
            fontSize: 15,
            letterSpacing: "0.14em",
            lineHeight: 1.2,
          }}
        >
          {h.photoTag}
        </p>
      </div>

      {/* コピー */}
      <div style={{ padding: "28px 24px 0" }}>
        <Kicker align="left" xmas>
          {h.kicker}
        </Kicker>
        <h1
          style={{
            margin: "12px 0 0",
            fontFamily: FONT.mincho,
            fontWeight: 600,
            fontSize: 22,
            lineHeight: 1.65,
            letterSpacing: "0.05em",
            color: C.ink,
          }}
        >
          {h.copy.map((line, i) => (
            <span
              key={i}
              style={{
                display: "block",
                // 「クリスマスキャンペーン中に。」の行だけ柊の赤に
                color: i === h.copy.length - 1 ? C.holly : undefined,
              }}
            >
              {line}
            </span>
          ))}
        </h1>
        <p
          style={{
            margin: "12px 0 0",
            fontFamily: FONT.gothic,
            fontSize: 14,
            fontWeight: 500,
            lineHeight: 1.8,
            letterSpacing: "0.04em",
            color: C.inkSoft,
            whiteSpace: "pre-line",
          }}
        >
          {h.sub}
        </p>
      </div>

      {/* キャンペーン。深緑のフラットな面をクリスマスカードに見立てる（装飾は柊1つだけ） */}
      <div
        style={{
          margin: "24px 16px 0",
          padding: "22px 16px 20px",
          background: C.pine,
          borderRadius: 10,
          color: C.white,
        }}
      >
        <Holly size={40} onDark style={{ margin: "0 auto 8px" }} />
        <p
          style={{
            margin: "0 0 8px",
            textAlign: "center",
            fontFamily: FONT.mincho,
            fontWeight: 600,
            fontSize: 16,
            letterSpacing: "0.06em",
            color: C.white,
          }}
        >
          {c.offer.label}
        </p>
        <PriceRow size={72} tone="dark" />

        <div style={{ marginTop: 16 }}>
          <ReserveBy compact tone="dark" />
        </div>

        <div style={{ marginTop: 18 }}>
          <GiftLead dark />
        </div>
        <div style={{ marginTop: 8 }}>
          <GiftPair compact />
        </div>
        <p
          style={{
            margin: "8px 0 0",
            textAlign: "center",
            fontFamily: FONT.gothic,
            fontSize: 11.5,
            fontWeight: 500,
            color: "rgba(255,255,255,0.88)",
          }}
        >
          {c.offer.note}
        </p>

        <CtaButton marginTop={16} compact onDark />
      </div>

      {/* アンケートへの誘導（FVの主役） */}
      <div style={{ padding: "26px 16px 36px", textAlign: "center" }}>
        <p
          style={{
            margin: "0 0 10px",
            fontFamily: FONT.gothic,
            fontSize: 13,
            fontWeight: 500,
            letterSpacing: "0.06em",
            color: C.inkSoft,
          }}
        >
          {c.survey.badge}
        </p>
        <a
          href="#survey"
          className="xs-cta"
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: 58,
            padding: "0 40px",
            borderRadius: 999,
            border: `1.5px solid ${C.blue}`,
            background: C.white,
            color: C.blue,
            textDecoration: "none",
            fontFamily: FONT.gothic,
            fontSize: 16,
            fontWeight: 700,
            letterSpacing: "0.06em",
          }}
        >
          {c.survey.cta}
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              right: 22,
              top: "50%",
              width: 8,
              height: 8,
              marginTop: -6,
              borderRight: `1.5px solid ${C.blue}`,
              borderBottom: `1.5px solid ${C.blue}`,
              transform: "rotate(45deg)",
            }}
          />
        </a>
      </div>
    </header>
  );
}

/* ── STUDIO IVY のポイント ────────────────────────────────── */

function Points() {
  const p = c.points;
  return (
    <section style={{ background: C.white, padding: "56px 22px 52px" }}>
      <Reveal>
        <Logo width={150} />
        <h2
          style={{
            margin: "16px 0 0",
            textAlign: "center",
            fontFamily: FONT.mincho,
            fontWeight: 600,
            fontSize: 22,
            lineHeight: 1.6,
            letterSpacing: "0.06em",
            color: C.ink,
            whiteSpace: "pre-line",
          }}
        >
          {p.heading}
        </h2>
      </Reveal>

      {/* 写真2枚を少しずらして並べる */}
      <Reveal style={{ marginTop: 28 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
          <ImageSlot
            src={p.studioPhoto.src}
            alt={p.studioPhoto.alt}
            objectPosition={p.studioPhoto.position}
            style={{
              flex: "1 1 52%",
              aspectRatio: "3 / 4",
              borderRadius: 8,
              overflow: "hidden",
            }}
          />
          <ImageSlot
            src={p.guidePhoto.src}
            alt={p.guidePhoto.alt}
            objectPosition={p.guidePhoto.position}
            style={{
              flex: "1 1 48%",
              marginTop: 32,
              aspectRatio: "3 / 4",
              borderRadius: 8,
              overflow: "hidden",
            }}
          />
        </div>
      </Reveal>

      <ol style={{ listStyle: "none", margin: "32px 0 0", padding: 0 }}>
        {p.items.map((it, i) => (
          <li key={it.num}>
            <Reveal delay={i * 0.06}>
              <div
                style={{
                  display: "flex",
                  gap: 16,
                  padding: "18px 0",
                  borderTop: `1px solid ${C.line}`,
                  borderBottom:
                    i === p.items.length - 1 ? `1px solid ${C.line}` : "none",
                }}
              >
                <span
                  style={{
                    flexShrink: 0,
                    width: 38,
                    fontFamily: FONT.serifEn,
                    fontWeight: 500,
                    fontSize: 30,
                    lineHeight: 1,
                    color: C.blueBrand,
                  }}
                >
                  {it.num}
                </span>
                <div>
                  <h3
                    style={{
                      margin: 0,
                      fontFamily: FONT.gothic,
                      fontWeight: 700,
                      fontSize: 16.5,
                      letterSpacing: "0.04em",
                      color: C.ink,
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
                      color: C.inkSoft,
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
    <section style={{ background: C.pine }}>
      <GiftStripe />
      <div style={{ padding: "52px 20px 52px" }}>
      <Reveal>
        <Holly size={52} onDark style={{ margin: "0 auto 14px" }} />
        <SectionTitle kicker={k.kicker} xmas onDark>
          {k.heading.join("\n")}
        </SectionTitle>
        <p
          style={{
            margin: "14px 0 0",
            textAlign: "center",
            fontFamily: FONT.gothic,
            fontSize: 14,
            fontWeight: 500,
            lineHeight: 1.9,
            color: "rgba(255,255,255,0.88)",
            whiteSpace: "pre-line",
          }}
        >
          {k.body}
        </p>
      </Reveal>

      <Reveal delay={0.08} style={{ marginTop: 26 }}>
        <div
          style={{
            padding: "24px 16px 22px",
            borderRadius: 10,
            background: C.white,
          }}
        >
          <p
            style={{
              margin: "0 0 8px",
              textAlign: "center",
              fontFamily: FONT.mincho,
              fontWeight: 600,
              fontSize: 17,
              letterSpacing: "0.06em",
              color: C.ink,
            }}
          >
            {c.offer.label}
          </p>
          <PriceRow size={84} />

          <div style={{ marginTop: 18 }}>
            <ReserveBy />
          </div>

          <div style={{ marginTop: 20 }}>
            <GiftLead />
          </div>
          <div style={{ marginTop: 8 }}>
            <GiftPair />
          </div>
          <p
            style={{
              margin: "8px 0 0",
              textAlign: "center",
              fontFamily: FONT.gothic,
              fontSize: 12,
              color: C.inkSoft,
            }}
          >
            {c.offer.note}
          </p>

          <CtaButton marginTop={20} />
        </div>
      </Reveal>
      </div>
      <GiftStripe />
    </section>
  );
}

/* ── 店舗情報 ─────────────────────────────────────────────── */

function Store() {
  const s = c.store;
  return (
    <section style={{ background: C.white, padding: "56px 22px 40px" }}>
      <Reveal>
        <SectionTitle kicker={s.kicker}>{s.heading}</SectionTitle>

        <ImageSlot
          src={s.exterior.src}
          alt={s.exterior.alt}
          style={{
            marginTop: 24,
            width: "100%",
            aspectRatio: "16 / 9",
            borderRadius: 8,
            overflow: "hidden",
          }}
        />

        <dl style={{ margin: "22px 0 0", padding: 0 }}>
          {s.rows.map((row) => (
            <div
              key={row.k}
              style={{
                display: "flex",
                gap: 14,
                padding: "13px 0",
                borderTop: `1px solid ${C.line}`,
              }}
            >
              <dt
                style={{
                  flexShrink: 0,
                  width: 74,
                  fontFamily: FONT.gothic,
                  fontSize: 13,
                  fontWeight: 700,
                  color: C.blue,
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
          <div style={{ borderTop: `1px solid ${C.line}` }} />
        </dl>

        <p
          style={{
            margin: "8px 0 16px",
            fontFamily: FONT.gothic,
            fontSize: 12.5,
            lineHeight: 1.8,
            color: C.inkSoft,
          }}
        >
          {s.note}
        </p>

        <iframe
          title="STUDIO IVY 藤沢店の地図"
          src={s.mapEmbedSrc}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          style={{
            display: "block",
            width: "100%",
            height: 210,
            border: 0,
            borderRadius: 8,
          }}
        />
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
        color: C.inkSoft,
        padding: "34px 22px 34px",
        textAlign: "center",
      }}
    >
      <Logo width={140} />
      <p
        style={{
          margin: "8px 0 20px",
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
          margin: "18px 0 0",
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
      <div className="xs-root" style={{ background: "#F2F2F2", minHeight: "100vh" }}>
        <LPCanvas background={C.white} boxShadow="0 0 24px rgba(0,0,0,0.06)">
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
