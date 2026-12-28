/* ---------- v0.93 (the director, 28 Dec 2026, answer 136): FIFTY-FIVE NEW PIECES OF GEAR, a hundred in all ----------
   Data here, rules below. A piece may carry the old fields (def, hp, bonus, pot, take) and an fx:
     if:{condition:share}   your blows land harder while it holds (GIF below; shares of worn gear add up)
     less:{condition:x}     the foe's blow on you is multiplied by x while it holds
     heal:{condition:n}     your first blow of a turn that lands mends n
     the rest are named in the rules. side: which build it suits (the pill in the Kit), nothing else depends on it.
   Where they come from: two in every demigod's land (a chest; the second monster you beat there), one more from each champion,
   ten at the smith, three at the Master forge, one more from each brood, one from each temper. */
const G55={
 /* the lands: chest, then monster */
 millapron:['vessa',0,{slot:'armour',name:"Miller's apron",icon:'i_shield',def:1,side:'guile',fx:{if:{missed:.25}},desc:'+1 defense. After a blow has missed you, your next one hits 25% harder.'}],
 mothlamp:['vessa',1,{slot:'talisman',name:'Moth-lamp',icon:'i_lantern',side:'vigil',fx:{if:{marked:.12}},desc:'You hit 12% harder on a marked foe, with every weapon.'}],
 eelcoat:['hob',0,{slot:'armour',name:'Eel-skin coat',icon:'i_shield',def:1,side:'arcana',fx:{less:{soaked:.8}},desc:'+1 defense. A soaked foe hits you 20% weaker.'}],
 reedwhistle:['hob',1,{slot:'talisman',name:'Reed whistle',icon:'i_tali',side:'arcana',fx:{soak:3},desc:'Rain follows you: every foe starts the fight soaked.'}],
 kilncoat:['cinder',0,{slot:'armour',name:'Kiln coat',icon:'i_cloak',def:1,take:{fire:.7},side:'wrath',fx:{if:{fury:.3},fury:1},desc:'+1 defense, fire hurts you 30% less. After a spell has hit you, your next blow lands 30% harder.'}],
 r_ash:['cinder',1,{slot:'ring',name:'Ash ring',icon:'i_ring',side:'wrath',fx:{killburn:8},desc:'A foe that falls while it burns mends you 8.'}],
 briarcollar:['brakka',0,{slot:'talisman',name:'Briar collar',icon:'i_tali',side:'guile',fx:{poisonback:1},desc:'Whoever hits you up close is poisoned.'}],
 r_hook:['brakka',1,{slot:'ring',name:'Barbed hook ring',icon:'i_snare',side:'craft',fx:{bleed:3},desc:'A foe that is pinned, netted or snared bleeds for 3 every turn.'}],
 r_rope:['aldous',0,{slot:'ring',name:'Bell-rope ring',icon:'i_ring',side:'might',fx:{blockreel:1},desc:'A blow you block makes the foe reel: it moves 1 tile less.'}],
 shroud:['aldous',1,{slot:'back',name:'Burial shroud',icon:'i_cloak',fx:{less:{half:.75}},desc:'Under half health, everything hits you 25% weaker.'}],
 silksash:['silk',0,{slot:'back',name:'Spider-silk sash',icon:'i_cloak',side:'guile',fx:{movesnare:2},desc:'Your class move also snares the foe: hits on it land +3.'}],
 r_thimble:['silk',1,{slot:'ring',name:"Widow's thimble",icon:'i_ring',side:'guile',fx:{if:{held:.15}},desc:'You hit 15% harder on a foe that reels or is pinned, netted or snared.'}],
 featherm:['skarn',0,{slot:'back',name:'Feather mantle',icon:'i_cloak',side:'craft',fx:{legs1:2},desc:'On the first turn of a fight you move 2 tiles further.'}],
 stormglass:['skarn',1,{slot:'talisman',name:'Lightning glass',icon:'i_eye',side:'arcana',fx:{if:{air:.2}},desc:'Everything you do with storm hits 20% harder.'}],
 oxplate:['rust',0,{slot:'armour',name:'Oxblood plate',icon:'i_mail',def:2,side:'might',fx:{oak:3},desc:'+2 defense. Every blow that hits you hardens it: 1 less from the next, up to 3, until the fight ends.'}],
 buckle:['rust',1,{slot:'talisman',name:"Soldier's buckle",icon:'i_shield',side:'might',fx:{if:{guarded:.25}},desc:'Your strike after a guard hits 25% harder.'}],
 reedcloak:['corve',0,{slot:'back',name:'Reed cloak',icon:'i_cloak',side:'craft',fx:{less:{moved:.8}},desc:'If you moved this turn, the foe hits you 20% weaker.'}],
 r_falcon:['corve',1,{slot:'ring',name:'Falcon ring',icon:'i_ring',side:'craft',fx:{if:{firstshot:.4}},desc:'Your first shot in every fight hits 40% harder.'}],
 echobell:['twin',0,{slot:'talisman',name:'Echo bell',icon:'bell',rar:'epic',fx:{echo:1},desc:'Once in every fight your class move echoes: it is ready again at once.'}],
 r_split:['twin',1,{slot:'ring',name:'Split ring',icon:'i_ring',fx:{if:{third:.4},count:1},desc:'Every third blow you land hits 40% harder.'}],
 rootvest:['gorm',0,{slot:'armour',name:'Root-woven vest',icon:'i_shield',def:1,side:'vigil',fx:{mendstill:2},desc:'+1 defense. A turn in which you did not move mends 2.'}],
 toadstool:['gorm',1,{slot:'talisman',name:'Toadstool charm',icon:'i_tali',side:'guile',fx:{venom:3},desc:'Your poison takes 3 more every turn.'}],
 r_three:['nhal',0,{slot:'ring',name:'Three-colour ring',icon:'i_ring',side:'vigil',fx:{if:{element:.18}},desc:'Change the element from one blow to the next and it hits 18% harder.'}],
 glassrobe:['nhal',1,{slot:'armour',name:'Robe of splinters',icon:'i_cloak',bonus:{magic:1},fx:{less:{castmagic:.6}},desc:'Magic strikes +1. In a turn in which you used a skill, spells hurt you 40% less.'}],
 /* the crowned champions: a second trophy */
 mothmantle:['greywing',2,{slot:'back',name:"Moth-king's mantle",icon:'i_cloak',fx:{if:{night:.12}},desc:'At night and in the Deep you hit 12% harder.'}],
 gourd:['bloated',2,{slot:'talisman',name:'Swollen gourd',icon:'i_potion',fx:{potward:1},desc:'After you drink a potion in a fight, the next blow on you lands at half.'}],
 thorncrown:['bramblejack',2,{slot:'talisman',name:'Crown of thorns',icon:'i_tali',side:'might',fx:{thorns:4},desc:'Anything that hits you in melee takes 4.'}],
 gravecoat:['gravedigger',2,{slot:'back',name:"Gravedigger's coat",icon:'i_cloak',fx:{killpct:.1},desc:'Every foe you kill mends a tenth of your health.'}],
 keystone:['cairn',2,{slot:'talisman',name:'Keystone',icon:'idol',side:'vigil',fx:{less:{still:.8}},desc:'If you did not move this turn, the foe hits you 20% weaker.'}],
 r_weaver:['weaver',2,{slot:'ring',name:"Weaver's ring",icon:'i_ring',side:'craft',fx:{heal:{held:3}},desc:'Hitting a foe that reels or is pinned, netted or snared mends 3.'}],
 /* old Benna's shelf */
 gambeson:['smith',45,{slot:'armour',name:'Padded gambeson',icon:'i_shield',def:1,hp:8,desc:'+1 defense, +8 max health.'}],
 duelcoat:['smith',60,{slot:'armour',name:"Duelist's coat",icon:'i_shield',def:1,bonus:{melee:1},fx:{if:{first:.15}},desc:'+1 defense, melee strikes +1. Your first blow in a fight hits 15% harder.'}],
 scoutcoat:['smith',60,{slot:'armour',name:"Scout's jacket",icon:'i_shield',def:1,bonus:{ranged:1},fx:{if:{far:.1}},desc:'+1 defense, ranged strikes +1. From 4 or more tiles you hit 10% harder.'}],
 kilnrobe:['smith',60,{slot:'armour',name:"Kiln-worker's robe",icon:'i_cloak',bonus:{magic:2},fx:{if:{burning:.1}},desc:'Magic strikes +2. You hit 10% harder on a burning foe.'}],
 drovercoat:['smith',40,{slot:'back',name:"Drover's cloak",icon:'i_cloak',bonus:{melee:2},desc:'Melee strikes +2.'}],
 whetcharm:['smith',50,{slot:'talisman',name:'Whetstone charm',icon:'i_mkeen',bonus:{melee:2},desc:'Melee strikes +2.'}],
 fletchcharm:['smith',50,{slot:'talisman',name:"Fletcher's charm",icon:'i_bow',bonus:{ranged:2},desc:'Ranged strikes +2.'}],
 candlecharm:['smith',50,{slot:'talisman',name:'Candle charm',icon:'i_candle',bonus:{magic:2},desc:'Magic strikes +2.'}],
 r_runner:['smith',55,{slot:'ring',name:"Runner's ring",icon:'i_ring',fx:{legs1:1},hp:4,desc:'+4 max health. On the first turn of a fight you move 1 tile further.'}],
 r_healer:['smith',45,{slot:'ring',name:"Healer's ring",icon:'i_ring',fx:{potion:6},desc:'Potions heal 6 more.'}],
 /* the broods: a second find each */
 dustpouch:['drop','mothling',{slot:'talisman',name:'Dust pouch',icon:'i_tali',side:'guile',fx:{halfmiss:1},desc:'The first time you drop under half health in a fight, the next blow on you misses.'}],
 slimecoat:['drop','bogspawn',{slot:'armour',name:'Slime-slick coat',icon:'i_shield',hp:8,fx:{douse:1},desc:'+8 max health. Fire on you goes out after one turn.'}],
 r_gravel:['drop','stonekin',{slot:'ring',name:'Gravel ring',icon:'i_ring',side:'might',fx:{if:{crush:.15}},desc:'Everything that crushes hits 15% harder.'}],
 sapvial:['drop','thornling',{slot:'talisman',name:'Thorn-sap vial',icon:'i_potion',side:'guile',fx:{sap:2},desc:'Your first blow in every fight poisons the foe, two deep. You need no talent for it.'}],
 r_wax:['drop','ghoul',{slot:'ring',name:'Grave-wax ring',icon:'i_ring',fx:{kill:4},desc:'Every foe you kill mends 4.'}],
 r_wound:['drop','silkling',{slot:'ring',name:'Silk-wound ring',icon:'i_ring',side:'craft',fx:{reel1:1},desc:'Your first blow in every fight makes the foe reel: it moves 1 tile less.'}],
 nightpend:['drop','nightmare',{slot:'talisman',name:'Nightmare pendant',icon:'i_moon',side:'arcana',fx:{skillheal:2},desc:'Every skill you use mends 2.'}],
 /* the Master forge */
 tempermail:['forge',160,{slot:'armour',name:'Tempered mail',icon:'i_mail',def:2,rar:'epic',fx:{move:.15},desc:'+2 defense. Your class move hits 15% harder, whichever you carry.'}],
 bellows:['forge',150,{slot:'talisman',name:'Bellows charm',icon:'i_flame',rar:'epic',side:'wrath',fx:{skillmove:1},desc:'Every skill you use makes your class move ready a turn sooner.'}],
 r_butcher:['forge',140,{slot:'ring',name:"Butcher's ring",icon:'i_ring',rar:'epic',side:'might',fx:{heal:{reel:4}},desc:'Hitting a foe that reels mends 4.'}],
 /* the tempers */
 r_quick:['temper','swift',{slot:'ring',name:'Quicksilver ring',icon:'i_ring',side:'craft',fx:{legsfull:1},desc:'At full health you move 1 tile further in a fight.'}],
 gianthide:['temper','hulking',{slot:'armour',name:"Giant's hide",icon:'i_shield',hp:18,desc:'+18 max health.'}],
 redscarf:['temper','frenzied',{slot:'back',name:'Red scarf',icon:'i_cloak',side:'might',fx:{if:{half:.18}},desc:'Under half health you hit 18% harder.'}],
 plateshawl:['temper','shelled',{slot:'back',name:'Plated shawl',icon:'i_mail',def:2,desc:'+2 defense.'}],
 embercloak:['temper','ember',{slot:'back',name:'Ember-stitched cloak',icon:'i_cloak',side:'wrath',fx:{longburn:1},desc:'The fire you set burns a turn longer.'}]
};
const LANDNAME={vessa:'the Mill Road',hob:'the Reed Marsh',cinder:'the Ashlands',brakka:'the Thornwood',aldous:'the Sunken Chapel',silk:'the Webwood',skarn:"Stormcrow's Perch",rust:'the Rustfield',corve:"the Huntsman's Mere",twin:'the Echo Quarry',gorm:'the Rootwood',nhal:'the Glass Fields'};
/* the chests: quiet corners off the road, each reached on foot from the start of the game */
const CHEST55={vessa:['s',13,33,"Behind the last sheaves, where the millers ate their bread: a chest nobody came back for."],hob:['s',-1,18,"Half sunk, tied to a root with good rope. Somebody meant to come back at low water."],cinder:['s',-13,36,"Under a skin of ash, still warm on one side. The lock has melted open."],
 brakka:['s',33,14,"The thorns have grown round it and not into it. You find the way they left."],aldous:['s',8,-2,"A verger's chest. The hymn book on top has been read to pieces."],silk:['s',-15,-9,"Wrapped, and hung low. It takes a while to cut it down."],skarn:['s',1,-15,"Wedged under a cairn, out of the wind. Three black feathers keep the lid."],
 rust:['s',31,9,"A quartermaster's box. The list inside the lid is long, and every line but one is crossed out."],corve:['s',-15,15,"A hunter's cache, dry as a bone under turf and reeds."],twin:['s',46,7,"The lid falls shut behind your hand, and a moment later you hear it again."],gorm:['s',47,34,"The roots hold it up to you like a tray."],nhal:['L_nhal',37,7,"You see what is in it before you open it."]};
