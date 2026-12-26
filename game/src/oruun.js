/* ---------- v0.61 (the director, 23 Dec: the demigods ARE his children): Oruun fights with everything they fought you with, woven together.
   One great move ("weave") every few turns, always warned the turn before. c.omen={k:'god',parts:[{k,t:[[x,z]..]}],quiet?} lands at the start
   of his next turn; some weaves have a second half that is warned as the first one lands.
     stage 1, the sleeper    lull   the dream closes over the whole bed; only the quiet stars are safe
     stage 2, the blade      bell   Aldous's bell on you, Brakka's thorns where it fell, then the Twin's echo of it on you again; the Rust Knight's guard while it hangs
     stage 3, bow and spit   flood  Hob's water rises, Silk's thread slows you, Skarn's lightning runs through the water; then it spills outward, and Corve sights on you
     stage 4, the spell      glass  Gorm cracks the floor through you, Nhal mirrors the cracks, Cinder's fire fills them, and Vessa's dust carries him elsewhere;
                                    then glass together with bell, then glass together with flood
   There is always at least one safe tile you can reach. */
const WEAVE={
 lull:{chip:'Lullaby',tell:'quiet!',say:'<span class="bad">The whole lake breathes in.</span> The dream closes over his bed: only the quiet stars are safe.'},
 bell:{chip:'Echoing bell',tell:'four voices!',say:'<span class="bad">Aldous\'s bell swings out of the dark over you</span>, and he waits behind the Rust Knight\'s guard. Where it lands, Brakka\'s thorns. And then the Twin says it again.'},
 echo:{chip:'The echo',tell:'...again!',say:'<span class="bad">The Twin says it back:</span> the bell is over you again.'},
 flood:{chip:'Drowned storm',tell:'the water rises!',say:'<span class="bad">Hob\'s water comes up through the stones</span> and Silk\'s thread is round your ankles: 1 move less. Skarn is already gathering. Get out of the water.'},
 spill:{chip:'The storm spills',tell:'it spreads!',say:'<span class="bad">The water spills outward</span>, and Corve has sighted on you. The ground it left is dry: go back in.'},
 glass:{chip:'Burning glass',tell:'the floor cracks!',say:'<span class="bad">Gorm\'s roots crack the floor under you</span>, Nhal shows the cracks their mirror, and Cinder\'s fire is coming up through all of them.'}};
const WEAVES=[null,['lull'],['bell'],['flood'],['glass'],['glass','bell'],['glass','flood']];
const GODEVERY=[0,3,2,2,1]; // turns between weaves, by stage
const WAKEATK=4; // he hits harder each time he wakes a little further
const godTile=(x,z)=>{const c=S.c;return inArena(x,z)||x===c.hx&&z===c.hz||x===c.fx&&z===c.fz;};
const godAll=ok=>{const c=S.c,t=[];for(let z=c.az-c.ar;z<=c.az+c.ar;z++)for(let x=c.ax-c.ar;x<=c.ax+c.ar;x++)if(godTile(x,z)&&ok(x,z))t.push([x,z]);return t;};
function godReach(){ // where you can stand when it lands: this turn's steps, less Silk's thread
  const c=S.c,mv=Math.max(1,cMove()-(c.legs||0)),d={},q=[[c.hx,c.hz]],out=[[c.hx,c.hz]];d[kAt(c.hx,c.hz)]=0;
  while(q.length){const [x,z]=q.shift(),k=kAt(x,z);if(d[k]>=mv)continue;for(const [a,b] of DIRS4){const cc=x+a,rr=z+b,n=kAt(cc,rr);if(n in d||!inArena(cc,rr)||cc===c.fx&&rr===c.fz)continue;d[n]=d[k]+1;q.push([cc,rr]);out.push([cc,rr]);}}
  return out;}
