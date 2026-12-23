"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * レッスン紹介の横スライド（スワイプ）カルーセル。
 * 中身のカードはサーバー側で組んで items で受け取る。
 * スクロールは CSS scroll-snap に任せ、JS はドットと矢印の同期だけ行う。
 */
export default function LessonCarousel({
  items,
  cardWidth,
  bleed,
  accent,
  pale,
}: {
  items: ReactNode[];
  cardWidth: number;
  /** セクションの左右余白。スライダーを画面端まで広げるのに使う。 */
  bleed: number;
  accent: string;
  pale: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      const cards = Array.from(el.children) as HTMLElement[];
      const center = el.scrollLeft + el.clientWidth / 2;
      let best = 0;
      let dist = Infinity;
      cards.forEach((card, i) => {
        const d = Math.abs(card.offsetLeft + card.offsetWidth / 2 - center);
        if (d < dist) {
          dist = d;
          best = i;
        }
      });
      setActive(best);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const go = (i: number) => {
    const el = ref.current;
    const card = el?.children[i] as HTMLElement | undefined;
    if (!el || !card) return;
    el.scrollTo({ left: card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2, behavior: "smooth" });
  };

  const arrow = (dir: -1 | 1) => {
    const disabled = dir < 0 ? active === 0 : active === items.length - 1;
    return (
      <button
        type="button"
        aria-label={dir < 0 ? "前のレッスン" : "次のレッスン"}
        onClick={() => go(active + dir)}
        disabled={disabled}
        style={{
          width: 34,
          height: 34,
          borderRadius: "50%",
          border: `1px solid ${accent}`,
          background: disabled ? "transparent" : "#FFFFFF",
          color: accent,
          opacity: disabled ? 0.35 : 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: disabled ? "default" : "pointer",
          padding: 0,
        }}
      >
        <svg width={10} height={14} viewBox="0 0 10 14" aria-hidden>
          <path d={dir < 0 ? "M8 1 2 7l6 6" : "M2 1l6 6-6 6"} fill="none" stroke={accent} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    );
  };

  const side = `calc((100% - ${cardWidth}px) / 2)`;

  return (
    <div>
      <div
        ref={ref}
        className="calia-lesson-track"
        style={{
          display: "flex",
          gap: 14,
          overflowX: "auto",
          scrollSnapType: "x mandatory",
          WebkitOverflowScrolling: "touch",
          scrollbarWidth: "none",
          margin: `0 -${bleed}px`,
          padding: `4px ${side} 10px`,
        }}
      >
        {items.map((item, i) => (
          <div key={i} style={{ flex: "none", width: cardWidth, scrollSnapAlign: "center", display: "flex" }}>
            {item}
          </div>
        ))}
      </div>
      <style>{`.calia-lesson-track::-webkit-scrollbar{display:none}`}</style>
      <div style={{ marginTop: 10, display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
        {arrow(-1)}
        <div style={{ display: "flex", gap: 8 }}>
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`${i + 1}枚目を表示`}
              onClick={() => go(i)}
              style={{
                width: i === active ? 22 : 8,
                height: 8,
                borderRadius: 999,
                border: "none",
                padding: 0,
                background: i === active ? accent : pale,
                transition: "width .25s, background .25s",
                cursor: "pointer",
              }}
            />
          ))}
        </div>
        {arrow(1)}
      </div>
    </div>
  );
}
