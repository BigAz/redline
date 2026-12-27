// REDLINE - headphones. Clothes stores sell them. With a pair on, the radio plays wherever you walk: the same stations as in
// the car, picking up right where the song is when you get out. Tap X to put them on or change the station, hold X to take them off.
// In a car the car's radio is on, so everybody in it hears the same thing. What's in your headphones is only for you.
'use strict';
const phonesOn = () => !!(st.fit && st.fit.ears && st.fit.eon), earsIn = () => !!ME.car || phonesOn(); // earsIn: there's a radio near your ears
const EARP = { h: 0, dn: 0, v: 0, tip: 0 }, phonesPlay = () => phonesOn() && !ME.car && !ME.dead && !TL.hissing && !deepAt(ME) && (onTalk() ? radioOn > 0 : TUNER.v > .02); // is there something to hear right now?
const phoneNo = () => live() ? 'Not during a job. Keep your ears open.' : '';
function phonesFlip(on = !st.fit.eon) { // on your head, or around your neck
  const f = st.fit; if (!f.ears || ME.dead || ME.cuff > 0) return; if (on && phoneNo()) { hooks.toast(phoneNo()); return; } f.eon = on ? 1 : 0; dressUp(); snd.play('click');
  if (on) { if (!ME.car) { snd.play('static'); TUNER.show = 3.4; if (onTalk()) radioT = Math.min(radioT, 1.6); drawTuner(); } if (!st.tips.phones) { st.tips.phones = 1; hooks.tip('Tap X for the next station. Hold X to take them off.'); } }
  else { TUNER.show = 0; if (radioOn > 0 && !ME.car) { radioOff(); snd.hush(); snd.talk = 0; } } hooks.changed(); save();
}
function phonesTap() { // X, on foot
  const f = st.fit; if (!f.ears) { hooks.toast(Object.keys(f.own).some(id => kindOfW(id) === 'ears') ? 'You left your headphones at home. They’re in your closet.' : 'You don’t have headphones. Clothes stores sell them.'); return; } if (phoneNo()) { hooks.toast(phoneNo()); return; } if (!f.eon) phonesFlip(1); else phonesNext();
}
function phonesNext() { tuneBy(1); if (onTalk() && !ME.car) radioT = Math.min(radioT, 2.5); } // Lou doesn't keep you waiting
addEventListener('keydown', e => { if (!e.repeat && (e.key === 'x' || e.key === 'X') && mode === 'play' && !ME.car && !ME.dead && !mini && !WATCH && !(e.target && e.target.tagName === 'INPUT')) EARP.dn = 1; }); // so a very quick tap still counts
function phonesTick(dt) {
  if (titleish()) return; EARP.v += ((phonesPlay() ? 1 : 0) - EARP.v) * Math.min(1, dt * 3); snd.ears = EARP.v;
  if (!st.tips.ears && !st.fit.ears && st.played > 200 && mode === 'play' && heat <= 0 && !live() && !ME.car && quietNow()) { st.tips.ears = 1; hooks.tip('Clothes stores sell headphones now. With a pair on you can listen to the radio while you walk around.'); }
  if (mode !== 'play' || ME.dead || ME.car || mini || WATCH) { EARP.h = EARP.dn = 0; return; } if (!EARP.dn) { EARP.h = 0; return; } if (keys.x) { if (EARP.h < 0) return; EARP.h += dt; if (EARP.h > .45) { EARP.h = -1; if (phonesOn()) phonesFlip(0); } return; } if (EARP.h >= 0) phonesTap(); EARP.h = EARP.dn = 0;
}
/* your head moves to the music, and a few notes float up when you stand around */
const bopOf = p => !p.fit || !p.fit.eo || p.car || p.dead || p === ME && !phonesPlay() ? 0 : Math.max(0, Math.sin(blink * 6.6 + (p.pid || 0) * 2)) ** 2 * .9;
function drawNotes() {
  for (const p of ALL) { if (!p.fit || !p.fit.eo || p.car || p.dead || p.snk || !p.an || p.an.mv > .3 || p === ME && !phonesPlay() || p !== ME && deepAt(p)) continue;
    for (let i = 0; i < 2; i++) { const u = (blink * .38 + i * .5 + (p.pid || 0) * .23) % 1, n = Math.floor(blink * .38 + i * .5 + (p.pid || 0) * .23), s = h2(n, i + 3) < .5 ? -1 : 1, x = p.x + s * (6 + u * 5) + Math.sin(u * 7 + i) * 1.6, y = p.y - 7 - u * 17, a = Math.min(1, u * 5) * (1 - u) * .9; g.save(); g.translate(x, y); g.rotate(s * .16); g.scale(.92, .92); for (const [o, c] of [[.6, `rgba(10,10,14,${a * .5})`], [0, `rgba(255,232,170,${a})`]]) { g.strokeStyle = g.fillStyle = c; g.lineWidth = 1.1; g.translate(o || -.6, o || -.6); g.lineCap = g.lineJoin = 'round'; g.beginPath(); if (n % 2) { g.moveTo(-1.6, 2.4); g.lineTo(-1.6, -3); g.lineTo(2.8, -4); g.lineTo(2.8, 1.4); } else { g.moveTo(1, 2.4); g.lineTo(1, -3.6); g.quadraticCurveTo(1.4, -1.9, 3.4, -1.4); } g.stroke(); for (const [u0, v0] of n % 2 ? [[-2.7, 2.5], [1.7, 1.5]] : [[-.1, 2.5]]) { g.beginPath(); g.ellipse(u0, v0, 1.3, .95, -.35, 0, TAU); g.fill(); } } g.restore(); } }
}
LOOK.ICON.ears = 'M3 14v-2a9 9 0 0 1 18 0v2q1 .6 1 2v2q0 1.800-1.600 2.300Q19.800 22 18 22h-1q-1 0-1-1v-7q0-1 1-1h1.600v-1a6.600 6.600 0 0 0-13.200 0v1H7q1 0 1 1v7q0 1-1 1H6q-1.800 0-2.400-1.700Q2 19.800 2 18v-2q0-1.400 1-2z';
