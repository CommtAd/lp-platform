import type { CSSProperties } from "react";
import LPShell from "@/components/LPShell";
import LPCanvas from "@/components/LPCanvas";
import ImageSlot from "@/components/ImageSlot";
import SimulationSection from "./SimulationSection";
import FollowButton from "./FollowButton";
import config from "./config";

/**
 * コミットアド for 整体 — 集客シミュレーションLP（`pilates/` からの複製・2026-12-09）。
 *
 * 構成は pilates と同じ
 *   MV（画像・ボタン焼き込み）→ point画像 → banner画像 → シミュレーション → フッター
 * の5つだけ。**デザインデータに無い節を足さないこと。**
 * MV・point・banner はデザインデータ（seitai-sm.psd / .jpg）から書き出した画像で、
 * 文言を変えたいときは画像を差し替える。
 */

const CREAM = "#F9F8F6";

/** デザインの本文はゴシック。 */
const SANS = "'Noto Sans JP', ui-sans-serif, system-ui, sans-serif";

export default function Page() {
  const c = config;
  const img = c.images;
  const vars = { fontFamily: SANS, color: "#000" } as CSSProperties;

  return (
    <LPShell clientSlug={c.slug} fallback={{ name: c.meta.title, status: c.status }}>
      <div style={{ ...vars, background: "#ECF1E6", minHeight: "100vh" }}>
        <LPCanvas style={{ background: CREAM }} boxShadow="0 0 60px rgba(63,110,18,0.14)">
          {/* ── MV ── ボタンは画像に焼き込まれているので、その位置に透明のリンクを重ねる。 */}
          <div className="relative">
            <ImageSlot
              src={img.hero.src}
              alt="コミットアド for 整体｜整体院の集客に、確かな成果を｜完全成果保証型 整体集客シミュレーション"
              style={{ width: "100%", aspectRatio: img.hero.aspect }}
              loading="eager"
            />
            <a
              href="#form"
              aria-label={c.heroCta.label}
              className="absolute block rounded-full"
              style={{ left: c.heroCta.left, top: c.heroCta.top, width: c.heroCta.width, height: c.heroCta.height }}
            />
          </div>

          <ImageSlot
            src={img.point.src}
            alt="1ヶ月で20件以上の体験予約を確約｜整体業界に特化・成果に繋がる導線設計・伴走型でしっかりサポート"
            style={{ width: "100%", aspectRatio: img.point.aspect }}
          />
          <ImageSlot
            src={img.banner.src}
            alt="1週間以内に成果が出なければ「全額返金」いたします！リスク0で整体の集客をしませんか？"
            style={{ width: "100%", aspectRatio: img.banner.aspect, background: CREAM }}
          />

          <section id="form" className="my-16 space-y-12 px-[5%]">
            <SimulationSection
              clientSlug={c.slug}
              heading={c.form.heading}
              lead={c.form.lead}
              styleQuestion={c.form.styleQuestion}
              styles={c.form.styles}
              areaQuestion={c.form.areaQuestion}
              prefectures={c.form.prefectures}
              contactFields={c.form.contactFields}
              submitLabel={c.form.submitLabel}
              errorMessage={c.form.errorMessage}
              band={c.form.band}
              result={c.result}
              schedule={c.schedule}
              consult={c.consult}
            />
          </section>

          <footer className="bg-[#2B2B2B] py-3 text-center text-xs text-white">{c.footer}</footer>
        </LPCanvas>
      </div>

      <FollowButton href="#form" line1={c.follow.line1} line2={c.follow.line2} />
    </LPShell>
  );
}
