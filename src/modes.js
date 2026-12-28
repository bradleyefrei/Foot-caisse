// ===== Modes de jeu : règles, carrière, tournoi, défis, arsenal =====
const Z=(f,e)=>S.lang==='en'?e:f;
LVS.push({ai:.48,g:650},{ai:.85,g:650},{ai:1.1,g:650,bb:7},{ai:.8,g:420});
const LVO=[0,4,1,5,3,6,2,7],XPF=[.5,1,1,1.5,.75,1.25,2,1.25];   // ordre d'affichage, multiplicateur de gains
Object.assign(D.fr,{l3:'Champion',l4:'Amateur',l5:'Expert',l6:'Légende',l7:'Mars',l4d:'Les robots commencent à défendre.',l5d:'Passes, frappes aériennes et peu d’erreurs.',l6d:'Presque sans erreur, avec un turbo qui se recharge.',l7d:'Gravité réduite et robots solides.',
 m3:'Carrière',m4:'Tournoi',m5:'Arsenal',m6:'Contre-la-montre',m7:'Défis',m8:'Sur mesure',m9:'Défi de la semaine',m9d:'Les mêmes règles pour tous, un classement chaque semaine.',m3d:'30 niveaux, 5 mondes et 90 étoiles à gagner.',m4d:'Quart, demie, finale : remporte les trois coupes.',m5d:'Un pouvoir au hasard toutes les 8 secondes : gel, aimant, éclair…',m6d:'60 secondes. But marqué : +15 s. But pris : −10 s.',m7d:'Tirs, aériens et arrêts : 6 séries de 5 essais.',m8d:'Ballon géant, turbo infini, super rebond : invente tes règles.'});
Object.assign(D.en,{l3:'Champion',l4:'Amateur',l5:'Expert',l6:'Legend',l7:'Mars',l4d:'Bots start to defend.',l5d:'Passes, aerials and few mistakes.',l6d:'Almost flawless, with recharging boost.',l7d:'Reduced gravity and solid bots.',
 m3:'Career',m4:'Tournament',m5:'Arsenal',m6:'Time attack',m7:'Drills',m8:'Custom',m9:'Weekly challenge',m9d:'Same rules for everyone, a new leaderboard each week.',m3d:'30 levels, 5 worlds and 90 stars to win.',m4d:'Quarter, semi, final: win all three cups.',m5d:'A random power every 8 seconds: freeze, magnet, lightning…',m6d:'60 seconds. Goal scored: +15 s. Goal conceded: −10 s.',m7d:'Shots, aerials and saves: 6 sets of 5 tries.',m8d:'Giant ball, endless boost, super bounce: make your own rules.'});
const MIC=['⏱️','🥅','🎯','🗺️','🏆','🧨','⏳','🏹','🧪','🏅'];

