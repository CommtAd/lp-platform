import type { CSSProperties, ReactNode } from "react";
import LPShell from "@/components/LPShell";
import LPCanvas from "@/components/LPCanvas";
import StickyFooterCTA from "@/components/StickyFooterCTA";
import ImageSlot from "@/components/ImageSlot";
import FaqList from "./FaqList";
import ReserveTracker from "./ReserveTracker";
import WorryIllust from "./WorryIllust";
import config, { type Slot } from "./config";

/**
 * Michelle PILATES 四條畷 — Meta広告用LP（マシンピラティス × 整体）2026-12 リニューアル版。
 *
 * 構成は ism-azabujuban の流れを踏襲（指示書 §1）:
 *   ヘッダー → オファー帯 → FV → 信頼の数字帯 → お悩み → 体験レッスン → 当日入会特典 →
 *   ④マシンピラティス×整体 → ⑧監修者 → ⑤他との違い → 通いやすさ（isMの「手ぶら」の位置）→
 *   ⑥選ばれる5つの理由（＋特典・CTA）→ ⑦お客様の声 → ⑨体験の流れ → 料金 → FAQ → 店舗 →
 *   ⑪最終CTA → 追従CTA。
 *
 * デザインの基準（「AIっぽさ」を出さないための決めごと。崩さないこと）:
 *   - 見出しは明朝、本文はゴシック。色は白／ミント／緑／ラズベリー（CTA・金額）の4系統だけ（現状LP・公式HPに合わせる）。
 *   - グラデーション・影・英字の小見出し・ピル型バッジ・装飾アイコンは使わない。
 *   - 角丸は 4px まで。囲みは 1px の罫線か、地色の切り替えだけ。写真は角丸カードに入れず大きく敷く。
 *   - 価格・特典のブロックはカードを積まず、左右いっぱいの1枚の面に文字の大小と罫線で組む。
 *   - 指示書・公式HPに無い「いい感じの一文」を足さない。
 *
 * 守っているルール:
 *   1. 幅390pxの1枚のキャンバス（`<LPCanvas>`）。`vw` / `vh` は使わない（CLAUDE.md §16-17）。
 *   2. 予約URLは `config.reserve.url` の1か所だけを参照。各ボタンに `data-cta` を付け、
 *      `ReserveTracker` が dataLayer / fbq にクリック位置を送る。計測タグ本体は LPShell が注入。
 *   3. キャンペーンは `config.campaign` の1か所で全箇所に反映。`endsAt` を過ぎると
 *      全箇所から消え、`config.afterCampaign` の文言に差し替わる。
 *   4. 骨盤骨格の分析・矯正は「隣接するはなまる鍼灸整骨院で提供」「体験当日のご入会が条件」
 *      「体験レッスンには含まれない」を、特典の出る箇所・体験の流れ・FAQに併記する。
 *   5. 連携院サイトの写真には出典を添える。
 *
 * 予約は外部（hacomono）へ遷移するためページ内フォームを持たない（FORM_EXEMPT 登録済み）。
 */

const c = config;

function isCampaignActive(now: Date = new Date()): boolean {
  if (!c.campaign.endsAt) return true;
  return now.getTime() <= new Date(c.campaign.endsAt).getTime();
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

/* ── 配色（現状LP＝公式HP michelle-pilates.com の実測値に合わせる。2026-12-18 ユーザー指示） ──
   緑は文字に使うときは深い緑（白地 6.6:1）。明るい緑 #0F8B66 は白地 4.3:1 なので線・面だけ。
   ラズベリーは公式HPの予約ボタンの色。CTAと金額にだけ使う。 */
const IVORY = "#FFFFFF"; // 基本の地
const BEIGE = "#E7F3EF"; // 交互の地・特典の面（公式HPのFV地色＝ミント）
const PALE = "#E7F3EF"; // 監修者写真の地（写真の背景と同色）
const BROWN = "#0A6B4F"; // 濃色の帯・見出しの線（深い緑。白文字 6.6:1）
const GREEN = "#0F8B66"; // 線・枠だけ
const GREEN_TEXT = "#0A6B4F"; // 番号・強調の文字
const INK = "#222222"; // 本文
const SOFT = "#555555"; // 補足文（ミント地でも 6.5:1）
const TERRA = "#C41E3A"; // CTAの地（公式HPの予約ボタン。白文字 5.9:1）
const TERRA_DEEP = "#8E1228"; // CTAの下線
const TERRA_TEXT = "#C41E3A"; // 金額・特典の文字
const TERRA_PALE = "#FCEEF0"; // 人気No.1の行
const LIGHT = "#FFFFFF"; // 濃色地の上の数字
const STAR = "#E0A526"; // 口コミの星
const LINE = "#D9E2DF";
const PAGE_BG = "#E9EFED";

const MINCHO = "'Shippori Mincho', serif";
const SANS = "'Noto Sans JP', sans-serif";
const FONT_CSS = "https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@500;700;900&family=Shippori+Mincho:wght@600;700;800&display=swap";
const R = 4; // 角丸の上限
const PAD = 22; // セクションの左右余白

/* ── 部品 ──────────────────────────────────────────────── */

function H2({ children, size = 23, color = INK, align = "center" }: { children: ReactNode; size?: number; color?: string; align?: "center" | "left" }) {
  return (
    <h2 style={{ margin: 0, fontFamily: MINCHO, fontWeight: 700, fontSize: size, lineHeight: 1.55, letterSpacing: "0.03em", color, textAlign: align }}>
      {children}
    </h2>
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
        height: 60,
        background: TERRA,
        color: "#FFFFFF",
        textDecoration: "none",
        fontFamily: SANS,
        fontWeight: 900,
        fontSize: 17,
        letterSpacing: "0.02em",
        borderRadius: R,
        borderBottom: `4px solid ${TERRA_DEEP}`,
      }}
    >
      {label}
      <span aria-hidden style={{ fontWeight: 700 }}>→</span>
    </a>
  );
}

