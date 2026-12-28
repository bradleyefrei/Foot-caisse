// ===== Atelier : pièces de carrosserie, forme de la voiture et performances =====
// Genres de pièces : a aileron, j jantes, k kit, o toit, m motif, f peinture. z : réglage de la forme. v : performances (pack).
const ATK={a:['Aileron','Spoiler','🪽'],j:['Jantes','Wheels','🛞'],k:['Kit','Body kit','🛡️'],o:['Toit','Roof','🔦'],m:['Motif','Decal','🏁'],f:['Peinture','Finish','✨']};
const ATL=[['a',1,100,'Sans aileron','No spoiler'],['a',2,350,'GT','GT'],['a',3,500,'Double','Double'],['a',4,250,'Queue de canard','Ducktail'],
 ['j',1,200,'Étoile','Star'],['j',2,350,'Turbine','Turbine'],['j',3,250,'Pleines','Solid'],['j',4,600,'Dorées','Golden'],
 ['k',1,400,'Sport','Sport'],['k',2,550,'Ailes larges','Wide body'],['k',3,450,'Pare-buffle','Bull bar'],
 ['o',1,250,'Prise d’air','Air scoop'],['o',2,350,'Rampe de phares','Light bar'],['o',3,300,'Requin','Shark fin'],['o',4,200,'Drapeau','Flag'],
 ['m',1,200,'Double bande','Twin stripes'],['m',2,350,'Damier','Chequered'],['m',3,50,'Uni','Plain'],['m',4,250,'Bandes latérales','Side stripes'],
 ['f',1,250,'Mate','Matte'],['f',2,400,'Métallisée','Metallic'],['f',3,600,'Nacrée','Pearl'],['z',1,600,'Réglage de la forme','Shape tuning']].map(q=>({k:q[0],i:q[1],p:q[2],n:[q[3],q[4]]}));
// ----- 300 variantes : par genre, 10 dessins en 5 couleurs. VB : numéro de la première variante de chaque genre -----
const VB={a:6,j:6,k:5,o:6,m:6,f:4},VC=[['Assorti','Matching','eq'],['Noir','Black',0x1c2430],['Blanc','White',0xf4f7fb],['Or','Gold','or'],['Rouge','Red',0xd8262c],['Bleu','Blue',0x2563eb]];
const VCK={a:[0,1,2,3,4],j:[0,5,2,3,4],k:[0,1,2,3,4],o:[0,1,2,3,4],m:[2,1,3,4,5],f:[1,2,3,4,5]};
const VST={a:[['Bas','Low'],['Haut','High'],['Extra-large','Extra wide'],['Triple','Triple'],['Arceau','Hoop'],['Dérives','Twin fins'],['En V','V-shape'],['En flèche','Swept'],['Pylône','Pylon'],['Persienne','Louvre']],
 j:[['Trois branches','Three-spoke'],['Croix','Cross'],['Six branches','Six-spoke'],['Huit branches','Eight-spoke'],['Dix branches','Ten-spoke'],['Hélice','Propeller'],['Rayons','Wire'],['Tourbillon','Swirl'],['Doubles branches','Twin-spoke'],['Perforées','Drilled']],
 k:[['Circuit','Track'],['Drift','Drift'],['Endurance','Endurance'],['Rallye','Rally'],['Tout-terrain','Off-road'],['Hot rod','Hot rod'],['Blindé','Armoured'],['Rétro','Retro'],['Futuriste','Futuristic'],['Extrême','Extreme']],
 o:[['Barres de toit','Roof bars'],['Coffre de toit','Roof box'],['Gyrophares','Beacons'],['Antennes','Antennas'],['Crête','Mohawk'],['Cornes','Horns'],['Couronne','Crown'],['Hélice','Propeller'],['Haut-parleurs','Speakers'],['Cheminées','Stacks']],
 m:[['Bande large','Wide stripe'],['Triple bande','Triple stripes'],['Bande décalée','Offset stripe'],['Flèche','Arrow'],['Rayures','Bars'],['Échelle','Ladder'],['Pois','Dots'],['Damier fin','Fine check'],['Croix','Cross'],['Cadre','Frame']],
 f:[['Satinée','Satin'],['Pastel','Pastel'],['Profonde','Deep'],['Candy','Candy'],['Fluo','Fluo'],['Carbone','Carbon'],['Perlée','Pearlescent'],['Cuivrée','Copper'],['Givrée','Frosted'],['Vernie','Lacquered']]};
