/* KUSOGE LAB engine: fixed 60Hz loop, coroutine scripts, input, windows and effects.
   Every scene is an ordinary little game; the "bug" lives in the scene, never in this file. */
(() => {
'use strict';
const W = 320, H = 240, S = 3;
// DotGothic16 is drawn on a 16-dot grid, so these sizes land exactly on canvas pixels.
const SM = 32 / 3, MD = 16, LG = 64 / 3, XL = 32, XXL = 48;
const FONT = 'DotGothic16, "MS Gothic", monospace';
const KL = window.KL = { scenes: {}, W, H, S, SM, MD, LG, XL, XXL };

KL.scene = (slug, opt, setup) => { KL.scenes[slug] = { slug, a: 'A', b: '', ...opt, setup }; };
KL.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
KL.lerp = (a, b, t) => a + (b - a) * t;

const width = (str, size) => [...str].reduce((n, ch) => n + (ch.charCodeAt(0) < 256 || /[ｦ-ﾟ]/.test(ch) ? .5 : 1), 0) * size;
KL.textWidth = width;
function wrap(str, size, max) {
  const out = [];
  for (const line of String(str).split('\n')) {
    let row = '';
    for (const ch of line) {
      if (width(row + ch, size) > max + .1 && !'。、！？」…ー'.includes(ch)) { out.push(row); row = ''; }
      row += ch;
    }
    out.push(row);
  }
  return out;
}
KL.wrap = wrap;

class Game {
  constructor(def, canvas, { bug = true, sound = null, on = {} } = {}) {
    this.def = def; this.bug = bug; this.sound = sound; this.on = on;
    this.c = canvas.getContext('2d');
    this.canvas = canvas;
    this.t = 0;                 // simulation frames
    this.seed = 20 + Object.keys(def.slug).length * 7;
    this.in = { x: 0, y: 0, dx: 0, dy: 0, a: false, b: false, ah: false, bh: false, tap: null };
    this.raw = { x: 0, y: 0, ah: false, bh: false, aq: 0, bq: 0, tap: null };
    this.jobs = []; this.fx = { fade: 0, fadeColor: '#000', flash: 0, flashColor: '#fff', shake: 0, amp: 0 };
    this.box = null; this.menu = null; this.done = null; this.frozen = false; this.every = def.d3 ? 2 : 1; this.skipped = 0;
    this.presses = 0;
    this.c.setTransform(S, 0, 0, S, 0, 0);
    this.c.imageSmoothingEnabled = false;
    this.btn(def.a, def.b);
    this.sound?.stop();
    this.main = def.setup(this);
    this.goal = def.goal; this.splash = 90; this.locked = 80; this.deadT = 0;
    this.run(this.main()).wait = 80;
  }

  /* ---- lifecycle ---- */
  btn(a, b = this.labelB) { this.labelA = a; this.labelB = b; this.on.buttons?.(a, b); }
  run(gen) { const job = { gen, wait: 0, until: null }; this.jobs.push(job); return job; }
  stop(job) { this.jobs = this.jobs.filter(j => j !== job); }
  aruaru() { if (this.bug && !this.done) { this.done = 'aruaru'; this.doneAt = this.t; this.on.done?.('aruaru'); } }
  clear() { if (!this.bug && !this.done) { this.done = 'clear'; this.doneAt = this.t; this.on.done?.('clear'); } }
  rnd(a = 1, b) {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0;
    const v = this.seed / 4294967296;
    return b === undefined ? v * a : a + v * (b - a);
  }
  int(a, b) { return Math.floor(this.rnd(a, b + 1)); }
  pick(list) { return list[this.int(0, list.length - 1)]; }

  step() {
    const i = this.in, r = this.raw;
    if (this.frozen) { if (++this.deadT === this.frozen) this.aruaru(); if (r.aq || r.bq) { this.presses += r.aq + r.bq; r.aq = r.bq = 0; this.on.deadPress?.(this.presses); } return; }
    const live = this.locked <= 0;
    if (!live) this.locked--;
    const px = i.x, py = i.y;
    i.x = live ? r.x : 0; i.y = live ? r.y : 0;
    const d = v => v > .5 ? 1 : v < -.5 ? -1 : 0;
    i.dx = d(i.x) !== d(px) ? d(i.x) : 0; i.dy = d(i.y) !== d(py) ? d(i.y) : 0;
    i.a = live && r.aq > 0; i.b = live && r.bq > 0; i.ah = live && (r.ah || i.a); i.bh = live && (r.bh || i.b);
    i.tap = live ? r.tap : null;
    r.aq = Math.max(0, r.aq - 1); r.bq = Math.max(0, r.bq - 1); r.tap = null;
    this.t++;
    if (this.splash > 0) this.splash--;
    this.stepUi();
    this.update?.();
    for (const job of [...this.jobs]) {
      if (!this.jobs.includes(job)) continue;
      if (job.wait > 0) { job.wait--; continue; }
      if (job.until && !job.until()) continue;
      job.until = null;
      const { value, done } = job.gen.next();
      if (done) this.stop(job);
      else if (typeof value === 'number') job.wait = Math.max(0, value - 1);
      else if (typeof value === 'function') job.until = value;
      if (this.frozen) break;
    }
    if (this.fx.flash > 0) this.fx.flash--;
    if (this.fx.shake > 0) this.fx.shake--;
    if (i.a || i.b) { this.lastPress = this.t; }
  }

  render() {
    if (this.frozen && this.painted) return;
    if (this.every > 1 && ++this.skipped < this.every) return;
    this.skipped = 0;
    const c = this.c;
    c.save();
    c.clearRect(0, 0, W, H);
    if (this.fx.shake > 0 && !KL.calm) c.translate(Math.round(Math.sin(this.t * 2.1) * this.fx.amp), Math.round(Math.cos(this.t * 2.7) * this.fx.amp));
    this.draw?.(c);
    c.restore();
    if (this.fx.fade > 0) { c.globalAlpha = Math.min(1, this.fx.fade); this.rect(0, 0, W, H, this.fx.fadeColor); c.globalAlpha = 1; }
    this.drawUi();
    this.over?.(c);
    if (this.fx.flash > 0) { c.globalAlpha = Math.min(.8, this.fx.flash / 12) * (KL.calm ? .3 : 1); this.rect(0, 0, W, H, this.fx.flashColor); c.globalAlpha = 1; }
    if (this.splash > 0) this.drawSplash();
    this.painted = true;
  }

  drawSplash() {
    const k = this.splash, inn = Math.min(1, (90 - k) / 8), out = Math.min(1, k / 8), h = 58 * Math.min(inn, out);
    this.rect(0, 120 - h / 2, W, h, '#e60012'); this.rect(0, 120 - h / 2, W, 2, '#fff'); this.rect(0, 118 + h / 2, W, 2, '#fff');
    if (inn < 1 || out < 1) return;
    const goal = this.goal || '';
    let size = XL; if (width(goal, XL) > 304) size = LG; if (width(goal, LG) > 312) size = MD;
    this.text(goal, W / 2, 120 - size / 2, { size, align: 'center', color: '#fff', outline: '#5a0008' });
  }

  /* Everything stops, exactly like a hung console; the page around it keeps working. */
  freeze(n = 150) { this.render(); this.frozen = n; this.deadT = 0; this.sound?.drone(); }

  /* ---- drawing helpers (logical 320x240) ---- */
  rect(x, y, w, h, color) { this.c.fillStyle = color; this.c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  img(image, x, y, { flip = false, vflip = false, scale = 1, rot = 0, alpha = 1, anchor = 'top' } = {}) {
    if (!image) return;
    const c = this.c, w = image.width * scale, h = image.height * scale;
    let ox = Math.round(x), oy = Math.round(y);
    if (anchor === 'foot') { ox = Math.round(x - w / 2); oy = Math.round(y - h); }
    if (anchor === 'mid') { ox = Math.round(x - w / 2); oy = Math.round(y - h / 2); }
    c.globalAlpha = alpha;
    if (flip || vflip || rot) {
      c.save(); c.translate(ox + w / 2, oy + h / 2); c.rotate(rot); c.scale(flip ? -1 : 1, vflip ? -1 : 1);
      c.drawImage(image, -w / 2, -h / 2, w, h); c.restore();
    } else c.drawImage(image, ox, oy, w, h);
    c.globalAlpha = 1;
  }
  text(str, x, y, { size = MD, color = '#fff', align = 'left', outline = null, shadow = null, alpha = 1 } = {}) {
    const c = this.c; str = String(str);
    c.font = size + 'px ' + FONT; c.textBaseline = 'top'; c.textAlign = align; c.globalAlpha = alpha;
    x = Math.round(x * S) / S; y = Math.round(y * S) / S;
    if (shadow) { c.fillStyle = shadow; c.fillText(str, x + 1, y + 1); }
    if (outline) {
      const o = size >= LG ? 2 : 1; c.fillStyle = outline;
      for (let dx = -o; dx <= o; dx += o) for (let dy = -o; dy <= o; dy += o) if (dx || dy) c.fillText(str, x + dx, y + dy);
    }
    c.fillStyle = color; c.fillText(str, x, y); c.globalAlpha = 1; c.textAlign = 'left';
  }
  lines(str, x, y, max, opt = {}) {
    const size = opt.size || MD, gap = opt.gap || size + 3, rows = wrap(str, size, max);
    rows.forEach((row, i) => this.text(row, x, y + i * gap, opt)); return rows.length * gap;
  }
  win(x, y, w, h, skin = this.skin || 'rpg') {
    const s = { rpg: ['#0b0f2e', '#fff', '#5f6fd0'], black: ['#000', '#fff', '#555'], paper: ['#f6ecd0', '#5a3a1c', '#c9ae78'], steel: ['#1d2a33', '#8fb3c0', '#3d5561'], pop: ['#fff', '#e6447a', '#ffc2d6'], sys: ['#ececec', '#222', '#a9a9a9'], leaf: ['#12301c', '#d8f0a0', '#4c8a4c'] }[skin];
    this.rect(x, y, w, h, s[1]); this.rect(x + 1, y + 1, w - 2, h - 2, s[2]); this.rect(x + 2, y + 2, w - 4, h - 4, s[0]);
    return ['paper', 'pop', 'sys'].includes(skin) ? '#2a1a10' : '#fff';
  }
  gauge(x, y, w, h, ratio, color, back = '#3a1a20') {
    this.rect(x - 1, y - 1, w + 2, h + 2, '#fff'); this.rect(x, y, w, h, back); this.rect(x, y, w * KL.clamp(ratio, 0, 1), h, color);
  }

  /* ---- effects & sound ---- */
  shake(n = 14, amp = 3) { this.fx.shake = n; this.fx.amp = amp; }
  flash(color = '#fff', n = 10) { this.fx.flash = n; this.fx.flashColor = color; }
  *fade(to, n = 24, color = '#000') { const from = this.fx.fade; this.fx.fadeColor = color; for (let k = 1; k <= n; k++) { this.fx.fade = from + (to - from) * k / n; yield; } }
  *cut(change, n = 18) { yield* this.fade(1, n); change?.(); yield 8; yield* this.fade(0, n); }
  sfx(name) { this.sound?.sfx(name); }
  bgm(name, opt) { this.sound?.bgm(name, opt); }

  /* ---- message windows & menus ---- */
  *say(text, who, opt = {}) {
    const box = this.box = { text, who, shown: 0, wait: false, y: opt.y ?? 168, skin: opt.skin, h: opt.h || 66, ...opt };
    const total = [...text].length;
    while (box.shown < total) {
      box.shown = Math.min(total, box.shown + (opt.speed || .7));
      if (Math.floor(box.shown) % 3 === 0 && !opt.mute) this.sfx('blip');
      if (this.in.a && !opt.noskip) box.shown = total;
      yield;
    }
    if (opt.auto) yield opt.auto;
    else { box.wait = true; yield; while (!this.in.a) yield; if (!opt.mute) this.sfx('ok'); }
    if (!opt.keep) this.box = null;
  }
  /* A message that stays put without blocking the script. */
  note(text, who, opt = {}) { this.box = text == null ? null : { text, who, shown: 999, y: 168, h: 66, ...opt }; }
  *ask(options, opt = {}) {
    const m = this.menu = { options, i: opt.start || 0, ...opt };
    const longest = Math.max(...options.map(o => width(o, MD)));
    m.w = opt.w || longest + 34; m.h = options.length * 20 + 12; m.x = opt.x ?? W - m.w - 8; m.y = opt.y ?? 162 - m.h;
    m.result = null;
    yield;
    while (m.result === null) yield;
    if (this.menu === m) this.menu = null;
    return m.result;
  }
  stepUi() {
    const m = this.menu, i = this.in;
    if (!m || m.result !== null || m.lock) return;
    if (i.dy) { m.i = (m.i + i.dy + m.options.length) % m.options.length; this.sfx('cursor'); m.moved?.(m.i); }
    if (i.tap) {
      const n = Math.floor((i.tap.y - m.y - 6) / 20);
      if (i.tap.x > m.x && i.tap.x < m.x + m.w && n >= 0 && n < m.options.length) { m.i = n; i.a = true; }
    }
    if (i.a) { this.sfx('ok'); m.result = m.i; i.a = false; }
    else if (i.b && m.cancel !== undefined) { this.sfx('cancel'); m.result = m.cancel; }
  }
  drawUi() {
    const b = this.box, m = this.menu;
    if (b) {
      const ink = this.win(6, b.y, 308, b.h, b.skin);
      if (b.who) { const w = width(b.who, MD) + 14; this.win(12, b.y - 14, w, 20, b.skin); this.text(b.who, 19, b.y - 12, { color: ink === '#fff' ? '#ffe35a' : '#b0122a' }); }
      const chars = [...b.text].slice(0, Math.floor(b.shown)).join('');
      wrap(b.text, MD, 288).reduce((left, row, k) => {
        this.text([...row].slice(0, Math.max(0, left)).join(''), 16, b.y + 9 + k * 18, { color: ink });
        return left - [...row].length;
      }, [...chars.replaceAll('\n', '')].length);
      if (b.wait && this.t % 40 < 24) this.text('▼', 296, b.y + b.h - 16, { size: SM, color: ink });
    }
    if (m) {
      const ink = this.win(m.x, m.y, m.w, m.h, m.skin);
      m.options.forEach((o, k) => {
        this.text(o, m.x + 22, m.y + 8 + k * 20, { color: m.dim?.(k) ? '#888' : ink });
        if (k === m.i) this.text('▶', m.x + 6 + (this.t % 30 < 15 ? 0 : 1), m.y + 8 + k * 20, { color: ink });
      });
    }
  }
}
KL.Game = Game;

/* Demo scripts double as automated play-tests and as thumbnail direction:
   "r90" hold right 90 frames, "w30" wait, "A" press, "A*8/20" press 8 times every 20 frames, "ru30" diagonals, "r30+A" presses A at the start, "r30h" holds A down. */
KL.parseDemo = src => {
  const out = [];
  for (const token of src.trim().split(/\s+/)) {
    let m;
    if ((m = token.match(/^([AB])(?:\*(\d+))?(?:\/(\d+))?$/))) for (let i = 0; i < (+m[2] || 1); i++) out.push({ press: m[1], n: +m[3] || 12 });
    else if ((m = token.match(/^([AB])h(\d+)$/))) out.push({ hold: m[1], n: +m[2] });
    else if ((m = token.match(/^([lrud]+|w)(\d+)(\+A|h)?$/))) {
      const s = m[1]; out.push({ x: (s.includes('r') ? 1 : 0) - (s.includes('l') ? 1 : 0), y: (s.includes('d') ? 1 : 0) - (s.includes('u') ? 1 : 0), n: +m[2], press: m[3] === '+A' ? 'A' : null, hold: m[3] === 'h' ? 'A' : null });
    } else if (token) throw Error('Bad demo token: ' + token);
  }
  return out;
};
/* Returns a function that feeds one frame of the script and steps the game. */
KL.player = (game, src) => {
  const list = [{ n: 82 }, ...KL.parseDemo(src)]; let at = 0, left = 0;
  const play = () => {
    if (left <= 0) {
      let cur = list[at++]; if (!cur) { play.over = true; if (game.done) return false; cur = { n: 40, press: 'A' }; }
      left = cur.n;
      Object.assign(game.raw, { x: cur.x || 0, y: cur.y || 0, ah: cur.hold === 'A', bh: cur.hold === 'B' });
      const k = cur.press || cur.hold; if (k) game.raw[k === 'A' ? 'aq' : 'bq']++;
    }
    left--; game.step(); return true;
  };
  return play;
};
KL.autoplay = (game, src, max = 5400, onFrame) => {
  const play = KL.player(game, src); let frames = 0;
  while (frames < max && play()) { frames++; if (onFrame && onFrame(frames) === false) break; }
  return frames;
};
})();