const LANDS55=Object.keys(CHEST55),SLOT55=Object.keys(G55),BENNA55=[];
for(const k of SLOT55){const [a,b,I]=G55[k];ITEM[k]=I;I.g55=1;
  if(a==='smith'||a==='forge'){I.price=b;I.from=a==='smith'?'the Emberfall smith':'the Emberfall forge';(a==='smith'?SMITH:SMITH3).push(k);}
  else if(a==='drop'){I.drop=b;I.from=EN[b].name+' (sometimes)';}
  else if(a==='temper'){I.temper=b;I.from='monsters that are '+({swift:'Swift',hulking:'Hulking',frenzied:'Frenzied',shelled:'Shelled',ember:'Ember-touched'})[b]+' (sometimes)';}
  else if(b===2){I.champ2=a;I.from=EN[a].name+' (champion)';}
  else{I.land=a;I.from=(b?'a monster in ':'a chest in ')+LANDNAME[a];if(b)I.guard=1;}}
for(const z of LANDS55){const [L,c,r,t]=CHEST55[z],k=SLOT55.find(k=>G55[k][0]===z&&G55[k][1]===0);CHESTS.push([L,c,r]);LOOT.push({text:t,run(){return gainItem(k);}});}

/* ---- the rules ---- */
const gx=f=>{let n=0;if(S.gear)for(const k of Object.values(S.gear)){const x=k&&ITEM[k].fx;if(x&&x[f])n+=x[f];}return n;};
const gtab=f=>S.gear?Object.values(S.gear).map(k=>k&&ITEM[k].fx&&ITEM[k].fx[f]).filter(Boolean):[];
const GIF={missed:c=>!!c.mis,marked:c=>!!c.sigil,fury:c=>!!c.gfury,held:()=>held(),reel:c=>c.slow>0,guarded:c=>!!c.poise,first:c=>!c.struck,firstshot:(c,st)=>!c.struck&&st==='ranged',third:c=>c.g3===2,night:()=>night()||S.L==='d',far:()=>dist()>=4,
  burning:c=>c.burn>0,element:(c,st,ty)=>!!c.lastTy&&!!ty&&ty!==c.lastTy,air:(c,st,ty)=>ty==='air',crush:(c,st,ty)=>ty==='crush',half:()=>S.hp<S.maxHp/2,soaked:c=>c.soaked>0,moved:()=>mvd(),still:()=>!mvd(),castmagic:(c,st)=>!!c.gcast&&st==='magic'};
