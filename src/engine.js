// ===== Maths (vecteurs = tableaux [x,y,z], y vers le haut, buts en ±x) =====
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],mad=(a,b,s)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]);
const norm=(a,d)=>{const l=len(a);return l>1e-6?mul(a,1/l):(d||[1,0,0])},lerp3=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const rot=(v,k,a)=>{const c=Math.cos(a),s=Math.sin(a),x=cross(k,v),d=dot(k,v)*(1-c);return[v[0]*c+x[0]*s+k[0]*d,v[1]*c+x[1]*s+k[1]*d,v[2]*c+x[2]*s+k[2]*d]};
const UP=[0,1,0];

// ===== Terrain =====
const FX=5120,FZ=4096,CH=2044,GW=893,GH=643,GD=880,CR=8064,RF=256,RH=220,HR=17;
let RB=92.75;const MU={bn:1.6,pow:false,nb:false,inf:false};   // réglages changés par les modes de jeu
const COL=["#ff7a1a","#19c3d6"],NAME=["Orange","Cyan"];
// distance aux murs verticaux (arêtes arrondies)
function hz(x,z){
  const ax=Math.abs(x),az=Math.abs(z),sx=x<0?-1:1,sz=z<0?-1:1,k=Math.SQRT1_2;
  const d1=FX-ax,d2=FZ-az,d3=(CR-ax-az)*k,q1=Math.max(RH-d1,0),q2=Math.max(RH-d2,0),q3=Math.max(RH-d3,0);
  if(!q1&&!q2&&!q3){if(d1<=d2&&d1<=d3)return[d1,-sx,0];if(d2<=d3)return[d2,0,-sz];return[d3,-sx*k,-sz*k]}
  const L=Math.hypot(q1,q2,q3),gx=q1+q3*k,gz=q2+q3*k,G=Math.hypot(gx,gz);
  return[(RH-L)*L/G,-sx*gx/G,-sz*gz/G];
}
const floorR=z=>RF*smooth((Math.abs(z)-GW)/400);
// distance signée à la surface la plus proche + normale vers l'intérieur
function arena(x,y,z){
  const ax=Math.abs(x),az=Math.abs(z),sx=x<0?-1:1,sz=z<0?-1:1;
  if(ax>FX&&az<GW+100&&y<GH+100){
    let d=y,n=UP;const a=GH-y,b=GW-az,c=FX+GD-ax;
    if(a<d){d=a;n=[0,-1,0]}if(b<d){d=b;n=[0,0,-sz]}if(c<d){d=c;n=[-sx,0,0]}return{d,n};
  }
  if(az<GW&&y<GH){
    let d=y,n=UP;const dx=FX-ax,b=GW-az,h=GH-y,e=Math.hypot(dx,b),f=Math.hypot(dx,h);
    if(e<d){d=e;n=e>1e-6?[-sx*dx/e,0,-sz*b/e]:[-sx,0,0]}
    if(f<d){d=f;n=f>1e-6?[-sx*dx/f,-h/f,0]:[-sx,0,0]}
    return{d,n};
  }
  const h=hz(x,z),low=y<CH/2,v=low?y:CH-y,s=low?1:-1,R=low?floorR(z):RF,q1=R-h[0],q2=R-v;
  if(q1>0&&q2>0){const L=Math.hypot(q1,q2);return{d:R-L,n:[h[1]*q1/L,s*q2/L,h[2]*q1/L]}}
  return h[0]<v?{d:h[0],n:[h[1],0,h[2]]}:{d:v,n:[0,s,0]};
}
const PADS=[];
[[-3584,0],[3584,0],[-3072,4096],[3072,4096],[-3072,-4096],[3072,-4096]].forEach(a=>PADS.push({x:a[1],z:a[0],big:true,t:0}));
[[0,4240],[1792,4184],[940,3308],[0,2816],[3584,2484],[1788,2300],[2048,1036],[0,1024]].forEach(a=>[-1,1].forEach(s=>(a[0]?[-1,1]:[1]).forEach(q=>PADS.push({x:a[1]*s,z:a[0]*q,big:false,t:0}))));
[-1024,1024].forEach(z=>PADS.push({x:0,z,big:false,t:0}));

