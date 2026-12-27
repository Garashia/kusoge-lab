/* Software 3D: textured, z-buffered, 320x240, one flat light. Looks like 1996 on purpose. */
(() => {
'use strict';
const KL = window.KL, W = KL.W, H = KL.H;
const rgb = hex => { const h = hex.slice(1), n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; };
const tex = canvas => { const d = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data; return { d: new Uint32Array(d.buffer.slice(0)), w: canvas.width, h: canvas.height }; };
KL.tex = (key, w, h, fn, o) => KL.memo('tex' + key, () => tex(KL.mk(w, h, fn, o)));
KL.texOf = (key, canvas) => KL.memo('texof' + key, () => tex(canvas));
KL.tileTex = ch => KL.memo('ttex' + ch, () => tex(KL.tile(ch)));

class R3 {
  constructor() {
    this.cv = document.createElement('canvas'); this.cv.width = W; this.cv.height = H; this.cx = this.cv.getContext('2d');
    this.im = this.cx.createImageData(W, H); this.px = new Uint32Array(this.im.data.buffer); this.z = new Float32Array(W * H);
    this.stack = []; this.zbias = 0; this.fogOn = true;
  }
  begin({ eye, at, yaw = 0, pitch = 0, fov = 1.15, roll = 0, sky = ['#5ab4f8', '#c8ecff'], fog = null }) {
    let f;
    if (at) { f = [at[0] - eye[0], at[1] - eye[1], at[2] - eye[2]]; const n = Math.hypot(...f) || 1; f = f.map(v => v / n); }
    else f = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];
    let r = [f[2], 0, -f[0]]; const rn = Math.hypot(...r) || 1; r = r.map(v => v / rn);
    let u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];
    if (roll) { const c = Math.cos(roll), s = Math.sin(roll), r2 = r.map((v, i) => v * c + u[i] * s); u = u.map((v, i) => v * c - r[i] * s); r = r2; }
    Object.assign(this, { eye, f, r, u, k: H * fov, m: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0] });
    this.stack.length = 0;
    this.fog = fog && { n: fog[0], f: fog[1], c: rgb(fog[2]) };
    const top = sky[0], low = sky[1], hor = KL.clamp(Math.round(H / 2 + f[1] * H * fov), 1, H * 4);
    for (let y = 0; y < H; y++) this.px.fill(rgb(KL.mix(top, low, KL.clamp(1 - (hor - y) / 130, 0, 1))), y * W, (y + 1) * W);
    this.z.fill(0);
  }
  push() { this.stack.push(this.m.slice()); } pop() { this.m = this.stack.pop(); }
  mul(b) { const a = this.m, o = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) o.push(a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + (j === 3 ? a[i * 4 + 3] : 0)); this.m = o; }
  tr(x, y, z) { this.mul([1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z]); }
  ry(a) { const c = Math.cos(a), s = Math.sin(a); this.mul([c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]); }
  rx(a) { const c = Math.cos(a), s = Math.sin(a); this.mul([1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]); }
  rz(a) { const c = Math.cos(a), s = Math.sin(a); this.mul([c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]); }
  sc(x, y = x, z = x) { this.mul([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0]); }
  world(p) { const m = this.m; return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]]; }
  view(w) { const x = w[0] - this.eye[0], y = w[1] - this.eye[1], z = w[2] - this.eye[2], { r, u, f } = this; return [x * r[0] + y * r[1] + z * r[2], x * u[0] + y * u[1] + z * u[2], x * f[0] + y * f[1] + z * f[2]]; }
  /* screen position of a world point, for labels and damage numbers */
  at(x, y, z) { const v = this.view([x, y, z]); return v[2] < .1 ? null : [W / 2 + v[0] / v[2] * this.k, H / 2 - v[1] / v[2] * this.k, v[2]]; }
  /* pts: 3-4 local corners; mat: '#rrggbb' or texture; uv: matching corners in texels */
  face(pts, mat, uv, light) {
    const ws = pts.map(p => this.world(p));
    if (light === undefined) {
      const [a, b, c] = ws, e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], g = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const n = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]], l = Math.hypot(...n) || 1;
      light = .8 + (n[0] * .08 - n[1] * .24 + Math.abs(n[2]) * .16) / l;
    }
    let poly = ws.map((w, i) => { const v = this.view(w); return [v[0], v[1], v[2], uv ? uv[i][0] : 0, uv ? uv[i][1] : 0]; });
    const near = .08;
    if (poly.some(v => v[2] < near)) {
      const out = [];
      poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], ia = a[2] >= near, ib = b[2] >= near; if (ia) out.push(a); if (ia !== ib) { const t = (near - a[2]) / (b[2] - a[2]); out.push(a.map((v, k) => v + (b[k] - v) * t)); } });
      poly = out;
    }
    if (poly.length < 3) return;
    const s = poly.map(v => { const q = 1 / v[2]; return [W / 2 + v[0] * q * this.k, H / 2 - v[1] * q * this.k, q, v[3] * q, v[4] * q]; });
    const t = typeof mat === 'string' ? null : mat, flat = t ? 0 : rgb(mat);
    for (let i = 1; i + 1 < s.length; i++) this.tri(s[0], s[i], s[i + 1], t, flat, light);
  }
  tri(a, b, c, t, flat, light) {
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(area) < .01) return;
    const gx = k => ((b[k] - a[k]) * (c[1] - a[1]) - (c[k] - a[k]) * (b[1] - a[1])) / area, gy = k => ((c[k] - a[k]) * (b[0] - a[0]) - (b[k] - a[k]) * (c[0] - a[0])) / area;
    const zx = gx(2), zy = gy(2), ux = gx(3), uy = gy(3), vx = gx(4), vy = gy(4);
    const y0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]) - .5)), y1 = Math.min(H - 1, Math.floor(Math.max(a[1], b[1], c[1]) - .5));
    const { px, z, fog } = this, L = Math.round(KL.clamp(light, .25, 1.15) * 256), bias = 1 + this.zbias, edges = [[a, b], [b, c], [c, a]];
    const fr = fog && fog.c & 255, fg = fog && fog.c >> 8 & 255, fb = fog && fog.c >> 16 & 255, useFog = fog && this.fogOn;
    for (let y = y0; y <= y1; y++) {
      const yc = y + .5; let xl = 1e9, xr = -1e9;
      for (const [p, q] of edges) if ((p[1] <= yc) !== (q[1] <= yc)) { const x = p[0] + (yc - p[1]) / (q[1] - p[1]) * (q[0] - p[0]); if (x < xl) xl = x; if (x > xr) xr = x; }
      const x0 = Math.max(0, Math.ceil(xl - .5)), x1 = Math.min(W - 1, Math.ceil(xr - .5) - 1); if (x1 < x0) continue;
      const ex = x0 + .5 - a[0], ey = yc - a[1]; let q = a[2] + zx * ex + zy * ey, u = a[3] + ux * ex + uy * ey, v = a[4] + vx * ex + vy * ey, i = y * W + x0;
      for (let x = x0; x <= x1; x++, i++, q += zx, u += ux, v += vx) {
        if (q * bias <= z[i]) continue;
        const d = 1 / q; let col = flat;
        if (t) { let tu = Math.floor(u * d) % t.w, tv = Math.floor(v * d) % t.h; if (tu < 0) tu += t.w; if (tv < 0) tv += t.h; col = t.d[tv * t.w + tu]; if (col < 0x80000000) continue; }
        let r = (col & 255) * L >> 8, g = (col >> 8 & 255) * L >> 8, bl = (col >> 16 & 255) * L >> 8;
        if (r > 255) r = 255; if (g > 255) g = 255; if (bl > 255) bl = 255;
        if (useFog && d > fog.n) { const k = d >= fog.f ? 1 : (d - fog.n) / (fog.f - fog.n); r += (fr - r) * k; g += (fg - g) * k; bl += (fb - bl) * k; }
        z[i] = q * bias; px[i] = 0xff000000 | bl << 16 | g << 8 | r;
      }
    }
  }
  /* box standing on (x,y,z); mat = one material or {t:top, s:sides, f:front(+z), b:back}; tile = texels per metre */
  box(x, y, z, w, h, d, mat, tile = 16) {
    const X = w / 2, Z = d / 2, m = mat.s ? mat : { s: mat }, side = m.s, top = m.t || side, front = m.f || side, back = m.b || side;
    const x0 = x - X, x1 = x + X, y1 = y + h, z0 = z - Z, z1 = z + Z;
    const uv = (a, b, t, fit) => { const tw = fit ? t.w : a * tile, th = fit ? t.h : b * tile; return typeof t === 'string' ? null : [[0, th], [tw, th], [tw, 0], [0, 0]]; };
    this.face([[x1, y, z1], [x0, y, z1], [x0, y1, z1], [x1, y1, z1]], front, uv(w, h, front, m.fit || m.f), m.light);
    this.face([[x0, y, z0], [x1, y, z0], [x1, y1, z0], [x0, y1, z0]], back, uv(w, h, back, m.fit), m.light);
    this.face([[x0, y, z1], [x0, y, z0], [x0, y1, z0], [x0, y1, z1]], side, uv(d, h, side, m.fit), m.light);
    this.face([[x1, y, z0], [x1, y, z1], [x1, y1, z1], [x1, y1, z0]], side, uv(d, h, side, m.fit), m.light);
    this.face([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], top, uv(w, d, top, m.fit), m.light);
    if (y > .01 || m.under) this.face([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], m.under || side, uv(w, d, m.under || side, m.fit), m.light);
  }
  ground(x0, z0, x1, z1, mat, y = 0, tile = 16, light = 1) { this.face([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], mat, typeof mat === 'string' ? null : [[x0 * tile, z0 * tile], [x1 * tile, z0 * tile], [x1 * tile, z1 * tile], [x0 * tile, z1 * tile]], light); }
  /* camera-facing cut-out */
  sprite(x, y, z, w, h, t, light = 1) { const { r } = this, a = r[0] * w / 2, b = r[2] * w / 2; this.face([[x - a, y, z - b], [x + a, y, z + b], [x + a, y + h, z + b], [x - a, y + h, z - b]], t, [[0, t.h], [t.w, t.h], [t.w, 0], [0, 0]], light); }
  end(g) { this.cx.putImageData(this.im, 0, 0); g.c.drawImage(this.cv, 0, 0, W, H); }
}
KL.r3 = () => KL.memo('r3', () => new R3());

