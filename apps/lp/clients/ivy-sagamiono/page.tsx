import type { ReactNode } from "react";
import LPShell from "@/components/LPShell";
import LPCanvas from "@/components/LPCanvas";
import ImageSlot from "@/components/ImageSlot";
import StickyFooterCTA from "@/components/StickyFooterCTA";
import FaqAccordion from "./FaqAccordion";
import ReserveTracker from "./ReserveTracker";
import config from "./config";

/**
 * STUDIO IVY 相模大野店 — 完全個室のパーソナルマシンピラティス。
 *
 * 広告で成果の出ている既存LPのセクション順・余白・文字サイズを引き継ぎ、
 * 事実・写真・色だけを入れ替えたもの。資料と判断の記録は同じフォルダの brief.md にある。
 *
 * 設計ルール:
 *   1. 幅390pxの1枚のキャンバス（<LPCanvas>）。vw/vh は使わない（CLAUDE.md §16-17）。
 *      キャンバス外の地色を敷く `minHeight: "100vh"` だけが例外。
 *   2. 全CTAの遷移先は config の `ctaUrl` の1か所（相模大野店の予約ページ）。
 *   3. 在籍インストラクターの顔出しはNG（ヒアリングシート）。写真を差し替えるときも守る。
 */

/* ── design tokens（公式HPのブルー × ゴールドから展開） ──
   MAIN         HPのブルーを深くしたネイビー: 見出し・濃色セクションの地
   ACCENT       HPのブルーを中濃度に: 白地の強調文字・価格
   ACCENT_SOFT  ロゴ・ボタンのブルーそのまま
   TINT         HPの番号に使われている淡いゴールド: 濃色の地に載せる文字、写真枠の地
   GOLD         HPの見出しのゴールド: 装飾だけに使う */
const MAIN = "#21465C";
const ACCENT = "#2B6E96";
const ACCENT_SOFT = "#4E94BF";
const TINT = "#F6EDDC";
const PALE = "#F2F7FA";
const CREAM = "#FBFAF7";
const GOLD = "#BE9744";
const INK = "#2F383E";
const DIM = "#5C6870";
const LINE = "#DDE7ED";
const PAGE_BG = "#E6EEF3";
const CTA_GRAD = `linear-gradient(135deg, ${ACCENT_SOFT} 0%, ${ACCENT} 100%)`;
const CTA_SHADOW = "rgba(43,110,150,0.35)";

const fontMincho = "'Shippori Mincho', serif";
const fontGothic = "'Zen Kaku Gothic New', sans-serif";
const fontSans = "'Noto Sans JP', sans-serif";
const fontDisplay = "'Playfair Display', serif";

/** Render "\n"-separated text as line breaks. */
function nl(text: string): ReactNode {
  return text.split("\n").map((p, i, arr) => (
    <span key={i}>
      {p}
      {i < arr.length - 1 && <br />}
    </span>
  ));
}

/* ── icon library (line icons, 24x24, stroke-only) ────────────────────── */
const iconPaths: Record<string, ReactNode> = {
  check: <path d="M5 12.5l4.2 4.2L19 6.8" />,
  chat: (
    <>
      <path d="M4 5h16v11h-8.5L7.5 19.5V16H4z" />
      <path d="M8 9h8M8 12h5" />
    </>
  ),
  reformer: (
    <>
      <rect x="3" y="14" width="18" height="3" rx="1" />
      <path d="M5 17v3M19 17v3" />
      <path d="M6 14V9a1 1 0 011-1h4" />
    </>
  ),
  calendar: (
    <>
      <rect x="4" y="5.5" width="16" height="14" rx="1.5" />
      <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
      <path d="M9 14.5l2.2 2.2 4-4" />
    </>
  ),
  posture: (
    <>
      <circle cx="12" cy="5" r="2.2" />
      <path d="M12 8.5v7M8 10.5h8M12 15.5l-2 5M12 15.5l2 5" />
    </>
  ),
  shoulder: (
    <>
      <circle cx="12" cy="6.5" r="3" />
      <path d="M4 19.5c0-4.6 2.8-7 8-7s8 2.4 8 7" />
      <path d="M8.5 19.5v-2.5M15.5 19.5v-2.5" />
    </>
  ),
  line: (
    <>
      <path d="M7.5 3.5c0 4 2 5 2 8s-3 4-3 9" />
      <path d="M16.5 3.5c0 4-2 5-2 8s3 4 3 9" />
    </>
  ),
  core: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  list: (
    <>
      <path d="M9 6.5h11M9 12h11M9 17.5h11" />
      <circle cx="5" cy="6.5" r="1.2" />
      <circle cx="5" cy="12" r="1.2" />
      <circle cx="5" cy="17.5" r="1.2" />
    </>
  ),
  camera: (
    <>
      <path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z" />
      <circle cx="12" cy="13" r="3.3" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21c4.5-5 6.8-8.6 6.8-11.4A6.8 6.8 0 0012 2.8a6.8 6.8 0 00-6.8 6.8C5.2 12.4 7.5 16 12 21z" />
      <circle cx="12" cy="9.6" r="2.5" />
    </>
  ),
};

