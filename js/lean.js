// REDLINE - guns out of the car. The driver's gun hangs out of the window. A passenger can use anything they carry, rifles too:
// when they start shooting they swing the door open and hang out of it, one hand on the roof. A few seconds after the last shot they get back in.
// Your friend in the passenger seat does the same when somebody shoots at you, and so does your crew when you drive away from a heist.
'use strict';
const NOCAR = new Set(['mini']), LEAN = { pals: [], t: 0 }, bigSeat = () => !!P.pass && !!P.car && !P.car.bike; // a minigun doesn't fit through any door
const carOk = g => !g || !!g.car || bigSeat() && !NOCAR.has(g.id);
function seatFix() { if (!P.car || gunFits()) return; setGun('fists'); const l = carried().filter(g => !g.melee && carOk(g)); if (l.length) setGun(l[0].id); } // you got behind the wheel with a rifle in your hands
const leaners = c => { const l = ALL.filter(q => q.car === c && !q.dead && !q.bust), s = l.filter(q => q.pass).sort((a, b) => (a.pid || 0) - (b.pid || 0)); return [...l.filter(q => !q.pass).map(q => [q, -1]), ...s.map((q, i) => [q, i]), ...(ME.car === c && !ME.pass && !s.length ? LEAN.pals.map((q, i) => [q, i]) : [])]; };
function seatAt(c, i) { // where they sit, seen from above. -1 is the driver, 0 next to them, 1 and 2 in the back
  const k = LOOKS[c.type] || {}, hl = c.L / 2, f = k.raw || k.r1 === undefined ? 1 : hl * k.r1 - 3, r = k.raw || k.r0 === undefined ? -9 : Math.min(f - 9, hl * k.r0 + 5); return { x: i < 1 ? f : r, s: i === -1 || i === 1 ? -1 : 1, w: c.W / 2 };
}
const seatOf = q => { const l = q.car ? leaners(q.car).find(z => z[0] === q) : null; return l ? seatAt(q.car, l[1]) : null; };
function gunSpot(q, a) { // where the bullet leaves from: next to the car, not from the middle of it
  const c = q.car, s = c && !c.bike && seatOf(q); if (!s) return null; const u = s.x + 2, v = s.s * (s.w + 4 + 5 * (q.ln || 0)), ca = Math.cos(c.a), sa = Math.sin(c.a), x = c.x + u * ca - v * sa + Math.cos(a) * 12, y = c.y + u * sa + v * ca + Math.sin(a) * 12; return blocksShot(tileAt(x, y)) ? null : [x, y];
}
const bodyOut = q => { const s = q.ln > .55 && seatOf(q); if (!s) return null; const c = q.car, u = s.x - 2, v = s.s * (s.w + 6), ca = Math.cos(c.a), sa = Math.sin(c.a); return [c.x + u * ca - v * sa, c.y + u * sa + v * ca]; }; // somebody hanging out of the door can get hit
function leanTick(dt) {
  ridePals(dt); for (const q of [...ALL, ...LEAN.pals]) {
    const c = q.car; if (!c || c.bike || q.dead) { q.ln = 0; q.lnT = 0; continue; } const gn = q.gun && q.gun !== 'fists'; if (gn && (q.flash > 0 || q === ME && mouse.down && !(q.reload > 0) && mode === 'play')) q.lnT = time + 2.1; if (q !== ME && q.flash > 0) q.flash -= dt;
    const s = seatOf(q), hot = gn && q.lnT > time && q.lnT < time + 4; let to = hot && s ? 1 : 0; if (to && q.pass) { const u = s.x - 2, v = s.s * (s.w + 9), ca = Math.cos(c.a), sa = Math.sin(c.a); if (blocksWalk(tileAt(c.x + u * ca - v * sa, c.y + u * sa + v * ca))) to = .25; } // no room to open the door
    const was = q.ln || 0; q.ln = lerp(was, to, 1 - Math.exp(-dt * (to > was ? 11 : 5))); if (q.pass && was < .3 && q.ln >= .3 || q.pass && was > .3 && q.ln <= .3) snd.near('cardoor', c.x, c.y, .7, was < .3 ? 1.1 : .95); if (q.ln < .004) q.ln = 0;
    if (q === ME && q.pass && q.ln > .5 && !st.tips.lean) { st.tips.lean = 1; hooks.tip('You can use any gun from the passenger seat, rifles too. While you’re hanging out of the door it’s easier to hit you.'); }
  }
}
/* ---------- the people who ride with you ---------- */
function ridePals(dt) {
  const c = ME.car, ok = c && !c.bike && !c.boom && !ME.pass && !ME.dead && !(NET.live && MATES.some(q => q.car === c)); let want = []; if (ok && RIDE.n) want = [RIDE.n]; else if (ok && live() && (nightNowPh() || {}).flee && c.crewvan | c.taken | c.mine | c.swap) want = st.crew.map(id => CREW.find(q => q.id === id)).filter(Boolean).sort((a, b) => (b.job === 'Shooter') - (a.job === 'Shooter')).slice(0, 2).map(q => q.name);
  if (LEAN.pals.map(q => q.name).join() !== want.join() || LEAN.pals.some(q => q.car !== c)) LEAN.pals = want.map((n, i) => { const w = CREW.find(q => q.name === n) || TINO; return { kind: 'pal', name: n, car: c, pass: 1, gun: i ? 'pistol' : 'smg', skin: w.skin, hair: w.hair || '#1d1714', shirt: w.shirt, cap: w.cap, hood: w.hood, st: 'idle', a: c.a, x: c.x, y: c.y, ent: null, cool: 1 + i * .4, ln: 0, lnT: 0, flash: 0, id: i, nid: 9001 + i }; });
  for (const q of LEAN.pals) { q.x = c.x; q.y = c.y; q.cool -= dt; const s = seatOf(q); if (!s) continue; const far = z => hyp(z.x - c.x, z.y - c.y), cp = deadly() && heat > 0, l = [...cars.filter(z => !z.boom && (z.ai === 'goon' || cp && z.cop && z.crew && z.ai === 'cop')), ...people.filter(z => !z.dead && !(z.ko > 0) && (z.kind === 'gang' && z.mad || cp && z.kind === 'cop'))].filter(z => far(z) < 290 && los(c.x, c.y, z.x, z.y)).sort((a, b) => far(a) - far(b)); if (!l.length) { q.a += angd(q.a, c.a + s.s * .5) * Math.min(1, dt * 4); continue; }
    const z = l[Math.min(q.id, l.length - 1)], a = Math.atan2(z.y + (z.vy || 0) * .15 - q.y, z.x + (z.vx || 0) * .15 - q.x); q.a += angd(q.a, a) * Math.min(1, dt * 7); q.lnT = Math.max(q.lnT, time + .9); if (q.cool > 0 || q.ln < .7 || Math.abs(angd(q.a, a)) > .3) continue; if (!(q.br > 0)) q.br = 3 + (R() * 3 | 0); q.br--; q.cool = q.br ? .13 : .9 + R() * .8; q.flash = .05; shoot(q, q.a + (R() - .5) * .16, gunOf('smg'), 6, 0); snd.play('smg', c.x, c.y);
  }
}
/* ---------- drawing it. Everything is measured from the middle of the car ---------- */
function drawLean(c) {
  if (c.bike || c.boom) return; for (const [q, i] of leaners(c)) { if (!q.gun || q.gun === 'fists') continue; const s = seatAt(c, i), gn = q === ME ? modGun(q.gun) : gunOf(q.gun), ga = angd(c.a, q.a); if (i >= 0 && q.ln > .3) hangOut(c, q, s, gn, ga); else gunArm(c, q, s, gn, ga); }
}
const muzzle = (e, z) => { g.fillStyle = '#ffe9b0'; g.beginPath(); g.moveTo(e, -1.6 * z); g.lineTo(e + 12 * z, 0); g.lineTo(e, 1.6 * z); g.lineTo(e + 5, 5 * z); g.lineTo(e + 1, 0); g.lineTo(e + 5, -5 * z); g.fill(); };
function gunArm(c, q, s, gn, ga) { // an arm over the door, with the gun hanging out. When they shoot, the shoulder and the head come out too
  const k = q.ln || 0, sd = s.s, w = s.w, dk = q.slv || shade(q.shirt, .66), sx = s.x, sy = sd * (w - 3 + k * 3), sway = Math.sin(blink * 7 + c.id * 9) * clamp(hyp(c.vx, c.vy) / 300, 0, 1) * .5, rc = q.flash > 0 ? 1.6 : 0; let hx = sx + 2 + Math.cos(ga) * (6 - rc), hy = sy + Math.sin(ga) * 6; hy = sd * Math.max(sd * hy, w + 3.4 + k); hy += sway;
  if (k > .05) { g.save(); g.globalAlpha *= Math.min(1, k * 2.5); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(sx + 1, sy + 3, 5, 6, 0, 0, TAU); g.fill(); g.fillStyle = q.shirt; g.beginPath(); g.ellipse(sx - .6, sy, 4.4, 6.2, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(sx - 2.4, sy, 2.4, 5.4, 0, 0, TAU); g.fill(); g.restore(); }
  g.lineCap = 'round'; g.strokeStyle = 'rgba(0,0,0,.32)'; g.lineWidth = 3.8; g.beginPath(); g.moveTo(sx, sy + 1.500); g.lineTo(hx + 1, hy + 2); g.stroke(); g.strokeStyle = dk; g.lineWidth = 3.8; g.beginPath(); g.moveTo(sx - 1, sy); g.quadraticCurveTo(sx - 2.4, sd * (w + 2.400), hx - Math.cos(ga) * 1.400, hy - Math.sin(ga) * 1.400); g.stroke();
  g.save(); g.translate(hx, hy); g.rotate(ga); MODELS.hold(g, gn, MODELS.modsFor(q, gn.id), -1.6, 1); if (q.flash > 0) muzzle(gn.len + 1, gn.pellets ? 1.500 : 1); g.restore(); g.fillStyle = q.skin; g.beginPath(); g.arc(hx, hy, 2, 0, TAU); g.fill();
  if (k > .05) { g.save(); g.globalAlpha *= Math.min(1, k * 2.5); g.translate(sx + 1.200, sy + sd * .6); g.rotate(clamp(ga, -1.900, 1.900)); g.fillStyle = q.skin; g.beginPath(); g.ellipse(.9, 0, 4.3, 3.900, 0, 0, TAU); g.fill(); g.fillStyle = q.cap || (q.hood ? dk : q.hair); g.beginPath(); g.ellipse(-.5, 0, 4, 4.300, 0, 0, TAU); g.fill(); if (q.cap) { g.beginPath(); g.ellipse(3.200, 0, 2.600, 3.200, 0, 0, TAU); g.fill(); } if (q.player && q.fit) fitHead(g, q); g.restore(); }
}
function hangOut(c, q, s, gn, ga) { // the whole body is out: feet on the edge of the car, one hand on the roof
  const k = S1(.3, 1, q.ln), sd = s.s, w = s.w, bx = s.x - 2.500, by = sd * (w - 3 + 9.500 * k), col = c.type === 'police' ? '#17181c' : c.col, sway = Math.sin(blink * 6 + (q.id || 0) * 2) * clamp(hyp(c.vx, c.vy) / 260, 0, 1) * .7;
  g.save(); g.translate(s.x + 7.500, sd * (w - .9)); g.rotate(-sd * 1.250 * k); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-12, 1.300, 13, 2.600); g.fillStyle = shade(col, .8); rr(g, -13, -1.300, 13.500, 2.600, .8); g.fill(); g.fillStyle = 'rgba(150,185,205,.7)'; g.fillRect(-11, -.6, 8, 1.200); g.restore(); // the door
  g.fillStyle = 'rgba(8,8,10,.85)'; g.fillRect(s.x - 6, sd > 0 ? w - 3.200 : -w + .6, 12, 2.600); g.strokeStyle = typeof pantsOf === 'function' && q.player ? pantsOf(q) : '#23262e'; g.lineCap = 'round'; g.lineWidth = 4.200; for (const [a, b] of [[3, 1.500], [-4, -1.500]]) { g.beginPath(); g.moveTo(s.x - 1 + a, sd * (w - 1.500)); g.lineTo(bx + b, by - sd * 1.500); g.stroke(); g.fillStyle = '#1b191a'; g.beginPath(); g.ellipse(s.x - 1 + a, sd * (w - 1.200), 3.200, 2, 0, 0, TAU); g.fill(); }
  const keep = [q.x, q.y, q.a, q.car, q.an], rx = s.x + 3 - bx, ry = sd * (w - 5) - by, ca = Math.cos(ga), sa = Math.sin(ga); q.x = bx; q.y = by + sway; q.a = ga; q.car = null; q.an = q.an9; q.hang = [rx * ca + ry * sa, -rx * sa + ry * ca]; try { person(g, q, {}); } finally { q.an9 = q.an;[q.x, q.y, q.a, q.car, q.an] = keep; q.hang = null; }
  if (q.flash > 0) { g.save(); g.translate(bx, by + sway); g.rotate(ga); g.translate(1.600, 2); muzzle((gn.hand ? 10 : 6) + gn.len, gn.pellets ? 1.600 : 1); g.restore(); }
}
