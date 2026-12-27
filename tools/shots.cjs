/* Contact sheets and thumbnails.
   node tools/shots.cjs sheet out.png bug|ok frames slug...   e.g. frames = 60,done+20,end
   node tools/shots.cjs thumbs                                  writes assets/thumbs/*.webp
   node tools/shots.cjs ogp                                     writes assets/ogp.png (run after thumbs) */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), mime = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.html': 'text/html', '.webp': 'image/webp' };
const server = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (q.url === '/blank') { s.setHeader('content-type', 'text/html'); return s.end('<!doctype html><meta charset=utf-8><style>@font-face{font-family:DotGothic16;src:url(/assets/fonts/DotGothic16.woff2)}</style><canvas id=c width=960 height=720></canvas>'); } fs.readFile(f, (e, d) => { s.statusCode = e ? 404 : 200; s.setHeader('content-type', mime[path.extname(f)] || 'application/octet-stream'); s.end(d); }); });
(async () => {
  const [mode, out, variant, frames, ...slugs] = process.argv.slice(2);
  await new Promise(r => server.listen(0, r)); const base = 'http://localhost:' + server.address().port;
  const browser = await chromium.launch();
  const open = async () => {
  const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
  page.on('pageerror', e => console.log('PAGE ERROR', e.stack)); page.on('console', m => console.log(m.text()));
  await page.goto(base + '/blank');
  for (const f of ['core', 'sound', 'art', 'r3d', 'kits']) await page.addScriptTag({ url: '/engine/' + f + '.js' });
  for (const f of fs.readdirSync(root + '/scenes').sort()) await page.addScriptTag({ url: '/scenes/' + f });
  await page.evaluate(() => document.fonts.load('48px DotGothic16', 'あ')); return page;
  };
  const page = await open();
  const shoot = (slug, bug, marks, w, type, on = page) => on.evaluate(({ slug, bug, marks, w, type }) => {
    const def = KL.scenes[slug], cv = document.getElementById('c'), g = new KL.Game(def, cv, { bug }), shots = [];
    const grab = () => { g.painted = false; g.skipped = Infinity; g.render(); const s = document.createElement('canvas'); s.width = w; s.height = w * .75; s.getContext('2d').drawImage(cv, 0, 0, s.width, s.height); shots.push(s.toDataURL(type, .82)); };
    const src = !bug && def.ok || def.demo, waits = marks.map(m => m.startsWith('done') ? { d: +m.slice(5) || 0 } : m === 'end' ? { end: 1 } : { f: +m });
    let doneAt = null, last = 0, t0 = performance.now(), n = 0;
    try { KL.autoplay(g, src, 2400, f => { last = f; n++; g.render(); if (g.done && doneAt === null) doneAt = f; for (const m of waits) if (!m.ok && (m.f === f || m.d !== undefined && doneAt !== null && f === doneAt + m.d)) { m.ok = 1; grab(); } if (doneAt !== null && f > doneAt + 200) return false; }); }
    catch (e) { console.log(slug, 'ERROR', e.stack); }
    for (const m of waits) if (!m.ok) grab();
    console.log(slug, bug ? 'bug' : 'ok ', 'done=' + g.done, 'at', doneAt, 'frames', last);
    return shots;
  }, { slug, bug, marks, w, type });
  if (mode === 'ogp') {
    const p = await browser.newPage({ viewport: { width: 1200, height: 630 } }), pick = ['save-reset', 'floor-fall', 'leak-model', 'missing-texture', 'phantom-hit', 'duplicate-reward', 'physics-launch', 'data-default', 'escort-suicide', 'config-mismatch', 'shader-placeholder', 'camera-flip'];
    await p.goto(base + '/blank'); await p.setContent(`<base href="${base}/"><link rel="stylesheet" href="/assets/style.css"><style>body{width:1200px;height:630px;overflow:hidden;position:relative;background:#000}.g{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.g img{width:100%}.f{overflow:visible;position:absolute;left:0;right:0;bottom:0;height:290px;padding:22px 48px;background:var(--yellow);border-top:10px solid var(--red)}.f h1{font-size:104px;white-space:nowrap}.f h1 span{display:inline-block}.f h1 em{font-size:46px;margin-top:18px}.burst{width:210px;top:-60px;right:30px}.burst b{font-size:28px}.burst span{font-size:18px}.burst strong{font-size:58px}</style><div class="g">${pick.map(s => `<img src="/assets/thumbs/${s}.webp">`).join('')}</div><div class="f flyer"><h1><span>クソゲー</span><span>あるある</span><em>試し遊び放題</em></h1><p class="burst"><b>80本</b><span>ぜんぶ</span><strong>0円</strong></p></div>`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: root + '/assets/ogp.png' });
  } else if (mode === 'thumbs') {
    const all = await page.evaluate(() => Object.values(KL.scenes).map(s => [s.slug, s.shot ?? 20])); fs.mkdirSync(root + '/assets/thumbs', { recursive: true });
    const pages = await Promise.all([0, 1, 2, 3].map(async k => k ? open() : page));
    await Promise.all(pages.map(async pg => { for (let job; job = all.shift();) { const [slug, at] = job, [d] = await shoot(slug, true, [typeof at === 'string' ? at : 'done+' + at], 480, 'image/webp', pg); fs.writeFileSync(root + '/assets/thumbs/' + slug + '.webp', Buffer.from(d.split(',')[1], 'base64')); } }));
  } else {
    const list = slugs[0]?.startsWith('@') ? await page.evaluate(n => Object.keys(KL.scenes).slice((n - 1) * 10, n * 10), +slugs[0].slice(1)) : slugs;
    let html = ''; const marks = frames.split(',');
    for (const s of list) { const d = await shoot(s, variant === 'bug', marks, 320, 'image/png'); html += d.map((u, i) => `<figure><img src="${u}"><figcaption>${s} ${marks[i]}</figcaption></figure>`).join(''); }
    const cols = +process.env.COLS || marks.length; const p2 = await browser.newPage({ viewport: { width: cols * 326, height: 400 } });
    await p2.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${cols},1fr);gap:3px;font:11px sans-serif}figure{margin:0}img{width:100%;display:block}</style>${html}`); await p2.screenshot({ path: out, fullPage: true });
  }
  await browser.close(); server.close();
})();
