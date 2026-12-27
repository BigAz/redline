// REDLINE - how cars drive. Every car has a weight, a set of wheels that push it, and only so much grip. Ask for more than that and it slides.
//   brake hard and the back gets light       floor it in something strong and the back steps out (or the front washes wide, if the front wheels pull it)
//   space locks the back wheels              grass and sand slow you down, rain and snow make everything longer: stopping, turning, getting going
// Motorcycles have their own rules at the bottom. Everybody else (cops, goons, you) uses the same ones, but the computer's drivers get a bit more grip so they stay on the road.
'use strict';
const PUSH = {}, ROUGH = new Set('jeep buggy monster rally nomad apc iron crew dirt armor tow'.split(' ')); for (const [k, l] of Object.entries({ f: 'junker pip hatch wagon washvan camper', a: 'jeep rally apc nomad hush monster zero buggy swat hyper super iron juno' })) for (const t of l.split(' ')) PUSH[t] = k; // the rest are pushed from the back
const weigh = c => c.wgt || (c.wgt = (c.mass || 1) * clamp(c.L * c.W / 940, .55, 1.9)), loadOf = c => 1 + .022 * (c.trunk ? c.trunk.length : 0) * (c.bike ? 2 : 1); // a trunk full of bags makes it slower and heavier
const gearTop = (E, i, n) => topSpeed(E) * Math.pow((i + 1) / n, .82) * 1.03;
function surfOf(c) { // what's under the wheels: how much it holds, and how much it slows you down
  if (c.sfT > time && c.sfT < time + 1) return c.sf; c.sfT = time + .1 + R() * .05; const i = idx(c.x / T | 0, c.y / T | 0), k = ground[i]; let s = 0; if (!deepAt(c) && !bmap[i] && (k === G.GRASS || k === G.SAND) && !onRoad(c.x, c.y, KERB + 12, 1)) s = k === G.SAND ? 2 : 1; return c.sf = s;
}
const SURF = [{ mu: 1, drag: 0 }, { mu: .76, drag: .24 }, { mu: .64, drag: .5 }];
function gripOn(c, E = c) { // 1 is a dry road and good tires
  const s = SURF[surfOf(c)], k = clamp(1.5 - (E.grip || 1) * .4 - ((E.hold || 1) - 1) * .35, .35, 1.12), rough = ROUGH.has(c.type) ? .35 : 1; return clamp((1 - (1 - s.mu) * rough) * (1 - wetGrip(c) * k), .3, 1);
}
const RACEG = 1.15, AIG = 1.7; // in a race everybody's tires are better, and so are the ones on cars the computer drives
function drive(c, dt) {
  if (c.bike) { rideBike(c, dt); return; } if (dt > .021) { driveOn(c, dt / 2); driveOn(c, dt / 2); } else driveOn(c, dt); carFx(c, dt); hitScenery(c); wallCar(c);
}
function driveOn(c, dt) {
  const me = ALL.some(q => q.car === c && !q.pass), E0 = evenOut(c), race = E0 !== c, E = c.flat ? flatE(c, E0) : E0, ca = Math.cos(c.a), sa = Math.sin(c.a), rough = ROUGH.has(c.type) ? .3 : 1; let f = c.vx * ca + c.vy * sa, l = -c.vx * sa + c.vy * ca; const f0 = f, m = weigh(c) * loadOf(c), G1 = E.grip || 1, H1 = E.hold || 1, mu = race ? Math.max(.62, gripOn(c, E)) : gripOn(c, E), base = 182 * E.turn * (1 + (H1 - 1) * .4) * (race ? RACEG : me ? 1 : AIG), full = base * mu * Math.min(1.25, Math.max(.9, G1));
  // the engine, the gears and what the tires can take of it
  const n = c.quiet ? 1 : E.max > 480 ? 6 : 5, v = Math.abs(f); if (c.gr === undefined || c.gr >= n) c.gr = 0; if (c.gr < n - 1 && v > gearTop(E, c.gr, n) * .95 && c.thr > 0) { c.gr++; c.shT = me ? E.acc > 420 ? .07 : .13 : 0; } else if (c.gr > 0 && v < gearTop(E, c.gr - 1, n) * .7) c.gr--; if (c.shT > 0) c.shT -= dt;
  const load = 1 / loadOf(c), hurtE = c.dent > .72 ? .82 : 1, back = backMax(E), push = PUSH[c.type] || 'r'; let along = 0, spin = 0;
  if (c.thr > 0) { if (f < -12) along = full * .8; else { let a = E.acc * c.thr * load * hurtE * Math.max(0, 1 - Math.max(0, f) / E.max) * (c.shT > 0 ? .25 : 1); const lim = full * (push === 'a' ? 1.12 : push === 'f' ? .62 : .74); if (a > lim) { spin = clamp((a - lim) / a, 0, .7); a = lim * .95; } along = a; } }
  else if (c.thr < 0) { if (f > 6) along = c.thr * full * .72 / Math.pow(m, .22); else along = c.thr * E.acc * .6 * load * Math.max(0, 1 + f / back); }
  if (c.brake && Math.abs(f) > 2) along += -Math.sign(f) * Math.min(Math.abs(f) / dt, 250 * mu);
  c.spin = lerp(c.spin || 0, spin, Math.min(1, dt * 12));
  const k = clamp(along / full, -1.05, 1.05), left = Math.sqrt(Math.max(.3, 1 - k * k * .5)), front = clamp(1 - k * .16, .8, 1.18) * (push === 'f' ? 1 - spin * .5 : 1), rear = clamp(1 + k * .22, .72, 1.1) * (push === 'r' ? 1 - spin * .62 : push === 'a' ? 1 - spin * .25 : 1) * (c.brake ? .3 : 1);
  const gF = base * mu * (G1 < 1 ? .98 : 1 + (G1 - 1) * .8) * left * front * (c.brake && Math.abs(f) > 60 ? 1.8 : 1), gR = base * mu * G1 * 1.14 * left * rear;
  { const f1 = f + along * dt; f = c.thr < 0 && !(c.brake) && f > 0 && f1 < 0 ? 0 : c.brake && f * f1 < 0 ? 0 : f1; if (c.thr < 0 && f < -back) f = lerp(f, -back, 1 - Math.exp(-2 * dt)); f *= Math.exp(-((c.thr > 0 ? .15 : c.thr < 0 ? .15 : .55) + SURF[surfOf(c)].drag * rough) * dt); if (!c.thr && Math.abs(f) < 5) f *= Math.exp(-6 * dt); }
  // the wheels: they turn the car as much as the front can hold
  c.steer = lerp(c.steer || 0, c.st, Math.min(1, dt * (c.st ? 11 : 15))); const want = c.steer * E.turn * clamp(f / 110, -1, 1) * (c.brake ? 1.4 : 1), hold = gF / Math.max(70, Math.abs(f)); c.under = Math.max(0, Math.abs(want) / hold - 1); let w = clamp(want, -hold, hold);
  const sl = Math.atan2(l, Math.max(30, Math.abs(f))); w += sl * (c.brake ? .4 : 2.4 * clamp(G1 * 1.2, .55, 1)) * clamp(Math.abs(f) / 60, 0, 1) * (f < 0 ? -1 : 1); // the front wheels pull it straight again, like they do in a real car
  c.w = (c.w || 0) + (w - (c.w || 0)) * (1 - Math.exp(-dt * (c.loose > time ? 2.4 : (race ? 32 : 18) / Math.pow(m, .4)))); if (Math.abs(f) + Math.abs(l) < 14 && !(c.loose > time)) c.w *= Math.exp(-14 * dt);
  { const q = gR * Math.tanh(Math.abs(l) / 42) * dt; l = q >= Math.abs(l) ? 0 : l - Math.sign(l) * q; if (Math.abs(sl) > .25) f *= Math.exp(-Math.min(.9, Math.abs(sl)) * .55 * dt); if (c.under > .15) f *= Math.exp(-Math.min(1, c.under) * .3 * dt); }
  c.vx = f * ca - l * sa; c.vy = f * sa + l * ca; c.a += c.w * dt; if (c.flat) flatPull(c, f, dt); c.x += c.vx * dt; c.y += c.vy * dt;
  c.slip = Math.abs(l); c.f = c.vx * Math.cos(c.a) + c.vy * Math.sin(c.a); const e = 1 - Math.exp(-dt * 9); c.leanF = lerp(c.leanF || 0, (f - f0) / dt, e); c.leanS = lerp(c.leanS || 0, c.w * f, e);
}
function carFx(c, dt) { // rubber, smoke, dirt and spray
  if (hyp(c.x - cam.x, c.y - cam.y) > 620) return; const cb = Math.cos(c.a), sb = Math.sin(c.a), v = hyp(c.vx, c.vy), s = surfOf(c), wetR = wetGrip(c, 1), at = (u, w) => [c.x + cb * u - sb * w, c.y + sb * u + cb * w], rear = -c.L * .3, hw = c.W * .36, lock = c.brake && v > 60;
  if (c === ME.car && !ME.pass && c.under > .7 && v > 150 && !st.tips.grip) { st.tips.grip = 1; hooks.tip('That car can’t turn that hard at this speed. Brake before the corner, or tap ' + (TC.on ? 'Slide' : PAD.on ? pb(1) : 'Space') + ' to swing the back around. Rain, grass and sand hold less.'); }
  const mark = c.slip > 34 || lock || c.spin > .12 && v > 6, wide = c.under > .5 && v > 130, ok = !s && WX.snow < .3; c.skd = (c.skd || 0) + v * dt; if (!(mark || wide) || !ok || hyp(c.x - (c.skx || 0), c.y - (c.sky || 0)) > 60) { c.skx = c.x; c.sky = c.y; c.ska = c.a; }
  if ((mark || wide) && ok) { const d = hyp(c.x - c.skx, c.y - c.sky), step = v > 260 ? 15 : 9; if (d > step) { const an = Math.atan2(c.y - c.sky, c.x - c.skx), mx = (c.x + c.skx) / 2, my = (c.y + c.sky) / 2, w = wetR > .5 ? .4 : 1; for (const [u, k0] of [[rear, mark ? 1 : 0], [c.L * .29, wide ? .55 : 0]]) if (k0) for (const q of [-hw, hw]) decal({ k: 'skid', x: mx + cb * u - sb * q, y: my + sb * u + cb * q, a: an, n: d + 4, w: w * k0 }); c.skx = c.x; c.sky = c.y; } }
  if (mark && !s && wetR < .45 && R() < (c.slip > 90 || c.spin > .3 ? .65 : .22)) { const [x, y] = at(rear, (R() - .5) * c.W); part(x, y, 1, { v: 16, c: '#c3c9cb', r: 4, life: .7 + R() * .4, grow: 13, k: 2 }); }
  if (s && v > 50 && R() < dt * v * .11) { const [x, y] = at(rear, (R() - .5) * c.W); part(x, y, 1, { v: 34, a: Math.atan2(-c.vy, -c.vx), arc: 1.2, c: s === 2 ? '#d8c08a' : wetR > .4 ? '#3a2f22' : '#7d6a4a', r: s === 2 ? 3 : 2, life: .6, grow: s === 2 ? 10 : 3, k: s === 2 ? 2 : 0 }); }
}
/* ---------- hits: where you get hit matters ---------- */
const spinCar = (c, x, y, ix, iy) => { const k = c.L * c.L / 12 + c.W * c.W / 12, d = ((x - c.x) * iy - (y - c.y) * ix) / (k * 1.7); if (Number.isFinite(d) && Math.abs(d) > .02) { c.w = clamp((c.w || 0) + d, -7, 7); if (Math.abs(d) > .7) c.loose = time + Math.min(.75, .2 + Math.abs(d) * .12); } }; // a push at x, y turns the car if it isn't through the middle
function dentAt(c, x, y, d) { // front, right, back, left
  if (c.bike || !(d > 1.2)) return; const ca = Math.cos(c.a), sa = Math.sin(c.a), u = ((x - c.x) * ca + (y - c.y) * sa) / (c.L / 2), v = (-(x - c.x) * sa + (y - c.y) * ca) / (c.W / 2), i = Math.abs(u) > .55 ? u > 0 ? 0 : 2 : v > 0 ? 1 : 3; c.dz = c.dz || [0, 0, 0, 0]; const was = c.dz[i]; c.dz[i] = Math.min(1, was + d / c.max0 * 1.6);
  if (i === 0 && was < .4 && c.dz[0] >= .4 && hyp(c.x - ME.x, c.y - ME.y) < 500) { snd.play('glass', c.x, c.y); part(c.x + ca * c.L * .5, c.y + sa * c.L * .5, 6, { v: 70, c: '#e8f1f4', r: 1, life: .4, k: 1 }); }
}
const zones = c => { if (c.dent < .06) { if (c.dz && !c.boom) c.dz = null; return null; } if (c.dz) return c.dz; if (c.dzh === undefined) c.dzh = c.id * 97 % 1; const k = c.dent; return [k * (.5 + c.dzh * .5), k * h2(c.dzh * 900 | 0, 1), k * (1 - c.dzh) * .9, k * h2(c.dzh * 900 | 0, 2)]; }; // a friend's car only tells us how bad it is, not where
const lampOut = (c, s) => { const z = c.dent > .06 && c.dz; return !!z && (z[0] > .4 && s === (c.id * 10 & 1 ? 1 : -1) || z[0] > .8); }; // broken headlights
function crumple(x, c, spr) { // the car, pushed in where it got hit
  const z = c.boom ? null : zones(c), L = c.L + 8, W = c.W + 8; if (!z || z[0] < .14 && z[2] < .14 && z[1] < .2 && z[3] < .2) { x.drawImage(spr, -L / 2, -W / 2, L, W); return; }
  const k = spr.width / L, a = L * .3, fr = clamp(z[0], 0, 1) * .3, bk = clamp(z[2], 0, 1) * .3, mid = L - a * 2; x.drawImage(spr, a * k, 0, mid * k, spr.height, -mid / 2, -W / 2, mid, W);
  const tw = (h2(c.dzh * 900 | 0 || c.id * 900 | 0, 5) - .5) * .5; for (const [s, q, n] of [[1, fr, z[0]], [-1, bk, z[2]]]) { x.save(); x.translate(s * mid / 2, 0); x.transform(1 - q, q * tw, 0, 1 - q * .22, 0, 0); if (s > 0) x.drawImage(spr, (L - a) * k, 0, a * k, spr.height, -.3, -W / 2, a + .3, W); else x.drawImage(spr, 0, 0, a * k, spr.height, -a, -W / 2, a + .3, W); x.restore(); }
  const r = (i, j) => h2((c.id * 1e4 | 0) + i, j, 31), hl = c.L / 2, hw = c.W / 2; x.save(); x.lineJoin = 'round'; for (let i = 0; i < 4; i++) { const n = z[i]; if (n < .14) continue; const end = i === 0 || i === 2, s = i === 0 || i === 1 ? 1 : -1, w = end ? hw * .92 : hl * .5, edge = end ? hl - 1 - hl * .6 * (i ? bk : fr) : hw - .6, dp = (end ? 3 + n * 7 : 1.4 + n * 3.4), m = end ? 5 : 6, at = (t, d) => end ? [s * (edge - d), t * w] : [t * w + (r(i, 9) - .5) * hl * .4, s * (edge - d)], top = [], low = [];
    for (let j = 0; j <= m; j++) { const t = j / m * 2 - 1, f = 1 - Math.abs(t) ** 3; top.push(at(t, -.4)); low.push(at(t, dp * f * (.35 + r(i * 9 + j, 1) * .75))); } // the metal folds in from the edge
    const poly = (l, q) => { x.fillStyle = q; x.beginPath(); l.forEach((v, j) => j ? x.lineTo(v[0], v[1]) : x.moveTo(v[0], v[1])); x.closePath(); x.fill(); }; poly([...top, ...low.slice().reverse()], `rgba(10,10,13,${.34 + .26 * n})`); for (let j = 0; j < m; j++) if (r(i * 9 + j, 2) > .35) poly([low[j], low[j + 1], at((j + .5) / m * 2 - 1, .6)], `rgba(255,255,255,${.1 + .13 * n})`);
    x.strokeStyle = `rgba(255,255,255,${.16 + .2 * n})`; x.lineWidth = .5; x.beginPath(); low.forEach((v, j) => j ? x.lineTo(v[0] - (end ? s * .5 : 0), v[1] - (end ? 0 : s * .5)) : x.moveTo(v[0], v[1])); x.stroke(); if (i === 0) for (const q of [-1, 1]) if (lampOut(c, q)) { x.fillStyle = '#101114'; x.fillRect(edge - 2.2, q * (hw - 4.5) - 2, 2.8, 4.4); } } x.restore();
}
const stopping = c => !c.boom && (c.brake || (c.f || 0) > 12 && (c.thr < 0 || c.ai === 'traffic' && (c.leanF || 0) < -90)), hazard = () => Math.sin(blink * 9) > 0;
function carLamps(c) { // brake lights, reverse lights and turn signals. You see them in the daytime too
  if (c.boom || c.bike || c.dent > .97) return; const hl = c.L / 2, hw = c.W / 2, st0 = stopping(c), rv = (c.f || 0) < -8 && c.thr < 0, z = c.dent > .06 && c.dz, off = z ? clamp(z[2], 0, 1) * 4 : 0; if (st0) { g.fillStyle = '#ff3a2c'; for (const s of [-1, 1]) g.fillRect(-hl + off, s * (hw - 3.6) - 2, 1.900, 4); } if (rv) { g.fillStyle = '#fffbe8'; for (const s of [-1, 1]) g.fillRect(-hl + off, s * (hw - 6.8) - 1.1, 1.700, 2.2); }
  const b = c.ai === 'traffic' ? c.tn ? Math.sign(c.steer > .18 ? 1 : c.steer < -.18 ? -1 : 0) || c.blk || 0 : c.nt && !c.nt.st0 ? turnSide(c) : 0 : 0; c.blk = b; if (b && hazard()) { g.fillStyle = '#ffb53a'; for (const u of [-hl + off + .2, hl - 2.4]) g.fillRect(u, b * (hw - 1.6) - 1.3, 2.4, 2.6); }
}
const turnSide = c => { const e = edges[c.e], n = c.nt; if (!e || !n || !(n.bend > .5) || !c.nx) return 0; const end = e.len - armR(e, endOf(e, c.dir)), left = end - c.s; if (left > 150) return 0; if (c.tsN !== n) { c.tsN = n; const a = roadP(e, c.dir, end, 0), b = roadP(c.nx.e, c.nx.dir, armR(c.nx.e, endOf(c.nx.e, -c.nx.dir)) + 30, 0); c.tsS = Math.sign(a.tx * b.ty - a.ty * b.tx); } return c.tsS; }; // which way it's about to go
function mphHud(x, y) { // how fast you're going, and what gear it's in
  const c = P.car, v = Math.round(hyp(c.vx, c.vy) * .42), rev = (c.f || 0) < -8, gr = rev ? 'R' : v < 1 ? 'N' : c.bike || c.quiet ? '' : String((c.gr || 0) + 1); g.save(); g.textAlign = 'left'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(12,11,14,.85)'; const put = (s, a, f, q) => { g.font = f; g.lineWidth = 4; g.strokeText(s, a, y); g.fillStyle = q; g.fillText(s, a, y); return a + g.measureText(s).width; }, f = (n, w) => `${w} ${n}px "Saira Condensed","Arial Narrow",sans-serif`; let a = put(String(v), x, f(26, 800), '#f3ead4'); a = put(' mph', a, f(16, 600), '#cfc5b0'); if (gr) put(gr, a + 9, f(20, 800), c.shT > 0 ? '#ff6a58' : '#e8c884'); g.restore();
}
/* ---------- motorcycles ---------- */
function rideBike(c, dt) {
  const ca = Math.cos(c.a), sa = Math.sin(c.a); let f = c.vx * ca + c.vy * sa, l = -c.vx * sa + c.vy * ca; const f0 = f, E0 = evenOut(c), E = c.flat ? flatE(c, E0) : E0, sl = clamp((1 - gripOn(c, E)) * 1.45, 0, 1), wet = (c.brake ? 1.3 : 4.6) * (E.hold || 1) * (E.grip || 1) * (1 - .64 * sl);
  const rm = backMax(E); f += c.thr * E.acc * (c.thr < 0 && f > 0 ? 2.2 * (1 - .45 * sl) : c.thr < 0 ? .6 * Math.max(0, 1 + f / rm) : 1 - Math.max(0, f) / E.max) * dt; if (c.thr < 0 && f < -rm) f = lerp(f, -rm, 1 - Math.exp(-2 * dt)); f *= Math.exp(-((c.thr ? .15 : .9) + SURF[surfOf(c)].drag * (ROUGH.has(c.type) ? .25 : 1)) * dt); if (c.brake) f *= Math.exp(-1.6 * (1 - .5 * sl) * dt);
  l *= Math.exp(-wet * dt); c.steer = lerp(c.steer || 0, c.st, Math.min(1, dt * 7)); c.a += c.steer * E.turn * clamp(f / 110, -1, 1) * (1 - .3 * clamp(Math.abs(f) / 340, 0, 1)) * (1 - .22 * sl) * (c.brake ? 1.35 : 1) * dt;
  if (c.flat) flatPull(c, f, dt); const cb = Math.cos(c.a), sb = Math.sin(c.a); c.slip = Math.abs(l); c.f = f; const ox = f * ca - l * sa, oy = f * sa + l * ca, nx = f * cb - l * sb, ny = f * sb + l * cb; c.vx = lerp(ox, nx, .72); c.vy = lerp(oy, ny, .72); c.x += c.vx * dt; c.y += c.vy * dt;
  if (c.slip > 45 && hyp(c.x - P.x, c.y - P.y) < 600) { decal({ k: 'skid', x: c.x - cb * c.L * .35, y: c.y - sb * c.L * .35, a: Math.atan2(c.vy, c.vx) }); if (R() < .3) part(c.x - cb * 18, c.y - sb * 18, 1, { v: 20, c: '#b9c4c8', r: 4, life: .6, grow: 10, k: 2 }); } hitScenery(c); wallCar(c);
}
