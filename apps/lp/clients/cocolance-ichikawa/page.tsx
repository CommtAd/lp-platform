import type { CSSProperties, ReactNode } from "react";
import LPShell from "@/components/LPShell";
import LPCanvas from "@/components/LPCanvas";
import ImageSlot from "@/components/ImageSlot";
import FaqList from "./FaqList";
import CtaTracker from "./CtaTracker";
import StickyReserve from "./StickyReserve";
import config, { type Benefit, type Slot } from "./config";

/**
 * COCOLANCE 市川店 — Meta広告用LP（女性専門・完全個室パーソナルマシンピラティス）。
 *
 * セクション順は指示書 §8 の20セクション（ヘッダー → FV → 初回体験キャンペーン → お悩み →
 * 無料姿勢分析 → 目指せる未来 → 選ばれる理由 → キャンペーンCTA → 初心者 → アメニティ →
 * お子様連れ → スタジオ → 料金 → 体験の流れ → 予約CTA → 安心ポイント → 店舗 → FAQ →
 * 最終CTA → フッター）。
 *
 * 予約は外部（hacomono）で受けるため、ページ内フォームは持たない。
 * `scripts/check-rules.ts` の FORM_EXEMPT に登録済み。
 *
 * 守っているルール:
 *   1. 幅390pxの1枚のキャンバス（`<LPCanvas>`）。キャンバス内で `vw` / `vh` は使わない
 *      （CLAUDE.md §16-17）。キャンバス外の地色を敷く `100vh` だけが例外。
 *   2. 予約CTAは文言・色・形を統一し、リンク先は `config.reserve.url` の1か所だけ（`RESERVE_HREF`）。
 *      各ボタンの `data-cta` を `CtaTracker` が dataLayer / fbq に送る（CVではない）。
 *   3. デジタル庁デザインシステムの考え方に沿う: 本文16px・行間1.8、文字のコントラスト4.5:1以上、
 *      CTAの高さ60px・その他の操作領域44px以上、フォーカスリングを常に表示、見出しの階層を守る、
 *      重要な文字は画像に焼き込まない。余白は8pxの倍数。
 *   4. 指示書の禁止事項に合わせ、グラデーション・影・グラスモーフィズム・英語キッカー・絵文字は使わない。
 *      セクションごとに写真とテキストの組み方を変え、同じカードを並べ続けない。
 *   5. 口コミ特典は `campaign.reviewGift.enabled` で一括で出し入れする（規約確認待ち）。
 */

const c = config;

/* ── デザイントークン ─────────────────────────────────────────── */

/** 色。公式サイトの実測値から（config.ts の冒頭コメント参照）。 */
const C = {
  ivory: "#FBF8F3",
  sand: "#F4EFE5",
  linen: "#EEEDE7",
  white: "#FFFFFF",
  brand: "#7E6A59", // ロゴ色。白地 5.1:1。本文サイズの文字はサンド地では使わない
  deep: "#5E4D40", // CTA・見出し。白地 8.3:1
  olive: "#4B4F3E", // 濃色の帯。白文字 8.9:1
  ink: "#2F2822", // 見出し・強調
  body: "#463D35", // 本文。アイボリー地 10:1
  mute: "#6B6057", // 補足。アイボリー地 5.6:1
  line: "#DCD2C4",
  accent: "#B79A7E", // 罫線・番号などの装飾専用。文字には使わない
} as const;

/** 余白（8pxグリッド）。 */
const S = { xs: 8, sm: 16, md: 24, lg: 32, xl: 48, xxl: 64 } as const;
/** スマートフォンの左右余白。 */
const GUTTER = 24;
/** 文字サイズ。本文は16px以上、補足だけ14px。 */
const T = { display: 30, h2: 25, h3: 20, lead: 18, body: 16, small: 14 } as const;

const SERIF = "'Zen Old Mincho', serif";
const SANS = "'Noto Sans JP', sans-serif";
const SERIF_CSS = "https://fonts.googleapis.com/css2?family=Zen+Old+Mincho:wght@500;600;700&display=swap";

/**
 * 全CTAのリンク先。hacomono のURLが入るまでは最終CTA（#reserve）へのページ内リンクにしておく
 * （他店舗の予約URLは流用しない）。
 */
const RESERVE_HREF = c.reserve.url || "#reserve";
const isExternal = /^https?:\/\//.test(RESERVE_HREF);
const rg = c.campaign.reviewGift;

/**
 * フォーカスリング（黒＋黄の二重線。デジタル庁デザインシステムと同じ考え方で、どの地色でも見える）。
 */
const PAGE_CSS = `
.cl a:focus-visible, .cl button:focus-visible, .cl input:focus-visible, .cl select:focus-visible, .cl textarea:focus-visible,
.cl-sticky a:focus-visible {
  outline: 3px solid #1A1A1A !important; outline-offset: 2px; box-shadow: 0 0 0 6px #FFD43D !important;
}
.cl a:hover[data-cta] { opacity: .9; }
`;

/* ── 部品 ──────────────────────────────────────────────── */

/** "\n" を改行にする。改行位置は config 側で指定する。 */
function nl(text: string): ReactNode {
  const parts = text.split("\n");
  return parts.map((p, i) => (
    <span key={i}>
      {p}
      {i < parts.length - 1 && <br />}
    </span>
  ));
}

function Section({
  id,
  bg,
  children,
  pad = `${S.xxl}px ${GUTTER}px`,
  label,
}: {
  id?: string;
  bg: string;
  children: ReactNode;
  pad?: string;
  label?: string;
}) {
  return (
    <section id={id} aria-label={label} style={{ background: bg, padding: pad }}>
      {children}
    </section>
  );
}

/** セクションの小見出し（日本語）。左に短い罫線を引く。 */
function Eyebrow({ text, center = false, color = C.deep }: { text: string; center?: boolean; color?: string }) {
  return (
    <p
      style={{
        margin: `0 0 ${S.sm}px`,
        display: "flex",
        alignItems: "center",
        justifyContent: center ? "center" : "flex-start",
        gap: 10,
        fontSize: T.small,
        fontWeight: 700,
        letterSpacing: "0.12em",
        color,
      }}
    >
      <span aria-hidden style={{ width: 20, height: 1, background: C.accent }} />
      {text}
      {center && <span aria-hidden style={{ width: 20, height: 1, background: C.accent }} />}
    </p>
  );
}

