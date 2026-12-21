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
 * 2026-12-21 デザイン修正指示書（「AI感をなくす」）で全面的に組み直した版。
 * 文言・料金・条件の出典は brief.md、未確認の項目は CONFIRM.md。
 *
 * デザインの基準（修正指示書 §2〜§3）:
 *   - 情報を箱に入れて整理しない。写真・見出し・余白・地色の切り替えで区切る。
 *     白カード・影・ピル型・小アイコン＋説明文の並び・グラデーションの装飾は使わない
 *     （写真の上に文字を載せる箇所の暗幕だけは、読ませるための例外）。
 *   - セクションごとに写真の置き方を変える: 全面／右に寄せる／左に寄せる／文字を重ねる／縦組みの名前と組む。
 *   - 見出しは Noto Serif JP、本文は Noto Sans JP、数字と英字は Cormorant Garamond。
 *     太字は強調したい箇所だけ。英字の見出しは機械的に付けない。
 *   - 同じ写真は2回使わない（写真の割り当ては brief.md §5）。
 *
 * 設計ルール:
 *   1. 幅390pxの1枚のキャンバス（<LPCanvas>）。vw/vh は使わない（CLAUDE.md §16-17）。
 *      キャンバス外の地色を敷く `minHeight: "100vh"` だけが例外。
 *   2. CVは STORES 予約。CTAはすべて config の `ctaUrl` へ別タブで遷移し、
 *      `data-cta` の位置を ReserveTracker が dataLayer / fbq に送る。
 *   3. 「2回目も980円」は条件と導線が決まるまで載せない。「2回で980円」と読める表記は禁止。
 *   4. 断定表現（必ず改善・確実に痩せる 等）、期間・人数限定の特典、架空の口コミ・実績は書かない。
 */

/* ── design tokens（修正指示書 §3④の推奨色。公式HPの生成り・焦げ茶に近い値） ── */
const IVORY = "#F7F3ED";
const BEIGE = "#E8DFD2";
const BROWN = "#884B35"; // 生成り地で約6:1
const DARK = "#49372E";
const WHITE = "#FFFFFF";
const TEXT = "#333333";
const DIM = "#6B5F57";
const LINE = "#DCD1C3";
const ON_DARK = "rgba(247,243,237,0.84)";
const ACCENT_ON_DARK = "#E3C6B4";
const PAGE_BG = "#E6DED3";

const FONT_CSS =
  "https://fonts.googleapis.com/css2?family=Noto+Serif+JP:wght@400;500;600&family=Cormorant+Garamond:wght@500;600&display=swap";
const serif = "'Noto Serif JP', serif";
const sans = "'Noto Sans JP', sans-serif";
const latin = "'Cormorant Garamond', 'Noto Serif JP', serif";

const PAD = 24;

/** Render "\n"-separated text as line breaks. */
function nl(text: string): ReactNode {
  return text.split("\n").map((p, i, arr) => (
    <span key={i}>
      {p}
      {i < arr.length - 1 && <br />}
    </span>
  ));
}

/** 1行ずつ折り返さずに組む見出しの行。 */
function Lines({ lines }: { lines: readonly string[] }) {
  return (
    <>
      {lines.map((l) => (
        <span key={l} style={{ display: "block", whiteSpace: "nowrap" }}>
          {l}
        </span>
      ))}
    </>
  );
}

function H2({ children, align = "center", color = DARK, size = 24 }: { children: ReactNode; align?: "left" | "center"; color?: string; size?: number }) {
  return <h2 style={{ fontFamily: serif, fontWeight: 500, fontSize: size, lineHeight: 1.62, letterSpacing: "0.04em", color, margin: 0, textAlign: align }}>{children}</h2>;
}

function Notes({ items, color = DIM, align = "left" }: { items: string[]; color?: string; align?: "left" | "center" }) {
  return (
    <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 4 }}>
      {items.map((n) => (
        <p key={n} style={{ fontSize: 11.5, lineHeight: 1.75, color, margin: 0, textAlign: align }}>
          {n}
        </p>
      ))}
    </div>
  );
}

/** POINT番号。控えめに、英数字のセリフ体で。 */
function PointNo({ num, color = BROWN }: { num: string; color?: string }) {
  return <div style={{ fontFamily: latin, fontSize: 15, fontWeight: 600, letterSpacing: "0.18em", color }}>POINT {num}</div>;
}