const VPR={a:200,j:180,k:300,o:150,m:120,f:200};
for(const k in VB)for(let s=0;s<10;s++)for(let c=0;c<5;c++){const q=VC[VCK[k][c]],t=k==='f'?[' · toit ',' · roof ']:[' · ',' · '];ATL.push({k,i:VB[k]+s*5+c,p:VPR[k]+s*30+(q[2]==='or'?120:c*10),n:[VST[k][s][0]+t[0]+q[0].toLowerCase(),VST[k][s][1]+t[1]+q[1].toLowerCase()]})}
const vari=(k,i)=>i<VB[k]?null:{s:(i-VB[k])/5|0,c:VC[VCK[k][(i-VB[k])%5]][2]};
const FIN=[[.6,.15,.12,0,0],[.5,.1,.16,0,.14],[.3,.35,.05,0,-.14],[.12,.45,.3,0,-.03],[.5,0,.62,0,.05],[.9,.3,.04,0,-.2],[.2,.45,.3,.05,.07],[.25,.6,.2,-.035,-.05],[1,0,.2,0,.16],[.05,.2,.18,0,.02]];   // rugosité, métal, lueur, teinte, clarté
function peinture(f,col,mat,gold){   // [peinture de la caisse, peinture du toit et de l'aileron]
  const v=vari('f',f);if(!v){const p=mat(col,[{emissive:col,emissiveIntensity:.14},{emissive:col,emissiveIntensity:.06,roughness:.95,metalness:0},{emissive:col,emissiveIntensity:.24,roughness:.22,metalness:.5},{emissive:new THREE.Color(col).offsetHSL(.05,.1,.08),emissiveIntensity:.3,roughness:.18,metalness:.5}][f]);return[p,p]}
  const q=FIN[v.s],c=new THREE.Color(col).offsetHSL(q[3],0,q[4]),o={roughness:q[0],metalness:q[1],emissiveIntensity:q[2]};return[mat(c,{...o,emissive:c}),v.c==='or'?gold:mat(v.c,{...o,emissive:v.c})];
}
const ATM={a:55,j:55,k:54,o:55,m:55,f:53},FRM=[['l','Longueur','Length'],['w','Largeur','Width'],['h','Hauteur','Height'],['r','Taille des roues','Wheel size']];
const ktIn=d=>{const o={};if(!d||typeof d!=='object')d={};for(const k in ATM)o[k]=intIn(d[k],0,ATM[k],0);for(const[k]of FRM)o[k]=intIn(d[k],-10,10,0);return o};
const KT0=ktIn();S.kt=[0,1].map(i=>ktIn(Array.isArray(S.kt)?S.kt[i]:null));S.pf=S.pf===0?0:1;
function ktCheck(){for(const q of S.kt){for(const k in ATM)if(!own(k,q[k]))q[k]=0;if(!own('z',1))for(const[k]of FRM)q[k]=0}}

// ----- performances : 5 réglages, 5 niveaux ; jamais en ligne ni dans le défi de la semaine -----
const PRF=[['v','🏎️','Vitesse maximale','Top speed',2,'+'],['a','🚀','Accélération','Acceleration',5,'+'],['t','⛽','Consommation du turbo','Boost use',6,'−'],['m','🌀','Direction','Steering',4,'+'],['f','💪','Puissance de frappe','Hit power',4,'+']],PRX=[150,300,500,800,1200];
const upL=j=>PRM.packs.includes('performance')?5:ECO.up[j]||0;
// Seul contre des robots : quand les améliorations atteignent le niveau 3 en moyenne, le premier adversaire reçoit un turbo
// qui se recharge (6 par seconde), sauf en Débutant et Amateur. Mesuré sur 480 matchs simulés : +1,5 à +1,9 but par match de
// 2 minutes en un contre un. Une dose plus faible n'aide pas les robots, et plus de vitesse les fait perdre.
const REN=6;
function pfSet(){
  if(!S.pf||net.live||R.m===9)return;const duo=nLoc()===2;
  if(!duo&&R.b!==2&&LV.ai>=.6&&cars[1]&&PRF.reduce((a,_,j)=>a+upL(j),0)>=15)cars[1].bb=REN;
  for(const c of cars)if(c.i===0||c.i===1&&duo){c.k={};PRF.forEach((p,j)=>{c.k[p[0]]=1+(p[5]==='+'?1:-1)*p[4]*upL(j)/100})}
}
// ----- voitures des robots : pièces au hasard, et un style fixe pour chaque chef de la carrière -----
const VN=(k,s,c)=>VB[k]+s*5+c;
const CHEF=[{n:['Boulon','Bolt'],sk:5,kt:{a:VN('a',1,1),j:VN('j',2,2),k:VN('k',6,1),o:VN('o',0,1),m:VN('m',4,1),h:4}},{n:['Le Baron','The Baron'],sk:4,kt:{a:VN('a',6,1),j:VN('j',1,4),k:VN('k',7,4),o:VN('o',5,4),m:VN('m',8,1),h:-6,l:6}},{n:['Yéti','Yeti'],sk:7,kt:{a:1,j:VN('j',9,2),k:VN('k',4,2),o:VN('o',4,2),m:VN('m',6,0),r:5}},{n:['Phénix','Phoenix'],sk:6,kt:{a:VN('a',5,3),j:VN('j',5,3),k:VN('k',9,4),o:VN('o',4,4),m:VN('m',3,2),l:6}},{n:['La Légende','The Legend'],sk:3,kt:{a:VN('a',2,3),j:VN('j',6,3),k:VN('k',2,3),o:VN('o',6,3),m:VN('m',1,2),f:VN('f',3,2),w:6,h:-4}}];
function botAuto(){
  const al=n=>Math.floor(Math.random()*n),kt={};
  for(const k in VB){if(Math.random()<.35)continue;const i=al(ATM[k]);kt[k]=i>=VB[k]-1&&k!=='f'?i+1:i}   // le numéro sauté est celui des packs payants
  if(kt.f>=VB.f&&[1,8].includes(vari('f',kt.f).s))kt.f=0;   // trop pâles : on doit reconnaître l'équipe
  for(const[k]of FRM)kt[k]=al(13)-6;return{sk:al(8),kt:ktIn(kt)};
}
function botPrep(){
  botK=[];if(net.live||R.b===2)return;for(let i=nLoc()===2?2:1;i<6;i++)botK[i]=botAuto();
  if(R.m===3&&CUR.st%6===5){const c=CHEF[CUR.st/6|0];botK[1]={n:c.n,sk:c.sk,kt:ktIn(c.kt)}}
}

