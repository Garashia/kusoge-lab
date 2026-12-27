/* Original pixel art, drawn by code. Every picture is cached on a small canvas. */
(() => {
'use strict';
const KL = window.KL, INK = '#1c1428';
const cache = new Map();
const memo = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };

function mk(w, h, fn, { outline = false, mirror = false } = {}) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const x = cv.getContext('2d', { willReadFrequently: true });
  const dot = (a, b, c) => { x.fillStyle = c; x.fillRect(a, b, 1, 1); if (mirror) x.fillRect(w - 1 - a, b, 1, 1); };
  const p = {
    w, h, x, dot,
    r(a, b, rw, rh, c) { x.fillStyle = c; x.fillRect(a, b, rw, rh); if (mirror) x.fillRect(w - a - rw, b, rw, rh); },
    el(cx, cy, rx, ry, c) { for (let j = Math.floor(cy - ry); j <= cy + ry; j++) for (let i = Math.floor(cx - rx); i <= cx + rx; i++) if (((i + .5 - cx) / rx) ** 2 + ((j + .5 - cy) / ry) ** 2 <= 1) dot(i, j, c); },
    poly(pts, c) {
      const ys = pts.map(q => q[1]);
      for (let j = Math.floor(Math.min(...ys)); j < Math.max(...ys); j++) {
        const cuts = [];
        pts.forEach(([ax, ay], k) => { const [bx, by] = pts[(k + 1) % pts.length], y = j + .5; if ((ay <= y) !== (by <= y)) cuts.push(ax + (y - ay) / (by - ay) * (bx - ax)); });
        cuts.sort((a, b) => a - b);
        for (let k = 0; k + 1 < cuts.length; k += 2) for (let i = Math.round(cuts[k]); i < Math.round(cuts[k + 1]); i++) dot(i, j, c);
      }
    },
    line(ax, ay, bx, by, t, c) { const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay))); for (let k = 0; k <= n; k++) { const i = Math.round(ax + (bx - ax) * k / n - t / 2), j = Math.round(ay + (by - ay) * k / n - t / 2); p.r(i, j, t, t, c); } },
    map(rows, pal, ox = 0, oy = 0) { rows.forEach((row, j) => [...row].forEach((ch, i) => { if (pal[ch]) dot(ox + i, oy + j, pal[ch]); })); },
  };
  fn(p);
  if (outline) {
    const im = x.getImageData(0, 0, w, h), d = im.data, on = (i, j) => i >= 0 && j >= 0 && i < w && j < h && d[(j * w + i) * 4 + 3] > 0, add = [];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!on(i, j) && (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1))) add.push([i, j]);
    x.fillStyle = typeof outline === 'string' ? outline : INK; for (const [i, j] of add) x.fillRect(i, j, 1, 1);
  }
  return cv;
}
KL.mk = mk; KL.memo = memo;
const tone = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => KL.clamp(Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)), 0, 255); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join(''); };
KL.tone = tone;

