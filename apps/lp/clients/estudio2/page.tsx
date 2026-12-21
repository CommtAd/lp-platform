import type { ReactNode } from "react";
import LPShell from "@/components/LPShell";
import LPCanvas from "@/components/LPCanvas";
import ImageSlot from "@/components/ImageSlot";
import FaqAccordion from "./FaqAccordion";
import ReserveTracker from "./ReserveTracker";
import StickyReserve from "./StickyReserve";
import config from "./config";

/**
 * Pilates E-studio（参宮橋）— 完全個室・マンツーマンのマシンピラティス。Meta広告用LP。
 *
 * 構成・情報量・CTAの位置は studio-ivy-fujisawa を踏襲し、見た目は公式HP
 * （pilates-e-studio.com）の生成り × 焦げ茶 × ローズベージュ、明朝見出しに合わせた。
 * 文言・料金・条件の出典は brief.md、未確認の項目は CONFIRM.md。
 *
 * デザインの基準:
 *   - 公式HPと同じフラットな面の切り替え。グラデーション・ぼかし影・ピル型・丸バッジは使わない。
 *     角丸は 2px（HPのボタンと同じ）。区切りは 1px の罫線。
 *   - 価格は大きく見せるが、打ち消し線・「OFF」・リボンなどの値引きの記号は使わない
 *     （「980円だから」ではなく「受けてみたい」で予約してもらうため。依頼書 §2）。
 *   - 写真は角丸カードに入れず、四角いまま大きく置く。
 *
 * 設計ルール:
 *   1. 幅390pxの1枚のキャンバス（<LPCanvas>）。vw/vh は使わない（CLAUDE.md §16-17）。
 *      キャンバス外の地色を敷く `minHeight: "100vh"` だけが例外。
 *   2. CVは STORES 予約。CTAはすべて config の `ctaUrl` へ別タブで遷移し、
 *      `data-cta` の位置を ReserveTracker が dataLayer / fbq に送る。
 *   3. 「2回目も980円」の施策は条件が決まるまで載せない。「2回で980円」と読める表記は禁止（依頼書 §7）。
 *   4. 断定表現（必ず改善・確実に痩せる 等）、期間・人数限定の特典は書かない。
 */

/* ── design tokens（公式HPの実測値から） ──
   IVORY   HPの地色 #F6F1EA
   SAND    HPの淡い面 #EFE7DC
   DARK    HPの濃色の面 #221B1D
   BROWN   HPのボタン #703F35（白地・生成り地で約9:1）
   ROSE    HPの英字・アクセント #B98B7D（装飾と大きな文字だけ）
   ROSE_TX ROSEを小さな文字でも読める濃さにしたもの */
const IVORY = "#F6F1EA";
const SAND = "#EFE7DC";
const WHITE = "#FFFFFF";
const DARK = "#221B1D";
const BROWN = "#703F35";
const ROSE = "#B98B7D";
const ROSE_TX = "#946656";
const BLUSH = "#E4CFC5";
const INK = "#2A2222";
const DIM = "#6B5D58";
const LINE = "#E2D6CB";
const PAGE_BG = "#E9E1D6";

const fontMincho = "'Shippori Mincho', serif";
const fontGothic = "'Zen Kaku Gothic New', sans-serif";

/** Render "\n"-separated text as line breaks. */
function nl(text: string): ReactNode {
  return text.split("\n").map((p, i, arr) => (
    <span key={i}>
      {p}
      {i < arr.length - 1 && <br />}
    </span>
  ));
}

/* ── shared building blocks ────────────────────────────────────────── */

function Eyebrow({ text, color = ROSE_TX }: { text: string; color?: string }) {
  return (
    <p style={{ fontFamily: fontMincho, fontSize: 12.5, fontWeight: 600, letterSpacing: "0.22em", color, margin: "0 0 10px", textAlign: "center" }}>
      {text}
    </p>
  );
}

