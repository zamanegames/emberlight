/* ---------- v0.98 (the director, 28 Dec 2026, answers 139 to 142): THE TWELVE SPELLS, the great choice at 10 points ----------
   Each has its own button, ends the turn like a strike and then waits cd turns. A spell of a side uses the weapon you hold for that side's
   way (blow() in talents-rules.js). Numbers: SPELL. Pictures and effects come with art batch 26; until then it borrows effects that are there.
   c.rain, c.met: something still to fall. c.trap: a trap on a tile. c.circ: the magic circle. c.half, c.bb: turns left of War cry and Burning blade. */
const SPELL={
 whirl:{t:'mights0',cd:3,m:.9,r:1},warcry:{t:'mights1',cd:4,r:3,n:2},
 firewave:{t:'wraths0',cd:3,m:1.1,r:2,fire:1},burnblade:{t:'wraths1',cd:4,n:3,fire:1},
 meteor:{t:'arcanas0',cd:4,m:2.6,r:6,fire:1},chain:{t:'arcanas1',cd:3,m:1.4,r:6},
 boltarrow:{t:'vigils0',cd:3,m:1.5,r:6},circle:{t:'vigils1',cd:5,n:3},
 arrowrain:{t:'crafts0',cd:3,m:.9,r:6},beartrap:{t:'crafts1',cd:3,m:.5,n:2},
 knives:{t:'guiles0',cd:3,m:1,r:2},smoke:{t:'guiles1',cd:4,n:2}};
for(const a in SPELL){const X=SPELL[a],n=TN[X.t];X.name=n.n;X.icon=n.icon='b26:spell/'+({whirl:'whirlwind',boltarrow:'stormarrow'}[a]||a)+':'+n.icon;X.side=TALENT[X.t].path;}
const spOf=t=>Object.keys(SPELL).find(a=>SPELL[a].t===t)||'';
/* the weapon a spell wants in your hand (v0.99). The mixed sides each have one spell that goes with either of their two */
const SPST={whirl:['melee'],warcry:['melee'],burnblade:['melee'],firewave:['melee','magic'],knives:['melee'],smoke:['melee','ranged'],arrowrain:['ranged'],beartrap:['ranged'],boltarrow:['ranged'],circle:['ranged','magic'],meteor:['magic'],chain:['magic']};
const spFits=a=>SPST[a].includes(S.style),spWith=a=>'a '+SPST[a].join(' or ')+' weapon';
const spMine=()=>Object.keys(SPELL).filter(a=>hasT(SPELL[a].t)&&spFits(a));
const spSt=a=>S.style;
const spTy=a=>({firewave:'fire',meteor:'fire',chain:'air',boltarrow:'air'})[a]||wtype(WPN[S.wield[spSt(a)]],fbody());
const spDmg=a=>{const c=S.c,X=SPELL[a];return Math.max(1,Math.round(blow(spSt(a),spTy(a),X.m*(a==='chain'&&c.soaked>0?1.5:1),{pierce:a==='boltarrow',pos:true})));};
function spWhy(a){const c=S.c,X=SPELL[a],d=dist();if(silkHolds(a))return 'Bound by silk';if(c.cd[a]>0)return 'Ready in '+c.cd[a];if(!S.wield[spSt(a)])return 'No weapon for it';
  if(X.r&&d>X.r)return a==='whirl'?'Nobody beside you':'Out of reach';if(['meteor','chain','boltarrow','arrowrain'].includes(a)&&d>1&&!sight(S.L,c.hx,c.hz,c.fx,c.fz))return 'No clear line';return '';}
