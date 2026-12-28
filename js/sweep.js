// REDLINE - cops at a crime scene. When they get there and you're gone, they get out and search the place for half a minute:
// room by room, round the back, behind the corners. Hide well or be somewhere else. If they find you, the chase is on.
'use strict';
const SWEEPT = 30, SWEEPS = []; // the scenes being searched right now. Only the host keeps these
function sweepStart() { // the first car just pulled up. lost is where it happened
  if (lost.sw || holding() || live() && jobId() !== 'convoy') return; let b = buildings[bAt(lost.x, lost.y)] || null, bd = 90; if (!b || b.tower) { b = null; for (const q of buildings) { if (!q || Math.abs(lost.x - (q.x + q.w / 2) * T) > 700 || Math.abs(lost.y - (q.y + q.h / 2) * T) > 700 || q.tower || q.deep || q.home) continue; const d = hyp(Math.max(0, Math.abs(lost.x - (q.x + q.w / 2) * T) - q.w * T / 2), Math.max(0, Math.abs(lost.y - (q.y + q.h / 2) * T) - q.h * T / 2)) - (q.hit || q.hot || q.alarm > 0 ? 50 : 0); if (d < bd) { bd = d; b = q; } } }
  lost.sw = { t: SWEEPT, x: lost.x, y: lost.y, b: b ? b.id : 0, l: null, done: new Set(), n: 0 }; SWEEPS.push(lost.sw); if (SWEEPS.length > 6) SWEEPS.shift(); if (!st.tips.sweep) { st.tips.sweep = 1; hooks.tip('The cops are searching the place. They stay for about 30 seconds and look in every room, so get out or stay out of sight.'); }
}
function sweepSpots(s) { // everywhere worth looking. in: 1 is inside the building
  if (s.l) return s.l; const l = s.l = [], b = buildings[s.b], put = (x, y, inn) => { if (!l.some(q => hyp(q.x - x, q.y - y) < (inn ? 52 : 60))) l.push({ x, y, inn }); };
  if (b) { const f = frontDoor(b), F = []; for (let y = 1; y < b.h - 1; y++) for (let x = 1; x < b.w - 1; x++) { const k = idx(b.x + x, b.y + y); if (!solid[k] && bmap[k] === b.id) F.push({ x: (b.x + x + .5) * T, y: (b.y + y + .5) * T }); }
    if (F.length) { const n = clamp(Math.round(F.length / 34), 3, 10), S = [f]; for (let i = 0; i < n; i++) { const q = F.reduce((a, p) => { const d = Math.min(...S.map(z => hyp(z.x - p.x, z.y - p.y))); return d > a[1] ? [p, d] : a; }, [F[0], -1])[0]; S.push(q); put(q.x, q.y, 1); } }
    for (const e of exitsOf(b)) put(e.x, e.y, 0); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const x = (b.x + b.w / 2) * T + i * (b.w * T / 2 + 26), y = (b.y + b.h / 2) * T + j * (b.h * T / 2 + 26), k = idx(x / T | 0, y / T | 0); if (!blocksWalk(solid[k]) && !bmap[k] && ground[k] !== G.WATER) put(x, y, 0); } }
  else for (let i = 0; i < 26 && l.length < 9; i++) { const a = i * 2.4, r = 45 + i * 8, x = s.x + Math.cos(a) * r, y = s.y + Math.sin(a) * r, k = idx(x / T | 0, y / T | 0); if (inMap(x / T | 0, y / T | 0) && !blocksWalk(solid[k]) && !bmap[k] && ground[k] !== G.WATER) put(x, y, 0); }
  return l;
}
function sweepFind(p, D) { // heat is gone, but there you are, in the middle of it
  if (!p.sees || P.dead || deepAt(P) || !spots(p, D, 210) || P.car && D > 90) return false; const s = p.swp, b = buildings[s.b], inn = b && bAt(P.x, P.y) === b.id, odd = P.gun !== 'fists' || P.mk || inn && trespassing(P, b); if (!odd) { p.fnd = 0; return false; } if ((p.fnd = (p.fnd || 0) + 1 / 30) < .5) return false;
  evSay(p, pick(['Hey! You! Stay right there!', 'There he is!', 'Police! Don’t move!']), '#9ab8ff'); p.swp = null; crime(14); see(); return true;
}
function sweepAI(p, dt, D) { // true: this one's busy looking around
  const s = p.swp; if (!s) return false; if (!(s.t > 0) || level() > 0 && (!unseen || lost.sw !== s)) { p.swp = null; p.sq = null; return false; } if (level() === 0 && sweepFind(p, D)) return false; if (p.swi === undefined) p.swi = s.n++;
  if (p.look2 > 0) { p.look2 -= dt; p.a += Math.sin(time * 2.6 + p.nid) * dt * 3; return true; } const l = sweepSpots(s); if (!l.length) return false;
  if (!p.sq) { let c = l.filter(q => !s.done.has(q)); if (!c.length) { s.done.clear(); c = l; } const w = p.swi % 3 === 1 ? 0 : 1; p.sq = c.sort((a, z) => (a.inn === w ? 0 : 260) + hyp(a.x - p.x, a.y - p.y) - (z.inn === w ? 0 : 260) - hyp(z.x - p.x, z.y - p.y))[0]; s.done.add(p.sq); p.sqT = 9; }
  if (hyp(p.sq.x - p.x, p.sq.y - p.y) < 15 || (p.sqT -= dt) < 0) { const inn = p.sq.inn, ok = p.sqT > 0; p.sq = null; p.look2 = .7 + R() * .9; if (ok && R() < .34) evSay(p, pick(inn ? ['Clear!', 'Nobody in here.', 'Police! Anybody in here?', 'Check the back room.', 'They took everything.'] : ['Nothing back here.', 'Check around the corner.', 'He can’t be far.', 'I got nothing.']), '#9ab8ff'); return true; }
  goTo(p, p.sq.x, p.sq.y, p.sq.inn ? 64 : 78, dt); return true;
}
function sweepTick(dt) { // host: the clock on every scene
  for (let i = SWEEPS.length; i--;) { const s = SWEEPS[i]; if ((s.t -= dt) > 0) continue; SWEEPS.splice(i, 1); const p = people.find(p => p.swp === s && !p.dead); if (p) evSay(p, pick(['He’s gone. Let’s go.', 'Nothing. Wrap it up.', 'All right, back to the car.']), '#9ab8ff'); for (const q of people) if (q.swp === s) { q.swp = null; q.sq = null; q.look2 = 0; } }
}
function sweepHold(dt) { // while they're looking and you're still around, they don't give up. Get away from there and they forget you like always
  const s = lost.sw; if (!s || !unseen || heat <= 0) return; if (s.t > 0 && hyp(mark.x - s.x, mark.y - s.y) < 640 && !deepAt(mark)) lastSeen = Math.min(lastSeen, 6); else if (s.t <= 0 && lastSeen < 11) lastSeen = 11;
}
/* ---------- officer down ---------- */
// cops who die inside a building don't answer their radio. Whoever is left calls it in, and if nobody's left, more of them come to see why. Every time it happens they send more
const RADIOT = 10, UPR = 900;
function copDown(p) { // host, as whoever did it. On a heist night the siege already keeps sending them
  const b = buildings[bAt(p.x, p.y)] || buildings[bAt(P.x, P.y)]; if (live() || deepAt(p) || deepAt(P) || heat <= 0) return; if (!b || b.home || b.tower) { copT = Math.max(copT, 12); return; } const x = p.x, y = p.y; lost.od = 1;
  const left = people.some(q => q !== p && q.kind === 'cop' && !q.dead && !q.gone && !(q.ko > 0) && ours(q) && hyp(q.x - x, q.y - y) < UPR) || cars.some(c => c.cop && !c.patrol && !c.boom && c.crew > 0 && ours(c) && hyp(c.x - x, c.y - y) < UPR);
  if (left) { copT = Math.max(copT, 8); if (!unseen) { if (lastSeen > 2) { lost.x = lk.x = x; lost.y = lk.y = y; lastSeen = 2; } if (lost.sg) lost.sg.t = SIEGE; } return; }
  lost.bn = (lost.bn || 0) + 1; lost.bk = 1; heat = Math.max(heat, Math.min(76, 12 + lost.bn * 12)); heatGoal = Math.max(heatGoal, heat); lastLevel = level(); unseen = true; respond = RADIOT; onWay = 0; lastSeen = 5; copT = 0; lost.x = lk.x = x; lost.y = lk.y = y; lost.sw = lost.sg = null; for (const c of cars) if (ours(c)) c.hunting = 0;
  hooks.both(pick(['They stopped answering their radio. Backup is on the way.', 'Officers down. Backup is on the way.', 'Nobody’s answering the radio in there. They’re sending more.'])); snd.play('up'); hooks.changed();
}
const towed = c => { let n = 0; for (const q of cars) if (q.cop && !q.patrol && !q.crew && !q.gone && !manned(q)) n++; return n > 3 && !duo().some(q => hyp(c.x - q.x, c.y - q.y) < viewOf(q) + 60 && [-20, 0, 20].some(k => los(q.x, q.y, c.x + Math.cos(c.a) * k, c.y + Math.sin(c.a) * k))); }; // the street outside doesn't fill up with empty police cars
function drawTorches(on, night) { // cops on foot have flashlights, in the dark and indoors
  for (const p of people) { if (p.kind !== 'cop' || p.dead || p.down > 0 || p.ko > 0 || !on(p.x, p.y, 130) || p.muz > 0 || p.zap > 0) continue; const inn = bAt(p.x, p.y), k = Math.max(inn ? .16 : 0, night * .24); if (k < .05) continue; const L = 120, x = p.x + Math.cos(p.a) * 10, y = p.y + Math.sin(p.a) * 10, q = g.createRadialGradient(x, y, 4, x, y, L); q.addColorStop(0, `rgba(255,246,214,${k * 1.7})`); q.addColorStop(1, 'rgba(255,246,214,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(x, y); for (let i = 0; i <= 9; i++) { const a = p.a - .42 + i / 9 * .84, d = ray(x, y, Math.cos(a), Math.sin(a), L, isOpaque); g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.fill(); }
}

/* ---------- the guard's badge ---------- */
const badge = () => live() && jobId() === 'museum' && !!perk('suit') && !jobRun().alarm; // it works until somebody sets off the alarm
const badBadge = q => q.gun !== 'fists' || (q.swing || 0) > .5; // guards don't pull guns on the museum, or punch it
function badgeSay(p, D) { // they really do think you work there
  if (p.hi9 || !p.sees || D > 95 || P.car || Math.abs(angd(p.a, Math.atan2(P.y - p.y, P.x - p.x))) > .9) return; p.hi9 = 1; evSay(p, pick(['Evening.', 'Long night, huh?', 'Is there still coffee?', 'You the new guy?', 'Don’t touch the vases.', 'Quiet tonight.']), '#cfe0f5');
}
function drawBadge(c, p) { // a small gold shield on your chest
  if (!badge() || !p.player || p.dead) return; c.save(); c.translate(3.4, 4.3); c.fillStyle = '#7a5410'; c.beginPath(); c.arc(0, 0, 1.9, 0, TAU); c.fill(); c.fillStyle = '#f0c850'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? 1 : 1.75; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.fillStyle = '#fff6d0'; c.fillRect(-.35, -.35, .7, .7); c.restore();
}
