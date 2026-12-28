const fs=require('fs'),vm=require('vm');const ctx={console,Math,ONE:process.argv[2]===undefined?null:+process.argv[2]};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname+'/engine.js','utf8')+`
;(function(){const dt=1/120,I=o=>Object.assign({},NOIN,o),R=v=>v.map(x=>Math.round(x*100)/100);
function solo(x,z,a){setup(1,true);place(cars[0],x,z,a);cars[0].pj=false;cars[0].boost=100;ball.dead=true;return cars[0]}
let c=solo(-4000,2000,0);for(let i=0;i<360;i++)stepCar(c,I({th:1}),dt);console.log('plein gaz 3s',len(c.v)|0,R(c.p));
c=solo(-4000,2000,0);for(let i=0;i<240;i++)stepCar(c,I({th:1,b:true}),dt);console.log('boost 2s',len(c.v)|0,c.sup,c.boost|0);
c=solo(0,0,0);let m=0;for(let i=0;i<200;i++){stepCar(c,I({j:i<30}),dt);m=Math.max(m,c.p[1])}console.log('saut max',m|0,'(RL ~ 230)',c.gnd);
c=solo(0,0,0);m=0;for(let i=0;i<300;i++){stepCar(c,I({j:i<30||(i>32&&i<36)}),dt);m=Math.max(m,c.p[1])}console.log('double saut',m|0,'(RL ~ 500)',c.gnd);
c=solo(0,0,0);let log=[];for(let i=0;i<260;i++){stepCar(c,I({j:i<8||(i>12&&i<16),pi:i>10&&i<20?-1:0}),dt);if(i%26==0)log.push([c.p[1]|0,+c.u[1].toFixed(2)])}console.log('salto avant',JSON.stringify(log),len(c.v)|0,c.gnd);
c=solo(0,2000,Math.PI/2);log=[];for(let i=0;i<480;i++){stepCar(c,I({th:1,b:i<200}),dt);if(i%40==0)log.push([c.p[2]|0,c.p[1]|0,+c.u[1].toFixed(2),c.gnd?1:0])}console.log('mur',JSON.stringify(log));
c=solo(-3000,0,0);log=[];for(let i=0;i<700;i++){stepCar(c,I({th:1}),dt);if(i%70==0)log.push(R(c.p).map(Math.round))}console.log('dans le but',JSON.stringify(log));
c=solo(-3000,900,0);log=[];for(let i=0;i<700;i++){stepCar(c,I({th:1}),dt);if(i%70==0)log.push(R(c.p).map(Math.round).concat(c.gnd?1:0))}console.log('poteau',JSON.stringify(log));
setup(1,true);ball.p=[0,1000,0];ball.v=[600,0,900];ball.w=[0,0,0];let pk=[];let pv=0;for(let i=0;i<1200;i++){ballStep(ball,dt);if(pv>0&&ball.v[1]<=0)pk.push(ball.p[1]|0);pv=ball.v[1]}console.log('rebonds',pk.slice(0,6),R(ball.p),len(ball.v)|0);
let bad=0;for(let i=0;i<200000;i++){}
const N={hit:0,goal:0};HK.fx=(c,k)=>{N[k]=(N[k]||0)+1};HK.boom=()=>{N.demo=(N.demo||0)+1};
// « node src/test.js 0 » à « 3 » : un seul match, pour les lancer en parallèle
for(const [ai,n] of [[.35,1],[.7,2],[1,3],[1,1]].filter((_,i)=>ONE==null||i===ONE)){LV={ai,g:650};score=[0,0];for(const k in N)N[k]=0;let mx=0,out=0,T=0,aer=0,air=0,t0=Date.now();
 setup(n);cars.forEach(c=>c.pts=0);state='play';for(let i=0;i<120*300;i++){sim(dt,c=>bot(c,dt));mx=Math.max(mx,len(ball.v));cars.forEach(c=>{if(c.ai.aer)aer++;if(!c.gnd)air++;if(arena(...c.p).d<-20)out++});if(!ball.dead&&arena(...ball.p).d<-20)out++;if(state==='goal'){st-=dt;if(st<=0){state='play';kickoff()}}}
 console.log('match ia',ai,n+'v'+n,'score',score.join('-'),JSON.stringify(N),'vmax',mx|0,'hors',out,'aer',(aer/120)|0,'air',(air/120)|0,'ms',Date.now()-t0,cars.map(c=>[c.pts,c.g,c.a,c.s,c.sh,c.dm].join('/')).join(' '))}
})()`,ctx);
