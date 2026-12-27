// REDLINE - more gangs, part two: how the new bosses fight, what they throw at you, the stash houses, and what everybody wears.
// Who they are and where they live is in turf.js. What you know lives in st.dens[g], next to the rest: tf: found the stash house, tr: when it's back, tn: times you've cleaned it out.
'use strict';
const TRAPOUT = 900; // how long a stash house stays empty
const trapOut = g => denOf(g).tr > st.played, bossG = p => (p.den || (buildings[p.b] || {}).den || 0) - 1;
const birds = () => ({ n: denOf(BIRD).w || 0, l: denOf(BIRD).lo || 0 }), nestOpen = () => birds().n >= 3; // the score between you and the Early Birds
const SHIRTS2 = { 3: ['#6a5a34', '#5a4a2c', '#7a4a34'], 4: ['#2b2f36', '#35404c', '#e4e0d4'], 5: ['#17181c', '#1f1d24', '#23202a'], 6: ['#c9521a', '#2a2c30', '#c8c2b4'], 7: ['#c9d12e', '#e07a1e', '#c9d12e'], 8: ['#8a3a2a', '#4a3a2c', '#6a4a30'] };
const gShirt = g => pick(SHIRTS2[g] || ['#33302e', '#3a3a40', '#4a4138']);

