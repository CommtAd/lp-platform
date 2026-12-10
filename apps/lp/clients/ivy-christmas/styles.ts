/**
 * `page.tsx` の <style> に1回だけ流し込むCSS。
 *
 * 動きは「スクロールで静かに現れる」「アンケートの画面切り替え」「押したときの反応」だけ。
 * キャンバス内なので vw / vh は使わない（CLAUDE.md §17）。
 */
export const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Great+Vibes&display=swap');

.xs-root { -webkit-font-smoothing: antialiased; text-size-adjust: 100%; font-variant-numeric: lining-nums; font-feature-settings: "lnum" 1; }
.xs-root button { font: inherit; }
.xs-root a:focus-visible, .xs-root button:focus-visible {
  outline: 2px solid #B08A3F; outline-offset: 3px;
}

/* 金のグラデーション文字 */
.xs-gold { -webkit-background-clip: text; background-clip: text; color: transparent; }

/* ── スクロールに合わせたフェードイン ── */
.xs-rv { opacity: 0; transform: translateY(12px); transition: opacity .7s ease, transform .7s cubic-bezier(.22,1,.36,1); }
.xs-rv.xs-in { opacity: 1; transform: none; }

/* ── アンケートの画面切り替え ── */
.xs-step { animation: xs-step-in .4s cubic-bezier(.22,1,.36,1) both; }
@keyframes xs-step-in { from { opacity: 0; transform: translateX(16px); } to { opacity: 1; transform: none; } }
.xs-opt { transition: background-color .2s ease, color .2s ease, border-color .2s ease; }
.xs-bar { transition: background-color .4s ease; }
.xs-fade { animation: xs-fade .5s ease both; }
@keyframes xs-fade { from { opacity: 0; } to { opacity: 1; } }

/* ── CTA ── */
.xs-cta { transition: opacity .2s ease, transform .2s ease; }
.xs-cta:hover { opacity: .9; }
.xs-cta:active { transform: translateY(1px); }

@media (prefers-reduced-motion: reduce) {
  .xs-rv { opacity: 1; transform: none; transition: none; }
  .xs-step, .xs-fade { animation: none; }
  .xs-bar, .xs-opt, .xs-cta { transition: none; }
}
`;
