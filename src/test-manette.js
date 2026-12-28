// Test de manette.js avec des manettes simulées. À lancer dans la console d'une page servie en local :
// await (0,eval)(await (await fetch('src/test-manette.js')).text())
(async()=>{
const src=await (await fetch('src/manette.js')).text(),KEY='manettes-v1',KA='manettes-actions-v1',keepA=localStorage.getItem('manettes-actions-v1'),keep=localStorage.getItem(KEY),out={};
let P=null,tk;const g0=navigator.getGamepads,f0=document.hasFocus;navigator.getGamepads=()=>[P];document.hasFocus=()=>true;
const fresh=(o={})=>{const M=new Function('setInterval',src+';return Manette')(f=>{tk=f});M.init(o);return M};
const mk=(id,ax,n,mapping='')=>({id,mapping,index:0,connected:true,axes:[...ax],buttons:Array.from({length:n},()=>({pressed:false,value:0}))});
const run=(n=10)=>{for(let i=0;i<n;i++)tk()};
const set=(rest,o,on)=>{o.b.forEach(i=>P.buttons[i]={pressed:on,value:on?1:0});for(const i in o.a)P.axes[i]=on?o.a[i]:rest[i]};
const act=(rest,o)=>{set(rest,o,true);run(5);set(rest,o,false);run(12)};
const b=(...x)=>({b:x,a:{}}),a=(i,v)=>({b:[],a:{[i]:v}}),el=s=>document.querySelector('#mnt '+s),q=()=>el('.q')?.textContent,h=()=>el('.h')?.textContent,click=k=>el(`[data-a=${k}]`).click();
const EXP=['ax0','ax1','U','D','L','R','ax2','ax3','bas','droite','gauche','haut','L1','R1','L2','R2','Select','Start','L3','R3'];
const LAB=[...src.matchAll(/\['\w\w?','([^']+)','[^']+'\]/g)].map(m=>m[1]).slice(0,20);
const names=['bas','droite','gauche','haut','L1','R1','L2','R2','Select','Start','L3','R3','U','D','L','R'];
const read=(M,rest,o)=>{set(rest,o,true);const p=M.pads()[0];set(rest,o,false);return[...p.buttons.map((x,i)=>x.pressed?names[i]||'b'+i:0).filter(Boolean),...p.axes.map((v,i)=>v>.5?'ax'+i:v<-.5?'-ax'+i:0).filter(Boolean)].join('+')};
function full(name,rest,acts,n,init,mapping){
  localStorage.removeItem(KEY);P=mk(name,init||rest,n,mapping);let M=fresh();run(20);const ouvert=M.ouvert,muet=M.pads().length===0;
  if(!ouvert){out[name]='PAS OUVERT';return}run(20);
  let et=0;for(const[k,o]of acts.entries()){if(q()!==LAB[k])continue;et++;if(o)act(rest,o);else click('skip')}
  if(!/Essaie/.test(q())){out[name]=['BLOQUE',q(),h()];click('later');return}
  click('ok');M=fresh();run(30);const redemande=M.ouvert;if(redemande)click('later');
  const faux=acts.map((o,k)=>{if(!o)return 0;const r=read(M,rest,o);return r===EXP[k]?0:EXP[k]+' lu '+r}).filter(Boolean);
  out[name]={etapes:et,ouvert,muet,redemande,repos:read(M,rest,b()),faux};
}
const H={u:-1,r:-.4286,d:.1429,l:.7143},hr=3.2857;
full('USB generique',[0,0,0,0,0,0,0,0,0,hr],[a(0,1),a(1,1),a(9,H.u),a(9,H.d),a(9,H.l),a(9,H.r),a(2,1),a(5,1),b(2),b(1),b(3),b(0),b(4),b(5),b(6),b(7),b(8),null,b(10),b(11)],12,[0,0,0,0,0,0,0,0,0,0]);
full('Xbox',[.02,-.03,0,0],[a(0,1),a(1,1),b(12),b(13),b(14),b(15),a(2,1),a(3,1),b(0),b(1),b(2),b(3),b(4),b(5),b(6),b(7),b(8),b(9),b(10),b(11)],17,null,'standard');
const gx=[a(0,1),a(1,1),a(7,-1),a(7,1),a(6,-1),a(6,1),a(3,1),a(4,1),b(0),b(1),b(2),b(3),b(4),b(5),a(2,1),a(5,1),b(6),b(7),b(9),b(10)];
full('Gachettes en axes',[0,0,-1,0,0,-1,0,0],gx,11);
full('Gachettes en axes, repos inconnu',[0,0,-1,0,0,-1,0,0],gx,11,[0,0,0,0,0,0,0,0]);
full('Retro sans stick',[0,0],[null,null,a(1,-1),a(1,1),a(0,-1),a(0,1),null,null,b(2),b(1),b(3),b(0),b(4),b(5),null,null,b(8),b(9),null,null],10);
localStorage.removeItem(KEY);P=mk('Erreurs',[0,0,0,0,0,0,0,0,0,hr],12);let M=fresh();run(40);const R=P.axes.slice(),e=[];
act(R,a(0,1));act(R,a(1,1));act(R,a(1,-1));e.push(q()+' / '+h());act(R,a(9,H.u));act(R,a(9,H.u));e.push(q()+' / '+h());act(R,b(1));e.push(q()+' / '+h());click('back');e.push(q());click('later');run(40);e.push('rouvert après « Plus tard » : '+M.ouvert);out.erreurs=e;
localStorage.setItem(KEY,'{casse');M=fresh();run(20);out.sauvegardeCassee=M.ouvert?'redemande, ok':'ERREUR';if(M.ouvert)click('later');
// choix des actions
localStorage.removeItem(KEY);localStorage.removeItem(KA);let recu=null;const J={jeu:'t',actions:()=>[{id:'gaz',fr:'Accélérer',def:[7],requis:true},{id:'saut',fr:'Saut',def:[0],requis:true},{id:'turbo',fr:'Turbo',def:[1]},{id:'derap',fr:'Dérapage',def:[2,4]},{id:'klaxon',fr:'Klaxon',def:[10]},{id:'pause',fr:'Pause',def:[9]}],choix:m=>recu=m};
const Z=[0,0,0,0],u=[];P=mk('Pad std',Z,17,'standard');M=fresh(J);run(20);u.push(q());act(Z,b(7));u.push(q());act(Z,b(1));u.push(q()+' / '+h());act(Z,b(1));u.push('doublon : '+q()+' / '+h());act(Z,b(3));u.push(q()+' / '+h());click('keep');click('none');click('back');u.push('retour : '+q());click('rest');u.push(q());
set(Z,b(3),true);run(2);u.push(h());set(Z,b(3),false);run(2);document.querySelectorAll('#mnt .l button')[1].click();u.push('changer : '+q());run(2);act(Z,b(0));u.push(q());click('ok');out.actions={etapes:u,recu,memorise:M.choix()};M=fresh(J);run(30);out.actions.redemande=M.ouvert;if(M.ouvert)click('later');
M=fresh({...J,jeu:'autre'});run(30);out.actions.autreJeu=M.ouvert?q():'pas ouvert';if(M.ouvert)click('later');
// actions secondaires et modèle connu
localStorage.removeItem(KEY);localStorage.removeItem(KA);const G=[0,0,0,0,0,0,0,0,0,hr],v=[];P=mk('Generic   USB  Joystick   (Vendor: 0079 Product: 0006)',G,12);M=fresh({...J,jeu:'g',actions:()=>[{id:'klaxon',fr:'Klaxon',def:[10],plus:true},{id:'gaz',fr:'Accélérer',def:[7],requis:true},{id:'emote',fr:'Émote',def:[3],plus:true},{id:'saut',fr:'Saut',def:[0],requis:true}]});run(20);v.push(q());act(G,b(1));v.push('stick droit, ANALOG éteint : '+q()+' / '+h());act(G,a(2,1));v.push(q());set(G,b(2),true);run(1);v.push('bas allumé : '+(el('[data-k=s]').getAttribute('fill')==='#7cff4a'));set(G,b(2),false);const vert=o=>{set(G,o,true);run(1);const r=[...document.querySelectorAll('#mnt [data-k]')].filter(n=>n.getAttribute('fill')==='#7cff4a').map(n=>n.dataset.k).join('+');set(G,o,false);run(1);return r},six=()=>[a(0,-.8),a(0,.8),a(1,.8),a(2,-.8),a(2,.8),a(5,.8),b(1),b(2),a(9,H.r)].map(vert).join(' ');v.push('allumés : '+six());click('ok');run(2);v.push('allumés pendant le choix : '+[a(0,-.8),a(0,.8),a(1,.8),a(2,-.8),a(2,.8),a(5,.8)].map(vert).join(' '));v.push(q()+' '+el('.t').textContent);act(G,b(7));act(G,b(2));v.push(q());click('plus');v.push(q()+' '+el('.t').textContent);run(2);act(G,b(4));click('keep');v.push(q());click('ok');v.push(JSON.stringify(recu));out.connue=v;
// voyant ANALOG : tout ou rien = éteint, valeur intermédiaire = allumé, « Mon voyant ne s'allume pas » = on continue
const y=[],ban=()=>!!document.querySelector('#mna'),imp=()=>act(G,a(0,1));y.push('au repos '+ban());imp();imp();y.push('2 appuis '+ban());imp();y.push('3 appuis '+ban());act(G,a(0,.5));y.push('stick a mi-course '+ban());
const tous=[a(0,.6),a(1,.6),a(2,1),a(5,1),a(9,H.u),a(9,H.d),a(9,H.l),a(9,H.r),...Array.from({length:12},(_,i)=>b(i))].map(o=>read(M,G,o));y.push('signaux distincts '+new Set(tous).size+' / '+tous.length+' : '+tous.join(' '));
localStorage.removeItem(KEY);localStorage.removeItem(KA);M=fresh(J);run(20);y.push(q());click('sans');run(3);y.push(q());click('later');imp();imp();imp();imp();y.push('apres refus '+ban());out.analog=y;
// commandes fournies pour un modèle : appliquées sans assistant, sauf si le joueur a déjà choisi
const vide=()=>{localStorage.removeItem(KEY);localStorage.removeItem(KA);recu=null},RG={...J,reglages:[{modele:/0079.*0006/,choix:{gaz:[5],saut:[7],pause:[10]}}]},GI='Generic   USB  Joystick   (Vendor: 0079 Product: 0006)',f=[];
vide();P=mk(GI,G,12);M=fresh(RG);run(20);f.push('ouvert '+M.ouvert,JSON.stringify(recu),'R1 lu '+read(M,G,b(5)),'stick droit lu '+read(M,G,a(2,1)));recu=null;M=fresh(RG);run(20);f.push('2e visite, réappliqué : '+!!recu);
vide();localStorage.setItem(KA,'{"t":{"gaz":[1]}}');P=mk(GI,G,12);M=fresh(RG);run(20);f.push('choix du joueur gardé : '+JSON.stringify(M.choix()));if(M.ouvert)click('later');
vide();P=mk('0079-0006-Generic USB Joystick',Z,17,'standard');M=fresh(RG);run(20);f.push('reconnue par le navigateur : ouvert '+M.ouvert+' '+!!recu);
vide();P=mk('0079-0006-Generic USB Joystick',Z,12);M=fresh(RG);run(20);for(let i=0;i<25&&!/Essaie/.test(q());i++)click('skip');click('ok');f.push('ordre inconnu : '+q()+' '+el('.l button small').textContent);click('ok');f.push(JSON.stringify(recu));
vide();P=mk('Autre manette',Z,12);M=fresh(RG);run(20);f.push('autre modèle : ouvert '+M.ouvert);click('later');out.fournies=f;
// manette sans Start, déjà repérée : on passe directement aux actions
localStorage.setItem(KEY,JSON.stringify({'Sans start':{v:1,map:{s:{k:'b',i:2},r2:{k:'b',i:7},se:{k:'b',i:8},e:{k:'b',i:1}}}}));localStorage.removeItem(KA);P=mk('Sans start',Z,12);M=fresh(J);run(20);const w=[q()];click('rest');act(Z,b());click('ok');w.push(JSON.stringify(recu));M.pads();set(Z,b(8),true);run(1);w.push(M.pads()[0]?.buttons[9].pressed);set(Z,b(8),false);out.sansStart=w;
if(keepA===null)localStorage.removeItem(KA);else localStorage.setItem(KA,keepA);
if(keep===null)localStorage.removeItem(KEY);else localStorage.setItem(KEY,keep);navigator.getGamepads=g0;document.hasFocus=f0;return out})()
