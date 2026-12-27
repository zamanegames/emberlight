/* v0.82: lands of their own (the director, 27 Dec: "you enter something and it shows a completely new map"). A land is a layer beside 's' and 'd',
   named L_..., drawn by the same flat view. Only the land you stand in is painted, so any number of them costs no more memory than one.
   LANDS: what a land is. DOORS: from (L,c,r) into another, arriving at `at`. Everything below landGround is looks only. */
const LANDS={
 L_nhal:{name:'The Glass Fields',line:'Every blade of grass rings when you step on it.',z:'nhal',off:[-8,-8],rows:[
  "                                                ",
  "                                                ",
  "                                                ",
  "                                                ",
  "                                                ",
  "                 .kXXXXXvXXXXX.k                ",
  "                ....k.k.::.k.....               ",
  "                ...o....::........              ",
  "                ..k..c..::..c.....              ",
  "        ..      ...k....::.k.k...               ",
  "     ......     ........::.k....k               ",
  "   ook..k...     k...c..::..c..o        k       ",
  "  oooo~~~..k       ...o.::....        .....     ",
  "  ooo~~~~~...         k.:           ...k.k..    ",
  "  koo~~~~~...     .k.c..::..c       k.....o.k   ",
  "  ooo~~~~~k..   ........::...k...  ....k....o.  ",
  "  oko.~~~..........k....::.......o ...........  ",
  "  k........k.o..........::....................k ",
  "  .....:::...........k..:::::::::::::::::..k... ",
  "   ......:::::....k.....::..................... ",
  "    ......  .:..........::.....k.k.k........o.  ",
  "     o..    .:..........::.k...........k...kk.  ",
  "           k.:::::::::::::...k...........k...   ",
  "          ....::........::.....k...........k.   ",
  "        ......::....k.k.::..........  ....ko    ",
  "      .....k.:::..k.....::..........            ",
  "    .op..p...::.........::..k.k.k...            ",
  "   .........:::..p...k..::........              ",
  "   ........:::...k...........          ..       ",
  "   k.....k.::.......   .yy..        .p.....     ",
  "   ..k.....::..k...     yy         .........    ",
  "  p....p...::......     yy        ..o.~~~....   ",
  "  ...k.....:::.....     yy       k..~~~~~~~...  ",
  "  ....p.....::..k..     yy      ...~~~~~~~~~..  ",
  "   ..p......::......  k.yy      ...~~~~~~~~~..  ",
  "    k.......:::::.p.....::.........~~~~~~~~~p.  ",
  "     ..........::.......::........k~~~~~~~~~op  ",
  "      .........:::::..p.::...k.....~~~~~~~~~k.  ",
  "       ...p.......::....::..........~~~~~~~...  ",
  "            k.....::....::.....::::...~~~.....  ",
  "            ..k...::::..::.p...........p..k..   ",
  "            ............::.k........p.....      ",
  "            .p.....p....::.p.k.....p....        ",
  "             ok.....k...::.p.p.....k            ",
  "               ..............k...               ",
  "                  ......^.p....                 ",
  "                           .                    ",
  "                                                "]},
 L_nhal2:{name:'The Glass Cathedral',line:'You see yourself in the floor, a moment too late.',z:'',hall:1,off:[6,0],rows:[
  "                     ",
  "                     ",
  "    #############    ",
  "    #...........#    ",
  "    #...........#    ",
  "    #...........#    ",
  "    #...........#    ",
  "    #...........#    ",
  " ###.............### ",
  " #...c...:::...c...# ",
  " #.......:::.......# ",
  " #.......:::.......# ",
  " #.k.c...:::...c.k.# ",
  " #.  ....:::.......# ",
  " #. .....:::.......# ",
  " #...c...:::...c...# ",
  " #.......:::.......# ",
  " #.......:::.......# ",
  " #.k.c...:::...c.k.# ",
  " #.......:::.......# ",
  " #.......:::....  .# ",
  " #...c...:::...c. .# ",
  " #.......:::.......# ",
  " #.......:::.......# ",
  " #.k c...:::...c.k.# ",
  " #.......:::.......# ",
  " #.......:::.......# ",
  " #.......:::.......# ",
  "  #######:::#######  ",
  "          ^          ",
  "                     "]}
};
const DOORS=[
 {L:'s',c:23,r:-11,to:'L_nhal',at:[16,36],look:'glassgate'},{L:'L_nhal',c:16,r:37,to:'s',at:[23,-10],look:'glassgate'},
 {L:'L_nhal',c:16,r:-3,to:'L_nhal2',at:[16,28],look:'cathedral'},{L:'L_nhal2',c:16,r:29,to:'L_nhal',at:[16,-2],look:'light'}
];
const LANDMOBS=[['silkling','L_nhal',9,30],['stonekin','L_nhal',22,29],['stonekin','L_nhal',4,20],['silkling','L_nhal',4,12],['ghoul','L_nhal',20,17],['stonekin','L_nhal',29,11],['silkling','L_nhal',12,9],['ghoul','L_nhal',21,4],
 ['silkling','L_nhal2',12,23],['ghoul','L_nhal2',20,16],['silkling','L_nhal2',13,12]];
