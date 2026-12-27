// REDLINE - ways in. Every door on the outside of a building has a canopy over it, a mat in front, a light, and a mark on the small map, so you can find it.
// Also: nobody but you and your friends gets through a locked door. Cops only kick one in when there's no other way to reach you.
'use strict';
const DOORC = ['#c8452f', '#2f7f78', '#d9a02e', '#3f679b', '#5c8a3f', '#9a4a72'], waysIn = b => { // the doors you can see from the street
  if (b.wyN === layN) return b.wy; b.wyN = layN; b.wy = []; if (b.deep || b.tower) return b.wy;
  for (const d of b.drs || (b.drs = doors.filter(d => d.b === b.id))) { for (const [x, y] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const u = d.x + x * (d.w / 2 + 8), v = d.y + y * (d.h / 2 + 8), k = idx(u / T | 0, v / T | 0); if (bmap[k] || blocksWalk(solid0[k])) continue; const m = signOf(b); b.wy.push({ d, ox: x, oy: y, x: d.x + x * d.w / 2, y: d.y + y * d.h / 2, w: x ? d.h : d.w, back: d.kind !== 'D' && !/house|villa|mansion|trailer|motel|apartment|condo/.test(b.plan), c: m ? SIGNHEX[m] : DOORC[(d.id * 7 + b.id) % DOORC.length], s: m ? 1 : 0 }); break; } } return b.wy;
};
const wayFar = e => hyp(e.x - ME.x, e.y - ME.y);
function drawMats(on, night) { // on the ground: the mat, and light from the lamp over the door
  for (const b of near.buildings) for (const e of waysIn(b)) { if (!on(e.x, e.y, 70)) continue; g.save(); g.translate(e.x, e.y); g.rotate(Math.atan2(e.oy, e.ox) - Math.PI / 2); const w = Math.min(e.w, 46) * .86, off = noPower(b);
    if (!off) { const q = g.createRadialGradient(0, 2, 2, 0, 2, e.w * .5 + 30); q.addColorStop(0, `rgba(255,214,140,${lerp(.34, .5, night)})`); q.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = q; g.fillRect(-e.w - 30, 0, e.w * 2 + 60, e.w * .5 + 34); }
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(-w / 2 + 1, 5, w, 13); g.fillStyle = e.back ? '#5b6066' : e.s ? '#4a3f3c' : '#8a5c36'; g.fillRect(-w / 2, 3.5, w, 13); g.fillStyle = e.back ? 'rgba(255,255,255,.12)' : 'rgba(255,236,200,.24)'; g.fillRect(-w / 2 + 1.6, 5.1, w - 3.2, 1.3); g.fillRect(-w / 2 + 1.6, 13.6, w - 3.2, 1.3); g.restore(); }
}
function wayLights(lit, night) { if (night < .1) return; for (const b of near.buildings) if (!noPower(b)) for (const e of waysIn(b)) lit('warm', e.x + e.ox * 16, e.y + e.oy * 16, 74, .7 * night, .12 * night); }
function drawWays(on, night) { // the canopy hangs out over the mat, on every side of a building you can see
  for (const b of near.buildings) for (const e of waysIn(b)) {
    if (!on(e.x, e.y, 60)) continue; const H1 = HF(b) * .8, H2 = HF(b) * .6, tx = -e.oy, ty = e.ox, hw = e.w / 2 + 4, out = 15, up = (x, y, h) => [cam.x + (x - cam.x) * (1 + h), cam.y + (y - cam.y) * (1 + h)];
    const at = (s, o, h) => up(e.x + tx * s * hw + e.ox * o, e.y + ty * s * hw + e.oy * o, h), hid = (cam.x - e.x) * e.ox + (cam.y - e.y) * e.oy < 0; let A = at(-1, 0, H1), B = at(1, 0, H1); const C = at(1, out, H2), D = at(-1, out, H2);
    if (hid) { const r = up(e.x, e.y, HF(b)), k = e.ox ? 0 : 1; if ((C[k] - r[k]) * (e.ox || e.oy) < 2) continue; A = [...A]; B = [...B]; A[k] = B[k] = r[k]; } // only what sticks out past the roof
    const mx = (C[0] + D[0]) / 2, my = (C[1] + D[1]) / 2; if (near.buildings.some(q => { if (q === b || q.deep) return false; const a = up(q.x * T, q.y * T, HF(q)), z = up((q.x + q.w) * T, (q.y + q.h) * T, HF(q)); return mx > a[0] && mx < z[0] && my > a[1] && my < z[1]; })) continue;
    const u = ALL.some(q => !q.car && !q.dead && Math.abs((q.x - e.x) * tx + (q.y - e.y) * ty) < hw + 6 && ((q.x - e.x) * e.ox + (q.y - e.y) * e.oy) < 24 && ((q.x - e.x) * e.ox + (q.y - e.y) * e.oy) > -26); e.f = lerp(e.f === undefined ? 1 : e.f, u ? .22 : 1, .16); const dk = lerp(1, noPower(b) ? .42 : .74, night), base = g.globalAlpha; g.globalAlpha = base * e.f;
    const quad = (a, z, p, q) => { const L = (P0, P1, t) => [lerp(P0[0], P1[0], t), lerp(P0[1], P1[1], t)], i0 = L(A, B, a), i1 = L(A, B, z), o0 = L(D, C, a), o1 = L(D, C, z), v = [L(i0, o0, p), L(i1, o1, p), L(i1, o1, q), L(i0, o0, q)]; g.beginPath(); g.moveTo(...v[0]); for (let i = 1; i < 4; i++) g.lineTo(...v[i]); g.closePath(); g.fill(); };
    if (e.back) { g.fillStyle = shade('#8d969c', dk); quad(0, 1, 0, 1); g.fillStyle = shade('#aab2b7', dk); quad(0, 1, .06, .2); g.fillStyle = shade('#6a7278', dk); quad(0, 1, .84, 1); }
    else if (e.s) { const n = Math.max(4, Math.round(e.w / 8)); for (let i = 0; i < n; i++) { g.fillStyle = shade(i % 2 ? '#f4efe2' : e.c, dk * (i % 2 ? .96 : .92)); quad(i / n, (i + 1) / n, 0, 1); } g.fillStyle = 'rgba(0,0,0,.2)'; quad(0, 1, .82, 1); g.fillStyle = 'rgba(255,255,255,.2)'; quad(0, 1, 0, .12); }
    else { g.fillStyle = shade(e.c, dk); quad(0, 1, 0, 1); g.fillStyle = shade('#efe6d2', dk); quad(0, 1, .84, 1); quad(0, .05, 0, 1); quad(.95, 1, 0, 1); g.fillStyle = 'rgba(255,255,255,.16)'; quad(.05, .95, 0, .3); }
    g.globalAlpha = base;
  }
}
function wayMarks(mx, my, S0, q) { // on the small map
  for (const b of near.buildings) for (const e of waysIn(b)) { const X = mx + S0 / 2 + (e.d.x - P.x) / T * q, Y = my + S0 / 2 + (e.d.y - P.y) / T * q; if (X < mx || Y < my || X > mx + S0 || Y > my + S0) continue; g.fillStyle = e.d.lock ? '#e0a24a' : '#ffe9a8'; const l = Math.max(3, e.w / T * q); if (e.ox) g.fillRect(X - 1.2, Y - l / 2, 2.4, l); else g.fillRect(X - l / 2, Y - 1.2, l, 2.4); }
}

