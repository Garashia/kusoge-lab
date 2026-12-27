(() => {
'use strict';
const r=window.CURRENT_CASE;if(!r||!r.play)return;
const id=+r.id, $=x=>document.getElementById(x), canvas=$('game'), logBox=$('logs');
let gl=canvas.getContext('webgl',{antialias:true,preserveDrawingBuffer:true}), ctx=null, drawCube, camera, flush=()=>{};
const colors={floor:[.14,.23,.25],grid:[.21,.34,.35],wall:[.29,.47,.48],hero:[.75,1,.23],head:[.87,1,.51],danger:[1,.25,.25],npc:[.25,.72,1],gold:[1,.72,.17],dark:[.10,.15,.18],portal:[.2,.85,.65]};
const normal=(v)=>{let n=Math.hypot(...v)||1;return v.map(x=>x/n)}, cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
if(gl){
 try{
 const vs='attribute vec3 a;attribute vec3 n;uniform vec3 center,scale,col,eye,right,up,forward;uniform float aspect;varying vec3 lit;void main(){vec3 p=center+a*scale;vec3 d=p-eye;float z=dot(d,forward);gl_Position=vec4(dot(d,right)*1.8/aspect,dot(d,up)*1.8,1.002*z-.201,z);lit=col*(.62+.38*max(dot(normalize(n),normalize(vec3(-.5,1.,.8))),0.));}';
 const fs='precision mediump float;varying vec3 lit;void main(){gl_FragColor=vec4(lit,1.);}';
 const compile=(type,src)=>{const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh};
 const prog=gl.createProgram();gl.attachShader(prog,compile(gl.VERTEX_SHADER,vs));gl.attachShader(prog,compile(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
 const vsData=[], nsData=[], faces=[[[.5,-.5,-.5],[.5,.5,-.5],[.5,.5,.5],[.5,-.5,.5],[1,0,0]],[[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5],[-.5,-.5,-.5],[-1,0,0]],[[-.5,.5,-.5],[-.5,.5,.5],[.5,.5,.5],[.5,.5,-.5],[0,1,0]],[[-.5,-.5,.5],[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[0,-1,0]],[[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5],[-.5,-.5,.5],[0,0,1]],[[-.5,-.5,-.5],[-.5,.5,-.5],[.5,.5,-.5],[.5,-.5,-.5],[0,0,-1]]];
 for(const f of faces)for(const i of [0,1,2,0,2,3]){vsData.push(...f[i]);nsData.push(...f[4]);}
 const bind=(name,arr)=>{let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);const loc=gl.getAttribLocation(prog,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);};
 bind('a',vsData);bind('n',nsData);
 const u={};for(const k of ['center','scale','col','eye','right','up','forward','aspect'])u[k]=gl.getUniformLocation(prog,k);
 gl.enable(gl.DEPTH_TEST);
 camera=(eye,target)=>{let f=normal(target.map((x,i)=>x-eye[i])),right=normal(cross(f,[0,1,0])),up=cross(right,f);gl.uniform3fv(u.eye,eye);gl.uniform3fv(u.right,right);gl.uniform3fv(u.up,up);gl.uniform3fv(u.forward,f);gl.uniform1f(u.aspect,canvas.width/canvas.height)};
 drawCube=(x,y,z,w,h,d,col)=>{gl.uniform3f(u.center,x,y,z);gl.uniform3f(u.scale,w,h,d);gl.uniform3fv(u.col,col);gl.drawArrays(gl.TRIANGLES,0,36)};
 }catch(err){$('engine').textContent='WEBGL 初期化失敗';$('external').textContent='WebGLを初期化できません。別の端末でご覧ください。';console.error(err);return}
}else{
 ctx=canvas.getContext('2d');$('engine').textContent='CANVAS / SOFTWARE 3D';
 let eye,right,up,forward,polygons=[];
 const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
 camera=(e,target)=>{eye=e;forward=normal(target.map((x,i)=>x-e[i]));right=normal(cross(forward,[0,1,0]));up=cross(right,forward);polygons=[]};
 const project=p=>{let d=p.map((x,i)=>x-eye[i]),z=dot(d,forward);if(z<=.12)return null;let f=canvas.height*.9/z;return [canvas.width/2+dot(d,right)*f,canvas.height/2-dot(d,up)*f,z]};
 const faces=[[[0,1,2,3],[0,0,-1]],[[4,7,6,5],[0,0,1]],[[0,4,5,1],[0,-1,0]],[[3,2,6,7],[0,1,0]],[[0,3,7,4],[-1,0,0]],[[1,5,6,2],[1,0,0]]];
 drawCube=(x,y,z,w,h,d,col)=>{
  let corners=[[x-w/2,y-h/2,z-d/2],[x+w/2,y-h/2,z-d/2],[x+w/2,y+h/2,z-d/2],[x-w/2,y+h/2,z-d/2],[x-w/2,y-h/2,z+d/2],[x+w/2,y-h/2,z+d/2],[x+w/2,y+h/2,z+d/2],[x-w/2,y+h/2,z+d/2]];
  for(const [idx,n] of faces){let mid=[0,1,2].map(i=>idx.reduce((sum,j)=>sum+corners[j][i],0)/4);if(dot(n,eye.map((v,i)=>v-mid[i]))<=0)continue;let points=idx.map(j=>project(corners[j]));if(points.some(p=>!p))continue;let mul=.63+.37*Math.max(0,dot(n,normal([-.5,1,.8]))),fill='rgb('+col.map(v=>Math.round(v*mul*255)).join(',')+')';let layer=(col===colors.floor?0:col===colors.grid?1:y<.075?2:3);polygons.push({points,depth:points.reduce((sum,p)=>sum+p[2],0)/4,fill,layer});}
 };
 flush=()=>{polygons.sort((a,b)=>a.layer-b.layer||b.depth-a.depth);for(const f of polygons){ctx.fillStyle=f.fill;ctx.beginPath();ctx.moveTo(f.points[0][0],f.points[0][1]);for(const p of f.points.slice(1))ctx.lineTo(p[0],p[1]);ctx.closePath();ctx.fill();}if(s.cam===2){ctx.fillStyle='#344f50';ctx.fillRect(0,0,canvas.width,canvas.height)}};

}
const label={1:'端末を起動',2:'ドアを開く',3:'処理を実行',4:'取得 → 保存 → 再開',5:'保存中に中断',6:'スイッチを押す',10:'パッチを適用',11:'床の継ぎ目へ移動',12:'出口へ進む',13:'高速で壁へ突進',14:'敵の攻撃を受ける',15:'近距離攻撃',17:'段差へ乗る',21:'移動入力を送る',22:'狭い通路へ入る',23:'視点を切替',24:'急停止',31:'敵を攻撃',32:'魔法を使う',34:'抽選する',39:'未知の扉を選ぶ',41:'障害物を設置',42:'護衛開始',44:'NPCを呼ぶ',45:'目的地へ行く',51:'メニューを切替',52:'回復メニューへ進む',59:'レースを完了',61:'描画負荷を切替',62:'FPSを切替',63:'スタッターを開始',67:'サーバー補正を受ける',71:'公開ビルドに切替',74:'処理順を入替',78:'例外経路をテスト'};
$('action').textContent=label[id]||'実験操作';
let fault=true,debug=false,keys=new Set(),s,seed=42,fps=0,frames=0,lastFrame=0,rafTime=0,acc=0,fpsTime=0,lastUpdate=0,lastLog=0;
const controls = window.createMoveControls({
  onModeChange(mode) {
    keys.clear();
    log(mode === 'stick' ? 'INPUT / STICK' : 'INPUT / D-PAD');
  }
});
function log(text){let line='['+String(s.tick).padStart(5,'0')+'] '+text;logBox.textContent=(logBox.textContent+line+'\n').split('\n').slice(-24).join('\n');logBox.scrollTop=logBox.scrollHeight;}
function say(text){s.msg=text;$('message').textContent=text;}
function ext(text,bad=false){$('external').textContent='外部監視：'+text;$('external').classList.toggle('fault',bad);$('indicator').innerHTML='<i class="dot '+(bad?'fault':'')+'"></i>GAME INSTANCE';}
function overlay(title,sub){$('overlay').innerHTML='<div><strong>'+title+'</strong><small>'+sub+'</small></div>';$('overlay').classList.add('show')}
function clearOverlay(){$('overlay').classList.remove('show');$('overlay').textContent=''}
function reset(){
 seed=42;keys.clear();controls.clear();s={tick:0,x:-4,y:0,z:2,vx:0,vz:0,vy:0,hp:100,enemyHP:60,coins:0,level:1,items:0,step:0,state:'READY',count:0,active:false,loaded:false,frozen:false,lastPing:performance.now(),queue:[],targetFps:60,cam:0,npcX:3,npcZ:2,goal:false,save:null,progress:0,menu:0,patch:false,framePhase:0,totalMoved:0,tests:0,msg:'',startTick:0};
 if(id===31)s.enemyHP=fault?600:60;
 if(id===15){s.x=0;s.z=1}
 if(id===14){s.x=-3;s.z=1}
 if(id===39)s.x=-3;
 if(id===32)s.enemyHP=100;
 logBox.textContent='';clearOverlay();ext('稼働中');say('移動または「'+label[id]+'」で現象を観測。');$('fault').textContent='不具合 '+(fault?'ON':'OFF / 修正モデル');$('fault').classList.toggle('active',fault);lastFrame=0;$('tick').textContent='0';$('state').textContent='READY';$('fps').textContent='—';log('RESET / fault='+fault);
}
function hit(n){s.hp=Math.max(0,s.hp-n);if(!s.hp){s.state='FAILED';ext('ゲーム内失敗（リセット可能）',true);}}
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function action(){
 if(s.frozen){log('入力受信：ゲーム応答なし');return}
 if(s.state==='CRASHED'||s.state==='FAILED'){say('リセットしてください。');return}
 s.count++;s.state='RUNNING';s.active=true;s.startTick=s.tick;log('ACTION '+s.count);
 switch(id){
 case 1: if(fault){s.frozen=true;s.state='FROZEN';s.lastPing=performance.now();log('更新と描画を停止');}else{say('端末起動成功。ゲーム更新継続。');s.goal=true;}break;
 case 2:s.state='LOADING';s.progress=0;say('ドアの読み込み開始');break;
 case 3:if(fault&&s.count>=3){s.state='CRASHED';overlay('SIMULATED CRASH','架空のゲームプロセスが終了しました');ext('模擬クラッシュを検出',true);}else{say('処理成功 '+s.count+'/3');s.coins+=10;}break;
 case 4:if(s.count%3===1){s.items+=3;s.level+=1;s.step++;say('装備を3個取得。もう一度押して保存。')}else if(s.count%3===2){s.save={items:s.items,step:s.step,level:s.level};say('仮想セーブ完了。もう一度押して再開。')}else{s.items=fault?0:s.save.items;s.level=fault?1:s.save.level;s.step=s.save.step;say(fault?'進行は残ったが装備が消えた！':'進行・装備とも復元成功。');}break;
 case 5:if(s.count%2===1){s.save={valid:true,items:3};s.state='SAVING';say('仮想セーブ中。もう一度押して中断。')}else{s.save.valid=!fault;s.state=fault?'INVALID':'READY';say(fault?'チェックサム不一致：仮想セーブ読込不可':'以前の保存データを安全に復元した');if(fault)ext('模擬セーブ破損',true);}break;
 case 6:s.step++;if(s.step===1){s.goal=!fault;say(fault?'Bスイッチ先行：Aがロックされました':'Bスイッチ受付、Aも使用可能');}else{say(fault?'操作可能だが出口フラグは永久に未成立':'扉が開いた');s.goal=!fault;}break;
 case 10:s.patch=true;s.step++;s.items=fault?0:5;say(fault?'パッチ後：停止修正済み／所持品消失（回帰）':'パッチ後：停止修正済み／所持品保持');break;
 case 11:s.x=0;s.z=0;s.vy=0;s.y=0;say(fault?'コライダーのない床へ…':'床の衝突判定は正常');break;
 case 12:s.x=fault?-.65:3;s.z=0;say(fault?'見えない壁に衝突':'透明な障害物なし、通過成功');break;
 case 13:s.x=fault?3:-.65;s.z=0;say(fault?'離散判定で薄い壁を通過':'swept判定が壁の手前で停止');break;
 case 14:if(fault){hit(25);say('見た目では遠いが過大な判定内：HP -25')}else say('攻撃範囲外：回避成功');break;
 case 15:if(!fault)s.enemyHP=Math.max(0,s.enemyHP-20);say(fault?'見た目上命中、衝突レイヤー不一致：ダメージ0':'命中：敵HP -20');break;
 case 17:s.x=0;s.z=0;s.vy=fault?12:2.2;say(fault?'押し戻し速度が異常に増大！':'正常な段差乗り越え');break;
 case 21:s.queue.push({due:s.tick+(fault?120:1),x:1,z:0});say(fault?'入力をバッファへ、2秒後に反映':'次の固定tickで反映');break;
 case 22:s.cam=fault?2:1;s.x=1;s.z=0;say(fault?'壁に埋まったカメラ':'カメラ位置を安全に補正');break;
 case 23:s.cam=1-s.cam;say(fault?'カメラ方向反転、入力軸も反転':'カメラ切替、移動方向の基準は維持');break;
 case 24:s.vx=4;s.vz=0;s.x=1;say(fault?'離した後も摩擦が弱く滑走':'減速して停止');break;
 case 31:s.enemyHP=Math.max(0,s.enemyHP-15);say('敵HP '+s.enemyHP+' / '+(fault?600:60));break;
 case 32:s.enemyHP=Math.max(0,s.enemyHP-(fault?1:15));say(fault?'魔法1ダメージ・通常攻撃20':'魔法15ダメージ・通常攻撃20');break;
 case 34:{let win=rand()<(fault?.15:.75);s.coins+=win?10:0;if(!win)hit(fault?20:3);say(win?'当たり！ 報酬10':'外れ：HPが減少');break;}
 case 39:if(fault){s.x=2;hit(100);say('手がかりのない即失敗トラップ')}else{s.x=2;say('危険を予告する表示：安全な扉を選択');s.goal=true;}break;
 case 41:s.npcX=2;s.npcZ=2;say(fault?'直線移動のみ：NPCが障害物に突進':'経路再探索を開始');break;
 case 42:s.npcX=4;s.npcZ=-3;say(fault?'護衛対象が危険領域へ向かう':'危険コストを加えた経路に移動');break;
 case 44:s.npcX=0;s.npcZ=0;say(fault?'NPCが出口で停止':'NPCが譲って通路を空ける');break;
 case 45:s.x=4;s.z=-3;s.goal=!fault;say(fault?'目的地到着：対象がスポーンしていない':'目的アイテムが出現！');break;
 case 51:s.menu++;if(fault){s.state='LOADING';s.progress=0;say('メニュー '+s.menu+'：毎回ロード')}else say('メニュー '+s.menu+'：即時切替');break;
 case 52:s.menu++;if(s.menu>=(fault?6:1)){s.hp=100;s.menu=0;say('回復完了。必要ステップ：'+(fault?6:1))}else say('回復メニュー階層 '+s.menu+'/6');break;
 case 59:s.x=4;s.goal=true;say(fault?'実ゴール：1位 ／ リザルト：5位':'実ゴール：1位 ／ リザルト：1位');break;
 case 61:s.targetFps=fault?(s.targetFps===8?60:8):60;say('描画のみ '+s.targetFps+' FPSに設定（固定更新は60Hz）');break;
 case 62:s.targetFps=s.targetFps===15?60:15;s.totalMoved=0;s.x=-4;say('表示FPS '+s.targetFps+'。右に移動し、移動距離を比較');break;
 case 63:s.targetFps=60;say(fault?'周期的な描画停止を注入：更新は継続':'均一な描画間隔');break;
 case 67:s.x=4;s.goal=false;say(fault?'予測位置 +4、サーバー位置 -2へ補正予定':'予測位置とサーバー状態が一致');break;
 case 71:s.goal=true;say(fault?'RELEASE: debug flag = true（開発用表示残存）':'RELEASE: debug flag = false');break;
 case 74:s.step=s.count%2;s.items=fault?(s.step?0:1):1;say('完了順 '+(s.step?'B→A':'A→B')+' ／ 所持数 '+s.items);break;
 case 78:s.tests++;s.step++;say(fault?'逆順テスト #'+s.tests+'：FAIL / 状態の前提違反':'逆順テスト #'+s.tests+'：PASS / 順序独立');break;
 }
}
function update(dt){
 if(s.frozen||s.state==='CRASHED')return;
 s.tick++;s.lastPing=performance.now();
 if(s.state==='FAILED')return;
 if(s.state==='LOADING'){
   let limit=id===2&&fault?99:100;
   s.progress=Math.min(limit,s.progress+dt*(id===51?65:55));
   overlay('LOADING '+Math.floor(s.progress)+'%','架空のアセットを読み込み中');
   if(s.progress>=100){clearOverlay();s.state='RUNNING';say('読み込み完了');s.goal=true}
   else if(s.progress>=99&&fault&&id===2){ext('ロードが完了しません（疑似）',true);s.state='WAITING';}
 }
 if(s.state==='WAITING')return;
 if(s.state==='SAVING')return;
 if(s.state==='RUNNING'&&id===67&&s.active&&s.tick-s.startTick>90){if(fault){s.x=-2;say('サーバーの位置へ巻き戻し');}else say('同期確定');s.active=false}
 let dx=(keys.has('ArrowRight')||keys.has('d')?1:0)-(keys.has('ArrowLeft')||keys.has('a')?1:0),dz=(keys.has('ArrowDown')||keys.has('s')?1:0)-(keys.has('ArrowUp')||keys.has('w')?1:0);
 const [padX,padZ]=controls.read();
 dx+=padX; dz+=padZ;
 const length=Math.max(1,Math.hypot(dx,dz));
 dx/=length; dz/=length;
 if(id===23&&fault&&s.cam){dx=-dx;dz=-dz;}
 let speed=id===62&&fault?3.4*s.targetFps/60:3.4;
 if(id===21&&fault){if((dx||dz)&&s.tick%12===0)s.queue.push({due:s.tick+120,x:dx*.65,z:dz*.65});dx=dz=0;}
 if(id===24&&s.active&&!dx&&!dz){s.vx*=Math.pow(fault?.985:.74,dt*60);s.vz*=Math.pow(fault?.985:.74,dt*60);}
 else{s.vx=dx*speed;s.vz=dz*speed;}
 let oldX=s.x;s.x+=s.vx*dt;s.z+=s.vz*dt;
 if((id===12&&fault||id===13&&!fault)&&oldX<-.65&&s.x>-.65&&Math.abs(s.z)<4)s.x=-.65;
 if(id===44&&fault&&Math.abs(s.x)<.7&&Math.abs(s.z)<.8)s.x=oldX;
 for(const q of s.queue.filter(q=>q.due<=s.tick)){s.x+=q.x;s.z+=q.z;log('INPUT APPLY')}
 s.queue=s.queue.filter(q=>q.due>s.tick);
 s.totalMoved+=Math.abs(s.x-oldX);
 if(id===24&&fault&&s.active&&s.x>5){s.vy-=9.8*dt;s.y+=s.vy*dt;if(s.y < -4){hit(100);say('滑りすぎて足場の外に落下');}}
 s.x=Math.max(-6,Math.min(6,s.x));s.z=Math.max(-5,Math.min(5,s.z));
 if(id===11&&fault&&Math.abs(s.x)<.7&&Math.abs(s.z)<2){s.vy-=9.8*dt;s.y+=s.vy*dt;if(s.y< -5){s.y=-5;hit(100);say('床抜け：奈落へ落下')}}
 else if(id===17&&(s.y>0||s.vy>0)){s.vy-=9.8*dt;s.y=Math.max(0,s.y+s.vy*dt);if(!s.y)s.vy=0;}
 if(id===41&&s.active){s.npcX=Math.max(fault?.8:-3,s.npcX-dt*1.6);if(!fault)s.npcZ=3.5;}
 if(id===42&&s.active){s.npcX=Math.max(-2,s.npcX-dt*1.3);s.npcZ=fault?-3:3;if(fault&&s.npcX<1){s.active=false;say('護衛対象が危険領域で失敗');s.state='FAILED';}}
 if(id===44&&!fault&&s.active)s.npcZ=Math.min(3,s.npcZ+dt*2);
}
function resize(){
 const ratio=Math.min(devicePixelRatio||1,1.6),w=Math.max(1,Math.round(canvas.clientWidth*ratio)),h=Math.max(1,Math.round(canvas.clientHeight*ratio));
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
}
function render(){
 if(s.frozen||s.state==='CRASHED')return;
 resize();
 if(gl){gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(.042,.077,.088,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);camera(s.cam===2?[.3,.8,.08]:s.cam?[ -9,10,-13]:[9,10,13],[0,0,0]);}
 else{ctx.fillStyle='#0a171c';ctx.fillRect(0,0,canvas.width,canvas.height);camera(s.cam?[ -9,10,-13]:[9,10,13],[0,0,0]);}
 const box=drawCube, c=colors;
 if(id===11&&fault){box(-3.5,-.23,0,6,.45,12,c.floor);box(3.5,-.23,0,6,.45,12,c.floor);box(0,-.23,4,1,.45,4,c.floor);box(0,-.23,-4,1,.45,4,c.floor)}
 else box(0,-.23,0,13,.45,12,c.floor);
 for(let n=-6;n<=6;n++){if(!(id===11&&fault&&n===0))box(n,.002,0,.018,.014,12,c.grid);if(id!==11||!fault)box(0,.002,n,13,.014,.018,c.grid)}
 for(const side of [-1,1])box(side*6.65,.25,0,.28,.5,12,c.dark);
 box(0,.25,-6.15,13,.5,.28,c.dark);
 // laboratory target and geometry vary per specimen
 if([12,13,22,41,44,6].includes(id)){
  if(id===12){if(debug&&fault)box(0,.9,0,.12,1.8,8,c.danger)}
  else if(id===13)box(0,1,0,.12,2,8,c.wall);
  else if(id===22){box(0,1.6,-.3,4,3.2,.44,c.wall);box(2,1.4,1,.44,2.8,4,c.wall)}
  else if(id===44){box(-2,1,0,3,2,.5,c.wall);box(2,1,0,3,2,.5,c.wall)}
  else if(id===41){box(0,.8,1,.6,1.6,4,c.wall)}
  else{box(0,1,0,1,2,4,s.goal?c.portal:c.wall);}
 }
 if(id===17)box(0,.25,0,1,.5,1,c.wall);
 if([14,15,31,32].includes(id)){
  avatar(1,0,0,c.danger);box(1,1.95,0,1.25*(s.enemyHP/(id===31&&fault?600:id===32?100:60)),.09,.12,c.danger);
  if(debug||id===14&&s.active){let wide=id===14&&fault?8:1.6;box(1,.025,0,wide,.045,wide,[.56,.17,.20]);}
 }
 if([41,42,44].includes(id))avatar(s.npcX,0,s.npcZ,c.npc);
 if(id===42||id===39)box(1,.026,-3,4,.05,3,c.danger);
 if(id===45&&s.goal)box(4,.6,-3,.6,.6,.6,c.gold);
 if([4,5,10].includes(id)){for(let i=0;i<Math.min(s.items,8);i++)box(-3+i*.7,.35,-4,.5,.7,.5,c.gold);}
 if([1,2,3,6,51,52,71,74,78].includes(id)){box(4,.65,-3,1.7,1.3,1,c.wall);box(4,1.13,-2.48,1.2,.35,.06,s.goal?c.portal:s.active&&fault?c.danger:c.gold)}
 if(id===59){for(let i=-5;i<=5;i++)box(4,.06,i,.55,.06,.55,i%2?c.head:c.dark);}
 if(id===67)box(-2,.04,2,1.2,.05,1.2,c.npc);
 if(id===24)box(5,.05,2,2,.1,2,c.danger);
 avatar(s.x,s.y,s.z,c.hero);
 if(debug){box(s.x,.035+s.y,s.z,1.15,.045,1.15,c.gold);} flush();
 $('hud').textContent='HP '+s.hp+'   /   ITEMS '+s.items+'\nX '+s.x.toFixed(1)+'  Z '+s.z.toFixed(1)+(id===62?'\nDIST '+s.totalMoved.toFixed(2):'')+(id===71&&s.goal&&fault?'\nDEBUG BUILD // CHEAT MENU':'');
 function avatar(x,y,z,col){box(x,y+.47,z,.66,.94,.66,col);box(x,y+1.18,z,.64,.51,.64,col);box(x-.16,y+1.21,z+.33,.09,.08,.04,c.dark);box(x+.16,y+1.21,z+.33,.09,.08,.04,c.dark);}
}
function loop(time){
 let elapsed=rafTime?Math.min((time-rafTime)/1000,.1):0;rafTime=time;acc+=elapsed;
 while(acc>=1/60){update(1/60);acc-=1/60;}
 let skip=id===63&&fault&&s.active&&s.tick%120>95;
 if(!s.frozen&&!skip&&time-lastFrame>=1000/s.targetFps-2){render();lastFrame=time;frames++;}
 if(time-fpsTime>=600){fps=Math.round(frames*1000/(time-fpsTime||1));frames=0;fpsTime=time;$('fps').textContent=s.frozen?'0':fps;$('tick').textContent=s.tick;$('state').textContent=s.state;}
 if(s.frozen&&time-s.lastPing>800&&$('external').textContent.indexOf('フリーズしました')===-1){ext('フリーズしました（疑似）— ゲーム画面のみ停止。ページは操作できます。',true);log('WATCHDOG timeout: no game tick');}
 requestAnimationFrame(loop);
}
$('action').addEventListener('click',action);
$('reset').addEventListener('click',reset);
$('fault').addEventListener('click',()=>{fault=!fault;reset()});
$('debug').addEventListener('click',()=>{debug=!debug;$('debug').classList.toggle('active',debug);log('DEBUG '+debug)});
if(id===32){let b=document.createElement('button');b.className='btn';b.textContent='通常攻撃';b.onclick=()=>{s.enemyHP=Math.max(0,s.enemyHP-20);say('通常攻撃20ダメージ：敵HP '+s.enemyHP);log('NORMAL_ATTACK')};$('action').after(b)}
window.addEventListener('keydown',e=>{if(['INPUT','SELECT','TEXTAREA','BUTTON'].includes(document.activeElement?.tagName)&&e.code==='Space')return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','KeyW','KeyA','KeyS','KeyD'].includes(e.code)){e.preventDefault();if(e.code==='Space'){if(!e.repeat)action()}else keys.add(e.key.toLowerCase().length===1?e.key.toLowerCase():e.key)}});
window.addEventListener('keyup',e=>{keys.delete(e.key);keys.delete(e.key.toLowerCase())});window.addEventListener('blur',()=>keys.clear());
window.addEventListener('pagehide',()=>keys.clear());
document.addEventListener('visibilitychange',()=>{if(document.hidden)keys.clear()});
reset();requestAnimationFrame(loop);
})();
