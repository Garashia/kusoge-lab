/* 05 — AI・NPC・クエスト */
(() => {
'use strict';
const { scene, chara, pic, W, H, SM, MD, LG, XL, XXL, room, put } = KL;
const grass = () => KL.tileTex('.');

scene('npc-wall', { d3: true, goal: '仲間と 扉を あけろ！', a: '呼ぶ', demo: 'u200 A w100 A w300', shot: 8 }, g => {
  const w = KL.world3(g, { x: 2.8, z: -1, run: .1, sky: ['#3a3450', '#6a5a78'], fog: [14, 36, '#6a5a78'] }), pal = { x: 0, z: -2, yaw: 0, stuck: 0 }; let wait = 0, open = 0, call = 0; g.bgm('field');
  w.solids.push([0, 0, 4, 3.4, 3, .6], [-7, 0, 6, .5, 5, 24], [7, 0, 6, .5, 5, 24], [0, 0, 16, 14, 6, .5]); const plates = [[2.4, 14.8], [-2.4, 14.8]], on = (o, p) => Math.hypot(o.x - p[0], o.z - p[1]) < 1;
  g.update = () => {
    w.step(); if (call) call--; if (g.in.a) { call = 70; g.sfx('beep'); } const mine = plates.findIndex(p => on(w, p)), goal = mine >= 0 ? plates[1 - mine] : [w.x - .8, w.z - 1]; let tx = goal[0], tz = goal[1]; if (!g.bug && pal.z < 4.8 && w.z > 3) { tx = 2.4; tz = pal.x > 2.1 ? 6 : pal.z; }
    const dx = tx - pal.x, dz = tz - pal.z, d = Math.hypot(dx, dz); pal.run = d > .3; if (d > .3) { if (!g.bug && Math.abs(pal.x) < 2.2 && pal.z > 2.4 && pal.z < 5.4) pal.x += .08; pal.yaw = KL.turn(pal.yaw, Math.atan2(dx, dz), .2); const nx = pal.x + dx / d * .095, nz = pal.z + dz / d * .095, wall = Math.abs(nx) < 2 && nz > 3.35 && nz < 4.65; if (wall) { pal.stuck++; if (pal.stuck % 24 === 0) g.sfx('bump'); } else { pal.x = nx; pal.z = nz; } }
    if (mine >= 0) { wait++; if (g.bug && wait === 330) g.aruaru(); if (on(pal, plates[1 - mine]) && !open) { open = 1; g.sfx('door'); g.bgm('win'); g.clear(); } } if (open) open++;
  };
  const view = () => { const { r } = w; r.ground(-7, -8, 7, 16, KL.tileTex('_')); w.boxes(KL.wallTex(), 10); for (const p of plates) r.box(p[0], 0, p[1], 1.3, .08, 1.3, on(w, p) || on(pal, p) ? '#ffe35a' : '#8a5a5a'); const o = Math.min(2.4, open * .05); r.box(-1.2 - o, 0, 15.7, 2.4, 3.6, .3, '#8a5a28'); r.box(1.2 + o, 0, 15.7, 2.4, 3.6, .3, '#8a5a28'); w.me(); KL.man(r, 'ally', pal.x, 0, pal.z, pal.yaw, pal.run ? 'run' : 'idle', g.t); };
  g.draw = () => {
    w.cam(); view(); w.r.end(g); g.text('ふたりで のると ひらく 扉', 160, 8, { align: 'center', outline: '#000' }); if (wait > 40 && !open) g.text('あと 1人！', 160, 212, { align: 'center', outline: '#a01020', color: '#ffe35a' });
    if (wait > 60 && !open && g.bug) { w.r.begin({ eye: [pal.x + 2.2, 2, pal.z - 2.6], at: [pal.x, 1, pal.z + .4], sky: w.sky, fog: w.fog }); view(); w.r.cx.putImageData(w.r.im, 0, 0); g.rect(148, 28, 166, 134, '#fff'); g.c.drawImage(w.r.cv, 26, 0, 268, 210, 150, 30, 162, 127); g.rect(150, 30, 60, 18, '#c84a1a'); g.text('ガルド', 180, 31, { align: 'center' }); if (call || wait % 200 < 90) { g.win(160, 136, 150, 24, 'pop'); g.text('すぐ 行くぜ！', 170, 140, { color: '#333' }); } }
  };
  return function* () { };
});

scene('escort-suicide', { goal: '村長を 町まで 守れ！', a: '守る', demo: 'r300 w60 r300 w200', ok: 'r260', shot: 34 }, g => {
  const rows = put(put(room('T', '.'), 1, 9, '==================', '=================='), 16, 7, 'RRR', 'WDW'); const t = KL.town(g, rows, { x: 60, y: 168, dir: 'r', speed: 1.2, quiet: true }); let fail = 0, zz = true, fire = 0; g.bgm('field');
  const chief = { x: 36, y: 168, who: 'old', dir: 'r', solid: false }, drake = { x: 160, y: 118, pic: pic('dragon'), solid: false, dy: 0 }; t.npcs.push(chief); t.sprites.push(drake); let run = false, hp = 5;
  g.update = () => { t.step(); t.y = Math.max(152, t.y); if (!run && !g.box && !chief.off) { const dx = t.x - 24 - chief.x, dy = t.y - chief.y; chief.walking = Math.hypot(dx, dy) > 6; if (chief.walking) { chief.x += Math.sign(dx) * Math.min(1.2, Math.abs(dx)); chief.y += Math.sign(dy) * Math.min(1, Math.abs(dy)); chief.dir = dx > 0 ? 'r' : 'l'; } } if (fire) fire--; };
  t.above = () => {
    if (zz) g.text('Ｚｚｚ…', 96, 24 + Math.sin(g.t / 20) * 3, { outline: '#304060' }); if (fire) for (let i = 0; i < 16; i++) g.rect(98 - i * 2 + g.int(-6, 6), 60 + i * 5, 6 + i, 6 + i, g.pick(['#ffe35a', '#ff8a2a', '#ff4a2a'])); if (chief.tomb) g.img(pic('tomb'), chief.x, chief.y, { anchor: 'foot' });
    g.win(6, 4, 132, 26, 'black'); g.text('村長 HP ' + hp + '/5', 14, 9, { color: hp ? '#fff' : '#ff6a5a' }); g.text('失敗 ' + fail, 312, 8, { align: 'right', outline: '#000' });
  };
  g.draw = t.draw;
  return function* () {
    while (true) {
      yield () => t.x > 84; if (!g.bug) { yield () => t.x > 262; t.free = false; g.bgm('win'); yield* g.say('たすかったわい。竜を 起こさず\n来られるとはのう。', '村長'); g.clear(); return; }
      t.free = false; g.bgm('boss'); chief.mark = '！'; yield 20; chief.mark = null; yield* g.say(fail ? 'こんどこそ わしに まかせろ！！' : 'むっ、竜じゃ！\nわしに まかせろ！！', '村長', { auto: 26, noskip: true }); run = true; chief.dir = 'u'; chief.walking = true; t.free = true;
      while (chief.y > 124 || Math.abs(chief.x - 104) > 3) { chief.x += Math.sign(104 - chief.x) * Math.min(2.2, Math.abs(104 - chief.x)); if (chief.y > 124) chief.y -= 1.3; yield; } g.sfx('bump'); yield* g.say('えいっ（ぺちっ）', '村長', { auto: 30, noskip: true }); zz = false; yield 24; fire = 50; g.sfx('boom'); g.shake(30, 5); yield 34; hp = 0; chief.off = true; chief.tomb = true; chief.walking = false; g.bgm('lose'); fail++; if (fail === 2) g.aruaru(); t.free = false;
      yield* g.say('村長が たおれた。クエスト失敗。', null, { auto: 60, noskip: true }); yield* g.cut(() => { Object.assign(chief, { x: 36, y: 168, off: false, tomb: false, dir: 'r' }); t.x = 60; t.y = 168; hp = 5; run = false; zz = true; t.free = true; g.bgm('field'); });
    }
  };
});

scene('enemy-omniscience', { goal: '見つからずに 出口へ！', a: '箱をかぶる', demo: 'r60 w170 A r110 w300 A w60', ok: 'r160 u130 r16 u20', shot: '225' }, g => {
  const rows = put(put(put(put(room('%', '_'), 6, 8, '%%%%%%%%%'), 6, 5, '%%%'), 12, 4, '%', '%', '%'), 16, 0, 'DD'); const t = KL.town(g, rows, { x: 32, y: 208, dir: 'r', quiet: true }); let boxed = false, caught = 0, alarm = 0; g.bgm('spooky');
  const home = [[120, 72, 'l'], [184, 100, 'l'], [60, 60, 'l'], [280, 190, 'd']], guards = home.map(([x, y, dir]) => ({ x, y, who: 'guard', dir, solid: false })); t.npcs.push(...guards); const vec = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] };
  g.trace = () => [t.x | 0, t.y | 0, caught];
  const seen = n => { const [vx, vy] = vec[n.dir], dx = t.x - n.x, dy = t.y - n.y, f = dx * vx + dy * vy; return f > 0 && f < 60 && Math.abs(dx * vy - dy * vx) < f * .5; };
  g.update = () => {
    if (g.in.a && !alarm) { boxed = !boxed; g.sfx('bump'); } t.speed = boxed ? .8 : 1.35; t.step(); if (alarm) { alarm++; if (alarm > 26) for (const n of guards) { const dx = t.x - n.x, dy = t.y - n.y, d = Math.hypot(dx, dy); if (d > 18) { n.x += dx / d * 2.6; n.y += dy / d * 2.6; n.walking = true; n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : dy > 0 ? 'd' : 'u'; } } }
    if (!g.bug && t.y < 34 && t.x > 250) { if (!g.done) g.bgm('win'); g.clear(); }
  };
  t.hide = false; t.below = () => { for (const n of guards) { if (alarm) break; const [vx, vy] = vec[n.dir]; g.c.fillStyle = '#ffe35a50'; g.c.beginPath(); g.c.moveTo(n.x, n.y - 10); g.c.lineTo(n.x + vx * 58 - vy * 28, n.y - 10 + vy * 58 - vx * 28); g.c.lineTo(n.x + vx * 58 + vy * 28, n.y - 10 + vy * 58 + vx * 28); g.c.fill(); } };
  t.above = () => { if (boxed) { g.rect(t.x - 11, t.y - 18, 22, 18, '#8a5a28'); g.rect(t.x - 10, t.y - 17, 20, 16, '#d8a860'); g.rect(t.x - 1, t.y - 17, 2, 16, '#c08a40'); g.rect(t.x - 5, t.y - 9, 10, 2, '#5a3010'); } g.text('発見された回数 ' + caught, 10, 222, { outline: '#000' }); if (alarm && g.t % 30 < 20) g.text('！ALERT！', 160, 104, { size: LG, align: 'center', color: '#ff4a4a', outline: '#fff' }); };
  g.draw = t.draw;
  return function* () {
    const lines = [['そこだ！ カベの むこうに いるな！', 'うしろを 向いていた兵士'], ['その箱、ぜったい 人が はいってる！', '見てもいない 兵士'], ['なんとなく わかる！', '全員']];
    while (true) {
      yield () => (g.bug ? t.x > 76 + caught * 4 : guards.some(seen) && !boxed); t.free = false; alarm = 1; g.sfx('beep'); g.bgm('boss'); for (const n of guards) n.mark = '！'; yield 46; caught++; yield* g.say(...(g.bug ? lines[Math.min(2, caught - 1)] : ['いたぞ！（ちゃんと 見て 発見）', '兵士']), { auto: 50, noskip: true }); if (caught === 2) g.aruaru();
      yield* g.cut(() => { guards.forEach((n, i) => { [n.x, n.y, n.dir] = home[i]; n.mark = null; n.walking = false; }); t.x = 32; t.y = 208; alarm = 0; t.free = true; g.bgm('spooky'); });
    }
  };
});

