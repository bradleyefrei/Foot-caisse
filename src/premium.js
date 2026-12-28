// ===== Packs payants : le serveur décide de ce qui est payé, le jeu ne fait qu'afficher =====
let CATL=null,prSel=null,prBusy=false;const prCk={a:false,b:false};
const eur=c=>(c/100).toLocaleString(S.lang==='en'?'en-IE':'fr-FR',{style:'currency',currency:'EUR'});
async function apiP(chemin,corps,vite){const r=await fetch('api/'+chemin,corps?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(corps),keepalive:!!vite}:{cache:'no-store'});let d=null;try{d=await r.json()}catch(e){}return{s:r.status,d}}
function setPrem(d){if(d.code)PRM.code=d.code;else if(!CPT.on)PRM.code='';PRM.packs=(d.packs||[]).filter(p=>PACK[p]);try{localStorage.setItem('fc_premium',JSON.stringify(PRM))}catch(e){}S.tr=own('t',S.tr)?S.tr:0;checkOwn();sv();if(lob())look();pvK='';if(menuOpen)menu()}
const prErr=s=>showReactionToast(s===404?Z('Code inconnu','Unknown code'):s===409?Z('Tu as déjà ce pack','You already own this pack'):s===503?Z('La vente est fermée pour le moment','Sales are closed for now'):Z('Service indisponible, réessaie plus tard. Rien n’a été débité.','Service unavailable, try again later. You have not been charged.'));
async function prPay(){
  if(prBusy||!prCk.a||!prCk.b)return;prBusy=true;menu();let u='';
  try{const r=await apiP('acheter',{pack:prSel,code:PRM.code||undefined,accord:true,adulte:true,lang:S.lang});if(r.s===200&&r.d&&(/^https:\/\/checkout\.stripe\.com\//.test(r.d.url)||location.hostname==='localhost'&&new URL(r.d.url).hostname==='localhost'))u=r.d.url;else prErr(r.s)}catch(e){prErr(0)}
  prBusy=false;if(u)location.assign(u);else if(menuOpen)menu();
}
async function prFind(c){try{const r=await apiP('retrouver',{code:c});if(r.s===200){setPrem(r.d);showReactionToast('✓ '+Z('Achats retrouvés','Purchases restored'))}else prErr(r.s)}catch(e){prErr(0)}}
async function prBack(id){   // retour de la page de paiement
  cat='p';openMenu(8);if(id==='annule'){showReactionToast(Z('Achat annulé, rien n’a été débité','Purchase cancelled, you have not been charged'));return}
  for(let i=0;i<6;i++){try{const r=await apiP('valider',{session:id});if(r.s===200){setPrem(r.d);{const x=PACK[r.d.pack].i[0];if(own(x[0],x[1]))equip(x[0],x[1])}menu();showReactionToast('🎉 '+Z(...PACK[r.d.pack].n)+' : '+Z('merci !','thank you!'));tone(780,.2,'triangle',.2,sg,1560);return}if(r.s===404||r.s===400)break}catch(e){}await new Promise(q=>setTimeout(q,2000))}
  showReactionToast(Z('Paiement en cours de vérification. Recharge la page dans une minute.','Payment is being verified. Reload the page in a minute.'));try{localStorage.setItem('fc_achat',id)}catch(e){}
}
const prItem=(k,i)=>`<button data-pv='${k},${i}' class='it'>${swatch(k,i)}<b>${itName(k,i)}</b><small>${RWK[k][S.lang==='en'?1:0]}</small></button>`;
function prPage(){
  const mine=PRM.packs,l=Object.keys(PACK).filter(p=>CATL&&CATL.packs[p]||mine.includes(p));
  if(!l.length)return `<div class='soon'><i>💳</i><span><b>${Z('Packs premium','Premium packs')}</b><small>${Z('Bientôt. Aucun paiement n’est possible pour le moment.','Coming soon. No payment is possible for now.')}</small></span></div>`;
  return `<section class='prm'><h2 class='tt'>${Z('Packs premium','Premium packs')}</h2>${CATL&&CATL.test?`<p class='tst'>${Z('MODE TEST : aucun argent réel n’est débité.','TEST MODE: no real money is charged.')}</p>`:''}
  ${l.map(p=>{const o=mine.includes(p),q=PACK[p],v=prSel===p&&!o;return `<div class='pk ${p}'><div class='hd'><b>${Z(...q.n)}</b>${o?`<em>✓ ${Z('Acheté','Owned')}</em>`:`<button data-pk='${p}' class='${v?'on':''}'>${eur(CATL.packs[p])}</button>`}</div><div class='its'>${q.i.map(x=>prItem(...x)).join('')}</div>${q.t?`<p>${Z(...q.t)}</p>`:''}
   ${v?`<div class='pay'><label class='ln'><input type='checkbox' data-ck='a' ${prCk.a?'checked':''}><span>${Z('Je suis majeur, ou un parent fait cet achat avec moi.','I am an adult, or a parent is making this purchase with me.')}</span></label><label class='ln'><input type='checkbox' data-ck='b' ${prCk.b?'checked':''}><span>${Z('Je veux recevoir le pack tout de suite et je renonce à mon droit de rétractation de 14 jours. J’accepte les','I want the pack immediately and waive my 14-day right of withdrawal. I accept the')} <a href='/cgv' target='_blank' rel='noopener'>${Z('conditions de vente','terms of sale')}</a>.</span></label><button data-do='pay' class='py' ${prCk.a&&prCk.b&&!prBusy?'':'disabled'}>${prBusy?'…':Z('Payer ','Pay ')+eur(CATL.packs[p])}</button><small>${Z('Achat unique, sans abonnement. Paiement sécurisé sur la page de Stripe.','One-off purchase, no subscription. Secure payment on Stripe’s page.')}</small></div>`:''}</div>`}).join('')}
  ${PRM.code?`<p class='cde'>${Z('Ton code d’achat, à garder secret : ','Your purchase code, keep it secret: ')}<b>${esc(PRM.code)}</b></p>`:''}
  <div class='rt'><input id='prc' type='text' maxlength='24' autocomplete='off' placeholder='XXXX-XXXX-XXXX-XXXX' aria-label='${Z('Code d’achat','Purchase code')}'><button data-do='find'>${Z('Retrouver mes achats','Restore my purchases')}</button></div>
  <p><a href='/mentions' target='_blank' rel='noopener'>${Z('Mentions légales','Legal notice')}</a> · <a href='/cgv' target='_blank' rel='noopener'>${Z('Conditions de vente','Terms of sale')}</a> · <a href='/confidentialite' target='_blank' rel='noopener'>${Z('Confidentialité','Privacy')}</a></p></section>`;
}
// La vente n'existe que là où tourne notre serveur : ni fichier ouvert à la main, ni GitHub Pages.
async function prInit(){
  if(PORTAIL||!/^https?:$/.test(location.protocol)||/\.github\.io$/.test(location.hostname))return;
  const q=new URLSearchParams(location.search).get('achat');let w='';try{w=localStorage.getItem('fc_achat')||'';localStorage.removeItem('fc_achat')}catch(e){}
  if(q)history.replaceState(null,'',location.pathname);
  try{const r=await apiP('catalogue');if(r.s!==200||!r.d)return;SRV.enligne=r.d.enligne===true;SRV.salons=r.d.salons===true&&'WebSocket'in window;if(homeOpen){home();focusFirst()}cptInit();if(r.d.ouvert===true&&r.d.packs)CATL=r.d;
    if(q||w)await prBack(q||w);else if(PRM.code){const p=await apiP('retrouver',{code:PRM.code});if(p.s===200)setPrem(p.d);else if(p.s===404)setPrem({})}
    if(menuOpen)menu()}catch(e){}
}