function weavePart(k,mem){const c=S.c,near=(p,r)=>godAll((x,z)=>p.some(q=>mdist(x,z,q[0],q[1])<=r)),h=[c.hx,c.hz];
  if(k==='lull'){const R=godReach().filter(p=>mdist(p[0],p[1],...h)>=2&&!fireAt(p[0],p[1])),a=R.length?R[Math.floor(Math.random()*R.length)]:h,far=godAll((x,z)=>mdist(x,z,a[0],a[1])>=5&&!(x===c.fx&&z===c.fz)),b=far.length?far[Math.floor(Math.random()*far.length)]:a;
    const quiet=near([a],0).concat(b===a?[]:near([b],1));return {k,t:godAll((x,z)=>!quiet.some(q=>q[0]===x&&q[1]===z)),quiet};}
  if(k==='bell'||k==='echo')return {k,at:h,t:godAll((x,z)=>cheb(x,z,...h)<=1)};
  if(k==='flood'){const P=[h],o=godAll((x,z)=>mdist(x,z,...h)>=3&&mdist(x,z,...h)<=5);for(let n=0;n<2&&o.length;n++){const p=o.splice(Math.floor(Math.random()*o.length),1)[0];P.push(p);}return {k,at:h,from:P,t:near(P,1)};}
  if(k==='spill'){const F=(mem&&mem.from)||[h],was=(mem&&mem.t)||[],ring=near(F,2).filter(p=>!was.some(q=>q[0]===p[0]&&q[1]===p[1])),me=near([h],1).filter(p=>!ring.some(q=>q[0]===p[0]&&q[1]===p[1])&&!was.some(q=>q[0]===p[0]&&q[1]===p[1]));return {k,at:h,t:ring.concat(me)};}
  const mx=2*c.ax-c.hx,mz=2*c.az-c.hz;return {k,at:h,t:godAll((x,z)=>x===c.hx||z===c.hz||x===mx||z===mz)};}
function weaveSet(ks,mem){const c=S.c;if(!c||c.hp<=0||S.hp<=0)return;
  if(ks.includes('flood'))c.legs=1;
  const parts=ks.map(k=>weavePart(k,mem)),hot=(x,z)=>fireAt(x,z)||parts.some(p=>p.t.some(q=>q[0]===x&&q[1]===z)),R=godReach();
  if(R.every(p=>hot(p[0],p[1]))){const L=R.filter(p=>!fireAt(p[0],p[1])),P=L.length?L:R,s=P.sort((a,b)=>mdist(b[0],b[1],c.hx,c.hz)-mdist(a[0],a[1],c.hx,c.hz))[0]; // always a way out
    parts.forEach(p=>{p.t=p.t.filter(q=>!(q[0]===s[0]&&q[1]===s[1]));});if(c.fires)c.fires=c.fires.filter(f=>!(f.c===s[0]&&f.r===s[1]));}
  c.omen={k:'god',c:c.hx,r:c.hz,parts,ks};S.flags.weaves=(S.flags.weaves||0)+1;
  if(ks.includes('bell'))c.brace=4;
  fxT+=260;fx('weave','foe',{ks,t:[].concat(...parts.map(p=>p.t))});fxT+=420;ks.forEach(k=>c.log.push(WEAVE[k].say));}
