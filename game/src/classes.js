/* ---------- v0.35 (weekly review 3, plan item 6; answer 64): every skill, weapon and piece of gear says which class it suits ----------
   A small pill after the name in the Kit and at the smith: the class colour from the talent web, a star when it suits your own class.
   Weapons and skills go by their style (melee Warrior, ranged Ranger, magic Mage). Gear goes by the one style it strengthens; bridge gear
   (cb) names its bridge class (Rogue, Battlemage, Sentinel) and is yours when your class is one of its two corners; a set goes by its owner
   (the Huntsman's set is the Ranger's, answer 76). Gear that strengthens no one style says "Any class". Loaded after finds.js. */
const STYLECLS={melee:'warrior',ranged:'ranger',magic:'mage'},CLSREG={warrior:'might',ranger:'craft',mage:'arcana'},SETCLS={hunt:'ranger'};
function suitOf(o){if(!o||o.any)return null;
  if(o.side){const R=REGION[o.side],own=Object.keys(CLSREG).find(k=>CLSREG[k]===o.side);return own?{k:own,name:CLASS[own].name,col:R.col}:{k:o.side,name:R.cls,col:R.col,pair:R.pair};}
  if(o.cb){const t=TALENT[Object.keys(o.cb)[0]],R=t&&REGION[t.path];return R?{k:t.path,name:R.cls,col:R.col,pair:R.pair}:null;}
  let ck=o.cls||o.set&&SETCLS[o.set];
  if(!ck){let st=o.style||null;if(!st){const b=Object.keys(o.bonus||{}).concat(o.ring?[o.ring]:[]);st=b.length===1?b[0]:o.pot&&!b.length?'magic':null;}ck=st&&STYLECLS[st];}
  if(!ck)return null;const R=REGION[CLSREG[ck]];return {k:ck,name:CLASS[ck].name,col:R.col};}
const suitMine=s=>!!s&&!!S.cls&&(s.k===S.cls||(!!s.pair&&s.pair.includes(CLSREG[S.cls])));
const suitPill=o=>{const s=suitOf(o);if(!s)return ' <i class="suit any">Any class</i>';const m=suitMine(s);return ` <i class="suit${m?' mine':''}" style="--sc:${s.col}">${m?'★ ':''}${s.name}</i>`;};

/* ---------- v0.40 (the director, 22 Dec, answers 98 to 101): CLASS SPECIALS, the Warrior first: HEAVY ----------
   Each class gets its own special whatever weapon it holds, on a cooldown like the demigod skills (no new bar). The Warrior's is a heavy
   blow: a longer wind-up (a gold "heavy" tag and a rising rumble on the hero), then a strike with the weapon in hand at ×1.6 that goes
   straight through bracing and makes the foe reel (1 tile less on its next move). It carries the damage type of that weapon (answer 101).
   The price: you put everything into it, so you are off balance: the foe's next blow on you lands +25% (a red "off balance!" tag).
   Use it when its next move is small, when it is stunned or held, or from a distance it cannot close. Ready again 3 turns later.
   The Ranger's archer skills and the Mage's area spells come in the next runs (one class a run). */
const HEAVY={cls:'warrior',cd:3,mult:1.6,open:1.25};
const heavyOk=()=>{const c=S.c;return !!c&&moveNow()==='might'&&!(c.cd.heavy>0)&&!(c.webbed>0)&&!!S.wield[S.style];};
const heavyM=()=>S.c&&S.c.hv?HEAVY.mult*(1+gx('move')):S.c&&S.c.pn?PIN.mult*(1+gx('move')):S.c&&S.c.bt?BURST.mult*(hasT('arcanak1')?.67:1)*(1+gx('move')):1; // v0.50: the Ranger's pinning shot is lighter
const heavyEst=()=>{const c=S.c;if(!c)return 0;const b=c.brace;c.brace=0;const e=Math.round(strikeEst()*HEAVY.mult*(1+gx('move')));c.brace=b;return e;};
function heavyUp(){const c=S.c;c.cd.heavy=HEAVY.cd+1;c.offb=1;fx('mark','hero','heavyup');fxT+=380;
  if(c.brace>0){c.brace=0;c.log.push('<span class="gold">Heavy:</span> it goes straight through its guard.');}}
