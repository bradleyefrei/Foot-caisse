// ===== Match en ligne : salons du serveur (serveur/salon.mjs). L'hôte simule, l'invité affiche. =====
Object.assign(D.fr,{tm:'Joueurs par équipe (le reste = robots)'});Object.assign(D.en,{tm:'Players per team (the rest are bots)'});
const ALPH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let netW=null,netE='';   // netE : '', file, attente
function nmsg(s){net.msg=s;const e=$('ns');if(e)e.textContent=s}
const wsUrl=c=>new URL('api/salon/'+c,location.href).href.replace(/^http/,'ws');
function salon(code){   // ouvre le salon et renvoie de quoi parler à l'autre joueur
  return new Promise((ok,ko)=>{
    const w=new WebSocket(wsUrl(code)),h={};let n=0,ch=()=>{},pret=false;const t=setTimeout(()=>{w.close();ko(Error('délai'))},9000);
    const rm={hote:false,on(k,f){h[k]=f},onPeers(f){ch=f},peers:()=>n,emit(k,d){if(w.readyState===1&&w.bufferedAmount<20000)w.send(JSON.stringify([k,d]));return Promise.resolve()},leave(){ch=()=>{};for(const k in h)delete h[k];w.close();return Promise.resolve()}};
    w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}if(!Array.isArray(m))return;if(m[0]==='_role'){rm.hote=m[1]===true;pret=true;clearTimeout(t);ok(rm)}else if(m[0]==='_pairs'){n=m[1]?1:0;ch()}else if(Object.hasOwn(h,m[0]))h[m[0]](m[1])};
    w.onclose=e=>{clearTimeout(t);n=0;if(!pret)ko(Error(e.code===4009?'plein':'fermé'));else ch(true)};
  });
}
function netStop(){if(netW){const w=netW;netW=null;w.onclose=w.onmessage=null;w.close()}if(net.room&&!net.live){net.room.leave();net.room=null}netE=''}
function startNet(){net.live=true;net.role=net.host?'h':'g';net.sm=S.mode;S.mode=0;net.f=0;net.seq=0;net.lastSeq=-1;net.target=null;net.rin=NOIN;net.osk=0;net.okt=null;netE='';net.vu=performance.now();homeOpen=false;hm.style.display='none';menuOpen=false;$('menu').style.display='none';started=true;paused=false;pz.style.display='none';newGame();tenueEnv()}
const tenueEnv=()=>{if(net.live)em('tenue',{s:S.sk[0],k:S.kt[0]})};   // au début, puis à chaque changement de voiture
function quitNet(){const was=net.live;net.live=false;net.role=null;netStop();if(net.room){net.room.leave();net.room=null}if(was)S.mode=net.sm;toHome()}
const netErr=e=>{netE='';nmsg(e&&e.message==='plein'?Z('Ce salon est déjà complet.','This room is already full.'):Z('Connexion impossible. Réessaie dans un moment.','Could not connect. Try again in a moment.'));if(menuOpen&&tab===2)menu()};
async function netJoin(code,cree){
  netStop();netE='attente';nmsg(T('conn'));if(menuOpen&&tab===2)menu();const jeton=netJoin.j=(netJoin.j||0)+1;
  try{
    const rm=await salon(code);if(jeton!==netJoin.j||netE!=='attente')return rm.leave();net.room=rm;net.host=rm.hote;net.live=false;let dern=0;
    rm.on('st',d=>{if(net.role==='g'){net.vu=performance.now();gApply(d)}});rm.on('inp',d=>{if(net.role==='h'){net.vu=performance.now();net.rin=inpIn(d)}});
    rm.on('tenue',d=>{net.osk=intIn(d&&d.s,0,10,0);net.okt=ktIn(d&&d.k);if(net.live)look()});
    rm.on('reaction',d=>{const t=performance.now();if(t-dern<350||!d||!VALID_REACTIONS.includes(d.emoji))return;dern=t;const o=cars[1-me()];if(o){o.emo=d.emoji;o.emT=120}});
    rm.onPeers(ferme=>{if(net.room!==rm)return;if(rm.peers()&&!net.live)startNet();else if(!rm.peers()&&net.live){const f=state==='end';quitNet();showReactionToast(f?Z('Match terminé, l’autre joueur est parti','Match over, the other player left'):Z('Connexion perdue avec l’autre joueur','Connection to the other player lost'))}else if(ferme){net.room=null;netErr()}});
    if(rm.peers())startNet();else if(cree)nmsg(Z('Donne ce code à ton ami : ','Give this code to your friend: ')+code);else nmsg(Z('Personne dans ce salon pour le moment. Vérifie le code ; le match partira dès que ton ami arrive.','Nobody in this room yet. Check the code; the match starts as soon as your friend arrives.'));
  }catch(e){if(jeton===netJoin.j)netErr(e)}
}
function netRapide(){
  netStop();netE='file';nmsg(Z('Recherche d’un adversaire… Le match part tout seul dès qu’un joueur arrive.','Looking for an opponent… The match starts by itself as soon as a player arrives.'));const w=netW=new WebSocket(wsUrl('file'));
  w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}if(m[0]==='_salon'&&/^[A-Z2-9]{6}$/.test(m[1])){w.onclose=null;netW=null;netJoin(m[1],false)}};w.onclose=()=>{if(netW===w){netW=null;netErr()}};menu();
}
function netDo(a){
  if(a==='rapide')netRapide();else if(a==='cree')netJoin([...crypto.getRandomValues(new Uint8Array(6))].map(x=>ALPH[x&31]).join(''),true);else if(a==='stop'){netStop();nmsg('');menu()}
  else{const c=$('nc').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(/^[A-HJ-NP-Z2-9]{6}$/.test(c))netJoin(c,false);else{nmsg(Z('Le code fait 6 lettres ou chiffres.','The code has 6 letters or digits.'));$('nc').focus()}}
}
// Personne ne répond depuis 12 s (onglet caché, réseau coupé) : on ne laisse pas le joueur bloqué.
setInterval(()=>{if(net.live&&performance.now()-net.vu>12000&&!document.hidden){quitNet();showReactionToast(Z('L’autre joueur ne répond plus','The other player stopped responding'))}},1000);
function netFin(){   // gains d'un match en ligne, chacun chez soi
  if(net.fini)return;net.fini=true;const m=me(),d=score[m]-score[1-m],g=score[m]*15+(d>0?90:25);ECO.c+=g;eco();saiAdd(Math.round(g/1.5));showReactionToast(Z('Match en ligne : +','Online match: +')+g+Z(' pièces',' coins'));
}
function onl(){
  const w=netE!=='';return `<h3>${T('on')}</h3><p>${Z('Un contre un, en temps réel. Pas de discussion écrite : seulement des réactions en images.','One on one, in real time. No text chat: only picture reactions.')}</p>${w?`<button data-net='stop'>${Z('Annuler','Cancel')}</button>`:`<div class='mds'><button data-net='rapide' class='cd k0'><i>⚡</i><b>${Z('Match rapide','Quick match')}</b><small>${Z('Contre un joueur au hasard','Against a random player')}</small></button><button data-net='cree' class='cd k5'><i>🤝</i><b>${Z('Inviter un ami','Invite a friend')}</b><small>${Z('Crée un code à lui donner','Creates a code to share')}</small></button></div><div class='rt'><input id='nc' type='text' maxlength='8' autocomplete='off' placeholder='ABC234' aria-label='${Z('Code du salon','Room code')}'><button data-net='code'>${T('nj')}</button></div>`}<p class='cde' role='status'><b id='ns'>${esc(net.msg)}</b></p>`;
}
