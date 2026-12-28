// ===== Première ouverture : dire au joueur qu'il peut jouer à la manette (une seule fois par appareil) =====
const bv=document.createElement('div');bv.id='bv';bv.setAttribute('role','dialog');bv.setAttribute('aria-labelledby','bvt');$('wrap').appendChild(bv);
let bvVu=false;try{bvVu=localStorage.getItem('fc_bienvenue')==='1'}catch(e){}
const bvOn=()=>bv.style.display==='flex';
function bvClose(){bv.style.display='none';try{localStorage.setItem('fc_bienvenue','1')}catch(e){}focusFirst()}
function bienvenue(){
  if(bvVu)return;bvVu=true;
  bv.innerHTML=`<div><i>🎮</i><h2 id='bvt'>${Z('Tu peux jouer à la manette !','You can play with a controller!')}</h2><p>${Z('Sur téléphone comme sur ordinateur : branche-la en Bluetooth ou en USB, puis appuie sur un de ses boutons. Le jeu la reconnaît ou t’aide à choisir à quoi sert chaque bouton, une seule fois.','On phone and on computer: connect it by Bluetooth or USB, then press one of its buttons. The game recognises it or helps you choose what each button does, just once.')}</p><p>${matchMedia('(pointer:coarse)').matches?Z('Sans manette, joue avec les boutons à l’écran.','Without a controller, use the on-screen buttons.'):Z('Sans manette, joue au clavier et à la souris.','Without a controller, use keyboard and mouse.')}</p><button class='p'>${Z('C’est compris','Got it')}</button></div>`;
  bv.style.display='flex';bv.querySelector('button').onclick=()=>{ac();bvClose()};focusFirst();
}
addEventListener('keydown',e=>{if(bvOn()&&!Manette.ouvert&&e.code==='Escape'){bvClose();e.preventDefault();e.stopImmediatePropagation()}},true);