scene('npc-blocks-door', { goal: '家から 出ろ！', a: 'はなす', demo: 'd70 A*30/50', ok: 'd70 A*3/60 w60 d120', shot: 30 }, g => {
  const rows = ['####################', '####################', '#WWWWWWWWWWWWWWWWWW#', ...Array(6).fill('#wwwwwwwwwwwwwwwwww#'), '#########ww#########', '#########ww#########', '....,....==......,..', '.........==.........', ',........==....,....', '.........==.........']; put(rows, 3, 2, 'O'); put(rows, 14, 2, 'O'); put(rows, 2, 4, 'XX');
  const t = KL.town(g, rows, { y: 80, dir: 'd' }); let n = 0, clock = 0, tint = 0; g.bgm('town'); const man = { x: 160, y: 162, who: 'man', dir: 'u', r: 14, ry: 9, reach: 32, *talk() {
    n++; if (!g.bug) { yield* g.say('いい てんきだね。\nおっと、じゃまだったか。ごめんよ。', '村びと'); man.walking = true; man.dir = 'd'; while (man.y < 204) { man.y += 1; yield; } man.dir = 'r'; while (man.x < 200) { man.x += 1; yield; } man.walking = false; man.talk = null; return; }
    yield* g.say(n === 5 ? 'いい てんきだね。（大雨）' : 'いい てんきだね。', '村びと'); if (n === 3) g.aruaru(); if (n > 1) { yield* g.cut(() => { clock++; tint = [0, .35, .55, .1, .3][clock % 5]; }, 10); }
  } }; t.npcs.push(man, { x: 60, y: 110, who: 'girl' });
  g.update = () => { t.step(); if (t.y > 196 && !g.done) { g.bgm('win'); g.clear(); } };
  t.above = () => { g.rect(208, 60, 60, 30, '#e8e8f0'); g.rect(208, 60, 16, 30, '#fff'); g.rect(224, 66, 44, 24, '#d8404a'); if (tint) { g.c.globalAlpha = tint; g.rect(0, 0, W, H, clock % 5 === 1 ? '#c04a10' : '#0a0a4a'); g.c.globalAlpha = 1; } if (n >= 5 && n < 8) for (let i = 0; i < 40; i++) g.rect(i * 37 % 320, (i * 53 + g.t * 6) % 240, 1, 8, '#a0c8ff'); g.text(['朝', '夕方', '夜', 'つぎの日の 朝', 'つぎの日の 昼'][Math.min(4, clock)] + (clock > 4 ? '（' + clock + '回目）' : ''), 10, 6, { outline: '#000' }); };
  g.draw = t.draw; return () => KL.talkLoop(g, t);
});

