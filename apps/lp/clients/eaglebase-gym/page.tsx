import { Fragment, type ReactNode } from "react";
import LPShell from "@/components/LPShell";
import LPCanvas from "@/components/LPCanvas";
import ImageSlot from "@/components/ImageSlot";
import StickyFooterCTA from "@/components/StickyFooterCTA";
import LPForm from "@/components/LPForm";
import FaqAccordion from "./FaqAccordion";
import ReserveTracker from "./ReserveTracker";
import config from "./config";

/**
 * EAGLE BASE — パーソナルトレーニング＆マシンピラティス（複数店舗共用LP）。
 *
 * 構成・余白・書体・カードの形は、広告で成果の出ている既存のパーソナルピラティスLP（コピー元はPR本文に記載）を引き継ぎ、
 * 事実・写真・色だけを EAGLE BASE のもの（ヒアリング原稿・公式サイト・素材ドライブ）に入れ替えている。
 * 元LPの会員特典（オンライン）・メッセージ・手ぶら・お客様の声は、該当する資料がないため外した（brief.md）。
 *
 * 設計ルール:
 *   1. 幅390pxの1枚のキャンバス（<LPCanvas>）。vw/vh は使わない（CLAUDE.md §16-17）。
 *      キャンバス外の地色を敷く `minHeight: "100vh"` だけが例外。
 *   2. 全CTAの遷移先は config の `ctaUrl` の1か所。未定の間は空で、リンクなしのボタンとして表示する。
 *      各ボタンの `data-cta` を ReserveTracker が cta_position として送る。ページ内フォームは持たない。
 *   3. 断定・医療的な効果の表現は使わない。数字は公式サイトに出典のあるものだけ。
 */

/* ── design tokens（公式サイトの黒 #111111 × 赤 #ED1D24 × グレーから展開） ──
   MAIN      公式サイトの文字・帯の黒: 見出し・濃色セクションの地
   ROSE      公式サイトの赤を白地で4.5:1以上になるよう濃くしたもの（5.2:1）: 価格・強調の文字
   ROSE_SOFT 公式サイトのボタンの赤そのもの: ボタンの明るい側・細い線
   BLUSH     公式サイトのライトグレー: 黒帯の上の文字・写真枠の地 */
const MAIN = "#111111";
const ROSE = "#D7141B";
const ROSE_SOFT = "#ED1D24";
const BLUSH = "#DADADA";
const PALE = "#F4F4F4";
const CREAM = "#FAFAFA";
const MAUVE = "#9D9D9D";
const INK = "#222222";
const DIM = "#666666";
const LINE = "#E5E5E5";
const PAGE_BG = "#EBEBEB";
const CTA_GRAD = `linear-gradient(135deg, ${ROSE_SOFT} 0%, ${ROSE} 100%)`;
const CTA_SHADOW = "rgba(215,20,27,0.35)";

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
      <path d="M4 5.5h16v10H10l-4.5 3.5v-3.5H4z" />
      <path d="M8 9.5h8M8 12.5h5" />
    </>
  ),
  dumbbell: (
    <>
      <rect x="2.5" y="9" width="3" height="6" rx="0.8" />
      <rect x="5.5" y="7" width="3" height="10" rx="0.8" />
      <rect x="15.5" y="7" width="3" height="10" rx="0.8" />
      <rect x="18.5" y="9" width="3" height="6" rx="0.8" />
      <path d="M8.5 12h7" />
    </>
  ),
  reformer: (
    <>
      <rect x="3" y="14" width="18" height="3" rx="1" />
      <path d="M5 17v3M19 17v3" />
      <path d="M6 14V9a1 1 0 011-1h4" />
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
          {n}
        </p>
      ))}
    </div>
  );
}

/** 遷移先が未定（`ctaUrl` が空）の間は href を付けない。URLを入れると別タブで開くリンクになる。 */
/** 全CTAの遷移先。ctaUrl が空ならページ内の予約フォームへ。 */
const ctaLink = config.ctaUrl ? { href: config.ctaUrl, target: "_blank", rel: "noopener noreferrer" } : { href: "#reserve" };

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
          cursor: "pointer",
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

/** 打ち消しの通常価格表記（根拠のある金額があるときだけ使う） */
function Was({ text, color = DIM, fontSize = 12 }: { text: string; color?: string; fontSize?: number }) {
  return <span style={{ fontSize, color, textDecoration: "line-through", textDecorationColor: `${ROSE}AA` }}>{text}</span>;
}