// ----- 3D : pièces ajoutées sur la voiture. X : outils et mesures donnés par buildCar -----
function atelier3(kt,X){
  const{box,add3,mat,paint,dark,white,B,W,dk,rx,fx3,top,gold,tx0,tx1,ty}=X,S2=[-1,1],cyl=(r,r2,h,m,x,y,z,n)=>add3(new THREE.CylinderGeometry(r,r2,h,n||14),m,x,y,z);
  // aileron
  if(kt.a===2||kt.a===3){const y=dk+(kt.a===2?25:22);box(16,2.5,W+14,rx,y,0,paint).rotation.z=.12;if(kt.a===3)box(14,2.5,W+4,rx+3,dk+11,0,paint).rotation.z=.12;S2.forEach(s=>{box(20,14,2.5,rx,y,s*(W/2+7),dark);box(6,y-dk+6,3,rx+3,(y+dk)/2-3,s*W*.28,dark)})}
  else if(kt.a===4)box(18,5,W*.92,rx+2,dk+4,0,paint).rotation.z=-.35;
  else if(kt.a===5)S2.forEach(s=>{const o=box(30,30,3,rx+4,dk+13,s*W*.34,paint);o.rotation.set(s*.42,0,.45);box(20,3,3.6,rx-2,dk+28,s*(W*.34+7),gold).rotation.z=.2});
  const teint=v=>v.c==='eq'?paint:v.c==='or'?gold:mat(v.c,{emissive:v.c,emissiveIntensity:.18}),va=vari('a',kt.a);
  if(va){const m=teint(va),n=va.s,lame=(y,w,x,z)=>{const o=box(15,2.8,w,x==null?rx:x,y,z||0,m);o.rotation.z=.12;return o},pied=(h,z)=>box(5,h,3,rx+3,dk+h/2-2,z,dark),joue=(y,z,h)=>box(20,h||13,2.5,rx,y,z,m);
    if(n===0){lame(dk+9,W+4);S2.forEach(q=>pied(10,q*W*.3))}
    else if(n===1){lame(dk+36,W+8);S2.forEach(q=>{pied(38,q*W*.3);joue(dk+35,q*(W/2+4))})}
    else if(n===2){lame(dk+20,W+36);S2.forEach(q=>{pied(21,q*W*.3);joue(dk+20,q*(W/2+18),18)})}
    else if(n===3){[10,20,30].forEach((y,i)=>lame(dk+y,W+8-i*4,rx+4-i*4));S2.forEach(q=>joue(dk+20,q*(W/2+4),26))}
    else if(n===4){const o=add3(new THREE.TorusGeometry(W*.42,3.6,8,22,Math.PI),m,rx+4,dk-2,0);o.rotation.y=Math.PI/2}
    else if(n===5)S2.forEach(q=>{const o=box(26,30,3,rx+4,dk+13,q*W*.4,m);o.rotation.z=.4});
    else if(n===6)S2.forEach(q=>{const o=box(16,2.8,W*.62,rx,dk+17,q*W*.29,m);o.rotation.x=-q*.5});
    else if(n===7){S2.forEach(q=>{const o=box(15,2.8,W*.72,rx-3,dk+20,q*W*.33,m);o.rotation.y=q*.42;pied(21,q*W*.2)})}
    else if(n===8){lame(dk+28,W+10);box(18,28,7,rx+5,dk+13,0,m).rotation.z=-.2}
    else for(let i=0;i<4;i++)box(8,2.4,W*.74,rx+4+i*8,dk+4+i*4.5,0,m).rotation.z=.5}
  // kits
  const wx=X.wx,rf=B.w[0],lg=wx[0]-wx[1]-2*rf,mx=(wx[0]+wx[1])/2,ar=rx-5,tube=(r,l,m,x,y,z)=>{const o=cyl(r,r,l,m,x,y,z,10);o.rotation.x=Math.PI/2;return o};
  const lameAv=m=>{box(12,2.5,W+14,fx3-4,-14,0,m);S2.forEach(q=>box(12,9,2,fx3-4,-11,q*(W/2+7),m))},jupes=m=>S2.forEach(q=>box(lg,5,4,mx,-12,q*(W/2+4),m)),diff=m=>[-2,-1,0,1,2].forEach(i=>box(14,8,1.8,rx-4,-11,i*W*.17,m)),
   ailes=m=>wx.forEach((x,i)=>S2.forEach(q=>{const r=B.w[i],o=add3(new THREE.TorusGeometry(r+4.5,4.5,8,16,Math.PI),m,x,r-17,q*(W/2+4));o.scale.z=2.1})),
   buffle=m=>{[-7,3,13].forEach(y=>{const o=cyl(2.2,2.2,W*(y>10?.55:.86),m,fx3+7,y,0,8);o.rotation.x=Math.PI/2});S2.forEach(q=>box(3.5,24,3.5,fx3+6,2,q*W*.27,m))},
   moust=(m,m2)=>S2.forEach(q=>[0,1].forEach(i=>{const o=box(20,2,18,fx3-16,-7+i*9,q*(W/2+7-i*2),i?m:m2);o.rotation.set(q*-.22,0,.2)})),
   pots=m=>S2.forEach(q=>{for(let i=0;i<3;i++){const o=cyl(2.3,2.3,13,m,mx+8-i*9,-2,q*(W/2+4),8);o.rotation.x=q*.9}const o=cyl(3.2,3.2,lg*.9,m,mx-4,-9,q*(W/2+7),10);o.rotation.z=Math.PI/2}),
   bav=m=>wx.forEach((x,i)=>S2.forEach(q=>box(2,17,17,x-B.w[i]-4,-7,q*(W/2+2),m))),plaq=m=>S2.forEach(q=>[-1,0,1].forEach(i=>box(lg/3-1.5,15,4,mx+i*lg/3,0,q*(W/2+1.5),m))),chocs=m=>{tube(3.6,W+10,m,fx3+5,-6,0);tube(3.6,W+10,m,ar-5,-4,0)};
  if(kt.k===1){lameAv(dark);jupes(paint);diff(dark)}else if(kt.k===2)ailes(paint);else if(kt.k===3)buffle(mat(0xaeb9c6,{metalness:.7}));
  else if(kt.k===4){moust(gold,dark);S2.forEach(q=>{box(lg,9,5,mx,-9,q*(W/2+4),dark);box(lg,1.6,6,mx,-5,q*(W/2+4.5),gold)});box(14,2.5,W+18,fx3-3,-14,0,gold)}
  const vk=vari('k',kt.k);if(vk){const m=teint(vk);[()=>{lameAv(m);jupes(m)},()=>{ailes(m);lameAv(dark)},()=>{lameAv(m);moust(m,m);diff(m)},()=>{bav(m);jupes(dark);tube(2.4,W*.7,m,fx3+6,0,0)},()=>{ailes(m);buffle(m)},()=>{pots(m);tube(3,W*.8,m,fx3+5,-5,0)},()=>{plaq(m);buffle(dark)},()=>{chocs(m);jupes(m)},
    ()=>{const b=new THREE.MeshBasicMaterial({color:vk.c==='eq'?X.col:vk.c==='or'?0xffc23a:vk.c===0x1c2430?0x8b5cff:vk.c});S2.forEach(q=>{box(lg,2.4,3,mx,-12,q*(W/2+4),b);box(lg*.8,1.6,2,mx,0,q*(W/2+1),b)});box(3,2.4,W*.9,fx3+2,-10,0,b);box(3,2.4,W*.8,ar-2,-8,0,b)},()=>{ailes(m);lameAv(dark);moust(m,dark);diff(m);pots(gold)}][vk.s]()}
  // toit
  const ry=ty-3.5,rm=(tx0+tx1)/2;
  if(kt.o===1){box(24,8,22,rm,ry+3,0,paint);box(2,5,17,rm+12.5,ry+3.5,0,dark)}
  else if(kt.o===2){box(5,3,W*.62,tx1-4,ry+1,0,dark);const m=new THREE.MeshBasicMaterial({color:0xfff3c4});[-1.5,-.5,.5,1.5].forEach(i=>{const z=i*W*.15,a=cyl(5,4,6,dark,tx1-3,ry+6,z),b=cyl(4,4,1.5,m,tx1+.8,ry+6,z);a.rotation.z=b.rotation.z=-Math.PI/2})}
  else if(kt.o===3){const s=new THREE.Shape();s.moveTo(-15,0);s.lineTo(13,0);s.quadraticCurveTo(-3,6,-17,23);s.quadraticCurveTo(-12,9,-15,0);const g=new THREE.ExtrudeGeometry(s,{depth:3,bevelEnabled:false});g.translate(0,0,-1.5);add3(g,paint,rm,ry-1,0)}
  else if(kt.o===4){cyl(.9,.9,44,dark,tx0+3,ry+20,W*.2,6);const m=mat(X.col,{emissive:X.col,emissiveIntensity:.35,side:THREE.DoubleSide});box(24,14,1,tx0-9,ry+34,W*.2,m)}
  else if(kt.o===5)S2.forEach(s=>{const z=s*W*.33,a=cyl(7.5,6,36,mat(0x3b4653,{metalness:.8}),rm-6,ry+3,z),b=cyl(8.2,8.2,4,gold,rm+12,ry+3,z),c=cyl(4.5,4.5,2,new THREE.MeshBasicMaterial({color:0x66d9ff}),rm-24.5,ry+3,z);[a,b,c].forEach(o=>{o.rotation.z=-Math.PI/2})});
  const vo=vari('o',kt.o);if(vo){const m=teint(vo),n=vo.s,L=tx1-tx0;
    if(n===0){S2.forEach(q=>{const o=cyl(1.8,1.8,L+10,m,rm,ry+5,q*W*.27,8);o.rotation.z=Math.PI/2});[-.3,.3].forEach(q=>tube(1.6,W*.62,m,rm+q*L,ry+6,0))}
    else if(n===1){const o=cyl(8,8,L+16,m,rm,ry+7,0,18);o.rotation.z=Math.PI/2;o.scale.z=1.9;box(L,3,W*.36,rm,ry,0,dark)}
    else if(n===2){box(10,3,W*.62,rm,ry+1,0,dark);S2.forEach((q,i)=>{const c=vo.c==='eq'?X.col:vo.c==='or'?0xffc23a:vo.c===0x1c2430?0x8b5cff:vo.c;const o=add3(new THREE.SphereGeometry(6.5,14,8,0,Math.PI*2,0,Math.PI/2),new THREE.MeshBasicMaterial({color:c}),rm,ry+2.5,q*W*.2);o.scale.y=1.4})}
    else if(n===3)S2.forEach(q=>{const o=cyl(.8,.8,34,dark,tx0,ry+15,q*W*.24,6);o.rotation.z=.25;add3(new THREE.SphereGeometry(3.6,12,8),m,tx0-4.2,ry+31.5,q*W*.24)});
    else if(n===4)for(let i=0;i<6;i++){const h=20-Math.abs(i-2)*3.4,o=add3(new THREE.ConeGeometry(4,h,4),m,rm+L*.5-i*L*.2,ry+h/2-1,0);o.rotation.z=.35;o.scale.z=.45}
    else if(n===5)S2.forEach(q=>{const o=add3(new THREE.ConeGeometry(4.6,26,12),m,tx1-6,ry+9,q*W*.27);o.rotation.set(q*.55,0,-.35)});
    else if(n===6){const o=cyl(14,12.5,7,m,rm,ry+3,0,20);for(let i=0;i<7;i++){const a=i/7*Math.PI*2;add3(new THREE.ConeGeometry(3.6,11,6),m,rm+Math.cos(a)*11.5,ry+11,Math.sin(a)*11.5)}}
    else if(n===7){cyl(1.6,2.4,14,dark,rm,ry+6,0,8);[0,1].forEach(i=>{const o=box(52,1.6,6,rm,ry+13.5,0,m);o.rotation.set(.12,.5+i*Math.PI/2,0)});add3(new THREE.SphereGeometry(3.2,10,8),dark,rm,ry+14.5,0)}
    else if(n===8)S2.forEach(q=>{box(15,18,W*.28,rm,ry+8,q*W*.19,m);[[-4,3.6],[4.5,5]].forEach(p=>{const o=cyl(p[1],p[1],1.4,dark,rm+7.8,ry+8-p[0],q*W*.19,14);o.rotation.z=Math.PI/2})});
    else S2.forEach(q=>{cyl(3.6,3.6,32,m,tx0+2,ry+12,q*W*.3,12);cyl(4.6,4,5,dark,tx0+2,ry+29,q*W*.3,12)})}
  // motif : posé sur le capot, de la base du pare-brise jusqu'au nez
  const haut=x=>{let y=-99;const b=B.b;for(let i=0;i<b.length;i++){const p=b[i],q=b[(i+1)%b.length],a=Math.min(p[0],q[0]),z=Math.max(p[0],q[0]);if(x>=a&&x<=z&&z>a)y=Math.max(y,p[1]+(q[1]-p[1])*(x-p[0])/(q[0]-p[0]))}return y-8+3.7};
  const x0=top[top.length-1][0]+3,x1=fx3-12,capot=(a,b,w,z,m)=>{const p=haut(a),q=haut(b);box(Math.hypot(b-a,q-p),1.4,w,(a+b)/2,(p+q)/2,z,m).rotation.z=Math.atan2(q-p,b-a)},N=4,at=i=>x0+(x1-x0)*i/N;
  const bande=(w,z,m)=>{for(let i=0;i<N;i++)capot(at(i),at(i+1),w,z,m);box(tx1-tx0-2,1.2,w,rm,ry-.2,z,m)};
  if(kt.m===1)S2.forEach(s=>bande(W*.1,s*W*.12,white));
  else if(kt.m===2){const n=5,w=W*.72/n;for(let i=0;i<N;i++)for(let j=0;j<n;j++)capot(at(i),at(i+1),w,(j-2)*w,(i+j)%2?dark:white)}
  else if(vari('m',kt.m)){const v=vari('m',kt.m),m=v.c===0xf4f7fb?white:teint(v),n=v.s,pas=(k,f)=>{for(let i=0;i<k;i++)f(x0+(x1-x0)*i/k,x0+(x1-x0)*(i+1)/k,i)};
    if(n===0)bande(W*.34,0,m);else if(n===1)[-1,0,1].forEach(q=>bande(W*.09,q*W*.2,m));else if(n===2){bande(W*.2,W*.17,m);bande(W*.05,-W*.01,m)}
    else if(n===3)pas(9,(a,b,i)=>S2.forEach(q=>capot(a,b,W*.17,q*W*(.05+i*.028),m)));else if(n===4)pas(9,(a,b,i)=>i%2||capot(a,b,W*.74,0,m));
    else if(n===5){S2.forEach(q=>bande(W*.07,q*W*.2,m));pas(9,(a,b,i)=>i%2&&capot(a,b,W*.36,0,m))}
    else if(n===6)pas(5,(a,b,i)=>{for(let j=-2;j<3;j++){const p=haut((a+b)/2);cyl(W*.05,W*.05,1.6,m,(a+b)/2,p,(j+(i%2?.5:0)-(i%2&&j===2?2.5:0))*W*.16,12)}});
    else if(n===7)pas(8,(a,b,i)=>{for(let j=0;j<8;j++)(i+j)%2||capot(a,b,W*.09,(j-3.5)*W*.09,m)});
    else if(n===8)pas(10,(a,b,i)=>S2.forEach(q=>capot(a,b,W*.1,q*W*(.32-i*.071),m)));
    else{S2.forEach(q=>capot(x0,x1,W*.05,q*W*.34,m));pas(12,(a,b,i)=>(i===0||i===11)&&capot(a,b,W*.7,0,m))}}
  else if(kt.m===4||kt.m===5){const m=kt.m===5?gold:white;S2.forEach(s=>{const z=s*(W/2+.6),l=wx[0]-wx[1]-2*rf+6,x=(wx[0]+wx[1])/2;box(l,3,1.4,x,1.5,z,m);box(l*.8,1.6,1.4,x,-2.5,z,m)});if(kt.m===5)S2.forEach(s=>bande(W*.07,s*W*.1,gold))}
}
function jante(j,r,mat,col,gold){   // une jante, tournée vers l'axe z
  const v=vari('j',j);if(v)j=9;const G=new THREE.Group(),put=(g,m,x,y,a)=>{const o=new THREE.Mesh(g,m);o.position.set(x||0,y||0,0);o.rotation.z=a||0;G.add(o);return o},vc=v&&(v.c==='eq'?col:v.c),m=v&&v.c!=='or'?mat(vc,{metalness:.15,emissive:vc,emissiveIntensity:.3}):j===4||v?gold:mat(j===5?0x2a3648:0xdfe7ef,{metalness:.2,emissive:j===5?0x101822:0xdfe7ef,emissiveIntensity:.22}),disc=(q,h,n)=>{const o=put(new THREE.CylinderGeometry(r*q,r*q,h,n),m);o.rotation.x=Math.PI/2};
  if(v){const n=v.s,[nb,l,p]=[[3,.36,0],[4,.27,0],[6,.19,0],[8,.15,0],[10,.11,0],[7,.17,.75],[20,.04,0],[14,.075,.6],[10,.1,0],[0,0,0]][n];
    for(let i=0;i<nb;i++){const a=(n===8?((i>>1)/5+(i%2?.034:-.034)):i/nb)*Math.PI*2;put(new THREE.BoxGeometry(r*.72,r*l,16.6),m,Math.cos(a)*r*.4,Math.sin(a)*r*.4,a+p)}
    if(n===9){disc(.8,16.2,28);const d=new THREE.MeshBasicMaterial({color:0x0b1018});for(let i=0;i<8;i++){const a=i/8*Math.PI*2,o=put(new THREE.CylinderGeometry(r*.12,r*.12,16.8,12),d,Math.cos(a)*r*.52,Math.sin(a)*r*.52);o.rotation.x=Math.PI/2}}else disc(n%3?.18:.26,17.4,14);
    put(new THREE.TorusGeometry(r*.76,r*.08,8,28),m).scale.z=10/(r*.08)}
  else if(j===3)disc(.8,16.5,28);
  else{const n={1:5,2:11,4:7,5:3}[j],w={1:.24,2:.09,4:.16,5:.3}[j];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;put(new THREE.BoxGeometry(r*.7,r*w,16.6),m,Math.cos(a)*r*.4,Math.sin(a)*r*.4,a+(j===2?.45:0))}disc(.2,17.4,12);
    put(new THREE.TorusGeometry(r*.76,r*(j===5?.11:.08),8,28),j===5?new THREE.MeshBasicMaterial({color:col}):m).scale.z=10/(r*(j===5?.11:.08))}
  return G;
}

