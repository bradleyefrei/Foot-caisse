// ===== Clics des menus =====
$('mb').onclick=()=>openMenu(0);
mn.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t||t.disabled)return;const d=t.dataset,k=arm;arm=null;ac();
  if(atClic(d,k))return;
  if(d.do==='x')return closeMenu();if(d.do==='ins')return insGo();
  if(d.do==='rs'){if(k==='rs'){try{localStorage.removeItem('fc_stats')}catch(x){}refreshStats()}else arm='rs';return menu()}
  if(d.m==='3')return openMenu(5);if(d.m==='4')return openMenu(6);if(d.m==='7')return openMenu(7);if(d.m==='9')return openMenu(10);
  if(d.net)return netDo(d.net);if(d.cls){CLS.o=d.cls;return menu()}
  if(d.do==='defi'){S.mode=9;sv();return launch()}
  if(['cree','relier','copie','pseudo','efface'].includes(d.do))return cptDo(d.do,k===d.do);
  if(d.t!==undefined)return openMenu(+d.t);
  if(d.wd!==undefined){world=+d.wd;return menu()}
  if(d.w!==undefined){CUR.st=+d.w;S.mode=3;sv();return launch()}
  if(d.dr!==undefined){CUR.dr=+d.dr;S.mode=7;sv();return launch()}
  if(d.tn==='go'){S.mode=4;sv();return launch()}
  if(d.tn!==undefined){if(ECO.tn&&!ECO.tn.end&&k!=='tn'+d.tn)arm='tn'+d.tn;else{newCup(+d.tn);S.mode=4;sv()}return menu()}
  if(d.cat!==undefined){cat=d.cat;return menu()}
  if(d.ply!==undefined){ply=+d.ply;cat='';preview(null);return menu()}
  const mu=Object.keys(d).find(x=>/^mu\d$/.test(x));if(mu){S.mu[+mu[2]]=+d[mu];sv();return menu()}
  if(d.pk){prSel=prSel===d.pk?null:d.pk;prCk.a=prCk.b=false;return menu()}
  if(d.do==='pay')return prPay();
  if(d.do==='find'){const c=$('prc').value.trim();return c?prFind(c):$('prc').focus()}
  if(d.pv){const[a,b]=d.pv.split(',');if(own(a,+b))equip(a,+b);else if(a==='e'||a==='h')showFx(a,+b);return menu()}
  if(d.buy){const q=SHOP.find(q=>q.k+q.i===d.buy);if(own(q.k,q.i))equip(q.k,q.i);else if(ECO.c<q.p)showReactionToast(Z('Il te manque ','You need ')+nf(q.p-ECO.c)+Z(' pièces',' more coins'));else if(k!==d.buy)arm=d.buy;else{ECO.c-=q.p;ECO.buy.push(d.buy);eco();equip(q.k,q.i);tone(780,.18,'triangle',.2,sg,1560)}return menu()}
  if(d.rw){const[a,b]=d.rw.split(','),q=inShop(a,+b);if(own(a,+b))equip(a,+b);else if(q){cat=a;return openMenu(8)}else if(inPack(a,+b)){prSel=null;cat='p';openMenu(8);return}else showReactionToast('🔒 '+T('rwl',RWD.find(r=>r[1]===a&&r[2]===+b)[0]));return menu()}
});
const th0=toHome;toHome=function(){menuOpen=false;$('menu').style.display='none';ply=0;clipFerme();endUI(false);th0();attract();home();focusFirst()};
mn.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.ck;if(k){prCk[k]=e.target.checked;menu()}});

mn.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.fz;if(k){S.kt[ply][k]=intIn(+e.target.value,-10,10,0);sv();pvK='';preview(null)}});
mn.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.fz){look();tenueEnv()}});
