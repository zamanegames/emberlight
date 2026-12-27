/* v0.86 (the director, 27 Dec, 13:38 and 13:47): LONG STRIDES. Outside fights one tap carries the hero up to STRIDE ordinary walks (three times as
   far as before). Nothing about the clock changes: after every ordinary walk the world takes its turn and an hour passes, as if you had tapped again.
   He stops by himself: at the goal, before he steps into a monster's senses (senseOf + 1), when one has noticed him, when he loses health,
   and whenever the walk opens a card, a scene or a fight. A tap on the map while he walks stops him after the walk he is on. He never charges by himself. */
const STRIDE=3;
let trip=null;
const tripStart=(c,r)=>{trip={c,r,L:S.L,left:STRIDE-1,hp:S.hp,go:false,news:[]};};
const tripHalt=()=>{if(trip)trip.left=0;};
const sensed=(c,r)=>S.mobs.some(m=>m.alive&&m.L===S.L&&Math.abs(m.c-c)+Math.abs(m.r-r)<=senseOf(EN[m.k])+1);
/* the part of the next walk that keeps out of every monster's senses */
function tripSafe(path){const o=[];for(const p of path){if(sensed(p[0],p[1]))break;o.push(p);}return o;}
/* called when the world has taken its turn and nothing attacked */
function tripOn(){
  const t=trip;if(!t||!t.go)return;t.go=false;
  if(S.msg&&!t.news.includes(S.msg))t.news.push(S.msg);
  const say=()=>{trip=null;const m=t.news.join(' ');if(m!==S.msg&&S.screen==='map'){S.msg=m;if(world)world.status();}};
  if(t.left<=0||S.screen!=='map'||S.L!==t.L||S.hp<t.hp||S.px===t.c&&S.pz===t.r||sensed(S.px,S.pz))return say();
  const next=()=>{if(trip!==t)return;t.left--;if(S.screen!=='map'||busy||!tapTile(t.c,t.r,t))say();};
  if(window.NOFX)next();else setTimeout(next,30);
}
/* the tiles one tap can reach beyond the first walk: only while nothing has noticed you */
function farReach(){return sensed(S.px,S.pz)?{}:bfs(S.move*STRIDE).d;}
