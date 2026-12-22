import LPShell from "@/components/LPShell";
import LPCanvas from "@/components/LPCanvas";
import config from "./config";

/* EAGLE BASE サンクスページ — 体験予約の受付完了と、当日の持ち物のご案内。
   文言はLP本体（体験の内容・FAQの持ち物）に書いた事実だけ。 */
const MAIN = "#111111";
const ROSE = "#D7141B";
const ROSE_SOFT = "#ED1D24";
const PALE = "#F4F4F4";
const DIM = "#666666";
const LINE = "#E5E5E5";
const CTA_GRAD = `linear-gradient(135deg, ${ROSE_SOFT} 0%, ${ROSE} 100%)`;
const fontMincho = "'Shippori Mincho', serif";
const fontSans = "'Noto Sans JP', sans-serif";

export default function ThanksPage() {
  const c = config;
  return (
    <LPShell clientSlug={c.slug} fallback={{ name: c.meta.title, status: c.status }}>
      <div style={{ fontFamily: fontSans, background: "#EBEBEB", minHeight: "100vh", color: "#222222" }}>
        <LPCanvas background="#FFFFFF" style={{ minHeight: "100%", display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", padding: "12px 18px", borderBottom: `1px solid ${LINE}` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.header.logo} alt={c.header.brand} style={{ display: "block", height: 30, width: "auto" }} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "48px 26px 44px", textAlign: "center" }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: "50%",
                background: CTA_GRAD,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 30,
                color: "#FFFFFF",
                boxShadow: "0 10px 26px rgba(215,20,27,0.32)",
              }}
            >
              ✓
            </div>
            <p style={{ fontFamily: fontMincho, fontSize: 22, fontWeight: 600, letterSpacing: "0.06em", margin: "24px 0 0", color: MAIN }}>
              ご予約ありがとうございます
            </p>
            <p style={{ fontSize: 13, lineHeight: 2, color: DIM, margin: "16px 0 0" }}>
              体験のお申し込みを受け付けました。
              <br />
              担当より順次ご連絡いたしますので、
              <br />
              今しばらくお待ちください。
            </p>

            <div style={{ width: "100%", marginTop: 32, background: PALE, borderRadius: 14, padding: "20px 22px", textAlign: "left" }}>
              <p style={{ margin: 0, fontSize: 12.5, fontWeight: 700, color: MAIN }}>体験の内容</p>
              <p style={{ margin: "6px 0 0", fontSize: 12.5, lineHeight: 1.9 }}>
                <span style={{ color: ROSE, fontWeight: 700 }}>◎</span> パーソナル1回＋マシンピラティス1回
                <br />
                <span style={{ color: ROSE, fontWeight: 700 }}>◎</span> 計2回で1,000円（税込）
              </p>
              <p style={{ margin: "16px 0 0", fontSize: 12.5, fontWeight: 700, color: MAIN }}>当日の持ち物</p>
              <p style={{ margin: "6px 0 0", fontSize: 12.5, lineHeight: 1.9 }}>運動のできる服装、シューズ、お飲み物をお持ちください。</p>
              <p style={{ margin: "8px 0 0", fontSize: 11, lineHeight: 1.7, color: DIM }}>
                ※体験当日にご入会され、クレジットカードでお支払いされる方はカードもお持ちください。
              </p>
            </div>

            <a
              href={`/${c.slug}`}
              style={{
                marginTop: 32,
                display: "inline-block",
                padding: "14px 32px",
                borderRadius: 999,
                border: `1.5px solid ${ROSE}`,
                color: ROSE,
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: "0.04em",
                textDecoration: "none",
              }}
            >
              トップページに戻る
            </a>
          </div>

          <footer style={{ marginTop: "auto", padding: "18px 22px 24px", background: MAIN, textAlign: "center" }}>
            <p style={{ margin: 0, fontFamily: fontMincho, fontSize: 12, letterSpacing: "0.1em", color: "#FFFFFF" }}>© {c.header.brand}</p>
          </footer>
        </LPCanvas>
      </div>
    </LPShell>
  );
}
