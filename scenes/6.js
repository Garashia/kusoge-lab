/* 06 — UI・テンポ・品質 */
(() => {
'use strict';
const { scene, chara, pic, W, H, SM, MD, LG, XL, XXL, room, put } = KL;

scene('loading-everywhere', { goal: '薬草を 1つ 使え！', a: 'けってい', demo: 'w20 d3 w100 A w140 d3 w100 A w140 A w200', ok: 'w20 d3 w10 A w10 d3 w10 A w10', shot: 20 }, g => {
  let load = 0, len = 70, what = '', cur = 0, page = 0, play = 0, wait = 0, n = 0, over = false; g.bgm('field'); const menus = [['そうび', 'どうぐ', 'まほう', 'せってい'], ['せいすい', 'やくそう', 'おなべのふた']];
  const go = (s, l = 74) => { n++; if (g.bug) { load = len = l; what = s; g.bgm(null); } };
  g.draw = () => {
    if (load) { KL.loading(g, null, null); g.text(what, 160, 40, { align: 'center', color: '#c8d0e8' }); const c = g.t * .16; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28 + c; g.rect(150 + Math.cos(a) * 34, 106 + Math.sin(a) * 34, 6, 6, KL.mix('#26304a', '#c8d8ff', i / 26)); } g.text('読み込み ' + n + '回目', 24, 208, { color: '#ffb0a0' }); return; }
    KL.paint(g, room('T', '.')); g.img(chara('hero', 'd', (g.t >> 5) % 2), 160, 130, { anchor: 'foot' }); g.win(8, 8, 128, 92); menus[page].forEach((s, i) => { g.text(s, 34, 17 + i * 20); if (i === cur) g.text('▶', 16, 17 + i * 20); }); if (over) { g.win(60, 110, 200, 30); g.text('HPが 30 回復した！', 160, 117, { align: 'center' }); }
    g.win(8, 176, 304, 58, 'black'); const t = play + wait || 1; g.text('遊んだ時間 ' + (play / 60).toFixed(1) + '秒', 20, 183); g.text('ロード時間 ' + (wait / 60).toFixed(1) + '秒', 20, 206, { color: '#ff9a8a' }); g.rect(200, 192, 100, 28, '#c02a3a'); g.rect(200, 192, 100 * play / t, 28, '#3ab06a');
  };
  g.update = () => { if (g.t < 82) return; if (load) { wait++; if (!--load) g.bgm('field'); if (wait > 300) g.aruaru(); return; } if (!over) play++; if (over) return; if (g.in.dy) { cur = (cur + g.in.dy + menus[page].length) % menus[page].length; g.sfx('cursor'); go('カーソルを 読み込み中'); } if (g.in.a) { g.sfx('ok'); if (!page) { if (cur === 1) { page = 1; cur = 0; go('どうぐ画面を 読み込み中', 110); } else go('その画面は 読み込み中', 80); } else if (cur === 1) { over = true; g.sfx('heal'); go('「回復した」を 読み込み中', 130); g.clear(); } else go('アイコンを 読み込み中', 80); } };
  return function* () { };
});

scene('menu-maze', { goal: '毒だ！ 薬草を 使え！', a: 'けってい', b: 'もどる', demo: 'w10 A*30/26', shot: 10 }, g => {
  const deep = g.bug ? [['メニュー', ['もちもの', 'そうび']], ['もちもの', ['しょうひん', 'だいじなもの']], ['しょうひんの 種類', ['かいふく', 'その他']], ['かいふくの 種類', ['しょくぶつ', 'びん', 'こな']], ['しょくぶつの 状態', ['しんせん', 'しなびた']], ['しんせんな 植物', ['やくそう', 'どくだみ']], ['だれに 使う？', ['ゆうしゃ（自分）']], ['どこに 使う？', ['ぜんたい', 'ひだりひじ']], ['利用規約', ['同意する', '同意しない']], ['ほんとうに 使う？', ['いいえ', 'はい']]] : [['どうぐ', ['やくそう', 'せいすい']]];
  let hp = 60, at = 0, cur = 0, dead = 0, laps = 0, healed = 0; g.bgm('battle');
  g.update = () => {
    if (g.t < 82 || dead || healed) return; if (g.t % 60 === 0) { hp--; g.sfx('bad'); g.flash('#8a3ad0', 4); } if (g.t % 60 < 30 && hp <= 0) { dead = 1; } const list = deep[at][1]; if (g.in.dy) { cur = (cur + g.in.dy + list.length) % list.length; g.sfx('cursor'); } if (g.in.b && at) { at--; cur = 0; g.sfx('cancel'); }
    if (g.in.a) { g.sfx('ok'); if (g.bug && at === deep.length - 1) { if (cur === 0) { at = 0; cur = 0; laps++; g.sfx('cancel'); g.aruaru(); } else { healed = 1; hp += 5; g.sfx('heal'); g.aruaru(); } } else if (cur > 0 && at) { at = Math.max(0, at - 1); cur = 0; } else if (!g.bug) { healed = 1; hp = 100; g.sfx('heal'); g.clear(); } else if (cur === 0) { at++; cur = 0; } }
  };
  g.draw = () => {
    KL.backdrop(g, 'cave'); g.img(chara('hero', 'd', (g.t >> 4) % 2), 268, 168, { anchor: 'foot', scale: 3 }); if (!healed && g.t % 40 < 24) for (let i = 0; i < 4; i++) g.rect(248 + i * 13, 88 - (g.t + i * 9) % 20, 5, 5, '#b05af0'); g.text('HP ' + hp, 268, 176, { size: LG, align: 'center', color: hp < 55 ? '#ff6a5a' : '#fff', outline: '#000' }); if (!healed) g.text('どく', 268, 204, { align: 'center', color: '#d08aff', outline: '#000' });
    for (let i = 0; i <= at; i++) { const x = 6 + i * 9, y = 6 + i * 15, [title, list] = deep[i], h = 28 + list.length * 20; g.win(x, y, 170, h); g.text(title, x + 10, y + 7, { color: '#ffe35a' }); if (i === at) list.forEach((s, k) => { g.text(s, x + 28, y + 27 + k * 20); if (k === cur) g.text('▶', x + 10, y + 27 + k * 20); }); }
    if (g.bug) g.text((at + 1) + ' / ' + deep.length + ' 階層', 312, 8, { align: 'right', outline: '#000' }); if (laps) g.text('最初に もどった ' + laps + '回', 10, 218, { outline: '#000', color: '#ff9a8a' }); if (healed) { g.win(30, 100, 220, 34); g.text(g.bug ? 'HPが 5 回復した' : 'HPが ぜんぶ 回復した！', 140, 109, { align: 'center' }); }
  };
  return function* () { };
});

scene('cryptic-stat', { goal: '強いほうを えらべ！', a: 'けってい', demo: 'w40 A w200 A w100', shot: 30 }, g => {
  let i = 0, state = 'pick', k = 0, n = 0; g.bgm('puzzle'); const data = g.bug ? [[['ＰＷＸ', '34'], ['魂律', '−2'], ['◎', '7'], ['しめりけ', '＋12'], ['ＧＮＲ', 'III']], [['ＰＷＸ', '31'], ['魂律', '＋9'], ['◎', '▲'], ['しめりけ', '−4'], ['ＧＮＲ', 'は']]] : [[['攻撃力', '10 → 14'], ['重さ', 'かるい'], ['効果', 'なし']], [['攻撃力', '10 → 25'], ['重さ', 'ふつう'], ['効果', '炎に強い']]], why = ['「しめりけ」が 高すぎて\n剣が さびた。', '「魂律」が ◎を こえて\n剣が 爆発した。'];
  g.update = () => { if (state === 'pick' && g.t > 82) { if (g.in.dx) { i = 1 - i; g.sfx('cursor'); } if (g.in.a) { state = 'use'; k = 0; g.sfx('ok'); } } else k++; };
  g.draw = () => {
    if (state === 'use') { KL.backdrop(g, 'hell'); g.rect(0, 180, W, 60, '#3a1018'); const bad = g.bug && k > 40; g.img(pic('golem'), 236, 186, { anchor: 'foot', scale: 1.6 }); g.img(chara('hero', 'r', 1), 90, 186, { anchor: 'foot', scale: 3 }); if (!bad) g.img(pic('sword'), 140, 120, { anchor: 'mid', rot: .4 + Math.min(1, k / 40), scale: 2 }); else { KL.boom(g, 140, 120, 50, Math.min(33, k - 40)); g.text('ざんねん！', 160, 24, { size: XL, align: 'center', outline: '#a01020' }); g.lines(why[i], 30, 66, 270, { outline: '#000' }); } if (!g.bug && k > 40) g.text(i ? '25の ダメージ！' : '14の ダメージ！', 160, 40, { size: LG, align: 'center', color: '#ffe35a', outline: '#a01020' }); return; }
    g.rect(0, 0, W, H, '#20283a'); g.text('どちらを 装備する？', 160, 8, { align: 'center' }); for (const s of [0, 1]) { const x = 8 + s * 154; g.win(x, 32, 150, 170, i === s ? 'rpg' : 'black'); g.img(pic('sword'), x + 75, 62, { anchor: 'mid', rot: 1.2, scale: s ? 1.2 : 1 }); data[s].forEach(([a, b], r) => { g.text(a, x + 10, 92 + r * 21, { color: '#9ac0ff' }); g.text(b, x + 140, 92 + r * 21, { align: 'right' }); }); if (i === s) g.text('▼', x + 75, 18 + (g.t >> 3) % 3, { align: 'center', color: '#ffe35a' }); } g.text(g.bug ? '？：説明は ありません' : '数字が 大きいほど 強い', 160, 212, { align: 'center', color: '#c8d0e8' });
  };
  return function* () { while (true) { yield () => state === 'use' && k === 40; n++; g.sfx(g.bug ? 'boom' : 'hit'); g.shake(14, 4); if (!g.bug) { g.bgm('win'); g.clear(); return; } yield 30; g.aruaru(); yield 70; yield () => g.in.a || k > 260; state = 'pick'; } };
});

scene('tiny-text', { goal: '貼り紙の 合言葉を 言え！', a: '読む', demo: 'u60 A*2/40 w30 A*2/60 A*8/50', ok: 'u60 A*2/40 w30 d3 w4 A*8/50', shot: '190' }, g => {
  const t = KL.town(g, put(put(room('#', '_'), 8, 0, '#DD#'), 9, 1, 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc', 'cc'), { y: 200, x: 128 }); let zoom = false, tries = 0; g.bgm('spooky');
  const guard = { x: 160, y: 44, who: 'guard', dir: 'd' }, note = { x: 128, y: 104, reach: 40, solid: false, flat: true, pic: KL.memo('memo', () => KL.mk(18, 14, p => { p.r(0, 0, 18, 14, '#f6ecd0'); for (let i = 2; i < 13; i += 3) p.r(2, i, 13, 1, '#9a8a6a'); }, { outline: true })), *use() {
    zoom = true; yield 20; yield () => g.in.a; g.note('「合言葉を 言え！」', '見張り'); const i = yield* g.ask(['やまねこ', 'みずたま', 'かなづち']); g.box = null; zoom = false;
    if (!g.bug && i === 1) { g.bgm('win'); yield* g.say('よし、通れ！', '見張り'); g.clear(); return; } tries++; g.sfx('bad'); yield* g.say('ちがう！ 貼り紙に\n書いてあっただろう！', '見張り'); if (g.bug) { g.aruaru(); yield* g.say('（読めたら 苦労しない）'); }
  } }; t.npcs.push(guard); t.sprites.push(note); g.update = t.step;
  g.draw = () => {
    t.draw(); if (!zoom) return; g.win(40, 14, 240, 136, 'paper'); const c = g.c; if (!g.bug) { g.text('みはりの 合言葉', 160, 28, { align: 'center', color: '#5a3010' }); g.text('みずたま', 160, 62, { size: XL, align: 'center', color: '#1a1008' }); g.text('まちがえないこと', 160, 118, { align: 'center', color: '#5a3010' }); return; }
    c.imageSmoothingEnabled = true; const m = KL.memo('tiny', () => KL.mk(120, 44, p => { p.x.fillStyle = '#f6ecd0'; p.x.fillRect(0, 0, 120, 44); p.x.fillStyle = '#4a3010'; p.x.font = '4px sans-serif'; ['重要：以下の注意をよく読んでから門番に話しかけること', '合言葉は毎日変わる 今日の合言葉は みずたま である', 'なお合言葉を忘れた者は牢屋で一晩すごすこととする', '（この文字が読めない場合は画面に近づいてください）', '（それでも読めない場合は大きいテレビを買うこと）'].forEach((s, i) => p.x.fillText(s, 6, 8 + i * 7, 108)); })); c.drawImage(m, 100, 60, 120, 44); c.imageSmoothingEnabled = false;
  };
  return () => KL.talkLoop(g, t);
});

scene('cutscene-loop', { goal: '魔王に 再挑戦！', a: 'スキップ？', demo: 'A*90/22', shot: 60 }, g => {
  const lines = ['ふはははは！ よくぞ ここまで\nたどりついた、勇者よ！', '思えば 千年前……\nわしが まだ 幼かった ころ', '父は きびしい 魔王だった。\n朝は 4時に 起こされ……', 'そして 今日！ ついに\n決着の ときが きたのだ！'], b = KL.battle(g, { bg: 'hell', name: 'まおう', pic: pic('maou'), php: 90, pmax: 90, level: 40, ey: 172, showHp: true, hp: 100, max: 100 }); let scene = 'talk', tries = 1, nope = 0, line = 0; g.bgm('spooky');
  g.update = () => { if (nope) nope--; if (scene === 'talk' && g.bug && g.in.a && g.box) { nope = 40; } };
  g.draw = () => {
    if (scene === 'fight') return b.draw(); KL.backdrop(g, 'hell'); const z = 1.4 + Math.sin(g.t / 60) * .06; g.img(pic('maou'), 190, 176, { anchor: 'foot', scale: z }); g.img(chara('hero', 'r'), 60, 170, { anchor: 'foot', scale: 2 }); g.rect(0, 0, W, 22, '#000'); g.rect(0, 218, W, 22, '#000'); g.text('挑戦 ' + tries + '回目', 10, 3); g.text(g.bug ? (nope ? '※スキップできません' : '') : 'Ａ：スキップ', 310, 3, { align: 'right', color: g.bug ? '#ff8a7a' : '#ffe35a' });
  };
  return function* () {
    while (true) {
      scene = 'talk'; g.bgm('spooky'); if (g.bug || tries === 1 && g.t < 90) for (line = 0; line < lines.length; line++) { yield* g.say(lines[line], '魔王', { noskip: g.bug, auto: g.bug ? 50 : 60, y: 150, speed: g.bug ? .5 : 1 }); if (g.bug && tries === 2 && line === 1) g.aruaru(); if (!g.bug) break; }
      scene = 'fight'; b.php = 90; b.hp = g.bug ? 100 : 60; g.bgm('boss'); if (!g.bug && tries > 1) { yield* b.command(['たたかう']); yield* b.hit(60); b.gone = true; g.bgm('win'); g.clear(); yield* b.say('すぐ 再挑戦できたので\nコツを つかんで 勝てた！', 200); return; }
      yield* b.say('まおうの こうげき！', 26); yield* b.hurt(90, { shake: 6 }); yield* b.say('ゆうしゃは たおれた。', 40); tries++; yield* g.cut(() => { scene = 'talk'; });
    }
  };
});

scene('tutorial-forever', { goal: '冒険に 出ろ！', a: 'はい', demo: 'A*3/40 r50 A*4/40 l40 A*4/40 A*20/40', ok: 'A*6/40 w60 r200', shot: 60 }, g => {
  const t = KL.town(g, put(room('T', '.'), 1, 8, '===================', '==================='), { x: 90, y: 150, dir: 'r', quiet: true }); let step = 1, jump = 0; g.bgm('town'); const fairy = { x: 120, y: 130 };
  g.update = () => { t.step(); fairy.x += (t.x + 26 - fairy.x) * .1; fairy.y += (t.y - 16 + Math.sin(g.t / 12) * 5 - fairy.y) * .1; if (g.bug && t.x > 262) t.x = 262; if (!g.bug && t.x > 290) { if (!g.done) g.bgm('win'); g.clear(); } };
  t.above = () => { g.rect(276, 104, 10, 60, '#7a4a20'); g.rect(272, 96, 40, 12, '#7a4a20'); if (g.bug) { g.c.globalAlpha = .5; g.rect(284, 108, 8, 56, '#8af0ff'); g.c.globalAlpha = 1; } g.text('出口', 292, 80, { align: 'center', outline: '#3a1a00' }); g.img(chara('fairy', 'd', (g.t >> 2) % 2), fairy.x, fairy.y, { anchor: 'foot' }); if (g.bug) { g.win(8, 8, 176, 40, 'leaf'); g.text('チュートリアル ' + step + '/214', 16, 13, { size: SM }); g.gauge(18, 32, 156, 6, step / 214, '#ffe35a', '#0a1a0a'); } }; g.draw = t.draw;
  const tell = function* (s) { yield* g.say(s, '妖精'); };
  return function* () {
    yield* tell('はじめまして！ わたしは 妖精！\nそうさの しかたを 教えるね！'); if (!g.bug) { g.note('チュートリアルを 見る？', '妖精'); const i = yield* g.ask(['もう知ってる', '見る']); g.box = null; if (i) yield* tell('スティックで 歩く。Ａで 話す。\nそれだけ！ いってらっしゃい！'); else yield* tell('さすが！ いってらっしゃい！'); return; }
    const next = function* (s) { step++; g.sfx('coin'); yield* tell(s); }; yield* tell('まずは 右に 歩いてみよう！'); let x = t.x; yield () => Math.abs(t.x - x) > 20; yield* next('すごーい！！ 歩けたね！\nつぎは 左に 歩いてみよう！'); x = t.x; yield () => t.x < x - 16 || g.in.b; yield* next('天才だね！！\nつぎは 立ち止まってみよう！'); yield 30; yield* next('かんぺき！！ つぎは「メニューの\nひらきかた」の 前に……'); yield* next('「ボタンの 名前」を おぼえよう！\nこれは Ａボタンだよ！'); g.aruaru();
    const more = ['Ａボタンを 押してみよう！\n押したね！ すごい！', 'いまのは 冗談だよ！\nつぎは「まばたき」！', '出口は まだ 早いよ！\n先に「深呼吸」を おぼえよう！', 'ここまでの おさらい テストだよ！']; for (let i = 0; ; i++) yield* next(more[i % 4]);
  };
});

scene('no-tutorial', { goal: 'なんとか しろ！', a: 'ゲロモる', b: 'ンパる', demo: 'w30 A*3/50 B*2/50 A*8/50', ok: 'w30 A*8/50', shot: 30 }, g => {
  const names = g.bug ? ['ゲロモ', 'カルマ', '第三の右手'] : ['おなか', 'げんき', 'お金'], v = [.3, .5, .4], cols = ['#e86aa0', '#6ac8f0', '#f0b040']; let msg = '', mt = 0, dead = 0, days = 0, glow = 0, face = 0; g.bgm('puzzle'); if (!g.bug) g.btn('ごはん', 'ねる');
  const say = s => { msg = s; mt = 90; };
  g.update = () => {
    if (mt) mt--; if (glow) glow--; if (dead) { dead++; return; } if (g.t < 82) return; if (g.in.a) { days++; g.sfx('magic'); glow = 20; v[0] = Math.min(1.05, v[0] + .24); if (g.bug) { v[1] -= .13; say(['ゲロモが たまった！', 'カルマが かたむいた', '……みられている'][days % 3]); face = days % 4; } else { v[1] = Math.min(1, v[1] + .1); say('ごはんを 食べた！ おなかが ふえた'); if (v[0] >= 1) { g.bgm('win'); g.clear(); } } }
    if (g.in.b) { days++; g.sfx('warp'); if (g.bug) { v[2] += .2; v[1] += .06; say(['右手が ふえた？', 'ンパりました', 'なにかが 減った'][days % 3]); face = (face + 1) % 4; } else { v[1] = Math.min(1, v[1] + .3); say('ぐっすり ねた！ げんきが ふえた'); } }
    if (g.bug && (v[0] >= 1 || v[2] >= 1.1)) { dead = 1; g.sfx('bad'); g.bgm('lose'); }
  };
  g.draw = () => {
    g.rect(0, 0, W, H, g.bug ? '#3a2a5a' : '#8ad0f0'); if (g.bug) for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) g.rect(i * 38 + (j % 2) * 19, j * 36, 18, 18, (i + j) % 2 ? '#46346c' : '#523c7c'); else g.rect(0, 170, W, 70, '#5cb84a');
    if (!dead) { if (glow) { g.c.globalAlpha = glow / 30; g.rect(110, 70, 100, 110, '#ffe35a'); g.c.globalAlpha = 1; } g.img(chara(g.bug ? ['hero', 'nude', 'mannequin', 'fairy'][face] : 'hero', 'd', (g.t >> 4) % 2), 160, 184, { anchor: 'foot', scale: 4, rot: g.bug && face === 3 ? 3.14 : 0 }); } else g.img(pic('tomb'), 160, 184, { anchor: 'foot', scale: 3 });
    names.forEach((n, i) => { g.text(n, 12, 10 + i * 24, { outline: '#1a1030' }); g.gauge(112, 14 + i * 24, 110, 9, v[i], cols[i]); if (g.bug) g.text(['℃', '％?', '本'][i], 230, 10 + i * 24, { outline: '#1a1030' }); }); if (g.bug) { g.img(pic('spider'), 280, 60, { anchor: 'mid', scale: .7 }); g.text('△ 04', 280, 78, { align: 'center', outline: '#1a1030' }); }
    if (mt || dead) { g.win(20, 192, 280, 40, 'black'); g.text(dead ? 'ゲロモ超過により 死亡しました' : msg, 160, 204, { align: 'center', color: dead ? '#ff8a7a' : '#fff' }); } if (dead > 60) g.text('理由：説明書 74ページ', 160, 170, { align: 'center', outline: '#1a1030' });
  };
  return function* () { yield () => dead > 80; g.aruaru(); yield 160; yield () => g.in.a; v[0] = .3; v[1] = .5; v[2] = .4; dead = 0; };
});

scene('text-voice-mismatch', { goal: '告白を きけ！', a: 'つぎへ', demo: 'w300 A w200 A w200 A w100', shot: 90 }, g => {
  const talk = [['ずっと…… 伝えたかったの', 'いらっしゃいませ。温めますか？'], ['わたし、あなたのことが……', '袋は、一枚、五円です'], ['好きです！！', 'ポイントカードは、お持ちですか？']]; let i = -1, said = '', wave = 0; g.bgm('sad');
  const speak = s => { said = s; wave = [...s].length * 9 + 20; const z = typeof window !== 'undefined' && window.speechSynthesis; if (g.sound?.on && g.sound.ac && z) { z.cancel(); const u = new window.SpeechSynthesisUtterance(s.replace(/…/g, '、')); u.lang = 'ja-JP'; u.pitch = 1.3; u.rate = 1.05; z.speak(u); } };
  g.update = () => { if (wave) wave--; };
  g.draw = () => {
    KL.backdrop(g, 'dusk'); g.rect(0, 150, W, 90, '#7a4a5a'); for (let x = 0; x < W; x += 24) { g.rect(x, 118, 3, 40, '#4a2a3a'); } g.rect(0, 120, W, 3, '#4a2a3a'); for (let k = 0; k < 16; k++) g.rect((k * 47 + g.t * (.5 + k % 3 * .2)) % 330, (k * 31 + g.t * .6 + Math.sin(g.t / 20 + k) * 8) % 180, 4, 3, '#ffc8dc');
    const p = KL.memo('heroine', () => KL.mk(96, 130, p => { p.el(48, 44, 34, 38, '#8a4a20'); p.r(14, 44, 14, 76, '#8a4a20'); p.r(68, 44, 14, 76, '#8a4a20'); p.poly([[48, 70], [16, 96], [10, 130], [86, 130], [80, 96]], '#28345a'); p.poly([[34, 76], [48, 96], [62, 76]], '#fff'); p.poly([[40, 88], [48, 96], [56, 88], [54, 104], [42, 104]], '#e03a4a'); p.r(42, 66, 12, 14, '#f0bd94'); p.el(48, 48, 23, 25, '#f8cca4'); p.poly([[24, 40], [30, 16], [66, 16], [72, 40], [62, 28], [54, 38], [46, 26], [36, 38]], '#8a4a20'); for (const x of [36, 56]) { p.el(x + 2, 50, 4.6, 6.4, '#fff'); p.el(x + 2, 51, 3.6, 5.4, '#5a3a8a'); p.r(x + 1, 47, 2, 3, '#fff'); p.r(x - 3, 43, 10, 2, '#3a1a10'); } p.el(33, 60, 4, 2, '#ff9a9a'); p.el(63, 60, 4, 2, '#ff9a9a'); p.r(30, 56, 1, 8, '#a0d8ff'); }, { outline: true })); g.img(p, 160, 176 + Math.sin(g.t / 30), { anchor: 'foot', scale: 1.2 }); const open = wave > 10 && (g.t >> 2) % 2; g.rect(155, 97, 12, open ? 6 : 2, '#b03040');
    g.win(6, 172, 308, 62, 'pop'); g.text('さくら', 18, 161, { color: '#fff', outline: '#c0305a' }); if (i >= 0) g.text(talk[i][0], 18, 182, { color: '#3a1a2a' }); g.text('字幕', 306, 214, { size: SM, align: 'right', color: '#c0305a' });
    if (i >= 0) { g.win(6, 6, 308, 44, 'black'); g.text('音声', 14, 10, { size: SM, color: '#5af08a' }); for (let k = 0; k < 20; k++) g.rect(44 + k * 5, 15 - (wave ? Math.abs(Math.sin(g.t / 3 + k * 1.7)) * 7 : 0), 3, wave ? Math.abs(Math.sin(g.t / 3 + k * 1.7)) * 14 + 1 : 1, '#5af08a'); g.text('「' + said + '」', 14, 27); }
  };
  return function* () { for (i = 0; i < 3; i++) { speak(g.bug ? talk[i][1] : talk[i][0]); yield () => wave < 10; if (i === 2) break; yield () => g.in.a; g.sfx('ok'); } g.bug ? g.aruaru() : g.clear(); yield () => g.in.a; g.note(null); i = 2; speak(g.bug ? 'またお越しくださいませ' : '……返事は、いつでもいいから'); };
});

scene('wrong-result', { goal: '連打で 1位をとれ！', a: '走る', demo: 'A*60/7 w400', shot: 60 }, g => {
  let mode = 'race', me = 0, k = 0, v = 0; g.bgm('race'); const foes = [['ninja', 0, .62], ['rival', 0, .55], ['man', 0, .5], ['girl', 0, .46], ['old', 0, .3]]; const names = ['くろまる', 'ムラサキ', 'たろう', 'ハナ', 'じいさん'];
  g.update = () => { if (g.t < 84) return; if (mode === 'race') { if (g.in.a) { v = Math.min(3.4, v + .75); g.sfx('step'); } v *= .965; me = Math.min(420, me + v * .75); for (const f of foes) f[1] = Math.min(400, f[1] + f[2]); if (me >= 400) { mode = 'goal'; k = 0; g.bgm('fanfare'); } } else { k++; if (k < 500) for (const f of foes) if (mode === 'goal') f[1] = Math.min(400, f[1] + f[2] * .4); } };
  g.draw = () => {
    if (mode !== 'result') { KL.backdrop(g, 'day', me * .4); g.rect(0, 92, W, 130, '#c8583a'); for (let i = 0; i < 7; i++) g.rect(0, 92 + i * 21, W, 1, '#f4d8c8'); const cam = KL.clamp(me - 90, 0, 140), run = (o, i, who) => { g.img(chara(who, 'r', (g.t + i * 3 >> 2) % 2), 20 + o - cam, 112 + i * 21, { anchor: 'foot' }); }; g.rect(424 - cam, 92, 6, 128, '#fff'); for (let i = 0; i < 16; i++) g.rect(424 - cam + (i % 2) * 6, 92 + i * 8, 6, 8, '#111'); foes.forEach((f, i) => run(f[1], i < 3 ? i : i + 1, f[0])); run(me + (mode === 'goal' ? 14 : 0), 3, 'hero'); g.text('▼あなた', 20 + me - cam, 134, { size: SM, align: 'center', color: '#ffe35a', outline: '#000' }); if (mode === 'goal') { g.text('１位で ゴール！！', 160, 30, { size: LG, align: 'center', color: '#ffe35a', outline: '#a01020' }); for (let i = 0; i < 30; i++) g.rect(i * 37 % 320, (i * 53 + k * 2) % 200, 4, 4, ['#ffe35a', '#ff5a8a', '#5ac8f0'][i % 3]); } else g.text('のこり ' + Math.max(0, Math.round((400 - me) / 4)) + 'm', 310, 10, { align: 'right', outline: '#000' }); return; }
    g.rect(0, 0, W, H, '#14245a'); for (let i = 0; i < 12; i++) g.rect(i * 40 - g.t % 40, 0, 20, H, '#182a66'); g.text('結果発表', 160, 8, { size: LG, align: 'center', color: '#ffe35a', outline: '#000' }); const order = g.bug ? [...names, 'あなた'] : ['あなた', ...names]; order.forEach((n, i) => { if (k < 20 + (5 - i) * 14) return; const mine = n === 'あなた', y = 42 + i * 28; g.rect(20, y, 280, 24, mine ? '#e60012' : '#2a3f86'); g.text(i + 1 + '位', 32, y + 4, { color: i ? '#fff' : '#ffe35a' }); g.text(n, 96, y + 4); g.text(g.bug ? (mine ? '（未完走）' : i > 1 ? '走行中' : '0:' + String(9 + i).padStart(2, '0') + '.4') : '0:' + String(8 + i * 3).padStart(2, '0') + '.1', 290, y + 4, { align: 'right' }); }); if (k > 130) g.text(g.bug ? '最下位なので 罰金 500Ｇ' : 'おめでとう！', 160, 216, { align: 'center', outline: '#000' });
  };
  return function* () { yield () => mode === 'goal' && k > 110; yield* g.cut(() => { mode = 'result'; k = 0; g.bgm('shop'); }); yield () => k > 110; g.sfx(g.bug ? 'bad' : 'coin'); g.bug ? g.aruaru() : g.clear(); };
});

scene('repetitive-content', { goal: '新しい 冒険を しろ！', a: 'たおす', demo: 'A*80/14', shot: 20 }, g => {
  const q = g.bug ? [['スライムを 5匹 たおせ', '#3a8af0', 'day', 1], ['赤い スライムを 5匹 たおせ', '#e8503a', 'dusk', 1], ['夜の スライムを 5匹 たおせ', '#3a8af0', 'night', 1], ['大きい スライムを 5匹 たおせ', '#3a8af0', 'day', 2], ['強い スライムを 5匹 たおせ', '#1a1a2a', 'hell', 1.2]] : [['スライムを 5匹 たおせ', '#3a8af0', 'day', 1], ['竜を 起こさず 宝を とれ', null, 'cave', 1], ['まいごの ねこを さがせ', null, 'dusk', 1]]; let at = 0, n = 0, show = 0, cut = 0; let foes = []; const booms = []; const fill = () => { foes = [0, 1, 2, 3, 4].map(i => ({ x: 130 + i * 40, p: i })); }; fill(); g.bgm('field');
  g.update = () => { if (cut) cut--; if (show) { show--; return; } if (g.t < 84 || !g.in.a || cut > 4) return; cut = 10; g.sfx('slash'); if (at && !g.bug) { if (at === 1) { g.sfx('coin'); n = 5; } else { g.sfx('cat'); n = 5; } } else { const f = foes.pop(); if (f) { booms.push([f.x, 0]); n++; g.sfx('hit'); } } };
  g.draw = () => {
    const [name, col, bg, sc] = q[at % q.length]; KL.backdrop(g, bg); g.rect(0, 180, W, 60, bg === 'day' ? '#5cb84a' : '#3a3048'); if (col) foes.forEach(f => g.img(KL.slime(col), f.x, 196 + Math.abs(Math.sin(g.t / 14 + f.p)) * -6, { anchor: 'foot', scale: sc * 1.2 })); else if (at === 1) { g.img(pic('dragon'), 220, 196, { anchor: 'foot' }); g.img(pic('chest'), 134, 196, { anchor: 'foot', scale: 1.3 }); g.text('Ｚｚｚ', 176, 84, { outline: '#000' }); } else g.img(pic('cat'), 200, 196, { anchor: 'foot', scale: 2 });
    for (const b of booms) if (++b[1] < 34) KL.boom(g, b[0], 184, 26, b[1]); g.img(chara('hero', 'r', cut ? 1 : 0), 60, 198, { anchor: 'foot', scale: 2 }); if (cut) g.img(pic('sword'), 92, 160 + (10 - cut) * 3, { anchor: 'mid', rot: .4 + (10 - cut) * .15 }); g.win(6, 6, 308, 46, 'paper'); g.text('クエスト ' + (at + 1) + (g.bug ? ' / 128' : ' / 3'), 16, 11, { color: '#b0122a' }); g.text(name, 16, 30, { color: '#2a1a10' }); if (at === 0 || g.bug) g.text(n + '/5', 306, 11, { align: 'right', color: '#2a1a10' });
    if (show) { g.text('クリア！', 160, 76, { size: XL, align: 'center', color: '#ffe35a', outline: '#a01020' }); if (g.bug) { g.win(60, 116, 200, 50, 'black'); g.text('つぎの クエスト', 160, 121, { align: 'center' }); g.text(q[(at + 1) % q.length][0].replace(/を.*/, ''), 160, 142, { align: 'center', color: '#ffe35a' }); } }
  };
  return function* () { while (true) { yield () => n >= 5; show = 70; g.bgm('win'); if (!g.bug && at === 2) { g.clear(); yield 60; return; } if (g.bug && at === 2) g.aruaru(); yield () => show <= 1; at++; n = 0; fill(); g.bgm('field'); } };
});
})();
