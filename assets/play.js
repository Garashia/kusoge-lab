/* The demo kiosk: runs one scene, feeds it input, and keeps working even when the game "hangs". */
(() => {
'use strict';
const KL = window.KL, { store } = window.SITE, { row, next } = window.CASE, def = KL.scenes[row.slug];
const $ = id => document.getElementById(id), cv = $('game'), screen = $('screen'), start = $('start'), stamp = $('stamp'), goal = $('goal'), after = $('after'), btn = { a: $('btnA'), b: $('btnB') };
const sound = new KL.Sound(), calm = matchMedia('(prefers-reduced-motion: reduce)'); KL.calm = calm.matches; calm.addEventListener?.('change', e => { KL.calm = e.matches; });
let game = null, bug = true, running = false, ready = false, last = 0, acc = 0, load = 0;
const keys = new Set(), held = { a: new Set(), b: new Set() };
const move = window.createMoveControls({});

/* ---- status strip: always the same height, so the controls never jump ---- */
const task = () => { goal.innerHTML = '<small>お題</small>' + def.goal; goal.hidden = false; after.hidden = true; };
const link = `<a class="btn red" href="${window.SITE.href(next)}">次のゲームへ</a>`;
function finish(kind) {
  const d = store.get('done', {}); d[row.slug] = (d[row.slug] || 0) | (kind === 'aruaru' ? 1 : 2); store.set('done', d);
  stamp.textContent = kind === 'aruaru' ? 'あるある！' : 'ふつうに遊べる！'; stamp.className = 'stamp ' + kind; stamp.hidden = false;
  after.innerHTML = '<a class="btn toread" href="#why">解説</a>' + (kind === 'aruaru' ? `<button type="button" class="btn" data-go="ok">まとも版で遊ぶ</button>${link}` : `<button type="button" class="btn" data-go="bug">クソ版にもどす</button>${link}`);
  goal.hidden = true; after.hidden = false; $('why').open = true;
}
after.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) launch(b.dataset.go === 'bug'); });

function labels(a, b) { for (const [k, s] of [['a', a], ['b', b]]) { btn[k].querySelector('span').textContent = s || ''; btn[k].classList.toggle('off', !s); btn[k].setAttribute('aria-label', k.toUpperCase() + 'ボタン' + (s ? '：' + s : '')); } }
function clearInput() { keys.clear(); for (const k of ['a', 'b']) { held[k].clear(); btn[k].classList.remove('on'); } move.clear(); if (game) Object.assign(game.raw, { x: 0, y: 0, ah: false, bh: false, aq: 0, bq: 0, tap: null }); }
function build(silent) {
  clearInput(); stamp.hidden = true; screen.classList.remove('dead'); task();
  game = new KL.Game(def, cv, { bug, sound: silent ? null : sound, on: { done: finish, buttons: labels, deadPress(n) { if (!after.hidden) return; goal.innerHTML = '<small>応答なし</small>ボタンを ' + n + '回 押しました'; } } });
  acc = 0; $('verBug').setAttribute('aria-pressed', String(bug)); $('verOk').setAttribute('aria-pressed', String(!bug)); $('kiosk').classList.toggle('fixed', !bug);
}
async function launch(asBug = bug) {
  bug = asBug; sound.unlock(); start.hidden = true; running = false; if (!ready) await fonts; build(false); running = true; last = performance.now(); screen.focus({ preventScroll: true }); if (innerHeight <= 480) $('kiosk').scrollIntoView();
}
const fonts = Promise.race([document.fonts.load('16px DotGothic16', 'あ'), new Promise(r => setTimeout(r, 4000))]).catch(() => {}).then(() => { ready = true; if (!running) { build(true); game.splash = 0; game.render(); } });
labels(def.a, def.b); task();
if (matchMedia('(hover: hover) and (pointer: fine)').matches) start.querySelector('.push').textContent = 'クリックして遊ぶ';
start.addEventListener('click', () => launch());
$('reset').addEventListener('click', () => launch()); $('verBug').addEventListener('click', () => launch(true)); $('verOk').addEventListener('click', () => launch(false));
const setSound = on => { sound.toggle(on); $('sound').textContent = on ? '音 あり' : '音 なし'; $('sound').setAttribute('aria-pressed', String(on)); }; setSound(store.get('sound', true));
$('sound').addEventListener('click', () => { const on = !sound.on; store.set('sound', on); setSound(on); if (running) sound.unlock(); });

