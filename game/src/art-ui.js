/* ChatGPT's art batch 04 (approved by the director, 22 Dec 2026): villagers, interface frames, meters, small icons and cave edges.
   Files: px/b4/. Loaded by art-load.js before the game. A missing file leaves the game's own drawing. */
(function(){
  const start=()=>{const s=document.createElement('script');s.src='game.js';document.body.appendChild(s);};
  const P=n=>'px/b4/'+n+'-v04.png';
  const people={p_bram:'bram',p_hild:'hild',p_pell:'pell',p_orrin:'orrin',guard:'watch',villager:'basket',villager2:'farmhand',p_benna:'benna'};
  const B={npc:{},icon:(m,n)=>P('icon-'+m+'-'+(n||32))};
  const load=([name,f])=>new Promise(res=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=64;c.getContext('2d').drawImage(i,0,128,64,64,0,0,64,64);c.npc=i;B.npc[name]=c;res();};i.onerror=res;i.src=ART_SRC('npc/'+f+'/stand',P('npc-'+f));});
  const css=()=>{
    // frames are painted on a pointer-events:none layer behind the content, so padding, sizes and labels stay as they were
    // the title screen draws its own buttons: every frame below leaves them alone
    const lay=(sel0,img,slice,bw,out,sel=sel0.split(',').map(s=>s+':where(:not(.efStart *,#app[data-ui11] *))').join(','))=>`${sel}{position:relative;isolation:isolate;border-color:transparent!important;background:transparent!important;box-shadow:none!important}
      ${sel.split(',').map(s=>s+'::before').join(',')}{content:'';position:absolute;inset:-${out}px;z-index:-1;pointer-events:none;border:${bw}px solid transparent;border-image:url(${P(img)}) ${slice} fill / ${bw}px stretch;image-rendering:pixelated}`;
    const st=document.createElement('style');st.id='b4css';st.textContent=[
      lay('.panel','ui-panel',12,12,2),
      lay('.panel.says,.panel.psay,.panel.talk','ui-dialogue',12,12,2),
      lay('button'+['.sw','.tab','#goal','#vpill','.cls','.pst'].map(x=>':where(:not('+x+'))').join(''),'ui-button',8,8,2),
      lay('button.tab','ui-slot',8,8,2),
      lay('button.tab.on','ui-focus',8,8,2),
      lay('button.go:not(.cls)','ui-primary',8,8,2),
      lay('button[data-a="strike"],button[data-a="fight"],button[data-a="heavy"]','ui-primary',8,8,2),
      lay('button[data-a="guard"]','ui-guard',8,8,2),
      `button:active::before{border-image-source:url(${P('ui-button-pressed')})!important}
       button.go:active::before,button[data-a="strike"]:active::before,button[data-a="fight"]:active::before,button[data-a="heavy"]:active::before{border-image-source:url(${P('ui-primary-pressed')})!important}
       button[data-a="guard"]:active::before{border-image-source:url(${P('ui-guard-pressed')})!important}
       button:disabled::before,button:disabled:active::before{border-image-source:url(${P('ui-disabled')})!important}
       button.w{border-left:5px solid var(--calm)!important}button.k{border-left:5px solid var(--stir)!important}`,
      // meters: the track frame behind the live fill; the Stir header keeps its step colours
      `.bar{border:0;background:#12100e;border-image:url(${P('meter-track')}) 2 fill / 2px stretch;padding:2px}
       .bar.h i{background:url(${P('meter-health')}) 0 0/100% 100%}.bar.e i{background:url(${P('meter-enemy')}) 0 0/100% 100%}.bar.s i{background:url(${P('meter-stir')}) 0 0/100% 100%}
       #god .stirbar i{border-image:url(${P('meter-track')}) 2 / 2px stretch}
       #b4mini{position:absolute;right:8px;top:8px;width:99px;height:99px;pointer-events:none;border:8px solid transparent;border-image:url(${P('ui-minimap')}) 12 / 8px stretch;image-rendering:pixelated}
       #view.arena #b4mini{display:none}
       .tab .b4i{position:absolute;right:4px;bottom:4px;width:16px!important;height:16px!important;margin:0!important;pointer-events:none}
       .b4i,.bst .brow img.b4i{width:20px;height:20px;border:0;background:none;image-rendering:pixelated;vertical-align:middle;margin:-5px 4px -5px 0}`].join('\n');
    document.head.appendChild(st);
    const m=document.getElementById('mini');if(m){const d=document.createElement('div');d.id='b4mini';m.after(d);const sync=()=>{d.style.display=getComputedStyle(m).display==='none'?'none':'';};new MutationObserver(sync).observe(m.parentNode,{attributes:true,subtree:true,attributeFilter:['style','class']});sync();}
  };
  const slate=new Promise(res=>{const i=new Image();i.onload=()=>{if(window.ART)ART.img.slate47=i;res();};i.onerror=res;i.src=P('slate-47');});
  // batch 05: breathing and blinking while standing (columns 0,1,2,1,0,3,0)
  const idle=([name,f])=>new Promise(res=>{const i=new Image();i.onload=()=>{if(B.npc[name])B.npc[name].idle=i;res();};i.onerror=res;i.src=ART_SRC('npc/'+f+'/idle','px/b5/npc-'+f+'-idle-v05.png');});
  const walk=([name,f])=>new Promise(res=>{const i=new Image();i.onload=()=>{if(B.npc[name])B.npc[name].walk=i;res();};i.onerror=res;i.src=ART_SRC('npc/'+f+'/walk','px/b6/npc-'+f+'-walk-v06.png');});
  // batch 26: one sheet with the spells, the gear icons and Tobit (stand 192,1728; idle 256,1728, four wide)
  const b26=new Promise(res=>{const i=new Image();i.onload=()=>{window.B26IM=i;const cut=(x,w)=>{const c=document.createElement('canvas');c.width=w;c.height=256;c.getContext('2d').drawImage(i,x,1728,w,256,0,0,w,256);return c;},st=cut(192,64),c=document.createElement('canvas');c.width=c.height=64;c.getContext('2d').drawImage(st,0,128,64,64,0,0,64,64);c.npc=st;c.idle=cut(256,256);B.npc.tobit=c;res();};i.onerror=res;i.src='px/b26.png';});
  Promise.all([...Object.entries(people).map(load),slate,b26]).then(()=>Promise.all(Object.entries(people).map(idle))).then(()=>Promise.all(Object.entries(people).map(walk))).then(()=>{window.B4=B;css();start();});
})();
