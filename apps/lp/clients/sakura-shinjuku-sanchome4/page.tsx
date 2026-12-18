import type { CSSProperties, ReactNode } from "react";
import LPShell from "@/components/LPShell";
import LPCanvas from "@/components/LPCanvas";
import ImageSlot from "@/components/ImageSlot";
import StickyFooterCTA from "@/components/StickyFooterCTA";
import FaqAccordion from "./FaqAccordion";
import FvMedia from "./FvMedia";
import SlotForm from "./SlotForm";
import config, { type Slot } from "./config";

/**
 * Pilates SAKURA 新宿三丁目店 — Meta広告用LP（`ism-azabujuban` の構成・デザインを踏襲したリニューアル版）。
 *
 * セクション順（右は参考LPの対応箇所。参考LPにある順番・役割をそのまま置き換えた）:
 *   ヘッダー → オファー帯 → FV（CTA）→ 実績の帯（運営実績）→ お悩み → 体験レッスン（CTA）
 *   → 3大特典・料金（当日入会特典）→ メソッド（韓国式マシンピラティス）→ コンセプト（メッセージ）
 *   → 予約の取りやすさ（オンライン特典）→ 手ぶら → 選ばれる5つの理由（CTA）→ お客様の声
 *   → 体験の流れ → FAQ → 店舗案内 → 予約フォーム（予約導線）→ フッター ＋ 追従CTA
 *
 * 参考LPから変えたところ（依頼書 §5「AIっぽいデザインにしない」）:
 *   - 線画アイコンは使わず、実際のレッスン写真か番号で代える
 *   - 影つきの角丸カード・ピル型バッジの積み重ねをやめ、1枚の面と1px罫線で組む（角丸は4pxまで）
 *   - グラデーションのボタン・帯は使わず、単色の面にする
 *   - FVの特典は、カードに分けず1枚の面に文字の大小だけで組む（KASANE岐阜店で「AIすぎる」と指摘された反省）
 *   - FVの動画の上には文字もぼかしも重ねない（人物の手足が隠れるため）
 *
 * CVは参考LPと違いページ内の予約フォーム（現状LP sakura-shinjuku-sanchome2 の仕様を継承）。
 * CTAはすべて #form へスクロールする。送信成功で /{slug}/thanks へ遷移。
 *
 * 幅390pxの1枚のキャンバス（LPCanvas）。vw/vh はキャンバス外の minHeight のみ（CLAUDE.md §16-17）。
 */

/* ── design tokens（SAKURA公式サイトのロゴ色 #EE8593・淡いピンク #FFF0F2 から展開） ──
   ROSE   白地で4.7:1。見出しの強調・ボタン・帯
   LOGO   ロゴの色。文字には使わず、線・地として使う（白地で2.5:1しか出ないため） */
const INK = "#2E2628";
const DIM = "#64575A";
const MAIN = "#4E3439";
const ROSE = "#C2486A";
const ROSE_DEEP = "#B03C5E";
const LOGO = "#EE8593";
const BLUSH = "#F8D7DD";
const OFFER_BG = "#FCE4E8";
const PALE = "#FFF0F2";
const CREAM = "#FCF8F8";
const LINE = "#F0DDE1";
const PAGE_BG = "#F3E8EA";

const fontMincho = "'Shippori Mincho', 'Hiragino Mincho ProN', serif";
const fontGothic = "'Zen Kaku Gothic New', 'Noto Sans JP', sans-serif";
const fontSans = "'Noto Sans JP', sans-serif";
const fontDisplay = "'Playfair Display', serif";

const SEC_PAD = "48px 22px 48px";

/** "\n" を <br /> に開く。改行位置は config 側で指定する。 */
function nl(text: string): ReactNode {
  return text.split("\n").map((p, i, arr) => (
    <span key={i}>
      {p}
      {i < arr.length - 1 && <br />}
    </span>
  ));
}

/* ── shared building blocks ────────────────────────────────────────── */

function Eyebrow({ text, color = LOGO }: { text: string; color?: string }) {
  return (
    <p
      aria-hidden
      style={{
        margin: "0 0 8px",
        textAlign: "center",
        fontFamily: fontDisplay,
        fontStyle: "italic",
        fontSize: 14,
        fontWeight: 700,
        letterSpacing: "0.1em",
        color,
      }}
    >
      {text}
    </p>
  );
}

function SectionHeading({ text, color = INK, fontSize = 24 }: { text: string; color?: string; fontSize?: number }) {
  return (
    <h2 style={{ fontFamily: fontMincho, fontWeight: 700, fontSize, letterSpacing: "0.04em", color, lineHeight: 1.5, margin: 0, textAlign: "center" }}>
      {nl(text)}
    </h2>
  );
}

