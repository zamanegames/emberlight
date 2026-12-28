/* ---------- v0.77 (ideas board G-3, the director 27 Dec 2026): pin a quest. The gold line on the map then leads to that quest's next step instead of the
   nearest demigod. The button sits inside an OPEN quest in the Journal, so no menu grows. S.qpin is the quest's id ('pin' alone is the Ranger's shot). A step without one place ("beat three of
   them") shows its count and no direction; a tap then opens the quest. It never points at secrets or the quiet places. Done or closed: the line is the old one again. */
function pinQ(){const id=S.qpin;if(!id)return '';const q=S.quests&&S.quests[id];if(!QUESTS[id]||!q||!questOn(id)||!(q.st>0&&q.st<9)){S.qpin='';return '';}return id;}
/* steps on foot to a tile (or beside it); far away and more when there is no way there yet */
let pinFar={};
function pinWalk(c,r){if(c===S.px&&r===S.pz)return 0;let d=1e6+mdist(c,r,S.px,S.pz);for(const [a,b] of [[0,0],...DIRS4]){const k=kAt(c+a,r+b);if(k in pinFar)d=Math.min(d,pinFar[k]+(a||b?1:0));}return d;}
/* the next step's place: {L,c,r}, or null when there is no single one; t: what the line says when there is none */
function pinSpot(id){const Q=QUESTS[id],q=S.quests[id],near=a=>a.map(p=>[pinWalk(p[0],p[1]),p]).sort((x,y)=>x[0]-y[0]).map(x=>x[1])[0],s=(p,L)=>p&&{L:L||'s',c:p[0],r:p[1]},home=()=>s([NODES[0].c,NODES[0].r]);
  if(id==='tobit'){if(thReady())return s(UNP.at);const w=THK.filter(k=>!thN(k)),o=S.mobs.filter(m=>w.includes(m.k)&&m.L==='s'),u=o.filter(m=>m.alive);return s(near((u.length?u.map(m=>[m.c,m.r]):o.map(m=>[m.hc,m.hr]))));}
  if(CHAIN[id]&&q.st===2)return s(CHAIN[id].find.at);
  if(CHAIN[id]&&q.st===3){const m=S.mobs.find(m=>m.alive&&m.k===CHAIN[id].boss.k);return s(m?[m.c,m.r]:CHAIN[id].boss.at,m&&m.L);}
  if(Q.home)return q.st===1?s(Q.home.at):home();
  if(Q.find)return s(near(Q.find.spots.filter(p=>!(q.s||[]).some(d=>String(d)===String(p)||d===Q.find.spots.indexOf(p)))));
  if(Q.protect)return home();
  if(Q.mob==='light')return s(near(BEACONS.filter((b,i)=>!(S.lit||{})[i]&&(b[2]===undefined||b[2]==='s')).map(b=>[b[0],b[1]])));
  if(Q.road&&q.st===2)return s(DOOR);
  if(Q.road&&q.st===3){const n=NODES.find(n=>n.enemy==='twin');return S.L==='s'?s(DOOR):n&&(pinWalk(n.c,n.r)<1e6||!pinStair())?{L:n.L,c:n.c,r:n.r}:s(DOOR);} // down the quarry's own stair; from another part of the deep, up first
  return null;}
function pinStair(to){const D=doorTo(S.L,to||'s');if(D)return [D.c,D.r];let b=null,bd=1e9;for(let r=LO;r<HI;r++)for(let c=LO;c<HI;c++)if('v^'.includes(mapAt(S.L,c,r)||'-')&&!doorAt(S.L,c,r)){const d=pinWalk(c,r);if(d<bd){bd=d;b=[c,r];}}return b;}
const PINNAME={bog:'The lost ring',thorn:'The woodcutter\'s boy',ghoul:'The knocking crypt',champ:'The crowned ones',quarry:'The quarrymen',lamp:'The lamplighter',tobit:'The pot that never runs dry'}; // the line on the map is short
function pinGoal(){const id=pinQ();if(!id)return null;pinFar=bfs(999).d;const Q=QUESTS[id],q=S.quests[id];let p=pinSpot(id),stair=false;
  const G={id:'pin',pin:id,L:S.L,name:PINNAME[id]||Q.name,where:''};
  if(!p){G.sub=q.n!==undefined&&Q.need>1&&q.n<Q.need?q.n+' of '+Q.need:'';return G;}
  if(p.L!==S.L){stair=true;const b=pinStair(p.L);if(!b){G.sub=p.L==='d'?'below':'above';return G;}p={L:S.L,c:b[0],r:b[1]};}
  let d=pinWalk(p.c,p.r);if(d>=1e6)d=mdist(p.c,p.r,S.px,S.pz);
  const dx=p.c-S.px,dz=p.r-S.pz,dir=(dz<-1?'N':dz>1?'S':'')+(dx>1?'E':dx<-1?'W':'');
  Object.assign(G,{c:p.c,r:p.r,d,dir});G.sub=(G.d?G.d+' '+(dir||'tiles'):'here')+(stair?' · stairs':'');return G;}
const pinKey=()=>{const id=S.qpin,q=id&&S.quests&&S.quests[id];return q?'|p'+id+q.st+','+(q.n||0)+','+(q.s||[]).length+','+S.turn+','+Object.keys(S.lit||{}).length:'';};
/* the button inside an open quest */
const qpinBtn=id=>{const q=S.quests[id];if(!(q.st>0&&q.st<9))return '';const on=S.qpin===id;return btn('qpin',id,on?'Take the pin out':'Pin it to the map',on?'The line on the map leads to this quest.':'The line on the map will lead you to its next step.',on?'w':'',false,'i_scroll');};
const pinTag=id=>S.qpin===id?'<i class="jpin" aria-label="Pinned"></i>':'';
function pinTap(id){const q=S.quests[id];if(!q||!(q.st>0&&q.st<9))return;S.qpin=S.qpin===id?'':id;goalKey='';sfx(S.qpin?'goal':'hint');}
