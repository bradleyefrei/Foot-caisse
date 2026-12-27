// ----- récompenses d'XP : couleurs, voitures, traînées de turbo, explosions de but -----
PAL.push('#c8102e','#d9a520','#4a6bff','#0f8f5f');
BODY.push(
 {b:[[-62,5],[-64,24],[-50,30],[14,26],[48,18],[68,6],[66,-1],[-58,1]],c:[[-30,27],[-12,42],[10,40],[34,20]],w:[14,17],s:1.7,W:72},
 {b:[[-60,8],[-62,30],[-52,35],[34,35],[58,30],[62,18],[60,4],[-58,4]],c:[[-30,34],[-22,52],[14,52],[28,34]],w:[19,20],s:.4,W:80});
const PROCHES={0:[4],2:[],3:[],4:[0],7:[2,0],8:[0,4],9:[1,5],10:[3,1]};   // couleurs trop proches pour s'affronter
const TRL=['#ff8a1e','#7fe3ff',null,'#c34dff','#5dff6b'];   // null : arc-en-ciel
const RWD=[[2,'c',7,'Rubis','Ruby'],[3,'t',1,'Glace','Ice'],[4,'e',1,'Confettis','Confetti'],[5,'s',4,'Comète','Comet'],[6,'c',8,'Or','Gold'],[7,'t',2,'Arc-en-ciel','Rainbow'],
 [8,'e',2,'Feu d’artifice','Fireworks'],[9,'c',9,'Saphir','Sapphire'],[10,'s',5,'Titan','Titan'],[12,'t',3,'Plasma','Plasma'],[14,'e',3,'Anneaux','Rings'],[16,'c',10,'Émeraude','Emerald'],[20,'t',4,'Toxique','Toxic']];
const RWK={s:['Voiture','Car','🚗'],c:['Couleur','Colour','🎨'],t:['Traînée','Trail','🔥'],e:['Explosion','Explosion','💥']};
const xpLv=()=>Math.floor(xpTotal/XP_PER_LEVEL)+1,own=(k,i)=>{const r=RWD.find(r=>r[1]===k&&r[2]===i);return !r||xpLv()>=r[0]};
Object.assign(D.fr,{s4:'Comète',s5:'Titan',rw:'Récompenses',rwn:'Prochaine récompense',rwa:'Tu as tout débloqué, bravo !',rwh:'Marque des buts pour gagner de l’XP : plus le niveau est difficile, plus tu en gagnes. L’entraînement n’en donne pas.',rwl:'Niveau {0}',rwc:'Classique',rwp:'Clique pour utiliser'});
Object.assign(D.en,{s4:'Comet',s5:'Titan',rw:'Rewards',rwn:'Next reward',rwa:'Everything is unlocked, well done!',rwh:'Score goals to earn XP: harder levels give more. Training gives none.',rwl:'Level {0}',rwc:'Classic',rwp:'Click to use'});
S.tr=intIn(S.tr,0,TRL.length-1,0);S.ex=intIn(S.ex,0,3,0);
if(!own('t',S.tr))S.tr=0;if(!own('e',S.ex))S.ex=0;for(let i=0;i<2;i++){if(!own('s',S.sk[i]))S.sk[i]=0;if(!own('c',S.cl[i]))S.cl[i]=i}
const rwName=r=>S.lang==='en'?r[4]:r[3];
function trailCol(){return S.tr===2?'hsl('+(Math.floor(performance.now()/40)%36*10)+',100%,60%)':TRL[S.tr]}
const rwOn=(k,i)=>k==='s'?S.sk[0]===i:k==='c'?S.cl[0]===i:k==='t'?S.tr===i:S.ex===i;
function rewardsUI(){
  const nx=RWD.find(r=>r[0]>xpLv()),lv=xpLv(),pr=nx?Math.round((xpTotal-0)/((nx[0]-1)*XP_PER_LEVEL)*100):100,en=S.lang==='en'?1:0;
  const card=(k,i,n,l)=>{const ok=!l||lv>=l,sw=k==='c'?`<span style='display:inline-block;width:22px;height:22px;border-radius:6px;background:${PAL[i]}'></span>`:k==='t'?`<span style='display:inline-block;width:46px;height:9px;border-radius:9px;background:${i===2?'linear-gradient(90deg,#f44,#fd4,#4f6,#4cf,#c5f)':`linear-gradient(90deg,transparent,${TRL[i]})`}'></span>`:`<span class='em'>${RWK[k][2]}</span>`;
    return `<button class='tm ${ok&&rwOn(k,i)?'on':''}' data-rw='${k},${i}' ${ok?'':"disabled style='opacity:.45;cursor:default'"}>${sw}<br><b>${n}</b><br><small>${ok?(rwOn(k,i)?'✓':T('rwp')):'🔒 '+T('rwl',l)}</small></button>`};
  return `<h3>🏆 ${T('rw')} · ${T('rwl',lv)}</h3><p>${nx?`${T('rwn')} : <b>${RWK[nx[1]][en]} « ${rwName(nx)} »</b> (${T('rwl',nx[0])})`:T('rwa')}</p><div style='height:9px;border-radius:9px;background:#ffffff20;overflow:hidden'><div style='height:100%;width:${pr}%;background:linear-gradient(90deg,#ffb34a,#ff781e)'></div></div><p><small>${T('rwh')}</small></p>`
   +['s','c','t','e'].map(k=>`<h3>${RWK[k][en]}</h3><div class='g'>${(k==='t'||k==='e'?card(k,0,T('rwc'),0):k==='s'?[0,1,2,3].map(i=>card(k,i,T('s'+i),0)).join(''):PAL_NAMES[S.lang==='en'?'en':'fr'].slice(0,7).map((n,i)=>card(k,i,n,0)).join(''))}${RWD.filter(r=>r[1]===k).map(r=>card(k,r[2],rwName(r),r[0])).join('')}</div>`).join('');
}
function rwUnlock(a,b){const l=RWD.filter(r=>r[0]>a&&r[0]<=b);if(l.length)setTimeout(()=>showReactionToast('🏆 '+T('rwl',b)+' ! '+l.map(r=>RWK[r[1]][S.lang==='en'?1:0]+' « '+rwName(r)+' »').join(', ')),1600)}
// explosion choisie ; renvoie false pour garder la classique
function burstX(t,o){
  const c=cars[me()];if(homeOpen||!S.ex||!c||c.t!==t)return false;const s=-Math.sign(o[0]),R=Math.random;
  if(S.ex===1){const C=['#ff3b6b','#ffd23b','#19c3d6','#7cff4a','#b06bff','#ffffff'];for(let i=0;i<620;i++){const d=norm([rn(1)+s*.8,rn(1)+.9,rn(1)]);spawn(o,mul(d,400+R()*1900),C[i%6],45+R()*45,1.6+R()*1.8,420)}}
  else if(S.ex===2){const C=['#ffd24a','#ff3b6b','#19c3d6','#7cff4a','#ffffff',COL[t]];for(let b=0;b<7;b++){const q=add(o,[s*R()*1500,200+R()*1000,rn(1500)]);for(let i=0;i<88;i++)spawn(q,mul(norm([rn(1),rn(1),rn(1)]),700+R()*500),C[b%6],60,.8+R()*1.2,260)}}
  else for(let r=0;r<4;r++)for(let i=0;i<150;i++){const a=i/150*Math.PI*2,v=900+r*750;spawn(o,[s*(150+r*260),Math.sin(a)*v,Math.cos(a)*v],r%2?'#ffffff':COL[t],70,1+r*.25,0)}
  return true;
}
