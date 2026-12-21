import type { CSSProperties, ReactNode } from "react";
import ImageSlot from "@/components/ImageSlot";
import TelLink from "./TelLink";
import { content as c } from "./config";

/**
 * Masterpiece ReST の2本のLP（`masterpiece-rest` / `masterpiece-rest-shindan`）で共有する部品。
 * ABテストで「診断の有無」以外の差を出さないため、同じセクションを同じ部品で組む。
 *
 * デザインの基準（指示書 9）:
 *   - 配色は公式HP・旧LPのネイビー × ゴールド × 白。ゴールドは線と小さな強調だけに使い、
 *     白地の文字にはコントラストの取れる深いゴールド（GOLD_TEXT）を使う。
 *   - 見出しは明朝、本文はゴシック。グラデーション・影・角丸カード・ピル型バッジ・英字の小見出しは使わない。
 *     面の切り替え（白／生成り／ネイビー）と1pxの罫線で区切る。
 *   - 写真は公式HPとGoogleドライブの実写のみ（人物写真はスタジオで撮影されたもの）。
 *   - 医学的な効果を約束する表現は書かない（指示書 11）。
 *   - 幅390pxの1枚のキャンバス（LPCanvas）。vw/vh は使わない（CLAUDE.md §16-17）。
 */

import {
  BODY, BTN, GOLD, GOLD_ON_NAVY, GOLD_TEXT, GOTHIC, INK, IVORY, LINE, MINCHO, MUTED, NAVY, PAGE_BG, WHITE,
} from "./tokens";

export * from "./tokens";

const PAD = 22;

/** "\n" 区切りを改行にする。 */
export function nl(text: string): ReactNode {
  return text.split("\n").map((p, i, arr) => (
    <span key={i}>
      {p}
      {i < arr.length - 1 && <br />}
    </span>
  ));
}

/* ── small building blocks ───────────────────────────────────── */

export function Section({
  id,
  bg = WHITE,
  children,
  style,
}: {
  id?: string;
  bg?: string;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <section id={id} style={{ background: bg, padding: `52px ${PAD}px`, scrollMarginTop: 8, ...style }}>
      {children}
    </section>
  );
}

export function Heading({ children, color = NAVY, align = "left" }: { children: ReactNode; color?: string; align?: "left" | "center" }) {
  return (
    <h2
      style={{
        margin: 0,
        fontFamily: MINCHO,
        fontWeight: 600,
        fontSize: 24,
        lineHeight: 1.5,
        letterSpacing: "0.02em",
        color,
        textAlign: align,
      }}
    >
      {children}
    </h2>
  );
}

export function Lead({ children, color = BODY, style }: { children: ReactNode; color?: string; style?: CSSProperties }) {
  return <p style={{ margin: "16px 0 0", fontSize: 15, lineHeight: 1.9, color, ...style }}>{children}</p>;
}

/** CTAボタン。地は金、文字は紺。影もグラデもつけない。 */
export function CtaButton({
  href,
  label,
  cta,
  variant = "primary",
  style,
}: {
  href: string;
  label: string;
  /** 計測用のボタン位置（data-cta）。 */
  cta: string;
  variant?: "primary" | "outline" | "outlineOnNavy";
  style?: CSSProperties;
}) {
  const v: Record<string, CSSProperties> = {
    primary: { background: BTN, color: NAVY, border: `1px solid ${BTN}` },
    outline: { background: WHITE, color: NAVY, border: `1px solid ${NAVY}` },
    outlineOnNavy: { background: "transparent", color: WHITE, border: `1px solid ${GOLD_ON_NAVY}` },
  };
  return (
    <a
      href={href}
      data-cta={cta}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        minHeight: 58,
        padding: "0 18px",
        borderRadius: 4,
        fontSize: 17,
        fontWeight: 700,
        letterSpacing: "0.04em",
        textDecoration: "none",
        ...v[variant],
        ...style,
      }}
    >
      {label}
      <span aria-hidden style={{ fontSize: 15 }}>→</span>
    </a>
  );
}

/** 90分体験の価格表示（紺地の上で使う）。 */
export function TrialPrice({ size = "large" }: { size?: "large" | "small" }) {
  const big = size === "large";
  return (
    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 10, color: WHITE }}>
      <span style={{ fontFamily: MINCHO, fontSize: big ? 20 : 17, fontWeight: 600 }}>{c.trial.label}</span>
      <span style={{ fontFamily: MINCHO, fontSize: big ? 50 : 38, fontWeight: 700, lineHeight: 1, color: GOLD_ON_NAVY, letterSpacing: "0.01em" }}>
        {c.trial.price}
      </span>
      <span style={{ fontSize: big ? 18 : 15, fontWeight: 700, marginLeft: -6 }}>
        {c.trial.unit}
        <span style={{ fontSize: big ? 12 : 11, fontWeight: 500 }}>{c.trial.tax}</span>
      </span>
    </div>
  );
}

