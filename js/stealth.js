// REDLINE - sneaking, alarm boxes, and who calls the cops.
// A siren only goes off where there's an alarm box on the outside wall. Everywhere else, somebody has to see you do it (or find a body)
// and then get through a phone call. Stop them before they finish and nobody ever hears about it.
'use strict';
/* ---------- the old rules still run the big jobs, the gangs and the prison ---------- */
const siteOf = b => Object.values(SITES).some(z => z && z.b === b), oldWay = b => !!b && !!(live(b) || b.op || b.mob || b.den || b.deep);

/* ---------- alarm boxes ---------- */
const BOXP = { trailer: () => 0, house: t => t < 2 ? .12 : t < 4 ? .32 : .5, villa: () => .72, mansion: () => 1, motel: () => .5, warehouse: () => .82, office: () => .92, union: () => 1, trust: () => 1, dock: () => 1 };
function wantsBox(b) { // better neighborhoods have more of them. It's always the same buildings, so you can learn which ones
  if (!b || b.tower || b.street || b.home || b.den || b.mob || b.op || b.deep || b.safe || b.shop) return false; if (b.xt && b.xt.cams || siteOf(b)) return true;
  const f = BOXP[b.plan], p = f ? f(b.tier) : XPLAN.has(b.plan) ? Math.min(.95, .5 + b.tier * .06) : 0; return h2(b.id, 23) < p;
}
const outOf = (b, d) => { for (const [i, j] of DIRS) if (d.tiles.every(k => ((b.rows[(k / MW | 0) - b.y + j] || '')[k % MW - b.x + i] || ' ') === ' ')) return [i, j]; return null; }; // which way is outside, if this door goes outside
function boxOf(b) { // where it hangs: on the outside wall, a few steps from a door
  const key = layN + (b.xt && b.xt.cams ? .5 : 0); if (b.bxN === key) return b.bx; b.bxN = key; b.bx = null; if (!wantsBox(b)) return null; const at = (x, y) => (b.rows[y] || '')[x] || ' ', l = [];
  for (const d of doors) { if (d.b !== b.id || !'DL'.includes(d.kind)) continue; const o = outOf(b, d); if (!o) continue; const [i, j] = o, X = d.x / T - b.x, Y = d.y / T - b.y, half = d.tiles.length / 2;
    for (const s of [2, -2, 3, -3, 1, -1, 4, -4, 5, -5, 6, -6]) { const x = j ? Math.floor(X + s + Math.sign(s) * half) : Math.floor(X), y = j ? Math.floor(Y) : Math.floor(Y + s + Math.sign(s) * half), k = idx(b.x + x + i, b.y + y + j); if (at(x, y) !== '#' || at(x + i, y + j) !== ' ' || solid0[k] || bmap[k] || ground[k] === G.WATER) continue; const q = { x: (b.x + x + .5) * T + i * 10, y: (b.y + y + .5) * T + j * 10, ox: i, oy: j }; if (objects.some(o => o.b === STREET && hyp(o.x - q.x, o.y - q.y) < 20) || props.some(o => hyp(o.x - q.x, o.y - q.y) < 15)) continue; l.push([(d.kind === 'D' ? 0 : 3) + (j ? 0 : 1) + (j > 0 ? 0 : .5) + Math.abs(Math.abs(s) - 2) * .4, q]); break; } }
  l.sort((p, q) => p[0] - q[0]); return b.bx = l.length ? l[0][1] : null;
}
const boxOn = b => !!boxOf(b) && !b.cut && !xtJam(b) && !noPower(b), quietB = b => !!b && !oldWay(b) && !boxOn(b); // quietB: nothing in there can ring
function tripBox(b, why) { if (b && !oldWay(b) && !(b.alarm > 0) && boxOn(b)) alarm(b, why || 'That set the alarm off. Grab what you can.'); }
function boxAct() {
  for (const b of near.buildings) { const q = boxOf(b); if (!q || live(b) || hyp(q.x - P.x, q.y - P.y) > 25) continue; const no = label => ({ k: 'no', x: q.x, y: q.y, label, hold: 0 });
    if (siteOf(b)) return no('Too many wires. You need a plan for this place'); if (b.alarm > 0) return { k: 'xt', w: 'rip', x: q.x, y: q.y, b, hold: 1.1, label: 'Rip it off the wall' }; if (b.cut) return no('The wires are cut. It can’t ring'); if (noPower(b)) return no('The power’s out, so it can’t ring');
    if (xtJam(b)) return no('Jammed for ' + Math.ceil(b.jam - time) + ' more seconds'); return { k: 'box', b, o: q, x: q.x, y: q.y, mash: 1, pick: hasIt('jammer') ? 'put a signal jammer on it' + leftOf1('jammer') : 0 }; } return null;
}
/* cutting the wires: a spark runs along each one. Cut it while the spark is in the green */
const WIREC = ['#d8463a', '#e8c14f', '#4f8fd8', '#7fae74'];
function boxStart(b) { const q = boxOf(b); mini = { k: 'wires', b, o: { x: q.x, y: q.y }, i: 0, n: b.tier > 5 ? 4 : 3, p: 0, d: 1, z: .3 + R() * .5, w: st.tools.gloves ? .115 : .085, miss: 0, f: 0, ok: 0 }; keys.eUsed = 1; mouse.hit = mouse.down = false; snd.play('click', q.x, q.y); }
function wireTick(dt, m) {
  if (P.dead || keys.escape || hyp(m.o.x - P.x, m.o.y - P.y) > 40 || m.b.alarm > 0 || m.b.cut) { mini = null; return; } m.p += m.d * dt * (.72 + m.i * .16); if (m.p > 1) { m.p = 1; m.d = -1; } if (m.p < 0) { m.p = 0; m.d = 1; } m.f = Math.max(0, m.f - dt * 2.6); m.ok = Math.abs(m.p - m.z) < m.w;
  if ((m.bt = (m.bt || 0) - dt) < 0) { m.bt = .5; doBad('box', 10, .9); } if (!(m.tap || keys.e && !keys.eUsed || mouse.hit)) return; m.tap = 0; mouse.hit = false; keys.eUsed = 1; m.f = 1; m.good = m.ok ? 1 : 0;
  if (m.ok) { snd.play('click', m.o.x, m.o.y); snd.play('up'); m.i++; m.p = 0; m.d = 1; m.z = .25 + R() * .6; if (m.i >= m.n) { const b = m.b; mini = null; xtSay('cut', b.id); hooks.toast('The alarm’s dead. Doors and windows won’t set it off now.'); hooks.others('cut the alarm wires' + (b.name ? ' at ' + b.name : '') + '.'); } return; }
  m.miss++; snd.play('zap', m.o.x, m.o.y); part(m.o.x, m.o.y, 7, { v: 90, c: '#ffd98a', r: 1.2, life: .35, k: 1 }); cam.shake = Math.max(cam.shake, 2); if (m.miss > 2) { const b = m.b; mini = null; alarm(b, 'Wrong wire. The alarm’s going off.'); }
}
function drawWires(F) {
  const m = mini, w = 356, h = 92 + m.n * 38, X = view.w / 2 - w / 2, Y = Math.min(view.h - h - 12, view.h / 2 + 46), x0 = X + 34, x1 = X + w - 34; g.fillStyle = 'rgba(14,13,16,.94)'; g.beginPath(); g.roundRect(X, Y, w, h, 10); g.fill(); g.fillStyle = '#565b57'; g.beginPath(); g.roundRect(X + 14, Y + 12, w - 28, m.n * 38 + 12, 6); g.fill(); g.fillStyle = '#23262a'; g.fillRect(X + 22, Y + 20, w - 44, m.n * 38 - 4);
  for (let i = 0; i < m.n; i++) { const y = Y + 37 + i * 38, c = WIREC[i], on = i === m.i, cut = i < m.i, bend = x => y + Math.sin((x - x0) / 46 + i * 2) * 5; g.lineCap = 'round'; const line = (a, b, col, z) => { g.strokeStyle = col; g.lineWidth = z; g.beginPath(); for (let x = a; x <= b; x += 6) g.lineTo(x, bend(x)); g.stroke(); };
    g.globalAlpha = on || cut ? 1 : .45; if (cut) { const mx = lerp(x0, x1, .5); line(x0, mx - 12, c, 5); line(mx + 12, x1, c, 5); g.fillStyle = '#e0a060'; for (const s of [-1, 1]) { g.beginPath(); g.arc(mx + s * 12, bend(mx + s * 12), 2.6, 0, TAU); g.fill(); } } else { line(x0, x1, 'rgba(0,0,0,.5)', 8); line(x0, x1, c, 5); } g.fillStyle = '#c9ced1'; g.fillRect(x0 - 8, bend(x0) - 6, 9, 12); g.fillRect(x1 - 1, bend(x1) - 6, 9, 12);
    if (on) { const a = lerp(x0, x1, clamp(m.z - m.w, 0, 1)), b = lerp(x0, x1, clamp(m.z + m.w, 0, 1)); line(a, b, m.ok ? '#c8ffb0' : '#6fd07f', 9); const sx = lerp(x0, x1, m.p), sy = bend(sx); g.fillStyle = 'rgba(255,240,190,.35)'; g.beginPath(); g.arc(sx, sy, 11, 0, TAU); g.fill(); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(sx, sy, 5, 0, TAU); g.fill(); } g.globalAlpha = 1; }
  g.textAlign = 'center'; const slip = m.f > 0 && !m.good; g.font = F(19); g.fillStyle = slip ? '#ff8a78' : '#f3ead4'; g.fillText(slip ? 'That sparked. Careful.' : 'Tap F when the spark is in the green', view.w / 2, Y + h - 38); g.font = F(15); g.fillStyle = '#b9b09b'; g.fillText(m.miss ? m.miss === 2 ? 'One more slip and it goes off.' : 'Two more slips and it goes off.' : 'Three slips and it goes off. Esc stops.', view.w / 2, Y + h - 18);
}

