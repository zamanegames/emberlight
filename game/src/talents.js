/* ---------- The great talent tree (topic 004, answers 128 to 130) ----------
   One wheel, six sides, 150 talents. The data (TSIDE) and the places (TN, a field of 2000 x 2000) come from the design page
   ideas/004-talents-and-builds/tree.js; mktalents.py joins them with the rules below (talents-rules.js). Do not edit talents.js by hand.
   TALENT keeps the shape the rest of the game reads: path, size, links, name, desc and the plain bonuses. */
const TNEED=[0,4,9,14];
/* c = four themes: name, icon, plain small talent, small talent with a condition, strong talent, what it does. in: the two themes whose strong
   talent is the choice at 5; the strong talents of the other two sit in the outer wheels as ordinary talents. sp: the two spells. */
const TSIDE=[
{k:'might',n:'Might',cls:'Warrior',col:'#e0604a',say:'stands and breaks things',move:['Heavy blow','a long wind-up, then a blow that goes through any guard and makes the foe reel'],own:1,in:[0,1],sp:[['Whirlwind','i_combo','You spin once: every foe beside you is hit twice.'],['War cry','i_hall','The foe reels and drops its guard. You take half damage for 2 turns.']],c:[
 ['Bulwark','i_shield','+12 health','Your Guard blocks 6% more','Stand and answer','Your Guard answers every blow that lands, up close or not, and twice as hard.'],
 ['Heavy hand','i_maul','Melee +2','+12% on a reeling foe','Follow through','After a Heavy blow, your next melee strike is an Opening and cannot miss.'],
 ['Blood up','i_flame','+12 health','+12% melee under half health','No step back','Under half health you hit 30% harder and cannot be staggered.'],
 ['Iron stride','i_boots','+2 defense','+12% if you moved before you struck','Shoulder first','A foe you step up to reels.']],
 s:[['Unbroken','i_seal','Once a fight a killing blow leaves you at 1 health. Your Heavy blow is ready at once and hits twice as hard.','Potions heal you half.'],['Juggernaut','i_mail','Your Heavy blow breaks the ground: it hits everything around the foe. Nothing can move or stun you.','You move 1 tile less.']]},
{k:'wrath',n:'Wrath',cls:'Battlemage',col:'#f0823c',say:'sets the blade on fire',move:['Flame cut','a burning cut that flies on in a line'],in:[0,3],sp:[['Wave of fire','i_flame','Fire rolls out 2 tiles on all sides. It pushes the foe back and sets it alight.'],['Burning blade','i_mkeen','For 3 turns every strike burns and hits 30% harder.']],c:[
 ['Hot edge','i_mkeen','Melee +2','+12% on a burning foe','Ember edge','Your blade also counts as fire: the better of the two finds the weak spot. What you set alight burns for 2 more a turn.'],
 ['Fed by fire','i_mbank','Magic +2','+12% on the strike after a skill','Overflow','Every skill makes your next melee strike 30% harder.'],
 ['Hot iron','i_hammer','Skills +10%','Burning +2 a turn','Kindled steel','Strike a burning foe and your skills come back a turn sooner.'],
 ['Ash skin','i_lcoat','+12 health','Spells hurt you 15% less','Do not touch','Whoever hits you up close takes 3 and catches fire.']],
 s:[['Living forge','i_forge','Each skill heats your blade, up to three times. Flame cut spends the heat: +40% for each.','Guarding cools it down.'],['Blood magic','i_potion','Flame cut and all your skills need no waiting.','Each one costs 5% of your health.']]},
{k:'arcana',n:'Arcana',cls:'Mage',col:'#b070e8',say:'bends fire, water and storm',move:['Spellburst','a spell that hits the foe and everything beside it'],own:1,in:[0,2],sp:[['Meteor','i_quake','You mark the place where the foe stands. It falls after the foe\'s next turn: a huge hit on all within 1 tile of it, and they burn.'],['Chain lightning','i_bolt','It cannot miss, it jumps to every other foe within 3 tiles, and it hits a soaked foe half as hard again.']],c:[
 ['Fire','i_wand','Magic +2','Burning +2 a turn','Kindling','Every cast on a burning foe is an Opening.'],
 ['Deep water','i_wave','Skills +10%','+12% on a soaked foe','Soaked through','A soaked foe moves 1 tile less and takes 15% more from every element.'],
 ['Ember rain','i_candle','+12 health','+12% on a burning foe','Spell shield','Your Guard also blocks spells, even lightning, and your next cast hits 30% harder.'],
 ['Open mind','i_moon','Spells hurt you 15% less','+12% if you did not move','Quick thought','Your skills come back a turn sooner.']],
 s:[['Wildfire','i_flame','Spellburst sets all it hits on fire, and fire burns until the fight is over.','You hit 20% less on a foe that is not burning.'],['Standing storm','i_bolt','Spellburst stays: a storm stands over that place for two more turns.','Its first hit is a third weaker.']]},
{k:'vigil',n:'Vigil',cls:'Sentinel',col:'#4fa8ee',say:'holds the line and lets them come',move:['Three seals','three arrows at once, each with another element'],in:[0,1],sp:[['Lightning arrow','i_longbow','It goes through a guard and through everything behind it in a line.'],['Magic circle','i_moon','Stand in it, for 3 turns: you hit 30% harder and spells do half to you.']],c:[
 ['Elements','i_rwand','Ranged +2','+12% when you change the element','Spell arrow','Your arrows carry the element of your magic weapon.'],
 ['Sigils','i_scroll','Magic +2','+12% on a marked foe','First seal','Your first arrow marks the foe for the whole fight: magic, fire, water and storm hit it 30% harder.'],
 ['The line','i_tower','+12 health','+12% on a foe that just came closer','One more step','A foe that comes toward you is marked, and your next shot at it is an Opening.'],
 ['Planted','i_eye','Ranged +2','+12% if you did not move','Steady hands','If you did not move, Three seals comes back a turn sooner.']],
 s:[['Overwatch','i_tali','A foe that comes closer is shot at once, on its own turn.','You cannot move and shoot in the same turn.'],['Storm of seals','i_combo','Every third shot lets the three seals go by itself.','Plain arrows hit 15% less.']]},
{k:'craft',n:'Craft',cls:'Ranger',col:'#74c456',say:'keeps away and never misses',move:['Pinning shot','pins the foe and carries you 3 tiles back; the next shot hits twice as hard'],own:1,in:[0,2],sp:[['Rain of arrows','i_bow','Arrows fall on the foe and the tiles round it, this turn and the next.'],['Bear trap','i_snare','You set it in front of you. The first foe that comes next to it is caught for 2 turns, and it bleeds.']],c:[
 ['Long shot','i_longbow','Ranged +2','+12% from 4 or more tiles','Clear line','From 4 tiles away your arrows go through a guard and hit 15% harder.'],
 ['Trapper','i_snare','+12 health','+12% on a held foe','No way out','What you pin or snare stays held a turn longer.'],
 ['Fleet foot','i_boots','+12 health','+12% if you stepped away first','Hit and gone','After a shot you step back up to 2 tiles.'],
 ['The hunt','i_xp','Ranged +2','+12% on a foe you have pinned','Finish it','Your first shot at a foe under half health is an Opening.']],
 s:[['Deadeye','i_echo','Shots from 4 or more tiles hit 50% harder, and your leap carries you 5 tiles.','Within 2 tiles they hit 30% less.'],['The quarry','i_bow','The foe you pin is yours for the whole fight: all you do to it is 25% stronger.','You no longer leap back.']]},
{k:'guile',n:'Guile',cls:'Rogue',col:'#e6b43a',say:'is never where you strike',move:['Vanish','step behind the foe and stab'],in:[1,3],sp:[['Fan of knives','i_sword','Every foe within 2 tiles is hit and poisoned.'],['Smoke bomb','i_veil','The next two blows against you miss, and your next strike is an Opening.']],c:[
 ['Backstab','i_sword','Melee +2','+12% on a held foe','Between the ribs','Strikes on a staggered, snared or pinned foe hit 50% harder.'],
 ['Venom','i_thorn','Poison +1 a turn','+12% on a poisoned foe','Slow death','Your blows poison, 2 deep each time. It adds up to five.'],
 ['Smoke','i_veil','Monsters notice you later','+12% after a blow missed you','First miss','The first blow against you in every fight misses.'],
 ['First blood','i_mkeen','Melee +2','+12% on an unhurt foe','From the dark','A monster that has not noticed you loses its first turn, and your first blow hits it 50% harder.']],
 s:[['Shadowstep','i_cloak','Vanish is ready every second turn, and the next blow against you misses.','You have 15% less health.'],['Cutthroat','i_riposte','Vanish as your first blow of a fight hits three times as hard.','After that blow your Guard does nothing for one turn.']]}];