function Notes({ items, align = "left", color = DIM, top = 14 }: { items: string[]; align?: "left" | "center"; color?: string; top?: number }) {
  return (
    <div style={{ marginTop: top, display: "flex", flexDirection: "column", gap: 3 }}>
      {items.map((n) => (
        <p key={n} style={{ fontSize: 11.5, lineHeight: 1.7, color, margin: 0, textAlign: align }}>
          {n}
        </p>
      ))}
    </div>
  );
}

/** 予約CTA。すべてページ下部の予約フォームへスクロールする。 */
function CtaButton({ sub, top = 26 }: { sub?: string; top?: number }) {
  return (
    <div style={{ marginTop: top }}>
      <a
        href="#form"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          height: 62,
          background: ROSE,
          color: "#FFFFFF",
          textDecoration: "none",
          fontFamily: fontGothic,
          fontSize: 18,
          fontWeight: 700,
          letterSpacing: "0.05em",
          borderRadius: 999,
        }}
      >
        {config.cta.text}
        <span aria-hidden style={{ fontSize: 17 }}>
          →
        </span>
      </a>
      {sub && <p style={{ textAlign: "center", fontSize: 12.5, fontWeight: 500, color: DIM, margin: "10px 0 0" }}>{sub}</p>}
    </div>
  );
}

/** 「通常5,500円」の打ち消し表記 */
function Was({ text, fontSize = 13 }: { text: string; fontSize?: number }) {
  return <span style={{ fontSize, color: DIM, textDecoration: "line-through", textDecorationColor: ROSE }}>{text}</span>;
}

function Photo({ img, height, style }: { img: Slot; height: number; style?: CSSProperties }) {
  return (
    <ImageSlot
      src={img.src}
      placeholder={img.placeholder}
      alt={img.placeholder}
      objectPosition={img.position ?? "center"}
      loading="lazy"
      radius={4}
      style={{ width: "100%", height: img.height ?? height, background: BLUSH, ...style }}
    />
  );
}

/** 大きな「0円」。数字は明朝の太字で、単位だけ小さくする。 */
function Zero({ value, unit, size, unitSize }: { value: string; unit?: string; size: number; unitSize: number }) {
  return (
    <span style={{ fontFamily: fontMincho, fontWeight: 700, color: ROSE, lineHeight: 1, whiteSpace: "nowrap" }}>
      <span style={{ fontSize: size, letterSpacing: "-0.03em" }}>{value}</span>
      {unit && <span style={{ fontSize: unitSize, marginLeft: 3 }}>{unit}</span>}
    </span>
  );
}

