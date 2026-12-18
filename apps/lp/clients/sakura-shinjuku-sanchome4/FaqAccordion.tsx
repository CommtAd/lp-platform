"use client";

import { useState } from "react";

interface FaqAccordionProps {
  items: { q: string; a: string }[];
  /** Q・開閉記号・質問文の色。 */
  accent: string;
  /** 回答文の色。 */
  dim: string;
  /** 区切り線の色。 */
  line: string;
}

/**
 * FAQのアコーディオン。参考LP（ism-azabujuban）の開閉の仕組みを踏襲し、
 * 見た目は白地に1px罫線・角丸4pxまでに抑えている。最初の1問だけ開いておく。
 */
export default function FaqAccordion({ items, accent, dim, line }: FaqAccordionProps) {
  const [open, setOpen] = useState<number>(0);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.q} style={{ background: "#FFFFFF", borderRadius: 4, border: `1px solid ${line}` }}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? -1 : i)}
              aria-expanded={isOpen}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "flex-start",
                gap: 10,
                padding: "16px 16px",
                background: "transparent",
                border: "none",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span
                style={{
                  flexShrink: 0,
                  fontFamily: "'Shippori Mincho', serif",
                  fontSize: 17,
                  fontWeight: 700,
                  lineHeight: "22px",
                  color: accent,
                }}
              >
                Q
              </span>
              <span style={{ flex: 1, fontSize: 14.5, fontWeight: 700, color: "#2E2628", lineHeight: "22px" }}>{item.q}</span>
              <span style={{ flexShrink: 0, fontSize: 20, color: accent, lineHeight: "22px" }}>{isOpen ? "−" : "+"}</span>
            </button>
            {isOpen && (
              <p style={{ margin: 0, padding: "0 18px 18px 41px", fontSize: 13.5, lineHeight: 1.9, color: dim }}>{item.a}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