function H2({
  text,
  center = false,
  size = T.h2,
  color = C.ink,
}: {
  text: string;
  center?: boolean;
  size?: number;
  color?: string;
}) {
  return (
    <h2
      style={{
        margin: 0,
        fontFamily: SERIF,
        fontWeight: 600,
        fontSize: size,
        lineHeight: 1.6,
        letterSpacing: "0.03em",
        textAlign: center ? "center" : "left",
        color,
      }}
    >
      {nl(text)}
    </h2>
  );
}

function P({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <p style={{ margin: `${S.sm}px 0 0`, fontSize: T.body, lineHeight: 1.8, color: C.body, ...style }}>{children}</p>;
}

function Photo({ slot, style, eager = false }: { slot: Slot; style: CSSProperties; eager?: boolean }) {
  return (
    <ImageSlot
      src={slot.src}
      alt={slot.alt}
      objectPosition={slot.position ?? "center"}
      loading={eager ? "eager" : "lazy"}
      style={style}
    />
  );
}

const Check = ({ color = C.deep }: { color?: string }) => (
  <svg aria-hidden width="18" height="18" viewBox="0 0 18 18" style={{ flex: "none", marginTop: 4 }}>
    <path d="M3.5 9.5l3.5 3.5 7.5-8" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** 予約ボタン。全箇所で同じ色・形・文言。リンク先は `RESERVE_HREF`（= `config.reserve.url`）。 */
function CtaButton({ position, label = c.reserve.label }: { position: string; label?: string }) {
  return (
    <a
      href={RESERVE_HREF}
      data-cta={position}
      {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: 60,
        padding: "0 36px",
        background: C.deep,
        color: C.white,
        borderRadius: 6,
        textDecoration: "none",
        fontWeight: 700,
        fontSize: 16,
        letterSpacing: "0.02em",
        textAlign: "center",
      }}
    >
      {label}
      <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" style={{ position: "absolute", right: 20 }}>
        <path d="M6 3l5 5-5 5" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  );
}

/** CTA＋その下の補足。 */
function Cta({ position, label, chips }: { position: string; label?: string; chips?: string[] }) {
  return (
    <div style={{ marginTop: S.lg }}>
      {chips && <Reassure items={chips} />}
      <div style={{ marginTop: chips ? S.sm : 0 }}>
        <CtaButton position={position} label={label} />
      </div>
      <p style={{ margin: `${S.xs + 2}px 0 0`, textAlign: "center", fontSize: T.small, color: C.mute }}>{c.reserve.note}</p>
    </div>
  );
}

/** 「手ぶらOK｜お子様連れOK｜無理な勧誘なし」の1行。 */
function Reassure({ items, color = C.deep }: { items: string[]; color?: string }) {
  return (
    <ul
      style={{
        listStyle: "none",
        margin: 0,
        padding: 0,
        display: "flex",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: "4px 0",
        fontSize: 15,
        fontWeight: 700,
        color,
      }}
    >
      {items.map((t, i) => (
        <li key={t} style={{ display: "flex", alignItems: "center" }}>
          {i > 0 && <span aria-hidden style={{ width: 1, height: 14, background: C.accent, margin: "0 12px" }} />}
          {t}
        </li>
      ))}
    </ul>
  );
}

/** 打ち消し線つきの通常価格（税込）。 */
function Regular({ value, size = 15 }: { value: string; size?: number }) {
  return (
    <span style={{ fontSize: size, color: C.mute, whiteSpace: "nowrap" }}>
      通常
      <s style={{ marginLeft: 4, textDecorationThickness: 1.5, textDecorationColor: C.deep }}>{value}円</s>
      <span style={{ fontSize: Math.max(13, size - 2) }}>（税込）</span>
    </span>
  );
}

/** 「0円」。数字だけ明朝で大きく、単位は小さく。 */
function Zero({ text, size }: { text: string; size: number }) {
  const m = text.match(/^([\d,]+)(.*)$/);
  return (
    <span style={{ fontFamily: SERIF, fontWeight: 700, color: C.deep, lineHeight: 1, whiteSpace: "nowrap" }}>
      {m ? (
        <>
          <span style={{ fontSize: size }}>{m[1]}</span>
          <span style={{ fontSize: Math.round(size * 0.42), marginLeft: 2 }}>{m[2]}</span>
        </>
      ) : (
        <span style={{ fontSize: Math.round(size * 0.46) }}>{text}</span>
      )}
    </span>
  );
}

/** 特典1行（キャンペーン・最終CTAで使う）。条件は省略しない。 */
function BenefitRow({ b, first, zeroSize = 52 }: { b: Benefit; first?: boolean; zeroSize?: number }) {
  return (
    <div style={{ padding: `${S.md}px 0`, borderTop: first ? "none" : `1px solid ${C.line}` }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
        <span style={{ fontFamily: SERIF, fontSize: 15, fontWeight: 600, letterSpacing: "0.08em", color: C.brand }}>{b.label}</span>
        <span style={{ fontSize: T.lead, fontWeight: 700, color: C.ink }}>
          {b.condition && <span style={{ color: C.deep }}>{b.condition}</span>}
          {b.condition && <br />}
          {b.title}
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 8, marginTop: S.xs }}>
        <span>{b.regular && <Regular value={b.regular} />}</span>
        <Zero text={b.now} size={zeroSize} />
      </div>
    </div>
  );
}

/** 番号つきの見出しラベル（「理由」「STEP」など）。 */
function Num({ label, num, color = C.deep }: { label: string; num: string; color?: string }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "baseline", gap: 8, color }}>
      <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.1em" }}>{label}</span>
      <span style={{ fontFamily: SERIF, fontSize: 34, fontWeight: 500, lineHeight: 1 }}>{num}</span>
    </span>
  );
}

/* ── ページ ─────────────────────────────────────────────── */