/* ---------- things they throw. Every device moves its own copy and looks after its own player ---------- */
// ink, egg, case, fire: [from, to]. crow: from. rope: from a person to a player. dark: the lights go out
let HZ = [], INKT = 0, EGGT = 0, DARKT = 0, INKS = 1;
const FLYT = { ink: .6, egg: .34, case: .7, fire: .5, crow: 0 };
function haz(k, x0, y0, x, y, w) { if (k === 'fire' && (blocksWalk(tileAt(x, y)) || !los(x, y, P.x, P.y, blocksWalk))) return; hazAdd(k, x0, y0, x, y, w); NET.ev('hz', k, Math.round(x0), Math.round(y0), Math.round(x), Math.round(y), w || 0); }
function hazAdd(k, x0, y0, x, y, w) {
  if (k === 'dark') { if (hyp(x0 - ME.x, y0 - ME.y) < 520) DARKT = Math.max(DARKT, w); SFX('thud', x0, y0); return; }
  if (HZ.length > 60) HZ.shift(); HZ.push({ k, x0, y0, x: k === 'crow' ? x0 : x, y: k === 'crow' ? y0 : y, w, f: FLYT[k] || 0, t: { ink: 5.5, egg: .4, case: 2.2, fire: 4.6, crow: 6, rope: .62 }[k], a: Math.atan2(y - y0, x - x0), s: R() * 9, id: R() });
}
const hazHurt = (d, why) => { hurtP(d, why); cam.shake = Math.max(cam.shake, 4); };
function hazTick(dt) {
  INKT = Math.max(0, INKT - dt); EGGT = Math.max(0, EGGT - dt); DARKT = Math.max(0, DARKT - dt); if (!HZ.length) return; const on = !ME.dead && !(ME.safe > 0);
  for (const h of HZ) {
    if (h.f > 0) { if ((h.f -= dt) > 0) continue; h.f = 0; if (h.k === 'case') SFX('thud', h.x, h.y); else if (h.k === 'fire') SFX('glass', h.x, h.y); else { SFX('hitbody', h.x, h.y); part(h.x, h.y, 9, { v: 70, c: h.k === 'ink' ? '#141c3a' : '#f2c84a', r: 2, life: .4 }); } }
    h.t -= dt; const D = hyp(ME.x - h.x, ME.y - h.y);
    if (h.k === 'ink') { if (on && !ME.car && D < 26 && !h.hit) { h.hit = 1; INKT = 3; INKS = R() * 99; hazHurt(7, 'Ink in your eyes. You never saw it coming.'); } }
    else if (h.k === 'egg') { if (on && !ME.car && D < 17 && !h.hit) { h.hit = 1; EGGT = 1.6; hazHurt(h.w || 12, 'Beaten by an egg.'); } }
    else if (h.k === 'fire') { if (R() < dt * 26) part(h.x + (R() - .5) * 38, h.y + (R() - .5) * 38, 1, { v: 16, c: R() < .5 ? '#ff9a3c' : '#ffd27a', r: 3.4, life: .45, grow: 6, k: 3 }); if (on && !ME.car && D < 24) hurtP(26 * dt, 'You stood in the fire.'); }
    else if (h.k === 'case') { const b = Math.floor(h.t * (h.t < .8 ? 9 : 4)); if (b !== h.b) { h.b = b; SFX('click', h.x, h.y); } if (h.t <= 0 && !NET.guest) blast({ x: h.x, y: h.y, big: h.w || .55, pow: .5 }); }
    else if (h.k === 'crow') {
      const g0 = on && D < 520 ? Math.atan2(ME.y - h.y, ME.x - h.x) : h.a + Math.sin(time * 3 + h.s) * .8, v = 128 + 24 * Math.sin(h.s + time * 4); h.a += clamp(angd(h.a, g0), -3.1 * dt, 3.1 * dt); h.x += Math.cos(h.a) * v * dt; h.y += Math.sin(h.a) * v * dt;
      if (on && D < 12) { h.t = 0; hazHurt(10, 'Pecked by crows.'); part(h.x, h.y, 7, { v: 70, c: '#1b1b20', r: 1.6, life: .6 }); SFX('hitbody', h.x, h.y); }
      for (const b of bullets) if (b.team === 0 && hyp(b.x - h.x, b.y - h.y) < 13) { h.t = 0; part(h.x, h.y, 9, { v: 90, c: '#1b1b20', r: 1.7, life: .7 }); } if (P.sw > .2 && D < 32) { h.t = 0; part(h.x, h.y, 9, { v: 90, c: '#1b1b20', r: 1.7, life: .7 }); }
    } else if (h.k === 'rope') { const p = NET.who(h.x0) || people.find(p => p.nid === h.x0); if (!p || p.dead) { h.t = 0; continue; } h.p = p; h.q = NET.live ? NET.pal(h.w) || ME : ME; if (h.q === ME && on && !ME.car) { const a = Math.atan2(p.y - ME.y, p.x - ME.x), d = hyp(p.x - ME.x, p.y - ME.y), v = Math.min(330 * dt, Math.max(0, d - 26)), x = ME.x + Math.cos(a) * v, y = ME.y + Math.sin(a) * v; if (!blocksWalk(tileAt(x + Math.cos(a) * 7, y + Math.sin(a) * 7))) { ME.x = x; ME.y = y; } } }
  } HZ = HZ.filter(h => h.t > 0);
}
function drawHaz(on) {
  for (const h of HZ) { if (h.k === 'rope') { const a = h.p, b = h.q; if (!a || !b) continue; for (const [w, c] of [[4.4, 'rgba(0,0,0,.4)'], [3.4, '#8a1f3a'], [1.2, '#d8607e']]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo((a.x + b.x) / 2 + Math.sin(blink * 30) * 5, (a.y + b.y) / 2 + Math.cos(blink * 30) * 5, b.x, b.y); g.stroke(); } g.strokeStyle = '#d9b04a'; g.lineWidth = 1.6; g.beginPath(); g.arc(b.x, b.y, 9, 0, TAU); g.stroke(); continue; }
    const f = h.f > 0 ? 1 - h.f / FLYT[h.k] : 1, x = lerp(h.x0, h.x, h.k === 'crow' ? 1 : f), y = lerp(h.y0, h.y, h.k === 'crow' ? 1 : f), up = h.f > 0 ? Math.sin(f * Math.PI) * 26 : 0; if (!on(x, y, 40)) continue; g.save();
    if (h.f > 0 && h.k !== 'egg') { g.strokeStyle = `rgba(255,90,70,${.3 + .4 * f})`; g.lineWidth = 1.2; g.beginPath(); g.arc(h.x, h.y, h.k === 'case' ? 90 * (h.w || .55) * f : 25 * f, 0, TAU); g.stroke(); }
    if (h.k === 'crow') { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(x + 7, y + 11, 6, 3, h.a, 0, TAU); g.fill(); g.translate(x, y); g.rotate(h.a); const w = Math.sin(blink * 17 + h.s) * .8 + .5; for (const s of [-1, 1]) { g.fillStyle = '#17171c'; g.beginPath(); g.moveTo(3, 0); g.quadraticCurveTo(1, s * 6 * w, -3, s * 13 * w); g.lineTo(-5, s * 8 * w); g.lineTo(-7, s * 7 * w); g.lineTo(-3, 0); g.fill(); } g.fillStyle = '#26262e'; g.beginPath(); g.ellipse(0, 0, 6.4, 2.6, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-5, 0); g.lineTo(-11, -2.6); g.lineTo(-11, 2.6); g.fill(); g.beginPath(); g.arc(6, 0, 2.5, 0, TAU); g.fill(); g.fillStyle = '#d9a23a'; g.beginPath(); g.moveTo(8, -1); g.lineTo(12, 0); g.lineTo(8, 1); g.fill(); g.fillStyle = '#ff4a38'; g.fillRect(6.4, -1.8, 1, 1); g.fillRect(6.4, .8, 1, 1); }
    else if (h.k === 'case') { if (h.f <= 0) { const Z = 90 * (h.w || .55), k = Math.sin(h.t * (h.t < .8 ? 28 : 12)) > 0; g.fillStyle = `rgba(255,70,50,${k ? .2 : .08})`; g.strokeStyle = 'rgba(255,90,70,.65)'; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, Z, 0, TAU); g.fill(); g.stroke(); } g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 8, y - 4, 19, 13); g.translate(x, y - up); g.rotate(h.s + (h.f > 0 ? f * 7 : 7)); const c = ['#7a3a2a', '#2f5a7a', '#4a5a2c', '#5a3a6a'][h.s * 3 & 3]; g.fillStyle = shade(c, .7); rr(g, -9, -6.5, 18, 13, 2); g.fill(); g.fillStyle = c; rr(g, -8.2, -5.8, 16.4, 11.6, 1.6); g.fill(); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(-8, -5.6, 16, 1.4); g.fillStyle = '#c9a36a'; g.fillRect(-5.4, -6.5, 1.8, 13); g.fillRect(3.6, -6.5, 1.8, 13); g.fillStyle = '#23201e'; g.fillRect(-3, -8.4, 6, 2); g.fillStyle = Math.sin(h.t * 20) > 0 ? '#ff4a38' : '#5a1a14'; g.beginPath(); g.arc(0, 0, 1.9, 0, TAU); g.fill(); }
    else if (h.k === 'ink' || h.k === 'egg') { if (h.f > 0) { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, y + 3, 4, 2.4, 0, 0, TAU); g.fill(); g.translate(x, y - up); g.rotate(f * 11); if (h.k === 'ink') { g.fillStyle = '#c9d6dc'; rr(g, -4, -3, 8, 6, 1.4); g.fill(); g.fillStyle = '#1b2550'; rr(g, -3.2, -2.4, 6.4, 4.8, 1); g.fill(); g.fillStyle = '#17181c'; g.fillRect(4, -1.4, 2.4, 2.8); } else { g.fillStyle = '#f4ead6'; g.beginPath(); g.ellipse(0, 0, 3.8, 2.9, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-1, -1, 1.2, .8, 0, 0, TAU); g.fill(); } } else { g.globalAlpha = clamp(h.t * (h.k === 'egg' ? 3 : 1), 0, 1) * .86; g.translate(x, y); g.rotate(h.s); blob(g, h.k === 'ink' ? 23 : 9, h.s, h.k === 'ink' ? '#10162e' : '#f6f0e0'); if (h.k === 'egg') { g.fillStyle = '#f2b52a'; g.beginPath(); g.arc(0, 0, 3.4, 0, TAU); g.fill(); } else { g.fillStyle = 'rgba(150,180,255,.18)'; g.beginPath(); g.ellipse(-6, -5, 7, 3, .5, 0, TAU); g.fill(); } } }
    else if (h.k === 'fire') { if (h.f > 0) { g.translate(x, y - up); g.fillStyle = '#ff9a3c'; g.beginPath(); g.arc(0, 0, 3.6, 0, TAU); g.fill(); g.fillStyle = '#ffe7b0'; g.beginPath(); g.arc(0, 0, 1.8, 0, TAU); g.fill(); } else { g.globalAlpha = clamp(h.t, 0, 1) * .5; g.fillStyle = '#2a1712'; g.beginPath(); g.arc(x, y, 25, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,120,50,.8)'; g.lineWidth = 1.2; g.stroke(); } }
    g.restore(); }
  for (const p of people) if (p.role === 'boss' && !p.dead && p.vis > .1 && p.wind > 0 && bossG(p) > 2) { const G0 = bossG(p), r = G0 === 3 ? 52 : G0 === 5 ? 34 : 0; if (!r) continue; g.fillStyle = `rgba(255,70,50,${.15 + .1 * Math.sin(blink * 22)})`; g.strokeStyle = 'rgba(255,90,70,.65)'; g.lineWidth = 1.2; g.beginPath(); g.arc(p.x, p.y, r, 0, TAU); g.fill(); g.stroke(); }
}
function blob(c, r, s, f) { const N = r > 40 ? 72 : 22; c.fillStyle = f; c.beginPath(); for (let i = 0; i <= N; i++) { const a = i / N * TAU, q = r * (.78 + .22 * Math.sin(a * 3 + s) + .14 * Math.sin(a * 7 + s * 2)); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); for (let i = 0; i < 5; i++) { const a = s + i * 1.4, q = r * (1.05 + (i * .37 + s) % .4); c.beginPath(); c.arc(Math.cos(a) * q, Math.sin(a) * q, r * (.07 + i % 3 * .04), 0, TAU); c.fill(); } }
function hazHud() { // what's on your eyes
  const W0 = view.w, H1 = view.h, m = Math.min(W0, H1);
  if (INKT > 0) { g.save(); g.globalAlpha = clamp(INKT / 1.1, 0, 1) * .93; for (let i = 0; i < 6; i++) { const x = W0 / 2 + (h2(i, INKS | 0, 1) - .5) * m * 1.3, y = H1 / 2 + (h2(i, INKS | 0, 2) - .5) * m * .95 + (3 - INKT) * (8 + i * 5); g.save(); g.translate(x, y); blob(g, m * (.12 + h2(i, INKS | 0, 3) * .1), i * 2 + INKS, '#0d1226'); g.restore(); } g.restore(); }
  if (EGGT > 0) { g.save(); g.globalAlpha = clamp(EGGT, 0, 1) * .9; g.translate(W0 * .5 + m * .2, H1 * .4 + (1.6 - EGGT) * 30); blob(g, m * .13, INKS + 3, '#fbf6e8'); g.fillStyle = '#f2b52a'; g.beginPath(); g.arc(0, 0, m * .045, 0, TAU); g.fill(); g.restore(); }
}