// ===== État du match =====
let cars=[],ball,score=[0,0],time=300,state='intro',st=3,msg='',ot=false,goT=0,clk=0,rec=[],repI=0,repN=0,pred=[],predT=0,threat=-1,touch=[],now=0,lastGoal=null,feed=[],goalSpd=0,LV={ai:.6,g:650};
const HK={tick(){},fx(){},burst(){},boom(){},goalMsg(){return ''},after(){}};   // branché par l'affichage
const K1={v:1,a:1,t:1,m:1,f:1};   // performances d'origine ; l'atelier peut les changer (src/atelier.js)
function mk(t,i){return{t,i,k:K1,p:[0,HR,0],v:[0,0,0],f:[1,0,0],u:[0,1,0],r:[0,0,1],w:[0,0,0],boost:33,gnd:true,lock:0,jumped:false,dbl:false,jt:9,air:0,flip:0,ax:null,fd:null,pj:false,on:false,sup:false,demo:0,hc:0,yr:0,turt:0,wr:0,st:0,ai:{},pts:0,g:0,a:0,s:0,sh:0,dm:0}}
function face(c,a){c.f=[Math.cos(a),0,Math.sin(a)];c.u=[0,1,0];c.r=[-Math.sin(a),0,Math.cos(a)]}
const KO=[[-2560,2048],[-2560,-2048],[-3840,256],[-3840,-256],[-4608,0]];
function place(c,x,z,a){Object.assign(c,{p:[x,HR,z],v:[0,0,0],w:[0,0,0],gnd:true,lock:0,jumped:false,dbl:false,flip:0,air:0,jt:9,on:false,sup:false,demo:0,yr:0,turt:0,pj:true});c.ai={};face(c,a)}
function kickoff(){
  const o=[0,1,2,3,4].sort(()=>Math.random()-.5),k=[0,0];
  cars.forEach(c=>{const q=KO[o[k[c.t]++]],s=c.t?-1:1,x=q[0]*s,z=q[1]*s;place(c,x,z,Math.atan2(-z,-x));c.boost=33});
  ball={p:[0,RB,0],v:[0,0,0],w:[0,0,0]};PADS.forEach(p=>p.t=0);touch=[];rec=[];threat=-1;clk=0;predict();
}
function setup(n,solo){cars=[];for(let j=0;j<n;j++){cars.push(mk(0,cars.length));if(!solo)cars.push(mk(1,cars.length))}kickoff()}

// ===== Ballon =====
function ballStep(b,dt){
  let hit=0;b.v[1]-=LV.g*dt;b.v=mul(b.v,1-.0305*dt);
  const s=len(b.v);if(s>6000)b.v=mul(b.v,6000/s);
  b.p=mad(b.p,b.v,dt);
  for(let k=0;k<2;k++){
    const a=arena(b.p[0],b.p[1],b.p[2]);if(a.d>=RB)break;
    b.p=mad(b.p,a.n,RB-a.d);const vn=dot(b.v,a.n);if(vn>=0)continue;
    hit=Math.max(hit,-vn);
    const vp=mul(a.n,vn),sl=add(sub(b.v,vp),mul(cross(a.n,b.w),RB)),L=len(sl);
    b.v=mad(b.v,a.n,-vn*(vn>-25?1:MU.bn));
    if(L>1){const dv=mul(sl,-Math.min(1,2*Math.max(-vn,6)/L)*.285);b.v=add(b.v,dv);b.w=add(b.w,mul(cross(dv,a.n),.0278))}
  }
  const w=len(b.w);if(w>6)b.w=mul(b.w,6/w);
  return hit;
}
function predict(){
  const b={p:ball.p.slice(),v:ball.v.slice(),w:ball.w.slice()};pred=[];threat=-1;
  for(let i=0;i<300;i++){pred.push(b.p);if(Math.abs(b.p[0])>FX+RB){threat=b.p[0]<0?0:1;break}ballStep(b,1/60)}
  predT=now;
}

