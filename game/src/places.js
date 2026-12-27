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
function placePic(n,alt){const a=placeArt(n);if(!a)return '';const W_=PLACEART.w,H_=PLACEART.h;return '<div class="ppic" role="img" aria-label="'+(alt||'')+'" style="width:100%;max-width:'+a.w*2+'px;aspect-ratio:'+a.w+'/'+a.h+';background:url(px/b17.png) '+(a.x/(W_-a.w)*100).toFixed(3)+'% '+(a.y/(H_-a.h)*100).toFixed(3)+'%/'+(W_/a.w*100).toFixed(3)+'% '+(H_/a.h*100).toFixed(3)+'%;image-rendering:pixelated;margin:0 auto 10px"></div>';}
const ROOMPIC=()=>placePic('place/pinefall/room','A small dry room behind a waterfall. Three carvings on the back wall: a lamp, a moon, a closed mouth. A smudge of soot low down.');
const placeCard=(t,b)=>notice(t,herName(b),'map');

/* -- Pinefall: the listening room -- */
const LISTENSAY=['You wait. Behind the water there is nothing at all. You had forgotten what nothing sounds like.','You wait. Nothing. Then you catch yourself listening for him, and stop.','You wait. The water holds. You can feel him through the rock now, but you cannot hear him.','You wait. The water is only just loud enough tonight.','You wait. For the first time there is something under the sound of the water. You leave before you can make out the words.'];
function ledgeCard(){const p=plGet();
  if(p.quiet!==undefined)return placeCard('Behind the water',ROOMPIC()+(night()?LISTENSAY[Math.min(4,stepOf())]:'The room is as you left it. By day it is only a dry place behind a waterfall. Someone has been sitting where you sat; or it is still your own mark in the dust.'));
  placeCard('Behind the water',ROOMPIC()+'The ledge goes further back than you thought. Somebody cut this: the marks of a lamp-miner\'s pick run along the wall, neat as knitting. A room, with nothing in it to say what it was for.<br><br>On the back wall are three carvings, worn almost flat. <i>A lamp. A moon. A closed mouth.</i><br><br>Low down beside them is a smudge of soot, where a small lamp stood. Whoever held it there was not very tall.');}
const canListen=()=>S.L==='s'&&foundIt('ledge')&&plGet().quiet===undefined&&night()&&near1(...PLACEAT.ledge);
function placeWait(){ // End turn, standing by the ledge at night: the carvings asked for exactly this
  if(!canListen())return false;if(pl().stay===S.turn)return false; // you said no a moment ago: End turn is End turn
  S.ev={key:'listen'};S.screen='event';sfx('ui');return true;}
EVENTS.listen={title:'Behind the water',bare:1,text:'The water comes down in front of you like a door. There is room on the ledge to sit.<br><br>Do you want to stay here until it gets light, #?',opts:[
 {label:'Put the lamp down and wait',sub:'',cls:'w',run(){ // the night's rise has already been added at 21:00: it is taken back once. Then the hours pass as they do when you rest in Emberfall, dawn and all
   const n=Math.min(nightRise(),S.stir),out=[];pl().quiet=S.turn;S.flags.finds.quiet=S.turn;addStir(-n,null,'folk');
   for(let i=0;i<12&&hour()!==7;i++){S.turn++;stirTurn(out);if(S.end)break;}
   audio.hush(2.6);
   return ROOMPIC()+'You put your lamp where the soot is. You keep your mouth shut. You wait.<br><br>The water is loud, and then it is even, and then you stop hearing it. And under it, where there has been something every hour of every day since the dream began, there is nothing.<br><br>You had not known how loud he was, #. The miners knew. They cut a whole room so that one person at a time could sit in it and not hear him.<br><br>When you look up, it is getting light. <span class="calm">That night the Stir did not rise: −'+n+'.</span>';}},
 {label:'Not now',sub:'',cls:'k',run(){pl().stay=S.turn+1;return 'You stay on your feet. It would be easy to sit down here and not get up for a while.';}}]};
BARK.finds.quiet=['You look rested, #. Nobody looks rested. Where did you go?','My gran used to say the miners had a room for not listening. I thought it was a thing she said to make us be quiet.'];