/* ---------- the ones who throw things ---------- */
const THROWS = { 4: 'ink', 7: 'case', 8: 'egg' };
function tossTick(p, D, dt) {
  const G0 = p.den ? p.den - 1 : world.hangs[p.h - 1] ? world.hangs[p.h - 1].g : p.bg || 4, k = THROWS[G0] || 'ink'; if (p.wind > 0) { if ((p.wind -= dt) <= 0) { p.wind = 0; p.sw = 1; snd.play('swing', p.x, p.y); const n = P.car ? 0 : 20; haz(k, p.x, p.y, P.x + (P.vx || 0) * .4 + (R() - .5) * n, P.y + (P.vy || 0) * .4 + (R() - .5) * n, 0); } return true; }
  p.tt = (p.tt === undefined ? .8 + R() : p.tt) - dt; if (p.tt < 0 && D > 46 && D < 270 && p.sees) { p.tt = 3.6 + R() * 1.8; p.wind = .4; p.a = Math.atan2(P.y - p.y, P.x - p.x); return true; } return false;
}

/* ---------- the bosses ---------- */
const nearAll = (p, r, f) => { for (const q of duo()) if (!q.dead && hyp(q.x - p.x, q.y - p.y) < r) as(q, () => f(q)); };
function helpers(p, g, roles, s) { bossSay(p, s); const b = buildings[p.b], d = b && b.back; if (!d) return; roles.forEach((r, i) => mkP('gang', d.x + (i - (roles.length - 1) / 2) * 20, b.flip ? d.y + 26 : b.y * T - 14, { b: b.id, den: g + 1, role: r, gun: ROLES[r].gun, hp: ROLES[r].hp + gHard(g) - 10, hx: d.x, hy: d.y + (b.flip ? -30 : 30), shirt: gShirt(g), cap: GANGS[g].c, mad: 1, madT: time + 25 })); }
function volley(p, dt, to, aimed, n, gap, rest, dmg, sp, s, x) { p.cool -= dt; if (p.cool >= 0 || !aimed) return; p.vol = (p.vol || n) - 1; p.cool = p.vol > 0 ? gap : rest; shoot(p, to + (R() - .5) * sp, x || 0, dmg, 1); p.muz = .05; snd.play(s, p.x, p.y); }
function bossMore(p, D, dt, g, to, turn, step0, aimed) {
  const step = (a, v) => { const bad = a => blocksWalk(tileAt(p.x + Math.cos(a) * 15, p.y + Math.sin(a) * 15)); if (bad(a)) { const s = p.side || 1; for (const d of [.7 * s, -.7 * s, 1.4 * s, -1.4 * s]) if (!bad(a + d)) { a += d; v *= .85; break; } } step0(a, v); };
  const low = p.hp < bossHp(g) * .5, see = p.sees; p.big2 = (p.big2 === undefined ? 3 : p.big2) - dt;
  if (g === 3) { // Old Harrow: a scythe that hits everything around him, crows, and then the lights go
    if (p.wind > 0) { turn(3); if ((p.wind -= dt) <= 0) { p.wind = 0; p.sw = 1; p.cool = .75; snd.play('swing', p.x, p.y); part(p.x, p.y, 14, { v: 210, c: '#d8d2b8', r: 1.5, life: .22, k: 1 }); nearAll(p, 53, q => { if (q.car) hurtCar(q.car, 14, 1); else hitPlayer(34, 'Old Harrow cut you down.'); }); } return; }
    turn(6); p.cool -= dt; if (D < 44) { if (p.cool < 0) { p.wind = low ? .42 : .56; } } else { const s = los(p.x, p.y, P.x, P.y, blocksWalk) ? null : footStep(p); if (s) move(p, s.x, s.y, 96, dt); else step(to, low ? 112 : 92); }
    if (p.big < 0 && see) { p.big = low ? 4.4 : 6; bossSay(p, pick(['Get him!', 'They’re hungry.', 'Fly!'])); snd.play('swing', p.x, p.y); for (let i = 0; i < (low ? 4 : 3); i++) haz('crow', p.x + (R() - .5) * 20, p.y + (R() - .5) * 20, p.x + Math.cos(to + i - 1) * 40, p.y + Math.sin(to + i - 1) * 40, 0); }
    if (low && p.big2 < 0) { p.big2 = 17; bossSay(p, 'Lights out.'); haz('dark', p.x, p.y, p.x, p.y, 9); } return;
  }
  if (g === 4) { // Mister Ink: a wall of bullets, and a bottle of ink whenever you get comfortable
    if (low && !p.called) { p.called = 1; helpers(p, g, ['toss', 'rush'], 'Extra! Extra!'); }
    if (p.wind > 0) { if ((p.wind -= dt) <= 0) { p.wind = 0; p.sw = 1; snd.play('swing', p.x, p.y); for (let i = low ? -1 : 0; i < (low ? 2 : 1); i++) haz('ink', p.x, p.y, P.x + (P.vx || 0) * .45 + i * 44, P.y + (P.vy || 0) * .45 + (i ? 26 * (R() - .5) : 0), 0); } return; }
    if (p.big < 0 && see && D < 300) { p.big = low ? 3 : 4; p.wind = .38; return; } turn(4.4); volley(p, dt, to, aimed, 9, .07, 1.1, 10, .2, 'g:machine'); step(to + p.side * (D > 170 ? .7 : D < 85 ? 2.4 : 1.5), 74); return;
  }
  if (g === 5) { // The Doorman: walks at you, pulls you in with the rope, then throws you out
    if (p.wind > 0) { turn(4); if ((p.wind -= dt) <= 0) { p.wind = 0; p.sw = 1; p.cool = .8; snd.play('swing', p.x, p.y); nearAll(p, 36, q => { if (q.car) hurtCar(q.car, 20, 1); else { hitPlayer(38, 'The Doorman threw you out.'); snd.play('thud', q.x, q.y); } }); } return; }
    if (p.pull > 0) { p.pull -= dt; if (p.pull <= 0) p.wind = .34; return; } turn(3.6);
    if (p.big < 0 && see && !P.car && D > 58 && D < 250 && los(p.x, p.y, P.x, P.y, blocksWalk)) { p.big = low ? 3.4 : 5; p.pull = .5; bossSay(p, pick(['You’re not on the list.', 'Come here.', 'This way, sir.'])); snd.play('twang', p.x, p.y); haz('rope', p.nid, 0, 0, 0, P.pid || 0); return; }
    if (D < 34) { if ((p.cool -= dt) < 0) p.wind = .42; return; } step(to, low ? 82 : 58); volley(p, dt, to, aimed, 2, .3, 1.2, 22, .06, 'g:revolver'); return;
  }
  if (g === 6) { // Take Two: rolls out of the way, sets the floor on fire, and doesn't stay down
    if (p.roll > 0) { p.roll -= dt; step(p.ra, 260); if (R() < .4) part(p.x, p.y, 1, { v: 16, c: '#8a8172', r: 2.2, life: .35, grow: 4, k: 2 }); return; }
    if (p.big2 < 0) { p.big2 = 1.6 + R() * 1.5; p.roll = .34; p.ra = to + p.side * (D < 90 ? 2.2 : 1.3); return; }
    if (p.big < 0 && see) { p.big = low || p.up2 ? 2.6 : 3.8; p.sw = 1; bossSay(p, pick(['Action!', 'Light it up!', 'Quiet on set!'])); for (let i = -1; i < 2; i++) haz('fire', p.x, p.y, P.x + (P.vx || 0) * .4 + i * 40 * Math.sin(to) * -1, P.y + (P.vy || 0) * .4 + i * 40 * Math.cos(to), 0); }
    turn(5.4); volley(p, dt, to, aimed, 6, .13, .9, 15, .13, 'g:duals'); step(to + p.side * (D > 160 ? .6 : D < 90 ? 2.3 : 1.5), 92); return;
  }
  if (g === 7) { // Carousel: suitcases all around you. Find the gap
    if (p.wind > 0) { if ((p.wind -= dt) <= 0) { p.wind = 0; p.sw = 1; snd.play('swing', p.x, p.y); const n = low ? 7 : 5, a0 = R() * TAU, skip = R() * n | 0; for (let i = 0; i < n; i++) if (i !== skip) { const a = a0 + i / n * TAU, x = P.x + Math.cos(a) * 62, y = P.y + Math.sin(a) * 62; if (!blocksWalk(tileAt(x, y))) haz('case', p.x, p.y, x, y, .6); } if (low) haz('case', p.x, p.y, P.x, P.y, .6); } return; }
    if (low && !p.called) { p.called = 1; helpers(p, g, ['toss', 'shield', 'toss'], 'Final call!'); }
    if (p.big < 0 && see && D < 320) { p.big = low ? 4.2 : 5.4; p.wind = .6; bossSay(p, pick(['Is this yours?', 'Claim it!', 'Fragile!'])); return; }
    if (p.big2 < 0 && see) { p.big2 = 2.6; p.sw = 1; haz('case', p.x, p.y, P.x + (P.vx || 0) * .5, P.y + (P.vy || 0) * .5, .55); }
    turn(3.8); volley(p, dt, to, aimed, 12, .06, 1.2, 14, .17, 'g:pdw'); step(to + p.side * (D > 190 ? .6 : D < 110 ? 2.5 : 1.5), 66); return;
  }
  // Robin: never stands still
  if (p.roll > 0) { p.roll -= dt; step(p.ra, 245); return; } if (p.big2 < 0) { p.big2 = 1.1 + R(); p.roll = .3; p.ra = to + p.side * (D > 170 ? .5 : D < 80 ? 2.6 : 1.4); return; }
  if (p.wind > 0) { if ((p.wind -= dt) <= 0) { p.wind = 0; p.sw = 1; snd.play('swing', p.x, p.y); const n = low ? 7 : 5; for (let i = 0; i < n; i++) { const a = to + (i - (n - 1) / 2) * .17; haz('egg', p.x, p.y, p.x + Math.cos(a) * Math.max(60, D), p.y + Math.sin(a) * Math.max(60, D), 16); } } return; }
  if (p.big < 0 && see && D < 260) { p.big = low ? 2.2 : 3.2; p.wind = .32; return; } if (low && !p.called) { p.called = 1; helpers(p, g, ['rush', 'toss'], 'Up, everybody! Up!'); }
  turn(6); volley(p, dt, to, aimed, 7, .06, .8, 9 + st.hm * .7, .16, 'g:smg'); step(to + p.side * (D > 160 ? .6 : D < 90 ? 2.4 : 1.5), 104);
}
/* stuntmen get up again. Half the crew does it once, and Take Two always does */
function getsUp(p, a) {
  if (p.kind !== 'gang' || p.up2 || (p.den ? p.den - 1 : world.hangs[p.h - 1] ? world.hangs[p.h - 1].g : -1) !== 6) return false; const boss = p.role === 'boss'; if (!boss && p.nid % 2) return false;
  p.up2 = 1; p.hp = boss ? bossHp(6) * .6 : 34; p.ko = boss ? 2.4 : 1.7; p.again = 1; p.kf = 0; p.a = a; p.wind = p.aim = p.roll = 0; decal({ k: 'pool', x: p.x, y: p.y, a: R() * TAU }); snd.near('fall', p.x, p.y, 1, 1, .22); return true;
}