const landDot=t=>({' ':'#0a1a22','X':'#0a1a22','~':'#1c2c60','#':'#12303c',':':'#a6dfe8','y':'#e8ffff','k':'#7fd6e6','v':'#ffd84a','^':'#ffd84a'})[t]||'#3a7f88'; // the small map
const isLand=L=>!!L&&L[0]==='L'&&L[1]==='_';
const doorAt=(L,c,r)=>DOORS.find(d=>d.L===L&&d.c===c&&d.r===r);
const doorNear=(c,r,n)=>DOORS.find(d=>d.L===S.L&&mdist(d.c,d.r,c,r)<=n);
function buildLands(){for(const L in LANDS){const A=LANDS[L],[oc,or]=A.off,g=[];for(let r=LO;r<HI;r++){let row='';for(let c=LO;c<HI;c++)row+=(A.rows[r-or]||'')[c-oc]||' ';g.push(row);}MAPS[L]=g;}}
/* the first door on the way from one layer to another, or null */
function doorTo(a,b){if(a===b)return null;const q=[[a,null]],was={[a]:1};while(q.length){const [L,f]=q.shift();for(const d of DOORS){if(d.L!==L||was[d.to])continue;was[d.to]=1;const g=f||d;if(d.to===b)return g;q.push([d.to,g]);}}return null;}
function throughDoor(D){S.L=D.to;S.px=D.at[0];S.pz=D.at[1];S.prev=D.at.slice();if(!S.seen[D.to])S.seen[D.to]='0'.repeat(W*HH);reveal();S.pendingWorld=true;}
function enterDoor(D){{const z=typeof document!=='undefined'&&document.getElementById&&document.getElementById('zban');if(z)z.className='';}if(typeof window==='undefined'||window.NOFX||typeof document==='undefined'||!document.getElementById('view')){throughDoor(D);S.pendingWorld=false;worldTurn();return;}
  busy=true;clearInterval(walk);walking=false;sfx('gong');const A=LANDS[D.to],e=landCard(A?A.name:'The Valley',A?A.line:'The air is warm again, and nothing rings.',D.to);
  requestAnimationFrame(()=>e.className='on');
  setTimeout(()=>{throughDoor(D);busy=false;S.screen='map';S.pendingWorld=false;render();},420);
  setTimeout(()=>{e.className='';worldTurn();},LANDLOAD);}
let LANDLOAD=2300;
function landCard(name,line,L){let e=document.getElementById('landload');if(!e){e=document.createElement('div');e.id='landload';document.getElementById('view').appendChild(e);}
  const two=ART2&&LANDS[L],q=two?2:1;e.innerHTML='<canvas width="'+216*q+'" height="'+360*q+'"></canvas><div'+(two?' style="bottom:0;padding:9px 20px 11px"':'')+'><b'+(two?' style="font-size:23px;letter-spacing:2px"':'')+'></b><span></span></div>';e.querySelector('b').textContent=name;e.querySelector('span').textContent=line;{const x=e.firstChild.getContext('2d');if(two)ART2.spr(x,LANDS[L].hall?'paint/glass-cathedral':'paint/glass-fields',0,0,0,true);else landPaint(x,L);}return e;}
