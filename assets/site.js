(() => {
const app=document.querySelector('#app'),root=app.dataset.root,cat=window.CATEGORIES,rows=window.CATALOG;
const esc=(s)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nav=()=>'<header class="wrap"><nav class="nav"><a href="'+root+'" class="brand"><span class="mark">!</span>KUSOGE LAB</a><div class="nav-right"><a href="'+root+'#catalog">標本一覧</a><a href="https://github.com/Garashia/kusoge-lab/blob/main/ARUARU.md">調査台帳 ↗</a><a href="https://github.com/Garashia/kusoge-lab">GitHub ↗</a></div></nav></header>';
const foot=()=>'<footer class="footer"><p>各標本は架空のゲームを用いた現象モデルです。実在作品の評価や原因を断定するものではありません。調査資料は台帳をご覧ください。</p><a href="https://github.com/Garashia/kusoge-lab">SOURCE / GITHUB ↗</a></footer>';
const href=r=>root+'lab/'+r.slug+'/';
const sourceLinks={K1:['KOTY 据置 2010 次点','https://koty.wiki/2010RU'],K2:['KOTY 携帯 2010 総評','https://handy.koty.wiki/2010GC'],K3:['KOTY 据置 2010 総評','https://koty.wiki/2010GC'],K4:['KOTY 据置 2015 大賞','https://koty.wiki/2015GP'],K5:['KOTY 据置 2014 総評','https://koty.wiki/2014GC'],G1:['ゲームカタログ 任天堂据置','https://w.atwiki.jp/gcmatome/pages/2599.html'],G2:['ゲームカタログ ソニー据置','https://w.atwiki.jp/gcmatome/pages/2600.html'],G3:['ゲームカタログ 判定の定義','https://w.atwiki.jp/gcmatome/pages/9090.html'],T1:['Unity 物理演算の最適化','https://docs.unity3d.com/jp/current/Manual/physics-optimization.html']};
if(!app.dataset.case){
 app.innerHTML=nav()+'<div class="wrap"><section class="hero"><div><div class="eyebrow">Interactive failure archive / v0.1</div><h1>クソゲー<br><span>観測研究所.</span></h1><p>バグから仕様まで。ゲームに潜む困った現象を、触って・壊して・直して観測する実験図鑑。</p><div class="stats"><div><strong>80</strong><small>収録標本</small></div><div><strong>'+rows.filter(r=>r.play).length+'</strong><small>体験可能</small></div><div><strong>08</strong><small>カテゴリ</small></div></div></div><div class="hero-art" aria-hidden="true"><div class="ring"></div><div class="ring"></div><span class="cross tl">+ FIELD OBSERVATION</span><span class="cross br">FAULT / REPRODUCIBLE +</span><div class="cube">!</div><span class="label">SYSTEM UNDER TEST</span></div></section><section class="panel" id="catalog"><div class="sectionline"><h2>標本一覧</h2><span class="count" id="count"></span></div><div class="filters"><input id="search" class="search" placeholder="現象・再現条件・IDを検索" aria-label="検索"><select id="kind" aria-label="種別"><option value="">すべての種別</option>'+['BUG','SPEC','MIX','DEV'].map(x=>'<option>'+x+'</option>').join('')+'</select><select id="play" aria-label="実装状況"><option value="">すべての実装状況</option><option value="yes">体験可能</option><option value="no">設計中</option></select></div><div class="chips" id="chips"></div><div class="grid" id="grid"></div></section>'+foot()+'</div>';
 let sel=-1;
 const chips=document.querySelector('#chips'),grid=document.querySelector('#grid'),search=document.querySelector('#search'),kind=document.querySelector('#kind'),play=document.querySelector('#play');
 function render(){const q=search.value.toLowerCase().trim();const matching=rows.filter(r=>(sel===-1||r.cat===sel)&&(!q||JSON.stringify(r).toLowerCase().includes(q))&&(!kind.value||kind.value===r.kind)&&(!play.value||(play.value==='yes')===r.play));document.querySelector('#count').textContent=matching.length+' / '+rows.length+' CASES';grid.innerHTML=matching.map(r=>'<a class="item" href="'+href(r)+'"><div class="meta"><span>CASE '+r.id+'</span><span class="pill '+(!r.play?'wait':'')+'">'+(r.play?'PLAYABLE':'設計中')+'</span><span>'+r.kind+'</span></div><h3>'+esc(r.title)+'</h3><p>'+esc(r.trigger)+'</p><div class="bottom"><span>'+esc(cat[r.cat])+'</span><span class="arrow">↗</span></div></a>').join('')||'<p class="muted">該当する標本がありません。</p>';}
 chips.innerHTML=['すべて',...cat].map((c,i)=>'<button class="chip '+(i===0?'active':'')+'" data-cat="'+(i-1)+'">'+esc(c)+'</button>').join('');
 chips.addEventListener('click',e=>{if(e.target.matches('button')){sel=Number(e.target.dataset.cat);chips.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===e.target));render();}});
 [search,kind,play].forEach(x=>x.addEventListener('input',render));render();
}else{
 const r=rows.find(x=>x.id===app.dataset.case);window.CURRENT_CASE=r;
 const i=rows.indexOf(r);
 const src=Object.keys(sourceLinks).filter(k=>r.source.includes(k)).map(k=>'<p><a href="'+sourceLinks[k][1]+'">'+sourceLinks[k][0]+' ↗</a></p>').join('');
const controller = `
  <div class="control-deck">
    <div class="move-surface">
      <div id="stick" role="group" aria-label="移動スティック" aria-describedby="stickHelp">
        <span aria-hidden="true" class="bearing"></span>
        <span aria-hidden="true" id="stickKnob"></span>
      </div>
      <div id="padCross" role="group" aria-label="移動用十字ボタン" hidden>
        <button data-key="ArrowUp" aria-label="上に移動">↑</button>
        <button data-key="ArrowLeft" aria-label="左に移動">←</button>
        <button data-key="ArrowRight" aria-label="右に移動">→</button>
        <button data-key="ArrowDown" aria-label="下に移動">↓</button>
      </div>
    </div>
    <div class="move-options">
      <div class="mode-toggle" role="group" aria-label="移動方法">
        <button id="modeStick" aria-controls="stick" aria-pressed="true">スティック</button>
        <button id="modeCross" aria-controls="padCross" aria-pressed="false">十字ボタン</button>
      </div>
      <div class="move-hints">
        <span id="stickHelp">倒す方向と深さで移動</span>
        <span id="crossHelp">矢印を長押しして移動</span>
        <small>WASD・矢印で移動 ／ Spaceで実験操作</small>
      </div>
    </div>
    <div class="experiment-actions">
      <button class="btn primary" id="action">実験操作</button>
    </div>
  </div>
  <div class="tools">
    <button class="btn" id="fault">不具合 ON</button>
    <button class="btn" id="reset">リセット</button>
    <button class="btn" id="debug">判定表示</button>
  </div>`;
 app.innerHTML=nav()+'<div class="wrap"><a class="back" href="'+root+'#catalog">← 標本一覧</a><div class="eyebrow">CASE '+r.id+' / '+r.kind+' / '+esc(cat[r.cat])+'</div><div class="case-head"><div><h1 class="case-title">'+esc(r.title)+'</h1><p>'+esc(r.trigger)+'</p></div><div class="case-nav">'+(i?'<a href="'+href(rows[i-1])+'">← 前</a>':'')+(i<rows.length-1?'<a href="'+href(rows[i+1])+'">次 →</a>':'')+'</div></div><div class="lab-layout"><div>'+ (r.play?'<section class="console"><div class="console-top"><span id="indicator"><i class="dot"></i>GAME INSTANCE</span><span id="engine">WEBGL / SIMULATOR</span></div><div class="screen"><canvas id="game" aria-label="ゲーム画面"></canvas><div class="hud" id="hud"></div><div class="msg" id="message">操作して現象を観測してください。</div><div class="overlay" id="overlay"></div></div><div class="external" id="external" role="status">外部監視：稼働中</div>'+controller+'</section>':'<div class="pending"><h2>実験モデル設計中</h2><p>症状・仮説・比較方法を台帳に収録済み。<br>体験可能な実験は一覧から絞り込めます。</p><a class="btn" href="'+root+'#catalog">実験一覧に戻る</a></div>')+'</div><aside class="side"><section class="side-card"><h2>再現手順</h2><p>'+esc(r.trigger)+'</p></section><section class="side-card"><h2>開発者視点 / 仮説</h2><p>'+esc(r.dev)+'</p></section>'+(r.play?'<section class="side-card"><h2>テレメトリ</h2><div class="telemetry"><div>FIXED TICK<b id="tick">0</b></div><div>RENDER FPS<b id="fps">—</b></div><div>STATE<b id="state">READY</b></div><div>SEED<b>42</b></div></div><div class="logs" id="logs" aria-label="操作ログ"></div></section>':'')+'<section class="side-card links"><h2>参照資料</h2>'+(src||'<p>独自の実験候補（直接対応する実作品例は未確認）。</p>')+'<p class="footnote">コミュニティ記録を抽象化した架空の再現。技術原因は仮説です。</p></section></aside></div>'+foot()+'</div>';
}
})();
