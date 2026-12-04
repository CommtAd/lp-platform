"use client";

import { useEffect, useState } from "react";
import LPCanvas, { MAX_RENDER_WIDTH } from "@/components/LPCanvas";
import ImageSlot from "@/components/ImageSlot";

/**
 * 画面下の追従ボタン（参照元の `#follow` と同じ挙動）。
 *
 * 参照元は「ページ上部にいる間だけ出し、スクロールすると消える」作りで、
 * 判定は `scrollTop < body幅`（スマホ）。このLPはキャンバス表示なので
 * body幅の代わりにキャンバスの実寸 `min(ビューポート幅, 480px)` を使う。
 * これでPCとスマホで消える位置（MV上の同じ場所）が揃う。
 *
 * ボタン自体もキャンバスに載せて390px設計で組む（PCで画面幅いっぱいに伸びないように）。
 */
export default function FollowButton({
  href,
  src,
  aspect,
  alt,
}: {
  href: string;
  src: string;
  aspect: string;
  alt: string;
}) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const onScroll = () =>
      setVisible(window.scrollY < Math.min(window.innerWidth, MAX_RENDER_WIDTH));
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
        <div className="px-[5%]">
          <a href={href} className="block">
            {/* 角が透明なPNG。ImageSlot の下地色が角に透けないよう透明にする。 */}
            <ImageSlot src={src} alt={alt} style={{ width: "100%", aspectRatio: aspect, background: "transparent" }} />
          </a>
        </div>
      </LPCanvas>
    </div>
  );
}
