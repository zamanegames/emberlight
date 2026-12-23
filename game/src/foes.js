/* ---------- v0.34 (weekly review 3, plan items 1, 3 and 10): smarter monsters, one behaviour at a time, and Aldous's falling bell ----------
   Loaded after people.js. logic.js calls these from foeMove, enemyAct and combat(); they live here so logic.js does not grow (review 3 Fix).

   1. Runs for its brood: a brood monster (not a champion, a story boss or a Nightmare) that drops to 30% health turns and runs for home,
      once a fight, instead of striking, two tiles at most. Never your very first monster (S.kills 0): the first fight teaches the basics. If you have not caught it by its next turn (beside it, or a net or snare on it), it gets away:
      the fight ends with nothing won and it is back with its brood, whole. A Frenzied one never runs; it turns savage instead.
   2. Aldous's falling bell (answer 79, picked by the director): in his belfry, after a plain blow, he hacks at the bell rope nearest you (within 2).
      The tiles round that rope glow red and the rope shudders; on his next turn its bell comes down there, so move out. It takes that rope
      away for good. This is on top of what he did already (once rung, he holds the rope beside you). */
const FLEE=.3;
const canFlee=()=>{const c=S.c,e=c&&EN[c.key];return !!e&&c.mob>=0&&!!e.mob&&!e.champ&&!e.qb&&c.key!=='nightmare'&&c.tr!=='frenzied'&&!nestOf()&&S.kills>0&&!c.fled&&c.hp>0&&c.hp<=c.maxHp*FLEE&&!(c.rooted>0)&&!(c.snared>0);};
const caught=()=>{const c=S.c;return dist()<=1||c.rooted>0||c.snared>0;}; // what keeps a running monster from getting away
function fleeHome(){ // it turns and runs for home, two tiles at most: a hero who steps in can still catch it
  const c=S.c,m=S.mobs[c.mob],home=m?[m.hc,m.hr]:[c.fx,c.fz],sp=Math.min(2,foeSpd()),d={},q=[[c.fx,c.fz]];d[c.fz*W+c.fx]=0;
  while(q.length){const [x,z]=q.shift(),k=z*W+x;if(d[k]>=sp)continue;for(const [a,b] of DIRS4){const cc=x+a,rr=z+b,n=rr*W+cc;if(n in d||(cc===c.hx&&rr===c.hz)||!inArena(cc,rr))continue;d[n]=d[k]+1;q.push([cc,rr]);}}
  let best=null,bs=-1e9;for(const k in d){const x=k%W,z=(k/W)|0,v=mdist(x,z,c.hx,c.hz)*2-mdist(x,z,home[0],home[1])*.5-(featAt(x,z)==='coals'?6:0);if(v>bs){bs=v;best=+k;}}
  c.fled=1;S.flags.flee=(S.flags.flee||0)+1;
  fx('mark','foe','flees');fxT+=240;
  if(best!==null&&best!==c.fz*W+c.fx){c.fx=best%W;c.fz=(best/W)|0;fx('fmove','foe',[c.fx,c.fz]);fxT+=340;}
  c.log.push('<span class="bad">Hurt, it breaks and runs for its brood.</span> Catch it now, or it gets away.');
}
function escapeHome(){ // its next turn, and you have not caught it: it is gone, back to its brood, and you win nothing
  const c=S.c,m=S.mobs[c.mob];S.c=null;S.px=c.hx;S.pz=c.hz;S.flags.fled=(S.flags.fled||0)+1;
  if(m){const home=!(m.hc===S.px&&m.hr===S.pz);m.c=home?m.hc:c.fx;m.r=home?m.hr:c.fz;}
  sfx('flees');
  notice('It gets away','<span class="bad">The '+c.name+' slips away</span> to its brood. By the time you find it again it will be whole.<br><span class="calm">A net or a snare holds a runner. So does standing beside it.</span>','map');
}
function fleeTurn(){ // called by enemyAct before the monster acts; true if its turn is over (it ran, or it got away)
  const c=S.c;
  if(c.fled===1){if(!caught()){escapeHome();return true;}c.fled=2;c.log.push('<span class="gold">Cornered.</span> It turns on you with nowhere left to run.');fx('mark','foe','cornered');fxT+=240;return false;}
  if(canFlee()){fleeHome();endTurn();return true;}
  nestStand(); // v0.38: the one on a nest stands over its eggs instead
  return false;
}
// the path a foe would walk to reach you, round walls (answer 69: a slow monster never walked round a wall, it stood still)
function pathFrom(){const c=S.c,d={},q=[[c.hx,c.hz]];d[c.hz*W+c.hx]=0;
  while(q.length){const [x,z]=q.shift(),k=z*W+x;if(d[k]>40)continue;for(const [a,b] of DIRS4){const cc=x+a,rr=z+b,n=rr*W+cc;if(n in d||!(inArena(cc,rr)||(cc===c.fx&&rr===c.fz)))continue;d[n]=d[k]+1;q.push([cc,rr]);}}
  return d;}