const TN={},TE=[];const tlink=(a,b)=>{TE.push([a,b]);TN[a].l.push(b);TN[b].l.push(a);};const tadd=(id,o)=>{TN[id]=Object.assign({id,l:[]},o);};
const TP=(a,r)=>[1000+Math.cos(a)*r,1000+Math.sin(a)*r],TD=Math.PI/180;
TSIDE.forEach((s,i)=>{const A=(-90+60*i)*TD,k=s.k,ord=s.in.concat([0,1,2,3].filter(w=>!s.in.includes(w))),id=(p,m)=>k+(ord[p]+1)+(p>1&&m===2?'n':m),mid=p=>p>1?k+'s'+(p-2):k+(ord[p]+1)+'n';
 {const [x,y]=TP(A,200);tadd(k+'0',{x,y,t:'start',side:i,icon:s.c[0][1],n:s.cls,d:'The '+s.cls+' starts here.'});}
 [[A-14.5*TD,395],[A+14.5*TD,395],[A-15.5*TD,625],[A+15.5*TD,625]].forEach(([a,r],p)=>{const c=s.c[ord[p]],[cx,cy]=TP(a,r),z=p>1?s.sp[p-2]:null;
  tadd(mid(p),{x:cx,y:cy,t:'notable',tier:p>1?2:1,side:i,wheel:ord[p],pos:p,icon:z?z[1]:c[1],n:z?z[0]:c[4],d:z?z[2]:c[5],c:z?'Spell':c[0]});
  [180,270,0,90].forEach((g,m)=>{const b=a+g*TD,st=p>1&&m===2;tadd(id(p,m),{x:cx+Math.cos(b)*66,y:cy+Math.sin(b)*66,t:st?'strong':'small',ring:[cx,cy],side:i,wheel:ord[p],pos:p,icon:c[1],n:st?c[4]:c[0],d:st?c[5]:c[m%2?3:2],cond:st?0:m%2});}); /* 0 inward, 1 counterclockwise, 2 outward, 3 clockwise */
  tlink(id(p,0),id(p,1));tlink(id(p,1),id(p,2));tlink(id(p,2),id(p,3));tlink(id(p,3),id(p,0));tlink(id(p,2),mid(p));});
 tlink(k+'0',id(0,0));tlink(k+'0',id(1,0));tlink(id(0,3),id(1,1));tlink(id(0,2),id(2,0));tlink(id(1,2),id(3,0));tlink(id(2,3),id(3,1));
 s.w=[id(0,1),id(1,3)];TN[mid(0)].rv=mid(1);TN[mid(1)].rv=mid(0);TN[mid(2)].rv=mid(3);TN[mid(3)].rv=mid(2);
 s.s.forEach((z,j)=>{const [x,y]=TP(A+(j?8.5:-8.5)*TD,828);tadd(k+'k'+j,{x,y,t:'key',tier:3,side:i,pos:2+j,icon:z[1],n:z[0],d:z[2],p:z[3]});tlink(id(2+j,2),k+'k'+j);});TN[k+'k0'].rv=k+'k1';TN[k+'k1'].rv=k+'k0';});
TSIDE.forEach((s,i)=>{const nx=TSIDE[(i+1)%6].k,A=(-90+60*i)*TD;const [x1,y1]=TP(A+20*TD,222),[x2,y2]=TP(A+40*TD,222);tadd('x'+i,{x:x1,y:y1,t:'small',side:i,cross:1,icon:'i_xp',n:'Crossroads',d:'+3 health'});tadd('y'+i,{x:x2,y:y2,t:'small',side:(i+1)%6,cross:1,icon:'i_xp',n:'Crossroads',d:'+3 health'});tlink(s.k+'0','x'+i);tlink('x'+i,'y'+i);tlink('y'+i,nx+'0');});
TSIDE.forEach((s,i)=>tlink(s.w[1],TSIDE[(i+1)%6].w[0]));
const REGION={};TSIDE.forEach(s=>{REGION[s.k]={name:s.n,cls:s.cls,col:s.col};});
REGION.guile.pair=['might','craft'];REGION.wrath.pair=['might','arcana'];REGION.vigil.pair=['craft','arcana'];
/* what the small talents do: for each side and wheel [plain, when you play for it] */
const TSMALL={
 might:[[{hp:12},{guard:1}],[{bonus:{melee:2}},{if:'reel'}],[{hp:12},{if:'half'}],[{def:2},{if:'moved'}]],
 wrath:[[{bonus:{melee:2}},{if:'burning'}],[{bonus:{magic:2}},{if:'skill'}],[{pot:.1},{fire:2}],[{hp:12},{take:{magic:.85}}]],
 arcana:[[{bonus:{magic:2}},{fire:2}],[{pot:.1},{if:'soaked'}],[{hp:12},{if:'burning'}],[{take:{magic:.85}},{if:'still'}]],
 vigil:[[{bonus:{ranged:2}},{if:'element'}],[{bonus:{magic:2}},{if:'marked'}],[{hp:12},{if:'closer'}],[{bonus:{ranged:2}},{if:'still'}]],
 craft:[[{bonus:{ranged:2}},{if:'far'}],[{hp:12},{if:'held'}],[{hp:12},{if:'away'}],[{bonus:{ranged:2}},{if:'pinned'}]],
 guile:[[{bonus:{melee:2}},{if:'held'}],[{venom:1},{if:'poisoned'}],[{quiet:1},{if:'missed'}],[{bonus:{melee:2}},{if:'unhurt'}]]};
const TSTART={might:[{melee:2},'Melee strikes +2.'],craft:[{ranged:2},'Ranged strikes +2.'],arcana:[{magic:2},'Magic strikes +2. Spells hurt you 20% less.'],wrath:[{melee:1,magic:1},'Melee and magic strikes +1.'],vigil:[{ranged:1,magic:1},'Ranged and magic strikes +1.'],guile:[{melee:1,ranged:1},'Melee and ranged strikes +1.']};
const TALENT={};
for(const k in TN){const n=TN[k],s=TSIDE[n.side],T={path:s.k,size:n.t==='key'?'keystone':n.t==='notable'?'notable':n.t==='strong'?'strong':'small',tier:n.tier||0,at:[n.x,n.y],links:n.l,name:n.n,desc:n.d};
  if(n.t==='key'){T.price=n.p;T.desc=n.d+' The price: '+n.p.charAt(0).toLowerCase()+n.p.slice(1);}
  if(n.rv)T.rival=n.rv;
  if(n.t==='start'){T.start=true;T.bonus=TSTART[s.k][0];T.desc=n.d=TSTART[s.k][1];}
  else if(n.cross){T.cross=true;T.hp=3;}
  else if(n.t==='small')Object.assign(T,TSMALL[s.k][n.wheel][n.cond?1:0]);
  TALENT[k]=T;}
