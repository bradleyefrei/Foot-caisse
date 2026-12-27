// Test de manette.js avec des manettes simulées. À lancer dans la console d'une page servie en local :
// await (0,eval)(await (await fetch('src/test-manette.js')).text())
(async()=>{
const src=await (await fetch('src/manette.js')).text(),KEY='manettes-v1',keep=localStorage.getItem(KEY),out={};
let P=null,tk;const g0=navigator.getGamepads,f0=document.hasFocus;navigator.getGamepads=()=>[P];document.hasFocus=()=>true;
const fresh=()=>{const M=new Function('setInterval',src+';return Manette')(f=>{tk=f});M.init({});return M};
const mk=(id,ax,n,mapping='')=>({id,mapping,index:0,connected:true,axes:[...ax],buttons:Array.from({length:n},()=>({pressed:false,value:0}))});
const run=(n=10)=>{for(let i=0;i<n;i++)tk()};
const set=(rest,o,on)=>{o.b.forEach(i=>P.buttons[i]={pressed:on,value:on?1:0});for(const i in o.a)P.axes[i]=on?o.a[i]:rest[i]};
const act=(rest,o)=>{set(rest,o,true);run(5);set(rest,o,false);run(12)};
const b=(...x)=>({b:x,a:{}}),a=(i,v)=>({b:[],a:{[i]:v}}),el=s=>document.querySelector('#mnt '+s),q=()=>el('.q')?.textContent,h=()=>el('.h')?.textContent,click=k=>el(`[data-a=${k}]`).click();
const EXP=['ax0','ax1','U','D','L','R','ax2','ax3','bas','droite','gauche','haut','L1','R1','L2','R2','Select','Start','L3','R3'];
const names=['bas','droite','gauche','haut','L1','R1','L2','R2','Select','Start','L3','R3','U','D','L','R'];
const read=(M,rest,o)=>{set(rest,o,true);const p=M.pads()[0];set(rest,o,false);return[...p.buttons.map((x,i)=>x.pressed?names[i]||'b'+i:0).filter(Boolean),...p.axes.map((v,i)=>v>.5?'ax'+i:v<-.5?'-ax'+i:0).filter(Boolean)].join('+')};
function full(name,rest,acts,n,init,mapping){
  localStorage.removeItem(KEY);P=mk(name,init||rest,n,mapping);let M=fresh();run(20);const ouvert=M.ouvert,muet=M.pads().length===0;
  if(!ouvert){out[name]='PAS OUVERT';return}run(20);
  for(const o of acts){if(o)act(rest,o);else click('skip')}
  if(!/Essaie/.test(q())){out[name]=['BLOQUE',q(),h()];click('later');return}
  click('ok');M=fresh();run(30);const redemande=M.ouvert;if(redemande)click('later');
  const faux=acts.map((o,k)=>{if(!o)return 0;const r=read(M,rest,o);return r===EXP[k]?0:EXP[k]+' lu '+r}).filter(Boolean);
  out[name]={ouvert,muet,redemande,repos:read(M,rest,b()),faux};
}
const H={u:-1,r:-.4286,d:.1429,l:.7143},hr=3.2857;
full('USB generique',[0,0,0,0,0,0,0,0,0,hr],[a(0,1),a(1,1),a(9,H.u),a(9,H.d),a(9,H.l),a(9,H.r),a(2,1),a(5,1),b(2),b(1),b(3),b(0),b(4),b(5),b(6),b(7),b(8),null,b(10),b(11)],12,[0,0,0,0,0,0,0,0,0,0]);
full('Xbox',[.02,-.03,0,0],[a(0,1),a(1,1),b(12),b(13),b(14),b(15),a(2,1),a(3,1),b(0),b(1),b(2),b(3),b(4),b(5),b(6),b(7),b(8),b(9),b(10),b(11)],17,null,'standard');
const gx=[a(0,1),a(1,1),a(7,-1),a(7,1),a(6,-1),a(6,1),a(3,1),a(4,1),b(0),b(1),b(2),b(3),b(4),b(5),a(2,1),a(5,1),b(6),b(7),b(9),b(10)];
full('Gachettes en axes',[0,0,-1,0,0,-1,0,0],gx,11);
full('Gachettes en axes, repos inconnu',[0,0,-1,0,0,-1,0,0],gx,11,[0,0,0,0,0,0,0,0]);
full('Retro sans stick',[0,0],[null,null,a(1,-1),a(1,1),a(0,-1),a(0,1),null,null,b(2),b(1),b(3),b(0),b(4),b(5),null,null,b(8),b(9),null,null],10);
localStorage.removeItem(KEY);P=mk('Erreurs',[0,0,0,0,0,0,0,0,0,hr],12);let M=fresh();run(40);const R=P.axes.slice(),e=[];
act(R,a(0,1));act(R,a(1,1));act(R,a(1,-1));e.push(q()+' / '+h());act(R,a(9,H.u));act(R,a(9,H.u));e.push(q()+' / '+h());act(R,a(9,H.d));act(R,a(9,H.l));act(R,a(9,H.r));act(R,b(1));e.push(q()+' / '+h());click('back');e.push(q());click('later');run(40);e.push('rouvert après « Plus tard » : '+M.ouvert);out.erreurs=e;
localStorage.setItem(KEY,'{casse');M=fresh();run(20);out.sauvegardeCassee=M.ouvert?'redemande, ok':'ERREUR';if(M.ouvert)click('later');
if(keep===null)localStorage.removeItem(KEY);else localStorage.setItem(KEY,keep);navigator.getGamepads=g0;document.hasFocus=f0;return out})()