// Aldous's falling bell
const bellZone=(x,z)=>{const c=S.c;return !!(c&&c.bellAt)&&Math.max(Math.abs(x-c.bellAt[0]),Math.abs(z-c.bellAt[1]))<=1;};
function bellCut(){
  const c=S.c;if(!c||c.key!=='aldous'||!c.arena||c.bellAt||c.hp<=0||S.hp<=0||!c.feat)return;
  const near=c.feat.filter(f=>f.k==='rope'&&Math.max(Math.abs(f.c-c.hx),Math.abs(f.r-c.hz))<=2).sort((a,b)=>mdist(a.c,a.r,c.hx,c.hz)-mdist(b.c,b.r,c.hx,c.hz))[0];if(!near)return;
  c.bellAt=[near.c,near.r];S.flags.bells=(S.flags.bells||0)+1;fxT+=240;fx('ropecut','foe',[near.c,near.r]);fxT+=380;
  c.log.push('<span class="bad">He hacks at a bell rope'+(bellZone(c.hx,c.hz)?' beside you':'')+'.</span> Its bell comes down there next turn: get clear of the red.');
}
function bellFall(){ // the start of his next turn
  const c=S.c,[x,z]=c.bellAt,f=c.feat.find(f=>f.c===x&&f.r===z);c.bellAt=null;if(f)f.k='rope0';
  fx('bellfall','hero',[x,z]);fxT+=520;
  if(Math.max(Math.abs(c.hx-x),Math.abs(c.hz-z))<=1){const d=Math.max(4,Math.round((c.atk+8)*(c.guard?.6:1))-S.def);S.hp-=d;S.flags.bellhit=(S.flags.bellhit||0)+1;fx('hit','hero',d);fxT+=200;
    c.log.push('<span class="bad">The bell comes down on you</span> for '+d+(c.guard?' through your guard.':'.')+' The rope goes with it.');}
  else{fx('mark','hero','clear');fxT+=200;c.log.push('<span class="gold">The bell comes down where you stood</span> and splits the floor. That rope is gone.');}
  if(Math.max(Math.abs(c.fx-x),Math.abs(c.fz-z))<=1&&c.hp>0){const d=Math.max(1,Math.round(c.maxHp*.08));c.hp=Math.max(0,c.hp-d);fx('hit','foe',d);c.log.push('It catches him too: '+d+'.');}
}
const bellChip=()=>{const c=S.c;return c&&c.bellAt?[bellZone(c.hx,c.hz)?'Bell falls on you next turn: move':'Bell falls by the cut rope','b']:null;};

/* ---------- v0.60 (answers 85 to 89): the arenas turn on you. Each is warned the turn before by a chip, a look, a sound and red tiles.
   c.omen={k,c,r}: what is coming at the start of its next turn. 'reeds' Corve's fire arrow, 'coal' Cinder's raked coal, 'pillar' the
   Twin breaks the pillar beside you before its echo, 'kid' a child of Oruun climbs out of the lake. c.fires: tiles that burn, n rounds left. */
const cheb=(a,b,c,d)=>Math.max(Math.abs(a-c),Math.abs(b-d));
const omenHits=(o,x,z)=>o.k==='reeds'?mdist(x,z,o.c,o.r)<=1:o.k==='coal'?cheb(x,z,o.c,o.r)<=1:o.k==='kid'?x===o.c&&z===o.r:false;
const omenZone=(x,z)=>{const c=S.c;return !!(c&&c.omen)&&omenHits(c.omen,x,z);};
const fireAt=(x,z)=>{const c=S.c;return !!(c&&c.fires)&&c.fires.some(f=>f.c===x&&f.r===z);};
const hotZone=(x,z)=>bellZone(x,z)||omenZone(x,z)||fireAt(x,z);
const omenChip=()=>{const c=S.c;if(!c)return null;const o=c.omen;
  if(o)return o.k==='pillar'?['Pillar will break','b']:o.k==='kid'?['A child climbs out next turn','b']:[(o.k==='reeds'?'Fire arrow: ':'Coal comes for you: ')+(omenHits(o,c.hx,c.hz)?'leave the red':'keep off the red'),'b'];
  return fireAt(c.hx,c.hz)?['In the fire!','b']:null;};