scene('objective-missing', { d3: true, goal: '巨大グモを たおせ！', a: '斬る', demo: 'u260 A*20/30', shot: 40 }, g => {
  const w = KL.world3(g, { z: -4, run: .11, sky: ['#c87a4a', '#ffd8a0'], fog: [16, 44, '#ffd8a0'] }); let here = 0, cut = 0, hp = 3, dead = 0; g.bgm('field');
  g.update = () => { w.step(); w.z = Math.min(w.z, hp > 0 ? 11.4 : 16); if (cut) { cut--; w.pose = 'attack'; } if (w.z > 10) here++; if (here === 1) { g.bgm(g.bug ? null : 'boss'); g.sfx('bell'); } if (g.in.a && !cut) { cut = 18; g.sfx('slash'); if (!g.bug && here && hp > 0) { hp--; g.sfx('hit'); g.shake(8, 3); if (!hp) { dead = 1; g.bgm('win'); g.clear(); } } } if (dead) dead++; if (g.bug && here === 260) g.aruaru(); if (g.bug && here % 150 === 60) g.sfx('fall'); };
  g.draw = () => {
    w.cam({ eye: [w.x + .5, 3.3, w.z - 5], at: [w.x * .5, .9, w.z + 3] }); const { r } = w; r.ground(-60, -30, 60, 70, KL.tileTex('s')); for (const [x, z] of [[-6, 2], [7, 6], [-8, 14], [8, 18]]) r.box(x, 0, z, 1.6, 1 + (z & 3) * .5, 1.4, KL.tileTex('e'));
    r.face([[-2.6, .03, 10.4], [2.6, .03, 10.4], [2.6, .03, 15.6], [-2.6, .03, 15.6]], KL.tex('zone', 32, 32, p => { p.x.clearRect(0, 0, 32, 32); for (let a = 0; a < 6.28; a += .04) { p.dot(Math.round(16 + Math.cos(a) * 14), Math.round(16 + Math.sin(a) * 14), '#ff3030'); p.dot(Math.round(16 + Math.cos(a) * 13), Math.round(16 + Math.sin(a) * 13), '#ff3030'); } }), [[0, 0], [32, 0], [32, 32], [0, 32]], 1);
    if (!g.bug && hp > 0 && w.z > 4) r.sprite(0, 0, 13.5, 4.6, 3.3, KL.texOf('spider', pic('spider')), 1.05); if (g.bug && here > 60) { const x = (here * .06) % 16 - 8; r.sprite(x, Math.abs(Math.sin(here / 9)) * .5, 13, .8, .8, KL.tex('weed', 16, 16, p => { for (let i = 0; i < 26; i++) p.line(8 + Math.cos(i) * 7, 8 + Math.sin(i * 1.7) * 7, 8 + Math.cos(i * 2.3) * 7, 8 + Math.sin(i) * 7, 1, i % 2 ? '#a87a3a' : '#7a5424'); })); }
    KL.disc(r, w.x, w.z, .4); w.me(); const m = r.at(0, g.bug ? 1.6 : 4, 13); r.end(g); if (m && (g.bug || hp > 0)) { const y = Math.max(52, m[1]) + Math.sin(g.t / 8) * 4; g.text('▼', KL.clamp(m[0], 20, 300), y, { size: XL, align: 'center', color: '#ffe35a', outline: '#a01020' }); } if (dead && dead < 34) KL.boom(g, 160, 100, 60, dead);
    g.win(6, 6, 200, 44, 'black'); g.text('◆ 巨大グモを たおせ', 14, 10, { color: '#ffe35a' }); g.text((hp ? 0 : 1) + ' / 1　のこり ' + Math.max(0, Math.round(12 - w.z)) + 'm', 14, 29); if (g.bug && here > 90) g.text(['ヒュウウウ……', '（だれも いない）', '（場所は あっている）'][Math.floor((here - 90) / 90) % 3], 160, 206, { align: 'center', outline: '#5a2a10' });
  };
  return function* () { };
});