/* ---------- stash houses ---------- */
function trapWatch() {
  birdWatch();
  for (const b of world.traps) {
    const g = b.den - 1, N = GANGS[g], d = denOf(g), k = b.kn = b.kn || { tr: d.tr || 0 }, F = b.front; if (!F) continue;
    if (!d.tf && isOpenAt(F.x, F.y) && hyp(F.x - ME.x, F.y - ME.y) < 260) { setDen(g, { tf: 1 }); snd.play('up'); hooks.toast('You found a ' + (N.s || N.name) + ' stash house.'); if (!st.tips.trap) { st.tips.trap = 1; hooks.tip('Every gang keeps a stash house. Clean it out and their boss is weaker for a while.'); } hooks.changed(); }
    if ((d.tr || 0) > k.tr) { k.tr = d.tr; snd.play('win'); hooks.toast('Stash house cleaned out. ' + N.boss + ' just got a lot weaker.'); gpsT = 0; hooks.changed(); save(); }
    if (NET.guest) continue; if (b.live && b.full && !people.some(p => p.b === b.id && p.kind === 'gang' && !p.dead)) { b.full = 0; b.shut = 1; setDen(g, { tf: 1, tr: st.played + TRAPOUT, tn: (d.tn || 0) + 1 }); }
    if (!b.live) b.full = 0; if (b.shut && !b.live && !trapOut(g) && !gangOut(g) && nearD(F.x, F.y) > 800) { b.shut = 0; resetB(b); }
  }
}
const trapMarks = pt => { for (const b of world.traps) { const g = b.den - 1; if (denOf(g).tf && !trapOut(g) && !gangOut(g)) pt({ x: b.front.x, y: b.front.y + 26 }, GANGS[g].l, (GANGS[g].s || GANGS[g].name) + ' stash house'); } };
function trapRoof(b, x, w, h) { const g = b.den - 1; x.save(); x.translate(w / 2, h * .46); x.rotate(.06); x.globalAlpha = .5; gangTag(x, g, 1.9); x.restore(); } // just a tag. They don't want visitors
function birdsBeat() { hooks.tip('The Early Birds are done for a while. No more empty vaults when you get there.'); }

