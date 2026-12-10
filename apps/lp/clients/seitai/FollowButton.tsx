"use client";

import { useEffect, useState } from "react";
import LPCanvas, { MAX_RENDER_WIDTH } from "@/components/LPCanvas";

/**
 * 画面下の追従ボタン（pilates と同じ挙動: ページ上部にいる間だけ出し、スクロールすると消える）。
 *
 * 判定はキャンバスの実寸 `min(ビューポート幅, 480px)`。これでPCとスマホで消える位置が揃う。
 *
 * pilates は画像ボタンだが、こちらはデザインデータの文言に誤り（「式場」）があったため
 * 画像を使わずコードで組んでいる（文言は config の `follow`）。
 */
export default function FollowButton({ href, line1, line2 }: { href: string; line1: string; line2: string }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY < Math.min(window.innerWidth, MAX_RENDER_WIDTH));
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className={`fixed inset-x-0 bottom-1 z-40 ${visible ? "" : "hidden"}`}>
      <LPCanvas>
        <div className="px-[4.5%]">
          <a
            href={href}
            className="relative flex h-[74px] flex-col items-center justify-center rounded-full text-center leading-[1.35] text-white"
            style={{
              background: "linear-gradient(180deg, #A1DFA0 0%, #38BA36 14%, #38BA36 82%, #2E9F2B 100%)",
              boxShadow: "0 4px 10px rgb(0 0 0 / 22%)",
              fontFamily: "'Noto Sans JP', sans-serif",
            }}
          >
            <span className="text-[15px] tracking-[0.06em]">{line1}</span>
            <span className="text-[19px] tracking-[0.12em]">{line2}</span>
            <span
              aria-hidden
              className="absolute right-[26px] top-1/2 block h-[9px] w-[9px] -translate-y-1/2 rotate-45 border-t-2 border-r-2 border-white"
            />
          </a>
        </div>
      </LPCanvas>
    </div>
  );
}