/* ---- people: 18x24 with outline, feet at the bottom ---- */
const LOOK = {
  hero: { hair: '#7a3b12', body: '#2f6fe0', legs: '#f4f0e0', cape: '#d8302a', band: '#ffd23c' },
  nude: { hair: '#7a3b12', body: '#f2bd8e', legs: '#ffffff', bare: true },
  girl: { hair: '#e8b830', style: 'long', body: '#e6547e', legs: '#b03060', dress: true },
  man: { hair: '#3a2a20', body: '#5a9a48', legs: '#7a5a34' },
  smith: { hair: '#444', style: 'bald', beard: '#5a4a3a', body: '#8a5a30', legs: '#3a3a44' },
  old: { hair: '#d8d8d8', style: 'bald', beard: '#e8e8e8', body: '#8a6ab0', legs: '#6a4a90', dress: true },
  granny: { hair: '#d8d8d8', style: 'bun', body: '#6a5a9a', legs: '#54477c', dress: true },
  king: { hair: '#c8c8c8', beard: '#e4e4e4', body: '#c02a3a', legs: '#8a1a28', hat: 'crown', dress: true },
  guard: { hair: '#555', body: '#7c8aa0', legs: '#525c70', hat: 'helm' },
  merchant: { hair: '#2a2a2a', body: '#e08a2a', legs: '#7a4a1a', hat: 'turban' },
  ninja: { hair: '#20243a', body: '#2a3050', legs: '#20243a', hat: 'hood' },
  ally: { hair: '#c84a1a', body: '#3a9a6a', legs: '#4a4a3a', style: 'spiky' },
  rival: { hair: '#8a4ad0', body: '#4a2a7a', legs: '#2a1a4a', style: 'spiky' },
  mannequin: { hair: '#9a9a9a', body: '#8a8a8a', legs: '#7a7a7a', skin: '#a8a8a8', noface: true },
  fairy: { hair: '#8af0c0', body: '#e8fff4', legs: '#c8f0dc', style: 'long', wings: true, dress: true },
};
KL.look = LOOK;
KL.chara = (who, dir = 'd', frame = 0) => {
  const o = typeof who === 'string' ? LOOK[who] : who, side = dir === 'l' || dir === 'r', key = 'ch' + JSON.stringify(o) + (side ? 's' : dir) + frame;
  const base = memo(key, () => mk(18, 24, p => {
    const skin = o.skin || '#f2bd8e', dark = tone(o.body, -.28), bob = frame ? 1 : 0, y = bob, back = dir === 'u', st = o.style || 'short';
    if (o.wings) { p.el(3, 13 + y, 3, 4, '#c8f8ff'); p.el(15, 13 + y, 3, 4, '#c8f8ff'); }
    if (o.cape && !back && !side) p.r(3, 12 + y, 12, 7, o.cape);
    // legs
    if (o.dress) { p.poly([[5, 16 + y], [13, 16 + y], [15, 23], [3, 23]], o.legs); }
    else if (side) { p.r(frame ? 5 : 7, 18, 3, 5, o.legs); p.r(frame ? 10 : 8, 18, 3, frame ? 4 : 5, tone(o.legs, -.15)); p.r(frame ? 5 : 7, 22, 4, 1, '#5a3418'); p.r(frame ? 10 : 8, frame ? 21 : 22, 4, 1, '#5a3418'); }
    else { p.r(5, 18, 3, frame ? 4 : 5, o.legs); p.r(10, 18, 3, 5, o.legs); p.r(5, frame ? 21 : 22, 3, 1, '#5a3418'); p.r(10, 22, 3, 1, '#5a3418'); }
    // torso and arms
    p.r(5, 12 + y, 8, 7, o.body); p.r(5, 17 + y, 8, 1, o.bare ? '#fff' : dark); if (o.bare) p.r(5, 18, 8, 2, '#fff');
    if (side) { p.r(8, 13 + y, 3, 4, dark); p.r(8, 17 + y, 3, 2, skin); }
    else { p.r(3, 12 + y, 2, 5, dark); p.r(13, 12 + y, 2, 5, dark); p.r(3, 17 + y, 2, 1, skin); p.r(13, 17 + y, 2, 1, skin); }
    if (o.cape && back) p.r(4, 12 + y, 10, 8, o.cape); if (o.cape && side) p.r(3, 12 + y, 3, 8, o.cape);
    // head
    p.el(9, 7 + y, 5.4, 5.4, skin);
    if (!o.noface && !back) {
      if (side) { p.r(11, 6 + y, 1, 3, INK); p.dot(14, 8 + y, skin); }
      else { p.r(6, 7 + y, 1, 3, INK); p.r(11, 7 + y, 1, 3, INK); p.dot(5, 10 + y, '#f09a86'); p.dot(12, 10 + y, '#f09a86'); }
    }
    if (st !== 'bald') {
      p.el(9, 4.5 + y, 5.6, 3.6, o.hair); if (back) p.el(9, 6.5 + y, 5.6, 5, o.hair);
      if (side) p.r(3, 4 + y, 4, 6, o.hair); else if (!back) { p.r(3, 5 + y, 2, 4, o.hair); p.r(13, 5 + y, 2, 4, o.hair); }
      if (st === 'long') { if (side) p.r(3, 6 + y, 3, 9, o.hair); else { p.r(2, 6 + y, 3, 9, o.hair); p.r(13, 6 + y, 3, 9, o.hair); if (back) p.r(4, 9 + y, 10, 6, o.hair); } }
      if (st === 'spiky') { p.poly([[3, 4 + y], [4, 0], [7, 2 + y]], o.hair); p.poly([[7, 2 + y], [9, -1], [12, 2 + y]], o.hair); p.poly([[11, 2 + y], [15, 0], [15, 5 + y]], o.hair); }
      if (st === 'bun') p.el(9, 1.5 + y, 2.6, 2, o.hair);
    } else if (!back && !side) { p.r(3, 6 + y, 1, 3, o.hair); p.r(14, 6 + y, 1, 3, o.hair); }
    if (o.beard && !back) { if (side) p.r(8, 10 + y, 6, 4, o.beard); else { p.el(9, 11.5 + y, 4, 2.6, o.beard); p.r(8, 10 + y, 2, 1, '#a04040'); } }
    if (o.band) p.r(side ? 4 : 4, 4 + y, 10, 1, o.band);
    if (o.hat === 'crown') { p.r(4, 2 + y, 10, 2, '#ffd23c'); for (const i of [4, 8, 9, 13]) p.r(i, y, 1, 2, '#ffd23c'); p.r(8, 2 + y, 2, 1, '#e02a3a'); }
    if (o.hat === 'helm') { p.el(9, 4 + y, 6, 4, '#a8b6c8'); p.r(3, 6 + y, 12, 1, '#7c8aa0'); p.r(8, y, 2, 3, '#e04040'); }
    if (o.hat === 'turban') { p.el(9, 3 + y, 6.5, 3.4, '#f4f4f4'); p.r(3, 4 + y, 12, 1, '#c8c8d8'); p.r(8, 1 + y, 2, 2, '#3ac0a0'); }
    if (o.hat === 'hood') { p.el(9, 5 + y, 6, 5, o.hair); if (!back) { p.r(side ? 8 : 5, 6 + y, side ? 6 : 8, 3, skin); if (side) p.r(11, 6 + y, 1, 3, INK); else { p.r(6, 6 + y, 1, 3, INK); p.r(11, 6 + y, 1, 3, INK); } } p.r(2, 4 + y, 14, 1, '#d83a3a'); }
  }, { outline: true }));
  if (dir !== 'l') return base;
  return memo(key + 'L', () => mk(18, 24, p => { p.x.translate(18, 0); p.x.scale(-1, 1); p.x.drawImage(base, 0, 0); }));
};

