/**
 * クリスマス演出のCSS。`page.tsx` の <style> に1回だけ流し込む。
 *
 * 方針:
 *   - 動かすのは transform / opacity だけ（表示速度・操作を妨げない）。
 *   - `prefers-reduced-motion` では雪・光・演出をすべて止め、内容は即表示。
 *   - キャンバス内なので vw / vh は使わない（CLAUDE.md §17）。
 */
export const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&display=swap');

.xs-root { -webkit-font-smoothing: antialiased; text-size-adjust: 100%; font-variant-numeric: lining-nums; font-feature-settings: "lnum" 1; }
.xs-root button { font: inherit; }
.xs-root a:focus-visible, .xs-root button:focus-visible {
  outline: 2px solid #E6D3A6; outline-offset: 3px;
}

/* ── 雪 ── */
.xs-snow { position: absolute; inset: 0; overflow: hidden; pointer-events: none; z-index: 1; }
.xs-flake {
  position: absolute; top: -24px; display: block; will-change: transform, opacity;
  animation-name: xs-fall; animation-timing-function: linear; animation-iteration-count: infinite;
  opacity: 0;
}
@keyframes xs-fall {
  0%   { transform: translate3d(0, 0, 0) rotate(0deg); opacity: 0; }
  8%   { opacity: var(--o, 0.7); }
  92%  { opacity: var(--o, 0.7); }
  100% { transform: translate3d(var(--dx, 20px), var(--fall, 600px), 0) rotate(160deg); opacity: 0; }
}

/* ── 光（ボケ） ── */
.xs-lights { position: absolute; inset: 0; pointer-events: none; z-index: 1; }
.xs-light {
  position: absolute; border-radius: 50%;
  background: radial-gradient(circle, rgba(246,232,190,0.85) 0%, rgba(230,211,166,0.28) 45%, rgba(230,211,166,0) 72%);
  animation: xs-twinkle 5.5s ease-in-out infinite; opacity: 0.3; will-change: opacity, transform;
}
@keyframes xs-twinkle {
  0%, 100% { opacity: 0.22; transform: scale(0.85); }
  50%      { opacity: 0.85; transform: scale(1.1); }
}

