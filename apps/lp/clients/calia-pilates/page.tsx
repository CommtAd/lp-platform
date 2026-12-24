import type { CSSProperties, ReactNode } from "react";
import LPShell from "@/components/LPShell";
import LPCanvas from "@/components/LPCanvas";
import StickyFooterCTA from "@/components/StickyFooterCTA";
import ImageSlot from "@/components/ImageSlot";
import FaqList from "./FaqList";
import ReserveTracker from "./ReserveTracker";
import TrackedLink from "./TrackedLink";
import MvVideo from "./MvVideo";
import LessonCarousel from "./LessonCarousel";
import { FeatureIcon, Mizuhiki, Sakura, Ticket, Ume } from "./Illust";
import config, { type Slot } from "./config";

/**
 * マシンピラティススタジオ Calia（カリア）— キャンペーンLP（新春 → 新生活応援を日付で切替）。
 *
 * 構成（ユーザー指定・順序固定）:
 *   ヘッダー → MV → キャンペーン詳細 → お悩み共感 → 解決の提案 → 医療専門職監修 →
 *   選ばれる4つの理由 → 中間CTA → 目指せる未来 → レッスン紹介 → お客様の声 →
 *   初回体験 → 料金プラン → FAQ → アクセス → 最終CTA → 追従CTA。
 *
 * 前半で伝えきる3点（ユーザー指示）:
 *   身体の悩み … MVの「肩こり・猫背・腰痛が気になるあなたへ」→ お悩み共感 → 解決の提案
 *   医療専門職監修 … MVの監修シール＋1行 → 安心セクション（キャンペーン直後）→ 医療専門職監修セクション
 *   初心者でも安心 … MVの「運動初心者歓迎」→ 解決の提案の「無理なく」→ 理由02
 *
 * デザインの決めごと:
 *   - 色はセージグリーン（メイン）× ホワイト・アイボリー（ベース）× ゴールド・オレンジ（アクセント）。
 *     ゴールドは線・飾り、オレンジはCTAと金額だけに使う。
 *   - 見出しは明朝（Shippori Mincho）、本文は柔らかいゴシック（Zen Maru Gothic）。
 *   - 新春感は梅・水引・チケットの線画を小さく置くだけ。派手な赤・金の面は使わない。
 *
 * 守っているルール:
 *   1. 幅390pxの1枚のキャンバス（`<LPCanvas>`）。`vw` / `vh` は使わない（CLAUDE.md §16-17）。
 *   2. 予約URLは `config.reserve.url` の1か所だけ。各ボタンに `data-cta` を付け、
 *      `ReserveTracker` が dataLayer / fbq にクリック位置を送る。計測タグ本体は LPShell が注入。
 *   3. キャンペーンは日付で自動切替（`campaignPhase()`）。
 *      〜1/31 新春（`config.campaign`）→ 2月はなし → 3/1〜 新生活応援（`config.spring`）。
 *      ISR（60秒）で再生成されるので、切替のための再デプロイは不要。
 *      開発環境だけ `CALIA_PREVIEW_DATE=2027-03-01` で日付を差し替えて確認できる。
 *   4. tel / LINE は `TrackedLink` 経由（trackEvent 付き）。
 *
 * 予約は外部（hacomono）へ遷移するためページ内フォームを持たない（FORM_EXEMPT 登録済み）。
 */

const c = config;

type Phase = "newyear" | "spring" | null;

function previewNow(): Date {
  const d = process.env.NODE_ENV === "development" ? process.env.CALIA_PREVIEW_DATE : undefined;
  return d ? new Date(d) : new Date();
}

function campaignPhase(now: Date = previewNow()): Phase {
  const t = now.getTime();
  if (!c.campaign.endsAt || t <= new Date(c.campaign.endsAt).getTime()) return "newyear";
  const sp = c.spring;
  if (t >= new Date(sp.startsAt).getTime() && (!sp.endsAt || t <= new Date(sp.endsAt).getTime())) return "spring";
  return null;
}

/** 「{…}」で囲んだ部分を強調色にする（安心セクション用）。 */
function hl(text: string, color: string): ReactNode {
  return text.split(/[{}]/).map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} style={{ color, fontWeight: 700 }}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

function nl(text: string): ReactNode {
  const parts = text.split("\n");
  return parts.map((p, i) => (
    <span key={i}>
      {p}
      {i < parts.length - 1 && <br />}
    </span>
  ));
}

/* ── 配色 ──
   セージは文字に使うときは深いセージ（白地 6.0:1）。明るいセージは面・線だけ。
   ゴールドは白地 2.8:1 しか出ないので線・飾りだけ。文字にするときは深い金。
   オレンジはCTAの地と金額だけ（白文字 4.6:1）。 */
const WHITE = "#FFFFFF";
const IVORY = "#FAF7EF";
const SAGE = "#8FA894"; // 面・線
const SAGE_PALE = "#EDF2EC"; // 交互の地
const SAGE_DEEP = "#4D6B57"; // 文字・濃色の帯
const GOLD = "#C2A468"; // 線・飾り
const GOLD_TEXT = "#8C6B2F"; // 金の文字
const GOLD_BAND = "#EFE5CF"; // MVの帯・監修シールの地色
const GOLD_PALE = "#F6EEDC";
const ORANGE = "#C4621E"; // CTA
const ORANGE_DEEP = "#93460F"; // CTAの下線
const ORANGE_TEXT = "#C0581A"; // 金額
const CTA = "#D07535"; // 予約ボタン（ORANGEより一段明るく。白文字 3.35:1）
const CTA_EDGE = "#AE5A22"; // 予約ボタンの下線
const UME = "#E8A9A0"; // 梅の花
const MV_GREEN = "#2E5B3C"; // MVのコピー・丸アイコン（参照デザインの深緑。白地 7.9:1）
const MV_GREEN_PALE = "#DCE8D6"; // 丸アイコンの塗り
// 文字色。真っ黒・黒に近い色はLP全体で使わない（顧客指示 2026-12-23）。
// これより暗い色を足さないこと。白地 7.8:1 なので本文の読みやすさは十分。
const INK = "#50534C";
const SOFT = "#66665E";
const LINE = "#DFE3DA";
const PAGE_BG = "#EEF1EA";

const MINCHO = "'Shippori Mincho', serif";
const SANS = "'Zen Maru Gothic', 'Noto Sans JP', sans-serif";
const FONT_CSS =
  "https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@400;500;700&family=Shippori+Mincho:wght@500;600;700&display=swap";
const R = 10;
/** 料金表の列の区切り（ごく薄い墨色。真っ黒は使わない）。 */
const COL_RULE = "1px solid rgba(80,83,76,0.14)";
const PAD = 22;

/* ── 部品 ──────────────────────────────────────────────── */

function H2({ children, size = 23, color = INK, kicker }: { children: ReactNode; size?: number; color?: string; kicker?: string }) {
  return (
    <div style={{ textAlign: "center" }}>
      {kicker && (
        <p style={{ margin: "0 0 8px", fontFamily: MINCHO, fontWeight: 700, fontSize: 12, letterSpacing: "0.22em", color: color === INK ? GOLD_TEXT : color }}>
          {kicker}
        </p>
      )}
      <h2 style={{ margin: 0, fontFamily: MINCHO, fontWeight: 700, fontSize: size, lineHeight: 1.6, letterSpacing: "0.04em", color }}>{children}</h2>
      <span aria-hidden style={{ display: "block", width: 36, height: 1.5, background: GOLD, margin: "14px auto 0" }} />
    </div>
  );
}

function ReserveButton({ position, label }: { position: string; label: string }) {
  return (
    <a
      href={c.reserve.url}
      target="_blank"
      rel="noopener noreferrer"
      data-cta={position}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        height: 54,
        background: CTA,
        color: WHITE,
        textDecoration: "none",
        fontFamily: SANS,
        fontWeight: 700,
        fontSize: 17,
        letterSpacing: "0.04em",
        borderRadius: 999,
        borderBottom: `3px solid ${CTA_EDGE}`,
      }}
    >
      {label}
      <span aria-hidden style={{ display: "inline-flex", width: 22, height: 22, borderRadius: "50%", background: "rgba(255,255,255,0.25)", alignItems: "center", justifyContent: "center", fontSize: 13 }}>
        →
      </span>
    </a>
  );
}

