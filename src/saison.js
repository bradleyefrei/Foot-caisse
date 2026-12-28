// ===== Défi de la semaine et saisons =====
// Semaines du lundi au lundi (heure UTC), saisons par trimestre : même calcul que le serveur (serveur/commun.mjs).
const semNow=()=>Math.floor((Date.now()/864e5-4)/7),saiOf=s=>{const d=new Date((s*7+4)*864e5);return d.getUTCFullYear()*4+Math.floor(d.getUTCMonth()/3)};
const DEFI=[['Ballon géant','Giant ball',{rb:1.7},2,.6],['Lune','Moon',{g:270},2,.6],['Turbo infini','Endless boost',{inf:1},1,.7],['Flipper','Pinball',{bn:1.92},2,.7],['Mini-ballon','Tiny ball',{rb:.65},2,.6],['Arsenal','Arsenal',{pow:1},3,.7],['Panne sèche','Out of fuel',{nb:1},2,.65],['Lune et ballon géant','Moon and giant ball',{g:380,rb:1.7},3,.7],['Plomb','Lead',{g:1100,inf:1},2,.7],['Chaos','Chaos',{pow:1,inf:1,bn:1.85},3,.75]];
const defi=()=>{const s=semNow(),d=DEFI[s%DEFI.length];return{s,n:d[0],en:d[1],mu:d[2],t:d[3],ai:d[4],th:s%TH.length}};
const defiBest=()=>ECO.wk&&ECO.wk.s===semNow()?ECO.wk.b:0,saiPts=()=>ECO.ss&&ECO.ss.n===saiOf(semNow())?ECO.ss.p:0,saison=()=>SAIS[saiOf(semNow())%4];
const jours=n=>{const d=Math.max(1,Math.ceil(n));return d+Z(d>1?' jours':' jour',d>1?' days':' day')};
const finSem=()=>((semNow()+1)*7+4)-Date.now()/864e5,finSai=()=>{let s=semNow();const n=saiOf(s);while(saiOf(s)===n)s++;return s*7+4-Date.now()/864e5};
// Une saison se gagne en jouant : les pièces gagnées dans un match comptent aussi comme points de saison.
function saiAdd(n){
  if(!(n>0))return;const k=saiOf(semNow());if(!ECO.ss||ECO.ss.n!==k)ECO.ss={n:k,p:0};const a=ECO.ss.p,b=ECO.ss.p=Math.min(99999,a+n);
  PAL_S.forEach((t,i)=>{if(a>=t||b<t)return;const g=lotSai(i);if(g.c){ECO.c+=g.c;setTimeout(()=>showReactionToast('🏅 '+Z('Palier de saison : +','Season tier: +')+g.c+Z(' pièces',' coins')),900)}else{if(!ECO.buy.includes(g.k+g.i))ECO.buy.push(g.k+g.i);setTimeout(()=>showReactionToast('🏅 '+Z('Objet de saison : ','Season item: ')+Z(...g.n)),900)}});eco();
}
const PAL_S=[200,600,1200,2000,3000,4000],lotSai=i=>i%2?saison().i[i>>1]:{c:50+i*50};
// ----- score du défi -----
let defiP=null;
const defiPts=c=>clamp(Math.round(c.pts+100*(score[0]-score[1])),0,4000);
function defiStart(){defiP=null;if(!lie())return;const p=defiP={id:null};apiP('debut',{code:PRM.code}).then(r=>{if(r.s===200)p.id=r.d.partie}).catch(()=>{})}
function defiFin(c,L){
  const v=defiPts(c),s=semNow(),o=defiBest();msg=v+' points';msgColor='#ffe08a';if(v>o||!ECO.wk||ECO.wk.s!==s){ECO.wk={s,b:Math.max(o,v)};if(v>o)L.push([Z('Record de la semaine','Weekly best'),Math.min(100,Math.ceil((v-o)/5))])}
  const p=defiP;defiP=null;if(p&&p.id&&lie())apiP('fin',{code:PRM.code,partie:p.id,score:v}).then(r=>{if(r.s===200){CLS.t=0;showReactionToast('🏅 '+Z('Classement de la semaine : place ','Weekly leaderboard: rank ')+r.d.rang)}else if(r.s!==404)showReactionToast(Z('Score non envoyé au classement','Score not sent to the leaderboard'))}).catch(()=>showReactionToast(Z('Score non envoyé au classement','Score not sent to the leaderboard')));
}
// ----- page -----
const CLS={d:null,t:0,o:'semaine',e:false};
async function clsLoad(){if(!SRV.enligne||Date.now()-CLS.t<30e3)return;CLS.t=Date.now();try{const r=await apiP('classement',lie()?{code:PRM.code}:{});CLS.e=r.s!==200;if(r.s===200)CLS.d=r.d}catch(e){CLS.e=true}if(menuOpen&&tab===10)menu()}
function pSaison(){
  clsLoad();const d=defi(),q=saison(),p=saiPts(),x=muTxt(d.mu),l=CLS.d?CLS.d[CLS.o]:[];
  return `<h2 class='tt'>🏅 ${Z('Défi de la semaine','Weekly challenge')}</h2><div class='wk'><div><b>${Z(d.n,d.en)}</b><p>${Z('2 minutes','2 minutes')} · ${d.t} vs ${d.t} · ${x}<br>${Z('Les mêmes règles pour tout le monde. Marque, arrête, gagne avec de l’écart : tout rapporte des points.','Same rules for everyone. Goals, saves and a big winning margin all earn points.')}</p><small>${Z('Ton record : ','Your best: ')}<b>${defiBest()}</b> · ${Z('se termine dans ','ends in ')}${jours(finSem())}</small></div><button data-do='defi' class='py nx'>▶ ${T('play')}</button></div>
  ${sec(Z(...q.n)+' · '+p+Z(' points de saison',' season points')+' · '+Z('encore ','')+jours(finSai())+Z('',' left'),`<div class='pal'>${PAL_S.map((t,i)=>{const g=lotSai(i),o=g.c?p>=t:own(g.k,g.i);return `<div class='${o?'ok':''}'>${g.c?coin(g.c):swatch(g.k,g.i)}<b>${g.c?Z('Pièces','Coins'):Z(...g.n)}</b><small>${o?'✓':t+' pts'}</small></div>`}).join('')}</div><p>${Z('Chaque match rapporte des points. Tout se gagne en jouant, et chaque saison revient tous les ans : rien n’est perdu pour toujours.','Every match earns points. Everything is earned by playing, and each season returns every year: nothing is lost forever.')}</p>`)}
  ${!SRV.enligne?'':sec(Z('Classement','Leaderboard'),!lie()?`<p>${Z('Pour y participer, crée ton code de joueur : un pseudo est tiré au sort, sans e-mail ni mot de passe.','To take part, create your player code: a random nickname is drawn, no email or password.')}</p><button data-do='cree'>${Z('Créer mon code de joueur','Create my player code')}</button>`:`<p>${Z('Tu apparais sous le nom ','You appear as ')}<b>${esc(CPT.p)}</b>.</p>`)}
  ${!SRV.enligne?'':chips('cls',CLS.o,[['semaine',Z('Cette semaine','This week')],['saison',Z('Cette saison','This season')]])+(l.length?`<ol class='cls'>${l.map(r=>`<li class='${r.moi?'moi':''}'><span>${esc(r.pseudo)}</span><b>${nf(r.score)}</b></li>`).join('')}</ol>`:`<p>${CLS.e?Z('Classement indisponible pour le moment.','Leaderboard unavailable right now.'):CLS.d?Z('Personne n’a encore joué : la première place est libre !','Nobody has played yet: first place is free!'):'…'}</p>`)+(CLS.d&&CLS.d.moi&&CLS.o==='semaine'&&CLS.d.moi.rang>50?`<p>${Z('Ta place : ','Your rank: ')}<b>${CLS.d.moi.rang}</b></p>`:'')}`;
}
