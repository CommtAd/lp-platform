/**
 * `page.tsx` の <style> に1回だけ流し込むCSS。
 *
 * 動きは「スクロールで静かに現れる」「アンケートの画面切り替え」「押したときの反応」だけ。
 * 雪・きらめき・金箔・光が走るボタンなどの演出は置かない（AI生成感の指摘を受けて撤去）。
 * キャンバス内なので vw / vh は使わない（CLAUDE.md §17）。
 */
export const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&display=swap');

.xs-root { -webkit-font-smoothing: antialiased; text-size-adjust: 100%; font-variant-numeric: lining-nums; font-feature-settings: "lnum" 1; }
.xs-root button { font: inherit; }
.xs-root a:focus-visible, .xs-root button:focus-visible {
  outline: 2px solid #4E94BF; outline-offset: 3px;
}

/* ── スクロールに合わせたフェードイン ── */
.xs-rv { opacity: 0; transform: translateY(12px); transition: opacity .7s ease, transform .7s cubic-bezier(.22,1,.36,1); }
.xs-rv.xs-in { opacity: 1; transform: none; }

/* ── アンケートの画面切り替え ── */
.xs-step { animation: xs-step-in .4s cubic-bezier(.22,1,.36,1) both; }
@keyframes xs-step-in { from { opacity: 0; transform: translateX(16px); } to { opacity: 1; transform: none; } }
.xs-opt { transition: background-color .2s ease, color .2s ease, border-color .2s ease; }
.xs-bar { transition: transform .4s cubic-bezier(.22,1,.36,1); transform-origin: 0 50%; }
.xs-fade { animation: xs-fade .5s ease both; }
@keyframes xs-fade { from { opacity: 0; } to { opacity: 1; } }

/* ── CTA ── */
.xs-cta { transition: opacity .2s ease, background-color .2s ease; }
.xs-cta:hover { opacity: .88; }

@media (prefers-reduced-motion: reduce) {
  .xs-rv { opacity: 1; transform: none; transition: none; }
  .xs-step, .xs-fade { animation: none; }
  .xs-bar, .xs-opt, .xs-cta { transition: none; }
}
`;