// ===== Voiture =====
const curv=s=>{const T=[[0,.0069],[500,.00398],[1000,.00235],[1500,.001375],[1750,.0011],[2300,.00088]];for(let i=1;i<6;i++)if(s<=T[i][0]){const a=T[i-1],b=T[i];return a[1]+(b[1]-a[1])*(s-a[0])/(b[0]-a[0])}return .00088};
const NOIN={th:0,st:0,pi:0,ya:0,ro:0,b:false,j:false,dr:false,pw:false};
const BOX=[];[-46,73].forEach(x=>[-13,38].forEach(y=>[-42,42].forEach(z=>BOX.push([x,y,z]))));
function ortho(c){c.f=norm(c.f);c.r=norm(cross(c.f,c.u),c.r);c.u=cross(c.r,c.f)}
function spin(c,k,a){c.f=rot(c.f,k,a);c.u=rot(c.u,k,a);c.r=cross(c.f,c.u)}
function stepCar(c,I,dt){
  if(c.demo>0){c.demo-=dt;c.on=c.sup=false;if(c.demo<=0){const s=c.t?1:-1;place(c,s*4608,(Math.random()<.5?-1:1)*2300,c.t?Math.PI:0);c.boost=33;c.demo=0}return}
  if(c.lock>0)c.lock-=dt;if(c.hc>0)c.hc-=dt;
  c.st=I.st;if(c.pc>0)c.pc-=dt;if(c.pwt>0)c.pwt-=dt;if(I.pw&&!c.pp&&!(c.pc>0)){c.v=mad(c.v,c.f,600);c.pwt=.8;c.pc=8;HK.fx(c,'dash')}c.pp=!!I.pw;const press=I.j&&!c.pj;c.pj=I.j;
  let s=arena(c.p[0],c.p[1],c.p[2]);const was=c.gnd;
  c.gnd=c.lock<=0&&s.d<HR+(was?16:6)&&dot(c.u,s.n)>(was?.5:.72)&&!(s.n[1]<-.6&&len(c.v)<1100);
  if(c.gnd&&!was&&dot(c.v,s.n)>120)c.gnd=false;
  if(c.gnd){c.flip=0;c.jumped=c.dbl=false;c.air=0;c.turt=0}else c.air+=dt;
  const boosting=!!I.b&&c.boost>0;c.on=boosting;
  if(boosting&&!c.inf)c.boost=Math.max(0,c.boost-33.3*c.k.t*dt);
  if(c.gnd){
    const n=s.n,sp0=len(c.v);
    c.u=norm(lerp3(c.u,n,Math.min(1,dt*22)));c.r=norm(cross(c.f,c.u));c.f=cross(c.u,c.r);
    c.v=mad(c.v,n,-dot(c.v,n));if(was){const s1=len(c.v);if(s1>1&&sp0/s1<1.1)c.v=mul(c.v,sp0/s1)}else if(sp0>500)HK.fx(c,'land',sp0);
    c.p=mad(c.p,n,(HR-s.d)*Math.min(1,dt*30+(s.d<HR?1:0)));
    c.v=add(c.v,mad([0,-LV.g*dt,0],n,LV.g*dt*n[1]));
    let vf=dot(c.v,c.f),a=0;const th=boosting?1:I.th;
    if(Math.abs(th)<.05)a=-Math.sign(vf)*Math.min(525,Math.abs(vf)/dt);
    else if(vf*th<0&&Math.abs(vf)>20)a=3500*th;
    else{const q=Math.abs(vf)/c.k.v;a=th*c.k.a*(q<1400?1600-1.0286*q:q<1410?(1410-q)*16:0)}
    if(boosting)a+=991.7*c.k.a;
    if(!boosting&&vf>1410*c.k.v&&th>0)a=-60;
    c.v=mad(c.v,c.f,a*dt);vf+=a*dt;
    const yr=I.st*curv(Math.abs(vf))*vf*(I.dr?1.75:1)*c.k.m;c.yr+=(yr-c.yr)*Math.min(1,dt*16);
    const an=-c.yr*dt;c.f=rot(c.f,c.u,an);c.r=cross(c.f,c.u);c.v=rot(c.v,c.u,an*(I.dr?.35:1));
    const vl=dot(c.v,c.r);c.v=mad(c.v,c.r,-vl*Math.min(1,dt*(I.dr?1.1:9)));
    c.w=mul(c.u,-c.yr);c.wr+=vf*dt/15;
    if(press){c.v=mad(c.v,c.u,292);c.gnd=false;c.lock=.1;c.jumped=true;c.jt=0;HK.fx(c,'j')}
  }else{
    c.v[1]-=LV.g*dt;c.jt+=dt;
    if(c.jumped&&I.j&&c.jt<.2)c.v=mad(c.v,c.u,1458*dt);
    if(boosting)c.v=mad(c.v,c.f,1058*c.k.a*dt);
    if(I.th)c.v=mad(c.v,c.f,66.7*I.th*dt);
    if(press&&c.turt>.15){c.v[1]+=280;c.w=mul(c.f,(dot(c.r,UP)>0?-1:1)*5.2);c.turt=0;c.lock=.1;HK.fx(c,'j')}
    else if(press&&!c.dbl&&(!c.jumped||c.air<1.45)){
      c.dbl=true;const d1=-I.pi,d2=clamp(I.ya+I.ro,-1,1),m=Math.hypot(d1,d2);
      if(m>.45){
        const a=d1/m,b=d2/m,fw=norm([c.f[0],0,c.f[2]]),rt=[-fw[2],0,fw[0]],q=len(c.v)/2300,vf=dot(c.v,fw);
        const back=a*vf<0&&Math.abs(vf)>100;
        c.v=add(c.v,add(mul(fw,a*(back?533*(1+1.5*q):500)),mul(rt,b*500*(1+.9*q))));
        c.flip=.68;c.fd=[a,b];c.ax=add(mul(c.r,-a),mul(c.f,b));HK.fx(c,'flip');
      }else{c.v=mad(c.v,c.u,292);HK.fx(c,'dj')}
    }
    if(c.flip>0){
      const t=.68-c.flip;c.flip-=dt;const cancel=I.pi*c.fd[0]>.5&&Math.abs(c.fd[0])>.4;
      const ax=cancel?mul(c.f,c.fd[1]):norm(c.ax);c.w=mul(ax,9.24);
      if(t>.13&&(t<.22||c.v[1]<0))c.v[1]*=Math.pow(.65,dt*120);
      if(c.flip<=0)c.w=mul(c.w,.12);
    }else{
      const D=(r,i,T,d)=>r+(i*T-r*d)*dt;
      let wp=D(dot(c.w,c.r),I.pi,12.46,4*(1-Math.abs(I.pi))),wy=D(-dot(c.w,c.u),I.ya,9.11,3.2*(1-Math.abs(I.ya))),wr=D(dot(c.w,c.f),I.ro,38.34,5);
      // aide à l'atterrissage près d'une surface
      if(s.d<110&&!I.ro&&dot(c.u,s.n)>.2&&dot(c.v,s.n)<0){const k=cross(c.u,s.n);wp+=dot(k,c.r)*22*dt;wr+=dot(k,c.f)*30*dt}
      c.w=add(add(mul(c.r,wp),mul(c.u,-wy)),mul(c.f,wr));const W=len(c.w);if(W>5.5)c.w=mul(c.w,5.5/W);
    }
    const W=len(c.w);if(W>1e-4)spin(c,mul(c.w,1/W),W*dt);
  }
  const sp=len(c.v),vm=2300*c.k.v;if(sp>vm)c.v=mul(c.v,vm/sp);
  c.sup=c.sup?sp>2100*c.k.v:sp>=2200*c.k.v;
  c.p=mad(c.p,c.v,dt);
  if(!c.gnd)bodyHit(c);
  goalSides(c);ortho(c);
  // retourné : on se remet sur les roues tout seul après un moment
  s=arena(c.p[0],c.p[1],c.p[2]);
  if(!c.gnd&&s.d<60&&len(c.v)<260&&dot(c.u,s.n)<.72){c.turt+=dt;if(c.turt>1.6){c.v[1]+=260;c.w=mul(c.f,(dot(c.r,UP)>0?-1:1)*5.2);c.turt=0}}else if(c.gnd)c.turt=0;
}
function bodyHit(c){
  for(let k=0;k<3;k++){
    let best=null,rr;
    for(const b of BOX){const r=add(add(mul(c.f,b[0]),mul(c.u,b[1])),mul(c.r,b[2])),q=add(c.p,r),a=arena(q[0],q[1],q[2]);if(a.d<0&&(!best||a.d<best.d)){best=a;rr=r}}
    if(!best)return;
    const n=best.n;c.p=mad(c.p,n,Math.min(40,-best.d));
    const pv=add(c.v,cross(c.w,rr)),vn=dot(pv,n);if(vn>=0)continue;
    const K=1800,rn=cross(rr,n),j=-1.12*vn/(1+dot(rn,rn)/K);
    let J=mul(n,j);const tv=sub(pv,mul(n,vn)),tl=len(tv);if(tl>1)J=mad(J,tv,-Math.min(j*.25,tl*.3)/tl);
    c.v=add(c.v,J);if(c.flip<=0||c.flip<.5){c.w=mad(c.w,cross(rr,J),1/K);const W=len(c.w);if(W>5.5)c.w=mul(c.w,5.5/W)}
    if(-vn>350)HK.fx(c,'land',-vn);
  }
}
function goalSides(c){   // poteaux, filets : bords nets que la suspension ne voit pas
  const p=c.p,ax=Math.abs(p[0]),az=Math.abs(p[2]),sx=p[0]<0?-1:1,sz=p[2]<0?-1:1,R=48;
  if(ax<FX-R||az>GW+260||p[1]>GH)return;
  const push=(n,d)=>{if(d<=0)return;c.p=mad(c.p,n,d);const v=dot(c.v,n);if(v<0)c.v=mad(c.v,n,-v*1.1)};
  if(ax>FX){push([0,0,-sz],az-(GW-R));push([-sx,0,0],ax-(FX+GD-62))}
  else if(az<GW){const dx=FX-ax,b=GW-az,e=Math.hypot(dx,b);if(e<R&&e>.01)push([-sx*dx/e,0,-sz*b/e],R-e)}
  else push([-sx,0,0],ax-(FX-R*(1-smooth((az-GW)/260))));
}
function hitBall(c){
  if(c.demo>0)return;
  const d=sub(ball.p,c.p);if(len(d)>108+RB)return;
  const l=[dot(d,c.f)-13.9,dot(d,c.u)-14,dot(d,c.r)],q=[clamp(l[0],-59,59),clamp(l[1],-24,24),clamp(l[2],-42,42)],e=sub(l,q),D=len(e);
  if(D>=RB)return;
  const le=D>.01?mul(e,1/D):[0,1,0],n=add(add(mul(c.f,le[0]),mul(c.u,le[1])),mul(c.r,le[2]));
  ball.p=mad(ball.p,n,RB-D);
  const rel=sub(ball.v,c.v),vn=dot(rel,n);
  if(vn<0){const j=-vn/(1/30+1/180);ball.v=mad(ball.v,n,j/30);c.v=mad(c.v,n,-j/180*(c.gnd?.6:1))}
  if(c.hc<=0){
    c.hc=.12;const rv=Math.min(4600,len(rel));
    let g=[d[0],d[1]*.35,d[2]];g=norm(mad(g,c.f,-.35*dot(g,c.f)));
    const k=rv<500?.65:rv<2300?.65-(rv-500)/1800*.1:.55-(rv-2300)/2300*.25;
    const sup=c.pwt>0;ball.v=mad(ball.v,g,rv*k*(sup?1.6:1)*c.k.f);c.pwt=0;
    const own=threat===c.t,h={c,t:now};if(touch.length&&touch[touch.length-1].c===c)touch.pop();touch.push(h);if(touch.length>6)touch.shift();
    if(!clk)clk=1;
    predict();
    if(state==='play'&&now-(c.lp||-9)>1.2){if(own&&threat!==c.t){c.lp=now;c.s++;award(c,50,'save')}else if(threat===1-c.t&&!(c.shT>now-2)){c.shT=now;c.sh++;award(c,20,'shot')}}
    if(rv>150)HK.fx(c,sup?'pw':rv>1200?'big hit':'hit',rv,ball.p);
  }
}
function award(c,p,k){c.pts+=p;feed.push({c,k,p,t:now});if(feed.length>5)feed.shift()}
function carCar(a,b){
  if(a.demo>0||b.demo>0)return;
  if(len(sub(a.p,b.p))>190)return;
  for(const i of[-24,38])for(const j of[-24,38]){
    const A=mad(mad(a.p,a.f,i),a.u,10),B=mad(mad(b.p,b.f,j),b.u,10),d=sub(B,A),L=len(d);if(L>=82||L<.01)continue;
    const n=mul(d,1/L),vn=dot(sub(b.v,a.v),n);
    if(vn<-300&&a.t!==b.t){
      const kill=(x,y,s)=>x.sup&&dot(x.f,mul(n,s))>.6&&dot(norm(x.v),mul(n,s))>.6;
      const w=kill(a,b,1)?[a,b]:kill(b,a,-1)?[b,a]:null;
      if(w){w[1].demo=3;w[1].v=[0,0,0];w[0].dm++;award(w[0],25,'demo');HK.boom(w[1]);return}
    }
    const p=(82-L)/2;a.p=mad(a.p,n,-p);b.p=mad(b.p,n,p);
    if(vn<0){a.v=mad(a.v,n,vn*.62);b.v=mad(b.v,n,-vn*.62);if(vn<-300){const w=vn<-900?60:20;(dot(a.v,n)>0?b:a).v[1]+=w;HK.fx(a,'bump',-vn)}}
  }
}
function takePads(dt){
  for(const p of PADS){
    if(p.t>0){p.t-=dt;continue}
    for(const c of cars){if(c.demo>0||c.boost>=100||c.p[1]>170)continue;const r=p.big?208:144;if((c.p[0]-p.x)**2+(c.p[2]-p.z)**2<r*r){c.boost=Math.min(100,c.boost+(p.big?100:12));p.t=p.big?10:4;HK.fx(c,p.big?'big':'pad');break}}
  }
}

