// ===== Réglages de partie =====
let last=0,acc=0,statsSaved=false,msgColor='#ffffff',camCut=true,apPrev=false,endT=0,goalIdx=0,repBoom=false;
const lob=()=>homeOpen||menuOpen&&!started;   // écrans d'accueil et de menu hors partie
const nLoc=()=>net.live?1:(S.loc===2&&!R.solo?2:1),me=()=>net.role==='g'?1:0;
function useAI(){return nLoc()<2&&!net.live&&R.b!==2}
function nameOf(c){if(botK[c.i]&&botK[c.i].n)return Z(...botK[c.i].n);return c.i<2?teamName(c.t):['Turbo','Piston','Gomme','Boulon'][c.i-2]||'Bot'}
function build(){const solo=R.b===2&&!net.live&&nLoc()<2;setup(net.live||R.b===2?1:R.n,solo);cars.forEach(c=>c.inf=(R.b===2||MU.inf)&&!net.live);pfSet();camCut=true}
function newGame(){applyRules(rules());botPrep();net.fini=false;if(R.m===9)defiStart();RES=null;clip=null;endUI(false);score=[0,0];time=R.dur;ot=false;feed=[];statsSaved=false;msgColor='#ffffff';msg='';lastGoal=null;
  try{oppC=useAI()||net.live?randomOpponentColor():-1;look()}catch(e){}
  build();cars.forEach(c=>c.pj=true);state='intro';st=R.b===2&&!net.live?1:3;mvp=null;if(R.m===7)drillPlace()}
let mvp=null,oppC=-1,botK=[];   // botK : voiture et pièces de chaque robot, tirées au début du match
function attract(){botK=[];applyRules({b:0,m:0,first:5,n:2,dur:300,xp:1,mu:{}});oppC=-1;score=[0,0];time=300;ot=false;feed=[];setup(1,true);place(cars[0],0,0,0);ball.p=[-110,RB,-310];cars[0].inf=false;state='play';camCut=true;look()}
function endGame(){state='end';endT=0;mvp=cars.slice().sort((a,b)=>b.pts-a.pts)[0];const w=score[0]===score[1]?-1:score[0]>score[1]?0:1;msgColor=w<0?'#ffffff':COL[w];msg=w<0?T('draw'):teamName(w)+' '+T('wins');cars.forEach(c=>c.on=false);finishStats();finish();fx(null,'end')}

// ===== Commandes =====
const mouse={0:false,2:false},mac=[{},{}];
function input(pi){
  const c=cars[pi===0?me():1],solo=nLoc()<2,L=['KeyA','KeyD','KeyW','KeyS'],A=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'],arrows=pi===0?S.kb===1:S.kb===0;
  const mv=solo?[L,A]:[arrows?A:L],K1=['ShiftLeft','Space','KeyE','KeyF','KeyX'],K2=['ShiftRight','Enter','Slash','Period','Comma'],ac2=solo?[K1,K2]:[pi?K2:K1];
  const k=i=>mv.some(m=>keys[m[i]])?1:0,a=i=>ac2.some(m=>keys[m[i]]);
  let x=k(1)-k(0),y=k(3)-k(2),th=k(2)-k(3),b=a(0),j=a(1),dg=a(2),pw=a(3),dr=a(4),analog=false;
  if(pi===0){b=b||mouse[0];j=j||mouse[2]}
  const p=pads()[pi];
  if(p){
    const ax=n=>{const v=p.axes[n]||0,q=Math.abs(v);if(!isFinite(v)||q<.14)return 0;const m=Math.min(1,(q-.14)/.86);return Math.sign(v)*(.55*m+.45*m*m*m)};
    const bt=n=>p.buttons[n]&&p.buttons[n].pressed,val=n=>p.buttons[n]?Math.max(p.buttons[n].value||0,p.buttons[n].pressed?1:0):0,M=S.map;
    const o=S.stick==='right'?2:0,has=p.axes.length>=o+2,sx=has?ax(o):(bt(15)?1:0)-(bt(14)?1:0),sy=has?ax(o+1):(bt(13)?1:0)-(bt(12)?1:0);
    const go=Math.max(0,...M.gas.map(val)),br=Math.max(0,...M.brake.map(val));
    if(sx||sy)analog=true;x+=sx;y+=sy;
    if(go>.05||br>.05)th+=go-br;else if(Math.abs(sy)>.3)th-=sy;   // gâchettes d'abord, sinon le stick
    if(M.boost.some(bt))b=true;if(M.jump.some(bt))j=true;if(M.dodge.some(bt))dg=true;if(M.power.some(bt))pw=true;if(M.drift.some(bt))dr=true;
    const o2=o?0:2;view[pi].rx=p.axes.length>=o2+2?ax(o2):0;
  }else view[pi].rx=0;
  if(pi===0&&TC.on){if(p&&(analog||p.buttons.some(q=>q.pressed)))tcSet(false);const q=TC.b;x+=TC.x;y+=TC.y;if(TC.x||TC.y)analog=true;if(q.f)th-=1;else if(q.g||q.b)th+=1;b=b||!!q.b;j=j||!!q.j;dr=dr||!!q.r;pw=pw||!!q.p}
  x=clamp(x,-1,1);y=clamp(y,-1,1);th=clamp(th,-1,1);
  const I={th,st:x,pi:y,ya:x,ro:0,b,j,dr,pw};
  if(c){
    if(!c.gnd&&dr){I.ro=x;I.ya=0}
    if(S.asst&&analog&&c.gnd&&th>=0&&(x||th)){I.st=clamp((angTo(c,ball.p)+x*.72)*1.6,-1,1)}
    // touche Esquive : saut + salto en une pression
    const m=mac[pi];if(dg&&!m.p&&!m.on){m.on=true;m.t=c.gnd?0:.1;m.x=x;m.y=y||(!x?-1:0)}m.p=dg;
    if(m.on){m.t+=1/120;if(m.t<.07)I.j=true;else if(m.t<.1)I.j=false;else if(m.t<.16){I.j=true;I.ro=0;I.ya=m.x;I.pi=m.y}else m.on=false}
  }
  return I;
}
const ctrl=(c,i)=>{if(homeOpen)return bot(c,1/120);if(i===0||i===1&&nLoc()===2){const I=input(i);if(MU.pow){c.use=I.pw;I.pw=false}return I}if(i===1){if(net.role==='h')return net.rin;if(R.b===2)return NOIN}const I=bot(c,1/120);if(MU.pow)I.pw=false;return I};
function press1(){const a=anyPress(),r=a&&!apPrev;apPrev=a;return r}

// ===== Boucle de jeu (120 pas par seconde) =====
const snap=()=>({c:cars.map(c=>[c.p,c.f,c.u,c.on,c.sup,c.demo]),b:ball.p,w:ball.w,d:!!ball.dead,v:ball.v});
function record(){if(++recF%2)return;rec.push(snap());if(rec.length>420){rec.shift();goalIdx--}}
let recF=0,camAct=false;
function update(){
  const dt=1/120;
  if(lob())return;
  if(++padF%2)padActs();
  if(menuOpen||paused&&!net.role)return;
  if(net.role==='g'){guestTick(dt);return}
  if(net.role==='h'&&++net.f%8===0)sendSt();
  if(ordT>0)ordT-=dt;
  if(state==='end'){endT+=dt;if(!net.live){if(endT>1.2)endUI(true);return}const p=press1();if(endT>1.5&&p)newGame();return}
  if(state==='intro'){const a=Math.ceil(st);st-=dt;if(Math.ceil(st)!==a&&st>0)fx(null,'tick');if(st<=0){state='play';goT=.9;fx(null,'go')}return}
  if(state==='replay'){if(clipOn()){clipPas();return}repI+=.8/2;const p=press1();
    if(!repBoom&&repI>=goalIdx){repBoom=true;burst3(lastGoal.t,rec[Math.max(0,goalIdx-1)].b);fx(null,'boom')}
    if(repI>=repN||p)afterGoal();else applyRep();return}
  if(goT>0)goT-=dt;
  if(state==='goal'){sim(dt,ctrl);record();st-=dt;if(st<=0){clipGarde();if(S.rep&&!net.live&&R.m!==7&&rec.length>60&&goalIdx>30){state='replay';repI=Math.max(0,goalIdx-260);repN=Math.min(rec.length-1,goalIdx+75);repBoom=false;camCut=true;apPrev=true}else afterGoal()}return}
  if(clk||R.b)clk+=dt;
  if(R.b===0&&clk){if(ot)time+=dt;else{const t0=Math.ceil(time);time=Math.max(0,time-dt);if(time<10&&Math.ceil(time)!==t0)fx(null,'tick')}}
  sim(dt,ctrl);record();
  if(R.m===7&&state==='play'&&(drT-=dt)<=0){const sv=DRL[CUR.dr].sv;score[sv?0:1]++;showReactionToast(sv?'✅ '+Z('Arrêt réussi !','Saved!'):'❌ '+Z('Temps écoulé','Time up'));drillNext();return}
  // à 0:00 le jeu continue tant que le ballon n'a pas touché le sol
  if(state==='play'&&R.b===0&&!ot&&time<=0&&(ball.p[1]<RB+4||ball.fz>0)){if(score[0]===score[1]&&!R.noOT){ot=true;time=0;feed=[];kickoff();camCut=true;state='intro';st=3.5;fx(null,'go')}else endGame()}
}
let padF=0;
function afterGoal(){
  if(R.m===7){drillNext();return}
  if((R.b===1&&!net.live&&Math.max(score[0],score[1])>=R.first)||ot||(R.b===0&&time<=0&&(score[0]!==score[1]||R.noOT))){endGame();return}
  if(R.b===0&&time<=0){ot=true;time=0}
  kickoff();camCut=true;state='intro';st=R.b===2&&!net.live?1:3;
}
function applyRep(){
  const i=Math.floor(repI),k=repI-i,A=rec[i],B=rec[Math.min(rec.length-1,i+1)];
  cars.forEach((c,n)=>{const a=A.c[n],b=B.c[n],far=len(sub(a[0],b[0]))>300;c.p=far?a[0]:lerp3(a[0],b[0],k);c.f=norm(lerp3(a[1],b[1],k));c.u=norm(lerp3(a[2],b[2],k));c.v=far?[0,0,0]:mul(sub(b[0],a[0]),60);ortho(c);c.on=a[3];c.sup=a[4];c.demo=a[5]});
  ball.p=A.d||B.d?A.b:lerp3(A.b,B.b,k);ball.w=A.w;ball.v=A.v;ball.dead=A.d;
}
HK.goalMsg=(t,c)=>{onGoal(t);msgColor=COL[t];goalIdx=rec.length;net.g=t;return T('goal')+' '+(c?nameOf(c):teamName(t))};
HK.burst=(t,o)=>{if(!homeOpen){awardGoalXP(t)}burst3(t,o)};
HK.fx=(c,k,v,p)=>{if(!homeOpen)fx(c,k,v);if(R3D&&p&&v>900)sparks(p,Math.min(26,v/110),k==='bounce'?'#ffffff':c?COL[c.t]:'#ffffff');
  if(R3D&&c&&k==='flip')sparks(c.p,8,'#ffffff');if(k==='pw'&&!homeOpen){pw=70;pwc=c.t}};