export default function Page() {
  const c = config;
  return (
    <LPShell clientSlug={c.slug} fallback={{ name: c.meta.title, status: c.status }}>
      {c.ctaUrl && <ReserveTracker reserveUrl={c.ctaUrl} />}
      <div style={{ fontFamily: fontSans, background: PAGE_BG, minHeight: "100vh", color: INK }}>
        <LPCanvas background="#FFFFFF" boxShadow="0 0 30px rgba(17,17,17,0.10)">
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
              <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(244,244,244,0) 55%, rgba(244,244,244,0.9) 88%, ${PALE} 100%)` }} />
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

              {/* 体験価格カード */}
              <div style={{ marginTop: 16, background: "#FFFFFF", border: `1.5px solid ${ROSE_SOFT}77`, borderRadius: 16, boxShadow: "0 8px 22px rgba(17,17,17,0.10)", padding: "16px 18px 14px" }}>
                {c.fv.trial.parts ? (
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                    {c.fv.trial.parts.map((pt, i) => (
                      <Fragment key={pt.name}>
                        {i > 0 && <span style={{ fontSize: 22, fontWeight: 700, color: ROSE, lineHeight: 1 }}>＋</span>}
                        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "8px 6px", borderRadius: 10, background: PALE }}>
                          <span style={{ fontSize: 11.5, fontWeight: 700, lineHeight: 1.35, color: MAIN, textAlign: "center" }}>{nl(pt.name)}</span>
                          <span style={{ fontFamily: fontMincho, fontSize: 22, fontWeight: 700, color: ROSE, lineHeight: 1 }}>{pt.count}</span>
                        </div>
                      </Fragment>
                    ))}
                  </div>
                ) : (
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                    <span style={{ padding: "4px 12px", borderRadius: 999, background: PALE, color: MAIN, fontSize: 12, fontWeight: 700 }}>{c.fv.trial.label}</span>
                    <span style={{ padding: "4px 12px", borderRadius: 999, background: `${MAUVE}22`, color: MAIN, fontSize: 12, fontWeight: 700 }}>{c.fv.trial.sub}</span>
                  </div>
                )}
                <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 10, marginTop: 8 }}>
                  {c.fv.trial.parts && (
                    <span style={{ marginBottom: 12, padding: "5px 12px", borderRadius: 6, background: MAIN, color: "#FFFFFF", fontSize: 15, fontWeight: 700, letterSpacing: "0.06em", lineHeight: 1.2 }}>{c.fv.trial.label}</span>
                  )}
                  {c.fv.trial.was && (
                    <span style={{ marginBottom: 14 }}>
                      <Was text={c.fv.trial.was} fontSize={13} />
                      <span style={{ fontSize: 14, color: ROSE, marginLeft: 6 }}>▶</span>
                    </span>
                  )}
                  <span style={{ fontFamily: fontDisplay, fontStyle: "italic", fontWeight: 700, fontSize: 72, lineHeight: 1, color: ROSE }}>{c.fv.trial.price}</span>
                  <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", marginBottom: 6 }}>
                    {c.fv.trial.tax && <span style={{ fontSize: 11, fontWeight: 700, color: DIM, lineHeight: 1.2 }}>{c.fv.trial.tax}</span>}
                    <span style={{ fontFamily: fontMincho, fontSize: 26, fontWeight: 600, color: MAIN, lineHeight: 1.2 }}>{c.fv.trial.unit}</span>
                  </span>
                </div>
                {c.fv.bonus && (
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 10, paddingTop: 10, borderTop: `1px dashed ${LINE}` }}>
                    <span style={{ padding: "3px 9px", borderRadius: 4, background: ROSE, color: "#FFFFFF", fontSize: 11, fontWeight: 700, letterSpacing: "0.04em", lineHeight: 1.3 }}>{c.fv.bonus.badge}</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: MAIN }}>{c.fv.bonus.label}</span>
                    {c.fv.bonus.was && (
                      <span>
                        <Was text={c.fv.bonus.was} fontSize={13} />
                        <span style={{ fontSize: 12, color: ROSE, marginLeft: 5 }}>▶</span>
                      </span>
                    )}
                    <span style={{ display: "inline-flex", alignItems: "baseline" }}>
                      <span style={{ fontFamily: fontGothic, fontSize: 28, fontWeight: 800, color: ROSE, lineHeight: 1 }}>{c.fv.bonus.price}</span>
                      <span style={{ fontSize: 15, fontWeight: 700, color: ROSE, marginLeft: 1 }}>{c.fv.bonus.unit}</span>
                    </span>
                  </div>
                )}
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

          {/* ── 運営実績（出典: 公式サイト） ── */}
          <section style={{ background: MAIN, padding: "28px 22px 22px" }}>
            <p style={{ textAlign: "center", fontFamily: fontMincho, fontSize: 15, fontWeight: 600, letterSpacing: "0.08em", color: "#FFFFFF", margin: 0 }}>{c.stats.heading}</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 16 }}>
              {c.stats.items.map((s) => (
                <div key={s.pre} style={{ textAlign: "center", padding: "14px 6px", borderRadius: 14, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.16)" }}>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.85)", whiteSpace: "nowrap" }}>{s.pre}</div>
                  <div style={{ marginTop: 4 }}>
                    <span style={{ fontFamily: fontDisplay, fontStyle: "italic", fontWeight: 700, fontSize: 36, lineHeight: 1, color: BLUSH }}>{s.num}</span>
                    <span style={{ fontFamily: fontMincho, fontSize: 16, color: "#FFFFFF", marginLeft: 3 }}>{s.unit}</span>
                    <span style={{ fontFamily: fontMincho, fontSize: 13, color: "rgba(255,255,255,0.9)", marginLeft: 2 }}>{s.post}</span>
                  </div>
                </div>
              ))}
            </div>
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
              {c.trial.was && (
                <>
                  <Was text={c.trial.was} fontSize={14} />
                  <span style={{ fontSize: 14, color: ROSE, margin: "0 6px" }}>▶</span>
                </>
              )}
              <span style={{ fontSize: 32, color: ROSE }}>{c.trial.headingHighlight}</span>
              {c.trial.headingTax && <span style={{ fontSize: 13, color: DIM }}>{c.trial.headingTax}</span>}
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

          {/* ── 料金（入会金はキャンペーンで0円） ── */}
          <section style={{ padding: "0 0 46px", background: CREAM }}>
            <div style={{ background: MAIN, textAlign: "center", padding: "16px 20px 14px" }}>
              <div style={{ fontFamily: fontDisplay, fontStyle: "italic", fontWeight: 700, fontSize: 26, color: BLUSH, lineHeight: 1.1 }}>{c.price.ribbonEn}</div>
              <div style={{ fontFamily: fontMincho, fontSize: 14, fontWeight: 600, letterSpacing: "0.14em", color: "#FFFFFF", marginTop: 5 }}>{c.price.ribbonJa}</div>
            </div>

            <div style={{ padding: "26px 22px 0" }}>
              <h2 style={{ fontFamily: fontMincho, fontWeight: 600, fontSize: 22, letterSpacing: "0.04em", lineHeight: 1.55, color: MAIN, margin: 0, textAlign: "center" }}>
                {nl(c.price.heading)}
              </h2>

              {/* プラン料金 */}
              <p style={{ textAlign: "center", fontFamily: fontMincho, fontSize: 15, fontWeight: 600, color: MAIN, margin: "22px 0 0" }}>{c.price.plansHeading}</p>
              <div style={{ marginTop: 12, background: "#FFFFFF", borderRadius: 14, border: `1px solid ${LINE}`, overflow: "hidden" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1.15fr 1fr 1.1fr", background: PALE, fontSize: 11, fontWeight: 700, color: DIM, padding: "8px 14px" }}>
                  <span>プラン</span>
                  <span style={{ textAlign: "right" }}>回数</span>
                  <span style={{ textAlign: "right" }}>料金（税込）</span>
                </div>
                {c.price.plans.map((p) => (
                  <div
                    key={p.name}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1.15fr 1fr 1.1fr",
                      alignItems: "center",
                      padding: "13px 14px",
                      borderTop: `1px solid ${LINE}`,
                      background: p.badge ? `${BLUSH}66` : "#FFFFFF",
                    }}
                  >
                    <span style={{ fontFamily: fontGothic, fontSize: 13.5, fontWeight: 700, color: MAIN, display: "flex", flexDirection: "column", gap: 3 }}>
                      {p.name}
                      {p.badge && (
                        <span style={{ alignSelf: "flex-start", padding: "1px 8px", borderRadius: 999, background: ROSE, color: "#FFFFFF", fontSize: 10, fontWeight: 700, whiteSpace: "nowrap" }}>{p.badge}</span>
                      )}
                    </span>
                    <span style={{ textAlign: "right", fontSize: 12, color: DIM }}>{p.count}</span>
                    <span style={{ textAlign: "right", fontFamily: fontGothic, fontSize: 17, fontWeight: 800, color: ROSE, whiteSpace: "nowrap" }}>{p.price}</span>
                  </div>
                ))}
              </div>

              {/* 1回あたり */}
              <div style={{ marginTop: 14, borderRadius: 14, background: MAIN, padding: "16px 16px 14px", textAlign: "center" }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: BLUSH, margin: 0 }}>{c.price.perLesson.label}</p>
                <p style={{ fontSize: 11.5, color: "rgba(255,255,255,0.88)", margin: "4px 0 0" }}>{c.price.perLesson.formula}</p>
                <div style={{ marginTop: 6, display: "flex", alignItems: "baseline", justifyContent: "center", gap: 4 }}>
                  <span style={{ fontSize: 13, color: "#FFFFFF" }}>1回あたり</span>
                  <span style={{ display: "inline-flex", alignItems: "baseline", padding: "2px 12px", borderRadius: 8, background: "#FFFFFF", marginLeft: 4 }}>
                    <span style={{ fontFamily: fontGothic, fontSize: 30, fontWeight: 800, color: ROSE, lineHeight: 1.15 }}>{c.price.perLesson.price}</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: ROSE, marginLeft: 2 }}>{c.price.perLesson.unit}</span>
                  </span>
                </div>
                <p style={{ fontSize: 10.5, color: "rgba(255,255,255,0.75)", margin: "8px 0 0" }}>{c.price.perLesson.note}</p>
              </div>

              {/* 入会金 */}
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 14, background: "#FFFFFF", border: `1px solid ${LINE}`, borderRadius: 14, padding: "14px 16px" }}>
                <span style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", width: 56, height: 56, borderRadius: "50%", background: PALE, color: MAIN, fontFamily: fontMincho, fontSize: 14, fontWeight: 600 }}>
                  {c.price.entry.label}
                </span>
                <div>
                  {c.price.entry.badge && (
                    <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: 4, background: ROSE, color: "#FFFFFF", fontSize: 10.5, fontWeight: 700, letterSpacing: "0.04em", lineHeight: 1.35 }}>{c.price.entry.badge}</span>
                  )}
                  <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: c.price.entry.badge ? 4 : 0 }}>
                    {c.price.entry.was && (
                      <span>
                        <Was text={c.price.entry.was} fontSize={13} />
                        <span style={{ fontSize: 12, color: ROSE, marginLeft: 5 }}>▶</span>
                      </span>
                    )}
                    <span style={{ fontFamily: fontGothic, fontSize: 26, fontWeight: 800, color: c.price.entry.was ? ROSE : MAIN, lineHeight: 1.1 }}>{c.price.entry.value}</span>
                    <span style={{ fontSize: 11, color: DIM }}>{c.price.entry.note}</span>
                  </div>
                </div>
              </div>

              <Notes items={c.price.notes} />
              <CtaButton text={c.price.ctaText} position="price" />
            </div>
          </section>

          {/* ── メソッド: 筋トレ×マシンピラティス ── */}
          <section style={{ padding: "44px 22px 44px", background: "#FFFFFF" }}>
            <Eyebrow text={c.method.eyebrow} />
            <SectionHeading text={c.method.heading} />
            <ImageSlot src={c.method.img.src} placeholder={c.method.img.placeholder} objectPosition={c.method.img.position ?? "center"} radius={16} style={{ width: "100%", height: c.method.img.height ?? 210, background: BLUSH, marginTop: 22 }} />
            <p style={{ fontSize: 13, lineHeight: 2, color: INK, margin: "18px 0 0" }}>{c.method.body}</p>

            {/* 目的別トレーニング */}
            <p style={{ textAlign: "center", fontFamily: fontMincho, fontSize: 15, fontWeight: 600, color: MAIN, margin: "24px 0 0" }}>{c.method.focusHeading}</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 12 }}>
              {c.method.focus.map((f) => (
                <div key={f.title} style={{ textAlign: "center", background: PALE, borderRadius: 14, padding: "14px 4px 12px" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 26, height: 26, borderRadius: "50%", background: MAIN, color: BLUSH, fontFamily: fontDisplay, fontStyle: "italic", fontWeight: 700, fontSize: 12 }}>
                    {f.rank}
                  </span>
                  <div style={{ fontFamily: fontMincho, fontSize: 16, fontWeight: 700, color: ROSE, marginTop: 6 }}>{f.title}</div>
                  <div style={{ fontSize: 10.5, lineHeight: 1.5, color: DIM, marginTop: 3, padding: "0 4px" }}>{f.area}</div>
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
                    <p style={{ fontSize: 11.5, lineHeight: 1.7, color: DIM, margin: "3px 0 0" }}>{p.desc}</p>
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
                      boxShadow: "0 4px 10px rgba(17,17,17,0.3)",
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

          {/* ── 体験の流れ ── */}
          <section style={{ padding: "44px 22px 44px", background: "#FFFFFF" }}>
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
                      <span style={{ padding: "2px 9px", borderRadius: 999, background: "#FFFFFF", border: `1px solid ${ROSE_SOFT}77`, color: ROSE, fontSize: 11, fontWeight: 700 }}>{s.time}</span>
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

          {/* ── 店舗案内（複数店舗共用LPのため全店一覧） ── */}
          <section id="access" style={{ padding: "44px 22px 46px", background: PALE }}>
            <Eyebrow text="ACCESS" />
            <SectionHeading text={c.access.heading} />
            <div style={{ marginTop: 24, borderRadius: 16, overflow: "hidden", background: "#FFFFFF", border: `1px solid ${LINE}`, boxShadow: "0 4px 16px rgba(17,17,17,0.08)" }}>
              <ImageSlot src={c.access.img.src} placeholder={c.access.img.placeholder} objectPosition={c.access.img.position ?? "center"} style={{ width: "100%", height: 190, background: BLUSH }} />
              <div style={{ padding: "20px 20px 22px" }}>
                <h3 style={{ fontFamily: fontMincho, fontWeight: 600, fontSize: 18, letterSpacing: "0.06em", margin: 0, color: MAIN }}>{c.access.name}</h3>
                <p style={{ fontSize: 12.5, lineHeight: 2, color: INK, margin: "10px 0 0" }}>
                  {nl(c.access.lead)}
                  <br />
                  <b style={{ color: MAIN }}>{c.access.hours}</b>
                  <br />
                  {c.access.holiday}
                </p>
                {c.access.areas.map((area) => (
                  <div key={area.area} style={{ marginTop: 18 }}>
                    <p style={{ fontFamily: fontMincho, fontSize: 14, fontWeight: 600, letterSpacing: "0.08em", color: MAIN, margin: 0, paddingBottom: 6, borderBottom: `1px solid ${LINE}` }}>
                      {area.area}エリア
                    </p>
                    <div style={{ display: "flex", flexDirection: "column" }}>
                      {area.stores.map((s) => (
                        <div key={s.name} style={{ padding: "8px 0", borderBottom: `1px solid ${LINE}` }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <span style={{ fontFamily: fontGothic, fontSize: 13, fontWeight: 700, color: MAIN }}>{s.name}</span>
                            {s.badge && (
                              <span style={{ padding: "1px 7px", borderRadius: 999, border: `1px solid ${ROSE_SOFT}`, color: ROSE, fontSize: 9.5, fontWeight: 700, whiteSpace: "nowrap" }}>{s.badge}</span>
                            )}
                          </div>
                          <p style={{ fontSize: 11.5, lineHeight: 1.6, color: DIM, margin: "2px 0 0" }}>{s.route}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                <Notes items={c.access.notes} />
              </div>
            </div>
          </section>

          {/* ── 予約フォーム（全CTAの遷移先。ctaUrl を入れたときだけ外部予約のボタンに切り替わる） ── */}
          <section id="reserve" style={{ padding: "44px 22px 50px", background: "#FFFFFF", scrollMarginTop: 8 }}>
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
            {c.ctaUrl ? (
              <CtaButton text={c.reserve.ctaText} sub={c.reserve.note} position="reserve" />
            ) : (
              <div>
                <LPForm
                  clientSlug={c.slug}
                  accent={ROSE}
                  fields={c.reserve.form.fields}
                  submitLabel={c.reserve.form.submitLabel}
                  submitStyle={{ background: CTA_GRAD, boxShadow: `0 10px 22px ${CTA_SHADOW}` }}
                  microcopy={c.reserve.form.microcopy}
                  disclaimer={c.reserve.form.disclaimer}
                  errorMessage={c.reserve.form.errorMessage}
                  thanksHref={`/${c.slug}/thanks`}
                />
              </div>
            )}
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
        href={c.ctaUrl || "#reserve"}
        anchor={c.ctaUrl ? undefined : "#reserve"}
        buttonText={c.sticky.buttonText}
        showAfter={560}
        buttonGradient={CTA_GRAD}
        shadowColor={CTA_SHADOW}
        borderColor="rgba(237,29,36,0.4)"
        offers={c.sticky.offers.map((o) => (
          <span key={o.label} style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
            <span style={{ fontSize: 11, color: DIM }}>{o.label}</span>
            <span style={{ fontFamily: fontGothic, fontWeight: 800, fontSize: 16, lineHeight: 1, color: ROSE }}>{o.value}</span>
          </span>
        ))}
      />
    </LPShell>
  );
}
