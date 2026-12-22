const m=require('./sim.js');const G=m.G;const real=G.act;
const stats={};let cur=null;
G.act=function(a,v){
  const S=G.S;
  if(S.screen==='scene'&&a==='fight'){const k=G.NODES[S.scene].enemy;cur={k,hp0:S.hp,max:S.maxHp,t:0,lvl:S.lvl,stir:S.stir,pot0:S.potions};}
  real(a,v);
  if(!cur&&G.S.screen==='combat'&&G.EN[G.S.c.key].champ){const S3=G.S;cur={k:S3.c.key,champ:true,hp0:S3.hp,max:S3.maxHp,t:0,lvl:S3.lvl,stir:S3.stir,pot0:S3.potions};}
  const S2=G.S;
  if(cur&&S2.screen==='combat'){cur.t++;cur.last=S2.hp;}
  if(cur&&S2.screen!=='combat'&&S2.screen!=='scene'){
    const won=cur.champ?!S2.mobs.find(m=>m.k===cur.k).alive:S2.cleared[G.NODES.findIndex(n=>n.enemy===cur.k)]||S2.end==='win';
    const s=stats[cur.k]||(stats[cur.k]={n:0,won:0,hpLeft:0,turns:0,lvl:0,pots:0,stir:0});
    s.n++;if(won)s.won++;s.hpLeft+=won?(cur.last!==undefined?cur.last:S2.hp)/cur.max:0;s.turns+=cur.t;s.lvl+=cur.lvl;s.pots+=cur.pot0-S2.potions;s.stir+=cur.stir;cur=null;}
};
const N=+process.argv[2]||8;const ends={};
for(let i=0;i<N;i++){const r=m.run({frags:process.argv.includes('frags')});ends[r.end]=(ends[r.end]||0)+1;}
console.log(JSON.stringify(ends));
for(const k of ['vessa','hob','cinder','brakka','rust','aldous','skarn','gorm','corve','silk','nhal','twin','oruun','greywing','bloated','bramblejack','cairn','gravedigger','weaver'])if(stats[k]){const s=stats[k];
 console.log(k.padEnd(7),'fights',s.n,'won',s.won,'hp left',(100*s.hpLeft/Math.max(1,s.won)).toFixed(0)+'%','turns',(s.turns/s.n).toFixed(0),'lvl',(s.lvl/s.n).toFixed(1),'potions used',(s.pots/s.n).toFixed(1),'stir',(s.stir/s.n).toFixed(0));}