const weaveHits=(o,x,z)=>o.parts.some(p=>p.t.some(q=>q[0]===x&&q[1]===z));
function weaveFall(o){const c=S.c,hits=o.parts.filter(p=>p.t.some(q=>q[0]===c.hx&&q[1]===c.hz));let next=[],mem=null;
  c.brace=0;
  for(const p of o.parts){fx('weavefall','foe',{k:p.k,t:p.t,at:p.at,from:p.from});fxT+=p===o.parts[0]?460:260;
    if(p.k==='bell'||p.k==='glass'){const kind=p.k==='bell'?'thorn':'fire';for(const [x,z] of p.t){if(x===c.fx&&z===c.fz)continue;c.fires=(c.fires||[]).filter(f=>!(f.c===x&&f.r===z));c.fires.push({c:x,r:z,n:3,k:kind});}}
    if(p.k==='bell')next.push('echo');if(p.k==='flood'){next.push('spill');mem=p;}}
  if(hits.length){const d=Math.max(4,Math.round((c.atk+12+5*(hits.length-1))*(c.guard?.6:1))-S.def),k=hits[0].k;S.hp-=d;c.scorch=true;S.flags.woven=(S.flags.woven||0)+1;fx('hit','hero',d);fxT+=220;
    c.log.push('<span class="bad">'+({lull:'The dream closes over you',bell:'The bell comes down on you',echo:'The echo comes down on you',flood:'The lightning finds you in the water',spill:'The storm finds you',glass:'The fire comes up under you'})[k]+'</span> for '+d+(c.guard?' through your guard.':'.'));
    if(hits.some(p=>p.k==='glass')){c.pburn=Math.max(c.pburn,2);c.log.push('You are burning.');}
    if(hits.some(p=>p.k==='spill')&&!worn('weavershawl')){c.pinned=Math.max(c.pinned,2);c.log.push('Corve\'s arrow has you by the boot: no style change next turn.');}
    if(hits.some(p=>p.k==='lull')){c.legs=1;c.log.push('Half asleep: 1 move less.');}}
  else c.log.push('<span class="gold">It lands where you were not.</span>');
  if(S.hp<=0)return;
  if(o.ks.includes('glass')){const L=godAll((x,z)=>inArena(x,z)&&!fireAt(x,z)&&!(x===c.hx&&z===c.hz)&&mdist(x,z,c.hx,c.hz)>=2&&mdist(x,z,c.hx,c.hz)<=4&&mdist(x,z,c.fx,c.fz)>=3);
    if(L.length){const p=L[Math.floor(Math.random()*L.length)];fx('dust','foe');c.fx=p[0];c.fz=p[1];fxT+=260;fx('dust','foe');c.log.push('He goes out like Vessa, in a breath of dust, and steps out of it somewhere else.');}}
  if(next.length)c.nextW={ks:next,mem};}
function godTurn(){ // the end of each of his turns
  const c=S.c;if(!c||!EN[c.key].boss||!c.arena||c.hp<=0||S.hp<=0)return;
  if(c.omen)return;
  if(c.nextW){const n=c.nextW;c.nextW=null;weaveSet(n.ks,n.mem);return;}
  const ph=c.phase||1;c.gt=(c.gt||0)+1;if(c.gph!==ph){c.gph=ph;c.gt=99;}
  if(c.gt<GODEVERY[ph]||ph===1&&c.rounds<1)return;c.gt=0;
  let ks=WEAVES[ph];if(ph===4){c.g4=(c.g4||0)+1;ks=WEAVES[c.g4===1?4:c.g4%2?6:5];}
  weaveSet(ks);}
const weaveChip=()=>{const c=S.c,o=c&&c.omen;if(!o||o.k!=='god')return null;const in_=weaveHits(o,c.hx,c.hz);
  return [o.ks.map((k,i)=>i?{bell:'bell',flood:'storm'}[k]:WEAVE[k].chip).join(' + ')+': '+(o.ks[0]==='lull'?(in_?'reach a quiet star':'stay on the star'):in_?'leave the red':'keep off the red'),'b'];};

/* ---------- v0.74 (review 4 plan item 3, answer 96): the last seals. A building game kept the Stir near Waking all game and the last seals were the
   calmest part (it peaked at seals 3 to 6, then the Hearth won). From the ninth broken seal he is close to the surface: the dawn cannot push the
   Stir below 5 a seal (45, 50, 55, 60; on Gentle and Nightmare by the tide), and each seal shakes him a little harder (+6, rising to +12 at the
   last). Only the dawn is held: the shrine, a candle and the villagers' choices still lower it. Shown as hatched ground on the Stir bar. */
const HELD={from:9,per:5};
const stirHeld=()=>S&&S.cleared&&sealsDone()>=HELD.from?Math.round(sealsDone()*HELD.per*dif().tide):0;
const sealRise=n=>Math.max(1,Math.round((STIRR.seal+Math.floor(n/2))*dif().tide));
const heldBar=i=>{const h=stirHeld();return h>i*20?'<u style="width:'+Math.min(100,(h-i*20)*5)+'%'+(h<=(i+1)*20?';border-right:2px solid #fff6dc':'')+'"></u>':'';}; // the bright mark only where the held ground ends