/* ---------- things nobody should see you do ---------- */
const BADW = { break: 'Somebody saw you breaking in', steal: 'Somebody saw you stealing', shoot: 'Somebody saw you shooting', heard: 'Somebody heard gunshots', hurt: 'Somebody saw you hurt somebody', kill: 'Somebody saw you kill somebody', car: 'Somebody saw you steal that car', box: 'Somebody saw you messing with an alarm', drag: 'Somebody saw you dragging a body', in: 'Somebody saw you in there', rob: 'Somebody told the cops about the robbery', ram: 'Somebody saw you drive into that building', boom: 'Somebody saw you blow that up', body: 'Somebody found a body', out: 'Somebody found one of the people you knocked out', woke: 'One of the people you knocked out woke up', cam: 'Somebody was watching the cameras', dog: 'Somebody heard the dog and came to look' };
const BADSAY = { break: ['Hey! He’s breaking in!', 'What are you doing to that door?'], steal: ['Hey! Thief!', 'That’s not yours!'], car: ['That’s not your car!', 'Hey! He’s stealing that car!'], in: ['Who’s there?!', 'Get out of here!'], drag: ['Is that... a body?', 'Oh no. Oh no.'], box: ['What are you doing to that alarm?'], body: ['Oh no. Is he okay?', 'Somebody call the cops!'], out: ['Hey! Wake up!'] };
function doBad(k, n, s = 1.2) { // you're doing something that looks bad right now. Anybody who gets a good look at it will remember
  if (P.dead) return; if (!(P.badT > time) || n >= P.badN) { P.badN = n; P.badK = k; } P.badT = Math.max(P.badT || 0, time + s); if (NET.guest) { NET.tell('sn', 'bad', k, n, s); return; }
  if (!holding() && !(P.copB > time) && patrolSees(P.snk ? 170 : 270)) { P.copB = time + 4; const was = heat; crime(n); if (was <= 0) hooks.toast('A patrol saw that.'); }
}
const inMain = (b, q) => { if (b.brN !== layN) backRoom(b); if (!b.mainR) return true; if (b.msN !== layN) { b.msN = layN; b.mainS = new Set(b.mainR.cells.map(([x, y]) => idx(b.x + x, b.y + y))); } const k = idx(q.x / T | 0, q.y / T | 0); return b.mainS.has(k) || doorAt.has(k); };
function trespassing(q, b) { // in a house, a closed building, a back room, or anywhere that already knows it's being robbed
  if (!b || b.tower || b.home || b.safe || q.car || q.dead || q.wc > time || bAt(q.x, q.y) !== b.id) return false; return !!b.hot || !b.open || !oldWay(b) && !inMain(b, q);
}
/* how far away people can make you out: not far in the dark, in the fog, or when you're down low */
const lampNear = q => { let r = false; scNear(q.x, q.y, p => { if (p.k === 'lamp' && !p.down && !p.out && hyp(p.x - q.x, p.y - q.y) < 105) r = true; }); return r; };
function sightOf(q) {
  if (q.siT > time && q.siT < time + .3) return q.si; q.siT = time + .15; const n = nightNow(), b = buildings[bAt(q.x, q.y)], in0 = b && !b.tower; let r = q.car ? 330 : 250; if (in0) r = !litB(b) || noPower(b) ? lerp(240, 130, n) : 240; else if (n > .3 && !q.car && !lampNear(q)) r = lerp(250, 150, n);
  r *= fogK(); if (!q.car) { if (q.snk) r *= .58; else if (hyp(q.vx || 0, q.vy || 0) > 88) r *= 1.15; if (n > .5 && topIs('black', q)) r *= .8; if (q === ME ? goggles() : q.gog) r *= .72; } return q.si = r;
}
const SIGHTA = 1; // how wide they see, to each side
function eyeOn(p, q) { // how good a look somebody is getting at you. 0 is none at all
  if (p.dead || p.ko > 0 || p.nap || p.down > 0 || q.dead || !(MATE && !NET.guest ? p.eyes && p.eyes[q.pid || 0] : p.sees) || inSmoke(q)) return 0; const dx = q.x - p.x, dy = q.y - p.y, D = hyp(dx, dy), S0 = sightOf(q); if (D < 19 && !q.snk) return 1.6; if (D > S0) return 0;
  return Math.abs(angd(p.a, Math.atan2(dy, dx))) > SIGHTA + (D < 60 ? .2 : 0) ? 0 : (.4 + 1.3 * (1 - D / S0)) * (q.snk ? .7 : 1);
}
const hideK = (q, D) => q.snk ? D > 160 ? 0 : .45 : 1; // guards, on any job

