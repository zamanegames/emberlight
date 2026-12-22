/* Loads ChatGPT's Lantern Gothic art (batches 02 and 03, approved by Linas on 22 Dec 2026), then the game.
   The game asks window.ART for a drawing and keeps its own wherever there is none, so a missing file never breaks it.
   Files: px/art/. Untouched originals: art/source/ in the GitHub repository. */
(function(){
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
  Promise.all(files.map(f=>new Promise(res=>{const i=new Image();i.onload=()=>{A.img[f]=i;res();};i.onerror=res;i.src='px/art/'+f+'.png';}))).then(()=>{
    window.ART=A;
    const st=document.createElement('style');st.textContent='.title{background:linear-gradient(180deg,rgba(7,6,12,0) 24%,rgba(7,6,12,.42) 40%,rgba(7,6,12,.42) 68%,rgba(7,6,12,.25) 78%,rgba(7,6,12,.6)),#07060c url(px/art/star-lake.jpg) center 30%/cover no-repeat}#tbg{display:none}';document.head.appendChild(st);
    start();});
})();
