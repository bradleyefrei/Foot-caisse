S.bc=Array.isArray(S.bc)?[S.bc[0]?1:0,S.bc[1]?1:0]:[1,1];S.loc=S.loc===2?2:1;S.rep=S.rep===0?0:1;S.dur=[2,3,5].includes(+S.dur)?+S.dur:5;S.cd=numIn(S.cd,180,450,280);S.fv=numIn(S.fv,80,115,100);S.hd=S.hd?1:0;S.asst=S.asst?1:0;S.stick=S.stick==='right'?'right':'left';
let boostN=null,boostG=null,engO=null,engG=null;
function noise(d,f,v,q){if(!AC||!sg)return;const n=AC.sampleRate*d|0,b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const s=AC.createBufferSource(),l=AC.createBiquadFilter(),e=AC.createGain();s.buffer=b;l.type='lowpass';l.frequency.value=f;l.Q.value=q||1;e.gain.value=v;s.connect(l);l.connect(e);e.connect(sg);s.start()}
function engine(){   // moteur et souffle du turbo de la voiture du joueur
  if(!AC||AC.state!=='running')return;
  if(!engO){engO=AC.createOscillator();engO.type='sawtooth';engG=AC.createGain();engG.gain.value=0;const l=AC.createBiquadFilter();l.type='lowpass';l.frequency.value=420;engO.connect(l);l.connect(engG);engG.connect(sg);engO.start();
    const n=AC.sampleRate,b=AC.createBuffer(1,n,n),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;boostN=AC.createBufferSource();boostN.buffer=b;boostN.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=700;f.Q.value=.6;boostG=AC.createGain();boostG.gain.value=0;boostN.connect(f);f.connect(boostG);boostG.connect(sg);boostN.start()}
  const c=cars[me()],on=started&&!homeOpen&&!menuOpen&&!paused&&c&&c.demo<=0&&(state==='play'||state==='goal'),t=AC.currentTime,s=c?len(c.v):0;
  engO.frequency.setTargetAtTime(42+s*.055,t,.06);engG.gain.setTargetAtTime(on?.05:0,t,.08);boostG.gain.setTargetAtTime(on&&c.on?.16:0,t,.04);
}
setInterval(()=>{try{engine()}catch(e){}},50);
const fxT={};function fx(c,k,v){
  const n=performance.now(),id=k+(c?c.i:'');if(k!=='goal'&&n-(fxT[id]||0)<90)return;fxT[id]=n;
  const pl=c?(c.i===me()?0:c.i===1&&nLoc()===2?1:-1):-1,L=cars[me()],far=c&&L&&c!==L?clamp(1-len(sub(c.p,L.p))/5000,.1,1):1,m=pl>=0?1:.45*far,ru=(a,b,ms)=>{if(pl>=0)rumble(pl,a,b,ms)};
  if(k==='j'){tone(300,.14,'square',.07*m,sg,520);ru(.1,.3,60)}
  else if(k==='dj'||k==='flip'){tone(420,.18,'square',.07*m,sg,820);noise(.15,1800,.12*m);ru(.2,.5,90)}
  else if(k==='dash'){tone(120,.4,'sawtooth',.2*m,sg,420);ru(.5,.8,160)}
  else if(k==='land'){noise(.09,300,Math.min(.4,(v||0)/3000)*m);if(v>500)ru(.3,.1,50)}
  else if(k==='hit'){tone(150,.1,'triangle',.28*far,sg,80);noise(.08,900,.15*far);ru(.4,.3,70)}
  else if(k==='big hit'){tone(130,.2,'triangle',.5*far,sg,50);noise(.14,1100,.35*far);ru(.8,.5,130)}
  else if(k==='pw'||k==='pw2'){tone(90,.35,'sawtooth',.35*far,sg,35);noise(.25,1400,.5*far);ru(1,.8,250);if(pl>=0)shake=Math.max(shake,16)}
  else if(k==='bounce'){tone(110,.1,'sine',Math.min(.3,v/7000),sg,60)}
  else if(k==='pad'){if(pl>=0)tone(880,.09,'sine',.1,sg,1100)}
  else if(k==='big'){if(pl>=0){tone(520,.16,'sine',.18,sg,1040);tone(1040,.2,'sine',.1,sg,1560)}}
  else if(k==='bump'){noise(.12,700,.35*m);ru(.6,.4,110)}
  else if(k==='boom'){noise(.7,900,.8*(c?m:1));tone(80,.5,'sawtooth',.3*(c?m:1),sg,28);shake=Math.max(shake,c?14:40)}
  else if(k==='tick')tone(520,.12,'square',.1,sg);
  else if(k==='go')tone(1040,.35,'square',.12,sg);
  else if(k==='end'){[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.4,'triangle',.25,sg),i*150));noise(2.5,1500,.25)}
  else if(k==='goal'){noise(1.1,1100,.9);noise(3,1700,.28);tone(70,.8,'sawtooth',.35,sg,26);[392,523,659,784].forEach((f,i)=>setTimeout(()=>tone(f,.35,'triangle',.22,sg),350+i*110));rumble(0,1,1,500);if(nLoc()>1)rumble(1,1,1,500)}
}