function SectionHeading({ text, color = DARK, fontSize = 22 }: { text: string; color?: string; fontSize?: number }) {
  return (
    <h2 style={{ fontFamily: fontMincho, fontWeight: 600, fontSize, letterSpacing: "0.04em", color, lineHeight: 1.6, margin: 0, textAlign: "center" }}>
      {nl(text)}
    </h2>
  );
}

function Notes({ items, color = DIM, align = "left" }: { items: string[]; color?: string; align?: "left" | "center" }) {
  return (
    <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 4 }}>
      {items.map((n) => (
        <p key={n} style={{ fontSize: 11, lineHeight: 1.75, color, margin: 0, textAlign: align }}>
          {n}
        </p>
      ))}
    </div>
  );
}

/** 予約CTA。`position` は計測用の場所名（ReserveTracker が `data-cta` から読む）。 */
function CtaButton({ text, sub, position, marginTop = 24 }: { text: string; sub?: string; position: string; marginTop?: number }) {
  return (
    <>
      <a
        href={config.ctaUrl}
        data-cta={position}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          height: 58,
          marginTop,
          background: BROWN,
          color: IVORY,
          textDecoration: "none",
          fontFamily: fontGothic,
          fontSize: 16,
          fontWeight: 700,
          letterSpacing: "0.06em",
          borderRadius: 2,
        }}
      >
        {text}
        <span aria-hidden style={{ fontSize: 15 }}>→</span>
      </a>
      {sub && <p style={{ textAlign: "center", fontSize: 11.5, color: DIM, margin: "10px 0 0" }}>{sub}</p>}
    </>
  );
}

/** 体験価格の1段。値引きの記号は付けず、ラベルと金額だけを罫線で挟む。 */
function TrialPrice({ label, price, size = 54, background = "transparent" }: { label: string; price: string; size?: number; background?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, padding: "14px 0 12px", borderTop: `1px solid ${DARK}`, borderBottom: `1px solid ${DARK}`, background }}>
      <span style={{ fontFamily: fontMincho, fontSize: 15, fontWeight: 600, letterSpacing: "0.08em", color: DARK, lineHeight: 1.5, whiteSpace: "nowrap" }}>{label}</span>
      <span style={{ width: 1, alignSelf: "stretch", background: LINE }} />
      <span style={{ display: "inline-flex", alignItems: "baseline", whiteSpace: "nowrap" }}>
        <span style={{ fontFamily: fontMincho, fontSize: size, fontWeight: 600, lineHeight: 1, letterSpacing: "0.02em", color: BROWN }}>{price}</span>
        <span style={{ fontFamily: fontMincho, fontSize: Math.round(size * 0.4), fontWeight: 600, color: BROWN, marginLeft: 3 }}>円</span>
      </span>
    </div>
  );
}

