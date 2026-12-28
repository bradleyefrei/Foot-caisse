function doAct(a){
  if(wait)return;
  if(a==='pause'){togglePause();return}
  if(a==='cam'){S.bc[0]^=1;sv();return}
  if(homeOpen||menuOpen||!started||paused)return;
  const c=cars[me()];
  if(a==='reset'){if(net.live||state!=='play')return;if(R.m===7)return;if(R.b===2){kickoff();camCut=true}else{place(c,-4608,0,0);camCut=true}}
  else if(a==='horn'){HORN[S.hn].forEach((f,i)=>setTimeout(()=>tone(f,.28,'square',.18,sg),i*150));rumble(0,.4,.6,200)}
  else if(a==='emote')sendReaction(VALID_REACTIONS[Math.random()*VALID_REACTIONS.length|0]);
  else{ORD={oUp:1,oDn:2,oLf:3,oRt:0}[a];ordT=1.6}
}
function toggleFull(){try{const e=$('wrap');if(document.fullscreenElement)document.exitFullscreen();else e.requestFullscreen().catch(()=>{})}catch(e){}}