const spSay=a=>{const n=spDmg.bind(null,a);return {whirl:()=>'About '+n()*2+' in two hits',warcry:()=>'It reels. Half damage for you, 2 turns',firewave:()=>'About '+n()+', back 1 tile, it burns',burnblade:()=>'3 turns: strikes +30%, and they burn',meteor:()=>'About '+n()+', if it stays near',chain:()=>'About '+n()+', cannot miss',
  boltarrow:()=>'About '+n()+', through a guard',circle:()=>'3 turns: +30%, spells do half to you',arrowrain:()=>'About '+n()+', and again next turn',beartrap:()=>'Catches it for 2 turns, it bleeds',knives:()=>'About '+n()+', and poison',smoke:()=>'2 blows miss you. Next strike: Opening'}[a]();};
const spBtns=()=>spMine().map(a=>{const w=spWhy(a);return btn(a,'',SPELL[a].name,w||spSay(a),'k sp',!!w,SPELL[a].icon);}).join('');
const spIn=()=>{const q=S.c&&S.c.circ;return !!q&&Math.max(Math.abs(S.c.hx-q.c),Math.abs(S.c.hz-q.r))<=1;};
/* the other monsters near a tile (on the map only; an arena holds nobody else) */
function spNear(x,z,r,d,sp){let n=0;const c=S.c;if(c.arena)return 0;S.mobs.forEach((m,i)=>{if(i===c.mob||!m.alive||m.L!==S.L||Math.max(Math.abs(m.c-x),Math.abs(m.r-z))>r)return;if(c.behind&&c.behind.i===i)c.behind.hp=Math.max(1,c.behind.hp-d);else m.hurt=(m.hurt||0)+d;if(sp)spFx(sp,m.c,m.r);n++;});return n;}
/* a drawn effect of batch 26 on a tile (px.js): [spell, col, row, to col, to row] */
const spFx=(...v)=>fx('spell','hero',v);
const spMore=n=>{if(n)S.c.log.push('It catches '+n+' more.');};
function spPush(){const c=S.c,dx=c.fx-c.hx,dz=c.fz-c.hz,t=Math.abs(dx)>=Math.abs(dz)?[[Math.sign(dx),0],[0,Math.sign(dz)]]:[[0,Math.sign(dz)],[Math.sign(dx),0]];for(const [i,j] of t){const x=c.fx+i,z=c.fz+j;if((i||j)&&inArena(x,z)&&!(x===c.hx&&z===c.hz)){c.fx=x;c.fz=z;fx('fmove','foe',[x,z]);return true;}}return false;}
function spSnap(){const c=S.c,q=c.trap;if(!q||c.hp<=0||Math.max(Math.abs(c.fx-q.c),Math.abs(c.fz-q.r))>1)return false;c.trap=null;spFx('beartrap',q.c,q.r);fxT+=320;c.rooted=Math.max(c.rooted||0,SPELL.beartrap.n);c.pinF=0;c.bld={n:3,d:q.d};c.hunt=0;fx('hit','foe',q.d);c.hp=Math.max(1,c.hp-q.d);fx('stagger','foe');fxT+=240;c.log.push('<span class="gold">The trap snaps shut</span> on its leg for '+q.d+'. It is caught, and it bleeds.');return true;}
function spCast(a){const c=S.c,X=SPELL[a],st=spSt(a),ty=spTy(a);if(!hasT(X.t)||!spFits(a)||spWhy(a))return false;const d=X.m?spDmg(a):0,op={sure:true,opened:true,ranged:true};c.cd[a]=X.cd+1;if(X.fire)burnSilk();let hit=!!X.m;
  if(a==='whirl'){fx('windup','hero','melee');fxT+=140;spFx('whirl',c.hx,c.hz);fxT+=200;for(let i=0;i<2&&c.hp>0;i++){strikeFoe(d,i?'And again: #.':'You spin, and the steel goes round for #.',{touch:true,opened:true,sure:i>0});fxT+=200;}spMore(spNear(c.hx,c.hz,1,d*2));}
  else if(a==='warcry'){fx('windup','hero',st);spFx('warcry',c.hx,c.hz);fxT+=320;c.slow=Math.max(c.slow||0,2);c.brace=0;c.riposte=false;c.half=X.n;fx('mark','foe','reels');c.log.push('<span class="gold">You roar at it.</span> It reels and its guard is gone. For two turns you take half.');hit=false;}
  else if(a==='firewave'){fx('windup','hero',st);spFx('firewave',c.hx,c.hz);fxT+=360;strikeFoe(d,'Fire rolls out from you and over it for #.',{...op,magic:true});if(c.hp>0&&!c.veilMiss){if(spPush()){fxT+=200;c.log.push('It is thrown back.');}setBurn(2);burnHedge();}spMore(spNear(c.hx,c.hz,X.r,d));}
  else if(a==='burnblade'){c.bb=X.n+1;spFx('burnblade',c.hx,c.hz);fxT+=420;c.log.push('<span class="gold">Your blade takes the fire.</span> For three turns every strike burns.');hit=false;}
  else if(a==='meteor'){c.met={c:c.fx,r:c.fz,d};fx('windup','hero',st);spFx('mark',c.fx,c.fz);fxT+=260;c.log.push('<span class="gold">Something bright comes loose up there.</span> It falls where the foe stands now, after its next move.');}
  else if(a==='chain'){fx('windup','hero',st);fxT+=140;spFx('chain',c.fx,c.fz);fxT+=200;strikeFoe(d,(c.soaked>0?'The water carries it: ':'')+'Lightning jumps for #.',{...op,magic:true});c.soaked=0;spMore(spNear(c.fx,c.fz,3,Math.round(d*.7),'chain'));}
  else if(a==='boltarrow'){const dx=Math.sign(c.fx-c.hx),dz=Math.sign(c.fz-c.hz);c.brace=0;fx('windup','hero',st);fxT+=160;spFx('boltarrow',c.hx,c.hz,c.fx,c.fz);fxT+=240;strikeFoe(d,'An arrow of lightning goes straight through it for #.',op);let n=0;for(let i=1;i<=4;i++)n+=spNear(c.fx+dx*i,c.fz+dz*i,0,d);spMore(n);}
  else if(a==='circle'){c.circ={c:c.hx,r:c.hz,n:X.n+1};spFx('circle',c.hx,c.hz);fxT+=420;c.log.push('<span class="gold">A circle of signs lights up around you.</span> Stay in it: you hit harder, and spells do half.');hit=false;}
  else if(a==='arrowrain'){fx('windup','hero',st);fxT+=160;spFx('arrowrain',c.fx,c.fz);fxT+=440;c.rain={c:c.fx,r:c.fz,d};strikeFoe(d,'Arrows come down on it for #.',op);spMore(spNear(c.fx,c.fz,1,d));}
  else if(a==='beartrap'){const dx=c.fx-c.hx,dz=c.fz-c.hz,t=(Math.abs(dx)>=Math.abs(dz)?[[Math.sign(dx),0],[0,Math.sign(dz)]]:[[0,Math.sign(dz)],[Math.sign(dx),0]]).map(([i,j])=>[c.hx+i,c.hz+j]).find(([x,z])=>(x!==c.hx||z!==c.hz)&&(inArena(x,z)||x===c.fx&&z===c.fz))||[c.hx,c.hz];c.trap={c:t[0],r:t[1],d};sfx('held');fxT+=160;c.log.push('You set the trap and pull the jaws open.');spSnap();hit=false;}
  else if(a==='knives'){fx('windup','hero',st);spFx('knives',c.hx,c.hz);fxT+=320;strikeFoe(d,'Knives fly out on all sides: #.',{...op,sure:false});if(!c.veilMiss&&c.hp>0){c.poi=Math.min(5,(c.poi||0)+2);c.poiT=3;fx('mark','foe','poison');c.log.push('The blades were poisoned.');}spMore(spNear(c.hx,c.hz,X.r,d));}
  else if(a==='smoke'){c.slip=X.n;c.ambush=true;spFx('smoke',c.hx,c.hz);fxT+=420;c.log.push('<span class="gold">The bomb bursts and you are not there.</span> The next two blows miss you.');hit=false;}
  if(hit){c.struck=true;c.charge=false;c.poise=false;c.mis=0;c.lastSt=st;c.lastTy=ty;if(st==='magic')c.shl=0;}
  c.skl=1;if(hasT('wrath2n'))c.over=1;return true;}
