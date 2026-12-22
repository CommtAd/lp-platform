import type { CSSProperties, ReactNode } from "react";
import LPShell from "@/components/LPShell";
import LPCanvas from "@/components/LPCanvas";
import ImageSlot from "@/components/ImageSlot";
import CtaTracker from "./CtaTracker";
import config from "./config";
import type { Slot } from "./config";

/**
 * パーソナルマシンピラティス SAKURA — 東京エリアの広告集客LP（縦長の1枚LP）。
 * 通常版 `sakura-tokyo` とABテストするための別LP。中身と予約導線は通常版から引き継ぐ。
 *
 * 2026-12-21: 横スワイプ（10枚のスライド）から、同じ10枚を上から順に並べた縦長の1枚LPに
 * 作り替えた。中身・順序・CTAの位置はスワイプ版のまま。スライドの高さ（580px）に収めるため
 * 小さくしていた写真は、縦に並べたぶん大きくしている。
 *
 * 画面の組み立て（上から）:
 *   ヘッダー（ブランド＋体験予約・上に追従）→ FV → 特典 → 9セクション → フッター
 *   ＋ スマホ（768px以下）だけ画面下部に固定の予約バー
 *
 * セクション順（1セクション1メッセージ）:
 *   01 FV →（特典ブロック・CTA）→ 02 レッスン動画 → 03 お悩み → 04 選ばれる理由 → 05 マンツーマン
 *   → 06 積み上げる仕組み → 07 女性専用・完全個室 → 08 料金・キャンペーン（CTA）
 *   → 09 体験の流れ・FAQ → 10 予約のご案内（CTA）
 * 「0円」は当初 08 と 10 にだけ出していた（来店率・入会率のため。理由は config.ts 冒頭）。
 * 2026-12-21 の修正依頼でMV直下にも特典ブロックを置いた。
 *
 * CTAは 価格見出しの直下・特典・08・10・ヘッダー・固定バーの6箇所。すべて `data-cta` を持ち、
 * クリックを CtaTracker が計測する（CTAを足すときは必ず付けること）。すべてSAKURA公式の予約サイトへ外部遷移する
 * （config.reserve.url。通常版と同じ遷移先）。ページ内フォームは持たない
 * （check-rules の FORM_EXEMPT に登録済み）。
 *
 * 見た目の作法:
 *   1. 生成り・墨色・桜色。地は生成り、文字は墨、アクセントは桜
 *   2. 見出しは明朝（Shippori Mincho）、本文はゴシック
 *   3. 小さい桜色の文字は SAKURA_DEEP（白地・生成り地で4.5:1以上）。淡い SAKURA は罫と地だけ
 *   4. 幅は390px固定のキャンバス（LPCanvas）。vw/vh は使わない（CLAUDE.md §16-17）
 *
 * 2026-12-21: クリスマス装飾（雪・リボン・オーナメント・ツリー・プレゼント）を外した。
 */

/* ── palette ───────────────────────────────────────────────── */
const KINARI = "#F7F2EA";
const KINARI_DEEP = "#EFE7DB";
const SUMI = "#2B2627";
const BODY = "#5C5355";
const MUTED = "#8A8083";
const SAKURA = "#E7A9B9";
const SAKURA_PALE = "#F7E7EB";
const SAKURA_DEEP = "#AE4B69";
const LINE = "#E5DAD3";

const MINCHO = "'Shippori Mincho', 'Hiragino Mincho ProN', serif";
const GOTHIC = "'Zen Kaku Gothic New', 'Noto Sans JP', sans-serif";

/**
 * FV（写真全面）の高さ（設計px）。直下の価格見出しとCTAまでが、固定バーに隠れずに
 * iPhoneの最初の画面（390×664）へ収まる高さにしている。**伸ばすとCTAが画面外に落ちる。**
 */