/* ---------- what everybody wears on their head, from above. The color says which gang it is ---------- */
const GHATS = {}; for (const [i, g] of GANGS.entries()) if (i > 2) GHATS[g.c] = i;
function gangHat(c, p) {
  const G0 = GHATS[p.cap]; if (!G0) return false; const O = (x, y, a, b, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); }, boss = p.role === 'boss' || p.name;
  if (G0 === 3) { O(-.3, 0, 7.6, 7.8, '#8a6a2c'); O(-.3, 0, 7, 7.2, '#c79a45'); c.strokeStyle = 'rgba(90,60,16,.5)'; c.lineWidth = .5; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; c.beginPath(); c.moveTo(-.3 + Math.cos(a) * 4, Math.sin(a) * 4); c.lineTo(-.3 + Math.cos(a) * 7.8, Math.sin(a) * 8); c.stroke(); } O(-.6, 0, 3.9, 4, boss ? '#2a2018' : '#7a3a22'); O(-.6, 0, 3.4, 3.5, '#d8ad58'); }
  else if (G0 === 4) { O(-.5, 0, 4.1, 4.4, p.hair || '#2b2420'); c.fillStyle = '#e9e4d6'; c.beginPath(); c.moveTo(.4, -4.6); c.quadraticCurveTo(7.6, -3.6, 7.6, 0); c.quadraticCurveTo(7.6, 3.6, .4, 4.6); c.quadraticCurveTo(2.6, 0, .4, -4.6); c.fill(); c.fillStyle = p.cap; c.fillRect(-.2, -4.6, 1.5, 9.2); if (boss) O(-1.6, 0, 1.6, 1.6, '#141c3a'); }
  else if (G0 === 5) { O(-.5, 0, 4.2, 4.4, boss ? '#c99773' : p.hair || '#1b1714'); if (boss) O(-.5, 0, 4, 4.2, p.skin); c.fillStyle = '#101114'; c.fillRect(3, -3.4, 1.5, 6.8); c.fillStyle = p.cap; c.beginPath(); c.moveTo(6, 0); c.lineTo(7.8, -1.8); c.lineTo(7.8, 1.8); c.fill(); }
  else if (G0 === 6) { O(-.2, 0, 5.2, 5.2, shade(p.cap, .6)); O(-.2, 0, 4.8, 4.8, boss ? '#e8e4da' : p.cap); c.fillStyle = boss ? p.cap : '#f3ead4'; c.fillRect(-5, -1.1, 10, 2.2); c.fillStyle = '#14161a'; c.beginPath(); c.ellipse(3.6, 0, 1.7, 3.7, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(160,210,255,.5)'; c.fillRect(3.4, -2.4, .8, 2); }
  else if (G0 === 7) { O(-.5, 0, 4.2, 4.4, p.cap); O(3.3, 0, 2.6, 3.2, shade(p.cap, .75)); c.strokeStyle = '#d9b31e'; c.lineWidth = 1; c.beginPath(); c.arc(-.5, 0, 4.4, -1.9, 1.9, true); c.stroke(); for (const s of [-1, 1]) O(-.6, s * 4.6, 1.8, 1.4, '#17181c'); if (boss) O(-.5, 0, 1.7, 1.7, '#ffd23a'); }
  else { O(-.5, 0, 4.4, 4.6, boss ? '#a8322a' : '#6a4a2c'); c.fillStyle = shade(boss ? '#c8402a' : '#8a6438', .9); for (let i = -1; i < 2; i++) { c.beginPath(); c.moveTo(-3, i * 2.6); c.lineTo(-8 - (i ? 0 : 1.6), i * 3.6); c.lineTo(-3.4, i * 2.6 + 1.8); c.fill(); } O(2, 0, 2.6, 3.6, '#efe6d0'); c.fillStyle = p.cap; c.beginPath(); c.moveTo(3.8, -2.2); c.lineTo(9.4, 0); c.lineTo(3.8, 2.2); c.fill(); c.fillStyle = '#17181c'; c.fillRect(2.4, -2.8, 1.2, 1.2); c.fillRect(2.4, 1.6, 1.2, 1.2); }
  return true;
}
/* over their shirts */
function gangWear(c, p) { const G0 = GHATS[p.cap]; if (!G0) return; if (G0 === 7) { c.fillStyle = 'rgba(240,244,248,.85)'; c.fillRect(-4.2, -5.2, 8.4, 1.4); c.fillRect(-4.2, 3.8, 8.4, 1.4); } else if (G0 === 3) { c.fillStyle = '#c79a45'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) c.fillRect(-1.6 + i * 1.5, s * 8.2 - 1, .8, 2.4); c.fillStyle = 'rgba(120,40,30,.6)'; c.fillRect(-3, -3, 3, 3); } else if (G0 === 5) { c.fillStyle = '#efe9dc'; c.fillRect(1.6, -1.6, 2.6, 3.2); c.fillStyle = p.cap; c.fillRect(2, -.6, 2.4, 1.2); } else if (G0 === 4) { c.fillStyle = 'rgba(20,28,58,.75)'; c.fillRect(-1.6, -6.4, 4, 3); c.fillRect(-.6, 4, 3, 2); } }

