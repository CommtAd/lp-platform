import type { ReactNode } from "react";
import LPShell from "@/components/LPShell";
import LPCanvas from "@/components/LPCanvas";
import ImageSlot from "@/components/ImageSlot";
import StickyFooterCTA from "@/components/StickyFooterCTA";
import FaqAccordion from "./FaqAccordion";
import ReserveTracker from "./ReserveTracker";
import config from "./config";

/**
 * ピラティススタジオSwan 桜町店 — 6名までの少人数マシンピラティス。
 *
 * セクション構成・余白・文字サイズは、広告で成果の出ている既存店舗LPの型を引き継いでいる
 * （経緯と削ったセクションは brief.md）。事実・写真・色はすべて桜町店のもの。
 *
 * 設計ルール:
 *   1. 幅390pxの1枚のキャンバス（<LPCanvas>）。vw/vh は使わない（CLAUDE.md §16-17）。
 *      キャンバス外の地色を敷く `minHeight: "100vh"` だけが例外。
 *   2. CVは外部の予約システム（hacomono / config の `ctaUrl`）。CTAはすべて別タブで遷移する。
 *      クリックは ReserveTracker が計測し、場所は各ボタンの data-cta で区別する。
 *   3. 「必ず痩せる」のような断定・医療的な効果は書かない。「見た目痩せ」は公式サイトの表現で、
 *      使うときは近くに個人差の注釈を置く。
 */

/* ── design tokens（公式サイトの桜町店ページの実測色から） ──
   MAIN      #614B3D 見出し・帯の茶（白地 8.1:1）
   ROSE      料金表の見出し #B3664D を、白地5.4:1・PALE上4.6:1まで濃くしたもの
   ROSE_SOFT 同じ色味の明るい側（白文字で3.2:1）
   BLUSH     #EDD3C6 ロゴ画像の地色（MAINの上で5.6:1）
   PALE      #FBEAED 体験・料金表のピンクの地 */
const MAIN = "#614B3D";
const ROSE = "#A3553D";
const ROSE_SOFT = "#C77E67";
const BLUSH = "#EDD3C6";
const PALE = "#FBEAED";
const CREAM = "#FDF7F5";
const MAUVE = "#B5978C";
const INK = "#40352F";
const DIM = "#6F5B50";
const LINE = "#F3DFDD";
const PAGE_BG = "#F6E6E3";
const CTA_GRAD = `linear-gradient(135deg, ${ROSE_SOFT} 0%, ${ROSE} 100%)`;
const CTA_SHADOW = "rgba(163,85,61,0.35)";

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
  camera: (
    <>
      <path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z" />
      <circle cx="12" cy="13" r="3.3" />
    </>
  ),
  reformer: (
    <>
      <rect x="3" y="14" width="18" height="3" rx="1" />
      <path d="M5 17v3M19 17v3" />
      <path d="M6 14V9a1 1 0 011-1h4" />
    </>
  ),
  chart: (
    <>
      <rect x="3.5" y="4.5" width="7" height="15" rx="1" />
      <rect x="13.5" y="4.5" width="7" height="15" rx="1" />
      <path d="M7 4.5v15M17 4.5v15M3.5 12h7M13.5 12h7" strokeDasharray="1.4 1.4" />
    </>
  ),
  body: (
    <>
      <circle cx="12" cy="4.8" r="2" />
      <path d="M12 7v8M7.5 9.5h9M12 15l-3 5.5M12 15l3 5.5" />
    </>
  ),
  calendar: (
    <>
      <rect x="4" y="5.5" width="16" height="14.5" rx="1.5" />
      <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M9 15l2.2 2.2L15.2 13" />
    </>
  ),
  chair: (
    <>
      <path d="M6 20v-9h10v9M6 15.5h14M5 11h12" />
      <path d="M8 11V4M14 11V4M6.8 4h2.4M12.8 4h2.4" />
    </>
  ),
};

function Icon({ name, size = 24, color = ROSE }: { name: string; size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      {iconPaths[name]}
    </svg>
  );
}

/* ── shared building blocks ────────────────────────────────────────── */

function Eyebrow({ text, color = MAUVE }: { text: string; color?: string }) {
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
          {nl(n)}
        </p>
      ))}
    </div>
  );
}

