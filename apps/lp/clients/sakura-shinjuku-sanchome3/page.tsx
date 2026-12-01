import type { CSSProperties, ReactNode } from "react";
import LPShell from "@/components/LPShell";
import LPCanvas from "@/components/LPCanvas";
import ImageSlot from "@/components/ImageSlot";
import StickyFooterCTA from "@/components/StickyFooterCTA";
import BookingForm from "./BookingForm";
import config, { type Photo } from "./config";

/**
 * Pilates SAKURA 新宿三丁目店 — seren-pilates の構成を踏襲したMeta広告用LP。
 * セクションの対応表は config.ts の冒頭コメント。
 *
 * デザインの方針（指示書 §3・§4、デジタル庁デザインシステムの考え方を参考）:
 *   - 文字は Noto Sans JP 1書体。英字の小見出しだけ Cormorant Garamond（セリフ）を添える。
 *     本文16px・行間1.9、注釈は13px以上。見出し／本文／注釈のサイズ差をはっきり付ける。
 *   - 色は「白・生成り」を基本に、くすみピンクは面積を絞って使う。
 *     文字に使う色はすべて白地で4.5:1以上（INK 12.1 / BODY 7.2 / MUTED 5.7 / ROSE_INK 5.8 / CTA地に白 5.3）。
 *     くすみピンク ROSE（2.8:1）は線・数字の飾り・地色にだけ使い、本文には使わない。
 *   - 角丸は控えめ（写真2px・ボタン6px）。影・グラデーション・絵文字・アイコン素材は使わない。
 *   - 本文は左揃え。中央揃えは見出しと特典まわりだけ。
 *   - セクションごとにレイアウトを変える（写真の左右振り・行組み・タイムライン・2枚組）。
 *   - アニメーションは付けない。
 *
 * 幅390pxの1枚のキャンバス（LPCanvas）。vw / vh はキャンバス外の minHeight のみ（CLAUDE.md §16-17）。
 * CTAはすべてページ下部の予約フォーム（#reserve）へ移動する。
 */

const c = config;

/* ── 配色 ──────────────────────────────────────── */
const INK = "#3B3437"; // 見出し・強い文字
const BODY = "#5E5558"; // 本文
const MUTED = "#6E6467"; // 注釈
const ROSE = "#C98A9A"; // くすみピンク（飾り・線のみ）
const ROSE_INK = "#9E4A63"; // ピンク系の文字色
const CTA = "#B0476C"; // 予約ボタン
const PALE = "#F8EEF0"; // 淡い桜色の地
const OFF = "#FCF9F8"; // 生成り
const LINE = "#E9DCDF";

const SANS = "'Noto Sans JP', sans-serif";
const SERIF = "'Cormorant Garamond', 'Noto Serif JP', serif";
const SERIF_CSS =
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&display=swap";

const SIDE = 24; // 左右の余白

/** "\n" を <br> にする。改行位置は config 側で決める。 */
function nl(text: string): ReactNode {
  const parts = text.split("\n");
  return parts.map((p, i) => (
    <span key={i}>
      {p}
      {i < parts.length - 1 && <br />}
    </span>
  ));
}

function SakuraMark({ size = 18, color = ROSE }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden>
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse key={deg} cx="12" cy="6.4" rx="3.1" ry="5.1" transform={`rotate(${deg} 12 12)`} />
      ))}
      <circle cx="12" cy="12" r="1.7" fill="#FFFFFF" opacity="0.9" />
    </svg>
  );
}

function Pic({ photo, ratio, radius = 2, lazy = true, style }: { photo: Photo; ratio: string; radius?: number; lazy?: boolean; style?: CSSProperties }) {
  return (
    <ImageSlot
      src={photo.src}
      alt={photo.alt}
      objectPosition={photo.position}
      radius={radius}
      loading={lazy ? "lazy" : "eager"}
      style={{ width: "100%", aspectRatio: ratio, ...style }}
    />
  );
}

