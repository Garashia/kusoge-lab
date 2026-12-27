/* Shelf page, case page markup and the visitor's own "played" marks. Game logic lives in play.js. */
(() => {
'use strict';
const app = document.getElementById('app'), root = app.dataset.root, rows = window.CATALOG, cats = window.CATEGORIES;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const href = r => root + 'lab/' + r.slug + '/', REPO = 'https://github.com/Garashia/kusoge-lab';
const KIND = { BUG: '不具合', SPEC: '仕様です', MIX: '不具合か仕様か', DEV: '作る側の事故' };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('kusoge-lab:' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('kusoge-lab:' + k, JSON.stringify(v)); } catch {} } };
/* done[slug]: 1 = saw the gag, 2 = cleared the fixed build, 3 = both */
const done = () => store.get('done', {});
const price = r => [10, 30, 50, 80, 98, 100, 128, 198][(+r.id * 5 + r.cat) % 8];
const count = () => Object.keys(done()).filter(s => rows.some(r => r.slug === s)).length;
window.SITE = { root, rows, cats, esc, href, store, done, KIND };

const card = r => `<li class="pack c${r.cat % 4}" data-slug="${r.slug}"><a href="${href(r)}">
  <span class="shot"><img src="${root}assets/thumbs/${r.slug}.webp" width="480" height="360" alt="" loading="lazy" decoding="async"></span>
  <span class="label"><b>${esc(r.title)}</b><i>『${esc(r.game)}』</i></span>
  <span class="price" aria-hidden="true"><s>7,800</s><b>${price(r)}<small>円</small></b></span>
</a></li>`;
const mark = () => { const d = done(); for (const el of document.querySelectorAll('.pack')) { const k = d[el.dataset.slug] || 0; el.classList.toggle('seen', k > 0); el.querySelector('.sumi')?.remove(); if (k) el.querySelector('.shot').insertAdjacentHTML('beforeend', '<em class="sumi">遊んだ</em>'); } const n = document.getElementById('tally'); if (n) n.textContent = count(); };
const bar = extra => `<header class="bar"><a class="brand" href="${root}"><b>KUSOGE LAB</b><span>クソゲー観測研究所</span></a>${extra}</header>`;
const foot = `<footer class="foot"><p>ゲーム・人物・絵・曲は、すべてこのサイトのための架空のものです。実在の作品を評価したり、不具合の原因を断定したりするものではありません。</p><p>セーブも通信も買い物も演技です。フリーズするのは試遊台の画面だけで、お使いの端末には何も起きません。</p><p><a href="${REPO}/blob/main/ARUARU.md">元になった調査台帳</a>　<a href="${REPO}">ソースコード（GitHub）</a></p></footer>`;

if (app.dataset.case) return casePage(rows.find(r => r.id === app.dataset.case));
shelf();