function ReserveCta({ position, active, dark = false, marginTop = 26 }: { position: string; active: boolean; dark?: boolean; marginTop?: number }) {
  return (
    <div style={{ marginTop }}>
      <ReserveButton position={position} label={active ? c.reserve.label : c.afterCampaign.ctaLabel} />
      <p style={{ margin: "9px 0 0", textAlign: "center", fontSize: 11.5, color: dark ? "rgba(255,255,255,0.88)" : SOFT }}>{c.reserve.note}</p>
    </div>
  );
}

function Strike({ children, color = SOFT }: { children: ReactNode; color?: string }) {
  return <span style={{ textDecoration: "line-through", textDecorationThickness: 1.5, color }}>{children}</span>;
}

function Photo({ slot, style, lazy = true }: { slot: Slot; style: CSSProperties; lazy?: boolean }) {
  return (
    <div style={{ position: "relative", ...style }}>
      <ImageSlot
        src={slot.src}
        alt={slot.placeholder}
        placeholder={slot.placeholder}
        objectPosition={slot.position ?? "center"}
        loading={lazy ? "lazy" : "eager"}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", background: BEIGE }}
      />
      {slot.credit && (
        <span style={{ position: "absolute", right: 0, top: 0, fontSize: 8.5, lineHeight: 1.4, color: "#FFFFFF", background: "rgba(0,0,0,0.45)", padding: "1px 5px" }}>
          {slot.credit}
        </span>
      )}
    </div>
  );
}

function Notes({ items, color = SOFT, marginTop = 14 }: { items: string[]; color?: string; marginTop?: number }) {
  return (
    <div style={{ marginTop }}>
      {items.map((n) => (
        <p key={n} style={{ margin: "3px 0 0", fontSize: 11, lineHeight: 1.7, color }}>
          {n}
        </p>
      ))}
    </div>
  );
}

/**
 * 体験料金と特典の要約（FV・理由の後・最終CTAで使う）。左右いっぱいの1枚の面。
 * 期間中しか呼ばない。`withBenefits` で3大特典の行を足す。
 */
function OfferPanel({ withBenefits = false, bg = BEIGE }: { withBenefits?: boolean; bg?: string }) {
  const t = c.campaign.trial;
  const p = c.campaign.present;
  return (
    <div style={{ margin: `0 -${PAD}px`, background: bg, borderTop: `2px solid ${BROWN}`, borderBottom: `1px solid ${LINE}`, padding: `18px ${PAD}px 16px`, textAlign: "center" }}>
      <p style={{ margin: 0, fontWeight: 700, fontSize: 14.5, color: INK }}>
        {c.campaign.periodLabel ? `${c.campaign.periodLabel} ` : ""}
        {t.minutes}
        {t.name}
      </p>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 8, marginTop: 2, whiteSpace: "nowrap" }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: SOFT }}>
          通常<Strike>{t.regular}円</Strike>
        </span>
        <span style={{ fontSize: 14, fontWeight: 700, color: TERRA_TEXT }}>→</span>
        <span style={{ fontFamily: MINCHO, fontWeight: 800, fontSize: 62, lineHeight: 1.05, color: TERRA_TEXT }}>
          {t.price}
          <span style={{ fontSize: 22 }}>円</span>
        </span>
        <span style={{ fontSize: 11, color: SOFT }}>{t.taxNote}</span>
      </div>
      {withBenefits && (
        <div style={{ borderTop: `1px solid ${LINE}`, marginTop: 12, paddingTop: 11 }}>
          <p style={{ margin: 0, fontWeight: 700, fontSize: 13.5, color: INK }}>
            体験当日のご入会で
            <span style={{ fontFamily: MINCHO, fontWeight: 800, fontSize: 18, color: TERRA_TEXT, marginLeft: 4 }}>{c.campaign.benefitsTitle}</span>
          </p>
          <p style={{ margin: "3px 0 0", fontSize: 12.5, color: SOFT }}>{c.campaign.benefits.map((b) => b.title).join("・")} 0円</p>
        </div>
      )}
      <div style={{ borderTop: `1px solid ${LINE}`, marginTop: 12, paddingTop: 12 }}>
        <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: INK }}>{withBenefits ? "さらに" : "さらに、体験当日のご入会で"}</p>
        <p style={{ margin: "4px 0 0", fontFamily: MINCHO, fontWeight: 800, fontSize: 20, lineHeight: 1.45, color: INK }}>
          骨盤骨格の分析・
          <br />
          ボキボキしない骨盤矯正
          <br />
          <span style={{ fontSize: 16, whiteSpace: "nowrap" }}>{p.minutes}</span>
          <span style={{ fontSize: 16, color: TERRA_TEXT }}>をプレゼント！</span>
        </p>
        <p style={{ margin: "6px 0 0", fontSize: 11, fontWeight: 700, color: SOFT }}>{p.place}</p>
      </div>
    </div>
  );
}

function AfterCampaignBlock({ dark = false }: { dark?: boolean }) {
  return (
    <div style={{ textAlign: "center", color: dark ? "#FFFFFF" : INK }}>
      <p style={{ margin: 0, fontFamily: MINCHO, fontWeight: 800, fontSize: 22 }}>{c.afterCampaign.title}</p>
      <p style={{ margin: "8px 0 0", fontSize: 13.5 }}>{c.afterCampaign.lead}</p>
    </div>
  );
}

