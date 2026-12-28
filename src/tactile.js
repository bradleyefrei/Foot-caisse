// ===== Commandes tactiles : un stick flottant à gauche, des boutons à droite (le pouce peut glisser de l'un à l'autre) =====
const TC={on:false,x:0,y:0,b:{},tap:0,k:0,auto:window.FCTAC===undefined?matchMedia('(pointer:coarse)').matches:!!window.FCTAC};
const TCB=[['g','Gaz','Gas'],['b','Turbo','Boost'],['j','Saut','Jump'],['f','Frein','Brake'],['r','Dérape','Drift'],['p','★','★']];
const tcEl=document.createElement('div');tcEl.id='tc';tcEl.setAttribute('aria-hidden','true');
tcEl.innerHTML="<div class='zg'></div><div class='zd'></div><div class='sk'><i></i></div>"+TCB.map(b=>`<span class='k ${b[0]}'></span>`).join('')+"<p class='rot'></p>";
document.getElementById('wrap').appendChild(tcEl);
function tcLang(){const en=S.lang==='en';tcEl.querySelectorAll('.k').forEach((e,i)=>e.textContent=TCB[i][en?2:1]);tcEl.querySelector('.rot').textContent=en?'Turn your phone sideways to play':'Tourne ton téléphone pour jouer'}
function tcSet(v){if(TC.on===v)return;TC.on=v;document.body.classList.toggle('tc',v);tcFree();resize.k=''}
function tcFree(){TC.x=TC.y=0;tcSk.removeAttribute('style');tcKn.style.transform='';TC.b={};tcP.clear();tcShow()}
const tcP=new Map(),tcSk=tcEl.querySelector('.sk'),tcKn=tcSk.firstChild,tcKs=[...tcEl.querySelectorAll('.k')];
function tcShow(){tcKs.forEach((e,i)=>e.classList.toggle('on',!!TC.b[TCB[i][0]]))}
function tcCalc(){
  const n={};let s=null;tcP.forEach(p=>{if(p.g)s=p;else tcKs.forEach((e,i)=>{const q=p.q[i];if(q&&Math.hypot(p.x-q[0],p.y-q[1])<q[2]*1.18)n[TCB[i][0]]=true})});
  if(s){const R=s.r,dx=(s.x-s.x0)/R,dy=(s.y-s.y0)/R,l=Math.max(1,Math.hypot(dx,dy)),z=v=>Math.abs(v)<.12?0:Math.sign(v)*(Math.abs(v)-.12)/.88;TC.x=z(dx/l);TC.y=z(dy/l);tcKn.style.transform=`translate(${dx/l*R}px,${dy/l*R}px)`}else{TC.x=TC.y=0;tcKn.style.transform='';tcSk.removeAttribute('style')}
  TC.b=n;tcShow();
}
tcEl.addEventListener('pointerdown',e=>{
  const w=tcEl.getBoundingClientRect(),g=e.target.className==='zg';e.preventDefault();ac();TC.tap=performance.now()+120;
  const p={g,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,r:Math.max(38,Math.min(70,w.height*.15)),q:tcKs.map(k=>{const r=k.getBoundingClientRect();return r.width?[r.left+r.width/2,r.top+r.height/2,r.width/2]:null})};
  if(g){tcSk.style.left=e.clientX-w.left+'px';tcSk.style.top=e.clientY-w.top+'px';tcSk.style.bottom='auto'}
  tcP.set(e.pointerId,p);try{e.target.setPointerCapture(e.pointerId)}catch(x){}tcCalc();
});
tcEl.addEventListener('pointermove',e=>{const p=tcP.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;tcCalc()});
for(const t of['pointerup','pointercancel','lostpointercapture'])tcEl.addEventListener(t,e=>{if(tcP.delete(e.pointerId))tcCalc()});
addEventListener('blur',()=>tcFree());
addEventListener('pointerdown',e=>{if(e.pointerType==='touch')tcSet(true)},true);
addEventListener('keydown',e=>{if(!/^(INPUT|SELECT|TEXTAREA)$/.test(e.target&&e.target.tagName||''))tcSet(false)},true);
// Plein écran et paysage au lancement d'un match : refusé par certains téléphones, sans conséquence.
function tcFull(){if(!TC.on||PORTAIL==='crazygames'||document.fullscreenElement)return;const e=document.getElementById('wrap');try{if(e.requestFullscreen)e.requestFullscreen().then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{})}catch(x){}}
if(TC.auto)tcSet(true);