// ----- sauvegarde : pièces, achats, étoiles -----
let ECO;
function litEco(d){
  const ECO={c:0,buy:[],st:[],dr:[],cup:0,tn:null,best:0,day:null,wk:null,ss:null,dq:null,up:[0,0,0,0,0]};if(!d||typeof d!=='object')return ECO;const st=(a,n)=>Array.from({length:n},(_,i)=>intIn(Array.isArray(a)?a[i]:0,0,3,0));
  ECO.c=intIn(d.c,0,9999999,0);ECO.buy=Array.isArray(d.buy)?d.buy.filter(x=>typeof x==='string').slice(0,600):[];ECO.st=st(d.st,30);ECO.dr=st(d.dr,6);ECO.cup=intIn(d.cup,0,3,0);ECO.best=intIn(d.best,0,999,0);ECO.up=ECO.up.map((_,i)=>intIn(Array.isArray(d.up)?d.up[i]:0,0,5,0));
  const t=d.tn;if(t&&Array.isArray(t.br)&&t.br.length===8&&[...t.br].sort().join()==='0,1,2,3,4,5,6,7'&&t.br[0]===0&&Array.isArray(t.w)&&t.w.length<=3&&t.w.every((w,i)=>Array.isArray(w)&&w.length===(4>>i)&&w.every(x=>intIn(x,0,7,-1)>=0)))ECO.tn={cup:intIn(t.cup,0,2,0),br:t.br,w:t.w,end:t.end===1?1:t.end===-1?-1:0};
  if(d.day&&typeof d.day.d==='string'&&Array.isArray(d.day.p))ECO.day={d:d.day.d,p:[0,1,2].map(i=>intIn(d.day.p[i],0,9999,0))};
  if(d.wk)ECO.wk={s:intIn(d.wk.s,0,1e5,0),b:intIn(d.wk.b,0,4000,0)};if(d.dq)ECO.dq={d:intIn(d.dq.d,0,1e5,0),n:intIn(d.dq.n,0,1e5,0)};if(d.ss)ECO.ss={n:intIn(d.ss.n,0,1e5,0),p:intIn(d.ss.p,0,99999,0)};return ECO}
{let d=null;try{d=JSON.parse(localStorage.getItem('fc_eco')||'null')}catch(e){}ECO=litEco(d)}
const eco=()=>{try{localStorage.setItem('fc_eco',JSON.stringify(ECO))}catch(e){}garder()};
const star=i=>ECO.st[i]||0,stars=()=>ECO.st.reduce((a,b)=>a+(b||0),0),open=i=>i===0||star(i-1)>0;

// ----- carrière : [nom, name, type, équipe, force des robots, minutes, règles spéciales, objectif] -----
const WN=[['Stade des débuts','Rookie Stadium'],['Manoir hanté','Haunted Manor'],['Banquise','Ice Shelf'],['Nuit de feu','Night of Fire'],['Île Turbo','Turbo Island']];
const CAR=[
 ['Premier contact','First touch','m',1,.12,2,{},['g',2]],['Renfort','Backup','m',2,.2,2,{},['t',3]],['Trois et c’est fini','Three and done','p',1,.26,0,{},['w',2]],['Plein turbo','Full boost','m',2,.3,2,{inf:1},['g',2]],['Le mur','The wall','m',2,.38,3,{},['s',2]],['Chef : Boulon','Boss: Bolt','m',1,.5,3,{},['w',2]],
 ['Ballon citrouille','Pumpkin ball','m',2,.42,3,{rb:1.7},['g',2]],['Sorts et pouvoirs','Spells and powers','m',2,.45,3,{pow:1},['g',2]],['Panne sèche','Out of fuel','m',2,.5,3,{nb:1},['cs',0]],['Apesanteur','Weightless','m',2,.5,3,{g:270},['t',4]],['Meute','The pack','m',3,.55,3,{},['m',0]],['Chef : le Baron','Boss: the Baron','p',1,.68,0,{pow:1},['w',2]],
 ['Patinoire','Ice rink','m',2,.58,3,{bn:1.92},['g',3]],['Flocon','Snowflake','m',2,.6,3,{rb:.65},['g',2]],['Tempête','Snowstorm','m',3,.62,3,{pow:1},['s',2]],['Duel polaire','Polar duel','p',1,.68,0,{},['cs',0]],['Boule de neige','Snowball','m',3,.65,3,{rb:1.7,g:380},['m',0]],['Chef : Yéti','Boss: Yeti','m',1,.8,3,{bb:5},['w',2]],
 ['Bouquet','Fireworks','m',2,.72,3,{inf:1},['d',2]],['Ricochets','Ricochets','m',2,.74,3,{bn:1.92,inf:1},['g',3]],['Plomb','Lead','m',2,.76,3,{g:1100},['t',4]],['Arsenal total','Full arsenal','m',3,.8,3,{pow:1,inf:1},['g',2]],['Sans filet','No safety net','p',2,.82,0,{nb:1},['cs',0]],['Chef : Phénix','Boss: Phoenix','m',1,.95,3,{pow:1,bb:6},['w',2]],
 ['Beach-foot','Beach soccer','m',2,.85,3,{rb:1.7,bn:1.85},['g',3]],['Marée haute','High tide','m',3,.88,3,{g:380},['s',3]],['Démolition','Demolition','m',3,.9,3,{inf:1},['d',3]],['Mini-ballon','Tiny ball','m',2,.92,3,{rb:.65,bn:1.85},['m',0]],['Demi-finale','Semi-final','m',3,1,4,{},['w',2]],['Chef : la Légende','Boss: the Legend','m',1,1.1,5,{bb:9},['w',2]]];
