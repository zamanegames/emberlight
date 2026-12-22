/* ---------- v0.34 (weekly review 3, plan item 4; Missing 4, "things to find"): secrets and side paths ----------
   A secret is not on the map and not in the Journal until you find it. When you walk within a few tiles of one, the ground there gives
   itself away (world.js: reeds shiver, motes rise); walk up beside it and it is yours: a short find with a story, a living-world or a
   loot side (answer 24's rotation), and from then on a small mark on the map where it was. S.flags.finds[id] = the turn you found it.
   One a run, by plan item 4. */
const SECRETS={
 // v0.35 (living world): the charcoal-burners' gap. Found from the Thornwood path, it parts the living thorns at GAP without fire: a way
 // to the dream shard behind them before Cinder's coal. At night the burners' fire burns there, and the square knows about it.
 burners:{L:'s',at:[28,16],name:"The charcoal-burners' gap",kind:'living',title:'A gap in the thorns',
  text:'The living thorns here are not living all the way through. Someone has cut a low road under them and kept it cut: the stems are charred at the ends, the way a burner trims them, and there is a smell of old smoke. Fresh boot-marks go in. Nobody from Emberfall walks the Thornwood any more, #. Somebody does.<br><br>Behind the thorns, a cold fire-pit, a burnt pot, and, stuck in the bark of the last stem, a sliver of something that glows.',
  run(){return '<span class="calm">The burners\' road is open: you can walk through the thorns here without fire.</span>';}},
 // v0.36 (builds and loot): the lamp-miners' side room. A loose stone in the long east corridor of the deep, and behind it a room the
 // lamp-miners cut and left: one piece of their kit for each kind of hero. You take the one made for your own class (answer 64).
 miners:{L:'d',at:[25,15],name:"The lamp-miners' side room",kind:'loot',title:'A loose stone',
  text:'One stone in the corridor wall rings hollow. It comes out in your hands, #, and behind it is a room the size of a cart, cut square: three pegs, three bundles in oilcloth, and a slate with a miner\'s mark for each. <i>"Axe-hand. Bow-hand. Lamp-hand. Whoever comes down after us, take yours and leave the rest."</i><br><br>Nobody has. You take yours.',
  run(){const k=MINERKIT[S.cls]||MINERKIT.warrior;return gainItem(k)||'<span class="calm">Yours is already on your back.</span>';}},
 ferry:{L:'s',at:[9,18],name:"The ferryman's tally",kind:'story',title:'Under a flat stone',
  text:'Wrapped in eel-skin under a flat stone in the reeds: a tin box, and in it a ferryman\'s tally. Forty years of crossings to the Gate, one notch a soul, back when the Gate still opened. The last line is in a shakier hand: <i>"Took the lamp-girl over. Would not pay. Said he would settle it when he woke."</i><br><br>Under the tally, twenty old coins with a sleeping face on them, and a stoppered potion someone meant to come back for. You put the stone back the way you found it, #.',
  run(){S.gold+=20;S.potions+=1;return '<span class="calm">+20 gold, +1 potion.</span>';}},
};
const secretNear=(L,c,r)=>{const F=(S.flags&&S.flags.finds)||{};for(const id in SECRETS){const X=SECRETS[id];if(X.L===L&&!F[id]&&Math.max(Math.abs(X.at[0]-c),Math.abs(X.at[1]-r))<=1)return id;}return null;};
const secretsFound=()=>Object.keys((S.flags&&S.flags.finds)||{}).filter(k=>SECRETS[k]).length;
function findSecret(id){const X=SECRETS[id];(S.flags.finds=S.flags.finds||{})[id]=S.turn;const extra=X.run()||'';gainXp(6);sfx('secret');
  notice(X.title,herName(X.text)+'<br><br><span class="gold">A secret: '+X.name+'.</span> '+extra+' <span class="calm">Finds: '+secretsFound()+' of '+Object.keys(SECRETS).length+'. It is on your map now.</span>','map');}

