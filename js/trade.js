// REDLINE - everybody who buys or sells works inside a building, and you have to walk in and talk to them.
// Who stands behind each counter, what they say, and what you can do there. The buildings themselves are picked in map.js.
'use strict';
const KEEPERS = { // f: what their face looks like. The buyers have their own faces and lines in data.js
  pawn: { n: 'the pawn guy', id: 'pawn', shirt: '#7f2f2a', hair: '#4a3a2e', skin: '#d8a682', say: ['Whatcha got?', 'Let’s see it.', 'I don’t ask where it’s from.'] },
  black: { n: 'Sketch', shirt: '#2a2330', skin: '#c99773', hair: '#17181c', hood: true, f: { shades: 1 }, say: ['Close the door.', 'Anybody follow you?', 'You were never here.'] },
  realty: { n: 'Dana', shirt: '#3f6a5a', skin: '#8d5a3c', hair: '#1d1714', f: { hair: 'bun', smile: 1 }, say: ['I’ve got a place you’ll love.', 'Looking to move up?', 'Come in, come in!'] },
  press: { n: 'Penny', shirt: '#5a4a6a', skin: '#e0b48f', hair: '#a8412a', f: { hair: 'curly', glasses: 1 }, say: ['Got a story for me?', 'Is this on the record?'] },
  chop: { n: 'Grease', shirt: '#4a5a6a', skin: '#c99773', hair: '#3b2a1c', cap: '#7a4a2f', f: { hair: 'short', beard: 1 }, say: ['What’d you bring me?', 'Nice wheels. Whose are they?', 'Don’t scratch my floor.'] },
  tools: { n: 'Hank', shirt: '#b08434', skin: '#e0b48f', hair: '#8c8478', f: { hair: 'bald', tache: 1, old: 1 }, say: ['Fixing something, or breaking it?', 'Need a hand?'] },
  'guns:loud': { n: 'Dell', shirt: '#5a5f45', skin: '#d8a682', hair: '#6d5236', cap: '#3f4a2f', f: { hair: 'short', beard: 1, wide: 1.1 }, say: ['WHAT?', 'Speak up! Twenty years of this!'] },
  'guns:dock': { n: 'Sarge', shirt: '#4d6248', skin: '#8d5a3c', hair: '#8c8478', cap: '#2f3f2b', f: { hair: 'short', brow: 1, old: 1 }, say: ['State your business.', 'It’s all surplus. Mostly.'] },
  'guns:sonny': { n: 'Sonny', shirt: '#8a4a2c', skin: '#e0b48f', hair: '#c9a25a', f: { hair: 'side', smile: 1 }, say: ['Going hunting?', 'Good season for it.'] },
  'guns:uptown': { n: 'Adele', shirt: '#2f3f4f', skin: '#c99773', hair: '#6d2f1c', f: { hair: 'long', glasses: 1 }, say: ['Welcome to the quiet one.', 'By appointment. You’re lucky.'] },
  'guns:foundry': { n: 'Ingrid', shirt: '#54433f', skin: '#eac4a4', hair: '#c9a25a', f: { hair: 'bun', brow: 1 }, say: ['I made that one myself.', 'Careful. It’s still warm.'] },
  'guns:props': { n: 'Felix', shirt: '#a8763a', skin: '#8d5a3c', hair: '#1d1714', f: { hair: 'curly', smile: 1 }, say: ['They’re props! Wink.', 'It’s for a movie, right?'] },
  'guns:shield': { n: 'Ward', shirt: '#3f4f63', skin: '#c99773', hair: '#3b2a1c', f: { hair: 'short', shades: 1, brow: 1 }, say: ['Clearance? Never mind.', 'Government pricing.'] },
  'guns:last': { n: 'Old Pete', shirt: '#2c3440', skin: '#d8a682', hair: '#d8d3c6', f: { hair: 'side', beard: 1, old: 1 }, say: ['You came a long way.', 'Last stop.'] },
  'cars:used': { n: 'Lenny', shirt: '#d9b31e', skin: '#e0b48f', hair: '#3b2a1c', f: { hair: 'side', tache: 1, tie: 1, smile: 1 }, say: ['Runs like new! Mostly.', 'For you, my friend? A deal.'] },
  'cars:south': { n: 'Tasha', shirt: '#8a2a44', skin: '#8d5a3c', hair: '#1d1714', f: { hair: 'long', smile: 1 }, say: ['Need a ride?', 'They all start. I checked.'] },
  'cars:bigsky': { n: 'Wade', shirt: '#8a2f26', skin: '#d8a682', hair: '#c9a25a', cap: '#5a2018', f: { hair: 'short', beard: 1, wide: 1.1 }, say: ['Go big or walk home.', 'Bring your dirt inside, I don’t care.'] },
  'cars:apex': { n: 'Celeste', shirt: '#23272c', skin: '#e0b48f', hair: '#1d1714', f: { hair: 'bun', lip: '#a02a2a' }, say: ['Please don’t touch the paint.', 'You have good taste.'] },
  'cars:exotic': { n: 'Dominic', shirt: '#7a2f6a', skin: '#c99773', hair: '#15151a', f: { hair: 'side', shades: 1 }, say: ['Too fast? No such thing.', 'Look, don’t lean.'] },
  'cars:pier': { n: 'Kenji', shirt: '#2f6a8a', skin: '#e0b48f', hair: '#15151a', f: { hair: 'short', glasses: 1 }, say: ['Just came off the boat.', 'Only one like it in the city.'] },
  'cars:hangar': { n: 'Nova', shirt: '#7d8a92', skin: '#8d5a3c', hair: '#1d1714', f: { hair: 'curly', smile: 1 }, say: ['Almost as fast as a plane.', 'Mind the wings.'] },
  'cars:meridian': { n: 'Arthur', shirt: '#3d5566', skin: '#eac4a4', hair: '#d8d3c6', f: { hair: 'side', tie: 1, old: 1 }, say: ['Good evening.', 'May I offer you some water?'] },
};
const WEARN = [['Nina', '#7a2f5a', '#8d5a3c', '#1d1714', 'long'], ['Bruno', '#2f3a44', '#e0b48f', '#3b2a1c', 'side'], ['Coco', '#c8587a', '#c99773', '#6d2f1c', 'bun'], ['Theo', '#e8e4da', '#8d5a3c', '#15151a', 'short'], ['Ivy', '#3f6a4a', '#eac4a4', '#c9a25a', 'curly']], WEARSAY = ['That would look great on you.', 'Try it on!', 'New day, new you.'];
function keeperOf(b) { // whoever is behind the counter in this building
  if (!b || !b.shop || b.home) return null; if (b.kp) return b.kp; const [k, a] = b.shop.split(':'); let q = KEEPERS[k] || KEEPERS[k + ':' + b.store]; if (k === 'sell') { const B = BUYERS.find(q => q.id === a); q = { n: B.name, id: B.id, shirt: B.shirt, skin: B.skin, hair: B.hair, cap: B.cap, hood: B.hood, say: BUYSAY[a] }; }
  if (!q) { const w = WEARN[b.id % WEARN.length]; q = { n: w[0], shirt: w[1], skin: w[2], hair: w[3], f: { hair: w[4], smile: 1 }, say: WEARSAY }; } return b.kp = q;
}
const BUYSAY = { moth: ['Inside. Quick.', 'You didn’t come here.'], opal: ['Darling! Show me.', 'Something shiny?'], ray: ['Does it have a plug?', 'Talk to me!'], finch: ['Do wipe your feet.', 'Let me get my glasses.'], val: ['Feeling lucky?', 'Make it quick, handsome.'], purser: ['Permission to come aboard.', 'What’s in the bag?'], broker: ['Sit down. Let’s talk.', 'I had a feeling you’d come.'] };
const isKeeper = (b, s) => b.shop && !b.home && b.spot && b.spawns.filter(q => q.k === 'N').sort((p, q) => hyp(p.x - b.spot.x, p.y - b.spot.y) - hyp(q.x - b.spot.x, q.y - b.spot.y))[0] === s, keeperLook = b => { const q = keeperOf(b); return { keep: 1, name: cap1(q.n), shirt: q.shirt, skin: q.skin || SKIN[0], hair: q.hair || '#1d1714', cap: q.cap, hood: !!q.hood, umb: false }; };
const keeperIn = b => { let r = null, d = 90; for (const p of people) if (p.kind === 'clerk' && p.b === b.id && !p.dead && p.st !== 'up') { const D = hyp(p.x - b.spot.x, p.y - b.spot.y); if (D < d) { d = D; r = p; } } return r; };
let KTALK = null; // who you're talking to, for the menus
function greet(b) { const q = keeperOf(b), p = keeperIn(b); KTALK = q && { ...q, line: pick(q.say) }; if (p && q) { evSay(p, KTALK.line); } }
function openShop(k, b, at) { greet(b); hooks.shop(k, '', at); }
const cars4 = (r = 330) => cars.filter(c => !c.boom && !ALL.some(q => q.car === c) && !c.ai && hyp(c.x - P.x, c.y - P.y) < r), parkedMine = () => cars4().find(c => c.mine) || (cars.some(c => c.mine && !c.boom) ? null : null), hotCars = () => { const q = world.chop; return cars4(420).filter(c => !c.mine && !c.keep && hyp(c.x - q.x, c.y - q.y) < 190); }, carPay = c => Math.round((c.val || 60) * (1 - c.dent * .6) / 10) * 10;
function tradeAct(b) { // what E does at the counter
  const K = keeperOf(b), at = { x: b.spot.x, y: b.spot.y, hold: 0 }, k = b.shop.split(':')[0]; if (!K) return null; if (!keeperIn(b)) return { k: 'no', ...at, label: 'Nobody’s here right now' };
  if (k === 'sell' || k === 'pawn') { const B = buyerOf(k === 'pawn' ? 'pawn' : b.shop.slice(5)), a = sellAct(B); if (a.k !== 'shop') return { ...a, ...at }; const sum = offers(B); return { k: 'trade', b, ...at, go: 'sell:' + B.id, label: 'Talk to ' + K.n + (sum ? ' ($' + sum.toLocaleString('en-US') + ' for your loot)' : '') }; }
  return { k: 'trade', b, ...at, label: 'Talk to ' + K.n };
}
function tradeDo(a) {
  const b = a.b, k = b.shop.split(':')[0], K = keeperOf(b), mine = parkedMine(), up = mine ? { k: 'up', b: 'Upgrade the ' + CARS[mine.type].name, t: 'It’s parked outside. Parts and paint.' } : null; if (hunted()) { hooks.toast(cap1(K.n) + ' won’t talk to you with the cops outside. Lose them first.'); return; }
  if (a.go) { openShop(a.go, b); return; } if (k === 'black') { openShop('black', b); return; } if (k === 'press') { greet(b); pressTalk(KTALK); return; } if (k === 'realty') { delete sel.realty; openShop('realty', b); return; }
  if (k === 'cars') { greet(b); const look = storeOf(b.store).look; if (!up) { hooks.shop(look, '', b.store); if (!st.tips.lotup) { st.tips.lotup = 1; hooks.tip('Park your own car right outside a car lot or the chop shop, and they can upgrade it.'); } return; }
    ask(K.n, KTALK.line, [{ k: 'buy', b: 'Buy a car', t: 'See what’s on the lot.' }, up, { k: 'no', b: 'Never mind', t: 'Just looking.' }], q => { setMode('play'); if (q === 'buy') hooks.shop(look, '', b.store); else if (q === 'up') hooks.shop('tune'); }); return; }
  if (k === 'chop') { greet(b); const l = hotCars().slice(0, 4), L = l.map(c => ({ k: 'c' + c.nid, b: 'Sell the ' + CARS[c.type].name + ', $' + carPay(c).toLocaleString('en-US'), t: trunkOf(c).length ? 'Take your bags out of the trunk first.' : c.dent > .5 ? 'It’s pretty banged up, so it’s worth less.' : 'He’ll have it in pieces by tonight.', off: !!trunkOf(c).length })); if (up) L.push(up);
    if (!L.length) { hooks.toast(K.n + ': “Bring me a car. Park it on the yellow box outside.”'); return; }
    ask(K.n, KTALK.line, [...L, { k: 'no', b: 'Never mind', t: 'Maybe later.' }], q => { setMode('play'); if (q === 'up') hooks.shop('tune'); else if (q && q[0] === 'c') chopSell(+q.slice(1)); }); return; }
  openShop(k, b, b.store);
}
function chopSell(nid) { const c = cars.find(c => c.nid === nid); if (!c || trunkOf(c).length || ALL.some(q => q.car === c)) return; const v = carPay(c); unmake(q => q === c); if (c.spot) c.spot.used = 0; st.cash += v; hooks.toast('+$' + v.toLocaleString('en-US') + ' for the car'); snd.play('cash'); hooks.changed(); save(); }
const pawnNear = () => buildings.filter(b => b && b.shop === 'pawn' && isOpenAt((b.x + b.w / 2) * T, (b.y + b.h / 2) * T)).map(b => (b.fr && b.frN === layN ? b.fr : (b.frN = layN, b.fr = frontDoor(b)))).sort((a, b) => hyp(a.x - P.x, a.y - P.y) - hyp(b.x - P.x, b.y - P.y))[0], openNear = l => l.filter(q => q.b && isOpenAt(q.x, q.y)).sort((a, b) => hyp(a.x - P.x, a.y - P.y) - hyp(b.x - P.x, b.y - P.y))[0];
const homeReady = () => { const h = nextHome(); return !!h && st.stash.cash >= h.price; }, realtorMark = () => { const q = openNear(world.realty); return q ? { x: q.x, y: q.y, c: '#7fd0a8', l: 'Realtor', ic: 'home' } : null; };
PLACE.realty = () => ({ t: 'Keystone Realty', note: 'The money comes out of the safe at your place.', cls: 'at-home', bg: surface('panel'), money: st.stash.cash, html: HOMETAB.home(st.hm, 1) });
