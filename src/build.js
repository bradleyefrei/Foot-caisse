const fs=require('fs'),P=__dirname+'/';const V=fs.readFileSync(P+'v434.html','utf8').replace(/\r/g,'').split('\n');
const L=(a,b)=>V.slice(a-1,b||a).join('\n');
const rep=(s,...rs)=>{for(const[a,b]of rs){const n=s.split(a).length-1;if(n!==1)throw Error(n+' x '+a.slice(0,80));s=s.replace(a,()=>b)}return s};
const src=f=>fs.readFileSync(P+f,'utf8');
// Aperçu des liens partagés et installation : retirés des versions pour portails.
const WEB=`<!--web-->
<meta name="description" content="Foot-Caisse : du football en voiture, en 3D, dans le navigateur.">
<meta property="og:type" content="website">
<meta property="og:title" content="Foot-Caisse">
<meta property="og:description" content="Du football en voiture, en 3D, gratuit et sans rien télécharger.">
<meta property="og:image" content="https://bradleyefrei.github.io/Foot-caisse/partage.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Une voiture orange face à un ballon géant dans un stade">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#050b17">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icones/icone-180.png">
<!--/web-->`;
let head=rep(L(45,156),
 [L(45,156).match(/<link[^>]*fonts\.googleapis\.com">\n<link[^>]*>/)[0],'<style>@font-face{font-family:Bungee;font-display:swap;src:url(data:font/woff2;base64,'+fs.readFileSync(P+'../vendor/bungee.woff2','base64')+') format("woff2")}</style>'],
 ['<title>Foot-Caisse — v4.3.4-dev</title>','<title>Foot-Caisse</title>\n<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,'+encodeURIComponent(fs.readFileSync(P+'../logo.svg','utf8').replace(/\r?\n/g,''))+'">\n'+WEB],
 ['<button id="mb" type="button">☰ MENU</button>','<button id="fs" type="button">⛶</button><button id="mb" type="button">☰ MENU</button>'],
 [L(141,144)+'\n',''],
 ['.hudTeam strong{','#menu h2{display:none}#matchHud .hudTeam,#matchHud .hudClock{flex:1 1 0}#home{background:radial-gradient(ellipse at 50% 42%,#0a2038c9,#06101d99 60%,#030711cc)!important}#wrap:fullscreen{width:100vw;max-height:none;height:100vh;border:0;border-radius:0}#reactionBar{left:16px!important;bottom:14px!important;transform:none!important;opacity:.55}#reactionBar:hover{opacity:1}#reactionBar button{width:30px!important;height:29px!important;font-size:16px!important}#c{cursor:default}\n.hudTeam strong{']);
const base=rep(L(652,658),['S.vol*.4:0','S.vol*.22:0'],['sg.gain.value=S.vol;','if(PUB.muet||PUB.pub){sg.gain.value=mg.gain.value=0;return}sg.gain.value=S.vol;']);
const strings=rep(L(638,650).replace("lang:'fr',","lang:/^fr/i.test(window.FCLANG||navigator.language||'fr')?'fr':'en',"),[',LV,AC,',',AC,'],[',pw=0,pwc=0;',';'],['S.mode===2||net.live&&net.role!==\'h\'','R.b===2'],['diff=score[0]-score[1]','M=me(),diff=score[M]-score[1-M]'],['q.goalsFor+=score[0];q.goalsAgainst+=score[1]','q.goalsFor+=score[M];q.goalsAgainst+=score[1-M]']);
const tuto=rep(L(732,736),
 ["k(['Entrée'])","k([Z('Entrée','Enter')])"],["k(['Espace'])","k([Z('Espace','Space')])"],["k(['Maj gauche'])","k([Z('Maj gauche','Left Shift')])"],["k(['Maj droite'])","k([Z('Maj droite','Right Shift')])"],
 ["<p>${T('sg')} · <b style='color:#19c3d6'>A / B</b> ${T('tj')} · <b style='color:#ff7a1a'>X / Y / R1</b> ${T('tb')}</p>","<p><b>R2</b> ${T('a_gas')} · <b>L2</b> ${T('a_brake')} · ${T('sg')} · <b style='color:#19c3d6'>A</b> ${T('tj')} · <b style='color:#ff7a1a'>B</b> ${T('tb')} · <b>X</b> ${T('a_drift')} · <b>Y</b> ${T('a_cam')}</p>"],
 ["<p>${T('t2')}</p>${ctl()}","<p>${T('t2')}</p>${ctl()}<p><small>${T('mouse')}</small></p>"],
 ["cx='275' cy='90' r='11' fill='#19c3d6'","cx='275' cy='90' r='11' fill='#ff7a1a'"],["cx='225' cy='90' r='11' fill='#ff7a1a'","cx='225' cy='90' r='11' fill='#9aacc4'"],["cx='250' cy='68' r='11' fill='#ff7a1a'","cx='250' cy='68' r='11' fill='#9aacc4'"],["rx='5' fill='#ff7a1a'","rx='5' fill='#7cff4a'"]);
const react=rep(L(162,183),["S.mode===2)return;","R.b===2)return;"],["([.5,1,1,1.5][S.lv]||1)","R.xp"],["xpTotal+=xp;","const l0=xpLv();xpTotal+=xp;rwUnlock(l0,xpLv());"],["if(cars&&cars[0]){cars[0].emo=emoji;cars[0].emT=120}","const q=cars[me()];if(q){q.emo=emoji;q.emT=120}"],
 ["if(quick[e.code]&&!e.repeat){","if(quick[e.code]&&started&&!homeOpen&&!menuOpen&&!e.repeat){"]);
const ONL='const SRV={enligne:false,salons:false},ONL=()=>SRV.salons;   // ce que notre serveur propose ici';
const pad=rep(L(921,943),
 ["<p><button data-r='_reset'>${T('rst')}</button></p>","<p><button id='mnc'>🎮 ${T('mnc')}</button> <button data-r='_reset'>${T('rst')}</button></p>"],
 ["<label><input id='ballAssist' type='checkbox' ${S.ballAssist?'checked':''}> <b>Assistance de conduite vers le ballon (expérimental)</b></label><p><small>Le ballon réel sert de cible. Le stick horizontal ajuste l'angle d'approche ; le stick vertical contrôle l'accélération et le recul. Le ballon garde sa physique normale.</small></p>","<label><input id='ballAssist' type='checkbox' ${S.asst?'checked':''}> <b>${T('asst')}</b></label><p><small>${T('asstd')}</small></p>"],
 ["+R(T('a_jump'),bn('jump')","+R(T('a_gas'),bn('gas'),'','')+R(T('a_brake'),bn('brake'),'','')\n  +R(T('a_jump'),bn('jump')"],
 ["+R(T('a_cam'),bn('cam'),'C','C')","+R(T('a_cam'),bn('cam'),'C','L')"],
 ["bn('pause'),K('P / Échap','P / Esc'),K('P / Échap','P / Esc')","bn('pause'),K('P / Échap','P / Esc'),'—'"],["'H','H'","'H','—'"],["'G','G'","'G','—'"],["'R','R'","'R','—'"]);
const hand=rep(L(1002,1031),
 ["S.map=Object.assign({},DM);S.stick='left'","S.map=S.map2=Object.assign({},DM);S.stick='left'"],
 ["if(t.dataset.l!==undefined){S.lv=+t.dataset.l;LV=LVS[S.lv]}","if(t.dataset.l!==undefined)S.lv=+t.dataset.l;"],["{menuOpen=false;started=true;mn.style.display='none';newGame();return}","{startFromHome();return}"],["$('mb').onclick=()=>{menuOpen=true;mn.style.display='block';menu()};",""],
 ["$('camToggle').onclick=()=>{S.cam=S.cam?0:1;sv();updateArenaHud()};","$('camToggle').onclick=()=>{S.bc[0]^=1;sv();$('camToggle').blur()};\n$('fs').onclick=()=>{toggleFull();$('fs').blur()};"],
 ["else if(t.id==='mu')","else if(t.id==='cd')S.cd=+t.value;else if(t.id==='fv')S.fv=+t.value;else if(t.id==='rp')S.rep=t.checked?1:0;else if(t.id==='hd')S.hd=t.checked?1:0;\n  else if(t.id==='mu')"],
 ["if(e.target.id==='cm'){S.cam=e.target.checked?1:0;sv()}","if(e.target.id==='cm'){S.bc[0]=e.target.checked?1:0;sv()}"],
 ["S.ballAssist=","S.asst="],["theme(S.th);look();","look();theme(S.th);"],
 ["mn.addEventListener('click',e=>{const t=e.target.closest('[data-n]');if(!t)return;S.team=+t.dataset.n;sv();menu()});","mn.addEventListener('click',e=>{const t=e.target.closest('[data-n],[data-loc],[data-dur]');if(!t)return;if(t.dataset.n)S.team=+t.dataset.n;else if(t.dataset.loc)S.loc=+t.dataset.loc;else S.dur=+t.dataset.dur;sv();menu()});"]);
const keys=`let p2key=0;const keys={},kd={};
addEventListener('keydown',e=>{if(e.target&&['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;keys[e.code]=1;if(!e.repeat)kd[e.code]=performance.now();ac();const play=started&&!homeOpen&&!menuOpen;
  if(play&&!e.repeat){if(e.code==='KeyC')doAct('cam');if(e.code==='KeyL'&&nLoc()===2){S.bc[1]^=1;sv()}if(KA[e.code])doAct(KA[e.code])}
  if(e.code==='Escape'&&menuOpen&&started){menuOpen=false;$('menu').style.display='none'}else if(!e.repeat&&(e.code==='Escape'||e.code==='KeyP'))togglePause();
  if(play&&/^(Arrow|Space|Slash|Quote)/.test(e.code))e.preventDefault();if(play&&e.code==='Enter'&&e.target&&e.target.tagName==='BUTTON'&&!paused)e.preventDefault()});
addEventListener('keyup',e=>{const c=e.code,w=35-(performance.now()-(kd[c]||0));if(w>0)setTimeout(()=>{keys[c]=0},w);else keys[c]=0});
${src('pad.js')}${rep(L(205),['return [...(navigator.getGamepads?navigator.getGamepads():[])].filter(Boolean)}','const l=Manette.pads().map(fixPad);padBlocked=Manette.bloquee;return l}'])}
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;mouse[0]=mouse[2]=false;if(started&&!net.live&&!paused&&(state==='play'||state==='intro'))togglePause(true)});
cv.addEventListener('pointerdown',e=>{if(started&&!homeOpen&&!menuOpen&&e.pointerType==='mouse')mouse[e.button]=true});
addEventListener('pointerup',e=>{mouse[e.button]=false});cv.addEventListener('contextmenu',e=>e.preventDefault());
${L(236,239)}`;
const DMs=`const DM={gas:[7],brake:[6],jump:[0],boost:[1],drift:[2,4],cam:[3],dodge:[5],power:[11],pause:[9],horn:[10],emote:[8],reset:[16],oUp:[12],oDn:[13],oLf:[14],oRt:[15]};
S.map=Object.assign({},DM,S.map2||{});S.map2=S.map;`;
const js=[
 "const PORTAIL='';   // rempli par src/portails.js : itch ou crazygames\nconst cv=document.getElementById('c'),g=cv.getContext('2d');",src('engine.js'),src('manette.js'),
 L(633,635),`const LVS=[{ai:.3,g:650},{ai:.65,g:650},{ai:.65,g:270},{ai:1,g:650}];`,strings,rep(L(686,694),['S.sk[i],0,3,0)','S.sk[i],0,10,0)'],['S.cl[i],0,6,i)','S.cl[i],0,21,i)'],['S.lv,0,3,0)','S.lv,0,7,0)'],['S.mode,0,2,0)','S.mode,0,9,0)']),base,rep(L(695,697),[",deco,pts,FM,fwT=0;const camT={x:0,z:0};",';']),src('ui1.js'),L(698,703),src('modes.js'),src('tactile.js'),
 src('game.js').replace("(S.cam?95:115)","110"),
 'let xpTotal=0;'.slice(0,0)+react,rep(L(190),['PAL.map((_,i)=>i)','PAL.slice(0,7).map((_,i)=>i)'],['i!==S.cl[0] && i!==6','i!==S.cl[0]&&i!==6&&!(PROCHES[S.cl[0]]||[]).includes(i)']),rep(L(445,450),['  if(S.nm&&S.nm[team])',"  if(net.live){if(team!==me())return Z('Adversaire','Opponent');if(S.nm[0])return S.nm[0]}else if(S.nm&&S.nm[team])"],['(team===1&&oppC>=0)?oppC:S.cl[team]','net.live?S.cl[0]:(team===1&&oppC>=0)?oppC:S.cl[team]']),
 keys,ONL,src('atelier.js'),src('rewards.js'),src('saison.js'),src('compte.js'),tuto,"let homeOpen=true,homeT=performance.now();const hm=document.createElement('div');hm.id='home';$('wrap').appendChild(hm);",L(759,762),rep(L(764,777),["S.mode!==2&&!statsSaved","R.b!==2&&!statsSaved"]),src('bienvenue.js'),src('clip.js'),src('appli.js'),src('menu.js'),src('premium.js'),src('reseau.js'),src('portail.js'),L(891,892),DMs,rep(L(896,901),['Array.isArray(saved)&&saved.length?','Array.isArray(saved)&&(saved.length||!["gas","brake","jump","pause"].includes(a))?']),L(902,909),src('ui2.js'),pad,src('ui0.js'),hand,src('menu-clics.js'),
 `let pe2=false;setInterval(()=>{if(nLoc()<2)return;const p=pads()[1],d=!!(p&&S.map.cam.some(n=>p.buttons[n]&&p.buttons[n].pressed));if(d&&!pe2){S.bc[1]^=1;sv()}pe2=d},30);
menuOpen=false;$('menu').style.display='none';attract();home();focusFirst();
function loop(ts){
  requestAnimationFrame(loop);acc+=Math.min(60,ts-last);last=ts;view[0].rear=!!keys.KeyV;let n=0;
  while(acc>=1000/120&&n++<9){try{update()}catch(e){lastErr=e.message;console.error(e)}acc-=1000/120}
  document.body.classList.toggle('lob',lob());skinTick();pubTick();
  try{draw()}catch(e){lastErr=e.message;console.error(e)}
  if(R3D){try{render3();clipTick()}catch(e){lastErr=e.message;console.error('Rendu 3D, retour au mode 2D :',e);R3D=false;$('gl').style.display='none';$('renderBadge').textContent='2D MODE'}}
}
let mnP=false;
const MNP=['gas','brake','jump','boost','drift','cam','power','pause'];
const MNA=[...MNP,'dodge','horn','emote','reset','oUp','oDn','oLf','oRt'];
// Commandes choisies par l'auteur sur sa manette USB générique : prêtes sur tous les appareils.
const MNR={gas:[5],brake:[4],jump:[7],boost:[6],drift:[2],cam:[3],power:[1],pause:[10],dodge:[0],horn:[11],emote:[],reset:[],oUp:[12],oDn:[13],oLf:[14],oRt:[15]};
Manette.init({jeu:'foot-caisse',reglages:[{modele:/0079.*0006/,choix:MNR}],actions:()=>MNA.map(a=>({id:a,fr:D.fr['a_'+a],en:D.en['a_'+a],def:S.map[a],requis:['gas','brake','jump','pause'].includes(a),plus:!MNP.includes(a)})),
  choix(m){for(const a of MNA)if(Array.isArray(m[a]))S.map[a]=m[a].slice();S.map2=S.map;sv()},
  lang:()=>S.lang,peutOuvrir:()=>!net.live,
  ouverture(){for(const k in keys)keys[k]=0;mnP=started&&!homeOpen&&!menuOpen&&!paused&&state!=='end';if(mnP)togglePause(true)},
  fermeture(){for(const k in keys)keys[k]=0;if(mnP)togglePause(false);mnP=false;if(menuOpen&&!homeOpen)menu()}});
mn.addEventListener('click',e=>{if(e.target.closest('#mnc')&&!Manette.ouvrir())$('bt').textContent=T('nopad')});
refreshXP();prInit();bienvenue();
requestAnimationFrame(ts=>{last=ts;loop(ts)});`,L(1046,1050)].join('\n');
{const i=head.lastIndexOf('</style>');head=head.slice(0,i)+src('menu.css')+head.slice(i)}
fs.writeFileSync(P+'../Foot-Caisse.html','<!doctype html>\n<!-- Foot-Caisse 6.0 : fusion de Foot-Caisse et de la v4.3.4-dev, avec moteur 3D. -->\n'+head+'\n<script>\n'+js+'\n</script>\n</body>\n</html>\n');
fs.writeFileSync(P+'out.js',js);
