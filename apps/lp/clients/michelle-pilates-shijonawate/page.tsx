import type { CSSProperties, ReactNode } from "react";
import LPShell from "@/components/LPShell";
import LPCanvas from "@/components/LPCanvas";
import StickyFooterCTA from "@/components/StickyFooterCTA";
import ImageSlot from "@/components/ImageSlot";
import FaqList from "./FaqList";
import ReserveTracker from "./ReserveTracker";
import config, { type Slot } from "./config";

/**
 * Michelle PILATES 四條畷 — Meta広告用LP（整体 × マシンピラティス）。
 *
 * 構成は swan-pilates-gamagori を踏襲し、指示書の14セクションに合わせている:
 *   ① FV → ② キャンペーン → ③ お悩み → ④ 整体×マシンピラティス → ⑤ 目指せる身体 →
 *   ⑥ 選ばれる5つの理由（＋特典・CTA再掲）→ ⑦ 姿勢分析 → ⑧ 監修者 → ⑨ お客様の声 →
 *   ⑩ 体験の流れ（＋特典・CTA）→ ⑪ 料金 → ⑫ 店舗 → ⑬ FAQ → ⑭ 最終CTA → 追従CTA。
 *
 * デザインの基準（「AIっぽさ」を出さないための決めごと。崩さないこと）:
 *   - 公式HPの見た目に合わせる。太いゴシック1書体、フラットな緑の帯、白地。
 *   - グラデーション・影・英字の小見出し・見出し下の飾り線・ピル型バッジは使わない。
 *   - 角丸は 4px まで。囲みは 1px の罫線か、地色の切り替えだけ。
 *   - アイコンは使わない（✓ などの文字で足りるところは文字で）。
 *   - 指示書と公式HPに無い「いい感じの一文」を足さない。
 *
 * 守っているルール:
 *   1. 幅390pxの1枚のキャンバス（`<LPCanvas>`）。`vw` / `vh` は使わない（CLAUDE.md §16-17）。
 *   2. 予約URLは `config.reserve.url` の1か所だけを参照。各ボタンに `data-cta` を付け、
 *      `ReserveTracker` が dataLayer / fbq にクリック位置を送る。計測タグ本体は LPShell が注入。
 *   3. キャンペーンは `config.campaign` の1か所で全箇所に反映。`endsAt` を過ぎると
 *      全箇所から消え、`config.afterCampaign` の文言に差し替わる。
 *   4. 骨盤骨格矯正は「隣接のはなまる鍼灸整骨院で提供」を特典の出る箇所すべてに併記する。
 *   5. 連携院サイトの写真には出典を添える。
 *   ※ 指示書の⑧監修者・インストラクター紹介は、顧客指示で削除（2026-12-01）。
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

/* ── 配色（公式HP michelle-pilates.com の実測値） ─────────────── */
const green = "#0F8B66"; // 帯・太い面だけ（白地 4.3:1）
const greenText = "#0A6B4F"; // 文字用（白地 6.6:1）
const mint = "#E7F3EF"; // 公式HPのFV地色
const raspberry = "#C41E3A"; // 公式HPの予約ボタン
const gold = "#B8935A"; // 特典の帯のみ
const ink = "#222222";
const inkSoft = "#4D4D4D";
const inkMute = "#7A7A7A";
const line = "#D9E2DF";

const SANS = "'Noto Sans JP', sans-serif";
const FONT_CSS = "https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@500;700;900&display=swap";
const R = 4; // 角丸の上限

/* ── 部品 ──────────────────────────────────────────────── */

/** 見出し。左に緑の太線、太いゴシック。公式HPの見出しに合わせる。 */
function H2({ children, white = false, size = 23 }: { children: ReactNode; white?: boolean; size?: number }) {
  return (
    <h2
      style={{
        margin: 0,
        paddingLeft: 12,
        borderLeft: `5px solid ${white ? "#FFFFFF" : green}`,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.45,
        color: white ? "#FFFFFF" : ink,
      }}
    >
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
        background: raspberry,
        color: "#FFFFFF",
        textDecoration: "none",
        fontWeight: 900,
        fontSize: 17,
        borderRadius: R,
        borderBottom: "4px solid #8E1228",
      }}
    >
      {label}
      <span aria-hidden style={{ fontWeight: 700 }}>→</span>
    </a>
  );
}

