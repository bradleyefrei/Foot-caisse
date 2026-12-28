// ===== Accueil, menus, boutique et garage =====
Object.assign(D.fr,{tg:'Modes',shop:'Boutique',gar:'Garage',set:'Réglages',hp:'Flèches ou stick pour choisir, Entrée ou bouton du bas pour valider'});
Object.assign(D.en,{tg:'Modes',shop:'Shop',gar:'Garage',set:'Settings',hp:'Arrows or stick to choose, Enter or bottom button to confirm'});
const nf=n=>String(n).replace(/\B(?=(\d{3})+$)/g,' '),coin=n=>`<span class='co'>${nf(n)}</span>`,esc=s=>String(s).replace(/[<>&'"]/g,''),stx=n=>`<span class='sx'>${[1,2,3].map(i=>`<b class='${i<=n?'y':''}'>★</b>`).join('')}</span>`;
let arm=null,cat='',world=-1,ply=0;
const dLv=()=>T('l'+S.lv),recap=()=>S.mode===3?Z('Niveau ','Level ')+(nextSt()+1)+' / 30':S.mode===4?(ECO.tn&&!ECO.tn.end?RN()[ECO.tn.w.length]:Z('Nouvelle coupe','New cup')):S.mode===7?Z('6 séries','6 sets'):S.mode===2?Z('Libre','Free play'):S.mode===9?Z(defi().n,defi().en):`${S.team} vs ${S.team} · ${dLv()}`;
const nextSt=()=>{for(let i=0;i<30;i++)if(open(i)&&!star(i))return i;return 29};
const progress=m=>m===3?`★ ${stars()} / 90`:m===4?`${ECO.cup} / 3 `+Z('coupes','cups'):m===6?(ECO.best?Z('Record : ','Best: ')+ECO.best:''):m===7?`★ ${ECO.dr.reduce((a,b)=>a+(b||0),0)} / 18`:m===9&&defiBest()?Z('Record : ','Best: ')+defiBest():'';

function home(){
  const lv=xpLv(),p=xpTotal%XP_PER_LEVEL/XP_PER_LEVEL,q=readStats(),pd=pads()[0],btn=(h,ic,t,s)=>`<button data-h='${h}'><i>${ic}</i><span><b>${t}</b>${s?`<small>${s}</small>`:''}</span></button>`;
  hm.innerHTML=`<div class='hl'><div class='lg'>FOOT<em>CAISSE</em></div>
   <button class='p' data-h='p'><i>▶</i><span><b>${T('play')}</b><small>${T('m'+S.mode)} · ${recap()}</small></span></button>
   ${btn('0','🎮',T('tg'),Z('10 façons de jouer','10 ways to play'))}${btn('5','🗺️',T('m3'),progress(3))}${btn('10','🏅',T('m9'),Z(defi().n,defi().en))}${ONL()?btn('2','🌐',T('on'),Z('Un ami ou un inconnu','A friend or a stranger')):''}${btn('8','🛒',T('shop'),coin(ECO.c))}${btn('4','🚗',T('gar'),Z('Voiture, couleur, effets','Car, colour, effects'))}${btn('12','🔧',Z('Atelier','Workshop'),Z('Carrosserie, forme, vitesse','Bodywork, shape, speed'))}${btn('9','⚙️',T('set'),Z('Commandes, son, tutoriel','Controls, sound, tutorial'))}</div>
  <div class='hr'><div class='pn pf'><div class='rg' style='--p:${p*360}deg'><b>${lv}</b></div><div><b>${esc(S.nm[0]||T('p1'))}</b><small>${xpTotal%XP_PER_LEVEL} / ${XP_PER_LEVEL} XP</small>${coin(ECO.c)}</div></div>
   <div class='pn qd'><h4>🎁 ${Z('Récompense du jour','Daily reward')}</h4><div class='qj'>${QUO.map((g,i)=>{const a=(quoOk()?quoN():quoN()-1)%7,f=i<a||i===a&&!quoOk();return `<span class='${f?'ok':i===a?'nx':''}'>${f?'✓':g}</span>`}).join('')}</div>${quoOk()?`<button data-q='1'><b>${Z('Prendre','Claim')} +${QUO[quoN()%7]}</b></button>`:`<small>${Z('Demain : ','Tomorrow: ')}+${QUO[quoN()%7]}. ${Z('Un jour manqué ne fait rien perdre.','Missing a day loses nothing.')}</small>`}</div>
   <div class='pn'><h4>${Z('Missions du jour','Daily missions')}</h4>${today().map(q=>`<div class='mi ${q.v>=q.m[1]?'ok':''}'><i>${q.m[5]}</i><span>${Z(q.m[3],q.m[4])}<u><s style='width:${q.v/q.m[1]*100}%'></s></u></span>${q.v>=q.m[1]?'<b>✓</b>':coin(q.m[2])}</div>`).join('')}</div>
   <div class='pn sm'><span><b>${q.wins}</b>${Z('victoires','wins')}</span><span><b>${q.goalsFor}</b>${Z('buts','goals')}</span><span><b>${stars()}</b>${Z('étoiles','stars')}</span></div>
   <small class='pdn'>${pd?'🎮 '+Z('Manette prête','Controller ready'):Z('Branche une manette et appuie sur un bouton','Plug in a controller and press a button')}</small>${insPeut()?`<button data-i='1'><i>📲</i><span><b>${Z('Installer le jeu','Install the game')}</b></span></button>`:''}</div>`;
}
hm.onclick=e=>{const b=e.target.closest('button');if(!b)return;ac();if(b.dataset.q){const g=quoPrend();home();focusFirst();if(g){tone(780,.2,'triangle',.2,sg,1560);showReactionToast('🎁 +'+g+Z(' pièces',' coins'))}return}if(b.dataset.i)insGo();else if(b.dataset.h==='p')startFromHome();else openMenu(+b.dataset.h)};
function openMenu(t){if(t!==8&&cat==='p')cat='';homeOpen=false;hm.style.display='none';menuOpen=true;tab=t;arm=null;const m=$('menu');m.style.display='block';m.scrollTop=0;menu();if(started)return;focusFirst()}
function closeMenu(){menuOpen=false;$('menu').style.display='none';if(!started)toHome()}
function launch(){
  if(S.mode===4&&(!ECO.tn||ECO.tn.end)){openMenu(6);return}
  netStop();tcFull();pubAvant(()=>{homeOpen=false;menuOpen=false;started=true;paused=false;pz.style.display='none';hm.style.display='none';$('menu').style.display='none';if(document.activeElement)document.activeElement.blur();newGame()});
}
function startFromHome(){if(S.mode===3)CUR.st=nextSt();if(S.mode===7){const i=DRL.findIndex((_,i)=>(ECO.dr[i]||0)<3);CUR.dr=i<0?0:i}launch()}

// ----- pages -----
const chips=(a,on,l)=>`<div class='ch'>${l.map(([v,t])=>`<button data-${a}='${v}' class='${on===v?'on':''}'>${t}</button>`).join('')}</div>`,sec=(t,h)=>`<section><h3>${t}</h3>${h}</section>`;
function pModes(){
  const free=[0,1,2,5,6,8].includes(S.mode);
  return `<div class='mds'>${[0,3,4,9,5,1,6,7,8,2].map(i=>`<button data-m='${i}' class='cd k${i} ${S.mode===i?'on':''}'><i>${MIC[i]}</i><b>${T('m'+i)}</b><small>${T('m'+i+'d')}</small>${progress(i)?`<em>${progress(i)}</em>`:''}</button>`).join('')}</div>`
  +(!free?'':`<div class='two'>${S.mode===2?'':sec(Z('Difficulté','Difficulty'),chips('l',S.lv,LVO.map(i=>[i,T('l'+i)]))+`<p>${T('l'+S.lv+'d')} <b>× ${XPF[S.lv]}</b> ${Z('gains','rewards')}</p>`)}
   ${S.mode===2?'':sec(T('tm'),chips('n',S.team,[1,2,3].map(n=>[n,n+' vs '+n])))}${S.mode===1||S.mode===2||S.mode===6?'':sec(T('dur'),chips('dur',S.dur,[2,3,5].map(n=>[n,n+' min'])))}
   ${sec(T('ar'),chips('a',S.th,TH.map((t,i)=>[i,T(t.n)])))}${S.mode===6?'':sec(T('loc'),chips('loc',S.loc,[1,2].map(n=>[n,T('loc'+n)])))}
   ${S.mode===8?MUT.map((m,i)=>sec(Z(...m[1]),chips('mu'+i,S.mu[i],m[2].map((o,j)=>[j,Z(o[0],o[1])])))).join(''):''}</div>`)
  +`<div class='go'><button id='play'>▶ ${T('play')} <small>${T('m'+S.mode)} · ${recap()}</small></button></div>`;
}
function pCareer(){
  const w=world<0?nextSt()/6|0:world;
  return `<div class='wl'>${WN.map((n,i)=>{const s=CAR.slice(i*6,i*6+6).reduce((a,_,k)=>a+star(i*6+k),0);return `<button data-wd='${i}' class='w${i} ${w===i?'on':''}'>${open(i*6)?'':'🔒 '}<b>${Z(...n)}</b><small>★ ${s} / 18</small></button>`}).join('')}</div>
  <div class='sts'>${CAR.slice(w*6,w*6+6).map((c,k)=>{const i=w*6+k,ok=open(i),x=muTxt(c[6]);return `<button data-w='${i}' ${ok?'':'disabled'} class='st w${w} ${k===5?'boss':''} ${ok&&!star(i)?'nx':''}'><u>${i+1}</u><span><b>${Z(c[0],c[1])}</b><small>${c[2]==='p'?Z('Premier à 3','First to 3'):c[5]+' min'} · ${c[3]} vs ${c[3]}${x?' · '+x:''}</small><small>★★★ ${OBJ(c[7])}</small></span>${ok?stx(star(i)):"<span class='sx'>🔒</span>"}</button>`}).join('')}</div>
  <p>★ ${Z('gagne','win')} &nbsp; ★★ ${Z('gagne avec 2 buts d’écart','win by 2 goals')} &nbsp; ★★★ ${Z('réussis aussi l’objectif. Chaque nouvelle étoile rapporte 60 pièces.','also complete the objective. Each new star earns 60 coins.')}</p>`;
}
function pCup(){
  const t=ECO.tn,nm=i=>Z(...TEAMS[i]);let h='';
  if(t){const cols=[t.br,...t.w];h=`<div class='brk'>${[8,4,2,1].map((n,c)=>`<div>${Array.from({length:n},(_,i)=>{const a=cols[c]&&cols[c][i],out=a!=null&&cols[c+1]&&!cols[c+1].includes(a)||a===0&&t.end===-1&&c===t.w.length;return `<span class='${a===0?'me':''} ${out?'out':''}'>${a==null?'·':nm(a)}</span>`}).join('')}</div>`).join('')}</div>`}
  const run=t&&!t.end;
  return `<h2 class='tt'>${t?CUP[t.cup][2]+' '+Z('Coupe : ','Cup: ')+Z(CUP[t.cup][0],CUP[t.cup][1]):Z('Choisis ta coupe','Choose your cup')}</h2>${h}
  ${t&&t.end?`<p class='big'>${t.end===1?'🏆 '+Z('Tu as gagné la coupe !','You won the cup!'):Z('Éliminé. Retente ta chance !','Knocked out. Try again!')}</p>`:''}
  ${run?`<div class='go'><button data-tn='go'>▶ ${RN()[t.w.length]} <small>${Z('contre ','vs ')+nm(tnOpp())}</small></button></div>`:''}
  ${sec(Z('Coupes','Cups'),`<div class='mds'>${CUP.map((c,i)=>`<button class='cd' data-tn='${i}' ${i>ECO.cup?'disabled':''}><i>${c[2]}</i><b>${Z(c[0],c[1])}</b><small>${i>ECO.cup?'🔒 '+Z('Gagne la coupe précédente','Win the previous cup'):arm==='tn'+i?Z('Appuie encore : le tournoi en cours sera perdu','Press again: the current tournament will be lost'):Z('3 matchs à élimination','3 knockout matches')}</small>${coin(c[4])}</button>`).join('')}</div>`)}`;
}
const pDrill=()=>`<h2 class='tt'>${T('m7')}</h2><div class='mds'>${DRL.map((d,i)=>`<button class='cd' data-dr='${i}'><i>${d.e}</i><b>${Z(...d.n)}</b><small>${d.sv?Z('Protège ton but 5 fois','Protect your goal 5 times'):Z('5 essais pour marquer','5 tries to score')}</small>${stx(ECO.dr[i]||0)}</button>`).join('')}</div><p>${Z('3 réussites = ★, 4 = ★★, 5 = ★★★. Chaque nouvelle étoile rapporte 45 pièces.','3 successes = ★, 4 = ★★, 5 = ★★★. Each new star earns 45 coins.')}</p>`;
const swatch=(k,i)=>ATK[k]||k==='z'||k==='v'?atSw(k,i):k==='c'?`<i style='background:${PAL[i]}'></i>`:k==='t'?`<i class='tr' style='background:${i===2?'linear-gradient(90deg,#f44,#fd4,#4f6,#4cf,#c5f)':i===7?'linear-gradient(90deg,#ff7a1e,#7fe3ff)':TRP[i]?`linear-gradient(90deg,${TRP[i].join()})`:`linear-gradient(90deg,transparent,${TRL[i]})`}'></i>`:k==='s'?carSvg(i):k==='b'?`<i class='bl' style='background:radial-gradient(circle at 35% 30%,#fff,${['#c4d2e0','#ff9a4d','#2fd8f0','#ffc93a','#c34dff','#d63a08','#3f5cff','#a8ecff','#cfe6f5','#f58ab8','#ff4f62','#ff8a1e'][i]} 60%,#0006)'></i>`:`<i class='mo'>${k==='e'?['💥','🎊','🎆','⭕','🌪️','💗','👑'][i]:['📯','🎺','🚚','👾','👑'][i]}</i>`;
function carSvg(i){const B=BODY[i],p=a=>a.map((q,j)=>(j?'L':'M')+q[0]+' '+(58-q[1])).join('')+'Z',c=PAL[S.cl[0]];return `<svg viewBox='-74 0 148 82'><path d='${p(B.c)}' fill='#7fd0ff'/><path d='${p(B.b)}' fill='${c}' stroke='#0006' stroke-width='2'/>${[-36,34].map((x,j)=>`<circle cx='${x}' cy='${72-B.w[j]*.7}' r='${B.w[j]*.85}' fill='#0b1018'/><circle cx='${x}' cy='${72-B.w[j]*.7}' r='${B.w[j]*.42}' fill='#cfd8e2'/>`).join('')}</svg>`}
const allOf=k=>({s:[0,1,2,3],c:[0,1,2,3,4,5,6],t:[0],e:[0],b:[0],h:[0]})[k].concat(RWD.filter(r=>r[1]===k).map(r=>r[2]),SHOP.filter(q=>q.k===k).map(q=>q.i),SAIS.flatMap(s=>s.i).filter(q=>q.k===k&&(own(q.k,q.i)||saison().i.includes(q))).map(q=>q.i),Object.keys(PACK).filter(p=>PRM.packs.includes(p)||CATL&&CATL.packs[p]).flatMap(p=>PACK[p].i.filter(x=>x[0]===k).map(x=>x[1])));
const itName=(k,i)=>{const z=inPack(k,i);if(z)return Z(z.x[2],z.x[3]);const y=inSais(k,i);if(y)return Z(...y.n);const q=inShop(k,i),r=RWD.find(r=>r[1]===k&&r[2]===i);return q?Z(...q.n):r?rwName(r):k==='s'?T('s'+i):k==='c'?PAL_NAMES[S.lang][i]:T('rwc')};
const cats=p=>`<div class='ch cat'>${['','s','c','t','e','b','h'].concat(p&&!PORTAIL?['p']:[]).map(k=>k==='p'?`<button data-cat='p' class='${cat==='p'?'on':''}'>💎 Premium</button>`:`<button data-cat='${k}' class='${cat===k?'on':''}'>${k?RWK[k][2]+' '+RWK[k][S.lang==='en'?1:0]:Z('Tout','All')}</button>`).join('')}</div>`;
const pShop=()=>`<div class='hd'><h2 class='tt'>${T('shop')}</h2>${coin(ECO.c)}</div>${cats(true)}${cat==='p'?'':`<div class='its'>${SHOP.filter(q=>!cat||q.k===cat).sort((a,b)=>own(a.k,a.i)-own(b.k,b.i)).map(q=>{const id=q.k+q.i,o=own(q.k,q.i),on=o&&rwOn(q.k,q.i);return `<button data-buy='${id}' class='it ${on?'on':''} ${!o&&ECO.c<q.p?'no':''}'>${swatch(q.k,q.i)}<small>${RWK[q.k][S.lang==='en'?1:0]}</small><b>${Z(...q.n)}</b>${o?`<em>${on?'✓ '+Z('Équipé','Equipped'):Z('Équiper','Equip')}</em>`:arm===id?`<em class='ar'>${Z('Confirmer ?','Confirm?')}</em>`:coin(q.p)}</button>`}).join('')}</div>
  <p>${Z('Gagne des pièces en marquant, en gagnant des matchs, avec les étoiles, les coupes et les missions du jour. Les objets changent seulement l’apparence et le son : ils ne donnent aucun avantage en match.','Earn coins by scoring, winning, and with stars, cups and daily missions. Items only change looks and sounds: they give no advantage in a match.')}</p>`}
  ${(!cat||cat==='p')&&!PORTAIL?prPage():''}`;
function pGarage(){
  const nx=RWD.find(r=>r[0]>xpLv());
  return `<div class='hd'><h2 class='tt'>${T('gar')}</h2><span class='nl'>${T('rwl',xpLv())}</span></div>${nx?`<p>${T('rwn')} : <b>${rwName(nx)}</b> (${T('rwl',nx[0])})</p>`:''}${S.loc===2?chips('ply',ply,[[0,T('p1')],[1,T('p2').split(' /')[0]]]):''}${cats()}${['s','c','t','e','b','h'].filter(k=>(!cat||k===cat)&&(!ply||k==='s'||k==='c')).map(k=>sec(RWK[k][S.lang==='en'?1:0],`<div class='its'>${allOf(k).map(i=>{const o=own(k,i),q=inShop(k,i),r=RWD.find(r=>r[1]===k&&r[2]===i),on=ply?(k==='s'?S.sk[1]:S.cl[1])===i:rwOn(k,i);return `<button data-rw='${k},${i}' class='it ${o&&on?'on':''} ${o?'':'no'}'>${swatch(k,i)}<b>${itName(k,i)}</b>${o?`<em>${on?'✓':Z('Équiper','Equip')}</em>`:q?coin(q.p):r?`<em>🔒 ${T('rwl',r[0])}</em>`:inSais(k,i)?`<em>🏅 ${Z('Saison','Season')}</em>`:`<em>💎 Premium</em>`}</button>`}).join('')}</div>`)).join('')}`;
}
function pSet(){
  const sub=`<div class='ch cat'>${[[9,Z('Général','General')],[3,Z('Manette et clavier','Controller and keyboard')],[1,T('tt')]].concat(SRV.enligne?[[11,Z('Sauvegarde','Save')]]:[],ONL()?[[2,T('ol')]]:[]).map(([v,t])=>`<button data-t='${v}' class='${tab===v?'on':''}'>${t}</button>`).join('')}</div>`;
  if(tab!==9)return sub+`<div class='old'>${tab===3?padui():tab===2?onl():tab===11?pCompte():tuto()}</div>`;
  const ck=(id,v,t)=>`<label class='ln'><span>${t}</span><input id='${id}' type='checkbox' ${v?'checked':''}></label>`,rg=(id,a,b,v,t)=>`<label class='ln'><span>${t}</span><input id='${id}' type='range' min='${a}' max='${b}' value='${v}'></label>`,sl=(id,l,v,t)=>`<label class='ln'><span>${t}</span><select id='${id}'>${l.map(([a,b])=>`<option value='${a}' ${v===a?'selected':''}>${b}</option>`).join('')}</select></label>`;
  return sub+`<div class='two'>${sec(Z('Joueurs','Players'),`<label class='ln'><span>${T('p1')}</span><input type='text' id='n0' maxlength='12' value='${esc(S.nm[0]||'')}'></label><label class='ln'><span>${T('p2')}</span><input type='text' id='n1' maxlength='12' value='${esc(S.nm[1]||'')}'></label>`+sl('lg',[['fr','Français'],['en','English']],S.lang,T('lang'))+sl('kb',[[0,T('kb0')],[1,T('kb1')]],S.kb,T('kb')))}
   ${sec(Z('Son','Sound'),rg('sv',0,100,Math.round(S.vol*100),T('vol'))+ck('mu',S.mus,T('mus'))+ck('vb',S.vib,T('vib')))}
   ${sec('Caméra',rg('cd',180,450,S.cd,T('cd'))+rg('fv',80,115,S.fv,T('fv'))+ck('cm',S.bc[0],T('cam'))+ck('rp',S.rep,T('rep'))+ck('hd',S.hd,T('hd'))).replace('Caméra',Z('Caméra et image','Camera and picture'))}
   ${sec(Z('Statistiques','Statistics'),`<p>${esc($('statsText')?$('statsText').textContent:'')}</p><button data-do='rs'>${arm==='rs'?Z('Appuie encore pour confirmer','Press again to confirm'):Z('Remettre les matchs à zéro','Reset match record')}</button>`)}${insBloc()}</div>`;
}
const MT=()=>[[0,'🎮',T('tg')],[5,'🗺️',T('m3')],[10,'🏅',Z('Saison','Season')],[8,'🛒',T('shop')],[4,'🚗',T('gar')],[12,'🔧',Z('Atelier','Workshop')],[9,'⚙️',T('set')]],grp=t=>[6,7].includes(t)?0:[1,2,3,11].includes(t)?9:t;
function menu(){
  const m=$('menu'),a=document.activeElement,k=a&&m.contains(a)?JSON.stringify(a.dataset)+a.id:null,y=m.scrollTop;
  m.className='side'+([4,8,12].includes(tab)?'':' full');
  m.innerHTML=`<nav><button data-do='x' aria-label='${T('back')}'>←</button>${MT().map(([v,i,t])=>`<button data-t='${v}' class='tb ${grp(tab)===v?'on':''}'><i>${i}</i> ${t}</button>`).join('')}<span class='sp'></span>${coin(ECO.c)}</nav><div class='pg'>${tab===5?pCareer():tab===6?pCup():tab===7?pDrill():tab===10?pSaison():tab===8?pShop():tab===4?pGarage():tab===12?pAtelier():tab===0?pModes():pSet()}</div>`;
  m.scrollTop=y;m.querySelectorAll('nav .on,.cat .on,.vc .on').forEach(b=>{const p=b.parentNode,r=b.getBoundingClientRect(),q=p.getBoundingClientRect();if(p.scrollWidth>p.clientWidth)p.scrollLeft+=r.left+r.width/2-q.left-q.width/2});   // le choix actif reste visible sur petit écran
  if(k){const b=[...m.querySelectorAll('button,select,input')].find(x=>JSON.stringify(x.dataset)+x.id===k);if(b)b.focus({preventScroll:true})}
}
function lang(){
  $('mb').textContent='☰ '+T('menu');home();tcLang();pzr();$('info').innerHTML=`<span id='st'></span><span id='statsText'></span>`;refreshStats();refreshXP();if(menuOpen&&!homeOpen)menu();
}

// ----- fin de partie -----
const eb=document.createElement('div');eb.id='endb';let ebT=0;$('wrap').appendChild(eb);
function endUI(on){
  if(!on){eb.style.display='none';eb.innerHTML='';return}if(eb.innerHTML)return;const r=RES||{L:[],m:R.m,st:0,sum:0},B=[];
  if(r.m===3){if(r.next!=null)B.push(['nx',Z('Niveau suivant','Next level')]);B.push(['re',r.win?Z('Rejouer','Play again'):Z('Réessayer','Try again')],['5',T('m3')])}
  else if(r.m===4)B.push(...(r.next===0?[['re',Z('Match suivant','Next match')]]:[]),['6',Z('Voir le tableau','See the bracket')]);
  else if(r.m===7)B.push(['re',Z('Rejouer','Play again')],['7',T('m7')]);else if(r.m===9)B.push(['re',Z('Rejouer','Play again')],['10',Z('Classement','Leaderboard')]);else B.push(['re',Z('Rejouer','Play again')],['0',T('tg')]);
  if(clipOk()&&(clipChauffe(),1))B.push(['v','🎬 '+Z('Vidéo de mon but','Video of my goal')]);
  B.push(['h',Z('Accueil','Home')]);
  eb.innerHTML=`${r.m===3||r.m===7?`<div class='bs'>${stx(r.st)}</div>`:''}<div class='gl'>${r.L.map(l=>`<span>${l[0]} ${coin('+'+l[1])}</span>`).join('')}</div><div class='bt'>${B.map((b,i)=>`<button data-e='${b[0]}' class='${i?'':'p'}'>${b[1]}</button>`).join('')}</div>`;
  ebT=performance.now();eb.style.display='flex';const b=eb.querySelector('button');if(b)b.focus();if(r.sum)tone(1040,.2,'sine',.12,sg,1560);
}
eb.onclick=e=>{const b=e.target.closest('button');if(!b||performance.now()-ebT<800)return;   // un saut de trop ne relance pas la partie
  ac();const v=b.dataset.e;if(v==='v')clipGo();else if(v==='nx'){CUR.st=RES.next;launch()}else if(v==='re')launch();else if(v==='h')toHome();else{toHome();openMenu(+v)}};

// ----- garage 3D derrière les menus -----
const LC={x:0};
function lobbyCam(t,dt,W,H,asp){
  const sd=!homeOpen&&[4,8,12].includes(tab)&&W>760,a=.75+Math.sin(t*.13)*.55,d=homeOpen?390:350;LC.x+=((sd?.3:0)-LC.x)*Math.min(1,dt*6);
  cam.up.set(0,1,0);cam.position.set(Math.cos(a)*d,95+Math.sin(t*.2)*12,Math.sin(a)*d);cam.lookAt(0,homeOpen?38:30,homeOpen?-10:-50);cam.setViewOffset(W,H,LC.x*W,0,W,H);lens(66,asp);
  const pd=hm.querySelector('.pdn');if(homeOpen&&pd){const x=pads()[0]?'🎮 '+Z('Manette prête','Controller ready'):Z('Branche une manette et appuie sur un bouton','Plug in a controller and press a button');if(pd.textContent!==x)pd.textContent=x}
  if(cars[0])cars[0].on=sd&&(t%3<1.6);
}
let bk=-1;function skinTick(){
  if(!R3D)return;const m=ballM.material,i=S.bl,q=BSK[i];if(!q){if(bk>0){m.color.set([0xffffff,0xffb06a,0xff9aa2,0xffe08a,0xffa0b4][S.th]);m.emissive.set(0x1a2a3a);m.metalness=.05;m.roughness=.35}bk=0;return}
  if(i===4){const h=performance.now()/2600%1;m.color.setHSL(h,.75,.68);m.emissive.setHSL((h+.5)%1,.9,.24)}else{m.color.set(q[0]);m.emissive.set(q[1])}m.metalness=q[2];m.roughness=q[3];bk=i;
}
function showCar(sk,cl,kt){if(!R3D||!carM[0]||!lob())return;const m=carM[0];scene.remove(m);m.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});carM[0]=buildCar(PAL[cl],sk,kt||S.kt[ply]);scene.add(carM[0])}
let pvK='';function preview(b){   // l'objet visé s'essaie tout de suite sur la voiture
  const v=b&&(b.dataset.buy?[b.dataset.buy[0],+b.dataset.buy.slice(1)]:b.dataset.rw||b.dataset.pv||b.dataset.at?(b.dataset.rw||b.dataset.pv||b.dataset.at).split(',').map((x,i)=>i?+x:x):null),sk=v&&v[0]==='s'?v[1]:S.sk[ply],cl=v&&v[0]==='c'?v[1]:S.cl[ply],kt=Object.assign({},S.kt[ply]);if(v&&ATK[v[0]])kt[v[0]]=v[1];if(v&&v[0]==='z'&&!own('z',1))Object.assign(kt,{l:7,w:6,h:-7,r:8});const k=sk+','+cl+','+S.sk+S.cl+JSON.stringify(kt);if(k!==pvK){pvK=k;showCar(sk,cl,kt)}
}
$('menu').addEventListener('mouseover',e=>{if([4,8,12].includes(tab))preview(e.target.closest('button'))});$('menu').addEventListener('focusin',e=>{if([4,8,12].includes(tab))preview(e.target.closest('button'))});

