// REDLINE - bank security. A vault pays more than anything else you can walk into, so it's the hardest place to rob.
// Guards all over the lobby, cameras in every bank, a vault with its own wire to the police, cops who turn your drill off,
// and a tracker in the money, so they know where you are after you get out.
'use strict';
const BKJ = [], BKR = ['shield', 'rush', 'std', 'sharp', 'std', 'shield', 'rush', 'sharp']; // BKJ: the banks being robbed right now. Only the host keeps these
const LINE = 8, LINEQ = 25; // seconds until the cops get there when the drill starts: with the alarm box working, and with the box dead
const isBig = b => b.plan === 'trust', bankMen = b => isBig(b) ? clamp(4 + ((b.tier - 6) / 3 | 0), 4, 6) : clamp(b.tier - 1, 2, 4); // guards on top of the one who's always there
const bankTime = b => isBig(b) ? 80 : 55, bankJams = b => isBig(b) ? 4 : 3, bankTrk = b => Math.round(clamp(20 + b.tier * 2, 26, 46) + (isBig(b) ? 14 : 0));
const bankFl = (b, open) => Math.min(open ? 74 : 56, 40 + (b.tier - 3) * 1.2 + (isBig(b) ? 10 : 0) + (open ? 12 : 0)); // how much heat a bank is worth
const inBank = b => ALL.filter(q => !q.dead && bAt(q.x, q.y) === b.id);

/* ---------- who works there ---------- */
function bankCrew(b) { // two by the vault, the rest spread out over the lobby. Half of them go home at night
  if (!b.vault || b.spawns.some(s => s.bk)) return; backRoom(b); const d = vaultDoor(b), R9 = b.mainR; if (!d || !R9) return; const out = doors.filter(q => q.b === b.id && 'DL'.includes(q.kind));
  const F = R9.cells.filter(([x, y]) => (b.rows[y] || '')[x] === '.' && footOK(solid0[idx(b.x + x, b.y + y)])).map(([x, y]) => ({ x: (b.x + x + .5) * T, y: (b.y + y + .5) * T })).filter(p => out.every(q => hyp(q.x - p.x, q.y - p.y) > 30)), at = b.spawns.map(s => ({ x: s.x, y: s.y }));
  for (let i = 0, n = bankMen(b); i < n && F.length; i++) { const far = p => Math.min(...at.map(q => hyp(q.x - p.x, q.y - p.y))), near9 = i === 0 || i === 4, l = F.filter(p => far(p) > 20); if (!l.length) break; const c = l.reduce((a, p) => near9 ? hyp(p.x - d.x, p.y - d.y) < hyp(a.x - d.x, a.y - d.y) ? p : a : far(p) > far(a) ? p : a); at.push(c); b.spawns.push({ k: 'G', x: c.x, y: c.y, dead: false, bk: i + 1 }); }
}
const bankKit = (b, s) => { const role = BKR[s.bk - 1 & 7], k = ROLES[role]; return { role, hp: k.hp + 8 + Math.min(7, b.tier) * 5 + Math.max(0, b.tier - 6) * 6, gun: k.gun, shirt: '#26303c', cap: '#11161b' }; };
const bankOff = s => s.bk && !(s.bk & 1) && busyK('bank') === 0; // the day shift