function ReserveCta({ position, active, dark = false, marginTop = 24 }: { position: string; active: boolean; dark?: boolean; marginTop?: number }) {
  return (
    <div style={{ marginTop }}>
      <ReserveButton position={position} label={active ? c.reserve.label : c.afterCampaign.ctaLabel} />
      <p style={{ margin: "8px 0 0", textAlign: "center", fontSize: 11.5, color: dark ? "rgba(255,255,255,0.9)" : inkMute }}>
        {c.reserve.note}
      </p>
    </div>
  );
}

function Strike({ children, color = inkSoft }: { children: ReactNode; color?: string }) {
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
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      />
      {slot.credit && (
        <span
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            fontSize: 8.5,
            lineHeight: 1.4,
            color: "#FFFFFF",
            background: "rgba(0,0,0,0.45)",
            padding: "1px 5px",
          }}
        >
          {slot.credit}
        </span>
      )}
    </div>
  );
}

/** キャンペーン要約（FV・理由の後・流れの後・最終CTAで使い回す）。期間中しか呼ばない。 */
function CampaignBox() {
  const t = c.campaign.trial;
  return (
    <div style={{ background: "#FFFFFF", border: `2px solid ${green}`, borderRadius: R }}>
      <div style={{ background: green, color: "#FFFFFF", textAlign: "center", fontWeight: 900, fontSize: 15, padding: "7px 0" }}>
        {c.campaign.periodLabel ? `${c.campaign.periodLabel} ` : ""}
        {t.minutes}
        {t.name}
      </div>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 8, padding: "10px 0 4px", whiteSpace: "nowrap" }}>
        <span style={{ fontSize: 13, fontWeight: 700 }}>
          通常<Strike>{t.regular}円</Strike>
        </span>
        <span style={{ fontWeight: 900, fontSize: 13, color: inkSoft }}>→</span>
        <span style={{ fontWeight: 900, fontSize: 52, lineHeight: 1, color: raspberry }}>
          {t.price}
          <span style={{ fontSize: 20 }}>円</span>
        </span>
        <span style={{ fontSize: 11, color: inkSoft }}>{t.taxNote}</span>
      </div>
      <div style={{ borderTop: `1px solid ${line}`, margin: "8px 12px 0", padding: "10px 0 0" }}>
        <p style={{ margin: 0, textAlign: "center", fontWeight: 900, fontSize: 14 }}>{c.campaign.joinLabel}</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", marginTop: 6 }}>
          {c.campaign.benefits.map((b, i) => (
            <div key={b.label} style={{ textAlign: "center", borderLeft: i === 0 ? "none" : `1px solid ${line}` }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: inkSoft }}>{b.title}</div>
              <div style={{ fontWeight: 900, fontSize: 30, lineHeight: 1.15, color: raspberry }}>
                0<span style={{ fontSize: 14 }}>円</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ margin: "10px 12px 12px", background: mint, padding: "10px 10px 8px", textAlign: "center" }}>
        <p style={{ margin: 0, fontWeight: 900, fontSize: 15, lineHeight: 1.5, color: greenText }}>
          さらに 骨盤骨格の分析・骨盤骨格矯正
          <br />
          <span style={{ color: raspberry }}>プレゼント</span>
        </p>
        <p style={{ margin: "4px 0 0", fontSize: 10.5, color: inkSoft }}>{c.campaign.present.note}</p>
      </div>
    </div>
  );
}

function AfterCampaignBlock({ dark = false }: { dark?: boolean }) {
  return (
    <div style={{ textAlign: "center", color: dark ? "#FFFFFF" : ink }}>
      <p style={{ margin: 0, fontWeight: 900, fontSize: 22 }}>{c.afterCampaign.title}</p>
      <p style={{ margin: "8px 0 0", fontSize: 14 }}>{c.afterCampaign.lead}</p>
    </div>
  );
}