/* -- The Empty Landing: the scarf -- p.got: you carry it. p.scarf: 'bram' he keeps it, 'tie' you said you would take it back, 'post' it is back */
const scarfOut=()=>{const p=plGet();return foundIt('landing')&&(p.scarf==='post'||!p.got&&!p.scarf&&S.turn>=S.flags.finds.landing+10);};
const wetSteps=()=>{const h=hour(),p=plGet();if(!foundIt('landing')||S.turn<S.flags.finds.landing+10||p.scarf==='bram')return 0;return h>=21||h<7?1:h<12?(12-h)/6:0;}; // from the water to the lamp; dry by noon
Object.assign(EVENTS,{
 scarf:{title:'A red scarf',bare:1,text:'There is a red scarf on the mooring post. It was not here when you lit the lamp.<br><br>It is wet through, though it has not rained, and it is tied on with care: a double knot, the way you tie one on somebody else.',opts:[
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
  else if(lit===12&&(p.face=S.turn+1))b+='All twelve are lit. In that light the worn face can almost be made out. It is not a terrible face, #. It is an ordinary, tired one: somebody who has been up all night with children.'+say(NODES[SEALS[dayNum()%12]].enemy);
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
  pl().night=dayNum();S.ev={key:'springnight'};S.screen='event';sfx(springMood()===2?'hush':'shimmer');}
EVENTS.springnight={title:'The spring after dark',bare:1,get text(){return ['The water has gone still. There is light in it, and it is not the moon.','The water has gone still. It is lit from underneath.','The water has gone still. There is no light in it at all.'][springMood()];},
 get opts(){const had=(S.flags||{}).spring===dayNum();return [
  {label:'Look into the water',sub:'',cls:'w',run(){const m=springMood();
    return m===2?'There is something down there the size of the dark, and it has noticed you.':m===1?'The petals drift upstream. The light under them is violet, and it swells and sinks, slowly, like a chest.<br><br>'+springDeed():
    'There is a sky in it, but it is not tonight\'s sky. The stars turn while you watch, like something breathing in its sleep; and one of them is not a star. It is a lamp, a long way down, and it is walking.<br><br>'+springDeed();}},
  had?{label:'Leave it be',sub:'',cls:'k',run(){return 'You have had your cup today. You hang it back on its nail without a sound.';}}:
   {label:'Drink',sub:'',cls:'k',run(){return 'You take the cup down and drink without looking. It tastes of apples and cold stone, the same as by day.<br><br>'+springTake();}}];}};

/* -- touching a place: a tap on the thing itself, or (once, when there is something new) walking up to it -- */
const placeTap=(L,c,r)=>{if(L!=='s')return '';const e=echoTap(c,r);if(e)return e;const k=PLACETAP[c+','+r];return k&&foundIt(k==='post'?'landing':k)?k:'';};
function openPlace(k){S.pendingWorld=true;({ledge:ledgeCard,post:postCard,court:courtCard,spring:springCard,boots:bootsCard,scene:sceneCard,boat:boatCard})[k]();}
function placeStep(L,c,r){if(L!=='s')return '';const e=echoStep(c,r);if(e)return e;const p=plGet(),n=k=>Math.max(Math.abs(PLACEAT[k][0]-c),Math.abs(PLACEAT[k][1]-r))<=1;
  if(foundIt('landing')&&n('post')&&(p.scarf==='tie'||scarfOut()&&!p.scarf&&p.seen===undefined))return 'post';
  if(foundIt('court')&&n('court')&&S.turn>S.flags.finds.court&&cupsLit().filter(x=>x).length>(p.cups||0))return 'court';
  if(foundIt('spring')&&n('spring')&&night()&&p.night===undefined&&S.turn>S.flags.finds.spring)return 'spring';
  return '';}
/* small sounds that belong to a place (effects, not music): water at the falls, wind in the north, crickets in the far orchards at night. world.js asks now and then */
function placeSound(){if(S.L!=='s'||S.screen!=='map')return '';const c=S.px,r=S.pz;
  if(RING.drops.some(d=>Math.max(Math.abs(d.fall[0]-c),Math.abs(d.fall[1]-r))<=5))return 'pl_water';
  if(Math.max(Math.abs(-12-c),Math.abs(15-r))<=5)return Math.random()<.5?'pl_creak':'pl_water';if(Math.max(Math.abs(45-c),Math.abs(8-r))<=4)return 'pl_stone';
  if(inCore(c,r))return '';if(r>=CORE&&(night()||hour()>=19))return 'pl_crickets';if(r<0)return 'pl_wind';return c<0||c>=CORE?(Math.random()<.5?'pl_wind':''):'';}