function Icon({ name, size = 24, color = ACCENT }: { name: string; size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      {iconPaths[name]}
    </svg>
  );
}

/* ── shared building blocks ────────────────────────────────────────── */

function Eyebrow({ text, color = GOLD }: { text: string; color?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 10 }}>
      <span style={{ width: 22, height: 1, background: color }} />
      <span style={{ fontFamily: fontDisplay, fontStyle: "italic", fontSize: 13, fontWeight: 700, letterSpacing: "0.12em", color }}>{text}</span>
      <span style={{ width: 22, height: 1, background: color }} />
    </div>
  );
}

function SectionHeading({ text, color = MAIN, fontSize = 23 }: { text: string; color?: string; fontSize?: number }) {
  return (
    <h2 style={{ fontFamily: fontMincho, fontWeight: 600, fontSize, letterSpacing: "0.05em", color, lineHeight: 1.5, margin: 0, textAlign: "center" }}>
      {nl(text)}
    </h2>
  );
}

function Notes({ items, align = "left", color = DIM }: { items: string[]; align?: "left" | "center"; color?: string }) {
  return (
    <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 4 }}>
      {items.map((n) => (
        <p key={n} style={{ fontSize: 11, lineHeight: 1.7, color, margin: 0, textAlign: align }}>
          {n}
        </p>
      ))}
    </div>
  );
}

/** 遷移先が未定（`ctaUrl` が空）の間は href を付けない。URLを入れると別タブで開くリンクになる。 */
const ctaLink = config.ctaUrl ? { href: config.ctaUrl, target: "_blank", rel: "noopener noreferrer" } : {};

/** `position` は計測用の設置場所（ReserveTracker が cta_position として送る）。 */
function CtaButton({ text, sub, position }: { text: string; sub?: string; position: string }) {
  return (
    <>
      <a
        {...ctaLink}
        data-cta={position}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          height: 58,
          marginTop: 24,
          background: CTA_GRAD,
          color: "#FFFFFF",
          textDecoration: "none",
          fontFamily: fontGothic,
          fontSize: 16,
          fontWeight: 700,
          letterSpacing: "0.05em",
          borderRadius: 999,
          boxShadow: `0 10px 22px ${CTA_SHADOW}`,
          position: "relative",
          overflow: "clip",
        }}
      >
        {text}
        <span
          style={{
            display: "inline-flex",
            width: 22,
            height: 22,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.25)",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 13,
          }}
        >
          →
        </span>
        {/* 追従フッターのボタンと同じ光の帯（2026-12-18 顧客要望: 全ボタンを光らせる） */}
        <span
          aria-hidden
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: "-60%",
            width: "40%",
            background: "linear-gradient(100deg, transparent, rgba(255,255,255,0.55), transparent)",
            transform: "skewX(-18deg)",
            animation: "ctaSheen 3.4s ease-in-out infinite",
            pointerEvents: "none",
          }}
        />
      </a>
      {sub && <p style={{ textAlign: "center", fontSize: 11.5, color: DIM, margin: "10px 0 0" }}>{sub}</p>}
    </>
  );
}

/** 「通常5,000円」の打ち消し表記 */
function Was({ text, color = DIM, fontSize = 12 }: { text: string; color?: string; fontSize?: number }) {
  return <span style={{ fontSize, color, textDecoration: "line-through", textDecorationColor: `${ACCENT}AA` }}>{text}</span>;
}

