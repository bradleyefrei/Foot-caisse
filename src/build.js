const fs=require('fs'),P=__dirname+'/';const V=fs.readFileSync(P+'v434.html','utf8').replace(/\r/g,'').split('\n');
const L=(a,b)=>V.slice(a-1,b||a).join('\n');
const rep=(s,...rs)=>{for(const[a,b]of rs){const n=s.split(a).length-1;if(n!==1)throw Error(n+' x '+a.slice(0,80));s=s.replace(a,()=>b)}return s};
const src=f=>fs.readFileSync(P+f,'utf8');
let head=rep(L(45,156),
 ['<title>Foot-Caisse — v4.3.4-dev</title>','<title>Foot-Caisse</title>\n<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,'+encodeURIComponent(fs.readFileSync(P+'../logo.svg','utf8').replace(/\r?\n/g,''))+'">'],
 ['<button id="mb" type="button">☰ MENU</button>','<button id="fs" type="button">⛶</button><button id="mb" type="button">☰ MENU</button>'],
 [L(141,144)+'\n',''],
 ['.hudTeam strong{','#menu h2{display:none}#matchHud .hudTeam,#matchHud .hudClock{flex:1 1 0}#home{background:radial-gradient(ellipse at 50% 42%,#0a2038c9,#06101d99 60%,#030711cc)!important}#wrap:fullscreen{width:100vw;max-height:none;height:100vh;border:0;border-radius:0}#reactionBar{left:16px!important;bottom:14px!important;transform:none!important;opacity:.55}#reactionBar:hover{opacity:1}#reactionBar button{width:30px!important;height:29px!important;font-size:16px!important}#c{cursor:default}\n.hudTeam strong{']);
const base=rep(L(652,658),['S.vol*.4:0','S.vol*.22:0']);
const strings=rep(L(638,650),[',LV,AC,',',AC,'],[',pw=0,pwc=0;',';']);
const menuJs=rep(L(737,744),
 ["<button data-t='2' class='tb ${tab===2?'on':''}'><span class='em'>🌐</span> ${T('ol')}</button>","${ONL()?`<button data-t='2' class='tb ${tab===2?'on':''}'><span class='em'>🌐</span> ${T('ol')}</button>`:''}<button data-t='4' class='tb ${tab===4?'on':''}'><span class='em'>🏆</span> ${T('rw')}</button>"],
 ["tab===3?padui():tuto()","tab===3?padui():tab===4?rewardsUI():tuto()"],
 ["</div><label><input id='cm' type='checkbox' ${S.cam?'checked':''}> ${T('cam')}</label>`;","</div><h3>${T('loc')}</h3><div class='g'>${[1,2].map(n=>`<button data-loc='${n}' class='tm ${S.loc===n?'on':''}'><span class='em'>${'🎮'.repeat(n)}</span> ${T('loc'+n)}</button>`).join('')}</div><h3>${T('dur')}</h3><div class='g'>${[2,3,5].map(n=>`<button data-dur='${n}' class='tm ${S.dur===n?'on':''}'>${n} min</button>`).join('')}</div>`;"],
 ["$('menu').insertAdjacentHTML('beforeend',`","$('play').insertAdjacentHTML('beforebegin',`<br><label><input id='cm' type='checkbox' ${S.bc[0]?'checked':''}> ${T('cam')}</label><label><input id='rp' type='checkbox' ${S.rep?'checked':''}> ${T('rep')}</label><label><input id='hd' type='checkbox' ${S.hd?'checked':''}> ${T('hd')}</label><br><label>${T('cd')} <input id='cd' type='range' min='180' max='450' value='${S.cd}'></label><label>${T('fv')} <input id='fv' type='range' min='80' max='115' value='${S.fv}'></label><br>`);\n  $('menu').insertAdjacentHTML('beforeend',`"]);