/* ---- textures ---- */
const FACES = {
  plain: p => { p.r(4, 8, 2, 3, '#1c1428'); p.r(10, 8, 2, 3, '#1c1428'); p.r(6, 13, 4, 1, '#a04a3a'); p.r(3, 7, 4, 1, '#5a3010'); p.r(9, 7, 4, 1, '#5a3010'); },
  yell: p => { p.r(4, 8, 2, 2, '#1c1428'); p.r(10, 8, 2, 2, '#1c1428'); p.r(3, 6, 3, 1, '#3a1a10'); p.r(10, 6, 3, 1, '#3a1a10'); p.r(5, 12, 6, 3, '#6a1a1a'); p.r(6, 12, 4, 1, '#fff'); },
  smug: p => { p.r(3, 9, 4, 1, '#1c1428'); p.r(9, 9, 4, 1, '#1c1428'); p.r(6, 12, 5, 1, '#a04a3a'); p.r(10, 11, 1, 1, '#a04a3a'); },
  evil: p => { p.r(3, 8, 4, 2, '#ff3030'); p.r(9, 8, 4, 2, '#ff3030'); p.r(4, 13, 8, 1, '#1c1428'); },
};
KL.face = (kind, skin, hair) => KL.tex('face' + kind + skin + hair, 16, 16, p => { p.r(0, 0, 16, 16, skin); FACES[kind](p); p.r(0, 0, 16, 5, hair); p.r(0, 5, 2, 5, hair); p.r(14, 5, 2, 5, hair); });