function heavyAfter(){const c=S.c;if(!c||!c.hv)return;c.hv=0;
  if(!c.veilMiss&&c.hp>0&&!(c.slow>0)){c.slow=1;fxT+=200;fx('mark','foe','reels');c.log.push('It reels: 1 tile less next move.');}}
function offbHit(d){const c=S.c;if(!c||!c.offb||d<=0)return d;c.offb=0;const n=Math.ceil(d*HEAVY.open);fx('mark','hero','offbal');fxT+=160;c.log.push('<span class="bad">Off balance:</span> +'+(n-d)+'.');return n;}
function heavyBtn(){const c=S.c;if(!c||moveNow()!=='might'||!S.wield[S.style])return '';const cd=c.cd.heavy>0,why=canHit('strike'),ap=why&&!cd?approachTile('strike'):-1; // out of reach, it steps in first, like Strike
  return btn('heavy','',ap>=0?'Step in, Heavy':'Heavy',c.webbed>0?'Bound by silk':cd?'Ready in '+c.cd.heavy:why&&ap<0?'Out of reach':(ap>=0?'Then a':'A')+'bout '+heavyEst()+', it reels. You: off balance','k hv',cd||(!!why&&ap<0)||c.webbed>0,window.ART&&ART.map.i_heavy?'i_heavy':'i_hammer');}

/* ---------- v0.50 (the director, 22 Dec, answers 98 to 101): CLASS SPECIALS, the Ranger: PINNING SHOT ----------
   The Ranger's way is distance: Aim, Deadeye from 4 tiles, stepping back. Its special keeps that distance: a shot (or a hooked cut, or a
   binding bolt, with whatever weapon is in hand) at its feet. A short draw (a green "pin…" tag and a creak of the string), then a
   blow (×0.8 until v0.84) in that weapon's damage type, and the foe is PINNED: it cannot take a single step on its next move. If it can already reach
   you it still swings, so the skill is in the timing: pin it while it still has to walk to you, then step back or shoot again.
   An Opening (Aim, Deadeye) adds to it as to any shot. Ready again 3 turns later. No new bar; the "Pinned" chip and the arrow in the
   ground show it in every view. */
/* v0.85 (the director, 27 Dec, 13:08): the Ranger's special was the weakest of the three. Now ×2 (was ×0.8); you spring back up to 3 tiles, so a
   pinned foe cannot reach you; your next blow on pinned prey is an Opening worth +100% instead of +50% (never on top of another Opening); and an
   arrow that pins finds the crack in stone (no halving). One button, the Ranger's alone. */
const PIN={cls:'ranger',cd:3,mult:2,leap:3,prey:2};
const crackM=(st,ty)=>S.c&&S.c.pn&&st==='ranged'&&ty==='arrow'&&fbody()==='stone'?1/bodyMult(ty,'stone'):1;
/* where the leap ends: the free tile, at most PIN.leap steps away, that is furthest from the foe but still in range of the bow or rod in hand; ground with something on it is left alone */
function leapTo(n0){const c=S.c,LP=n0||(hasT('craftk0')?5:PIN.leap),far=S.style==='melee'?99:RANGE[S.style][1];let b=null,bd=dist();const q=[[c.hx,c.hz,0]],was={[kAt(c.hx,c.hz)]:1};while(q.length){const [x,y,n]=q.shift(),d=mdist(x,y,c.fx,c.fz);if(n&&d>bd&&d<=far&&!featAt(x,y)){bd=d;b=[x,y];}if(n<LP)for(const [i,j] of DIRS4){const X=x+i,Y=y+j,k=kAt(X,Y);if(was[k]||X===c.fx&&Y===c.fz||!inArena(X,Y))continue;was[k]=1;q.push([X,Y,n+1]);}}return b;}
const pinOk=()=>{const c=S.c;return !!c&&moveNow()==='craft'&&!(c.cd.pin>0)&&!(c.webbed>0)&&!!S.wield[S.style];};
const pinEst=()=>{const c=S.c,o=c.pn;c.pn=1;const e=Math.max(1,Math.round(strikeEst()*PIN.mult*(1+gx('move'))));c.pn=o;return e;};
function pinUp(){const c=S.c;c.cd.pin=PIN.cd+1;fx('mark','hero','pinup');fxT+=300;}
function pinAfter(){const c=S.c;if(!c||!c.pn)return;c.pn=0;
  if(c.veilMiss||c.hp<=0)return;c.rooted=Math.max(c.rooted||0,1);c.pinF=1;c.hunt=0;fxT+=220;fx('mark','foe','pinned');
  c.log.push('<span class="gold">Pinned:</span> it cannot take a step on its next move.');
  c.prey=2;const to=hasT('craftk1')?null:leapTo();if(to){fxT+=160;c.hx=to[0];c.hz=to[1];fx('hmove','hero',to);fxT+=300;c.log.push('You spring back out of its reach. <span class="gold">It is prey now:</span> your next blow lands double.');}else c.log.push('<span class="gold">It is prey now:</span> your next blow lands double.');}