TALENT.arcana0.take={magic:.8};TALENT.guilek0.hpm=.85; // Shadowstep's price
const hasT=k=>!!S.tal&&S.tal.includes(k);
const tcnt=(f,v)=>(S.tal||[]).reduce((n,k)=>n+(TALENT[k]&&(v===undefined?TALENT[k][f]||0:TALENT[k][f]===v?1:0)),0);
const inPath=p=>(S.tal||[]).filter(k=>TALENT[k].path===p&&!TALENT[k].cross).length;
/* a side's own talents, starts and crossroads aside. t: only what stands below that tier. A great choice asks for TNEED[tier] of them, and only one of a pair can be yours */
const sideN=(H,p,t)=>{let n=0;H.forEach(k=>{const T=TALENT[k];if(T.path===p&&!T.start&&!T.cross&&(!t||T.tier<t))n++;});return n;};
const tNeed=(H,k)=>!TALENT[k].tier||sideN(H,TALENT[k].path,TALENT[k].tier)>=TNEED[TALENT[k].tier];
const tFree=(H,k)=>{const T=TALENT[k];return !!T&&!H.has(k)&&(T.links.some(b=>H.has(b))||!!T.rival&&TALENT[T.rival].links.some(b=>H.has(b)))&&(!T.tier||(!H.has(T.rival)&&tNeed(H,k)));};
const linked=k=>TALENT[k].links.some(hasT);
const canLearn=k=>(S.tp||0)>0&&tFree(new Set(S.tal||[]),k);
const tShut=k=>{const r=TALENT[k].rival;return !!r&&hasT(r)&&!hasT(k);};
/* the shortest way to a talent in the order you learn it; for a great one also the talents its side still asks for, its own wheels first. null: closed */
function tpath(goal){const T=TALENT[goal],H=new Set(S.tal||[]);if(!T||H.has(goal))return [];if(T.rival&&H.has(T.rival))return null;const prev={},q=[...H],seen=new Set(H);
  while(q.length){const a=q.shift();if(a===goal)break;for(const b of TALENT[a].links.concat(T.rival&&TALENT[T.rival].links.includes(a)?goal:[]))if(!seen.has(b)&&(!TALENT[b].tier||b===goal)){seen.add(b);prev[b]=a;q.push(b);}}
  if(!seen.has(goal))return null;const p=[];for(let x=goal;x&&!H.has(x);x=prev[x])p.unshift(x);if(!T.tier)return p;p.pop();p.forEach(x=>H.add(x));const pref=T.tier===1?(TN[goal].pos?[1,0,3,2]:[0,1,2,3]):TN[goal].pos===2?[2,0,3,1]:[3,1,2,0];
  while(!tNeed(H,goal)){const c=Object.keys(TALENT).filter(k=>TALENT[k].path===T.path&&!TALENT[k].cross&&!TALENT[k].start&&!TALENT[k].tier&&tFree(H,k));if(!c.length)return null;
    c.sort((a,b)=>pref.indexOf(TN[a].pos)-pref.indexOf(TN[b].pos)||(TN[b].t==='strong')-(TN[a].t==='strong'));H.add(c[0]);p.push(c[0]);}
  return p.concat([goal]);}
function learn(k,free){const T=TALENT[k];if(!T||hasT(k)||(!free&&!canLearn(k)))return false;S.tal.push(k);if(!free)S.tp--;
  S.def+=T.def||0;if(T.hp){S.maxHp+=T.hp;S.hp+=T.hp;}S.move+=T.move||0;if(T.hpm){S.hpCut=Math.round(S.maxHp*(1-T.hpm));S.maxHp-=S.hpCut;S.hp=Math.min(S.hp,S.maxHp);}return true;}
/* old saves: every talent comes off and every point is there to spend again (one a level, one a broken seal). d.tree: none = the small web, 2 = v0.90 to v0.97, 3 = now */
const TOLD={m2:{def:1},m4:{hp:12},r4:{move:1},b2:{def:1},s2:{hp:8}},TCLS={warrior:'might',ranger:'craft',mage:'arcana'};
const told2=k=>/^[xy]\d$/.test(k)?{hp:3}:/^(might1|might3|wrath4|arcana3|vigil3|craft2|craft3)[02]$/.test(k)?{hp:8}:/^might4[02]$/.test(k)?{def:1}:null;
function treeSave(d){if(!d||!d.cls||d.tree===3)return;(d.tal||[]).forEach(k=>{const o=d.tree===2?told2(k):TOLD[k];if(k==='guilek0'&&d.tree===2)d.maxHp+=d.hpCut||0;if(!o)return;d.def-=o.def||0;d.move-=o.move||0;if(o.hp){d.maxHp-=o.hp;d.hp=Math.max(1,Math.min(d.hp,d.maxHp));}});
  d.hpCut=0;d.tal=[TCLS[d.cls]+'0'];d.tp=Math.max(0,(d.lvl||1)-1)+SEALS.filter(i=>d.cleared&&d.cleared[i]).length;d.mv=TCLS[d.cls];d.tree=3;if(d.c)d.c.t0=null;}
/* your title follows where your points are */
function titleOf(){const n={};(S.tal||[]).forEach(k=>{const T=TALENT[k];if(!T.cross)n[T.path]=(n[T.path]||0)+([1,3,3,5][T.tier]+(T.size==='strong'?1:0));});
  const b=Object.keys(n).sort((a,b)=>n[b]-n[a])[0];return b||TCLS[S.cls]||'might';}
const titleName=()=>REGION[titleOf()].cls;
/* ---------- the move in the special button: your class's own from the start, another side's with its first great choice ---------- */
const knowsMove=p=>TCLS[S.cls]===p||(S.tal||[]).some(k=>TALENT[k].path===p&&TALENT[k].tier);
const movesKnown=()=>TSIDE.filter(s=>knowsMove(s.k));
/* v0.99 (the director, answer 143): the weapon in your hand decides. A move, a spell or a skill shows only with a weapon it is made for; the
   weapon is changed in the Kit, never in a fight. MVST: the weapon each side's move wants. '' = nothing you know fits this weapon */
const MVST={might:'melee',guile:'melee',wrath:'melee',craft:'ranged',vigil:'ranged',arcana:'magic'},STN={melee:'a melee weapon',ranged:'a ranged weapon',magic:'a magic weapon'};
const moveNow=()=>{const own=TCLS[S.cls]||'might',m=S.mv&&knowsMove(S.mv)?S.mv:own,fit=k=>MVST[k]===(S.style||MVST[own]);return fit(m)?m:fit(own)?own:(TSIDE.find(s=>fit(s.k)&&knowsMove(s.k))||{k:''}).k;};
const MOVEA={might:'heavy',craft:'pin',arcana:'burst',guile:'vanish',wrath:'flame',vigil:'triseal'};
const isMove=a=>['vanish','flame','triseal'].includes(a)||!!SPELL[a]; // the twelve spells: spells.js
/* ---------- in a fight ---------- */
const comboGear=t=>{let n=gx('move');if(S.gear)for(const k of Object.values(S.gear)){const cb=k&&ITEM[k].cb;if(cb)for(const j in cb)if(TALENT[j].path===t)n+=cb[j];}return n;}; // bridge gear sharpens its side's move
const held=()=>{const c=S.c;return c.slow>0||c.snared>0||c.rooted>0;};
const mvd=(x,z)=>{const c=S.c;x=x??c.hx;z=z??c.hz;return !!c.t0&&(x!==c.t0[0]||z!==c.t0[1]);};
const CONDT={reel:c=>c.slow>0,half:(c,st)=>st==='melee'&&S.hp<S.maxHp/2,moved:c=>mvd(),burning:c=>c.burn>0,skill:c=>!!c.skl,soaked:c=>c.soaked>0,still:c=>!mvd(),element:(c,st,ty)=>!!c.lastTy&&!!ty&&ty!==c.lastTy,
  marked:c=>!!c.sigil,closer:c=>!!c.came,far:c=>dist()>=4,held:c=>held(),away:c=>!!c.t0&&dist()>c.t0[2],pinned:c=>!!c.quar||c.rooted>0&&!!c.pinF,poisoned:c=>c.poi>0,missed:c=>!!c.mis,unhurt:c=>c.hp>=c.maxHp};
