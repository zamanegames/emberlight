  /* ---------- visuals live (22 Dec): the pixel-art view of the surface. The director picked the "new look" prototype: real hand-drawn pixel art
     (LPC Revised by Eliza Wyatt and the LPC character generator, credits in px/CREDITS.txt) drawn flat, top-down, 32 px a tile.
     It covers the surface map and fights on the surface; the deep and the boss arenas keep the 3D view for now. It draws the same
     game: tiles from MAPS.s, every card the 3D view keeps (monsters, people, chests, buildings) at its place, the 3D particles, the
     move and danger tiles (read from the overlay mesh), fog of war, time of day. The 3D camera is set so that its projection lands on
     this picture, so numbers, barks and bubbles in #fxl stay in place. Taps go to tapTile() and act('cmove') as before. ---------- */
  const PX=(()=>{
    const TS=32,IMG={},NAMES=['terrain','trees','plants','rocks','mush','props','houses','emberfall'];
    let ready=false,on=false,nLoaded=0;
    // the art list (art-list.js): a drawing listed there takes its slot; see dropart.py for the slots
    const SRC=window.ART_SRC||((s,f)=>f),SLOT=window.ART_SLOT||(()=>null);
    if(!window.NOFX)NAMES.forEach(n=>{const i=new Image();i.onload=()=>{if(++nLoaded===NAMES.length)ready=true;};i.onerror=()=>{};i.src='px/'+n+'.png';IMG[n]=i;});
    const cv=document.createElement('canvas');cv.id='px';cv.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated;display:none;touch-action:none';
    $('gl').insertAdjacentElement('afterend',cv);const X=cv.getContext('2d');
    const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingEnabled=false;return [c,x];};
    const hsh=(x,y,s)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1442695041);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
    let BW=384,BH=640;let [lo,g]=mk(BW,BH),[lmc,lg]=mk(BW,BH);const [tc,tx]=mk(192,192),[fogc,fogx]=mk(W,HH);
    let ground=null,camX=0,camY=0,camOk=false,props=null;
    let PL='s';const NORING={cross:[],road:[],scenic:[],drops:[]},RG=()=>PL==='s'?RING:NORING; // v0.82: PL is the land whose ground is painted now. Only one is kept: entering another paints it anew
    const T=(c,r)=>mapAt(PL,c,r)||'#',zoneAt=(c,r)=>PL==='s'?zoneOf(c,r):LANDS[PL].z;
    const kind=t=>t===' '||t==='y'||t==='X'?'V':'~Fb'.includes(t)?'W':':hisvq"GS='.includes(t)?'D':'G';
    /* ---- batch 06 (ChatGPT, 22 Dec): male Warrior, ground, water, bridge and shore dressing, px/b6/. Anything that fails to load keeps the older drawing. ---- */
    const B6={},B6_HAND={"walk":[[[43,41,1],[43,38,1],[43,38,1],[43,40,1],[43,42,1],[43,44,1],[43,42,1],[43,40,1],[43,38,1]],[[32,41,0],[26,38,0],[28,38,0],[32,40,0],[36,42,0],[38,44,0],[36,42,0],[32,40,0],[28,38,0]],[[21,41,0],[21,38,0],[21,38,0],[21,40,0],[21,42,0],[21,44,0],[21,42,0],[21,40,0],[21,38,0]],[[32,41,0],[38,38,0],[36,38,0],[32,40,0],[28,42,0],[26,44,0],[28,42,0],[32,40,0],[36,38,0]]],"slash":[[[44,35,1],[47,23,1],[43,14,1],[32,10,1],[19,23,1],[19,34,1]],[[25,35,0],[34,19,0],[21,16,0],[8,33,0],[15,44,0],[23,40,0]],[[21,34,0],[17,21,0],[22,16,0],[36,30,0],[44,40,0],[36,40,0]],[[39,35,0],[30,19,0],[43,16,0],[56,33,0],[49,44,0],[41,40,0]]],"shoot":[[[43,40,1],[44,37,1],[45,33,1],[46,29,1],[46,26,1],[46,23,1],[45,21,1],[45,20,1],[45,20,1],[46,18,1],[47,24,1],[46,30,1],[44,36,1]],[[28,40,0],[25,37,0],[22,34,0],[18,31,0],[15,29,0],[14,28,0],[13,27,0],[13,27,0],[13,27,0],[16,26,0],[16,30,0],[20,34,0],[24,38,0]],[[22,46,0],[23,43,0],[24,40,0],[25,37,0],[26,35,0],[26,34,0],[26,33,0],[26,33,0],[26,33,0],[26,32,0],[26,36,0],[24,40,0],[23,44,0]],[[36,40,0],[39,37,0],[42,34,0],[46,31,0],[49,29,0],[50,28,0],[51,27,0],[51,27,0],[51,27,0],[48,26,0],[48,30,0],[44,34,0],[40,38,0]]],"spellcast":[[[40,39,1],[45,33,1],[46,22,1],[44,12,1],[47,16,1],[50,26,1],[42,37,1]],[[24,39,0],[19,33,0],[18,22,0],[24,12,0],[17,16,0],[14,26,0],[22,37,0]],[[24,39,0],[19,33,0],[18,22,0],[24,12,0],[17,16,0],[14,26,0],[22,37,0]],[[40,39,0],[45,33,0],[46,22,0],[40,12,0],[47,16,0],[50,26,0],[42,37,0]]]};
    const B6N=["marsh-wisp","dirt-1","dirt-2","dirt-3","dirt-4","dirt-5","dirt-6","sand-1","sand-2","sand-3","sand-4","sand-5","sand-6","grass-1","grass-2","grass-3","grass-4","grass-outer","grass-inner","river-47","lake-47","marsh-47","timber-bridge","river-current-1","river-current-2","river-current-3","lake-current-1","lake-current-2","lake-current-3","marsh-current-1","marsh-current-2","marsh-current-3","bollard","driftwood","lantern","stones","leaves","leaves-motion","lily","lily-motion","reeds","reeds-motion","sedge","sedge-motion","falling-leaf","fireflies","fish-rise","fish-shadow","foam-wake","mist-thread","star-glints","lantern-reflection","warrior-m-walk","warrior-m-slash","warrior-m-shoot","warrior-m-spellcast","warrior-m-hurt"],B6AT={"grass-outer":[0,0,96,96],"fireflies":[96,0,512,64],"star-glints":[0,96,512,64],"timber-bridge":[512,96,96,64],"grass-inner":[608,96,64,64],"lantern-reflection":[672,96,256,48],"lantern":[928,96,48,48],"fish-shadow":[0,160,512,32],"mist-thread":[512,160,512,32],"falling-leaf":[0,192,256,32],"fish-rise":[256,192,256,32],"foam-wake":[512,192,256,32],"lake-current-1":[768,192,256,32],"lake-current-2":[0,224,256,32],"lake-current-3":[256,224,256,32],"lily-motion":[512,224,256,32],"marsh-current-1":[768,224,256,32],"marsh-current-2":[0,256,256,32],"marsh-current-3":[256,256,256,32],"marsh-wisp":[512,256,256,32],"reeds-motion":[768,256,256,32],"river-current-1":[0,288,256,32],"river-current-2":[256,288,256,32],"river-current-3":[512,288,256,32],"sedge-motion":[768,288,256,32],"dirt-1":[0,320,32,32],"dirt-2":[32,320,32,32],"dirt-3":[64,320,32,32],"dirt-4":[96,320,32,32],"dirt-5":[128,320,32,32],"dirt-6":[160,320,32,32],"driftwood":[192,320,32,32],"grass-1":[224,320,32,32],"grass-2":[256,320,32,32],"grass-3":[288,320,32,32],"grass-4":[320,320,32,32],"lily":[352,320,32,32],"reeds":[384,320,32,32],"sand-1":[416,320,32,32],"sand-2":[448,320,32,32],"sand-3":[480,320,32,32],"sand-4":[512,320,32,32],"sand-5":[544,320,32,32],"sand-6":[576,320,32,32],"sedge":[608,320,32,32],"stones":[640,320,32,32],"leaves-motion":[672,320,192,24],"bollard":[864,320,24,24],"leaves":[888,320,24,24]};
    // v0.69: the small ones come from one sheet (packb6.py); a redrawn one in the art list still comes from its own file
    if(!window.NOFX){const own=n=>'px/b6/'+n+'-v06.png',one=n=>{const i=new Image();i.onload=()=>{B6[n]=i;ground=null;};i.src=SRC('b6/'+n,own(n));},small=B6N.filter(n=>B6AT[n]&&SRC('b6/'+n,own(n))===own(n));
      B6N.filter(n=>!small.includes(n)).forEach(one);const S6=new Image();S6.onload=()=>{small.forEach(n=>{const [x,y,w,h]=B6AT[n],[c,q]=mk(w,h);q.drawImage(S6,x,y,w,h,0,0,w,h);B6[n]=c;});ground=null;};S6.src='px/b6-small.png';}
    const have=(...n)=>n.every(k=>B6[k]);
    const MASKS=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,19,23,27,31,38,39,46,47,55,63,76,77,78,79,95,110,111,127,137,139,141,143,155,159,175,191,205,207,223,239,255];
    const STILL=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
    const isW=(c,r)=>kind(T(c,r))==='W';
    /* ---- batch 16 (ChatGPT, 23 Dec): the land round the valley. One sheet, px/b16.png: cliffs, stairs and ramps, bridges, buildings, rapids. Where the pieces stand: RING in mapdata.js. ---- */
    const S16={"straight-1h-1":[0,0,32,32],"outer-left-1h-1":[32,0,32,32],"outer-right-1h-1":[64,0,32,32],"inner-left-1h-1":[96,0,32,32],"inner-right-1h-1":[128,0,32,32],"end-left-1h-1":[160,0,32,32],"end-right-1h-1":[192,0,32,32],"foot-grass-1h-1":[224,0,32,32],"foot-water-1h-1":[256,0,32,32],"straight-2h-1":[0,32,32,64],"outer-left-2h-1":[32,32,32,64],"outer-right-2h-1":[64,32,32,64],"inner-left-2h-1":[96,32,32,64],"inner-right-2h-1":[128,32,32,64],"end-left-2h-1":[160,32,32,64],"end-right-2h-1":[192,32,32,64],"foot-grass-2h-1":[224,32,32,64],"foot-water-2h-1":[256,32,32,64],"straight-1h-2":[0,96,32,32],"outer-left-1h-2":[32,96,32,32],"outer-right-1h-2":[64,96,32,32],"inner-left-1h-2":[96,96,32,32],"inner-right-1h-2":[128,96,32,32],"end-left-1h-2":[160,96,32,32],"end-right-1h-2":[192,96,32,32],"foot-grass-1h-2":[224,96,32,32],"foot-water-1h-2":[256,96,32,32],"straight-2h-2":[0,128,32,64],"outer-left-2h-2":[32,128,32,64],"outer-right-2h-2":[64,128,32,64],"inner-left-2h-2":[96,128,32,64],"inner-right-2h-2":[128,128,32,64],"end-left-2h-2":[160,128,32,64],"end-right-2h-2":[192,128,32,64],"foot-grass-2h-2":[224,128,32,64],"foot-water-2h-2":[256,128,32,64],"straight-1h-3":[0,192,32,32],"outer-left-1h-3":[32,192,32,32],"outer-right-1h-3":[64,192,32,32],"inner-left-1h-3":[96,192,32,32],"inner-right-1h-3":[128,192,32,32],"end-left-1h-3":[160,192,32,32],"end-right-1h-3":[192,192,32,32],"foot-grass-1h-3":[224,192,32,32],"foot-water-1h-3":[256,192,32,32],"straight-2h-3":[0,224,32,64],"outer-left-2h-3":[32,224,32,64],"outer-right-2h-3":[64,224,32,64],"inner-left-2h-3":[96,224,32,64],"inner-right-2h-3":[128,224,32,64],"end-left-2h-3":[160,224,32,64],"end-right-2h-3":[192,224,32,64],"foot-grass-2h-3":[224,224,32,64],"foot-water-2h-3":[256,224,32,64],"stair-2":[288,0,64,32],"ramp-2":[288,32,64,32],"stair-3":[352,0,96,32],"ramp-3":[352,32,96,32],"wood-ew":[448,0,64,64],"wood-ns":[448,64,64,64],"stone-ew":[512,0,64,64],"stone-ns":[512,64,64,64],"quay":[576,0,96,64],"river-span":[576,64,64,32],"bell-terrace":[288,128,128,160],"mill":[416,128,128,128],"cottage-1":[288,288,96,96],"cottage-2":[384,288,96,96],"wall":[544,128,32,32],"lamp":[576,128,32,64],"garden":[608,128,64,64],"waterfall-top":[0,320,32,32],"waterfall-middle":[0,352,32,32],"waterfall-foot":[0,384,32,32],"rapids":[0,416,32,32]};
    let R16=null;if(!window.NOFX){const i=new Image();i.onload=()=>{R16=i;ground=null;};i.src=SRC('b16','px/b16.png');}
    const surf16=()=>!!R16;function r16(x,n,X0,Y0,f=0){const s=S16[n];x.drawImage(R16,s[0]+f*s[2],s[1],s[2],s[3],Math.round(X0),Math.round(Y0),s[2],s[3]);}
    const onRing=(c,r,n)=>{const s=S16[n],x=c*TS-camX,y=r*TS-camY;return x>-s[2]&&y>-s[3]&&x<BW&&y<BH;};
    /* a wall is a cliff where it runs east to west in the new land or along the valley's north and south edge; elsewhere it stays the old hedge */
    const isCliff=(c,r)=>PL==='s'&&!!R16&&T(c,r)==='#'&&(!inCore(c,r)||r===0||r===CORE-1)&&(mapAt('s',c-1,r)==='#'||mapAt('s',c+1,r)==='#');
    function drawCliffs(x){for(let r=LO;r<HI;r++)for(let c=LO;c<HI;c++){if(!isCliff(c,r))continue;const L=T(c-1,r)==='#',Rr=T(c+1,r)==='#',v=1+Math.floor(hsh(c,r,90)*3),dn=T(c,r+1);
        r16(x,(L&&Rr?'straight':L?'end-right':'end-left')+'-1h-'+v,c*TS,r*TS);if(dn!=='#'&&r<HI-1)r16(x,(isW(c,r+1)?'foot-water':'foot-grass')+'-1h-'+v,c*TS,(r+1)*TS);}
      for(const [c,r,n] of RG().cross)if(/^(stair|ramp)/.test(n))r16(x,n,c*TS,r*TS);for(const [c,r,n] of RG().road)if(n==='wall')r16(x,n,c*TS,r*TS);}
    const CLEAR=new Set(['-15,14','-14,14','-13,14','-12,14','-14,15','-13,15','-12,15','44,8','45,8','46,8','44,9','45,9','46,9','14,37','14,36']); // no bushes or grass where the pictures of the quiet places lie
    let waters=[],shore=[],flats=[];
    function buildWater(){waters=[];shore=[];flats=[];const body={};
      for(let r=LO;r<HI;r++)for(let c=LO;c<HI;c++){if(!isW(c,r)||body[kAt(c,r)])continue;const q=[[c,r]],all=[];body[kAt(c,r)]=1;
        while(q.length){const[x,y]=q.pop();all.push([x,y]);for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy;if(isW(a,b)&&!body[kAt(a,b)]){body[kAt(a,b)]=1;q.push([a,b]);}}}
        const name=PL!=='s'?'lake':all.some(([x,y])=>inCore(x,y)&&y<=6)?'lake':all.some(([x,y])=>inCore(x,y)&&y>=27)?'marsh':'river';
        for(const[x,y]of all){const N=isW(x,y-1),E=isW(x+1,y),Sd=isW(x,y+1),Wt=isW(x-1,y);let m=(N?1:0)|(E?2:0)|(Sd?4:0)|(Wt?8:0);
          if(N&&E&&isW(x+1,y-1))m|=16;if(Sd&&E&&isW(x+1,y+1))m|=32;if(Sd&&Wt&&isW(x-1,y+1))m|=64;if(N&&Wt&&isW(x-1,y-1))m|=128;
          waters.push({c:x,r:y,body:name,i:Math.max(0,MASKS.indexOf(m)),m,br:T(x,y)==='b',ford:T(x,y)==='F'});}}
      const at={};for(const w of waters)at[kAt(w.c,w.r)]=w;
      // what floats on the water
      for(const w of waters){if(w.br||w.ford)continue;const h=hsh(w.c,w.r,61),open=(w.m&15)===15;
        if(open&&w.body!=='river'&&h<.07)flats.push({c:w.c,r:w.r,n:'lily'});else if(open&&h>.95)flats.push({c:w.c,r:w.r,n:'leaves'});
        if(w.body==='marsh'&&!open&&h<.22)shore.push({c:w.c,r:w.r,n:'reeds',ax:16,ay:32,y:w.r*TS+28});}
      // what stands on the bank: only plain grass tiles that have no bush or mushroom of their own
      const bridges=waters.filter(w=>w.br&&inCore(w.c,w.r)),used={};RG().road.forEach(([c,r])=>used[kAt(c,r)]=1);CLEAR.forEach(k=>{const [c,r]=k.split(',').map(Number);used[kAt(c,r)]=1;});
      const free=(c,r)=>T(c,r)==='.'&&hsh(c,r,7)>=.09;
      bridges.forEach((b,i)=>{const spots=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([dx,dy])=>[b.c+dx,b.r+dy]).filter(([c,r])=>T(c,r)!==':'&&!isW(c,r)&&T(c,r)!=='#');
        spots.slice(0,2).forEach(([c,r],j)=>{used[kAt(c,r)]=1;const n=i===0&&j===0?'lantern':'bollard';shore.push({c,r,n,ax:n==='lantern'?24:12,ay:n==='lantern'?48:24,y:r*TS+28,below:at[kAt(c,r+1)]});});});
      for(let r=LO+1;r<HI-1;r++)for(let c=LO+1;c<HI-1;c++){if(used[kAt(c,r)]||!free(c,r))continue;const near=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>at[kAt(c+dx,r+dy)]).filter(Boolean);if(!near.length)continue;
        const h=hsh(c,r,62),body=near[0].body,n=h<.14?'sedge':h<.2&&body==='river'?'stones':h<.24&&body==='river'&&near.length>1?'driftwood':null;
        if(n)shore.push({c,r,n,ax:16,ay:32,y:r*TS+28});}}
    const cellOf=(img,i,w,h,dx,dy)=>g.drawImage(img,i*w,0,w,h,Math.round(dx),Math.round(dy),w,h);
    const onScreen=(c,r)=>{const x=c*TS-camX,y=r*TS-camY;return x>-64&&y>-64&&x<BW+32&&y<BH+32;};
    /* an event at a site: plays its eight frames once, then waits. -1 while waiting. */
    const once=(t,c,r,min,spread)=>{const u=(t+hsh(c,r,70)*60)%(min+hsh(c,r,71)*spread);return !STILL&&u<1.44?Math.floor(u/.18):-1;};
    function drawWater(t){if(PL!=='s')return;const ph=STILL?0:Math.floor(t/.18)%8,h=hour(),low=S.L==='s'&&P21&&marshStage()===2; // v0.78: the marsh has sunk
      for(const w of waters){if(!onScreen(w.c,w.r)||low&&LOWTILE.has(w.c+','+w.r))continue;const x=w.c*TS-camX,y=w.r*TS-camY,sheet=bankOf(w)||B6[w.body+'-47'];if(!sheet)continue;
        g.drawImage(sheet,(w.i%8)*TS,ph*192+Math.floor(w.i/8)*TS,TS,TS,x,y,TS,TS);
        if(w.br||w.ford)continue;
        const open=w.m===255,q=hsh(w.c,w.r,63);
        if(open&&B6['fish-shadow']){const f=once(t,w.c,w.r,26,40);if(f>=0&&q<.12)cellOf(B6['fish-shadow'],f,64,32,x-16,y);}
        if(open&&q<.16){const cur=B6[w.body+'-current-'+(1+Math.floor(hsh(w.c,w.r,64)*3))];if(cur)cellOf(cur,(ph+Math.floor(q*50))%8,32,32,x,y);}
        if(open&&q>.9&&B6['fish-rise']){const f=once(t,w.c,w.r,18,30);if(f>=0)cellOf(B6['fish-rise'],f,32,32,x,y);}
        if(w.body==='lake'&&q>.75&&q<.9&&B6['star-glints']&&(h>=19||h<=5))cellOf(B6['star-glints'],(ph+Math.floor(q*90))%8,64,64,x-16,y-16);
        if(B6['mist-thread']&&h>=5&&h<=7&&q>.55&&q<.64)cellOf(B6['mist-thread'],ph,64,32,x-16,y);}
      for(const f of flats){if(!onScreen(f.c,f.r))continue;const n=STILL?f.n:f.n+'-motion',img=B6[n];if(!img)continue;const s=f.n==='lily'?32:24;
        cellOf(img,STILL?0:(ph+f.c)%8,s,s,f.c*TS+16-s/2-camX,f.r*TS+16-s/2-camY);}
      if(R16)for(const [c,r,n] of RG().cross)if(/^(wood|stone|river|quay)/.test(n)&&onRing(c,r,n))r16(g,n,c*TS-camX,r*TS-camY); // v0.67: whole bridges, each drawn once
      if(surf16())for(const D of RG().drops){const [c,r]=D.fall;if(onScreen(c,r)&&!(r<0&&partT>=0&&pa('place/pinefall/part'))){if(amb)ambDraw('cascade',c*TS-camX,r*TS-camY,t,D.seed);else r16(g,'waterfall-middle',c*TS-camX,r*TS-camY);}const [a,b]=D.rapids;if(onScreen(a,b)&&!(b>30&&springStill()))r16(g,'rapids',a*TS-camX,b*TS-camY,STILL?0:Math.floor(t/.11)%4);}
      if(B6['timber-bridge'])for(const w of waters){if(!w.br||R16||!onScreen(w.c,w.r))continue;const x=w.c*TS-camX,y=w.r*TS-camY,I=B6['timber-bridge'];
        // row 0 horizontal, row 1 vertical; a one-tile bridge is half a start and half an end
        const vert=isW(w.c-1,w.r)||isW(w.c+1,w.r);
        if(vert){g.drawImage(I,0,32,32,16,x,y,32,16);g.drawImage(I,64,48,32,16,x,y+16,32,16);}else{g.drawImage(I,0,0,16,32,x,y,16,32);g.drawImage(I,80,0,16,32,x+16,y,16,32);}
        const fw=B6['foam-wake'],fr=once(t,w.c,w.r,5,3);if(fw&&fr>=0){cellOf(fw,fr,32,32,x-30,y);cellOf(fw,(fr+3)%8,32,32,x+30,y);}}
      // the lantern's light on the water below it
      const lr=B6['lantern-reflection'];if(lr&&NK>0)for(const s of shore)if(s.n==='lantern'&&s.below)cellOf(lr,ph,32,48,s.c*TS-camX,(s.r+1)*TS-camY);}
    function drawDress(s,t){const moving=!STILL&&B6[s.n+'-motion'],img=moving||B6[s.n];if(!img)return;const w=s.ax*2,h=s.ay,x=s.c*TS+16-s.ax-camX,y=s.y-s.ay-camY;
      if(moving)cellOf(img,(Math.floor(t/.18)+s.c)%8,w,h,x,y);else g.drawImage(img,Math.round(x),Math.round(y));}
    /* ---- v0.66 (ChatGPT, batch 15 extras; the director: more life, without overloading): one sheet, px/amb15.png. Chimney smoke on some cottages, leaves under
       some autumn trees, fireflies over grass from dusk. Few at a time (AMBMAX), each with its own phase; none but smoke during a fight.
       name: [x, y, frame w, h, frames, ms]. 'cascade' waits for the first real drop of water (the 65x65 map). ---- */
    const AMB={smoke:[0,0,32,48,16,150],'fire-arrow':[512,0,32,32,8,55],cascade:[768,0,32,32,8,85],leaves:[0,48,64,64,16,120],fireflies:[0,112,64,32,16,155]},AMBMAX={leaves:4,fireflies:5};
    let amb=null;if(!window.NOFX){const i=new Image();i.onload=()=>{amb=i;window.__AMB=1;};i.src=SRC('amb15','px/amb15.png');}
    function ambDraw(n,x,y,t,seed){const A=AMB[n],i=STILL?3:(Math.floor(t*1000/A[5])+Math.floor(seed*A[4]))%A[4];g.drawImage(amb,A[0]+i*A[2],A[1],A[2],A[3],Math.round(x),Math.round(y),A[2],A[3]);}
    function chimney(cx,by,flip,seed){if(!amb||noSmoke||seed>.6||cx<-60||cx>BW+60)return;g.globalAlpha=.9-.45*NK;for(const h of STILL?[0]:[0,0,.5,.5])ambDraw('smoke',cx+(flip?-22:22)-12,by-90-45,clock,seed+h);g.globalAlpha=1;} // the puffs are faint and fade out: two half a turn apart, laid double
    function drawLife(t){if(!amb||STILL||S.screen==='combat')return;let n=0;
      for(const p of props){if(n>=AMBMAX.leaves)break;if(p.f!=='tree'||!(/^(orange|red|yellow)/.test(p.k)||/^t[ab]/.test(p.k))||hsh(p.c,p.r,81)>.4||!onScreen(p.c,p.r))continue;n++;ambDraw('leaves',p.c*TS-16-camX,p.y-46-camY,t,hsh(p.c,p.r,82));}
      if(NK<=.15)return;n=0;g.globalAlpha=Math.min(1,NK*1.2);
      for(let r=Math.max(LO,Math.floor(camY/TS));r<Math.min(HI,(camY+BH)/TS)&&n<AMBMAX.fireflies;r++)for(let c=Math.max(LO,Math.floor(camX/TS));c<Math.min(HI,(camX+BW)/TS);c++){if(n>=AMBMAX.fireflies)break;if(T(c,r)!=='.'||hsh(c,r,83)>.09)continue;n++;ambDraw('fireflies',c*TS-16-camX,r*TS-8-camY,t,hsh(c,r,84));}
      g.globalAlpha=1;}
    /* ---- batch 17 (ChatGPT): the four quiet places, one sheet px/b17.png, table PLACEART (place-art.js). Rules: places.js. A picture that is missing is simply not drawn, except the scarf and the lights in the cups, which play needs: those have a plain stand-in. ---- */
    let P17=null;if(!window.NOFX&&PLACEART.s){const i=new Image();i.onload=()=>{P17=i;};i.src=SRC('b17','px/b17.png');}
    const pa=n=>P17&&PLACEART.s[n]||null;
    function pd(n,X0,Y0,t,o={}){const a=pa(n);if(!a)return false;const N=a.f||1,i=o.f!==undefined?o.f:STILL?a.still||0:Math.floor(t*1000/(a.ms||150))%N;g.drawImage(P17,a.x+i*a.w,a.y+(o.row||0)*a.h,a.w,a.h,Math.round(X0),Math.round(Y0),a.w,a.h);return true;}
    const foot=(n,c,r)=>{const a=pa(n);return [c*TS+16-(a?a.w/2:16)-camX,(r+1)*TS-(a?a.h:32)-camY];};
    let wetC=null,partT=-1,partWas=-1; // the waterfall parts once when a card about it closes
    let faceT=-9,faceWas;const faceShows=t=>{const f=plGet().face;if(faceWas===undefined)faceWas=f||0;if(f&&f!==faceWas){faceWas=f;faceT=t;}return t-faceT<3.5;}; // the worn face can be made out for a moment, once all twelve are lit and you have touched the stone
    const nearHero=(c,r,d)=>Math.max(Math.abs(S.px-c),Math.abs(S.pz-r))<=d;
    function placeGround(t){if(S.L!=='s'||!S.flags)return; // over the water and the jetty, under everything that stands
      echoGround(t);
      if(onScreen(16,-3)){const q=(plGet().quiet||0)+((S.flags.finds||{}).ledge||0);if(partWas!==q){if(partWas>=0&&q)partT=t;partWas=q;}const a=pa('place/pinefall/part');if(a&&partT>=0&&!STILL){const f=Math.floor((t-partT)*1000/(a.ms||85));if(f<(a.f||8))pd('place/pinefall/part',16*TS-camX,-3*TS-camY,t,{f});else partT=-1;}}
      const w=wetSteps();if(w>0&&onScreen(-13,14)){g.globalAlpha=w;pd('place/landing/steps',-14*TS-camX,14*TS-camY,t,{f:0});if(w===1)pd('place/landing/things',...foot('place/landing/things',-15,14),t,{f:0});g.globalAlpha=1;}
      if(onScreen(45,8)&&foundIt('court')){const X=44*TS-camX,Y=8*TS-camY;pd('place/court/cups',X,Y,t,{f:0});const C=PLACEART.cups||CUPSPOT;cupsLit().forEach((on,i)=>{if(!on)return;const [x,y]=C[i];if(!pd('place/court/light',X+x-8,Y+y-8,t+i*.37)){g.fillStyle='#ffe0a0';g.fillRect(Math.round(X+x-1),Math.round(Y+y-1),3,2);}});}
      springNight(t,1);}
    const CUPSPOT=Array.from({length:13},(_,i)=>i===12?[48,32]:[Math.round(48+38*Math.sin(i*Math.PI/6)),Math.round(32-22*Math.cos(i*Math.PI/6))]); // until the drawing says where its cups are
    const springStill=()=>night()&&foundIt('spring')&&!!pa('place/spring/night'); // the rapids rest while it shows
    function springNight(t,k){if(!springStill()||!onScreen(16,37))return;g.globalAlpha=k;pd('place/spring/night',15*TS-camX,36*TS-camY,t,{row:springMood()});if(k===1){const q=['8,24,58','40,16,78','8,6,16'][springMood()];for(let i=0;i<6;i++){g.fillStyle=`rgba(${q},${(.72-i*.12).toFixed(2)})`;g.fillRect(16*TS+4-camX,38*TS+i*5-camY,2*TS-8,5);}}g.globalAlpha=1;} // it thins out where the river goes on
    function placeLight(t){if(S.L!=='s'||!S.flags||S.screen==='combat')return;g.globalCompositeOperation='lighter';if(wetSteps()===1&&onScreen(-13,14)&&NK>0){const a=pa('place/landing/steps');if(a&&!wetC){let q;[wetC,q]=mk(a.w,a.h);q.drawImage(P17,a.x,a.y,a.w,a.h,0,0,a.w,a.h);q.globalCompositeOperation='source-in';q.fillStyle='#9cc4dc';q.fillRect(0,0,a.w,a.h);}if(wetC){g.globalAlpha=.6*NK;g.drawImage(wetC,Math.round(-14*TS-camX),Math.round(14*TS-camY));g.globalAlpha=1;}} // wet boards shine a little at night
      springNight(t,.55); // after the night has been laid over: they shine a little by themselves
      if(foundIt('court')&&onScreen(45,8)&&NK>0){const C=PLACEART.cups||CUPSPOT;cupsLit().forEach((on,i)=>{if(on)glow(g,44*TS+C[i][0]-camX,8*TS+C[i][1]-camY,9,'255,214,130',.45*NK);});}g.globalCompositeOperation='source-over';}
    /* ---- batch 21 (ChatGPT): the world remembers, one sheet px/b21.png, table B21 (echoes.js, which has the rules). On the ground: prints, sunk pools, mud, the ring. Standing: boots, scenes, the boat. ---- */
    let P21=null;if(!window.NOFX){const i=new Image();i.onload=()=>{P21=i;};i.src=SRC('b21','px/b21.png');}
    const e21=(n,x,y,f=0)=>{const a=B21[n];g.drawImage(P21,a[0]+f*a[2],a[1],a[2],a[3],Math.round(x-camX),Math.round(y-camY),a[2],a[3]);};
    let mStage=-1,ringT=-1;
    function echoGround(t){if(!P21||S.L!=='s')return;const st=marshStage();
      if(st!==mStage&&S.screen==='map'){if(mStage===0&&st===1)ringT=t;mStage=st;}
      if(st===2&&onScreen(5,16)){for(const [n,c,r] of LOWMUD)if(n!=='reeds-down')e21(n,c*TS,r*TS);for(const [n,c,r] of LOWPOOL)e21(n,c*TS,r*TS);for(const [n,c,r] of LOWMUD)if(n==='reeds-down')e21(n,c*TS,r*TS);}
      if(ringT>=0){const f=Math.floor((t-ringT)*1000/180);if(STILL||f>=8||st!==1)ringT=-1;else e21('ring',7*TS,13*TS,f%4);} // twice, once Hob's card is closed
      const w=trailOut();if(w<0)return;const P=TRAILS[w];
      P.forEach(([c,r],i)=>{if(!onScreen(c,r))return;const X=c*TS,Y=r*TS;if(i===P.length-1)return e21('print-turn',X,Y);const [a,b]=P[i+1],dx=Math.sign(a-c),dy=Math.sign(b-r),n=dx?'print-side':'print-up';
        g.save();g.translate(Math.round(X-camX)+16,Math.round(Y-camY)+16);if(dx<0)g.scale(-1,1);if(!dx&&dy>0)g.rotate(Math.PI);const s=B21[n];g.drawImage(P21,s[0],s[1],32,32,-16,-16,32,32);g.restore();});}
    function echoStand(add){if(!P21)return;
      if(bootsOut()&&onScreen(15,26)){const n=bootsFull()?'boots-full':'boots-row';add(26*TS+9,()=>e21(n,14*TS+20,26*TS-13),n,null);}
      const w=trailOut();if(w===0&&onScreen(4,26))add(27*TS-6,()=>e21('scene-orchard',3*TS,27*TS-56),'scene',null);else if(w===1&&onScreen(2,42))add(43*TS-6,()=>e21('scene-inn',2*TS-14,43*TS-62),'scene',null);
      const st=marshStage();if(st&&onScreen(8,17)){const X=WRECK[0]*TS-64,Y=WRECK[1]*TS-96,at=[WRECK[0]*TS,WRECK[1]*TS-4];
        if(st===1)add(at[1],()=>e21('wreck-hint',X,Y),'wreck1',at);else{const got=S.flags.boat!==undefined;add(at[1],()=>{e21('wreck',X,Y);e21(got?'wreck-empty':'wreck-find',X+64,Y+48);},got?'wreck3':'wreck2',at);}}}
    /* ---- batch 18 (ChatGPT): weather and light round the quiet places, one sheet px/b18.png. Looks only: no rule reads any of this. It lies on the ground, under
       everything that stands. Near a place (4 tiles: full, 9: gone) by the hour of the day; none in a fight. The Broken Court has none on purpose.
       name: [x, y, frame w, h, frames, ms]; ms 0: the frames are fixed variants, not an animation. ---- */
    const WX={'mist-0':[0,0,420,48,1,0],'mist-1':[0,48,420,48,1,0],'mist-2':[0,96,420,48,1,0],'mist-3':[0,144,420,48,1,0],rain:[0,192,8,12,4,0],ring:[32,192,16,8,6,90],leaf:[128,192,8,8,6,140],reflection:[176,192,24,48,8,155],spray:[0,208,32,24,8,105],'sun-fleck':[0,240,8,8,6,130]};
    /* topic 002 (ChatGPT): the lands, one sheet px/lands002.png (table and helper in lands-art.js) */
    if(!window.NOFX){const i=new Image();i.onload=()=>{const go=()=>{ART2=makeArt2(i);ground=null;for(const k in ZC)delete ZC[k];SHAPE.clear();};i.decode?i.decode().then(go,go):go();};i.src=SRC('lands002','px/lands002.png');}
    let P18=null;if(!window.NOFX){const i=new Image();i.onload=()=>{P18=i;};i.src=SRC('b18','px/b18.png');}
    const wx=(n,f,x,y)=>{const a=WX[n];g.drawImage(P18,a[0]+f*a[2],a[1],a[2],a[3],Math.round(x-a[2]/2),Math.round(y-a[3]/2),a[2],a[3]);}; // x, y: its middle
    const wxF=(n,t,o)=>STILL?0:Math.floor((t*1000+(o||0))/WX[n][5])%WX[n][4];
    const soft=d=>{const u=Math.max(0,Math.min(1,(d-4)/5));return 1-u*u*(3-2*u);},mod=(a,b)=>((a%b)+b)%b;
    /* how strong a place's weather is at each hour */
    const WXAT={pine:[16,-3,h=>h>=5&&h<=9?1:h>=10&&h<=16?.25:.1],spring:[15,36,h=>h>=15&&h<=18?1:h>=12&&h<=14?.6:h>=6&&h<=11?.25:0],landing:[-15,13,h=>h>=21||h<=4?1:h>=18?(h-17)/4:h===5?.4:0]};
    const WXK={pine:[0,0],spring:[0,0],landing:[0,0]};let wxSnap=true,wxSlow=.016,wet=null; // [near, hour], eased
    function wetTiles(){if(wet)return wet;const cover={};for(const [c,r,n] of RG().cross){const s=S16[n];if(s)for(let y=0;y<s[3]/32;y++)for(let x=0;x<s[2]/32;x++)cover[kAt(c+x,r+y)]=1;}
      for(const k of CLEAR){const [c,r]=k.split(',').map(Number);if(c<0)cover[kAt(c,r)]=1;}
      wet={};for(const w of waters)if(!w.br&&!w.ford&&!cover[kAt(w.c,w.r)])wet[kAt(w.c,w.r)]=(w.m&15)===15?2:1;return wet;} // open water a picture can lie on: 2 is water on all four sides
    /* a thin colour over the land round a spot, stronger in the middle, tile by tile; water is left alone unless asked */
    function wash(c,r,R,rgb,a,over){for(let y=Math.max(r-R,Math.floor(camY/TS));y<=Math.min(r+R,(camY+BH)/TS);y++)for(let x=Math.max(c-R,Math.floor(camX/TS));x<=Math.min(c+R,(camX+BW)/TS);x++){if(!inMap(x,y)||!over&&isW(x,y))continue;
        const k=a*Math.max(0,1-(Math.hypot(x-c,y-r)/R)**2);if(k<.008)continue;g.fillStyle=`rgba(${rgb},${k.toFixed(3)})`;g.fillRect(x*TS-camX,y*TS-camY,TS,TS);}}
    function weather(t,dt){if(!P18||S.L!=='s')return;const h=hour(),fight=S.screen==='combat',e=wxSnap||STILL?1:Math.min(1,dt/.2);wxSnap=false;wxSlow+=(dt-wxSlow)*.03;const few=wxSlow>.04?.5:1; // a slow phone: half the drops and leaves
      for(const n in WXK){const [c,r,f]=WXAT[n],K=WXK[n],d=Math.hypot(H.x/TS-c-.5,H.y/TS-r-.5);K[0]+=((fight?0:soft(d))-K[0])*e;K[1]+=(f(h)-K[1])*e;}
      const k=n=>{const v=WXK[n][0]*WXK[n][1];return v<.02?0:v;};
      let a=k('pine');if(a){const X=16.5*TS-camX,open=partT>=0&&!STILL; // while the falls stand open nothing drifts in front of them
        wash(16,0,8,'154,193,204',.12*a);wash(16,-7,6,'255,226,176',.08*a);
        [[-6.4,-70,0],[-.6,40,2.1],[1.5,-30,4.2]].forEach(([r,o,p],i)=>{if(open&&i<2)return;g.globalAlpha=.3*a;wx('mist-'+i,0,X+o+(STILL?0:22*Math.sin(.34*t+p)),r*TS-camY+(STILL?0:3*Math.sin(.42*t+p)));});
        if(!open&&!STILL){g.globalAlpha=.78*WXK.pine[0];wx('spray',wxF('spray',t),X,-2*TS-camY+2);}g.globalAlpha=1;}
      a=k('spring');if(a){wash(15,36,9,'255,184,92',.14*a);
        g.fillStyle=`rgba(255,214,140,${(.11*a).toFixed(3)})`; // low sun between the trees, in slanting bands on the land
        for(const [c0,r0,n] of [[9,33,4],[17,32,4],[19,38,3],[8,39,4]])for(let i=0;i<n*TS;i+=4){const x=c0*TS+n*TS-i,y=r0*TS+i,c=Math.floor(x/TS),r=Math.floor((y+2)/TS);if(inMap(c,r)&&!isW(c,r)&&!isW(Math.floor((x+18)/TS),r))g.fillRect(Math.round(x-camX),Math.round(y-camY),18,4);}
        if(!STILL){const W0=wetTiles();let n=0;
          for(let r=31;r<=41&&n<8*few;r++)for(let c=9;c<=21&&n<8*few;c++)if(W0[kAt(c,r)]&&hsh(c,r,91)<.45){n++;g.globalAlpha=.9*a;wx('sun-fleck',wxF('sun-fleck',t,hsh(c,r,92)*780),(c+.25+.5*hsh(c,r,93))*TS-camX,(r+.25+.5*hsh(c,r,94))*TS-camY);}
          for(let i=0;i<(amb?5:8)*few;i++){const u=mod(t/10.5+hsh(i,3,95),1),x=(10+hsh(i,1,95)*11)*TS,y=(31+hsh(i,2,95)*8)*TS;g.globalAlpha=a*Math.min(1,4*Math.sin(Math.PI*u));wx('leaf',wxF('leaf',t,i*170),x-62*u+6*Math.sin(t*1.7+i)-camX,y+58*u-camY);}
          g.fillStyle='#ffe690';for(let i=0;i<16*few;i++){const u=mod(t/(6+4*hsh(i,4,96))+hsh(i,5,96),1),x=(10+hsh(i,6,96)*11)*TS+9*Math.sin(t*.6+i),y=(32+hsh(i,7,96)*8)*TS-26*u;g.globalAlpha=.8*a*Math.sin(Math.PI*u);g.fillRect(Math.round(x-camX),Math.round(y-camY),1,1);}}
        g.globalAlpha=1;}
      a=k('landing');if(a){const W0=wetTiles(),lift=1+1.5*NK; // the night is laid over it afterwards: drawn stronger so that it comes out as asked
        wash(-13,14,9,'41,52,86',.1*a);
        g.globalAlpha=Math.min(1,.12*lift*a);wx('mist-3',0,-11*TS-camX+(STILL?0:14*Math.sin(.3*t)),LANDMIST*TS-camY);
        if(!STILL){const O=[];for(let r=Math.max(LO,Math.floor(camY/TS));r<Math.min(HI,(camY+BH)/TS);r++)for(let c=Math.max(LO,Math.floor(camX/TS));c<Math.min(HI,(camX+BW)/TS);c++)if(W0[kAt(c,r)]===2)O.push([c,r]);
          if(O.length)for(let i=0;i<12*few;i++){const T_=1.1+1.3*hsh(i,1,97),q=t/T_+hsh(i,2,97),n=Math.floor(q),ms=(q-n)*T_*1000;if(ms>=540)continue;const [c,r]=O[Math.floor(hsh(i,n,98)*O.length)];g.globalAlpha=Math.min(1,.48*lift*a);wx('ring',Math.floor(ms/90),(c+.2+.6*hsh(i,n,99))*TS-camX,(r+.2+.6*hsh(i,n,100))*TS-camY);}}
        g.globalAlpha=1;}
      if(landingLit()&&NK>0&&!fight&&onScreen(-15,14)){const W0=wetTiles();g.save();g.beginPath();let any=false;for(let r=14;r<=17;r++)for(let c=-16;c<=-14;c++)if(W0[kAt(c,r)]){g.rect(c*TS-camX,r*TS-camY,TS,TS);any=true;}
        if(any){g.clip();g.globalAlpha=Math.min(1,.37*2.2)*NK;wx('reflection',wxF('reflection',t),-14.5*TS-camX,LANDREF*TS-camY);}g.restore();}} // the lamp lies in the water below it, once you have lit it
    const LANDMIST=17.5,LANDREF=17;
    /* the rain falls over the night's darkness (under it, nobody saw it), and leaves the hero clear */
    function rain(t){const a=WXK.landing[0]*WXK.landing[1];if(!P18||STILL||S.screen==='combat'||a<.02)return;
      const N=Math.round(Math.min(90,Math.max(48,BW*BH/234000*75))*(wxSlow>.04?.5:1)*a),RW=BW+24,RH=BH+24,hx=H.x-camX,hy=H.y-camY;
      for(let i=0;i<N;i++){const v=87+33*hsh(i,1,101),fell=t*v,x=mod(hsh(i,4,101)*RW-.28*fell-camX,RW)-12,y=mod(hsh(i,5,101)*RH+fell-camY,RH)-12;if(Math.abs(x-hx)<20&&y>hy-54&&y<hy+8)continue;g.globalAlpha=.18+.22*hsh(i,2,101);wx('rain',Math.floor(hsh(i,3,101)*4),x,y);}g.globalAlpha=1;}
    /* ---- batch 18, "B" (the director's pick): whatever stands in front of the hero and covers them fades as a whole to a quarter, at once, and comes back in a
       tenth of a second. Tested on the drawn pixels, so an empty corner of a tree does nothing. Tall scenery only; for people, foes and low bushes the older
       faint hero over the picture stays. Shapes are read once per thing and kept. ---- */
    const RD=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=false;return x;};
    const MX=RD(288,240),HX=RD(96,96),SHAPE=new Map(),POSE=new Map(),FD=new Map();let fb=null,fbg=null,noSmoke=false,shapeN=0,ghostHero=false;
    const itemAt=e=>e[1]===0?[e[2].c*TS+16,e[2].y]:e[1]===4?[e[2].c*TS+16,e[2].y]:e[1]===8?e[4]:[e[2].userData.base.x*TS,e[0]];
    const isTall=e=>e[1]===0||e[1]===2||e[1]===3||e[1]===4&&e[2].n==='lantern'||e[1]===8&&!!e[3]||e[1]===1&&(e[2].userData.kind==='house'||!!(LANDMARK[e[2].userData.mk]&&B8[LANDMARK[e[2].userData.mk]]));
    const itemKey=e=>e[1]===8?e[3]:e[2];
    function inkOf(x,W_,H_,lim){const d=x.getImageData(0,0,W_,H_).data;let x0=W_,y0=H_,x1=-1,y1=-1;for(let y=0;y<H_;y++)for(let i=0;i<W_;i++)if(d[(y*W_+i)*4+3]>lim){if(i<x0)x0=i;if(i>x1)x1=i;if(y<y0)y0=y;y1=y;}
      if(x1<0)return null;const w=x1-x0+1,h=y1-y0+1,b=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let i=0;i<w;i++)b[y*w+i]=d[((y+y0)*W_+i+x0)*4+3]>lim?1:0;return {x:x0,y:y0,w,h,b};}
    function inBuffer(x,X0,Y0,f){const G=g;g=x;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,x.canvas.width,x.canvas.height);x.setTransform(1,0,0,1,-X0,-Y0);noSmoke=x!==fbg;try{f();}finally{x.setTransform(1,0,0,1,0,0);g=G;noSmoke=false;}}
    function shapeOf(e,t){const k=itemKey(e),v_=e[1]===3&&P19?homeOf(e[2])[1]:0;let s=SHAPE.get(k);if(s&&s.v===v_&&s.till>clock&&s.till-clock<60)return s;if(shapeN>=5)return s||null;shapeN++;
      const [x,y]=itemAt(e),X0=Math.round(x-camX)-144,Y0=Math.round(y-camY)-216;inBuffer(MX,X0,Y0,()=>drawItem(e,t));const m=inkOf(MX,288,240,128);
      s={till:clock+(clock<12?1:25+10*hsh(Math.round(x),Math.round(y),102)),m,v:v_};if(m){m.x-=144;m.y-=216;}SHAPE.set(k,s);return s;} // read again now and then: gates open, homes are built up
    function heroShape(t,hu){const w=weapon(S.style||'melee'),k=[look25()||S.cls,S.look&&S.look.sex,S.style,w&&w.id,H.dir,hu.die>0?Math.floor(hu.die*8):'',H.act>=0?Math.round(H.act*24):H.walkT>0?1+Math.floor(t*11)%8:0].join();let s=POSE.get(k);if(s)return s;
      inBuffer(HX,Math.round(H.x-camX)-48,Math.round(H.y-camY)-76,()=>heroDraw(t,0,hu,true));s=inkOf(HX,96,96,64);if(!s)return null;s.x-=48;s.y-=76;if(POSE.size>90)POSE.clear();if(clock>12)POSE.set(k,s);return s;}
    function covers(m,x,y,q,hx,hy){const X0=Math.max(m.x+x,q.x+hx),Y0=Math.max(m.y+y,q.y+hy),X1=Math.min(m.x+x+m.w,q.x+hx+q.w),Y1=Math.min(m.y+y+m.h,q.y+hy+q.h);if(X0>=X1||Y0>=Y1)return false;let n=0;
      for(let b=Y0;b<Y1;b++)for(let a=X0;a<X1;a++)if(m.b[(b-m.y-y)*m.w+a-m.x-x]&&q.b[(b-q.y-hy)*q.w+a-q.x-hx]&&++n>=8)return true;return false;}
    function findCovers(L,t,dt,hu){shapeN=0;ghostHero=false;const hi=L.findIndex(e=>e[1]===9),hit=new Set(),hx=Math.round(H.x-camX),hy=Math.round(H.y-camY);let q;
      for(let i=hi+1;i<L.length;i++){const e=L[i],[x,y]=e[1]===8&&!e[4]?[1e9,0]:itemAt(e);if(y-H.y>216||Math.abs(x-H.x)>170)continue;
        if(!isTall(e)){if(e[1]===1&&!ghostHero){const u=e[2].userData,im=e[2].material.map&&e[2].material.map.image,w=small19(e[2])>=0?64:im&&im.art||32*(u.size>=2.2?2:u.size>=1.45?1.5:1);if(Math.abs(x-H.x)<w*.4+8&&y-w<H.y-8)ghostHero=true;}continue;}
        if(q===undefined)q=heroShape(t,hu);if(!q){ghostHero=true;break;}
        const s=shapeOf(e,t);if(!s){if(Math.abs(x-H.x)<40&&y-H.y<70)ghostHero=true;continue;}if(!s.m||!covers(s.m,Math.round(x-camX),Math.round(y-camY),q,hx,hy))continue;if(s.m.y>-38){ghostHero=true;continue;}hit.add(itemKey(e));}
      const back=new Set();for(let i=hi+1;i<L.length;i++)if(L[i][1]!==8||L[i][3])back.add(itemKey(L[i]));
      for(const [k,a] of FD)if(!hit.has(k)){const n=a+.75*dt/.1;if(STILL||n>=1||!back.has(k))FD.delete(k);else FD.set(k,n);}
      for(const k of hit)FD.set(k,.25);if(hit.size)ghostHero=false;if(SHAPE.size>900)SHAPE.clear();}
    const drawItem=(e,t)=>{const k=e[1];if(k===8)e[2](t);else if(k===0)drawProp(e[2],t);else if(k===1)cardDraw(e[2]);else if(k===2)beaconDraw(e[3],e[2],t);else if(k===3)houseCard(e[2]);else if(k===4)drawDress(e[2],t);else if(k===5)drawDeepProp(e[2],t);};
    /* neighbours in the order that are equally faint go through one picture, so two crowns over each other do not add up */
    function drawFaint(L,i,t){const a=FD.get(itemKey(L[i]));let j=i+1;while(j<L.length&&(L[j][1]!==8||L[j][3])&&L[j][1]!==9&&FD.get(itemKey(L[j]))===a)j++;
      if(!fb||fb.width!==BW||fb.height!==BH)[fb,fbg]=mk(BW,BH);inBuffer(fbg,0,0,()=>{for(let n=i;n<j;n++)drawItem(L[n],t);});
      g.save();g.globalAlpha=a;g.drawImage(fb,0,0);g.restore();return j-1;}
    /* things that stand, sorted with the people */
    function placeStand(L){if(!S.flags||S.L!=='s')return;const add=(y,f,id,at)=>L.push([y,8,f,id,at]);echoStand(add);
      if(onScreen(13,-4))add(-4*TS+27,t=>{const [x,y]=foot('place/pinefall/mark',13,-4);pd('place/pinefall/mark',x,y-2,t,{f:0});},'mark',[13*TS+16,-3*TS]);
      if(onScreen(-11,15))add(16*TS,t=>{const out=scarfOut(),[x,y]=foot('place/landing/post',-11,15);if(pa('place/landing/post')){const a=pa('place/landing/post'),n=(a.f||9)-1;pd('place/landing/post',x,y,t,{f:out?(STILL?a.still||0:Math.floor(t*1000/(a.ms||160))%n):n});return;}
        g.fillStyle='#3a2618';g.fillRect(Math.round(x+12),Math.round(y),8,28);if(out){g.fillStyle='#b02a24';g.fillRect(Math.round(x+11),Math.round(y+6),10,4);g.fillRect(Math.round(x+20),Math.round(y+8+(STILL?0:Math.sin(t*3))),5,9);}},'post',[-11*TS+16,16*TS]);
      if(onScreen(13,36))add(37*TS+1,t=>{const a=pa('place/spring/cup');if(a)pd('place/spring/cup',13*TS+16-6+Math.sin(t*1.2+13*.7)*.6-camX,37*TS-23-camY,t,{f:0});});}
    /* over the lighting: fireflies on grassy banks at night, leaves dropping from trees by the water */
    function drawAir(t){const ph=STILL?0:Math.floor(t/.18);drawLife(t);
      const ff=B6.fireflies;if(ff&&NK>0){g.globalAlpha=Math.min(1,NK);for(const s of shore)if(s.n==='sedge'&&onScreen(s.c,s.r)&&hsh(s.c,s.r,66)<.45)cellOf(ff,(ph+s.r)%8,64,64,s.c*TS-16-camX,s.r*TS-24-camY);g.globalAlpha=1;}
      const lf=B6['falling-leaf'];if(lf)for(const p of props)if(p.f==='tree'&&onScreen(p.c,p.r)&&(isW(p.c+1,p.r)||isW(p.c-1,p.r)||isW(p.c,p.r+1))){const f=once(t,p.c,p.r,9,14);if(f>=0)cellOf(lf,f,32,32,p.c*TS-camX,p.r*TS-28+f*4-camY);}}
    /* ---- batch 07 (ChatGPT, 22 Dec): the Deep and the champions' dens in the flat view, px/b7/. Art only: layout, sight and rules stay in the game's own code. ---- */
    const B7={},B7N=["greywing-arch","greywing-den","bloated-arch","bloated-den","bramblejack-arch","bramblejack-den","cairn-arch","cairn-den","gravedigger-arch","gravedigger-den","weaver-arch","weaver-den","deep-stone","deep-wall","flame","feature-coals","feature-shard","feature-rock","deep-crystal","deep-water","deep-trim","tactics"];
    if(!window.NOFX)B7N.forEach(n=>{const i=new Image();i.onload=()=>{B7[n]=i;};i.src=SRC('b7/'+n,'px/b7/'+n+'.png');});
    const DEEPNEED=['deep-stone','deep-wall','deep-trim','deep-water','deep-crystal','tactics','feature-coals','feature-shard','feature-rock'];
    const DEEPB5=['ascent','glow-moss-1','glow-moss-2','glow-moss-3','deep-column','deep-rock','deep-mushrooms','deep-web-gate','deep-rubble'];
    /* ---- batch 08 (ChatGPT, 22 Dec): surface scenery and earned landmarks, px/b8/. Each falls back to the older drawing. ---- */
    const B8={},B8N=['gate','grave-1','grave-2','grave-3','grave-4','grave-5','statue','pine-1','pine-2','rock-64x64','rock-64x32','rock-32x32','bush-1','bush-2','bush-3','bush-4','bush-5','bush-6','reeds-1','reeds-2','crop-1','crop-2','crop-3','mushrooms-1','mushrooms-2','mushrooms-3','fence','kiln','mill','sails','lamp','well','belltower'];
    if(!window.NOFX)B8N.forEach(n=>{const i=new Image();i.onload=()=>{B8[n]=i;};i.src=SRC('b8/'+n,'px/b8/'+n+'-v08.png');});
    /* ---- batch 09 (ChatGPT, 22 Dec): flat arenas for Vessa, Hob and Cinder, and a redrawn hedge mark, px/b9/. Art only. ---- */
    const B9={},B9ARENA={vessa:['vessa-lamp'],hob:['shared-pool'],cinder:['cinder-coals','shared-pool']};
    const B9N=[...Object.keys(B9ARENA).flatMap(k=>[k+'-den',k+'-arch']),'vessa-lamp','shared-pool','cinder-coals'];
    if(!window.NOFX){B9N.forEach(n=>{const i=new Image();i.onload=()=>{B9[n]=i;};i.src=SRC('b9/'+n,'px/b9/'+n+'.png');});
      const h=new Image();h.onload=()=>{B8.hedge=h;};h.src='px/b9/hedge-v09.png';}
    const B9FEAT={lamp:['vessa-lamp',120],pool:['shared-pool',160],coals:['cinder-coals',130]};
    /* any other boss's arena goes flat as soon as its painted floor is in the art list: arena/<boss>/den (one plate, 32 px a cell of its map),
       arena/<boss>/arch (optional) and arena/<boss>/<feature> (a strip of 32 px frames). Features without a drawing: lamps, pools and coals use the
       shared ones, upright things keep their older picture; flat ones (shaft, flag, rock) need a drawing or the arena stays 3D. */
    const SA={};if(!window.NOFX)for(const e of window.ART_LIST||[])if(e.slot.slice(0,6)==='arena/'||e.slot.slice(0,9)==='fx/dream-'){const i=new Image();i.onload=()=>{SA[e.slot.replace('arena/','')]=i;};i.src='px/slots/'+e.file;}
    /* Oruun's Bed (v0.71; the director, 24 Dec: one Oruun, not a small one with a giant behind him, and the best arena in the game). His stone bed floats over a
       slowly turning whirlpool of dream; broken pieces of it drift round; a sigil in the floor wakes with him. BEDC: the colour of each stage. Needs arena/oruun/den
       (only its floor is used) and foe/oruun/idle in the art list; without them the older V2 view in world.js draws the last fight. All looks: no rule reads this. */
    let godHurt=0,godDie=0,godPh=1,godMix=0;
    const godReady=()=>!!(window.ART&&ART.anim.oruun&&ART.anim.oruun.idle);
    const BEDC=[null,[168,104,255],[255,186,84],[84,206,236],[255,84,62]],bedC_=[168,104,255]; // sleeper, blade, storm, burning glass; bedC_ eases from one to the next
    const col_=(a,k=1)=>`rgba(${bedC_.map(v=>Math.round(Math.min(255,v*k))).join(',')},${Math.max(0,Math.min(1,a)).toFixed(3)})`,rgb_=()=>bedC_.map(Math.round).join(',');
    const BR=()=>ARENAS.oruun.rows,bedAt=(c,r)=>{const q=(BR()[r]||'')[c];return !!q&&q!=='~'&&q!==' ';};
    let bedPlate=null,bedSig=null,VX=null,bedK='';
    /* ---- batch 19A (ChatGPT, 24 Dec): the twelve demigods at map size and the chapel's columns, from px/b19a.png (loaded in art-load.js). On the map only: in their arenas
       they keep the large drawings. 64 px frames, the foot at (32,60). ---- */
    const MAP19=['vessa','hob','cinder','brakka','aldous','skarn','rust','corve','twin','silk','gorm','nhal'],A19=()=>window.ART&&ART.img.b19a;
    const small19=m=>(S.L==='s'||S.L==='d'||isLand(S.L))&&m.userData.L&&A19()?MAP19.indexOf(m.userData.kind):-1;
    function smallDraw(m,n){const u=m.userData,x=Math.round(u.base.x*TS-camX),y=Math.round((u.base.z+.1)*TS-camY),i=STILL?0:(Math.floor(clock*1000/180)+n)%4;
      const Z=S.L==='s'||isLand(S.L)?2:1;if(u.sh&&u.sh.visible){g.fillStyle='rgba(16,8,12,.4)';g.beginPath();g.ellipse(x,y,20*Z,4*Z,0,0,7);g.fill();}
      if(Z>1){const l=ZLOOK[u.kind],p=.5+.2*Math.sin(clock*2);if(l){g.globalCompositeOperation='lighter';glow(g,x,y-34,120,l[3],p*.6);g.globalCompositeOperation='source-over';}}
      g.drawImage(A19(),n%3*256+i*64,Math.floor(n/3)*64,64,64,x-32*Z,y-60*Z,64*Z,64*Z);}
    /* ---- batch 19 (ChatGPT, 24 Dec): Oruun the Sleeper, drawn at his real size, px/b19.png. T19: slot -> [x, y, width, height, frames, ms a frame, columns]; die and wake wrap
       into a second row. He stands with his foot at (80,156) of a 160 px frame. A slot that is missing or out of bounds keeps the older drawing. Looks only: no rule reads any of this. ---- */
    let P19O=null;const T19={"edge":[640,0,32,48,6,0,6],"pillar":[640,48,32,64,2,0,2],"drift":[640,112,48,48,6,0,6],"wake":[0,1760,192,192,8,70,4],"card":[640,176,160,240,1,0,1],"idle-1":[0,0,160,160,4,180,4],"idle-2":[0,160,160,160,4,180,4],"idle-3":[0,320,160,160,4,180,4],"idle-4":[0,480,160,160,4,180,4],"attack":[0,640,160,160,6,90,6],"cast":[0,800,160,160,6,110,6],"hurt":[0,960,160,160,3,95,3],"die":[0,1120,160,160,10,120,5],"den":[0,1440,480,320,1,0,1],"den-4":[480,1440,480,320,1,0,1]};
    if(!window.NOFX){const i=new Image();i.onload=()=>{for(const k in T19){const [x,y,w,h,n,,c]=T19[k];if(x+w*Math.min(n,c)>i.width||y+h*Math.ceil(n/c)>i.height)delete T19[k];}P19O=i;bedPlate=null;};i.src=SRC('b19','px/b19.png');}
    const has19=(...k)=>!!P19O&&k.every(n=>T19[n]);
    const at19=(k,i)=>{const a=T19[k];return [a[0]+i%a[6]*a[2],a[1]+Math.floor(i/a[6])*a[3],a[2],a[3]];};
    const put19=(x,k,i,X,Y)=>{const [a,b,w,h]=at19(k,i);x.drawImage(P19O,a,b,w,h,Math.round(X),Math.round(Y),w,h);};
    const body19=()=>S.L==='A_oruun'&&has19('idle-1','idle-2','idle-3','idle-4','attack','cast','hurt','die');
    const HEAD19=[[80,40],[80,27],[84,38],[80,28]],CHEST19=[[81,56],[91,47],[84,58],[81,53]]; // the ring's middle; the void in his chest, by stage
    let od=null,wake19=-1,roared=false; // od: the movement he is in (attack, cast, hurt, die); none: he idles
    window.B19CARD=()=>{if(!has19('card'))return '';if(!B19CARD.u)try{const [c,x]=mk(160,240);put19(x,'card',0,0,0);B19CARD.u=c.toDataURL();}catch(e){return '';}return B19CARD.u;};
    /* one movement at a time: death over everything, an attack or a great move over a flinch. lead: ms until his blow lands, so that frame 4 is the blow */
    function move19(k,lead){if(!body19()||od&&od.k==='die'||STILL&&k!=='die'||k==='hurt'&&od&&od.k!=='hurt'||k==='cast'&&od&&od.k==='cast')return;od={k,t:clock,lead};}
    function ev19(f){if(f.type==='roar')roared=true;
      if(f.type==='die'&&f.who!=='hero')move19('die');
      else if(f.type==='windup'&&f.who!=='hero'){const h=FXQ.find(q=>q.t>=f.t&&q.who==='hero'&&['hit','block','miss'].includes(q.type));move19('attack',Math.max(200,Math.min(900,h?h.t-f.t:300)));}
      else if(f.type==='weave'||f.type==='weavefall')move19('cast');
      else if(f.type==='hit'&&f.who!=='hero')move19('hurt');}
    /* the slot and frame he shows now. His fall runs at 100 ms a frame, not 120: the ending comes 950 ms after the last blow and its timing is not changed */
    function pose19(){if(od){const e=Math.max(0,(clock-od.t)*1000);
        if(od.k==='die')return ['die',STILL?9:Math.min(9,Math.floor(e/100))];
        const i=od.k==='attack'?(e<od.lead?Math.floor(e/od.lead*4):4+Math.floor((e-od.lead)/90)):Math.floor(e/T19[od.k][5]);if(i<T19[od.k][4])return [od.k,i];od=null;}
      return ['idle-'+godPh,STILL?0:Math.floor(clock*1000/180)%4];}
    function oruunDraw(m,ghost){const [k,i]=pose19(),x=Math.round(m.position.x*TS-camX)-80,y=Math.round((m.userData.base.z+.1)*TS-camY)-156,c=m.material.color,w=m.userData.white>0;
      put19(g,k,i,x,y);if(ghost||k==='die'||!(c.g<.95||w))return;
      const [a,b]=at19(k,i),ga=g.globalAlpha;tint(P19O,a,b,160,w?'#ffffff':'#ff3020');g.globalAlpha=w?.9:Math.min(.8,1-c.g);g.drawImage(tc,0,0,160,160,x,y,160,160);g.globalAlpha=ga;}
    /* he wakes a little further: one ring of dream from his chest, coloured on a surface of its own */
    let wk19=null;function drawWake(dt){if(wake19<0)return;wake19+=dt*1000;const n=Math.floor(wake19/70);if(n>7||godDie>0){wake19=-1;return;}if(!wk19)wk19=mk(192,192);
      const [c,x]=wk19,F=fpos(),q=CHEST19[godPh-1];x.globalCompositeOperation='source-over';x.clearRect(0,0,192,192);put19(x,'wake',STILL?3:n,0,0);x.globalCompositeOperation='source-atop';x.fillStyle=`rgba(${BEDC[godPh].join(',')},.55)`;x.fillRect(0,0,192,192);
      g.globalAlpha=STILL?.35:1;g.drawImage(c,Math.round(F[0]-camX)-80+q[0]-96,Math.round(F[1]-camY)-156+q[1]-96);g.globalAlpha=1;}
    /* what blocks a tile on his bed must be seen: the new floor is bare, so a pillar stands on each of the eight solid tiles ('c' with a flame, 'i' without). Whole only where
       nothing can be fought over behind it, and none is whole in the last stage */
    function pillars19(L,t){if(!has19('pillar'))return;const R=BR(),c0=16-(R[0].length>>1),r0=16-(R.length>>1);
      R.forEach((row,r)=>[...row].forEach((q,c)=>{if(q!=='c'&&q!=='i')return;const n=q==='c'&&!bedAt(c,r-1)&&godPh<4?0:1,x=(c0+c)*TS-camX,y=(r0+r+1)*TS-camY;
        L.push([(r0+r)*TS+28,8,()=>{put19(g,'pillar',n,x,y-64);if(q==='c'){g.globalCompositeOperation='lighter';dreamFlame(x+16,y-64+(n?31:4),t,c);g.globalCompositeOperation='source-over';}}]);}));}
    function dreamFlame(X,Y,t,c){glow(g,X,Y-6,46,rgb_(),.5+.1*Math.sin(t*7+c));if(godDie>1)return;for(let i=0;i<7;i++){const h=STILL?8+(i%3)*3:Math.round((5+7*Math.abs(Math.sin(t*6+i*1.7+c)))*(1-Math.abs(i-3)/4.2)+3);g.fillStyle=col_(.75,1.1);g.fillRect(X-7+i*2,Y-h,2,h);if(i>1&&i<5){g.fillStyle='rgba(255,246,255,.8)';g.fillRect(X-7+i*2,Y-(h>>1),2,h>>1);}}}
    function buildBed(){const w=BR()[0].length*32,h=BR().length*32+48,[c,x]=mk(w,h),src=SA['oruun/den'],own=bedK!=='old';
      for(let r=0;r<BR().length;r++)for(let q=0;q<BR()[0].length;q++){if(!bedAt(q,r)||bedAt(q,r+1))continue;if(own&&has19('edge')){put19(x,'edge',Math.floor(hsh(q,r,115)*6),q*32,(r+1)*32);continue;} // the broken underside: stone columns of uneven length, darker the deeper
        for(let i=0;i<32;i+=4){const n=14+Math.floor(hsh(q*8+i/4,r,110)*22);for(let j=0;j<n;j+=2){const v=1-j/n,e=hsh(q*8+i/4,r*20+j,111);x.fillStyle=e>.93?`rgba(190,120,255,${(.75*v).toFixed(2)})`:`rgba(${Math.round(20+42*v+8*e)},${Math.round(14+28*v+6*e)},${Math.round(34+58*v+8*e)},${j>n-6?.75:1})`;x.fillRect(q*32+i,(r+1)*32+j,4,2);}}}
      if(own){put19(x,bedK,0,0,0); // batch 19: the painted bed. It has no mark for the raised tiles (high ground), so they get a quiet double chevron
        BR().forEach((row,r)=>[...row].forEach((q,k)=>{if(q!=='=')return;const X=k*32,Y=r*32;x.fillStyle='rgba(176,160,226,.16)';x.fillRect(X+3,Y+3,26,26);x.fillStyle='rgba(196,182,240,.6)';x.fillRect(X+3,Y+3,26,1);for(const d of [0,6])for(let i=0;i<7;i++){x.fillRect(X+9+i,Y+18+d-i,1,2);x.fillRect(X+22-i,Y+18+d-i,1,2);}}));}
      else for(let r=0;r<BR().length;r++)for(let q=0;q<BR()[0].length;q++)if(bedAt(q,r))x.drawImage(src,q*32,r*32,32,32,q*32,r*32,32,32);
      bedPlate=c;
      // the sigil: two rings, twelve marks (his children), a star; drawn white, coloured when used
      const [s,y]=mk(224,224);y.fillStyle='#fff';const dot=(a,R,z)=>y.fillRect(Math.round(112+Math.cos(a)*R-z/2),Math.round(112+Math.sin(a)*R-z/2),z,z);
      for(let a=0;a<6.284;a+=.005){dot(a,104,2);dot(a,88,1);dot(a,40,1);dot(a,36,1);}
      for(let n=0;n<12;n++){const a=n*Math.PI/6-Math.PI/2;for(let R=88;R<104;R+=1)dot(a,R,1);const cx=112+Math.cos(a+Math.PI/12)*96,cy=112+Math.sin(a+Math.PI/12)*96;for(let k=-4;k<=4;k++)y.fillRect(Math.round(cx-(4-Math.abs(k))/1.4),Math.round(cy+k),Math.max(1,Math.round((4-Math.abs(k))*1.4)),1);
        const b=(n+5)*Math.PI/6-Math.PI/2;for(let k=0;k<=1;k+=.004)y.fillRect(Math.round(112+(Math.cos(a)*(1-k)+Math.cos(b)*k)*87),Math.round(112+(Math.sin(a)*(1-k)+Math.sin(b)*k)*87),1,1);}
      bedSig=[s,y];}
    const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    /* the whirlpool: worked out at half size, ten times a second, in eight steps of colour */
    function whirl(x,y,t){const FW=400,FH=360;if(!VX){const A=new Float32Array(FW*FH),R=new Float32Array(FW*FH);for(let j=0;j<FH;j++)for(let i=0;i<FW;i++){const dx=(i-FW/2)*2,dy=(j-FH/2)*2*1.35,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx),k=j*FW+i;
          A[k]=3*a+7.5*Math.log(r+30);R[k]=r;}
        const [c,q]=mk(FW,FH);VX={A,R,c,q,id:q.createImageData(FW,FH),at:-9,x0:0,y0:0};}
      const w=BR()[0].length*32,X0=x+w/2-FW,Y0=y+176-FH,i0=Math.max(0,Math.floor(-X0/2)),i1=Math.min(FW,Math.ceil((BW-X0)/2)),j0=Math.max(0,Math.floor(-Y0/2)),j1=Math.min(FH,Math.ceil((BH-Y0)/2));
      if(t-VX.at>=.1||t<VX.at||VX.x0!==i0||VX.y0!==j0){VX.at=t;VX.x0=i0;VX.y0=j0;const D=VX.id.data,{A,R}=VX,T_=STILL?0:t*(.55+.22*godPh),lift=1+godMix*.9-(godDie>0?Math.min(.8,godDie*.5):0),P=[];
        for(let n=0;n<8;n++){const v=n/7,h=v*v*.62*lift;P.push([Math.min(255,8+26*v+bedC_[0]*h),Math.min(255,5+14*v+bedC_[1]*h),Math.min(255,20+60*v+bedC_[2]*h)]);}
        for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){const k=j*FW+i,r=R[k],a=A[k],s=.5+.5*Math.sin(a+T_),s2=.5+.5*Math.sin(a*2.37+r*.05-T_*.6),f=r<150?r/150:Math.max(.12,1-(r-150)/420);
          let n=(s*s*.75+s2*.25)*f*7.4+(BAYER[(j&3)*4+(i&3)]/16-.5);n=n<0?0:n>7?7:n|0;const p=P[n],o=k*4;D[o]=p[0];D[o+1]=p[1];D[o+2]=p[2];D[o+3]=255;}
        VX.q.putImageData(VX.id,0,0,i0,j0,Math.max(0,i1-i0),Math.max(0,j1-j0));}
      g.drawImage(VX.c,Math.round(X0),Math.round(Y0),FW*2,FH*2);}
    const DRIFT=[[-228,-70,30],[226,-92,26],[-196,96,22],[204,88,30],[-120,-150,20],[132,-152,24],[-252,20,18],[252,8,20],[-60,166,20],[92,168,16]];
    function drawBed(x,y,t,dt){const w=BR()[0].length*32,cx=x+w/2,cy=y+176,hold=busy&&!roared&&S.c&&S.c.phase>godPh&&body19(),ph=hold?godPh:Math.max(1,Math.min(4,S.c&&S.c.phase||godPh)); // batch 19: he changes when he roars, not when you tap
      if(ph!==godPh){if(ph>godPh&&has19('wake'))wake19=0;godPh=ph;godMix=1;}if(!busy||ph===(S.c&&S.c.phase))roared=false;
      const bk=has19('den','den-4')?ph===4?'den-4':'den':'old';if(!bedPlate||bk!==bedK){bedK=bk;buildBed();}godMix=Math.max(0,godMix-dt*.9);godHurt=Math.max(0,godHurt-dt*3);if(godDie>0)godDie+=dt;
      for(let i=0;i<3;i++)bedC_[i]+=(BEDC[ph][i]-bedC_[i])*(STILL?1:Math.min(1,dt*2.5));
      whirl(x,y,t);
      // sparks drawn in along the arms
      for(let n=0;n<80;n++){const u=STILL?hsh(n,1,113):mod(t*(.03+.03*hsh(n,1,112))+hsh(n,1,113),1),r=400*(1-u)+40,a=hsh(n,2,112)*6.28+(STILL?0:t*.12)+2.5*Math.log(400/(r));g.fillStyle=n%4?`rgba(236,224,255,${(.25+.6*u).toFixed(2)})`:col_(.5+.5*u,1.2);const z=n%7?1:2;g.fillRect(Math.round(cx+Math.cos(a)*r),Math.round(cy+Math.sin(a)*r*.74),z,z);}
      const bob=STILL?0:Math.sin(t*.8);
      DRIFT.slice(0,4+ph*2-(ph===4?2:0)).forEach(([dx,dy,s],n)=>{const b=STILL?0:Math.sin(t*(.5+.1*(n%4))+n*1.9)*4-godMix*10,X=Math.round(cx+dx-s/2),Y=Math.round(cy+dy-s/2+b),q=4+n%7;if(has19('drift')){put19(g,'drift',Math.floor(hsh(n,3,116)*6),cx+dx+(n===8?-58:n===9?20:0)-24,cy+dy-24+b);return;} // batch 19: over the water only, under the bed
        for(let i=0;i<s;i+=4){const l=5+Math.floor(hsh(n,i,114)*10);g.fillStyle='#2a1c40';g.fillRect(X+i,Y+s*.62|0,4,l);g.fillStyle='rgba(20,12,32,.8)';g.fillRect(X+i,(Y+s*.62|0)+l-3,4,3);}
        g.drawImage(bedPlate,q*32+2,4*32+2,s,Math.round(s*.62),X,Y,s,Math.round(s*.62));g.fillStyle='rgba(190,150,255,.5)';g.fillRect(X,Y,s,1);});
      // the bed, with a rim of light where it breaks off
      g.globalCompositeOperation='lighter';glow(g,cx,cy+30,250,rgb_(),.3+.05*bob+godMix*.4);g.globalCompositeOperation='source-over';
      g.drawImage(bedPlate,x,y);
      g.fillStyle=col_(.55+.2*bob+godMix*.4,1.1);for(let r=0;r<BR().length;r++)for(let c=0;c<BR()[0].length;c++){if(!bedAt(c,r))continue;const X=x+c*32,Y=y+r*32;if(!bedAt(c,r-1))g.fillRect(X,Y,32,1);if(!bedAt(c,r+1))g.fillRect(X,Y+31,32,1);if(!bedAt(c-1,r))g.fillRect(X,Y,1,32);if(!bedAt(c+1,r))g.fillRect(X+31,Y,1,32);}
      // the sigil, brighter with every stage
      const [sc,sy]=bedSig;sy.globalCompositeOperation='source-in';sy.fillStyle=`rgb(${rgb_()})`;sy.fillRect(0,0,224,224);sy.globalCompositeOperation='source-over';
      g.globalCompositeOperation='lighter';g.globalAlpha=Math.max(0,Math.min(.95,(.16+.07*ph)*(1+.25*bob)+godMix*.6-(godDie>0?godDie*.5:0)));g.drawImage(sc,Math.round(cx-112),Math.round(cy-112));g.globalAlpha=1;
      // a dream flame on each of the six pillars
      if(!has19('pillar'))for(let r=0;r<BR().length;r++)for(let c=0;c<BR()[0].length;c++)if(BR()[r][c]==='c')dreamFlame(x+c*32+16,y+r*32+5,t,c);
      g.globalCompositeOperation='source-over';}
    /* light behind him and a slow ring of twelve marks round his head, one more lit with each blow he takes; under his figure, over the floor */
    let ringA=1;function drawAura(t){const F=fpos(),X=Math.round(F[0]-camX),Y=Math.round(F[1]-camY),h=foeTall(),own=body19(),fade=godDie>0?own&&STILL?0:Math.max(0,1-godDie*1.5):1;if(!fade)return;
      g.fillStyle=`rgba(6,2,14,${(.55*fade).toFixed(2)})`;g.beginPath();g.ellipse(X,Y,h*.33,h*.09,0,0,7);g.fill();
      g.globalCompositeOperation='lighter';glow(g,X,Y-h*.5,h*.85,rgb_(),(.4+.07*Math.sin(t*2)+godMix*.5+godHurt*.3)*fade);
      const hd=HEAD19[godPh-1],hx=own?hd[0]-80:foeMesh()&&foeMesh().scale.x<0?-7:7,R=own?36:h*.25,hy=own?Y-156+hd[1]:Y-h*.715,lit=S.c?Math.ceil(12*(1-S.c.hp/S.c.maxHp)):0,turn=STILL?0:t*.25,am=foeMesh(),act_=own?od:am&&am.userData.act;if(!act_)ringA=Math.min(1,ringA+.06);else ringA=Math.max(0,ringA-.2);const rf=fade*ringA; // it goes out while he lunges or reels
      for(let a=0;a<6.283;a+=.03){g.fillStyle=`rgba(214,150,84,${(.55*rf).toFixed(2)})`;g.fillRect(Math.round(X+hx+Math.cos(a)*R),Math.round(hy+Math.sin(a)*R),1,1);}
      for(let n=0;n<12;n++){const a=n*Math.PI/6+turn,on=n<lit,x=Math.round(X+hx+Math.cos(a)*(R+3)),y=Math.round(hy+Math.sin(a)*(R+3));g.fillStyle=on?col_(rf,1.3):`rgba(150,104,70,${(.8*rf).toFixed(2)})`;g.fillRect(x-1,y-1,3,3);if(on)glow(g,x,y,8,rgb_(),.6*rf);}
      glow(g,H.x-camX,H.y-22-camY,60,'255,180,110',.28);g.globalCompositeOperation='source-over';}
    const FLATK=['pool','coals','shaft','flag','rock'];
    const isDemi=k=>!!(B9ARENA[k]||SA[k+'/den']);
    function featOf(k,f){const i=SA[k+'/'+f],e=i&&SLOT('arena/'+k+'/'+f);if(i)return {i,ms:e&&e.ms||130};const a=B9FEAT[f];return a&&B9[a[0]]?{i:B9[a[0]],ms:a[1]}:null;}
    const LANDMARK={vessa:'lamp',hob:'well',brakka:'hedge',aldous:'belltower'};
    const stand=(n,x,by)=>{const i=B8[n];if(!i)return false;g.drawImage(i,Math.round(x-i.width/2),Math.round(by-i.height));return true;}; // bottom centre on the foot point
    const pick=(p,n,s)=>n+'-'+(1+Math.floor(hsh(p.c,p.r,s)*({bush:6,reeds:2,crop:3,mushrooms:3})[n]));
    function scenery(p,sx,sy,t){
      if(p.f==='tree'&&(p.k==='pine'||p.k==='pine2'))return stand(p.k==='pine'?'pine-1':'pine-2',sx+16+Math.sin(t*1.2+p.c*.7)*.6,sy+4);
      if(p.f==='img'){const s=p.s,x=sx+16;
        if(p.t==='c'&&A19()){g.drawImage(A19(),hsh(p.c,p.r,191)<.5?32:0,256,32,64,Math.round(x-16),Math.round(sy+4-64),32,64);return true;} // batch 19A: the Sunken Chapel's columns, one of the four broken
        if((p.t==='o'||p.t==='#')&&p.im==='rocks')return stand('rock-'+s[2]+'x'+s[3],x,sy+4);
        if(p.t==='g')return stand('grave-'+(1+Math.floor(hsh(p.c,p.r,7)*5)),x,sy+4);
        if(p.st&&pa('place/court/statue')){pd('place/court/statue',...foot('place/court/statue',p.c,p.r),t,{f:faceShows(t)?1:0});return true;}if(p.t==='i'||p.st)return stand('statue',x,sy+4);
        if(p.t==='r')return stand(pick(p,'reeds',31),x,sy+4);
        if(p.t==='"')return stand(pick(p,'crop',32),x+Math.round(Math.sin(t*1.6+p.c)),sy+4);
        if(p.t==='.'&&p.im==='mush')return stand(pick(p,'mushrooms',33),x,sy+4);
        if(p.t==='.'&&p.im==='plants')return stand(pick(p,'bush',34),x,sy+4);
        return false;}
      if(p.f==='bush'){if(p.gate&&gateGone(p.c,p.r))return true;if(![1,2,3,4,5,6].every(n=>B8['bush-'+n]))return false;
        for(let n=0;n<p.n;n++)stand('bush-'+(1+Math.floor(hsh(p.c,p.r,20+n)*6)),sx+10+n*(p.n>2?10:14)+hsh(p.c,p.r,n)*4,sy+2+(n%2)*3);return true;}
      if(p.f==='fence')return stand('fence',sx+16,sy+2);
      if(p.f==='kiln')return stand('kiln',sx+16,sy+4); // its fire is in the drawing
      if(p.f==='gate')return gateGone(p.c,p.r)||stand('gate',sx+16,sy+2);
      if(p.f==='mill'&&B8.mill&&B8.sails){const x=Math.round(sx+16-64),y=Math.round(sy-112);g.drawImage(B8.mill,x,y);g.save();g.translate(x+98,y+44);g.rotate(STILL?0:t*.8);g.drawImage(B8.sails,-48,-48);g.restore();return true;}
      return false;}
    /* the marsh wisp (batch 06 drawing): one patch of water north of the crossing, at night */
    function drawWisp(t){const i=B6['marsh-wisp'],c=5,r=28,seen=S.seen&&S.seen.s;
      if(!i||S.screen!=='map'||!night()||!seen||seen[kAt(c,r)]!=='1'||T(c,r)!=='~')return;cellOf(i,STILL?0:Math.floor(t/.18)%8,32,32,c*TS-camX,r*TS-camY);}
    /* is everything there for this place? 'deep', or a champion's key. If not, the game keeps the older 3D view. */
    const can=k=>k==='oruun'?!!(SA['oruun/den']&&B7.tactics&&godReady()):SA[k+'/den']?!!(B7.tactics&&ARENAS[k]&&ARENAS[k].feat.every(f=>!FLATK.includes(f.k)||featOf(k,f.k))):B9ARENA[k]?!!(B9[k+'-den']&&B9[k+'-arch']&&B7.tactics&&B9ARENA[k].every(n=>B9[n])):k==='deep'?DEEPNEED.every(n=>B7[n])&&!!window.ART&&DEEPB5.every(n=>ART.img['b5:'+n])
      :!!(B7[k+'-den']&&B7[k+'-arch']&&B7.flame&&B7.tactics&&B7['feature-coals']&&B7['feature-shard']&&B7['feature-rock']);
    const TD=(c,r)=>tileAt('d',c,r);
    const open_=(c,r)=>TD(c,r)!=='#';
    function deepGone(c,r){const lay=LAY.d;return !!(lay&&lay.gated.find(q=>q.c===c&&q.r===r&&q.gone));}
    const strip=(img,i,x,y)=>g.drawImage(img,i*32,0,32,32,Math.round(x),Math.round(y),32,32);
    /* floors, walls and water, drawn each frame (only what is on screen) */
    function drawDeepGround(t,c0,c1,r0,r1){const ph=STILL?0:Math.floor(t/.18);
      for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const k=TD(c,r),x=c*TS-camX,y=r*TS-camY,h=hsh(c,r,81);
        if(k==='#'){const face=open_(c,r+1);
          if(face)strip(B7['deep-wall'],h<.06?2:h<.11?3:1,x,y);
          else{strip(B7['deep-wall'],0,x,y);g.fillStyle='rgba(4,5,12,.6)';g.fillRect(x,y,TS,TS);}
          if(h>.9&&(open_(c-1,r)||open_(c+1,r)||open_(c,r-1)||face))strip(B7['deep-trim'],Math.floor(hsh(c,r,82)*4),x,y);
          continue;}
        if(k==='~'){const im=B7['deep-water'];strip(im,ph%(im.width/32),x,y);continue;}
        strip(B7['deep-stone'],h<.06?2:h<.53?0:1,x,y);
        if(k===':'&&hsh(c,r,83)<.25)g.drawImage(ART.img['b5:glow-moss-'+(1+(c*7+r*13)%3)],x,y,TS,TS);
        if(k==='^')g.drawImage(ART.img['b5:ascent'],x,y,TS,TS);}}
    const DEEPUP={c:'deep-column',o:'deep-rock',m:'deep-mushrooms',W:'deep-web-gate',R:'deep-rubble'};
    function deepProps(c0,c1,r0,r1){const L=[];for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const k=TD(c,r);
      if(k==='C'||DEEPUP[k]&&!((k==='W'||k==='R')&&deepGone(c,r)))L.push([r*TS+28,5,{c,r,k}]);}return L;}
    function drawDeepProp(p,t){const x=p.c*TS+16-camX,y=p.r*TS+32-camY;
      if(p.k==='C'){const im=B7['deep-crystal'];strip(im,STILL?0:(Math.floor(t/.18)+p.c)%(im.width/32),x-16,y-32);return;}
      const im=ART.img['b5:'+DEEPUP[p.k]];g.drawImage(im,Math.round(x-im.width/2),Math.round(y-im.height));}
    /* a fight's live features: coals, the high rock, the ember shard. Spent ones are not drawn. */
    const FEATART={coals:'feature-coals',rock:'feature-rock',shard:'feature-shard'};
    /* v0.60: how a feature looks while a fight changes it: [first look, how long it plays in ms (0: until the state ends), then this look] */
    const LOOK=new WeakMap(),CRACKING=['pillar-cracking',0],LOOKS={'reeds!':['reeds-warn',0],burning:['reeds-burning',0],burnt:['reeds-burnt',0],'pillar!':CRACKING,rubble:['pillar-cracking',200,'pillar-broken'],pooldry:['pool-draining',420,'pool-dry'],'coals!':['coal-hot',0]};
    function featLook(f){const o=S.c.omen,k=f.k+(o&&o.k!=='god'&&o.c===f.c&&o.r===f.r?'!':'');let L=LOOK.get(f);if(!L||L.k!==k){L={k,t:clock*1000,n:LOOKS[k],once:k==='reeds!'};LOOK.set(f,L);}return L;}
    /* v0.65 (batch 15): one 32 px frame of a floor strip of the last fight; false when its art is missing, then the code-drawn mark shows */
    function dreamTile(n,x,y,t,seed,turn){const a=featOf('oruun',n);if(!a)return false;const k=Math.max(1,Math.floor(a.i.width/32)),i=STILL?0:(Math.floor(t*1000/a.ms)+(seed||0))%k;x=Math.round(x);y=Math.round(y);
      if(turn){g.save();g.translate(x+32,y);g.rotate(Math.PI/2);g.drawImage(a.i,i*32,0,32,32,0,0,32,32);g.restore();}else g.drawImage(a.i,i*32,0,32,32,x,y,32,32);return true;}
    function drawFeats(t){const F=S.screen==='combat'&&S.c&&S.c.feat;if(!F)return;
      const bk=S.L.slice(2);if(isDemi(bk)){for(const f of F){if(f.used)continue;const L=featLook(f),d=t*1000-L.t,a=(L.n&&L.n[0]&&(!L.n[1]||d<L.n[1])&&featOf(bk,L.n[0]))||(L.n&&L.n[2]&&featOf(bk,L.n[2]))||featOf(bk,f.k);
        if(a){const n=Math.max(1,Math.floor(a.i.width/32)),hold=L.n&&L.n[1]&&d<L.n[1],i=STILL?0:hold?Math.min(n-1,Math.floor(d/(L.n[1]/n))):L.once?Math.min(n-1,Math.floor(d/a.ms)):L.n===CRACKING?Math.floor(t*5)%3:Math.floor(t*1000/a.ms)%n;
          g.drawImage(a.i,i*32,0,32,a.i.height,Math.round(f.c*TS-camX),Math.round(f.r*TS-camY+32-a.i.height),32,a.i.height);}}
      for(const q of S.c.fires||[]){if(S.c.feat.some(f=>f.k==='burning'&&f.c===q.c&&f.r===q.r))continue;const x=q.c*TS-camX,y=q.r*TS-camY; // v0.60: ground on fire
        if(dreamTile(q.k==='thorn'?'dream-thorns':'ground-fire',x,y,t,q.c+q.r*2))continue;
        if(q.k==='thorn'){const th=featOf('brakka','hedge');if(th)g.drawImage(th.i,0,0,32,th.i.height,Math.round(x),Math.round(y+32-th.i.height),32,th.i.height);continue;}
        g.fillStyle='rgba(60,16,6,.45)';g.beginPath();g.ellipse(x+16,y+20,14,9,0,0,7);g.fill();g.globalCompositeOperation='lighter';glow(g,x+16,y+16,20,'255,110,30',.4);g.globalCompositeOperation='source-over';
        for(let i=0;i<5;i++){const fx0=x+4+i*6,ph=t*9+i*2.1+q.c*3+q.r,h=(6+4*Math.sin(ph)+(i%2?4:0))|0,by=y+(i%2?27:22);for(let j=0;j<h;j++){const w=Math.max(1,Math.round((1-j/h)*5));g.fillStyle=j<h*.35?'#ffe890':j<h*.7?'#ff9a30':'#e04820';g.fillRect(Math.round(fx0-w/2+Math.sin(ph+j*.4)),by-j,w,1);}}}
      return;}
      for(const f of F){const im=!f.used&&B7[FEATART[f.k]];if(!im)continue;strip(im,STILL?0:Math.floor(t/.14)%(im.width/32),f.c*TS-camX,f.r*TS-camY);}}
    /* the den: one painted plate 15x10 tiles at map cell 9,11, the arch over its north wall and two braziers */
    function drawDen(key,t,dt){const X=9*TS-camX,Y=11*TS-camY,fl=B7.flame;
      if(SA[key+'/den']){const A=ARENAS[key],w=A.rows[0].length,x=(16-(w>>1))*TS-camX,y=(16-(A.rows.length>>1))*TS-camY,a=SA[key+'/arch']||B9[key+'-arch'];if(key==='oruun'){drawBed(x,y,t,dt||0);return;}g.drawImage(SA[key+'/den'],x,y);if(a)g.drawImage(a,Math.round(x+w*16-a.width/2),y-32);return;}
      if(B9ARENA[key]){g.drawImage(B9[key+'-den'],X,Y);g.drawImage(B9[key+'-arch'],X+208,Y-32);return;}
      g.drawImage(B7[key+'-den'],X,Y);g.drawImage(B7[key+'-arch'],X+208,Y-32);
      for(const col of [4,10])strip(fl,STILL?0:Math.floor(t/.12)%(fl.width/32),X+col*TS,Y);}
    /* move and danger tiles as corner marks: danger first, then where you can step */
    function drawMarks(){const p=ovGeo.attributes.position.array,cl=ovGeo.attributes.color.array,im=B7.tactics;
      for(let i=0;i<p.length;i+=12){const x=Math.floor(p[i])*TS-camX,y=Math.floor(p[i+2])*TS-camY;if(x<-TS||y<-TS||x>BW||y>BH)continue;
        const G=cl[i+1],B=cl[i+2];if(G<.19&&B<.07){const pu=.5+.5*Math.sin(clock*5);g.fillStyle=`rgba(210,30,14,${(.26+.16*pu).toFixed(2)})`;g.fillRect(x+1,y+1,30,30);g.fillStyle=`rgba(255,96,60,${(.6+.4*pu).toFixed(2)})`;g.fillRect(x+1,y+1,30,1);g.fillRect(x+1,y+30,30,1);g.fillRect(x+1,y+1,1,30);g.fillRect(x+30,y+1,1,30);continue;} // v0.60: something lands here next turn, or it burns
        const move=B>.5||G>.35&&G<.6,danger=G<.6;
        if(danger){g.globalAlpha=move?1:.6;strip(im,1,x,y);g.globalAlpha=1;}if(move)strip(im,0,x,y);}}
    let lastLayer=null;
    /* ---- ground: dirt everywhere, sand in the quarry, grass and water blended over it (LPC 3x3 + inner corners) ---- */
    function autotile(c,same,ox,oy,ix,iy,isz,fills,I,J,one){I=I||IMG.terrain;J=J||I;
      for(let y=one?one[1]:LO;y<(one?one[1]+1:HI);y++)for(let x=one?one[0]:LO;x<(one?one[0]+1:HI);x++){if(!same(x,y))continue;
        const L=same(x-1,y),Rr=same(x+1,y),U=same(x,y-1),D=same(x,y+1),X0=x*TS,Y0=y*TS;
        if(L&&Rr&&U&&D){const miss=[];for(const[dx,dy]of[[-1,-1],[1,-1],[-1,1],[1,1]])if(!same(x+dx,y+dy))miss.push([dx,dy]);
          if(!miss.length){const f=fills?fills[Math.floor(hsh(x,y,3)*fills.length)]:[ox+32,oy+32];c.drawImage(I,f[0],f[1],32,32,X0,Y0,32,32);continue;}
          if(miss.length===1){const[dx,dy]=miss[0];c.drawImage(J,ix+(dx<0?isz-1:0)*32,iy+(dy<0?isz-1:0)*32,32,32,X0,Y0,32,32);continue;}
          for(let qy=0;qy<2;qy++)for(let qx=0;qx<2;qx++){const dx=qx?1:-1,dy=qy?1:-1;let sx,sy,V=I;if(!same(x+dx,y+dy)){V=J;sx=ix+(dx<0?isz-1:0)*32;sy=iy+(dy<0?isz-1:0)*32;}else{sx=ox+32;sy=oy+32;}c.drawImage(V,sx+qx*16,sy+qy*16,16,16,X0+qx*16,Y0+qy*16,16,16);}
          continue;}
        for(let qy=0;qy<2;qy++)for(let qx=0;qx<2;qx++){const tx_=qx?(!Rr?2:!L?0:1):(!L?0:!Rr?2:1),ty_=qy?(!D?2:!U?0:1):(!U?0:!D?2:1);c.drawImage(I,ox+tx_*32+qx*16,oy+ty_*32+qy*16,16,16,X0+qx*16,Y0+qy*16,16,16);}}}
    const DIRT=[[96,96],[128,96],[160,96],[96,128],[128,128],[160,128]],SAND=[[96,160],[128,160],[160,160],[96,192],[128,192],[160,192]],GRASS=[[32,32],[32,32],[32,32],[96,32],[128,32],[160,32],[96,64],[128,64],[160,64]];
    /* the lands' own turf (topic 002): each land's ground over plain turf only, blended where two lands meet, cut to the grass's own edges beside paths and water;
       and here and there on those edges, one of the land's small details */
    function landTurf(x,G_){const [ta,xa]=mk(TS,TS),[tb,xb]=mk(TS,TS),zc={},Z=(c,r)=>{const k=kAt(c,r);if(k in zc)return zc[k];return zc[k]=!inMap(c,r)||CLEAR.has(c+','+r)?'':zoneArt('s',c,r);},ok=have('grass-outer','grass-inner');
      for(let r=LO;r<HI;r++)for(let c=LO;c<HI;c++){if(!G_(c,r))continue;const W_=ART2.weights(Z,c,r);if(!W_.some(([k])=>L2P[k]))continue;let all=true;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if(!G_(c+i,r+j))all=false;
        if(all||!ok)ART2.ground(x,W_,c,r,c*TS,r*TS);
        else{xa.globalCompositeOperation='source-over';xa.clearRect(0,0,TS,TS);ART2.ground(xa,W_,c,r,0,0);xb.setTransform(1,0,0,1,0,0);xb.clearRect(0,0,TS,TS);xb.setTransform(1,0,0,1,-c*TS,-r*TS);autotile(xb,G_,0,0,0,0,2,null,B6['grass-outer'],B6['grass-inner'],[c,r]);xa.globalCompositeOperation='destination-in';xa.drawImage(tb,0,0);x.drawImage(ta,c*TS,r*TS);}
        const [z,w]=W_[0];if(L2P[z]&&!all&&T(c,r)==='.'&&hsh(c,r,300)<.36)ART2.spr(x,'detail/'+z+'/'+Math.floor(hsh(c,r,301)*3),c*TS,r*TS,0,true,0,w);}}
    /* the banks take a quarter of the land beside them: only the earth of the bank changes, water and foam stay as they are */
    const BANK={};function bankOf(w){if(!ART2||w.br)return null;if(w.z2===undefined){w.z2='';for(const [i,j] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const z=zoneArt('s',w.c+i,w.r+j);if(L2P[z]){w.z2=z;break;}}}if(!w.z2)return null;const k=w.body+w.z2;if(k in BANK)return BANK[k];const s=B6[w.body+'-47'];if(!s)return null;
      const [c,x]=mk(s.width,s.height);x.drawImage(s,0,0);try{const D=x.getImageData(0,0,s.width,s.height),d=D.data,h=L2P[w.z2].shade,q=[1,3,5].map(i=>parseInt(h.substr(i,2),16)),m=(q[0]+q[1]+q[2])/3||1;for(let i=0;i<d.length;i+=4)if(d[i+3]&&d[i]>d[i+2]+6){const l=(d[i]+d[i+1]+d[i+2])/3*1.08;for(let j=0;j<3;j++)d[i+j]=d[i+j]*.45+.55*Math.min(255,q[j]/m*l);}x.putImageData(D,0,0);}catch(e){return BANK[k]=null;}return BANK[k]=c;}
    /* what moves in the air of a land: at most six pieces on screen carry light and air, three on a slow phone; none in a fight */
    let ACC=new Set(),snap2=true,slow2=.016;const accOf=p=>p.f==='two'?p.id:p.f==='land'?{crystal:'fields',glassgate:'gate',cathedral:'front',windows:'hall'}[p.k]:'';
    function pickAir(L,t){ACC=new Set();if(S.screen!=='map')return;const o=[];for(const e of L)if(e[1]===0&&accOf(e[2])&&e[2].id!=='hob'&&e[2].id!=='oruun'){const p=e[2],x=p.c*TS+16-camX,y=p.y-camY;if(x>-20&&x<BW+20&&y>-10&&y<BH+40||p.k==='cathedral'||p.k==='windows')o.push([(p.big||p.f==='land'&&p.k!=='crystal'?-300:0)+Math.hypot(x-BW/2,y-BH/2),p]);}
      o.sort((a,b)=>a[0]-b[0]);o.slice(0,(slow2>.04?3:6)-(WAIR.on||0)).forEach(e=>ACC.add(e[1]));}
    const WAIR={on:0};function waterAir(t){WAIR.on=0;if(!ART2||PL!=='s'||S.screen!=='map'||STILL)return;const low=P21&&marshStage()===2;for(const w of waters){if(w.br||w.ford||WAIR.on>=3||!onScreen(w.c,w.r))continue;if(w.a2===undefined){const z=zoneArt('s',w.c,w.r);w.a2=z==='hob'?(hsh(w.c,w.r,302)<.5?z:''):z==='oruun'&&w.m===255&&hsh(w.c,w.r,302)<.07?z:'';}if(!w.a2||w.a2==='hob'&&low)continue;
        const x=w.c*TS+16-camX,y=w.r*TS+16-camY;g.save();g.beginPath();if(w.a2==='hob')g.rect(x-12,y-12,24,24);else g.rect(x-44,y-44,88,88);g.clip();ART2.light(g,w.a2,x,y,t,hsh(w.c,w.r,70),NK,false);ART2.spr(g,'air/'+w.a2,x,y,t,false,hsh(w.c,w.r,70),.88);g.restore();WAIR.on++;}}
    function airOn(p,sx,sy,t){const id=accOf(p),s=hsh(p.c,p.r,70);if(!id||!ACC.has(p)||noSmoke)return;const A=(x,y)=>{ART2.light(g,id,x,y,t,s,NK,STILL);if(!STILL)ART2.spr(g,'air/'+id,x,y,t,false,s,.88);};
      if(id==='gate'){if(STILL)return;g.save();g.beginPath();g.ellipse(sx+1,sy-70,20,40,0,0,7);g.clip();ART2.spr(g,'air/gate',sx,sy-70+Math.sin(t*.8)*18,t,false,s,.9);g.restore();return;}
      if(id==='front'){A(sx,sy-153);return;}
      if(id==='hall'){const n=[-134,-61,-2,58,131],i=STILL?2:Math.floor(t/1.6)%5;g.save();g.beginPath();g.rect(sx+n[i]-24,sy-168,48,130);g.clip();A(sx+n[i],sy-100);g.restore();return;}
      A(sx,sy-(p.big?LIFT2[p.id]||40:p.f==='land'?52:Math.min(30,LIFT2[p.id]||24)));}
    function buildGround(){const [c,x]=mk(W*TS,HH*TS);x.translate(-LO*TS,-LO*TS);
      for(let r=LO;r<HI;r++)for(let cc=LO;cc<HI;cc++){const t=T(cc,r),f=(t==='q'?SAND:DIRT)[Math.floor(hsh(cc,r,1)*6)];x.drawImage(IMG.terrain,f[0],f[1],32,32,cc*TS,r*TS,32,32);
        const own=B6[(t==='q'?'sand-':'dirt-')+(1+Math.floor(hsh(cc,r,1)*6))];if(own)x.drawImage(own,cc*TS,r*TS);
        if(t==='"'){x.fillStyle='rgba(60,34,16,.35)';for(let j=4;j<32;j+=7)x.fillRect(cc*TS,r*TS+j,32,2);}
        if((t==='v'||t==='^')&&doorAt(PL,cc,r)){}else if(t==='v'&&window.ART&&ART.img.descent)x.drawImage(ART.img.descent,cc*TS,r*TS);else if(t==='v'){x.fillStyle='#120c0a';x.fillRect(cc*TS+4,r*TS+4,24,24);for(let j=0;j<4;j++){x.fillStyle=['#8a8276','#6e675d','#4e4840','#2e2a26'][j];x.fillRect(cc*TS+5,r*TS+6+j*5,22,4);}x.strokeStyle='#3a342c';x.strokeRect(cc*TS+4.5,r*TS+4.5,23,23);}
        if(t==='s'){for(let j=0;j<4;j++){x.fillStyle=['#a89e8e','#8a8276','#6e675d','#56504a'][j];x.fillRect(cc*TS+2,r*TS+4+j*7,28,6);}}}
      const G_=(a,b)=>kind(T(a,b))==='G';
      if(have('grass-outer','grass-inner','grass-1','grass-2','grass-3','grass-4')){autotile(x,G_,0,0,0,0,2,null,B6['grass-outer'],B6['grass-inner']);
        for(let r=LO;r<HI;r++)for(let cc=LO;cc<HI;cc++){let all=G_(cc,r);for(let dy=-1;dy<2&&all;dy++)for(let dx=-1;dx<2;dx++)if(!G_(cc+dx,r+dy))all=false;if(all)x.drawImage(B6['grass-'+(1+Math.floor(hsh(cc,r,3)*4))],cc*TS,r*TS);}}
      else autotile(x,G_,0,0,0,192,2,GRASS);
      if(PL==='s')for(const k in ZLOOK){const [zc,zr,R,col,a]=ZLOOK[k],X=(zc+.5)*TS,Y=(zr+.5)*TS,Q=(R+1.5)*TS;for(let [op,m] of [['color',1],['multiply',.6]]){const gr=x.createRadialGradient(X,Y,0,X,Y,Q);if(ART2)m=m*.42;gr.addColorStop(0,'rgba('+col+','+a*m+')');gr.addColorStop(.72,'rgba('+col+','+a*m*.9+')');gr.addColorStop(1,'rgba('+col+',0)');x.globalCompositeOperation=op;x.fillStyle=gr;x.fillRect(X-Q,Y-Q,Q*2,Q*2);}x.globalCompositeOperation='source-over';}
      if(PL==='s'&&ART2)landTurf(x,G_);
      const ownWater=have('river-47','lake-47','marsh-47');if(!ownWater)autotile(x,(a,b)=>kind(T(a,b))==='W',0,320,0,416,2,null);
      // the walls between the valley's rooms: a darker, overgrown strip
      for(let r=LO;r<HI;r++)for(let cc=LO;cc<HI;cc++)if(T(cc,r)==='#'&&!isCliff(cc,r)){x.fillStyle='rgba(40,30,12,.38)';x.fillRect(cc*TS,r*TS,TS,TS);}
      if(R16)drawCliffs(x);
      if(PL==='s'&&ART2)for(let cc=-15;cc<=-11;cc++){x.save();x.beginPath();x.rect(cc*TS,30*TS,TS,17);x.clip();ART2.ground(x,[['cinder',1]],cc,30,cc*TS,30*TS);x.restore();x.fillStyle='rgba(20,8,12,.45)';x.fillRect(cc*TS,30*TS+15,TS,3);} // the cliff behind Maudie stands lower, so its lip leaves her hood free
      // bridge planks
      for(let r=LO;r<HI;r++)for(let cc=LO;cc<HI;cc++)if(T(cc,r)==='b'&&!(ownWater&&B6['timber-bridge'])){x.fillStyle='#3a2414';x.fillRect(cc*TS+3,r*TS-4,26,40);for(let j=-4;j<36;j+=5){x.fillStyle=j%10?'#8a5a32':'#7a4c2a';x.fillRect(cc*TS+4,r*TS+j,24,4);x.fillStyle='#a8743e';x.fillRect(cc*TS+4,r*TS+j,24,1);}x.fillStyle='#5a3a20';x.fillRect(cc*TS+2,r*TS-4,2,40);x.fillRect(cc*TS+28,r*TS-4,2,40);}
      if(PL!=='s')landGround(x,T,hsh);
      return c;}
    /* ---- things standing on tiles ---- */
    const TR={orange:[128,0,96,112],orange2:[224,0,96,118],red:[128,128,96,112],red2:[224,128,96,118],yellow:[128,256,96,112],yellow2:[224,256,96,118],pine:[128,384,96,112],pine2:[224,384,96,118]};
    // Emberfall art by ChatGPT (22 Dec, Lantern Gothic, batch 1), cut to game size by Claude: px/emberfall.png
    const EF={cd:[0,34,94,94],cn:[96,34,94,94],ta:[192,29,94,99],tar:[288,29,94,99],tb:[384,22,94,106],tbg:[480,22,94,106],eb:[576,82,40,46],ef:[618,92,24,36]};let NK=0;
    const BUSH=[[0,0],[32,0],[64,0],[96,0],[128,0],[0,32],[32,32],[64,32],[96,32],[128,32]];
    const SCENIC={};RING.scenic.forEach(([c,r,n])=>SCENIC[c+','+r]=n);RING.road.forEach(([c,r,n])=>SCENIC[c+','+r]=n);
    function buildProps(){const P=[];const add=(c,r,y,f,o)=>P.push(Object.assign({c,r,y,f,t:T(c,r)},o||{}));
      for(let r=LO;r<HI;r++)for(let c=LO;c<HI;c++){const t=T(c,r),h=hsh(c,r,7),X0=c*TS,Y0=r*TS;
        const sc=PL==='s'&&SCENIC[c+','+r];if(sc){ // v0.67: the four quiet places are set by hand
          if(sc==='wall'){if(R16)continue;}else if(sc==='lamp'){if(R16){add(c,r,Y0+32,'r16',{n:'lamp'});continue;}}
          else if(sc==='statue'){add(c,r,Y0+28,'img',{im:'props',s:[96,362,32,54],st:1});continue;}else if(sc==='rock-64x64'){add(c,r,Y0+26,'img',{im:'rocks',s:[128,0,64,64]});continue;}
          else{add(c,r,Y0+28,'tree',{k:{red:'tar',gold:'tbg',pine:'pine'}[sc],fl:false});continue;}}
        if(doorAt(PL,c,r)){add(c,r,Y0+26,'land',{k:doorAt(PL,c,r).look,h});continue;}
        if(t==='k'){add(c,r,Y0+28,'land',{k:'crystal',h});continue;}
        if(PL!=='s'&&'#c'.includes(t)&&LANDS[PL].hall){if(t==='c')add(c,r,Y0+28,'land',{k:'pillar',h});continue;}
        if(ART2&&thing2(add,c,r,t,h))continue;
        switch(t){
          case 't':add(c,r,Y0+28,'tree',{k:['ta','tar','tb','tbg'][Math.floor(h*4)],fl:hsh(c,r,11)<.5,art:window.ART&&hsh(c,r,19)<.3?(hsh(c,r,20)<.5?'birch':'rowan'):null});break;
          case 'a':add(c,r,Y0+28,'tree',{k:h<.5?'tb':'ta',fl:hsh(c,r,11)<.5,apple:1});break;
          case 'p':add(c,r,Y0+28,'tree',{k:h<.5?'pine':'pine2'});break;
          case 'o':add(c,r,Y0+26,'img',{im:'rocks',s:h<.4?[128,0,64,64]:h<.7?[64,64,64,32]:[128,64,32,32]});break;
          case 'c':add(c,r,Y0+28,'img',{im:'props',s:[64,226,32,62]});break;
          case 'g':add(c,r,Y0+26,'img',{im:'props',s:[[64,96],[96,96],[128,96],[64,128],[96,128]][Math.floor(h*5)].concat([32,32])});break;
          case 'i':add(c,r,Y0+28,'img',{im:'props',s:[96,362,32,54],glow:1});break;
          case 'x':add(c,r,Y0+24,'bush',{b:[64,0],n:2});break;
          case 'u':add(c,r,Y0+26,'bush',{b:[96,32],n:3,gate:1});break;
          case 'r':add(c,r,Y0+26,'img',{im:'plants',s:h<.5?[256,32,32,32]:[288,32,32,32]});break;
          case '"':if(h<.7)add(c,r,Y0+26,'img',{im:'plants',s:[[256,32,32,32],[288,32,32,32],[320,32,32,32]][Math.floor(h*3)%3],sway:1});break;
          case 'f':add(c,r,Y0+22,'fence');break;
          case 'h':add(c,r,Y0+30,'house',{v:Math.floor(h*2)});break;
          case 'M':add(c,r,Y0+30,'mill');break;
          case 'K':add(c,r,Y0+26,'kiln');break;
          case 'G':add(c,r,Y0+30,'gate',{gate:1});break;
          case '#':{if(isCliff(c,r))break;const up=T(c,r-1),dn=T(c,r+1);
            if(dn!=='#'&&h<.55&&r>0)add(c,r,Y0+24,'tree',{k:['pine','pine2','tar','ta'][Math.floor(h*8)%4],fl:hsh(c,r,12)<.5});
            add(c,r,Y0+30,'bush',{b:BUSH[Math.floor(h*10)],n:2,wall:1});
            if(up!=='#'&&hsh(c,r,9)<.35)add(c,r,Y0+16,'img',{im:'rocks',s:[128,64,32,32]});break;}
          case '.':case 'q':if(CLEAR.has(c+','+r))break;{const z=zoneAt(c,r),l=ART2?null:ZGROW[z];if(l){const n=NODES.find(n=>n.enemy===z);if(hsh(c,r,81)<l[1]&&(z==='rust'||n.L!==PL||Math.hypot(c-n.c,r-n.r)>2)){add(c,r,Y0+26,'zone',{k:l[0],h:hsh(c,r,82)});break;}}}if(t==='q'||PL!=='s')break;if(h<.05)add(c,r,Y0+20,'img',{im:'plants',s:BUSH[Math.floor(hsh(c,r,8)*10)].concat([32,32])});else if(h<.09)add(c,r,Y0+20,'img',{im:'mush',s:[[0,96],[32,96],[64,96]][Math.floor(hsh(c,r,8)*3)].concat([32,32])});break;
        }}
      if(ART2&&LANDS[PL]&&LANDS[PL].hall)P.push({c:16,r:2,y:2*TS+8,f:'land',k:'windows',t:'#',h:0});
      return P;}
    /* topic 002: what a tile of a land shows in ChatGPT's art. true: done; false: the older drawing keeps the tile */
    function thing2(add,c,r,t,h){const Y0=r*TS,z=zoneAt(c,r),k=c+','+r;if(PL==='s'){const f=F2[k];if(f){const l=f[0].slice(0,2)==='L:',id=l?f[0].slice(2):f[0];if(id[1]===':'){const n=id.slice(2);add(c,r,Y0+27,'two',{id:zoneAt(c,r)||'corve',art:n,fl:!!f[1]});return true;}if(t==='#')add(c,r,Y0+30,'bush',{b:BUSH[Math.floor(h*10)],n:2,wall:1});add(c,r,Y0+28,'two',{id,art:l?'land/'+id+'/landmark':'feature/'+id,fl:!!f[1],dx:f[2]||0,big:1});return true;}
        if(f===0)return true;}
      if(!SMALL2[z]||LANDS[PL]&&LANDS[PL].hall)return false;const S_=SMALL2[z],low=PL==='s'&&nearBoss2(z,c,r),v=hsh(c,r,82),id=z==='nhal'?(PL==='s'?'gate2':'fields'):z,put=(n,y,o)=>{add(c,r,Y0+(y||26),'two',Object.assign({id:z==='nhal'?'fields':z,art:n,fl:hsh(c,r,83)<.5},o||{}));return true;};
      if(t==='o'){if(low){add(c,r,Y0+26,'img',{im:'rocks',s:[128,64,32,32]});return true;}if(z==='twin')return put('small/twin/slab-'+(1+Math.floor(v*4)));if(z==='nhal'&&v<.7)return put('small/nhal/glass-'+(1+Math.floor(v/.7*4)));if(z==='oruun')return put('small/oruun/eye-'+(1+Math.floor(v*4)));if(z==='gorm'&&v<.5)return put('small/gorm/root-'+(1+Math.floor(v*8)));return false;}
      if(t==='r'&&z==='hob'){if(low||v>.72)return false;return put('small/hob/wisp-'+(v<.3?2:v<.5?4:v<.62?1:3));}
      if(t!=='.'&&t!=='q'||CLEAR.has(k))return false;const l=ZGROW[z];if(hsh(c,r,81)>=l[1]*1.15||low)return false;
      let edge=false;for(const [i,j] of DIRS4)if(!passable(PL,c+i,r+j)||isW(c+i,r+j))edge=true;if(!edge&&(z==='brakka'||hsh(c,r,84)<.5))return true;
      for(const f in F2){const [a,b]=f.split(',').map(Number);if(PL==='s'&&Math.abs(a-c)<=2&&Math.abs(b-r)<=1)return true;}
      if(hsh(c,r,85)<.34)return put('land/'+z+'/prop-'+(1+Math.floor(hsh(c,r,86)*4)),26,{sm:1});return put('small/'+z+'/'+S_+'-'+(edge?1+Math.floor(v*4):v<.5?2:4));}
    const ZC={};
    function gateGone(c,r){const lay=LAY.s;return !!(lay&&lay.gated.find(q=>q.c===c&&q.r===r&&q.gone));}
    function drawProp(p,t){const sx=p.c*TS-camX,sy=p.y-camY;
      if(p.f==='land'){landThing(g,p,Math.round(sx+16),Math.round(sy),STILL?0:t);if(ART2)airOn(p,Math.round(sx+16),Math.round(sy),t);return;}
      if(p.f==='two'){const x=Math.round(sx+16+(p.dx||0)),y=Math.round(sy+2);if(p.big||p.id==='twin'||p.id==='silk'){g.fillStyle='rgba(12,8,14,.28)';g.beginPath();g.ellipse(x,y-2,p.big?L2S[p.art][2]*.32:15,p.big?6:3,0,0,7);g.fill();}ART2.spr(g,p.art,x,y,0,true,0,1,p.fl);if(!p.sm)airOn(p,x,y,t);return;}
      if(p.f==='zone'){zoneThing(g,p.k,sx+16,sy,p.h,t);return;}
      if(p.f==='tree'&&p.z===undefined)p.z=zoneAt(p.c,p.r);if(p.f==='tree'&&ART2&&SMALL2[p.z]&&!p.raw&&!p.apple){const n=p.k[0]==='p'?2:hsh(p.c,p.r,303)<.75?1:2;ART2.spr(g,'land/'+p.z+'/tree-'+n,sx+16+(STILL?0:Math.sin(t*1.2+p.c*.7)*.6),sy+4,0,true,0,1,hsh(p.c,p.r,11)<.5);return;}
      if(p.f==='tree'&&ZTREE[p.z]&&!p.raw&&B8['pine-1']&&(!p.art||window.ART&&ART.img[p.art])){const key=[p.z,p.k,p.art||'',p.fl?1:0].join();let im=ZC[key];if(!im){const [c,x]=mk(160,176),G=g,X=camX,Y=camY;g=x;camX=p.c*TS-64;camY=p.y-160;drawProp(Object.assign({},p,{raw:1,apple:0}),0);g=G;camX=X;camY=Y;const z=ZTREE[p.z];x.globalCompositeOperation='source-atop';x.fillStyle='rgba('+z[0]+','+z[1]+')';x.fillRect(0,0,160,176);im=ZC[key]=c;}g.drawImage(im,Math.round(sx-64+Math.sin(t*1.2+p.c*.7)*.6),Math.round(sy-160));return;}
      if(scenery(p,sx,sy,t))return;
      switch(p.f){
        case 'tree':{const sw=Math.sin(t*1.2+p.c*.7)*.6;const ni=p.art&&window.ART&&ART.img[p.art];if(ni){g.drawImage(ni,Math.round(sx+16-48+sw),Math.round(sy+4-112));break;}if(EF[p.k]){const e=EF[p.k];efDraw(e,sx+16+sw,sy+4,p.fl);}else{const s=TR[p.k];g.drawImage(IMG.trees,s[0],s[1],s[2],s[3],Math.round(sx+16-48+sw),Math.round(sy-s[3]+6),s[2],s[3]);}
          if(p.apple){g.fillStyle='#d8301c';for(let n=0;n<5;n++)g.fillRect(Math.round(sx+16-28+hsh(p.c,p.r,n)*56),Math.round(sy-90+hsh(p.r,p.c,n)*50),2,2);}break;}
        case 'img':{const s=p.s,sw=p.sway?Math.round(Math.sin(t*1.6+p.c)*1):0;g.drawImage(IMG[p.im],s[0],s[1],s[2],s[3],Math.round(sx+16-s[2]/2)+sw,Math.round(sy-s[3]+4),s[2],s[3]);break;}
        case 'bush':{if(p.gate&&gateGone(p.c,p.r))break;for(let n=0;n<p.n;n++){const b=p.wall?BUSH[Math.floor(hsh(p.c,p.r,20+n)*10)]:p.b;g.drawImage(IMG.plants,b[0],b[1],32,32,Math.round(sx-6+n*(p.n>2?10:14)+hsh(p.c,p.r,n)*4),Math.round(sy-30+(n%2)*3),32,32);}break;}
        case 'r16':{const s=S16[p.n];if(p.n==='lamp'&&p.c===-15&&p.r===13&&pa('place/landing/lamp')){pd('place/landing/lamp',...foot('place/landing/lamp',-15,13),t,{f:landingLit()&&NK>0?1:0});break;}if(R16)r16(g,p.n,sx+16-s[2]/2,sy-s[3]);break;}
        case 'fence':{g.fillStyle='#4a2e18';g.fillRect(sx,sy-12,32,3);g.fillRect(sx,sy-5,32,3);for(let i=2;i<32;i+=10){g.fillStyle='#3a2212';g.fillRect(sx+i,sy-16,4,16);g.fillStyle='#8a5a32';g.fillRect(sx+i,sy-16,3,14);}g.fillStyle='#a87240';g.fillRect(sx,sy-12,32,1);break;}
        case 'house':{if(P19){building(HOLD[p.c+','+p.r]||'blue',2,sx+16,sy+2,hsh(p.c,p.r,80));break;}cottage(sx+16,sy+2,p.v);chimney(sx+16,sy+2,p.v,hsh(p.c,p.r,80));break;}
        case 'mill':{g.drawImage(IMG.houses,176,0,128,112,Math.round(sx+16-64),Math.round(sy-110),128,112);const cx=sx+16+38,cy=sy-92,a=t*.8;g.strokeStyle='#3a2414';g.lineWidth=3;for(let k=0;k<4;k++){const b=a+k*Math.PI/2;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(b)*30,cy+Math.sin(b)*30);g.stroke();}g.fillStyle='#d8c8a8';for(let k=0;k<4;k++){const b=a+k*Math.PI/2;g.save();g.translate(cx,cy);g.rotate(b);g.fillRect(8,-5,22,6);g.restore();}g.fillStyle='#2a1a10';g.fillRect(cx-2,cy-2,4,4);break;}
        case 'kiln':{g.drawImage(IMG.rocks,64,64,64,32,Math.round(sx-16),Math.round(sy-26),64,32);fire(sx+16,sy-6,t);break;}
        case 'gate':{if(gateGone(p.c,p.r))break;g.drawImage(IMG.props,64,226,32,62,Math.round(sx-14),Math.round(sy-60),32,62);g.drawImage(IMG.props,64,226,32,62,Math.round(sx+14),Math.round(sy-60),32,62);g.fillStyle='#2a2a30';for(let i=4;i<30;i+=5)g.fillRect(sx+i,sy-44,2,40);g.fillStyle='#5a5a66';g.fillRect(sx+2,sy-46,28,3);g.fillRect(sx+2,sy-24,28,2);break;}
      }}
    function efDraw(e,cx,by,flip){const x=Math.round(cx-e[2]/2),y=Math.round(by-e[3]);if(flip){g.save();g.translate(x+e[2],y);g.scale(-1,1);g.drawImage(IMG.emberfall,e[0],e[1],e[2],e[3],0,0,e[2],e[3]);g.restore();}else g.drawImage(IMG.emberfall,e[0],e[1],e[2],e[3],x,y,e[2],e[3]);}
    function cottage(cx,by,flip){efDraw(EF.cd,cx,by,flip);const lit=homesLit()?NK:0;if(lit>0){const a=g.globalAlpha;g.globalAlpha=a*Math.min(1,lit*1.4);efDraw(EF.cn,cx,by,flip);g.globalAlpha=a;}}
    function fire(x,y,t){const f=Math.floor(t*10+x)%5;g.drawImage(IMG.props,f*32,296,32,60,Math.round(x-16),Math.round(y-52),32,60);}
    /* ---- batch 19B (ChatGPT): Emberfall's houses, one sheet px/b19b.png, a row for each building: abandoned, under repair, restored by day, then the same three by night.
       Who lives where (no rule reads this): the five old houses belong to people the village already has; the eight plots of HOMEAT are empty houses until their family
       comes home, and the next one stands in scaffolding as soon as Emberfall has room for it (homeCap). Benna's smithy is cold until the Forge is built.
       CHIM: where the smoke leaves (null: none), LAMP: the work lantern. The watermill is in the sheet and waits for a place by the water (the director). ---- */
    let P19=null;if(!window.NOFX){const i=new Image();i.onload=()=>{P19=i;};i.src=SRC('b19b','px/b19b.png');}
    const HROW={blacksmith:0,inn:1,herbalist:2,carpenter:3,bakery:4,chapel:5,watermill:6,rose:7,thatch:8,blue:9};
    const CHIM={blacksmith:[73,6],inn:[24,9],carpenter:[23,13],bakery:[74,11],watermill:[66,15],rose:[77,3],thatch:[76,12],blue:[21,12]};
    const LAMP={blacksmith:51,inn:53,herbalist:58,carpenter:57,bakery:59,chapel:57,watermill:47,rose:58,thatch:58,blue:57};
    const HOLD={'-3,37':'chapel','-4,40':'herbalist','6,41':'bakery','-7,45':'blue','8,46':'carpenter'},HFAM=['rose','thatch','thatch','rose','blue','rose','rose','thatch']; // the village chapel, Wenna, Pell, a dwelling, Bram; then the families in the order they come home. The house on the square itself, where you rest, is the inn
    const hStage=i=>i<homes()?2:i<homeCap()?1:0;
    const homeOf=m=>m.userData.bk==='forge'?['blacksmith',bld('forge')?2:0]:m.userData.hi===undefined?['inn',2]:[HFAM[m.userData.hi]||'blue',hStage(m.userData.hi)];
    function building(id,st,cx,by,seed){const x=Math.round(cx-48),y=Math.round(by-96),sy=HROW[id]*96,put=k=>g.drawImage(P19,(st+k)*96,sy,96,96,x,y,96,96);put(0);
      const n=st===2&&!homesLit()?0:Math.min(1,1.4*NK);if(n>0){const a=g.globalAlpha;g.globalAlpha=a*n;put(3);g.globalAlpha=a;}
      const c=CHIM[id];if(st===2&&c&&homesLit()&&amb&&!noSmoke&&seed<=.6&&cx>-60&&cx<BW+60){const a=g.globalAlpha;g.globalAlpha=a*(.9-.45*NK);for(const h of STILL?[0]:[0,0,.5,.5])ambDraw('smoke',x+c[0]-16,y+c[1]-44,clock,seed+h);g.globalAlpha=a;}}
    /* its light on the ground at night: windows when lived in, one lantern while they build, nothing in a ruin */
    function houseGlow(id,st,cx,by,k,nk){if(st===2){if(homesLit())glow(lg,cx,by-26,66,'255,180,90',.55*Math.min(1,nk)*k);}else if(st===1)glow(lg,cx-48+LAMP[id],by-24,34,'255,180,90',.6*Math.min(1,nk)*k);}
    /* ---- the hero: LPC sheets, 64 px frames, rows up/left/down/right ---- */
    const H={x:0,y:0,dir:2,walkT:0,act:-1,hurt:0,tip:null,dust:0};window.__PXH=H; // window hook: screenshot scripts turn the hero
    const ACT={ranged:{anim:'shoot',n:13,d:.62},melee:{anim:'slash',n:6,d:.36},magic:{anim:'spellcast',n:7,d:.5}};
    const CLS={melee:'warrior',ranged:'ranger',magic:'mage'},WDEF={melee:'axe',ranged:'bow',magic:'staff'};
    const HERO_SCALE=.8; // the director: at 1.0 the hero looked too big beside the villagers and cottage doors
    const LZ={};function lz(n){let o=LZ[n];if(!o){o=LZ[n]={img:new Image(),ok:false};o.img.onload=()=>{o.ok=true;};o.img.src=SRC(n[0]==='h'?'weapon/'+n.slice(2):n[0]==='b'?'hero/'+n.slice(2).replace(/_/g,'/'):n,'px/'+n+'.png');}return o.ok?o.img:null;}
    /* where the hand is in each frame: with a drawing from the art list, with the male Warrior's own sheets, else the shared table */
    const heroSex=()=>S.look&&S.look.sex==='f'?'f':'m',heroSlot=a=>SLOT('hero/'+S.cls+'/'+heroSex()+'/'+a);
    function handsOf(a){const e=heroSlot(a);return e?e.hands||null:S.cls==='warrior'&&heroSex()==='m'&&B6['warrior-m-'+a]&&B6_HAND[a]||null;}
    /* The hero is a body sheet (px/b_<class>_<sex>_<anim>.png, 64 px frames, rows up/left/down/right) plus ONE drawing of the weapon in
       hand (px/h_<WPN id>.png, pointing straight up). The weapon is posed here in code: where the hand is in each frame, and the angle
       (degrees clockwise from straight up). A new weapon needs only its drawing; until then it borrows its style's: axe, bow, staff. */
    const mir=a=>a.map(([x,y])=>[64-x,y]);
    const SIDE=[[38,47],[34,47],[35,47],[38,47],[41,47],[44,47],[43,47],[40,47],[38,47]],
          FRONT=[[43,46],[43,46],[43,45],[43,44],[43,45],[43,46],[43,47],[43,48],[43,47]];
    const BOWL=[[39,46],[31,44],[23,43],[17,42],[15,35],[15,35],[15,35],[15,35],[15,35],[15,35],[15,35],[15,35],[17,37]],
          CASTL=[[38,46],[25,43],[23,42],[25,43],[20,40],[18,32],[24,42]],
          CASTF=[[43,46],[38,44],[36,43],[44,43],[51,36],[51,30],[44,43]];
    const HAND={walk:[FRONT,SIDE,FRONT,mir(SIDE)],
      slash:[[[43,46],[45,42],[43,42],[42,40],[51,32],[53,36]],[[38,46],[18,46],[19,45],[16,43],[12,34],[13,34]],[[43,46],[39,45],[32,45],[42,45],[51,42],[53,39]],[[26,46],[46,46],[45,45],[48,43],[52,34],[51,34]]],
      shoot:[[[43,46],[40,42],[34,36],...Array(10).fill([32,34])],BOWL,[[43,46],[38,44],[32,43],...Array(10).fill([30,43])],mir(BOWL)],
      spellcast:[CASTF,CASTL,CASTF,mir(CASTL)]};
    const REST={melee:[28,38,28,-38],ranged:[14,18,14,-18],magic:[6,14,6,-14]};
    const SWING={melee:[[10,-55,-40,0,55,85],[-10,-135,-112,-85,-38,-12],[20,-115,-155,160,112,62],[10,135,112,85,38,12]],
      ranged:[[14,60,90,90,90,90,90,90,90,90,90,90,90],Array(13).fill(0),[14,-50,-90,-90,-90,-90,-90,-90,-90,-90,-90,-90,-90],Array(13).fill(0)],
      magic:[[6,0,-8,14,28,14,6],[14,-8,-16,-22,-48,-12,-10],[6,-10,-14,16,34,16,6],[-14,8,16,22,48,12,10]]};
    const GRIP={axe:.8,felling:.8,hammer:.8,maul:.78,bow:.5,recurve:.5,longbow:.5,sling:.1,wand:.72,kilnrod:.72,rainwand:.72,staff:.66};
    const GLOW={wand:'255,150,60',kilnrod:'255,110,40',rainwand:'110,185,255',staff:'prism'};
    const turn=(a,b,u)=>a+(((b-a+540)%360)-180)*u;
    function weapon(st){const id=S.wield&&S.wield[st],own=id&&WPN[id]&&WPN[id].style===st?id:WDEF[st],im=lz('h_'+own);
      return im?{id:own,im}:{id:WDEF[st],im:lz('h_'+WDEF[st])};}
    /* hand and angle at animation position p (whole frames; the fraction turns the weapon smoothly between them) */
    function pose(st,anim,row,p){const hands=(handsOf(anim)||HAND[anim])[row],i=Math.max(0,Math.min(hands.length-1,p|0)),j=Math.min(hands.length-1,i+1),u=Math.max(0,Math.min(1,p-i));
      const A=anim==='walk'?null:SWING[st][row];return {x:hands[i][0],y:hands[i][1],a:A?turn(A[i],A[j],u):REST[st][row]};}
    function held(W,P,ox,oy,flip,k){const g_=GRIP[W.id]||.7,len=W.im.height,a=P.a*Math.PI/180,x=ox+P.x*k,y=oy+P.y*k;
      g.save();g.translate(x,y);g.rotate(a);g.scale(flip?-k:k,k);g.drawImage(W.im,-W.im.width/2,-len*g_);g.restore();
      return {x:x+Math.sin(a)*len*g_*k,y:y-Math.cos(a)*len*g_*k};}
    function trail(st,row,p,ox,oy,k,len){const pts=[];for(let q=Math.max(1,p-1.6);q<=p;q+=.2){const P=pose(st,'slash',row,q),a=P.a*Math.PI/180;pts.push([ox+(P.x+Math.sin(a)*len)*k,oy+(P.y-Math.cos(a)*len)*k]);}
      g.lineCap='round';for(let i=1;i<pts.length;i++){const u=i/pts.length;g.strokeStyle=`rgba(255,244,214,${(u*.7).toFixed(2)})`;g.lineWidth=1+u*3;g.beginPath();g.moveTo(pts[i-1][0],pts[i-1][1]);g.lineTo(pts[i][0],pts[i][1]);g.stroke();}g.lineWidth=1;g.lineCap='butt';}
    function nock(x,y,row){const v=[[0,-1],[-1,0],[0,1],[1,0]][row];g.fillStyle='#6b4a2a';for(let i=-4;i<9;i++)g.fillRect(Math.round(x+v[0]*i),Math.round(y+v[1]*i),1,1);
      g.fillStyle='#e8e8f0';g.fillRect(Math.round(x+v[0]*9-1),Math.round(y+v[1]*9-1),3,3);}
    /* batch 25B: Vanish, Flame cut and Three seals each have a picture sequence of their own, weapon and smoke, fire or arrows included: 8 frames of 128 x 128, played once.
       Vanish: gone at frame 3, and there again behind the foe; the other two strike at frames 4 and 5 */
    const SIG={n:null,t:0,look:null},SIGMS={vanish:82,flame:84,seals:84};
    function sigStart(n){const l=look25();if(!l||!sheet25('b')||{vanish:'rogue',flame:'battlemage',seals:'sentinel'}[n]!==l)return;SIG.n=n;SIG.t=0;SIG.look=l;H.act=-1;const F=foeMesh&&foeMesh();if(F)sigFace(F);}
    function sigFace(F){const dx=F.userData.base.x*TS-H.x,dy=(F.userData.base.z+.1)*TS-H.y;H.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?1:3):(dy<0?0:2);}
    function sigDraw(sx,sy,dt,hu,ghost){if(!SIG.n)return false;if(hu.die>0){SIG.n=null;return false;}const im=sheet25('b'),R=B25['hero/'+SIG.look+'/'+sex25()+'/sig'],f=Math.floor(SIG.t*1000/SIGMS[SIG.n]);if(f>7||!im||!R){SIG.n=null;H.act=-1;return false;}
      if(!ghost)SIG.t+=dt;const k=HERO_SCALE,x=Math.round(sx-64*k),y=Math.round(sy-90*k),z=Math.round(128*k);g.drawImage(im,R[0]+f*128,R[1]+H.dir*128,128,128,x,y,z,z);
      if(!ghost){if(H.hurt>0){tint(im,R[0]+f*128,R[1]+H.dir*128,128,'#ff3a2a');g.globalAlpha=Math.min(1,H.hurt*2);g.drawImage(tc,0,0,128,128,x,y,z,z);g.globalAlpha=1;}H.hurt=Math.max(0,H.hurt-dt);H.tip=null;}return true;}
    function heroDraw(t,dt,hu,ghost){const st=S.style||'melee';let sx=H.x-camX,sy=H.y-camY;if(ghost)dt=0;
      if(!ghost){g.fillStyle='rgba(16,8,12,.4)';g.beginPath();g.ellipse(sx,sy,11,4,0,0,7);g.fill();}
      if(smoked()&&!(hu.die>0))return; // batch 26: the smoke covers him
      if(sigDraw(sx,sy,dt,hu,ghost))return;
      const cls=['warrior','ranger','mage'].includes(S.cls)?S.cls:CLS[st],sex=S.look&&S.look.sex==='f'?'f':'m';
      let anim='walk',fr=0,p=0,row=H.dir;
      if(hu.die>0){anim='hurt';fr=Math.min(5,Math.floor(hu.die*8));row=0;}
      else if(H.act>=0){const A=ACT[st];anim=A.anim;p=Math.min(A.n-.01,H.act/A.d*A.n);fr=p|0;
        if(st==='melee'){const lunge=Math.sin(Math.PI*Math.min(1,H.act/A.d))*5,v=[[0,-1],[-1,0],[0,1],[1,0]][row];sx+=v[0]*lunge;sy+=v[1]*lunge;}
        H.act+=dt;if(H.act>=A.d&&!ghost)H.act=-1;}
      else{fr=H.walkT>0?1+Math.floor(t*11)%8:0;p=fr;
        if(!ghost&&H.walkT>0&&(H.dust-=dt)<=0){H.dust=.16;ps.push({x:H.x+(Math.random()-.5)*8,y:H.y,vx:(Math.random()-.5)*14,vy:-12,c:'#c8ac84',life:.35,age:0,s:2});}}
      const l25=look25(),mix=l25&&sheet25('b')?B25['hero/'+l25+'/'+sex+'/'+anim]:null,bx=mix?mix[0]:0,by=mix?mix[1]:0;
      const own=!mix&&cls==='warrior'&&sex==='m'&&!heroSlot(anim)&&B6['warrior-m-'+anim],hands_=mix?HANDS25[anim]:handsOf(anim);
      const body=mix?sheet25('b'):own||lz('b_'+cls+'_'+sex+'_'+anim);if(!body)return;
      const k=HERO_SCALE,ox=sx-32*k,oy=sy-58*k,W=anim==='hurt'?null:weapon(st),P=W&&W.im&&pose(st,anim,row,p);
      let behind_=row===0;if(P&&hands_){const h=hands_[row],a=h[Math.max(0,Math.min(h.length-1,p|0))];P.x=a[0];P.y=a[1];behind_=!!a[2];}
      const flip=W&&(st==='ranged'?row===3:row===1),behind=behind_;let tip=null;
      if(P&&behind)tip=held(W,P,ox,oy,flip,k);
      g.drawImage(body,bx+fr*64,by+(anim==='hurt'?0:row)*64,64,64,Math.round(ox),Math.round(oy),Math.round(64*k),Math.round(64*k));
      if(!ghost&&(hu.white>0||H.hurt>0)){tint(body,bx+fr*64,by+(anim==='hurt'?0:row)*64,64,H.hurt>0?'#ff3a2a':'#ffffff');g.globalAlpha=Math.min(1,Math.max(hu.white,H.hurt*2));g.drawImage(tc,0,0,64,64,Math.round(ox),Math.round(oy),Math.round(64*k),Math.round(64*k));g.globalAlpha=1;}
      if(P&&!behind)tip=held(W,P,ox,oy,flip,k);
      if(ghost)return;
      H.hurt=Math.max(0,H.hurt-dt);H.tip=null;
      if(anim==='slash'&&p>=1&&W.im)trail(st,row,p,ox,oy,k,W.im.height*(GRIP[W.id]||.7));
      if(anim==='shoot'&&P&&W.id!=='sling'&&fr>=4&&fr<=8)nock(ox+P.x*k,oy+P.y*k,row);
      const c=tip&&GLOW[W.id];if(c){const col=c==='prism'?['140,210,240','220,132,230','255,255,255'][Math.floor(t*3)%3]:c,cast=anim==='spellcast';
        H.tip={x:tip.x+camX,y:tip.y+camY,col};g.globalCompositeOperation='lighter';glow(g,tip.x,tip.y,(cast?16:7)+Math.sin(t*9),col,cast?.9:.55);g.globalCompositeOperation='source-over';
        if(Math.random()<dt*(cast?30:3))ps.push({x:H.tip.x,y:H.tip.y,vx:(Math.random()-.5)*26,vy:-22,c:'rgb('+col+')',life:.45,age:0,s:1});}}
    function tint(img,sx,sy,sz,col){tx.clearRect(0,0,192,192);tx.globalCompositeOperation='source-over';tx.drawImage(img,sx,sy,sz,sz,0,0,sz,sz);tx.globalCompositeOperation='source-in';tx.fillStyle=col;tx.fillRect(0,0,sz,sz);tx.globalCompositeOperation='source-over';}
    /* ---- every other figure: the 3D view's cards, drawn flat at their place ---- */
    // v0.50 (readable play): in a fight on the map, any other figure standing over the foe (Vessa's tall figure by Emberfall hid the monster you fight) is drawn faint
    function near(m,F){const a=m.userData.base,b=F.userData.base;return Math.abs(a.x-b.x)<1.6&&a.z-b.z>-.5&&a.z-b.z<2.6;}
    function cardDraw(m,yRef,ghost){const u=m.userData,im=m.material.map&&m.material.map.image;if(!im)return;const ga=g.globalAlpha;
      if(u.mk&&LANDMARK[u.mk]&&stand(LANDMARK[u.mk],u.base.x*TS-camX,(u.base.z+.1)*TS-camY))return;
      if(u.kind==='oruun'&&body19()){oruunDraw(m,ghost);return;}const n19=small19(m);if(n19>=0){smallDraw(m,n19);return;} // batches 19 and 19A
      const sz=u.size,k=sz>=2.2?2:sz>=1.45?1.5:1,w=im.art||32*k,h=w*Math.max(.04,m.scale.y),flip=m.scale.x<0; // im.art: ChatGPT art
      const x=m.position.x*TS-camX,y=(u.base.z+.1)*TS-camY,lift=Math.max(0,(m.position.y-u.base.y))*TS;
      if(!ghost&&m.userData.sh&&m.userData.sh.visible){g.fillStyle='rgba(16,8,12,.35)';g.beginPath();g.ellipse(u.base.x*TS-camX,y,w*.32,3.5,0,0,7);g.fill();}
      g.save();g.translate(Math.round(x),Math.round(y-lift));if(flip)g.scale(-1,1);if(m.rotation.z)g.rotate(-m.rotation.z*(flip?-1:1));
      if(m.material.transparent&&m.material.opacity<1)g.globalAlpha=ga*m.material.opacity;
      if(im.npc){const d=m.userData,now=clock;let mx=m.position.x-(d.lx??m.position.x),mz=m.position.z-(d.lz??m.position.z);d.lx=m.position.x;d.lz=m.position.z;
        if(Math.hypot(mx,mz)>.004){d.dir=Math.abs(mx)>Math.abs(mz)?(mx<0?1:3):(mz<0?0:2);d.mv=now+.18;}
        else if(!(d.mv>now)){const dx=H.x-u.base.x*TS,dy=H.y-(u.base.z+.1)*TS;d.dir=Math.hypot(dx,dy)<TS*1.7&&Math.hypot(dx,dy)>4?(Math.abs(dx)>Math.abs(dy)?(dx<0?1:3):(dy<0?0:2)):2;}
        const bob=d.mv>now&&Math.floor(now*7)%2?1:0;if(flip)g.scale(-1,1);
        const still_=!(d.mv>now)&&im.idle,walk_=d.mv>now&&im.walk,sheet=still_?im.idle:walk_?im.walk:im.npc,sx=still_?idleCol(now+(m.id*.377)%2.88)*64:walk_?(1+Math.floor(now/.125+m.id)%8)*64:0,sy=(d.dir??2)*64; // batch 05: each on their own beat
        g.drawImage(sheet,sx,sy,64,64,-32,-60-(walk_?0:bob),64,64);
        if(!ghost&&u.white>0){tint(sheet,sx,sy,64,'#ffffff');g.globalAlpha=.9;g.drawImage(tc,0,0,64,64,-32,-60-(walk_?0:bob),64,64);}
        g.restore();g.globalAlpha=ga;return;}
      const af=animFrame(m),strip=im.frames,src=af?af.img:strip||im,sw=af?af.cell:strip?64:im.width,sh=af?af.cell:strip?64:im.height,sx=af?af.i*af.cell:strip?(Math.floor(clock/.12+m.id%4)%4)*64:0; // 120 ms a frame, each moth on its own beat
      g.drawImage(src,sx,0,sw,sh,-w/2,-h,w,h);
      const c=m.material.color;if(!ghost&&(c.g<.95||u.white>0)){tint(src,sx,0,sw,u.white>0?'#ffffff':'#ff3020');g.globalAlpha=u.white>0?.9:Math.min(.8,1-c.g);g.drawImage(tc,0,0,sw,sh,-w/2,-h,w,h);}
      g.restore();g.globalAlpha=ga;}
    function beaconDraw(i,m,t){const x=m.position.x*TS-camX,y=(m.userData.base.z+.1)*TS-camY,lit=!!(S.lit&&S.lit[i]);
      const basin=window.ART&&ART.img.basin;if(basin)g.drawImage(basin,Math.round(x-20),Math.round(y+2-46));else efDraw(EF.eb,x,y+2,false);
      if(lit){const f=Math.floor(t*9+i)%4,e=EF.ef;g.drawImage(IMG.emberfall,e[0]+f*24,e[1],24,36,Math.round(x-12),Math.round(y-36-26-(basin?12:0)),24,36);}} // ChatGPT art: foot 38 px above the base, in the bowl
    function houseCard(m){if(P19){const [id,st]=homeOf(m);building(id,st,m.position.x*TS-camX,(m.userData.base.z+.1)*TS-camY+4,hsh(Math.round(m.userData.base.x),Math.round(m.userData.base.z),80));return;}
      const x=m.position.x*TS-camX,y=(m.userData.base.z+.1)*TS-camY;const fl=hsh(Math.round(m.userData.base.x),Math.round(m.userData.base.z),5)<.5;cottage(x,y+4,fl);chimney(x,y+4,fl,hsh(Math.round(m.userData.base.x),Math.round(m.userData.base.z),80));}
    /* ---- fight effects (same events as the 3D view: run(f)) ---- */
    let ps=[],projs=[],arcs=[],shake=0,flash=0,rings=[],charge=0,pinT=0; // v0.40: rings = shock rings on the ground (the Warrior's Heavy), charge = its wind-up glow
    const COL={arrow:['#e8e0d0','#8a5a2a'],stone:['#8a8680','#c8c4bc'],fire:['#fff0a0','#ffb040','#ff6a20','#c02a10'],water:['#7fc8d8','#cfe4f0','#5a96cc'],air:['#ffffff','#c8e8ff','#fff6c0'],earth:['#a89878','#7a6a52'],silk:['#f0f0e8','#d8d8d0'],dream:['#dc84e6','#ff8af0','#ffffff'],prism:['#8ad0f0','#dc84e6','#ffffff'],magic:['#fff0a0','#ffb040','#ff6a20']};
    function burst(x,y,n,cols,sp){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=sp*(.4+Math.random()*.8);ps.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-sp*.3,c:cols[i%cols.length],life:.3+Math.random()*.4,age:0,s:Math.random()<.3?2:1});}}
    /* ---- v0.58, batch 13 (ChatGPT): 45 drawn fight effects in one sheet, px/fx13.png (packed by tools/fxatlas.py from art/source/batch-13).
       id: [x, y, frame width, height, frames, ms a frame, anchor x, anchor y]. If the sheet does not load, the older sparks and rings stay. ---- */
    const FX13={"burst":[0,0,176,96,8,68,88,48],"storm":[0,96,64,96,8,48,32,69],"burn":[512,96,64,64,8,70,32,32],"crack":[0,192,64,64,8,70,32,32],"douse":[512,192,64,64,8,70,32,32],"echo":[0,256,64,64,8,70,32,32],"frenzy":[512,256,64,64,8,70,32,32],"rootdrag":[0,320,64,64,8,70,32,47],"shatter":[512,320,64,64,8,70,32,32],"sleep":[0,384,64,64,8,70,32,32],"stun":[512,384,64,64,8,70,32,32],"woven":[0,448,64,64,8,70,32,47],"burstup":[512,448,64,64,6,56,32,50],"heavyup":[896,448,64,64,6,62,32,50],"pinup":[0,512,64,64,6,50,32,50],"darts":[384,512,64,48,6,56,32,24],"miss":[768,512,64,48,6,56,32,24],"perch":[0,576,64,48,6,56,32,24],"shadowstep":[384,576,64,48,6,56,32,24],"stagger":[768,576,64,48,6,56,32,24],"aim":[0,624,48,48,6,75,24,24],"bare":[288,624,48,48,6,75,24,24],"block":[576,624,48,48,6,46,24,24],"burst-splash":[864,624,48,48,6,66,24,29],"colours":[0,672,48,48,6,65,24,24],"cut":[288,672,48,48,6,65,24,24],"forge":[576,672,48,48,6,75,24,24],"guard":[864,672,48,48,6,75,24,24],"guardbreak":[0,720,48,48,6,75,24,24],"heal":[288,720,48,48,6,75,24,24],"held":[576,720,48,48,6,75,24,24],"mirror":[864,720,48,48,6,75,24,24],"opening":[0,768,48,48,6,75,24,24],"plant":[288,768,48,48,6,75,24,24],"shield":[576,768,48,48,6,75,24,24],"sigil":[864,768,48,48,6,75,24,24],"stand":[0,816,48,48,6,75,24,24],"thorns":[288,816,48,48,6,75,24,24],"web":[576,816,48,48,6,75,24,24],"pinned":[864,816,64,40,6,65,32,23],"foresee":[0,864,48,32,8,90,24,16],"offbal":[384,864,56,32,5,50,28,16],"pin":[664,864,32,32,1,0,16,32],"reels":[696,864,48,24,8,85,24,12],"burst-preview":[1080,864,40,24,8,125,20,12]};
    let fx13=null,strips=[];if(!window.NOFX){const i=new Image();i.onload=()=>{fx13=i;};i.src=SRC('fx13','px/fx13.png');}
    const FLANK=['guard','block','guardbreak','heal','web','thorns','plant','stand','shield','aim','opening','mirror','sigil','forge','bare','held','cut','colours'],OVER=['reels','foresee','stun','sleep'],FEET=['heavyup','pinup','burstup','pinned','offbal','storm'];
    function strip13(id,x,y,o){if(fx13&&FX13[id])strips.push(Object.assign({id,x,y,t:0},o||{}));}
    function foeTall(){if(body19())return 160;const F=foeMesh(),im=F&&F.material.map&&F.material.map.image,z=F?F.userData.size:1;return im&&im.art||32*(z>=2.2?2:z>=1.45?1.5:1);}
    function ev13(f){const id=f.type==='mark'?f.val:f.type;if(!fx13||!FX13[id]||id==='pin'||id==='heal'&&f.val===0)return;
      const F=fpos(),me=f.who!=='foe',tall=me?52:foeTall(),x=me?H.x:F[0],y=me?H.y:F[1],side=(F[0]>=H.x?1:-1)*(me?1:-1);
      if(id==='burst'){strip13(id,F[0],F[1]-4);for(const [c,r] of f.at||[])strip13('burst-splash',(c+.5)*TS,(r+.6)*TS,{t:-.12});return;}
      if(['shatter','woven','rootdrag'].includes(id)&&Array.isArray(f.val)){strip13(id,(f.val[0]+.5)*TS,(f.val[1]+(id==='shatter'?.3:.9))*TS);return;}
      if(FLANK.includes(id))strip13(id,x+side*(me?21:Math.min(34,tall*.36)),y-tall*.62,{w:f.who});
      else if(OVER.includes(id))strip13(id,x,y-tall+(me?-4:8),{w:f.who});
      else if(FEET.includes(id))strip13(id,x,y,{w:f.who});
      else strip13(id,x,y-tall*.5,{w:f.who});}
    function draw13(dt,under){if(!fx13)return; // rings on the ground go under the figures, everything else over them
      for(const e of strips){const A=FX13[e.id],low=['burst-splash','offbal','pinned'].includes(e.id);if(low!==under)continue;e.t+=dt;if(e.t<0)continue;
        const i=Math.floor(e.t*1000/A[5]);if(i>=A[4]){e.done=true;continue;}
        g.drawImage(fx13,A[0]+i*A[2],A[1],A[2],A[3],Math.round(e.x-camX-A[6]),Math.round(e.y-camY-A[7]),A[2],A[3]);}
      if(!under)strips=strips.filter(e=>!e.done);}
    /* ---- v0.99, batch 26 (ChatGPT): the twelve spells. B26 (art26.js) names each strip and its anchor. Anchor 64,90 stands on the ground of the
       tile. What stays on the ground (meteor's mark, circle, arrows, trap) is read from the fight itself, so it goes when the rule goes. ---- */
    let sp26=[],mk26=null;const SP26={whirl:'whirlwind',boltarrow:'stormarrow'},SND26={whirl:'w_melee',warcry:'calls',firewave:'reedfire',burnblade:'kindle',meteor:'coalhiss',chain:'storm',boltarrow:'storm',arrowrain:'darts',beartrap:'pillarcrack',knives:'darts',smoke:'dust',circle:'shimmer'},LOW26=['circle','warcry','beartrap'];
    function sp26Add(v){const [n,c,r,c2,r2]=v;if(n==='mark'){mk26={c,r,t:0};sfx('burstup');return;}sfx(SND26[n]);sp26.push({n,t:0,c,r,x:(c+.5)*TS,y:(r+.6)*TS,to:c2===undefined?null:[(c2+.5)*TS,(r2+.6)*TS]});}
    const at26=(slot,f,x,y)=>{const im=sheet26(),R=B26[slot];if(im&&R)g.drawImage(im,R[0]+f*R[2],R[1],R[2],R[3],Math.round(x-camX-R[6]),Math.round(y-camY-R[7]),R[2],R[3]);};
    const fr26=e=>Math.floor(e.t/.08);
    function ground26(t){const c=S.c;if(!c||!sheet26())return;const lp=(slot,q)=>at26(slot,STILL?0:Math.floor(t*1000/B26[slot][5])%4,(q.c+.5)*TS,(q.r+.5)*TS),run=n=>sp26.some(e=>e.n===n);
      if(mk26){if(sp26.some(e=>e.n==='meteor'&&fr26(e)>=4)||(mk26.t+=1/60)>6)mk26=null;else lp('ground/meteor-mark',mk26);} // from the call until it strikes
      if(c.circ&&!run('circle'))lp('ground/circle',c.circ);if(c.rain&&!run('arrowrain'))at26('ground/arrows',0,(c.rain.c+.5)*TS,(c.rain.r+.5)*TS);if(c.trap)at26('ground/beartrap',0,(c.trap.c+.5)*TS,(c.trap.r+.5)*TS);}
    function draw26(dt,under){for(const e of sp26){if(LOW26.includes(e.n)!==under)continue;e.t+=dt;const f=STILL?4:fr26(e),slot='fx/'+(SP26[e.n]||e.n);if(e.to?e.t>.3:STILL?e.t>.64:f>7){e.done=true;continue;}
        if(e.to){const k=Math.min(1,e.t/.24),x=e.x+(e.to[0]-e.x)*k,y=e.y+(e.to[1]-e.y)*k-26,im=sheet26(),R=B26[slot];if(im){g.save();g.translate(Math.round(x-camX),Math.round(y-camY));g.rotate(Math.atan2(e.to[1]-e.y,e.to[0]-e.x));g.drawImage(im,R[0]+Math.min(7,f)*128,R[1],128,128,-64,-90,128,128);g.restore();}}
        else at26(slot,f,e.x,e.y);}
      sp26=sp26.filter(e=>!e.done);}
    const smoked=()=>sp26.some(e=>e.n==='smoke'&&fr26(e)>=3&&fr26(e)<=6);
    function pinMark(a){g.globalAlpha=a;const F=fpos(),x=Math.round(F[0]-camX+9),y=Math.round(F[1]-camY+2),im=window.ART&&ART.img['slot:fx/pin'];if(fx13&&!im){const A=FX13.pin;g.drawImage(fx13,A[0],A[1],A[2],A[3],x-A[6],y-A[7],A[2],A[3]);g.globalAlpha=1;return;} // art slot fx/pin (at most 32x32, foot of the shaft at the bottom middle)
      if(im){g.drawImage(im,x-(im.width>>1),y-im.height);g.globalAlpha=1;return;}
      const cx=x-9,pu=.5+.5*Math.sin(clock*8);g.strokeStyle=`rgba(154,224,112,${(.55+.45*pu).toFixed(2)})`;g.lineWidth=2;g.beginPath();g.ellipse(cx,y-1,15+pu*2,6+pu,0,0,7);g.stroke(); // a green ring round its feet: it cannot step
      g.fillStyle='rgba(20,14,8,.6)';g.beginPath();g.ellipse(x,y,7,3,0,0,7);g.fill();
      g.strokeStyle='#2a1c10';g.lineWidth=4;g.beginPath();g.moveTo(x,y);g.lineTo(x+10,y-22);g.stroke();g.strokeStyle='#d8b878';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x+10,y-22);g.stroke();
      g.fillStyle='#f0e8d8';g.fillRect(x+7,y-27,3,6);g.fillRect(x+11,y-26,3,6);g.fillStyle='#9ae070';g.fillRect(x+9,y-22,2,3);g.lineWidth=1;g.globalAlpha=1;}
    function fpos(){const F=foeMesh();return F?[F.userData.base.x*TS,(F.userData.base.z+.1)*TS,F.userData.size]:[H.x,H.y,1];}
    /* v0.61: Oruun's weaves on the floor. The demigods themselves are never shown here (the director, 23 Dec) */
    let bolts=[];
    function drawWeave(t,dt){const o=S.c&&S.c.omen;
      if(!o||o.k!=='god')return;
      for(const p of o.parts){const pool=(p.k==='flood'||p.k==='spill')&&featOf('hob','pool');
        if(p.k==='lull'){for(const q of p.quiet||[]){if(featOf('oruun','quiet-star')){g.globalCompositeOperation='lighter';glow(g,q[0]*TS+16-camX,q[1]*TS+16-camY,24,'255,220,130',.35);g.globalCompositeOperation='source-over';dreamTile('quiet-star',q[0]*TS-camX,q[1]*TS-camY,t,q[0]);continue;}const x=q[0]*TS+16-camX,y=q[1]*TS+17-camY,pu=.6+.4*Math.sin(t*4+q[0]);g.globalCompositeOperation='lighter';glow(g,x,y,26,'255,230,150',.5*pu+.2);g.globalCompositeOperation='source-over';g.fillStyle='#fff4c0';for(const [a,b,w,h] of [[-1,-9,2,18],[-9,-1,18,2],[-4,-4,8,8]])g.fillRect(Math.round(x+a),Math.round(y+b),w,h);}continue;}
        if((p.k==='bell'||p.k==='echo')&&featOf('oruun','bell-shadow')){for(const q of p.t)dreamTile('bell-shadow',q[0]*TS-camX,q[1]*TS-camY,t,0);continue;}
        if(p.k==='bell'||p.k==='echo'){const x=(p.at[0]+.5)*TS-camX,y=(p.at[1]+.6)*TS-camY,r=30+6*Math.sin(t*6);g.fillStyle='rgba(6,2,12,.45)';g.beginPath();g.ellipse(x,y,r,r*.55,0,0,7);g.fill();g.strokeStyle=p.k==='echo'?'rgba(232,216,255,.8)':'rgba(255,210,110,.8)';g.lineWidth=1;g.stroke();continue;}
        const gx=p.k==='glass'&&featOf('oruun','glass-crack')?[p.at[0],2*S.c.ax-p.at[0],p.at[1],2*S.c.az-p.at[1]]:null;
        for(const q of p.t){const x=q[0]*TS-camX,y=q[1]*TS-camY;
          if((p.k==='flood'||p.k==='spill')&&dreamTile('dream-water',x,y,t,q[0]+q[1]*3))continue;
          if(gx){if(q[1]===gx[2]||q[1]===gx[3])dreamTile('glass-crack',x,y,t,0);if(q[0]===gx[0]||q[0]===gx[1])dreamTile('glass-crack',x,y,t,0,true);continue;} // along the row, turned for the column
          if(pool){g.globalAlpha=.8;g.drawImage(pool.i,(STILL?0:Math.floor(t*1000/pool.ms+q[0])%Math.max(1,Math.floor(pool.i.width/32)))*32,0,32,pool.i.height,Math.round(x),Math.round(y+32-pool.i.height),32,pool.i.height);g.globalAlpha=1;
            if(!STILL&&hsh(q[0],q[1],Math.floor(t*7))>.8){g.fillStyle='#e8fbff';g.fillRect(Math.round(x+6+hsh(q[0],q[1],Math.floor(t*7)+1)*20),Math.round(y+8+hsh(q[1],q[0],Math.floor(t*7))*16),3,1);}}
          else{const pu=.55+.45*Math.sin(t*6+q[0]+q[1]);for(let i=0;i<8;i++){const a=hsh(q[0]*9+i,q[1],5)*8-4,b=hsh(q[0],q[1]*9+i,6)*8-4;g.fillStyle='#120604';g.fillRect(Math.round(x+i*4),Math.round(y+15+a),5,3);g.fillRect(Math.round(x+15+b),Math.round(y+i*4),3,5);g.fillStyle=`rgba(255,150,50,${pu.toFixed(2)})`;g.fillRect(Math.round(x+i*4),Math.round(y+16+a),4,1);g.fillRect(Math.round(x+16+b),Math.round(y+i*4),1,4);}}}}}
    /* v0.65: the ghostly bell and the lightning of the last fight, each played once with its foot on the tile. Reduced motion: one still picture */
    let onces=[];const onceArt=n=>SA['fx/'+n];
    const playOnce=(n,c,r,wait)=>{if(!onceArt(n))return false;onces.push({n,x:(c+.5)*TS,y:(r+1)*TS-5,t:-(wait||0)});return true;};
    function drawOnce(dt){for(const o of onces){o.t+=dt;const im=onceArt(o.n),e=SLOT('fx/'+o.n),h=im.height,w=64,n=Math.floor(im.width/w),ms=(e&&e.ms||80)/1000;o.end=o.t>=n*ms;if(o.t<0||o.end)continue;const i=STILL?1:Math.floor(o.t/ms);
        g.drawImage(im,i*w,0,w,h,Math.round(o.x-camX-w/2),Math.round(o.y-camY-h),w,h);}onces=onces.filter(o=>!o.end);}
    function drawBolts(dt){drawOnce(dt);if(!bolts.length)return;g.globalCompositeOperation='lighter';for(const b of bolts){b.t+=dt/.5;if(b.t<0||b.t>=1||Math.floor(b.t*9)%3===2)continue;const x=b.x-camX,y=b.y-camY;let px=x+(hsh(b.x,b.y,1)-.5)*30,py=y-170;g.strokeStyle=`rgba(190,235,255,${(1-b.t).toFixed(2)})`;g.lineWidth=3;g.beginPath();g.moveTo(px,py);for(let i=1;i<=8;i++){px=i===8?x:x+(hsh(b.x+i,b.y,Math.floor(b.t*9))-.5)*26;py=y-170+i*21.2;g.lineTo(px,py);}g.stroke();g.strokeStyle='#fff';g.lineWidth=1;g.stroke();glow(g,x,y,26,'170,225,255',(1-b.t));}
      g.globalCompositeOperation='source-over';g.lineWidth=1;bolts=bolts.filter(b=>b.t<1);}
    function ev(f){if(!on)return;const F=fpos();ev13(f);if(f.type==='mark'&&f.who==='hero'&&SIGMS[f.val])sigStart(f.val);
      if(f.type==='omenfall'&&f.val[2]==='reeds'&&amb)projs.push({k:'firearrow',x0:F[0],y0:F[1]-F[2]*20,x1:(f.val[0]+.5)*TS,y1:(f.val[1]+.5)*TS,t:0,d:.26}); // v0.66: Corve's own drawn fire arrow
      if(f.type==='meteor'){shake=Math.max(shake,11);flash=Math.max(flash,.3);sfx('boom');burst((f.val[0]+.5)*TS,(f.val[1]+.6)*TS-8,34,['#fff6c0','#ffb040','#e0502a','#7a5a42'],150);} // it lands
      if(f.type==='spell')sp26Add(f.val);
      if(f.type==='weavefall'){const k=f.val.k;shake=Math.max(shake,k==='lull'?5:11);flash=Math.max(flash,k==='flood'||k==='spill'?.4:.2);if((k==='flood'||k==='spill')&&onceArt('dream-bolt'))(k==='flood'&&f.val.from||f.val.t.filter((_,i)=>i%4===0)).slice(0,6).forEach((p,i)=>playOnce('dream-bolt',p[0],p[1],i*.07));else if(k==='flood'||k==='spill')f.val.t.forEach((p,i)=>{if(i%2===0)bolts.push({x:(p[0]+.5)*TS,y:(p[1]+.6)*TS,t:-(i%5)*.12});});
        else if(k==='bell'||k==='echo'){playOnce('dream-bell',f.val.at[0],f.val.at[1]);const x=(f.val.at[0]+.5)*TS,y=(f.val.at[1]+.6)*TS;rings.push({x,y,t:-.4,d:.55,r:60,col:k==='echo'?'232,216,255':'255,210,110'});rings.push({x,y,t:-.6,d:.55,r:38,col:'255,255,255'});}
        else if(k==='lull')rings.push({x:F[0],y:F[1],t:0,d:.9,r:230,col:'220,132,230'});}
      if(f.who==='hero'&&(f.type==='windup'||f.type==='lunge')&&H.act<0){H.act=0;const dx=F[0]-H.x,dy=F[1]-H.y;H.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?1:3):(dy<0?0:2);}
      if(f.type==='shoot'&&!FX8.shot(f.val,f.who)){const me=f.who==='hero',a=me?[H.x,H.y-30]:[F[0],F[1]-F[2]*20],b=me?[F[0],F[1]-F[2]*18]:[H.x,H.y-26];projs.push({k:f.val,x0:a[0],y0:a[1],x1:b[0],y1:b[1],t:0,d:f.val==='arrow'||f.val==='stone'?.16:.26});}
      if(f.type==='slash'&&!FX8.has('slash')){const me=f.who==='hero';const tg=me?[F[0],F[1]-F[2]*16]:[H.x,H.y-24];arcs.push({x:tg[0],y:tg[1],t:0,dir:me?(H.x<F[0]?1:-1):(F[0]<H.x?1:-1)});}
      if(f.type==='hit'){const me=f.who==='hero';if(me){H.hurt=.35;shake=Math.max(shake,5);if(!FX8.has('hit-sparks'))burst(H.x,H.y-26,16,['#ff6a50','#ffffff','#ffb0a0'],70);}else{const big=f.val/Math.max(1,f.fmax||1)>=.18||!!f.tag;shake=Math.max(shake,big?6:3);if(!FX8.has('hit-sparks'))burst(F[0],F[1]-F[2]*16,big?34:20,COL[S.style==='magic'?'fire':S.style==='ranged'?'arrow':'air'],big?110:80);}}
      if(f.type==='mark'){const me=f.who==='hero',x=me?H.x:F[0],y=me?H.y:F[1]; // v0.40: the Warrior's Heavy, read on the pixel map
        if(f.val==='heavyup'){charge=.6;if(!fx13)for(let i=0;i<22;i++){const a=i/22*6.28;ps.push({x:x+Math.cos(a)*26,y:y-14+Math.sin(a)*12,vx:-Math.cos(a)*40,vy:-Math.sin(a)*20,c:['#ffd070','#ffb040','#fff6c0'][i%3],life:.5,age:0,s:2});}}
        else if(f.val==='pinup'){if(!fx13)for(let i=0;i<12;i++){const a=i/12*6.28;ps.push({x:x+Math.cos(a)*18,y:y-24+Math.sin(a)*10,vx:-Math.cos(a)*30,vy:-Math.sin(a)*16,c:['#c8f0a0','#7ac25a','#ffffff'][i%3],life:.4,age:0,s:2});}}
        else if(f.val==='pinned'){pinT=2.6;if(!fx13)rings.push({x,y,t:0,d:.4,r:22,col:'154,224,112'});burst(x+6,y-2,14,['#a89878','#7a6a52','#9ae070'],70);}
        else if(f.val==='burstup'){charge=.5;if(!fx13)for(let i=0;i<20;i++){const a=i/20*6.28;ps.push({x:x+Math.cos(a)*30,y:y-22+Math.sin(a)*16,vx:-Math.cos(a)*62,vy:-Math.sin(a)*32,c:['#d8b0ff','#a868e0','#ffffff'][i%3],life:.45,age:0,s:2});}}
        else if(f.val==='burst'){shake=Math.max(shake,8);flash=Math.max(flash,.2);const R=(2.5)*TS;if(!fx13)rings.push({x,y:y-4,t:0,d:.55,r:R,col:'200,154,255'});if(!fx13)rings.push({x,y:y-4,t:-.1,d:.55,r:R*.65,col:'255,200,120'});burst(x,y-10,40,['#c89aff','#ffb060','#ffffff'],150);
          for(const [cc,rr] of f.at||[]){const mx=(cc+.5)*TS,my=(rr+.6)*TS;burst(mx,my-10,18,['#c89aff','#ffffff','#ffb060'],80);if(!fx13)rings.push({x:mx,y:my,t:-.12,d:.4,r:20,col:'200,154,255'});}}
        else if(f.val==='offbal'){burst(x,y-28,14,['#ff6a5a','#ffd0b0'],60);if(!fx13)rings.push({x,y,t:0,d:.35,r:16,col:'255,90,80'});}
        else if(f.val==='reels'){if(!fx13)for(let i=0;i<3;i++)ps.push({x:x-8+i*8,y:y-F[2]*32-6,vx:(i-1)*16,vy:-18,c:'#ffe070',life:.7,age:0,s:2});}}
      if(f.type==='hit'&&f.tag==='heavy'&&f.who!=='hero'){shake=Math.max(shake,12);flash=Math.max(flash,.25);rings.push({x:F[0],y:F[1],t:0,d:.5,r:46,col:'255,200,90'});rings.push({x:F[0],y:F[1],t:-.12,d:.5,r:30,col:'255,240,200'});burst(F[0],F[1]-4,30,['#a89878','#7a6a52','#d8c8a0'],120);}
      if(S.L==='A_oruun'){ev19(f);if(f.type==='hit'&&f.who!=='hero')godHurt=1;if(f.type==='roar'){shake=Math.max(shake,9);flash=Math.max(flash,.35);}if(f.type==='die'&&f.who!=='hero')godDie=.001;}
      if(f.type==='die'&&f.who!=='hero'){flash=.5;if(!FX8.has('death-burst'))burst(F[0],F[1]-20,60,['#ffffff','#fff0c0','#c8c0b0'],140);}}
    /* ---- taps ---- */
    function tile(e){const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*BW+camX,y=(e.clientY-b.top)/b.height*BH+camY;return [Math.floor(x/TS),Math.floor(y/TS)];}
    cv.addEventListener('click',e=>{if(!on)return;const [c,r]=tile(e);
      if(S.screen==='combat'){if(!busy)act('cmove',c+','+r);return;}
      if(S.screen!=='map'||busy||worldBusy){tripHalt();return;}audio.unlock();
      if(S.L==='s'&&tileAt('s',c,r)==='G'&&Math.abs(c-S.px)+Math.abs(r-S.pz)<=1){act('seals');return;}
      if(tapTile(c,r)){tapFx={c,r,t:0};sfx('ui');}else status();});
    let tapFx=null;
    /* ---- the frame ---- */
    /* v0.57: in an arena the foe's name bar covers the top of the picture and the moves bar covers the bottom. Frame the foe's whole
       figure and the hero between them, and step back (never past 640) when they stand far apart. */
    let denY=null,denW=0,inset=[0,0],insetT=-1;
    function frameDen(vw,vh,F,hu){
      if(clock-insetT>.25||clock<insetT){insetT=clock;const v=$('view').getBoundingClientRect(),a=$('foebar').getBoundingClientRect(),b=$('fmove').getBoundingClientRect();
        inset=[a.height?Math.max(0,a.bottom-v.top):0,b.height?Math.max(0,v.bottom-b.top):0];}
      const im=F.material.map&&F.material.map.image,k=F.userData.size>=2.2?2:F.userData.size>=1.45?1.5:1,fh=body19()?158:(im&&im.art||32*k)*1.04,fy=(F.userData.base.z+.1)*TS,hy=(hu.base.z+.1)*TS;
      const top=Math.min(fy-fh,hy-54)-3,bot=Math.max(fy,hy)+7+(S.c&&(S.c.omen&&S.c.omen.k!=='pillar'||S.c.fires&&S.c.fires.length)?28:0),clear=Math.max(90,vh-inset[0]-inset[1]);
      const want=Math.max(416,Math.min(736,Math.ceil((bot-top)*vw/clear/32)*32));if(!denW||want>denW||denW-want>=64)denW=want;
      const s=denW/vw;return {nw:denW,y:(top+bot)/2-(inset[0]+clear/2)*s};}
    let lastHX=null,lastHY=null,clock=0,lastKey=null;
    function draw(ms,dt,hu,F,fight){const t=ms/1000;clock=t;const vw=$('view').clientWidth,vh=$('view').clientHeight;if(!vw||!vh||!ready)return;
      if((S.L==='s'||isLand(S.L))&&S.L!==PL){PL=S.L;ground=null;}
      if(!ground){ground=buildGround();props=buildProps();buildWater();wet=null;}
      const den=S.L.slice(0,2)==='A_',deep=S.L==='d',surf=!den&&!deep,dkey=den&&(S.c&&S.c.key||lastKey);if(dkey)lastKey=dkey;
      if(den&&!(dkey&&can(dkey)))return;
      if(S.L!==lastLayer){lastLayer=S.L;camOk=false;denY=null;denW=0;lastHX=null;ps=[];projs=[];arcs=[];rings=[];strips=[];charge=0;tapFx=null;FD.clear();wxSnap=true;snap2=true;godDie=0;godHurt=0;godPh=S.c&&S.c.phase||1;od=null;wake19=-1;roared=false;}
      const fr_=den&&fight&&F?frameDen(vw,vh,F,hu):null;
      const nw=fr_?fr_.nw:den?Math.max(480,Math.ceil(352*vw/vh)):zoomed&&!fight&&S.screen==='map'?576:384,nh=Math.round(nw*vh/vw);if(nh!==BH||nw!==BW){if(nw!==BW&&!den)camOk=false;H.bw=nw; /* v0.80: the magnifying glass shows 18 tiles across instead of 12; close up again in a fight */BW=nw;BH=nh;[lo,g]=mk(BW,BH);[lmc,lg]=mk(BW,BH);}
      if(cv.width!==vw*Math.min(2,devicePixelRatio||1)|0){cv.width=Math.round(vw*Math.min(2,devicePixelRatio||1));cv.height=Math.round(vh*Math.min(2,devicePixelRatio||1));}
      // where things are
      const tx_=hu.base.x*TS,ty_=(hu.base.z+.1)*TS;if(lastHX===null||Math.hypot(tx_-H.x,ty_-H.y)>200){H.x=tx_;H.y=ty_;}
      if(SIG.n==='vanish'&&Math.hypot(tx_-H.x,ty_-H.y)>TS*.6&&fight&&F){H.x=tx_;H.y=ty_;sigFace(F);} // he is there at once, out of the smoke
      const ox=H.x,oy=H.y;H.x+=(tx_-H.x)*Math.min(1,dt*12);H.y+=(ty_-H.y)*Math.min(1,dt*12);const mv=Math.hypot(H.x-ox,H.y-oy);
      if(mv>.15){H.walkT=.12;if(!fight)H.dir=Math.abs(H.x-ox)>Math.abs(H.y-oy)?(H.x<ox?1:3):(H.y<oy?0:2);}else H.walkT=Math.max(0,H.walkT-dt);
      if(fight&&F&&H.act<0&&H.walkT<=0){const dx=F.userData.base.x*TS-H.x,dy=(F.userData.base.z+.1)*TS-H.y;H.dir=Math.abs(dx)>Math.abs(dy)*1.2?(dx<0?1:3):(dy<0?0:2);}
      lastHX=H.x;lastHY=H.y;
      let fx_=H.x,fy_=H.y-16;if(fight&&F){fx_=(H.x+F.userData.base.x*TS)/2;fy_=(H.y+(F.userData.base.z+.1)*TS)/2-10;}
      bossTick();const BN=!fight&&surf?bossNear():null;if(BN){const p=.45*BN.k;fx_+=((BN.n.c+.5)*TS-fx_)*p;fy_+=((BN.n.r-.5)*TS-fy_)*p;}
      const m0=surf?LO:0,m1=surf?HI:CORE,tcx=Math.max(m0*TS,Math.min(m1*TS-BW,fx_-BW/2)),tcy=Math.max(m0*TS,Math.min(m1*TS-BH,fy_-BH/2));
      if(!camOk){camX=tcx;camY=tcy;camOk=true;}camX+=(tcx-camX)*Math.min(1,dt*6);camY+=(tcy-camY)*Math.min(1,dt*6);
      if(den){camX=528-BW/2;const cy=fr_?fr_.y:496-BH/2;denY=denY===null||!fr_?cy:denY+(cy-denY)*Math.min(1,dt*7);camY=denY;} // the plate and its crest, centred; in a fight, both fighters in the clear part of the picture
      const cX=Math.round(camX),cY=Math.round(camY);camX=cX;camY=cY;
      const c0=Math.max(LO,Math.floor(camX/TS)-1),c1=Math.min(HI-1,Math.ceil((camX+BW)/TS)+1),r0=Math.max(LO,Math.floor(camY/TS)-1),r1=Math.min(HI-1,Math.ceil((camY+BH)/TS)+4);
      // ground
      g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle=den?'#0b0d1a':'#000';g.fillRect(0,0,BW,BH);
      if(den)drawDen(dkey,t,dt);else if(deep)drawDeepGround(t,c0,c1,r0,r1);else g.drawImage(ground,camX-LO*TS,camY-LO*TS,BW,BH,0,0,BW,BH);
      if(!surf)drawFeats(t);
      NK=Math.max(0,Math.min(1,(.95-light())/.5));
      if(surf&&have('river-47','lake-47','marsh-47'))drawWater(t);
      else if(surf)for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const tt=T(c,r);if(tt!=='~'&&tt!=='F')continue;const x0=c*TS-camX,y0=r*TS-camY;
        const god=tt==='~'&&((c-16)/5.5)**2+((r-3)/2)**2<1;
        for(let n=0;n<2;n++){if(Math.sin(t*2.6+c*1.3+r*2.1+n*2)>.55){g.fillStyle=god?'rgba(230,200,255,.8)':'rgba(200,235,240,.55)';g.fillRect(x0+4+Math.floor(hsh(c,r,n)*20),y0+6+n*12,4+n*2,1);}}
        if(god&&hsh(c,r,Math.floor(t*2))>.8){g.fillStyle='#fff';g.fillRect(x0+Math.floor(hsh(c,r,40)*30),y0+Math.floor(hsh(c,r,41)*30),1,1);}}
      if(surf&&ART2){waterAir(t);if(!fight&&S.screen==='map'){slow2+=(dt-slow2)*.03;const hc=Math.floor(H.x/TS),hr=Math.floor(H.y/TS);ART2.air(g,zoneArt(S.L,hc,hr),BW,BH,dt,NK,snap2||STILL);snap2=false;}else snap2=true;}
      if(surf){placeGround(t);weather(t,dt);}
      if(S.L==='s'&&!fight)drawWisp(t);
      // the dream
      if(S.L==='s'&&S.dream)for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)if(dreamAt(c,r)){const x0=c*TS-camX,y0=r*TS-camY;g.fillStyle='rgba(120,40,160,.28)';g.fillRect(x0,y0,TS,TS);if(hsh(c,r,Math.floor(t*1.5))>.85){g.fillStyle='rgba(255,150,240,.8)';g.fillRect(x0+Math.floor(hsh(c,r,44)*30),y0+Math.floor(hsh(c,r,45)*30),1,2);}}
      // a fight: the ground outside the arena sinks into shadow (the 3D stage mesh), then move and danger tiles (the overlay mesh)
      if(stage.visible&&stGeo.attributes.position&&S.L!=='A_oruun'){const p=stGeo.attributes.position.array,cl=stGeo.attributes.color.array;for(let i=0;i<p.length;i+=12){const x0=p[i]*TS-camX,y0=p[i+2]*TS-camY;if(x0<-TS||y0<-TS||x0>BW||y0>BH)continue;const dk=cl[i/3*3]+cl[i/3*3+1]+cl[i/3*3+2]<.05;if(den&&S.c&&S.c.feat&&S.c.feat.some(f=>f.c===Math.floor(p[i])&&f.r===Math.floor(p[i+2])))continue;g.fillStyle=den?(dk?'rgba(4,2,10,.3)':'rgba(10,6,20,.12)'):dk?'rgba(4,2,10,.72)':'rgba(10,6,20,.5)';g.fillRect(x0,y0,TS,TS);}}
      if(fight&&S.c&&!sheet26())for(const [c,r,h] of spTiles()){const x=Math.round(c*TS-camX),y=Math.round(r*TS-camY),pu=STILL?.8:.65+.35*Math.sin(t*4+c+r);g.globalAlpha=.2*pu;g.fillStyle=h;g.fillRect(x+1,y+1,30,30);g.globalAlpha=.85*pu;g.fillRect(x+1,y+1,8,2);g.fillRect(x+1,y+1,2,8);g.fillRect(x+23,y+1,8,2);g.fillRect(x+29,y+1,2,8);g.fillRect(x+1,y+29,8,2);g.fillRect(x+1,y+23,2,8);g.fillRect(x+23,y+29,8,2);g.fillRect(x+29,y+23,2,8);g.globalAlpha=1;} // v0.98: the tiles a spell still holds (spells.js)
      if(!surf&&ov.visible&&ovGeo.attributes.position)drawMarks();
      else if(ov.visible&&ovGeo.attributes.position){const p=ovGeo.attributes.position.array,cl=ovGeo.attributes.color.array,pulse=.75+.25*Math.sin(t*4);for(let i=0;i<p.length;i+=12){const x0=Math.round(p[i]*TS-camX),y0=Math.round(p[i+2]*TS-camY),x1=Math.round(p[i+3]*TS-camX),y2=Math.round(p[i+8]*TS-camY);if(x1<0||y2<0||x0>BW||y0>BH)continue;
        const k=i/3,rr=cl[k*3]*255|0,gg=cl[k*3+1]*255|0,bb=cl[k*3+2]*255|0;g.fillStyle=`rgba(${rr},${gg},${bb},.13)`;g.fillRect(x0+2,y0+2,x1-x0-4,y2-y0-4);g.fillStyle=`rgba(${rr},${gg},${bb},${(.8*pulse).toFixed(2)})`;const w_=x1-x0,h_=y2-y0;for(const[a,b,cw,ch]of[[2,2,6,1],[2,2,1,6],[w_-8,2,6,1],[w_-3,2,1,6],[2,h_-3,6,1],[2,h_-8,1,6],[w_-8,h_-3,6,1],[w_-3,h_-8,1,6]])g.fillRect(x0+a,y0+b,cw,ch);}}
      if(fight&&S.L==='A_oruun')drawWeave(t,dt); // v0.61
      if(fight){ground26(t);draw26(dt,true);}else{sp26=[];mk26=null;}draw13(dt,true); // v0.58: rings on the ground, under the figures
      if(tapFx){tapFx.t+=dt;const k=tapFx.t/.5;if(k>=1)tapFx=null;else{g.strokeStyle=`rgba(255,240,190,${(1-k).toFixed(2)})`;g.beginPath();g.ellipse(tapFx.c*TS+16-camX,tapFx.r*TS+20-camY,6+k*10,3+k*5,0,0,7);g.stroke();}}
      // the goal: a soft gold beam
      const goal=!fight&&S.screen==='map'?nextGoal():null;
      if(goal&&goal.L===S.L&&goal.c!==undefined){const x=goal.c*TS+16-camX,y=goal.r*TS+22-camY,gr=g.createLinearGradient(0,y-150,0,y);gr.addColorStop(0,'rgba(255,230,140,0)');gr.addColorStop(1,`rgba(255,230,140,${(.35+.1*Math.sin(t*2)).toFixed(2)})`);g.fillStyle=gr;g.fillRect(x-7,y-150,14,150);g.fillStyle='rgba(255,240,180,.5)';g.beginPath();g.ellipse(x,y,10,4,0,0,7);g.fill();}
      NK=Math.max(0,Math.min(1,(.95-light())/.5));
      if(fight&&F&&S.L==='A_oruun')drawAura(t);
      // back to front
      const L=[];
      const low21=S.L==='s'&&P21&&marshStage()===2;if(surf)for(const p of props)if(p.c>=c0-5&&p.c<=c1+5&&p.r>=r0-1&&p.r<=(p.f==='land'?r1+7:r1)&&!(low21&&p.c===8&&p.r===18))L.push([p.y,0,p]); // the birch by the south pool stood where the boat rises: its own dead tree takes its place
      for(const m of CARDS){if(!m.visible||m===hero||m!==F&&m.userData.L&&m.userData.L!==S.L)continue;
        if(!surf&&featM.indexOf(m)>=0&&(isDemi(S.L.slice(2))?LOOKS[m.userData.k]||featOf(S.L.slice(2),m.userData.k):FEATART[m.userData.k]))continue; // drawn flat by drawFeats
        const y=(m.userData.base.z+.1)*TS;if(y<camY-20||y>camY+BH+140)continue;
        const bi=beacons.indexOf(m);if(bi>=0){L.push([y,2,m,bi]);continue;}
        if(m.userData.spr==='house'&&m.userData.kind==='house'||P19&&m.userData.bk==='forge'){L.push([y,3,m]);continue;}
        L.push([y,1,m]);}
      if(deep)L.push(...deepProps(c0,c1,r0,r1+2));
      if(surf)for(const s of shore)if(s.c>=c0-1&&s.c<=c1+1&&s.r>=r0-1&&s.r<=r1)L.push([s.y,4,s]);
      if(surf)placeStand(L);if(S.L==='A_oruun')pillars19(L,t);
      L.push([H.y,9]);
      L.sort((a,b)=>a[0]-b[0]);
      if(surf&&ART2)pickAir(L,t);
      if(surf)findCovers(L,t,dt,hu);else{FD.clear();ghostHero=true;}
      for(let i=0;i<L.length;i++){const e=L[i];if(e[1]===9)heroDraw(t,dt,hu);else if(FD.size&&(e[1]!==8||e[3])&&FD.has(itemKey(e)))i=drawFaint(L,i,t);else{const o=e[1]===1&&fight&&F&&e[2]!==F&&near(e[2],F)&&!(S.c&&S.c.called>=0&&mobs[S.c.called]===e[2]);if(o)g.globalAlpha=.28;drawItem(e,t);if(o)g.globalAlpha=1;}}
      if(fight&&F&&S.L==='A_oruun'&&S.c&&S.c.omen&&ov.visible&&ovGeo.attributes.position){ // he is tall: the danger behind him shows faintly through him
        if(!fb||fb.width!==BW||fb.height!==BH)[fb,fbg]=mk(BW,BH);inBuffer(fbg,0,0,()=>drawMarks());const f=fpos(),h=foeTall();g.save();g.beginPath();g.rect(f[0]-camX-h*.45,f[1]-camY-h,h*.9,h-30);g.clip();g.globalAlpha=.5;g.drawImage(fb,0,0);g.restore();}
      if(fight&&S.L==='A_oruun'){if(F)drawWake(dt);drawBolts(dt);}
      // batch 09: a live coal hidden behind Cinder shows as a small ember on top of her
      if(S.L==='A_cinder'&&F&&S.c&&S.c.feat)for(const f of S.c.feat){const dr=Math.floor(F.userData.base.z)-f.r;if(f.k!=='coals'||f.used||f.c!==Math.floor(F.userData.base.x)||dr<0||dr>2)continue;
        const x=Math.round(f.c*TS+16-camX),y=Math.round(f.r*TS+10-camY),p=STILL?0:Math.floor(t/.2)%2;
        g.fillStyle='#1a0c08';g.fillRect(x-4,y-4,8,8);g.fillStyle='#ff7a2a';g.fillRect(x-3,y-3,6,6);g.fillStyle=p?'#ffe080':'#ffb040';g.fillRect(x-1,y-1,3,3);}
      g.globalAlpha=.38;if(ghostHero)heroDraw(t,dt,hu,true);if(fight&&F&&F.visible)cardDraw(F,0,true);g.globalAlpha=1; // seen through roofs and trees
      // temper badges and "has news" marks over heads
      for(let i=0;i<badges.length;i++){const b=badges[i],m=mobs[i];if(!b.visible||!m||!b.material.map)continue;const im=b.material.map.image,x=m.position.x*TS-camX,y=(m.userData.base.z+.1)*TS-camY-m.userData.size*32*1.1-12;g.drawImage(im,0,0,im.width,im.height,Math.round(x-8),Math.round(y),16,16);}
      for(const m of pCards){const a=m.userData.ask;if(!a||!a.visible||!m.visible)continue;const x=m.position.x*TS-camX,y=(m.userData.base.z+.1)*TS-camY-(window.B4?66:50)+Math.sin(t*3)*2;g.fillStyle='#1a0d0a';g.fillRect(Math.round(x-3),Math.round(y-1),6,12);g.fillStyle='#ffd040';g.fillRect(Math.round(x-2),Math.round(y),4,7);g.fillRect(Math.round(x-2),Math.round(y+8),4,2);}
      // v0.40 (Looks, readable play): the quest marks and finds the 3D view drew as loose sprites, now on the pixel map too: a class quest's
      // marked place and where Tam hides (a gold beam and a "?"), Greta's three glints in the reeds, and the gold star where you found a secret
      if(!fight){const ask=askTex.image,gl=glintTex.image;
        for(const [mk,bm] of [[qMark,qBeam],[tMark,tBeam]]){if(!mk.visible)continue;const x=mk.position.x*TS-camX,y=mk.position.z*TS-camY+12,gr=g.createLinearGradient(0,y-120,0,y);
          gr.addColorStop(0,'rgba(255,224,120,0)');gr.addColorStop(1,`rgba(255,224,120,${(.32+.12*Math.sin(t*2.4)).toFixed(2)})`);g.fillStyle=gr;g.fillRect(Math.round(x-6),Math.round(y-120),12,120);
          g.fillStyle='rgba(255,236,170,.45)';g.beginPath();g.ellipse(x,y,9,3.5,0,0,7);g.fill();g.drawImage(ask,0,0,ask.width,ask.height,Math.round(x-9),Math.round(y-62+Math.sin(t*3)*3),18,18);}
        g.globalCompositeOperation='lighter';
        for(const gm of gCardsF){if(!gm.visible)continue;const x=gm.position.x*TS-camX,y=gm.position.z*TS-camY,k=.6+.4*Math.abs(Math.sin(t*2.2+gm.position.x)),sz=Math.round(14*k+6);g.globalAlpha=.55+.45*k;g.drawImage(gl,0,0,gl.width,gl.height,Math.round(x-sz/2),Math.round(y-18-sz/2),sz,sz);}
        for(const id in sCards){const m=sCards[id];if(!m.visible||SECRETS[id].L!==S.L)continue;const x=m.position.x*TS-camX,y=m.position.z*TS-camY,tw=Math.sin(t*1.4+m.position.x),sz=Math.round(16+3*tw);g.globalAlpha=.8+.2*tw;glow(g,x,y-18,14,'240,208,96',.5);g.drawImage(gl,0,0,gl.width,gl.height,Math.round(x-sz/2),Math.round(y-18-sz/2),sz,sz);}
        g.globalAlpha=1;g.globalCompositeOperation='source-over';}
      // the 3D particles, flat
      const yRef=hu.base.y;
      for(const m of parts){const u=m.userData;if(u.life<=0||!m.visible)continue;const x=m.position.x*TS-camX,y=(m.position.z-(m.position.y-yRef))*TS-camY;if(x<-8||y<-8||x>BW+8||y>BH+8)continue;
        const s=Math.max(1,Math.round(m.scale.x*TS*.45));g.globalAlpha=Math.max(0,Math.min(1,m.material.opacity));g.fillStyle='#'+m.material.color.getHexString();g.fillRect(Math.round(x-s/2),Math.round(y-s/2),s,s);}
      g.globalAlpha=1;
      // projectiles, arcs, sparks
      for(const p of projs){p.t+=dt/p.d;const u=Math.min(1,p.t),px=p.x0+(p.x1-p.x0)*u-camX,py=p.y0+(p.y1-p.y0)*u-Math.sin(u*Math.PI)*12-camY,cs=COL[p.k]||['#fff'];
        if(p.k==='firearrow'){const A=AMB['fire-arrow'],i=STILL?0:Math.floor(p.t*p.d*1000/A[5])%A[4];g.save();g.translate(Math.round(px),Math.round(py));g.rotate(Math.atan2(p.y1-p.y0,p.x1-p.x0));g.drawImage(amb,A[0]+i*32,A[1],32,32,-16,-16,32,32);g.restore();continue;}
        if(p.k==='arrow'||p.k==='stone'){const a=Math.atan2(p.y1-p.y0,p.x1-p.x0);g.save();g.translate(px,py);g.rotate(a);g.fillStyle='#6b4a2a';g.fillRect(-12,0,12,1);g.fillStyle='#e8e8f0';g.fillRect(0,-1,3,3);g.fillStyle='#d04030';g.fillRect(-13,-1,3,1);g.fillRect(-13,1,3,1);g.restore();}
        else{g.globalCompositeOperation='lighter';glow(g,px,py,12,p.k==='dream'?'255,90,210':p.k==='water'?'120,190,255':p.k==='air'?'200,230,255':'255,140,40',.9);g.globalCompositeOperation='source-over';g.fillStyle=cs[0];g.fillRect(Math.round(px-2),Math.round(py-2),4,4);ps.push({x:px+camX,y:py+camY,vx:(Math.random()-.5)*20,vy:-10,life:.3,age:0,c:cs[1]||cs[0],s:1});}}
      projs=projs.filter(p=>p.t<1);
      for(const a of arcs){a.t+=dt/.22;const x=a.x-camX,y=a.y-camY;g.strokeStyle=`rgba(255,255,255,${(1-a.t).toFixed(2)})`;g.lineWidth=3;g.beginPath();g.arc(x-a.dir*4,y,18,-1.4+a.t*.6,.6+a.t*.6);g.stroke();g.strokeStyle=`rgba(255,240,180,${((1-a.t)*.6).toFixed(2)})`;g.lineWidth=1;g.beginPath();g.arc(x-a.dir*4,y,22,-1.2+a.t*.6,.4+a.t*.6);g.stroke();}
      arcs=arcs.filter(a=>a.t<1);
      for(const r of rings){r.t+=dt/r.d;if(r.t<0)continue;const k=Math.min(1,r.t),x=r.x-camX,y=r.y-camY;g.strokeStyle=`rgba(${r.col},${(1-k).toFixed(2)})`;g.lineWidth=3*(1-k)+1;g.beginPath();g.ellipse(x,y,4+k*r.r,2+k*r.r*.45,0,0,7);g.stroke();}
      rings=rings.filter(r=>r.t<1);g.lineWidth=1;
      if(S.screen==='combat'&&!busy&&burstOk())for(const i of burstHits()){const m=S.mobs[i],pu=.5+.5*Math.sin(clock*5),x=Math.round((m.c+.5)*TS-camX),y=Math.round((m.r+.8)*TS-camY);if(fx13){const A=FX13['burst-preview'],i2=STILL?0:Math.floor(clock*1000/A[5])%A[4];g.drawImage(fx13,A[0]+i2*A[2],A[1],A[2],A[3],x-A[6],y-A[7],A[2],A[3]);continue;}g.strokeStyle=`rgba(200,154,255,${(.45+.4*pu).toFixed(2)})`;g.lineWidth=2;g.beginPath();g.ellipse(x,y,14+pu*2,6+pu,0,0,7);g.stroke();g.lineWidth=1;} // v0.56: who else the Mage's Spellburst will catch
      if(pinT>0&&S.screen==='combat'){pinT-=dt;pinMark(Math.min(1,pinT/.4));} // v0.50: the Ranger's pin stands in the ground at its feet through its turn
      if(charge>0){charge=Math.max(0,charge-dt);const k=charge/.6,x=H.x-camX,y=H.y-camY;g.globalCompositeOperation='lighter';glow(g,x,y-22,26+18*(1-k),'255,190,80',.75*k+.2);g.globalCompositeOperation='source-over';g.strokeStyle=`rgba(255,214,120,${(.4+.6*k).toFixed(2)})`;g.lineWidth=2;g.beginPath();g.ellipse(x,y,8+18*k,3+8*k,0,0,7);g.stroke();g.lineWidth=1;}
      const night=surf?light()<.9:!den;
      if(surf){
      // light: the time of day, the hero's lantern at dusk and night, lit Emberlights, Emberfall's windows, kilns and fires
      const lt=light(),GR=grade(lt),amb=`rgb(${GR.map(v=>Math.max(0,Math.min(255,Math.round(v*235)))).join(',')})`,unused=0;
      lg.globalCompositeOperation='source-over';lg.fillStyle=amb;lg.fillRect(0,0,BW,BH);lg.globalCompositeOperation='lighter';
      const fl=1+Math.sin(t*13)*.05+Math.sin(t*7.3)*.05,nk=Math.max(0,(.95-lt)/.5);
      if(nk>0){glow(lg,H.x-camX,H.y-20-camY,70*fl,'255,190,120',.75*Math.min(1,nk));
        if(H.tip)glow(lg,H.tip.x-camX,H.tip.y-camY,34*fl,H.tip.col,.7*Math.min(1,nk));
        if(S.L==='s')BEACONS.forEach(([c,r],i)=>{if(S.lit&&S.lit[i])glow(lg,c*TS+16-camX,r*TS+8-camY,110*fl,'255,150,70',.9*Math.min(1,nk));});
        if(homesLit())for(const p of props)if(p.f==='house'&&P19)houseGlow(HOLD[p.c+','+p.r]||'blue',2,p.c*TS+16-camX,p.y+2-camY,FD.get(p)||1,nk);else if(p.f==='house'||p.f==='mill')glow(lg,p.c*TS+16-camX,p.y-30-camY,70,'255,180,90',.6*Math.min(1,nk)*(FD.get(p)||1));
        if(P19)for(const m of CARDS)if(m.visible&&(m.userData.spr==='house'&&m.userData.kind==='house'||m.userData.bk==='forge')){const [id,st]=homeOf(m);houseGlow(id,st,m.position.x*TS-camX,(m.userData.base.z+.1)*TS+4-camY,FD.get(m)||1,nk);}
        if(S.L==='s'&&landingLit()){const [c,r]=SECRETS.landing.at;glow(lg,c*TS+16-camX,r*TS-10-camY,105*fl,'255,180,90',.95*Math.min(1,nk));} // v0.68: the landing lamp, once you have lit it
        for(const s of shore)if(s.n==='lantern'&&B6.lantern)glow(lg,s.c*TS+16-camX,s.r*TS-4-camY,60*fl,'255,180,90',.7*Math.min(1,nk));
        for(const p of props)if(p.f==='kiln'||p.f==='img'&&p.glow)glow(lg,p.c*TS+16-camX,p.y-20-camY,p.f==='kiln'?90:40,p.f==='kiln'?'255,150,70':'200,160,255',.7*Math.min(1,nk));
        for(const m of pCards)if(m.userData.kc&&m.userData.kc.visible)glow(lg,m.userData.kc.userData.base.x*TS-camX,(m.userData.kc.userData.base.z)*TS-camY,90*fl,'255,150,70',.8*Math.min(1,nk));
        if(S.L==='s'&&S.dream)for(let r=r0;r<=r1;r+=2)for(let c=c0;c<=c1;c+=2)if(dreamAt(c,r))glow(lg,c*TS+16-camX,r*TS+16-camY,40,'170,80,220',.25);}
      if(nk>0&&ART2)for(const p of ACC)if(p.f==='two'){const a=L2P[p.id],q=[1,3,5].map(i=>parseInt(a.light.substr(i,2),16)).join();glow(lg,p.c*TS+16+(p.dx||0)-camX,p.y-(p.big?LIFT2[p.id]||40:20)-camY,a.radius*2,q,Math.min(1,a.night_alpha*3)*Math.min(1,nk)*(FD.get(p)||1));} // the lands' own lamps, embers and candles light the dark
      if(isLand(S.L))landLight(lg,(x,y,r,c,a)=>glow(lg,x,y,r,c,a),props,camX,camY,BW,BH,t,nk);
      g.globalCompositeOperation='multiply';g.drawImage(lmc,0,0);g.globalCompositeOperation='lighter';
      if(S.L==='s'&&nk>0&&landingLit()){const [c,r]=SECRETS.landing.at;glow(g,c*TS+16-camX,r*TS-14-camY,22*fl,'255,170,70',.45*Math.min(1,nk));}
      if(S.L==='s'&&nk>0){BEACONS.forEach(([c,r],i)=>{if(S.lit&&S.lit[i])glow(g,c*TS+16-camX,r*TS-camY,26*fl,'255,130,40',.4*Math.min(1,nk));});
        }
      }
      else if(deep){lg.globalCompositeOperation='source-over';lg.fillStyle='rgb(112,116,156)';lg.fillRect(0,0,BW,BH);lg.globalCompositeOperation='lighter';
        glow(lg,H.x-camX,H.y-20-camY,150+Math.sin(t*9)*4,'255,190,120',.8);
        for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const k=TD(c,r);if(k==='C'||k==='m')glow(lg,c*TS+16-camX,r*TS+14-camY,56,k==='C'?'150,190,255':'200,140,235',.6);}
        g.globalCompositeOperation='multiply';g.drawImage(lmc,0,0);g.globalCompositeOperation='lighter';}
      for(const p of ps){p.age+=dt;p.vx*=.95;p.vy=p.vy*.95+40*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}ps=ps.filter(p=>p.age<p.life);
      for(const p of ps){g.globalAlpha=Math.max(0,1-p.age/p.life);g.fillStyle=p.c;g.fillRect(Math.round(p.x-camX),Math.round(p.y-camY),p.s,p.s);}g.globalAlpha=1;
      g.globalCompositeOperation='source-over';draw13(dt,false);if(fight)draw26(dt,false);
      if(surf){placeLight(t);drawAir(t);if(S.L==='s')rain(t);else landAir(g,camX,camY,BW,BH,STILL?0:t);}
      // v0.75 (readable play): the miller's moths fly for the mill. A dashed ember line runs from each to Emberfall, crawling toward the village, and a small red chevron over its head
      if(!fight&&S.L==='s'&&S.mobs)for(let i=0;i<S.mobs.length;i++){const o=S.mobs[i],m=mobs[i];if(!o||!o.raid||!o.alive||o.L!=='s')continue;const on=m&&m.visible;
        const x=on?m.position.x*TS-camX:(o.c+.5)*TS-camX,y=(on?(m.userData.base.z+.1)*TS:(o.r+.6)*TS)-camY-8,vx=(VILLAGE[0]+.5)*TS-camX,vy=(VILLAGE[1]+.5)*TS-camY,pl=.55+.35*Math.sin(t*4);
        g.save();g.setLineDash([7,5]);g.lineDashOffset=STILL?0:-t*24;g.lineWidth=5;g.strokeStyle='rgba(20,8,4,.7)';g.beginPath();g.moveTo(x,y);g.lineTo(vx,vy);g.stroke();
        g.lineWidth=3;g.strokeStyle=`rgba(255,${STILL?170:Math.round(150+50*pl)},80,${(.8+.2*pl).toFixed(2)})`;g.stroke();g.restore();if(!on)continue;
        const hy=Math.round(y-m.userData.size*32*1.1-10+(STILL?0:Math.sin(t*5)*2)),hx=Math.round(x);g.save();g.translate(hx,hy);g.scale(1.5,1.5);g.translate(-hx,-hy);g.fillStyle='#1a0806';g.beginPath();g.moveTo(hx-7,hy-2);g.lineTo(hx,hy+6);g.lineTo(hx+7,hy-2);g.lineTo(hx+7,hy-6);g.lineTo(hx,hy+2);g.lineTo(hx-7,hy-6);g.closePath();g.fill();
        g.fillStyle='#ff6a3a';g.beginPath();g.moveTo(hx-5,hy-3);g.lineTo(hx,hy+3);g.lineTo(hx+5,hy-3);g.lineTo(hx+5,hy-5);g.lineTo(hx,hy);g.lineTo(hx-5,hy-5);g.closePath();g.fill();g.restore();}
      // fog of war: what you haven't seen is dark, with soft edges
      const seen=S.seen&&S.seen[S.L];if(seen){const id=fogx.createImageData(W,HH);for(let i=0;i<W*HH;i++){id.data[i*4+3]=seen[i]==='1'?0:255;}fogx.putImageData(id,0,0);
        g.save();g.imageSmoothingEnabled=true;const fx0=Math.floor(camX/TS)-LO-2,fy0=Math.floor(camY/TS)-LO-2,fw=Math.ceil(BW/TS)+5,fh=Math.ceil(BH/TS)+5;for(const o of [-TS/2,TS/2])g.drawImage(fogc,fx0,fy0,fw,fh,(fx0+LO)*TS-camX+o,(fy0+LO)*TS-camY+o,fw*TS,fh*TS);g.restore();g.imageSmoothingEnabled=false;}
      // vignette
      const v=g.createRadialGradient(BW/2,BH/2,BH*.3,BW/2,BH/2,BH*.75);v.addColorStop(0,'rgba(8,4,10,0)');v.addColorStop(1,`rgba(8,4,10,${night?.5:.3})`);g.fillStyle=v;g.fillRect(0,0,BW,BH);
      if(flash>0){g.fillStyle=`rgba(255,250,235,${(flash*.6).toFixed(2)})`;g.fillRect(0,0,BW,BH);flash=Math.max(0,flash-dt*1.5);}
      // to the screen, crisp, with shake
      shake=Math.max(0,shake-dt*20);const k=cv.width/BW,sx=shake?(Math.random()-.5)*shake*k:0,sy=shake?(Math.random()-.5)*shake*k:0;
      X.imageSmoothingEnabled=false;X.setTransform(1,0,0,1,0,0);X.fillStyle='#000';X.fillRect(0,0,cv.width,cv.height);X.drawImage(lo,0,0,BW,BH,sx,sy,cv.width,cv.height);
      // the 3D camera lands on this picture, so numbers and bubbles in #fxl stay over the right heads
      cam.matrixWorldInverse.identity();const ax=2*TS/BW,ay=2*TS/BH;
      cam.projectionMatrix.set(ax,0,0,-2*camX/BW-1, 0,ay,-ay,1+2*camY/BH-ay*.1-ay*yRef, 0,0,0,0, 0,0,0,1);
    }
    function glow(x,cx,cy,r,col,a){if(a<=0||r<=0)return;const gr=x.createRadialGradient(cx,cy,0,cx,cy,r);gr.addColorStop(0,`rgba(${col},${a})`);gr.addColorStop(1,`rgba(${col},0)`);x.fillStyle=gr;x.fillRect(cx-r,cy-r,r*2,r*2);}
    return {draw,ev,can,spot:v=>[(v.x*TS-camX)/BW,(v.z*TS-camY)/BH],/* where a figure's feet are in the picture, 0 to 1 */get houses(){return on&&!!P19;},set(v){v=v&&ready;if(v===on)return;on=v;cv.style.display=v?'block':'none';camOk=false;lastHX=null;if(!v)cam.updateProjectionMatrix();},get on(){return on;},get ready(){return ready;}};
  })();