// v0.35: the burners' gap: these thorn tiles are open once the burners' secret is found (passable() asks; world.js takes their props away)
const GAP={s:[[28,16],[28,15]]};
function gapOpen(L,c,r){return !!(S&&S.flags&&S.flags.finds&&S.flags.finds.burners)&&!!GAP[L]&&GAP[L].some(([x,z])=>x===c&&z===r);}
const burnersLit=()=>!!(S.flags&&S.flags.finds&&S.flags.finds.burners)&&(hour()>=19||hour()<6); // the burners' fire, at night
BARK.finds={burners:['Someone\'s burning charcoal in the Thornwood, #. At night. Who would?','There\'s charcoal on the gatepost again. Nobody knows who leaves it.','Bram says the burners never left. He says it like it\'s nothing.']};
// v0.36: the lamp-miners' kit, one piece per class, found in their side room (SECRETS.miners). Epic: a loot moment worth the walk.
Object.assign(ITEM,{
 minerharness:{slot:'back',name:"Lamp-miner's harness",icon:'i_cloak',hp:8,bonus:{melee:1},rar:'epic',from:"The lamp-miners' side room (a secret, Warrior)",desc:'+8 max health, melee strikes +1. Leather and iron rings, made to carry a pick all day.'},
 minerquiver:{slot:'back',name:"Lamp-miner's sling-bag",icon:'i_bow',def:1,bonus:{ranged:2},rar:'epic',from:"The lamp-miners' side room (a secret, Ranger)",desc:'+1 defense, ranged strikes +2. They hunted rats down here, and never missed one.'},
 minercandle:{slot:'talisman',name:"Lamp-miner's candle",icon:'i_candle',pot:.15,hp:4,rar:'epic',from:"The lamp-miners' side room (a secret, Mage)",desc:'Your skills hit 15% harder, +4 max health. It has been burning in the dark for forty years and is no shorter.'}});
const MINERKIT={warrior:'minerharness',ranger:'minerquiver',mage:'minercandle'};
// v0.38 (living world, plan item 4): the old skeps. Wenna's mother kept bees behind the far apple trees before the lamps went out, and
// nobody told the bees. Found from the orchard, they stay: by day they work the orchard (world.js), and once a day a comb mends you.
SECRETS.bees={L:'s',at:[1,23],name:'The old skeps',kind:'living',title:'Straw hives in the nettles',
 text:'Behind the last apple trees, three straw skeps sit on a plank, half sunk in nettles. They should be empty. They are humming. Wenna\'s mother kept bees here before the lamps went out, #, and nobody ever told the bees.<br><br>The comb is heavy and dark gold. You take a piece and leave the rest. They let you.',
 run(){return honeyTake();}};
const HONEY=10; // health from a comb; once a day, by walking up to the skeps
const honeyReady=()=>!!(S.flags&&S.flags.finds&&S.flags.finds.bees)&&S.flags.honey!==dayNum();
const beesOut=()=>!!(S.flags&&S.flags.finds&&S.flags.finds.bees)&&hour()>=7&&hour()<19; // they work the orchard by day
function honeyTake(){S.flags.honey=dayNum();S.flags.combs=(S.flags.combs||0)+1;const h=Math.min(HONEY,S.maxHp-S.hp);S.hp+=h;sfx('bees');
  const [c,r]=SECRETS.bees.at;(S.gfx=S.gfx||[]).push({k:'honey',c,r,tc:c,tr:r,gi:-1,h});
  return '<span class="good">A comb from the old skeps'+(h?': +'+h+' health':'')+'.</span> <span class="calm">They make more by tomorrow.</span>';}
function honeyAt(){if(S.L!=='s'||!honeyReady())return '';const [c,r]=SECRETS.bees.at;return Math.max(Math.abs(S.px-c),Math.abs(S.pz-r))<=1?honeyTake():'';}
BARK.finds.bees=['The old skeps are humming again, #. Wenna cried, then she put the kettle on.','Honey on the bread today. Nobody asks where from.','Bees in the apple trees. In this valley. Imagine.'];
// v0.39 (builds and loot, plan item 4: the deep's west walks): the Gate-warden's cell. A door in the wall of the long west corridor of the
// deep, rusted shut; inside, the cell of the warden who kept the Gate's road when it still opened, and his three rings, one for each way a
// hero guards (answer 64). You take your own class's: it makes your own way stronger and never lends you another's (answer 76).
//   Warrior: Stand fast answers +3.  Ranger: an aimed shot also staggers.  Mage: a guard against a big move you heard coming blocks 80%.
SECRETS.warden={L:'d',at:[12,9],name:"The Gate-warden's cell",kind:'loot',title:'A door in the corridor wall',
 text:'Halfway down the west walk, the wall has a door in it, iron, rusted to the frame. It gives on the third shove, #. A cell: a cot, a peg, a slate of names with every name struck through but one, and his own at the bottom, not struck. <i>"Kept the road. Kept the lamp. Waited."</i><br><br>On the peg hang three rings on a cord: one scratched with an axe, one with a bow, one with an eye. You take yours. The other two you leave for whoever comes next.',
 run(){const k=WARDKIT[S.cls]||WARDKIT.warrior;return gainItem(k)||'<span class="calm">Yours is already on your hand.</span>';}};
