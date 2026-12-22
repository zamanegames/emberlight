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