/* your blow (called by treeMult, so every strike, move and skill and every "about N" on a button knows it) */
function gearMult(st,ty){const c=S.c;if(!c)return 1;let n=0;for(const t of gtab('if'))for(const k in t)if(GIF[k](c,st,ty))n+=t[k];return 1+n;}
const gmend=(n,why)=>{const h=Math.min(n,S.maxHp-S.hp);if(h<=0||S.hp<=0)return;S.hp+=h;S.c.log.push('<span class="gold">'+why+':</span> you mend '+h+'.');fx('heal','hero',h);};
const gname=f=>{const k=Object.values(S.gear||{}).find(k=>k&&ITEM[k].fx&&ITEM[k].fx[f]);return k?ITEM[k].name:'';};
/* a blow of yours has landed (strikeFoe). Once a turn, so three seals do not count as three */
function gearHit(){const c=S.c;if(!c||c.ghit)return;c.ghit=1;c.gfury=0;const first=!c.gfirst;c.gfirst=1;
  if(gx('count'))c.g3=c.g3===2?0:(c.g3||0)+1;
  for(const k of Object.values(S.gear||{})){const t=k&&ITEM[k].fx&&ITEM[k].fx.heal;if(t)for(const q in t)if(GIF[q](c))gmend(t[q],ITEM[k].name);}
  if(c.hp<=0||!first)return;
  if(gx('sap')){c.poi=Math.min(5,(c.poi||0)+gx('sap'));c.poiT=3;c.log.push('<span class="gold">Thorn-sap:</span> it is poisoned.');fx('mark','foe','poison');}
  if(gx('reel1')&&!(c.slow>0)){c.slow=1;c.log.push('<span class="gold">Silk-wound ring:</span> it reels.');fx('mark','foe','reels');}}
