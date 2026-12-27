// REDLINE - big hits. Slow motion, a tiny freeze when something heavy lands, cars that flip and roll, and explosions that throw things around.
// Online nobody can slow the city down for everybody else, so there you only get the camera and the sound of it.
'use strict';
const SLO = { t: 0, k: 1, z: 0, hold: 0, cd: 0, now: 0, near: new Map(), streak: 0, last: -99, vig: 0 };
const sloNow = () => performance.now() / 1000;
function slowMo(sec, k = .25, force) { // sec = how long it lasts for you, k = how slow the city gets
  const n = sloNow(); if (OPT.slow === false || mode !== 'play' || ME.dead && !force || WATCH || n < SLO.cd || HUNT.on && HUNT.on.arrest) return false; SLO.t = sec; SLO.k = k; SLO.cd = n + sec + 8; snd.near('whoosh', ME.x, ME.y, .5, .42); return true;
}
function hitStop(ms) { if (!NET.live && OPT.slow !== false && mode === 'play' && !(SLO.t > 0)) SLO.hold = Math.max(SLO.hold, ms / 1000); }
function timeBend(raw) { // real seconds in, city seconds out
  const on = SLO.t > 0; if (on) SLO.t -= raw; SLO.z = lerp(SLO.z, on ? 1 : 0, 1 - Math.exp(-raw * (on ? 12 : 5))); if (SLO.z < .003) SLO.z = 0;
  if (NET.live) return raw; if (SLO.hold > 0) { SLO.hold -= raw; return raw * .06; } return SLO.z ? raw * lerp(1, SLO.k, SLO.z) : raw;
}
const sloRate = () => SLO.z > .05 ? lerp(1, .58, SLO.z) : 1; // sounds drop with it
const bad4 = q => !q.dead && !(q.ko > 0) && (q.kind === 'cop' ? deadly() && heat > 0 : (q.kind === 'gang' || q.kind === 'guard') && q.mad);
function tookOut(p) { // somebody just dropped. P = who did it
  if (!['cop', 'guard', 'gang'].includes(p.kind)) return; P.tkN = time - (P.tkT || -99) < 15 ? (P.tkN || 0) + 1 : 1; P.tkT = time; const boss = p.role === 'boss';
  if (!boss && (P.tkN < 3 || people.some(q => q !== p && bad4(q) && hyp(q.x - p.x, q.y - p.y) < 640) || cars.some(c => !c.boom && (c.ai === 'goon' || c.cop && c.crew && deadly() && heat > 0) && hyp(c.x - p.x, c.y - p.y) < 700))) return;
  P.tkN = 0; if (P === ME) slowMo(boss ? 1.5 : 1.1, .2); else NET.tell('slo', boss ? 1.5 : 1.1);
}

