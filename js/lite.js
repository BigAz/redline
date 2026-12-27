// REDLINE - Chromebook mode: the same game, painted in a way a small computer can keep up with.
// The city gets painted on a smaller picture, everything that covers the whole screen goes on in one go, and the words and dials stay sharp.
// It watches how smooth it runs and picks the size by itself. If that's not enough, it settles on a steady 30 pictures a second, so it doesn't stutter.
'use strict';
const CROS = /\bCrOS\b/.test(navigator.userAgent); // it's on by itself on a Chromebook
const LTL = [[6.6e5, 0, 1.1e6], [5.4e5, 0, 1.1e6], [4.3e5, 0, 1.1e6], [5.4e5, 1, 1.1e6], [4.3e5, 1, 1.1e6], [3.3e5, 1, 8e5], [2.5e5, 1, 5.6e5]]; // how many dots to paint for the city, if it holds at 30, and the dots for the words and dials
const LT = { i: 1, l: [], t: 0, wait: 2.5, good: 0, top: 0, was: 0, from: 0, end: 6 };
function litePick(i) { LT.i = clamp(i, 0, LTL.length - 1); LT.t = LT.l.length = LT.good = 0; LT.wait = .8; OPT.lv = LT.i; const [px, , sp] = LTL[LT.i]; if (px !== LPX || sp !== SPX) { LPX = px; SPX = sp; if (lite) resize(); } }
function liteSwitch() { // on or off
  spare.length = 0; for (const b of buildings) if (b) b.rc = null; WX.chunks.clear(); liteRow(); if (!lite) return;
  LT.top = LT.was = LT.t = LT.l.length = LT.good = 0; LT.end = 6; LT.wait = 2.5; const i = OPT.lv === undefined ? 1 : Math.max(0, OPT.lv - 1); LT.i = i; LPX = LTL[i][0]; SPX = LTL[i][2]; resize(); // give it one step more than last time. Maybe the computer was just busy
}
const liteSkip = ms => lite && LTL[LT.i][1] && mode === 'play' && ms < 30; // sit this one out
function liteTick(raw) { // called every picture while you play
  if (!lite) return; if (!OPT.cbt && st.played > 25 && !msgs.length) liteTip(); if (LT.wait > 0) { LT.wait -= raw; return; } LT.t += raw; LT.l.push(raw); if (LT.t < 2.2) return;
  const l = LT.l.sort((p, q) => p - q), n = Math.ceil(l.length * .85), cap = LTL[LT.i][1]; let a = 0; for (let i = 0; i < n; i++) a += l[i] / n; LT.t = 0; LT.l = []; // the odd long one doesn't count, that's just new streets being painted
  if (LT.was) { const w = LT.was, f = LT.from; LT.was = 0; const r = LTL[LT.i][0] / LTL[f][0]; if (r < 1 && a > w * (1 - .35 * (1 - r)) && !(cap && a < .0385)) { litePick(f); LT.end = LT.i; save9(); return; } } // fewer dots didn't help, so it's something else. Go back to the sharper picture and stay there
  if (a > (cap ? .0385 : .0212)) {
    const top = Math.min(a > .055 ? 6 : 4, LT.end); let to = Math.min(top, LT.i + (a > .13 ? 5 : a > .07 ? 3 : a > .045 ? 2 : 1)); if (a > .045) while (to < top && LTL[to][0] >= LTL[LT.i][0]) to++; if (to > LT.i) { LT.top = Math.min(LT.i + 1, 3); const f = LT.i; litePick(to); LT.was = a; LT.from = f; save9(); } else LT.good = 0; return;
  }
  if (!cap && a < .0174 && LT.i > LT.top) { if (++LT.good > 4) litePick(LT.i - 1); } else LT.good = 0;
}
const save9 = () => { try { localStorage.setItem('redline-opt', JSON.stringify(OPT)); } catch (e) { } };
function liteRow() { const r = $('hirow'); if (r) r.hidden = !!OPT.cb; } // the other setting does nothing while this is on
function liteTip() { // once, a little after you start
  if (OPT.cbt || !lite || !CROS) return; OPT.cbt = 1; save9(); hooks.tip('This is a Chromebook, so Chromebook mode is on. It keeps the game smooth. You can turn it off in Options.');
}
let slowT = 0;
function liteAsk(raw) { // still slow with the normal settings turned down? Say so, once
  if (lite || quality || OPT.cbt || mode !== 'play') return; slowT = raw > .034 ? slowT + raw : Math.max(0, slowT - raw * 2); if (slowT > 7) { OPT.cbt = 1; save9(); hooks.tip('Is the game slow? Pause and turn on Chromebook mode in Options. It works on any computer.'); }
}