const ELTY=['fire','water','air','earth'];
/* everything the tree does to one blow: the small talents' conditions add up, the rules multiply */
function treeMult(st,ty){const c=S.c;if(!c)return 1;let n=0;(S.tal||[]).forEach(k=>{const f=TALENT[k].if;if(f&&CONDT[f](c,st,ty))n++;});let m=1+.12*n;
  if(hasT('might3n')&&S.hp<S.maxHp/2)m*=1.3;if(st==='melee'&&c.over)m*=1.3;if(st==='melee'&&hasT('guile1n')&&held())m*=1.5;if(c.sigil&&(st==='magic'||ELTY.includes(ty)))m*=1.3;
  if(hasT('arcana2n')&&c.soaked>0&&ELTY.includes(ty))m*=1.15;
  if(st==='ranged'&&hasT('craft1n')&&dist()>=4)m*=1.15;if(c.fd&&!c.struck)m*=1.5;if(st==='magic'&&c.shl)m*=1.3;if(c.bb>0)m*=1.3;if(spIn())m*=1.3;
  if(hasT('craftk0')&&st==='ranged')m*=dist()>=4?1.5:dist()<=2?.7:1;if(c.quar)m*=1.25;if(hasT('arcanak0')&&!(c.burn>0))m*=.8;if(hasT('vigilk1')&&st==='ranged'&&!c.vol)m*=.85;return m*gearMult(st,ty);}
const ribs=()=>!!S.c&&S.c.held1&&hasT('guile1n');
/* one blow of a move: like a strike with this style, but worth m, and it may go through a guard */
function blow(st,ty,m,o){const c=S.c,w=WPN[S.wield[st]];if(!w)return 1;o=o||{};const op=opening(st)?openMult(st):1;
  return Math.max(1,Math.round(Math.max(1,S.atk+w.pow+wmAtk(w)+styleBonus(st)+nightRing(st)+(c.poise?4:0)-(c.def+(o.pierce?0:c.brace)))*tri(st,foeStyle())*bodyMult(ty,fbody())*(o.pos?1:posMult(st))*(c.charge?1.5:1)*op*treeMult(st,ty)*m));}
const mvStyle=want=>S.wield[want]?want:S.style;
const VANISH={cd:3,mult:1.5,r:4},FLAME={cd:3,mult:1.5,r:3,line:3},SEALS3={cd:3,mult:.5,r:5};
function behind(){const c=S.c;let b=null,bd=-1;for(const [i,j] of DIRS4){const x=c.fx+i,z=c.fz+j;if(!inArena(x,z)||x===c.hx&&z===c.hz)continue;const d=mdist(x,z,c.hx,c.hz)-(featAt(x,z)==='coals'?1.5:0);if(d>bd){bd=d;b=[x,z];}}return b;}
const vanMult=()=>VANISH.mult*(hasT('guilek1')&&!S.c.struck?3:1)*(1+comboGear('guile'));
const flaMult=()=>FLAME.mult*(1+.4*(hasT('wrathk0')?S.c.heat||0:0))*(1+comboGear('wrath'));
const moveSt=a=>S.style;
const moveEst=a=>a==='vanish'?blow(moveSt(a),wtype(WPN[S.wield[moveSt(a)]],fbody()),vanMult(),{pierce:true,pos:true}):a==='flame'?blow(moveSt(a),'fire',flaMult(),{pos:true}):['fire','water','air'].reduce((n,t)=>n+blow(moveSt(a),t,SEALS3.mult*(1+comboGear('vigil'))),0);
const mvCost=a=>a==='flame'&&hasT('wrathk1')?Math.max(1,Math.round(S.maxHp*.05)):0;
function moveWhy(a){if(SPELL[a])return spWhy(a);const c=S.c,d=dist();if(!S.wield[moveSt(a)])return 'No weapon for it';if(silkHolds(a))return 'Bound by silk';if(c.cd[a]>0)return 'Ready in '+c.cd[a];if(mvCost(a)&&S.hp<=mvCost(a))return 'Too little health';
  if(a==='triseal'&&hasT('vigilk0')&&mvd())return 'You moved this turn';const r={vanish:VANISH.r,flame:FLAME.r,triseal:SEALS3.r}[a];if(d>r)return 'Out of reach';if(d>1&&!sight(S.L,c.hx,c.hz,c.fx,c.fz))return 'No clear line';if(a==='vanish'&&!behind()&&d>1)return 'No room behind it';return '';}
const ownsMove=a=>SPELL[a]?hasT(SPELL[a].t)&&spFits(a):MOVEA[moveNow()]===a;
function treeBtn(){const a=MOVEA[moveNow()];if(!S.c||!isMove(a))return spBtns();const why=moveWhy(a),e=why?0:moveEst(a);
  const T={vanish:['Vanish','mv25:guile:i_cloak','About '+e+', from behind'],flame:['Flame cut','mv25:wrath:i_mkeen','About '+e+', and it burns'+(mvCost(a)?'. Costs '+mvCost(a)+' health':'')],triseal:['Three seals','mv25:vigil:i_scroll','About '+e+' in three shots']}[a];
  return btn(a,'',T[0],why||T[2],'k',!!why,T[1])+spBtns();}
/* fire burns silk (answer 133): a web holds your skills for a turn, but not a fire one (Kindle, Flame cut, Spellburst from a fire wand), and any fire blow burns it off */
const fiery=a=>a==='flame'||!!SPELL[a]&&!!SPELL[a].fire||!!POW[a]&&POW[a].type==='fire'||a==='burst'&&!!S.wield[S.style]&&strikeType(weapon())==='fire';
const silkHolds=a=>S.c.webbed>0&&!fiery(a);
function burnSilk(){const c=S.c;if(!(c.webbed>0))return;c.webbed=0;c.log.push('<span class="gold">Fire burns silk:</span> the web is gone.');fx('mark','hero','unbound');}
function setBurn(n){const c=S.c;if(c.hp<=0)return;c.kdl=0;c.burn=Math.max(c.burn,n);c.burnDmg=Math.max(c.burnDmg||0,burnDmg());fx('kindle','foe');}
function hurtNear(r,d,dead){let n=0;const c=S.c;if(c.arena)return 0;S.mobs.forEach((m,i)=>{if(i===c.mob||!m.alive||m.L!==S.L||Math.max(Math.abs(m.c-c.fx),Math.abs(m.r-c.fz))>r)return;if(c.behind&&c.behind.i===i)c.behind.hp=Math.max(1,c.behind.hp-d);else m.hurt=(m.hurt||0)+d;n++;});return n;}
/* the three new moves. Each ends your turn like a strike */
function doMove(a){if(SPELL[a])return spCast(a);const c=S.c,st=moveSt(a),w=WPN[S.wield[st]],cost=mvCost(a),quick=c.struck;if(moveWhy(a))return false;if(cost){S.hp-=cost;c.log.push('<span class="bad">Blood magic:</span> '+cost+' health.');fx('hit','hero',cost);fxT+=160;}
  c.cd[a]=({vanish:VANISH,flame:FLAME,triseal:SEALS3}[a].cd)+1;c.charge0=c.charge;
  if(a==='vanish'){const d=moveEst(a),to=behind();if(hasT('guilek0'))c.cd[a]=2;fx('mark','hero','vanish');fxT+=240;if(to){c.hx=to[0];c.hz=to[1];fx('hmove','hero',to);fxT+=260;}
    strikeFoe(d,'You are gone, and then you are behind it: #.'+(hasT('guilek1')&&!quick?' <span class="gold">Cutthroat: three times as hard.</span>':''),{touch:true,tag:'backstab',opened:true});
    if(hasT('guilek1')&&!quick){c.noG=2;c.log.push('<span class="bad">You are wide open:</span> your Guard does nothing next turn.');}
    if(hasT('guilek0')){c.slip=1;c.log.push('<span class="gold">Shadowstep:</span> the next blow against you misses.');}}
  else if(a==='flame'){const d=moveEst(a),dx=Math.sign(c.fx-c.hx),dz=Math.sign(c.fz-c.hz),h=c.heat||0;if(hasT('wrathk1'))c.cd[a]=0;if(hasT('wrathk0'))c.heat=0;burnSilk();fx('mark','hero','flame');fx('windup','hero','melee');fxT+=200;fx('shoot','hero','fire');fxT+=230;
    strikeFoe(d,'A burning cut flies at it for #.'+(hasT('wrathk0')&&h?' <span class="gold">The blade spends its heat: '+h+'.</span>':''),{sure:true,ranged:true,tag:'forge',opened:true});if(!c.veilMiss)setBurn(2);if(c.hp>0)burnHedge();
    if(!c.arena){let n=0;for(let i=1;i<=FLAME.line;i++){const x=c.fx+dx*i,z=c.fz+dz*i;S.mobs.forEach((m,j)=>{if(j!==c.mob&&m.alive&&m.L===S.L&&m.c===x&&m.r===z){m.hurt=(m.hurt||0)+Math.round(d*.7);n++;}});}if(n)c.log.push('<span class="gold">Flame cut:</span> it flies on and catches '+n+' more.');}}
  else volley(true);
  if(hasT('vigil4n')&&a==='triseal'&&!mvd())c.cd[a]--;c.struck=true;c.charge=false;c.poise=false;c.over=0;c.skl=0;c.mis=0;c.lastSt=st;if(c.prey>0)c.prey=0;if(c.aim>0)c.aim=0;if(a!=='triseal')c.fol=0;if(st==='melee')poisonIt();gearMove(a);return true;}