export default function Page() {
  const c = config;
  const { fv } = c;
  return (
    <LPShell clientSlug={c.slug} fallback={{ name: c.meta.title, status: c.status }}>
      <link rel="preload" as="image" href={fv.poster} fetchPriority="high" />
      <div style={{ fontFamily: fontSans, background: PAGE_BG, minHeight: "100vh", color: INK, lineBreak: "strict" }}>
        <LPCanvas background="#FFFFFF" boxShadow="0 0 30px rgba(78,52,57,0.10)">
          {/* ── header ── */}
          <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "10px 18px", background: "#FFFFFF" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.header.logo} alt={c.header.brand} width={50} height={40} style={{ display: "block", height: 40, width: "auto" }} />
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 1, fontSize: 11.5, color: DIM, whiteSpace: "nowrap" }}>
              {c.header.lines.map((l) => (
                <span key={l.label}>
                  {l.label}
                  <b style={{ color: INK, marginLeft: 5 }}>{l.value}</b>
                </span>
              ))}
            </div>
          </header>

          {/* ── オファー帯 ── */}
          <div style={{ background: ROSE, textAlign: "center", padding: "9px 12px 10px" }}>
            <p style={{ fontFamily: fontGothic, fontSize: 15, fontWeight: 700, letterSpacing: "0.04em", color: "#FFFFFF", margin: 0 }}>{c.offerBar.text}</p>
            <p style={{ fontSize: 12, fontWeight: 500, letterSpacing: "0.02em", color: "#FFFFFF", margin: "2px 0 0" }}>{c.offerBar.sub}</p>
          </div>

          <main>
            {/* ── FV ── */}
            <section style={{ background: PALE }}>
              {/* 動画には何も重ねない（ぼかしや文字で人物の手足が隠れるため） */}
              <div style={{ position: "relative", height: 360, background: BLUSH }}>
                <FvMedia video={fv.video} motion={fv.motion} poster={fv.poster} alt={fv.alt} />
              </div>
              <div style={{ padding: "20px 22px 34px" }}>
                <p style={{ display: "inline-block", margin: 0, padding: "5px 10px", background: MAIN, color: "#FFFFFF", fontSize: 12.5, fontWeight: 700, letterSpacing: "0.04em", borderRadius: 2 }}>
                  {fv.catchTop}
                </p>
                <p style={{ margin: "12px 0 0", fontFamily: fontGothic, fontSize: 15, fontWeight: 700, letterSpacing: "0.04em", color: INK }}>{fv.store}</p>
                <h1 style={{ fontFamily: fontMincho, fontWeight: 700, fontSize: 22, lineHeight: 1.5, letterSpacing: "0.02em", color: INK, margin: "4px 0 0", whiteSpace: "nowrap" }}>
                  {fv.catchLines[0]}
                  <br />
                  <span style={{ fontSize: 26.5, color: ROSE }}>{fv.catchLines[1]}</span>
                </h1>
                <p style={{ fontSize: 13.5, lineHeight: 1.85, color: DIM, margin: "10px 0 0" }}>{nl(fv.lead)}</p>

                {/* 特典の面。カードやバッジに分けず、左右いっぱいの1枚に文字の大小と罫線だけで組む */}
                <div style={{ margin: "20px -22px 0", background: OFFER_BG, padding: "18px 22px 18px" }}>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 700, letterSpacing: "0.03em", color: ROSE_DEEP }}>{fv.offer.label}</p>
                  <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginTop: 8 }}>
                    <div style={{ paddingBottom: 6 }}>
                      <p style={{ margin: 0, fontFamily: fontMincho, fontSize: 24, fontWeight: 700, lineHeight: 1.35, color: INK, whiteSpace: "nowrap" }}>{fv.offer.trial.name}</p>
                      <p style={{ margin: "4px 0 0" }}>
                        <Was text={fv.offer.trial.was} fontSize={14} />
                      </p>
                    </div>
                    <Zero value={fv.offer.trial.price} unit="円" size={104} unitSize={32} />
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", marginTop: 12, paddingTop: 12, borderTop: `2px solid ${MAIN}` }}>
                    {fv.offer.rows.map((r, i) => (
                      <div
                        key={r.name}
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                          gap: 2,
                          paddingRight: i === 0 ? 14 : 0,
                          paddingLeft: i === 0 ? 0 : 14,
                          borderRight: i === 0 ? `1px solid ${MAIN}` : "none",
                        }}
                      >
                        <span style={{ fontSize: 14.5, fontWeight: 700, color: INK, whiteSpace: "nowrap" }}>{r.name}</span>
                        <span style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 6 }}>
                          {r.was ? <Was text={r.was} fontSize={12} /> : <span />}
                          {r.unit ? (
                            <Zero value={r.value} unit={r.unit} size={46} unitSize={18} />
                          ) : (
                            <span style={{ fontFamily: fontMincho, fontSize: 23, fontWeight: 700, color: ROSE, lineHeight: "46px" }}>{r.value}</span>
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <p style={{ margin: "18px 0 0", textAlign: "center", fontSize: 15, fontWeight: 700, letterSpacing: "0.04em", color: MAIN }}>{fv.tags.join("／")}</p>
                <CtaButton top={12} />
                <Notes items={c.perkNotes} />
              </div>
            </section>

            {/* ── 実績の帯 ── */}
            <section style={{ background: MAIN, padding: "30px 22px 26px" }}>
              <p style={{ textAlign: "center", fontFamily: fontMincho, fontSize: 18, fontWeight: 700, letterSpacing: "0.06em", color: "#FFFFFF", margin: 0 }}>{c.stats.heading}</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", marginTop: 18, borderTop: "1px solid rgba(255,255,255,0.22)", borderBottom: "1px solid rgba(255,255,255,0.22)" }}>
                {c.stats.items.map((s, i) => (
                  <div key={s.num} style={{ textAlign: "center", padding: "16px 6px 14px", borderLeft: i ? "1px solid rgba(255,255,255,0.22)" : "none" }}>
                    <div style={{ fontSize: 12, lineHeight: 1.55, color: "rgba(255,255,255,0.88)" }}>{nl(s.pre)}</div>
                    <div style={{ marginTop: 6, fontFamily: fontMincho, fontWeight: 700, color: BLUSH, lineHeight: 1 }}>
                      <span style={{ fontSize: 40 }}>{s.num}</span>
                      <span style={{ fontSize: s.unit.length > 1 ? 22 : 20, marginLeft: 3 }}>{s.unit}</span>
                    </div>
                  </div>
                ))}
              </div>
              <p style={{ textAlign: "center", fontSize: 13, fontWeight: 700, lineHeight: 1.6, color: "#FFFFFF", margin: "14px 0 0" }}>{c.stats.media}</p>
              <Notes items={c.stats.notes} align="center" color="rgba(255,255,255,0.72)" top={8} />
            </section>

            {/* ── お悩み ── */}
            <section style={{ padding: SEC_PAD, background: "#FFFFFF" }}>
              <SectionHeading text={c.worry.heading} />
              <ul style={{ listStyle: "none", margin: "22px 0 0", padding: 0, borderTop: `1px solid ${LINE}` }}>
                {c.worry.items.map((w) => (
                  <li key={w} style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "13px 4px", borderBottom: `1px solid ${LINE}` }}>
                    <span aria-hidden style={{ flexShrink: 0, fontSize: 15, fontWeight: 700, lineHeight: "24px", color: ROSE }}>
                      ✓
                    </span>
                    <span style={{ fontSize: 15, fontWeight: 500, lineHeight: "24px", color: INK }}>{w}</span>
                  </li>
                ))}
              </ul>
              <p style={{ textAlign: "center", fontFamily: fontMincho, fontSize: 20, fontWeight: 700, lineHeight: 1.7, color: INK, margin: "26px 0 0" }}>
                {c.worry.closingPre}
                <br />
                <span style={{ whiteSpace: "nowrap", color: ROSE, background: `linear-gradient(transparent 64%, ${BLUSH} 64%)` }}>{c.worry.closingHighlight}</span>
              </p>
            </section>

            {/* ── 体験レッスン ── */}
            <section style={{ padding: SEC_PAD, background: PALE }}>
              <Eyebrow text={c.trial.eyebrow} />
              <h2 style={{ fontFamily: fontMincho, fontWeight: 700, fontSize: 24, letterSpacing: "0.04em", lineHeight: 1.5, color: INK, margin: 0, textAlign: "center" }}>
                {c.trial.headingPre}
                <br />
                <Was text={c.trial.was} fontSize={15} />
                <span aria-hidden style={{ fontSize: 14, color: ROSE, margin: "0 8px" }}>
                  ▶
                </span>
                <span style={{ fontSize: 40, color: ROSE }}>{c.trial.headingHighlight}</span>
              </h2>
              <p style={{ textAlign: "center", fontSize: 14, lineHeight: 1.9, color: DIM, margin: "14px 0 0" }}>{nl(c.trial.lead)}</p>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 22 }}>
                {c.trial.photos.map((p) => (
                  <Photo key={p.placeholder} img={p} height={224} />
                ))}
              </div>

              <ol style={{ listStyle: "none", margin: "18px 0 0", padding: 0 }}>
                {c.trial.items.map((item, i) => (
                  <li key={item.title} style={{ display: "flex", gap: 14, padding: "16px 0", borderTop: `1px solid ${LINE}` }}>
                    <span style={{ flexShrink: 0, width: 28, fontFamily: fontMincho, fontSize: 22, fontWeight: 700, lineHeight: "26px", color: ROSE }}>{i + 1}</span>
                    <div>
                      <h3 style={{ fontFamily: fontGothic, fontSize: 16, fontWeight: 700, lineHeight: "26px", color: INK, margin: 0 }}>{item.title}</h3>
                      <p style={{ fontSize: 13.5, lineHeight: 1.8, color: DIM, margin: "4px 0 0" }}>{item.body}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <Notes items={c.trial.notes} top={4} />
              <CtaButton />
            </section>

            {/* ── 3大特典・料金 ── */}
            <section style={{ padding: "0 0 48px", background: CREAM }}>
              <div style={{ background: MAIN, textAlign: "center", padding: "16px 20px 14px" }}>
                <div style={{ fontFamily: fontDisplay, fontStyle: "italic", fontWeight: 700, fontSize: 22, color: BLUSH, lineHeight: 1.1 }}>{c.campaign.ribbonEn}</div>
                <div style={{ fontFamily: fontGothic, fontSize: 15, fontWeight: 700, letterSpacing: "0.1em", color: "#FFFFFF", marginTop: 6 }}>{c.campaign.ribbonJa}</div>
              </div>

              <div style={{ padding: "28px 22px 0" }}>
                <SectionHeading text={c.campaign.heading} fontSize={26} />

                <div style={{ marginTop: 20, background: "#FFFFFF", border: `1px solid ${LINE}`, borderRadius: 4, padding: "4px 18px" }}>
                  {c.campaign.perks.map((p, i) => (
                    <div key={p.no} style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 0", borderTop: i ? `1px solid ${LINE}` : "none" }}>
                      <span style={{ flexShrink: 0, width: 44, fontSize: 12.5, fontWeight: 700, color: ROSE_DEEP }}>{p.no}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontFamily: fontMincho, fontSize: p.unit ? 18 : 16, fontWeight: 700, lineHeight: 1.4, color: INK, whiteSpace: "nowrap" }}>{p.name}</div>
                        {p.was && <Was text={p.was} fontSize={12.5} />}
                      </div>
                      {p.unit ? (
                        <Zero value={p.value} unit={p.unit} size={46} unitSize={18} />
                      ) : (
                        <span style={{ flexShrink: 0, fontFamily: fontMincho, fontSize: 19, fontWeight: 700, color: ROSE }}>{p.value}</span>
                      )}
                    </div>
                  ))}
                </div>
                <Notes items={c.perkNotes} />

                {/* 料金プラン */}
                <p style={{ textAlign: "center", fontFamily: fontMincho, fontSize: 18, fontWeight: 700, color: INK, margin: "32px 0 0" }}>{c.campaign.plansHeading}</p>
                <div style={{ marginTop: 12, background: "#FFFFFF", borderRadius: 4, border: `1px solid ${LINE}`, overflow: "hidden" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr 0.9fr", background: PALE, fontSize: 11.5, fontWeight: 700, color: DIM, padding: "8px 14px" }}>
                    <span>コース</span>
                    <span style={{ textAlign: "right" }}>料金</span>
                    <span style={{ textAlign: "right" }}>1回あたり</span>
                  </div>
                  {c.campaign.plans.map((p) => (
                    <div key={p.name} style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr 0.9fr", alignItems: "center", padding: "12px 14px", borderTop: `1px solid ${LINE}` }}>
                      <span style={{ display: "flex", flexDirection: "column" }}>
                        <span style={{ fontSize: 14.5, fontWeight: 700, color: INK }}>{p.name}</span>
                        <span style={{ fontSize: 11, color: DIM, marginTop: 1 }}>{p.detail}</span>
                      </span>
                      <span style={{ textAlign: "right", fontSize: 13.5, fontWeight: 500, color: INK }}>{p.price}</span>
                      <span style={{ textAlign: "right", fontSize: 15, fontWeight: 700, color: ROSE_DEEP }}>{p.per}</span>
                    </div>
                  ))}
                </div>

                {/* 1回あたり */}
                <div style={{ marginTop: 12, borderRadius: 4, background: MAIN, padding: "16px 16px 16px", textAlign: "center" }}>
                  <p style={{ fontSize: 13, fontWeight: 700, color: BLUSH, margin: 0 }}>{c.campaign.perLesson.label}</p>
                  <div style={{ marginTop: 6, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                    <span style={{ fontSize: 14, color: "#FFFFFF", whiteSpace: "nowrap" }}>{c.campaign.perLesson.formula}</span>
                    <span style={{ display: "inline-flex", alignItems: "baseline", padding: "2px 12px", borderRadius: 2, background: "#FFFFFF" }}>
                      <span style={{ fontFamily: fontGothic, fontSize: 28, fontWeight: 800, color: ROSE_DEEP, lineHeight: 1.2 }}>{c.campaign.perLesson.price}</span>
                      <span style={{ fontSize: 14, fontWeight: 700, color: ROSE_DEEP, marginLeft: 2 }}>{c.campaign.perLesson.unit}</span>
                    </span>
                  </div>
                </div>

                <p style={{ textAlign: "center", fontFamily: fontMincho, fontSize: 18, fontWeight: 700, color: INK, margin: "32px 0 0" }}>{c.campaign.benefitsHeading}</p>
                <ul style={{ listStyle: "none", margin: "12px 0 0", padding: 0, borderTop: `1px solid ${LINE}` }}>
                  {c.campaign.benefits.map((b) => (
                    <li key={b.title} style={{ padding: "13px 2px", borderBottom: `1px solid ${LINE}` }}>
                      <h3 style={{ fontFamily: fontGothic, fontSize: 15, fontWeight: 700, color: INK, margin: 0 }}>{b.title}</h3>
                      <p style={{ fontSize: 13, lineHeight: 1.75, color: DIM, margin: "3px 0 0" }}>{b.body}</p>
                    </li>
                  ))}
                </ul>

                <Notes items={c.campaign.notes.filter((n) => !c.perkNotes.includes(n))} />
                <CtaButton />
              </div>
            </section>

            {/* ── メソッド: マシンピラティス×骨格調整 ── */}
            <section style={{ padding: SEC_PAD, background: "#FFFFFF" }}>
              <Eyebrow text={c.method.eyebrow} />
              <SectionHeading text={c.method.heading} />
              <Photo img={c.method.img} height={440} style={{ marginTop: 22 }} />
              <p style={{ fontSize: 14, lineHeight: 2, color: INK, margin: "18px 0 0" }}>{c.method.body}</p>

              <p style={{ textAlign: "center", fontFamily: fontMincho, fontSize: 18, fontWeight: 700, color: INK, margin: "28px 0 0" }}>{c.method.focusHeading}</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginTop: 12 }}>
                {c.method.focus.map((f) => (
                  <div key={f.title} style={{ textAlign: "center", background: PALE, borderRadius: 4, padding: "14px 4px 13px" }}>
                    <div style={{ fontFamily: fontMincho, fontSize: 17, fontWeight: 700, color: ROSE }}>{f.title}</div>
                    <div style={{ fontSize: 12, lineHeight: 1.55, color: DIM, marginTop: 4 }}>{nl(f.area)}</div>
                  </div>
                ))}
              </div>

              <p style={{ textAlign: "center", fontFamily: fontMincho, fontSize: 18, fontWeight: 700, color: INK, margin: "30px 0 0" }}>{c.method.machinesHeading}</p>
              <div style={{ marginTop: 12, borderTop: `1px solid ${LINE}` }}>
                {c.method.machines.map((m) => (
                  <div key={m.en} style={{ display: "flex", gap: 14, alignItems: "center", padding: "12px 0", borderBottom: `1px solid ${LINE}` }}>
                    <div style={{ flexShrink: 0, width: 108 }}>
                      <Photo img={m.img} height={144} />
                    </div>
                    <div>
                      <p style={{ margin: 0, fontFamily: fontDisplay, fontStyle: "italic", fontSize: 13, fontWeight: 700, color: LOGO }}>{m.en}</p>
                      <h3 style={{ fontFamily: fontGothic, fontSize: 17, fontWeight: 700, color: INK, margin: "1px 0 0" }}>{m.ja}</h3>
                      <p style={{ fontSize: 13, lineHeight: 1.75, color: DIM, margin: "5px 0 0" }}>{m.body}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Notes items={[c.method.note]} />
            </section>

            {/* ── コンセプト ── */}
            <section style={{ padding: SEC_PAD, background: ROSE }}>
              <Eyebrow text={c.message.eyebrow} color={BLUSH} />
              <p style={{ textAlign: "center", fontFamily: fontMincho, fontSize: 27, fontWeight: 700, letterSpacing: "0.08em", color: "#FFFFFF", margin: 0, lineHeight: 1.6 }}>{nl(c.message.quote)}</p>
              <p style={{ textAlign: "center", fontFamily: fontMincho, fontSize: 13.5, fontWeight: 600, letterSpacing: "0.04em", color: "#FFFFFF", margin: "12px 0 0" }}>{c.message.sub}</p>
              <p style={{ fontSize: 14, lineHeight: 2, color: "#FFFFFF", margin: "20px 0 0" }}>{c.message.body}</p>
            </section>

            {/* ── 予約の取りやすさ ── */}
            <section style={{ padding: SEC_PAD, background: PALE }}>
              <Eyebrow text={c.system.eyebrow} />
              <SectionHeading text={c.system.heading} />
              <div style={{ position: "relative", marginTop: 30 }}>
                <Photo img={c.system.img} height={360} />
                <span style={{ position: "absolute", top: -13, left: 14, display: "inline-block", padding: "6px 12px", background: MAIN, color: "#FFFFFF", fontSize: 13, fontWeight: 700, letterSpacing: "0.04em", borderRadius: 2 }}>
                  {c.system.badge}
                </span>
              </div>
              <p style={{ fontSize: 14, lineHeight: 2, color: INK, margin: "18px 0 0" }}>{c.system.body}</p>
              <Notes items={[c.system.note]} />
            </section>

            {/* ── 手ぶら ── */}
            <section style={{ padding: SEC_PAD, background: "#FFFFFF" }}>
              <SectionHeading text={c.tebura.heading} />
              <p style={{ fontSize: 14, lineHeight: 2, color: INK, margin: "16px 0 0" }}>{c.tebura.body}</p>
              <p style={{ margin: "14px 0 0", textAlign: "center", fontSize: 15, fontWeight: 700, letterSpacing: "0.04em", color: ROSE_DEEP }}>{c.tebura.scenes.join("／")}</p>
              <Photo img={c.tebura.img} height={400} style={{ marginTop: 18 }} />
              <Notes items={[c.tebura.note]} />
            </section>

            {/* ── 選ばれる5つの理由 ── */}
            <section style={{ padding: "48px 22px 52px", background: PALE }}>
              <Eyebrow text="REASON" />
              <SectionHeading text={c.reasons.heading} fontSize={22} />
              {c.reasons.items.map((item) => (
                <div key={item.num} style={{ marginTop: 36 }}>
                  <Photo img={item.img} height={300} />
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginTop: 16 }}>
                    <span style={{ flexShrink: 0, fontFamily: fontMincho, fontSize: 30, fontWeight: 700, lineHeight: 1, color: ROSE, paddingTop: 2 }}>{item.num}</span>
                    <h3 style={{ fontFamily: fontMincho, fontWeight: 700, fontSize: 19, lineHeight: 1.55, letterSpacing: "0.02em", margin: 0, color: INK }}>{nl(item.title)}</h3>
                  </div>
                  <p style={{ fontSize: 14, lineHeight: 1.95, color: INK, margin: "12px 0 0" }}>{item.body}</p>
                  {item.note && <p style={{ fontSize: 11.5, lineHeight: 1.7, color: DIM, margin: "6px 0 0" }}>{item.note}</p>}
                </div>
              ))}
              <CtaButton sub={c.reasons.ctaSub} top={34} />
            </section>

            {/* ── お客様の声 ── */}
            <section style={{ padding: SEC_PAD, background: "#FFFFFF" }}>
              <Eyebrow text="VOICE" />
              <SectionHeading text={c.voices.heading} />
              <div style={{ marginTop: 22 }}>
                {c.voices.items.map((v) => (
                  <figure key={v.meta} style={{ margin: "0 0 14px", padding: "16px 18px", background: PALE, borderLeft: `3px solid ${LOGO}` }}>
                    <p style={{ margin: 0, fontFamily: fontGothic, fontSize: 15.5, fontWeight: 700, lineHeight: 1.5, color: INK }}>{v.title}</p>
                    <blockquote style={{ margin: "8px 0 0", fontSize: 13.5, lineHeight: 1.9, color: INK }}>{v.comment}</blockquote>
                    <figcaption style={{ marginTop: 6, fontSize: 12.5, color: DIM, textAlign: "right" }}>{v.meta}</figcaption>
                  </figure>
                ))}
              </div>
              <Notes items={c.voices.notes} top={4} />
            </section>

            {/* ── 体験の流れ ── */}
            <section style={{ padding: SEC_PAD, background: PALE }}>
              <Eyebrow text="FLOW" />
              <SectionHeading text={c.flow.heading} />
              <ol style={{ listStyle: "none", margin: "26px 0 0", padding: 0 }}>
                {c.flow.steps.map((s, i) => (
                  <li key={s.title} style={{ display: "flex", gap: 14 }}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                      <span style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", width: 32, height: 32, borderRadius: "50%", background: MAIN, color: "#FFFFFF", fontFamily: fontMincho, fontWeight: 700, fontSize: 15 }}>
                        {i + 1}
                      </span>
                      {i < c.flow.steps.length - 1 && <span style={{ width: 1, flex: 1, background: LOGO, margin: "4px 0" }} />}
                    </div>
                    <div style={{ paddingBottom: i < c.flow.steps.length - 1 ? 20 : 0 }}>
                      <h3 style={{ fontFamily: fontGothic, fontSize: 16, fontWeight: 700, lineHeight: "32px", color: INK, margin: 0 }}>{s.title}</h3>
                      <p style={{ fontSize: 13.5, lineHeight: 1.8, color: DIM, margin: "2px 0 0" }}>{s.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <Notes items={[c.flow.note]} top={18} />
            </section>

            {/* ── FAQ ── */}
            <section style={{ padding: SEC_PAD, background: CREAM }}>
              <Eyebrow text="FAQ" />
              <SectionHeading text={c.faq.heading} />
              <div style={{ marginTop: 22 }}>
                <FaqAccordion items={c.faq.items} accent={ROSE} dim={DIM} line={LINE} />
              </div>
            </section>

            {/* ── 店舗案内（撮影場所が未確認のため写真は使わず地図で見せる） ── */}
            <section id="access" style={{ padding: SEC_PAD, background: PALE }}>
              <Eyebrow text="ACCESS" />
              <SectionHeading text={c.access.heading} />
              <div style={{ marginTop: 22, background: "#FFFFFF", border: `1px solid ${LINE}`, borderRadius: 4, overflow: "hidden" }}>
                <iframe
                  title={`${c.access.name}の地図`}
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(c.access.mapQuery)}&z=17&output=embed`}
                  loading="lazy"
                  style={{ display: "block", width: "100%", height: 220, border: 0 }}
                />
                <div style={{ padding: "18px 18px 20px" }}>
                  <h3 style={{ fontFamily: fontMincho, fontWeight: 700, fontSize: 18, letterSpacing: "0.04em", margin: 0, color: INK }}>{c.access.name}</h3>
                  <p style={{ fontSize: 13.5, lineHeight: 1.9, color: INK, margin: "8px 0 0" }}>
                    {c.access.address}
                    <br />
                    <b>{c.access.station}</b>
                    <br />
                    {c.access.hours}｜{c.access.holiday}
                  </p>
                  <p style={{ fontSize: 13.5, fontWeight: 700, color: ROSE_DEEP, margin: "14px 0 0" }}>{c.access.routeHeading}</p>
                  <ol style={{ listStyle: "decimal", margin: "6px 0 0", padding: "0 0 0 20px" }}>
                    {c.access.route.map((r) => (
                      <li key={r} style={{ fontSize: 13, lineHeight: 1.8, color: DIM }}>
                        {r}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </section>

            {/* ── 予約フォーム（現状LP sakura-shinjuku-sanchome2 と同じ項目・送信先・サンクスページ） ── */}
            <section id="form" style={{ background: "#FFFFFF", scrollMarginTop: 8 }}>
              <ImageSlot
                src={c.form.photo.src}
                placeholder={c.form.photo.placeholder}
                alt={c.form.photo.placeholder}
                objectPosition="center top"
                loading="lazy"
                style={{ width: "100%", height: 380, background: BLUSH }}
              />
              <div style={{ padding: "30px 22px 48px" }}>
                <Eyebrow text={c.form.eyebrow} />
                <SectionHeading text={c.form.heading} />
                <p style={{ textAlign: "center", fontSize: 14, lineHeight: 1.85, color: DIM, margin: "12px 0 0" }}>{nl(c.form.lead)}</p>
                <div style={{ display: "flex", justifyContent: "center", gap: 0, margin: "16px 0 0", border: `1px solid ${LINE}`, borderRadius: 4, background: PALE }}>
                  {c.sticky.offers.map((o, i) => (
                    <span key={o} style={{ flex: 1, textAlign: "center", padding: "9px 0", fontSize: 14, fontWeight: 700, color: ROSE_DEEP, borderLeft: i ? `1px solid ${LINE}` : "none" }}>
                      {o}
                    </span>
                  ))}
                </div>
                <div style={{ marginTop: 20 }}>
                  <SlotForm
                    clientSlug={c.slug}
                    bookedSlugs={c.form.bookedSlugs}
                    accent={ROSE}
                    fields={c.form.fields}
                    submitLabel={c.form.submitLabel}
                    submitStyle={{ background: ROSE, boxShadow: "none", borderRadius: 999 }}
                    microcopy={<span style={{ color: ROSE_DEEP, fontWeight: 700 }}>{c.form.microcopy}</span>}
                    disclaimer={nl(c.form.disclaimer)}
                    errorMessage={c.form.errorMessage}
                    // 送信完了はサンクスページ（thanks.tsx）で見せる。
                    thanksHref={`/${c.slug}/thanks`}
                  />
                </div>
                <Notes items={c.perkNotes} top={16} />
              </div>
            </section>
          </main>

          {/* ── footer ── */}
          <footer style={{ background: MAIN, padding: "28px 22px 32px", textAlign: "center" }}>
            {c.footer.lines.map((l, i) => (
              <p
                key={l}
                style={{
                  fontSize: i === 0 ? 15 : 11.5,
                  fontFamily: i === 0 ? fontMincho : fontSans,
                  fontWeight: i === 0 ? 700 : 400,
                  letterSpacing: i === 0 ? "0.08em" : "0.02em",
                  color: i === 0 ? "#FFFFFF" : "rgba(255,255,255,0.78)",
                  lineHeight: 1.8,
                  margin: i === 0 ? 0 : "4px 0 0",
                }}
              >
                {l}
              </p>
            ))}
            <p style={{ margin: "12px 0 0", fontSize: 11, color: "rgba(255,255,255,0.6)" }}>© SAKURA</p>
          </footer>
        </LPCanvas>
      </div>

      <StickyFooterCTA
        anchor="#form"
        buttonText={c.cta.text}
        showAfter={700}
        buttonGradient={ROSE}
        shadowColor="rgba(78,52,57,0.18)"
        borderColor="rgba(238,133,147,0.45)"
        note={<span style={{ fontSize: 12.5, fontWeight: 700, color: ROSE_DEEP }}>{c.sticky.note}</span>}
        offers={c.sticky.offers.map((o) => (
          <span key={o} style={{ fontSize: 13.5, fontWeight: 700, color: INK }}>
            {o}
          </span>
        ))}
      />
    </LPShell>
  );
}