/* ── 金箔の文字（ゆっくり光が走る） ── */
.xs-foil {
  background: linear-gradient(100deg, #B58E4C 0%, #F6E9BF 20%, #C5A46D 38%, #FBEFC9 56%, #B58E4C 76%, #EAD9AE 100%);
  background-size: 240% 100%;
  -webkit-background-clip: text; background-clip: text;
  color: transparent; -webkit-text-fill-color: transparent;
  animation: xs-foil 8s linear infinite;
  filter: drop-shadow(0 2px 8px rgba(16,40,60,0.35));
}
.xs-foil-deep {
  background: linear-gradient(100deg, #7A5A25 0%, #B8913F 24%, #8A6A32 46%, #C9A455 64%, #7A5A25 100%);
  background-size: 240% 100%;
  -webkit-background-clip: text; background-clip: text;
  color: transparent; -webkit-text-fill-color: transparent;
  animation: xs-foil 9s linear infinite;
}
@keyframes xs-foil { 0% { background-position: 0% 0; } 100% { background-position: 240% 0; } }

/* ── きらめき（4芒星） ── */
.xs-spark {
  position: absolute; display: block; opacity: 0; will-change: transform, opacity;
  animation: xs-spark 4.2s ease-in-out infinite;
  filter: drop-shadow(0 0 4px rgba(246,232,190,0.9));
}
@keyframes xs-spark {
  0%, 100% { opacity: 0; transform: scale(0.25) rotate(0deg); }
  45%, 55% { opacity: 1; transform: scale(1) rotate(45deg); }
}

/* ── 吊るしオーナメントのゆらぎ ── */
.xs-sway { transform-origin: 50% 0; animation: xs-sway 6s ease-in-out infinite; }
@keyframes xs-sway { 0%, 100% { transform: rotate(-2.2deg); } 50% { transform: rotate(2.2deg); } }

/* ── スクロールに合わせたフェードイン ── */
.xs-rv { opacity: 0; transform: translateY(16px); transition: opacity .8s ease, transform .8s cubic-bezier(.22,1,.36,1); }
.xs-rv.xs-in { opacity: 1; transform: none; }

/* ── アンケートの画面切り替え ── */
.xs-step { animation: xs-step-in .5s cubic-bezier(.22,1,.36,1) both; }
@keyframes xs-step-in { from { opacity: 0; transform: translateX(22px); } to { opacity: 1; transform: none; } }
.xs-opt { transition: background-color .2s ease, color .2s ease, border-color .2s ease, transform .15s ease; }
.xs-opt:active { transform: scale(0.985); }
.xs-bar { transition: transform .5s cubic-bezier(.22,1,.36,1); transform-origin: 0 50%; }

/* ── 回答完了：リボンがほどけるギフト開封 ── */
.xs-gift { position: absolute; inset: 0; z-index: 6; pointer-events: none; overflow: hidden;
  animation: xs-gone 0.01s linear 1.45s forwards; }
@keyframes xs-gone { to { visibility: hidden; } }
.xs-gift-top, .xs-gift-bot {
  position: absolute; left: 0; right: 0; height: 50.5%;
  background: radial-gradient(120% 90% at 50% 50%, #5C9FCB 0%, #3B7BA6 55%, #275A7D 100%);
}
.xs-gift-top { top: 0; animation: xs-up .62s cubic-bezier(.65,0,.35,1) .8s both; }
.xs-gift-bot { bottom: 0; animation: xs-down .62s cubic-bezier(.65,0,.35,1) .8s both; }
@keyframes xs-up   { to { transform: translateY(-102%); } }
@keyframes xs-down { to { transform: translateY(102%); } }
.xs-gift-band {
  position: absolute; top: calc(50% - 21px); height: 42px; width: 50%;
  background: linear-gradient(180deg, #EAD9AE 0%, #C5A46D 50%, #A98445 100%);
  box-shadow: 0 1px 0 rgba(255,255,255,.35) inset, 0 -1px 0 rgba(0,0,0,.15) inset;
}
.xs-gift-band-l { left: 0; animation: xs-band-l .52s cubic-bezier(.65,0,.35,1) .42s both; }
.xs-gift-band-r { right: 0; animation: xs-band-r .52s cubic-bezier(.65,0,.35,1) .42s both; }
@keyframes xs-band-l { to { transform: translateX(-104%); } }
@keyframes xs-band-r { to { transform: translateX(104%); } }
.xs-gift-vband {
  position: absolute; left: calc(50% - 21px); width: 42px; top: 0; bottom: 0;
  background: linear-gradient(90deg, #EAD9AE 0%, #C5A46D 50%, #A98445 100%);
  animation: xs-fade-out .35s ease .45s both;
}
@keyframes xs-fade-out { to { opacity: 0; } }
.xs-gift-bow {
  position: absolute; left: 50%; top: 50%; margin: -42px 0 0 -62px;
  animation: xs-bow .5s cubic-bezier(.5,0,.75,0) .12s both;
}
@keyframes xs-bow { 0% { transform: scale(1) rotate(0); opacity: 1; } 100% { transform: scale(1.5) rotate(12deg); opacity: 0; } }

.xs-rise { animation: xs-rise .8s cubic-bezier(.22,1,.36,1) both; }
@keyframes xs-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }

/* ── CTA ── */
.xs-cta { transition: transform .15s ease, filter .2s ease; }
.xs-cta:hover { filter: brightness(1.06); }
.xs-cta:active { transform: translateY(1px) scale(0.99); }
.xs-shine { position: relative; overflow: hidden; }
.xs-shine::after {
  content: ""; position: absolute; top: 0; bottom: 0; left: -40%; width: 30%;
  background: linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,240,200,.38) 50%, rgba(255,255,255,0) 100%);
  transform: skewX(-18deg); animation: xs-shine 5.2s ease-in-out 1.2s infinite;
}
@keyframes xs-shine { 0% { left: -40%; } 38%, 100% { left: 130%; } }

@media (prefers-reduced-motion: reduce) {
  .xs-flake, .xs-light, .xs-sway, .xs-shine::after, .xs-foil, .xs-foil-deep, .xs-spark { animation: none !important; }
  .xs-spark { opacity: 0.7; }
  .xs-flake { display: none; }
  .xs-light { opacity: 0.45; }
  .xs-rv { opacity: 1; transform: none; transition: none; }
  .xs-step, .xs-rise { animation: none; }
  .xs-gift { display: none; }
  .xs-bar, .xs-opt, .xs-cta { transition: none; }
}
`;