scene('quest-order', { goal: 'おばあさんを 助けろ！', a: 'はなす', demo: 'u84 A*4/60 w10 A*6/60', shot: 40 }, g => {
  const rows = put(put(room('T', '.'), 3, 1, 'RRRRR', 'RRRRR', 'WWDOW'), 9, 4, ...Array(10).fill('==')); const t = KL.town(g, rows, { y: 206 }); let have = false, asked = 0; g.bgm('town');
  const herb = { x: 160, y: 150, pic: pic('herb'), solid: false, flat: true }, gran = { x: 160, y: 72, who: 'granny', *talk() {
    asked++; if (!g.bug) { yield* g.say('腰が いたくてのう。薬草が……\nおや、もう 持っているじゃないか！', 'おばあさん'); g.bgm('item'); have = false; yield* g.say('ありがとうよ。なおったわい！', 'おばあさん'); g.clear(); return; }
    if (asked === 1) { yield* g.say('腰が いたくてのう。道に 生えている\n薬草を 1つ とってきて おくれ。', 'おばあさん'); g.sfx('bell'); g.quest = true; } else { yield* g.say('まだかい？ 薬草は 道に\n生えているよ。', 'おばあさん'); if (asked === 2) { g.aruaru(); yield* g.say('（いま 手に 持っている）'); } else yield* g.say('（もう 1本も 生えていない）'); }
  } }; t.sprites.push(herb); t.npcs.push(gran, { x: 250, y: 130, who: 'girl' });
  g.update = () => { t.step(); if (!herb.off && t.y < 160) { herb.off = true; have = true; g.bgm('item'); g.got = 60; } if (g.got) g.got--; };
  t.above = () => { if (!herb.off && g.t % 40 < 20) g.text('★', 172, 128, { size: SM, color: '#fff' }); if (g.got) { g.img(pic('herb'), t.x, t.y - 26, { anchor: 'foot' }); g.text('薬草を ひろった！', 160, 112, { align: 'center', outline: '#104010' }); } g.win(196, 6, 118, 28, 'leaf'); g.text('薬草', 206, 12); g.text('×' + (have ? 1 : 0), 306, 12, { align: 'right', color: '#ffe35a' }); if (have) g.img(pic('herb'), 258, 20, { anchor: 'mid' }); if (g.quest) { g.win(196, 36, 118, 28, 'black'); g.text('依頼 薬草 0/1', 204, 42, { color: '#ff9a8a' }); } };
  g.draw = t.draw; return () => KL.talkLoop(g, t);
});