function volley(own){const c=S.c,st=mvStyle('ranged');c.vol=1;if(own){fx('mark','hero','seals');fxT+=190;}fxT+=160;let n=0;
  for(const t of ['fire','water','air']){if(c.hp<=0)break;const d=blow(st,t,SEALS3.mult*(1+comboGear('vigil')));learnBody(c.key,t);fx('shoot','hero',t);fxT+=200;strikeFoe(d,({fire:'A seal of fire: #.',water:'A seal of water: #.',air:'A seal of storm: #.'})[t],{ranged:true,sure:n>0,tag:'sigil',opened:n>0});c.ambush=false;n++;}
  c.vol=0;if(c.hp>0){c.soaked=Math.max(c.soaked,2);setBurn(2);}}
function poisonIt(){const c=S.c;if(!hasT('guile2n')||c.veilMiss||c.hp<=0)return;c.poi=Math.min(5,(c.poi||0)+2);c.poiT=3;c.log.push('<span class="gold">Poison:</span> '+c.poi+' deep.');fx('mark','foe','poison');}
/* after a plain strike or a class move has landed (logic.js playerAct) */
function treeStruck(w,ty,ranged,was){const c=S.c;if(!c)return;const st=w.style,hit=!c.veilMiss&&c.hp>0;
  if(st==='melee'){c.over=0;if(was.burn&&hit&&hasT('wrath3n')){let n=0;for(const k in c.cd)if(POW[k]&&c.cd[k]>1){c.cd[k]--;n++;}if(n)c.log.push('<span class="gold">Kindled steel:</span> your skills come back a turn sooner.');}poisonIt();}
  if(was.hv||was.pn||was.bt)gearMove(was.hv?'heavy':was.pn?'pin':'burst');
  if(ty==='fire')burnSilk();
  if(st==='magic')c.shl=0;if(hit&&c.bb>0){setBurn(2);}
  c.skl=0;c.mis=0;c.lastTy=ty;if(was.op==='follow')c.fol=0;if(was.op==='kindling')c.kdl=1;if(was.op==='step')c.osa=0;if(was.op==='finish')c.fin=1;
  if(was.hv&&hasT('might2n')){c.fol=1;c.log.push('<span class="gold">Follow through:</span> your next melee strike is an Opening.');}
  if(was.hv&&hasT('mightk1')&&hit){const n=hurtNear(1,c.burstD||1);fx('mark','foe','burst');if(n)c.log.push('<span class="gold">Juggernaut:</span> the ground breaks under '+n+' more.');}
  if(was.bt&&hit){if(hasT('arcanak0'))setBurn(2);if(hasT('arcanak1')){c.stm={c:c.fx,r:c.fz,n:2,d:Math.max(1,Math.round((c.burstD||1)*.5))};c.log.push('<span class="gold">Standing storm:</span> it stays over that place for two turns.');}}
  if(was.pn&&hit&&hasT('craftk1')){c.quar=1;c.log.push('<span class="gold">The quarry:</span> it is yours. All you do to it is a quarter stronger, until the fight is over.');}
  if(st==='ranged'&&hit){if(!was.pn&&hasT('vigilk1')){c.sh3=(c.sh3||0)+1;if(c.sh3>=3){c.sh3=0;c.log.push('<span class="gold">Storm of seals:</span> the third shot lets them go.');volley(false);}}
    if(c.hp>0&&!was.pn&&hasT('craft3n')&&dist()<4){const to=leapTo(2);if(to){c.hx=to[0];c.hz=to[1];fxT+=140;fx('hmove','hero',to);fxT+=220;c.log.push('<span class="gold">Hit and gone:</span> you step back.');}}}}
/* a skill was used */
function treeSkill(a){const c=S.c;gearSkill();if(fiery(a))burnSilk();c.skl=1;if(a==='kindle')c.kdl=0;if(hasT('wrath2n'))c.over=1;if(hasT('arcana4n')&&c.cd[a]>1)c.cd[a]--;if(hasT('wrathk1')){const n=Math.max(1,Math.round(S.maxHp*.05));c.cd[a]=0;S.hp=Math.max(1,S.hp-n);c.log.push('<span class="bad">Blood magic:</span> '+n+' health.');fx('hit','hero',n);}
  if(hasT('wrathk0')&&(c.heat||0)<3){c.heat=(c.heat||0)+1;c.log.push('<span class="gold">Living forge:</span> your blade is '+['','warm','hot','white-hot'][c.heat]+'.');fx('mark','hero','forge');}}
/* the hero stepped up to the foe (arrive) */
function treeStep(){const c=S.c;if(c&&hasT('might4n')&&c.t0&&c.t0[2]>1&&dist()<=1&&!(c.slow>0)&&!c.shf){c.shf=1;c.slow=1;c.log.push('<span class="gold">Shoulder first:</span> it reels.');fx('mark','foe','reels');}}
/* the foe's turn begins: poison, a standing storm. True: it fell */
function treeFoe(){const c=S.c;if(gearFoe())return true;if(c.poi>0){const d=c.poi*(1+tcnt('venom'))+gx('venom');c.hp=Math.max(0,c.hp-d);c.log.push('The poison takes '+d+'.');fx('hit','foe',d);FXQ[FXQ.length-1].tag='poison';fxT+=180;if(--c.poiT<=0)c.poi=0;if(c.hp<=0)return true;}
  if(spFoe())return true;
  if(c.stm){if(Math.max(Math.abs(c.fx-c.stm.c),Math.abs(c.fz-c.stm.r))<=1){const d=c.stm.d;c.hp=Math.max(0,c.hp-d);c.log.push('The storm still stands there: '+d+'.');fx('storm','foe',d);fx('hit','foe',d);fxT+=220;}if(--c.stm.n<=0)c.stm=null;if(c.hp<=0)return true;}
  return false;}
/* the foe has moved: did it come closer? True: it fell to Overwatch */
function treeCame(was){const c=S.c;c.came=dist()<was?1:0;if(!c.came)return false;
  if(hasT('vigil3n')){c.sigil=true;c.osa=1;c.log.push('<span class="gold">One more step:</span> it is marked. Your next shot is an Opening.');fx('mark','foe','sigil');}
  if(hasT('vigilk0')&&S.style==='ranged'&&S.wield.ranged&&(dist()<=1||sight(S.L,c.hx,c.hz,c.fx,c.fz))){const w=WPN[S.wield.ranged],t=wtype(w,fbody());fx('shoot','hero',t==='crush'?'stone':'arrow');fxT+=220;const o=c.osa;c.osa=0;const d=blow('ranged',t,1);c.osa=o;c.log.push('<span class="gold">Overwatch:</span> it takes one step too many.');strikeFoe(d,'Your arrow is there first: #.',{ranged:true,tag:'watch',opened:true});fxT+=200;if(c.hp<=0)return true;}
  return false;}
