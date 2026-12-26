// REDLINE - tires. Shoot one out and the car sits down on that corner, pulls to that side and can't keep up. It works on everybody:
// cops, the guys chasing you, people driving by, and you. Every car has one spare in the back.
'use strict';
const TIRE = { hp: 40, last: new Map() }, wheelsOf = c => c.whl || (c.whl = c.bike ? [[c.L / 2 - 5, 0], [-c.L / 2 + 5, 0]] : [[c.L * .29, -(c.W / 2 - 1.2)], [c.L * .29, c.W / 2 - 1.2], [-c.L * .3, -(c.W / 2 - 1.2)], [-c.L * .3, c.W / 2 - 1.2]]);
const flatN = c => bits(c.flat || 0), wheelAt = (c, i, out = 0) => { const [u, v] = wheelsOf(c)[i], w = v + Math.sign(v) * out, ca = Math.cos(c.a), sa = Math.sin(c.a); return { x: c.x + u * ca - w * sa, y: c.y + u * sa + w * ca }; };
const racing0 = c => !!RACE.on && RACE.on.s === 'go' && (c.evn && c.evn.startsWith('rk') || ALL.some(q => q.car === c)), heavy = c => /armor|swat|bus|garbage|apc|monster/.test(c.type) || (c.mass || 1) > 1.6; // nobody loses a race over a tire
function tireShot(c, b, u, v) { // a bullet just hit this car at u along it and v across it. Was that a tire?
  if (c.boom || racing0(c)) return false; const L = wheelsOf(c); let k = -1, bd = 1e9; for (let i = 0; i < L.length; i++) { if ((c.flat || 0) >> i & 1) continue; const du = Math.abs(u - L[i][0]), dv = Math.abs(v - L[i][1]), end = Math.abs(u) > c.L / 2 - 6 && Math.sign(u) === Math.sign(L[i][0]) && dv < 4.500; if (!(du < 8 && dv < 6 || end)) continue; const d = du + dv; if (d < bd) { bd = d; k = i; } } if (k < 0) return false;
  if (b.team && (flatN(c) > 1 || c.crewvan && flatN(c))) return true; const d = b.dmg * (b.team ? .17 : 1); if (mineCar(c)) tireHurt(c, k, d); else if (b.team === 0) NET.guest ? NET.tell('ht', c.nid, k, Math.round(d)) : NET.to(NET.pal(c.own), 'ht', c.nid, k, Math.round(d)); return true;
}
function tireHurt(c, i, d) { // whoever is in charge of the car
  if (d === -1) { fixTire(c, i); return; } if (c.boom || (c.flat || 0) >> i & 1) return; c.th = c.th || [0, 0, 0, 0]; c.th[i] += d; const lv = c.mine && myCar() ? lvl(myCar(), 'tire') : 0; if (c.th[i] >= TIRE.hp * (heavy(c) ? 2.4 : 1) * (1 + lv * .8)) popTire(c, i);
}
function popTire(c, i) { c.flat = (c.flat || 0) | 1 << i; if (c.th) c.th[i] = 0; if (c.cvoy && c.stop > 0 && !guest()) { c.stop -= 9; H.stop = c.stop; NET.ev('st0', Math.max(0, Math.round(c.stop))); } if (c.ai === 'traffic' && !c.cop) c.panic = Math.max(c.panic || 0, 1.200); }
function fixTire(c, i) { if (!((c.flat || 0) >> i & 1)) return; c.flat &= ~(1 << i); c.spr = 0; if (c.th) c.th[i] = 0; c.rim = (c.rim || 0) & ~(1 << i); }
const newTires = c => { c.flat = c.rim = c.fd = 0; c.spr = 1; c.th = null; };
function tireFx(c, i) { // everybody near it sees and hears it go
  const p = wheelAt(c, i, 2); snd.near('nail', p.x, p.y, 1, .62, .05); snd.near('spray', p.x, p.y, .8, 1.500, .04); PARTS(p.x, p.y, 9, { v: 110, c: '#17171a', r: 1.900, life: .6, k: 1 }); PARTS(p.x, p.y, 6, { v: 40, c: '#c9ced1', r: 2.600, life: .7, grow: 12, k: 2 }); c.sag = 1; if (ME.car === c) { cam.shake = Math.max(cam.shake, 6); hooks.toast(flatN(c) > 1 ? 'Another flat. Get out of here on foot or find a new car.' : c.bike ? 'Flat tire. It’s slow and it wobbles now.' : 'They got a tire. It pulls to that side now.'); if (!st.tips.tire) { st.tips.tire = 1; hooks.tip('You can still drive on a flat, but it’s slow. Stop, get out and hold E next to the wheel to put the spare on. You can shoot out their tires too.'); } }
}
/* ---------- driving on them ---------- */
const FLMAX = [1, .8, .6, .48, .4], FLACC = [1, .84, .66, .52, .42], FLTRUCK = [1, .93, .86, .78, .7];
function flatE(c, E) { const n = flatN(c); if (!n) return E; const q = Object.create(E); if (c.type === 'armor' && !c.mine) { q.max = E.max * FLTRUCK[n]; return q; } q.max = E.max * (c.bike ? [1, .66, .45][n] : FLMAX[n]); q.acc = E.acc * FLACC[n]; q.grip = (E.grip || 1) * (1 - .13 * n); q.turn = E.turn * (1 - .05 * n); return q; }
function flatPull(c, f, dt) { // it drags toward the flat side, and shakes
  const m = c.flat; if (!m || Math.abs(f) < 12) return; const L = wheelsOf(c); let s = 0; for (let i = 0; i < L.length; i++) if (m >> i & 1) s += c.bike ? 0 : (L[i][1] < 0 ? -1 : 1) * (i < 2 ? 1 : .55); const k = clamp(f / 170, -1, 1); c.a += (s * .2 + Math.sin(time * 19 + c.id * 9) * (c.bike ? .3 : .11) * flatN(c)) * k * dt;
}
function wheelFx(c, dt) { // what a flat leaves behind: scratches, bits of rubber, then sparks
  const m = c.flat; if (!m) return; const v = hyp(c.vx, c.vy); if (v < 26 || c.boom) return; const n = c.fd = (c.fd || 0) + v * dt; if (hyp(c.x - cam.x, c.y - cam.y) > 900) return; wheelsOf(c).forEach((w, i) => { if (!(m >> i & 1)) return; const p = wheelAt(c, i), rim = (c.rim || 0) >> i & 1; if (!rim && n > 1500 + i * 500) { c.rim = (c.rim || 0) | 1 << i; DECAL({ k: 'rub', x: p.x, y: p.y, a: R() * TAU, t: 0 }); snd.near('thud', p.x, p.y, .5); } if ((n / 9 | 0) !== ((n - v * dt) / 9 | 0)) DECAL({ k: rim ? 'gouge' : 'skid', x: p.x, y: p.y, a: Math.atan2(c.vy, c.vx), t: rim ? 0 : 14 }); if (v > 60 && R() < (rim ? .75 : .1)) PARTS(p.x, p.y, rim ? 2 : 1, { v: 80, a: Math.atan2(-c.vy, -c.vx), arc: 1.300, c: R() < .5 ? '#ffd98a' : '#ff9a4a', r: 1, life: .32, k: 1 }); else if (R() < .12) PARTS(p.x, p.y, 1, { v: 50, c: '#17171a', r: 1.400, life: .6, k: 1 }); });
  if ((n / 58 | 0) !== ((n - v * dt) / 58 | 0)) snd.near('thump', c.x, c.y, (ME.car === c ? .34 : .22), 1.500 + R() * .2, .05);
}
/* ---------- what everybody does about it ---------- */
function flatStop(c, dt) { // cops: on two flats they give up on the car and come after you on foot
  if (c.block || flatN(c) < 2 || !(c.crew > 0)) return false; const v = hyp(c.vx, c.vy); c.thr = v > 30 ? -.5 : 0; c.brake = 1; c.st = 0; if (v < 45) { const D = hyp(c.x - P.x, c.y - P.y); let n = D < 520 ? Math.min(c.crew, COPFOOT[level()] - onFoot()) : 0; for (; n > 0; n--) { const s = c.crew-- > 1 ? 1 : -1; mkCop(c.x - Math.sin(c.a) * s * 20, c.y + Math.cos(c.a) * s * 20, c); } c.crew = 0; c.ai = null; c.out = 1; c.thr = 0; } return true;
}
copCarAI = (go => function (c, dt) { if (c.flat && flatStop(c, dt)) return; go(c, dt); })(copCarAI);
function tiresTick(dt) {
  for (const c of cars) {
    if (c.born === undefined) c.born = time; const m = c.flat || 0, w = TIRE.last.get(c) || 0; if (m !== w) { for (let i = 0; i < 4; i++) if ((m & ~w) >> i & 1 && (time - c.born > .2 || mineCar(c))) tireFx(c, i); TIRE.last.set(c, m); } if (!m) { c.sag = 0; continue; } c.sag = Math.max(.35, (c.sag || 0) - dt * 2); wheelFx(c, dt); if (!mineCar(c)) continue; if (c.mine && ME.car !== c && hyp(c.vx, c.vy) < 4 && hyp(c.x - homeNow().park.x, c.y - homeNow().park.y) < 70 && !MATES.some(q => q.car === c)) { c.hmT = (c.hmT || 0) + dt; if (c.hmT > 2.500) { newTires(c); hooks.both('New tires on the car.'); snd.play('clang', c.x, c.y); } } else c.hmT = 0;
    if (c.ai === 'traffic' && !c.cop && !c.evn && !c.cvoy && !c.esc && !c.keep && !guest()) { c.flT = (c.flT || 0) + dt; if (c.flT > .9) { c.f = Math.max(0, (c.f || 0) - 260 * dt); c.vx = Math.cos(c.a) * c.f; c.vy = Math.sin(c.a) * c.f; if (c.f < 12) { c.ai = null; if (!c.bike) { const p = mkPed(c.x + Math.sin(c.a) * 22, c.y - Math.cos(c.a) * 22); p.st = 'run'; p.t = 9; p.who = P; p.at = { x: P.x, y: P.y }; } } } } // pulls over, gets out, runs
  }
  if (TIRE.last.size > 260) for (const c of TIRE.last.keys()) if (!cars.includes(c)) TIRE.last.delete(c);
  if (live() && jobId() === 'convoy' && !guest() && did1('csp')) for (const c of cars) { if (!(c.ai === 'cop' || c.ai === 'goon') || c.flat || c.type === 'armor') continue; const l = roadPts(); for (let i = 0; i < l.length; i++) if (useBits('csp') >> i & 1) { const o = spikeAt(l[i]); if (hyp(c.x - o.sx, c.y - o.sy) < 46 && Math.abs((c.x - o.sx) * Math.cos(o.sa) + (c.y - o.sy) * Math.sin(o.sa)) < 9) { popTire(c, 0); popTire(c, 1); } } } // the spikes you put down
}
/* ---------- putting the spare on ---------- */
function tireAct() {
  if (P.car || P.dead) return null; for (const c of cars) { if (!c.flat || c.boom || c.fire || c.ai || c.bike || Math.abs(c.x - P.x) > 60 || Math.abs(c.y - P.y) > 60 || hyp(c.vx, c.vy) > 12 || ALL.some(q => q.car === c && !q.pass)) continue; for (let i = 0; i < 4; i++) if (c.flat >> i & 1) { const q = wheelAt(c, i, 7); if (hyp(q.x - P.x, q.y - P.y) < 17) { const w = wheelAt(c, i); return c.spr === 0 ? { k: 'no', x: w.x, y: w.y, label: 'You used the spare already. It gets new tires at home', hold: 0 } : { k: 'tire', w: 'tire', c, i, o: c, x: w.x, y: w.y, label: 'Put the spare on', hold: 3.200 }; } } } return null;
}
function tireDone(a) { keys.eUsed = 1; if (mineCar(a.c)) fixTire(a.c, a.i); else { NET.guest ? NET.tell('ht', a.c.nid, a.i, -1) : NET.to(NET.pal(a.c.own), 'ht', a.c.nid, a.i, -1); a.c.spr = 0; } snd.play('clang', a.x, a.y); snd.play('up'); hooks.toast('The spare’s on.'); hooks.others('put a spare tire on the car.'); hooks.changed(); }
let wrT = 0; function tireSnd(dt) { if (ME.wk && ME.wk.v === 'tire' && (wrT -= dt) < 0) { wrT = .24; snd.near('click', ME.x, ME.y, .6, .7, .1); } }