scene('escort-pace', { d3: true, goal: '旅人の となりを 歩け！', a: '走る', demo: 'w10 u90 u70h u100 u70h u100 u70h u100 u70h u100 u70h u100', ok: 'u900', shot: 20 }, g => {
  const w = KL.world3(g, { x: -1, z: 0, run: .034 }), npc = { x: .9, z: .6 }; let told = 0, resets = 0, sorry = 0, gap = 0; g.bgm('field'); const story = 'この世界には 大きな秘密が ある。\nよいか、よく聞け。その秘密とは\n', full = story + '……スライムは 食べられる！';
  g.update = () => {
    if (g.t < 82) return; const fast = g.in.ah; w.run = fast ? .115 : .034; w.step(); w.x = KL.clamp(w.x, -2, -.4); gap = w.z - npc.z; const near = Math.abs(gap) < 1.7; npc.v = g.bug ? .066 : Math.max(0, w.speed + KL.clamp(gap, -.02, .02)); npc.z += npc.v;
    if (sorry) { sorry--; if (sorry === 0) told = 0; } else if (near) { told += .34; if (g.bug && told > story.length - 4) { npc.boost = 1; } } else if (told > 6) { sorry = 80; resets++; g.sfx('bad'); if (resets === 3) g.aruaru(); } if (g.bug && told >= story.length) told = story.length;
    if (!g.bug && told >= full.length && !g.done) { g.bgm('win'); g.clear(); }
  };
  g.draw = () => {
    w.cam({ eye: [w.x + .6, 2.5, w.z - 4.6], at: [0, 1.1, w.z + 1.6] }); const { r } = w; r.ground(-60, w.z - 20, 60, w.z + 70, grass()); r.ground(-2.4, w.z - 20, 2.4, w.z + 70, KL.tileTex('='), .02); for (let i = Math.floor(w.z / 6) - 1; i < w.z / 6 + 8; i++) { KL.tree3(r, i % 2 ? -5 : 5.4, i * 6); r.box(i % 2 ? 3 : -3, 0, i * 6 + 2, .2, .8, .2, '#8a5a28'); }
    KL.man(r, 'old', npc.x, 0, npc.z, 0, npc.v > .01 ? 'walk' : 'idle', g.t * 1.2); w.me(); r.end(g); g.win(6, 172, 308, 62); g.text('旅の賢者', 16, 160, { color: '#ffe35a', outline: '#000' }); g.lines(sorry ? '離れすぎじゃ！\n……では、最初から 話すぞ。' : (g.bug ? story : full).slice(0, Math.floor(told)), 16, 180, 288, { color: sorry ? '#ff9a8a' : '#fff', gap: 18 });
    g.win(60, 6, 200, 40, 'black'); g.rect(80, 30, 160, 4, '#444'); g.rect(80 + 80 - 26, 30, 52, 4, '#5af08a'); const k = 160 + KL.clamp(gap, -5, 5) * 15; g.rect(k - 3, 25, 6, 14, Math.abs(gap) < 1.7 ? '#5af08a' : '#ff4a4a'); g.text('おそい', 66, 10, { size: SM }); g.text('はやい', 254, 10, { size: SM, align: 'right' }); g.text(g.in.ah && w.speed ? 'おいこす！' : gap < -1 ? 'おいつけない！' : '', 160, 10, { size: SM, align: 'center', color: '#ffe35a' }); if (g.bug && resets) g.text('話し直し ' + resets + '回', 310, 50, { align: 'right', outline: '#103050' });
  };
  return function* () { };
});