/* ---- people: ~1.75m tall, facing +z ---- */
const CAST = {
  hero: { body: '#2f6fe0', legs: '#d8d0c0', skin: '#f2bd8e', hair: '#7a3b12', cape: '#d8302a', sword: true },
  ally: { body: '#3a9a6a', legs: '#4a4a3a', skin: '#e8b080', hair: '#c84a1a', face: 'smug', sword: true },
  boss: { body: '#4a2a6a', legs: '#2a1a40', skin: '#8aa89a', hair: '#1a1024', face: 'evil', cape: '#7a1a3a', horns: true, sword: true },
  girl: { body: '#e6547e', legs: '#f2bd8e', skin: '#f6c8a0', hair: '#e8b830', long: true },
  zombie: { body: '#5a6a5a', legs: '#3a3a48', skin: '#7a9a6a', hair: '#2a2a20', face: 'evil' },
  old: { body: '#8a6ab0', legs: '#6a4a90', skin: '#f2bd8e', hair: '#e8e8e8', beard: '#f0f0f0' },
  red: { body: '#c82a2a', legs: '#f0f0f0', skin: '#f2bd8e', hair: '#2a2020', face: 'yell' },
  blue: { body: '#2a6ac8', legs: '#f0f0f0', skin: '#f2bd8e', hair: '#d8a830', face: 'plain' },
};
KL.cast = CAST;
KL.POSE = {
  idle: t => ({ la: [Math.sin(t / 26) * .05, .1], ra: [-Math.sin(t / 26) * .05, -.1], ll: [0], rl: [0] }),
  walk: t => { const s = Math.sin(t / 7) * .55; return { la: [-s, .08], ra: [s, -.08], ll: [s], rl: [-s], bob: Math.abs(Math.cos(t / 7)) * .04 }; },
  run: t => { const s = Math.sin(t / 4) * 1; return { la: [-s, .15], ra: [s, -.15], ll: [s], rl: [-s], lean: .22, bob: Math.abs(Math.cos(t / 4)) * .09 }; },
  T: () => ({ la: [0, 1.55], ra: [0, -1.55], ll: [0], rl: [0] }),
  fall: t => ({ la: [Math.sin(t / 3) * .6, 2.4 + Math.sin(t / 4) * .4], ra: [Math.cos(t / 3) * .6, -2.4 + Math.cos(t / 4) * .4], ll: [Math.sin(t / 4) * .8], rl: [-Math.sin(t / 4) * .8], lean: -.3 }),
  attack: t => ({ la: [.3, .2], ra: [-2.6 + Math.min(1, t / 8) * 2.4, -.1], ll: [-.4], rl: [.4], lean: .15 }),
  guard: () => ({ la: [-1.2, -.3], ra: [-1.3, .3], ll: [-.25], rl: [.3] }),
  kick: () => ({ la: [-.9, .2], ra: [-.7, -.2], ll: [-1.5], rl: [.15], crouch: .38 }),
  hurt: () => ({ la: [.7, .5], ra: [.8, -.5], ll: [-.3], rl: [.1], lean: -.35 }),
  down: () => ({ la: [0, 1.2], ra: [0, -1.2], ll: [.1], rl: [-.1], lie: true }),
  mourn: () => ({ la: [-.6, -.4], ra: [-.6, .4], ll: [0], rl: [0], lean: .2 }),
};
KL.man = (r, who, x, y, z, yaw = 0, pose = 'idle', t = 0, o = {}) => {
  const c = { ...(typeof who === 'string' ? CAST[who] : who), ...o }, q = typeof pose === 'string' ? KL.POSE[pose](t) : pose, s = o.scale || 1, m = v => o.mat || v;
  r.push(); r.tr(x, y + (q.bob || 0), z); r.ry(yaw); r.sc(s);
  if (q.lie) { r.tr(0, .15, 0); r.rx(-Math.PI / 2); r.tr(0, -.8, 0); }
  const cr = q.crouch || 0; r.tr(0, -cr, 0);
  for (const [sx, a] of [[-.13, q.ll], [.13, q.rl]]) { r.push(); r.tr(sx, .82, 0); r.rx(a[0]); r.box(0, -.82 + (cr && a[0] === .15 ? cr : 0), 0, .2, .82, .22, m(c.legs)); r.box(0, -.82, .05, .22, .1, .34, m('#4a2a18')); r.pop(); }
  r.tr(0, .8, 0); r.rx(q.lean || 0);
  r.box(0, 0, 0, .5, .58, .28, m(c.body)); r.box(0, .02, 0, .52, .08, .3, m('#3a2410'));
  if (c.cape) { r.push(); r.tr(0, .56, -.17); r.rx(.12 + Math.abs(q.ll[0]) * .4); r.box(0, -1.05, 0, .52, 1.05, .03, m(c.cape)); r.pop(); }
  for (const [sx, a, right] of [[-.33, q.la], [.33, q.ra, 1]]) {
    r.push(); r.tr(sx, .54, 0); r.rz(-a[1] * 1); r.rx(a[0]); r.box(0, -.5, 0, .16, .52, .18, m(KL.tone(c.body, -.15))); r.box(0, -.62, 0, .14, .13, .15, m(c.skin));
    if (right && c.sword && !o.unarmed) { r.box(0, -.6, .55, .05, .06, 1, m('#e4eef6')); r.box(0, -.64, .1, .26, .12, .05, m('#ffd23c')); }
    r.pop();
  }
  if (!o.headless) {
    const f = KL.face(o.face || c.face || 'plain', c.skin, c.hair);
    r.box(0, .6, 0, .42, .42, .4, o.mat || { s: c.hair, f, t: c.hair, under: c.skin });
    if (c.long) r.box(0, .2, -.18, .44, .5, .1, m(c.hair));
    if (c.beard) r.box(0, .5, .2, .3, .2, .06, m(c.beard));
    if (c.horns) { r.box(-.26, .92, 0, .08, .26, .08, '#e8dcc0'); r.box(.26, .92, 0, .08, .26, .08, '#e8dcc0'); }
  }
  r.pop();
};
KL.disc = (r, x, z, s, y = .02) => { r.fogOn = false; r.ground(x - s, z - s * .7, x + s, z + s * .7, '#2a3a2a', y, 16, .8); r.fogOn = true; };
KL.tree3 = (r, x, z, h = 4) => r.sprite(x, 0, z, h * .8, h, KL.tex('tree', 32, 40, p => { p.r(13, 26, 6, 14, '#6a4020'); p.el(16, 15, 15, 13, '#1f7030'); p.el(12, 11, 9, 7, '#3a9a44'); p.el(9, 8, 4, 3, '#6ac860'); }));
KL.car = (r, x, y, z, yaw, color, o = {}) => {
  r.push(); r.tr(x, y, z); r.ry(yaw); r.rx(o.pitch || 0); r.rz(o.roll || 0);
  r.box(0, .25, 0, 1.5, .42, 3, color); r.box(0, .67, -.2, 1.2, .4, 1.4, { s: '#28344a', t: color }); r.box(0, .8, -1.4, 1.6, .08, .4, '#20242c'); r.box(0, .3, 1.5, 1.1, .16, .04, '#fff0a0'); r.box(0, .36, -1.5, 1.2, .16, .04, '#ff3030');
  for (const a of [-.75, .75]) for (const b of [-1, 1]) r.box(a, 0, b, .28, .55, .6, '#181818'); r.pop();
};
KL.castle3 = (r, x, z, k = 1) => { const m = KL.wallTex(), roof = KL.tileTex('R'); r.push(); r.tr(x, 0, z); r.sc(k); r.box(0, 0, 0, 9, 4, 5, m, 12); r.box(0, 0, -2.55, 2, 2.6, .2, { s: '#5a3010' }); for (const a of [-5, 5]) { r.box(a, 0, 0, 2.4, 7, 2.4, m, 12); r.box(a, 7, 0, 2.8, .5, 2.8, roof); r.box(a, 7.5, 0, 1.4, 1.6, 1.4, roof); } r.box(0, 4, 0, 3, 5, 3, m, 12); r.box(0, 9, 0, 3.6, .5, 3.6, roof); r.box(0, 9.5, 0, 1.8, 2, 1.8, roof); r.box(0, 11.5, 0, .1, 1.6, .1, '#fff'); r.box(.5, 12.3, 0, 1, .7, .05, '#e60012'); r.pop(); };
KL.wallTex = () => KL.tileTex('#');