/* art slot icon/i_pin (32x32 or 64x64): the button shows the old snare drawing until it is in the art list */
function pinBtn(){const c=S.c;if(!c||moveNow()!=='craft'||!S.wield[S.style])return '';const cd=c.cd.pin>0,why=canHit('strike'),ap=why&&!cd?approachTile('strike'):-1,w=weapon();
  const t=w.style==='ranged'?'Pinning shot':w.style==='magic'?'Binding bolt':'Hamstring';
  return btn('pin','',ap>=0?'Step in, pin':t,c.webbed>0?'Bound by silk':cd?'Ready in '+c.cd.pin:why&&ap<0?'Out of reach':(ap>=0?'Then a':'A')+'bout '+pinEst()+'. Pins'+(hasT('craftk1')?'':', you leap back'),'k pn',cd||(!!why&&ap<0)||c.webbed>0,window.ART&&ART.map.i_pin?'i_pin':'i_snare');}
/* ---------- v0.56 (the director, 22 Dec, answers 98 to 101): CLASS SPECIALS, the Mage: SPELLBURST ----------
   The Mage's special is an area spell: the blow lands at ×1.25 in the held weapon's damage type and bursts, so every other foe within
   BURST.r tiles of the target takes BURST.share of it. A brood-mate it catches keeps the wound: called in, stepping in front or met later,
   it starts its fight that much down (m.hurt, never below 1 health; gone when the brood wakes again). It also blows a dust veil away, so it
   never misses into one. The button says how many it will catch, and those foes wear a violet ring while it is ready. Ready again 3 turns later.
   Inside a boss's arena there is nobody else to catch; there it is the bigger blow and the end of the dust. */
const BURST={cls:'mage',cd:3,mult:1.25,share:.7,r:2};
const burstOk=()=>{const c=S.c;return !!c&&moveNow()==='arcana'&&!(c.cd.burst>0)&&!silkHolds('burst')&&!!S.wield[S.style];};
const burstEst=()=>Math.max(1,Math.round(strikeEst()*BURST.mult*(hasT('arcanak1')?.67:1)*(1+gx('move'))));
function burstHits(){const c=S.c;if(!c||c.arena)return []; // who else stands in it
  return S.mobs.map((m,i)=>i).filter(i=>{const m=S.mobs[i];return i!==c.mob&&m.alive&&m.L===S.L&&Math.max(Math.abs(m.c-c.fx),Math.abs(m.r-c.fz))<=BURST.r;});}
function burstUp(){const c=S.c;c.cd.burst=BURST.cd+1;fx('mark','hero','burstup');fxT+=340;
  if(c.veil){c.veil=false;c.log.push('<span class="gold">Spellburst:</span> it blows the dust away.');}}
function burstAfter(){const c=S.c;if(!c||!c.bt)return;c.bt=0;if(c.veilMiss)return;
  const hs=burstHits(),d=Math.max(1,Math.round(burstLast(c)*BURST.share)),at=[];
  for(const i of hs){const m=S.mobs[i];if(c.behind&&c.behind.i===i)c.behind.hp=Math.max(1,c.behind.hp-d);else m.hurt=(m.hurt||0)+d;at.push([m.c,m.r,d]);}
  fx('mark','foe','burst');FXQ[FXQ.length-1].at=at;fxT+=240;
  if(hs.length){S.flags.burstHit=(S.flags.burstHit||0)+hs.length;c.log.push('<span class="gold">Spellburst:</span> it catches '+(hs.length===1?'the '+mobName(S.mobs[hs[0]])+' beside it':hs.length+' more')+' for '+d+'.');}}