/** 紺地の体験オファー面（FV・最終CTAで使う）。 */
export function OfferPanel({ cta, children }: { cta: string; children?: ReactNode }) {
  return (
    <div style={{ background: NAVY, padding: `26px ${PAD}px 28px`, color: WHITE, textAlign: "center" }}>
      <TrialPrice />
      <p style={{ margin: "12px 0 0", fontSize: 14.5, fontWeight: 700, letterSpacing: "0.02em" }}>{c.trial.detail}</p>
      <CtaButton href="#form" label={c.cta} cta={cta} style={{ marginTop: 20 }} />
      <p style={{ margin: "14px 0 0", fontSize: 12.5, lineHeight: 1.8, color: "rgba(255,255,255,0.82)", textAlign: "left" }}>
        ※{c.trial.formatNote}
      </p>
      {children}
    </div>
  );
}

/* ── header / footer ─────────────────────────────────────────── */

export function Header() {
  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: `10px ${PAD - 6}px`,
        background: WHITE,
        borderBottom: `1px solid ${LINE}`,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={c.logo} alt={c.brand} width={34} height={40} style={{ display: "block", width: 34, height: 40 }} />
      <div style={{ lineHeight: 1.3, flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: MINCHO, fontSize: 16, fontWeight: 700, color: NAVY, letterSpacing: "0.04em" }}>{c.brand}</div>
        <div style={{ fontSize: 10.5, color: MUTED, letterSpacing: "0.02em" }}>{c.brandSub}</div>
      </div>
      <div
        style={{
          flexShrink: 0,
          background: NAVY,
          color: WHITE,
          fontSize: 11,
          fontWeight: 700,
          lineHeight: 1.35,
          padding: "6px 8px",
          borderRadius: 2,
          textAlign: "center",
        }}
      >
        名古屋駅
        <br />
        <span style={{ color: GOLD_ON_NAVY }}>徒歩1分</span>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer style={{ background: NAVY, padding: `28px ${PAD}px 30px`, textAlign: "center", color: "rgba(255,255,255,0.8)" }}>
      <div style={{ fontFamily: MINCHO, fontSize: 17, fontWeight: 700, color: WHITE, letterSpacing: "0.06em" }}>{c.brand}</div>
      <p style={{ margin: "6px 0 0", fontSize: 11.5 }}>{c.brandSub}</p>
      <p style={{ margin: "14px 0 0", fontSize: 11 }}>© Masterpiece ReST</p>
    </footer>
  );
}

/* ── sections ────────────────────────────────────────────────── */

