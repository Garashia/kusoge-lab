/* Plays every scene start to finish, twice: the broken build must reach its gag, the fixed build must be clearable.
   node --test tests/        TRACE=slug node tests/scenes.cjs  prints a frame log */
const assert = require('node:assert/strict'), { test } = require('node:test'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const root = path.join(__dirname, '..');
function load() {
  const context = () => new Proxy({}, { get: (o, k) => o[k] ?? (k === 'getImageData' || k === 'createImageData' ? (...a) => { const [w, h] = a.slice(-2); return { data: new Uint8ClampedArray(w * h * 4) }; } : k === 'measureText' ? () => ({ width: 10 }) : () => {}), set: (o, k, v) => (o[k] = v, true) });
  const canvas = () => { const cx = context(); return { width: 960, height: 720, getContext: () => cx }; };
  const env = { document: { createElement: canvas }, console, Uint32Array, Float32Array, Uint8ClampedArray }; env.window = env;
  vm.createContext(env);
  for (const f of ['engine/core.js', 'engine/art.js', 'engine/r3d.js', 'engine/kits.js', ...fs.readdirSync(root + '/scenes').sort().map(f => 'scenes/' + f)]) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), env, { filename: f });
  return { KL: env.KL, canvas };
}
const { KL, canvas } = load();
const play = (slug, bug, each) => {
  const def = KL.scenes[slug], g = new KL.Game(def, canvas(), { bug });
  const frames = KL.autoplay(g, !bug && def.ok || def.demo, 5400, f => { if (f % 30 === 0) g.render(); each?.(g, f); if (g.done && g.t > g.doneAt + 120) return false; });
  g.render(); return { g, frames };
};
if (process.env.TRACE) play(process.env.TRACE, process.env.BUG !== '0', (g, f) => { if (f % (+process.env.N || 20) === 0) console.log(f, g.done, JSON.stringify(g.trace?.() ?? null), g.box?.text ?? '', g.menu?.options ?? ''); });
else {
  const catalog = {}; vm.runInNewContext(fs.readFileSync(root + '/assets/data.js', 'utf8'), { window: catalog });
  test('every catalogue entry has a playable scene', () => { for (const r of catalog.CATALOG) assert.ok(KL.scenes[r.slug], r.slug); assert.equal(Object.keys(KL.scenes).length, catalog.CATALOG.length); });
  for (const slug of Object.keys(KL.scenes)) {
    test(slug + ': the gag lands', () => { const { g, frames } = play(slug, true); assert.equal(g.done, 'aruaru', 'after ' + frames); assert.ok(g.goal && [...g.goal].length <= 14, 'short goal'); });
    test(slug + ': the fixed build can be cleared', () => assert.equal(play(slug, false).g.done, 'clear'));
  }
}
