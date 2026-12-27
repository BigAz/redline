// REDLINE - small banks. Every part of town past the first two has at least one, and the money's in a vault.
// The only thing that gets you in is a drill from the black market. It takes about 40 seconds, it's loud, and it jams.
'use strict';
const VD = [], VTIME = 40, VREST = 2400, vaultKids = b => objects.filter(o => o.b === b.id && 'XS'.includes(o.t)), vaultDoor = b => doors.find(d => d.b === b.id && d.kind === 'V'), vaultWorth = b => vaultKids(b).reduce((n, o) => n + (LOOT[o.t].val || 0) * LOOT[o.t].grabs * WORTH[b.tier - 1], 0);
const vaultDry = b => { const l = vaultKids(b); return l.length > 0 && l.every(o => o.got); };
function vaultAct(d) { // what the vault door says
  const b = buildings[d.b], v = VD.find(q => q.d === d), at = { x: d.x, y: d.y }, no = label => ({ k: 'no', ...at, label, hold: 0 }); if (v) return v.jam ? { k: 'xt', w: 'vfix', b, o: d, ...at, hold: 1.1, label: 'It jammed. Fix the drill' } : no('Drilling. ' + Math.min(99, Math.round(v.t / v.n * 100)) + '%');
  if (vaultDry(b)) return no('It’s empty. They’ll fill it again in a couple of days'); if (!hasIt('drill')) return no('A vault. You need a drill from the black market'); return { k: 'xt', w: 'vault', b, o: d, ...at, hold: 1.2, label: 'Put the drill on the vault' + leftOf1('drill') };
}
function vaultDo(a) {
  const d = a.o, b = a.b, v = VD.find(q => q.d === d); if (a.w === 'vfix') { if (v && v.jam) { xtSay('vj', d.id, 0); snd.play('up', d.x, d.y); } return; }
  if (v || !d.lock || !useIt('drill')) return; b_seen(b); doBad('steal', 20, 2.5); snd.play('go', d.x, d.y); xtSay('vd', d.id); hooks.toast('It takes about 40 seconds, and everybody in here can hear it. Watch the drill, it jams.'); hooks.others('put a drill on the vault at ' + b.name + '.');
}
function vaultGot(w, id, x, mine) { // everybody's game hears about it
  const d = doors[id], v = VD.find(q => q.d === d); if (w === 'vd') { if (!v) VD.push({ d, t: 0, n: VTIME, k: 0, j: VTIME * (.3 + R() * .15), js: 0, mine }); } else if (v && w === 'vj') { v.jam = x; if (x) { if (hyp(d.x - ME.x, d.y - ME.y) < 420) hooks.toast('The drill jammed.'); snd.play('fail', d.x, d.y); } }
  else if (v && w === 'vo') { v.end = 1; if (!NET.guest) { st.vt = { ...st.vt, [d.b]: Math.round(st.played + VREST) }; if (NET.live) save(); } }
}
function smallVaults(dt) {
  for (const v of VD) {
    const d = v.d; if (v.end) { v.end += dt; continue; } if (!d.lock) { v.end = 1; continue; } if (v.jam) { if (R() < dt * 3) PARTS(d.x, d.y, 1, { v: 14, c: '#77797a', r: 3, life: .9, grow: 8, k: 2 }); continue; }
    v.t += dt; if ((v.k -= dt) < 0) { v.k = .55; snd.near('drill', d.x, d.y, 1); PARTS(d.x, d.y, 3, { v: 100, c: '#ffd98a', r: 1.3, life: .35, k: 1 }); if (v.mine) { noise(d.x, d.y, 165); const b = buildings[d.b]; if (P === ME && hyp(P.x - d.x, P.y - d.y) < 200) doBad('steal', 20, 1.2); if (b.hot) b_hot(b); } }
    if (!v.mine) continue; if (v.t > v.j && v.js < 2) { v.js++; v.j = v.t + v.n * (.25 + R() * .15); xtSay('vj', d.id, 1); }
    if (v.t >= v.n) { d.lock = 0; d.sm = 0; NET.ev('do', d.id, 0, 0); xtSay('vo', d.id); snd.play('win'); snd.play('door', d.x, d.y); hooks.toast('The vault’s open.'); hooks.others('got the vault open.'); const b = buildings[d.b]; b_hot(b, 300); tripBox(b, 'The vault set the alarm off. Fill your bags and go.'); }
  }
  for (let i = VD.length; i--;) if (VD[i].end > 2) VD.splice(i, 1);
}
let vfT = 0; function vaultFill(dt) { // host: vaults stay empty for a while, and get filled again when nobody's around
  if ((vfT -= dt) > 0 || NET.guest) return; vfT = 6; for (const q of world.banks) { const b = q.b; if (!b) continue; const until = (st.vt || {})[b.id]; if (!until) continue; if (until > st.played) { if (until - st.played > VREST) st.vt[b.id] = st.played + VREST; continue; } if (nearD(q.x, q.y) < 1000) continue; delete st.vt[b.id]; resetB(b); }
}
function vaultEmpty(b) { if (!b.vault || NET.guest || !((st.vt || {})[b.id] > st.played)) return; for (const o of vaultKids(b)) { o.got = true; NET.obj(o); } } // after a reset, if it's too soon
const vaultsStart = () => { VD.length = 0; for (const q of world.banks) if (q.b) vaultEmpty(q.b); };
function drawVaults(on) { for (const v of VD) { const d = v.d; if (!on(d.x, d.y, 60)) continue; const s = vaultFront(d); g.save(); g.translate(s.x, s.y); g.rotate(s.r); pRot = s.r; drillRig({ go: 1, t: clamp(v.t / v.n, 0, 1), end: !!v.end, jam: !!v.jam, o: s }); g.restore(); pRot = 0; if (v.jam) ringAt(d.x + Math.sin(s.r) * -14, d.y + Math.cos(s.r) * 14, '#ff6a58', 20, 1); } }
const bankMarks = pt => { for (const q of world.banks) if (q.b) pt({ x: q.x, y: q.y, ic: 'vault' }, vaultDry(q.b) ? '#8a8578' : '#ffd24a', 'Small bank'); };
function bankTip() { if (st.tips.bank || ME.car || !quietNow()) return; const q = world.banks.find(q => q.b && hyp(q.x - ME.x, q.y - ME.y) < 170); if (!q) return; st.tips.bank = 1; hooks.tip('That’s a small bank. The money’s in the vault, and the only thing that gets you in is a vault drill from the black market. There’s about ' + usd(Math.round(vaultWorth(q.b) / 1000) * 1000) + ' in there, so bring a car with an empty trunk.'); }