/* ---------- drawing, in code until the art department's pieces come ---------- */
const GL=['#123440','#2a7488','#5cc4d8','#b4f2fa','#f4ffff'];
/* one spire of glass: foot at (x,y), w wide, h tall, leaning; lit from the left */
function spire(g,x,y,w,h,lean,P){P=P||GL;const tip=Math.min(h*.45,w*1.6);for(let j=0;j<h;j++){const k=j<h-tip?1:Math.max(0,(h-j)/tip),ww=Math.max(1,Math.round(w*k*(.82+.18*(1-j/h)))),X=Math.round(x+lean*j/h-ww/2),Y=Math.round(y-j-1);
  g.fillStyle=P[0];g.fillRect(X-1,Y,ww+2,1);const a=Math.max(1,Math.round(ww*.28)),b=Math.max(1,Math.round(ww*.4));g.fillStyle=P[2];g.fillRect(X,Y,ww,1);g.fillStyle=P[3];g.fillRect(X,Y,a,1);g.fillStyle=P[1];g.fillRect(X+ww-b,Y,b,1);
  if(j%13===5){g.fillStyle=P[4];g.fillRect(X+a,Y,Math.max(1,Math.round(ww*.2)),1);}}
  g.fillStyle=P[4];g.fillRect(Math.round(x+lean*.55-w*.3),Math.round(y-h*.62),1,Math.round(h*.22));}