/* the foe's turn begins. True: it fell */
function spFoe(){const c=S.c,on=q=>Math.max(Math.abs(c.fx-q.c),Math.abs(c.fz-q.r))<=1,take=(d,t,e)=>{c.hp=Math.max(0,c.hp-d);c.log.push(t+d+'.');if(e)fx(e,'foe');fx('hit','foe',d);fxT+=240;};
  if(c.bld){take(c.bld.d,'It bleeds for ');if(--c.bld.n<=0)c.bld=null;if(c.hp<=0)return true;}
  if(c.rain){const q=c.rain;c.rain=null;spFx('arrowrain',q.c,q.r);fxT+=440;if(on(q))take(q.d,'More arrows come down on it: ');else c.log.push('More arrows come down where it stood.');spMore(spNear(q.c,q.r,1,q.d));if(c.hp<=0)return true;}
  return false;}
/* the foe has moved: the meteor falls on the place it was meant for */
function spFall(){const c=S.c,q=c.met;if(!q)return false;c.met=null;fxT+=200;spFx('meteor',q.c,q.r);fxT+=320;fx('meteor','hero',[q.c,q.r]);fxT+=60;if(Math.max(Math.abs(c.fx-q.c),Math.abs(c.fz-q.r))<=1){c.hp=Math.max(0,c.hp-q.d);c.log.push('<span class="gold">The meteor falls on it for '+q.d+'.</span>');fx('hit','foe',q.d);setBurn(3);fxT+=320;}else c.log.push('The meteor falls where it stood, and hits the ground.');spMore(spNear(q.c,q.r,1,q.d));
  if(!c.arena)S.mobs.forEach((m,i)=>{if(i!==c.mob&&m.alive&&m.L===S.L&&Math.max(Math.abs(m.c-q.c),Math.abs(m.r-q.r))<=1)m.hurt=(m.hurt||0)+q.d;});return c.hp<=0;}