/* ---------- somebody noticed ---------- */
const bodyBad = c => (c.dead && c.byWho || c.ko > 0) && !c.found && !c.gone, plain = p => (p.kind === 'ped' || p.kind === 'clerk' || p.kind === 'res') && !p.ev && !p.con && !p.su && !p.su2 && p.role !== 'mark' && !p.job;
function bodyNear(p) { for (const c of people) if (c !== p && bodyBad(c) && Math.abs(c.x - p.x) < 180 && Math.abs(c.y - p.y) < 180) { const D = hyp(c.x - p.x, c.y - p.y); if (D < 180 && (D < 26 || Math.abs(angd(p.a, Math.atan2(c.y - p.y, c.x - p.x))) < SIGHTA) && los(p.x, p.y, c.x, c.y)) return c; } return null; }
function witTick(p, dt) { // host, a few times a second for everybody who isn't busy
  if ((p.mt = (p.mt === undefined ? R() * .15 : p.mt) - dt) > 0) return; const s = .15; p.mt = s; if (p.st === 'up' || p.told || p.call > 0) { p.sus = 0; return; } const b = buildings[p.b]; if (oldWay(b)) return; let k = 0, who = null, body = null;
  for (const q of ALL) { if (q.dead) continue; const bad = q.badT > time, tr = !bad && b && trespassing(q, b); if (!bad && !tr && !q.drag) continue; const v = eyeOn(p, q); if (!v) continue; const n = bad ? q.badN : q.drag ? 18 : 10, r = v * (n >= 14 ? 4.6 : 1.9) * s; if (r > k) { k = r; who = q; } }
  if (!who) { body = bodyNear(p); if (body) k = s * 1.8; } p.sus = clamp((p.sus || 0) + (k || -s * .3), 0, 1); if (k > 0 && p.sus > .25) { const t = who || body; p.look9 = { x: t.x, y: t.y, t: time + .7 }; } if (p.sus < 1) return; p.sus = 0; if (body) foundBody(p, body); else tellOn(p, who, b);
}
function tellOn(p, q, b) { // they've seen enough
  const bad = q.badT > time, k = bad ? q.badK : q.drag ? 'drag' : 'in';
  if (k === 'in' && p.kind === 'clerk' && b && b.open && !b.hot && !p.warned) { p.warned = 1; p.sus = .15; evSay(p, 'Hey! You can’t be back there!'); return; } // a store lets you off once
  if (k === 'in' && p.kind === 'ped' && b && b.open && !b.hot) return; if (b && p.kind !== 'ped') { b.hot = 1; b.who = q; } phoneIt(p, q, k, bad ? q.badN : k === 'drag' ? 18 : 12, q, BADSAY[k]); if (k === 'car' && q.stole) p.carN = q.stole.n; p.st = 'run'; p.t = 5 + R() * 3; p.inv = null;
}
function phoneIt(p, q, k, n, at, say) { p.told = 1; p.who = q; p.at = { x: at.x, y: at.y }; p.ck = k; p.cn = n; p.call = (p.kind === 'ped' ? 5 : 4.4) + R() * 1.2; if (say) evSay(p, pick(say)); snd.play('up', p.x, p.y); if (!st.tips.call && (q === ME || hyp(p.x - ME.x, p.y - ME.y) < 300)) { st.tips.call = 1; hooks.tip('They’re calling the cops. Point a gun at them, or knock them out, before the ring around the phone fills up.'); } }
function foundBody(p, c) {
  const q = c.byWho && ALL.includes(c.byWho) ? c.byWho : P, k = c.ko > 0 ? 'out' : 'body'; c.found = 1; p.look9 = { x: c.x, y: c.y, t: time + 7 }; phoneIt(p, q, k, c.ko > 0 ? 12 : 16, c, BADSAY[k]); p.stay = time + 7; if (c.ko > 0) c.ko = Math.min(c.ko, 12);
  const b = buildings[p.b]; if (b && p.kind !== 'ped') { b.hot = 1; b.who = q; b.alert = time + 50; if (p.kind === 'guard') for (const o of people) if (o.b === p.b && o.kind === 'guard' && !o.mad && awake(o)) o.inv = { x: c.x, y: c.y, t: 14, w: .2 }; }
}
const awake = p => !p.dead && !(p.ko > 0) && !p.nap;
/* the call went through */
const REP = [];
function report(n, at, k) { // host. Ten people calling about the same thing is still one crime
  if (holding()) return; const old = REP.find(r => time - r.t < 30 && time >= r.t && hyp(r.x - at.x, r.y - at.y) < 460); let m = n; if (old) { m = n - old.n; old.n = Math.max(old.n, n); if (m <= 0 && heat > 0) return; m = Math.max(m, heat > 0 ? 1 : 8); } else { REP.push({ x: at.x, y: at.y, t: time, n }); if (REP.length > 8) REP.shift(); }
  for (const c of people) if (bodyBad(c) && hyp(c.x - at.x, c.y - at.y) < 340) c.found = 1; crime(m, { x: at.x, y: at.y }); if (!old || heat <= 0) hooks.both((BADW[k] || 'Somebody called the cops') + '. The cops are on their way.');
}
function callIn(p) { // host, as whoever they're calling about
  const b = buildings[p.b]; if (oldWay(b)) { if (!noPower(b)) alarm(b); else if (!holding()) report(14, p.at || p, 'rob'); return; } p.told = 1; if (b && xtJam(b) || jamAt(p.x, p.y)) { hooks.toast('The jammer blocked the call.'); return; } if (time < XT.mute) { hooks.toast('They called the cops. Your dispatcher hung up on them.'); return; }
  if (p.carN) { const c = cars.find(c => c.nid === p.carN); if (c && !c.boom && !(c.hot > time)) { c.hot = time + HOT; if (ALL.some(q => q.car === c)) hooks.both('They reported the car stolen.'); } p.carN = 0; }
  if (p.ck !== 'heard') { if (b && p.kind !== 'ped' && boxOn(b) && !(b.alarm > 0)) { alarm(b, 'Somebody hit the alarm.'); return; } if (b && b.alarm > 0) return; } report(p.cn || 14, p.at || p, p.ck || 'rob');
}
function boomSeen(x, y, n) { // an explosion. You don't have to be looking the right way for that
  if (NET.guest) { NET.tell('sn', 'boom', x, y, n); return; } if (holding() || deepAt(P)) return; doBad('boom', n, 2); if (cars.some(c => (c.patrol || c.cop) && !c.boom && hyp(c.x - x, c.y - y) < 620)) { crime(n, { x, y }); return; }
  let best = null, bd = 560; for (const p of people) if (plain(p) && awake(p) && !p.told && p.st !== 'up') { const d = hyp(p.x - x, p.y - y); if (d < bd) { bd = d; best = p; } } if (best) phoneIt(best, P, 'boom', n, { x, y }, ['What was that?!', 'Something blew up!']);
}
function camSaw(b) { if (boxOn(b)) alarm(b, 'A camera saw you.'); else if (NET.guest) NET.tell('sn', 'cam', b.id); else if (!xtJam(b)) report(14, P, 'cam'); }

