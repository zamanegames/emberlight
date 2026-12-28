/* ---------- v0.27 (weekly review 2, plan items 1 and 9; answers 34, 44): the people of Emberfall, on the map.
   Tap one and you walk up to them. Each says a short line that follows the valley. v0.96 (the director, 28 Dec, answer 140): no question and no
   reward any more; not everybody needs a job. They also keep the two weapons you did not start with: the first is lent
   after LENDKILLS monsters, the second after the first seal. '#' is the hero's name. No pill, no building, no resource. */
const LENDKILLS=3,SLINGSAY='Hild takes it off the nail by the door. "Aske\'s. Arrows skip off stone, #. A stone does not."';
const PEOPLE={
 bram:{name:'Old Bram',spr:'p_bram',at:[6,44],wpn:'axe',lend:'Ask for his spare axe',
  lendSay:'Old Bram takes it down off two nails. "Let the weight do it, #. You are only there to aim."',
  say:['"Twelve of them. One of you. I have seen worse odds, #. Not often."','"Keep the edge clean and something solid at your back."'],
  seal:'"So they bleed. Good. Go and bleed the next one."',fell:'"You got up again. That is the only part that counts."',
  rise:'"Sharpen everything, #. Tonight it comes to us."',late:'"Finish them, #. Then go and finish their father."'},
 hild:{name:'Hild',spr:'p_hild',at:[-3,43],wpn:'bow',lend:'Ask for the hunting bow',
  lendSay:'Hild has already strung it. "It pulls left, #. So did he."',
  say:['"Tracks on the east road. Too many legs. Stay sharp, #."','"Shoot first, #. Apologise to nobody."'],
  seal:'"I heard it die from here. Clean work."',fell:'"I dragged you back in. Next time, move your feet."',
  rise:'"Nothing sings out there tonight. Something is hunting."',late:'"Save one arrow for the lake, #."'},
 pell:{name:'Pell the baker',spr:'p_pell',at:[5,42],wpn:'wand',lend:'Ask for the oven rod',
  lendSay:'Pell pulls it out of the oven by the wrong end, swears, and hands you the right one. "It lights first time, #. It lights when you do not want it to, as well."',
  say:['"Eat first. Nobody kills a god on an empty stomach."','"The bread is hot and the road is not. Take some, #."'],
  seal:'"A big one down? Then tonight we eat like it."',fell:'"You look like something I burned. Sit."',
  rise:'"I bake with a knife on the table now."',late:'"Come back alive, #, and you never pay for bread again."'},
 /* v0.37 (answer 70, plan item 11): Master Orrin, on the map at his kiln west of the reeds. He lends nothing (Pell keeps the oven rod);
    he gives the Mage's story quest himself and talks a Mage through its steps. Everyone can walk up to him and answer his one question. */
 orrin:{name:'Master Orrin',spr:'p_orrin',at:[1,17],wpn:null,kiln:[1,16],
  say:['"Fire does not care who you are, #. That is why I trust it."','"Power is easy. Stopping is the hard part."'],
  seal:'"I felt it go out. One less thing burning in the dark."',fell:'"You burned too fast. Learn to smoulder."',
  rise:'"The flames lean toward the lake. He is turning over."',late:'"When he wakes, give him everything, #. Keep nothing."'}
};
const herName=t=>t.replace(/\s?#\s?([.,:!?])/g,(S.name?' '+S.name:' friend')+'$1').replace(/#/g,S.name||'friend').replace(/^"\s/,'"');
const personAt=(L,c,r)=>L==='s'?Object.keys(PEOPLE).find(k=>PEOPLE[k].at[0]===c&&PEOPLE[k].at[1]===r)||'':'';
const stylesOwned=()=>['melee','ranged','magic'].filter(s=>S.wield&&S.wield[s]);
/* v0.36 (answer 68, plan item 9): the Ranger falls most to stone (Stone-kin, Old Cairn, the Twin), which shrugs off arrows. Hild lends a
   Ranger her late husband's fowler's sling (ranged, crush: what breaks stone) after the first kill, so it does not wait for 30 gold at the smith.
   (node sim.js 24 ranger: 3.5 falls a game, sling after 3 kills; 2.6, sling after 1 kill, and no Thornling falls.) */
const lendWpn=id=>id==='hild'&&S.cls==='ranger'?'sling':PEOPLE[id].wpn,slingLend=id=>!!lendWpn(id)&&lendWpn(id)!==PEOPLE[id].wpn; // v0.37: Orrin lends nothing (wpn null)
const canLend=id=>{const k=lendWpn(id),w=WPN[k];if(!S.wield||!w)return false;if(slingLend(id))return !S.weapons.includes(k)&&S.kills>=1;if(S.wield[w.style])return false;const n=stylesOwned().length;return n<2?S.kills>=LENDKILLS:sealsDone()>=1;};
const lenders=()=>Object.keys(PEOPLE).filter(id=>!lendWpn(id)?false:slingLend(id)?!S.weapons.includes('sling'):!S.wield[WPN[PEOPLE[id].wpn].style]);
const folkNews=id=>id==='tobit'?tobNews():canLend(id)||id==='hild'&&!!(S.flags.bounty&&S.flags.bounty.done)||!!(typeof chainLine==='function'&&chainLine(id)); // v0.28: or the next step of your class quest // the gold mark over a head: something to ask, or something to lend
function lendHint(){const all=lenders().filter(canLend);if(all.some(slingLend)&&!S.flags.lendsl){S.flags.lendsl=1;return '<span class="gold">First blood. Hild in Emberfall has a sling for you:</span> arrows skip off stone, and a stone does not. Walk up to her.';} /* v0.36 (answer 68) */const l=all.filter(id=>!slingLend(id));if(!l.length)return '';const key='lend'+stylesOwned().length;if(S.flags[key])return '';S.flags[key]=1;
  return '<span class="gold">'+(S.flags.lend2?'A seal is broken. ':'Three down, and Emberfall saw it. ')+l.map(id=>PEOPLE[id].name).join(' or ')+' will lend you a weapon:</span> walk up to them in Emberfall.';}
// v0.39 (interface): the build card's style tiles say where the next weapon comes from (who lends it, and how close you are).
function styleNote(st){const k=S.wield&&S.wield[st];
  if(!k){const id=['bram','hild','pell'].find(i=>!slingLend(i)&&WPN[lendWpn(i)]&&WPN[lendWpn(i)].style===st);if(!id)return '';const P=PEOPLE[id];
    if(canLend(id))return '<i class="bsn go">'+P.name.replace(/^Old |^Pell the baker$/,m=>m==='Old '?'':'Pell')+' has one: ask</i>';
    return '<i class="bsn">'+P.name.replace(/^Old |^Pell the baker$/,m=>m==='Old '?'':'Pell')+' lends one'+(stylesOwned().length<2?' · '+Math.min(LENDKILLS,S.kills)+'/'+LENDKILLS+' kills':' · after a seal')+'</i>';}
  return '';}
function talkTo(id){if(!PEOPLE[id])return;if(scarfTalk(id)){S.ev={key:'bramscarf'};S.screen='event';sfx('talk_'+id);return;} /* v0.69 */S.person=id;S.ptalk='';S.unpask=0;S.screen='person';sfx('talk_'+id);}
function personLine(id){const P=PEOPLE[id],d=S.flags.deed;
  {const cl=chainLine(id);if(cl)return cl;} // v0.28: your class quest comes first
  if(d&&d.k==='fell'&&dayNum()-d.day<=1)return P.fell;
  if(stepOf()>=3)return P.rise;
  if(sealsDone()>=8)return P.late;
  return sealsDone()>=1&&dayNum()%2?P.seal:P.say[dayNum()%P.say.length];}
function personAct(a,v){const id=S.person,P=PEOPLE[id];if(S.screen!=='person'||!P)return false;if(id==='tobit')return tobAct(a,v);
  if(a==='pbounty'&&id==='hild'){const t=payBounty();if(!t)return false;S.ptalk=t;return true;} // v0.30
  if(a==='plend'){if(!canLend(id))return false;const sl=slingLend(id);S.ptalk=gainWeapon(lendWpn(id),herName(sl?SLINGSAY:P.lendSay));if(sl)S.wield.ranged='sling';sfx('chest');return true;}
  return false;}
V.person=()=>{if(S.person==='tobit')return tobitView();const id=S.person,P=PEOPLE[id],lend=canLend(id),qk={bram:'bram',hild:'hild',orrin:'orrin'}[id],Q=QUESTS[qk],q=Q&&Q.cls===S.cls&&S.quests[qk];
  const body=S.ptalk||'<p class="pline">'+herName(personLine(id))+'</p>';
  const w=WPN[lendWpn(id)],later=w&&!slingLend(id)&&!S.wield[w.style]&&!lend?`<p class="dim sm"><img class="ic" alt="" style="width:24px;height:24px;vertical-align:middle" src="${url(w.icon)}"> ${w.name}: ${stylesOwned().length<2?'lent once you have beaten '+LENDKILLS+' monsters ('+Math.min(LENDKILLS,S.kills)+' of '+LENDKILLS+')':'lent once you have broken a seal'}.</p>`:'';
  return `<div class="person"><img class="pface" alt="" src="${portrait(P.spr)}"><h2>${P.name}</h2></div><div class="panel psay">${body}${q&&q.st===1?`<p class="calm sm">${Q.name}: ${q.n} of ${Q.need}.</p>`:q&&(q.st===2||q.st===3)?`<p class="calm sm">${Q.name}, step ${q.st} of 3: ${CHAIN[qk].steps[q.st-1]}${q.st===2?' ('+CHAIN[qk].find.where+')':''}.</p>`:''}${later}</div>
  ${id==='hild'?bountyPanel():''}
  <div class="stack">${id==='hild'&&S.flags.bounty&&S.flags.bounty.done?btn('pbounty','','Collect the bounty','She counts it out of the chimney tin','go',false,'i_coin'):''}${lend?btn('plend','',slingLend(id)?"Ask for the fowler's sling":P.lend,w.name+': '+STYLE[w.style].name.toLowerCase()+', reach '+RANGE[w.style][1]+'. Yours to keep.','go',false,w.icon):''}
  ${btn('map','','Walk on','',lend?'':'go')}</div>`;};

/* ---------- v0.28 (weekly review 2, plan items 2 and 11; answer 16): each class quest grows to three steps, ending in a small boss.
   Step 1 is the old "kill three" (it still pays the class weapon). Step 2: walk to a place and find out something about who you were before
   the dream came (the hero's story: why you, why now). Step 3: a small boss waits nearby, one the class's own weapon answers.
   The villager who gave it (Bram, Hild, or, since v0.37, Master Orrin at his kiln) talks you through it. q.st: 1 kill, 2 find, 3 boss, 9 done. '#' = the hero's name. */
Object.assign(EN,{
 stumpfather:{name:'The Stump-father',kind:'What grew out of the tree Bram spared',spr:(typeof window!=='undefined'&&window.ART&&ART.img['stump-father'])?'art_stump':'thornling',style:'ranged',body:'plant',hp:46,atk:6,def:1,pat:['hit','heavy','hit','heavy'],xp:20,gold:20,mob:true,qb:'bram',spd:2,sense:3,leash:1,
  tell:'A walking stump as tall as a door, rooted where it stands. It flings thorns from a distance and hates anything that comes close.'},
 lampeater:{name:'The Lamp-eater',kind:'The moth that ate Aske\'s lamp',spr:(typeof window!=='undefined'&&window.ART&&ART.img['lamp-eater'])?'art_lamp':'mothling',style:'magic',body:'wing',hp:42,atk:6,def:0,pat:['hit','veil','heavy','hit'],xp:20,gold:20,mob:true,qb:'hild',spd:3,sense:3,leash:1,
  tell:'A moth as wide as a cart, still glowing with somebody else\'s lamplight. It hides in its own dust, then comes in with its light.'},
 drainmouth:{name:'The Drain-mouth',kind:'What pushes the marsh up the kiln drain',spr:(typeof window!=='undefined'&&window.ART&&ART.img['drain-mouth'])?'art_drain':'bogspawn',style:'melee',body:'fluid',hp:50,atk:6,def:1,pat:['hit','undertow','heavy','hit'],xp:20,gold:20,mob:true,qb:'orrin',spd:2,sense:3,leash:1,
  tell:'A mouth in the reeds the size of a well, with an arm of black water. It grabs what stands beside it and pulls.'}
});
const CHAIN={
 bram:{giver:'bram',steps:['Kill three Thornlings','Find Bram\'s old hut in the Thornwood','Put down the Stump-father'],
  next:'Old Bram, when you bring the axe home: "There is a hut in the Thornwood that was mine. I left something there for you, #, the winter you were born. Go and get it before the hedge does."',
  find:{at:[25,18],name:'Bram\'s old hut',where:'in the Thornwood',title:'Bram\'s old hut',
   text:'Four walls and no roof. On the lintel, thirty notches, and under the last one a name: #. Inside, wrapped in oilcloth, a child\'s axe with a red rag on the haft.<br><br>A note, in Bram\'s square hand: <i>"The night you were born the lake breathed out, and every dog in Emberfall lay down at once. Your mother said you did not cry. You listened. I cut no tree that winter. I kept one for you to grow into."</i><br><br>Behind the hut, the tree he kept has gone wrong. It is walking.'},
  boss:{k:'stumpfather',at:[29,15]},
  say2:'"The hut, #. North-east, past the hedge-things. It will be smaller than you remember. You were smaller."',
  say3:'"That tree. I should have cut it. Go on, #. It always liked you better too."',
  done:'The stump comes down the way a good tree should, all at once. Old Bram walks out to see it on his own two feet, which he has not done in a year. "There," he says. "Now you know why it is you, #. You were listening before you could talk."'},
 hild:{giver:'hild',steps:['Kill three Mothlings','Find Aske\'s last camp, south of the mill','Put down the Lamp-eater'],
  next:'Hild, when you string the bow: "He never came home, #, but his camp is still out there, south of the mill. He wrote everything down. Read what he wrote."',
  find:{at:[8,28],name:'Aske\'s last camp',where:'south of the mill',title:'Aske\'s last camp',
   text:'A cold fire ring, a bedroll the moths have been at, and a book in a tin. Most of it is tracks and weather. The last page is in a hurry:<br><br><i>"They are not eating the lamps. They are carrying the light down to HIM, under the lake, to keep him warm while he sleeps. Only one person in Emberfall hears them when they go: the quiet one, #. Somebody must tell Hild to—"</i><br><br>Something huge and bright is coming over the barley toward the camp.'},
  boss:{k:'lampeater',at:[17,29]},
  say2:'"His camp, #. South of the mill, where the barley stops. Bring me the book if it is there."',
  say3:'"That is his light in it. I would know it anywhere. Put it out, #. Gently, if you can."',
  done:'The Lamp-eater folds up like a lantern somebody has blown out, and a small, ordinary light goes up out of it and away. Hild reads the book on her doorstep all night. In the morning she says: "He said you would hear them. That is why you, #. Nobody else was listening."'},
 orrin:{giver:'orrin',steps:['Kill three Bog-spawn','Find the flooded drain behind the reeds','Put down the Drain-mouth'],
  next:'Master Orrin, at the kiln door, not looking at you: "The rod is yours. It always was. Now: the water came up the old drain east of here, in the reeds, #. Go and read what is written on the stones. Then come back and tell me I was wrong."',
  find:{at:[6,15],name:'The flooded drain',where:'in the reeds east of Orrin\'s kiln',title:'Written on the drain',
   text:'Under the water, the drain stones are cut with kiln-marks, one for every firing for a hundred years. The newest ones are Orrin\'s. The very last is not a kiln-mark at all. It is your name, cut the day you came to him, and under it: <i>"Hears the dream. Keep near the fire."</i><br><br>He knew. He has always known what you are. The water bulges, and opens a mouth.'},
  boss:{k:'drainmouth',at:[9,12]},
  say2:'"The drain, #. East of the kiln, in the reeds, where the water bubbles. Read the stones. I cut the last one myself."',
  say3:'"You read them. Good. Something in that drain keeps pushing the marsh up my kiln, #. Shut it, and the fire will draw again."',
  done:'The Drain-mouth goes down the drain it came up, all at once, with a sound like a bath. That night the kiln draws properly for the first time since the dream began. Orrin says it to the fire, not to you: <i>"Yes, I knew. You hear him because the fire never let you sleep through it. That is why it is you, #. Keep near the fire."</i>'}
};
const chainQ=()=>{const k=myQuest();return k&&CHAIN[k]?k:'';};
const chainAt=(L,c,r)=>{const k=chainQ();if(!k||L!=='s'||S.quests[k].st!==2)return '';const [x,z]=CHAIN[k].find.at;return x===c&&z===r?k:'';};
function chainFind(k){const C=CHAIN[k],q=S.quests[k];if(q.st!==2)return;q.st=3;
  const [c,r]=C.boss.at;if(!S.mobs.some(m=>m.k===C.boss.k)){S.mobs.push({k:C.boss.k,L:'s',c,r,hc:c,hr:r,alive:true,dead:0,once:true,tr:'',qb:true});}
  sfx('chest');setTimeout(()=>sfx('tell'),700);gainXp(6);
  notice(C.find.title,herName(C.find.text)+'<br><br><span class="gold">'+QUESTS[k].name+', step 3 of 3:</span> '+C.steps[2]+'.','map');}
function chainWin(kind,lines){const k=chainQ();if(!k)return;const C=CHAIN[k],q=S.quests[k];if(q.st!==3||C.boss.k!==kind)return;q.st=9;
  S.gold+=30;S.potions++;deed('story',EN[kind].name);
  lines.push('<span class="gold">Quest done: '+QUESTS[k].name+'.</span> '+herName(C.done)+'<br><span class="calm">+30 gold, +1 potion.</span>');}
// the villager who gave your class quest walks you through steps 2 and 3
const chainLine=id=>{const k=chainQ();if(!k||CHAIN[k].giver!==id)return '';const st=S.quests[k].st;return st===1&&id==='orrin'?QUESTS[k].text:st===2?CHAIN[k].say2:st===3?CHAIN[k].say3:'';}; // v0.37 (answer 70): Orrin gives the Mage's quest himself

/* ---------- v0.29 (weekly review 2, plan item 3): a quest that is not "kill three". The woodcutter's boy, Tam, is hiding in the Thornwood.
   Take the job at the board; a gold light marks where he is. Walk up to him and he follows you; walk him back to Emberfall (2 tiles from the
   square) and the woodcutter offers a choice (EVENTS.tam: his old boots, the kindling, or his purse; review cleanup 6). Fall on the way and Tam
   runs back to his hiding place. q.st: 1 find him, 2 walking him home, 9 done. */
const homeQ=()=>{const Q=QUESTS.thorn,q=S.quests&&S.quests.thorn;return Q&&Q.home&&q?q:null;};
const tamAt=(L,c,r)=>{const q=homeQ();if(!q||q.st!==1||L!=='s')return false;const [x,z]=QUESTS.thorn.home.at;return Math.max(Math.abs(x-c),Math.abs(z-r))<=1;};
const tamHome=(L,c,r)=>{const q=homeQ();return !!q&&q.st===2&&L==='s'&&mdist(c,r,NODES[0].c,NODES[0].r)<=2;};
function tamFound(){const q=homeQ();if(!q||q.st!==1)return;q.st=2;sfx('talk_pell');setTimeout(()=>sfx('goal'),500);gainXp(6);
  notice('Tam',herName('A boy with a hatchet and a handcart full of kindling, behind a wall of his own sticks. He has been shouting at the hedge-things for three days, and they have been shouting back. "Are you #? Dad said you would come. Dad says a lot of things."<br><br>He gets behind you and stays there.')+'<br><br><span class="gold">'+QUESTS.thorn.name+':</span> walk him home to Emberfall. <span class="dim">If you fall, he runs back.</span>','map');}
EVENTS.tam={title:'Tam is home',text:'The woodcutter does not say anything for a long time. Then he cuffs Tam round the ear and holds on to him with the other arm. "Take what you want, #. The boots were always going to be yours. But take what you want."',
  opts:[
   {label:'His old boots',sub:'You walk 1 tile further every turn',cls:'w',run(){S.move++;return 'Oiled and soft, and a size too big. They stop being too big after the first mile.';}},
   {label:'The kindling, for Emberfall',sub:'+15 Salvage for the village',cls:'w',run(){haul(0,15);return 'Tam pulls the handcart round to the Hearth himself. He has decided he likes walking out of the wood with people watching.';}},
   {label:'His purse',sub:'+30 gold, and a potion',cls:'k',run(){S.gold+=30;S.potions++;return '"Thirty and a bottle. Do not tell his mother about the bottle."';}}]}; // v0.29: Tam is home. The woodcutter's reward is a choice (review cleanup 6: the boots are no longer a plain upgrade) (moved here from logic.js in v0.75)
function tamArrive(){const q=homeQ();if(!q||q.st!==2)return;q.st=9;deed('tam','Tam');sfx('chest');S.ev={key:'tam'};S.screen='event';}

/* ---------- v0.30 (weekly review 2, plan item 5; answer 17): bounties, second pass. Hild keeps Aske's old bounty book. She names a grown monster
   (postBounty, a temper or a grizzled one), and when it is down you walk up to her in Emberfall to be paid: gold, Salvage for the village,
   two pieces of what it was made of, and every second bounty something from Aske's chest (a ring for the way you fight, else a potion). */
const BOUNTYRING={melee:'r_flint',ranged:'r_feather',magic:'r_coal'};
const HILDPAY=['"Aske wrote every one of them down. I am crossing this one out myself, #."','"That one took two of Teodor\'s traps and a dog. Here. Count it if you like, #. I did."','"He kept the money in the chimney. It still smells of smoke. So do you, #."'];
function bountyPanel(){const b=S.flags.bounty;if(!b)return '';const m=bountyMob(),e=EN[b.k];if(!b.done&&!m)return '';
  const extra=(S.flags.bpaid||0)%2===1;
  return `<button class="bounty" data-a="${b.done?'pbounty':'bounty'}" data-v=""><img alt="" src="${portrait(e.spr)}"><div><small>${b.done?'Bounty done':'Aske\'s bounty book'}</small><b>${b.done?(b.name||e.name)+' is down':mobName(m)}</b><span>${b.done?'':`${m.tr==='grizzled'?'Grown old and grizzled':TEMPER[m.tr].name} out by ${regionName('s',m.c,m.r)}, ${mdist(m.c,m.r,NODES[0].c,NODES[0].r)} tiles ${dirFrom(m.c,m.r)||'away'}. `}<span class="gold">+${b.gold} gold</span>, <span class="good">+${bountySalv()} Salvage</span>, 2 ${(MAT[MATOF(b.k)]||{name:'pieces'}).name.toLowerCase()}${extra?', <span class="gold">and something from Aske\'s chest</span>':''}. ${b.done?'':'<u>Tap to head out.</u>'}</span></div></button>`;}
const bountySalv=()=>6+2*sealsDone();
function payBounty(){const b=S.flags.bounty;if(!b||!b.done)return '';const n=S.flags.bpaid=(S.flags.bpaid||0)+1,out=[];
  S.gold+=b.gold;const sv=bountySalv();haul(0,sv);const mk=MATOF(b.k);if(mk)S.mats[mk]=(S.mats[mk]||0)+2;
  out.push('<p>'+herName(HILDPAY[n%HILDPAY.length])+'</p><p class="gold">+'+b.gold+' gold. +'+sv+' Salvage for Emberfall'+(mk?'. +2 '+MAT[mk].name.toLowerCase():'')+'.</p>');
  if(n%2===0){const r=BOUNTYRING[S.style]||'r_flint',k=[r,...Object.values(BOUNTYRING)].find(k=>!ownItem(k));
    if(k)out.push('<p>She lifts a ring out of the chimney tin. "His. He would want it used."</p>'+gainItem(k));else{S.potions++;out.push('<p>"The rings are all yours now. Have one of Wenna\'s instead." <span class="gold">+1 potion.</span></p>');}}
  S.flags.bounty=null;deed('bounty',b.name||EN[b.k].name);sfx('chest');setTimeout(()=>sfx('goal'),500);return out.join('');}

/* ---------- v0.30 (weekly review 2, plan item 3): a quest that is not "kill three". Find: Greta's sheets blew into the reeds by the marsh road with her
   mother's ring pinned in one. Three glints mark where they could be; walk onto one to search it. The first holds only what is left of a sheet;
   the ring is always in the second you search, so nobody walks to all three for nothing. q.s: the spots searched. q.st: 1 searching, 9 done. */
const FINDTXT=['Her sheet, or what is left of it, trodden into the mud in a shape like something curled up asleep. No ring in the corner. Further in, the reeds are moving, and there is no wind.',
 'A knot of reeds, and caught in it the corner of a sheet with a pin through it, and on the pin a thin brass ring worn smooth on one side. Something has licked it clean.<br><br>Greta is waiting on the marsh road when you come out, as if she had never left it. She puts the ring on before she says anything. "My mother wore it to wash in. Now I will." She gives you two of Wenna\'s bottles and what was in her apron.'];
const findQ=()=>{const Q=QUESTS.bog,q=S.quests&&S.quests.bog;return Q&&Q.find&&q?q:null;};
const findAt=(L,c,r)=>{const q=findQ();if(!q||q.st!==1||L!=='s')return -1;return QUESTS.bog.find.spots.findIndex(([x,z],i)=>x===c&&z===r&&!(q.s||[]).includes(i));};
function searchSpot(i){const q=findQ();if(!q||q.st!==1)return;(q.s=q.s||[]).push(i);q.n=q.s.length;sfx('st_marsh');
  if(q.s.length<2){sfx('tell');notice('In the reeds',herName(FINDTXT[0])+'<br><br><span class="gold">'+QUESTS.bog.name+':</span> '+(QUESTS.bog.find.spots.length-q.s.length)+' more places glint in the reeds.','map');return;}
  q.st=9;const Q=QUESTS.bog;Q.reward();gainXp(8);deed('ring','Greta');sfx('chest');setTimeout(()=>sfx('goal'),500);
  notice('Greta\'s ring',herName(FINDTXT[1])+'<br><br><span class="gold">Quest done: '+Q.name+'.</span> <span class="calm">+2 potions, +15 gold.</span>','map');}

/* v0.32 (living world): Emberfall talks as you pass. A villager walking the square says one short line over their head when you come
   within 3 tiles, at most one every few turns. What they say follows the valley: what you last did, the Stir's step, the hour, your class,
   what the village has built. '#' is the hero's name, n the name of what you last did. Shown by world.js (sayBark) with a soft sound. */
const BARK={
 deed:{seal:['{n} is dead. #, you maniac.','{n} went down? Tell me everything.','One seal less. He felt that one.'],champ:['You took the crown off {n}? Respect, #.','{n} is down. That road is ours again.'],light:['Light at {n}. The dark can back off.','{n} is burning again. Good.'],build:['The {n} is up. Let them come.','New {n}. We are done just waiting to die.'],home:['{n} are back. We are growing.','More people. More spears.'],guardfell:['{n} held the line. Remember it.','We lost {n}. Make them pay, #.'],fell:['You should be dead, #.','Down is not dead. Go again.']},
 step:[['Out early, #. Good hunting.','The road is clear up to the trees. After that, good luck.','Bring back something with teeth, #.','Quiet today. I hate quiet.'],['Nobody slept. He was loud.','The dogs will not go near the lake.','Something moved under the water, #.'],['I saw my face in the lake. It blinked first.','Doors shut at dusk now. All of them.','Moths on every window, #. Watching.'],['We sleep in shifts. In our boots.','The ground moved, #. He is turning over.','Do not look at the lake. It looks back.'],['He is awake, #. End this.','If you have been saving something, use it now.']],
 cls:{warrior:['Hit it until it stops, #. Works every time.','Nobody stands next to you in a fight, #. Smart people.'],ranger:['I never hear you coming, #. Keep it that way.','One arrow, one problem less.'],mage:['Your hands are smoking, #.','Sneeze away from my roof, #.']},
 eve:['Sun is going. So should you.','Lamps up. There are teeth out there.'],
 bld:{wall:['Let them bite the wall for a change.'],tower:['The watch sees everything. Almost everything.'],granary:['Full stores. We can outlast anything.'],hall:['Every lamp we light is one way in we close.']}
};
function barkLine(last){
  const d=S.flags&&S.flags.deed,o=[];
  if(d&&d.day===dayNum()&&BARK.deed[d.k])BARK.deed[d.k].forEach(t=>o.push(t.replace('{n}',d.name||'it'),t.replace('{n}',d.name||'it')));
  (BARK.step[Math.min(4,stepOf())]||[]).forEach(t=>o.push(t));
  (BARK.cls[S.cls]||[]).forEach(t=>o.push(t));
  {const h=hour();if(h>=17&&h<21)BARK.eve.forEach(t=>o.push(t));}
  for(const k in BARK.bld)if(S.bld&&bld(k))BARK.bld[k].forEach(t=>o.push(t));
  for(const k in (BARK.finds||{}))if(S.flags&&S.flags.finds&&S.flags.finds[k])BARK.finds[k].forEach(t=>o.push(t)); // v0.35: the square talks about what you found
  const f=o.filter(t=>t!==last),pick=f.length?f[Math.floor(Math.random()*f.length)]:o[0];
  return pick?herName(pick):'';
}

/* ---------- v0.75 (weekly review 4, plan item 6): two "kill three" quests become a PROTECT and a CHOICE. No new quest.
   PROTECT, the miller's moths: once you take the job, at dusk (18:00) a flight of moths lifts out of the fields 9 to 12 tiles from Emberfall
   and flies for the mill (m.raid). A dashed line on the map runs from each to the village. Meet them (they turn on you once you are within
   their sight) and every one you put down counts. One that reaches the village edge gets into the flour: a sack is gone. Stop three and the
   miller pays 10 gold + 5 a sack and 4 Provisions a sack for Emberfall; lose all three sacks and he pays 10 gold for the trying. A flight
   only lifts while you are on the surface (in the deep you never see dusk); otherwise it comes the next dusk. q.n stopped, q.lost sacks lost. */
const MILL={at:18,near:[9,12],sp:2,sacks:3};
const millQ=()=>{const q=S.quests&&S.quests.moths;return q&&QUESTS.moths.protect&&q.st===1?q:null;};
const raiders=()=>S.mobs.filter(m=>m.alive&&m.raid);
function raidSpot(){ // a field tile 9 to 12 steps from the village by land, not near you
  const [vc,vr]=VILLAGE,d={},q=[[vc,vr]],ok=[];d[kAt(vc,vr)]=0;
  while(q.length){const [c,r]=q.shift(),k=kAt(c,r);if(d[k]>=MILL.near[1])continue;
    for(const [a,b] of DIRS4){const cc=c+a,rr=r+b,n=kAt(cc,rr);if(n in d||!inMap(cc,rr)||!passable('s',cc,rr)||'v^uWFRG'.includes(tileAt('s',cc,rr)))continue;d[n]=d[k]+1;q.push([cc,rr]);
      if(d[n]>=MILL.near[0]&&siteAt('s',cc,rr)===undefined&&mobAt('s',cc,rr)<0&&!personAt('s',cc,rr)&&mdist(cc,rr,S.px,S.pz)>=6)ok.push([cc,rr]);}}
  return ok.length?ok[Math.floor(Math.random()*ok.length)]:null;}
function raidPath(m,free){const [vc,vr]=VILLAGE,there=(c,r)=>mdist(c,r,vc,vr)<=3;if(there(m.c,m.r))return [];
  const d={},prev={},q=[[m.c,m.r]];d[kAt(m.c,m.r)]=0;let goal=null;
  while(q.length&&goal===null){const [c,r]=q.shift(),k=kAt(c,r);if(d[k]>30)break;
    for(const [a,b] of DIRS4){const cc=c+a,rr=r+b,n=kAt(cc,rr);if(n in d||!free(cc,rr))continue;d[n]=d[k]+1;prev[n]=k;if(there(cc,rr)){goal=n;break;}q.push([cc,rr]);}}
  const path=[];if(goal!==null){let k=goal;while(k in prev){path.unshift([kC(k),kR(k)]);k=prev[k];}}return path.slice(0,MILL.sp);}
function millDone(out){const q=S.quests.moths,left=MILL.sacks-(q.lost||0);q.st=9;raiders().forEach(m=>{m.alive=false;m.dead=S.turn;});
  if(left<=0){S.gold+=10;q.paid='The flour is gone. He paid 10 gold for the trying';out.push('<span class="stir">The last sack of flour is gone.</span> The miller pays you 10 gold anyway. "For the trying."');sfx('spoil');return;}
  const g=10+5*left,p=4*left;S.gold+=g;haul(p,0);gainXp(6);deed('mill','the miller');q.paid=left+' of 3 sacks saved: '+g+' gold and '+p+' Provisions';
  out.push('<span class="gold">Quest done: '+QUESTS.moths.name+'.</span> '+['','One sack saved.','Two sacks saved.','Every sack saved.'][left]+' The miller sends <span class="gold">'+g+' gold</span>, and <span class="good">'+p+' Provisions</span> go to Emberfall\'s stores.');sfx('chest');setTimeout(()=>sfx('goal'),500);}
function millTurn(out){const q=millQ();if(!q)return;
  for(const m of raiders())if(m.L==='s'&&mdist(m.c,m.r,VILLAGE[0],VILLAGE[1])<=3){m.alive=false;m.dead=S.turn;q.lost=(q.lost||0)+1;sfx('spoil');
    if(q.lost>=MILL.sacks){millDone(out);return;}out.push('<span class="stir">A moth gets into the mill: a sack of flour is gone</span> ('+(MILL.sacks-q.lost)+' of 3 left).');}
  if(hour()!==MILL.at||raiders().length||S.L!=='s')return;
  const n=Math.min(3,QUESTS.moths.need-(q.n||0)),fl=[];
  for(let i=0;i<n;i++){const p=raidSpot();if(!p)break;const m={k:'mothling',L:'s',c:p[0],r:p[1],hc:p[0],hr:p[1],alive:true,dead:0,once:true,born:S.turn,tr:'',raid:1};S.mobs.push(m);fl.push(p);}
  if(!fl.length)return;S.flags.raids=(S.flags.raids||0)+1;sfx('raid');
  const dirs=[...new Set(fl.map(([c,r])=>dirFrom(c,r)).filter(Boolean))];
  out.push('<span class="stir">Dusk: '+['','a moth lifts','two moths lift','three moths lift'][fl.length]+' out of the '+(dirs.length?dirs.join(' and ')+' ':'')+'fields and fl'+(fl.length>1?'y':'ies')+' for the mill.</span> Stop '+(fl.length>1?'them':'it')+' before '+(fl.length>1?'they reach':'it reaches')+' Emberfall.');}
function raidWin(m,lines){const q=millQ();if(!q)return;q.n=(q.n||0)+1;S.flags.raidKills=(S.flags.raidKills||0)+1;
  if(q.n<QUESTS.moths.need){lines.push('<span class="calm">'+QUESTS.moths.name+': '+q.n+' of '+QUESTS.moths.need+' stopped.</span>');return;}
  millDone(lines);}
/* CHOICE, the sexton's widow: the third crypt ghoul you put down is her husband. Your answer decides what you get: his ring (mend 5 after every
   fight), or you bring her down to sit with him (the Stir falls by 8, a potion, no ring). The choice waits on the map after the fight (questEv). */
EVENTS.widow={title:'The third one',face:'ghoul',hint:'the third one stops fighting and sits down against the wall. It says a name. Hers.',
 text:'This one does not knock. It sits against the crypt wall, turning a ring round and round on a finger that is mostly bone. When you stand over it, it says a name. Hers.<br><br>The sexton\'s widow is waiting at the chapel door, #. She heard it too.',
 opts:[
  {label:'Put him down, and take her the ring',sub:'Her husband\'s ring is yours: after every fight you win, mend 5',cls:'w',run(){const q=S.quests.ghoul;q.st=9;q.paid='You put him down. She gave you his ring';deed('widow','the sexton\'s widow');const x=gainItem('r_bone');sfx('chest');
   return 'He goes down quietly, like a tired man sitting on a low step. She takes the ring, looks at it for a long time, and puts it back in your hand. "He would rather it walked about than lay in a drawer."'+(x?'<br><br>'+x:'');}},
  {label:'Bring her down to sit with him',sub:'The Stir falls by 8. +1 potion. No ring',cls:'k',run(){const q=S.quests.ghoul;q.st=9;q.paid='She sat with him until he lay down himself. No ring; the dream went quiet';deed('widow','the sexton\'s widow');addStir(-8,null,'folk');S.potions++;gainXp(6);audio.hush(1.6);
   return 'She sits on the bottom step and tells him the price of candles and who has married whom, until the lamp burns low. Before dawn he lies down by himself and stays down, with the ring on.<br><br>On the way up she presses one of Wenna\'s bottles into your hand. "For the walk." The crypt is quiet. So, for a while, is the dream.';}}]};
function questEv(){for(const id in QUESTS){const Q=QUESTS[id],q=S.quests&&S.quests[id];if(Q.choice&&q&&q.st===2&&questOn(id)){S.ev={key:Q.choice};S.screen='event';sfx('tell');return true;}}return false;}
DEEDTXT.mill=[n=>`The flour is safe. The miller has nailed a moth to his door as a warning.`];
DEEDTXT.widow=[n=>`Nothing knocks under the chapel any more. The sexton's widow sleeps again.`];
