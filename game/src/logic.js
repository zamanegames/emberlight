/* ---------- places ---------- */
const CORE=33,LO=-16,HI=49,W=HI-LO,HH=W; // v0.67: every layer is held 65 x 65; the old valley and the deep are 0..32 of it (mapdata.js)
const kAt=(c,r)=>(r-LO)*W+(c-LO),kC=k=>k%W+LO,kR=k=>Math.floor(k/W)+LO; // a tile's key in seen, dream and path lists, and back
const inMap=(c,r)=>c>=LO&&r>=LO&&c<HI&&r<HI,inCore=(c,r)=>c>=0&&r>=0&&c<CORE&&r<CORE;
{const v=' '.repeat(-LO),e=' '.repeat(W),p=Array(-LO).fill(e);MAPS.d=[...p,...MAPS.d.map(r=>v+r+v),...p];}
const mapAt=(L,c,r)=>{const q=MAPS[L][r-LO];return q&&q[c-LO];}; // undefined outside
const hAt=(c,r)=>{const lim=n=>Math.max(1,Math.min(CORE-2,n)),x=lim(c),y=lim(r);if(x===c&&y===r)return +SHGT[r][c];return +SHGT[y][x]||+SHGT[y][x-1]||+SHGT[y][x+1]||0;}; // the new land lies level with the edge of the valley beside it
const NODES=[
 {id:0,name:'Emberfall'},
 {id:1,name:'Mill Road',enemy:'vessa'},
 {id:2,name:'Reed Marsh',enemy:'hob'},
 {id:3,name:'Thornwood',enemy:'brakka'},
 {id:4,name:'Sunken Chapel',enemy:'aldous'},
 {id:5,name:"Stormcrow's Perch",enemy:'skarn'},
 {id:6,name:'The Ashlands',enemy:'cinder'},
 {id:7,name:'Echo Quarry',enemy:'twin'},
 {id:8,name:"The Huntsman's Mere",enemy:'corve'},
 {id:9,name:'The Webwood',enemy:'silk'},
 {id:10,name:'The Rustfield',enemy:'rust'},
 {id:11,name:'The Rootwood',enemy:'gorm'},
 {id:12,name:'The Glass Fields',enemy:'nhal'},
 {id:13,name:"Oruun's Shore",enemy:'oruun',boss:true},
 {id:14,name:'Old Orchard',event:'walkers'},
 {id:15,name:"Pilgrim's Stair",event:'whisper'},
 {id:16,name:'Dream Spring',event:'spring'}
];
NODES.forEach(n=>{const p=PLACE[n.id];n.L=p[0];n.c=p[1];n.r=p[2];});
const SITE={s:{},d:{}};for(const L in LANDS)SITE[L]={};NODES.forEach(n=>SITE[n.L][kAt(n.c,n.r)]=n.id);
const START=[1,43],GATE=[40,-3],DOOR=[30,11],SEALS=[1,2,3,4,5,6,7,8,9,10,11,12],VILLAGE=[1,41];
const BEACONS=[[16,19],[39,0],[7,11],[6,5],[24,7],[26,16],[8,22],[25,23]];
const BEACON_SAFE=3,VILLAGE_SAFE=2;
const SOLID='#~tpoahcgxfwMiKCm kX';
buildArenas();buildLands();
const tileAt=(L,c,r)=>{const t=mapAt(L,c,r);return t===undefined||t===' '&&L==='d'?'#':t;};
const RINGPLACE=[[14,-4,'Pinefall'],[-13,14,'The Empty Landing'],[46,8,'The Broken Court'],[14,37,'Orchard Spring']]; // v0.67: four quiet, beautiful places in the new land
const ZONE=[[1, 41, 8, "Emberfall"], [18, 27, 7, "Mill Road"], [43, 12, 6, "Echo Quarry"], [27, 18, 5, "Thornwood"], [40, -9, 9, "Oruun's Shore"], [5, -11, 6, "Stormcrow's Perch"], [23, -11, 6, "The Glass Fields"], [-10, -8, 6, "The Webwood"], [-12, 20, 5, "The Huntsman's Mere"], [-12, 32, 4, "The Ashlands"], [42, 28, 7, "The Rootwood"]];
function regionName(L,c,r){
  if(isArenaL(L))return arenaOfL(L).name; // v0.19
  if(isLand(L))return LANDS[L].name; // v0.82
  if(L==='d'){
    if(c<=9&&r<=10)return 'The Crypt';if(c<=9&&r<=20)return 'Silk Hollows';if(c>=23&&r<=9)return 'Echo Quarry';
    if(c>=12&&c<=20&&r>=12&&r<=19)return 'Glass Cathedral';if(c>=23&&r>=22)return 'Root Halls';if(c<=13&&r>=22)return 'Under the Well';return 'The Deep Ways';}
  for(const [x,z,q,n] of ZONE)if((c-x)**2+(r-z)**2<=q*q)return n;
  if(!inCore(c,r)){for(const [x,z,n] of RINGPLACE)if(Math.max(Math.abs(c-x),Math.abs(r-z))<=4)return n;return r<0?'The High Pines':r>=CORE?'The Far Orchards':c<0?'The West Road':'The East Road';} // v0.67
  if(r<=9){if(c<=10)return 'Sunken Chapel';if(c<=22)return r===9?'The Gate':"Oruun's Shore";return c>=28&&r<=4?"Stormcrow's Perch":'The Rustfield';}
  if(r<=21){if(c<=4&&r>=18)return 'The Old Kiln';if(c<=10)return 'Reed Marsh';if(c<=22)return 'The Crossing';return r<=13?'Old Quarry':'Thornwood';}
  if(c<=10)return 'Orchard and Mere';if(c<=22)return 'Emberfall';return 'Pinewood';
}

/* ---------- the triangle: melee beats ranged, ranged beats magic, magic beats melee ---------- */
const BEATS={melee:'ranged',ranged:'magic',magic:'melee'};
const STYLE={melee:{name:'Melee',icon:'i_sword'},ranged:{name:'Ranged',icon:'i_bow'},magic:{name:'Magic',icon:'i_wand'}};
const tri=(a,b)=>BEATS[a]===b?1.25:BEATS[b]===a?.75:1;
const BODY={
 wing:{name:'Winged',weak:['arrow','fire'],res:['crush','earth']},
 fluid:{name:'Fluid',weak:['air','fire'],res:['crush','arrow','water']},
 stone:{name:'Stone',weak:['crush','water'],res:['slash','arrow','fire']},
 plant:{name:'Thorn and wood',weak:['slash','fire'],res:['arrow','water','earth']},
 bone:{name:'Bone and cloth',weak:['crush','air'],res:['arrow','slash']},
 ember:{short:'Ember-touched: its blows set you alight.',name:'Ash and ember',weak:['water','crush'],res:['fire','arrow']},
 flesh:{name:'Flesh and leather',weak:['slash','arrow'],res:[]},
 chitin:{name:'Chitin',weak:['crush','fire'],res:['slash','arrow']},
 iron:{name:'Iron',weak:['water','air'],res:['slash','arrow','fire']},
 root:{name:'Root and soil',weak:['slash','fire'],res:['water','earth','crush']},
 glass:{name:'Glass',weak:['crush','earth'],res:['fire','air','water']},
 dream:{name:'Dream',weak:[],res:[]}
};
const ELEM=['fire','water','air','earth'];
const bodyMult=(type,body)=>!type?1:BODY[body].weak.includes(type)?1.5:BODY[body].res.includes(type)?.5:1;
const WPN={
 axe:{name:"Woodcutter's axe",style:'melee',type:'slash',pow:0,icon:'i_sword',desc:'Slash.'},
 bow:{name:'Hunting bow',style:'ranged',type:'arrow',pow:0,icon:'i_bow',desc:'Arrow.'},
 wand:{name:'Kiln-ember rod',style:'magic',type:'fire',pow:0,icon:'i_wand',desc:'Fire.'},
 maul:{name:'Thornhide Maul',style:'melee',type:'crush',pow:2,snare:true,icon:'i_maul',desc:'Crush, +2 attack. Every blow snares: hits on a snared foe deal +3, and a Toll stuns it.'},
 longbow:{name:"Corve's Longbow",style:'ranged',type:'arrow',pow:3,pierce:true,icon:'i_longbow',desc:'Arrow, +3 attack. Shots ignore bracing.'},
 staff:{name:'Prism Staff',style:'magic',type:'prism',pow:1,icon:'i_staff',desc:'+1 attack. Always casts whichever element the foe is weakest to.'},
 // v0.14: class quest weapons, one per path
 felling:{name:"Bram's felling axe",style:'melee',type:'slash',pow:2,icon:'i_sword',desc:'Slash, +2 attack. Thirty winters of Thornwood oak are in the haft.'},
 recurve:{name:"Aske's recurve",style:'ranged',type:'arrow',pow:2,icon:'i_bow',desc:'Arrow, +2 attack. Horn and yew, strung for moths that fly at night.'},
 kilnrod:{name:'Kiln-heart rod',style:'magic',type:'fire',pow:2,icon:'i_wand',desc:'Fire, +2 attack. A coal from the old kiln, still burning inside the iron.'},
 // v0.18: a second damage type for every style, each with its own rule, at the smith. Swap weapons for free in a fight to find the weak spot
 hammer:{name:'Quarry hammer',style:'melee',type:'crush',pow:0,breaker:true,price:35,icon:'i_hammer',desc:'Crush. Breaker: goes through a raised guard and smashes it, and cracks two shell plates at once.'},
 sling:{name:"Fowler's sling",style:'ranged',type:'crush',pow:0,stagger:true,price:30,icon:'i_sling',desc:'Stone (crush). Stagger: a foe you hit moves 1 tile less on its next turn.'},
 rainwand:{name:'Rain-glass wand',style:'magic',type:'water',pow:0,soak:true,price:35,icon:'i_rwand',desc:'Water. Every hit soaks the foe: lightning on it does double, and fire on it goes out.'}
};
const WSMITH=['hammer','sling','rainwand']; // v0.18
// ChatGPT's weapon art: a weapon listed here uses its own icon (px/wi_<id>.png) everywhere. One added later keeps its code-drawn icon until its art arrives.
for(const k of ['axe','felling','hammer','maul','bow','recurve','sling','longbow','wand','kilnrod','rainwand','staff'])if(WPN[k])WPN[k].icon='wi_'+k;
if(window.ART_LIST)for(const e of window.ART_LIST){const k=e.slot.split('/');if(k[0]==='weapon-icon'&&WPN[k[1]])WPN[k[1]].icon='wi_'+k[1];}
/* ---------- equipment: armour, talisman, back and two rings ---------- */
const GSLOT={armour:{name:'Armour',icon:'i_shield'},talisman:{name:'Talisman',icon:'i_tali'},back:{name:'Back',icon:'i_cloak'},ring1:{name:'Ring',icon:'i_ring'},ring2:{name:'Ring',icon:'i_ring'}};
const ITEM={
 jerkin:{slot:'armour',name:'Quilted jerkin',icon:'i_shield',def:1,price:30,from:'the Emberfall smith',desc:'+1 defense.'},
 barkhide:{slot:'armour',name:'Barkhide vest',icon:'i_shield',def:1,hp:8,from:'Brakka Thornhide',desc:'+1 defense, +8 max health.'},
 mail:{slot:'armour',name:"Rust Knight's mail",icon:'i_mail',def:2,take:{melee:.7,air:1.5},from:'The Rust Knight',desc:'+2 defense. Melee blows on you lose 30%. Iron draws lightning: air hits you 50% harder.'},
 silkvest:{slot:'armour',name:'Silkweave vest',icon:'i_shield',def:1,take:{ranged:.75},from:'a chest under the Silk Hollows',desc:'+1 defense. Arrows and spit lose 25% in the silk.'},
 glass:{slot:'armour',name:'Mirror-glass plate',icon:'i_mail',def:1,take:{magic:.7,crush:1.3},from:'Nhal, the Glass Saint',desc:'+1 defense. Spells on you lose 30%. Glass hates weight: crushing blows hit 30% harder.'},
 lullaby:{slot:'talisman',name:"Aldous's lullaby bell",icon:'bell',calm:true,from:'Saint Aldous',desc:'While you wear it, every night raises the Stir 1 less: the saint\'s bell still rings him back to sleep.'},
 emberheart:{slot:'talisman',name:'Ember heart',icon:'i_flame',from:'Maudie Cinder',desc:'Dream ground costs you 1 step instead of 2, and the dream cannot gnaw at you.'},
 wardstone:{slot:'talisman',name:'Hearth wardstone',icon:'idol',price:55,from:'the Emberfall smith',desc:'While you wear it, Emberfall\'s Hearth holds back 2 more Stir every dawn.'},
 wakeeye:{slot:'talisman',name:'Waking eye',icon:'i_eye',from:'a pilgrim\'s purse',desc:'Your skills hit 20% harder. But the eye is his: every fight you start raises the Stir by 1.'},
 dustcloak:{slot:'back',name:'Moth-dust cloak',icon:'i_cloak',from:'Vessa, the Moth-Mother',desc:'The first attack against you in every fight passes through dust and misses.'},
 stormmantle:{slot:'back',name:"Stormcrow's mantle",icon:'i_cloak',from:'Skarn Stormcrow',desc:'In a fight you move 4 tiles a turn instead of 3.'},
 huntcloak:{slot:'back',name:"Huntsman's hood",icon:'i_cloak',set:'hunt',from:'Corve the Huntsman',desc:'Monsters on the map notice you 2 tiles later.'},
 bogwrap:{slot:'back',name:'Bog-wrap',icon:'i_cloak',drop:'bogspawn',from:'Bog-spawn (sometimes)',desc:'Out in the valley you mend 1 health every hour.'},
 travcloak:{slot:'back',name:"Traveller's cloak",icon:'i_cloak',hp:6,price:35,from:'the Emberfall smith',desc:'+6 max health.'},
 r_flint:{slot:'ring',name:'Flint ring',icon:'i_ring',ring:'melee',price:40,from:'the Emberfall smith',desc:'Melee strikes +2.'},
 r_feather:{slot:'ring',name:'Feather ring',icon:'i_ring',ring:'ranged',price:40,from:'the Emberfall smith',desc:'Ranged strikes +2.'},
 r_coal:{slot:'ring',name:'Coal ring',icon:'i_ring',ring:'magic',price:40,from:'the Emberfall smith',desc:'Magic strikes +2.'},
 r_tide:{slot:'ring',name:'Drowned ring',icon:'i_ring',from:'Hob Mire',desc:'Potions heal 10 more.'},
 r_bone:{slot:'ring',name:"Sexton's ring",icon:'i_ring',from:'the sexton\'s widow (quest)',desc:'After every fight you win, mend 5 health.'},
 r_thorn:{slot:'ring',name:'Thorn ring',icon:'i_ring',drop:'thornling',from:'Thornlings (sometimes)',desc:'Anything that hits you in melee takes 2.'},
 r_stone:{slot:'ring',name:'Echo stone ring',icon:'i_ring',def:1,from:'The Twin in the Quarry',desc:'+1 defense.'},
 r_root:{slot:'ring',name:'Root-crown ring',icon:'i_ring',hp:10,from:'Gorm the Root-King',desc:'+10 max health.'},
 /* v0.07 champion trophies */
 r_grey:{slot:'ring',name:'Greywing ring',icon:'i_ring',ring:'ranged',set:'hunt',from:'Old Greywing (champion)',desc:'Ranged strikes +2, and +3 more at night: moths see best in the dark.'},
 boghide:{slot:'armour',name:'Bog-hide coat',icon:'i_shield',hp:12,take:{water:.7,fire:.7},from:'The Bloated One (champion)',desc:'+12 max health. Water and fire hit you 30% softer.'},
 cairnplate:{slot:'armour',name:'Cairnstone plate',icon:'i_mail',def:3,heavy:true,from:'Old Cairn (champion)',desc:'+3 defense. Heavy: in a fight you move one tile less each turn.'},
 r_bramble:{slot:'ring',name:'Bramble ring',icon:'i_ring',ring:'melee',from:'Bramblejack (champion)',desc:'Melee strikes +2, and anything that hits you in melee takes 2.'},
 gravelamp:{slot:'talisman',name:"Gravedigger's lamp",icon:'i_candle',from:'The Gravedigger (champion)',desc:'Once in every fight, a blow that would drop you leaves you on 1 health instead. Each time it saves you, The Stir rises by 3.'},
 /* v0.12 build gear: pieces that push one style, or mix two */
 robe:{slot:'armour',name:'Hedge-witch robe',icon:'i_cloak',bonus:{magic:2},price:45,from:'the Emberfall smith',desc:'Magic strikes +2. No defense.'},
 leathers:{slot:'armour',name:"Ranger's leathers",icon:'i_shield',def:1,bonus:{ranged:1},price:40,from:'the Emberfall smith',desc:'+1 defense, ranged strikes +1.'},
 brigandine:{slot:'armour',name:'Riveted brigandine',icon:'i_mail',def:2,hp:4,price:60,from:'the Emberfall smith',desc:'+2 defense, +4 max health.'},
 quiver:{slot:'back',name:'Deep quiver',icon:'i_bow',bonus:{ranged:2},price:40,from:'the Emberfall smith',desc:'Ranged strikes +2.'},
 ashmantle:{slot:'back',name:'Ash-grey mantle',icon:'i_cloak',bonus:{magic:1},take:{magic:.85},price:45,from:'the Emberfall smith',desc:'Magic strikes +1. Spells on you lose 15%.'},
 focus:{slot:'talisman',name:'Ember focus',icon:'i_wand',pot:.15,price:50,from:'the Emberfall smith',desc:'Your skills hit 15% harder.'},
 r_iron:{slot:'ring',name:'Iron band',icon:'i_ring',def:1,hp:4,price:35,from:'the Emberfall smith',desc:'+1 defense, +4 max health.'},
 r_moth:{slot:'ring',name:'Moth-wing ring',icon:'i_ring',bonus:{magic:1,ranged:1},drop:'mothling',from:'Mothlings (sometimes)',desc:'Magic and ranged strikes +1.'},
 r_grit:{slot:'ring',name:'Grit ring',icon:'i_ring',def:1,bonus:{melee:1},drop:'stonekin',from:'Stonekin (sometimes)',desc:'+1 defense, melee strikes +1.'},
 r_salt:{slot:'ring',name:'Salt ring',icon:'i_ring',hp:6,bonus:{magic:1},drop:'ghoul',from:'Ghouls (sometimes)',desc:'+6 max health, magic strikes +1.'},
 /* v0.17 bridge gear (v0.20: named for its bridge class, sold with the rest). cb: the switch notable it sharpens */
 runemail:{slot:'armour',name:'Runed hauberk',icon:'i_mail',def:1,bonus:{melee:1,magic:1},cb:{x1:.15},rar:'rare',price:70,from:'the Emberfall smith',desc:'+1 defense, melee and magic strikes +1. Battlemage gear: Spell-blade switches land +15% more.'},
 warcloak:{slot:'back',name:"Rogue's cloak",icon:'i_cloak',hp:4,bonus:{melee:1,ranged:1},cb:{x2:.15},rar:'rare',price:70,from:'the Emberfall smith',desc:'+4 max health, melee and ranged strikes +1. Rogue gear: Hit and run switches land +15% more.'},
 r_star:{slot:'ring',name:'Starglass ring',icon:'i_ring',bonus:{ranged:1,magic:1},cb:{x3:.15},rar:'rare',price:65,from:'the Emberfall smith',desc:'Ranged and magic strikes +1. Sentinel gear: Spell arrow switches land +15% more.'},
 /* v0.18: the Lamplighter's set, Ysolde's quest. Wear both: Kindled */
 lantern:{slot:'talisman',name:"Ysolde's lantern",icon:'i_lantern',set:'lamp',pot:.1,bonus:{magic:1},rar:'legendary',from:'Ysolde the lamplighter (quest)',desc:'Skills hit 10% harder, magic strikes +1.'},
 // v0.26: the Master forge's own two pieces (answers 6, 9, 26: Epic stock worth saving gold for)
 emberplate:{slot:'armour',name:'Ember-welded plate',icon:'i_mail',def:3,hp:8,rar:'epic',price:150,from:'the Emberfall forge',desc:'+3 defense, +8 max health. Nothing that burns can make it any hotter: fire on you loses 30%.',take:{fire:.7}},
 mothglass:{slot:'talisman',name:'Mothglass lens',icon:'i_tali',pot:.2,rar:'epic',price:140,from:'the Emberfall forge',desc:'Your skills hit 20% harder, and a foe\'s veil of dust never hides it from you.'},
 lampcoat:{slot:'armour',name:"Lamplighter's coat",icon:'i_lcoat',set:'lamp',def:1,hp:6,bonus:{melee:1},rar:'legendary',from:'Ysolde the lamplighter (quest)',desc:'+1 defense, +6 max health, melee strikes +1.'},
 weavershawl:{slot:'back',name:"Weaver's shawl",icon:'i_cloak',from:'The Weaver (champion)',desc:'Webs and pinning shots cannot hold you: your skills stay free and you can always change style.'}
};
const GEARDROP={vessa:'dustcloak',hob:'r_tide',cinder:'emberheart',brakka:'barkhide',aldous:'lullaby',skarn:'stormmantle',rust:'mail',corve:'huntcloak',twin:'r_stone',gorm:'r_root',nhal:'glass'};
const SMITH=['jerkin','leathers','robe','brigandine','travcloak','quiver','ashmantle','wardstone','focus','r_flint','r_feather','r_coal','r_iron','runemail','warcloak','r_star'];
const SMITH3=['emberplate','mothglass']; // v0.26: on the shelf only once the Master forge stands
const smithList=()=>SMITH.concat(bld('forge')>=3?SMITH3:[]);
const gearPrice=k=>{const I=ITEM[k];return I.cb&&bld('forge')>=2?Math.round(I.price*2/3):I.price;}; // v0.26: the Great forge's rare shelf
/* v0.17: rarity. Common smith basics, Fine build gear, Rare finds (drops, chests, quests, hybrid pieces), Relics from demigods and champions */
const RAR={common:{name:'Common'},fine:{name:'Fine'},rare:{name:'Rare'},epic:{name:'Epic'},legendary:{name:'Legendary'},relic:{name:'Relic'}}; // v0.24 (answers 9, 26): Epic for champion trophies, Legendary for the Lamplighter's set
const rarOf=k=>{const I=ITEM[k];if(!I)return 'common';if(I.rar)return I.rar;if(Object.values(GEARDROP).includes(k))return 'relic';if(/champion/.test(I.from))return 'epic';if(I.price)return I.bonus||I.pot||I.ring?'fine':'common';return 'rare';};
const wrarOf=k=>{const w=WPN[k];return !w?'common':w.price?'fine':!w.pow?'common':['felling','recurve','kilnrod'].includes(k)?'rare':'relic';};
const rarTag=r=>'<i class="rar r-'+r+'">'+RAR[r].name+'</i>';
const statsOf=k=>{const I=ITEM[k]||{},o={def:I.def||0,hp:I.hp||0,melee:0,ranged:0,magic:0,pot:Math.round((I.pot||0)*100)};if(I.ring)o[I.ring]+=2;for(const st in I.bonus||{})o[st]+=I.bonus[st];return o;};
const STATNAME={melee:'melee',ranged:'ranged',magic:'magic',def:'defense',hp:'health',pot:'skills %'};
function cmpLine(k,kit){ // v0.17: what putting this on would change, against what that slot holds now
  if(worn(k))return '';const s=slotFor(k),old=S.gear[s];if(!old)return '<span class="good">Slot free: '+(kit?'tap to wear it.':'it goes straight on.')+'</span>';
  const a=statsOf(k),b=statsOf(old),parts=Object.keys(STATNAME).filter(x=>a[x]!==b[x]).map(x=>{const d=a[x]-b[x];return '<span class="'+(d>0?'good':'bad')+'">'+STATNAME[x]+' '+(d>0?'+':'−')+Math.abs(d)+'</span>';});
  return '<span class="cmp">Instead of '+ITEM[old].name+': '+(parts.length?parts.join(', '):'a different effect')+'.</span>';
}
/* ---------- v0.06: monster materials and Wenna's stillroom ---------- */
const MAT={dust:{name:'Moth dust',from:'mothling',icon:'i_veil'},jelly:{name:'Bog jelly',from:'bogspawn',icon:'i_wave'},grit:{name:'Quarry grit',from:'stonekin',icon:'rubble'},
 barb:{name:'Thorn barb',from:'thornling',icon:'i_thorn'},salt:{name:'Grave salt',from:'ghoul',icon:'grave'},thread:{name:'Silk thread',from:'silkling',icon:'web'},ash:{name:'Dream ash',from:'nightmare',icon:'frag'}};
const MATOF=k=>Object.keys(MAT).find(m=>MAT[m].from===k);
const BREWMAX=3;
const BREW={
 flask:{name:'Fire flask',icon:'i_flame',need:{dust:1,barb:1},range:4,fight:true,desc:'Throw it up to 4 tiles: 10 fire damage that ignores defense, and it burns for 2 turns. Does not stir Oruun.'},
 net:{name:'Silk net',icon:'i_snare',need:{thread:2},range:5,fight:true,desc:'Throw it up to 5 tiles: the foe cannot move for 2 turns, and it is snared (hits +3).'},
 grit:{name:'Blinding grit',icon:'rubble',need:{grit:2},range:2,fight:true,desc:'Throw it up to 2 tiles: its next attack misses (not a quake).'},
 potion:{name:'Potion',icon:'i_potion',need:{salt:1,jelly:1},drink:true,desc:'Wenna bottles grave salt and bog jelly. One kind of drink: a potion heals, puts out fire on you and shakes off silk and pins.'},
 candle:{name:'Ash candle',icon:'i_candle',need:{ash:2},fight:false,desc:'Burn it from your Kit: The Stir falls by 6, and the dream around you burns back.'}
};
const flaskDmg=()=>S.c?Math.max(1,Math.round(10*bodyMult('fire',fbody()))):10;
const canBrew=b=>{const B=BREW[b];return !!B&&(B.drink?S.potions<BREWMAX:(S.brews[b]||0)<BREWMAX)&&Object.keys(B.need).every(m=>(S.mats[m]||0)>=B.need[m]);};
const needTxt=b=>Object.keys(BREW[b].need).map(m=>BREW[b].need[m]+' '+MAT[m].name.toLowerCase()).join(' + ');
const brewCount=()=>Object.values(S.brews||{}).reduce((a,n)=>a+n,0);
const worn=k=>!!S.gear&&Object.values(S.gear).includes(k);
/* ---------- v0.12: who you are. A path chosen at the start, and talents that grow with every level ---------- */
const CLASS={
 warrior:{name:'Warrior',style:'melee',hp:46,atk:6,def:1,move:5,potions:2,kit:'jerkin',talent:'m1',pal:{C:'#a84a32',O:'#d8782a',H:'#b8bcc4',h:'#8a8e98'},
  way:{name:'Stand fast',icon:'i_shield',line:'Guard with the axe up close: a blow that lands gets an answer.'}, // v0.32 (answer 64): each class uses its kit its own way
  blurb:'A woodcutter who swings first. Strongest up close, takes a beating, slow to learn tricks.',start:'46 health, the axe in hand, a quilted jerkin (+1 defense).'},
 ranger:{name:'Ranger',style:'ranged',hp:55,atk:6,def:1,move:6,potions:2,kit:'travcloak',talent:'r1',pal:{C:'#3a6a2a',O:'#8a6a3a',H:'#6a5a3a',h:'#4a3a22'},
  way:{name:'Aim',icon:'i_bow',line:'Guard with the bow, out of arm\'s reach: your next shot is an Opening.'},
  blurb:'A hunter from the high pines. Walks further, shoots first, keeps out of reach.',start:'55 health, walks 6 tiles a turn, the bow in hand, a traveller\'s cloak.'},
 mage:{name:'Mage',style:'magic',hp:40,atk:7,def:0,move:5,potions:3,kit:null,talent:'a1',pal:{C:'#5a3a8a',O:'#d8d8d0',H:'#4a2a70',h:'#341c52'},
  way:{name:'Hears the dream',icon:'i_moon',line:'You hear what a foe will do after its next move.'},
  blurb:'A kiln-keeper\'s apprentice who hears the dream. Hits hardest, guards worst.',start:'40 health, +1 attack, the rod in hand, 3 potions.'}
};
/* v0.14: how hard the valley is, chosen on the "Who are you?" screen. Standard is the tuned game; the bot tests all three. */
/* v0.25 (review 1, cleanup 7 step 2): Standard foes x1.4 health (was x1.45) and +3 attack (was +2): difficulty from harder blows and the choices
   that answer them (guard, ground, pillars), not from longer fights. Nightmare keeps +3 attack and x1.75 health so it stays clearly harder. */
const DIFF={
 gentle:{name:'Gentle',hp:.85,atk:-1,potions:0,tide:.75,lose:.5,icon:'i_potion',blurb:'For the story. Softer monsters and a slower Stir. Loot and rules are the same.'},
 standard:{name:'Standard',hp:1.4,mobHp:1.25,atk:3,grow:true,potions:0,tide:1,lose:.5,icon:'i_sword',blurb:'The valley as it is meant to be. Expect to fall a few times.'},
 nightmare:{name:'Nightmare',hp:1.75,atk:3,potions:-1,tide:1.2,lose:.5,icon:'i_moon',blurb:'Monsters last longer and hit harder, the Stir climbs fast, one potion fewer.'}
};
/* v0.27 (review 2, plan item 6): grow: the attack bonus starts at 0 and rises by 1 with each of the first seals, up to atk. */
const dif=()=>DIFF[S.diff]||DIFF.standard;
const PATHS={might:{name:'Might',style:'melee',icon:'b4:melee:i_sword'},craft:{name:'Craft',style:'ranged',icon:'b4:ranged:i_bow'},arcana:{name:'Arcana',style:'magic',icon:'b4:magic:i_wand'}};
/* v0.20 (the director, 28 Nov): ONE talent web, no separate hybrid board. Three corners (Might, Craft, Arcana) bleed into each other like the
   Path of Exile passive tree. Where two corners meet the mix is its own class: Rogue (Might+Craft), Battlemage (Might+Arcana), Sentinel
   (Craft+Arcana, the arcane archer), and the Lamplighter heart in the middle. Design: project doc oruun-sleeps/talent-tree.md.
   Every node: region, size (small, notable, keystone), at [x,y] on the 360x420 web, links (the nodes it joins). You may learn a node
   joined to one you hold (all:true: joined to all of its links). The old keys m1..a5 and x1..x3 keep their effects. */
const REGION={might:{name:'Might',cls:'Warrior',col:'#e0604a'},craft:{name:'Craft',cls:'Ranger',col:'#7ac25a'},arcana:{name:'Arcana',cls:'Mage',col:'#c07ae6'},
 rogue:{name:'Rogue',cls:'Rogue',col:'#e8b040',pair:['might','craft']},battlemage:{name:'Battlemage',cls:'Battlemage',col:'#f08a4a',pair:['might','arcana']},
 sentinel:{name:'Sentinel',cls:'Sentinel',col:'#5ab0f0',pair:['craft','arcana']},heart:{name:'Lamplighter',cls:'Lamplighter',col:'#ffd870'}};
const TALENT={
 m1:{path:'might',size:'small',at:[180,30],links:['m2','m3','m4'],name:'Heavy hands',bonus:{melee:2},desc:'Melee strikes +2.'},
 m2:{path:'might',size:'small',at:[146,80],links:['m1','g1'],name:'Iron skin',def:1,desc:'+1 defense.'},
 m3:{path:'might',size:'notable',at:[214,80],links:['m1','b1'],name:'Battle hunger',first:'melee',desc:'Your first melee strike in every fight is an Opening (+50%).'},
 m4:{path:'might',size:'small',at:[180,96],links:['m1','m5'],name:'Thick blood',hp:12,desc:'+12 max health.'},
 m5:{path:'might',size:'keystone',at:[180,150],links:['m4'],name:'Unbroken',cap:true,desc:'Once in every fight, when a blow leaves you under half health you rally: mend 8, and your next melee strike hits twice as hard.'},
 r1:{path:'craft',size:'small',at:[30,390],links:['r2','r3','r4'],name:'Steady aim',bonus:{ranged:2},desc:'Ranged strikes +2.'},
 r2:{path:'craft',size:'small',at:[46,330],links:['r1','g2'],name:'Light feet',fmove:1,desc:'In a fight you move 1 tile more each turn.'},
 r3:{path:'craft',size:'notable',at:[92,398],links:['r1','s1'],name:'Opening shot',first:'ranged',desc:'Your first ranged strike in every fight is an Opening (+50%).'},
 r4:{path:'craft',size:'small',at:[78,356],links:['r1','r5'],name:'Pathfinder',move:1,desc:'On the map you walk 1 tile more each turn.'},
 r5:{path:'craft',size:'keystone',at:[118,334],links:['r4'],name:'Deadeye',cap:true,desc:'Ranged strikes from 4 or more tiles away land +50% and go through bracing. A keystone rule: it adds to an Opening.'},
 a1:{path:'arcana',size:'small',at:[330,390],links:['a2','a3','a4'],name:'Kindled',bonus:{magic:2},desc:'Magic strikes +2.'},
 a4:{path:'arcana',size:'small',at:[314,330],links:['a1','b2'],name:'Spellward',take:{magic:.75},desc:'Spells on you lose 25%.'},
 a3:{path:'arcana',size:'notable',at:[268,398],links:['a1','s2'],name:'First spark',first:'magic',desc:'Your first magic strike in every fight is an Opening (+50%).'},
 a2:{path:'arcana',size:'small',at:[282,356],links:['a1','a5'],name:'Deep well',pot:.15,desc:'Your skills hit 15% harder.'},
 a5:{path:'arcana',size:'keystone',at:[242,334],links:['a2'],name:'Wildfire',cap:true,desc:'Every magic strike that lands sets the foe burning for 2 turns.'},
 // Rogue: Might + Craft, along the left edge
 g1:{path:'rogue',size:'small',at:[122,130],links:['m2','x2'],name:'Knife work',bonus:{melee:1,ranged:1},desc:'Melee and ranged strikes +1.'},
 x2:{path:'rogue',size:'notable',at:[98,186],links:['g1','g3','g4'],combo:['melee','ranged'],eff:'stagger',name:'Hit and run',desc:'Switch melee and ranged between two blows: the second lands 25% harder and staggers (the foe moves 1 tile less).'},
 g3:{path:'rogue',size:'notable',at:[76,240],links:['x2','g2','g4','h1'],name:'Backstab',desc:'Melee strikes on a staggered, snared, netted or pinned foe land 50% harder.'},
 g2:{path:'rogue',size:'small',at:[58,288],links:['g3','r2'],quiet:2,name:'Quiet feet',desc:'Monsters on the map notice you 2 tiles later.'},
 g4:{path:'rogue',size:'keystone',at:[132,214],links:['x2','g3'],name:'Shadowstep',desc:'Once in every fight, a blow that would hit you misses as you slip aside, and your next strike is an Opening (+50%).'},
 // Battlemage: Might + Arcana, along the right edge
 b1:{path:'battlemage',size:'small',at:[238,130],links:['m3','x1'],name:'Runed grip',bonus:{melee:1,magic:1},desc:'Melee and magic strikes +1.'},
 x1:{path:'battlemage',size:'notable',at:[262,186],links:['b1','b3','b4'],combo:['melee','magic'],eff:'burn',name:'Spell-blade',desc:'Switch melee and magic between two blows: the second lands 25% harder and sets the foe burning.'},
 b3:{path:'battlemage',size:'notable',at:[284,240],links:['x1','b2','b4','h2'],name:'Ember edge',desc:'Your melee strikes also count as fire: the better of your blade and fire finds the weak spot.'},
 b2:{path:'battlemage',size:'small',at:[302,288],links:['b3','a4'],def:1,take:{magic:.9},name:'Warded hide',desc:'+1 defense, spells on you lose 10%.'},
 b4:{path:'battlemage',size:'keystone',at:[228,214],links:['x1','b3'],name:'Living forge',desc:'Every skill you use heats your blade: your next melee strike +4, and you mend 2.'},
 // Sentinel: Craft + Arcana, the arcane archer, along the bottom edge
 s1:{path:'sentinel',size:'small',at:[132,390],links:['r3','x3'],bonus:{ranged:1,magic:1},name:'Runed fletching',desc:'Ranged and magic strikes +1.'},
 x3:{path:'sentinel',size:'notable',at:[160,366],links:['s1','s3','s4','h1'],combo:['ranged','magic'],eff:'pierce',name:'Spell arrow',desc:'Switch ranged and magic between two blows: the second lands 25% harder and goes through armour and bracing.'},
 s3:{path:'sentinel',size:'notable',at:[200,366],links:['x3','s2','s4','h2'],name:'Sigil shot',desc:'Your first ranged hit in every fight marks the foe with a sigil: your arrows on it land 20% harder, your magic 30%.'},
 s2:{path:'sentinel',size:'small',at:[228,390],links:['s3','a3'],hp:8,take:{ranged:.85,magic:.85},name:'Ward-cloak',desc:'+8 max health. Arrows and spells on you lose 15%: a watcher on the walls knows how to stand behind the stone.'},
 s4:{path:'sentinel',size:'keystone',at:[180,330],links:['x3','s3'],name:'Spellbound arrows',desc:'Every ranged hit also carries the element of your magic weapon: the better weak spot counts, and the element lands (fire burns, water soaks).'},
 // the heart: Lamplighter, for builds that touch all three
 h1:{path:'heart',size:'small',at:[132,284],links:['g3','x3','h3'],bonus:{melee:1,ranged:1,magic:1},name:'Ember-sworn',desc:'Melee, ranged and magic strikes +1.'},
 h2:{path:'heart',size:'small',at:[228,284],links:['b3','s3','h3'],bonus:{melee:1,ranged:1,magic:1},name:'Ember-sworn',desc:'Melee, ranged and magic strikes +1.'},
 h3:{path:'heart',size:'keystone',at:[180,262],links:['h1','h2'],all:true,name:'Lamplighter',desc:'Any style switch makes the second blow 20% harder, whatever the pair, and your first blow in every fight sets the foe burning. Needs both Ember-sworn.'}
};
const COMBO=1.25,LAMPCOMBO=1.2;
const comboKey=st=>{const c=S.c;if(!c||!c.lastSt||c.lastSt===st)return null;return (S.tal||[]).find(k=>{const T=TALENT[k];return T.combo&&T.combo.includes(st)&&T.combo.includes(c.lastSt);})||null;};
const comboMult=st=>{const c=S.c;if(!c||!c.lastSt||c.lastSt===st)return 1;const k=comboKey(st);return k?COMBO+comboGear(k):hasT('h3')?LAMPCOMBO:1;};
const comboGear=t=>{let n=0;if(S.gear)for(const k of Object.values(S.gear)){const cb=k&&ITEM[k].cb;if(cb&&cb[t])n+=cb[t];}return n;}; // v0.17: bridge gear sharpens its own switch notable
const deadeye=()=>!!S.c&&hasT('r5')&&S.style==='ranged'&&dist()>=4;
const hasT=k=>!!S.tal&&S.tal.includes(k);
const inPath=p=>(S.tal||[]).filter(k=>TALENT[k].path===p).length;
const linked=k=>{const T=TALENT[k];return T.all?T.links.every(hasT):T.links.some(hasT);};
const canLearn=k=>{const T=TALENT[k];return !!T&&!hasT(k)&&(S.tp||0)>0&&linked(k);};
// v0.22: the shortest walk across the web from what you hold to k (the nodes still to learn, in order). A keystone that needs all its links takes both roads.
function tpath(k){if(!TALENT[k]||hasT(k))return [];const T=TALENT[k];
  if(T.all){const out=[];T.links.forEach(j=>(tpath(j)||[]).forEach(x=>{if(!out.includes(x))out.push(x);}));return out.concat([k]);}
  const held=(S.tal||[]).filter(x=>TALENT[x]),prev={},q=held.slice(),seen=new Set(held);
  while(q.length){const a=q.shift();for(const b of TALENT[a].links){if(seen.has(b)||!TALENT[b])continue;seen.add(b);prev[b]=a;if(b===k){const out=[];for(let x=k;x&&!hasT(x);x=prev[x])out.unshift(x);return out;}if(!TALENT[b].all)q.push(b);}}
  return null;}
function learn(k,free){const T=TALENT[k];if(!T||hasT(k)||(!free&&!canLearn(k)))return false;S.tal.push(k);if(!free)S.tp--;
  S.def+=T.def||0;if(T.hp){S.maxHp+=T.hp;S.hp+=T.hp;}S.move+=T.move||0;return true;}
// v0.20: your title follows where your points are: a bridge's keystone (or most of your points in it) makes you that class
function titleOf(){const t=S.tal||[],n={};t.forEach(k=>n[TALENT[k].path]=(n[TALENT[k].path]||0)+1);
  if(hasT('h3'))return 'heart';for(const [k,r] of [['g4','rogue'],['b4','battlemage'],['s4','sentinel']])if(hasT(k))return r;
  const br=['rogue','battlemage','sentinel'].sort((a,b)=>(n[b]||0)-(n[a]||0))[0],co=['might','craft','arcana'].sort((a,b)=>(n[b]||0)-(n[a]||0))[0];
  if((n[br]||0)>=3&&(n[br]||0)>=(n[co]||0))return br;return (n[co]||0)?co:({warrior:'might',ranger:'craft',mage:'arcana'}[S.cls]||'might');}
const titleName=()=>REGION[titleOf()].cls;
const styleBonus=st=>{let n=ringBonus(st);if(S.gear)for(const k of Object.values(S.gear)){const b=k&&ITEM[k].bonus;if(b&&b[st])n+=b[st];}for(const k of S.tal||[]){const b=TALENT[k].bonus;if(b&&b[st])n+=b[st];}return n;};
const potBonus=()=>{let n=0;if(S.gear)for(const k of Object.values(S.gear))if(k&&ITEM[k].pot)n+=ITEM[k].pot;for(const k of S.tal||[])n+=TALENT[k].pot||0;return n;};
/* v0.23 (weekly review 1, cleanup 5, step 1): four damage bonuses on screen, each with its own tag and sound: high ground, combo, charge and the Opening.
   An Opening (+50%) has three ways in: your first strike with a first-blow talent, a blow out of dust or a Shadowstep, or a Deadeye shot from 4+ tiles.
   For now two ways in on the same blow still multiply (the numbers are v0.22's); step 2 folds them once the pure Ranger is retuned. */
const OPEN=1.5,DEADEYE=1.5,openMult=st=>{const c=S.c;if(!c||!opening(st))return 1;return c.prey>0?PIN.prey:OPEN;}; /* v0.24 (review 1, cleanup 5, step 2): ONE Opening, +50%. Its ways in (a first-blow talent, a blow out of dust or a Shadowstep) never stack. Deadeye is a keystone rule of its own, like Unbroken's rally: shots from 4+ tiles land +50% more */
const opening=st=>{const c=S.c;if(!c)return '';if(c.prey>0)return 'prey';if(c.ambush)return 'dust';if(st&&!c.struck&&(S.tal||[]).some(k=>TALENT[k].first===st))return 'first';if(st&&!c.struck&&wmarkOf(S.wield[st])==='banked')return 'banked';if(st==='ranged'&&c.aim>0)return 'aim';return '';} /* v0.27 (review 2 cleanup 1): a Banked mark is one more way into the one Opening */;
const OPENWHY={dust:'out of the dust',first:'your first blow',banked:'the coal in the haft wakes',range:'from range',aim:'you took aim',prey:'it is pinned'}; // v0.32: the Ranger's Aim is one more way into the one Opening
/* v0.32 (answer 64): each class uses its Guard in its own way. Warrior: Stand fast (guard up close with the axe: a melee blow that lands is answered).
   Ranger: Aim (guard with the bow out of arm's reach: the next shot is an Opening, instead of the +4). Mage: hears the dream (sees the move after next). */
const guardWay=()=>{const c=S.c;if(!c)return '';if(S.cls==='warrior'&&S.style==='melee'&&S.wield.melee)return 'stand';if(S.cls==='ranger'&&S.style==='ranged'&&S.wield.ranged&&dist()>1)return 'aim';return '';}; // v0.34 (answer 76): Aim is the Ranger's alone; the Huntsman's set only makes it stronger
const standDmg=()=>Math.max(2,Math.round((S.atk+((WPN[S.wield.melee]||{}).pow||0))*.35))+wardStand(); // v0.39: the warden's axe-ring (finds.js)
const THENN={hit:'attack',heavy:'heavy blow',brace:'brace',veil:'dust veil',briar:'thorns',charge:'charge',sleep:'dream',riposte:'riposte',prism:'prism',undertow:'undertow',toll:'toll',storm:'storm',kindle:'kindle',pin:'pin',web:'web',quake:'quake',echo:'echo'};
const BIGNEXT=['heavy','toll','storm','quake','undertow','charge','sleep','echo'];
const thenMove=()=>{const c=S.c;if(!c||S.cls!=='mage')return '';const p=pattern(c);return p[(c.i+1)%p.length];}; // the mage hears the move after next
const highGround=style=>{const C=S.c;return !!C&&(featAt(C.hx,C.hz)==='rock'||style!=='melee'&&tileH(S.L,C.hx,C.hz)>=tileH(S.L,C.fx,C.fz)+.5);};
const STARTW={melee:'axe',ranged:'bow',magic:'wand'};
function pickClass(k){const C=CLASS[k];if(!C)return;S.cls=k;S.hp=S.maxHp=C.hp;S.atk=C.atk;S.def=C.def;S.move=C.move;S.potions=Math.max(0,C.potions+dif().potions);S.style=C.style;S.weapons=[STARTW[C.style]];S.wield={melee:null,ranged:null,magic:null,[C.style]:STARTW[C.style]}; /* v0.27 (answer 44): one weapon in total */
  S.tal=[];S.tp=0;learn(C.talent,true);if(C.kit)gainItem(C.kit);const q=myQuest();if(q&&S.quests[q])S.quests[q].st=1;}
const ownItem=k=>!!S.items&&S.items.includes(k);
const ringBonus=st=>{let n=0;if(S.gear)for(const s of ['ring1','ring2']){const k=S.gear[s];if(k&&ITEM[k].ring===st)n+=2;}return n;};
const gearTake=(style,type)=>{let m=1;const ts=(S.gear?Object.values(S.gear).map(k=>k&&ITEM[k].take):[]).concat((S.tal||[]).map(k=>TALENT[k].take));for(const t of ts){if(!t)continue;if(t[style])m*=t[style];if(type&&t[type])m*=t[type];}return m;};
const HITTYPE={storm:'air',undertow:'water',kindle:'fire',quake:'earth',toll:'crush',heavy:'crush'};
function wear(k,on){const I=ITEM[k];const s=on?1:-1;S.def+=s*(I.def||0);S.maxHp+=s*(I.hp||0);if(on)S.hp+=I.hp||0;S.hp=Math.max(1,Math.min(S.hp,S.maxHp));}
function slotFor(k){const I=ITEM[k];if(I.slot!=='ring')return I.slot;return !S.gear.ring1?'ring1':!S.gear.ring2?'ring2':'ring1';}
function equipItem(k){
  if(!ownItem(k))return false;
  const at=Object.keys(S.gear).find(s=>S.gear[s]===k);
  if(at){wear(k,false);S.gear[at]=null;return true;}
  const s=slotFor(k),old=S.gear[s];if(old)wear(old,false);S.gear[s]=k;wear(k,true);return true;
}
function gainWeapon(k,say){ // v0.14: a weapon from a quest goes straight into your hand
  const w=WPN[k];if(!w||S.weapons.includes(k))return '';S.weapons.push(k);S.wield[w.style]=k;
  return '<img class="ic" alt="" style="width:40px;height:40px;float:left;margin:0 10px 4px 0" src="'+url(w.icon)+'"><span class="gold">You take '+w.name+'</span>. '+w.desc+' It is in your hands now. <span class="calm">'+say+'</span><br>';
}
const myQuest=()=>Object.keys(QUESTS).find(k=>QUESTS[k].cls&&QUESTS[k].cls===S.cls);
const questOn=id=>!QUESTS[id].cls||QUESTS[id].cls===S.cls;
function gainItem(k,autoWear){ // returns a line for the notice, or ''
  if(!ITEM[k]||ownItem(k))return '';S.items.push(k);const I=ITEM[k],s=slotFor(k),free=!S.gear[s];
  if(free&&autoWear!==false)equipItem(k);
  const rr=rarOf(k);if(rr==='epic'||rr==='legendary')S.flags.lootfx=rr; /* v0.24: a loot moment */
  return '<img class="ic" alt="" style="width:40px;height:40px;float:left;margin:0 10px 4px 0" src="'+url(I.icon)+'">'+rarTag(rr)+'<span class="gold">You find '+I.name+'</span> ('+GSLOT[s].name.toLowerCase()+'). '+I.desc+' '+(free&&autoWear!==false?'You put it on.':'It is in your Kit.')+(I.set?setLine(k):'')+'<br>';
}
const wtype=(w,body)=>w.type!=='prism'?w.type:(ELEM.find(t=>BODY[body].weak.includes(t))||ELEM.find(t=>!BODY[body].res.includes(t))||'fire');

/* ---------- demigods, the god, and their broods ---------- */
const EN={
 vessa:{name:'Vessa, the Moth-Mother',kind:'Demigod of lamplight',spr:'vessa',style:'magic',body:'wing',hp:46,atk:7,def:0,pat:['hit','veil','heavy','veil'],xp:12,gold:14,gift:'veil',
  say:['"Every lamp in Emberfall is mine, little thing. You have walked by my light your whole life."','"Put out your hand. See if you can find me."'],
  tell:'She fights with dust and light: magic. Her dust swallows one blow at a time.',fall:'"Keep it, then. The dust was always going to settle on someone."'},
 hob:{name:'Hob Mire, the Drowned Son',kind:'Demigod of the marsh',spr:'hob',style:'ranged',ms:{undertow:'magic'},body:'fluid',hp:52,atk:7,def:1,pat:['undertow','hit','hit','heavy'],xp:16,gold:16,gift:'undertow',
  say:['"Father sleeps and I am so hungry. The marsh only sends me frogs."','"You look warm. Come under. I will give some of it back."'],
  tell:'He spits from a distance, then pulls with something that is not his hands.',fall:'"Oh. It is cold when it goes the other way."'},
 cinder:{name:'Maudie Cinder',kind:'Demigod of the hearth',spr:'cinder',style:'magic',ms:{hit:'melee',heavy:'melee'},body:'ember',hp:60,atk:7,def:2,pat:['kindle','hit','heavy'],xp:16,gold:22,gift:'kindle',
  say:['"The kiln has been cold forty years and I have kept one coal alive the whole time."','"Come closer, love. You look like you would burn beautifully."'],
  tell:'She throws fire, then swings the poker.',fall:'"Mind the coal. Feed it and it will feed you. It burns thorns and webs alike."'},
 brakka:{name:'Brakka Thornhide',kind:'Demigod of the hedge',spr:'brakka',style:'melee',body:'plant',hp:64,atk:8,def:3,pat:['briar','heavy','hit'],xp:20,gold:20,weapon:'maul',
  say:['"A hedge is a wall that grew itself. I am the gate in it, and the gate is shut."','"Push if you like. Everything that pushes me bleeds."'],
  tell:'His hide is a hedge. Whatever touches him is torn. Things that do not touch him are not, and a hedge burns.',fall:'"Hnh. Gate is open. Take the big branch. It is yours now."'},
 aldous:{name:'Saint Aldous the Hollow',kind:'Demigod of the last bell',spr:'aldous',style:'melee',body:'bone',hp:80,atk:9,def:2,pat:['hit','charge','toll','hit'],xp:24,gold:35,gift:'toll',
  say:['"I rang for every burial in this valley. Then for the valley. Now I ring for visitors."','"Kneel. It is easier if you are already kneeling."'],
  tell:'Old bone under old cloth, and a bell the size of a door. When it comes down, a raised shield will barely slow it.',fall:'"At last. Someone else can carry the hour."'},
 skarn:{name:'Skarn Stormcrow',kind:'Demigod of the high wind',spr:'skarn',style:'ranged',ms:{storm:'magic'},body:'wing',hp:50,atk:7,def:1,pat:['hit','storm','hit','storm'],xp:20,gold:24,gift:'storm',
  say:['"Nobody climbs up here. You must be lost, or greedy."','"Good. I like greedy. Hold your shield up nice and high for me."'],
  tell:'He throws feathers like knives, then calls lightning. Lightning goes through steel, but it cannot strike what it cannot find.',fall:'"Ha! Take the sky, then. See how long you can hold it."'},
 rust:{name:'The Rust Knight',kind:'Demigod of the last war',spr:'rust',style:'melee',body:'iron',hp:96,atk:14,def:3,pat:['hit','riposte','heavy','riposte'],xp:24,gold:30,gift:'riposte',
  say:['Rust flakes off him with every breath. He has been standing guard on this field since the war ended, and nobody told him.','"Strike, then. I have answered every blade this valley ever raised."'],
  tell:'When he settles his guard, he answers any blade that touches him, twice over, and his shield turns arrows and spells.',fall:'"Relieved. At last. Take the answer. I am tired of giving it."'},
 corve:{name:'Corve the Huntsman',kind:'Demigod of the chase',spr:'corve',style:'ranged',body:'flesh',hp:66,atk:9,def:1,pat:['pin','hit','heavy','pin'],xp:24,gold:30,weapon:'longbow',
  say:['A hooded man on an island nobody can reach, stringing a bow taller than he is.','"You crossed the water. Good. Prey that swims is prey that thinks."'],
  tell:'His pinning shots nail you in place: you cannot change how you fight for a turn. Get close and he is only leather.',fall:'"Fair hunt. Take the bow. Aim lower than you think."'},
 twin:{name:'The Twin in the Quarry',kind:'Demigod of echoes',spr:'twin',style:'melee',body:'stone',hp:62,atk:9,def:2,pat:['heavy','echo','hit','echo'],xp:22,gold:26,gift:'echo',
  say:['"You found the way in." "The way in."','"Whatever you do here, you do twice." "Twice."'],
  tell:'Solid quarry stone. Whatever one face does, the other does again, harder.',fall:'"Quiet now." "...quiet."'},
 silk:{name:'Mother Silk',kind:'Demigod of the deep wells',spr:'silk',style:'ranged',body:'chitin',hp:84,atk:10,def:2,pat:['web','hit','heavy','web'],xp:26,gold:32,gift:'snare',
  say:['Something very large has been knitting in the dark for a very long time.','"Every well in Emberfall ends in my lap, sweetling. I hear all their wishes."'],
  tell:'Her webs bind your gifts: for two turns you can only strike or guard.',fall:'"Keep the thread. Pull it tight and anything stays where you put it."'},
 gorm:{name:'Gorm the Root-King',kind:'Demigod of the under-soil',spr:'gorm',style:'magic',ms:{hit:'melee'},body:'root',hp:76,atk:10,def:2,pat:['quake','hit','brace','hit'],xp:28,gold:34,gift:'quake',
  say:['The roots of every tree in the valley meet here, in a crown.','"Above, they cut. Below, I hold. Stand still while the ground decides about you."'],
  tell:'When he quakes, the ground comes up under you: dust will not save you from that, but a raised guard will.',fall:'"The ground will listen to you now. Not forever. Long enough."'},
 nhal:{name:'Nhal, the Glass Saint',kind:'Demigod of reflections',spr:'nhal',style:'magic',body:'glass',hp:74,atk:10,def:2,pat:['prism','hit','heavy','prism'],xp:28,gold:40,weapon:'staff',
  say:['A cathedral grown out of crystal, and in it something that shows you yourself, slightly wrong.','"Cast at me. Please. I love to see a spell from the inside."'],
  tell:'Her prism catches whatever you strike with and throws it back at you for two turns.',fall:'"Look at that. A crack all the way through. Take the light; it was only borrowed."'},
 oruun:{name:'Oruun, the Sleeper',kind:'God of dreams',spr:'oruun',style:'magic',body:'dream',hp:320,atk:12,def:3,boss:true,gift:'dream',
  say:['The lake stands up. It has a face, and the face is asleep, and it is turned toward you anyway.','"Whose dream are you?"'],
  tell:'He dreams at you first. Then he wakes into his children: first the ones that fight up close, then the ones that fight from afar, then the ones that fight with spells. Each time he weaves their tricks into one of his own. You learned every one of them already; he does them all at once.',fall:''},
 mothling:{name:'Mothling',kind:'Brood of the Moth-Mother',spr:'mothling',style:'magic',body:'wing',hp:16,atk:4,def:0,pat:['hit','hit','heavy'],xp:4,gold:4,mob:true,spd:4,sense:5},
 bogspawn:{name:'Bog-spawn',kind:'Brood of the Drowned Son',spr:'bogspawn',style:'ranged',body:'fluid',hp:22,atk:5,def:0,pat:['hit','heavy','hit'],xp:5,gold:5,mob:true,spd:2,sense:4},
 stonekin:{name:'Stone-kin',kind:'Brood of the Quarry',spr:'stonekin',style:'melee',body:'stone',hp:30,atk:6,def:2,pat:['hit','hit','heavy'],xp:7,gold:8,mob:true,spd:2,sense:4},
 thornling:{name:'Thornling',kind:'Brood of the Hedge',spr:'thornling',style:'melee',body:'plant',hp:26,atk:6,def:1,pat:['hit','heavy','hit'],xp:6,gold:6,mob:true,spd:3,sense:4},
 ghoul:{name:'Crypt Ghoul',kind:'Brood of the Last Bell',spr:'ghoul',style:'melee',body:'bone',hp:30,atk:7,def:1,pat:['hit','hit','heavy'],xp:8,gold:8,mob:true,spd:3,sense:5},
 silkling:{name:'Silkling',kind:'Brood of Mother Silk',spr:'silkling',style:'ranged',body:'chitin',hp:26,atk:6,def:1,pat:['hit','heavy','hit'],xp:8,gold:8,mob:true,spd:4,sense:5},
 nightmare:{name:'Nightmare',kind:'A piece of the dream, walking',spr:'stray',style:'magic',body:'dream',hp:24,atk:7,def:0,pat:['hit','heavy','hit'],xp:6,gold:5,mob:true,spd:3,sense:6,leash:40},
 /* v0.07: the crowned champions. One per brood, each holding a corner of the valley. They do not wander and never come back. */
 greywing:{name:'Old Greywing',kind:'Crowned champion of the moth brood',spr:'c_moth',style:'magic',body:'wing',hp:74,atk:9,def:1,pat:['hit','veil','heavy','veil'],xp:18,gold:26,mob:true,champ:'mothling',spd:3,sense:3,leash:2,lvl:4,loot:'r_grey',
  tell:'The oldest moth in the valley, big as a sheepdog. She hides in her own dust.',where:'roosts in the far pines past the mill'},
 bloated:{name:'The Bloated One',kind:'Crowned champion of the bog brood',spr:'c_bog',style:'ranged',ms:{undertow:'magic'},body:'fluid',hp:66,atk:8,def:1,pat:['undertow','hit','heavy','hit'],xp:20,gold:26,mob:true,champ:'bogspawn',spd:2,sense:3,leash:2,lvl:5,loot:'boghide',
  tell:'It spits, then pulls you under and drinks what it takes.',where:'wallows in the reeds at the top of the marsh'},
 cairn:{name:'Old Cairn',kind:'Crowned champion of the quarry brood',spr:'c_stone',style:'melee',body:'stone',hp:132,atk:18,def:3,pat:['brace','heavy','riposte','heavy'],xp:24,gold:30,mob:true,champ:'stonekin',spd:2,sense:3,leash:2,lvl:8,loot:'cairnplate',
  tell:'A heap of quarry stone that learned to stand. It braces, then waits for your blade and answers it.',where:'stands guard in the deep quarry, under Echo Quarry'},
 bramblejack:{name:'Bramblejack',kind:'Crowned champion of the hedge brood',spr:'c_thorn',style:'melee',body:'plant',hp:90,atk:11,def:2,pat:['briar','hit','heavy'],xp:22,gold:28,mob:true,champ:'thornling',spd:3,sense:3,leash:2,lvl:6,loot:'r_bramble',
  tell:'A walking autumn hedge. Touch him and you bleed.',where:'keeps the far edge of the Thornwood, by a glowing shard'},
 gravedigger:{name:'The Gravedigger',kind:'Crowned champion of the crypt brood',spr:'c_ghoul',style:'melee',body:'bone',hp:90,atk:12,def:2,pat:['hit','charge','toll','hit'],xp:24,gold:32,mob:true,champ:'ghoul',spd:3,sense:3,leash:2,lvl:7,loot:'gravelamp',
  words:{charge:'He raises his spade high. Something heavy is coming',chargeLog:'He raises his spade over his head.',toll:' brings the spade down for '},
  tell:'He dug every grave in the chapel yard and has started on yours. When the spade goes up, guard or get out of reach.',where:'digs in the far corner of the chapel yard'},
 weaver:{name:'The Weaver',kind:'Crowned champion of the silk brood',spr:'c_silk',style:'ranged',body:'chitin',hp:114,atk:17,def:2,pat:['web','hit','pin','heavy'],xp:24,gold:32,mob:true,champ:'silkling',spd:3,sense:3,leash:2,lvl:8,loot:'weavershawl',
  tell:'Mother Silk\'s eldest. She binds your gifts with web and pins you in place.',where:'spins in the deep wells, west of the Silk Hollows'}
};
const CHAMPS=['greywing','bloated','bramblejack','cairn','gravedigger','weaver'];
const SPAWN=[
 ['mothling','s',14,28],['mothling','s',20,24],['mothling','s',25,26],['mothling','s',29,25],
 ['bogspawn','s',3,13],['bogspawn','s',7,15],['bogspawn','s',2,17],['bogspawn','s',7,20],
 ['stonekin','s',24,12],['stonekin','s',28,13],['stonekin','s',31,12],['stonekin','s',25,11],['stonekin','d',25,6],['stonekin','d',29,5],
 ['thornling','s',24,16],['thornling','s',30,19],['thornling','s',25,20],['thornling','d',29,26],['thornling','d',25,28],
 ['ghoul','s',2,2],['ghoul','s',8,8],['ghoul','d',5,5],['ghoul','d',3,8],['ghoul','d',16,10],
 ['silkling','d',3,13],['silkling','d',7,13],['silkling','d',5,15],['silkling','d',8,15],
 ['stonekin','s',2,-8],['stonekin','s',8,-8],['silkling','s',-7,-10],['silkling','s',-12,-6],['silkling','s',-5,-5],['ghoul','s',20,-8],['ghoul','s',26,-9],['stonekin','s',40,14],['stonekin','s',45,15],['thornling','s',39,29],['thornling','s',45,26],['thornling','s',40,24],['mothling','s',-10,32],['mothling','s',-14,27],['bogspawn','s',-6,22],['bogspawn','s',-5,18],['ghoul','s',36,0],['ghoul','s',44,-2], // the new lands (v0.81)
 ['greywing','s',30,30],['bloated','s',1,13],['bramblejack','s',31,16],['gravedigger','s',9,1],['cairn','d',31,8],['weaver','d',1,17],...LANDMOBS
];
/* v0.13: tempers. Brood monsters are not all alike: a Swift one closes fast and strikes first, a Hulking one braces and hits like a cart,
   a Frenzied one turns savage when hurt, a Shelled one sheds armour with every hit, an Ember-touched one sets you alight, and one left alone
   long enough grows Grizzled. The temper shows in its name, its size and colour on the map, and the spoils. */
const TEMPER={
 swift:{short:'Swift: strikes first, then darts off.',name:'Swift',line:'Swift: it moves 2 further, strikes first, and darts off after it bites.',hp:.85,atk:0,spd:2,rew:1.25,tint:[.8,1,1.25],size:.9},
 hulking:{short:'Hulking: braces, then hits like a cart.',name:'Hulking',line:'Hulking: huge and slow. It braces, then hits like a cart. Keep your distance and wear it down.',hp:1.6,atk:1,spd:-1,rew:1.6,tint:[1.05,.95,.85],size:1.35,pat:['brace','heavy','hit']},
 frenzied:{short:'Frenzied: turns savage below half.',name:'Frenzied',line:'Frenzied: hurt it past half and it turns savage (+3 attack). Finish it fast, or guard when it snaps.',hp:1,atk:0,spd:0,rew:1.3,tint:[1.3,.75,.7],size:1.05},
 shelled:{short:'Shelled: every hit cracks a plate off.',name:'Shelled',line:'Shelled: +3 defense, but every blow that lands cracks one plate off. Many small hits beat one big one.',hp:1.05,atk:0,spd:0,rew:1.3,tint:[.8,.9,1.05],size:1.1,def:3},
 ember:{name:'Ember-touched',line:'Ember-touched: its blows set you burning. Kill it quickly, or a potion puts the fire out.',hp:1,atk:0,spd:0,rew:1.3,tint:[1.35,.95,.6],size:1},
 grizzled:{short:'Grizzled: old, mean, and carries more.',name:'Grizzled',line:'Grizzled: left alone, it grew old and mean (+35% health, +1 attack). It carries more, too.',hp:1.35,atk:1,spd:0,rew:1.6,tint:[.95,.95,.85],size:1.2}
};
const TEMPERS=['swift','hulking','frenzied','shelled','ember'];
const rollTemper=m=>{m.born=S.turn||1;m.tr=EN[m.k].champ||m.k==='nightmare'||Math.random()<.45?'':TEMPERS[Math.floor(Math.random()*TEMPERS.length)];};
const tempOf=m=>m&&m.tr?TEMPER[m.tr]:null;
const mobName=m=>(m.tr?TEMPER[m.tr].name+' ':'')+EN[m.k].name;
const mobSpd=m=>Math.max(1,EN[m.k].spd+(m.tr==='swift'?1:m.tr==='hulking'?-1:0)); // on the map; in fights a Swift one moves 2 further
const SIG={veil:1,undertow:1,briar:1,charge:1,toll:1,sleep:1,storm:1,kindle:1,echo:1,riposte:1,pin:1,web:1,quake:1,prism:1};
const POW={
 veil:{icon:'i_veil',name:'Dust Veil',style:'ranged',stir:1,cd:3,from:'Vessa',short:'Dodge the next attack',desc:'The next attack against you misses. Your next blow from inside the dust is an Opening: +50%.',combo:'If the foe is burning, the dust ignites.'},
 undertow:{icon:'i_wave',name:'Undertow',style:'magic',type:'water',stir:1,cd:2,from:'Hob Mire',short:'heal for most of it',desc:'Water. Strike, and heal for 60% of the damage you deal. Leaves the foe soaked. Out in the world, it parts fords.',combo:'Stormcall deals double to a soaked foe.'},
 kindle:{icon:'i_flame',name:'Kindle',style:'magic',type:'fire',stir:1,cd:3,from:'Maudie Cinder',short:'Burns for three turns',desc:'Fire. Set the foe burning for three turns; the burn ignores defense. Out in the world, it burns thickets and webs.',combo:'Dust Veil ignites a burning foe for a burst.'},
 toll:{icon:'bell',name:'Toll',style:'melee',type:'crush',stir:2,cd:3,from:'Saint Aldous',short:'falls with your next move',desc:'Crush. Raise the bell this turn. It falls with your next move, in any style, for massive damage that cannot miss.',combo:'Stuns a snared foe: it loses its next move.'},
 storm:{icon:'i_bolt',name:'Stormcall',style:'magic',type:'air',stir:2,cd:2,from:'Skarn',short:'cannot miss',desc:'Air. Lightning cannot miss and ignores bracing.',combo:'Double damage to a soaked foe.'},
 riposte:{icon:'i_riposte',name:'Riposte',style:'melee',stir:1,cd:3,from:'The Rust Knight',short:'Block the next attack and answer it',desc:'The next attack against you is blocked completely, and you answer it with a double melee blow.',combo:'The answer counts as a melee hit: it snares with the Maul.'},
 echo:{icon:'i_echo',name:'Echo',stir:1,cd:2,from:'The Twin',short:'Repeat your last skill',desc:'Works in any style. Use the last skill you used again, straight away, whatever its cooldown.',combo:'Doubles up any other skill.'},
 snare:{icon:'i_snare',name:'Silk Snare',style:'ranged',stir:1,cd:2,from:'Mother Silk',short:'Snare it and strip its defenses',desc:'The foe is snared for three turns (every hit +3) and loses any veil or bracing.',combo:'A Toll on a snared foe stuns it.'},
 quake:{icon:'i_quake',name:'Quake',style:'magic',type:'earth',stir:2,cd:3,from:'Gorm',short:'breaks guards',desc:'Earth. Heavy damage that tears down bracing and thorns, doubled against a braced foe. Out in the world, it breaks rubble.',combo:'Doubled against a braced foe.'},
 dream:{icon:'i_moon',name:'Dream',desc:'Put a foe to sleep and act twice.'}
};
const SLOTS=4;
const FRAGTXT=[
 ['A shard of dream, caught in the thorns','A child\'s voice, from very far down: <i>"Sleep, little lake..."</i> The thorns were planted to keep this one in. Someone did not want it found.'],
 ['A shard of dream, on the Huntsman\'s isle','<i>"...you were Anath, before you were Oruun..."</i> So his name is not his name. The huntsman guarded this the way you guard a grave.'],
 ['A shard of dream, on the Stormcrow\'s ledge','<i>"...and the valley was yours to keep..."</i> From up here you can see how the whole valley curls around the lake like something asleep on its side.'],
 ['A shard of dream, among the coffins','<i>"...so we rang the bell and you lay down..."</i> The saint was ringing to keep him asleep. Not for the dead. For him.'],
 ['A shard of dream, in the glass','<i>"...and we gave you a smaller name, to fit a smaller sleep."</i> Oruun is a lullaby name. A name for a sleeper. Anath is the name of something awake.'],
 ['A shard of dream, where the echoes start','<i>"...sleep, Anath. Sleep while we keep you."</i> If you said that name to him, he would have to hear it. He would have to be what it names, even for a moment.']
];
const LOOT=[
 {text:'Under the reeds at the marsh\'s edge: a whetstone shard, still wet. +2 attack.',run(){S.atk+=2;}},
 {text:'A smuggler\'s box in the barley stubble. 40 gold.',run(){S.gold+=40;}},
 {text:'In a hollow log in the pinewood: a woodsman\'s flask, still corked, and his day\'s pay in a twist of cloth. +1 potion, 20 gold.',run(){S.potions++;S.gold+=20;}}, // v0.29 (review cleanup 6): no second pair of plain +1 move boots
 {text:'Wedged in a fallen hedge: a heartstone, warm as a hand. +10 max health.',run(){S.maxHp+=10;S.hp+=10;}},
 {text:'Behind the chapel, half buried: two potions, corked and cool.',run(){S.potions+=2;}},
 {text:'Under Mother Silk\'s dripping roof: a vest woven from her old thread.',run(){return gainItem('silkvest');}},
 {text:'A pilgrim\'s purse, long abandoned. 60 gold, and a glass bead with a pupil in it that follows you.',run(){S.gold+=60;return gainItem('wakeeye',false);}},
 {text:'Among the roots: a sliver of root-iron that takes an edge. +2 attack.',run(){S.atk+=2;}}
];
const QUESTS={
 moths:{name:'Moths at the mill',giver:'The miller',text:'"They come at dusk, straight for the flour, a few at a time. Be near Emberfall when it gets dark and stop three before they reach the mill. Every sack you save, I pay for."',mob:'raid',icon:'mothling',need:3,protect:1,pay:'up to 25 gold and flour for Emberfall',line:q=>q.st===1?'At dusk (18:00) stop 3 moths before they reach Emberfall: '+(q.n||0)+' stopped, '+(3-(q.lost||0))+' of 3 sacks left':'Protect the mill from the moths at dusk'}, // v0.75 (review 4 plan item 6): no longer "kill three": a protect (people.js millTurn)
 // v0.30 (review 2, plan item 3): no longer "kill three". Find: three glints in the reeds by the marsh road; search them, and the ring is in the second.
 bog:{name:'The washerwoman\'s ring',giver:'Greta the washerwoman',text:'"Something spat on my sheets on the marsh road and they blew into the reeds. My mother\'s ring was pinned in the corner of one. I cannot go in there, # . You can."',
  find:{spots:[[4,12],[7,17],[3,20]],where:'in the reeds of the marsh, a long walk north of Emberfall',step:'Search the reeds where her sheets blew'},need:2,pay:'2 potions and 15 gold',reward(){S.potions+=2;S.gold+=15;}},
 // v0.29 (review 2, plan item 3; review cleanup 6): no longer "kill three". Bring someone home: find Tam in the Thornwood and walk him back to Emberfall.
 // The old boots (+1 move) are now one of three things the woodcutter offers, and you choose. If you fall on the way, Tam runs back to his hiding place.
 thorn:{name:'The woodcutter\'s boy',giver:'The woodcutter',text:'"My boy Tam took the handcart into the Thornwood for kindling the night the hedge-things woke. He is alive: he shouts at them. He will not come out for me. He might for you."',
  home:{at:[30,18],who:'Tam',where:'deep in the Thornwood, far to the north-east',steps:['Find Tam in the Thornwood','Walk him home to Emberfall']},need:1,pay:'your choice: his old boots, the kindling, or his purse'},
 ghoul:{name:'The crypt will not stay shut',giver:'The sexton\'s widow',text:'"Something in the crypt under the chapel keeps knocking. Put three of them back down."',mob:'ghoul',need:3,choice:'widow',pay:'her husband\'s ring, or something else',line:q=>q.st===2?'The third one is waiting for your answer':'Put 3 Crypt ghouls back down'+(q.st===1?': '+q.n+' of 3':'')}, // v0.75 (review 4 plan item 6): the third one asks you to choose (people.js EVENTS.widow)
 silk:{name:'Webs in the wells',giver:'The innkeeper',text:'"Our well comes up full of thread. Something under it is breeding. Three, and I\'ll pay well."',mob:'silkling',need:3,pay:'45 gold',reward(){S.gold+=45;}},
 champ:{name:'The crowned ones',giver:'Old Teodor the trapper',text:'"Every brood has a crowned one: older, bigger, meaner. They hold the far corners and they never come back once they fall. Put down three and I\'ll give you my best."',mob:'champ',need:3,pay:'60 gold and 2 potions',reward(){S.gold+=60;S.potions+=2;}},
 // v0.14: one quest per class, taken from the start. Each tells a little of who you were before the dream came.
 bram:{cls:'warrior',name:'Thirty winters',giver:'Old Bram, who taught you the axe',text:'"The hedge-things walked out of the Thornwood and took my felling axe with them. I am too old to go after it. Put down three of them, north-east of here, and the axe is yours. It always liked you better."',mob:'thornling',need:3,pay:"Bram's felling axe (+2 melee)",
  reward(){return gainWeapon('felling','Old Bram ties a red rag round the haft. "Bring it back sharp."');}},
 hild:{cls:'ranger',name:'Aske\'s bow',giver:'Hild, the huntsman\'s widow',text:'"Aske went out after the moths that eat the lamplight and the moths came back without him. Three of them, for him. Then take his bow; it should not hang on a nail."',mob:'mothling',need:3,pay:"Aske's recurve (+2 ranged)",
  reward(){return gainWeapon('recurve','Hild does not watch you string it. "He would have liked you. He liked anyone who walked quietly."');}},
 orrin:{cls:'mage',name:'The cold kiln',giver:'Master Orrin at the kiln',text:'"Marsh water came up the drain the night the dream started and put my kiln out. Thirty years it never went out. Something in the reeds east of here is pushing the water. Kill three and I will fire you a proper rod."',mob:'bogspawn',need:3,pay:'the Kiln-heart rod (+2 magic)',
  reward(){return gainWeapon('kilnrod','The kiln breathes again. Orrin hands you the rod with tongs. "Do not hold it by that end."');}},
 // v0.18: Ysolde and the Emberlights. Everyone has it from the start; every Emberlight you light counts
 lamp:{all:true,name:'The last lamplighter',giver:'Ysolde, the last of the lamplighters',text:'"Forty years I lit those braziers, every dusk, lake shore to quarry. We were the Moth-Mother\'s once, before she turned: she gave us the coals. The night the god lay down they all went cold at once, and the guild went with them. I am too old for the hills. Light them again. Bring the first one back and you carry my lantern. Three, and you can have my coat. It knows the way."',mob:'light',need:3,pay:"Ysolde's lantern, then her coat (the Lamplighter's set)",
  mid:{at:1,run(){return gainItem('lantern',true)+' Ysolde\'s lantern comes with a boy from Emberfall at a run: "She says you\'re one of them now. Mind the wick."';}},
  reward(){return gainItem('lampcoat',true)+' Ysolde\'s coat smells of lamp oil and smoke. Wear coat and lantern together and the old flame goes with you: <span class="gold">Kindled</span>.';}},
 quarry:{name:'The quarrymen stopped coming home',giver:'A quarryman\'s daughter',text:'"Six of them went up to the old quarry. We hear them some nights, all saying the same thing a moment apart."',road:true,need:4,mob:'stonekin',
  steps:['Hear of it','Thin its brood: break 4 Stone-kin on the quarry terraces','Open its lair: take the chisel to the sealed slab at the top of the quarry','Face what is in the quarry']}
};
const EVENTS={
 walkers:{title:'Sleepwalkers in the orchard',text:'A dozen villagers shuffle between the apple trees, eyes shut, all walking toward the lake. Whatever Oruun is dreaming, they are in it.',
  opts:[
   {label:'Turn them around and walk them home',sub:'The Stir falls by 8. You lose 6 health.',cls:'w',run(){addStir(-8);S.hp=Math.max(1,S.hp-6);gainXp(6);return 'It takes half the night. The last of them wakes at her own door and asks why you look so tired.';}},
   {label:'Follow them and see what they are after',sub:'Find 25 gold. The Stir rises by 8.',cls:'k',run(){addStir(8);S.gold+=25;gainXp(6);return 'They stop at a dry well and start digging. There are old offerings down there. You take them before the dream notices.';}}]},
 whisper:{title:'The pilgrim on the stair',text:'A man kneels on the stair below the Gate, whispering one word over and over at the lake. Each time he says it, the water shivers.',
  opts:[
   {label:'Put a hand over his mouth',sub:'The Stir falls by 6.',cls:'w',run(){addStir(-6);gainXp(6);return 'He stops. He does not seem to know how long he has been there. The lake goes flat again. "There are twelve locks on that gate," he says. "One for each of his children."';}},
   {label:'Kneel beside him and learn the word',sub:'+2 attack for good. The Stir rises by 12.',cls:'k',run(){addStir(12);S.atk+=2;gainXp(6);return 'It is a short word. Saying it makes your teeth hum and your arm feel twice as strong. Something under the lake turns over.';}}]},
 spring:{title:'The dream spring',text:'Water runs uphill here, out of the stream and into a stone basin. It glows faintly. This is the god leaking.',
  opts:[
   {label:'Drink from the basin',sub:'Full heal and +5 max health. The Stir rises by 10.',cls:'k',run(){addStir(10);S.maxHp+=5;S.hp=S.maxHp;gainXp(6);return 'It tastes like a memory that belongs to someone much larger than you. Every ache is gone.';}},
   {label:'Pile stones over the spring',sub:'The Stir falls by 10.',cls:'w',run(){addStir(-10);gainXp(10);return 'The glow dims under the cairn. The water finds its way back down to the lake, where it belongs.';}}]}
};

let S={screen:'title'};
function fresh(){
  const s={screen:'map',hp:40,maxHp:40,atk:6,def:1,lvl:1,xp:0,gold:0,potions:2,stir:STIRR.start,prov:10,salv:0,bld:{wall:0,tower:0,granary:0,hall:0,forge:0},posts:[],guards:[],wmark:{},amark:'',homes:0,relics:{},marks:{},woke:false,move:5,turn:1,
  cls:null,diff:'standard',name:'',look:{sex:'f',skin:1,hair:1},aret:null,tal:[],tp:0,powers:[],equip:[],items:[],mats:{},brews:{},gear:{armour:null,talisman:null,back:null,ring1:null,ring2:null},weapons:['axe','bow','wand'],wield:{melee:'axe',ranged:'bow',magic:'wand'},style:'melee',
  loot:{},frags:{},flags:{nw:2},quests:{},kills:0,seen:{s:'0'.repeat(W*HH),d:'0'.repeat(W*HH)},
  mobs:SPAWN.map(([k,L,c,r],i)=>({k,L,c,r,hc:c,hr:r,alive:true,dead:0,once:!!EN[k].champ,born:1,tr:EN[k].champ?'':i===0?'':i===1?'swift':i===2?'hulking':['','shelled','frenzied','ember','','swift','hulking',''][(i*5+3)%8]})),
  L:'s',px:START[0],pz:START[1],prev:START.slice(),cleared:{0:true},lit:{},folk:{},dream:initDream(),c:null,notice:null,ev:null,scene:null,back:'map',end:null,wins:0,msg:''};
  Object.keys(QUESTS).forEach(k=>s.quests[k]={st:QUESTS[k].all?1:0,n:0});
  return s;
}
/* v0.67: a save from before the big map holds 33 x 33 tiles of what you have seen. Lay them into the middle of the new map; everything else keeps its numbers. */
function growSeen(d){if(!d||!d.seen)return;for(const L in d.seen){const a=d.seen[L];if(typeof a!=='string'||a.length===W*HH)continue;
  if(isArenaL(L)){d.seen[L]='1'.repeat(W*HH);continue;}const b=new Array(W*HH).fill('0');if(a.length===CORE*CORE)for(let k=0;k<a.length;k++)if(a[k]==='1')b[kAt(k%CORE,(k/CORE)|0)]='1';d.seen[L]=b.join('');}
  if(d.dream&&d.dream.length!==W*HH)d.dream='0'.repeat(W*HH); // refreshDream draws it again
  if(!d.c&&d.L==='s'&&SOLID.includes(tileAt('s',d.px,d.pz))){d.px=START[0];d.pz=START[1];d.prev=START.slice();}}
/* v0.81: a save from before the new world. What you did stays; you wake at the inn, monsters left standing in a wall or a lake are gone, and the new lands get theirs. */
function moveSave(d){if(!d||d.hp===undefined||!d.flags||d.flags.nw>=2)return;const was=d.flags.nw;d.flags.nw=2;if(d.mobs)SPAWN.forEach(([k,L,c,r])=>{if(isLand(L)&&!d.mobs.some(m=>m.L===L&&m.hc===c&&m.hr===r))d.mobs.push({k,L,c,r,hc:c,hr:r,alive:true,dead:0,once:false,born:1,tr:''});});if(was)return;if(!d.c){d.L='s';d.px=START[0];d.pz=START[1];d.prev=START.slice();d.aret=null;}
  if(d.guards)d.guards.forEach(g=>{g.c=VILLAGE[0];g.r=VILLAGE[1];});
  if(d.mobs){d.mobs=d.mobs.filter(m=>m.L!=='s'||!SOLID.includes(tileAt('s',m.c,m.r))&&siteAt('s',m.c,m.r)===undefined);SPAWN.forEach(([k,L,c,r])=>{if(L==='s'&&!inCore(c,r)&&!d.mobs.some(m=>m.L===L&&m.hc===c&&m.hr===r))d.mobs.push({k,L,c,r,hc:c,hr:r,alive:true,dead:0,once:false,born:1,tr:''});});}}
function fixSave(d){growSeen(d);moveSave(d);if(d&&d.hp!==undefined){if(!d.cls){d.cls='warrior';d.tal=['m1'];d.tp=Math.max(0,(d.lvl||1)-1);}if(!d.items)d.items=[];if(!d.gear)d.gear={armour:null,talisman:null,back:null,ring1:null,ring2:null};if(!d.mats)d.mats={};if(!d.brews)d.brews={};if(!d.diff)d.diff='standard';if(d.quests)Object.keys(QUESTS).forEach(k=>{if(!d.quests[k])d.quests[k]={st:QUESTS[k].all||QUESTS[k].cls&&QUESTS[k].cls===d.cls?1:0,n:QUESTS[k].all?Math.min(QUESTS[k].need-1,Object.keys(d.lit||{}).length):0};});if(d.quests&&d.quests.lamp&&d.quests.lamp.n>=1&&!d.items.includes('lantern'))d.items.push('lantern');(d.mobs||[]).forEach(m=>{if(m.tr===undefined){m.tr='';m.born=d.turn||1;}});
  if(d.ward!==undefined||d.tideAcc!==undefined){ // v0.20: the dream tide and the ward merge into the one Stir. Old seals now count against it, a worn ward adds to it
    const sl=SEALS.filter(i=>d.cleared&&d.cleared[i]).length;d.stir=Math.max(5,Math.min(90,Math.round(STIRR.start+sl*STIRR.seal+Math.max(0,100-(d.ward??100))*.5+Math.max(0,(d.stir||20)-20)*.3)));
    delete d.ward;delete d.tideAcc;if(d.prov===undefined){d.prov=10+sl*20;d.salv=sl*40;}if(d.woke)d.woke=false;}
  if(d.prov===undefined){d.prov=10;d.salv=0;}
  if(!d.bld)d.bld={wall:0,tower:0,granary:0}; // v0.21: Emberfall's buildings
  if(d.bld.hall===undefined)d.bld.hall=0;
  if(d.bld.forge===undefined){ // v0.26 (review cleanup 6): the plain whetstone, coat and boots are gone. Take their effect back off, hand the gold back, and leave the forge to be built
    d.bld.forge=0;const paidW=[0,30,80,160][d.wpn||0]||0,paidA=[0,25,70,140][d.arm||0]||0,paidB=(d.flags&&d.flags.boots)?60:0;
    d.atk-=2*(d.wpn||0);d.def-=(d.arm||0);if(d.flags&&d.flags.boots){d.move--;delete d.flags.boots;}
    d.gold=(d.gold||0)+paidW+paidA+paidB;delete d.wpn;delete d.arm;
    d.atk=Math.max(1,d.atk);d.def=Math.max(0,d.def);d.move=Math.max(3,d.move);}
  if(!d.wmark)d.wmark={};if(d.amark===undefined)d.amark='';if(!d.posts)d.posts=[];if(d.flags&&!d.flags.everlit){d.flags.everlit={};for(const k in d.lit||{})d.flags.everlit[k]=1;} // v0.25: the Lamp hall, lamplighters, lights lit once
  if(!d.folk)d.folk={}; // v0.27: the people on the map
  if(d.homes===undefined)d.homes=0; // v0.23: families come home
  if(!d.relics){d.relics={};SEALS.forEach(i=>{if(d.cleared&&d.cleared[i])d.relics[NODES[i].enemy]=true;});}if(!d.marks)d.marks={}; // v0.24: demigods already beaten leave their relics
  if(!d.guards){d.guards=[];for(let i=0;i<((d.bld&&d.bld.tower)||0);i++)d.guards.push({nm:GUARDN[i],c:VILLAGE[0],r:VILLAGE[1],up:true,w:0,kills:0});} // v0.22: the watch walks
  d.guards.forEach(g=>{if(!g.up){g.up=true;g.w=1;}else g.w=Math.min(g.w||0,1);}); // v0.31: a guard carried home in an older save is back on the watch with one wound
  if(d.brews&&d.brews.tonic){d.potions=(d.potions||0)+d.brews.tonic;delete d.brews.tonic;} // v0.21: tonics are potions now
  if(d.tal){for(const [x,e] of [['x1','b1'],['x2','g1'],['x3','s1']])if(d.tal.includes(x)&&!d.tal.includes(e))d.tal.push(e);d.tal=d.tal.filter(k=>TALENT[k]);} // v0.20: old hybrid talents become the bridges' switch notables, with their entry node
  {const o=S;S=d;try{refreshDream();}catch(e){}S=o;}
  if(!d.look)d.look={sex:'m',skin:1,hair:1};if(d.name===undefined)d.name=''; // v0.19: heroes from older saves get a default look
  if(d.flags)delete d.flags.scar; // v0.19: bosses always start fresh
  if(!d.c&&(d.aret||isArenaL(d.L))){const a=d.aret||{L:'s',px:NODES[0].c,pz:NODES[0].r};if(d.seen)for(const k in d.seen)if(isArenaL(k))delete d.seen[k];d.L=a.L;d.px=a.px;d.pz=a.pz;d.prev=[a.px,a.pz];d.aret=null;}}return d;}
/* ---------- v0.20 (the director, 28 Nov, answer 40): ONE clock, the Stir. How far the Nightmare has come, how close Oruun is to waking.
   0 to 100 in five named steps. Broken seals, every night, Nightmares at Emberfall's fences and unlit Emberlights raise it; Emberfall's
   Hearth pushes it back every dawn. At 100 Emberfall falls asleep. The old dream tide and the ward are gone: the dream on the map is
   simply where the Stir has reached (dreamReach), and every other effect hangs off the steps (STEPS). Design: emberfall-hearth.md. */
const STIRR={snuff:2,start:10,seal:6,night:5,nightUnlit:3,nightStep:2,fence:1,hearth:1,perLight:.25,wardstone:2,firstNm:20,every:[16,12,9,7,5],cap:[1,2,3,4,5]};
const STEPS=[{name:'Quiet',col:'#7fc8d8',say:'Oruun sleeps deep. The Nightmares are few.'},{name:'Restless',col:'#b8a0e0',say:'He turns in his sleep. More Nightmares climb out of the dream.'},
 {name:'Waking',col:'#dc84e6',say:'His children grow bolder: tougher broods, Nightmares more often.'},{name:'Rising',col:'#f06ab0',say:'The dream runs fast. Broods and demigods hit hard; Nightmares come every few hours.'},
 {name:'Oruun stirs',col:'#ff5a6a',say:'He is nearly awake. At 100 Emberfall falls asleep for good.'}];
const stepOf=v=>Math.max(0,Math.min(4,Math.floor((v===undefined?S.stir:v)/20)));
const band=()=>[0,0,1,1,2][stepOf()]; // what his children gain: nothing while Quiet or Restless, more from Waking and Rising on
function initDream(){const a=new Array(W*HH).fill('0');for(let r=-14;r<=-4;r++)for(let c=33;c<=47;c++){const t=mapAt('s',c,r);if(t!=='#'&&t!=='~')a[kAt(c,r)]='1';}return a.join('');}
const dreamAt=(c,r)=>!!S.dream&&S.dream[kAt(c,r)]==='1';
const dreamCount=()=>S.dream?S.dream.split('1').length-1:0;
const stepCost=(L,c,r)=>L==='s'&&dreamAt(c,r)&&!worn('emberheart')?2:1;
function safeTile(c,r){
  if((c-VILLAGE[0])**2+(r-VILLAGE[1])**2<=VILLAGE_SAFE*VILLAGE_SAFE+1)return true;
  return BEACONS.some(([bc,br],i)=>S.lit[i]&&(c-bc)**2+(r-br)**2<=beaconR(i)*beaconR(i)+1); // v0.25: a lamplighter's light reaches 1 tile further
}
const dreamable=(c,r)=>{const t=mapAt('s',c,r);return inMap(c,r)&&!!t&&t!=='#'&&t!=='~'&&t!=='F'&&!safeTile(c,r);};
let DD=null; // steps from the lake to every surface tile, walking over open ground (the dream's road toward Emberfall)
function dreamDist(){if(DD)return DD;DD=new Int16Array(W*HH).fill(999);const a=initDream(),q=[];
  for(let k=0;k<W*HH;k++)if(a[k]==='1'){DD[k]=0;q.push(k);}
  while(q.length){const k=q.shift(),c=kC(k),r=kR(k);for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]){const cc=c+x,rr=r+y,n=kAt(cc,rr);if(!inMap(cc,rr)||DD[n]<999)continue;const t=mapAt('s',cc,rr);if(t==='#'||t==='~'||t==='F')continue;DD[n]=DD[k]+1;q.push(n);}}
  return DD;}
const dreamReach=()=>Math.round(Math.min(100,S.stir)/100*(dreamDist()[kAt(VILLAGE[0],VILLAGE[1])]-VILLAGE_SAFE)); // at 100 the dream is at the fences
function refreshDream(){if(!S||!S.lit)return;const D=dreamDist(),R=dreamReach(),a=initDream().split('');
  for(let k=0;k<W*HH;k++){if(a[k]==='1')continue;const c=kC(k),r=kR(k);if(D[k]<=R&&dreamable(c,r))a[k]='1';}S.dream=a.join('');}
const villageThreat=()=>{const n=S.mobs.filter(m=>m.alive&&m.k==='nightmare'&&m.L==='s'&&Math.abs(m.c-VILLAGE[0])+Math.abs(m.r-VILLAGE[1])<=3).length;return {d:0,n};};
const unlit=()=>BEACONS.length-Object.keys(S.lit||{}).length;
// Emberfall's Hearth: how much Stir the village pushes back every dawn (a strength, not a second clock). Buildings add to it from the next step
const hearthParts=()=>{const p=[['Emberfall',STIRR.hearth]],l=Object.keys(S.lit||{}).length;for(const k in BUILD){const b=bld(k);if(b&&(k!=='tower'||manned()))p.push([k==='tower'?'The watch':BUILD[k].names[b-1],(k==='tower'?onWatch().length:b)*BUILD[k].hearth]);} /* v0.22: each guard on the watch adds 1 */if(l)p.push(['Lit Emberlights',Math.floor(l*STIRR.perLight)]);if(homes()>=4)p.push([homesLit()?'Lit homes':'Dark homes',homes()>>2]); /* v0.29 (answer 56): from Rising the windows go dark, but the homes still hold the Stir back */if(marksUp()>=MARKHEARTH)p.push(['Landmarks',Math.floor(marksUp()/MARKHEARTH)]);if(hasMark('cinder'))p.push(["Maudie's hearthstone",1]); /* v0.31 */if(worn('wardstone'))p.push(['Hearth wardstone',STIRR.wardstone]);return p.filter(x=>x[1]>0);}; // v0.24: each landmark adds 1
const hearth=()=>hearthParts().reduce((n,p)=>n+p[1],0);
const nightRise=()=>Math.max(1,Math.round(dif().tide*(STIRR.night+Math.floor(unlit()/STIRR.nightUnlit)+Math.floor(stepOf()/STIRR.nightStep)))-(worn('lullaby')?1:0)-(hasMark('skarn')?1:0)); // v0.31: the Stormcrow vane
const STIRLOG={};
function addStir(n,out,why){if(!n||S.end)return;const was=S.stir;if(window.NOFX)STIRLOG[why||'other']=(STIRLOG[why||'other']||0)+n;const ws=stepOf();S.stir=Math.max(0,Math.min(100,S.stir+n));refreshDream();const ns=stepOf();
  if(ns!==ws&&out){out.push('<b style="color:'+STEPS[ns].col+'">The Stir is '+STEPS[ns].name+'.</b> '+STEPS[ns].say);sfx(ns>ws?'stepup':'stepdown');S.flags&&(S.flags.stepAt=S.turn);}
  else if(ns!==ws)sfx(ns>ws?'stepup':'stepdown');
  if(S.stir>=100&&!S.end)S.end='fallen';}
function stirTurn(out){ // one hour of the Nightmare pressing on the valley
  const st=stepOf(),live=S.mobs.filter(m=>m.alive&&m.k==='nightmare').length;
  if(S.turn>=STIRR.firstNm&&S.turn%STIRR.every[st]===0&&live<STIRR.cap[st]){ // Nightmares climb out of the edge of the dream: more, more often, with every step
    const edge=[];for(let k=0;k<W*HH;k++){if(S.dream[k]!=='1')continue;const c=kC(k),r=kR(k);if(c>=32&&r<=-3||!passable('s',c,r)||mobAt('s',c,r)>=0||siteAt('s',c,r)!==undefined)continue;if(S.L==='s'&&Math.abs(c-S.px)+Math.abs(r-S.pz)<5)continue;
      if(!dreamAt(c-1,r)||!dreamAt(c+1,r)||!dreamAt(c,r-1)||!dreamAt(c,r+1))edge.push([c,r]);}
    if(edge.length){const [c,r]=edge[Math.floor(Math.random()*edge.length)];const tg=stepOf()>=2&&Math.random()<LIGHTSHARE?lightTarget(c,r):-1; /* v0.37 (answer 74): most march on Emberfall itself */S.mobs.push({k:'nightmare',L:'s',c,r,hc:c,hr:r,alive:true,dead:0,once:true,tgt:tg});out.push(tg>=0?'A Nightmare climbs out of the dream and turns toward the Emberlight at '+lightName(tg)+'.':'A Nightmare climbs out of the dream and turns toward Emberfall.');}
  }
  guardTurn(out); // v0.22: the watch walks the fields and fights
  hedgeTurn(out); // v0.24
  snuffTurn(out); // v0.25
  const th=villageThreat();
  if(th.n){const raw=Math.max(1,Math.round(th.n*STIRR.fence*dif().tide)),n=Math.max(0,raw-bld('wall')-(hasMark('gorm')?1:0));if(!n)out.push('A Nightmare claws at the '+(bld('wall')?BUILD.wall.names[bld('wall')-1].toLowerCase():'fences')+'. '+(hasMark('gorm')?'The roots hold.':'It holds.')); /* v0.31: the Root throne */else{addStir(n,out,'fence');out.push('<b>'+(th.n>1?th.n+' Nightmares are':'A Nightmare is')+' at Emberfall\'s fences: the Stir rises '+n+'.</b>');}}
  const h=hour();
  if(h===21){const n=nightRise();addStir(n,out,'night');out.push('<span class="stir">Night falls: the Stir rises '+n+'.</span>'+(hasMark('skarn')?' <span class="dim">The vane turned first (−1).</span>':''));sfx('night');}
  if(h===7){const l=Object.keys(S.lit||{}).length,gr=2*bld('granary')+(hasMark('hob')?3:0);if(l||gr)S.prov=(S.prov||0)+2*l+gr; /* v0.24: the Drowned well */
    guardDawn(out);postDawn(out);homeDawn(out); /* v0.25: the lamplighters eat */ // v0.23: then a family may come home. v0.22: the fields send food, the hurt are patched up, the watch eats, then the Hearth (with every guard back on the watch) pushes
    const fl=stirHeld(),hh=hearth(),n=Math.max(0,Math.min(hh,S.stir-fl));addStir(-n,out,'dawn');
    out.push('<span class="calm">Dawn: Emberfall holds back '+n+' Stir.</span>'+(n<hh?' <span class="stir">The broken seals hold it at '+fl+'.</span>':'')+(l||gr?' <span class="gold">'+(l?'The fields by your '+l+' Emberlight'+(l>1?'s':'')+' send':'Emberfall\'s stores take in')+' +'+(2*l+gr)+' Provisions.</span>':''));sfx(n<hh?'held':'dawn');}
}
function lightBeacon(i){
  if(S.lit[i])return false;const again=!!(S.flags.everlit||{})[i];(S.flags.everlit=S.flags.everlit||{})[i]=1;S.lit[i]=true;refreshDream();const [c,r]=BEACONS[i];deed('light',regionName('s',c,r));
  const healed=S.maxHp-S.hp;S.hp=S.maxHp;sfx('chest');
  const ql=[];if(!again)questKill('light',ql); // v0.25: a snuffed light lit again does not count twice
  notice(again?'The Emberlight again':'An Emberlight',(again?'The Nightmare left the brazier cold, but a spark still lives under the ash. You blow on it and it takes.':'You find the old brazier cold, and the coal at its heart still warm. It takes at the first breath.')+' The dream pulls back from the light like a hand from a stove, and it will not come within '+BEACON_SAFE+' tiles of it again.'+(healed?' The warmth mends you: full health.':'')+' Nightmares keep out of its light; the ones marching on Emberfall only skirt its edge.<br><br><span class="gold">Emberlights lit: '+Object.keys(S.lit).length+' of '+BEACONS.length+'.</span> <span class="calm">Emberfall now holds back '+hearth()+' Stir each dawn, and the fields here can be farmed again: +2 Provisions every dawn.</span>'+(ql.length?'<br><br>'+ql.join('<br>'):''),'map');
  return true;
}
const beaconAt=(L,c,r)=>L==='s'?BEACONS.findIndex(b=>b[0]===c&&b[1]===r):-1;
// v0.20: the village's two stores (emberfall-hearth.md). Beating things pays Emberfall in Provisions (food) and Salvage (timber, iron and stone)
function haul(p,s,chips){if(!p&&!s)return;S.prov=(S.prov||0)+p;S.salv=(S.salv||0)+s;if(chips){if(s)chips.push(['i_salv','+'+s+' Salvage',S.salv+' in Emberfall','v']);if(p)chips.push(['i_prov','+'+p+' Provisions',S.prov+' in Emberfall','v']);}}
/* v0.21 (emberfall-hearth.md step 2): Emberfall's buildings. Salvage and Provisions raise them in the Hearth panel; each level adds
   to the Hearth (the Stir pushed back every dawn) and does one job you can see on the map. Palisade: a Nightmare at the fences raises
   the Stir 1 less an hour per level. Watchtower: the watch shoots Nightmares that come within 4 tiles (3 hits per level an hour
   brings one down) and eats 1 Provision per level each dawn (unfed, it stands empty). Granary: +2 Provisions each dawn per level. */
const BUILD={
 wall:{names:['Palisade','Stone wall'],icon:'i_wall',hearth:1,cost:[[30,0],[70,10]],desc:['Stakes round the fields. A Nightmare at the fences raises the Stir 1 less each hour.','Quarry stone over the stakes. Nightmares at the fences raise the Stir 2 less each hour.']},
 tower:{names:['Watchtower','Watchtower II','Watchtower III'],icon:'i_tower',hearth:1,cost:[[35,5],[55,10],[85,15]],desc:['One guard walks the fields with a spear and a lantern, and goes for Nightmares near Emberfall. Militia: 2 wounds and they fall. Eats 1 Provision a dawn.','A second guard, and the watch train as Spearmen: 3 wounds each. Two eat 2 Provisions a dawn.','A third guard, and the watch are Wardens: 4 wounds each. Three eat 3 Provisions a dawn.']},
 granary:{names:['Granary','Great granary'],icon:'i_granary',hearth:1,cost:[[20,10],[50,20]],desc:['People come back to the fields: +2 Provisions every dawn.','The barns are full again: +4 Provisions every dawn.']},
 // v0.25 (emberfall-hearth.md step 6): Ysolde's guild comes back. Post a lamplighter at a lit Emberlight: Nightmares cannot snuff it, and its light reaches a tile further
 hall:{names:['Lamp hall','Great lamp hall'],icon:'i_hall',hearth:1,cost:[[40,15],[70,25]],desc:['Ysolde\'s guild comes back. Post lamplighters at 2 lit Emberlights: Nightmares cannot snuff them, and their light reaches 1 tile further. Each eats 1 Provision a dawn.','Four lamplighters out at the Emberlights.']},
 // v0.26 (emberfall-hearth.md step 7, review cleanup 6): the forge. It takes over from the old flat whetstone, coat and boots: Benna works marks you choose (paid in gold since v0.29), and her stock grows with it
 forge:{names:['Forge','Great forge','Master forge'],icon:'i_forge',hearth:1,cost:[[25,5],[70,20],[115,30]],desc:['Benna gets her own fire back. She will work a mark into any weapon you carry and one into your armour: your choice of three each, for Salvage, changed whenever you like.','Her rare shelf opens: the bridge-class gear at two thirds the gold.','Benna\'s best: two Epic pieces on the shelf, and every mark costs half the gold.']}
};
const BLDAT={"tower": [[3, 33]], "granary": [[-8, 40]], "wall": [[-1, 35], [13, 43], [-7, 47], [9, 47]], "hall": [[-7, 39]], "forge": [[9, 39]]}; // where each building stands on the map (solid once built)
const bld=k=>(S.bld&&S.bld[k])||0;
/* v0.23 (emberfall-hearth.md step 4): the village you can see. Families come home. At dawn, if Emberfall is safe enough for one more
   household (1, +2 per granary level, +1 per wall and tower level, at most 8) and the stores hold 12 Provisions, a family comes back:
   a house goes up round the fields, its windows lit at night. Every four lit homes add 1 to the Hearth. When the Stir is Rising or worse
   the windows go dark: dark homes add nothing, and the square empties. Villagers walk the square by day; a cart stands by the gate for a
   day after each seal breaks. S.homes is how many families are back. */
const HOMEAT=[[5, 36], [10, 36], [12, 40], [-3, 46], [1, 47], [-7, 37], [-1, 33], [11, 44]]; // checked: no house ever cuts a path
const FAMILY=[['The Ferrows','by the west fence'],['Old Mother Quill','by the granary'],['The Ashbys','under the mill road'],['The Tamms','by the east stakes'],['The Lantry twins','at the top of the lane'],['Pell\'s cousins','by the old stair'],['The Brewers','at the barley edge'],['The Hollins','at the far corner']];
const HOMECOST=12;
const homes=()=>S.homes||0;
const homeCap=()=>Math.min(HOMEAT.length,1+2*bld('granary')+bld('wall')+bld('tower'));
const homesLit=()=>stepOf()<3;
const homeBlock=(c,r)=>{for(let i=0;i<homes();i++)if(HOMEAT[i][0]===c&&HOMEAT[i][1]===r)return true;return false;};
function homeDawn(out){if(homes()>=homeCap()||(S.prov||0)<HOMECOST||!homesLit())return;
  const i=homes(),[c,r]=HOMEAT[i];if(S.L==='s'&&S.px===c&&S.pz===r)return;if(S.mobs.some(m=>m.alive&&m.L==='s'&&m.c===c&&m.r===r))return;
  S.prov-=HOMECOST;S.homes=i+1;deed('home',FAMILY[i][0]);sfx('build');
  out.push('<span class="gold">'+FAMILY[i][0]+(/^(The|Pell)/.test(FAMILY[i][0])?' come':' comes')+' home to a house '+FAMILY[i][1]+' (−'+HOMECOST+' Provisions).</span>');}
/* v0.26 (emberfall-hearth.md step 7, review cleanup 6): FORGE MARKS. The plain +1 whetstone, coat and boots are gone. In their place
   Benna works a mark into a weapon (one each, your choice of three) and one into your armour, paid in gold (v0.29), changeable whenever you
   like. Each mark is a real choice, not a step on a ladder: Keen is the biggest number, Weighted and Banked trade a point of attack for
   a rule you can play around. S.wmark {weaponKey:markKey}; S.amark the one armour mark. Every mark shows a tag in the fight and a sound. */
const WMARK={
 keen:{name:'Keen',icon:'i_mkeen',atk:4,desc:'+4 attack with this weapon.',say:'A long edge, taken back three times.'},
 weighted:{name:'Weighted',icon:'i_mweight',atk:2,desc:'+2 attack, and every hit staggers: the foe moves 1 tile less on its next turn.',say:'Lead run into the head. It lands like a dropped anvil.'},
 banked:{name:'Banked',icon:'i_mbank',atk:2,desc:'+2 attack, and your first blow in every fight is an Opening (+50%).',say:'A coal of her forge sits in the haft, and wakes once a fight.'}
};
const AMARK={
 riveted:{name:'Riveted',icon:'i_mriv',def:3,desc:'+3 defense.',say:'Plates over the weak places, hammered cold.'},
 quilted:{name:'Quilted',icon:'i_mquilt',hp:15,desc:'+15 max health.',say:'Wool and horsehair, quilted in. You can take one more.'},
 light:{name:'Light',icon:'i_mlight',def:1,move:1,desc:'+1 defense, and you walk 1 tile further every turn.',say:'Everything heavy cut away. You move like a courier again.'}
};
const MARKGOLD=()=>bld('forge')>=3?15:30; // v0.29 (answer 54): forge marks are paid in GOLD; Salvage is for the village only. The Master forge halves the price
const marksOn=()=>Object.keys(S.wmark||{}).filter(k=>S.weapons.includes(k)&&WMARK[(S.wmark||{})[k]]).length+(AMARK[S.amark]?1:0);
const wmarkOf=k=>(S.wmark||{})[k]||'';
const wmAtk=w=>{const m=WMARK[wmarkOf(keyOfWpn(w))];return m?m.atk:0;};
const keyOfWpn=w=>Object.keys(WPN).find(k=>WPN[k]===w)||'';
function setWMark(k,m){ // mark a weapon you carry
  if(!bld('forge')||!S.weapons.includes(k)||!WMARK[m])return false;
  const cost=MARKGOLD();if(wmarkOf(k)===m||S.gold<cost)return false;
  S.gold-=cost;S.wmark=S.wmark||{};S.wmark[k]=m;return true;}
function setAMark(m){ // one mark on what you wear
  if(!bld('forge')||!AMARK[m]||S.amark===m)return false;
  const cost=MARKGOLD();if(S.gold<cost)return false;
  S.gold-=cost;const o=AMARK[S.amark];if(o){S.def-=o.def||0;S.maxHp-=o.hp||0;S.hp=Math.max(1,Math.min(S.hp,S.maxHp));S.move-=o.move||0;}
  const N=AMARK[m];S.amark=m;S.def+=N.def||0;if(N.hp){S.maxHp+=N.hp;S.hp+=N.hp;}S.move+=N.move||0;return true;}
const shrineCost=()=>20+10*((S.flags&&S.flags.offer)||0); // v0.21: the lake asks more each time, so gold cannot buy the village's race
/* v0.22 (emberfall-hearth.md step 3): the watch walks. Every Watchtower level posts one guard, an Emberfall local with a spear and a
   lantern, who walks a ring round the fields. A guard goes for the nearest Nightmare within 6 tiles of Emberfall (2 tiles an hour),
   strikes it once an hour from beside it (three blows bring one down) and may be wounded back (three wounds and the guard is carried
   home). At dawn Wenna patches the hurt up for 3 Provisions each, then every guard on the watch eats 1. No food: the watch goes home.
   Each guard on the watch adds 1 to the Hearth. S.guards [{nm,c,r,up,w,kills,p}]; S.gfx passes the clashes to the map for sparks. */
const GUARD={reach:6,step:2,hits:3,bite:.3,recruit:5}; // v0.31: hp and mend gone (tiers and dawn dressing replace them)
/* v0.31 (answers 52, 65): guards can die. The Watchtower's level is the watch's tier: a guard takes 1 + tier wounds before falling for good
   (2, 3, 4; the old knight's post adds one). Wenna dresses one wound each dawn (Mother Silk's spindle: all of them). A fallen guard's post
   stands empty until you pay GUARD.recruit Provisions in the Hearth panel; someone from the village takes up the spear at once. */
const GTIER=['','Militia','Spearmen','Wardens'];
const gTier=()=>Math.min(3,bld('tower'));
const gHp=()=>1+gTier()+(hasMark('rust')?1:0);
const GUARDN=['Tamsin','Dunn','Oswy','Mara','Pip','Hale','Nell','Corin','Wil','Brannoc','Ada','Fen'];
const GUARDW={Tamsin:'the miller\'s girl, who swore she would pay the moths back',Dunn:'a quarryman who came home alone',Oswy:'Pell\'s eldest, who eats on duty',
 Mara:'a washerwoman with a heron\'s patience',Pip:'the smallest one, who sees furthest',Hale:'an old soldier who knows the spear too well',Nell:'Hild\'s niece, who walks very quietly',Corin:'a boy from the ford farms who will not sleep',
 Wil:'the cooper\'s son, who whistles so the Nightmares know where he is',Brannoc:'a shepherd who counts everything twice',Ada:'Pell\'s youngest, who wanted this more than anyone',Fen:'a reed-cutter with long arms and no patience'}; // v0.31: new hands for empty posts
let GRING=null;
const gring=()=>{if(GRING)return GRING;const [vc,vr]=VILLAGE,o=[];for(let r=vr-3;r<=vr+3;r++)for(let c=vc-3;c<=vc+3;c++){if(Math.max(Math.abs(c-vc),Math.abs(r-vr))!==3)continue;const t=tileAt('s',c,r);if(SOLID.includes(t)||'vG^'.includes(t))continue;o.push([c,r]);}
  o.sort((a,b)=>Math.atan2(a[1]-vr,a[0]-vc)-Math.atan2(b[1]-vr,b[0]-vc));return GRING=o;};
const guards=()=>S.guards||[];
const onWatch=()=>guards().filter(g=>g.up);
const manned=()=>bld('tower')>0&&!(S.flags&&S.flags.unfed)&&onWatch().length>0;
const newGuard=()=>{const fell=(S.flags&&S.flags.fallen)||[],nm=GUARDN.find(n=>!S.guards.some(g=>g.nm===n)&&!fell.includes(n))||GUARDN.find(n=>!S.guards.some(g=>g.nm===n))||'Guard';S.guards.push({nm,c:VILLAGE[0],r:VILLAGE[1],up:true,w:0,kills:0});return nm;};
function postGuards(){S.guards=S.guards||[];while(S.guards.length+emptyPosts()<bld('tower'))newGuard();} // v0.31: a fallen guard's post stays empty until you pay for a new one
const emptyPosts=()=>(S.flags&&S.flags.empty)||0;
const canRecruit=()=>emptyPosts()>0&&(S.prov||0)>=GUARD.recruit;
function recruit(){if(!canRecruit())return false;S.prov-=GUARD.recruit;S.flags.empty--;const nm=newGuard();deed('recruit',nm);return nm;}
function gstep(g,tc,tr,steps,occ,adj){ // walk a guard up to `steps` tiles toward (tc,tr), or to beside it, keeping near Emberfall
  const ok=(c,r)=>mdist(c,r,VILLAGE[0],VILLAGE[1])<=GUARD.reach+1&&passable('s',c,r)&&!'vG^'.includes(tileAt('s',c,r))&&siteAt('s',c,r)===undefined&&!occ.has(kAt(c,r));
  const st=kAt(g.c,g.r),prev={},q=[st];prev[st]=-1;let goal=-1;
  while(q.length){const k=q.shift(),c=kC(k),r=kR(k);if(adj?mdist(c,r,tc,tr)===1:(c===tc&&r===tr)){goal=k;break;}
    for(const [a,b] of DIRS4){const cc=c+a,rr=r+b,n=kAt(cc,rr);if(n in prev||!ok(cc,rr))continue;prev[n]=k;q.push(n);}}
  if(goal<0||goal===st)return;const path=[];for(let k=goal;k!==st;k=prev[k])path.unshift(k);const k=path[Math.min(steps,path.length)-1];g.c=kC(k);g.r=kR(k);}
function guardTurn(out){
  if(!manned())return;
  const nms=S.mobs.filter(m=>m.alive&&m.k==='nightmare'&&m.L==='s'&&mdist(m.c,m.r,VILLAGE[0],VILLAGE[1])<=GUARD.reach);
  watchCall(nms,out); // v0.37 (answer 74)
  const occ=new Set(S.mobs.filter(m=>m.alive&&m.L==='s').map(m=>kAt(m.c,m.r)));if(S.L==='s')occ.add(kAt(S.px,S.pz));onWatch().forEach(g=>occ.add(kAt(g.c,g.r)));
  onWatch().forEach((g,i)=>{
    let t=null,bd=99;nms.forEach(m=>{if(!m.alive)return;const d=mdist(g.c,g.r,m.c,m.r);if(d<bd){bd=d;t=m;}});
    occ.delete(kAt(g.c,g.r));
    if(t&&bd>1){gstep(g,t.c,t.r,GUARD.step,occ,1);bd=mdist(g.c,g.r,t.c,t.r);}
    else if(!t){const R=gring();if(R.length){if(g.p===undefined)g.p=(i*Math.floor(R.length/3))%R.length;if(g.c===R[g.p][0]&&g.r===R[g.p][1])g.p=(g.p+1)%R.length;gstep(g,R[g.p][0],R[g.p][1],1,occ,0);}}
    occ.add(kAt(g.c,g.r));
    if(!t||bd!==1)return;
    t.wh=(t.wh||0)+(hasMark('aldous')&&night()?2:1);const kill=t.wh>=guardHits(); /* v0.24: the Moth lantern and the Bell tower */(S.gfx=S.gfx||[]).push({k:kill?'kill':'clash',c:g.c,r:g.r,tc:t.c,tr:t.r,gi:S.guards.indexOf(g)});
    if(kill){t.alive=false;t.dead=S.turn;g.kills=(g.kills||0)+1;S.flags.watchKills=(S.flags.watchKills||0)+1;deed('watch',g.nm);const d=dirFrom(t.c,t.r);out.push('<span class="gold">'+g.nm+' of the watch spears a Nightmare'+(d?' in the '+d+' fields':' at the fences')+'.</span>');}
    else if(Math.random()<GUARD.bite){g.w=(g.w||0)+1;(S.gfx=S.gfx||[]).push({k:g.w>=gHp()?'fell':'wound',c:g.c,r:g.r,tc:t.c,tr:t.r,gi:S.guards.indexOf(g),nm:g.nm});
      if(g.w>=gHp()){g.dead=true;S.flags.fallen=(S.flags.fallen||[]).concat(g.nm);S.flags.empty=emptyPosts()+1;S.flags.guardsLost=(S.flags.guardsLost||0)+1;deed('guardfell',g.nm);out.push('<b class="bad">'+g.nm+' of the watch falls to a Nightmare.</b> The post stands empty: post a new guard in Emberfall ('+GUARD.recruit+' Provisions).');sfx('guardfall');}
      else out.push('<span class="bad">'+g.nm+' is wounded ('+g.w+' of '+gHp()+').</span>');}
  });
  S.guards=S.guards.filter(g=>!g.dead);
}
/* v0.25 (emberfall-hearth.md step 6): lamplighters and snuffed lights. From Waking on, half the Nightmares that climb out of the dream go for the
   nearest lit Emberlight nobody guards. One standing at the edge of its light makes it gutter (shown on the map, a warning in the log and on
   the Emberfall pill); after two hours of guttering it goes out: the Stir rises 2, the dream comes back, and you can light it again by walking
   to it. The Lamp hall lets you post lamplighters at lit Emberlights (2 per level, chosen in the Hearth panel): a guarded light cannot be
   snuffed and keeps Nightmares one tile further off. Each lamplighter eats 1 Provision a dawn; unfed, they come home. S.posts: beacon indexes. */
const SNUFFR=(BEACON_SAFE+1)**2+1,GUTTER=2;
const LIGHTN=['the Crossing','the Gate road','Reed Marsh','Sunken Chapel','the Rustfield','Thornwood','the Orchard','Pinewood'],lightName=i=>LIGHTN[i]||regionName('s',BEACONS[i][0],BEACONS[i][1]); // v0.25: every Emberlight has its own name
const postCap=()=>2*bld('hall');
const posted=i=>!!S.posts&&S.posts.includes(i)&&!!S.lit&&!!S.lit[i]&&bld('hall')>0&&!(S.flags&&S.flags.pUnfed);
const beaconR=i=>BEACON_SAFE+(posted(i)?1:0);
const lightTarget=(c,r)=>{let b=-1,bd=1e9;BEACONS.forEach(([bc,br],i)=>{if(!S.lit[i]||posted(i))return;const d=Math.abs(bc-c)+Math.abs(br-r);if(d<bd){bd=d;b=i;}});return b;};
function togglePost(i){S.posts=S.posts||[];const j=S.posts.indexOf(i);if(j>=0){S.posts.splice(j,1);return true;}if(!S.lit[i]||!bld('hall')||S.posts.filter(k=>S.lit[k]).length>=postCap())return false;S.posts=S.posts.filter(k=>S.lit[k]);S.posts.push(i);deed('post',lightName(i));return true;}
function snuffTurn(out){S.gutter=S.gutter||{};
  BEACONS.forEach(([bc,br],i)=>{if(!S.lit[i]||posted(i)||stepOf()<2){delete S.gutter[i];return;}
    const sn=S.mobs.find(m=>m.alive&&m.k==='nightmare'&&m.L==='s'&&m.tgt===i&&(m.c-bc)**2+(m.r-br)**2<=SNUFFR); /* v0.37: only the one sent for this light snuffs it; marchers pass by */if(!sn){delete S.gutter[i];return;}
    const where=lightName(i);S.gutter[i]=(S.gutter[i]||0)+1;
    if(S.gutter[i]<=GUTTER+(hasMark('twin')?1:0)){ /* v0.31: the Echo stone calls the lamplighters */if(S.gutter[i]===1){out.push('<span class="bad">The Emberlight at '+where+' gutters: a Nightmare is at the edge of its light.</span>'+(hasMark('twin')?' <span class="dim">The echo stone buys it an hour.</span>':''));sfx('gutter');}return;}
    delete S.gutter[i];delete S.lit[i];sn.alive=false;sn.dead=S.turn;refreshDream(); /* it drinks the light and is gone */deed('snuff',where);S.flags.snuffed=(S.flags.snuffed||0)+1;addStir(STIRR.snuff,out,'snuff');
    out.push('<b class="bad">A Nightmare drinks the Emberlight at '+where+' and is gone: the Stir rises '+STIRR.snuff+'.</b> Walk there to light it again.');sfx('snuff');});}
function postDawn(out){const n=(S.posts||[]).filter(i=>S.lit[i]).length;if(!n||!bld('hall'))return;const was=!!S.flags.pUnfed;
  if((S.prov||0)>=n){S.prov-=n;S.flags.pUnfed=false;if(was)out.push('<span class="gold">The lamplighters are fed and back at their lights.</span>');}
  else{S.flags.pUnfed=true;out.push('<span class="bad">No Provisions for the lamplighters: they come home, and the lights stand unguarded.</span>');}}
function guardDawn(out){const t=bld('tower');if(!t)return;postGuards();
  const hurt=S.guards.filter(g=>g.w>0);hurt.forEach(g=>{g.w=hasMark('silk')?0:g.w-1;g.up=true;}); // v0.31: Wenna dresses one wound a night; the Silk spindle's weavers bind them all
  if(hurt.length)out.push('<span class="gold">Wenna dresses '+hurt.map(g=>g.nm).join(' and ')+(hasMark('silk')?': the weavers\' bandages close every wound.':': one wound each.')+'</span>');
  const n=onWatch().length,was=!!S.flags.unfed;
  if(!n)return;if((S.prov||0)>=n){S.prov-=n;S.flags.unfed=false;if(was)out.push('<span class="gold">The watch is fed and back in the fields.</span>');}
  else{S.flags.unfed=true;out.push('<span class="bad">No Provisions for the watch: the guards stay home today.</span>');}}
/* v0.24 (emberfall-hearth.md step 5): seal relics and landmarks; the full rules are in emberfall-hearth.md and the game bible. */
const MARK={
 vessa:{relic:"Vessa's last lamp",name:'Moth lantern',spr:'lamp',at:[-1, 40],job:'Its light finds Nightmares at the fences: the watch brings one down in 2 blows, not 3.',lore:'Before she turned, Vessa gave the lamplighters their coals. The lantern still lights itself at dusk, and the moths keep a polite distance.'},
 hob:{relic:"Hob's well-stone",name:'Drowned well',spr:'well',at:[4, 41],job:'Clean water for the fields: +3 Provisions every dawn.',lore:'Hob dug the first well in Emberfall, the story goes, then fell in and decided he liked it down there. The water tastes faintly of apology.'},
 brakka:{relic:"Brakka's heart-thorn",name:'Thorn hedge',spr:'hedge',at:[-4, 44],job:'A Nightmare at the fences is torn by the hedge every hour: three tears bring it down.',lore:'Brakka planted the first hedges round these fields, when wolves were the worst thing in the valley. The new one grew overnight and will not let the goat through.'},
 aldous:{relic:"Aldous's clapper",name:'Bell tower',spr:'belltower',at:[-1, 37],job:'At night every guard on the watch strikes twice.',lore:'Aldous rang for weddings once, before he rang for the god. The children ring the new bell every dusk, badly, and the watch walks out to it.'},
 cinder:{relic:"Cinder's first coal",name:"Maudie's hearthstone",spr:'mark_cinder',at:[5, 45],job:'Warm ovens all night: Emberfall holds back 1 more Stir every dawn.',lore:'Maudie Cinder kept every oven in Emberfall lit for a hundred winters. The bakers leave a crust on her stone, and it is always gone by morning.'},
 skarn:{relic:'A storm feather',name:'Stormcrow vane',spr:'mark_skarn',at:[12, 36],job:'It turns before the dark does: the Stir rises 1 less at nightfall.',lore:'Skarn used to tell the farmers when to cut the hay. The vane still turns before the rain does, and nobody argues with it.'},
 rust:{relic:"The Rust Knight's helm",name:"The old knight's post",spr:'mark_rust',at:[-2, 37],job:'The watch touch the helm: every guard takes 1 more wound before falling.',lore:'He stood guard for a war nobody remembers. The watch touch the helm on their way out, and on their way back.'},
 corve:{relic:"Corve's arrowhead",name:"Huntsman's stone",spr:'mark_corve',at:[5, 39],job:'The hunters follow you out: +1 Provisions for every brood monster you bring down.',lore:'Corve taught Emberfall to hunt, and then when to stop. The stone marks how far into the fields the deer may come.'},
 twin:{relic:'An echo stone',name:'Echo stone',spr:'mark_twin',at:[5, 43],job:'It calls the lamplighters: a guttering Emberlight holds 1 hour longer.',lore:'Speak to the stone and it answers a moment late, in your own voice. The children ask it whether # will come home. It always says yes.'},
 silk:{relic:"Mother Silk's spindle",name:'Silk spindle',spr:'mark_silk',at:[-2, 39],job:'The weavers bandage the watch: every wound closes at dawn, not just one.',lore:'Every shawl in the valley started on her spindle, long before the wells. The weavers touch it for luck and then wash their hands.'},
 gorm:{relic:'A root-crown shard',name:'Root throne',spr:'mark_gorm',at:[-6, 40],job:'Roots hold the fences: a Nightmare there raises the Stir 1 less.',lore:'Gorm held the soil together through the flood year. The old men sit on his throne in the evenings and argue about it.'},
 nhal:{relic:'A glass tear',name:'Glass font',spr:'mark_nhal',at:[2, 39],job:'Wenna fills your flasks at the font: potions heal 5 more.',lore:'Nhal showed people their faces before there were mirrors. The font still does, slightly wrong, and everyone looks kinder in it.'}
};
const MARKCOST=[20,15],MARKHEARTH=2; // every two landmarks add 1 to the Hearth
const hasMark=k=>!!(S.marks&&S.marks[k]);
const marksUp=()=>Object.keys(MARK).filter(hasMark).length;
const markLore=k=>MARK[k].lore.replace('#',S.name||'the one with the lantern');
const canRaise=k=>!!MARK[k]&&!!S.relics&&S.relics[k]&&!hasMark(k)&&(S.salv||0)>=MARKCOST[0]&&(S.prov||0)>=MARKCOST[1];
function raiseMark(k){if(!canRaise(k))return false;S.salv-=MARKCOST[0];S.prov-=MARKCOST[1];S.marks=S.marks||{};S.marks[k]=true;deed('mark',k);return true;}
const guardHits=()=>hasMark('vessa')?GUARD.hits-1:GUARD.hits;
function hedgeTurn(out){if(!hasMark('brakka'))return; // v0.24: the Thorn hedge tears at Nightmares by the fences
  S.mobs.forEach(t=>{if(!t.alive||t.k!=='nightmare'||t.L!=='s'||mdist(t.c,t.r,VILLAGE[0],VILLAGE[1])>3)return;t.wh=(t.wh||0)+1;const kill=t.wh>=GUARD.hits;(S.gfx=S.gfx||[]).push({k:kill?'kill':'clash',c:t.c,r:t.r,tc:t.c,tr:t.r,gi:-1,hedge:1});
    if(kill){t.alive=false;t.dead=S.turn;S.flags.watchKills=(S.flags.watchKills||0)+1;out.push('<span class="gold">The thorn hedge tears a Nightmare apart at the fences.</span>');}});}
const bldCost=k=>BUILD[k].cost[bld(k)]||null;
const canBuild=k=>{const c=BUILD[k]&&bldCost(k);return !!c&&(S.salv||0)>=c[0]&&(S.prov||0)>=c[1];};
function buildIt(k){if(!canBuild(k))return false;const c=bldCost(k);S.salv-=c[0];S.prov-=c[1];S.bld=S.bld||{};S.bld[k]=bld(k)+1;if(k==='tower')postGuards();deed('build',BUILD[k].names[bld(k)-1]);return true;}
const bldBlock=(c,r)=>{if(!S.bld)return false;for(const k in BLDAT)if(S.bld[k]&&BLDAT[k].some(p=>p[0]===c&&p[1]===r))return true;return false;};
const need=()=>8+6*S.lvl;
const has=p=>S.powers.includes(p);
const pot=()=>(1+.08*(stepOf()+1))*(worn('wakeeye')?1.2:1)*(1+potBonus());
const potHeal=()=>(worn('r_tide')?30:20)+(hasMark('nhal')?5:0); // v0.31: the Glass font
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const sealsDone=()=>SEALS.filter(i=>S.cleared[i]).length;
const fragsFound=()=>Object.keys(S.frags||{}).length;
function gainXp(n){S.xp+=n;while(S.xp>=need()){S.xp-=need();S.lvl++;S.maxHp+=4;if(S.lvl%2)S.atk+=1;S.hp=S.maxHp;S.tp=(S.tp||0)+1;}} // v0.12: talents carry part of the growth
function notice(title,body,then){S.notice={title,body,then};S.screen='notice';}

/* ---------- time: every move you make is one hour, and then the world takes its turn ---------- */
const hour=()=>(7+S.turn)%24;
const night=()=>{const h=hour();return h>=21||h<5;};
const dayPart=()=>{const h=hour();return h<5?'Night':h<7?'Dawn':h<12?'Morning':h<17?'Afternoon':h<21?'Evening':'Night';};
const dayNum=()=>1+Math.floor((7+S.turn)/24);
const light=()=>{const h=hour();if(h>=8&&h<=17)return 1;if(h>=21||h<=4)return .45;return h<8?.45+.55*(h-4)/4:1-.55*(h-17)/4;};

/* ---------- combat ---------- */
let FXQ=[],fxT=0,busy=false;
const fx=(type,who,val)=>FXQ.push({t:fxT,type,who,val,hp:S.hp,fhp:S.c?S.c.hp:0,fmax:S.c?S.c.maxHp:1});
const PHASE=[null,{style:'magic',pat:['hit','sleep','heavy','hit']},{style:'melee',pat:['briar','heavy','riposte','charge','toll','echo']},
 {style:'ranged',pat:['pin','undertow','storm','web','hit']},{style:'magic',pat:['veil','kindle','quake','prism','heavy']}];
const PHASENAME=['','','his children of the blade','his children of the bow and the spit','his children of the spell'];
function startFight(key,node,mob,charge){
  if(S.mobs)S.mobs.forEach(m=>{if(m.kid)m.alive=false;}); // v0.60's lake children, gone since v0.61
  const e=EN[key],bonus=e.boss?0:e.mob?[0,1,2][band()]:[0,2,3][band()];
  const grow=e.boss||(e.mob&&!e.champ)?0:sealsDone();
  // v0.08: demigods hit harder (+1 for the first, up to +3 from the third) and grow faster with every broken seal
  let hp=e.boss?e.hp:Math.round(e.hp*[1,1.15,1.3][band()]*(1+(e.champ?.07:.22)*grow)),atk=e.atk+bonus+(e.mob||e.boss?0:Math.min(3,1+grow))+Math.round(grow*(e.champ?.45:1.35));
  if(e.boss){hp+=30*stepOf();atk+=stepOf();}
  const m=mob!==undefined&&mob>=0?S.mobs[mob]:null,site=m?null:NODES[node];
  const fed=m&&m.L==='s'&&dreamAt(m.c,m.r)&&m.k!=='nightmare';if(fed)atk+=2;
  const over=e.champ&&e.lvl?Math.max(0,S.lvl-e.lvl-1):0;if(over){hp=Math.round(hp*(1+.12*over));atk+=Math.round(over*.8);} // v0.16: a crowned champion rises to meet a hero who comes late
  const T=tempOf(m);if(T){hp=Math.round(hp*T.hp);atk+=T.atk;} // v0.13: tempers
  if(key==='hob'&&(S.cls==='ranger'||S.cls==='mage')){hp=Math.round(hp*.85);atk-=1;} // v0.19 (the director, 28 Nov): Hob is softer on Rangers and Mages, whose arrows and fire he shrugs off
  {const D=dif();hp=Math.max(1,Math.round(hp*(e.mob&&D.mobHp?D.mobHp:D.hp))); /* v0.35 (review 3 cut 6, answer 51): monsters and champions x1.35 now that they run and call; v0.36: x1.3 now that they also shield a hurt friend; v0.38: x1.25 (the targets held two runs); demigods keep x1.4 (answer 50) */atk=Math.max(1,atk+(D.grow?Math.min(D.atk,sealsDone()):D.atk));} /* v0.27 (review 2): Standard's +3 starts at 0 and grows 1 with each broken seal */ // v0.14: difficulty
  S.c={hx:m?S.px:S.prev[0],hz:m?S.pz:S.prev[1],fx:m?m.c:site.c,fz:m?m.r:site.r,key,node,mob:m?mob:-1,name:m?mobName(m):e.name,tr:m?m.tr:'',hp,maxHp:hp,atk,def:e.def+(T&&T.def||0),shell:T&&T.def||0,pat:T&&T.pat,i:0,phase:1,thorn:6,
    brace:0,veil:false,briar:0,soaked:0,snared:0,burn:0,burnDmg:0,stun:false,lastT:null,riposte:false,prism:0,
    guard:false,poise:false,pveil:false,ambush:false,bell:false,pburn:0,pinned:0,webbed:0,pripo:false,rooted:0,bag:false,last:null,cd:{},named:false,
    charge:charge==='hero',foeCharge:charge==='foe'||(!!T&&m.tr==='swift'&&charge!=='hero'),ap:cMove(),ar:4,
    log:[charge==='hero'?'You charge the '+(m?mobName(m):e.name)+'. Your first blow lands harder.':charge==='foe'?'The '+(m?mobName(m):e.name)+' charges you. Its first blow lands harder.':e.boss?'The Stir is '+STEPS[stepOf()].name+'. He has noticed you.':e.mob?e.name+' will not let you pass.':'']}; /* v0.35 (review 3 cut 2): a demigod's opener is its intro and its card, not a log line */
  if(hurtOf(m)){S.c.hp=Math.max(1,S.c.hp-m.hurt);m.hurt=0;S.c.log.push('<span class="gold">Your burst marked it:</span> it starts hurt.');} // v0.56: the Mage's Spellburst
  if(bonus)S.c.log.push('<span style="color:'+STEPS[stepOf()].col+'">The Stir is '+STEPS[stepOf()].name+'.</span> His children are tougher and hit harder.');
  if(fed)S.c.log.push('It stands in the dream, and the dream feeds it: +2 attack.');
  if(e.champ)S.c.log.push('A crowned champion. '+e.tell.split('. ')[0].replace(/\.?$/,'.')+(over?' <span class="bad">It has grown while it waited for you.</span>':''));
  if(T)S.c.log.push('<span class="gold">'+T.short+'</span>'+ksFight(m)); // v0.22: one short line (the full one is on the map)
  if(worn('dustcloak')){S.c.pveil=true;S.c.log.push('Your cloak sheds a haze of moth-dust around you.');}
  if(worn('wakeeye')){addStir(1,null,'skill');}
  if(grow&&e.champ)S.c.log.push('Every broken seal has spilled power into the broods. It is stronger for all '+grow+'.');
  else if(grow)S.c.log.push(grow+' of '+(grow>1?'its siblings have':'its siblings has')+' fallen. It has taken their strength.');
  S.c.ax=Math.round((S.c.hx+S.c.fx)/2);S.c.az=Math.round((S.c.hz+S.c.fz)/2);
  if(!e.mob||e.champ)enterArena();
  placeFeats();
  S.scene=null;S.screen='combat';S.pendingWorld=false;
}
/* v0.19: a boss fight loads the boss's own arena (arenas.js). c.ret is where you stood on the map; S.aret takes you back there
   when the notice after the fight is closed, so the last blow, the fall and the spoils all play out in the arena. */
function enterArena(){const C=S.c,A=ARENAS[arenaKey(C.key)];C.arena=A.L;C.retL=isArenaL(S.L)?'s':S.L;C.ret=[C.hx,C.hz];C.hx=A.hero[0];C.hz=A.hero[1];C.fx=A.boss[0];C.fz=A.boss[1];C.ax=A.ax;C.az=A.az;C.ar=A.ar;
  S.seen[A.L]='1'.repeat(W*HH);S.L=A.L;S.px=C.hx;S.pz=C.hz;} // the arena's name is on the scene screen and in the status bar
function arenaOut(L,px,pz){S.aret={L,px,pz};} // where the closing notice will put you
function leaveArena(){const a=S.aret;if(!a||S.c)return;for(const k in S.seen)if(isArenaL(k))delete S.seen[k];S.L=a.L;S.px=a.px;S.pz=a.pz;S.prev=[a.px,a.pz];S.aret=null;}
/* v0.15: the ground you fight on. Brood and champion fights put a few features in the arena: coals that burn whoever ends a turn on them,
   a high rock that adds 25% to every blow from it, and an ember shard to pick up. Water and marsh put out fire and soak a foe. */
const FEAT={
 coals:{name:'Burning coals',tip:'<b>Coals</b> burn at turn end.'},
 rock:{name:'High rock',tip:'<b>High rock</b>: high ground, blows +25%.'},
 shard:{name:'Ember shard',tip:'<b>Shard</b>: +6 health, next blow +3.'},
 // v0.16: demigods fight on their own ground
 lamp:{name:'Lit lamp',tip:'<b>Lamps</b>: by one, hers or yours, dust cannot hide her.'},
 pool:{name:'Marsh pool',tip:'<b>Pools</b>: he drinks, +2 a round. Stand in one to stop him.'},
 // v0.25: the Twin's quarry. An echo pillar is solid and blocks sight; stand beside one and it takes the Twin's echo, then cracks
 pillar:{name:'Echo pillar',tip:'<b>Pillars</b> take its echo if you stand beside one.'},rubble:{name:'Cracked pillar',tip:''},
 // v0.26: Corve's isle. Stand in a reed bed and his shot loses you; he poles round for the angle, and that bed is trodden flat after
 hedge:{name:'Thorn wall',tip:''},ash:{name:'Burnt hedge',tip:''}, // v0.27: Brakka's hedge
 reeds:{name:'Reed bed',tip:'<b>Reeds</b>: no pin, or an Opening.'},trodden:{name:'Trodden reeds',tip:''},burning:{name:'Burning reeds',tip:''},burnt:{name:'Burnt reeds',tip:''},pooldry:{name:'Dry pool',tip:''}, // v0.60

 rope:{name:'Bell rope',tip:''},rope0:{name:'Pulled rope',tip:''}, // v0.28: Aldous's belfry
 cairn:{name:'Storm cairn',tip:''}, // v0.29: Skarn's perch: solid, hides you unless one of you is on a ledge
 shaft:{name:'Well shaft',tip:''},shaft0:{name:'Woven well',tip:''}, // v0.30: Mother Silk's well-bottom: daylight burns her web once, then she spins it shut
 flag:{name:'Old flagstone',tip:''}, // v0.31
 colours:{name:'Old standard',tip:''},colours0:{name:'Cut standard',tip:''},pane:{name:'Glass pane',tip:''},pane0:{name:'Burst pane',tip:''} // v0.32: the Rust Knight's last watch: he will not cut at his own colours, once: Gorm's root crown: his quake lands at half on cut stone, until his roots learn to drag you off it
};
const FEATKEY={nhal:{all:'<b>Her prism</b> throws back what you just struck with. A <b>pane</b> beside you takes it once.'},brakka:{all:'<b>Thorn walls</b> feed his coat. Burn them, or let his heavy blow hit one.'},cinder:{all:'<b>Coals</b> feed her. Soak her on one to douse it.'},twin:{all:'<b>Pillars</b> take its echo if you stand beside one.'},aldous:{all:'<b>Bell ropes</b> answer his toll if you stand beside one.'},skarn:{all:'<b>Cairns</b> hide you. From a <b>ledge</b> he sees over them.'},silk:{all:'<b>Daylight</b> burns her web. Once each.'},gorm:{all:'<b>Old stone</b> holds when he quakes.'},rust:{all:'<b>His colours</b>: strike from under one while he waits for your blade.'}}; // v0.24: one short line, so Strike stays on screen
const reedsIn=()=>{const C=S.c;return C&&C.feat?C.feat.find(f=>f.k==='reeds'&&f.c===C.hx&&f.r===C.hz)||null:null;}; // v0.26
const hedgeBy=(x,z)=>{const C=S.c;return C&&C.feat&&C.key==='brakka'?C.feat.find(f=>f.k==='hedge'&&Math.max(Math.abs(f.c-x),Math.abs(f.r-z))<=1)||null:null;}; // v0.27: a thorn wall beside (x,z)
function burnHedge(){const c=S.c;if(!c||c.key!=='brakka'||!c.feat||c.hp<=0)return;const L=c.feat.filter(f=>f.k==='hedge'&&Math.max(Math.abs(f.c-c.fx),Math.abs(f.r-c.fz))<=1);if(!L.length)return; // v0.27: fire on Brakka takes the hedge he stands in
  L.forEach(f=>{f.k='ash';});const d=3*L.length;c.briar=0;c.hp=Math.max(0,c.hp-d);c.log.push('<span class="gold">The hedge beside him goes up</span> for '+d+', and his thorns with it.');fxT+=160;fx('hedgefire','foe',L.map(f=>[f.c,f.r]));fx('burn','foe',d);}
const colourIn=()=>{const C=S.c;return C&&C.feat&&C.key==='rust'?C.feat.find(f=>f.k==='colours'&&f.c===C.hx&&f.r===C.hz)||null:null;}; // v0.32: an old standard you stand under
const paneBy=(x,z)=>{const C=S.c;if(!C||!C.feat||C.key!=='nhal')return null;if(x===undefined){x=C.hx;z=C.hz;}return C.feat.find(f=>f.k==='pane'&&Math.max(Math.abs(f.c-x),Math.abs(f.r-z))<=1)||null;}; // v0.33: a glass pane beside you in Nhal's cathedral
const prismReads=()=>{const C=S.c;return !!C&&C.key==='nhal'&&!!C.arena;}; // v0.33 (answer 50): in her own cathedral her prism catches any style, not only spells
const prismSt=()=>{const C=S.c;return C.prism>0?C.prismSt||'magic':S.style;}; // the style she has caught, or (before she raises it) the one in your hand, which is what she will catch
const mirrorDmg=()=>{const C=S.c;return prismReads()?Math.round((C.lastBlow||0)*.5):0;}; // v0.33: half of what you dealt her this round comes back as she raises the prism (0 if you did not strike)
const prismHits=st=>{const C=S.c;return !!C&&C.prism>0&&!!st&&(prismReads()?st===(C.prismSt||'magic'):st==='magic');}; // would a blow in this style be thrown back now?
const flagIn=()=>{const C=S.c;return C&&C.feat&&C.key==='gorm'?C.feat.find(f=>f.k==='flag'&&f.c===C.hx&&f.r===C.hz)||null:null;}; // v0.31: an old flagstone you stand on
function dragTo(){const C=S.c;let b=null,bd=99;for(const [a,z] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const x=C.hx+a,y=C.hz+z;if(!inArena(x,y)||(x===C.fx&&y===C.fz)||featAt(x,y)==='flag')continue;const d=mdist(x,y,C.fx,C.fz);if(d<bd){bd=d;b=[x,y];}}return b;} // v0.31: the tile his roots pull you to: off the stone, toward him
const shaftIn=()=>{const C=S.c;return C&&C.feat&&C.key==='silk'?C.feat.find(f=>f.k==='shaft'&&f.c===C.hx&&f.r===C.hz)||null:null;}; // v0.30: a shaft of daylight you stand in
const ropeBy=()=>{const C=S.c;return C&&C.feat&&C.key==='aldous'?C.feat.find(f=>f.k==='rope'&&Math.max(Math.abs(f.c-C.hx),Math.abs(f.r-C.hz))<=1)||null:null;}; // v0.28: a bell rope beside you
const ropeAt=(x,z)=>{const C=S.c;return !!C&&!!C.feat&&C.key==='aldous'&&C.feat.some(f=>f.k==='rope'&&Math.max(Math.abs(f.c-x),Math.abs(f.r-z))<=1);}; // the bot's test: a bell rope beside (x,z)
const tollFar=()=>{const C=S.c;return !!C&&C.key==='aldous'&&!!C.arena;}; // v0.28: in his belfry the toll carries two tiles
const pillarBy=()=>{const C=S.c;return C&&C.feat?C.feat.find(f=>f.k==='pillar'&&!(C.omen&&C.omen.c===f.c&&C.omen.r===f.r)&&Math.max(Math.abs(f.c-C.hx),Math.abs(f.r-C.hz))<=1)||null:null;}; // v0.25
const lampLit=()=>{const C=S.c;return !!C&&!!C.feat&&C.feat.some(f=>f.k==='lamp'&&(Math.max(Math.abs(f.c-C.hx),Math.abs(f.r-C.hz))<=1||byLamp(f,C.fx,C.fz)));}; // v0.27: or if SHE is beside one
const byLamp=(f,x,z)=>Math.max(Math.abs(f.c-x),Math.abs(f.r-z))<=1;
const featAt=(c,r)=>{const C=S.c;if(!C||!C.feat)return '';const f=C.feat.find(f=>f.c===c&&f.r===r&&!f.used);return f?f.k:'';};
const wetAt=(c,r)=>{if(featAt(c,r)==='pool')return true;const g=groundOf(S.L,c,r);return g==='water'||g==='marsh';};
const ARENATXT={ // v0.36 (review 3 cut 3): one short line per arena rule on the boss card
 vessa:['Beside a lamp, you or she, her dust cannot hide her.'],
 hob:['He drinks from his pools, +2 a round. Stand in one: he drains it dry.','The dry hummock is high ground for bow and spell.'],
 cinder:['She walks into her coals to feed, +2 a round.','Water puts a coal out: soak her in one, or use the butts.','A coal that glows white is raked at you: leave the red tiles.'],
 brakka:['Fire on him burns the hedge walls beside him.','By a wall when he swings hard: it takes half, and he tears it out.','Not while he grows thorns: then they lash.'],
 aldous:['His toll carries two tiles in here.','Beside a rope when it falls: the tower answers, and he is rung.','Once rung he goes for your rope. He cuts ropes: red tiles, then the bell.'],
 skarn:['Behind a cairn his lightning cannot find you, nor your shots him.','From a ledge you see over the cairns. So does he.'],
 rust:['Under a standard when he settles, your blade goes in unanswered.','Then he cuts down any standard you run to.','His shield turns arrows and spells while he waits.'],
 corve:['A reed stand hides you once: no pin, and a blow out of it is an Opening.','He sets stands alight: leave the red tiles.'],
 silk:['In daylight her web binds nothing and lands softer.','Then she spins that well shut.'],
 gorm:['On a flagstone his quake lands at half.','Then his roots drag you off the stone, toward him.'],
 nhal:['She catches the weapon you strike with: for two turns it comes back.','Change weapons, or stand by a pane: it takes it once and bursts.'],
 twin:['Its second blow strikes a pillar beside you instead, and cracks it.','A pillar that shines will break first: use another.','The ledges are high ground for bow and spell.']}; // v0.24
const FEED={hob:'pool',cinder:'coals'}; // v0.24: the ground a demigod feeds on
const ARENA={ // v0.16: a demigod's own ground. Vessa keeps two lamps lit; Hob keeps two pools to drink from
 vessa:(take,between)=>{take('lamp',t=>t[2]>=3&&t[3]>=2&&between(t))||take('lamp',t=>t[2]>=2&&t[3]>=2);take('lamp',t=>t[2]>=2&&t[3]>=2);},
 hob:(take)=>{take('pool',t=>t[3]>=1&&t[3]<=3&&t[2]>=2);take('pool',t=>t[3]>=2&&t[3]<=4&&t[2]>=2);}
};
function placeFeats(){
  const C=S.c,e=EN[C.key];C.feat=[];if(C.arena){C.feat=arenaOfL(C.arena).feat.map(f=>({...f}));return;}if(!e.mob&&!ARENA[C.key])return; // v0.19: an arena brings its own lamps, pools, coals and rocks
  const cand=[];for(let r=C.az-C.ar;r<=C.az+C.ar;r++)for(let c=C.ax-C.ar;c<=C.ax+C.ar;c++){if(!inArena(c,r)||(c===C.hx&&r===C.hz)||(c===C.fx&&r===C.fz))continue;cand.push([c,r,mdist(c,r,C.hx,C.hz),mdist(c,r,C.fx,C.fz)]);}
  const take=(k,ok)=>{const L=cand.filter(t=>ok(t)&&!C.feat.some(f=>mdist(f.c,f.r,t[0],t[1])<2));if(!L.length)return;const t=L[Math.floor(Math.random()*L.length)];C.feat.push({k,c:t[0],r:t[1]});return true;};
  const between=t=>t[2]+t[3]<=mdist(C.hx,C.hz,C.fx,C.fz)+3;
  if(!e.mob){ARENA[C.key](take,between);return;}
  take('coals',t=>t[2]>=2&&t[3]>=1&&between(t)&&!wetAt(t[0],t[1]));
  if(cand.length>30)take('coals',t=>t[2]>=2&&t[3]>=1&&!wetAt(t[0],t[1]));
  if(Math.random()<.7)take('rock',t=>t[2]>=1&&t[2]<=3&&t[3]>=2&&!wetAt(t[0],t[1]));
  if(Math.random()<.5)take('shard',t=>t[2]>=2&&t[2]<=4&&t[3]>=2);
}
function arrive(){ // v0.15: stepping onto a feature
  const C=S.c,f=C.feat&&C.feat.find(f=>f.c===C.hx&&f.r===C.hz&&!f.used);if(!f)return;
  if(f.k==='shard'){f.used=true;const h=Math.min(6,S.maxHp-S.hp);S.hp+=h;C.shardB=3;C.log.push('<span class="gold">You take up the ember shard'+(h?': +'+h+' health, and':'. Its warmth runs into your hands:')+' your next blow +3.</span>');sfx('goal');}
  else if(f.k==='rock'){C.log.push('You climb the high rock. Your blows land 25% harder from here.');}
  else if(f.k==='coals'){C.log.push('<span class="bad">You stand in the coals. They will burn you if you end the turn here.</span>');}
}
function groundTurn(){ // v0.15: what the ground does at the end of a round
  const C=S.c;
  if(featAt(C.hx,C.hz)==='coals'&&S.hp>0){const b=burnOnYou();S.hp-=b;C.log.push('The coals burn you for '+b+'.');fx('burn','hero',b);fxT+=200;}
  else if(wetAt(C.hx,C.hz)&&C.pburn>0){C.pburn=0;C.log.push('The water puts out the fire on you.');}
  fireTurn(); // v0.60
  if(C.hp<=0)return;
  if(featAt(C.fx,C.fz)==='coals'&&C.key==='cinder'){if(C.hp<C.maxHp){const h=Math.min(2,C.maxHp-C.hp);C.hp+=h;C.log.push('<span class="bad">Cinder stands in her coals and they feed her: +'+h+'.</span>');fx('kindle','foe');fx('heal','foe',h);fxT+=200;}} // v0.24: her own coals do not burn her, they feed her
  else if(featAt(C.fx,C.fz)==='coals'){const b=Math.max(3,burnOnYou());C.hp=Math.max(0,C.hp-b);C.log.push(C.name+' is in the coals and burns for '+b+'.');fx('burn','foe',b);fxT+=200;}
  if(featAt(C.fx,C.fz)==='pool'&&C.key==='hob'&&C.hp<C.maxHp){const h=Math.min(2,C.maxHp-C.hp);C.hp+=h;C.log.push('<span class="bad">Hob sinks into the pool and drinks: +'+h+'.</span>');fx('tide','foe');fx('heal','foe',h);fxT+=200;}
  if(wetAt(C.fx,C.fz)){if(C.burn>0){C.burn=0;C.log.push('The water puts out its fire.');}if(!C.wet)C.log.push(C.name+' stands in water: soaked. Lightning hits it twice as hard.');C.wet=true;C.soaked=Math.max(C.soaked,1);}else C.wet=false;
}
/* v0.15: first-time tips. Each shows once, the first time you meet the thing it explains: in a fight as a line in the panel, on the map as a toast. */
const dreamNear=()=>{for(let r=S.pz-3;r<=S.pz+3;r++)for(let c=S.px-3;c<=S.px+3;c++)if(inMap(c,r)&&dreamAt(c,r))return true;return false;};
const TIPS={
 read:{on:'combat',when:()=>EN[S.c.key].mob&&!EN[S.c.key].champ,text:()=>'<b>Read it:</b> what hurts it goes in your <b>Bestiary</b>.'},
 swap:{on:'combat',when:()=>S.weapons.filter(k=>WPN[k].style===S.style).length>1,text:()=>'Two '+STYLE[S.style].name.toLowerCase()+' weapons: tap <b>'+STYLE[S.style].name+'</b> again to swap. Free.'},
 arena:{on:'combat',when:()=>S.c.feat&&S.c.feat.length,text:()=>FEATKEY[S.c.key]?FEATKEY[S.c.key].all:'The ground fights: '+[...new Set(S.c.feat.map(f=>f.k))].map(k=>FEAT[k].tip).join(' ')},
 bossarena:{on:'combat',when:()=>!!S.c.arena,text:()=>'<b>Its own place.</b> You return after.'},
 opening:{on:'combat',when:()=>!!opening(S.style),text:()=>'<b>Opening:</b> this blow lands +'+Math.round((openMult(S.style)-1)*100)+'%. One of four bonuses, with high ground, charge and combo.'}, // v0.23. v0.24: Openings never stack
 combo:{on:'combat',when:()=>['melee','ranged','magic'].some(st=>comboMult(st)>1),text:()=>'<b>Switch ready:</b> strike in the style marked Combo.'},
 burning:{on:'combat',when:()=>S.c.pburn>0,text:()=>'On fire: step into <b>water</b>, or drink a potion.'},
 hunt:{on:'combat',when:()=>S.c.hunt>0,text:()=>'<b>Hunted:</b> keep away and it comes faster, harder.'},
 satchel:{on:'combat',when:()=>brewCount()>0,text:()=>'A brew is in your <b>Satchel</b>. Using it takes your turn.'},
 talent:{on:'map',when:()=>S.tp>0,text:()=>'You have a <b>talent point</b>. Tap <b>Kit</b>, then Talents.'},
 seal:{on:'map',when:()=>sealsDone()>=1,text:()=>'A seal is broken and its skill is yours: see it in the <b>Kit</b>. Every demigod skill opens new ground too.'},
 dream:{on:'map',when:()=>S.L==='s'&&dreamNear(),text:()=>'Purple ground is <b>Oruun\'s dream</b>. Monsters in it hit harder and it gnaws at you. Lit Emberlights push it back.'},
 mats:{on:'map',when:()=>Object.values(S.mats||{}).reduce((a,n)=>a+n,0)>=3,text:()=>'You carry what monsters leave. <b>Wenna</b> in Emberfall brews it into flasks, nets and potions.'},
 night:{on:'map',when:()=>night(),text:()=>'<b>Night.</b> Monsters see further in the dark. Lit Emberlights keep you safe.'}
};
function nextTip(on){if(!S.flags)return null;for(const k in TIPS){const T=TIPS[k];if(T.on!==on||S.flags['tip_'+k])continue;let ok=false;try{ok=!!T.when();}catch(e){}if(ok){S.flags['tip_'+k]=1;const text=T.text();(S.flags.tipt=S.flags.tipt||{})[k]=text;return {k,text};}}return null;} // v0.19: every tip seen is kept for the Journal
const MULT={hit:1,heavy:1.8,undertow:1,toll:3,storm:2,kindle:.6,pin:1.2,web:.5,quake:2.2};
const burnOnYou=()=>3+band();
const pattern=c=>EN[c.key].boss?PHASE[c.phase].pat:c.pat||EN[c.key].pat;
function intent(){
  const c=S.c,e=EN[c.key],p=pattern(c),raw=p[c.i%p.length],echo=raw==='echo',t=echo?(c.lastT||'hit'):raw,m=echo?(c.key==='twin'&&c.arena?2:1.5):1; // v0.25: in its own quarry the echo comes back twice as loud, unless a pillar takes it
  const style=e.boss?PHASE[c.phase].style:((e.ms&&e.ms[t])||e.style);
  const ch=(c.foeCharge&&MULT[t]?1.5:1)*(1+.2*(c.hunt||0));
  const D=Math.max(1,Math.round(c.atk*(MULT[t]||0)*m*ch*tri(style,S.style)*gearTake(style,HITTYPE[t]))-S.def);
  let dmg=MULT[t]?D:0,label;
  if(t==='brace')label='Bracing: +4 defense until the next move';
  else if(t==='veil')label='Dust Veil: your next blow misses'+(c.feat&&c.feat.some(f=>f.k==='lamp')?', but not by a lamp':'');
  else if(t==='briar'&&c.key==='brakka')label=c.feat&&c.feat.some(f=>f.k==='hedge')?'Goes to his hedge for thorns: melee costs you 6'+(hedgeBy(c.hx,c.hz)?' <span class="bad">· the wall by you will lash</span>':''):'Reaches for a hedge: none left';
  else if(t==='briar')label='Briar Coat: melee blows on him cost you 6 health until it wears off';
  else if(t==='charge')label=e.words?e.words.charge:'Raises the bell. Something heavy is coming';
  else if(t==='sleep')label='Dream: you fall asleep and he acts twice';
  else if(t==='riposte')label='Riposte: if you strike him in melee, he answers twice as hard'+(c.key==='rust'&&c.arena?(colourIn()?(c.colourwise?' <span class="bad">· he will cut your standard down</span>':' <span class="good">· not under his colours</span>'):(S.style!=='melee'?' · <span class="bad">shield up, +4, then he comes on</span>':' · shield up, +4')):''); // v0.32
  else if(t==='prism'){label=prismReads()?'Mirror: half your blow back, and your <b>'+STYLE[prismSt()].name.toLowerCase()+'</b> caught'+(paneBy()?' <span class="good">· glass takes it</span>':' · Guard: none back'):'Prism: your magic will be thrown back at you for two turns';if(prismReads()&&!paneBy())dmg=Math.max(1,Math.round((strikeBase()+1)*.5));}
  else if(t==='undertow')label='Undertow for '+D+', and he heals half as much again';
  else if(t==='toll')label=(e.words?'The spade falls for ':'Toll for ')+D+(tollFar()?(ropeBy()?(byLamp(ropeBy(),c.fx,c.fz)?'. <span class="bad">He holds the rope by you</span>':c.rung?'. <span class="gold">Rope by you: he will go for it</span>':'. <span class="good">The rope by you answers it</span>'):'. It carries 2 tiles here'):'. A guard barely slows it');
  else if(t==='storm')label='Stormcall for '+D+'. It goes straight through a guard';
  else if(t==='kindle')label='Kindle for '+D+', and you burn for '+burnOnYou()+' a turn';
  else if(t==='pin')label='Pinning shot for '+D+': no style change next turn'+(reedsIn()&&S.c.key==='corve'?' <span class="good">· reeds hide you</span>':''); // v0.26
  else if(t==='web')label='Web for '+D+(shaftIn()?' <span class="good">· the daylight burns it</span>':': your skills are bound for two turns'); // v0.30
  else if(t==='quake')label='Quake for '+D+'. Dust will not save you; a guard will'+(flagIn()?(S.c.rootwise?' <span class="bad">· his roots reach round the stone</span>':' <span class="good">· the stone holds</span>'):''); // v0.31
  else if(t==='heavy')label='Heavy blow for '+D+(hedgeBy(c.hx,c.hz)?' <span class="good">· the hedge takes half</span>':'');
  else label='Attack for '+D;
  if(echo)label='Echo: '+label.charAt(0).toLowerCase()+label.slice(1)+', again and harder';
  if(echo&&c.key==='twin'&&c.feat&&c.feat.some(f=>f.k==='pillar'))label+=pillarBy()?'. <span class="good">The pillar beside you takes it</span>':'. A pillar would take it'; // v0.25
  if(ch>1)label+=' (charging)';
  return {t,raw,dmg,label,style,sig:!!SIG[raw]};
}
/* ---------- fighting on the tiles: range, sight, high ground, movement ---------- */
const RANGE={melee:[1,1],ranged:[1,5],magic:[1,4]};
const SKRANGE={undertow:4,kindle:4,storm:5,snare:5,quake:3};
const BLOCKS_SIGHT='#tpahcMKoGx';
const tileH=(L,c,r)=>(typeof HG!=='undefined'&&HG[L])?HG[L][kAt(c,r)]:0;
const mdist=(a,b,c2,d)=>Math.abs(a-c2)+Math.abs(b-d);
function sight(L,x0,y0,x1,y1){ // Bresenham line; the two end tiles never block
  let dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,err=dx+dy,x=x0,y=y0;
  for(let n=0;n<64;n++){const e2=2*err;if(e2>=dy){err+=dy;x+=sx;}if(e2<=dx){err+=dx;y+=sy;}if(x===x1&&y===y1)return true;const f=featAt(x,y);if(BLOCKS_SIGHT.includes(tileAt(L,x,y))||f==='pillar'||f==='hedge'||f==='cairn'&&tileAt(L,x0,y0)!=='='&&tileAt(L,x1,y1)!=='=')return false;} // v0.29: from a ledge you see over a storm cairn
  return true;
}
const cMove=()=>3+(worn('stormmantle')?1:0)-(worn('cairnplate')?1:0)+(hasT('r2')?1:0);
const foeSpd=()=>{const e=EN[S.c.key],h=(S.c.hunt||0)-(S.c.slow>0?1:0);if(e.mob)return Math.max(1,e.spd+(S.c.tr?TEMPER[S.c.tr].spd:0)+h);const st=e.boss?PHASE[S.c.phase].style:e.style;return Math.max(1,(st==='melee'?4:e.boss?2:3)+h);}; // v0.18: a sling stagger costs it a tile
const hunts=()=>!!EN[S.c.key].champ; // v0.16: crowned champions will not be kited (v0.19: champions only; demigods fight in their own way)
const dist=()=>mdist(S.c.hx,S.c.hz,S.c.fx,S.c.fz);
function inArena(c,r){
  const C=S.c,L=S.L;if(Math.max(Math.abs(c-C.ax),Math.abs(r-C.az))>C.ar||!passable(L,c,r)||'v^'.includes(tileAt(L,c,r)))return false;
  const id=siteAt(L,c,r);if(id!==undefined&&id>0&&!S.cleared[id]&&id!==C.node)return false;
  if(C.feat&&C.feat.some(f=>(f.k==='lamp'||f.k==='pillar'||f.k==='hedge'||f.k==='rope'||f.k==='cairn'||f.k==='pane')&&f.c===c&&f.r===r))return false; // v0.16: a lamp post stands in the way (v0.25: and an echo pillar)
  return !S.mobs.some((m,i)=>m.alive&&m.L===L&&m.c===c&&m.r===r&&i!==C.mob);
}
function cReach(){ // tiles you can step to this turn in a fight
  const C=S.c,L=S.L,d={},prev={},st=kAt(C.hx,C.hz),bk=[[st]];d[st]=0;
  for(let cost=0;cost<bk.length;cost++){const b=bk[cost];if(!b)continue;
    for(const k of b){if(d[k]!==cost)continue;const c=kC(k),r=kR(k);
      for(const [a,bb] of DIRS4){const cc=c+a,rr=r+bb,n=kAt(cc,rr);if((cc===C.fx&&rr===C.fz)||!inArena(cc,rr))continue;
        const nc=cost+stepCost(L,cc,rr);if(nc>C.ap||(n in d&&d[n]<=nc))continue;d[n]=nc;prev[n]=k;(bk[nc]||(bk[nc]=[])).push(n);}}}
  return {d,prev};
}
function approachTile(kind){ // v0.09: the nearest tile you can step to this turn from which you can strike (archers avoid point-blank)
  const C=S.c;if(!C||!canHit(kind))return -1;const R=cReach(),rng=weapon().style==='ranged';let best=-1,bc=1e9;
  for(const k in R.d){const c=kC(k),r=kR(k);if(canHit(kind,c,r))continue;const fk=featAt(c,r),cost=R.d[k]+(rng&&mdist(c,r,C.fx,C.fz)<=1?10:0)-(rng?mdist(c,r,C.fx,C.fz)*.01:0)+(fk==='coals'?8:fk==='rock'?-1.5:fk==='shard'?-1.5:0);if(cost<bc){bc=cost;best=+k;}}
  return best;
}
function stepIn(){ // walk to the nearest striking tile before a Strike that is out of reach
  const C=S.c;if(!C||!canHit('strike'))return true;const k=approachTile('strike');if(k<0)return false;
  C.ap-=cReach().d[k];C.hx=kC(k);C.hz=kR(k);sfx('st_'+groundOf(S.L,C.hx,C.hz));fx('hmove','hero',[C.hx,C.hz]);fxT+=280;arrive();return true;
}
function canHit(kind,hx,hz){ // '' if you can use this from (hx,hz), otherwise why not
  const C=S.c;hx=hx??C.hx;hz=hz??C.hz;const d=mdist(hx,hz,C.fx,C.fz);let hi;
  if(kind==='strike')hi=RANGE[weapon().style][1];else if(SKRANGE[kind])hi=SKRANGE[kind];else if(BREW[kind]&&BREW[kind].range)hi=BREW[kind].range;else return '';
  if(d>hi)return 'Out of range: '+d+' tiles away, reach '+hi;
  if(d>1&&!sight(S.L,hx,hz,C.fx,C.fz))return 'Something blocks your line of sight';
  return '';
}
const posMult=style=>{const C=S.c;if(!C)return 1;let m=1;if(style==='ranged'&&dist()<=1)m*=.5;if(style!=='melee'&&tileH(S.L,C.hx,C.hz)>=tileH(S.L,C.fx,C.fz)+.5)m*=1.2;if(featAt(C.hx,C.hz)==='rock')m*=1.25;return m;}; // v0.23: shown as one bonus, high ground (numbers as v0.22)
const needsRange=t=>!!MULT[t]||t==='sleep';
const foeReach=st=>st==='melee'?1:st==='ranged'?5:4;
const foeCanHit=(st,fx,fz)=>{const C=S.c,d=mdist(fx,fz,C.hx,C.hz);return d>=1&&d<=foeReach(st)&&(d<=1||sight(S.L,fx,fz,C.hx,C.hz));};
function dartOff(){ // v0.33: a Swift one bites and darts up to two tiles off, away from you. A net or a snare holds it
  const C=S.c,d={},q=[[C.fx,C.fz]];d[kAt(C.fx,C.fz)]=0;
  while(q.length){const [c,r]=q.shift(),k=kAt(c,r);if(d[k]>=2)continue;for(const [a,b] of DIRS4){const cc=c+a,rr=r+b,n=kAt(cc,rr);if(n in d||(cc===C.hx&&rr===C.hz)||!inArena(cc,rr))continue;d[n]=d[k]+1;q.push([cc,rr]);}}
  let best=null,bd=1;for(const k in d){const c=kC(k),r=kR(k),dd=mdist(c,r,C.hx,C.hz)-(featAt(c,r)==='coals'?5:0);if(dd>bd){bd=dd;best=+k;}}
  if(best===null)return false;fxT+=160;C.fx=kC(best);C.fz=kR(best);fx('fmove','foe',[C.fx,C.fz]);fxT+=300;fx('mark','foe','darts');C.log.push('It darts off out of reach.');return true;}
function foeMove(it){ // brutes close in; archers and casters keep a few tiles away
  const C=S.c,L=S.L,st=it.style,pref=st==='melee'?1:3,cur=mdist(C.fx,C.fz,C.hx,C.hz);
  const feed=FEED[C.key],wantPool=!!feed&&C.hp<C.maxHp&&featAt(C.fx,C.fz)!==feed&&C.feat&&C.feat.some(f=>f.k===feed&&!f.used&&!(f.c===C.hx&&f.r===C.hz)&&mdist(f.c,f.r,C.fx,C.fz)<=foeSpd()); // v0.16: Hob goes for his pools. v0.24: Cinder for her coals
  const coat=C.key==='brakka'&&it.t==='briar'&&C.feat&&C.feat.some(f=>f.k==='hedge');if(coat&&hedgeBy(C.fx,C.fz))return false; // v0.27: Brakka goes back to his hedge for every new coat
  const lampW=C.key==='vessa'&&it.t!=='veil'&&C.feat&&C.feat.some(f=>f.k==='lamp'),atLamp=(c,r)=>C.feat.some(f=>f.k==='lamp'&&byLamp(f,c,r)); // v0.27: a moth goes to the light: Vessa drifts back to a lamp to strike
  const perch=C.key==='skarn'&&!!C.arena; // v0.29 (answer 50): in his perch Skarn takes a ledge to see over the cairns
  const hold=C.key==='aldous'&&it.t==='toll'&&C.arena&&C.rung?ropeBy():null,far2=it.t==='toll'&&tollFar(); // v0.28 (answer 50): once a rope has rung him, Aldous goes to put a hand on the rope beside you
  if((foeCanHit(st,C.fx,C.fz)||far2&&cur<=2)&&(st==='melee'||cur>=2)&&!wantPool&&!coat&&!(lampW&&!atLamp(C.fx,C.fz))&&!(hold&&!byLamp(hold,C.fx,C.fz)))return false;
  if(C.rooted>0)return false;
  const d={},q=[[C.fx,C.fz]];d[kAt(C.fx,C.fz)]=0;
  while(q.length){const [c,r]=q.shift(),k=kAt(c,r);if(d[k]>=foeSpd())continue;
    for(const [a,b] of DIRS4){const cc=c+a,rr=r+b,n=kAt(cc,rr);if(n in d||(cc===C.hx&&rr===C.hz)||!inArena(cc,rr))continue;d[n]=d[k]+1;q.push([cc,rr]);}}
  let best=null,bs=1e9;const pd=pathFrom(); // v0.34 (answer 69): walk round walls, not into them
  for(const k in d){const c=kC(k),r=kR(k),dd=mdist(c,r,C.hx,C.hz),hit=foeCanHit(st,c,r)||far2&&dd<=2;
    const score=(featAt(c,r)==='coals'&&feed!=='coals'?40:0)+(wantPool&&featAt(c,r)===feed?-6:0)+(lampW&&!atLamp(c,r)?9:0)+(coat&&hedgeBy(c,r)?-5000+d[k]*20:0)+(hold&&!byLamp(hold,c,r)?30:0)+(perch&&hit&&tileAt(L,c,r)==='='?-8:0)+(hit?(st!=='melee'&&dd<2?50:0)+d[k]*2+Math.abs(dd-pref):1000+(pd[k]??dd+30)*10+d[k]);
    if(score<bs){bs=score;best=+k;}}
  if(best===null||best===kAt(C.fx,C.fz))return false;
  const was=tileAt(L,C.fx,C.fz);C.fx=kC(best);C.fz=kR(best);fx('fmove','foe',[C.fx,C.fz]);fxT+=340;
  if(perch&&was!=='='&&tileAt(L,C.fx,C.fz)==='='){C.log.push('<span class="bad">He takes the high ledge.</span> From up there he sees over the cairns.');fx('mark','foe','perch');fxT+=200;}
  return true;
}
const foeStyle=()=>intent().style;
const weapon=()=>WPN[S.wield[S.style]];
const fbody=()=>EN[S.c.key].body;
const mult=(style,type)=>tri(style,foeStyle())*bodyMult(type,fbody())*posMult(style);
const nightRing=st=>st==='ranged'&&worn('r_grey')&&(night()||S.L==='d')?3:0;
// v0.20: the web's rules on a strike. Ember edge (b3) and Spellbound arrows (s4) pick the better damage type; Spell arrow (x3) pierces
const strikeType=w=>{const b=fbody();let ty=wtype(w,b);const alt=w.style==='melee'&&hasT('b3')?'fire':w.style==='ranged'&&hasT('s4')&&S.wield.magic?WPN[S.wield.magic].type:null;
  if(alt&&bodyMult(alt,b)>bodyMult(ty,b))ty=alt;return ty;};
const comboEff=st=>{const k=comboKey(st);return k?TALENT[k].eff:null;};
const webMult=st=>{const c=S.c;return (st==='melee'&&hasT('g3')&&(c.slow>0||c.snared>0||c.rooted>0)?1.5:1)*(c.sigil?(st==='magic'?1.3:st==='ranged'?1.2:1):1);};
const strikeBase=()=>{const c=S.c,w=weapon(),pc=comboEff(w.style)==='pierce';return Math.max(1,S.atk+w.pow+wmAtk(w)+styleBonus(w.style)+nightRing(w.style)+(c.poise?4:0)+(c.shardB||0)+(c.forge&&w.style==='melee'?4:0)-((pc?0:c.def)+(w.pierce||w.breaker||pc||deadeye()?0:c.brace)));};
const strikeEst=()=>{const c=S.c,w=weapon();return Math.max(1,Math.round((strikeBase()+1)*mult(w.style,strikeType(w))*crackM(w.style,strikeType(w))*(c.charge?1.5:1)*(opening(w.style)?openMult(w.style):1)*comboMult(w.style)*capMult(w.style)*webMult(w.style)))+(c.snared>0?3:0)+(c.burn>0&&setOn('lamp')?2:0);};
const capMult=st=>(st==='melee'&&S.c&&S.c.rally?2:1)*(st==='ranged'&&deadeye()?DEADEYE:1); /* v0.24: the two keystone rules: Unbroken's rally, Deadeye's range */ // v0.17: Unbroken's rally (a keystone rule of the web). v0.23: Deadeye is an Opening now
const bellDmg=()=>Math.max(1,Math.round((S.atk*2+8)*pot()*bodyMult('crush',fbody())));
const tideDmg=()=>Math.max(1,Math.round(((S.atk+4)*pot()-(S.c.def+S.c.brace))*mult('magic','water')));
const stormDmg=()=>Math.max(1,Math.round(((S.atk+6)*pot()-S.c.def)*mult('magic','air')))*(S.c.soaked>0?2:1);
const quakeDmg=()=>Math.max(1,Math.round(((S.atk+8)*pot()-S.c.def)*mult('magic','earth')))*(S.c.brace?2:1);
const burnDmg=()=>Math.max(1,Math.round(4*pot()*bodyMult('fire',fbody())));
const boomDmg=()=>Math.max(1,Math.round(12*pot()*bodyMult('fire',fbody())));
const riposteDmg=()=>{const w=WPN[S.wield.melee];return Math.max(1,Math.round(Math.max(1,S.atk+w.pow+styleBonus('melee')-S.c.def)*2*tri('melee',foeStyle())*bodyMult(w.type,fbody())));};
function douse(){const c=S.c;if(!c||c.key!=='cinder'||!c.feat)return;const f=c.feat.find(f=>f.k==='coals'&&!f.used&&f.c===c.fx&&f.r===c.fz);if(!f)return; // v0.24: water on Cinder while she stands in a coal puts that coal out
  f.used=true;c.log.push('<span class="gold">Steam bursts up round her feet: that coal is out.</span>');fx('douse','foe');}
function wpnRule(w,braced){ // v0.18: what each smith weapon does beyond its damage type
  const c=S.c;
  if(w.breaker){if(braced){c.log.push('<span class="gold">Breaker:</span> the hammer goes through its guard and smashes it.');fx('guardbreak','foe');fxT+=200;}
    if(c.shell>0){c.shell--;c.def--;c.log.push('<span class="gold">Breaker:</span> a second plate goes. '+(c.shell?c.shell+' left.':'Its shell is gone.'));fx('crack','foe',c.shell);fxT+=200;}}
  if((w.stagger||wmarkOf(keyOfWpn(w))==='weighted')&&!(c.slow>0)){c.slow=1;c.log.push('<span class="gold">'+(w.stagger?'Stagger:':'Weighted:')+'</span> it reels and will move 1 tile less.');fx('stagger','foe');} // v0.26: a Weighted mark staggers too
  if(w.soak)douse();
  if(w.soak){c.soaked=Math.max(c.soaked,2);if(c.burn>0){c.burn=0;c.log.push('Steam hisses off it: the fire on it goes out.');}else c.log.push('<span class="calm">It is soaked: lightning does double.</span>');}
}
const SETS={lamp:{name:"Lamplighter's set",pieces:['lampcoat','lantern'],text:'Kindled: your first blow in every fight sets the foe burning, and every blow on a burning foe lands +2.'}, // v0.18: the first item set
 hunt:{name:"Huntsman's set",pieces:['huntcloak','r_grey'],text:'Still hunter (Ranger only): when you Aim, you also mend 3.'}}; // v0.33 (answer 7): a second set, from a demigod (Corve) and a champion (Old Greywing); armour stays free
const setOn=k=>SETS[k].pieces.every(worn);
const setLine=k=>{const I=ITEM[k],X=I&&I.set&&SETS[I.set];if(!X)return '';const n=X.pieces.filter(worn).length;return ' <span class="setl'+(n===X.pieces.length?' on':'')+'">'+X.name+' ('+n+' of '+X.pieces.length+' worn): '+X.text+'</span>';};
function strikeFoe(d,msg,o){
  const c=S.c;o=o||{};
  if(!o.ranged){fx('lunge','hero');if(o.touch)fx('slash','foe',wtype(weapon(),fbody()));}
  {const hs=o.magic?'magic':o.touch?'melee':o.ranged&&!o.sure?'ranged':''; // v0.33: what style this blow is, for her prism
   if(prismHits(hs)){const pn=paneBy();
    if(pn){pn.k='pane0';o.tag=o.tag||'glass';c.log.push('<span class="gold">The pane beside you catches the light</span> and bursts. Your blow goes through.');fx('shatter','hero',[pn.c,pn.r]);fxT+=260;}
    else{d=Math.max(1,Math.round(d/(c.xtra||1)));/* v0.85: a mirror gives back an ordinary shot, never the pin's or the prey's doubling */S.hp-=d;c.log.push('The glass throws it back at you for '+d+'.');if(prismReads())fx('mark','foe','mirror');fx('hit','hero',d);return;}}}
  if(c.veil&&!o.sure&&lampLit()){c.veil=false;c.log.push('<span class="gold">Lamplight burns her dust away. Your blow finds her.</span>');o.tag=o.tag||'lamplight';}
  c.veilMiss=false;
  if(c.veil&&!o.sure){c.veil=false;c.veilMiss=true;c.log.push('Your blow passes through a cloud of wing-dust.');fx('miss','foe');}
  else{
    let tag=o.tag||'';
    if(c.ambush){c.ambush=false;if(!o.opened){d=Math.round(d*OPEN);c.log.push('<span class="gold">Opening: +50%</span>, out of the dust.');tag='opening';}} // v0.23: a skill can spend the Opening too
    if(c.snared>0)d+=3;
    if(c.burn>0&&setOn('lamp'))d+=2;
    c.hp=Math.max(0,c.hp-d);c.lastBlow=(c.lastBlow||0)+d/(c.xtra||1);c.log.push(msg.replace('#',d));fx(o.fx||'hit','foe',d);if(tag)FXQ[FXQ.length-1].tag=tag;
    if(c.shell>0&&c.hp>0){c.shell--;c.def--;c.log.push(c.shell?'A plate cracks off its shell: '+c.shell+' left.':'The last plate falls. Its shell is gone.');fxT+=320;fx('crack','foe',c.shell);}
  }
  if(c.briar>0&&o.touch){S.hp-=c.thorn;c.log.push('The thorns tear you for '+c.thorn+'.');fx('hit','hero',c.thorn);}
}
function gift(g){
  const c=S.c;
  if(g==='veil'){c.pveil=true;c.ambush=true;c.log.push('You shake out a veil of wing-dust.');fx('dust','hero');
    if(c.burn>0){c.burn=0;fxT+=200;strikeFoe(boomDmg(),'The dust catches. The fire goes up all at once for #.',{sure:true,ranged:true,fx:'boom'});}}
  else if(g==='toll'){c.bell=true;c.log.push('You raise the bell over your head.');fx('bellup','hero');}
  else if(g==='undertow'){fx('shoot','hero','water');fxT+=230;const before=c.hp;strikeFoe(tideDmg(),'You drag the life out of it for #.',{ranged:true,magic:true});const dealt=before-c.hp,h=Math.min(Math.ceil(dealt*.6),S.maxHp-S.hp);
    if(dealt>0){c.soaked=3;fx('tide','hero');douse();}if(h>0){S.hp+=h;c.log.push('You recover '+h+'. It is soaked.');fx('heal','hero',h);}}
  else if(g==='storm'){const wet=c.soaked>0,d=stormDmg();if(wet&&!c.prism){c.soaked=0;c.log.push('The water on it carries the charge.');}
    strikeFoe(d,'Lightning finds it for #.',{sure:true,ranged:true,magic:true,fx:'storm'});}
  else if(g==='kindle'){fx('shoot','hero','fire');fxT+=230;if(c.prism>0){strikeFoe(burnDmg()*2,'',{ranged:true,magic:true});}else{c.burn=3;c.burnDmg=burnDmg();c.log.push('You set it burning.');fx('kindle','foe');}}
  else if(g==='riposte'){c.pripo=true;c.log.push('You settle into a counter-guard.');fx('guard','hero');}
  else if(g==='snare'){fx('shoot','hero','silk');fxT+=230;c.snared=3;c.veil=false;c.brace=0;c.log.push('Silk lashes round it. It is snared, and stripped of any guard.');fx('web','foe');}
  else if(g==='quake'){const d=quakeDmg();c.brace=0;c.briar=0;strikeFoe(d,'The ground comes up under it for #.',{sure:true,ranged:true,magic:true,fx:'boom'});}
}
function playerAct(a,v){
  const c=S.c;if(!c)return;fxT=0;c.hv=c.pn=c.bt=0;if(a==='heavy'){if(!heavyOk())return;c.hv=1;a='strike';}else if(a==='pin'){if(!pinOk())return;c.pn=1;a='strike';}else if(a==='burst'){if(!burstOk())return;c.bt=1;a='strike';} // v0.40: the Warrior's Heavy (classes.js)
  if(a==='retreat'){
    if(S.woke||EN[c.key].boss)return;
    const it=intent(),hit=it.dmg&&foeCanHit(it.style,c.fx,c.fz)?it.dmg:0;S.hp-=hit;S.c=null;
    if(c.arena){S.px=c.hx;S.pz=c.hz;arenaOut(c.retL,c.ret[0],c.ret[1]);}else if(c.mob<0){S.px=S.prev[0];S.pz=S.prev[1];}else{S.px=c.hx;S.pz=c.hz;const m=S.mobs[c.mob];m.c=c.fx;m.r=c.fz;}
    if(S.hp<=0)return defeat();
    return notice('You back away',hit?'You are caught for '+hit+' as you go.':'You get clear.','map');}
  if(a==='potion'&&(S.potions<1||S.hp>=S.maxHp&&!(c.pburn>0||c.webbed>0||c.pinned>0)))return; // v0.21: a potion also puts out fire and shakes off silk
  if(a==='name'){if(c.named||fragsFound()<6||!EN[c.key].boss)return;}
  const P=POW[a];
  if(P){if(c.webbed>0||!S.equip.includes(a)||c.cd[a]>0||(a==='toll'&&c.bell)||(P.style&&P.style!==S.style))return;
    if(a==='echo'&&(!c.last||(c.last==='toll'&&c.bell)))return;}
  else if(a==='brew'){const B=BREW[v];if(!B||!B.fight||!(S.brews[v]>0)||(B.range&&canHit(v)))return;}
  else if(!['strike','guard','potion','name'].includes(a))return;
  if((a==='strike'||SKRANGE[a])&&canHit(a))return;
  c.bag=false;
  if(c.bell&&a!=='toll'&&!(a==='echo'&&c.last==='toll')){
    c.bell=false;fx('bell','foe');fxT+=260;
    strikeFoe(bellDmg(),'The bell falls for #.',{sure:true,ranged:true});
    if(c.snared>0&&c.hp>0){c.stun=true;c.log.push('Snared, it cannot get clear. It is stunned.');fx('stun','foe');}
    if(c.hp<=0)return win();fxT+=420;}
  if(a==='strike'){const w=weapon(),ty=strikeType(w),m=mult(w.style,ty)*crackM(w.style,ty),braced=c.brace>0,ce=comboEff(w.style),wm=webMult(w.style),bs=w.style==='melee'&&wm>1,sg=w.style!=='melee'&&c.sigil,sb=w.style==='ranged'&&hasT('s4')&&ty!==wtype(w,fbody()),fg=w.style==='melee'&&c.forge;
    if(c.hv)heavyUp();if(c.pn)pinUp();if(c.bt)burstUp();fx('windup','hero',w.style);fxT+=170; // v0.09: a beat of anticipation: the axe goes back, the bow draws, the rod gathers light
    { // v0.26: a reed bed on Corve's isle hides you once, either way round: his shot loses you, or you shoot out of it and he never saw you coming
      const rb=c.key==='corve'?reedsIn():null;
      if(rb&&!c.ambush){rb.k='trodden';c.ambush=true;c.log.push('<span class="gold">Out of the reeds.</span> He is watching the water; you come at him from somewhere else.');fx('mark','hero','opening');} }
    if(w.style==='melee'&&c.riposte&&c.key==='rust'&&!c.colourwise&&colourIn()){const cl=colourIn();c.riposte=false;c.brace=0;c.colourwise=true;cl.k='colours0'; // v0.32: he will not cut at his own colours, once
      c.log.push('<span class="gold">He sees his own colours over you</span> and checks his blade. Yours goes in. Then he looks closer, and cuts the standard down.');fx('mark','foe','colours');fxT+=320;}
    if(w.style==='melee'&&c.riposte){const back=Math.round(Math.max(1,S.atk+w.pow-S.def)*1.5);c.riposte=false;S.hp-=back;fx('lunge','hero');fxT+=200;fx('block','foe');fx('hit','hero',back);
      c.log.push('He catches your blade and answers it: '+back+' damage to you.');}
    else{
      if(w.style!=='melee'){fx('shoot','hero',w.style==='ranged'?(ty==='crush'?'stone':'arrow'):ty);fxT+=230;}
      learnBody(c.key,ty);const op=opening(w.style),om=op?openMult(w.style):1,hg=highGround(w.style),cm=comboMult(w.style),ra=w.style==='melee'&&c.rally,de=w.style==='ranged'&&deadeye();let d=Math.max(1,Math.round((strikeBase()+rnd(0,2))*m*(c.charge?1.5:1)*om*cm*capMult(w.style)*wm*heavyM()));c.burstD=d;const tag=c.hv?'heavy':ra?'rally':cm>1?'combo':op?'opening':de?'deadeye':c.charge?'charge':hg?'high':bs?'backstab':sg?'sigil':sb?'spellbound':fg?'forge':m>=1.5?'weak':m<=.6?'resist':'';/* v0.23: the four bonuses tag first */c.charge=false;c.struck=true;c.shardB=0;c.lastSt=w.style;if(ra)c.rally=false;
      if(fg){c.forge=false;const h=Math.min(2,S.maxHp-S.hp);S.hp+=h;}
      const how=(c.hv?' <span class="gold">Heavy: ×'+HEAVY.mult+'.</span>':'')+(cm>1?' <span class="gold">'+(comboKey(w.style)?TALENT[comboKey(w.style)].name:'Lamplighter')+': +'+Math.round((cm-1)*100)+'%.</span>':'')+(bs?' <span class="gold">Backstab: +50%.</span>':'')+(sg?' <span class="gold">Sigil: +'+(w.style==='magic'?30:20)+'%.</span>':'')+(fg?' <span class="gold">Living forge: +4, you mend.</span>':'')+(sb?' <span class="gold">Spellbound: it carries '+ty+'.</span>':'')+(op?' <span class="gold">Opening: +'+Math.round((om-1)*100)+'%, '+OPENWHY[op]+'.</span>':'')+(c.charge?' <span class="gold">Charge: +50%.</span>':'')+(ra?' <span class="gold">Unbroken: double.</span>':'')+(de?' <span class="gold">Deadeye: +50%.</span>':'')+(m>=1.5?' It is weak to '+ty+'.':m<=.6?' It barely notices.':'')+(w.style==='ranged'&&dist()<=1?' Point-blank: half power.':'')+(hg?' <span class="gold">High ground.</span>':'');
      if(w.style==='ranged'){if(op==='aim')c.waim=1;c.aim=0;}if(op==='prey')c.prey=0;c.xtra=(c.pn?PIN.mult:1)*(op==='prey'?PIN.prey:1);strikeFoe(d,(c.poise?'You strike from your guard for #.':w.style==='ranged'?'Your shot lands for #.':w.style==='magic'?'Your '+ty+' lands for #.':'You strike for #.')+how,{touch:w.style==='melee',ranged:w.style!=='melee',magic:w.style==='magic',tag,opened:!!op});c.xtra=1;c.poise=false;heavyAfter();pinAfter();burstAfter();
      if(w.snare&&c.hp>0)c.snared=Math.max(c.snared,2);
      if(!c.veilMiss&&c.hp>0){wpnRule(w,braced);if(c.waim)wardAim();}c.waim=0; // v0.39: the warden's bow-ring
      if(!c.veilMiss&&c.hp>0&&ty==='fire')burnHedge();
      if(!c.veilMiss&&c.hp>0&&cm>1){ // v0.20: each bridge's switch notable lands its own effect
        if(ce==='stagger'&&!(c.slow>0)){c.slow=1;c.log.push('<span class="gold">Hit and run:</span> it reels and will move 1 tile less.');fx('stagger','foe');}
        else if(ce==='burn'){c.burn=Math.max(c.burn,2);c.burnDmg=Math.max(c.burnDmg||0,burnDmg());c.log.push('<span class="gold">Spell-blade:</span> the edge sets it burning.');fx('kindle','foe');}
        else if(ce==='pierce')c.log.push('<span class="gold">Spell arrow:</span> it goes clean through its armour.');}
      if(!c.veilMiss&&c.hp>0&&w.style==='ranged'&&hasT('s3')&&!c.sigil){c.sigil=true;c.log.push('<span class="gold">Sigil shot:</span> a sigil burns on it. Your magic on it lands 30% harder.');fx('mark','foe','sigil');}
      if(!c.veilMiss&&c.hp>0&&sb){if(ty==='fire'){c.burn=Math.max(c.burn,2);c.burnDmg=Math.max(c.burnDmg||0,burnDmg());fx('kindle','foe');}else if(ty==='water')c.soaked=Math.max(c.soaked,2);}
      if(!c.veilMiss&&c.hp>0&&(setOn('lamp')||hasT('h3'))&&!c.kindled){c.kindled=true;c.burn=Math.max(c.burn,2);c.burnDmg=Math.max(c.burnDmg||0,burnDmg());c.log.push('<span class="gold">Kindled:</span> the lamplighter\'s flame catches on it.');fx('kindle','foe');}
      if(w.style==='magic'&&hasT('a5')&&c.hp>0&&c.prism<=0&&!c.veilMiss){c.burn=Math.max(c.burn,2);c.burnDmg=Math.max(c.burnDmg||0,burnDmg());c.log.push('<span class="gold">Wildfire:</span> it catches and burns.');fx('kindle','foe');}
    }}
  else if(a==='guard'){c.lastSt=null;c.guard=true;const gw=guardWay();
    if(gw==='aim'){c.aim=2;c.log.push('You raise your guard and draw a bead. Your next shot is an Opening.');fx('guard','hero');fx('mark','hero','aim');
      if(S.cls==='ranger'&&setOn('hunt')){const h=Math.min(3,S.maxHp-S.hp);if(h>0){S.hp+=h;c.log.push('<span class="gold">Still hunter:</span> you breathe, and mend '+h+'.');fx('heal','hero',h);}}} // v0.32: the Ranger aims. v0.33: the Huntsman's set
    else{c.poise=true;c.stand=gw==='stand';c.log.push(gw==='stand'?'You plant your feet, axe up. A blow that lands gets an answer; your next strike +4.':'You raise your guard. Your next strike gains +4.');fx('guard','hero');if(gw==='stand')fx('mark','hero','plant');}}
  else if(a==='potion'){c.lastSt=null;S.potions--;const h=Math.min(potHeal(),S.maxHp-S.hp);S.hp+=h;const cl=c.pburn>0||c.webbed>0||c.pinned>0;c.pburn=0;c.webbed=0;c.pinned=0;c.log.push('You drink a potion and recover '+h+'.'+(cl?' Everything burning or clinging to you lets go.':''));fx('heal','hero',h);}
  else if(a==='brew'){c.lastSt=null;S.brews[v]--;
    {fx('shoot','hero',v==='flask'?'fire':v==='net'?'silk':'earth');fxT+=230;
      if(v==='flask'){const d=flaskDmg();c.hp=Math.max(0,c.hp-d);c.burn=Math.max(c.burn,2);c.burnDmg=Math.max(c.burnDmg||0,burnDmg());fx('kindle','foe');fx('hit','foe',d);c.log.push('The flask bursts over it for '+d+'. It is burning.');}
      else if(v==='net'){c.rooted=2;c.snared=Math.max(c.snared,3);c.veil=false;fx('web','foe');c.log.push('The net wraps it. It cannot move for 2 turns, and every hit lands +3.');}
      else{c.blind=true;fx('dust','foe');c.log.push('Grit in its eyes. Its next attack will miss.');}}
    sfx('chest');}
  else if(a==='name'){c.named=true;fx('sleep','foe');
    const next=c.phase<4?Math.floor(c.maxHp*(1-c.phase*.25)):c.hp-Math.round(c.maxHp*.15);
    const d=Math.max(1,c.hp-Math.max(next,0));c.hp=Math.max(0,c.hp-d);fx('hit','foe',d);c.stun=true;
    c.log.push('"Anath." He hears it. For a moment he has to be what it names, and it costs him '+d+'. He loses his next move.');}
  else{
    if(a==='echo'){c.log.push('Echo.');fx('echo','hero');fxT+=180;gift(c.last);}
    else{gift(a);c.last=a;if(P.style)c.lastSt=P.style;}
    fx('stir','hero');c.cd[a]=P.cd+1;if(hasT('b4')&&!c.forge){c.forge=true;c.log.push('<span class="gold">Living forge:</span> your blade glows. Next melee strike +4, and you mend 2.');fx('mark','hero','forge');}
  }
  if(S.hp<=0){defeat();if(!S.c)return;} // the grave lamp can keep you in the fight
  if(c.hp<=0)return win();
  fxT+=400;enemyAct(false);
}
function enemyAct(again){
  const c=S.c,e=EN[c.key];
  if(c.burn>0){burnHedge();if(c.hp<=0)return win();const b=c.burnDmg;c.burn--;c.hp=Math.max(0,c.hp-b);c.log.push('It burns for '+b+'.');fx('burn','foe',b);if(c.hp<=0)return win();fxT+=200;}
  if(c.bellAt){bellFall();if(S.hp<=0){defeat();if(!S.c)return;}if(c.hp<=0)return win();} // v0.34 (answer 79): the bell he cut comes down
  if(c.omen){omenFall();if(S.hp<=0){defeat();if(!S.c)return;}} // v0.60: what it warned you of
  if(phaseCheck())return endTurn();
  if(c.tr==='frenzied'&&!c.frenzy&&c.hp<=c.maxHp/2){c.frenzy=true;c.atk+=3;c.log.push('<span class="bad">It shrieks and turns savage: +3 attack.</span>');fx('frenzy','foe');fxT+=420;}
  if(c.stun){c.stun=false;c.log.push(c.name+' reels and loses its move.');fx('stun','foe');return endTurn();}
  if(shieldTurn()||fleeTurn()||callTurn())return; // v0.34: a hurt brood monster runs for home; v0.35: or calls its brood; v0.36: or a brood-mate steps in front of it
  const it=intent(),t=it.t;c.brace=0;c.riposte=false;if(c.briar>0)c.briar--;if(c.prism>0)c.prism--;
  foeMove(it);
  const far=t==='toll'&&tollFar()&&dist()<=2; // v0.28: his toll carries in the belfry
  if(needsRange(t)&&!far&&!foeCanHit(it.style,c.fx,c.fz)&&hunts()&&c.rooted<=0&&(c.hunt||0)<3){c.hunt=(c.hunt||0)+1;c.log.push('<span class="bad">'+c.name+' will not be kept at arm\'s length. It comes on faster and harder: +'+c.hunt+' move, next blow +'+(20*c.hunt)+'%.</span>');fx('frenzy','foe');fxT+=300;c.i--;return endTurn();}
  if(needsRange(t)&&!far&&!foeCanHit(it.style,c.fx,c.fz)){c.log.push(c.name+(c.rooted>0?(c.pinF?' tears at the pin in its foot and stays where it is. Its attack is still coming.':' strains against the net. It cannot reach you.'):dist()>1?' moves to reach you. Its attack is still coming.':' circles you.'));c.i--;return endTurn();}
  if(it.raw==='echo')fx('echo','foe');
  if(t==='brace'){c.brace=4;c.log.push(c.name+' braces.');fx('guard','foe');}
  else if(t==='veil'){c.veil=true;c.log.push(e.boss?'He breathes out dust, the way she did.':'She beats her wings and vanishes in dust.');fx('dust','foe');}
  else if(t==='briar'&&c.key==='brakka'&&!hedgeBy(c.fx,c.fz)){c.log.push('<span class="gold">He reaches for the hedge and there is none.</span> No thorns.');fx('mark','foe','bare');}
  else if(t==='briar'){c.briar=3;c.thorn=6;c.log.push('Thorns stand up all over him.');fx('thorns','foe');
    const lash=hedgeBy(c.hx,c.hz);if(lash){const d=Math.max(1,7+band()-S.def);S.hp-=d;fxT+=260;fx('hedgelash','hero',[[lash.c,lash.r]]);fx('hit','hero',d);c.log.push('<span class="bad">The wall beside you lashes out for '+d+'.</span>');}} // v0.27: his walls are no place to stand while he grows a coat
  else if(t==='charge'){c.log.push(e.words?e.words.chargeLog:'He lifts the bell. It blots out the light.');fx('bellup','foe');}
  else if(t==='riposte'){c.riposte=true;c.log.push(e.boss?'He settles into the Rust Knight\'s guard.':'He settles his guard and waits for your blade.');fx('guard','foe');
    if(c.key==='rust'&&c.arena){c.brace=4;fx('mark','foe','shield'); // v0.32 (answer 50): his shield turns arrows and spells while he waits
      if(S.style!=='melee'){c.foeCharge=true;c.log.push('<span class="bad">No blade comes. He comes on behind the shield:</span> his next blow is charged.');} // and if no blade comes, he stops waiting
      const cl=colourIn();if(cl&&c.colourwise){cl.k='colours0';c.log.push('<span class="bad">He knows that trick now.</span> He cuts the standard over you down first.');fxT+=260;fx('mark','foe','cut');}}}
  else if(t==='prism'){c.prism=3;if(prismReads()){c.prism=2;c.prismSt=c.lastSt||S.style;const mb=mirrorDmg(),pn=mb>0?paneBy():null; // v0.33 (answer 50): she reads you. She shows you your own blow, and catches the weapon you struck with
      if(pn){pn.k='pane0';c.log.push('<span class="gold">The pane beside you takes the light she throws</span>, and bursts.');fx('shatter','hero',[pn.c,pn.r]);fxT+=320;}
      else if(mb>0){S.hp-=mb;c.log.push('<span class="bad">She shows you your own blow</span>: '+mb+' to you.');fx('mark','foe','mirror');fxT+=200;fx('hit','hero',mb);fxT+=200;}
      c.log.push('Light bends around her. <span class="bad">She has caught your '+(WPN[S.wield[c.prismSt]]||{name:STYLE[c.prismSt].name}).name.toLowerCase()+'</span>: it will come back at you.');fx('echo','foe');}
    else{c.prismSt='magic';c.log.push('Light bends around '+(e.boss?'him':'her')+'. Spells will come back to you.');fx('echo','foe');}}
  else if(t==='sleep'&&!again){c.log.push('Your eyes close. You cannot stop them.');fx('sleep','hero');fxT+=620;c.lastT='sleep';c.i++;return enemyAct(true);}
  else if(t==='sleep'){c.log.push('He hums.');}
  else if(t==='toll'&&ropeBy()&&!byLamp(ropeBy(),c.fx,c.fz)){const rp=ropeBy(),d=6+2*band();rp.k='rope0';c.rung=true;c.hp=Math.max(0,c.hp-d);c.foeCharge=false;c.hunt=0; // v0.28: the tower answers his bell
    fx('bellup','foe');fxT+=260;fx('ropebell','foe',[rp.c,rp.r]);fxT+=360;fx('hit','foe',d);
    c.log.push('<span class="gold">You haul on the rope. The great bell answers his</span> and rings him like a cup: '+d+'. His own bell never falls. The rope comes down.');if(c.hp<=0){c.lastT=t;return win();}}
  else{
    let d=it.dmg;c.foeCharge=false;c.hunt=0;
    if(t==='toll'&&ropeBy()){c.log.push('<span class="bad">He has a hand on the rope beside you.</span> It will not ring.');fx('mark','foe','held');fxT+=300;} // v0.28 (answer 50): Aldous holds the rope by you
    fx('windup','foe',it.style);fxT+=300; // v0.09: the foe rears back and glows red before it strikes
    if(t==='toll'){fx('bell','hero');fxT+=260;}else if(t==='storm'){fx('storm','hero');}else if(t==='quake'){fx('boom','hero');}
    else if(it.style!=='melee'||dist()>1){fx('shoot','foe',t==='kindle'?'fire':t==='undertow'?'water':t==='web'?'silk':it.style==='ranged'?'arrow':'dream');fxT+=230;}else fx('lunge','foe');
    const pl=it.raw==='echo'&&c.key==='twin'?pillarBy():null; // v0.25: the stone beside you takes the echo
    if(pl){pl.k='rubble';c.log.push('<span class="gold">The echo slams into the pillar beside you instead.</span> It rings, and cracks.');fx('echoed','hero',[pl.c,pl.r]);fxT+=200;}
    else if(c.blind&&t!=='quake'){c.blind=false;c.log.push(c.name+' swings blind and misses.');fx('miss','hero');}
    else if(c.pveil&&t!=='quake'){c.pveil=false;c.log.push('The blow goes through dust where you were standing.');fx('miss','hero');}
    else if(hasT('g4')&&!c.shadow&&t!=='quake'){c.shadow=true;c.ambush=true;c.log.push('<span class="gold">Shadowstep:</span> you slip aside and the blow finds nothing. Your next strike is an Opening.');fx('miss','hero');fx('mark','hero','shadowstep');}
    else if(c.pripo){c.pripo=false;const back=riposteDmg();c.hp=Math.max(0,c.hp-back);fx('block','hero',0);fxT+=180;fx('lunge','hero');fx('hit','foe',back);
      c.log.push('You turn the blow aside and answer it for '+back+'.');if(WPN[S.wield.melee].snare)c.snared=Math.max(c.snared,2);}
    else{
      const blocked=c.guard&&t!=='storm';
      if(blocked)d=Math.ceil(d*(t==='toll'?.8:.4)*wardBlock(t)); // v0.39: the warden's eye-ring
      const rb=c.key==='corve'&&(t==='pin'||it.style==='ranged')?reedsIn():null; // v0.26: the reeds on his isle
      if(rb){d=Math.round(d*.6);rb.k='trodden';c.log.push('<span class="gold">The reeds take it.</span> He shoots at a shape that is mostly reed, and poles round for the angle: that stand is trodden flat.');fx('miss','hero');sfx('st_marsh');}
      const hb=c.key==='brakka'&&t==='heavy'?hedgeBy(c.hx,c.hz):null; // v0.27: his heavy swing catches in his own hedge
      if(hb){d=Math.ceil(d*.5);hb.k='ash';c.log.push('<span class="gold">His swing tears the thorn wall out</span> and lands at half.');fx('hedgetear','hero',[[hb.c,hb.r]]);}
      const sh=c.key==='silk'&&t==='web'?shaftIn():null; // v0.30: daylight burns her thread, then she spins that well shut (answer 50)
      if(sh){d=Math.ceil(d*.6);sh.k='shaft0';c.log.push('<span class="gold">The daylight burns her thread</span> before it can hold. She looks up, and spins the well-mouth shut.');fx('woven','hero',[sh.c,sh.r]);fxT+=320;}
      const fl=c.key==='gorm'&&t==='quake'&&c.arena?flagIn():null; // v0.31: the old stone holds once; then his roots drag you off it (answer 50)
      if(fl&&!c.rootwise){d=Math.ceil(d*.5);c.rootwise=true;c.log.push('<span class="gold">The old stone holds.</span> The ground heaves all round it, and his roots break on cut stone. He goes very still, and thinks about it.');fx('stonehold','hero',[fl.c,fl.r]);fxT+=320;}
      else if(fl){const to=dragTo();d=Math.ceil(d*.75);if(to){c.hx=to[0];c.hz=to[1];fx('rootdrag','hero',[fl.c,fl.r,to[0],to[1]]);fxT+=200;fx('hmove','hero',to);fxT+=300;}c.log.push('<span class="bad">His roots come up round the stone</span> and drag you off it, toward him.');}
      d=offbHit(d);S.hp-=d;fx(blocked?'block':'hit','hero',d);
      const sf=blocked&&c.stand&&dist()<=1&&S.hp>0&&c.hp>0; // v0.32: the Warrior stands fast and answers
      c.log.push(c.name+(t==='heavy'?' lands a heavy blow for ':t==='toll'?(e.words?e.words.toll:' brings the bell down for '):t==='undertow'?' pulls you under for ':t==='storm'?' calls lightning down for ':t==='kindle'?' throws a coal for ':t==='pin'?' pins you with a shot for ':t==='web'?' throws a web over you for ':t==='quake'?' shakes the ground for ':' hits you for ')+d+(blocked?' through your guard.':'.'));
      if(sf){const back=standDmg();c.hp=Math.max(0,c.hp-back);fxT+=160;fx('lunge','hero');fx('mark','hero','stand');fx('hit','foe',back);c.log.push('<span class="gold">Stand fast:</span> you take it on the haft and answer for '+back+'.');if(c.hp<=0){c.lastT=t;return win();}}
      if((worn('r_thorn')||worn('r_bramble'))&&it.style==='melee'&&dist()<=1&&c.hp>0){c.hp=Math.max(0,c.hp-2);c.log.push('Your '+(worn('r_thorn')?'thorn':'bramble')+' ring bites back for 2.');fx('hit','foe',2);if(c.hp<=0){c.lastT=t;return win();}}
      if(c.tr==='swift'&&dist()<=1&&S.hp>0&&c.hp>0&&!(c.rooted>0)&&!(c.snared>0))dartOff(); // v0.33 (review 2 Fix: tempers, second pass): a Swift one bites and darts off
      if(t==='undertow'){const h=Math.min(c.maxHp-c.hp,Math.round(d*1.5));if(h>0){c.hp+=h;c.log.push('He swells with what he took: +'+h+'.');fx('tide','foe');fx('heal','foe',h);}}
      if(t==='kindle'){c.pburn=3;c.log.push('You are burning.');fx('kindle','hero');}
      else if(c.tr==='ember'&&!worn('emberheart')){c.pburn=Math.max(c.pburn,2);c.log.push('Embers cling to you: you burn for 2 turns.');fx('kindle','hero');}
      if((t==='pin'||t==='web')&&worn('weavershawl'))c.log.push('It slides off the Weaver\'s shawl. Nothing holds you.');
      else if(t==='pin'&&rb){c.log.push('Nothing pins you: the shot is in the reeds.');}
      else if(t==='pin'){c.pinned=2;c.log.push('You are pinned: you cannot change style next turn.');}
      else if(t==='web'&&sh){}
      else if(t==='web'){c.webbed=2;c.log.push('Silk binds your gifts for two turns.');fx('web','hero');}
    }
  }
  if(it.raw!=='echo')omenSet(t); // v0.60
  if(t==='hit')bellCut(); // v0.34 (answer 79): after a plain blow in his belfry, Aldous cuts a rope near you
  if(it.raw!=='echo')c.lastT=t;
  endTurn();
}
function phaseCheck(){ // Oruun wakes into his children at 75%, 50% and 25%
  const c=S.c;if(!EN[c.key].boss||c.hp<=0)return false;
  const want=c.hp<=c.maxHp*.25?4:c.hp<=c.maxHp*.5?3:c.hp<=c.maxHp*.75?2:1;
  if(want<=c.phase)return false;
  c.atk+=WAKEATK*(want-c.phase);c.phase=want;c.i=0;c.brace=0;c.veil=false;c.briar=0;c.riposte=false;c.prism=0;fxT+=200;fx('roar','foe');
  c.log.push('He wakes a little further, into '+PHASENAME[want]+'. He fights '+STYLE[PHASE[want].style].name.toLowerCase()+' now.');
  return true;
}
function endTurn(){
  const c=S.c;
  godTurn(); // v0.61 (oruun.js)
  c.guard=false;c.stand=false;c.hv=0;c.pn=0;c.offb=0;c.lastBlow=0;if(c.aim>0)c.aim--;if(c.prey>0)c.prey--;c.i++;c.ap=Math.max(1,cMove()-(c.legs||0));c.legs=0;c.opp=false;c.rounds=(c.rounds||0)+1;if(S.cls==='mage'&&BIGNEXT.includes(thenMove())&&c.hp>0)fx('mark','hero','foresee'); // v0.32: the Mage hears a big move coming two turns out // v0.30: rounds fought, so first-time tips can step aside
  for(const k in c.cd)if(c.cd[k]>0)c.cd[k]--;
  if(c.soaked>0)c.soaked--;if(c.slow>0)c.slow--;if(c.snared>0)c.snared--;if(c.pinned>0)c.pinned--;if(c.webbed>0)c.webbed--;if(c.rooted>0&&!--c.rooted)c.pinF=0;
  groundTurn();if(c.hp<=0)return win();
  if(c.pburn>0&&S.hp>0){const b=burnOnYou();c.pburn--;S.hp-=b;c.log.push('You burn for '+b+'.');fxT+=200;fx('burn','hero',b);}
  if(S.hp<=0){defeat();if(!S.c)return;}
  if(c.hp<=0)return win();
  if(hasT('m5')&&!c.rallied&&S.hp>0&&S.hp<S.maxHp/2){c.rallied=true;c.rally=true;const h=Math.min(8,S.maxHp-S.hp);S.hp+=h; // v0.17: Unbroken
    c.log.push('<span class="gold">Unbroken.</span> You will not go down like this: +'+h+', and your next melee strike hits twice as hard.');fx('rally','hero',h);}
}
function questKill(kind,lines){
  for(const id in QUESTS){const Q=QUESTS[id],q=S.quests[id];
    if(!q||!questOn(id)||Q.mob!==kind||q.st!==1||q.n>=Q.need)continue;
    q.n++;
    if(q.n<Q.need){lines.push('<span class="calm">'+Q.name+': '+q.n+' of '+Q.need+'.</span>'+(Q.mid&&q.n===Q.mid.at?'<br>'+Q.mid.run():''));continue;}
    if(Q.road){q.st=2;lines.push('<span class="gold">'+Q.name+':</span> the last Stone-kin falls apart around a quarryman\'s chisel. Someone carried this up here. Take it to the sealed slab at the top of the quarry.');}
    else if(Q.choice){q.st=2;lines.push('<span class="gold">'+Q.name+':</span> '+EVENTS[Q.choice].hint);} // v0.75: a choice waits on the map (people.js questEv)
    else{const ch=typeof CHAIN!=='undefined'&&CHAIN[id];q.st=ch?2:9;const extra=Q.reward()||''; // v0.28: a class quest goes on to steps 2 and 3
      lines.push('<span class="gold">'+(ch?Q.name+', step 1 of 3 done.':'Quest done: '+Q.name+'.')+'</span> '+Q.giver+' sends '+Q.pay+'.'+(extra?'<br>'+extra:'')+(ch?'<br><span class="calm">'+herName(ch.next)+'</span>':''));}
  }
}
function win(){
  const c=S.c,e=EN[c.key];c.hp=0;fx('die','foe');S.c=null;S.wins++;S.px=c.hx;S.pz=c.hz;if(c.arena)arenaOut(c.retL,c.ret[0],c.ret[1]);
  if(e.boss){S.powers.push('dream');S.end='win';S.screen='ending';return;}
  const T=TEMPER[c.tr]||null,rew=T?T.rew:1,xpG=Math.round(e.xp*rew);
  const ksC=ksWin(c,e,e.mob?S.mobs[c.mob]:null); // v0.76: a keepsake gets its own beat at the top (classes.js)
  const gold=Math.round(e.gold*[1,1.5,2][band()]*rew);
  const lines=[],chips=[];fxT+=380;fx('coins','foe',gold);Object.assign(FXQ[FXQ.length-1],{fhp:0,fmax:c.maxHp});
  if(e.fall)lines.push('<i>'+e.fall+'</i><br>');
  const cards=[],card=(ic,tag,name,desc,foot,cl,sh)=>cards.push(giftCard(ic,tag,name,desc,foot,cl,sh)); // v0.14: a demigod's gifts as cards; v0.38: folded (foes.js giftCard)
  if(e.gift&&!has(e.gift)){S.powers.push(e.gift);const eq=S.equip.length<SLOTS,P=POW[e.gift];if(eq)S.equip.push(e.gift);
    card(P.icon,'New skill · '+(P.style?STYLE[P.style].name:'any style'),P.name,P.desc,eq?'Ready in your fight panel.':'Skill slots full: swap it in from your Kit.');}
  if(e.weapon&&!S.weapons.includes(e.weapon)){const w=WPN[e.weapon];S.weapons.push(e.weapon);S.wield[w.style]=e.weapon;
    card(w.icon,'New weapon · '+STYLE[w.style].name,w.name,w.desc,'In your hands now.');}
  if(MARK[c.key]&&!(S.relics||{})[c.key]){(S.relics=S.relics||{})[c.key]=true;const M=MARK[c.key];card(M.spr,'Seal relic · for Emberfall',M.relic,(M.job?M.job+' ':'')+'Every two landmarks add 1 to the Hearth.','Raise it in the Hearth panel: '+MARKCOST[0]+' Salvage, '+MARKCOST[1]+' Provisions.','','Raise it in Emberfall as the '+M.name+'.');} // v0.24: seal relics
  if(GEARDROP[c.key]){const k=GEARDROP[c.key],had=ownItem(k);gainItem(k);if(!had&&ITEM[k]){const I=ITEM[k];card(I.icon,'New gear · '+GSLOT[slotFor(k)].name,rarTag(rarOf(k))+I.name,I.desc,worn(k)?'You put it on.':'In your Kit.','relic');}}
  if(e.champ){const mk=MATOF(e.champ);S.mats[mk]=(S.mats[mk]||0)+3;lines.push('<span class="gold">A crowned champion is gone for good.</span> <span class="calm">You take 3 pieces of '+MAT[mk].name.toLowerCase()+'</span> ('+S.mats[mk]+' carried).<br>');if(e.loot&&!ownItem(e.loot)){gainItem(e.loot);const I=ITEM[e.loot],r=rarOf(e.loot);card(I.icon,rarTag(r)+'Trophy · '+GSLOT[slotFor(e.loot)].name,I.name,I.desc,worn(e.loot)?'You put it on.':'In your Kit.','r-'+r);}} // v0.24: a champion's trophy is an Epic card
  if(e.mob&&!e.champ){const mk=MATOF(c.key);if(mk){const n=c.key==='nightmare'?1:(Math.random()<.35?2:1)+(c.tr==='grizzled'||c.tr==='hulking'?1:0);S.mats[mk]=(S.mats[mk]||0)+n;chips.push([MAT[mk].icon,MAT[mk].name+' ×'+n,S.mats[mk]+' carried']);if(!S.flags.mathint){S.flags.mathint=true;lines.push('<span class="calm">Every monster leaves something.</span> Wenna in Emberfall brews it into flasks, nets and potions.');}}}
  if(e.mob){const dk=Object.keys(ITEM).find(k=>ITEM[k].drop===c.key);if(dk&&!ownItem(dk)&&Math.random()<(c.tr==='grizzled'?.6:c.tr?.35:.25))lines.push(gainItem(dk));}
  chips.unshift(['i_coin','+'+gold+' gold',S.gold+gold+' in your purse'],['i_xp','+'+xpG+' experience','']);
  if(!e.mob)haul(20,40,chips);else if(e.champ)haul(10,16,chips);else if(c.key!=='nightmare'){const m0=S.mobs[c.mob];haul(hasMark('corve')?1:0,rnd(1,3)+(m0&&m0.nest?3:0),chips);} /* v0.31: the Huntsman's stone */ // v0.20: beating things pays the village
  if(c.tr==='grizzled')lines.push('<span class="calm">Emberfall will be telling this one for a week: the old '+EN[c.key].name+' is gone.</span>');
  if(T)lines.unshift('<span class="gold">'+T.name+' spoils:</span> more gold and experience than a plain one'+(c.tr==='grizzled'||c.tr==='hulking'?', and an extra '+(MAT[MATOF(c.key)]||{name:'piece'}).name.toLowerCase():'')+'.');
  if(worn('r_bone')&&S.hp<S.maxHp){const h=Math.min(5,S.maxHp-S.hp);S.hp+=h;lines.push('Your sexton\'s ring mends '+h+'.');}
  {const b=S.flags.bounty;if(b&&!b.done&&c.mob===b.i&&c.key===b.k){b.done=true;b.name=mobName(S.mobs[c.mob]||{k:c.key,tr:c.tr});lines.push('<span class="gold">Hild\'s bounty is down.</span> Walk up to her in Emberfall to be paid: <span class="gold">'+b.gold+' gold</span>, Salvage, and whatever else is in Aske\'s book.');}} // v0.16; v0.30 (plan item 5): Hild pays it, in Emberfall
  if(!e.mob||e.champ||c.tr==='grizzled')deed(!e.mob?'seal':e.champ?'champ':'grizzled',!e.mob?e.name.split(',')[0]:e.name);
  const lvl=S.lvl;S.gold+=gold;gainXp(xpG);
  chips[1][2]=S.xp+' of '+need()+' to level '+(S.lvl+1);
  const up=S.lvl>lvl?'<div class="lvlup"><b>Level '+S.lvl+'!</b><small>+'+4*(S.lvl-lvl)+' max health'+(Math.ceil(S.lvl/2)-Math.ceil(lvl/2)>0?', +'+(Math.ceil((S.lvl)/2)-Math.ceil(lvl/2))+' attack':'')+', fully healed. <span class="gold">+'+(S.lvl-lvl)+' talent point'+(S.lvl-lvl>1?'s':'')+': open your Kit.</span></small></div>':'';
  if(up){fxT+=420;fx('lvlup','hero',S.lvl);Object.assign(FXQ[FXQ.length-1],{fhp:0,fmax:c.maxHp});}
  if(e.mob){const m=S.mobs[c.mob];m.alive=false;m.dead=S.turn;S.kills++;(S.flags.kk=S.flags.kk||{})[c.key]=S.turn;if(m.nest)nestBreak(m,c.key,lines);if(m.raid)raidWin(m,lines);questKill(e.champ?'champ':c.key,lines);if(e.qb)chainWin(c.key,lines);helpWin(c,lines);shieldWin(c,lines);const lh=lendHint();if(lh)lines.push(lh);wornKill(S.wield[S.style],lines);}
  else{S.cleared[c.node]=true;const n=sealsDone(),sr=sealRise(n),so=[];addStir(sr,so,'seal');if(n===HELD.from)so.push('<b>He is close now.</b> Dawn can push the Stir no lower than '+stirHeld()+'.');
    if(c.key==='hob')hobFell(lines); // v0.78: the marsh lets go (echoes.js)
    S.flags.cart=S.turn; // v0.23: the cart stands by the gate for a day
    lines.push('<span class="stir">The seal breaks: the Stir rises '+sr+'.</span> '+so.join(' ')+' <span class="gold">Emberfall\'s carts come back full.</span>'); /* v0.38: shorter, so the folded win screen reaches Continue sooner */sfx('cart');
    lines.unshift('<div class="sealbar"><b>Seal '+n+' of 12 broken</b><span>'+Array.from({length:12},(_,i)=>'<i class="'+(i<n?'on':'')+(i===n-1?' new':'')+'"></i>').join('')+'</span></div>');
    {const h=lendHint();if(h)lines.push(h);}
    if(LANDTIP[sealsDone()])lines.push('<span class="calm">'+LANDTIP[sealsDone()]+'</span>');
    if(sealsDone()===12)lines.push('<span class="gold">The last seal breaks. The Gate below the lake stands open.</span>');
    if(c.key==='twin'&&S.quests.quarry.st<9){S.quests.quarry.st=9;S.gold+=30;lines.push('<span class="gold">Quest done: '+QUESTS.quarry.name+'.</span> The village sends 30 gold, and asks you not to say what you found.');}}
  if(!e.mob){const q=lines.indexOf(e.fall?'<i>'+e.fall+'</i><br>':'');if(e.fall&&q>=0){lines.splice(q,1);lines.push('<p class="quote">'+e.fall+'</p>');}
    lines.splice(1,0,cards.join(''));}
  else if(cards.length)lines.push(cards.join(''));
  const chipH='<div class="spoils">'+chips.map(([ic,t,sub,v])=>'<span class="chip'+(v?' v':'')+'"><img alt="" src="'+url(ic)+'"><span><b>'+t+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span></span>').join('')+'</div>';
  notice(c.name+' falls',e.mob?ksC+up+chipH+lines.join(' '):lines.slice(0,2).join('')+up+chipH+lines.slice(2).join(' '),'map');
}
function defeat(){
  if(S.c&&worn('gravelamp')&&!S.c.lamp){S.c.lamp=true;S.hp=1;addStir(3);S.c.log.push('The Gravedigger\'s lamp flares. You stay on your feet with 1 health. The Stir rises by 3.');fx('heal','hero',0);return;}
  if(S.c)deed('fell',(EN[S.c.key].mob&&!EN[S.c.key].champ?'A '+EN[S.c.key].name:EN[S.c.key].name.split(',')[0]));
  fxT+=200;fx('die','hero');fxT+=600;const boss=S.c&&EN[S.c.key].boss,ac=S.c&&S.c.arena?S.c:null;S.c=null; // v0.10: let the killing blow land, then a slow fall before the notice
  if(S.woke){S.end='collapse';S.screen='ending';return;}
  S.hp=S.maxHp;const lost=Math.ceil(S.gold*dif().lose);S.gold-=lost;S.L='s';S.px=NODES[0].c;S.pz=NODES[0].r;if(ac){arenaOut('s',S.px,S.pz);S.L=ac.arena;S.px=ac.hx;S.pz=ac.hz;}
  for(let i=0;i<8;i++){S.turn++;stirTurn([]);if(S.end)break;}
  const tam=homeQ()&&homeQ().st===2;if(tam)homeQ().st=1; // v0.29: fall while walking Tam home and he runs back
  notice('You fall','You wake in Emberfall the next morning. Someone carried you back and helped themselves to '+lost+' gold for the trouble. '+(tam?'<span class="bad">Tam ran back into the Thornwood when you went down.</span> ':'')+(boss?'He has gone back under, for now.':'Look at what beat you: how it fought, what its body shrugs off, and what you carried.'),'village');
}

/* v0.13: the next goal. Vessa first; after her, the nearest unbroken seal you can walk to; Oruun once all twelve are broken.
   Shown as a pillar of light on the map, a pill at the top of the view (tap it to walk that way) and a gold dot on the minimap. */
let goalKey='',goalVal=null;
function nextGoal(){
  if(S.px===undefined||S.screen==='title')return null;
  const done=sealsDone(),key=S.L+S.px+','+S.pz+'|'+done+'|'+Object.keys(S.cleared).length+'|'+(S.powers||[]).join('')+pinKey();
  if(key===goalKey)return goalVal;goalKey=key;
  {const pg=pinGoal();if(pg)return goalVal=pg;} // v0.77: a pinned quest leads (pins.js)
  const far=bfs(999).d,cand=[];
  NODES.forEach(n=>{if(!n.enemy||S.cleared[n.id])return;if(n.boss&&done<12)return;const w=n.L===S.L?n:doorTo(S.L,n.L);if(!w)return;
    let best=1e9;for(const [a,b] of DIRS4){const k=kAt(w.c+a,w.r+b);if(k in far)best=Math.min(best,far[k]+1);}
    if(mdist(w.c,w.r,S.px,S.pz)===0)best=0;if(best<1e9)cand.push([n,best,w]);});
  cand.sort((x,y)=>(x[0].id===1?-1e6:0)+x[1]-((y[0].id===1?-1e6:0)+y[1]));
  if(!cand.length)return goalVal=null;
  const [n,d,w]=cand[0],e=EN[n.enemy],dx=w.c-S.px,dz=w.r-S.pz;
  const dir=(dz<-1?'N':dz>1?'S':'')+(dx>1?'E':dx<-1?'W':'');
  return goalVal={id:n.id,c:w.c,r:w.r,L:S.L,name:e.name.split(',')[0].replace(/^The /,'the '),where:n.name,d,dir};
}
/* ---------- walking the world, a few tiles at a time ---------- */
const DIRS4=[[0,-1],[1,0],[0,1],[-1,0]];
function passable(L,c,r){
  const t=tileAt(L,c,r);
  if(SOLID.includes(t))return false;
  if((t==='u'||t==='W')&&!has('kindle')&&!gapOpen(L,c,r))return false; // v0.35: the burners' gap (finds.js)
  if(t==='F'&&!has('undertow'))return false;
  if(t==='R'&&!has('quake'))return false;
  if(t==='G'&&sealsDone()<12)return false;
  if(L==='s'&&r>=21&&(bldBlock(c,r)||homeBlock(c,r)))return false; // v0.21: what Emberfall has built stands in the way (v0.23: and the homes)
  if(L==='s'&&c===DOOR[0]&&r===DOOR[1]&&!S.flags.quarry)return false;
  if(L==='s'&&PEOPLE.orrin.kiln[0]===c&&PEOPLE.orrin.kiln[1]===r)return false; // v0.37: Orrin's kiln
  return true;
}
const gateWhy=(L,c,r)=>{const t=tileAt(L,c,r);
  if(t==='u')return 'A wall of living thorns. Fire would clear it.';
  if(t==='W')return 'Webs as thick as rope. Fire would clear them.';
  if(t==='F')return 'Deep, fast water. Something that commands water could part it.';
  if(t==='R')return 'Fallen rubble. The ground itself would have to move it.';
  if(t==='G')return 'The Gate. '+sealsDone()+' of its 12 seals are broken.';
  if(L==='s'&&c===DOOR[0]&&r===DOOR[1])return 'A sealed slab of quarry stone. You cannot shift it by hand.';
  return '';};
const siteAt=(L,c,r)=>(SITE[L]||{})[kAt(c,r)];
const blocksSite=(L,c,r)=>{const id=siteAt(L,c,r);return id!==undefined&&id>0&&!S.cleared[id];};
const mobAt=(L,c,r)=>S.mobs.findIndex(m=>m.alive&&m.L===L&&m.c===c&&m.r===r);
const fragAt=(L,c,r)=>FRAGS.findIndex(f=>f[0]===L&&f[1]===c&&f[2]===r);
const chestAt=(L,c,r)=>CHESTS.findIndex(f=>f[0]===L&&f[1]===c&&f[2]===r);
function bfs(maxD){ // tiles you can reach this turn; dream ground costs 2; you cannot walk through monsters or past an unbeaten demigod
  const L=S.L,d={},prev={},start=kAt(S.px,S.pz),bk=[[start]];d[start]=0;
  const occ=new Set(S.mobs.filter(m=>m.alive&&m.L===L).map(m=>kAt(m.c,m.r)));
  for(let cost=0;cost<bk.length;cost++){const b=bk[cost];if(!b)continue;
    for(const k of b){if(d[k]!==cost||cost>=maxD)continue;const c=kC(k),r=kR(k);
      if(k!==start&&(blocksSite(L,c,r)||'v^'.includes(tileAt(L,c,r))))continue;
      for(const [a,bb] of DIRS4){const cc=c+a,rr=r+bb,n=kAt(cc,rr);
        if(!inMap(cc,rr)||!passable(L,cc,rr)||occ.has(n))continue;
        const nc=cost+stepCost(L,cc,rr);if(nc>maxD||(n in d&&d[n]<=nc))continue;d[n]=nc;prev[n]=k;(bk[nc]||(bk[nc]=[])).push(n);}}}
  return {d,prev};
}
function budget(path){const out=[];let used=0;for(const p of path){used+=stepCost(S.L,p[0],p[1]);if(used>walkN())break;out.push(p);}return out;}
function trace(prev,k){const out=[];while(k in prev){out.unshift([kC(k),kR(k)]);k=prev[k];}return out;}
function reachable(){return bfs(walkN()).d;}
let walk=null,zoomed=false,worldBusy=false;
function plan(c,r){ // returns {path, charge} for a tap on (c,r)
  const L=S.L,mi=mobAt(L,c,r);
  if(mi>=0){
    const {d,prev}=bfs(walkN());let best=null;
    for(const [a,b] of DIRS4){const k=kAt(c+a,r+b);if(k in d&&(best===null||d[k]<d[best]))best=k;}
    if(best!==null&&!blocksSite(L,kC(best),kR(best)))return {path:trace(prev,best),charge:mi};
    const far=bfs(999);let b2=null;for(const [a,b] of DIRS4){const k=kAt(c+a,r+b);if(k in far.d&&(b2===null||far.d[k]<far.d[b2]))b2=k;}
    return b2===null?null:{path:budget(trace(far.prev,b2))};
  }
  if(!passable(L,c,r))return null;
  const all=bfs(999),k=kAt(c,r);if(!(k in all.d))return null;
  return {path:budget(trace(all.prev,k))};
}
function planTo(c,r){const all=bfs(999);let b=null;for(const [x,y] of DIRS4){const k=kAt(c+x,r+y);if(k in all.d&&siteAt(S.L,c+x,r+y)===undefined&&(b===null||all.d[k]<all.d[b]))b=k;}return b===null?null:{path:budget(trace(all.prev,b))};} // v0.27: up to someone, not onto them
function tapTile(c,r,on){ // on: the trip this walk belongs to (stride.js)
  if(S.screen!=='map'||worldBusy||busy||walking){tripHalt();return false;}
  if(!on)trip=null;
  const L=S.L,mi=mobAt(L,c,r),pid=mi<0?personAt(L,c,r):'';
  const plk=mi<0&&!pid?placeTap(L,c,r):'';if(plk&&near1(c,r)){openPlace(plk);render();return true;} // v0.69: touch the thing itself (places.js)
  if(pid&&mdist(c,r,S.px,S.pz)<=1){talkTo(pid);render();return true;} // v0.27: walk up to someone and talk
  if(c===S.px&&r===S.pz){if(siteAt(L,c,r)===0){enter(0);render();return true;}if('v^'.includes(tileAt(L,c,r))&&step(c,r,true))return true;return false;} // v0.25: tap the stairs you stand on to take them (the bot stood on them for ever) // v0.21: tap Emberfall while you stand on it to go in (the bot got stuck here too)
  if(L==='s'&&c===DOOR[0]&&r===DOOR[1]&&mdist(c,r,S.px,S.pz)===1&&openSlab())return true;
  const p=pid||plk?planTo(c,r):plan(c,r),fin=()=>{if(plk&&near1(c,r)){trip=null;openPlace(plk);render();}else if(pid&&mdist(c,r,S.px,S.pz)===1){trip=null;S.pendingWorld=true;talkTo(pid);render();}else{if(trip)trip.go=true;finishMove(p.charge);}};
  if(!p){const why=gateWhy(L,c,r);S.msg=why||'You cannot get there from here.';if(world)world.status();return false;}
  if(!p.path.length&&p.charge===undefined)return false;
  if(on){if(p.charge!==undefined)return false;p.path=tripSafe(p.path);if(!p.path.length)return false;}else if(p.charge===undefined)tripStart(c,r);
  if(mi>=0&&p.charge===undefined){const m=S.mobs[mi],e=EN[m.k],T=tempOf(m);S.msg=mobName(m)+': moves '+mobSpd(m)+', hunts within '+senseOf(e)+'. Too far to charge this turn.'+(T?' '+T.line.split(': ')[1].split('.')[0]+'.':'');}
  else S.msg='';
  clearInterval(walk);
  const path=p.path.slice();
  if(!path.length){fin();return true;}
  if(window.NOFX){while(path.length){const n=path.shift();if(step(n[0],n[1],!path.length)){trip=null;return true;}}fin();return true;}
  walking=true;
  walk=setInterval(()=>{
    if(S.screen!=='map'){clearInterval(walk);walking=false;trip=null;return;}
    const n=path.shift();
    if(step(n[0],n[1],!path.length)){clearInterval(walk);walking=false;trip=null;return;}
    if(!path.length){clearInterval(walk);walking=false;fin();}
  },on?80:110);
  return true;
}
const senseOf=e=>Math.max(1,e.sense+(night()?2:0)-(worn('huntcloak')?2:0)-(S.tal||[]).reduce((n,k)=>n+(TALENT[k].quiet||0),0));
function dreamBite(){if(S.L==='s'&&dreamAt(S.px,S.pz)&&S.hp>1&&!worn('emberheart')){const d=Math.min(S.hp-1,3);S.hp-=d;return 'The dream gnaws at you: -'+d+' health. ';}return '';}
function finishMove(charge){
  if(charge!==undefined&&charge>=0&&S.mobs[charge].alive){const m=S.mobs[charge];startFight(m.k,-1,charge,'hero');render();return;}
  worldTurn(dreamBite());
}
function reveal(){
  const rad=S.L==='d'?4:night()?4:6,a=S.seen[S.L].split('');
  for(let r=S.pz-rad;r<=S.pz+rad;r++)for(let c=S.px-rad;c<=S.px+rad;c++)if(inMap(c,r)&&(c-S.px)**2+(r-S.pz)**2<=rad*rad+1)a[kAt(c,r)]='1';
  S.seen[S.L]=a.join('');
}
function openSlab(){
  const q=S.quests.quarry;if(S.flags.quarry||q.st!==2)return false;
  S.flags.quarry=true;q.st=3;sfx('boom');S.pendingWorld=true;notice('The sealed slab','You set the chisel in the seam the roots have started and lean on it. The slab splits along a line someone scored long ago, from the inside. Behind it, steps go down, and your footsteps come back to you a moment late.','map');render();return true;
}
function standTriggers(){ // a fight can end with you standing on a shard, chest or Emberlight, or beside the slab: those still count
  if(questEv())return true;const L=S.L,c=S.px,r=S.pz;
  const fi=fragAt(L,c,r);
  if(fi>=0&&!S.frags[fi]){S.frags[fi]=true;sfx('chest');S.pendingWorld=true;
    const n=fragsFound();notice(FRAGTXT[fi][0],FRAGTXT[fi][1]+'<br><br><span class="stir">Dream shards: '+n+' of 6.</span>'+(n===6?' <span class="gold">You know his true name now. In the last fight, you can speak it.</span>':''),'map');return true;}
  const bi=beaconAt(L,c,r);
  if(bi>=0&&!S.lit[bi]){S.pendingWorld=true;lightBeacon(bi);return true;}
  const ci=chestAt(L,c,r);
  if(ci>=0&&!S.loot[ci]){S.loot[ci]=true;const extra=LOOT[ci].run()||'';sfx('chest');S.pendingWorld=true;notice('A chest',LOOT[ci].text+(extra?'<br><br>'+extra:''),'map');return true;}
  {const k=chainAt(L,c,r);if(k){S.pendingWorld=true;chainFind(k);return true;}} // v0.28
  if(tamAt(L,c,r)){S.pendingWorld=true;tamFound();return true;} // v0.29
  {const i=findAt(L,c,r);if(i>=0){S.pendingWorld=true;searchSpot(i);return true;}} // v0.30
  if(tamHome(L,c,r)){S.pendingWorld=true;tamArrive();return true;}
  if(L==='s'&&mdist(c,r,DOOR[0],DOOR[1])===1&&!S.flags.quarry&&S.quests.quarry.st===2){S.flags.quarry=true;S.quests.quarry.st=3;sfx('boom');S.pendingWorld=true;notice('The sealed slab','You set the chisel in the seam the roots have started and lean on it. The slab splits along a line someone scored long ago, from the inside. Behind it, steps go down, and your footsteps come back to you a moment late.','map');return true;}
  return false;
}
const STEPK={grass:'grass',path:'path',barley:'barley',water:'water',god:'water',marsh:'marsh',stone:'stone',quarry:'stone',stairs:'stone',cave:'stone',down:'stone',planks:'planks'};
function groundOf(L,c,r){const t=tileAt(L,c,r);try{return STEPK[look(L,t,c,r).top]||'path';}catch(e){return 'path';}} // v0.10: what the hero is standing on, for footsteps and dust
function step(c,r,last){
  S.prev=[S.px,S.pz];S.px=c;S.pz=r;sfx('st_'+groundOf(S.L,c,r));reveal();
  const L=S.L,t=tileAt(L,c,r),id=siteAt(L,c,r);
  if(id!==undefined&&(id===0?last:!S.cleared[id])){S.pendingWorld=true;enter(id);render();return true;}
  const fi=fragAt(L,c,r);
  if(fi>=0&&!S.frags[fi]){S.frags[fi]=true;sfx('chest');S.pendingWorld=true;
    const n=fragsFound();notice(FRAGTXT[fi][0],FRAGTXT[fi][1]+'<br><br><span class="stir">Dream shards: '+n+' of 6.</span>'+(n===6?' <span class="gold">You know his true name now. In the last fight, you can speak it.</span>':''),'map');render();return true;}
  const bi=beaconAt(L,c,r);
  if(bi>=0&&!S.lit[bi]){S.pendingWorld=true;lightBeacon(bi);render();return true;}
  const ci=chestAt(L,c,r);
  if(ci>=0&&!S.loot[ci]){S.loot[ci]=true;const extra=LOOT[ci].run()||'';sfx('chest');S.pendingWorld=true;notice('A chest',LOOT[ci].text+(extra?'<br><br>'+extra:''),'map');render();return true;}
  {const k=chainAt(L,c,r);if(k){S.pendingWorld=true;chainFind(k);render();return true;}} // v0.28: step 2 of your class quest
  if(tamAt(L,c,r)){S.pendingWorld=true;tamFound();render();return true;} // v0.29: the woodcutter's boy
  {const i=findAt(L,c,r);if(i>=0){S.pendingWorld=true;searchSpot(i);render();return true;}} // v0.30: the washerwoman's ring
  {const x=secretNear(L,c,r);if(x){S.pendingWorld=true;findSecret(x);render();return true;}} // v0.34: secrets (finds.js)
  if(last){const x=placeStep(L,c,r);if(x){openPlace(x);render();return true;}} // v0.69: something new at one of the quiet places
  if(tamHome(L,c,r)){S.pendingWorld=true;tamArrive();render();return true;}
  {const D=doorAt(L,c,r);if(D){enterDoor(D);return true;}} // v0.82: a land of its own (lands.js)
  if(t==='v'||t==='^'){S.L=t==='v'?'d':'s';sfx('gong');reveal();S.pendingWorld=true;
    notice(t==='v'?'Down into the deep':'Back to the surface',t==='v'?'The air goes cold and close. Your lantern makes a small room of light. Below the valley, everything runs into everything else.':'Daylight, or what passes for it. You climb out into '+regionName('s',c,r)+'.','map');render();return true;}
  if(L==='s'&&!S.flags.quarry&&Math.abs(c-DOOR[0])+Math.abs(r-DOOR[1])===1){
    const q=S.quests.quarry;
    if(q.st===2)return openSlab();
  }
  if(last&&L==='s'&&Math.abs(c-GATE[0])+Math.abs(r-GATE[1])<=1&&r>GATE[1]){S.pendingWorld=true;S.back='map';S.screen='seals';render();return true;}
  if(world)world.status();
  return false;
}
/* v0.13: the valley keeps living while you are away. At dawn, a brood monster left alone for two days or more may grow Grizzled,
   and Emberfall talks about it. Kill it and the village hears that too. */
function ageBroods(){
  const old=S.mobs.filter(m=>m.alive&&!EN[m.k].champ&&m.k!=='nightmare'&&m.tr!=='grizzled'&&S.turn-(m.born||1)>=48&&Math.random()<.3);
  if(!old.length)return '';
  old.forEach(m=>{m.tr='grizzled';});const m=old[0];S.flags.grizzled=(S.flags.grizzled||0)+old.length;
  return '<span class="gold">Word from Emberfall:</span> the '+EN[m.k].name+' '+(m.L==='d'?'down in ':isLand(m.L)?'out in ':'out by ')+regionName(m.L,m.c,m.r)+' has grown old and grizzled'+(old.length>1?', and '+(old.length-1)+' more like it':'')+'. Grizzled ones hit harder and carry more.'+ksAge(old);
}
/* v0.19: broods spread. At dawn, a brood with three or more alive that nobody has hunted for two days may send out a nest: a new monster
   a few tiles further toward Emberfall, marked on the map by a ring of twigs. Break the nest (kill it) and it never comes back. At most five at a time. */
const BROODS=['mothling','bogspawn','stonekin','thornling','ghoul','silkling'];
function spreadBroods(){
  S.flags.kk=S.flags.kk||{};if(S.mobs.filter(m=>m.nest&&m.alive).length>=5)return '';
  const ks=BROODS.filter(k=>S.mobs.filter(m=>m.alive&&m.k===k).length>=3&&S.turn-(S.flags.kk[k]||0)>=48);if(!ks.length||Math.random()>.45)return '';
  const k=ks[Math.floor(Math.random()*ks.length)],par=S.mobs.filter(m=>m.alive&&m.k===k&&!m.nest),p=par[Math.floor(Math.random()*par.length)];if(!p)return '';
  const occ=new Set(S.mobs.filter(m=>m.alive).map(m=>m.L+(kAt(m.c,m.r)))),L=p.L,vd=(c,r)=>L==='s'?Math.abs(c-VILLAGE[0])+Math.abs(r-VILLAGE[1]):0,cand=[];
  for(let r=1;r<CORE-1;r++)for(let c=1;c<CORE-1;c++){const d=Math.abs(c-p.hc)+Math.abs(r-p.hr);if(d<4||d>7||!passable(L,c,r)||'v^suWFRGbh'.includes(tileAt(L,c,r))||occ.has(L+(kAt(c,r)))||siteAt(L,c,r)!==undefined||fragAt(L,c,r)>=0||chestAt(L,c,r)>=0||beaconAt(L,c,r)>=0)continue;
    if(L==='s'&&(vd(c,r)<=VILLAGE_SAFE+3||BEACONS.some(([bc,br],i)=>S.lit[i]&&(c-bc)**2+(r-br)**2<=(BEACON_SAFE+1)**2)))continue;if(L===S.L&&Math.abs(c-S.px)+Math.abs(r-S.pz)<4)continue;cand.push([c,r,vd(c,r)]);}
  if(!cand.length)return '';cand.sort((a,b)=>a[2]-b[2]);const [c,r]=cand[Math.floor(Math.random()*Math.min(4,cand.length))];
  const m={k,L,c,r,hc:c,hr:r,alive:true,dead:0,once:true,born:S.turn,tr:'',nest:true};rollTemper(m);S.mobs.push(m);S.flags.nests=(S.flags.nests||0)+1;sfx('tell');
  return '<span class="gold">Word from Emberfall:</span> nobody has thinned the '+EN[k].name+'s, and they have spread. A new nest '+(L==='d'?'down in ':isLand(L)?'in ':'by ')+regionName(L,c,r)+', closer to the village.';
}
function worldTurn(pre){ // the world takes its turn: time passes, the dream spreads, monsters move, things come back
  S.pendingWorld=false;S.turn++;
  const out=pre?[pre]:[];{const h=honeyAt()||springAt();if(h)out.push(h);} // v0.38: the old skeps (finds.js)
  if(worn('bogwrap')&&S.hp<S.maxHp)S.hp++;
  stirTurn(out);millTurn(out);
  if(S.end==='fallen'){S.screen='ending';render();return;}
  const wasNight=night();
  S.mobs.forEach(m=>{if(!m.alive&&!m.once&&S.turn-m.dead>=40&&(m.L!==S.L||Math.abs(m.hc-S.px)+Math.abs(m.hr-S.pz)>7)){m.alive=true;m.hurt=0;m.c=m.hc;m.r=m.hr;rollTemper(m);}});
  // plan every monster's move
  const occ=new Set(S.mobs.filter(m=>m.alive).map(m=>m.L+kAt(m.c,m.r)));
  const moves=[];
  S.mobs.forEach((m,i)=>{
    if(!m.alive)return;const e=EN[m.k],L=m.L;
    const free=(c,r)=>passable(L,c,r)&&!'v^uWFRG'.includes(tileAt(L,c,r))&&siteAt(L,c,r)===undefined&&fragAt(L,c,r)<0&&chestAt(L,c,r)<0&&beaconAt(L,c,r)<0&&!personAt(L,c,r)&&(m.raid||Math.abs(c-m.hc)+Math.abs(r-m.hr)<=(e.leash||6))&&!occ.has(L+(kAt(c,r)))&&!(L===S.L&&c===S.px&&r===S.pz)&&!(m.k==='nightmare'&&(lightBars(m,c,r)||!inCore(c,r))); // v0.37 (answer 74): foes.js lightBars
    const dist=Math.abs(m.c-S.px)+Math.abs(m.r-S.pz),hunting=L===S.L&&dist<=senseOf(e);
    if(hunting&&dist===1){moves.push({i,path:[],hunt:true});return;}
    let path=[];
    if(hunting){ // shortest way to any tile next to you
      const d={},prev={},q=[[m.c,m.r]];d[kAt(m.c,m.r)]=0;let goal=null;
      while(q.length&&goal===null){const [c,r]=q.shift(),k=kAt(c,r);if(d[k]>12)break;
        for(const [a,b] of DIRS4){const cc=c+a,rr=r+b,n=kAt(cc,rr);if(n in d||!free(cc,rr))continue;d[n]=d[k]+1;prev[n]=k;
          if(Math.abs(cc-S.px)+Math.abs(rr-S.pz)===1){goal=n;break;}q.push([cc,rr]);}}
      if(goal!==null){let k=goal;while(k in prev){path.unshift([kC(k),kR(k)]);k=prev[k];}path=path.slice(0,mobSpd(m));}
    }else if(m.raid){path=raidPath(m,free); // v0.75: the miller's moths fly for the mill (people.js)
    }else if(m.k==='nightmare'){ // not hunting you: march on Emberfall. v0.25: from Waking, some go to snuff an unguarded Emberlight instead
      if(m.tgt>=0&&!(S.lit[m.tgt]&&!posted(m.tgt)))m.tgt=-1;
      const TB=m.tgt>=0?BEACONS[m.tgt]:null,there=(c,r)=>TB?(c-TB[0])**2+(r-TB[1])**2<=SNUFFR:Math.abs(c-VILLAGE[0])+Math.abs(r-VILLAGE[1])<=3;
      if(!there(m.c,m.r)){
        const d={},prev={},q=[[m.c,m.r]];d[kAt(m.c,m.r)]=0;let goal=null;
        while(q.length&&goal===null){const [c,r]=q.shift(),k=kAt(c,r);
          for(const [a,b] of DIRS4){const cc=c+a,rr=r+b,n=kAt(cc,rr);if(n in d||!free(cc,rr))continue;d[n]=d[k]+1;prev[n]=k;
            if(there(cc,rr)){goal=n;break;}q.push([cc,rr]);}}
        if(goal!==null){let k=goal;while(k in prev){path.unshift([kC(k),kR(k)]);k=prev[k];}path=path.slice(0,e.spd);}
      }
    }else if(!e.champ&&Math.random()<.5){let c=m.c,r=m.r;for(let s=0;s<Math.min(2,e.spd);s++){const o=DIRS4.map(([a,b])=>[c+a,r+b]).filter(([a,b])=>free(a,b));if(!o.length)break;[c,r]=o[Math.floor(Math.random()*o.length)];path.push([c,r]);}}
    if(path.length){occ.delete(L+(kAt(m.c,m.r)));const e2=path[path.length-1];occ.add(L+(kAt(e2[0],e2[1])));}
    moves.push({i,path,hunt:hunting});
  });
  if(!wasNight&&night())out.push('Night falls. Things hunt further in the dark.');
  if(S.L==='s'&&dreamAt(S.px,S.pz)&&!pre)out.push('You are standing in the dream.');
  if(hour()===7){out.push('Day '+dayNum()+' begins.');const news=ageBroods();if(news)out.push(news);const md=marshDawn();if(md)out.push(md);const nest=spreadBroods();if(nest)out.push(nest);nestDawn(out);} // v0.38: nests lay and hatch (foes.js)
  S.msg=out.join(' ');
  const maxLen=Math.max(0,...moves.map(m=>m.path.length));
  const done=()=>{
    worldBusy=false;
    const atk=moves.find(mv=>{const m=S.mobs[mv.i];return mv.hunt&&m.alive&&m.L===S.L&&Math.abs(m.c-S.px)+Math.abs(m.r-S.pz)===1;});
    if(atk){trip=null;const m=S.mobs[atk.i];S.prev=[S.px,S.pz];startFight(m.k,-1,atk.i,'foe');render();return;}
    if(S.stir>=100){trip=null;render();return;}
    save();if(world)world.sync();else render();tripOn();
  };
  if(!maxLen||window.NOFX){moves.forEach(mv=>{const p=mv.path[mv.path.length-1];if(p){S.mobs[mv.i].c=p[0];S.mobs[mv.i].r=p[1];}});done();return;}
  worldBusy=true;let s=0;
  const tick=setInterval(()=>{
    moves.forEach(mv=>{const p=mv.path[s];if(p){S.mobs[mv.i].c=p[0];S.mobs[mv.i].r=p[1];}});
    s++;if(s>=maxLen){clearInterval(tick);done();}
  },120);
  if(world)world.status();
}
function place(){if(world)world.status();}
/* v0.65 (code review 001, finding 004): a save that fails says so on screen until one works again; the game itself goes on */
let unsaved=false;
function save(){let ok=true;try{localStorage.setItem(SAVE,JSON.stringify(S));}catch(e){ok=false;}if(ok===unsaved){unsaved=!ok;const u=$('unsaved');if(u)u.hidden=ok;if(S.screen==='combat'&&typeof fitFight==='function')fitFight();}return ok;}

/* ---------- actions ---------- */
function enter(id){
  const n=NODES[id];
  if(id===0)S.screen='village';
  else if(n.event){S.ev={key:n.event,node:id};S.screen='event';}
  else{S.scene=id;S.screen='scene';}
}
function backToMap(){S.screen='map';if(S.pendingWorld&&world&&!window.NOFX){render();setTimeout(()=>{if(S.screen==='map'&&!busy&&!worldBusy)worldTurn();},250);return true;}
  if(S.pendingWorld){render();worldTurn();return true;}return false;}
function act(a,v){
  if(a==='goal'){const g=nextGoal();if(g&&S.screen==='map'){if(g.c!==undefined)tapTile(g.c,g.r);else{S.back='map';S.screen='quests';S.jsec='q:'+g.pin;render();}}return;}
  if(a==='qpin'){pinTap(v);render();return;}
  if(a==='pill'){const p=pillInfo();if(p&&!busy&&!worldBusy){audio.unlock();tapTile(p.c,p.r);}return;} // v0.25
  if(a==='hildpay'){if(S.flags.bounty&&S.flags.bounty.done){const p=PEOPLE.hild.at;S.screen='map';tapTile(p[0],p[1]);}return;} // v0.30: walk to Hild to be paid
  if(a==='bounty'){const m=bountyMob();if(m&&S.screen==='village'){S.screen='map';tapTile(m.c,m.r);}return;} // v0.16
  if(busy||worldBusy)return;audio.unlock();
  const was=S.screen==='combat';FXQ=[];fxT=0;
  if(a==='sound'){audio.toggle();render();return;}
  if(a==='zoom'){zoomed=!zoomed;sfx('ui');return;}
  if(a==='style'){if(STYLE[v]&&S.style===v&&S.c){const own=S.weapons.filter(k=>WPN[k].style===v);if(own.length>1){S.wield[v]=own[(own.indexOf(S.wield[v])+1)%own.length];sfx('w_'+v);render();}return;} // v0.18: tap your style again to swap weapons, free
    if(STYLE[v]&&S.wield[v]&&S.style!==v&&!(S.c&&S.c.pinned>0)){S.style=v;sfx('ui');render();}return;}
  if(a==='cmove'){if(S.screen!=='combat')return;const [c,r]=String(v).split(',').map(Number),R=cReach(),k=kAt(c,r);if(!(k in R.d)||k===kAt(S.c.hx,S.c.hz))return;
    const C=S.c,it=intent(),oppo=dist()===1&&!C.stun&&!C.opp&&it.style==='melee';
    C.ap-=R.d[k];C.hx=c;C.hz=r;sfx('st_'+groundOf(S.L,c,r));arrive();
    if(oppo){C.opp=true;const d=Math.max(1,Math.round(C.atk*.6*tri('melee',S.style))-S.def);S.hp-=d;C.log.push('You pull away and '+C.name+' strikes at your back for '+d+'.');sfx('hit');
      if(S.hp<=0){FXQ=[];defeat();render();return;}}
    render();return;}
  if(a==='bag'){if(S.screen==='combat'&&S.c){S.c.bag=!S.c.bag;sfx('ui');render();}return;}
  if(a==='wait'){trip=null;if(S.screen==='map'&&!walk_active()){sfx('ui');if(placeWait()){render();return;}worldTurn(dreamBite());}return;}
  if(!was)sfx('ui');
  if(S.screen==='create'&&typeof document!=='undefined'){const i=document.getElementById('hname');if(i&&typeof i.value==='string')S.name=i.value.replace(/[<>&"]/g,'').trim().slice(0,14);}
  if(a==='new'){S=fresh();reveal();S.screen='create';}
  else if(a==='look'){if(S.screen!=='create')return;const [k,x]=String(v).split(':');if(k==='sex'&&LOOK.sex[x])S.look.sex=x;else if((k==='skin'||k==='hair')&&LOOK[k][+x])S.look[k]=+x;else return;sfx('ui');} // v0.19
  else if(a==='looksok'){if(S.screen!=='create')return;S.screen='path';}
  else if(a==='diff'){if(!['create','path'].includes(S.screen)||!DIFF[v])return;S.diff=v;sfx(v==='nightmare'?'tell':'ui');}
  else if(a==='pick'){if(!['create','path'].includes(S.screen)||!CLASS[v])return;pickClass(v);sfx('lvlup');notice('Emberlight',(S.name?'<span class="gold">'+S.name+', '+CLASS[v].name.toLowerCase()+' of Emberfall.</span> ':'')+'Gods sleep in this country. Their children do not. Twelve demigods keep the twelve seals on the Gate below the lake where Oruun lies. Break all twelve and you can face him.<br><br><span class="stir">He is already reaching for the valley.</span> The bar at the top is <b>the Stir</b>: how close the Nightmare is to waking him. It rises every night, and every seal you break makes it surge. Nightmares climb out of his dream and march on Emberfall. Emberfall pushes the Stir back every dawn, and the stronger the village, the harder it pushes. <b>At 100, Emberfall falls asleep for good.</b> Light the old Emberlights, and bring home what you take from the demigods: the village grows on it.','intro2');}
  else if(a==='intro2'){notice('How a turn works','<span class="gold">Each turn you walk up to '+S.move+' tiles. Then the world takes its turn:</span> an hour passes, and every monster moves too. Tap further away and you walk on for up to '+STRIDE+' turns, until something is near. Tap again to stop. Monsters that reach you charge. Charge them first and you strike harder.<br><br>You carry one weapon, the '+WPN[S.wield[S.style]].name.toLowerCase()+'. Beat three monsters and someone in Emberfall will lend you a second. <span class="gold">Melee beats ranged, ranged beats magic, magic beats melee.</span> Watch what a thing is made of.<br><br>Some places are shut until you hold the right gift. Some of the valley is underground. The notice board in Emberfall has work, and the crowned champions of each brood wait in the far corners for when you are stronger.'+(myQuest()?'<br><br><span class="gold">Before you go:</span> '+QUESTS[myQuest()].giver+' has asked you for something. It is the first job in your Journal.':''),'map');}
  else if(a==='continue'){try{const d=loadSave();if(d&&d.screen&&d.dream)S=fixSave(d);}catch(e){}}
  else if(a==='choose'){
    const ev=EVENTS[S.ev.key],o=ev.opts[+v],txt=o.run();
    if(S.ev.node!==undefined)S.cleared[S.ev.node]=true;S.ev=null;notice(ev.title,herName(txt)+(o.sub?'<br><br><span class="gold">'+o.sub+'.</span>':''),'map');
  }
  else if(a==='ok'){const t=S.notice.then;S.notice=null;leaveArena();
    if(t==='intro2'){act('intro2');return;}
    if(t==='wake'){const n=NODES[13];S.L='s';S.px=n.c;S.pz=n.r+1;S.prev=[S.px,S.pz];startFight('oruun',13);}
    else if(t==='map'){if(helpFight()||shieldFight()){render();return;}if(S.c===null&&standTriggers()){render();return;}if(backToMap())return;}
    else S.screen=t;}
  else if(a==='fight'){const n=NODES[S.scene];startFight(n.enemy,n.id);sfx('gong');}
  else if(a==='leave'){S.scene=null;S.px=S.prev[0];S.pz=S.prev[1];if(backToMap())return;}
  else if(a==='stir'){if(S.screen!=='map')return;S.back='map';S.screen='quests';S.jsec='stir';jumpTo='stirp';sfx('hint');}
  else if(a==='gifts'||a==='quests'||a==='seals'){if(!['gifts','quests','seals','talents'].includes(S.screen))S.back=['smith','bforge','still'].includes(S.screen)?'village':S.screen;else if(S.screen!==a&&S.back==='village'&&a!=='quests')S.back='map';S.screen=a;}
  else if(a==='back'){const b=S.back||'map';if(b==='map'){if(backToMap())return;}else S.screen=b;}
  else if(a==='equip'){if(!has(v))return;const i=S.equip.indexOf(v);if(i>=0)S.equip.splice(i,1);else if(S.equip.length<SLOTS)S.equip.push(v);else return;}
  else if(a==='wear'){if(!equipItem(v))return;}
  else if(a==='talents'){S.screen='talents';}
  else if(a==='learn'){if(!learn(v))return;sfx('learn');}
  else if(a==='tsel'){if(S.tsel===v&&canLearn(v)){learn(v);sfx('learn');}else{S.tsel=v;sfx('tsel');}}
  else if(a==='pchoose'||a==='plend'||a==='pbounty'||a==='pworn'){if(!personAct(a,v))return;} // v0.27 (v0.30: Hild pays bounties)
  else if(a==='vsel'){if(S.screen!=='village')return;S.vsel=S.vsel===v?'-':v;}
  else if(a==='jsec'){if(S.screen!=='quests')return;S.jsec=S.jsec===v?'':v;sfx('ui');} // v0.37: open one Journal line
  else if(a==='smith'){S.screen='smith';}
  else if(a==='mtab'){const [g,t]=v.split(':');(S.mt=S.mt||{})[g]=t;S.mo='';if(g==='shop')S.screen='smith';sfx('ui');} // v0.63 (menus.js)
  else if(a==='mopen'){S.mo=S.mo===v?'':v;sfx('ui');}
  else if(a==='still'){S.screen='still';}
  else if(a==='brewmake'){const B=BREW[v];if(!B||!canBrew(v))return;for(const m in B.need)S.mats[m]-=B.need[m];if(B.drink)S.potions++;else S.brews[v]=(S.brews[v]||0)+1;sfx('chest');}
  else if(a==='candle'){if(!(S.brews.candle>0)||S.screen!=='gifts'||S.back!=='map'&&S.back!=='village')return;S.brews.candle--;addStir(-6);sfx('heal');
    notice('Ash candle','It burns with a small violet flame that smells of other people\'s sleep. The Stir falls by 6'+(S.L==='s'?', and the dream around you curls back from it':'')+'.','gifts');}
  else if(a==='village'){S.screen='village';}
  else if(a==='buyw'){const w=WPN[v];if(!w||!w.price||S.weapons.includes(v)||S.gold<w.price)return;S.gold-=w.price;S.weapons.push(v);S.wield[w.style]=v;sfx('chest');S.flags.wbought=v;} // v0.18: smith weapons
  else if(a==='build'){if(S.screen!=='village'||!buildIt(v))return;sfx('build');}
  else if(a==='recruit'){if(S.screen!=='village')return;const nm=recruit();if(!nm){sfx('ui');return;}sfx('build');S.msg=nm+' takes up the spear and walks out to the fences.';} // v0.31: fill an empty post
  else if(a==='post'){if(S.screen!=='village'||!togglePost(+v))return;sfx((S.posts||[]).includes(+v)?'kindle':'ui');} // v0.25 // v0.21: Emberfall's Hearth
  else if(a==='raise'){if(S.screen!=='village'||!raiseMark(v))return;sfx('build');setTimeout(()=>sfx(v==='aldous'?'bell':'goal'),600);} // v0.24: a landmark goes up
  else if(a==='forge'){const I=ITEM[v];if(!I||!I.price||ownItem(v)||S.gold<gearPrice(v))return;S.gold-=gearPrice(v);gainItem(v);sfx(I.rar==='epic'?'epic':'chest');}
  else if(a==='wield'){const w=WPN[v];if(!w||!S.weapons.includes(v))return;S.wield[w.style]=v;}
  else if(a==='take'){const q=S.quests[v];if(!q||q.st!==0)return;q.st=1;q.n=0;}
  else if(a==='map'){if(backToMap())return;}
  else if(a==='rest'){S.hp=S.maxHp;const h=hour(),n=((31-h)%24)||24,s0=S.stir,ro=[];for(let i=0;i<n;i++){S.turn++;stirTurn(ro);if(S.end)break;}
    S.mobs.forEach(m=>{m.hurt=0;if(!m.alive&&!m.once){m.alive=true;m.c=m.hc;m.r=m.hr;rollTemper(m);}});S.msg='You sleep until morning. The monsters are back. The Stir went '+(S.stir>=s0?'up '+(S.stir-s0):'down '+(s0-S.stir))+' in the night: '+S.stir+', '+STEPS[stepOf()].name+'.';
    if(S.end==='fallen'){S.screen='ending';render();return;}}
  else if(a==='shrine'){const g=shrineCost();if(S.gold<g)return;S.gold-=g;S.flags.offer=(S.flags.offer||0)+1;addStir(-10,null,'shrine');sfx('stepdown');}
  else if(a==='stirup'){addStir(10);sfx('stir');}
  else if(a==='bforge'){if(!bld('forge'))return;S.screen='smith';(S.mt=S.mt||{}).shop='forge';} // v0.26: Benna's forge (the old wpn, arm and boots upgrades are gone, review cleanup 6)
  else if(a==='mark'){const [k,m]=String(v).split(':');if(!(k==='armour'?setAMark(m):setWMark(k,m)))return;sfx('forge');setTimeout(()=>sfx('build'),260);}
  else if(a==='buy'){if(S.gold<12)return;S.gold-=12;S.potions++;}
  else if(a==='title'){S={screen:'title'};}
  else if(was){if((a==='strike'||a==='heavy'||a==='pin'||a==='burst')&&!stepIn()){render();return;}playerAct(a,v);}
  if(was&&FXQ.length&&!window.NOFX){
    const q=FXQ;
    if(world)world.play(q);else q.forEach(f=>setTimeout(()=>applyFx(f),f.t));
    busy=true;$('main').classList.add('wait');
    setTimeout(()=>{busy=false;$('main').classList.remove('wait');render();},fxT+(S.screen!=='combat'?950:430));
    return;
  }
  render();
}
let walking=false;const walk_active=()=>walking;
function applyFx(f){ // sound and health bars, in step with the animation
  sfx(f.type);
  const h=$('hpt'),hb=$('hpb'),ft=$('fht'),fb=$('fhb');
  if(h){h.textContent=Math.max(0,f.hp)+'/'+S.maxHp;hb.style.width=Math.max(0,f.hp)/S.maxHp*100+'%';}
  if(ft){ft.textContent=f.fhp+'/'+f.fmax;fb.style.width=f.fhp/f.fmax*100+'%';}
}

/* ---------- views ---------- */
function eye(){
  const st=S.stir??20,o=st/100,up=30-62*o,dn=30+40*o;
  const lid=`M10 30 Q100 ${up} 190 30 Q100 ${dn} 10 30Z`;
  return `<svg viewBox="0 0 200 60" role="img" aria-label="Oruun's eye, ${st} percent open"><defs><clipPath id="lid"><path d="${lid}"/></clipPath></defs>
  <g class="breathe"><g clip-path="url(#lid)"><rect width="200" height="60" fill="#241433"/><circle cx="100" cy="30" r="17" fill="var(--stir)"/><circle cx="100" cy="30" r="7" fill="#17140f"/></g>
  <path d="${lid}" fill="none" stroke="var(--mist)" stroke-width="3"/>
  <path d="M10 30 Q100 ${30+40*Math.max(o,.18)} 190 30" fill="none" stroke="var(--mist)" stroke-width="3"/></g></svg>`;
}
/* v0.28 (review 2 cleanup 5): the Stir's own card in the Journal. Five steps in their colours, the one you are in lit, and what moves it, as chips */
let jumpTo='';
function stirCard(){const k=stepOf(),P=STEPS[k],lit=Object.keys(S.lit).length;
  return `<div class="panel stirc" id="stirp"><h3>The Stir: <span style="color:${P.col}">${P.name}</span> <small class="dim">${S.stir} of 100</small></h3>
  <div class="ssteps">${STEPS.map((q,i)=>`<span class="${i===k?'now':i<k?'past':''}" style="--c:${q.col}"><b>${q.name}</b><small>${i*20}</small></span>`).join('')}<span class="end"><b>Asleep</b><small>100</small></span></div>
  <p class="dim">${P.say}</p>
  <div class="schips"><span class="up"><img class="ic" alt="" src="${url('i_moon')}">Each night <b>+${nightRise()}</b></span><span class="dn"><img class="ic" alt="" src="${url('i_flame')}">${stirHeld()?`Dawn <b>−${hearth()} to ${stirHeld()}</b>`:`Each dawn <b>−${hearth()}</b>`}</span><span><img class="ic" alt="" src="${url('i_seal')}">A seal <b>+${sealRise(sealsDone()+1)}</b></span><span><img class="ic" alt="" src="${url('b4:lantern:i_flame')}">Emberlights <b>${lit}/${BEACONS.length}</b></span><span class="sk"><img class="ic" alt="" src="${url(POW.storm.icon)}">Your skills <b>×${pot().toFixed(2)}</b></span></div><p class="dim sm">The higher the Stir, the harder your demigod skills land.</p></div>`;} /* v0.34 (review 3 cut 1): skills ×N lives here, not on the Stir bar */
function head(){ // v0.20: one clock. The Stir in five named steps, the step you are in lit, and what it does to your skills
  const st=S.stir??STIRR.start,k=stepOf(st),P=STEPS[k];
  {const g=$('god'),tap=S.screen==='map';if(g.dataset&&g.classList){if(tap)g.dataset.a='stir';else delete g.dataset.a;g.classList.toggle('tap',tap);}} // v0.28 (review 2 cleanup 5): the one place the Stir shows on the map; tap it for the Journal's Stir card
  $('god').innerHTML=eye()+`<div class="meta"><div class="row"><span>Stir <b class="stirstep" style="color:${P.col}">${P.name}</b></span><span class="val num" style="color:${P.col}">${st}<small class="dim">/100</small>${S.screen==='map'?'<i class="gtap">›</i>':''}</span></div><div class="stirbar" aria-label="The Stir: ${st} of 100, ${P.name}">${STEPS.map((q,i)=>`<i class="${i===k?'now':''}"><b style="width:${Math.max(0,Math.min(100,(st-i*20)*5))}%;background:${q.col}"></b>${heldBar(i)}</i>`).join('')}</div></div>`;
  const show=!['title','ending','create','path'].includes(S.screen);
  $('stats').style.display=show?'flex':'none';
  if(show){const ic=n=>'<img alt="" src="px/b11/icon-'+n+'.png">'; // v0.63: one slim line; attack, defense and level live in the Kit
    $('stats').innerHTML=`<div class="hp">${ic('heart')}<div class="bar h"><i id="hpb" style="width:${Math.max(0,S.hp)/S.maxHp*100}%"></i><span class="num" id="hpt" aria-label="Health">${Math.max(0,S.hp)}/${S.maxHp}</span></div></div><span class="g num u11-gold" aria-label="Gold">${ic('coin')}${S.gold}</span><span class="num u11-pot" aria-label="Potions">${ic('pot')}${S.potions}</span>${S.screen==='combat'?'':`<span class="stir num u11-seals" aria-label="Seals broken">${ic('seal')}${sealsDone()}/12</span>`}`;}
}
const btn=(a,v,title,sub,cls,dis,ic)=>`<button data-a="${a}"${v!==''&&v!==undefined?` data-v="${v}"`:''} class="${cls||''}"${dis?' disabled':''}>${ic?`<img class="ic" alt="" src="${url(ic)}">`:''}<span class="tx"><b>${title}</b>${sub?`<small>${sub}</small>`:''}</span></button>`;
const soundBtn=()=>btn('sound','',audio.isOn()?'Sound: on':'Sound: off','','');
const list=a=>a.length?a.join(', '):'nothing';
/* v0.19: the game no longer says which style or type is best. You see a body and a stance; what you learn by hitting goes in the Bestiary. */
const BODYLOOK={wing:'Thin wings of dust, quick in the air.',fluid:'A sloshing body that closes over wounds.',stone:'Heavy stone. Blades skid; it might crack.',
 plant:'Woody limbs and thorn, dry in places.',bone:'Bone and grave cloth, held by habit.',ember:'Ash and live ember; it hisses.',flesh:'Hide and muscle, nothing strange.',
 chitin:'Hard plates over soft joints.',iron:'Old iron, rusted at the seams.',root:'Root and soil; cut, it bleeds sap.',glass:'Glass, ringing, brittle at the edges.',dream:'Not quite there. No body you know.'};
const STANCE={melee:'It wants to close in.',ranged:'It keeps its distance.',magic:'It hangs back, gathering light.'};
const known=(k,ty)=>S.best&&S.best[k]?S.best[k][ty]||'':'';
function learnBody(k,ty){if(!ty||!EN[k])return;const m=bodyMult(ty,EN[k].body),v=m>1?'w':m<1?'r':'n',B=S.best=S.best||{},b=B[k]=B[k]||{};if(b[ty]===v)return;b[ty]=v;if(S.c&&v!=='n')S.c.log.push('<span class="calm">Bestiary: '+(v==='w'?cap(ty)+' finds a weak spot':cap(ty)+' is shrugged off')+'.</span>');}
const foundLine=k=>{const b=(S.best||{})[k]||{},w=Object.keys(b).filter(t=>b[t]==='w'),r=Object.keys(b).filter(t=>b[t]==='r');return w.length||r.length?'You found: '+(w.length?list(w)+' hurt'+(w.length>1?'':'s')+' it':'')+(w.length&&r.length?'; ':'')+(r.length?list(r)+' barely '+(r.length>1?'mark':'marks')+' it':'')+'.':'';};
const bodyLine=(k,st)=>{const e=EN[k];if(st==='-')return BODYLOOK[e.body];return BODYLOOK[e.body]+' '+(STANCE[st||e.style]||'')+(foundLine(k)?' <span class="gold">'+foundLine(k)+'</span>':'');};
const champMob=k=>S.mobs.find(m=>m.k===k);
const champsDown=()=>CHAMPS.filter(k=>{const m=champMob(k);return m&&!m.alive;}).length;
const champRows=()=>`<div class="seals">${CHAMPS.map(k=>{const e=EN[k],m=champMob(k),down=m&&!m.alive;
  return `<div class="seal${down?' done':''}"><img alt="" src="${url(e.spr)}"><span><b>${e.name}${down?': gone':''}</b><small>${down?'Left you '+ITEM[e.loot].name+'.':cap(e.where)+'. Best met at level '+e.lvl+' or so.'}</small></span></div>`;}).join('')}</div>`;
const questOpen=()=>Object.values(S.quests).filter(q=>q.st>0&&q.st<9).length;
const where=id=>{const n=NODES[id];return regionName(n.L,n.c,n.r)+(n.L==='d'?', below':'');};

/* v0.16: your build at a glance, at the top of the Kit: paths, what each style hits for, your hybrid and what opens the next one */
const strikePow=st=>!S.wield[st]?0:S.atk+WPN[S.wield[st]].pow+wmAtk(WPN[S.wield[st]])+styleBonus(st); // v0.26: a forge mark counts
function bestiary(){ // v0.19: what you have learned by hitting things
  const ks=Object.keys(S.best||{}).filter(k=>EN[k]);
  return `<div class="panel bst"><h3>Bestiary</h3>${ks.length?ks.map(k=>`<div class="brow"><img alt="" src="${url(EN[k].spr)}"><p><b>${EN[k].name}</b> <span class="dim">${window.B4&&({wing:1,fluid:1,stone:1,plant:1,bone:1,chitin:1,dream:1})[EN[k].body]?`<img class="b4i" alt="" src="${B4.icon({wing:'wings',plant:'thorn'}[EN[k].body]||EN[k].body,24)}">`:''}${BODYLOOK[EN[k].body]}</span>${foundLine(k)?' <span class="gold">'+foundLine(k)+'</span>':''}</p></div>`).join(''):'<p class="dim">Nothing yet. Every monster you hit is written here: which of your blows hurt it, and which it shrugged off.</p>'}</div>`;}
function tipsPanel(){const t=S.flags&&S.flags.tipt||{},ks=Object.keys(t);return ks.length?`<div class="panel"><h3>Tips you have seen</h3>${ks.map(k=>'<p class="dim sm">'+t[k]+'</p>').join('')}</div>`:'';}
const wayRow=k=>{const C=CLASS[k],col=REGION[TALENT[C.talent].path].col;return `<span class="way" style="border-color:${col}"><img alt="" src="${url(C.way.icon)}"><span><b style="color:${col}">${C.way.name}</b><span>${C.way.line}</span></span></span>`;}; // v0.32 (answer 64)
function buildCard(){
  const sts=['melee','ranged','magic'],pw=sts.map(strikePow),top=Math.max(...pw);
  const regs=Object.keys(REGION).filter(g=>inPath(g)),paths=regs.map(g=>`<div class="bp"><b style="color:${REGION[g].col};width:96px">${REGION[g].name}</b><span class="pips">${(S.tal||[]).filter(k=>TALENT[k].path===g).map(k=>'<i class="on'+(TALENT[k].size==='keystone'?' cap':'')+'" style="background:'+REGION[g].col+';border-color:'+REGION[g].col+'"></i>').join('')}</span></div>`).join('');
  const tiles=sts.map((st,i)=>`<div class="bs${pw[i]===top?' top':''}"><small>${STYLE[st].name}</small><b>${pw[i]||'–'}</b><em>${!pw[i]?'no weapon':pw[i]===top?'strongest':WPN[S.wield[st]].name.replace(/^(The |Old )/,'')}</em>${styleNote(st)}</div>` /* v0.39: who lends the next weapon, and wear-in pips (people.js) */).join('');
  const rules=(S.tal||[]).filter(k=>TALENT[k].size!=='small'),hl=rules.length?rules.map(k=>'<span class="hy" style="color:'+REGION[TALENT[k].path].col+'">'+TALENT[k].name+'</span>').join(' · '):'<span class="dim">No rules yet: walk the web toward a ◆ notable or a ★ keystone.</span>';
  return `<div class="panel bcard"><h2>Your build</h2><p class="dim">${S.name?S.name+', ':''}<b style="color:${REGION[titleOf()].col}">${titleName()}</b> · level ${S.lvl} · ${dif().name}</p>
  ${S.cls&&CLASS[S.cls]?wayRow(S.cls):''}<div class="bpaths">${paths}</div><div class="bstyles">${tiles}</div><p class="bhy">${hl}</p>
  <p class="dim">Health ${S.maxHp} · Defense ${S.def} · Walk ${walkN()} · Skills ×${pot().toFixed(2)}</p></div>`;
}

/* v0.16: the living valley talks. Emberfall reacts to what you last did, and posts a bounty on a monster that has grown out there.
   S.flags.deed {k,name,day} is set by win, defeat and lightBeacon; S.flags.bounty {i,k,tr,gold,by} is a live mob with a temper. */
const DEEDTXT={
 seal:[n=>`Pell has put a ${n} shaped out of bread in her window. "So the others know we saw it fall," she says.`,n=>`The children are playing at ${n} in the square. Nobody wants to be the one who loses.`,n=>`Old Bram raises his cup to you across the square. "${n}. I would not have believed it."`],
 champ:[n=>`Old Teodor has nailed a notch into the notice board for ${n}. "Crowned ones do not come back," he says. "That one is done."`,n=>`The smith wants to see what was left of ${n}. "Bring me a piece next time. I'll make something of it."`],
 grizzled:[n=>`They are still talking about the old ${n} you brought down. It gets bigger with every telling.`],
 ring:[()=>`Greta is washing on the marsh road again, with her mother's ring on. She sings while she does it, badly, and very loud, so the reeds know she is there.`,()=>`Greta tells anyone at the well that ${S.name||'somebody'} went into the reeds for her ring and came out with it, "and all their fingers".`], // v0.30
 bounty:[n=>`Hild has crossed ${n} out of Aske's book with a coal from the fire. The children want to see the page.`,n=>`Old Teodor says ${n} was his, really, and he was only letting ${S.name||'you'} have it. Nobody argues. It is Teodor.`], // v0.30
 fell:[n=>`Wenna checks your eyes without asking. "${n} put you down. Look at how it fought, love, then go back."`,n=>`Hild says she carried you in herself. "${n} is still out there. So are you. That is the important part."`],
 light:[n=>`You can see the Emberlight at ${n} from the square tonight. People keep stopping to look.`],
 build:[n=>`The new ${n.charAt(0).toLowerCase()+n.slice(1)} went up overnight. "${S.name||'You'} hauled the timber; we only had to stand it up," says the smith.`,n=>`Children keep climbing the new ${n.charAt(0).toLowerCase()+n.slice(1)}. Nobody has the heart to stop them. "Ask ${S.name||'the one who brought the salvage'}," they say.`],
 home:[n=>`${n} are back in Emberfall. Their youngest keeps asking if ${S.name||'the one with the lantern'} is real.`,n=>`${n} came home with a cart of pots and one goat. The goat has already been in the granary.`,n=>`Smoke from ${n.replace(/^The /,'the ')}'s chimney this morning. People stop to look at it, the way they look at the Emberlights.`],
 tam:[()=>`Tam has told the whole square how he held the Thornwood for three days with a hatchet. By tonight it will be four days and two hatchets.`,()=>`The woodcutter has started back into the Thornwood, with Tam carrying the lantern. "Not too far," says Tam, very loudly.`], // v0.29
 watch:[n=>`${n} speared a Nightmare at the fences last night and has not stopped talking about it. "Tell ${S.name||'our hero'} it was a clean one."`,n=>`"It came right up to the stakes," says ${n}. "Then it didn't." ${n} has told it nine times today.`,n=>`There is a new notch on ${n}'s spear. The children count it every morning.`],
 mark:[k=>`The ${MARK[k].name.replace(/^The /,'').toLowerCase()} stands in the square now. ${markLore(k)}`,k=>`People keep stopping by the ${MARK[k].name.replace(/^The /,'').toLowerCase()}. ${markLore(k)}`],
 snuff:[n=>`Nobody can see the Emberlight at ${n} from the square tonight. People keep looking anyway. "${S.name||'Someone'} will light it again," says Pell.`,n=>`Ysolde heard about ${n}. "A light nobody watches is a light the dark can reach," she says, and looks at the Lamp hall.`],
 post:[n=>`One of Ysolde's lamplighters walked out to ${n} at dusk with a pole and a bag of coal. "Tell ${S.name||'them'} it will not go out on my watch."`,n=>`The lamplighter at ${n} sent a boy back with a message: "Quiet out here. Too quiet. Send bread."`],
 guardfell:[n=>`Nobody walks ${n}'s stretch of fence tonight. ${n}'s lantern hangs on its hook in the square, lit, and nobody will put it out.`,n=>`They buried ${n} under the big oak with the spear. "Tell ${S.name||'our hero'} we held," Wenna says. "Tell them ${n} held."`],
 recruit:[n=>`${n} has taken up the spear. It is too long for them, and they will not hear a word about it.`,n=>`${n} walks the fence for the first time tonight, very straight, very slowly. "${S.name||'Our hero'} can sleep," ${n} says, to nobody.`],
};
function deed(k,name){if(S.flags)S.flags.deed={k,name,day:dayNum()};}
function bountyMob(){const b=S.flags.bounty;if(!b||b.done)return null;const m=S.mobs[b.i];return m&&m.alive&&m.k===b.k&&m.tr===b.tr?m:null;}
function postBounty(){ // a villager names the nearest grown monster on the surface
  if(bountyMob()||S.flags.bounty&&S.flags.bounty.done)return;S.flags.bounty=null; // v0.30: a bounty that is down waits for Hild to pay it
  const [vc,vr]=[NODES[0].c,NODES[0].r];let best=-1,bd=1e9;
  S.mobs.forEach((m,i)=>{if(!m.alive||!m.tr||m.L!=='s'||EN[m.k].champ||m.k==='nightmare')return;const d=mdist(m.c,m.r,vc,vr)+(m.tr==='grizzled'?-4:0);if(d<bd){bd=d;best=i;}});
  if(best<0)return;const m=S.mobs[best],e=EN[m.k];
  S.flags.bounty={i:best,k:m.k,tr:m.tr,gold:Math.round(e.gold*(m.tr==='grizzled'?2.5:1.8))+4*sealsDone(),by:'Hild'}; // v0.30 (plan item 5): Hild keeps Aske's bounty book
}
function dirFrom(c,r){const dx=c-NODES[0].c,dz=r-NODES[0].r;return (dz<-1?'north':dz>1?'south':'')+(dx>1?'-east':dx<-1?'-west':'').replace(/^-/,'');}
function bldCard(k){ // v0.21: one card per building: what it is now, what the next level does, and what it costs
  const B=BUILD[k],l=bld(k),c=bldCost(k),ok=canBuild(k),max=!c,chip=(ic,n,have)=>`<i class="cst${have<n?' short':''}"><img alt="" src="${url(ic)}">${n}</i>`;
  const pips=B.names.map((_,i)=>`<i class="${i<l?'on':''}"></i>`).join('');
  return `<button data-a="build" data-v="${k}" class="bld${l?' has':''}${ok?' ok':''}"${!ok&&!max?' aria-disabled="true"':''}><img class="ic" alt="" src="${url(B.icon)}"><span class="tx"><b>${max?B.names[l-1]:(l?'Raise: ':'Build: ')+B.names[l]}</b><small>${max?B.desc[l-1]:B.desc[l]}</small>
   <span class="brow2"><span class="pips">${pips}</span>${max?'<i class="cst done">Complete</i>':chip('i_salv',c[0],S.salv||0)+(c[1]?chip('i_prov',c[1],S.prov||0):'')}${l&&k==='tower'&&S.flags.unfed?'<i class="cst short">Unfed</i>':''}</span></span></button>`;} // v0.31: who is on the watch moved to guardRow()
function guardRow(){if(!bld('tower'))return ''; // v0.31 (answers 52, 65): the watch, its tier, every guard's wounds, the fallen, and an empty post to fill
  const hp=gHp(),gd=g=>`<i class="gd${g.w?' hurt':''}"><img alt="" src="${url('guard')}"><b>${g.nm}</b><span class="wp">${Array.from({length:hp},(_,i)=>`<i class="${i<hp-(g.w||0)?'on':''}"></i>`).join('')}</span>${g.kills?'<small>✦'+g.kills+'</small>':''}</i>`;
  const fell=((S.flags&&S.flags.fallen)||[]).slice(-3),ok=canRecruit();
  return `<h3 class="sm">The watch <span class="dim">· ${GTIER[gTier()]} · ${hp} wounds each</span></h3><div class="gds">${guards().map(gd).join('')}${Array.from({length:emptyPosts()},()=>`<button data-a="recruit" class="gd empty${ok?' ok':''}"${ok?'':' aria-disabled="true"'}><img alt="" src="${url('i_prov')}"><b>Post a guard</b><small>${GUARD.recruit} Provisions</small></button>`).join('')}</div>${fell.length?`<p class="dim sm fell">Fallen: ${fell.join(', ')}. Their lanterns stay lit in the square.</p>`:''}`;}
function markCard(k){ // v0.24, v0.27: one seal relic or landmark, opened from its tile
  const M=MARK[k];if(!M)return '';const chip=(ic,n,have)=>`<i class="cst${have<n?' short':''}"><img alt="" src="${url(ic)}">${n}</i>`;
  if(hasMark(k))return `<p class="mlore"><img alt="" src="${url(M.spr)}"><span><b>${M.name}</b>${M.job?' <span class="good">'+M.job+'</span>':''} <span class="dim">${markLore(k)}</span></span></p>`;
  const ok=canRaise(k);return `<button data-a="raise" data-v="${k}" class="bld mk${ok?' ok':''}"${ok?'':' aria-disabled="true"'}><img class="ic" alt="" src="${url(M.spr)}"><span class="tx"><b>Raise: ${M.name}</b><small>${M.relic}.${M.job?' '+M.job:''} ${(marksUp()+1)%MARKHEARTH?'':'<span class="gold">+1 Hearth.</span>'}</small><span class="brow2">${chip('i_salv',MARKCOST[0],S.salv||0)}${chip('i_prov',MARKCOST[1],S.prov||0)}</span></span></button>`;}
// v0.25: lamplighters at the Emberlights, chosen in the Hearth panel under the Lamp hall
function postRow(){if(!bld('hall'))return '';const n=(S.posts||[]).filter(i=>posted(i)).length;
  return `<h3 class="sm">Lamplighters <span class="dim">${n} of ${postCap()} posted${S.flags.pUnfed?' · <span class="bad">unfed</span>':''}</span></h3><div class="psts">${BEACONS.map(([c,r],i)=>{const on=(S.posts||[]).includes(i)&&S.lit[i],g=S.gutter&&S.gutter[i];
    return `<button data-a="post" data-v="${i}" class="pst${on?' on':''}${g?' bad':''}"${S.lit[i]?'':' disabled'}><img alt="" src="${url(on?'lamplighter':S.lit[i]?'b4:lantern:i_flame':'beacon')}"><span><b>${cap(lightName(i).replace(/^the /,''))}</b><small>${!S.lit[i]?'dark':on?'guarded':g?'guttering!':'tap to post'}</small></span></button>`;}).join('')}</div>`;}
// v0.25: the Emberfall pill on the map. One thing at a time: a light guttering (go and save it), a relic waiting, or something to build
let pillKey='';
function pillInfo(){if(!S||S.screen!=='map'||S.L!=='s'||!S.flags)return null;
  const g=Object.keys(S.gutter||{}).map(Number).find(i=>S.lit[i]);if(g!==undefined){const [c,r]=BEACONS[g];return {k:'g'+g,ic:'b4:lantern:i_flame',cls:'bad',t:'Emberlight guttering',s:cap(lightName(g))+' · Nightmare at its edge',c,r};}
  const mk=Object.keys(MARK).find(canRaise);if(mk)return {k:'m'+mk,ic:MARK[mk].spr,t:'Relic waiting',s:'Raise '+(/^(The |\w+'s )/.test(MARK[mk].name)?'':'the ')+MARK[mk].name.replace(/^The /,'the '),c:VILLAGE[0],r:VILLAGE[1]};
  const bk=['tower','wall','granary','hall','forge'].find(canBuild);if(bk)return {k:'b'+bk,ic:BUILD[bk].icon,t:'Emberfall can build',s:BUILD[bk].names[bld(bk)],c:VILLAGE[0],r:VILLAGE[1]};
  return null;}
function talkHtml(){
  postBounty();const out=[],d=S.flags.deed;
  if(d&&DEEDTXT[d.k]&&dayNum()-d.day<=2){const L=DEEDTXT[d.k];out.push('<p class="say">'+L[(d.day+d.name.length)%L.length](d.name)+'</p>');}
  else if(onWatch().length&&dayNum()%3===1){const g=onWatch()[dayNum()%onWatch().length];out.push('<p class="say">'+g.nm+', '+GUARDW[g.nm]+', walks the fields with the lantern tonight'+(g.kills?' ('+g.kills+' Nightmare'+(g.kills>1?'s':'')+' so far)':'')+'. '+(S.name?'"Sleep, '+S.name+'. We have the fences."':'"Sleep. We have the fences."')+'</p>');}
  else if(dayNum()%2===0&&Object.keys(S.folk||{}).length){const fk=Object.keys(S.folk),id=fk[dayNum()%fk.length];out.push('<p class="say">'+PEOPLE[id].name+': '+herName(PEOPLE[id].after[S.folk[id]])+'</p>');} // v0.27: the square remembers what you told them
  else{const mood=[['Pell is trying a new loaf. It has raisins in it, which people have opinions about.','Old Bram is sharpening something he will never use again.'],['Somebody tied bells to the well rope so nobody sleeps by it.','Master Orrin is counting the lamps again.'],['People talk quietly, as if the lake could hear.','Wenna has moved her bed into the stillroom.']][band()];out.push('<p class="say">'+mood[dayNum()%2]+'</p>');}
  const b=S.flags.bounty,m=bountyMob();
  if(b&&b.done)out.push(`<button class="bounty" data-a="hildpay" data-v=""><img alt="" src="${portrait('p_hild')}"><div><small>Bounty · paid by Hild</small><b>${b.name||'The bounty'} is down</b><span>Hild has your money: <span class="gold">+${b.gold} gold</span> and more. <u>Tap to walk to her.</u></span></div></button>`); // v0.30
  if(m){const e=EN[m.k],far=mdist(m.c,m.r,NODES[0].c,NODES[0].r);out.push(`<button class="bounty" data-a="bounty" data-v=""><img alt="" src="${portrait(e.spr)}"><div><small>Bounty · ${b.by}</small><b>${mobName(m)}</b><span>${m.tr==='grizzled'?'Grown old and grizzled':TEMPER[m.tr].name} out by ${regionName('s',m.c,m.r)}, ${far} tiles ${dirFrom(m.c,m.r)||'away'}. Bring it down: <span class="gold">+${b.gold} gold</span>. <u>Tap to head out.</u></span></div></button>`);}
  return `<div class="panel talk"><h3>Talk of the square</h3>${out.join('')}</div>`;
}

const V={
 // title screen 'Emberfall at Dusk' (art and layout by ChatGPT, v0.49). v0.56: the Mage's Spellburst, walnut menus. v0.75: a protect and a choice. v0.76: keepsakes. Prototype version 0.88.
 title(){const saved=!!loadSave();return `<section class="efStart"><img class="vale" alt="" src="px/title/emberfall.png"><h1><img src="px/title/oruun.svg" alt="Oruun Sleeps — Emberlight" style="display:block;width:100%;height:auto"></h1><i style="left:16%;top:64%;animation-delay:-0s"></i><i style="left:24%;top:60%;animation-delay:-0.63s"></i><i style="left:51%;top:56%;animation-delay:-1.26s"></i><i style="left:72%;top:52%;animation-delay:-1.8900000000000001s"></i><i style="left:80%;top:64%;animation-delay:-2.52s"></i><i style="left:31%;top:60%;animation-delay:-3.15s"></i><i style="left:55%;top:56%;animation-delay:-3.7800000000000002s"></i><i style="left:46%;top:52%;animation-delay:-4.41s"></i><nav aria-label="Main menu">${saved?btn('continue','','Continue','','go'):''}${btn('new','',saved?'New Game':'Begin','','')}${soundBtn()}</nav></section>`;},
 create(){ // v0.19: who you are: name, woman or man, skin and hair. Shown in all three paths' clothes
  const lk=S.look||{sex:'f',skin:1,hair:1},sw=(k,i,col,lab)=>`<button data-a="look" data-v="${k}:${i}" class="sw${lk[k]===i?' on':''}" aria-label="${lab}" aria-pressed="${lk[k]===i}" style="--sw:${col}"></button>`;
  const plain=typeof window==='undefined'||!window.ART_SLOT||Object.keys(CLASS).some(k=>!window.ART_SLOT('hero/'+k+'/'+lk.sex+'/walk')); // v0.57: a painted hero has its own skin and hair, so the two rows show only while one is still the small drawing
  return `<div class="panel"><h2>Who are you?</h2><p class="dim">How Emberfall will know you. Your path comes next.</p></div>
  <div class="panel looks"><div class="lkpre">${Object.keys(CLASS).map(k=>`<figure class="lkf">${heroPic(CLASS[k].style,k,'class="hp"',lk)}<figcaption>${CLASS[k].name}</figcaption></figure>`).join('')}</div>
  <label class="lkname">Name <input id="hname" maxlength="14" autocomplete="off" spellcheck="false" placeholder="Your name" value="${S.name||''}"></label>
  <div class="lkrow"><span>Body</span>${Object.keys(LOOK.sex).map(k=>`<button data-a="look" data-v="sex:${k}" class="lks${lk.sex===k?' on':''}" aria-pressed="${lk.sex===k}">${LOOK.sex[k]}</button>`).join('')}</div>
  ${plain?`<div class="lkrow"><span>Skin</span>${LOOK.skin.map((c,i)=>sw('skin',i,c[0],c[1])).join('')}</div>
  <div class="lkrow"><span>Hair</span>${LOOK.hair.map((c,i)=>sw('hair',i,c[0],c[2])).join('')}</div>`:''}</div>
  <div class="stack">${btn('looksok','','Next: choose your path','','go')}</div>`;},
 path(){ // v0.12: choose your path
  return `<div class="panel"><h2>${S.name?S.name+', what':'What'} are you best at?</h2><p class="dim">Emberfall has three kinds of stubborn. Pick one. You start with its one weapon and earn the other two.</p></div>
  <div class="diffs" role="radiogroup" aria-label="Difficulty">${Object.keys(DIFF).map(k=>{const D=DIFF[k],on=(S.diff||'standard')===k;return `<button data-a="diff" data-v="${k}" role="radio" aria-checked="${on}" class="df df-${k}${on?' on':''}"><img alt="" src="${url(D.icon)}"><b>${D.name}</b></button>`;}).join('')}</div>
  <p class="dblurb"><b>${dif().name}:</b> ${dif().blurb}</p>
  <div class="stack">${Object.keys(CLASS).map(k=>{const C=CLASS[k];return `<button data-a="pick" data-v="${k}" class="cls cls-${k}">${heroPic(C.style,k,'class="cp"')}<span class="tx"><b>${C.name}</b><small class="st">${STYLE[C.style].name} · ${PATHS[TALENT[C.talent].path].name} talents</small><small>${C.blurb}</small><small class="gold">${C.start}</small>${wayRow(k)}</span></button>`;}).join('')}</div>`;}, // v0.32: the class's own way with its kit, instead of the first talent's line
 talents(){ // v0.20: the talent web (talent-tree.md). One board, three corners, three bridges, the heart. Tap a node to see it, tap again to learn
  const pts=S.tp||0,sel=TALENT[S.tsel]?S.tsel:null,ks=Object.keys(TALENT),R=k=>REGION[TALENT[k].path].col,drawn={};
  const lines=ks.map(k=>TALENT[k].links.map(j=>{const id=[k,j].sort().join();if(drawn[id]||!TALENT[j])return '';drawn[id]=1;const [x1,y1]=TALENT[k].at,[x2,y2]=TALENT[j].at,on=hasT(k)&&hasT(j),half=hasT(k)||hasT(j);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${on?R(hasT(k)?k:j):half?'#b08050':'#5a4030'}" stroke-width="${on?5:3}"${half&&!on?' stroke-dasharray="6 5"':''}/>`;}).join('')).join('');
  // v0.22: tap a node you cannot reach yet and the road to it lights up across the web, numbered, with the first step to learn
  const route=sel&&!hasT(sel)&&!linked(sel)?tpath(sel):null,ri={};(route||[]).forEach((k,i)=>ri[k]=i+1);
  const rlines=(route||[]).map((k,i)=>{const from=TALENT[k].links.filter(j=>hasT(j)||(ri[j]&&ri[j]<ri[k]));return from.map(j=>{const [x1,y1]=TALENT[j].at,[x2,y2]=TALENT[k].at;return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#ffd870" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9" opacity=".95"/>`;}).join('');}).join('');
  const nodes=ks.map(k=>{const T=TALENT[k],[x,y]=T.at,h=hasT(k),ok=canLearn(k),open=!h&&linked(k),r=T.size==='keystone'?21:T.size==='notable'?17:13,c=ri[k]?'#ffd870':R(k),s=k===sel;
    const shape=T.size==='keystone'?`<rect x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" transform="rotate(45 ${x} ${y})"`:`<circle cx="${x}" cy="${y}" r="${r}"`;
    return `<g data-a="tsel" data-v="${k}" class="tn${h?' on':''}${ok?' ok':''}"><circle cx="${x}" cy="${y}" r="24" fill="transparent"/>${shape} fill="${h?c:'#1a1210'}" stroke="${s?'#ffffff':h||open?c:'#7a5238'}" stroke-width="${s?4:3}"/>${T.size!=='small'?`<text x="${x}" y="${y+5}" text-anchor="middle" font-size="14" fill="${h?'#17140f':c}">${T.size==='keystone'?'★':'◆'}</text>`:''}${ok?`<circle cx="${x+r-2}" cy="${y-r+2}" r="5" fill="#f0d060"/>`:''}${ri[k]&&k!==sel?`<circle cx="${x-r+1}" cy="${y-r+1}" r="8" fill="#ffd870"/><text x="${x-r+1}" y="${y-r+5}" text-anchor="middle" font-size="11" fill="#17140f">${ri[k]}</text>`:''}</g>`;}).join('');
  const labels=Object.keys(REGION).filter(g=>g!=='heart').map(g=>{const at={might:[180,8],craft:[4,416],arcana:[356,416],rogue:[6,206],battlemage:[354,206],sentinel:[180,416]}[g],an=g==='craft'||g==='rogue'?'start':g==='arcana'||g==='battlemage'?'end':'middle';
    return `<text x="${at[0]}" y="${at[1]+4}" text-anchor="${an}" font-size="12" fill="${REGION[g].col}" opacity="${inPath(g)?1:.7}">${REGION[g].name.toUpperCase()}</text>`;}).join('');
  // v0.23: each bridge's own gear sits on the web beside its switch notable: gold-ringed when yours, dim while it is still at the smith
  const bgear=Object.keys(ITEM).filter(k=>ITEM[k].cb),gearAt={x1:[292,158],x2:[68,158],x3:[166,398]};
  const gicons=bgear.map(k=>{const t=Object.keys(ITEM[k].cb)[0],p=gearAt[t];if(!p)return '';const own=ownItem(k),on=worn(k),col=REGION[TALENT[t].path].col;
    return `<g data-a="tsel" data-v="${t}" class="tn"><circle cx="${p[0]}" cy="${p[1]}" r="16" fill="#1a1210" stroke="${on?'#ffd870':own?col:'#7a5238'}" stroke-width="${on?3:2}"${own?'':' stroke-dasharray="3 3"'}/><image href="${url(ITEM[k].icon)}" x="${p[0]-12}" y="${p[1]-12}" width="24" height="24" opacity="${own?1:.55}" style="image-rendering:pixelated"/></g>`;}).join('');
  const gearLine=k=>{const T=TALENT[k],g=bgear.find(i=>TALENT[Object.keys(ITEM[i].cb)[0]].path===T.path);if(!g)return '';const I=ITEM[g];
    return `<span class="tgear"><img alt="" src="${url(I.icon)}"><b>${I.name}</b> · ${worn(g)?'<i class="good">worn</i>':ownItem(g)?'in your Kit':'the smith, '+I.price+' gold'}: ${REGION[T.path].cls} gear, its switch lands +15% more.</span>`;};
  let info='<p class="dim">Tap a node to read it. You can learn any node joined to one you hold.</p>';
  if(sel){const T=TALENT[sel],G=REGION[T.path],h=hasT(sel),ok=canLearn(sel);
    info=`<div class="tinfo" style="border-color:${G.col}"><small style="color:${G.col}">${G.name} · ${T.size}</small><b>${T.name}</b><span>${T.desc}</span>${G.pair?gearLine(sel):''}${h?'<em class="good">Learned.</em>':ok?'':route&&route.length?`<em class="troute">${route.length} points away: <b>${route.map(k=>TALENT[k].name).join(' → ')}</b></em>`:`<em class="dim">${linked(sel)?'No talent points: level up first.':T.all?'Needs both nodes it joins.':'Learn a node joined to it first.'}</em>`}</div>${h?'':route&&route.length?btn('learn',route[0],'Learn step 1: '+TALENT[route[0]].name,route.length-1+' more after it',canLearn(route[0])?'go':'',!canLearn(route[0])):btn('learn',sel,'Learn '+T.name,'',ok?'go':'',!ok)}`;}
  return `<div class="panel tweb"><div class="trow"><h2>Talents</h2><span class="tpts${pts?' on':''}">${pts} point${pts===1?'':'s'}</span></div><p class="dim sm">${S.name?S.name+', ':''}<b style="color:${REGION[titleOf()].col}">${titleName()}</b></p>
   <svg viewBox="0 0 360 424" role="img" aria-label="The talent web"><path d="M180 30 L30 390 L330 390 Z" fill="rgba(255,213,133,.05)" stroke="#976645" stroke-width="2"/>${lines}${rlines}${labels}${gicons}${nodes}</svg>${info}</div>
  ${btn('gifts','','Back to your kit','','go')}`;},
 notice(){const n=S.notice;return `<div class="panel"><h2>${n.title}</h2><div>${n.body}</div></div>${btn('ok','','Continue','','go')}`;},
 map(){return '';},
 scene(){ // v0.33 (interface): the card before a boss fight, folded: what it says, then three icon rows and your kit as chips, and Fight above the fold
  const n=NODES[S.scene],e=EN[n.enemy],A=ARENAS[arenaKey(n.enemy)],st=e.style||'magic';
  const name=e.boss&&fragsFound()===6?'<p class="gold">You know his true name. You can speak it once, in the fight.</p>':e.boss?'<p class="dim sm">Dream shards found: '+fragsFound()+' of 6.</p>':'';
  const row=(ic,html,cls)=>`<div class="srow${cls?' '+cls:''}"><img alt="" src="${url(ic)}"><p>${html}</p></div>`;
  const kit=stylesOwned().map(s=>`<i class="kchip"><img alt="" src="${url(WPN[S.wield[s]].icon)}">${WPN[S.wield[s]].name}</i>`).join('')+S.equip.map(p=>`<i class="kchip k"><img alt="" src="${url(POW[p].icon)}">${POW[p].name}</i>`).join('');
  return `<div class="panel row"><img class="portrait" alt="" src="${portrait(e.spr)}"><div><h2>${e.name}</h2><span class="dim">${e.kind}</span></div></div>
  <div class="panel says">${e.say.map(l=>`<p>${l}</p>`).join('')}</div>
  <div class="panel scard">${row(STYLE[st].icon,e.tell)}${row('i_eye',bodyLine(n.enemy),'calm')}${row('i_seal','<b>'+A.name+'</b>'+(ARENATXT[n.enemy]?ARENATXT[n.enemy].map(l=>'<span class="rl">'+l+'</span>').join(''):' '+A.line),'arn')}${name}
  <p class="kchips"><span class="dim sm">You hold</span>${kit}</p></div>
  <div class="stack">${btn('fight','','Fight','','go',false,'i_sword')}</div>
  <div class="grid">${btn('gifts','','Change kit','Weapons, gear, skills','',false,'i_echo')}${S.woke?'':btn('leave','','Walk away','','',false,'i_back')}</div>`;},
 seals(){
  const rows=SEALS.map(id=>{const n=NODES[id],e=EN[n.enemy],done=S.cleared[id];
    return `<div class="seal ${done?'done':''}"><img alt="" src="${url(done?'i_seal':e.spr)}"><span><b>${done?e.name:'Unbroken seal'}</b><small>${done?'Broken. You took '+(e.gift?POW[e.gift].name:WPN[e.weapon].name)+'.':e.kind+'. '+where(id)+'.'}</small></span></div>`;}).join('');
  const open=sealsDone()===12;
  return `<div class="panel row"><img class="portrait" alt="" src="${portrait('gate')}"><div><h2>The Gate</h2><p>${open?'All twelve seals are broken. The Gate stands open. Oruun\'s shore is beyond.':'Twelve seals, one for each of his children. '+sealsDone()+' broken.'}</p></div></div>
  <div class="seals">${rows}</div>${btn('back','','Done','','go')}`;},
 gifts(){
  const wp=['melee','ranged','magic'].map(s=>{const own=S.weapons.filter(w=>WPN[w].style===s);
    return own.map(w=>{const on=S.wield[s]===w,X=WPN[w];const r=wrarOf(w);return btn('wield',w,rarTag(r)+(on?'In hand: ':'')+X.name+suitPill(X),STYLE[s].name+'. '+X.desc+wornLine(w),(on?'w ':'')+'r-'+r,on||own.length<2,X.icon);}).join('');}).join('');
  const rows=S.powers.filter(p=>POW[p].cd!==undefined).map(p=>{const P=POW[p],on=S.equip.includes(p);
    return btn('equip',p,(on?'Carried: ':'')+P.name+suitPill(P),(P.style?STYLE[P.style].name+' skill. ':'Any style. ')+P.desc+' <span class="calm">'+P.combo+'</span> Taken from '+P.from+'.',on?'k':'',!on&&S.equip.length>=SLOTS,P.icon);}).join('');
  return `${buildCard()}<p class="dim kitnote">One weapon in hand per style (swap free, even in a fight), five gear slots, ${SLOTS} skills. A skill works only in its own style, and opens ground in the world carried or not.</p>
  ${btn('talents','',(S.tp?'Talents: '+S.tp+' point'+(S.tp>1?'s':'')+' to spend':'Talents'),titleName()+': '+(S.tal||[]).length+' node'+((S.tal||[]).length===1?'':'s')+' of the web.',S.tp?'go':'',false,'i_xp')}
  <h3>Weapons</h3><div class="stack">${wp}</div>
  <h3>Worn</h3><div class="seals">${Object.keys(GSLOT).map(s=>{const k=S.gear[s],I=k&&ITEM[k];return `<div class="seal ${k?'done r-'+rarOf(k):''}"><img alt="" src="${url(I?I.icon:GSLOT[s].icon)}"><span><b>${GSLOT[s].name}</b><small>${I?I.name:'Empty'}</small></span></div>`;}).join('')}</div>
  <h3>Gear: ${S.items.length} found</h3><div class="stack">${S.items.slice().sort((a,b)=>worn(b)-worn(a)).map(k=>{const I=ITEM[k],on=worn(k),sl=I.slot==='ring'?'Ring':GSLOT[I.slot].name;
const r=rarOf(k);
    return btn('wear',k,rarTag(r)+(on?'Worn: ':'')+I.name+suitPill(I),sl+'. '+I.desc+(on?' Tap to take it off.':' '+cmpLine(k,1))+setLine(k),(on?'w ':'')+'r-'+r,false,I.icon);}).join('')||'<p class="dim">Nothing yet. Demigods, some monsters, chests, quests and the Emberfall smith have gear.</p>'}</div>
  <h3>Satchel: ${brewCount()} brew${brewCount()===1?'':'s'}</h3><div class="stack">${Object.keys(BREW).filter(b=>S.brews[b]>0).map(b=>{const B=BREW[b],burn=b==='candle'&&(S.back==='map'||S.back==='village');
    return btn(burn?'candle':'brew_info',b,B.name+' ×'+S.brews[b],(burn?'Tap to burn it now: The Stir falls by 6, and the dream around you burns back.':(B.fight?'Use it in a fight. ':'')+B.desc),burn?'w':'',false,B.icon);}).join('')||'<p class="dim">Empty. Wenna in Emberfall brews from monster materials ('+Object.values(S.mats).reduce((a,n)=>a+n,0)+' carried).</p>'}</div>
  <h3>Skills: ${S.equip.length} of ${SLOTS} carried</h3><div class="stack">${rows||'<p class="dim">None yet. Demigods carry them.</p>'}${btn('back','','Done','','go')}</div>`;},
 quests(){return journalView();}, // v0.37 (review 3 cut 4): the Journal folds to about two phone screens; journal.js
 village(){
  const mood=['Lamps are lit. Someone is baking. Nobody here has had a bad dream in weeks.','People are sleeping in shifts. The baker has stopped making anything shaped like a face.','Half the houses are shuttered. The lake has started to steam.'][band()];
  const nw=Object.values(S.quests).filter(q=>q.st===0).length;
  const th=villageThreat(),siege=th.n;
  // v0.27 (review 2 cleanup 4): folded to about two phone screens. Buildings and landmarks are tiles; tap one to read, build or raise it
  const ks=Object.keys(BUILD),Rl=S.relics||{},mk=Object.keys(MARK).filter(x=>Rl[x]||hasMark(x));
  const ok=x=>x==='-'||(x&&(x[0]==='b'?BUILD[x.slice(2)]:mk.includes(x.slice(2)))),sel=ok(S.vsel)?S.vsel:(x=>x?'b:'+x:mk.find(canRaise)?'m:'+mk.find(canRaise):'')(ks.find(canBuild));
  const tile=(v,ic,nm,cl,foot)=>`<button data-a="vsel" data-v="${v}" class="vt ${cl}${sel===v?' on':''}" aria-label="${nm}"><img alt="" src="${url(ic)}"><b>${nm}</b>${foot}</button>`;
  const bt=ks.map(x=>{const B=BUILD[x],l=bld(x);return tile('b:'+x,B.icon,['wall','tower','granary','hall','forge'].includes(x)?{wall:'Wall',tower:'Watch',granary:'Granary',hall:'Lamps',forge:'Forge'}[x]:B.names[0],(l?'has':'')+(canBuild(x)?' ok':''),`<span class="pips">${B.names.map((_,n)=>`<i class="${n<l?'on':''}"></i>`).join('')}</span>`);}).join('');
  const mt=mk.length?`<div class="vtiles mk">${mk.map(x=>tile('m:'+x,MARK[x].spr,MARK[x].name,hasMark(x)?'has':canRaise(x)?'ok':'',''  )).join('')}</div>`:'';
  const det=!sel||sel==='-'?'':sel[0]==='b'?bldCard(sel.slice(2))+(sel==='b:hall'?postRow():sel==='b:tower'?guardRow():''):markCard(sel.slice(2));
  return `<div class="panel hearth"><div class="trow"><h2>Emberfall</h2><span class="dim">Day ${dayNum()}, ${dayPart().toLowerCase()}</span></div><p class="dim sm">${siege?'<span class="bad">Nightmares are at the fences.</span>':mood}</p>
   <p>Each dawn it holds back <b class="gold">${hearth()} Stir</b>. <span class="dim">Tonight: +${nightRise()}.</span></p>
   <div class="stores"><span class="store"><img alt="" src="${url('i_prov')}"><b>${S.prov||0}</b> Provisions</span><span class="store"><img alt="" src="${url('i_salv')}"><b>${S.salv||0}</b> Salvage</span></div>
   <div class="homes" aria-label="Homes: ${homes()} of ${HOMEAT.length}">${HOMEAT.map((_,i)=>`<img alt="" class="${i<homes()?(homesLit()?'lit':'dark'):i<homeCap()?'room':'no'}" src="${url(i<homes()&&!homesLit()?'housedark':'house')}">`).join('')}<small>${homes()&&!homesLit()?'<span class="bad">dark: the Stir is Rising</span> · still holding':homes()<homeCap()?'next family: '+HOMECOST+' Provisions':homes()<HOMEAT.length?'build to make room':''}</small></div>
   <div class="vtiles">${bt}</div>${mt}<div class="blds">${det}</div></div>
  ${talkHtml()}
  <div class="vacts">
  ${btn('quests','','Notice board',nw?nw+' new job'+(nw>1?'s':''):questOpen()+' in progress','',false,'i_scroll')}
  ${btn('rest','','Sleep','Full health. A night passes','k',false,'i_moon')}
  ${btn('smith','','The smith',S.gold+' gold',bld('forge')?'':'',false,'i_ring')}
  ${btn('still','','Stillroom',Object.values(S.mats).reduce((a,n)=>a+n,0)+' materials','',false,'i_still')}
  ${btn('buy','','Potion','12 gold · '+S.potions+' held','',S.gold<12,'i_potion')}
  ${btn('gifts','','Your kit',S.tp?'<span class="gold">'+S.tp+' talent point'+(S.tp>1?'s':'')+'</span>':'Gear and skills','',false,'i_echo')}
  ${btn('shrine','','Offering',shrineCost()+' gold: Stir −10','w',S.gold<shrineCost()||S.stir<=0,'idol')}
  ${btn('stirup','','Waking word','Stir +10. At 100 we fall','k',S.stir>=80,'idol')}
  </div><div class="stack">${btn('map','','Back to the valley','','go',false,'hero')}</div>`;},
 smith(){
    const nm=marksOn(); // v0.26 (cleanup 6): the flat whetstone, coat and boots are gone; Benna's forge does the work (v0.29, answer 54: paid in gold)
  const work=bld('forge')?btn('bforge','','Benna\'s forge',nm?nm+' mark'+(nm>1?'s':'')+' worked. Change them, or mark something else, for '+MARKGOLD()+' gold.':'Work a mark into a weapon or your armour: your choice of three, for '+MARKGOLD()+' gold.','go',false,'i_forge')
   :`<p class="tip"><b>No forge yet.</b> Benna works other people's iron on a borrowed fire. Build the <b>Forge</b> in Emberfall's Hearth and she will mark your own.</p>`;
  const forOf=k=>{const I=ITEM[k],b=Object.keys(I.bonus||{}).concat(I.ring?[I.ring]:[]);return I.cb?'any':b.length===1?b[0]:I.pot?'magic':'any';}; // v0.12: gear sorted by the build it serves
  const rows=[['melee','For the Warrior'],['ranged','For the Ranger'],['magic','For the Mage'],['any','For anyone, and the bridges']].map(([g,t])=>{const ks=smithList().filter(k=>forOf(k)===g);if(!ks.length)return '';
    return `<h3 class="sm${g==='hybrid'?' hyb':''}">${t}</h3>`+ks.map(k=>{const I=ITEM[k],own=ownItem(k),r=rarOf(k),x=I.cb&&TALENT[Object.keys(I.cb)[0]];
    return btn('forge',k,rarTag(r)+(own?'Yours: '+I.name:I.name+' · '+gearPrice(k)+' gold'+(gearPrice(k)<I.price?' <span class="good">(forge price)</span>':''))+suitPill(I),(I.slot==='ring'?'Ring':GSLOT[I.slot].name)+'. '+I.desc+(x&&!hasT(Object.keys(I.cb)[0])?' <span class="dim">Combo needs the '+x.name+' talent.</span>':'')+(own?'':' '+cmpLine(k)),'r-'+r,own||S.gold<gearPrice(k),I.icon);}).join('');}).join('');
  const wrow=`<h3 class="sm">Weapons: a second damage type for each style</h3><p class="dim sm">Keep both: in a fight, tap the style again to swap. Free.</p>`+WSMITH.map(k=>{const X=WPN[k],own=S.weapons.includes(k),r=wrarOf(k),cur=WPN[S.wield[X.style]];
    return btn('buyw',k,rarTag(r)+(own?'Yours: '+X.name:X.name+' · '+X.price+' gold')+suitPill(X),STYLE[X.style].name+'. '+X.desc+(own?'':!cur?' <span class="cmp">Your first '+STYLE[X.style].name.toLowerCase()+' weapon.</span>':' <span class="cmp">Instead of '+cur.name+': '+cap(cur.type==='prism'?'prism':cur.type)+' → '+cap(X.type)+(X.pow===cur.pow?', same attack':', attack '+(X.pow>cur.pow?'+':'−')+Math.abs(X.pow-cur.pow))+'.</span>') /* v0.39 (answer 62): the swap hint once, above the cards */,'r-'+r,own||S.gold<X.price,X.icon);}).join('');
  return `<div class="panel row"><img class="portrait" alt="" src="${portrait(window.B4&&B4.npc.p_benna?'p_benna':'i_ring')}"><div><h2>The smith</h2><p>Old Benna works by the light of the one forge in Emberfall that never went out. "Bring me gold, I'll bring you something that keeps you breathing."</p><p class="dim">You have ${S.gold} gold. New gear goes on if its slot is free.${bld('forge')>1?' <span class="gold">Her rare shelf is open: bridge gear at two thirds.</span>':''}</p></div></div>
  <h3>Work on what you have</h3><div class="stack">${work}</div>
  <div class="stack">${wrow}</div>
  <h3>Gear for sale</h3><div class="stack">${rows}${btn('village','','Back to the square','','go')}</div>`;},
 // v0.26 (emberfall-hearth.md step 7): Benna's forge. One mark per weapon, one on your armour, paid in gold (v0.29, answer 54), changed whenever you like
 bforge(){
  const lv=bld('forge'),cost=MARKGOLD(),poor=S.gold<cost;
  const wsec=S.weapons.map(k=>{const X=WPN[k],cur=wmarkOf(k);
    return `<h3 class="sm">${X.name} <span class="dim">${STYLE[X.style].name}${cur?' · '+WMARK[cur].name:''}</span></h3><div class="stack">`
    +Object.keys(WMARK).map(m=>{const M=WMARK[m],on=cur===m;
      return btn('mark',k+':'+m,(on?'Worked: ':'')+M.name,M.desc+(on?' <span class="dim">'+M.say+'</span>':''),on?'w':'',on||poor,M.icon);}).join('')+`</div>`;}).join('');
  const asec=lv?`<h3 class="sm">Your armour <span class="dim">${AMARK[S.amark]?AMARK[S.amark].name:'unmarked'}</span></h3><div class="stack">`
    +Object.keys(AMARK).map(m=>{const M=AMARK[m],on=S.amark===m;
      return btn('mark','armour:'+m,(on?'Worked: ':'')+M.name,M.desc+(on?' <span class="dim">'+M.say+'</span>':''),on?'w':'',on||poor,M.icon);}).join('')+'</div>'
    :`<p class="tip"><b>Armour marks</b> need a forge. Benna will not put a rivet in anything on a borrowed fire.</p>`;
  return `<div class="panel row"><img class="portrait" alt="" src="${portrait(window.B4&&B4.npc.p_benna?'p_benna':'i_forge')}"><div><h2>Benna's forge</h2><p>${lv>2?'The master forge roars day and night, and half the village warms its hands at it.':lv>1?'The great forge takes two to work it. Dunn pumps, Benna hammers.':'The new forge is small and very hot. "Now then, '+(S.name||'you')+'. Bring me gold and tell me what you want it to do."'}</p>
   <p class="dim">A mark costs <b class="gold">${cost} gold</b>. You have ${S.gold}. Change a mark whenever you like; the old one goes back in the fire.</p></div></div>
  ${poor?'<p class="tip"><b>Not enough gold.</b> Every fight pays some; demigods and bounties pay most.</p>':''}
  <h3>Your weapons</h3>${wsec}
  <h3>Your armour</h3>${asec}
  <div class="stack">${btn('smith','','Back to the smith','','go')}${btn('village','','Back to the square','','go')}</div>`;},
 still(){
  const have=Object.keys(MAT).filter(m=>S.mats[m]>0).map(m=>`<div class="seal done"><img alt="" src="${url(MAT[m].icon)}"><span><b>${MAT[m].name} ×${S.mats[m]}</b><small>From ${EN[MAT[m].from].name}s</small></span></div>`).join('');
  const rows=Object.keys(BREW).map(b=>{const B=BREW[b],n=S.brews[b]||0,ok=canBrew(b);
    return btn('brewmake',b,B.name+(n?' · '+n+' carried':''),'Needs '+needTxt(b)+'. '+B.desc+(n>=BREWMAX?' You can carry '+BREWMAX+'.':''),ok?'w':'',!ok,B.icon);}).join('');
  return `<div class="panel row"><img class="portrait" alt="" src="${portrait('i_still')}"><div><h2>Wenna's stillroom</h2><p>Wenna boils what the dream leaves behind. "Moth dust burns. Silk holds. Salt wakes you up. Bring me the bits and I'll brew; no charge, I like the smell."</p><p class="dim">Every monster you kill leaves something. Brews go in your satchel: open it in a fight. Using one takes your turn.</p></div></div>
  <h3>Your materials</h3>${have?`<div class="seals">${have}</div>`:'<p class="dim">Nothing yet. Kill monsters out in the valley.</p>'}
  <h3>Brews</h3><div class="stack">${rows}${btn('village','','Back to the square','','go')}</div>`;},
 event(){const ev=EVENTS[S.ev.key];
  return `<div class="panel row">${ev.bare?'':`<img class="portrait" alt="" src="${portrait(ev.face||(S.ev.key==='tam'?'tam':'wisp'))}">`}<div><h2>${ev.title}</h2><p>${herName(ev.text)}</p></div></div><div class="stack">${ev.opts.map((o,i)=>btn('choose',i,o.label,o.sub,o.cls)).join('')}</div>`;},
 combat(){
  const c=S.c,e=EN[c.key],it=intent(),w=weapon(),fs=it.style,body=fbody();
  // v0.28 (review 2 cleanup 2): the old "Best" glow is gone; tabs show only what you have found out
  const ownW=st=>S.weapons.filter(k=>WPN[k].style===st),wsc=k=>{const v=known(c.key,wtype(WPN[k],body));return v==='w'?1.5:v==='r'?.5:1;}, // v0.19: only what you have found out
  bestW=st=>ownW(st).reduce((b,k)=>wsc(k)>wsc(b)+.01?k:b,S.wield[st]); // v0.18: the best weapon you own counts
  if(!c.tip){const t=nextTip('combat');c.tip=t?t.text:'';c.tipk=t?t.k:'';}
  const akey=c.arena&&FEATKEY[c.key]?FEATKEY[c.key].all:'',tx=c.tip&&(c.rounds||0)<(c.tipk==='read'?1:2)?c.tip:akey; // v0.30: a first-time tip shows for two turns (the Journal keeps it); v0.50 (review 5 cut 1): "Read it" for the first turn only, like the body line; a boss arena keeps its own one-line key all fight
  const tip=tx?`<p class="tip${tx===akey?' key':''}">${tx}</p>`:'';
  const mine=ownW(S.style),bw=bestW(S.style); // v0.18: swap weapons in a fight, free
  const swapTip=mine.length>1&&bw!==S.wield[S.style]&&wsc(bw)>wsc(S.wield[S.style])?`<p class="tip">Tip: tap <b>${STYLE[S.style].name}</b> again to swap to the <b>${WPN[bw].name}</b>: ${wtype(WPN[bw],body)} finds its weak spot. Free, it does not use your turn.</p>`:'';
  const tabs=['melee','ranged','magic'].map(s=>{if(!S.wield[s])return `<button class="tab none" disabled aria-label="${STYLE[s].name}: no weapon yet"><span class="tx"><b>${STYLE[s].name}</b></span></button>`; /* v0.31 (cleanup): a style with no weapon is a narrow dim tab, no "no weapon" line */const X=WPN[S.wield[s]],ty=wtype(X,body),kn=known(c.key,ty),rg=RANGE[s][1];
    return `<button data-a="style" data-v="${s}" class="tab ${S.style===s?'on':''}${prismHits(s)&&!paneBy()?' mirr':''}"${c.pinned>0&&S.style!==s?' disabled':''}>${prismHits(s)&&!paneBy()?'<i class="badge pr" title="Thrown back">↩</i>':comboMult(s)>1?'<i class="badge cb">Combo</i>':''}<img class="ic" alt="" src="${url(X.icon)}"><span class="tx"><b>${window.B4?`<img class="b4i" alt="" src="${B4.icon(s,24)}">`:''}${STYLE[s].name} <span class="rch ${dist()<=rg?'':'bad'}" title="reach ${rg}">↔${rg}</span></b><small class="${kn==='w'?'good':kn==='r'?'bad':''}">${cap(ty)}${kn==='w'?': weak spot':kn==='r'?': resisted':kn==='n'?': plain':' · ?'}${ownW(s).length>1?`<i class="sw${S.style===s&&bestW(s)!==S.wield[s]&&wsc(bestW(s))>wsc(S.wield[s])?' go':''}" title="Tap again to swap weapon">×${ownW(s).length}</i>`:''}</small></span></button>`;}).join('');
  const pw=S.equip.filter(p=>!POW[p].style||POW[p].style===S.style).map(p=>{const P=POW[p],cd=c.cd[p]>0,up=p==='toll'&&c.bell,noecho=p==='echo'&&(!c.last||(c.last==='toll'&&c.bell));
    const what=p==='undertow'?tideDmg()+' damage, '+P.short:p==='toll'?(up?'The bell is raised':bellDmg()+' damage, '+P.short):p==='storm'?stormDmg()+' damage, '+P.short+(c.soaked>0?', doubled: soaked':''):p==='quake'?quakeDmg()+' damage, '+P.short:p==='kindle'?burnDmg()+' a turn. '+P.short:p==='echo'?(c.last?'Repeat '+POW[c.last].name:'Nothing to repeat yet'):p==='riposte'?'Answer for about '+riposteDmg():p==='veil'&&c.burn>0?'Dodge, and ignite for '+boomDmg():P.short;
    const why=canHit(p);return btn(p,'',P.name,(c.webbed>0?'Bound by silk. ':cd?'Ready in '+c.cd[p]+'. ':why?why+'. ':'')+what+'.','k',cd||up||noecho||c.webbed>0||!!why,P.icon);}).join('');
  const other=S.equip.filter(p=>POW[p].style&&POW[p].style!==S.style).map(p=>POW[p].name+' ('+STYLE[POW[p].style].name.toLowerCase()+')');
  // v0.31: what is on the foe and on you shows as coloured chips on the fight picture, not a sentence under it. b = good for the foe, g = good for you, n = neither
  const chips=[c.veil&&['Veiled: you miss','b'],c.briar>0&&['Thorns: melee costs '+c.thorn,'b'],c.brace&&['Braced +4','b'],c.riposte&&['Riposte: no melee','b'],c.prism>0&&['Prism: '+(prismReads()?STYLE[c.prismSt||'magic'].name.toLowerCase():'magic')+' returns','b'],c.prism>0&&prismReads()&&paneBy()&&['Glass beside you','g'],c.soaked>0&&['Soaked','g'],c.snared>0&&['Snared +3','g'],c.burn>0&&['Burning '+c.burn,'g'],c.stun&&['Stunned','g'],c.rooted>0&&[c.pinF?'Pinned: no step':'Netted','g'],c.blind&&['Blinded','g'],
    c.hunt&&['Hunting +'+c.hunt,'b'],lampLit()&&['Lamplight','g'],featAt(c.hx,c.hz)==='pool'&&['In his pool','g'],c.pveil&&['You: veiled','g'],c.shardB&&['Shard +3','g'],highGround(S.style)&&['High ground','g'],featAt(c.hx,c.hz)==='coals'&&['In coals!','b'],c.pripo&&['Counter-guard','g'],thenMove()&&!c.stun&&['Then: '+(THENN[thenMove()]||thenMove()),'m'],colourIn()&&!c.colourwise&&['Under his colours','g'],c.rally&&['Unbroken ×2','g'],opening(S.style)&&['Opening +'+Math.round((openMult(S.style)-1)*100)+'%','g'],c.charge&&['Charging ×1.5','g'],c.bell&&['Bell raised','g'],
    c.key==='skarn'&&c.arena&&dist()>1&&!sight(S.L,c.hx,c.hz,c.fx,c.fz)&&['Hidden','g'],shaftIn()&&['In daylight','g'],flagIn()&&(c.rootwise?['On stone: roots reach','n']:['On old stone','g']),c.pburn>0&&['You burn '+c.pburn,'b'],c.pinned>0&&['Pinned','b'],c.webbed>0&&['Skills bound','b'],bellChip(),omenChip(),callChip(),shieldChip(),nestChip(),c.fled===1&&['Running: catch it','b']].filter(Boolean); /* v0.34: the falling bell, a runner */
  const nm=e.boss&&fragsFound()===6&&!c.named?btn('name','','Speak his name','"Anath." Ends this stage of the fight and stuns him. Once.','go',false,'i_moon'):'';
  const reachTxt=needsRange(it.t)&&!c.stun?(foeCanHit(it.style,c.fx,c.fz)||it.t==='toll'&&tollFar()&&dist()<=2?' <span class="bad">It can reach you.</span>':' <span class="dim">It must move to reach you.</span>'):'';
  const sw=canHit('strike'),nb=brewCount(),ap=sw?approachTile('strike'):-1,apd=ap>=0?mdist(c.hx,c.hz,kC(ap),kR(ap)):0;
  const acts=c.bag?Object.keys(BREW).filter(b=>BREW[b].fight&&S.brews[b]>0).map(b=>{const B=BREW[b],why=B.range?canHit(b):'';
      return `<button data-a="brew" data-v="${b}" class="w"${why?' disabled':''}><img class="ic" alt="" src="${url(B.icon)}"><span class="tx"><b>${B.name} ×${S.brews[b]}</b><small>${why?why+'. ':''}${b==='flask'?flaskDmg()+' fire damage, burns 2 turns':b==='net'?'Holds it still 2 turns, hits +3':b==='grit'?'Its next attack misses':''}</small></span></button>`;}).join('')
     +btn('potion','','Potion',S.potions+' left. Heals '+potHeal()+', puts out fire','',S.potions<1||S.hp>=S.maxHp&&!(c.pburn>0||c.webbed>0||c.pinned>0),'i_potion')+btn('bag','','Close satchel','','go',false,'i_back')
    :`${nm}${sw&&ap>=0?btn('strike','',(w.style==='ranged'?'Step in, shoot':w.style==='magic'?'Step in, cast':'Step in, strike'),'Walk '+apd+' tile'+(apd===1?'':'s')+', then about '+strikeEst()+' damage','',false,w.icon):btn('strike','',w.style==='melee'?'Strike':w.style==='ranged'?'Shoot':'Cast',sw?sw+'.':'About '+strikeEst()+' damage'+(c.bell?'. Bell falls first':'')+(c.poise?'. From guard, +4':''),'',!!sw,w.icon)}
   ${btn('guard','',guardWay()==='aim'?'Aim':guardWay()==='stand'?'Stand fast':'Guard',guardWay()==='aim'?'Guard. Next shot: Opening':guardWay()==='stand'?'Guard. Answer up close':'Block 60%. Next strike +4','',false,guardWay()==='aim'?'b4:ranged:i_bow':'b4:guard:i_shield')}${specialBtn()}
   ${pw}
   ${btn('bag','','Satchel',S.potions+' potion'+(S.potions===1?'':'s')+(nb?', '+nb+' brew'+(nb===1?'':'s'):'')+'. Using one takes your turn','',S.potions<1&&!nb,'i_potion')}
   ${e.boss?'':btn('retreat','','Retreat',foeCanHit(it.style,c.fx,c.fz)&&it.dmg?'It gets one free hit':'Out of its reach: you get clear','',false,'i_back')}`;
  return `<div class="fi"><p class="intent ${it.sig?'sig':''}"><span class="${it.sig?'gold':'dim'}">${c.stun?'Stunned':it.sig?'Signature':'Next'}${c.stun?'':' ('+STYLE[fs].name.toLowerCase()+')'}:</span> ${c.stun?'it will lose this move':it.label}.${reachTxt}${it.sig&&(e.gift||e.weapon)&&!e.boss&&!c.stun?' <span class="dim">Win: it is yours.</span>':''}${e.boss?' <span class="dim">Stage '+c.phase+' of 4.</span>':''}</p>
   ${(c.rounds||0)<1?`<p class="dim sm">${bodyLine(c.key,'-')}</p>`:''}</div>${chips.length?`<p class="fchips">${chips.map(([t,k])=>`<i class="fc ${k}">${t}</i>`).join('')}</p>`:''}
  <div class="log" aria-live="polite">${c.log.filter(Boolean).slice(tip||swapTip?-1:-2).map(l=>`<p>${l}</p>`).join('')}</div>
  <p class="movebar"><b>${c.ap}</b>/${cMove()} moves · ${dist()} tile${dist()===1?'':'s'} apart${highGround(S.style)?' · <span class="good">high ground</span>':''}.${S.kills>=1||c.tip?'':' <span class="dim">Tap a blue tile to step.</span>'}${dist()===1&&it.style==='melee'&&!c.opp&&!c.stun?' <span class="bad">Stepping away gives it a free strike.</span>':''}</p>
  ${c.bag?'':`${swapTip||tip}<div class="tabs" style="grid-template-columns:${['melee','ranged','magic'].map(s=>S.wield[s]?'minmax(0,2fr)':'minmax(0,1fr)').join(' ')}">${tabs}</div>`}
  <div class="grid">${acts}</div>${other.length&&!c.bag?`<p class="dim sm">In other styles: ${other.join(', ')}.</p>`:''}`;},
 ending(){
  const how=S.stir<=30?'He was barely awake when you reached him. The valley will never know how close it came.':S.stir>=70?'He was almost awake when you reached him. The valley felt every blow.':'He was half awake when you reached him. Emberfall slept badly that night and did not know why.';
  const E=S.end==='fallen'?['Emberfall sleeps','The dream came over the fences in the night. Nobody screamed; they were already asleep. Every lamp in Emberfall is still lit, and everyone in the village is dreaming the same dream, and it is his.']:S.end==='collapse'
   ?['Oruun wakes','He opened his eye and found you, and you were not enough. The valley is simply what he happens to be looking at now. Emberfall is gone before he finishes his first breath.']
   :['You take Dream','Oruun folds back into the lake and does not get up. '+how+' His gift is yours now: <span class="gold">Dream</span>. Put a foe to sleep and act twice.'];
  const fe=S.end==='win'?Object.keys(PEOPLE).filter(k=>(S.folk||{})[k]).map(k=>'<p>'+PEOPLE[k].end[S.folk[k]]+'</p>').join('')+(SCARFEND[plGet().scarf]?'<p>'+SCARFEND[plGet().scarf]+'</p>':''):'';
  const qd=Object.values(S.quests||{}).filter(q=>q.st===9).length;
  return `<div class="panel"><h2>${E[0]}</h2><p>${E[1]}</p>${fe}</div>
  <div class="panel"><h3>Your run</h3><p class="num">Level ${S.lvl}. Day ${dayNum()}, turn ${S.turn}. Stir ${S.stir}/100. ${sealsDone()} of 12 seals. ${S.wins} fights won, ${S.kills||0} of them monsters. ${qd} of ${Object.keys(QUESTS).length} quests done. ${fragsFound()} of 6 dream shards. ${Object.keys(S.loot||{}).length} of ${CHESTS.length} chests. ${Object.keys(S.lit||{}).length} of ${BEACONS.length} Emberlights. Emberfall's stores: ${S.prov||0} Provisions, ${S.salv||0} Salvage.</p><p class="stir">Skills: ${list(S.powers.map(p=>POW[p].name))}. Weapons: ${list((S.weapons||[]).map(w=>WPN[w].name))}. Gear found: ${(S.items||[]).length} of ${Object.keys(ITEM).length}.</p>
  <p class="dim">${S.end==='win'?'That is the end of Emberlight.':S.end==='fallen'?'The Stir reached 100. Every seal and every night raised it; Emberlights, the Hearth and the shrine hold it back. Kill the Nightmares before they reach the fences.':'The Stir reached 100.'}</p></div>
  ${btn('title','','Play again','','go')}`;}
};