// ===== Robots =====
const angTo=(c,T)=>{const d=sub(T,c.p);return Math.atan2(dot(d,c.r),dot(d,c.f))};
function orient(c,dir,upH,o){
  const x=dot(dir,c.f),y=dot(dir,c.u),z=dot(dir,c.r),fl=Math.hypot(x,z);
  o.pi=clamp(Math.atan2(y,x<0?.1:fl)*4-dot(c.w,c.r)*.9,-1,1);o.ya=clamp(Math.atan2(z,x)*3.5+dot(c.w,c.u)*.9,-1,1);
  o.ro=clamp(Math.atan2(dot(upH,c.r),dot(upH,c.u))*1.6-dot(c.w,c.f)*.35,-1,1);
}
function drive(c,T,o,bst){
  let x=T[0],z=T[2];const px=c.p[0];
  if(Math.abs(px)>FX-60&&Math.abs(ball.p[0])<FX-150&&c.p[1]<GH){x=Math.sign(px)*(FX-500);z=clamp(c.p[2],-650,650)}
  else if(Math.abs(z)>GW-80)x=clamp(x,-FX+90,FX-90);
  z=clamp(z,-FZ+90,FZ-90);
  const P=[x,c.u[1]>.7?c.p[1]:T[1],z],an=angTo(c,P),D=len(sub(P,c.p)),vf=dot(c.v,c.f),ab=Math.abs(an);
  o.th=1;o.st=clamp(an*3,-1,1);o.dr=ab>1.5&&vf>600;
  if(ab>2.3&&D<700&&vf<500){o.th=-1;o.st=clamp(-(Math.PI-ab)*Math.sign(an)*3,-1,1);o.dr=false}
  else if(ab>.8&&vf>1000&&D<1100)o.th=.1;
  if(bst&&ab<.3&&vf<2200&&c.boost>0&&c.u[1]>.5)o.b=true;
  return{an,D,vf};
}
function pad4(c,big,max){let b=null,bd=max;for(const p of PADS){if(p.t>0||(big&&!p.big))continue;const d=Math.hypot(p.x-c.p[0],p.z-c.p[2])+Math.abs(angTo(c,[p.x,17,p.z]))*350;if(d<bd){bd=d;b=p}}return b}
function bot(c,dt){
  const o=Object.assign({},NOIN),A=c.ai,sk=LV.ai,dir=c.t?-1:1;if(c.demo>0)return o;
  A.nt=(A.nt||0)-dt;if(A.nt<=0){A.nt=.4+Math.random()*.4;A.n=[(Math.random()-.5)*(1-sk)*330,0,(Math.random()-.5)*(1-sk)*330];A.r=Math.random()}
  // enchaînement saut + esquive en cours
  if(A.seq){const q=A.seq;q.t+=dt;if(q.t<q.h)o.j=true;else if(q.t<q.h+.05);else if(q.t<q.h+.12){const a=angTo(c,q.b?ball.p:q.T);o.j=true;o.pi=-Math.cos(a);o.ya=Math.sin(a)}else if(q.t>q.h+.85||c.gnd)A.seq=null;return o}
  if(A.aer){
    const q=A.aer;q.t+=dt;const L=q.at-now,b=pred[clamp(Math.round((q.at-predT)*60),0,pred.length-1)]||ball.p;
    if(L<-.15||(c.gnd&&q.t>.35)||L>3)A.aer=null;
    else{const T=mad(b,norm([dir*FX-b[0],0,-b[2]]),-70),l=Math.max(L,.05),d=sub(T,add(c.p,mul(c.v,l)));d[1]+=.5*LV.g*l*l;
      const n=norm(d);orient(c,n,UP,o);if(q.t<.2)o.j=true;else if(q.t>.25&&q.t<.3&&d[1]>200){o.j=true;o.pi=o.ya=o.ro=0}
      o.b=dot(c.f,n)>.86&&len(d)>40;return o}
  }
  if(!c.gnd){
    const s=arena(c.p[0],c.p[1],c.p[2]);const h=norm([c.v[0],0,c.v[2]],c.f);
    orient(c,h,s.d<450?s.n:UP,o);if(c.turt>.4&&A.r>.5)o.j=!c.pj;o.th=1;return o}
  // rôles : le mieux placé attaque, le suivant soutient, le dernier défend
  const eta=q=>len(sub(ball.p,q.p))/1500+((ball.p[0]-q.p[0])*(q.t?-1:1)<-100?1.1:0)+(q.demo>0?9:0);
  const mates=cars.filter(q=>q.t===c.t).sort((a,b)=>eta(a)-eta(b)||a.i-b.i);let role=mates.indexOf(c);
  if(role>0&&role===mates.length-1)role=2;
  if(c.t===0&&typeof ORD!=='undefined'&&ORD)role=[0,0,2,1][ORD];
  const bs=len(ball.v),ko=!clk&&bs<5;
  if(ko&&role===0){
    const q=drive(c,ball.p,o,true);if(q.D<560&&q.vf>900&&sk>.3)A.seq={t:0,h:.08,T:ball.p,b:1};return o}
  if(ko&&mates.length>1){const p=pad4(c,true,2600);if(p&&role===1){drive(c,[p.x,17,p.z],o,false);return o}o.th=.5;return o}
  if(threat===c.t&&(role===2||eta(c)<2.2))role=0;
  if(role!==0&&c.boost<(role===2?25:45)){const p=pad4(c,false,1500)||(role===1?pad4(c,true,3500):null);if(p){drive(c,[p.x,17,p.z],o,false);return stuck(c,o,dt)}}
  if(role===2){
    const T=[-dir*(FX-650),17,clamp(ball.p[2]*.3,-560,560)],q=drive(c,T,o,false);
    if(q.D<380){const a=angTo(c,ball.p);if(Math.abs(a)>.5){o.th=.35*(Math.abs(a)>2?-1:1);o.st=Math.sign(a)*(o.th<0?-1:1)}else{o.th=0;o.st=0}}
    return q.D<380?o:stuck(c,o,dt)}
  if(role===1){
    const T=[clamp(ball.p[0]-dir*1900,-FX+500,FX-500),17,ball.p[2]*.45],q=drive(c,T,o,len(sub(T,c.p))>1800&&c.boost>40);if(q.D<350)o.th=.2;return stuck(c,o,dt)}
  // attaque : point d'interception sur la trajectoire prévue
  const sp=clamp(len(c.v)+(c.boost>15?450:200),1000,2200),t0=(now-predT)*60;let k=pred.length-1;
  for(let i=Math.max(0,t0|0);i<pred.length;i+=4){const b=pred[i];if(b[1]<(sk>.6?270:190)&&(len(sub(b,c.p))-130)/sp<=(i-t0)/60+.05){k=i;break}}
  let b=pred[k]||ball.p;
  const goalZ=clamp(b[2]*.35,-600,600),g=norm([dir*(FX+150)-b[0],0,goalZ-b[2]]),to=norm([b[0]-c.p[0],0,b[2]-c.p[2]]),al=dot(to,g),D=Math.hypot(b[0]-c.p[0],b[2]-c.p[2]);
  // frappe aérienne
  if(sk>.6&&c.boost>38&&c.u[1]>.9&&A.r<sk*.9)for(let i=Math.max(0,(t0|0)+45);i<Math.min(pred.length,t0+115);i+=8){
    const q=pred[i],T=(i-t0)/60;if(q[1]<380||q[1]>1300)continue;
    const e=sub(q,add(c.p,mul(c.v,T)));e[1]+=.5*LV.g*T*T-450*T;const a=Math.abs(angTo(c,q));
    if(2*len(e)/(T*T)<780&&a<.45&&(q[0]-c.p[0])*dir>-200){A.aer={t:0,at:now+T};o.j=true;return o}
  }
  let T;
  if(al<.15&&D<2600){const s=Math.sign((c.p[2]-b[2])||1);T=[b[0]-dir*650,17,b[2]+s*(Math.abs(c.p[0]-b[0])<500||al<-.5?330:120)]}
  else T=mad(b,g,-Math.min(620,60+D*.33));
  if(A.n&&D>400)T=add(T,A.n);
  const want=(D>900||al>.6)&&c.boost>(D>2500?20:5)&&A.r<.25+sk*.8,q=drive(c,[T[0],b[1]>300&&c.u[1]<.6?b[1]:17,T[2]],o,want);
  o.th*=.72+.28*Math.min(1,sk*1.3);
  const bn=ball.p,Dn=Math.hypot(bn[0]-c.p[0],bn[2]-c.p[2]),ab=Math.abs(angTo(c,bn)),cl=Dn>1?dot(sub(c.v,ball.v),norm(sub(bn,c.p))):0;
  if(Dn<700&&bn[1]>300&&al>0)o.th=Math.min(o.th,cl>300?0:.4);
  if(c.u[1]>.8&&al>.25&&cl>250&&ab<.5&&A.r<sk+.15){
    if(bn[1]<190&&Dn<170+cl*.24)A.seq={t:0,h:.07,T:bn,b:1};
    else if(bn[1]>=190&&bn[1]<430&&Dn<150+cl*.32)A.seq={t:0,h:.2,T:bn,b:1};
  }else if(D>2600&&c.boost<8&&q.vf>900&&q.vf<1700&&Math.abs(q.an)<.12&&sk>.5&&c.u[1]>.95)A.seq={t:0,h:.07,T};
  return stuck(c,o,dt);
}
function stuck(c,o,dt){const A=c.ai;if(A.rev>0){A.rev-=dt;o.th=-1;o.b=false;o.st=A.rs;o.dr=false;return o}
  if(len(c.v)<90&&Math.abs(o.th)>.3){A.sl=(A.sl||0)+dt;if(A.sl>.8){A.sl=0;A.rev=.7;A.rs=Math.random()<.5?-1:1}}else A.sl=0;return o}