const LTC={};function landCached(k,w,h,f){if(LTC[k])return LTC[k];const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return LTC[k]=c;}
const CRYS=[[[0,17,92,4],[-13,11,52,-6],[13,10,40,7],[-4,8,30,-3]],[[-4,14,64,-7],[9,11,46,8],[1,8,26,0]],[[2,20,118,3],[-15,13,70,-9],[16,12,58,10],[8,9,34,6],[-8,8,28,-6]],[[0,11,40,4],[-9,8,26,-5],[8,7,20,5]]];
function cathedralArt(){return landCached('cath',384,352,g=>{const X=192,Y=346,W2=['#0e2a36','#1e5666','#3f98ac','#8fdcea','#e8ffff'];
  // wings and buttresses, then towers, then the front with its rose window and door
  for(const s of [-1,1]){for(const [d,w,h] of [[168,18,96],[146,22,150],[120,26,206]])spire(g,X+s*d,Y,w,h,s*6,W2);
    g.fillStyle='#123a48';g.fillRect(X+(s<0?-112:44),Y-150,68,150);g.fillStyle='#2b7486';g.fillRect(X+(s<0?-108:48),Y-146,60,146);
    for(let i=0;i<3;i++){const x=X+s*(58+i*20)-5;g.fillStyle='#08202a';g.fillRect(x-1,Y-122,12,84);g.fillStyle=['#8a6ae0','#e07ab8','#e8c060'][i];g.fillRect(x,Y-120,10,80);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(x+1,Y-118,2,74);g.fillStyle='#08202a';for(let q=0;q<4;q++)g.fillRect(x,Y-104+q*20,10,2);}
    spire(g,X+s*78,Y-146,36,120,0,W2);spire(g,X+s*44,Y,26,262,0);}
  g.fillStyle='#0e2a36';g.fillRect(X-36,Y-212,72,212);g.fillStyle='#4aa6ba';g.fillRect(X-33,Y-209,66,209);g.fillStyle='#8fdcea';g.fillRect(X-33,Y-209,5,209);
  for(let j=0;j<78;j++){const w=Math.round(72*(1-j/78));g.fillStyle='#0e2a36';g.fillRect(X-w/2-1,Y-212-j,w+2,1);g.fillStyle='#5cc4d8';g.fillRect(X-w/2,Y-212-j,w,1);g.fillStyle='#d8ffff';g.fillRect(X-w/2,Y-212-j,3,1);}
  spire(g,X,Y-272,14,72,0);
  for(let r=26;r>0;r--){g.fillStyle=r>24?'#08202a':r%6<1?'#08202a':['#e8c060','#e07ab8','#8a6ae0','#5cc4d8'][Math.floor(r/6)%4];for(let y=-r;y<=r;y++){const w=Math.round(Math.sqrt(r*r-y*y));g.fillRect(X-w,Y-160+y,w*2,1);}}
  g.fillStyle='#08202a';for(let i=0;i<4;i++){const a=i*Math.PI/4;for(let d=-24;d<=24;d++)g.fillRect(Math.round(X+Math.cos(a)*d),Math.round(Y-160+Math.sin(a)*d),2,2);}
  for(let j=0;j<92;j++){const w=j<60?44:Math.max(0,Math.round(44*Math.sqrt(1-((j-60)/32)**2)));g.fillStyle='#08202a';g.fillRect(X-w/2-3,Y-j,w+6,1);g.fillStyle=j<60?'#dff8ff':'#b8ecf8';g.fillRect(X-w/2,Y-j,w,1);}
  g.fillStyle='#fffbe8';g.fillRect(X-13,Y-58,26,58);
});}
function gateArt(){return landCached('gate',128,144,g=>{for(const s of [-1,1]){spire(g,64+s*50,140,14,58,s*7);spire(g,64+s*36,142,22,122,-s*24);spire(g,64+s*26,142,10,36,s*3);}});}
/* things as tall as houses. (x,y): the middle of the foot */
function landThing(g,p,x,y,t){const k=p.k,pu=.5+.5*Math.sin(t*1.6+p.h*20);
  if(ART2&&land2(g,p,x,y,pu))return; // topic 002: drawn pieces
  if(k==='crystal'){const n=Math.floor(p.h*4),V=CRYS[n];g.fillStyle='rgba(6,20,28,.4)';g.beginPath();g.ellipse(x,y+2,24,6,0,0,7);g.fill();g.drawImage(landCached('cr'+n,80,136,q=>V.slice().sort((a,b)=>b[2]-a[2]).forEach(([a,w,h,l])=>spire(q,40+a,132-(h>60?4:0),w,h,l))),x-40,y-128);
    if(pu>.9){const h=V[0][2]*.7;g.fillStyle='#fff';g.fillRect(x-1,Math.round(y-h)-3,1,7);g.fillRect(x-4,Math.round(y-h),7,1);}return;}
  if(k==='glassgate'){g.save();g.globalCompositeOperation='lighter';for(let i=0;i<4;i++){const q=(t*.35+i/4)%1;g.fillStyle='rgba(120,226,255,'+(.3*(1-q)).toFixed(3)+')';g.beginPath();g.ellipse(x,y-44,6+q*24,10+q*38,0,0,7);g.fill();}g.restore();g.drawImage(gateArt(),x-64,y-138);
    for(let i=0;i<5;i++){const q=(t*.3+i*.21+p.h)%1;g.fillStyle='rgba(230,255,255,'+(1-q).toFixed(2)+')';g.fillRect(Math.round(x+Math.sin(i*2.4+q*3)*20),Math.round(y-6-q*92),2,2);}return;}
  if(k==='cathedral'){g.drawImage(cathedralArt(),x-192,y-342);g.save();g.globalCompositeOperation='lighter';const G=g.createRadialGradient(x,y-30,0,x,y-30,90);G.addColorStop(0,'rgba(255,246,214,'+(.4+.15*pu).toFixed(2)+')');G.addColorStop(1,'rgba(255,246,214,0)');g.fillStyle=G;g.fillRect(x-90,y-120,180,180);g.restore();return;}
  if(k==='pillar'){g.fillStyle='rgba(4,12,20,.45)';g.beginPath();g.ellipse(x,y+1,18,6,0,0,7);g.fill();g.drawImage(landCached('pil',48,160,q=>{spire(q,24,158,22,150,0);q.fillStyle='#0e2a36';q.fillRect(6,146,36,12);q.fillStyle='#3f98ac';q.fillRect(8,147,32,10);q.fillStyle='#d8ffff';q.fillRect(8,147,32,2);}),x-24,y-156);return;}
  if(k==='light'){g.save();g.globalCompositeOperation='lighter';const G=g.createLinearGradient(0,y-70,0,y+8);G.addColorStop(0,'rgba(255,248,220,0)');G.addColorStop(1,'rgba(255,248,220,'+(.5+.15*pu).toFixed(2)+')');g.fillStyle=G;g.fillRect(x-40,y-70,80,78);g.restore();}}
