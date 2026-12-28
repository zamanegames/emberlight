/* Topic 004: the design of the great talent tree, second version: Claude's and ChatGPT's answers joined (proposal). One source for the picture and the page. */
const NEED=11; /* talents on a side before its great talents open */
/* c = four wheels: name, icon, plain small talent, small talent with a condition, strong talent, what it does. Wheels 1 and 2 are the first fork; wheel 3 leads to the first great talent, wheel 4 to the second. */
const SIDES=[
{k:'might',n:'Might',cls:'Warrior',col:'#e0604a',say:'stands and breaks things',move:['Heavy blow','a long wind-up, then a blow that goes through any guard and makes the foe reel'],own:1,c:[
 ['Bulwark','i_shield','+8 health','Your Guard blocks 4% more','Stand and answer','Your Guard answers every blow that lands, not only the ones up close.'],
 ['Heavy hand','i_maul','Melee +1','+8% on a reeling foe','Follow through','After a Heavy blow, your next melee strike is an Opening.'],
 ['Blood up','i_flame','+8 health','+8% melee under half health','No step back','Under half health you hit 30% harder and cannot be staggered.'],
 ['Iron stride','i_boots','+1 defense','+8% if you moved before you struck','Shoulder first','A foe you step up to reels.']],
 s:[['Unbroken','i_seal','Once a fight a killing blow leaves you at 1 health. Your Heavy blow is ready at once and hits twice as hard.','Potions heal you half.'],['Juggernaut','i_mail','Your Heavy blow breaks the ground: it hits everything around the foe. Nothing can move or stun you.','You move 1 tile less.']]},
{k:'wrath',n:'Wrath',cls:'Battlemage',col:'#f0823c',say:'sets the blade on fire',move:['Flame cut','a burning cut that flies on in a line'],c:[
 ['Burning blade','i_mkeen','Melee +1','+8% on a burning foe','Ember edge','Your blade also counts as fire: the better of the two finds the weak spot.'],
 ['Fed by fire','i_mbank','Magic +1','+8% on the strike after a skill','Overflow','Every skill makes your next melee strike 30% harder.'],
 ['Hot iron','i_hammer','Skills +6%','Burning +1 a turn','Kindled steel','Strike a burning foe and your skills come back a turn sooner.'],
 ['Ash skin','i_lcoat','+8 health','Spells hurt you 12% less','Do not touch','Whoever hits you up close catches fire.']],
 s:[['Living forge','i_forge','Each skill heats your blade, up to three times. Flame cut spends the heat: +40% for each.','Guarding cools it down.'],['Blood magic','i_potion','Flame cut and all your skills need no waiting.','Each one costs 5% of your health.']]},
{k:'arcana',n:'Arcana',cls:'Mage',col:'#b070e8',say:'bends fire, water and storm',move:['Spellburst','a spell that hits the foe and everything beside it'],own:1,c:[
 ['Fire','i_wand','Magic +1','Burning +1 a turn','Kindling','Your next spell on a burning foe is an Opening.'],
 ['Deep water','i_wave','Skills +6%','+8% on a soaked foe','Soaked through','A soaked foe moves 1 tile less and takes 15% more from every element.'],
 ['Ember rain','i_candle','+8 health','+8% on a burning foe','Catching','Fire jumps from a burning foe to everything beside it.'],
 ['Open mind','i_moon','Spells hurt you 12% less','+8% if you did not move','Quick thought','Your skills come back a turn sooner.']],
 s:[['Wildfire','i_flame','Spellburst sets all it hits on fire, and fire burns until the fight is over.','You hit 20% less on a foe that is not burning.'],['Standing storm','i_bolt','Spellburst stays: a storm stands over that place for two more turns.','Its first hit is a third weaker.']]},
{k:'vigil',n:'Vigil',cls:'Sentinel',col:'#4fa8ee',say:'holds the line and lets them come',move:['Three seals','three arrows at once, each with another element'],c:[
 ['Elements','i_rwand','Ranged +1','+8% when you change the element','Spell arrow','Your arrows carry the element of your magic weapon.'],
 ['Sigils','i_scroll','Magic +1','+8% on a marked foe','First seal','Your first arrow marks the foe: magic on it lands 30% harder.'],
 ['The line','i_tower','+8 health','+8% on a foe that just came closer','One more step','A foe that comes toward you is marked, and your next shot at it is an Opening.'],
 ['Planted','i_eye','Ranged +1','+8% if you did not move','Steady hands','If you did not move, Three seals comes back a turn sooner.']],
 s:[['Overwatch','i_tali','A foe that comes closer is shot at once, on its own turn.','You cannot move and shoot in the same turn.'],['Storm of seals','i_combo','Every third shot lets the three seals go by itself.','Plain arrows hit 15% less.']]},
{k:'craft',n:'Craft',cls:'Ranger',col:'#74c456',say:'keeps away and never misses',move:['Pinning shot','pins the foe and carries you 3 tiles back; the next shot hits twice as hard'],own:1,c:[
 ['Long shot','i_longbow','Ranged +1','+8% from 4 or more tiles','Clear line','From 4 tiles away your arrows go through bracing.'],
 ['Trapper','i_snare','+8 health','+8% on a held foe','No way out','What you pin or snare stays held a turn longer.'],
 ['Fleet foot','i_boots','+8 health','+8% if you stepped away first','Hit and gone','After a shot you may step back 1 tile.'],
 ['The hunt','i_xp','Ranged +1','+8% on a foe you have pinned','Finish it','Your first shot at a foe under half health is an Opening.']],
 s:[['Deadeye','i_echo','Shots from 4 or more tiles hit 50% harder, and your leap carries you 5 tiles.','Within 2 tiles they hit 30% less.'],['The quarry','i_bow','The foe you pin is yours for the whole fight: all you do to it is 25% stronger.','You no longer leap back.']]},
{k:'guile',n:'Guile',cls:'Rogue',col:'#e6b43a',say:'is never where you strike',move:['Vanish','step behind the foe and stab'],c:[
 ['Backstab','i_sword','Melee +1','+8% on a held foe','Between the ribs','Strikes on a staggered, snared or pinned foe hit 50% harder.'],
 ['Venom','i_thorn','Poison +1 a turn','+8% on a poisoned foe','Slow death','Your blows poison. It adds up, five times over.'],
 ['Smoke','i_veil','Monsters notice you later','+8% after a blow missed you','First miss','The first blow against you in every fight misses.'],
 ['First blood','i_mkeen','Melee +1','+8% on an unhurt foe','From the dark','A monster that has not noticed you loses its first turn.']],
 s:[['Shadowstep','i_cloak','Vanish is ready every second turn, and the next blow against you misses.','You have 15% less health.'],['Cutthroat','i_riposte','Vanish as your first blow of a fight hits three times as hard.','After that blow your Guard does nothing for one turn.']]}];