/* ---- monsters & big pictures ---- */
const M = {
  slime: c => mk(28, 22, p => { p.poly([[14, 0], [17, 6], [11, 6]], c); p.el(14, 14, 12, 7.6, c); p.el(14, 10, 8, 6, c); p.r(3, 19, 22, 2, tone(c, -.3)); p.el(9, 8, 2, 1.6, tone(c, .7)); p.el(10, 13, 2.2, 3, '#fff'); p.el(18, 13, 2.2, 3, '#fff'); p.r(10, 13, 2, 2, INK); p.r(17, 13, 2, 2, INK); p.r(11, 17, 6, 1, INK); p.r(10, 16, 1, 1, INK); p.r(17, 16, 1, 1, INK); }, { outline: true }),
  bat: () => mk(36, 22, p => { p.poly([[1, 3], [8, 1], [16, 9], [16, 15], [11, 12], [8, 16], [5, 11], [1, 13]], '#6a4a9a'); p.el(18, 11, 5, 6, '#8a62c8'); p.poly([[13, 6], [14, 1], [17, 6]], '#8a62c8'); p.r(15, 9, 2, 2, '#ffe35a'); p.r(16, 14, 1, 2, '#fff'); }, { outline: true, mirror: true }),
  spider: () => mk(56, 40, p => { for (const [x, y, u, v] of [[18, 18, 6, 6], [6, 6, 2, 22], [18, 22, 4, 18], [4, 18, 1, 34], [20, 26, 9, 28], [9, 28, 8, 39]]) p.line(x, y, u, v, 2, '#4a2a5a'); p.el(28, 24, 12, 11, '#6a3a7a'); p.el(28, 17, 7, 6, '#8a4a9a'); p.r(23, 15, 2, 3, '#ff4040'); p.r(26, 17, 1, 2, '#ff4040'); p.poly([[25, 22], [27, 22], [26, 27]], '#fff'); p.el(28, 29, 4, 3, '#e8c040'); }, { outline: true, mirror: true }),
  dragon: () => mk(120, 100, p => {
    const g = '#c8343a', d = '#8a1a2a', b = '#f0c070';
    p.poly([[60, 40], [92, 4], [118, 10], [108, 26], [114, 40], [98, 44], [96, 58], [76, 60]], '#7a1a3a'); p.poly([[62, 42], [92, 8], [98, 42], [80, 56]], '#a83048');
    p.poly([[46, 40], [30, 8], [8, 10], [14, 28], [6, 36], [20, 44], [36, 56]], '#5a1230');
    p.poly([[74, 80], [100, 84], [116, 74], [112, 92], [90, 98], [66, 92]], g);
    p.el(58, 68, 26, 26, g); p.el(50, 72, 15, 20, b); for (let i = 0; i < 6; i++) p.r(38 + (i > 3 ? 3 : 0), 58 + i * 5, 24, 1, '#c88a4a');
    p.poly([[40, 56], [30, 34], [44, 24], [62, 44], [68, 54]], g); p.el(36, 27, 16, 11, g); p.poly([[26, 22], [4, 28], [4, 36], [30, 38]], g); p.poly([[30, 36], [8, 40], [10, 45], [36, 42]], d);
    p.poly([[40, 19], [52, 2], [48, 22]], b); p.poly([[30, 18], [36, 0], [38, 18]], b); p.r(30, 23, 6, 4, '#ffe35a'); p.r(31, 24, 2, 3, INK); p.r(6, 29, 2, 2, INK);
    for (const i of [6, 12, 18, 24]) p.poly([[i, 36], [i + 4, 36], [i + 2, 41]], '#fff');
    p.r(34, 88, 16, 10, g); p.r(66, 88, 16, 10, g); for (const i of [33, 39, 45, 65, 71, 77]) p.poly([[i, 100], [i + 2, 94], [i + 5, 100]], '#fff'); p.line(34, 64, 24, 74, 5, d); p.line(62, 64, 54, 78, 5, d);
  }, { outline: true }),
  maou: () => mk(110, 110, p => {
    p.poly([[55, 34], [20, 46], [4, 108], [55, 109]], '#3a1a5a'); p.poly([[55, 40], [32, 50], [24, 108], [55, 109]], '#1e1030'); p.poly([[55, 44], [44, 50], [46, 108], [55, 109]], '#6a2a4a');
    p.poly([[22, 44], [4, 34], [10, 60], [26, 58]], '#d8b040'); p.el(55, 28, 15, 16, '#7a9a8a'); p.poly([[42, 18], [20, 14], [12, 0], [28, 4], [46, 10]], '#e8dcc0'); p.poly([[40, 20], [44, 8], [55, 12], [55, 20]], '#2a1838');
    p.poly([[43, 25], [52, 29], [44, 31]], '#ff3030'); p.r(47, 28, 2, 2, '#ffe35a'); p.r(48, 38, 7, 1, INK); p.poly([[48, 38], [51, 38], [50, 42]], '#fff'); p.poly([[40, 36], [34, 60], [28, 40]], '#241030');
    p.line(22, 56, 12, 78, 7, '#4a2a6a'); p.el(12, 80, 5, 5, '#7a9a8a'); p.el(55, 60, 6, 6, '#ff4a4a'); p.el(53, 58, 2, 2, '#fff'); p.r(38, 72, 17, 3, '#d8b040');
  }, { outline: true, mirror: true }),
  golem: () => mk(70, 72, p => { const g = '#8a8078'; p.r(20, 22, 15, 30, g); p.r(24, 6, 11, 16, tone(g, .15)); p.r(4, 20, 15, 14, tone(g, .1)); p.r(2, 34, 13, 22, g); p.r(20, 53, 12, 18, tone(g, -.15)); p.r(28, 12, 5, 4, '#60e0ff'); p.line(22, 30, 32, 40, 1, '#4a443e'); p.line(6, 24, 14, 30, 1, '#4a443e'); }, { outline: true, mirror: true }),
  skeleton: () => mk(40, 52, p => { const w = '#ece6d4'; p.el(20, 11, 9, 9, w); p.r(15, 18, 5, 4, w); p.el(16, 11, 2.6, 3, INK); p.r(19, 15, 1, 2, INK); p.r(17, 19, 1, 3, INK); p.r(19, 23, 1, 16, w); for (const y of [25, 28, 31]) p.r(13, y, 7, 2, w); p.line(12, 25, 6, 34, 2, w); p.r(14, 37, 6, 3, w); p.line(15, 40, 13, 50, 2, w); }, { outline: true, mirror: true }),
  knight: () => mk(46, 60, p => { const s = '#6a7490'; p.r(16, 4, 7, 14, s); p.el(23, 9, 9, 8, s); p.r(15, 9, 8, 3, '#ff5040'); p.r(21, 0, 2, 5, '#d83040'); p.r(12, 19, 11, 20, tone(s, -.2)); p.el(9, 21, 6, 5, s); p.r(6, 25, 5, 14, s); p.r(14, 39, 7, 19, s); p.r(12, 55, 9, 4, tone(s, -.3)); p.r(12, 36, 11, 3, '#d8b040'); }, { outline: true, mirror: true }),
  mannequin: () => mk(46, 60, p => { const g = '#a0a0a0'; p.el(23, 10, 8, 9, g); p.r(20, 18, 3, 4, tone(g, -.2)); p.r(13, 22, 10, 18, g); p.r(1, 23, 12, 5, tone(g, .1)); p.r(15, 40, 6, 18, tone(g, -.1)); p.r(22, 22, 1, 18, tone(g, -.3)); }, { outline: true, mirror: true }),
  ufo: () => mk(30, 18, p => { p.el(15, 7, 7, 6, '#a0f0ff'); p.el(15, 11, 14, 5, '#9098b0'); p.r(4, 11, 3, 2, '#ffe35a'); p.r(10, 12, 3, 2, '#ff6060'); }, { outline: true, mirror: true }),
  ship: () => mk(26, 26, p => { p.poly([[13, 0], [9, 12], [9, 24], [13, 24]], '#e8f0ff'); p.poly([[9, 12], [0, 22], [9, 21]], '#4a80e0'); p.r(11, 9, 2, 5, '#30c0e0'); p.r(10, 24, 3, 2, '#ffa030'); }, { outline: true, mirror: true }),
  cat: () => mk(26, 20, p => { p.el(12, 13, 9, 5.5, '#f0a040'); p.el(19, 7, 5.5, 5, '#f0a040'); p.poly([[14, 5], [15, 0], [18, 3]], '#f0a040'); p.poly([[20, 3], [23, 0], [24, 5]], '#f0a040'); p.r(17, 6, 1, 2, INK); p.r(21, 6, 1, 2, INK); p.dot(19, 9, '#e05060'); p.line(4, 12, 1, 4, 2, '#f0a040'); p.r(6, 9, 1, 5, '#c87020'); p.r(10, 8, 1, 5, '#c87020'); p.r(5, 16, 2, 3, '#f0a040'); p.r(15, 16, 2, 3, '#fff'); }, { outline: true }),
  chicken: () => mk(20, 20, p => { p.el(9, 12, 7, 5.5, '#fff'); p.el(14, 6, 4, 4.5, '#fff'); p.r(13, 0, 4, 2, '#e03030'); p.r(17, 6, 3, 2, '#f0a030'); p.r(15, 4, 1, 2, INK); p.r(16, 8, 1, 3, '#e03030'); p.poly([[3, 12], [0, 5], [6, 9]], '#fff'); p.r(7, 17, 1, 3, '#f0a030'); p.r(11, 17, 1, 3, '#f0a030'); p.el(8, 12, 3, 2, '#d8d8e4'); }, { outline: true }),
  pot: () => mk(18, 20, p => { p.el(9, 12, 7.5, 7.5, '#b06a3a'); p.r(5, 2, 8, 4, '#8a4a24'); p.r(4, 1, 10, 2, '#c88050'); p.el(6, 10, 2, 3, '#d89868'); p.r(2, 12, 14, 1, '#f0d8a0'); }, { outline: true }),
  chest: () => mk(24, 20, p => { p.r(1, 2, 22, 17, '#a85a24'); p.r(1, 2, 22, 6, '#c87434'); for (const i of [1, 11, 21]) p.r(i, 2, 2, 17, '#e8c040'); p.r(1, 8, 22, 1, '#6a3410'); p.r(10, 7, 4, 5, '#ffe35a'); p.r(11, 9, 2, 2, INK); }, { outline: true }),
  chestopen: () => mk(24, 24, p => { p.r(1, 0, 22, 8, '#8a4418'); p.r(3, 2, 18, 6, '#3a1a08'); p.r(1, 10, 22, 13, '#a85a24'); for (const i of [1, 11, 21]) p.r(i, 10, 2, 13, '#e8c040'); p.r(3, 8, 18, 3, '#1a0c04'); }, { outline: true }),
  sword: () => mk(14, 40, p => { p.r(5, 2, 4, 26, '#dfeaf4'); p.r(5, 2, 1, 26, '#fff'); p.r(6, 0, 2, 2, '#dfeaf4'); p.r(8, 2, 1, 26, '#9ab0c4'); p.r(1, 28, 12, 3, '#ffd23c'); p.r(5, 31, 4, 6, '#7a3b12'); p.r(4, 36, 6, 3, '#ffd23c'); }, { outline: true }),
  stick: () => mk(14, 40, p => { p.line(6, 4, 7, 36, 3, '#a8743c'); p.r(7, 14, 4, 2, '#a8743c'); p.r(6, 5, 1, 28, '#c89858'); }, { outline: true }),
  herb: () => mk(16, 16, p => { p.line(8, 15, 8, 6, 1, '#3a7a2a'); p.el(5, 7, 3.5, 2.6, '#5ac83a'); p.el(11, 6, 3.5, 2.6, '#6ad84a'); p.el(8, 3, 2.6, 3, '#8af05a'); p.el(11, 11, 2.5, 2, '#5ac83a'); }, { outline: true }),
  potion: () => mk(14, 18, p => { p.r(5, 1, 4, 5, '#d8e8f0'); p.r(4, 0, 6, 2, '#a86a30'); p.el(7, 11, 6, 6, '#d8e8f0'); p.el(7, 12, 5, 4.6, '#e83a5a'); p.r(4, 9, 2, 3, '#ffa0b0'); }, { outline: true }),
  key: () => mk(16, 10, p => { p.el(4, 5, 4, 4, '#ffd23c'); p.el(4, 5, 1.6, 1.6, '#8a5a10'); p.r(8, 4, 8, 2, '#ffd23c'); p.r(12, 6, 2, 3, '#ffd23c'); p.r(15, 6, 1, 2, '#ffd23c'); }, { outline: true }),
  coin: () => mk(12, 12, p => { p.el(6, 6, 5, 5, '#ffd23c'); p.el(6, 6, 3.4, 3.4, '#f0a81c'); p.r(5, 3, 2, 6, '#fff0a0'); }, { outline: true }),
  boulder: () => mk(56, 56, p => { p.el(28, 28, 27, 27, '#8a7a6a'); p.el(22, 20, 14, 12, '#a89a88'); p.line(30, 8, 38, 24, 2, '#5a4a3e'); p.line(38, 24, 32, 36, 2, '#5a4a3e'); p.line(10, 34, 22, 44, 2, '#5a4a3e'); p.el(18, 16, 4, 3, '#c8bca8'); }, { outline: true }),
  heart: () => mk(14, 13, p => { p.el(4.5, 4.5, 4, 4, '#ff4a6a'); p.el(9.5, 4.5, 4, 4, '#ff4a6a'); p.poly([[1, 6], [13, 6], [7, 13]], '#ff4a6a'); p.r(3, 2, 2, 2, '#ffc0d0'); }, { outline: true }),
  tomb: () => mk(22, 26, p => { p.r(3, 8, 16, 16, '#9aa0ac'); p.el(11, 9, 8, 8, '#9aa0ac'); p.r(10, 6, 2, 10, '#5a6070'); p.r(7, 9, 8, 2, '#5a6070'); p.r(1, 23, 20, 3, '#6a5a3a'); }, { outline: true }),
  tower: () => mk(60, 90, p => { p.r(12, 20, 18, 70, '#6a6a86'); p.r(6, 12, 24, 12, '#7c7c9a'); for (const i of [6, 16]) p.r(i, 6, 6, 6, '#7c7c9a'); p.r(26, 6, 4, 6, '#7c7c9a'); p.r(24, 36, 6, 10, '#ffd86a'); p.r(20, 70, 10, 20, '#2a2036'); for (let y = 28; y < 88; y += 8) p.r(12 + y % 16 / 2, y, 7, 1, '#54546e'); }, { outline: true, mirror: true }),
};
KL.pic = (name, ...a) => memo('pic' + name + a.join(), () => M[name](...a));
KL.slime = (c = '#3a8af0') => KL.pic('slime', c);

