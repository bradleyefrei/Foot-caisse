/* Manette.js : configuration guidée de la manette, une seule fois par navigateur et par modèle.
   Module autonome, réutilisable dans n'importe quel jeu web. Le charger AVANT les écouteurs clavier du jeu.

   Deux étapes : 1. repérer les touches (sautée si le navigateur connaît déjà la manette) ;
                 2. le joueur choisit à quoi sert chaque bouton, action par action.

   Manette.init({lang:()=>'fr', peutOuvrir:()=>true, ouverture(){pause du jeu}, fermeture(){},
     jeu:'mon-jeu',                                      // identifiant : les actions sont propres à chaque jeu
     actions:()=>[{id:'saut',fr:'Sauter',en:'Jump',def:[0],requis:true}, ...],  // def = boutons conseillés
     choix(m){ m = {saut:[0], ...} }})                   // appelé à la fin ; [] = aucun bouton
   Une action avec plus:true n'est pas demandée : elle reçoit son bouton conseillé et se change depuis le récapitulatif.
   Option reglages:[{modele:/0079.*0006/,choix:{saut:[0]}}] : commandes prêtes d'office pour un modèle, sur tous les
   appareils, sans assistant. Un choix déjà enregistré sur l'appareil passe toujours avant.
   Manette.choix()   -> dernier choix enregistré pour ce jeu, ou null.
   Manette.pads()    -> manettes remises dans l'ordre standard :
                        buttons 0 bas, 1 droite, 2 gauche, 3 haut, 4 L1, 5 R1, 6 L2, 7 R2, 8 Select, 9 Start,
                        10 L3, 11 R3, 12-15 croix haut/bas/gauche/droite ; axes 0-1 stick gauche, 2-3 stick droit.
                        Renvoie [] pendant la configuration.
   Manette.ouvrir()  -> relance la configuration de la première manette.
   Sauvegarde : localStorage « manettes-v1 », partagée par tous les jeux d'une même adresse (ex. pseudo.github.io). */