/* ---------- somebody heard something ---------- */
function hears(p, x, y, r, d) { // they come and look. Hearing it isn't the same as seeing it
  if (p.dead || p.ko > 0 || p.st === 'up' || p.call > 0 || !plain(p) && p.kind !== 'guard') return; const wall = d < 30 || los(p.x, p.y, x, y) ? 1 : .6; if (d > r * wall) return; if (p.nap) { if (d < r * wall * (r >= 300 ? .8 : .55)) { wakeUp(p, x, y); if (r >= 300) gunHeard(p, x, y, 2.4); } return; } const same = p.b && bAt(x, y) === p.b;
  if (r >= 300) { if (p.kind === 'guard') { if (same) p.mad = 1; } else if (same) { if (!p.told) { p.ck = 'shoot'; p.cn = 16; scare(p); } } else if (!p.b && p.st !== 'run' && !(p.runN > time)) { if (d < 260 && wall === 1) { p.look9 = { x, y, t: time + .6 }; p.hush = p.runN = time + .55; } else { p.st = 'run'; p.t = 3 + R() * 3; } } if (p.kind !== 'guard' && !same) gunHeard(p, x, y); return; } // gunfire. They get out of there, and then they call it in
  if (!p.b) { p.look9 = { x, y, t: time + 1.8 + R() }; p.hush = p.look9.t; return; } if (p.kind === 'guard' && p.mad) return; if (!p.inv && d > 40) { evSay(p, pick(['What was that?', 'Hello?', 'Huh?', 'Somebody there?']), '#f3e2a8'); } p.inv = { x, y, t: 17, w: p.inv ? Math.min(p.inv.w, .3) : .6 + R() * .6 };
}
/* a gun going off. You don't have to see it to know what that was. They get away from it first, and then the closest ones call */
const GUNSAY = ['Was that a gun?!', 'I just heard gunshots!', 'Somebody’s shooting out here!'], knownShots = (x, y) => REP.some(r => time - r.t < 30 && time >= r.t && r.n >= 12 && hyp(r.x - x, r.y - y) < 460);
function gunHeard(p, x, y, late = 0) { // host. Heists, hideouts and the prison have their own rules for this
  if (p.told || p.hear || live() || holding() || deepAt(P) || denYard(x, y) || oldWay(buildings[p.b]) || oldWay(buildings[bAt(x, y)])) return; p.hear = { x, y, q: P, t: time + .8 + late + R() * .7 };
}
function hearTick(p) {
  const h = p.hear; if (h.t > time) return; p.hear = null; if (p.told || p.call > 0 || p.st === 'up' || !awake(p) || p.down > 0 || holding() || live()) return; const q = ALL.includes(h.q) ? h.q : P;
  as(q, () => { if (heat > 0 && (!unseen || knownShots(h.x, h.y)) || people.filter(o => o.call > 0 && o.ck === 'heard' && o.at && hyp(o.at.x - h.x, o.at.y - h.y) < 460).length > 2) return; const tip = !st.tips.shots && (q === ME || hyp(p.x - ME.x, p.y - ME.y) < 300); if (tip) { st.tips.shots = 1; hooks.tip('People call the cops when they hear a gun. A suppressor keeps it quiet, and gun stores sell them.'); } phoneIt(p, q, 'heard', 12, h, p.b ? null : GUNSAY); });
}
function heardIn(b, x, y, r) { for (const p of people) if (p.b === b.id && !p.dead) { const d = hyp(p.x - x, p.y - y); if (p.kind === 'guard' && r >= 300) p.mad = 1; else if (r >= 300 && p.st !== 'up') hears(p, x, y, r, Math.min(d, r * .5)); else hears(p, x, y, r, d); } }
function goLook(p, dt, b, sp) { // walk over, look around, go back
  const v = p.inv; if (v) { if ((v.t -= dt) < 0) { p.inv = null; p.back = 1; return true; } if (v.w > 0) { v.w -= dt; p.a += clamp(angd(p.a, Math.atan2(v.y - p.y, v.x - p.x)), -5 * dt, 5 * dt); return true; } if (v.hit || hyp(v.x - p.x, v.y - p.y) < 24) { v.hit = (v.hit || 0) + dt; p.a += Math.sin(v.hit * 2.3 + p.nid) * dt * 2.6; if (v.hit > 3.2) { p.inv = null; p.back = 1; } return true; } if (!stepTo(p, v.x, v.y, b, sp, dt)) v.hit = v.hit || .01; return true; }
  if (p.back) { if (hyp(p.hx - p.x, p.hy - p.y) < 9 || (p.bkT = (p.bkT || 0) + dt) > 16) { p.back = 0; p.bkT = 0; return false; } if (!stepTo(p, p.hx, p.hy, b, sp, dt)) { p.back = 0; p.bkT = 0; } return true; } return false;
}
function stepTo(p, x, y, b, sp, dt) { if (los(p.x, p.y, x, y, blocksWalk)) { move(p, x, y, sp, dt); return true; } if (!p.ip || (p.ipT = (p.ipT || 0) - dt) < 0) { p.ipT = .22; p.ip = insidePath(p, x, y, b); } if (!p.ip) return false; move(p, p.ip.x, p.ip.y, sp, dt); return true; }