/** 英字キッカー＋日本語見出し。`align` で左／中央を切り替える。 */
function Heading({ kicker, text, align = "left", size = 24 }: { kicker?: string; text: string; align?: "left" | "center"; size?: number }) {
  return (
    <div style={{ textAlign: align }}>
      {kicker && (
        <p
          style={{
            margin: "0 0 10px",
            fontFamily: SERIF,
            fontStyle: "italic",
            fontWeight: 500,
            fontSize: 18,
            letterSpacing: "0.06em",
            color: ROSE_INK,
            display: "flex",
            alignItems: "center",
            gap: 10,
            justifyContent: align === "center" ? "center" : "flex-start",
          }}
        >
          <span aria-hidden style={{ width: 22, height: 1, background: ROSE }} />
          {kicker}
        </p>
      )}
      <h2 style={{ margin: 0, fontSize: size, fontWeight: 700, lineHeight: 1.55, letterSpacing: "0.04em", color: INK }}>
        {nl(text)}
      </h2>
    </div>
  );
}

/** 予約ボタン。すべて #reserve（予約フォーム）へ。 */
function Cta({ note = true }: { note?: boolean }) {
  return (
    <div>
      <a
        href="#reserve"
        className="sk3-cta"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
          height: 60,
          background: CTA,
          color: "#FFFFFF",
          textDecoration: "none",
          fontSize: 17,
          fontWeight: 700,
          letterSpacing: "0.08em",
          borderRadius: 6,
        }}
      >
        {c.cta.label}
        <span aria-hidden style={{ fontSize: 18, fontWeight: 400 }}>
          →
        </span>
      </a>
      {note && (
        <p style={{ margin: "10px 0 0", fontSize: 13, lineHeight: 1.7, color: MUTED, textAlign: "center" }}>
          WEBで日時を選んで予約できます（約1分）
        </p>
      )}
    </div>
  );
}