function CtaButton({ text, sub, position }: { text: string; sub?: string; position: string }) {
  return (
    <>
      <a
        href={config.ctaUrl}
        target="_blank"
        rel="noopener noreferrer"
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
      </a>
      {sub && <p style={{ textAlign: "center", fontSize: 11.5, color: DIM, margin: "10px 0 0" }}>{sub}</p>}
    </>
  );
}

/** 通常価格の打ち消し表記 */
function Was({ text, color = DIM, fontSize = 12 }: { text: string; color?: string; fontSize?: number }) {
  return <span style={{ fontSize, color, textDecoration: "line-through", textDecorationColor: `${ROSE}AA` }}>{text}</span>;
}

export default function Page() {
  const c = config;
  return (
    <LPShell clientSlug={c.slug} fallback={{ name: c.meta.title, status: c.status }}>
      <div style={{ fontFamily: fontSans, background: PAGE_BG, minHeight: "100vh", color: INK }}>
        <LPCanvas background="#FFFFFF" boxShadow="0 0 30px rgba(97,75,61,0.10)">
          {/* ── header ── */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "12px 18px", background: "#FFFFFF", borderBottom: `1px solid ${LINE}` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.header.logo} alt={c.header.brand} style={{ display: "block", height: 34, width: "auto" }} />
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
            <p style={{ fontFamily: fontGothic, fontSize: 13.5, fontWeight: 700, letterSpacing: "0.04em", color: BLUSH, margin: 0 }}>{c.offerBar.text}</p>
            <p style={{ fontSize: 11, letterSpacing: "0.04em", color: "rgba(255,255,255,0.88)", margin: "3px 0 0" }}>{c.offerBar.sub}</p>
          </div>

          {/* ── FV ── */}
          <section style={{ position: "relative", background: PALE }}>
            <div style={{ position: "relative", height: 300 }}>
              <ImageSlot
                src={c.fv.hero.src}
                placeholder={c.fv.hero.placeholder}
                objectPosition={c.fv.hero.position ?? "center"}
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", background: BLUSH }}
              />
              <div style={{ position: "absolute", inset: "0 0 -1px", background: `linear-gradient(180deg, rgba(251,234,237,0) 55%, rgba(251,234,237,0.9) 88%, ${PALE} 100%)` }} />
            </div>
            <div style={{ position: "relative", padding: "0 22px 30px", marginTop: -34 }}>
              <span style={{ display: "inline-flex", padding: "5px 14px", borderRadius: 999, background: MAIN, color: "#FFFFFF", fontSize: 11, fontWeight: 700, letterSpacing: "0.06em" }}>
                {c.fv.catchTop}
              </span>
              <h1 style={{ fontFamily: fontMincho, fontWeight: 600, fontSize: 22, lineHeight: 1.55, letterSpacing: "0.02em", color: MAIN, margin: "12px 0 0", whiteSpace: "nowrap" }}>
                {c.fv.catchLines[0]}
                <br />
                <span style={{ fontSize: 26, color: ROSE }}>{c.fv.catchLines[1]}</span>
              </h1>
              <p style={{ fontSize: 12.5, lineHeight: 1.85, color: DIM, margin: "10px 0 0" }}>{nl(c.fv.lead)}</p>

              {/* 体験0円カード */}
              <div style={{ marginTop: 16, background: "#FFFFFF", border: `1.5px solid ${ROSE_SOFT}77`, borderRadius: 16, boxShadow: "0 8px 22px rgba(97,75,61,0.10)", padding: "16px 18px 14px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                  <span style={{ padding: "4px 12px", borderRadius: 999, background: PALE, color: MAIN, fontSize: 12, fontWeight: 700 }}>{c.fv.trial.label}</span>
                  <span style={{ padding: "4px 12px", borderRadius: 999, background: `${MAUVE}22`, color: MAIN, fontSize: 12, fontWeight: 700 }}>{c.fv.trial.sub}</span>
                </div>
                <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 10, marginTop: 8 }}>
                  <span style={{ marginBottom: 14 }}>
                    <Was text={c.fv.trial.was} fontSize={13} />
                    <span style={{ fontSize: 14, color: ROSE, marginLeft: 6 }}>▶</span>
                  </span>
                  <span style={{ fontFamily: fontDisplay, fontStyle: "italic", fontWeight: 700, fontSize: 72, lineHeight: 1, color: ROSE }}>{c.fv.trial.price}</span>
                  <span style={{ fontFamily: fontMincho, fontSize: 26, fontWeight: 600, color: MAIN, marginBottom: 6 }}>{c.fv.trial.unit}</span>
                </div>
              </div>

              {/* 月会費フック */}
              <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 12, background: "#FFFFFF", border: `1px solid ${LINE}`, borderRadius: 14, padding: "12px 14px" }}>
                <span style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", width: 44, height: 44, borderRadius: "50%", background: PALE }}>
                  <Icon name={c.fv.hook.icon} size={24} color={ROSE} />
                </span>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ display: "inline-flex", padding: "2px 10px", borderRadius: 999, background: MAIN, color: "#FFFFFF", fontSize: 10, fontWeight: 700, letterSpacing: "0.06em" }}>
                      {c.fv.hook.label}
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: DIM }}>{c.fv.hook.condition}</span>
                  </div>
                  <p style={{ display: "flex", alignItems: "baseline", gap: 6, fontFamily: fontGothic, fontWeight: 700, lineHeight: 1.4, color: MAIN, margin: "4px 0 0", whiteSpace: "nowrap" }}>
                    <Was text={c.fv.hook.was} fontSize={12.5} />
                    <span style={{ fontSize: 12, color: ROSE }}>▶</span>
                    <span style={{ fontSize: 20, fontWeight: 800, color: ROSE }}>{c.fv.hook.price}</span>
                  </p>
                </div>
              </div>

              {/* 期間限定オファー（月会費無料など）。条件は fv.notes */}
              {c.fv.campaign && (
                <div style={{ marginTop: 10, borderRadius: 14, background: ROSE, color: "#FFFFFF", padding: "12px 14px 13px", textAlign: "center", boxShadow: "0 6px 16px rgba(163,85,61,0.22)" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                    <span style={{ display: "inline-flex", padding: "2px 10px", borderRadius: 999, background: "#FFFFFF", color: ROSE, fontSize: 10.5, fontWeight: 700, letterSpacing: "0.06em" }}>
                      {c.fv.campaign.label}
                    </span>
                    <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.04em" }}>{c.fv.campaign.chip}</span>
                  </div>
                  <p style={{ fontSize: 11.5, fontWeight: 700, color: "rgba(255,255,255,0.9)", margin: "6px 0 0" }}>{c.fv.campaign.lead}</p>
                  <p style={{ fontFamily: fontGothic, fontSize: 21, fontWeight: 800, letterSpacing: "0.04em", lineHeight: 1.35, margin: "1px 0 0", whiteSpace: "nowrap" }}>
                    {c.fv.campaign.main}
                    {c.fv.campaign.mark && <span style={{ fontSize: 11, fontWeight: 700, marginLeft: 2, verticalAlign: "super" }}>{c.fv.campaign.mark}</span>}
                  </p>
                </div>
              )}

              {/* tags */}
              <div style={{ display: "flex", gap: 6, marginTop: 12 }}>
                {c.fv.tags.map((t) => (
                  <span
                    key={t}
                    style={{
                      flex: "1 1 auto",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "8px 4px",
                      borderRadius: 999,
                      border: `1px solid ${MAUVE}88`,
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

          {/* ── 実績（出典・時点は注釈） ── */}
          <section style={{ background: MAIN, padding: "28px 22px 22px" }}>
            <p style={{ textAlign: "center", fontFamily: fontMincho, fontSize: 15, fontWeight: 600, letterSpacing: "0.08em", color: "#FFFFFF", margin: 0 }}>{c.stats.heading}</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 16 }}>
              {c.stats.items.map((s) => (
                <div key={s.pre} style={{ textAlign: "center", padding: "14px 6px", borderRadius: 14, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.16)" }}>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.85)", whiteSpace: "nowrap" }}>{s.pre}</div>
                  <div style={{ marginTop: 4 }}>
                    <span style={{ fontFamily: fontDisplay, fontStyle: "italic", fontWeight: 700, fontSize: 36, lineHeight: 1, color: BLUSH }}>{s.num}</span>
                    <span style={{ fontFamily: fontMincho, fontSize: 16, color: "#FFFFFF", marginLeft: 3 }}>{s.unit}</span>
                  </div>
                </div>
              ))}
            </div>
            <p style={{ textAlign: "center", fontSize: 12, fontWeight: 700, color: "#FFFFFF", margin: "14px 0 0", padding: "9px 10px", borderRadius: 999, border: "1px solid rgba(255,255,255,0.22)" }}>{c.stats.opened}</p>
            <Notes items={c.stats.notes} color="rgba(255,255,255,0.7)" />
          </section>

          {/* ── worry ── */}
          <section style={{ padding: "44px 22px 40px", background: "#FFFFFF" }}>
            <SectionHeading text={c.worry.heading} />
            <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 10 }}>
              {c.worry.items.map((w) => (
                <div key={w} style={{ display: "flex", alignItems: "center", gap: 12, background: PALE, borderRadius: 12, padding: "13px 16px" }}>
                  <span style={{ flexShrink: 0, width: 24, height: 24, borderRadius: "50%", background: ROSE_SOFT, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Icon name="check" size={14} color="#FFFFFF" />
                  </span>
                  <span style={{ fontSize: 13.5, fontWeight: 500, lineHeight: 1.6, color: INK }}>{w}</span>
                </div>
              ))}
            </div>
            <p style={{ textAlign: "center", fontFamily: fontMincho, fontSize: 19, fontWeight: 600, lineHeight: 1.7, color: MAIN, margin: "26px 0 0" }}>
              {c.worry.closingPre}
              <br />
              <span style={{ whiteSpace: "nowrap", color: ROSE, background: `linear-gradient(transparent 62%, ${BLUSH} 62%)` }}>{c.worry.closingHighlight}</span>
            </p>
          </section>

          {/* ── 体験オファー ── */}
          <section style={{ padding: "44px 22px 46px", background: PALE }}>
            <Eyebrow text={c.trial.eyebrow} />
            <h2 style={{ fontFamily: fontMincho, fontWeight: 600, fontSize: 23, letterSpacing: "0.04em", lineHeight: 1.5, color: MAIN, margin: 0, textAlign: "center" }}>
              {c.trial.headingPre}
              <br />
              <Was text={c.trial.was} fontSize={14} />
              <span style={{ fontSize: 14, color: ROSE, margin: "0 6px" }}>▶</span>
              <span style={{ fontSize: 32, color: ROSE }}>{c.trial.headingHighlight}</span>
            </h2>
            <p style={{ textAlign: "center", fontSize: 12.5, lineHeight: 1.95, color: DIM, margin: "16px 0 0" }}>{nl(c.trial.lead)}</p>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 22 }}>
              {c.trial.photos.map((p) => (
                <ImageSlot key={p.placeholder} src={p.src} placeholder={p.placeholder} objectPosition={p.position ?? "center"} radius={14} style={{ width: "100%", height: 130, background: BLUSH }} />
              ))}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 18 }}>
              {c.trial.items.map((item) => (
                <div key={item.title} style={{ display: "flex", gap: 14, background: "#FFFFFF", borderRadius: 14, border: `1px solid ${LINE}`, padding: "16px 16px" }}>
                  <span style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", width: 46, height: 46, borderRadius: "50%", background: PALE, border: `1px solid ${BLUSH}` }}>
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

          {/* ── 新春キャンペーン・料金 ── */}
          <section style={{ padding: "0 0 46px", background: CREAM }}>
            <div style={{ background: MAIN, textAlign: "center", padding: "16px 20px 14px" }}>
              <div style={{ fontFamily: fontDisplay, fontStyle: "italic", fontWeight: 700, fontSize: 26, color: BLUSH, lineHeight: 1.1 }}>{c.campaign.ribbonEn}</div>
              <div style={{ fontFamily: fontMincho, fontSize: 14, fontWeight: 600, letterSpacing: "0.14em", color: "#FFFFFF", marginTop: 5 }}>{c.campaign.ribbonJa}</div>
            </div>

            <div style={{ padding: "26px 22px 0" }}>
              <h2 style={{ fontFamily: fontMincho, fontWeight: 600, fontSize: 22, letterSpacing: "0.04em", lineHeight: 1.55, color: MAIN, margin: 0, textAlign: "center" }}>
                {nl(c.campaign.heading)}
              </h2>

              {/* 体験0円・月会費無料・入会金0円・くじ引き */}
              <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 20 }}>
                {c.campaign.offers.map((o) => (
                  <div key={o.label} style={{ display: "flex", alignItems: "center", gap: 14, background: "#FFFFFF", border: `1.5px solid ${ROSE_SOFT}77`, borderRadius: 14, padding: "16px 16px", boxShadow: "0 4px 14px rgba(163,85,61,0.10)" }}>
                    <span style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", width: 56, height: 56, borderRadius: "50%", background: CTA_GRAD, color: "#FFFFFF", fontFamily: fontMincho, fontSize: o.label.length > 3 ? 12 : 15, fontWeight: 700, whiteSpace: "nowrap" }}>
                      {o.label}
                    </span>
                    <div style={{ flex: 1 }}>
                      {o.was ? <Was text={o.was} fontSize={12.5} /> : <span style={{ fontSize: 11.5, color: DIM }}>{o.lead}</span>}
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 2, whiteSpace: "nowrap" }}>
                        <span style={{ fontFamily: fontGothic, fontSize: o.main.length > 5 ? 20 : 30, fontWeight: 800, color: ROSE, lineHeight: 1.2 }}>{o.main}</span>
                        <span style={{ padding: "3px 9px", borderRadius: 6, background: MAIN, color: "#FFFFFF", fontSize: 12, fontWeight: 700 }}>{o.chip}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* 月会費・入会金 */}
              <p style={{ textAlign: "center", fontFamily: fontMincho, fontSize: 15, fontWeight: 600, color: MAIN, margin: "24px 0 0" }}>{c.campaign.plansHeading}</p>
              <div style={{ marginTop: 12, background: "#FFFFFF", borderRadius: 14, border: `1px solid ${LINE}`, overflow: "hidden" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1.15fr 1fr 1.1fr", background: PALE, fontSize: 11, fontWeight: 700, color: DIM, padding: "8px 14px" }}>
                  {c.campaign.plansColumns.map((col, i) => (
                    <span key={col} style={{ textAlign: i === 0 ? "left" : "right" }}>{col}</span>
                  ))}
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
                      background: p.tag ? `${PALE}99` : "#FFFFFF",
                    }}
                  >
                    <span style={{ fontFamily: fontGothic, fontSize: 13.5, fontWeight: 700, color: MAIN, display: "flex", flexDirection: "column", gap: 3 }}>
                      {p.name}
                      {p.tag && (
                        <span style={{ alignSelf: "flex-start", padding: "1px 8px", borderRadius: 999, background: ROSE, color: "#FFFFFF", fontSize: 10, fontWeight: 700 }}>{p.tag}</span>
                      )}
                    </span>
                    <span style={{ textAlign: "right" }}>{p.was && <Was text={p.was} fontSize={12} />}</span>
                    <span style={{ textAlign: "right", fontFamily: fontGothic, fontSize: p.was ? 20 : 15, fontWeight: 800, color: p.was ? ROSE : MAIN }}>{p.now}</span>
                  </div>
                ))}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "13px 14px", borderTop: `1px solid ${LINE}` }}>
                  <span style={{ fontFamily: fontGothic, fontSize: 13.5, fontWeight: 700, color: MAIN }}>{c.campaign.entry.name}</span>
                  <span style={{ fontFamily: fontGothic, fontSize: 15, fontWeight: 800, color: MAIN }}>{c.campaign.entry.price}</span>
                </div>
              </div>

              {/* 1回あたり */}
              <div style={{ marginTop: 14, borderRadius: 14, background: MAIN, padding: "16px 16px 14px", textAlign: "center" }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: BLUSH, margin: 0 }}>{c.campaign.perLesson.label}</p>
                <p style={{ fontSize: 11.5, color: "rgba(255,255,255,0.88)", margin: "4px 0 0" }}>{c.campaign.perLesson.formula}</p>
                <div style={{ marginTop: 6, display: "flex", alignItems: "baseline", justifyContent: "center", gap: 4 }}>
                  <span style={{ fontSize: 13, color: "#FFFFFF" }}>1回あたり</span>
                  <span style={{ display: "inline-flex", alignItems: "baseline", padding: "2px 12px", borderRadius: 8, background: "#FFFFFF", marginLeft: 4 }}>
                    <span style={{ fontFamily: fontGothic, fontSize: 30, fontWeight: 800, color: ROSE, lineHeight: 1.15 }}>{c.campaign.perLesson.price}</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: ROSE, marginLeft: 2 }}>{c.campaign.perLesson.unit}</span>
                  </span>
                </div>
              </div>

              <Notes items={c.campaign.notes} />
              <CtaButton text={c.campaign.ctaText} position="campaign" />
            </div>
          </section>

          {/* ── メソッド: 見た目痩せのマシンピラティス ── */}
          <section style={{ padding: "44px 22px 44px", background: "#FFFFFF" }}>
            <Eyebrow text={c.method.eyebrow} />
            <SectionHeading text={c.method.heading} />
            <ImageSlot src={c.method.img.src} placeholder={c.method.img.placeholder} objectPosition={c.method.img.position ?? "center"} radius={16} style={{ width: "100%", height: c.method.img.height ?? 210, background: BLUSH, marginTop: 22 }} />
            <p style={{ fontSize: 13, lineHeight: 2, color: INK, margin: "18px 0 0" }}>{c.method.body}</p>

            {/* お悩み */}
            <p style={{ textAlign: "center", fontFamily: fontMincho, fontSize: 15, fontWeight: 600, color: MAIN, margin: "24px 0 0" }}>{c.method.focusHeading}</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 12 }}>
              {c.method.focus.map((f) => (
                <div key={f.title} style={{ textAlign: "center", background: PALE, borderRadius: 14, padding: "14px 4px 12px" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 26, height: 26, borderRadius: "50%", background: MAIN }}>
                    <Icon name="check" size={14} color={BLUSH} />
                  </span>
                  <div style={{ fontFamily: fontMincho, fontSize: 15.5, fontWeight: 700, color: ROSE, marginTop: 6, whiteSpace: "nowrap" }}>{f.title}</div>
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

          {/* ── 選ばれる5つの理由 ── */}
          <section style={{ padding: "44px 22px 50px", background: PALE }}>
            <Eyebrow text="REASON" />
            <SectionHeading text={c.reasons.heading} fontSize={22} />
            {c.reasons.items.map((item) => (
              <div key={item.num} style={{ marginTop: 34 }}>
                <div style={{ position: "relative" }}>
                  <ImageSlot src={item.img.src} placeholder={item.img.placeholder} objectPosition={item.img.position ?? "center"} radius={16} style={{ width: "100%", height: item.img.height ?? 200, background: BLUSH }} />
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
                      boxShadow: "0 4px 10px rgba(97,75,61,0.3)",
                    }}
                  >
                    <span style={{ fontFamily: fontDisplay, fontStyle: "italic", fontWeight: 700, fontSize: 16, color: BLUSH }}>{item.num}</span>
                  </span>
                </div>
                <h3 style={{ fontFamily: fontMincho, fontWeight: 600, fontSize: 18, lineHeight: 1.65, letterSpacing: "0.02em", margin: "16px 0 0", color: MAIN, textAlign: "center" }}>
                  {nl(item.title)}
                </h3>
                <div style={{ width: 36, height: 2, background: ROSE_SOFT, margin: "12px auto 0", borderRadius: 2 }} />
                <p style={{ fontSize: 12.5, lineHeight: 1.95, color: INK, margin: "14px 0 0" }}>{item.body}</p>
                {item.note && <p style={{ fontSize: 11, lineHeight: 1.7, color: DIM, margin: "8px 0 0" }}>{item.note}</p>}
              </div>
            ))}
            <CtaButton text={c.reasons.ctaText} sub={c.reasons.ctaSub} position="reasons" />
          </section>

          {/* ── お客様の声（Googleクチコミ） ── */}
          <section style={{ padding: "44px 22px 44px", background: "#FFFFFF" }}>
            <Eyebrow text="VOICE" />
            <SectionHeading text={c.voices.heading} />
            <div style={{ background: PALE, borderRadius: 16, padding: "20px 18px", marginTop: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <span style={{ padding: "4px 12px", borderRadius: 999, background: MAIN, color: "#FFFFFF", fontSize: 11, fontWeight: 700 }}>{c.voices.quote.meta}</span>
                <span style={{ fontSize: 11.5, color: DIM }}>{c.voices.quote.source}</span>
              </div>
              <p style={{ fontFamily: fontMincho, fontSize: 15, fontWeight: 600, lineHeight: 1.95, color: MAIN, margin: "12px 0 0" }}>「{c.voices.quote.text}」</p>
            </div>
            <p style={{ textAlign: "center", fontSize: 12.5, fontWeight: 700, color: MAIN, margin: "24px 0 0" }}>{c.voices.topicsHeading}</p>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, marginTop: 10 }}>
              {c.voices.topics.map((topic) => (
                <span key={topic} style={{ padding: "7px 14px", borderRadius: 999, background: "#FFFFFF", border: `1px solid ${ROSE_SOFT}77`, color: MAIN, fontSize: 12, fontWeight: 500 }}>
                  {topic}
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
                    <span style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: "50%", background: MAIN, color: BLUSH, fontFamily: fontDisplay, fontStyle: "italic", fontWeight: 700, fontSize: 17 }}>
                      {s.num}
                    </span>
                    {i < c.flow.steps.length - 1 && <span style={{ width: 2, flex: 1, background: `${ROSE_SOFT}55`, margin: "6px 0" }} />}
                  </div>
                  <div style={{ paddingBottom: i < c.flow.steps.length - 1 ? 24 : 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                      <h3 style={{ fontFamily: fontGothic, fontSize: 15, fontWeight: 700, color: MAIN, margin: 0 }}>{s.title}</h3>
                    </div>
                    <p style={{ fontSize: 12.5, lineHeight: 1.85, color: DIM, margin: "6px 0 0" }}>{s.body}</p>
                  </div>
                </div>
              ))}
            </div>
            <Notes items={c.flow.notes} />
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
            <div style={{ marginTop: 24, borderRadius: 16, overflow: "hidden", background: "#FFFFFF", border: `1px solid ${LINE}`, boxShadow: "0 4px 16px rgba(97,75,61,0.08)" }}>
              <ImageSlot src={c.access.store.img.src} placeholder={c.access.store.img.placeholder} objectPosition={c.access.store.img.position ?? "center"} style={{ width: "100%", height: 190, background: BLUSH }} />
              <div style={{ padding: "20px 20px 22px" }}>
                <h3 style={{ fontFamily: fontMincho, fontWeight: 600, fontSize: 18, letterSpacing: "0.06em", margin: 0, color: MAIN }}>{c.access.store.name}</h3>
                <p style={{ fontSize: 12.5, lineHeight: 2, color: INK, margin: "10px 0 0" }}>
                  {c.access.store.zip}
                  <br />
                  {c.access.store.address}
                  <br />
                  <b style={{ color: MAIN }}>{c.access.store.hours}</b>（{c.access.store.hoursNote}）｜{c.access.store.holiday}
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 8 }}>
                  {c.access.store.routes.map((r) => (
                    <p key={r} style={{ fontSize: 12, lineHeight: 1.7, color: DIM, margin: 0 }}>
                      {r}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ── 予約導線（hacomono の桜町店の予約ページへ誘導） ── */}
          <section id="reserve" style={{ padding: "44px 22px 50px", background: "#FFFFFF" }}>
            <Eyebrow text="RESERVATION" />
            <SectionHeading text={c.reserve.heading} />
            <p style={{ textAlign: "center", fontSize: 12.5, lineHeight: 2, color: DIM, margin: "16px 0 0" }}>{nl(c.reserve.lead)}</p>
            <div style={{ display: "flex", justifyContent: "center", gap: 10, margin: "18px 0 0" }}>
              {c.sticky.offers.map((o) => (
                <span key={o.label} style={{ display: "inline-flex", alignItems: "baseline", gap: 6, padding: "8px 16px", borderRadius: 12, border: `1.5px solid ${ROSE_SOFT}88`, background: PALE }}>
                  <span style={{ fontSize: 11, color: DIM }}>{o.label}</span>
                  <span style={{ fontFamily: fontGothic, fontWeight: 800, fontSize: 18, color: ROSE }}>{o.value}</span>
                </span>
              ))}
            </div>
            <CtaButton text={c.reserve.ctaText} sub={c.reserve.note} position="reserve" />
          </section>

          {/* ── footer ── */}
          <footer style={{ background: MAIN, padding: "26px 22px 30px", textAlign: "center" }}>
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
        href={c.ctaUrl}
        buttonText={c.sticky.buttonText}
        showAfter={560}
        buttonGradient={CTA_GRAD}
        shadowColor={CTA_SHADOW}
        borderColor="rgba(199,126,103,0.4)"
        offers={c.sticky.offers.map((o) => (
          <span key={o.label} style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
            <span style={{ fontSize: 11, color: DIM }}>{o.label}</span>
            <span style={{ fontFamily: fontGothic, fontWeight: 800, fontSize: 16, lineHeight: 1, color: ROSE }}>{o.value}</span>
          </span>
        ))}
      />
      <ReserveTracker reserveUrl={c.ctaUrl} />
    </LPShell>
  );
}