function omenSet(t){ // after its plain blow
  const c=S.c;if(!c||c.omen||!c.arena||!c.feat||c.hp<=0||S.hp<=0||t!=='hit'&&!(t==='heavy'&&c.key==='corve'))return;
  const near=(k,d)=>c.feat.filter(f=>f.k===k&&!f.used&&mdist(f.c,f.r,c.hx,c.hz)<=d).sort((a,b)=>mdist(a.c,a.r,c.hx,c.hz)-mdist(b.c,b.r,c.hx,c.hz))[0];
  const f=c.key==='corve'?near('reeds',99):c.key==='cinder'?near('coals',4):c.key==='twin'&&c.feat.filter(f=>f.k==='pillar').length>=4?pillarBy():null;if(!f)return; // once a fight, while all four stand: the echo of his heavy blow is most of your health
  const k={corve:'reeds',cinder:'coal',twin:'pillar'}[c.key];c.omen={k,c:f.c,r:f.r};S.flags['om_'+k]=(S.flags['om_'+k]||0)+1;
  fxT+=240;fx('omen','foe',[f.c,f.r,k]);fxT+=360;
  c.log.push(k==='reeds'?'<span class="bad">He lights an arrow and sights on the reeds nearest you.</span> They burn next turn: keep off the red.':k==='coal'?'<span class="bad">The coal by you glows white and hisses.</span> She rakes it at you next turn: keep off the red.':'<span class="bad">A crack of light runs up the pillar beside you.</span> It breaks before the echo: find another, or guard.');}
function omenFall(){ // the start of its next turn
  const c=S.c,o=c.omen,f=c.feat.find(f=>f.c===o.c&&f.r===o.r);c.omen=null;
  if(o.k==='kid')return kidRise(o);
  if(o.k==='pillar'){if(f&&f.k==='pillar'){f.k='rubble';fx('omenfall','hero',[o.c,o.r,'pillar']);fxT+=420;c.log.push('<span class="bad">The pillar comes down</span> before the echo.');}return;}
  const hit=omenHits(o,c.hx,c.hz);fx('omenfall','hero',[o.c,o.r,o.k]);fxT+=420;
  c.fires=(c.fires||[]).filter(q=>!omenHits(o,q.c,q.r));
  for(let z=o.r-1;z<=o.r+1;z++)for(let x=o.c-1;x<=o.c+1;x++)if(omenHits(o,x,z)&&(inArena(x,z)||x===c.hx&&z===c.hz)&&!(o.k==='coal'&&x===o.c&&z===o.r)&&!wetFloor(x,z))c.fires.push({c:x,r:z,n:2});
  if(o.k==='reeds'&&f)f.k='burning';
  if(hit){const d=Math.max(3,Math.round((c.atk+2)*(c.guard?.6:1))-S.def);S.hp-=d;c.pburn=Math.max(c.pburn,2);c.scorch=true;S.flags.scorched=(S.flags.scorched||0)+1;fx('burn','hero',d);fxT+=200;
    c.log.push('<span class="bad">'+(o.k==='reeds'?'The reeds go up round you':'The coal bursts over you')+'</span> for '+d+(c.guard?' through your guard':'')+'. You are burning.');}
  else c.log.push('<span class="gold">'+(o.k==='reeds'?'The reeds go up':'The coal bursts')+' where you stood.</span> The ground burns for 2 turns.');}
const wetFloor=(x,z)=>featAt(x,z)==='pool'||groundOf(S.L,x,z)==='water';
function fireTurn(){ // from groundTurn: the end of the round
  const c=S.c;
  if(fireAt(c.hx,c.hz)&&S.hp>0&&!c.scorch){const b=burnOnYou();S.hp-=b;c.pburn=Math.max(c.pburn,1);c.log.push('You stand in the fire: '+b+'.');fx('burn','hero',b);fxT+=200;}
  c.scorch=false;
  if(c.fires&&c.fires.length){c.fires.forEach(f=>f.n--);c.fires=c.fires.filter(f=>f.n>0);if(!c.fires.length)c.feat.forEach(f=>{if(f.k==='burning')f.k='burnt';});}
  if(c.key==='hob'&&c.arena&&c.hp>0&&S.hp>0){const f=c.feat.find(f=>f.k==='pool'&&f.c===c.hx&&f.r===c.hz);
    if(f){f.k='pooldry';S.flags.dried=(S.flags.dried||0)+1;fx('pooldry','hero',[f.c,f.r]);fxT+=460;const h=Math.min(DRINK,c.maxHp-c.hp);if(h>0){c.hp+=h;fx('heal','foe',h);}
      c.log.push('<span class="bad">The water sinks away from under you.</span> '+(h>0?'He has drunk it from below: +'+h+'. ':'')+'That pool is dry.');}}}
const DRINK=6;

/* Oruun's children (answer 89): one climbs out as he wakes at 75, 50 and 25%. It keeps itself between you and him and takes any blow aimed at
   him while it stands nearer to you than he does. Work round it, kill it, or use what goes over it (lightning, quakes, a falling bell).
   It lives in S.mobs as one entry marked kid, so the arena treats it as a body in the way and the world draws it. */