/* ---------- cars that flip ---------- */
const HEAVY9 = c => weigh(c) > 1.95 || tough(c) || c.bike || c.boom || c.rail, whose = c => ALL.some(q => q.car === c && !q.pass), rolling = c => !!c.flp;
function flipCar(c, s, v, net) { // s = which side it goes over, v = how hard. Runs on whoever is in charge of the car, and then everybody draws it
  if (HEAVY9(c) || c.flp || c.up || RACE.on && RACE.on.s === 'go') return false; const you = whose(c) || c.mine || c.keep || c.crewvan || c.swap, n = you ? 2 : v > 300 || R() < .3 ? 3 : R() < .55 ? 1 : 2, T9 = .34 + n * .3; // yours always lands on its wheels
  c.flp = { t: time, T: T9, n, s }; c.knock = T9 + .6; NET.guest ? NET.tell('flp', c.nid, s, n, T9) : NET.ev('flp', c.nid, s, n, T9); snd.play('crash', c.x, c.y); part(c.x, c.y, 10, { v: 130, c: '#bfe0e4', r: 1.3, life: .6, k: 1 });
  if (you) { hurtCar(c, c.max0 * .2, 0); for (const q of ALL) if (q.car === c) { if (q === ME) { hurtP(9, 'You rolled your car.'); cam.shake = 10; } } } else { c.hp = Math.min(c.hp, n % 2 ? 1 : c.hp * .4); }
  if (hyp(c.x - ME.x, c.y - ME.y) < 300 && ME.car && (c === ME.car || (c.cop || c.ai === 'goon') && time - (c.hitBy || -9) < 1.5)) slowMo(.9, .26); return true;
}
function gotFlip(c, s, n, T9) { if (c) { c.flp = { t: time, T: T9, n, s }; } }
function rollTick(c, dt) { // hands back true while it's rolling or lying on its roof
  if (c.up) { const f = Math.exp(-2.1 * dt); c.vx *= f; c.vy *= f; c.w = (c.w || 0) * f; c.a += c.w * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.thr = c.st = 0; const v = hyp(c.vx, c.vy); if (v > 25) { if (R() < .7) part(c.x + (R() - .5) * c.L * .7, c.y + (R() - .5) * c.W, 1, { v: 60, a: Math.atan2(-c.vy, -c.vx), arc: .8, c: '#ffcf7a', r: 1.1, life: .3, k: 1 }); if (R() < dt * v * .1) decal({ k: 'gouge', x: c.x + (R() - .5) * 12, y: c.y + (R() - .5) * 12, a: Math.atan2(c.vy, c.vx) }); } wallCar(c); return true; }
  const r = c.flp; if (!r) return false; const u = (time - r.t) / r.T, f = Math.exp(-.75 * dt); c.thr = c.st = 0; c.vx *= f; c.vy *= f; c.a += (c.w || 0) * dt * .5; c.x += c.vx * dt; c.y += c.vy * dt; wallCar(c); const k = Math.floor(clamp(u, 0, 1) * r.n * 2);
  if (k !== r.k) { r.k = k; if (k) { snd.play(k % 2 ? 'smash' : 'bump', c.x, c.y); part(c.x, c.y, 7, { v: 150, c: k % 2 ? '#bfe0e4' : '#ffcf7a', r: 1.4, life: .5, k: 1 }); part(c.x, c.y, 3, { v: 40, c: '#8a8172', r: 4, life: .7, grow: 9, k: 2 }); if (c === ME.car) cam.shake = Math.max(cam.shake, 6); } }
  if (u >= 1) { c.flp = null; if (r.n % 2) { const was = c.ai; c.up = 1; c.ai = null; c.crew = 0; c.fire = 3 + R() * 1.6; if (was === 'traffic' && !NET.guest) { const a = c.a + Math.PI / 2, x = c.x + Math.cos(a) * 26, y = c.y + Math.sin(a) * 26; if (!blocksWalk(tileAt(x, y))) { const p = mkPed(x, y); p.st = 'run'; p.t = 7; p.umb = false; } } } else if (!(c.hp > 0) && !c.fire) c.fire = 3; }
  return true;
}
function flipHit(c, nx, ny, J, by) { // it got hit. nx, ny = which way it was pushed
  if (!mineCar(c) || J < 120 || HEAVY9(c) || c.flp || c.up) return; const sa = Math.sin(c.a), ca = Math.cos(c.a), side = -nx * sa + ny * ca; if (by && whose(by)) c.hitBy = time; if (Math.abs(side) < .55) return; const mine = whose(c), need = (mine ? 235 : 150) * Math.sqrt(weigh(c)); if (J < need || R() > (J - need) / 130 + (mine ? .2 : .45)) return; flipCar(c, Math.sign(side), J);
}
/* where it is in the roll, for drawing. Hands back null when all four wheels are on the ground */
const rollOf = c => c.flp ? (() => { const u = clamp((time - c.flp.t) / c.flp.T, 0, 1); if (u >= 1 && !(c.flp.n % 2)) { c.flp = null; return null; } return { a: (1 - (1 - u) * (1 - u)) * c.flp.n * Math.PI, s: c.flp.s, up: Math.abs(Math.sin(u * c.flp.n * Math.PI)) * (1 - u * .5) * 9 }; })() : c.up ? { a: Math.PI, s: 1, up: 0 } : null;
const UND = new Map(); function underOf(c) { // the bottom of a car
  const k = c.type + (c.boom ? 'x' : ''); let q = UND.get(k); if (q) return q; const z = 4, L = c.L, W = c.W, hl = L / 2, hw = W / 2; q = mk((L + 8) * z, (W + 8) * z); const x = q.getContext('2d'), F = (a, b, w, h, f, r = 1) => { x.fillStyle = f; rr(x, a, b, w, h, r); x.fill(); }; x.scale(z, z); x.translate(hl + 4, hw + 4); const dk = c.boom;
  F(-hl, -hw, L, W, dk ? '#141212' : '#2b2d31', 4); F(-hl + 1.5, -hw + 1.5, L - 3, W - 3, dk ? '#1b1918' : '#3a3d42', 3); F(-hl + 3, -1.9, L - 9, 3.8, '#23252a', 1); F(-hl + 1, hw * .34, L * .72, 2.1, dk ? '#2a2624' : '#8b8f94', 1); F(-hl * .52, hw * .24, L * .2, 4.2, dk ? '#262321' : '#767b81', 2); F(hl * .34, -hw * .52, L * .22, W * .52, dk ? '#221f1e' : '#54585e', 2); F(-hl * .66, -hw * .6, L * .2, W * .42, dk ? '#24211f' : '#4a4e54', 2);
  for (const u of [hl * .58, -hl * .58]) { F(u - 1, -hw + 1, 2, W - 2, '#1c1e21', .5); for (const s of [-1, 1]) { F(u - 4.6, s > 0 ? hw - 4.2 : -hw + .2, 9.2, 4, '#0d0d0f', 1.4); F(u - 2.4, s > 0 ? hw - 3.2 : -hw + 1.2, 4.8, 2, dk ? '#2a2725' : '#8d959b', .8); } } F(-hl + 1, -hw + 1, L - 2, 1.1, 'rgba(255,255,255,.1)', .5);
  UND.set(k, q); return q;
}
function drawFlip(c, r) { // over and over. Seen from above the car gets thin, then you see the bottom of it
  const z = Math.cos(r.a), t = Math.sin(r.a), H9 = c.W * .5, w = c.W * Math.abs(z), h = H9 * Math.abs(t), col = c.boom ? '#1c1a1a' : c.col, sd = r.s * Math.sign(t * (z || 1)); g.save(); g.translate(2.5 + r.up * .7, 3.5 + r.up); g.rotate(c.a); g.fillStyle = `rgba(0,0,0,${.42 - r.up * .02})`; rr(g, -c.L / 2, -(w + h) / 2, c.L, w + h, 5); g.fill(); g.restore();
  g.save(); g.rotate(c.a); const k = 1 + r.up * .012; g.scale(k, k); if (h > .6) { const y = sd > 0 ? w / 2 - .5 : -w / 2 - h + .5; g.fillStyle = shade(col[0] === '#' ? col : '#555555', .55); rr(g, -c.L / 2 + 1, y, c.L - 2, h, 2); g.fill(); g.fillStyle = 'rgba(150,185,205,.45)'; g.fillRect(-c.L * .22, y + h * .18, c.L * .4, h * .34); for (const u of [-.29, .29]) { g.fillStyle = '#0d0d0f'; g.beginPath(); g.ellipse(c.L * u, y + h * .78, 5, Math.max(.6, h * .3), 0, 0, TAU); g.fill(); } }
  g.save(); g.scale(1, Math.max(.05, Math.abs(z))); const q = z > 0 ? carSprite(c) : underOf(c); g.drawImage(q, -c.L / 2 - 4, -c.W / 2 - 4, c.L + 8, c.W + 8); if (z < 0 && !c.boom && c.up) { const sp = Math.max(0, 1 - 0); for (const u of [.29, -.29]) for (const s of [-1, 1]) { g.fillStyle = `rgba(200,206,210,${.35 * sp})`; g.save(); g.translate(c.L * u, s * (c.W / 2 - 2)); g.fillRect(-3 + ((blink * 26) % 5), -.7, 1.2, 1.4); g.restore(); } } g.restore(); g.restore();
}

