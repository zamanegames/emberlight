const fs=require('fs');
const el=()=>({innerHTML:'',style:{},scrollTop:0,textContent:'',className:'',classList:{add(){},remove(){},toggle(){}},firstElementChild:{textContent:''},appendChild(){},getContext(){return {}}});
const els={};
global.document={getElementById:id=>els[id]||(els[id]=el()),addEventListener(){},createElement(){throw new Error('no dom')}};
global.window={NOFX:true,matchMedia:()=>({matches:false})};global.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
let src=fs.readFileSync(require('path').join(__dirname,'game.js'),'utf8');if(process.env.NOKEEP==='1')src=src.replace('const ksFor=src=>S.cls?','const ksFor=src=>false?'); // v0.76: NOKEEP=1 is the control without keepsakes
const G=new Function(src+';return {potHeal,silkHolds,walkN,STRIDE,VILLAGE,doorAt,cMove,omenZone,fireAt,foeReach,foeSpd,heavyOk,heavyEst,HEAVY,burstOk,burstEst,burstHits,BURST,pinOk,pinEst,PIN,SETS,colourIn,guardWay,paneBy,prismHits,prismReads,TALENT,CLASS,canLearn,tpath,knowsMove,moveNow,MOVEA,isMove,moveWhy,moveEst,act,get S(){return S},set S(v){S=v},fresh,intent,POW,EN,NODES,CHESTS,FRAGS,has,startFight,pot,tapTile,passable,MAPS,W,HH,kAt,kC,kR,tileAt,SITE,sealsDone,fragsFound,cReach,canHit,foeReach,foeSpd,needsRange,dist,foeCanHit,dreamCount,villageThreat,BEACONS,lightBeacon,mobAt,tri,bodyMult,wtype,WPN,BREW,canBrew,flaskDmg,STYLE,strikeEst,tideDmg,stormDmg,quakeDmg,bellDmg,riposteDmg,weapon,fbody,mult,worldTurn,reachable,QUESTS,regionName,night,ITEM,SMITH,worn,ownItem,CHAMPS,featAt,WSMITH,setOn,STIRLOG,BUILD,bld,canBuild,hearth,STIRR,shrineCost,MARK,canRaise,marksUp,canRecruit,posted,togglePost,pillarBy,reedsIn,myQuest,CHAIN,ropeBy,ropeAt,tollFar,postCap,MARKGOLD,wmarkOf,WMARK,AMARK,marksOn,PEOPLE,canLend,hedgeBy,bellZone,SECRETS};')();
process.argv.filter(a=>/^\w+=[\d.]+$/.test(a)).forEach(a=>{const [k,v]=a.split('=');G.STIRR[k]=+v;}); // v0.21: try Stir numbers from the command line, e.g. seal=6 night=4
const PREF={armour:['runemail','mail','cairnplate','glass','brigandine','boghide','barkhide','leathers','silkvest','jerkin','robe'],talisman:['gravelamp','lantern','lullaby','focus','wardstone','emberheart'],back:['warcloak','dustcloak','weavershawl','stormmantle','quiver','ashmantle','bogwrap','travcloak','huntcloak'],
 ring:['r_root','r_bramble','r_stone','r_grey','r_tide','r_bone','r_flint','r_coal','r_feather','r_iron','r_grit','r_moth','r_salt','r_thorn']};
/* The great tree (topic 004). Two ways to grow, turn about: 'pure' = the class's own side to a great talent, then a neighbour's; 'bridge' = first a
   neighbour's move and its great talent, then its own side. Which of the two great talents changes every six games. The bot learns one talent
   at a time along the way the game itself shows (tpath). Overwatch is left out: the bot cannot stand still. `node sim.js 12 ranger sentinel`
   walks the other bridge. `greats=guilek1` tries one great talent. */
const TSIDEOF={warrior:'might',ranger:'craft',mage:'arcana'},NEXT={warrior:['guile','wrath'],ranger:['guile','vigil'],mage:['wrath','vigil']};
function goals(cls){const own=TSIDEOF[cls],b=build(cls),q=Math.floor((runI-1)/6)%2,nb=NEXT[cls][b==='sentinel'?1:0],k=p=>p==='vigil'?'vigilk1':p+'k'+q,ask=(process.argv.find(a=>/^greats=/.test(a))||'').slice(7);
  if(ask)return [ask.slice(0,-2)+'1n',ask,k(own)];return b==='pure'?[own+'1n',k(own),nb+'1n',k(nb)]:[nb+'1n',k(nb),own+'1n',k(own)];}
const build=cls=>opts0.build||['pure','bridge'].find(b=>process.argv.includes(b))||(Math.floor((runI-1)/3)%2?'pure':'bridge');
const MOVEN={};let runN=0,runI=0,opts0={},HEAVYN=0,PINN=0,BURSTN=0,PINHELD=0; // v0.40: Heavy blows the bot's Warriors swung
/* v0.26: Benna's forge. Once it stands, the bot marks every weapon it carries and (at the Great forge) its armour, keeping enough
   Salvage back for the next building. Keen on its own style's weapon, Weighted on the others; the armour mark fits the class. */
function forgeWork(){
  const S=G.S;if(opts0.nobuild&&!G.bld('forge'))return false;if(!G.bld('forge'))return false;
  const cost=G.MARKGOLD();if(S.gold<cost+12)return false; // v0.29 (answer 54): marks cost gold; keep a potion's price back
  const mine=G.CLASS[S.cls].style,wield=Object.values(S.wield).filter(Boolean); // only the three it actually carries into a fight, keen on its own style
  const want=k=>G.WPN[k].style===mine?'keen':'weighted';
  if(!S.amark){G.act('bforge');G.act('mark','armour:riveted');G.act('smith');G.act('village');return true;} // the armour first: +3 defense answers every blow, whatever the class
  const k=wield.find(k=>!G.wmarkOf(k)||(G.WPN[k].style===mine&&G.wmarkOf(k)!=='keen'));
  if(k){G.act('bforge');G.act('mark',k+':'+want(k));G.act('smith');G.act('village');return true;}
  return false;}
function spend(){const S=G.S;while(S.tp>0){let k=null;for(const g of goals(S.cls)){const p=G.tpath(g);if(p&&p.length){k=p[0];break;}}k=k||Object.keys(G.TALENT).find(G.canLearn);if(!k||!G.canLearn(k))break;G.act('learn',k);}
  const want=G.TALENT[goals(S.cls)[1]].path;if(G.knowsMove(want))S.mv=want;}