scene('ai-turn-long', { goal: '敵のターンを 待て！', a: 'まつ', b: '', demo: 'A*60/20', shot: 60 }, g => {
  const rows = ['..T......~~~........', '...,.....~~~....T...', '.........~~~........', '....T....bbb....,...', '.........bbb........', ',........~~~........', '......T..~~~....T...', '.........~~~........', '...,.....~~~........', '....................', '..T.......,.........', '...............T....', '....................', '.,.............,....', '....................'];
  const foes = []; for (let i = 0; i < 24; i++) foes.push({ x: 12.5 + i % 6 * 1.15, y: 1.5 + Math.floor(i / 6) * 2.4 + i % 2 * .5, c: ['#3a8af0', '#e8603a', '#4ab84a'][i % 3] }); let cur = -1, mode = 'foe', t = 0, cx = 200, cy = 40, note = ''; g.bgm('battle');
  g.update = () => { if (g.t > 82 && mode === 'foe') t++; };
  g.draw = () => {
    KL.paint(g, rows); g.c.fillStyle = '#00000018'; for (let i = 0; i < 20; i++) g.c.fillRect(i * 16, 0, 1, H); for (let i = 0; i < 15; i++) g.c.fillRect(0, i * 16, W, 1); for (const f of foes) { if (f.dead) continue; g.img(KL.slime(f.c), f.x * 16, f.y * 16 + 14 + Math.sin(g.t / 14 + f.x) * 1.5, { anchor: 'foot', scale: .75 }); } for (const [x, y, who] of [[52, 100, 'hero'], [36, 140, 'ally'], [70, 152, 'girl']]) { g.img(chara(who, 'r', (g.t >> 5) % 2), x, y, { anchor: 'foot' }); if (cur > 6 && g.bug) g.text('Ｚｚ', x + 6, y - 36 + Math.sin(g.t / 20 + x) * 2, { size: SM, outline: '#000' }); }
    if (cur >= 0) { const s = 13 + Math.sin(g.t / 5) * 2; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.rect(cx + a * s - 3, cy + b * s, 6, 2, '#ffe35a'); g.rect(cx + a * s, cy + b * s - 3, 2, 6, '#ffe35a'); } if (note) { const ny = cy < 48 ? cy + 18 : cy - 42; g.win(KL.clamp(cx - 50, 6, 210), ny, 104, 22, 'pop'); g.text(note, KL.clamp(cx - 50, 6, 210) + 52, ny + 3, { align: 'center', color: '#333' }); } }
    g.rect(0, 176, W, 44, mode === 'foe' ? '#a01828' : '#1858b0'); g.rect(0, 176, W, 1, '#fff'); g.rect(0, 219, W, 1, '#fff'); g.text(mode === 'foe' ? '敵のターン' : 'あなたのターン！', 12, 186, { size: LG }); if (mode === 'foe') { g.text(Math.max(0, cur + 1) + ' / 24 体目', 310, 180, { align: 'right' }); g.text('待ち時間 ' + KL.mmss(t), 310, 199, { align: 'right', color: '#ffe35a' }); }
  };
  return function* () {
    if (!g.bug) { note = ''; for (let k = 0; k < 40; k++) { for (const f of foes) f.x -= .04; yield; } mode = 'you'; g.sfx('bell'); yield () => g.in.a; g.flash(); g.sfx('boom'); for (const f of foes) f.dead = true; g.bgm('win'); g.clear(); yield* g.say('24体が 0.7秒で うごいた。\n気もちよく 反撃できた！'); return; }
    let round = 0; while (true) { for (cur = 0; cur < 24; cur++) { const f = foes[cur], tx = f.x * 16, ty = f.y * 16 + 4; for (let k = 0; k < 22; k++) { cx += (tx - cx) * .2; cy += (ty - cy) * .2; yield; } note = '……'; yield 34; note = 'うーん……'; yield 34; note = '（考え中）'; yield 30; if (cur % 3 === 2) { note = 'やっぱり…'; yield 34; } note = 'たいき'; g.sfx('ok'); yield 22; note = ''; if (cur === 3 && !round) g.aruaru(); } round++; }
  };
});