/* a killing blow. True: you stay up */
function treeLast(){const c=S.c;if(!c||!hasT('mightk0')||c.unb)return false;c.unb=1;S.hp=1;c.cd.heavy=0;c.rally=true;c.log.push('<span class="gold">Unbroken.</span> You stay on your feet with 1 health. Heavy blow is ready, and your next strike hits twice as hard.');fx('rally','hero',0);return true;}
/* No way out: what you hold stays held one turn longer */
function nwo(f){const c=S.c;if(!hasT('craft2n')||c[f]!==1)return false;const k='nw'+f;if(c[k]){c[k]=0;return false;}c[k]=1;return true;}
const treeFirm=()=>hasT('mightk1');
const treeStart=()=>{const c=S.c;if(!c)return;c.t0=[c.hx,c.hz,dist()];c.shf=0;c.ghit=0;c.gcast=0;};
/* ---------- the screen: one canvas you can move and zoom, and a card (painted by ChatGPT, batch 25A; without its sheet the first simple look) ---------- */
const TV={x:1000,y:1000,z:.2,W:0,H:0,sel:null,rt:[],fit:0,go:null,im:{},dirty:true,cv:null,bg:null,run:false};
const TSZ={small:17,strong:21,start:40,notable:31,key:42},T25={small:[60,36,'small'],notable:[86,52,'strong'],key:[112,66,'great'],strong:[70,42,'strong'],start:[106,62,'start']}; // painted: cell of the rim, icon, kind
function treeBg(){const B=document.createElement('canvas');B.width=B.height=1000;const b=B.getContext('2d');let R=7;const rn=()=>{R=(R*16807)%2147483647;return R/2147483647;};b.scale(.5,.5);b.fillStyle='#0d0908';b.fillRect(0,0,2000,2000);
  TSIDE.forEach((s,i)=>{const [x,y]=TP((-90+60*i)*TD,560),G=b.createRadialGradient(x,y,0,x,y,430);G.addColorStop(0,s.col+'3a');G.addColorStop(.6,s.col+'16');G.addColorStop(1,s.col+'00');b.fillStyle=G;b.fillRect(0,0,2000,2000);});
  for(let i=0;i<2600;i++){const a=rn()*6.283,r=Math.sqrt(rn())*980;b.fillStyle=rn()<.5?'rgba(255,220,170,.035)':'rgba(0,0,0,.16)';b.fillRect(1000+Math.cos(a)*r,1000+Math.sin(a)*r,2+rn()*5,2+rn()*3);}
  for(const [r,w,c] of [[925,14,'#2b1c13'],[925,8,'#6b4a2c'],[925,2,'#c08a48'],[906,2,'#57402f'],[944,2,'#57402f'],[120,8,'#3a271a'],[120,2,'#a87a42']]){b.beginPath();b.arc(1000,1000,r,0,7);b.lineWidth=w;b.strokeStyle=c;b.stroke();}
  TSIDE.forEach((s,i)=>{for(let k=0;k<5;k++){let a=(-90+60*i+(k-2)*9)*TD,r=60,[px,py]=TP(a,r);b.lineCap='round';while(r<880){r+=26;a+=(rn()-.5)*.085;const [x,y]=TP(a,r);b.lineWidth=Math.max(1,(k===2?26:13)*(1-r/930));b.strokeStyle=k===2?'#2a1b13':'#22160f';b.beginPath();b.moveTo(px,py);b.lineTo(x,y);b.stroke();px=x;py=y;}}});return B;}
/* ChatGPT's board with the links laid along their curves; made again only when a talent is learned */
function treeBoard(art,H){const B=document.createElement('canvas');B.width=B.height=2000;const b=B.getContext('2d');b.drawImage(art,0,0,1024,1024,0,0,2000,2000);
  TSIDE.forEach((s,i)=>{const [x,y]=TP((-90+60*i)*TD,560),G=b.createRadialGradient(x,y,0,x,y,440);G.addColorStop(0,s.col+'30');G.addColorStop(.6,s.col+'12');G.addColorStop(1,s.col+'00');b.fillStyle=G;b.fillRect(0,0,2000,2000);});
  const D=A25['link/dark'],L=A25['link/lit'],tw=46,th=11.5;b.lineCap='round';
  for(const [i,j] of TE){const p=TN[i],q=TN[j],on=H.has(i)&&H.has(j),nx=!on&&(H.has(i)||H.has(j)),[x,y]=treeCurve(p,q),at=u=>[(1-u)*(1-u)*p.x+2*u*(1-u)*x+u*u*q.x,(1-u)*(1-u)*p.y+2*u*(1-u)*y+u*u*q.y];
    b.beginPath();b.moveTo(p.x,p.y);b.quadraticCurveTo(x,y,q.x,q.y);b.strokeStyle='rgba(0,0,0,.55)';b.lineWidth=15;b.stroke();if(on){b.strokeStyle=TSIDE[q.side].col+'55';b.lineWidth=24;b.stroke();}
    const pts=[at(0)];let len=0;const acc=[0];for(let k=1;k<=24;k++){const v=at(k/24),w=pts[k-1];len+=Math.hypot(v[0]-w[0],v[1]-w[1]);pts.push(v);acc.push(len);}
    const n=Math.max(1,Math.round(len/tw)),st=len/n,R=on?L:D;b.globalAlpha=on||nx?1:.72;for(let k=0;k<n*2;k++){const m=(k+.5)*st/2;let z=1;while(z<24&&acc[z]<m)z++;const u=(m-acc[z-1])/((acc[z]-acc[z-1])||1),P0=pts[z-1],P1=pts[z];b.save();b.translate(P0[0]+(P1[0]-P0[0])*u,P0[1]+(P1[1]-P0[1])*u);b.rotate(Math.atan2(P1[1]-P0[1],P1[0]-P0[0]));b.drawImage(art,R[0]+(k%2)*R[2]/2,R[1],R[2]/2,R[3],-st/4-.4,-th/2,st/2+.8,th);b.restore();}b.globalAlpha=1;}
  return B;}
/* one talent in the painted look: a dark plate, the picture, the rim of its kind and state */
function treeNode(g,art,k,n,on,sh,op,c,S1,road,lose){const [cell,q,kind]=T25[n.t],put=(slot,z)=>{const R=A25[slot];g.drawImage(art,R[0],R[1],R[2],R[3],n.x-z/2,n.y-z/2,z,z);},r=cell*.4;
  if(on||S1||road){const G=g.createRadialGradient(n.x,n.y,r*.6,n.x,n.y,r*1.75),t=S1||road?'#fff0c4':c;G.addColorStop(0,t+(S1?'cc':'99'));G.addColorStop(1,t+'00');g.fillStyle=G;g.beginPath();g.arc(n.x,n.y,r*1.75,0,7);g.fill();}
  g.fillStyle=on?'#2a1710':'#120a07';g.beginPath();g.arc(n.x,n.y,r,0,7);g.fill();
  g.globalAlpha=on?1:sh?.2:op?.95:.7;const s=n.t==='key'?'great/'+k:n.t==='start'?'move/'+TSIDE[n.side].k:n.cross||n.tier===2?null:'wheel/'+k.slice(0,-1)+'n';
  if(s)put(s,q);else{let im=TV.im[n.icon];if(!im){im=TV.im[n.icon]=new Image();im.onload=()=>{TV.dirty=true;treeRun();};im.src=url(n.icon);}if(im.complete&&im.naturalWidth)g.drawImage(im,n.x-q/2,n.y-q/2,q,q);}
  g.globalAlpha=1;put('rim/'+kind+'/'+(on?'owned':sh?'closed':op?'available':'unreachable'),cell);
  if(lose&&!on&&!sh){g.setLineDash([7,7]);g.lineWidth=4;g.strokeStyle='#d0664e';g.beginPath();g.arc(n.x,n.y,r+13,0,7);g.stroke();g.setLineDash([]);}
  if(n.cond){g.fillStyle=on?'#ffe2a0':c;g.beginPath();g.arc(n.x+r*.8,n.y-r*.8,4.8,0,7);g.fill();g.lineWidth=2;g.strokeStyle='#0a0605';g.stroke();}
  if(sh){const X=()=>{g.beginPath();g.moveTo(n.x-15,n.y-15);g.lineTo(n.x+15,n.y+15);g.moveTo(n.x+15,n.y-15);g.lineTo(n.x-15,n.y+15);g.stroke();};g.strokeStyle='#0a0605';g.lineWidth=10;X();g.strokeStyle='#8a4a3a';g.lineWidth=4;X();}}