const KID={hp:40,step:16,spd:4,atk:1.2};
const kidMob=()=>S.mobs&&S.mobs.find(m=>m.kid&&m.alive)||null;
const kidClear=()=>{if(S.mobs)S.mobs.forEach(m=>{if(m.kid)m.alive=false;});};
const kidOn=()=>{const c=S.c;return c&&c.kid&&c.kid.hp>0?kidMob():null;};
const kidFirst=(x,z)=>{const c=S.c,m=kidOn();if(!m)return null;if(x===undefined){x=c.hx;z=c.hz;}return mdist(m.c,m.r,x,z)<mdist(c.fx,c.fz,x,z)?m:null;};
const kidChip=()=>{const c=S.c,m=kidOn();return m?[(kidFirst()?'Child shields him: ':'Child beside him: ')+c.kid.hp,kidFirst()?'b':'n']:null;};
function kidSpot(){const c=S.c;let b=null,bd=1e9;for(let z=c.az-c.ar;z<=c.az+c.ar;z++)for(let x=c.ax-c.ar;x<=c.ax+c.ar;x++){if(!inArena(x,z)||x===c.fx&&z===c.fz||x===c.hx&&z===c.hz)continue;const v=mdist(x,z,c.fx,c.fz)+(mdist(x,z,c.hx,c.hz)<2?4:0)+z*.1;if(v<bd){bd=v;b=[x,z];}}return b;}
function kidCall(){const c=S.c;if(!c.arena)return;const p=kidSpot();if(!p)return;c.omen={k:'kid',c:p[0],r:p[1]};fxT+=300;fx('omen','foe',[p[0],p[1],'kid']);fxT+=300;
  c.log.push('<span class="bad">Something stirs in the lake beside him.</span> One of his children climbs out next turn, and it will stand in front of him.');}
function kidRise(o){const c=S.c;if(o.c===c.hx&&o.r===c.hz||o.c===c.fx&&o.r===c.fz||!inArena(o.c,o.r)){const p=kidSpot();if(!p)return;o.c=p[0];o.r=p[1];}
  let m=S.mobs.find(m=>m.kid);if(!m){m={k:'nightmare',kid:true,once:true,tr:'',dead:0};S.mobs.push(m);}
  const hp=KID.hp+KID.step*((c.phase||2)-2);c.kid={hp,max:hp,fresh:true};Object.assign(m,{L:S.L,c:o.c,r:o.r,hc:o.c,hr:o.r,alive:true});S.flags.kids=(S.flags.kids||0)+1;
  fx('omenfall','foe',[o.c,o.r,'kid']);fxT+=520;c.log.push('<span class="bad">A child of the dream climbs out</span> and puts itself between you and him.');}
function kidHurt(d,why){const c=S.c,m=kidOn();if(!m)return;c.kid.hp=Math.max(0,c.kid.hp-d);const dead=c.kid.hp<=0;fx('kidhit','hero',[m.c,m.r,d,dead]);fxT+=160;
  if(dead){m.alive=false;S.flags.kidsDown=(S.flags.kidsDown||0)+1;}c.log.push((why||'His child takes the blow: ')+d+'.'+(dead?' <span class="gold">It comes apart like smoke.</span> He stands alone.':''));}
function kidTakes(d,o){const c=S.c;if(o.sure||!kidFirst())return false;kidHurt(d);c.veilMiss=true;c.lastBlow=0;
  if(c.bt&&c.hp>0){const s=Math.max(1,Math.round(d*BURST.share));c.hp=Math.max(0,c.hp-s);fx('hit','foe',s);c.log.push('<span class="gold">Spellburst:</span> it washes over the child and into him for '+s+'.');}c.bt=0;return true;}
function kidTurn(){ // the end of his turn: it steps between you, and claws if you are beside it
  const c=S.c,m=kidOn();if(!m||c.hp<=0||S.hp<=0)return;if(c.kid.fresh)c.kid.fresh=false;
  const score=(x,z)=>{const dh=mdist(x,z,c.hx,c.hz),df=mdist(x,z,c.fx,c.fz);return (dh<mdist(c.fx,c.fz,c.hx,c.hz)?0:6)+dh+Math.max(0,df-2)*3;};
  const d={},q=[[m.c,m.r]];d[m.r*W+m.c]=0;let b=[m.c,m.r],bs=score(m.c,m.r);
  while(q.length){const [x,z]=q.shift(),k=z*W+x;if(d[k]>=KID.spd)continue;for(const [a,y] of DIRS4){const cc=x+a,rr=z+y,n=rr*W+cc;if(n in d||!inArena(cc,rr)||cc===c.hx&&rr===c.hz||cc===c.fx&&rr===c.fz)continue;d[n]=d[k]+1;q.push([cc,rr]);const s=score(cc,rr);if(s<bs-.01){bs=s;b=[cc,rr];}}}
  m.c=b[0];m.r=b[1];
  if(mdist(m.c,m.r,c.hx,c.hz)<=1){const dm=Math.max(3,Math.round(c.atk*KID.atk*(c.guard?.5:1))-S.def);fxT+=260;S.hp-=dm;fx('kidclaw','hero',[m.c,m.r]);fx('hit','hero',dm);fxT+=160;c.log.push('<span class="bad">His child claws you</span> for '+dm+(c.guard?' through your guard.':'.'));}}

