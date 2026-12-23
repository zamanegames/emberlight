/* ---------- v0.69 (batch 17, approved by the director on 23 Dec): what waits at the four quiet places, on top of the finds of v0.68 ----------
   Pinefall: behind the water nobody can hear him; wait there at night. The Empty Landing: a red scarf, and Old Bram's brother. The Broken Court:
   a cup lights for every broken seal, and you hear the demigod from before it turned. Orchard Spring: the water shows something else after dark.
   No quests, no markers. What the save remembers: S.flags.pl = {quiet, scarf, got, seen, heard:{}, cups, night}. The pictures come from px/b17.png
   (place-art.js, written by placeart.py); px.js draws them. One thread through all four is never explained: the lamp-girl. Keep it that way. */
const pl=()=>(S.flags.pl=S.flags.pl||{}),plGet=()=>(S.flags&&S.flags.pl)||{};
const foundIt=k=>!!(S.flags&&S.flags.finds&&S.flags.finds[k]!==undefined);
const near1=(c,r)=>Math.max(Math.abs(S.px-c),Math.abs(S.pz-r))<=1;
const PLACEAT={ledge:[14,-4],post:[-11,15],court:[45,7],spring:[14,37]};
const PLACETAP={'13,-4':'ledge','-11,15':'post','45,7':'court','13,36':'spring','15,36':'spring','15,37':'spring','15,38':'spring'}; // things you can touch: rock, post, statue, tree and water
const placeArt=n=>typeof PLACEART!=='undefined'&&PLACEART.s&&PLACEART.s[n]||null;
/* a picture on a card, cut out of the sheet and shown twice as large */
function placePic(n){const a=placeArt(n);if(!a)return '';const w=PLACEART.w,h=PLACEART.h;return '<div class="ppic" style="width:'+a.w*2+'px;height:'+a.h*2+'px;background:url(px/b17.png) -'+a.x*2+'px -'+a.y*2+'px/'+w*2+'px '+h*2+'px;image-rendering:pixelated;max-width:100%;margin:0 auto 10px"></div>';}
const placeCard=(t,b)=>notice(t,herName(b),'map');

/* -- Pinefall: the listening room -- */
const LISTENSAY=['You wait. Behind the water there is nothing at all. You had forgotten what nothing sounds like.','You wait. Nothing. Then you catch yourself listening for him, and stop.','You wait. The water holds. You can feel him through the rock now, but you cannot hear him.','You wait. The water is only just loud enough tonight.','You wait. For the first time there is something under the sound of the water. You leave before you can make out the words.'];
function ledgeCard(){const p=plGet();
  if(p.quiet!==undefined)return placeCard('Behind the water',placePic('place/pinefall/room')+(night()?LISTENSAY[Math.min(4,stepOf())]:'The room is as you left it. By day it is only a dry place behind a waterfall. Someone has been sitting where you sat; or it is still your own mark in the dust.'));
  placeCard('Behind the water',placePic('place/pinefall/room')+'The ledge goes further back than you thought. Somebody cut this: the marks of a lamp-miner\'s pick run along the wall, neat as knitting. A room, with nothing in it to say what it was for.<br><br>On the back wall are three carvings, worn almost flat. <i>A lamp. A moon. A closed mouth.</i><br><br>Low down beside them is a smudge of soot, where a small lamp stood. Whoever held it there was not very tall.');}
function placeWait(){ // End turn, standing by the ledge at night: the carvings asked for exactly this
  const p=plGet();if(S.L!=='s'||!foundIt('ledge')||p.quiet!==undefined||!night()||!near1(...PLACEAT.ledge))return false;
  const n=Math.min(nightRise(),S.stir);pl().quiet=S.turn;addStir(-n,null,'folk');S.flags.finds.quiet=S.turn;sfx('hush');S.pendingWorld=true;
  placeCard('Nothing',placePic('place/pinefall/room')+'You put your lamp down where the soot is. You keep your mouth shut. You wait.<br><br>The water is loud, and then it is even, and then you stop hearing it. And under it, where there has been something every hour of every day since the dream began, there is nothing.<br><br>You had not known how loud he was, #. The miners knew. They cut a whole room so that one person at a time could sit in it and not hear him.<br><br><span class="calm">Tonight the Stir does not rise: −'+n+'.</span>');return true;}