HK.boom=c=>{if(!homeOpen)fx(c,'boom');if(R3D){sparks(c.p,70,'#ffb347');sparks(c.p,40,COL[c.t])}};

// ===== En ligne : l'hôte simule, l'invité lisse =====
const r1=v=>Math.round(v*10)/10,r3=v=>Math.round(v*1000)/1000;
function sendSt(){em('st',{v:3,q:++net.seq,c:cars.map(c=>[...c.p.map(r1),...c.v.map(Math.round),...c.f.map(r3),...c.u.map(r3),Math.round(c.boost),(c.on?1:0)|(c.sup?2:0)|(c.gnd?4:0)|(c.demo>0?8:0),c.pts]),b:[...ball.p.map(r1),...ball.v.map(Math.round),...ball.w.map(r1)],x:ball.dead?1:0,p:PADS.map(p=>p.t>0?0:1).join(''),s:score.slice(),t:r1(time),k:state,w:r1(Math.max(0,st)),m:msg.slice(0,60),g:net.g,o:ot?1:0,go:goT>0?1:0})}
function gApply(d){
  const fin=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
  if(!d||d.v!==3||!Number.isSafeInteger(d.q)||d.q<=net.lastSeq||!Array.isArray(d.c)||d.c.length!==2||!d.c.every(a=>fin(a,15))||!fin(d.b,9)||!fin(d.s,2))return;
  if(![...d.c.map(a=>a.slice(0,3)),d.b.slice(0,3)].every(p=>Math.abs(p[0])<7000&&Math.abs(p[2])<5000&&p[1]>-200&&p[1]<2400))return;
  if(![...d.c.map(a=>a.slice(3,6)),d.b.slice(3,6)].every(v=>v.every(x=>Math.abs(x)<=7000)))return;
  if(!d.s.every(v=>Number.isSafeInteger(v)&&v>=0&&v<1e6)||!Number.isFinite(d.t)||d.t<0||d.t>1e5||!Number.isFinite(d.w)||d.w<0||d.w>10||!['intro','play','goal','end'].includes(d.k)||![0,1].includes(d.g)||typeof d.m!=='string'||d.m.length>120||typeof d.p!=='string')return;
  net.lastSeq=d.q;const pk=state;if(pk==='end'&&d.k!=='end'){net.fini=false;statsSaved=false}net.target=d;net.age=0;score=d.s.slice();time=d.t;state=d.k;st=d.w;msg=d.m;net.g=d.g;ot=!!d.o;ball.dead=!!d.x;
  PADS.forEach((p,i)=>p.t=d.p[i]==='0'?1:0);if(d.go&&goT<=0&&pk==='intro')goT=.9;
  if(d.k==='goal'&&pk!=='goal'){msgColor=COL[d.g];if(d.g===1)awardGoalXP(0);fx(null,'goal');burst3(d.g,ball.p)}
  if(d.k==='end'&&pk!=='end'){endT=0;const w=score[0]===score[1]?-1:score[0]>score[1]?0:1;msgColor=w<0?'#ffffff':COL[w];mvp=cars[cars[1].pts>cars[0].pts?1:0];finishStats();netFin()}
  msg=d.k==='end'?(score[0]===score[1]?T('draw'):teamName(score[0]>score[1]?0:1)+' '+T('wins')):d.k==='goal'?T('goal')+' '+teamName(d.g):'';
  if(d.k==='intro'&&pk!=='intro')camCut=true;
}
function guestTick(dt){
  now+=dt;if(goT>0)goT-=dt;const I=input(0);net.jl=net.jl||I.j;net.pl=net.pl||I.pw;
  if(++net.f%8===0){em('inp',{th:r1(I.th),st:r3(I.st),pi:r3(I.pi),ya:r3(I.ya),ro:r3(I.ro),b:!!I.b,j:!!net.jl,dr:!!I.dr,pw:!!net.pl});net.jl=net.pl=false}
  const d=net.target;if(!d)return;net.age+=dt;const e=Math.min(net.age,.2),k=Math.min(1,dt*18);
  const go=(p,v,q)=>{const t=[q[0]+q[3]*e,Math.max(17,q[1]+q[4]*e),q[2]+q[5]*e];return len(sub(t,p))>700?t:lerp3(mad(p,v,dt),t,k)};
  cars.forEach((c,i)=>{const a=d.c[i];c.v=a.slice(3,6);c.p=go(c.p,c.v,a);c.f=norm(lerp3(c.f,a.slice(6,9),k*1.4));c.u=norm(lerp3(c.u,a.slice(9,12),k*1.4),UP);ortho(c);c.boost=a[12];c.on=!!(a[13]&1);c.sup=!!(a[13]&2);c.gnd=!!(a[13]&4);c.demo=a[13]&8?1:0;c.pts=a[14];c.wr+=dot(c.v,c.f)*dt/15});
  ball.v=d.b.slice(3,6);ball.p=go(ball.p,ball.v,d.b);ball.w=d.b.slice(6,9);
}
const inpIn=d=>{const n=v=>clamp(+v||0,-1,1);d=d||{};return{th:n(d.th),st:n(d.st),pi:n(d.pi),ya:n(d.ya),ro:n(d.ro),b:!!d.b,j:!!d.j,dr:!!d.dr,pw:!!d.pw}};

