// ----- récompenses d'XP : couleurs, voitures, traînées de turbo, explosions de but -----
PAL.push('#c8102e','#d9a520','#4a6bff','#0f8f5f','#7ff0c0','#ff9ecb','#c9a27a','#9fb4ff','#8f2410','#2c2f9a','#ead9a0','#c9ecff','#f39cc0','#ff7a68','#a8481c');
PAL_NAMES.fr.push('Rubis','Or','Saphir','Émeraude','Menthe','Bonbon','Sable','Lavande','Magma','Nuit','Ivoire','Givre','Cerisier','Corail','Érable');PAL_NAMES.en.push('Ruby','Gold','Sapphire','Emerald','Mint','Candy','Sand','Lavender','Magma','Night','Ivory','Frost','Blossom','Coral','Maple');
BODY.push(
 {b:[[-62,5],[-64,24],[-50,30],[14,26],[48,18],[68,6],[66,-1],[-58,1]],c:[[-30,27],[-12,42],[10,40],[34,20]],w:[14,17],s:1.7,W:72},
 {b:[[-60,8],[-62,30],[-52,35],[34,35],[58,30],[62,18],[60,4],[-58,4]],c:[[-30,34],[-22,52],[14,52],[28,34]],w:[19,20],s:.4,W:80},
 {b:[[-64,3],[-66,16],[-40,19],[-6,17],[40,8],[70,2],[70,-3],[-60,-2]],c:[[-34,17],[-24,31],[-4,31],[16,14]],w:[16,14],s:2,W:78},
 {b:[[-54,12],[-58,30],[-46,33],[30,33],[52,28],[58,20],[54,10],[-50,10]],c:[[-30,32],[-24,52],[10,52],[22,32]],w:[25,25],s:0,W:70},
 {b:[[-66,6],[-74,34],[-58,27],[-50,36],[-40,27],[-28,33],[-18,25],[22,23],[52,14],[74,3],[66,-2],[-58,0]],c:[[-26,25],[-8,40],[8,38],[32,20]],w:[20,18],s:0,W:78},
 {b:[[-50,4],[-62,14],[-54,26],[-30,31],[26,31],[50,26],[62,14],[50,4]],c:[[-34,30],[-22,48],[0,55],[22,48],[34,30]],w:[17,17],s:0,W:80},
 {b:[[-68,6],[-76,28],[-62,24],[20,26],[62,23],[74,16],[72,4],[-62,3]],c:[[-44,24],[-32,42],[4,42],[20,25]],w:[18,18],s:.3,W:76});
const PROCHES={0:[4],2:[],3:[],4:[0],7:[2,0],8:[0,4],9:[1,5],10:[3,1],11:[3,1],12:[2,5],13:[0,4],14:[1,5],15:[7,0,2],16:[9,5],17:[6,4,8,13],18:[6,1],19:[2,5],20:[0,2],21:[0,4,2]};   // couleurs trop proches pour s'affronter
const TRL=['#ff8a1e','#7fe3ff',null,'#c34dff','#5dff6b','#ffd24a','#ff4fa3','feu','lave','galaxie','blizzard','petales','couchant','feuilles'];   // null : arc-en-ciel
const RWD=[[2,'c',7,'Rubis','Ruby'],[3,'t',1,'Glace','Ice'],[4,'e',1,'Confettis','Confetti'],[5,'s',4,'Comète','Comet'],[6,'c',8,'Or','Gold'],[7,'t',2,'Arc-en-ciel','Rainbow'],
 [8,'e',2,'Feu d’artifice','Fireworks'],[9,'c',9,'Saphir','Sapphire'],[10,'s',5,'Titan','Titan'],[12,'t',3,'Plasma','Plasma'],[14,'e',3,'Anneaux','Rings'],[16,'c',10,'Émeraude','Emerald'],[20,'t',4,'Toxique','Toxic']];
