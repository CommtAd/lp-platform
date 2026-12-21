import LPShell from "@/components/LPShell";
import LPCanvas from "@/components/LPCanvas";
import LPForm from "@/components/LPForm";
import ImageSlot from "@/components/ImageSlot";
import StickyFooterCTA from "@/components/StickyFooterCTA";
import config from "./config";
import {
  ChoiceSection,
  ClosingHead,
  CompareSection,
  FeaturesSection,
  Footer,
  FormatSection,
  FormFrame,
  Header,
  OfferPanel,
  RecommendSection,
  StickyOffer,
  StudioSection,
  TrialSection,
  WorriesSection,
  GOLD_TEXT,
  GOTHIC,
  INK,
  MINCHO,
  NAVY,
  PAGE_BG,
  WHITE,
  formProps,
  nl,
  stickyProps,
} from "./parts";

/**
 * Masterpiece ReST — 既存LPのリニューアル版（ABテストのA）。
 *
 * 旧LP（ボディメイク寄り・2回体験）から、姿勢や身体の使い方を整える専門性を伝える構成に組み直した。
 * 構成: FV（90分体験）→ 悩み → こんな方におすすめ → 90分体験 → 特徴 → ほかのスタジオとの違い
 *       → 体験からご入会後までの流れ → スタジオ選びで大切にしたいこと → スタジオのご案内 → 最終CTA＋フォーム
 * 部品は `parts.tsx`（アンケート型LP `masterpiece-rest-shindan` と共有）。
 *
 * 計測: フォーム送信で LPForm が `Lead`（clients.meta_cv_event）を送り、サンクスページへ遷移する。
 * サンクスページでは dataLayer に `trial_reservation_complete` を積む（thanks.tsx）。
 */
export default function MasterpieceRestPage() {
  return (
    <LPShell clientSlug={config.slug} fallback={{ name: config.meta.title, status: config.status }}>
      <div style={{ fontFamily: GOTHIC, color: INK, background: PAGE_BG, minHeight: "100vh", lineBreak: "strict" }}>
        <LPCanvas style={{ background: WHITE }}>
          <Header />

          {/* ── FV ── */}
          <section>
            <ImageSlot
              src={config.fv.image.src}
              alt={config.fv.image.alt}
              loading="eager"
              objectPosition="45% 30%"
              style={{ width: "100%", aspectRatio: "4 / 3" }}
            />
            <div style={{ padding: "26px 22px 28px" }}>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: GOLD_TEXT, letterSpacing: "0.04em" }}>
                {config.fv.kicker}
              </p>
              <h1 style={{ margin: "10px 0 0", fontFamily: MINCHO, fontWeight: 600, fontSize: 29, lineHeight: 1.5, color: NAVY }}>
                {nl(config.fv.title)}
              </h1>
              <p style={{ margin: "14px 0 0", fontSize: 14.5, lineHeight: 1.9, color: INK }}>{config.fv.body}</p>
            </div>
            <OfferPanel cta="fv" />
          </section>

          <WorriesSection />
          <RecommendSection />
          <TrialSection ctaPosition="trial" />
          <FeaturesSection />
          <CompareSection />
          <FormatSection />
          <ChoiceSection />
          <StudioSection slug={config.slug} />

          <ClosingHead />
          <FormFrame slug={config.slug}>
            <LPForm
              clientSlug={config.slug}
              fields={config.form.fields}
              {...formProps}
              thanksHref={`/${config.slug}/thanks`}
            />
          </FormFrame>

          <Footer />
        </LPCanvas>
      </div>

      <StickyFooterCTA {...stickyProps} showAfter={700} offers={[<StickyOffer key="o" />]} />
    </LPShell>
  );
}
