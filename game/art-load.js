/* Loads ChatGPT's Lantern Gothic art (batches 02 and 03, approved by the director on 22 Dec 2026), then the game.
   The game asks window.ART for a drawing and keeps its own wherever there is none, so a missing file never breaks it.
   Files: px/art/. Untouched originals: art/source/ in the GitHub repository. */
(function boot(){
  // the art list first: every loader asks ART_SRC(slot, its own file), so a drawing in the list takes that place
  if(!window.ART_SRC){const by={};window.ART_SLOT=s=>by[s]||null;window.ART_SRC=(s,f)=>by[s]?'px/slots/'+by[s].file:f;
    const l=document.createElement('script');l.src='art-list.js';l.onload=l.onerror=()=>{for(const e of window.ART_LIST||[])by[e.slot]=e;boot();};document.body.appendChild(l);return;}
  const start=()=>{const s=document.createElement('script');s.src='art-ui.js';document.body.appendChild(s);};
  // game sprite name -> file in px/art
  const map={mothling:'mothling',bogspawn:'bog-spawn',stonekin:'stone-kin',thornling:'thornling',ghoul:'crypt-ghoul',silkling:'silkling',stray:'nightmare',
    c_moth:'old-greywing',c_bog:'bloated-one',c_stone:'old-cairn',c_thorn:'bramblejack',c_ghoul:'gravedigger',c_silk:'weaver',
    art_stump:'stump-father',art_lamp:'lamp-eater',art_drain:'drain-mouth',
    tower:'watchtower',granary:'granary',hall:'lamp-hall',forge:'forge',i_jerkin:'jerkin',crystal:'crystal',mushroom:'mushrooms',web:'web',
    i_coin:'coins',i_potion:'potion',i_seal:'seal',i_boots:'boots',i_ring:'ring'};
  // on-screen width in the flat view (px); 0 = the game's usual size
  const size={tower:128,granary:128,hall:128,forge:128,art_stump:96,art_lamp:96,art_drain:96};
  for(const n of ['mothling','bogspawn','stonekin','thornling','ghoul','silkling','stray'])size[n]=48;
  for(const n of ['c_moth','c_bog','c_stone','c_thorn','c_ghoul','c_silk'])size[n]=64;
  const A={map,size,img:{}},files=[...new Set([...Object.values(map),'basin','birch','rowan','slate','slate-b','fracture','wall','wall-top','descent','mothling-flutter'])];
  // batch 05 (22 Dec 2026), px/b5/: monster idle frames, Mothling attack and hurt, stairs, deep props, glow-moss, wall corners
  const b5=['ascent','glow-moss-1','glow-moss-2','glow-moss-3','wall-cap-corners','deep-column','deep-mushrooms','deep-rock','deep-rubble','deep-web-gate',
    'bog-spawn-idle-48','thornling-idle-48','mothling-attack-48','mothling-hurt-48','crypt-ghoul-idle','nightmare-idle','silkling-idle','stone-kin-idle'];
  A.anim={}; // game sprite name -> {idle,attack,hurt}; each {img, cell (px), ms per frame}, four frames in a row
  const sheet=(key,act,file,cell,ms)=>{const i=A.img['b5:'+file];if(i)(A.anim[key]=A.anim[key]||{})[act]={img:i,cell,ms};};
  const get=(k,src)=>new Promise(res=>{const i=new Image();i.onload=()=>{A.img[k]=i;res();};i.onerror=res;i.src=src;});
  // batch 08 (22 Dec 2026), px/b8/: three demigods (96 px frames) and attack and hurt frames for regular monsters (64 px)
  const DEMI=['vessa','hob','cinder'],FOES={bogspawn:'bog-spawn',stonekin:'stone-kin',thornling:'thornling',ghoul:'crypt-ghoul',silkling:'silkling',stray:'nightmare'};
  const b8=[...DEMI.flatMap(n=>[n+'-idle',n+'-attack',n+'-hurt']),...Object.values(FOES).flatMap(n=>[n+'-attack',n+'-hurt'])];
  Promise.all([...files.map(f=>get(f,ART_SRC('art/'+f,'px/art/'+f+'.png'))),...b5.map(f=>get('b5:'+f,ART_SRC('b5/'+f,'px/b5/'+f+'-v05.png'))),...b8.map(f=>get('b8:'+f,'px/b8/'+f+'-v08.png')),
    get('b19a','px/b19a.png'),
    ...(window.ART_LIST||[]).filter(e=>/^((foe|icon|fx)\/|icon-sheet$)/.test(e.slot)).map(e=>get('slot:'+e.slot,'px/slots/'+e.file))]).then(()=>{
    const sh8=(key,act,file,cell,ms)=>{const i=A.img['b8:'+file];if(i)(A.anim[key]=A.anim[key]||{})[act]={img:i,cell,ms};};
    for(const k in FOES){sh8(k,'attack',FOES[k]+'-attack',64,110);sh8(k,'hurt',FOES[k]+'-hurt',64,85);}
    for(const n of DEMI){const i=A.img['b8:'+n+'-idle'];if(!i)continue; // a demigod's still picture is the first idle frame
      const c=document.createElement('canvas');c.width=c.height=96;c.getContext('2d').drawImage(i,0,0,96,96,0,0,96,96);
      A.img['b8still:'+n]=c;map[n]='b8still:'+n;size[n]=96;sh8(n,'idle',n+'-idle',96,270);sh8(n,'attack',n+'-attack',96,115);sh8(n,'hurt',n+'-hurt',96,85);}
    sheet('bogspawn','idle','bog-spawn-idle-48',48,720);sheet('thornling','idle','thornling-idle-48',48,720);
    sheet('ghoul','idle','crypt-ghoul-idle',64,720);sheet('stray','idle','nightmare-idle',64,720);sheet('silkling','idle','silkling-idle',64,720);sheet('stonekin','idle','stone-kin-idle',64,720);
    sheet('mothling','attack','mothling-attack-48',48,120);sheet('mothling','hurt','mothling-hurt-48',48,120);
    // from the art list: foe/<sprite>/<idle|attack|hurt> (four or more square frames in a row) and icon/<sprite>
    // icon-sheet: 32x32 cells, 8 a row, cut up here in this order
    const ICON_SHEET=['veil','wave','thorn','bolt','flame','echo','moon','scroll','riposte','snare','quake','boots','turn','candle','still','ring','cloak','mail','tali','eye','xp','lantern','lcoat','prov','salv','mkeen','mweight','mbank','mriv','mquilt','mlight','burst'];
    if(A.img['slot:icon-sheet'])ICON_SHEET.forEach((n,k)=>{const c=document.createElement('canvas');c.width=c.height=32;c.getContext('2d').drawImage(A.img['slot:icon-sheet'],k%8*32,(k>>3)*32,32,32,0,0,32,32);A.img['sheet:i_'+n]=c;map['i_'+n]='sheet:i_'+n;});
    for(const e of window.ART_LIST||[]){const [kind,key,act]=e.slot.split('/'),i=A.img['slot:'+e.slot];if(!i)continue;
      if(kind==='icon'){map[key]='slot:'+e.slot;continue;}
      if(kind!=='foe')continue;
      const cell=e.cell||i.height;(A.anim[key]=A.anim[key]||{})[act]={img:i,cell,ms:e.ms||{idle:270,attack:110,hurt:85}[act],n:Math.floor(i.width/cell)};
      if(act==='idle'){const c=document.createElement('canvas');c.width=c.height=cell;c.getContext('2d').drawImage(i,0,0,cell,cell,0,0,cell,cell);A.img['slotstill:'+key]=c;map[key]='slotstill:'+key;size[key]=e.show||cell;if(key==='mothling')delete A.img['mothling-flutter'];}}
    // batch 19A (24 Dec 2026), one sheet px/b19a.png: the Heavy's own icon and the Ranger's arrow are cut out here; the small demigods and the chapel's columns are drawn from the sheet in px.js
    {const i=A.img.b19a;if(i&&(i.width!==768||i.height!==320))delete A.img.b19a;else if(i)for(const [n,x] of [['sheet:i_heavy',64],['slot:fx/pin',96]]){const c=document.createElement('canvas');c.width=c.height=32;c.getContext('2d').drawImage(i,x,256,32,32,0,0,32,32);A.img[n]=c;if(n==='sheet:i_heavy')map.i_heavy=n;}}
    window.ART=A;
    start();});
})();