function treeCurve(a,b){const mx=(a.x+b.x)/2,my=(a.y+b.y)/2,ring=a.ring&&b.ring&&a.wheel===b.wheel&&a.side===b.side;if(ring){const [x,y]=a.ring,d=Math.hypot(mx-x,my-y)||1;return [mx+(mx-x)/d*20,my+(my-y)/d*20];}const g=Math.hypot(mx-1000,my-1000)||1,l=Math.hypot(a.x-b.x,a.y-b.y)*.06;return [mx+(mx-1000)/g*l,my+(my-1000)/g*l];}
function treeDraw(){const V=TV,cv=V.cv,g=cv.getContext('2d'),d=Math.min(2,window.devicePixelRatio||1),W=V.W,Hh=V.H,H=new Set(S.tal||[]);V.dirty=false;if(cv.width!==Math.round(W*d)||cv.height!==Math.round(Hh*d)){cv.width=Math.round(W*d);cv.height=Math.round(Hh*d);}
  const art=sheet25('a'),key=(art?'a':'')+(S.tal||[]).join();if(V.key!==key){V.key=key;V.bg=art?treeBoard(art,H):treeBg();}
  g.setTransform(d,0,0,d,0,0);g.fillStyle=art?'#0b0504':'#0d0908';g.fillRect(0,0,W,Hh);g.translate(W/2-V.x*V.z,Hh/2-V.y*V.z);g.scale(V.z,V.z);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(V.bg,0,0,2000,2000);g.lineCap='round';
  if(!art)for(const [i,j] of TE){const a=TN[i],b=TN[j],on=H.has(i)&&H.has(j),nx=!on&&(H.has(i)||H.has(j)),[x,y]=treeCurve(a,b),p=()=>{g.beginPath();g.moveTo(a.x,a.y);g.quadraticCurveTo(x,y,b.x,b.y);g.stroke();};
    g.strokeStyle='#0a0605';g.lineWidth=13;p();g.strokeStyle=on?'#8a5a22':'#4a3323';g.lineWidth=8;p();if(on){g.strokeStyle=TSIDE[b.side].col+'66';g.lineWidth=16;p();g.strokeStyle='#ffd27a';g.lineWidth=3.5;p();}else{g.strokeStyle=nx?'#b98a4e':'#6a4b32';g.lineWidth=2;p();}}
  if(V.rt.length){const T=new Set(H);g.save();g.strokeStyle='#fff0c4';g.lineWidth=4;g.setLineDash([2,11]);for(const k of V.rt){const a=TN[k].l.find(b=>T.has(b));T.add(k);if(!a)continue;const [x,y]=treeCurve(TN[a],TN[k]);g.beginPath();g.moveTo(TN[a].x,TN[a].y);g.quadraticCurveTo(x,y,TN[k].x,TN[k].y);g.stroke();}g.restore();}
  const RT=new Set(V.rt),wc=V.sel&&!H.has(V.sel)?TALENT[V.sel].rival:null;
  for(const k in TN){const n=TN[k],on=H.has(k),sh=tShut(k),op=!on&&!sh&&tFree(H,k),c=TSIDE[n.side].col,r=TSZ[n.t],S1=k===V.sel;g.save();if(art){treeNode(g,art,k,n,on,sh,op,c,S1,RT.has(k),k===wc);g.restore();continue;}
    const shape=q=>{g.beginPath();if(n.t==='key'){for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=i%2?q*.74:q*1.12;g[i?'lineTo':'moveTo'](n.x+Math.cos(a)*rr,n.y+Math.sin(a)*rr);}g.closePath();}else g.arc(n.x,n.y,q,0,7);};
    if(on||S1){g.fillStyle=S1?'rgba(255,255,255,.25)':c+'44';shape(r+16);g.fill();}g.fillStyle='#0a0605';shape(r+6);g.fill();
    const G=g.createRadialGradient(n.x-r*.3,n.y-r*.4,1,n.x,n.y,r*1.2);if(on){G.addColorStop(0,'#5a3a26');G.addColorStop(.55,c+'99');G.addColorStop(1,'#1d110c');}else{G.addColorStop(0,'#33231a');G.addColorStop(1,'#140d0a');}g.fillStyle=G;shape(r);g.fill();
    if(k===wc&&!sh)g.setLineDash([7,7]);g.lineWidth=n.t==='small'?3:4.5;g.strokeStyle=S1?'#fff':k===wc&&!on?'#d0664e':RT.has(k)?'#fff0c4':on?'#ffd27a':op?'#c99a58':n.t==='small'?'#6a4b32':'#8a6238';shape(r+2);g.stroke();g.setLineDash([]);
    if(n.cond){g.fillStyle=on?'#ffe2a0':c;g.beginPath();g.arc(n.x+(r+2)*.72,n.y-(r+2)*.72,4.6,0,7);g.fill();g.lineWidth=2;g.strokeStyle='#0a0605';g.stroke();}
    if(n.t!=='small'){g.lineWidth=1.5;g.strokeStyle=on?'#fff0c4':c+(op?'cc':'88');shape(r-4);g.stroke();}
    let im=V.im[n.icon];if(!im){im=V.im[n.icon]=new Image();im.onload=()=>{V.dirty=true;treeRun();};im.src=url(n.icon);}const q=n.t==='small'?22:n.t==='strong'?28:n.t==='notable'?40:n.t==='start'?52:50;if(im.complete&&im.naturalWidth){g.imageSmoothingEnabled=false;g.globalAlpha=on?1:sh?.16:op?.85:.5;g.drawImage(im,n.x-q/2,n.y-q/2,q,q);}
    if(sh){g.globalAlpha=1;const X=()=>{g.beginPath();g.moveTo(n.x-15,n.y-15);g.lineTo(n.x+15,n.y+15);g.moveTo(n.x+15,n.y-15);g.lineTo(n.x-15,n.y+15);g.stroke();};g.strokeStyle='#0a0605';g.lineWidth=10;X();g.strokeStyle='#8a4a3a';g.lineWidth=4;X();}g.restore();}
  g.textAlign='center';TSIDE.forEach((s,i)=>{const sm=V.z<.3,[x,y]=TP((-90+60*i)*TD,sm?970:292);g.font='bold '+(sm?46:30)+'px EFHead,Georgia,serif';g.lineWidth=8;g.strokeStyle='#0d0908';const Y=y+(sm&&i===3?14:10);g.strokeText(s.n.toUpperCase(),x,Y);g.fillStyle=s.col;g.fillText(s.n.toUpperCase(),x,Y);
    const n=Math.min(15,sideN(H,s.k)),A=(-90+60*i)*TD;for(let q=0;q<15;q++){const w=q%5===4?1.75:1,[u,v]=TP(A+(q-7)*1.35*TD,742);g.beginPath();g.arc(u,v,6.4*w,0,7);g.fillStyle='#0a0605';g.fill();g.beginPath();g.arc(u,v,4.2*w,0,7);g.fillStyle=q<n?s.col:w>1?'#6a4b32':'#3a291d';g.fill();}});}