/* ---- 16x16 tiles ---- */
function rngOf(n) { let s = n * 9301 + 49297; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
const speck = (p, base, cols, n, seed) => { p.r(0, 0, p.w, p.h, base); const r = rngOf(seed); for (let i = 0; i < n; i++) p.r(Math.floor(r() * p.w), Math.floor(r() * p.h), 1 + (r() > .6), 1, cols[Math.floor(r() * cols.length)]); };
const bricks = (p, a, b, hi) => { p.r(0, 0, 16, 16, b); for (let y = 0; y < 16; y += 8) for (let x = -8; x < 16; x += 16) { p.r(x + (y ? 8 : 0), y, 15, 7, a); p.r(x + (y ? 8 : 0), y, 15, 1, hi); } if (true) p.r(8, 0, 7, 7, a), p.r(8, 0, 7, 1, hi); };
const T = {
  '.': p => speck(p, '#5cb84a', ['#4aa43a', '#74cc5e'], 14, 3),
  ',': p => { speck(p, '#5cb84a', ['#4aa43a', '#74cc5e'], 12, 5); for (const [x, y, c] of [[3, 4, '#ff7a9a'], [10, 9, '#fff']]) { p.r(x - 1, y, 3, 1, c); p.r(x, y - 1, 1, 3, c); p.dot(x, y, '#ffe35a'); } },
  '=': p => speck(p, '#d8b47a', ['#c49c60', '#e8c890'], 16, 7),
  'T': p => { speck(p, '#5cb84a', ['#4aa43a'], 8, 9); p.r(6, 11, 4, 5, '#6a4020'); p.el(8, 6.5, 7.5, 6.5, '#1f7030'); p.el(6.5, 5, 4.5, 3.6, '#3a9a44'); p.el(5.5, 4, 2, 1.5, '#6ac860'); },
  '~': p => { p.r(0, 0, 16, 16, '#2f7be0'); for (const [x, y] of [[2, 3], [9, 7], [4, 12]]) { p.r(x, y, 5, 1, '#8ac4ff'); p.r(x + 1, y - 1, 2, 1, '#8ac4ff'); } },
  '#': p => bricks(p, '#8a8a9a', '#4a4a5c', '#a8a8ba'),
  '%': p => bricks(p, '#6a4a7a', '#33203f', '#8a669c'),
  '_': p => { p.r(0, 0, 16, 16, '#4a4458'); p.r(0, 0, 15, 15, '#5c566c'); p.r(0, 0, 15, 1, '#6e6880'); },
  'w': p => { p.r(0, 0, 16, 16, '#b07a44'); for (const y of [0, 4, 8, 12]) p.r(0, y, 16, 1, '#8a5a2c'); p.r(5, 0, 1, 4, '#8a5a2c'); p.r(11, 4, 1, 4, '#8a5a2c'); p.r(3, 8, 1, 4, '#8a5a2c'); p.r(13, 12, 1, 4, '#8a5a2c'); },
  'W': p => { p.r(0, 0, 16, 16, '#e8d4b0'); p.r(0, 0, 16, 3, '#7a4a24'); p.r(0, 14, 16, 2, '#a87848'); },
  'R': p => { p.r(0, 0, 16, 16, '#c8402e'); for (const y of [3, 7, 11, 15]) p.r(0, y, 16, 1, '#8a2418'); for (const [x, y] of [[4, 0], [12, 4], [4, 8], [12, 12]]) p.r(x, y, 1, 3, '#8a2418'); },
  'D': p => { p.r(0, 0, 16, 16, '#e8d4b0'); p.r(2, 0, 12, 16, '#5a3010'); p.r(3, 1, 10, 15, '#9a5a28'); p.r(8, 1, 1, 15, '#5a3010'); p.r(10, 8, 2, 2, '#ffd23c'); },
  'O': p => { p.r(0, 0, 16, 16, '#e8d4b0'); p.r(3, 3, 10, 10, '#5a3010'); p.r(4, 4, 8, 8, '#8ad0ff'); p.r(7, 4, 1, 8, '#5a3010'); p.r(4, 7, 8, 1, '#5a3010'); },
  '^': p => { speck(p, '#5cb84a', ['#4aa43a'], 8, 2); p.poly([[8, 1], [16, 15], [0, 15]], '#8a7a6a'); p.poly([[8, 1], [11, 6], [6, 6]], '#fff'); },
  'c': p => { p.r(0, 0, 16, 16, '#b82a3a'); p.r(0, 0, 1, 16, '#e8c040'); p.r(15, 0, 1, 16, '#e8c040'); },
  'L': p => { p.r(0, 0, 16, 16, '#e84a18'); p.el(5, 5, 3, 2, '#ffb030'); p.el(12, 11, 3, 2, '#ffb030'); p.r(3, 12, 4, 1, '#ffe35a'); },
  'B': p => { speck(p, '#5cb84a', ['#4aa43a'], 8, 9); p.el(8, 9, 6.5, 6.5, '#a86a34'); p.r(2, 7, 12, 1, '#5a5a6a'); p.r(2, 11, 12, 1, '#5a5a6a'); p.el(8, 4.5, 5, 2.6, '#c88a50'); p.el(8, 4.5, 3.6, 1.7, '#7a4a20'); },
  'X': p => { p.r(0, 0, 16, 16, '#c08a4a'); p.r(0, 0, 16, 2, '#8a5a28'); p.r(0, 14, 16, 2, '#8a5a28'); p.r(0, 0, 2, 16, '#8a5a28'); p.r(14, 0, 2, 16, '#8a5a28'); p.line(3, 3, 12, 12, 2, '#8a5a28'); },
  'b': p => { p.r(0, 0, 16, 16, '#2f7be0'); for (const x of [0, 4, 8, 12]) { p.r(x, 0, 4, 16, '#b07a44'); p.r(x, 0, 1, 16, '#7a4a20'); } p.r(0, 0, 16, 1, '#7a4a20'); p.r(0, 15, 16, 1, '#7a4a20'); },
  'F': p => { speck(p, '#5cb84a', ['#4aa43a'], 8, 9); p.r(2, 3, 3, 12, '#d8b078'); p.r(11, 3, 3, 12, '#d8b078'); p.r(0, 5, 16, 2, '#c09058'); p.r(0, 10, 16, 2, '#c09058'); },
  's': p => speck(p, '#e8d49a', ['#d4bc7c', '#f4e4b4'], 14, 11),
  'n': p => speck(p, '#eef4fc', ['#d4e2f4', '#fff'], 14, 13),
  // side-view tiles
  'g': p => { speck(p, '#9a6234', ['#7a4a24', '#b47a48'], 14, 21); p.r(0, 0, 16, 5, '#4aa43a'); p.r(0, 0, 16, 2, '#7ad85a'); for (const x of [1, 5, 9, 13]) p.r(x, 5, 2, 2, '#4aa43a'); },
  'e': p => speck(p, '#9a6234', ['#7a4a24', '#b47a48'], 14, 23),
  'v': p => { for (const x of [0, 5, 10]) p.poly([[x, 16], [x + 3, 3], [x + 6, 16]], '#c8d0dc'); },
  'm': p => { p.r(0, 0, 16, 16, '#4a5468'); p.r(0, 0, 16, 3, '#8a98b0'); p.r(0, 13, 16, 3, '#323a4a'); p.dot(3, 6, '#aab8d0'); p.dot(12, 6, '#aab8d0'); },
  'i': p => { p.r(0, 0, 16, 16, '#8ad0f0'); p.r(0, 0, 16, 4, '#f4fcff'); p.line(4, 7, 9, 12, 1, '#d8f4ff'); },
  'H': p => { p.r(2, 0, 2, 16, '#b07a44'); p.r(12, 0, 2, 16, '#b07a44'); for (const y of [2, 7, 12]) p.r(2, y, 12, 2, '#d8a060'); },
};
KL.tile = ch => memo('tile' + ch, () => mk(16, 16, p => T[ch](p)));
KL.solid = new Set([...'T~#%WROL^BXFgemi']);
/* Paint a character map. Unknown letters show the floor given in `under`. */
KL.paint = (g, rows, ox = 0, oy = 0, under = '.') => {
  const x0 = Math.max(0, Math.floor(-ox / 16)), x1 = Math.ceil((KL.W - ox) / 16);
  rows.forEach((row, j) => { for (let i = x0; i < Math.min(row.length, x1); i++) { const ch = row[i]; if (ch === ' ') continue; g.img(KL.tile(T[ch] ? ch : under), ox + i * 16, oy + j * 16); } });
};

/* ---- backdrops for side view and battles ---- */
const SKY = {
  day: ['#5ab4f8', '#a8e0ff', '#ffffff', '#6ac070', '#4aa050'], night: ['#0c1034', '#28286a', '#4a4a90', '#1c2450', '#141a3c'], dusk: ['#e8683a', '#ffc070', '#ffe0a0', '#8a4a5a', '#5a2a48'],
  snow: ['#8ab8e0', '#dcecfa', '#ffffff', '#c0d4ea', '#a4bcd8'], cave: ['#161020', '#2a2038', '#2a2038', '#221a30', '#1a1226'], hell: ['#300a18', '#80202a', '#a03030', '#4a1020', '#2c0814'],
};
KL.backdrop = (g, kind = 'day', scroll = 0) => {
  g.img(memo('bg' + kind, () => mk(KL.W, KL.H, p => {
    const [top, low, cloud, far, near] = SKY[kind];
    for (let i = 0; i < 12; i++) { p.r(0, i * 14, KL.W, 14, mix(top, low, i / 11)); if (i) for (let x = i % 2; x < KL.W; x += 2) p.dot(x, i * 14 - 1, mix(top, low, i / 11)); }
    p.r(0, 168, KL.W, 72, low);
    if (kind === 'night') { const r = rngOf(4); for (let i = 0; i < 60; i++) p.r(Math.floor(r() * 320), Math.floor(r() * 130), 1, 1, r() > .5 ? '#fff' : '#a0a0e0'); p.el(256, 36, 15, 15, '#ffeeb0'); p.el(262, 32, 13, 13, mix(top, low, .2)); }
    else if (kind === 'cave') { const r = rngOf(8); for (let i = 0; i < 16; i++) { const x = Math.floor(r() * 320), h = 20 + r() * 50; p.poly([[x - 12, 0], [x + 12, 0], [x, h]], far); } }
    else for (const [x, y, s] of [[50, 40, 1], [180, 26, 1.3], [272, 58, .8]]) { p.el(x, y, 20 * s, 7 * s, cloud); p.el(x - 8 * s, y - 5 * s, 9 * s, 7 * s, cloud); p.el(x + 7 * s, y - 4 * s, 11 * s, 8 * s, cloud); }
    p.poly([[0, 150], [50, 100], [96, 146], [150, 88], [210, 150], [262, 110], [320, 152], [320, 200], [0, 200]], far);
    p.poly([[0, 176], [40, 150], [110, 180], [190, 154], [260, 182], [320, 160], [320, 240], [0, 240]], near);
  })), -(scroll % 320), 0);
  if (scroll) g.img(cache.get('bg' + kind), KL.W - (scroll % 320), 0);
};
function mix(a, b, t) { const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = f(a), y = f(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
KL.mix = mix;
KL.shadow = (g, x, y, w) => { g.c.fillStyle = '#00000048'; g.c.fillRect(Math.round(x - w / 2), Math.round(y - 2), Math.round(w), 4); g.c.fillRect(Math.round(x - w / 2 + 2), Math.round(y - 3), Math.round(w - 4), 6); };
KL.boom = (g, x, y, r, t) => { const c = ['#fff', '#ffe35a', '#ff8a2a', '#d8302a']; for (let i = 0; i < 9; i++) { const a = i * 2.4 + t * .1, d = r * (i / 9) * Math.min(1, t / 10), s = Math.max(1, (r * .55) * (1 - t / 34)); g.rect(x + Math.cos(a) * d - s / 2, y + Math.sin(a) * d - s / 2, s, s, c[(i + (t >> 2)) % 4]); } };
})();
