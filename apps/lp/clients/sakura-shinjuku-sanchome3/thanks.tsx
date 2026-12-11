import LPShell from "@/components/LPShell";
import LPCanvas from "@/components/LPCanvas";
import config from "./config";
import { BODY, INK, LINE, MUTED, OFF, PALE, ROSE_INK, SANS, SERIF, SERIF_CSS, SakuraMark, nl } from "./page";

/**
 * 予約フォーム送信後のページ（/sakura-shinjuku-sanchome3/thanks）。
 *
 * フォーム送信だけでは hacomono の予約は確定しない（店舗が受付後に hacomono へ登録する運用）。
 * そのため「予約完了」ではなく「予約リクエストの受付」と書き、確定連絡を待ってもらう。
 * CVイベントは送信時に LPForm が撃ち済みなので、このページでは何も撃たない。
 */
export default function ThanksPage() {
  const c = config;
  return (
    <LPShell clientSlug={c.slug} fallback={{ name: c.meta.title, status: c.status }}>
      <link rel="stylesheet" href={SERIF_CSS} precedence="default" />
      <div style={{ fontFamily: SANS, color: INK, background: "#F1E6E8", minHeight: "100vh", lineBreak: "strict" }}>
        <LPCanvas style={{ background: "#FFFFFF" }} boxShadow="0 0 40px rgba(120,70,85,0.12)">
          <header style={{ display: "flex", alignItems: "center", gap: 8, padding: "16px 24px" }}>
            <SakuraMark size={22} />
            <span style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 22, letterSpacing: "0.16em" }}>{c.brand.name}</span>
            <span style={{ fontSize: 12, color: MUTED, marginLeft: 4 }}>{c.brand.store}</span>
          </header>

          <main style={{ padding: "40px 24px 56px" }}>
            <p style={{ margin: 0, fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 18, color: ROSE_INK, letterSpacing: "0.06em" }}>
              Thank you
            </p>
            <h1 style={{ margin: "8px 0 0", fontSize: 25, fontWeight: 700, lineHeight: 1.5, letterSpacing: "0.04em" }}>
              ご予約のお申し込みを
              <br />
              受け付けました
            </h1>
            <p style={{ margin: "18px 0 0", fontSize: 16, lineHeight: 1.9, color: BODY }}>
              {nl("お申し込みいただき、ありがとうございます。\nまだ予約は確定していません。")}
            </p>

            <div style={{ marginTop: 28, background: PALE, padding: "20px 18px" }}>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>このあとの流れ</h2>
              <ol style={{ margin: "12px 0 0", paddingLeft: 22, fontSize: 15, lineHeight: 1.85, color: INK }}>
                <li>店舗でご希望日時の空き状況を確認します。</li>
                <li>担当より、予約確定のご連絡をいたします。</li>
                <li>ご連絡をもって、ご予約の確定となります。</li>
              </ol>
            </div>

            <div style={{ marginTop: 28 }}>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>体験当日について</h2>
              <ul style={{ margin: "12px 0 0", paddingLeft: 22, fontSize: 15, lineHeight: 1.85, color: BODY }}>
                <li>予約時間ちょうどにお越しください。</li>
                <li>ウェアと靴下は無料でお貸しします。手ぶらで大丈夫です。</li>
                <li>ご入会を希望される場合は、クレジットカードをお持ちください。</li>
              </ul>
            </div>

            <p style={{ margin: "30px 0 8px", fontSize: 16, fontWeight: 700 }}>{c.store.name}</p>
            <dl style={{ margin: 0, borderTop: `1px solid ${LINE}` }}>
              {c.store.rows.map((r) => (
                <div key={r.label} style={{ display: "flex", gap: 12, padding: "10px 0", borderBottom: `1px solid ${LINE}` }}>
                  <dt style={{ width: 76, flex: "none", fontSize: 14, fontWeight: 700, color: MUTED }}>{r.label}</dt>
                  <dd style={{ margin: 0, fontSize: 15, lineHeight: 1.75 }}>{nl(r.value)}</dd>
                </div>
              ))}
            </dl>

            <a href={`/${c.slug}`} style={{ display: "inline-block", marginTop: 26, fontSize: 15, fontWeight: 700, color: ROSE_INK }}>
              ページトップへ戻る
            </a>
          </main>

          <footer style={{ background: OFF, padding: "22px 20px 26px", textAlign: "center", fontSize: 12, color: MUTED, borderTop: `1px solid ${LINE}` }}>
            © {new Date().getFullYear()} SAKURA
          </footer>
        </LPCanvas>
      </div>
    </LPShell>
  );
}