const sec = (bg: string, pad = `52px ${PAD}px 52px`): CSSProperties => ({ background: bg, padding: pad });

/* ── ページ ─────────────────────────────────────────────── */

export default function Page() {
  const active = isCampaignActive();
  const faqItems = c.faq.items.filter((f) => active || !f.campaignOnly);
  const camp = c.campaign;

  return (
    <LPShell clientSlug={c.slug} fallback={{ name: c.meta.title, status: c.status }}>
      <link rel="stylesheet" href={FONT_CSS} precedence="default" />
      <ReserveTracker reserveUrl={c.reserve.url} />
      <div style={{ fontFamily: SANS, lineBreak: "strict", background: PAGE_BG, minHeight: "100vh", color: INK }}>
        <LPCanvas style={{ background: IVORY }}>
          {/* ── ヘッダー ── */}
          <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px", background: "#FFFFFF", borderBottom: `1px solid ${LINE}` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/clients/michelle-pilates-shijonawate/logo.webp" alt="Michelle PILATES" style={{ height: 30, width: "auto", display: "block" }} />
            <div style={{ textAlign: "right", fontSize: 11, lineHeight: 1.45 }}>
              <div style={{ color: SOFT }}>{c.header.area}</div>
              <div style={{ fontWeight: 700, color: GREEN_TEXT }}>{c.header.access}</div>
            </div>
          </header>

          {/* ── オファー帯 ── */}
          <div style={{ background: BROWN, textAlign: "center", padding: "10px 12px 11px" }}>
            {active ? (
              <>
                <p style={{ margin: 0, fontWeight: 700, fontSize: 13.5, color: LIGHT, letterSpacing: "0.03em" }}>
                  {camp.trial.minutes}
                  {camp.trial.name} 通常{camp.trial.regular}円 → {camp.trial.price}円{camp.trial.taxNote}
                </p>
                <p style={{ margin: "3px 0 0", fontSize: 11, color: "rgba(255,255,255,0.9)" }}>体験当日のご入会で3大特典＋
                  <br />
                  骨盤骨格の分析・矯正{camp.present.minutes}プレゼント
                </p>
              </>
            ) : (
              <p style={{ margin: 0, fontWeight: 700, fontSize: 13.5, color: LIGHT }}>{c.afterCampaign.title}</p>
            )}
          </div>

          {/* ── ① FV ── */}
          <section style={{ background: IVORY }}>
            <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 3, height: 270, background: IVORY }}>
              {c.fv.photos.map((ph) => (
                <div key={ph.label} style={{ position: "relative" }}>
                  <Photo slot={ph.img} lazy={false} style={{ position: "absolute", inset: 0 }} />
                  <span style={{ position: "absolute", left: 0, bottom: 0, background: BROWN, color: "#FFFFFF", fontWeight: 700, fontSize: 13, padding: "5px 10px" }}>{ph.label}</span>
                </div>
              ))}
              <span
                aria-hidden
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%", // MVの中心（2026-12-18 顧客指示）
                  transform: "translate(-50%, -50%)",
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  background: IVORY,
                  color: GREEN_TEXT,
                  fontFamily: MINCHO,
                  fontWeight: 800,
                  fontSize: 24,
                  lineHeight: "38px",
                  textAlign: "center",
                }}
              >
                ×
              </span>
            </div>

            <div style={{ padding: `20px ${PAD}px 30px` }}>
              <p style={{ margin: 0, fontSize: 12.5, fontWeight: 700, color: SOFT }}>{c.fv.area}</p>
              <p style={{ margin: "8px 0 0", display: "inline-block", border: `2px solid ${GREEN}`, padding: "3px 10px", fontFamily: MINCHO, fontWeight: 800, fontSize: 15, color: GREEN_TEXT }}>
                {c.fv.supervised}
              </p>
              {/* 「整体×マシンピラティス」を1行で（2026-12-18 顧客指示）。写真の並び（左=整体／右=マシンピラティス）と同じ順。 */}
              <h1 style={{ margin: "14px 0 0", display: "flex", alignItems: "baseline", whiteSpace: "nowrap", fontFamily: MINCHO, fontWeight: 800, color: INK, lineHeight: 1.2, letterSpacing: 0 }}>
                <span style={{ fontSize: 42, color: GREEN_TEXT }}>{c.fv.catchBottom}</span>
                <span style={{ fontSize: 24, margin: "0 4px" }}>×</span>
                <span style={{ fontSize: 28.5 }}>{c.fv.catchTop}</span>
              </h1>
              <p style={{ margin: "16px 0 0", fontFamily: MINCHO, fontWeight: 700, fontSize: 18, lineHeight: 1.65, color: INK }}>{nl(c.fv.sub)}</p>
              <p style={{ margin: "8px 0 0", fontSize: 13.5, lineHeight: 1.8, color: SOFT }}>{nl(c.fv.lead)}</p>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", margin: "18px 0 24px", borderTop: `1px solid ${LINE}`, borderBottom: `1px solid ${LINE}` }}>
                {c.fv.features.map((f, i) => (
                  <p key={f} style={{ margin: 0, padding: "11px 2px", textAlign: "center", fontWeight: 700, fontSize: 13, lineHeight: 1.45, borderLeft: i === 0 ? "none" : `1px solid ${LINE}` }}>
                    {nl(f)}
                  </p>
                ))}
              </div>

              {active ? <OfferPanel /> : <AfterCampaignBlock />}
              <ReserveCta position="fv" active={active} marginTop={20} />
            </div>
          </section>

          {/* ── 信頼の数字帯（isMの「運営実績」の位置） ── */}
          <section style={{ background: BROWN, padding: `28px ${PAD}px 22px` }}>
            <p style={{ margin: 0, textAlign: "center", fontFamily: MINCHO, fontWeight: 700, fontSize: 15.5, letterSpacing: "0.05em", color: "#FFFFFF" }}>{c.trust.heading}</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", marginTop: 16 }}>
              {c.trust.items.map((it, i) => (
                <div key={it.pre} style={{ textAlign: "center", borderLeft: i === 0 ? "none" : "1px solid rgba(255,255,255,0.18)", padding: "2px 2px" }}>
                  <div style={{ fontSize: 10.5, color: "rgba(255,255,255,0.82)", whiteSpace: "nowrap" }}>{it.pre}</div>
                  <div style={{ marginTop: 2, whiteSpace: "nowrap" }}>
                    <span style={{ fontFamily: MINCHO, fontWeight: 800, fontSize: 40, lineHeight: 1.1, color: LIGHT }}>{it.num}</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#FFFFFF", marginLeft: 2 }}>{it.unit}</span>
                  </div>
                </div>
              ))}
            </div>
            <p style={{ margin: "14px 0 0", fontSize: 10, lineHeight: 1.6, color: "rgba(255,255,255,0.65)" }}>{c.trust.note}</p>
          </section>

          {/* ── ③ お悩み ── */}
          <section style={sec(IVORY)}>
            <H2>{nl(c.worry.heading)}</H2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginTop: 24 }}>
              {c.worry.items.map((w) => (
                <div key={w.label} style={{ background: BEIGE, padding: "12px 6px 13px", textAlign: "center" }}>
                  <div style={{ display: "flex", justifyContent: "center" }}>
                    <WorryIllust name={w.illust} size={112} line={INK} accent={TERRA} guide="#B9CFC7" />
                  </div>
                  <p style={{ margin: "4px 0 0", fontWeight: 700, fontSize: 14.5, color: INK }}>{w.label}</p>
                </div>
              ))}
            </div>
            <p style={{ margin: "30px 0 0", textAlign: "center", fontFamily: MINCHO, fontWeight: 800, fontSize: 21, lineHeight: 1.7, color: INK }}>{nl(c.worry.closing)}</p>
          </section>

          {/* ── 体験レッスン ── */}
          <section style={sec(BEIGE)}>
            <h2 style={{ margin: 0, textAlign: "center", fontFamily: MINCHO, fontWeight: 700, color: INK, lineHeight: 1.4 }}>
              <span style={{ display: "block", fontSize: 21 }}>
                {camp.trial.minutes}
                {camp.trial.name}が
              </span>
              {active ? (
                <span style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 8, marginTop: 4, whiteSpace: "nowrap" }}>
                  <span style={{ fontFamily: SANS, fontSize: 14, fontWeight: 700, color: SOFT }}>
                    通常<Strike>{camp.trial.regular}円</Strike>
                  </span>
                  <span style={{ fontFamily: SANS, fontSize: 14, color: TERRA_TEXT }}>→</span>
                  <span style={{ fontWeight: 800, fontSize: 48, color: TERRA_TEXT }}>
                    {camp.trial.price}
                    <span style={{ fontSize: 22 }}>円</span>
                  </span>
                  <span style={{ fontFamily: SANS, fontSize: 11, fontWeight: 500, color: SOFT }}>{camp.trial.taxNote}</span>
                </span>
              ) : (
                <span style={{ display: "block", fontSize: 21 }}>受付中です</span>
              )}
            </h2>
            <p style={{ margin: "14px 0 0", textAlign: "center", fontSize: 13, lineHeight: 1.9, color: SOFT }}>{nl(c.trialLesson.lead)}</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 3, margin: `22px -${PAD}px 0` }}>
              {c.trialLesson.photos.map((ph) => (
                <Photo key={ph.placeholder} slot={ph} style={{ width: "100%", height: 140 }} />
              ))}
            </div>
            <ol style={{ listStyle: "none", margin: "8px 0 0", padding: 0 }}>
              {c.trialLesson.items.map((it, i) => (
                <li key={it.title} style={{ display: "flex", gap: 14, padding: "15px 0", borderBottom: `1px solid ${LINE}` }}>
                  <span style={{ flex: "none", width: 30, fontFamily: MINCHO, fontWeight: 800, fontSize: 24, lineHeight: 1.1, color: GREEN_TEXT }}>{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 700 }}>{it.title}</h3>
                    <p style={{ margin: "4px 0 0", fontSize: 12.5, lineHeight: 1.75, color: SOFT }}>{it.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Notes items={c.trialLesson.notes} />
            <ReserveCta position="trial" active={active} />
          </section>

          {/* ── ② 当日入会特典 ── */}
          {active && (
            <section id="campaign" style={{ background: IVORY, paddingBottom: 52 }}>
              <div style={{ background: BROWN, textAlign: "center", padding: "14px 0" }}>
                <p style={{ margin: 0, fontFamily: MINCHO, fontWeight: 700, fontSize: 16, letterSpacing: "0.12em", color: "#FFFFFF" }}>{camp.joinLabel}</p>
              </div>
              <div style={{ padding: `26px ${PAD}px 0` }}>
                <H2 size={32}>{camp.benefitsTitle}</H2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", marginTop: 16, borderTop: `2px solid ${BROWN}`, borderBottom: `1px solid ${LINE}` }}>
                  {camp.benefits.map((b, i) => (
                    <div key={b.title} style={{ textAlign: "center", padding: "12px 2px 10px", borderLeft: i === 0 ? "none" : `1px solid ${LINE}` }}>
                      <div style={{ fontSize: 10.5, fontWeight: 700, color: SOFT }}>特典{i + 1}</div>
                      <div style={{ fontSize: 14.5, fontWeight: 700, marginTop: 1 }}>{b.title}</div>
                      <div style={{ minHeight: 17, fontSize: 11.5 }}>{b.regular && <Strike>{b.regular}</Strike>}</div>
                      <div style={{ fontFamily: MINCHO, fontWeight: 800, fontSize: 46, lineHeight: 1.05, color: TERRA_TEXT }}>
                        {b.now}
                        <span style={{ fontSize: 18 }}>円</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* さらにプレゼント（3大特典とは別枠で大きく） */}
              <div style={{ marginTop: 30, background: BEIGE }}>
                <p style={{ margin: 0, background: TERRA, color: "#FFFFFF", textAlign: "center", fontWeight: 900, fontSize: 17, letterSpacing: "0.06em", padding: "9px 0" }}>{camp.present.kicker}</p>
                <Photo slot={camp.present.img} style={{ width: "100%", height: 220 }} />
                <div style={{ padding: `20px ${PAD}px 22px`, textAlign: "center" }}>
                  <p style={{ margin: 0, fontFamily: MINCHO, fontWeight: 800, fontSize: 29, lineHeight: 1.4, color: INK }}>{nl(camp.present.title)}</p>
                  <p style={{ margin: "2px 0 0", fontFamily: MINCHO, fontWeight: 800, fontSize: 18, color: INK }}>{camp.present.minutes}</p>
                  <p style={{ margin: "4px 0 0", fontFamily: MINCHO, fontWeight: 800, fontSize: 19, color: TERRA_TEXT }}>{camp.present.suffix}</p>
                  <p style={{ margin: "14px 0 0", fontSize: 13, fontWeight: 700, color: INK }}>{camp.present.place}</p>
                  <p style={{ margin: "12px 0 0", paddingTop: 12, borderTop: `1px solid ${LINE}`, fontSize: 13, lineHeight: 1.8, color: SOFT }}>{nl(camp.present.unique)}</p>
                </div>
              </div>

              <div style={{ padding: `0 ${PAD}px` }}>
                <Notes items={camp.notes} />
                <ReserveCta position="campaign" active={active} />
              </div>
            </section>
          )}

          {/* ── ④ マシンピラティス × 整体 ── */}
          <section style={sec(BEIGE, `52px ${PAD}px 0`)}>
            <H2 size={26}>{nl(c.concept.heading)}</H2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 24 }}>
              {c.concept.sides.map((s, i) => (
                <div key={s.name}>
                  <div style={{ position: "relative" }}>
                    <Photo slot={s.img} style={{ width: "100%", height: 190 }} />
                  </div>
                  <p style={{ margin: "12px 0 0", fontSize: 12.5, fontWeight: 700, color: SOFT }}>{s.name}で</p>
                  <p style={{ margin: "2px 0 0", fontFamily: MINCHO, fontWeight: 800, fontSize: 20, color: i === 0 ? GREEN_TEXT : TERRA_TEXT }}>{s.role}</p>
                  <p style={{ margin: "6px 0 0", fontSize: 12.5, lineHeight: 1.75, color: SOFT }}>{s.text}</p>
                </div>
              ))}
            </div>
            {/* 図解：整える＋支える → まとめ */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: 8, marginTop: 22, textAlign: "center" }}>
              <div style={{ border: `2px solid ${GREEN}`, background: IVORY, padding: "9px 0", fontFamily: MINCHO, fontWeight: 800, fontSize: 17, color: GREEN_TEXT }}>整える</div>
              <div style={{ fontFamily: MINCHO, fontWeight: 800, fontSize: 22, color: SOFT }}>＋</div>
              <div style={{ border: `2px solid ${TERRA_TEXT}`, background: IVORY, padding: "9px 0", fontFamily: MINCHO, fontWeight: 800, fontSize: 17, color: TERRA_TEXT }}>支える</div>
            </div>
            <div aria-hidden style={{ width: 0, height: 0, margin: "12px auto 0", borderLeft: "10px solid transparent", borderRight: "10px solid transparent", borderTop: `10px solid ${BROWN}` }} />
            <div style={{ margin: `12px -${PAD}px 0`, background: BROWN, padding: `26px ${PAD}px 28px` }}>
              <p style={{ margin: 0, textAlign: "center", fontFamily: MINCHO, fontWeight: 700, fontSize: 17.5, lineHeight: 1.95, color: "#FFFFFF" }}>{nl(c.concept.summary)}</p>
            </div>
          </section>

          {/* ── ⑧ 監修者（2026-12-18 顧客指示で非表示。config の supervisor を戻せば再表示） ── */}
          {c.supervisor && (
          <section style={sec(IVORY)}>
            <H2>{nl(c.supervisor.heading)}</H2>
            <div style={{ display: "flex", gap: 16, alignItems: "flex-end", marginTop: 24, borderBottom: `1px solid ${LINE}`, paddingBottom: 18 }}>
              <Photo slot={c.supervisor.photo} style={{ width: 150, height: 160, flex: "none", background: PALE }} />
              <div>
                <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: SOFT }}>{c.supervisor.role}</p>
                <p style={{ margin: "2px 0 0", fontFamily: MINCHO, fontWeight: 800, fontSize: 25, letterSpacing: "0.06em", color: INK }}>{c.supervisor.name}</p>
                <p style={{ margin: "1px 0 0", fontSize: 10.5, color: SOFT }}>{c.supervisor.kana}</p>
                <p style={{ margin: "12px 0 0", fontSize: 10.5, fontWeight: 700, color: SOFT }}>国家資格</p>
                <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                  {c.supervisor.licenses.map((l) => (
                    <span key={l} style={{ border: `2px solid ${GREEN}`, color: GREEN_TEXT, fontWeight: 700, fontSize: 13.5, padding: "3px 8px" }}>
                      {l}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <p style={{ margin: "16px 0 0", fontSize: 14, lineHeight: 1.9, color: INK }}>{c.supervisor.body}</p>
            <p style={{ margin: "8px 0 0", fontSize: 12.5, lineHeight: 1.8, color: SOFT }}>{c.supervisor.staffNote}</p>
          </section>
          )}

          {/* ── ⑤ 他のスタジオとの違い ── */}
          <section style={sec(BROWN)}>
            <H2 size={21} color="#FFFFFF">
              {nl(c.difference.heading)}
            </H2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr auto 1fr", alignItems: "center", marginTop: 26, textAlign: "center" }}>
              {c.difference.steps.map((s, i) => (
                <span key={s.num} style={{ display: "contents" }}>
                  {i > 0 && <span style={{ color: LIGHT, fontSize: 14, padding: "0 4px" }}>→</span>}
                  <span style={{ border: "1px solid rgba(255,255,255,0.55)", padding: "12px 0 10px" }}>
                    <span style={{ display: "block", fontSize: 10.5, color: "rgba(255,255,255,0.7)" }}>{s.num}</span>
                    <span style={{ display: "block", fontFamily: MINCHO, fontWeight: 800, fontSize: 23, color: LIGHT, whiteSpace: "nowrap" }}>{s.word}</span>
                  </span>
                </span>
              ))}
            </div>
            <ol style={{ listStyle: "none", margin: "22px 0 0", padding: 0 }}>
              {c.difference.steps.map((s) => (
                <li key={s.num} style={{ display: "flex", gap: 14, padding: "15px 0", borderTop: "1px solid rgba(255,255,255,0.16)" }}>
                  <span style={{ flex: "none", width: 30, fontFamily: MINCHO, fontWeight: 800, fontSize: 22, lineHeight: 1.15, color: LIGHT }}>{s.num}</span>
                  <div>
                    <h3 style={{ margin: 0, fontFamily: MINCHO, fontWeight: 800, fontSize: 18, color: "#FFFFFF" }}>{s.title}</h3>
                    <p style={{ margin: "5px 0 0", fontSize: 13, lineHeight: 1.8, color: "rgba(255,255,255,0.86)" }}>{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* ── 通いやすさ（isMの「手ぶら」の位置） ── */}
          <section style={sec(BEIGE)}>
            <div style={{ display: "flex", gap: 16 }}>
              <Photo slot={c.location.photo} style={{ width: 140, height: 220, flex: "none" }} />
              <div style={{ alignSelf: "center" }}>
<h2 style={{ margin: 0, fontFamily: MINCHO, fontWeight: 800, color: INK, lineHeight: 1.3 }}>
                  <span style={{ display: "block", fontSize: 19, whiteSpace: "nowrap" }}>{c.location.heading}</span>
                  <span style={{ display: "block", fontSize: 44, marginTop: 4, whiteSpace: "nowrap" }}>
                    徒歩<span style={{ color: GREEN_TEXT }}>4</span>分
                  </span>
                </h2>
                <p style={{ margin: "12px 0 0", fontSize: 13, lineHeight: 1.85, color: INK }}>{nl(c.location.lead)}</p>
              </div>
            </div>
            <ol style={{ listStyle: "none", margin: "22px 0 0", padding: 0, borderTop: `1px solid ${LINE}` }}>
              {c.location.route.map((r, i) => (
                <li key={r} style={{ display: "flex", gap: 12, padding: "11px 0", borderBottom: `1px solid ${LINE}`, fontSize: 13.5, lineHeight: 1.6 }}>
                  <span style={{ flex: "none", width: 20, fontFamily: MINCHO, fontWeight: 800, fontSize: 17, lineHeight: 1.3, color: GREEN_TEXT }}>{i + 1}</span>
                  {r}
                </li>
              ))}
            </ol>
            <p style={{ margin: "12px 0 0", fontSize: 12.5, color: SOFT }}>{c.location.routeNote}</p>
          </section>

          {/* ── ⑥ 選ばれる5つの理由 ── */}
          <section style={sec(IVORY)}>
            <H2 size={23}>{nl(c.reasons.heading)}</H2>
            {c.reasons.items.map((item, i) => (
              <div key={item.num} style={{ marginTop: i === 0 ? 26 : 38 }}>
                <Photo slot={item.img} style={{ margin: `0 -${PAD}px`, height: item.tall ? 250 : 210 }} />
                <div style={{ display: "flex", gap: 14, marginTop: 14 }}>
                  <span style={{ flex: "none", fontFamily: MINCHO, fontWeight: 800, fontSize: 38, lineHeight: 1, color: GREEN_TEXT }}>{item.num}</span>
                  <div>
                    <h3 style={{ margin: 0, fontFamily: MINCHO, fontWeight: 800, fontSize: 20, lineHeight: 1.45, color: INK }}>{nl(item.title)}</h3>
                    <p style={{ margin: "7px 0 0", fontSize: 13, lineHeight: 1.85, color: SOFT }}>{item.text}</p>
                  </div>
                </div>
              </div>
            ))}
            <div style={{ marginTop: 40 }}>{active ? <OfferPanel withBenefits /> : <AfterCampaignBlock />}</div>
            <ReserveCta position="after-reasons" active={active} marginTop={20} />
          </section>

          {/* ── ⑦ お客様の声 ── */}
          <section style={sec(BEIGE)}>
            <H2>{c.voices.heading}</H2>
            <div style={{ marginTop: 24 }}>
              {c.voices.beforeAfter.map((v) => (
                <div key={v.count} style={{ display: "flex", gap: 12, padding: "14px 0", borderTop: `1px solid ${LINE}` }}>
                  <div style={{ position: "relative", width: 180, height: 156, flex: "none" }}>
                    <Photo slot={v.img} style={{ position: "absolute", inset: 0 }} />
                    <span style={{ position: "absolute", left: 0, bottom: 0, background: "rgba(75,58,45,0.85)", color: "#FFFFFF", fontSize: 10.5, fontWeight: 700, padding: "2px 6px" }}>始める前</span>
                    <span style={{ position: "absolute", right: 0, bottom: 0, background: TERRA, color: "#FFFFFF", fontSize: 10.5, fontWeight: 700, padding: "2px 6px" }}>{v.count}</span>
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: 11.5, fontWeight: 700, color: TERRA_TEXT }}>ピラティス{v.count}</p>
                    <p style={{ margin: "3px 0 0", fontFamily: MINCHO, fontWeight: 800, fontSize: 15, lineHeight: 1.45 }}>{v.title}</p>
                    <p style={{ margin: "6px 0 0", fontSize: 11.5, lineHeight: 1.7, color: SOFT }}>{v.text}</p>
                  </div>
                </div>
              ))}
              <p style={{ margin: 0, paddingTop: 10, borderTop: `1px solid ${LINE}`, fontSize: 10.5, lineHeight: 1.7, color: SOFT }}>{c.voices.baNote}</p>
            </div>

            <p style={{ margin: "32px 0 0", fontFamily: MINCHO, fontWeight: 800, fontSize: 18, textAlign: "center" }}>{c.voices.reviewsHeading}</p>
            <p style={{ margin: "4px 0 0", fontSize: 11, color: SOFT, textAlign: "center" }}>{c.voices.source}</p>
            <div style={{ marginTop: 12 }}>
              {c.voices.reviews.map((v) => (
                <div key={v.name} style={{ background: IVORY, padding: "13px 15px", marginTop: 6 }}>
                  <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.85 }}>{v.text}</p>
                  <p style={{ margin: "5px 0 0", fontSize: 11.5, color: SOFT }}>
                    <span style={{ color: STAR, marginRight: 6, letterSpacing: "0.05em" }}>★★★★★</span>
                    {v.name}
                  </p>
                </div>
              ))}
            </div>
            <Notes items={[c.voices.note]} marginTop={10} />
          </section>

          {/* ── ⑨ 体験レッスンの流れ ── */}
          <section style={sec(IVORY)}>
            <H2>{c.flow.heading}</H2>
            <ol style={{ listStyle: "none", margin: "24px 0 0", padding: 0 }}>
              {c.flow.steps.map((step, i) => (
                <li key={step.num} style={{ display: "flex", gap: 14 }}>
                  <div style={{ position: "relative", flex: "none" }}>
                    <Photo slot={step.img} style={{ width: 120, height: 90 }} />
                    <span style={{ position: "absolute", left: 0, top: 0, background: BROWN, color: "#FFFFFF", fontFamily: MINCHO, fontWeight: 800, fontSize: 13, padding: "2px 7px" }}>{step.num}</span>
                  </div>
                  <div style={{ paddingBottom: i < c.flow.steps.length - 1 ? 18 : 0 }}>
                    <h3 style={{ margin: "4px 0 0", fontSize: 15.5, fontWeight: 700 }}>{step.title}</h3>
                    <p style={{ margin: "5px 0 0", fontSize: 12.5, lineHeight: 1.75, color: SOFT }}>{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p style={{ margin: "20px 0 0", fontWeight: 700, fontSize: 15 }}>{c.flow.note}</p>
            <div style={{ marginTop: 12, background: BEIGE, padding: "13px 14px", fontSize: 12.5, lineHeight: 1.8 }}>
              <p style={{ margin: 0, fontWeight: 700, color: TERRA_TEXT }}>体験レッスンと入会特典は別です</p>
              <p style={{ margin: "4px 0 0", color: INK }}>{c.flow.distinction}</p>
            </div>
            <ReserveCta position="after-flow" active={active} />
          </section>

          {/* ── ⑩ 料金プラン ── */}
          <section style={sec(BEIGE)}>
            <H2>{c.price.heading}</H2>
            <table style={{ width: "100%", marginTop: 22, borderCollapse: "collapse", fontSize: 14, background: "#FFFFFF" }}>
              <tbody>
                {c.price.initial.filter((p) => active || !p.campaignOnly).map((p) => (
                  <tr key={p.name}>
                    <th style={{ textAlign: "left", width: 76, padding: "11px 10px", borderBottom: `1px solid ${LINE}`, fontWeight: 700 }}>{p.name}</th>
                    <td style={{ padding: "11px 10px", borderBottom: `1px solid ${LINE}` }}>
                      {p.regular && (active ? <Strike>{p.regular}</Strike> : p.regular)}
                      {active && <span style={{ marginLeft: p.regular ? 8 : 0, fontWeight: 900, color: TERRA_TEXT }}>{p.campaign}</span>}
                      {p.note && <span style={{ display: "block", fontSize: 11, color: SOFT }}>{p.note}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p style={{ margin: "24px 0 8px", fontWeight: 700, fontSize: 15.5 }}>{c.price.plansTitle}</p>
            <table style={{ width: "100%", borderCollapse: "collapse", background: "#FFFFFF" }}>
              <tbody>
                {c.price.plans.map((p) => (
                  <tr key={p.name} style={{ background: p.badge ? TERRA_PALE : "transparent" }}>
                    <th style={{ textAlign: "left", width: 70, padding: "12px 10px", borderBottom: `1px solid ${LINE}`, fontWeight: 700, fontSize: 15.5 }}>{p.name}</th>
                    <td style={{ padding: "12px 4px", borderBottom: `1px solid ${LINE}`, fontSize: 11.5, lineHeight: 1.45, color: SOFT }}>
                      {p.badge && <strong style={{ display: "block", color: TERRA_TEXT }}>{p.badge}</strong>}
                      {p.desc}
                    </td>
                    <td style={{ padding: "12px 10px", borderBottom: `1px solid ${LINE}`, textAlign: "right", whiteSpace: "nowrap" }}>
                      <span style={{ fontWeight: 900, fontSize: 19 }}>{p.price}</span>
                      <span style={{ fontSize: 11 }}>円/月</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Notes items={c.price.notes} marginTop={8} />
            <ReserveCta position="price" active={active} />
          </section>

          {/* ── FAQ ── */}
          <section style={sec(IVORY)}>
            <H2>{c.faq.heading}</H2>
            <div style={{ marginTop: 22 }}>
              <FaqList items={faqItems} accent={GREEN_TEXT} accentSoft={LINE} ink={INK} inkSoft={SOFT} answer={TERRA_TEXT} />
            </div>
          </section>

          {/* ── 店舗のご案内 ── */}
          <section id="studio" style={sec(BEIGE)}>
            <H2>{c.store.heading}</H2>
            <p style={{ margin: "22px 0 0", fontFamily: MINCHO, fontWeight: 800, fontSize: 19 }}>{c.store.name}</p>
            <table style={{ width: "100%", marginTop: 10, borderCollapse: "collapse", borderTop: `1px solid ${LINE}`, fontSize: 13.5 }}>
              <tbody>
                {[
                  { k: "住所", v: <>{c.store.zip}<br />{c.store.address}</> },
                  { k: "アクセス", v: <strong style={{ fontSize: 15, color: GREEN_TEXT }}>{c.store.access}</strong> },
                  { k: "営業時間", v: <>{c.store.hours.map((h) => <span key={h} style={{ display: "block" }}>{h}</span>)}</> },
                  { k: "定休日", v: c.store.closed },
                  { k: "お支払い", v: c.store.payment },
                ].map((row) => (
                  <tr key={row.k}>
                    <th style={{ textAlign: "left", width: 76, padding: "11px 4px", borderBottom: `1px solid ${LINE}`, fontWeight: 700, verticalAlign: "top" }}>{row.k}</th>
                    <td style={{ padding: "11px 4px", borderBottom: `1px solid ${LINE}`, lineHeight: 1.65 }}>{row.v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <iframe src={c.store.mapEmbedSrc} title={`${c.store.name}の地図`} loading="lazy" style={{ width: "100%", height: 220, border: 0, display: "block", marginTop: 14 }} />
            <a href={c.store.mapUrl} target="_blank" rel="noopener noreferrer" style={{ display: "block", marginTop: 8, fontSize: 13, fontWeight: 700, color: GREEN_TEXT }}>
              Googleマップで開く →
            </a>
            <ReserveCta position="studio" active={active} />
          </section>

          {/* ── ⑪ 最終CTA ── */}
          <section id="reserve" style={{ background: IVORY, paddingBottom: 52 }}>
            <Photo slot={c.closing.photo} style={{ width: "100%", height: 250 }} />
            <div style={{ padding: `28px ${PAD}px 0` }}>
              <H2 size={23}>{nl(c.closing.heading)}</H2>
              <p style={{ margin: "12px 0 0", textAlign: "center", fontSize: 14, lineHeight: 1.75, fontWeight: 700, color: GREEN_TEXT }}>{nl(c.closing.lead)}</p>
              <div style={{ marginTop: 22 }}>{active ? <OfferPanel withBenefits /> : <AfterCampaignBlock />}</div>
              <ReserveCta position="closing" active={active} marginTop={20} />
            </div>
          </section>

          <footer style={{ background: BROWN, padding: "24px 18px 26px", textAlign: "center" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/clients/michelle-pilates-shijonawate/logo-white.webp" alt="Michelle PILATES" style={{ height: 30, width: "auto", display: "block", margin: "0 auto" }} />
            <p style={{ margin: "10px 0 0", fontSize: 11, color: "rgba(255,255,255,0.78)" }}>
              {c.store.zip} {c.store.address}｜{c.store.access}
            </p>
            <p style={{ margin: "6px 0 0", fontSize: 10, color: "rgba(255,255,255,0.6)" }}>© Michelle PILATES</p>
          </footer>
        </LPCanvas>
      </div>

      {/* ── 追従CTA ── */}
      <StickyFooterCTA
        href={c.reserve.url}
        anchor="#reserve"
        buttonText={active ? c.sticky.buttonText : c.afterCampaign.ctaLabel}
        showAfter={c.sticky.showAfter}
        buttonGradient={TERRA}
        shadowColor="rgba(0,0,0,0)"
        borderColor={LINE}
        offers={[
          <span key="note" style={{ fontWeight: 900, fontSize: 14, color: INK }}>
            {active ? c.sticky.note : c.afterCampaign.stickyNote}
            {active && <span style={{ fontSize: 11.5, color: TERRA_TEXT, marginLeft: 6 }}>当日入会でボキボキしない骨盤矯正プレゼント</span>}
          </span>,
        ]}
      />
    </LPShell>
  );
}