/* ---------- locked means locked ---------- */
let kickT = 0; // until when cops may kick doors in, because there's no other way to you
const shutAt = k => { const d = doorAt.get(k); return !!d && !!d.lock && !d.down && !d.open; }, wayCell = k => footOK(solid[k]) && !(solid[k] === S.DOOR && shutAt(k));
const manStop = (s, x, y) => blocksWalk(s) && (s !== S.DOOR || shutAt(idx(x, y))); // what people walk into. A door that isn't locked opens for them
function kickDoor(d, dt, near0) { // a cop on the other side of the last locked door
  if (time > kickT || d.xm === 'steel' || d.kind === 'V' || d.kind === 'J') { d.kk = 0; return; } const p = people.find(p => p.kind === 'cop' && !p.dead && !(p.down > 0) && near0(p, 15)); if (!p) { d.kk = Math.max(0, (d.kk || 0) - dt); return; }
  const w = d.kk || 0; d.kk = w + dt; if ((w / .6 | 0) !== (d.kk / .6 | 0)) { p.sw = 1; snd.play('thump', d.x, d.y); part(d.x, d.y, 4, { v: 50, c: '#8a6a4a', r: 1.2, life: .4, k: 1 }); } if (d.kk < 1.9) return; d.kk = 0; d.lock = 0; d.sm = 0; NET.ev('do', d.id, 0, 0); snd.play('smash', d.x, d.y);
}