scene('team-swap', { goal: '仲間と いっしょに 勝て！', a: '斬る', demo: 'A*50/30', shot: 40 }, g => {
  let phase = 'line', hp = 100, cut = 0, foeHp = 6, dead = 0, near = 0; g.bgm('battle'); const pals = [{ who: 'ally', x: 74, home: 74, name: 'ガルド' }, { who: 'girl', x: 34, home: 34, name: 'ミーナ' }], foes = [{ who: 'rival', x: 236 }, { who: 'ninja', x: 266 }, { who: 'guard', x: 298 }]; let me = 116, hurt = 0, mood = '';
  g.update = () => { if (cut) cut--; if (hurt) hurt--; if (dead) dead++; if (g.in.a && phase === 'fight' && !cut) { cut = 16; g.sfx('slash'); if (!g.bug) { foeHp--; g.sfx('hit'); if (foeHp === 0) { dead = 1; g.bgm('win'); g.clear(); } } } };
  g.draw = () => {
    KL.backdrop(g, 'dusk'); g.rect(0, 184, W, 56, '#c89a5a'); g.rect(0, 184, W, 3, '#e8c080'); const team = (n, x, red, name, face) => { g.rect(x - 15, 196, 30, 4, red ? '#e02a3a' : '#2a6ae0'); g.img(chara(n.who, face, (g.t >> 3) % 2 && phase === 'fight' ? 1 : 0), x, 200, { anchor: 'foot', scale: 2 }); if (name) { g.rect(x - KL.textWidth(name, SM) / 2 - 3, 137, KL.textWidth(name, SM) + 6, 13, red ? '#e02a3a' : '#2a6ae0'); g.text(name, x, 138, { size: SM, align: 'center' }); } };
    const turned = g.bug && phase === 'fight'; for (const p of pals) team(p, p.x, turned, p.name, turned ? 'r' : 'r'); if (!dead) for (const f of foes) team(f, f.x, true, '', 'l'); else KL.boom(g, 266, 160, 60, Math.min(33, dead)); team({ who: 'hero' }, me + (hurt ? g.int(-2, 2) : 0), false, 'あなた', me > 100 && turned && g.t % 60 < 30 ? 'l' : 'r'); if (cut) g.img(pic('sword'), me + 26, 150 + (16 - cut) * 2, { anchor: 'mid', rot: .5 + (16 - cut) * .12 });
    const b = phase === 'line' ? 3 : g.bug ? 1 : 3, rr = phase === 'line' ? 3 : g.bug ? 5 : dead ? 0 : 3; g.rect(0, 0, 160, 34, '#2a6ae0'); g.rect(160, 0, 160, 34, '#e02a3a'); g.text('あなたのチーム', 8, 2, { size: SM }); g.text(b + '人', 150, 4, { size: LG, align: 'right' }); g.text('敵チーム', 312, 2, { size: SM, align: 'right' }); g.text(rr + '人', 170, 4, { size: LG }); if (hurt) KL.boom(g, me, 160, 20, 26 - hurt); g.gauge(10, 46, 120, 8, hp / 100, '#4ae06a'); if (mood) g.text(mood, 160, 74, { size: LG, align: 'center', outline: '#3a1020', color: '#ffe35a' });
  };
  return function* () {
    yield* g.say('いくぞ 相棒！\nおれたち 3人なら 負けない！', 'ガルド', { y: 62 }); mood = '試合開始！'; g.sfx('bell'); yield 50; mood = ''; phase = 'fight'; if (!g.bug) { yield 30; mood = 'せーの！'; while (!dead) { for (const p of pals) p.x = p.home + 50 + Math.abs(Math.sin(g.t / 9)) * 20; yield; } mood = 'チームの 勝利！'; return; }
    g.bgm('boss'); mood = 'ん？'; yield 40; mood = ''; let n = 0; while (true) { for (let k = 0; k < 16; k++) { pals[0].x = KL.lerp(pals[0].home, me - 22, Math.sin(k / 16 * Math.PI)); pals[1].x = KL.lerp(pals[1].home, me - 40, Math.sin(k / 16 * Math.PI)); for (const [i, f] of foes.entries()) f.x = KL.lerp([236, 266, 298][i], me + 26 + i * 18, Math.sin(k / 16 * Math.PI)); if (k === 8) { hurt = 24; hp = Math.max(3, hp - 17); g.sfx('hit'); g.shake(10, 4); } yield; } n++; if (n === 1) { yield 14; yield* g.say('くらえ！ 敵の リーダーめ！', 'ガルド', { y: 62, auto: 46, noskip: true }); } if (n === 3) g.aruaru(); mood = n > 3 ? '1 対 5' : ''; yield 40; }
  };
});