/* the foe's blow on you: how much gets through, and what it costs him */
function gearTaken(d,it){const c=S.c;for(const t of gtab('less'))for(const k in t)if(GIF[k](c,it.style))d*=t[k];if(c.gpot){c.gpot=0;d*=.5;c.log.push('<span class="gold">Swollen gourd:</span> the blow lands at half.');}
  return Math.max(1,Math.round(d)-(gx('oak')?c.goak||0:0));}
function gearHurt(it,blocked){const c=S.c,near=it.style==='melee'&&dist()<=1;if(gx('oak'))c.goak=Math.min(gx('oak'),(c.goak||0)+1);if(gx('fury')&&it.style==='magic')c.gfury=1;
  if(blocked&&gx('blockreel')&&c.hp>0){c.slow=Math.max(c.slow||0,2);c.log.push('<span class="gold">Bell-rope ring:</span> it reels.');fx('mark','foe','reels');}
  if(near&&gx('poisonback')&&c.hp>0){c.poi=Math.min(5,(c.poi||0)+1);c.poiT=3;c.log.push('<span class="gold">Briar collar:</span> it is poisoned.');fx('mark','foe','poison');}
  if(gx('halfmiss')&&!c.ghalf&&S.hp>0&&S.hp<S.maxHp/2){c.ghalf=1;c.slip=1;c.log.push('<span class="gold">Dust pouch:</span> it bursts. The next blow will miss.');}
  if(near&&gx('thorns')&&c.hp>0){const n=gx('thorns');c.hp=Math.max(0,c.hp-n);c.log.push('Your crown of thorns bites back for '+n+'.');fx('hit','foe',n);}}
