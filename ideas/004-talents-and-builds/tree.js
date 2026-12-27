/* Topic 004: the design of the great talent tree (proposal). One source for the picture and the page. */
const SIDES=[
{k:'might',n:'Might',cls:'Warrior',col:'#e0604a',say:'stands and breaks things',move:'Earthbreaker: a blow into the ground that hits everything around the foe',c:[
 ['Bulwark','i_shield','+5 health','Stand and answer','Your Guard answers every blow that lands, not only the ones up close.'],
 ['Heavy hand','i_maul','Melee +1','Follow through','After your special, your next melee strike is an Opening.'],
 ['Blood up','i_flame','+4% melee under half health','No step back','Under half health you hit 30% harder and cannot be staggered.']],
 s:[['Unbroken','i_seal','Once a fight a killing blow leaves you at 1 health, and your next strike hits twice as hard.','Potions heal you half.'],['Juggernaut','i_mail','Nothing moves, stuns or slows you, and you take 20% less.','You move 1 tile less.']]},
{k:'wrath',n:'Wrath',cls:'Battlemage',col:'#f0823c',say:'sets the blade on fire',move:'Flame cut: a burning cut that flies on in a line',c:[
 ['Burning blade','i_mkeen','Melee and magic +1','Ember edge','Your blade also counts as fire: the better of the two finds the weak spot.'],
 ['Fed by fire','i_mbank','Skills +3%','Overflow','Every skill makes your next melee strike 30% harder.'],
 ['Ash skin','i_lcoat','Spells on you -4%','Do not touch','Whoever hits you up close catches fire.']],
 s:[['Living forge','i_forge','Each skill heats your blade, up to three times: +25% each.','Guarding cools it down.'],['Blood magic','i_potion','Your skills need no waiting.','Each one costs 8% of your health.']]},
{k:'arcana',n:'Arcana',cls:'Mage',col:'#b070e8',say:'bends fire, water and storm',move:'Standing storm: it stays over a place for two turns',c:[
 ['Fire','i_wand','Burning +1 a turn','Kindling','Your next spell on a burning foe is an Opening.'],
 ['Deep water','i_wave','Skills +4%','Soaked through','A soaked foe moves 1 tile less and takes 15% more from every element.'],
 ['Open mind','i_moon','Magic +1','Quick thought','Your skills come back a turn sooner.']],
 s:[['Wildfire','i_flame','What you set on fire burns until the fight is over.','Your spells hit 20% less on a foe that is not burning.'],['Glass mind','i_tali','Your magic hits 40% harder.','You have 25% less health.']]},
{k:'vigil',n:'Vigil',cls:'Sentinel',col:'#4fa8ee',say:'waits, marks and strikes from afar',move:'Three seals: three arrows, each with another element',c:[
 ['Elements','i_rwand','Ranged and magic +1','Spell arrow','Your arrows carry the element of your magic weapon.'],
 ['Sigils','i_scroll','+4% on marked foes','First seal','Your first arrow marks the foe: magic on it lands 30% harder.'],
 ['The watch','i_tower','+4 health','Stand watch','If you did not move, your next shot is an Opening.']],
 s:[['Overwatch','i_eye','A foe that comes closer is shot at once, on its own turn.','You cannot move and shoot in the same turn.'],['Storm of seals','i_bolt','Every third shot strikes with every element at once.','Plain arrows hit 15% less.']]},
{k:'craft',n:'Craft',cls:'Ranger',col:'#74c456',say:'keeps away and never misses',move:'Hail of arrows: rains on a small area',c:[
 ['Long shot','i_longbow','Ranged +1','Clear line','From 4 tiles away your arrows go through bracing.'],
 ['Trapper','i_snare','+4% on held foes','No way out','What you pin or snare stays held a turn longer.'],
 ['Fleet foot','i_boots','+4 health','Hit and gone','After a shot you may step back 1 tile.']],
 s:[['Deadeye','i_echo','Shots from 4 or more tiles away hit 50% harder.','Within 2 tiles they hit 30% less.'],['The quarry','i_bow','Mark one foe in a fight: all you do to it is 25% stronger.','15% less on everything else.']]},
{k:'guile',n:'Guile',cls:'Rogue',col:'#e6b43a',say:'is never where you strike',move:'Vanish: step behind the foe and stab',c:[
 ['Backstab','i_sword','+4% on held foes','Between the ribs','Strikes on a staggered, snared or pinned foe hit 50% harder.'],
 ['Venom','i_thorn','Poison +1 a turn','Slow death','Your blows poison. It adds up, five times over.'],
 ['Smoke','i_veil','Monsters notice you later','First miss','The first blow against you in every fight misses.']],
 s:[['Shadowstep','i_cloak','Every fourth turn a blow misses you, and you stand behind the foe.','You have 15% less health.'],['Cutthroat','i_riposte','Your first strike in a fight hits three times as hard.','Guarding does nothing for you.']]}];