/** 予約ボタン。`position` は計測用の場所名（ReserveTracker が `data-cta` から読む）。 */
function CtaButton({ position, inverse = false }: { position: string; inverse?: boolean }) {
  return (
    <a
      href={config.ctaUrl}
      data-cta={position}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        height: 60,
        background: inverse ? WHITE : BROWN,
        color: inverse ? BROWN : WHITE,
        textDecoration: "none",
        fontFamily: sans,
        fontSize: 16.5,
        fontWeight: 700,
        letterSpacing: "0.07em",
        borderRadius: 3,
      }}
    >
      {config.ctaText}
      <span aria-hidden style={{ fontSize: 16, fontWeight: 400 }}>→</span>
    </a>
  );
}

/** ボタンのすぐ上に体験料金を1行で置く（修正指示書 §13「ボタン付近に体験料金」）。 */
function CtaWithPrice({ position, marginTop = 32 }: { position: string; marginTop?: number }) {
  const t = config.trial;
  return (
    <div style={{ marginTop }}>
      <p style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 8, margin: "0 0 10px", color: DARK }}>
        <span style={{ fontSize: 13.5 }}>{t.label}</span>
        <span style={{ fontFamily: latin, fontSize: 30, fontWeight: 600, lineHeight: 1, color: BROWN }}>{t.price}</span>
        <span style={{ fontSize: 13.5, marginLeft: -6 }}>円{t.tax}</span>
      </p>
      <CtaButton position={position} />
    </div>
  );
}