function shelf() {
  app.innerHTML = bar(`<p class="tally">遊んだ数 <b id="tally">0</b>／${rows.length}</p>`) + `
  <section class="flyer"><div class="flyer-in">
    <div class="copy">
      <h1><span>クソゲー</span><span>あるある</span><em>試し遊び放題</em></h1>
      <p>ありがちな不具合と、困った仕様を、${rows.length}本の架空のゲームにしました。普通に遊んでいると、いちばん嫌なところで「それ」が起きます。</p>
      <p class="go"><a class="btn red" id="random" href="${href(rows[0])}">おまかせで1本遊ぶ</a><a class="btn" href="#wagon">ワゴンから選ぶ</a></p>
      <p class="burst" aria-hidden="true"><b>${rows.length}本</b><span>ぜんぶ</span><strong>0円</strong></p>
    </div>
    <div class="attract"><div class="tv"><div class="tube"><canvas id="demo" width="960" height="720" hidden></canvas><img id="still" src="${root}assets/thumbs/save-reset.webp" width="480" height="360" alt="魔王の前に、装備のない勇者が立っているゲーム画面"></div>
      <p class="caption"><span>店頭デモ</span><a id="demoLink" href="${href(rows[3])}">${esc(rows[3].title)}</a><button id="demoStop" type="button" aria-pressed="false" hidden>止める</button></p></div></div>
  </div></section>
  <main class="wagon" id="wagon">
    <div class="tools"><div class="tabs" role="group" aria-label="棚を選ぶ"><button type="button" data-cat="-1" aria-pressed="true">ぜんぶ</button>${cats.map((c, i) => `<button type="button" data-cat="${i}" aria-pressed="false">${esc(c)}</button>`).join('')}</div>
      <div class="find"><label class="vh" for="q">あるあるを検索</label><input id="q" type="search" placeholder="例：セーブ、壁、カメラ" autocomplete="off"><label class="only"><input id="unseen" type="checkbox">まだ遊んでいないものだけ</label></div></div>
    <div id="shelves">${cats.map((c, i) => `<section class="shelf c${i % 4}" data-cat="${i}"><h2>${esc(c)}<small>${rows.filter(r => r.cat === i).length}本</small></h2><ul>${rows.filter(r => r.cat === i).map(card).join('')}</ul></section>`).join('')}</div>
    <p id="none" class="none" hidden>その棚には、いまありません。<button type="button" id="clear" class="btn">絞りこみをやめる</button></p>
  </main>` + foot;
  const $ = id => document.getElementById(id), hay = new Map(rows.map(r => [r.slug, Object.values(r).join(' ').replace(/ /g, '').toLowerCase()])); let cat = -1;
  const filter = () => {
    const q = $('q').value.trim().toLowerCase().replace(/[ 　]/g, ''), d = done(); let shown = 0;
    for (const sec of document.querySelectorAll('.shelf')) { let n = 0; for (const li of sec.querySelectorAll('.pack')) { const ok = (!q || hay.get(li.dataset.slug).includes(q)) && !($('unseen').checked && d[li.dataset.slug]); li.hidden = !ok; if (ok) n++; } sec.hidden = !n || cat >= 0 && +sec.dataset.cat !== cat; if (!sec.hidden) shown += n; }
    $('none').hidden = shown > 0;
  };
  const choose = i => { cat = i; for (const b of document.querySelectorAll('.tabs button')) b.setAttribute('aria-pressed', String(+b.dataset.cat === i)); filter(); };
  document.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) choose(+b.dataset.cat); });
  $('q').addEventListener('input', filter); $('unseen').addEventListener('change', filter); $('clear').addEventListener('click', () => { $('q').value = ''; $('unseen').checked = false; choose(-1); });
  $('random').addEventListener('click', e => { const d = done(), left = rows.filter(r => !d[r.slug]), pool = left.length ? left : rows; e.currentTarget.href = href(pool[Math.floor(Math.random() * pool.length)]); });
  mark(); filter(); window.addEventListener('pageshow', () => { mark(); filter(); });
  attract($);
}

/* The shop's demo loop: the real games, played by the same scripts the tests use. */
function attract($) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return;
  const reel = ['save-reset', 'floor-fall', 'leak-model', 'camera-flip', 'economy-loop', 'physics-launch', 'happy-path-only', 'escort-suicide', 'text-voice-mismatch', 'infinite-combo', 'duplicate-reward', 'instant-death', 'race-condition'];
  const v = document.currentScript?.src.split('?')[1] || '', got = {}, need = f => got[f] ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = root + f + (v ? '?' + v : ''); s.onload = ok; s.onerror = no; document.head.append(s); });
  const cv = $('demo'); let i = 0, tick = null, game = null, seen = true, paused = false, last = 0, acc = 0;
  const next = async () => {
    tick = null; const slug = reel[i++ % reel.length], r = rows.find(q => q.slug === slug); await need('scenes/' + (r.cat + 1) + '.js');
    const def = window.KL.scenes[r.slug]; game = new window.KL.Game(def, cv, { bug: true }); tick = window.KL.player(game, def.demo);
    $('demoLink').textContent = r.title; $('demoLink').href = href(r); cv.hidden = false; $('still').hidden = true;
  };
  const loop = now => {
    requestAnimationFrame(loop); const dt = Math.min(60, now - last); last = now; if (!tick || !seen || paused || document.hidden) return;
    acc += dt; let ran = false; while (acc >= 1000 / 60 && tick) { acc -= 1000 / 60; ran = true; const on = tick(); if (!on && game.t > game.doneAt + 100 || game.done && (game.frozen ? game.deadT > game.frozen + 60 : game.t > game.doneAt + 170)) { next(); return; } if (!on) game.step(); }
    if (ran) game.render();
  };
  const boot = async () => {
    for (const f of ['core', 'art', 'r3d', 'kits']) await need('engine/' + f + '.js'); await document.fonts.load('16px DotGothic16', 'あ'); await next();
    new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(cv); $('demoStop').hidden = false; $('demoStop').addEventListener('click', e => { paused = !paused; e.currentTarget.textContent = paused ? '動かす' : '止める'; e.currentTarget.setAttribute('aria-pressed', String(paused)); }); requestAnimationFrame(loop);
  };
  (window.requestIdleCallback || setTimeout)(() => boot().catch(() => { $('demo').hidden = true; $('still').hidden = false; }));
}