const N={},E=[];const link=(a,b)=>{E.push([a,b]);N[a].l.push(b);N[b].l.push(a);};const add=(id,o)=>{N[id]=Object.assign({id,l:[]},o);};
const P=(a,r)=>[1000+Math.cos(a)*r,1000+Math.sin(a)*r],D=Math.PI/180;
SIDES.forEach((s,i)=>{const A=(-90+60*i)*D,k=s.k;
 {const [x,y]=P(A,200);add(k+'0',{x,y,t:'start',side:i,icon:s.c[0][1],n:s.cls,d:'The '+s.cls+' starts here.'});}
 [[A-14.5*D,395],[A+14.5*D,395],[A-15.5*D,625],[A+15.5*D,625]].forEach(([a,r],j)=>{const c=s.c[j],[cx,cy]=P(a,r),q=k+(j+1);add(q+'n',{x:cx,y:cy,t:'notable',side:i,wheel:j,icon:c[1],n:c[4],d:c[5],c:c[0]});
  [180,270,0,90].forEach((g,m)=>{const b=a+g*D;add(q+m,{x:cx+Math.cos(b)*66,y:cy+Math.sin(b)*66,t:'small',side:i,wheel:j,icon:c[1],n:c[0],d:c[m%2?3:2],cond:m%2});}); /* 0 inward, 1 counterclockwise, 2 outward, 3 clockwise */
  link(q+0,q+1);link(q+1,q+2);link(q+2,q+3);link(q+3,q+0);link(q+2,q+'n');});
 link(k+'0',k+'10');link(k+'0',k+'20');link(k+'13',k+'21');link(k+'12',k+'30');link(k+'22',k+'40');link(k+'33',k+'41');
 s.s.forEach((z,j)=>{const [x,y]=P(A+(j?8.5:-8.5)*D,828);add(k+'k'+j,{x,y,t:'key',side:i,icon:z[1],n:z[0],d:z[2],p:z[3]});link(k+(j?'42':'32'),k+'k'+j);});});