/* ---------- their tags ---------- */
function gangTag2(c, g) {
  const L = (...l) => { c.beginPath(); for (let i = 0; i < l.length; i += 2) c.lineTo(l[i], l[i + 1]); c.stroke(); };
  if (g === 3) { L(0, -4, 0, 20); L(-20, 0, 20, 0); L(-20, 0, -25, 6); L(-20, 0, -26, -3); L(20, 0, 25, 6); L(20, 0, 26, -3); c.beginPath(); c.arc(0, -11, 7, 0, TAU); c.stroke(); L(-13, -16, 13, -16); L(-7, -17, -4, -26, 4, -26, 7, -17); }
  else if (g === 4) { L(-14, -20, 8, -20, 16, -12, 16, 18, -14, 18, -14, -20); L(8, -20, 8, -12, 16, -12); L(-8, -6, 9, -6); L(-8, 1, 9, 1); L(-24, 14, 24, -10); }
  else if (g === 5) { for (const s of [-1, 1]) { L(s * 20, -14, s * 20, 18); L(s * 14, 18, s * 26, 18); c.beginPath(); c.arc(s * 20, -18, 4, 0, TAU); c.stroke(); } c.beginPath(); c.moveTo(-20, -8); c.quadraticCurveTo(0, 20, 20, -8); c.stroke(); }
  else if (g === 6) { L(-18, -6, 18, -6, 18, 18, -18, 18, -18, -6); L(-18, -6, -20, -14, 15, -22, 17, -14, -18, -6); L(-10, -16, -5, -9); L(0, -19, 5, -12); c.font = '800 20px "Saira Condensed",sans-serif'; c.textAlign = 'center'; c.fillText('2', 0, 14); }
  else if (g === 7) { L(-20, -8, 20, -8, 20, 17, -20, 17, -20, -8); L(-7, -8, -7, -16, 7, -16, 7, -8); c.font = '800 20px "Saira Condensed",sans-serif'; c.textAlign = 'center'; c.fillText('?', 0, 12); }
  else { c.beginPath(); c.arc(-3, -1, 13, 0, TAU); c.stroke(); L(9, -6, 24, -1, 9, 4); L(-15, 4, -25, 12); L(-13, 9, -21, 18); c.beginPath(); c.arc(0, -5, 1.8, 0, TAU); c.fill(); }
}