/* ---------- explosions throw things ---------- */
let DEB = []; // pieces flying through the air, and the ring. Only for looks
function debris(x, y, Z, cars1) {
  const D = hyp(x - cam.x, y - cam.y); if (D > 900) return; DEB.push({ k: 'ring', x, y, t: 0, T: .42, r: 120 * Z }); if (hyp(x - ME.x, y - ME.y) < 240) hitStop(55); if (D < 620) DEB.push({ k: 'flash', x, y, t: 0, T: .12, r: 170 * Z }); const n = (lite ? 5 : 12) * Z | 0;
  for (let i = 0; i < n; i++) { const a = R() * TAU, v = 90 + R() * 260 * Z; DEB.push({ k: cars1 && i < 2 ? 'tire' : i % 3 ? 'bit' : 'sheet', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, z: 3, vz: 90 + R() * 150, a: R() * TAU, w: (R() - .5) * 22, t: 0, T: 2.2 + R() * 1.6, s: .7 + R() * .8, c: pick(['#2a2725', '#3b3634', '#565c60', '#7a3a24']) }); } if (DEB.length > 140) DEB.splice(0, DEB.length - 140);
}
function debTick(dt) { if (!DEB.length) return; for (const d of DEB) { d.t += dt; if (d.vz === undefined) continue; if (d.z > 0 || d.vz > 0) { d.vz -= 420 * dt; d.z += d.vz * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.a += d.w * dt; if (d.z <= 0) { d.z = 0; if (d.vz < -60) { d.vz *= -.38; d.vx *= .55; d.vy *= .55; d.w *= .6; } else { d.vz = 0; d.vx = d.vy = 0; } } if (blocksShot(tileAt(d.x, d.y)) && d.z < 14) { d.vx *= -.4; d.vy *= -.4; d.x += d.vx * dt * 2; d.y += d.vy * dt * 2; } if (d.k === 'bit' && R() < .2) part(d.x, d.y - d.z, 1, { v: 5, c: '#3a3634', r: 1.4, life: .5, grow: 4, k: 2 }); } } DEB = DEB.filter(d => d.t < d.T); }
function drawDeb(on) {
  for (const d of DEB) { if (!on(d.x, d.y, d.r || 20)) continue; const u = d.t / d.T; if (d.k === 'ring') { const q = 1 - (1 - u) * (1 - u); g.strokeStyle = `rgba(255,232,190,${.75 * (1 - u)})`; g.lineWidth = 9 * (1 - u) + .6; g.beginPath(); g.arc(d.x, d.y, d.r * q + 6, 0, TAU); g.stroke(); continue; } if (d.k === 'flash') { const q = g.createRadialGradient(d.x, d.y, 4, d.x, d.y, d.r); q.addColorStop(0, `rgba(255,246,214,${.85 * (1 - u)})`); q.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = q; g.beginPath(); g.arc(d.x, d.y, d.r, 0, TAU); g.fill(); continue; }
    g.save(); g.globalAlpha = clamp((d.T - d.t) * 2, 0, 1); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(d.x + 2 + d.z * .3, d.y + 3 + d.z * .35, 3.4 * d.s, 2.4 * d.s, 0, 0, TAU); g.fill(); g.translate(d.x, d.y - d.z * .5); g.rotate(d.a); const s = d.s * (1 + d.z * .008); g.scale(s, s); if (d.k === 'tire') { g.fillStyle = '#0e0e10'; g.beginPath(); g.ellipse(0, 0, 5.4, 3.6 + Math.abs(Math.sin(d.a * 1.7)) * 1.6, 0, 0, TAU); g.fill(); g.fillStyle = '#7b8288'; g.beginPath(); g.ellipse(0, 0, 2.4, 1.6, 0, 0, TAU); g.fill(); } else if (d.k === 'sheet') { g.fillStyle = d.c; g.fillRect(-6, -3.4, 12, 6.8); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(-6, -3.4, 12, 1); } else { g.fillStyle = d.c; g.fillRect(-2.4, -1.4, 4.8, 2.8); } g.restore(); }
}
const wanted9 = c => c.mine || c.keep || c.crewvan || c.swap || c.cvoy || c.evs || c.evn || c.su || c.su2 || c.rail || tough(c) || ALL.some(q => q.car === c); // cars somebody needs. They don't catch fire from the one next to them
function flingAll(x, y, Z, src) { // everything close to an explosion gets thrown, and other wrecks catch fire
  for (const q of cars) { if (q === src || !mineCar(q) || q.rail) continue; const dx = q.x - x, dy = q.y - y, d = hyp(dx, dy) || 1; if (d > 125 * Z) continue; const k = (1 - d / (130 * Z)) * 330 * Z / Math.max(.6, weigh(q)), nx = dx / d, ny = dy / d; if (!q.boom && tough(q)) continue; q.vx += nx * k; q.vy += ny * k; q.w = (q.w || 0) + (R() - .5) * 5; if (q.boom || q.bike) continue; q.knock = 1; if (d < 82 * Z && k > 95 && !whose(q) && !wanted9(q) && R() < .75) flipCar(q, Math.sign(-nx * Math.sin(q.a) + ny * Math.cos(q.a)) || 1, 220 + k); if (d < 74 * Z && !wanted9(q) && !q.fire) { q.hp = Math.min(q.hp, q.max0 * .2); q.fire = .35 + R() * .9; } }
  if (!NET.guest) for (const p of people) if (p.kind !== 'pal' && p.kind !== 'ally' && (p.dead || p.ko > 0)) { const dx = p.x - x, dy = p.y - y, d = hyp(dx, dy) || 1; if (d > 105 * Z) continue; const k = (1 - d / (112 * Z)) * 380; p.kv = [dx / d * k, dy / d * k]; }
  const D = hyp(ME.x - x, ME.y - y); if (D < 175 * Z && D > 40 && ME.car && !ME.dead) slowMo(.7, .3);
}

