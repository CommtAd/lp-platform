"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * スクロールに合わせたフェードイン。
 *
 * JS が動く前（SSR・JS無効）は**表示したまま**にしておき、マウント後に
 * 画面外の要素だけ隠して、見えた瞬間に表示する。内容が出ないまま残る
 * ことがないので、予約までの操作を妨げない。
 * IntersectionObserver が無い環境では何もせず表示のまま。
 */
export default function Reveal({
  children,
  delay = 0,
  style,
}: {
  children: ReactNode;
  delay?: number;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    setArmed(true);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const cls = armed ? (shown ? "xs-rv xs-in" : "xs-rv") : undefined;
  return (
    <div
      ref={ref}
      className={cls}
      style={{ ...(delay ? { transitionDelay: `${delay}s` } : null), ...style }}
    >
      {children}
    </div>
  );
}
