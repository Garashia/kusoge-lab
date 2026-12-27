/* 03 — 操作・視点・入力 */
(() => {
'use strict';
const { scene, chara, pic, W, H, SM, MD, LG, XL, XXL, room, put } = KL;
const grass = () => KL.tileTex('.');

scene('input-delay', { goal: '穴を とびこえろ！', a: 'ジャンプ', demo: 'r100 r12+A r300 r300', ok: 'r42 r74+A r60+A r60', shot: 6 }, g => {
  const rows = [...Array(10).fill(' '.repeat(20)), 'gggggg  ggggg  ggggg', 'eeeeee  eeeee  eeeee', 'eeeeee  eeeee  eeeee', 'eeeeeevveeeeevveeeee', 'e'.repeat(20)];
  const p = KL.side(g, rows, { x: 24, y: 160, scroll: false }), LAG = g.bug ? 90 : 0, q = []; let miss = 0, dead = 0; g.bgm('field'); g.trace = () => [p.x | 0, p.y | 0, miss];
  g.update = () => {
    q.push([g.in.x, g.in.a]); const [ix, a] = q.length > LAG ? q.shift() : [0, false];
    if (dead) { if (!--dead) Object.assign(p, { x: 24, y: 160, vx: 0, vy: 0, dead: false }); return; }
    p.step(ix, a); if (p.y > 206) { dead = 50; miss++; p.dead = true; g.sfx('hit'); g.flash('#ff2a2a', 6); if (miss === 2) g.aruaru(); } if (p.x > 290) { if (!g.done) g.bgm('win'); g.clear(); }
  };
  p.above = () => {
    g.rect(298, 112, 2, 48, '#fff'); g.rect(300, 112, 14, 12, '#e60012'); g.text('ミス × ' + miss, 312, 66, { align: 'right', outline: '#204060' });
    g.win(6, 6, 308, 50, 'steel'); g.text('ボタン', 12, 12, { size: SM, color: '#9ae0ff' }); g.text('主人公', 308, 12, { size: SM, align: 'right', color: '#9ae0ff' }); g.rect(14, 38, 292, 4, '#0a1418');
    for (let i = 0; i < 24; i++) g.rect(14 + (i * 12 + g.t / 2) % 290, 39, 4, 2, '#4a6a78');
    q.forEach(([ix, a], i) => { const x = 14 + (1 - i / LAG) * 276; if (a) { g.rect(x - 7, 24, 20, 18, '#e60012'); g.text('Ａ', x - 5, 25); } else if (ix && (i + g.t) % 15 === 0) g.text(ix > 0 ? '→' : '←', x, 25, { color: '#ffe35a' }); });
    if (g.bug) g.text('とどくまで 1.5秒', 160, 12, { size: SM, align: 'center', color: '#ff9a8a' }); if (dead) g.text('ミス！', p.x + 10, 130, { size: LG, align: 'center', color: '#ff5a4a', outline: '#fff' });
  };
  g.draw = p.draw; return function* () { };
});

scene('camera-wall', { d3: true, goal: 'ボスを たおせ！', a: '斬る', demo: 'w30 A*20/40', ok: 'u16 A*20/30', shot: 8 }, g => {
  const w = KL.world3(g, { z: -3, run: .07, fog: null, sky: ['#141020', '#141020'] }), wall = KL.tileTex('#'), boss = { x: 0, z: 1.4, hp: 3, yaw: Math.PI, atk: 0 }; let hp = 100, hits = 0, ouch = 0, cut = 0; g.bgm('boss');
  w.solids.push([0, 0, 5.2, 12, 5, .5], [0, 0, -4.4, 12, 5, .5], [-5, 0, 0, .5, 5, 12], [5, 0, 0, .5, 5, 12]); g.trace = () => [w.x.toFixed(1), w.z.toFixed(1), boss.hp];
  g.update = () => {
    w.step(); if (cut) cut--; if (ouch) ouch--;
    if (boss.hp > 0) { const dx = w.x - boss.x, dz = w.z - boss.z, d = Math.hypot(dx, dz); boss.yaw = KL.turn(boss.yaw, Math.atan2(dx, dz), .1); if (d > 1.7) { boss.x += dx / d * .03; boss.z += dz / d * .03; } boss.atk++; if (boss.atk % 95 === 0) { ouch = 40; hp = Math.max(0, hp - (g.bug ? 24 : 8)); g.sfx('hit'); g.shake(18, 5); g.flash('#ff2a2a', 8); if (++hits === 3) g.aruaru(); }
      if (g.in.a && !cut) { cut = 24; g.sfx('slash'); if (d < 2.6) { boss.hp -= g.bug ? 0 : 1; g.sfx('hit'); if (boss.hp <= 0) { g.bgm('win'); g.clear(); } } } }
  };
  g.draw = () => {
    const { r } = w; let eye;
    if (g.bug && g.t > 120) { const k = Math.min(1, (g.t - 120) / 24); eye = [w.x + .9 * (1 - k) + Math.sin(g.t / 60) * .5 * k, 2.2 - .3 * k, KL.lerp(-4, -6.1 + Math.sin(g.t / 45) * .25, k)]; w.cam({ eye, at: [w.x, 1.3, w.z + 2] }); }
    else w.cam({ eye: [w.x + .9, 2.2, Math.max(-4, w.z - 3.4)], at: [boss.x * .5 + w.x * .5, 1.1, boss.z] });
    r.ground(-6, -6, 6, 6, KL.tileTex('_')); w.boxes(wall, 16); w.pose = cut > 8 ? 'attack' : w.pose; w.me();
    if (boss.hp > 0) KL.man(r, 'boss', boss.x, 0, boss.z, boss.yaw, boss.atk % 95 > 80 ? 'attack' : 'walk', boss.atk % 95 > 80 ? boss.atk % 95 - 80 : g.t, { scale: 1.5 }); r.end(g);
    g.text('影の魔人 ガルゴス', 160, 6, { align: 'center', outline: '#000' }); g.gauge(60, 25, 200, 7, boss.hp / 3, '#ff4a4a'); g.text('HP', 12, 214, { outline: '#000' }); g.gauge(34, 218, 120, 8, hp / 100, '#4ae06a');
    if (ouch) g.text(g.bug ? ['ぐはっ！', '痛っ！', 'うわあ！'][hits % 3] : '痛っ', 200, 120, { size: LG, outline: '#a01020' }); if (g.bug && g.t > 200 && !ouch) g.text('（たたかっています）', 160, 190, { align: 'center', outline: '#000', color: '#c8d0e0' });
  };
  return function* () { };
});

scene('camera-flip', { d3: true, goal: 'ろうかを 進め！', a: '走る', demo: 'u1200', shot: 20 }, g => {
  const w = KL.world3(g, { x: -5.5, z: 0, yaw: Math.PI / 2, run: .06, fog: [8, 20, '#0a0810'], sky: ['#0a0810', '#0a0810'] }), wall = KL.tex('hall', 32, 32, p => { p.r(0, 0, 32, 32, '#5a2430'); for (let i = 4; i < 32; i += 8) { p.r(i, 0, 1, 20, '#7a3a44'); p.dot(i + 4, 6, '#c8a040'); p.dot(i + 4, 14, '#c8a040'); } p.r(0, 20, 32, 12, '#3a2014'); p.r(0, 20, 32, 1, '#6a4024'); });
  let side = 0, base = 0, flips = 0, zx = -8.5, note = 0; g.bgm('spooky'); w.solids.push([0, 0, 1.9, 40, 4, .4], [0, 0, -1.9, 40, 4, .4]);
  g.update = () => {
    const now = w.x > .7 ? 1 : w.x < -.7 ? 0 : side; if (now !== side) { side = now; flips++; note = 30; g.sfx('door'); if (flips === 5) g.aruaru(); } if (note) note--;
    if (g.bug || Math.hypot(g.in.x, g.in.y) < .2) base = side; w.camYaw = base ? -Math.PI / 2 : Math.PI / 2; w.run = g.in.ah ? .1 : .06; w.step(); w.x = KL.clamp(w.x, -9, 9);
    if (g.bug && g.t > 200) zx = Math.min(w.x - 1.2, zx + .008); if (w.x > 7 && !g.done) { g.bgm('win'); g.clear(); }
  };
  g.draw = () => {
    const { r } = w, s = side ? 1 : -1; w.cam({ eye: side ? [6.2, 2.9, .9] : [-6.8, 2.9, -.9], at: [side ? 0 : 0, .7, 0] }); r.ground(-12, -2, 12, 2, KL.tileTex('w')); r.ground(-12, -.8, 12, .8, KL.tex('rug', 16, 16, p => { p.r(0, 0, 16, 16, '#8a1a2a'); p.r(0, 0, 16, 1, '#c8a040'); p.r(0, 15, 16, 1, '#c8a040'); p.r(6, 6, 4, 4, '#b03a3a'); }), .02, 10); w.boxes(wall, 10);
    r.box(10, 0, 0, .3, 4, 4, wall, 10); r.box(-10, 0, 0, .3, 4, 4, wall, 10); r.box(9.8, 0, 0, .1, 2.6, 1.6, { s: KL.tileTex('D'), fit: true }); r.box(0, 0, 1.6, .8, 1.1, .4, '#4a2a18'); r.sprite(0, 1.1, 1.6, .8, .9, KL.texOf('pot', pic('pot')));
    for (const x of [-6, -2, 3, 7]) r.box(x, 1.9, 1.65, .16, .4, .16, '#ffd86a'); if (g.bug) KL.man(r, 'zombie', zx, 0, .3, Math.PI / 2, 'walk', g.t / 2, {}); KL.disc(r, w.x, w.z, .4, .04); w.me(); r.end(g);
    g.text('カメラ' + (side ? 'Ｂ' : 'Ａ'), 10, 8, { outline: '#000' }); g.text('いったりきたり ' + flips + '回', 310, 8, { align: 'right', outline: '#000', color: '#ffe35a' });
    const up = Math.hypot(g.in.x, g.in.y) > .3; g.win(246, 176, 64, 56, 'steel'); g.text('▲', 278, 180, { align: 'center', color: up ? '#ffe35a' : '#4a6a78' }); g.text('ずっと上', 278, 206, { size: SM, align: 'center' }); if (note > 8) g.text('くるっ', 160, 60, { size: LG, align: 'center', outline: '#3a1020' });
  };
  return function* () { };
});

scene('overshoot', { goal: '★の上で 止まれ！', a: 'ジャンプ', demo: 'r38 r22+A w150 r38 r22+A w150', ok: 'r64 r30+A w100', shot: '172' }, g => {
  const rows = [...Array(10).fill(' '.repeat(20)), 'ggggggggg   mmmm    ', 'eeeeeeeee           ', 'eeeeeeeee           ', 'eeeeeeeeeLLLLLLLLLLL', 'e'.repeat(20)];
  const p = KL.side(g, rows, { x: 30, y: 160, bg: 'dusk', scroll: false, ...(g.bug ? { walk: 2.7, accel: .12, fric: .012 } : { walk: 1.7 }) }); let miss = 0, dead = 0, ok = 0, slide = 0; g.bgm('field');
  g.update = () => {
    if (dead) { if (!--dead) Object.assign(p, { x: 30, y: 160, vx: 0, vy: 0, dead: false }); return; }
    p.step(); const idle = Math.abs(g.in.x) < .15 && p.ground && Math.abs(p.vx) > .3; slide = idle ? slide + 1 : 0; if (slide % 12 === 1 && slide > 1) g.sfx('miss');
    ok = p.ground && p.x > 188 && p.x < 260 && Math.abs(p.vx) < .1 ? ok + 1 : 0; if (ok === 30) { g.clear(); g.bgm('win'); } if (p.y > 205) { dead = 55; miss++; p.dead = true; g.sfx('zap'); if (miss === 2) g.aruaru(); }
  };
  p.above = () => {
    g.text('★', 224, 132 + Math.sin(g.t / 9) * 2, { size: LG, align: 'center', color: '#ffe35a', outline: '#6a3a00' }); g.text('ミス × ' + miss, 312, 8, { align: 'right', outline: '#000' }); g.text('ただの 石の床', 224, 180, { size: SM, align: 'center', outline: '#000' });
    if (slide > 4) { g.text('つるーーーっ', p.x - 6, p.y - 48, { size: LG, align: 'right', color: '#e0f4ff', outline: '#204060' }); for (let i = 0; i < 5; i++) g.rect(p.x - 12 - i * 9, p.y - 4 - i * 3 % 7, 7, 1, '#fff'); } if (dead) g.text('ジュッ', p.x, 172, { size: LG, align: 'center', color: '#ffe35a', outline: '#a02010' }); if (!g.bug && ok > 10) g.text('ピタッ！', p.x, 108, { align: 'center', outline: '#205020' });
  };
  g.draw = p.draw; return function* () { };
});

scene('deadzone', { d3: true, goal: 'まとを 撃て！', a: '撃つ', demo: 'w20 r14 A r14 A l20 A r20 A r40 A', ok: 'r16 A/20 l28 A/20 r52 A/20', shot: 4 }, g => {
  const r = KL.r3(); let yaw = 0, spin = 0, fire = 0, shots = 0, left = [.4, -.3, 1], mag = 0; g.bgm('puzzle');
  const board = KL.tex('target', 32, 32, p => { p.el(16, 16, 15, 15, '#f4f4f4'); p.el(16, 16, 11, 11, '#e02030'); p.el(16, 16, 7, 7, '#f4f4f4'); p.el(16, 16, 3.5, 3.5, '#e02030'); });
  g.update = () => {
    mag = Math.min(1, Math.abs(g.in.x)); const dir = Math.sign(g.in.x), v = g.bug ? (mag >= .88 ? .34 : 0) : mag * .025; yaw += dir * v; spin += v; if (v > .1 && g.t % 6 === 0) g.sfx('miss'); if (fire) fire--;
    if (g.in.a && !fire) { fire = 12; shots++; g.sfx('shot'); const a = yaw % (Math.PI * 2), hit = left.findIndex(q => Math.abs(q - a) < .07); if (hit >= 0 && !g.bug) { left.splice(hit, 1); g.sfx('boom'); if (!left.length) { g.bgm('win'); g.clear(); } } }
    if (spin > Math.PI * 2 * 4) g.aruaru();
  };
  g.draw = () => {
    r.begin({ eye: [0, 1.6, 0], yaw, fog: [20, 50, '#e8d8b0'], sky: ['#6ab0e8', '#f4e8c8'] }); r.ground(-50, -50, 50, 50, KL.tileTex('s'), 0, 10);
    for (let i = 0; i < 14; i++) { const a = i * .449 + .2, d = 14 + i % 3 * 3; r.sprite(Math.sin(a) * d, 0, Math.cos(a) * d, 2, 4, KL.tex('cactus', 16, 32, p => { p.r(6, 4, 5, 28, '#2a8a4a'); p.r(1, 12, 3, 8, '#2a8a4a'); p.r(1, 18, 6, 3, '#2a8a4a'); p.r(13, 8, 3, 9, '#2a8a4a'); p.r(10, 15, 6, 3, '#2a8a4a'); p.r(7, 4, 1, 28, '#5ac86a'); })); }
    for (const a of left) { const x = Math.sin(a) * 9, z = Math.cos(a) * 9; r.sprite(x, 0, z, .14, 1.2, KL.tileTex('w')); r.sprite(x, .9, z, 1.5, 1.5, board); } r.end(g);
    g.rect(159, 104, 2, 32, '#fff'); g.rect(144, 119, 32, 2, '#fff'); g.rect(159, 119, 2, 2, '#e60012'); if (fire > 8) KL.boom(g, 200, 200, 26, 4); g.rect(196, 196, 22, 60, '#30343c'); g.rect(192, 206, 30, 60, '#22262e');
    if (g.bug && mag >= .88) { for (let i = 0; i < 12; i++) g.rect((i * 71 + g.t * 40) % 340 - 20, 30 + i * 17, 60, 1, '#ffffffa0'); g.text('ぐるん！', 160, 54, { size: XL, align: 'center', outline: '#a01020' }); }
    g.win(6, 180, 128, 54, 'steel'); g.text('入力 ' + Math.round(mag * 100) + '％', 14, 186); g.text('回転 ' + (g.bug ? (mag >= .88 ? '900％' : '0％') : Math.round(mag * 100) + '％'), 14, 208, { color: g.bug && mag >= .88 ? '#ff6a5a' : '#ffe35a' }); g.text('まわった回数 ' + Math.floor(spin / 6.283), 310, 8, { align: 'right', outline: '#203040' }); g.text('まと のこり ' + left.length, 10, 8, { outline: '#203040' });
  };
  return function* () { };
});

scene('auto-lock-wrong', { d3: true, goal: 'ロックオンして 倒せ！', a: 'ロックオン', b: '攻撃', demo: 'A w50 B w50 A w50 B w50 A w90 A w50 B', ok: 'A w40 B*4/40', shot: '205' }, g => {
  const r = KL.r3(); let i = -1, yaw = 0, hp = 100, bhp = 3, act = 0, msg = '', mt = 0, bt = 0, ouch = 0; g.bgm('boss');
  const things = [['にわとり', -11, 3, 'chicken', 1], ['つぼ', 7, -4, 'pot', 1.1], ['べつの つぼ', 7.8, -5, 'pot', 1.1], ['はしる ねこ', -4, -10, 'cat', 1]];
  g.update = () => {
    if (g.in.a) { g.sfx('cursor'); i = g.bug ? (i + 1) % things.length : 0; mt = 60; msg = (g.bug ? things[i][0] : '黒騎士') + 'を ロックオン！'; if (g.bug && i === 2) g.aruaru(); }
    if (g.in.b) { act = 24; g.sfx('slash'); mt = 60; if (i < 0) msg = '（まず ロックオンしよう）'; else if (g.bug) msg = things[i][0] + 'には とどかない！'; else { bhp--; g.sfx('hit'); msg = '黒騎士に 命中！'; if (bhp === 0) { g.bgm('win'); g.clear(); } } }
    const to = g.bug && i >= 0 ? Math.atan2(things[i][1], things[i][2]) : 0; yaw = KL.turn(yaw, to, .16); if (act) act--; if (mt) mt--; if (ouch) ouch--;
    if (bhp > 0 && ++bt % 110 === 0) { hp = Math.max(0, hp - (g.bug ? 21 : 6)); ouch = 30; g.sfx('hit'); g.shake(14, 5); g.flash('#ff2a2a', 6); }
  };
  g.draw = () => {
    r.begin({ eye: [-Math.sin(yaw) * 4 + Math.cos(yaw) * .8, 2.3, -Math.cos(yaw) * 4 - Math.sin(yaw) * .8], at: [Math.sin(yaw) * 2, 1.2, Math.cos(yaw) * 2], fog: [20, 44, '#e8c8a0'], sky: ['#c86a4a', '#ffe0b0'] }); r.ground(-40, -40, 40, 40, KL.tileTex('='), 0, 10);
    for (let k = 0; k < 10; k++) { const a = k * .63, d = 17; r.box(Math.sin(a) * d, 0, Math.cos(a) * d, 2, 4 + k % 3, 2, KL.wallTex(), 10); }
    for (const [, x, z, p, s] of things) r.sprite(x, 0, z, s * 1.2, s * 1.2, KL.texOf(p, pic(p))); if (bhp > 0) KL.man(r, 'boss', 0, 0, 2.6, Math.PI, bt % 110 > 92 ? 'attack' : 'idle', bt % 110 > 92 ? bt % 110 - 92 : g.t, { scale: 1.4 }); KL.man(r, 'hero', 0, 0, 0, yaw, act ? 'attack' : 'idle', act ? 24 - act : g.t);
    const t = i < 0 ? null : g.bug ? r.at(things[i][1], .6, things[i][2]) : r.at(0, 1.4, 2.6); r.end(g);
    if (t && bhp > 0) { const s = 22 + Math.sin(g.t / 6) * 3; for (const [dx, dy, ch] of [[0, -s - 8, '▼'], [0, s - 4, '▲'], [-s, -6, '▶'], [s, -6, '◀']]) g.text(ch, t[0] + dx, t[1] + dy, { align: 'center', color: '#ffe35a', outline: '#a01020' }); }
    g.text('黒騎士（となりに います）', 160, 6, { align: 'center', outline: '#3a1a10' }); g.gauge(70, 25, 180, 6, bhp / 3, '#ff4a4a'); g.gauge(12, 226, 110, 7, hp / 100, '#4ae06a'); if (ouch) g.text('うしろから 斬られた！', 160, 60, { align: 'center', outline: '#a01020', color: '#fff' }); if (mt) { g.win(40, 176, 240, 28, 'black'); g.text(msg, 160, 182, { align: 'center' }); }
  };
  return function* () { };
});

scene('unskippable-animation', { d3: true, goal: '薬で 回復しろ！', a: '薬をのむ', b: 'よける', demo: 'A w700', shot: '420' }, g => {
  const r = KL.r3(); let hp = 40, step = -1, k = 0, hit = 0, slime = 0, foe = true, msg = ''; g.bgm('battle');
  const plan = [['① ふくろを さがす', { la: [-.9, -.3], ra: [-1, .3], ll: [0], rl: [0], lean: .45 }], ['② ラベルを よく読む', { la: [-1.7, -.2], ra: [-1.7, .2], ll: [0], rl: [0] }], ['③ 太陽に かざす', { la: [0, .2], ra: [-2.9, -.1], ll: [0], rl: [0], lean: -.2 }], ['④ ふたを ていねいに あける', { la: [-1.3, -.4], ra: [-1.4, .4], ll: [0], rl: [0] }], ['⑤ かおりを たのしむ', { la: [-.2, .1], ra: [-2.1, .3], ll: [0], rl: [0], lean: -.1 }], ['⑥ ゆっくり のむ', { la: [0, .6], ra: [-2.4, .3], ll: [0], rl: [0], lean: -.35 }], ['⑦ 余韻に ひたる', { la: [-.6, .9], ra: [-.6, -.9], ll: [0], rl: [0], lean: -.2 }]];
  g.update = () => {
    if (hit) hit--; if (foe && ++slime % (g.bug ? 62 : 200) === 0) { hp = Math.max(1, hp - 5); hit = 26; g.sfx('hit'); g.shake(8, 3); } if (step >= 0 && g.in.b) { g.sfx('bad'); msg = '（いま 薬の途中です）'; k = Math.max(k, 1); }
  };
  g.draw = () => {
    r.begin({ eye: [Math.sin(g.t / 200) * .5 + .6, 1.7, 3.4], at: [.35, 1, 0], fog: [16, 40, '#d0ecff'] }); r.ground(-30, -40, 30, 20, grass()); for (const [x, z] of [[-4, -5], [4.5, -7], [0, -12], [-9, -9], [8, -4]]) KL.tree3(r, x, z);
    KL.disc(r, 0, 0, .4); const q = step < 0 ? 'idle' : hit > 12 ? { ...plan[step][1], lean: .5 } : plan[step][1]; KL.man(r, 'hero', 0, 0, 0, .1, q, g.t, { unarmed: true, face: hit > 8 ? 'yell' : 'plain' }); if (step >= 0) { const [px, py] = [[-.1, .8], [0, 1.4], [.4, 2.1], [0, 1.2], [.15, 1.55], [.1, 1.8], [0, .9]][step]; r.sprite(px, py, .55, .28, .36, KL.texOf('potion', pic('potion')), 1.1); }
    const hop = slime % 62 < 16 ? slime % 62 / 16 : 0; if (foe) r.sprite(1.45 - (slime % 62 > 48 ? (slime % 62 - 48) * .06 : 0), Math.sin(hop * 3.14) * .4, .5, 1.1, .85, KL.texOf('slimeb', KL.slime('#3a8af0')), 1.05); r.end(g);
    g.text('HP', 12, 10, { outline: '#000' }); g.gauge(34, 14, 150, 9, hp / 100, hp < 25 ? '#ff4a4a' : '#4ae06a'); g.text(hp, 192, 10, { outline: '#000' }); if (hit) g.text('-5', 160, 60 - (26 - hit) / 2, { size: LG, align: 'center', color: '#ff5a4a', outline: '#fff' }); if (step >= 0) { g.win(20, 180, 280, 50, 'black'); g.text(msg || plan[step][0], 160, 186, { align: 'center' }); g.gauge(40, 212, 240, 6, (step + k) / plan.length, '#ffd23c', '#333'); }
  };
  return function* () {
    while (true) {
      yield () => g.in.a; const was = hp; if (!g.bug) { step = 5; g.sfx('ok'); for (let i = 0; i < 20; i++) { k = i / 20; yield; } step = -1; hp = 100; g.sfx('heal'); g.flash('#8affaa', 8); yield 20; foe = false; g.bgm('win'); yield* g.say('回復した！ スライムも たおした！'); g.clear(); continue; }
      for (step = 0; step < plan.length; step++) { msg = ''; for (let i = 0; i < 74; i++) { k = i / 74; yield; } } step = -1; hp += 10; g.sfx('heal'); g.flash('#8affaa', 8); yield 10; yield* g.say('HPが 10 回復した！\n（のんでいる間に ' + (was - hp + 10) + ' へった）'); g.aruaru();
    }
  };
});

scene('lost-input', { goal: 'ハードルを とべ！', a: 'ジャンプ', demo: 'A*30/55', ok: 'w12 A*30/55', shot: 6 }, g => {
  let y = 0, vy = 0, press = 0, real = 0, fall = 0, miss = 0, dist = 0, cleared = 0; const hurdles = []; g.bgm('race'); let ghost = 0;
  g.update = () => {
    if (g.t < 82) return; const k = g.t - 82; if (k % 110 === 0) hurdles.push({ x: 60 + 3 * 104, ok: true });
    if (g.in.a) { press++; if (!g.bug || press % 3 === 0) { if (y === 0 && !fall) { vy = 5; real++; g.sfx('jump'); } } else ghost = 30; }
    if (ghost) ghost--; if (vy || y) { y = Math.max(0, y + vy); vy = y ? vy - .27 : 0; } if (fall) { fall--; return; } dist += 3;
    for (const h of hurdles) { h.x -= 3; if (h.ok && Math.abs(h.x - 60) < 8) { if (y < 22) { h.ok = false; h.down = true; fall = 44; miss++; g.sfx('hit'); g.shake(10, 3); if (miss === 3) g.aruaru(); } } if (h.ok && h.x < 40 && !h.done) { h.done = true; cleared++; if (cleared === 5) { g.bgm('win'); g.clear(); } } }
  };
  g.draw = () => {
    KL.backdrop(g, 'day', dist * .3); g.rect(0, 120, W, 40, '#c8d0e0'); for (let i = 0; i < 70; i++) { const x = (i * 23 - dist * .6 % 23 + 640) % 340 - 10; g.rect(x, 124 + i % 3 * 11, 7, 7, ['#e8604a', '#4a80e0', '#f0c040', '#50b060', '#f2bd8e'][i % 5]); } g.rect(0, 156, W, 84, '#c8583a'); for (let i = 0; i < 4; i++) g.rect(0, 164 + i * 20, W, 2, '#f4e0d0'); for (let i = 0; i < 6; i++) g.rect(((i * 64 - dist) % 384 + 384) % 384 - 30, 156, 2, 84, '#f4e0d080');
    KL.shadow(g, 60, 206, 30); const im = chara('ally', 'r', y > 0 || (g.t >> 2) % 2 ? 1 : 0); fall ? g.img(im, 60, 194, { anchor: 'mid', scale: 2.4, rot: 1.5 }) : g.img(im, 60, 208 - y, { anchor: 'foot', scale: 2.4 });
    for (const h of hurdles) { if (h.down) { g.rect(h.x - 14, 203, 34, 4, '#fff'); continue; } g.rect(h.x - 3, 176, 4, 34, '#eee'); g.rect(h.x + 7, 170, 4, 34, '#eee'); g.rect(h.x - 7, 172, 22, 8, '#e60012'); g.rect(h.x - 1, 172, 5, 8, '#fff'); }
    g.win(8, 8, 150, 52, 'steel'); g.text('押した　 ' + press + '回', 18, 15); g.text('反応した ' + real + '回', 18, 36, { color: '#ffe35a' }); if (ghost) { g.text('カチッ', 92, 120, { size: LG, color: '#d8e4f0', outline: '#304050' }); g.text('（無反応）', 92, 144, { outline: '#304050', color: '#ff9a8a' }); } g.text('転倒 ' + miss, 312, 12, { align: 'right', outline: '#203040' }); if (fall) g.text('ガッ！', 60, 130, { size: LG, align: 'center', color: '#ff5a4a', outline: '#fff' });
  };
  return function* () { };
});

scene('remap-gap', { goal: '剣を 売るな！', a: 'キャンセル', b: 'けってい', demo: 'B w70 B w90 A', shot: '300' }, g => {
  let mode = 'config', sold = 0, sx = 160; g.bgm('shop'); const shop = put(room('#', 'w'), 5, 5, 'XXXXXXXXXX');
  g.draw = () => {
    if (mode === 'config') { g.rect(0, 0, W, H, '#101a38'); g.text('キーコンフィグ', 160, 20, { size: LG, align: 'center' }); g.win(40, 60, 240, 96); g.text('けってい　：', 60, 76); g.text('Ｂ', 210, 76, { color: '#ffe35a' }); g.text('キャンセル：', 60, 104); g.text('Ａ', 210, 104, { color: '#ffe35a' }); g.text('（あなたの設定）', 160, 132, { size: SM, align: 'center', color: '#9ac0ff' }); g.text('Ｂ：この設定で はじめる', 160, 180, { align: 'center' }); return; }
    KL.paint(g, shop); g.img(chara('merchant', sold ? 'r' : 'd', sold ? (g.t >> 2) % 2 : 0), sold ? 160 + sold * 2 : 160, 78, { anchor: 'foot', scale: 2 }); g.img(chara('hero', 'u'), 160, 150, { anchor: 'foot', scale: 2 });
    if (!sold || sold < 110) { g.c.globalAlpha = .25 + Math.sin(g.t / 10) * .1; g.rect(sx - 20 + sold * 2, 66 - (sold ? 26 : 0), 40, 40, '#ffe35a'); g.c.globalAlpha = 1; g.img(pic('sword'), sx + sold * 2, 86 - (sold ? 26 : 0), { anchor: 'mid', rot: sold ? 1 : 1.57 }); } if (sold) { sold++; g.text('所持金 1Ｇ', 310, 8, { align: 'right', outline: '#000', color: '#ffe35a' }); }
    if (mode === 'ask') { g.win(200, 104, 112, 56); g.text('▶ はい', 212, 112); g.text('　 いいえ', 212, 134); }
  };
  return function* () {
    yield () => g.in.b; g.sfx('ok'); yield* g.cut(() => { mode = 'shop'; }); yield* g.say('いらっしゃい！ おや、その剣は！', '商人', { auto: 60, noskip: true });
    while (true) {
      g.note('伝説の剣を 1Ｇで 売りますか？\n（キャンセルは Ａボタン……だったよね）', '商人'); mode = 'ask'; yield () => g.in.a || g.in.b; const a = g.in.a; mode = 'shop';
      if (g.bug && a) break; if (!g.bug && a) { g.sfx('cancel'); yield* g.say('そうかい。いい剣なのに ざんねんだ。', '商人', { auto: 50, noskip: true }); g.clear(); yield 60; return; }
      g.sfx('cancel'); yield* g.say(g.bug ? 'え？ 売らないのかい？ もう一度きくよ。' : 'まちがえてないかい？ もう一度きくよ。', '商人', { auto: 50, noskip: true });
    }
    g.sfx('coin'); sold = 1; g.bgm(null); yield* g.say('まいどあり〜〜〜！！', '商人', { auto: 70, noskip: true }); g.bgm('sad'); g.aruaru(); yield* g.say('（店の画面だけ、Ａは「けってい」の\n　ままだった……）\n買いもどす：980,000Ｇ', null, { auto: 9999, noskip: true });
  };
});

scene('prompt-lie', { goal: '画面のボタンを 押せ！', a: 'Ａ', b: 'Ｂ', demo: 'w40 A w150 A w150 A w200', shot: '225' }, g => {
  let k = -1, state = '', miss = 0, st = 0; g.bgm('boss'); const big = KL.memo('bigrock', () => pic('boulder'));
  g.draw = () => {
    KL.backdrop(g, 'cave'); for (let i = -1; i < 21; i++) { const y = 150 + i * 3; g.rect(i * 16, y, 16, 90, '#5a4438'); g.rect(i * 16, y, 16, 4, '#8a6a50'); if (i % 3 === 0) g.rect(i * 16 + 4, y + 16, 6, 3, '#46342c'); } const run = (g.t >> 2) % 2, hx = 232, hy = 194, bx = k < 0 ? 20 : KL.lerp(20, state === 'flat' ? 330 : 178, Math.min(1, k / 90)), by = 128 + bx * .19;
    if (state === 'win') g.img(chara('hero', 'r', 1), hx + 20, hy - 60 + Math.sin(st / 10) * 4, { anchor: 'mid', scale: 3, rot: st / 6 }); else if (state === 'flat' && st > 14) { g.rect(hx - 34, hy + 2, 68, 6, '#2f6fe0'); g.rect(hx - 34, hy - 1, 20, 6, '#f2bd8e'); g.rect(hx + 20, hy, 20, 5, '#d8302a'); g.text('ぺちゃんこ', hx, hy - 40, { align: 'center', outline: '#a01020' }); } else g.img(chara('hero', 'r', run), hx, hy + 4, { anchor: 'foot', scale: 3 });
    const over = state ? Math.min(1, st / 30) : 0; g.img(big, KL.lerp(bx, 400, over), KL.lerp(by, 180, over), { anchor: 'mid', scale: 2.2, rot: g.t / 12 });
    if (!state && k > 10) { const s = 1 + Math.sin(g.t / 4) * .08; g.rect(160 - 34 * s, 44 - 34 * s + 20, 68 * s, 68 * s, '#fff'); g.rect(160 - 31 * s, 44 - 31 * s + 20, 62 * s, 62 * s, '#e60012'); g.text('Ａ', 160, 40, { size: XXL, align: 'center' }); g.text('を 押せ！！', 204, 54, { size: LG, outline: '#a01020' }); g.gauge(100, 106, 120, 6, 1 - (k - 10) / 80, '#ffe35a'); }
    if (state === 'flat') { g.text('ＭＩＳＳ', 160, 30, { size: XL, align: 'center', color: '#8aa8ff', outline: '#101a4a' }); if (miss > 1) g.text(miss > 2 ? '（正解は Ｂでした）' : 'ちゃんと Ａを 押した', 160, 70, { align: 'center', outline: '#000' }); } if (state === 'win') g.text(g.bug ? '……Ｂで 成功した' : 'ナイス回避！', 160, 40, { size: LG, align: 'center', color: '#ffe35a', outline: '#3a1a00' });
  };
  g.update = () => { if (state) st++; };
  return function* () {
    while (true) {
      state = ''; st = 0; k = 0; let win = null; while (win === null) { k++; if (k > 12 && g.in.a) win = !g.bug; else if (k > 12 && g.in.b) win = g.bug; else if (k > 90) win = false; yield; }
      state = win ? 'win' : 'flat'; g.sfx(win ? 'jump' : 'bad'); yield 14; if (!win) { g.sfx('boom'); g.shake(20, 6); miss++; if (miss === 3) g.aruaru(); } else { g.bgm('win'); g.bug ? g.aruaru() : g.clear(); } yield win ? 200 : 90; if (win && !g.bug) return;
    }
  };
});
})();