/* ---------- close calls ---------- */
const FLQ = []; // explosions we heard about from somebody else
function impactTick(dt) {
  while (FLQ.length) flingAll(...FLQ.shift(), null); debTick(dt); for (const p of people) if (p.kv) { const [vx, vy] = p.kv, x = p.x + vx * dt, y = p.y + vy * dt; if (!blocksWalk(tileAt(x, p.y))) p.x = x; if (!blocksWalk(tileAt(p.x, y))) p.y = y; const f = Math.exp(-3.6 * dt); p.kv = Math.abs(vx) + Math.abs(vy) < 12 ? null : [vx * f, vy * f]; }
  const c = ME.car; if (!c || ME.pass || ME.dead) { if (SLO.near.size) SLO.near.clear(); return; } const v = hyp(c.vx, c.vy); if (c.flp || c.up) return;
  for (const q of cars) { if (q === c || q.boom || q.flp) continue; const dx = q.x - c.x, dy = q.y - c.y; if (dx * dx + dy * dy > 9000) { if (SLO.near.has(q.nid)) SLO.near.delete(q.nid); continue; } const rv = hyp(q.vx - c.vx, q.vy - c.vy), ca = Math.cos(c.a), sa = Math.sin(c.a), u = Math.abs(dx * ca + dy * sa), w = Math.abs(-dx * sa + dy * ca), gap = w - (c.W + q.W * (1 + Math.abs(Math.sin(q.a - c.a)))) / 2; let n = SLO.near.get(q.nid);
    if (c.knock > .4 || q.knock > .4) { SLO.near.set(q.nid, { bad: 1 }); continue; } if (u < (c.L + q.L) / 2 && v > 225 && rv > 270 && gap < 9) { n = n || { g: 99 }; n.g = Math.min(n.g, gap); n.rv = rv; SLO.near.set(q.nid, n); } else if (n && !n.bad && !n.done && u > (c.L + q.L) / 2 + 4) { n.done = 1; closeCall(n); }
  }
}
function closeCall(n) { SLO.streak = time - SLO.last < 7 ? SLO.streak + 1 : 1; SLO.last = time; snd.near('whoosh', ME.x, ME.y, .55, 1.35); floatText(ME.x, ME.y - 26, SLO.streak > 1 ? 'Close! x' + SLO.streak : 'Close!', '#ffe08a'); if (n.rv > 430 || SLO.streak === 3) slowMo(.55, .32); }
function sloEdge() { // darker edges while it's slow
  if (SLO.z < .02) return; const W0 = view.w, H1 = view.h, q = g.createRadialGradient(W0 / 2, H1 / 2, Math.min(W0, H1) * .32, W0 / 2, H1 / 2, Math.max(W0, H1) * .62); q.addColorStop(0, 'rgba(6,8,16,0)'); q.addColorStop(1, `rgba(6,8,16,${.62 * SLO.z})`); g.fillStyle = q; g.fillRect(0, 0, W0, H1);
}
