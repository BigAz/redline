// REDLINE - the sky. Clouds really move over the city with the wind, so it can rain on one street and be dry on the next, and you can drive out of it.
// The Flats still gets most of the rain and Downtown most of the sun. Everybody online sees the same clouds, because they only depend on the shared clock.
//   wet streets dry slowly after the rain, puddles stay the longest      wind bends the rain, the trees and the smoke
// Fog, storms and snow (weather.js) come on top of this.
'use strict';
const CLD = { off: R() * 5000, c: .5, r: 0, g: 0, pu: 0, w: .2, dir: .3, temp: 60, t: 0, bits: [], sn: 0, ch: new Map(), sh: null, cs: null, spl: 0 }; // c = how cloudy it is here, r = rain, g = how wet the ground is, pu = puddles, w = wind
const airT = () => NET.live ? NET.time() / 1000 : time + CLD.off, DRIFT = [17, 6]; // how fast the clouds go, in pixels a second
function cloudAt(x, y, t = airT()) { // 0 = blue sky, 1 = black clouds
  const u = (x - t * DRIFT[0]) / 2500 + 900, v = (y - t * DRIFT[1]) / 2500 + 900, n = vnoise(u, v, 171) * .66 + vnoise(u * 2.7, v * 2.7, 172) * .34, k = vnoise(t / 560, 7, 173) - .5; return clamp(.74 - .66 * sunAt(x, y) + (n - .5) * 1.5 + k * .5, 0, 1.15);
}
const rainOf = c => S1(.56, 1, c), rainAt = (x, y, t) => rainOf(cloudAt(x, y, t)) * (1 - wxA('snow')) * (1 - .8 * wxA('fog'));
function wetAt(x, y) { // wet ground remembers the rain of the last few minutes
  if (deepAt({ x, y })) return 0; const t = airT(); let w = WX.g || 0; for (const [d, k] of [[0, 1], [14, 1], [34, .95], [60, .84], [95, .66], [140, .44], [190, .22]]) { if (w >= k) continue; w = Math.max(w, Math.min(1, rainAt(x, y, t - d) * 1.9) * k); } return clamp(w, 0, 1);
}
const carWet = c => { if (!(c.wtT > time && c.wtT < time + 2)) { c.wtT = time + .6 + R() * .3; c.wt = wetAt(c.x, c.y); } return c.wt; };
const wetGrip = (c, raw) => { const w = deepAt(c) ? 0 : carWet(c); return raw ? w : deepAt(c) ? 0 : 1 - (1 - .25 * w - (w > .6 && (c.f || 0) > 330 ? .07 : 0)) * (1 - .56 * Math.min(1, WX.snow * 1.15)); }; // how much of the grip is gone
function airTick(dt) {
  if (titleish()) { CLD.c = 1; CLD.r = 1; CLD.g = 1; CLD.pu = 1; CLD.w = .35; return; } const st0 = wxA('storm'), t = airT(), big = live();
  WX.g = clamp((WX.g || 0) + (WX.k === 'storm' && WX.a > .4 ? dt / 16 : WX.snow > .03 && WX.k !== 'snow' ? dt / 30 : -dt / 170), 0, 1);
  if ((CLD.t -= dt) <= 0) { CLD.t = .4; CLD.c0 = cloudAt(cam.x, cam.y, t); CLD.g0 = wetAt(cam.x, cam.y); }
  const far = CLD.x !== undefined && hyp(cam.x - CLD.x, cam.y - CLD.y) > 700; CLD.x = cam.x; CLD.y = cam.y; if (far) { CLD.c0 = cloudAt(cam.x, cam.y, t); CLD.g0 = wetAt(cam.x, cam.y); }
  let c = CLD.c0; c = Math.max(c, S1(0, .4, st0) * 1.1, S1(0, .5, wxA('snow')) * .92); c = lerp(c, .62, S1(0, .6, wxA('fog'))); if (big) c = Math.max(.72, c); const k = far ? 1 : 1 - Math.exp(-dt * .7); CLD.c = lerp(CLD.c, c, k);
  let r = rainOf(CLD.c) * (1 - wxA('snow')) * (1 - .8 * wxA('fog')); r = Math.max(r, S1(.3, .85, st0)); if (big) r = Math.min(r, .45); CLD.r = lerp(CLD.r, r, k); CLD.g = lerp(CLD.g, Math.max(CLD.g0, Math.min(1, CLD.r * 1.5) * .3), far ? 1 : 1 - Math.exp(-dt * (CLD.g0 > CLD.g ? .11 : .5))); CLD.pu = lerp(CLD.pu, S1(.35, 1, CLD.g), far ? 1 : 1 - Math.exp(-dt * .12));
  const w = .1 + .5 * S1(.35, .8, vnoise(t / 75, 3, 174)) + .25 * CLD.r + .6 * S1(.1, .6, st0); CLD.gust = w * (1 + .35 * Math.sin(t * .9) * Math.sin(t * .37)); CLD.w = lerp(CLD.w, CLD.gust, 1 - Math.exp(-dt * .8)); CLD.dir = Math.atan2(DRIFT[1], DRIFT[0]) + (vnoise(t / 130, 9, 175) - .5) * 1.1;
  CLD.sn = (CLD.sn + windX() * 170 * dt) % 1e5; const h = st.clock; CLD.temp = 57 + 11 * Math.sin((h - 9) / 24 * TAU) + (1 - CLD.c) * 6 - CLD.r * 5 - 30 * Math.max(WX.snow, wxA('snow')) - 6 * wxA('fog'); bitsTick(dt);
}
const windX = () => Math.cos(CLD.dir) * CLD.w, windY = () => Math.sin(CLD.dir) * CLD.w;
function wxWords() { // what it's like out, in two words
  const s = wxA('snow') > .3 ? 'Snow' : wxA('storm') > .4 ? 'Thunderstorm' : wxA('fog') > .35 ? 'Fog' : CLD.r > .7 ? 'Heavy rain' : CLD.r > .3 ? 'Rain' : CLD.r > .06 ? 'Light rain' : CLD.c > .62 ? 'Cloudy' : CLD.c > .32 ? 'Partly cloudy' : nightNow() > .6 ? 'Clear night' : 'Sunny'; return s + (CLD.w > .62 && !/storm/.test(s) ? ', windy' : '');
}
/* ---------- wet streets ---------- */
const puddleN = (x, y) => vnoise(x / 62, y / 44, 176) * .7 + vnoise(x / 19, y / 15, 177) * .3, PUD = .725; // where the ground dips a little
const inPuddle = (x, y) => CLD.pu > .15 && puddleN(x, y) > PUD + .1 * (1 - CLD.pu);
function wetBake(cx, cy) { // [the wet look with the puddles in it, just the puddles] for one piece of ground
  const M = lite ? 64 : 128, m = 256 / M, X0 = cx * 256, Y0 = cy * 256, hd = new Uint8Array(256), hit = (b, r) => b[0] < X0 + 256 + r && b[2] > X0 - r && b[1] < Y0 + 256 + r && b[3] > Y0 - r, C2 = mk(M, M), z = C2.getContext('2d'), at0 = t => t.setTransform(1 / m, 0, 0, 1 / m, -X0 / m, -Y0 / m), SH = 'rgba(8,12,24,.38)';
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const u = cx * 16 + i, v = cy * 16 + j; if (!inMap(u, v)) continue; const q = idx(u, v), gr = under[q] !== 255 ? under[q] : ground[q]; if (!bmap[q]) hd[j * 16 + i] = gr === G.WATER ? 3 : gr === G.ROAD || gr === G.WALK || gr === G.LOT || gr === G.CONC ? 2 : 1; }
  const E = edges.filter(e => !e.gone && !e.cut && hit(e.bb, 100)), J = nodes.filter(n => n.arms.length && hit([n.x, n.y, n.x, n.y], 270)), road = E.length + J.length ? mk(M, M) : null; if (road) { const t = road.getContext('2d'); at0(t); t.fillStyle = t.strokeStyle = '#000'; t.lineJoin = 'round'; t.lineWidth = WALKW * 2 - 3; for (const q of E) t.stroke(offPath(q, 0, ...trim(q))); for (const n of J) for (const p of nodePath(n, WALKW - 1.5)) t.fill(p); }
  at0(z); for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const h = hd[j * 16 + i]; if (h === 1 || h === 2) { z.fillStyle = h === 2 ? SH : 'rgba(8,12,24,.22)'; z.fillRect(X0 + i * 16, Y0 + j * 16, 16, 16); } } z.setTransform(1, 0, 0, 1, 0, 0);
  if (road) { z.globalCompositeOperation = 'destination-out'; z.drawImage(road, 0, 0); const w = mk(M, M), t = w.getContext('2d'); t.drawImage(road, 0, 0); t.globalCompositeOperation = 'source-in'; t.fillStyle = SH; t.fillRect(0, 0, M, M); z.globalCompositeOperation = 'source-over'; z.drawImage(w, 0, 0); } if (!road && !hd.includes(2)) return [C2, null];
  const B = mk(M, M), b = B.getContext('2d'), e = b.createImageData(M, M); let any = 0; for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const x = X0 + (i + .5) * m, y = Y0 + (j + .5) * m; if (!hd[(y - Y0 >> 4) * 16 + (x - X0 >> 4)]) continue; const big = vnoise(x / 62, y / 44, 176) * .7; if (big < PUD - .32) continue; const n = big + vnoise(x / 19, y / 15, 177) * .3 - PUD; if (n <= -.012) continue; any = 1; const p = (j * M + i) * 4, rim = clamp(1 - Math.abs(n - .02) * 55, 0, 1), dp = clamp(n * 9, 0, 1); e.data[p] = 96 - dp * 28 + rim * 26; e.data[p + 1] = 109 - dp * 26 + rim * 26; e.data[p + 2] = 125 - dp * 18 + rim * 24; e.data[p + 3] = S1(-.012, .03, n) * 172; }
  if (!any) return [C2, null]; b.putImageData(e, 0, 0); { const m0 = mk(M, M), t = m0.getContext('2d'); at0(t); t.fillStyle = '#000'; for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) if (hd[j * 16 + i] === 2) t.fillRect(X0 + i * 16 - .3, Y0 + j * 16 - .3, 16.6, 16.6); t.setTransform(1, 0, 0, 1, 0, 0); if (road) t.drawImage(road, 0, 0); b.globalCompositeOperation = 'destination-in'; b.drawImage(m0, 0, 0); } // only on streets, sidewalks and lots
  z.drawImage(B, 0, 0); return [C2, B];
}
function drawWet(x0, y0, x1, y1) {
  if (CLD.g < .03 && CLD.pu < .04 || WX.snow > .6) return; const t0 = performance.now(), M = g.getTransform(), X = i => Math.round(i * 256 * M.a + M.e), Y = j => Math.round(j * 256 * M.d + M.f), al = (1 - WX.snow * 1.6), wg = S1(.28, .42, CLD.g), p = CLD.pu * al * .95 * (1 - wg); g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  for (let j = Math.floor(y0 / 256); j <= Math.floor(y1 / 256); j++) for (let i = Math.floor(x0 / 256); i <= Math.floor(x1 / 256); i++) { const k = i + ',' + j; let q = CLD.ch.get(k); if (!q) { if (performance.now() - t0 > 5) continue; q = wetBake(i, j); CLD.ch.set(k, q); if (CLD.ch.size > 90) CLD.ch.delete(CLD.ch.keys().next().value); } const a = [X(i), Y(j), X(i + 1) - X(i), Y(j + 1) - Y(j)]; if (wg > .01) { g.globalAlpha = CLD.g * al * wg; g.drawImage(q[0], ...a); } if (p > .04 && q[1]) { g.globalAlpha = p; g.drawImage(q[1], ...a); } }
  g.restore(); g.globalAlpha = 1;
}
function puddleHit(c, dt) { // through a puddle, or just fast on a wet road
  const v = hyp(c.vx, c.vy), w = carWet(c); if (v < 90 || w < .2 || WX.snow > .4 || hyp(c.x - cam.x, c.y - cam.y) > 560) return; const ca = Math.cos(c.a), sa = Math.sin(c.a), back = Math.atan2(-c.vy, -c.vx);
  if (R() < dt * w * v * .09) { const s = R() < .5 ? -1 : 1; part(c.x - ca * c.L * .34 - sa * s * c.W * .4, c.y - sa * c.L * .34 + ca * s * c.W * .4, 1, { v: 30 + v * .12, a: back, arc: .7, c: '#aebfcb', r: 2.4, life: .42, grow: 12, k: 2 }); }
  const s = c.pdl ? -c.pdl : 1; c.pdl = s; const x = c.x + ca * c.L * .3 - sa * s * c.W * .4, y = c.y + sa * c.L * .3 + ca * s * c.W * .4; if (inPuddle(x, y) && !bAt(x, y) && surfOf(c) === 0) { for (let i = 0; i < 2; i++) part(x, y, 1, { v: 60 + v * .28, a: c.a + s * 1.35, arc: .9, c: i ? '#c4d3dd' : '#8fa5b4', r: 1.7, life: .34, k: i ? 2 : 0, grow: i ? 9 : 0 }); if (ME.car === c && time > CLD.spl) { CLD.spl = time + .34; snd.near('spray', x, y, .7, 1.2, .1); } }
}
/* ---------- in the wind ---------- */
function bitsTick(dt) { // leaves, and trash where nobody sweeps
  const B = CLD.bits; for (const b of B) { b.t += dt; const g1 = 1 + Math.sin(b.t * 3 + b.s) * .4; b.x += (windX() * 150 * b.m + Math.sin(b.t * 2.2 + b.s) * 12) * g1 * dt; b.y += (windY() * 150 * b.m + Math.cos(b.t * 1.7 + b.s) * 12) * g1 * dt; b.a += (2 + b.m * 4) * CLD.w * 2.4 * dt * (b.s > 3 ? 1 : -1); } CLD.bits = B.filter(b => b.t < b.l && Math.abs(b.x - cam.x) < 760 && Math.abs(b.y - cam.y) < 520);
  if (lite || CLD.w < .34 || indoor > .5 || deepAt(P) || B.length > 16 || R() > dt * CLD.w * 9) return; const x = cam.x + (R() - .75) * 700, y = cam.y + (R() - .6) * 460; if (bAt(x, y)) return; const poor = luxT(x / T, y / T) < .35 && R() < .45; B.push({ x, y, t: 0, l: 4 + R() * 4, a: R() * 6, s: R() * 6, m: .6 + R() * .8, k: poor ? 1 : 0, c: poor ? pick(['#cfc8b6', '#b9ad92', '#d8d3c6']) : pick(['#7c8a3c', '#a8742c', '#8c4a26', '#5f7a34']) });
}
function drawBits() { for (const b of CLD.bits) { const a = clamp(Math.min(b.t * 3, (b.l - b.t) * 2), 0, 1) * .9, h = 2 + Math.abs(Math.sin(b.t * 2.6 + b.s)) * 5; g.save(); g.globalAlpha = a * .28; g.fillStyle = '#000'; g.fillRect(b.x + h - 1.5, b.y + h * 1.2 - 1, 3, 2); g.globalAlpha = a; g.translate(b.x, b.y); g.rotate(b.a); g.scale(1, .45 + .55 * Math.abs(Math.cos(b.t * 4 + b.s))); g.fillStyle = b.c; if (b.k) { g.fillRect(-3.2, -2.4, 6.4, 4.8); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(-2.2, -1.2, 4, .6); g.fillRect(-2.2, .3, 3, .6); } else { g.beginPath(); g.ellipse(0, 0, 2.7, 1.5, 0, 0, TAU); g.fill(); } g.restore(); } g.globalAlpha = 1; }
function cloudShade(X, x0, y0, x1, y1) { // the shadows of the clouds, sliding over the ground
  const k = mood.sun * S1(.12, .4, CLD.c) * (1 - S1(.6, .85, CLD.c)); if (lite || k < .05) return; if (!CLD.cs) { const f = fogTex(), c = CLD.cs = mk(256, 256), q = c.getContext('2d'), d = f.getContext('2d').getImageData(0, 0, 256, 256); for (let i = 0; i < d.data.length; i += 4) { const a = d.data[i + 3] / 255; d.data[i] = 92; d.data[i + 1] = 106; d.data[i + 2] = 150; d.data[i + 3] = S1(.42, .72, a) * 255; } q.putImageData(d, 0, 0); }
  const S = 256 * 7, t = airT(), ox = (t * 34) % S, oy = (t * 12) % S; X.globalCompositeOperation = 'source-over'; X.globalAlpha = .5 * k; for (let y = Math.floor((y0 - oy) / S) * S + oy; y < y1; y += S) for (let x = Math.floor((x0 - ox) / S) * S + ox; x < x1; x += S) X.drawImage(CLD.cs, x, y, S, S); X.globalAlpha = 1;
}
const treeSway = (t, a) => { const w = CLD.w * (1 - WX.snow * .3), p = blink * (1.5 + (t.i || 0) % 5 * .13) + t.x * .011 + t.y * .007; return a ? (Math.sin(p) * .9 + .6) * w * 2.6 * Math.sin(CLD.dir) + Math.cos(p * 1.3) * w * .9 : (Math.sin(p) * .9 + .6) * w * 2.6 * Math.cos(CLD.dir) + Math.sin(p * 1.7) * w * .9; };
function rainMap(c, at, x0, y0, x1, y1) { // the rain on your map, where it is right now
  const S = 900; c.save(); c.globalCompositeOperation = 'source-atop'; for (let y = Math.floor(y0 / S) * S; y < y1; y += S) for (let x = Math.floor(x0 / S) * S; x < x1; x += S) { const X = x + S / 2, Y = y + S / 2, r = wxA('storm') > .5 ? 1 : rainAt(X, Y); if (r < .08) continue; const [a, b] = at(X, Y), [a2] = at(X + S, Y), R1 = Math.abs(a2 - a) * .95, q = c.createRadialGradient(a, b, 0, a, b, R1); q.addColorStop(0, `rgba(120,165,215,${.3 * r + .05})`); q.addColorStop(.6, `rgba(120,165,215,${.16 * r + .02})`); q.addColorStop(1, 'rgba(120,165,215,0)'); c.fillStyle = q; c.fillRect(a - R1, b - R1, R1 * 2, R1 * 2); } c.restore();
}
