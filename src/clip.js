// ===== Vidéo du but : à la fin du match, le plus beau but est rejoué et filmé, puis partagé ou enregistré =====
// Tout se passe sur l'appareil du joueur : rien n'est envoyé à notre serveur.
let clip=null,CF=null;   // clip : but gardé pendant le match ; CF : enregistrement en cours
const clipNon=new Set();   // formats qui ont donné une vidéo sans image sur cet appareil
const clipOn=()=>!!CF,clipFmts=()=>window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream?['video/mp4;codecs=avc1.4D401F,mp4a.40.2','video/mp4','video/webm;codecs=vp8,opus','video/webm'].filter(t=>!clipNon.has(t)&&MediaRecorder.isTypeSupported(t)):[],clipFmt=()=>clipFmts()[0]||'';
const clipOk=()=>!!(clip&&R3D&&clipFmt());
function clipGarde(){   // un but du joueur passe avant un but de son équipe, puis le tir le plus rapide gagne
  if(net.live||homeOpen||!lastGoal||lastGoal.t!==0||rec.length<61||goalIdx<31)return;
  const c=lastGoal.c,n=(c&&c.i<nLoc()?1e4:0)+goalSpd;if(clip&&clip.n>=n)return;
  const a=Math.max(0,goalIdx-260);clip={n,f:rec.slice(a,goalIdx+76),g:goalIdx-a,lg:lastGoal,v:goalSpd,s:score.slice(),m:msg,e:[teamName(0),teamName(1)],blob:null};
}
function clipBonne(b){   // certains navigateurs rendent un fichier avec le son seul : on vérifie qu'il y a une image
  return new Promise(f=>{const v=document.createElement('video'),u=URL.createObjectURL(b),fin=k=>{clearTimeout(t);v.onloadeddata=v.onerror=null;v.removeAttribute('src');URL.revokeObjectURL(u);f(k)},t=setTimeout(()=>fin(v.videoWidth>0),4000);v.muted=true;v.playsInline=true;v.preload='auto';v.onloadeddata=()=>fin(v.videoWidth>0);v.onerror=()=>fin(false);v.src=u;v.load()});
}
function clipGo(){
  if(CF||state!=='end'||!clipOk())return;if(clip.blob)return clipVoir();
  try{
    const G=$('gl'),k=1280/Math.max(G.width,G.height),c=document.createElement('canvas');c.width=Math.round(G.width*k/2)*2;c.height=Math.round(G.height*k/2)*2;
    const x=c.getContext('2d',{alpha:false});x.fillStyle='#050b17';x.fillRect(0,0,c.width,c.height);
    // Chaque image est demandée à la main : en automatique, Chrome oublie souvent celles d'un canevas invisible.
    let flux=c.captureStream(0),piste=[flux.getVideoTracks()[0],flux].find(q=>q&&q.requestFrame);if(!piste)flux=c.captureStream(30);let son=null;
    ac();if(AC&&AC.createMediaStreamDestination){son=AC.createMediaStreamDestination();sg.connect(son);mg.connect(son);son.stream.getAudioTracks().forEach(t=>flux.addTrack(t))}
    CF={c,x,son,flux,piste,r:null,fl:[],typ:'',pret:false,tp:0,n:0,fin:0,av:[rec,goalIdx,lastGoal]};
    rec=clip.f;goalIdx=clip.g;lastGoal=clip.lg;repI=0;repN=rec.length-1;repBoom=false;camCut=true;state='replay';eb.style.display='none';applyRep();
    clipPret(CF).catch(e=>{console.error(e);if(CF){clipFin(false);clipRate()}});
  }catch(e){console.error(e);clipFin(false);clipRate()}
}
// Premier démarrage de l'encodeur, le plus long : fait une fois, dès la fin du match, sur une petite image jetée ensuite.
let clipCh=null;
function clipChauffe(){
  if(clipCh)return clipCh;const t0=performance.now();
  return clipCh=(async()=>{
    const c=document.createElement('canvas');c.width=640;c.height=360;const x=c.getContext('2d',{alpha:false}),f=c.captureStream(0),p=[f.getVideoTracks()[0],f].find(q=>q&&q.requestFrame);if(!p)return;
    let n=0,vu=false;const r=new MediaRecorder(f,{mimeType:clipFmt().replace(/,(mp4a.*|opus)$/,'')});r.ondataavailable=e=>{if(e.data.size)vu=true};r.start(200);
    while(!vu&&performance.now()-t0<12000){x.fillStyle=n++%2?'#123':'#321';x.fillRect(0,0,640,360);p.requestFrame();await new Promise(k=>setTimeout(k,60))}
    r.ondataavailable=null;r.stop();f.getTracks().forEach(t=>t.stop());clipCh.ms=Math.round(performance.now()-t0);
  })().catch(()=>{});
}
// L'encodeur du navigateur peut mettre plusieurs secondes à démarrer, et son premier démarrage échoue parfois : sans attente, le fichier
// ne contient que le son. On le lance donc en pause sur la première image, et le but n'est rejoué qu'à l'arrivée des premières données.
async function clipPret(F){
  const w=ms=>new Promise(f=>setTimeout(f,ms)),l=clipFmts(),web=l.find(t=>/webm/.test(t)),essais=[l[0],l[0]].concat(web&&web!==l[0]?[web]:[]);
  const lance=async t=>{F.typ=t;const fl=F.fl=[],r=F.r=new MediaRecorder(F.flux,{mimeType:t,videoBitsPerSecond:5e6,audioBitsPerSecond:128e3});r.ondataavailable=e=>{if(e.data.size)fl.push(e.data)};r.start(200);const n=F.n;while(CF===F&&F.n<n+4)await w(20);if(r.state==='recording')r.pause()};
  let ok=false;await Promise.race([clipChauffe(),w(9000)]);if(CF!==F)return;
  for(const t of essais){await lance(t);for(let i=0;i<50&&CF===F&&!F.fl.length;i++)await w(50);if(CF!==F)return;if(ok=F.fl.length>0)break;F.r.ondataavailable=null;F.r.stop()}
  if(!ok){await lance(l[0]);if(CF!==F)return}   // navigateur sans signal : on filme quand même, le résultat est vérifié à la fin
  F.r.onerror=()=>{if(CF===F){clipFin(false);clipRate()}};F.r.resume();F.pret=true;
}
async function clipRange(F,q){   // la vidéo est finie : on la vérifie avant de la montrer
  const b=new Blob(F.fl,{type:F.typ.split(';')[0]}),bon=b.size>0&&await clipBonne(b);if(clip!==q||CF||state!=='end'||homeOpen)return;
  if(bon){clip.blob=b;if(!menuOpen)clipVoir();return}
  clipNon.add(F.typ);if(clipFmt()&&!menuOpen&&!paused)clipGo();else{clipNon.clear();clipRate()}
}
const clipRate=()=>showReactionToast('⚠️ '+Z('La vidéo n’a pas pu être créée','The video could not be created'));
function clipPas(){
  if(!CF.pret)return;
  repI+=.4;if(!repBoom&&repI>=goalIdx){repBoom=true;burst3(lastGoal.t,rec[Math.max(0,goalIdx-1)].b);fx(null,'boom')}
  if(repI<repN)applyRep();else if((CF.fin+=1/120)>.9)clipFin(true);
}
function clipFin(ok){
  const F=CF;if(!F)return;CF=null;[rec,goalIdx,lastGoal]=F.av;cars.forEach(c=>c.on=c.sup=false);
  if(F.son)try{sg.disconnect(F.son);mg.disconnect(F.son)}catch(e){}
  if(state==='replay'){state='end';endT=2}camCut=true;if(!homeOpen&&eb.innerHTML)eb.style.display='flex';
  const q=clip,coupe=()=>F.flux.getTracks().forEach(t=>t.stop());
  if(ok){F.r.onstop=()=>{coupe();clipRange(F,q)};F.r.stop()}else{if(F.r&&F.r.state!=='inactive'){F.r.ondataavailable=null;F.r.stop()}coupe()}
}
function clipTick(){   // juste après le rendu 3D : l'image est recopiée, puis habillée
  if(!CF)return;if(paused||menuOpen||homeOpen||document.hidden||state!=='replay'||!R3D)return clipFin(false);
  const{c,x}=CF,W=c.width,H=c.height,u=W>H?Math.min(W/1280,H/600):W/720,k=W/resize.W,but=repI>=goalIdx,F=(s,b)=>`${s*u}px ${b||'Bungee,Impact,sans-serif'}`,txt=(s,X,Y,f,o)=>{x.lineWidth=o*u;x.strokeStyle='#05080fd0';x.strokeText(s,X,Y);x.fillStyle=f;x.fillText(s,X,Y)};
  x.drawImage($('gl'),0,0,W,H);x.lineJoin='round';x.textAlign='center';x.textBaseline='alphabetic';
  x.font='700 '+F(17,'system-ui,sans-serif');labels.forEach(l=>{if(l.t)txt(l.t,l.x*k,l.y*k,l.c,4)});
  const s=[clip.s[0]-(but?0:1),clip.s[1]],Y=22*u,h=52*u;x.font=F(22);
  const w=Math.min(W*.36,Math.max(...clip.e.map(n=>x.measureText(n).width))+34*u),b=64*u;
  [0,1].forEach(i=>{const d=i?1:-1,X=W/2+d*(b+w/2);x.fillStyle='#071527e6';x.fillRect(X-w/2,Y,w,h);x.fillStyle=COL[i];x.fillRect(X-w/2,Y+h-5*u,w,5*u);x.fillRect(W/2+(i?2*u:-b),Y,b-2*u,h);x.fillStyle='#fff';x.font=F(22);x.fillText(clip.e[i],X,Y+34*u,w-14*u);x.font=F(32);txt(String(s[i]),W/2+d*b/2,Y+38*u,'#fff',5)});
  if(but){let z=62;x.font=F(z);while(x.measureText(clip.m).width>W*.9&&z>18)x.font=F(z-=3);txt(clip.m,W/2,H*.8,COL[0],9);x.font='800 '+F(27,'system-ui,sans-serif');txt(clip.v+' km/h',W/2,H*.8+40*u,'#fff',6)}
  x.textAlign='right';x.font=F(24);txt('FOOT-CAISSE',W-24*u,H-22*u,'#ffb52e',6);
  CF.n++;  const t=performance.now();if(CF.piste&&t-CF.tp>14){CF.tp=t;CF.piste.requestFrame()}
}
// ----- aperçu et partage -----
const cl=document.createElement('div');cl.id='cl';cl.setAttribute('role','dialog');cl.setAttribute('aria-labelledby','clt');$('wrap').appendChild(cl);let clU='';
const clVu=()=>cl.style.display==='flex',clipNom=()=>'foot-caisse-but.'+(clip.blob.type==='video/mp4'?'mp4':'webm'),clipFichier=()=>new File([clip.blob],clipNom(),{type:clip.blob.type});
const clipPeut=()=>{try{return !!(navigator.canShare&&navigator.canShare({files:[clipFichier()]}))}catch(e){return false}};
function clipVoir(){
  const p=clipPeut();clU=URL.createObjectURL(clip.blob);
  cl.innerHTML=`<div><h2 id='clt'>🎬 ${Z('Ton but en vidéo','Your goal on video')}</h2><video controls playsinline loop muted autoplay></video><div class='bt'>${p?`<button class='p' data-c='p'>${Z('Partager','Share')}</button>`:''}<button class='${p?'':'p'}' data-c='e'>${Z('Enregistrer','Save')}</button><button data-c='x'>${T('back')}</button></div></div>`;
  cl.querySelector('video').src=clU;eb.style.display='none';cl.style.display='flex';focusFirst();
}
function clipFerme(){if(!clVu())return;cl.style.display='none';cl.innerHTML='';URL.revokeObjectURL(clU);if(state==='end'&&eb.innerHTML&&!homeOpen){ebT=performance.now();eb.style.display='flex';focusFirst()}}
cl.onclick=async e=>{
  const b=e.target.closest('button');if(!b)return;const v=b.dataset.c;if(v==='x')return clipFerme();
  if(v==='e'){const a=document.createElement('a');a.href=clU;a.download=clipNom();document.body.appendChild(a);a.click();a.remove();return}
  try{await navigator.share({files:[clipFichier()],text:Z('Mon but dans Foot-Caisse : ','My goal in Foot-Caisse: ')+clip.v+' km/h !'+(!PORTAIL&&location.protocol==='https:'?' '+location.origin+location.pathname.replace(/[^/]*$/,''):'')})}catch(x){if(x.name!=='AbortError')showReactionToast(Z('Partage impossible ici : utilise Enregistrer','Sharing is not possible here: use Save'))}
};
addEventListener('keydown',e=>{if(clVu()&&!Manette.ouvert&&e.code==='Escape'){clipFerme();e.preventDefault();e.stopImmediatePropagation()}},true);