function ReserveCta({ position, dark = false, marginTop = 26, label }: { position: string; dark?: boolean; marginTop?: number; label?: string }) {
  return (
    <div style={{ marginTop }}>
      <ReserveButton position={position} label={label ?? c.reserve.label} />
      {/* 「／」区切りをチェック付きの2項目に分けて、小さくても読めるようにする */}
      <p style={{ margin: "10px 0 0", display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "2px 14px", fontSize: 12.5, fontWeight: 700, color: dark ? WHITE : INK, whiteSpace: "nowrap" }}>
        {c.reserve.note.split("／").map((t) => (
          <span key={t} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
            <Check size={14} color={dark ? WHITE : SAGE_DEEP} />
            {t}
          </span>
        ))}
      </p>
    </div>
  );
}

function Photo({ slot, style, lazy = true, radius = 0 }: { slot: Slot; style: CSSProperties; lazy?: boolean; radius?: number }) {
  return (
    <div style={{ position: "relative", ...style }}>
      <ImageSlot
        src={slot.src}
        alt={slot.placeholder}
        placeholder={slot.placeholder}
        objectPosition={slot.position ?? "center"}
        loading={lazy ? "lazy" : "eager"}
        radius={radius}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", background: "#E6EBE3" }}
      />
    </div>
  );
}

function Check({ color = SAGE_DEEP, size = 20 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden style={{ flex: "none" }}>
      <circle cx={10} cy={10} r={9} fill="none" stroke={color} strokeWidth={1.4} />
      <path d="M6 10.3L8.8 13L14 7.5" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** お悩み共感：四角＋はみ出すチェック。 */
function CheckBox() {
  return (
    <svg width={26} height={24} viewBox="0 0 26 24" aria-hidden style={{ flex: "none" }}>
      <rect x={1} y={5} width={17} height={17} fill="none" stroke={INK} strokeWidth={1.2} />
      <path d="M5 13.5L10 18.5L23 4" fill="none" stroke={SAGE_DEEP} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** お悩み共感：見出し下の波線。 */
function Wavy({ width }: { width: number }) {
  const n = Math.round(width / 10);
  const d = Array.from({ length: n }, () => "q 2.5 -3 5 0 q 2.5 3 5 0").join(" ");
  return (
    <svg width={width} height={8} viewBox={`0 0 ${n * 10} 8`} aria-hidden style={{ display: "block", margin: "0 auto" }}>
      <path d={`M0 4 ${d}`} fill="none" stroke="#C9CFC6" strokeWidth={1.6} strokeLinecap="round" />
    </svg>
  );
}

/** お悩み共感：カード上辺にかかる「！」。 */
function WorryMark() {
  return (
    <svg width={30} height={58} viewBox="0 0 30 58" aria-hidden style={{ position: "absolute", left: "50%", top: -32, marginLeft: -15 }}>
      <g transform="rotate(14 15 29)" fill="#8E938B">
        <path d="M10 2 h10 l-2.5 36 h-5 z" />
        <circle cx={15} cy={50} r={5} />
      </g>
    </svg>
  );
}

/** 初回体験の価格。 */
function TrialPrice({ size = 46, label = true }: { size?: number; label?: boolean }) {
  return (
    <p style={{ margin: 0, display: "flex", alignItems: "baseline", justifyContent: "center", gap: 8, whiteSpace: "nowrap" }}>
      {label && <span style={{ fontWeight: 700, fontSize: 16, color: INK }}>{c.trial.name}</span>}
      <span style={{ fontFamily: MINCHO, fontWeight: 700, fontSize: size, lineHeight: 1.1, color: ORANGE_TEXT }}>
        {c.trial.price}
        <span style={{ fontSize: Math.round(size * 0.42) }}>円</span>
      </span>
      {c.trial.taxNote && <span style={{ fontSize: 11, color: SOFT }}>{c.trial.taxNote}</span>}
    </p>
  );
}

/** キャンペーン＋初回体験の要約（MV・中間CTA・最終CTA）。 */
function OfferPanel({ phase, bg = WHITE }: { phase: Phase; bg?: string }) {
  const active = phase === "newyear";
  const s = c.campaign.short;
  return (
    <div style={{ background: bg, border: `1px solid ${GOLD}`, outline: `1px solid ${GOLD}`, outlineOffset: -5, borderRadius: R, padding: "20px 16px 18px", textAlign: "center", position: "relative" }}>
      {active && (
        <>
          <div style={{ margin: "-15px -11px 0", background: "#D6EDCB", borderRadius: `${R - 4}px ${R - 4}px 0 0`, padding: "9px 8px", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            <Sakura size={26} />
            <p style={{ margin: 0, fontFamily: MINCHO, fontWeight: 700, fontSize: 19, color: INK, letterSpacing: "0.06em", whiteSpace: "nowrap" }}>{c.campaign.name}開催中！</p>
            <Sakura size={26} />
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginTop: 14 }}>
            <Ticket bg={GOLD_PALE} line={GOLD_TEXT} width={132}>
              <span style={{ fontSize: 11, fontWeight: 700, color: GOLD_TEXT, lineHeight: 1.3, textAlign: "center" }}>
                LESSON
                <br />
                TICKET
              </span>
            </Ticket>
            <div style={{ textAlign: "left" }}>
              <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: INK }}>{s.label}</p>
              <p style={{ margin: 0, fontFamily: MINCHO, fontWeight: 700, fontSize: 30, lineHeight: 1.15, color: ORANGE_TEXT, whiteSpace: "nowrap" }}>{s.num}</p>
              <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: INK }}>{s.suffix}</p>
            </div>
          </div>
          <p style={{ margin: "8px 0 0", fontSize: 11.5, color: SOFT }}>{c.campaign.ticketNote}</p>
          <div style={{ borderTop: `1px dashed ${GOLD}`, margin: "12px 0 12px" }} />
        </>
      )}
      {phase === "spring" && <SpringOffer />}
      <TrialPrice />
      <p style={{ margin: "8px 0 0", display: "inline-flex", alignItems: "center", gap: 5, background: SAGE_PALE, borderRadius: 999, padding: "5px 12px", fontWeight: 700, fontSize: 12, letterSpacing: "0.06em", whiteSpace: "nowrap", color: SAGE_DEEP }}>
        <svg aria-hidden width={13} height={13} viewBox="0 0 14 14">
          <circle cx={7} cy={7} r={6} fill="none" stroke={SAGE_DEEP} strokeWidth={1.4} />
          <path d="M7 3.8V7L9.2 8.4" fill="none" stroke={SAGE_DEEP} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {c.trial.time}
      </p>
    </div>
  );
}

/** 新生活応援キャンペーンの要約（OfferPanel の上段）。 */
function SpringOffer() {
  const fee = c.spring.entryFee;
  const cell: CSSProperties = { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, padding: "10px 4px", background: GOLD_PALE, borderRadius: R };
  return (
    <>
      <span style={{ position: "absolute", left: 10, top: 10 }}>
        <Ume size={18} color={UME} center={GOLD} />
      </span>
      <p style={{ margin: 0, fontFamily: MINCHO, fontWeight: 700, fontSize: 17, color: SAGE_DEEP, letterSpacing: "0.04em" }}>{c.spring.name}開催中</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 12 }}>
        <div style={cell}>
          <span style={{ fontWeight: 700, fontSize: 13, color: INK }}>入会金</span>
          <span style={{ fontSize: 11, color: SOFT }}>
            通常<s>{fee.was}</s>
          </span>
          <span style={{ fontFamily: MINCHO, fontWeight: 700, fontSize: 26, lineHeight: 1.15, color: ORANGE_TEXT, whiteSpace: "nowrap" }}>{fee.now}</span>
        </div>
        <div style={cell}>
          <span style={{ fontWeight: 700, fontSize: 13, color: INK }}>月会費</span>
          <span style={{ fontSize: 11, color: SOFT }}>入会から</span>
          <span style={{ fontFamily: MINCHO, fontWeight: 700, fontSize: 26, lineHeight: 1.15, color: ORANGE_TEXT, whiteSpace: "nowrap" }}>
            3ヶ月<span style={{ fontSize: 20 }}>半額</span>
          </span>
        </div>
      </div>
      <div style={{ borderTop: `1px dashed ${GOLD}`, margin: "14px 0 12px" }} />
    </>
  );
}

