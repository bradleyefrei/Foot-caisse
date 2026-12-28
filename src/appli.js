// ===== Jeu installable : icône sur l'écran d'accueil et parties contre les robots sans connexion =====
let insEv=null;const insLa=()=>matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches&&!document.fullscreenElement||navigator.standalone===true;
const insWeb=!PORTAIL&&(location.protocol==='https:'||/^(localhost|127\.0\.0\.1)$/.test(location.hostname)),insIos=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const insPeut=()=>insWeb&&!insLa()&&!!(insEv||insIos);
const insMaj=()=>{if(homeOpen){const f=document.activeElement&&hm.contains(document.activeElement)?JSON.stringify(document.activeElement.dataset):'';home();const b=[...hm.querySelectorAll('button')].find(x=>JSON.stringify(x.dataset)===f);if(b)b.focus({preventScroll:true});else focusFirst()}else if(menuOpen&&tab===9)menu()};
function insBloc(){   // page Réglages
  if(!insWeb)return '';return sec(Z('Application','App'),insLa()?`<p>✓ ${Z('Le jeu est installé sur cet appareil.','The game is installed on this device.')}</p>`
   :`<p>${Z('Installe le jeu pour avoir son icône et jouer contre les robots même sans connexion. C’est gratuit.','Install the game to get its icon and play against bots even offline. It is free.')}</p>${insEv?`<button data-do='ins'>📲 ${Z('Installer le jeu','Install the game')}</button>`:insIos?`<p><b>${Z('Dans Safari : touche Partager, puis « Sur l’écran d’accueil ».','In Safari: tap Share, then “Add to Home Screen”.')}</b> ${Z('Fais-le avant de jouer : l’icône commence une nouvelle progression.','Do it before you play: the icon starts with new progress.')}</p>`:`<p><small>${Z('Si ton navigateur le permet, l’installation est dans son menu.','If your browser allows it, you will find the install option in its menu.')}</small></p>`}`);
}
async function insGo(){if(!insEv)return openMenu(9);const e=insEv;insEv=null;try{await e.prompt();await e.userChoice}catch(x){}insMaj()}
if(insWeb){
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();insEv=e;insMaj()});addEventListener('appinstalled',()=>{insEv=null;insMaj()});
  if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