/* the ground of a land, painted over the plain one: colour by how deep you are, the drop at its edges, bridges and floors of glass */
function landGround(x,T,h){const TS=32,A=LANDS[Object.keys(LANDS).find(L=>landIs(L,T))],R=(c,X,Y,w,q)=>{x.fillStyle=c;x.fillRect(X,Y,w,q);};
  const open=t=>t!==' '&&t!=='X';
  for(let r=LO;r<HI;r++)for(let c=LO;c<HI;c++){const t=T(c,r),X=c*TS,Y=r*TS,q=h(c,r,140);
    if(!open(t)){const d=A.hall?['#050912','#070d18']:['#0a2430','#0c2a38'];R(d[(c+r)&1],X,Y,TS,TS);for(let i=0;i<3;i++)if(h(c,r,150+i)<.3)R(A.hall?'#16283a':['#2c6a7a','#4a98a8','#1a4654'][i],X+Math.floor(h(c,r,160+i)*30),Y+Math.floor(h(c,r,170+i)*30),i?1:2,i?1:2);continue;}
    if(A.hall){if(t==='#')continue;const m=(c+r)&1;R(m?'#1c3848':'#254a5c',X,Y,TS,TS);R(m?'#28505f':'#34647a',X+1,Y+1,TS-2,1);R(m?'#28505f':'#34647a',X+1,Y+1,1,TS-2);R('#122634',X,Y+31,TS,1);R('#122634',X+31,Y,1,TS);
      R('rgba(190,240,255,.10)',X+6+Math.floor(q*10),Y+4,3,24);if(t===':'){R(m?'#5a2a5e':'#6a3470',X,Y,TS,TS);R('rgba(255,220,250,.10)',X,Y+(r&1)*16,TS,3);if(T(c-1,r)!==':')R('#e0b860',X+1,Y,3,TS);if(T(c+1,r)!==':')R('#e0b860',X+28,Y,3,TS);}
      if(q>.86){x.strokeStyle='rgba(200,246,255,.5)';x.lineWidth=1;x.beginPath();x.moveTo(X+4,Y+6);x.lineTo(X+14,Y+13);x.lineTo(X+12,Y+22);x.moveTo(X+14,Y+13);x.lineTo(X+27,Y+17);x.stroke();}continue;}
    if(t==='y'){R('#0c2a38',X,Y,TS,TS);R('rgba(120,214,236,.55)',X,Y,TS,TS);R('rgba(232,255,255,.75)',X,Y+3,TS,2);R('rgba(20,70,90,.6)',X,Y+28,TS,4);R('rgba(255,255,255,.35)',X+5+(r&3)*3,Y+8,2,16);if(T(c-1,r)!=='y')R('#e8ffff',X,Y,3,TS);if(T(c+1,r)!=='y')R('#e8ffff',X+29,Y,3,TS);continue;}
    if(t==='~'){R('#16305c',X,Y,TS,TS);R('#1d3e72',X,Y,TS,14);for(let i=0;i<3;i++){const w=6+Math.floor(h(c,r,230+i)*16);R(['rgba(150,220,255,.30)','rgba(220,190,255,.22)','rgba(240,255,255,.35)'][i],X+Math.floor(h(c,r,240+i)*(TS-w)),Y+4+i*10+Math.floor(h(c,r,250+i)*4),w,1);}
      if(T(c,r-1)!=='~'){R('#e4ffff',X,Y,TS,2);R('#4aa8c0',X,Y+2,TS,5);R('#0e2248',X,Y+7,TS,2);}if(T(c-1,r)!=='~')R('#a8ecf6',X,Y,3,TS);if(T(c+1,r)!=='~')R('#a8ecf6',X+29,Y,3,TS);if(T(c,r+1)!=='~')R('#e4ffff',X,Y+29,TS,3);continue;}
    const k=Math.max(0,Math.min(1,1-(r+4)/40));if(ART2&&t!==':'){const w=Math.max(0,Math.min(1,(7-r)/5));ART2.ground(x,[['fields',1]],c,r,X,Y);R('rgba(20,40,92,'+(.12+.22*k).toFixed(2)+')',X,Y,TS,TS);if(h(c,r,304)<.14)ART2.spr(x,'detail/'+(h(c,r,305)<w?'front':'fields')+'/'+Math.floor(h(c,r,306)*3),X,Y,0,true);}else{x.save();x.globalCompositeOperation='color';R('rgba('+[Math.round((ART2?130:96)+k*(ART2?36:70)),Math.round((ART2?196:176)+k*(ART2?10:30)),Math.round((ART2?216:168)+k*(ART2?22:70))].join(',')+',.92)',X,Y,TS,TS);x.restore();}
    if(t===':'){x.save();x.globalCompositeOperation='screen';R('rgba(110,200,226,'+(.22+.22*k).toFixed(2)+')',X,Y,TS,TS);x.restore();R('rgba(240,255,255,.35)',X+Math.floor(q*24),Y+Math.floor(h(c,r,141)*24),5,1);}
    else{if(!ART2){x.save();x.globalCompositeOperation='screen';R('rgba(150,220,240,'+(.05+.2*k).toFixed(2)+')',X,Y,TS,TS);x.restore();}
      for(let i=0;i<4;i++)if(h(c,r,180+i)<(ART2?.12+k*.14:.35+k*.4)){const a=X+Math.floor(h(c,r,190+i)*28),b=Y+6+Math.floor(h(c,r,200+i)*22),q2=3+Math.floor(h(c,r,210+i)*5);R('#1c5866',a,b-q2,2,q2+1);R(i&1?'#a8f0fa':'#66ccdc',a,b-q2,1,q2);}}
    if(q>.9-.12*k){x.strokeStyle='rgba(216,250,255,.6)';x.lineWidth=1;x.beginPath();x.moveTo(X+2,Y+9);x.lineTo(X+11,Y+14);x.lineTo(X+9,Y+25);x.moveTo(X+11,Y+14);x.lineTo(X+22,Y+11);x.lineTo(X+30,Y+19);x.stroke();}}
  // the edges: a lit rim, and a face of broken glass falling into the dark
  for(let r=LO;r<HI;r++)for(let c=LO;c<HI;c++){const t=T(c,r),X=c*TS,Y=r*TS;if(A.hall&&t==='#'){const face=open(T(c,r+1))&&T(c,r+1)!=='#';R('#0a1822',X,Y,TS,TS);R('#173444',X+1,Y+1,TS-2,face?12:TS-2);
        if(face){R('#20485a',X,Y+13,TS,19);if(ART2&&r===2){R('#2f6478',X,Y+13,TS,2);continue;}R('#0a1822',X+9,Y+14,14,18);const q=['#8a6ae0','#e07ab8','#5cc4d8','#e8c060'][((c%4)+4)%4];R(q,X+10,Y+15,12,17);R('rgba(255,255,255,.35)',X+11,Y+16,2,15);R('#0a1822',X+15,Y+15,2,17);R('#0a1822',X+10,Y+22,12,2);}continue;}
    if(!open(t)||t==='y'||t==='#')continue;
    if(!open(T(c,r-1)))R('rgba(226,255,255,.8)',X,Y,TS,2);if(!open(T(c-1,r)))R('rgba(226,255,255,.65)',X,Y,2,TS);if(!open(T(c+1,r)))R('rgba(20,70,86,.8)',X+30,Y,2,TS);
    if(!open(T(c,r+1))&&T(c,r+1)!=='X'){R('rgba(226,255,255,.7)',X,Y+30,TS,2);for(let i=0;i<8;i++){const q=20+Math.floor(h(c*8+i,r,220)*42);R(A.hall?['#1c3848','#2b5468','#122634'][i%3]:['#3f98ac','#7fd6e6','#1e5666','#5cb8cc'][(i+Math.floor(h(c,r,221)*4))%4],X+i*4,Y+32,4,q);R('#0c2a38',X+i*4+3,Y+32,1,q);R('rgba(6,18,26,.45)',X+i*4,Y+32+Math.floor(q*.55),4,Math.ceil(q*.45));}}}
}
const landIs=(L,T)=>{for(let r=LO;r<HI;r+=5)for(let c=LO;c<HI;c+=5)if(T(c,r)!==mapAt(L,c,r))return false;return true;};
/* light from the glass itself: it wakes as the day goes */
function landLight(lg,glow,props,camX,camY,BW,BH,t,nk){const A=LANDS[S.L];if(!A)return;if(A.hall){lg.globalCompositeOperation='source-over';lg.fillStyle='rgb(104,122,158)';lg.fillRect(0,0,BW,BH);lg.globalCompositeOperation='lighter';glow(S.px*32+16-camX,S.pz*32-camY,130,'255,214,170',.7);
    const n=NODES.find(n=>n.enemy==='nhal');glow(n.c*32+16-camX,n.r*32-30-camY,230,'190,240,255',.75);glow(16*32+16-camX,29*32-camY,150,'255,244,210',.8);if(ART2){glow(16*32+16-camX,-30-camY,210,'214,170,255',.6);glow(16*32+16-camX,-30-camY,110,'255,226,180',.5);}
    for(let r=9;r<27;r+=3)for(const [c,q] of [[8,'150,110,235'],[24,'235,130,190']]){const x=c*32+16-camX,y=r*32-camY;if(x>-90&&x<BW+90&&y>-90&&y<BH+90)glow(x,y,76,q,.5);}return;}
  for(const p of props)if(p.f==='land'){const x=p.c*32+16-camX,y=p.y-camY;if(x<-200||x>BW+200||y<-40||y>BH+300)continue;if(p.k==='crystal')glow(x,y-40,70,'120,220,245',.18+.55*Math.min(1,nk));else if(p.k==='cathedral')glow(x,y-120,240,'230,240,255',.35+.6*Math.min(1,nk));else if(p.k==='glassgate')glow(x,y-50,90,'150,235,255',.4);}}