/* ---------- how it looks ---------- */
function drawFlats(c) { // in the car's own space, over the body
  if (!c.flat || c.bike || c.boom) return; wheelsOf(c).forEach(([u, v], i) => { if (!(c.flat >> i & 1)) return; const s = Math.sign(v), rim = (c.rim || 0) >> i & 1; g.save(); g.translate(u, v + s * (rim ? 0 : .9)); if (i < 2) g.rotate((c.steer || 0) * .4); if (rim) { g.fillStyle = '#5b6166'; rr(g, -3.600, -1.300, 7.200, 2.600, .8); g.fill(); g.fillStyle = '#c9ced1'; g.fillRect(-2.600, -.5, 5.200, 1); } else { g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(.6, s * 1 + .8, 6.400, 2.900, 0, 0, TAU); g.fill(); g.fillStyle = '#0b0b0d'; g.beginPath(); g.ellipse(0, s * .8, 5.800, 2.500, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = .6; g.beginPath(); g.ellipse(0, s * .8, 4.600, 1.500, 0, 0, TAU); g.stroke(); } g.restore(); });
}
function sagOf(c) { // the body sits down on the flat corner
  if (!c.flat || c.bike) return null; let x = 0, y = 0; wheelsOf(c).forEach(([u, v], i) => { if (c.flat >> i & 1) { x += Math.sign(u); y += Math.sign(v); } }); const k = c.sag || .35, z = hyp(c.vx, c.vy) > 20 ? Math.sin(blink * 34 + c.id * 7) * .25 : 0; return [x * .5 * k, y * .9 * k + z * Math.sign(y || 1)];
}
function flatHud(x, y, s = 1) { // which tire it is, next to the speedo
  const c = ME.car; if (!c || !c.flat || ME.pass) return; g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = 'rgba(14,13,16,.82)'; rr(g, -23, -31, 46, 62, 9); g.fill(); g.strokeStyle = '#d8cfba'; g.lineWidth = 2; rr(g, -8, -21, 16, 42, 6); g.stroke(); const L = c.bike ? [[0, -20], [0, 20]] : [[-12, -12], [12, -12], [-12, 12], [12, 12]]; L.forEach(([u, v], i) => { const f = c.flat >> i & 1; g.fillStyle = f ? blinkOn(9) ? '#ff3b2a' : '#8e2219' : '#d8cfba'; rr(g, u - 3.500, v - 6, 7, 12, 2); g.fill(); }); g.restore();
}