BARK.finds.quiet=['You look rested, #. Nobody looks rested. Where did you go?','My gran used to say the miners had a room for not listening. I thought it was a thing she said to make us be quiet.'];

/* -- The Empty Landing: the scarf -- p.got: you carry it. p.scarf: 'bram' he keeps it, 'tie' you said you would take it back, 'post' it is back */
const scarfOut=()=>{const p=plGet();return foundIt('landing')&&(p.scarf==='post'||!p.got&&!p.scarf&&S.turn>=S.flags.finds.landing+10);};
const wetSteps=()=>{const h=hour(),p=plGet();if(!foundIt('landing')||S.turn<S.flags.finds.landing+10||p.scarf==='bram')return 0;return h>=21||h<7?1:h<12?(12-h)/6:0;}; // from the water to the lamp; dry by noon
Object.assign(EVENTS,{
 scarf:{title:'A red scarf',text:'There is a red scarf on the mooring post. It was not here when you lit the lamp.<br><br>It is wet through, though it has not rained, and it is tied on with care: a double knot, the way you tie one on somebody else.',opts:[
  {label:'Take it with you',sub:'',cls:'w',run(){pl().got=S.turn;return 'It comes undone at once, as if it had been waiting for that. It smells of the river and, very faintly, of bread. Somebody in Emberfall made this, #.';}},
  {label:'Leave it where it is',sub:'',cls:'k',run(){pl().seen=S.turn;return 'It is not yours. You leave it moving in the wind.';}}]},
 bramscarf:{title:'Old Bram',face:'p_bram',get text(){const w=S.cls==='warrior'&&S.quests&&S.quests.bram&&S.quests.bram.st>=3;return '"The thing about oak, #, is that you never want to cut it in the—" He stops. He is looking at the scarf.<br><br>It is a while before he says anything. "My mother made two. Same wool. He was always cold on the water."<br><br>'+(w?'You know that red. There is a rag of it on the haft of the axe he kept for you.<br><br>':'')+'"Forty years he ran that ferry. Last night he ran it, he took a girl over, with a lamp, and the boat came back. Just the boat." He puts out a hand and does not touch it. "I can keep it. Or you can tie it back where he left it. I cannot choose, #. You do it."';},opts:[
  {label:'"Keep it, Bram."',sub:'',cls:'w',run(){pl().scarf='bram';S.flags.finds.scarfbram=S.turn;return 'He folds it very small and puts it inside his shirt. "He will be cold," he says. And then, after a time: "No. No, he won\'t, will he."';}},
  {label:'"I will tie it back."',sub:'',cls:'k',run(){pl().scarf='tie';return 'He nods, for too long. "Double knot," he says. "He never could do it himself."';}}]}});
function postCard(){const p=plGet();
  if(p.scarf==='tie'){p.scarf='post';S.flags.finds.scarfpost=S.turn;sfx('held');return placeCard('A double knot','You tie it the way it was: twice round, and a double knot, the way you do it for somebody else. The wind takes the end of it straight away.<br><br>You do not look at the water while you do it, #. It seems polite.');}
  if(p.scarf==='post')return placeCard('The mooring post',wetSteps()===1?'The scarf is wet again. The prints on the boards go up to the lamp and stop there, close together, like someone warming their hands.':'The scarf is dry. The knot is not quite the one you tied.');
  if(p.scarf==='bram'||p.got||!scarfOut())return placeCard('The mooring post','A groove runs round the post where a rope went through it for forty years. You can fit two fingers in it.');
  S.ev={key:'scarf'};S.screen='event';sfx('hint');}
