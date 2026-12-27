// REDLINE - The Early Birds. Another crew, and they rob the same places you do. Sometimes you catch them at it. Sometimes the vault's already empty when you get there,
// and all that's left is a yellow van going around the corner. Stop it and it's all yours. Let it go and they're ahead of you.
// It runs like the other things that happen in the street (see street.js). The score lives in st.dens[BIRD]: w = you beat them, lo = they got away, got = what they still have of it.
'use strict';
const VANCOL = '#d9b31f', BRD = { cool: 260, k: null };
const birdVan = c => c.col === VANCOL && c.type === 'van', bwho = E => E && E.nm || 'that place';
Object.defineProperty(evNews, 'birds', { get: () => EV.on && EV.on.late ? 'Somebody just cleaned out ' + bwho(EV.on) + '. There’s a yellow van leaving.' : 'The Early Birds are robbing ' + bwho(EV.on) + ' right now.' });
evName.birds = 'The Early Birds';
const birdBags = (b, n) => { const v = b.vault ? Math.min(vaultWorth(b) * .75, EVPAY() * 1.7) : EVPAY() * (.42 * n); return Array.from({ length: n }, () => cleanBag(v / n, b.vault ? 5 : 4)); };
function birdGang(x, y, role, o) { return evGang(EV.T, x, y, { ev: 'birds', bg: BIRD, cap: GANGS[BIRD].c, shirt: gShirt(BIRD), role, gun: ROLES[role].gun, hp: ROLES[role].hp - 10 + gHard(BIRD), ...o }); }
const birdKit = n => ['std', 'rush', 'toss', 'bat', 'std', 'sharp'].slice(0, n);
EVK.birds = {
  if: () => st.hm >= 2 && !gangOut(BIRD) && time > BRD.cool,
  go(T) {
    const q = pick(ALL.filter(q => !q.dead && !deepAt(q))); if (!q) return false; const ok = b => { if (!b || b.hot || b.boards || b.closed || (st.vt || {})[b.id] > st.played) return false; const f = frontOf(b), D = hyp(f.x - q.x, f.y - q.y); return D > 470 && D < 1250 && isOpenAt(f.x, f.y) && !seenBy(f.x, f.y, 90); }, bk = world.banks.map(w => w.b).filter(b => ok(b) && b.vault && vaultKids(b).length && !vaultDry(b)), sm = buildings.filter(b => LITTLE(b) && ok(b)), l = bk.length && (R() < .6 || !sm.length) ? bk : sm; if (!l.length) return false;
    const b = pick(l), f = frontOf(b), r = onRoad(f.x, f.y, 260); if (!r || !r.e || !edgeOpen(r.e)) return false; let s = null; for (const dir of [1, -1]) { const u = clamp(dir > 0 ? r.s : r.e.len - r.s, armR(r.e, endOf(r.e, -dir)) + 30, r.e.len - armR(r.e, endOf(r.e, dir)) - 30), p = roadP(r.e, dir, u, LANE + 8), d = hyp(p.x - f.x, p.y - f.y); if (!s || d < s.d) s = { ...p, d, dir, u }; } if (!s || blocksWalk(tileAt(s.x, s.y)) || seenBy(s.x, s.y, 90)) return false;
    for (const c of cars) if (!c.mine && !ALL.some(q => q.car === c) && hyp(c.x - s.x, c.y - s.y) < 85) c.gone = 1; const lv = birds().n, late = R() < .45, n = b.vault ? 5 : Math.min(5, 3 + (lv > 2 ? 1 : 0)), c = mkCar('van', s.x, s.y, Math.atan2(s.ty, s.tx), { keep: 1, evn: 'bird', col: VANCOL, taken: 1, hp: 240 }); c.max0 = c.hp; c.trunk = [];
    Object.assign(T, { x: s.x, y: s.y, b, e: r.e, dir: s.dir, u: s.u, bags: birdBags(b, n), crew: Math.min(5, 3 + (lv >> 1)), pub: { nid: c.nid, nm: b.name || 'a store', late: late ? 1 : 0 } });
    if (b.vault) { st.vt = { ...st.vt, [b.id]: Math.round(st.played + VREST) }; vaultEmpty(b); const d = vaultDoor(b); if (d) { d.lock = 0; NET.ev('do', d.id, 0, 0); } }
    if (late) { c.trunk = T.bags; T.bags = []; T.left = T.crew; birdGo(T, c); return true; }
    const kit = birdKit(T.crew); T.left = 0; kit.forEach((role, i) => { const a = i === 0 ? [s.x - s.ty * 26 + s.tx * 20, s.y + s.tx * 26 + s.ty * 20] : i === 1 ? [f.x + 24, f.y + 18] : [f.x - 24 * (i - 1), f.y + 20]; const p = birdGang(a[0], a[1], role, { job: i === kit.length - 1 ? 'load' : 'look', a: R() * TAU }) || birdGang(f.x + (i - 2) * 16, f.y + 26, role, { job: 'look' }); if (p) p.rl = role; }); return evFolk().some(p => p.ev === 'birds');
  },
  tick(T, dt) {
    const c = evCar('bird'), l = evFolk().filter(p => p.ev === 'birds'), took = c && ALL.some(q => q.car === c); if (!c) { birdEnd(T, T.s === 0 && l.length ? 0 : 1); return; } T.x = c.x; T.y = c.y; if (T.s !== 2 && (!T.tk || T.n0 === undefined)) T.n0 = c.trunk.length;
    if (T.s === 0) { // loading it up
      T.held = nearD(c.x, c.y) < 700; const fight = T.mad; if (fight) T.ft = (T.ft || 0) + dt; else if ((T.lt = (T.lt || 7) - dt) < 0 && T.bags.length) { T.lt = 7.5; c.trunk.push(T.bags.pop()); NET.trunk(c); snd.play('cardoor', c.x, c.y); }
      if (took || !l.length) { if (T.bags.length) { c.trunk.push(...T.bags); T.bags = []; NET.trunk(c); } birdEnd(T, 1, took ? 'You took their van. It’s all in the back.' : 'It’s all in the van.'); return; } const by = l.filter(p => hyp(p.x - c.x, p.y - c.y) < 150);
      if (!T.bags.length || fight && T.ft > 11 && l.length <= Math.max(1, T.crew >> 1) || T.t > 75) { const go = by.length ? by : [l[0]]; T.left = go.length; for (const p of l) p.gone = 1; birdGo(T, c); T.pub.late = 1; if (nearD(c.x, c.y) < 800) hooks.each(() => 'They’re leaving! Stop that van!'); } return;
    }
    if (T.s === 2) { // running
      if (took) { birdEnd(T, 1, 'You took their van. It’s all in the back.'); return; } c.panic = 99; const D = nearD(c.x, c.y), v = hyp(c.vx, c.vy); T.away = D > 1100 || !duo().some(q => q.car || hyp(q.x - c.x, q.y - c.y) < 400) ? (T.away || 0) + dt : Math.max(0, (T.away || 0) - dt * .5);
      if (c.up || c.flp || c.fire || c.hp < c.max0 * .45 || c.knock > 0 && v < 45 || c.flat && bitN(c.flat) > 1 && v < 90) { T.s = 3; T.t1 = T.t; c.ai = null; c.panic = 0; c.brake = 1; c.thr = 0; snd.play('crash', c.x, c.y); const kit = birdKit(Math.max(1, T.left)); kit.forEach((role, i) => { const s = i % 2 ? 1 : -1, u = (i >> 1) * -18; const p = birdGang(c.x + Math.cos(c.a) * u - Math.sin(c.a) * s * 27, c.y + Math.sin(c.a) * u + Math.cos(c.a) * s * 27, role, {}) || birdGang(c.x - Math.cos(c.a) * 40, c.y - Math.sin(c.a) * 40, role, {}); if (p) { angry(p); p.role = role; if (!i) evSay(p, 'Everybody out! Get him!', GANGS[BIRD].l); } }); if (D < 800) hooks.each(() => 'You stopped them. The bags are in the van.'); return; }
      if (T.away > 15 || T.t - T.t2 > 95) birdEnd(T, 0); return;
    }
    if (took || !l.length || T.t - T.t1 > 3 && c.trunk.length < T.n0 - 1) { birdEnd(T, 1, took ? 'You took their van. It’s all in the back.' : ''); return; } if (nearD(c.x, c.y) > 1000 && T.t - T.t1 > 12) birdEnd(T, 0);
  },
  ai(p, dt, D) {
    const T = EV.T, c = evCar('bird'); if (p.mad) return false; if (!T || !c) return true; if (evHurt(p) || T.mad) { T.mad = 1; angry(p); p.role = p.rl || p.role; return false; }
    if (p.sees && !P.dead && (threat(p) && D < 260 || D < (P.car ? 60 : 92))) { p.wt = (p.wt || 0) + dt; if (!p.hey) { p.hey = 1; evSay(p, pick(['Early bird gets the vault!', 'Too late! This one’s ours!', 'Find your own bank!']), GANGS[BIRD].l); } p.a += clamp(angd(p.a, Math.atan2(P.y - p.y, P.x - p.x)), -6 * dt, 6 * dt); if (p.wt > (threat(p) ? .7 : 2.2)) T.mad = 1; return true; }
    if (p.job === 'load') { const f = frontOf(T.b), out = p.go2 ? { x: f.x, y: f.y + 16 } : { x: c.x - Math.cos(c.a) * 34, y: c.y - Math.sin(c.a) * 34 }; p.role = p.go2 ? p.rl : 'loader'; if (hyp(out.x - p.x, out.y - p.y) < 14 || (p.gt = (p.gt || 0) + dt) > 9) { p.go2 = !p.go2; p.gt = 0; } else move(p, out.x, out.y, 66, dt); return true; }
    if ((p.lk = (p.lk || 0) - dt) < 0) { p.lk = 1 + R() * 2; p.la = R() * TAU; } p.a += clamp(angd(p.a, p.la || 0), -2 * dt, 2 * dt); return true;
  },
};
const bitN = n => (n & 1) + (n >> 1 & 1) + (n >> 2 & 1) + (n >> 3 & 1);
function birdGo(T, c) { // they take off
  T.s = 2; T.t2 = T.t; T.held = 1; const q = closest(c.x, c.y); Object.assign(c, { ai: 'traffic', panic: 999, pv: clamp((q.car || CARS[myCar().t]).max * (.74 + Math.min(4, birds().n) * .015), 135, 238), sp: 190, e: T.e.id, dir: T.dir, s: T.u, f: 90, brake: 0 }); snd.play('skid', c.x, c.y);
}
function birdEnd(T, won, say) { // host. won = you got it
  const c = evCar('bird'), left = [...(c ? c.trunk : []), ...(T.bags || [])].reduce((n, b) => n + bagWorth(b), 0), d = denOf(BIRD), near9 = nearD(T.x, T.y) < 1400; BRD.cool = time + 420 + R() * 300; if (won) setDen(BIRD, { w: (d.w || 0) + 1 }); else setDen(BIRD, { lo: (d.lo || 0) + 1, got: Math.min(EVPAY() * 8, (d.got || 0) + left) }); if (say && near9) hooks.each(() => say);
  for (const p of people) if (p.ev === 'birds') { p.ev = 0; if (!p.dead && !p.mad) p.gone = 1; } if (c && won) { c.evn = ''; c.keep = nearD(c.x, c.y) < 900 && c.trunk.length ? 1 : 0; c.ai = null; c.panic = 0; BRD.van = c; } else if (c) { c.trunk = []; c.gone = nearD(c.x, c.y) > viewR() ? 1 : 0; c.sp = 170; c.panic = 0; } evOver(110 + R() * 60);
}
function birdWatch() { // on everybody's device
  if (BRD.van && (nearD(BRD.van.x, BRD.van.y) > 1400 || !cars.includes(BRD.van))) { BRD.van.keep = 0; BRD.van = null; } const d = denOf(BIRD), k = BRD.k || (BRD.k = { w: d.w || 0, lo: d.lo || 0 }), score = () => ' You ' + (d.w || 0) + ', them ' + (d.lo || 0) + '.';
  if ((d.w || 0) > k.w) { k.w = d.w; snd.play('win'); hooks.toast('You beat the Early Birds.' + score()); if (!st.tips.birds) { st.tips.birds = 1; hooks.tip('The Early Birds rob places before you can. Beat them three times and you’ll find out where they live.'); } hooks.changed(); save(); }
  if ((d.lo || 0) > k.lo) { k.lo = d.lo; snd.play('fail'); hooks.toast('The Early Birds got away with it.' + score()); if (!st.tips.birds2) { st.tips.birds2 = 1; hooks.tip('They keep what they take. It’s all in their hideout, and you can go get it back.'); } hooks.changed(); }
  if (!NET.guest && nestOpen() && !d.f && isOpenAt(world.dens[BIRD].front.x, world.dens[BIRD].front.y)) findDen(BIRD);
}
function birdLoot(p) { // Robin's down: what they took from you is in the nest
  const v = denOf(BIRD).got || 0; setDen(BIRD, { got: 0 }); if (v < 50) return; const n = Math.min(4, Math.max(1, Math.round(v / (EVPAY() * .8)))); for (let i = 0; i < n; i++) evBag(p.x + (i - n / 2) * 22, p.y + 24, v * .7 / n); hooks.both('That’s everything they beat you to.');
}
function vanTag(c) { if (!birdVan(c) || c.boom) return; g.save(); g.translate(-c.L * .1, 0); g.rotate(-Math.PI / 2); g.scale(.36, .36); const l = GANGS[BIRD].l; GANGS[BIRD].l = '#8a2a1a'; gangTag(g, BIRD, 1); GANGS[BIRD].l = l; g.restore(); }
