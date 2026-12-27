/* Manette.js : configuration guidée de la manette, une seule fois par navigateur et par modèle.
   Module autonome, réutilisable dans n'importe quel jeu web. Le charger AVANT les écouteurs clavier du jeu.

   Manette.init({lang:()=>'fr', peutOuvrir:()=>true, ouverture(){pause du jeu}, fermeture(){}})
   Manette.pads()    -> manettes remises dans l'ordre standard :
                        buttons 0 bas, 1 droite, 2 gauche, 3 haut, 4 L1, 5 R1, 6 L2, 7 R2, 8 Select, 9 Start,
                        10 L3, 11 R3, 12-15 croix haut/bas/gauche/droite ; axes 0-1 stick gauche, 2-3 stick droit.
                        Renvoie [] pendant la configuration.
   Manette.ouvrir()  -> relance la configuration de la première manette.
   Sauvegarde : localStorage « manettes-v1 », partagée par tous les jeux d'une même adresse (ex. pseudo.github.io). */
const Manette=(()=>{
  const KEY='manettes-v1',O={lang:()=>'fr',peutOuvrir:()=>true,ouverture(){},fermeture(){}};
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
  let db={},ui=null,later=new Set(),hold=false,err=false,seen={};
  try{const d=JSON.parse(localStorage.getItem(KEY)||'{}');if(d&&typeof d==='object'&&!Array.isArray(d))db=d}catch(e){}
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
  const css=`#mnt{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:#030813f0;color:#eef5ff;font:15px/1.4 system-ui,sans-serif;text-align:center;overflow:auto}#mnt .c{width:min(560px,94vw);padding:14px}#mnt h2{margin:0;font-size:20px}#mnt .q{font-size:clamp(20px,4.5vw,28px);font-weight:800;color:#ff9a3c;margin:8px 0 0}#mnt .h{min-height:42px;color:#a9bdd6;margin:4px 0}#mnt .h.w{color:#ffd23b}#mnt svg{width:min(400px,80vw,64vh);display:block;margin:4px auto}#mnt svg *{transition:fill .1s}#mnt button{font:700 14px system-ui,sans-serif;margin:4px;padding:9px 14px;border:1px solid #ffffff30;border-radius:9px;background:#17314c;color:#fff;cursor:pointer}#mnt button.p{background:#ff8a24;color:#081320;border:0}#mnt .bar{height:5px;border-radius:9px;background:#ffffff20;margin:10px 0}#mnt .bar i{display:block;height:100%;border-radius:9px;background:#ff8a24}`;
  const P=(k,d)=>`<path data-k="${k}" d="${d}"/>`,C=(k,x,y,r)=>`<circle data-k="${k}" cx="${x}" cy="${y}" r="${r}"/>`,R=(k,x,y,w,h)=>`<rect data-k="${k}" x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/>`;
  const svg=`<svg viewBox="0 0 400 235"><path d="M95 55H305C350 55 378 130 380 185 381 222 345 228 322 198L300 168H100L78 198C55 228 19 222 20 185 22 130 50 55 95 55Z" fill="#14243a" stroke="#5b7a9c" stroke-width="3"/><g fill="#40587a" stroke="#0a1424" stroke-width="2">${R('l2',72,8,62,17)+R('r2',266,8,62,17)+R('l1',72,30,62,17)+R('r1',266,30,62,17)}${R('se',165,88,24,12)+R('st',211,88,24,12)}${R('du',87,72,20,22)+R('dd',87,116,20,22)+R('dl',64,95,22,20)+R('dr',108,95,22,20)}${C('n',304,80,13)+C('s',304,132,13)+C('w',278,106,13)+C('e',330,106,13)}<circle data-k="l3" cx="148" cy="152" r="25"/><circle data-k="r3" cx="252" cy="152" r="25"/>${P('lx','M178 140 196 152 178 164Z')+P('ly','M136 182 148 198 160 182Z')+P('rx','M282 140 300 152 282 164Z')+P('ry','M240 182 252 198 264 182Z')}</g><g fill="#b9cbe0" font-size="10" font-family="system-ui" text-anchor="middle" pointer-events="none"><text x="103" y="20">L2</text><text x="297" y="20">R2</text><text x="103" y="42">L1</text><text x="297" y="42">R1</text></g></svg>`;
  const E=s=>ui.el.querySelector(s),paint=f=>ui.el.querySelectorAll('[data-k]').forEach(n=>n.setAttribute('fill',f(n.dataset.k)));
  function ouvrir(p){
    p=p||raw()[0];if(ui||!p)return false;try{O.ouverture()}catch(e){}
    const el=document.createElement('div');el.id='mnt';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
    ui={el,idx:p.index,id:idOf(p),std:p.mapping==='standard',i:0,map:{},rest:null,cur:null,idle:0,test:false};
    el.innerHTML=`<style>${css}</style><div class="c"><h2>${L('Configurons ta manette','Let’s set up your controller')}</h2><small>${L('À faire une seule fois sur cet ordinateur','Only once on this computer')}</small><div class="bar"><i></i></div><div class="q"></div><div class="h"></div>${svg}<div><button data-a="ok" class="p" hidden>${L('C’est bon, jouer','All good, play')}</button><button data-a="skip">${L('Je n’ai pas ce bouton','I don’t have this one')}</button><button data-a="back">${L('Précédent','Back')}</button><button data-a="redo">${L('Recommencer','Start over')}</button>${ui.std?`<button data-a="std">${L('Déjà reconnue : garder','Already recognised: keep')}</button>`:''}<button data-a="later">${L('Plus tard','Later')}</button></div></div>`;
    el.onclick=e=>{const a=e.target.dataset&&e.target.dataset.a;if(!a||!ui)return;e.target.blur();
      if(a==='ok'){db[ui.id]={v:1,map:ui.map};save();fermer()}else if(a==='std'){db[ui.id]={v:1,std:true};save();fermer()}else if(a==='later'){later.add(ui.id);fermer()}
      else if(a==='skip')put(null);else if(a==='back'){if(ui.i>0){ui.i--;delete ui.map[ST[ui.i][0]];ui.cur=null;ui.test=false;show()}}else{ui.i=0;ui.map={};ui.cur=null;ui.test=false;show()}};
    (document.fullscreenElement||document.body).appendChild(el);show();return true;
  }
  function fermer(){if(!ui)return;ui.el.remove();ui=null;hold=true;try{O.fermeture()}catch(e){}}
  function show(w){
    const s=ST[ui.i];ui.test=!s;E('.bar i').style.width=ui.i/ST.length*100+'%';E('[data-a=ok]').hidden=!!s;E('[data-a=skip]').hidden=!s;E('[data-a=back]').hidden=!ui.i;
    E('.q').textContent=s?L(s[1],s[2]):L('Essaie tes boutons','Try your buttons');E('.h').classList.toggle('w',!!w);
    E('.h').textContent=w||(s?(ui.i<2||s[0][0]==='r'&&s[0].length===2&&'xy'.includes(s[0][1])?L('Pousse-le à fond, puis relâche. ','Push it all the way, then release. ')+(ui.i<2?L('Si ta manette a un voyant ANALOG ou MODE, allume-le d’abord.','If it has an ANALOG or MODE light, turn it on first.'):''):L('Appuie sur la partie orange, puis relâche.','Press the orange part, then release.')):L('La touche pressée doit s’allumer au bon endroit. Sinon, clique sur « Recommencer ».','The part you press must light up. If not, click “Start over”.'));
    if(s)paint(k=>k===s[0]?'#ff8a24':ui.map[k]?'#2f7d5b':'#40587a');
  }
  function put(b){const s=ST[ui.i];if(!s)return;ui.map[s[0]]=b;ui.i++;ui.cur=null;ui.idle=0;show()}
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
    const r=raw();
    if(!ui){let can=true;try{can=O.peutOuvrir()}catch(e){}if(!can)return;const p=r.find(p=>!valid(db[idOf(p)])&&!later.has(idOf(p)));if(p&&(p.buttons.some(pressed)||document.hasFocus()))ouvrir(p);return}
    const p=r.find(p=>p.index===ui.idx&&idOf(p)===ui.id);if(!p){E('.h').textContent=L('Manette débranchée : rebranche-la.','Controller unplugged: plug it back in.');ui.gone=true;ui.cur=null;return}
    if(ui.gone){ui.gone=false;show()}
    const b=[];p.buttons.forEach((x,i)=>{if(pressed(x))b.push(i)});
    if(!ui.rest){if(b.length)ui.idle=0;else if(++ui.idle>12){ui.rest=[...p.axes];ui.idle=0}return}
    if(ui.test){const h=hatAxis(ui.map);paint(k=>{const m=ui.map[k];return m&&(AX.includes(k)?(p.axes[m.i]-m.r)/(m.v-m.r):read(p,m,h))>.5?'#7cff4a':m?'#2f7d5b':'#26364b'});return}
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
  return{init,pads,ouvrir,get ouvert(){return!!ui},get bloquee(){return err},oublier(){db={};later.clear();save()}};
})();