/* v0.93: `node sim.js 12 mage newgear`: each class wears the new gear that fits it, else the old order */
const WANT55={warrior:['tempermail','oxplate','duelcoat','mail','runemail','brigandine','jerkin','r_butcher','r_gravel','r_split','r_thimble','r_rope','thorncrown','buckle','whetcharm','redscarf','drovercoat','silksash','shroud'],ranger:['tempermail','scoutcoat','rootvest','leathers','r_falcon','r_hook','r_weaver','r_split','r_quick','echobell','fletchcharm','reedcloak','featherm','quiver','travcloak'],mage:['kilnrobe','glassrobe','eelcoat','robe','r_three','r_split','r_wax','r_healer','stormglass','bellows','candlecharm','reedwhistle','shroud','mothmantle','ashmantle']};
function dress55(){const S=G.S,by={armour:[],talisman:[],back:[],ring:[]};WANT55[S.cls].concat(Object.values(PREF).flat()).forEach(k=>{if(G.ownItem(k)&&!by[G.ITEM[k].slot].includes(k))by[G.ITEM[k].slot].push(k);});
  for(const s of ['armour','talisman','back']){const k=by[s][0];if(k&&!G.worn(k))G.act('wear',k);}const w=by.ring.slice(0,2);for(const s of ['ring1','ring2']){const k=S.gear[s];if(k&&!w.includes(k))G.act('wear',k);}for(const k of w)if(!G.worn(k))G.act('wear',k);}