const FV_H = 412;
/** スマホの固定予約バーの高さ（設計px）。キャンバス下端の余白と必ず揃える。 */
const STICKY_H = 60;
/** 店舗一覧のアンカー。FVの「お近くの店舗を探す」から飛ぶ。 */
const STUDIOS_ID = "studios";
/** セクションの上下余白（設計px）。 */
const SEC_TOP = 44;
const SEC_BOTTOM = 52;
/** セクションの左右余白。本文幅は 390 - 24×2 = 342px。 */
const PAD_X = 24;

/** "\n" を <br /> に開く。 */
function nl(text: string): ReactNode {
  const parts = text.split("\n");
  return parts.map((p, i) => (
    <span key={i}>
      {p}
      {i < parts.length - 1 && <br />}
    </span>
  ));
}

/* ── shared pieces ─────────────────────────────────────────── */

/** 桜のマーク。ブランド記号としてヘッダーと見出しに使う。 */
function SakuraMark({ size = 14, color = SAKURA }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden>
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse key={deg} cx="12" cy="6.4" rx="3.1" ry="5.1" transform={`rotate(${deg} 12 12)`} />
      ))}
      <circle cx="12" cy="12" r="1.7" fill="#FFFFFF" opacity="0.9" />
    </svg>
  );
}

function Img({ slot, style, radius = 0 }: { slot: Slot; style: CSSProperties; radius?: number }) {
  return (
    <ImageSlot
      src={slot.src}
      placeholder={slot.placeholder}
      alt={slot.placeholder}
      objectPosition={slot.position ?? "center"}
      poster={slot.poster}
      radius={radius}
      style={style}
    />
  );
}

/** 英字キッカー＋明朝の見出し。各セクションの頭に置く。 */
function Heading({
  kicker,
  text,
  size = 23,
  light = false,
}: {
  kicker: string;
  text: string;
  size?: number;
  light?: boolean;
}) {
  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: "0.22em",
          color: light ? "rgba(255,255,255,0.9)" : SAKURA_DEEP,
        }}
      >
        <SakuraMark size={11} color={light ? "#FFFFFF" : SAKURA} />
        {kicker}
      </div>
      <h2
        style={{
          margin: "8px 0 0",
          fontFamily: MINCHO,
          fontSize: size,
          fontWeight: 600,
          lineHeight: 1.5,
          letterSpacing: "0.04em",
          color: light ? "#FFFFFF" : SUMI,
        }}
      >
        {nl(text)}
      </h2>
    </div>
  );
}

/** 計測用のCTAの位置。Metaには cta_location として送る（CtaTracker）。 */
type CtaLocation = "fv" | "header" | "sticky" | "body";

/** 予約CTA。すべてSAKURA公式の予約サイトへ送る。 */
function Cta({
  text,
  sub,
  height = 54,
  location,
  section,
}: {
  text: string;
  sub?: string;
  height?: number;
  location: CtaLocation;
  /** body のCTAが複数あるので、どのセクションかを添える。 */
  section?: string;
}) {
  return (
    <div>
      <a
        href={config.reserve.url}
        data-cta={location}
        data-cta-section={section}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          height,
          background: SAKURA_DEEP,
          color: "#FFFFFF",
          textDecoration: "none",
          fontSize: 16.5,
          fontWeight: 700,
          letterSpacing: "0.08em",
          borderRadius: 999,
          boxShadow: "0 8px 18px rgba(174,75,105,0.26)",
        }}
      >
        {text}
        <span style={{ fontSize: 14 }}>→</span>
      </a>
      {sub && (
        <p style={{ margin: "8px 0 0", textAlign: "center", fontSize: 11.5, color: MUTED }}>
          {sub}
        </p>
      )}
    </div>
  );
}

/** 写真が上に載らないセクションの外枠。 */
const pad = (bg: string): CSSProperties => ({
  position: "relative",
  background: bg,
  padding: `${SEC_TOP}px ${PAD_X}px ${SEC_BOTTOM}px`,
});
/** 写真が上に載るセクションの外枠と、写真の下の本文枠。 */
const band = (bg: string): CSSProperties => ({ position: "relative", background: bg });
const below: CSSProperties = { padding: `26px ${PAD_X}px ${SEC_BOTTOM}px` };

