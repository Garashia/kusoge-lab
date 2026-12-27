/* 07 — 性能・描画・オンライン */
(() => {
'use strict';
const { scene, chara, pic, W, H, SM, MD, LG, XL, XXL, room, put } = KL;
const grass = () => KL.tileTex('.');

scene('low-fps', { goal: 'UFOを 撃ちおとせ！', a: '撃つ', demo: 'l20 A*4/20 r60 A*10/20 l60 A*20/20', ok: 'A*60/9', shot: 20 }, g => {
  let x = 160, t = 0, dead = 0, miss = 0, kills = 0; const shots = [], foes = [], bul = [], booms = [], stars = Array.from({ length: 50 }, () => [g.rnd(W), g.rnd(H), g.rnd(1, 3)]); g.bgm('race');
  g.update = () => {
    if (g.t < 82) return; t++; if (g.bug) g.every = t < 110 ? 1 : t < 160 ? 6 : 16 + (t >> 5) % 3 * 4; if (dead) dead--; else x = KL.clamp(x + g.in.x * 2.6, 14, 306); if (g.in.a && !dead) { shots.push([x, 196]); g.sfx('shot'); }
    if (t % 34 === 10) foes.push({ x: g.bug ? g.rnd(30, 290) : 160 + Math.sin(t) * 60, y: -10, k: g.rnd(6) }); for (const f of foes) { f.y += .7; f.x += Math.sin(t / 22 + f.k) * 1.4; if (g.bug && t % 46 === Math.floor(f.k) * 7) for (let i = -1; i < 2; i++) bul.push([f.x, f.y, i * .7 + (x - f.x) / 130, 1.9]); }
    for (const s of shots) { s[1] -= 5; const f = foes.find(q => !q.d && Math.abs(q.x - s[0]) < 17 && Math.abs(q.y - s[1]) < 12); if (f) { f.d = 1; s[1] = -99; booms.push([f.x, f.y, 0]); kills++; g.sfx('boom'); if (!g.bug && kills === 5) { g.bgm('win'); g.clear(); } } } for (const b of bul) { b[0] += b[2]; b[1] += b[3]; if (!dead && Math.abs(b[0] - x) < 6 && Math.abs(b[1] - 206) < 8) { dead = 60; miss++; b[1] = 999; booms.push([x, 204, 0]); g.sfx('boom'); g.shake(10, 4); } } for (const b of booms) b[2]++;
    const live = (list, ok) => list.splice(0, list.length, ...list.filter(ok)); live(foes, f => !f.d && f.y < 250); live(shots, s => s[1] > -20); live(bul, b => b[1] < 250); live(booms, b => b[2] < 34); if (g.bug && t === 430) g.aruaru();
  };
  g.draw = () => {
    g.rect(0, 0, W, H, '#080a20'); for (const s of stars) g.rect(s[0], (s[1] + t * s[2] * .5) % H, 1, s[2], '#9aa8e0'); for (const s of shots) { g.rect(s[0] - 1, s[1], 3, 10, '#ffe35a'); } for (const f of foes) g.img(pic('ufo'), f.x, f.y, { anchor: 'mid', scale: 1.2 }); for (const b of bul) { g.rect(b[0] - 3, b[1] - 3, 6, 6, '#ff4a7a'); g.rect(b[0] - 1, b[1] - 1, 2, 2, '#fff'); } for (const b of booms) KL.boom(g, b[0], b[1], 30, b[2]); if (!dead) g.img(pic('ship'), x, 208, { anchor: 'mid' });
    const fps = Math.round(60 / g.every); g.win(236, 6, 78, 36, 'black'); g.text(fps, 280, 9, { size: LG, align: 'right', color: fps < 15 ? '#ff5a4a' : '#5af08a' }); g.text('FPS', 308, 17, { size: SM, align: 'right' }); g.text('撃墜 ' + kills, 10, 8, { outline: '#000' }); g.text('被弾 ' + miss, 10, 28, { outline: '#000', color: '#ff9a8a' }); if (g.bug && t > 170 && t < 330) g.text('敵が 3体 出ると こうなります', 160, 120, { align: 'center', outline: '#000' });
  };
  return function* () { };
});

scene('frame-dependent-speed', { goal: '240fpsを 体験しろ！', a: '性能アップ', b: 'ジャンプ', demo: 'w30 A w80 A w80 A w400', ok: 'A w20 A w20 A r140', shot: 60 }, g => {
  const list = [30, 60, 120, 240]; let i = 0, clock = 0, over = 0, long = 0; const rows = [...Array(11).fill(' '.repeat(20)), 'g'.repeat(20), ...Array(3).fill('e'.repeat(20))], p = KL.side(g, rows, { x: 30, y: 176, scroll: false }), mob = [{ x: 120, v: 1, who: 'girl' }, { x: 180, v: -1.3, who: 'man' }, { x: 230, v: .8, who: 'old' }, { x: 90, v: 1.6, c: '#e8503a' }]; let lim = 60 * 60; g.bgm('field');
  g.speed = () => g.bug ? [.4, 1, 3, 9][i] : 1; let acc = 0;
  const tick = () => { clock++; if (lim > 0) lim--; for (const m of mob) { m.x += m.v; if (m.x < 20 || m.x > 300) m.v *= -1; } p.step(g.in.x, g.in.b || g.bug && i === 3 && clock % 60 === 0); if (g.bug && i === 3 && Math.abs(g.in.x) < .2) { p.x += p.dir * 1.2; if (p.x > 300 || p.x < 20) p.dir *= -1; } };
  g.update = () => { if (g.in.a && g.t > 82 && i < 3) { i++; g.sfx('coin'); g.flash('#fff', 5); if (g.bug) g.bgm('field', { rate: [.5, 1, 2, 4][i] }); } acc += g.speed(); while (acc >= 1) { acc--; tick(); } if (i === 3) long++; if (g.bug && long === 200) g.aruaru(); if (!g.bug && i === 3 && p.x > 220) { if (!g.done) g.bgm('win'); g.clear(); } };
  p.below = () => { const a = clock / 260; g.rect(0, 0, W, 176, '#0c103400'); const dark = g.bug && i > 1 ? Math.max(0, -Math.cos(a)) * .6 : 0; if (dark) { g.c.globalAlpha = dark; g.rect(0, 0, W, 176, '#0c1034'); g.c.globalAlpha = 1; } g.rect(160 + Math.sin(a) * 140 - 10, 110 - Math.cos(a) * 90 - 10, 20, 20, '#ffe35a'); g.img(KL.tile('H'), 0, -99); };
  p.above = () => {
    const sp = g.speed(); for (const m of mob) { const f = Math.floor(clock / 7) % 2; for (let k = sp > 2 ? 3 : 0; k >= 0; k--) m.who ? g.img(chara(m.who, m.v > 0 ? 'r' : 'l', f), m.x - m.v * k * sp * 1.4, 177, { anchor: 'foot', alpha: k ? .25 : 1 }) : g.img(KL.slime(m.c), m.x - m.v * k * sp * 1.4, 177 - Math.abs(Math.sin(clock / 12)) * 14, { anchor: 'foot', alpha: k ? .25 : 1 }); }
    g.win(6, 6, 150, 56, 'black'); g.text('設定 ' + list[i] + 'fps', 16, 12, { color: '#5af08a' }); g.text('速さ ×' + sp, 16, 36, { color: sp > 2 ? '#ff6a5a' : '#fff' }); g.text('制限時間', 312, 8, { size: SM, align: 'right', outline: '#204060' }); g.text(Math.ceil(lim / 60), 312, 20, { size: XL, align: 'right', color: lim < 1200 ? '#ff5a4a' : '#fff', outline: '#204060' }); if (i === 3) g.text(g.bug ? '世界が はやすぎる！' : 'なめらか！', 160, 206, { align: 'center', outline: '#000', color: '#ffe35a' }); else g.text('Ａで 性能の いい設定に', 160, 206, { align: 'center', outline: '#000' });
  };
  g.draw = p.draw; return function* () { yield () => lim <= 0; g.bgm('lose'); g.over = () => g.text('TIME UP', 160, 96, { size: XXL, align: 'center', color: '#ff4a3a', outline: '#fff' }); };
});

scene('stutter', { goal: 'なわとびを 3回 とべ！', a: 'とぶ', demo: 'A*30/70', ok: 'w83 A*8/90', shot: 10 }, g => {
  let y = 0, vy = 0, n = 0, trip = 0, fall = 0, hitch = 0, rope = 0, note = 0; g.bgm('town');
  g.update = () => {
    rope = (g.t % 90) / 90; if (vy || y) { y = Math.max(0, y + vy); vy = y ? vy - .3 : 0; } if (fall) fall--; if (note) note--; if (g.in.a && y === 0 && !fall) { vy = 5; g.sfx('jump'); }
    if (g.bug && g.t > 100) { const k = g.t % 90; if (k === 60) { hitch = 1; g.every = 1e9; } if (k === 6 && hitch) { g.every = 1; g.skipped = 9; hitch = 0; note = 40; } }
    if (g.t > 100 && g.t % 90 === 0) { if (y > 8) { n++; g.sfx('coin'); if (n === 3) { if (!g.bug) g.bgm('win'); g.clear(); } } else { fall = 50; trip++; g.sfx('hit'); g.shake(10, 3); if (trip === 3) g.aruaru(); } }
  };
  g.draw = () => {
    KL.backdrop(g, 'day'); g.rect(0, 180, W, 60, '#d8b47a'); g.rect(0, 180, W, 3, '#e8c890'); const a = rope * Math.PI * 2, ry = Math.cos(a), back = Math.sin(a) > 0, line = () => { for (let i = 0; i <= 40; i++) { const u = i / 40, bow = Math.sin(u * Math.PI); g.rect(62 + u * 196, 164 + ry * bow * 46 - (ry < 0 ? bow * 36 : 0), 5, 3, '#e8302a'); } }; if (back) line();
    for (const [x, d, who] of [[48, 'r', 'girl'], [272, 'l', 'man']]) { KL.shadow(g, x, 204, 26); g.img(chara(who, d, Math.floor(rope * 2)), x, 206, { anchor: 'foot', scale: 2 }); } KL.shadow(g, 160, 208, 36); fall ? g.img(chara('hero', 'r'), 160, 196, { anchor: 'mid', scale: 3, rot: 1.5 }) : g.img(chara('hero', 'd', y > 0 ? 1 : 0), 160, 210 - y * 1.6, { anchor: 'foot', scale: 3 }); if (!back) line();
    g.win(8, 6, 134, 46, 'paper'); g.text('とべた　 ' + n + '回', 18, 11, { color: '#2a1a10' }); g.text('ころんだ ' + trip + '回', 18, 31, { color: '#c01020' }); if (note && g.bug) { g.text('カクッ', 160, 60, { size: XL, align: 'center', color: '#c8e0ff', outline: '#203060' }); } if (fall) g.text('ビタン！', 230, 90, { size: LG, align: 'center', color: '#ff5a4a', outline: '#fff' }); if (g.bug && trip > 1) g.text('なわが 下にくる 直前だけ 止まる', 160, 218, { align: 'center', outline: '#5a3010' });
  };
  return function* () { };
});

scene('leak-model', { goal: '敵を たおしまくれ！', a: '撃つ', demo: 'A*150/8', shot: 40 }, g => {
  const foes = [], junk = [], shots = []; let kills = 0, t = 0, flip = 1, slow = 0; g.bgm('battle'); const spawn = () => { const a = g.rnd(6.28); const d = g.rnd(.35, 1); foes.push({ x: 160 + Math.cos(a) * 150 * d, y: 140 + Math.sin(a) * 90 * d, c: g.pick(['#3a8af0', '#e8603a', '#4ab84a', '#c04ad0']) }); };
  g.update = () => {
    if (g.t < 60) return; const lag = g.bug ? 1 + junk.length / 80 : 1; if (g.bug) g.every = Math.min(20, Math.round(1 + junk.length / 24)); slow += 1 / lag; if (g.in.a && foes.length) { const f = foes.filter(q => !q.d).sort((a, b) => Math.hypot(a.x - 160, a.y - 125) - Math.hypot(b.x - 160, b.y - 125))[0]; if (f) { f.d = 1; kills++; flip = f.x > 160 ? 1 : -1; g.sfx('shot'); shots.push([f.x, f.y, 6]); if (g.bug) for (let i = 0; i < 3; i++) junk.push([f.x + g.rnd(-22, 22), f.y + g.rnd(-14, 14), i, g.rnd(6), kills]); else if (kills === 20) { g.bgm('win'); g.clear(); } if (g.bug && kills === 45) g.aruaru(); } }
    if (slow < 1) return; slow--; t++; if (t % 5 === 0 && foes.length < 24) spawn(); for (const f of foes) { const dx = 160 - f.x, dy = 125 - f.y, d = Math.hypot(dx, dy); if (d > 24) { f.x += dx / d * .9; f.y += dy / d * .9; } } for (let i = foes.length - 1; i >= 0; i--) if (foes[i].d) foes.splice(i, 1);
  };
  g.draw = () => {
    KL.paint(g, room('.', '.')); for (const [x, y, k, r, n] of junk) { if (k === 0) g.img(pic('skeleton'), x, y, { anchor: 'mid', scale: .55, rot: r }); else if (k === 1) g.img(pic('coin'), x, y, { anchor: 'mid' }); else g.text(n * 7 + 40, x, y, { size: SM, align: 'center', color: '#ffe35a', outline: '#5a2a00' }); } for (const f of foes) g.img(KL.slime(f.c), f.x, f.y + 8, { anchor: 'foot', scale: .9 }); g.img(chara('hero', flip > 0 ? 'r' : 'l', (g.t >> 3) % 2), 160, 138, { anchor: 'foot', scale: 1.5 }); for (const s of shots) if (s[2]-- > 0) { for (let i = 0; i < 10; i++) g.rect(KL.lerp(160, s[0], i / 10), KL.lerp(122, s[1], i / 10), 5, 3, '#fff6a0'); }
    const n = junk.length; g.win(6, 6, 308, 46, 'black'); g.text('たおした数 ' + kills, 14, 11); g.text('かたづけ忘れ ' + n + '個', 306, 11, { align: 'right', color: '#ff9a8a' }); g.text('メモリ', 14, 33, { size: SM }); g.rect(54, 34, 180, 9, '#333'); g.rect(54, 34, Math.min(180, n * .9 + 14), 9, n > 120 ? '#ff4a4a' : n > 50 ? '#ffb030' : '#5af08a'); g.text(Math.round(60 / g.every) + 'fps', 306, 31, { align: 'right', color: g.every > 4 ? '#ff5a4a' : '#5af08a' });
  };
  return function* () { };
});

scene('shader-placeholder', { d3: true, goal: '赤い宝石を とれ！', a: 'とる', demo: 'u150 A*8/60', ok: 'r32 u150 A*4/60', shot: 60 }, g => {
  const w = KL.world3(g, { z: -4, run: .08 }), err = KL.tex('err', 16, 16, p => { p.r(0, 0, 16, 16, '#ff2af0'); p.r(0, 0, 8, 8, '#6a0070'); p.r(8, 8, 8, 8, '#6a0070'); }), M = m => g.bug ? err : m; let got = null, tries = 0; g.bgm('town'); w.solids.push([0, 0, 9, 30, 5, .5]); const gems = [[-2.4, '青い', '#2a6aff'], [0, '緑の', '#2ac85a'], [2.4, '赤い', '#ff2a3a']];
  g.update = () => { w.step(); w.z = Math.min(w.z, 3); };
  const near = () => gems.find(q => Math.abs(q[0] - w.x) < 1 && w.z > 1.8);
  g.draw = () => {
    w.cam(); const { r } = w; r.ground(-40, -20, 40, 40, M(grass()), 0, g.bug ? 10 : 16); for (const [x, z] of [[-6, 3], [6.4, 4], [-8, 8], [8, 9]]) { if (g.bug) { r.box(x, 0, z, 2.6, 4, .1, err, 12); } else KL.tree3(r, x, z); } r.box(-3.5, 0, 9, 6, 3, 3, M(KL.tileTex('W')), g.bug ? 14 : 10); r.box(-3.5, 3, 9, 6.8, 1.4, 3.6, M(KL.tileTex('R')), g.bug ? 14 : 10); r.box(4, 0, 10, 5, 4, 3, M(KL.tileTex('#')), g.bug ? 14 : 10);
    for (const q of gems) { r.box(q[0], 0, 4, .9, .9, .9, M('#c8c0b0'), 6); if (got === q) continue; r.push(); r.tr(q[0], 1.35 + Math.sin(g.t / 20 + q[0]) * .06, 4); r.ry(g.t / 30); r.rz(.78); r.rx(.6); r.box(0, -.22, 0, .44, .44, .44, g.bug ? err : q[2], 20); r.pop(); } KL.man(r, 'king', 4.6, 0, 3, -2.4, 'idle', g.t, g.bug ? { ...KL.CASTK, mat: err } : KL.CASTK); w.me(g.bug ? { mat: err } : {}); const at = gems.map(q => r.at(q[0], 2.1, 4)); r.end(g);
    const n = near(); if (n && !g.box) { const p = at[gems.indexOf(n)]; if (p) g.text('▼', p[0], p[1] - 14, { size: LG, align: 'center', outline: '#000' }); } g.text('赤い宝石を とってまいれ', 160, 8, { align: 'center', outline: '#000', color: '#ffe35a' });
  };
  return function* () { while (true) { yield () => g.in.a && near() && !g.box; w.still = true; w.speed = 0; w.pose = 'idle'; const q = near(); got = q; g.sfx('coin'); const right = !g.bug && q[1] === '赤い'; if (right) { g.bgm('win'); yield* g.say('おお、まさに 赤い宝石！\nみごとじゃ！', '王さま'); g.clear(); return; } tries++; g.sfx('bad'); const c = g.bug ? ['青い', 'みどりの', '黄色い'][(tries - 1) % 3] : q[1]; yield* g.say('それは ' + c + '宝石じゃ。\n見れば わかるであろう？', '王さま'); if (g.bug) { g.aruaru(); yield* g.say('（ぜんぶ 同じ色に 見える……）'); } got = null; w.still = false; } };
});
KL.CASTK = { body: '#c02a3a', legs: '#8a1a28', skin: '#f2bd8e', hair: '#e8e8e8', beard: '#f4f4f4' };

scene('missing-texture', { d3: true, goal: '王さまの 話をきけ！', a: 'つぎへ', demo: 'A*20/60', shot: 60 }, g => {
  const r = KL.r3(); let who = 0, talk = 0; g.bgm('town'); const wall = KL.tileTex('%');
  const face = () => {
    const bob = Math.sin(g.t / 30) * .012, jaw = g.box && g.box.shown < [...g.box.text].length ? Math.abs(Math.sin(g.t / 4)) * .07 : .005, y = 1.4 + bob, look = Math.sin(g.t / 50) * .015; r.push(); r.tr(0, y, 0); const hair = who ? '#e8b830' : '#e8e8e8', skin = '#f2bd8e';
    if (!g.bug) { r.box(0, .0, 0, .44, .46, .42, skin); r.box(0, .36, -.02, .48, .14, .46, hair); r.box(0, .17, .22, .06, .09, .05, '#e0a878'); if (!who) r.box(0, -.1, .17, .34, .2, .12, '#f4f4f4'); else for (const x of [-.24, .24]) r.box(x, -.3, 0, .1, .7, .3, hair); }
    for (const x of [-.11, .11]) { r.box(x, .2, .17, .1, .1, .1, '#ffffff'); r.box(x + look, .225, .222, .045, .05, .02, who ? '#2a8a5a' : '#2a4a8a'); r.box(x + look, .237, .234, .022, .026, .012, '#080810'); r.box(x, .325, .21, .13, .025, .04, hair); }
    r.box(0, .085, .19, .19, .032, .05, '#fffdf0'); r.box(0, .045 - jaw, .19, .17, .032, .05, '#fffdf0'); for (let i = -2; i < 3; i++) r.box(i * .038, .086, .216, .006, .03, .004, '#a8a090'); if (g.bug) r.box(0, .05 - jaw * .6, .13, .12, .02, .1, '#d8506a'); else r.box(0, .06 - jaw, .205, .2, .03 + jaw, .02, '#8a2030');
    r.box(0, .5, 0, .5, .08, .46, '#ffd23c'); for (const [a, b] of [[-.21, .2], [0, .2], [.21, .2], [-.21, -.2], [.21, -.2]]) r.box(a, .58, b, .08, .12, .05, '#ffd23c'); r.box(0, .51, .235, .07, .06, .02, '#e02a3a'); r.pop();
  };
  g.draw = () => { r.begin({ eye: [Math.sin(g.t / 160) * .4, 1.66, 2.15], at: [0, 1.3, 0], sky: ['#201428', '#201428'], fov: 1.3 }); r.ground(-6, -6, 6, 4, KL.tileTex('c')); r.box(0, 0, -3, 12, 6, .3, wall, 12); for (const x of [-1.9, 1.9]) r.box(x, 0, -2.4, .4, 5, .4, '#c8b88a'); r.box(0, 0, -.6, 1.4, 2.4, .2, '#8a5a18'); r.box(0, .2, -.48, 1.1, 2.05, .05, '#2c1a3a'); KL.man(r, who ? 'girl' : 'old', 0, 0, 0, 0, 'idle', g.t, { ...(who ? {} : KL.CASTK), beard: null, headless: true }); face(); r.end(g); };
  return function* () {
    yield* g.say('よくぞ まいった、勇者よ。\nわしの 顔を よく見よ。', '王さま'); if (g.bug) g.aruaru(); yield* g.say(g.bug ? 'この目が ウソを ついている\nように 見えるか？' : 'この しわの 数だけ\n国を 思ってきた。', '王さま'); yield* g.cut(() => { who = 1; }); yield* g.say(g.bug ? 'お父さま、勇者さまが\nおびえて いますわ。' : 'お父さま、勇者さまが\nてれて いますわ。', '姫'); g.clear(); while (true) { yield* g.cut(() => { who = 1 - who; }); yield* g.say(g.bug ? 'どうした？ 顔色が わるいぞ。' : 'たのんだぞ、勇者よ。', who ? '姫' : '王さま'); }
  };
});

scene('rubberband', { d3: true, goal: 'ゴールまで 走れ！', a: 'ダッシュ', demo: 'u900', shot: 14 }, g => {
  const w = KL.world3(g, { z: 0, run: .13, sky: ['#3ab0e8', '#e8f8ff'], fog: [24, 60, '#e8f8ff'] }); let pull = 0, pulls = 0, from = 0, best = 0, at = 0; g.bgm('race'); const pals = [{ x: -2, z: 5, who: 'ally', n: 'sora_99' }, { x: 2, z: 9, who: 'girl', n: 'みるく' }, { x: 3.4, z: 3, who: 'red', n: 'KING' }], end = 32;
  g.update = () => {
    if (pull) { pull--; w.z = KL.lerp(from, Math.max(0, from - at), Math.min(1, (20 - pull) / 8)); w.pose = 'run'; return; } w.step(); w.x = KL.clamp(w.x, -1.2, 1.2); best = Math.max(best, w.z); const limit = [12, 20, 26, 30.6][Math.min(3, pulls)]; if (g.bug && w.z > limit) { pull = 20; from = w.z; at = [9, 15, 21, 26][Math.min(3, pulls)]; pulls++; g.sfx('zap'); if (pulls === 4) g.aruaru(); } if (w.z > end) { w.z = end; w.still = true; if (!g.done) g.bgm('win'); g.clear(); }
    if (g.t % 70 === 0 && g.bug) for (const p of pals) { p.z = g.rnd(2, 28); p.x = g.pick([-3.4, -2.2, 2.2, 3.4]); p.pose = g.pick(['T', 'run', 'fall']); } else if (!g.bug) for (const p of pals) p.z = Math.min(31, p.z + .05);
  };
  g.draw = () => {
    w.cam(pull ? { eye: [w.x, 2.5, w.z - 4.4 + pull * .1], at: [w.x, 1, w.z] } : {}); const { r } = w; r.ground(-60, -20, 60, 80, KL.tileTex('s')); r.ground(-4, -20, 4, 80, '#e87a4a', .02); for (const x of [-4, -1.4, 1.4, 4]) r.ground(x - .06, -20, x + .06, 80, '#ffffff', .03); for (let i = 0; i < 6; i++) { r.box(4.6, 0, i * 6, .08, .9, .08, '#fff'); r.box(-4.6, 0, i * 6, .08, .9, .08, '#fff'); } r.box(-4.4, 0, end + .6, .3, 4, .3, '#fff'); r.box(4.4, 0, end + .6, .3, 4, .3, '#fff'); r.box(0, 3.4, end + .6, 9, 1, .2, '#e60012'); for (let i = -4; i < 4; i++) r.box(i + .5, .03, end + .6, 1, .02, 1, i % 2 ? '#fff' : '#111');
    for (const p of pals) KL.man(r, p.who, p.x, 0, p.z, 0, g.bug ? p.pose || 'run' : 'run', g.t, { unarmed: true }); KL.disc(r, w.x, w.z, .4, .05); if (pull) for (let k = 1; k < 4; k++) KL.man(r, 'hero', w.x, 0, w.z + k * 1.2, 0, 'run', g.t - k * 4, { unarmed: true }); w.me({ unarmed: true }); const tags = pals.map(p => [p.n, r.at(p.x, 2.1, p.z)]); r.end(g); for (const [n, p] of tags) if (p && p[2] > 1 && p[2] < 30) g.text(n, p[0], p[1] - 10, { size: SM, align: 'center', outline: '#204060' });
    const bad = g.bug; for (let i = 0; i < 4; i++) g.rect(278 + i * 9, 26 - i * 5, 6, 6 + i * 5, bad && i > (g.t >> 4) % 2 ? '#50606a' : bad ? '#ff5a4a' : '#5af08a'); g.text(bad ? 'PING 2840ms' : 'PING 18ms', 314, 34, { size: SM, align: 'right', outline: '#204060', color: bad ? '#ff8a7a' : '#fff' }); g.text('ゴールまで ' + Math.max(0, end - w.z).toFixed(1) + 'm', 10, 8, { outline: '#204060' }); if (pull) g.text('びよーーーん', 160, 70, { size: XL, align: 'center', color: '#ffe35a', outline: '#a01020' }); if (g.bug && pulls && !pull) g.text('引きもどし ' + pulls + '回', 10, 28, { outline: '#204060', color: '#ffe35a' });
  };
  return function* () { };
});

scene('duplicate-reward', { goal: 'ねこを 1匹 受け取れ！', a: '受け取る', demo: 'w20 A*16/40', shot: 110 }, g => {
  let owned = 0, err = 0, n = 0, done = false; const cats = [], top = {}; g.bgm('shop'); const add = k => { for (let i = 0; i < Math.min(k, 60); i++) if (cats.length < 420) cats.push({ x: g.int(10, 310), y: -g.int(10, 240), v: 0, f: g.rnd() > .5, s: g.rnd(.8, 1.2) }); };
  g.update = () => { if (err) err--; if (g.in.a && g.t > 82 && !err && !done) { n++; g.sfx('cat'); if (g.bug) { const k = Math.max(1, owned); owned += k; add(k); err = 26; if (owned >= 256) g.aruaru(); } else { owned = 1; add(1); done = true; g.bgm('win'); g.clear(); } } for (const c of cats) if (!c.on) { c.v += .22; c.y += c.v; const col = Math.floor(c.x / 16), h = 238 - (top[col] || 0); if (c.y > h) { c.y = h; c.on = 1; top[col] = Math.min(190, (top[col] || 0) + 7); } } };
  g.draw = () => {
    KL.paint(g, room('W', 'w')); g.rect(0, 0, W, 48, '#e8d4b0'); g.rect(30, 8, 40, 30, '#8ad0ff'); g.rect(250, 8, 40, 30, '#8ad0ff'); if (!cats.length || owned < 60) g.img(chara('hero', 'd'), 160, 222, { anchor: 'foot', scale: 2 }); for (const c of cats) g.img(pic('cat'), c.x, c.y, { anchor: 'foot', flip: c.f, scale: c.s }); if (owned >= 60) { g.text('たすけて', 160, 196, { align: 'center', outline: '#a01020' }); }
    g.win(40, 20, 240, 96, 'pop'); g.text('ログインボーナス', 160, 28, { align: 'center', color: '#c0305a' }); g.img(pic('cat'), 76, 84, { anchor: 'mid', scale: 1.6 }); g.text('ねこ ×1', 112, 56, { color: '#333' }); if (err && g.bug) g.text('通信エラー！ 再送します', 160, 96, { size: SM, align: 'center', color: '#e01020' }); g.rect(196, 52, 74, 28, done ? '#aaa' : '#e6447a'); g.text(done ? '受取ずみ' : '受け取る', 233, 58, { align: 'center' }); g.text('現在の ねこ：' + owned.toLocaleString('en-US') + '匹', 160, 124, { size: owned > 30 ? LG : MD, align: 'center', color: '#ffe35a', outline: '#5a2a00' });
  };
  return function* () { yield () => owned >= 1024; g.note('サーバーから お知らせ：\nねこが 多すぎて 緊急メンテナンスです', null); };
});

scene('no-reconnect', { goal: 'ボスに とどめをさせ！', a: 'こうげき', demo: 'w20 A*40/16', shot: 40 }, g => {
  let hp = 9, cut = 0, mode = 'raid', k = 0; const pops = []; g.bgm('boss'); const gang = [['ally', 40, 'sora_99'], ['girl', 74, 'みるく'], ['rival', 24, 'KING']];
  g.update = () => { if (cut) cut--; k++; if (mode === 'raid' && g.in.a && g.t > 82 && !cut) { cut = 12; hp--; g.sfx('slash'); g.sfx('hit'); g.shake(6, 2); pops.push([g.int(190, 260), g.int(70, 120), g.t]); if (hp === 1) { mode = g.bug ? 'lost' : 'blip'; k = 0; } if (hp <= 0) { mode = 'win'; k = 0; g.bgm('fanfare'); g.clear(); } } };
  g.draw = () => {
    if (mode === 'lobby') { g.rect(0, 0, W, H, '#1a2440'); g.text('討伐ロビー', 160, 14, { size: LG, align: 'center' }); g.win(30, 48, 260, 110, 'black'); g.img(pic('dragon'), 84, 150, { anchor: 'foot', scale: .8 }); g.text('古竜ヴァルム', 140, 60); g.text('HP 全回復', 140, 84, { color: '#ff8a7a' }); g.text('つぎの挑戦まで', 140, 110, { size: SM, color: '#9ac0ff' }); g.text('167:59:' + String(59 - Math.floor(k / 60) % 60).padStart(2, '0'), 140, 126, { color: '#ffe35a' }); g.text('参加報酬：なし（離脱のため）', 160, 180, { align: 'center', color: '#ff9a8a' }); return; }
    KL.backdrop(g, 'hell'); g.rect(0, 184, W, 56, '#3a1018'); if (mode !== 'win') g.img(pic('dragon'), 226 + (cut > 8 ? 3 : 0), 200, { anchor: 'foot', scale: 1.5 }); else KL.boom(g, 226, 120, 90, Math.min(33, k)); const frozen = mode === 'lost'; for (const [who, x, n] of [...gang, ['hero', 112, 'あなた']]) { const s = !frozen && (g.t + x >> 3) % 2; g.img(chara(who, 'r', s), x + (cut && n === 'あなた' ? 10 : 0), 206 + (x % 3) * 5, { anchor: 'foot', scale: 1.6 }); g.text(n, x, 216 + (x % 3) * 5, { size: SM, align: 'center', outline: '#000' }); }
    for (const p of pops) if (g.t - p[2] < 34) g.text('8,214', p[0], p[1] - (g.t - p[2]) * .6, { size: LG, align: 'center', color: '#ffe35a', outline: '#5a1a00' }); g.text('古竜ヴァルム', 12, 8, { outline: '#000' }); g.rect(10, 27, 300, 12, '#fff'); g.rect(11, 28, 298, 10, '#3a1018'); g.rect(11, 28, Math.max(0, hp) * 2.4, 10, '#ff4a4a'); g.text('のこり ' + (hp * .1).toFixed(1) + '％', 310, 44, { align: 'right', outline: '#000', color: '#ffe35a' }); g.text('討伐時間 1:58:' + (30 + Math.floor(g.t / 60) % 30), 12, 44, { outline: '#000' });
    if (mode === 'lost' || mode === 'blip') { g.c.globalAlpha = Math.min(.6, k / 60); g.rect(0, 0, W, H, '#000'); g.c.globalAlpha = 1; for (let i = 0; i < 4; i++) g.rect(142 + i * 10, 84 - i * 6, 7, 8 + i * 6, '#6a7a88'); if (g.t % 30 < 20) { g.c.save(); g.c.translate(160, 78); g.c.rotate(.78); g.rect(-24, -2, 48, 4, '#ff4a4a'); g.c.restore(); } if (k > 40) { g.win(20, 104, 280, 56, 'sys'); g.text(mode === 'lost' ? '通信が 切断されました。' : '再接続しています……', 160, 112, { align: 'center', color: '#222' }); g.text(mode === 'lost' ? 'ロビーに もどります。' : 'たたかいは つづいています', 160, 134, { align: 'center', color: '#222' }); } }
  };
  return function* () { yield () => mode === 'lost' || mode === 'blip'; g.bgm(null); g.sfx('zap'); if (mode === 'blip') { yield 90; mode = 'raid'; g.sfx('bell'); g.bgm('boss'); return; } yield 60; g.sfx('beep'); yield 80; yield* g.cut(() => { mode = 'lobby'; k = 0; g.bgm('sad'); }); g.aruaru(); };
});

scene('host-migration', { goal: 'あと1点で 大勝利！', a: 'シュート', demo: 'w40 A w500', shot: 40 }, g => {
  let k = 0, state = 'aim', score = 9, face = 0; g.bgm('race');
  g.draw = () => {
    if (state === 'void') { g.rect(0, 0, W, H, '#1a2030'); g.win(20, 20, 280, 130, 'sys'); g.text('ホスト「まけず嫌い」さんが', 160, 32, { align: 'center', color: '#222' }); g.text('退出しました。', 160, 52, { align: 'center', color: '#222' }); g.text('試合は 無効になります', 160, 88, { align: 'center', color: '#c01020' }); g.text('10 − 0　→　記録なし', 160, 116, { align: 'center', color: '#222' }); g.text('あなたの戦績　0勝 0敗 38無効', 160, 172, { align: 'center' }); g.text('ペナルティ：途中抜け あつかい', 160, 198, { align: 'center', color: '#ff9a8a' }); return; }
    KL.backdrop(g, 'day'); g.rect(0, 86, W, 34, '#3a5a9a'); for (let i = 0; i < 90; i++) g.rect(i * 29 % 330 - 6, 88 + i % 4 * 8, 6, 6, ['#e8604a', '#f0c040', '#fff', '#50b060'][i % 4]); g.rect(0, 118, W, 122, '#4ab04a'); for (let i = 0; i < 6; i++) if (i % 2) g.rect(0, 118 + i * 20, W, 20, '#54bc54'); g.rect(70, 160, 180, 2, '#fff'); for (let x = 80; x <= 240; x += 10) g.rect(x, 62, 1, 82, '#ffffff90'); for (let y = 62; y < 144; y += 10) g.rect(80, y, 160, 1, '#ffffff90'); g.rect(76, 58, 5, 88, '#fff'); g.rect(239, 58, 5, 88, '#fff'); g.rect(76, 56, 168, 5, '#fff');
    const dive = state === 'aim' ? 0 : Math.min(1, k / 16); g.img(chara('rival', 'd', (g.t >> 4) % 2), 160 - dive * 50, 146, { anchor: 'foot', scale: 2, rot: dive ? -1.2 : 0 }); g.text('まけず嫌い（ホスト）', 160 - dive * 50, 84, { size: SM, align: 'center', outline: '#203060' }); g.img(chara('hero', 'u', state === 'aim' ? 0 : 1), 130, 232, { anchor: 'foot', scale: 2.4 }); const b = state === 'aim' ? 0 : Math.min(1, k / 18), bs = KL.lerp(1.4, .7, b); g.img(KL.memo('ball', () => KL.mk(18, 18, p => { p.el(9, 9, 8, 8, '#fff'); p.el(9, 9, 2.6, 2.6, '#222'); for (let i = 0; i < 5; i++) p.el(9 + Math.cos(i * 1.257 - .3) * 7, 9 + Math.sin(i * 1.257 - .3) * 7, 1.6, 1.6, '#222'); }, { outline: true })), KL.lerp(172, 216, b), KL.lerp(218, 82, b), { anchor: 'mid', scale: bs, rot: k / 4 });
    g.rect(100, 6, 120, 30, '#101830'); g.text('あなた', 104, 38, { size: SM, outline: '#203060' }); g.text('相手', 216, 38, { size: SM, align: 'right', outline: '#203060' }); g.text(score + ' − 0', 160, 9, { size: LG, align: 'center', color: '#ffe35a' }); if (state === 'goal' && k > 20) { g.text('ゴォォール！！', 160, 150, { size: XL, align: 'center', color: '#ffe35a', outline: '#a01020' }); for (let i = 0; i < 40; i++) g.rect(i * 41 % 320, (i * 57 + k * 2.4) % 240, 4, 5, ['#ffe35a', '#ff5a8a', '#5ac8f0', '#fff'][i % 4]); } if (face) { g.win(96, 104, 128, 24, 'pop'); g.text(face === 1 ? '…………' : 'もういい！', 160, 108, { align: 'center', color: '#333' }); } if (state === 'hand') { g.win(30, 100, 260, 60, 'sys'); g.text('ホストを 引きつぎました', 160, 108, { align: 'center', color: '#222' }); g.text('試合終了：あなたの 勝ち！', 160, 132, { align: 'center', color: '#1a6a3a' }); }
  };
  g.update = () => { if (state !== 'aim') k++; };
  return function* () { yield () => g.in.a; state = 'goal'; k = 0; g.sfx('hit'); yield 20; score = 10; g.sfx('coin'); g.bgm('fanfare'); g.shake(14, 3); yield 80; face = 1; g.bgm(null); yield 50; face = 2; yield 46; g.sfx('beep'); if (g.bug) { g.flash('#000', 10); state = 'void'; yield 30; g.sfx('bad'); g.aruaru(); g.bgm('sad'); } else { face = 0; state = 'hand'; g.bgm('win'); g.clear(); } };
});
})();