BARK.finds.scarfbram=['Bram slept past sunrise, #. Bram. We went and checked.','Old Bram has a red scarf on. He dares you to mention it.'];
BARK.finds.scarfpost=['Bram was down at the west fence again last evening. He takes two cups with him.','There is something red on the old ferry post. You can see it from the west fence if you know where to look.'];
const SCARFEND={bram:'Old Bram is never seen without a red scarf. In the hard winter he lends it to nobody.',post:'The ferry lamp still burns on the west water. Every spring the scarf on the post is a new one, and Bram says he has no idea who knits them.'};
const scarfTalk=id=>id==='bram'&&!!plGet().got&&!plGet().scarf; // people.js talkTo: he sees it before he says anything else

/* -- The Broken Court: the cups. One sentence from each of the twelve, from before it turned. Order: SEALS, so cup 1 is Vessa's -- */
const CUPSAY={
 vessa:'I held the light, so the others could see his face. He looked at me last of all. I thought that was a kind of thanks.',
 hob:'I was the smallest, so I stood in the shallows and held his hand. It was too big to hold. I held a finger.',
 brakka:'I stood with my back to him, in case anything came. Nothing came. Nobody told me I could turn round.',
 aldous:'I kept the time. One, and breathe, and two. I have not been able to stop counting since.',
 skarn:'I told the wind to hush, and it did, which it never had before. I should have wondered why.',
 cinder:'I warmed the stones where he lay down. He said, that is nice, Maudie. Nobody had ever said it was nice.',
 twin:'We sang the low part. There was only one of us, then.',
 corve:'I did not sing. I watched the trees and moved my lips. I never told the others.',
 silk:'I made him a cover out of what we had. It was not long enough. You could see his feet, poor love.',
 rust:'I swore I would stand until he woke. He asked me not to swear it. I was young.',
 gorm:'I let the ground go soft under him. It has never quite gone hard again.',
 nhal:'I held up a glass, so he could see himself asleep. He smiled at it. I have been trying to get that smile back ever since.'};
const cupsLit=()=>SEALS.map(i=>!!(S.cleared&&S.cleared[i])); // px.js puts a light in each
const cupsNew=()=>SEALS.filter(i=>S.cleared[i]&&!(plGet().heard||{})[NODES[i].enemy]);
const CUPSATONCE=3; // voices in one visit, so the card never scrolls
function courtCard(){const p=pl(),H=p.heard=p.heard||{},nw=cupsNew(),lit=cupsLit().filter(x=>x).length,first=p.cups===undefined;p.cups=lit;sfx('cup');
  const nm=k=>EN[k].name.split(',')[0],say=k=>'<p><i>"'+CUPSAY[k]+'"</i><br><span class="dim sm">'+nm(k)+'</span></p>';
  let b=first?'You lay a hand on the stone. '+(lit?'In the ring of cups, '+(lit===1?'one holds':lit+' hold')+' a small, steady light.':'The twelve cups are dry.')+' There is a thirteenth hollow, hardly begun, that would not hold anything.<br><br>':'';
  if(nw.length){const t=nw.slice(0,CUPSATONCE);t.forEach(i=>{H[NODES[i].enemy]=S.turn;});b+=(first?'':'You touch the '+(t.length>1?'new lights':'new light')+'. ')+'It speaks, not loudly. It is a voice you know, but younger, and it is not angry yet.'+t.map(i=>say(NODES[i].enemy)).join('')+(nw.length>t.length?'<p class="calm">There are more. They have waited this long.</p>':'');}
  else if(lit===12)b+='All twelve are lit. In that light the worn face can almost be made out. It is not a terrible face, #. It is an ordinary, tired one: somebody who has been up all night with children.'+say(NODES[SEALS[dayNum()%12]].enemy);
  else if(lit)b+='The lights are steady. You touch one again, for company.'+say(NODES[SEALS.filter(i=>S.cleared[i])[dayNum()%lit]].enemy);
  else b+='Nothing answers. Not yet.';
  if(lit===12&&!nw.length&&!foundIt('twelve'))S.flags.finds.twelve=S.turn;
  placeCard('The ring of cups',b);}