/* ── sections ──────────────────────────────────────────────── */

/** 01 ファーストビュー。写真全面＋下からの墨色グラデーションに明朝のキャッチ。 */
function SectionFv() {
  const f = config.fv;
  return (
    <div style={{ position: "relative", height: FV_H, overflow: "clip" }}>
      {/* 写真の上側（何もない壁）を56px切り、2人の顔をキャッチより上に出す。 */}
      <Img
        slot={f.hero}
        style={{ position: "absolute", left: 0, top: -56, width: "100%", height: FV_H + 56 }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(43,38,39,0) 26%, rgba(43,38,39,0.6) 56%, rgba(43,38,39,0.9) 100%)",
        }}
      />
      <div style={{ position: "absolute", left: PAD_X, right: PAD_X, bottom: 14, color: "#FFFFFF" }}>
        <div style={{ fontSize: 10.5, letterSpacing: "0.24em", opacity: 0.85 }}>{f.kicker}</div>
        <h1
          style={{
            margin: "6px 0 0",
            fontFamily: MINCHO,
            fontSize: 28,
            fontWeight: 600,
            lineHeight: 1.4,
            letterSpacing: "0.06em",
          }}
        >
          {f.catchLines.map((l) => (
            <span key={l} style={{ display: "block" }}>
              {l}
            </span>
          ))}
        </h1>
        <p style={{ margin: "8px 0 0", fontSize: 13.5, lineHeight: 1.6, letterSpacing: "0.04em" }}>
          {nl(f.lead)}
        </p>
        {/* 店舗の案内。相互利用 ＋ 一覧へのリンク、その下に代表店舗。 */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10 }}>
          <span
            style={{
              padding: "5px 10px",
              background: "#FFFFFF",
              borderRadius: 4,
              color: SUMI,
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: "0.04em",
            }}
          >
            {f.stores}
          </span>
          <a
            href={`#${STUDIOS_ID}`}
            style={{
              padding: "8px 0",
              color: "#FFFFFF",
              fontSize: 12.5,
              textDecoration: "underline",
              textUnderlineOffset: 3,
            }}
          >
            {f.storesLinkText}
          </a>
        </div>
        <p style={{ margin: "4px 0 0", fontSize: 13, fontWeight: 700, letterSpacing: "0.04em" }}>{f.areas}</p>
      </div>
    </div>
  );
}

/**
 * MV直下の特典ブロック。左右いっぱいの白い面に、罫線と文字の大小だけで組む
 * （カードやバッジを重ねない）。金額は料金セクションと同じ値（config の TRIAL / JOIN）。
 */
function SectionOffer() {
  const o = config.offer;
  const rule = <span aria-hidden style={{ flex: 1, height: 1, background: SAKURA }} />;
  return (
    <div style={{ background: "#FFFFFF", padding: `14px ${PAD_X}px 34px` }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: "0.12em",
          color: SAKURA_DEEP,
        }}
      >
        {rule}
        {o.deadline}
        {rule}
      </div>
      <h2
        style={{
          margin: "2px 0 10px",
          textAlign: "center",
          fontFamily: MINCHO,
          fontSize: 23,
          fontWeight: 600,
          lineHeight: 1.4,
          letterSpacing: "0.04em",
          color: SUMI,
        }}
      >
        {o.heading}
      </h2>
      <Cta text={o.ctaText} height={52} location="fv" />
      <div style={{ marginTop: 26, borderTop: `1px solid ${SUMI}`, borderBottom: `1px solid ${SUMI}` }}>
        {o.items.map((item, i) => (
          <div
            key={item.label}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              padding: "12px 2px",
              borderTop: i === 0 ? "none" : `1px solid ${LINE}`,
            }}
          >
            <span style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.45, color: SUMI }}>{item.label}</span>
            <span style={{ flex: "0 0 auto", display: "flex", alignItems: "baseline", gap: 6 }}>
              <s style={{ fontSize: 12.5, color: MUTED }}>{item.was}</s>
              <span style={{ fontSize: 12, color: MUTED }}>→</span>
              <span
                style={{ fontFamily: MINCHO, fontSize: 34, fontWeight: 700, lineHeight: 1.1, color: SAKURA_DEEP }}
              >
                {item.now}
              </span>
            </span>
          </div>
        ))}
      </div>
      <p style={{ margin: "12px 0 18px", textAlign: "center", fontSize: 13, fontWeight: 700, color: SAKURA_DEEP }}>
        {o.extra}
      </p>
      <Cta text={o.ctaText} height={54} location="body" section="offer" />
    </div>
  );
}