const OBJ=(o)=>({g:Z('Marque '+o[1]+' buts toi-même','Score '+o[1]+' goals yourself'),t:Z('Réussis '+o[1]+' tirs cadrés','Make '+o[1]+' shots on goal'),s:Z('Fais '+o[1]+' arrêts','Make '+o[1]+' saves'),d:Z('Démolis '+o[1]+' adversaires','Demolish '+o[1]+' opponents'),cs:Z('Ne prends aucun but','Concede no goal'),m:Z('Termine meilleur joueur','Finish as MVP'),w:Z('Gagne avec 3 buts d’écart','Win by 3 goals')})[o[0]];
const objOk=(o,c,d)=>({g:c.g>=o[1],t:c.sh+c.g>=o[1],s:c.s>=o[1],d:c.dm>=o[1],cs:score[1]===0,m:mvp===c,w:d>=3})[o[0]];
const muTxt=m=>[m.rb>1&&Z('ballon géant','giant ball'),m.rb<1&&Z('mini-ballon','tiny ball'),m.g&&(m.g<650?Z('faible gravité','low gravity'):Z('forte gravité','heavy gravity')),m.inf&&Z('turbo infini','endless boost'),m.nb&&Z('sans turbo','no boost'),m.bn>1.6&&Z('super rebond','super bounce'),m.bn<1.6&&Z('ballon lourd','heavy ball'),m.pow&&Z('pouvoirs','powers')].filter(Boolean).join(' · ');

// ----- sur mesure -----
const MUT=[['rb',['Ballon','Ball'],[['Normal','Normal',0],['Géant','Giant',1.7],['Mini','Tiny',.65]]],['g',['Gravité','Gravity'],[['Selon le niveau','From level',0],['Lune','Moon',270],['Lourde','Heavy',1100]]],['bo',['Turbo','Boost'],[['Normal','Normal',0],['Infini','Endless','inf'],['Aucun','None','nb']]],['bn',['Rebond','Bounce'],[['Normal','Normal',0],['Super','Super',1.92],['Lourd','Heavy',1.3]]],['pow',['Pouvoirs','Powers'],[['Non','No',0],['Oui','Yes',1]]]];
S.mu=MUT.map((m,i)=>intIn(Array.isArray(S.mu)?S.mu[i]:0,0,m[2].length-1,0));
const muOf=()=>{const r={};MUT.forEach((m,i)=>{const v=m[2][S.mu[i]][2];if(!v)return;if(m[0]==='bo')r[v]=1;else r[m[0]]=v});return r};

// ----- tournoi -----
const TEAMS=[['Toi','You'],['Les Boulons','The Bolts'],['Pneus Lisses','Bald Tyres'],['Gang du Klaxon','Honk Gang'],['Turbo Union','Turbo Union'],['Les Cardans','The Drivers'],['FC Cambouis','Grease FC'],['Nitro Club','Nitro Club']];
const CUP=[['Bronze','Bronze','🥉',.3,300],['Argent','Silver','🥈',.58,600],['Or','Gold','🥇',.82,1200]];
function newCup(k){const a=[1,2,3,4,5,6,7].sort(()=>Math.random()-.5);ECO.tn={cup:k,br:[0,...a],w:[],end:0};eco()}
const rnd=()=>{const t=ECO.tn;return t.w.length?t.w[t.w.length-1]:t.br},tnOpp=()=>rnd()[1];
function tnDone(win){
  const t=ECO.tn;if(!t||t.end)return;if(!win){t.end=-1;eco();return}
  const r=rnd(),n=[0];for(let i=2;i<r.length;i+=2)n.push(r[i+(Math.random()<.5?0:1)]);t.w.push(n);if(n.length===1){t.end=1;ECO.cup=Math.max(ECO.cup,t.cup+1)}eco();
}
const RN=()=>[Z('Quart de finale','Quarter-final'),Z('Demi-finale','Semi-final'),Z('Finale','Final')];

