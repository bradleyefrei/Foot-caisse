// ===== Compte par code et sauvegarde en ligne (facultatif) : un code secret, sans e-mail ni mot de passe =====
const CPT={on:false,v:0,p:''};try{const d=JSON.parse(localStorage.getItem('fc_compte'));if(d&&typeof d==='object'){CPT.on=d.on===true;CPT.v=intIn(d.v,0,1e9,0);CPT.p=typeof d.p==='string'?d.p.slice(0,40):''}}catch(e){}
const lie=()=>SRV.enligne&&CPT.on&&!!PRM.code,cptSv=()=>{try{localStorage.setItem('fc_compte',JSON.stringify(CPT));localStorage.setItem('fc_premium',JSON.stringify(PRM))}catch(e){}};
const mesDonnees=()=>({x:xpTotal,q:readStats(),e:ECO,s:{sk:S.sk,cl:S.cl,tr:S.tr,ex:S.ex,bl:S.bl,hn:S.hn,kt:S.kt[0]}});
// Fusion sans perte : on garde le meilleur des deux appareils.
function fusion(d,tenue){
  if(!d||typeof d!=='object')return;const a=ECO,b=litEco(d.e||{}),M=Math.max,ml=(x,y)=>x.map((v,i)=>M(v||0,y[i]||0)),per=(x,y,k,v)=>!x?y:!y?x:x[k]===y[k]?Object.assign({},x,{[v]:M(x[v],y[v])}):x[k]>y[k]?x:y;
  ECO=Object.assign({},a,{c:M(a.c,b.c),buy:[...new Set([...a.buy,...b.buy])],st:ml(a.st,b.st),dr:ml(a.dr,b.dr),cup:M(a.cup,b.cup),up:ml(a.up,b.up),best:M(a.best,b.best),tn:a.tn||b.tn,wk:per(a.wk,b.wk,'s','b'),ss:per(a.ss,b.ss,'n','p'),dq:per(a.dq,b.dq,'d','n'),day:a.day&&b.day&&a.day.d===b.day.d?{d:a.day.d,p:ml(a.day.p,b.day.p)}:a.day||b.day});
  xpTotal=M(xpTotal,intIn(d.x,0,1e9,0));const q=readStats(),r=d.q||{};for(const k in q)q[k]=M(+q[k]||0,intIn(r[k],0,1e9,0));
  try{localStorage.setItem('fc_xp',String(xpTotal));localStorage.setItem('fc_stats',JSON.stringify(q));localStorage.setItem('fc_eco',JSON.stringify(ECO))}catch(e){}
  if(tenue&&d.s){const s=d.s,n=(v,m,z)=>intIn(v,0,m,z);S.sk[0]=n(s.sk&&s.sk[0],10,0);S.cl[0]=n(s.cl&&s.cl[0],PAL.length-1,0);S.tr=n(s.tr,TRL.length-1,0);S.ex=n(s.ex,6,0);S.bl=n(s.bl,BSK.length-1,0);S.hn=n(s.hn,4,0);if(s.kt)S.kt[0]=ktIn(s.kt)}
  checkOwn();sv();refreshXP();refreshStats();if(lob()){look();pvK=''}if(homeOpen)home();else if(menuOpen)menu();
}
let cpT=0,cpB=false,cpL='';
function garder(){clearTimeout(cpT);if(lie())cpT=setTimeout(pousser,6000)}   // après chaque gain ou achat, regroupé
async function pousser(vite){
  clearTimeout(cpT);cpT=0;if(!lie()||cpB)return cpB&&garder();cpB=true;
  try{for(let i=0;i<3;i++){const d=mesDonnees(),t=JSON.stringify(d);if(t===cpL)break;const r=await apiP('sauver',{code:PRM.code,donnees:d,version:CPT.v},vite===true);
    if(r.s===200){CPT.v=r.d.version;cpL=t;cptSv();break}if(r.s===409){CPT.v=r.d.version;fusion(r.d.donnees);continue}if(r.s===404){CPT.on=false;cptSv()}break}}catch(e){}cpB=false;
}
addEventListener('visibilitychange',()=>{if(document.hidden&&cpT)pousser(true)});
async function cptLier(code,neuf){   // relie cet appareil à un code, neuf ou existant
  try{
    const r=neuf&&!PRM.code?await apiP('compte',{}):await apiP('charger',{code:code||PRM.code});if(r.s!==200||!r.d){showReactionToast(r.s===404?Z('Code inconnu','Unknown code'):Z('Service indisponible, réessaie plus tard.','Service unavailable, try again later.'));return false}
    const autre=PRM.code&&PRM.code!==r.d.code;PRM.code=r.d.code;if(autre)PRM.packs=[];CPT.on=true;CPT.p=r.d.pseudo;CPT.v=r.d.version||0;cpL='';cptSv();fusion(r.d.donnees,!neuf);
    const p=await apiP('retrouver',{code:PRM.code}).catch(()=>({}));if(p.s===200)setPrem(p.d);await pousser();CLS.t=0;if(menuOpen)menu();showReactionToast('✓ '+(neuf?Z('Sauvegarde en ligne activée','Online save enabled'):Z('Progression retrouvée','Progress restored')));return true;
  }catch(e){showReactionToast(Z('Service indisponible, réessaie plus tard.','Service unavailable, try again later.'));return false}
}
async function cptInit(){if(!lie())return;try{const r=await apiP('charger',{code:PRM.code});if(r.s===200){CPT.p=r.d.pseudo;CPT.v=r.d.version;cptSv();fusion(r.d.donnees);pousser()}else if(r.s===404){CPT.on=false;cptSv()}}catch(e){}}
async function cptDo(a,arme){
  if(a==='cree')return cptLier('',true);
  if(a==='relier'){const c=$('cpc').value.trim();if(!c)return $('cpc').focus();if(PRM.packs.length&&c.toUpperCase().replace(/[^A-Z0-9]/g,'')!==PRM.code.replace(/-/g,'')&&!arme){arm='relier';menu();$('cpc').value=c;return}return cptLier(c,false)}
  if(a==='copie'){try{await navigator.clipboard.writeText(PRM.code);showReactionToast('✓ '+Z('Code copié','Code copied'))}catch(e){}return}
  if(a==='pseudo'){try{const r=await apiP('pseudo',{code:PRM.code});if(r.s===200){CPT.p=r.d.pseudo;cptSv();CLS.t=0;menu()}}catch(e){}return}
  if(a==='efface'){if(!arme){arm='efface';return menu()}try{const r=await apiP('effacer',{code:PRM.code});if(r.s===200||r.s===404){CPT.on=false;CPT.v=0;CPT.p='';if(!PRM.packs.length)PRM.code='';cptSv();CLS.t=0;menu();showReactionToast('✓ '+Z('Données en ligne effacées','Online data deleted'))}}catch(e){}}
}
function pCompte(){
  const o=lie(),sai=`<div class='rt'><input id='cpc' type='text' maxlength='24' autocomplete='off' placeholder='XXXX-XXXX-XXXX-XXXX' aria-label='${Z('Code de joueur','Player code')}'><button data-do='relier'>${arm==='relier'?Z('Appuie encore : tes packs restent liés à l’ancien code','Press again: your packs stay with the old code'):Z('Retrouver ma progression','Restore my progress')}</button></div>`;
  return sec(Z('Sauvegarde en ligne','Online save'),o?`<p>${Z('Ta progression est gardée en ligne. Pour continuer sur un autre appareil, saisis-y ce code. Il est secret et remplace un mot de passe : note-le.','Your progress is kept online. To continue on another device, enter this code there. It is secret and works like a password: write it down.')}</p><p class='cde'><b>${esc(PRM.code)}</b> <button data-do='copie'>${Z('Copier','Copy')}</button></p><p>${Z('Ton pseudo dans les classements : ','Your leaderboard nickname: ')}<b>${esc(CPT.p)}</b> <button data-do='pseudo'>🎲 ${Z('En tirer un autre','Draw another')}</button></p>`:`<p>${Z('Sans elle, ta progression reste sur cet appareil. Elle est gratuite et ne demande ni e-mail ni mot de passe : tu reçois un code secret à garder.','Without it, your progress stays on this device. It is free and needs no email or password: you get a secret code to keep.')}</p><button data-do='cree'>${Z('Activer la sauvegarde en ligne','Enable online save')}</button>`)
  +sec(o?Z('Utiliser un autre code','Use another code'):Z('Tu as déjà un code ?','Already have a code?'),sai)+(o?sec(Z('Effacer','Delete'),`<button data-do='efface'>${arm==='efface'?Z('Appuie encore pour effacer définitivement','Press again to delete permanently'):Z('Effacer mes données en ligne','Delete my online data')}</button><p>${Z('Efface la sauvegarde et les scores en ligne. La progression de cet appareil reste.','Deletes the online save and scores. Progress on this device stays.')}</p>`):'')+`<p><a href='/confidentialite' target='_blank' rel='noopener'>${Z('Confidentialité','Privacy')}</a></p>`;
}
