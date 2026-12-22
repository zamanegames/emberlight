/* ---------- v0.35 (weekly review 3, plan item 6; answer 64): every skill, weapon and piece of gear says which class it suits ----------
   A small pill after the name in the Kit and at the smith: the class colour from the talent web, a star when it suits your own class.
   Weapons and skills go by their style (melee Warrior, ranged Ranger, magic Mage). Gear goes by the one style it strengthens; bridge gear
   (cb) names its bridge class (Rogue, Battlemage, Sentinel) and is yours when your class is one of its two corners; a set goes by its owner
   (the Huntsman's set is the Ranger's, answer 76). Gear that strengthens no one style says "Any class". Loaded after finds.js. */
const STYLECLS={melee:'warrior',ranged:'ranger',magic:'mage'},CLSREG={warrior:'might',ranger:'craft',mage:'arcana'},SETCLS={hunt:'ranger'};
function suitOf(o){if(!o)return null;
  if(o.cb){const t=TALENT[Object.keys(o.cb)[0]],R=t&&REGION[t.path];return R?{k:t.path,name:R.cls,col:R.col,pair:R.pair}:null;}
  let ck=o.set&&SETCLS[o.set];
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
const heavyOk=()=>{const c=S.c;return !!c&&S.cls===HEAVY.cls&&!(c.cd.heavy>0)&&!(c.webbed>0)&&!!S.wield[S.style];};
const heavyM=()=>S.c&&S.c.hv?HEAVY.mult:1;
const heavyEst=()=>{const c=S.c;if(!c)return 0;const b=c.brace;c.brace=0;const e=Math.round(strikeEst()*HEAVY.mult);c.brace=b;return e;};
function heavyUp(){const c=S.c;c.cd.heavy=HEAVY.cd+1;c.offb=1;fx('mark','hero','heavyup');fxT+=380;
  if(c.brace>0){c.brace=0;c.log.push('<span class="gold">Heavy:</span> it goes straight through its guard.');}}
function heavyAfter(){const c=S.c;if(!c||!c.hv)return;c.hv=0;
  if(!c.veilMiss&&c.hp>0&&!(c.slow>0)){c.slow=1;fxT+=200;fx('mark','foe','reels');c.log.push('It reels: 1 tile less next move.');}}
function offbHit(d){const c=S.c;if(!c||!c.offb||d<=0)return d;c.offb=0;const n=Math.ceil(d*HEAVY.open);fx('mark','hero','offbal');fxT+=160;c.log.push('<span class="bad">Off balance:</span> +'+(n-d)+'.');return n;}
function heavyBtn(){const c=S.c;if(!c||S.cls!==HEAVY.cls||!S.wield[S.style])return '';const cd=c.cd.heavy>0,why=canHit('strike'),ap=why&&!cd?approachTile('strike'):-1; // out of reach, it steps in first, like Strike
  return btn('heavy','',ap>=0?'Step in, Heavy':'Heavy',c.webbed>0?'Bound by silk':cd?'Ready in '+c.cd.heavy:why&&ap<0?'Out of reach':(ap>=0?'Then a':'A')+'bout '+heavyEst()+', it reels. You: off balance','k hv',cd||(!!why&&ap<0)||c.webbed>0,'i_hammer');}