// ----- boutique : k = genre, i = numéro, p = prix en pièces -----
const SHOP=[{k:'s',i:6,p:900,n:['Éclair','Bolt']},{k:'s',i:7,p:1400,n:['Monstre','Monster']},{k:'c',i:11,p:250,n:['Menthe','Mint']},{k:'c',i:12,p:250,n:['Bonbon','Candy']},{k:'c',i:13,p:250,n:['Sable','Sand']},{k:'c',i:14,p:250,n:['Lavande','Lavender']},
 {k:'t',i:5,p:350,n:['Poussière d’or','Gold dust']},{k:'t',i:6,p:350,n:['Néon rose','Pink neon']},{k:'t',i:7,p:700,n:['Feu et glace','Fire and ice']},{k:'e',i:4,p:600,n:['Tourbillon','Vortex']},{k:'e',i:5,p:800,n:['Cœur','Heart']},
 {k:'b',i:1,p:300,n:['Basket','Basketball']},{k:'b',i:2,p:450,n:['Néon','Neon']},{k:'b',i:3,p:700,n:['Or massif','Solid gold']},{k:'b',i:4,p:900,n:['Disco','Disco']},{k:'h',i:1,p:150,n:['Fanfare','Fanfare']},{k:'h',i:2,p:150,n:['Camion','Truck']},{k:'h',i:3,p:300,n:['Arcade','Arcade']}];