/* what reaches you: War cry halves it, the circle halves spells */
function spTaken(d,it){const c=S.c;if(c.half>0)d=Math.ceil(d/2);if(it.style==='magic'&&spIn())d=Math.ceil(d/2);return d;}
function spEnd(){const c=S.c;if(c.half>0)c.half--;if(c.bb>0)c.bb--;if(c.circ&&--c.circ.n<=0)c.circ=null;}
const spChips=()=>{const c=S.c;return [c.half>0&&['Half damage '+c.half,'g'],c.bb>0&&['Blade burns '+c.bb,'g'],c.circ&&[spIn()?'In the circle '+c.circ.n:'Out of the circle',spIn()?'g':'n'],c.met&&['Meteor falls next','g'],c.rain&&['Arrows fall again','g'],c.trap&&['Trap set','g'],c.bld&&['Bleeding','g'],c.poi>0&&['Poison '+c.poi,'g'],c.slip>0&&['You slip away'+(c.slip>1?' ×'+c.slip:''),'g']];};
/* the tiles a spell still holds, for the picture: [col, row, colour] */
function spTiles(){const c=S.c,o=[],sq=(q,h)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(inArena(q.c+i,q.r+j))o.push([q.c+i,q.r+j,h]);};if(!c)return o;if(c.met)sq(c.met,'#ff9a3a');if(c.rain)sq(c.rain,'#9ad86a');if(c.circ)sq(c.circ,'#7ac0ff');if(c.trap)o.push([c.trap.c,c.trap.r,'#e8d8b0']);return o;}