// ----- défis : [ballon, vitesse, voiture x, z] ; on attaque vers +x -----
const DRL=[
 {n:['Tirs au but','Open goal'],e:'🥅',t:10,s:[[[3000,0,0],[0,0,0],1200,0],[[3200,0,700],[0,0,0],1400,300],[[3200,0,-900],[0,0,0],1300,-300],[[2400,0,1300],[0,0,0],600,900],[[2600,0,-1500],[0,0,0],700,-1300]]},
 {n:['Ballon qui roule','Rolling ball'],e:'🎳',t:10,s:[[[2400,0,-900],[250,0,450],700,0],[[2600,0,1100],[200,0,-600],800,200],[[1700,0,0],[250,0,200],-100,0],[[3200,0,1600],[0,0,-700],1200,0],[[3300,0,-1800],[-100,0,800],1000,0]]},
 {n:['Rebonds','Bounces'],e:'🏀',t:9,s:[[[2600,400,0],[200,300,0],800,0],[[2800,300,900],[0,600,-250],900,300],[[2600,600,-900],[150,300,250],800,-200],[[2200,300,0],[150,700,120],200,0],[[3000,800,1200],[0,0,-400],900,400]]},
 {n:['Aériens','Aerials'],e:'🚀',t:8,s:[[[3000,700,0],[0,750,0],600,0],[[3200,800,500],[0,800,0],700,300],[[3000,900,-600],[0,750,100],600,-300],[[2600,700,0],[250,900,0],200,0],[[3300,1000,900],[-50,800,-200],700,500]]},
 {n:['Arrêts','Saves'],e:'🧤',t:5,sv:1,s:[[[0,0,0],[-2300,150,60],-4300,500],[[-500,0,900],[-2100,250,-330],-4300,-300],[[0,300,-1200],[-1500,350,330],-4300,300],[[500,200,0],[-1900,450,120],-4500,-500],[[-300,600,1300],[-1700,300,-420],-4400,-500]]},
 {n:['Mur de feu','Fire wall'],e:'🔥',t:5,sv:1,s:[[[800,200,0],[-2300,350,60],-4500,600],[[600,300,1400],[-2200,350,-420],-4500,-700],[[600,500,-1400],[-2200,300,430],-4500,700],[[1000,900,0],[-2300,300,-100],-4600,500],[[400,1000,900],[-2200,350,-330],-4500,-600]]}];
let drT=0;
function drillPlace(){
  const d=DRL[CUR.dr],q=d.s[Math.min(4,score[0]+score[1])],c=cars[0];if(!q)return;
  ball.p=[q[0][0],RB+q[0][1],q[0][2]];ball.v=q[1].slice();ball.w=[0,0,0];place(c,q[2],q[3],Math.atan2(q[0][2]-q[3],q[0][0]-q[2]));c.boost=100;clk=1;drT=d.t;predict();
}
function drillNext(){if(score[0]+score[1]>=5){endGame();return}kickoff();drillPlace();camCut=true;state='intro';st=1}

