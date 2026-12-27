/* Genre kits: the ordinary, working parts of each fictional game. */
(() => {
'use strict';
const KL = window.KL, { W, H, SM, MD, LG } = KL;

/* Map builders: a bordered 20x15 room, and in-place patches. */
KL.room = (wall, floor, w = 20, h = 15) => Array.from({ length: h }, (_, j) => j && j < h - 1 ? wall + floor.repeat(w - 2) + wall : wall.repeat(w));
KL.put = (rows, x, y, ...patch) => { patch.forEach((s, j) => { rows[y + j] = rows[y + j].slice(0, x) + s + rows[y + j].slice(x + s.length); }); return rows; };

/* ---- top-down town / dungeon (20x15 tiles) ---- */
KL.town = (g, rows, o = {}) => {
  const t = {
    rows: rows.map(r => r), under: '.', npcs: [], sprites: [], speed: 1.35, free: true, who: 'hero', x: 160, y: 200, dir: 'u', walking: false, frame: 0, ...o,
    solid(x, y) {
      const ch = t.rows[Math.floor(y / 16)]?.[Math.floor(x / 16)];
      if (ch === undefined || KL.solid.has(ch)) return true;
      return [...t.npcs, ...t.sprites].some(n => !n.off && n.solid !== false && Math.abs(n.x - x) < (n.r || 9) && Math.abs(n.y - 4 - y) < (n.ry || 8));
    },
    fits(x, y) { return !t.solid(x - 5, y - 6) && !t.solid(x + 5, y - 6) && !t.solid(x - 5, y - 1) && !t.solid(x + 5, y - 1); },
    step() {
      t.walking = false; if (!t.free || g.box || g.menu) return;
      const { x, y } = g.in, l = Math.max(1, Math.hypot(x, y)); if (Math.hypot(x, y) < .15) return;
      t.dir = Math.abs(x) > Math.abs(y) ? (x > 0 ? 'r' : 'l') : (y > 0 ? 'd' : 'u'); t.walking = true;
      const dx = x / l * t.speed, dy = y / l * t.speed;
      if (t.fits(t.x + dx, t.y)) t.x += dx; if (t.fits(t.x, t.y + dy)) t.y += dy;
    },
    near(n, d = 24) { return Math.hypot(n.x - t.x, n.y - t.y) < d; },
    target(d = 26) { return [...t.npcs, ...t.sprites].filter(n => !n.off && t.near(n, n.reach || d)).sort((a, b) => Math.hypot(a.x - t.x, a.y - t.y) - Math.hypot(b.x - t.x, b.y - t.y))[0]; },
    face(n) { const dx = t.x - n.x, dy = t.y - n.y; n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u'); },
    draw() {
      KL.paint(g, t.rows, 0, 0, t.under); t.below?.();
      const list = [...t.npcs, ...t.sprites, { ...t, me: true }].filter(n => !n.off).sort((a, b) => a.y - b.y);
      for (const n of list) {
        if (n.pic) { if (!n.flat) KL.shadow(g, n.x, n.y, n.pic.width * .7); g.img(n.pic, n.x, n.y + (n.dy || 0), { anchor: 'foot', flip: n.flip, scale: n.scale }); }
        else if (n.who) { if (n.me && t.hide) continue; KL.shadow(g, n.x, n.y, 12); const step = n.walking && Math.floor(g.t / 8) % 2 || (!n.walking && n.idle !== false && Math.floor(g.t / 32) % 2 && !n.me); g.img(KL.chara(n.who, n.dir || 'd', step ? 1 : 0), n.x, n.y + 1 + (n.dy || 0), { anchor: 'foot', scale: n.scale }); }
        if (n.mark) g.text(n.mark, n.x, n.y - 42 + Math.sin(g.t / 9) * 2, { size: LG, align: 'center', color: n.markColor || '#ffe35a', outline: '#3a1a00' });
      }
      const near = t.free && !g.box && !g.menu && !t.quiet && t.target(); if (near && (near.talk || near.use)) g.text('▼', near.x, near.y - (near.pic ? near.pic.height + 12 : 38) + (g.t % 30 < 15 ? 0 : 1), { size: SM, align: 'center', color: '#fff', outline: '#000' });
      t.above?.();
    },
  };
  return t;
};
/* Bird's-eye wandering: talk to whoever stands in front of you. */
KL.talkLoop = function* (g, t) { while (true) { const n = g.in.a && t.free && !g.box && !g.menu && t.target(); if (n && (n.talk || n.use)) { t.free = false; if (n.who && n.turns !== false) t.face(n); yield* (n.talk || n.use)(n); t.free = true; yield; } yield; } };

/* ---- side-scrolling action ---- */
KL.side = (g, rows, o = {}) => {
  const p = {
    rows, x: 40, y: 0, vx: 0, vy: 0, dir: 1, ground: false, walk: 1.5, jump: 4.5, grav: .24, accel: .3, fric: .4, cam: 0, bg: 'day', who: 'hero', free: true, w: 5, h: 20, dead: false, lifts: [], scroll: true, extra: '', ...o,
    at(x, y) { return p.rows[Math.floor(y / 16)]?.[Math.floor(x / 16)] ?? ' '; },
    hard(x, y) { const ch = p.at(x, y); return KL.solid.has(ch) || p.extra.includes(ch); },
    wall(x, y) { return p.hard(x - p.w, y - 1) || p.hard(x + p.w, y - 1) || p.hard(x - p.w, y - p.h) || p.hard(x + p.w, y - p.h) || p.hard(x - p.w, y - 11) || p.hard(x + p.w, y - 11); },
    step(ix = g.in.x, jump = g.in.a) {
      if (p.dead) { p.vy += p.grav; p.y += p.vy; return; }
      if (!p.free) { ix = 0; jump = false; }
      if (Math.abs(ix) > .15) { p.vx += Math.sign(ix) * p.accel; p.vx = KL.clamp(p.vx, -p.walk, p.walk); p.dir = Math.sign(ix); }
      else p.vx = Math.abs(p.vx) < p.fric ? 0 : p.vx - Math.sign(p.vx) * p.fric;
      if (jump && p.ground) { p.vy = -p.jump; p.ground = false; p.lift = null; g.sfx('jump'); }
      if (!p.wall(p.x + p.vx, p.y)) p.x += p.vx; else p.vx = 0;
      p.vy = Math.min(6, p.vy + p.grav); p.ground = false; const was = p.y; p.lift = null;
      const ny = p.y + p.vy, edge = p.vy > 0 ? ny : ny - p.h;
      if (p.hard(p.x - p.w + 1, edge) || p.hard(p.x + p.w - 1, edge)) { if (p.vy > 0) { p.y = Math.floor(ny / 16) * 16; p.ground = true; } p.vy = 0; }
      else p.y += p.vy;
      if (p.vy >= 0) for (const l of p.lifts) if (p.x > l.x - l.w / 2 - 3 && p.x < l.x + l.w / 2 + 3 && was <= l.y + 3 && p.y >= l.y - 1) { p.y = l.y; p.vy = 0; p.ground = true; p.lift = l; }
      if (p.scroll) p.cam = KL.clamp(p.x - 130, 0, Math.max(0, p.rows[0].length * 16 - W));
    },
    draw() {
      KL.backdrop(g, p.bg, p.cam * .3); p.below?.(); KL.paint(g, p.rows, -Math.round(p.cam), 0, ' ');
      for (const l of p.lifts) { g.rect(l.x - l.w / 2 - p.cam, l.y, l.w, 7, '#20283a'); g.rect(l.x - l.w / 2 + 1 - p.cam, l.y + 1, l.w - 2, 3, '#ffb030'); }
      p.mid?.(); if (!p.hide) p.me(); p.above?.();
    },
    me(x = p.x, y = p.y) { const f = p.ground ? Math.abs(p.vx) > .2 && Math.floor(g.t / 6) % 2 : 1; g.img(KL.chara(p.who, p.dir < 0 ? 'l' : 'r', f ? 1 : 0), x - p.cam, y + 1, { anchor: 'foot', vflip: p.dead }); },
  };
  return p;
};

/* ---- first-person RPG battle ---- */
KL.battle = (g, o = {}) => {
  const b = {
    bg: 'day', name: 'スライム', pic: KL.slime(), hp: 20, max: 20, hero: 'ゆうしゃ', php: 48, pmax: 48, mp: 20, level: 1, commands: ['たたかう', 'まほう', 'どうぐ', 'にげる'], log: '', ex: 160, ey: 150, blink: -99, pop: [], scale: 1, showHp: false, ...o,
    draw() {
      KL.backdrop(g, b.bg); g.rect(0, 176, W, 64, '#0b0f2e');
      if (!b.gone) { KL.shadow(g, b.ex, b.ey, b.pic.width * b.scale * .8); const k = g.t - b.blink; if (!(k < 24 && k % 6 < 3)) g.img(b.pic, b.ex + (b.lunge || 0), b.ey + Math.sin(g.t / 20) * 1.5, { anchor: 'foot', scale: b.scale }); }
      b.fx?.();
      if (b.showHp) { g.text(b.name, 160, 6, { size: MD, align: 'center', outline: '#000' }); g.gauge(70, 26, 180, 7, b.hp / b.max, '#ff4a4a'); }
      g.win(6, 182, 104, 52); g.text(b.hero, 14, 188, { color: '#ffe35a' }); g.text('HP ' + Math.max(0, b.php), 14, 204, { color: b.php < b.pmax * .3 ? '#ff6a5a' : '#fff' }); g.text('MP ' + b.mp, 14, 218, { size: SM, color: '#9ac0ff' }); g.text('Lv' + b.level, 98, 219, { size: SM, align: 'right' });
      g.win(114, 182, 200, 52); if (!b.hideLog) KL.wrap(b.log, MD, 182).slice(-2).forEach((l, i) => g.text(l, 124, 189 + i * 19));
      b.pop = b.pop.filter(p => g.t - p.t < 60); for (const p of b.pop) g.text(p.s, p.x, p.y - Math.min(16, (g.t - p.t) * 1.6), { size: p.size || LG, align: 'center', color: p.c || '#fff', outline: '#000' });
      b.above?.();
    },
    *say(text, n = 46) { b.log = text; b.hideLog = false; for (let k = 0; k < n; k++) { yield; if (g.in.a && k > 8) break; } },
    *command(list = b.commands, opt = {}) { b.log = ''; const i = yield* g.ask(list, { x: 114, y: 182 - Math.max(0, list.length * 20 + 12 - 52), w: 200, ...opt }); return i; },
    *hit(dmg, opt = {}) { g.sfx('slash'); yield 6; g.sfx('hit'); b.blink = g.t; b.hp = Math.max(0, b.hp - dmg); b.pop.push({ s: opt.text ?? dmg, x: b.ex, y: b.ey - b.pic.height * b.scale * .6, t: g.t, size: opt.size, c: opt.c }); if (opt.shake) g.shake(16, opt.shake); yield 26; },
    *hurt(dmg, opt = {}) { b.lunge = 0; for (let k = 0; k < 8; k++) { b.lunge = Math.sin(k / 8 * Math.PI) * 14; yield; } b.lunge = 0; g.sfx('hit'); g.shake(16, opt.shake || 3); g.flash('#ff2a2a', 6); b.php = Math.max(0, b.php - dmg); b.pop.push({ s: opt.text ?? dmg, x: 58, y: 180, t: g.t, c: '#ff8a7a', size: opt.size }); yield 26; },
  };
  return b;
};

/* ---- shared cards ---- */
KL.gameover = function* (g, sub = '') { g.bgm('lose'); yield* g.fade(1, 30); g.over = () => { g.text('GAME OVER', 160, 92, { size: KL.XL, align: 'center', color: '#e8303a' }); if (sub) g.text(sub, 160, 140, { align: 'center' }); }; };
KL.titleCard = (g, name, items, i, extra) => { KL.backdrop(g, 'dusk'); g.text(name, 160, 44, { size: KL.wrap(name, KL.XL, 310).length > 1 ? LG : KL.XL, align: 'center', color: '#fff', outline: '#5a1020' }); items.forEach((s, k) => { g.text((k === i ? '▶ ' : '　') + s, 104, 140 + k * 22, { outline: '#3a1020' }); }); if (extra) g.text(extra, 160, 214, { size: SM, align: 'center', outline: '#3a1020' }); };
/* NOW LOADING screen used by several cases. */
KL.loading = (g, pct, tip, label = 'NOW LOADING') => {
  g.rect(0, 0, W, H, '#000'); const n = Math.floor(g.t / 20) % 4;
  g.img(KL.chara('hero', 'r', Math.floor(g.t / 7) % 2), 250, 188, { anchor: 'foot', scale: 2 });
  g.text(label + '.'.repeat(n), 24, 164, { size: LG }); if (pct !== null) { g.gauge(24, 194, 272, 8, pct / 100, '#ffd23c', '#333'); g.text((Number.isInteger(pct) ? pct : pct.toFixed(2)) + '%', 296, 208, { align: 'right' }); }
  if (tip) g.lines(tip, 24, 60, 272, { color: '#c8d0e8', gap: 20 });
};
KL.mmss = f => { const s = Math.floor(f / 60); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
})();