// ----- page -----
let atc='a',atv=-1;   // genre affiché ; couleur des variantes, -1 pour les classiques
const IMG=new Map();let imR=null;
const phId=(k,i)=>[k,i,S.sk[ply],S.cl[ply]].join();
setInterval(()=>{if(!menuOpen)return;const e=document.querySelector('#menu .ph');if(!e)return;const[k,i]=e.dataset.ph.split(',');e.outerHTML=photo(k,+i)||atDes(k,+i)},25);   // une image à la fois : le menu reste fluide
function photo(k,i){   // image 3D d'une pièce montée sur la voiture du joueur
  if(!R3D||!ren)return '';const sk=S.sk[ply],id=phId(k,i);if(IMG.has(id))return IMG.get(id);if(IMG.size>240)IMG.clear();
  try{
    const w=224,h=140;if(!imR){const c=document.createElement('canvas');c.width=w;c.height=h;const s=new THREE.Scene();s.add(new THREE.HemisphereLight(0xffffff,0x5a7090,.8));const l=new THREE.DirectionalLight(0xffffff,.62);l.position.set(120,220,160);s.add(l);imR={c,x:c.getContext('2d'),s,t:new THREE.WebGLRenderTarget(w,h),cam:new THREE.PerspectiveCamera(30,w/h,1,2000),b:new Uint8Array(w*h*4),cc:new THREE.Color()};imR.t.texture.encoding=ren.outputEncoding}
    const r=imR,m=buildCar(PAL[S.cl[ply]],sk,Object.assign({},KT0,{[k]:i})),p={a:[-190,120,175,-28,16],j:[45,12,205,1,-3],k:[215,60,190,6,-2],o:[120,95,190,2,30],m:[190,190,70,4,4],f:[160,120,210,0,8]}[k];m.userData.fl.visible=m.userData.gl.visible=false;r.s.add(m);
    r.cam.fov=k==='j'?26:k==='f'||k==='k'?24:k==='o'?31:k==='m'?32:28;r.cam.updateProjectionMatrix();r.cam.position.set(p[0],p[1],p[2]);r.cam.lookAt(p[3],p[4],0);const a=ren.getClearAlpha();ren.getClearColor(r.cc);ren.setRenderTarget(r.t);ren.setClearColor(0,0);ren.clear();ren.render(r.s,r.cam);ren.readRenderTargetPixels(r.t,0,0,w,h,r.b);ren.setRenderTarget(null);ren.setClearColor(r.cc,a);
    r.s.remove(m);m.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});const d=r.x.createImageData(w,h);for(let y=0;y<h;y++)d.data.set(r.b.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);r.x.putImageData(d,0,0);const u=`<img alt='' src='${r.c.toDataURL()}'>`;IMG.set(id,u);return u;
  }catch(e){ren.setRenderTarget(null);return ''}
}
const atDispo=(k,i)=>own(k,i)||!!inShop(k,i)||!PORTAIL&&!!(CATL&&inPack(k,i)&&CATL.packs[inPack(k,i).p]);
function atSw(k,i){   // petite image d'une pièce
  if(k==='v')return `<i class='mo'>${PRF[i][1]}</i>`;if(k==='z')return `<i class='mo'>📐</i>`;return IMG.get(phId(k,i))||(R3D?`<i class='ph' data-ph='${k},${i}'></i>`:atDes(k,i));
}
function atDes(k,i){   // dessin simple, sans 3D
  if(i>=VB[k])return `<i class='mo'>${ATK[k][2]}</i>`;
  if(k==='f')return `<i style='background:${['radial-gradient(circle at 30% 25%,#fff,C 45%)','C','linear-gradient(115deg,C,#fff9 45%,C 60%,#0006)','linear-gradient(115deg,C,#ff9be0,#8ff0ff,C)'][i].replace(/C/g,PAL[S.cl[ply]])}'></i>`;
  if(k==='m')return `<i style='background:${['linear-gradient(90deg,C 38%,#fff 0 62%,C 0)','linear-gradient(90deg,C 30%,#fff 0 42%,C 0 58%,#fff 0 70%,C 0)','repeating-conic-gradient(#fff 0 25%,#141a24 0 50%) 0 0/22px 22px','C','linear-gradient(C 40%,#fff 0 58%,C 0 66%,#fff 0 72%,C 0)','linear-gradient(90deg,C 32%,#ffcf4a 0 42%,C 0 58%,#ffcf4a 0 68%,C 0)'][i].replace(/C/g,PAL[S.cl[ply]])}'></i>`;
  if(k==='j'){const n=[6,5,11,0,7,3][i],c=i===4?'#ffcf4a':i===5?PAL[S.cl[ply]]:'#cfd8e2';return `<svg viewBox='-30 -30 60 60'><circle r='28' fill='#0b1018'/>${i===3?`<circle r='21' fill='${c}'/>`:`<circle r='20' fill='none' stroke='${c}' stroke-width='3'/>`+Array.from({length:n},(_,q)=>`<path d='M0 0V-19' stroke='${c}' stroke-width='${i===2?2.4:5}' transform='rotate(${q*360/n})'/>`).join('')}<circle r='5' fill='#fff'/></svg>`}
  const B=BODY[S.sk[ply]],c='#ffe08a',tp=B.c[1],t2=B.c[2],y=58-tp[1],X=Math.min(...B.b.map(q=>q[0])),d=58-Math.max(...B.b.filter(q=>q[0]<-35).map(q=>q[1])),F=Math.max(...B.b.map(q=>q[0])),p=(d,w)=>`<path d='${d}' stroke='${c}' stroke-width='${w||4}' fill='none' stroke-linecap='round'/>`,m=(tp[0]+t2[0])/2;
  const o={a:['','',p(`M${X} ${d-22}H${X+20}M${X+10} ${d-20}V${d}`),p(`M${X} ${d-20}H${X+20}M${X+2} ${d-9}H${X+20}M${X+11} ${d-18}V${d}`),p(`M${X} ${d-8}L${X+16} ${d}`,6),p(`M${X-2} ${d-26}L${X+18} ${d}M${X-2} ${d-26}H${X+8}`,5)],k:['',p(`M${F-14} 70H${F+4}M-14 68H18`),[-36,38].map((x,j)=>`<circle cx='${x}' cy='${72-B.w[j]*.7}' r='${B.w[j]+3}' fill='none' stroke='${c}' stroke-width='5'/>`).join(''),p(`M${F+5} 44V68M${F} 50H${F+5}M${F} 62H${F+5}`),p(`M${F-18} 58L${F+2} 54M${F-18} 68H${F+4}M-14 66H18`)],o:['',`<rect x='${m-10}' y='${y-8}' width='20' height='8' rx='3' fill='${c}'/>`,[-8,0,8].map(q=>`<circle cx='${m+q}' cy='${y-5}' r='4' fill='${c}'/>`).join(''),`<path d='M${m+12} ${y}Q${m-4} ${y-5} ${m-14} ${y-20}L${m-12} ${y}Z' fill='${c}'/>`,p(`M${m} ${y}V${y-28}`,2)+`<rect x='${m-20}' y='${y-28}' width='20' height='11' fill='${c}'/>`,`<rect x='${m-20}' y='${y-9}' width='34' height='9' rx='4' fill='${c}'/>`]}[k][i];
  return carSvg(S.sk[ply]).replace("viewBox='-74 0 148 82'","viewBox='-80 -12 160 94'").replace('</svg>',o+'</svg>');
}
function atCarte(k,i){
  const q=inShop(k,i),o=own(k,i),on=o&&S.kt[ply][k]===i,id=k+i;
  return `<button data-at='${k},${i}' class='it ${on?'on':''} ${!o&&(!q||ECO.c<q.p)?'no':''}'>${atSw(k,i)}<b>${itName(k,i)}</b>${o?`<em>${on?'✓ '+Z('Monté','Fitted'):Z('Monter','Fit')}</em>`:!q?'<em>💎 Premium</em>':arm===id?`<em class='ar'>${Z('Confirmer ?','Confirm?')}</em>`:coin(q.p)}</button>`;
}
function pAtelier(){
  const pk=p=>!PORTAIL&&(PRM.packs.includes(p)||CATL&&CATL.packs[p]);
  const h=`<div class='hd'><h2 class='tt'>${Z('Atelier','Workshop')}</h2>${coin(ECO.c)}</div>${S.loc===2&&atc!=='v'?chips('ply',ply,[[0,T('p1')],[1,T('p2').split(' /')[0]]]):''}<div class='ch cat'>${[...Object.keys(ATK).map(k=>[k,ATK[k][2]+' '+Z(...ATK[k])]),['z','📐 '+Z('Forme','Shape')],['v','⚡ '+Z('Performances','Performance')]].map(([k,t])=>`<button data-ac='${k}' class='${atc===k?'on':''}'>${t}</button>`).join('')}</div>`;
  if(atc==='v'){
    const all=PRM.packs.includes('performance');
    return h+`<div class='pfs'>${PRF.map((p,j)=>{const l=upL(j),m=l>=5,x=PRX[l],e=n=>p[5]+' '+p[4]*n+' %';return `<button data-up='${j}' class='pfr ${m?'mx':''} ${!m&&ECO.c<x?'no':''}'><i>${p[1]}</i><span><b>${Z(p[2],p[3])}</b><u>${[1,2,3,4,5].map(n=>`<s class='${n<=l?'y':''}'></s>`).join('')}</u><small>${l?e(l):Z('D’origine','Stock')}${m?'':' → '+e(l+1)}</small></span>${m?`<em>✓ Max</em>`:arm==='up'+j?`<em class='ar'>${Z('Confirmer ?','Confirm?')}</em>`:coin(x)}</button>`}).join('')}</div>
    ${!all&&pk('performance')?`<button data-prem='performance' class='py'>💎 ${Z('Tout au maximum','Max everything')} · ${eur(CATL.packs.performance)}</button>`:''}
    <div class='ch'><button data-pfo='1' class='${S.pf?'on':''}'>${Z('Améliorations actives','Upgrades on')}</button><button data-pfo='0' class='${S.pf?'':'on'}'>${Z('Voiture d’origine','Stock car')}</button></div>
    <p>${Z('Elles comptent contre l’ordinateur et à deux sur le même écran, où elles valent pour les deux joueurs. Quand elles atteignent le niveau 3 en moyenne, un robot adverse reçoit un turbo qui se recharge, sauf en Débutant et Amateur. En ligne et dans le défi de la semaine, toutes les voitures sont identiques : on ne peut pas y acheter la victoire.','They count against the computer and in split screen, where both players get them. Once they average level 3, one opposing bot gets recharging boost, except on the two easiest levels. Online and in the weekly challenge all cars are identical: you cannot buy a win there.')}</p>`;
  }
  if(atc==='z'){
    const o=own('z',1),q=inShop('z',1);
    return h+`${o?FRM.map(([k,f,e])=>`<label class='ln'><span>${Z(f,e)}</span><input id='fz${k}' data-fz='${k}' type='range' min='-10' max='10' step='1' value='${S.kt[ply][k]}'></label>`).join('')+`<button data-fzr='1' style='margin-top:12px'>${Z('Remettre la forme d’origine','Reset shape')}</button>`:`<div class='its'>${atCarte('z',1)}</div>`}
    <p>${Z('Allonge, élargis, abaisse ta voiture et change la taille des roues. Seule l’apparence change : la voiture touche le ballon exactement comme avant.','Stretch, widen or lower your car and change the wheel size. Only the look changes: the car hits the ball exactly as before.')}</p>`;
  }
  return h+`<div class='ch vc'>${[[-1,Z('Classiques','Classics')],...VCK[atc].map((c,i)=>[i,(atc==='f'?Z('Toit ','Roof: '):'')+Z(VC[c][0],VC[c][1]).toLowerCase(),VC[c][2]])].map(([v,t,c])=>`<button data-av='${v}' class='${atv===v?'on':''}'>${c===undefined?'':`<i style='background:${c==='eq'?PAL[S.cl[ply]]:c==='or'?'#ffc23a':'#'+c.toString(16).padStart(6,'0')}'></i>`}${t}</button>`).join('')}</div><div class='its'>${(atv<0?Array.from({length:VB[atc]},(_,i)=>i).filter(i=>atDispo(atc,i)):Array.from({length:10},(_,q)=>VB[atc]+q*5+atv)).map(i=>atCarte(atc,i)).join('')}</div><p>${Z('Passe sur une pièce pour l’essayer sur ta voiture. La carrosserie change seulement l’apparence.','Hover over a part to try it on your car. Bodywork only changes the look.')}</p>`;
}
const paie=(p,f)=>{if(ECO.c<p)return showReactionToast(Z('Il te manque ','You need ')+nf(p-ECO.c)+Z(' pièces',' more coins')),false;ECO.c-=p;f();eco();tone(780,.18,'triangle',.2,sg,1560);return true};
function versPack(p){prSel=PRM.packs.includes(p)?null:p;prCk.a=prCk.b=false;cat='p';openMenu(8);const e=$('menu').querySelector('.pk.'+p);if(e){e.scrollIntoView({block:'center'});const b=e.querySelector('button');if(b)b.focus({preventScroll:true})}}
function atClic(d,k){   // renvoie true si le clic est pour l'atelier
  if(d.av){atv=+d.av;menu();return true}
  if(d.ac){atc=d.ac;$('menu').scrollTop=0;pvK='';preview(null);menu();return true}
  if(d.prem){versPack(d.prem);return true}
  if(d.pfo){S.pf=+d.pfo;sv();menu();return true}
  if(d.fzr){for(const[q]of FRM)S.kt[ply][q]=0;sv();look();tenueEnv();pvK='';menu();return true}
  if(d.up){const j=+d.up,l=upL(j);if(l<5){if(ECO.c<PRX[l]||k==='up'+j)paie(PRX[l],()=>{ECO.up[j]=l+1});else arm='up'+j}menu();return true}
  if(d.at){const[a,b]=d.at.split(','),i=+b,q=inShop(a,i);if(own(a,i))equip(a,i);else if(!q){versPack(inPack(a,i).p);return true}else if(ECO.c<q.p||k===a+i)paie(q.p,()=>{ECO.buy.push(a+i);equip(a,i)});else arm=a+i;menu();return true}
  return false;
}