export default function Page() {
  const c = config;
  return (
    <LPShell clientSlug={c.slug} fallback={{ name: c.meta.title, status: c.status }}>
      {c.ctaUrl && <ReserveTracker reserveUrl={c.ctaUrl} />}
      <div style={{ fontFamily: fontSans, background: PAGE_BG, minHeight: "100vh", color: INK }}>
        <LPCanvas background="#FFFFFF" boxShadow="0 0 30px rgba(33,70,92,0.10)">
          {/* ── header ── */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "12px 18px", background: "#FFFFFF", borderBottom: `1px solid ${LINE}` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.header.logo} alt={c.header.brand} style={{ display: "block", height: 26, width: "auto" }} />
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 2, fontSize: 10.5, color: DIM, whiteSpace: "nowrap" }}>
              {c.header.access.map((a) => (
                <span key={a.station}>
                  {a.station}
                  <b style={{ color: MAIN, marginLeft: 4 }}>{a.walk}</b>
                </span>
              ))}
            </div>
          </div>

          {/* ── オファー帯 ── */}
          <div style={{ background: MAIN, textAlign: "center", padding: "10px 16px" }}>
            <p style={{ fontFamily: fontGothic, fontSize: 13.5, fontWeight: 700, letterSpacing: "0.04em", color: TINT, margin: 0 }}>{c.offerBar.text}</p>
            <p style={{ fontSize: 11, letterSpacing: "0.04em", color: "rgba(255,255,255,0.88)", margin: "3px 0 0" }}>{c.offerBar.sub}</p>
          </div>

          {/* ── FV ── */}
          <section style={{ position: "relative", background: PALE }}>
            <div style={{ position: "relative", height: 300 }}>
              <ImageSlot
                src={c.fv.hero.src}
                placeholder={c.fv.hero.placeholder}
                objectPosition={c.fv.hero.position ?? "center"}
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", background: TINT }}
              />
              <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(242,247,250,0) 55%, rgba(242,247,250,0.9) 88%, ${PALE} 100%)` }} />
            </div>
            <div style={{ position: "relative", padding: "0 22px 30px", marginTop: -34 }}>
              <span style={{ display: "inline-flex", padding: "5px 14px", borderRadius: 999, background: MAIN, color: "#FFFFFF", fontSize: 11, fontWeight: 700, letterSpacing: "0.06em" }}>
                {c.fv.catchTop}
              </span>
              <h1 style={{ fontFamily: fontMincho, fontWeight: 600, fontSize: 22, lineHeight: 1.55, letterSpacing: "0.02em", color: MAIN, margin: "12px 0 0", whiteSpace: "nowrap" }}>
                {c.fv.catchLines[0]}
                <br />
                <span style={{ fontSize: 26, color: ACCENT }}>{c.fv.catchLines[1]}</span>
              </h1>
              <p style={{ fontSize: 12.5, lineHeight: 1.85, color: DIM, margin: "10px 0 0" }}>{nl(c.fv.lead)}</p>

              {/* 体験価格カード */}
              <div style={{ marginTop: 16, background: "#FFFFFF", border: `1.5px solid ${ACCENT_SOFT}77`, borderRadius: 16, boxShadow: "0 8px 22px rgba(33,70,92,0.10)", padding: "16px 18px 14px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                  <span style={{ padding: "4px 12px", borderRadius: 999, background: PALE, color: MAIN, fontSize: 12, fontWeight: 700 }}>{c.fv.trial.label}</span>
                  <span style={{ padding: "4px 12px", borderRadius: 999, background: `${GOLD}22`, color: MAIN, fontSize: 12, fontWeight: 700 }}>{c.fv.trial.sub}</span>
                </div>
                <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 10, marginTop: 8 }}>
                  {c.fv.trial.was && (
                    <span style={{ marginBottom: 14 }}>
                      <Was text={c.fv.trial.was} fontSize={13} />
                      <span style={{ fontSize: 14, color: ACCENT, marginLeft: 6 }}>▶</span>
                    </span>
                  )}
                  <span style={{ fontFamily: fontGothic, fontWeight: 800, fontSize: 68, lineHeight: 1, color: ACCENT }}>{c.fv.trial.price}</span>
                  <span style={{ fontFamily: fontMincho, fontSize: 26, fontWeight: 600, color: MAIN, marginBottom: 6 }}>{c.fv.trial.unit}</span>
                </div>
              </div>

              {/* 会員特典フック */}
              <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 12, background: "#FFFFFF", border: `1px solid ${LINE}`, borderRadius: 14, padding: "12px 14px" }}>
                <span style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", width: 44, height: 44, borderRadius: "50%", background: PALE }}>
                  <Icon name="pin" size={24} color={ACCENT} />
                </span>
                <div>
                  <span style={{ display: "inline-flex", padding: "2px 10px", borderRadius: 999, background: MAIN, color: "#FFFFFF", fontSize: 10, fontWeight: 700, letterSpacing: "0.06em" }}>
                    {c.fv.hook.label}
                  </span>
                  <p style={{ fontFamily: fontGothic, fontSize: 13, fontWeight: 700, lineHeight: 1.55, color: MAIN, margin: "5px 0 0" }}>{nl(c.fv.hook.text)}</p>
                </div>
              </div>

              {/* tags */}
              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                {c.fv.tags.map((t) => (
                  <span
                    key={t}
                    style={{
                      flex: 1,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "8px 4px",
                      borderRadius: 999,
                      border: `1px solid ${GOLD}88`,
                      background: "#FFFFFF",
                      color: MAIN,
                      fontSize: 12,
                      fontWeight: 700,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>

              <CtaButton text={c.fv.ctaText} position="fv" />
              <Notes items={c.fv.notes} />
            </div>
          </section>

          {/* ── 運営実績 ── */}
          <section style={{ background: MAIN, padding: "28px 22px 22px" }}>
            <p style={{ textAlign: "center", fontFamily: fontMincho, fontSize: 15, fontWeight: 600, letterSpacing: "0.08em", color: "#FFFFFF", margin: 0 }}>{c.stats.heading}</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 16 }}>
              {c.stats.items.map((s) => (
                <div key={s.pre} style={{ textAlign: "center", padding: "14px 6px", borderRadius: 14, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.16)" }}>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.85)", whiteSpace: "nowrap" }}>{s.pre}</div>
                  <div style={{ marginTop: 4 }}>
                    {s.lead && <span style={{ fontFamily: fontMincho, fontSize: 13, color: "rgba(255,255,255,0.9)", marginRight: 3 }}>{s.lead}</span>}
                    <span style={{ fontFamily: fontGothic, fontWeight: 800, fontSize: 36, lineHeight: 1, color: TINT }}>{s.num}</span>
                    <span style={{ fontFamily: fontMincho, fontSize: 16, color: "#FFFFFF", marginLeft: 3 }}>{s.unit}</span>
                    <span style={{ fontFamily: fontMincho, fontSize: 13, color: "rgba(255,255,255,0.9)", marginLeft: 2 }}>{s.post}</span>
                  </div>
                </div>
              ))}
            </div>
            <p style={{ textAlign: "center", fontSize: 12, fontWeight: 700, color: "#FFFFFF", margin: "14px 0 0", padding: "9px 10px", borderRadius: 999, border: "1px solid rgba(255,255,255,0.22)" }}>{c.stats.media}</p>
            <Notes items={c.stats.notes} color="rgba(255,255,255,0.7)" />
          </section>

          {/* ── worry ── */}
          <section style={{ padding: "44px 22px 40px", background: "#FFFFFF" }}>
            <SectionHeading text={c.worry.heading} />
            <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 10 }}>
              {c.worry.items.map((w) => (
                <div key={w} style={{ display: "flex", alignItems: "center", gap: 12, background: PALE, borderRadius: 12, padding: "13px 16px" }}>
                  <span style={{ flexShrink: 0, width: 24, height: 24, borderRadius: "50%", background: ACCENT_SOFT, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Icon name="check" size={14} color="#FFFFFF" />
                  </span>
                  <span style={{ fontSize: 13.5, fontWeight: 500, lineHeight: 1.6, color: INK }}>{w}</span>
                </div>
              ))}
            </div>
            <p style={{ textAlign: "center", fontFamily: fontMincho, fontSize: 19, fontWeight: 600, lineHeight: 1.7, color: MAIN, margin: "26px 0 0" }}>
              {c.worry.closingPre}
              <br />
              <span style={{ whiteSpace: "nowrap", color: ACCENT, background: `linear-gradient(transparent 62%, ${TINT} 62%)` }}>{c.worry.closingHighlight}</span>
            </p>
          </section>

          {/* ── 体験オファー ── */}
          <section style={{ padding: "44px 22px 46px", background: PALE }}>
            <Eyebrow text={c.trial.eyebrow} />
            <h2 style={{ fontFamily: fontMincho, fontWeight: 600, fontSize: 23, letterSpacing: "0.04em", lineHeight: 1.5, color: MAIN, margin: 0, textAlign: "center" }}>
              {c.trial.headingPre}
              <br />
              {c.trial.was && (
                <>
                  <Was text={c.trial.was} fontSize={14} />
                  <span style={{ fontSize: 14, color: ACCENT, margin: "0 6px" }}>▶</span>
                </>
              )}
              <span style={{ fontSize: 32, color: ACCENT }}>{c.trial.headingHighlight}</span>
            </h2>
            <p style={{ textAlign: "center", fontSize: 12.5, lineHeight: 1.95, color: DIM, margin: "16px 0 0" }}>{nl(c.trial.lead)}</p>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 22 }}>
              {c.trial.photos.map((p) => (
                <ImageSlot key={p.placeholder} src={p.src} placeholder={p.placeholder} objectPosition={p.position ?? "center"} radius={14} style={{ width: "100%", height: 130, background: TINT }} />
              ))}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 18 }}>
              {c.trial.items.map((item) => (
                <div key={item.title} style={{ display: "flex", gap: 14, background: "#FFFFFF", borderRadius: 14, border: `1px solid ${LINE}`, padding: "16px 16px" }}>
                  <span style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", width: 46, height: 46, borderRadius: "50%", background: PALE, border: `1px solid ${TINT}` }}>
                    <Icon name={item.icon} size={24} />
                  </span>
                  <div>
                    <h3 style={{ fontFamily: fontGothic, fontSize: 14.5, fontWeight: 700, color: MAIN, margin: 0 }}>{item.title}</h3>
                    <p style={{ fontSize: 12.5, lineHeight: 1.8, color: DIM, margin: "5px 0 0" }}>{item.body}</p>
                  </div>
                </div>
              ))}
            </div>

            <Notes items={c.trial.notes} />
            <CtaButton text={c.trial.ctaText} position="trial" />
          </section>

          {/* ── 当日入会特典 ── */}
          <section style={{ padding: "0 0 46px", background: CREAM }}>
            <div style={{ background: MAIN, textAlign: "center", padding: "16px 20px 14px" }}>
              <div style={{ fontFamily: fontDisplay, fontStyle: "italic", fontWeight: 700, fontSize: 26, color: TINT, lineHeight: 1.1 }}>{c.campaign.ribbonEn}</div>
              <div style={{ fontFamily: fontMincho, fontSize: 14, fontWeight: 600, letterSpacing: "0.14em", color: "#FFFFFF", marginTop: 5 }}>{c.campaign.ribbonJa}</div>
            </div>

            <div style={{ padding: "26px 22px 0" }}>
              <h2 style={{ fontFamily: fontMincho, fontWeight: 600, fontSize: 22, letterSpacing: "0.04em", lineHeight: 1.55, color: MAIN, margin: 0, textAlign: "center" }}>
                {nl(c.campaign.heading)}
              </h2>

              {/* 入会金 */}
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 20, background: "#FFFFFF", border: `1.5px solid ${ACCENT_SOFT}77`, borderRadius: 14, padding: "16px 16px", boxShadow: "0 4px 14px rgba(43,110,150,0.10)" }}>
                <span style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", width: 56, height: 56, borderRadius: "50%", background: CTA_GRAD, color: "#FFFFFF", fontFamily: fontMincho, fontSize: 14, fontWeight: 600 }}>
                  {c.campaign.entry.label}
                </span>
                <div style={{ flex: 1 }}>
                  {c.campaign.entry.desc && <span style={{ fontSize: 12.5, color: DIM }}>{c.campaign.entry.desc}</span>}
                  {c.campaign.entry.was && <Was text={c.campaign.entry.was} fontSize={12.5} />}
                  <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 2 }}>
                    <span style={{ fontFamily: fontGothic, fontSize: 26, fontWeight: 800, color: ACCENT, lineHeight: 1.1 }}>{c.campaign.entry.now}</span>
                    <span style={{ padding: "3px 9px", borderRadius: 6, background: MAIN, color: "#FFFFFF", fontSize: 12, fontWeight: 700 }}>{c.campaign.entry.off}</span>
                  </div>
                </div>
              </div>

              {/* 月謝プラン（2ヶ月目の割引） */}
              <p style={{ textAlign: "center", fontFamily: fontMincho, fontSize: 15, fontWeight: 600, color: MAIN, margin: "24px 0 0" }}>{c.campaign.plansHeading}</p>
              <div style={{ marginTop: 12, background: "#FFFFFF", borderRadius: 14, border: `1px solid ${LINE}`, overflow: "hidden" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1.15fr 1fr 1.1fr", background: PALE, fontSize: 11, fontWeight: 700, color: DIM, padding: "8px 14px" }}>
                  <span>{c.campaign.plansColumns[0]}</span>
                  <span style={{ textAlign: "right" }}>{c.campaign.plansColumns[1]}</span>
                  <span style={{ textAlign: "right" }}>{c.campaign.plansColumns[2]}</span>
                </div>
                {c.campaign.plans.map((p) => (
                  <div
                    key={p.name}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1.15fr 1fr 1.1fr",
                      alignItems: "center",
                      padding: "13px 14px",
                      borderTop: `1px solid ${LINE}`,
                      background: p.recommend ? `${TINT}66` : "#FFFFFF",
                    }}
                  >
                    <span style={{ fontFamily: fontGothic, fontSize: 13.5, fontWeight: 700, color: MAIN, display: "flex", flexDirection: "column", gap: 3 }}>
                      {p.name}
                      {p.recommend && (
                        <span style={{ alignSelf: "flex-start", padding: "1px 8px", borderRadius: 999, background: ACCENT, color: "#FFFFFF", fontSize: 10, fontWeight: 700 }}>おすすめ</span>
                      )}
                    </span>
                    <span style={{ textAlign: "right" }}>
                      <Was text={p.was} fontSize={12} />
                    </span>
                    <span style={{ textAlign: "right", fontFamily: fontGothic, fontSize: 17, fontWeight: 800, color: ACCENT }}>{p.now}</span>
                  </div>
                ))}
              </div>

              {/* 1回あたり */}
              <div style={{ marginTop: 14, borderRadius: 14, background: MAIN, padding: "16px 16px 14px", textAlign: "center" }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: TINT, margin: 0 }}>{c.campaign.perLesson.label}</p>
                <p style={{ fontSize: 11.5, color: "rgba(255,255,255,0.88)", margin: "4px 0 0" }}>{c.campaign.perLesson.formula}</p>
                <div style={{ marginTop: 6, display: "flex", alignItems: "baseline", justifyContent: "center", gap: 4 }}>
                  <span style={{ fontSize: 13, color: "#FFFFFF" }}>1回あたり</span>
                  <span style={{ display: "inline-flex", alignItems: "baseline", padding: "2px 12px", borderRadius: 8, background: "#FFFFFF", marginLeft: 4 }}>
                    <span style={{ fontFamily: fontGothic, fontSize: 30, fontWeight: 800, color: ACCENT, lineHeight: 1.15 }}>{c.campaign.perLesson.price}</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: ACCENT, marginLeft: 2 }}>{c.campaign.perLesson.unit}</span>
                  </span>
                </div>
                <p style={{ fontSize: 10.5, color: "rgba(255,255,255,0.75)", margin: "8px 0 0" }}>{c.campaign.perLesson.note}</p>
              </div>

              <p style={{ textAlign: "center", fontFamily: fontMincho, fontSize: 15, fontWeight: 600, color: MAIN, margin: "26px 0 0" }}>{c.campaign.benefitsHeading}</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
                {c.campaign.benefits.map((b) => (
                  <div key={b.title} style={{ display: "flex", gap: 12, alignItems: "flex-start", background: "#FFFFFF", borderRadius: 12, border: `1px solid ${LINE}`, padding: "13px 14px" }}>
                    <span style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", width: 38, height: 38, borderRadius: 10, background: PALE }}>
                      <Icon name={b.icon} size={20} />
                    </span>
                    <div>
                      <h3 style={{ fontFamily: fontGothic, fontSize: 13.5, fontWeight: 700, color: MAIN, margin: 0 }}>{b.title}</h3>
                      <p style={{ fontSize: 11.5, lineHeight: 1.7, color: DIM, margin: "3px 0 0" }}>{b.body}</p>
                    </div>
                  </div>
                ))}
              </div>

              <Notes items={c.campaign.notes} />
              <CtaButton text={c.campaign.ctaText} position="campaign" />
            </div>
          </section>

          {/* ── メソッド: 完全個室のパーソナルマシンピラティス ── */}
          <section style={{ padding: "44px 22px 44px", background: "#FFFFFF" }}>
            <Eyebrow text={c.method.eyebrow} />
            <SectionHeading text={c.method.heading} />
            <ImageSlot src={c.method.img.src} placeholder={c.method.img.placeholder} objectPosition={c.method.img.position ?? "center"} radius={16} style={{ width: "100%", height: c.method.img.height ?? 210, background: TINT, marginTop: 22 }} />
            <p style={{ fontSize: 13, lineHeight: 2, color: INK, margin: "18px 0 0" }}>{c.method.body}</p>

            {/* ご相談の多いお悩み（順位の集計はないので番号は付けない） */}
            <p style={{ textAlign: "center", fontFamily: fontMincho, fontSize: 15, fontWeight: 600, color: MAIN, margin: "24px 0 0" }}>{c.method.focusHeading}</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 12 }}>
              {c.method.focus.map((f) => (
                <div key={f.title} style={{ textAlign: "center", background: PALE, borderRadius: 14, padding: "14px 4px 12px" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 36, height: 36, borderRadius: "50%", background: "#FFFFFF", border: `1px solid ${GOLD}66` }}>
                    <Icon name={f.icon} size={20} />
                  </span>
                  <div style={{ fontFamily: fontMincho, fontSize: 16, fontWeight: 700, color: ACCENT, marginTop: 6 }}>{f.title}</div>
                  <div style={{ fontSize: 10.5, lineHeight: 1.5, color: DIM, marginTop: 3 }}>{f.area}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 18 }}>
              {c.method.points.map((p) => (
                <div key={p.label} style={{ display: "flex", gap: 12, alignItems: "flex-start", background: "#FFFFFF", border: `1px solid ${LINE}`, borderRadius: 12, padding: "13px 14px" }}>
                  <span style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: "50%", background: PALE }}>
                    <Icon name={p.icon} size={21} />
                  </span>
                  <div>
                    <h3 style={{ fontFamily: fontGothic, fontSize: 13.5, fontWeight: 700, color: MAIN, margin: 0 }}>{p.label}</h3>
                    <p style={{ fontSize: 11.5, lineHeight: 1.7, color: DIM, margin: "3px 0 0" }}>{nl(p.desc)}</p>
                  </div>
                </div>
              ))}
            </div>
            <Notes items={[c.method.note]} />
          </section>

          {/* ── 会員特典: 全国の店舗を利用できる ── */}
          <section style={{ padding: "44px 22px 44px", background: PALE }}>
            <Eyebrow text={c.benefit.eyebrow} />
            <SectionHeading text={c.benefit.heading} />
            <div style={{ position: "relative", marginTop: 26 }}>
              <ImageSlot src={c.benefit.img.src} placeholder={c.benefit.img.placeholder} objectPosition={c.benefit.img.position ?? "center"} radius={16} style={{ width: "100%", height: 190, background: TINT }} />
              <span
                style={{
                  position: "absolute",
                  top: -12,
                  left: 14,
                  display: "inline-flex",
                  padding: "6px 14px",
                  borderRadius: 999,
                  background: CTA_GRAD,
                  color: "#FFFFFF",
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: "0.04em",
                  boxShadow: `0 4px 10px ${CTA_SHADOW}`,
                }}
              >
                {c.benefit.badge}
              </span>
            </div>
            <p style={{ fontSize: 13, lineHeight: 2, color: INK, margin: "18px 0 0" }}>{c.benefit.body}</p>
            <Notes items={[c.benefit.note]} />
          </section>

          {/* ── 選ばれる5つの理由 ── */}
          <section style={{ padding: "44px 22px 50px", background: PALE }}>
            <Eyebrow text="REASON" />
            <SectionHeading text={c.reasons.heading} fontSize={22} />
            {c.reasons.items.map((item) => (
              <div key={item.num} style={{ marginTop: 34 }}>
                <div style={{ position: "relative" }}>
                  <ImageSlot src={item.img.src} placeholder={item.img.placeholder} objectPosition={item.img.position ?? "center"} radius={16} style={{ width: "100%", height: item.img.height ?? 200, background: TINT }} />
                  <span
                    style={{
                      position: "absolute",
                      top: -12,
                      left: 14,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 44,
                      height: 44,
                      borderRadius: "50%",
                      background: MAIN,
                      border: "2px solid #FFFFFF",
                      boxShadow: "0 4px 10px rgba(33,70,92,0.3)",
                    }}
                  >
                    <span style={{ fontFamily: fontDisplay, fontStyle: "italic", fontWeight: 700, fontSize: 16, color: TINT }}>{item.num}</span>
                  </span>
                </div>
                <h3 style={{ fontFamily: fontMincho, fontWeight: 600, fontSize: 18, lineHeight: 1.65, letterSpacing: "0.02em", margin: "16px 0 0", color: MAIN, textAlign: "center" }}>
                  {nl(item.title)}
                </h3>
                <div style={{ width: 36, height: 2, background: ACCENT_SOFT, margin: "12px auto 0", borderRadius: 2 }} />
                <p style={{ fontSize: 12.5, lineHeight: 1.95, color: INK, margin: "14px 0 0" }}>{item.body}</p>
                {item.note && <p style={{ fontSize: 11, lineHeight: 1.7, color: DIM, margin: "8px 0 0" }}>{item.note}</p>}
              </div>
            ))}
            <CtaButton text={c.reasons.ctaText} sub={c.reasons.ctaSub} position="reasons" />
          </section>

          {/* ── お客様の声 ── */}
          <section style={{ padding: "44px 22px 44px", background: "#FFFFFF" }}>
            <Eyebrow text="VOICE" />
            <SectionHeading text={c.voices.heading} />
            <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 24 }}>
              {c.voices.items.map((v) => (
                <div key={v.meta} style={{ background: PALE, borderRadius: 16, padding: "20px 18px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <span style={{ padding: "4px 12px", borderRadius: 999, background: MAIN, color: "#FFFFFF", fontSize: 11, fontWeight: 700 }}>{v.meta}</span>
                    <span style={{ fontSize: 11.5, color: DIM }}>{v.worry}</span>
                  </div>
                  <p style={{ fontSize: 13, lineHeight: 2, color: INK, margin: "12px 0 0" }}>{v.comment}</p>
                </div>
              ))}
            </div>
            <p style={{ textAlign: "center", fontSize: 12.5, fontWeight: 700, color: MAIN, margin: "24px 0 0" }}>{c.voices.chipsHeading}</p>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, marginTop: 10 }}>
              {c.voices.chips.map((chip) => (
                <span key={chip} style={{ padding: "7px 14px", borderRadius: 999, background: "#FFFFFF", border: `1px solid ${ACCENT_SOFT}77`, color: MAIN, fontSize: 12, fontWeight: 500 }}>
                  「{chip}」
                </span>
              ))}
            </div>
            <Notes items={c.voices.notes} align="center" />
          </section>

          {/* ── 体験の流れ ── */}
          <section style={{ padding: "44px 22px 44px", background: PALE }}>
            <Eyebrow text="FLOW" />
            <SectionHeading text={c.flow.heading} />
            <div style={{ display: "flex", flexDirection: "column", marginTop: 26 }}>
              {c.flow.steps.map((s, i) => (
                <div key={s.num} style={{ display: "flex", gap: 16 }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <span style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: "50%", background: MAIN, color: TINT, fontFamily: fontDisplay, fontStyle: "italic", fontWeight: 700, fontSize: 17 }}>
                      {s.num}
                    </span>
                    {i < c.flow.steps.length - 1 && <span style={{ width: 2, flex: 1, background: `${ACCENT_SOFT}55`, margin: "6px 0" }} />}
                  </div>
                  <div style={{ paddingBottom: i < c.flow.steps.length - 1 ? 24 : 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                      <h3 style={{ fontFamily: fontGothic, fontSize: 15, fontWeight: 700, color: MAIN, margin: 0 }}>{s.title}</h3>
                      <span style={{ padding: "2px 9px", borderRadius: 999, background: "#FFFFFF", border: `1px solid ${ACCENT_SOFT}77`, color: ACCENT, fontSize: 11, fontWeight: 700 }}>{s.time}</span>
                    </div>
                    <p style={{ fontSize: 12.5, lineHeight: 1.85, color: DIM, margin: "6px 0 0" }}>{s.body}</p>
                  </div>
                </div>
              ))}
            </div>
            <Notes items={[c.flow.note]} />
          </section>

          {/* ── FAQ ── */}
          <section style={{ padding: "44px 22px 44px", background: CREAM }}>
            <Eyebrow text="FAQ" />
            <SectionHeading text={c.faq.heading} />
            <div style={{ marginTop: 24 }}>
              <FaqAccordion items={c.faq.items} accent={MAIN} dim={DIM} />
            </div>
          </section>

          {/* ── 店舗案内 ── */}
          <section id="access" style={{ padding: "44px 22px 46px", background: PALE }}>
            <Eyebrow text="ACCESS" />
            <SectionHeading text={c.access.heading} />
            <div style={{ marginTop: 24, borderRadius: 16, overflow: "hidden", background: "#FFFFFF", border: `1px solid ${LINE}`, boxShadow: "0 4px 16px rgba(33,70,92,0.08)" }}>
              <ImageSlot src={c.access.store.img.src} placeholder={c.access.store.img.placeholder} objectPosition={c.access.store.img.position ?? "center"} style={{ width: "100%", height: 190, background: TINT }} />
              <div style={{ padding: "20px 20px 22px" }}>
                <h3 style={{ fontFamily: fontMincho, fontWeight: 600, fontSize: 18, letterSpacing: "0.06em", margin: 0, color: MAIN }}>{c.access.store.name}</h3>
                <p style={{ fontSize: 12.5, lineHeight: 2, color: INK, margin: "10px 0 0" }}>
                  {nl(c.access.store.address)}
                  <br />
                  <b style={{ color: MAIN }}>{c.access.store.hours}</b>
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 8 }}>
                  {c.access.store.routes.map((r) => (
                    <p key={r} style={{ fontSize: 12, lineHeight: 1.7, color: DIM, margin: 0 }}>
                      {r}
                    </p>
                  ))}
                  {c.access.store.imgNote && <p style={{ fontSize: 11, lineHeight: 1.7, color: DIM, margin: "4px 0 0" }}>{c.access.store.imgNote}</p>}
                </div>
              </div>
            </div>
          </section>

          {/* ── 予約導線（CTAはすべて config の ctaUrl へ。ページ内フォームは持たない） ── */}
          <section id="reserve" style={{ padding: "44px 22px 50px", background: "#FFFFFF" }}>
            <Eyebrow text="RESERVATION" />
            <SectionHeading text={c.reserve.heading} />
            <p style={{ textAlign: "center", fontSize: 12.5, lineHeight: 2, color: DIM, margin: "16px 0 0" }}>{nl(c.reserve.lead)}</p>
            <div style={{ display: "flex", justifyContent: "center", gap: 10, margin: "18px 0 0" }}>
              {c.sticky.offers.map((o) => (
                <span key={o.label} style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "8px 16px", borderRadius: 12, border: `1.5px solid ${ACCENT_SOFT}88`, background: PALE }}>
                  {o.note && <span style={{ fontSize: 11, lineHeight: 1.6, color: INK }}>{o.note}</span>}
                  <span style={{ display: "inline-flex", alignItems: "baseline", gap: 6 }}>
                    <span style={{ fontSize: 11, color: DIM }}>{o.label}</span>
                    <span style={{ fontFamily: fontGothic, fontWeight: 800, fontSize: 18, color: ACCENT }}>{o.value}</span>
                  </span>
                </span>
              ))}
            </div>
            <CtaButton text={c.reserve.ctaText} sub={c.reserve.note} position="reserve" />
            <Notes items={c.reserve.notes} />
          </section>

          {/* ── footer ── */}
          <footer style={{ background: MAIN, padding: "26px 22px 30px", textAlign: "center" }}>
            {c.footer.logo && (
              <img
                src={c.footer.logo}
                alt={c.header.brand}
                style={{ display: "block", height: 40, width: "auto", margin: "0 auto 8px", filter: "brightness(0) invert(1)" }}
              />
            )}
            {c.footer.lines.map((l, i) => (
              <p
                key={l}
                style={{
                  fontSize: i === 0 ? 14 : 11,
                  fontFamily: i === 0 ? fontMincho : fontSans,
                  letterSpacing: i === 0 ? "0.12em" : "0.03em",
                  color: i === 0 ? "#FFFFFF" : "rgba(255,255,255,0.72)",
                  lineHeight: 1.8,
                  margin: i === 0 ? 0 : "4px 0 0",
                }}
              >
                {l}
              </p>
            ))}
          </footer>
        </LPCanvas>
      </div>

      <StickyFooterCTA
        href={c.ctaUrl || "#reserve"}
        buttonText={c.sticky.buttonText}
        showAfter={560}
        buttonGradient={CTA_GRAD}
        shadowColor={CTA_SHADOW}
        borderColor="rgba(78,148,191,0.4)"
        offers={c.sticky.offers.map((o) => (
          <span key={o.label} style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
            {o.note && <span style={{ fontSize: 11, color: INK }}>{o.note}</span>}
            <span style={{ fontSize: 11, color: DIM }}>{o.label}</span>
            <span style={{ fontFamily: fontGothic, fontWeight: 800, fontSize: 16, lineHeight: 1, color: ACCENT }}>{o.value}</span>
          </span>
        ))}
      />
    </LPShell>
  );
}