scene('contradictory-objective', { goal: '条件を ぜんぶ みたせ！', a: '斬る', demo: 'w20 A w300 w500', ok: 'w20 A*6/40', shot: 60 }, g => {
  let cut = 0, time = 360, foes = [{ x: 196 }, { x: 262 }], state = 'play', which = 0, tries = 0; g.bgm('battle'); const jobs = g.bug ? ['敵を ぜんぶ たおせ', '敵を 1匹も たおすな'] : ['敵を ぜんぶ たおせ', '時間内に おわらせろ'];
  g.update = () => {
    if (cut) cut--; for (const f of foes) if (f.dead) f.dead++; if (state !== 'play' || g.t < 86) return; time--; if (g.in.a && !cut) { cut = 16; g.sfx('slash'); const f = foes.find(q => !q.dead); if (f) { f.dead = 1; g.sfx('hit'); g.shake(6, 2); if (g.bug) { state = 'fail'; which = 1; } else if (!foes.find(q => !q.dead)) { state = 'win'; g.bgm('win'); g.clear(); } } } if (time <= 0) { state = 'fail'; which = 0; }
  };
  g.draw = () => {
    KL.backdrop(g, 'day'); g.rect(0, 186, W, 54, '#5cb84a'); const t = foes.find(q => !q.dead); g.img(chara('hero', 'r', cut ? 1 : 0), cut && t ? t.x - 40 : 92, 200, { anchor: 'foot', scale: 2 }); if (cut) g.img(pic('sword'), (t ? t.x - 40 : 92) + 24, 160 + (16 - cut) * 2, { anchor: 'mid', rot: .4 + (16 - cut) * .14 }); for (const f of foes) { if (!f.dead) g.img(KL.slime('#4ab84a'), f.x, 200 + Math.abs(Math.sin(g.t / 14 + f.x)) * -5, { anchor: 'foot', scale: 1.7 }); else if (f.dead < 34) KL.boom(g, f.x, 180, 30, f.dead); }
    g.win(20, 8, 280, 74, 'paper'); g.text('クリア条件', 160, 14, { align: 'center', color: '#8a4a1a' }); jobs.forEach((s, i) => { const bad = state === 'fail' && which === i, good = state === 'win' || i === 0 && state === 'play' && foes.every(f => f.dead); g.text('①②'[i] + ' ' + s, 36, 36 + i * 21, { color: '#2a1a10' }); g.text(bad ? '×' : good ? '○' : '', 276, 32 + i * 21, { size: LG, align: 'center', color: bad ? '#e01020' : '#1a8a3a' }); }); g.text('のこり ' + Math.max(0, time / 60).toFixed(1), 160, 212, { align: 'center', outline: '#103010', color: time < 120 ? '#ff6a5a' : '#fff' });
    if (state === 'fail') { g.text('失敗！', 160, 98, { size: XXL, align: 'center', color: '#ff4a3a', outline: '#fff' }); g.text(which ? '1匹 たおしてしまった' : 'たおさずに 時間切れ', 160, 150, { align: 'center', outline: '#a01020' }); }
  };
  return function* () { while (true) { yield () => state === 'fail'; g.sfx('bad'); g.bgm('lose'); tries++; if (tries === 2) g.aruaru(); yield 110; yield* g.cut(() => { state = 'play'; time = 240; foes = [{ x: 196 }, { x: 262 }]; g.bgm('battle'); }); } };
});
})();