function equip(k,i){
  if(k==='z'||k==='v')return;if(ATK[k]){S.kt[ply][k]=i;sv();look();pvK='';tenueEnv();return}
  if(k==='s')S.sk[ply]=i;else if(k==='c')S.cl[ply]=i;else if(k==='t')S.tr=i;else if(k==='e')S.ex=i;else if(k==='b')S.bl=i;else S.hn=i;sv();
  if(k==='s'||k==='c'){look();pvK='';tenueEnv()}if(k==='h')HORN[i].forEach((f,j)=>setTimeout(()=>tone(f,.28,'square',.18,sg),j*150));if(k==='e'&&lob()&&R3D){burst3(0,[-250,120,-150]);shake=0}
}

// ----- navigation manette et flèches -----
const root=()=>Manette.ouvert?null:bvOn()?bv:clVu()?cl:pz.style.display==='flex'?pz:homeOpen?hm:menuOpen?$('menu'):eb.style.display==='flex'?eb:null;
const vis=r=>[...r.querySelectorAll('button,select,input')].filter(b=>!b.disabled&&b.offsetParent);
function focusFirst(){const r=root();if(!r)return;const l=vis(r),b=l.find(x=>x.classList.contains('nx'))||l.find(x=>x.classList.contains('p'))||l.find(x=>x.classList.contains('on')&&!x.classList.contains('tb'))||l.find(x=>!x.closest('nav'))||l[0];if(b)b.focus({preventScroll:r===hm})}
function move(dx,dy){
  const r=root();if(!r)return;const c=document.activeElement;if(!c||!r.contains(c)||c===r){focusFirst();return}
  if(dx&&c.type==='range'){c.value=+c.value+dx*(c.max-c.min)/20;c.dispatchEvent(new Event('input',{bubbles:true}));return}
  if(dx&&c.tagName==='SELECT'){const n=clamp(c.selectedIndex+dx,0,c.options.length-1);if(n!==c.selectedIndex){c.selectedIndex=n;c.dispatchEvent(new Event('change',{bubbles:true}))}return}
  const a=c.getBoundingClientRect(),X=a.left+a.width/2,Y=a.top+a.height/2;let b=null,best=1e9;
  for(const e of vis(r)){if(e===c)continue;const q=e.getBoundingClientRect(),al=dx?(dx>0?q.left-a.right:a.left-q.right):(dy>0?q.top-a.bottom:a.top-q.bottom);if(al<-6)continue;
    const ov=dx?Math.max(0,q.top-Y,Y-q.bottom):Math.max(0,q.left-X,X-q.right),ce=dx?Math.abs(q.top+q.height/2-Y):Math.abs(q.left+q.width/2-X),s=al+ov*2.5+ce*.15;if(s<best){best=s;b=e}}
  if(b){b.focus({preventScroll:true});b.scrollIntoView({block:'nearest'})}
}
function back(){const r=root();if(r===bv)bvClose();else if(r===cl)clipFerme();else if(r===pz)togglePause(false);else if(r===$('menu'))closeMenu();else if(r===eb)toHome()}
let nv={},nvT=0,nvR=null,nvD='';
setInterval(()=>{
  const p=pads()[0],r=root(),n=performance.now();if(!p||wait){nv={all:1};return}
  const b=i=>!!(p.buttons[i]&&p.buttons[i].pressed),x=p.axes[0]||0,y=p.axes[1]||0,d=b(12)||y<-.6?'u':b(13)||y>.6?'d':b(14)||x<-.6?'l':b(15)||x>.6?'r':'',c={0:b(0),1:b(1),4:b(4),5:b(5),9:b(9)};
  if(r!==nvR||!r){nvR=r;nv=Object.assign({all:p.buttons.some(q=>q.pressed)||!!d});nvD=d;return}
  if(nv.all){nv=Object.assign({all:p.buttons.some(q=>q.pressed)||!!d},c);nvD=d;return}
  const hit=i=>c[i]&&!nv[i];if(d&&(d!==nvD||n>nvT)){nvT=n+(d!==nvD?380:120);move(d==='l'?-1:d==='r'?1:0,d==='u'?-1:d==='d'?1:0)}nvD=d;const o=nv;nv=c;
  if(c[0]&&!o[0]){ac();const a=document.activeElement;if(a&&r.contains(a)&&a!==r)a.click();else focusFirst()}
  else if(c[1]&&!o[1])back();else if(c[9]&&!o[9]&&r===hm)startFromHome();
  else if((c[4]&&!o[4]||c[5]&&!o[5])&&r===$('menu')){const l=MT().map(q=>q[0]),i=(l.indexOf(grp(tab))+(c[5]?1:l.length-1))%l.length;openMenu(l[i])}
},30);
addEventListener('keydown',e=>{
  const r=root(),m=/^Arrow(Up|Down|Left|Right)$/.exec(e.code);if(!r)return;const t=e.target.tagName;if(e.code==='Escape'&&r===$('menu')&&!started){closeMenu();e.stopImmediatePropagation();return}
  if(!m||t==='INPUT'&&(e.target.type==='text'||m[1]==='Left'||m[1]==='Right')||t==='SELECT')return;e.preventDefault();move(m[1]==='Left'?-1:m[1]==='Right'?1:0,m[1]==='Up'?-1:m[1]==='Down'?1:0)},true);
const showFx=(k,i)=>{const o=S[k==='e'?'ex':'hn'];if(k==='h')HORN[i].forEach((f,j)=>setTimeout(()=>tone(f,.28,'square',.18,sg),j*150));else if(lob()&&R3D){S.ex=i;burst3(0,[-250,120,-150]);S.ex=o;shake=0}};
