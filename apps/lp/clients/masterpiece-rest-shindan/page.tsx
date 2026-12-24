import LPShell from "@/components/LPShell";
import LPCanvas from "@/components/LPCanvas";
import ImageSlot from "@/components/ImageSlot";
import StickyFooterCTA from "@/components/StickyFooterCTA";
import { content as c } from "./content";
import {
  BODY,
  ChoiceSection,
  ClosingHead,
  CompareSection,
  FeaturesSection,
  Footer,
  FormatSection,
  FormFrame,
  GOLD_ON_NAVY,
  GOTHIC,
  Header,
  INK,
  IVORY,
  MINCHO,
  NAVY,
  PAGE_BG,
  RecommendSection,
  StickyOffer,
  StudioSection,
  TrialPrice,
  TrialSection,
  WHITE,
  BTN,
  formProps,
  nl,
  stickyProps,
} from "./parts";
import Diagnosis from "./Diagnosis";
import DiagnosisGate from "./DiagnosisGate";
import ReserveForm from "./ReserveForm";
import config from "./config";

/**
 * Masterpiece ReST — アンケート型LP（YES／NO診断）。
 *
 * 「興味を持つ → 自分に合っているか判断する → サービス内容を理解する → 体験予約する」（指示書 13）。
 * 構成: FV（診断への誘導＋90分体験）→ 診断 → こんな方におすすめ → 特徴(#features)
 *       → ほかのスタジオとの違い → スタジオ選びで大切にしたいこと(#choice) → 90分体験(#trial)
 *       → 体験からご入会後までの流れ → スタジオのご案内 → 最終CTA＋フォーム(#form)
 * 診断結果のCTAは A→#form、B→#features、C→#choice。B・Cは予約を急がせず、説明を読んでから
 * 下の体験・フォームへ進む流れにしている。
 *
 * 診断の結果が出るまで、診断より下（おすすめ〜フォーム）とスティッキーCTAは DiagnosisGate で隠す。
 * フォーム（LPForm）は ReserveForm.tsx が置く（診断結果を送信データに添えるため client component）。
 * セクション部品は `parts.tsx`、診断以外の文言は `content.ts`。
 */
export default function MasterpieceRestShindanPage() {
  return (
    <LPShell clientSlug={config.slug} fallback={{ name: config.meta.title, status: config.status }}>
      <div style={{ fontFamily: GOTHIC, color: INK, background: PAGE_BG, minHeight: "100vh", lineBreak: "strict" }}>
        <LPCanvas style={{ background: WHITE }}>
          <Header />

          {/* ── FV ── */}
          <section>
            <div style={{ background: IVORY, padding: "30px 22px 26px" }}>
              <h1 style={{ margin: 0, fontFamily: MINCHO, fontWeight: 600, fontSize: 28, lineHeight: 1.55, color: NAVY }}>
                {nl(config.fv.title)}
              </h1>
              <p style={{ margin: "14px 0 0", fontSize: 15, lineHeight: 1.85, color: BODY, fontWeight: 500 }}>{nl(config.fv.sub)}</p>
            </div>
            <ImageSlot
              src={config.fv.image.src}
              alt={config.fv.image.alt}
              loading="eager"
              style={{ width: "100%", aspectRatio: "16 / 10" }}
            />
            <div style={{ background: NAVY, padding: "26px 22px 26px", color: WHITE }}>
              <p style={{ margin: 0, fontFamily: MINCHO, fontSize: 21, fontWeight: 600, lineHeight: 1.55, textAlign: "center" }}>
                {nl(config.fv.diagnosisTitle)}
              </p>
              <a
                href="#diagnosis"
                data-cta="fv_diagnosis"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                  minHeight: 58,
                  marginTop: 18,
                  borderRadius: 4,
                  background: BTN,
                  color: NAVY,
                  fontSize: 17,
                  fontWeight: 700,
                  letterSpacing: "0.04em",
                  textDecoration: "none",
                }}
              >
                {config.fv.button}
                <span aria-hidden>↓</span>
              </a>
              <p style={{ margin: "10px 0 0", fontSize: 12.5, lineHeight: 1.7, color: "rgba(255,255,255,0.85)", textAlign: "center" }}>
                {nl(config.fv.freeNote)}
              </p>
              <div style={{ marginTop: 20, paddingTop: 18, borderTop: `1px solid rgba(217,190,122,0.45)` }}>
                <p style={{ margin: "0 0 6px", textAlign: "center", fontSize: 13, fontWeight: 700, color: GOLD_ON_NAVY }}>
                  ただいまの体験キャンペーン
                </p>
                <TrialPrice size="small" />
                <p style={{ margin: "8px 0 0", textAlign: "center", fontSize: 13.5, fontWeight: 700, lineHeight: 1.5 }}>{nl(c.trial.detail)}</p>
              </div>
            </div>
          </section>

          <Diagnosis />

          {/* 診断の結果が出るまで、ここから下（フォームまで）は隠す。 */}
          <DiagnosisGate>
            <RecommendSection />
            <FeaturesSection />
            <CompareSection />
            <ChoiceSection />
            <TrialSection ctaPosition="trial" />
            <FormatSection />
            <StudioSection slug={config.slug} />

            <ClosingHead>
              <a
                href="#diagnosis"
                style={{ display: "block", marginTop: 18, textAlign: "center", fontSize: 13.5, color: WHITE, textDecoration: "underline", textUnderlineOffset: 3 }}
              >
                診断結果をもう一度見る
              </a>
            </ClosingHead>
            <FormFrame slug={config.slug}>
              <ReserveForm
                clientSlug={config.slug}
                fields={config.form.fields}
                thanksHref={`/${config.slug}/thanks`}
                {...formProps}
              />
            </FormFrame>
          </DiagnosisGate>

          <Footer />
        </LPCanvas>
      </div>

      <DiagnosisGate keepMounted={false}>
        <StickyFooterCTA {...stickyProps} showAfter={2200} offers={[<StickyOffer key="o" />]} />
      </DiagnosisGate>
    </LPShell>
  );
}
