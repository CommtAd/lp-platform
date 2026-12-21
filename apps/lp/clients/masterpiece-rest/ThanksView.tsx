import LPShell from "@/components/LPShell";
import LPCanvas from "@/components/LPCanvas";
import type { ClientStatus } from "@shared/index";
import ReservationTracker from "./ReservationTracker";
import { content as c } from "./config";
import { BODY, Footer, GOTHIC, Header, INK, IVORY, LINE, MINCHO, NAVY, PAGE_BG, WHITE, nl } from "./parts";
import TelLink from "./TelLink";

/** 2本のLPで共有するサンクスページ。 */
export default function ThanksView({ slug, title, status }: { slug: string; title: string; status: ClientStatus }) {
  const s = c.studio;
  return (
    <LPShell clientSlug={slug} fallback={{ name: title, status }}>
      <ReservationTracker slug={slug} />
      <div style={{ fontFamily: GOTHIC, color: INK, background: PAGE_BG, minHeight: "100vh", lineBreak: "strict" }}>
        <LPCanvas style={{ background: WHITE }}>
          <Header />
          <section style={{ padding: "52px 22px 48px" }}>
            <h1 style={{ margin: 0, fontFamily: MINCHO, fontSize: 25, fontWeight: 600, lineHeight: 1.6, color: NAVY, textAlign: "center" }}>
              {nl("90分体験のお申し込みを\n受け付けました")}
            </h1>
            <p style={{ margin: "20px 0 0", fontSize: 15, lineHeight: 1.9, color: BODY }}>
              お申し込みいただき、ありがとうございます。ご希望の日時をもとに、スタジオから日程確定のご連絡をいたします。
            </p>
            <div style={{ marginTop: 28, background: IVORY, border: `1px solid ${LINE}`, padding: "18px 18px" }}>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: NAVY }}>当日の持ち物</p>
              <p style={{ margin: "8px 0 0", fontSize: 14, lineHeight: 1.85, color: INK }}>
                ・動きやすい服装
                <br />
                ・タオル、飲み物（必要な方）
                <br />
                ※室内シューズは不要です。
              </p>
            </div>
            <dl style={{ margin: "24px 0 0", borderTop: `1px solid ${LINE}` }}>
              {[
                { label: "スタジオ", value: nl(`${s.name}\n${s.address.split("\n")[1]}`) },
                { label: "アクセス", value: s.stations[0] },
                { label: "お問い合わせ", value: <TelLink slug={slug} tel={s.tel} /> },
              ].map((r) => (
                <div key={r.label} style={{ display: "flex", gap: 12, padding: "12px 0", borderBottom: `1px solid ${LINE}` }}>
                  <dt style={{ width: 88, flexShrink: 0, fontSize: 13, fontWeight: 700, color: NAVY }}>{r.label}</dt>
                  <dd style={{ margin: 0, fontSize: 14, lineHeight: 1.7 }}>{r.value}</dd>
                </div>
              ))}
            </dl>
            <a
              href={`/${slug}`}
              style={{ display: "block", marginTop: 32, textAlign: "center", fontSize: 14, color: NAVY, textDecoration: "underline" }}
            >
              ページに戻る
            </a>
          </section>
          <Footer />
        </LPCanvas>
      </div>
    </LPShell>
  );
}