/* ---------- v0.35 (weekly review 3, plan item 1, behaviour 2): it calls its brood ----------
   A hurt brood monster (80% health or less since v0.56, 60% before: it almost always fell before help came; still above the runner's 30%) with another of its own kind within CALLR tiles spends its
   turn calling instead of striking, once a fight, never in your first fight. You see the other one get up and walk in across the tiles
   (a red count over its head); it is beside you after CALLT of the caller's turns. Kill the caller before then and the other one turns
   back for its brood. If it got to you, it fights you the moment the caller falls, no rest between, and it charges. */
const CALLR=7,CALLAT=.8,CALLT=2;
function helperFor(){const c=S.c,e=c&&EN[c.key];if(!e||c.mob<0||!e.mob||e.champ||e.qb||c.key==='nightmare'||S.kills<1)return -1;
  let best=-1,bd=1e9;S.mobs.forEach((m,i)=>{if(i===c.mob||!m.alive||m.L!==S.L||m.k!==c.key)return;const d=mdist(m.c,m.r,c.fx,c.fz);if(d<=CALLR&&d<bd){bd=d;best=i;}});return best;}
const canCall=()=>{const c=S.c;return !!c&&c.called===undefined&&c.hp>c.maxHp*FLEE&&c.hp<=c.maxHp*CALLAT&&!c.fled&&!(c.rooted>0)&&helperFor()>=0;};
function helpStep(final){ // the one it called walks in: a share of the way each turn, beside you on the last
  const c=S.c,m=S.mobs[c.called];if(!m||!m.alive)return;const L=S.L,d={},prev={},q=[[m.c,m.r]];d[m.r*W+m.c]=0;let goal=null;
  const free=(x,z)=>passable(L,x,z)&&!'v^uWFRG'.includes(tileAt(L,x,z))&&siteAt(L,x,z)===undefined&&!(x===c.hx&&z===c.hz)&&!(x===c.fx&&z===c.fz)&&!S.mobs.some((o,j)=>o.alive&&o.L===L&&o.c===x&&o.r===z&&j!==c.called);
  if(mdist(m.c,m.r,c.hx,c.hz)===1)goal=m.r*W+m.c;
  while(q.length&&goal===null){const [x,z]=q.shift(),k=z*W+x;if(d[k]>24)break;for(const [a,b] of DIRS4){const cc=x+a,rr=z+b,n=rr*W+cc;if(n in d||!free(cc,rr))continue;d[n]=d[k]+1;prev[n]=k;if(mdist(cc,rr,c.hx,c.hz)===1){goal=n;break;}q.push([cc,rr]);}}
  if(goal===null)return;const path=[];{let k=goal;while(k in prev){path.unshift(k);k=prev[k];}}
  const n=final?path.length:Math.ceil(path.length/(c.help+1)),to=path[Math.min(path.length,n)-1];if(to!==undefined){m.c=to%W;m.r=(to/W)|0;}
  c.helpPath=path.slice(Math.min(path.length,n)).map(k=>[k%W,(k/W)|0]);}
function callTurn(){ // from enemyAct after fleeTurn: true if its turn is spent calling
  const c=S.c;
  if(c.called>=0&&c.help>0){c.help--;helpStep(c.help===0);const m=S.mobs[c.called];
    if(c.help===0&&m&&m.alive&&mdist(m.c,m.r,c.hx,c.hz)===1){c.helpIn=true;S.flags.helpin=(S.flags.helpin||0)+1;fx('mark','foe','arrives');fxT+=260;c.log.push('<span class="bad">The other '+EN[m.k].name+' is beside you.</span> It fights you the moment this one falls.');}
    else if(c.help===0){c.called=-1;c.log.push('The one it called cannot find a way to you.');}}
  if(!canCall())return false;
  const i=helperFor();c.called=i;c.help=CALLT;S.flags.calls=(S.flags.calls||0)+1;
  fx('mark','foe','calls');fxT+=380;helpStep(false);
  c.log.push('<span class="bad">It throws back its head and calls.</span> Another '+EN[S.mobs[i].k].name+' gets up and comes: finish this one in '+CALLT+' turns, or fight both.');
  endTurn();return true;}
const callChip=()=>{const c=S.c;return c&&c.called>=0?(c.helpIn?['Its brood-mate is here','b']:['Help in '+c.help+': finish it','b']):null;};
function helpWin(c,lines){ // the caller falls: the one it called turns back, or, if it got to you, fights you now
  if(!(c.called>=0))return;const m=S.mobs[c.called];if(!m||!m.alive)return;
  if(c.helpIn){S.flags.helpFight=c.called;lines.push('<span class="bad">Its brood-mate is on you before it hits the ground.</span>');}
  else{m.c=m.hc;m.r=m.hr;S.flags.turned=(S.flags.turned||0)+1;lines.push('<span class="gold">The one it called sees it fall</span>, and turns back for its brood.');}}