/* ---- buttons, keys, taps ---- */
const press = (k, id) => { if (held[k].has(id)) return; held[k].add(id); btn[k].classList.add('on'); if (running && game) game.raw[k + 'q']++; }, release = (k, id) => { held[k].delete(id); if (!held[k].size) btn[k].classList.remove('on'); };
for (const k of ['a', 'b']) {
  const el = btn[k];
  el.addEventListener('pointerdown', e => { if (e.button > 0) return; e.preventDefault(); if (!running) return launch(); el.setPointerCapture(e.pointerId); press(k, e.pointerId); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, e => release(k, e.pointerId));
  el.addEventListener('keydown', e => { if ((e.code === 'Enter' || e.code === 'Space') && !e.repeat) { e.preventDefault(); e.stopPropagation(); running ? press(k, 'key') : launch(); } });
  el.addEventListener('keyup', () => release(k, 'key')); el.addEventListener('contextmenu', e => e.preventDefault());
}
cv.addEventListener('pointerdown', e => {
  if (!running || !game || e.button > 0) return; e.preventDefault(); screen.focus({ preventScroll: true }); const b = cv.getBoundingClientRect();
  game.raw.tap = { x: (e.clientX - b.left) / b.width * KL.W, y: (e.clientY - b.top) / b.height * KL.H }; if (!game.menu) game.raw.aq++;
});
const DIR = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] }, KEY = { KeyZ: 'a', Space: 'a', Enter: 'a', KeyX: 'b', Backspace: 'b' };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !running || !screen.contains(document.activeElement) && document.activeElement !== document.body) return;
  if (DIR[e.code]) { e.preventDefault(); keys.add(e.code); } else if (KEY[e.code]) { e.preventDefault(); if (!e.repeat) press(KEY[e.code], e.code); } else if (e.code === 'KeyR' && !e.repeat) launch();
});
addEventListener('keyup', e => { keys.delete(e.code); if (KEY[e.code]) release(KEY[e.code], e.code); });
addEventListener('blur', clearInput); addEventListener('pagehide', () => { clearInput(); sound.hush(true); });
document.addEventListener('visibilitychange', () => { sound.hush(document.hidden); if (document.hidden) clearInput(); last = performance.now(); });
addEventListener('pageshow', e => { if (e.persisted) { sound.hush(false); last = performance.now(); } });

/* ---- loop ---- */
function frame(now) {
  requestAnimationFrame(frame); if (!running || document.hidden) return;
  acc += Math.min(100, now - last); last = now; let ran = false;
  while (acc >= 1000 / 60 - .5) {
    acc = Math.max(0, acc - 1000 / 60); ran = true; let [x, y] = move.read(); for (const k of keys) { x += DIR[k][0]; y += DIR[k][1]; } const l = Math.max(1, Math.hypot(x, y));
    Object.assign(game.raw, { x: x / l, y: y / l, ah: held.a.size > 0, bh: held.b.size > 0 });
    try { game.step(); } catch (err) { running = false; goal.innerHTML = '<small>本物の不具合</small>「最初から」を押してください'; goal.hidden = false; after.hidden = true; throw err; }
  }
  if (ran) {
    const t = performance.now(); game.render();
    // 3D is drawn on the CPU: if this device is slow, draw every third frame instead of every second.
    if (def.d3 && game.every === 2) { const ms = performance.now() - t; if (ms > 1) load += (ms - load) * .05; if (load > 24) game.every = 3; }
    screen.classList.toggle('dead', !!game.frozen); }
}
requestAnimationFrame(frame);
window.KIOSK = { get game() { return game; }, get running() { return running; } };
})();
