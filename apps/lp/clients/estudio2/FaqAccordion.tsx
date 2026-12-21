"use client";

import { useState } from "react";

interface FaqAccordionProps {
  items: { q: string; a: string }[];
  /** Q の文字・開閉記号の色。 */
  accent: string;
  /** 質問文の色。 */
  ink: string;
  /** 回答文の色。 */
  dim: string;
  /** 区切り線の色。 */
  line: string;
}

/**
 * 罫線で区切るアコーディオン（studio-ivy-fujisawa の FaqAccordion をフラットにしたもの）。
 * カード・影・丸バッジは使わず、1px の罫線とセリフ体の「Q」だけで組む。最初の1問だけ開いておく。
 */
export default function FaqAccordion({ items, accent, ink, dim, line }: FaqAccordionProps) {
  const [open, setOpen] = useState<number>(0);

  return (
    <div style={{ borderTop: `1px solid ${line}` }}>
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.q} style={{ borderBottom: `1px solid ${line}` }}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? -1 : i)}
              aria-expanded={isOpen}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "flex-start",
                gap: 12,
                padding: "18px 2px",
                background: "transparent",
                border: "none",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span
                style={{
                  flexShrink: 0,
                  fontFamily: "'Cormorant Garamond', 'Noto Serif JP', serif",
                  fontSize: 22,
                  fontWeight: 600,
                  lineHeight: 1.1,
                  color: accent,
                }}
              >
                Q
              </span>
              <span
                style={{
                  flex: 1,
                  fontFamily: "'Noto Sans JP', sans-serif",
                  fontSize: 15,
                  fontWeight: 700,
                  lineHeight: 1.7,
                  color: ink,
                }}
              >
                {item.q}
              </span>
              <span aria-hidden style={{ flexShrink: 0, fontSize: 20, lineHeight: 1.2, color: accent }}>{isOpen ? "−" : "+"}</span>
            </button>
            {isOpen && (
              <div style={{ display: "flex", gap: 12, padding: "0 2px 18px" }}>
                <span
                  style={{
                    flexShrink: 0,
                    fontFamily: "'Cormorant Garamond', 'Noto Serif JP', serif",
                    fontSize: 22,
                    fontWeight: 600,
                    lineHeight: 1.1,
                    color: dim,
                  }}
                >
                  A
                </span>
                <p
                  style={{
                    margin: 0,
                    fontFamily: "'Noto Sans JP', sans-serif",
                    fontSize: 14.5,
                    lineHeight: 1.9,
                    color: dim,
                  }}
                >
                  {item.a}
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
