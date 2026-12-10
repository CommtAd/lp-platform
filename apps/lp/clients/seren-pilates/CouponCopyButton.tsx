"use client";

import { useEffect, useRef, useState } from "react";

/**
 * クーポンコードのコピーボタン。押すとコードをクリップボードへ入れ、
 * 2秒だけ「コピーしました」に切り替える。
 *
 * LP内の広告ブラウザ（Instagram / LINE のアプリ内ブラウザ）では
 * `navigator.clipboard` が使えないことがあるため、textarea を使う
 * 旧方式へフォールバックする。
 */
export default function CouponCopyButton({
  code,
  color,
  compact = false,
}: {
  code: string;
  /** 枠線と文字の色（ブランドのメインカラー）。 */
  color: string;
  /** 店舗カード内の小さい版。 */
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const fallbackCopy = () => {
    const ta = document.createElement("textarea");
    ta.value = code;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  };

  const onClick = async () => {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) ok = fallbackCopy();
    if (!ok) return;
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-live="polite"
      style={{
        flex: "none",
        width: compact ? 104 : 92,
        height: compact ? 38 : 44,
        padding: 0,
        border: `1.5px solid ${color}`,
        borderRadius: 6,
        background: copied ? color : "#FFFFFF",
        color: copied ? "#FFFFFF" : color,
        fontFamily: "'Zen Kaku Gothic New', sans-serif",
        fontWeight: 700,
        fontSize: copied ? 11.5 : 13,
        letterSpacing: "0.02em",
        cursor: "pointer",
        whiteSpace: "nowrap",
      }}
    >
      {copied ? "コピーしました" : "コピーする"}
    </button>
  );
}