/* what hangs in the air: slow glints, and in the cathedral, shafts of coloured light */
function landAir(g,camX,camY,BW,BH,t){const A=LANDS[S.L];if(!A)return;g.save();g.globalCompositeOperation='lighter';
  if(A.hall)for(let i=0;i<6;i++){const y=(10+i*3)*32-camY,l=i&1,x=(l?24:8)*32+16-camX;if(y<-120||y>BH+60)continue;g.fillStyle=['rgba(150,110,235,.10)','rgba(235,130,190,.10)','rgba(110,210,235,.10)'][i%3];g.beginPath();g.moveTo(x,y-46);g.lineTo(x+(l?-1:1)*150,y+54);g.lineTo(x+(l?-1:1)*110,y+92);g.lineTo(x,y-14);g.fill();}
  for(let i=0;i<34;i++){const x=((i*97.3+t*(4+i%5))-camX*.9)%BW,y=((i*61.7-t*(5+i%4)*1.3)-camY*.9)%BH,X=Math.round(x<0?x+BW:x),Y=Math.round(y<0?y+BH:y),p=Math.sin(t*2+i*1.7);if(p<.1)continue;g.fillStyle='rgba(206,248,255,'+(p*.75).toFixed(2)+')';g.fillRect(X,Y,i%7?1:2,i%7?1:2);if(i%7===0&&p>.8){g.fillRect(X-2,Y,6,1);g.fillRect(X,Y-2,1,6);}}
  g.restore();}