const Manette=(()=>{
  const KEY='manettes-v1',KEYA='manettes-actions-v1',O={jeu:'jeu',actions:()=>[],reglages:[],choix(){},lang:()=>'fr',peutOuvrir:()=>true,ouverture(){},fermeture(){}};
  const L=(f,e)=>{let l='fr';try{l=O.lang()}catch(x){}return l==='en'?e:f};
  const ST=[
   ['lx','Stick gauche → droite','Left stick → right'],['ly','Stick gauche → bas','Left stick → down'],
   ['du','Croix directionnelle ↑','D-pad ↑'],['dd','Croix directionnelle ↓','D-pad ↓'],['dl','Croix directionnelle ←','D-pad ←'],['dr','Croix directionnelle →','D-pad →'],
   ['rx','Stick droit → droite','Right stick → right'],['ry','Stick droit → bas','Right stick → down'],
   ['s','Bouton du BAS (à droite de la manette)','BOTTOM button (right side)'],['e','Bouton de DROITE (à droite de la manette)','RIGHT button (right side)'],['w','Bouton de GAUCHE (à droite de la manette)','LEFT button (right side)'],['n','Bouton du HAUT (à droite de la manette)','TOP button (right side)'],
   ['l1','L1 : gâchette gauche du haut','L1: upper left trigger'],['r1','R1 : gâchette droite du haut','R1: upper right trigger'],['l2','L2 : gâchette gauche du bas','L2: lower left trigger'],['r2','R2 : gâchette droite du bas','R2: lower right trigger'],
   ['se','Select (petit bouton gauche)','Select (small left button)'],['st','Start (petit bouton droit)','Start (small right button)'],
   ['l3','Enfonce le stick GAUCHE','Click the LEFT stick'],['r3','Enfonce le stick DROIT','Click the RIGHT stick']];
  const BT=['s','e','w','n','l1','r1','l2','r2','se','st','l3','r3','du','dd','dl','dr'],DP=['du','dd','dl','dr'],AX=['lx','ly','rx','ry'];
  // modèles dont le navigateur ne connaît pas l'ordre, mais nous oui : on propose juste de vérifier
  const B1=i=>({k:'b',i}),A1=(i,v)=>({k:'a',i,v,r:0});
  const CONNUES=[[/0079.*0006/,12,10,{lx:A1(0,1),ly:A1(1,1),du:A1(9,-1),dd:A1(9,.143),dl:A1(9,.714),dr:A1(9,-.429),rx:A1(2,1),ry:A1(5,1),s:B1(2),e:B1(1),w:B1(3),n:B1(0),l1:B1(4),r1:B1(5),l2:B1(6),r2:B1(7),se:B1(8),st:null,l3:B1(10),r3:B1(11)}]];
  const connue=p=>{const c=CONNUES.find(c=>c[0].test(p.id)&&p.buttons.length>=c[1]&&p.axes.length>=c[2]);return c?JSON.parse(JSON.stringify(c[3])):null};
  // ANALOG éteint, ces manettes envoient le même signal pour le stick droit et les boutons de droite, et pour la croix
  // et le stick gauche. Rien ne permet alors de les distinguer : on reconnaît ce mode et on demande d'allumer le voyant.
  // Preuve qu'il est allumé : valeur intermédiaire, stick droit ou croix sur leurs propres axes. Éteint : que du tout ou rien.
  const ANA={},sansAna=new Set(),estHat=v=>Math.abs(v)<=1.05&&Math.abs((v+1)*3.5-Math.round((v+1)*3.5))<.2;
  const ana=p=>connue(p)?ANA[p.index]||(ANA[p.index]={on:false,n:0,f:false}):null;
  function suivre(p){
    const s=ana(p);if(!s)return;const x=[0,1].map(i=>Math.abs(p.axes[i])),f=x.some(v=>v>.9);
    if(x.some(v=>v>.15&&v<.85)||Math.abs(p.axes[2])>.3||Math.abs(p.axes[5])>.3||estHat(p.axes[9])){s.on=true;s.n=0}
    else if(f&&!s.f&&++s.n>=3)s.on=false;
    s.f=f;
  }
  const attendAna=p=>{const s=ana(p);return!!s&&!s.on&&!sansAna.has(p.index)};
  // commandes fournies avec le jeu pour ce modèle, toutes les actions renseignées
  const fournies=id=>{const r=(O.reglages||[]).find(r=>r.modele.test(id));return r?Object.fromEntries(acts().map(a=>[a.id,(r.choix[a.id]||[]).slice()])):null};
  function appliquer(p){
    if(dbA[O.jeu])return;const id=idOf(p),c=connue(p),std=p.mapping==='standard',m=fournies(id);if(!m||!(valid(db[id])||std||c))return;
    if(!valid(db[id])){db[id]=std?{v:1,std:true}:{v:1,map:c};save()}
    dbA[O.jeu]=m;saveA();try{O.choix(JSON.parse(JSON.stringify(m)))}catch(e){console.error('Manette',e)}
    const d=affiche('mni','#7cff4a',L('Manette reconnue : tes commandes sont prêtes. Pour les changer : Reconfigurer ma manette, dans le menu.','Controller recognised: your controls are ready. To change them, set up the controller again from the menu.'));setTimeout(()=>d.remove(),6000);
  }
  function affiche(id,fond,texte){
    const d=document.createElement('div');d.id=id;d.style.cssText='position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:99998;max-width:90vw;box-sizing:border-box;padding:9px 16px;border-radius:10px;color:#081320;font:700 14px/1.35 system-ui,sans-serif;text-align:center;pointer-events:none;background:'+fond;
    d.textContent=texte;(document.fullscreenElement||document.body).appendChild(d);return d;
  }
  let bandeau=null;
  function avertir(r){
    const on=!ui&&r.some(p=>{const s=ana(p);return s&&!s.on&&s.n>=3&&!sansAna.has(p.index)});
    if(on===!!bandeau)return;if(!on){bandeau.remove();bandeau=null;return}
    bandeau=affiche('mna','#ffd23b',L('Allume le voyant ANALOG de ta manette : sinon les joysticks et les boutons se mélangent.','Turn on your controller’s ANALOG light: otherwise sticks and buttons get mixed up.'));
  }
  let db={},ui=null,later=new Set(),hold=false,err=false,seen={};
  try{const d=JSON.parse(localStorage.getItem(KEY)||'{}');if(d&&typeof d==='object'&&!Array.isArray(d))db=d}catch(e){}
  let dbA={};try{const d=JSON.parse(localStorage.getItem(KEYA)||'{}');if(d&&typeof d==='object'&&!Array.isArray(d))dbA=d}catch(e){}
  const saveA=()=>{try{localStorage.setItem(KEYA,JSON.stringify(dbA))}catch(e){}};
  const acts=()=>{try{return O.actions()||[]}catch(e){return[]}};
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}};
  const idOf=p=>String(p.id).replace(/\s+/g,' ').trim();
  const raw=()=>{try{err=false;return[...(navigator.getGamepads?navigator.getGamepads():[])].filter(p=>p&&p.connected!==false)}catch(e){err=true;return[]}};
  const valid=c=>c&&(c.std||c.map&&ST.every(s=>{const b=c.map[s[0]];return b==null||Number.isInteger(b.i)&&(b.k==='b'||b.k==='a'&&isFinite(b.v)&&isFinite(b.r)&&b.v!==b.r)}));
  const pressed=b=>!!b&&(b.pressed||b.value>.5),hat=v=>((Math.round((v+1)*3.5)%8)+8)%8;
  const off={pressed:false,value:0};
  // une croix lue sur un seul axe (« hat ») a au moins trois directions sur cet axe
  const hatAxis=m=>{const a=DP.map(d=>m[d]).filter(b=>b&&b.k==='a');return a.length>=3&&a.every(b=>b.i===a[0].i)?a[0].i:-1};
  function read(p,b,h){
    if(!b)return 0;if(b.k==='b'){const x=p.buttons[b.i];return x?Math.max(x.value||0,x.pressed?1:0):0}
    const v=p.axes[b.i];if(v===undefined||!isFinite(v))return 0;
    if(b.i===h){if(Math.abs(v)>1.05)return 0;const q=(v+1)*3.5;if(Math.abs(q-Math.round(q))>.2)return 0;const d=Math.abs(hat(v)-hat(b.v));return Math.min(d,8-d)<=1?1:0}
    const k=p.index+':'+b.i;if(v!==0)seen[k]=1;if(!seen[k]&&Math.abs(b.r)>.5)return 0;   // gâchette pas encore touchée
    return Math.max(0,Math.min(1,(v-b.r)/(b.v-b.r)));
  }
  function norm(p){
    const c=db[idOf(p)];if(!valid(c)||c.std)return p;const m=c.map,h=hatAxis(m);
    const btn=k=>{const v=read(p,m[k],h);return v>.02?{pressed:v>.5,value:v}:off};
    const stick=k=>{const b=m[k];if(!b||b.k!=='a')return 0;const v=p.axes[b.i]||0;return Math.max(-1,Math.min(1,b.v<b.r?-v:v))};
    const B=BT.map(btn);if(!m.st&&m.se){B[9]=B[8];B[8]=off}   // pas de Start : Select sert de pause
    const X=AX.map(stick);if(!m.lx&&!m.ly){X[0]=B[15].value-B[14].value;X[1]=B[13].value-B[12].value}   // sans stick : la croix dirige
    return{id:p.id,index:p.index,mapping:'standard',connected:true,vibrationActuator:p.vibrationActuator,axes:X,buttons:B};
  }
  function pads(){
    const r=raw();if(ui)return[];if(hold){if(r.some(p=>p.buttons.some(pressed)))return[];hold=false}
    return r.map(norm);
  }
  // ----- assistant -----
  const css=`#mnt{position:fixed;inset:0;z-index:99999;display:flex;background:#030813f0;color:#eef5ff;font:15px/1.4 system-ui,sans-serif;text-align:center;overflow:auto}#mnt .c{width:min(620px,94vw);margin:auto;padding:14px;box-sizing:border-box}#mnt .f svg{width:min(250px,60vw,34vh)}#mnt h2{margin:0;font-size:20px}#mnt .q{font-size:clamp(20px,4.5vw,28px);font-weight:800;color:#ff9a3c;margin:8px 0 0}#mnt .h{min-height:42px;color:#a9bdd6;margin:4px 0}#mnt .h.w{color:#ffd23b}#mnt svg{width:min(400px,80vw,64vh);display:block;margin:4px auto}#mnt svg *{transition:fill .1s}#mnt button{font:700 14px system-ui,sans-serif;margin:4px;padding:9px 14px;border:1px solid #ffffff30;border-radius:9px;background:#17314c;color:#fff;cursor:pointer}#mnt button[hidden]{display:none}#mnt .l{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:4px;margin:6px 0}#mnt .l button{margin:0;padding:6px}#mnt .l small{display:block;color:#ffb46b;font-weight:400}#mnt button.p{background:#ff8a24;color:#081320;border:0}#mnt .bar{height:5px;border-radius:9px;background:#ffffff20;margin:10px 0}#mnt .bar i{display:block;height:100%;border-radius:9px;background:#ff8a24}`;
  const P=(k,d)=>`<path data-k="${k}" d="${d}"/>`,C=(k,x,y,r)=>`<circle data-k="${k}" cx="${x}" cy="${y}" r="${r}"/>`,R=(k,x,y,w,h)=>`<rect data-k="${k}" x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/>`;
  const svg=`<svg viewBox="0 0 400 235"><path d="M95 55H305C350 55 378 130 380 185 381 222 345 228 322 198L300 168H100L78 198C55 228 19 222 20 185 22 130 50 55 95 55Z" fill="#14243a" stroke="#5b7a9c" stroke-width="3"/><g fill="#40587a" stroke="#0a1424" stroke-width="2">${R('l2',72,8,62,17)+R('r2',266,8,62,17)+R('l1',72,30,62,17)+R('r1',266,30,62,17)}${R('se',165,88,24,12)+R('st',211,88,24,12)}${R('du',87,72,20,22)+R('dd',87,116,20,22)+R('dl',64,95,22,20)+R('dr',108,95,22,20)}${C('n',304,80,13)+C('s',304,132,13)+C('w',278,106,13)+C('e',330,106,13)}<circle data-k="l3" cx="148" cy="152" r="25"/><circle data-k="r3" cx="252" cy="152" r="25"/>${P('lg','M118 140 100 152 118 164Z')+P('rg','M222 140 204 152 222 164Z')+P('lx','M178 140 196 152 178 164Z')+P('ly','M136 182 148 198 160 182Z')+P('rx','M282 140 300 152 282 164Z')+P('ry','M240 182 252 198 264 182Z')}</g><g fill="#b9cbe0" font-size="10" font-family="system-ui" text-anchor="middle" pointer-events="none"><text x="103" y="20">L2</text><text x="297" y="20">R2</text><text x="103" y="42">L1</text><text x="297" y="42">R1</text></g></svg>`;
  // ----- choix des actions -----
  const NM=[['bouton du bas','bottom button'],['bouton de droite','right button'],['bouton de gauche','left button'],['bouton du haut','top button'],['L1','L1'],['R1','R1'],['L2','L2'],['R2','R2'],['Select','Select'],['Start','Start'],['stick gauche enfoncé','left stick click'],['stick droit enfoncé','right stick click'],['croix ↑','D-pad ↑'],['croix ↓','D-pad ↓'],['croix ←','D-pad ←'],['croix →','D-pad →']];
  const hw=()=>{const c=db[ui.id];return valid(c)&&!c.std?c.map:null};
  const key=i=>{const m=hw();return i===9&&m&&!m.st&&m.se?'se':BT[i]};   // sans Start, Select joue son rôle
  const has=i=>{const m=hw();return m?!!m[key(i)]&&!(i===8&&!m.st):i<16};
  const nom=i=>{const k=key(i)==='se'?8:i;return L(NM[k][0],NM[k][1])},noms=l=>l.length?l.map(nom).join(L(' ou ',' or ')):L('aucun bouton','no button');
  const lab=a=>L(a.fr,a.en||a.fr),pris=(i,sauf)=>ui.A.filter(a=>a.id!==sauf&&(ui.ch[a.id]||[]).includes(i));
  function conseil(a){
    let l=(a.def||[]).filter(i=>i<16&&has(i)&&!pris(i,a.id).length);
    // bouton conseillé déjà pris : un autre bouton libre, de préférence non prévu pour une action suivante
    if(!l.length&&(a.requis||(a.def||[]).some(i=>i<16&&has(i)))){
      const libre=[0,1,2,3,5,4,7,6,8,10,11,12,13,14,15].filter(i=>has(i)&&!pris(i,a.id).length),prevu=ui.A.filter(x=>x.id!==a.id&&!ui.ch[x.id]).flatMap(x=>x.def||[]);
      let f=libre.find(i=>!prevu.includes(i));if(f===undefined&&a.requis)f=libre[0];if(f!==undefined)l=[f];
    }
    return l;
  }
  function phase(ph){ui.ph=ph;ui.k=ui.de=0;ui.a=ui.nb;ui.pl=false;ui.ch={};ui.ed=false;ui.rel=true;ui.dbl=-1;if(ph==='id'){ui.hist=[];ui.su=false;ui.i=0;ui.map={};ui.cur=null;ui.rest=null;ui.idle=0;ui.test=false}show()}
  function mettre(l){const a=ui.A[ui.k];ui.ch[a.id]=l;ui.dbl=-1;ui.rel=true;if(ui.ed){ui.ed=false;ui.ph='fin'}else if(++ui.k>=ui.a)return reste();show()}
  function autres(){ui.ph='act';ui.pl=true;ui.k=ui.de=ui.nb;ui.a=ui.A.length;ui.A.slice(ui.nb).forEach(a=>delete ui.ch[a.id]);ui.rel=true;ui.dbl=-1;show()}
  function reste(){for(;ui.k<ui.A.length;ui.k++){const a=ui.A[ui.k];ui.ch[a.id]=conseil(a)}ui.ph='fin';ui.rel=true;show()}
  function finir(){if(!valid(db[ui.id])){db[ui.id]={v:1,std:true};save()}dbA[O.jeu]=ui.ch;saveA();try{O.choix(JSON.parse(JSON.stringify(ui.ch)))}catch(e){console.error('Manette',e)}fermer()}
  function tickA(p){
    const np=norm(p),fl=k=>!!FL[k]&&(np.axes[FL[k][0]]||0)*FL[k][1]>.5,on=np.buttons.map((x,i)=>i<16&&pressed(x)?i:-1).filter(i=>i>=0),K=on.map(key),us=ui.A.flatMap(a=>ui.ch[a.id]||[]).map(key);
    if(ui.ph==='fin'){paint(k=>K.includes(k)||fl(k)?'#7cff4a':us.includes(k)?'#2f7d5b':'#26364b');const t=on.map(i=>nom(i)+' = '+(pris(i).map(lab).join(' + ')||L('rien','nothing'))).join(' · ');if(t)E('.h').textContent=t;return}
    const c=conseil(ui.A[ui.k]).map(key);paint(k=>K.includes(k)||fl(k)?'#7cff4a':c.includes(k)?'#ff8a24':us.includes(k)?'#2f7d5b':'#40587a');
    if(ui.rel){if(!on.length)ui.rel=false;return}if(!on.length)return;
    const i=on[0],d=pris(i,ui.A[ui.k].id);ui.rel=true;
    if(d.length&&ui.dbl!==i){ui.dbl=i;show(L('Ce bouton sert déjà à : ','Already used for: ')+d.map(lab).join(', ')+L('. Appuie encore dessus pour lui donner les deux, ou choisis-en un autre.','. Press it again to use it for both, or pick another.'));return}
    mettre([i]);
  }
  function showA(w){
    const f=ui.ph==='fin',a=ui.A[ui.k],l=E('.l');E('.c').classList.toggle('f',f);E('.t').textContent=f?L('Tes commandes','Your controls'):L('Choisis tes commandes','Choose your controls')+(ui.ed?'':' ('+(ui.k-ui.de+1)+' / '+(ui.a-ui.de)+')');
    E('.bar i').style.width=(f?100:(ui.k-ui.de)/(ui.a-ui.de)*100)+'%';E('.q').textContent=f?L('C’est comme tu veux ?','All good?'):lab(a);E('.h').classList.toggle('w',!!w);
    if(f)E('.h').textContent=L('Appuie sur un bouton pour voir à quoi il sert. Clique sur une action pour la changer.','Press a button to see what it does. Click an action to change it.');
    else{const c=conseil(a);E('.h').textContent=w||L('Appuie sur le bouton que tu veux pour cette action. Conseillé : ','Press the button you want for this action. Suggested: ')+noms(c)+'.'}
    l.replaceChildren(...(f?ui.A.map((x,i)=>{const b=document.createElement('button'),s=document.createElement('small');b.dataset.x=i;b.textContent=lab(x);s.textContent=noms(ui.ch[x.id]);b.append(s);return b}):[]));
    voir(f?['ok',ui.nb<ui.A.length&&!ui.pl&&'plus','redo','hw','later']:['keep',!a.requis&&'none',!ui.ed&&'rest',ui.k>ui.de&&!ui.ed&&'back','hw','later']);E('[data-a=ok]').textContent=L('C’est bon, jouer','All good, play');
  }
  function voir(l){ui.el.querySelectorAll('[data-a]').forEach(b=>b.hidden=!l.includes(b.dataset.a))}
  // trois directions par stick sur le dessin : gauche (lg, rg), déduite de la droite, puis droite et bas
  const FL={lg:[0,-1],lx:[0,1],ly:[1,1],rg:[2,-1],rx:[2,1],ry:[3,1]},src=k=>k==='lg'?'lx':k==='rg'?'rx':k;
  const E=s=>(ui.el.querySelector(s)),paint=f=>ui.el.querySelectorAll('[data-k]').forEach(n=>n.setAttribute('fill',f(n.dataset.k)));
  function ouvrir(p){
    p=p||raw()[0];if(ui||!p)return false;try{O.ouverture()}catch(e){}
    const el=document.createElement('div');el.id='mnt';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
    ui={el,idx:p.index,id:idOf(p),std:p.mapping==='standard',ph:'id',A:acts(),k:0,ch:{},i:0,map:{},rest:null,cur:null,idle:0,test:false,rel:true,dbl:-1,hist:[],su:false,pl:false,de:0,ana:attendAna(p)};
    ui.A=[...ui.A.filter(a=>!a.plus),...ui.A.filter(a=>a.plus)];ui.nb=ui.a=ui.A.filter(a=>!a.plus).length||ui.A.length;
    const co=!valid(db[ui.id])&&!ui.std&&connue(p);if(co){ui.map=co;ui.i=ST.length;ui.su=true}
    if(ui.A.length&&(valid(db[ui.id])||ui.std))ui.ph='act';
    el.innerHTML=`<style>${css}</style><div class="c"><h2 class="t">${L('Configurons ta manette','Let’s set up your controller')}</h2><small>${L('À faire une seule fois sur cet ordinateur','Only once on this computer')}</small><div class="bar"><i></i></div><div class="q"></div><div class="h"></div>${svg}<div class="l"></div><div><button data-a="ok" class="p" hidden>${L('C’est bon, jouer','All good, play')}</button><button data-a="keep" class="p">${L('Garder le conseillé','Keep suggested')}</button><button data-a="none">${L('Aucun bouton','No button')}</button><button data-a="rest">${L('Choisir le reste pour moi','Choose the rest for me')}</button><button data-a="plus">${L('Choisir aussi les autres actions','Choose the other actions too')}</button><button data-a="sans">${L('Mon voyant ne s’allume pas','My light won’t turn on')}</button><button data-a="skip">${L('Je n’ai pas ce bouton','I don’t have this one')}</button><button data-a="back">${L('Précédent','Back')}</button><button data-a="redo">${L('Recommencer','Start over')}</button><button data-a="std">${L('Déjà reconnue : garder','Already recognised: keep')}</button><button data-a="hw">${L('Mes boutons sont mal reconnus','My buttons are wrong')}</button><button data-a="later">${L('Plus tard','Later')}</button></div></div>`;
    el.onclick=e=>{if(!ui)return;const x=e.target.closest('[data-x]');if(x){ui.k=+x.dataset.x;ui.ph='act';ui.ed=true;ui.rel=true;ui.dbl=-1;show();return}
      const a=e.target.dataset&&e.target.dataset.a;if(!a)return;e.target.blur();
      if(a==='sans'){sansAna.add(ui.idx);ui.ana=false;ui.rel=true;show()}else if(a==='hw')phase('id');else if(a==='plus')autres();else if(ui.ph==='fin'&&a==='ok')finir();else if(a==='keep')mettre(conseil(ui.A[ui.k]));else if(a==='none')mettre([]);else if(a==='rest')reste();
      else if(ui.ph!=='id'&&a==='back'){ui.k--;delete ui.ch[ui.A[ui.k].id];ui.dbl=-1;ui.rel=true;show()}else if(ui.ph!=='id'&&a==='redo')phase('act');
      else if(a==='ok'||a==='std'){db[ui.id]=a==='ok'?{v:1,map:ui.map}:{v:1,std:true};save();if(!ui.A.length)return fermer();phase('act');const m=!dbA[O.jeu]&&fournies(ui.id);if(m){ui.ch=m;ui.k=ui.A.length;ui.ph='fin';show()}}else if(a==='later'){later.add(ui.id);fermer()}
      else if(a==='skip')put(null);else if(a==='back'){const x=ui.hist.pop();if(x){ui.i=x.i;x.l.forEach(k=>delete ui.map[k]);ui.cur=null;ui.test=false;show()}}else{ui.hist=[];ui.su=false;ui.i=0;ui.map={};ui.cur=null;ui.test=false;show()}};
    (document.fullscreenElement||document.body).appendChild(el);show();return true;
  }
  function fermer(){if(!ui)return;ui.el.remove();ui=null;hold=true;try{O.fermeture()}catch(e){}}
  function show(w){
    if(ui.ana){E('.c').classList.remove('f');E('.t').textContent=L('Avant de commencer','Before we start');E('.l').replaceChildren();E('.bar i').style.width='0%';voir(['sans','later']);E('.q').textContent=L('Allume le voyant ANALOG','Turn on the ANALOG light');E('.h').classList.toggle('w',!!w);
      E('.h').textContent=w||L('Appuie sur le bouton ANALOG (ou MODE) au centre de la manette, puis tourne le stick DROIT. La suite s’affiche toute seule.','Press the ANALOG (or MODE) button in the middle, then move the RIGHT stick. The next step shows up by itself.');paint(k=>['r3','rg','rx','ry'].includes(k)?'#ff8a24':'#26364b');return}
    if(ui.ph!=='id')return showA(w);
    const s=ST[ui.i];ui.test=!s;E('.c').classList.remove('f');E('.t').textContent=L('Configurons ta manette','Let’s set up your controller');E('.l').replaceChildren();E('.bar i').style.width=ui.i/ST.length*100+'%';voir([s?'skip':'ok',ui.hist.length>0&&'back','redo',ui.std&&'std','later']);E('[data-a=ok]').textContent=ui.A.length?L('Continuer : choisir mes commandes','Next: choose my controls'):L('C’est bon, jouer','All good, play');
    E('.q').textContent=s?L(s[1],s[2]):L('Essaie tes boutons','Try your buttons');E('.h').classList.toggle('w',!!w);
    E('.h').textContent=w||(s?(ui.i<2||s[0][0]==='r'&&s[0].length===2&&'xy'.includes(s[0][1])?L('Pousse-le à fond, puis relâche. ','Push it all the way, then release. ')+(ui.i<2?L('Si ta manette a un voyant ANALOG ou MODE, allume-le d’abord.','If it has an ANALOG or MODE light, turn it on first.'):''):L('Appuie sur la partie orange, puis relâche.','Press the orange part, then release.')):(ui.su?L('Je connais cette manette : vérifie juste. ','I know this controller: just check. '):'')+L('La touche pressée doit s’allumer au bon endroit. Sinon, clique sur « Recommencer ».','The part you press must light up. If not, click “Start over”.'));
    if(s)paint(k=>k===s[0]?'#ff8a24':ui.map[src(k)]?'#2f7d5b':'#40587a');
  }
  function put(b){const s=ST[ui.i];if(!s)return;const m={[s[0]]:b},k=s[0],op=x=>({k:'a',i:x.i,v:2*x.r-x.v,r:x.r});
    // une réponse en donne parfois d'autres : croix lue sur un axe, stick ou croix absents
    if(!b){if(k==='du')m.dd=m.dl=m.dr=null;if(k==='lx')m.ly=null;if(k==='rx')m.ry=null}
    else if(b.k==='a'&&k==='du'){if(Math.abs(ui.rest[b.i])>1.05){if(Math.abs(b.v+1)<.1){m.dd=A1(b.i,.143);m.dl=A1(b.i,.714);m.dr=A1(b.i,-.429)}}else m.dd=op(b)}
    else if(b.k==='a'&&k==='dl'&&Math.abs(ui.rest[b.i])<=1.05)m.dr=op(b);
    Object.assign(ui.map,m);ui.hist.push({i:ui.i,l:Object.keys(m)});while(ST[ui.i]&&ST[ui.i][0]in ui.map)ui.i++;ui.cur=null;ui.idle=0;show()}
  function same(a,b){return a&&b&&a.k===b.k&&a.i===b.i&&(a.k==='b'||Math.abs(a.v-b.v)<.2)}
  function accept(c,p){
    const s=ST[ui.i],k=s[0],stick=AX.includes(k),ana=L('Le mode ANALOG semble éteint : allume-le (bouton ANALOG ou MODE), puis réessaie.','ANALOG mode seems off: turn it on (ANALOG or MODE button), then try again.');
    let b=null,best=0;const again=w=>{ui.cur=null;ui.idle=0;show(w)};
    for(const i in c.a){const d=Math.abs(c.a[i]-ui.rest[i]);if(d>best){best=d;b={k:'a',i:+i,v:c.a[i],r:Math.abs(p.axes[i])>1.05?0:+p.axes[i].toFixed(2)}}}
    if(stick){if(!b)return again(ana)}else if(c.b.length)b={k:'b',i:c.b[0]};
    if(!b)return again();if(b.v===b.r)b.r=0;
    if(!stick&&b.k==='a'&&AX.some(x=>ui.map[x]&&ui.map[x].i===b.i))return again(DP.includes(k)?ana:L('C’est un stick : appuie plutôt sur la partie orange.','That’s a stick: press the orange part instead.'));
    if(stick&&AX.some(x=>x!==k&&ui.map[x]&&ui.map[x].i===b.i))return again(L('Cette direction est déjà prise. Pousse bien vers la partie orange.','Already used. Push toward the orange part.'));
    const dup=ST.find(x=>x[0]!==k&&same(ui.map[x[0]],b));if(dup)return again(L('Déjà utilisé pour : ','Already used for: ')+L(dup[1],dup[2]));
    put(b);
  }
  function tick(){
    const r=raw();r.forEach(suivre);for(const i in ANA)if(!r.some(p=>p.index===+i)){delete ANA[i];sansAna.delete(+i)}avertir(r);
    if(!ui){r.forEach(appliquer);let can=true;try{can=O.peutOuvrir()}catch(e){}if(!can)return;const p=r.find(p=>(!valid(db[idOf(p)])||acts().length&&!dbA[O.jeu])&&!later.has(idOf(p)));if(p&&(p.buttons.some(pressed)||document.hasFocus()))ouvrir(p);return}
    const p=r.find(p=>p.index===ui.idx&&idOf(p)===ui.id);if(!p){E('.h').textContent=L('Manette débranchée : rebranche-la.','Controller unplugged: plug it back in.');ui.gone=true;ui.cur=null;return}
    if(ui.gone){ui.gone=false;show()}
    const b=[];p.buttons.forEach((x,i)=>{if(pressed(x))b.push(i)});
    const at=attendAna(p);if(at!==ui.ana){ui.ana=at;ui.rel=true;ui.rest=ui.cur=null;ui.idle=0;show()}
    if(at){if(b.length&&!ui.dit){ui.dit=true;show(L('Le voyant ANALOG est encore éteint, ou seul un bouton a bougé. Allume-le, puis tourne le stick DROIT.','The ANALOG light is still off, or only a button moved. Turn it on, then move the RIGHT stick.'))}return}
    if(ui.ph!=='id'){tickA(p);return}
    if(!ui.rest){if(b.length)ui.idle=0;else if(++ui.idle>12){ui.rest=[...p.axes];ui.idle=0}return}
    if(ui.test){const h=hatAxis(ui.map);paint(k=>{const m=ui.map[src(k)];return m&&(FL[k]?(p.axes[m.i]-m.r)/(m.v-m.r)*FL[k][1]:read(p,m,h))>.5?'#7cff4a':m?'#2f7d5b':'#26364b'});return}
    // croix au repos hors échelle, gâchettes dont le vrai repos est -1 : repos mis à jour dès qu'il est connu
    p.axes.forEach((v,i)=>{if(Math.abs(v)>1.05)ui.rest[i]=v;else if(ui.cur&&ui.cur.a[i]>.5&&v<-.95&&ui.rest[i]>-.5&&['l2','r2'].includes((ST[ui.i]||[])[0]))ui.rest[i]=-1});
    const a={};p.axes.forEach((v,i)=>{if(isFinite(v)&&Math.abs(v)<=1.05&&Math.abs(v-(Math.abs(ui.rest[i])>1.05?9:ui.rest[i]))>.6)a[i]=+v.toFixed(3)});
    if(b.length||Object.keys(a).length){
      ui.idle=0;const c=ui.cur=ui.cur||{b:[],a:{},n:0};c.n++;b.forEach(i=>c.b.includes(i)||c.b.push(i));for(const i in a)if(!(i in c.a)||Math.abs(a[i]-ui.rest[i])>Math.abs(c.a[i]-ui.rest[i]))c.a[i]=a[i];
      // une gâchette dont le repos réel n'était pas encore connu : on reprend ce repos
      if(c.n>240&&!b.length){for(const i in a)ui.rest[i]=p.axes[i];ui.cur=null}
    }else if(ui.cur&&++ui.idle>6)accept(ui.cur,p);
  }
  function init(o){Object.assign(O,o||{});setInterval(()=>{try{tick()}catch(e){console.error('Manette',e)}},16)}
  // pendant la configuration, le clavier n'atteint pas le jeu
  ['keydown','keyup'].forEach(t=>addEventListener(t,e=>{if(!ui)return;e.stopImmediatePropagation();if(t==='keydown'&&e.code==='Escape'){later.add(ui.id);fermer()}},true));
  return{init,pads,ouvrir,get ouvert(){return!!ui},get bloquee(){return err},choix(){return dbA[O.jeu]||null},oublier(){db={};dbA={};later.clear();save();saveA()}};
})();