// ===== Déroulement =====
function goal(t){
  score[t]++;goalSpd=Math.round(len(ball.v)*.036);state='goal';st=2.4;
  const L=touch.filter(h=>h.c.t===t),h=L[L.length-1];lastGoal={t,c:h?h.c:null};
  if(h){h.c.g++;award(h.c,100,'goal');const a=L.filter(x=>x.c!==h.c&&h.t-x.t<5).pop();if(a){a.c.a++;award(a.c,50,'assist')}}
  msg=HK.goalMsg(t,h&&h.c);
  const o=ball.p.slice();ball.dead=true;
  cars.forEach(c=>{const d=sub(c.p,o),l=len(d);if(l<2200&&c.demo<=0){c.v=add(mad(c.v,norm(d,UP),(2200-l)*.75),[0,420*(1-l/2200),0]);c.gnd=false;c.lock=.2}});
  HK.fx(null,'goal');HK.burst(t,o);
}
function sim(dt,ctrl){
  now+=dt;
  if(now-predT>.1)predict();
  cars.forEach((c,i)=>{const p=c.p,v=c.v;stepCar(c,ctrl(c,i)||NOIN,dt);if(!isFinite(c.p[0]+c.p[1]+c.p[2]+c.v[0]+c.f[0])){c.p=p;c.v=v;place(c,c.t?4000:-4000,0,c.t?Math.PI:0)}});
  for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++)carCar(cars[i],cars[j]);
  if(ball.fz>0){   // ballon gelé : une grosse frappe le libère
    ball.fz-=dt;const p=ball.p;cars.forEach(hitBall);if(len(ball.v)>1500)ball.fz=0;else{ball.v=[0,0,0];ball.w=[0,0,0];ball.p=p}
  }else if(!ball.dead){
    cars.forEach(hitBall);const h=ballStep(ball,dt);if(h>450)HK.fx(null,'bounce',h,ball.p);
    if(Math.abs(ball.p[0])>FX+RB&&state==='play')goal(ball.p[0]<0?1:0);
  }
  takePads(dt);HK.tick(dt);
}
