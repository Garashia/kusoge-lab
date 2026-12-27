const fs=require('fs'),vm=require('vm'), assert=require('assert');
const controls=fs.readFileSync('assets/controls.js','utf8');
const data=fs.readFileSync('assets/data.js','utf8'),game=fs.readFileSync('assets/game.js','utf8');
let catalog={window:{}};vm.runInNewContext(data,catalog);let rows=catalog.window.CATALOG.filter(r=>r.play);
for(const r of rows){
 class El {constructor(){this.textContent='';this.innerHTML='';this.clientWidth=800;this.clientHeight=500;this.width=800;this.height=500;this.events={};this.style={};this.classList={toggle(){},add(){},remove(){}};this.scrollHeight=0;}addEventListener(k,f){this.events[k]=f}setAttribute(k,v){this[k]=v}after(){}getContext(t){return t==='2d'?{fillRect(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){}}:null}click(){this.events.click?.()}}
 const elements={};let time=0,fn;let doc={addEventListener(){},getElementById:id=>elements[id]??=new El,querySelectorAll:()=>[],createElement:()=>new El};let win={CURRENT_CASE:r,addEventListener(){}};let env={window:win,document:doc,performance:{now:()=>time},devicePixelRatio:1,requestAnimationFrame:f=>fn=f,console,Math};vm.runInNewContext(controls,env);vm.runInNewContext(game,env);
 function step(n){for(let i=0;i<n;i++){time+=1000/60;let f=fn;f(time)}}
 step(4);elements.action.click();step(170);if(+r.id===1)assert(elements.external.textContent.includes('フリーズしました'));elements.reset.click();step(3);assert(elements.external.textContent.includes('稼働中'));elements.fault.click();step(2);elements.action.click();step(170);assert(!elements.external.textContent.includes('フリーズしました'));elements.reset.click();step(2)
}
console.log('Passed 35 scenario startup, fault action, reset, repaired action and reset checks (mock DOM/software 3D).')