/** 02 レッスン風景（動画）。 */
function SectionLesson() {
  const l = config.lesson;
  return (
    <div style={pad(KINARI)}>
      <Heading kicker={l.kicker} text={l.heading} size={21} />
      <Img
        slot={l.video}
        radius={6}
        style={{ marginTop: 18, width: "100%", height: 412 }}
      />
      <p style={{ margin: "14px 0 0", fontSize: 13, lineHeight: 1.75, color: BODY }}>{nl(l.caption)}</p>
    </div>
  );
}

/** 03 お悩み。先頭に横長の1枚（腰痛・肩こり）、その下に2×2の写真カード。 */
function SectionWorry() {
  const w = config.worry;
  return (
    <div style={pad("#FFFFFF")}>
      <Heading kicker={w.kicker} text={w.heading} size={22} />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          marginTop: 14,
          background: SAKURA_PALE,
          borderRadius: 6,
          overflow: "hidden",
        }}
      >
        <Img slot={w.lead.img} style={{ flex: "0 0 auto", width: 136, height: 112 }} />
        <div style={{ paddingLeft: 14 }}>
          <p style={{ margin: 0, fontSize: 15, fontWeight: 700, lineHeight: 1.55, color: SUMI }}>
            {nl(w.lead.text)}
          </p>
          <p style={{ margin: "5px 0 0", fontSize: 12.5, lineHeight: 1.55, color: BODY }}>{nl(w.lead.sub)}</p>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 8 }}>
        {w.items.map((item) => (
          <div key={item.text} style={{ background: KINARI, borderRadius: 6, overflow: "hidden" }}>
            <Img slot={item.img} style={{ width: "100%", height: 112 }} />
            <p
              style={{
                margin: 0,
                padding: "8px 10px 9px",
                fontSize: 13.5,
                fontWeight: 700,
                lineHeight: 1.55,
                color: SUMI,
              }}
            >
              {nl(item.text)}
            </p>
          </div>
        ))}
      </div>
      <p
        style={{
          margin: "14px 0 0",
          textAlign: "center",
          fontFamily: MINCHO,
          fontSize: 17,
          fontWeight: 600,
          lineHeight: 1.65,
          color: SAKURA_DEEP,
        }}
      >
        {nl(w.closing)}
      </p>
    </div>
  );
}