const tuto=rep(L(732,736),
 ["<p>${T('sg')} · <b style='color:#19c3d6'>A / B</b> ${T('tj')} · <b style='color:#ff7a1a'>X / Y / R1</b> ${T('tb')}</p>","<p><b>R2</b> ${T('a_gas')} · <b>L2</b> ${T('a_brake')} · ${T('sg')} · <b style='color:#19c3d6'>A</b> ${T('tj')} · <b style='color:#ff7a1a'>B</b> ${T('tb')} · <b>X</b> ${T('a_drift')} · <b>Y</b> ${T('a_cam')}</p>"],
 ["<p>${T('t2')}</p>${ctl()}","<p>${T('t2')}</p>${ctl()}<p><small>${T('mouse')}</small></p>"],
 ["cx='275' cy='90' r='11' fill='#19c3d6'","cx='275' cy='90' r='11' fill='#ff7a1a'"],["cx='225' cy='90' r='11' fill='#ff7a1a'","cx='225' cy='90' r='11' fill='#9aacc4'"],["cx='250' cy='68' r='11' fill='#ff7a1a'","cx='250' cy='68' r='11' fill='#9aacc4'"],["rx='5' fill='#ff7a1a'","rx='5' fill='#7cff4a'"]);
const netJs=rep(L(816,834),
 [L(827),"    rm.on('inp',m=>{if(m.isMe||net.role!=='h')return;net.rin=inpIn(m.data)});"],
 ["if(cars&&cars[1]){cars[1].emo=d.emoji;cars[1].emT=120}","const o=cars[1-me()];if(o){o.emo=d.emoji;o.emT=120}"],
 ["net.target=null;","net.target=null;net.rin=NOIN;"],
 ["serveur.use('room')","(typeof serveur==='undefined'?null:serveur.use('room'))"]);
const react=rep(L(162,183),["xpTotal+=xp;","const l0=xpLv();xpTotal+=xp;rwUnlock(l0,xpLv());"],["if(cars&&cars[0]){cars[0].emo=emoji;cars[0].emT=120}","const q=cars[me()];if(q){q.emo=emoji;q.emT=120}"],
 ["if(quick[e.code]&&!e.repeat){","if(quick[e.code]&&started&&!homeOpen&&!menuOpen&&!e.repeat){"]);
// le jeu en ligne passe par un serveur : on le masque là où il ne peut pas marcher
const ONL="const ONL=()=>!(typeof serveur==='undefined'&&/(^|\\.)github\\.io$|^localhost$|^127\\.|^$/.test(location.hostname));";
const pad=rep(L(921,943),
 ["<p><button data-r='_reset'>${T('rst')}</button></p>","<p><button id='mnc'>🎮 ${T('mnc')}</button> <button data-r='_reset'>${T('rst')}</button></p>"],
 ["<label><input id='ballAssist' type='checkbox' ${S.ballAssist?'checked':''}> <b>Assistance de conduite vers le ballon (expérimental)</b></label><p><small>Le ballon réel sert de cible. Le stick horizontal ajuste l'angle d'approche ; le stick vertical contrôle l'accélération et le recul. Le ballon garde sa physique normale.</small></p>","<label><input id='ballAssist' type='checkbox' ${S.asst?'checked':''}> <b>${T('asst')}</b></label><p><small>${T('asstd')}</small></p>"],
 ["+R(T('a_jump'),bn('jump')","+R(T('a_gas'),bn('gas'),'','')+R(T('a_brake'),bn('brake'),'','')\n  +R(T('a_jump'),bn('jump')"],
 ["+R(T('a_cam'),bn('cam'),'C','C')","+R(T('a_cam'),bn('cam'),'C','L')"],
 ["bn('pause'),K('P / Échap','P / Esc'),K('P / Échap','P / Esc')","bn('pause'),K('P / Échap','P / Esc'),'—'"],["'H','H'","'H','—'"],["'G','G'","'G','—'"],["'R','R'","'R','—'"]);