export default function Page() {
  const c = config;
  return (
    <LPShell clientSlug={c.slug} fallback={{ name: c.meta.title, status: c.status }}>
      <div style={{ fontFamily: fontGothic, background: PAGE_BG, minHeight: "100vh", color: INK }}>
        <LPCanvas background={IVORY}>
          {/* ── header ── */}
          <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "13px 18px 12px", background: IVORY, borderBottom: `1px solid ${LINE}` }}>
            <div>
              <div aria-label={c.header.brand} role="img" style={{ fontFamily: fontMincho, fontSize: 19, fontWeight: 700, letterSpacing: "0.04em", color: DARK, lineHeight: 1.1 }}>
                Pilates <span style={{ color: ROSE }}>E</span>-studio
              </div>
              <div style={{ fontSize: 9.5, letterSpacing: "0.1em", color: DIM, marginTop: 3 }}>{c.header.sub}</div>
            </div>
            <span style={{ fontSize: 11, fontWeight: 700, color: DARK, whiteSpace: "nowrap" }}>{c.header.access}</span>
          </header>
          <div style={{ background: DARK, color: IVORY, textAlign: "center", fontSize: 11.5, letterSpacing: "0.1em", padding: "8px 12px" }}>{c.offerBar}</div>

          {/* ── ① FV ── */}
          <section>
            <ImageSlot
              src={c.fv.hero.src}
              placeholder={c.fv.hero.placeholder}
              alt="インストラクターがマンツーマンでマシンピラティスを指導している様子"
              objectPosition={c.fv.hero.position ?? "center"}
              loading="eager"
              style={{ width: "100%", height: 420, background: SAND }}
            />
            <div style={{ padding: "26px 22px 34px" }}>
              <p style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, fontWeight: 700, letterSpacing: "0.14em", color: BROWN, margin: 0 }}>
                <span style={{ width: 20, height: 1, background: BROWN }} />
                {c.fv.kicker}
              </p>
              <h1 style={{ fontFamily: fontMincho, fontWeight: 600, fontSize: 25, lineHeight: 1.62, letterSpacing: "0.03em", color: DARK, margin: "14px 0 0" }}>
                {c.fv.catchLines.map((l, i) => (
                  <span key={l} style={{ display: "block", whiteSpace: "nowrap", color: i === 0 ? BROWN : DARK }}>
                    {l}
                  </span>
                ))}
              </h1>
              <p style={{ fontSize: 13.5, lineHeight: 1.9, color: DIM, margin: "12px 0 0" }}>
                {c.fv.sub[0]}
                <br />
                {c.fv.sub[1]}
              </p>

              {/* 訴求ポイント 2×2 */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", marginTop: 22, borderTop: `1px solid ${LINE}`, borderLeft: `1px solid ${LINE}` }}>
                {c.fv.points.map((p) => (
                  <div key={p.label} style={{ padding: "11px 12px 12px", borderRight: `1px solid ${LINE}`, borderBottom: `1px solid ${LINE}`, background: WHITE }}>
                    <div style={{ fontSize: 10, letterSpacing: "0.12em", color: ROSE_TX }}>{p.label}</div>
                    <div style={{ fontSize: 13.5, fontWeight: 700, lineHeight: 1.5, color: DARK, marginTop: 3, whiteSpace: "nowrap" }}>{nl(p.value)}</div>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 22 }}>
                <TrialPrice label={`${c.fv.trial.label} ${c.fv.trial.minutes}`} price={c.fv.trial.price} size={58} />
              </div>
              <CtaButton text={c.fv.ctaText} position="fv" marginTop={18} />
              <Notes items={c.fv.notes} />
            </div>
          </section>

          {/* ── ② お悩み ── */}
          <section style={{ padding: "48px 22px 46px", background: WHITE }}>
            <SectionHeading text={c.worry.heading} />
            <ImageSlot
              src={c.worry.img.src}
              placeholder={c.worry.img.placeholder}
              objectPosition={c.worry.img.position ?? "center"}
              loading="lazy"
              radius={2}
              style={{ width: "100%", height: 220, background: SAND, marginTop: 24 }}
            />
            <ul style={{ listStyle: "none", margin: "8px 0 0", padding: 0 }}>
              {c.worry.items.map((w) => (
                <li key={w} style={{ display: "flex", alignItems: "baseline", gap: 12, padding: "14px 2px", borderBottom: `1px solid ${LINE}` }}>
                  <span aria-hidden style={{ flexShrink: 0, fontSize: 14, fontWeight: 700, color: BROWN }}>✓</span>
                  <span style={{ fontSize: 14, fontWeight: 500, lineHeight: 1.6, color: INK }}>{w}</span>
                </li>
              ))}
            </ul>
            <p style={{ textAlign: "center", fontFamily: fontMincho, fontSize: 19, fontWeight: 600, lineHeight: 1.75, color: DARK, margin: "30px 0 0" }}>
              {c.worry.closing[0]}
              <br />
              <span style={{ whiteSpace: "nowrap", color: BROWN, borderBottom: `1px solid ${ROSE}`, paddingBottom: 2 }}>{c.worry.closing[1]}</span>
            </p>
          </section>

          {/* ── ③ 体験レッスン ── */}
          <section style={{ padding: "48px 22px 48px", background: SAND }}>
            <Eyebrow text={c.trial.eyebrow} />
            <SectionHeading text={c.trial.heading} />
            <div style={{ marginTop: 22 }}>
              <TrialPrice label={c.trial.priceLabel} price={c.trial.price} size={46} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 22 }}>
              {c.trial.photos.map((p) => (
                <ImageSlot key={p.placeholder} src={p.src} placeholder={p.placeholder} objectPosition={p.position ?? "center"} loading="lazy" radius={2} style={{ width: "100%", height: 180, background: BLUSH }} />
              ))}
            </div>

            <div style={{ marginTop: 16, background: WHITE, padding: "4px 18px" }}>
              {c.trial.steps.map((s, i) => (
                <div key={s.num} style={{ display: "flex", gap: 14, padding: "16px 0", borderTop: i > 0 ? `1px solid ${LINE}` : "none" }}>
                  <div style={{ flexShrink: 0, width: 44, textAlign: "center" }}>
                    <div style={{ fontFamily: fontMincho, fontSize: 10, letterSpacing: "0.14em", color: ROSE_TX }}>STEP</div>
                    <div style={{ fontFamily: fontMincho, fontSize: 24, fontWeight: 600, lineHeight: 1.1, color: ROSE }}>{s.num}</div>
                  </div>
                  <div>
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: DARK, margin: "2px 0 0" }}>{s.title}</h3>
                    <p style={{ fontSize: 12.5, lineHeight: 1.85, color: DIM, margin: "5px 0 0" }}>{s.body}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* 手ぶらOK */}
            <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 12, background: WHITE, padding: "12px 16px" }}>
              <span style={{ flexShrink: 0, fontSize: 12, fontWeight: 700, color: BROWN, whiteSpace: "nowrap" }}>手ぶらでOK</span>
              <span style={{ width: 1, alignSelf: "stretch", background: LINE }} />
              <span style={{ fontSize: 12.5, color: INK, lineHeight: 1.6 }}>{c.trial.includes.join("・")}をご用意しています</span>
            </div>

            <Notes items={c.trial.notes} />
            <CtaButton text={c.trial.ctaText} position="trial" />
          </section>

          {/* ── ④ マシンピラティスとは ── */}
          <section style={{ padding: "48px 22px 46px", background: WHITE }}>
            <Eyebrow text={c.method.eyebrow} />
            <SectionHeading text={c.method.heading} fontSize={22} />
            <ImageSlot
              src={c.method.img.src}
              placeholder={c.method.img.placeholder}
              objectPosition={c.method.img.position ?? "center"}
              loading="lazy"
              radius={2}
              style={{ width: "100%", height: c.method.img.height ?? 300, background: SAND, marginTop: 24 }}
            />
            {c.method.body.map((b) => (
              <p key={b} style={{ fontSize: 13.5, lineHeight: 2, color: INK, margin: "16px 0 0" }}>
                {b}
              </p>
            ))}
            <div style={{ marginTop: 22, borderTop: `1px solid ${LINE}` }}>
              {c.method.points.map((p, i) => (
                <div key={p.title} style={{ display: "flex", alignItems: "flex-start", gap: 14, padding: "14px 2px", borderBottom: `1px solid ${LINE}` }}>
                  <span style={{ flexShrink: 0, width: 28, fontFamily: fontMincho, fontSize: 20, fontWeight: 600, lineHeight: 1.2, color: ROSE }}>{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 style={{ fontSize: 14.5, fontWeight: 700, lineHeight: 1.5, color: DARK, margin: 0 }}>{p.title}</h3>
                    <p style={{ fontSize: 12.5, lineHeight: 1.75, color: DIM, margin: "3px 0 0" }}>{p.body}</p>
                  </div>
                </div>
              ))}
            </div>
            <Notes items={[c.method.note]} />
          </section>

          {/* ── ⑤ 選ばれる5つの理由 ── */}
          <section style={{ padding: "48px 22px 50px", background: IVORY }}>
            <Eyebrow text={c.reasons.eyebrow} />
            <SectionHeading text={c.reasons.heading} />
            {c.reasons.items.map((item) => (
              <article key={item.num} style={{ marginTop: 36 }}>
                <ImageSlot
                  src={item.img.src}
                  placeholder={item.img.placeholder}
                  objectPosition={item.img.position ?? "center"}
                  loading="lazy"
                  radius={2}
                  style={{ width: "100%", height: item.img.height ?? 220, background: SAND }}
                />
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 16 }}>
                  <span style={{ flexShrink: 0, fontFamily: fontMincho, fontSize: 38, fontWeight: 600, lineHeight: 1, color: ROSE }}>{item.num}</span>
                  <span style={{ width: 1, alignSelf: "stretch", background: LINE }} />
                  <h3 style={{ fontFamily: fontMincho, fontWeight: 600, fontSize: 18, lineHeight: 1.55, letterSpacing: "0.02em", margin: 0, color: DARK, whiteSpace: "nowrap" }}>{nl(item.title)}</h3>
                </div>
                <p style={{ fontSize: 13, lineHeight: 1.95, color: INK, margin: "12px 0 0" }}>{item.body}</p>
                {item.profile && (
                  <div style={{ marginTop: 14, background: WHITE, borderLeft: `2px solid ${ROSE}`, padding: "14px 16px" }}>
                    <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                      <span style={{ fontSize: 11, color: DIM }}>{item.profile.role}</span>
                      <span style={{ fontFamily: fontMincho, fontSize: 18, fontWeight: 600, letterSpacing: "0.12em", color: DARK }}>{item.profile.name}</span>
                    </div>
                    <p style={{ fontSize: 11, fontWeight: 700, color: ROSE_TX, margin: "10px 0 0" }}>所有資格</p>
                    <ul style={{ listStyle: "none", margin: "4px 0 0", padding: 0 }}>
                      {item.profile.certs.map((cert) => (
                        <li key={cert} style={{ fontSize: 11.5, lineHeight: 1.75, color: INK }}>
                          ・{cert}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            ))}
            <CtaButton text={c.reasons.ctaText} sub={c.reasons.ctaSub} position="reasons" marginTop={36} />
          </section>

          {/* ── ⑥ グループレッスンとの違い ── */}
          <section style={{ padding: "50px 22px 48px", background: DARK, color: IVORY }}>
            <Eyebrow text={c.compare.eyebrow} color={ROSE} />
            <SectionHeading text={c.compare.heading} color={IVORY} fontSize={20.5} />
            <p style={{ textAlign: "center", fontSize: 12.5, lineHeight: 1.95, color: "rgba(246,241,234,0.8)", margin: "14px 0 0" }}>{nl(c.compare.lead)}</p>
            <ImageSlot
              src={c.compare.img.src}
              placeholder={c.compare.img.placeholder}
              objectPosition={c.compare.img.position ?? "center"}
              loading="lazy"
              radius={2}
              style={{ width: "100%", height: 220, background: "#3A3032", marginTop: 24 }}
            />
            <div style={{ marginTop: 20 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
                <div style={{ fontSize: 11, color: "rgba(246,241,234,0.7)", textAlign: "center", padding: "8px 4px" }}>{c.compare.columns[0]}</div>
                <div style={{ fontFamily: fontMincho, fontSize: 13, fontWeight: 600, letterSpacing: "0.06em", color: DARK, background: BLUSH, textAlign: "center", padding: "8px 4px" }}>{c.compare.columns[1]}</div>
              </div>
              {c.compare.rows.map((r) => (
                <div key={r.item} style={{ borderTop: "1px solid rgba(246,241,234,0.18)", padding: "12px 0 14px" }}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: "0.08em", color: ROSE, textAlign: "center" }}>{r.item}</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 8 }}>
                    <p style={{ fontSize: 12, lineHeight: 1.7, color: "rgba(246,241,234,0.72)", margin: 0, padding: "0 4px" }}>{r.group}</p>
                    <p style={{ fontSize: 12.5, fontWeight: 700, lineHeight: 1.7, color: IVORY, margin: 0, padding: "0 4px" }}>{r.ours}</p>
                  </div>
                </div>
              ))}
            </div>
            <Notes items={[c.compare.note]} color="rgba(246,241,234,0.65)" />
          </section>

          {/* ── ⑦ お客様の声 ── */}
          <section style={{ padding: "48px 22px 46px", background: WHITE }}>
            <Eyebrow text={c.voices.eyebrow} />
            <SectionHeading text={c.voices.heading} />
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 24 }}>
              {c.voices.items.map((v) => (
                <div key={v.title} style={{ background: IVORY, padding: "18px 18px 20px", borderTop: `2px solid ${ROSE}` }}>
                  <div style={{ fontSize: 11, color: DIM }}>{v.meta}｜{v.date}</div>
                  <h3 style={{ fontFamily: fontMincho, fontSize: 16, fontWeight: 600, lineHeight: 1.6, color: BROWN, margin: "6px 0 0" }}>{v.title}</h3>
                  <p style={{ fontSize: 13, lineHeight: 1.95, color: INK, margin: "8px 0 0" }}>{v.body}</p>
                </div>
              ))}
            </div>
            <p style={{ textAlign: "center", fontSize: 12.5, fontWeight: 700, color: DARK, margin: "26px 0 0" }}>{c.voices.chipsHeading}</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", marginTop: 10, borderTop: `1px solid ${LINE}`, borderLeft: `1px solid ${LINE}` }}>
              {c.voices.chips.map((chip) => (
                <span key={chip} style={{ fontSize: 12, fontWeight: 500, color: DARK, textAlign: "center", padding: "10px 4px", borderRight: `1px solid ${LINE}`, borderBottom: `1px solid ${LINE}`, whiteSpace: "nowrap" }}>
                  {chip}
                </span>
              ))}
            </div>
            <Notes items={c.voices.notes} />
          </section>

          {/* ── ⑧ 料金プラン ── */}
          <section style={{ padding: "48px 22px 48px", background: SAND }}>
            <Eyebrow text={c.price.eyebrow} />
            <SectionHeading text={c.price.heading} />
            <div style={{ marginTop: 24, background: WHITE }}>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "9px 16px", background: DARK, color: IVORY, fontSize: 11, letterSpacing: "0.08em" }}>
                <span>{c.price.columns[0]}</span>
                <span>{c.price.columns[1]}</span>
              </div>
              {c.price.plans.map((p) => (
                <div key={p.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", borderBottom: `1px solid ${LINE}` }}>
                  <div>
                    <div style={{ fontSize: 14.5, fontWeight: 700, color: DARK }}>{p.name}</div>
                    <div style={{ fontSize: 11, color: DIM, marginTop: 2 }}>{p.pace}</div>
                  </div>
                  <span style={{ fontFamily: fontMincho, fontSize: 21, fontWeight: 600, color: BROWN, whiteSpace: "nowrap" }}>{p.monthly}</span>
                </div>
              ))}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "13px 16px", background: IVORY }}>
                <span style={{ fontSize: 13.5, fontWeight: 700, color: DARK }}>{c.price.single.name}</span>
                <span style={{ fontFamily: fontMincho, fontSize: 18, fontWeight: 600, color: DARK, whiteSpace: "nowrap" }}>{c.price.single.price}</span>
              </div>
            </div>
            <Notes items={c.price.notes} />
            <div style={{ marginTop: 26 }}>
              <TrialPrice label={c.fv.trial.label + " " + c.fv.trial.minutes} price={c.fv.trial.price} size={40} />
            </div>
            <CtaButton text={c.price.ctaText} position="price" marginTop={16} />
          </section>

          {/* ── ⑨ FAQ ── */}
          <section style={{ padding: "48px 22px 46px", background: WHITE }}>
            <Eyebrow text={c.faq.eyebrow} />
            <SectionHeading text={c.faq.heading} />
            <div style={{ marginTop: 22 }}>
              <FaqAccordion items={c.faq.items} accent={BROWN} ink={DARK} dim={DIM} line={LINE} />
            </div>
          </section>

          {/* ── ⑩ アクセス ── */}
          <section id="access" style={{ padding: "48px 22px 48px", background: IVORY }}>
            <Eyebrow text={c.access.eyebrow} />
            <SectionHeading text={c.access.heading} />
            <div style={{ marginTop: 24, background: WHITE }}>
              <iframe
                title={`${c.access.name}の地図`}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(c.access.mapQuery)}&z=17&output=embed`}
                loading="lazy"
                style={{ display: "block", width: "100%", height: 220, border: 0 }}
              />
              <div style={{ padding: "20px 18px 22px" }}>
                <h3 style={{ fontFamily: fontMincho, fontWeight: 700, fontSize: 19, letterSpacing: "0.04em", margin: 0, color: DARK }}>{c.access.name}</h3>
                <p style={{ fontSize: 13, lineHeight: 1.9, color: INK, margin: "8px 0 0" }}>{c.access.address}</p>
                <p style={{ fontSize: 13.5, fontWeight: 700, lineHeight: 1.7, color: BROWN, margin: "6px 0 0" }}>{c.access.route}</p>
                <div style={{ display: "flex", gap: 12, marginTop: 12, paddingTop: 12, borderTop: `1px solid ${LINE}` }}>
                  <span style={{ flexShrink: 0, fontSize: 11, color: ROSE_TX, lineHeight: 1.9 }}>営業時間</span>
                  <p style={{ fontSize: 12.5, lineHeight: 1.9, color: INK, margin: 0 }}>{nl(c.access.hours.join("\n"))}</p>
                </div>
              </div>
            </div>
            <ImageSlot
              src={c.access.img.src}
              placeholder={c.access.img.placeholder}
              alt="スタジオの内観"
              objectPosition={c.access.img.position ?? "center"}
              loading="lazy"
              radius={2}
              style={{ width: "100%", height: 200, background: SAND, marginTop: 12 }}
            />
          </section>

          {/* ── ⑪ 最終CTA ── */}
          <section id="reserve" style={{ background: WHITE }}>
            <ImageSlot src={c.final.img.src} placeholder={c.final.img.placeholder} objectPosition={c.final.img.position ?? "center"} loading="lazy" style={{ width: "100%", height: 300, background: SAND }} />
            <div style={{ padding: "34px 22px 48px" }}>
              <h2 style={{ fontFamily: fontMincho, fontWeight: 600, fontSize: 21, lineHeight: 1.7, letterSpacing: "0.04em", color: DARK, margin: 0, textAlign: "center" }}>
                {c.final.heading[0]}
                <br />
                <span style={{ whiteSpace: "nowrap" }}>{c.final.heading[1]}</span>
              </h2>
              <p style={{ textAlign: "center", fontSize: 13, lineHeight: 1.95, color: DIM, margin: "14px 0 0" }}>{nl(c.final.lead)}</p>
              <div style={{ marginTop: 22 }}>
                <TrialPrice label={c.final.priceLabel} price={c.final.price} size={54} />
              </div>
              <CtaButton text={c.final.ctaText} position="final" marginTop={18} />
              <Notes items={c.final.notes} />
            </div>
          </section>

          {/* ── footer ── */}
          <footer style={{ background: DARK, padding: "28px 22px 30px", textAlign: "center" }}>
            <div aria-label={c.header.brand} role="img" style={{ fontFamily: fontMincho, fontSize: 20, fontWeight: 700, letterSpacing: "0.04em", color: IVORY }}>
              Pilates <span style={{ color: ROSE }}>E</span>-studio
            </div>
            {c.footer.lines.map((l) => (
              <p key={l} style={{ fontSize: 11, letterSpacing: "0.03em", color: "rgba(246,241,234,0.72)", lineHeight: 1.8, margin: "6px 0 0" }}>
                {l}
              </p>
            ))}
          </footer>
        </LPCanvas>
      </div>

      <ReserveTracker reserveUrl={c.ctaUrl} />

      <StickyReserve
        href={c.ctaUrl}
        label={c.sticky.label}
        value={c.sticky.value}
        buttonText={c.sticky.buttonText}
        showAfter={640}
        hideAt="#reserve"
        colors={{ bg: IVORY, line: LINE, ink: DARK, dim: DIM, accent: BROWN, button: BROWN, buttonText: IVORY }}
      />
    </LPShell>
  );
}
