/* ---------- v0.78 (ideas board G-1 and C-1, the director 27 Dec 2026; art: ChatGPT, batch 21): the world remembers ----------
   THE ORCHARD (G-1): the morning after the sleepwalkers, a row of work boots stands outside the inn with one pair missing. Big bare footprints lead to it.
   You walked them home: back to the orchard. You followed them: from the lake to the inn. Two scenes, worth exactly the same (ECHOPAY). S.flags.orch = {way, t, seen, got}.
   THE MARSH (C-1): when Hob falls, rib tips show in the reeds south of him; at the next dawn the marsh has sunk and an old boat stands there. S.flags.hobt = the turn
   he fell (a save from before has none: there the marsh is low at once); S.flags.boat = the turn you took the little boat.
   No quests, no markers, nothing in the Journal. No tile changes what it is: the pools stay solid, the fords stay fords. px.js draws all of it from px/b21.png. */
const B21={'boots-row':[0,0,64,32],'boots-full':[0,32,64,32],'print-side':[64,0,32,32],'print-up':[96,0,32,32],'print-turn':[128,0,32,32],'scene-orchard':[0,64,64,64],'scene-inn':[64,64,64,64],
 'wreck-hint':[0,128,128,96],wreck:[128,128,128,96],'wreck-find':[192,0,32,32],'wreck-empty':[224,0,32,32],'pool-low-long':[64,32,64,32],'pool-low-small':[128,32,32,32],'mud-1':[160,32,32,32],'mud-2':[192,32,32,32],'reeds-down':[224,32,32,32],ring:[0,224,64,32,4,180]};
const nextDawn=t=>(Math.floor(t/24)+1)*24; // the first 7:00 after turn t (hour() is (7+turn)%24)
const echo=()=>(S.flags&&S.flags.orch)||{};
/* -- the orchard -- */
const BOOTAT=[0,42],SCENEAT=[[[3,26],[4,26]],[[2,42]]];
const TRAILS=[[[-1,42],[0,42],[1,42],[2,42],[3,42],[4,42],[5,42],[6,42],[7,42],[7,41],[7,40],[7,39],[7,38],[7,37],[7,36],[7,35],[7,34],[7,33],[7,32],[7,31],[7,30],[7,29],[7,28],[7,27],[7,26],[6,26],[5,26]],[[16,33],[15,33],[14,33],[14,34],[14,35],[13,35],[12,35],[11,35],[10,35],[9,35],[8,35],[7,35],[6,35],[5,35],[4,35],[3,35],[3,36],[3,37],[3,38],[3,39],[3,40],[3,41],[3,42]]]; // walked home: inn to orchard. followed: from the lake, over the bridge, round the inn to its door
const bootsOut=()=>{const e=echo();return e.way!==undefined&&S.turn>=nextDawn(e.t)&&(e.got===undefined||S.turn<nextDawn(e.got)+48);}; // two days after they are whole again, people have gone back to wearing them
const bootsFull=()=>{const e=echo();return e.got!==undefined&&S.turn>=nextDawn(e.got);};
const trailOut=()=>{const e=echo();return bootsOut()&&e.got===undefined?e.way:-1;};
const ECHOPAY=()=>{S.potions+=1;addStir(-3,null,'folk');return '<span class="calm">+1 potion. Stir −3.</span>';}; // the same for both
{const [a,b]=EVENTS.walkers.opts;[a,b].forEach((o,i)=>{const run=o.run;o.run=()=>{(S.flags=S.flags||{}).orch={way:i,t:S.turn};return run();};});}
function bootsCard(){const e=echo();e.seen=S.turn;sfx('hint');
  placeCard('A row of boots',e.got!==undefined?'Five pairs, and a gap that will not be there tomorrow.':'Work boots, toes to the wall of the inn. In every pair the laces are tied together, left to right, with a good hard knot. You need to be awake to undo a knot like that, #. That is what it is for.<br><br>Five pairs. Where the sixth should stand there is only the mark of it in the dust, and beside the mark, a bare foot. A big one. '+(e.way===0?'Then another, walking away.':'It is pointing at the inn.'));}