// ----- packs payants : contenu affiché avant l'achat, prix fixés par le serveur -----
const PACK={inferno:{n:['Pack Inferno','Inferno pack'],i:[['s',8,'Dragon','Dragon'],['c',15,'Magma','Magma'],['t',8,'Lave','Lava'],['b',5,'Météore','Meteor']]},cosmos:{n:['Pack Cosmos','Cosmos pack'],i:[['s',9,'Orbite','Orbit'],['c',16,'Nuit','Night'],['t',9,'Galaxie','Galaxy'],['b',6,'Planète','Planet']]},royal:{n:['Pack Royal','Royal pack'],i:[['s',10,'Majesté','Majesty'],['c',17,'Ivoire','Ivory'],['e',6,'Couronne','Crown'],['b',7,'Diamant','Diamond'],['h',4,'Royal','Royal']]},carrosserie:{n:['Pack Carrosserie','Bodywork pack'],i:[['a',5,'Ailes de jet','Jet wings'],['j',5,'Néon','Neon'],['k',4,'Prototype','Prototype'],['o',5,'Réacteurs','Thrusters'],['m',5,'Rayures d’or','Gold stripes'],['z',1,'Réglage de la forme','Shape tuning']]},performance:{n:['Pack Performance','Performance pack'],t:['Contre l’ordinateur et à deux sur le même écran seulement. Aucun effet en ligne ni dans le défi de la semaine. Ces niveaux se gagnent aussi avec les pièces du jeu.','Against the computer and in split screen only. No effect online or in the weekly challenge. These levels can also be earned with game coins.'],i:[['v',0,'Vitesse niv. 5','Speed lv. 5'],['v',1,'Accélération niv. 5','Acceleration lv. 5'],['v',2,'Turbo niv. 5','Boost lv. 5'],['v',3,'Direction niv. 5','Steering lv. 5'],['v',4,'Frappe niv. 5','Hit power lv. 5']]}};
const PRM={code:'',packs:[]};try{const d=JSON.parse(localStorage.getItem('fc_premium'));if(d&&typeof d.code==='string'&&Array.isArray(d.packs)){PRM.code=d.code.slice(0,24);PRM.packs=d.packs.filter(p=>Object.hasOwn(PACK,p))}}catch(e){}
// ----- objets de saison : hiver, printemps, été, automne -----
const SAIS=[{n:['Saison d’hiver','Winter season'],i:[{k:'c',i:18,n:['Givre','Frost']},{k:'t',i:10,n:['Blizzard','Blizzard']},{k:'b',i:8,n:['Boule de neige','Snowball']}]},{n:['Saison de printemps','Spring season'],i:[{k:'c',i:19,n:['Cerisier','Blossom']},{k:'t',i:11,n:['Pétales','Petals']},{k:'b',i:9,n:['Bourgeon','Bud']}]},{n:['Saison d’été','Summer season'],i:[{k:'c',i:20,n:['Corail','Coral']},{k:'t',i:12,n:['Couchant','Sunset']},{k:'b',i:10,n:['Pastèque','Watermelon']}]},{n:['Saison d’automne','Autumn season'],i:[{k:'c',i:21,n:['Érable','Maple']},{k:'t',i:13,n:['Feuilles mortes','Fallen leaves']},{k:'b',i:11,n:['Citrouille','Pumpkin']}]}];
const inSais=(k,i)=>{for(const s of SAIS){const x=s.i.find(x=>x.k===k&&x.i===i);if(x)return x}return null};
const TRP={8:['#ff2a00','#ff7a00','#ffd23b','#8f1400'],9:['#7b5cff','#ff5cd6','#5ce1ff','#ffffff'],10:['#ffffff','#bfeaff','#7fc4ff','#ffffff'],11:['#ffb3d1','#ffffff','#ff7fb0','#c8f5a6'],12:['#ff5e3a','#ffb52e','#ff3b8b','#8a4dff'],13:['#d9541e','#ffb02e','#8a2f12','#c98a1c']};
const inPack=(k,i)=>{for(const p in PACK){const x=PACK[p].i.find(x=>x[0]===k&&x[1]===i);if(x)return{p,x}}return null};
const HORN=[[196,262],[523,659,784,1047],[110,98,110],[880,440,1175,587,1760],[392,392,523,659,523,784]];
const BSK=[null,['#ff9a4d','#5a2200',.05,.6],['#9ff6ff','#12b8d8',.1,.3],['#ffd35a','#6a4300',.75,.25],['disco','',.3,.25],['#6a1c0c','#e03c00',.2,.55],['#5b86ff','#2c0a6e',.15,.4],['#ffffff','#4fa9c9',.15,.05],['#f4fbff','#7fb2d6',.05,.85],['#ffc0da','#2f8a3a',.05,.5],['#ff5c6a','#0f7a2c',.1,.35],['#ff8a1e','#7a2a00',.05,.55]];
const RWK={s:['Voiture','Car','🚗'],c:['Couleur','Colour','🎨'],t:['Traînée','Trail','🔥'],e:['Explosion','Explosion','💥'],b:['Ballon','Ball','⚽'],h:['Klaxon','Horn','📯'],...ATK,z:['Forme','Shape','📐'],v:['Performance','Performance','⚡']};
const xpLv=()=>Math.floor(xpTotal/XP_PER_LEVEL)+1,inShop=(k,i)=>SHOP.find(q=>q.k===k&&q.i===i)||ATL.find(q=>q.k===k&&q.i===i),own=(k,i)=>{const z=inPack(k,i);if(z&&PRM.packs.includes(z.p))return true;const q=inShop(k,i);if(z&&!q)return false;if(q||inSais(k,i))return ECO.buy.includes(k+i);const r=RWD.find(r=>r[1]===k&&r[2]===i);return !r||xpLv()>=r[0]};
Object.assign(D.fr,{s4:'Comète',s5:'Titan',rw:'Récompenses',rwn:'Prochaine récompense',rwa:'Tu as tout débloqué, bravo !',rwh:'Marque des buts pour gagner de l’XP : plus le niveau est difficile, plus tu en gagnes. L’entraînement n’en donne pas.',rwl:'Niveau {0}',rwc:'Classique',rwp:'Clique pour utiliser'});
Object.assign(D.en,{s4:'Comet',s5:'Titan',rw:'Rewards',rwn:'Next reward',rwa:'Everything is unlocked, well done!',rwh:'Score goals to earn XP: harder levels give more. Training gives none.',rwl:'Level {0}',rwc:'Classic',rwp:'Click to use'});
S.tr=intIn(S.tr,0,TRL.length-1,0);S.ex=intIn(S.ex,0,6,0);S.bl=intIn(S.bl,0,BSK.length-1,0);S.hn=intIn(S.hn,0,4,0);
function checkOwn(){ktCheck();if(!own('b',S.bl))S.bl=0;if(!own('h',S.hn))S.hn=0;
if(!own('t',S.tr))S.tr=0;if(!own('e',S.ex))S.ex=0;for(let i=0;i<2;i++){if(!own('s',S.sk[i]))S.sk[i]=0;if(!own('c',S.cl[i]))S.cl[i]=i}}
checkOwn();
const rwName=r=>S.lang==='en'?r[4]:r[3];
const trNow=()=>S.tr>0;
function trailCol(){const w=performance.now();return TRP[S.tr]?TRP[S.tr][(w/70|0)%4]:S.tr===7?(performance.now()/70|0)%2?'#ff7a1e':'#7fe3ff':S.tr===2?'hsl('+(Math.floor(performance.now()/40)%36*10)+',100%,60%)':TRL[S.tr]}
const rwOn=(k,i)=>k==='s'?S.sk[0]===i:k==='c'?S.cl[0]===i:k==='t'?S.tr===i:k==='e'?S.ex===i:k==='b'?S.bl===i:S.hn===i;
function rwUnlock(a,b){const l=RWD.filter(r=>r[0]>a&&r[0]<=b);if(l.length)setTimeout(()=>showReactionToast('🏆 '+T('rwl',b)+' ! '+l.map(r=>RWK[r[1]][S.lang==='en'?1:0]+' « '+rwName(r)+' »').join(', ')),1600)}
// explosion choisie ; renvoie false pour garder la classique
function burstX(t,o){
  const c=cars[me()];if(!S.ex||!c||c.t!==t)return false;const s=-Math.sign(o[0]),R=Math.random;
  if(S.ex===1){const C=['#ff3b6b','#ffd23b','#19c3d6','#7cff4a','#b06bff','#ffffff'];for(let i=0;i<620;i++){const d=norm([rn(1)+s*.8,rn(1)+.9,rn(1)]);spawn(o,mul(d,400+R()*1900),C[i%6],45+R()*45,1.6+R()*1.8,420)}}
  else if(S.ex===2){const C=['#ffd24a','#ff3b6b','#19c3d6','#7cff4a','#ffffff',COL[t]];for(let b=0;b<7;b++){const q=add(o,[s*R()*1500,200+R()*1000,rn(1500)]);for(let i=0;i<88;i++)spawn(q,mul(norm([rn(1),rn(1),rn(1)]),700+R()*500),C[b%6],60,.8+R()*1.2,260)}}
  else if(S.ex===4)for(let i=0;i<640;i++){const a=i*.19,h=i/640;spawn(add(o,[s*200,-80,0]),[s*(300+R()*300),200+h*2300,0].map((x,j)=>j===1?x:x+(j?Math.cos(a):Math.sin(a))*(1500-h*900)),i%3?COL[t]:'#ffffff',55,1+h*1.2,160)}
  else if(S.ex===5)for(let i=0;i<620;i++){const a=i/620*Math.PI*2,q=.72+R()*.28;spawn(add(o,[s*350,350,0]),[s*120+rn(60),(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*78*q,16*Math.sin(a)**3*78*q],i%4?'#ff4f8b':'#ffffff',62,1.5+R()*.4,0)}
  else if(S.ex===6)for(let i=0;i<640;i++){const u=R()*2-1,h=.35+.65*Math.abs((u*2.5+10)%1*2-1),y=i%3?R()*h:h;spawn(add(o,[s*350,100,0]),[s*120+rn(50),250+y*1250,u*1150],i%5?'#ffd24a':'#ffffff',58,1.7+R()*.4,60)}
  else for(let r=0;r<4;r++)for(let i=0;i<150;i++){const a=i/150*Math.PI*2,v=900+r*750;spawn(o,[s*(150+r*260),Math.sin(a)*v,Math.cos(a)*v],r%2?'#ffffff':COL[t],70,1+r*.25,0)}
  return true;
}