/* ---------- people at home ---------- */
const nightT = () => st.clock >= 22.5 || st.clock < 6, homeDice = (b, k) => mixN((st.seed || 1) + (raceSt().d || 0) * 7919, b.id * 32 + k) / 4294967296, nobodyIn = b => homeDice(b, 17) < (nightT() ? .18 : .38); // some nights they're out
function homeLife(p, b, bed) { // dark windows at night: they're asleep. Lights on: somebody's up. bed: this one's asleep anyway
  if (!nightT() || !bed && litB(b)) return; let best = null, bd = 1e9; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const at = (i, j) => (b.rows[j] || '')[i]; if (at(x, y) !== 'b' || at(x, y - 1) === 'b' || at(x - 1, y) === 'b') continue; const d = hyp((b.x + x + .5) * T - p.x, (b.y + y + .5) * T - p.y); if (people.some(o => o !== p && o.nap && o.b === b.id && hyp(o.x - (b.x + x + 1) * T, o.y - (b.y + y) * T) < 26)) continue; if (d < bd) { bd = d; best = { x: (b.x + x + (at(x + 1, y) === 'b' ? 1 : .5)) * T, y: (b.y + y) * T + 13 }; } }
  if (!best) return; p.nap = 1; p.x = best.x; p.y = best.y; p.a = -Math.PI / 2; p.hood = p.umb = false;
}
function outTick(p, dt) { // asleep, or out cold
  if ((p.lt = (p.lt || 0) - dt) < 0) { p.lt = .15; p.sees = hyp(p.x - P.x, p.y - P.y) < 520 && los(p.x, p.y, P.x, P.y); if (MATE) p.eyes = [0, 1, 2, 3].map(i => { const q = ALL.find(q => (q.pid || 0) === i); return q ? hyp(p.x - q.x, p.y - q.y) < 520 && los(p.x, p.y, q.x, q.y) : 0; }); } /* only so you can see them. They can't see you */ p.sus = 0; p.call = 0; p.mad = 0; if (p.nap) { if (!nightT()) wakeUp(p); return; } if ((p.ko -= dt) > 0) return; p.ko = 0; if (p.again) { p.again = 0; p.mad = 1; p.madT = time + 20; p.cool = .4; bossSay(p, pick(['Take two!', 'Cut! Again!', 'Is that all?'])); return; } p.st = 'idle'; const b = buildings[p.b], q = p.byWho && ALL.includes(p.byWho) ? p.byWho : P; if (oldWay(b)) return; p.found = 0; if (b && p.kind !== 'ped') { b.hot = 1; b.who = q; } phoneIt(p, q, 'woke', 12, p, ['Ow... my head.']); if (p.kind !== 'guard') { p.st = 'run'; p.t = 5; }
}
function wakeUp(p, x, y) { p.nap = 0; const b = buildings[p.b]; let best = null, bd = 1e9; for (let j = -3; j < 4; j++) for (let i = -3; i < 4; i++) { const X = ((p.x / T | 0) + i + .5) * T, Y = ((p.y / T | 0) + j + .5) * T, d = hyp(X - p.x, Y - p.y); if (d < bd && b && bAt(X, Y) === b.id && !blocksWalk(tileAt(X, Y))) { bd = d; best = { x: X, y: Y }; } } if (best) { p.x = best.x; p.y = best.y; p.hx = p.x; p.hy = p.y; } if (x !== undefined) { p.inv = { x, y, t: 18, w: 1.4 }; evSay(p, pick(['Mmh... what?', 'Did you hear that?']), '#f3e2a8'); } }