BARK.finds.twelve=['They say all twelve cups are lit at the old court. My gran would have cried, #, and then said she had something in her eye.'];

/* -- Orchard Spring after dark: it shows, it takes nothing and gives nothing -- */
const springMood=()=>stepOf()>=4?2:stepOf()>=2?1:0; // which row of the picture: stars, violet, awake
function springDeed(){const o=[],l=SEALS.filter(i=>S.cleared[i]),F=(S.flags&&S.flags.finds)||{};
  if(l.length)o.push('In it, small and very clear, '+EN[NODES[l[l.length-1]].enemy].name.split(',')[0]+' is singing to somebody you cannot see.');
  if(S.quests&&S.quests.thorn&&S.quests.thorn.st===9)o.push('In it a boy walks through a wood with a hatchet, one step behind you.');
  if(F.landing!==undefined)o.push('In it a lamp burns beside black water, and there is somebody under it.');
  if(Object.keys(S.lit||{}).length===0)o.push('In it the valley is quite dark. Every brazier is where it should be, and every one is cold.');
  else o.push('In it you can count the Emberlights: '+Object.keys(S.lit).length+'. He has been counting them too.');
  return o[dayNum()%o.length];}
function springCard(){
  if(!night())return placeCard('Orchard Spring',S.flags.spring===dayNum()?'Cold, clear water, and apples on the bottom. You have had your cup today. The cup is back on its nail.':'Cold, clear water, and apples on the bottom, red as the day they dropped.');
  const m=springMood(),p=pl();p.night=dayNum();sfx(m===2?'hush':'shimmer');
  placeCard(m===2?'Do not':'The water at night',m===2?'He is looking back.':m===1?'The water has stopped moving, and it is lit from underneath. The petals on it drift upstream.<br><br>'+springDeed()+'<br><br>The cup is on its nail. You find you are not thirsty, #.':
   'After dark the water goes still and there is a sky in it. It is not tonight\'s sky. The stars turn while you watch, slowly, like something breathing in its sleep; and one of them is not a star. It is a lamp, a long way down, and it is walking.<br><br>'+springDeed()+'<br><br>The cup is on its nail. You find you are not thirsty, #.');}

/* -- touching a place: a tap on the thing itself, or (once, when there is something new) walking up to it -- */
const placeTap=(L,c,r)=>{if(L!=='s')return '';const k=PLACETAP[c+','+r];return k&&foundIt(k==='post'?'landing':k)?k:'';};
function openPlace(k){S.pendingWorld=true;({ledge:ledgeCard,post:postCard,court:courtCard,spring:springCard})[k]();}
function placeStep(L,c,r){if(L!=='s')return '';const p=plGet(),n=k=>Math.max(Math.abs(PLACEAT[k][0]-c),Math.abs(PLACEAT[k][1]-r))<=1;
  if(foundIt('landing')&&n('post')&&(p.scarf==='tie'||scarfOut()&&!p.scarf&&p.seen===undefined))return 'post';
  if(foundIt('court')&&n('court')&&S.turn>S.flags.finds.court&&cupsLit().filter(x=>x).length>(p.cups||0))return 'court';
  if(foundIt('spring')&&n('spring')&&night()&&p.night===undefined&&S.turn>S.flags.finds.spring)return 'spring';
  return '';}
/* small sounds that belong to a place (effects, not music): water at the falls, wind in the north, crickets in the far orchards at night. world.js asks now and then */
function placeSound(){if(S.L!=='s'||S.screen!=='map')return '';const c=S.px,r=S.pz;
  if(RING.drops.some(d=>Math.max(Math.abs(d.fall[0]-c),Math.abs(d.fall[1]-r))<=5))return 'pl_water';
  if(inCore(c,r))return '';if(r>=CORE&&(night()||hour()>=19))return 'pl_crickets';if(r<0)return 'pl_wind';return c<0||c>=CORE?(Math.random()<.5?'pl_wind':''):'';}