function helpFight(){ // after the spoils: the second one charges
  const i=S.flags.helpFight;if(i===undefined)return false;delete S.flags.helpFight;const m=S.mobs[i];
  if(!m||!m.alive||m.L!==S.L||S.c||mdist(m.c,m.r,S.px,S.pz)>2)return false;
  S.prev=[S.px,S.pz];startFight(m.k,-1,i,'foe');S.c.called=-1;S.c.log.push('<span class="bad">The one it called is on you.</span> No time to catch your breath.');return true;}

/* ---------- v0.36 (weekly review 3, plan item 1, behaviour 3): it stands in front of a hurt friend ----------
   When a brood monster drops to 40% health or less and another of its own kind stands within SHIELDR tiles of you (or the one it called
   is already beside you), that one steps in front of it, once a fight, never in your first fight. The hurt one limps back behind it,
   still hurt. Its brood-mate fights you fresh; it takes this turn to step in, so you get one free blow at it. When the brood-mate
   falls, the hurt one is cornered and fights on where it stopped (no running). A net or a snare on the hurt one keeps it in front: the
   other cannot get past. A blow that takes it from above 40% to nothing leaves no time to step in. Tag, sound, chip, smoke step. */
const SHIELDAT=.4,SHIELDR=3;
function shieldFor(){const c=S.c,e=c&&EN[c.key];if(!e||c.mob<0||!e.mob||e.champ||e.qb||c.key==='nightmare'||S.kills<1)return -1;
  if(c.helpIn&&c.called>=0){const m=S.mobs[c.called];if(m&&m.alive)return c.called;}
  let best=-1,bd=1e9;S.mobs.forEach((m,i)=>{if(i===c.mob||!m.alive||m.L!==S.L||m.k!==c.key)return;const d=mdist(m.c,m.r,c.hx,c.hz);if(d<=SHIELDR&&d<bd){bd=d;best=i;}});return best;}
const canShield=()=>{const c=S.c;return !!c&&!c.shielded&&c.hp>0&&c.hp<=c.maxHp*SHIELDAT&&c.fled!==1&&!(c.rooted>0)&&!(c.snared>0)&&shieldFor()>=0;};
function mateStats(i){ // the brood-mate's own health and attack, as startFight would give it (brood monsters: no seal growth)
  const m=S.mobs[i],e=EN[m.k],D=dif(),T=tempOf(m);let hp=Math.round(e.hp*[1,1.15,1.3][band()]),atk=e.atk+[0,1,2][band()];
  if(m.L==='s'&&dreamAt(m.c,m.r))atk+=2;if(T){hp=Math.round(hp*T.hp);atk+=T.atk;}
  hp=Math.max(1,Math.round(hp*(D.mobHp||D.hp)));atk=Math.max(1,atk+(D.grow?Math.min(D.atk,sealsDone()):D.atk));
  return {hp,atk,def:e.def+(T&&T.def||0),shell:T&&T.def||0,pat:T&&T.pat,tr:m.tr||''};}
function shieldTurn(){ // from enemyAct, before the runner: true if its turn is spent stepping in front
  if(!canShield())return false;
  const c=S.c,j=shieldFor(),m=S.mobs[j],h=S.mobs[c.mob],st=mateStats(j),hurt={i:c.mob,hp:c.hp,name:c.name};
  fx('mark','foe','shields');fxT+=420;
  if(h){h.c=m.c;h.r=m.r;}m.c=c.fx;m.r=c.fz; // the hurt one limps back to where its brood-mate stood, and the brood-mate takes its place
  Object.assign(c,{mob:j,name:mobName(m),hp:Math.max(1,st.hp-hurtOf(m)),maxHp:st.hp,atk:st.atk,def:st.def,shell:st.shell,pat:st.pat,tr:st.tr,i:0,brace:0,veil:false,briar:0,soaked:0,snared:0,burn:0,burnDmg:0,stun:false,riposte:false,rooted:0,frenzy:false,fled:0,called:-1,help:0,helpIn:false,helpPath:null,shielded:true,behind:hurt,lastBlow:0});
  if(m.hurt){m.hurt=0;c.log.push('<span class="gold">Your burst marked it:</span> it steps in hurt.');}
  S.flags.shields=(S.flags.shields||0)+1;
  c.log.push('<span class="bad">Another '+EN[c.key].name+' steps in front of the hurt one.</span> It takes the fight on, fresh. Bring it down, and the hurt one has nowhere to go.');
  endTurn();return true;}
const shieldChip=()=>{const c=S.c;return c&&c.behind?['Guards its hurt mate','b']:null;};
function shieldWin(c,lines){ // the brood-mate falls: the hurt one is next, cornered
  if(!c.behind)return;const m=S.mobs[c.behind.i];if(!m||!m.alive)return;
  S.flags.shieldFight={i:c.behind.i,hp:c.behind.hp};lines.push('<span class="bad">Behind it, the hurt one has nowhere left to run.</span>');}