/* the painting shown while a land is made ready */
function landPaint(g,L){const W2=216,H2=360,hall=L==='L_nhal2',home=!LANDS[L],h=(a,b)=>{const q=Math.sin(a*127.1+b*311.7)*43758.5453;return q-Math.floor(q);};
  const S1=home?[[26,22,48],[120,60,64],[226,140,72]]:hall?[[6,8,22],[26,30,70],[96,70,130]]:[[8,20,48],[30,92,122],[164,226,226]];
  for(let y=0;y<H2;y+=2){const k=y/H2*1.6,i=k<1?0:1,q=Math.min(1,k-i),c=S1[i].map((v,n)=>Math.round(v+(S1[i+1][n]-v)*q));g.fillStyle='rgb('+c+')';g.fillRect(0,y,W2,2);}
  for(let i=0;i<70;i++){g.fillStyle='rgba(255,255,255,'+(.2+.7*h(i,3)).toFixed(2)+')';g.fillRect(Math.floor(h(i,1)*W2),Math.floor(h(i,2)*170),1,1);}
  if(home){for(let j=0;j<3;j++){g.fillStyle=['#4a3448','#34283a','#1c1a22'][j];for(let x=0;x<W2;x++){const y=210+j*34+Math.sin(x*.05+j*2)*10+Math.sin(x*.13+j)*4;g.fillRect(x,Math.round(y),1,H2);}}for(let i=0;i<16;i++)spire(g,h(i,5)*W2,300+h(i,6)*50,16,60+h(i,7)*40,0,['#0c1014','#14202a','#1a2a32','#24363c','#2e4448']);return;}
  g.globalCompositeOperation='lighter';for(let b=0;b<3;b++)for(let x=0;x<W2;x++){const y=70+b*22+Math.sin(x*.03+b*1.7)*18+Math.sin(x*.08+b)*6;g.fillStyle=['rgba(90,240,210,.07)','rgba(150,120,250,.07)','rgba(240,130,200,.05)'][b];g.fillRect(x,Math.round(y),1,46);}g.globalCompositeOperation='source-over';
  if(hall){for(let i=5;i>=0;i--){const k=1-i/6,d=26+k*92,yb=236+k*110;for(const s of [-1,1])spire(g,108+s*d,yb,8+k*20,130+k*250,-s*k*12,i>3?['#0a1826','#16324a','#22506a','#3a7890','#5ca0b4']:undefined);}
    const G=g.createRadialGradient(108,196,0,108,196,90);G.addColorStop(0,'rgba(240,255,255,.95)');G.addColorStop(1,'rgba(150,230,255,0)');g.fillStyle=G;g.fillRect(0,90,W2,220);g.fillStyle='#0d1e2e';for(let j=0;j<130;j++)g.fillRect(108-(10+j*.9),232+j,(10+j*.9)*2,1);g.fillStyle='rgba(180,240,255,.25)';for(let j=0;j<130;j+=9)g.fillRect(108-(8+j*.8),234+j,(8+j*.8)*2,2);}
  else{const far=['#1c4a5e','#28647a','#357c90','#4c96a8','#70b4c0'];for(let i=0;i<22;i++)spire(g,h(i,11)*W2,232,6+h(i,12)*8,30+h(i,13)*70,(h(i,14)-.5)*10,far);const c=cathedralArt();g.imageSmoothingEnabled=true;g.drawImage(c,108-74,236-136,148,136);g.imageSmoothingEnabled=false;
    for(let j=0;j<3;j++){g.fillStyle=['#2f8294','#1e5c70','#0e3040'][j];for(let x=0;x<W2;x++)g.fillRect(x,Math.round(230+j*36+Math.sin(x*.045+j*2.2)*7),1,H2);}g.fillStyle='rgba(214,252,255,.75)';for(let j=0;j<120;j++){const w=2+j*.26;g.fillRect(Math.round(108+Math.sin(j*.045)*16-w/2),234+j,Math.round(w),1);}
    for(let i=0;i<9;i++){const s=i&1?1:-1;spire(g,108+s*(58+h(i,21)*56),268+i*12,12+i*2,60+i*17,s*(4+i));}}
  g.fillStyle='#0a0c12';g.fillRect(105,300,7,14);g.fillRect(106,294,5,6);g.fillRect(103,303,2,8);g.fillStyle='#ffcf80';g.fillRect(113,306,2,3);}