const burstLast=c=>c.burstD||1; // what the blow itself did (set by strikeFoe's caller)
const hurtOf=m=>m&&m.hurt>0?m.hurt:0;
/* art slot icon/i_burst (32x32 or 64x64): the button shows this class's flame until it is in the art list */
function burstBtn(){const c=S.c;if(!c||moveNow()!=='arcana'||!S.wield[S.style])return '';const cd=c.cd.burst>0,why=canHit('strike'),ap=why&&!cd?approachTile('strike'):-1,n=burstHits().length;
  return btn('burst','',ap>=0?'Step in, burst':'Spellburst',silkHolds('burst')?'Bound by silk':cd?'Ready in '+c.cd.burst:why&&ap<0?'Out of reach':(ap>=0?'Then a':'A')+'bout '+burstEst()+(n?', and '+n+' more near it':'. Hits all near it'),'k bt',cd||(!!why&&ap<0)||silkHolds('burst'),window.ART&&ART.map.i_burst?'i_burst':'i_flame');}
/* One hook for every class's special, so logic.js calls one function per place. */
function specialBtn(){const c=S.c,back=!!c&&prismHits(S.style)&&!paneBy(); // O-21 (daily run, v0.1.01): Heavy, the pin and Spellburst go out with the weapon in hand, so her prism throws them back like a plain blow; the button says so instead of a damage it will not do
  const m=(h,more)=>back?h.replace(/<small>(?!Ready in|Bound by|Out of reach)[^<]*<\/small>/,'<small><i class="bad">Thrown back at you</i>'+more+'</small>'):h;
  return m(heavyBtn(),'')+m(pinBtn(),'. Still pins')+m(burstBtn(),'')+treeBtn();}
/* v0.50: THE FIGHT PANEL ALWAYS FITS (hard rule: every fight button on a 390x800 screen). A class special, a demigod gift or two and
   Retreat can make a fourth row of buttons; then the fight picture gives way, just enough, never below 150 px, and stays that size
   for the rest of the fight so it does not jump from turn to turn. Called by render() before the view is sized. */
function fitFight(){const v=document.getElementById('view'),m=document.getElementById('main');if(!v||!m)return;
  if(S.screen!=='combat'||v.className!=='arena'||!S.c){v.style.flexBasis='';v.style.minHeight='';return;}
  const c=S.c;if(c.fitH){v.style.flexBasis=v.style.minHeight=c.fitH+'px';}
  const bs=[...m.querySelectorAll('.grid button')];if(!bs.length)return;
  const low=L=>Math.max(...L.map(b=>b.getBoundingClientRect().bottom))-window.innerHeight+6,hard=low(bs),over=low([...bs,...m.querySelectorAll(':scope>.tip,:scope>.log p')]); // v0.1.00: the lines under the buttons count too, so nothing is cut off at the bottom
  if(over<-20&&!c.fitH&&S.L==='A_oruun'&&(window.ART_LIST||[]).some(e=>e.slot==='arena/oruun/den')){const h=Math.round(v.getBoundingClientRect().height+Math.min(90,-over-10));c.fitH=h;v.style.flexBasis=v.style.minHeight=h+'px';return;} // the last fight has no Retreat: its picture takes the room
  if(over<-64&&!c.fitH){const h=Math.round(v.getBoundingClientRect().height+Math.min(240,-over-70)); /* v0.1.02: the foe card took the lines away, so the picture may grow further; 70 px stay for two log lines */c.fitH=h;v.style.flexBasis=v.style.minHeight=h+'px';return;} // v0.63: the slim top line left room: the picture takes it, and gives it back if the text grows
  if(over<=0)return;
  const h0=v.getBoundingClientRect().height,n=Math.round(Math.max(150,Math.min(h0-Math.max(0,hard),Math.max(225,h0-over)))); // the buttons must fit; the lines may take the picture down to 225 px
  if(n>=h0-1)return;c.fitH=n;v.style.flexBasis=v.style.minHeight=n+'px';}