function casePage(r) {
  const i = rows.indexOf(r), prev = rows[(i + rows.length - 1) % rows.length], next = rows[(i + 1) % rows.length];
  const refs = Object.entries(window.SOURCES).filter(([k]) => r.source.includes(k)).map(([, [n, u]]) => `<li><a href="${esc(u)}">${esc(n)}</a></li>`).join('');
  window.CASE = { row: r, next };
  app.innerHTML = bar(`<nav class="move" aria-label="前後の試遊台"><a href="${href(prev)}" aria-label="前：${esc(prev.title)}">← 前</a><a href="${root}#wagon">ワゴンへ</a><a href="${href(next)}" aria-label="次：${esc(next.title)}">次 →</a></nav>`) + `
  <main class="stand">
    <div class="head"><p><span class="no">No.${r.id}</span>${esc(cats[r.cat])}</p><h1>${esc(r.title)}</h1></div>
    <section class="kiosk" id="kiosk" aria-label="試遊台">
      <div class="screen" id="screen" tabindex="-1">
        <canvas id="game" width="960" height="720" role="img" aria-label="架空のゲーム『${esc(r.game)}』の画面"></canvas>
        <button class="title" id="start" type="button"><small>架空のゲーム</small><b>${esc(r.game)}</b><span class="push">タップして遊ぶ</span></button>
        <p class="stamp" id="stamp" hidden></p>
      </div>
      <div class="strip" id="strip"><p id="goal" aria-live="polite"></p><div id="after" hidden></div></div>
      <div class="pad">
        <div class="surface">
          <div id="stick" role="group" aria-label="移動スティック"><span class="gate" aria-hidden="true"></span><span id="stickKnob" aria-hidden="true"></span></div>
          <div id="padCross" role="group" aria-label="移動用十字ボタン" hidden><button type="button" data-key="ArrowUp" aria-label="上に移動">↑</button><button type="button" data-key="ArrowLeft" aria-label="左に移動">←</button><button type="button" data-key="ArrowRight" aria-label="右に移動">→</button><button type="button" data-key="ArrowDown" aria-label="下に移動">↓</button></div>
        </div>
        <div class="acts"><button type="button" class="ab b" id="btnB"><b>B</b><span></span></button><button type="button" class="ab a" id="btnA"><b>A</b><span></span></button></div>
        <div class="opts">
          <div class="seg" role="group" aria-label="ゲームの版"><button type="button" id="verBug" aria-pressed="true">クソ版</button><button type="button" id="verOk" aria-pressed="false">まとも版</button></div>
          <div class="seg small" role="group" aria-label="移動方法"><button type="button" id="modeStick" aria-controls="stick" aria-pressed="true">スティック</button><button type="button" id="modeCross" aria-controls="padCross" aria-pressed="false">十字ボタン</button></div>
          <div class="seg small"><button type="button" id="reset">最初から</button><button type="button" id="sound" aria-pressed="true">音 あり</button></div>
        </div>
      </div>
      <p class="keys">キーボード：矢印かWASDで移動、ZかスペースでA、XでB、Rで最初から</p>
    </section>
    <aside class="notes">
      <p class="pop"><small>店員より</small>${esc(r.pop)}</p>
      <details id="why"><summary><span class="shut">ネタバレ解説を先に読む</span><span class="open">これが起きるわけ</span></summary>
        <dl><dt>何が起きた？ <i class="kind">${KIND[r.kind]}</i></dt><dd>${esc(r.story)}。</dd><dt>なぜ起きる？ <small>（仮説）</small></dt><dd>${esc(r.why)}。</dd><dt>どう直す？</dt><dd>${esc(r.fix)}。</dd></dl>
        ${refs ? `<div class="refs"><p>近い話が出てくる資料</p><ul>${refs}</ul></div>` : '<p class="refs">この項目は、このサイト独自の題材です。</p>'}
      </details>
      <div class="more"><h2>同じ棚のゲーム</h2><ul>${[1, 2, 3, 4].map(k => rows.filter(q => q.cat === r.cat)).flatMap((l, k) => [l[(l.indexOf(r) + k + 1) % l.length]]).map(card).join('')}</ul></div>
    </aside>
  </main>` + foot;
  mark();
}
})();