/* ---- third-person kit: hero on a plane with solid boxes ---- */
KL.world3 = (g, o = {}) => {
  const r = KL.r3();
  const w = {
    r, x: 0, y: 0, z: 0, yaw: 0, vy: 0, speed: 0, run: .085, pose: 'idle', solids: [], radius: .3, camDist: 4.2, camH: 2.3, camYaw: 0, look: 1.1, floor: 0, still: false, hero: 'hero',
    sky: ['#4aa4f0', '#d0ecff'], fog: [18, 46, '#d0ecff'], ...o,
    blocked(x, z, y = w.y) { return w.solids.find(s => !s.off && x > s[0] - s[3] / 2 - w.radius && x < s[0] + s[3] / 2 + w.radius && z > s[2] - s[5] / 2 - w.radius && z < s[2] + s[5] / 2 + w.radius && y < s[1] + s[4] - .05 && y + 1.6 > s[1]); },
    move(ix = g.in.x, iz = -g.in.y, max = w.run) {
      const l = Math.hypot(ix, iz); w.speed = 0; w.hit = null;
      if (l > .08) {
        const a = Math.atan2(ix, iz) + w.camYaw; w.yaw = turn(w.yaw, a, .25);
        const s = Math.min(1, l) * max, dx = Math.sin(a) * s, dz = Math.cos(a) * s; w.speed = s;
        const hx = w.blocked(w.x + dx, w.z), hz = w.blocked(w.x, w.z + dz);
        if (!hx) w.x += dx; if (!hz) w.z += dz; w.hit = hx || hz || null;
      }
      return w.speed;
    },
    step() { if (!w.still) w.move(); w.pose = w.speed > .055 ? 'run' : w.speed > 0 ? 'walk' : 'idle'; if (w.speed && g.t % 16 === 0) g.sfx('step'); },
    cam(extra = {}) { const a = w.camYaw, eye = extra.eye || [w.x - Math.sin(a) * w.camDist, w.y + w.camH, w.z - Math.cos(a) * w.camDist]; r.begin({ eye, at: extra.at || [w.x, w.y + w.look, w.z], sky: w.sky, fog: w.fog, ...extra }); },
    me(opt) { KL.man(r, w.hero, w.x, w.y, w.z, w.yaw, w.pose, g.t, opt); },
    boxes(mat, tile) { for (const s of w.solids) if (!s.hide) r.box(s[0], s[1], s[2], s[3], s[4], s[5], s.mat || mat || KL.wallTex(), tile); },
  };
  return w;
};
function turn(a, b, k) { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * k; }
KL.turn = turn;
})();