/* ---------- taking somebody out quietly ---------- */
function stealthAct() {
  if (P.car || P.dead || mini) return null; if (P.drag) { const c = people.find(p => p.nid === P.drag); if (c) return { k: 'xt', w: 'drop', x: c.x, y: c.y, label: 'Let go', hold: 0 }; P.drag = 0; } let best = null, bd = 25;
  for (const p of people) { if (p.dead || p.ko > 0 || !['ped', 'clerk', 'res', 'guard', 'gang'].includes(p.kind) || p.ev || p.con || p.su || p.su2 || p.role === 'mark' || p.role === 'boss' || p.job || p.sp && 'gB'.includes(p.sp.k) && p.mad) continue; const d = hyp(p.x - P.x, p.y - P.y); if (d > bd) continue; const behind = Math.abs(angd(p.a, Math.atan2(P.y - p.y, P.x - p.x))) > 1.35; if (!(p.nap || p.st === 'up' || P.snk && behind && !p.mad) || !los(P.x, P.y, p.x, p.y, blocksWalk)) continue; bd = d; best = p; }
  return best ? { k: 'xt', w: 'ko', o: best, x: best.x, y: best.y, label: best.nap ? 'Make sure they stay asleep' : 'Knock them out', hold: best.st === 'up' ? .5 : .75 } : null;
}
function bodyAct() { // last in line, so it never gets in the way of anything else
  if (P.car || P.dead || mini || !(P.snk || heat <= 0 && !(P.badT > time))) return null; let best = null, bd = 25; for (const c of people) if ((c.dead || c.ko > 0) && c.kind !== 'dog') { const d = hyp(c.x - P.x, c.y - P.y); if (d < bd) { bd = d; best = c; } } return best ? { k: 'xt', w: 'drag', o: best, x: best.x, y: best.y, label: best.ko > 0 ? 'Drag them out of sight' : 'Drag the body out of sight', hold: 0 } : null;
}
function knock(p) { // host, as whoever did it
  if (!p || p.dead || p.ko > 0) return; const b = buildings[p.b]; p.nap = 0; if (oldWay(b) || p.kind === 'gang') { hurt(p, 999, P.a, 1); return; } // on a job it has to last
  Object.assign(p, { ko: 95, byWho: P, byYou: 1, found: 0, st: 'idle', call: 0, sus: 0, mad: 0, inv: null, back: 0, down: 0, told: 0, warned: 0 }); p.a = P.a; snd.play('hitbody', p.x, p.y); snd.play('fall', p.x, p.y); doBad('hurt', 14, .9);
}
function stealthDo(a) {
  if (a.w === 'ko') { keys.eUsed = 1; P.swing = 1; const p = a.o; if (NET.guest) { p.ko = 1; NET.tell('sn', 'ko', p.nid); } else knock(p); if (!st.tips.ko) { st.tips.ko = 1; hooks.tip('They’ll be out for about a minute and a half. If anybody finds them, they call the cops, so drag them somewhere nobody looks.'); } }
  else if (a.w === 'drag') setDrag(a.o.nid); else if (a.w === 'drop') setDrag(0); else if (a.w === 'rip') { xtSay('cut', a.b.id); snd.play('smash', a.x, a.y); part(a.x, a.y, 12, { v: 120, c: '#ffd98a', r: 1.4, life: .45, k: 1 }); hooks.toast('That shut it up. The cops are still coming.'); hooks.others('ripped the alarm off the wall.'); }
}
function setDrag(n) { P.drag = n; snd.play(n ? 'grab' : 'thud', P.x, P.y); if (NET.guest) NET.tell('sn', 'drag', n); }
function snGot(w, a, b, c) { if (w === 'bad') doBad(a, b, c); else if (w === 'ko') knock(people.find(p => p.nid === a)); else if (w === 'drag') P.drag = a; else if (w === 'cam') camSaw(buildings[a]); else if (w === 'boom') boomSeen(a, b, c); else if (w === 'stole') { ME.stole = { n: a, t: time, d: b }; if (!b) doBad('car', 12, 2); } } // a friend asked. P is them

