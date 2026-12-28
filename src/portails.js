// node src/portails.js : fabrique portails/foot-caisse-itch.zip et portails/foot-caisse-crazygames.zip à partir de Foot-Caisse.html.
// Ces versions n'ont ni boutique payante, ni jeu en ligne : ces deux parties ont besoin de notre serveur.
const fs=require('fs'),z=require('zlib'),R=__dirname+'/../',O=R+'portails/';
const CDN='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',une=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Introuvable ou en double : '+a);return s.replace(a,()=>b)};
function zip(f){   // format ZIP minimal, noms en ASCII
  const L=[],C=[];let p=0;for(const[n,d]of Object.entries(f)){const N=Buffer.from(n),c=z.deflateRawSync(d,{level:9}),h=Buffer.alloc(26);h.writeUInt16LE(20,0);h.writeUInt16LE(8,4);h.writeUInt16LE(33,8);h.writeUInt32LE(z.crc32(d),10);h.writeUInt32LE(c.length,14);h.writeUInt32LE(d.length,18);h.writeUInt16LE(N.length,22);
    const a=Buffer.from('504b0304','hex'),b=Buffer.alloc(14);b.writeUInt32LE(p,10);L.push(a,h,N,c);C.push(Buffer.from('504b01021400','hex'),h,b,N);p+=30+N.length+c.length}
  const c=Buffer.concat(C),e=Buffer.alloc(22),n=Object.keys(f).length;e.write('504b0506','hex');e.writeUInt16LE(n,8);e.writeUInt16LE(n,10);e.writeUInt32LE(c.length,12);e.writeUInt32LE(p,16);return Buffer.concat([...L,c,e]);
}
const jeu=fs.readFileSync(R+'Foot-Caisse.html','utf8').replace(/<!--web-->[^]*?<!--\/web-->\r?\n/,''),lic=Buffer.from(['three','bungee'].map(n=>fs.readFileSync(R+'vendor/'+n+'-LICENSE.txt','utf8')).join('\n\n----------\n\n'));
const commun={'three.min.js':fs.readFileSync(R+'vendor/three.min.js'),'licences.txt':lic};
if(/manifest\.webmanifest|og:image/.test(jeu))throw Error('Balises du site restées dans la version portail');
fs.mkdirSync(O,{recursive:true});
const itch=une(une(jeu,CDN,'three.min.js'),"const PORTAIL='';","const PORTAIL='itch';");
// CrazyGames : son kit doit être prêt avant le jeu, et la progression passe par sa sauvegarde.
let cg=une(jeu,`<script src="${CDN}"></script>`,'<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>\n<script src="three.min.js"></script>');
const i=cg.lastIndexOf('<script>'),j=cg.lastIndexOf('</script>'),js=une(cg.slice(i+8,j),"const PORTAIL='';","const PORTAIL='crazygames';").replace(/\blocalStorage\b/g,'FCMEM');
cg=cg.slice(0,i)+`<script>
(async()=>{
  window.FCMEM=localStorage;window.FCLANG='en';
  try{const K=window.CrazyGames.SDK;await Promise.race([K.init(),new Promise((_,x)=>setTimeout(()=>x(Error('kit trop lent')),8000))]);
    try{K.data.getItem('fc');window.FCMEM=K.data}catch(e){}
    try{const u=K.user.systemInfo;window.FCLANG=u.locale||'en';window.FCTAC=u.device&&u.device.type!=='desktop'}catch(e){}
  }catch(e){window.CrazyGames=null}
  const s=document.createElement('script');s.src='jeu.js';document.body.appendChild(s);
})();
</script>`+cg.slice(j+9);
cg=une(cg,'<style>@font-face','<style>#fs{display:none!important}</style>\n<style>@font-face');
for(const[n,f]of[['itch',{'index.html':Buffer.from(itch)}],['crazygames',{'index.html':Buffer.from(cg),'jeu.js':Buffer.from(js)}]]){
  const t={...f,...commun},d=O+n+'/';fs.mkdirSync(d,{recursive:true});for(const k in t)fs.writeFileSync(d+k,t[k]);const b=zip(t);fs.writeFileSync(O+'foot-caisse-'+n+'.zip',b);console.log('portails/foot-caisse-'+n+'.zip',Math.round(b.length/1024)+' Ko');
}
