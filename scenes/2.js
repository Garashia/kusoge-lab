/* 02 — 物理・衝突・3D表示 */
(() => {
'use strict';
const { scene, chara, pic, W, H, SM, MD, LG, XL, XXL, room, put } = KL;
const grass = () => KL.tileTex('.');

scene('floor-fall', { d3: true, goal: '城まで 走れ！', a: 'もがく', b: '', demo: 'u420', shot: 24 }, g => {
  const w = KL.world3(g, { z: -6, run: .11 }); let falling = 0, gone = false; g.bgm('field');
  const trees = [[-5, 2], [6, 5], [-8, 11], [5, 15], [-4, 20], [9, 24], [-9, 28], [7, -2]];
  g.update = () => {
    if (g.bug && w.z > 5 && !falling) { falling = 1; g.sfx('fall'); g.bgm(null); }
    if (falling) { falling++; w.vy = Math.min(.42, w.vy + .012); w.y -= w.vy; w.pose = 'fall'; w.yaw += .01 + (g.in.ah ? .1 : 0); if (falling === 150) g.aruaru(); if (falling % 200 === 0) g.sfx('fall'); }
    else { w.step(); if (w.z > 24 && !gone) { gone = true; w.still = true; g.bgm('win'); g.clear(); } }
  };
  g.draw = () => {
    const deep = falling ? Math.min(1, falling / 60) : 0;
    w.cam(falling ? { eye: [w.x - 2.4 * deep, w.y + 2.3 - 5.6 * deep, w.z - 4.2], at: [w.x, w.y + 1.1 + deep * 1.6, w.z], fog: [60, 200, '#d0ecff'] } : {});
    const { r } = w; r.ground(-60, -30, 60, 5.6, grass()); r.ground(-60, 5.6, 60, 60, grass()); r.ground(-1.2, -30, 1.2, 60, KL.tileTex('='), .02);
    if (falling) for (const [x, z] of [[-22, -20], [20, 0], [-14, 24], [26, 30]]) r.box(x, -6, z, 7, 6, 7, KL.tileTex('e'));
    for (const [x, z] of trees) KL.tree3(r, x, z); KL.castle3(r, 0, 34); if (!falling) KL.disc(r, w.x, w.z, .4, .03); w.me(); r.end(g);
    if (falling) { g.text('高度 ' + Math.round(w.y * 9) + 'm', 160, 14, { size: LG, align: 'center', outline: '#103050' }); if (falling > 260) g.text('（底は ありません）', 160, 212, { align: 'center', outline: '#103050' }); }
    else { g.text('▼ 王の城　のこり ' + Math.max(0, Math.round(30 - w.z)) + 'm', 160, 10, { align: 'center', outline: '#103050', color: '#ffe35a' }); }
  };
  return function* () { yield () => falling > 200 || g.done === 'clear'; if (g.done === 'clear') yield* g.say('城に ついた！ 床は だいじだ。'); };
});

scene('invisible-wall', { d3: true, goal: 'あの山へ 行け！', a: '押す', demo: 'u640', shot: 70 }, g => {
  const w = KL.world3(g, { z: -4, run: .1 }); let bumps = 0, pop = 0; g.bgm('field');
  if (g.bug) w.solids.push([0, 0, 9, 80, 9, .4, 0]);
  const net = KL.tex('net', 16, 16, p => { p.r(0, 0, 16, 1, '#ff2a2a'); p.r(0, 0, 1, 16, '#ff2a2a'); for (let i = 0; i < 16; i += 2) for (let j = i % 4 ? 0 : 1; j < 16; j += 4) p.dot(i, j, '#ff6a6a'); });
  g.update = () => { w.step(); if (w.hit) { bumps++; if (bumps % 26 === 1) { g.sfx('bump'); pop = 16; } if (bumps === 260) g.aruaru(); } if (pop) pop--; if (w.z > 26) { if (!g.done) g.bgm('win'); g.clear(); } };
  g.draw = () => {
    w.cam(); const { r } = w; r.ground(-80, -30, 80, 90, grass()); for (let i = 0; i < 9; i++) { const x = (i - 4) * 14; r.face([[x - 12, 0, 74], [x + 12, 0, 74], [x + (i % 3), 15 + i * 7 % 11, 76]], i % 2 ? '#5a7a9a' : '#6a8aaa', null, 1); r.face([[x - 2.6, 12 + i * 7 % 11 * .8, 73.9], [x + 2.6, 12 + i * 7 % 11 * .8, 73.9], [x + (i % 3), 15.2 + i * 7 % 11, 75.8]], '#ffffff', null, 1); }
    for (const [x, z] of [[-6, 4], [7, 7], [-9, 14], [9, 18], [-5, 24]]) KL.tree3(r, x, z);
    r.box(2.6, 0, 8, .12, 1.4, .12, '#7a4a20'); r.box(2.6, 1.1, 7.9, 2.4, .9, .1, { s: '#d8b078', f: '#d8b078', b: KL.tex('sgn', 80, 28, p => { p.r(0, 0, 80, 28, '#e8c890'); p.r(0, 0, 80, 2, '#a87848'); p.r(0, 26, 80, 2, '#a87848'); p.x.fillStyle = '#5a3010'; p.x.font = '16px DotGothic16'; p.x.textBaseline = 'top'; p.x.fillText('山→自由', 8, 6); }), fit: true });
    r.sprite(-1.6, 0, 11.5, 1.2, 1, KL.texOf('chest', pic('chest'))); if (g.done === 'aruaru') r.face([[-12, 0, 8.7], [12, 0, 8.7], [12, 7, 8.7], [-12, 7, 8.7]], net, [[0, 80], [280, 80], [280, 0], [0, 0]], 1.1);
    KL.disc(r, w.x, w.z, .4); w.me(); r.end(g);
    g.text('「見える場所には ぜんぶ行ける！」', 160, 8, { align: 'center', outline: '#103050', color: '#ffe35a' }); if (pop) g.text('ゴンッ', 186, 74 - pop, { size: LG, outline: '#a01020' });
    if (g.bug && bumps > 90) g.text('進んだ距離 0m ／ 走った時間 ' + KL.mmss(bumps), 160, 216, { align: 'center', outline: '#103050' });
  };
  return function* () { };
});

scene('wall-tunnel', { d3: true, goal: 'ターボで 1位をとれ！', a: 'ターボ', demo: 'w50 A w400', shot: '212' }, g => {
  const r = KL.r3(); let x = 0, z = 0, v = .22, yaw = 0, turbo = 0, out = 0, crash = 0, time = 0, over = 0, roll = 0; g.bgm('race');
  const wall = KL.tex('kerb', 32, 32, p => { p.r(0, 0, 32, 32, '#f4f4f4'); for (let i = -32; i < 32; i += 16) p.poly([[i, 32], [i + 8, 32], [i + 40, 0], [i + 32, 0]], '#e02030'); });
  const road = KL.tex('road', 64, 32, p => { p.r(0, 0, 64, 32, '#565a64'); p.r(31, 0, 3, 18, '#f0f0e0'); p.r(0, 0, 3, 32, '#e0e0e0'); p.r(61, 0, 3, 32, '#e0e0e0'); });
  g.update = () => {
    if (!over) time++;
    if (g.in.a && !turbo) { turbo = 1; g.sfx('boom'); g.shake(20, 2); }
    if (turbo) v = Math.min(.95, v + .03);
    if (!crash) { x = KL.clamp(x + g.in.x * .08, out ? -30 : -3.2, out ? 30 : 3.2); yaw += (g.in.x * .2 - yaw) * .2; z += v; }
    if (z > 46.6 && !out && !crash) { if (g.bug && turbo) { out = 1; g.sfx('warp'); } else { crash = 1; z = 46.6; g.sfx('hit'); g.shake(20, 5); } }
    if (crash) { crash++; if (crash > 30) { yaw += (Math.PI / 2 - yaw) * .08; x += Math.min(.4, (crash - 30) * .01); } if (x > 26 && !over) { over = 1; g.bgm('win'); g.clear(); } }
    if (out) { out++; roll = Math.sin(out / 9) * .12; if (z > 112 && !over) { over = 1; g.bgm('fanfare'); } if (over) { over++; v *= .97; if (over === 50) g.aruaru(); } }
  };
  g.draw = () => {
    const side = Math.sin(yaw), fw = Math.cos(yaw); r.begin({ eye: [x - side * 6, 2.7, z - fw * 6], at: [x + side * 3, .9, z + fw * 3], sky: out ? ['#101018', '#30304a'] : ['#3a9af0', '#d8f0ff'], fog: [40, 90, out ? '#30304a' : '#d8f0ff'] });
    r.ground(-60, -20, 60, 47, grass()); r.ground(-4, -20, 4, 47, road, .02, 8); r.ground(4, 39, 60, 47, '#565a64', .02);
    for (let i = -10; i < 38; i += 6) for (const s of [-1, 1]) r.box(s * 4.4, 0, i, .4, 1, 5.6, wall); r.box(28, 0, 47.6, 66, 2.2, .5, wall);
    r.box(0, 1.2, 47.2, 3.4, 1.6, .1, { s: '#ffd23c', b: KL.tex('arrow', 32, 16, p => { p.r(0, 0, 32, 16, '#ffd23c'); p.poly([[4, 6], [18, 6], [18, 2], [29, 8], [18, 14], [18, 10], [4, 10]], '#181818'); }), fit: true });
    const t = time * .2; for (const [c, o] of [['#2a6ae0', 7], ['#30b060', 12]]) { const d = o + t; KL.car(r, d < 43 ? (o === 7 ? -1.6 : 1.6) : d - 43, 0, Math.min(43, d), d < 43 ? 0 : Math.PI / 2, c); }
    if (out || g.bug) { for (let i = 0; i < 5; i++) r.box(i * 9 - 18, -3 - i % 2 * 3, 70 + i * 8, 3, 3, 3, '#50506a'); for (let i = -4; i < 4; i++) r.box(i + .5, 0, 112, 1, .06, 2, i % 2 ? '#fff' : '#111'); r.box(-4.4, 0, 112, .3, 5, .3, '#ddd'); r.box(4.4, 0, 112, .3, 5, .3, '#ddd'); r.box(0, 4.2, 112, 9, 1.2, .2, { s: '#e60012', b: KL.tex('goal', 40, 12, p => { p.r(0, 0, 40, 12, '#e60012'); p.map(['.###..###...##..#...', '#....#...#.#..#.#...', '#.##.#...#.####.#...', '#..#.#...#.#..#.#...', '.###..###..#..#.####'], { '#': '#fff' }, 10, 4); }), fit: true }); }
    if (!g.bug) { r.box(24, 0, 39, .3, 5, .3, '#ddd'); r.box(24, 0, 47, .3, 5, .3, '#ddd'); r.box(24, 4, 43, .2, 1.2, 8, '#e60012'); }
    KL.car(r, x, 0, z, yaw, '#e8302a', { roll }); if (turbo && z < 120) for (const a of [-.4, .4]) r.box(x + a, .3, z - 1.9 - (g.t % 3) * .2, .25, .25, .9, g.t % 4 < 2 ? '#ffe35a' : '#ff7a2a'); r.end(g);
    if (!over || crash) g.text((out ? 1 : 3) + '位', 12, 10, { size: XL, color: '#ffe35a', outline: '#201000' }); g.text('0:0' + (time / 60).toFixed(2), 308, 12, { align: 'right', outline: '#000' });
    if (out && !over) g.text('コースの 外です', 160, 60, { align: 'center', size: LG, color: '#ff6a5a', outline: '#fff' });
    if (over > 20 && out) { g.win(40, 40, 240, 76, 'black'); g.text('1位　0:0' + (time / 60).toFixed(2), 160, 50, { size: LG, align: 'center', color: '#ffe35a' }); g.text('コースレコード 更新！！', 160, 84, { align: 'center' }); }
    if (crash && crash < 40) g.text('ガシャン！', 160, 70, { size: XL, align: 'center', outline: '#a01020' });
  };
  return function* () { };
});

scene('phantom-hit', { goal: '敵の剣を よけろ！', a: 'ジャンプ', demo: 'l60 w300', ok: 'l60 w500', shot: 6 }, g => {
  const rows = [...Array(11).fill(' '.repeat(20)), 'gggggg~~~~~ggggggggg', 'eeeeee~~~~~eeeeeeeee', ...Array(2).fill('e'.repeat(20))];
  const p = KL.side(g, rows, { x: 70, y: 176, bg: 'dusk', scroll: false }); let swing = 0, n = 0, hp = 300, fly = 0, box = 0; g.bgm('battle'); 
  g.update = () => {
    if (fly) { fly--; p.x = Math.max(12, p.x - 1.4); } else p.step(); if (box) box--;
    if (swing) { swing++; if (swing === 18) { g.sfx('slash'); n++; if (g.bug) { g.sfx('hit'); g.shake(16, 4); g.flash('#ff2a2a', 8); hp = Math.max(0, hp - 99); fly = 40; box = 70; if (n === 3) g.aruaru(); } else if (n === 3) g.clear(); } if (swing > 50) swing = 0; }
  };
  p.above = () => {
    const ex = 262; KL.shadow(g, ex, 176, 40); g.img(pic('knight'), ex, 177, { anchor: 'foot', flip: true });
    const a = swing && swing < 18 ? -2.4 : swing ? -2.4 + Math.min(1, (swing - 18) / 6) * 2.6 - .2 : -1.2; g.img(pic('sword'), ex - 22 + Math.cos(a - 1.57) * 0, 142, { anchor: 'mid', rot: swing >= 18 ? -1.7 : -.5 });
    if (swing > 17 && swing < 28) for (let i = 0; i < 12; i++) { const q = 1.9 + i * .16; g.rect(ex - 14 + Math.cos(q) * 40, 146 + Math.sin(q - 1.4) * 40, 4, 4, '#fff'); }
    g.rect(p.x, 206, ex - 30 - p.x, 2, '#fff'); g.rect(p.x, 202, 2, 10, '#fff'); g.rect(ex - 30, 202, 2, 10, '#fff'); g.text('きょり ' + ((ex - 30 - p.x) / 32).toFixed(1) + 'm', Math.max(70, (p.x + ex - 30) / 2), 212, { align: 'center', outline: '#000' });
    if (box) { g.c.globalAlpha = .28; g.rect(4, 40, 296, 138, '#ff1a2a'); g.c.globalAlpha = 1; for (const [x, y, w, h] of [[4, 40, 296, 2], [4, 176, 296, 2], [4, 40, 2, 138], [298, 40, 2, 138]]) g.rect(x, y, w, h, '#ff1a2a'); g.text('← 剣の 当たり判定 →', 160, 48, { align: 'center', outline: '#a00010' }); g.text('99', p.x + 4, p.y - 60, { size: XL, align: 'center', color: '#ffe35a', outline: '#a00010' }); }
    else if (!g.bug && swing > 18) g.text('よけた！', p.x, p.y - 46, { align: 'center', outline: '#205020' });
    g.text('HP', 10, 10, { outline: '#000' }); g.gauge(32, 14, 110, 8, hp / 300, '#4ae06a');
  };
  g.draw = p.draw; return function* () { while (true) { yield 60; swing = 1; yield 60; } };
});

scene('no-hit', { goal: 'スライムを 斬れ！', a: '斬る', demo: 'A*20/34', shot: 10 }, g => {
  const rows = [...Array(11).fill(' '.repeat(20)), 'g'.repeat(20), ...Array(3).fill('e'.repeat(20))];
  const p = KL.side(g, rows, { x: 118, y: 176, scroll: false }); let cut = 0, n = 0, hp = 3, my = 100, hurt = 0, touch = 90; g.bgm('battle');
  g.update = () => {
    p.step(g.in.x, false); p.x = KL.clamp(p.x, 12, 142); if (hurt) hurt--; if (cut) cut--;
    if (g.in.a && cut < 6 && hp) { cut = 22; g.sfx('slash'); if (p.x > 90 && p.dir > 0) { n++; if (!g.bug) { hp--; g.sfx('hit'); g.shake(8, 2); if (!hp) { g.bgm('win'); g.clear(); } } else { if (n % 2 === 0) g.sfx('miss'); if (n === 7) g.aruaru(); } } }
    if (g.bug && --touch < 0) { touch = 130; my = Math.max(1, my - 33); hurt = 24; g.sfx('hit'); p.vx = -3; }
  };
  p.above = () => {
    const lunge = touch < 12 ? (12 - touch) * 2 : 0;
    if (hp) g.img(KL.slime('#3a8af0'), 190 - lunge, 177, { anchor: 'foot', scale: 3 }); else KL.boom(g, 190, 150, 40, g.t - g.doneAt);
    if (cut) { const a = KL.lerp(-.6, 2, 1 - cut / 22); g.img(pic('sword'), p.x + 6 + Math.sin(a) * 34, p.y - 14 - Math.cos(a) * 34, { anchor: 'mid', rot: a, scale: 1.6 }); if (cut > 8 && p.x > 90) g.text(g.bug ? 'スカッ' : 'ズバッ！', 190, 78, { size: LG, align: 'center', color: g.bug ? '#c8d8f0' : '#ffe35a', outline: '#203050' }); }
    if (hurt) g.text('33', p.x, p.y - 50, { size: LG, align: 'center', color: '#ff5a4a', outline: '#fff' });
    if (g.bug && n > 4) { const x = p.x - p.dir * 24; g.c.globalAlpha = .5; g.rect(x - 7, p.y - 22, 14, 10, '#ff1a2a'); g.c.globalAlpha = 1; g.text('↑ここが 剣の判定', Math.max(80, x + 6), p.y + 2, { align: 'center', outline: '#a00010' }); }
    g.text('斬った ' + n, 12, 10, { outline: '#000' }); g.text('当たった ' + (g.bug ? 0 : 3 - hp), 12, 30, { outline: '#000', color: '#ffe35a' }); g.gauge(200, 16, 100, 7, my / 100, '#4ae06a'); g.gauge(150, 100, 80, 5, hp / 3, '#ff4a4a');
  };
  g.draw = p.draw; return function* () { };
});

scene('stuck-corner', { goal: 'コインを ひろって 帰れ！', a: 'もがく', demo: 'r109 u44 w20 d30 l30 r30 u30 d30 l30 A*4/40', ok: 'r109 u44 w10 d50 l100', shot: 60 }, g => {
  const rows = ['TTTTTTTTTTTTTTTTTTTT', 'TRRRRRR....RRRRRRR.T', 'TRRRRRR....RRRRRRR.T', 'TWOWDWO....WOWWDWO.T', 'T....=.........B...T', 'T..,.=........BB..,T', 'T....==========B...T', 'T..,..........=....T', 'T....,....,...=....T', 'T=============....,T', 'T..................T', 'T.....,......,.....T', 'T..,..........,....T', 'T..................T', 'TTTTTTTTTTTTTTTTTTTT'];
  rows[4] = 'T....=.......B.B...T'; rows[5] = 'T..,.=.......B.B..,T'; rows[6] = 'T....========B=B...T';
  const t = KL.town(g, rows, { x: 86, y: 156, dir: 'r' }); let got = false, stuck = 0, gat = 0, night = 0; g.bgm('town'); t.quiet = true;
  t.npcs.push({ x: 60, y: 100, who: 'girl', solid: false }, { x: 250, y: 176, who: 'old' }); g.trace = () => [t.x | 0, t.y | 0, stuck];
  g.update = () => {
    if (got && g.bug) { stuck++; t.free = false; const m = Math.abs(g.in.x) + Math.abs(g.in.y) > .3 || g.in.a; t.walking = m; if (m) { if (Math.abs(g.in.x) > .3) t.dir = g.in.x > 0 ? 'r' : 'l'; else if (Math.abs(g.in.y) > .3) t.dir = g.in.y > 0 ? 'd' : 'u'; t.x = 232 + (g.t % 4 < 2 ? 1 : 0); if (g.t % 14 === 0) { g.sfx('bump'); gat = 12; } } if (gat) gat--; if (stuck === 260) g.aruaru(); night = KL.clamp((stuck - 300) / 200, 0, .6); }
    else t.step();
    if (!got && t.y < 104 && Math.abs(t.x - 232) < 14) { got = true; g.sfx('coin'); t.x = 232; }
    if (!g.bug && got && t.y > 150) g.clear();
  };
  const girl = t.npcs[0];
  t.above = () => { if (!got) g.img(pic('coin'), 232, 84 + Math.sin(g.t / 9) * 2, { anchor: 'mid' }); if (gat) g.text('ガッ', t.x + 22, t.y - 40, { outline: '#a01020', size: LG }); if (night) { g.c.globalAlpha = night; g.rect(0, 0, W, H, '#0a0a3a'); g.c.globalAlpha = 1; } if (stuck) g.text('はさまって ' + KL.mmss(stuck), 160, 218, { align: 'center', outline: '#000' }); };
  g.draw = t.draw;
  return function* () { yield () => stuck > 60; girl.walking = true; girl.dir = 'r'; while (girl.x < 180) { girl.x += 1; yield; } girl.walking = false; yield* g.say('……なにを しているの？', '村むすめ', { auto: 70, noskip: true }); girl.dir = 'l'; girl.walking = true; while (girl.x > 30) { girl.x -= 1.2; yield; } girl.walking = false; };
});

scene('physics-launch', { d3: true, goal: '小さな箱に のれ！', a: 'ジャンプ', demo: 'u60 A w600', shot: 30 }, g => {
  const w = KL.world3(g, { z: -3, run: .07, camDist: 4 }); let up = 0, alt = 0, on = 0; g.bgm('town');
  g.update = () => {
    if (!up && !on) { w.step(); const near = Math.abs(w.x) < .75 && w.z > -.62; if (near && w.z < .7) { w.y = Math.min(.35, w.y + .08); if (w.y >= .35) { if (g.bug) { up = 1; g.sfx('boom'); g.shake(20, 5); g.bgm(null); } else { on = 1; g.bgm('win'); g.clear(); } } } }
    if (up) { up++; alt = up < 40 ? up * .7 : alt * 1.026 + .4; w.y = Math.min(60, alt); w.yaw += .13; w.pose = 'fall'; if (up === 90) g.bgm('space'); if (alt > 1e5) alt = 1e5 + (up % 100); if (alt >= 1e5 && !g.done) g.aruaru(); }
    if (on) { w.pose = 'idle'; w.x *= .8; w.z *= .8; }
  };
  g.draw = () => {
    const k = KL.clamp(Math.log10(Math.max(1, alt)) / 5, 0, 1), sky = k < .55 ? [KL.mix('#4aa4f0', '#1a4ab0', k / .55), KL.mix('#d0ecff', '#5aa4f0', k / .55)] : [KL.mix('#1a4ab0', '#02020c', (k - .55) / .45), KL.mix('#5aa4f0', '#0a0a24', (k - .55) / .45)];
    w.cam(up ? { eye: [w.x + 1.5, w.y - .3, w.z - 4], at: [w.x, w.y + .9, w.z], sky, fog: [40, 160, sky[1]] } : {}); const { r } = w;
    r.ground(-60, -30, 60, 60, grass()); for (const [x, z] of [[-5, 3], [5, 6], [-7, 10], [8, -1]]) KL.tree3(r, x, z);
    r.box(0, 0, 0, 1, .35, 1, KL.tileTex('X')); w.me(); r.end(g);
    if (up) {
      const drift = (n, s, im, o) => { const y = ((alt < 1e5 ? up * s : up * s * .1) + n * 97) % 340 - 60; g.img(im, (n * 131) % 300, y, o); };
      if (k > .3 && k < .62) for (let i = 0; i < 5; i++) { const y = (up * 9 + i * 70) % 340 - 60; g.rect((i * 83) % 260, y, 70, 12, '#fff'); g.rect((i * 83) % 260 + 14, y - 9, 40, 12, '#fff'); }
      if (k > .7) for (let i = 0; i < 40; i++) g.rect(i * 73 % 320, (i * 47 + up * (.4 + i % 3 * .3)) % 240, 1 + i % 2, 1 + i % 2, '#fff');
      if (k > .62 && k < .9) drift(1, 4, pic('ufo'), { scale: 2 });
      if (k > .93) { g.img(KL.memo('moon', () => KL.mk(80, 80, p => { p.el(40, 40, 38, 38, '#e8e4c8'); p.el(28, 30, 9, 8, '#c8c4a4'); p.el(52, 50, 12, 10, '#c8c4a4'); p.el(50, 22, 5, 4, '#c8c4a4'); })), 226, 22); g.img(KL.memo('earth', () => KL.mk(320, 60, p => { p.el(160, 190, 260, 186, '#2f7be0'); p.el(90, 40, 60, 16, '#4aa050'); p.el(230, 34, 50, 12, '#4aa050'); p.el(160, 24, 60, 4, '#fff'); })), 0, 184); }
      g.text('高度 ' + (alt < 1000 ? Math.round(alt) + 'm' : Math.round(alt / 1000) + 'km'), 160, 12, { size: LG, align: 'center', outline: '#102040' }); const at = alt < 200 ? '' : alt < 1500 ? '雲の うえ' : alt < 12000 ? '飛行機と おなじ高さ' : alt < 1e5 ? '成層圏' : '宇宙'; g.text(at, 160, 38, { align: 'center', color: '#ffe35a', outline: '#102040' });
    } else g.text('箱の高さ：35センチ', 160, 12, { align: 'center', outline: '#103050' });
  };
  return function* () { yield () => g.done; yield 40; yield* g.say(g.bug ? '……箱に のっただけなのに。' : '箱に のれた！ 見晴らしが\n35センチ よくなった。'); };
});

scene('jitter-platform', { goal: 'リフトで 向こう岸へ！', a: 'ジャンプ', demo: 'r56 w160 r56 w160', ok: 'r56 w110 r90', shot: '176' }, g => {
  const rows = [...Array(10).fill(' '.repeat(20)), 'gggggg       ggggggg', 'eeeeee       eeeeeee', 'eeeeee       eeeeeee', 'eeeeeeLLLLLLLeeeeeee', 'e'.repeat(20)];
  const p = KL.side(g, rows, { x: 34, y: 160, bg: 'hell', scroll: false }), lift = { x: 116, y: 160, w: 40, dx: 0 }; p.lifts.push(lift); let on = 0, miss = 0, burn = 0; g.bgm('boss'); g.trace = () => [p.x | 0, p.y | 0, lift.x | 0];
  g.update = () => {
    if (burn) { burn--; if (!burn) { Object.assign(p, { x: 34, y: 160, vy: 0, vx: 0, dead: false }); lift.x = 116; on = 0; } return; }
    if (p.lift && p.x > 100) on++;
    lift.dx = 0; if (on > 14) { const to = KL.clamp(lift.x + 1.75, 116, 188); lift.dx = to - lift.x; lift.x = to; }
    p.step(); if (p.lift === lift && !g.bug) p.x += lift.dx;
    if (p.y > 205 && !burn) { burn = 60; miss++; p.dead = true; g.sfx('zap'); if (miss === 2) g.aruaru(); } if (p.x > 226 && p.y < 164) { if (!g.done) g.bgm('win'); g.clear(); }
  };
  p.above = () => { if (p.lift && g.bug && on > 14) { p.y += g.t % 4 < 2 ? -2 : 0; g.text('ガタガタ', p.x, p.y - 46, { align: 'center', outline: '#000' }); } g.text('ミス × ' + miss, 312, 8, { align: 'right', outline: '#000' }); if (burn) g.text('ジュッ', p.x, 176, { size: LG, align: 'center', color: '#ffe35a', outline: '#a02010' }); else if (g.bug && on > 40) g.text('リフトだけが 渡りました', 160, 40, { align: 'center', outline: '#000' }); };
  g.draw = p.draw; return function* () { };
});

scene('z-fighting', { d3: true, goal: '名画を 鑑賞しろ！', a: '見る', demo: 'u70 A w30 l40 r60 A*10/40', shot: 80 }, g => {
  const w = KL.world3(g, { z: -5, run: .055, camDist: 3.4, camH: 1.9, fog: null, sky: ['#2a2430', '#2a2430'] }); let seen = 0; g.bgm('town'); w.solids.push([0, 0, 1.6, 14, 4, .4, 0], [-5, 0, -4, .4, 4, 14, 0], [5, 0, -4, .4, 4, 14, 0]);
  const art = [KL.tex('art1', 64, 48, p => { p.r(0, 0, 64, 48, '#2a4a3a'); p.el(50, 10, 7, 7, '#f0d890'); p.x.drawImage(KL.slime('#5ac8f0'), 18, 20); p.r(0, 42, 64, 6, '#7a5a34'); }), KL.tex('art2', 48, 64, p => { p.r(0, 0, 48, 64, '#6a2a34'); p.x.drawImage(chara('king', 'd'), 0, 0, 18, 24, 3, 8, 42, 56); })];
  const wall = KL.tex('gallery', 32, 32, p => { p.r(0, 0, 32, 32, '#e8dcc0'); for (let i = 0; i < 32; i += 8) p.r(i, 0, 4, 32, '#d8c8a4'); });
  const plate = (x, y, wd, ht, t) => { const { r } = w; r.box(x, y - .12, 1.36, wd + .24, .12, .1, '#c89a30'); r.box(x, y + ht, 1.36, wd + .24, .12, .1, '#c89a30'); r.box(x - wd / 2 - .06, y, 1.36, .12, ht, .1, '#c89a30'); r.box(x + wd / 2 + .06, y, 1.36, .12, ht, .1, '#c89a30');
    if (!g.bug) { r.face([[x - wd / 2, y, 1.36], [x + wd / 2, y, 1.36], [x + wd / 2, y + ht, 1.36], [x - wd / 2, y + ht, 1.36]], t, [[0, t.h], [t.w, t.h], [t.w, 0], [0, 0]], 1.05); return; }
    // two surfaces at the same depth: whoever wins the rounding error gets the pixel
    const n = 12; for (let i = 0; i < n; i++) { const a = y + ht * i / n, b = y + ht * (i + 1) / n, skew = Math.sin(i * 1.7 + w.x * 3.1 + w.z * 5.3) * .012, s2 = Math.cos(i * 2.3 + w.x * 4.7) * .012; r.face([[x - wd / 2, a, 1.4 + skew], [x + wd / 2, a, 1.4 + s2], [x + wd / 2, b, 1.4 - skew], [x - wd / 2, b, 1.4 - s2]], t, [[0, t.h * (1 - i / n)], [t.w, t.h * (1 - i / n)], [t.w, t.h * (1 - (i + 1) / n)], [0, t.h * (1 - (i + 1) / n)]], 1.05); } };
  g.update = () => { w.step(); w.x = KL.clamp(w.x, -4, 4); w.z = KL.clamp(w.z, -7, .8); };
  g.draw = () => { w.cam({ at: [w.x, 1.5, w.z + 1] }); const { r } = w; r.ground(-6, -12, 6, 2, KL.tileTex('w')); r.face([[-6, 0, 1.4], [6, 0, 1.4], [6, 6.4, 1.4], [-6, 6.4, 1.4]], wall, [[0, 102], [192, 102], [192, 0], [0, 0]], 1); plate(-1.2, 1.2, 2.4, 1.8, art[0]); plate(2.2, 1, 1.5, 2, art[1]); for (const x of [-2.6, .4]) { r.box(x, 0, .5, .1, .8, .1, '#d8b040'); } r.box(-1.1, .7, .5, 3, .05, .05, '#b02030'); w.me({ unarmed: true, cape: null }); r.end(g); };
  return function* () { while (true) { yield () => g.in.a; seen++; if (g.bug) { yield* g.say(['巨匠の 傑作『ほほえむスライム』だ。\n……壁紙の柄が 前に出てくる。', 'ちかづくと ちらつく。\nはなれても ちらつく。', '（目が つかれてきた）'][(seen - 1) % 3]); if (seen === 1) g.aruaru(); } else { yield* g.say('巨匠の 傑作『ほほえむスライム』だ。\n見ていると 心が なごむ。'); g.clear(); } } };
});

scene('geometry-pop', { d3: true, goal: '街を 駆けぬけろ！', a: 'ブレーキ', demo: 'w700', ok: 'r36 w210 l20 w400', shot: 4 }, g => {
  const r = KL.r3(); let x = 0, z = 0, v = .28, crash = 0, miss = 0; g.bgm('race'); g.trace = () => [x.toFixed(1), z | 0, miss];
  const bld = [0, 1, 2].map(i => KL.tex('bld' + i, 32, 32, p => { p.r(0, 0, 32, 32, ['#a86a5a', '#6a7a9a', '#b0a070'][i]); for (let a = 3; a < 32; a += 10) for (let b = 4; b < 32; b += 10) p.r(a, b, 6, 6, (a + b + i) % 3 ? '#ffe8a0' : '#3a4460'); }));
  const far = g.bug ? 9 : 70, wide = g.bug ? 15 : 90, gaps = [1, 1, 0, -1, 1, 0], obs = i => ({ z: 26 + i * 24, gap: gaps[i % 6] });
  g.update = () => {
    if (g.t < 82) return; if (crash) { if (--crash === 0) { z -= 5; } return; }
    x = KL.clamp(x + g.in.x * .11, -3, 3); z += g.in.ah ? v * .5 : v;
    for (let i = 0; i < 90; i++) { const o = obs(i); if (Math.abs(o.z - z) < 1.2 && Math.abs(x - o.gap * 2.4) > 1.5) { crash = 50; miss++; g.sfx('hit'); g.shake(20, 6); g.flash('#fff', 8); if (miss === 2) g.aruaru(); x = o.gap * 2.4; z += 6; } }
    if (!g.bug && z > 82) { if (!g.done) g.bgm('win'); g.clear(); }
  };
  g.draw = () => {
    const cz = crash ? z - 6 : z; r.begin({ eye: [x * .7, 2.6, cz - 5], at: [x * .85, 1.2, cz + 4], sky: ['#8ab8e0', '#dce8f0'], fog: [40, 90, '#dce8f0'] }); r.ground(-40, cz - 8, 40, cz + 90, '#b8c0b0'); r.ground(-4.4, cz - 8, 4.4, cz + 90, KL.tex('road2', 64, 32, p => { p.r(0, 0, 64, 32, '#565a64'); p.r(21, 0, 2, 16, '#f0f0e0'); p.r(42, 0, 2, 16, '#f0f0e0'); }), .02, 7.3);
    for (let i = Math.floor(cz / 8) - 1; i < cz / 8 + 12; i++) { const bz = i * 8 + 4; if (bz - cz > wide) continue; for (const s of [-1, 1]) r.box(s * 9, 0, bz, 7, 6 + (i * 7 + s * 3 & 7), 7, bld[(i + s + 9) % 3], 6); }
    for (let i = 0; i < 90; i++) { const o = obs(i); if (o.z < cz - 3 || o.z - cz > far) continue; for (const l of [-1, 0, 1]) if (l !== o.gap) { if (i % 2) { r.box(l * 2.4, .3, o.z, 2.2, 2.6, 4, { s: '#f0c030', t: '#fff', b: '#e0a020' }); r.box(l * 2.4, 1.6, o.z - 2.02, 1.9, .9, .05, '#28344a'); } else r.box(l * 2.4, 0, o.z, 2.3, 2.4, 1, KL.wallTex()); } }
    if (crash) KL.man(r, 'hero', x * .3, 0, cz + .5, 0, 'down', 0, { unarmed: true }); else KL.man(r, 'hero', x, 0, cz, 0, 'run', g.t, { unarmed: true }); r.end(g);
    g.text(Math.round(cz) + 'm', 12, 10, { size: LG, outline: '#203040' }); g.text('激突 ' + miss + '回', 308, 12, { align: 'right', outline: '#203040', color: '#ffe35a' }); if (crash) g.text('ドゴォ！', 160, 70, { size: XL, align: 'center', outline: '#a01020' }); if (g.bug && miss && !crash) g.text('見えるのは 9m先まで', 160, 216, { align: 'center', outline: '#203040' });
  };
  return function* () { };
});
})();
