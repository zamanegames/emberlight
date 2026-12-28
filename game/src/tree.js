/* Topic 004: the great talent tree, v0.98. One source for the game and the design page.
   Every side has three great choices, each one or the other: at 5 points (tier 1, a strong passive, in the two inner wheels), at 10 (tier 2, a
   new spell, in the two outer wheels) and at 15 (tier 3, at the top). NEED: how many other talents of that side a choice asks for. */
const NEED=[0,4,9,14];
/* c = four themes: name, icon, plain small talent, small talent with a condition, strong talent, what it does. in: the two themes whose strong
   talent is the choice at 5; the strong talents of the other two sit in the outer wheels as ordinary talents. sp: the two spells. */
const SIDES=[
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
const N={},E=[];const link=(a,b)=>{E.push([a,b]);N[a].l.push(b);N[b].l.push(a);};const add=(id,o)=>{N[id]=Object.assign({id,l:[]},o);};
const P=(a,r)=>[1000+Math.cos(a)*r,1000+Math.sin(a)*r],D=Math.PI/180;
SIDES.forEach((s,i)=>{const A=(-90+60*i)*D,k=s.k,ord=s.in.concat([0,1,2,3].filter(w=>!s.in.includes(w))),id=(p,m)=>k+(ord[p]+1)+(p>1&&m===2?'n':m),mid=p=>p>1?k+'s'+(p-2):k+(ord[p]+1)+'n';
 {const [x,y]=P(A,200);add(k+'0',{x,y,t:'start',side:i,icon:s.c[0][1],n:s.cls,d:'The '+s.cls+' starts here.'});}
 [[A-14.5*D,395],[A+14.5*D,395],[A-15.5*D,625],[A+15.5*D,625]].forEach(([a,r],p)=>{const c=s.c[ord[p]],[cx,cy]=P(a,r),z=p>1?s.sp[p-2]:null;
  add(mid(p),{x:cx,y:cy,t:'notable',tier:p>1?2:1,side:i,wheel:ord[p],pos:p,icon:z?z[1]:c[1],n:z?z[0]:c[4],d:z?z[2]:c[5],c:z?'Spell':c[0]});
  [180,270,0,90].forEach((g,m)=>{const b=a+g*D,st=p>1&&m===2;add(id(p,m),{x:cx+Math.cos(b)*66,y:cy+Math.sin(b)*66,t:st?'strong':'small',ring:[cx,cy],side:i,wheel:ord[p],pos:p,icon:c[1],n:st?c[4]:c[0],d:st?c[5]:c[m%2?3:2],cond:st?0:m%2});}); /* 0 inward, 1 counterclockwise, 2 outward, 3 clockwise */
  link(id(p,0),id(p,1));link(id(p,1),id(p,2));link(id(p,2),id(p,3));link(id(p,3),id(p,0));link(id(p,2),mid(p));});
 link(k+'0',id(0,0));link(k+'0',id(1,0));link(id(0,3),id(1,1));link(id(0,2),id(2,0));link(id(1,2),id(3,0));link(id(2,3),id(3,1));
 s.w=[id(0,1),id(1,3)];N[mid(0)].rv=mid(1);N[mid(1)].rv=mid(0);N[mid(2)].rv=mid(3);N[mid(3)].rv=mid(2);
 s.s.forEach((z,j)=>{const [x,y]=P(A+(j?8.5:-8.5)*D,828);add(k+'k'+j,{x,y,t:'key',tier:3,side:i,pos:2+j,icon:z[1],n:z[0],d:z[2],p:z[3]});link(id(2+j,2),k+'k'+j);});N[k+'k0'].rv=k+'k1';N[k+'k1'].rv=k+'k0';});
SIDES.forEach((s,i)=>{const nx=SIDES[(i+1)%6].k,A=(-90+60*i)*D;const [x1,y1]=P(A+20*D,222),[x2,y2]=P(A+40*D,222);add('x'+i,{x:x1,y:y1,t:'small',side:i,cross:1,icon:'i_xp',n:'Crossroads',d:'+3 health'});add('y'+i,{x:x2,y:y2,t:'small',side:(i+1)%6,cross:1,icon:'i_xp',n:'Crossroads',d:'+3 health'});link(s.k+'0','x'+i);link('x'+i,'y'+i);link('y'+i,nx+'0');});
SIDES.forEach((s,i)=>link(s.w[1],SIDES[(i+1)%6].w[0]));
/* the two great talents of a pair exclude each other: one or the other (the director, 27 Dec). The rules of learning are in talents-rules.js. */
if(typeof module!=='undefined')module.exports={SIDES,N,E,NEED};