/** 04 選ばれる理由。写真＋実績2つ＋理由3つ。 */
function SectionReasons() {
  const r = config.reasons;
  return (
    <div style={band(KINARI)}>
      <Img slot={r.photo} style={{ width: "100%", height: 240 }} />
      <div style={below}>
        <Heading kicker={r.kicker} text={r.heading} size={22} />
        <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
          {r.stats.map((s) => (
            <div
              key={s.label}
              style={{
                flex: 1,
                padding: "8px 0 9px",
                background: "#FFFFFF",
                borderRadius: 6,
                textAlign: "center",
              }}
            >
              <div style={{ fontFamily: MINCHO, color: SAKURA_DEEP, lineHeight: 1.1 }}>
                <span style={{ fontSize: 30, fontWeight: 600 }}>{s.num}</span>
                <span style={{ fontSize: 15, marginLeft: 2 }}>{s.unit}</span>
              </div>
              <div style={{ marginTop: 3, fontSize: 11.5, color: BODY }}>{s.label}</div>
            </div>
          ))}
        </div>
        <ol style={{ listStyle: "none", margin: "12px 0 0", padding: 0 }}>
          {r.items.map((item, i) => (
            <li
              key={item.title}
              style={{
                display: "flex",
                gap: 10,
                padding: "8px 0",
                borderTop: i === 0 ? "none" : `1px solid ${LINE}`,
              }}
            >
              <span style={{ fontFamily: MINCHO, fontSize: 15, color: SAKURA_DEEP, lineHeight: 1.45 }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <div style={{ fontSize: 14.5, fontWeight: 700, color: SUMI, lineHeight: 1.45 }}>{item.title}</div>
                <div style={{ marginTop: 2, fontSize: 12, color: BODY, lineHeight: 1.6 }}>{nl(item.body)}</div>
              </div>
            </li>
          ))}
        </ol>
        <p style={{ margin: "4px 0 0", fontSize: 10, color: MUTED }}>{r.note}</p>
      </div>
    </div>
  );
}

/** 05 マンツーマンだからできること。 */
function SectionPersonal() {
  const p = config.personal;
  return (
    <div style={band("#FFFFFF")}>
      <Img slot={p.photo} style={{ width: "100%", height: 260 }} />
      <div style={below}>
        <Heading kicker={p.kicker} text={p.heading} />
        <div style={{ marginTop: 14 }}>
          {p.items.map((item) => (
            <div
              key={item.title}
              style={{ padding: "9px 0 9px 14px", borderLeft: `2px solid ${SAKURA}`, marginTop: 6 }}
            >
              <div style={{ fontSize: 14.5, fontWeight: 700, color: SUMI, lineHeight: 1.45 }}>{item.title}</div>
              <div style={{ marginTop: 2, fontSize: 12.5, color: BODY, lineHeight: 1.6 }}>{item.body}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** 06 積み上げる仕組み（記録・引き継ぎ・振り返り）。3つを縦の線でつなぐ。 */
function SectionSystem() {
  const s = config.system;
  return (
    <div style={pad(KINARI)}>
      <Heading kicker={s.kicker} text={s.heading} />
      <p style={{ margin: "10px 0 0", fontSize: 13, lineHeight: 1.75, color: BODY }}>{nl(s.lead)}</p>
      <Img slot={s.photo} radius={6} style={{ marginTop: 16, width: "100%", height: 200 }} />
      <div style={{ position: "relative", marginTop: 16 }}>
        <span
          aria-hidden
          style={{ position: "absolute", left: 17, top: 18, bottom: 18, width: 1, background: SAKURA }}
        />
        {s.steps.map((step) => (
          <div key={step.num} style={{ display: "flex", gap: 14, alignItems: "flex-start", marginBottom: 12 }}>
            <span
              style={{
                position: "relative",
                flex: "0 0 auto",
                width: 35,
                height: 35,
                borderRadius: 999,
                background: "#FFFFFF",
                border: `1px solid ${SAKURA}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: MINCHO,
                fontSize: 13,
                color: SAKURA_DEEP,
              }}
            >
              {step.num}
            </span>
            <div style={{ paddingTop: 1 }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: SUMI, lineHeight: 1.45 }}>{step.title}</div>
              <div style={{ marginTop: 1, fontSize: 12.5, color: BODY, lineHeight: 1.6 }}>{step.body}</div>
            </div>
          </div>
        ))}
      </div>
      <p style={{ margin: "2px 0 0", paddingTop: 10, borderTop: `1px solid ${LINE}`, fontSize: 12, color: BODY }}>
        {s.note}
      </p>
    </div>
  );
}

/** 07 女性専用・完全個室。 */
function SectionPrivacy() {
  const p = config.privacy;
  return (
    <div style={band("#FFFFFF")}>
      <Img slot={p.photo} style={{ width: "100%", height: 290 }} />
      <div style={below}>
        <Heading kicker={p.kicker} text={p.heading} size={24} />
        <p style={{ margin: "12px 0 0", fontSize: 13.5, lineHeight: 1.8, color: BODY }}>{nl(p.lead)}</p>
        <div style={{ display: "flex", gap: 6, marginTop: 14 }}>
          {p.points.map((pt) => (
            <span
              key={pt}
              style={{
                padding: "6px 11px",
                borderRadius: 999,
                background: SAKURA_PALE,
                color: SAKURA_DEEP,
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              {pt}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/** 08 料金・キャンペーン。体験の特典 → 月額プラン → CTA。 */
function SectionPrice() {
  const p = config.price;
  const row = (label: string, was: string, now: string) => (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
      <span style={{ fontSize: 12.5, fontWeight: 700, color: SUMI, lineHeight: 1.45 }}>{label}</span>
      <span style={{ flex: "0 0 auto", display: "flex", alignItems: "baseline", gap: 6 }}>
        <s style={{ fontSize: 11.5, color: MUTED }}>{was}</s>
        <span style={{ fontSize: 11, color: MUTED }}>→</span>
        <span style={{ fontFamily: MINCHO, fontSize: 24, fontWeight: 700, color: SAKURA_DEEP }}>{now}</span>
      </span>
    </div>
  );
  return (
    <div style={pad(KINARI)}>
      <Heading kicker={p.kicker} text={p.heading} size={22} />
      <div
        style={{
          marginTop: 12,
          background: "#FFFFFF",
          borderRadius: 8,
          border: `1px solid ${SAKURA}`,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "6px 0",
            background: SAKURA_DEEP,
            color: "#FFFFFF",
            textAlign: "center",
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: "0.08em",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          {p.deadline}
        </div>
        <div style={{ padding: "10px 14px 12px", display: "grid", gap: 6 }}>
          {row(p.trial.label, p.trial.was, p.trial.now)}
          <div style={{ height: 1, background: LINE }} />
          {row(p.join.label, p.join.was, p.join.now)}
          <div style={{ fontSize: 11.5, color: SAKURA_DEEP, fontWeight: 700 }}>{p.join.extra}</div>
        </div>
      </div>

      <div style={{ marginTop: 12, background: "#FFFFFF", borderRadius: 8 }}>
        {p.plans.map((plan, i) => (
          <div
            key={plan.name}
            style={{
              display: "flex",
              alignItems: "center",
              padding: "9px 14px",
              borderTop: i === 0 ? "none" : `1px solid ${LINE}`,
            }}
          >
            <div style={{ flex: 1, fontSize: 13, fontWeight: 700, color: SUMI }}>
              {plan.name}
              {plan.badge && (
                <span
                  style={{
                    marginLeft: 6,
                    padding: "1px 6px",
                    borderRadius: 3,
                    background: SAKURA_PALE,
                    color: SAKURA_DEEP,
                    fontSize: 10,
                    verticalAlign: 2,
                  }}
                >
                  {plan.badge}
                </span>
              )}
            </div>
            <div style={{ textAlign: "right", lineHeight: 1.25 }}>
              <div style={{ color: SUMI }}>
                <span style={{ fontFamily: MINCHO, fontSize: 17, fontWeight: 700 }}>{plan.amount}</span>
                <span style={{ fontSize: 10.5, marginLeft: 2 }}>{plan.unit}</span>
              </div>
              <div style={{ fontSize: 10.5, color: MUTED }}>{plan.per}</div>
            </div>
          </div>
        ))}
      </div>
      <p style={{ margin: "8px 0 14px", fontSize: 10.5, lineHeight: 1.6, color: MUTED }}>{p.notes}</p>
      <Cta text={p.ctaText} height={52} location="body" section="price" />
    </div>
  );
}

/** 09 体験の流れ・よくある質問。 */
function SectionFlow() {
  const f = config.flow;
  return (
    <div style={pad("#FFFFFF")}>
      <Heading kicker={f.kicker} text={f.heading} size={22} />
      <div style={{ marginTop: 12 }}>
        {f.steps.map((step, i) => (
          <div
            key={step.title}
            style={{
              display: "flex",
              gap: 12,
              alignItems: "center",
              padding: "7px 12px",
              background: KINARI,
              borderRadius: 6,
              marginTop: i === 0 ? 0 : 6,
            }}
          >
            <span style={{ fontFamily: MINCHO, fontSize: 12, color: SAKURA_DEEP, letterSpacing: "0.08em" }}>
              STEP
              <br />
              <span style={{ fontSize: 19 }}>{i + 1}</span>
            </span>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: SUMI, lineHeight: 1.45 }}>{step.title}</div>
              <div style={{ fontSize: 12, color: BODY, lineHeight: 1.55 }}>{step.body}</div>
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: 14,
          fontFamily: MINCHO,
          fontSize: 17,
          fontWeight: 600,
          color: SUMI,
          letterSpacing: "0.04em",
        }}
      >
        {f.faqHeading}
      </div>
      <dl style={{ margin: "6px 0 0" }}>
        {f.faq.map((item) => (
          <div key={item.q} style={{ padding: "7px 0", borderBottom: `1px solid ${LINE}` }}>
            <dt style={{ fontSize: 13.5, fontWeight: 700, color: SUMI }}>
              <span style={{ fontFamily: MINCHO, color: SAKURA_DEEP, marginRight: 6 }}>Q.</span>
              {item.q}
            </dt>
            <dd style={{ margin: "3px 0 0", fontSize: 12.5, lineHeight: 1.6, color: BODY }}>
              <span style={{ fontFamily: MINCHO, color: MUTED, marginRight: 6 }}>A.</span>
              {item.a}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** 10 予約のご案内。写真＋締めの一言＋CTA＋店舗一覧。 */
function SectionClosing() {
  const c = config.closing;
  return (
    <div style={band(KINARI)}>
      <Img slot={c.photo} style={{ width: "100%", height: 230 }} />
      <div style={below}>
        <Heading kicker={c.kicker} text={c.heading} size={20} />
        <p style={{ margin: "8px 0 0", fontSize: 13, lineHeight: 1.7, color: BODY }}>{nl(c.lead)}</p>
        <div style={{ display: "flex", gap: 6, margin: "12px 0 14px" }}>
          {c.chips.map((chip) => (
            <span
              key={chip}
              style={{
                padding: "4px 9px",
                borderRadius: 999,
                background: "#FFFFFF",
                border: `1px solid ${SAKURA}`,
                color: SAKURA_DEEP,
                fontSize: 11.5,
                fontWeight: 700,
              }}
            >
              {chip}
            </span>
          ))}
        </div>
        <Cta text={c.ctaText} sub={c.ctaSub} height={56} location="body" section="closing" />
        <div
          id={STUDIOS_ID}
          style={{
            /* 追従ヘッダーの下に隠れない位置で止める。 */
            scrollMarginTop: 72,
            marginTop: 12,
            padding: "9px 12px",
            background: KINARI_DEEP,
            borderRadius: 6,
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 700, color: SUMI }}>{c.studiosLabel}</div>
          <p style={{ margin: "3px 0 0", fontSize: 11, fontWeight: 700, lineHeight: 1.6, color: SAKURA_DEEP }}>
            {nl(c.studiosNote)}
          </p>
          <p style={{ margin: "3px 0 0", fontSize: 10.5, lineHeight: 1.6, color: BODY }}>{c.studios}</p>
          {c.upcoming && (
            <p style={{ margin: "3px 0 0", fontSize: 10, lineHeight: 1.5, color: MUTED }}>{c.upcoming}</p>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * スマホ（768px以下）の画面下部に固定する予約バー。
 * 表示の切り替えと、フッターを隠さないためのキャンバス下端の余白を同じ media query で持つ。
 * 中身を LPCanvas で包むのは、幅と文字の拡大率を本体のキャンバスに揃えるため。
 */
const STICKY_CSS = `
.sakura-sticky { display: none; }
@media (max-width: 768px) {
  .sakura-sticky { display: block; position: fixed; left: 0; right: 0; bottom: 0; z-index: 20; }
  .sakura-canvas { padding-bottom: calc(${STICKY_H}px + env(safe-area-inset-bottom, 0px)); }
}
`;

function StickyBar() {
  return (
    <div className="sakura-sticky">
      <LPCanvas style={{ background: "#FFFFFF", borderTop: `1px solid ${LINE}`, boxSizing: "border-box" }}>
        <div style={{ padding: "7px 12px calc(7px + env(safe-area-inset-bottom, 0px))" }}>
          <a
            href={config.reserve.url}
            target="_blank"
            rel="noopener noreferrer"
            data-cta="sticky"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: STICKY_H - 15,
              background: SAKURA_DEEP,
              borderRadius: 6,
              color: "#FFFFFF",
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.04em",
              textDecoration: "none",
            }}
          >
            {config.sticky.text}
          </a>
        </div>
      </LPCanvas>
    </div>
  );
}

export default function Page() {
  const c = config;
  const sections = [
    <SectionFv key="fv" />,
    <SectionOffer key="offer" />,
    <SectionLesson key="lesson" />,
    <SectionWorry key="worry" />,
    <SectionReasons key="reasons" />,
    <SectionPersonal key="personal" />,
    <SectionSystem key="system" />,
    <SectionPrivacy key="privacy" />,
    <SectionPrice key="price" />,
    <SectionFlow key="flow" />,
    <SectionClosing key="closing" />,
  ];

  return (
    <LPShell clientSlug={c.slug} fallback={{ name: c.meta.title, status: c.status }}>
      <div
        style={{
          fontFamily: GOTHIC,
          color: SUMI,
          background: KINARI_DEEP,
          minHeight: "100vh",
          /* 長音符・小書き仮名が行頭に来ないよう禁則処理を厳密に。 */
          lineBreak: "strict",
        }}
      >
        <style>{STICKY_CSS}</style>
        <CtaTracker />
        <LPCanvas className="sakura-canvas" style={{ background: KINARI }} boxShadow="0 0 60px rgba(43,38,39,0.12)">
          {/* ヘッダーは上に追従させ、どこまで読んでも「体験予約」に手が届くようにする。 */}
          <header
            style={{
              position: "sticky",
              top: 0,
              zIndex: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "9px 14px 8px",
              background: "#FFFFFF",
              borderBottom: `1px solid ${LINE}`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <SakuraMark size={22} />
              <div style={{ lineHeight: 1.25 }}>
                <div
                  style={{
                    fontFamily: MINCHO,
                    fontSize: 18,
                    fontWeight: 700,
                    letterSpacing: "0.18em",
                    color: SUMI,
                  }}
                >
                  {c.header.brand}
                </div>
                <div style={{ fontSize: 9.5, letterSpacing: "0.04em", color: BODY }}>{c.header.brandSub}</div>
              </div>
            </div>
            <a
              href={c.reserve.url}
              data-cta="header"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "flex",
                alignItems: "center",
                height: 34,
                padding: "0 16px",
                borderRadius: 999,
                border: `1px solid ${SAKURA_DEEP}`,
                color: SAKURA_DEEP,
                fontSize: 12.5,
                fontWeight: 700,
                letterSpacing: "0.06em",
                textDecoration: "none",
              }}
            >
              {c.header.ctaText}
            </a>
          </header>

          {sections.map((node, i) => (
            <section key={i} aria-label={c.sectionLabels[i]}>
              {node}
            </section>
          ))}

          <footer style={{ padding: "18px 0 22px", textAlign: "center", background: KINARI }}>
            <p style={{ margin: 0, fontSize: 10.5, color: MUTED }}>
              © {new Date().getFullYear()} SAKURA
            </p>
          </footer>
        </LPCanvas>
        <StickyBar />
      </div>
    </LPShell>
  );
}