/** 3大特典を横3列で。仕切りは細線だけにして、カードを並べない。 */
function PerkRow({ dense = false }: { dense?: boolean }) {
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "1fr 1fr 1fr" }}>
      {c.perks.map((p, i) => (
        <li
          key={p.label}
          style={{
            textAlign: "center",
            padding: dense ? "4px 4px" : "6px 4px",
            borderLeft: i === 0 ? "none" : `1px solid ${LINE}`,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 4,
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 700, color: BODY, lineHeight: 1.4, letterSpacing: "0.02em" }}>
            {p.label === "ピラティスソックス" ? (
              <>
                ピラティス
                <br />
                ソックス
              </>
            ) : (
              <>
                {p.label}
                <br />
                <span aria-hidden>&nbsp;</span>
              </>
            )}
          </span>
          {p.unit ? (
            <span style={{ color: ROSE_INK, lineHeight: 1 }}>
              <span style={{ fontFamily: SERIF, fontWeight: 600, fontSize: dense ? 40 : 46 }}>{p.value}</span>
              <span style={{ fontSize: 16, fontWeight: 700, marginLeft: 2 }}>{p.unit}</span>
            </span>
          ) : (
            <span style={{ color: ROSE_INK, fontSize: 17, fontWeight: 700, lineHeight: 1.2, paddingBottom: 6 }}>{p.value}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

const Check = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={ROSE_INK} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none", marginTop: 4 }}>
    <path d="M4.5 12.5l4.5 4.5L19.5 7" />
  </svg>
);

export default function Page() {
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(c.store.mapQuery)}&z=17&output=embed`;

  return (
    <LPShell clientSlug={c.slug} fallback={{ name: c.meta.title, status: c.status }}>
      <link rel="stylesheet" href={SERIF_CSS} precedence="default" />
      {/* フォーカスリングとCTAのホバー。インラインstyleでは書けない擬似クラスだけここに置く。 */}
      <style>{`
        .sk3 a:focus-visible, .sk3 button:focus-visible, .sk3 summary:focus-visible, .sk3 input:focus-visible, .sk3 textarea:focus-visible {
          outline: 3px solid #3E6C9A; outline-offset: 2px;
        }
        .sk3 .sk3-cta:hover { background: #983A5C !important; }
        .sk3 { font-variant-numeric: lining-nums; }
        .sk3 details > summary { list-style: none; }
        .sk3 details > summary::-webkit-details-marker { display: none; }
        .sk3 details[open] .sk3-faq-mark { transform: rotate(45deg); }
      `}</style>
      <div className="sk3" style={{ fontFamily: SANS, color: INK, background: "#F1E6E8", minHeight: "100vh", lineBreak: "strict" }}>
        <LPCanvas style={{ background: "#FFFFFF" }} boxShadow="0 0 40px rgba(120,70,85,0.12)">
          {/* ── ① ヘッダー ── */}
          <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: `14px ${SIDE - 6}px 12px ${SIDE}px` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <SakuraMark size={22} />
              <div style={{ lineHeight: 1.1 }}>
                <p style={{ margin: 0, fontFamily: SERIF, fontWeight: 600, fontSize: 22, letterSpacing: "0.16em", color: INK }}>
                  {c.brand.name}
                </p>
                <p style={{ margin: "3px 0 0", fontSize: 11, letterSpacing: "0.08em", color: MUTED }}>Pilates Studio｜{c.brand.store}</p>
              </div>
            </div>
            <a
              href="#reserve"
              style={{
                display: "inline-flex",
                alignItems: "center",
                height: 40,
                padding: "0 14px",
                border: `1.5px solid ${CTA}`,
                borderRadius: 6,
                color: CTA,
                fontSize: 13,
                fontWeight: 700,
                textDecoration: "none",
                letterSpacing: "0.04em",
              }}
            >
              無料体験予約
            </a>
          </header>

          {/* ── ② オファーバー ── */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              background: ROSE_INK,
              color: "#FFFFFF",
              padding: "10px 16px",
            }}
          >
            <span style={{ fontSize: 12, fontWeight: 700, border: "1px solid rgba(255,255,255,0.8)", borderRadius: 3, padding: "2px 8px", letterSpacing: "0.06em" }}>
              {c.offerBar.badge}
            </span>
            <span style={{ fontSize: 15, fontWeight: 700, letterSpacing: "0.06em" }}>{c.offerBar.text}</span>
          </div>

          {/* ── ④ ファーストビュー：写真 → コピー → 3大特典 → CTA（文字は写真に重ねない） ── */}
          <section>
            <div style={{ position: "relative" }}>
              <Pic photo={c.fv.photo} ratio="390 / 440" radius={0} lazy={false} />
              {/* OPEN日は写真の外（下端の白帯）に置く。人物には掛けない。 */}
            </div>
            <div style={{ padding: `26px ${SIDE}px 34px` }}>
              <p
                style={{
                  margin: 0,
                  fontFamily: SERIF,
                  fontStyle: "italic",
                  fontWeight: 600,
                  fontSize: 19,
                  letterSpacing: "0.08em",
                  color: ROSE_INK,
                }}
              >
                {c.fv.open}
              </p>
              <h1 style={{ margin: "10px 0 0", fontSize: 27, fontWeight: 700, lineHeight: 1.5, letterSpacing: "0.02em", color: INK }}>
                {c.fv.catchLines.map((l) => (
                  <span key={l} style={{ display: "block" }}>
                    {l}
                  </span>
                ))}
              </h1>
              <p style={{ margin: "14px 0 0", fontSize: 16, fontWeight: 500, color: BODY, letterSpacing: "0.04em" }}>{c.fv.sub}</p>
              <p style={{ margin: "4px 0 0", fontSize: 16, fontWeight: 700, color: INK, letterSpacing: "0.04em" }}>
                Pilates SAKURA {c.brand.store}
              </p>
              <p style={{ margin: "2px 0 0", fontSize: 14, color: MUTED, letterSpacing: "0.04em" }}>{c.brand.access}</p>

              <div style={{ marginTop: 26, borderTop: `1px solid ${ROSE}`, borderBottom: `1px solid ${ROSE}`, padding: "16px 0 14px" }}>
                <p style={{ margin: "0 0 12px", textAlign: "center", fontSize: 15, fontWeight: 700, letterSpacing: "0.08em", color: INK }}>
                  ＼ OPEN記念 3大特典 ／
                </p>
                <PerkRow />
              </div>
              <div style={{ marginTop: 22 }}>
                <Cta />
              </div>
            </div>
          </section>

          {/* ── ⑤ FV下の帯：通いやすさ＋特徴の短いタグ ── */}
          <section style={{ background: PALE, padding: `30px ${SIDE}px` }}>
            <p style={{ margin: 0, fontSize: 18, fontWeight: 700, lineHeight: 1.7, letterSpacing: "0.04em", color: INK }}>
              {c.band.lines.map((l) => (
                <span key={l} style={{ display: "block" }}>
                  {l}
                </span>
              ))}
            </p>
            <ul style={{ listStyle: "none", margin: "16px 0 0", padding: 0, display: "flex", flexWrap: "wrap", gap: 8 }}>
              {c.band.chips.map((t) => (
                <li key={t} style={{ fontSize: 14, fontWeight: 500, color: INK, background: "#FFFFFF", border: `1px solid ${LINE}`, borderRadius: 3, padding: "6px 12px" }}>
                  {t}
                </li>
              ))}
            </ul>
          </section>

          {/* ── ⑦ お悩み：説明は付けず、リストで直感的に ── */}
          <section style={{ padding: `56px ${SIDE}px 52px` }}>
            <Heading text={c.worry.heading} />
            <ul style={{ listStyle: "none", margin: "24px 0 0", padding: 0, borderTop: `1px solid ${LINE}` }}>
              {c.worry.items.map((t) => (
                <li key={t} style={{ display: "flex", gap: 12, padding: "15px 2px", borderBottom: `1px solid ${LINE}`, fontSize: 16, lineHeight: 1.7, color: INK }}>
                  <Check />
                  {t}
                </li>
              ))}
            </ul>
            <p style={{ margin: "26px 0 0", fontSize: 17, fontWeight: 700, lineHeight: 1.8, color: ROSE_INK, letterSpacing: "0.04em" }}>
              {nl(c.worry.closing)}
            </p>
          </section>

          {/* ── ⑨ 選ばれる理由 01〜03：写真を左右交互に裁ち落とし ── */}
          <section style={{ background: OFF, padding: "58px 0 60px" }}>
            <div style={{ padding: `0 ${SIDE}px` }}>
              <Heading kicker={c.reasons.kicker} text={c.reasons.heading} />
            </div>
            <ol style={{ listStyle: "none", margin: "34px 0 0", padding: 0, display: "flex", flexDirection: "column", gap: 46 }}>
              {c.reasons.items.map((r, i) => {
                const left = i % 2 === 0;
                return (
                  <li key={r.num}>
                    <div style={{ marginLeft: left ? 0 : 40, marginRight: left ? 40 : 0 }}>
                      <Pic photo={r.photo} ratio="4 / 3" radius={0} />
                    </div>
                    <div style={{ padding: `0 ${SIDE}px`, marginTop: -26, position: "relative" }}>
                      <div style={{ display: "flex", alignItems: "flex-end", gap: 12, justifyContent: left ? "flex-end" : "flex-start" }}>
                        <span
                          style={{
                            fontFamily: SERIF,
                            fontWeight: 600,
                            fontSize: 56,
                            lineHeight: 0.8,
                            color: ROSE,
                            background: OFF,
                            padding: left ? "10px 0 0 12px" : "10px 12px 0 0",
                          }}
                        >
                          {r.num}
                        </span>
                      </div>
                      <h3 style={{ margin: "14px 0 0", fontSize: 21, fontWeight: 700, letterSpacing: "0.04em", color: INK }}>{r.title}</h3>
                      <p style={{ margin: "10px 0 0", fontSize: 16, lineHeight: 1.9, color: BODY }}>{r.body}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* ── ⑧ レッスン・スタジオ紹介：写真＋文の行組み（左右交互） ── */}
          <section style={{ padding: `58px ${SIDE}px 56px` }}>
            <Heading kicker={c.lessons.kicker} text={c.lessons.heading} />
            <p style={{ margin: "16px 0 0", fontSize: 16, lineHeight: 1.9, color: BODY }}>{c.lessons.lead}</p>
            <ul style={{ listStyle: "none", margin: "30px 0 0", padding: 0, display: "flex", flexDirection: "column", gap: 28 }}>
              {c.lessons.items.map((l, i) => (
                <li key={l.en} style={{ display: "flex", flexDirection: i % 2 === 0 ? "row" : "row-reverse", gap: 18, alignItems: "center" }}>
                  <div style={{ width: 150, flex: "none" }}>
                    <Pic photo={l.photo} ratio="3 / 4" />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ margin: 0, fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: 24, color: ROSE_INK, letterSpacing: "0.02em" }}>{l.en}</p>
                    <h3 style={{ margin: "2px 0 0", fontSize: 17, fontWeight: 700, color: INK }}>{l.ja}</h3>
                    <p style={{ margin: "8px 0 0", fontSize: 15, lineHeight: 1.8, color: BODY }}>{l.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* ── ⑥⑪ OPEN記念キャンペーン：LP内で最も目立たせる ── */}
          <section style={{ background: PALE, padding: `56px ${SIDE - 8}px 56px` }}>
            <div style={{ background: "#FFFFFF", border: `1px solid ${ROSE}`, padding: "36px 20px 30px" }}>
              <p style={{ margin: 0, textAlign: "center", fontSize: 14, fontWeight: 700, color: ROSE_INK, letterSpacing: "0.06em" }}>
                ＼ {c.campaign.eyebrow} ／
              </p>
              <h2 style={{ margin: "10px 0 0", textAlign: "center", fontSize: 27, fontWeight: 700, letterSpacing: "0.06em", color: INK }}>
                {c.campaign.heading}
              </h2>
              <ol style={{ listStyle: "none", margin: "24px 0 0", padding: 0, borderTop: `1px solid ${LINE}` }}>
                {c.perks.map((p, i) => (
                  <li key={p.label} style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 2px", borderBottom: `1px solid ${LINE}` }}>
                    <span style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 26, color: ROSE, width: 34, flex: "none" }}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span style={{ flex: 1, fontSize: 17, fontWeight: 700, color: INK, lineHeight: 1.45 }}>
                      {p.label === "ピラティスソックス" ? nl("ピラティス\nソックス") : p.label}
                    </span>
                    {p.unit ? (
                      <span style={{ color: ROSE_INK, lineHeight: 1 }}>
                        <span style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 52 }}>{p.value}</span>
                        <span style={{ fontSize: 18, fontWeight: 700, marginLeft: 2 }}>{p.unit}</span>
                      </span>
                    ) : (
                      <span style={{ color: ROSE_INK, fontSize: 21, fontWeight: 700 }}>{p.value}</span>
                    )}
                  </li>
                ))}
              </ol>
              <p style={{ margin: "14px 0 0", fontSize: 13, lineHeight: 1.7, color: MUTED }}>{c.perkNote}</p>
              <div style={{ marginTop: 24 }}>
                <Cta />
              </div>
            </div>
          </section>

          {/* ── ⑫ カウンセリング・姿勢チェック（マンツーマンの丁寧さ） ── */}
          <section style={{ padding: `58px ${SIDE}px 56px` }}>
            <Heading kicker={c.check.kicker} text={c.check.heading} />
            <p style={{ margin: "16px 0 0", fontSize: 16, lineHeight: 1.9, color: BODY }}>{c.check.body}</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 26 }}>
              {c.check.photos.map((p, i) => (
                <figure key={p.src} style={{ margin: 0, marginTop: i === 1 ? 28 : 0 }}>
                  <Pic photo={p} ratio="3 / 4" />
                  <figcaption style={{ marginTop: 8, fontSize: 13, color: MUTED }}>{p.caption}</figcaption>
                </figure>
              ))}
            </div>
          </section>

          {/* ── ⑬ 体験レッスンの流れ（タイムライン＋写真） ── */}
          <section style={{ background: OFF, padding: `58px ${SIDE}px 56px` }}>
            <Heading text={c.flow.heading} />
            <ol style={{ listStyle: "none", margin: "30px 0 0", padding: 0, position: "relative" }}>
              {c.flow.steps.map((s, i) => (
                <li key={s.num} style={{ display: "flex", gap: 16, paddingBottom: i === c.flow.steps.length - 1 ? 0 : 26, position: "relative" }}>
                  {i < c.flow.steps.length - 1 && (
                    <span aria-hidden style={{ position: "absolute", left: 44, top: 92, bottom: 4, width: 1, background: ROSE }} />
                  )}
                  <div style={{ width: 88, flex: "none" }}>
                    <Pic photo={s.photo} ratio="1 / 1" />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ margin: 0, fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 16, letterSpacing: "0.08em", color: ROSE_INK }}>
                      STEP {s.num}
                    </p>
                    <h3 style={{ margin: "2px 0 0", fontSize: 17, fontWeight: 700, color: INK, lineHeight: 1.5 }}>{s.title}</h3>
                    <p style={{ margin: "6px 0 0", fontSize: 15, lineHeight: 1.8, color: BODY }}>{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p style={{ margin: "28px 0 0", padding: "12px 14px", background: "#FFFFFF", border: `1px solid ${LINE}`, fontSize: 14, lineHeight: 1.7, color: BODY }}>
              {c.flow.note}
            </p>
            <div style={{ marginTop: 26 }}>
              <Cta />
            </div>
          </section>

          {/* ── ⑮ 店舗情報 ── */}
          <section style={{ padding: `58px ${SIDE}px 56px` }}>
            <Heading kicker="Access" text={c.store.heading} />
            <p style={{ margin: "22px 0 0", fontSize: 18, fontWeight: 700, color: INK }}>{c.store.name}</p>
            <dl style={{ margin: "14px 0 0", borderTop: `1px solid ${LINE}` }}>
              {c.store.rows.map((r) => (
                <div key={r.label} style={{ display: "flex", gap: 12, padding: "14px 0", borderBottom: `1px solid ${LINE}` }}>
                  <dt style={{ width: 76, flex: "none", fontSize: 14, fontWeight: 700, color: MUTED }}>{r.label}</dt>
                  <dd style={{ margin: 0, fontSize: 15, lineHeight: 1.75, color: INK }}>{nl(r.value)}</dd>
                </div>
              ))}
            </dl>
            <div style={{ marginTop: 20, border: `1px solid ${LINE}` }}>
              <iframe
                title="Pilates SAKURA 新宿三丁目店の地図"
                src={mapSrc}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                style={{ display: "block", width: "100%", height: 240, border: 0 }}
              />
            </div>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.store.mapQuery)}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: "inline-block", marginTop: 12, fontSize: 14, color: ROSE_INK, fontWeight: 700 }}
            >
              Googleマップで開く
            </a>
          </section>

          {/* ── ⑯ FAQ（<details> で開閉。キーボード操作は標準のまま効く） ── */}
          <section style={{ background: OFF, padding: `58px ${SIDE}px 56px` }}>
            <Heading kicker="FAQ" text={c.faq.heading} />
            <div style={{ marginTop: 24, borderTop: `1px solid ${LINE}` }}>
              {c.faq.items.map((f, i) => (
                <details key={f.q} open={i === 0} style={{ borderBottom: `1px solid ${LINE}` }}>
                  <summary style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "18px 2px", cursor: "pointer" }}>
                    <span aria-hidden style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 20, lineHeight: 1.2, color: ROSE_INK }}>Q</span>
                    <span style={{ flex: 1, fontSize: 16, fontWeight: 700, lineHeight: 1.6, color: INK }}>{f.q}</span>
                    <span aria-hidden className="sk3-faq-mark" style={{ fontSize: 22, lineHeight: 1, color: ROSE_INK, transition: "none" }}>
                      +
                    </span>
                  </summary>
                  <div style={{ display: "flex", gap: 12, padding: "0 2px 20px" }}>
                    <span aria-hidden style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 20, lineHeight: 1.2, color: ROSE }}>A</span>
                    <p style={{ margin: 0, flex: 1, fontSize: 15, lineHeight: 1.85, color: BODY }}>{f.a}</p>
                  </div>
                </details>
              ))}
            </div>
          </section>

          {/* ── ⑰ クロージング ── */}
          <section style={{ background: PALE, padding: `52px ${SIDE}px 50px` }}>
            <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
              <div style={{ width: 132, flex: "none" }}>
                <Pic photo={c.closing.photo} ratio="4 / 5" />
              </div>
              <div>
                <p style={{ margin: 0, fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 16, color: ROSE_INK, letterSpacing: "0.06em" }}>
                  {c.fv.open}
                </p>
                <h2 style={{ margin: "6px 0 0", fontSize: 22, fontWeight: 700, lineHeight: 1.5, letterSpacing: "0.02em", color: INK }}>
                  {nl(c.closing.heading)}
                </h2>
              </div>
            </div>
            <div style={{ marginTop: 24, background: "#FFFFFF", padding: "16px 8px 12px" }}>
              <PerkRow dense />
            </div>
            <p style={{ margin: "22px 0 18px", textAlign: "center", fontSize: 18, fontWeight: 700, letterSpacing: "0.06em", color: INK }}>
              {c.closing.push}
            </p>
            <Cta note={false} />
            <p style={{ margin: "12px 0 0", fontSize: 13, lineHeight: 1.7, color: MUTED }}>{c.perkNote}</p>
          </section>

          {/* ── 予約フォーム（カレンダー → お客様情報 → 確認 → 送信） ── */}
          <section id="reserve" style={{ padding: `58px ${SIDE}px 60px`, scrollMarginTop: 8 }}>
            <Heading kicker="Reservation" text={c.booking.heading} />
            <p style={{ margin: "14px 0 26px", fontSize: 16, lineHeight: 1.85, color: BODY }}>{c.booking.lead}</p>
            <BookingForm
              clientSlug={c.slug}
              slots={c.booking.slots}
              lastDate={c.booking.lastDate}
              bookedSlugs={c.booking.bookedSlugs}
              thanksHref={`/${c.slug}/thanks`}
              pendingNote={c.booking.pendingNote}
              disclaimer={c.booking.disclaimer}
              colors={{ ink: INK, body: BODY, muted: MUTED, line: LINE, pale: PALE, roseInk: ROSE_INK, cta: CTA }}
            />
          </section>

          <footer style={{ background: OFF, padding: "26px 20px 30px", textAlign: "center", borderTop: `1px solid ${LINE}` }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}>
              <SakuraMark size={16} />
              <span style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 18, letterSpacing: "0.16em", color: INK }}>{c.brand.name}</span>
            </div>
            <p style={{ margin: "6px 0 0", fontSize: 13, color: MUTED }}>
              {c.store.name}｜{c.brand.access}
            </p>
            <p style={{ margin: "8px 0 0", fontSize: 12, color: MUTED }}>© {new Date().getFullYear()} SAKURA</p>
          </footer>
        </LPCanvas>
      </div>

      <StickyFooterCTA
        anchor="#reserve"
        buttonText={c.cta.label}
        showAfter={700}
        buttonGradient={CTA}
        shadowColor="rgba(120,40,70,0.25)"
        borderColor={LINE}
        offers={c.sticky.offers.map((o) => (
          <span key={o} style={{ fontSize: 13.5, fontWeight: 700, color: INK }}>
            {o}
          </span>
        ))}
      />
    </LPShell>
  );
}

export { INK, BODY, MUTED, ROSE, ROSE_INK, CTA, PALE, OFF, LINE, SANS, SERIF, SERIF_CSS, SakuraMark, nl };