/* ---------- every frame ---------- */
function stealthTick(dt) { // host: footsteps, and bodies being dragged
  for (const q of ALL) {
    if (q.dead || q.car) { q.drag = 0; continue; } if ((q.nsT = (q.nsT || 0) - dt) < 0) { q.nsT = .38; const sp = hyp(q.vx || 0, q.vy || 0); if (!q.snk && sp > 24) { const b = buildings[bAt(q.x, q.y)]; if (b && !b.tower && !b.home && !oldWay(b) && trespassing(q, b)) as(q, () => heardIn(b, q.x, q.y, sp > 86 ? 150 : 62)); } }
    if (!q.drag) continue; const c = people.find(p => p.nid === q.drag); if (!c || c.gone || !c.dead && !(c.ko > 0) || hyp(c.x - q.x, c.y - q.y) > 60) { q.drag = 0; continue; } const dx = c.x - q.x, dy = c.y - q.y, d = hyp(dx, dy) || 1; if (d > 15) { c.x = q.x + dx / d * 15; c.y = q.y + dy / d * 15; pushOut(c, 4, blocksWalk); } c.a = Math.atan2(-dy, -dx); if (c.dead) c.t = Math.max(c.t, 40);
  }
}
function sneakTick(dt) { // this device: your own sneaking, and what to tell you about it
  for (const q of ALL) q.cr = lerp(q.cr || 0, q.snk && !q.car && !q.dead ? 1 : 0, 1 - Math.exp(-dt * 9)); if (titleish()) return; if (ME.car || ME.dead || ME.fly) { ME.snk = 0; if (ME.drag) setDrag(0); } if (ME.drag && !people.some(p => p.nid === ME.drag)) ME.drag = 0;
  const s = ME.stole; if (s && !s.d && time - s.t > 2.6) { s.d = 1; if (heat <= 0 && !people.some(p => p.carN === s.n || p.ck === 'car' && p.call > 0)) hooks.toast('Nobody saw you take it.'); }
  if ((SN.t -= dt) > 0) return; SN.t = .5; if (mode !== 'play' || ME.dead || live() || !quietNow() || hunted()) return;
  if (!st.tips.abox && !ME.car) { const b = near.buildings.find(b => boxOf(b) && !siteOf(b) && boxOn(b) && hyp(boxOf(b).x - ME.x, boxOf(b).y - ME.y) < 110); if (b) { st.tips.abox = 1; hooks.tip('That box on the wall is an alarm. Break a door or a window here and the siren goes off. Cut its wires first, or pick the lock. No box, no siren.'); return; } }
  if (!st.tips.sneak && st.tips.abox && st.played > 200 && !ME.car) { st.tips.sneak = 1; hooks.tip('Press Z to sneak. You’re quiet and harder to see, and you can see where everybody’s looking. Get behind somebody and hold E to knock them out.'); }
}
const SN = { t: 2 };
function sneakKey() { if (mode !== 'play' || ME.car || ME.dead || mini || WATCH) return; ME.snk = ME.snk ? 0 : 1; snd.play('click'); st.tips.sneak = 1; if (ME.snk) { TC.run = 0; if (typeof PAD !== 'undefined') PAD.run = 0; } }