function shieldFight(){ // after the spoils: finish the hurt one where you left it
  const F=S.flags.shieldFight;if(!F)return false;delete S.flags.shieldFight;const m=S.mobs[F.i];
  if(!m||!m.alive||m.L!==S.L||S.c||mdist(m.c,m.r,S.px,S.pz)>SHIELDR+1)return false;
  S.prev=[S.px,S.pz];startFight(m.k,-1,F.i,'');const c=S.c;c.hp=Math.max(1,Math.min(c.maxHp,F.hp));c.fled=2;c.called=-1;c.shielded=true;S.flags.shieldBack=(S.flags.shieldBack||0)+1;
  c.log.push('<span class="gold">The hurt one is cornered.</span> It fights on where it stopped.');return true;}
// v0.36 (interface): how many of its kind stand near this fight: small marks on the foe bar, so you know when to finish it fast
function matesNear(){const c=S.c,e=c&&EN[c.key];if(!e||c.mob<0||!e.mob||e.champ||e.qb||c.key==='nightmare')return 0;
  return S.mobs.filter((m,i)=>i!==c.mob&&m.alive&&m.L===S.L&&m.k===c.key&&mdist(m.c,m.r,c.fx,c.fz)<=CALLR).length;}
function mateRow(c,e){ // a small mark for each of its kind near (red: coming to help; grey: the hurt one behind)
  if(!c||c.mob<0||!e.mob||e.champ||e.qb||c.key==='nightmare')return '';
  const n=matesNear();if(!n)return '';const u=url(e.spr),list=[];
  S.mobs.forEach((m,i)=>{if(i===c.mob||!m.alive||m.L!==S.L||m.k!==c.key||mdist(m.c,m.r,c.fx,c.fz)>CALLR)return;list.push(c.behind&&c.behind.i===i?'hu':c.called===i?'cm':'');});
  list.sort();return '<span class="mates" title="Its kind, near">'+(n>3?'<i>'+n+'</i>':'')+list.slice(0,3).map(k=>'<img alt="" class="'+k+'" src="'+u+'">').join('')+'</span>';}

/* ---------- v0.37 (weekly review 3 plan item 13, answer 74): the watch meets the Nightmares at Emberfall itself.
   Until now nearly every Nightmare stopped at the edge of the Emberlights round the valley's middle and never reached Emberfall, so the
   watch hardly fought (0.5 kills a game) and the guards' tiers and deaths were never seen. Now:
   - only one Nightmare in four is sent to snuff an Emberlight (was one in two); the rest march on Emberfall;
   - a Nightmare marching on Emberfall keeps MARCHKEEP tiles off a lit brazier instead of the whole light, so it skirts the light's edge
     and comes in by the north road; a Nightmare sent for a light stops at the light's edge as before, and only that one snuffs it;
   - the first hour a Nightmare comes within the watch's reach (6 tiles, unchanged), a horn sounds, the log says so, and the guards go out. */
const LIGHTSHARE=.25,MARCHKEEP=BEACON_SAFE-1;
const lightKeep=(m,i)=>m.tgt>=0?beaconR(i):MARCHKEEP+(posted(i)?1:0);
const lightBars=(m,c,r)=>BEACONS.some(([bc,br],i)=>S.lit[i]&&(c-bc)**2+(r-br)**2<=lightKeep(m,i)**2+1);
function watchCall(nms,out){const fresh=nms.filter(m=>!m.met);if(!fresh.length)return;fresh.forEach(m=>m.met=1);
  const g=onWatch().length,d=dirFrom(fresh[0].c,fresh[0].r);S.flags.watchCalls=(S.flags.watchCalls||0)+1;
  (S.gfx=S.gfx||[]).push({k:'horn',c:fresh[0].c,r:fresh[0].r,tc:fresh[0].c,tr:fresh[0].r,gi:-1});
  out.push('<span class="bad">'+(fresh.length>1?fresh.length+' Nightmares come':'A Nightmare comes')+' out of the dark'+(d?' in the '+d+' fields':'')+'.</span> '+(g?'<span class="gold">A horn on the watchtower: '+(g>1?'the watch goes':'the guard goes')+' out to meet '+(fresh.length>1?'them':'it')+'.</span>':'<span class="dim">Nobody is on the watch.</span>'));}
/* ---------- v0.38 (weekly review 3 plan item 7, second pass: nests first): a nest grows ----------
   Before, a nest was one monster on a ring of twigs. Now it lays: every dawn a nest nobody has broken gains an egg (the eggs show on the
   ring on the map); at NESTEGGS eggs it hatches, a young one of its brood crawls out beside it (twice at most), and Emberfall hears of it the
   evening before ("it will hatch at dawn"). The one on the nest will not run (it stands over its eggs: a chip, a mark and a sound), and
   breaking the nest crushes the eggs: each pays one of the brood's material and NESTSALV Salvage. sim.js counts eggs, hatchings, breaks. */