const sec = (bg: string, pad = "48px 20px 48px"): CSSProperties => ({ background: bg, padding: pad });

/* ── ページ ─────────────────────────────────────────────── */

export default function Page() {
  const active = isCampaignActive();
  const faqItems = c.faq.items.filter((f) => active || !f.campaignOnly);
  const camp = c.campaign;

  return (
    <LPShell clientSlug={c.slug} fallback={{ name: c.meta.title, status: c.status }}>
      <link rel="stylesheet" href={FONT_CSS} precedence="default" />
      <ReserveTracker reserveUrl={c.reserve.url} />
      <div style={{ fontFamily: SANS, lineBreak: "strict", background: "#E9EFED", minHeight: "100vh", color: ink }}>
        <LPCanvas style={{ background: "#FFFFFF" }}>
          {/* ── ヘッダー ── */}
          <header
            style={{
              position: "sticky",
              top: 0,
              zIndex: 20,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "8px 14px",
              background: "#FFFFFF",
              borderBottom: `1px solid ${line}`,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/clients/michelle-pilates-shijonawate/logo.webp" alt="Michelle PILATES" style={{ height: 30, width: "auto", display: "block" }} />
            <div style={{ textAlign: "right", fontSize: 11.5, lineHeight: 1.4 }}>
              <div style={{ color: inkSoft }}>{c.header.area}</div>
              <div style={{ fontWeight: 900, color: greenText }}>{c.header.access}</div>
            </div>
          </header>

          {/* ── ① FV ── */}
          <section style={{ background: mint }}>
            <div style={{ position: "relative", height: 400 }}>
              <Photo slot={c.fv.hero} lazy={false} style={{ position: "absolute", inset: 0 }} />
              <div style={{ position: "absolute", left: 14, top: 14, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
                {[c.header.area, c.header.access].map((t) => (
                  <span key={t} style={{ background: "#FFFFFF", fontWeight: 900, fontSize: 13, padding: "3px 8px", color: greenText }}>
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div style={{ padding: "18px 20px 28px" }}>
              <p style={{ margin: 0, display: "inline-block", background: "#FFFFFF", border: `2px solid ${green}`, padding: "3px 10px", fontWeight: 900, fontSize: 14.5, color: greenText }}>
                {c.fv.tag}
              </p>
              <h1 style={{ margin: "12px 0 0", fontWeight: 900, lineHeight: 1.25 }}>
                <span style={{ display: "block", whiteSpace: "nowrap", fontSize: 38, color: green }}>
                  {c.fv.catchLeft}
                  <span style={{ color: ink, fontSize: 28, margin: "0 6px" }}>×</span>
                  <span style={{ fontSize: 31 }}>{c.fv.catchRight}</span>
                </span>
                <span style={{ display: "block", marginTop: 10, fontSize: 20, lineHeight: 1.55, color: ink }}>{nl(c.fv.catch)}</span>
              </h1>
              <p style={{ margin: "10px 0 0", fontSize: 13.5, lineHeight: 1.8, color: inkSoft }}>{nl(c.fv.sub)}</p>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4, marginTop: 16 }}>
                {c.fv.duo.map((d) => (
                  <div key={d.label}>
                    <Photo slot={{ ...d.img, credit: undefined }} lazy={false} style={{ width: "100%", height: 90 }} />
                    <p style={{ margin: "4px 0 0", textAlign: "center", fontWeight: 700, fontSize: 12 }}>{d.label}</p>
                  </div>
                ))}
              </div>

              <ul style={{ listStyle: "none", margin: "16px 0 0", padding: 0, borderTop: `1px solid ${line}` }}>
                {c.fv.features.map((f) => (
                  <li key={f} style={{ padding: "8px 0", borderBottom: `1px solid ${line}`, fontWeight: 900, fontSize: 15 }}>
                    <span style={{ color: green, marginRight: 8 }}>✓</span>
                    {f}
                  </li>
                ))}
              </ul>

              <div style={{ marginTop: 18 }}>{active ? <CampaignBox /> : <AfterCampaignBlock />}</div>
              <ReserveCta position="fv" active={active} marginTop={16} />
            </div>
          </section>

          {/* ── ② キャンペーン ── */}
          <section id="campaign" style={sec(green)}>
            {active ? (
              <>
                <H2 white>初回体験キャンペーン</H2>
                <div style={{ marginTop: 20, background: "#FFFFFF", borderRadius: R, padding: "14px 12px", textAlign: "center" }}>
                  <p style={{ margin: 0, fontWeight: 900, fontSize: 17 }}>
                    {camp.trial.minutes}
                    {camp.trial.name}
                  </p>
                  <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 8, marginTop: 4, whiteSpace: "nowrap" }}>
                    <span style={{ fontSize: 15, fontWeight: 700 }}>
                      通常<Strike>{camp.trial.regular}円</Strike>
                    </span>
                    <span style={{ fontWeight: 900 }}>→</span>
                    <span style={{ fontWeight: 900, fontSize: 64, lineHeight: 1, color: raspberry }}>
                      {camp.trial.price}
                      <span style={{ fontSize: 24 }}>円</span>
                    </span>
                    <span style={{ fontSize: 11, color: inkSoft }}>{camp.trial.taxNote}</span>
                  </div>
                </div>

                <p style={{ margin: "26px 0 0", textAlign: "center", fontWeight: 900, fontSize: 15, color: "#FFFFFF" }}>{camp.joinLabel}</p>
                <p style={{ margin: "2px 0 0", textAlign: "center", fontWeight: 900, fontSize: 30, color: "#FFFFFF" }}>{camp.benefitsTitle}</p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6, marginTop: 12 }}>
                  {camp.benefits.map((b) => (
                    <div key={b.label} style={{ background: "#FFFFFF", borderRadius: R, overflow: "hidden", textAlign: "center", display: "flex", flexDirection: "column" }}>
                      <span style={{ background: gold, color: "#FFFFFF", fontWeight: 900, fontSize: 12, padding: "3px 0" }}>{b.label}</span>
                      <div style={{ padding: "8px 2px 8px", display: "flex", flexDirection: "column", flex: 1 }}>
                        <span style={{ fontWeight: 900, fontSize: 14.5 }}>{b.title}</span>
                        <span style={{ minHeight: 17, fontSize: 11.5 }}>{b.regular && <Strike>{b.regular}円</Strike>}</span>
                        <span style={{ marginTop: "auto", fontWeight: 900, fontSize: 46, lineHeight: 1.05, color: raspberry }}>
                          0<span style={{ fontSize: 18 }}>円</span>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* さらにプレゼント（3大特典とは別枠で大きく） */}
                <div style={{ marginTop: 20, background: "#FFFFFF", borderRadius: R, overflow: "hidden" }}>
                  <p style={{ margin: 0, background: raspberry, color: "#FFFFFF", textAlign: "center", fontWeight: 900, fontSize: 16, padding: "7px 0" }}>
                    さらにプレゼント
                  </p>
                  <div style={{ padding: "14px 14px 12px", textAlign: "center" }}>
                    <p style={{ margin: 0, fontSize: 13.5, fontWeight: 700, color: inkSoft }}>{camp.present.lead}</p>
                    <p style={{ margin: "6px 0 0", fontWeight: 900, fontSize: 27, lineHeight: 1.35, color: greenText }}>{nl(camp.present.title)}</p>
                    <p style={{ margin: "2px 0 0", fontWeight: 900, fontSize: 20, color: raspberry }}>{camp.present.suffix}</p>
                  </div>
                  <Photo slot={camp.present.img} style={{ width: "100%", height: 200 }} />
                  <p style={{ margin: 0, padding: "10px 14px 12px", fontWeight: 700, fontSize: 12.5, lineHeight: 1.7, color: raspberry }}>{camp.present.note}</p>
                </div>
                <p style={{ margin: "10px 0 0", fontSize: 11, lineHeight: 1.7, color: "#FFFFFF" }}>{camp.payNote}</p>
              </>
            ) : (
              <AfterCampaignBlock dark />
            )}
            <ReserveCta position="campaign" active={active} dark />
          </section>

          {/* ── ③ お悩み ── */}
          <section style={sec("#FFFFFF")}>
            <H2>{nl(c.worry.heading)}</H2>
            <Photo slot={c.worry.photo} style={{ width: "100%", height: 200, marginTop: 20 }} />
            <ul style={{ listStyle: "none", margin: "14px 0 0", padding: 0 }}>
              {c.worry.items.map((item) => (
                <li key={item} style={{ display: "flex", gap: 8, padding: "11px 2px", borderBottom: `1px solid ${line}`, fontWeight: 700, fontSize: 15 }}>
                  <span style={{ color: green }}>✓</span>
                  {item}
                </li>
              ))}
            </ul>
            <p style={{ margin: "22px 0 0", fontWeight: 900, fontSize: 18, lineHeight: 1.6 }}>{nl(c.worry.closing)}</p>
          </section>

          {/* ── ④ 整体 × マシンピラティス ── */}
          <section style={sec(mint)}>
            <H2 size={24}>{nl(c.concept.heading)}</H2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 22 }}>
              {c.concept.sides.map((s, i) => (
                <div key={s.name} style={{ background: "#FFFFFF" }}>
                  <Photo slot={s.img} style={{ width: "100%", height: 130 }} />
                  <div style={{ padding: "10px 10px 12px" }}>
                    <p style={{ margin: 0, fontWeight: 900, fontSize: i === 0 ? 20 : 16, lineHeight: 1.3 }}>{s.name}</p>
                    <p style={{ margin: "4px 0 0", fontWeight: 900, fontSize: 14, color: i === 0 ? greenText : raspberry }}>{s.role}</p>
                    <p style={{ margin: "6px 0 0", fontSize: 12.5, lineHeight: 1.7, color: inkSoft }}>{s.text}</p>
                  </div>
                </div>
              ))}
            </div>
            {/* 図解：整える＋支える＝維持できる身体 */}
            <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: 6, textAlign: "center" }}>
              <div style={{ border: `2px solid ${green}`, background: "#FFFFFF", padding: "8px 0", fontWeight: 900, fontSize: 15, color: greenText }}>整える</div>
              <div style={{ fontWeight: 900, fontSize: 22 }}>＋</div>
              <div style={{ border: `2px solid ${raspberry}`, background: "#FFFFFF", padding: "8px 0", fontWeight: 900, fontSize: 15, color: raspberry }}>支える</div>
            </div>
            <div style={{ textAlign: "center", fontWeight: 900, fontSize: 18, lineHeight: 1.4, margin: "4px 0" }}>↓</div>
            <div style={{ background: green, color: "#FFFFFF", textAlign: "center", padding: "12px 0", fontWeight: 900, fontSize: 17 }}>
              整った姿勢を維持できる身体へ
            </div>
            <p style={{ margin: "18px 0 0", fontWeight: 900, fontSize: 17 }}>{c.concept.together.title}</p>
            <p style={{ margin: "6px 0 0", fontSize: 14, lineHeight: 1.85, color: inkSoft }}>{c.concept.together.text}</p>
            <ReserveCta position="concept" active={active} />
          </section>

          {/* ── ⑤ 目指せる身体の変化 ── */}
          <section style={sec("#FFFFFF")}>
            <H2 size={22}>{nl(c.body.heading)}</H2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px 8px", marginTop: 22 }}>
              {c.body.items.map((item) => (
                <div key={item.num}>
                  <Photo slot={item.img} style={{ width: "100%", height: 120 }} />
                  <p style={{ margin: "6px 0 0", fontWeight: 900, fontSize: 13.5, lineHeight: 1.5 }}>
                    <span style={{ display: "block", color: green }}>{item.num}</span>
                    {nl(item.title)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* ── ⑥ 選ばれる5つの理由 ── */}
          <section style={sec(mint, "48px 0 40px")}>
            <div style={{ padding: "0 20px" }}>
              <H2 size={22}>{nl(c.reasons.heading)}</H2>
            </div>
            {c.reasons.items.map((item, i) => (
              <div key={item.num} style={{ marginTop: i === 0 ? 22 : 28 }}>
                <Photo slot={item.img} style={{ width: "100%", height: 210 }} />
                <div style={{ padding: "12px 20px 0", display: "flex", gap: 12 }}>
                  <span style={{ fontWeight: 900, fontSize: 34, lineHeight: 1, color: green }}>{item.num}</span>
                  <div>
                    <h3 style={{ margin: 0, fontWeight: 900, fontSize: 19, lineHeight: 1.4 }}>{item.title}</h3>
                    <p style={{ margin: "6px 0 0", fontSize: 14, lineHeight: 1.8, color: inkSoft }}>{item.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </section>

          {/* ── ⑥' 特典・CTA（理由の後） ── */}
          <section style={sec("#FFFFFF", "36px 20px 40px")}>
            {active ? <CampaignBox /> : <AfterCampaignBlock />}
            <ReserveCta position="after-reasons" active={active} marginTop={16} />
          </section>

          {/* ── ⑦ 姿勢分析 ── */}
          <section style={sec(mint)}>
            <H2 size={22}>{nl(c.posture.heading)}</H2>
            <p style={{ margin: "12px 0 0", fontWeight: 900, fontSize: 15, color: greenText }}>{c.posture.lead}</p>
            <Photo slot={c.posture.photo} style={{ width: "100%", height: 220, marginTop: 14 }} />
            <p style={{ margin: "12px 0 0", fontSize: 14, lineHeight: 1.8, color: inkSoft }}>{c.posture.text}</p>
            <table style={{ width: "100%", marginTop: 14, borderCollapse: "collapse", background: "#FFFFFF", fontSize: 13.5 }}>
              <tbody>
                {c.posture.items.map((it) => (
                  <tr key={it.name}>
                    <th style={{ textAlign: "left", width: 130, padding: "9px 10px", borderBottom: `1px solid ${line}`, fontWeight: 900, color: greenText }}>{it.name}</th>
                    <td style={{ padding: "9px 10px", borderBottom: `1px solid ${line}`, color: inkSoft }}>{it.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p style={{ margin: "8px 0 0", fontSize: 11, color: inkMute }}>{c.posture.note}</p>
          </section>

          {/* ── ⑨ お客様の声 ── */}
          <section style={sec("#FFFFFF")}>
            <H2>{c.voices.heading}</H2>
            <p style={{ margin: "8px 0 0", fontSize: 12, color: inkSoft }}>{c.voices.source}</p>
            <div style={{ marginTop: 14 }}>
              {c.voices.items.map((v) => (
                <div key={v.name} style={{ background: mint, padding: "12px 14px", marginTop: 6 }}>
                  <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.8 }}>{v.text}</p>
                  <p style={{ margin: "4px 0 0", fontSize: 11.5, color: inkMute }}>
                    <span style={{ color: "#E0A526", marginRight: 6 }}>★★★★★</span>
                    {v.name}
                  </p>
                </div>
              ))}
            </div>
            <p style={{ margin: "10px 0 0", fontSize: 11, color: inkSoft }}>{c.voices.note}</p>
          </section>

          {/* ── ⑩ 体験レッスンの流れ ── */}
          <section style={sec(mint)}>
            <H2>{c.flow.heading}</H2>
            <ol style={{ listStyle: "none", margin: "20px 0 0", padding: 0 }}>
              {c.flow.steps.map((step) => (
                <li key={step.num} style={{ display: "flex", gap: 12, padding: "10px 0", borderBottom: `1px solid ${line}` }}>
                  <Photo slot={step.img} style={{ width: 112, height: 84, flex: "none" }} />
                  <div>
                    <p style={{ margin: 0, fontWeight: 900, fontSize: 15 }}>
                      <span style={{ color: green, marginRight: 6 }}>{step.num}</span>
                      {step.title}
                    </p>
                    <p style={{ margin: "4px 0 0", fontSize: 12.5, lineHeight: 1.7, color: inkSoft }}>{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p style={{ margin: "14px 0 0", fontWeight: 900, fontSize: 16 }}>{c.flow.note}</p>
            <p style={{ margin: "10px 0 0", background: "#FFFFFF", padding: "10px 12px", fontSize: 12.5, lineHeight: 1.75 }}>
              <strong>※ 体験レッスンと入会特典は別です。</strong>
              <br />
              {c.flow.distinction}
            </p>
          </section>

          {/* ── ⑩' 特典・CTA（流れの後） ── */}
          <section style={sec("#FFFFFF", "36px 20px 40px")}>
            {active ? <CampaignBox /> : <AfterCampaignBlock />}
            <ReserveCta position="after-flow" active={active} marginTop={16} />
          </section>

          {/* ── ⑪ 料金プラン ── */}
          <section style={sec(mint)}>
            <H2>{c.price.heading}</H2>
            <table style={{ width: "100%", marginTop: 20, borderCollapse: "collapse", fontSize: 14, background: "#FFFFFF" }}>
              <tbody>
                {c.price.initial.map((p) => (
                  <tr key={p.name}>
                    <th style={{ textAlign: "left", width: 76, padding: "10px 8px", background: "#FFFFFF", borderBottom: `1px solid ${line}`, fontWeight: 900 }}>{p.name}</th>
                    <td style={{ padding: "10px 10px", borderBottom: `1px solid ${line}` }}>
                      {active ? <Strike>{p.regular}</Strike> : p.regular}
                      {active && <span style={{ marginLeft: 8, fontWeight: 900, color: raspberry }}>{p.campaign}</span>}
                      {p.note && <span style={{ display: "block", fontSize: 11, color: inkMute }}>{p.note}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p style={{ margin: "22px 0 8px", fontWeight: 900, fontSize: 16 }}>{c.price.plansTitle}</p>
            <table style={{ width: "100%", borderCollapse: "collapse", background: "#FFFFFF" }}>
              <tbody>
                {c.price.plans.map((p) => (
                  <tr key={p.name} style={{ background: p.badge ? "#FCEEF0" : "transparent" }}>
                    <th style={{ textAlign: "left", width: 70, padding: "11px 8px", borderBottom: `1px solid ${line}`, fontWeight: 900, fontSize: 16 }}>{p.name}</th>
                    <td style={{ padding: "11px 4px", borderBottom: `1px solid ${line}`, fontSize: 11.5, lineHeight: 1.45, color: inkSoft }}>
                      {p.badge && <strong style={{ display: "block", color: raspberry }}>{p.badge}</strong>}
                      {p.desc}
                    </td>
                    <td style={{ padding: "11px 8px", borderBottom: `1px solid ${line}`, textAlign: "right", whiteSpace: "nowrap" }}>
                      <span style={{ fontWeight: 900, fontSize: 19 }}>{p.price}</span>
                      <span style={{ fontSize: 11 }}>円/月</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {c.price.notes.map((n) => (
              <p key={n} style={{ margin: "6px 0 0", fontSize: 11, color: inkSoft }}>
                {n}
              </p>
            ))}
            <ReserveCta position="price" active={active} />
          </section>

          {/* ── ⑫ 店舗情報 ── */}
          <section id="studio" style={sec("#FFFFFF")}>
            <H2>店舗情報・アクセス</H2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4, marginTop: 20 }}>
              {c.store.photos.map((p) => (
                <Photo key={p.placeholder} slot={p} style={{ width: "100%", height: 190 }} />
              ))}
            </div>
            <p style={{ margin: "14px 0 0", fontWeight: 900, fontSize: 18 }}>{c.store.name}</p>
            <table style={{ width: "100%", marginTop: 8, borderCollapse: "collapse", borderTop: `1px solid ${line}`, fontSize: 13.5 }}>
              <tbody>
                {[
                  { k: "住所", v: <>{c.store.zip}<br />{c.store.address}</> },
                  { k: "アクセス", v: <strong>{c.store.access}</strong> },
                  { k: "営業時間", v: <>{c.store.hours.map((h) => <span key={h} style={{ display: "block" }}>{h}</span>)}</> },
                  { k: "定休日", v: c.store.closed },
                  { k: "お支払い", v: c.store.payment },
                ].map((row) => (
                  <tr key={row.k}>
                    <th style={{ textAlign: "left", width: 76, padding: "10px 10px", borderBottom: `1px solid ${line}`, fontWeight: 900, verticalAlign: "top" }}>{row.k}</th>
                    <td style={{ padding: "10px 10px", borderBottom: `1px solid ${line}`, lineHeight: 1.65 }}>{row.v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <iframe
              src={c.store.mapEmbedSrc}
              title={`${c.store.name}の地図`}
              loading="lazy"
              style={{ width: "100%", height: 220, border: 0, display: "block", marginTop: 12 }}
            />
            <a
              href={c.store.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: "block", marginTop: 8, fontSize: 13, fontWeight: 700, color: greenText }}
            >
              Googleマップで開く →
            </a>
            <ReserveCta position="studio" active={active} />
          </section>

          {/* ── ⑬ FAQ ── */}
          <section style={sec(mint)}>
            <H2>よくあるご質問</H2>
            <div style={{ marginTop: 20 }}>
              <FaqList items={faqItems} accent={greenText} accentSoft={line} ink={ink} inkSoft={inkSoft} />
            </div>
          </section>

          {/* ── ⑭ 最終CTA ── */}
          <section id="reserve" style={{ background: "#FFFFFF", paddingBottom: 48 }}>
            <Photo slot={c.closing.photo} style={{ width: "100%", height: 260 }} />
            <div style={{ padding: "24px 20px 0" }}>
              <h2 style={{ margin: 0, fontWeight: 900, fontSize: 24, lineHeight: 1.5 }}>{nl(c.closing.heading)}</h2>
              <p style={{ margin: "10px 0 0", fontSize: 14, lineHeight: 1.7, fontWeight: 700, color: greenText }}>{nl(c.closing.lead)}</p>
              <div style={{ marginTop: 18 }}>{active ? <CampaignBox /> : <AfterCampaignBlock />}</div>
              <ReserveCta position="closing" active={active} marginTop={16} />
            </div>
          </section>

          <footer style={{ background: greenText, padding: "20px 18px 22px", textAlign: "center" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/clients/michelle-pilates-shijonawate/logo-white.webp" alt="Michelle PILATES" style={{ height: 30, width: "auto", display: "block", margin: "0 auto" }} />
            <p style={{ margin: "8px 0 0", fontSize: 10, color: "rgba(255,255,255,0.8)" }}>© Michelle PILATES</p>
          </footer>
        </LPCanvas>
      </div>

      {/* ── 追従CTA ── */}
      <StickyFooterCTA
        href={c.reserve.url}
        anchor="#reserve"
        buttonText={active ? c.sticky.buttonText : c.afterCampaign.ctaLabel}
        showAfter={c.sticky.showAfter}
        buttonGradient={raspberry}
        shadowColor="rgba(0,0,0,0)"
        borderColor={line}
        offers={[
          <span key="note" style={{ fontWeight: 900, fontSize: 14, color: ink }}>
            {active ? c.sticky.note : c.afterCampaign.stickyNote}
            {active && <span style={{ fontSize: 11.5, color: raspberry, marginLeft: 6 }}>当日入会で骨盤矯正プレゼント</span>}
          </span>,
        ]}
      />
    </LPShell>
  );
}
