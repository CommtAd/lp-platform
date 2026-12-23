"use client";

import { useState } from "react";

interface FaqListProps {
  items: { q: string; a: string }[];
  /** Q・＋/− の色。 */
  accent: string;
  /** 区切り罫線の色。 */
  accentSoft: string;
  ink: string;
  inkSoft: string;
  /** A. の色。 */
  answer: string;
}

/**
 * swan-pilates-gamagori の FaqList から、角丸・影・明朝を外してフラットにしたもの。
 * 罫線で区切るだけのフラットなアコーディオン。初期状態は1問目だけ開いている。
 */
export default function FaqList({ items, accent, accentSoft, ink, inkSoft, answer }: FaqListProps) {
  const [open, setOpen] = useState<number>(0);

  return (
    <div style={{ borderTop: `1px solid ${accentSoft}` }}>
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div
            key={i}
            style={{
              borderBottom: `1px solid ${accentSoft}`,
            }}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? -1 : i)}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "14px 2px",
                background: "transparent",
                border: "none",
                cursor: "pointer",
                textAlign: "left",
                fontFamily: "inherit",
              }}
            >
              <span
                style={{
                  flex: "none",
                  fontWeight: 700,
                  fontSize: 17,
                  lineHeight: 1,
                  color: accent,
                }}
              >
                Q.
              </span>
              <span
                style={{
                  flex: 1,
                  fontSize: 14.5,
                  fontWeight: 700,
                  color: ink,
                  lineHeight: 1.6,
                  textWrap: "pretty",
                }}
              >
                {item.q}
              </span>
              <span
                style={{
                  flexShrink: 0,
                  width: 24,
                  color: accent,
                  fontSize: 20,
                  lineHeight: "24px",
                  textAlign: "center",
                  fontWeight: 700,
                }}
              >
                {isOpen ? "−" : "+"}
              </span>
            </button>
            {isOpen && (
              <div style={{ display: "flex", gap: 10, padding: "0 2px 16px 2px" }}>
                <span
                  style={{
                    flex: "none",
                    fontWeight: 700,
                    fontSize: 17,
                    lineHeight: 1.5,
                    color: answer,
                  }}
                >
                  A.
                </span>
                <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.85, color: inkSoft }}>{item.a}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