function sceneCard(){const e=echo();if(e.got!==undefined)return;e.got=S.turn;(S.flags.finds=S.flags.finds||{}).boots=S.turn;sfx('secret');gainXp(6);
  placeCard(e.way===0?'Under the apple tree':'By the door',(e.way===0?
   'The missing boots. They are full to the top with apples, and the laces are still tied.<br><br>Beside them the grass is pressed flat, the length of one tall person. Nobody dropped here, #, and nobody was led. Somebody walked back to the place they were most afraid of, lay down on purpose, and slept until morning. And stayed put.<br><br>There is a bottle in with the apples, and a bit of slate: <i>"For whoever turned us round."</i>':
   'The missing boots. They are full to the top with lake sand, and the laces are still tied.<br><br>You follow the prints with your eyes, back up to the water. Somebody woke down there in the dark, #, up to the knees, with nobody to fetch them. They stopped. They turned round. They walked all the way home, by themselves, awake. Nobody has ever done that before.<br><br>On the sand lies one of the old offerings, the kind you know. There is a bottle in the other boot, and a bit of slate: <i>"Found the way back. Yours."</i>')+'<br><br>'+ECHOPAY());}
BARK.finds.boots=['Six pairs outside the inn again, #. All six. I counted twice.','I slept. All night. In my own bed. Do not tell the others, they will want to know how.','We tie our laces together at night now. It is Bram\'s knot. Nobody asks where Bram learned it.'];
/* -- the marsh -- */
const HOBN=NODES.find(n=>n.enemy==='hob').id,WRECK=[8,19],BOATAT=[8,17]; // WRECK: the foot of the picture, in tiles. One row lower and the orchard's crowns hide it
const marshStage=()=>!S||!S.cleared||!S.cleared[HOBN]?0:S.flags&&S.flags.hobt!==undefined&&S.turn<nextDawn(S.flags.hobt)?1:2; // 0 as ever, 1 the first tips, 2 sunk
const LOWPOOL=[['pool-low-long',7,13],['pool-low-long',2,14],['pool-low-small',2,17]],LOWMUD=[['mud-1',6.35,13.1],['mud-2',8.6,12.95],['mud-1',3.55,14.15],['mud-2',2.45,17.2],['reeds-down',6,13],['reeds-down',4,15],['reeds-down',1,17]];
const LOWTILE=new Set(['7,13','8,13','2,14','3,14','2,17']);
function hobFell(lines){S.flags.hobt=S.turn;lines.push('<span class="calm">Behind you the marsh lets out a long breath. Something dark is standing in the reeds that was not there before.</span>');setTimeout(()=>sfx('pooldry'),1500);}
function marshDawn(){if(marshStage()!==2||S.flags.hobt===undefined||S.flags.hobn)return '';S.flags.hobn=true;return '<span class="gold">Word from Orrin\'s kiln:</span> the marsh went down in the night. There is a boat in it.';}
function boatCard(){if(S.flags.boat!==undefined)return placeCard('The old boat','The shape of it is still there in the mud, no longer than your hand. The water has not come back for it.');
  S.flags.boat=S.turn;(S.flags.finds=S.flags.finds||{}).boat=S.turn;sfx('secret');gainXp(6);addStir(-3,null,'folk');
  placeCard('The old boat','She must have gone down before anyone in Emberfall was born. A tree has grown up through her since. A coat still hangs on its nail.<br><br>Between the ribs sits another boat, no longer than your hand, cut from a single piece of root. It has been held so much that the wood has gone round. On one side there is a groove, where a thumb went. It is a very small thumb, #.<br><br>All that water. You had thought he was keeping people out of it.<br><br>You take the little boat with you. It should be somewhere dry.<br><br><span class="calm">Somewhere under the lake, something is a little easier in its sleep: Stir −3.</span>');}
BARK.finds.boat=['The marsh has gone down, #. My washing dries now. I do not know why that makes me want to cry.','There was always a boat in that story. I thought they put it in to make it longer.'];
/* -- touching and walking up to them: places.js asks here first -- */
const near2=([c,r],x,y)=>Math.max(Math.abs(c-x),Math.abs(r-y))<=1;
function echoTap(c,r){const w=trailOut();if(w>=0){if(c===BOOTAT[0]&&r===BOOTAT[1])return 'boots';if(SCENEAT[w].some(([x,y])=>x===c&&y===r))return 'scene';}
  return marshStage()===2&&(c===BOATAT[0]&&r===BOATAT[1]||(c===7||c===8)&&r===18)?'boat':'';}
function echoStep(c,r){const w=trailOut();if(w>=0){if(SCENEAT[w].some(p=>near2(p,c,r)))return 'scene';if(echo().seen===undefined&&near2(BOOTAT,c,r))return 'boots';}
  return marshStage()===2&&S.flags.boat===undefined&&near2(BOATAT,c,r)?'boat':'';}