const N={},E=[];const link=(a,b)=>{E.push([a,b]);N[a].l.push(b);N[b].l.push(a);};const add=(id,o)=>{N[id]=Object.assign({id,l:[]},o);};
const P=(a,r)=>[1000+Math.cos(a)*r,1000+Math.sin(a)*r],D=Math.PI/180;
SIDES.forEach((s,i)=>{const A=(-90+60*i)*D,k=s.k;
 {const [x,y]=P(A,205);add(k+'0',{x,y,t:'start',side:i,icon:s.c[0][1],n:s.cls,d:'The '+s.cls+' starts here.'});}
 const cl=[[A-15*D,430],[A+15*D,430],[A,655]];
 cl.forEach(([a,r],j)=>{const c=s.c[j],[cx,cy]=P(a,r),q=k+(j+1);add(q+'n',{x:cx,y:cy,t:'notable',side:i,icon:c[1],n:c[3],d:c[4],c:c[0]});
  const base=Math.atan2(1000-cy,1000-cx);[0,90,180,270].forEach((g,m)=>{const b=base+g*D;add(q+m,{x:cx+Math.cos(b)*68,y:cy+Math.sin(b)*68,t:'small',side:i,icon:c[1],n:c[0],d:c[2]});});
  link(q+0,q+1);link(q+1,q+2);link(q+2,q+3);link(q+3,q+0);link(q+2,q+'n');});
 link(k+'0',k+'10');link(k+'0',k+'20');link(k+'11',k+'30');link(k+'23',k+'30');
 s.s.forEach((z,j)=>{const [x,y]=P(A+(j?13:-13)*D,825);add(k+'k'+j,{x,y,t:'key',side:i,icon:z[1],n:z[0],d:z[2],p:z[3]});link(k+(j?'31':'33'),k+'k'+j);});});
SIDES.forEach((s,i)=>{const nx=SIDES[(i+1)%6].k,A=(-90+60*i)*D;const [x1,y1]=P(A+20*D,235),[x2,y2]=P(A+40*D,235);add('x'+i,{x:x1,y:y1,t:'small',side:i,cross:1,icon:'i_xp',n:'Crossroads',d:'+3 health'});add('y'+i,{x:x2,y:y2,t:'small',side:(i+1)%6,cross:1,icon:'i_xp',n:'Crossroads',d:'+3 health'});link(s.k+'0','x'+i);link('x'+i,'y'+i);link('y'+i,nx+'0');});
SIDES.forEach((s,i)=>{const nx=SIDES[(i+1)%6].k;link(s.k+'21',nx+'13');});
/* the two great talents of a side exclude each other: one or the other (the director, 27 Dec) */
const rival=k=>N[k].t==='key'?k.slice(0,-1)+(k.slice(-1)==='0'?'1':'0'):null;
function build(start,goals,pts){const H=new Set([start]);for(const g of goals){const prev={},q=[...H],seen=new Set(H);let f=H.has(g);while(q.length&&!f){const a=q.shift();for(const b of N[a].l)if(!seen.has(b)){seen.add(b);prev[b]=a;if(b===g){f=true;break;}q.push(b);}}const path=[];for(let x=g;x&&!H.has(x);x=prev[x])path.push(x);if(H.size-1+path.length<=pts)path.forEach(x=>H.add(x));}return H;}
if(typeof module!=='undefined')module.exports={SIDES,N,E,build,rival};
