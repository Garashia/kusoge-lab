/* 04 — 難易度・戦闘・経済 */
(() => {
'use strict';
const { scene, chara, pic, W, H, SM, MD, LG, XL, XXL, room, put } = KL;
const comma = n => Math.floor(n).toLocaleString('en-US');

scene('sudden-spike', { goal: '最初の村を 出ろ！', a: 'けってい', demo: 'A*30/45', shot: 6 }, g => {
  const b = KL.battle(g, { name: 'スライム', hp: 8, max: 8, php: 15, pmax: 15, mp: 0, scale: 1.8 }); let tag = 'スライム　Lv 1'; g.bgm('battle');
  b.above = () => { g.win(160 - KL.textWidth(tag, MD) / 2 - 10, 6, KL.textWidth(tag, MD) + 20, 24, 'black'); g.text(tag, 160, 10, { align: 'center', color: tag.includes('87') ? '#ff6a5a' : '#fff' }); if (b.huge) { g.text(b.huge, 160, 86, { size: XXL * 1.35, align: 'center', color: '#fff', outline: '#c00018' }); g.text('ダメージ！！', 160, 152, { size: LG, align: 'center', outline: '#c00018' }); } };
  g.draw = b.draw;
  return function* () {
    yield* b.say('スライムが あらわれた！'); yield* b.command(['たたかう', 'にげる']); yield* b.say('ゆうしゃの こうげき！', 14); yield* b.hit(8); b.gone = true; g.bgm('win'); yield* b.say('スライムを たおした！'); b.level = 2; b.php = b.pmax = 18; yield* b.say('レベルが 2に あがった！\nさいだいHP +3', 70);
    yield* g.cut(() => { b.gone = false; if (g.bug) { b.bg = 'hell'; b.pic = pic('dragon'); b.scale = 1.4; b.ey = 176; b.hp = b.max = 99999; tag = '滅びの竜　Lv 87'; g.bgm('boss'); } else { b.pic = KL.slime('#e8603a'); b.hp = b.max = 10; tag = 'レッドスライム　Lv 2'; g.bgm('battle'); } });
    yield* b.say(g.bug ? '村から 3歩 あるいた。\n滅びの竜が あらわれた！' : 'すこし つよい スライムだ！', 80); yield* b.command(['たたかう', 'にげる']);
    if (!g.bug) { yield* b.hit(10); b.gone = true; g.bgm('win'); g.clear(); yield* b.say('ちょうどいい 強さだった！'); return; }
    yield* b.say('竜は はやすぎて\n先に うごいた！', 50); b.huge = '4,862'; yield* b.hurt(4862, { shake: 8 }); g.aruaru(); yield 90; b.huge = null; b.log = 'ゆうしゃは けしとんだ。'; yield 60; yield* KL.gameover(g, '村に 帰る ▶ 所持金 半分');
  };
});

scene('one-skill-meta', { goal: '必殺技で たおせ！', a: 'けってい', demo: 'w40 d3 w10 A w260 d3 d0 w4 d3 w4 A w260 u3 w3 u3 A*8/60', ok: 'w40 d3 w10 A w230 d3 w4 A*20/40', shot: '245' }, g => {
  const b = KL.battle(g, { bg: 'cave', name: 'いわゴーレム', pic: pic('golem'), hp: 9999, max: 9999, showHp: true, php: 420, pmax: 420, mp: 999, level: 60, scale: 1.4, ey: 172 }); let fx = 0, kind = 0, cast = 0; g.bgm('battle');
  const arts = [['超新星メテオ', 'MP98'], ['冥王竜の 大鎌', 'MP150'], ['千年桜・終の舞', 'MP300']];
  b.fx = () => {
    if (!fx) return; fx++; const k = fx, c = [['#ff8a2a', '#ffe35a'], ['#9a4aff', '#e0b0ff'], ['#ff7ab0', '#ffe0f0']][kind]; g.c.globalAlpha = .55; g.rect(0, 0, W, 176, '#08041c'); g.c.globalAlpha = 1;
    for (let i = 0; i < 26; i++) { const a = i * 2.4 + k * .06, d = (i * 13 + k * 4) % 190; if (kind === 0) { const x = (i * 71) % 420 - k * 2 % 60, y = (i * 47 + k * 7) % 230 - 40; g.rect(x, y, 12, 12, c[0]); g.rect(x + 3, y + 3, 8, 8, c[1]); g.rect(x + 12, y - 10, 5, 8, c[0]); } else if (kind === 1) { g.rect(160 + Math.cos(a) * d, 90 + Math.sin(a) * d * .5, 10 + i % 3 * 5, 3, c[i % 2]); } else g.rect((i * 53 + k * 3) % 340 - 10, (i * 37 + k * 2 + Math.sin(k / 9 + i) * 12) % 180, 6, 5, c[i % 2]); }
    if (kind === 1) for (let i = 0; i < 60; i++) { const a = -2 + Math.min(1, k / 60) * 3.4 - i * .02; g.rect(160 + Math.cos(a) * 88, 96 + Math.sin(a) * 74, 6, 6, i < 6 ? '#fff' : c[0]); } KL.boom(g, 160, 100, 70, k % 34); if (k > 20 && k < 120) g.text(arts[kind][0] + '！！', 160, 40, { size: LG, align: 'center', color: '#fff', outline: '#5a0a5a' });
  };
  g.draw = b.draw;
  return function* () {
    yield* b.say('いわゴーレムが あらわれた！', 40);
    while (b.hp > 0) {
      const n = yield* b.command(['たたかう', ...arts.map(a => a[0] + ' ' + a[1])]);
      if (n) { kind = n - 1; cast++; b.log = '「うおおおおおお！！」'; fx = 1; g.sfx('magic'); for (let i = 0; i < 140; i++) { if (i % 28 === 0) { g.sfx('boom'); g.shake(20, 4); } yield; } fx = 0; g.flash('#fff', 12); b.mp = Math.max(0, b.mp - [98, 150, 300][kind]); yield* b.hit(g.bug ? 3 : 5200, { size: XL }); yield* b.say(g.bug ? 'ゴーレムに 3の ダメージ！' : '大ダメージを あたえた！', 50); if (g.bug && cast === 2) yield* b.say('（たたかう のほうが いいかも）', 40); }
      else if (g.bug) { g.sfx('slash'); yield* b.hit(9999, { size: XXL, c: '#ffe35a', shake: 5 }); } else { yield* b.hit(180); yield* b.say('180の ダメージ！'); }
    }
    b.gone = true; g.bgm('win'); g.bug ? g.aruaru() : g.clear(); yield* b.say(g.bug ? 'ふつうに なぐったら\nたおせました。' : 'いわゴーレムを たおした！', 200);
  };
});

scene('infinite-combo', { d3: true, goal: '反撃して 勝て！', a: 'パンチ', b: 'ガード', demo: 'w20 A*60/14', shot: 20 }, g => {
  const r = KL.r3(); let me = 1, foe = 1, hits = 0, t = 0, stun = 0, x = -.9, punch = 0, msg = 0, ko = 0, fk = 0; g.bgm('battle');
  g.update = () => {
    if (g.t < 86 || ko) { if (ko) ko++; return; } t++; if (msg) msg--; if (punch) punch--; if (stun) stun--;
    const inCombo = g.bug || hits < 3;
    if (inCombo) { fk = t % 20; if (fk === 8) { hits++; me = Math.max(0, me - (g.bug ? .021 : .05)); stun = 18; x = Math.max(-1.9, x - .06); g.sfx('hit'); if (hits === 22) g.aruaru(); if (me <= 0) { ko = 1; g.bgm('lose'); } } } else if (hits === 3 && t < 90) { x = Math.max(-2.2, x - .05); fk = 0; }
    if (g.in.a || g.in.b) { if (g.bug || t < 90) { msg = 16; } else if (!punch) { punch = 16; x = Math.min(x + .5, -.2); foe -= .22; g.sfx('hit'); g.shake(6, 2); if (foe <= 0) { foe = 0; ko = 1; g.bgm('win'); g.clear(); } } }
  };
  g.draw = () => {
    r.begin({ eye: [-.3, 1.5, -4.6], at: [-.3, 1, 0], sky: ['#2a1a4a', '#e8785a'], fog: [14, 40, '#e8785a'] }); r.ground(-20, -4, 20, 14, KL.tileTex('_')); for (let i = -4; i < 5; i++) r.box(i * 3, 0, 8, .8, 4, .8, '#a83a3a'); r.box(0, 4, 8, 30, .6, 1, '#7a2a2a'); r.box(-2.7, 0, 1, .3, 1.8, 5, '#6a4a3a');
    const fx = x + 1.15 + (punch > 8 ? .2 : 0); KL.man(r, 'red', x, 0, 0, Math.PI / 2, ko && me <= 0 ? 'down' : stun > 3 ? 'hurt' : punch ? 'attack' : 'guard', punch ? 16 - punch : t, { unarmed: true }); KL.man(r, 'blue', ko && foe <= 0 ? fx + .6 : fx, 0, 0, -Math.PI / 2, ko && foe <= 0 ? 'down' : fk > 4 && fk < 12 ? 'kick' : g.bug || hits < 3 ? { la: [-.9, .2], ra: [-.9, -.2], ll: [-.4], rl: [.4], crouch: .3 } : 'hurt', t, { unarmed: true }); r.end(g);
    g.text('あなた', 12, 8, { outline: '#200' }); g.text('しゃがみキックの人', 308, 8, { align: 'right', outline: '#200' }); g.rect(10, 27, 142, 12, '#fff'); g.rect(11, 28, 140, 10, '#5a1018'); g.rect(11 + 140 * (1 - me), 28, 140 * me, 10, '#ffd23c'); g.rect(168, 27, 142, 12, '#fff'); g.rect(169, 28, 140, 10, '#5a1018'); g.rect(169, 28, 140 * foe, 10, '#ffd23c');
    if (hits > 1 && (g.bug || t < 90)) { g.text(hits, 296, 60, { size: XXL, align: 'right', color: '#ffe35a', outline: '#a01020' }); g.text('HITS', 298, 110, { align: 'right', outline: '#a01020' }); } if (stun > 10) KL.boom(g, 108 + (x + 1) * 40, 168, 18, 18 - stun + 4); if (msg) g.text('（うごけない！）', 100, 70, { align: 'center', outline: '#203060', color: '#c8d8ff' }); if (ko > 10) g.text(me <= 0 ? 'K.O.' : 'YOU WIN!', 160, 100, { size: XXL, align: 'center', outline: '#a01020' }); if (ko > 40 && me <= 0) g.text('あなたが 出した技：0', 160, 160, { align: 'center', outline: '#000' });
  };
  return function* () { };
});

scene('unfair-rng', { goal: '95％の攻撃を 当てろ！', a: 'うつ', demo: 'A*20/70', shot: '330' }, g => {
  let phase = 'aim', shots = 0, miss = 0, hp = 100, ehp = 2, k = 0, text = '', pop = null; g.bgm('battle'); const log = [];
  g.draw = () => {
    KL.backdrop(g, 'day'); g.rect(0, 180, W, 60, '#5cb84a'); const rec = phase === 'fire' && k < 10 ? 4 : 0;
    KL.shadow(g, 104, 182, 44); g.img(chara('hero', 'r'), 104 - rec, 184, { anchor: 'foot', scale: 3 }); g.rect(120 - rec, 142, 34, 8, '#5a3a20'); g.rect(150 - rec, 130, 5, 32, '#c89858'); g.rect(128 - rec, 144, 30, 3, '#e0e8f0');
    if (ehp > 0) { KL.shadow(g, 204, 182, 80); g.img(KL.slime('#e8503a'), 204, 184, { anchor: 'foot', scale: 3 }); } if (phase === 'fire') { const hit = !g.bug; const ax = 156 + k * 7, ay = hit ? 146 : 146 - Math.max(0, k - 1) ** 2 * .55; if (!hit || k < 6) { g.rect(ax, ay, 18, 3, '#7a3b12'); g.rect(ax + 16, ay - 1, 5, 5, '#e8f0ff'); } }
    if (phase === 'aim') { g.win(150, 44, 150, 50, 'steel'); g.text('命中率', 160, 60); g.text('95％', 290, 52, { size: XL, align: 'right', color: '#5af08a' }); g.rect(204, 94, 2, 24, '#8fb3c0'); } if (phase === 'enemy') { g.win(150, 44, 150, 50, 'steel'); g.text('敵の命中率', 160, 50, { size: SM }); g.text('3％', 290, 52, { size: XL, align: 'right', color: '#ff6a5a' }); }
    if (pop) g.text(pop[0], pop[1], pop[2], { size: pop[4] || XL, align: 'center', color: pop[3], outline: '#201020' }); log.forEach((o, i) => { g.rect(14 + i * 24, 12, 20, 20, o ? '#2a9a5a' : '#c82a3a'); g.text(o ? '○' : '×', 24 + i * 24, 14, { align: 'center' }); }); g.text('HP', 12, 214, { outline: '#000' }); g.gauge(34, 218, 90, 8, hp / 100, '#4ae06a'); if (text) g.text(text, 310, 214, { align: 'right', outline: '#000', color: '#ffe35a' });
  };
  return function* () {
    while (true) {
      phase = 'aim'; yield () => g.in.a; phase = 'fire'; shots++; g.sfx('shot'); for (k = 0; k < 24; k++) { if (!g.bug && k === 6) { ehp--; pop = ['ヒット！', 204, 90, '#ffe35a']; g.sfx('hit'); g.shake(8, 3); } yield; }
      if (!g.bug) { log.push(1); yield 20; pop = null; if (ehp <= 0) { g.bgm('win'); g.clear(); text = '95％は だいたい当たる'; phase = ''; return; } continue; }
      log.push(0); miss++; g.sfx('miss'); pop = ['ＭＩＳＳ', 204, 90, '#c8d8f0']; text = miss > 1 ? '確率 ' + (.05 ** miss * 100).toFixed(miss * 2 - 1) + '％' : ''; yield 24; pop = null; if (miss === 4) g.aruaru();
      phase = 'enemy'; yield 34; hp = Math.max(4, hp - 24); g.sfx('hit'); g.shake(14, 5); g.flash('#ff2a2a', 8); pop = ['会心の一撃！', 110, 90, '#ff5a4a', LG]; yield 30; pop = null; if (log.length > 11) log.length = 0;
    }
  };
});

scene('hp-sponge', { goal: '巨大スライムを 倒せ！', a: '斬る', demo: 'w20 A*60/14', shot: 10 }, g => {
  let layer = g.bug ? 99 : 1, bar = 1, n = 0, cut = 0, t = 0, dead = 0; const col = ['#ff4a4a', '#ff9a2a', '#ffe35a', '#5ae06a', '#4ac8f0', '#6a7aff', '#d06aff'], pops = []; g.bgm('battle');
  const paper = () => { g.rect(176, 122, 64, 40, '#f0ece0'); g.rect(207, 122, 1, 40, '#b0a890'); for (let i = 0; i < 6; i++) { g.rect(181, 128 + i * 5, 22, 1, '#908870'); g.rect(212, 128 + i * 5, 22, 1, '#908870'); } g.text('新聞', 185, 109, { size: SM, outline: '#000' }); };
  g.update = () => {
    t++; if (cut) cut--; if (dead) dead++; if (g.in.a && !dead && g.t > 82) { n++; cut = 10; g.sfx('slash'); g.sfx('hit'); pops.push([g.int(130, 240), g.int(70, 130), 0]); bar -= g.bug ? .17 : .34; if (bar <= 0) { layer--; if (layer <= 0) { bar = 0; dead = 1; g.bgm('win'); g.clear(); } else { bar = 1; g.sfx('coin'); } } if (n === 26) g.aruaru(); }
  };
  g.draw = () => {
    KL.backdrop(g, 'day'); g.rect(0, 196, W, 44, '#5cb84a'); if (!dead) { KL.shadow(g, 208, 198, 160); g.img(KL.slime('#3a8af0'), 208 + (cut > 5 ? 3 : 0), 200 + Math.sin(t / 24) * 2, { anchor: 'foot', scale: 6.4 }); if (g.bug && n > 9) paper(); } else KL.boom(g, 208, 130, 80, Math.min(33, dead));
    g.img(chara('hero', 'r', cut ? 1 : 0), 66 + (cut > 5 ? 8 : 0), 200, { anchor: 'foot', scale: 2 }); if (cut) g.img(pic('sword'), 100, 160 + (10 - cut) * 3, { anchor: 'mid', rot: .4 + (10 - cut) * .17, scale: 1.3 });
    for (const p of pops) { p[2]++; if (p[2] < 34) g.text(g.bug ? '1' : '340', p[0], p[1] - p[2] * .6, { size: LG, align: 'center', outline: '#203060' }); } g.text('ただの スライム', 12, 8, { outline: '#102040' }); g.rect(10, 27, 250, 14, '#fff'); g.rect(11, 28, 248, 12, layer > 1 ? col[(layer - 2) % 7] : '#3a1a20'); g.rect(11, 28, 248 * Math.max(0, bar), 12, col[(layer - 1 + 7) % 7]); if (g.bug) g.text('×' + layer, 312, 22, { size: LG, align: 'right', color: '#ffe35a', outline: '#a01020' });
    if (g.bug && n) { g.text('斬った回数 ' + n, 12, 206, { outline: '#103010' }); g.text('のこり 約47分', 308, 206, { align: 'right', outline: '#103010', color: '#ffe35a' }); }
  };
  return function* () { };
});

scene('useless-upgrade', { goal: '剣を ＋５に きたえろ！', a: 'きたえる', demo: 'w20 A*6/90 A*4/60', shot: 14 }, g => {
  const atk = g.bug ? [120, 95, 60, 22, 8, 1] : [120, 160, 220, 300, 420, 600]; let lv = 0, spark = 0, gold = 25000, mode = 'forge', k = 0, dead = 0; g.bgm('shop'); const shop = room('%', '_');
  g.draw = () => {
    if (mode === 'test') { KL.backdrop(g, 'day'); g.rect(0, 180, W, 60, '#5cb84a'); g.img(chara('hero', 'r', 1), 80, 196, { anchor: 'foot', scale: 2 }); const a = -.7 + Math.min(1, k / 20) * 2.2; g.c.globalAlpha = .4; g.rect(80, 30, 150, 150, '#fff6b000'); g.c.globalAlpha = 1; g.img(pic('sword'), 104 + Math.sin(a) * 70, 160 - Math.cos(a) * 70, { anchor: 'mid', rot: a, scale: 3.4 }); if (!dead) g.img(KL.slime(), 226, 196, { anchor: 'foot', scale: 2 }); else KL.boom(g, 226, 170, 60, Math.min(33, dead++)); if (k > 20) g.text(g.bug ? '1' : '600', 226, 96, { size: g.bug ? MD : XXL, align: 'center', color: g.bug ? '#fff' : '#ffe35a', outline: '#a01020' }); if (k > 50 && g.bug) g.text('チョン', 262, 130, { outline: '#203060' }); return; }
    KL.paint(g, shop); g.rect(120, 128, 80, 14, '#4a5468'); g.rect(132, 142, 56, 16, '#323a4a'); g.img(chara('smith', 'd', spark ? 1 : 0), 232, 140, { anchor: 'foot', scale: 2 }); g.img(chara('hero', 'u'), 88, 150, { anchor: 'foot', scale: 2 });
    const s = 1.2 + lv * .42; g.c.globalAlpha = .16 + Math.sin(g.t / 8) * .06; for (let i = 0; i < lv; i++) g.rect(160 - 30 - i * 14, 118 - 14 - i * 8, 60 + i * 28, 28 + i * 16, '#ffe35a'); g.c.globalAlpha = 1; g.img(pic('sword'), 160, 122, { anchor: 'mid', rot: 1.57, scale: s }); if (spark) { spark--; KL.boom(g, 160, 120, 40, 30 - spark); }
    if (lv > 2) for (let i = 0; i < 6; i++) if ((g.t / 6 + i * 3 | 0) % 7 === 0) g.text('★', 100 + i * 24, 84 + i % 3 * 24, { size: SM, color: '#fff' }); g.win(8, 176, 304, 58); g.text('伝説の剣 ＋' + lv, 20, 184, { color: '#ffe35a' }); g.text('こうげき力', 20, 208); g.text(atk[lv], 124, 200, { size: XL, color: lv && g.bug ? '#ff6a5a' : '#fff' }); if (lv) g.text(g.bug ? '▼ さがった' : '▲ あがった', 200, 208, { color: g.bug ? '#ff6a5a' : '#5af08a' }); g.text('所持金 ' + comma(gold) + 'Ｇ', 306, 184, { align: 'right', size: SM });
  };
  return function* () {
    while (lv < 5) { yield () => g.in.a; for (let i = 0; i < 3; i++) { g.sfx('bell'); spark = 16; yield 16; } spark = 26; lv++; gold -= 5000; g.flash('#fff6b0', 10); g.bgm('item'); yield 26; }
    g.bgm('battle'); yield* g.say('「かんぺきな しあがりだ！\n　さあ、試し斬りだ！」', '鍛冶屋', { y: 20 }); yield* g.cut(() => { mode = 'test'; k = 0; }); g.sfx('slash'); while (k < 24) { k++; yield; } g.sfx(g.bug ? 'blip' : 'boom'); if (g.bug) { g.bgm(null); } else { dead = 1; g.shake(20, 5); } while (k < 60) { k++; yield; } g.bug ? g.aruaru() : g.clear(); if (g.bug) { yield 50; yield* g.say('25,000Ｇ かけて\nひのきの棒より 弱くなった。', null, { y: 8 }); }
  };
});

scene('economy-loop', { goal: '薬草で もうけろ！', a: '買って売る', demo: 'A*90/9', shot: 160 }, g => {
  let money = 10, n = 0, flow = 0, end = 0; const coins = []; g.bgm('shop'); const shop = put(room('#', 'w'), 5, 5, 'XXXXXXXXXX');
  g.update = () => {
    if (flow) flow--; if (g.in.a && g.t > 82 && !end && (g.bug || money >= 10)) { n++; flow = 8; g.sfx('coin'); const lots = Math.floor(money / 10); money = money % 10 + lots * (g.bug ? 15 : 5); if (!g.bug && money < 10) g.clear(); if (money > 1e6) g.aruaru(); for (let i = 0; i < Math.min(9, n); i++) coins.push([g.int(20, 300), -g.int(0, 60), 0]); }
    for (const c of coins) if (!c[3]) { c[2] += .3; c[1] += c[2]; const col = Math.floor(c[0] / 10), top = 236 - (g.piles[col] || 0); if (c[1] > top) { c[1] = top; c[3] = 1; g.piles[col] = Math.min(150, (g.piles[col] || 0) + 2.6); } } if (coins.length > 700) coins.splice(0, coins.length - 700);
  };
  g.piles = {}; g.draw = () => {
    KL.paint(g, shop); g.img(chara('merchant', 'd', money > 1e5 ? (g.t >> 2) % 2 : 0), 160, 80, { anchor: 'foot', scale: 2 }); if (money > 1e4) g.text(money > 1e6 ? '……（青ざめ）' : '……？', 200, 38, { outline: '#000' }); g.img(chara('hero', 'u'), 160, 150, { anchor: 'foot', scale: 2 }); if (flow) { g.img(pic('herb'), 160 + (flow % 2 ? 26 : -26), 96, { anchor: 'mid', scale: 1.5 }); }
    for (const c of coins) g.img(pic('coin'), c[0], c[1], { anchor: 'mid' }); g.win(8, 6, 116, 46, 'paper'); g.text('買値 10Ｇ', 18, 12, { color: '#2a1a10' }); g.text('売値 ' + (g.bug ? 15 : 5) + 'Ｇ', 18, 31, { color: g.bug ? '#c01020' : '#2a1a10' }); const s = comma(money) + 'Ｇ'; g.text(s, 160, 172, { size: s.length > 14 ? LG : XL, align: 'center', color: '#ffe35a', outline: '#5a2a00' }); g.text('取引 ' + n + '回', 160, 206, { align: 'center', outline: '#000' });
  };
  return function* () {
    yield () => money > 1e8 || g.done === 'clear'; if (g.done === 'clear') { yield 20; yield* g.say('損をした。\n……ふつうは もうからない。', null); return; } end = 1; yield 20; g.note('「魔王城を 買い取らせてください」', '魔王', { y: 80 }); yield* g.ask(['1億Ｇで 買う'], { y: 150 }); g.box = null; g.bgm('fanfare'); g.over = () => { g.win(30, 90, 260, 60, 'black'); g.text('世界は 平和に なった', 160, 100, { align: 'center' }); g.text('（買収）', 160, 124, { align: 'center', color: '#ffe35a' }); };
  };
});

scene('grind-wall', { goal: '橋を わたれ！', a: 'たたく', demo: 'A*60/26', ok: 'A*14/30 u46 A*6/50', shot: 20 }, g => {
  const toll = g.bug ? 50000 : 6, rows = ['...T.....==....T....', '..T......==......T..', '~~~~~~~~~bb~~~~~~~~~', '~~~~~~~~~bb~~~~~~~~~', '.........==.........', '.,.......==.....,...', '.........==.........', ...Array(8).fill('....................')].map((r, i) => i > 6 ? (i % 3 ? '..,........==..,....' : '....................').replace('==', '..') : r);
  const t = KL.town(g, rows, { x: 160, y: 140 }); let gold = 0, kills = 0, cut = 0, open = false, asked = false; g.bgm('field'); const pops = [], sl = [];
  const guard = { x: 160, y: 82, who: 'guard', reach: 34, turns: false, *talk() { if (gold >= toll) { g.sfx('coin'); gold -= toll; yield* g.say('たしかに 受けとった。通れ！', '橋の番人'); guard.x = 190; open = true; g.bgm('win'); g.clear(); } else { asked = true; yield* g.say('通行料は ' + comma(toll) + 'Ｇだ。', '橋の番人'); yield* g.say('スライムは 1匹 2Ｇだぞ。\nがんばれよ。', '橋の番人'); if (kills > 3) g.aruaru(); } } };
  t.npcs.push(guard); const spawn = () => sl.push({ x: g.int(30, 290), y: g.int(150, 225), hp: 1, c: g.pick(['#3a8af0', '#4ab84a']) }); for (let i = 0; i < 6; i++) spawn();
  g.update = () => {
    t.step(); if (cut) cut--; for (const s of sl) { const dx = t.x - s.x, dy = t.y - s.y, d = Math.hypot(dx, dy) || 1; if (d > 24) { s.x += dx / d * .45; s.y = Math.max(120, s.y + dy / d * .45); } }
    if (g.in.a && !g.box && !cut && t.free && t.target() !== guard) { cut = 14; g.sfx('slash'); const i = sl.findIndex(s => Math.hypot(s.x - t.x, s.y - t.y) < 40); if (i >= 0) { pops.push([sl[i].x, sl[i].y, 0]); sl.splice(i, 1); g.sfx('coin'); gold += 2; kills++; spawn(); if (kills === 12) g.aruaru(); } }
  };
  t.above = () => {
    for (const s of sl) g.img(KL.slime(s.c), s.x, s.y + Math.abs(Math.sin(g.t / 12 + s.x)) * -4, { anchor: 'foot' }); if (cut) g.img(pic('sword'), t.x + Math.sin(cut) * 18, t.y - 12 - Math.cos(cut) * 18, { anchor: 'mid', rot: cut }); for (const p of pops) if (++p[2] < 40) g.text('+2Ｇ', p[0], p[1] - 24 - p[2] / 2, { align: 'center', color: '#ffe35a', outline: '#5a2a00' });
    if (open) return; g.win(6, 6, 308, 44, 'black'); g.text('通行料', 14, 11); g.text(comma(Math.min(gold, toll)) + ' / ' + comma(toll) + 'Ｇ', 308, 11, { align: 'right', color: '#ffe35a' }); g.gauge(14, 32, 130, 6, gold / toll, '#5af08a', '#333'); g.text('のこり ' + comma(Math.max(0, toll - gold) / 2) + '匹' + (g.bug ? '（約41時間）' : ''), 310, 31, { size: SM, align: 'right', color: '#ffb0a0' });
  };
  g.draw = t.draw; return () => KL.talkLoop(g, t);
});

scene('instant-death', { goal: '冒険を はじめろ！', a: 'けってい', demo: 'A*3/40 w200 d4 A*3/40 w200 d4 w4 d4 A*6/60', ok: 'w30 d4 w4 A*20/50', shot: 55 }, g => {
  const rows = put(room('T', '.'), 1, 8, '==================', '=================='); put(rows, 8, 2, 'RRRR', 'RRRR', 'WODW'); for (let y = 5; y < 8; y++) put(rows, 10, y, '=');
  const t = KL.town(g, rows, { x: 168, y: 134, dir: 'd', free: false, quiet: true }); let deaths = 0, boom = 0; g.bgm('field'); const tombs = [], start = [168, 134];
  t.sprites.push({ x: 60, y: 146, pic: KL.memo('banana', () => KL.mk(14, 10, p => { p.poly([[1, 8], [6, 1], [8, 1], [13, 8], [9, 6], [7, 9], [5, 6]], '#ffe35a'); }, { outline: true })), solid: false, flat: true });
  t.below = () => { g.rect(252, 124, 34, 42, '#100818'); g.rect(254, 126, 30, 40, '#000'); if (!g.bug) { g.rect(222, 104, 4, 20, '#7a4a20'); g.win(196, 82, 56, 24, 'paper'); g.text('危険！', 224, 87, { size: SM, align: 'center', color: '#c01020' }); g.win(72, 82, 70, 24, 'paper'); g.text('← 町へ', 107, 87, { size: SM, align: 'center', color: '#2a1a10' }); } };
  t.above = () => { for (const [x, y] of tombs) g.img(pic('tomb'), x, y, { anchor: 'foot' }); if (boom) { boom--; KL.boom(g, t.x, t.y - 14, 34, 30 - boom); } g.text('これまでの 死亡 ' + deaths + '回', 312, 6, { align: 'right', outline: '#000', color: deaths ? '#ff9a8a' : '#fff' }); };
  g.draw = t.draw; const go = function* (x, y, dir) { t.dir = dir; t.walking = true; while (Math.hypot(t.x - x, t.y - y) > 2) { t.x += Math.sign(x - t.x) * Math.min(1.8, Math.abs(x - t.x)); t.y += Math.sign(y - t.y) * Math.min(1.8, Math.abs(y - t.y)); yield; } t.walking = false; };
  return function* () {
    while (true) {
      g.note('家を 出た。どうする？'); const i = yield* g.ask(['右の道へ 行く', '左の道へ 行く', 'よく 考える']); g.box = null; yield* go(168, 150, 'd');
      if (i === 0) { yield* go(262, 150, 'r'); t.hide = true; g.sfx('fall'); yield 30; } else if (i === 1) { yield* go(62, 150, 'l'); if (g.bug) { g.sfx('miss'); t.who = 'hero'; g.shake(8, 3); } else { t.hide = false; yield* go(24, 150, 'l'); g.bgm('win'); g.clear(); yield* g.say('看板どおり 町に ついた！'); return; } } else { yield 40; boom = 30; g.sfx('boom'); g.shake(20, 5); yield 20; }
      if (!g.bug && i === 2) { yield* g.say('看板を 読めば いいのでは？'); t.x = start[0]; t.y = start[1]; continue; }
      t.hide = true; tombs.push([i === 0 ? 240 : t.x, 160 + tombs.length % 3 * 14]); deaths++; g.bgm('lose'); if (deaths === 2) g.aruaru(); yield* g.say(['右の道は 落とし穴だった。\nあなたは 死んだ。', 'バナナの皮で すべった。\nあなたは 死んだ。', '考えすぎて 頭が ばくはつした。\nあなたは 死んだ。'][i]); yield* g.cut(() => { t.hide = false; [t.x, t.y] = start; t.dir = 'd'; g.bgm('field'); });
    }
  };
});

scene('reward-trap', { goal: 'クエストで かせげ！', a: 'たたかう', demo: 'w30 A*30/40', shot: 30 }, g => {
  const b = KL.battle(g, { bg: 'hell', name: 'ドラゴン', pic: pic('dragon'), hp: 3000, max: 3000, showHp: true, php: 210, pmax: 210, level: 30, ey: 172, scale: 1.15 }); let mode = 'fight', shown = 0; g.bgm('boss');
  const list = g.bug ? [['報酬', 50], ['薬草 ×32', -640], ['剣の 修理', -900], ['よろいの 修理', -1200], ['馬車代', -180], ['宿代', -120], ['参加費', -300]] : [['報酬', 5000], ['薬草 ×32', -640], ['剣の 修理', -900], ['宿代', -120]], sum = list.reduce((a, x) => a + x[1], 0);
  g.draw = () => {
    if (mode === 'fight') return b.draw(); g.rect(0, 0, W, H, '#5a3a24'); for (let i = 0; i < 6; i++) g.rect(0, i * 40, W, 1, '#4a2e1c'); const h = 52 + Math.min(shown, list.length) * 20 + (shown > list.length ? 44 : 0); g.rect(64, 10, 192, h, '#fbfaf4'); for (let x = 64; x < 256; x += 8) g.rect(x, 10 + h, 4, 3, '#fbfaf4'); g.text('クエスト精算書', 160, 18, { align: 'center', color: '#222' }); g.rect(74, 38, 172, 1, '#999');
    list.slice(0, shown).forEach(([n, v], i) => { g.text(n, 76, 44 + i * 20, { color: '#222' }); g.text((v > 0 ? '+' : '') + comma(v), 244, 44 + i * 20, { align: 'right', color: v < 0 ? '#c01020' : '#1a6a3a' }); }); if (shown > list.length) { const y = 48 + list.length * 20; g.rect(74, y, 172, 1, '#222'); g.text('合計', 76, y + 9, { color: '#222' }); g.text(comma(sum) + 'Ｇ', 246, y + 4, { size: LG, align: 'right', color: sum < 0 ? '#c01020' : '#1a6a3a' }); } if (shown > list.length + 1) { g.c.save(); g.c.translate(56, 176); g.c.rotate(-.2); g.rect(-34, -18, 68, 36, '#c01020'); g.rect(-31, -15, 62, 30, '#fbfaf4'); g.text(sum < 0 ? '赤字' : '黒字', 0, -11, { size: LG, align: 'center', color: '#c01020' }); g.c.restore(); g.img(chara('hero', 'd'), 288, 228, { anchor: 'foot', scale: 2 }); }
  };
  return function* () {
    yield* b.say('依頼：ドラゴンを たおせ！', 50); for (let i = 0; i < 3; i++) { b.log = ''; yield () => g.in.a; yield* b.hit(1000, { shake: 3 }); if (i < 2) { yield* b.hurt(190); yield* b.say('あわてて 薬草を 16個 食べた！', 40); b.php = 210; g.sfx('heal'); } } b.gone = true; g.bgm('fanfare'); yield* b.say('死闘の すえ\nドラゴンを たおした！', 80);
    yield* g.cut(() => { mode = 'bill'; }); g.bgm('shop'); while (shown < list.length) { shown++; g.sfx('beep'); yield 26; } yield 20; shown++; g.sfx(sum < 0 ? 'bad' : 'coin'); yield 26; shown++; g.sfx('hit'); g.shake(8, 3); g.bug ? g.aruaru() : g.clear(); g.bgm(g.bug ? 'sad' : 'win');
  };
});
})();