export default function Page() {
  const benefits: Benefit[] = [c.campaign.trial, c.campaign.admission, ...(rg.enabled ? [rg] : [])];
  const faqItems = c.faq.items.filter((f) => rg.enabled || !f.reviewGiftOnly);

  return (
    <LPShell clientSlug={c.slug} fallback={{ name: c.meta.title, status: c.status }}>
      <link rel="stylesheet" href={SERIF_CSS} precedence="default" />
      <link rel="preload" as="image" href={c.fv.hero.src} fetchPriority="high" />
      <style>{PAGE_CSS}</style>
      <CtaTracker />
      <div
        className="cl"
        style={{
          fontFamily: SANS,
          /* 長音符・小書き仮名が行頭に来ないよう禁則処理を厳密に。 */
          lineBreak: "strict",
          background: C.linen,
          minHeight: "100vh",
          color: C.body,
        }}
      >
        <LPCanvas style={{ background: C.ivory }}>
          {/* ── 01 ヘッダー ── */}
          <header
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              padding: `12px 16px 12px ${GUTTER - 4}px`,
              background: C.white,
              borderBottom: `1px solid ${C.line}`,
            }}
          >
            <div style={{ minWidth: 0 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/clients/cocolance-ichikawa/logo.webp"
                alt="COCOLANCE"
                width={168}
                height={17}
                style={{ display: "block", width: 168, height: "auto" }}
              />
              <p style={{ margin: "6px 0 0", fontSize: 13, fontWeight: 700, color: C.ink, whiteSpace: "nowrap" }}>
                {c.brand.store}
                <span style={{ fontWeight: 500, color: C.mute, marginLeft: 8 }}>{c.brand.access}</span>
              </p>
            </div>
            <a
              href={RESERVE_HREF}
              data-cta="header"
              {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              style={{
                flex: "none",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                minHeight: 48,
                padding: "0 14px",
                background: C.deep,
                color: C.white,
                borderRadius: 6,
                textDecoration: "none",
                fontWeight: 700,
                fontSize: 14,
                lineHeight: 1.3,
                textAlign: "center",
              }}
            >
              無料体験を
              <br />
              予約する
            </a>
          </header>

          <main>
            {/* ── 02 ファーストビュー ── */}
            <section aria-label="ファーストビュー" style={{ background: C.ivory }}>
              <div style={{ position: "relative" }}>
                <Photo slot={c.fv.hero} eager style={{ width: "100%", height: 360 }} />
                <p
                  style={{
                    position: "absolute",
                    top: S.sm,
                    left: 0,
                    margin: 0,
                    padding: "8px 14px 8px 20px",
                    background: C.white,
                    fontSize: 14,
                    fontWeight: 700,
                    lineHeight: 1.5,
                    color: C.ink,
                  }}
                >
                  {nl(c.fv.service)}
                </p>
              </div>
              <div
                style={{
                  position: "relative",
                  margin: `-72px ${GUTTER}px 0 0`,
                  padding: `${S.lg}px ${GUTTER}px 0`,
                  background: C.ivory,
                }}
              >
                <h1
                  style={{
                    margin: 0,
                    fontFamily: SERIF,
                    fontWeight: 600,
                    fontSize: T.display,
                    lineHeight: 1.55,
                    letterSpacing: "0.04em",
                    color: C.ink,
                  }}
                >
                  {nl(c.fv.catch)}
                </h1>
                <p style={{ margin: `${S.sm}px 0 0`, display: "flex", alignItems: "center", gap: 10 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/clients/cocolance-ichikawa/logo.webp"
                    alt="COCOLANCE"
                    width={150}
                    height={15}
                    style={{ display: "block", width: 150, height: "auto" }}
                  />
                  <span style={{ fontFamily: SERIF, fontSize: T.lead, fontWeight: 600, color: C.ink }}>{c.brand.store}</span>
                </p>
              </div>
              <div style={{ padding: `${S.md}px ${GUTTER}px ${S.xl}px` }}>
                <ul
                  style={{
                    listStyle: "none",
                    margin: 0,
                    padding: `${S.sm}px 0`,
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    borderTop: `1px solid ${C.line}`,
                    borderBottom: `1px solid ${C.line}`,
                  }}
                >
                  {c.fv.features.map((f, i) => (
                    <li
                      key={f}
                      style={{
                        textAlign: "center",
                        fontSize: 15,
                        fontWeight: 700,
                        color: C.deep,
                        borderLeft: i === 0 ? "none" : `1px solid ${C.line}`,
                      }}
                    >
                      {f}
                    </li>
                  ))}
                </ul>
                <p
                  style={{
                    margin: `${S.sm}px 0 0`,
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    fontSize: T.body,
                    fontWeight: 700,
                    color: C.ink,
                  }}
                >
                  <svg aria-hidden width="16" height="20" viewBox="0 0 16 20">
                    <path
                      d="M8 1.5c-3.6 0-6.5 2.8-6.5 6.3 0 4.6 6.5 10.7 6.5 10.7s6.5-6.1 6.5-10.7c0-3.5-2.9-6.3-6.5-6.3z"
                      fill="none"
                      stroke={C.deep}
                      strokeWidth="1.5"
                    />
                    <circle cx="8" cy="8" r="2.2" fill={C.deep} />
                  </svg>
                  {c.brand.access}
                </p>

                {/* キャンペーン（メイン訴求と0円を最も目立たせる。特典03はFVには載せない） */}
                <div style={{ marginTop: S.md, background: C.white, border: `1px solid ${C.line}`, padding: `0 ${S.md}px` }}>
                  {[c.campaign.trial, c.campaign.admission].map((b, i) => (
                    <div
                      key={b.label}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                        padding: `${S.sm}px 0`,
                        borderTop: i === 0 ? "none" : `1px solid ${C.line}`,
                      }}
                    >
                      <div style={{ lineHeight: 1.5 }}>
                        <p style={{ margin: 0, fontSize: T.body, fontWeight: 700, color: C.ink }}>
                          {b.condition ? `当日入会で${b.title}` : b.title}
                        </p>
                        {b.regular && <Regular value={b.regular} size={14} />}
                      </div>
                      <Zero text={b.now} size={48} />
                    </div>
                  ))}
                </div>
                <p style={{ margin: `${S.sm}px 0 0`, textAlign: "center", fontSize: 15, fontWeight: 700, color: C.deep }}>
                  {c.fv.support.join("・")}
                </p>
                <Cta position="fv" />
              </div>
            </section>

            {/* ── 03 初回体験キャンペーン ── */}
            <Section id="campaign" bg={C.sand} label="初回体験キャンペーン">
              <Eyebrow text="初回体験キャンペーン" />
              <H2 text={c.campaign.heading} size={23} />
              <div style={{ marginTop: S.lg, background: C.white, padding: `0 ${S.md}px` }}>
                {benefits.map((b, i) => (
                  <BenefitRow key={b.label} b={b} first={i === 0} />
                ))}
              </div>
              <p
                style={{
                  margin: 0,
                  padding: `${S.sm}px 12px`,
                  background: C.olive,
                  color: C.white,
                  fontSize: 15,
                  fontWeight: 700,
                  lineHeight: 1.6,
                  textAlign: "center",
                }}
              >
                <span style={{ display: "block", fontFamily: SERIF, fontWeight: 600, fontSize: 14, letterSpacing: "0.2em" }}>さらに</span>
                {c.campaign.plus}！
              </p>
              <p style={{ margin: `${S.xs}px 0 0`, fontSize: T.small, color: C.mute }}>{c.campaign.priceNote}</p>
              <Cta position="campaign" chips={c.campaign.reassurance} />
            </Section>

            {/* ── 04 お悩み ── */}
            <Section bg={C.white} label="お悩み" pad={`${S.xxl}px 0 0`}>
              <div style={{ padding: `0 ${GUTTER}px` }}>
                <H2 text={c.worry.heading} center />
                <ul style={{ listStyle: "none", margin: `${S.lg}px 0 0`, padding: 0, borderTop: `1px solid ${C.line}` }}>
                  {c.worry.items.map((item) => (
                    <li
                      key={item}
                      style={{
                        display: "flex",
                        gap: 12,
                        padding: "14px 4px",
                        borderBottom: `1px solid ${C.line}`,
                        fontSize: T.body,
                        lineHeight: 1.7,
                        color: C.ink,
                      }}
                    >
                      <Check />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <Photo slot={c.worry.photo} style={{ width: "100%", height: 230, marginTop: S.xl }} />
              <p
                style={{
                  margin: 0,
                  padding: `${S.lg}px ${GUTTER}px`,
                  background: C.olive,
                  color: C.white,
                  fontFamily: SERIF,
                  fontWeight: 600,
                  fontSize: 21,
                  lineHeight: 1.7,
                  letterSpacing: "0.06em",
                  textAlign: "center",
                }}
              >
                {nl(c.worry.closing)}
              </p>
            </Section>

            {/* ── 05 無料姿勢分析 ── */}
            <Section bg={C.ivory} label="無料姿勢分析" pad={`${S.xxl}px 0`}>
              <div style={{ padding: `0 ${GUTTER}px` }}>
                <Eyebrow text={`${c.posture.eyebrow} 無料姿勢分析`} />
                <H2 text={c.posture.heading} size={25} />
                <p
                  style={{
                    margin: `${S.md}px 0 0`,
                    fontFamily: SERIF,
                    fontWeight: 600,
                    fontSize: 19,
                    lineHeight: 1.7,
                    color: C.deep,
                  }}
                >
                  {nl(c.posture.sub)}
                </p>
              </div>
              <Photo slot={c.posture.photo} style={{ width: "100%", height: 260, marginTop: S.lg }} />
              <div style={{ padding: `0 ${GUTTER}px` }}>
                {c.posture.body.map((t) => (
                  <P key={t}>{t}</P>
                ))}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: S.xs, marginTop: S.md }}>
                  {c.posture.sidePhotos.map((p) => (
                    <Photo key={p.src} slot={p} style={{ width: "100%", height: 124 }} />
                  ))}
                </div>
                <h3
                  style={{
                    margin: `${S.xl}px 0 0`,
                    fontSize: T.lead,
                    fontWeight: 700,
                    color: C.ink,
                  }}
                >
                  姿勢分析からレッスンまでの流れ
                </h3>
                <ol style={{ listStyle: "none", margin: `${S.md}px 0 0`, padding: 0 }}>
                  {c.posture.steps.map((s, i) => (
                    <li key={s.num} style={{ display: "flex", gap: S.sm }}>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: "none", width: 44 }}>
                        <span
                          style={{
                            width: 44,
                            height: 44,
                            border: `1px solid ${C.brand}`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontFamily: SERIF,
                            fontSize: 17,
                            color: C.deep,
                            background: C.white,
                          }}
                        >
                          {s.num}
                        </span>
                        {i < c.posture.steps.length - 1 && <span aria-hidden style={{ flex: 1, width: 1, background: C.accent }} />}
                      </div>
                      <div style={{ paddingBottom: i < c.posture.steps.length - 1 ? S.md : 0 }}>
                        <p style={{ margin: "9px 0 0", fontSize: 17, fontWeight: 700, color: C.ink }}>
                          <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
                            STEP {s.num}
                          </span>
                          {s.title}
                        </p>
                        <p style={{ margin: "6px 0 0", fontSize: T.body, lineHeight: 1.8, color: C.body }}>{s.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <div style={{ marginTop: S.xl, borderTop: `1px solid ${C.line}`, borderBottom: `1px solid ${C.line}` }}>
                  {c.posture.appeal.map((a, i) => (
                    <p
                      key={a}
                      style={{
                        margin: 0,
                        padding: `${S.md}px 0`,
                        borderTop: i === 0 ? "none" : `1px solid ${C.line}`,
                        fontFamily: SERIF,
                        fontWeight: 600,
                        /* 最後の1行を主張、それより前は導入文として控えめに。 */
                        fontSize: i === c.posture.appeal.length - 1 ? 21 : 17,
                        lineHeight: 1.7,
                        textAlign: "center",
                        color: i === c.posture.appeal.length - 1 ? C.deep : C.body,
                      }}
                    >
                      {nl(a)}
                    </p>
                  ))}
                </div>
                <Cta position="posture" label={c.posture.ctaLabel} />
              </div>
            </Section>

            {/* ── 06 目指せる未来 ── */}
            <Section bg={C.white} label="ピラティスで目指せる未来">
              <H2 text={c.future.heading} center />
              <div style={{ display: "flex", flexDirection: "column", gap: S.xl, marginTop: S.xl }}>
                {c.future.items.map((it, i) => {
                  const right = i % 2 === 1;
                  return (
                    <div
                      key={it.num}
                      style={{
                        display: "flex",
                        flexDirection: right ? "row-reverse" : "row",
                        alignItems: "flex-start",
                        gap: 20,
                        marginLeft: right ? 0 : -GUTTER,
                        marginRight: right ? -GUTTER : 0,
                      }}
                    >
                      <Photo slot={it.img} style={{ flex: "none", width: 160, height: 200 }} />
                      <div style={{ flex: 1, paddingTop: 4 }}>
                        <span style={{ fontFamily: SERIF, fontSize: 34, lineHeight: 1, color: C.brand }} aria-hidden>
                          {it.num}
                        </span>
                        <h3
                          style={{
                            margin: `${S.xs}px 0 0`,
                            fontFamily: SERIF,
                            fontWeight: 600,
                            fontSize: 19,
                            lineHeight: 1.55,
                            color: C.ink,
                          }}
                        >
                          {nl(it.title)}
                        </h3>
                        <p style={{ margin: `${S.xs}px 0 0`, fontSize: T.body, lineHeight: 1.8, color: C.body }}>{it.text}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <p style={{ margin: `${S.lg}px 0 0`, fontSize: T.small, color: C.mute }}>
                ※感じ方や身体の変化には個人差があります。
              </p>
            </Section>

            {/* ── 07 選ばれる理由 ── */}
            <Section bg={C.sand} label="COCOLANCEが選ばれる理由" pad={`${S.xxl}px 0`}>
              <div style={{ padding: `0 ${GUTTER}px` }}>
                <H2 text={c.reasons.heading} center />
              </div>
              {c.reasons.items.map((it, i) => {
                /* 偶数番目は写真を全幅、奇数番目は左右交互に寄せて、同じ組み方が続かないようにする */
                const full = i % 2 === 0;
                const toRight = i % 4 === 1;
                return (
                  <article key={it.num} style={{ marginTop: i === 0 ? S.xl : S.xxl }}>
                    {full ? (
                      <Photo slot={it.img} style={{ width: "100%", height: 240 }} />
                    ) : (
                      <div style={{ display: "flex", justifyContent: toRight ? "flex-end" : "flex-start" }}>
                        <Photo slot={it.img} style={{ width: 300, height: 210 }} />
                      </div>
                    )}
                    <div style={{ padding: `${S.md}px ${GUTTER}px 0` }}>
                      <Num label="理由" num={it.num} />
                      <h3
                        style={{
                          margin: `${S.sm}px 0 0`,
                          fontFamily: SERIF,
                          fontWeight: 600,
                          fontSize: 22,
                          lineHeight: 1.55,
                          letterSpacing: "0.04em",
                          color: C.ink,
                        }}
                      >
                        {nl(it.title)}
                      </h3>
                      <p style={{ margin: `${S.sm}px 0 0`, fontSize: 17, fontWeight: 700, lineHeight: 1.7, color: C.deep }}>{it.lead}</p>
                      <P style={{ marginTop: S.xs }}>{it.text}</P>
                    </div>
                  </article>
                );
              })}
            </Section>

            {/* ── 08 キャンペーン・CTA ── */}
            <Section bg={C.ivory} label="キャンペーン">
              <div style={{ border: `1px solid ${C.deep}`, padding: `${S.lg}px ${S.sm}px` }}>
                <H2 text={c.midCampaign.heading} center size={22} />
                <ul
                  style={{
                    listStyle: "none",
                    margin: `${S.md}px 0 0`,
                    padding: 0,
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: S.xs,
                  }}
                >
                  {c.midCampaign.items.map((t) => (
                    <li
                      key={t}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        minHeight: 56,
                        padding: "8px 6px",
                        background: C.sand,
                        fontSize: 15,
                        fontWeight: 700,
                        lineHeight: 1.4,
                        color: C.ink,
                        textAlign: "center",
                      }}
                    >
                      <span>{nl(t)}</span>
                    </li>
                  ))}
                </ul>
                <Cta position="after-reasons" />
              </div>
            </Section>

            {/* ── 09 初心者こそパーソナル ── */}
            <Section bg={C.white} label="初心者こそパーソナルピラティス" pad={`${S.xxl}px 0`}>
              <div style={{ padding: `0 ${GUTTER}px` }}>
                <Eyebrow text="初めての方へ" />
                <H2 text={c.beginner.heading} />
              </div>
              <Photo slot={c.beginner.photo} style={{ width: "100%", height: 230, marginTop: S.lg }} />
              <div style={{ padding: `0 ${GUTTER}px` }}>
                {c.beginner.body.map((t) => (
                  <P key={t}>{t}</P>
                ))}
                <h3 style={{ margin: `${S.lg}px 0 0`, fontSize: T.lead, fontWeight: 700, color: C.ink }}>
                  パーソナルレッスンのメリット
                </h3>
                <ul style={{ listStyle: "none", margin: `${S.sm}px 0 0`, padding: 0 }}>
                  {c.beginner.merits.map((m) => (
                    <li key={m} style={{ display: "flex", gap: 10, padding: "6px 0", fontSize: T.body, lineHeight: 1.7, color: C.ink }}>
                      <Check />
                      {m}
                    </li>
                  ))}
                </ul>
                <table
                  style={{
                    width: "100%",
                    marginTop: S.lg,
                    borderCollapse: "collapse",
                    fontSize: 15,
                    lineHeight: 1.6,
                    tableLayout: "fixed",
                  }}
                >
                  <caption style={{ textAlign: "left", fontSize: T.lead, fontWeight: 700, color: C.ink, paddingBottom: S.sm }}>
                    {c.beginner.compare.heading}
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col" style={{ width: 64 }} />
                      <th scope="col" style={{ padding: "10px 6px", background: C.deep, color: C.white, fontWeight: 700 }}>
                        パーソナル
                      </th>
                      <th scope="col" style={{ padding: "10px 6px", background: C.linen, color: C.ink, fontWeight: 700 }}>
                        グループ
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {c.beginner.compare.rows.map((r) => (
                      <tr key={r.label} style={{ borderBottom: `1px solid ${C.line}` }}>
                        <th scope="row" style={{ padding: "12px 4px", textAlign: "left", fontWeight: 700, color: C.mute }}>
                          {r.label}
                        </th>
                        <td style={{ padding: "12px 8px", background: C.sand, fontWeight: 700, color: C.ink }}>{r.personal}</td>
                        <td style={{ padding: "12px 8px", color: C.body }}>{r.group}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p style={{ margin: `${S.sm}px 0 0`, fontSize: T.small, lineHeight: 1.7, color: C.mute }}>{c.beginner.compare.note}</p>
              </div>
            </Section>

            {/* ── 10 無料レンタル・アメニティ ── */}
            <Section bg={C.ivory} label="無料レンタル・アメニティ">
              <Eyebrow text="無料レンタル・アメニティ" />
              <H2 text={c.amenities.heading} size={27} />
              <p style={{ margin: `${S.md}px 0 0`, fontFamily: SERIF, fontWeight: 600, fontSize: T.lead, lineHeight: 1.8, color: C.deep }}>
                {nl(c.amenities.sub)}
              </p>
              <ul
                style={{
                  listStyle: "none",
                  margin: `${S.lg}px 0 0`,
                  padding: 0,
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  borderTop: `1px solid ${C.line}`,
                  borderLeft: `1px solid ${C.line}`,
                  background: C.white,
                }}
              >
                {c.amenities.items.map((a) => (
                  <li
                    key={a.name}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                      minHeight: 96,
                      padding: "12px 4px",
                      borderRight: `1px solid ${C.line}`,
                      borderBottom: `1px solid ${C.line}`,
                      textAlign: "center",
                    }}
                  >
                    <span style={{ fontSize: T.body, fontWeight: 700, lineHeight: 1.4, color: C.ink }}>
                      {a.name === "ピラティスソックス" ? nl("ピラティス\nソックス") : a.name}
                    </span>
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        padding: "2px 6px",
                        color: a.kind === "rental" ? C.white : C.deep,
                        background: a.kind === "rental" ? C.deep : "transparent",
                        border: `1px solid ${C.deep}`,
                      }}
                    >
                      {a.kind === "rental" ? "無料レンタル" : "無料でご用意"}
                    </span>
                  </li>
                ))}
              </ul>
              <p style={{ margin: `${S.sm}px 0 0`, textAlign: "center", fontSize: T.lead, fontWeight: 700, color: C.deep }}>
                {c.amenities.note}
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: S.xs, marginTop: S.lg }}>
                {c.amenities.photos.map((p) => (
                  <Photo key={p.src} slot={p} style={{ width: "100%", height: 150 }} />
                ))}
              </div>
              <p style={{ margin: `${S.xs}px 0 0`, fontSize: T.small, color: C.mute }}>スタジオのアメニティ（一例）</p>
              <p
                style={{
                  margin: `${S.xl}px 0 0`,
                  fontFamily: SERIF,
                  fontWeight: 600,
                  fontSize: 19,
                  lineHeight: 1.8,
                  textAlign: "center",
                  color: C.ink,
                }}
              >
                {nl(c.amenities.closing)}
              </p>
            </Section>

            {/* ── 11 お子様連れOK ── */}
            <Section bg={C.sand} label="お子様連れOK" pad={`${S.xxl}px 0`}>
              <div style={{ padding: `0 ${GUTTER}px` }}>
                <Eyebrow text="お子様連れOK" />
                <H2 text={c.kids.heading} size={27} />
                <p style={{ margin: `${S.md}px 0 0`, fontFamily: SERIF, fontWeight: 600, fontSize: T.lead, lineHeight: 1.8, color: C.deep }}>
                  {nl(c.kids.sub)}
                </p>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: S.lg }}>
                <Photo slot={c.kids.photo} style={{ width: 330, height: 200 }} />
              </div>
              <div style={{ padding: `0 ${GUTTER}px` }}>
                {c.kids.body.map((t) => (
                  <P key={t}>{t}</P>
                ))}
                <ul style={{ listStyle: "none", margin: `${S.md}px 0 0`, padding: 0, display: "flex", flexDirection: "column", gap: S.xs }}>
                  {c.kids.items.map((t) => (
                    <li
                      key={t}
                      style={{
                        display: "flex",
                        gap: 10,
                        padding: "12px 16px",
                        background: C.white,
                        fontSize: T.body,
                        fontWeight: 700,
                        color: C.ink,
                      }}
                    >
                      <Check />
                      {t}
                    </li>
                  ))}
                </ul>
                <p style={{ margin: `${S.sm}px 0 0`, fontSize: T.small, lineHeight: 1.7, color: C.mute }}>{c.kids.note}</p>
              </div>
            </Section>

            {/* ── 12 スタジオ紹介 ── */}
            <Section bg={C.white} label="スタジオ紹介" pad={`${S.xxl}px 0`}>
              <div style={{ padding: `0 ${GUTTER}px` }}>
                <H2 text={c.studio.heading} />
                <P>{c.studio.body}</P>
              </div>
              <Photo slot={c.studio.main} style={{ width: "100%", height: 250, marginTop: S.lg }} />
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: S.xs,
                  padding: `${S.xs}px ${GUTTER}px 0`,
                }}
              >
                {c.studio.grid.map((g) => (
                  <Photo key={g.src} slot={g} style={{ width: "100%", height: 124 }} />
                ))}
              </div>
            </Section>

            {/* ── 13 料金プラン ── */}
            <Section bg={C.ivory} label="料金プラン">
              <H2 text={c.price.heading} center size={23} />
              <table
                style={{
                  width: "100%",
                  marginTop: S.lg,
                  borderCollapse: "collapse",
                  background: C.white,
                  fontSize: T.body,
                }}
              >
                <caption style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
                  月額プランの料金（税込）
                </caption>
                <thead>
                  <tr style={{ background: C.deep, color: C.white }}>
                    <th scope="col" style={{ padding: "10px 8px", fontSize: 14, fontWeight: 700 }}>プラン</th>
                    <th scope="col" style={{ padding: "10px 8px", fontSize: 14, fontWeight: 700 }}>月額（税込）</th>
                    <th scope="col" style={{ padding: "10px 8px", fontSize: 14, fontWeight: 700 }}>1回あたり</th>
                  </tr>
                </thead>
                <tbody>
                  {c.price.plans.map((p) => (
                    <tr key={p.name} style={{ borderBottom: `1px solid ${C.line}` }}>
                      <th scope="row" style={{ padding: "16px 8px", fontWeight: 700, color: C.ink }}>
                        {p.name}
                      </th>
                      <td style={{ padding: "16px 8px", textAlign: "right", color: C.ink, whiteSpace: "nowrap" }}>
                        <span style={{ fontFamily: SERIF, fontSize: 21, fontWeight: 700 }}>{p.monthly}</span>円
                      </td>
                      <td style={{ padding: "16px 8px", textAlign: "right", color: C.body, whiteSpace: "nowrap" }}>
                        <span style={{ fontFamily: SERIF, fontSize: 18, fontWeight: 600 }}>{p.perLesson}</span>円
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <dl style={{ margin: `${S.md}px 0 0`, fontSize: T.body, color: C.ink }}>
                {[
                  { k: "レッスン時間", v: <>{c.price.lessonLength}</> },
                  { k: "単発チケット", v: <>{c.price.single}円（税込）</> },
                  {
                    k: "初回体験",
                    v: (
                      <>
                        <s style={{ color: C.mute }}>通常{c.campaign.trial.regular}円</s>
                        <span style={{ margin: "0 6px", color: C.mute }}>→</span>
                        <strong style={{ color: C.deep, fontSize: T.lead }}>0円</strong>
                      </>
                    ),
                  },
                  {
                    k: "入会金",
                    v: (
                      <>
                        <s style={{ color: C.mute }}>通常{c.campaign.admission.regular}円</s>
                        <span style={{ margin: "0 6px", color: C.mute }}>→</span>
                        <br />
                        体験当日のご入会で<strong style={{ color: C.deep, fontSize: T.lead }}>0円</strong>
                      </>
                    ),
                  },
                ].map((row) => (
                  <div key={row.k} style={{ display: "flex", gap: 12, padding: "12px 0", borderBottom: `1px solid ${C.line}` }}>
                    <dt style={{ flex: "none", width: 104, fontWeight: 700, color: C.mute }}>{row.k}</dt>
                    <dd style={{ margin: 0, lineHeight: 1.7 }}>{row.v}</dd>
                  </div>
                ))}
              </dl>
              {c.price.notes.map((n) => (
                <p key={n} style={{ margin: `${S.xs}px 0 0`, fontSize: T.small, color: C.mute }}>
                  ※{n}
                </p>
              ))}
            </Section>

            {/* ── 14 体験レッスンの流れ ── */}
            <Section bg={C.white} label="体験レッスンの流れ">
              <H2 text={c.flow.heading} center size={23} />
              <ol style={{ listStyle: "none", margin: `${S.xl}px 0 0`, padding: 0 }}>
                {c.flow.steps.map((s, i) => (
                  <li
                    key={s.num}
                    style={{
                      display: "flex",
                      gap: S.sm,
                      padding: `${S.md}px 0`,
                      borderTop: i === 0 ? `1px solid ${C.line}` : "none",
                      borderBottom: `1px solid ${C.line}`,
                    }}
                  >
                    <Photo slot={s.img} style={{ flex: "none", width: 116, height: 96 }} />
                    <div style={{ flex: 1 }}>
                      <span style={{ fontFamily: SERIF, fontSize: 14, fontWeight: 600, letterSpacing: "0.1em", color: C.brand }}>
                        STEP {s.num}
                      </span>
                      <h3 style={{ margin: "2px 0 0", fontSize: 17, fontWeight: 700, lineHeight: 1.5, color: C.ink }}>{s.title}</h3>
                      <p style={{ margin: "6px 0 0", fontSize: 15, lineHeight: 1.7, color: C.body }}>{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p style={{ margin: `${S.md}px 0 0`, textAlign: "center", fontSize: T.body, fontWeight: 700, color: C.deep }}>
                {c.flow.note}
              </p>
            </Section>

            {/* ── 15 体験予約CTA（流れの直後） ── */}
            <Section bg={C.sand} label="体験予約">
              <H2 text={c.reserveCta.heading} center size={23} />
              <p
                style={{
                  margin: `${S.md}px 0 0`,
                  fontFamily: SERIF,
                  fontWeight: 600,
                  fontSize: T.lead,
                  lineHeight: 1.8,
                  textAlign: "center",
                  color: C.deep,
                }}
              >
                {nl(c.reserveCta.lead)}
              </p>
              <Cta position="after-flow" chips={c.reserveCta.chips} />
            </Section>

            {/* ── 16 初めての方への安心ポイント ── */}
            <Section bg={C.white} label="初めての方への安心ポイント">
              <H2 text={c.relief.heading} center size={23} />
              <ul
                style={{
                  listStyle: "none",
                  margin: `${S.lg}px 0 0`,
                  padding: 0,
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  columnGap: S.md,
                  borderTop: `1px solid ${C.line}`,
                }}
              >
                {c.relief.items.map((t) => (
                  <li
                    key={t}
                    style={{
                      display: "flex",
                      gap: 8,
                      padding: "14px 0",
                      borderBottom: `1px solid ${C.line}`,
                      fontSize: T.body,
                      fontWeight: 700,
                      color: C.ink,
                    }}
                  >
                    <Check />
                    {t}
                  </li>
                ))}
              </ul>
              <p
                style={{
                  margin: `${S.lg}px 0 0`,
                  fontFamily: SERIF,
                  fontWeight: 600,
                  fontSize: 19,
                  lineHeight: 1.8,
                  textAlign: "center",
                  color: C.ink,
                }}
              >
                {nl(c.relief.closing)}
              </p>
            </Section>

            {/* ── 17 店舗情報・アクセス ── */}
            <Section id="studio" bg={C.ivory} label="店舗情報・アクセス" pad={`${S.xxl}px 0`}>
              <div style={{ padding: `0 ${GUTTER}px` }}>
                <H2 text="店舗のご案内" center />
              </div>
              <Photo slot={c.store.photo} style={{ width: "100%", height: 240, marginTop: S.lg }} />
              <div style={{ padding: `0 ${GUTTER}px` }}>
                <h3 style={{ margin: `${S.md}px 0 0`, fontFamily: SERIF, fontWeight: 600, fontSize: 22, color: C.ink }}>
                  {c.store.name}
                </h3>
                <p style={{ margin: "4px 0 0", fontSize: T.small, color: C.mute }}>{c.store.service}</p>
                <dl style={{ margin: `${S.md}px 0 0`, borderTop: `1px solid ${C.line}` }}>
                  {[
                    { k: "住所", v: <>{c.store.zip}<br />{nl(c.store.address)}</> },
                    { k: "アクセス", v: <>{c.store.access}</> },
                    { k: "営業時間", v: <>{c.store.hours}</> },
                    { k: "休業日", v: <>{c.store.closed}</> },
                  ].map((row) => (
                    <div key={row.k} style={{ display: "flex", gap: 12, padding: "14px 0", borderBottom: `1px solid ${C.line}` }}>
                      <dt style={{ flex: "none", width: 80, fontSize: T.body, fontWeight: 700, color: C.mute }}>{row.k}</dt>
                      <dd style={{ margin: 0, fontSize: T.body, lineHeight: 1.7, color: C.ink }}>{row.v}</dd>
                    </div>
                  ))}
                </dl>
                <iframe
                  src={c.store.mapEmbedSrc}
                  title={`${c.store.name}の地図`}
                  loading="lazy"
                  style={{ width: "100%", height: 220, border: 0, display: "block", marginTop: S.md }}
                />
                <a
                  href={c.store.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    minHeight: 48,
                    marginTop: S.xs,
                    fontSize: T.body,
                    color: C.deep,
                    textDecoration: "underline",
                    textUnderlineOffset: 4,
                  }}
                >
                  Googleマップで開く（新しいタブ）
                </a>
                <Cta position="studio" />
              </div>
            </Section>

            {/* ── 18 よくあるご質問 ── */}
            <Section bg={C.white} label="よくあるご質問">
              <H2 text={c.faq.heading} center />
              <div style={{ marginTop: S.lg }}>
                <FaqList items={faqItems} colors={{ brand: C.brand, ink: C.ink, body: C.body, line: C.line }} serif={SERIF} />
              </div>
            </Section>

            {/* ── 19 最終キャンペーン・CTA ── */}
            <section id="reserve" aria-label="最終キャンペーン" style={{ background: C.ivory, paddingBottom: S.xxl }}>
              <Photo slot={c.closing.photo} style={{ width: "100%", height: 280 }} />
              <div style={{ padding: `${S.xl}px ${GUTTER}px 0` }}>
                <H2 text={c.closing.heading} center size={25} />
                <p style={{ margin: `${S.md}px 0 0`, textAlign: "center", fontSize: T.body, fontWeight: 700, color: C.deep }}>
                  {c.closing.tags}
                </p>
                <p style={{ margin: `${S.xs}px 0 0`, textAlign: "center", fontSize: T.body, color: C.ink }}>
                  COCOLANCE {c.brand.store}
                  <span style={{ margin: "0 8px", color: C.accent }} aria-hidden>
                    ｜
                  </span>
                  {c.brand.access}
                </p>
                <div style={{ marginTop: S.lg, background: C.white, border: `1px solid ${C.line}`, padding: `0 ${S.md}px` }}>
                  {benefits.map((b, i) => (
                    <BenefitRow key={b.label} b={b} first={i === 0} zeroSize={44} />
                  ))}
                </div>
                <p
                  style={{
                    margin: 0,
                    padding: `${S.sm}px 12px`,
                    background: C.olive,
                    color: C.white,
                    fontSize: 15,
                    fontWeight: 700,
                    lineHeight: 1.6,
                    textAlign: "center",
                  }}
                >
                  <span style={{ display: "block", fontFamily: SERIF, fontWeight: 600, fontSize: 14, letterSpacing: "0.2em" }}>さらに</span>
                  {c.campaign.plus}！
                </p>
                <Cta position="closing" chips={c.campaign.reassurance} />
              </div>
            </section>

          </main>

          {/* ── 20 フッター ── */}
          <footer id="site-footer" style={{ background: C.olive, padding: `${S.xl}px ${GUTTER}px`, textAlign: "center" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/clients/cocolance-ichikawa/logo-white.webp"
              alt="COCOLANCE"
              width={180}
              height={18}
              loading="lazy"
              style={{ display: "block", width: 180, height: "auto", margin: "0 auto" }}
            />
            <p style={{ margin: `${S.sm}px 0 0`, fontSize: T.body, color: C.white }}>
              {c.store.name}
              <br />
              <span style={{ fontSize: T.small }}>{c.store.service}</span>
            </p>
            <a
              href={c.footer.privacyUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                minHeight: 44,
                marginTop: S.sm,
                fontSize: T.small,
                color: C.white,
                textDecoration: "underline",
                textUnderlineOffset: 4,
              }}
            >
              プライバシーポリシー（新しいタブ）
            </a>
            <p style={{ margin: `${S.xs}px 0 0`, fontSize: T.small, color: "#E6E4DA" }}>{c.footer.company}</p>
            <p style={{ margin: `${S.xs}px 0 0`, fontSize: 13, color: "#E6E4DA" }}>
              {c.footer.copyright}
            </p>
          </footer>
        </LPCanvas>
      </div>

      <div className="cl-sticky">
        <StickyReserve
          href={RESERVE_HREF}
          note={c.sticky.note}
          buttonText={c.sticky.buttonText}
          showAfter={c.sticky.showAfter}
          colors={{ cta: C.deep, ink: C.ink, line: C.line }}
        />
      </div>
    </LPShell>
  );
}
