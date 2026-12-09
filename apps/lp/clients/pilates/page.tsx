import type { CSSProperties } from "react";
import LPShell from "@/components/LPShell";
import LPCanvas from "@/components/LPCanvas";
import ImageSlot from "@/components/ImageSlot";
import SimulationSection from "./SimulationSection";
import FollowButton from "./FollowButton";
import config from "./config";

/**
 * コミットアドforピラティス — 集客シミュレーションLP。
 *
 * 参照元（pilates.commitad.com/lp/simulation/）とページ部分を完全に揃えている
 * （2026-12-04・営業指定）。訴求は全て画像に焼き込まれており、構成は
 *   MV（画像ボタン重ね）→ point画像 → banner画像 → シミュレーション → フッター
 * の5つだけ。**参照元に無い節を足さないこと。** 文言を変えたいときは画像を差し替える。
 *
 * 参照元はPC用とスマホ用の画像を出し分けているが、このLPは390px設計の
 * キャンバスなので常にスマホ用（*-sp）を使う。PC版はOGPにだけ使っている。
 *
 * 追従ボタンも参照元と同じく画像（`FollowButton.tsx`）。
 */

const CREAM = "#F9F8F7";

/** 参照元は Tailwind 既定の sans（フォント指定なし）・文字色も既定の黒。 */
const SANS =
  'ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"';

export default function Page() {
  const c = config;
  const img = c.images;
  const vars = { fontFamily: SANS, color: "#000" } as CSSProperties;

  return (
    <LPShell clientSlug={c.slug} fallback={{ name: c.meta.title, status: c.status }}>
      <div style={{ ...vars, background: "#EFE9EE", minHeight: "100vh" }}>
        <LPCanvas style={{ background: CREAM }} boxShadow="0 0 60px rgba(74,47,71,0.16)">
          {/* ── MV ── CTAは参照元と同じく画像ボタンを画像の上に重ねる。 */}
          <div className="relative">
            <ImageSlot
              src={img.hero.src}
              alt="コミットアド for ピラティス｜完全成果保証型 ピラティス集客シミュレーション"
              style={{ width: "100%", aspectRatio: img.hero.aspect }}
              loading="eager"
            />
            {/* ボタン画像（PNG）は角が透明。ImageSlot の下地色（#EDE8DE）が角に透けて
                四角く見えるので、透過PNGには background: transparent を渡す。 */}
            <a href="#form" className="absolute bottom-[20%] left-1/2 block w-[90%] -translate-x-1/2">
              <ImageSlot
                src={img.heroCta.src}
                alt="今すぐ集客を始める"
                style={{ width: "100%", aspectRatio: img.heroCta.aspect, background: "transparent" }}
                loading="eager"
              />
            </a>
          </div>

          <ImageSlot src={img.point.src} alt="" style={{ width: "100%", aspectRatio: img.point.aspect }} />
          <ImageSlot
            src={img.banner.src}
            alt=""
            style={{ width: "100%", aspectRatio: img.banner.aspect, background: "transparent" }}
          />

          {/* ── シミュレーション ── 参照元 `#contact`（my-20 px-[5%] space-y-14）。
              フォームの中身も参照元と同じ（`SimulationSection.tsx`）。 */}
          <section id="form" className="my-20 space-y-14 px-[5%]">
            <SimulationSection
              clientSlug={c.slug}
              heading={c.form.heading}
              lead={c.form.lead}
              styles={c.form.styles}
              prefectures={c.form.prefectures}
              contactFields={c.form.contactFields}
              submitLabel={c.form.submitLabel}
              errorMessage={c.form.errorMessage}
              band={c.form.band}
              schedule={c.schedule}
              consult={c.consult}
            />
          </section>

          <footer className="bg-[#2B2B2B] py-2 text-center text-xs text-white">{c.footer}</footer>
        </LPCanvas>
      </div>

      <FollowButton
        href="#form"
        src={img.follow.src}
        aspect={img.follow.aspect}
        alt="あなたの店舗の集客見込みを今すぐシミュレーション"
      />
    </LPShell>
  );
}