function dress(){ // wear the best gear we own
  if(process.argv.includes('newgear'))return dress55();
  const S=G.S;
  const hunt=!process.argv.includes('nohunt')&&S.cls==='ranger'&&G.SETS.hunt.pieces.every(G.ownItem); // v0.33: a Ranger who owns the whole Huntsman's set wears it
  for(const s of ['armour','talisman','back']){const k=(hunt&&G.SETS.hunt.pieces.find(x=>G.ITEM[x].slot===s))||PREF[s].find(G.ownItem);if(k&&!G.worn(k))G.act('wear',k);}
  const want=(hunt?['r_grey']:[]).concat(PREF.ring.filter(k=>G.ownItem(k)&&!(hunt&&k==='r_grey'))).slice(0,2);
  for(const s of ['ring1','ring2']){const k=S.gear[s];if(k&&!want.includes(k))G.act('wear',k);}
  for(const k of want)if(!G.worn(k))G.act('wear',k);
}
function shop(){ // buy smith gear with spare gold; true if something was bought
  const S=G.S;
  {const w={warrior:'hammer',ranger:'sling',mage:'rainwand'}[S.cls];if(opts0.weapons!==false&&w&&!S.weapons.includes(w)&&S.gold>=G.WPN[w].price+12&&S.lvl>=2){G.act('buyw',w);return true;}} // v0.18: one smith weapon of its own style
  for(const k of {warrior:['jerkin','brigandine','travcloak','r_flint','runemail','r_iron'],ranger:['leathers','quiver','travcloak','r_feather','warcloak','r_iron'],mage:['focus','robe','ashmantle','r_coal','r_iron']}[S.cls]||['jerkin','travcloak','wardstone','r_flint','r_coal']){const I=G.ITEM[k];if(!G.ownItem(k)&&S.gold>=I.price+12){G.act('forge',k);dress();return true;}}return false;
}
const {S}=G;
function bestStyle(){
  const S=G.S,c=S.c,it=G.intent();let best=S.style,bv=-1;
  for(const s of ['melee','ranged','magic'].filter(s=>S.wield[s])){
    if(c.pinned>0&&s!==S.style)continue;
    if(s==='melee'&&(c.riposte||(c.briar>0&&S.hp<20)))continue;
    if(G.prismHits(s)&&!G.paneBy())continue; // v0.33: in her cathedral Nhal's prism catches any style
    const old=S.style;S.style=s;let v=G.strikeEst();
    for(const p of S.equip){const P=G.POW[p];if(P.style!==s||c.cd[p]>0||G.silkHolds(p))continue;
      v=Math.max(v,p==='quake'?G.quakeDmg():p==='storm'?G.stormDmg():p==='undertow'?G.tideDmg()*1.3:p==='toll'?G.bellDmg()/2:0);}
    v*= G.tri(s,it.style)>1?1.15:1; // being strong in stance also cuts what you take
    S.style=old;if(v>bv){bv=v;best=s;}
  }
  return best;
}
function arm(){ // v0.18: hold the weapon of each style that hits this body hardest (a free swap)
  const S=G.S,b=G.fbody();for(const st of ['melee','ranged','magic'].filter(s=>S.wield[s])){const own=S.weapons.filter(k=>G.WPN[k].style===st);let best=S.wield[st],bv=-1;
    for(const k of own){const w=G.WPN[k],v=(S.atk+w.pow+(w.breaker&&S.c.brace?4:0))*G.bodyMult(G.wtype(w,b),b);if(v>bv+.01){bv=v;best=k;}}if(best!==S.wield[st])G.act('wield',best);}
}
function tactical(){
  if(opts0.weapons!==false)arm();
  const S=G.S,c=S.c,it=G.intent(),R=G.cReach();
  const tiles=[[G.kAt(c.hx,c.hz)]].concat(Object.keys(R.d).map(k=>[+k]));
  let best=null,bv=-1e9;
  const styles=c.pinned>0?[S.style]:['melee','ranged','magic'].filter(s=>S.wield[s]); /* v0.27: one weapon at the start */
  const fool=(x,z)=>c.key==='rust'&&c.riposte&&!c.colourwise&&(c.feat||[]).some(f=>f.k==='colours'&&f.c===x&&f.r===z); // v0.32: under his colours a blade goes in, once
  for(const s of styles){
    if(s==='melee'&&(c.briar>0&&S.hp<20))continue;
    if(G.prismHits(s)&&!G.prismReads())continue;
    const oldS=S.style;S.style=s;
    for(const [k] of tiles){const x=G.kC(k),z=G.kR(k),ox=c.hx,oz=c.hz;if(s==='melee'&&c.riposte&&!fool(x,z))continue;if(G.prismHits(s)&&!G.paneBy(x,z))continue; /* v0.33: a caught style only from beside a pane */c.hx=x;c.hz=z;
      let v=-1;if(!G.canHit('strike'))v=G.strikeEst();
      for(const p of S.equip){const P=G.POW[p];if(!P||P.style!==s||c.cd[p]>0||G.silkHolds(p)||G.canHit(p))continue;
        v=Math.max(v,p==='quake'?G.quakeDmg():p==='storm'?G.stormDmg():p==='undertow'?G.tideDmg()*1.3:p==='toll'?G.bellDmg()/2:0);}
      const dF=Math.abs(x-c.fx)+Math.abs(z-c.fz),exposed=G.needsRange(it.t)&&dF<=G.foeReach(it.style)+(it.t==='toll'&&G.tollFar()?1:0)+G.foeSpd();
      const opp=G.dist()===1&&(x!==ox||z!==oz)&&it.style==='melee'&&!c.opp&&!c.stun;
      if(v>0){v-=exposed?it.dmg*.3:0;if(opp)v-=c.atk*.6;v*=G.tri(s,it.style)>1?1.15:1;v=Math.max(.1,v);} /* v0.27: a weak blow still beats hiding behind a wall for ever */
      else v=-dF; // cannot hit from here: at least get closer
      {const fk=G.featAt(x,z);if(fk==='coals')v-=8;else if(fk==='shard')v+=4;if(fk==='pool'&&c.key==='hob')v+=3;if(c.key==='twin'&&it.raw==='echo'&&(c.feat||[]).some(f=>f.k==='pillar'&&!(c.omen&&c.omen.c===f.c&&c.omen.r===f.r)&&Math.max(Math.abs(f.c-x),Math.abs(f.r-z))<=1))v+=v>0?it.dmg*.5:3; /* v0.25: stand by an echo pillar when the Twin echoes */if(c.key==='brakka'&&it.raw==='heavy'&&G.hedgeBy(x,z)&&v>0)v+=it.dmg*.35; if(c.key==='aldous'&&it.t==='toll'&&G.ropeAt(x,z))v+=v>0?it.dmg*.6:it.dmg*.4; /* v0.28: stand by a bell rope when he tolls */ /* v0.27: let Brakka's heavy blow hit his own hedge */if(c.key==='silk'&&it.t==='web'&&(c.feat||[]).some(f=>f.k==='shaft'&&f.c===x&&f.r===z))v+=v>0?it.dmg*.5:3; /* v0.30: stand in daylight when Mother Silk throws her web */if(c.key==='gorm'&&it.t==='quake'&&c.arena&&!c.rootwise&&(c.feat||[]).some(f=>f.k==='flag'&&f.c===x&&f.r===z))v+=v>0?it.dmg*.5:3; /* v0.31: stand on old stone when Gorm quakes, until he learns */if(c.key==='corve'&&(c.feat||[]).some(f=>f.k==='reeds'&&f.c===x&&f.r===z))v+=v>0?Math.max(v*.5,it.dmg*.5):4; /* v0.26: a reed bed hides you once, either way */ /* v0.26: stand in a reed bed when Corve shoots */if(c.veil&&(c.feat||[]).some(f=>f.k==='lamp'&&Math.max(Math.abs(f.c-x),Math.abs(f.r-z))<=1)&&v>0)v+=6;} // v0.16: stand in Hob's pool, strike Vessa from lamplight // v0.15: keep off the coals, pick up shards
      if(c.bellAt&&G.bellZone(x,z)||c.omen&&G.omenZone(x,z))v-=100;else if(G.fireAt(x,z))v-=14; /* v0.34: get clear of Aldous's cut rope */
      if(v>bv){bv=v;best=[s,x,z];}
      c.hx=ox;c.hz=oz;}
    S.style=oldS;}
  if(best){if(best[0]!==S.style)G.act('style',best[0]);if(best[1]!==c.hx||best[2]!==c.hz)G.act('cmove',best[1]+','+best[2]);}
}
function policy(){
  tactical();
  if(!G.S.c||G.S.screen!=='combat')return 'noop';
  const S=G.S,c=S.c,it=G.intent(),rdy=p=>S.equip.includes(p)&&!(c.cd[p]>0)&&!G.silkHolds(p)&&(!G.POW[p].style||G.POW[p].style===S.style)&&!G.canHit(p)&&!(S.tal.includes('wrathk1')&&S.hp<S.maxHp*.5);
  const big=(it.dmg>=Math.max(10,S.maxHp*.22)||it.t==='undertow')&&!c.stun&&!(c.key==='twin'&&it.raw==='echo'&&G.pillarBy())&&!(c.key==='corve'&&it.t==='pin'&&G.reedsIn())&&!(c.key==='aldous'&&it.t==='toll'&&G.ropeBy()); // v0.25: a pillar takes the echo; v0.26: the reeds take Corve's shot
  const B=k=>G.S.brews[k]>0&&(!G.BREW[k].range||!G.canHit(k));
  if(S.potions>0&&(c.pburn>1&&S.hp<S.maxHp-10||c.webbed>1))return 'potion'; // v0.21: the tonic is a potion now
  // v0.91: a blow the guard holds, when guarding saves more than a potion gives back
  if(big&&(it.t!=='storm'||S.tal.includes('arcana3n'))&&!c.pveil&&!c.pripo&&!rdy('veil')&&!rdy('riposte')&&it.dmg*.6>G.potHeal()&&S.hp>it.dmg*.4+1&&S.hp<=it.dmg+20&&!/moves to reach you|cannot reach you/.test(c.log[c.log.length-1]||''))return 'guard';
  if(S.hp<=Math.max(it.dmg+4,S.maxHp*.3)&&S.potions>0&&S.hp<S.maxHp)return 'potion';
  if(B('grit')&&big&&it.t!=='quake'&&!c.pveil&&!c.blind&&!c.pripo)return ['brew','grit'];
  if(B('net')&&!G.EN[c.key].mob&&it.style==='melee'&&S.style!=='melee'&&G.dist()>=2&&c.rooted<=0)return ['brew','net'];
  if(B('flask')&&(G.bodyMult('fire',G.fbody())>1&&!G.EN[c.key].mob&&(G.canHit('strike')||G.flaskDmg()>G.strikeEst())||c.hp<=G.flaskDmg()&&G.canHit('strike')))return ['brew','flask'];
  if(G.EN[c.key].boss&&G.fragsFound()===6&&!c.named&&c.hp<c.maxHp*.7)return 'name';
  if((big||it.t==='sleep'||it.t==='web'||it.t==='pin')&&!c.pveil&&!c.pripo){
    if(rdy('riposte'))return 'riposte';
    if(rdy('veil')&&it.t!=='quake')return 'veil';
    if((it.t!=='storm'||S.tal.includes('arcana3n'))&&big&&!/moves to reach you|cannot reach you/.test(c.log[c.log.length-1]||''))return 'guard'; // v0.13: a slow Hulking foe may never arrive: do not guard forever
  }
  if(rdy('snare')&&c.snared<=0&&(c.veil||c.brace))return 'snare';
  if(rdy('quake')&&(c.brace||c.hp>15))return 'quake';
  if(rdy('storm')&&(c.soaked>0||c.hp>12))return 'storm';
  if(rdy('toll')&&!c.bell&&c.hp>20)return 'toll';
  if(rdy('undertow')&&S.hp<S.maxHp-8)return 'undertow';
  if(rdy('kindle')&&c.burn<=0&&c.hp>15&&!c.prism)return 'kindle';
  if(rdy('echo')&&c.last&&['quake','storm','undertow'].includes(c.last))return 'echo';
  if(c.veil&&rdy('storm'))return 'storm';
  if(S.style==='melee'&&c.riposte&&!(c.key==='rust'&&!c.colourwise&&G.colourIn()))return 'guard';
  if(G.prismHits(S.style)&&!G.paneBy())return 'guard'; // v0.33: any caught style in Nhal's cathedral
  // the three moves of the mixed sides: whenever ready and worth more than a strike
  {const mv=G.MOVEA[G.moveNow()];if(G.isMove(mv)&&!G.moveWhy(mv)&&!c.veil&&(G.canHit('strike')||G.moveEst(mv)>G.strikeEst())){MOVEN[mv]=(MOVEN[mv]||0)+1;return mv;}}
  // v0.50: the Ranger's pinning shot: while it still has to walk to you and its blow is coming, pin its feet
  // v0.85: ×2, springs back 3 tiles, next blow double: worth using on anything as soon as it is ready
  if(G.pinOk()&&!G.canHit('strike')&&!c.veil&&!(S.style==='melee'&&c.riposte)&&!G.prismHits(S.style)&&c.hp>G.strikeEst()){PINN++;return 'pin';}
  // v0.56: the Mage's Spellburst: as soon as it is ready, unless plain casting ends the fight anyway with nobody else near
  if(process.env.NOBURST!=='1'&&G.burstOk()&&!G.canHit('strike')&&!(S.style==='melee'&&c.riposte)&&!G.prismHits(S.style)&&(G.burstHits().length||c.hp>G.strikeEst())){BURSTN++;return 'burst';}
  // v0.40: the Warrior's Heavy: when its next move is small (or it is stunned, held or cannot reach), or it finishes the fight
  if(G.heavyOk()&&!G.canHit('strike')&&!c.veil&&!(S.style==='melee'&&c.riposte)&&!G.prismHits(S.style)&&(c.hp<=G.heavyEst()||!big&&(c.stun||c.rooted>0||it.dmg<S.maxHp*.15||!G.foeCanHit(it.style,c.fx,c.fz)))){HEAVYN++;return 'heavy';}
  return G.canHit('strike')?'guard':'strike';
}
// route across both layers, through stairs, using the game's own passable()
function route(tL,tc,tr){
  const S=G.S,key=(L,c,r)=>L+','+c+','+r,start=key(S.L,S.px,S.pz),prev={},q=[[S.L,S.px,S.pz]];prev[start]=null;let seen=0;
  while(q.length){const [L,c,r]=q.shift();if(++seen>12000){if(process.argv.includes('talents'))console.log('ROUTE GAVE UP from',start,'to',tL,tc,tr,'now at',L,c,r);return null;}
    if(L===tL&&c===tc&&r===tr){let k=key(L,c,r),out=[];while(k){out.unshift(k);k=prev[k];}return out.map(x=>{const a=x.split(',');return [a[0],+a[1],+a[2]];});}
    const t=G.tileAt(L,c,r);
    if((t==='v'||t==='^')&&!(L===S.L&&c===S.px&&r===S.pz)){const D=G.doorAt(L,c,r),n=D?[D.to,...D.at]:[t==='v'?'d':'s',c,r],k=key(...n);if(!(k in prev)){prev[k]=key(L,c,r);q.push(n);}}
    for(const [a,b] of [[0,-1],[1,0],[0,1],[-1,0]]){const n=[L,c+a,r+b],k=key(...n);if(k in prev||!G.passable(L,c+a,r+b)||L==='s'&&Object.values(G.PEOPLE).some(p=>p.at[0]===c+a&&p.at[1]===r+b))continue;
      const id=G.SITE[L][G.kAt(c+a,r+b)];if(id!==undefined&&id>0&&!S.cleared[id]&&!(L===tL&&c+a===tc&&r+b===tr))continue;prev[k]=key(L,c,r);q.push(n);}}
  return null;
}
const LOADOUT={vessa:['veil'],hob:['veil','undertow','kindle'],cinder:['undertow','veil','storm'],brakka:['kindle','undertow','storm','veil'],aldous:['storm','veil','undertow','toll'],skarn:['veil','undertow','kindle'],
 rust:['storm','undertow','veil','toll'],corve:['riposte','toll','veil','undertow'],twin:['undertow','quake','toll','riposte'],silk:['kindle','riposte','toll','veil'],gorm:['kindle','riposte','veil','storm'],nhal:['quake','riposte','toll','snare'],
 oruun:['riposte','veil','quake','storm','undertow','snare','toll']};