/* the foe's turn begins. True: it fell */
function gearFoe(){const c=S.c;if(gx('mendstill')&&!mvd())gmend(gx('mendstill'),gname('mendstill'));
  if(gx('bleed')&&(c.rooted>0||c.snared>0)){const n=gx('bleed');c.hp=Math.max(0,c.hp-n);c.log.push('The hook tears at it: '+n+'.');fx('hit','foe',n);fxT+=160;return c.hp<=0;}return false;}
function gearSkill(){const c=S.c;if(!c)return;c.gcast=1;if(gx('skillheal'))gmend(gx('skillheal'),gname('skillheal'));if(gx('skillmove')){const m=MOVEA[moveNow()],k=m==='pin'?'pin':m;if(c.cd[k]>1){c.cd[k]--;c.log.push('<span class="gold">Bellows charm:</span> your move is ready a turn sooner.');}}}
/* your class move has been used and has landed */
function gearMove(a){const c=S.c;if(!c)return;if(gx('echo')&&!c.gecho){c.gecho=1;c.cd[a]=0;c.log.push('<span class="gold">Echo bell:</span> it rings back. Your move is ready again.');fx('echo','hero');}
  if(gx('movesnare')&&!c.veilMiss&&c.hp>0){c.snared=Math.max(c.snared||0,gx('movesnare'));c.log.push('<span class="gold">Spider-silk:</span> it is snared.');fx('web','foe');}}