// ----- règles de la partie en cours -----
const CUR={st:0,dr:0};let R={b:0,m:0,first:5,n:2,dur:300,xp:1,mu:{}},RES=null;
function rules(){
  const l=LVS[S.lv]||LVS[0],r={b:0,m:S.mode,first:5,n:S.team||2,dur:(S.dur||5)*60,lv:l,th:null,solo:false,name:null,xp:XPF[S.lv]||1,mu:{},sub:''};
  if(net.live)return Object.assign(r,{m:0,n:1});
  if(S.mode===1)r.b=1;else if(S.mode===2){r.b=2;r.n=1}
  else if(S.mode===3){const c=CAR[CUR.st];Object.assign(r,{b:c[2]==='p'?1:0,first:3,n:c[3],dur:c[5]*60,lv:{ai:c[4],g:650,bb:c[6].bb},th:CUR.st/6|0,mu:c[6],solo:true,xp:.5+c[4],name:CUR.st%6===5?Z(c[0],c[1]).split(': ').pop().replace(/^./,x=>x.toUpperCase()):null,sub:'★★★ '+OBJ(c[7])})}
  else if(S.mode===4){const t=ECO.tn,k=t.w.length;Object.assign(r,{lv:{ai:CUP[t.cup][3]+k*.12,g:650},solo:true,dur:180,xp:.6+t.cup*.4,name:Z(...TEAMS[tnOpp()]),sub:RN()[k]})}
  else if(S.mode===5){r.mu={pow:1};r.sub=Z('Touche Pouvoir pour utiliser ton objet','Power button to use your item')}
  else if(S.mode===6)Object.assign(r,{dur:60,noOT:true,solo:true});
  else if(S.mode===7)Object.assign(r,{b:2,n:1,solo:true,sub:DRL[CUR.dr].sv?Z('Empêche le ballon d’entrer !','Keep the ball out!'):Z('Marque !','Score!')});
  else if(S.mode===8)r.mu=muOf();
  else if(S.mode===9){const d=defi();Object.assign(r,{dur:120,noOT:true,solo:true,n:d.t,lv:{ai:d.ai,g:650},mu:d.mu,th:d.th,xp:1,name:Z(d.n,d.en),sub:muTxt(d.mu)})}
  return r;
}
function applyRules(r){
  R=r;const m=r.mu;LV=Object.assign({},r.lv||LVS[S.lv],m.g?{g:m.g}:{},m.bb?{bb:m.bb}:{});RB=92.75*(m.rb||1);MU.bn=m.bn||1.6;MU.pow=!!m.pow;MU.nb=!!m.nb;MU.inf=!!m.inf;
  if(R3D){ballM.scale.setScalar(RB/92.75)}
  const t=r.th==null?(S.th0==null?S.th:S.th0):r.th;if(r.th!=null&&S.th0==null)S.th0=S.th;if(t!==S.th)theme(t);if(r.th==null)S.th0=null;sv();
}
function onGoal(t){if(R.m===6){time=Math.max(0,time+(t?-10:15));if(!t)LV.ai=Math.min(1.1,LV.ai+.05)}}