const css=rep(L(944,1001),["#pz button,#pb,#mb{transition","#menu #play,#menu #play2{background:linear-gradient(100deg,#ffb34a,#ff781e)!important}#pz button,#pb,#mb{transition"]);
const hand=rep(L(1002,1034),
 ["S.map=Object.assign({},DM);S.stick='left'","S.map=S.map2=Object.assign({},DM);S.stick='left'"],
 ["if(t.dataset.l!==undefined){S.lv=+t.dataset.l;LV=LVS[S.lv]}","if(t.dataset.l!==undefined){S.lv=+t.dataset.l;LV=LVS[S.lv]}"],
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
 "const cv=document.getElementById('c'),g=cv.getContext('2d');",src('engine.js'),src('manette.js'),
 L(633,635),`const LVS=[{ai:.3,g:650},{ai:.65,g:650},{ai:.65,g:270},{ai:1,g:650}];`,strings,rep(L(686,694),['S.sk[i],0,3,0)','S.sk[i],0,5,0)'],['S.cl[i],0,6,i)','S.cl[i],0,10,i)']),base,rep(L(695,697),[",deco,pts,FM,fwT=0;const camT={x:0,z:0};",';']),src('ui1.js'),L(698,703),
 src('game.js').replace("(S.cam?95:115)","110"),
 'let xpTotal=0;'.slice(0,0)+react,rep(L(190),['PAL.map((_,i)=>i)','PAL.slice(0,7).map((_,i)=>i)'],['i!==S.cl[0] && i!==6','i!==S.cl[0]&&i!==6&&!(PROCHES[S.cl[0]]||[]).includes(i)']),L(445,450),
 keys,ONL,src('rewards.js'),rep(L(677,685),["${[0,1,2,3].map(i=>`<option","${[0,1,2,3,4,5].filter(i=>own('s',i)).map(i=>`<option"],["${PAL.map((c,i)=>`<i data-c='${p},${i}' class='${S.cl[p]===i?'on':''}' style='background:${c}' title='${c}'></i>`)","${PAL.map((c,i)=>!own('c',i)?'':`<i data-c='${p},${i}' class='${S.cl[p]===i?'on':''}' style='background:${c}' title='${c}'></i>`)"]),tuto,menuJs,
 rep(L(747,758),["<button data-h='o'><span class='em'>🌐</span> ${T('ol')}</button>","<button data-h='r'><span class='em'>🏆</span> ${T('rw')}</button>${ONL()?`<button data-h='o'><span class='em'>🌐</span> ${T('ol')}</button>`:''}"],["b.dataset.h==='o'?2:0","b.dataset.h==='o'?2:b.dataset.h==='r'?4:0"]),L(759,762),L(764,777),netJs,L(891,892),DMs,rep(L(896,901),['Array.isArray(saved)&&saved.length?','Array.isArray(saved)&&(saved.length||!["gas","brake","jump","pause"].includes(a))?']),L(902,909),src('ui2.js'),pad,src('ui0.js'),css,hand,
 `let pe2=false;setInterval(()=>{if(nLoc()<2)return;const p=pads()[1],d=!!(p&&S.map.cam.some(n=>p.buttons[n]&&p.buttons[n].pressed));if(d&&!pe2){S.bc[1]^=1;sv()}pe2=d},30);
const th0=toHome;toHome=function(){th0();attract()};attract();$('menu').style.display='none';
function loop(ts){
  requestAnimationFrame(loop);acc+=Math.min(60,ts-last);last=ts;view[0].rear=!!keys.KeyV;let n=0;
  while(acc>=1000/120&&n++<9){try{update()}catch(e){lastErr=e.message;console.error(e)}acc-=1000/120}
  try{draw()}catch(e){lastErr=e.message;console.error(e)}
  if(R3D){try{render3()}catch(e){lastErr=e.message;console.error('Rendu 3D, retour au mode 2D :',e);R3D=false;$('gl').style.display='none';$('renderBadge').textContent='2D MODE'}}
}
let mnP=false;
mn.addEventListener('click',e=>{const t=e.target.closest('[data-rw]');if(!t||t.disabled)return;const[k,n]=t.dataset.rw.split(','),i=+n;if(!own(k,i))return;ac();if(k==='s')S.sk[0]=i;else if(k==='c')S.cl[0]=i;else if(k==='t')S.tr=i;else S.ex=i;sv();if(k==='s'||k==='c')look();menu()});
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
refreshXP();
requestAnimationFrame(ts=>{last=ts;loop(ts)});`,L(1046,1050)].join('\n');
fs.writeFileSync(P+'../Foot-Caisse.html','<!doctype html>\n<!-- Foot-Caisse 5.0 : fusion de Foot-Caisse et de la v4.3.4-dev, avec moteur 3D façon Rocket League. -->\n'+head+'\n<script>\n'+js+'\n</script>\n</body>\n</html>\n');
fs.writeFileSync(P+'out.js',js);
