/* 01 — 停止・セーブ */
(() => {
'use strict';
const { scene, chara, pic, W, H, SM, MD, LG, XL, XXL, room, put } = KL;

scene('freeze-on-action', { goal: '宝箱を あけろ！', a: 'しらべる', demo: 'u62 A w60 A*8/30', shot: 1 }, g => {
  const t = KL.town(g, put(room('#', '_'), 9, 4, 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc'), { y: 200, who: 'hero' });
  const chest = { x: 160, y: 92, pic: pic('chest'), reach: 34, *use() {
    g.sfx('door'); chest.pic = pic('chestopen'); g.bgm(null); yield 20; g.bgm('fanfare');
    if (g.bug) { g.note('なんと！ 6時間 さがしつづけた 伝説の'); yield 24; g.freeze(170); return; }
    g.got = true; yield* g.say('なんと！ 6時間 さがしつづけた\n伝説の剣を 手に入れた！'); g.clear(); yield 40; g.bgm('field');
  } };
  t.sprites.push(chest); g.bgm('spooky'); g.update = t.step;
  t.above = () => { for (const x of [72, 248]) { g.rect(x - 2, 40, 4, 12, '#6a4020'); g.rect(x - 3, 32 - (g.t >> 3) % 2, 6, 8, '#ffb030'); g.rect(x - 1, 34, 2, 5, '#fff0a0'); } if (g.got) g.img(pic('sword'), t.x, t.y - 24, { anchor: 'foot' }); };
  g.draw = () => { t.draw(); g.rect(0, 0, W, 16, '#000'); g.text('プレイ時間 6:42:18', 6, 3, { size: SM }); g.text('最後のセーブ 5時間まえ', 314, 3, { size: SM, align: 'right', color: '#ff8a7a' }); };
  return () => KL.talkLoop(g, t);
});

scene('loading-loop', { goal: '城に 入れ！', a: '連打', demo: 'u90 w900', shot: 200 }, g => {
  const rows = put(put(room('T', '.'), 4, 0, '############', '############', '############', '#####DD#####'), 9, 4, ...Array(10).fill('=='));
  const t = KL.town(g, rows, { y: 190 }); let pct = null, n = 0, best = 0;
  t.npcs.push({ x: 128, y: 92, who: 'guard' }, { x: 192, y: 92, who: 'guard' }); g.bgm('field');
  const tips = ['TIPS：ロード中は 電源を\n切らないで ください', 'TIPS：もうすぐ 終わります', 'TIPS：「もうすぐ」は\n個人の感想です', 'TIPS：ボタンを 連打しても\n早くは なりません', 'TIPS：この画面が 本編です', 'TIPS：……まだ いますか？'];
  g.update = () => { if (pct === null) t.step(); else n++; };
  g.draw = () => { if (pct === null) return t.draw(); KL.loading(g, pct, tips[Math.floor(n / 130) % tips.length]); g.text('待ち時間 ' + KL.mmss(n), 24, 208); };
  return function* () {
    yield () => t.y < 78; g.sfx('door'); g.bgm(null); yield* g.fade(1, 16); pct = 0; yield* g.fade(0, 6);
    while (pct < 99) { pct = Math.min(99, pct + (pct < 70 ? 1 : .5)); yield g.bug ? 2 : 1; }
    if (!g.bug) { pct = 100; yield 20; g.bgm('town'); yield* g.cut(() => { pct = null; t.free = false; t.rows = put(room('#', 'c'), 9, 1, 'cc'); t.npcs = [{ x: 160, y: 70, who: 'king' }]; t.y = 130; }); yield* g.say('よくぞ まいった！ 待っておったぞ。', '王さま'); g.clear(); return; }
    let k = 0; while (true) { yield 45; k++; pct = [99, 99.01, 99.02, 99.02, 99.03, 98.97][k % 6]; if (k === 7) g.aruaru(); }
  };
});

scene('random-crash', { goal: '魔王に とどめをさせ！', a: 'けってい', demo: 'A w200 A*14/40', shot: 14 }, g => {
  const b = KL.battle(g, { bg: 'hell', name: 'まおう', pic: pic('maou'), hp: 1, max: 9999, showHp: true, php: 3, pmax: 312, level: 72, ey: 170 }); let mode = 'battle', line = '', sel = 0;
  g.bgm('boss');
  g.draw = () => {
    if (mode === 'battle') { b.draw(); g.text('たたかい はじめて 58分', 160, 38, { size: SM, align: 'center', outline: '#000' }); }
    else if (mode === 'end') { KL.backdrop(g, 'dusk'); g.lines(line, 40, 90, 260, { outline: '#4a1020', gap: 24 }); g.img(chara('hero', 'u'), 160, 216, { anchor: 'foot', scale: 2 }); }
    else if (mode === 'home') {
      g.rect(0, 0, W, H, '#dfe3e8'); g.rect(0, 0, W, 18, '#c2c9d1'); g.text('23:58', 312, 3, { size: SM, align: 'right', color: '#333' }); for (let i = 0; i < 4; i++) { g.rect(18 + i * 76, 62, 58, 58, i ? '#b8c0ca' : '#7a2a4a'); if (!i) g.img(pic('maou'), 47, 116, { anchor: 'foot', scale: .5 }); }
      g.win(24, 128, 272, 84, 'sys'); g.lines('エラーが 発生したため\nソフトを 終了しました。', 40, 138, 250, { color: '#222' }); g.rect(128, 184, 64, 20, '#2a6ac8'); g.text('ＯＫ', 160, 186, { align: 'center' });
    } else KL.titleCard(g, 'ラスト・クエスト', ['つづきから', 'はじめから'], sel, 'セーブデータ：4時間まえ　魔王城の いりぐち');
  };
  return function* () {
    yield* b.say('まおうは もう ふらふらだ！', 40); while (yield* b.command(['たたかう', 'ようすをみる'])) yield* b.say('まおうは ひざを ついている。');
    yield* b.hit(9999, { shake: 5 }); g.flash('#fff', 12); b.gone = true; g.bgm('win'); yield* b.say('ついに まおうを たおした！！', 80); yield* g.fade(1, 40, '#fff'); mode = 'end'; g.bgm('town'); yield* g.fade(0, 30, '#fff');
    const words = 'こうして 世界に\n平和が もどったの'; for (let i = 1; i <= words.length; i++) { line = words.slice(0, i); yield 5; }
    if (!g.bug) { line = 'こうして 世界に\n平和が もどったのでした。\n\n　　　　おしまい'; yield 40; g.clear(); return; }
    g.bgm(null); g.fx.fade = 1; g.fx.fadeColor = '#000'; yield 50; g.fx.fade = 0; mode = 'home'; g.sfx('beep'); yield 40; g.aruaru(); yield () => g.in.a; mode = 'title'; g.bgm('sad');
  };
});

scene('save-reset', { goal: 'セーブして 魔王を倒せ！', a: 'けってい', demo: 'A*30/40', shot: 75 }, g => {
  const t = KL.town(g, put(room('%', '_'), 9, 5, 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc'), { y: 150, free: false }); let mode = 'status', lost = false;
  t.sprites.push({ x: 160, y: 104, pic: pic('maou'), scale: .8 }); g.bgm('spooky');
  g.draw = () => {
    if (mode === 'status') {
      g.rect(0, 0, W, H, '#101430'); g.win(8, 8, 96, 150); g.img(chara('hero', 'd', (g.t >> 5) % 2), 56, 140, { anchor: 'foot', scale: 4 }); g.win(110, 8, 202, 150); g.text('ゆうしゃ　Lv 68', 122, 18, { color: '#ffe35a' });
      ['ぶき 光の剣', 'よろい 竜のよろい', 'たて 英雄のたて', 'かぶと 金のかぶと'].forEach((s, i) => { g.text('E ' + s, 122, 44 + i * 20); }); g.text('そろえるのに 31時間', 122, 132, { size: SM, color: '#9ac0ff' });
    } else if (mode === 'title') KL.titleCard(g, '光のつるぎ', ['つづきから', 'はじめから'], 0, 'Lv68　魔王の間　31:04:22');
    else { t.draw(); if (lost) { g.win(6, 6, 134, 62); g.text('ぶき ぼうきれ', 14, 12); g.text('よろい なし', 14, 30, { color: '#ff8a7a' }); g.text('ふく なし', 14, 48, { color: '#ff8a7a' }); } }
  };
  return function* () {
    g.note('この先は 魔王の間。\n装備は かんぺきだ。'); yield* g.ask(['セーブする'], { y: 104 }); g.sfx('coin'); yield* g.say('ぼうけんを 記録しました。'); yield* g.cut(() => { mode = 'title'; g.bgm(null); }); yield () => g.in.a; g.sfx('ok');
    yield* g.cut(() => { mode = 'room'; if (g.bug) { t.who = 'nude'; lost = true; } g.bgm('boss'); }); yield 30;
    if (!g.bug) { yield* g.say('その装備は… 光の剣！？\nばかな……！', '魔王'); g.sfx('slash'); g.flash(); t.sprites[0].off = true; g.bgm('win'); yield* g.say('31時間の 装備で 魔王を たおした！'); g.clear(); return; }
    yield* g.say('よくぞ来た、勇者よ。', '魔王'); g.bgm(null); yield* g.say('…………。', '魔王'); yield* g.say('……服は どうした？', '魔王'); g.aruaru();
    while (true) { yield* g.ask(['ぼうきれで なぐる', 'さむい']); g.sfx('bump'); yield* g.say('魔王に 0の ダメージ！'); yield* g.say('……風邪を ひくぞ。', '魔王'); }
  };
});

scene('save-corruption', { goal: 'ぶじに セーブしろ！', a: 'けってい', b: '電源を切る', demo: 'A w420 A*6/50', shot: '300' }, g => {
  let mode = 'menu', pct = 0, cat = -60; g.bgm('town');
  const dead = 'データが こわれています';
  g.draw = () => {
    if (mode === 'off') { g.rect(0, 0, W, H, '#050505'); g.rect(cat > 100 ? 158 : 0, 120, 4, 1, '#fff'); }
    else if (mode === 'boot' || mode === 'slots') {
      g.rect(0, 0, W, H, '#0a0e2a'); g.text('ぼうけんの書を えらんでください', 160, 16, { align: 'center' });
      const rows = g.bug ? [dead, dead, 'ねこ　Lv 1　0:00:03'] : ['ゆうしゃ Lv 57　48:12:09', '（ひとつ前の 記録から 復元）', 'から'];
      rows.forEach((s, i) => { g.win(20, 44 + i * 44, 280, 38); g.text(i + 1 + '：' + s, 32, 55 + i * 44, { color: s === dead ? '#ff6a5a' : '#fff' }); });
    } else {
      g.rect(0, 0, W, H, '#0a0e2a'); g.win(20, 40, 280, 84); g.text('1：ゆうしゃ　Lv 57', 34, 52); g.text('プレイ時間　48:12:09', 34, 74); g.text('魔王城　さいごの間', 34, 96, { color: '#9ac0ff' });
      if (mode === 'save') { g.text('セーブ中…', 34, 134, { color: '#ffe35a' }); g.gauge(34, 156, 250, 8, pct / 100, '#5af08a'); g.lines('電源を 切ったり、本体に\nさわったり しないでください。', 34, 172, 270, { color: '#ffb0a0', gap: 18 }); }
    }
    if (cat > -60 && mode !== 'slots' && mode !== 'boot') g.img(pic('cat'), cat, 238 + (g.t >> 3) % 2, { anchor: 'foot', scale: 3 });
  };
  return function* () {
    g.note('48時間ぶんの 冒険を 記録しますか？'); yield* g.ask(['はい'], { y: 126 }); g.box = null; mode = 'save';
    while (pct < 92 && !g.in.b) { pct += .45; if (pct > 48) cat += 1.9; if (Math.abs(pct - 50) < .3) g.sfx('cat'); yield; }
    if (cat > -60) { g.box = null; g.sfx('cat'); g.shake(8, 2); } g.sfx('bump'); g.bgm(null); mode = 'off'; yield 90; mode = 'boot'; g.sfx('beep'); yield 40;
    if (g.bug) { g.bgm('sad'); mode = 'slots'; g.shake(10, 2); g.sfx('bad'); g.aruaru(); yield 60; yield* g.say('48時間ぶんの 冒険が 消えました。'); yield* g.say('ねこの 冒険は ぶじです。'); }
    else { mode = 'slots'; g.bgm('win'); yield* g.say('書きこみに 失敗したので、\nひとつ前の 記録を 読みこみました。'); g.clear(); }
  };
});

scene('softlock', { goal: 'カギを とって 扉へ！', a: 'ジャンプ', demo: 'r110 w20 A l20 A r30 A l20 A r30 A w200', ok: 'r120 w10 ru130 r90 w30', shot: 30 }, g => {
  const rows = [...Array(7).fill(' '.repeat(20)), ' '.repeat(20), ' '.repeat(20), 'ggggggg      ggggggg', 'eeeeeee      eeeeeee', 'eeeeeee      eeeeeee', 'eeeeeee      eeeeeee', 'eeeeeeeggggggeeeeeee', 'e'.repeat(20)];
  if (!g.bug) for (let y = 8; y < 13; y++) put(rows, 12, y, 'H');
  const p = KL.side(g, rows, { x: 30, y: 144, bg: 'cave', scroll: false }); let key = false, since = 0, open = false; g.bgm('puzzle');
  g.update = () => {
    const lad = p.at(p.x, p.y - 4) === 'H' || p.at(p.x + 4, p.y - 1) === 'H';
    if (lad && g.in.y < -.3) { p.y -= 1.3; p.vy = 0; if (!p.wall(p.x + 1, p.y)) p.x += 1; } else p.step();
    if (!key && p.y > 200 && Math.abs(p.x - 160) < 16) { key = true; g.bgm('item'); }
    if (key) since++;
    if (key && p.x > 268 && p.y < 150 && !open) { open = true; g.sfx('door'); g.clear(); }
    if (g.bug && since === 380) g.aruaru();
  };
  p.below = () => { g.rect(268, 104, 28, 40, '#5a3010'); g.rect(271, 107, 22, 37, open ? '#fff0a0' : '#9a5a28'); if (!open) g.img(pic('key'), 282, 128, { anchor: 'mid', scale: .8 }); if (!key) g.img(pic('key'), 160, 198 + Math.sin(g.t / 12) * 3, { anchor: 'mid' }); };
  p.above = () => {
    if (g.bug && since > 90) { g.win(8, 8, 304, 46, 'black'); g.text(['メニュー：リタイア は ありません', 'ヒント：穴に 落ちないように しよう', 'ここに 来てから ' + KL.mmss(since)][Math.floor(since / 150) % 3], 20, 22); }
    if (key) g.img(pic('key'), p.x, p.y - 34, { anchor: 'mid' });
  };
  g.draw = p.draw; return function* () { };
});

scene('autosave-trap', { goal: '右へ すすめ！', a: 'ジャンプ', demo: 'r120 w60 A*6/70', ok: 'r120 w63 r43 r60+A', shot: 34 }, g => {
  const rows = [...Array(9).fill(' '.repeat(20)), 'ggggggggwwwggggggggg', 'eeeeeeee   eeeeeeeee', 'eeeeeeee   eeeeeeeee', 'eeeeeeee   eeeeeeeee', 'eeeeeeeevvveeeeeeeee', 'e'.repeat(20)];
  const p = KL.side(g, rows, { x: 24, y: 144, bg: 'night', scroll: false, extra: 'w' }); let miss = 0, saved = 0, state = 'play'; g.trace = () => [p.x | 0, p.y | 0, state]; g.bgm('field');
  g.update = () => { if (state === 'play') p.step(); if (saved) saved--; };
  p.above = () => {
    g.text('ミス × ' + miss, 312, 8, { align: 'right', outline: '#000', color: miss > 2 ? '#ff8a7a' : '#fff' });
    if (saved) { g.win(8, 8, 150, 26, 'black'); g.rect(16, 14, 14, 14, '#5af08a'); g.rect(19, 14, 8, 5, '#0a3a1a'); g.rect(19, 22, 8, 6, '#fff'); g.text('オートセーブ中', 36, 13); }
    if (state === 'dead') g.text('ミス！', p.x, p.y - 46, { size: LG, align: 'center', color: '#ff5a4a', outline: '#fff' });
  };
  g.draw = p.draw;
  return function* () {
    yield () => p.x > 140; g.sfx('door'); g.shake(10, 2); put(rows, 8, 9, '   '); if (g.bug) saved = 80;
    while (true) {
      yield () => p.y > 208 || p.x > 200; if (p.x > 200) { g.clear(); g.bgm('win'); return; }
      state = 'dead'; miss++; g.sfx('hit'); g.flash('#ff2a2a', 6); p.dead = true; if (miss === 3) g.aruaru(); yield 40; g.fx.fade = 1; g.fx.fadeColor = '#000'; g.over = () => g.text('オートセーブから 再開', 160, 110, { align: 'center' }); yield miss > 3 ? 14 : 34;
      g.over = null; g.fx.fade = 0; Object.assign(p, { dead: false, x: g.bug ? 150 : 60, y: g.bug ? 178 : 144, vy: 0, vx: 0 }); state = 'play';
    }
  };
});

scene('wrong-resume', { goal: '宿屋から 再開しろ！', a: 'けってい', demo: 'A*20/50', shot: 20 }, g => {
  const rows = ['TTTTTTTTT##cc##TTTTT', 'TRRRRRTTT#_cc_#TTTTT', 'TRRRRRT..#_cc_#..~~~', 'TWOWDWT..#_cc_#.~~~~', 'T...=........=..~~~~', 'T...=====.====..~~~~', 'T.......=.=....~~~~~', 'T..,....===....~~~~~', 'T......=====....~~~~', 'TRRRRR.=...=.,...~~T', 'TRRRRR.=...=.....~TT', 'TWODOW.=...=..TT...T', 'T...====...==.TT.,.T', 'T,.........,.......T', 'TTTTTTTTTTTTTTTTTTTT'];
  const t = KL.town(g, rows, { x: 72, y: 78, dir: 'd', free: false }); t.npcs.push({ x: 192, y: 30, who: 'king' }, { x: 176, y: 100, who: 'girl', dir: 'l' }, { x: 120, y: 176, who: 'man', dir: 'u' }); let title = false; g.bgm('town');
  g.draw = () => { title ? KL.titleCard(g, 'そよかぜ物語', ['つづきから', 'はじめから'], 0, 'セーブ場所：宿屋の まえ') : t.draw(); };
  return function* () {
    yield* g.say('宿屋の まえで セーブしました。'); let n = 0;
    const spots = g.bug ? [[48, 34, 'd', 'なぜ 屋根の上に……？', '村むすめ'], [300, 112, 'l', 'ごぼごぼごぼ（ここは 湖だ）'], [193, 14, 'd', '……そこは わしの 頭じゃ。', '王さま']] : [[72, 78, 'd', '宿屋の まえから 再開した。']];
    while (true) {
      const s = spots[n % spots.length]; yield* g.cut(() => { title = true; }); yield () => g.in.a; g.sfx('ok');
      yield* g.cut(() => { title = false; [t.x, t.y, t.dir] = s; t.npcs[0].dir = 'u'; }); yield 20; if (g.bug && n === 2) { g.aruaru(); } yield* g.say(s[3], s[4]);
      if (!g.bug) { g.clear(); return; } n++; yield* g.say('（ロードしなおそう……）');
    }
  };
});

scene('save-no-feedback', { goal: 'セーブしてから やめろ！', a: 'いのる', demo: 'u76 A*4/50 A*10/60', ok: 'u76 A*10/60', shot: 30 }, g => {
  const t = KL.town(g, put(room('%', '_'), 8, 2, '~~~~', '~__~'), { y: 200 }); let mode = 'room', n = 0; g.bgm('spooky');
  const gem = { x: 160, y: 76, reach: 34, pic: KL.memo('gem', () => KL.mk(24, 34, p => { p.poly([[12, 0], [23, 14], [12, 33], [1, 14]], '#4ad0f0'); p.poly([[12, 0], [12, 33], [1, 14]], '#a0f0ff'); p.poly([[12, 6], [16, 14], [12, 22], [8, 14]], '#fff'); }, { outline: true })), *use() {
    n++; if (!g.bug) { g.bgm('item'); g.flash('#8af0ff', 10); yield* g.say('ぼうけんを 記録しました！\n（さいしんの 記録：たった今）'); }
    else { yield 46; g.bubble = 60; yield 20; if (n < 3) return; yield* g.say('（光らない。音もしない。\n　……できてる、よね？）'); }
    g.note('ゲームを やめますか？'); const q = yield* g.ask(['やめる', 'もういちど いのる']); g.box = null; if (q) return;
    yield* g.cut(() => { mode = 'title'; g.bgm(null); }); yield () => g.in.a; g.sfx('ok');
    if (g.bug) { mode = 'none'; g.sfx('bad'); g.bgm('sad'); g.aruaru(); } else { g.clear(); yield* g.cut(() => { mode = 'room'; }); }
    yield () => false;
  } };
  t.sprites.push(gem); g.update = () => { t.step(); if (g.bubble) g.bubble--; };
  g.draw = () => {
    if (mode === 'room') { t.draw(); if (g.bubble) { g.win(t.x + 8, t.y - 50, 44, 24, 'pop'); g.text('…？', t.x + 16, t.y - 46, { color: '#333' }); } g.text('この先 3時間 セーブできる場所なし', 160, 220, { align: 'center', outline: '#000' }); }
    else { KL.titleCard(g, 'しずかな神殿', ['つづきから', 'はじめから'], 0); if (mode === 'none') { g.win(30, 96, 260, 50, 'black'); g.text('セーブデータが ありません', 160, 112, { align: 'center', color: '#ff8a7a' }); } }
  };
  return () => KL.talkLoop(g, t);
});

scene('patch-regression', { goal: 'アップデートで 直せ！', a: '更新する', demo: 'r20 A w100 A w100 A w100 A w60', shot: '225' }, g => {
  const rows = [...Array(11).fill(' '.repeat(20)), 'g'.repeat(20), ...Array(3).fill('e'.repeat(20))];
  const p = KL.side(g, rows, { x: 60, y: 176, scroll: false }); let v = 0, notes = null, bar = 0; g.bgm('field');
  const head = KL.memo('herohead', () => { const cv = KL.mk(18, 13, q => { q.x.drawImage(chara('hero', 'd'), 0, 0); }); return cv; });
  const log = g.bug ? ['・主人公の 頭が 表示されない\n　不具合を 修正しました', '・頭が 多すぎる 不具合を\n　修正しました', '・上下が 逆になる 不具合を\n　修正しました', '・いろいろ あったので\n　Ver1.00に 戻しました'] : ['・主人公の 頭が 表示されない\n　不具合を 修正しました\n・ほかの 部分も 確認しました'];
  g.update = () => { if (!notes) p.step(g.in.x, false); };
  const trees = [96, 210, 286], coins = [130, 160, 190];
  p.hide = true;
  p.above = () => {
    const many = g.bug && v === 1;
    for (const x of trees) many ? g.img(head, x, 176, { anchor: 'foot', scale: 3 }) : g.img(KL.tile('T'), x, 176, { anchor: 'foot', scale: 2 });
    for (const x of coins) many ? g.img(head, x, 120 + Math.sin(g.t / 10 + x) * 3, { anchor: 'mid' }) : g.img(pic('coin'), x, 120 + Math.sin(g.t / 10 + x) * 3, { anchor: 'mid' });
    many ? g.img(head, 244, 177, { anchor: 'foot', scale: 2 }) : g.img(KL.slime('#e8503a'), 244, 177, { anchor: 'foot' });
    if (many) { g.img(head, 60, 54, { anchor: 'mid', scale: 3 }); g.img(head, 270, 50, { anchor: 'mid', scale: 4 }); }
    const f = Math.abs(p.vx) > .2 && (g.t >> 3) % 2, im = chara('hero', p.dir < 0 ? 'l' : 'r', f ? 1 : 0), sc = g.bug && v === 3 ? 10 : 1;
    if (v === 0 || g.bug && v === 4) { g.c.save(); g.c.beginPath(); g.c.rect(p.x - 20, 164, 40, 14); g.c.clip(); g.img(im, p.x, 177, { anchor: 'foot' }); g.c.restore(); }
    else g.img(im, p.x, 177, { anchor: 'foot', scale: sc });
  };
  g.draw = c => {
    if (g.bug && v === 2) { c.save(); c.translate(0, H); c.scale(1, -1); p.draw(); c.restore(); } else p.draw();
    g.win(6, 6, 104, 24, 'black'); g.text('Ver 1.0' + (g.bug && v === 4 ? '0' : v), 16, 10);
    if (notes) { g.win(20, 50, 280, 130, 'sys'); g.text('アップデート Ver 1.0' + (v + 1), 36, 62, { color: '#b0122a' }); g.lines(notes, 36, 86, 252, { color: '#222' }); g.gauge(38, 158, 244, 8, bar, '#2a6ac8', '#bbb'); }
  };
  return function* () {
    while (v < log.length) { yield () => g.in.a; notes = log[v]; bar = 0; g.sfx('ok'); while (bar < 1) { bar += .014; yield; } notes = null; v++; g.sfx('bell'); g.flash('#fff', 6); yield 30; if (!g.bug) { g.clear(); return; } if (v === 3) g.aruaru(); }
  };
});
})();