const gearLegs=()=>{const c=S.c;return (!c||!c.rounds?gx('legs1'):0)+(gx('legsfull')&&S.hp>=S.maxHp?gx('legsfull'):0);};
function gearStart(){const c=S.c;if(gx('soak')){c.soaked=Math.max(c.soaked,gx('soak'));c.log.push('<span class="gold">Reed whistle:</span> it stands there soaked.');}}
/* the spoils: what a foe leaves of the new gear. Runs after win() has taken the foe away, c is the finished fight */
function gearWin(c,e,m,lines,card){
  if(c.burn>0&&gx('killburn')){const h=Math.min(gx('killburn'),S.maxHp-S.hp);if(h>0){S.hp+=h;lines.push('Your ash ring mends '+h+'.');}}
  {const n=gx('kill')+Math.round(S.maxHp*gx('killpct')),h=Math.min(n,S.maxHp-S.hp);if(h>0){S.hp+=h;lines.push('What you wear mends '+h+'.');}}
  const give=k=>{gainItem(k);const I=ITEM[k],r=rarOf(k);card(I.icon,rarTag(r)+'New gear · '+GSLOT[slotFor(k)].name,I.name,I.desc,worn(k)?'You put it on.':'In your Kit.','r-'+r);};
  if(e.champ){const k=SLOT55.find(k=>ITEM[k].champ2===c.key&&!ownItem(k));if(k)give(k);return;}
  if(!e.mob||!m)return;
  const L=c.retL&&c.retL!=='s'?c.retL:m.L,z=L==='s'?zoneOf(m.hc??m.c,m.hr??m.r):LANDS[L]?(LANDS[L].z||'nhal'):'',k=z&&SLOT55.find(k=>ITEM[k].land===z&&ITEM[k].guard&&!ownItem(k));
  if(k){const n=(S.flags.land55=S.flags.land55||{});n[z]=(n[z]||0)+1;if(n[z]>=2)give(k);else lines.push('<span class="calm">Something else in '+LANDNAME[z]+' carries a thing worth having.</span>');}
  const t=c.tr&&SLOT55.find(k=>ITEM[k].temper===c.tr&&!ownItem(k));if(t&&Math.random()<.35)give(t);}