/* ---------- drawing ---------- */
function drawBoxes(on) {
  for (const b of near.buildings) { const q = boxOf(b); if (!q || !on(q.x, q.y, 40)) continue; const j = xtJam(b), al = b.alarm > 0 && !b.cut, dead = b.cut || noPower(b), D = hyp(q.x - P.x, q.y - P.y); g.save(); g.translate(q.x, q.y); g.rotate(q.ox ? q.ox > 0 ? -Math.PI / 2 : Math.PI / 2 : q.oy < 0 ? Math.PI : 0);
    g.fillStyle = 'rgba(0,0,0,.42)'; g.fillRect(-5.500, -2, 13, 7); if (b.cut) { g.fillStyle = '#6d726e'; g.fillRect(-6.500, -4, 13, 7); g.fillStyle = '#1d1f20'; g.fillRect(-5, -2.800, 10, 5); g.lineWidth = 1.1; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { g.strokeStyle = WIREC[i]; g.beginPath(); g.moveTo(-3.500 + i * 2.900, -2); g.lineTo(-4.200 + i * 3.400, 3.500 + i % 2 * 2); g.stroke(); } g.save(); g.translate(8, 4.500); g.rotate(.5); g.fillStyle = '#c9ccc6'; g.fillRect(-5, -2.500, 10, 5); g.restore(); }
    else { g.fillStyle = '#d5d8d2'; rr(g, -6.500, -4, 13, 7, 1); g.fill(); g.fillStyle = '#9aa09a'; g.fillRect(-6.500, 1.800, 13, 1.200); g.fillStyle = '#b3261e'; g.fillRect(-5.500, -3, 4, 3.600); g.fillStyle = '#8f958f'; for (let i = 0; i < 3; i++) g.fillRect(.2 + i * 1.600, -2.800, .8, 3.200); g.fillStyle = j || dead ? '#3a3c3e' : al ? Math.sin(blink * 18) > 0 ? '#ffd9d2' : '#ff3b2a' : Math.sin(blink * 2.400) > .2 ? '#ff5a48' : '#7a2018'; g.beginPath(); g.arc(-3.500, -1.200, 1.300, 0, TAU); g.fill(); }
    if (al) { const a = blink * 9; g.globalCompositeOperation = 'screen'; for (const s of [0, Math.PI]) { g.save(); g.rotate(a + s); const z = g.createLinearGradient(0, 0, 62, 0); z.addColorStop(0, 'rgba(255,70,50,.6)'); z.addColorStop(1, 'rgba(255,40,30,0)'); g.fillStyle = z; g.beginPath(); g.moveTo(0, 0); g.lineTo(62, -17); g.lineTo(62, 17); g.fill(); g.restore(); } g.globalCompositeOperation = 'source-over'; }
    if (j) { g.fillStyle = '#2c3036'; g.fillRect(-3.600, -4.600, 7.200, 6.600); g.fillStyle = '#67e08a'; g.fillRect(-2.400, -3.400, 4.800 * clamp((b.jam - time) / 75, 0, 1), 1.600); g.strokeStyle = '#17191c'; g.lineWidth = 1; for (const s of [-2, 2]) { g.beginPath(); g.moveTo(s, -4.600); g.lineTo(s, -9); g.stroke(); } } g.restore();
    if (D < 135 && !b.cut && !P.car && !live()) { g.globalAlpha = clamp((135 - D) / 45, 0, 1) * clamp((D - 22) / 12, 0, 1); g.font = '700 9px "Saira Condensed",sans-serif'; g.textAlign = 'center'; g.lineWidth = 2.400; g.strokeStyle = 'rgba(10,9,12,.85)'; const s = dead ? 'NO POWER' : 'ALARM', y = q.y + (q.oy < 0 ? -9 : 14), x = q.x + q.ox * 4; g.strokeText(s, x, y); g.fillStyle = dead ? '#b9b09b' : '#ff9d8c'; g.fillText(s, x, y); g.globalAlpha = 1; } }
}
function boxLights(lit) { for (const b of near.buildings) if (b.alarm > 0 && !b.cut) { const q = boxOf(b); if (q) lit('red', q.x, q.y, 150 + Math.sin(blink * 18) * 30, 1, .55); } }
function drawSneak(on) { // where everybody's looking, and how hidden you are
  if (titleish() || ME.dead || ME.car || P !== ME) return; const b = buildings[bAt(ME.x, ME.y)], k = Math.max(ME.cr || 0, trespassing(ME, b) && !oldWay(b) ? .7 : 0); if (k < .03) return; let hot = 0; const S0 = sightOf(ME);
  for (const p of people) { if (!awake(p) || p.down > 0 || p.st === 'up' || !['ped', 'clerk', 'res', 'guard', 'gang'].includes(p.kind) || p.vis < .15) continue; const D = hyp(p.x - ME.x, p.y - ME.y); if (D > 380) continue; const s = p.mad || p.call > 0 ? 1 : p.sus || 0; hot = Math.max(hot, D < 330 ? s : 0); if (p.kind === 'ped' && !p.b && D > 260 || !on(p.x, p.y, 160)) continue;
    const R1 = p.kind === 'guard' || p.kind === 'gang' ? Math.min(230, S0) : S0; g.beginPath(); g.moveTo(p.x, p.y); for (let i = 0; i <= 10; i++) { const a = p.a - SIGHTA + i / 10 * SIGHTA * 2, d = ray(p.x, p.y, Math.cos(a), Math.sin(a), R1, isOpaque); g.lineTo(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d); } g.closePath(); const c = s > .98 ? '255,70,50' : s > .02 ? '255,150,40' : '255,205,80'; g.fillStyle = `rgba(${c},${(.13 + s * .1) * k * p.vis})`; g.fill(); g.lineWidth = 1; g.strokeStyle = `rgba(${c},${(.38 + s * .3) * k * p.vis})`; g.stroke(); }
  const c = hot > .98 ? '#ff6a58' : hot > .05 ? '#ffd25e' : '#7fd0c4'; g.strokeStyle = c; g.globalAlpha = .75 * (ME.cr || 0); g.lineWidth = 1.500; g.setLineDash([5, 4]); g.lineDashOffset = -blink * 6; g.beginPath(); g.arc(ME.x, ME.y, 14, 0, TAU); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
}
function drawMind(p) { // over their heads: Z asleep, ? heard something, a ring that fills while they work out what you're doing, and the phone
  if (p.dead) return; const x = p.x, y = p.y - 19, tag = (s, c, z = 13) => { g.font = `800 ${z}px "Saira Condensed",sans-serif`; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(10,9,12,.85)'; g.strokeText(s, x, y + 4); g.fillStyle = c; g.fillText(s, x, y + 4); };
  if (p.nap) { for (let i = 0; i < 3; i++) { const u = (blink * .45 + i / 3) % 1; g.globalAlpha = p.vis * Math.sin(u * Math.PI); g.font = `800 ${6 + u * 5}px "Saira Condensed",sans-serif`; g.textAlign = 'center'; g.fillStyle = '#cfe0ff'; g.fillText('z', x + 6 + u * 9, p.y - 6 - u * 16); } g.globalAlpha = p.vis; return; }
  if (p.ko > 0) { for (let i = 0; i < 3; i++) { const a = blink * 3 + i * 2.1; g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(x + Math.cos(p.a) * 3 + Math.cos(a) * 7, p.y + Math.sin(p.a) * 3 + Math.sin(a) * 3.5 - 3, 1.2, 0, TAU); g.fill(); } return; }
  if (p.call > 0) { const up = p.st === 'up', u = clamp(1 - p.call / 5.6, 0, 1), c = up ? '#b9b09b' : '#ff5a48'; g.fillStyle = 'rgba(14,13,16,.88)'; g.beginPath(); g.arc(x, y - 2, 8.5, 0, TAU); g.fill(); g.lineWidth = 2.2; g.strokeStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(x, y - 2, 7.4, 0, TAU); g.stroke(); g.strokeStyle = c; g.beginPath(); g.arc(x, y - 2, 7.4, -Math.PI / 2, -Math.PI / 2 + TAU * u); g.stroke(); g.save(); g.translate(x, y - 2); if (!up) g.rotate(Math.sin(blink * 26) * .18); g.fillStyle = up ? '#8f8a7c' : '#f3ead4'; rr(g, -2.4, -4.4, 4.8, 8.8, 1.1); g.fill(); g.fillStyle = up ? '#55524a' : '#3a78c8'; g.fillRect(-1.6, -3.1, 3.2, 5); g.restore(); return; }
  if (p.kind === 'cop' || p.mad) return; if (p.sus > .02) { g.lineWidth = 2.2; g.strokeStyle = 'rgba(10,9,12,.7)'; g.beginPath(); g.arc(x, y - 1, 6.5, 0, TAU); g.stroke(); g.strokeStyle = p.sus > .7 ? '#ff8a58' : '#ffd25e'; g.beginPath(); g.arc(x, y - 1, 6.5, -Math.PI / 2, -Math.PI / 2 + TAU * p.sus); g.stroke(); tag(p.sus > .7 ? '!' : '?', p.sus > .7 ? '#ff8a58' : '#ffd25e', 10); } else if (p.inv) tag('?', '#ffd25e', 15);
}