Object.assign(ITEM,{
 r_wardw:{slot:'ring',name:"Warden's axe-ring",icon:'i_ring',style:'melee',rar:'epic',from:"The Gate-warden's cell (a secret, Warrior)",desc:'Stand fast answers 3 harder. Iron, worn smooth on the inside.'},
 r_wardr:{slot:'ring',name:"Warden's bow-ring",icon:'i_ring',style:'ranged',rar:'epic',from:"The Gate-warden's cell (a secret, Ranger)",desc:'An aimed shot also staggers: the foe moves 1 tile less next turn. Horn, with a groove for the string.'},
 r_wardm:{slot:'ring',name:"Warden's eye-ring",icon:'i_ring',style:'magic',rar:'epic',from:"The Gate-warden's cell (a secret, Mage)",desc:'Guard against a big move you heard coming and it blocks 80%, not 60%. Glass, and something moves in it.'}});
const WARDKIT={warrior:'r_wardw',ranger:'r_wardr',mage:'r_wardm'};
const wardOn=cls=>S.cls===cls&&worn(WARDKIT[cls]);
const wardStand=()=>wardOn('warrior')?3:0; // standDmg adds it
function wardAim(){const c=S.c;if(!wardOn('ranger')||c.slow>0)return;c.slow=1;c.log.push('<span class="gold">Warden\'s ring:</span> the aimed shot knocks it off its stride. It moves 1 tile less.');fx('stagger','foe');fx('mark','hero','warden');S.flags.warden=(S.flags.warden||0)+1;}
function wardBlock(t){if(!wardOn('mage')||!BIGNEXT.includes(t))return 1;const c=S.c;c.log.push('<span class="gold">Warden\'s ring:</span> you heard it coming, and you were ready.');fx('mark','hero','warden');S.flags.warden=(S.flags.warden||0)+1;return .5;}
BARK.finds.warden=['Someone opened the warden\'s door, #. My gran said it was never to be opened. She said a lot of things.','There was a warden on the Gate road once. He waited. That was the whole job.'];
// v0.40 (story and lore, weekly review 4 plan item 6: a story find in the deep): the children's wall. Halfway along the deep's long south
// walk, the lamp-miners' children drew in chalk what their parents told them about the lake: the god asleep, and the twelve who sang him
// down, hand in hand, before the dream got into them. Finding it, you hum the song under your breath: the Stir drops a little, once.
SECRETS.chalk={L:'d',at:[17,25],name:"The children's wall",kind:'story',title:'Chalk on the wall',
 text:'Low down on the wall, at the height a child would reach: chalk. A big face asleep in a lake, drawn round and round until the chalk ran out. Twelve small people round it holding hands, each with a mouth drawn open, singing. Under them, in careful letters: <i>THE TWELVE SING HIM DOWN.</i><br><br>Someone has rubbed out three of the twelve and drawn them again, crooked and with teeth. At the very edge, smaller, a thirteenth with a lamp and no face. Under that, in a grown-up\'s hand: <i>whoever comes.</i><br><br>You find you know the tune they were singing, #. You hum it on the way out.',
 run(){addStir(-3,null,'folk');return '<span class="calm">Somewhere under the lake, he sleeps a little deeper: Stir −3.</span>';}};
BARK.finds.chalk=['Do you know what the miners\' children used to sing, #? I didn\'t think I remembered it.','Somebody was humming the old lamp song in the square last night. Nobody owns up.','My gran said the twelve sang him to sleep once. Then they stopped singing.'];