// ===== Rendu 3D =====
let R3D=false,scene,ren,cam,carM=[],ballM,ballRing,ballSh,padM=[],GL=[],shake=0,flash=0,flashG=0,pw=0,pwc=0,grassC,grassT,wallMat,filMat,crowdMat,hemi,sun,deco,pts,PP,trails=[],shock,fwT=0,tm0=0;
const view=[{d:[1,0,0],up:[0,1,0],y:0,rx:0,fov:0},{d:[-1,0,0],up:[0,1,0],y:0,rx:0,fov:0}];
const MAXP=1800;
function outline(d){   // contour de l'arène, à la distance d des murs
  const out=[],an=[],N=220;for(let i=0;i<N;i++)an.push(i/N*Math.PI*2);const g0=Math.atan2(GW,FX);
  [g0,-g0,Math.PI-g0,Math.PI+g0].forEach(a=>an.push((a+Math.PI*2)%(Math.PI*2)));an.sort((a,b)=>a-b);
  for(const a of an){const cx=Math.cos(a),cz=Math.sin(a);let lo=0,hi=9000;for(let i=0;i<40;i++){const m=(lo+hi)/2;hz(cx*m,cz*m)[0]>d?lo=m:hi=m}out.push([cx*lo,cz*lo])}return out;
}
function sideMesh(rows,uvk,mat,mouth){
  const P=[],U=[],C=[],I=[],n=rows[0].length,c0=new THREE.Color(COL[0]),c1=new THREE.Color(COL[1]),w=new THREE.Color(0xffffff);let L=0;
  for(let i=0;i<=n;i++){const k=i%n;if(i){const a=rows[0][i-1],b=rows[0][k];L+=Math.hypot(a[0]-b[0],a[2]-b[2])}
    rows.forEach((r,j)=>{const q=r[k];P.push(q[0],q[1],q[2]);U.push(L/uvk,q[1]/uvk);const t=Math.min(1,Math.abs(q[0])/3500),c=(q[0]<0?c0:c1).clone().lerp(w,.55-.45*t);C.push(c.r,c.g,c.b)})}
  const m=rows.length;for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){
    const a=rows[0][i],b=rows[0][(i+1)%n];if(mouth&&Math.abs(a[2])<=GW+2&&Math.abs(b[2])<=GW+2&&Math.abs(a[0])>4000&&rows[j+1][i][1]<=GH+1)continue;
    const q=i*m+j;I.push(q,q+1,q+m,q+1,q+m+1,q+m)}
  const g3=new THREE.BufferGeometry();g3.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g3.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g3.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g3.setIndex(I);g3.computeVertexNormals();return new THREE.Mesh(g3,mat);
}
function hexTex(line,bg){const c=document.createElement('canvas');c.width=222;c.height=128;const x=c.getContext('2d');if(bg){x.fillStyle=bg;x.fillRect(0,0,222,128)}x.strokeStyle=line;x.lineWidth=3;
  const R=42.7,h=74;for(let r=-1;r<4;r++)for(let q=-1;q<5;q++){const X=q*h+(r&1?h/2:0),Y=r*R*1.5;x.beginPath();for(let k=0;k<6;k++){const a=Math.PI/3*k+Math.PI/6;x.lineTo(X+R*Math.cos(a),Y+R*Math.sin(a))}x.closePath();x.stroke()}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
const GR=[['#1d7040','#0f4d2c','#e8f7ec'],['#4b2c5c','#2c1838','#ffb06a'],['#7f97b0','#667e99','#eef5ff'],['#1d3c62','#112440','#ffe08a'],['#a5834c','#8a6a38','#fff6e0']];
function paintGrass(i){
  const p=grassC.getContext('2d'),w=grassC.width,h=grassC.height,G=GR[i],s=w/(FX*2),X=x=>(x+FX)*s,Z=z=>(z+FZ)*s;
  for(let k=0;k<20;k++){p.fillStyle=k%2?G[0]:G[1];p.fillRect(k*w/20,0,w/20+1,h)}
  p.globalAlpha=.07;for(let k=0;k<9000;k++){p.fillStyle=k%2?'#000':'#fff';p.fillRect(Math.random()*w,Math.random()*h,2,5)}p.globalAlpha=1;
  [[0,0],[1,w]].forEach(a=>{const l=p.createLinearGradient(a[1],0,w/2,0);l.addColorStop(0,COL[a[0]]+'48');l.addColorStop(.8,COL[a[0]]+'00');p.fillStyle=l;p.fillRect(Math.min(a[1],w/2),0,w/2,h)});
  p.strokeStyle=G[2]+'cc';p.lineWidth=9;p.beginPath();p.moveTo(w/2,0);p.lineTo(w/2,h);p.stroke();p.beginPath();p.arc(w/2,h/2,920*s,0,7);p.stroke();p.fillStyle=G[2];p.beginPath();p.arc(w/2,h/2,16,0,7);p.fill();
  [-1,1].forEach(q=>{p.strokeRect(q<0?X(-FX):X(FX-1500),Z(-1900),1500*s,3800*s);p.strokeRect(q<0?X(-FX):X(FX-620),Z(-1200),620*s,2400*s);p.beginPath();p.arc(X(q*(FX-1500)),h/2,520*s,q<0?-Math.PI/2:Math.PI/2,q<0?Math.PI/2:Math.PI*1.5);p.stroke();p.lineWidth=16;p.strokeStyle=COL[q<0?0:1];p.beginPath();p.moveTo(X(q*(FX-14)),Z(-GW));p.lineTo(X(q*(FX-14)),Z(GW));p.stroke();p.lineWidth=9;p.strokeStyle=G[2]+'cc'});
  if(grassT)grassT.needsUpdate=true;
}
// voitures : [longueur,hauteur caisse,profil caisse,profil cabine,rayon roues av/ar,aileron]
const BODY=[
 {b:[[-58,4],[-60,17],[-52,22],[20,21],[52,14],[62,8],[62,0],[-56,0]],c:[[-44,21],[-32,37],[2,37],[24,20]],w:[15,16],s:1,W:70},
 {b:[[-60,4],[-62,20],[-54,25],[18,25],[58,21],[63,14],[62,0],[-58,0]],c:[[-34,24],[-24,38],[2,38],[14,24]],w:[15,18],s:.7,W:76},
 {b:[[-50,8],[-54,18],[-44,23],[22,23],[46,16],[54,10],[50,4],[-48,4]],c:[[-34,22],[-26,44],[4,44],[20,22]],w:[19,21],s:0,W:56},
 {b:[[-60,2],[-62,14],[-50,18],[10,17],[52,8],[66,3],[64,-2],[-58,-2]],c:[[-40,16],[-20,29],[4,29],[30,14]],w:[14,15],s:1.4,W:74}];
function buildCar(col,sk,kt){
  kt=kt||KT0;const B0=BODY[sk]||BODY[0],kl=1+kt.l*.012,kw=1+kt.w*.012,kh=1+kt.h*.018,kr=1+kt.r*.02,fo=a=>a.map(q=>[q[0]*kl,q[1]*(q[1]>0?kh:1)]),B={b:fo(B0.b),c:fo(B0.c),w:B0.w.map(r=>r*kr),s:B0.s,W:B0.W*kw},G=new THREE.Group(),mat=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.32,metalness:.35},o||{}));
  const ext=(p,w,m,bv)=>{const s=new THREE.Shape();p.forEach((q,i)=>i?s.lineTo(q[0],q[1]):s.moveTo(q[0],q[1]));const g3=new THREE.ExtrudeGeometry(s,{depth:w-bv*2,bevelEnabled:true,bevelSize:bv*.7,bevelThickness:bv,bevelSegments:2,steps:1});g3.translate(0,0,-(w-bv*2)/2);const o=new THREE.Mesh(g3,m);o.castShadow=true;G.add(o);return o};
  const add3=(g3,m,x,y,z)=>{const o=new THREE.Mesh(g3,m);o.position.set(x,y,z);o.castShadow=true;G.add(o);return o},box=(a,b,c,x,y,z,m)=>add3(new THREE.BoxGeometry(a,b,c),m,x,y,z);
  const gold=mat(0xffc23a,{metalness:.65,roughness:.25,emissive:0xa86a00,emissiveIntensity:.35}),[paint,toit]=peinture(kt.f,col,mat,gold),dark=mat(0x10151f,{roughness:.6}),glass=mat(0x16304a,{roughness:.1,metalness:.7,emissive:0x2a6a96,emissiveIntensity:.25}),white=mat(0xf4f7fb);
  ext(B.b,B.W,paint,5).position.y=-8;ext(B.c,B.W*.72,glass,5).position.y=-8;
  const top=B.c,dome=top.length>4,tx0=dome?-12*kl:top[1][0],tx1=dome?12*kl:top[2][0],ty=dome?Math.max(...top.map(q=>q[1])):top[1][1];box(tx1-tx0+2,3,B.W*.66,(tx0+tx1)/2,ty-6,0,toit);
  if(!kt.m)box(74*kl,3,B.W*.2,14*kl,(sk===3?7:12)*kh,0,white).rotation.z=-.1;box(10,8,B.W+8,-54*kl,-7,0,dark);box(8,6,B.W+4,57*kl,-9,0,dark);box(70*kl,6,B.W+8,2*kl,-10,0,dark);
  const bx=B.b.map(q=>q[0]),rx=Math.min(...bx)+5,dk=Math.max(...B.b.filter(q=>q[0]<rx+22).map(q=>q[1]))-8+3,wx=[38*kl,-36*kl];
  if(B.s&&!kt.a){box(12,2.5,B.W+4,-56*kl,14*kh+13*B.s,0,toit);[-1,1].forEach(s=>box(6,13*B.s,3,-55*kl,8*kh+6*B.s,s*B.W*.36,dark))}
  if(sk===1&&!kt.m)box(20,8,22,30*kl,20*kh,0,dark);if(sk===2)[-1,1].forEach(s=>box(5,30*kh,4,-30*kl,20*kh,s*20*kw,white));
  atelier3(kt,{box,add3,mat,paint,dark,white,gold,B,W:B.W,dk,rx,fx3:Math.max(...bx),top,tx0,tx1,ty,wx,col});
  const hl=new THREE.MeshBasicMaterial({color:0xfff6d8}),rl=new THREE.MeshBasicMaterial({color:0xff3038});
  [-1,1].forEach(s=>{box(4,5,13,(sk===2?51:60)*kl,sk===3?-3:2,s*B.W*.36,hl);box(3,4,14,-61*kl,6,s*B.W*.34,rl)});
  const nz=new THREE.Mesh(new THREE.CylinderGeometry(7,9,10,14),mat(0x59636f,{metalness:.8}));nz.rotation.z=Math.PI/2;nz.position.set(-64*kl,-1,0);G.add(nz);
  const fl=new THREE.Mesh(new THREE.ConeGeometry(9,58,12),new THREE.MeshBasicMaterial({color:0xffc04a,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}));fl.rotation.z=Math.PI/2;fl.position.set(-96,-1,0);G.add(fl);
  const wh=[];[[wx[0],-1,0],[wx[0],1,0],[wx[1],-1,1],[wx[1],1,1]].forEach(q=>{const r=B.w[q[2]],piv=new THREE.Group(),sp=new THREE.Group();piv.position.set(q[0],r-17,q[1]*(B.W/2+1));
    const t=new THREE.Mesh(new THREE.CylinderGeometry(r,r,15,20),dark);t.rotation.x=Math.PI/2;t.castShadow=true;sp.add(t);if(kt.j)sp.add(jante(kt.j,r,mat,col,gold));else{const h=new THREE.Mesh(new THREE.CylinderGeometry(r*.58,r*.58,16,6),mat(0xcfd8e2,{metalness:.8}));h.rotation.x=Math.PI/2;sp.add(h)}piv.add(sp);G.add(piv);wh.push({piv,sp,f:!q[2]})});
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(150,110),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.28,blending:THREE.AdditiveBlending,depthWrite:false,map:softTex()}));gl.rotation.x=-Math.PI/2;gl.position.y=-15.5;G.add(gl);
  souder(G,[fl,gl]);wh.forEach(w=>{w.sp.children.filter(o=>o.isGroup).forEach(j=>{j.updateMatrix();j.children.slice().forEach(o=>w.sp.add(o));w.sp.remove(j)});souder(w.sp,[])});
  G.userData={fl,wh,gl,kl};G.matrixAutoUpdate=false;return G;
}
// Réunit les morceaux de même matière : une voiture très décorée se dessine aussi vite qu'une simple.
function souder(G,sauf){
  const M=new Map();for(const o of G.children.slice())if(o.isMesh&&!sauf.includes(o)){if(!M.has(o.material))M.set(o.material,[]);M.get(o.material).push(o)}
  M.forEach((l,m)=>{
    const g3=l.map(o=>{o.updateMatrix();const a=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();a.applyMatrix4(o.matrix);o.geometry.dispose();G.remove(o);return a}),n=g3.reduce((a,b)=>a+b.attributes.position.count,0),r=new THREE.BufferGeometry();
    for(const k of['position','normal']){const t=new Float32Array(n*3);let i=0;for(const q of g3){t.set(q.attributes[k].array,i);i+=q.attributes[k].array.length}r.setAttribute(k,new THREE.BufferAttribute(t,3))}
    const o=new THREE.Mesh(r,m);o.castShadow=true;G.add(o)});
}
let _st;function softTex(){if(_st)return _st;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(1,'#fff0');x.fillStyle=r;x.fillRect(0,0,64,64);return _st=new THREE.CanvasTexture(c)}
function look(){
  for(let i=0;i<2;i++)COL[i]=PAL[net.live?(i===me()?S.cl[0]:oppC>=0?oppC:S.cl[1]):i===1&&oppC>=0?oppC:S.cl[i]];
  if(!R3D)return;
  carM.forEach(m=>{scene.remove(m);m.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})});carM=[];
  for(let i=0;i<6;i++){const m=buildCar(COL[i%2],botK[i]?botK[i].sk:i<2?(net.live?(i===me()?S.sk[0]:net.osk||0):S.sk[i]):(S.sk[i%2]+(i>>1))%4,botK[i]?botK[i].kt:i>1?null:net.live?(i===me()?S.kt[0]:net.okt):i&&nLoc()<2?null:S.kt[i]);m.visible=false;scene.add(m);carM.push(m);trails[i].mat.color.set(COL[i%2])}
  arenaColors();paintGrass(S.th);
}
let sides=[],goalMats=[[],[]];
function arenaColors(){
  sides.forEach(m=>{scene.remove(m);m.geometry.dispose()});sides=[];
  const row=(d,y)=>outline(d).map(q=>{const op=Math.abs(q[0])>4000&&Math.abs(q[1])<=GW+2;return[q[0],op?Math.max(y,Math.min(GH,CH)):y,q[1]]});
  const fil=[];for(let k=0;k<=8;k++){const a=k/8*Math.PI/2;
    fil.push(outline(0).map(q=>{const nearG=Math.abs(q[0])>4000&&Math.abs(q[1])<GW+400,R=nearG?Math.max(1,floorR(q[1])):RF,op=nearG&&Math.abs(q[1])<=GW+2,h=hz(q[0]*.999,q[1]*.999),d=R*(1-Math.sin(a));return op?[q[0],GH,q[1]]:[q[0]+h[1]*d,R*(1-Math.cos(a)),q[1]+h[2]*d]}))}
  const top=[];for(let k=0;k<=6;k++){const a=k/6*Math.PI/2;top.push(row(RF*(1-Math.cos(a)),CH-RF+RF*Math.sin(a)))}
  const walls=[fil[8].map(q=>q.slice()),row(0,GH),row(0,1200),row(0,CH-RF)];
  const a=sideMesh(fil,420,filMat,true),b=sideMesh(walls,420,wallMat,true),c=sideMesh(top,420,wallMat,false);a.receiveShadow=true;[a,b,c].forEach(m=>{scene.add(m);sides.push(m)});
  [0,1].forEach(t=>{goalMats[t].forEach(m=>{m.color.set(COL[t]);if(m.emissive)m.emissive.set(COL[t])});GL[t]&&GL[t].color.set(COL[t])});
}
function initGL(){
  ren=new THREE.WebGLRenderer({canvas:document.getElementById('gl'),antialias:true,powerPreference:'high-performance'});
  ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.setScissorTest(true);
  scene=new THREE.Scene();scene.background=new THREE.Color(0x0b1a36);scene.fog=new THREE.Fog(0x0b1a36,9000,26000);
  cam=new THREE.PerspectiveCamera(60,16/9,8,40000);
  hemi=new THREE.HemisphereLight(0xcfe2ff,0x4a6a5c,.66);scene.add(hemi);
  sun=new THREE.DirectionalLight(0xfff3e0,.62);sun.position.set(2600,7000,3200);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-6200,right:6200,top:4800,bottom:-4800,near:500,far:16000});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;scene.add(sun);
  const std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8,metalness:.05},o||{})),bas=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c},o||{}));
  const add3=(m,x,y,z)=>{m.position.set(x,y,z);scene.add(m);return m};
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(60000,60000),std(0x0b1420));ground.rotation.x=-Math.PI/2;add3(ground,0,-12,0);
  grassC=document.createElement('canvas');grassC.width=2048;grassC.height=1638;paintGrass(0);grassT=new THREE.CanvasTexture(grassC);grassT.anisotropy=8;
  const gz=new THREE.Mesh(new THREE.PlaneGeometry(FX*2,FZ*2),std(0xffffff,{map:grassT,roughness:.95,metalness:0}));gz.rotation.x=-Math.PI/2;gz.receiveShadow=true;scene.add(gz);
  filMat=std(0xffffff,{vertexColors:true,map:hexTex('#ffffff','#7d8896'),side:THREE.DoubleSide,roughness:.6,transparent:true,opacity:.62});
  wallMat=bas(0xffffff,{vertexColors:true,map:hexTex('#ffffffcc'),transparent:true,opacity:.26,side:THREE.DoubleSide,depthWrite:false,fog:false});
  // buts
  [0,1].forEach(t=>{const s=t?1:-1,fr=std(COL[t],{emissive:COL[t],emissiveIntensity:.75}),fl=bas(COL[t],{transparent:true,opacity:.22,depthWrite:false}),pan=bas(COL[t],{transparent:true,opacity:.13,side:THREE.DoubleSide,depthWrite:false});goalMats[t]=[fr,fl,pan];
    const cy=(L,x,y,z,ax)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(18,18,L,12),fr);if(ax)m.rotation[ax]=Math.PI/2;return add3(m,x,y,z)};
    [-1,1].forEach(q=>{cy(GH+18,s*(FX+14),GH/2,q*(GW+14));cy(GH,s*(FX+GD),GH/2,q*(GW+10));cy(GD,s*(FX+GD/2),GH+10,q*(GW+10),'z')});cy(GW*2+64,s*(FX+14),GH+14,0,'x');cy(GW*2+20,s*(FX+GD),GH+10,0,'x');
    const pl=(w,h,x,y,z,rx,ry,m)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.rotation.set(rx,ry,0);return add3(o,x,y,z)};
    pl(GD,GW*2,s*(FX+GD/2),1.5,0,-Math.PI/2,0,std(0x1b2636));pl(GD,GW*2,s*(FX+GD/2),3,0,-Math.PI/2,0,fl);pl(GD,GW*2,s*(FX+GD/2),GH,0,-Math.PI/2,0,pan);pl(GW*2,GH,s*(FX+GD),GH/2,0,0,Math.PI/2,pan);[-1,1].forEach(q=>pl(GD,GH,s*(FX+GD/2),GH/2,q*GW,0,0,pan));
    const N=[],V3=(x,y,z)=>N.push(x,y,z),x0=s*FX,x1=s*(FX+GD);
    for(let z=-GW;z<=GW;z+=GW/9){V3(x1,0,z);V3(x1,GH,z);V3(x0,GH,z);V3(x1,GH,z)}for(let y=0;y<=GH;y+=GH/7){V3(x1,y,-GW);V3(x1,y,GW);[-GW,GW].forEach(z=>{V3(x0,y,z);V3(x1,y,z)})}for(let k=0;k<=8;k++){const x=x0+(x1-x0)*k/8;V3(x,GH,-GW);V3(x,GH,GW);[-GW,GW].forEach(z=>{V3(x,0,z);V3(x,GH,z)})}
    const ng=new THREE.BufferGeometry();ng.setAttribute('position',new THREE.Float32BufferAttribute(N,3));scene.add(new THREE.LineSegments(ng,new THREE.LineBasicMaterial({color:0xe5f4ff,transparent:true,opacity:.38})));
    const L=new THREE.PointLight(COL[t],.5,3600);L.position.set(s*(FX+200),480,0);scene.add(L);GL[t]=L});
  // tribunes et public
  const cc2=document.createElement('canvas');cc2.width=1024;cc2.height=256;const x=cc2.getContext('2d');x.fillStyle='#101a29';x.fillRect(0,0,1024,256);const pc=['#1c5481','#286d93','#173c66','#b58a37','#879eae','#a34a3a','#d8dde4','#3a4c60','#c98a5a'];
  for(let r=0;r<20;r++){x.fillStyle=r%2?'#16243a':'#1b2c44';x.fillRect(0,r*12.8,1024,12.8);for(let c=0;c<128;c++)if(Math.random()<.82){x.fillStyle=pc[Math.random()*pc.length|0];x.fillRect(c*8+1,r*12.8+4,6,8);x.fillStyle='#d9a884';x.fillRect(c*8+2,r*12.8+1,4,4)}}
  const ct=new THREE.CanvasTexture(cc2);ct.wrapS=THREE.RepeatWrapping;crowdMat=bas(0x8a94a4,{map:ct,side:THREE.DoubleSide});
  const stand=(w,ang,dist)=>{const gr=new THREE.Group();gr.rotation.y=ang;[[0,500,2300],[2150,2500,2100]].forEach((q,k)=>{const g3=new THREE.PlaneGeometry(w+q[0]*.9,q[2]),uv=g3.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*w/2600);const m=new THREE.Mesh(g3,crowdMat);m.rotation.x=-.95+k*.18;m.position.set(0,q[1]+300,-(dist+900+q[0]));gr.add(m);
      const bd=new THREE.Mesh(new THREE.BoxGeometry(w+q[0]*.9,150,40),std(0x0b3c69,{emissive:k?0x1c86c9:0x0b5f9d,emissiveIntensity:.7}));bd.position.set(0,q[1]-440,-(dist+230+q[0]));gr.add(bd)});scene.add(gr)};
  stand(8400,0,FZ+500);stand(8400,Math.PI,FZ+500);stand(6400,Math.PI/2,FX+1100);stand(6400,-Math.PI/2,FX+1100);[1,3,5,7].forEach(k=>stand(4300,k*Math.PI/4,CR*Math.SQRT1_2+1300));
  [-1,1].forEach(a=>[-1,1].forEach(b=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(50,80,6400,10),std(0x344b61,{metalness:.7}));add3(p,a*7400,3200,b*6300);const h=new THREE.Mesh(new THREE.BoxGeometry(1100,420,120),bas(0xf4faff,{fog:false}));h.lookAt(new THREE.Vector3(-a*7400,-6000,-b*6300));add3(h,a*7400,6400,b*6300)}));
  const roof=new THREE.Mesh(new THREE.SphereGeometry(14000,40,16,0,Math.PI*2,0,Math.PI/2),bas(0x79b8e4,{wireframe:true,transparent:true,opacity:.07,fog:false}));add3(roof,0,-900,0);
  // pastilles de turbo
  PADS.forEach(p=>{const G=new THREE.Group(),b=new THREE.Mesh(new THREE.CylinderGeometry(p.big?120:52,p.big?140:62,p.big?14:8,p.big?28:18),std(0x2a3442,{metalness:.6,roughness:.4}));b.position.y=3;G.add(b);
    const on=new THREE.Group();const gl=new THREE.Mesh(new THREE.CylinderGeometry(p.big?92:38,p.big?92:38,p.big?18:12,24),bas(0xffb52e));gl.position.y=4;on.add(gl);
    const hl=new THREE.Mesh(new THREE.PlaneGeometry(p.big?520:230,p.big?520:230),bas(0xffa21f,{map:softTex(),transparent:true,opacity:.45,blending:THREE.AdditiveBlending,depthWrite:false}));hl.rotation.x=-Math.PI/2;hl.position.y=14;on.add(hl);
    if(p.big){const o=new THREE.Mesh(new THREE.IcosahedronGeometry(52,1),bas(0xffcf5a));o.position.y=125;on.add(o);const rg=new THREE.Mesh(new THREE.TorusGeometry(78,5,8,32),bas(0xfff0b8));rg.position.y=125;on.add(rg);G.userData={o,rg}}
    G.add(on);G.userData.on=on;G.position.set(p.x,0,p.z);scene.add(G);padM.push(G)});
  // ballon
  const bc=document.createElement('canvas');bc.width=1024;bc.height=512;const q=bc.getContext('2d');q.fillStyle='#d5dee6';q.fillRect(0,0,1024,512);q.strokeStyle='#54687c';q.lineWidth=7;
  const poly=(cx,cy,r,n,ro,col)=>{q.beginPath();for(let k=0;k<n;k++){const a=ro+k*Math.PI*2/n;q.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}q.closePath();q.fillStyle=col;q.fill();q.stroke()};
  for(let r=0;r<5;r++)for(let c=0;c<9;c++){const X=c*128+(r%2)*64-64+64,Y=r*112+30;(r+c)%3===0?poly(X,Y,46,6,Math.PI/6,'#26394c'):poly(X,Y,58,6,Math.PI/6,'#eef3f7')}
  const bt=new THREE.CanvasTexture(bc);bt.anisotropy=8;ballM=new THREE.Mesh(new THREE.SphereGeometry(RB,40,28),std(0xffffff,{map:bt,roughness:.35,emissive:0x1a2a3a,emissiveIntensity:.4}));ballM.castShadow=true;scene.add(ballM);
  ballRing=new THREE.Mesh(new THREE.RingGeometry(88,100,48),bas(0xffffff,{transparent:true,opacity:.7,side:THREE.DoubleSide,depthWrite:false}));ballRing.rotation.x=-Math.PI/2;scene.add(ballRing);
  ballSh=new THREE.Mesh(new THREE.CircleGeometry(92,32),bas(0x04100a,{transparent:true,opacity:.35,depthWrite:false}));ballSh.rotation.x=-Math.PI/2;scene.add(ballSh);
  // particules
  const pg=new THREE.BufferGeometry();PP={i:0,g:pg,p:new Float32Array(MAXP*3),c:new Float32Array(MAXP*3),s:new Float32Array(MAXP),a:new Float32Array(MAXP),v:new Float32Array(MAXP*3),l:new Float32Array(MAXP),L:new Float32Array(MAXP),z:new Float32Array(MAXP),G:new Float32Array(MAXP)};
  pg.setAttribute('position',new THREE.BufferAttribute(PP.p,3));pg.setAttribute('col',new THREE.BufferAttribute(PP.c,3));pg.setAttribute('sz',new THREE.BufferAttribute(PP.s,1));pg.setAttribute('al',new THREE.BufferAttribute(PP.a,1));
  PP.m=new THREE.Points(pg,new THREE.ShaderMaterial({uniforms:{k:{value:500}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'attribute vec3 col;attribute float sz,al;uniform float k;varying vec3 c;varying float a;void main(){c=col;a=al;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(sz*k/max(-m.z,1.),160.);gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(c,a*(1.-d*d));}'}));PP.m.frustumCulled=false;scene.add(PP.m);
  // traînées supersoniques
  for(let i=0;i<6;i++){const N=26,g3=new THREE.BufferGeometry(),P=new Float32Array(N*2*2*3),I=[];for(let s=0;s<2;s++)for(let k=0;k<N-1;k++){const a=(s*N+k)*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}g3.setAttribute('position',new THREE.BufferAttribute(P,3));g3.setIndex(I);const mat=bas(0xffffff,{transparent:true,opacity:.42,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}),m=new THREE.Mesh(g3,mat);m.frustumCulled=false;scene.add(m);trails.push({m,mat,h:[],N,P,a:0})}
  shock=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),bas(0xffffff,{transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));shock.visible=false;scene.add(shock);
  R3D=true;
}
const _c={};const rgb=h=>_c[h]||(_c[h]=new THREE.Color(h));
function spawn(p,v,h,s,l,gr){const i=PP.i=(PP.i+1)%MAXP,c=rgb(h);PP.p.set(p,i*3);PP.v.set(v,i*3);PP.c[i*3]=c.r;PP.c[i*3+1]=c.g;PP.c[i*3+2]=c.b;PP.z[i]=s;PP.l[i]=PP.L[i]=l;PP.G[i]=gr||0}
const rn=a=>(Math.random()-.5)*2*a;
function sparks(p,n,h){for(let i=0;i<n;i++){const d=norm([rn(1),rn(1)+.3,rn(1)]);spawn(p,mul(d,300+Math.random()*900),h,26+Math.random()*30,.3+Math.random()*.5,700)}}
function burst3(t,o){
  if(!R3D)return;shake=60;flash=1;flashG=1-t;shock.position.set(o[0],o[1],o[2]);shock.userData.t=0;shock.visible=true;shock.material.color.set(COL[t]);
  if(burstX(t,o))return;
  for(let i=0;i<620;i++){const d=norm([rn(1)-Math.sign(o[0])*.7,rn(1)+.35,rn(1)]);spawn(o,mul(d,500+Math.random()*3400),i%5?COL[t]:'#ffffff',40+Math.random()*80,.8+Math.random()*1.7,650)}
}
function theme(i){
  S.th=i;sv();if(!R3D)return;const th=TH[i],day=i===4;
  paintGrass(i);scene.background.set(th.bg);scene.fog.color.set(th.bg);hemi.color.set(th.am);hemi.intensity=day?.72:.62;sun.intensity=day?.7:.58;
  wallMat.color.set(i===0?0xffffff:th.w);wallMat.opacity=day?.34:.26;crowdMat.color.set(day?0xc4c8ce:0x7f8998);ballM.material.color.set([0xffffff,0xffb06a,0xff9aa2,0xffe08a,0xffa0b4][i]);
  if(deco)scene.remove(deco);deco=new THREE.Group();
  const mk3=(g3,c,x,y,z,k,e)=>{const m=new THREE.Mesh(g3,new THREE.MeshStandardMaterial({color:c,roughness:.7,emissive:e||0,emissiveIntensity:.5}));m.position.set(x,y*k,z);m.scale.setScalar(k);deco.add(m);return m};
  if(th.d===1||th.d===2||th.d===4)for(let n=0;n<12;n++)[-1,1].forEach(s=>{const x=-3000+n*545,z=s*(FZ+330),k=8;
    if(th.d===1){mk3(new THREE.SphereGeometry(22,14,10),0xff7a1a,x,18,z,k,0xa03a00);mk3(new THREE.BoxGeometry(5,10,5),0x2d6a1f,x,42,z,k)}
    else if(th.d===2){mk3(new THREE.ConeGeometry(26,46,10),0x1d6b3a,x,24,z,k);mk3(new THREE.ConeGeometry(20,40,10),0x237a44,x,48,z,k);mk3(new THREE.ConeGeometry(12,20,10),0xe8f2ff,x,68,z,k);mk3(new THREE.SphereGeometry(4,8,8),0xffd23b,x,80,z,k,0xffd23b)}
    else{mk3(new THREE.CylinderGeometry(4,6,90,8),0x8a5a2b,x,45,z,k);for(let q=0;q<6;q++){const l=mk3(new THREE.ConeGeometry(7,52,4),0x2fa04a,x,90,z,k);l.rotation.set(0,q*Math.PI/3,1.95,'YXZ');l.position.x+=Math.cos(q*Math.PI/3)*170;l.position.z-=Math.sin(q*Math.PI/3)*170;l.position.y-=40}}});
  scene.add(deco);if(pts)scene.remove(pts);pts=null;
  if(th.pc){const n=700,p=new Float32Array(n*3);for(let k=0;k<n;k++){p[k*3]=rn(FX);p[k*3+1]=Math.random()*CH;p[k*3+2]=rn(FZ)}const g3=new THREE.BufferGeometry();g3.setAttribute('position',new THREE.BufferAttribute(p,3));pts=new THREE.Points(g3,new THREE.PointsMaterial({color:th.pc,size:26,transparent:true,opacity:.75,map:softTex(),depthWrite:false}));pts.userData.s=th.ps*110;scene.add(pts)}
}
// qualité automatique : si le jeu passe sous ~50 images/s, on allège
let Q=0,qT=0,qN=0,qP=0,qL=false;
function quality(dt){if(S.hd||document.hidden||dt<=0||dt>=.05&&!qN){qT=qN=0;return}qT+=dt;if(++qN<150)return;const a=qT/qN;qT=qN=0;if(qP&&a>qP*.88){setQ(Q-1);qP=0;qL=true;return}qP=0;if(!qL&&a>.0205&&Q<2){qP=a;setQ(Q+1)}}
function setQ(q){Q=q;sun.castShadow=q<2;sun.shadow.mapSize.setScalar(q?1024:2048);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}ren.shadowMap.type=q?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})}
function resize(){const w=$('wrap'),W=w.clientWidth,H=w.clientHeight,d=Math.min(devicePixelRatio||1,S.hd?2:1.25)*[1,.85,.7][Q];if(!W||!H||resize.k===W+'x'+H+'x'+d)return;resize.k=W+'x'+H+'x'+d;resize.W=W;resize.H=H;cv.width=W*d;cv.height=H*d;resize.d=d;if(R3D){ren.setPixelRatio(d);ren.setSize(W,H,false)}}
function setCam(v,c,o,asp,dt){
  const bc=o.ball,cut=camCut||!v.pos;let D;
  if(bc)D=norm(sub(add(ball.p,[0,-20,0]),add(c.p,[0,60,0])),v.d);
  else if(c.gnd)D=c.f;else{const h=[c.v[0],c.v[1]*.35,c.v[2]];D=len(h)>300?norm(h):v.d}
  if(o.rear)D=mul(D,-1);
  const k=cut?1:1-Math.exp(-dt*(bc?11:c.gnd?9:5));v.d=norm(lerp3(v.d,D,dot(v.d,D)<-.95?Math.max(k,.3):k),D);
  v.up=norm(lerp3(v.up,!bc&&c.gnd?c.u:UP,cut?1:1-Math.exp(-dt*5)),UP);v.y+=((v.rx||0)*2.2-v.y)*(cut?1:1-Math.exp(-dt*9));
  let d=v.y?rot(v.d,v.up,-v.y):v.d;if(bc)d=norm([d[0],clamp(d[1],-.35,.3),d[2]]);
  const sp=len(c.v)/2300,ds=((S.cd||270)+sp*45)*(asp>2.4?1.35:1);let p=add(mad(c.p,d,-ds),mul(v.up,(S.cam?95:115)));
  const s=arena(p[0],p[1],p[2]);if(s.d<26)p=mad(p,s.n,26-s.d);if(p[1]<24)p[1]=24;
  const near=bc?clamp((len(sub(ball.p,c.p))-150)/500,0,1):1;let look=bc?lerp3(mad(c.p,UP,70),mad(p,norm(sub(ball.p,p)),1200),.25+.75*near):add(mad(p,d,1000),mul(v.up,-150));
  if(bc){const el=q=>Math.atan2(q[1],Math.hypot(q[0],q[2])),l=sub(look,p),mx=el(sub(mad(c.p,UP,10),p))+(v.vf||60)*Math.PI/360*.8;if(el(l)>mx){const h=Math.hypot(l[0],l[2])||1;look=[look[0],p[1]+Math.tan(Math.min(mx,1.3))*h,look[2]]}}
  v.look=cut||!v.look?look:lerp3(v.look,look,1-Math.exp(-dt*22));v.pos=p;
  cam.position.set(p[0]+rn(shake*.35),p[1]+rn(shake*.35),p[2]);cam.up.set(v.up[0],v.up[1],v.up[2]);cam.lookAt(v.look[0],v.look[1],v.look[2]);
  v.fov+=((c.sup?1:c.on?.5:0)-v.fov)*(1-Math.exp(-dt*5));lens((S.fv||100)+v.fov*8,asp);v.vf=cam.fov;
}
function lens(h,asp){const f=2*Math.atan(Math.tan(h*Math.PI/360)/Math.max(asp,1.2))*180/Math.PI;cam.fov=clamp(f,28,95);cam.aspect=asp;cam.updateProjectionMatrix()}
let labels=[];
function render3(){
  const t=performance.now()/1000,dt=clamp(t-tm0,0,.05);tm0=t;quality(dt);const still=menuOpen&&started||paused&&!net.role,LB=lob();
  const X=new THREE.Vector3(),Y=new THREE.Vector3(),Z=new THREE.Vector3();
  carM.forEach((m,i)=>{const c=cars[i];m.visible=!!c&&c.demo<=0;if(!m.visible){trails[i].h=[];trails[i].m.visible=false;return}
    X.fromArray(c.f);Y.fromArray(c.u);Z.fromArray(c.r);m.matrix.makeBasis(X,Y,Z).setPosition(c.p[0],c.p[1],c.p[2]);m.matrixWorldNeedsUpdate=true;
    const u=m.userData;u.fl.visible=!!c.on;if(c.on){const s=.7+Math.random()*.6;u.fl.scale.set(1,s,1);u.fl.position.x=-4-64*u.kl-29*s}u.gl.visible=c.gnd;if(state==='replay')c.wr+=dot(c.v,c.f)*dt/15;
    u.wh.forEach(w=>{w.sp.rotation.z=-c.wr;if(w.f)w.piv.rotation.y=-c.st*.45});
    const nz=mad(c.p,c.f,-72),mine=i===me()&&trNow(),tc=mine?trailCol():'#ff8a1e';if(i===me())trails[i].mat.color.set(mine?tc:COL[c.t]);
    if(c.on&&!still)for(let k=0;k<3;k++)spawn(add(nz,[rn(6),rn(6),rn(6)]),add(mad(mul(c.v,.35),c.f,-500),[rn(70),rn(70),rn(70)]),k?tc:mine?'#ffffff':COL[c.t],34+Math.random()*26,.22+Math.random()*.2,-60);
    const T=trails[i];T.a=clamp(T.a+(c.sup?dt*5:-dt*2.5),0,1);T.m.visible=T.a>.02;if(!still){T.h.unshift([mad(nz,c.r,-34),mad(nz,c.r,34),c.u]);if(T.h.length>T.N)T.h.pop();if(T.h[1]&&len(sub(T.h[0][0],T.h[1][0]))>400)T.h.length=1}
    if(T.m.visible){T.mat.opacity=.42*T.a;for(let s=0;s<2;s++)for(let k=0;k<T.N;k++){const h=T.h[Math.min(k,T.h.length-1)],q=h[s],w=9*(1-k/T.N),a=(s*T.N+k)*6;for(let e=0;e<3;e++){T.P[a+e]=q[e]+h[2][e]*w;T.P[a+3+e]=q[e]-h[2][e]*w}}T.m.geometry.attributes.position.needsUpdate=true}});
  ballM.visible=ballRing.visible=ballSh.visible=!ball.dead;ballM.position.fromArray(ball.p);
  const w=len(ball.w);if(w>.01&&!still){const q=new THREE.Quaternion().setFromAxisAngle(X.fromArray(ball.w).divideScalar(w),w*dt);ballM.quaternion.premultiply(q)}
  const inG=Math.abs(ball.p[0])>FX,hh=clamp(ball.p[1]/1400,0,1);ballRing.position.set(ball.p[0],inG?6:5,ball.p[2]);ballRing.scale.setScalar(1+hh*1.5);ballRing.material.opacity=ball.p[1]>RB+15?.75:0;ballSh.position.set(ball.p[0],4,ball.p[2]);ballSh.material.opacity=.4*(1-hh*.7);
  padM.forEach((m,i)=>{const p=PADS[i];m.userData.on.visible=p.t<=0;if(p.big&&p.t<=0){m.userData.o.rotation.y=t*1.5;m.userData.o.position.y=125+Math.sin(t*2+i)*10;m.userData.rg.rotation.y=t*2}});
  if(!still){
    const P=PP;for(let i=0;i<MAXP;i++){if(P.l[i]<=0){P.a[i]=0;continue}P.l[i]-=dt;const e=i*3;P.v[e+1]-=P.G[i]*dt;for(let k=0;k<3;k++)P.p[e+k]+=P.v[e+k]*dt;if(P.p[e+1]<8){P.p[e+1]=8;P.v[e+1]*=-.5}const f=Math.max(0,P.l[i]/P.L[i]);P.a[i]=f*.9;P.s[i]=P.z[i]*(.4+.6*f)}
    ['position','col','sz','al'].forEach(k=>P.g.attributes[k].needsUpdate=true);
    if(shock.visible){shock.userData.t+=dt;const s=shock.userData.t;shock.scale.setScalar(120+s*5200);shock.material.opacity=Math.max(0,.2-s*.28);if(s>.75)shock.visible=false}
    if(pts){const a=pts.geometry.attributes.position;for(let k=0;k<a.count;k++){let y=a.getY(k)+pts.userData.s*dt;if(y<0)y=CH;if(y>CH)y=0;a.setY(k,y)}a.needsUpdate=true}
    if((S.th===3||state==='end')&&(fwT-=dt)<=0){fwT=.5+Math.random()*.7;const o=[rn(FX),1100+Math.random()*700,rn(FZ)],h=['#ffd24a','#ff3b6b','#19c3d6','#7cff4a','#ffffff'][Math.random()*5|0];for(let i=0;i<70;i++)spawn(o,mul(norm([rn(1),rn(1),rn(1)]),500+Math.random()*500),h,70,.9+Math.random()*.7,250)}
  }
  flash=Math.max(0,flash-dt*.7);shake=Math.max(0,shake-dt*70);GL.forEach((l,i)=>l.intensity=.5+(i===flashG?flash*3:0));
  // vues
  const W=resize.W,H=resize.H,hs=[...new Set(nLoc()===2&&!homeOpen?[0,1]:[me()])],n=state==='end'||state==='replay'?1:hs.length;labels=[];
  for(let i=0;i<n;i++){
    const vh=H/n,top=i*vh,asp=W/vh,c=cars[hs[i]]||cars[0],v=view[i];ren.setViewport(0,H-top-vh,W,vh);ren.setScissor(0,H-top-vh,W,vh);PP.m.material.uniforms.k.value=vh*resize.d*.85;
    if(!LB&&cam.view&&cam.view.enabled)cam.clearViewOffset();
    if(LB)lobbyCam(t,dt,W,vh,asp);
    else if(state==='end'){const a=t*.12;cam.up.set(0,1,0);cam.position.set(Math.cos(a)*3300,900,Math.sin(a)*2600);cam.lookAt(0,200,0);lens(85,asp)}
    else if(state==='replay'){
      const s=lastGoal&&lastGoal.c&&cars[lastGoal.c.i];
      if(repI>goalIdx-70||!s||s.demo>0){const sx=lastGoal.t?-1:1,ps=[sx*(FX-1900),520,(rec[goalIdx-1]?Math.sign(rec[goalIdx-1].b[2])||1:1)*-1500];cam.up.set(0,1,0);cam.position.set(ps[0]+rn(shake*.3),ps[1]+rn(shake*.3),ps[2]);cam.lookAt(ball.p[0],ball.p[1],ball.p[2]);lens(75,asp)}
      else setCam(v,s,{ball:true},asp,dt)}
    else setCam(v,c,{ball:S.bc[i],rear:v.rear},asp,dt);
    carM.forEach((m,j)=>{const q=cars[j];if(q&&q.demo<=0)m.visible=q===c&&state!=='replay'||cam.position.distanceTo(X.fromArray(q.p))>170});
    ren.render(scene,cam);
    if(!homeOpen&&!menuOpen&&state!=='end'){const F=new THREE.Vector3();cam.updateMatrixWorld();const pr=p=>{F.set(p[0],p[1],p[2]).project(cam);return{x:(F.x+1)/2*W,y:top+(1-F.y)/2*vh,z:F.z}};
      cars.forEach(q=>{if(q.demo>0||(q===c&&state!=='replay'))return;const s=pr(mad(q.p,UP,95));if(s.z<1&&s.y>top&&s.y<top+vh)labels.push({x:s.x,y:s.y,t:nameOf(q),c:COL[q.t],e:q})});
      if(state==='play'&&!S.bc[i]&&!ball.dead){const s=pr(ball.p),bh=s.z>1;if(bh||s.x<20||s.x>W-20||s.y<top+20||s.y>top+vh-20){const a=angTo({p:v.pos,f:v.d,r:norm(cross(v.d,v.up))},ball.p),R=Math.min(W,vh)*.36;labels.push({arrow:a,x:W/2+Math.sin(a)*R,y:top+vh/2-Math.cos(a)*R*.8})}}}
  }
  camCut=false;
}
try{initGL()}catch(e){console.error(e);R3D=false}