function kitFor(key){const S=G.S;S.equip=(LOADOUT[key]||[]).filter(p=>G.has(p)).slice(0,4);for(const p of S.powers)if(S.equip.length<4&&!S.equip.includes(p)&&p!=='dream')S.equip.push(p);}
const ORDER=[1,2,6,3,10,4,5,11,8,9,12,7,13];
function run(opts){
  opts=opts||{};opts0=opts;runI++;const cls=opts.cls||['warrior','ranger','mage'][runN++%3];G.act('new');if(opts.diff)G.act('diff',opts.diff);G.act('pick',cls);G.act('ok');
  const log={built:0,used:0,brewed:0,deaths:0,fights:0,mobFights:0,charges:0,stuck:0,turns:0,events:[]};
  ['moths','bog','thorn','ghoul','silk','quarry','champ'].forEach(q=>{G.S.quests[q].st=1;});
  let n=0,lastPos='',same=0;
  let maxD=0,maxS=0,pkSeal=0,lastSeal=0,trace=[];
  while(G.S.screen!=='ending'&&n++<20000){
    const S=G.S;if(S.tp>0&&S.screen!=='combat')spend();maxD=Math.max(maxD,G.dreamCount());if(S.stir>maxS){maxS=S.stir;pkSeal=G.sealsDone();}{const sd=G.sealsDone();if(sd!==lastSeal){lastSeal=sd;trace.push(sd+':'+S.stir);}}
    if(S.screen==='notice'){if(S.notice.title==='You fall'){log.deaths++;if(log.deaths>15){S.end='fallen';S.screen='ending';break;}if(process.argv.includes('deaths'))console.log('DEATH',S.cls,log.foe,log.fst); /* v0.36 (answer 68): `node sim.js 12 ranger deaths` lists every fall and how that fight began */log.killers=log.killers||{};log.killers[log.foe]=(log.killers[log.foe]||0)+1;if(log.foe&&!G.EN[log.foe].mob&&log.killers[log.foe]>=2){log.defer=log.defer||{};log.defer[log.foe]=G.S.lvl+(log.killers[log.foe]>=3?3:1);}/* v0.16: beaten twice, go and grow first, as a player would. v0.26: beaten three times, grow three levels, and do not walk back in on the second pass either */if(log.foe&&G.EN[log.foe].champ){log.champFail=log.champFail||{};log.champFail[log.foe]=(log.champFail[log.foe]||0)+1;}if(log.deaths>25)break;}G.act('ok');continue;}
    if(S.screen==='event'){G.act('choose',opts.stir?1:0);continue;}
    if(S.screen==='scene'){kitFor(G.NODES[S.scene].enemy);if(opts.gear!==false)dress();log.fights++;G.act('fight');continue;}
    if(S.screen==='person'){if(S.person==='hild'&&S.flags.bounty&&S.flags.bounty.done){G.act('pbounty');log.bounty=(log.bounty||0)+1;}else if(G.canLend(S.person))G.act('plend');else if(!(S.folk||{})[S.person])G.act('pchoose',S.turn%2);else G.act('map');continue;} // v0.27: the people of Emberfall
    if(S.screen==='seals'||S.screen==='gifts'||S.screen==='quests'){G.act('back');continue;}
    if(S.screen==='combat'){log.foe=S.c.key;if(S.c.key==='aldous'){const n=(S.c.feat||[]).filter(f=>f.k==='rope0').length;if(n>(S.c._r||0)){log.rung=(log.rung||0)+n-(S.c._r||0);S.c._r=n;}} /* v0.84: a bell rope that answered his toll */if(!S.c._d){S.c._d=1;log.fst=[Math.round(100*S.hp/S.maxHp)+'%','lvl '+S.lvl,S.style,S.c.foeCharge?'it charged':'',(S.weapons||[]).join('+')].filter(Boolean).join(' ');} /* v0.36: how each fight began, for the deaths list */if(S.c.mob>=0&&S.c.i===0&&!S.c._c){S.c._c=1;log.mobFights++;if(S.c.foeCharge)log.charges++;}S.c._n=(S.c._n||0)+1;if(S.c._n>150&&!G.EN[S.c.key].boss){log.walkaway=(log.walkaway||0)+1;G.act('retreat');continue;}/* v0.27: neither can reach the other: walk away, as a player would */const pa=policy();if(Array.isArray(pa))log.used++;G.act(...[].concat(pa));continue;}
    if(S.screen==='village'){
      if(S.hp<S.maxHp*.95)G.act('rest');else if(forgeWork()){} // v0.26: the flat whetstone, coat and boots are gone; the bot takes its marks at Benna's forge instead
      else if(S.gold>=12&&S.potions<4)G.act('buy');else if(S.gold>=G.shrineCost()&&(S.stir>=55||(!opts.stir&&S.stir>45&&S.gold>=G.shrineCost()+40)))G.act('shrine');else if(!opts.nobuild&&G.canRecruit()){G.act('recruit');log.recruits=(log.recruits||0)+1;} /* v0.31: fill a fallen guard's post */else if(!opts.nobuild&&Object.keys(G.BUILD).some(G.canBuild)){const k=['tower','wall','granary','forge','hall'].filter(G.canBuild).sort((a,b)=>G.bld(a)-G.bld(b))[0];G.act('build',k);log.built++;} // v0.21: the bot builds, lowest level first
      else if(!opts.nobuild&&G.bld('hall')&&(S.posts||[]).filter(i=>S.lit[i]).length<G.postCap()&&G.BEACONS.some((b,i)=>S.lit[i]&&!(S.posts||[]).includes(i))){const i=G.BEACONS.map((b,i)=>[b,i]).filter(([b,i])=>S.lit[i]&&!(S.posts||[]).includes(i)).sort((a,b)=>a[0][1]-b[0][1])[0][1];G.act('post',i);} // v0.25: post lamplighters at the lit Emberlights nearest the lake
      else if(!opts.nobuild&&Object.keys(G.MARK).some(G.canRaise)){G.act('raise',Object.keys(G.MARK).find(G.canRaise));log.built++;} // v0.24: then raises landmarks from seal relics
      else if(opts.gear!==false&&shop()){}else if(opts.brew!==false&&['net','flask','potion','grit','candle'].some(b=>G.canBrew(b)&&(b!=='potion'||S.potions<5))){G.act('still');for(const b of ['net','flask','potion','grit','candle'])while(G.canBrew(b)&&(b!=='potion'||G.S.potions<5)){G.act('brewmake',b);log.brewed++;}G.act('village');}else{if(opts.gear!==false)dress();G.act('map');}continue;}
    if(S.screen==='map'){
      if(S.brews.candle>0&&S.stir>=35){log.used++;G.act('gifts');G.act('candle');if(G.S.screen==='notice')G.act('ok');G.act('back');continue;}
      // pick the next goal: heal if low, else the next seal we can reach, else a shard
      let goal=null;
      // defend Emberfall: hunt Nightmares near the village when the ward is under pressure
      const nm=S.mobs.map((m,i)=>[m,i]).filter(([m])=>m.alive&&m.k==='nightmare'&&m.L==='s'&&Math.abs(m.c-G.VILLAGE[0])+Math.abs(m.r-G.VILLAGE[1])<=6 /* v0.84: the village moved in v0.81 */);
      if(opts.defend!==false&&!(G.bld('tower')&&!S.flags.unfed)&&nm.length&&S.hp>S.maxHp*.4){const [m]=nm[0];if(S.L!=='s'){const st=[[2,7],[2,12],[30,11],[29,29],[12,26]].map(p=>['d',p[0],p[1]]).find(p=>route(...p));if(st)goal=st;}else{if(!G.tapTile(m.c,m.r))G.act('wait');continue;}}
      // v0.75: the miller's moths fly for the mill at dusk: meet them before they reach Emberfall, like a player who took the job
      if(!goal&&opts.mill!==false&&S.L==='s'&&S.hp>S.maxHp*.4){const rd=S.mobs.filter(m=>m.alive&&m.raid&&m.L==='s').map(m=>[m,route('s',m.c,m.r)]).filter(([m,r])=>r&&r.length<=18).sort((a,b)=>a[1].length-b[1].length)[0];if(rd){goal=['s',rd[0].c,rd[0].r];log.raidGoal=(log.raidGoal||0)+1;}}
      // v0.76: a grizzled monster that glints carries this class's keepsake: a curious player walks over for it when healthy
      if(!goal&&opts.keep!==false&&S.hp>=S.maxHp*.8&&S.lvl>=3){const kq=S.mobs.filter(m=>m.alive&&m.ks).map(m=>[m,route(m.L,m.c,m.r)]).filter(([m,r])=>r&&r.length<=24)[0];if(kq){goal=[kq[0].L,kq[0].c,kq[0].r];log.ksGoal=(log.ksGoal||0)+1;}}
      // v0.84 (agreed list job 1, answer 90): motes rise within 4 tiles of a secret you have seen: a curious player walks over to it when healthy and nothing hunts it. NOSECRET=1 switches it off.
      if(!goal&&process.env.NOSECRET!=='1'&&opts.secrets!==false&&S.hp>=S.maxHp*.5){const F=S.flags.finds||{},T=log.secT=(log.secT||{});
        for(const id in G.SECRETS){const X=G.SECRETS[id],[c,r]=X.at;if(F[id]||X.L!==S.L||Math.max(Math.abs(S.px-c),Math.abs(S.pz-r))>4||S.seen[X.L][G.kAt(c,r)]!=='1'||(T[id]||0)>=12)continue;
          if(S.mobs.some(m=>m.alive&&m.L===S.L&&m.k!=='nightmare'&&Math.abs(m.c-S.px)+Math.abs(m.r-S.pz)<=2))break;
          let rt=null;for(const [a,b] of [[0,0],[0,1],[1,0],[0,-1],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]]){if(!G.passable(X.L,c+a,r+b))continue;const q=route(X.L,c+a,r+b);if(q&&q.length>1&&q.length<=10&&(!rt||q.length<rt.length))rt=q;}
          if(rt){T[id]=(T[id]||0)+1;if(T[id]===1)log.secGoal=(log.secGoal||0)+1;goal=rt[rt.length-1];break;}}}
      // v0.27: someone in Emberfall will lend a weapon: go and ask
      if(!goal&&S.L==='s'){const id=['pell','bram','hild'].find(G.canLend);if(id&&(log.ask=(log.ask||0)+1)<60){const p=G.PEOPLE[id].at;if(!G.tapTile(p[0],p[1]))G.act('wait');continue;}}
      // v0.30: a bounty that is down: Hild pays it, when the bot is in Emberfall anyway (within 8 tiles)
      if(!goal&&S.L==='s'&&S.flags.bounty&&S.flags.bounty.done&&Math.abs(S.px-G.VILLAGE[0])+Math.abs(S.pz-G.VILLAGE[1])<=8&&(log.bpay=(log.bpay||0)+1)<80){const p=G.PEOPLE.hild.at;if(!G.tapTile(p[0],p[1]))G.act('wait');continue;}
      // v0.28: your class quest's steps 2 (walk to a place) and 3 (a small boss), when healthy
      if(!goal&&opts.chain!==false){const qk=G.myQuest(),ch=qk&&G.CHAIN[qk],q=qk&&S.quests[qk];if(ch&&q.st===2&&route('s',...ch.find.at))goal=['s',...ch.find.at];
        else if(ch&&q.st===3&&S.hp>=S.maxHp*.8&&(log.qb=(log.qb||0)+1)<400){const m=S.mobs.find(m=>m.k===ch.boss.k&&m.alive);if(m&&route(m.L,m.c,m.r))goal=[m.L,m.c,m.r];}}
      // v0.29: bring Tam home (find him in the Thornwood when healthy, then walk him back to Emberfall)
      if(!goal&&opts.home!==false){const q=S.quests.bog,F=G.QUESTS.bog.find;if(F&&q&&q.st===1&&S.L==='s'&&S.lvl>=3&&S.hp>=S.maxHp*.7&&(log.ring=(log.ring||0)+1)<300){const i=F.spots.findIndex((p,i)=>!(q.s||[]).includes(i)&&route('s',...p));if(i>=0)goal=['s',...F.spots[i]];}} // v0.30: search the reeds for Greta's ring
      if(!goal&&opts.home!==false){const q=S.quests.thorn,h=G.QUESTS.thorn.home;if(h&&q&&q.st===1&&S.L==='s'&&S.lvl>=4&&S.hp>=S.maxHp*.7&&(log.tam=(log.tam||0)+1)<300&&route('s',...h.at))goal=['s',...h.at];else if(h&&q&&q.st===2)goal=['s',G.NODES[0].c,G.NODES[0].r];}
      // v0.64: like a new player, the bot wins its first monster fight near home (Hild then lends a Ranger her sling) before it walks off to light Emberlights (the Ranger's most common fall was a level-1 Stone-kin met on the way to the Emberlight by the quarry). FIRST=0 switches it off.
      if(!goal&&opts.defend!==false&&(process.env.FIRST==="0"||S.kills>0)){for(let i=0;i<G.BEACONS.length;i++){if(S.lit[i])continue;const b=G.BEACONS[i];const rt=route('s',b[0],b[1]);if(rt&&rt.length<=14){goal=['s',b[0],b[1]];break;}}}
      if(!goal&&S.hp<S.maxHp*.5)goal=['s',G.NODES[0].c,G.NODES[0].r];
      if(!goal&&!opts.nobuild&&(Object.keys(G.BUILD).some(G.canBuild)||Object.keys(G.MARK).some(G.canRaise)||G.canRecruit()))goal=['s',G.NODES[0].c,G.NODES[0].r]; // v0.21: go home and build when the stores allow
      // hunt a crowned champion when strong enough and healthy
      if(!goal&&opts.champs!==false&&S.hp>=S.maxHp*.9)for(const k of G.CHAMPS){const m=S.mobs.find(m=>m.k===k);if(!m||!m.alive||S.lvl<G.EN[k].lvl+(opts.champs==='early'?-2:1)+3*((log.champFail||{})[k]||0))continue;if(route(m.L,m.c,m.r)){goal=[m.L,m.c,m.r];log.champGoal=(log.champGoal||0)+1;break;}}
      for(const pass of [0,1]){if(goal)break;for(const id of ORDER){if(id!==13&&S.cleared[id])continue;const dk=G.NODES[id].enemy,hard=((log.killers||{})[dk]||0)>=3;if((!pass||hard)&&log.defer&&S.lvl<(log.defer[dk]||0))continue;if(id===13&&G.sealsDone()<12)continue;const nd=G.NODES[id];if(route(nd.L,nd.c,nd.r)){goal=[nd.L,nd.c,nd.r];break;}}}
      if(!goal&&S.quests.quarry.st===2&&!S.flags.quarry&&route('s',30,12))goal=['s',30,12];
      if(!goal&&opts.frags)for(let i=0;i<6;i++){if(S.frags[i])continue;const f=G.FRAGS[i];if(route(...f)){goal=f;break;}}
      if(!goal){for(let i=0;i<6;i++){if(S.frags[i])continue;const f=G.FRAGS[i];if(route(...f)){goal=f;break;}}}
      if(!goal){ // v0.26: nothing to go to (usually a boss we have been beaten by three times): go and kill monsters until we are bigger
        const q=S.mobs.map((m,i)=>[m,i]).filter(([m])=>m.alive&&m.k!=='nightmare'&&!G.EN[m.k].champ&&route(m.L,m.c,m.r)).sort((a,b)=>(route(a[0].L,a[0].c,a[0].r)||[]).length-(route(b[0].L,b[0].c,b[0].r)||[]).length)[0];
        if(q)goal=[q[0].L,q[0].c,q[0].r];}
      if(!goal){log.stuck++;G.act('wait');if(log.stuck>50)break;continue;}
      if(opts.frags&&G.fragsFound()<6&&G.sealsDone()>=12){for(let i=0;i<6;i++){if(S.frags[i])continue;const f=G.FRAGS[i];if(route(...f)){goal=f;break;}}}
      const rt=route(...goal);
      if(!rt){G.act('wait');continue;}
      // walk toward the furthest point along the route on this layer, within move range; stairs are targets too
      var tgt=null;for(let i=1;i<rt.length;i++){const [L,c,r]=rt[i];if(L!==S.L)break;tgt=[c,r];if(i>=G.walkN()*G.STRIDE)break;const t=G.tileAt(L,c,r);if(t==='v'||t==='^')break;}
      if(!tgt){ // goal reached or layer change at our feet: step off and back on (v0.21: standing on Emberfall, tap it to go in)
        // v0.64: the rare freeze on the stairs (d 30,11): a goal on the other layer each time it arrives took the same stair back and forth without a turn passing. After 3 trips in one turn, wait a turn.
        const t=G.tileAt(S.L,S.px,S.pz);if(t==='v'||t==='^'){if(log.flipT===S.turn){if(++log.flips>3){log.stairWait=(log.stairWait||0)+1;G.act('wait');continue;}}else{log.flipT=S.turn;log.flips=1;}}
        if(!G.tapTile(S.px,S.pz))G.act('wait');continue;}
      // v0.23 (review 1: the rare bot run stuck on the map): the bot's own route and the game's walking path can disagree, and it bounced
      // between two tiles forever (Sunken Chapel, going for Cinder). If the last 12 places are just two, walk the route one tile at a time.
      {const H=log.hist=(log.hist||[]);H.push(S.L+S.px+','+S.pz);if(H.length>12)H.shift();if(H.length===12&&new Set(H).size<=2&&rt[1]&&rt[1][0]===S.L){tgt=[rt[1][1],rt[1][2]];log.osc=(log.osc||0)+1;}}
      // a monster in the way: charge it
      const mi=G.mobAt(S.L,tgt[0],tgt[1]);
      const before=S.turn;
      if(opts.slow&&Math.random()<opts.slow){G.act('wait');continue;}
      if(!G.tapTile(tgt[0],tgt[1])){
        const blk=rt.slice(1).find(([L,c,r])=>L===S.L&&G.mobAt(L,c,r)>=0); // v0.21: a monster blocks the way: charge that one (the rare stuck run)
        if(blk&&G.tapTile(blk[1],blk[2])){}else{
        const m=S.mobs.map((m,i)=>[m,i]).filter(([m])=>m.alive&&m.L===S.L).sort((a,b)=>(Math.abs(a[0].c-S.px)+Math.abs(a[0].r-S.pz))-(Math.abs(b[0].c-S.px)+Math.abs(b[0].r-S.pz)))[0];
        if(m&&!G.tapTile(m[0].c,m[0].r))G.act('wait');else if(!m)G.act('wait');
      }}
      if(false)log.events.push('t'+S.turn+' at '+S.L+S.px+','+S.pz+' goal '+goal+' tgt '+tgt+' hp '+S.hp+' nm '+S.mobs.filter(m=>m.alive&&m.k==='nightmare').map(m=>m.c+','+m.r).join('/')); // v0.23: what the rare endless run is doing
      const pos=S.L+S.px+','+S.pz;if(pos===lastPos){same++;if(same>60){log.events.push('stuck at '+pos+' goal '+goal);break;}}else{same=0;lastPos=pos;}
    }
  }
  if(process.argv.includes('talents'))console.log(G.S.cls,build(G.S.cls),'talents',G.S.tal.length-1,'left',G.S.tp,'great',G.S.tal.filter(k=>G.TALENT[k].price).join(' '),'lvl',G.S.lvl);
  if(process.argv.includes('trace'))console.log('TRACE',G.S.cls,'peak',maxS,'at seal',pkSeal,'end',G.S.stir,trace.join(' ')); // v0.74: the Stir at each broken seal (`node sim.js 6 trace`)
  const S=G.S;
  const where=S.L+' '+S.px+','+S.pz+' screen '+S.screen+' seals '+G.sealsDone()+' stuckN '+log.stuck+' steps '+n+' hp '+S.hp+'/'+S.maxHp+' lvl '+S.lvl+' cleared '+Object.keys(S.cleared).join('.');
  return {warden:(S.flags&&S.flags.warden)||0,eggs:(S.flags&&S.flags.eggs)||0,hatched:(S.flags&&S.flags.hatched)||0,nestsBroken:(S.flags&&S.flags.nestsBroken)||0,nests:(S.flags&&S.flags.nests)||0,combs:(S.flags&&S.flags.combs)||0,stairWait:log.stairWait||0,keeps:(S.flags&&S.flags.keeps)||0,ksGoal:log.ksGoal||0,raids:(S.flags&&S.flags.raids)||0,raidKills:(S.flags&&S.flags.raidKills)||0,millLost:(S.quests.moths||{}).lost||0,mill:(S.quests.moths||{}).st,widow:(S.quests.ghoul||{}).st,om:['om_reeds','om_coal','om_pillar','scorched','dried','weaves','woven'].map(k=>k+' '+((S.flags&&S.flags[k])||0)).join(', '),bells:(S.flags&&S.flags.bells)||0,bellhit:(S.flags&&S.flags.bellhit)||0,flee:(S.flags&&S.flags.flee)||0,burstHit:(S.flags&&S.flags.burstHit)||0,calls:(S.flags&&S.flags.calls)||0,helpin:(S.flags&&S.flags.helpin)||0,helpnear:(S.flags&&S.flags.helpnear)||0,shields:(S.flags&&S.flags.shields)||0,shieldBack:(S.flags&&S.flags.shieldBack)||0,turned:(S.flags&&S.flags.turned)||0,fled:(S.flags&&S.flags.fled)||0,finds:Object.keys((S.flags&&S.flags.finds)||{}).length,secGoal:log.secGoal||0,rung:log.rung||0,ring:(S.quests.bog||{}).st,bpaid:(S.flags&&S.flags.bpaid)||0,snuf:(S.flags&&S.flags.snuffed)||0,posts:(S.posts||[]).length,hallB:G.bld('hall'),wk:(S.flags&&S.flags.watchKills)||0,wcall:(S.flags&&S.flags.watchCalls)||0,gd:(S.guards||[]).filter(g=>!g.up).length,lost:(S.flags&&S.flags.guardsLost)||0,where,cls,build:build(cls),maxD,maxS,dream:G.dreamCount(),lit:Object.keys(S.lit).length,nm:S.mobs.filter(m=>m.k==='nightmare').length,end:S.end||('stuck:'+S.screen),deaths:log.deaths,turns:S.turn,day:Math.floor((7+S.turn)/24)+1,lvl:S.lvl,seals:G.sealsDone(),frags:G.fragsFound(),stir:S.stir,mobFights:log.mobFights,charges:log.charges,kills:S.kills,quests:Object.values(S.quests).filter(q=>q.st===9).length,chain:(()=>{const k=G.myQuest();return k&&G.CHAIN[k]?S.quests[k].st:0;})(),tam:S.quests.thorn.st,ev:log.events.concat(log.deaths>4?['fell to '+JSON.stringify(log.killers)]:[]).join(';'),kl:log.killers||{},items:S.items.length,brewed:log.brewed,built:Object.keys(G.BUILD).reduce((a,k)=>a+G.bld(k),0),prov:S.prov,used:log.used,champs:S.mobs.filter(m=>G.EN[m.k].champ&&!m.alive).length,homes:S.homes||0,marks:G.marksUp(),hp:S.maxHp,atk:S.atk,def:S.def,move:S.move};
}
module.exports={G,run,policy};
if(require.main===module){
  const N=+process.argv[2]||10,opts={frags:process.argv.includes('frags'),stir:process.argv.includes('stir'),slow:process.argv.includes('slow')?.5:process.argv.includes('vslow')?.67:0,defend:!process.argv.includes('nodefend'),gear:!process.argv.includes('nogear'),weapons:!process.argv.includes('noweapons'),cls:['warrior','ranger','mage'].find(c=>process.argv.includes(c)),diff:['gentle','standard','nightmare'].find(c=>process.argv.includes(c)),brew:!process.argv.includes('nobrew'),champs:process.argv.includes('nochamps')?false:process.argv.includes('early')?'early':true,build:['bridge','pure','sentinel'].find(c=>process.argv.includes(c)),nobuild:process.argv.includes('nobuild'),home:!process.argv.includes('nohome')};
  const t={},rs=[];for(let i=0;i<N;i++){const r=run(opts);rs.push(r);t[r.end]=(t[r.end]||0)+1;}
  const avg=k=>(rs.reduce((a,r)=>a+r[k],0)/N).toFixed(1);
  console.log(JSON.stringify(t),'maxDream',avg('maxD'),'maxStir',avg('maxS'),'watchKills',avg('wk'),'hornCalls',avg('wcall'),'guardsLost',avg('lost'),'topStir',Math.max(...rs.map(r=>r.maxS)),'dream',avg('dream'),'lit',avg('lit'),'nightmares',avg('nm'),'deaths',avg('deaths'),'turns',avg('turns'),'days',avg('day'),'lvl',avg('lvl'),'seals',avg('seals'),'frags',avg('frags'),'stir',avg('stir'),'mobFights',avg('mobFights'),'charged',avg('charges'),'quests',avg('quests'),'chainDone',rs.filter(r=>r.chain===9).length+'/'+rs.length,'gear',avg('items'),'brewed',avg('brewed'),'built',avg('built'),'prov',avg('prov'),'used',avg('used'),'champs',avg('champs'),'homes',avg('homes'),'marks',avg('marks'),'snuffed',avg('snuf'),'posts',avg('posts'),'hall',avg('hallB'),'hp',avg('hp'),'atk',avg('atk'),'move',avg('move'));
  for(const c of ['warrior','ranger','mage']){const q=rs.filter(r=>r.cls===c);if(q.length)console.log(' ',c.padEnd(8),'runs',q.length,'wins',q.filter(r=>r.end==='win').length,'deaths',(q.reduce((a,r)=>a+r.deaths,0)/q.length).toFixed(1),...['bridge','pure'].map(b=>{const z=q.filter(r=>r.build===b);return z.length?b+' '+(z.reduce((a,r)=>a+r.deaths,0)/z.length).toFixed(1)+' ('+z.length+')':'';}));}
  console.log('Tam home',rs.filter(r=>r.tam===9).length,'of',N); // v0.29
  console.log('bounties paid by Hild',avg('bpaid')); // v0.30
  console.log('nests sent',avg('nests'),'eggs laid',avg('eggs'),'hatched',avg('hatched'),'nests broken',avg('nestsBroken'),'honey combs',avg('combs')); // v0.38
  console.log('warden ring rules',avg('warden')); // v0.39
  console.log('runners (a hurt monster ran)',avg('flee'),'got away',avg('fled'),'secrets found',avg('finds'),'Aldous cut ropes',avg('bells'),'bells landed on you',avg('bellhit'),'| motes followed',avg('secGoal'),'ropes that answered his toll',avg('rung')); // v0.34
  console.log('callers (a hurt monster called its brood)',avg('calls'),'help got to you',avg('helpin'),'(of these already beside you when the caller fell',avg('helpnear')+')','turned back',avg('turned')); // v0.35
  console.log('shield-mates (one stepped in front of a hurt one)',avg('shields'),'the hurt one fought after',avg('shieldBack')); // v0.36
  console.log('mill (protect): flights',avg('raids'),'moths stopped',avg('raidKills'),'sacks lost',avg('millLost'),'done',rs.filter(r=>r.mill===9).length,'of',N,'| widow (choice) answered',rs.filter(r=>r.widow===9).length,'of',N); // v0.75
  console.log('keepsakes found a game',avg('keeps'),'(two exist for each class) | walks toward a glinting one',avg('ksGoal')); // v0.76
  console.log('Greta\'s ring found',rs.filter(r=>r.ring===9).length,'of',N); // v0.30
  console.log('Mage spellbursts a game',(BURSTN/Math.max(1,rs.filter(r=>r.cls==='mage').length)).toFixed(1),'others caught',avg('burstHit'));
  console.log('Ranger pinning shots a game',(PINN/Math.max(1,rs.filter(r=>r.cls==='ranger').length)).toFixed(1));
  console.log('moves of the mixed sides, all games',JSON.stringify(MOVEN));console.log('Warrior Heavy blows a game',(HEAVYN/Math.max(1,rs.filter(r=>r.cls==='warrior').length)).toFixed(1));
  console.log('stir by source (total over runs)',JSON.stringify(G.STIRLOG));
  {const sw=rs.reduce((a,r)=>a+(r.stairWait||0),0);if(sw)console.log('stair waits (the bot took one stair back and forth in a turn)',sw);}
  rs.filter(r=>/^stuck/.test(r.end)).forEach(r=>console.log('STUCK',r.cls,r.end,r.where,r.ev)); // v0.21: the rare stuck run, with where it stopped
  rs.filter(r=>r.ev).slice(0,process.argv.includes('ev')?99:3).forEach(r=>console.log(r.ev));
  if(process.argv.includes('ev')){const K={};rs.forEach(r=>{for(const k in r.kl)K[k]=(K[k]||0)+r.kl[k];});console.log('all falls by killer',JSON.stringify(Object.entries(K).sort((a,b)=>b[1]-a[1])));} // v0.17: who kills the bot, over every run
}