const sec = (bg: string, pad = `56px ${PAD}px 56px`): CSSProperties => ({ background: bg, padding: pad });

/* ── ページ ─────────────────────────────────────────────── */

export default function Page() {
  const phase = campaignPhase();
  const active = phase === "newyear";
  const spring = phase === "spring";
  const camp = c.campaign;
  const sp = c.spring;
  const faqItems = c.faq.items.filter((f) => !f.campaign || f.campaign === phase);

  return (
    <LPShell clientSlug={c.slug} fallback={{ name: c.meta.title, status: c.status }}>
      <link rel="stylesheet" href={FONT_CSS} precedence="default" />
      <ReserveTracker reserveUrl={c.reserve.url} />
      <div style={{ fontFamily: SANS, fontWeight: 500, lineBreak: "strict", background: PAGE_BG, minHeight: "100vh", color: INK }}>
        <LPCanvas style={{ background: WHITE }} boxShadow="0 0 40px rgba(77,107,87,0.12)">
          {/* ── ヘッダー ── */}
          <header style={{ position: "sticky", top: 0, zIndex: 20, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px", background: "rgba(255,255,255,0.96)", borderBottom: `1px solid ${LINE}` }}>
            <div style={{ lineHeight: 1 }}>
              <span style={{ fontFamily: MINCHO, fontWeight: 700, fontSize: 25, letterSpacing: "0.06em", color: SAGE_DEEP }}>{c.brand.name}</span>
              <span style={{ display: "block", marginTop: 3, fontSize: 8.5, letterSpacing: "0.16em", color: GOLD_TEXT }}>{c.brand.tagline}</span>
            </div>
            <div style={{ textAlign: "right", fontSize: 11, lineHeight: 1.45 }}>
              <div style={{ color: SOFT }}>{c.header.area}</div>
              <div style={{ fontWeight: 700, color: SAGE_DEEP }}>{c.header.access}</div>
            </div>
          </header>

          {/* ── ① MV ── */}
          <section style={{ background: IVORY }}>
            {phase && (
              <p style={{ margin: 0, background: SAGE_DEEP, color: WHITE, textAlign: "center", padding: "9px 8px", fontFamily: MINCHO, fontWeight: 700, fontSize: 13.5, letterSpacing: "0.02em", whiteSpace: "nowrap" }}>
                ＼ {spring ? sp.headline : camp.headline} ／
              </p>
            )}
            <div style={{ position: "relative" }}>
              {c.mv.video ? (
                <div style={{ position: "relative", width: "100%", height: 400, background: "#E6EBE3" }}>
                  <MvVideo video={c.mv.video.src} poster={c.mv.video.poster} position={c.mv.video.position} alt="カリアのスタジオでマシンピラティスをする女性" />
                </div>
              ) : (
                <Photo slot={c.mv.photo} lazy={false} style={{ width: "100%", height: 330 }} />
              )}
              {/* 監修シール */}
              <div
                style={{
                  position: "absolute",
                  right: 14,
                  bottom: -34,
                  width: 96,
                  height: 96,
                  borderRadius: "50%",
                  background: GOLD_BAND,
                  border: `1.5px solid ${GOLD}`,
                  outline: `1px solid ${GOLD}`,
                  outlineOffset: -6,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  fontFamily: MINCHO,
                  fontWeight: 700,
                  color: SAGE_DEEP,
                  lineHeight: 1.3,
                  boxShadow: "0 4px 14px rgba(77,107,87,0.18)",
                  paddingTop: 5,
                }}
              >
                <span style={{ fontSize: 12.5 }}>作業療法士</span>
                <span style={{ fontSize: 12.5 }}>看護師</span>
                <span style={{ fontSize: 15, color: GOLD_TEXT, letterSpacing: "0.1em", marginRight: "-0.1em" }}>監修</span>
              </div>
            </div>

            <div style={{ position: "relative", overflowX: "clip", padding: `22px ${PAD}px 34px` }}>
              {/* 背景テクスチャ（金のリボン・きらめき）。文字の邪魔にならないよう薄く敷く */}
              <div aria-hidden style={{ position: "absolute", inset: 0, backgroundImage: `url(${c.mv.texture})`, backgroundSize: "cover", backgroundPosition: "center 70%", opacity: 0.25, pointerEvents: "none" }} />
              <div style={{ position: "relative", textAlign: "center" }}>
                <p style={{ margin: 0, display: "inline-block", background: SAGE_DEEP, color: WHITE, fontWeight: 700, fontSize: 12.5, padding: "4px 12px", borderRadius: 999 }}>{c.mv.supervised}</p>
                <p style={{ margin: "18px 0 0", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontWeight: 700, fontSize: 16, letterSpacing: "0.02em", color: MV_GREEN, whiteSpace: "nowrap" }}>
                  <span aria-hidden style={{ width: 1.5, height: 20, background: GOLD, transform: "rotate(-35deg)" }} />
                  {c.mv.target}
                  <span aria-hidden style={{ width: 1.5, height: 20, background: GOLD, transform: "rotate(35deg)" }} />
                </p>
                <h1 style={{ margin: "14px 0 0", fontFamily: MINCHO, fontWeight: 700, fontSize: 50, lineHeight: 1.32, letterSpacing: "0.02em", paddingLeft: "0.02em", textAlign: "center", color: MV_GREEN, whiteSpace: "nowrap" }}>
                  {/* 控えめなグラデーション（深緑→少し明るい緑）。文字色だけに掛け、未対応環境では MV_GREEN の単色に落ちる。 */}
                  <span style={{ display: "inline-block", backgroundImage: `linear-gradient(160deg, ${MV_GREEN} 20%, #4E7D5A 100%)`, WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextFillColor: "transparent" }}>{nl(c.mv.catch)}</span>
                </h1>
                <p style={{ margin: "14px 0 0", display: "flex", justifyContent: "center" }}>
                  <span style={{ display: "block", background: GOLD_BAND, color: GOLD_TEXT, padding: "6px 16px 6px calc(16px + 0.12em)", fontFamily: MINCHO, fontWeight: 700, fontSize: 17, letterSpacing: "0.12em", whiteSpace: "nowrap" }}>{c.mv.sub}</span>
                </p>
              </div>

              <div style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, margin: "26px 0 26px" }}>
                {c.mv.features.map((f) => (
                  <div
                    key={f.label}
                    style={{
                      aspectRatio: "1 / 1",
                      borderRadius: "50%",
                      background: WHITE,
                      border: `1px solid ${SAGE}`,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 3,
                    }}
                  >
                    <FeatureIcon name={f.icon} size={58} line={MV_GREEN} fill={MV_GREEN_PALE} />
                    <span style={{ fontWeight: 700, fontSize: f.label.includes("\n") ? 14 : 15, lineHeight: 1.3, textAlign: "center", color: MV_GREEN, marginTop: f.label.includes("\n") ? -5 : 0 }}>{nl(f.label)}</span>
                  </div>
                ))}
              </div>

              <OfferPanel phase={phase} />
              <ReserveCta position="mv" marginTop={18} label={`まずは${c.reserve.label}`} />
              <p style={{ margin: "16px 0 0", textAlign: "center" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: WHITE, border: `1px solid ${SAGE}`, borderRadius: 999, padding: "7px 18px", fontWeight: 700, fontSize: 15, color: MV_GREEN }}>
                  <svg width={14} height={18} viewBox="0 0 14 18" aria-hidden style={{ flex: "none" }}>
                    <path d="M7 1C3.7 1 1 3.6 1 6.9 1 11.3 7 17 7 17s6-5.7 6-10.1C13 3.6 10.3 1 7 1z" fill={MV_GREEN} />
                    <circle cx={7} cy={6.8} r={2.3} fill={WHITE} />
                  </svg>
                  {c.mv.access}
                </span>
              </p>
            </div>
          </section>

          {/* ── ② キャンペーン詳細 ── */}
          {active && (
            <section style={{ ...sec(WHITE), position: "relative", borderTop: `1px solid ${GOLD}`, borderBottom: `1px solid ${GOLD}` }}>
              <span style={{ position: "absolute", left: 18, top: 22 }}>
                <Ume size={30} color={UME} center={GOLD} />
              </span>
              <span style={{ position: "absolute", right: 24, top: 40 }}>
                <Ume size={20} color={UME} center={GOLD} />
              </span>
              <div style={{ textAlign: "center" }}>
                <p style={{ margin: 0, fontFamily: MINCHO, fontWeight: 700, fontSize: 14, color: GOLD_TEXT, letterSpacing: "0.12em" }}>{camp.kicker}</p>
                <h2 style={{ margin: "8px 0 0", fontFamily: MINCHO, fontWeight: 700, fontSize: 34, letterSpacing: "0.08em", color: SAGE_DEEP }}>{camp.name}</h2>
                <div style={{ marginTop: 6 }}>
                  <Mizuhiki width={140} color={GOLD} />
                </div>
                <p style={{ margin: "8px 0 0", display: "inline-block", border: `1px solid ${GOLD}`, padding: "5px 16px", fontWeight: 700, fontSize: 15, letterSpacing: "0.06em", color: INK }}>{camp.period}</p>
                <p style={{ margin: "18px 0 0", fontFamily: MINCHO, fontWeight: 700, fontSize: 16, lineHeight: 1.8 }}>{nl(camp.lead)}</p>
                <p style={{ margin: "16px 0 0", fontWeight: 700, fontSize: 14.5, lineHeight: 1.75, color: SAGE_DEEP }}>
                  {camp.tableLead.split("\n").map((line, i, all) => (
                    <span key={i}>
                      {i > 0 && <br />}
                      {/* 最終行（レッスンチケットをプレゼント！）に薄い黄色のマーカー下線 */}
                      {i === all.length - 1 ? (
                        <span style={{ background: "linear-gradient(transparent 68%, rgba(245,224,140,0.55) 68%)", padding: "0 2px" }}>{line}</span>
                      ) : (
                        line
                      )}
                    </span>
                  ))}
                </p>
              </div>

              <div style={{ marginTop: 18, display: "grid", gap: 10 }}>
                <div style={{ display: "grid", gridTemplateColumns: "62px 1fr 88px", gap: 6, fontSize: 12, fontWeight: 700, color: GOLD_TEXT, textAlign: "center", padding: "0 6px" }}>
                  {["プラン", "月会費", "プレゼント"].map((h) => (
                    <span key={h} style={{ border: `1px solid ${GOLD}`, background: WHITE, borderRadius: 4, padding: "3px 0", letterSpacing: "0.06em" }}>
                      {h}
                    </span>
                  ))}
                </div>
                {camp.rows.map((r) => {
                  const fee = c.price.plans.find((p) => p.name === r.plan)?.price;
                  return (
                    <div
                      key={r.plan}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "62px 1fr 88px",
                        columnGap: 6,
                        alignItems: "center",
                        background: r.popular ? GOLD_PALE : IVORY,
                        border: `1px solid ${r.popular ? GOLD : LINE}`,
                        borderRadius: R,
                        padding: "12px 6px",
                        position: "relative",
                      }}
                    >
                      {r.popular && (
                        <span style={{ position: "absolute", left: 8, top: -9, background: ORANGE, color: WHITE, fontSize: 10.5, fontWeight: 700, padding: "1px 8px", borderRadius: 999 }}>人気</span>
                      )}
                      <span style={{ textAlign: "center", fontWeight: 700, fontSize: 16, color: INK }}>{r.plan}</span>
                      <span style={{ textAlign: "center", whiteSpace: "nowrap", alignSelf: "stretch", display: "flex", alignItems: "center", justifyContent: "center", borderLeft: `1px solid ${r.popular ? GOLD : LINE}`, borderRight: `1px solid ${r.popular ? GOLD : LINE}`, margin: "-4px 0" }}>
                        <span>
                          <span style={{ fontFamily: MINCHO, fontWeight: 700, fontSize: 30, lineHeight: 1, color: ORANGE_TEXT }}>{fee}</span>
                          <span style={{ marginLeft: 2, fontWeight: 700, fontSize: 13, color: ORANGE_TEXT }}>円</span>
                          <span style={{ fontSize: 11, color: SOFT }}>/月</span>
                        </span>
                      </span>
                      <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                        <span style={{ background: WHITE, border: `1px solid ${GOLD}`, borderRadius: 999, padding: "1px 8px", fontWeight: 700, fontSize: 11.5, color: GOLD_TEXT, whiteSpace: "nowrap" }}>チケット{r.gift}</span>
                        <span style={{ fontSize: 10.5, color: SOFT, whiteSpace: "nowrap" }}>合計{r.total}</span>
                      </span>
                    </div>
                  );
                })}
              </div>
              {camp.notes.map((n) => (
                <p key={n} style={{ margin: "10px 0 0", fontSize: 11, color: SOFT }}>
                  {n}
                </p>
              ))}
              <p style={{ margin: "22px 0 0", textAlign: "center", fontFamily: MINCHO, fontWeight: 700, fontSize: 17, color: SAGE_DEEP }}>{camp.closing}</p>
              <ReserveCta position="campaign" marginTop={20} />
            </section>
          )}

          {/* ── ② キャンペーン詳細（新生活応援・2027年3月〜） ── */}
          {spring && (
            <section style={{ ...sec(WHITE), position: "relative", borderTop: `1px solid ${GOLD}`, borderBottom: `1px solid ${GOLD}` }}>
              <span style={{ position: "absolute", left: 18, top: 22 }}>
                <Ume size={30} color={UME} center={GOLD} />
              </span>
              <span style={{ position: "absolute", right: 24, top: 40 }}>
                <Ume size={20} color={UME} center={GOLD} />
              </span>
              <div style={{ textAlign: "center" }}>
                <p style={{ margin: 0, fontFamily: MINCHO, fontWeight: 700, fontSize: 14, color: GOLD_TEXT, letterSpacing: "0.12em" }}>{sp.kicker}</p>
                <h2 style={{ margin: "8px 0 0", fontFamily: MINCHO, fontWeight: 700, fontSize: 29, letterSpacing: "0.04em", color: SAGE_DEEP, whiteSpace: "nowrap" }}>{sp.name}</h2>
                <div style={{ marginTop: 6 }}>
                  <Mizuhiki width={140} color={GOLD} />
                </div>
                <p style={{ margin: "8px 0 0", display: "inline-block", border: `1px solid ${GOLD}`, padding: "5px 16px", fontWeight: 700, fontSize: 15, letterSpacing: "0.06em", color: INK }}>{sp.period}</p>
                <p style={{ margin: "18px 0 0", fontFamily: MINCHO, fontWeight: 700, fontSize: 16, lineHeight: 1.8 }}>{nl(sp.lead)}</p>
              </div>

              {/* 特典2つ */}
              <div style={{ marginTop: 22, display: "grid", gap: 12 }}>
                {sp.benefits.map((b, i) => (
                  <div key={b.label} style={{ display: "flex", alignItems: "center", gap: 14, background: GOLD_PALE, border: `1px solid ${GOLD}`, borderRadius: R, padding: "14px 14px" }}>
                    <span style={{ flex: "none", width: 54, height: 54, borderRadius: "50%", background: SAGE_DEEP, color: WHITE, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", lineHeight: 1.1 }}>
                      <span style={{ fontSize: 9, letterSpacing: "0.1em" }}>特典</span>
                      <span style={{ fontFamily: MINCHO, fontWeight: 700, fontSize: 20 }}>{i + 1}</span>
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ margin: 0, display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
                        <span style={{ fontWeight: 700, fontSize: 16, color: INK }}>{b.label}</span>
                        {b.was && (
                          <span style={{ fontSize: 12, color: SOFT }}>
                            通常<s>{b.was}</s> →
                          </span>
                        )}
                      </p>
                      <p style={{ margin: "2px 0 0", fontFamily: MINCHO, fontWeight: 700, fontSize: 30, lineHeight: 1.2, color: ORANGE_TEXT, whiteSpace: "nowrap" }}>
                        {b.now}
                        {b.unit && <span style={{ fontSize: 17 }}>{b.unit}</span>}
                      </p>
                      <p style={{ margin: "3px 0 0", fontSize: 11.5, color: SOFT }}>{b.sub}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* 契約期間のイメージ */}
              <p style={{ margin: "28px 0 0", textAlign: "center", fontWeight: 700, fontSize: 15, color: SAGE_DEEP }}>ご契約期間のイメージ</p>
              <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: sp.schedule.map((m) => `${m.months}fr`).join(" "), gap: 3 }}>
                {sp.schedule.map((m, i) => (
                  <div
                    key={m.term}
                    style={{
                      background: m.half ? ORANGE : i === 1 ? SAGE_DEEP : SAGE_PALE,
                      color: m.half || i === 1 ? WHITE : SAGE_DEEP,
                      textAlign: "center",
                      padding: "9px 2px",
                      borderRadius: i === 0 ? `${R}px 0 0 ${R}px` : i === sp.schedule.length - 1 ? `0 ${R}px ${R}px 0` : 0,
                      lineHeight: 1.35,
                    }}
                  >
                    <span style={{ display: "block", fontSize: 10.5, whiteSpace: "nowrap" }}>{m.term}</span>
                    <span style={{ display: "block", fontWeight: 700, fontSize: 12.5, whiteSpace: "nowrap" }}>{m.text}</span>
                  </div>
                ))}
              </div>
              {/* 最低継続期間の括弧（最初の2区間にかかる） */}
              <div style={{ display: "grid", gridTemplateColumns: sp.schedule.map((m) => `${m.months}fr`).join(" "), gap: 3 }}>
                <div style={{ gridColumn: "1 / span 2", marginTop: 6, height: 8, borderLeft: `1.5px solid ${GOLD_TEXT}`, borderRight: `1.5px solid ${GOLD_TEXT}`, borderBottom: `1.5px solid ${GOLD_TEXT}` }} />
                <p style={{ gridColumn: "1 / span 2", margin: "6px 0 0", textAlign: "center", fontWeight: 700, fontSize: 13, color: GOLD_TEXT, whiteSpace: "nowrap" }}>{sp.minimum}</p>
              </div>

              {/* プラン変更 */}
              <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "auto 1fr 1fr", alignItems: "center", gap: 8, background: IVORY, borderRadius: R, padding: "10px 12px" }}>
                <span style={{ fontWeight: 700, fontSize: 12.5, color: INK }}>プラン変更</span>
                <span style={{ textAlign: "center", fontWeight: 700, fontSize: 13, color: SAGE_DEEP, background: WHITE, border: `1px solid ${SAGE}`, borderRadius: 999, padding: "4px 0" }}>{sp.planChange.up} ◯</span>
                <span style={{ textAlign: "center", fontWeight: 700, fontSize: 13, color: SOFT, background: WHITE, border: `1px solid ${LINE}`, borderRadius: 999, padding: "4px 0" }}>{sp.planChange.down} ✕</span>
              </div>

              {/* 適用条件 */}
              <div style={{ marginTop: 18, border: `1px solid ${LINE}`, borderRadius: R, padding: "14px 14px 12px" }}>
                <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: SAGE_DEEP }}>キャンペーン適用条件</p>
                <ul style={{ listStyle: "none", margin: "8px 0 0", padding: 0, display: "grid", gap: 7 }}>
                  {sp.conditions.map((t) => (
                    <li key={t} style={{ display: "flex", gap: 8, fontSize: 13, lineHeight: 1.65 }}>
                      <span style={{ marginTop: 2 }}>
                        <Check size={16} color={SAGE_DEEP} />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              {sp.notes.map((n) => (
                <p key={n} style={{ margin: "10px 0 0", fontSize: 11, color: SOFT }}>
                  {n}
                </p>
              ))}
              <p style={{ margin: "22px 0 0", textAlign: "center", fontFamily: MINCHO, fontWeight: 700, fontSize: 17, lineHeight: 1.7, color: SAGE_DEEP }}>{nl(sp.closing)}</p>
              <ReserveCta position="campaign" marginTop={20} />
            </section>
          )}

          {/* ── ②' 医療専門職監修で安心（店舗の強み） ── */}
          <section style={sec(IVORY)}>
            <p style={{ margin: "0 auto", width: "fit-content", display: "flex", alignItems: "center", gap: 6, background: SAGE_DEEP, color: WHITE, fontWeight: 700, fontSize: 13, letterSpacing: "0.06em", padding: "5px 16px", borderRadius: 999 }}>
              <svg aria-hidden width={14} height={16} viewBox="0 0 14 16">
                <path d="M7 1L13 3.5V8C13 11.5 10.5 14 7 15C3.5 14 1 11.5 1 8V3.5Z" fill="none" stroke={WHITE} strokeWidth={1.5} strokeLinejoin="round" />
                <path d="M4.5 8L6.3 9.8L9.8 6.2" fill="none" stroke={WHITE} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {c.safety.badge}
            </p>
            <div style={{ marginTop: 14 }}>
              <H2 kicker="SAFETY">{nl(c.safety.heading)}</H2>
            </div>
            <p style={{ margin: "18px 0 0", fontSize: 13.5, lineHeight: 1.9, color: INK }}>{hl(c.safety.lead, ORANGE_TEXT)}</p>
            <ol style={{ listStyle: "none", margin: "22px 0 0", padding: 0, display: "grid", gap: 12 }}>
              {c.safety.points.map((pt, i) => (
                <li key={pt.title} style={{ display: "flex", gap: 14, alignItems: "flex-start", background: WHITE, borderRadius: R, padding: "16px 16px", border: `1px solid ${LINE}` }}>
                  <span style={{ flex: "none", width: 38, height: 38, borderRadius: "50%", background: SAGE_PALE, border: `1px solid ${SAGE}`, color: SAGE_DEEP, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MINCHO, fontWeight: 700, fontSize: 16 }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <p style={{ margin: "2px 0 0", fontWeight: 700, fontSize: 15.5, lineHeight: 1.5, color: SAGE_DEEP }}>
                      <span style={{ textDecoration: "underline", textDecorationColor: SAGE, textDecorationThickness: 1, textUnderlineOffset: 5 }}>{pt.title}</span>
                    </p>
                    <p style={{ margin: "6px 0 0", fontSize: 12.5, lineHeight: 1.8, color: SOFT }}>{hl(pt.text, ORANGE_TEXT)}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div style={{ marginTop: 22, background: WHITE, borderRadius: R, border: `1px solid ${GOLD}`, padding: "16px 14px 18px", textAlign: "center" }}>
              <p style={{ margin: 0, fontFamily: MINCHO, fontWeight: 700, fontSize: 16, color: GOLD_TEXT, letterSpacing: "0.04em" }}>{c.safety.forYou.heading}</p>
              <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
                {c.safety.forYou.items.map((t) => (
                  <span key={t} style={{ display: "inline-flex", alignItems: "center", gap: 5, background: SAGE_PALE, borderRadius: 999, padding: "6px 12px", fontWeight: 700, fontSize: 13, color: SAGE_DEEP, whiteSpace: "nowrap" }}>
                    <Check size={14} color={SAGE_DEEP} />
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* ── ③ お悩み共感 ── */}
          <section style={{ position: "relative", overflowX: "clip", padding: `62px ${PAD - 4}px 52px`, background: `linear-gradient(180deg, #DCE7DA 0%, ${SAGE_PALE} 55%, #E4ECE1 100%)` }}>
            {/* 背景写真（淡く） */}
            <div aria-hidden style={{ position: "absolute", inset: 0, opacity: 0.32 }}>
              <Photo slot={c.worry.photo} style={{ position: "absolute", inset: 0 }} />
            </div>

            <div style={{ position: "relative", background: "rgba(255,255,255,0.9)", borderRadius: 44, padding: "48px 24px 34px", boxShadow: "0 10px 30px rgba(77,107,87,0.14)" }}>
              <WorryMark />
              <h2 style={{ margin: 0, textAlign: "center", color: INK, fontWeight: 500 }}>
                <span style={{ display: "inline-block", fontSize: 19, letterSpacing: "0.06em", paddingBottom: 6 }}>{c.worry.heading.lead}</span>
                <Wavy width={250} />
                <span style={{ display: "inline-block", marginTop: 6, whiteSpace: "nowrap" }}>
                  <span style={{ fontWeight: 700, fontSize: 40, letterSpacing: "0.04em", color: SAGE_DEEP }}>{c.worry.heading.em}</span>
                  <span style={{ fontSize: 25, letterSpacing: "0.06em" }}>{c.worry.heading.tail}</span>
                </span>
                <Wavy width={250} />
              </h2>

              <ul style={{ listStyle: "none", margin: "26px 0 0", padding: 0, display: "grid", gap: 17 }}>
                {c.worry.items.map((w) => (
                  <li key={w} style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 15.5, letterSpacing: "0.04em", lineHeight: 1.45, color: INK }}>
                    <CheckBox />
                    <span>
                      {w.split(/[{}]/).map((part, i) =>
                        i % 2 === 1 ? (
                          <span key={i} style={{ color: SAGE_DEEP, fontWeight: 700 }}>
                            {part}
                          </span>
                        ) : (
                          part
                        ),
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div aria-hidden style={{ position: "relative", width: 0, height: 0, margin: "26px auto 0", borderLeft: "18px solid transparent", borderRight: "18px solid transparent", borderTop: `14px solid ${SAGE}` }} />
            <p style={{ position: "relative", margin: "16px -6px 0", padding: "14px 0", textAlign: "center", fontFamily: MINCHO, fontWeight: 700, fontSize: 22, lineHeight: 1.6, color: MV_GREEN, background: "radial-gradient(ellipse 60% 55% at center, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.6) 55%, rgba(255,255,255,0) 100%)", WebkitTextStroke: "5px #FFFFFF", paintOrder: "stroke fill", textShadow: "0 0 6px #FFFFFF, 0 0 12px rgba(255,255,255,0.9)" } as CSSProperties}>{nl(c.worry.closing)}</p>
          </section>

          {/* ── ④ 解決の提案 ── */}
          <section style={sec(WHITE)}>
            <H2 kicker="APPROACH">{nl(c.solution.heading)}</H2>
            <div style={{ marginTop: 20 }}>
              {c.solution.lead.map((l) => (
                <p key={l} style={{ margin: "8px 0 0", fontSize: 13.5, lineHeight: 1.9, textAlign: "center", whiteSpace: "nowrap", letterSpacing: 0 }}>
                  {nl(l)}
                </p>
              ))}
            </div>
            <div style={{ marginTop: 26, display: "grid", gap: 14 }}>
              {c.solution.items.map((it) => (
                <div key={it.title} style={{ display: "flex", gap: 14, alignItems: "center", background: IVORY, borderRadius: R, padding: "16px 14px" }}>
                  <Photo slot={{ placeholder: it.title, src: it.photo }} radius={46} style={{ flex: "none", width: 92, height: 92 }} />
                  <div>
                    <p style={{ margin: 0, display: "inline-block", background: WHITE, borderRadius: 4, padding: "4px 10px", whiteSpace: "nowrap", fontFamily: MINCHO, fontWeight: 700, fontSize: 16.5, color: SAGE_DEEP }}>{it.title}</p>
                    <p style={{ margin: "6px 0 0", fontSize: 12.5, lineHeight: 1.75, color: SOFT }}>{it.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ── ⑤ 医療専門職監修 ── */}
          <section style={sec(SAGE_DEEP)}>
            <H2 color={WHITE} kicker="SUPERVISION" size={21}>
              {c.medical.heading.split("\n").map((line, i) => (
                <span key={i}>
                  {i > 0 && <br />}
                  {hl(line, "#F3E2A6")}
                </span>
              ))}
            </H2>
            <p style={{ margin: "22px auto 0", width: "fit-content", border: `1px solid ${GOLD}`, outline: `1px solid ${GOLD}`, outlineOffset: 3, padding: "8px 18px", fontFamily: MINCHO, fontWeight: 700, fontSize: 19, letterSpacing: "0.06em", color: WHITE }}>
              {c.medical.badge}
            </p>
            <p style={{ margin: "20px 0 0", fontSize: 12.2, lineHeight: 1.9, letterSpacing: 0, textAlign: "center", whiteSpace: "nowrap", color: "rgba(255,255,255,0.94)" }}>{nl(c.medical.lead)}</p>
            <div style={{ marginTop: 22, display: "grid", gap: 12 }}>
              {c.medical.staff.map((s) => (
                <div key={s.role} style={{ display: "flex", gap: 11, alignItems: "center", background: WHITE, borderRadius: R, padding: 9 }}>
                  <Photo slot={s.photo} radius={6} style={{ flex: "none", width: 104, height: 128 }} />
                  <div>
                    <p style={{ margin: 0, display: "inline-block", background: SAGE_PALE, color: SAGE_DEEP, fontWeight: 700, fontSize: 12, padding: "2px 10px", borderRadius: 999 }}>{s.role}</p>
                    {s.name && <p style={{ margin: "4px 0 0", fontWeight: 700, fontSize: 13 }}>{s.name}</p>}
                    <p style={{ margin: "7px 0 0", fontFamily: MINCHO, fontWeight: 700, fontSize: 16, color: INK, whiteSpace: "nowrap" }}>{s.title}</p>
                    <p style={{ margin: "5px 0 0", fontSize: 11.5, lineHeight: 1.75, color: SOFT }}>{s.text}</p>
                  </div>
                </div>
              ))}
            </div>
            {c.medical.photoNote && <p style={{ margin: "8px 0 0", textAlign: "right", fontSize: 10, color: "rgba(255,255,255,0.75)" }}>{c.medical.photoNote}</p>}
            <p style={{ margin: "12px 0 0", fontSize: 11.5, lineHeight: 1.7, color: "rgba(255,255,255,0.82)" }}>{c.medical.note}</p>
          </section>

          {/* ── ⑥ 選ばれる4つの理由 ── */}
          <section style={sec(IVORY)}>
            <H2 kicker="REASON">
              {c.reasons.heading.split("\n").map((line, i) => (
                <span key={i}>
                  {i > 0 && <br />}
                  {line.split(/(\d+)/).map((part, j) =>
                    /^\d+$/.test(part) ? (
                      <span key={j} style={{ fontSize: 34, lineHeight: 1, color: "#A9501A", margin: "0 1px" }}>
                        {part}
                      </span>
                    ) : (
                      part
                    ),
                  )}
                </span>
              ))}
            </H2>
            <div style={{ marginTop: 40, marginInline: -(PAD - 11), display: "grid", gap: 40 }}>
              {c.reasons.items.map((r) => (
                <div key={r.num} style={{ position: "relative", background: WHITE, borderRadius: 24, padding: "34px 24px 30px", boxShadow: "0 6px 20px rgba(77,107,87,0.08)", textAlign: "center" }}>
                  <p style={{ position: "absolute", left: "50%", top: -16, transform: "translateX(-50%)", margin: 0, background: WHITE, border: `1px solid ${GOLD}`, padding: "4px 22px 4px calc(22px + 0.12em)", fontFamily: MINCHO, fontWeight: 700, fontSize: 17, lineHeight: 1.3, letterSpacing: "0.12em", color: GOLD_TEXT, whiteSpace: "nowrap" }}>
                    POINT {r.num}
                  </p>
                  <div>
                    <Photo slot={r.img} radius={R} style={{ width: "100%", height: 190 }} />
                  </div>
                  <p style={{ margin: "18px 0 0", fontWeight: 500, fontSize: 17.5, lineHeight: 1.6, letterSpacing: "0.02em", color: INK }}>
                    <span style={{ background: "#F8F3E8", padding: "3px 12px", lineHeight: 2.05, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" } as CSSProperties}>{nl(r.title)}</span>
                  </p>
                  <p style={{ margin: "12px 0 0", fontWeight: 500, fontSize: 13.5, lineHeight: 1.85, color: INK, textWrap: "balance", wordBreak: "auto-phrase" } as CSSProperties}>{r.text}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ── ⑦ 中間CTA ── */}
          <section style={{ ...sec(SAGE_PALE, `48px ${PAD}px 48px`), position: "relative" }}>
            <p style={{ margin: 0, textAlign: "center", fontFamily: MINCHO, fontWeight: 700, fontSize: 21, color: SAGE_DEEP, letterSpacing: "0.04em", whiteSpace: "nowrap" }}>
              <span aria-hidden style={{ color: GOLD, fontWeight: 600, marginRight: 8 }}>＼</span>
              {c.midCta.heading}
              <span aria-hidden style={{ color: GOLD, fontWeight: 600, marginLeft: 8 }}>／</span>
            </p>
            <div style={{ marginTop: 18 }}>
              <OfferPanel phase={phase} />
            </div>
            <ReserveCta position="mid" marginTop={18} label="まずは体験してみる" />
          </section>

          {/* ── ⑧ 目指せる未来 ── */}
          <section style={{ background: WHITE, paddingBottom: 56 }}>
            <Photo slot={c.future.photo} style={{ width: "100%", height: 240 }} />
            <div style={{ padding: `30px ${PAD - 6}px 0`, textAlign: "center" }}>
              <p style={{ margin: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: MINCHO, fontWeight: 700, fontSize: 14, letterSpacing: "0.22em", color: GOLD_TEXT }}>
                <span aria-hidden style={{ width: 22, height: 1.2, background: GOLD }} />
                <span style={{ marginRight: "-0.22em" }}>FUTURE</span>
                <span aria-hidden style={{ width: 22, height: 1.2, background: GOLD }} />
              </p>
              <h2 style={{ margin: "12px 0 0", fontFamily: MINCHO, fontWeight: 700, fontSize: 25, lineHeight: 1.5, letterSpacing: "0.06em", color: MV_GREEN, whiteSpace: "nowrap" }}>{nl(c.future.heading)}</h2>
              <div style={{ marginTop: 20, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {c.future.items.map((f) => (
                  <div key={f.text} style={{ background: "#F2F7EC", borderRadius: 12, padding: "10px 6px 16px", border: `1px solid #CFDCC6`, display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <Photo slot={f.img} style={{ width: 132, height: 120 }} />
                    <p style={{ margin: "8px 0 0", fontWeight: 700, fontSize: 14, lineHeight: 1.55, color: MV_GREEN, whiteSpace: "nowrap" }}>{nl(f.text)}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ── ⑨ レッスン紹介 ── */}
          <section style={sec(IVORY)}>
            <H2 kicker="LESSON">{nl(c.lessons.heading)}</H2>
            <p style={{ margin: "18px 0 0", textAlign: "center", fontSize: 13, letterSpacing: "0.02em", whiteSpace: "nowrap" }}>{c.lessons.lead}</p>
            <div style={{ marginTop: 22 }}>
              <LessonCarousel
                cardWidth={290}
                bleed={PAD}
                accent={SAGE_DEEP}
                pale={SAGE}
                items={c.lessons.featured.map((l) => (
                <div key={l.name} style={{ width: "100%", background: WHITE, borderRadius: R, overflow: "hidden", border: `1px solid ${LINE}` }}>
                  <Photo slot={l.img} style={{ width: "100%", height: 170 }} />
                  <div style={{ padding: "16px 16px 18px" }}>
                    <p style={{ margin: 0, display: "inline-block", background: SAGE_PALE, color: SAGE_DEEP, fontWeight: 700, fontSize: 11.5, padding: "2px 10px", borderRadius: 999 }}>{l.level}</p>
                    <p style={{ margin: "8px 0 0", fontFamily: MINCHO, fontWeight: 700, fontSize: 21, color: INK }}>{l.name}</p>
                    <p style={{ margin: "6px 0 0", fontSize: 13, lineHeight: 1.8, color: SOFT }}>{l.text}</p>
                  </div>
                </div>
                ))}
              />
            </div>
            <p style={{ margin: "16px 0 0", textAlign: "center", fontWeight: 700, fontSize: 13.5, color: SAGE_DEEP }}>{c.lessons.note}</p>
          </section>

          {/* ── ⑩ お客様の声 ── */}
          <section style={sec(SAGE_PALE)}>
            <H2 kicker="VOICE">{nl(c.voices.heading)}</H2>
            <div style={{ marginTop: 26, display: "grid", gap: 14 }}>
              {c.voices.items.map((v) => (
                <div key={v.text} style={{ position: "relative", background: WHITE, borderRadius: R, padding: "20px 18px 18px" }}>
                  <span aria-hidden style={{ position: "absolute", left: 14, top: 4, fontFamily: MINCHO, fontSize: 40, lineHeight: 1, color: GOLD, opacity: 0.6 }}>
                    “
                  </span>
                  <p style={{ margin: 0, paddingLeft: 18, fontWeight: 700, fontSize: 12, color: SAGE_DEEP }}>{v.tag}</p>
                  <p style={{ margin: "8px 0 0", fontSize: 14, lineHeight: 1.85 }}>{v.text}</p>
                </div>
              ))}
            </div>
            <p style={{ margin: "12px 0 0", fontSize: 11, color: SOFT }}>{c.voices.note}</p>
          </section>

          {/* ── ⑪ 初回体験の流れ ── */}
          <section style={sec(WHITE)}>
            <H2 kicker="TRIAL">{nl(c.flow.heading)}</H2>
            <ol style={{ listStyle: "none", margin: "26px 0 0", padding: 0 }}>
              {c.flow.steps.map((s, i) => (
                <li key={s.num}>
                  {i > 0 && (
                    <svg aria-hidden width={22} height={12} viewBox="0 0 22 12" style={{ display: "block", margin: "6px auto" }}>
                      <path d="M2 2l9 8 9-8" fill="none" stroke={SAGE} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                  <div style={{ display: "flex", gap: 14, alignItems: "center", background: IVORY, border: `1px solid ${LINE}`, borderRadius: R, padding: "16px 14px" }}>
                    <span style={{ flex: "none", width: 52, height: 52, borderRadius: "50%", background: SAGE_DEEP, color: WHITE, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", lineHeight: 1 }}>
                      <span style={{ fontSize: 8.5, letterSpacing: "0.1em" }}>STEP</span>
                      <span style={{ fontFamily: MINCHO, fontWeight: 700, fontSize: 19 }}>{s.num}</span>
                    </span>
                    <div>
                      <p style={{ margin: 0, fontWeight: 700, fontSize: 16, color: SAGE_DEEP }}>{s.title}</p>
                      <p style={{ margin: "5px 0 0", fontSize: 13, lineHeight: 1.8, color: SOFT }}>{s.text}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
            <p style={{ margin: "24px 0 0", textAlign: "center", fontWeight: 700, fontSize: 15, color: INK, background: SAGE_PALE, padding: "10px 8px", borderRadius: R }}>{c.flow.time}</p>
            <p style={{ margin: "10px 0 0", fontSize: 12, lineHeight: 1.75, color: SOFT }}>{c.flow.belongings}</p>
            <ReserveCta position="trial" />
          </section>

          {/* ── ⑫ 料金プラン ── */}
          <section style={sec(IVORY)}>
            <H2 kicker="PRICE">{nl(c.price.heading)}</H2>
            <table style={{ width: "100%", marginTop: 26, borderCollapse: "separate", borderSpacing: 0, background: WHITE, borderRadius: R, overflow: "hidden", border: `1px solid ${LINE}` }}>
              <thead>
                <tr style={{ background: SAGE_DEEP, color: WHITE, fontSize: 11.5 }}>
                  <th style={{ padding: "8px 6px", fontWeight: 700, background: "#A55A4C" }}>プラン</th>
                  <th style={{ padding: "8px 6px", fontWeight: 700, background: "#6F8B76", borderLeft: `1px solid ${WHITE}` }}>月会費</th>
                  {active && <th style={{ padding: "8px 6px", fontWeight: 700, background: GOLD_TEXT, borderLeft: `1px solid ${WHITE}` }}>新春特典</th>}
                  {spring && <th style={{ padding: "8px 6px", fontWeight: 700, background: ORANGE_DEEP, whiteSpace: "nowrap", borderLeft: `1px solid ${WHITE}` }}>最初の3ヶ月</th>}
                </tr>
              </thead>
              <tbody>
                {c.price.plans.map((p) => (
                  <tr key={p.name} style={{ background: p.popular ? GOLD_PALE : "transparent" }}>
                    <td style={{ padding: "12px 8px", borderTop: `1px solid ${LINE}` }}>
                      <span style={{ display: "block", fontWeight: 700, fontSize: 17 }}>
                        {p.name}
                        {p.popular && <span style={{ marginLeft: 6, verticalAlign: 2, background: ORANGE, color: WHITE, fontSize: 10, padding: "1px 7px", borderRadius: 999 }}>★人気</span>}
                      </span>
                      <span style={{ display: "block", fontSize: 11, color: SOFT, marginTop: 2 }}>{p.desc}</span>
                    </td>
                    <td style={{ padding: "12px 8px", borderTop: `1px solid ${LINE}`, borderLeft: COL_RULE, textAlign: "right", whiteSpace: "nowrap" }}>
                      <span style={{ fontWeight: 700, fontSize: 19 }}>{p.price}</span>
                      <span style={{ fontSize: 11 }}>円</span>
                    </td>
                    {active && (
                      <td style={{ padding: "12px 6px", borderTop: `1px solid ${LINE}`, borderLeft: COL_RULE, textAlign: "center", whiteSpace: "nowrap" }}>
                        <span style={{ fontFamily: MINCHO, fontWeight: 700, fontSize: 18, color: ORANGE_TEXT }}>{p.gift}</span>
                      </td>
                    )}
                    {spring && (
                      <td style={{ padding: "12px 6px", borderTop: `1px solid ${LINE}`, borderLeft: COL_RULE, textAlign: "center", whiteSpace: "nowrap", background: "rgba(196,98,30,0.06)" }}>
                        <span style={{ display: "block", fontSize: 9.5, fontWeight: 700, color: ORANGE_TEXT }}>半額</span>
                        <span style={{ fontWeight: 700, fontSize: 17, color: ORANGE_TEXT }}>{p.half}</span>
                        <span style={{ fontSize: 10.5, color: ORANGE_TEXT }}>円</span>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ marginTop: 14, display: "grid", gap: 6 }}>
              {spring && (
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "10px 12px", background: GOLD_PALE, borderRadius: R, border: `1px solid ${GOLD}`, fontSize: 14 }}>
                  <span style={{ fontWeight: 700 }}>
                    入会金<span style={{ marginLeft: 6, fontSize: 11, color: ORANGE_TEXT, fontWeight: 700 }}>新生活応援</span>
                  </span>
                  <span style={{ whiteSpace: "nowrap" }}>
                    <s style={{ fontSize: 12, color: SOFT }}>{sp.entryFee.was}</s>
                    <span style={{ margin: "0 4px", fontSize: 12, color: SOFT }}>→</span>
                    <span style={{ fontWeight: 700, fontSize: 17, color: ORANGE_TEXT }}>{sp.entryFee.now}</span>
                  </span>
                </div>
              )}
              {c.price.others.map((o) => (
                <div key={o.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "10px 12px", background: WHITE, borderRadius: R, border: `1px solid ${LINE}`, fontSize: 14 }}>
                  <span style={{ fontWeight: 700 }}>
                    {o.name}
                    {o.note && <span style={{ marginLeft: 6, fontSize: 11, color: SOFT }}>（{o.note}）</span>}
                  </span>
                  <span style={{ fontWeight: 700, fontSize: 16 }}>{o.price}</span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 10 }}>
              {c.price.notes.map((n) => (
                <p key={n} style={{ margin: "3px 0 0", fontSize: 11, lineHeight: 1.7, color: SOFT }}>
                  {n}
                </p>
              ))}
            </div>
            <ReserveCta position="price" />
          </section>

          {/* ── ⑬ FAQ ── */}
          <section style={sec(WHITE)}>
            <H2 kicker="FAQ">{c.faq.heading}</H2>
            <div style={{ marginTop: 22 }}>
              <FaqList items={faqItems} accent={SAGE_DEEP} accentSoft={LINE} ink={INK} inkSoft={SOFT} answer={ORANGE_TEXT} />
            </div>
          </section>

          {/* ── ⑭ アクセス ── */}
          <section id="studio" style={sec(SAGE_PALE)}>
            <H2 kicker="ACCESS">{c.store.heading}</H2>
            <Photo slot={c.store.photo} radius={R} style={{ width: "100%", height: 200, marginTop: 24 }} />
            <p style={{ margin: "18px 0 0", fontFamily: MINCHO, fontWeight: 700, fontSize: 16, lineHeight: 1.5, whiteSpace: "nowrap" }}>{c.store.name}</p>
            <table style={{ width: "100%", marginTop: 10, borderCollapse: "collapse", borderTop: `1px solid ${LINE}`, fontSize: 13 }}>
              <tbody>
                {[
                  { k: "住所", v: <>{c.store.zip}<br />{c.store.address}<br />{c.store.building}</> },
                  { k: "アクセス", v: <strong style={{ fontSize: 14.5, color: SAGE_DEEP }}>{c.store.access}</strong> },
                  ...c.store.rows.map((r) => ({ k: r.k, v: <>{r.v}</> })),
                ].map((row) => (
                  <tr key={row.k}>
                    <th style={{ textAlign: "left", width: 72, padding: "11px 4px", borderBottom: `1px solid ${LINE}`, fontWeight: 700, verticalAlign: "top" }}>{row.k}</th>
                    <td style={{ padding: "11px 4px", borderBottom: `1px solid ${LINE}`, lineHeight: 1.65 }}>{row.v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <iframe src={c.store.mapEmbedSrc} title={`${c.store.name}の地図`} loading="lazy" style={{ width: "100%", height: 220, border: 0, display: "block", marginTop: 14, borderRadius: R }} />
            <a href={c.store.mapUrl} target="_blank" rel="noopener noreferrer" style={{ display: "block", marginTop: 8, fontSize: 13, fontWeight: 700, color: SAGE_DEEP, textAlign: "right" }}>
              Googleマップで開く →
            </a>
            <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <TrackedLink
                kind="tel_tap"
                href={`tel:${c.store.tel.replace(/-/g, "")}`}
                slug={c.slug}
                style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: 56, background: WHITE, border: `1.5px solid ${SAGE_DEEP}`, borderRadius: 999, color: SAGE_DEEP, textDecoration: "none", fontWeight: 700, fontSize: 14, lineHeight: 1.25 }}
              >
                電話で問い合わせ
                <span style={{ fontSize: 11, fontWeight: 700 }}>{c.store.tel}</span>
              </TrackedLink>
              <TrackedLink
                kind="line_tap"
                href={c.store.lineUrl}
                slug={c.slug}
                style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 56, background: "#06C755", borderRadius: 999, color: WHITE, textDecoration: "none", fontWeight: 700, fontSize: 14 }}
              >
                LINEで問い合わせ
              </TrackedLink>
            </div>
          </section>

          {/* ── ⑮ 最終CTA ── */}
          <section id="reserve" style={{ background: IVORY, paddingBottom: 56 }}>
            <div style={{ padding: `52px ${PAD}px 0` }}>
              <H2 size={24}>{nl(c.closing.heading)}</H2>
              <p style={{ margin: "16px 0 0", textAlign: "center", fontSize: 14.5, lineHeight: 1.85, fontWeight: 700, color: SAGE_DEEP }}>{nl(c.closing.lead)}</p>
              <div style={{ marginTop: 22 }}>
                <OfferPanel phase={phase} />
              </div>
              <ReserveCta position="closing" marginTop={20} />
            </div>
          </section>

          <footer style={{ background: SAGE_DEEP, padding: "22px 18px", textAlign: "center" }}>
            <p style={{ margin: 0, fontWeight: 400, fontSize: 11.5, letterSpacing: "0.12em", color: "rgba(255,255,255,0.6)" }}>© Calia pilates studio</p>
          </footer>
        </LPCanvas>
      </div>

      {/* ── 追従CTA ── */}
      <StickyFooterCTA
        href={c.reserve.url}
        anchor="#reserve"
        buttonText={c.sticky.buttonText}
        showAfter={c.sticky.showAfter}
        buttonGradient={CTA}
        shadowColor="rgba(196,98,30,0.3)"
        borderColor={LINE}
        offers={[
          ...(active
            ? [
                <span key="camp" style={{ fontWeight: 700, fontSize: 12, color: SAGE_DEEP, whiteSpace: "nowrap" }}>
                  新春特典 チケット{c.campaign.short.num}
                </span>,
              ]
            : spring
              ? [
                  <span key="camp" style={{ fontWeight: 700, fontSize: 12, color: SAGE_DEEP, whiteSpace: "nowrap" }}>
                    {sp.short}
                  </span>,
                ]
              : []),
          <span key="trial" style={{ fontWeight: 700, fontSize: 12, color: INK, whiteSpace: "nowrap" }}>
            初回体験 <span style={{ color: ORANGE_TEXT, fontSize: 14 }}>{c.trial.price}円</span>
          </span>,
        ]}
      />
    </LPShell>
  );
}
