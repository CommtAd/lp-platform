import type { ReactNode } from "react";
import LPShell from "@/components/LPShell";
import LPCanvas from "@/components/LPCanvas";
import config from "./config";

/**
 * Pilates SAKURA 新宿三丁目店（リニューアル版LP）のサンクスページ。
 *
 * 予約フォーム（LPForm）の送信成功後に `thanksHref` でここへ遷移する。
 * CVイベントは送信時に LPForm が撃ち済みなので、このページでは何も撃たない（現状LPと同じ）。
 * 中身も現状LP（sakura-shinjuku-sanchome2/thanks.tsx）と同じ「受付完了 → 特典の再確認 → 店舗情報」。
 * 配色・書体はLP本体（page.tsx）に揃えている。
 */
const INK = "#2E2628";
const DIM = "#64575A";
const MAIN = "#4E3439";
const ROSE = "#C2486A";
const ROSE_DEEP = "#B03C5E";
const PALE = "#FFF0F2";
const LINE = "#F0DDE1";
const fontMincho = "'Shippori Mincho', 'Hiragino Mincho ProN', serif";

function nl(text: string): ReactNode {
  return text.split("\n").map((p, i, arr) => (
    <span key={i}>
      {p}
      {i < arr.length - 1 && <br />}
    </span>
  ));
}

export default function ThanksPage() {
  const c = config;
  return (
    <LPShell clientSlug={c.slug} fallback={{ name: c.meta.title, status: c.status }}>
      <div style={{ fontFamily: "'Noto Sans JP', sans-serif", background: "#F3E8EA", minHeight: "100vh", color: INK, lineBreak: "strict" }}>
        <LPCanvas background="#FFFFFF" boxShadow="0 0 30px rgba(78,52,57,0.10)">
          <header style={{ padding: "12px 18px", display: "flex", justifyContent: "center" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.header.logo} alt={c.header.brand} width={50} height={40} style={{ display: "block", height: 40, width: "auto" }} />
          </header>

          <main>
            <section style={{ background: PALE, padding: "40px 22px 40px", textAlign: "center" }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 700, letterSpacing: "0.1em", color: ROSE_DEEP }}>送信が完了しました</p>
              <h1 style={{ margin: "8px 0 0", fontFamily: fontMincho, fontSize: 24, fontWeight: 700, letterSpacing: "0.04em" }}>{c.form.thanks.heading}</h1>
              <p style={{ margin: "14px 0 0", fontSize: 14.5, lineHeight: 1.9, color: DIM }}>{nl(c.form.thanks.body)}</p>
            </section>

            <section style={{ padding: "36px 22px 10px" }}>
              <h2 style={{ margin: 0, textAlign: "center", fontFamily: fontMincho, fontSize: 20, fontWeight: 700 }}>体験当日に受けられる特典</h2>
              <p style={{ margin: "6px 0 0", textAlign: "center", fontSize: 13, fontWeight: 700, color: ROSE_DEEP }}>{c.campaign.ribbonJa}</p>
              <div style={{ marginTop: 16, border: `1px solid ${LINE}`, borderRadius: 4, padding: "2px 16px" }}>
                {c.campaign.perks.map((p, i) => (
                  <div key={p.no} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0", borderTop: i ? `1px solid ${LINE}` : "none" }}>
                    <span style={{ fontFamily: fontMincho, fontSize: 16, fontWeight: 700 }}>{p.name}</span>
                    <span style={{ fontFamily: fontMincho, fontWeight: 700, color: ROSE }}>
                      <span style={{ fontSize: p.unit ? 30 : 18 }}>{p.value}</span>
                      {p.unit && <span style={{ fontSize: 15, marginLeft: 2 }}>{p.unit}</span>}
                    </span>
                  </div>
                ))}
              </div>
              {c.perkNotes.map((n) => (
                <p key={n} style={{ margin: "8px 0 0", fontSize: 11.5, lineHeight: 1.7, color: DIM }}>
                  {n}
                </p>
              ))}
            </section>

            <section style={{ padding: "26px 22px 36px" }}>
              <h2 style={{ margin: 0, textAlign: "center", fontFamily: fontMincho, fontSize: 20, fontWeight: 700 }}>{c.access.heading}</h2>
              <dl style={{ margin: "14px 0 0", fontSize: 13.5 }}>
                {[
                  { label: "店舗名", value: c.access.name },
                  { label: "住所", value: c.access.address },
                  { label: "アクセス", value: c.access.station },
                  { label: "営業時間", value: "8:00〜21:30" },
                ].map((r) => (
                  <div key={r.label} style={{ display: "flex", gap: 12, padding: "10px 0", borderTop: `1px solid ${LINE}` }}>
                    <dt style={{ width: 72, flexShrink: 0, fontWeight: 700, color: ROSE_DEEP }}>{r.label}</dt>
                    <dd style={{ margin: 0, lineHeight: 1.7 }}>{r.value}</dd>
                  </div>
                ))}
              </dl>
              <p style={{ margin: "12px 0 0", fontSize: 12.5, lineHeight: 1.8, color: DIM }}>
                前のお客様がいらっしゃる場合があるため、予約時間ちょうどにお越しください。体験時はウェアと靴下を無料でお貸しします。
              </p>
              <div style={{ textAlign: "center", marginTop: 26 }}>
                <a
                  href={`/${c.slug}`}
                  style={{
                    display: "inline-block",
                    padding: "13px 34px",
                    borderRadius: 999,
                    border: `1.5px solid ${ROSE}`,
                    color: ROSE_DEEP,
                    fontSize: 14,
                    fontWeight: 700,
                    letterSpacing: "0.06em",
                    textDecoration: "none",
                  }}
                >
                  トップページに戻る
                </a>
              </div>
            </section>
          </main>

          <footer style={{ background: MAIN, padding: "24px 22px 28px", textAlign: "center" }}>
            {c.footer.lines.map((l, i) => (
              <p key={l} style={{ margin: i ? "4px 0 0" : 0, fontSize: i ? 11.5 : 15, fontFamily: i ? undefined : fontMincho, fontWeight: i ? 400 : 700, color: i ? "rgba(255,255,255,0.78)" : "#FFFFFF", lineHeight: 1.8 }}>
                {l}
              </p>
            ))}
          </footer>
        </LPCanvas>
      </div>
    </LPShell>
  );
}