function treeRun(){if(TV.run)return;TV.run=true;const f=()=>{const V=TV;if(!V.cv||!V.cv.isConnected){V.run=false;return;}if(V.go){const k=.2;V.x+=(V.go.x-V.x)*k;V.y+=(V.go.y-V.y)*k;V.z+=(V.go.z-V.z)*k;V.dirty=true;if(Math.abs(V.go.x-V.x)<.5&&Math.abs(V.go.z-V.z)<.002)V.go=null;}if(V.dirty)treeDraw();if(V.go||V.dirty)requestAnimationFrame(f);else V.run=false;};requestAnimationFrame(f);}
const treeStill=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function treeGo(x,y,z){if(treeStill())Object.assign(TV,{x,y,z,go:null});else TV.go={x,y,z};TV.dirty=true;treeRun();}
function treeWhole(){const V=TV,c=$('tcard')?$('tcard').offsetHeight:0,z=Math.min(V.W/2060,(V.H-c-54)/2060);treeGo(1000,1000+(c-46)/2/z,z);}
function treeFly(i){const [x,y]=TP((-90+60*i)*TD,500),z=Math.max(.5,Math.min(.85,TV.W/760));treeGo(x,y+50/z,z);}
function treePair(k){const a=TN[k],b=TN[TALENT[k].rival],z=Math.max(.42,Math.min(.8,TV.W/560));treeGo((a.x+b.x)/2,(a.y+b.y)/2+($('tcard').offsetHeight/2-20)/z,z);}
const tpts=n=>n+(n===1?' point':' points');
function treeCard(){const V=TV,k=V.sel,el=$('tcard');if(!el)return;const left=S.tp||0;V.rt=k&&!hasT(k)?tpath(k)||[]:[];
  if(!k){const p=moveNow(),M=movesKnown(),w=STN[S.style],tob=unpHere()?`<em class="gold">Tobit holds out a cup. Tap a talent of yours to forget it.</em>`:'';
    if(!p){el.innerHTML=`<small>With ${w} in hand</small><b>No move of your own</b><span>${M.map(m=>m.move[0]+' needs '+STN[MVST[m.k]]).join('. ')}. Change the weapon in your Kit.</span>${tob}`;return;}
    const s=TSIDE.find(s=>s.k===p),kk=['0','1'].map(q=>p+'k'+q).find(hasT);
    el.innerHTML=face25(76)+`<small style="color:${s.col}">Your move with ${w}</small><b>${s.move[0]}${kk?' · '+TALENT[kk].name:''}</b><span>${kk?TN[kk].d:s.move[1].charAt(0).toUpperCase()+s.move[1].slice(1)+'.'}</span>${M.length>1?`<em>You know ${M.length} moves. The weapon in your hand decides which ones you have.</em><div>${M.map(m=>`<button data-t="mv:${m.k}" class="${m.k===p?'on':''}"${MVST[m.k]===S.style?'':' disabled'}>${m.move[0]}</button>`).join('')}</div>`:''}${tob}`;return;}
  const n=TN[k],s=TSIDE[n.side],T=TALENT[k],on=hasT(k),far=V.rt.length>left,b=tShut(k)?'<button disabled>Closed</button>':on?(unpHere()?unpBtn(k):'<button disabled>Yours</button>'):V.rt.length===1&&left?`<button class="go" data-t="learn:${k}">Learn</button>`:`<button class="go" data-t="way:${k}"${far?' disabled':''}>${far?tpts(V.rt.length)+' away':'Take the way: '+tpts(V.rt.length)}</button>`;
  if(T.tier){const [a,z]=[k,T.rival].sort((x,y)=>TN[x].pos-TN[y].pos),need=TNEED[T.tier],h=Math.min(need,sideN(new Set(S.tal),T.path,T.tier)),box=j=>`<section data-t="sel:${j}" class="${j===k?'on':''}${tShut(j)?' no':''}"><b>${TALENT[j].name}</b><span>${TN[j].d}</span>${TN[j].p?`<i>Price: ${TN[j].p}</i>`:spOf(j)?`<i>Then wait ${SPELL[spOf(j)].cd} turns</i><i class="wn">With ${spWith(spOf(j))}</i>`:''}</section>`;
    el.innerHTML=`<small style="color:${s.col}">${s.n} · ${T.tier===2?'a new spell, ':''}one or the other${hasT(a)||hasT(z)?'':' · '+h+' of '+need+' talents'}</small><div class="two">${box(a)}${box(z)}</div>${T.tier===1&&!on&&!knowsMove(s.k)?`<em>Also teaches you <strong style="color:${s.col}">${s.move[0]}</strong>: ${s.move[1]}. With ${STN[MVST[s.k]]}.</em>`:''}<div>${b}<button data-t="sel:">Close</button></div>`;return;}
  el.innerHTML=`<small style="color:${s.col}">${s.n}${n.c?' · '+n.c:''}${n.cond?' · when you play for it':''}</small><b>${n.n}</b><span>${n.d}</span><div>${b}<button data-t="sel:">Close</button></div>`;}
function treeTap(t){const [a,v]=t.split(':');if(a==='sel')TV.sel=v||null;else if(a==='mv'){if(MVST[v]===S.style){S.mv=v;sfx('ui');}}else if(a==='fly'){TV.sel=null;treeCard();v==='all'?treeWhole():treeFly(+v);TV.dirty=true;treeRun();return;}
  else if(a==='learn'){if(learn(v))sfx('learn');}else if(a==='way'){const p=tpath(v);if(p&&p.length<=(S.tp||0)){p.forEach(k=>learn(k));sfx('learn');}}
  else if(a==='unp'){if(unpick(v))sfx('learn');}
  if(a==='learn'||a==='way'||a==='mv'||a==='unp')save();if(typeof menuBars==='function')menuBars();treeCard();TV.dirty=true;treeRun();}
V.talents=()=>'<div id="tw"><div id="tjump"><button data-t="fly:all">Whole tree</button>'+TSIDE.map((s,i)=>`<button data-t="fly:${i}" style="color:${s.col}">${s.n}</button>`).join('')+'</div><div id="tcard"></div></div>';
function treeMount(){const el=$('tw');if(!el)return;const V=TV;if(!V.cv){V.cv=document.createElement('canvas');treeHands(V.cv);}el.prepend(V.cv);
  el.onclick=e=>{const b=e.target.closest('[data-t]');if(!b||b.disabled)return;e.stopPropagation();treeTap(b.dataset.t);};
  const r=el.getBoundingClientRect(),same=V.W===r.width&&V.H===r.height;V.W=r.width;V.H=r.height;if(S.tsel&&TALENT[S.tsel]){V.sel=S.tsel;S.tsel=null;}treeCard();if(!same||!V.fit){V.fit=1;const st=V.go;treeWhole();if(V.go)Object.assign(V,V.go,{go:st});}V.dirty=true;treeRun();}
function treeHands(cv){const PT=new Map();let mv=0,pd=0;const V=TV,zoom=(f,x,y)=>{const z=Math.max(.15,Math.min(1.6,V.z*f)),wx=V.x+(x-V.W/2)/V.z,wy=V.y+(y-V.H/2)/V.z;V.x=wx-(x-V.W/2)/z;V.y=wy-(y-V.H/2)/z;V.z=z;},at=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);PT.set(e.pointerId,at(e));mv=0;pd=0;V.go=null;};
  cv.onpointermove=e=>{const o=PT.get(e.pointerId);if(!o)return;const n=at(e),dx=n[0]-o[0],dy=n[1]-o[1];PT.set(e.pointerId,n);mv+=Math.abs(dx)+Math.abs(dy);if(PT.size===1){V.x-=dx/V.z;V.y-=dy/V.z;}else{const [a,b]=[...PT.values()],q=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom(q/pd,(a[0]+b[0])/2,(a[1]+b[1])/2);pd=q;}V.x=Math.max(0,Math.min(2000,V.x));V.y=Math.max(0,Math.min(2400,V.y));V.dirty=true;treeRun();};
  cv.onpointerup=cv.onpointercancel=e=>{if(e.type==='pointerup'&&PT.size===1&&mv<9){const n=at(e),x=V.x+(n[0]-V.W/2)/V.z,y=V.y+(n[1]-V.H/2)/V.z;let b=null,bd=Math.max(34,24/V.z);for(const k in TN){const q=Math.hypot(TN[k].x-x,TN[k].y-y);if(q<bd){bd=q;b=k;}}V.sel=b;sfx('tsel');treeCard();if(b&&TALENT[b].tier)treePair(b);V.dirty=true;treeRun();}PT.delete(e.pointerId);pd=0;};
  cv.onwheel=e=>{e.preventDefault();V.go=null;const n=at(e);zoom(Math.exp(-e.deltaY*.0012),n[0],n[1]);V.dirty=true;treeRun();};}
