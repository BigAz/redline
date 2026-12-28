// REDLINE - the other floors. What's behind the doors on a big night: basements, vaults, a train, a yacht, a plane.
// Every floor is laid out by hand, a few words at a time, and they sit below the map where nobody can walk to them.
//   c x y w h         carve a room out of the rock        w x y w h      a wall          room x y w h   four walls
//   put x y text      letters from left to right          down x y text  letters from top to bottom     ~ = leave it alone
//   d kind x y w h turn colour letter    a piece of furniture from interior.js. turn: 0 faces down, 1 left, 2 up, 3 right
//                     the letter is what it counts as when you case the place (k = slot machine, c = counter, t = table, s = shelf ...)
//   l x y size how-strong colour         a light
// The letters are the ones from plans.js. Numbers and the letters a e f i n r u w x y are just marks: places the jobs use.
//   e = where police and guards come in     u = the chute, where you can send bags down     1 = where you arrive
'use strict';
const FURNI = {}; // floor: { l: the furniture, at: the tiles it stands on, g: the lights }
function plot(w, h, cmds, D) {
  const g0 = Array.from({ length: h }, () => Array.from({ length: w }, () => '#')), set = (x, y, c) => { if (c !== '~' && g0[y] && x >= 0 && x < w) g0[y][x] = c; }, fill = (x, y, W, H, c) => { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) set(x + i, y + j, c); };
  for (const l of cmds.trim().split(/[;\n]+/)) { const [k, ...a] = l.trim().split(/ +/); if (!k) continue; const n = a.map(Number);
    if (k === 'c') fill(...n.slice(0, 4), '.'); else if (k === 'w') fill(...n.slice(0, 4), '#'); else if (k === 'put') [...a[2]].forEach((c, i) => set(n[0] + i, n[1], c)); else if (k === 'down') [...a[2]].forEach((c, i) => set(n[0], n[1] + i, c));
    else if (k === 'l') D.g.push([n[0], n[1], n[2] || 110, n[3] || .6, a[4]]);
    else if (k === 'd') { const q = { k: a[0], x: n[1], y: n[2], w: n[3], h: n[4], r: n[5] || 0, c: n[6] || 0 }; D.l.push(q); if (!INSIDE.K[q.k]) console.error('no picture for ' + q.k); if (INSIDE.FL.has(q.k) || INSIDE.LOOSE.has(q.k)) continue; fill(q.x, q.y, q.w, q.h, a[7] || '%'); for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) D.at.add((q.y + j) * w + q.x + i); } }
  return g0.map(r => r.join(''));
}
const FLOORS_X = {};
// [size, floor, what's in it, options]. soft: you're dressed for it, so nobody minds you until you run or pull a gun. lx = how nice it is, 0 to 1
const LEVELS = {
  lau1: ['laundry', 44, 22, 'CONC', `c 1 1 7 6;c 3 7 2 4;c 9 1 15 9;c 1 11 24 2;c 25 11 2 4;c 27 12 15 3;c 28 1 14 10;c 1 15 11 6;c 14 15 12 6;c 28 17 14 4
    down 8 3 DD;put 14 10 DD;c 6 13 2 1;put 6 14 DD;c 18 13 2 1;put 18 14 DD;put 33 11 VV;c 30 15 2 1;put 30 16 DD
    put 3 2 1;d mop 7 1 1 1;d shelf 1 6 2 1 2 3;d ctn 6 6 2 1;d stain 2 4 3 2;d pipe 4 1 3 1 0 1
    d tiles 9 1 15 9 0 1;d count 10 1 6 1;d table 12 4 6 2 0 2;d cart 20 2 2 1;d cart 22 4 1 2 1;d boiler 22 8 2 2;d pipe 17 1 7 1 0 0;d pipe 23 5 1 3 1 0;d shelf 9 9 4 1 2 2;d ctn 18 8 2 2;d drain 16 6 2 1;d puddle 19 6 3 2
    d puddle 9 11 4 2;d stain 20 11 4 2;d pipe 1 11 4 1 0 2;d drum 1 12 1 1 0 0;d pipe 27 12 6 1 0 1;d gas 27 14 2 1 2
    d planks 1 15 11 6 0 2;d rug 2 16 7 4 0 0;d boss 4 17 3 1 0 2;d sofa 1 17 1 3 3 3;d plant 1 15 1 1;put 10 15 f;put 11 20 j;d cab 8 20 2 1 2 1;d tv 1 20 1 1 2
    d bunk 14 15 1 2 0 0;d bunk 16 15 1 2 0 1;d round 20 18 2 2 0 0;d locker 21 15 3 1 0 0;put 25 15 A;d sofa 14 20 3 1 2 0;d shelf 23 20 3 1 2 2;d stain 17 17 3 2
    d steel 28 1 14 10 0 0;d medal 33 5 4 4 0 3;d zwall 29 1 3 1;d zwall 34 1 3 1;put 28 1 S;put 32 1 S;d count 37 1 3 1;put 41 1 u;put 30 4 MM;put 30 5 MM;put 38 6 MM;put 38 7 MM;d mesh 28 8 4 1;d zwall 28 3 1 5 3;d scale 41 5 1 1 1;d trolley 39 9 2 1;d strip 32 10 4 1
    put 37 12 a;d server 40 12 2 1;d arrow 36 13 3 1;put 41 14 2
    d shelf 33 20 5 1 2 2;put 33 17 mm;put 38 17 m;put 28 20 m;put 41 17 m;put 40 20 m;d drum 28 18 1 2 0 0;d ctn 34 18 2 1;d pal 39 18 2 1 0 2
    put 16 7 G;put 22 12 G;put 38 13 G;put 36 19 G;put 18 18 G;put 8 19 G;put 2 12 e;put 27 13 e
    l 4 4 100 .6;l 15 5 150 .7 white;l 5 18 120 .8;l 19 18 110 .7;l 34 5 190 .9 white;l 35 13 90 .5 red;l 36 19 110 .5;l 12 12 100 .5`],
  /* the flower shop next door to the jewelry store */
  jew1: ['jewel', 40, 24, 'WOOD', ''], // a real place in the city now, see florist in plans.js. It keeps its number here so old saves still fit
  mus1: ['museum', 50, 26, 'CONC', `c 1 1 12 11;c 5 12 4 1;c 14 1 14 9;c 30 1 19 7;c 1 13 30 12;c 33 10 16 15;w 1 19 10 1;w 10 19 1 6
    down 13 4 DD;c 28 4 1 2;down 29 4 DD;c 40 8 2 1;put 40 9 DD;c 31 15 2 4;c 20 10 2 2;put 20 12 DD;put 6 19 LL
    put 2 9 1;put 8 1 mm;put 9 2 m;put 12 1 m;d pal 1 1 2 2 0 0;d trolley 4 4 2 1;d ctn 11 9 2 2;d hazard 1 7 4 4;d lines 5 1 3 3;d stain 6 6 3 3
    d work 15 1 6 1;d easel 23 1 1 1;d easel 25 2 1 1;d planks 14 1 14 9 0 1;d sarco 17 4 2 3;d work 22 5 3 1 0 0 t;d chair 23 6 1 1 2 3;d shelf 14 9 5 1 2 2;d col 27 8 1 1 0 1;d col 26 9 1 1 0 1;put 27 1 a;d gas 24 9 2 1 2
    d rug 33 3 11 3 0 5;put 32 1 P;put 35 1 P;put 38 1 P;d easel 42 1 1 1;d wallset 34 6 5 1 2 2;d bench 36 4 3 1 0 1;d cab 30 1 1 1;d cab 44 7 4 1 2;put 47 1 a
    d shelf 3 14 7 1 0 0;d shelf 3 16 5 1 2 0;d shelf 12 14 5 1 0 4;d shelf 11 16 3 1 2 0;d globe 18 14 2 2;put 23 14 mm;put 24 15 m;d pal 27 13 2 2 0 0;put 29 15 m;d uld 13 19 4 3 0 2;d net 19 19 2 2;put 21 21 m;put 18 22 mm;d fork 24 19 3 2 2;d knight 12 24 1 1;d knight 14 24 1 1;d knight 16 24 1 1;d ctn 26 23 3 2;put 24 24 mm;put 30 23 a;d arrow 26 17 4 1;d lines 22 17 8 6;d stain 16 17 4 2
    d steel 1 20 9 5 0 0;put 1 20 S;put 4 24 S;put 1 23 XX;put 1 24 XX;put 8 24 S;d zwall 5 24 3 1 2
    d hazard 41 19 8 6;put 46 23 2;put 47 11 u;put 35 12 m;put 34 13 mm;d uld 34 20 3 2 0 0;d pal 38 21 2 2 0 0;d drum 33 23 2 2 0 3;put 43 13 mm;put 44 14 m;d trolley 38 15 2 1;d dino 36 16 6 3;d stain 42 17 4 3;d panel 45 10 1 1
    put 10 8 G;put 25 8 G;put 28 20 G;put 42 5 G;put 42 11 G;put 14 18 G;put 47 16 e;put 1 14 e
    l 6 5 130 .7;l 20 4 150 .8 warm;l 38 4 140 .7 white;l 8 15 140 .5;l 22 18 170 .6 white;l 4 22 100 .7;l 40 17 180 .7`],
  mus2: ['museum', 58, 26, 'MARBLE', `c 1 1 8 11;c 9 4 2 4;c 11 1 26 11;c 37 5 3 3;c 40 1 17 10;c 3 12 3 2;c 1 14 26 11;c 20 12 4 2;c 27 18 1 2;c 29 18 1 2;c 30 14 27 11;c 48 11 2 1;c 48 13 2 1;put 48 12 LL;down 28 18 LL
    w 30 14 2 1;w 30 15 1 1;w 55 14 2 1;w 56 15 1 1;w 30 24 2 1;w 30 23 1 1;w 8 17 1 5;w 16 14 1 5;w 16 22 1 3
    put 2 9 1;d marb 1 1 8 11 0 0;d bench 6 2 1 4 1 1;put 3 1 P;put 5 1 P;d col 8 1 1 1 0 1;d col 8 11 1 1 0 1
    d marb 11 1 26 11 0 1;d dino 15 4 17 5;d rope 14 10 18 1;d rope 14 2 9 1;d rope 25 2 7 1;put 12 1 C;put 35 1 C;put 12 11 C;put 34 11 C;put 28 11 C;put 17 11 C;d bench 13 5 1 3 3 1;d bench 34 5 1 3 1 1;put 20 1 P;put 26 1 P;put 32 1 P;put 23 1 a;d col 11 4 1 1 0 1;d col 11 8 1 1 0 1;d col 36 4 1 1 0 1;d col 36 8 1 1 0 1
    d wood 40 1 17 10 0 3;d rug 45 3 7 6 0 4;d sarco 45 3 2 3;d sarco 50 3 2 3;put 48 4 C;d col 42 2 1 1 0 2;d col 42 8 1 1 0 2;d col 54 8 1 1 0 2;d col 54 2 1 1 0 2;put 44 1 C;put 52 1 C;put 46 8 C;put 51 8 C;d cactus 40 1 1 1;d cactus 40 10 1 1;put 56 6 a;put 56 1 u
    d planks 1 14 26 11 0 1;put 3 14 zzz;put 9 17 zzzzzzz;put 17 21 zzzzzzzzzz;put 1 19 zzzzzzz;put 7 18 P;put 7 20 P;put 9 21 P;put 15 15 P;put 17 16 P;put 15 23 P;put 17 24 P;d bench 11 23 3 1 2 1;d bench 20 16 4 1 0 1;put 24 14 P;put 1 24 P;put 5 24 P;put 21 24 C;put 25 23 C;d knight 26 14 1 1;d knight 1 14 1 1 0;d rug 18 18 7 2 0 0
    d marb 30 14 27 11 0 2;d medal 38 16 7 7 0 2;put 41 20 f;d rope 37 15 9 1;d rope 37 24 4 1 0 1;d rope 42 24 4 1 0 1;d col 35 16 1 1 0 2;d col 47 16 1 1 0 2;d col 35 22 1 1 0 2;d col 47 22 1 1 0 2;put 32 21 X;put 50 15 C;put 33 15 C;d mat 52 20 4 3 0 1;put 54 23 2;d globe 53 15 2 2;d plant 49 24 1 1 0 1;d plant 56 19 1 1 0 1;d arrow 49 22 3 1
    put 6 7 G;put 32 9 G;put 53 7 G;put 20 22 G;put 12 19 G;put 44 14 g;put 50 18 G;put 33 18 G;put 55 17 e;put 2 16 e
    l 5 5 110 .6 white;l 24 6 210 .9 white;l 48 5 170 .9;l 12 20 130 .5 white;l 21 17 110 .6 warm;l 41 19 190 .95;l 53 21 110 .5 white`, { lx: .75 }],
  ban1: ['bank', 52, 26, 'BLUE', `c 1 1 10 7;c 11 3 1 4;c 12 1 22 16;c 36 1 15 8;c 36 11 15 14;c 1 10 9 6;c 10 12 1 2;down 11 12 DD;c 1 18 13 7;put 12 17 DD;c 16 19 8 6;c 19 17 2 1;put 19 18 DD;c 26 19 8 6;c 29 17 2 1;put 29 18 DD
    c 34 4 1 2;down 35 4 DD;down 35 1 WW;down 35 7 WW;c 34 13 1 2;down 35 13 LL
    put 2 2 1;d rug 4 3 6 3 0 1;d sofa 5 1 3 1 0 2;d sofa 9 3 1 3 1 2;d plant 9 1 1 1 0 1;d plant 1 7 1 1 0 1;d arrow 8 6 3 1
    d desk 13 2 3 1 0 1;d desk 13 5 3 1 2 1;d desk 17 2 3 1 0 1;put 17 5 dl;d wallset 13 4 7 1 2 4;d desk 23 4 1 3 3 0;put 25 4 l;put 25 5 d;d desk 28 1 3 1 0 1;d cab 32 1 2 1;d plant 21 1 1 1 0 1
    d desk 24 11 3 1 0 0;d desk 24 14 3 1 2 0;d desk 28 10 3 1 0 0;put 28 13 dl;d wallset 24 13 7 1 2 4;d conf 14 9 6 2 0 1;d coffee 14 15 2 1 2;d cab 16 15 3 1 2;d plant 22 9 1 1 0 1;d plant 33 16 1 1 0 1;d cooler 33 8 1 1;d rug 12 8 9 5 0 5
    d carpet 36 1 15 8 0 1;d conf 39 3 8 3 0 0;d tv 38 1 9 1;d plant 50 1 1 1 0 1;d plant 50 8 1 1 0 1;d serve 37 8 1 1 2;d coffee 38 8 2 1 2
    d wood 36 11 15 14 0 2;d rug 39 14 9 6 0 0;d boss 41 16 4 1 0 2;d sofa 40 20 3 1 2 5;d sofa 45 20 3 1 2 5;d books 41 11 6 1;d books 47 11 3 1;put 50 24 S;put 49 24 j;d globe 48 12 2 2;d plant 36 24 1 1 0 1;put 37 11 a;d aqua 38 24 6 1 2;d plant 36 16 1 1 0 1
    d tiles 1 10 9 6 0 1;d kitch 1 10 5 1;d fridge 6 10 1 1;d coffee 7 10 2 1;d round 3 13 2 2 0 0;d round 7 13 2 2 0 0
    d cab 1 24 9 1 2 0;d cab 1 20 5 1 0 0;d cab 1 21 5 1 2 0;put 3 18 a;d cab 13 20 1 4 1 0;put 10 24 S;put 12 24 S;put 11 24 j;d table 8 21 2 1 0 3
    d tiles 16 19 8 6 0 0;d stalls 16 23 5 2 2;d sink 21 19 3 1;d plant 16 19 1 1 0 1
    d grate 26 19 8 6;d server 26 21 3 1;d server 30 21 3 1;d server 26 24 5 1 2;put 32 19 a;d panel 26 19 2 1;put 33 24 S
    put 31 6 G;put 7 19 G;put 38 18 G;put 31 14 G;put 21 7 G;put 44 13 g;put 47 7 e;put 1 5 e
    l 5 4 110 .7;l 18 4 140 .7 white;l 28 12 150 .7 white;l 43 4 150 .9 warm;l 43 17 170 .9;l 5 13 100 .8 white;l 6 21 120 .6 white;l 19 21 90 .7 white;l 30 22 110 .8 blue`, { lx: .7 }],
  ban2: ['bank', 56, 28, 'STEEL', `c 1 1 10 8;c 4 9 2 1;put 4 10 DD;c 1 11 11 8;c 12 15 1 2;down 13 15 DD;c 14 15 28 4;c 15 1 26 12;put 26 14 VVV;c 26 13 3 1;w 15 1 3 1;w 15 2 2 1;w 15 3 1 1;w 38 1 3 1;w 39 2 2 1;w 40 3 1 1;w 15 12 2 1;w 39 12 2 1;w 15 11 1 1;w 40 11 1 1
    c 42 15 1 2;down 43 15 DD;c 44 1 11 18;c 1 21 30 6;c 18 19 2 1;put 18 20 DD;c 33 21 22 6;c 37 19 2 1;put 37 20 LL
    put 2 2 1;d monitors 5 1 5 1;d desk 6 5 3 1 0 4;d locker 1 8 3 1 2 3;d hazard 1 4 4 3;d mesh 7 8 4 1;d plant 10 1 1 1 0 0
    d tiles 1 11 11 8 0 3;d count 1 13 1 5 3;d count 7 11 4 1;d table 4 14 4 2 0 2;put 1 11 m;put 1 18 m;put 9 17 mm;put 10 18 mm;d trolley 8 13 2 1;d ctn 3 18 2 1;d scale 11 13 1 1 1
    d marb 14 15 28 4 0 2;d rug 25 15 5 4 0 0;d col 17 15 1 1 0 2;d col 22 15 1 1 0 2;d col 32 15 1 1 0 2;d col 38 15 1 1 0 2;d col 17 18 1 1 0 2;d col 22 18 1 1 0 2;d col 32 18 1 1 0 2;d rope 19 16 3 1;d rope 33 16 5 1;put 27 16 f
    d steel 15 1 26 12 0 2;d medal 24 5 7 7 0 1;put 26 1 XXX;put 26 2 XXX;put 18 3 XX;put 18 4 XX;put 36 3 XX;put 36 4 XX;put 18 9 XX;put 18 10 XX;put 36 9 XX;put 36 10 XX;put 22 3 MM;put 32 3 MM;put 21 7 MM;put 33 7 MM;put 22 11 MM;put 32 11 MM;put 15 6 Z;put 15 7 Z;put 15 8 Z;put 40 7 Z;put 40 8 Z;put 40 9 Z
    d zwall 20 1 6 1 0 1;d zwall 29 1 6 1 0 1;d zwall 15 4 1 2 3 1;d zwall 40 4 1 1 1 1;d strip 19 6 17 1;put 39 6 u;d col 24 4 1 1 0 2;d col 30 4 1 1 0 2;d col 24 12 1 1 0 2;d col 30 12 1 1 0 2;d trolley 21 5 2 1
    d carpet 44 1 11 18 0 3;w 48 4 1 4;w 48 10 1 3;put 54 2 S;put 54 4 S;put 54 6 S;put 54 10 S;put 54 12 S;put 54 14 S;d zwall 44 1 10 1;d zwall 44 3 1 6 3;d table 50 5 2 1 0 3;d chair 50 6 1 1 2 1;d table 50 11 2 1 0 3;d chair 51 12 1 1 2 1;d sofa 46 18 3 1 2 1;d plant 54 18 1 1 0 1;d plant 44 1 1 1 0 1;d zwall 44 10 1 4 3
    d hazard 2 22 9 4;d cart 3 23 2 1 0 1;d cart 7 23 2 1 0 1;put 13 21 mm;put 14 22 m;put 20 25 mm;put 20 26 mm;put 26 21 m;d mesh 16 23 1 4 1;d mesh 12 23 1 4 1;d pal 22 21 2 2 0 2;d pal 28 24 2 2 0 0;d trolley 23 24 2 1;d gen 1 26 1 1;d drum 29 21 2 1 0 3;d lines 24 23 4 3
    put 45 21 XX;put 45 22 XX;put 50 21 mm;d zwall 39 21 5 1;d drum 33 25 2 2 0 0;d pump 41 24 2 2;d pipe 34 21 5 1 0 1;d stain 46 24 5 2;put 53 25 2;d hazard 50 23 5 4;d arrow 47 25 3 1
    put 9 7 G;put 9 15 G;put 20 17 G;put 35 17 G;put 46 9 G;put 52 16 G;put 10 25 G;put 40 22 g;put 53 17 e;put 15 17 e
    l 5 4 110 .7 white;l 6 15 130 .7 white;l 27 16 170 .8;l 28 6 230 1;l 19 4 90 .6 warm;l 37 9 90 .6 warm;l 50 8 160 .7 warm;l 15 24 170 .6 white;l 44 23 150 .5`, { lx: .55 }],
  ban3: ['bank', 78, 18, 'SLATE', `c 1 3 15 4;c 12 3 5 12;c 12 11 20 4;c 19 4 9 6;c 22 10 2 1;c 30 3 5 12;c 30 3 23 4;c 48 3 5 12;c 37 9 9 6;c 40 7 2 2;c 48 11 24 4;c 55 3 11 6;c 60 9 2 2;c 69 2 8 13
    put 2 4 1;d pipe 4 3 11 1 0 1;d rubble 8 5 4 2;d puddle 5 5 3 2;d arch 11 3 1 4;d stain 13 7 3 3
    d water 13 12 19 2;d grate 16 11 2 4;d grate 24 11 2 4;d arch 18 11 1 1;d arch 27 14 1 1;d rubble 29 13 2 2;d pipe 12 14 6 1 2 0
    d pump 20 5 2 2;d panel 24 4 3 1;put 27 8 m;put 19 9 mm;d drum 26 9 1 1 0 0;d pipe 19 4 4 1 0 3;d grate 22 8 2 2;d mop 27 4 1 1
    d rails 35 4 17 2;d bench 36 3 3 1 0 0;d bench 45 6 3 1 2 0;d arch 33 3 1 1;d arch 42 3 1 1;d arch 42 6 1 1;d rubble 38 5 3 1;d stain 46 3 3 3;d cart 49 9 2 1 0 1
    d gen 38 13 3 2;d pipe 37 9 3 1 0 2;d pipe 45 9 1 3 1 2;put 44 14 a;d pump 43 10 2 2;d drum 37 11 1 2 0 1;d drain 41 12 2 1
    d water 53 12 18 2;d grate 57 11 2 4;d grate 65 11 2 4;d arch 54 11 1 1;d arch 63 14 1 1;d rubble 50 13 2 2;d pipe 54 14 8 1 2 0
    put 62 3 a;d pump 56 4 2 2;d boiler 63 5 2 2;d pipe 57 3 4 1 0 3;d panel 55 8 2 1 2;d puddle 58 6 4 2
    d hazard 70 2 6 3;put 73 3 2;d mesh 69 6 3 1;d mesh 74 6 3 1;d ctn 75 13 2 2;d rubble 70 9 3 2;d arrow 72 8 2 1 2
    put 28 12 G;put 50 5 G;put 60 13 g;put 33 9 G;put 74 11 G;put 75 9 e;put 14 5 e
    l 4 5 110 .7 white;l 14 11 110 .5;l 23 7 100 .7;l 32 6 110 .5;l 43 5 130 .5;l 41 12 100 .7 red;l 60 6 100 .7 red;l 58 13 130 .5;l 73 6 150 .8 white`],
  trn: ['train', 150, 13, 'WOOD', `c 2 3 15 7;put 17 6 DD;c 19 3 17 7;put 36 6 DD;c 38 3 17 7;put 55 6 DD;c 57 3 17 7;put 74 6 DD;c 76 3 17 7;put 93 6 DD;c 95 3 17 7;put 112 6 LL;c 114 3 17 7;put 131 6 LL;c 133 3 15 7
    put 5 2 WW;put 12 2 WW;put 5 10 WW;put 12 10 WW;put 21 2 WW;put 25 2 WW;put 29 2 WW;put 33 2 WW;put 21 10 WW;put 25 10 WW;put 33 10 WW;put 40 2 WW;put 44 2 WW;put 48 2 WW;put 40 10 WW;put 44 10 WW;put 97 2 WW;put 101 2 WW;put 105 2 WW;put 97 10 WW;put 101 10 WW
    put 4 6 1;d net 7 3 2 2;put 9 3 m;put 12 3 mm;d ctn 15 3 2 2;put 6 9 mm;d pal 9 8 2 2 0 2;put 12 9 m;d trolley 13 8 2 1;put 16 9 m;put 15 7 G;d lines 2 4 3 5
    d carpet 19 3 17 7 0 0;d sofa 20 3 3 1 0 2 o;d sofa 25 3 3 1 0 2 o;d round 29 3 2 2 0 1;d sofa 33 3 1 2 1 2 o;d sofa 21 9 3 1 2 2 o;d round 25 8 2 2 0 1;d bottles 29 9 4 1 2;d plant 35 3 1 1 0 1;d plant 19 9 1 1 0 1;d plant 35 9 1 1 0 1;put 32 5 h;put 23 7 h;put 34 7 G
    d carpet 38 3 9 7 0 1;d table 39 3 2 1 0 1;d table 43 3 2 1 0 1;d table 39 9 2 1 2 1;d table 43 9 2 1 2 1;d tiles 48 3 7 7 0 0;d stove 48 3 4 1;d fridge 52 3 1 1;d sink 53 3 2 1;d prep 49 9 5 1 2;d plant 47 9 1 1 0 1;put 45 6 h;put 51 7 G
    d pigeon 58 3 9 1;d table 60 6 4 1 0 0;put 58 9 mm;put 61 9 m;put 64 9 mm;d pigeon 67 9 3 1 2;d cart 68 4 2 1 0 0;put 66 7 G;put 71 3 j;put 72 9 a;d cab 72 3 2 1 0 1
    put 77 3 S;put 80 3 S;put 88 3 S;d boss 83 3 3 1 0 2;d rug 82 5 6 3 0 2;put 78 9 mm;put 82 9 m;d cab 84 9 3 1 2 1;d count 87 9 2 1 2;put 86 7 g;put 91 3 a;d plant 76 9 1 1 0 0
    d bunk 95 3 2 1 3 0;d bunk 98 3 2 1 3 2;d bunk 102 3 2 1 3 1;d locker 105 3 3 1 0 2;d round 97 8 2 2 0 0;put 101 9 dl;put 105 9 d;d sofa 107 9 2 1 2 1;put 104 6 G;put 109 8 B;put 110 3 a
    d steel 114 3 17 7 0 0;d zwall 116 3 13 1 0 1;put 117 4 XX;put 118 4 X;put 117 3 XX;put 122 3 XX;put 122 4 XX;put 125 8 XX;put 125 9 XX;put 117 9 MM;put 121 9 MM;d strip 116 6 13 1;put 129 3 u;put 122 6 g;d zwall 119 9 2 1 2;put 129 8 g;put 115 6 n
    d engine 135 3 3 2;d panel 139 3 2 1;d engine 135 8 3 2 2;d gen 139 8 2 2 0 2;put 145 6 2;put 141 9 G;put 142 3 e;put 3 8 e;put 110 7 x;d gas 133 9 2 1 2
    l 8 6 120 .6;l 23 6 120 .8 warm;l 31 6 110 .8 warm;l 42 6 110 .8 warm;l 51 6 110 .8 white;l 62 6 130 .7;l 71 6 90 .5;l 83 6 130 .8;l 100 6 130 .5;l 122 6 170 1;l 140 6 130 .7 white`, { move: 'train', lx: .4 }],
  prt1: ['printer', 48, 24, 'CONC', `c 1 1 13 10;c 14 5 1 2;down 15 5 DD;c 16 1 17 13;c 6 11 2 2;put 6 13 DD;c 1 14 20 9;c 33 5 1 2;down 34 5 LL;c 35 1 12 9;c 26 14 2 1;put 26 15 DD;c 24 16 23 7;c 21 18 2 2;down 23 18 DD
    put 2 8 1;d planks 1 1 13 10 0 1;d rug 3 5 7 5 0 1;put 3 3 cccccccc;d bottles 9 1 2 1;d shelf 12 1 2 1 0 6 s;d shelf 13 3 1 1 1 1 s;d table 12 8 2 1 0 3 t;d chair 12 7 1 1 2 3;d plant 13 10 1 1 0 1;d plant 1 1 1 1 0 1;d bench 9 10 3 1 2 0
    d cutter 17 2 2 2;d roll 21 1 3 2;d press 26 2 5 3;d dryline 17 6 6 1;d table 18 8 4 1 0 0 t;d work 17 13 6 1 2 0;put 24 9 mm;put 25 10 m;d pal 29 8 2 2 0 1;put 32 11 m;put 31 12 mm;d drum 24 1 1 2 0 0;d stain 21 10 4 3 0 0;d drain 25 7 2 1;d shelf 16 11 1 2 3 0 s;d ctn 30 11 1 2;d stain 27 5 4 2 0 1
    d planks 35 1 12 9 0 1;d desk 37 3 3 1 0 0;d desk 42 3 3 1 0 0;put 37 8 dl;put 41 9 S;d cab 43 9 3 1 2 1;d plant 46 1 1 1 0 1;put 46 6 a;d easel 35 1 1 1;d easel 40 1 1 1;d rug 38 5 6 3 0 1;d sofa 35 8 1 2 3 1
    d roll 2 15 3 2;d roll 2 18 3 2;d roll 6 20 3 2;d pal 10 15 2 2 0 1;d pal 13 15 2 2 0 1;d pal 10 18 2 2 0 1;d shelf 14 22 6 1 2 6 s;put 16 18 mm;put 17 19 m;put 1 22 mm;put 4 21 m;d fork 14 19 3 2 2;d lines 9 14 7 7;put 20 15 a;d arrow 17 16 3 1;d stain 7 16 2 3
    d locker 29 16 5 1 0 0;d bench 30 18 3 1 0 0;put 37 16 a;d ctn 25 21 3 2;put 28 22 mm;d panel 33 22 3 1 2;put 40 16 A;d hazard 41 18 6 5;put 44 21 2;d gas 24 16 2 1;d cooler 46 16 1 1;d stain 35 19 4 2
    put 30 6 G;put 40 6 G;put 8 18 G;put 36 20 G;put 28 19 G;put 45 17 e;put 2 14 e
    l 6 5 130 .9 warm;l 21 4 120 .7 white;l 28 5 120 .7 white;l 26 11 110 .5;l 41 4 140 .8;l 9 18 160 .6;l 32 19 130 .6 white;l 44 20 100 .6`],
  prt2: ['printer', 56, 30, 'STEEL', `c 1 1 8 7;c 9 4 3 2;c 12 1 32 12;c 12 13 43 5;c 1 10 8 8;c 9 13 2 2;down 11 13 DD;c 47 1 8 9;c 44 5 2 2;down 46 5 DD;c 1 21 14 8;c 12 18 2 2;put 12 20 DD;c 18 21 18 8;c 26 18 2 2;put 26 20 DD;c 39 21 16 8;c 46 18 2 2;put 46 20 DD
    put 2 2 1;put 6 1 mm;put 8 2 m;d mop 1 7 1 1;d ctn 5 6 2 2;d arrow 7 4 3 1
    d grate 14 1 7 11;d grate 24 3 7 11;d grate 34 1 7 11;d press 15 2 5 3;d press 25 4 5 3;d press 35 2 5 3;put 17 6 a;put 27 8 a;put 37 6 a;put 17 7 O;put 27 9 O;put 37 7 O
    d pal 12 2 1 2 0 1;d roll 21 2 2 2;d roll 31 1 3 2;d roll 41 2 2 2;d pal 22 10 2 2 0 1;d work 13 10 1 3 3 0;d pipe 12 1 32 1 0 1;d panel 40 12 3 1;d stain 21 7 3 2 0 1;d stain 31 8 3 3 0 1;put 42 10 mm;d dryline 13 17 9 1;d dryline 32 17 9 1
    put 18 14 mm;put 22 15 m;d pal 34 13 2 2 0 1;put 37 14 m;d trolley 29 15 2 1;d fork 48 14 3 2 0;d lines 45 13 9 4;d hazard 24 14 6 4
    d drum 1 13 1 4 0 0;d drum 2 16 3 2 0 1;d drum 7 10 2 2 0 2;d drum 7 16 2 1 0 0;d stain 3 12 4 3 0 1;put 4 10 r;d shelf 1 10 1 2 3 2
    put 53 1 u;d roll 47 1 2 2;put 50 1 r;d roll 47 8 3 2;d pal 53 8 2 2 0 1;put 51 9 m;d stain 50 4 3 3;put 43 17 r
    d steel 1 21 14 8 0 0;put 3 22 MM;put 3 23 MM;put 7 25 XX;put 7 26 XX;d count 7 21 4 1;d zwall 1 21 2 1;d zwall 1 23 1 4 3;put 14 28 n;d trolley 3 27 2 1;d scale 1 28 1 1;put 11 27 mm
    d cutter 19 23 2 2;d cutter 22 25 2 2;d table 27 24 5 1 0 0;d pal 33 21 2 2 0 1;d dryline 19 21 6 1;d dryline 28 21 4 1;d shelf 20 28 7 1 2 6;put 30 27 mm;put 32 28 m;put 35 27 n;d stain 24 27 4 2
    d hazard 47 24 8 5;put 52 27 2;put 41 22 mm;put 40 23 m;d pal 39 25 2 2 0 0;d pal 43 26 2 2 0 0;put 50 21 mm;d uld 51 22 3 1 0 1;put 39 28 n;d stain 44 23 3 3
    put 54 15 e;put 13 15 e;put 23 1 e;put 44 14 e
    l 5 4 100 .6;l 18 5 150 .8 white;l 28 7 150 .8 white;l 38 5 150 .8 white;l 5 14 100 .6 green;l 50 5 110 .6;l 7 24 140 .9;l 27 24 150 .6 white;l 46 24 160 .6;l 30 15 150 .5`],
  cas1: ['casino', 62, 32, 'RED', `c 1 1 40 20;c 12 21 16 10;c 1 23 4 8;c 6 23 5 8;put 2 21 ..;put 2 22 DD;put 7 21 ..;put 7 22 DD;c 30 23 17 8;c 34 21 6 2;down 28 26 DD;c 29 26 1 2;c 42 1 19 9;down 41 4 DDD;c 41 14 1 4;c 42 12 6 9;c 49 12 12 9;down 48 16 L;c 48 24 13 7;down 47 26 DD
    w 1 1 2 1;w 1 2 1 1;w 1 19 1 2;w 1 20 3 1;w 27 21 1 1;w 12 21 1 1;w 13 1 1 3;w 26 1 1 3;w 40 1 1 2;w 40 19 1 2;w 60 1 1 1
    d carpet 1 1 40 20 0 0;d marb 12 21 16 10 0 1;d carpet 15 21 10 10 0 0;put 20 29 1;d nine 18 23 4 4 0 0;d col 13 23 1 1 0 2;d col 26 23 1 1 0 2;d col 13 28 1 1 0 2;d col 26 28 1 1 0 2;d plant 12 30 1 1 0 1;d plant 27 30 1 1 0 1;d sofa 12 24 1 3 3 0 o;d sofa 27 24 1 1 1 0 o;d rope 15 27 3 1;d rope 22 27 3 1
    d teller 14 3 12 1 0 0;put 16 2 N;put 23 2 N;d rope 15 5 4 1;d rope 21 5 4 1
    d slots 1 4 1 6 3 0 k;d slots 1 13 1 5 3 0 k;d ring 4 3 3 3 0 0 k;d ring 8 8 3 3 0 1 k;d ring 3 12 3 3 0 2 k;d slots 8 1 5 1 0 0 k;d slots 5 18 6 1 2 0 k;d ring 13 13 3 3 0 0 k;d plant 7 6 1 1 0 1;d plant 6 16 1 1 0 1;d wheel 9 14 3 3
    d wood 20 7 16 11 0 2;d rug 21 8 14 9 0 2;d roul 21 8 5 2 0 0 t;d craps 27 15 6 2 0 1 t;d bjack 36 5 3 2 0 0 t;d bjack 31 1 3 2 0 2 t;d bjack 37 12 3 2 0 0 t;d roul 21 14 5 2 0 1 t;d col 19 6 1 1 0 2;d col 19 18 1 1 0 2;d col 36 18 1 1 0 2;d col 35 7 1 1 0 2
    put 28 8 cccccc;put 28 12 cccccc;put 28 9 c;put 28 10 c;put 28 11 c;put 33 9 c;put 33 10 c;put 33 11 c;put 32 10 N;d bottles 29 10 2 1 0
    put 18 11 a;put 36 15 a;put 25 11 a;put 33 5 a;put 28 5 h;put 24 12 h;put 11 11 h;put 7 11 h;put 35 11 h;put 14 10 h;put 23 18 h;put 12 6 h
    d tiles 1 23 4 8 0 1;d stalls 1 29 4 2 2;d sink 1 23 1 3 3;d tiles 6 23 5 8 0 2;d stalls 6 29 5 2 2;d sink 10 23 1 3 1
    d planks 30 23 17 8 0 1;d stage 40 23 7 5;d piano 41 23 3 2;put 45 24 h;d round 31 24 2 2 0 2 t;d round 35 24 2 2 0 2 t;d round 32 28 2 2 0 2 t;d round 37 28 2 2 0 2 t;d bottles 30 30 2 1 2;d plant 46 30 1 1 0 1;put 34 27 h;put 39 29 h;d spot 42 28 1 1 2
    d carpet 42 1 19 9 0 2;d poker 44 3 5 2 0 2 t;d poker 52 5 5 2 0 1 t;put 57 2 ccc;put 57 3 c;put 58 1 N;d bottles 59 1 1 1;d sofa 48 8 3 1 2 5 o;d sofa 60 6 1 3 1 5 o;d plant 42 9 1 1 0 1;d plant 42 1 1 1 0 1;d aqua 50 1 5 1;put 50 4 h;put 55 8 h;d plant 60 9 1 1 0 1
    d mat 42 14 6 4 0 0;put 44 13 y;d cooler 47 12 1 1;d sofa 43 20 3 1 2 5 o;d rope 45 17 3 1 0 1;d plant 42 20 1 1 0 0
    d tiles 49 12 12 9 0 3;d locker 49 12 7 1 0 1;d bench 50 14 4 1 0 0;d table 51 17 3 2 0 2;d fridge 56 12 1 1;d coffee 57 12 2 1;d locker 60 12 1 4 1 1;put 58 19 2;d ctn 49 19 2 2
    d wood 48 24 13 7 0 1;d buffet 50 26 7 1 0 0 t;d buffet 50 28 7 1 0 0 t;d serve 50 24 8 1;d plant 60 24 1 1 0 1;d plant 60 30 1 1 0 1;d rope 50 30 6 1;put 58 27 h;put 49 29 h
    put 16 8 G;put 38 9 G;put 45 15 G;put 57 16 G;put 30 28 G;put 24 25 G;put 46 7 G;put 59 28 e;put 2 10 e
    l 8 6 150 .8 pink;l 6 15 140 .7 blue;l 20 3 130 .8;l 27 11 220 .9;l 37 5 110 .7 warm;l 38 14 110 .7 warm;l 20 25 160 .95;l 51 4 170 .8;l 38 26 150 .7 pink;l 45 16 90 .5;l 55 16 120 .7 white;l 54 27 140 .9 warm;l 3 26 80 .7 white;l 8 26 80 .7 white`, { soft: 1, lay: 'casino', lx: .8 }],
  cas2: ['casino', 54, 28, 'SLATE', `c 1 1 9 7;c 3 8 2 4;c 1 12 30 2;c 29 9 2 5;c 29 9 24 2;c 12 1 15 8;c 18 9 2 2;put 18 11 DD;c 33 1 20 7;put 40 8 LL;c 36 11 2 1;put 36 12 DD;c 33 13 12 7;c 1 16 15 11;c 7 14 2 1;put 7 15 DD;c 19 16 11 8;c 23 14 2 1;put 23 15 DD;c 47 13 6 14;c 33 22 14 5;c 49 11 2 1;put 49 12 KK
    put 2 3 1;d locker 5 1 5 1 0 1;d bench 6 3 3 1 0 0;d shelf 9 4 1 3 1 0;d cart 5 7 2 1 0 0;d mop 1 7 1 1;d stain 5 5 3 2
    d cart 12 12 2 1 0 1;d stain 20 12 4 2;d ctn 30 13 1 1;d pipe 32 9 8 1 0 1;d cooler 1 12 1 1
    d tiles 12 1 15 8 0 2;d kitch 12 1 5 1;d fridge 17 1 1 1;d coffee 18 1 2 1;d round 13 4 2 2 0 0;d round 17 5 2 2 0 0;d sofa 22 5 3 1 2 1;d sofa 26 2 1 3 1 1;d tv 21 1 4 1;d rug 21 2 5 3 0 1;d plant 26 8 1 1 0 0;d locker 12 8 4 1 2 1
    d steel 33 1 20 7 0 1;d zwall 34 1 4 1 0 1;d zwall 45 1 4 1 0 1;put 33 1 S;put 38 1 S;put 44 1 S;put 35 4 MMM;put 35 5 MMM;put 42 4 MM;put 42 5 MM;d count 39 1 4 1;d count 46 5 3 1 2;put 52 1 u;d scale 33 7 1 1;d trolley 45 7 2 1;put 48 3 g;d strip 34 3 11 1
    d rug 34 15 9 4 0 5;d monitors 36 15 6 1;d tv 34 13 2 1;put 43 13 a;d server 33 19 4 1 2;d locker 39 19 3 1 2 3;d plant 44 19 1 1 0 0;put 38 18 G
    d carpet 1 16 15 11 0 0;d rug 3 18 9 6 0 5;d boss 5 20 4 1 0 2;d aqua 1 16 5 1;put 13 16 a;d sofa 4 24 3 1 2 5;d sofa 9 24 3 1 2 5;d nine 12 19 3 3 0 1;d books 1 19 1 5 3;d bottles 11 26 3 1 2;d plant 1 26 1 1 0 1;d plant 15 26 1 1 0 1;put 15 23 S;put 9 19 G
    d grate 19 16 11 8;d server 20 18 4 1;d server 25 18 4 1;d server 20 21 4 1;d panel 19 23 4 1 2;put 28 16 a;d gas 28 23 2 1 2;put 26 20 G
    d hazard 47 22 6 5;put 50 25 2;put 47 14 mm;put 47 17 m;d trolley 48 19 2 1;d pal 51 14 2 2 0 0;put 35 22 S;put 39 22 S;d zwall 36 22 3 1;d zwall 40 22 4 1;put 34 26 mm;d drum 38 25 2 2 0 3;put 44 25 g;d uld 41 25 3 2 0 1;d arrow 45 23 2 1
    put 11 13 G;put 40 9 G;put 52 9 e;put 1 13 e
    l 5 4 100 .6 white;l 15 4 110 .8 warm;l 24 3 90 .6 blue;l 42 4 190 .95;l 39 16 130 .8 blue;l 7 21 170 .95;l 24 19 130 .8 blue;l 50 20 130 .6;l 39 24 110 .6;l 16 12 90 .4;l 42 9 90 .5`, { lx: .6 }],
  cas3: ['casino', 46, 28, 'MARBLE', `c 1 1 11 8;c 4 9 3 3;c 1 12 11 14;c 12 19 4 3;c 16 16 28 5;c 29 14 3 2;put 29 13 VVV;c 15 1 30 12;c 38 21 3 2;c 26 23 18 4
    w 15 1 3 1;w 15 2 2 1;w 15 3 1 1;w 42 1 3 1;w 43 2 2 1;w 44 3 1 1;w 15 12 3 1;w 15 11 2 1;w 15 10 1 1;w 42 12 3 1;w 43 11 2 1;w 44 10 1 1
    put 2 3 1;d carpet 1 1 11 8 0 0;d desk 6 3 3 1 0 1;d sofa 5 1 4 1 0 5;d plant 11 1 1 1 0 1;d plant 11 8 1 1 0 1;d col 3 8 1 1 0 2;d col 7 8 1 1 0 2;put 9 6 G
    d marb 1 12 11 14 0 2;put 1 14 zzzzzzzzzzz;put 1 17 zzzzzzzzzzz;put 1 23 zzzzzzzzzzz;d col 1 15 1 1 0 2;d col 11 15 1 1 0 2;d col 1 20 1 1 0 2;put 2 25 a;d strip 1 21 11 1 0 2;d plant 11 25 1 1 0 1
    d marb 12 16 32 5 0 2;d rug 26 15 9 6 0 0;d col 24 16 1 1 0 2;d col 36 16 1 1 0 2;d col 20 16 1 1 0 2;d col 40 16 1 1 0 2;d col 24 20 1 1 0 2;d col 36 20 1 1 0 2;d rope 21 18 3 1;put 30 16 f;d bench 17 16 2 1 0 1;d sofa 42 16 2 1 0 5
    d steel 15 1 30 12 0 1;d medal 26 3 9 9 0 0;put 29 1 XXX;put 29 2 XXX;put 19 2 XX;put 19 3 XX;put 40 2 XX;put 40 3 XX;put 18 9 XX;put 18 10 XX;put 41 9 XX;put 41 10 XX;put 23 5 M;put 22 6 M;put 22 7 M;put 23 8 M;put 24 9 M;put 24 4 M;put 37 5 M;put 38 6 M;put 38 7 M;put 37 8 M;put 36 9 M;put 36 4 M;put 24 1 S;put 26 1 S;put 34 1 S;put 36 1 S;put 27 5 C;put 33 5 C;put 27 10 C;put 33 10 C
    d zwall 21 1 3 1 0 1;d zwall 25 1 1 1 0 1;d zwall 27 1 2 1 0 1;d zwall 32 1 2 1 0 1;d zwall 35 1 1 1 0 1;d zwall 37 1 3 1 0 1;d zwall 15 4 1 5 3 1;d zwall 44 4 1 1 1 1;put 43 6 u;d zwall 44 8 1 2 1 1;d zwall 19 12 8 1 2 1;d zwall 34 12 7 1 2 1;d col 21 11 1 1 0 2;d col 39 11 1 1 0 2;d col 21 4 1 1 0 2;d col 39 4 1 1 0 2
    d marb 26 23 18 4 0 2;put 26 24 zzzzzzzzzz;put 38 21 zzz;put 27 26 a;put 42 25 2;d plant 26 23 1 1 0 1;d plant 43 23 1 1 0 1;d bench 32 23 3 1 0 1;d arrow 38 25 3 1
    put 19 18 g;put 33 18 G;put 8 19 G;put 35 25 G;put 42 18 e;put 2 13 e
    l 6 4 120 .8;l 6 14 90 .6 red;l 6 21 110 .6 red;l 30 17 150 .9;l 30 6 240 1;l 19 3 90 .7 warm;l 41 9 90 .7 warm;l 18 9 90 .7 warm;l 41 3 90 .7 warm;l 32 25 110 .6 red;l 42 25 90 .6 white`, { lx: .85 }],
  cas4: ['casino', 64, 24, 'TILE', `c 1 1 8 9;c 9 4 1 2;down 10 4 DD;c 11 1 26 13;c 37 4 1 2;down 38 4 DD;c 39 1 9 8;c 48 4 1 2;down 49 4 DD;c 50 1 13 10;c 56 11 2 2;put 56 13 DD;c 40 14 23 9;c 26 14 2 1;put 26 15 DD;c 19 16 19 5;c 38 17 1 2;down 39 17 LL;c 17 17 1 2;down 18 17 DD;c 1 14 16 9
    put 2 2 1;d shelf 5 1 4 1 0 2;d shelf 1 9 5 1 2 3;d ctn 7 8 2 2;d mop 8 2 1 1;d cart 4 6 2 1 0 1
    d tiles 11 1 26 13 0 0;d stove 13 1 8 1;d fridge 21 1 1 1;d fridge 22 1 1 1;d kitch 24 1 7 1;d sink 32 1 5 1;d prep 13 4 7 1;d stove 13 5 7 1 2;d prep 24 4 4 1;d kitch 24 5 4 1 2;d serve 31 4 1 5 3;d prep 14 9 5 1;d kitch 14 10 5 1 2;d prep 22 9 6 1;d stove 22 10 6 1 2;d kitch 11 7 1 6 3;d drain 20 7 3 1;d drain 30 12 2 1;d sink 29 13 5 1 2;d cart 35 10 1 2 1 1;d puddle 31 11 3 2;d kitch 14 13 8 1 2;put 21 7 h;put 12 3 h;put 29 7 h;put 34 7 h;d stain 28 3 2 2
    d steel 39 1 9 8 0 0;d meat 40 1 7 1;d meat 40 3 6 1;d ctn 39 7 2 2;put 46 7 mm;put 47 8 m;d shelf 42 8 3 1 2 3;d pal 45 1 2 1 0 0
    d carpet 50 1 13 10 0 1;d table 51 3 3 1 0 1;d table 56 3 3 1 0 1;d table 51 7 3 1 0 1;d buffet 56 7 4 1;d plant 62 1 1 1 0 1;d plant 62 10 1 1 0 1;d bottles 54 1 4 1;d cart 60 5 2 1 0 1;put 54 9 h;put 60 9 h;d plant 50 10 1 1 0 1
    d stain 21 17 4 3;d cart 24 16 2 1 0 0;d locker 30 16 5 1 0 3;d ctn 19 19 2 2;d gas 35 20 2 1 2;d shelf 27 20 5 1 2 2
    d shelf 2 14 6 1 0 3;d shelf 10 14 5 1 0 2;d shelf 1 17 1 4 3 3;put 4 17 mm;put 5 18 m;d pal 8 17 2 2 0 2;d pal 11 17 2 2 0 0;put 13 21 mm;put 14 22 m;put 4 22 mm;d ctn 7 21 3 2;d drum 1 22 2 1 0 4
    d hazard 54 18 8 5;put 60 20 2;put 41 15 mm;put 43 15 m;put 41 21 mm;put 44 22 m;d pal 45 17 2 2 0 0;d pal 48 20 2 2 0 2;d fork 48 15 3 2;put 52 21 mm;d drum 53 14 2 1 0 3;d cart 41 18 2 1 0 1;d stain 50 18 3 3;d lines 44 16 6 6
    put 33 18 G;put 12 20 G;put 51 18 G;put 43 6 G;put 61 15 e;put 1 15 e
    l 5 5 100 .6;l 16 5 140 .8 white;l 26 5 140 .8 white;l 24 10 140 .7 white;l 43 4 110 .8 blue;l 56 5 150 .9 warm;l 28 18 110 .5;l 8 18 140 .6;l 48 18 160 .6;l 60 20 90 .5 green`, { lx: .6 }],
  mov1: ['movie', 66, 34, 'CONC', `c 1 1 64 32;w 26 21 20 1;w 26 21 1 11;w 45 21 1 11;w 26 31 20 1;c 27 22 18 9;put 35 21 DD;w 50 22 15 1;w 50 22 1 11;put 55 22 LL;w 1 21 1 1
    put 3 31 1;d mat 2 30 3 2 0 2;put 7 31 mm;d ctn 9 30 3 2;d arrow 4 27 3 1 3
    d marb 4 3 20 11 0 1;d wallset 3 2 22 1 0 2;d wallset 3 3 1 10 3 2;d wallset 24 3 1 6 1 2;d teller 7 6 12 1 0 1 c;put 10 4 N;put 16 4 N;d rope 7 9 4 1;d rope 14 9 4 1;d plant 4 3 1 1 0 1;d plant 23 3 1 1 0 1;d zwall 19 3 4 1;d col 5 12 1 1 0 1;d col 22 12 1 1 0 1;d bench 20 8 3 1 0 1 b;put 12 11 a;d spot 6 13 1 1 2;d spot 18 13 1 1 2;d cam 9 15 1 1 2;d track 4 16 12 1
    d wood 29 3 20 11 0 3;d wallset 28 2 22 1 0 0;d wallset 28 3 1 5 3 3;d wallset 49 3 1 8 1 0;d wagon 31 5 3 2;d cactus 47 4 1 1;d cactus 30 12 1 1;d cactus 46 11 1 1;d drum 36 4 2 1 0 4;d drum 29 9 1 2 0 4;d bench 40 4 3 1 0 0 b;d rubble 42 8 3 2;put 38 9 a;d spot 34 13 1 1 2;d spot 43 13 1 1 2;d cam 40 15 1 1 2;d ctn 45 3 2 1
    d green 53 2 12 11;d wallset 52 1 13 1 0 4;d ship 55 3 7 4;d rubble 54 9 3 2;d rubble 62 8 2 3;put 58 10 a;d spot 53 13 1 1 2;d spot 63 13 1 1 2;d cam 57 15 1 1 2;d track 53 16 10 1
    d buffet 30 18 7 1 0 0 k;d buffet 38 18 4 1 0 0 k;d table 32 15 3 1 0 3 o;d chair 26 17 1 1 0 1;d chair 24 17 1 1 0 0;d sofa 20 18 3 1 2 5 o;d desk 14 18 3 1 0 4;d monitors 7 18 5 1 2;d chair 8 17 1 1 2 1;d chair 11 17 1 1 2 0;put 22 17 a
    d makeup 47 18 6 1;d sofa 56 19 3 1 2 0 o;d locker 60 18 4 1 0 0;d stain 44 19 3 3;d plant 64 20 1 1 0 1
    d shelf 28 22 5 1 0 5 s;d shelf 39 22 5 1 0 5 s;d shelf 28 25 4 1 0 5 s;d shelf 28 26 4 1 2 5 s;d knight 34 25 1 1;d knight 36 25 1 1;d globe 38 25 2 2;put 42 25 mm;put 43 26 m;d cactus 41 28 1 1;d wagon 32 28 3 2;d sarco 27 28 2 3;d ctn 42 29 3 2;d shelf 36 30 4 1 2 5 s
    d wood 51 23 14 9 0 2;d rug 53 25 7 4 0 0;d boss 54 26 4 1 0 2;put 61 23 S;d sofa 51 29 1 3 3 5;d books 58 23 3 1;put 53 23 y;d plant 64 23 1 1 0 1;d nine 59 26 2 2 0 2;put 58 31 l;d tv 54 31 4 1 2;put 62 30 2;d mat 61 28 4 4 0 0
    d makeup 3 22 5 1;d sofa 2 26 1 3 3 4 o;d bed2 12 22 3 3 0 3 b;d bunk 17 22 1 2 0 2 b;d bunk 20 22 1 2 0 2 b;d gen 21 28 3 2 0 0;d drum 20 31 2 1 0 3;d gas 23 31 2 1 2;d wallset 11 21 12 1 0 1;d spot 16 26 1 1 2;d cam 19 27 1 1 2;d work 12 30 4 1 0 0
    put 26 9 G;put 48 16 G;put 33 24 G;put 20 25 h;put 24 19 h;put 42 16 h;put 60 16 h;put 29 16 h;put 14 16 h;put 47 26 G;put 63 25 G;put 64 17 e;put 1 19 e
    l 13 7 180 1 warm;l 38 7 180 1;l 58 7 160 1 white;l 34 17 130 .8;l 15 24 130 .8 white;l 35 26 150 .6;l 57 27 140 .9;l 49 19 100 .8 warm;l 5 28 100 .5 green;l 10 18 110 .5`, { soft: 1, lx: .45 }],
  mov2: ['movie', 58, 28, 'CONC', `c 1 1 14 11;c 6 12 2 1;put 6 13 DD;c 1 14 34 2;c 33 13 24 5;c 17 1 16 10;c 24 11 2 2;put 24 13 DD;c 15 5 1 2;down 16 5 DD;c 36 1 21 11;put 45 12 VVV;c 1 19 18 8;c 8 16 2 2;put 8 18 DD;c 21 19 14 8;c 27 16 2 2;put 27 18 DD;c 38 20 19 7;c 47 18 2 1;put 47 19 DD
    w 36 1 3 1;w 36 2 2 1;w 36 3 1 1;w 54 1 3 1;w 55 2 2 1;w 56 3 1 1;w 36 11 2 1;w 55 11 2 1;w 36 10 1 1;w 56 10 1 1
    put 2 9 1;put 4 1 mm;put 6 2 m;put 11 1 mm;put 13 2 m;d shelf 1 1 3 1 0 5;d shelf 8 1 3 1 0 5;d ctn 12 9 2 2;d globe 9 5 2 2;d knight 4 5 1 1;d easel 13 5 1 1;d arrow 4 9 3 1;d stain 5 7 3 2
    d carpet 17 1 16 10 0 1;put 19 3 C;put 21 2 C;put 24 2 C;put 27 2 C;put 30 3 C;put 19 8 C;put 30 8 C;put 23 6 C;put 25 5 C;put 27 6 C;put 25 7 C;d rug 21 4 9 5 0 2;d col 17 1 1 1 0 1;d col 32 1 1 1 0 1;d col 17 10 1 1 0 1;d col 32 10 1 1 0 1;d bench 20 10 3 1 2 1;d rope 28 10 3 1
    d stain 14 14 4 2;d cart 18 14 2 1 0 1;d ctn 1 14 2 1;d pipe 26 14 6 1 0 1
    d marb 33 13 24 5 0 2;d rug 43 13 7 5 0 0;d col 41 13 1 1 0 2;d col 51 13 1 1 0 2;d col 41 17 1 1 0 2;d col 51 17 1 1 0 2;put 46 14 f;put 38 13 a;put 54 13 a;put 36 17 a;d plant 56 17 1 1 0 1;d plant 33 17 1 1 0 1
    d steel 36 1 21 11 0 1;d medal 43 3 7 7 0 2;put 45 1 XXX;put 45 2 XXX;put 39 2 XX;put 39 3 XX;put 52 2 XX;put 52 3 XX;put 39 8 C;put 41 7 C;put 42 5 C;put 50 5 C;put 51 7 C;put 53 8 C;put 38 10 C;put 54 10 C;d zwall 41 1 4 1 0 1;d zwall 48 1 4 1 0 1;d zwall 36 4 1 6 3 1;d zwall 56 4 1 3 1 1;put 56 8 u;d col 43 11 1 1 0 2;d col 49 11 1 1 0 2;d strip 40 4 13 1
    d shelf 1 19 6 1 0 5;d shelf 11 19 7 1 0 5;d shelf 1 22 5 1 0 5;d shelf 1 23 5 1 2 5;d wagon 9 22 3 2;d ship 13 22 5 3;d cactus 7 26 1 1;d shelf 10 26 6 1 2 5;put 1 26 mm;put 4 26 m;put 17 26 m;d stain 8 20 3 2
    d planks 21 19 14 8 0 2;d desk 22 21 3 1 0 4;d desk 26 21 3 1 0 4;d desk 22 25 3 1 0 4;d desk 27 25 3 1 0 4;d tv 21 19 4 1;d server 30 19 4 1;d sofa 34 21 1 3 1 1;d plant 34 26 1 1 0 0;d cooler 34 19 1 1;put 31 24 G;put 21 19 m
    d hazard 48 21 9 6;put 53 25 2;put 39 26 A;d uld 38 20 4 2 0 2;d pal 43 20 2 2 0 0;d gen 40 24 3 2 0 0;put 44 25 mm;d drum 38 23 1 2 0 3;d spot 46 22 1 1;d stain 46 23 3 3
    put 11 7 G;put 30 5 G;put 7 21 G;put 44 16 g;put 53 16 G;put 45 23 G;put 56 14 e;put 1 15 e
    l 7 5 120 .6;l 25 5 160 .9 white;l 45 15 150 .9;l 46 5 220 1 white;l 39 3 80 .7;l 53 3 80 .7;l 9 22 150 .6;l 28 22 130 .7 blue;l 48 23 150 .6;l 14 14 100 .4`, { lx: .55 }],
  yac1: ['yacht', 70, 20, 'OAK', `c 1 1 68 18;w 60 1 9 2;w 60 17 9 2;w 64 1 5 4;w 64 15 5 4
    w 14 4 20 1;w 14 15 20 1;w 14 4 1 12;w 33 4 1 12;down 14 9 DD;down 33 9 DD;put 17 4 WWWWW;put 24 4 WWWW;put 17 15 WWWW;put 27 15 WWWW
    w 38 4 20 1;w 38 15 20 1;w 38 4 1 12;w 57 4 1 12;down 38 9 DD;put 57 9 L;put 41 4 WWWWW;put 41 15 WWWW;put 48 15 WWWW
    put 3 9 1;d pool 5 13 6 4 0 0;d lounge 4 2 1 2 0 0;d lounge 6 2 1 2 0 0;d lounge 8 2 1 2 0 0;d brolly 9 5 2 2 0 0 t;d lounge 12 13 1 2 0 0;d lounge 12 16 1 2 0 0;put 12 3 f;d brolly 1 14 2 2 0 0
    d planks 15 5 18 10 0 0;d dance 21 8 6 5;d dj 22 5 4 1;d sofa 15 5 1 3 3 4 o;d sofa 15 12 1 3 3 4 o;d round 17 6 2 2 0 1 t;d round 17 12 2 2 0 1 t;put 29 7 ccc;put 29 12 ccc;put 29 8 c;put 29 9 c;put 29 10 c;put 29 11 c;put 31 10 N;d bottles 32 11 1 3 1;put 31 5 a;d plant 32 14 1 1 0 1;d plant 28 5 1 1 0 1;d piano 24 13 3 2
    d carpet 39 5 18 10 0 1;d table 42 6 4 2 0 1 t;d table 42 12 4 2 0 1 t;d roul 49 6 5 2 0 1 t;d bjack 50 11 3 2 0 0 t;d plant 39 5 1 1 0 1;d plant 39 14 1 1 0 1;put 56 6 P;put 55 14 a
    put 24 17 a;put 36 11 f;put 59 14 f;d lounge 17 1 1 2 0 1;d lounge 19 1 1 2 0 1;d lounge 28 1 1 2 0 1;d lounge 30 1 1 2 0 1;d brolly 22 1 2 2 0 1 t;d brolly 44 1 2 2 0 2 t;d lounge 41 1 1 2 0 2;d lounge 48 1 1 2 0 2;d lounge 50 1 1 2 0 2;d sofa 44 18 4 1 2 4 o;d sofa 30 18 3 1 2 4 o;d plant 34 18 1 1 0 1;d plant 40 18 1 1 0 1;d plant 53 18 1 1 0 1
    d heli 61 6 7 8;put 61 9 2;d pool 53 1 3 3 0 1;d hatch 66 9 2 2
    put 9 9 h;put 8 6 h;put 24 10 h;put 20 11 h;put 47 10 h;put 36 3 h;put 42 9 h;put 55 9 h;put 27 7 h;put 11 8 G;put 35 7 G;put 48 17 G;put 52 5 G;put 60 5 G;put 1 5 e;put 2 17 e
    l 24 10 190 .9 pink;l 30 9 110 .8 warm;l 47 9 180 .9;l 8 14 110 .6 teal;l 54 2 80 .7 teal;l 20 2 120 .5;l 45 2 120 .5;l 64 9 130 .6 white;l 32 18 110 .5;l 48 18 110 .5`, { soft: 1, move: 'sea', lx: 1 }],
  yac2: ['yacht', 74, 20, 'STEEL', `c 1 1 9 6;c 12 1 12 7;c 26 1 12 7;c 41 1 15 8;c 59 1 14 8;c 1 9 38 2;c 37 9 2 3;c 37 10 36 2;c 4 7 2 2;put 17 8 DD;put 31 8 LL;put 47 9 VV;put 64 9 DD;c 1 13 15 6;put 7 11 ..;put 7 12 DD;c 18 13 14 6;put 24 11 ..;put 24 12 DD;c 34 14 22 5;put 43 12 ..;put 43 13 DD;c 58 14 15 5;put 63 12 ..;put 63 13 DD
    w 41 1 2 1;w 41 2 1 1;w 54 1 2 1;w 55 2 1 1;w 41 8 1 1;w 55 8 1 1
    put 2 2 1;put 6 1 mm;d plant 9 1 1 1 0 1;d planks 1 1 9 6 0 1;d rug 5 3 4 2 0 1;d sofa 8 6 2 1 2 4
    d carpet 12 1 12 7 0 0;d bed2 14 1 5 3 0 0;put 21 1 j;d sofa 12 6 3 1 2 4;d desk 20 4 3 1 0 1;d plant 12 1 1 1 0 1;d hatch 22 1 2 1;put 22 7 G;d tv 12 4 1 1 3
    d carpet 26 1 12 7 0 1;d bed2 28 1 5 3 0 2;put 35 1 jj;d aqua 26 4 1 3 3;d round 34 4 2 2 0 1;put 37 7 a;d plant 37 1 1 1 0 1;d sofa 27 7 3 1 2 4
    d wood 41 1 15 8 0 2;d rug 44 3 9 4 0 0;put 47 1 XX;put 47 2 XX;put 43 2 XX;put 43 3 XX;put 51 2 XX;put 51 3 XX;put 44 6 MM;put 50 6 MM;d zwall 45 1 2 1 0 1;d zwall 49 1 2 1 0 1;d zwall 41 3 1 5 3 1;put 54 7 u;d zwall 55 3 1 4 1 1;d col 46 8 1 1 0 2;d col 49 8 1 1 0 2;d medal 46 3 4 4 0 3
    d grate 59 1 14 8;d engine 60 5 5 2;d engine 67 5 5 2;put 61 1 r;put 70 1 r;d pipe 64 1 4 1 0 0;d drum 72 7 1 2 0 0;d stain 64 7 4 2;d gas 59 8 2 1 2
    d pipe 10 9 14 1 0 1;d stain 20 9 4 2;d hazard 55 10 5 2;d hatch 3 10 2 1;d hatch 30 10 2 1
    d tiles 1 13 15 6 0 0;d stove 1 13 5 1;d fridge 11 13 1 1;d kitch 12 13 3 1;d prep 4 16 6 1;d kitch 4 17 6 1 2;d sink 11 18 4 1 2;put 1 18 mm;put 15 15 a;put 9 14 h
    d planks 18 13 14 6 0 1;d bunk 18 13 1 2 0 2;d bunk 20 13 1 2 0 2;d bunk 22 13 1 2 0 1;d locker 28 13 4 1 0 0;d long 20 16 5 1;d shelf 27 18 4 1 2 2;put 31 16 a;d plant 18 18 1 1 0 0;put 28 16 G
    put 35 14 mm;put 36 15 m;put 40 14 m;d drum 38 17 3 2 0 1;put 46 18 mm;put 48 17 m;d net 50 14 2 2;put 54 14 mm;put 55 15 m;d pal 53 17 2 2 0 0;d ctn 34 17 2 2;d puddle 44 15 4 3;d shelf 41 18 4 1 2 3
    d carpet 58 14 15 5 0 3;d round 60 16 2 2 0 2;d sofa 66 14 4 1 0 0;d books 70 18 3 1 2;d tv 66 18 3 1 2;put 72 15 2;d plant 58 18 1 1 0 1;d rug 65 15 6 3 0 0
    put 12 10 G;put 48 11 g;put 66 11 G;put 45 16 G;put 72 10 e;put 1 10 e
    l 5 4 100 .7;l 17 4 120 .9 warm;l 31 4 120 .9 warm;l 48 4 180 1;l 66 4 150 .8 red;l 8 15 120 .8 white;l 25 15 120 .7;l 45 16 150 .5;l 66 16 130 .9 warm;l 20 9 110 .4 white;l 60 11 110 .5 red`, { move: 'sea', lx: .7 }],
  evi1: ['evidence', 58, 28, 'BLUE', `c 1 18 17 9;c 1 1 27 13;c 7 14 2 2;put 7 16 ..;put 7 17 DD;c 28 6 2 2;c 30 4 2 21;c 32 11 24 2;c 34 1 10 8;put 38 10 DD;put 38 9 ..;c 46 1 11 4;c 46 6 11 4;put 49 10 DD;down 45 3 DD;c 44 3 1 2;c 21 17 7 8;down 28 19 DD;c 29 19 1 2;c 34 15 9 5;down 32 17 DD;c 33 17 1 2;c 34 21 9 5;down 32 23 DD;c 33 23 1 2;c 46 16 11 10;put 50 13 ..;put 50 15 LL;c 50 14 2 1
    put 8 26 1;d marb 1 18 17 9 0 0;d mat 6 25 5 2 0 2;put 3 20 cccccccccccc;put 9 19 N;put 9 22 y;d bench 1 22 1 4 3 0 o;d bench 13 24 4 1 0 0 o;d plant 17 18 1 1 0 1;d plant 17 26 1 1 0 0;d cooler 1 18 1 1;d cab 13 18 3 1;d rope 5 23 3 1 0 1;d rope 11 22 4 1 0 1
    d desk 2 2 3 1 0 1 d;d desk 2 4 3 1 2 1 d;d desk 7 2 3 1 0 1 d;d desk 7 4 3 1 2 1 d;d desk 13 3 1 3 1 1 d;d desk 15 3 1 3 3 1 d;d desk 19 2 3 1 0 1 d;d desk 19 4 3 1 2 1 d;d desk 23 6 3 1 0 1 d;d desk 23 8 3 1 2 1 d;d desk 3 9 3 1 0 1 d;d desk 3 11 3 1 2 1 d;put 10 9 dl;put 14 9 dl;d wallset 10 10 7 1 2 4;put 10 11 dl;d cab 25 1 3 1;d plant 1 1 1 1 0 0;d coffee 19 13 2 1 2;d cab 21 13 4 1 2 0;d plant 27 13 1 1 0 0;put 17 1 a;put 1 7 a;d rug 11 6 1 1 0 1;d tv 9 1 5 1
    d planks 34 1 10 8 0 0;d rug 36 3 6 4 0 1;d boss 37 4 4 1 0 0;put 43 8 S;d books 34 1 4 1;put 41 1 a;d sofa 34 6 1 3 3 5;d plant 43 1 1 1 0 0;put 42 8 l
    d tiles 46 1 11 4 0 3;d table 50 2 3 1 0 2;d tiles 46 6 11 4 0 3;d table 51 7 3 1 0 2;d chair 56 9 1 1 0 0;put 47 7 g
    d tiles 21 17 7 8 0 1;d locker 21 17 6 1 0 0;d locker 21 24 5 1 2 0;d bench 22 19 4 1 0 0;d bench 22 22 4 1 0 0;put 27 23 h
    d bunk 34 15 1 2 0 0 b;d bunk 42 15 1 2 0 0 b;d mesh 37 15 1 5 1;d mesh 39 15 1 5 1;d stalls 40 15 1 1;d tiles 34 21 9 5 0 0;d stalls 34 21 6 2;d sink 40 25 3 1 2;d bunk 35 19 2 1 3 0 b
    d hazard 50 20 6 6;put 54 24 2;put 46 16 mm;d shelf 53 16 4 1 0 4;d shelf 46 18 1 5 3 4;put 48 25 m;d panel 46 25 2 1 2;d arrow 50 18 2 1 0
    put 23 11 h;put 17 7 h;put 12 13 h;put 30 14 h;put 31 20 G;put 20 10 G;put 40 6 G;put 5 13 G;put 48 21 G;put 34 12 G;put 54 12 e;put 2 14 e
    l 9 22 160 .8 white;l 6 4 130 .6 white;l 20 5 130 .6 white;l 10 10 120 .6;l 39 4 130 .9 warm;l 51 3 90 .8 white;l 51 7 90 .8 white;l 24 21 110 .6 white;l 31 14 130 .5 white;l 51 21 130 .7;l 38 17 90 .6`, { soft: 1, lx: .5 }],
  evi2: ['evidence', 66, 30, 'CONC', `c 1 1 12 10;c 13 5 2 2;c 15 1 50 14;c 1 13 12 16;c 5 11 2 2;c 13 24 2 2;down 14 24 DD;c 15 17 26 12;c 24 15 2 2;put 24 16 DD;c 43 17 22 12;c 41 21 2 2;down 42 21 DD;c 52 15 3 2;put 52 16 DDD
    w 32 1 1 8;w 32 9 20 1;w 51 1 1 9;put 40 9 LL;w 15 9 12 1;w 26 1 1 9;put 20 9 LL;w 1 20 12 1;put 6 20 LL
    put 2 2 1;d monitors 6 1 5 1;d mesh 8 6 5 1 0 1;d cab 1 10 3 1 2 0;d desk 9 3 3 1 0 1;d locker 9 10 4 1 2 0;put 5 8 G;d hazard 1 4 4 3
    d shelf 16 2 4 1 0 4;d shelf 22 2 3 1 0 4;d shelf 16 4 3 1 0 4;d shelf 21 4 4 1 0 4;d shelf 16 6 4 1 0 4;put 15 1 m;put 25 1 m;put 25 7 m;put 23 7 mm;d ctn 15 8 2 1;d mesh 27 9 5 1 0 1;d shelf 28 1 3 1 0 0;d shelf 31 3 1 4 1 4;d cart 28 5 2 1 0 1;d stain 28 7 3 2
    d steel 33 1 18 8 0 0;put 34 2 XX;put 34 3 XX;put 41 1 XXX;put 41 2 XXX;put 48 2 XX;put 48 3 XX;put 38 2 MM;put 38 3 MM;put 45 2 MM;put 45 3 MM;put 33 8 S;put 36 8 S;put 50 8 S;d zwall 33 1 5 1;d zwall 45 1 5 1;put 50 5 u;d count 44 8 3 1 2;d scale 47 8 1 1 2;d medal 39 4 5 5 0 3;put 47 6 G
    d uld 53 2 4 2 0 1;d net 59 2 2 2;d tarp 53 6 4 2 0 1;d tarp 59 6 4 2 0 2;d pal 63 1 2 2 0 0;put 62 11 m;put 63 12 mm;d lines 52 5 6 4;d lines 58 5 6 4;d drum 63 9 2 1 0 3
    put 19 10 a;put 38 10 a;put 8 19 a;d shelf 28 14 6 1 2 4;d shelf 36 14 5 1 2 4;d bench 45 14 3 1 2 0;d arrow 47 11 3 1;d stain 30 11 5 3;d cart 57 12 2 1 0 1
    d shelf 1 14 5 1 0 4;d shelf 1 16 5 1 0 4;d work 9 14 3 1;put 1 21 A;put 3 21 A;put 5 21 A;put 9 21 T;put 11 21 T;put 1 24 C;put 1 26 C;put 1 28 C;put 4 28 C;put 7 28 C;put 10 28 T;d table 5 24 3 2 0 2;d locker 12 25 1 3 1 3;put 10 23 g
    d tarp 16 19 5 2 0 0;d tarp 16 23 5 2 0 1;d tarp 24 19 5 2 0 2;d gen 23 24 3 2 0 0;d lines 15 18 7 4;d lines 15 22 7 4;d lines 23 18 7 4;put 30 27 mm;put 32 28 m;put 27 28 m;d shelf 33 17 7 1 0 4;d cab 35 28 5 1 2 0;put 38 20 mm;put 39 21 m;d drum 20 27 2 2 0 0;d fork 32 21 3 2 2;d stain 28 23 4 3;put 33 24 G
    put 48 17 f;d cab 56 17 6 1 0 0;d work 62 17 3 1 0 0;d drum 43 27 2 2 0 0;d hazard 58 23 7 6;put 62 27 2;d gas 43 18 1 1;d boiler 43 24 2 2;d ctn 49 23 2 2;d pipe 50 17 5 1 0 1;put 47 26 G;d lines 51 25 8 4
    put 30 12 G;put 49 12 g;put 63 14 e;put 1 13 e
    l 6 5 120 .7 white;l 20 5 120 .6;l 42 5 200 1;l 58 5 140 .6 white;l 35 12 140 .5;l 6 16 110 .6;l 6 24 120 .7;l 22 22 160 .6 white;l 36 21 110 .5;l 50 19 110 .8;l 58 25 150 .7 white`, { lx: .3 }],
  air1: ['airport', 64, 28, 'CONC', `c 1 1 14 10;c 7 11 2 2;c 17 1 46 13;c 1 13 17 3;c 1 18 16 9;put 6 16 ..;put 6 17 DD;c 19 18 22 9;c 29 14 2 3;put 29 17 DD;c 43 18 20 9;c 51 14 2 3;put 51 17 KK;c 15 5 1 2;down 16 5 DD
    put 2 9 1;d tiles 1 1 14 10 0 1;d locker 4 1 7 1 0 0 b;d locker 14 2 1 3 1 0 b;d bench 5 3 4 1 0 0 o;d bench 10 5 1 3 1 0 o;d sink 1 1 2 1;d plant 13 1 1 1 0 0;put 12 9 a;d cooler 14 7 1 1;d coffee 8 10 2 1 2;d mat 1 8 3 3 0 0
    d loop 19 3 15 5 0 0 c;d loop 39 2 14 5 0 0 c;d loop 45 9 12 4 0 0 c;d xray 36 9 3 2;d cart 34 2 1 2 1 1;d cart 54 2 2 1 0 1;d cart 57 2 2 1 0 1;d cart 57 5 2 1 0 1;put 24 11 m;put 25 12 mm;put 35 6 m;put 60 9 mm;put 61 10 m;put 59 12 a;put 32 11 a;put 18 11 a;d hazard 17 1 46 1;d arrow 36 4 2 1;d arrow 41 8 3 1 2;d lines 34 1 5 3;d desk 42 11 2 1 0 4 t;d stain 27 9 5 3;d fork 60 2 3 2
    put 17 13 h;put 27 9 h;put 37 7 h;put 50 8 h;put 57 8 h
    d pipe 9 13 8 1 0 1;d ctn 1 13 2 2;d trolley 11 14 2 1
    d shelf 1 18 4 1 0 4 s;d shelf 9 18 7 1 0 4 s;d shelf 1 21 5 1 0 4 s;d shelf 1 22 5 1 2 4 s;d shelf 9 22 5 1 0 4 s;put 8 25 mm;put 9 26 m;put 1 26 mm;put 13 20 a;d ctn 13 25 3 2;d table 5 24 2 1 0 3 t
    d tiles 19 18 22 9 0 2;d kitch 19 18 6 1;d fridge 25 18 1 1;d coffee 26 18 2 1;d long 21 22 6 1 0 0 t;d long 29 24 6 1 0 0 t;d long 30 21 5 1 0 0 t;d sofa 37 18 3 1 0 1 o;d tv 40 21 1 3 1;d plant 40 18 1 1 0 0;d plant 19 26 1 1 0 0;d plant 40 26 1 1 0 0;put 38 23 G;put 24 24 h
    put 36 13 y;d hazard 53 22 9 5;put 60 25 2;d uld 44 18 4 2 0 0;put 45 22 mm;put 46 23 m;d net 48 24 2 2;put 57 18 mm;d pal 60 18 2 2 0 0;d trolley 51 20 2 1;d stain 48 21 4 2;put 44 26 m
    put 21 10 G;put 43 7 G;put 55 13 G;put 55 21 G;put 61 13 e;put 2 15 e
    l 7 5 130 .8 white;l 26 5 170 .8 white;l 46 5 160 .8 white;l 50 11 120 .7;l 36 11 110 .6;l 8 22 130 .6;l 29 22 150 .8 warm;l 53 22 150 .6 white;l 60 5 90 .5`, { soft: 1, lx: .4 }],
  air2: ['airport', 66, 30, 'STEEL', `c 1 1 50 28;c 53 1 12 13;c 51 7 1 2;down 52 7 LL;c 53 17 12 12;c 51 22 1 2;down 52 22 DD;w 36 22 10 1;w 36 22 1 3
    put 3 27 1;d hazard 1 14 50 2;d arrow 6 14 3 1;d arrow 20 14 3 1;d arrow 34 14 3 1;d arrow 46 14 3 1;d stain 14 12 4 3;d stain 33 16 4 3
    d uld 3 3 5 3 0 0;d uld 9 2 5 3 0 1;d uld 4 7 4 3 0 2;put 9 6 mm;put 10 7 m;d net 14 6 2 2;put 12 9 a
    d uld 18 2 4 3 0 2;d net 23 3 2 2;d net 23 6 2 2;d pal 18 7 2 2 0 0;put 21 9 mm;put 21 10 m;put 28 5 a;d lines 17 1 9 11
    d uld 31 2 5 4 0 0;d uld 38 3 4 3 0 1;put 37 7 mm;put 32 8 m;put 41 8 mm;put 41 9 mm;put 31 10 mmm;put 31 11 mmm;put 45 11 a;d uld 45 2 4 3 0 2;put 49 8 mm;d drum 46 7 2 2 0 0
    d fork 9 11 3 2;d uld 8 18 5 3 0 2;d uld 3 20 4 3 0 0;put 14 20 m;put 13 21 mm;put 9 23 mm;put 9 24 mm;put 16 25 a;d net 5 25 2 2;put 11 26 mmm;put 11 27 mmm
    d uld 20 18 4 4 0 1;d uld 27 18 5 3 0 0;put 25 21 mm;d net 21 24 2 2;put 24 27 mm;put 28 25 a;put 31 22 mm;put 31 23 mm;d drum 18 27 2 2 0 1;put 33 27 m;d fork 32 25 3 2 2
    d xray 38 18 4 3;d uld 44 18 5 2 0 1;put 48 21 a;d desk 38 24 3 1 0 1;d cab 37 28 4 1 2 0;d monitors 42 23 4 1;put 48 24 mm;put 49 25 m;d trolley 45 26 2 1
    d steel 53 1 12 13 0 0;d zwall 54 1 10 1;put 55 3 XX;put 55 4 XX;put 60 3 XX;put 60 4 XX;put 57 8 MM;put 57 9 MM;d zwall 53 10 1 3 3;d count 62 7 3 1;put 64 11 u;d medal 57 4 3 3 0 3;d scale 53 13 1 1 2;d trolley 55 12 2 1;d strip 54 6 10 1
    d hazard 56 22 9 7;put 62 26 2;d locker 53 17 5 1 0 3;d gas 59 17 3 1;d gen 63 17 2 2 0 0;d stain 58 21 4 2;d ctn 53 26 2 3
    put 17 14 G;put 27 8 G;put 36 13 g;put 25 24 G;put 47 13 G;put 6 12 G;put 60 21 G;put 62 6 g;put 50 27 e;put 1 2 e;put 50 2 e
    l 7 5 160 .7 white;l 22 6 160 .7 white;l 37 6 170 .7 white;l 10 21 170 .7 white;l 26 21 170 .7 white;l 42 20 150 .7 white;l 59 6 180 1;l 60 24 140 .7;l 25 14 160 .4`],
  air3: ['airport', 92, 13, 'SLATE', `c 1 2 90 9;w 17 2 1 9;put 17 6 D;w 50 2 1 9;put 50 6 L;w 74 2 1 9;put 74 6 L
    w 88 2 3 1;w 88 10 3 1;w 90 3 1 2;w 90 8 1 2
    put 3 6 1;d hazard 1 3 5 7;d net 8 2 2 2;put 11 2 mm;d net 8 9 2 2;put 12 10 mm;d jump 13 2 4 1;d gas 14 10 2 1 2;put 12 5 e
    d grate 18 5 32 3;d uld 19 2 5 2 0 0;put 25 2 mm;d net 28 2 2 2;put 31 2 m;d uld 34 2 4 2 0 1;put 39 2 m;put 40 3 m;d jump 42 2 6 1;d jump 19 10 7 1 2;put 27 10 mm;d uld 30 9 5 2 0 2;put 36 10 m;d net 38 9 2 2;put 41 10 mm;put 44 9 mm;put 44 10 mm;put 24 6 G;put 34 7 G;put 44 5 g;put 48 2 a;put 48 10 a
    d steel 51 2 23 9 0 0;d zwall 53 2 20 1 0 1;d zwall 53 10 14 1 2 1;put 54 2 XX;put 54 3 XX;put 60 2 XXX;put 60 3 XXX;put 67 2 XX;put 67 3 XX;put 55 10 MM;put 60 10 MMM;put 66 10 M;d strip 53 6 20 1;put 71 10 u;put 64 6 g;d mesh 58 9 1 2 1;d mesh 64 9 1 2 1
    d carpet 75 2 13 9 0 1;d sofa 76 2 4 1 0 4;d round 82 2 2 2 0 1;d sofa 76 10 3 1 2 4;d bottles 80 10 3 1 2;d panel 87 2 1 1;d panel 87 10 1 1 2;put 89 4 d;put 89 8 d;put 86 6 2;put 82 6 B;d plant 75 10 1 1 0 1
    l 8 6 130 .6 red;l 26 6 150 .6 white;l 41 6 150 .6 white;l 62 6 200 1;l 80 6 130 .9 warm;l 87 6 90 .7 blue`, { move: 'sky' }],
  pri1: ['prison', 62, 30, 'CONC', `c 1 1 14 12;c 6 13 2 3;c 1 16 32 2;c 16 1 16 13;c 23 14 2 1;put 23 15 LL;c 31 16 2 8;c 34 1 27 11;c 40 12 2 3;put 40 15 ..;put 40 14 DD;c 33 16 28 2;c 1 20 14 9;put 8 18 ..;put 8 19 DD;c 17 20 13 9;put 22 18 ..;put 22 19 LL;c 33 22 2 2;down 34 22 LL;c 35 20 11 9;c 48 20 13 9;put 53 18 ..;put 53 19 KK
    put 2 9 1;d marb 1 1 14 12 0 0;d bench 1 3 1 4 3 0;d bench 12 7 1 4 1 0;d mat 1 8 3 3 0 0;put 5 4 ccccccccc;put 8 2 N;put 8 6 y;d cab 6 1 3 1;d plant 14 1 1 1 0 0;d plant 14 12 1 1 0 0;d rope 5 7 2 1 0 1;d rope 10 6 2 1 0 1;put 12 5 G
    d stain 12 16 4 2;d cart 26 16 2 1 0 0;d pipe 9 16 12 1 0 1;d bench 45 16 4 1 0 0
    d tiles 16 1 16 13 0 3;d booth 17 5 14 1;d tiles 17 1 14 3 0 1;d bunk 17 9 1 2 0 0;d bunk 19 9 1 2 0 0;d stalls 22 9 1 2;d mesh 21 9 1 5 1;d mesh 16 8 8 1;d table 26 9 4 1 0 2;put 31 12 a;d locker 27 13 4 1 2 3;put 28 7 G;d cooler 31 1 1 1
    d planks 34 1 27 11 0 0;d desk 35 2 3 1 0 0;d desk 40 2 3 1 0 0;d desk 36 7 3 1 2 0;put 41 7 dl;d wallset 35 6 9 1 2 4;d boss 51 4 4 1 0 2;d rug 49 3 8 5 0 0;d books 48 1 5 1;d books 54 1 4 1;d sofa 60 3 1 4 1 5;d cab 34 11 5 1 2 0;d plant 60 1 1 1 0 0;d plant 47 1 1 1 0 0;put 45 1 a;put 60 10 a;d conf 49 9 6 2 0 0;put 46 9 G
    d tiles 1 20 14 9 0 0;d stove 1 20 6 1;d fridge 11 20 1 1;d fridge 12 20 1 1;d prep 3 23 6 1;d kitch 3 24 6 1 2;d sink 1 28 5 1 2;d serve 12 23 1 5 1;put 11 28 a;d mop 14 20 1 1;put 9 26 G
    d steel 17 20 13 9 0 0;d shelf 17 20 4 1 0 4;d shelf 25 20 5 1 0 4;put 17 28 A;put 19 28 A;d locker 21 28 5 1 2 3;d table 21 24 4 2 0 2;put 29 27 g;d mesh 17 23 3 1;put 28 23 A
    d tiles 35 20 11 9 0 1;d bunk 36 20 1 2 0 2;d bunk 39 20 1 2 0 2;d bunk 42 20 1 2 0 2;d sink 35 28 3 1 2;d cab 39 28 4 1 2 0;d gas 45 20 1 1;d table 43 25 2 1 0 2;d cart 37 25 2 1 0 1
    put 49 20 mm;put 50 21 m;put 59 20 mm;d hazard 53 23 8 6;put 57 27 2;d monitors 55 20 3 1;d locker 48 23 1 4 3 3;put 52 24 g;d ctn 48 28 3 1;d stain 52 21 3 2
    put 60 17 e;put 1 17 e
    l 7 7 150 .7 white;l 24 4 130 .7 white;l 23 11 110 .5;l 38 5 120 .7;l 53 5 140 .9 warm;l 8 24 130 .8 white;l 23 24 130 .7;l 40 24 120 .8 white;l 55 24 130 .6 white;l 16 16 110 .4 white;l 46 16 120 .4 white`, { soft: 1 }],
  pri2: ['prison', 70, 36, 'CONC', `c 1 12 68 23;c 1 1 20 10;put 10 11 DD;c 23 1 23 10;put 33 11 DD;c 48 1 21 10;put 57 11 LL;w 58 28 11 7;c 59 29 10 6;put 58 32 K
    put 4 33 1;d mat 3 32 3 2;d lines 26 15 15 10 0 1
    put 2 3 E;put 5 3 E;put 8 3 E;put 13 2 E;put 16 2 E;put 3 8 Q;put 6 8 Q;put 11 8 Q;put 14 8 Q;d tiles 1 1 20 10 0 0;d pipe 1 1 11 1 0 1;d cart 9 5 2 1 0 0;d cart 15 5 2 1 0 0;d table 4 5 3 1 0 2;put 20 6 a;d drain 12 5 2 1;d puddle 12 6 3 2;d cart 18 9 2 1 0 0;put 12 10 G
    d tiles 23 1 23 10 0 1;d serve 26 1 10 1;d kitch 37 1 5 1;d long 25 4 7 1;d long 25 8 6 1;d long 35 4 8 1;d long 37 8 7 1;d cooler 45 1 1 1;put 45 6 a;d cart 23 2 1 2 3 1;put 34 6 G
    d steel 48 1 21 10 0 0;put 51 1 mm;put 52 2 m;put 55 1 mm;put 63 1 mm;put 64 2 m;d shelf 48 5 1 5 3 4;d shelf 58 1 4 1 0 0;put 50 9 A;put 53 10 A;d work 59 10 5 1 2 0;put 68 8 a;put 61 6 g;d mesh 54 5 1 4 1;d gen 65 4 3 2 0 0;d drum 67 1 2 1 0 1
    d tower 1 12 3 3;d tower 66 13 3 3;d bleach 27 13 13 2;d bench 24 17 1 3 3 0;d bench 24 22 1 3 3 0;d weights 10 15 2 1;d weights 13 15 2 1;d weights 11 18 2 1;d mat 9 14 8 6 0 0;d mesh 8 13 1 8 1;d weights 14 18 2 1
    d table 45 15 2 2 0 2;d table 50 17 2 2 0 2;d table 45 20 2 2 0 2;d table 51 21 2 2 0 2;d round 55 15 2 2 0 0;d mesh 43 13 1 4 1;d mesh 43 20 1 5 1;put 60 19 mm;put 61 20 m;d pal 63 22 2 2 0 0;d uld 60 24 5 2 0 2
    put 1 25 a;put 14 23 mm;put 15 24 m;d ctn 18 27 3 2;d gen 10 28 3 2 0 2;d net 21 29 2 2;d cart 31 28 2 1 0 0;d cart 34 31 2 1 0 0;put 46 28 mm;put 47 29 m;d pal 41 29 2 2 0 0;d drum 51 30 3 2 0 3;d bench 36 27 4 1 0 0;d plant 1 21 1 1 0 0;d stain 24 29 5 3;d stain 54 24 5 3;d puddle 44 24 4 2
    d tiles 59 29 10 6 0 3;put 66 33 2;d desk 61 30 3 1 0 1;d locker 65 29 3 1 0 3;put 64 32 G;d hazard 65 32 4 3
    put 20 22 G;put 34 20 G;put 53 13 g;put 57 22 G;put 27 32 G;put 67 18 e;put 2 17 e;put 50 34 e
    l 10 5 150 .6 white;l 34 5 150 .7 white;l 58 5 160 .7;l 34 20 200 .8 white;l 12 17 120 .5;l 49 18 150 .5;l 3 14 90 .7 white;l 67 15 90 .7 white;l 20 28 140 .4;l 48 29 140 .4;l 63 32 110 .8`, { soft: 1 }],
  pri3: ['prison', 86, 30, 'SLATE', `c 1 1 15 11;c 7 12 2 2;c 1 14 84 2;c 18 1 24 11;put 28 13 ..;put 28 12 DD;c 44 1 19 11;put 52 13 ..;put 52 12 DD;c 65 1 20 11;put 73 13 ..;put 73 12 LL;c 1 18 24 11;put 11 16 ..;put 11 17 DD;c 27 18 25 11;put 38 16 ..;put 38 17 DD;c 54 18 31 11;put 66 16 ..;put 66 17 LL
    put 2 2 1;put 5 4 E;put 8 3 E;put 11 4 E;put 14 3 E;put 5 9 E;put 10 9 E;put 13 8 E;d puddle 6 6 4 3;d cart 3 8 2 1 0 0;d pipe 5 1 10 1 0 1;d rubble 12 10 3 2
    d rubble 18 14 4 2;d puddle 36 14 5 2;d pipe 40 14 14 1 0 2;d rubble 59 14 3 2;d cart 78 14 2 1 0 1;d stain 48 14 4 2;d arch 25 14 1 1;d arch 62 15 1 1
    d tiles 18 1 24 11 0 3;d stove 19 1 7 1;d sink 28 1 5 1;d prep 20 4 7 1;d kitch 20 5 7 1 2;d stove 31 5 5 1;d prep 31 6 5 1 2;d serve 41 2 1 6 1;d fridge 36 1 1 1;d shelf 18 11 5 1 2 3;d rubble 36 9 4 2;d drain 28 8 2 1;put 40 11 r;d puddle 24 8 4 3
    d boiler 45 2 3 3;d boiler 50 1 3 3;d boiler 56 2 3 3;d pipe 44 1 19 1 0 0;d pump 60 5 2 2;d gen 45 8 3 2 0 1;d pipe 62 6 1 5 1 0;d stain 49 6 5 3;d drum 60 10 2 2 0 1;put 56 11 r;put 53 8 G;d rubble 45 11 4 1
    d shelf 67 2 5 1 0 1;d shelf 74 2 6 1 0 1;d shelf 67 5 4 1 0 1;d shelf 76 5 5 1 0 1;d shelf 67 8 6 1 0 1;d cab 82 1 3 1 0 1;d table 77 8 3 1 0 3;put 84 9 a;d rubble 72 4 2 3;d ctn 82 6 2 2;d stain 74 9 3 2
    d bunk 2 18 1 2 0 0;d bunk 5 18 1 2 0 1;d bunk 8 18 1 2 0 0;d mesh 1 21 9 1;d bunk 14 18 1 2 0 0;d bunk 17 18 1 2 0 0;d bunk 21 18 1 2 0 1;d mesh 14 21 10 1;d bunk 2 27 1 2 2 0;d bunk 6 27 1 2 2 0;d mesh 1 25 7 1;d bunk 14 27 1 2 2 0;d bunk 18 27 1 2 2 1;d mesh 12 25 9 1;d rubble 9 26 3 2;put 23 28 r;d puddle 10 22 5 2;put 11 23 G
    d tiles 27 18 25 11 0 2;d long 30 20 7 1;d long 41 20 8 1;d long 29 24 8 1;d long 42 25 7 1;d serve 30 28 8 1 2;d rubble 39 26 3 2;d rubble 48 22 3 2;put 51 27 a;put 44 22 g;d puddle 31 21 4 2;d bench 50 18 1 3 1 0
    put 57 19 mm;put 58 20 m;put 63 18 mm;d fork 56 25 3 2;d tarp 62 25 5 2 0 1;d pal 55 22 2 2 0 0;d work 74 18 6 1;d drum 81 18 2 2 0 1;d hazard 78 20 7 5;d lines 69 18 10 5 0 1;put 79 22 2;put 76 22 f;put 72 26 g;d gas 83 27 2 1 2;d ctn 77 27 3 2;d stain 70 24 5 3;put 61 22 G;d gen 82 25 2 2 0 0
    put 30 14 G;put 55 15 G;put 76 14 g;put 83 14 e;put 2 15 e;put 45 15 e
    l 8 6 130 .5;l 29 5 160 .6 white;l 53 5 150 .7 red;l 75 6 150 .5;l 12 23 160 .5 white;l 39 23 160 .6;l 70 22 180 .7 white;l 80 23 100 .7 red;l 22 14 120 .4;l 60 14 120 .4`],
};
for (const [k, [, w, h, fl, s]] of Object.entries(LEVELS)) { if (!s) continue; const D = FURNI[k] = { l: [], at: new Set(), g: [] }; PLANS['lv_' + k] = [plot(w, h, s, D)]; FLOORS_X[k] = fl; }