// ----- arsenal -----
const ITM=[['❄️','Gel','Freeze'],['🧲','Aimant','Magnet'],['👊','Coup de poing','Punch'],['🔀','Échange','Swap'],['⚡','Éclair','Lightning'],['🚀','Fusée','Rocket'],['💥','Onde de choc','Shockwave'],['🪝','Grappin','Grapple']];
function useItem(c){
  const k=c.it,d=sub(ball.p,c.p),D=len(d),foes=cars.filter(q=>q.t!==c.t&&q.demo<=0);if(k==null)return false;
  if(k===0){if(ball.dead)return false;ball.fz=2.5;ball.v=[0,0,0]}else if(k===1)c.mg=4;
  else if(k===2){if(D>2600||ball.dead)return false;ball.fz=0;ball.v=mad(ball.v,norm(add(mul(d,1/D),[0,.18,0])),2300);touch.push({c,t:now});predict()}
  else if(k===3){const f=foes.sort((a,b)=>len(sub(a.p,c.p))-len(sub(b.p,c.p)))[0];if(!f)return false;['p','v','f','u','r'].forEach(x=>{const t=c[x];c[x]=f[x];f[x]=t});if(c.i===me())camCut=true}
  else if(k===4)foes.forEach(f=>{f.boost=0;f.v=mul(f.v,.2);HK.fx(f,'bump')});
  else if(k===5){c.boost=100;c.rk=4;c.v=mad(c.v,c.f,900)}
  else if(k===6)cars.forEach(q=>{if(q===c||q.t===c.t)return;const e=sub(q.p,c.p),l=len(e);if(l<2200){q.v=add(q.v,add(mul(norm(e),1500),[0,500,0]));q.gnd=false;q.lock=.2}});
  else if(k===7){if(ball.dead)return false;c.gp=1.1;c.gnd=false;c.lock=.2;c.v=add(c.v,[0,250,0])}
  c.it=null;c.itT=8;HK.fx(c,k===2||k===6?'pw2':'dash');if(R3D)sparks(k===0||k===2?ball.p:c.p,40,['#9fe8ff','#ff4f7b','#ffd24a','#c34dff','#fff36b','#ff8a1e','#ffffff','#7cff4a'][k]);return true;
}
HK.tick=dt=>{
  if(!started||homeOpen)return;
  cars.forEach(c=>{if(MU.nb)c.boost=0;else if(c.t===1&&c.demo<=0&&(LV.bb||c.bb))c.boost=Math.min(100,c.boost+Math.max(LV.bb||0,c.bb||0)*dt)});
  if(!MU.pow||state!=='play')return;
  cars.forEach(c=>{
    if(c.it==null){c.itT=(c.itT==null?4+c.i*.4:c.itT)-dt;if(c.itT<=0){c.it=Math.random()*ITM.length|0;c.bt=1+Math.random()*4;if(c.i===me())fx(c,'pad')}}
    else if(c.demo<=0){const hum=c.i===0||c.i===1&&nLoc()===2;if(hum){if(c.use&&!c.up)useItem(c)}
      else if((c.bt-=dt)<=0){const D=len(sub(ball.p,c.p)),dir=c.t?-1:1,k=c.it,behind=(ball.p[0]-c.p[0])*dir>0;const ok=k===0?threat===c.t:k===2?D<1700&&behind:k===3?!behind:k===1||k===7?D<2800&&behind:true;if(ok||(c.bt<-6&&k!==0&&k!==2))useItem(c);else if(c.bt<-14){c.it=null;c.itT=4}}}
    c.up=!!c.use;
    if(c.mg>0){c.mg-=dt;const d=sub(add(c.p,mad([0,60,0],c.f,170)),ball.p),l=len(d);if(!ball.dead&&l<3200)ball.v=add(mul(ball.v,1-1.4*dt),mul(norm(d),2600*dt))}
    if(c.rk>0){c.rk-=dt;c.boost=100}
    if(c.gp>0){c.gp-=dt;const d=sub(ball.p,c.p);if(len(d)<260)c.gp=0;else c.v=add(c.v,mul(norm(d),4200*dt));const s=len(c.v),m=2300*c.k.v;if(s>m)c.v=mul(c.v,m/s)}
  });
};

// ----- missions du jour -----
const MIS=[['g',5,90,'Marque 5 buts','Score 5 goals','⚽'],['w',2,120,'Gagne 2 matchs','Win 2 matches','🏆'],['s',3,90,'Fais 3 arrêts','Make 3 saves','🧤'],['t',8,90,'Réussis 8 tirs cadrés','Make 8 shots on goal','🎯'],['d',2,105,'Démolis 2 adversaires','Demolish 2 opponents','💥'],['m',1,90,'Sois meilleur joueur','Be the MVP','⭐'],['a',2,75,'Fais 2 passes décisives','Make 2 assists','🤝'],['p',4,75,'Joue 4 matchs','Play 4 matches','🎮']];
function today(){
  const n=new Date(),d=n.getFullYear()+'-'+(n.getMonth()+1)+'-'+n.getDate();if(!ECO.day||ECO.day.d!==d){ECO.day={d,p:[0,0,0]};eco()}
  let h=0;for(const c of d)h=(h*31+c.charCodeAt(0))>>>0;const l=MIS.map((_,i)=>i),o=[];while(o.length<3){o.push(l.splice(h%l.length,1)[0]);h=(h*1103515245+12345)>>>0}return o.map((k,i)=>({m:MIS[k],v:ECO.day.p[i],i}));
}
function mission(v,out){today().forEach(q=>{const a=v[q.m[0]]||0,b=q.v;if(!a||b>=q.m[1])return;const n=Math.min(q.m[1],b+a);ECO.day.p[q.i]=n;if(n>=q.m[1]){out.push([q.m[5]+' '+Z('Mission : ','Mission: ')+Z(q.m[3],q.m[4]),q.m[2]])}})}