/* ---------- the vault calls the police by itself ---------- */
function bankLine(b, d) { // host: the drill just touched the door
  const q = ALL.filter(q => !q.dead).sort((p, q) => hyp(p.x - d.x, p.y - d.y) - hyp(q.x - d.x, q.y - d.y))[0]; if (!q || live() || BKJ.some(S => S.b === b)) return; const n = boxOn(b) || b.alarm > 0 ? LINE : LINEQ; BKJ.push({ b, d, q, out: 0, open: 0, trk: 0, t0: 0, off: 0, h0: as(q, () => heat) });
  as(q, () => { const on = heat > 0, was = on && !unseen, r = respond; crime(30, { x: d.x, y: d.y }); if (heat <= 0) return; lost.vb = b.tier; if (!was) { unseen = true; respond = on && r > 0 ? Math.min(r, n) : n; onWay = 0; lastSeen = 5; copT = 0; lost.sw = null; lost.x = lk.x = d.x; lost.y = lk.y = d.y; } heat = Math.max(heat, bankFl(b)); heatGoal = Math.max(heatGoal, heat); lastLevel = level(); });
  hooks.both(n === LINE ? 'The vault has its own wire to the police. They’re almost here.' : 'The vault has its own wire to the police, and nobody can cut that one. You’ve got ' + n + ' seconds before they get here.'); hooks.changed();
}
function bankEnd(S, i) { BKJ.splice(i, 1); if (VD.some(v => v.d === S.d && !v.end) && S.d.lock) xtSay('ve', S.d.id); if (ALL.includes(S.q)) as(S.q, () => { lost.tk = 0; }); }
function bankTick(dt) { // host: as long as you're in there, they don't stop coming
  if (NET.guest) return; for (let i = BKJ.length; i--;) {
    const S = BKJ[i], b = S.b, d = S.d, l = inBank(b), v = VD.find(v => v.d === d && !v.end); if (live()) { bankEnd(S, i); continue; } if (S.q.dead || !ALL.includes(S.q)) { S.q = l[0] || ALL.find(q => !q.dead && hyp(q.x - d.x, q.y - d.y) < 1500 && inOn(q)) || S.q; if (S.q.dead || !ALL.includes(S.q)) { bankEnd(S, i); continue; } }
    const q = l.includes(S.q) ? S.q : l[0] || S.q; S.out = l.length ? 0 : S.out + dt;
    if (!S.open && !d.lock) { S.open = 1; as(q, () => { if (heat > 0) { heat = Math.max(heat, bankFl(b, 1)); heatGoal = Math.max(heatGoal, heat); } }); }
    if (l.length && !S.t0 && (v || S.open)) as(q, () => { // they know exactly where you are, and they're not going home
      if (heat <= 0) { if (v && !v.jam) { crime(30, { x: d.x, y: d.y }); respond = LINE; heat = Math.max(heat, bankFl(b)); } return; } heat = Math.max(heat, bankFl(b, S.open)); heat = Math.min(heat, Math.max(S.h0, bankFl(b, S.open) + 3)); heatGoal = heat; lost.vb = b.tier; if (respond <= 0) lastSeen = Math.min(lastSeen, unseen ? 6 : 3.9); if (lost.sw && lost.sw.b === b.id) lost.sw.t = Math.max(lost.sw.t, 10); });
    if (v && !v.jam) { const c = people.find(p => p.kind === 'cop' && !p.dead && !p.gone && !(p.ko > 0) && !(p.down > 0) && hyp(p.x - d.x, p.y - d.y) < 36); S.off = c ? S.off + dt : 0; if (S.off > 1.4) { S.off = 0; evSay(c, 'I got the drill!', '#9ab8ff'); xtSay('vj', d.id, 2); } }
    if (!S.open) { if (S.out > 12) bankEnd(S, i); continue; }
    if (!S.t0) { if (l.length) continue; if (!vaultKids(b).some(o => o.got || o.gr > 0)) { if (S.out > 20) bankEnd(S, i); continue; } S.t0 = 1; S.trk = bankTrk(b); as(q, () => { lost.tk = S.trk; hooks.both('There’s a tracker in the money. The cops know where you are for ' + S.trk + ' seconds. A signal jammer shuts it up.'); }); continue; }
    S.trk -= dt; S.st = (S.st || 0) - dt; as(q, () => { if (jamAt(P.x, P.y)) S.trk = 0; if (S.st < 0) { S.st = .5; const h = buildings[bAt(P.x, P.y)]; if (!(h && h.home) && !deepAt(P)) { if (heat <= 0) { heat = 24; heatGoal = Math.max(heatGoal, 40); } heat = Math.max(heat, bankFl(b)); heat = Math.min(heat, Math.max(S.h0, bankFl(b, 1) + 3)); heatGoal = heat; see(); } } lost.tk = Math.max(0, S.trk); });
    if (S.trk <= 0) { as(q, () => hooks.both('The tracker’s dead. Now lose them.')); bankEnd(S, i); }
  }
}
let tkT = 0; const tkBeep = dt => { if (lost.tk > 0 && !P.dead && (tkT -= dt) < 0) { tkT = 1; snd.play('pip'); } };