/* ---------- what's in their hideouts ---------- */
function denFurn(x, b, c0, i, j, px, py, L, Rr, U, D) { // hands back true when it drew the tile
  const g = b.den - 1; if (b.trap || g < 3) return false; const f = (a, d, w, h, c) => { x.fillStyle = c; x.fillRect(px + a, py + d, w, h); }, l0 = L ? 0 : 1, r0 = Rr ? 0 : 1, u0 = U ? 0 : 1, d0 = D ? 0 : 1, base = c => f(l0, u0, 16 - l0 - r0, 16 - u0 - d0, c), edge = () => { if (!U) f(l0, 1, 16 - l0 - r0, 1.4, 'rgba(255,245,220,.22)'); if (!D) f(l0, 13.6, 16 - l0 - r0, 1.6, 'rgba(0,0,0,.35)'); if (!Rr) f(13.8, u0, 1.2, 16 - u0 - d0, 'rgba(0,0,0,.28)'); };
  if (g === 3 && c0 === 'o') { base('#b98f3c'); for (let n = 0; n < 12; n++) { x.strokeStyle = n % 3 ? 'rgba(110,78,24,.45)' : 'rgba(255,232,160,.5)'; x.lineWidth = .7; const u = h2(i, j, n) * 13, v = h2(i, j, n + 20) * 14; x.beginPath(); x.moveTo(px + u, py + v); x.lineTo(px + u + 3.4, py + v + (h2(i, j, n + 40) - .5) * 3); x.stroke(); } f(4, u0, .9, 16 - u0 - d0, '#6d3a24'); f(11, u0, .9, 16 - u0 - d0, '#6d3a24'); edge(); return true; }
  if (g === 4 && c0 === 't') { base('#4a555e'); for (let n = 0; n < 2; n++) { f(L ? 0 : 1, 2 + n * 8, 16 - l0 - r0, 4.6, '#8d99a2'); f(L ? 0 : 1, 2.8 + n * 8, 16 - l0 - r0, 1, '#dfe6ea'); } if ((i + j) % 3 === 0) { f(3, 3, 10, 10, '#efeadd'); f(4.4, 5, 7, .9, '#5a5a5e'); f(4.4, 7, 7, .9, '#8a8a8e'); f(4.4, 9, 4, .9, '#8a8a8e'); } else if ((i + j) % 5 === 1) f(6, 5, 5, 5, ['#1b2550', '#a8352b', '#d9b31e'][i % 3]); edge(); return true; }
  if (g === 5 && c0 === 'o') { base('#6d1638'); x.fillStyle = '#8f2450'; rr(x, px + 1.6, py + 1.6, 12.8, 12.8, 4); x.fill(); x.fillStyle = 'rgba(255,190,215,.28)'; rr(x, px + 3, py + 2.6, 9.6, 3.6, 1.8); x.fill(); x.fillStyle = '#d9b04a'; x.beginPath(); x.arc(px + 8, py + 8.6, .9, 0, TAU); x.fill(); edge(); return true; }
  if (g === 5 && c0 === 'c') { base('#24161e'); f(l0, u0, 16 - l0 - r0, 1.8, '#c79a45'); f(l0, 3.6, 16 - l0 - r0, 9, '#3a2430'); if (h2(i, j) < .55) { const c = ['#2f7a4a', '#c79a45', '#8a1f5a', '#cfe4ea'][(h2(i, j, 4) * 4) | 0]; x.fillStyle = c; x.beginPath(); x.arc(px + 5, py + 8, 2.3, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.arc(px + 4.4, py + 7.4, .8, 0, TAU); x.fill(); f(10, 6, 3, 3.4, 'rgba(220,240,250,.55)'); } edge(); return true; }
  if (g === 6 && c0 === 's') { const c = ['#7aa8c9', '#d8a45a', '#c96a4a', '#6a8f5a'][((b.x + j) * 3) & 3]; base('#7a5a36'); f(l0, 2, 16 - l0 - r0, 7, c); x.fillStyle = 'rgba(255,255,255,.6)'; if (h2(i, j) < .5) { x.beginPath(); x.ellipse(px + 7, py + 4.6, 4.4, 1.5, 0, 0, TAU); x.fill(); } f(l0, 9, 16 - l0 - r0, 1.2, '#4a3420'); x.strokeStyle = '#4a3420'; x.lineWidth = 1; x.beginPath(); x.moveTo(px + 3, py + 10); x.lineTo(px + 8, py + 14.6); x.lineTo(px + 13, py + 10); x.stroke(); return true; }
  if (g === 7 && c0 === 'c') { base('#5a636a'); const wide = L || Rr; for (let n = 0; n < 4; n++) if (wide) { f(n * 4, 2.6, 3.4, 10.8, '#23272b'); f(n * 4, 2.6, 3.4, 1, '#3b4147'); } else { f(2.6, n * 4, 10.8, 3.4, '#23272b'); f(2.6, n * 4, 10.8, .9, '#3b4147'); } if (h2(i, j) < .3) { const c = ['#7a3a2a', '#2f5a7a', '#4a5a2c', '#8a7a3a'][(h2(i, j, 5) * 4) | 0]; f(3, 4.4, 10, 7.6, 'rgba(0,0,0,.4)'); f(2.4, 3.6, 10, 7.4, c); f(2.4, 3.6, 10, 1, 'rgba(255,255,255,.3)'); f(5.6, 2.4, 3.6, 1.4, '#17181c'); } edge(); return true; }
  if (g === 8 && (c0 === 'o' || c0 === 'b')) { base('#6a4a2c'); for (let n = 0; n < 16; n++) { x.strokeStyle = ['#8a6438', '#a87f4a', '#4f361e'][n % 3]; x.lineWidth = 1.1; const a = h2(i, j, n) * TAU, u = px + 3 + h2(i, j, n + 9) * 10, v = py + 3 + h2(i, j, n + 19) * 10; x.beginPath(); x.moveTo(u - Math.cos(a) * 3, v - Math.sin(a) * 3); x.lineTo(u + Math.cos(a) * 3, v + Math.sin(a) * 3); x.stroke(); } if (c0 === 'b') { x.fillStyle = '#efe6d0'; x.beginPath(); x.ellipse(px + 8, py + 8, 4, 3, .4, 0, TAU); x.fill(); } edge(); return true; }
  if (c0 === 't') { base('#5a4028'); edge(); if (h2(i, j) < .5) { f(4, 4, 6, 7, '#d8d2c2'); f(5, 5.4, 4, .8, '#6a665c'); } return true; }
  return false;
}