// ===== Affichage tête haute =====
let hudOn=null,hudT=0;
function hud(){
  const on=started&&!homeOpen&&!menuOpen;if(on!==hudOn){hudOn=on;$('matchHud').style.display=on?'flex':'none';$('camToggle').style.display=on&&nLoc()<2?'block':'none';$('xpHud').style.display=on&&nLoc()>1?'none':''}
  const n=performance.now();if(!on||n-hudT<80)return;hudT=n;const t=Math.ceil(time-.001),f=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  $('hudScore0').textContent=score[0];$('hudScore1').textContent=score[1];$('hudName0').textContent=teamName(0);$('hudName1').textContent=teamName(1);
  $('hudTime').textContent=R.b===1?'→ '+R.first:R.m===7?Math.max(0,Math.ceil(drT))+' s':R.b===2?'∞':ot?'+'+f(time):f(Math.max(0,t));$('hudTime').style.color=R.b===0&&(ot||time<=30)?'#ff6b5a':'#fff';
  $('hudMode').textContent=ot?T('ot'):R.m===3?Z('Niveau ','Level ')+(CUR.st+1):R.m===7?Z('Essai ','Try ')+Math.min(5,score[0]+score[1]+1)+' / 5':T('m'+R.m);$('hudTeam0').style.setProperty('--team',COL[0]);$('hudTeam1').style.setProperty('--team',COL[1]);
  $('camToggle').textContent=S.bc[0]?'◉ '+T('cb1'):'○ '+T('cb0');
}
function gauge(x,y,r,c){
  const a0=Math.PI*.75,a1=Math.PI*2.25,v=c.inf?1:c.boost/100;g.lineCap='round';g.lineWidth=r*.2;g.fillStyle='#050b17aa';g.beginPath();g.arc(x,y,r*1.16,0,7);g.fill();
  g.strokeStyle='#ffffff22';g.beginPath();g.arc(x,y,r*.92,a0,a1);g.stroke();if(v>.005){const l=g.createLinearGradient(x-r,y,x+r,y);l.addColorStop(0,'#ff6a1a');l.addColorStop(1,'#ffd95a');g.strokeStyle=l;g.beginPath();g.arc(x,y,r*.92,a0,a0+(a1-a0)*v);g.stroke()}
  g.fillStyle='#fff';g.textAlign='center';g.font=`${r*.66}px Bungee,Impact,sans-serif`;g.fillText(c.inf?'∞':Math.round(c.boost),x,y+r*.2);g.font=`800 ${r*.2}px system-ui,sans-serif`;g.fillStyle='#ffd58a';g.fillText(T('a_boost').toUpperCase(),x,y+r*.5);
  if(MU.pow){g.fillStyle=c.it!=null?'#ffe08a':'#ffffff66';g.font=`800 ${r*.2}px system-ui,sans-serif`;if(c.it!=null){g.font=`${r*.7}px system-ui`;g.fillText(ITM[c.it][0],x-r*1.75,y+r*.1);g.font=`800 ${r*.22}px system-ui,sans-serif`;g.fillText(Z(ITM[c.it][1],ITM[c.it][2]),x-r*1.75,y+r*.5)}else g.fillText(Math.ceil(c.itT||0)+' s',x,y+r*.86)}
  else{const k=1-clamp((c.pc||0)/8,0,1);g.fillStyle=k>=1?'#7fe9ff':'#ffffff55';g.font=`800 ${r*.19}px system-ui,sans-serif`;g.fillText(k>=1?'★ '+T('a_power').toUpperCase():Math.ceil(c.pc)+' s',x,y+r*.86)}
}
function draw(){
  resize();const W=resize.W,H=resize.H;if(!W)return;g.setTransform(resize.d,0,0,resize.d,0,0);g.clearRect(0,0,W,H);g.lineJoin='round';
  if(!R3D)draw2D(W,H);hud();if(homeOpen||menuOpen||!started)return;
  const u=Math.min(H/560,W/760),F=(s,b)=>`${s*u}px ${b||'Bungee,Impact,sans-serif'}`,txt=(s,x,y,c,o)=>{g.lineWidth=(o||5)*u;g.strokeStyle='#05080fcc';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)};g.textAlign='center';
  labels.forEach(l=>{if(l.arrow!==undefined){g.save();g.translate(l.x,l.y);g.rotate(l.arrow);g.fillStyle='#fff';g.strokeStyle='#05080f';g.lineWidth=3;g.beginPath();g.moveTo(0,-15*u);g.lineTo(12*u,11*u);g.lineTo(0,4*u);g.lineTo(-12*u,11*u);g.closePath();g.stroke();g.fill();g.restore();return}
    g.font='700 '+F(13,'system-ui,sans-serif');txt(l.t,l.x,l.y,l.c,4);if(l.e.emT>0){g.font=F(24,'system-ui');g.fillText(l.e.emo,l.x,l.y-20*u)}});
  cars.forEach(c=>{if(c.emT>0)c.emT--});
  const two=nLoc()===2&&state!=='replay'&&state!=='end',my=cars[me()];
  if(state!=='end'&&state!=='replay'){const hs=two?[0,1]:[me()];hs.forEach((i,k)=>{const c=cars[i],r=(two?38:50)*u,b=two?H/2*(k+1):H;const gx=TC.on&&!two?W*(W>H?.33:.5):W-r*1.5;gauge(gx,TC.on&&!two&&W<H?H*.24:b-r*1.45,TC.on&&!two?r*.8:r,c);
      if(c.sup){g.font='800 '+F(11,'system-ui,sans-serif');txt(T('sup'),gx,b-r*2.75,'#fff',3)}
      if(c.demo>0){g.font=F(30);txt(T('dem')+' '+Math.ceil(c.demo),W/2,b-H/(two?4:3),'#ff6b5a')}});
    if(two){g.fillStyle='#05080f';g.fillRect(0,H/2-2,W,4)}}
  // fil des actions
  feed=feed.filter(f=>now-f.t<3.2||state==='replay');if(state!=='end')feed.filter(f=>f.c===my||f.k!=='shot').slice(-3).forEach((f,i)=>{if(state==='replay')return;const mine=f.c===my;g.font=F(mine?19:13);txt((mine?'':nameOf(f.c)+' : ')+T('f_'+f.k)+(mine?'  +'+f.p:''),W/2,H*.27+i*24*u,mine?'#ffe08a':COL[f.c.t],4)});
  if(ordT>0){g.font=F(18);txt(T('ord')+' : '+T('o'+ORD),W/2,H*.4,'#fff')}
  if(pw>0){pw--;g.font=F(28);txt(T('power'),W/2,H*.22,COL[pwc])}
  if(state==='intro'){if(ot&&!clk){g.font=F(30);txt(T('ot'),W/2,H*.3,'#ff6b5a',7)}g.font=F(92);txt(String(Math.max(1,Math.min(3,Math.ceil(st)))),W/2,H*.52,'#fff',10);if(R.sub){g.font='800 '+F(17,'system-ui,sans-serif');txt(R.sub,W/2,H*.62,'#ffe08a',5)}}
  if(goT>0&&state==='play'){g.globalAlpha=Math.min(1,goT*2);g.font=F(86);txt(T('go'),W/2,H*.5,'#ffe08a',10);g.globalAlpha=1}
  if(R.b===0&&!ot&&state==='play'&&time<=0){g.font=F(24);txt('0:00',W/2,H*.2,'#ff6b5a')}
  if(state==='goal'){g.fillStyle='#05080fb0';g.fillRect(0,H*.36,W,96*u);let z=46;g.font=F(z);while(g.measureText(msg).width>W*.92&&z>16)g.font=F(z-=3);txt(msg,W/2,H*.36+50*u,msgColor,7);if(goalSpd&&!net.live||net.role==='h'){g.font='800 '+F(16,'system-ui,sans-serif');txt(goalSpd+' km/h',W/2,H*.36+80*u,'#fff',4)}}
  if(clipOn()){g.font=F(20);txt(CF.pret?'● '+Z('Je filme ton but…','Filming your goal…'):Z('Je prépare la caméra…','Getting the camera ready…'),W/2,H-40*u,'#ff6b5a')}
  else if(state==='replay'){g.font=F(20);txt('● '+T('rpl'),W/2,H-52*u,'#ff6b5a');g.font='700 '+F(12,'system-ui,sans-serif');txt(T('skip'),W/2,H-30*u,'#fff',3)}
  if(state==='end')board(W,H,u,F);
}
function board(W,H,u,F){
  g.fillStyle='#050b17c8';g.fillRect(0,0,W,H);let z=40;g.font=F(z);while(g.measureText(msg).width>W*.9&&z>14)g.font=F(z-=3);g.fillStyle=msgColor;g.fillText(msg,W/2,H*.26);
  const w=Math.min(W*.92,690*u),x=(W-w)/2,cx=[.5,.6,.69,.79,.89,.965],hd=[T('pt'),T('b_g'),T('b_a'),T('b_s'),T('b_h'),T('b_d')];let y=H*.33;
  g.font='800 '+F(10,'system-ui,sans-serif');g.fillStyle='#9aacc4';hd.forEach((h,i)=>g.fillText(h,x+w*cx[i],y));y+=10*u;
  cars.slice().sort((a,b)=>a.t-b.t||b.pts-a.pts).forEach(c=>{g.fillStyle=COL[c.t]+'44';g.fillRect(x,y,w,30*u);g.fillStyle=COL[c.t];g.fillRect(x,y,5*u,30*u);g.textAlign='left';g.fillStyle='#fff';g.font='800 '+F(14,'system-ui,sans-serif');g.fillText(nameOf(c)+(c===mvp&&c.pts?'  ★ MVP':''),x+16*u,y+20*u);g.textAlign='center';(net.role==='g'?[c.pts]:[c.pts,c.g,c.a,c.s,c.sh,c.dm]).forEach((v,i)=>g.fillText(v,x+w*cx[i],y+20*u));y+=34*u});
  if(endT>1.5&&net.live){g.font='700 '+F(15,'system-ui,sans-serif');g.fillStyle='#fff';g.fillText(T('again'),W/2,Math.min(H-14*u,y+30*u))}
}
function draw2D(W,H){   // secours sans WebGL : vue de dessus
  const s=Math.min(W/(FX*2+GD*2+200),H/(FZ*2+300));g.save();g.translate(W/2,H/2);g.scale(s,s);g.fillStyle='#146038';g.fillRect(-FX,-FZ,FX*2,FZ*2);g.strokeStyle='#ffffff99';g.lineWidth=24;g.strokeRect(-FX,-FZ,FX*2,FZ*2);g.beginPath();g.moveTo(0,-FZ);g.lineTo(0,FZ);g.stroke();
  [0,1].forEach(t=>{g.fillStyle=COL[t]+'88';g.fillRect(t?FX:-FX-GD,-GW,GD,GW*2)});PADS.forEach(p=>{if(p.t>0)return;g.fillStyle='#ffb52e';g.beginPath();g.arc(p.x,p.z,p.big?120:55,0,7);g.fill()});
  cars.forEach(c=>{if(c.demo>0)return;g.save();g.translate(c.p[0],c.p[2]);g.rotate(Math.atan2(c.f[2],c.f[0]));const k=2+c.p[1]/900;g.scale(k,k);g.fillStyle=COL[c.t];g.fillRect(-59,-42,118,84);g.fillStyle='#0c1428';g.fillRect(-20,-30,40,60);g.restore()});
  if(!ball.dead){g.fillStyle='#fff';g.beginPath();g.arc(ball.p[0],ball.p[2],RB*(1.5+ball.p[1]/900),0,7);g.fill()}g.restore();
}