SIDES.forEach((s,i)=>{const nx=SIDES[(i+1)%6].k,A=(-90+60*i)*D;const [x1,y1]=P(A+20*D,222),[x2,y2]=P(A+40*D,222);add('x'+i,{x:x1,y:y1,t:'small',side:i,cross:1,icon:'i_xp',n:'Crossroads',d:'+3 health'});add('y'+i,{x:x2,y:y2,t:'small',side:(i+1)%6,cross:1,icon:'i_xp',n:'Crossroads',d:'+3 health'});link(s.k+'0','x'+i);link('x'+i,'y'+i);link('y'+i,nx+'0');});
SIDES.forEach((s,i)=>link(s.k+'23',SIDES[(i+1)%6].k+'11'));
/* the two great talents of a side exclude each other: one or the other (the director, 27 Dec) */
const rival=k=>N[k].t==='key'?k.slice(0,-1)+(k.slice(-1)==='0'?'1':'0'):null;
/* a side's own talents: starts and crossroads do not count */
const count=(H,side)=>{let n=0;H.forEach(k=>{const q=N[k];if(q.side===side&&!q.cross&&(q.t==='small'||q.t==='notable'))n++;});return n;};
const can=(H,k)=>{const n=N[k],r=rival(k);return !H.has(k)&&(n.l.some(b=>H.has(b))||!!r&&N[r].l.some(b=>H.has(b)))&&(n.t!=='key'||(!H.has(r)&&count(H,n.side)>=NEED));};
/* the shortest way to a talent, in the order you learn it; for a great talent the talents its side still asks for as well, its own wheels first. null: closed */
function route(H,goal){if(H.has(goal))return [];const n=N[goal],r=rival(goal);if(r&&H.has(r))return null;const prev={},q=[...H],seen=new Set(H);
 while(q.length){const a=q.shift();if(a===goal)break;for(const b of N[a].l.concat(r&&N[r].l.includes(a)?goal:[]))if(!seen.has(b)&&(N[b].t!=='key'||b===goal)){seen.add(b);prev[b]=a;q.push(b);}}
 const p=[];for(let x=goal;x&&!H.has(x);x=prev[x])p.unshift(x);if(n.t!=='key')return p;p.pop();const T=new Set([...H,...p]),pref=goal.slice(-1)==='0'?[2,0,3,1]:[3,1,2,0];
 while(count(T,n.side)<NEED){const c=Object.keys(N).filter(k=>N[k].side===n.side&&!N[k].cross&&(N[k].t==='small'||N[k].t==='notable')&&can(T,k));if(!c.length)return null;c.sort((a,b)=>pref.indexOf(N[a].wheel)-pref.indexOf(N[b].wheel)||(N[b].t==='notable')-(N[a].t==='notable'));T.add(c[0]);p.push(c[0]);}
 return p.concat([goal]);}
function build(start,goals,pts){const H=new Set([start]);for(const g of goals){const p=route(H,g);if(p&&H.size-1+p.length<=pts)p.forEach(x=>H.add(x));}return H;}
/* the moves a hero knows: the class's own from the start, another side's with the first strong talent there */
const moves=(H,start)=>SIDES.filter((s,i)=>s.own&&start===s.k+'0'||[...H].some(k=>N[k].side===i&&(N[k].t==='notable'||N[k].t==='key')));
if(typeof module!=='undefined')module.exports={SIDES,N,E,NEED,build,rival,route,count,can,moves};