function CheckList({ items, bg = WHITE }: { items: string[]; bg?: string }) {
  return (
    <ul style={{ listStyle: "none", margin: "24px 0 0", padding: 0, borderTop: `1px solid ${LINE}` }}>
      {items.map((t) => (
        <li
          key={t}
          style={{
            display: "flex",
            gap: 12,
            alignItems: "flex-start",
            padding: "15px 4px",
            borderBottom: `1px solid ${LINE}`,
            background: bg,
            fontSize: 15,
            fontWeight: 500,
            lineHeight: 1.65,
            color: INK,
          }}
        >
          <span
            aria-hidden
            style={{
              flexShrink: 0,
              width: 20,
              height: 20,
              marginTop: 3,
              border: `1.5px solid ${NAVY}`,
              borderRadius: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 13,
              fontWeight: 700,
              color: GOLD_TEXT,
            }}
          >
            ✓
          </span>
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

export function WorriesSection() {
  return (
    <Section bg={IVORY}>
      <Heading>{c.worries.heading}</Heading>
      <CheckList items={c.worries.items} bg={IVORY} />
      <Lead>
        どれかひとつでも当てはまる方は、運動の量よりも先に、
        <strong style={{ color: NAVY }}>姿勢や身体の使い方</strong>
        から見直してみませんか。
      </Lead>
    </Section>
  );
}

export function RecommendSection({ id }: { id?: string }) {
  return (
    <Section id={id}>
      <Heading>{nl(c.recommend.heading)}</Heading>
      <CheckList items={c.recommend.items} />
    </Section>
  );
}

export function TrialSection({ id = "trial", ctaPosition }: { id?: string; ctaPosition: string }) {
  return (
    <Section id={id} bg={IVORY} style={{ paddingLeft: 0, paddingRight: 0 }}>
      <div style={{ padding: `0 ${PAD}px` }}>
        <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: GOLD_TEXT, letterSpacing: "0.06em" }}>
          {c.trial.label}のご案内
        </p>
        <div style={{ marginTop: 10 }}>
          <Heading>{nl(c.trial.heading)}</Heading>
        </div>
      </div>
      <ImageSlot
        src={c.trial.image.src}
        alt={c.trial.image.alt}
        loading="lazy"
        objectPosition="50% 30%"
        style={{ width: "100%", aspectRatio: "3 / 2", marginTop: 24 }}
      />
      <div style={{ padding: `0 ${PAD}px` }}>
        <div style={{ marginTop: 24, background: WHITE, border: `1px solid ${LINE}` }}>
          <p style={{ margin: 0, padding: "12px 16px", background: NAVY, color: WHITE, fontSize: 14, fontWeight: 700 }}>
            体験の内容
          </p>
          <ol style={{ listStyle: "none", margin: 0, padding: "4px 16px" }}>
            {c.trial.items.map((t, i) => (
              <li
                key={t}
                style={{
                  display: "flex",
                  gap: 12,
                  alignItems: "baseline",
                  padding: "13px 0",
                  borderBottom: i < c.trial.items.length - 1 ? `1px solid ${LINE}` : "none",
                  fontSize: 15,
                  fontWeight: 700,
                  color: INK,
                  lineHeight: 1.6,
                }}
              >
                <span style={{ fontFamily: MINCHO, fontSize: 18, color: GOLD_TEXT, flexShrink: 0 }}>{i + 1}</span>
                {t}
              </li>
            ))}
          </ol>
        </div>
        <ul style={{ margin: "20px 0 0", padding: 0, listStyle: "none" }}>
          {c.trial.points.map((t) => (
            <li key={t} style={{ position: "relative", paddingLeft: 16, fontSize: 14.5, lineHeight: 1.9, color: BODY }}>
              <span aria-hidden style={{ position: "absolute", left: 0, color: GOLD_TEXT }}>・</span>
              {t}
            </li>
          ))}
        </ul>
        <div style={{ marginTop: 24, background: NAVY, padding: "22px 18px 22px" }}>
          <TrialPrice size="small" />
          <p style={{ margin: "8px 0 0", textAlign: "center", fontSize: 13.5, fontWeight: 700, color: WHITE }}>{c.trial.detail}</p>
          <CtaButton href="#form" label={c.cta} cta={ctaPosition} style={{ marginTop: 16 }} />
        </div>
        <p
          style={{
            margin: "16px 0 0",
            padding: "14px 16px",
            border: `1px solid ${NAVY}`,
            background: WHITE,
            fontSize: 14,
            lineHeight: 1.8,
            color: INK,
          }}
        >
          <strong style={{ color: NAVY }}>体験と通常レッスンの違い</strong>
          <br />
          {c.trial.formatNote}
        </p>
      </div>
    </Section>
  );
}

export function FeaturesSection({ id = "features" }: { id?: string }) {
  return (
    <Section id={id} style={{ paddingLeft: 0, paddingRight: 0 }}>
      <div style={{ padding: `0 ${PAD}px` }}>
        <Heading>{c.features.heading}</Heading>
        <Lead>{c.features.lead}</Lead>
      </div>
      {c.features.items.map((f) => (
        <div key={f.num} style={{ marginTop: 36 }}>
          <ImageSlot src={f.image.src} alt={f.image.alt} loading="lazy" style={{ width: "100%", aspectRatio: "16 / 10" }} />
          <div style={{ padding: `18px ${PAD}px 0` }}>
            <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
              <span style={{ fontFamily: MINCHO, fontSize: 26, fontWeight: 700, lineHeight: 1.2, color: GOLD }}>{f.num}</span>
              <h3 style={{ margin: 0, fontFamily: MINCHO, fontSize: 19, fontWeight: 700, lineHeight: 1.55, color: NAVY }}>{nl(f.title)}</h3>
            </div>
            <p style={{ margin: "12px 0 0", fontSize: 15, lineHeight: 1.9, color: BODY }}>{f.body}</p>
            {f.note && <p style={{ margin: "8px 0 0", fontSize: 12.5, color: MUTED }}>※{f.note}</p>}
          </div>
        </div>
      ))}
    </Section>
  );
}

export function CompareSection() {
  return (
    <Section bg={IVORY}>
      <Heading>{c.compare.heading}</Heading>
      <Lead>{c.compare.lead}</Lead>
      <table style={{ width: "100%", marginTop: 22, borderCollapse: "collapse", background: WHITE, border: `1px solid ${NAVY}` }}>
        <thead>
          <tr>
            <th
              colSpan={2}
              style={{ padding: "12px 14px", background: NAVY, color: WHITE, fontFamily: MINCHO, fontSize: 16, fontWeight: 700, textAlign: "center" }}
            >
              Masterpiece ReSTの特徴
            </th>
          </tr>
        </thead>
        <tbody>
          {c.compare.rows.map((r, i) => (
            <tr key={r.label} style={{ borderTop: i === 0 ? "none" : `1px solid ${LINE}` }}>
              <th
                scope="row"
                style={{
                  width: 98,
                  padding: "16px 8px 16px 12px",
                  whiteSpace: "nowrap",
                  background: "#EFEBE1",
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: NAVY,
                  textAlign: "left",
                  verticalAlign: "middle",
                }}
              >
                {r.label}
              </th>
              <td style={{ padding: "16px 12px", fontSize: 14.5, fontWeight: 700, lineHeight: 1.6, color: INK }}>{r.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  );
}

export function FormatSection() {
  return (
    <Section>
      <Heading>{c.format.heading}</Heading>
      <Lead>{c.format.lead}</Lead>
      <ol style={{ listStyle: "none", margin: "26px 0 0", padding: 0 }}>
        {c.format.steps.map((s, i) => (
          <li key={s.title} style={{ display: "flex", gap: 14 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
              <span
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: "50%",
                  background: i === 0 ? BTN : NAVY,
                  color: i === 0 ? NAVY : WHITE,
                  fontFamily: MINCHO,
                  fontSize: 16,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {i + 1}
              </span>
              {i < c.format.steps.length - 1 && <span style={{ width: 1, flex: 1, background: NAVY, opacity: 0.35, margin: "4px 0" }} />}
            </div>
            <div style={{ paddingBottom: i < c.format.steps.length - 1 ? 24 : 0, paddingTop: 4 }}>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: GOLD_TEXT, letterSpacing: "0.04em" }}>{s.tag}</span>
              <h3 style={{ margin: "2px 0 0", fontSize: 17, fontWeight: 700, lineHeight: 1.5, color: NAVY }}>{s.title}</h3>
              <p style={{ margin: "6px 0 0", fontSize: 14.5, lineHeight: 1.85, color: BODY }}>{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <ImageSlot
        src={c.format.image.src}
        alt={c.format.image.alt}
        loading="lazy"
        style={{ width: "100%", aspectRatio: "3 / 2", marginTop: 28 }}
      />
    </Section>
  );
}

export function ChoiceSection({ id = "choice" }: { id?: string }) {
  return (
    <Section id={id} bg={NAVY} style={{ color: WHITE }}>
      <Heading color={WHITE}>{nl(c.choice.heading)}</Heading>
      <Lead color="rgba(255,255,255,0.88)">{c.choice.lead}</Lead>
      <div style={{ marginTop: 24 }}>
        {c.choice.items.map((it) => (
          <div key={it.title} style={{ padding: "18px 0", borderTop: `1px solid rgba(217,190,122,0.45)` }}>
            <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 700, lineHeight: 1.6, color: GOLD_ON_NAVY }}>{it.title}</h3>
            <p style={{ margin: "8px 0 0", fontSize: 14.5, lineHeight: 1.85, color: "rgba(255,255,255,0.9)" }}>{it.body}</p>
          </div>
        ))}
        <div style={{ borderTop: `1px solid rgba(217,190,122,0.45)` }} />
      </div>
      <p style={{ margin: "20px 0 0", fontSize: 14.5, lineHeight: 1.85, color: WHITE, fontWeight: 700 }}>{c.choice.outro}</p>
    </Section>
  );
}

export function StudioSection({ slug }: { slug: string }) {
  const s = c.studio;
  const rows: { label: string; value: ReactNode }[] = [
    { label: "住所", value: nl(s.address) },
    { label: "アクセス", value: s.stations.map((t) => <span key={t} style={{ display: "block" }}>{t}</span>) },
    { label: "営業時間", value: s.hours },
    { label: "定休日", value: s.closed },
    { label: "電話", value: <TelLink slug={slug} tel={s.tel} /> },
  ];
  return (
    <Section id="access" bg={IVORY} style={{ paddingLeft: 0, paddingRight: 0 }}>
      <div style={{ padding: `0 ${PAD}px` }}>
        <Heading>{s.heading}</Heading>
        <p style={{ margin: "10px 0 0", fontSize: 15, fontWeight: 700, color: INK }}>{s.name}</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 3, marginTop: 20 }}>
        {s.photos.map((p, i) => (
          <ImageSlot
            key={p.src}
            src={p.src}
            alt={p.alt}
            loading="lazy"
            style={i === 0 ? { gridColumn: "1 / 3", aspectRatio: "16 / 10" } : { aspectRatio: "4 / 3" }}
          />
        ))}
      </div>
      <dl style={{ margin: `22px ${PAD}px 0`, borderTop: `1px solid ${LINE}` }}>
        {rows.map((r) => (
          <div key={r.label} style={{ display: "flex", gap: 12, padding: "13px 0", borderBottom: `1px solid ${LINE}` }}>
            <dt style={{ width: 70, flexShrink: 0, fontSize: 13.5, fontWeight: 700, color: NAVY }}>{r.label}</dt>
            <dd style={{ margin: 0, fontSize: 14, lineHeight: 1.75, color: INK }}>{r.value}</dd>
          </div>
        ))}
      </dl>
      <p style={{ margin: `10px ${PAD}px 0`, fontSize: 12.5, color: MUTED }}>※{s.parking}</p>
      <div style={{ margin: `20px ${PAD}px 0`, border: `1px solid ${LINE}` }}>
        <iframe
          title="Masterpiece ReST の地図"
          src={s.mapEmbed}
          width="100%"
          height="260"
          style={{ border: 0, display: "block" }}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    </Section>
  );
}

/** 最終CTA見出し＋オファー（フォームの直前）。 */
export function ClosingHead({ children }: { children?: ReactNode }) {
  return (
    <div style={{ background: NAVY, padding: `48px ${PAD}px 30px`, color: WHITE }}>
      <h2 style={{ margin: 0, fontFamily: MINCHO, fontWeight: 600, fontSize: 23, lineHeight: 1.6, textAlign: "center" }}>
        {nl(c.closing.heading)}
      </h2>
      <div style={{ marginTop: 22, paddingTop: 22, borderTop: `1px solid rgba(217,190,122,0.45)` }}>
        <TrialPrice />
        <p style={{ margin: "10px 0 0", textAlign: "center", fontSize: 14.5, fontWeight: 700 }}>{c.trial.detail}</p>
      </div>
      {children}
    </div>
  );
}

/** フォームの外枠。LPForm 本体は各 page.tsx が置く（CIの LPForm 必須チェックのため）。 */
export function FormFrame({ slug, children, note }: { slug: string; children: ReactNode; note?: ReactNode }) {
  return (
    <section id="form" style={{ background: IVORY, padding: `36px ${PAD}px 48px`, scrollMarginTop: 8 }}>
      <h2 style={{ margin: 0, fontFamily: MINCHO, fontSize: 22, fontWeight: 600, color: NAVY, textAlign: "center" }}>{c.form.heading}</h2>
      <p style={{ margin: "12px 0 0", fontSize: 14, lineHeight: 1.8, color: BODY }}>{c.form.lead}</p>
      {note}
      <div style={{ marginTop: 20, background: WHITE, border: `1px solid ${LINE}`, padding: "22px 16px 24px" }}>{children}</div>
      <p style={{ margin: "18px 0 0", fontSize: 13, lineHeight: 1.8, color: BODY }}>
        お電話でのお申し込み：<TelLink slug={slug} tel={c.studio.tel} />
        <br />
        <span style={{ fontSize: 12, color: MUTED }}>レッスン中はお電話に出られない場合があります。</span>
      </p>
    </section>
  );
}

export const formProps = {
  accent: NAVY,
  submitLabel: c.form.submitLabel,
  submitStyle: { background: BTN, color: NAVY, boxShadow: "none", borderRadius: 4 } as CSSProperties,
  disclaimer: nl(c.form.disclaimer),
};

export const stickyProps = {
  buttonText: c.cta,
  anchor: "#form",
  // 追従バーのボタン文字は白固定（StickyFooterCTA）なので、金ではなく紺の地にする。
  buttonGradient: NAVY,
  shadowColor: "rgba(10,11,54,0.18)",
  borderColor: "rgba(10,11,54,0.18)",
};

export function StickyOffer() {
  return (
    <span style={{ fontSize: 14, fontWeight: 700, color: NAVY }}>
      {c.trial.label} <span style={{ fontSize: 18, color: GOLD_TEXT }}>{c.trial.price}</span>
      {c.trial.unit}
      <span style={{ fontSize: 11 }}>{c.trial.tax}</span>
      <span style={{ fontSize: 12, fontWeight: 500, color: BODY }}>｜マンツーマン＋整体</span>
    </span>
  );
}
