/* Art batch 02 PREVIEW (22 Dec 2026). Only this preview page loads this file; the live game does not.
   It loads ChatGPT's images, then the game. The game asks window.B2 for new art and keeps its own wherever there is none.
   The pill at the top right switches between new and current art (same save). Nothing here changes rules or saves. */
(function(){
  let mode='0';try{mode=localStorage.getItem('b2off')||'0';}catch(e){}
  const off=mode==='1',only02=mode==='2'; // '0' batch 03, '2' batch 02 (the rollback), '1' current art
  const start=()=>{const s=document.createElement('script');s.src='game.js';document.body.appendChild(s);};
  const pill=document.createElement('button');pill.id='b2pill';pill.textContent='Art: '+(off?'current':only02?'batch 02':'batch 03');
  pill.style.cssText='position:fixed;right:2px;top:2px;z-index:999;font:10px system-ui;padding:3px 6px;border-radius:12px;border:1px solid #c9a45c;background:#1f1b16;color:#f0e2c0;width:auto';
  pill.onclick=()=>{try{localStorage.setItem('b2off',mode==='0'?'2':mode==='2'?'1':'0');}catch(e){}location.reload();};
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
  // batch 03 (22 Dec): these stems have a newer v03 file; delete a name here to roll that one file back to v02
  const v3=new Set(only02?[]:['old-greywing','bloated-one','old-cairn','bramblejack','gravedigger','weaver','thornling','bog-spawn','boots','jerkin','slate','slate-b','fracture','wall','wall-top','descent']);
  const B={map,size,img:{}},files=[...new Set([...Object.values(map),'basin','birch','rowan',...(only02?[]:['slate','slate-b','fracture','wall','wall-top','descent','mothling-flutter'])])];
  Promise.all(files.map(f=>new Promise(res=>{const i=new Image();i.onload=()=>{B.img[f]=i;res();};i.onerror=res;i.src='px/b2/'+(f==='mothling-flutter'?f:f+(v3.has(f)?'-v03':'-v02'))+'.png';}))).then(()=>{
    window.B2=B;
    const st=document.createElement('style');const d=only02?.78:.42; // batch 03's backdrop has its own dark band, so the shade over it is lighter
    st.textContent='.title{background:linear-gradient(180deg,rgba(7,6,12,0) 24%,rgba(7,6,12,'+d+') 40%,rgba(7,6,12,'+d+') 68%,rgba(7,6,12,.25) 78%,rgba(7,6,12,.6)),#07060c url(px/b2/star-lake-v0'+(only02?2:3)+'.png) center 30%/cover no-repeat}#tbg{display:none}';document.head.appendChild(st);
    start();});
})();
