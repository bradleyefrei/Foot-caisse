// ===== Vidéo du but : à la fin du match, le plus beau but est rejoué et filmé, puis partagé ou enregistré =====
// Tout se passe sur l'appareil du joueur : rien n'est envoyé à notre serveur.
let clip=null,CF=null;   // clip : but gardé pendant le match ; CF : enregistrement en cours
const clipOn=()=>!!CF,clipFmt=()=>window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream?['video/mp4;codecs=avc1.4D401F,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))||'':'';
const clipOk=()=>!!(clip&&R3D&&clipFmt());
function clipGarde(){   // un but du joueur passe avant un but de son équipe, puis le tir le plus rapide gagne
  if(net.live||homeOpen||!lastGoal||lastGoal.t!==0||rec.length<61||goalIdx<31)return;
  const c=lastGoal.c,n=(c&&c.i<nLoc()?1e4:0)+goalSpd;if(clip&&clip.n>=n)return;
  const a=Math.max(0,goalIdx-260);clip={n,f:rec.slice(a,goalIdx+76),g:goalIdx-a,lg:lastGoal,v:goalSpd,s:score.slice(),m:msg,e:[teamName(0),teamName(1)],blob:null};
}
function clipGo(){
  if(CF||state!=='end'||!clipOk())return;if(clip.blob)return clipVoir();
  try{
    const G=$('gl'),k=1280/Math.max(G.width,G.height),c=document.createElement('canvas'),fl=[],typ=clipFmt();c.width=Math.round(G.width*k/2)*2;c.height=Math.round(G.height*k/2)*2;
    const x=c.getContext('2d',{alpha:false});x.fillStyle='#050b17';x.fillRect(0,0,c.width,c.height);const flux=c.captureStream(30);let son=null;
    ac();if(AC&&AC.createMediaStreamDestination){son=AC.createMediaStreamDestination();sg.connect(son);mg.connect(son);son.stream.getAudioTracks().forEach(t=>flux.addTrack(t))}
    const r=new MediaRecorder(flux,{mimeType:typ,videoBitsPerSecond:5e6,audioBitsPerSecond:128e3}),moi=CF={c,x,r,son,fin:0,ok:false,av:[rec,goalIdx,lastGoal]};
    r.ondataavailable=e=>{if(e.data.size)fl.push(e.data)};r.onerror=()=>{clipFin(false);clipRate()};
    r.onstop=()=>{flux.getTracks().forEach(t=>t.stop());if(!moi.ok)return;if(!fl.length)return clipRate();clip.blob=new Blob(fl,{type:typ.split(';')[0]});if(state==='end'&&!homeOpen&&!menuOpen)clipVoir()};
    rec=clip.f;goalIdx=clip.g;lastGoal=clip.lg;repI=0;repN=rec.length-1;repBoom=false;camCut=true;state='replay';eb.style.display='none';applyRep();r.start(500);
  }catch(e){console.error(e);clipFin(false);clipRate()}
}
const clipRate=()=>showReactionToast('⚠️ '+Z('La vidéo n’a pas pu être créée','The video could not be created'));
function clipPas(){
  repI+=.4;if(!repBoom&&repI>=goalIdx){repBoom=true;burst3(lastGoal.t,rec[Math.max(0,goalIdx-1)].b);fx(null,'boom')}
  if(repI<repN)applyRep();else if((CF.fin+=1/120)>.9)clipFin(true);
}
function clipFin(ok){
  const F=CF;if(!F)return;CF=null;F.ok=ok;[rec,goalIdx,lastGoal]=F.av;cars.forEach(c=>c.on=c.sup=false);
  if(F.son)try{sg.disconnect(F.son);mg.disconnect(F.son)}catch(e){}
  if(state==='replay'){state='end';endT=2}camCut=true;if(!homeOpen&&eb.innerHTML)eb.style.display='flex';
  try{F.r.stop()}catch(e){}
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
