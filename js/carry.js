// REDLINE - your crew carries bags too. On a job, walk up to one of them and hand over a bag, or throw it to them. Two bags each.
// It counts as part of the take right away, and it's gone with everything else if the job fails. y0 to y3 in the run: what each of you handed over. cg<who>p<you>: how many bags they got from you.
'use strict';
const CREWBAGS = 2, crewIx = p => { if (p.cix === undefined || p.cixN !== st.crew.length) { p.cixN = st.crew.length; p.cix = crewTeam().findIndex(o => o.name === p.name); } return p.cix; };
const crewGiven = () => live() ? [0, 1, 2, 3].reduce((n, i) => n + (jobRun()['y' + i] || 0), 0) : 0, crewHas = p => { if (!live() || p.kind !== 'ally') return 0; const k = crewIx(p); return k < 0 ? 0 : [0, 1, 2, 3].reduce((n, i) => n + (jobRun()['cg' + k + 'p' + i] || 0), 0); };
const crewRoom = p => p.kind === 'ally' && !p.dead && !p.gone && crewIx(p) >= 0 && crewHas(p) < CREWBAGS, crewBagN = () => live() ? Object.entries(jobRun()).reduce((n, [k, v]) => n + (/^cg\d+p\d$/.test(k) ? v : 0), 0) : 0;
function crewAct() { // walk up to somebody with your hands full
  if (P !== ME || P.car || !live() || !hot(st.bags)) return null; const l = people.filter(p => p.kind === 'ally' && !p.dead && hyp(p.x - P.x, p.y - P.y) < 34 && los(P.x, P.y, p.x, p.y)).sort((a, b) => hyp(a.x - P.x, a.y - P.y) - hyp(b.x - P.x, b.y - P.y)), p = l.find(crewRoom); if (p) return { k: 'crew', o: p, x: p.x, y: p.y, hold: .3, label: 'Give ' + p.name + ' a bag' };
  return l[0] ? { k: 'no', x: l[0].x, y: l[0].y, hold: 0, label: l[0].name + '’s hands are full' } : null;
}
function crewTake(p, bag, from) { // bag = one that's in the air, or nothing when you hand it over
  const b = bag || st.bags.slice().reverse().find(b => hot([b]) > 0); if (!b || !crewRoom(p)) return false; const v = Math.round(hot([b])), mine = b.items.filter(i => !i.h), me = ME.pid || 0, k = 'cg' + crewIx(p) + 'p' + me, r = jobRun(); if (!v) return false;
  if (!bag) { if (mine.length) b.items = mine; else st.bags.splice(st.bags.indexOf(b), 1); } setRun({ ['y' + me]: (r['y' + me] || 0) + v, [k]: (r[k] || 0) + 1 }); if (!bag) { FLY.push({ to: p, x: P.x, y: P.y, t: 0, l: .26 }); P.swing = .7; }
  snd.play('grab', p.x, p.y); evSay(p, pick(['Got it.', 'I’ve got it.', 'Heavy. I like it.', 'Mine now. Kidding.']), '#9fe08a'); hooks.toast(p.name + ' has ' + (crewHas(p) > 1 ? 'two bags' : 'the bag') + ', ' + usd(v) + '.'); hooks.others('gave ' + p.name + ' a bag, ' + usd(v) + '.'); hooks.changed(); save(); return true;
}
function crewCatch(k, q, done) { // it's flying past one of them, or it landed next to them
  if (!live() || !hot([k.bag])) return false; const p = people.find(p => crewRoom(p) && hyp(p.x - q.x, p.y - q.y) < (done ? 34 : 16)); if (!p || !crewTake(p, k.bag)) return false; k.t = -1; NET.ev('px', k.id); return true;
}
function crewPack(c, p) { // on their back, and the second one in the other hand
  const n = crewHas(p); if (!n) return; const B = (x, y, r, f, col) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(f, f); c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, -4, -8.5, 9, 19, 3); c.fill(); c.fillStyle = col; rr(c, -5, -9.5, 9, 19, 3.4); c.fill(); c.strokeStyle = 'rgba(230,220,190,.45)'; c.lineWidth = .9; c.beginPath(); c.moveTo(-.6, -7.5); c.lineTo(-.6, 7.5); c.stroke(); c.restore(); };
  B(-6.4, 0, 0, 1.02, '#3b4034'); if (n > 1) B(1.5, 12, 1.35, .82, '#4a4436'); c.strokeStyle = '#23261f'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-4, -5); c.lineTo(3, -4); c.moveTo(-4, 5); c.lineTo(3, 4); c.stroke();
}
function carryTip() { if (st.tips.crewb || !live() || !st.bags.length || !people.some(p => crewRoom(p) && hyp(p.x - P.x, p.y - P.y) < 260)) return; st.tips.crewb = 1; hooks.tip('Your crew can carry bags too, two each. Walk up to one of them and hold E, or throw it to them.'); }