// ----- récompense quotidienne : 7 paliers qui se suivent ; un jour manqué ne fait rien perdre -----
const QUO=[50,75,100,125,150,200,400],jourN=()=>{const n=new Date();return Math.floor((n-n.getTimezoneOffset()*6e4)/864e5)};
const quoN=()=>ECO.dq?ECO.dq.n:0,quoOk=()=>!ECO.dq||ECO.dq.d<jourN()||ECO.dq.d>jourN()+1;
function quoPrend(){if(!quoOk())return 0;const g=QUO[quoN()%7];ECO.dq={d:jourN(),n:quoN()+1};ECO.c+=g;eco();return g}

// ----- fin de partie : pièces et étoiles -----
function finish(){
  RES=null;if(net.live){netFin();return}const c=cars[0],d=score[0]-score[1],win=d>0,L=[],r=RES={L,m:R.m,win,st:0,next:null};if(R.b===2&&R.m!==7)return;
  if(R.m===7){const k=CUR.dr,s=Math.max(0,score[0]-2),o=ECO.dr[k]||0;r.st=s;msg=score[0]+' / 5';msgColor='#ffe08a';if(s>o){ECO.dr[k]=s;L.push([Z('Nouvelles étoiles','New stars'),(s-o)*45])}else if(score[0])L.push([Z('Essais réussis','Successful tries'),score[0]*3])}
  else{
    const k=R.xp;L.push([Z('Match joué','Match played'),15]);if(c.g)L.push([Z('Buts marqués : ','Goals scored: ')+c.g,Math.round(15*k)*c.g]);
    if(R.m===9)defiFin(c,L);
    else if(R.m===6){msg=Z('TEMPS ÉCOULÉ : ','TIME UP: ')+score[0]+Z(score[0]>1?' BUTS':' BUT',score[0]===1?' GOAL':' GOALS');msgColor='#ffe08a';if(score[0]>ECO.best){L.push([Z('Nouveau record','New record'),(score[0]-ECO.best)*20]);ECO.best=score[0]}}
    else if(win)L.push([Z('Victoire','Win'),Math.round(80*k)]);
    if(mvp===c&&c.pts)L.push([Z('Meilleur joueur','MVP'),30]);
    if(R.m===3){const s=win?1+(d>=2?1:0)+(objOk(CAR[CUR.st][7],c,d)?1:0):0,o=star(CUR.st);r.st=s;if(s>o){ECO.st[CUR.st]=s;L.push([Z('Nouvelles étoiles','New stars'),(s-o)*60])}if(win&&CUR.st<29)r.next=CUR.st+1}
    if(R.m===4){tnDone(win);const t=ECO.tn;if(t.end===1)L.push([Z('Coupe : ','Cup: ')+Z(CUP[t.cup][0],CUP[t.cup][1]),CUP[t.cup][4]]);else if(win)r.next=0}
    mission({g:c.g,s:c.s,t:c.sh+c.g,d:c.dm,a:c.a,m:mvp===c&&c.pts?1:0,w:win&&R.m!==6?1:0,p:1},L);
  }
  r.sum=L.reduce((a,b)=>a+b[1],0);ECO.c+=r.sum;eco();saiAdd(Math.round(r.sum/1.5));if(R.m===3)for(let i=0;i<30;i++)ECO.st[i]=star(i);
}
