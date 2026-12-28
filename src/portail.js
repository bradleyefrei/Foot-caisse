// ===== Portails de jeux : publicité et réglages de CrazyGames. Sans effet ailleurs. =====
const CG=PORTAIL==='crazygames'&&window.CrazyGames&&window.CrazyGames.SDK||null;
const PUB={joue:false,faits:0,muet:false,pub:false};
const pubSon=()=>{if(CG)try{PUB.muet=!!(CG.game.settings&&CG.game.settings.muteAudio)}catch(e){}setVol()};
if(CG){try{CG.game.addSettingsChangeListener(pubSon)}catch(e){}pubSon()}
function pubTick(){   // prévient le portail quand le joueur joue vraiment
  if(!CG)return;const j=started&&!homeOpen&&!menuOpen&&!paused&&state!=='end'&&!clipOn()&&!PUB.pub;if(j===PUB.joue)return;PUB.joue=j;try{j?CG.game.gameplayStart():CG.game.gameplayStop()}catch(e){}
}
function pubAvant(suite){   // une publicité entre deux matchs, jamais avant le premier ; le portail limite leur fréquence
  if(!CG||!PUB.faits){PUB.faits++;return suite()}
  if(PUB.pub)return;PUB.pub=true;PUB.faits++;pubTick();const e=document.createElement('div');e.style.cssText='position:absolute;inset:0;z-index:50;background:#050b17e0';$('wrap').appendChild(e);let f=false;
  const fin=()=>{if(f)return;f=true;PUB.pub=false;e.remove();setVol();suite()};
  try{CG.ad.requestAd('midgame',{adStarted(){setVol()},adFinished:fin,adError:fin})}catch(x){fin()}
}