const NESTEGGS=3,NESTHATCH=2,NESTSALV=2,HURTAT=.4; // HURTAT (v0.38 looks): at 40% health or less a foe looks badly hurt (world.js)
const nestOf=()=>{const c=S.c;return c&&c.mob>=0&&S.mobs[c.mob]&&S.mobs[c.mob].nest?S.mobs[c.mob]:null;};
const nestChip=()=>{const m=nestOf();return m?['On its nest'+(m.eggs?' · '+m.eggs+' egg'+(m.eggs>1?'s':''):'')+': will not run','n']:null;};
function nestStand(){ // called from fleeTurn: where another would run, the one on the nest stands over its eggs, once a fight
  const c=S.c;if(c.nestStood||!nestOf()||c.hp>c.maxHp*FLEE||c.hp<=0)return;c.nestStood=1;
  c.log.push('<span class="gold">It will not leave its nest.</span> It plants itself over the eggs.');fx('mark','foe','guards its eggs');sfx('tell');fxT+=240;}
function nestSpot(m){ // a free tile beside the nest for a young one
  const occ=new Set(S.mobs.filter(o=>o.alive).map(o=>o.L+(o.r*W+o.c)));
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const c=m.hc+a,r=m.hr+b;if(c<1||r<1||c>=W-1||r>=HH-1||!passable(m.L,c,r)||occ.has(m.L+(r*W+c))||'v^suWFRGbh'.includes(tileAt(m.L,c,r)))continue;
    if(siteAt(m.L,c,r)!==undefined||chestAt(m.L,c,r)>=0||fragAt(m.L,c,r)>=0||beaconAt(m.L,c,r)>=0||(m.L===S.L&&c===S.px&&r===S.pz))continue;return [c,r];}
  return null;}
function nestDawn(out){ // at dawn, from worldTurn: every unbroken nest lays; a full one hatches
  S.mobs.forEach(m=>{if(!m.nest||!m.alive||(S.c&&S.mobs[S.c.mob]===m))return;m.eggs=(m.eggs||0)+1;S.flags.eggs=(S.flags.eggs||0)+1;
    const where=(m.L==='d'?'down in ':'by ')+regionName(m.L,m.hc,m.hr),nm=EN[m.k].name;
    if(m.eggs>=NESTEGGS&&(m.hatched||0)<NESTHATCH){const p=nestSpot(m);if(!p){m.eggs=NESTEGGS;return;}
      const y={k:m.k,L:m.L,c:p[0],r:p[1],hc:p[0],hr:p[1],alive:true,dead:0,once:true,born:S.turn,tr:'',young:1};rollTemper(y);S.mobs.push(y);m.eggs=0;m.hatched=(m.hatched||0)+1;S.flags.hatched=(S.flags.hatched||0)+1;
      out.push('<span class="bad">The '+nm+' nest '+where+' has hatched.</span> A young one crawls out beside it. Break the nest and it stops.');}
    else if(m.eggs===NESTEGGS-1&&(m.hatched||0)<NESTHATCH)out.push('<span class="gold">Word from Emberfall:</span> the '+nm+' nest '+where+' is full of eggs. It hatches at dawn tomorrow.');});}
function nestBreak(m,k,lines){ // from win(): the nest is broken, and its eggs with it
  const n=m.eggs||0;m.nest=false;m.eggs=0;S.flags.nestsBroken=(S.flags.nestsBroken||0)+1;let pay='';
  if(n){const mk=MATOF(k);if(mk)S.mats[mk]=(S.mats[mk]||0)+n;S.salv=(S.salv||0)+n*NESTSALV;pay=' You crush '+n+' egg'+(n>1?'s':'')+': <span class="calm">+'+n+' '+(mk?MAT[mk].name.toLowerCase():'')+', +'+n*NESTSALV+' Salvage for Emberfall.</span>';}
  lines.push('<span class="gold">The nest is broken.</span> The '+EN[k].name+'s will not spread from here.'+pay);sfx('crack');}
/* v0.38 (interface): the gift cards on a win screen fold. A demigod's win was two phone screens (skill, relic and gear each a paragraph):
   now each card is its name and one short line, and a tap opens the rest (a native <details>, so no new action). */
const firstLine=t=>{const x=String(t).replace(/<[^>]+>/g,''),i=x.search(/[.!?](\s|$)/);return i>0&&i<x.length-2?x.slice(0,i+1):x;};
function giftCard(ic,tag,name,desc,foot,cl,sh){const short=sh||firstLine(desc),more=short!==String(desc).replace(/<[^>]+>/g,'')||!!foot;
  return '<details class="gift'+(cl?' '+cl:'')+'"><summary><img alt="" src="'+url(ic)+'"><div><small>'+tag+'</small><b>'+name+'</b><span>'+short+'</span></div>'+(more?'<i class="gmore">more</i>':'')+'</summary>'
    +(more?'<div class="gfull"><span>'+desc+'</span>'+(foot?'<em>'+foot+'</em>':'')+'</div>':'')+'</details>';}
