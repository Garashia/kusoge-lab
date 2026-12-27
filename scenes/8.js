/* 08 — 開発・仕様・テスト */
(() => {
'use strict';
const { scene, chara, pic, W, H, SM, MD, LG, XL, XXL, room, put } = KL;

scene('debug-leftover', { goal: '村長に 会え！', a: 'しらべる', b: 'デバッグ', demo: 'u28 r34 A*4/40 u36 l34 u20 A*6/40 r40 u10 A*8/40', shot: 40 }, g => {
  const rows = put(put(put(room('T', '.'), 9, 6, '==', '==', '==', '==', '==', '==', '==', '=='), 2, 3, ...(g.bug ? ['.....', '.....', '.....', '.....'] : ['RRRRR', 'RRRRR', 'WOWOW', 'WODOW'])), 13, 2, ...(g.bug ? ['.....', '.....', '.....'] : ['RRRRR', 'WOWOW', 'WODOW']));
  const t = KL.town(g, rows, { y: 212 }); let gold = 300, god = false, n = 0; g.bgm('town'); if (!g.bug) g.btn('しらべる', '');
  const man = { x: 206, y: 178, who: g.bug ? 'mannequin' : 'man', reach: 30, *talk() { n++; yield* g.say(g.bug ? '（ここに あとで\n　かっこいい セリフを 入れる）' : 'やあ、勇者さん！ 村長なら\nこの先の 広場に いるよ。', g.bug ? 'npc_man_copy2' : '村人'); } };
  const elder = { x: 160, y: 88, who: 'old', reach: 30, *talk() { n++; yield* g.say(g.bug ? 'あああああああああああああ\nああああああ　てすと　ああ' : 'よくぞ まいった！\nそなたに この剣を さずけよう。', g.bug ? 'test_npc_07' : '村長'); if (!g.bug) { g.bgm('item'); t.gift = 1; yield* g.say('はがねの剣を 手に入れた！\n攻撃力 24'); g.clear(); yield 20; g.bgm('town'); } } };
  const box = { x: 214, y: 92, pic: pic('chest'), reach: 32, off: !g.bug, *use() { box.pic = pic('chestopen'); g.bgm('item'); t.gift = 1; yield* g.say('てすとのけん を 手に入れた！\n攻撃力 9999　説明：せつめい'); g.aruaru(); g.bgm('town'); yield* g.say('（出荷前に けすこと！！）', 'メモ'); } };
  t.npcs.push(man, elder); t.sprites.push(box); g.update = () => { t.step(); if (g.bug && g.in.b && !g.box) { god = !god; gold += 99999999; g.sfx('coin'); } };
  t.below = () => { if (g.bug) for (const [x, y, w, h, s] of [[2, 3, 5, 4, '家（仮）'], [13, 2, 5, 3, '家（仮）2']]) { g.rect(x * 16, y * 16, w * 16, h * 16, '#fff'); g.rect(x * 16 + 2, y * 16 + 2, w * 16 - 4, h * 16 - 4, '#b8b8c0'); g.text(s, (x + w / 2) * 16, (y + h / 2) * 16 - 8, { align: 'center', color: '#222' }); } };
  t.above = () => {
    if (t.gift) g.img(pic('sword'), t.x + 12, t.y - 6, { anchor: 'foot' }); if (!g.bug) return; const c = g.c; c.lineWidth = 1;
    for (const q of [...t.npcs, ...t.sprites, t]) { c.strokeStyle = q === t ? '#0f0' : '#f0f'; c.strokeRect(Math.round(q.x - 11) + .5, Math.round(q.y - 27) + .5, 22, 28); }
    g.rect(0, 0, 150, 50, '#000000b0'); g.text('DEBUG BUILD 0.1', 4, 3, { size: SM, color: '#5aff5a' }); g.text('x=' + t.x.toFixed(2) + ' y=' + t.y.toFixed(2), 4, 15, { size: SM, color: '#5aff5a' }); g.text('gold=' + gold + (god ? ' 無敵ON' : ''), 4, 27, { size: SM, color: '#5aff5a' }); g.text('FLAG_村=1 FLAG_仮=1', 4, 39, { size: SM, color: '#5aff5a' });
    g.text('TODO: 看板', 92, 190, { align: 'center', color: '#fff', outline: '#a02020' });
  };
  g.draw = t.draw; return () => KL.talkLoop(g, t);
});

/* one landscape, many machines */
function postcard(w, g, fancy) {
  const r = w.r; w.sky = fancy ? ['#2a4ab8', '#ffc890'] : ['#4aa4f0', '#d0ecff']; w.fog = fancy ? [20, 60, '#ffc890'] : [18, 46, '#d0ecff']; w.cam(); r.ground(-60, -20, 60, 60, KL.tileTex('.')); r.ground(-1.2, -20, 1.2, 20, KL.tileTex('='), .02); r.ground(-60, 9, -4, 15, KL.tileTex('~'), .03, 8); r.ground(4, 9, 60, 15, KL.tileTex('~'), .03, 8); KL.castle3(r, 0, 22, .9);
  for (const [x, z] of [[-5, 4], [5.4, 3], [-7, 8], [7.6, 7], [-3.6, 18], [3.8, 17], [-9, 2], [9.6, 1]]) KL.tree3(r, x, z); KL.disc(r, w.x, w.z, .4); w.me();
}
scene('platform-drift', { d3: true, goal: 'どの機種でも 遊べ！', a: '機種をかえる', demo: 'u40 A u50 A u50 A u60', shot: 30 }, g => {
  const w = KL.world3(g, { z: -4 }); let m = 0, at = 0; g.bgm('field'); const names = ['宣伝に つかった ＰＣ', '据置機 版', '携帯機 版', '電卓 版'], stars = ['★★★★★', '★★★☆☆', '★☆☆☆☆', '☆☆☆☆☆'];
  const low = KL.mk(80, 60, () => {}), lx = low.getContext('2d', { willReadFrequently: true }), GB = [[20, 50, 30], [60, 110, 50], [130, 170, 40], [190, 214, 80]];
  g.update = () => { w.step(); w.z = Math.min(w.z, 12); w.x = KL.clamp(w.x, -3, 3); at++; if (g.in.a && m < 3) { m++; at = 0; g.sfx('ok'); if (g.bug) g.bgm(['field', 'field', 'town', null][m]); } if (m === 3 && at === 70) { g.aruaru(); if (!g.bug) g.bgm('win'); g.clear(); } };
  const into = (x, y, ww, hh) => { w.r.cx.putImageData(w.r.im, 0, 0); g.c.drawImage(w.r.cv, 0, 0, W, H, x, y, ww, hh); };
  g.draw = () => {
    g.rect(0, 0, W, H, '#c8a878'); g.rect(0, 196, W, 44, '#8a5a34'); g.rect(0, 196, W, 3, '#a87848'); const good = !g.bug; if (good || m < 3) postcard(w, g, good || m === 0);
    if (m === 0) { g.rect(28, 6, 264, 190, '#181820'); into(36, 14, 248, 170); g.rect(140, 196, 40, 12, '#181820'); g.rect(110, 206, 100, 5, '#181820'); for (let i = 0; i < 26; i++) g.rect(36 + (i * 53 + g.t * .3) % 246, 20 + (i * 37 + g.t * .1 * (i % 3 + 1)) % 100, 2, 2, '#fff6c0'); }
    if (m === 1) { g.rect(34, 6, 252, 186, '#6a4a34'); g.rect(42, 14, 236, 170, '#111'); into(48, 18, 224, 162); if (g.bug) { const step = 3; for (let y = 18; y < 180; y += step) g.rect(48, y, 224, 1, '#00000050'); g.rect(48, 18, 224, 162, '#80706038'); } g.rect(90, 192, 140, 20, '#c8c8d0'); g.rect(100, 200, 60, 3, '#444'); }
    if (m === 2) {
      g.rect(66, 4, 188, 206, '#b8b8c4'); g.rect(66, 4, 188, 3, '#e0e0e8'); g.rect(80, 14, 160, 124, '#44485a');
      if (good) into(84, 18, 152, 114); else { w.r.cx.putImageData(w.r.im, 0, 0); lx.imageSmoothingEnabled = true; lx.drawImage(w.r.cv, 0, 0, W, H, 0, 0, 80, 60); const im = lx.getImageData(0, 0, 80, 60), d = im.data; for (let i = 0; i < d.length; i += 4) { const v = (d[i] * .3 + d[i + 1] * .5 + d[i + 2] * .2) / 64 + ((i / 4 % 2 + (i / 320 | 0)) % 2 ? .3 : -.3), q = GB[KL.clamp(Math.floor(v), 0, 3)]; d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; } lx.putImageData(im, 0, 0); g.c.drawImage(low, 84, 18, 152, 114); }
      g.rect(88, 164, 36, 12, '#33353f'); g.rect(100, 152, 12, 36, '#33353f'); g.rect(180, 170, 18, 18, '#a02050'); g.rect(206, 156, 18, 18, '#a02050');
    }
    if (m === 3) {
      g.rect(80, 4, 160, 206, '#3a3e48'); g.rect(80, 4, 160, 3, '#5a5e6a'); g.rect(90, 14, 140, 62, '#8a9a7a'); if (good) into(94, 16, 77, 58), g.text('おなじ！', 176, 36, { size: SM, color: '#1a241a' }); else { const ink = '#1a241a'; g.text(['ﾕｳｼｬ ｱﾙｸ', 'ｼﾛ ｶﾞ ﾐｴﾙ', '(ｷﾚｲ)'][Math.floor(at / 40) % 3], 96, 18, { color: ink }); const wk = Math.floor(g.t / 10) % 2; g.text((wk ? ' ' : '') + 'o-   ^ ^ M', 96, 50, { size: LG, color: ink }); }
      for (let i = 0; i < 16; i++) { const x = 92 + i % 4 * 35, y = 86 + Math.floor(i / 4) * 30; g.rect(x, y, 30, 24, i % 4 === 3 ? '#e08030' : '#d8d8e0'); g.text('789÷456×123-0.=+'[i], x + 15, y + 4, { align: 'center', color: '#222' }); }
    }
    g.rect(0, 212, W, 28, '#e60012'); g.text(names[m], 8, 218, { color: '#fff' }); g.text(g.bug ? '画質' + stars[m] : '画質' + stars[0], 312, 218, { align: 'right', color: '#ffe35a' }); if (g.bug && m && at > 20) { g.win(166, 184, 148, 22, 'sys'); g.text('※同じ値段です', 240, 187, { align: 'center', color: '#c01020' }); }
  };
  return function* () { };
});

scene('localization-overflow', { goal: 'セーブして 終われ！', a: 'けってい', demo: 'w40 A w200', shot: '232' }, g => {
  let pan = 0, picked = -1, result = ''; g.bgm('town'); const head = 'あなたの 冒険の 記録を この機械の 奥の たいせつな 場所へ ', ends = ['保存します', '読みもどします', '複製します', '戻って 閉じます'], good = ['セーブ', 'ロード', 'コピー', 'もどる']; let i = 0;
  g.update = () => { if (picked >= 0) return; if (g.in.dy) { i = (i + g.in.dy + 4) % 4; g.sfx('cursor'); } if (g.in.tap) { const n = Math.floor((g.in.tap.y - 62) / 36); if (n >= 0 && n < 4) { i = n; g.in.a = true; } } if (g.in.a && g.t > 82) { picked = i; g.sfx('ok'); } };
  g.draw = () => {
    KL.paint(g, room('W', 'w')); g.rect(0, 0, W, 48, '#7a4a24'); g.text(g.bug ? '冒険的な 日記を あなたは どのように' : '冒険の書', 14 - pan, 16, { size: LG, outline: '#3a1a08' }); g.img(chara('old', 'l', (g.t >> 5) % 2), 292 - pan, 222, { anchor: 'foot', scale: 2 });
    for (let k = 0; k < 4; k++) { const y = 62 + k * 36, on = k === (picked >= 0 ? picked : i); g.rect(22 - pan, y, 96, 28, '#fff'); g.rect(24 - pan, y + 2, 92, 24, on ? '#e6447a' : '#2a6ac8'); const s = g.bug ? head + (k === picked ? '消去します' : ends[k]) : good[k]; g.bug ? g.text(s, 28 - pan, y + 6, { outline: on ? '#8a1040' : '#103060', color: picked === k && pan > 400 && g.t % 16 < 8 ? '#ff4a4a' : '#fff' }) : g.text(s, 70, y + 6, { align: 'center' }); if (on) g.text('▶', 6 - pan, y + 6, { outline: '#000' }); }
    if (g.bug && picked < 0) g.text('（全部 おなじに 見える……）', 160, 216, { align: 'center', outline: '#000' }); if (!g.bug) { g.win(136, 62, 170, 100, 'paper'); g.text('ゆうしゃ　Lv 42', 148, 72, { color: '#2a1a10' }); g.text('プレイ 38時間', 148, 96, { color: '#2a1a10' }); g.text(result || 'さいごの村', 148, 126, { color: '#a02030' }); }
    if (result && g.bug) { g.win(20, 74, 280, 88, 'sys'); g.text(result, 160, 86, { align: 'center', color: '#c01020' }); g.text('プレイ時間　38:12 → 0:00', 160, 112, { align: 'center', color: '#222' }); g.text('ご利用に 感謝する。', 160, 136, { align: 'center', color: '#222' }); }
  };
  return function* () { yield () => picked >= 0; if (!g.bug) { if (picked !== 0) { picked = -1; while (true) { yield () => picked >= 0; if (picked === 0) break; picked = -1; } } g.bgm('item'); result = 'セーブしました！'; g.clear(); return; } g.bgm(null); yield 24; const far = KL.textWidth(head, MD) - 190; while (pan < far) { pan = Math.min(far, pan + 7); if (g.t % 8 === 0) g.sfx('blip'); yield; } g.sfx('bad'); g.shake(20, 3); yield 80; pan = 0; result = '記録を 完全に 消去しました'; g.bgm('lose'); g.aruaru(); };
});

scene('race-condition', { goal: '魔王と 同時に斬れ！', a: '斬る', demo: 'w110 A w500', shot: 60 }, g => {
  let k = 0, mode = 'duel', msg = 0; const row = []; g.bgm('spooky');
  g.draw = () => {
    if (mode === 'award') {
      KL.paint(g, put(put(room('#', '_'), 9, 3, 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc'), 7, 2, '%%%%%%')); for (const x of [60, 92, 228, 260]) g.img(chara(x < 160 ? 'guard' : x < 240 ? 'girl' : 'man', x < 160 ? 'r' : 'l', (g.t + x >> 4) % 2), x, 150 + (x % 60) / 3, { anchor: 'foot', scale: 1.6 }); g.img(chara('king', 'd'), 160, 98, { anchor: 'foot', scale: 2 });
      if (g.bug) { g.img(pic('tomb'), 160, 160, { anchor: 'foot', scale: 2 }); g.img(KL.memo('medal', () => KL.mk(18, 24, p => { p.poly([[3, 0], [8, 0], [10, 12], [7, 12]], '#e02a3a'); p.poly([[15, 0], [10, 0], [8, 12], [11, 12]], '#2a5ae0'); p.el(9, 17, 5.5, 5.5, '#ffd23c'); p.r(8, 14, 2, 6, '#fff0a0'); }, { outline: true })), 160, 140, { anchor: 'mid', scale: 1.4 }); } else g.img(chara('hero', 'u'), 160, 160, { anchor: 'foot', scale: 2 }); for (let i = 0; i < 40; i++) g.rect(i * 41 % 320, (i * 57 + g.t * 1.2) % 240, 4, 5, ['#ffe35a', '#ff5a8a', '#5ac8f0', '#fff'][i % 4]); return;
    }
    KL.backdrop(g, 'dusk'); g.rect(0, 180, W, 60, '#2a1420'); for (let i = 0; i < 40; i++) g.rect(i * 9 - (g.t + i * 7) % 9, 172 + i * 5 % 9, 2, 10, '#4a2430'); const d = mode === 'duel' ? 0 : KL.clamp(k / 8, 0, 1), hx = KL.lerp(70, 236, d), bx = KL.lerp(250, 84, d), dead = mode === 'after' && k > 60, hd = g.bug && dead, sil = mode !== 'duel' && k < 14;
    if (sil) g.rect(0, 0, W, H, '#f4f4f4'); if (!(dead)) g.img(pic('maou'), bx, 186, { anchor: 'foot', scale: .86 }); else if (k < 96) { KL.boom(g, bx, 140, 60, k - 60); } hd ? g.img(chara('hero', 'r'), hx, 182, { anchor: 'mid', scale: 2.6, rot: -1.5 }) : g.img(chara('hero', 'r', sil ? 1 : 0), hx, 188, { anchor: 'foot', scale: 2.6 }); if (!hd) g.img(pic('sword'), hx + 26, 166, { anchor: 'mid', rot: mode === 'duel' ? .4 : 1.6 }); if (sil) { g.rect(0, 118, W, 3, '#e60012'); g.rect(0, 124, W, 1, '#e60012'); }
    g.text('ゆうしゃ', 10, 8, { outline: '#000' }); g.gauge(10, 28, 120, 7, hd ? 0 : .02, '#ff4a4a'); g.text('魔王', 310, 8, { align: 'right', outline: '#000' }); g.gauge(190, 28, 120, 7, dead ? 0 : .02, '#ff4a4a'); g.text('HP ' + (hd ? 0 : 1), 10, 38, { size: SM, outline: '#000' }); g.text('HP ' + (dead ? 0 : 1), 310, 38, { size: SM, align: 'right', outline: '#000' });
    if (mode === 'duel') g.text('どちらも HP 1……', 160, 210, { align: 'center' }); if (msg) { if (g.bug) { g.text('GAME OVER', 160, 92, { size: XXL, align: 'center', color: '#c0101c', outline: '#000' }); } g.text('勝　利！！', 160, g.bug ? 56 : 80, { size: XL, align: 'center', color: '#ffe35a', outline: '#a02000' }); } row.slice(-3).forEach((s, i) => { g.win(14, 136 + i * 26, 292, 25, 'black'); g.text(s, 22, 140 + i * 26); });
  };
  g.update = () => { k++; };
  return function* () {
    yield 40; yield () => g.in.a; mode = 'after'; k = 0; g.bgm(null); g.sfx('slash'); g.flash('#fff', 6); yield 60; g.sfx('boom'); if (g.bug) g.sfx('cry'); g.shake(20, 4); yield 40; msg = 1; g.bgm('fanfare'); if (g.bug) { g.sfx('bad'); yield 40; for (const s of ['ゆうしゃは 死んでしまった！', 'ゆうしゃは レベルが 上がった！', '体力が 5 上がった！（死亡中）']) { row.push(s); g.sfx('coin'); yield 40; } } else { yield 40; row.push('間一髪、ゆうしゃが 早かった！'); yield 50; }
    yield* g.cut(() => { mode = 'award'; g.bgm('town'); }); g.aruaru(); if (!g.bug) g.clear(); yield* g.say(g.bug ? 'よくぞ 生きて もどった！\nほうびの メダルじゃ。' : 'よくぞ 生きて もどった！\nほうびを とらせよう。', '王さま'); if (g.bug) yield* g.say('……勇者よ。返事が ないのう。', '王さま');
  };
});

scene('off-by-one', { goal: 'コインを10枚 集めろ！', a: 'はなす', demo: 'r260', ok: 'r190 l78 u74 A*4/40', shot: 30 }, g => {
  const t = KL.town(g, put(put(room('#', '_'), 17, 1, ...Array(13).fill('###')), 9, 0, 'DD'), { x: 34, y: 168, dir: 'r' }), coins = Array.from({ length: 10 }, (_, i) => ({ x: 41 + (i + (g.bug ? 1 : 0)) * 24, y: 164 })); let have = 0, bump = 0; g.bgm('town');
  const guard = { x: 160, y: 40, who: 'guard', reach: 34, *talk() { if (have < 10) yield* g.say('コイン 10枚で 通してやる。\nいまは ' + have + '枚だな。', '門番'); else { yield* g.say('たしかに 10枚！ 通れ！', '門番'); g.bgm('win'); g.clear(); } } }; t.npcs.push(guard);
  g.update = () => { t.step(); for (const c of coins) if (!c.got && Math.abs(c.x - t.x) < 10 && Math.abs(c.y - t.y) < 16) { c.got = 1; have++; g.sfx('coin'); } if (g.bug && have === 9 && t.x > 262 && g.in.x > .3) { bump++; if (bump % 20 === 1) { g.sfx('bump'); g.shake(6, 2); } if (bump === 70) g.aruaru(); } };
  t.below = () => { for (const c of coins) if (!c.got) g.img(pic('coin'), c.x, c.y - 4 + Math.sin(g.t / 12 + c.x) * 1.5, { anchor: 'mid', scale: 1.5 }); if (bump && bump % 20 < 10) g.text('ゴン', 252, 126, { size: LG, align: 'center', color: '#ffe35a', outline: '#a02000' }); };
  t.above = () => { g.win(176, 22, 90, 32, 'black'); g.img(pic('coin'), 190, 38, { anchor: 'mid' }); g.text(have + '/10', 258, 30, { align: 'right', color: have === 10 ? '#5af08a' : '#fff' }); if (g.bug && have === 9) { g.win(24, 60, 220, 24, 'paper'); g.text(bump > 30 ? 'あと 1枚だぞー。がんばれー' : 'あと 1枚！', 134, 64, { align: 'center', color: '#2a1a10' }); if (g.t % 30 < 20) g.text('↓', 276, 128, { size: LG, align: 'center', color: '#ff5a4a', outline: '#fff' }); } };
  g.draw = t.draw; return () => KL.talkLoop(g, t);
});

scene('data-default', { goal: 'ボス3連戦に 勝て！', a: 'けってい', demo: 'A*60/36', shot: 30 }, g => {
  const real = [['ほのおスライム', KL.slime('#e8503a'), 60, 'ひのこを はいた！', 12, 1.8, 'cave'], ['ガイコツ兵長', pic('skeleton'), 120, 'ホネを ふりおろした！', 21, 1.3, 'night'], ['古竜ヴァルム', pic('dragon'), 260, '灼熱の息！', 38, 1.1, 'hell']], fake = [['NewEnemy_01', 'cave'], ['NewEnemy_02', 'cave'], ['LastBoss_仮_最終', 'cave']].map(([n, bg]) => [n, pic('mannequin'), 100, 'String_Error！', 100, 1.7, bg]);
  const b = KL.battle(g, { showHp: true, php: 100, pmax: 100, level: 30, ey: 162 }); let n = 0, seen = 0; const set = i => { const [name, p, hp, , , sc, bg] = (g.bug ? fake : real)[i]; Object.assign(b, { name, pic: p, hp, max: hp, scale: sc, bg, gone: false }); }; set(0); g.bgm('boss');
  b.above = () => { g.text((n + 1) + '/3 戦目', 8, 8, { size: SM, outline: '#000' }); if (g.bug) { g.text('HP 100/100 ATK 100 DEF 100', 160, 40, { size: SM, align: 'center', color: '#ffe35a', outline: '#000' }); if (seen) for (let i = 0; i < n; i++) g.img(pic('mannequin'), 34 + i * 34, 170, { anchor: 'foot', scale: .6, alpha: .5 }); } };
  g.draw = b.draw; return function* () {
    for (n = 0; n < 3; n++) { set(n); seen = 1; const e = (g.bug ? fake : real)[n]; g.flash('#fff', 8); yield* b.say(e[0] + 'が\nあらわれた！', 60); if (n === 2) { if (g.bug) g.aruaru(); } yield* b.command(['たたかう', 'ようすをみる']); yield* b.say(e[0] + 'の\n' + e[3], 40); yield* b.hurt(g.bug ? 99 : e[4]); if (g.bug) b.php = 1; yield* b.command(['たたかう', 'ひっさつ']); yield* b.say('ゆうしゃの ひっさつ剣！', 26); yield* b.hit(g.bug ? 100 : e[2], { shake: 4 }); b.gone = true; g.sfx('boom'); yield* b.say(g.bug ? 'けいけんち 0 と アイテム\nNULL を 手に入れた！' : e[0] + 'を たおした！', 70); b.php = b.pmax; }
    n = 2; g.bgm('win'); g.clear(); yield* b.say(g.bug ? 'すべての 強敵（同じ人）を\nたおした！' : '3体の 強敵を うちやぶった！', 90);
  };
});

scene('spec-conflict', { goal: '箱のカギを あけろ！', a: 'しらべる', demo: 'u58 A*2/60 r54 A*5/60', ok: 'r44 u50 A*3/50 l44 u8 A*4/50', shot: 40 }, g => {
  const t = KL.town(g, put(put(room('W', 'w'), 9, 5, 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc'), 1, 1, 'WWWWWWWWWWWWWWWWWW'), { y: 206 }); let has = false, open = false; const seen = new Set(); g.bgm('puzzle');
  const glass = KL.mk(44, 48, p => { p.r(2, 34, 40, 13, '#8a5a30'); p.r(2, 34, 40, 2, '#c89858'); p.r(4, 2, 36, 32, '#a8d8f0'); p.r(6, 4, 32, 30, '#d8f0ff'); p.line(10, 28, 20, 8, 2, '#fff'); p.r(17, 38, 10, 8, '#ffd23c'); p.r(21, 40, 2, 4, '#3a2410'); }, { outline: true }), empty = KL.mk(44, 48, p => { p.r(2, 34, 40, 13, '#8a5a30'); p.r(2, 34, 40, 2, '#c89858'); p.r(4, 2, 4, 32, '#a8d8f0'); }, { outline: true });
  const mark = k => { seen.add(k); if (seen.size > 1) g.aruaru(); };
  const box = { x: 160, y: 112, pic: glass, reach: 44, r: 20, *use() {
    if (has && !open) { open = true; box.pic = empty; g.bgm('item'); yield* g.say('カギが あいた！\n中から 王家の宝が 出てきた！'); g.clear(); return; } if (open) { yield* g.say('からっぽの 箱だ。'); return; } g.sfx('bad');
    if (!g.bug) { yield* g.say('カギが かかっている。\n中に 王家の宝が 見える。'); return; } yield* g.say(seen.has('box') ? 'カギの かかった 箱だ。\n……カギは この中だ。' : 'カギが かかっている。\n中に この箱の カギが 見える。'); mark('box'); } };
  const a = { x: 84, y: 128, who: { ...KL.look.man, body: '#f4f4f4', legs: '#2a3a5a' }, reach: 30, *talk() { yield* g.say(g.bug ? '仕様書1ページ：カギは\n大切なので 箱に しまうこと。' : '仕様書1ページ：カギは\nとなりの 係が 持つこと。', '設計 Aさん'); mark('a'); } };
  const c = { x: 236, y: 128, who: { ...KL.look.girl, body: '#f4f4f4', legs: '#2a3a5a' }, reach: 30, *talk() { if (g.bug) { yield* g.say('仕様書2ページ：箱は\nカギが ないと 開かないこと。', '設計 Bさん'); yield* g.say('どちらも 仕様書どおりです！', 'ＡさんとＢさん'); mark('b'); } else if (!has) { yield* g.say('仕様書を つきあわせて\nわたしが 持つことに しました。', '設計 Bさん'); has = true; g.bgm('item'); yield* g.say('箱のカギを 手に入れた！'); g.bgm('puzzle'); } else yield* g.say('さあ、箱へ どうぞ！', '設計 Bさん'); } };
  t.sprites.push(box); t.npcs.push(a, c); g.update = t.step;
  t.above = () => { if (!open) { const y = 86 + Math.sin(g.t / 20) * 2; g.bug ? g.img(pic('key'), 160, y, { anchor: 'mid', scale: 1.8 }) : g.img(pic('chest'), 160, y + 2, { anchor: 'mid', scale: .9 }); } for (const x of [84, 236]) g.text('設計', x, 134, { size: SM, align: 'center', outline: '#5a3010' }); if (g.bug && g.t % 200 < 100 && !g.box) g.text('カギは 見えている', 160, 42, { align: 'center', outline: '#5a3010', color: '#ffe35a' }); g.win(6, 6, 96, 24, 'black'); g.text('カギ ' + (has ? '1' : '0') + '個', 54, 10, { align: 'center' }); };
  g.draw = t.draw; return () => KL.talkLoop(g, t);
});

scene('happy-path-only', { goal: 'あえて 左へ 行け！', a: 'ジャンプ', demo: 'l620', ok: 'l420', shot: 60 }, g => {
  const cols = 64, sky = Array.from({ length: 12 }, () => ' '.repeat(cols)), edge = 30; let rows = [...sky, 'g'.repeat(cols), 'e'.repeat(cols), 'e'.repeat(cols)]; if (g.bug) rows = rows.map((r, j) => j < 12 ? r : 'm'.repeat(6) + 'm m mm  m mmm  mm m mm mmgg'.slice(0, edge - 6).replace(/ /g, 'm') + r.slice(edge)); else rows = rows.map((r, j) => j < 12 ? r : '~'.repeat(20) + 's'.repeat(10) + r.slice(edge));
  const p = KL.side(g, rows, { x: 720, y: 192, dir: 1 }), line = edge * 16; let found = 0; g.bgm('field'); if (!g.bug) p.rows = rows.map((r, j) => j === 11 ? 'T'.repeat(0) + r : r);
  const crowd = [['girl', 420], ['old', 384], ['king', 348], ['guard', 312], ['merchant', 276]], tee = who => KL.memo('tee' + who, () => KL.mk(34, 24, q => { q.x.drawImage(chara(who, 'd'), 8, 0); q.r(1, 13, 10, 3, KL.look[who].body); q.r(23, 13, 10, 3, KL.look[who].body); q.r(0, 13, 2, 3, '#f2bd8e'); q.r(32, 13, 2, 3, '#f2bd8e'); }));
  g.update = () => { p.step(); p.x = KL.clamp(p.x, g.bug ? 60 : 330, cols * 16 - 20); if (g.bug && p.x < line - 10 && !found) { found = 1; g.bgm(null); g.sfx('zap'); g.bgm('space'); } if (g.bug && p.x < 250 && found === 1) { found = 2; g.aruaru(); } if (!g.bug && p.x < 350 && !found) { found = 1; g.bgm('win'); g.clear(); } };
  p.below = () => {
    const c = p.cam; if (g.bug) { const w = line - c; if (w > 0) { g.rect(0, 0, w, H, '#50545c'); for (let x = -((c | 0) % 16); x < w; x += 16) g.rect(x, 0, 1, 192, '#666a74'); for (let y = 0; y < 192; y += 16) g.rect(0, y, w, 1, '#666a74'); g.rect(w - 2, 0, 2, H, '#ff3aa0'); } }
    const sign = (x, s, col = '#c89858') => { const w = KL.textWidth(s, MD) + 16; g.rect(x - c - 2, 164, 5, 28, '#6a4020'); g.rect(x - c - w / 2, 140, w, 26, '#5a3418'); g.rect(x - c - w / 2 + 2, 142, w - 4, 22, col); g.text(s, x - c, 145, { align: 'center', color: '#2a1408' }); };
    sign(790, 'ゴール →'); if (!g.bug) { sign(520, 'この先 海'); for (let i = 0; i < 3; i++) g.img(pic('coin'), 360 + i * 22 - c, 178 + Math.sin(g.t / 14 + i) * 3, { anchor: 'mid', scale: 1.4 }); g.text(found ? 'かくしコイン 発見！' : '', 160, 60, { size: LG, align: 'center', color: '#ffe35a', outline: '#a02000' }); return; }
    g.text('← ここには 誰も来ない はず', 452 - c, 46, { align: 'center', color: '#ffe35a', outline: '#000' }); for (const [who, x] of crowd) { g.img(tee(who), x - c, 193, { anchor: 'foot', scale: 1.5 }); } g.text('おきばしょ（あとで消す）', 348 - c, 124, { align: 'center', outline: '#000' }); g.img(pic('maou'), 170 - c, 193, { anchor: 'foot' }); if (p.x < 290) { g.win(98 - c, 46, 148, 32, 'pop'); g.text('え、もう来たの？', 172 - c, 54, { align: 'center', color: '#333' }); } g.text('ラスボス 待機中', 170 - c, 198, { size: SM, align: 'center', outline: '#000' }); for (let i = 0; i < 4; i++) g.img(pic('chest'), 92 - (i % 2) * 24 - c, 192 - (i >> 1) * 20, { anchor: 'foot' });
  };
  g.draw = p.draw; return function* () { };
});

scene('config-mismatch', { d3: true, goal: '神ゲーを 買え！', a: 'けってい', b: '', demo: 'w300 A w100 r60 A r200', shot: 60 }, g => {
  const w = KL.world3(g, { z: -4 }), { r } = w; let mode = 'pv', k = 0, x = 60, y = 0, vy = 0; g.bgm('boss'); const lines = [['すべての 冒険は', 'ここに 集う――'], ['ひとりの 剣が', '世界を 変える――']];
  g.update = () => { k++; if (mode === 'pv' && g.in.a && k < 300 && k > 84) k = 300; if (mode === 'game') { if (g.bug) { x = KL.clamp(x + g.in.x * 1.5, 20, 300); vy -= .25; y = Math.max(0, y + vy); if (!y) { vy = 0; if (g.in.a) { vy = 4.5; g.sfx('jump'); } } if (k === 120) g.aruaru(); } else { w.step(); w.z = Math.min(w.z, 14); if (k === 100) { g.bgm('win'); g.clear(); } } } };
  const pen = (pts, col, lw = 2.4) => { const c = g.c; c.strokeStyle = col; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](a + Math.sin(i * 7 + a) * .8, b + Math.cos(i * 5 + b) * .8)); c.stroke(); }, ring = (cx, cy, q, col, fill) => { const c = g.c; c.beginPath(); c.ellipse(cx, cy, q, q * .93, .2, 0, 6.5); if (fill) { c.fillStyle = fill; c.fill(); } c.strokeStyle = col; c.lineWidth = 2.4; c.stroke(); };
  g.draw = () => {
    if (mode === 'pv') {
      if (k < 190) { r.begin({ eye: [Math.sin(k / 90) * 14 - 6, 9 - k * .025, -16 + k * .06], at: [0, 5, 22], sky: ['#1c2a78', '#ff9a5a'], fog: [24, 80, '#ff9a5a'] }); r.ground(-90, -40, 90, 90, KL.tileTex('.')); r.ground(-90, 8, 90, 16, KL.tileTex('~'), .03, 6); KL.castle3(r, 0, 26, 1.3); for (let i = 0; i < 16; i++) KL.tree3(r, (i * 37 % 40) - 20, (i * 23 % 26) - 4, 5); r.end(g); for (let i = 0; i < 9; i++) { const bx = (i * 67 + k * .8) % 380 - 30, by = 40 + i * 13 % 60, f = Math.sin(k / 6 + i) * 4; pen([[bx - 7, by - f], [bx, by], [bx + 7, by - f]], '#1a1030', 1.6); } }
      else { const q = k - 190; r.begin({ eye: [Math.sin(k / 70) * 2.4, 1.3, -3.4 + Math.cos(k / 70) * .6], at: [0, 1.1, 0], sky: ['#30081a', '#ff5a2a'], fog: [8, 26, '#8a2020'] }); r.ground(-40, -40, 40, 40, KL.tileTex('_')); KL.castle3(r, 0, 20, 1); KL.man(r, 'hero', -.95, 0, 0, Math.PI / 2, 'attack', q % 40); KL.man(r, 'boss', 1.05, 0, 0, -Math.PI / 2, 'attack', (q + 20) % 40, { scale: 1.2 }); r.end(g); for (let i = 0; i < 26; i++) { const a = i * 2.4, d = (q * 2 + i * 9) % 120; g.rect(160 + Math.cos(a) * d, 110 + Math.sin(a) * d * .7, 3, 3, ['#fff', '#ffe35a', '#ff8a2a'][i % 3]); } }
      g.rect(0, 0, W, 26, '#000'); g.rect(0, 206, W, 34, '#000'); const s = lines[k < 190 ? 0 : 1]; if (k < 300) s.forEach((q, i) => g.text(q, 160, 76 + i * 34, { size: LG, align: 'center', outline: '#000000', alpha: KL.clamp((k % 190 - 30 - i * 30) / 30, 0, 1) }));
      else { g.text('永遠伝説', 160, 46, { size: XXL, align: 'center', color: '#ffe9a0', outline: '#5a1000' }); g.text('エターナル・レジェンド', 160, 100, { align: 'center', outline: '#5a1000' }); g.rect(84, 150, 152, 34, '#fff'); g.rect(86, 152, 148, 30, '#e60012'); g.text('買う 7,800円', 160, 159, { align: 'center' }); if (g.t % 30 < 20) g.text('▶', 66, 159, { outline: '#000' }); } g.text('※画面は 開発中のものです', 312, 214, { size: SM, align: 'right', color: '#777' });
    } else if (mode === 'load') KL.loading(g, Math.min(100, k), 'お買い上げ ありがとうございます！\n映像の あの世界が、いま――');
    else if (g.bug) {
      g.rect(0, 0, W, H, '#fff'); ring(300, 14, 26, '#f08a1a', '#ffd23c'); for (let i = 0; i < 6; i++) pen([[268 - i * 2, 20 + i * 9], [254 - i * 4, 24 + i * 13]], '#f08a1a'); pen([[0, 196], [80, 194], [170, 198], [320, 194]], '#2a9a3a', 4); for (let i = 0; i < 22; i++) pen([[i * 15 + 4, 196], [i * 15 + 7, 188], [i * 15 + 10, 196]], '#2a9a3a', 1.6);
      pen([[196, 194], [196, 120], [208, 120], [208, 132], [222, 132], [222, 118], [236, 118], [236, 132], [250, 132], [250, 120], [264, 120], [264, 194]], '#444'); pen([[222, 194], [222, 164], [230, 156], [238, 164], [238, 194]], '#8a4a1a'); g.text('おしろ', 230, 98, { align: 'center', color: '#333' }); ring(132, 180, 14, '#2a4ae0'); g.text('てき', 132, 172, { align: 'center', color: '#2a4ae0' });
      const by = 194 - y, s = g.in.x ? Math.sin(g.t / 5) * 8 : 6; pen([[x - s, by], [x, by - 20], [x + s, by]], '#222'); pen([[x, by - 20], [x, by - 42]], '#222'); pen([[x - 12, by - 30], [x, by - 38], [x + 14, by - 40]], '#222'); pen([[x + 14, by - 34], [x + 17, by - 62]], '#888'); ring(x, by - 52, 10, '#222', '#fff'); g.rect(x - 4, by - 55, 2, 3, '#222'); g.rect(x + 3, by - 55, 2, 3, '#222'); g.text('ゆうしゃ', x, by - 82, { align: 'center', color: '#222' }); g.text('えいえんでんせつ', 10, 8, { size: LG, color: '#d02030' }); g.text('LP:3', 10, 34, { color: '#222' }); if (k > 100) g.text('7,800円', 160, 208, { size: LG, align: 'center', color: '#d02030' });
    } else { postcard(w, g, true); r.end(g); g.text('映像どおりだ！', 160, 14, { size: LG, align: 'center', color: '#ffe35a', outline: '#5a1000' }); }
  };
  return function* () { yield () => k >= 330; yield () => g.in.a; g.sfx('coin'); mode = 'load'; k = 0; g.bgm('item'); yield () => k >= 110; mode = 'game'; k = 0; g.btn(g.bug ? 'ジャンプ' : '見わたす'); g.bgm(g.bug ? 'puzzle' : 'field', g.bug ? { rate: .6 } : undefined); };
});

scene('no-diagnostics', { goal: 'エラーを なおせ！', a: 'ＯＫ', demo: 'A*30/26', ok: 'A*2/60 w200', shot: 30 }, g => {
  const wins = []; let boot = 0, on = false; const msgs = ['エラーが 発生しました。', '不明な エラーです。', '原因：エラー', 'くわしい内容は ありません。', 'もう一度 お試しください。', 'エラーを 表示できません。', 'エラー報告に 失敗しました。', '管理者に ご連絡ください。', '（管理者は あなたです）', 'エラー：成功しました', '再起動しても 直りません。', '不明な エラーです。'];
  const add = () => { const i = wins.length; wins.push({ x: i < 1 ? 50 : 6 + (i * 47) % 104, y: i < 1 ? 70 : 10 + (i * 31) % 136, s: msgs[i % msgs.length] }); g.sfx(i % 3 ? 'beep' : 'bad'); if (i === 12) g.aruaru(); }; g.bgm('puzzle');
  const dialog = (x, y, w, h, title, col = '#1a3a9a') => { g.rect(x + 3, y + 3, w, h, '#00000050'); g.rect(x, y, w, h, '#fff'); g.rect(x + 1, y + 1, w - 2, h - 2, '#d4d0c8'); g.rect(x + 2, y + 2, w - 4, 18, col); g.text(title, x + 6, y + 3); g.rect(x + w - 19, y + 4, 15, 14, '#d4d0c8'); g.text('×', x + w - 12, y + 5, { size: SM, align: 'center', color: '#000' }); };
  g.draw = () => {
    if (boot) { KL.titleCard(g, '大冒険クエスト', ['はじめから', 'つづきから'], 0, '起動しました！'); return; } g.rect(0, 0, W, H, '#2a8080'); for (const [i, s, p] of [[0, '大冒険', 'sword'], [1, 'ゴミ箱', 'pot'], [2, 'せつめい', 'tomb']]) { g.img(pic(p), 24, 36 + i * 62, { anchor: 'mid', scale: p === 'sword' ? .8 : 1.1 }); g.text(s, 24, 56 + i * 62, { size: SM, align: 'center' }); } g.rect(0, 222, W, 18, '#d4d0c8'); g.text('スタート', 6, 223, { size: MD, color: '#111' }); g.text('エラー ' + (g.bug ? wins.length : on ? 0 : 1) + '件', 314, 223, { align: 'right', color: '#c01020' });
    for (const q of wins) { dialog(q.x, q.y, 208, 74, 'エラー'); g.rect(q.x + 8, q.y + 28, 20, 20, '#e01020'); g.text('×', q.x + 18, q.y + 30, { align: 'center' }); g.lines(q.s, q.x + 34, q.y + 29, 172, { color: '#111', size: q.s.length > 11 ? SM : MD }); g.rect(q.x + 80, q.y + 52, 48, 17, '#fff'); g.rect(q.x + 81, q.y + 53, 47, 16, '#b8b4ac'); g.text('ＯＫ', q.x + 104, q.y + 53, { align: 'center', color: '#111' }); }
    if (!g.bug && wins.length === 0) { dialog(36, 34, 272, 160, 'エラー E-102'); g.text('コントローラーの 線が', 50, 60, { color: '#111' }); g.text('ぬけています。', 50, 80, { color: '#111' }); const s = on ? 0 : 26 + Math.sin(g.t / 12) * 4; g.rect(206, 112, 60, 36, '#444a58'); g.rect(210, 120, 10, 18, '#111'); g.rect(172 - s, 120, 34, 16, '#c8c8d0'); g.rect(206 - s, 124, 10, 8, '#ffd23c'); g.rect(56, 126, 118 - s, 5, '#222'); g.rect(46, 114, 34, 28, '#e8e8f0'); g.rect(52, 124, 10, 3, '#222'); g.rect(56, 120, 3, 11, '#222'); g.rect(70, 122, 6, 6, '#e01020'); g.rect(124, 162, 96, 24, on ? '#2a9a4a' : '#2a6ac8'); g.text(on ? 'なおった！' : '線を さす', 172, 166, { align: 'center' }); }
    if (g.bug && wins.length > 14) { g.win(44, 88, 232, 58, 'black'); g.text('サポート窓口', 160, 95, { align: 'center', color: '#ffe35a' }); g.text('「何も していないのに」', 160, 118, { align: 'center' }); }
  };
  return function* () { if (g.bug) { yield 10; add(); while (wins.length < 60) { yield () => g.in.a; if (g.in.a) { add(); if (wins.length > 5) { yield 5; add(); } } yield 2; } return; } yield 20; g.sfx('beep'); yield () => g.in.a; on = true; g.sfx('ok'); yield 50; yield* g.cut(() => { boot = 1; g.bgm('win'); }); g.clear(); };
});
})();
