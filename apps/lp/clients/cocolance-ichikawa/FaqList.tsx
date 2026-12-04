"use client";

import { useId, useState } from "react";

interface FaqListProps {
  items: { q: string; a: string }[];
  colors: { brand: string; ink: string; body: string; line: string };
  serif: string;
}

/**
 * よくあるご質問のアコーディオン。
 * 見出し要素（h3）の中に button を置き、aria-expanded / aria-controls で開閉状態を伝える
 * （デジタル庁デザインシステムのアコーディオンと同じ構造）。キーボードの Enter / Space で開閉できる。
 * カードを並べず、罫線で区切ったリストにしている。
 */
export default function FaqList({ items, colors, serif }: FaqListProps) {
  const [open, setOpen] = useState<number>(0);
  const base = useId();

  return (
    <div style={{ borderTop: `1px solid ${colors.line}` }}>
      {items.map((item, i) => {
        const isOpen = open === i;
        const panelId = `${base}-panel-${i}`;
        const buttonId = `${base}-button-${i}`;
        return (
          <div key={item.q} style={{ borderBottom: `1px solid ${colors.line}` }}>
            <h3 style={{ margin: 0 }}>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? -1 : i)}
                style={{
                  width: "100%",
                  minHeight: 64,
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "16px 4px",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  textAlign: "left",
                  fontFamily: "inherit",
                  color: colors.ink,
                }}
              >
                <span aria-hidden style={{ flex: "none", fontFamily: serif, fontSize: 20, lineHeight: 1, color: colors.brand }}>
                  Q
                </span>
                <span style={{ flex: 1, fontSize: 16, fontWeight: 700, lineHeight: 1.6 }}>{item.q}</span>
                <svg
                  aria-hidden
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  style={{ flex: "none", transform: isOpen ? "rotate(180deg)" : "none", transition: "transform .2s" }}
                >
                  <path d="M4 7l6 6 6-6" fill="none" stroke={colors.brand} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isOpen}
              style={{ padding: "0 4px 20px 32px" }}
            >
              <p style={{ margin: 0, fontSize: 16, lineHeight: 1.8, color: colors.body }}>{item.a}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