export default function Page() {
  const c = config;
  const t = c.trial;
  const [p1, p2, p3] = c.points.items;
  return (
    <LPShell clientSlug={c.slug} fallback={{ name: c.meta.title, status: c.status }}>
      <link rel="stylesheet" href={FONT_CSS} precedence="default" />
      <div style={{ fontFamily: sans, background: PAGE_BG, minHeight: "100vh", color: TEXT, fontVariantNumeric: "lining-nums" }}>
        <LPCanvas background={IVORY}>
          {/* ── header ── */}
          <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "11px 20px", background: IVORY }}>
            <span role="img" aria-label="Pilates E-studio" style={{ fontFamily: latin, fontSize: 24, fontWeight: 600, letterSpacing: "0.02em", color: DARK, lineHeight: 1.1 }}>
              Pilates <span style={{ color: BROWN }}>E</span>-studio
            </span>
            <span style={{ fontSize: 12, color: DARK, whiteSpace: "nowrap" }}>
              参宮橋駅 <b style={{ fontWeight: 700 }}>徒歩1分</b>
            </span>
          </header>

          {/* ── ① FV: 写真とキャッチを一体に ── */}
          <section style={{ position: "relative", height: 520 }}>
            <ImageSlot
              src={c.fv.hero.src}
              alt={c.fv.hero.alt}
              placeholder={c.fv.hero.placeholder}
              objectPosition={c.fv.hero.position ?? "center"}
              loading="eager"
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", background: BEIGE }}
            />
            {/* 文字を読ませるための暗幕（装飾のグラデーションではない） */}
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(40,28,22,0) 40%, rgba(40,28,22,0.55) 68%, rgba(40,28,22,0.78) 100%)" }} />
            <div style={{ position: "absolute", left: PAD, right: PAD, bottom: 26, color: WHITE }}>
              <p style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 12.5, letterSpacing: "0.08em", margin: 0, opacity: 0.94 }}>
                <span style={{ width: 22, height: 1, background: WHITE }} />
                {c.fv.kicker}
              </p>
              <h1 style={{ fontFamily: serif, fontWeight: 500, fontSize: 36, lineHeight: 1.42, letterSpacing: "0.08em", margin: "14px 0 0" }}>
                <Lines lines={c.fv.catchLines} />
              </h1>
              <p style={{ fontFamily: serif, fontWeight: 500, fontSize: 17.5, letterSpacing: "0.04em", whiteSpace: "nowrap", margin: "14px 0 0" }}>{c.fv.catchSub}</p>
            </div>
          </section>

          {/* 体験料金＋CTA（初期表示に入る位置） */}
          <div style={{ padding: `20px ${PAD}px 28px`, background: IVORY }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
              <div style={{ fontSize: 14, lineHeight: 1.55, color: DARK, textAlign: "right" }}>
                初回体験レッスン
                <br />
                <span style={{ fontFamily: serif, fontSize: 17, fontWeight: 500 }}>60分</span>
              </div>
              <span style={{ width: 1, alignSelf: "stretch", background: LINE }} />
              <div style={{ display: "flex", alignItems: "baseline", color: BROWN }}>
                <span style={{ fontFamily: latin, fontSize: 70, fontWeight: 600, lineHeight: 0.9, letterSpacing: "0.01em" }}>{t.price}</span>
                <span style={{ display: "flex", flexDirection: "column", marginLeft: 4 }}>
                  <span style={{ fontSize: 11, color: DIM, lineHeight: 1.3 }}>{t.tax}</span>
                  <span style={{ fontFamily: serif, fontSize: 24, fontWeight: 500, lineHeight: 1.1 }}>円</span>
                </span>
              </div>
            </div>
            <div style={{ marginTop: 16 }}>
              <CtaButton position="fv" />
            </div>
            <Notes items={[c.trialNote]} />
          </div>

          {/* サブコピーと訴求ポイント */}
          <section style={{ padding: `48px ${PAD}px 52px`, background: WHITE, textAlign: "center" }}>
            <p style={{ fontFamily: serif, fontWeight: 500, fontSize: 21, lineHeight: 1.7, letterSpacing: "0.04em", color: DARK, margin: 0 }}>
              <Lines lines={c.fv.leadTitle} />
            </p>
            <p style={{ fontSize: 15, lineHeight: 1.9, color: DIM, margin: "12px 0 0" }}>{nl(c.fv.lead)}</p>
            <div style={{ display: "grid", gridTemplateColumns: "auto auto", justifyContent: "center", columnGap: 30, rowGap: 12, marginTop: 28, paddingTop: 24, borderTop: `1px solid ${LINE}` }}>
              {c.fv.points.map((p) => (
                <span key={p} style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 15, fontWeight: 500, color: DARK, whiteSpace: "nowrap", textAlign: "left" }}>
                  <span style={{ width: 5, height: 5, background: BROWN, flexShrink: 0 }} />
                  {p}
                </span>
              ))}
            </div>
          </section>

          {/* ── ② お悩み: 写真を右に寄せ、リストは罫線だけ ── */}
          <section style={{ padding: "60px 0 60px", background: BEIGE }}>
            <div style={{ padding: `0 ${PAD}px` }}>
              <H2 align="left">
                <Lines lines={c.worry.heading} />
              </H2>
            </div>
            <ImageSlot
              src={c.worry.img.src}
              placeholder={c.worry.img.placeholder}
              objectPosition={c.worry.img.position ?? "center"}
              loading="lazy"
              style={{ height: 250, marginTop: 28, marginLeft: 72, background: IVORY }}
            />
            <ul style={{ listStyle: "none", margin: "22px 0 0", padding: `0 ${PAD}px` }}>
              {c.worry.items.map((w) => (
                <li key={w} style={{ display: "flex", gap: 12, padding: "13px 0", borderBottom: "1px solid rgba(73,55,46,0.16)" }}>
                  <span aria-hidden style={{ flexShrink: 0, fontSize: 14, lineHeight: "26px", color: BROWN }}>✓</span>
                  <span style={{ fontSize: 15, lineHeight: 1.75, color: TEXT }}>{nl(w)}</span>
                </li>
              ))}
            </ul>
            <p style={{ fontFamily: serif, fontWeight: 500, fontSize: 19, lineHeight: 1.8, letterSpacing: "0.03em", color: DARK, textAlign: "center", margin: "36px 0 0" }}>
              {c.worry.closing[0]}
              <br />
              <span style={{ whiteSpace: "nowrap", color: BROWN }}>{c.worry.closing[1]}</span>
            </p>
          </section>

          {/* ── ③ 3つの特長: 全面 → 右寄せ＋重ねた文字 → 濃色の帯 ── */}
          <section style={{ paddingTop: 64, background: IVORY }}>
            <H2>{c.points.heading}</H2>

            {/* POINT 01: 写真を全面に */}
            <article style={{ marginTop: 32 }}>
              <ImageSlot src={p1.img.src} placeholder={p1.img.placeholder} objectPosition={p1.img.position ?? "center"} loading="lazy" style={{ width: "100%", height: 430, background: BEIGE }} />
              <div style={{ padding: `26px ${PAD}px 0` }}>
                <PointNo num={p1.num} />
                <h3 style={{ fontFamily: serif, fontWeight: 500, fontSize: 24, lineHeight: 1.6, letterSpacing: "0.03em", color: DARK, margin: "8px 0 0" }}>
                  <Lines lines={p1.heading} />
                </h3>
                <p style={{ fontSize: 15, lineHeight: 1.9, color: TEXT, margin: "14px 0 0" }}>{p1.body}</p>
              </div>
            </article>

            {/* POINT 02: 写真を右に寄せ、白い面を左から重ねる */}
            <article style={{ marginTop: 64 }}>
              <ImageSlot src={p2.img.src} placeholder={p2.img.placeholder} objectPosition={p2.img.position ?? "center"} loading="lazy" style={{ height: 380, marginLeft: 88, background: BEIGE }} />
              <div style={{ position: "relative", marginTop: -84, marginRight: 40, background: WHITE, padding: `28px ${PAD}px 30px` }}>
                <PointNo num={p2.num} />
                <h3 style={{ fontFamily: serif, fontWeight: 500, fontSize: 23, lineHeight: 1.6, letterSpacing: "0.03em", color: DARK, margin: "8px 0 0" }}>
                  <Lines lines={p2.heading} />
                </h3>
                <p style={{ fontSize: 15, lineHeight: 1.9, color: TEXT, margin: "14px 0 0" }}>{p2.body}</p>
              </div>
            </article>

            {/* POINT 03: 濃色の帯に、文字 → 写真の順 */}
            <article style={{ marginTop: 64, background: DARK, paddingTop: 56 }}>
              <div style={{ padding: `0 ${PAD}px` }}>
                <PointNo num={p3.num} color={ACCENT_ON_DARK} />
                <h3 style={{ fontFamily: serif, fontWeight: 500, fontSize: 24, lineHeight: 1.6, letterSpacing: "0.03em", color: IVORY, margin: "8px 0 0" }}>
                  <Lines lines={p3.heading} />
                </h3>
                <p style={{ fontSize: 15, lineHeight: 1.9, color: ON_DARK, margin: "14px 0 0" }}>{p3.body}</p>
              </div>
              <ImageSlot src={p3.img.src} placeholder={p3.img.placeholder} objectPosition={p3.img.position ?? "center"} loading="lazy" style={{ width: "100%", height: 300, marginTop: 34, background: "#5A473D" }} />
            </article>
          </section>

          {/* ── ④ 専用マシン: 全景 → マシンごとに写真を左右交互 ── */}
          <section style={{ padding: "64px 0 60px", background: WHITE }}>
            <div style={{ padding: `0 ${PAD}px` }}>
              <H2>
                <Lines lines={c.machines.heading} />
              </H2>
              <p style={{ fontSize: 15, lineHeight: 1.9, color: DIM, textAlign: "center", margin: "14px 0 0" }}>{nl(c.machines.lead)}</p>
            </div>
            <ImageSlot
              src={c.machines.overview.src}
              alt={c.machines.overview.alt}
              placeholder={c.machines.overview.placeholder}
              objectPosition={c.machines.overview.position ?? "center"}
              loading="lazy"
              style={{ width: "100%", height: 250, marginTop: 28, background: BEIGE }}
            />
            <div style={{ padding: `4px ${PAD}px 0` }}>
              {c.machines.items.map((m, i) => (
                <div key={m.name} style={{ display: "flex", flexDirection: i % 2 === 1 ? "row-reverse" : "row", gap: 18, alignItems: "center", paddingTop: 28 }}>
                  <ImageSlot src={m.img.src} placeholder={m.img.placeholder} objectPosition={m.img.position ?? "center"} loading="lazy" style={{ flexShrink: 0, width: 148, height: 172, background: BEIGE }} />
                  <div>
                    <div style={{ fontFamily: latin, fontSize: 15, fontWeight: 600, letterSpacing: "0.14em", color: BROWN }}>{m.en}</div>
                    <h3 style={{ fontFamily: serif, fontWeight: 500, fontSize: 20, letterSpacing: "0.04em", color: DARK, margin: "2px 0 0" }}>{m.name}</h3>
                    <p style={{ fontSize: 14, lineHeight: 1.8, color: DIM, margin: "8px 0 0" }}>{m.body}</p>
                  </div>
                </div>
              ))}
              <Notes items={[c.machines.note]} />
              <CtaWithPrice position="machines" marginTop={36} />
            </div>
          </section>

          {/* ── ⑤ 通いやすさ: 大きな「1分」と、左に寄せた写真 ── */}
          <section style={{ paddingTop: 60, background: BEIGE }}>
            <div style={{ padding: `0 ${PAD}px` }}>
              <H2 align="left">
                <Lines lines={c.access1.heading} />
              </H2>
              <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 26, color: DARK }}>
                <span style={{ fontFamily: serif, fontSize: 19, fontWeight: 500 }}>{c.access1.station}</span>
                <span style={{ fontFamily: serif, fontSize: 19, fontWeight: 500, marginLeft: 8 }}>徒歩</span>
                <span style={{ fontFamily: latin, fontSize: 96, fontWeight: 600, lineHeight: 0.8, color: BROWN }}>1</span>
                <span style={{ fontFamily: serif, fontSize: 26, fontWeight: 500 }}>分</span>
              </div>
              <p style={{ fontSize: 14, color: DIM, margin: "10px 0 0" }}>{c.access1.route}</p>
            </div>
            <ImageSlot src={c.access1.img.src} placeholder={c.access1.img.placeholder} objectPosition={c.access1.img.position ?? "center"} loading="lazy" style={{ height: 280, marginTop: 30, marginRight: 64, background: IVORY }} />
            <div style={{ padding: `34px ${PAD}px 60px` }}>
              <h3 style={{ fontFamily: serif, fontWeight: 500, fontSize: 21, letterSpacing: "0.05em", color: DARK, margin: 0 }}>{c.access1.amenitiesHeading}</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", marginTop: 18 }}>
                {c.access1.amenities.map((a, i) => (
                  <div key={a} style={{ textAlign: "center", padding: "4px 0", borderLeft: i > 0 ? "1px solid rgba(73,55,46,0.22)" : "none" }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: DARK, whiteSpace: "nowrap" }}>{a}</div>
                    <div style={{ fontFamily: serif, fontSize: 13, color: BROWN, marginTop: 2 }}>完備</div>
                  </div>
                ))}
              </div>
              <p style={{ fontSize: 14, color: DIM, margin: "16px 0 0" }}>{c.access1.amenitiesNote}</p>
            </div>
          </section>

          {/* ── ⑥ インストラクター: 縦組みの名前と大きな写真 ── */}
          <section style={{ padding: "64px 0 60px", background: IVORY }}>
            <div style={{ position: "relative" }}>
              <div style={{ position: "absolute", left: 18, top: 0, display: "flex", gap: 6, writingMode: "vertical-rl" }}>
                <span style={{ fontFamily: latin, fontSize: 52, fontWeight: 500, letterSpacing: "0.18em", lineHeight: 1, color: DARK }}>{c.instructor.name}</span>
                <span style={{ fontFamily: latin, fontSize: 15, fontWeight: 600, letterSpacing: "0.3em", color: BROWN }}>{c.instructor.role}</span>
              </div>
              <ImageSlot src={c.instructor.img.src} alt={c.instructor.img.alt} placeholder={c.instructor.img.placeholder} objectPosition={c.instructor.img.position ?? "center"} loading="lazy" style={{ height: 420, marginLeft: 100, background: BEIGE }} />
            </div>
            <div style={{ padding: `30px ${PAD}px 0` }}>
              <p style={{ fontSize: 12.5, color: DIM, margin: 0 }}>インストラクター</p>
              <p style={{ fontFamily: serif, fontSize: 17, fontWeight: 400, lineHeight: 2, letterSpacing: "0.02em", color: DARK, margin: "10px 0 0" }}>{c.instructor.profile}</p>
              <div style={{ marginTop: 22, paddingTop: 16, borderTop: `1px solid ${LINE}` }}>
                <p style={{ fontSize: 12.5, fontWeight: 700, color: BROWN, margin: 0 }}>所有資格</p>
                <ul style={{ listStyle: "none", margin: "6px 0 0", padding: 0 }}>
                  {c.instructor.certs.map((cert) => (
                    <li key={cert} style={{ fontSize: 13, lineHeight: 1.8, color: DIM }}>
                      {nl(cert)}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* ── ⑦ グループレッスンとの違い（3項目） ── */}
          <section style={{ padding: `64px ${PAD}px 56px`, background: WHITE }}>
            <H2 size={23}>
              <Lines lines={c.compare.heading} />
            </H2>
            <p style={{ fontSize: 14.5, lineHeight: 1.9, color: DIM, textAlign: "center", margin: "14px 0 0" }}>{nl(c.compare.lead)}</p>
            <div style={{ marginTop: 30 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", alignItems: "end" }}>
                <div style={{ fontSize: 12.5, color: DIM, textAlign: "center", padding: "0 0 10px" }}>{c.compare.columns[0]}</div>
                <div style={{ fontFamily: latin, fontSize: 18, fontWeight: 600, letterSpacing: "0.06em", color: BROWN, textAlign: "center", padding: "10px 0 8px", background: IVORY }}>{c.compare.columns[1]}</div>
              </div>
              {c.compare.rows.map((r) => (
                <div key={r.item} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", borderTop: `1px solid ${LINE}` }}>
                  <div style={{ padding: "14px 6px 16px" }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: DIM }}>{r.item}</div>
                    <p style={{ fontSize: 13.5, lineHeight: 1.7, color: DIM, margin: "6px 0 0" }}>{nl(r.group)}</p>
                  </div>
                  <div style={{ padding: "14px 12px 16px", background: IVORY }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: BROWN }}>{r.item}</div>
                    <p style={{ fontSize: 14.5, fontWeight: 700, lineHeight: 1.7, color: DARK, margin: "6px 0 0" }}>{nl(r.ours)}</p>
                  </div>
                </div>
              ))}
            </div>
            <Notes items={[c.compare.note]} />
          </section>

          {/* ── ⑧ 体験料金: ブラウンの面に大きな980円とCTA ── */}
          <section style={{ background: BROWN, color: WHITE }}>
            <ImageSlot src={c.offer.img.src} placeholder={c.offer.img.placeholder} objectPosition={c.offer.img.position ?? "center"} loading="lazy" style={{ width: "100%", height: 250, background: DARK }} />
            <div style={{ padding: `46px ${PAD}px 56px` }}>
              <H2 color={WHITE} size={27}>
                {c.offer.heading}
              </H2>
              <div style={{ textAlign: "center", marginTop: 22 }}>
                <div style={{ fontSize: 15, letterSpacing: "0.06em" }}>{t.label}</div>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", marginTop: 4 }}>
                  <span style={{ fontFamily: latin, fontSize: 100, fontWeight: 600, lineHeight: 0.95 }}>{t.price}</span>
                  <span style={{ fontFamily: serif, fontSize: 28, fontWeight: 500, marginLeft: 4 }}>円</span>
                  <span style={{ fontSize: 14, marginLeft: 2 }}>{t.tax}</span>
                </div>
              </div>
              <div style={{ marginTop: 22 }}>
                <CtaButton position="offer" inverse />
              </div>
              <p style={{ fontSize: 14, lineHeight: 1.8, textAlign: "center", color: "rgba(255,255,255,0.92)", margin: "14px 0 0" }}>{nl(c.offer.includes)}</p>

              <ol style={{ listStyle: "none", margin: "36px 0 0", padding: 0, borderTop: "1px solid rgba(255,255,255,0.28)" }}>
                {c.offer.steps.map((s) => (
                  <li key={s.num} style={{ display: "flex", gap: 16, padding: "16px 0", borderBottom: "1px solid rgba(255,255,255,0.28)" }}>
                    <span style={{ flexShrink: 0, width: 30, fontFamily: latin, fontSize: 26, fontWeight: 600, lineHeight: 1.1, color: ACCENT_ON_DARK }}>{s.num}</span>
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 700 }}>{s.title}</div>
                      <p style={{ fontSize: 14, lineHeight: 1.75, color: "rgba(255,255,255,0.86)", margin: "4px 0 0" }}>{s.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <Notes items={c.offer.notes} color="rgba(255,255,255,0.8)" />
            </div>
          </section>

          {/* ── ⑨ お客様の声: 1件を大きく、残りは罫線で ── */}
          <section style={{ padding: `64px ${PAD}px 56px`, background: IVORY }}>
            <H2>
              <Lines lines={c.voices.heading} />
            </H2>
            {c.voices.items.map((v, i) =>
              i === 0 ? (
                <div key={v.title} style={{ marginTop: 30 }}>
                  <div aria-hidden style={{ fontFamily: latin, fontSize: 80, lineHeight: 0.6, height: 36, color: BROWN, opacity: 0.4 }}>“</div>
                  <h3 style={{ fontFamily: serif, fontWeight: 500, fontSize: 24, lineHeight: 1.55, letterSpacing: "0.03em", color: BROWN, margin: "6px 0 0" }}>{nl(v.title)}</h3>
                  <p style={{ fontSize: 15, lineHeight: 1.9, color: TEXT, margin: "14px 0 0" }}>{v.body}</p>
                  <p style={{ fontSize: 12.5, color: DIM, margin: "10px 0 0" }}>
                    {v.meta}｜{v.date}
                  </p>
                </div>
              ) : (
                <div key={v.title} style={{ marginTop: 28, paddingTop: 24, borderTop: `1px solid ${LINE}` }}>
                  <h3 style={{ fontFamily: serif, fontWeight: 500, fontSize: 18, lineHeight: 1.6, color: DARK, margin: 0 }}>{v.title}</h3>
                  <p style={{ fontSize: 14.5, lineHeight: 1.9, color: TEXT, margin: "8px 0 0" }}>{v.body}</p>
                  <p style={{ fontSize: 12.5, color: DIM, margin: "8px 0 0" }}>
                    {v.meta}｜{v.date}
                  </p>
                </div>
              ),
            )}
            <div style={{ marginTop: 32, paddingTop: 22, borderTop: `1px solid ${LINE}` }}>
              <p style={{ fontSize: 13, fontWeight: 700, color: DARK, margin: 0 }}>{c.voices.tagsHeading}</p>
              <ul style={{ listStyle: "none", margin: "10px 0 0", padding: 0, display: "flex", flexDirection: "column", gap: 4 }}>
                {c.voices.tags.map((tag) => (
                  <li key={tag} style={{ fontSize: 14, color: TEXT, whiteSpace: "nowrap" }}>
                    ・{tag}
                  </li>
                ))}
              </ul>
            </div>
            <Notes items={c.voices.notes} />
          </section>

          {/* ── ⑩ 料金表 ── */}
          <section style={{ padding: `64px ${PAD}px 56px`, background: WHITE }}>
            <H2>
              <Lines lines={c.price.heading} />
            </H2>
            <div style={{ marginTop: 28 }}>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 14px", background: DARK, color: IVORY, fontSize: 12.5, letterSpacing: "0.06em" }}>
                <span>{c.price.columns[0]}</span>
                <span>{c.price.columns[1]}</span>
              </div>
              {c.price.plans.map((p) => (
                <div key={p.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "15px 14px", borderBottom: `1px solid ${LINE}` }}>
                  <div>
                    <div style={{ fontSize: 15.5, fontWeight: 700, color: DARK }}>{p.name}</div>
                    <div style={{ fontSize: 12.5, color: DIM, marginTop: 2 }}>{p.pace}</div>
                  </div>
                  <span style={{ display: "flex", alignItems: "baseline", color: DARK, whiteSpace: "nowrap" }}>
                    <span style={{ fontFamily: latin, fontSize: 32, fontWeight: 600, lineHeight: 1 }}>{p.monthly}</span>
                    <span style={{ fontFamily: serif, fontSize: 15, marginLeft: 3 }}>円</span>
                  </span>
                </div>
              ))}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 14px", background: IVORY }}>
                <span style={{ fontSize: 14.5, fontWeight: 700, color: DARK }}>{c.price.single.name}</span>
                <span style={{ display: "flex", alignItems: "baseline", color: DARK }}>
                  <span style={{ fontFamily: latin, fontSize: 26, fontWeight: 600, lineHeight: 1 }}>{c.price.single.price}</span>
                  <span style={{ fontFamily: serif, fontSize: 14, marginLeft: 3 }}>円</span>
                </span>
              </div>
            </div>
            <Notes items={c.price.notes} />
            <CtaWithPrice position="price" marginTop={36} />
          </section>

          {/* ── ⑪ FAQ ── */}
          <section style={{ padding: `64px ${PAD}px 56px`, background: IVORY }}>
            <H2>{c.faq.heading}</H2>
            <div style={{ marginTop: 26 }}>
              <FaqAccordion items={c.faq.items} accent={BROWN} ink={DARK} dim={DIM} line={LINE} />
            </div>
          </section>

          {/* ── ⑫ スタジオ案内 ── */}
          <section id="access" style={{ padding: `64px ${PAD}px 60px`, background: WHITE }}>
            <H2>{c.access.heading}</H2>
            <iframe
              title={`${c.access.name}の地図`}
              src={`https://maps.google.com/maps?q=${encodeURIComponent(c.access.mapQuery)}&z=17&output=embed`}
              loading="lazy"
              style={{ display: "block", width: "100%", height: 230, border: 0, marginTop: 26 }}
            />
            <div style={{ marginTop: 22 }}>
              <div style={{ fontFamily: latin, fontSize: 26, fontWeight: 600, letterSpacing: "0.02em", color: DARK }}>{c.access.name}</div>
              <p style={{ fontSize: 15, lineHeight: 1.8, color: TEXT, margin: "6px 0 0" }}>{c.access.address}</p>
              <p style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.8, color: BROWN, margin: "2px 0 0" }}>{c.access.route}</p>
              <div style={{ display: "flex", gap: 16, marginTop: 14, paddingTop: 14, borderTop: `1px solid ${LINE}` }}>
                <span style={{ flexShrink: 0, fontSize: 13, color: DIM, lineHeight: 1.9 }}>営業時間</span>
                <p style={{ fontSize: 14.5, lineHeight: 1.9, color: TEXT, margin: 0 }}>{nl(c.access.hours.join("\n"))}</p>
              </div>
            </div>
          </section>

          {/* ── ⑬ 最終CTA: 写真に見出しを重ねる ── */}
          <section id="reserve" style={{ background: IVORY }}>
            <div style={{ position: "relative", height: 420 }}>
              <ImageSlot src={c.final.img.src} placeholder={c.final.img.placeholder} objectPosition={c.final.img.position ?? "center"} loading="lazy" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", background: BEIGE }} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(40,28,22,0) 45%, rgba(40,28,22,0.7) 100%)" }} />
              <h2 style={{ position: "absolute", left: PAD, right: PAD, bottom: 28, fontFamily: serif, fontWeight: 500, fontSize: 26, lineHeight: 1.6, letterSpacing: "0.05em", color: WHITE, margin: 0 }}>
                <Lines lines={c.final.heading} />
              </h2>
            </div>
            <div style={{ padding: `30px ${PAD}px 56px` }}>
              <p style={{ fontSize: 15, lineHeight: 1.9, color: DIM, margin: 0 }}>{nl(c.final.lead)}</p>
              <CtaWithPrice position="final" marginTop={26} />
              <Notes items={c.final.notes} />
            </div>
          </section>

          {/* ── footer ── */}
          <footer style={{ background: DARK, padding: `30px ${PAD}px 32px`, textAlign: "center" }}>
            <div role="img" aria-label="Pilates E-studio" style={{ fontFamily: latin, fontSize: 26, fontWeight: 600, letterSpacing: "0.02em", color: IVORY }}>
              Pilates <span style={{ color: ACCENT_ON_DARK }}>E</span>-studio
            </div>
            {c.footer.lines.map((l) => (
              <p key={l} style={{ fontSize: 12, letterSpacing: "0.03em", color: "rgba(247,243,237,0.72)", lineHeight: 1.8, margin: "6px 0 0" }}>
                {l}
              </p>
            ))}
          </footer>
        </LPCanvas>
      </div>

      <ReserveTracker reserveUrl={c.ctaUrl} />

      <StickyReserve
        href={c.ctaUrl}
        label="初回体験 60分"
        value={`${t.price}円`}
        sub={t.tax}
        buttonText={c.ctaText}
        showAfter={640}
        hideAt="#reserve"
        colors={{ bg: IVORY, line: LINE, ink: DARK, dim: DIM, accent: BROWN, button: BROWN, buttonText: WHITE }}
      />
    </LPShell>
  );
}
