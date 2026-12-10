import LPShell from "@/components/LPShell";
import LPCanvas from "@/components/LPCanvas";
import ImageSlot from "@/components/ImageSlot";
import config from "./config";
import CtaButton from "./CtaButton";
import { SectionTitle, XmasSprig } from "./Heading";
import { OfferCard } from "./OfferBlocks";
import Reveal from "./Reveal";
import Survey from "./Survey";
import { CSS } from "./styles";
import { C, FONT, GOLD_LINE } from "./theme";

/**
 * STUDIO IVY 藤沢店 — 2026 CHRISTMAS CAMPAIGN（アンケートLP）。
 *
 * デザインは参考LP（https://la-pilates-xmascampaign-lp001.netlify.app/）の方向に合わせた。
 *   生成り × シャンパンゴールド × 深紅。FVでそのままアンケートに答えられる。
 *   「Christmas」は金のグラデーション文字、「Campaign」は筆記体。
 * 参考LPの画像素材は流用しない（CLAUDE.md §11）。もみの枝・リボン・オーナメントは
 * Heading.tsx の XmasSprig（自作SVG）。写真は顧客支給のもの。
 * 「STUDIO IVY」の表記は文字組みせず、顧客支給のロゴ画像（config.logo）を使う。
 *
 *   配色: theme.ts
 *   構成: FV＝アンケート3問（→ 回答完了＋キャンペーン概要）→ 藤沢店の特徴
 *         → クロージング → 店舗情報 → フッター
 *   CTA : FV（アンケートを飛ばす小リンク）・回答完了・クロージング。
 *         いずれも公式と同じ予約ページへ。
 *
 * 守っていること:
 *   - 幅390pxの1枚のキャンバス（`<LPCanvas>`）。中で vw / vh は使わない（CLAUDE.md §16-17）。
 *   - 料金・特典条件・店舗情報・予約URLは本番LPと同一（config.ts 冒頭）。
 *   - 残席・カウントダウンは置かない（未確認のため）。
 *   - 特典（入会金無料・ソックス）は「体験後にご入会された方が対象」と必ず併記。
 */

const c = config;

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

/** セクション境目の金の細線。 */
function GoldBar() {
  return <div aria-hidden="true" style={{ height: 2, background: GOLD_LINE }} />;
}

/* ── 藤沢店の特徴 ─────────────────────────────────────────── */

function Points() {
  const p = c.points;
  return (
    <section style={{ background: C.skyPale, padding: "52px 20px 52px" }}>
      <Reveal>
        <SectionTitle script={p.script}>{p.heading}</SectionTitle>
      </Reveal>

      <Reveal style={{ marginTop: 26 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
          <ImageSlot
            src={p.studioPhoto.src}
            alt={p.studioPhoto.alt}
            objectPosition={p.studioPhoto.position}
            loading="lazy"
            style={{
              flex: "1 1 52%",
              aspectRatio: "3 / 4",
              borderRadius: 6,
              overflow: "hidden",
              border: `1px solid ${C.skyLine}`,
            }}
          />
          <ImageSlot
            src={p.guidePhoto.src}
            alt={p.guidePhoto.alt}
            objectPosition={p.guidePhoto.position}
            loading="lazy"
            style={{
              flex: "1 1 48%",
              marginTop: 32,
              aspectRatio: "3 / 4",
              borderRadius: 6,
              overflow: "hidden",
              border: `1px solid ${C.skyLine}`,
            }}
          />
        </div>
      </Reveal>

      <ol style={{ listStyle: "none", margin: "28px 0 0", padding: 0, display: "grid", gap: 10 }}>
        {p.items.map((it, i) => (
          <li key={it.num}>
            <Reveal delay={i * 0.06}>
              <div
                style={{
                  display: "flex",
                  gap: 14,
                  padding: "16px 16px 17px",
                  background: C.white,
                  border: `1px solid ${C.skyLine}`,
                  borderTop: `2px solid ${C.sky}`,
                  borderRadius: 4,
                }}
              >
                <span
                  style={{
                    flexShrink: 0,
                    width: 34,
                    fontFamily: FONT.serifEn,
                    fontWeight: 600,
                    fontSize: 30,
                    lineHeight: 1,
                    color: C.sky,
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
                      fontSize: 17,
                      letterSpacing: "0.06em",
                      color: C.ink,
                    }}
                  >
                    {it.title}
                  </h3>
                  <p
                    style={{
                      margin: "6px 0 0",
                      fontFamily: FONT.gothic,
                      fontSize: 13.5,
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
    <section
      style={{
        position: "relative",
        background: `linear-gradient(180deg, ${C.cream} 0%, ${C.sand} 100%)`,
        padding: "54px 14px 50px",
        overflowX: "clip",
      }}
    >
      <XmasSprig
        width={110}
        style={{ position: "absolute", right: -10, top: 10, transform: "rotate(8deg)" }}
      />
      <Reveal>
        <SectionTitle script={k.script}>{k.heading.join("\n")}</SectionTitle>
        <p
          style={{
            margin: "14px 0 0",
            textAlign: "center",
            fontFamily: FONT.gothic,
            fontSize: 14,
            fontWeight: 500,
            lineHeight: 1.9,
            color: C.inkSoft,
            whiteSpace: "pre-line",
          }}
        >
          {k.body}
        </p>
      </Reveal>

      <Reveal delay={0.08} style={{ marginTop: 30 }}>
        <OfferCard />
        <CtaButton marginTop={22} />
      </Reveal>
    </section>
  );
}

/* ── 店舗情報 ─────────────────────────────────────────────── */

function Store() {
  const s = c.store;
  return (
    <section style={{ background: C.white, padding: "52px 22px 40px" }}>
      <Reveal>
        <SectionTitle kicker={s.kicker}>{s.heading}</SectionTitle>

        <ImageSlot
          src={s.exterior.src}
          alt={s.exterior.alt}
          loading="lazy"
          style={{
            marginTop: 24,
            width: "100%",
            aspectRatio: "16 / 9",
            borderRadius: 6,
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
                  fontFamily: FONT.mincho,
                  fontSize: 13,
                  fontWeight: 700,
                  color: C.skyText,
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
            borderRadius: 6,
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
            color: C.skyText,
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
        background: C.skyPale,
        color: C.inkSoft,
        padding: "34px 22px 34px",
        textAlign: "center",
      }}
    >
      <Logo width={130} />
      <p
        style={{
          margin: "8px 0 20px",
          fontFamily: FONT.mincho,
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
      <p style={{ margin: "18px 0 0", fontFamily: FONT.gothic, fontSize: 11 }}>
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
      <div className="xs-root" style={{ background: "#E6EEF4", minHeight: "100vh" }}>
        <LPCanvas background={C.cream} boxShadow="0 0 24px rgba(60,40,20,0.10)">
          <Survey />
          <GoldBar />
          <Points />
          <GoldBar />
          <Closing />
          <Store />
          <GoldBar />
          <Footer />
        </LPCanvas>
      </div>
    </LPShell>
  );
}
