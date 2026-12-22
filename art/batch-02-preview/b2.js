/* Art batch 02 PREVIEW (22 Dec 2026). Only this preview page loads this file; the live game does not.
   It loads ChatGPT's images, then the game. The game asks window.B2 for new art and keeps its own wherever there is none.
   The pill at the top right switches between new and current art (same save). Nothing here changes rules or saves. */
(function(){
  let off=false;try{off=localStorage.getItem('b2off')==='1';}catch(e){}
  const start=()=>{const s=document.createElement('script');s.src='game.js';document.body.appendChild(s);};
  const pill=document.createElement('button');pill.id='b2pill';pill.textContent='New art: '+(off?'OFF':'ON');
  pill.style.cssText='position:fixed;right:2px;top:2px;z-index:999;font:10px system-ui;padding:3px 6px;border-radius:12px;border:1px solid #c9a45c;background:#1f1b16;color:#f0e2c0;width:auto';
  pill.onclick=()=>{try{localStorage.setItem('b2off',off?'0':'1');}catch(e){}location.reload();};
  document.body.appendChild(pill);
  if(off){start();return;}
  // game sprite name -> batch 02 file (stem)
  const map={mothling:'mothling',bogspawn:'bog-spawn',stonekin:'stone-kin',thornling:'thornling',ghoul:'crypt-ghoul',silkling:'silkling',stray:'nightmare',
    c_moth:'old-greywing',c_bog:'bloated-one',c_stone:'old-cairn',c_thorn:'bramblejack',c_ghoul:'gravedigger',c_silk:'weaver',
    b2_stump:'stump-father',b2_lamp:'lamp-eater',b2_drain:'drain-mouth',
    tower:'watchtower',granary:'granary',hall:'lamp-hall',forge:'forge',i_jerkin:'jerkin',crystal:'crystal',mushroom:'mushrooms',web:'web',
    i_coin:'coins',i_potion:'potion',i_seal:'seal',i_boots:'boots',i_ring:'ring'};
  // on-screen width in the flat view (px); 0 = the game's usual size
  const size={tower:128,granary:128,hall:128,forge:128,b2_stump:96,b2_lamp:96,b2_drain:96};
  for(const n of ['mothling','bogspawn','stonekin','thornling','ghoul','silkling','stray'])size[n]=48;
  for(const n of ['c_moth','c_bog','c_stone','c_thorn','c_ghoul','c_silk'])size[n]=64;
  const B={map,size,img:{}},files=[...new Set([...Object.values(map),'basin','birch','rowan'])];
  Promise.all(files.map(f=>new Promise(res=>{const i=new Image();i.onload=()=>{B.img[f]=i;res();};i.onerror=res;i.src='px/b2/'+f+'-v02.png';}))).then(()=>{
    window.B2=B;
    const st=document.createElement('style');st.textContent='.title{background:linear-gradient(180deg,rgba(7,6,12,0) 24%,rgba(7,6,12,.78) 40%,rgba(7,6,12,.78) 68%,rgba(7,6,12,.25) 78%,rgba(7,6,12,.6)),#07060c url(px/b2/star-lake-v02.png) center 30%/cover no-repeat}#tbg{display:none}';document.head.appendChild(st);
    start();});
})();
