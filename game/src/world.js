function render(){
  if(S.end==='fallen'&&S.screen==='map'){S.c=null;S.screen='ending';} // v0.20: at 100 Stir Emberfall falls asleep
  head();
  const map=S.screen==='map',fight=S.screen==='combat'&&!!world;
  $('view').style.display=map||fight?'block':'none';
  $('view').className=fight?'arena':'';
  $('main').style.display=map?'none':'flex';
  let html=V[S.screen]();
  if(S.screen==='combat'){
    const c=S.c,e=EN[c.key];
    if(world)$('foebar').innerHTML=`<div class="nm"><b>${c.name}</b><small class="num" id="fht">${c.hp}/${c.maxHp}</small></div><div class="bar e"><i id="fhb" style="width:${c.hp/c.maxHp*100}%"></i></div><div class="kd"><small>${e.kind}</small>${mateRow(c,e)}</div>`;
    else html=`<div class="panel row"><img class="portrait" alt="" src="${portrait(e.spr)}"><div><h2>${c.name}</h2><span class="dim num">${e.kind}. <span id="fht">${c.hp}/${c.maxHp}</span></span><div class="bar e"><i id="fhb" style="width:${c.hp/c.maxHp*100}%"></i></div></div></div>`+html;
  }else $('foebar').innerHTML='';
  $('main').innerHTML=html;$('main').classList.toggle('fight',S.screen==='combat');
  {const mb=fight?$('main').querySelector('.movebar'):null,ch=fight?$('main').querySelector('.fchips'):null,fm=$('fmove');if(fm){fm.innerHTML='';if(ch)fm.appendChild(ch);if(mb)fm.appendChild(mb);}} // v0.31: and the state chips above them // v0.29 (review 2 cleanup 3): moves and distance sit on the fight picture, so Strike and Guard move up
  $('main').scrollTop=0;if(jumpTo){const el=document.getElementById(jumpTo);jumpTo='';if(el)el.scrollIntoView({block:'start'});} // v0.28: the Stir card
  $('snd').firstElementChild.textContent=audio.isOn()?'Sound':'Muted';
  if(S.flags&&S.flags.lootfx&&S.screen==='notice'){sfx(S.flags.lootfx==='legendary'?'legend':'epic');S.flags.lootfx=null;} // v0.24: a loot moment rings
  if(S.screen==='combat'&&lastScr!=='combat'&&S.c)fightIntro(S.c);lastScr=S.screen; // v0.11: every fight opens with a wipe; bosses with their own intro
  audio.setMode(S.screen==='combat'?'fight':'calm');audio.setStir((S.stir||0)/100);
  if(world)world.sync();
  try{
    if(S.screen==='ending'||S.screen==='title'){if(S.screen==='ending')localStorage.removeItem(SAVE);}
    else localStorage.setItem(SAVE,JSON.stringify(S));
  }catch(e){}
}

/* ---------- v0.11: fight intros. Every fight opens with a wipe; demigods, champions and Oruun get their own full-screen intro ---------- */
let lastScr=null;
const INTRO={ // colours, background pattern and one short line for each demigod
 vessa:{c:['#3a2a50','#f0d060','#fff6c0'],pat:'rays',line:'"Put out your hand."'},
 hob:{c:['#123a36','#4aa890','#7fd8c8'],pat:'waves',line:'"You look warm. Come under."'},
 cinder:{c:['#3a1408','#d8782a','#f0d060'],pat:'flames',line:'"You look like you would burn."'},
 brakka:{c:['#1e2a12','#4a8f32','#8a6a3a'],pat:'zig',line:'"The gate is shut."'},
 aldous:{c:['#24201a','#d8c8a0','#f0d060'],pat:'rings',line:'"Kneel. It is easier."'},
 skarn:{c:['#1a1e2e','#5a4a6a','#f0d060'],pat:'bolts',line:'"Hold your shield up nice and high."'},
 rust:{c:['#2a1a12','#a84a32','#b8bcc4'],pat:'checker',line:'"Strike, then."'},
 corve:{c:['#16241a','#3a5a2a','#d8b84a'],pat:'stripes',line:'"Prey that swims is prey."'},
 twin:{c:['#26262a','#8a8680','#d8d0c0'],pat:'mirror',line:'"Twice." "Twice."'},
 silk:{c:['#1a0e1e','#5a4a6a','#e04a3a'],pat:'web',line:'"Every well ends in my lap."'},
 gorm:{c:['#1e140a','#6a4a2a','#7fd860'],pat:'roots',line:'"Stand still while the ground decides."'},
 nhal:{c:['#102030','#8ad0f0','#dc84e6'],pat:'shards',line:'"Cast at me. Please."'},
 oruun:{c:['#14081e','#7a48b0','#ff8af0'],pat:'spiral',line:'"Whose dream are you?"'}
};
const STYLEC={melee:['#3a1410','#c8503a','#ffb0a0'],ranged:['#12261a','#4a8f32','#c8f0a0'],magic:['#1e1230','#7a48b0','#f0c0ff']};
function introBg(t,w,h){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d'),[a,b,c]=t.c,cx=w/2,cy=h/2,R=Math.hypot(w,h);
  x.fillStyle=a;x.fillRect(0,0,w,h);x.fillStyle=b;x.strokeStyle=b;const rng=mulberry(w+h+t.pat.length*31);
  const P={
   rays(){for(let i=0;i<24;i+=2){x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R,i*Math.PI/12,(i+1)*Math.PI/12);x.fill();}},
   spiral(){for(let i=0;i<12;i++){x.beginPath();for(let r=0;r<R;r+=4){const an=i*Math.PI/6+r/60;x.lineTo(cx+Math.cos(an)*r,cy+Math.sin(an)*r);}x.lineWidth=14;x.stroke();}},
   rings(){for(let r=R;r>0;r-=36){x.beginPath();x.arc(cx,cy,r,0,7);x.fillStyle=(r/36|0)%2?b:a;x.fill();}},
   waves(){for(let y=-40;y<h+40;y+=34){x.beginPath();x.moveTo(0,h);for(let i=0;i<=w;i+=8)x.lineTo(i,y+Math.sin(i/40+y)*10);x.lineTo(w,y+40);x.lineTo(0,y+40);x.closePath();x.fillStyle=(y/34|0)%2?b:a;x.fill();}},
   flames(){for(let i=0;i<w;i+=26){const hh=h*(.35+rng()*.5);x.beginPath();x.moveTo(i-6,h);x.quadraticCurveTo(i+4,h-hh*.6,i+13,h-hh);x.quadraticCurveTo(i+22,h-hh*.5,i+32,h);x.fillStyle=rng()<.5?b:c;x.globalAlpha=.75;x.fill();x.globalAlpha=1;}},
   zig(){x.lineWidth=12;for(let y=0;y<h+40;y+=40){x.beginPath();for(let i=0;i<=w;i+=20)x.lineTo(i,y+((i/20)%2?14:-14));x.stroke();}},
   bolts(){for(let i=-h;i<w;i+=46){x.beginPath();x.moveTo(i,0);x.lineTo(i+h,h);x.lineWidth=18;x.stroke();}x.strokeStyle=c;x.lineWidth=3;for(let k=0;k<5;k++){let px=rng()*w,py=0;x.beginPath();x.moveTo(px,py);while(py<h){px+=rng()*30-15;py+=20+rng()*20;x.lineTo(px,py);}x.stroke();}},
   checker(){const s=34;for(let j=0;j<h/s+1;j++)for(let i=0;i<w/s+1;i++)if((i+j)%2){x.fillRect(i*s,j*s,s,s);}},
   stripes(){x.lineWidth=16;for(let i=-h;i<w+h;i+=40){x.beginPath();x.moveTo(i,0);x.lineTo(i-h*.6,h);x.stroke();}},
   mirror(){x.fillRect(0,0,w/2,h);x.fillStyle=c;for(let y=0;y<h;y+=28){x.fillRect(w/2-4,y,8,14);}},
   web(){x.lineWidth=2;x.strokeStyle=c;x.globalAlpha=.55;for(let i=0;i<16;i++){x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(i*Math.PI/8)*R,cy+Math.sin(i*Math.PI/8)*R);x.stroke();}
     for(let r=30;r<R;r+=34){x.beginPath();for(let i=0;i<=16;i++){const an=i*Math.PI/8,rr=r-(i%2)*6;x.lineTo(cx+Math.cos(an)*rr,cy+Math.sin(an)*rr);}x.stroke();}x.globalAlpha=1;},
   roots(){x.lineWidth=6;for(let k=0;k<14;k++){let px=rng()*w,py=0;x.beginPath();x.moveTo(px,py);while(py<h){px+=rng()*24-12;py+=12;x.lineTo(px,py);}x.stroke();}},
   shards(){for(let k=0;k<40;k++){const px=rng()*w,py=rng()*h,s=20+rng()*60;x.beginPath();x.moveTo(px,py);x.lineTo(px+s*(rng()-.5),py+s);x.lineTo(px+s*(rng()-.2),py+s*.3);x.closePath();x.fillStyle=rng()<.5?b:c;x.globalAlpha=.6;x.fill();}x.globalAlpha=1;},
   crown(){for(let i=0;i<24;i+=2){x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R,i*Math.PI/12,(i+1)*Math.PI/12);x.fill();}x.fillStyle=c;x.globalAlpha=.25;x.fillRect(0,cy-30,w,60);x.globalAlpha=1;}
  };(P[t.pat]||P.rays)();
  return cv;
}
function fightIntro(c){
  if(window.NOFX||window.NOINTRO)return;
  const e=EN[c.key];if(!e)return;const old=$('intro');if(old)old.remove();
  const big=!e.mob||e.champ||e.qb,still=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  const t=INTRO[c.key]||(e.champ||e.qb?{c:[...STYLEC[e.style]].map((v,i)=>i===2?'#e8c25a':v),pat:'crown',line:(e.tell||'').split('. ')[0].replace(/\.?$/,'.')}:{c:STYLEC[e.style]||STYLEC.magic,pat:'stripes'});
  const el=document.createElement('div');el.id='intro';el.className=(big?'big':'small')+(still?' still':'');el.setAttribute('role','dialog');el.setAttribute('aria-label',c.name);
  const app=$('app').getBoundingClientRect(),w=Math.round(app.width),h=Math.round(app.height);
  let bars='';for(let i=0;i<8;i++)bars+=`<i style="top:${i*12.5}%;background:${t.c[0]};animation-delay:${i*28}ms" class="${i%2?'l':'r'}"></i>`;
  if(!big){
    const who=c.charge?'You charge the '+c.name+'!':c.foeCharge?'The '+c.name+' charges!':c.name+' blocks the way!';
    el.innerHTML=`<div class="bars">${bars}</div><div class="cap" style="color:${t.c[2]}">${who}</div>`;
    document.body.appendChild(el);sfx('wipe');
    const end=()=>{el.classList.add('out');setTimeout(()=>el.remove(),200);};el.addEventListener('click',end);setTimeout(end,still?300:720);return;
  }
  const sub=e.boss?(S.woke?'He is awake':'The last fight'):e.champ?'Crowned champion':e.qb?'Your own story':'Seal '+(sealsDone()+1)+' of 12';
  const bg=introBg(t,Math.round(w*1.6),Math.round(h*1.6));bg.className='ibg '+t.pat;
  el.innerHTML=`<div class="bars">${bars}</div><div class="stage" style="--c0:${t.c[0]};--c1:${t.c[1]};--c2:${t.c[2]}">
    <div class="band top"><img class="foe" alt="" src="${url(e.spr)}"></div>
    <div class="band bot"><img class="me" alt="" src="${url(heroName(S.style,S.cls))}"></div>
    <div class="vs">VS</div>
    <div class="plate"><small>${sub}</small><b>${c.name}</b><span>${e.kind}</span></div>
    <div class="plate mine"><small style="color:${REGION[titleOf()].col}">${titleName()}</small><b>${S.name||'You'}</b><span>Level ${S.lvl}</span></div>
    <div class="line">${t.line||''}</div><div class="skip">Tap to fight</div></div>`;
  el.querySelector('.stage').prepend(bg);
  document.body.appendChild(el);sfx('wipe');setTimeout(()=>sfx('intro'),330);setTimeout(()=>sfx('vs'),900);
  let done=false;const end=()=>{if(done)return;done=true;el.classList.add('out');setTimeout(()=>el.remove(),260);};
  el.addEventListener('click',()=>{if(Date.now()-t0>250)end();});const t0=Date.now();setTimeout(end,still?1600:3000);
}

/* ---------- the 3D world: two layers of pixel-art tiles, lit per vertex, with fog of war ---------- */
const YS=0.7;
const HG={s:new Float32Array(W*HH),d:new Float32Array(W*HH)};
(function(){
  for(const L of ['s','d'])for(let r=0;r<HH;r++)for(let c=0;c<W;c++){
    const t=MAPS[L][r][c],n=(c*7+r*13)%3;
    if(L==='d'){HG.d[r*W+c]=t==='#'?1.15+n*.12:t==='~'?-.5:0;continue;}
    let b=+SHGT[r][c];
    if(t==='#'){let m=0;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const rr=r+dr,cc=c+dc;if(rr>=0&&cc>=0&&rr<HH&&cc<W&&MAPS.s[rr][cc]!=='#')m=Math.max(m,+SHGT[rr][cc]);}b=m+1.6+n*.45;}
    else if(t==='~'||t==='F')b-=.5;
    HG.s[r*W+c]=b;
  }
  for(const L in ARENAHG)HG[L]=ARENAHG[L]; // v0.19: boss arenas
})();
const hgt=(L,c,r)=>(c<0||r<0||c>=W||r>=HH)?(L==='d'?1.3:-2):HG[L][r*W+c];
function look(L,t,c,r){
  const h=(c*31+r*17)%4,d=(c*53+r*29+c*r*7)%23,G={top:'grass',v:h};
  if(isArenaL(L))return arenaLook(arenaOfL(L),t,c,r,h,d);
  if(L==='d'){
    const F={top:'cave',v:h%2};
    switch(t){
      case '#':return {top:'cavetop',v:0,side:'cavewall'};
      case '~':return {top:'water',v:h%2,anim:3};
      case 'c':return {...F,up:'column',big:.12,shadow:1};
      case 'C':return {...F,up:'crystal',big:.1,light:[.7,.85,1.25]};
      case 'm':return {...F,up:'mushroom',light:[1.2,.75,1.15]};
      case 'o':return {...F,up:'rock',shadow:1};
      case 'W':return {...F,up:'web',big:.05,gated:'kindle'};
      case 'R':return {...F,up:'rubble',big:.1,gated:'quake'};
      case '^':return {top:'stairs',v:0};
      case ':':return d%4===0?{top:'cave',v:3,light:[.5,1.15,1.05],moss:1}:{top:'cave',v:2}; // v0.36 (looks): glow-moss along the deep's long walks lights the way on
      default:return F;
    }
  }
  switch(t){
    case '#':return {top:'stone',v:h%2,side:'cliff'};
    case '~':{const dx=(c-16)/5.5,dz=(r-3)/2;return {top:dx*dx+dz*dz<1?'god':'water',v:h%2,anim:3};}
    case 'F':return {top:'water',v:h%2,anim:3};
    case '"':return {top:'barley',v:h%2,anim:2};
    case 'r':return {top:'marsh',v:h%2,up:'reeds',sway:1};
    case 't':return {...G,up:'tree',big:.22,sway:1,shadow:1};
    case 'a':return {...G,up:'apple',big:.22,sway:1,shadow:1};
    case 'p':return {...G,up:'pine',big:.22,sway:1,shadow:1};
    case 'o':return {...G,up:'rock',shadow:1};
    case 'c':return {...G,up:'column',big:.12,shadow:1};
    case 'g':return {...G,up:'grave',shadow:1};
    case 'x':return {...G,up:'bramble',big:.1,shadow:1};
    case 'f':return {...G,up:'fence'};
    case 'M':return {...G,up:'mill',big:.5,sway:1,shadow:1};
    case 'K':return {...G,up:'kiln',big:.25,sway:1,shadow:1,smoke:1,light:[1.3,1,.7]};
    case 'h':return {top:'path',v:h%2,up:(c+r)%2?'house':'house2',big:.3,shadow:1,smoke:1,light:[1.35,1.1,.75]};
    case 'i':return {top:'path',v:h%2,up:'idol',big:.12,shadow:1};
    case 's':return {top:'stairs',v:0};
    case 'b':return {top:'planks',v:0};
    case 'q':return {top:'quarry',v:h%2};
    case 'v':return {top:'down',v:0};
    case 'G':return {top:'stone',v:0,up:'gate',big:.9,shadow:1,gated:'gate'};
    case 'u':return {...G,up:'thicket',big:.05,gated:'kindle'};
    case '.':return {...G,up:d===0?'flowers':d<3?'tuft':null};
    default:return {top:'path',v:h%2};
  }
}
function arenaLook(A,t,c,r,h,d){ // v0.19: an arena's floors and props, in its own palette
  const fl=A.floor,F={top:fl['.'],v:h%2},side=A.side;
  const P=(up,o)=>({...F,up,shadow:1,...o});
  switch(t){
    case '#':return A.deep?{top:'cavetop',v:0,side:'cavewall'}:{top:'stone',v:h%2,side};
    case '~':return {top:A.god&&(c+r)%3?'god':'water',v:h%2,anim:3,side};
    case '=':return {top:A.deep?'cave':'stone',v:1,side:A.deep?'cavewall':'cliff'};
    case 'r':return {top:'marsh',v:h%2,up:'reeds',sway:1,side};
    case 'b':return {top:'planks',v:0,side};
    case ',':return {top:fl[','],v:fl[',']==='barley'?h%2:(h+1)%2,anim:fl[',']==='barley'?2:fl[',']==='starvein'?2:0,side};
    case ':':return {top:fl[':'],v:h%2,side};
    case 'o':return P('rock');case 'c':return P('column',{big:.12});case 'i':return P('idol',{big:.12,...(A.god?{light:[1.25,.7,1.35]}:{})});case 'g':return P('grave');
    case 't':return P('tree',{big:.22,sway:1});case 'p':return P('pine',{big:.22,sway:1});case 'x':return P('bramble',{big:.1});case 'f':return {...F,up:'fence',side};
    case 'M':return P('mill',{big:.5,sway:1});case 'K':return P('kiln',{big:.25,smoke:1,light:[1.3,1,.7]});
    case 'C':return P('crystal',{big:.1,light:[.7,.85,1.25]});case 'm':return P('mushroom',{light:[1.2,.75,1.15]});
    default:return {...F,up:fl['.']==='grass'&&d===0?'flowers':fl['.']==='grass'&&d<3?'tuft':null,side};
  }
}
let world=null;
function buildWorld(){
  const COLS=32,ROWS=32,AT=document.createElement('canvas');AT.width=1024;AT.height=1024;const ax=AT.getContext('2d');
  const cells={};let nCell=0;
  function cell(k,make){if(k in cells)return cells[k];const i=nCell++;if(i>=COLS*ROWS)throw new Error('tile atlas full');ax.drawImage(make(),(i%COLS)*32,Math.floor(i/COLS)*32);return cells[k]=i;}
  function uvOf(ci,vf){const e=.5/1024,u0=(ci%COLS)/COLS+e,u1=(ci%COLS+1)/COLS-e,v1=1-Math.floor(ci/COLS)/ROWS-e,v0=v1-(1/ROWS-2*e)*vf;return [u0,v1,u1,v1,u1,v0,u0,v0];}
  const mkTex=cv=>{const t=new THREE.CanvasTexture(cv);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;return t;};
  const scene=new THREE.Scene(),DIRS=[[0,-1],[1,0],[0,1],[-1,0]];
  const blobMat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(spr('blob')),transparent:true,depthWrite:false,opacity:.75});
  const LAY={};
  for(const L of Object.keys(MAPS)){
    const LK=MAPS[L].map((row,r)=>[...row].map((t,c)=>look(L,t,c,r)));
    const cls=(c,r)=>(c<0||r<0||c>=W||r>=HH)?null:LK[r][c].top;
    const nbOf=(c,r)=>{const me=cls(c,r),h=hgt(L,c,r);
      return DIRS.map(([dc,dr])=>{const o=cls(c+dc,r+dr);if(!o)return '';
        if(me==='water'||me==='god')return o==='water'||o==='god'?'':(o==='stone'||o==='cavetop')?'shade':L==='d'?'':'shore';
        if(me==='stone')return hgt(L,c+dc,r+dr)<h-.3?'rim':'';
        return PRI[me]&&PRI[o]>PRI[me]&&Math.abs(hgt(L,c+dc,r+dr)-h)<.01?o:'';});};
    const anims=[],spos=[],suv=[],sidx=[],smokers=[],mossers=[],lights=[],gated=[];
    function batch(){const B={pos:[],uv:[],base:[],idx:[],tile:[]};
      B.quad=(a,b,c2,d,ci,sh,vf,tile)=>{const n=B.pos.length/3;
        B.pos.push(...a,...b,...c2,...d);B.uv.push(...uvOf(ci,vf||1));
        for(let i=0;i<4;i++){const s=typeof sh==='number'?sh:sh[i];B.base.push(s,s,s);B.tile.push(tile);}
        B.idx.push(n,n+3,n+2,n,n+2,n+1);return n/4;};return B;}
    const LAND=batch(),PROPS=batch(),quad=LAND.quad;
    function wall(p,q,top,bottom,ci,sh,tile){const T=top,g=y=>sh*(.55+.45*(y-bottom)/(T-bottom));
      while(top-bottom>.01){const h=Math.min(1,top-bottom);quad([p[0],top,p[1]],[q[0],top,q[1]],[q[0],top-h,q[1]],[p[0],top-h,p[1]],ci,[g(top),g(top),g(top-h),g(top-h)],h,tile);top-=h;}}
    const ao=(c,r,cx,cz)=>{const h=hgt(L,c,r);let n=0;[[cx-1,cz-1],[cx,cz-1],[cx-1,cz],[cx,cz]].forEach(([a,b])=>{if(hgt(L,a,b)>h+.4)n++;});return Math.max(.42,1-.2*n);};
    for(let r=0;r<HH;r++)for(let c=0;c<W;c++){
      if(MAPS[L][r][c]===' ')continue; // v0.19: the void around an arena
      const T=LK[r][c],y=hgt(L,c,r)*YS,nb=nbOf(c,r),fr=T.anim||1,cs=[],tile=r*W+c;
      for(let f=0;f<fr;f++)cs.push(cell([T.top,T.v,nb,f].join('|'),()=>tileCanvas(T.top,T.v,nb,f)));
      const q=quad([c,y,r],[c+1,y,r],[c+1,y,r+1],[c,y,r+1],cs[0],[ao(c,r,c,r),ao(c,r,c+1,r),ao(c,r,c+1,r+1),ao(c,r,c,r+1)],1,tile);
      if(fr>1)anims.push({B:LAND,q,cells:cs,off:(c*3+r*5)%fr,slow:fr===3?1:2});
      const sk=T.side||(L==='d'?'cavewall':'earth'),sd=cell(sk,()=>tileCanvas(sk,0));
      const ys=hgt(L,c,r+1)*YS,ye=hgt(L,c+1,r)*YS,yw=hgt(L,c-1,r)*YS;
      if(ys<y)wall([c,r+1],[c+1,r+1],y,ys,sd,.86,tile);
      if(ye<y)wall([c+1,r+1],[c+1,r],y,ye,sd,.58,tile);
      if(yw<y)wall([c,r],[c,r+1],y,yw,sd,.58,tile);
      if(T.light)lights.push([c+.5,r+.5,T.light]);if(T.moss)mossers.push([c+.5,hgt(L,c,r)*YS+.06,r+.5]); // v0.36: glow-moss in the deep
    }
    for(let r=0;r<HH;r++)for(let c=0;c<W;c++){
      if(MAPS[L][r][c]===' ')continue;const T=LK[r][c],y=hgt(L,c,r)*YS;if(!T.up)continue;
      const big=T.big||0,a=cell('s'+T.up,()=>spr(T.up,0)),tile=r*W+c;
      const q=PROPS.quad([c-big,y+1.15+big*2,r],[c+1+big,y+1.15+big*2,r],[c+1+big,y,r+.75],[c-big,y,r+.75],a,1,1,tile);
      if(T.sway)anims.push({B:PROPS,q,cells:[a,cell('s'+T.up+'b',()=>spr(T.up,1))],off:(c*7+r*3)%4,slow:T.up==='mill'?1:2});
      if(T.gated)gated.push({q,g:T.gated,c,r});
      if(T.shadow){const n=spos.length/3,x0=c-.1-big,x1=c+1.3+big;spos.push(x0,y+.03,r+.4,x1,y+.03,r+.4,x1,y+.03,r+1.12,x0,y+.03,r+1.12);suv.push(0,1,1,1,1,0,0,0);sidx.push(n,n+3,n+2,n,n+2,n+1);}
      if(T.smoke)smokers.push([c+.75,y+1.5,r+.2]);
    }
    const grp=new THREE.Group();scene.add(grp);
    function build(B,mat){const geo=new THREE.BufferGeometry();B.uvAttr=new THREE.Float32BufferAttribute(B.uv,2);B.colAttr=new THREE.Float32BufferAttribute(B.base.slice(),3);B.posAttr=new THREE.Float32BufferAttribute(B.pos,3);
      geo.setAttribute('position',B.posAttr);geo.setAttribute('uv',B.uvAttr);geo.setAttribute('color',B.colAttr);geo.setIndex(B.idx);const m=new THREE.Mesh(geo,mat);grp.add(m);return m;}
    const sgeo=new THREE.BufferGeometry();sgeo.setAttribute('position',new THREE.Float32BufferAttribute(spos,3));sgeo.setAttribute('uv',new THREE.Float32BufferAttribute(suv,2));sgeo.setIndex(sidx);grp.add(new THREE.Mesh(sgeo,blobMat));
    // static light per vertex, from lamps, kilns, crystals and mushrooms
    [LAND,PROPS].forEach(B=>{B.stat=new Float32Array(B.pos.length);for(let i=0;i<B.pos.length;i+=3){let r=0,g=0,b=0;const x=B.pos[i],z=B.pos[i+2];
      lights.forEach(([lx,lz,col])=>{const f=Math.max(0,1-Math.hypot(x-lx,z-lz)/(L!=='s'?3.2:4.5));r=Math.max(r,f*col[0]);g=Math.max(g,f*col[1]);b=Math.max(b,f*col[2]);});B.stat[i]=r;B.stat[i+1]=g;B.stat[i+2]=b;}});
    LAY[L]={grp,LAND,PROPS,anims,smokers,mossers,gated,land:null,props:null};
    LAY[L].land=build(LAND,new THREE.MeshBasicMaterial({map:null,vertexColors:true,alphaTest:.5,side:THREE.DoubleSide}));
    LAY[L].props=build(PROPS,new THREE.MeshBasicMaterial({map:null,vertexColors:true,alphaTest:.5,side:THREE.DoubleSide,transparent:true}));
  }
  const atlas=mkTex(AT);for(const L in LAY){LAY[L].land.material.map=atlas;LAY[L].props.material.map=atlas;}
  scene.fog=new THREE.Fog(0x14171c,16,44);
  const renderer=new THREE.WebGLRenderer({canvas:$('gl'),antialias:false});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  // visuals (21 Dec, live session): the picture is drawn to a buffer, then graded in one pass like a film: muted colour,
  // cool shadows and warm highlights, a soft S-curve, a dark edge and a little grain. GRADE (dev/README.md "Visuals") holds the numbers.
  const GRADE={sat:.6,warm:[1.02,.97,.88],cool:[.03,.045,.06],con:.55,vig:.55,grain:.05,exp:.9};
  const PP=(()=>{const sc=new THREE.Scene(),cm=new THREE.OrthographicCamera(-1,1,1,-1,0,1),U={tex:{value:null},res:{value:new THREE.Vector2(1,1)},time:{value:0},sat:{value:GRADE.sat},warm:{value:new THREE.Vector3(...GRADE.warm)},cool:{value:new THREE.Vector3(...GRADE.cool)},con:{value:GRADE.con},vig:{value:GRADE.vig},grain:{value:GRADE.grain},exp:{value:GRADE.exp}};
    const mat=new THREE.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,
      vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:'uniform sampler2D tex;uniform vec2 res;uniform float time,sat,con,vig,grain,exp;uniform vec3 warm,cool;varying vec2 vU;'+
        'float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}'+
        'void main(){vec3 c=texture2D(tex,vU).rgb*exp;c=vec3(c.r*.94+c.g*.08,c.g*.86+c.r*.07+c.b*.04,c.b*.86+c.g*.06);float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,sat);'+
        'c=c*warm+cool*(1.-l)*(1.-l);vec3 s=c*c*(3.-2.*c);c=mix(c,s,con);'+
        'float d=distance(vU,vec2(.5,.48));c*=1.-vig*smoothstep(.32,.86,d);'+
        'c+=(h(floor(vU*res*.5)+fract(time*7.)*61.)-.5)*grain;gl_FragColor=vec4(clamp(c,0.,1.),1.);}'});
    sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat));const sz=new THREE.Vector2();let rt=null;
    return {draw(ms){renderer.getDrawingBufferSize(sz);if(!rt||rt.width!==sz.x||rt.height!==sz.y){if(rt)rt.dispose();rt=new THREE.WebGLRenderTarget(sz.x,sz.y,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:true});}
      const dk=S.L==='d'?1:S.L==='s'&&light()<.7?.65:0;U.exp.value=GRADE.exp+.24*dk;U.con.value=GRADE.con-.22*dk;U.vig.value=GRADE.vig-.12*dk; // the deep and the night keep their readability
      renderer.setRenderTarget(rt);renderer.render(scene,cam);renderer.setRenderTarget(null);U.tex.value=rt.texture;U.res.value.copy(sz);U.time.value=(ms||0)/1000;renderer.render(sc,cm);},U};})();
  const cam=new THREE.PerspectiveCamera(40,1,.1,160);
  const at=(L,c,r)=>new THREE.Vector3(c+.5,hgt(L,c,r)*YS,r+.62);
  // visuals pass (19 Dec): sprites share the map's light. On the surface map they take the time of day's tint, the hero's lantern,
  // lit Emberlights and Emberfall's windows (LU, set in shade() and each frame); bright warm pixels on houses and lamps (uEm) keep glowing at night.
  const LU={uOn:{value:0},uAmb:{value:new THREE.Color(1,1,1)},uLan:{value:new THREE.Vector4(0,0,0,0)},uPt:{value:Array.from({length:10},()=>new THREE.Vector4(0,0,0,0))}};
  function flashify(mat){ // v0.08: a uniform that turns the sprite pure white for a frame or two when it is hit
    const uf={value:0},ue={value:0};mat.userData.uf=uf;mat.userData.ue=ue;
    const uo={value:1};mat.userData.uo=uo;
    mat.onBeforeCompile=sh=>{sh.uniforms.uFlash=uf;sh.uniforms.uOl=uo;sh.uniforms.uEm=ue;Object.assign(sh.uniforms,LU);
      sh.vertexShader=sh.vertexShader.replace('void main() {','varying vec3 vWP;\nvoid main() {').replace('#include <project_vertex>','#include <project_vertex>\n\tvWP=(modelMatrix*vec4(transformed,1.0)).xyz;');
      sh.fragmentShader=sh.fragmentShader.replace('void main() {','uniform float uFlash;uniform float uOl;uniform float uEm;uniform float uOn;uniform vec3 uAmb;uniform vec4 uLan;uniform vec4 uPt[10];varying vec3 vWP;\nvoid main() {').replace('#include <map_fragment>','#include <map_fragment>\n\tif(diffuseColor.a<.5&&uOl>.5){float o=0.;vec2 e=vec2(1./32.,0.);o=max(o,texture2D(map,vUv+e.xy).a);o=max(o,texture2D(map,vUv-e.xy).a);o=max(o,texture2D(map,vUv+e.yx).a);o=max(o,texture2D(map,vUv-e.yx).a);if(o>.5)diffuseColor=vec4(.07,.055,.05,1.);}\n\tif(uOn>.5){vec3 li=min(uAmb*1.4,vec3(1.));float f=pow(max(0.,1.-distance(vWP.xz,uLan.xy)/uLan.z),1.3)*uLan.w;li+=vec3(1.,.8,.5)*f;for(int i=0;i<10;i++){float g=uPt[i].w*max(0.,1.-distance(vWP.xz,uPt[i].xy)/uPt[i].z);li+=vec3(1.,.74,.42)*g;}if(uEm>1.5)li=vec3(1.);float em=min(uEm,1.)*smoothstep(.22,.42,(diffuseColor.r+diffuseColor.g)*.5-diffuseColor.b)*step(.55,diffuseColor.r);diffuseColor.rgb*=mix(min(li,vec3(1.15)),vec3(1.12),em);}\n\tdiffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.0),uFlash);');};
    mat.customProgramCacheKey=()=>'flash3';}
  const grade=lt=>{ // the time of day's colour: blue moonlight at night, gold at dusk and dawn, plain by day
    const g=Math.max(0,Math.min(1,(lt-.45)/.55)),w=Math.sin(g*Math.PI)*.9,n=[lt*.62,lt*.8,lt*1.32];
    return [0,1,2].map(i=>(n[i]+(1-n[i])*g)*(1+w*[.14,.0,-.24][i]));};
  const palOf={}; // the main colours of a sprite, for the burst when it dies
  function sprPal(name){if(palOf[name])return palOf[name];const d=spr(name).getContext('2d').getImageData(0,0,32,32).data,cnt={};
    for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;const r=d[i],g=d[i+1],b=d[i+2];if(r+g+b<120)continue;const k='#'+[r,g,b].map(v=>(v>>4).toString(16)+(v>>4).toString(16)).join('');cnt[k]=(cnt[k]||0)+1;}
    return palOf[name]=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]).slice(0,5).concat(['#ffffff']);}
  const CARDS=[]; // visuals live (22 Dec): every card, for the pixel-art view
  function card(name,size){
    const g=new THREE.PlaneGeometry(size,size);g.translate(0,size/2,0);
    const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:mkTex(spr(name)),side:THREE.DoubleSide,alphaTest:.5}));m.rotation.x=-.6;scene.add(m);flashify(m.material);
    const sh=new THREE.Mesh(new THREE.PlaneGeometry(size*1.15,size*.6),blobMat);sh.rotation.x=-Math.PI/2;scene.add(sh);
    m.userData={base:new THREE.Vector3(),lunge:0,flash:0,die:0,size,sh,white:0,sq:0,kb:new THREE.Vector3(),spr:name,wind:0,windR:5,tell:0};CARDS.push(m);return m;
  }
  const sites=NODES.map(n=>{
    const m=card(n.id===0?'house':n.event?'wisp':EN[n.enemy].spr,n.boss?2.7:n.id===0?1.7:n.event?1.1:1.55);
    m.userData.base.copy(at(n.L,n.c,n.r));m.userData.home=m.userData.base.clone();m.userData.kind=n.event?'wisp':n.enemy||'house';m.userData.L=n.L;return m;});
  const chests=CHESTS.map(([L,c,r])=>{const m=card('chest',1);m.userData.base.copy(at(L,c,r));m.userData.kind='house';m.userData.L=L;return m;});
  const frags=FRAGS.map(([L,c,r])=>{const m=card('frag',1);m.userData.base.copy(at(L,c,r));m.userData.kind='wisp';m.userData.L=L;return m;});
  const mobs=[];
  function ensureMobs(){while(mobs.length<S.mobs.length){const k=S.mobs[mobs.length].k,m=card(EN[k].spr,k==='nightmare'?1.3:EN[k].champ?1.6:EN[k].qb?1.75:1.2);m.userData.kind=EN[k].champ||k;mobs.push(m);}} // v0.28: a class quest's small boss stands tall
  if(S.mobs)ensureMobs();else SPAWN.forEach(([k])=>{const m=card(EN[k].spr,EN[k].champ?1.6:1.2);m.userData.kind=EN[k].champ||k;mobs.push(m);});
  // v0.14: a small badge over every monster with a temper, so you can read a fight before you take it
  const badgeTex={};
  function badgeOf(tr){if(badgeTex[tr])return badgeTex[tr];const cv=document.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d');
    const col={swift:'#7fd8f0',hulking:'#d8a060',frenzied:'#ff6a5a',shelled:'#b8c8e0',ember:'#ffa040',grizzled:'#f0ecd8'}[tr]||'#fff';
    x.fillStyle='#1a1410';x.beginPath();x.arc(16,16,15,0,7);x.fill();x.fillStyle='#2b2721';x.beginPath();x.arc(16,16,12.5,0,7);x.fill();
    x.strokeStyle=col;x.lineWidth=2;x.beginPath();x.arc(16,16,13.5,0,7);x.stroke();x.fillStyle=col;x.strokeStyle=col;x.lineWidth=3;x.lineJoin='miter';
    const poly=pts=>{x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fill();};
    if(tr==='swift'){[[8,0],[16,0]].forEach(([o])=>{x.beginPath();x.moveTo(o,9);x.lineTo(o+6,16);x.lineTo(o,23);x.stroke();});}
    else if(tr==='hulking'){x.fillRect(9,12,14,10);x.fillRect(11,9,10,3);x.fillStyle='#2b2721';x.fillRect(14,14,4,2);}
    else if(tr==='frenzied'){poly([[16,6],[19,13],[26,11],[21,17],[25,24],[17,20],[12,26],[12,19],[6,17],[12,13]]);}
    else if(tr==='shelled'){poly([[9,8],[23,8],[23,16],[16,25],[9,16]]);x.fillStyle='#2b2721';x.fillRect(15,10,2,12);}
    else if(tr==='ember'){poly([[16,5],[22,14],[23,20],[16,26],[9,20],[10,14],[13,17]]);x.fillStyle='#ffe080';poly([[16,14],[19,20],[16,24],[13,20]]);}
    else if(tr==='grizzled'){[10,15,20].forEach(a=>{x.beginPath();x.moveTo(a,8);x.lineTo(a+3,24);x.stroke();});}
    return badgeTex[tr]=mkTex(cv);}
  // v0.19: a ring of twigs on the ground under every nest a brood has sent out
  const nestTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');const g=x.createRadialGradient(32,32,4,32,32,30);g.addColorStop(0,'rgba(255,150,60,.75)');g.addColorStop(.6,'rgba(200,90,40,.35)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);
    for(let i=0;i<26;i++){const a=i/26*6.283,r=20+(i%3)*2;x.strokeStyle=i%2?'#3a2410':'#c08040';x.lineWidth=4;x.beginPath();x.moveTo(32+Math.cos(a)*r,32+Math.sin(a)*r);x.lineTo(32+Math.cos(a+.5)*(r+5),32+Math.sin(a+.5)*(r+5));x.stroke();}return cv;})();
  const nestTexs=[0,1,2,3].map(n=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');x.drawImage(nestTex,0,0); // v0.38: the eggs a nest has laid show on its ring
    [[20,47],[44,47],[32,53]].slice(0,n).forEach(([ex,ey])=>{x.fillStyle='#2a1a10';x.beginPath();x.ellipse(ex,ey+1,6,8,0,0,6.283);x.fill();x.fillStyle='#f2ead2';x.beginPath();x.ellipse(ex,ey,5,7,0,0,6.283);x.fill();x.fillStyle='#b89a6a';x.fillRect(ex-2,ey-1,2,2);x.fillRect(ex+1,ey+3,2,2);x.fillStyle='#ffffff';x.fillRect(ex-2,ey-5,2,3);});return mkTex(cv);});
  const nests=[];
  function nestFor(i){while(nests.length<=i){const n=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.9),new THREE.MeshBasicMaterial({map:nestTexs[0],transparent:true,depthWrite:false}));n.rotation.x=-Math.PI/2;n.renderOrder=3;n.visible=false;scene.add(n);nests.push(n);}return nests[i];}
  const badges=[];
  function badgeFor(i){while(badges.length<=i){const b=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false}));b.scale.set(.5,.5,1);b.visible=false;b.renderOrder=7;scene.add(b);badges.push(b);}return badges[i];}
  const beaconTex=[mkTex(spr('beacon',0)),mkTex(spr('beacon',1)),mkTex(spr('beacon',2))];
  // v0.25: a lamplighter standing beside every guarded Emberlight
  const lTex=[mkTex(spr('lamplighter',0)),mkTex(spr('lamplighter',1))],lCards=BEACONS.map(([c,r])=>{const m=card('lamplighter',1.1);m.userData.base.copy(at('s',c,r));m.userData.base.x+=.62;m.userData.base.z+=.12;m.userData.kind='house';m.visible=false;return m;});
  const beacons=BEACONS.map(([c,r])=>{const m=card('beacon',1.25);m.material.map=beaconTex[0];m.userData.base.copy(at('s',c,r));m.userData.kind='house';m.userData.L='s';return m;});
  // v0.21: what Emberfall builds stands on the map: the watchtower, the granary, palisade stakes (stone at level 2)
  const wallTex=[mkTex(spr('stakes',0)),mkTex(spr('stonewall',0))],bldCards=[];
  for(const k in BLDAT)BLDAT[k].forEach(([c,r])=>{const m=card(k==='wall'?'stakes':k,k==='tower'?2.3:k==='granary'||k==='hall'?1.75:k==='forge'?1.6:1.15); /* v0.26: Benna's forge */ m.userData.base.copy(at('s',c,r));m.userData.kind='house';m.userData.L='s';m.userData.bk=k;m.userData.cr=[c,r];m.visible=false;bldCards.push(m);});
  // v0.22: the watch on the map: one card per guard, walking tile to tile, lantern lit at night; S.gfx brings their clashes here
  const guardTex=[mkTex(spr('guard',0)),mkTex(spr('guard',1))],gCards=[];
  function gCard(i){while(gCards.length<=i){const m=card('guard',1.2);m.userData.kind='guard';m.userData.face=1;m.visible=false;gCards.push(m);}return gCards[i];}
  function gfx(e){const a=at('s',e.c,e.r),b=at('s',e.tc,e.tr),mid=a.clone().lerp(b,.55);mid.y+=.55;const G=gCards[e.gi];
    if(e.k==='wound'||e.k==='fell'){const t=a.clone();t.y+=.6;emit(t,{n:e.k==='fell'?26:10,colors:['#e07a6a','#a83a30','#dc84e6'],speed:2,up:.6,life:.5,size:.1,grav:-3});sfx(e.k==='fell'?'guardfall':'clash'); // v0.31: a guard wounded, or fallen
      if(e.k==='fell'){emit(t,{n:12,colors:['#ffe8a0','#ffd060'],up:1.2,speed:.3,life:1.6,size:.08,grav:1});number({userData:{base:a.clone(),size:.7}},e.nm+' falls','#e07a6a','tag',-4);}
      else if(G){G.userData.sq=-.9;number(G,'wounded','#e07a6a','tag',-4);}return;}
    if(e.k==='honey'){const t=a.clone();t.y+=.5;emit(t,{n:18,colors:['#f0d060','#ffb020','#fff0b0'],ring:.4,speed:1.4,up:.6,life:.8,size:.1});if(e.h)number({userData:{base:a.clone(),size:.7}},'+'+e.h+' honey','#ffd060','tag',-4);return;} // v0.38: a comb from the old skeps
    if(e.k==='horn'){const t=a.clone();t.y+=.5;emit(t,{n:16,colors:['#ff6a5a','#dc84e6','#ffd060'],ring:.45,speed:2.2,life:.6,size:.12});emit(t,{n:1,colors:['#ff6a5a'],ring:.5,speed:1.2,life:.7,size:.5,grow:1.6,alpha:.6});number({userData:{base:a.clone(),size:.7}},'the watch!','#ffd060','tag',-4);sfx('horn');return;} // v0.37 (answer 74): a horn on the watchtower as a Nightmare comes in reach
    if(G){G.userData.sq=-.9;G.userData.face=b.x<a.x?-1:1;}
    emit(mid,{n:14,colors:e.hedge?['#4a8f32','#6ab044','#e04a3a']:['#ffffff','#fff0a0','#ffd060'],ring:.25,speed:2.8,life:.32,size:.1}); /* v0.24: the thorn hedge tears green */emit(mid,{n:6,colors:['#dc84e6','#ff8af0'],speed:1.4,life:.45,size:.09,grav:-3});sfx('clash');
    if(e.k==='kill'){const t=b.clone();t.y+=.5;setTimeout(()=>{emit(t,{n:30,colors:['#dc84e6','#ff8af0','#7a48b0','#ffffff'],speed:3,up:1,life:.8,size:.15,grav:-4});emit(t,{n:10,colors:['#ffffff','#f0c0ff'],ring:.4,speed:1.6,life:.5,size:.2,grow:1.3,alpha:.7});sfx('spear');if(G)number(G,'speared!','#ffd060','tag',-4);},160);}}
  let lastEmber=0;
  const mark=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(spr('ring')),transparent:true,depthWrite:false}));mark.rotation.x=-Math.PI/2;mark.visible=false;scene.add(mark);let markT=0;
  const hero=card('hero',1.15);hero.userData.base.copy(at(S.L||'s',S.px??START[0],S.pz??START[1]));
  const heroTexC={},heroTexOf=(st,cls)=>{const n=heroName(st,cls);return heroTexC[n]||(heroTexC[n]=[mkTex(spr(n,0)),mkTex(spr(n,1))]);}; // v0.12: the hero wears his path's colours
  const ringTex=new THREE.CanvasTexture(spr('ring'));
  const mkRing=col=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1.05,1.05),new THREE.MeshBasicMaterial({map:ringTex,transparent:true,depthWrite:false,color:col}));m.rotation.x=-Math.PI/2;m.visible=false;m.renderOrder=3;scene.add(m);return m;};
  const heroRing=mkRing(0xffd060),foeRing=mkRing(0xff5040);
  // v0.13: a soft pillar of light over the next goal, seen from anywhere on the layer
  const pillarTex=(()=>{const cv=document.createElement('canvas');cv.width=32;cv.height=128;const x=cv.getContext('2d'),g=x.createLinearGradient(0,0,0,128);
    g.addColorStop(0,'rgba(255,220,120,0)');g.addColorStop(.55,'rgba(255,214,110,.55)');g.addColorStop(1,'rgba(255,240,190,.95)');x.fillStyle=g;x.fillRect(0,0,32,128);
    const h=x.createLinearGradient(0,0,32,0);h.addColorStop(0,'rgba(0,0,0,1)');h.addColorStop(.5,'rgba(0,0,0,0)');h.addColorStop(1,'rgba(0,0,0,1)');x.globalCompositeOperation='destination-out';x.fillStyle=h;x.fillRect(0,0,32,128);return new THREE.CanvasTexture(cv);})();
  const pillar=new THREE.Group();[0,Math.PI/2].forEach(a=>{const g=new THREE.PlaneGeometry(1.1,7);g.translate(0,3.5,0);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:pillarTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));m.rotation.y=a+.6;m.renderOrder=6;pillar.add(m);});
  pillar.visible=false;scene.add(pillar);let lastGoal=-1,lastGoalP=0;
  const bell=card('bell',1.3);bell.visible=false;bell.userData.sh.visible=false;let bellDrop=null;
  // v0.15: arena features: glowing coals (flat on the ground), a high rock (a raised block you stand on), an ember shard (a small standing crystal)
  const coalTex=[mkTex(spr('coals',0)),mkTex(spr('coals',1))],ROCKH=.55;
  const rockMat=[new THREE.MeshBasicMaterial({color:0x6a665e}),new THREE.MeshBasicMaterial({map:mkTex(tileCanvas('stone',2)),color:0xe8e4dc}),new THREE.MeshBasicMaterial({color:0x48443e})];
  const flagTex=[0,1].map(lit=>{const cv=document.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d'); // v0.31: a flagstone of the old road in Gorm's root crown: four cut stones, worn, moss in the joints, a carved mark that glows while it still holds
    x.fillStyle='#2e2a24';x.fillRect(1,1,30,30);[[2,2,13,12,'#8c867a'],[16,2,14,9,'#7e786c'],[2,15,10,15,'#7a7468'],[13,12,17,18,'#888276']].forEach(([a,b,w,h,c])=>{x.fillStyle=c;x.fillRect(a,b,w,h);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(a,b,w,1);x.fillStyle='rgba(0,0,0,.22)';x.fillRect(a,b+h-1,w,1);});
    x.fillStyle='#4a6a32';[[14,13],[15,24],[12,4],[2,13],[29,11],[22,30]].forEach(([a,b])=>x.fillRect(a,b,2,1));x.fillStyle='#5a4a30';[[6,8],[24,6],[20,22],[7,24]].forEach(([a,b])=>x.fillRect(a,b,1,1));
    x.strokeStyle=lit?'rgba(255,214,120,.95)':'rgba(40,36,30,.7)';x.lineWidth=1.4;x.beginPath();x.moveTo(21,16);x.lineTo(21,26);x.moveTo(17,19);x.lineTo(25,19);x.moveTo(18,24);x.lineTo(24,24);x.stroke();return mkTex(cv);});
  const poolTex=[mkTex(spr('pool',0)),mkTex(spr('pool',1))],lampTex=[mkTex(spr('lamp',0)),mkTex(spr('lamp',1))]; // v0.16
  const glowTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(255,226,140,.95)');g.addColorStop(.45,'rgba(255,200,100,.45)');g.addColorStop(1,'rgba(255,180,80,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(cv);})();

  // visuals live (21 Dec): Oruun's Bed is dressed. Behind the arena the god rises out of his lake, a head made of night sky with stars
  // moving in it; his eyes open stage by stage and he flashes when he is hit. A starfield sky and dream motes rising off the glass.
  const ORU=(()=>{const hsh=(x,y,s)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1442695041);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
    const vn=(x,y,s)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),a=hsh(xi,yi,s),b=hsh(xi+1,yi,s),c=hsh(xi,yi+1,s),d=hsh(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;};
    const cv=document.createElement('canvas');cv.width=150;cv.height=170;const x=cv.getContext('2d'),tex=new THREE.CanvasTexture(cv);tex.magFilter=THREE.NearestFilter;tex.minFilter=THREE.NearestFilter;tex.generateMipmaps=false;
    function draw(t,open,crack,hurt){x.clearRect(0,0,150,170);const cx=75;
      for(let y=6;y<170;y++){const head=y<118?Math.sqrt(Math.max(0,1-((y-62)/56)**2))*48:0,sh=y>118?Math.sqrt(Math.max(0,1-((y-186)/68)**2))*80:0,neck=y>96?32+(y-96)*.9:0,w=Math.round(Math.max(head,sh,Math.min(neck,80)));if(w<=0)continue;
        for(let i=-w;i<=w;i++){const n=vn((cx+i)*.12,y*.12+t*.3,41);let c=n<.35?'#1c1438':n<.7?'#261a50':'#33246a';if(i<-w+3||(y<18&&i<0))c='#3c2c7a';if(i>w-2)c='#0c0820';if(i===-w||i===w||(y<9))c='#c070ff';
          if(hsh(cx+i,y,Math.floor(t*4+i))>.985)c=hsh(cx+i,y,9)>.5?'#ffb8ff':'#ffffff';x.fillStyle=c;x.fillRect(cx+i,y,1,1);}}
      for(let k=0;k<8;k++){const sx=cx+(k<4?-46+k*4:34+(k-4)*4),len=30+Math.round(hsh(k,5,1)*30);for(let j=0;j<len;j++){x.fillStyle=j%5?'#2e2262':'#4a3a90';x.fillRect(sx+Math.round(Math.sin(j*.2+t*2+k)*1.5),26+j+(k%2)*4,1,1);}}
      const ey=60;for(const s2 of[-1,1]){const ex=cx+s2*20,hg=open>.05?Math.round(1+open*6):0;
        if(hg){for(let i=-9;i<=9;i++){const hh=Math.round(hg*Math.cos(i/9*1.5708));x.fillStyle='#08040f';x.fillRect(ex+i,ey-hh,1,hh*2+1);}x.fillStyle=hurt>.3?'#ffffff':'#ff5ad0';x.fillRect(ex-3,ey-Math.min(3,hg),7,Math.min(7,hg*2+1));x.fillStyle='#ffe8ff';x.fillRect(ex-1,ey-1,2,2);}
        for(let i=-10;i<=10;i++){x.fillStyle='#f0b0ff';x.fillRect(ex+i,ey-Math.round(hg*Math.cos(i/10*1.5708))-Math.round(i*i/40)+(hg?0:2),1,1);}}
      for(let i=-8;i<=8;i++){x.fillStyle='#c890f0';x.fillRect(cx+i,92+Math.round(Math.abs(i)/4)*(open>.5?-1:1),1,1);}
      if(crack>0){x.fillStyle='#fff0c0';let px=cx-30,py=30;for(let j=0;j<40*crack;j++){px+=hsh(j,7,2)>.5?1:0;py+=1;x.fillRect(px+Math.round(Math.sin(j*.7)*3),py,2,1);}px=cx+26;py=24;for(let j=0;j<46*crack;j++){py+=1;x.fillRect(px+Math.round(Math.sin(j*.5)*4)-(j>>3),py,2,1);}}
      if(hurt>0){x.globalCompositeOperation='source-atop';x.fillStyle=`rgba(255,255,255,${Math.min(1,hurt).toFixed(2)})`;x.fillRect(0,0,150,170);x.globalCompositeOperation='source-over';}
      tex.needsUpdate=true;}
    const g=new THREE.Group();g.visible=false;scene.add(g);
    const head=new THREE.Mesh(new THREE.PlaneGeometry(15,17),new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.5,fog:false,depthWrite:true}));g.add(head);
    const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xb050ff,blending:THREE.AdditiveBlending,transparent:true,opacity:.55,fog:false,depthWrite:false}));halo.scale.set(20,20,1);g.add(halo);
    const sky=(()=>{const c=document.createElement('canvas');c.width=64;c.height=256;const k=c.getContext('2d'),gr=k.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#05040c');gr.addColorStop(.55,'#140c28');gr.addColorStop(1,'#2a1444');k.fillStyle=gr;k.fillRect(0,0,64,256);
      for(let n=0;n<70;n++){k.fillStyle=n%5?'rgba(200,190,240,.45)':'rgba(255,255,255,.8)';k.fillRect(Math.floor(hsh(n,1,3)*64),Math.floor(hsh(n,2,3)*200),1,1);}const t2=new THREE.CanvasTexture(c);t2.magFilter=THREE.NearestFilter;return t2;})();
    const MN2=140,mp=new Float32Array(MN2*3),mv=[];const mg=new THREE.BufferGeometry();mg.setAttribute('position',new THREE.BufferAttribute(mp,3));
    const mm=new THREE.Points(mg,new THREE.PointsMaterial({color:0xff9af0,size:.11,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}));g.add(mm);
    let ax=16,az=16,frameN=0,on=false;
    for(let i=0;i<MN2;i++)mv.push([Math.random()*14-7,Math.random()*4,Math.random()*10-5,.2+Math.random()*.5,Math.random()*6]);

    return {update(t,dt,F){const A=S.L==='A_oruun'&&arena;if(!A){if(on){g.visible=false;scene.background=null;on=false;}return;}
      if(!on){on=true;g.visible=true;scene.background=sky;const B=ARENAS.oruun.boss||[16,14];ax=B[0]+.5;az=B[1]+.5;}
      const ph=(S.c&&S.c.phase)||1,open=[0,0,.45,.8,1][ph]*(.8+.2*Math.sin(t*1.3)),u=F?F.userData:{},hurt=u.white>0?.85:0;
      const P=window.__ORUP||{dz:8,y:-2.5,s:1.05};head.scale.set(P.s,P.s,1);head.position.set(ax,P.y+Math.sin(t*.6)*.25,az-P.dz);halo.position.set(ax,P.y+.6,az-P.dz-.7);halo.material.opacity=.75+.2*Math.sin(t*1.4)+(ph-1)*.06;halo.scale.set(16*P.s+2,16*P.s+2,1);
      if(frameN++%2===0)draw(t,open,ph>=3?Math.min(1,(ph-2)*.6):0,hurt);
      for(let i=0;i<MN2;i++){const o=mv[i];o[1]+=dt*o[3];if(o[1]>5)o[1]=0;mp[i*3]=ax+o[0]+Math.sin(t*.7+o[4])*.3;mp[i*3+1]=o[1]-.2;mp[i*3+2]=az+2+o[2];}mg.attributes.position.needsUpdate=true;
      mm.material.opacity=.6+.25*Math.sin(t*2);}};})();
  const featM=[];
  // v0.23: the village you can see: a house for every family come home (windows glow at night, dark when the Stir is Rising),
  // villagers who walk the square by day, and the cart by the gate for a day after a seal breaks
  const homeTex=[mkTex(spr('house',0)),mkTex(spr('housedark',0))],hCards=HOMEAT.map(([c,r])=>{const m=card('house',1.55);m.material.map=homeTex[0];m.userData.base.copy(at('s',c,r));m.userData.kind='house';m.userData.L='s';m.userData.cr=[c,r];m.visible=false;
    const gl=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.9),new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));gl.rotation.x=-Math.PI/2;gl.renderOrder=3;gl.visible=false;scene.add(gl);m.userData.glow=gl;return m;});
  const vTex=[[mkTex(spr('villager',0)),mkTex(spr('villager',1))],[mkTex(spr('villager2',0)),mkTex(spr('villager2',1))]],vCards=[],vPos=[];let vTurn=-1;
  const sqTiles=(()=>{const o=[];for(let r=VILLAGE[1]-2;r<=VILLAGE[1]+2;r++)for(let c=VILLAGE[0]-2;c<=VILLAGE[0]+2;c++)if(!(c===VILLAGE[0]&&r===VILLAGE[1])&&!SOLID.includes(tileAt('s',c,r))&&!'vG^h'.includes(tileAt('s',c,r)))o.push([c,r]);return o;})();
  const villagersOut=()=>S.screen==='map'&&!night()&&stepOf()<4?Math.min(5,1+homes()):0;
  function vCard(i){while(vCards.length<=i){const m=card('villager',1.05);m.material.map=vTex[vCards.length%2][0];m.userData.kind='guard';m.userData.face=1;m.visible=false;vCards.push(m);}return vCards[i];}
  function walkVillagers(){const n=villagersOut();while(vPos.length<n){const t=sqTiles[Math.floor(Math.random()*sqTiles.length)];vPos.push([t[0],t[1]]);}vPos.length=Math.min(vPos.length,Math.max(n,0));
    vPos.forEach(p=>{if(Math.random()<.6){const o=sqTiles.filter(([c,r])=>Math.abs(c-p[0])+Math.abs(r-p[1])===1&&!(S.px===c&&S.pz===r));if(o.length){const t=o[Math.floor(Math.random()*o.length)];p[0]=t[0];p[1]=t[1];}}});}
  // v0.32 (living world): a villager within 3 tiles says one short line over their head, at most one every 4 turns (people.js barkLine)
  let bark=null,barkT=-99,barkLast='';
  function sayBark(){if(S.screen!=='map'||S.L!=='s'||window.NOFX||S.turn>=barkT&&S.turn-barkT<4)return;let bi=-1,bd=4;vPos.forEach((p,i)=>{const d=Math.max(Math.abs(p[0]-S.px),Math.abs(p[1]-S.pz));if(d<bd&&vCards[i]&&vCards[i].visible){bd=d;bi=i;}});if(bi<0)return;
    const t=barkLine(barkLast);if(!t)return;barkLast=t;barkT=S.turn;if(bark)bark.el.remove();const el=document.createElement('span');el.className='bark';el.textContent=t;$('fxl').appendChild(el);bark={el,i:bi,until:performance.now()+3600};sfx('bark');setTimeout(()=>{if(bark&&bark.el===el){el.remove();bark=null;}},3600);}
  // v0.35 (smarter monsters, behaviour 2): the one a hurt monster called walks in with a red count over its head and a red trail ahead of it
  let callEl=null;
  function placeCall(ms){const c=S.c,i=c&&c.called>=0&&S.screen==='combat'?c.called:-1,m=i>=0?mobs[i]:null,o=i>=0?S.mobs[i]:null;
    if(!m||!o||!o.alive||o.L!==S.L){if(callEl)callEl.style.display='none';return;}
    m.visible=true;if(!callEl){callEl=document.createElement('span');callEl.className='callb';$('fxl').appendChild(callEl);}
    const v=m.userData.base.clone();v.y+=m.userData.size*1.1;v.project(cam);const vw=$('view').clientWidth,vh=$('view').clientHeight;
    callEl.textContent=c.helpIn?'!':'! '+c.help;callEl.className='callb'+(c.helpIn?' in':'');callEl.style.display='';callEl.style.left=Math.max(20,Math.min(vw-20,(v.x+1)/2*vw))+'px';callEl.style.top=Math.max(86,(1-v.y)/2*vh)+'px';
    if(!still&&!c.helpIn&&Math.random()<.35){const P=(c.helpPath||[]);if(P.length){const [x,z]=P[Math.floor(Math.random()*P.length)],p=at(S.L,x,z);emit(new THREE.Vector3(x+.5,p.y+.08,z+.5),{n:1,colors:['#ff6a5a','#c8382c'],up:.15,speed:.05,life:.8,size:.09});}}}
  function placeBark(){if(!bark)return;const m=vCards[bark.i];if(!m||!m.visible||S.screen!=='map'){bark.el.style.display='none';return;}const v=m.userData.base.clone();v.y+=m.userData.size*1.05;v.project(cam);const vw=$('view').clientWidth,vh=$('view').clientHeight;
    let x=(v.x+1)/2*vw,y=(1-v.y)/2*vh;{const h=hero.userData.base.clone();h.y+=hero.userData.size*.5;h.project(cam);const hx=(h.x+1)/2*vw,hy=(1-h.y)/2*vh,bh=bark.el.offsetHeight||50; // never cover the hero: step the bubble sideways
      if(Math.abs(x-hx)<95&&hy<y+10&&hy>y-bh-40)x=hx+(x>=hx?1:-1)*110;}
    bark.el.style.display='';bark.el.style.left=Math.max(82,Math.min(vw-82,x))+'px';bark.el.style.top=Math.max(60,y)+'px';}
  // v0.24: landmarks raised from seal relics stand round the square; the Moth lantern glows at night
  const mCards=Object.keys(MARK).map(k=>{const [c,r]=MARK[k].at,m=card(MARK[k].spr,k==='aldous'?2.1:k==='vessa'?1.75:k==='brakka'?1.25:1.35);m.userData.base.copy(at('s',c,r));m.userData.kind='house';m.userData.L='s';m.userData.mk=k;m.userData.cr=[c,r];m.visible=false;
    if(k==='vessa'){const gl=new THREE.Mesh(new THREE.PlaneGeometry(3.4,3.4),new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));gl.rotation.x=-Math.PI/2;gl.renderOrder=3;gl.visible=false;scene.add(gl);m.userData.glow=gl;}return m;});
  // v0.27: the people of Emberfall. Tap one to walk up and talk; a gold mark means they have something for you
  const pKeys=Object.keys(PEOPLE),askTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d');x.fillStyle='#1a1410';x.beginPath();x.arc(16,16,15,0,7);x.fill();x.fillStyle='#f0d060';x.beginPath();x.arc(16,16,12.5,0,7);x.fill();x.fillStyle='#1a1410';x.fillRect(14,7,4,11);x.fillRect(14,21,4,4);return mkTex(cv);})();
  const pCards=pKeys.map(k=>{const [c,r]=PEOPLE[k].at,m=card(PEOPLE[k].spr,1.2);m.userData.base.copy(at('s',c,r));m.userData.kind='house';m.userData.L='s';m.userData.pk=k;m.visible=false;
    const b=new THREE.Sprite(new THREE.SpriteMaterial({map:askTex,transparent:true,depthWrite:false}));b.scale.set(.5,.5,1);b.visible=false;b.renderOrder=7;scene.add(b);m.userData.ask=b;
    if(PEOPLE[k].kiln){const kc=card('kiln',1.25),[kx,kz]=PEOPLE[k].kiln;kc.userData.base.copy(at('s',kx,kz));kc.userData.kind='house';kc.visible=false;m.userData.kc=kc; // v0.37 (answer 70): Orrin's kiln stands behind him; its side oven glows
      const gl=new THREE.Mesh(new THREE.PlaneGeometry(2.4,2.4),new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.5,color:0xffa050}));gl.rotation.x=-Math.PI/2;gl.renderOrder=3;gl.visible=false;scene.add(gl);m.userData.kglow=gl;}
    if(k==='hild'){const gl=new THREE.Mesh(new THREE.PlaneGeometry(3,3),new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.6}));gl.rotation.x=-Math.PI/2;gl.renderOrder=3;gl.visible=false;scene.add(gl);m.userData.glow=gl;}return m;});
  // v0.28: step 2 of your class quest is marked on the map: a gold mark over the place, and a slow pillar of light you can see from afar
  const qMark=new THREE.Sprite(new THREE.SpriteMaterial({map:askTex,transparent:true,depthWrite:false}));qMark.scale.set(.6,.6,1);qMark.visible=false;qMark.renderOrder=7;scene.add(qMark);
  const qBeam=new THREE.Mesh(new THREE.PlaneGeometry(.5,3.2),new THREE.MeshBasicMaterial({color:0xf0d060,transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));qBeam.visible=false;qBeam.renderOrder=6;scene.add(qBeam);
  // v0.29: Tam, the woodcutter's boy, waits in the Thornwood under a gold light; once found he walks one step behind you
  const tamCard=card('tam',1);tamCard.userData.kind='guard';tamCard.userData.face=1;tamCard.visible=false;
  const tMark=new THREE.Sprite(new THREE.SpriteMaterial({map:askTex,transparent:true,depthWrite:false}));tMark.scale.set(.5,.5,1);tMark.visible=false;tMark.renderOrder=7;scene.add(tMark);
  const tBeam=new THREE.Mesh(new THREE.PlaneGeometry(.5,3.2),new THREE.MeshBasicMaterial({color:0xf0d060,transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));tBeam.visible=false;tBeam.renderOrder=6;scene.add(tBeam);
  // v0.30: the washerwoman's ring: three glints in the reeds by the marsh road while you are searching
  const glintTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d');x.fillStyle='rgba(255,246,200,.95)';x.beginPath();x.moveTo(16,1);x.lineTo(19,13);x.lineTo(31,16);x.lineTo(19,19);x.lineTo(16,31);x.lineTo(13,19);x.lineTo(1,16);x.lineTo(13,13);x.closePath();x.fill();x.fillStyle='#fff';x.beginPath();x.arc(16,16,3,0,7);x.fill();const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;return t;})();
  const gCardsF=[0,1,2].map(()=>{const g=new THREE.Sprite(new THREE.SpriteMaterial({map:glintTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));g.scale.set(.42,.42,1);g.visible=false;g.renderOrder=7;scene.add(g);return g;});
  const sCards={},sHint={}; // v0.34: a small stone marks each secret you have found (finds.js)
  let wdoor=null,wlamp=null,wdoorOpen=false; // v0.39: the Gate-warden's door and his lamp in the deep's west walk
  let skep=null; // v0.38: the old skeps stand in the orchard once found (finds.js SECRETS.bees)
  const cartCard=card('cart',1.3);cartCard.userData.base.copy(at('s',VILLAGE[0]+2,VILLAGE[1]+1));cartCard.userData.kind='house';cartCard.visible=false;
  function featMesh(i,k){let m=featM[i];if(m&&m.userData.k===k)return m;if(m){scene.remove(m);if(m.userData.sh)scene.remove(m.userData.sh);if(m.userData.glow)scene.remove(m.userData.glow);}
    if(k==='pool'){m=new THREE.Mesh(new THREE.PlaneGeometry(1.02,1.02),new THREE.MeshBasicMaterial({map:poolTex[0],transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.renderOrder=3;scene.add(m);m.userData={k};return featM[i]=m;}
    if(k==='pillar'){m=card('echopillar',1.9);m.userData.k=k;m.userData.kind='house';return featM[i]=m;} // v0.25: the Twin's echo pillars
    if(k==='rubble'){m=card('rubble',1.05);m.userData.k=k;m.userData.kind='house';return featM[i]=m;}
    if(k==='hedge'||k==='ash'){m=card(k==='hedge'?'thornwall':'thornash',k==='hedge'?1.5:.8);m.userData.k=k;m.userData.kind='house';return featM[i]=m;} // v0.27: Brakka's thorn walls
    if(k==='shaft'){m=new THREE.Mesh(new THREE.CylinderGeometry(.36,.5,6,14,1,true),new THREE.MeshBasicMaterial({color:0xfff2c8,transparent:true,opacity:.16,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));m.renderOrder=6;scene.add(m);m.userData={k}; // v0.30: daylight down an old well shaft into Mother Silk's lap
      const gl=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.7),new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.6}));gl.rotation.x=-Math.PI/2;gl.renderOrder=3;scene.add(gl);m.userData.glow=gl;return featM[i]=m;}
    if(k==='flag'){m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:flagTex[1],transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.renderOrder=2;scene.add(m);m.userData={k}; // v0.31: Gorm's flagstones
      const gl=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5),new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.3,color:0xffd890}));gl.rotation.x=-Math.PI/2;gl.renderOrder=3;scene.add(gl);m.userData.glow=gl;return featM[i]=m;}
    if(k==='pane'||k==='pane0'){m=card(k==='pane'?'glasspane':'glassburst',k==='pane'?2.1:.8);m.userData.k=k;m.userData.kind='house';return featM[i]=m;} // v0.33: Nhal's glass panes
    if(k==='colours'||k==='colours0'){m=card(k==='colours'?'standard':'standardcut',k==='colours'?2.2:.9);m.userData.k=k;m.userData.kind='house';return featM[i]=m;} // v0.32: the Rust Knight's standards
    if(k==='shaft0'){m=card('silkcurtain',2.3);m.userData.k=k;m.userData.kind='house';return featM[i]=m;} // v0.30: the well she has spun shut
    if(k==='cairn'){m=card('stormcairn',1.4);m.userData.k=k;m.userData.kind='house';return featM[i]=m;} // v0.29: the storm cairns on Skarn's perch
    if(k==='rope'||k==='rope0'){m=card(k==='rope'?'bellrope':'ropecut',k==='rope'?2.6:.8);m.userData.k=k;m.userData.kind='house';return featM[i]=m;} // v0.28: Aldous's bell ropes
    if(k==='reeds'||k==='trodden'){m=card(k==='reeds'?'reedbed':'reedtrod',k==='reeds'?1.45:.5);m.userData.k=k;m.userData.kind='house';return featM[i]=m;} // v0.26: the reed stands on Corve's isle
    if(k==='lamp'){m=card('lamp',1.75);m.userData.k=k;const gl=new THREE.Mesh(new THREE.PlaneGeometry(3.2,3.2),new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.55}));gl.rotation.x=-Math.PI/2;gl.renderOrder=3;scene.add(gl);m.userData.glow=gl;return featM[i]=m;}
    if(k==='coals'){m=new THREE.Mesh(new THREE.PlaneGeometry(.94,.94),new THREE.MeshBasicMaterial({map:coalTex[0],transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.renderOrder=1;scene.add(m);m.userData={k};}
    else if(k==='rock'){const g=new THREE.BoxGeometry(.96,ROCKH,.96);g.translate(0,ROCKH/2,0);m=new THREE.Mesh(g,[rockMat[0],rockMat[0],rockMat[1],rockMat[2],rockMat[0],rockMat[0]]);scene.add(m);m.userData={k};}
    else{m=card('eshard',.75);m.userData.k=k;m.userData.kind='wisp';}
    return featM[i]=m;}
  const featY=(c,r)=>S.c&&featAt(c,r)==='rock'?ROCKH:0;
  function feats(ms){
    if(S.c&&S.c.key==='skarn'&&S.c.arena&&S.screen==='combat'&&!still&&Math.random()<.35){const z=S.c.az-4+Math.random()*9,y=.5+Math.random()*1.6; // v0.29: wind streams across Skarn's perch
      emit(new THREE.Vector3(S.c.ax-7,y,z),{n:1,colors:['#e8f0f8','#b8c8d8','#9aaabb'],to:new THREE.Vector3(S.c.ax+8,y+(Math.random()-.5)*.6,z+(Math.random()-.5)),life:1.1,size:.05});}
    const F=S.c&&S.c.feat&&S.screen==='combat'?S.c.feat.filter(f=>!f.used):[];
    featM.forEach((m,i)=>{if(i>=F.length){m.visible=false;if(m.userData.sh)m.userData.sh.visible=false;if(m.userData.glow)m.userData.glow.visible=false;}});
    F.forEach((f,i)=>{const m=featMesh(i,f.k),p=at(S.L,f.c,f.r);m.visible=true;
      if(f.k==='coals'){m.position.set(f.c+.5,p.y+.04,f.r+.5);m.material.map=coalTex[Math.floor(ms/260)%2];m.material.opacity=.85+.15*Math.sin(ms/180);
        if(!still&&Math.random()<.12)emit(new THREE.Vector3(f.c+.2+Math.random()*.6,p.y+.1,f.r+.3+Math.random()*.5),{n:1,colors:['#ffb040','#ff7a2a','#ffe080'],up:.9,speed:.15,life:.8,size:.07});}
      else if(f.k==='rock')m.position.set(f.c+.5,p.y,f.r+.5);
      else if(f.k==='pool'){m.position.set(f.c+.5,p.y+.06,f.r+.5);m.material.map=poolTex[Math.floor(ms/420)%2];if(!still&&Math.random()<.05)emit(new THREE.Vector3(f.c+.3+Math.random()*.4,p.y+.1,f.r+.4+Math.random()*.3),{n:1,colors:['#cff4ff','#9ae8f0'],up:.35,speed:.08,life:.6,size:.05});}
      else if(f.k==='reeds'||f.k==='trodden'){m.userData.base.copy(p);upd(m,null,ms,.016);m.scale.y=1;if(f.k==='reeds'&&!still)m.rotation.z=Math.sin(ms/700+f.c)*.035;} // the reeds lean in the wind off the water
      else if(f.k==='hedge'||f.k==='ash'){m.userData.base.copy(p);upd(m,null,ms,.016);m.scale.y=1;if(!still){if(f.k==='hedge'){const near=S.c.briar>0&&Math.max(Math.abs(f.c-S.c.fx),Math.abs(f.r-S.c.fz))<=1;m.rotation.z=Math.sin(ms/(near?90:900)+f.c)*(near?.05:.015);}else if(Math.random()<.08)emit(new THREE.Vector3(f.c+.3+Math.random()*.4,p.y+.25,f.r+.6),{n:1,colors:['#ffb040','#ff7a2a','#8a8078'],up:.8,speed:.15,life:1,size:.07});}} // the hedge shivers when he wears it
      else if(f.k==='rope'||f.k==='rope0'){m.userData.base.copy(p);upd(m,null,ms,.016);m.scale.y=1;if(f.k==='rope'&&!still&&S.c.bellAt&&S.c.bellAt[0]===f.c&&S.c.bellAt[1]===f.r){m.rotation.z=Math.sin(ms/45)*.12;if(Math.random()<.3)emit(new THREE.Vector3(f.c+.3+Math.random()*.4,p.y+2.4,f.r+.5),{n:1,colors:['#8a7a68','#b8a890','#e07a6a'],up:-1.2,speed:.15,life:1,size:.07});} /* v0.34: the cut rope shudders and sheds */ else if(f.k==='rope'&&!still){const it=S.c.i!==undefined?intent():null,tl=it&&it.t==='toll';m.rotation.z=Math.sin(ms/(tl?120:1100)+f.c)*(tl?.06:.02);if(tl&&Math.random()<.05)emit(new THREE.Vector3(f.c+.5,p.y+2.2,f.r+.5),{n:1,colors:['#8a7a68','#b8a890'],up:-.6,speed:.1,life:1.2,size:.07});}} // the ropes sway; when the toll is coming they shiver and dust falls
      else if(f.k==='shaft'){m.position.set(f.c+.5,p.y+3,f.r+.5);m.material.opacity=.15+.04*Math.sin(ms/700+f.c);const gl=m.userData.glow;gl.visible=true;gl.position.set(f.c+.5,p.y+.05,f.r+.5);gl.material.opacity=.5+.08*Math.sin(ms/500+f.r); // v0.30: dust turns slowly in the light
        if(!still&&Math.random()<.1)emit(new THREE.Vector3(f.c+.2+Math.random()*.6,p.y+2.4+Math.random(),f.r+.2+Math.random()*.6),{n:1,colors:['#fff8e0','#ffe8a0'],up:-.35,speed:.05,life:2.2,size:.05});}
      else if(f.k==='flag'){const wise=!!S.c.rootwise,qk=S.c.i!==undefined&&intent().t==='quake';m.position.set(f.c+.5,p.y+.03,f.r+.5);m.material.map=flagTex[wise?0:1];const gl=m.userData.glow;gl.visible=!wise;gl.position.set(f.c+.5,p.y+.05,f.r+.5);gl.material.opacity=(qk?.42:.22)+.08*Math.sin(ms/(qk?160:600)+f.c); // v0.31: the mark glows while the stone holds, brighter when the quake is coming
        if(wise&&!still&&Math.random()<.04)emit(new THREE.Vector3(f.c+.15+Math.random()*.7,p.y+.06,f.r+.15+Math.random()*.7),{n:1,colors:['#6a4a2a','#4a6a32','#8a6a3a'],up:.3,speed:.1,life:.9,size:.06});} // once he has learned, root ends twitch at its edges
      else if(f.k==='colours'||f.k==='colours0'){m.userData.base.copy(p);upd(m,null,ms,.016);m.scale.y=1;if(f.k==='colours'&&!still){const rp=!!S.c.riposte;m.rotation.z=Math.sin(ms/(rp?260:1300)+f.c)*(rp?.05:.02);if(rp&&!S.c.colourwise&&Math.random()<.05)emit(new THREE.Vector3(f.c+.7,p.y+1.6,f.r+.5),{n:1,colors:['#c8a050','#f0d890'],up:.2,speed:.2,life:.9,size:.06});}} // v0.32: the colours stir in the wind; gold motes while he waits and the trick still works
      else if(f.k==='pane'||f.k==='pane0'){m.userData.base.copy(p);upd(m,null,ms,.016);m.scale.y=1;if(f.k==='pane'&&!still){const up=S.c.prism>0,by=Math.max(Math.abs(f.c-S.c.hx),Math.abs(f.r-S.c.hz))<=1;if(Math.random()<(up&&by?.16:up?.06:.02))emit(new THREE.Vector3(f.c+.3+Math.random()*.4,p.y+.6+Math.random()*1.4,f.r+.5),{n:1,colors:up&&by?['#ffffff','#c8e0ff','#f0c8dc']:['#c8e0ff','#e0c0e8','#b8ecdc'],up:.15,speed:.15,life:.8,size:.06});}} // v0.33: light moves in the glass; brighter in the pane beside you while her prism is up
      else if(f.k==='shaft0'){m.userData.base.copy(p);upd(m,null,ms,.016);m.scale.y=1;if(!still)m.rotation.z=Math.sin(ms/1400+f.c)*.02;}
      else if(f.k==='cairn'){m.userData.base.copy(p);upd(m,null,ms,.016);m.scale.y=1;const hid=S.c.hp>0&&f.c===Math.round((S.c.hx+S.c.fx)/2)&&f.r===Math.round((S.c.hz+S.c.fz)/2)&&!sight(S.L,S.c.hx,S.c.hz,S.c.fx,S.c.fz);if(!still&&Math.random()<(hid?.12:.03))emit(new THREE.Vector3(f.c+.5,p.y+.9,f.r+.5),{n:1,colors:hid?['#c8f0a0','#f0f8e0']:['#dfe8f0','#a8b8c8'],up:.2,speed:.4,life:.8,size:.06});} // the cairn between you breathes green while it hides you
      else if(f.k==='pillar'||f.k==='rubble'){m.userData.base.copy(p);upd(m,null,ms,.016);m.scale.y=1;if(f.k==='pillar'&&!still&&Math.random()<.02)emit(new THREE.Vector3(f.c+.5,p.y+1.3,f.r+.6),{n:1,colors:['#e8d8ff','#b8a0e0'],up:.25,speed:.3,life:.9,size:.06});}
      else if(f.k==='lamp'){m.position.copy(p);m.userData.sh.position.set(p.x,p.y+.02,p.z-.05);m.userData.sh.visible=true;m.material.map=lampTex[Math.floor(ms/300)%2];
        const gl=m.userData.glow;gl.visible=true;gl.position.set(f.c+.5,p.y+.05,f.r+.5);gl.material.opacity=.5+.08*Math.sin(ms/240)+.04*Math.sin(ms/97);
        if(!still&&Math.random()<.06)emit(new THREE.Vector3(f.c+.3+Math.random()*.4,p.y+1.2,f.r+.5),{n:1,colors:['#fff4c0','#ffd860'],up:.25,speed:.35,life:1,size:.06});}
      else{m.userData.base.copy(p);upd(m,null,ms,.016);if(!still&&Math.random()<.05)emit(new THREE.Vector3(f.c+.5,p.y+.5,f.r+.6),{n:1,colors:['#ffd060','#fff0a0'],up:.5,speed:.2,life:.7,size:.06});}});
  }
  // movement range and threat overlay
  [sites[0],...hCards,...beacons,...mCards,...lCards,...pCards.map(m=>m.userData.kc).filter(Boolean)].forEach(m=>{m.material.userData.ue.value=1;});[...frags,...sites.filter(m=>m.userData.kind==='wisp')].forEach(m=>{m.material.userData.ue.value=2;}); // dream shards and wisps glow on their own // visuals pass: lit windows and lamps keep their glow at night
  const ovTex=(()=>{ // visuals pass (19 Dec): tile marks are a framed pixel tile (left half) or a solid fill (right half), so the ground art shows through
    const cv=document.createElement('canvas');cv.width=64;cv.height=32;const x=cv.getContext('2d'),a=(v,i,j,w,h)=>{x.fillStyle='rgba(255,255,255,'+v+')';x.fillRect(i,j,w,h);};
    a(.13,2,2,28,28);a(.95,2,1,28,2);a(.95,2,29,28,2);a(.95,1,2,2,28);a(.95,29,2,2,28);a(.4,4,3,24,1);a(.4,4,28,24,1);a(.4,3,4,1,24);a(.4,28,4,1,24);
    [[1,1],[29,1],[1,29],[29,29]].forEach(([i,j])=>a(.55,i+(i>2?0:1),j+(j>2?0:1),1,1));a(.62,33,1,30,30);
    const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;return t;})();
  const ovUV=(n,solid)=>{const u=[],o=solid?.5:0;for(let q=0;q<n;q++)u.push(o,0,o+.5,0,o+.5,1,o,1);return u;};
  const ovMat=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.62,depthWrite:false,map:ovTex});
  const ovGeo=new THREE.BufferGeometry(),ov=new THREE.Mesh(ovGeo,ovMat);ov.renderOrder=2;scene.add(ov);
  const stGeo=new THREE.BufferGeometry(),stage=new THREE.Mesh(stGeo,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.66,depthWrite:false}));stage.renderOrder=2;stage.visible=false;scene.add(stage); // v0.15
  function overlay(){
    if(S.screen==='combat'&&S.c&&!busy){
      const C=S.c,L=S.L,R=cReach(),pos=[],col=[],idx=[],it=intent();
      const uv=[],add=(k,cl,i,sol)=>{const c=k%W,r=Math.floor(k/W),y=hgt(L,c,r)*YS+.05,n=pos.length/3;pos.push(c+i,y,r+i,c+1-i,y,r+i,c+1-i,y,r+1-i,c+i,y,r+1-i);for(let j=0;j<4;j++)col.push(...cl);uv.push(...ovUV(1,sol));idx.push(n,n+3,n+2,n,n+2,n+1);};
      // where the foe can strike from next turn
      const fd={},q=[[C.fx,C.fz]];fd[C.fz*W+C.fx]=0;
      while(q.length){const [c,r]=q.shift(),k=r*W+c;if(fd[k]>=foeSpd())continue;for(const [a,b] of DIRS){const cc=c+a,rr=r+b,n=rr*W+cc;if(n in fd||!inArena(cc,rr))continue;fd[n]=fd[k]+1;q.push([cc,rr]);}}
      const danger=new Set();if(needsRange(it.t))for(const k in fd){const c=k%W,r=(k/W)|0,rg=foeReach(it.style);for(let dr=-rg;dr<=rg;dr++)for(let dc=-rg;dc<=rg;dc++){if(Math.abs(dc)+Math.abs(dr)>rg)continue;const cc=c+dc,rr=r+dr;if(inArena(cc,rr)&&(Math.abs(dc)+Math.abs(dr)<=1||sight(L,c,r,cc,rr)))danger.add(rr*W+cc);}}
      const E=C.ar+4,sp=[],sc=[],si=[]; // v0.15: the fight is a lit stage: the ground beyond the arena sinks into shadow
      const dark=(k,cl)=>{const c=k%W,r=Math.floor(k/W),y=hgt(L,c,r)*YS+.06,n=sp.length/3;sp.push(c,y,r,c+1,y,r,c+1,y,r+1,c,y,r+1);for(let j=0;j<4;j++)sc.push(...cl);si.push(n,n+3,n+2,n,n+2,n+1);};
      for(let r=C.az-E;r<=C.az+E;r++)for(let c=C.ax-E;c<=C.ax+E;c++){if(c<0||r<0||c>=W||r>=HH)continue;const k=r*W+c,o=Math.max(Math.abs(c-C.ax),Math.abs(r-C.az));
        if(!inArena(c,r)){if(!((c===C.hx&&r===C.hz)||(c===C.fx&&r===C.fz)))dark(k,o>C.ar+1?[0,0,.02]:[.05,.03,.1]);continue;}
        if(bellZone(c,r)){add(k,[1,.18,.06],.03,1);continue;} // v0.34: where the cut bell will fall, plain red
        if(k in R.d&&k!==C.hz*W+C.hx)add(k,featAt(c,r)==='coals'?[1,.4,.15]:danger.has(k)?[1,.55,.4]:[.7,.92,1],.04);else if(danger.has(k))add(k,[.85,.2,.15],.18);}
      ovGeo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));ovGeo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));ovGeo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));ovGeo.setIndex(idx);ovGeo.computeBoundingSphere();ov.visible=true;
      stGeo.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));stGeo.setAttribute('color',new THREE.Float32BufferAttribute(sc,3));stGeo.setIndex(si);stGeo.computeBoundingSphere();stage.visible=true;return;
    }
    if(!S.c)stage.visible=false;
    if(S.screen!=='map'||worldBusy||S.px===undefined){ov.visible=false;return;}
    const L=S.L,reach=reachable(),threat=new Set();
    S.mobs.forEach(m=>{if(!m.alive||m.L!==L)return;const e=EN[m.k],dist=Math.abs(m.c-S.px)+Math.abs(m.r-S.pz);if(dist>senseOf(e)+1)return; // v0.13: only what will come for you this turn
      const d={},q=[[m.c,m.r]];d[m.r*W+m.c]=0;threat.add(m.r*W+m.c);
      while(q.length){const [c,r]=q.shift(),k=r*W+c;if(d[k]>=mobSpd(m))continue;for(const [a,b] of DIRS){const cc=c+a,rr=r+b,n=rr*W+cc;if(n in d||!passable(L,cc,rr))continue;d[n]=d[k]+1;threat.add(n);q.push([cc,rr]);}}});
    const pos=[],col=[],idx=[];
    const add=(k,cl)=>{const c=k%W,r=Math.floor(k/W),y=hgt(L,c,r)*YS+.05,n=pos.length/3,i=.04;pos.push(c+i,y,r+i,c+1-i,y,r+i,c+1-i,y,r+1-i,c+i,y,r+1-i);for(let j=0;j<4;j++)col.push(...cl);idx.push(n,n+3,n+2,n,n+2,n+1);};
    for(const k in reach){if(+k===S.pz*W+S.px)continue;add(+k,threat.has(+k)?[1,.5,.35]:[.7,.92,1]);}
    threat.forEach(k=>{if(!(k in reach)&&S.seen[L][k]==='1')add(k,[.62,.2,.17]);});
    ovGeo.setAttribute('uv',new THREE.Float32BufferAttribute(ovUV(pos.length/12),2));
    ovGeo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));ovGeo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));ovGeo.setIndex(idx);ovGeo.computeBoundingSphere();ov.visible=true;
  }
  // particles
  const parts=[];
  for(let i=0;i<180;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false}));m.rotation.x=-.9;m.visible=false;m.userData={life:0,vel:new THREE.Vector3()};scene.add(m);parts.push(m);}
  function emit(p,o){
    for(let i=0;i<o.n;i++){
      const m=parts.find(q=>q.userData.life<=0);if(!m)return;const u=m.userData,a=Math.random()*Math.PI*2,sp=(o.speed||1)*(.5+Math.random()*.7);
      m.position.copy(p);if(o.ring){m.position.x+=Math.cos(a)*o.ring;m.position.y+=Math.sin(a)*o.ring*.8;}
      else{m.position.x+=(Math.random()-.5)*(o.spread||.3);m.position.y+=(Math.random()-.5)*(o.spread||.3);}
      if(o.to)u.vel.copy(o.to).sub(m.position).multiplyScalar(1/(o.life||.5));else u.vel.set(Math.cos(a)*sp,(o.up||0)+Math.sin(a)*sp*.8,Math.sin(a)*sp*.3);
      u.life=u.max=(o.life||.5)*(.7+Math.random()*.5);u.grav=o.grav||0;u.size=o.size||.14;u.grow=o.grow||0;u.alpha=o.alpha||1;
      m.material.color.set(o.colors[i%o.colors.length]);m.visible=true;
    }
  }
  const puff=new THREE.CanvasTexture(spr('puff')),mists=[];
  [[12,2],[16,3],[20,2],[14,4],[19,4],[16,1],[16,8],[8,10],[22,11],[12,13],[19,15],[8,18],[22,19],[15,22],[9,25],[22,27]].forEach(([c,r],i)=>{
    const m=new THREE.Mesh(new THREE.PlaneGeometry(6,2.6),new THREE.MeshBasicMaterial({map:puff,transparent:true,depthWrite:false,color:i<6?0xd8c8ff:0xc890e8}));
    m.rotation.x=-Math.PI/2;m.position.set(c+.5,hgt('s',c,r)*YS+.45+(i%3)*.12,r+.5);m.userData={x:c+.5,row:i<6?-9:r,ph:i*1.7};scene.add(m);mists.push(m);});
  const AN=70,ageo=new THREE.BufferGeometry(),ap=new Float32Array(AN*3),ao2=[];
  for(let i=0;i<AN;i++)ao2.push([(Math.random()-.5)*18,Math.random()*3,(Math.random()-.5)*16,Math.random()*6.28,.3+Math.random()*.7]);
  ageo.setAttribute('position',new THREE.BufferAttribute(ap,3));
  const amb=new THREE.Points(ageo,new THREE.PointsMaterial({size:.11,color:0xfff0a0,transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending}));amb.frustumCulled=false;scene.add(amb);
  const MN=90,mgeo=new THREE.BufferGeometry(),mp=new Float32Array(MN*3),mo=[];
  for(let i=0;i<MN;i++)mo.push([(Math.random()-.5)*16,Math.random()*5,(Math.random()-.5)*16,.2+Math.random()*.5]);
  mgeo.setAttribute('position',new THREE.BufferAttribute(mp,3));
  const motes=new THREE.Points(mgeo,new THREE.PointsMaterial({size:.14,color:0xff8af0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));motes.frustumCulled=false;scene.add(motes);
  // minimap
  const mm=$('mini'),mx=mm.getContext('2d');
  const MC={'#':'#2a2622','~':'#2a5a8a','F':'#3a7ab0','"':'#a8902e','r':'#3a6a3a','t':'#2f6a24','a':'#2f6a24','p':'#245a1c','o':'#6a665e','.':'#4a7a2c',':':'#8a6a42','q':'#9a948a','u':'#3f6a1f','W':'#c8c8c0','R':'#7a7068','G':'#dc84e6','v':'#0c0a0a','^':'#c8c0b0','b':'#94693c','h':'#a84a32','i':'#c8c0b0'};
  function minimap(){
    if(S.px===undefined||!S.seen[S.L])return;const L=S.L,a=S.seen[L],sz=3;
    mx.fillStyle='#0d0c0b';mx.fillRect(0,0,99,99);
    for(let r=0;r<HH;r++)for(let c=0;c<W;c++){if(a[r*W+c]!=='1')continue;const t=MAPS[L][r][c];mx.fillStyle=L==='d'?(t==='#'?'#141210':t==='~'?'#1a3050':t==='W'?'#c8c8c0':t==='R'?'#7a7068':t==='^'?'#c8c0b0':'#4a4440'):(MC[t]||'#4a7a2c');mx.fillRect(c*sz,r*sz,sz,sz);}
    if(L==='s'&&S.dream)for(let r=0;r<HH;r++)for(let c=0;c<W;c++)if(S.dream[r*W+c]==='1'){mx.fillStyle=a[r*W+c]==='1'?'rgba(170,80,220,.85)':'rgba(120,50,170,.6)';mx.fillRect(c*sz,r*sz,sz,sz);}
    if(L==='s')BEACONS.forEach(([c,r],i)=>{if(a[r*W+c]!=='1')return;mx.fillStyle=S.lit[i]?'#ffb040':'#8a8680';mx.fillRect(c*sz-1,r*sz-1,5,5);});
    NODES.forEach(n=>{if(n.L!==L||a[n.r*W+n.c]!=='1'||(n.id&&S.cleared[n.id]))return;mx.fillStyle=n.event?'#dc84e6':n.id===0?'#e8c25a':'#ff5a4a';mx.fillRect(n.c*sz-1,n.r*sz-1,5,5);});
    S.mobs.forEach(m=>{if(!m.alive||m.L!==L||Math.abs(m.c-S.px)+Math.abs(m.r-S.pz)>7)return;mx.fillStyle=EN[m.k].champ||EN[m.k].qb?'#ffd84a':'#ff9a4a';mx.fillRect(m.c*sz,m.r*sz,sz,sz);});
    const g=nextGoal();if(g){mx.strokeStyle='#ffd84a';mx.lineWidth=2;mx.strokeRect(g.c*sz-3,g.r*sz-3,9,9);}
    mx.fillStyle='#ffffff';mx.fillRect(S.px*sz-1,S.pz*sz-1,5,5);
  }
  let tipT=0; // v0.15: first-time tips on the map, one at a time
  function mapTip(){const el=$('tip');if(!el)return;
    if(S.screen!=='map'){el.classList.remove('on');return;}
    if(el.classList.contains('on')||(typeof walking!=='undefined'&&walking)||worldBusy)return;
    const t=nextTip('map');if(!t)return;el.innerHTML='<b>Tip</b> '+t.text;el.classList.add('on');sfx('goal');clearTimeout(tipT);tipT=setTimeout(()=>el.classList.remove('on'),9000);
    el.onclick=()=>{el.classList.remove('on');clearTimeout(tipT);};}
  function status(){
    if(S.px===undefined)return;
    mapTip();
    const p=$('stat');p.innerHTML=`<b>${regionName(S.L,S.px,S.pz)}</b>${S.L==='s'&&dreamAt(S.px,S.pz)?' <span class="stir">(dreaming)</span>':''} · Day ${dayNum()}, ${dayPart().toLowerCase()}${S.msg?'<br><span>'+S.msg+'</span>':''}`;
    {const vp=$('vpill'),pi=pillInfo();if(vp){if(pi){vp.style.display='';vp.className=pi.cls||'';vp.innerHTML=`<img alt="" src="${url(pi.ic)}"><span><b>${pi.t}</b><small>${pi.s}</small></span><i>›</i>`;if(pi.k!==pillKey)sfx(pi.cls?'gutter':'hint');}else vp.style.display='none';pillKey=pi?pi.k:'';}} // v0.25: the Emberfall pill
    const gl=$('goal'),g=nextGoal();
    if(gl){if(g&&S.screen==='map'){gl.style.display='';gl.innerHTML=`<b>Next:</b> ${cap(g.name)} <small>${g.where} · ${g.d} tiles${g.dir?' '+g.dir:''}</small><span class="go">Go ›</span>`;}else gl.style.display='none';}
    minimap();
  }
  const focus=hero.userData.base.clone(),ray=new THREE.Raycaster(),still=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  let fpsAvg=60,zm=1.5,arena=null,shake=0,stopT=0,kick=0,last=0,lastTick=-1,lastShade='',lastSmoke=0,face=1,lastL=null,lastStepK='';
  const DUST={grass:['#6aa042','#8ac060','#c8d8a0'],path:['#e8d8b8','#f4ead4','#c8b088'],barley:['#e8cc60','#f8e488','#b89632'],water:['#cfe4f0','#7fc8d8','#ffffff'],marsh:['#5a8a4a','#7fc8d8','#3a5f3a'],stone:['#a8a49c','#d8d0c0','#7a7670'],planks:['#a87c48','#d8c8a0']};
  function kickDust(p,g){const P=DUST[g]||DUST.path,f=p.clone();f.y+=.06;f.z+=.05; // v0.10: a puff of whatever you walk on
    if(g==='water'||g==='marsh'){emit(f,{n:7,colors:P,ring:.22,speed:.5,up:1.5,grav:-6,life:.42,size:.08});}
    else if(g==='grass'||g==='barley'){emit(f,{n:6,colors:P,speed:.8,up:1.3,grav:-5,life:.42,size:.08,spread:.4});}
    else emit(f,{n:6,colors:P,speed:.45,up:.45,life:.7,size:.15,grow:1.5,alpha:.85,spread:.35});}
  const foeMesh=()=>arena?(arena.mob>=0?mobs[arena.mob]:sites[arena.node]):null;
  function fit(){const v=$('view'),w=v.clientWidth,h=v.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
  function shade(){ // daylight, Stir, lamps, the hero's lantern, and fog of war, per vertex
    let L=S.L,lay=LAY[L],AR=isArenaL(L)?arenaOfL(L):null,a=AR?null:S.seen[L],k=(S.stir||0)/100,lt=AR?AR.lt:L==='d'?.42:light(),lamp=AR?AR.lamp:L==='d'?6.5:light()<.9?5:0,hx=S.px+.5,hz=S.pz+.5,dr=S.dream||'',lit=L==='s'?BEACONS.filter((b,i)=>S.lit&&S.lit[i]):[];
    const sur=L==='s'&&!AR;if(sur&&lamp)lamp=4.3;const GR=grade(lt),lanI=Math.min(1.15,(1-lt)/.5*1.15); // visuals pass
    LU.uOn.value=sur?1:0;LU.uAmb.value.setRGB(...GR);LU.uLan.value.z=lamp?lamp+.6:0;LU.uLan.value.w=lanI;
    {const P=LU.uPt.value;P.forEach(v=>v.set(0,0,1,0));let n=0;const nt=lt<.95;lit.forEach(([bx,bz])=>{if(n<10)P[n++].set(bx+.5,bz+.5,4.8,nt?1.25:.2);});
      if(nt&&homesLit()&&n<10)P[n++].set(VILLAGE[0]+.5,VILLAGE[1]+.5,5.5,.95);if(nt&&PEOPLE.orrin&&n<10)P[n++].set(PEOPLE.orrin.kiln[0]+.5,PEOPLE.orrin.kiln[1]+.5,3,1.1);}
    [lay.LAND,lay.PROPS].forEach(B=>{const col=B.colAttr.array,base=B.base,pos=B.pos,st=B.stat;
      for(let i=0,v=0;i<col.length;i+=3,v++){
        const seen=!a||a[B.tile[v]]==='1';
        let lr=lt,lg=lt,lb=L==='d'?lt*1.15:lt*(lt<1?1.12:1);
        if(sur){lr=GR[0];lg=GR[1];lb=GR[2];} // visuals pass: graded daylight on the surface map
        if(lamp&&sur){const f=Math.pow(Math.max(0,1-Math.hypot(pos[i]-hx,pos[i+2]-hz)/lamp),1.3)*lanI;lr=Math.max(lr,f*1.1);lg=Math.max(lg,f*.9);lb=Math.max(lb,f*.66);}
        else if(lamp){const f=Math.max(0,1-Math.hypot(pos[i]-hx,pos[i+2]-hz)/lamp)*(L==='d'?1.3:.95);lr=Math.max(lr,f*1.05);lg=Math.max(lg,f*.92);lb=Math.max(lb,f*.7);}
        if(lt<.95||L!=='s'){lr=Math.max(lr,st[i]);lg=Math.max(lg,st[i+1]);lb=Math.max(lb,st[i+2]);}
        for(const [bx,bz] of lit){const f=Math.max(0,1-Math.hypot(pos[i]-bx-.5,pos[i+2]-bz-.5)/4.5)*(lt<.95?1.35:.25);if(f>0){lr=Math.max(lr,lt+f*1.05);lg=Math.max(lg,lt+f*.78);lb=Math.max(lb,lt*.95+f*.45);}}
        let r=base[i]*lr,g=base[i+1]*lg,b=base[i+2]*lb;
        if(L==='s'&&dr[B.tile[v]]==='1'){r=r*.95+.06;g*=.48;b=b*1.4+.12;}
        if(!seen){r*=.1;g*=.1;b*=.12;}
        col[i]=r;col[i+1]=g;col[i+2]=b;}
      B.colAttr.needsUpdate=true;});
    const sky=AR?new THREE.Color(...AR.sky):L==='d'?new THREE.Color(.03,.03,.04):new THREE.Color((.08+.2*k)*GR[0],(.09-.03*k)*GR[1],(.11+.2*k)*Math.max(GR[2],.6));
    scene.fog.color.copy(sky);renderer.setClearColor(sky);
    mists.forEach(m=>{const c=Math.floor(m.userData.x),r=Math.floor(m.position.z);m.visible=L==='s'&&dr[r*W+c]==='1';m.material.opacity=.14+.4*k;});
    motes.visible=L==='s';motes.material.opacity=.3+.7*k;mgeo.setDrawRange(0,Math.floor(6+(MN-6)*k));
  }
  function sync(){
    fit();
    if(S.px===undefined){ov.visible=false;return;}
    const L=S.L;
    for(const k in LAY)LAY[k].grp.visible=k===L;
    if(S.c)arena={hx:S.c.hx,hz:S.c.hz,fx:S.c.fx,fz:S.c.fz,node:S.c.node,mob:S.c.mob,key:S.c.key};else if(!busy)arena=null;
    if(!arena)sites.forEach(m=>{if(m.userData.home)m.userData.base.copy(m.userData.home);});
    if(!busy){
      sites.forEach((m,i)=>{m.visible=m.userData.L===L&&(i===0?!(S.px===VILLAGE[0]&&S.pz===VILLAGE[1]):!S.cleared[i]);m.userData.die=0;});
      chests.forEach((m,i)=>m.visible=m.userData.L===L&&!S.loot[i]);
      frags.forEach((m,i)=>m.visible=m.userData.L===L&&!S.frags[i]&&S.seen[L][FRAGS[i][2]*W+FRAGS[i][1]]==='1');
      ensureMobs();
      mobs.forEach((m,i)=>{const o=S.mobs[i];m.visible=!!o&&o.alive&&o.L===L&&S.seen[L][o.r*W+o.c]==='1'&&(L!=='d'||Math.abs(o.c-S.px)+Math.abs(o.r-S.pz)<=7);m.userData.die=0;});
      bldCards.forEach(m=>{const l=bld(m.userData.bk),[c,r]=m.userData.cr;m.visible=L==='s'&&l>0&&S.seen.s[r*W+c]==='1';if(m.userData.bk==='wall')m.material.map=wallTex[l>=2?1:0];});
      {const gs=S.guards||[],on=manned();gs.forEach((g,i)=>{gCard(i).visible=L==='s'&&g.up&&on&&S.seen.s[g.r*W+g.c]==='1';});for(let i=gs.length;i<gCards.length;i++)gCards[i].visible=false;}
      hCards.forEach((m,i)=>{const [c,r]=m.userData.cr;m.visible=L==='s'&&i<homes()&&S.seen.s[r*W+c]==='1';m.material.map=homeTex[homesLit()?0:1];}); // v0.23
      {const nt=S.turn!==vTurn;if(nt){vTurn=S.turn;walkVillagers();}vCards.forEach((m,i)=>{if(i>=vPos.length)m.visible=false;});vPos.forEach((p,i)=>{vCard(i).visible=L==='s'&&S.seen.s[p[1]*W+p[0]]==='1';});if(nt)sayBark();}
      mCards.forEach(m=>{const [c,r]=m.userData.cr;m.visible=L==='s'&&hasMark(m.userData.mk)&&S.seen.s[r*W+c]==='1';}); // v0.24
      pCards.forEach(m=>{const [c,r]=PEOPLE[m.userData.pk].at;m.visible=L==='s'&&!arena&&S.seen.s[r*W+c]==='1'&&!(S.px===c&&S.pz===r);if(m.userData.kc)m.userData.kc.visible=L==='s'&&!arena&&S.seen.s[r*W+c]==='1';}); // v0.27; v0.37 Orrin's kiln
      cartCard.visible=L==='s'&&!!S.flags&&S.flags.cart!==undefined&&S.turn-S.flags.cart<24&&S.seen.s[(VILLAGE[1]+1)*W+VILLAGE[0]+2]==='1';
      beacons.forEach((m,i)=>{m.visible=L==='s'&&S.seen.s[BEACONS[i][1]*W+BEACONS[i][0]]==='1';m.material.map=beaconTex[S.lit&&S.lit[i]?1:0];lCards[i].visible=m.visible&&posted(i);});
      hero.userData.die=0;
      if(arena&&isArenaL(L)){const F=foeMesh();if(F)F.visible=true;} // v0.19: the boss came with you into its arena
    }
    for(const k in LAY){const lay=LAY[k];let dirty=false;lay.gated.forEach(g=>{const open=g.g==='gate'?sealsDone()===12:has(g.g)||gapOpen(k,g.c,g.r);if(open&&!g.gone){g.gone=true;dirty=true;for(let j=0;j<12;j++)lay.PROPS.posAttr.array[g.q*12+j]=-50;}});if(dirty)lay.PROPS.posAttr.needsUpdate=true;}
    const thin=arena&&!isArenaL(L);LAY[L].props.material.opacity=thin?.3:1;LAY[L].props.material.alphaTest=thin?.12:.5; // v0.19: in an arena the props are the scenery, so they stay solid
    if(!arena){bell.visible=false;bellDrop=null;}
    const p=arena?at(L,arena.hx,arena.hz):at(L,S.px,S.pz);if(hero.userData.base.distanceTo(p)>2.5||lastL!==L){hero.userData.base.copy(p);focus.copy(p);}
    lastL=L;
    if(S.gfx&&S.gfx.length){const q=S.gfx.slice(-3);S.gfx=[];if(L==='s'&&S.screen==='map'&&!still)q.forEach((e,i)=>setTimeout(()=>gfx(e),120+i*420));}
    const sk=[L,S.stir,S.turn,S.px,S.pz,S.dream,Object.keys(S.lit||{}).length].join();if(sk!==lastShade){lastShade=sk;shade();}
    overlay();status();
  }
  function number(m,text,color,cls,dy){
    const v=m.userData.base.clone();v.y+=m.userData.size*.95;v.project(cam);const vw=$('view').clientWidth,vh=$('view').clientHeight;
    const el=document.createElement('span');el.className='dmg'+(cls?' '+cls:'');el.textContent=text;el.style.color=color;
    let x=(v.x+1)/2*vw+(cls==='big'?0:(Math.random()-.5)*16);
    const o=arena?(m===hero?foeMesh():hero):null; // v0.10: never cover the other fighter: step the number sideways, away from them
    if(o&&o!==m){const w=o.userData.base.clone();w.y+=o.userData.size*.5;w.project(cam);const ox=(w.x+1)/2*vw,oy=(1-w.y)/2*vh,ny=(1-v.y)/2*vh,need=cls==='big'?62:48;
      if(Math.abs(x-ox)<need&&Math.abs(ny-oy)<o.userData.size*70){const dir=Math.abs(x-ox)>4?Math.sign(x-ox):(m===hero?-face:face);x=ox+dir*need;}}
    {const n=performance.now();if(!cls&&n-(m.userData.numT||0)<420)dy=(dy||0)-30;if(!cls)m.userData.numT=n;} // v0.27: 'miss' and a number no longer overlap
    x=Math.max(34,Math.min(vw-34,x));
    el.style.left=x+'px';el.style.top=((1-v.y)/2*$('view').clientHeight+(dy||0)-(cls==='big'?18:0))+'px';
    $('fxl').appendChild(el);setTimeout(()=>el.remove(),cls==='big'?1300:1000);
  }
  const TAG={deadeye:['deadeye!','#c8f0a0'],opening:['opening!','#ffe070'],high:['high ground!','#9ad8ff'],weak:['weak spot!','#8ad86a'],resist:['resisted','#a8a49c'],charge:['charge!','#ff9a5a'], // v0.23: the four bonuses: opening, high ground, charge, combo
    combo:['combo!','#e0a0ff'],lamplight:['lamplight!','#ffd890'],rally:['unbroken!','#ff9a5a'],
    backstab:['backstab!','#f0c050'],sigil:['sigil!','#7ac8ff'],spellbound:['spellbound!','#8ad0ff'],forge:['living forge!','#ff9a50'],shadowstep:['shadowstep!','#d8c8ff'],bare:['no thorns!','#c8f0a0'],held:['he holds the rope!','#e07a6a'],perch:['he takes the ledge!','#9ad0ff'],woven:['she spins it shut!','#d8d0e8'],
    aim:['aim!','#c8f0a0'],warden:["warden's ring!",'#e8d8a0'],plant:['stand fast','#ffc070'],stand:['stand fast!','#ffb050'],foresee:['you hear it coming','#d0a8f0'],colours:['his colours!','#f0d070'],cut:['he cuts it down!','#e07a6a'],shield:['shield up','#b8bcc4'],mirror:['she throws it back!','#c8e0ff'],glass:['the glass takes it!','#e0d0ff'],darts:['darts off!','#9ad8ff'],flees:['runs for its brood!','#f0c070'],calls:['it calls its brood!','#ff8a6a'],arrives:['its brood-mate is here!','#ff6a5a'],cornered:['cornered!','#ff9a5a'],shields:['steps in front!','#ffb070'],clear:['clear of it!','#c8f0a0']}; // v0.34: smarter monsters, the falling bell // v0.33: Nhal's cathedral, Swift tempers // v0.32: the class ways and the last watch // v0.20: the talent web's rules // v0.17: combos and capstones get their own tag
  const TAGFX={warden:['#e8d8a0','#b8a070','#ffffff'],deadeye:['#c8f0a0','#7ac25a','#ffffff'],combo:['#b868dc','#e0a0ff','#ffffff','#f0d060'],opening:['#fff6c0','#ffe070','#ffffff'],high:['#9ad8ff','#e8f4ff','#ffffff'],charge:['#ff9a5a','#ffd060','#ffffff'],rally:['#ff6a3a','#ffb040','#fff0b0'],lamplight:['#ffd890','#fff6c0'],
    backstab:['#e8b040','#fff0b0','#5a3a1e'],sigil:['#5ab0f0','#c0e8ff','#ffffff'],spellbound:['#5ab0f0','#c07ae6','#ffffff'],forge:['#f08a4a','#ffd070','#ffffff'],shadowstep:['#3a2a4a','#d8c8ff','#ffffff'],bare:['#6a4a2a','#c8f0a0','#8a6a3a'],held:['#b89a62','#e07a6a','#f0e8d8'],perch:['#dfe8f0','#9ad0ff','#ffffff'],woven:['#e8e4f0','#c8c0d8','#ffffff'],
    aim:['#c8f0a0','#7ac25a','#ffffff'],plant:['#ffc070','#b8bcc4'],stand:['#ff9a50','#ffd070','#ffffff'],foresee:['#c07ae6','#e8d0ff','#5a3a8a'],colours:['#c8a050','#f0d890','#a8382c'],cut:['#a8382c','#6a5a44','#e07a6a'],shield:['#8a8e98','#c0c4cc','#ffffff'],mirror:['#c8e0ff','#e0c0e8','#ffffff','#b8ecdc'],glass:['#a8d0f0','#c8b8f0','#f0c8dc','#ffffff'],darts:['#9ad8ff','#e8f4ff','#ffffff'],flees:['#f0c070','#c89a3a','#fff0c0'],calls:['#ff8a6a','#c8382c','#ffd0b0'],arrives:['#ff6a5a','#a8282c','#ffffff'],cornered:['#ff9a5a','#ffd060','#ffffff'],shields:['#c8ccd4','#ff9a5a','#ffffff','#8a8e98'],clear:['#c8f0a0','#7ac25a','#ffffff']};
  function impact(tgt,oth,frac,big){ // v0.08: every hit has weight: white flash, a freeze frame, knockback, squash, shake
    const u=tgt.userData;u.white=1;u.flash=1;u.sq=big?1.4:1;
    const d=u.base.clone().sub(oth?oth.userData.base:u.base);d.y=0;if(d.lengthSq()<.001)d.set(face,0,0);d.normalize();
    u.kb.copy(d).multiplyScalar(.18+Math.min(.5,frac)*1.1+(big?.15:0));
    shake=Math.max(shake,.28+Math.min(.5,frac)*2.2+(big?.3:0));stopT=Math.max(stopT,big?.12:.065);if(big)kick=1;
  }
  const slashTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');
    for(let i=0;i<14;i++){const a0=-2.3+i*.12;x.strokeStyle=`rgba(255,${246-i*4},${220-i*9},${(.15+.85*i/13).toFixed(2)})`;x.lineWidth=2+i*.55;x.beginPath();x.arc(32,32,24-i*.3,a0,a0+.2);x.stroke();}
    x.strokeStyle='#ffffff';x.lineWidth=3;x.beginPath();x.arc(32,32,22,-.9,.5);x.stroke();return new THREE.CanvasTexture(cv);})();
  const slash=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:slashTex,transparent:true,depthWrite:false,depthTest:false}));slash.renderOrder=5;slash.visible=false;slash.userData={t:1};scene.add(slash);
  let hitTy=null; // v0.18: every damage type lands differently: crush thumps the ground, water splashes, fire scatters embers, stone chips
  function typedHit(ty,tgt,mid,big){const u=tgt.userData,g=u.base.clone();g.y+=.05;
    if(ty==='crush'||ty==='stone'){emit(g,{n:ty==='crush'?22:10,colors:['#a89878','#7a6a52','#d8c8a0'],ring:ty==='crush'?.9:.5,speed:2.2,up:.4,life:.6,size:.16,grow:1.3,alpha:.85});
      emit(mid,{n:10,colors:['#8a8680','#c8c4bc','#5a5650'],speed:2.4,up:1.4,life:.55,size:.1,grav:-7});u.sq=Math.max(u.sq,ty==='crush'?1.6:1.1);if(ty==='crush')shake=Math.max(shake,.55);sfx('h_crush');}
    else if(ty==='water'){emit(mid,{n:20,colors:['#5a96cc','#7fc8d8','#cfe4f0','#ffffff'],speed:2.2,up:1.8,life:.7,size:.11,grav:-7});emit(g,{n:12,colors:['#7fc8d8','#cfe4f0'],ring:.7,speed:.9,life:.6,size:.12,alpha:.8});sfx('h_water');}
    else if(ty==='fire'){emit(mid,{n:18,colors:['#fff6c0','#f0d060','#d8782a','#e04a3a'],speed:1.6,up:2,life:.7,size:.12,spread:.5});}
    else if(ty==='air'){emit(mid,{n:12,colors:['#fff6c0','#ffffff'],ring:.6,speed:2.8,life:.3,size:.08});}
    else if(ty==='earth'){emit(g,{n:14,colors:['#a89878','#7a6a52'],ring:.8,speed:1.6,up:.6,life:.6,size:.15,grav:-5});}
    else if(ty==='arrow'){emit(mid,{n:6,colors:['#c8a878','#8a5a2a','#e8e0d0'],speed:2,life:.35,size:.07,grav:-5});}
  }
  function run(f){
    if(V2.on)V2.ev(f);
    if(PX.on)PX.ev(f);
    applyFx(f);
    const F=foeMesh();if(!F)return;
    if(f.type==='fmove'){if(arena){arena.fx=f.val[0];arena.fz=f.val[1];}return;}
    if(f.type==='hmove'){if(arena){arena.hx=f.val[0];arena.hz=f.val[1];}return;}
    if(f.type==='windup'){ // v0.09: anticipation. The hero draws back his weapon; a foe rears up, glows red and shows a "!"
      const me=f.who==='hero'?hero:F,u=me.userData,top=u.base.clone();top.y+=u.size*.8;u.wind=1;
      if(f.who==='hero'){u.windR=1/.17;sfx('w_'+f.val);
        if(f.val==='magic'){const tip=u.base.clone();tip.x+=face*.35;tip.y+=u.size*.75;emit(tip,{n:12,colors:['#fff6c0','#f0d060','#d8782a'],ring:.55,speed:0,life:.17,size:.09,to:tip});}
        else if(f.val==='melee'){const tip=u.base.clone();tip.x+=face*.3;tip.y+=u.size*.95;emit(tip,{n:3,colors:['#ffffff','#e8f4ff'],speed:.3,life:.2,size:.16});}
        else{const tip=u.base.clone();tip.x+=face*.35;tip.y+=u.size*.6;emit(tip,{n:4,colors:['#e8e0d0','#ffffff'],speed:.2,life:.2,size:.07,spread:.2});}}
      else{u.windR=1/.3;u.tell=1;sfx('tell');number(me,'!','#ff5a4a','big',-6);emit(top,{n:10,colors:['#ff5a4a','#e04a3a','#ffb0a0'],ring:.6,speed:0,life:.3,size:.1,to:top});}
      return;}
    if(f.type==='slash'){hitTy=f.val;if(f.val==='crush')return;const tg=F.userData;slash.position.copy(tg.base);slash.position.y+=tg.size*.5;slash.position.z+=.25;slash.userData.t=0;slash.userData.dir=face;slash.visible=true;return;}
    if(f.type==='shoot'){const from=(f.who==='hero'?hero:F),to=(f.who==='hero'?F:hero),a=from.userData.base.clone(),b=to.userData.base.clone();a.y+=from.userData.size*.55;b.y+=to.userData.size*.5;
      if(f.who==='hero')hitTy=f.val;
      const P={stone:['#8a8680','#c8c4bc','#5a5650'],arrow:['#e8e0d0','#8a5a2a'],fire:['#f0d060','#d8782a','#e04a3a'],water:['#7fc8d8','#cfe4f0','#5a96cc'],air:['#fff6c0','#ffffff'],earth:['#a89878','#7a6a52'],silk:['#f0f0e8','#d8d8d0'],dream:['#dc84e6','#ff8af0','#7a48b0'],prism:['#8ad0f0','#dc84e6']}[f.val]||['#ffffff'];
      emit(a,{n:f.val==='arrow'?3:f.val==='stone'?2:10,colors:P,to:b,life:.24,size:f.val==='arrow'?.09:f.val==='stone'?.16:.17,spread:.12});emit(a,{n:4,colors:P,to:b,life:.3,size:.07,spread:.3});sfx(f.val==='arrow'||f.val==='stone'?'lunge':f.val==='water'?'h_water':'kindle');from.userData.lunge=.35;return;}
    const tgt=f.who==='hero'?hero:F,oth=f.who==='hero'?F:hero,u=tgt.userData,mid=u.base.clone();mid.y+=u.size*.5;mid.z-=.2;
    if(f.type==='lunge'){u.lunge=1;u.sq=-.9;}
    else if(f.type==='hit'){const frac=f.val/Math.max(1,f.who==='hero'?S.maxHp:f.fmax),big=frac>=.22||['weak','charge','opening','deadeye','high','combo','rally','lamplight','backstab','sigil','spellbound','forge'].includes(f.tag);impact(tgt,oth,frac,big);
      if(TAGFX[f.tag]){const C=TAGFX[f.tag];emit(mid,{n:26,colors:C,ring:1.1,speed:3.2,life:.5,size:.14});emit(mid,{n:10,colors:C,ring:.5,speed:0,life:.4,size:.22,to:mid});
        {const fl=$('flash'),col={combo:'184,104,220',opening:'255,224,112',high:'154,216,255',charge:'255,154,90',rally:'255,140,60',lamplight:'255,216,144',backstab:'232,176,64',sigil:'90,176,240',spellbound:'90,176,240',forge:'240,138,74'}[f.tag]||'240,208,96';fl.style.background='radial-gradient(ellipse at 50% 50%,rgba('+col+',0) 40%,rgba('+col+',.85) 100%)';fl.classList.remove('on');void fl.offsetWidth;fl.classList.add('on');}
        if(f.tag==='combo'){slash.position.copy(u.base);slash.position.y+=u.size*.55;slash.position.z+=.25;slash.userData.t=0;slash.userData.dir=-face;slash.visible=true;}sfx(f.tag);}
      emit(mid,{n:big?22:12,colors:f.who==='hero'?['#ffffff','#ff6a5a','#e04a3a']:['#ffffff','#ffe0a0','#ff9a5a'],speed:big?3.6:2.6,life:.45,size:big?.17:.13,grav:-5});
      if(big){emit(mid,{n:12,colors:['#ffffff','#fff6c0'],ring:.35,speed:2.2,life:.25,size:.1});if(f.who==='hero'){const fl=$('flash');fl.style.background='radial-gradient(ellipse at 50% 50%,rgba(255,40,30,0) 35%,rgba(220,30,20,.95) 100%)';fl.classList.remove('on');void fl.offsetWidth;fl.classList.add('on');}sfx('crit');}
      if(f.who!=='hero'&&hitTy){typedHit(hitTy,tgt,mid,big);hitTy=null;}
      number(tgt,'-'+f.val,f.who==='hero'?'#ff6a5a':big?'#ffd060':'#ffffff',big?'big':'');
      if(f.tag&&TAG[f.tag])number(tgt,TAG[f.tag][0],TAG[f.tag][1],'tag',big?30:24);}
    else if(f.type==='block'){u.flash=.4;emit(mid,{n:8,colors:['#9ac8e8','#e8f4ff'],ring:.5,speed:.6,life:.4,size:.11});number(tgt,f.val?'-'+f.val:'blocked','#9ac8e8');}
    else if(f.type==='mark'){const C=TAGFX[f.val]||['#ffffff'];emit(mid,{n:20,colors:C,ring:.9,speed:1.6,up:.6,life:.6,size:.15});if(TAG[f.val])number(tgt,TAG[f.val][0],TAG[f.val][1],'tag');sfx(f.val);} // v0.20: a web rule wakes (sigil, forge, shadowstep)
    else if(f.type==='miss'){emit(mid,{n:8,colors:['#d8c8a0','#f4f0e0'],speed:1,life:.6,size:.16});number(tgt,'miss','#d8d0c0');}
    else if(f.type==='guard')emit(mid,{n:14,colors:['#9ac8e8','#e8f4ff','#5a96cc'],ring:.75,speed:.25,life:.55,size:.12});
    else if(f.type==='heal'){emit(mid,{n:9,colors:['#7ac25a','#c8f0a0'],speed:.4,up:1.4,life:.8,size:.12,spread:.8});number(tgt,'+'+f.val,'#8ad86a');}
    else if(f.type==='dust')emit(mid,{n:22,colors:['#d8c8a0','#f4f0e0','#c89a3a'],speed:1.3,life:.95,size:.2,grow:1.2,alpha:.8});
    else if(f.type==='thorns')emit(mid,{n:16,colors:['#4a8f32','#6ab044','#2f6a24'],speed:3.2,life:.4,size:.1,grav:-3});
    else if(f.type==='web')emit(mid,{n:18,colors:['#f0f0e8','#d8d8d0'],ring:.7,speed:.1,life:.9,size:.08});
    else if(f.type==='tide'){const from=oth.userData.base.clone();from.y+=oth.userData.size*.5;emit(from,{n:14,colors:['#5a96cc','#7fc8d8','#cfe4f0'],to:mid,life:.5,size:.13,spread:.7});}
    else if(f.type==='sleep'){emit(mid,{n:10,colors:['#dc84e6','#7a48b0','#f0c0ff'],speed:.3,up:.9,life:1.2,size:.16,spread:.8});number(tgt,'z z z','#dc84e6');}
    else if(f.type==='stir')emit(mid,{n:12,colors:['#ff8af0','#dc84e6'],ring:.9,speed:.2,up:.8,life:.7,size:.09});
    else if(f.type==='crack'){u.flash=.5;u.sq=.5;emit(mid,{n:14,colors:['#a8a49c','#d8d0c0','#6e6a64','#e8f4ff'],speed:2.6,up:.8,life:.55,size:.12,grav:-6});number(tgt,f.val?'crack! '+f.val+' left':'shell gone!','#cfe4f0','tag',44);}
    else if(f.type==='frenzy'){u.flash=1;u.sq=-.8;shake=Math.max(shake,.5);u.tell=1;emit(mid,{n:24,colors:['#e04a3a','#ff8a5a','#ffffff'],ring:.9,speed:1.8,life:.6,size:.13});number(tgt,'frenzy!','#ff6a4a','tag',30);}
    else if(f.type==='roar'){shake=.8;emit(mid,{n:30,colors:['#dc84e6','#ff8af0','#7a48b0','#ffffff'],ring:1.4,speed:1.5,life:1,size:.16});}
    else if(f.type==='bellup'){bell.visible=true;bellDrop=null;bell.userData.base.copy(u.base);bell.userData.base.y+=u.size+.5;}
    else if(f.type==='bell'){bell.visible=true;const from=u.base.clone();from.y+=5;bell.userData.base.copy(from);bellDrop={t:0,from,to:u.base.clone().setY(u.base.y+u.size*.6),mid};}
    else if(f.type==='burn'){u.flash=.6;emit(mid,{n:8,colors:['#f0d060','#d8782a','#e04a3a'],speed:.5,up:1.6,life:.6,size:.13,spread:.7});number(tgt,'-'+f.val,'#f0a050');}
    else if(f.type==='rally'){u.flash=1;u.sq=-1;shake=Math.max(shake,.45);emit(mid,{n:30,colors:['#ff6a3a','#ffb040','#fff0b0'],ring:1,speed:1.2,up:1.6,life:.9,size:.15});emit(mid,{n:12,colors:['#fff0b0','#ffffff'],speed:.3,up:2.4,life:1.1,size:.1,spread:.6});
      number(tgt,'Unbroken!','#ffb040','big',-6);setTimeout(()=>number(tgt,'+'+f.val,'#8ad86a','',22),260);u.rally=1;}
    else if(f.type==='stonehold'){const q=at(S.L,f.val[0],f.val[1]);q.y+=.15;emit(q,{n:28,colors:['#a89878','#7a6a52','#5a4a30'],ring:1.1,speed:2.4,up:1,life:.6,size:.14,grav:-6});emit(q,{n:14,colors:['#ffe8a0','#ffd060','#ffffff'],ring:.45,speed:0,life:.45,size:.12,to:q});shake=Math.max(shake,.7);number(hero,'the stone holds!','#ffe8a0','tag',44);sfx('stonehold');} // v0.31: the ground heaves round the stone and not through it
    else if(f.type==='rootdrag'){const a=at(S.L,f.val[0],f.val[1]),b=at(S.L,f.val[2],f.val[3]);a.y+=.1;b.y+=.1;emit(a,{n:18,colors:['#6a4a2a','#8a6a3a','#4a6a32'],to:b,life:.35,size:.12,spread:.3});emit(b,{n:16,colors:['#7a6a52','#a89878'],ring:.6,speed:1.4,up:.6,life:.5,size:.12,grav:-5});number(hero,'dragged off!','#e07a6a','tag',44);sfx('rootdrag');} // v0.31: his roots pull you off the stone
    else if(f.type==='shatter'){const q=at(S.L,f.val[0],f.val[1]);q.y+=1.1;emit(q,{n:40,colors:['#a8d0f0','#c8b8f0','#f0c8dc','#b8ecdc','#ffffff'],speed:3.2,up:1.6,life:.8,size:.11,grav:-7,spread:.5});emit(q,{n:14,colors:['#ffffff','#e8f4ff'],ring:.8,speed:1.8,life:.4,size:.16,grow:1.4,alpha:.8});shake=Math.max(shake,.45);const fl=$('flash');fl.style.background='#dfe8ff';fl.classList.remove('on');void fl.offsetWidth;fl.classList.add('on');number(hero,'the glass takes it!','#e0d0ff','tag',44);sfx('shatter');} // v0.33: a pane takes her throw-back and bursts
    else if(f.type==='woven'){const q=at(S.L,f.val[0],f.val[1]);q.y+=1.2;emit(q,{n:30,colors:['#fff0c0','#ffd860','#ffffff'],speed:1.6,up:1.6,life:.6,size:.12,spread:.4});emit(q,{n:18,colors:['#e8e4f0','#c8c0d8','#a8a0b8'],speed:.6,up:-1.2,life:1.2,size:.1,spread:.6});number(tgt,'the light burns it!','#ffe8a0','tag',44);sfx('woven');} // v0.30: her thread burns in the shaft; the well is spun shut
    else if(f.type==='echoed'){const q=at(S.L,f.val[0],f.val[1]);q.y+=.8;emit(q,{n:26,colors:['#a8a49c','#d8d0c0','#6e6a64','#e8d8ff'],speed:2.8,up:1,life:.7,size:.15,grav:-6});emit(q,{n:12,colors:['#e8d8ff','#ffffff'],ring:.7,speed:1.4,life:.5,size:.18,grow:1.4,alpha:.7});shake=Math.max(shake,.5);number(tgt,'the stone takes it!','#cfe4f0','tag',44);} // v0.25
    else if(f.type==='ropecut'){const q=at(S.L,f.val[0],f.val[1]);q.y+=2.3;u.sq=1.2;emit(q,{n:18,colors:['#b8a890','#8a7a68','#e07a6a'],speed:1.3,up:-.3,life:1,size:.08,grav:-5});emit(mid,{n:10,colors:['#e07a6a','#ffd0c0'],ring:.6,speed:1.4,life:.5,size:.12});shake=Math.max(shake,.3);number(tgt,'he cuts a rope!','#e07a6a','tag',40);sfx('ropecut');} // v0.34 (answer 79): Aldous hacks at a bell rope
    else if(f.type==='bellfall'){const q=at(S.L,f.val[0],f.val[1]),from=q.clone();from.y+=6;bell.visible=true;bell.userData.base.copy(from);bellDrop={t:0,from,to:q.clone().setY(q.y+.35),mid:q.clone().setY(q.y+.3)};sfx('bellfall');setTimeout(()=>{emit(q,{n:26,colors:['#8a7a68','#b8a890','#5a4a3a'],ring:1.4,speed:2.6,up:.5,life:.7,size:.16,grav:-5});},230);} // v0.34: its bell comes down
    else if(f.type==='ropebell'){const q=at(S.L,f.val[0],f.val[1]);q.y+=1.2;bell.visible=false;bellDrop=null;u.flash=1;u.sq=.9;shake=Math.max(shake,.7); // v0.28: the tower's bell answers his
      emit(q,{n:18,colors:['#c03a32','#f0e8d8','#3a5a9a','#b89a62'],speed:1.6,up:1.2,life:.8,size:.12,grav:-4});
      for(let k=0;k<3;k++)setTimeout(()=>emit(mid,{n:30,colors:['#f0d060','#fff6c0','#d8c8a0'],ring:.6+k*.5,speed:2.4+k,life:.55,size:.13}),k*140);
      sfx('bell');setTimeout(()=>sfx('bell'),220);number(tgt,'the bell answers!','#f0d060','tag',44);}
    else if(f.type==='hedgefire'){f.val.forEach(([c,r])=>{const q=at(S.L,c,r);q.y+=.5;emit(q,{n:34,colors:['#fff0a0','#ffb040','#ff7a2a','#e04a3a'],speed:1.2,up:2.4,life:1.1,size:.22,grow:1.1,spread:.8});emit(q,{n:12,colors:['#4a4038','#2a2420'],speed:.5,up:1.8,life:1.6,size:.3,grow:1.6,alpha:.6,spread:.7});});shake=Math.max(shake,.45);number(tgt,'hedge burns!','#ffb040','tag',44);} // v0.27
    else if(f.type==='hedgetear'){f.val.forEach(([c,r])=>{const q=at(S.L,c,r);q.y+=.6;emit(q,{n:30,colors:['#447a30','#2f5a22','#e8dcb8','#8a1e1e'],speed:3,up:1.2,life:.8,size:.15,grav:-6});});shake=Math.max(shake,.4);number(tgt,'hedge torn!','#8ad86a','tag',44);}
    else if(f.type==='hedgelash'){f.val.forEach(([c,r])=>{const q=at(S.L,c,r);q.y+=.6;emit(q,{n:16,colors:['#447a30','#2f5a22','#e8dcb8'],to:mid,life:.22,size:.16,spread:.4});});sfx('hedgetear');number(tgt,'lashed!','#e07a6a','tag',44);}
    else if(f.type==='douse'){const g=u.base.clone();g.y+=.1;emit(g,{n:22,colors:['#e8f4ff','#cfe4f0','#ffffff','#a8a49c'],speed:.6,up:2,life:1.1,size:.2,grow:1.8,alpha:.7,spread:.7});number(tgt,'coal out!','#9ad8ff','tag',44);} // v0.24: water on Cinder's coal
    else if(f.type==='kindle')emit(mid,{n:16,colors:['#f0d060','#d8782a','#e04a3a'],speed:.8,up:1.8,life:.8,size:.15,spread:.8});
    else if(f.type==='boom'){u.flash=1;shake=.7;emit(mid,{n:28,colors:['#fff6c0','#f0d060','#d8782a','#e04a3a'],speed:3.4,life:.7,size:.2,grow:1});if(f.val)number(tgt,'-'+f.val,'#ffd060');}
    else if(f.type==='storm'){u.flash=1;shake=.5;$('flash').style.background='#fff';const top=mid.clone();for(let i=0;i<7;i++){top.y=mid.y+i*.55;top.x=mid.x+(i%2?.18:-.18);emit(top,{n:2,colors:['#fff6c0','#f0d060','#ffffff'],speed:.3,life:.28,size:.2,spread:.1});}
      const fl=$('flash');fl.classList.remove('on');void fl.offsetWidth;fl.classList.add('on');if(f.val)number(tgt,'-'+f.val,'#fff6a0');}
    else if(f.type==='stagger'){u.sq=.7;{const d=u.base.clone().sub(oth.userData.base);d.y=0;if(d.lengthSq()<.001)d.set(face,0,0);u.kb.copy(d.normalize().multiplyScalar(.35));}sfx('stagger');emit(mid.clone().setY(mid.y+u.size*.45),{n:10,colors:['#c8c4bc','#ffffff','#8a8680'],ring:.5,speed:.4,life:.8,size:.09});number(tgt,'staggered','#c8c4bc','tag',44);}
    else if(f.type==='guardbreak'){u.flash=.6;emit(mid,{n:16,colors:['#9ac8e8','#e8f4ff','#a8a49c','#ffffff'],speed:2.8,up:.6,life:.5,size:.12,grav:-6});number(tgt,'guard broken!','#9ac8e8','tag',44);sfx('crack');}
    else if(f.type==='stun'){emit(mid.clone().setY(mid.y+u.size*.5),{n:8,colors:['#f0d060','#ffffff'],ring:.45,speed:.2,life:.9,size:.1});number(tgt,'stunned','#f0d060');}
    else if(f.type==='echo')emit(mid,{n:14,colors:['#7fc8d8','#e8f4ff'],ring:.9,speed:.9,life:.5,size:.09});
    else if(f.type==='die'){u.die=.01;u.white=1;stopT=.18;kick=1.2;shake=Math.max(shake,.7);
      if(tgt===hero){u.fface=-(Math.sign(oth.userData.base.x-u.base.x)||face);u.landed=0;u.white=.4;stopT=.2;hero.material.transparent=true;hero.material.alphaTest=.02;hero.material.needsUpdate=true;sfx('fall');
        const fl=$('flash');fl.classList.remove('on','fall');void fl.offsetWidth;fl.classList.add('fall');setTimeout(()=>fl.classList.remove('fall'),2400);}
      if(tgt!==hero){const P=sprPal(u.spr);emit(mid,{n:34,colors:P,speed:3.4,up:1.2,life:.9,size:.16,grav:-5,spread:.5});emit(mid,{n:14,colors:['#ffffff','#e8dfc8'],ring:.45,speed:1.6,life:.6,size:.2,grow:1.4,alpha:.7});}}
    else if(f.type==='coins'){const hm=hero.userData.base.clone();hm.y+=hero.userData.size*.6;emit(mid,{n:Math.min(14,4+Math.round(f.val/2)),colors:['#f0d060','#e8c25a','#fff6c0','#c89a3a'],to:hm,life:.55,size:.12,spread:.6});
      setTimeout(()=>number(hero,'+'+f.val+' gold','#f0d060','tag',-10),420);}
    else if(f.type==='lvlup'){emit(mid,{n:26,colors:['#f0d060','#fff6c0','#e8c25a','#ffffff'],ring:.6,speed:.3,up:2.2,life:1.2,size:.13,spread:.9});number(hero,'LEVEL '+f.val+'!','#f0d060','big',-20);kick=1;}
  }
  function upd(m,oth,ms,dt){
    const u=m.userData;
    m.position.copy(u.base);m.scale.set(1,1,1);
    m.position.add(u.kb);u.kb.multiplyScalar(.8);
    if(m.material.userData.uf)m.material.userData.uf.value=u.white>0?1:0;u.white=Math.max(0,u.white-dt*11);
    if(oth&&u.lunge>.01){const d=oth.userData.base.clone().sub(u.base);d.y=0;d.normalize();m.position.addScaledVector(d,u.lunge*.6);}
    if(u.wind>0){u.wind=Math.max(0,u.wind-dt*u.windR);if(oth&&u.wind>0){const d=oth.userData.base.clone().sub(u.base);d.y=0;d.normalize();m.position.addScaledVector(d,-Math.sin((1-u.wind)*Math.PI/2)*.38);m.position.y+=Math.sin((1-u.wind)*Math.PI/2)*.16;}}
    if(u.tell>0)u.tell=Math.max(0,u.tell-dt*1.6);
    const tr=u.tell>0?u.tell*(.6+.4*Math.sin(ms/40)):0;
    if(oth&&!still){const dx=Math.sign(oth.userData.base.x-u.base.x)||face,wk=u.wind>0?Math.sin((1-u.wind)*Math.PI/2):0;m.rotation.z=-dx*(Math.min(1,u.lunge)*.5-wk*.4);}else m.rotation.z=0; // lean back into the wind-up, forward into the blow
    u.lunge*=.78;u.flash*=.86;m.material.color.setRGB(1,Math.max(0,1-.7*u.flash-.55*tr),Math.max(0,1-.7*u.flash-.65*tr));
    if(u.flash>.3)m.position.x+=Math.sin(ms/18)*.07;
    if(u.die>0&&m===hero){u.die=Math.min(1,u.die+dt*1.1);const t=u.die,k=Math.min(1,t/.42),fallA=k*k*(Math.PI/2)*(1-.12*Math.sin(Math.min(1,Math.max(0,(t-.42)/.2))*Math.PI));
      m.scale.set(u.fface,1,1);m.rotation.z=u.fface*fallA;m.position.y-=.05*k;
      if(t>.42&&!u.landed){u.landed=1;shake=Math.max(shake,.45);const f=u.base.clone();f.y+=.1;emit(f,{n:12,colors:['#b09570','#c8b088','#8a6a42'],speed:.9,up:.4,life:.6,size:.13,grow:1.2,alpha:.8,spread:.6});}
      if(t>.5){const a=Math.max(0,1-(t-.5)/.45);m.material.opacity=a;m.material.color.setRGB(.55+.45*a,.5+.5*a,.7+.3*a);
        if(!still&&Math.random()<.5){const f=u.base.clone();f.x+=(Math.random()-.5)*.8;f.y+=.15;emit(f,{n:1,colors:['#dc84e6','#ff8af0','#7a48b0'],speed:.05,up:.9,life:1,size:.08,spread:.1});}}}
    else if(u.die>0){u.die=Math.min(1,u.die+dt*1.7);m.scale.y=1-u.die*.96;}
    else if(!still&&m!==hero&&m!==bell){
      const k=u.kind,ph=u.base.x*1.3;
      if(k==='wisp'){m.position.y+=.25+Math.sin(ms/350+ph)*.12;const s=1+Math.sin(ms/220+ph)*.08;m.scale.set(s,s,1);}
      else if(k==='vessa'||k==='mothling'||k==='skarn'){m.position.y+=.2+Math.sin(ms/260+ph)*.1;m.scale.set(1-.22*Math.abs(Math.sin(ms/130+ph)),1,1);}
      else if(k==='oruun')m.scale.set(1,1+Math.sin(ms/900)*.04,1);
      else if(k!=='house')m.scale.set(1,1+Math.sin(ms/480+ph)*.035,1);
    }else if(m!==hero)m.scale.y=1;
    if(m!==hero)squash(m);
    if(m===hero&&!still&&S.c&&S.c.rally&&!u.die&&Math.random()<.35){const f=u.base.clone();f.x+=(Math.random()-.5)*.6;f.y+=.1;emit(f,{n:1,colors:['#ff6a3a','#ffb040','#fff0b0'],speed:.05,up:1.3,life:.7,size:.09,spread:.1});} // v0.17: Unbroken burns round you until you strike
    u.sh.visible=m.visible&&m!==bell;u.sh.position.set(u.base.x+.1,u.base.y+.03,u.base.z+.05);
  }
  function squash(m){const u=m.userData;if(Math.abs(u.sq)>.01){m.scale.x*=1+.28*u.sq;m.scale.y*=1-.24*u.sq;}u.sq*=.8;
    if(u.wind>0){const k=Math.sin((1-u.wind)*Math.PI/2);m.scale.x*=1+.14*k;m.scale.y*=1-.12*k;} // crouch into the blow
    if(u.tell>0){const k=1+.14*u.tell;m.scale.x*=k;m.scale.y*=k;}}
  /* ---------- visuals live (21 Dec): the 2D view. A fight in Oruun's Bed is drawn as flat pixel art, the way the trailer looks:
     the god rising out of his lake behind the arena, star-glass under your feet, real pools of light, big sprites and hand-made effects.
     It reads the same fight as the 3D view (arena positions, the fx events in run(), the meshes' wind/lunge/white/tell) and sends taps
     as act('cmove'). The 3D view keeps running underneath for its timers; only its picture is skipped. ---------- */
  const V2=(()=>{
    const cv=document.createElement('canvas');cv.id='v2';cv.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated;display:none;touch-action:none';
    $('gl').insertAdjacentElement('afterend',cv);const X=cv.getContext('2d');
    const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingEnabled=false;return [c,x];};
    const hsh=(x,y,s)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1442695041);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
    const vn=(x,y,s)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),a=hsh(xi,yi,s),b=hsh(xi+1,yi,s),c=hsh(xi,yi+1,s),d=hsh(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;};
    const R=(x,c,i,j,w=1,h=1)=>{x.fillStyle=c;x.fillRect(Math.round(i),Math.round(j),w,h);};
    const glow=(x,cx,cy,r,col,a)=>{if(a<=0||r<=0)return;const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2);};
    const disc=(x,cx,cy,r,c)=>{x.fillStyle=c;for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(r*r-j*j));x.fillRect(Math.round(cx-w),Math.round(cy+j),w*2+1,1);}};
    const BW=240,TS=16,TY=11,COLS=15,ROWS=8;let BH=280,FT=110,on=false,key='',floor=null,c0=0,r0=0,ax=16,az=16;
    const [bc,bx]=mk(BW,400),[lc,lx]=mk(BW,400),[hc,hx]=mk(150,170);
    let ps=[],nums=[],projs=[],arcs=[],shake=0,punch=0,edge=0,flashW=0,headHurt=0,lastPh=1,ring=0,banner=null,dieT=0,sleepT=0,godTell=0;
    const pos={h:[0,0],f:[0,0]};
    // the god's head, night sky with stars moving in it
    function head(t,open,crack,hurt){const x=hx;x.clearRect(0,0,150,170);const cx=75;
      for(let y=6;y<170;y++){const hd=y<118?Math.sqrt(Math.max(0,1-((y-62)/56)**2))*48:0,sh=y>118?Math.sqrt(Math.max(0,1-((y-186)/68)**2))*80:0,nk=y>96?32+(y-96)*.9:0,w=Math.round(Math.max(hd,sh,Math.min(nk,80)));if(w<=0)continue;
        for(let i=-w;i<=w;i++){const n=vn((cx+i)*.12,y*.12+t*.3,41);let c=n<.35?'#1c1438':n<.7?'#261a50':'#33246a';if(i<-w+3||(y<18&&i<0))c='#4a3890';if(i>w-2)c='#0c0820';if(i===-w||i===w||y<9)c='#c070ff';
          if(hsh(cx+i,y,Math.floor(t*4+i))>.985)c=hsh(cx+i,y,9)>.5?'#ffb8ff':'#ffffff';x.fillStyle=c;x.fillRect(cx+i,y,1,1);}}
      for(let k=0;k<8;k++){const sx=cx+(k<4?-46+k*4:34+(k-4)*4),len=30+Math.round(hsh(k,5,1)*30);for(let j=0;j<len;j++){x.fillStyle=j%5?'#2e2262':'#5a48a8';x.fillRect(sx+Math.round(Math.sin(j*.2+t*2+k)*1.5),26+j+(k%2)*4,1,1);}}
      const ey=60;for(const s2 of[-1,1]){const ex=cx+s2*20,hg=open>.05?Math.round(1+open*6):0;
        if(hg){for(let i=-9;i<=9;i++){const hh=Math.round(hg*Math.cos(i/9*1.5708));x.fillStyle='#08040f';x.fillRect(ex+i,ey-hh,1,hh*2+1);}x.fillStyle=hurt>.3?'#ffffff':godTell>0?'#ff3030':'#ff5ad0';x.fillRect(ex-3,ey-Math.min(3,hg),7,Math.min(7,hg*2+1));x.fillStyle='#ffe8ff';x.fillRect(ex-1,ey-1,2,2);}
        for(let i=-10;i<=10;i++){x.fillStyle='#f0b0ff';x.fillRect(ex+i,ey-Math.round(hg*Math.cos(i/10*1.5708))-Math.round(i*i/40)+(hg?0:2),1,1);}}
      for(let i=-8;i<=8;i++){x.fillStyle='#c890f0';x.fillRect(cx+i,92+Math.round(Math.abs(i)/4)*(open>.5?-1:1),1,1);}
      if(crack>0){x.fillStyle='#fff0c0';let px=cx-30,py=30;for(let j=0;j<40*crack;j++){px+=hsh(j,7,2)>.5?1:0;py+=1;x.fillRect(px+Math.round(Math.sin(j*.7)*3),py,2,1);}px=cx+26;py=24;for(let j=0;j<46*crack;j++){py+=1;x.fillRect(px+Math.round(Math.sin(j*.5)*4)-(j>>3),py,2,1);}}
      if(hurt>0){x.globalCompositeOperation='source-atop';x.fillStyle=`rgba(255,255,255,${Math.min(1,hurt).toFixed(2)})`;x.fillRect(0,0,150,170);x.globalCompositeOperation='source-over';}}
    // the arena floor, painted once per fight: black glass with stars, pink seams, raised ledges
    function paint(){const L=S.L,[fc,fx]=mk(BW,ROWS*TY+8);
      for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){const c=c0+i,r=r0+j,t=MAPS[L][r][c],x0=i*TS,y0=j*TY;if(t===' '||t==='~')continue;
        for(let y=0;y<TY;y++)for(let x=0;x<TS;x++){const n=vn((x0+x)*.18,(y0+y)*.18,51)*.6+hsh(x0+x,y0+y,52)*.4;R(fx,n<.33?'#151024':n<.66?'#1b1530':'#221a3c',x0+x,y0+y);}
        if(hsh(c,r,59)>.5)R(fx,'#262044',x0,y0,TS,1);R(fx,'#0d0a18',x0,y0+TY-1,TS,1);
        for(let n=0;n<3;n++)R(fx,hsh(c,r*7+n,53)>.4?'#8a78c8':'#ffffff',x0+1+Math.floor(hsh(c,r,54+n)*14),y0+1+Math.floor(hsh(c,r,57+n)*(TY-2)));
        if(t===','||hsh(c,r,60)>.72){let x=x0+2+Math.floor(hsh(c,r,61)*12),y=y0;for(let n=0;n<TY;n++){R(fx,t===','?'#ff8af0':'#7a3a9a',x,y);if(t===','&&n%4===0)R(fx,'#ffd8ff',x,y);y++;x+=Math.floor(hsh(c,r*31+n,62)*3)-1;x=Math.max(x0,Math.min(x0+TS-1,x));}}
        if(t==='='){R(fx,'#3a3060',x0,y0,TS,2);R(fx,'#0e0a1c',x0,y0+TY-3,TS,3);R(fx,'#2a2248',x0,y0+TY-4,TS,1);}}
      floor=fc;}
    function sprite(name,scale){const s=spr(name);return [s,32*scale];}
    function toB(c,r){return [(c-c0)*TS+TS/2,FT+(r-r0)*TY+TY-2];}
    function part(o){ps.push(Object.assign({vx:0,vy:0,g:0,dr:1,life:.5,age:0,s:1,c:'#fff',add:false},o));}
    function burst(x,y,n,cols,sp,o){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=sp*(.4+Math.random()*.8);part(Object.assign({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-sp*.3,c:cols[i%cols.length],life:.35+Math.random()*.4,s:Math.random()<.3?2:1,add:true,dr:.92},o||{}));}}
    const COLS_={arrow:['#e8e0d0','#8a5a2a'],stone:['#8a8680','#c8c4bc'],fire:['#fff0a0','#ffb040','#ff6a20','#c02a10'],water:['#7fc8d8','#cfe4f0','#5a96cc'],air:['#ffffff','#c8e8ff','#fff6c0'],earth:['#a89878','#7a6a52'],silk:['#f0f0e8','#d8d8d0'],dream:['#dc84e6','#ff8af0','#ffffff'],prism:['#8ad0f0','#dc84e6','#ffffff']};
    function ev(f){if(!on)return;const who=f.who==='hero'?'h':'f',oth=who==='h'?'f':'h';const [ax0,ay0]=pos[who],[bx0,by0]=pos[oth];
      if(f.type==='windup'&&f.who!=='hero'){godTell=.8;}
      if(f.type==='shoot'){const fx2=who==='f'?BW/2+(Math.random()<.5?-20:20):ax0,fy2=who==='f'?FT-44:ay0-16;projs.push({k:f.val,x0:fx2,y0:fy2,x1:bx0,y1:by0-(oth==='f'?20:14),t:0,d:f.val==='arrow'||f.val==='stone'?.16:who==='f'?.4:.26});}
      if(f.type==='slash'&&f.val!=='crush'){const [x,y]=pos.f;arcs.push({x,y:y-24,t:0,dir:pos.h[0]<x?1:-1});}
      if(f.type==='hit'){const [x,y]=pos[who],big=f.val/Math.max(1,f.who==='hero'?S.maxHp:f.fmax)>=.18||!!f.tag;
        nums.push({x:who==='f'?BW/2+(Math.random()-.5)*30:x,y:who==='f'?FT-24:y-36,v:f.val,tag:f.tag,age:0,big,red:who==='h'});
        if(who==='f'){headHurt=1;shake=Math.max(shake,big?5:3);if(big)punch=1;burst(BW/2,FT-50,30,['#ffffff','#ffb8ff','#c070ff'],90);burst(x,y-20,big?40:22,COLS_[S.style==='magic'?'fire':S.style==='ranged'?'arrow':'air']||['#fff'],big?110:80);}
        else{edge=1;shake=Math.max(shake,4);burst(x,y-14,18,['#ff9ae8','#ffffff','#c070ff'],70);}}
      if(f.type==='die'){if(who==='f'){dieT=.001;flashW=1;burst(pos.f[0],pos.f[1]-30,120,['#ffb8ff','#ffffff','#c8a8ff','#7a5ad0'],170,{life:1.2,g:40});}}}
    function num(){}
    function tap(e){if(!on||busy||S.screen!=='combat')return;const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*BW,y=(e.clientY-b.top)/b.height*BH;
      const c=c0+Math.floor(x/TS),r=r0+Math.floor((y-FT)/TY);if(y<FT)return;act('cmove',c+','+r);}
    cv.addEventListener('pointerdown',tap);
    function draw(ms,dt,hero,F){
      const t=ms/1000,vw=$('view').clientWidth,vh=$('view').clientHeight;if(!vw||!vh)return;godTell=Math.max(godTell,F&&F.userData.tell>0?.3:0);
      BH=Math.round(BW*vh/vw);if(cv.width!==BW||cv.height!==BH){cv.width=BW;cv.height=BH;X.imageSmoothingEnabled=false;}
      FT=BH-ROWS*TY-Math.round(BH*.12);
      const C=S.c||{},k2=S.L+(C.ax|0)+(C.az|0);if(k2!==key){key=k2;ax=C.ax||16;az=C.az||16;c0=ax-7;r0=az-3;paint();ps=[];nums=[];projs=[];arcs=[];dieT=0;lastPh=C.phase||1;}
      // smooth positions
      const th=toB(arena?arena.hx:C.hx,arena?arena.hz:C.hz),tf=toB(arena?arena.fx:C.fx,arena?arena.fz:C.fz);
      for(const[k,tg]of[['h',th],['f',tf]]){pos[k][0]+=(tg[0]-pos[k][0])*Math.min(1,dt*10);pos[k][1]+=(tg[1]-pos[k][1])*Math.min(1,dt*10);if(Math.abs(pos[k][0]-tg[0])>60){pos[k][0]=tg[0];pos[k][1]=tg[1];}}
      const ph=C.phase||1;if(ph!==lastPh){lastPh=ph;ring=1;flashW=.7;banner={t,txt:['','','He wakes into his children of the blade','...of the bow and the spit','...of the spell'][ph]||''};shake=8;}
      shake=Math.max(0,shake-dt*20);punch=Math.max(0,punch-dt*3);edge=Math.max(0,edge-dt*1.6);flashW=Math.max(0,flashW-dt*1.6);headHurt=Math.max(0,headHurt-dt*4);godTell=Math.max(0,godTell-dt);ring=Math.max(0,ring-dt*1.2);if(dieT>0)dieT+=dt;
      const x=bx;x.setTransform(1,0,0,1,0,0);
      // sky and stars
      const g=x.createLinearGradient(0,0,0,FT+20);g.addColorStop(0,'#05040c');g.addColorStop(.6,'#140c28');g.addColorStop(1,'#2a1444');x.fillStyle=g;x.fillRect(0,0,BW,BH);
      for(let n=0;n<70;n++){const sx=hsh(n,1,3)*BW,sy=hsh(n,2,3)*FT,v=.4+.6*Math.sin(t*1.7+n);R(x,`rgba(230,225,255,${v.toFixed(2)})`,sx,sy);}
      for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){if(i*i+j*j<=36&&(i-3)*(i-3)+(j+2)*(j+2)>30)R(x,'#ece6cc',30+i,24+j);}
      // the god rises behind the arena
      const open=dieT>0?Math.max(0,1-dieT*1.5):[0,0,.45,.8,1][ph]*(.8+.2*Math.sin(t*1.3)),sink=dieT>0?Math.min(1,dieT*.6)*120:0;
      head(t,open,ph>=3?Math.min(1,(ph-2)*.6):0,headHurt);
      x.globalCompositeOperation='lighter';glow(x,BW/2,FT-40+sink*.5,120,'170,80,230',.42+.1*Math.sin(t*1.6)+(ph-1)*.05);x.globalCompositeOperation='source-over';
      x.save();x.beginPath();x.rect(0,0,BW,FT+6);x.clip();x.drawImage(hc,BW/2-75,FT-104+Math.sin(t*.6)*2+sink);x.restore();
      // the lake: the arena's first rows and the strip behind it
      const ly0=FT-8;const lg=x.createLinearGradient(0,ly0,0,ly0+30);lg.addColorStop(0,'#2a1650');lg.addColorStop(1,'#140c28');x.fillStyle=lg;x.fillRect(0,ly0,BW,30);
      for(let n=0;n<22;n++){const yy=ly0+2+n*1.3,o=(t*(8+n)+n*37)%(BW+30)-15;R(x,'rgba(200,150,255,.3)',o,yy,5+n%4*3,1);}
      x.save();x.globalAlpha=.22;x.translate(0,2*(ly0)+4);x.scale(1,-1);x.beginPath();x.rect(0,ly0-30,BW,30);x.clip();x.drawImage(hc,BW/2-75,FT-104+sink);x.restore();
      // floor, water tiles inside the arena animate
      x.drawImage(floor,0,FT);
      for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){const c=c0+i,r=r0+j,tt=MAPS[S.L][r]&&MAPS[S.L][r][c];if(tt!=='~')continue;const x0=i*TS,y0=FT+j*TY;
        x.fillStyle='#24124a';x.fillRect(x0,y0,TS,TY);for(let n=0;n<4;n++){const o=((t*6+n*5+c*3)%TS);R(x,'rgba(200,140,255,.35)',x0+o,y0+1+n*3,4,1);}if(hsh(c,r,Math.floor(t*3))>.7)R(x,'#ffffff',x0+Math.floor(hsh(c,r,70)*15),y0+Math.floor(hsh(c,r,71)*10));}
      // move tiles: where you can step, where it can reach
      if(S.screen==='combat'&&!busy&&!dieT){const Rr=cReach();for(const kk in Rr.d){const k=+kk,c=k%W,r=(k/W)|0;if(c===(arena?arena.hx:C.hx)&&r===(arena?arena.hz:C.hz))continue;const x0=(c-c0)*TS,y0=FT+(r-r0)*TY;if(r<r0||r>=r0+ROWS)continue;x.strokeStyle='rgba(150,220,255,.55)';x.lineWidth=1;x.strokeRect(x0+1.5,y0+1.5,TS-3,TY-3);}}
      // things on the floor, back to front: columns, idols, the god's avatar, the hero
      const ents=[];
      for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){const c=c0+i,r=r0+j,tt=MAPS[S.L][r]&&MAPS[S.L][r][c];if(tt==='c'||tt==='i'){const [px,py]=toB(c,r);ents.push([py,tt==='c'?'column':'idol',px,py]);}}
      ents.push([pos.f[1],'F'],[pos.h[1],'H']);ents.sort((a,b)=>a[0]-b[0]);
      const hu=hero.userData,fu=F?F.userData:{};
      const lungeOff=(u,from,to)=>{const l=u.lunge>0?Math.sin(Math.min(1,u.lunge)*Math.PI)*.5:0,w=u.wind>0?-u.wind*.25:0,dx=to[0]-from[0],dy=to[1]-from[1],d=Math.hypot(dx,dy)||1;return [dx/d*(l+w)*14,dy/d*(l+w)*14];};
      for(const e of ents){
        if(e[1]==='H'){const [s]=sprite(heroName(S.style,S.cls,S.look)),[ox,oy]=lungeOff(hu,pos.h,pos.f),flip=pos.f[0]<pos.h[0]-2;
          x.fillStyle='rgba(0,0,0,.45)';x.beginPath();x.ellipse(pos.h[0],pos.h[1],9,2.5,0,0,7);x.fill();
          x.save();x.translate(Math.round(pos.h[0]+ox),Math.round(pos.h[1]-31+oy));if(flip){x.scale(-1,1);}x.drawImage(s,-16,0);x.restore();
          if(hu.white>0){x.save();x.globalCompositeOperation='lighter';x.globalAlpha=.8;x.translate(Math.round(pos.h[0]+ox),Math.round(pos.h[1]-31+oy));if(flip)x.scale(-1,1);x.drawImage(s,-16,0);x.drawImage(s,-16,0);x.restore();}}
        else if(e[1]==='F'){if(!F||dieT>1.2)continue;const [ox,oy]=lungeOff(fu,pos.f,pos.h),px=pos.f[0]+ox,py=pos.f[1]+oy,al=dieT>0?Math.max(0,1-dieT):1,red=godTell>0||fu.tell>0;
          x.globalAlpha=al;x.fillStyle=red?'#3a0818':'#12082a';x.beginPath();x.ellipse(px,py-2,14,4.5,0,0,7);x.fill();
          x.strokeStyle=red?'#ff4060':'#c070ff';x.lineWidth=1;x.beginPath();x.ellipse(px,py-2,14,4.5,0,0,7);x.stroke();
          for(let n=0;n<14;n++){const a=t*1.6+n*.45,rr=4+(n%5)*2;R(x,n%3?'#ffb8ff':'#ffffff',px+Math.cos(a)*rr*1.4,py-2+Math.sin(a)*rr*.35);}
          x.globalCompositeOperation='lighter';const gg=x.createLinearGradient(0,py-44,0,py);gg.addColorStop(0,'rgba(200,100,255,0)');gg.addColorStop(1,red?'rgba(255,60,90,.55)':'rgba(200,100,255,.5)');x.fillStyle=gg;x.fillRect(px-7,py-44,14,42);
          if(fu.white>0||headHurt>.6){x.fillStyle='rgba(255,255,255,.6)';x.fillRect(px-7,py-44,14,42);}x.globalCompositeOperation='source-over';x.globalAlpha=1;}
        else{const [s]=sprite(e[1]);x.drawImage(s,Math.round(e[2]-16),Math.round(e[3]-30));}}
      // light: dark violet night, warm lantern on the hero, pink on the god and the idols
      lx.globalCompositeOperation='source-over';lx.fillStyle='rgb(128,108,186)';lx.fillRect(0,0,BW,BH);lx.globalCompositeOperation='lighter';
      glow(lx,pos.h[0],pos.h[1]-12,62,'255,190,120',.85);glow(lx,pos.f[0],pos.f[1]-10,50,'220,120,255',.55);
      for(const e of ents)if(e[1]==='idol')glow(lx,e[2],e[3]-16,30,'255,120,240',.55);
      glow(lx,BW/2,FT-10,120,'120,80,200',.35);
      x.globalCompositeOperation='multiply';x.drawImage(lc,0,0);x.globalCompositeOperation='source-over';
      // glowing things
      x.globalCompositeOperation='lighter';for(const e of ents)if(e[1]==='idol'){R(x,'#ff8af0',e[2]-2,e[3]-24,4,2);glow(x,e[2],e[3]-23,8,'255,140,240',.6);}
      R(x,'#ffcc66',pos.h[0]+6,pos.h[1]-14,2,2);glow(x,pos.h[0]+7,pos.h[1]-13,7,'255,200,110',.5);
      for(let n=0;n<40;n++){const u=((t*.12+hsh(n,80,1))%1),mx=hsh(n,81,1)*BW+Math.sin(t+n)*4,my=FT+ROWS*TS-u*(ROWS*TS+40);R(x,`rgba(255,160,240,${(Math.sin(u*Math.PI)*.8).toFixed(2)})`,mx,my);}
      x.globalCompositeOperation='source-over';
      // projectiles, slash arcs, particles
      for(const p of projs){p.t+=dt/p.d;const u=Math.min(1,p.t),px=p.x0+(p.x1-p.x0)*u,py=p.y0+(p.y1-p.y0)*u-Math.sin(u*Math.PI)*10,cs=COLS_[p.k]||['#fff'];
        if(p.k==='arrow'||p.k==='stone'){const a=Math.atan2(p.y1-p.y0,p.x1-p.x0);x.strokeStyle=cs[0];x.lineWidth=1;x.beginPath();x.moveTo(px,py);x.lineTo(px-Math.cos(a)*9,py-Math.sin(a)*9);x.stroke();x.strokeStyle='rgba(255,255,255,.4)';x.beginPath();x.moveTo(px-Math.cos(a)*9,py-Math.sin(a)*9);x.lineTo(px-Math.cos(a)*24,py-Math.sin(a)*24);x.stroke();}
        else{x.globalCompositeOperation='lighter';glow(x,px,py,12,p.k==='dream'?'255,90,210':p.k==='water'?'120,190,255':p.k==='air'?'200,230,255':'255,140,40',.9);x.globalCompositeOperation='source-over';disc(x,px,py,2,cs[0]);part({x:px,y:py,vx:(Math.random()-.5)*20,vy:-10,life:.3,c:cs[1]||cs[0],add:true});}}
      projs=projs.filter(p=>p.t<1);
      for(const a of arcs){a.t+=dt/.22;x.strokeStyle=`rgba(255,255,255,${(1-a.t).toFixed(2)})`;x.lineWidth=3;x.beginPath();x.arc(a.x-a.dir*4,a.y,20,-1.4+a.t*.6,.6+a.t*.6);x.stroke();x.strokeStyle=`rgba(255,240,180,${(1-a.t)*.6})`;x.lineWidth=1;x.beginPath();x.arc(a.x-a.dir*4,a.y,24,-1.2+a.t*.6,.4+a.t*.6);x.stroke();}
      arcs=arcs.filter(a=>a.t<1);
      for(const p of ps){p.age+=dt;p.vy+=p.g*dt;p.vx*=Math.pow(p.dr,dt*60);p.vy*=Math.pow(p.dr,dt*60);p.x+=p.vx*dt;p.y+=p.vy*dt;}ps=ps.filter(p=>p.age<p.life);
      for(const p of ps){if(p.add)x.globalCompositeOperation='lighter';x.globalAlpha=Math.max(0,1-p.age/p.life*.8);R(x,p.c,p.x,p.y,p.s,p.s);x.globalAlpha=1;x.globalCompositeOperation='source-over';}
      if(ring>0){const u=1-ring;x.strokeStyle=`rgba(255,150,240,${ring.toFixed(2)})`;x.lineWidth=2;x.beginPath();x.ellipse(pos.f[0],pos.f[1]-20,20+u*160,8+u*60,0,0,7);x.stroke();}
      // to the screen: the low-res picture scaled up crisp, with shake and the camera punch on big hits
      X.setTransform(1,0,0,1,0,0);X.fillStyle='#000';X.fillRect(0,0,BW,BH);X.save();
      const z=1+.05*punch*punch,sx=shake?(Math.random()-.5)*shake:0,sy=shake?(Math.random()-.5)*shake:0;X.translate(BW/2+sx,BH*.55+sy);X.scale(z,z);X.translate(-BW/2,-BH*.55);X.drawImage(bc,0,0,BW,BH,0,0,BW,BH);X.restore();
      // numbers and words, crisp
      X.textAlign='center';
      for(const n of nums){n.age+=dt;const y=n.y-Math.min(n.age,.3)*40,sc=n.big?(n.age<.08?1.5:1.15):1;X.globalAlpha=Math.max(0,Math.min(1,1.5-n.age));X.font=`bold ${Math.round(13*sc)}px system-ui,sans-serif`;X.lineWidth=3;X.strokeStyle='#000';X.strokeText(n.v,n.x,y);X.fillStyle=n.red?'#ff6a50':n.big?'#ffd040':'#fff';X.fillText(n.v,n.x,y);
        if(n.tag){X.font='bold 8px system-ui,sans-serif';const tg=(TAG[n.tag]||[n.tag+'!','#ffd070']);X.strokeText(tg[0],n.x,y+10);X.fillStyle=tg[1];X.fillText(tg[0],n.x,y+10);}X.globalAlpha=1;}
      nums=nums.filter(n=>n.age<1.5);
      if(banner&&t-banner.t<2.2){const a=Math.min(1,(t-banner.t)/.3,(2.2-(t-banner.t))/.4);X.globalAlpha=a;X.font='italic bold 11px Georgia,serif';X.lineWidth=3;X.strokeStyle='#000';X.strokeText(banner.txt,BW/2,FT-6);X.fillStyle='#ffb8ff';X.fillText(banner.txt,BW/2,FT-6);X.globalAlpha=1;}
      if(godTell>0){X.font='bold 22px system-ui,sans-serif';X.lineWidth=4;X.strokeStyle='#000';X.strokeText('!',BW/2,FT-74);X.fillStyle='#ff4060';X.fillText('!',BW/2,FT-74);}
      X.textAlign='left';
      if(edge>0){const v=X.createRadialGradient(BW/2,BH/2,BW*.35,BW/2,BH/2,BH*.7);v.addColorStop(0,'rgba(200,0,0,0)');v.addColorStop(1,`rgba(200,0,0,${(edge*.5).toFixed(2)})`);X.fillStyle=v;X.fillRect(0,0,BW,BH);}
      if(flashW>0){X.fillStyle=`rgba(255,240,255,${(flashW*.7).toFixed(2)})`;X.fillRect(0,0,BW,BH);}
      const vg=X.createRadialGradient(BW/2,BH*.5,BW*.3,BW/2,BH*.5,BH*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.5)');X.fillStyle=vg;X.fillRect(0,0,BW,BH);
    }
    return {ev,draw,num,set(v){if(v===on)return;on=v;cv.style.display=v?'block':'none';$('fxl').style.visibility=v?'hidden':'visible';if(v)key='';},get on(){return on;}};
  })();
  /* ---------- visuals live (22 Dec): the pixel-art view of the surface. Linas picked the "new look" prototype: real hand-drawn pixel art
     (LPC Revised by Eliza Wyatt and the LPC character generator, credits in px/CREDITS.txt) drawn flat, top-down, 32 px a tile.
     It covers the surface map and fights on the surface; the deep and the boss arenas keep the 3D view for now. It draws the same
     game: tiles from MAPS.s, every card the 3D view keeps (monsters, people, chests, buildings) at its place, the 3D particles, the
     move and danger tiles (read from the overlay mesh), fog of war, time of day. The 3D camera is set so that its projection lands on
     this picture, so numbers, barks and bubbles in #fxl stay in place. Taps go to tapTile() and act('cmove') as before. ---------- */
  const PX=(()=>{
    const TS=32,IMG={},NAMES=['terrain','trees','plants','rocks','mush','props','houses','hero_ranged_walk','hero_ranged_act','hero_ranged_hurt','hero_melee_walk','hero_melee_act','hero_melee_hurt','hero_magic_walk','hero_magic_act','hero_magic_hurt','emberfall'];
    let ready=false,on=false,nLoaded=0;
    if(!window.NOFX)NAMES.forEach(n=>{const i=new Image();i.onload=()=>{if(++nLoaded===NAMES.length)ready=true;};i.onerror=()=>{};i.src='px/'+n+'.png';IMG[n]=i;});
    const cv=document.createElement('canvas');cv.id='px';cv.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated;display:none;touch-action:none';
    $('gl').insertAdjacentElement('afterend',cv);const X=cv.getContext('2d');
    const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingEnabled=false;return [c,x];};
    const hsh=(x,y,s)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1442695041);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
    let BW=384,BH=640;let [lo,g]=mk(BW,BH),[lmc,lg]=mk(BW,BH);const [tc,tx]=mk(192,192),[fogc,fogx]=mk(W,HH);
    let ground=null,camX=0,camY=0,camOk=false,props=null;
    const T=(c,r)=>(c<0||r<0||c>=W||r>=HH)?'#':MAPS.s[r][c];
    const kind=t=>'~Fb'.includes(t)?'W':':hisvq"G'.includes(t)?'D':'G';
    /* ---- ground: dirt everywhere, sand in the quarry, grass and water blended over it (LPC 3x3 + inner corners) ---- */
    function autotile(c,same,ox,oy,ix,iy,isz,fills){const I=IMG.terrain;
      for(let y=0;y<HH;y++)for(let x=0;x<W;x++){if(!same(x,y))continue;
        const L=same(x-1,y),Rr=same(x+1,y),U=same(x,y-1),D=same(x,y+1),X0=x*TS,Y0=y*TS;
        if(L&&Rr&&U&&D){const miss=[];for(const[dx,dy]of[[-1,-1],[1,-1],[-1,1],[1,1]])if(!same(x+dx,y+dy))miss.push([dx,dy]);
          if(!miss.length){const f=fills?fills[Math.floor(hsh(x,y,3)*fills.length)]:[ox+32,oy+32];c.drawImage(I,f[0],f[1],32,32,X0,Y0,32,32);continue;}
          if(miss.length===1){const[dx,dy]=miss[0];c.drawImage(I,ix+(dx<0?isz-1:0)*32,iy+(dy<0?isz-1:0)*32,32,32,X0,Y0,32,32);continue;}
          for(let qy=0;qy<2;qy++)for(let qx=0;qx<2;qx++){const dx=qx?1:-1,dy=qy?1:-1;let sx,sy;if(!same(x+dx,y+dy)){sx=ix+(dx<0?isz-1:0)*32;sy=iy+(dy<0?isz-1:0)*32;}else{sx=ox+32;sy=oy+32;}c.drawImage(I,sx+qx*16,sy+qy*16,16,16,X0+qx*16,Y0+qy*16,16,16);}
          continue;}
        for(let qy=0;qy<2;qy++)for(let qx=0;qx<2;qx++){const tx_=qx?(!Rr?2:!L?0:1):(!L?0:!Rr?2:1),ty_=qy?(!D?2:!U?0:1):(!U?0:!D?2:1);c.drawImage(I,ox+tx_*32+qx*16,oy+ty_*32+qy*16,16,16,X0+qx*16,Y0+qy*16,16,16);}}}
    const DIRT=[[96,96],[128,96],[160,96],[96,128],[128,128],[160,128]],SAND=[[96,160],[128,160],[160,160],[96,192],[128,192],[160,192]],GRASS=[[32,32],[32,32],[32,32],[96,32],[128,32],[160,32],[96,64],[128,64],[160,64]];
    function buildGround(){const [c,x]=mk(W*TS,HH*TS);
      for(let r=0;r<HH;r++)for(let cc=0;cc<W;cc++){const t=T(cc,r),f=(t==='q'?SAND:DIRT)[Math.floor(hsh(cc,r,1)*6)];x.drawImage(IMG.terrain,f[0],f[1],32,32,cc*TS,r*TS,32,32);
        if(t==='"'){x.fillStyle='rgba(60,34,16,.35)';for(let j=4;j<32;j+=7)x.fillRect(cc*TS,r*TS+j,32,2);}
        if(t==='v'){x.fillStyle='#120c0a';x.fillRect(cc*TS+4,r*TS+4,24,24);for(let j=0;j<4;j++){x.fillStyle=['#8a8276','#6e675d','#4e4840','#2e2a26'][j];x.fillRect(cc*TS+5,r*TS+6+j*5,22,4);}x.strokeStyle='#3a342c';x.strokeRect(cc*TS+4.5,r*TS+4.5,23,23);}
        if(t==='s'){for(let j=0;j<4;j++){x.fillStyle=['#a89e8e','#8a8276','#6e675d','#56504a'][j];x.fillRect(cc*TS+2,r*TS+4+j*7,28,6);}}}
      autotile(x,(a,b)=>kind(T(a,b))==='G',0,0,0,192,2,GRASS);
      autotile(x,(a,b)=>kind(T(a,b))==='W',0,320,0,416,2,null);
      // the walls between the valley's rooms: a darker, overgrown strip
      for(let r=0;r<HH;r++)for(let cc=0;cc<W;cc++)if(T(cc,r)==='#'){x.fillStyle='rgba(40,30,12,.38)';x.fillRect(cc*TS,r*TS,TS,TS);}
      // bridge planks
      for(let r=0;r<HH;r++)for(let cc=0;cc<W;cc++)if(T(cc,r)==='b'){x.fillStyle='#3a2414';x.fillRect(cc*TS+3,r*TS-4,26,40);for(let j=-4;j<36;j+=5){x.fillStyle=j%10?'#8a5a32':'#7a4c2a';x.fillRect(cc*TS+4,r*TS+j,24,4);x.fillStyle='#a8743e';x.fillRect(cc*TS+4,r*TS+j,24,1);}x.fillStyle='#5a3a20';x.fillRect(cc*TS+2,r*TS-4,2,40);x.fillRect(cc*TS+28,r*TS-4,2,40);}
      return c;}
    /* ---- things standing on tiles ---- */
    const TR={orange:[128,0,96,112],orange2:[224,0,96,118],red:[128,128,96,112],red2:[224,128,96,118],yellow:[128,256,96,112],yellow2:[224,256,96,118],pine:[128,384,96,112],pine2:[224,384,96,118]};
    // Emberfall art by ChatGPT (22 Dec, Lantern Gothic, batch 1), cut to game size by Claude: px/emberfall.png
    const EF={cd:[0,34,94,94],cn:[96,34,94,94],ta:[192,29,94,99],tar:[288,29,94,99],tb:[384,22,94,106],tbg:[480,22,94,106],eb:[576,82,40,46],ef:[618,92,24,36]};let NK=0;
    const BUSH=[[0,0],[32,0],[64,0],[96,0],[128,0],[0,32],[32,32],[64,32],[96,32],[128,32]];
    function buildProps(){const P=[];const add=(c,r,y,f,o)=>P.push(Object.assign({c,r,y,f},o||{}));
      for(let r=0;r<HH;r++)for(let c=0;c<W;c++){const t=T(c,r),h=hsh(c,r,7),X0=c*TS,Y0=r*TS;
        switch(t){
          case 't':add(c,r,Y0+28,'tree',{k:['ta','tar','tb','tbg'][Math.floor(h*4)],fl:hsh(c,r,11)<.5});break;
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
          case '#':{const up=T(c,r-1),dn=T(c,r+1);
            if(dn!=='#'&&h<.55&&r>0)add(c,r,Y0+24,'tree',{k:['pine','pine2','tar','ta'][Math.floor(h*8)%4],fl:hsh(c,r,12)<.5});
            add(c,r,Y0+30,'bush',{b:BUSH[Math.floor(h*10)],n:2,wall:1});
            if(up!=='#'&&hsh(c,r,9)<.35)add(c,r,Y0+16,'img',{im:'rocks',s:[128,64,32,32]});break;}
          case '.':if(h<.05)add(c,r,Y0+20,'img',{im:'plants',s:BUSH[Math.floor(hsh(c,r,8)*10)].concat([32,32])});else if(h<.09)add(c,r,Y0+20,'img',{im:'mush',s:[[0,96],[32,96],[64,96]][Math.floor(hsh(c,r,8)*3)].concat([32,32])});break;
        }}
      return P;}
    function gateGone(c,r){const lay=LAY.s;return !!(lay&&lay.gated.find(q=>q.c===c&&q.r===r&&q.gone));}
    function drawProp(p,t){const sx=p.c*TS-camX,sy=p.y-camY;
      switch(p.f){
        case 'tree':{const sw=Math.sin(t*1.2+p.c*.7)*.6;if(EF[p.k]){const e=EF[p.k];efDraw(e,sx+16+sw,sy+4,p.fl);}else{const s=TR[p.k];g.drawImage(IMG.trees,s[0],s[1],s[2],s[3],Math.round(sx+16-48+sw),Math.round(sy-s[3]+6),s[2],s[3]);}
          if(p.apple){g.fillStyle='#d8301c';for(let n=0;n<5;n++)g.fillRect(Math.round(sx+16-28+hsh(p.c,p.r,n)*56),Math.round(sy-90+hsh(p.r,p.c,n)*50),2,2);}break;}
        case 'img':{const s=p.s,sw=p.sway?Math.round(Math.sin(t*1.6+p.c)*1):0;g.drawImage(IMG[p.im],s[0],s[1],s[2],s[3],Math.round(sx+16-s[2]/2)+sw,Math.round(sy-s[3]+4),s[2],s[3]);break;}
        case 'bush':{if(p.gate&&gateGone(p.c,p.r))break;for(let n=0;n<p.n;n++){const b=p.wall?BUSH[Math.floor(hsh(p.c,p.r,20+n)*10)]:p.b;g.drawImage(IMG.plants,b[0],b[1],32,32,Math.round(sx-6+n*(p.n>2?10:14)+hsh(p.c,p.r,n)*4),Math.round(sy-30+(n%2)*3),32,32);}break;}
        case 'fence':{g.fillStyle='#4a2e18';g.fillRect(sx,sy-12,32,3);g.fillRect(sx,sy-5,32,3);for(let i=2;i<32;i+=10){g.fillStyle='#3a2212';g.fillRect(sx+i,sy-16,4,16);g.fillStyle='#8a5a32';g.fillRect(sx+i,sy-16,3,14);}g.fillStyle='#a87240';g.fillRect(sx,sy-12,32,1);break;}
        case 'house':{cottage(sx+16,sy+2,p.v);break;}
        case 'mill':{g.drawImage(IMG.houses,176,0,128,112,Math.round(sx+16-64),Math.round(sy-110),128,112);const cx=sx+16+38,cy=sy-92,a=t*.8;g.strokeStyle='#3a2414';g.lineWidth=3;for(let k=0;k<4;k++){const b=a+k*Math.PI/2;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(b)*30,cy+Math.sin(b)*30);g.stroke();}g.fillStyle='#d8c8a8';for(let k=0;k<4;k++){const b=a+k*Math.PI/2;g.save();g.translate(cx,cy);g.rotate(b);g.fillRect(8,-5,22,6);g.restore();}g.fillStyle='#2a1a10';g.fillRect(cx-2,cy-2,4,4);break;}
        case 'kiln':{g.drawImage(IMG.rocks,64,64,64,32,Math.round(sx-16),Math.round(sy-26),64,32);fire(sx+16,sy-6,t);break;}
        case 'gate':{if(gateGone(p.c,p.r))break;g.drawImage(IMG.props,64,226,32,62,Math.round(sx-14),Math.round(sy-60),32,62);g.drawImage(IMG.props,64,226,32,62,Math.round(sx+14),Math.round(sy-60),32,62);g.fillStyle='#2a2a30';for(let i=4;i<30;i+=5)g.fillRect(sx+i,sy-44,2,40);g.fillStyle='#5a5a66';g.fillRect(sx+2,sy-46,28,3);g.fillRect(sx+2,sy-24,28,2);break;}
      }}
    function efDraw(e,cx,by,flip){const x=Math.round(cx-e[2]/2),y=Math.round(by-e[3]);if(flip){g.save();g.translate(x+e[2],y);g.scale(-1,1);g.drawImage(IMG.emberfall,e[0],e[1],e[2],e[3],0,0,e[2],e[3]);g.restore();}else g.drawImage(IMG.emberfall,e[0],e[1],e[2],e[3],x,y,e[2],e[3]);}
    function cottage(cx,by,flip){efDraw(EF.cd,cx,by,flip);const lit=homesLit()?NK:0;if(lit>0){const a=g.globalAlpha;g.globalAlpha=a*Math.min(1,lit*1.4);efDraw(EF.cn,cx,by,flip);g.globalAlpha=a;}}
    function fire(x,y,t){const f=Math.floor(t*10+x)%5;g.drawImage(IMG.props,f*32,296,32,60,Math.round(x-16),Math.round(y-52),32,60);}
    /* ---- the hero: LPC sheets, 64 px frames, rows up/left/down/right ---- */
    const H={x:0,y:0,dir:2,walkT:0,act:-1,actK:'',hurt:0};window.__PXH=H; // test hook: screenshot scripts turn the hero
    const ACT={ranged:{n:13,d:.62,sz:64},melee:{n:6,d:.34,sz:192},magic:{n:7,d:.5,sz:64}};
    /* the hero in layers (22 Dec, Linas: the weapon you carry shows on the hero): a body per class and sex (px/b_<class>_<sex>_<anim>.png)
       between a weapon's back and front layers (px/w_<look>_<anim>_<bg|fg>.png). A weapon gets its own look as soon as files named after
       its WPN id exist (px/w_maul_walk_fg.png ...); until then it borrows its style's: axe, bow, staff. Frames are 64 px, or bigger
       (frame size = sheet height / 4, or / 1 for hurt) for wide swings, centred on the body. */
    const LZ={};function lz(n){let o=LZ[n];if(!o){o=LZ[n]={img:new Image(),ok:false,bad:false};o.img.onload=()=>{o.ok=true;};o.img.onerror=()=>{o.bad=true;};o.img.src='px/'+n+'.png';}return o.ok?o.img:null;}
    let HERO_SCALE=.8; // visuals live (22 Dec, Linas: the hero looked too big): 0.8 matches the villagers and the cottage doors
    const WDEF={melee:'axe',ranged:'bow',magic:'staff'},ACTA={melee:'slash',ranged:'shoot',magic:'spellcast'},CLS={melee:'warrior',ranged:'ranger',magic:'mage'};
    /* Every weapon has its own art slot, by its WPN id (22 Dec). In order: full layer sheets px/w_<id>_<anim>_<bg|fg>.png; else ONE drawing
       px/h_<id>.png (the weapon alone, pointing straight up, handle at the bottom) laid over each frame of its style's stand-in pose, using
       px/wrig.json (where the stand-in sits in every frame: centre, angle handle->head, length, in front of or behind the body); else the stand-in. */
    let RIG=null;if(!window.NOFX&&location.protocol!=='file:')fetch('px/wrig.json').then(r=>r.ok?r.json():null).then(j=>{RIG=j;}).catch(()=>{});
    function wlook(st){const id=S.wield&&S.wield[st];if(id&&WPN[id]&&WPN[id].style===st){lz('w_'+id+'_walk_fg');if(LZ['w_'+id+'_walk_fg'].ok)return id;}return WDEF[st];}
    function wheld(st){const id=S.wield&&S.wield[st];if(!id||!WPN[id]||WPN[id].style!==st||!RIG)return null;const im=lz('h_'+id);return im;}
    function heldDraw(im,look,anim,fr,row,fx,fy,front){const R0=RIG[look]&&RIG[look][anim];if(!R0)return false;const one=anim==='hurt',rr=R0[one?0:row];if(!rr)return true;const e=rr[Math.min(rr.length-1,Math.max(0,fr|0))];if(!e)return true;
      if(!!e[4]!==front)return true;const k=HS(),h=Math.min(e[3],im.height)*k,w=im.width*h/im.height; // drawn at its own size, never stretched past the stand-in's reach
      g.save();g.translate(Math.round(fx-32*k+e[0]*k),Math.round(fy-58*k+e[1]*k));g.rotate((e[2]+90)*Math.PI/180);g.drawImage(im,0,0,im.width,im.height,-w/2,-h/2,w,h);g.restore();return true;}
    function layer(img,anim,fr,row,fx,fy){const k=HS(),one=anim==='hurt',sz=one?img.height:img.height/4,n=Math.max(1,Math.floor(img.width/sz)),f=Math.min(n-1,Math.max(0,fr|0)),r=one?0:row,o=(sz-64)/2;
      g.drawImage(img,f*sz,r*sz,sz,sz,Math.round(fx-(32+o)*k),Math.round(fy-(58+o)*k),Math.round(sz*k),Math.round(sz*k));return [sz,f,r];}
    const HS=()=>window.__HS||HERO_SCALE;
    function heroDraw(t,dt,hu,ghost){const st=S.style||'melee',sx=H.x-camX,sy=H.y-camY;if(ghost)dt=0;
      if(!ghost){g.fillStyle='rgba(16,8,12,.4)';g.beginPath();g.ellipse(sx,sy,11,4,0,0,7);g.fill();}
      const cls=(S.cls&&['warrior','ranger','mage'].includes(S.cls))?S.cls:CLS[st],sex=S.look&&S.look.sex==='f'?'f':'m';
      let anim='walk',fr=0,row=H.dir;
      if(hu.die>0){anim='hurt';fr=Math.min(5,Math.floor(hu.die*8));row=0;}
      else if(H.act>=0){const A=ACT[st];anim=ACTA[st];fr=Math.min(A.n-1,Math.floor(H.act/A.d*A.n));H.act+=dt;if(H.act>=A.d&&!ghost)H.act=-1;}
      else fr=H.walkT>0?1+Math.floor(t*11)%8:0;
      const body=lz('b_'+cls+'_'+sex+'_'+anim),dx=sx-32,dy=sy-58,k=HS();
      if(!body){ // still loading: the older one-piece sheets
        const img=IMG['hero_'+st+'_'+(anim==='walk'?'walk':anim==='hurt'?'hurt':'act')],sz=anim==='slash'?192:64,o=(sz-64)/2;if(img)g.drawImage(img,Math.max(0,fr|0)*sz,(anim==='hurt'?0:row)*sz,sz,sz,Math.round(dx-o),Math.round(dy-o),sz,sz);return;}
      const look=wlook(st),held=look===WDEF[st]?wheld(st):null;
      if(held){heldDraw(held,look,anim,fr,row,sx,sy,false);}else{const bg=lz('w_'+look+'_'+anim+'_bg');if(bg)layer(bg,anim,fr,row,sx,sy);}
      const [bz,bf,br]=layer(body,anim,fr,row,sx,sy);
      if(held){heldDraw(held,look,anim,fr,row,sx,sy,true);}else{const fg=lz('w_'+look+'_'+anim+'_fg');if(fg)layer(fg,anim,fr,row,sx,sy);}
      if(ghost)return;
      if(hu.white>0||H.hurt>0){tint(body,bf*bz,br*bz,bz,H.hurt>0?'#ff3a2a':'#ffffff');g.globalAlpha=Math.min(1,Math.max(hu.white,H.hurt*2));g.drawImage(tc,0,0,bz,bz,Math.round(sx-32*k),Math.round(sy-58*k),Math.round(bz*k),Math.round(bz*k));g.globalAlpha=1;}
      H.hurt=Math.max(0,H.hurt-dt);}
    function tint(img,sx,sy,sz,col){tx.clearRect(0,0,192,192);tx.globalCompositeOperation='source-over';tx.drawImage(img,sx,sy,sz,sz,0,0,sz,sz);tx.globalCompositeOperation='source-in';tx.fillStyle=col;tx.fillRect(0,0,sz,sz);tx.globalCompositeOperation='source-over';}
    /* ---- every other figure: the 3D view's cards, drawn flat at their place ---- */
    function cardDraw(m,yRef,ghost){const u=m.userData,im=m.material.map&&m.material.map.image;if(!im)return;const ga=g.globalAlpha;
      const sz=u.size,k=sz>=2.2?2:sz>=1.45?1.5:1,w=32*k,h=32*k*Math.max(.04,m.scale.y),flip=m.scale.x<0;
      const x=m.position.x*TS-camX,y=(u.base.z+.1)*TS-camY,lift=Math.max(0,(m.position.y-u.base.y))*TS;
      if(!ghost&&m.userData.sh&&m.userData.sh.visible){g.fillStyle='rgba(16,8,12,.35)';g.beginPath();g.ellipse(u.base.x*TS-camX,y,w*.32,3.5,0,0,7);g.fill();}
      g.save();g.translate(Math.round(x),Math.round(y-lift));if(flip)g.scale(-1,1);if(m.rotation.z)g.rotate(-m.rotation.z*(flip?-1:1));
      if(m.material.transparent&&m.material.opacity<1)g.globalAlpha=ga*m.material.opacity;
      g.drawImage(im,0,0,im.width,im.height,-w/2,-h,w,h);
      const c=m.material.color;if(!ghost&&(c.g<.95||u.white>0)){tint(im,0,0,im.width,u.white>0?'#ffffff':'#ff3020');g.globalAlpha=u.white>0?.9:Math.min(.8,1-c.g);g.drawImage(tc,0,0,im.width,im.height,-w/2,-h,w,h);}
      g.restore();g.globalAlpha=ga;}
    function beaconDraw(i,m,t){const x=m.position.x*TS-camX,y=(m.userData.base.z+.1)*TS-camY,lit=!!(S.lit&&S.lit[i]);
      efDraw(EF.eb,x,y+2,false);
      if(lit){const f=Math.floor(t*9+i)%4,e=EF.ef;g.drawImage(IMG.emberfall,e[0]+f*24,e[1],24,36,Math.round(x-12),Math.round(y-36-26),24,36);}}
    function houseCard(m){const x=m.position.x*TS-camX,y=(m.userData.base.z+.1)*TS-camY;cottage(x,y+4,hsh(Math.round(m.userData.base.x),Math.round(m.userData.base.z),5)<.5);}
    /* ---- fight effects (same events as the 3D view: run(f)) ---- */
    let ps=[],projs=[],arcs=[],shake=0,flash=0;
    const COL={arrow:['#e8e0d0','#8a5a2a'],stone:['#8a8680','#c8c4bc'],fire:['#fff0a0','#ffb040','#ff6a20','#c02a10'],water:['#7fc8d8','#cfe4f0','#5a96cc'],air:['#ffffff','#c8e8ff','#fff6c0'],earth:['#a89878','#7a6a52'],silk:['#f0f0e8','#d8d8d0'],dream:['#dc84e6','#ff8af0','#ffffff'],prism:['#8ad0f0','#dc84e6','#ffffff'],magic:['#fff0a0','#ffb040','#ff6a20']};
    function burst(x,y,n,cols,sp){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=sp*(.4+Math.random()*.8);ps.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-sp*.3,c:cols[i%cols.length],life:.3+Math.random()*.4,age:0,s:Math.random()<.3?2:1});}}
    function fpos(){const F=foeMesh();return F?[F.userData.base.x*TS,(F.userData.base.z+.1)*TS,F.userData.size]:[H.x,H.y,1];}
    function ev(f){if(!on)return;const F=fpos();
      if(f.who==='hero'&&(f.type==='windup'||f.type==='lunge')&&H.act<0){H.act=0;const dx=F[0]-H.x,dy=F[1]-H.y;H.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?1:3):(dy<0?0:2);}
      if(f.type==='shoot'){const me=f.who==='hero',a=me?[H.x,H.y-30]:[F[0],F[1]-F[2]*20],b=me?[F[0],F[1]-F[2]*18]:[H.x,H.y-26];projs.push({k:f.val,x0:a[0],y0:a[1],x1:b[0],y1:b[1],t:0,d:f.val==='arrow'||f.val==='stone'?.16:.26});}
      if(f.type==='slash'){const me=f.who==='hero';const tg=me?[F[0],F[1]-F[2]*16]:[H.x,H.y-24];arcs.push({x:tg[0],y:tg[1],t:0,dir:me?(H.x<F[0]?1:-1):(F[0]<H.x?1:-1)});}
      if(f.type==='hit'){const me=f.who==='hero';if(me){H.hurt=.35;shake=Math.max(shake,5);burst(H.x,H.y-26,16,['#ff6a50','#ffffff','#ffb0a0'],70);}else{const big=f.val/Math.max(1,f.fmax||1)>=.18||!!f.tag;shake=Math.max(shake,big?6:3);burst(F[0],F[1]-F[2]*16,big?34:20,COL[S.style==='magic'?'fire':S.style==='ranged'?'arrow':'air'],big?110:80);}}
      if(f.type==='die'&&f.who!=='hero'){flash=.5;burst(F[0],F[1]-20,60,['#ffffff','#fff0c0','#c8c0b0'],140);}}
    /* ---- taps ---- */
    function tile(e){const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*BW+camX,y=(e.clientY-b.top)/b.height*BH+camY;return [Math.floor(x/TS),Math.floor(y/TS)];}
    cv.addEventListener('click',e=>{if(!on)return;const [c,r]=tile(e);
      if(S.screen==='combat'){if(!busy)act('cmove',c+','+r);return;}
      if(S.screen!=='map'||busy||worldBusy)return;audio.unlock();
      if(tileAt('s',c,r)==='G'&&Math.abs(c-S.px)+Math.abs(r-S.pz)<=1){act('seals');return;}
      if(tapTile(c,r)){tapFx={c,r,t:0};sfx('ui');}else status();});
    let tapFx=null;
    /* ---- the frame ---- */
    let lastHX=null,lastHY=null;
    function draw(ms,dt,hu,F,fight){const t=ms/1000,vw=$('view').clientWidth,vh=$('view').clientHeight;if(!vw||!vh||!ready)return;
      if(!ground){ground=buildGround();props=buildProps();}
      const nh=Math.round(BW*vh/vw);if(nh!==BH){BH=nh;[lo,g]=mk(BW,BH);[lmc,lg]=mk(BW,BH);}
      if(cv.width!==vw*Math.min(2,devicePixelRatio||1)|0){cv.width=Math.round(vw*Math.min(2,devicePixelRatio||1));cv.height=Math.round(vh*Math.min(2,devicePixelRatio||1));}
      // where things are
      const tx_=hu.base.x*TS,ty_=(hu.base.z+.1)*TS;if(lastHX===null||Math.hypot(tx_-H.x,ty_-H.y)>200){H.x=tx_;H.y=ty_;}
      const ox=H.x,oy=H.y;H.x+=(tx_-H.x)*Math.min(1,dt*12);H.y+=(ty_-H.y)*Math.min(1,dt*12);const mv=Math.hypot(H.x-ox,H.y-oy);
      if(mv>.15){H.walkT=.12;if(!fight)H.dir=Math.abs(H.x-ox)>Math.abs(H.y-oy)?(H.x<ox?1:3):(H.y<oy?0:2);}else H.walkT=Math.max(0,H.walkT-dt);
      if(fight&&F&&H.act<0&&H.walkT<=0){const dx=F.userData.base.x*TS-H.x,dy=(F.userData.base.z+.1)*TS-H.y;H.dir=Math.abs(dx)>Math.abs(dy)*1.2?(dx<0?1:3):(dy<0?0:2);}
      lastHX=H.x;lastHY=H.y;
      let fx_=H.x,fy_=H.y-16;if(fight&&F){fx_=(H.x+F.userData.base.x*TS)/2;fy_=(H.y+(F.userData.base.z+.1)*TS)/2-10;}
      const tcx=Math.max(0,Math.min(W*TS-BW,fx_-BW/2)),tcy=Math.max(0,Math.min(HH*TS-BH,fy_-BH/2));
      if(!camOk){camX=tcx;camY=tcy;camOk=true;}camX+=(tcx-camX)*Math.min(1,dt*6);camY+=(tcy-camY)*Math.min(1,dt*6);
      const cX=Math.round(camX),cY=Math.round(camY);camX=cX;camY=cY;
      const c0=Math.max(0,Math.floor(camX/TS)-1),c1=Math.min(W-1,Math.ceil((camX+BW)/TS)+1),r0=Math.max(0,Math.floor(camY/TS)-1),r1=Math.min(HH-1,Math.ceil((camY+BH)/TS)+4);
      // ground
      g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,BW,BH);
      g.drawImage(ground,camX,camY,BW,BH,0,0,BW,BH);
      for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const tt=T(c,r);if(tt!=='~'&&tt!=='F')continue;const x0=c*TS-camX,y0=r*TS-camY;
        const god=tt==='~'&&((c-16)/5.5)**2+((r-3)/2)**2<1;
        for(let n=0;n<2;n++){if(Math.sin(t*2.6+c*1.3+r*2.1+n*2)>.55){g.fillStyle=god?'rgba(230,200,255,.8)':'rgba(200,235,240,.55)';g.fillRect(x0+4+Math.floor(hsh(c,r,n)*20),y0+6+n*12,4+n*2,1);}}
        if(god&&hsh(c,r,Math.floor(t*2))>.8){g.fillStyle='#fff';g.fillRect(x0+Math.floor(hsh(c,r,40)*30),y0+Math.floor(hsh(c,r,41)*30),1,1);}}
      // the dream
      if(S.dream)for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)if(dreamAt(c,r)){const x0=c*TS-camX,y0=r*TS-camY;g.fillStyle='rgba(120,40,160,.28)';g.fillRect(x0,y0,TS,TS);if(hsh(c,r,Math.floor(t*1.5))>.85){g.fillStyle='rgba(255,150,240,.8)';g.fillRect(x0+Math.floor(hsh(c,r,44)*30),y0+Math.floor(hsh(c,r,45)*30),1,2);}}
      // a fight: the ground outside the arena sinks into shadow (the 3D stage mesh), then move and danger tiles (the overlay mesh)
      if(stage.visible&&stGeo.attributes.position){const p=stGeo.attributes.position.array,cl=stGeo.attributes.color.array;for(let i=0;i<p.length;i+=12){const x0=p[i]*TS-camX,y0=p[i+2]*TS-camY;if(x0<-TS||y0<-TS||x0>BW||y0>BH)continue;const dk=cl[i/3*3]+cl[i/3*3+1]+cl[i/3*3+2]<.05;g.fillStyle=dk?'rgba(4,2,10,.72)':'rgba(10,6,20,.5)';g.fillRect(x0,y0,TS,TS);}}
      if(ov.visible&&ovGeo.attributes.position){const p=ovGeo.attributes.position.array,cl=ovGeo.attributes.color.array,pulse=.75+.25*Math.sin(t*4);for(let i=0;i<p.length;i+=12){const x0=Math.round(p[i]*TS-camX),y0=Math.round(p[i+2]*TS-camY),x1=Math.round(p[i+3]*TS-camX),y2=Math.round(p[i+8]*TS-camY);if(x1<0||y2<0||x0>BW||y0>BH)continue;
        const k=i/3,rr=cl[k*3]*255|0,gg=cl[k*3+1]*255|0,bb=cl[k*3+2]*255|0;g.fillStyle=`rgba(${rr},${gg},${bb},.13)`;g.fillRect(x0+2,y0+2,x1-x0-4,y2-y0-4);g.fillStyle=`rgba(${rr},${gg},${bb},${(.8*pulse).toFixed(2)})`;const w_=x1-x0,h_=y2-y0;for(const[a,b,cw,ch]of[[2,2,6,1],[2,2,1,6],[w_-8,2,6,1],[w_-3,2,1,6],[2,h_-3,6,1],[2,h_-8,1,6],[w_-8,h_-3,6,1],[w_-3,h_-8,1,6]])g.fillRect(x0+a,y0+b,cw,ch);}}
      if(tapFx){tapFx.t+=dt;const k=tapFx.t/.5;if(k>=1)tapFx=null;else{g.strokeStyle=`rgba(255,240,190,${(1-k).toFixed(2)})`;g.beginPath();g.ellipse(tapFx.c*TS+16-camX,tapFx.r*TS+20-camY,6+k*10,3+k*5,0,0,7);g.stroke();}}
      // the goal: a soft gold beam
      const goal=!fight&&S.screen==='map'?nextGoal():null;
      if(goal&&goal.L==='s'){const x=goal.c*TS+16-camX,y=goal.r*TS+22-camY,gr=g.createLinearGradient(0,y-150,0,y);gr.addColorStop(0,'rgba(255,230,140,0)');gr.addColorStop(1,`rgba(255,230,140,${(.35+.1*Math.sin(t*2)).toFixed(2)})`);g.fillStyle=gr;g.fillRect(x-7,y-150,14,150);g.fillStyle='rgba(255,240,180,.5)';g.beginPath();g.ellipse(x,y,10,4,0,0,7);g.fill();}
      NK=Math.max(0,Math.min(1,(.95-light())/.5));
      // back to front
      const L=[];
      for(const p of props)if(p.c>=c0-2&&p.c<=c1+2&&p.r>=r0-1&&p.r<=r1)L.push([p.y,0,p]);
      for(const m of CARDS){if(!m.visible||m===hero||m.userData.L&&m.userData.L!=='s')continue;const y=(m.userData.base.z+.1)*TS;if(y<camY-20||y>camY+BH+140)continue;
        const bi=beacons.indexOf(m);if(bi>=0){L.push([y,2,m,bi]);continue;}
        if(m.userData.spr==='house'&&m.userData.kind==='house'){L.push([y,3,m]);continue;}
        L.push([y,1,m]);}
      L.push([H.y,9]);
      L.sort((a,b)=>a[0]-b[0]);
      for(const e of L){if(e[1]===0)drawProp(e[2],t);else if(e[1]===1)cardDraw(e[2]);else if(e[1]===2)beaconDraw(e[3],e[2],t);else if(e[1]===3)houseCard(e[2]);else heroDraw(t,dt,hu);}
      g.globalAlpha=.38;heroDraw(t,dt,hu,true);if(fight&&F&&F.visible)cardDraw(F,0,true);g.globalAlpha=1; // seen through roofs and trees
      // temper badges and "has news" marks over heads
      for(let i=0;i<badges.length;i++){const b=badges[i],m=mobs[i];if(!b.visible||!m||!b.material.map)continue;const im=b.material.map.image,x=m.position.x*TS-camX,y=(m.userData.base.z+.1)*TS-camY-m.userData.size*32*1.1-12;g.drawImage(im,0,0,im.width,im.height,Math.round(x-8),Math.round(y),16,16);}
      for(const m of pCards){const a=m.userData.ask;if(!a||!a.visible||!m.visible)continue;const x=m.position.x*TS-camX,y=(m.userData.base.z+.1)*TS-camY-50+Math.sin(t*3)*2;g.fillStyle='#1a0d0a';g.fillRect(Math.round(x-3),Math.round(y-1),6,12);g.fillStyle='#ffd040';g.fillRect(Math.round(x-2),Math.round(y),4,7);g.fillRect(Math.round(x-2),Math.round(y+8),4,2);}
      // the 3D particles, flat
      const yRef=hu.base.y;
      for(const m of parts){const u=m.userData;if(u.life<=0||!m.visible)continue;const x=m.position.x*TS-camX,y=(m.position.z-(m.position.y-yRef))*TS-camY;if(x<-8||y<-8||x>BW+8||y>BH+8)continue;
        const s=Math.max(1,Math.round(m.scale.x*TS*.45));g.globalAlpha=Math.max(0,Math.min(1,m.material.opacity));g.fillStyle='#'+m.material.color.getHexString();g.fillRect(Math.round(x-s/2),Math.round(y-s/2),s,s);}
      g.globalAlpha=1;
      // projectiles, arcs, sparks
      for(const p of projs){p.t+=dt/p.d;const u=Math.min(1,p.t),px=p.x0+(p.x1-p.x0)*u-camX,py=p.y0+(p.y1-p.y0)*u-Math.sin(u*Math.PI)*12-camY,cs=COL[p.k]||['#fff'];
        if(p.k==='arrow'||p.k==='stone'){const a=Math.atan2(p.y1-p.y0,p.x1-p.x0);g.save();g.translate(px,py);g.rotate(a);g.fillStyle='#6b4a2a';g.fillRect(-12,0,12,1);g.fillStyle='#e8e8f0';g.fillRect(0,-1,3,3);g.fillStyle='#d04030';g.fillRect(-13,-1,3,1);g.fillRect(-13,1,3,1);g.restore();}
        else{g.globalCompositeOperation='lighter';glow(g,px,py,12,p.k==='dream'?'255,90,210':p.k==='water'?'120,190,255':p.k==='air'?'200,230,255':'255,140,40',.9);g.globalCompositeOperation='source-over';g.fillStyle=cs[0];g.fillRect(Math.round(px-2),Math.round(py-2),4,4);ps.push({x:px+camX,y:py+camY,vx:(Math.random()-.5)*20,vy:-10,life:.3,age:0,c:cs[1]||cs[0],s:1});}}
      projs=projs.filter(p=>p.t<1);
      for(const a of arcs){a.t+=dt/.22;const x=a.x-camX,y=a.y-camY;g.strokeStyle=`rgba(255,255,255,${(1-a.t).toFixed(2)})`;g.lineWidth=3;g.beginPath();g.arc(x-a.dir*4,y,18,-1.4+a.t*.6,.6+a.t*.6);g.stroke();g.strokeStyle=`rgba(255,240,180,${((1-a.t)*.6).toFixed(2)})`;g.lineWidth=1;g.beginPath();g.arc(x-a.dir*4,y,22,-1.2+a.t*.6,.4+a.t*.6);g.stroke();}
      arcs=arcs.filter(a=>a.t<1);
      // light: the time of day, the hero's lantern at dusk and night, lit Emberlights, Emberfall's windows, kilns and fires
      const lt=light(),GR=grade(lt),amb=`rgb(${GR.map(v=>Math.max(0,Math.min(255,Math.round(v*235)))).join(',')})`,night=lt<.9;
      lg.globalCompositeOperation='source-over';lg.fillStyle=amb;lg.fillRect(0,0,BW,BH);lg.globalCompositeOperation='lighter';
      const fl=1+Math.sin(t*13)*.05+Math.sin(t*7.3)*.05,nk=Math.max(0,(.95-lt)/.5);
      if(nk>0){glow(lg,H.x-camX,H.y-20-camY,70*fl,'255,190,120',.75*Math.min(1,nk));
        BEACONS.forEach(([c,r],i)=>{if(S.lit&&S.lit[i])glow(lg,c*TS+16-camX,r*TS+8-camY,110*fl,'255,150,70',.9*Math.min(1,nk));});
        if(homesLit())for(const p of props)if(p.f==='house'||p.f==='mill')glow(lg,p.c*TS+16-camX,p.y-30-camY,70,'255,180,90',.6*Math.min(1,nk));
        for(const p of props)if(p.f==='kiln'||p.f==='img'&&p.glow)glow(lg,p.c*TS+16-camX,p.y-20-camY,p.f==='kiln'?90:40,p.f==='kiln'?'255,150,70':'200,160,255',.7*Math.min(1,nk));
        for(const m of pCards)if(m.userData.kc&&m.userData.kc.visible)glow(lg,m.userData.kc.userData.base.x*TS-camX,(m.userData.kc.userData.base.z)*TS-camY,90*fl,'255,150,70',.8*Math.min(1,nk));
        if(S.dream)for(let r=r0;r<=r1;r+=2)for(let c=c0;c<=c1;c+=2)if(dreamAt(c,r))glow(lg,c*TS+16-camX,r*TS+16-camY,40,'170,80,220',.25);}
      g.globalCompositeOperation='multiply';g.drawImage(lmc,0,0);g.globalCompositeOperation='lighter';
      if(nk>0){BEACONS.forEach(([c,r],i)=>{if(S.lit&&S.lit[i])glow(g,c*TS+16-camX,r*TS-camY,26*fl,'255,130,40',.4*Math.min(1,nk));});
        }
      for(const p of ps){p.age+=dt;p.vx*=.95;p.vy=p.vy*.95+40*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}ps=ps.filter(p=>p.age<p.life);
      for(const p of ps){g.globalAlpha=Math.max(0,1-p.age/p.life);g.fillStyle=p.c;g.fillRect(Math.round(p.x-camX),Math.round(p.y-camY),p.s,p.s);}g.globalAlpha=1;
      g.globalCompositeOperation='source-over';
      // fog of war: what you haven't seen is dark, with soft edges
      const seen=S.seen&&S.seen.s;if(seen){const id=fogx.createImageData(W,HH);for(let i=0;i<W*HH;i++){id.data[i*4+3]=seen[i]==='1'?0:255;}fogx.putImageData(id,0,0);
        g.save();g.imageSmoothingEnabled=true;g.drawImage(fogc,0,0,W,HH,-camX-TS/2,-camY-TS/2,W*TS,HH*TS);g.drawImage(fogc,0,0,W,HH,-camX+TS/2,-camY+TS/2,W*TS,HH*TS);g.restore();g.imageSmoothingEnabled=false;}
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
    return {draw,ev,set(v){v=v&&ready;if(v===on)return;on=v;cv.style.display=v?'block':'none';camOk=false;lastHX=null;if(!v)cam.updateProjectionMatrix();},get on(){return on;},get ready(){return ready;}};
  })();
  function frame(ms){
    requestAnimationFrame(frame);
    const raw=ms-last,dt=Math.min(.05,raw/1000);last=ms;if(raw>0&&raw<500)fpsAvg=fpsAvg*.95+(1000/raw)*.05;
    const fight=(S.screen==='combat'||busy)&&arena,map=S.screen==='map'&&!fight;
    V2.set(!!fight&&S.L==='A_oruun'&&!window.NO2D);
    PX.set((!!fight||map)&&S.L==='s'&&!window.NO2D&&!window.NOPX);
    if(!fight&&!map)return;
    if(stopT>0&&!still){stopT-=raw/1000;hero.material.userData.uf.value=hero.userData.white>0?1:0;if(V2.on)V2.draw(ms,0,hero,foeMesh());else if(PX.on)PX.draw(ms,0,hero.userData,foeMesh(),fight);else PP.draw(still?0:ms);return;} // freeze frame on impact
    const L=S.L,lay=LAY[L],tick=Math.floor(ms/330);
    if(tick!==lastTick&&!still){lastTick=tick;lay.anims.forEach(a=>a.B.uvAttr.array.set(uvOf(a.cells[Math.floor((tick+a.off)/a.slow)%a.cells.length],1),a.q*8));lay.LAND.uvAttr.needsUpdate=true;lay.PROPS.uvAttr.needsUpdate=true;}
    const F=fight?foeMesh():null,hu=hero.userData,ht=fight?at(L,arena.hx,arena.hz).setY(at(L,arena.hx,arena.hz).y+featY(arena.hx,arena.hz)):at(L,S.px,S.pz),gap=hu.base.distanceTo(ht);
    if(gap>.06){const dx=ht.x-hu.base.x;if(Math.abs(dx)>.02)face=dx<0?-1:1;}
    if(fight&&F){const dx=F.userData.base.x-hu.base.x;if(Math.abs(dx)>.3)face=dx<0?-1:1;}
    { const tk=fight?S.L+arena.hx+','+arena.hz:S.L+S.px+','+S.pz; // a step was taken: kick up the ground where the foot left
      if(tk!==lastStepK){if(lastStepK&&lastStepK[0]===S.L&&!still&&gap<3)kickDust(hu.base,groundOf(S.L,fight?arena.hx:S.px,fight?arena.hz:S.pz));lastStepK=tk;} }
    hu.base.lerp(ht,.3);
    upd(hero,F,ms,dt);
    if(hu.die<=0&&hero.material.transparent){hero.material.transparent=false;hero.material.alphaTest=.5;hero.material.opacity=1;hero.material.needsUpdate=true;}
    if(hu.die<=0){hero.scale.set(face,1,1);hero.material.map=heroTexOf(S.style||'melee',S.cls)[gap>.06?Math.floor(ms/130)%2:0];if(gap>.06&&!still)hero.position.y+=Math.abs(Math.sin(ms/85))*.14;squash(hero);}
    if(fight&&F&&arena){const t=at(L,arena.fx,arena.fz);t.y+=featY(arena.fx,arena.fz);if(F.userData.base.distanceTo(t)>6)F.userData.base.copy(t);else F.userData.base.lerp(t,.2);}
    heroRing.visible=foeRing.visible=!!(fight&&F&&S.screen==='combat');
    if(heroRing.visible){heroRing.position.set(hu.base.x,hu.base.y+.06,hu.base.z-.12);foeRing.position.set(F.userData.base.x,F.userData.base.y+.06,F.userData.base.z-.12);const s=1+Math.sin(ms/300)*.06;heroRing.scale.set(s,s,1);foeRing.scale.set(s,s,1);}
    feats(ms);
    sites.forEach(m=>{if(m.visible)upd(m,m===F?hero:null,ms,dt);else m.userData.sh.visible=false;});
    chests.forEach(m=>{if(m.visible)upd(m,null,ms,dt);else m.userData.sh.visible=false;});
    frags.forEach(m=>{if(m.visible)upd(m,null,ms,dt);else m.userData.sh.visible=false;});
    bldCards.forEach(m=>{if(!m.visible){m.userData.sh.visible=false;return;}upd(m,null,ms,dt);
      if(m.userData.bk==='tower'&&map&&!still&&manned()&&light()<.9&&Math.random()<.05){const p=m.userData.base.clone();p.y+=1.75;p.x+=.1;emit(p,{n:1,colors:['#ffd860','#fff4c0'],speed:.12,up:.4,life:.8,size:.07,spread:.2});}
      if(m.userData.bk==='forge'&&map&&!still&&Math.random()<.14){const p=m.userData.base.clone();p.y+=.8;p.x+=.05;emit(p,{n:1,colors:['#ff8c2a','#ffd060','#fff6dc'],speed:.16,up:.55,life:1.1,size:.07,spread:.25});}}); // v0.26: her fire throws sparks day and night
    gCards.forEach((m,i)=>{const g=S.guards&&S.guards[i],u=m.userData;if(!m.visible||!g){u.sh.visible=false;return;}const t=at('s',g.c,g.r);
      if(u.base.distanceTo(t)>4)u.base.copy(t);else{const dx=t.x-u.base.x;if(Math.abs(dx)>.05)u.face=dx<0?-1:1;u.base.lerp(t,.1);}
      const wk=u.base.distanceTo(t)>.08;m.material.map=guardTex[wk?Math.floor(ms/150)%2:light()<.9?Math.floor(ms/400)%2:0];upd(m,null,ms,dt);m.scale.x*=u.face;if(wk&&!still)m.position.y+=Math.abs(Math.sin(ms/95))*.08;
      if(map&&!still&&light()<.9&&Math.random()<.07){const p=u.base.clone();p.x-=.3*u.face;p.y+=.45;emit(p,{n:1,colors:['#ffd860','#fff4c0'],speed:.08,up:.3,life:.7,size:.06,spread:.1});}}); // v0.22: the watch walks, lanterns lit at night
    hCards.forEach(m=>{const gl=m.userData.glow;if(!m.visible){m.userData.sh.visible=false;gl.visible=false;return;}upd(m,null,ms,dt);m.scale.y=1;
      const lit=homesLit()&&light()<.9;gl.visible=lit;if(lit){gl.position.set(m.userData.base.x,m.userData.base.y+.05,m.userData.base.z+.2);gl.material.opacity=(.9-light())*.7+.05*Math.sin(ms/300+m.userData.cr[0]);}
      if(map&&!still&&homesLit()&&Math.random()<.012){const p=m.userData.base.clone();p.x+=.35;p.y+=1.45;emit(p,{n:1,colors:['#c8c0b8','#a8a098'],speed:.1,up:.5,life:2,size:.16,grow:1.5,alpha:.5,spread:.05});}});
    placeBark();placeCall(ms);
    vCards.forEach((m,i)=>{const p=vPos[i],u=m.userData;if(!m.visible||!p){u.sh.visible=false;return;}const t=at('s',p[0],p[1]);
      if(u.base.distanceTo(t)>4)u.base.copy(t);else{const dx=t.x-u.base.x;if(Math.abs(dx)>.05)u.face=dx<0?-1:1;u.base.lerp(t,.06);}
      const wk=u.base.distanceTo(t)>.08;m.material.map=vTex[i%2][wk?Math.floor(ms/170)%2:0];upd(m,null,ms,dt);m.scale.x*=u.face;if(wk&&!still)m.position.y+=Math.abs(Math.sin(ms/110))*.06;});
    mCards.forEach(m=>{const u=m.userData,gl=u.glow;if(!m.visible){u.sh.visible=false;if(gl)gl.visible=false;return;}upd(m,null,ms,dt);m.scale.y=1; // v0.24: landmarks
      if(u.mk==='vessa'){m.material.map=lampTex[Math.floor(ms/300)%2];const lit=light()<.9;gl.visible=lit;if(lit){gl.position.set(u.base.x,u.base.y+.05,u.base.z+.2);gl.material.opacity=(.95-light())*.75+.05*Math.sin(ms/240);if(map&&!still&&Math.random()<.05){const p=u.base.clone();p.y+=1.5;emit(p,{n:1,colors:['#f4f0e0','#fff4c0'],speed:.5,up:.2,life:1.2,size:.06,spread:.6});}}}});
    {const k=chainQ(),q=k&&S.quests[k],on=!!(map&&S.L==='s'&&q&&q.st===2);qMark.visible=qBeam.visible=on; // v0.28
      if(on){const [c,r]=CHAIN[k].find.at,p=at('s',c,r);qMark.position.set(c+.5,p.y+1.25+.1*Math.sin(ms/300),r+.5);qBeam.position.set(c+.5,p.y+1.6,r+.5);qBeam.rotation.y=ms/1400;qBeam.material.opacity=.22+.1*Math.sin(ms/500);
        if(!still&&Math.random()<.06)emit(new THREE.Vector3(c+.3+Math.random()*.4,p.y+.2,r+.5),{n:1,colors:['#f0d060','#fff6c0'],up:1.4,speed:.1,life:1.4,size:.07});}}
    {const q=findQ(),on=!!(map&&S.L==='s'&&q&&q.st===1);QUESTS.bog.find.spots.forEach(([c,r],i)=>{const g=gCardsF[i],v=on&&!(q.s||[]).includes(i)&&S.seen.s[r*W+c]==='1';g.visible=v; // v0.30: Greta's ring
      if(v){const p=at('s',c,r),tw=Math.sin(ms/260+i*2.1);g.position.set(c+.5,p.y+.55+.06*tw,r+.5);g.material.opacity=.55+.45*Math.max(0,tw);g.material.rotation=ms/900+i;const sc=.5+.2*Math.max(0,tw);g.scale.set(sc,sc,1);
        if(!still&&Math.random()<.03)emit(new THREE.Vector3(c+.5,p.y+.5,r+.5),{n:3,colors:['#fff6c0','#ffffff'],ring:.3,speed:.6,life:.5,size:.05});}});}
    {const B=SECRETS.bees;if(B){if(!skep){skep=card('skep',1.05);skep.userData.kind='house';skep.userData.base.copy(at('s',B.at[0],B.at[1]));skep.visible=false;} // v0.38: the old skeps, and their bees by day
      const sv=!!map&&S.L==='s'&&!!(S.flags.finds&&S.flags.finds.bees);skep.visible=sv;if(sv){upd(skep,null,ms,dt);const bp=skep.userData.base,nr=Math.abs(S.px-B.at[0])+Math.abs(S.pz-B.at[1])<=10;
        if(nr&&!still&&beesOut()&&Math.random()<.3){const a=Math.random()*6.283,d=.3+Math.random()*2.6;emit(new THREE.Vector3(bp.x+Math.cos(a)*d,bp.y+.35+Math.random()*.6,bp.z+Math.sin(a)*d*.7),{n:1,colors:['#f0d060','#ffe890','#3a2a10'],speed:.7,up:.25,life:.9,size:.06,spread:.3});}
        if(nr&&!still&&honeyReady()&&Math.random()<.06)emit(new THREE.Vector3(bp.x+(Math.random()-.5)*.5,bp.y+.55,bp.z+.1),{n:1,colors:['#ffb020','#f0d060'],speed:.05,up:-.4,life:.8,size:.07});}
      else skep.userData.sh.visible=false;}}
    {const X=SECRETS.warden;if(X){if(!wdoor){wdoor=card('wdoor',1.6);wdoor.userData.kind='house';wdoor.userData.base.copy(at('d',X.at[0],X.at[1]+1));wdoor.userData.base.z-=.08;wdoor.rotation.x=-.2;wdoor.visible=false; // v0.39: a landmark halfway down the long west walk: a door and a kept lamp
        wlamp=new THREE.Sprite(new THREE.SpriteMaterial({map:glintTex,color:0xffa040,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));wlamp.renderOrder=7;scene.add(wlamp);}
      const got=!!(S.flags.finds&&S.flags.finds.warden),v=!!map&&S.L==='d'&&S.seen.d[X.at[1]*W+X.at[0]]==='1';wdoor.visible=v;wlamp.visible=v;
      if(got!==wdoorOpen){wdoorOpen=got;wdoor.material.map=mkTex(spr(got?'wdoor2':'wdoor'));wdoor.material.needsUpdate=true;}
      if(v){upd(wdoor,null,ms,dt);wdoor.userData.sh.visible=false;const b=wdoor.userData.base,fl=.75+.25*Math.sin(ms/170)*Math.sin(ms/53);wlamp.position.set(b.x,b.y+1.3,b.z+.1);const sc=(got?1.5:1.1)*(.85+.15*fl);wlamp.scale.set(sc,sc,1);wlamp.material.opacity=(got?.95:.7)*fl;
        if(!still&&Math.random()<.06)emit(new THREE.Vector3(b.x+(Math.random()-.5)*.2,b.y+1.3,b.z+.15),{n:1,colors:['#ffb040','#ffd890','#ff8020'],up:.5,speed:.08,life:1,size:.06});}}}
    {const F=(S.flags&&S.flags.finds)||{};for(const id in SECRETS){const X=SECRETS[id],[c,r]=X.at,p=at(X.L,c,r);let m=sCards[id];if(!m){m=sCards[id]=new THREE.Sprite(new THREE.SpriteMaterial({map:glintTex,color:0xf0d060,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));m.renderOrder=7;scene.add(m);} // v0.34: secrets: a small gold star where you found one
      const on=!!map&&S.L===X.L,got=!!F[id];m.visible=on&&got;if(m.visible){const tw=Math.sin(ms/700+c);m.position.set(c+.5,p.y+.95+.08*tw,r+.5);m.material.opacity=.8+.2*tw;m.material.rotation=ms/2400;m.scale.set(.85+.1*tw,.85+.1*tw,1);if(!still&&Math.random()<.05)emit(new THREE.Vector3(c+.5,p.y+.5,r+.5),{n:1,colors:['#f0d060','#fff6c0'],up:.6,speed:.1,life:1,size:.08});} // v0.35: the found star reads on a phone (was half the size, low)
      const near=on&&!got&&S.seen[X.L][r*W+c]==='1'&&Math.max(Math.abs(S.px-c),Math.abs(S.pz-r))<=4;
      if(near&&!still&&Math.random()<.22)emit(new THREE.Vector3(c+.15+Math.random()*.7,p.y+.25,r+.2+Math.random()*.6),{n:1,colors:['#e8f0d0','#fff6c0','#c8e0a0','#ffffff'],up:1,speed:.14,life:1.5,size:.09}); // v0.35: the ground gives it away more plainly
      if(near&&!sHint[id]){sHint[id]=1;sfx('shimmer');if(!still)emit(new THREE.Vector3(c+.5,p.y+.4,r+.5),{n:14,colors:['#fff6c0','#e8f0d0'],ring:.5,speed:.5,up:.5,life:.9,size:.08});}else if(!near&&sHint[id]&&Math.max(Math.abs(S.px-c),Math.abs(S.pz-r))>6)sHint[id]=0;
      if(id==='burners'&&got&&on&&burnersLit()&&!still){const fp=at('s',30,16);if(Math.random()<.4)emit(new THREE.Vector3(30.5+(Math.random()-.5)*.3,fp.y+.15,16.5),{n:1,colors:['#ff8c2a','#ffd060','#ffb040'],up:.9,speed:.12,life:.9,size:.09});if(Math.random()<.08)emit(new THREE.Vector3(30.5,fp.y+.6,16.5),{n:1,colors:['#5a5048','#3a3430'],up:1.2,speed:.08,life:2.2,size:.14});}}} // v0.35: the burners' fire at night // before it is found, the reeds give it away when you are close
    {const q=homeQ(),st=q?q.st:0,on=!!(map&&S.L==='s'&&(st===1||st===2));tamCard.visible=on;tMark.visible=tBeam.visible=on&&st===1; // v0.29: Tam
      if(on){const u=tamCard.userData,at0=st===1?QUESTS.thorn.home.at:(S.prev&&(S.prev[0]!==S.px||S.prev[1]!==S.pz)?S.prev:[S.px-1,S.pz]),t=at('s',at0[0],at0[1]);
        if(u.base.distanceTo(t)>4)u.base.copy(t);else{const dx=t.x-u.base.x;if(Math.abs(dx)>.05)u.face=dx<0?-1:1;u.base.lerp(t,.08);}
        upd(tamCard,null,ms,dt);tamCard.scale.x*=u.face;const wk=u.base.distanceTo(t)>.08;if(wk&&!still)tamCard.position.y+=Math.abs(Math.sin(ms/100))*.07;
        if(st===1){const [c,r]=at0,p=at('s',c,r);tMark.position.set(c+.5,p.y+1.05+.1*Math.sin(ms/300),r+.5);tBeam.position.set(c+.5,p.y+1.6,r+.5);tBeam.rotation.y=-ms/1400;tBeam.material.opacity=.22+.1*Math.sin(ms/500);
          if(!still&&Math.random()<.05)emit(new THREE.Vector3(c+.3+Math.random()*.4,p.y+.2,r+.5),{n:1,colors:['#f0d060','#fff6c0'],up:1.4,speed:.1,life:1.4,size:.07});}}
      else tamCard.userData.sh.visible=false;}
    pCards.forEach((m,i)=>{const u=m.userData,show=m.visible&&map;u.ask.visible=show&&!!S.cls&&folkNews(u.pk);if(u.kglow){const kv=u.kc.visible&&map;u.kglow.visible=kv;if(kv){u.kglow.position.set(u.kc.userData.base.x,u.kc.userData.base.y+.05,u.kc.userData.base.z+.3);u.kglow.material.opacity=.25+(1-light())*.55+.08*Math.sin(ms/170)+.05*Math.sin(ms/53);if(Math.random()<.04)emit(u.kc.userData.base.clone().add(new THREE.Vector3(.1,1.1,0)),{n:1,colors:['#8a8478','#6a665e'],up:.7,speed:.15,life:2.2,size:.16,grav:.4,grow:1.8,alpha:.45});}}if(u.glow){const lit=show&&S.folk&&S.folk.hild==='lit'&&light()<.95;u.glow.visible=lit;if(lit){u.glow.position.set(u.base.x+.4,u.base.y+.05,u.base.z+.2);u.glow.material.opacity=(1-light())*.9+.06*Math.sin(ms/260);}}
      if(!show){u.sh.visible=false;if(!map)m.visible=m.visible&&L==='s';return;}upd(m,null,ms,dt);m.scale.x=(hu.base.x<u.base.x?-1:1)*Math.abs(m.scale.x);if(!still)m.scale.y*=1+.02*Math.sin(ms/420+i*2);
      if(u.ask.visible)u.ask.position.set(u.base.x,u.base.y+1.3+.06*Math.sin(ms/300+i),u.base.z-.55);}); // v0.27: they turn to look at you
    if(cartCard.visible)upd(cartCard,null,ms,dt);else cartCard.userData.sh.visible=false;
    pCards.forEach(m=>{const kc=m.userData.kc;if(!kc)return;if(kc.visible)upd(kc,null,ms,dt);else kc.userData.sh.visible=false;}); // v0.37: Orrin's kiln
    beacons.forEach((m,i)=>{if(!m.visible){m.userData.sh.visible=false;return;}upd(m,null,ms,dt);
      if(S.lit&&S.lit[i]&&S.gutter&&S.gutter[i]){const k=Math.floor(ms/110+i*3)%5;m.material.map=beaconTex[k<2?0:1+(k%2)];if(!still&&map&&Math.random()<.18){const p=m.userData.base.clone();p.y+=.9;p.x+=(Math.random()-.5)*.5;emit(p,{n:1,colors:['#3a2a4a','#7a48b0','#dc84e6'],speed:.2,up:.7,life:1,size:.1,spread:.3});}} // v0.25: a guttering light flickers and smokes violet
      else if(S.lit&&S.lit[i]){m.material.map=beaconTex[1+(Math.floor(ms/160+i)%2)];if(!still&&map&&ms-lastEmber>90){lastEmber=ms;const p=m.userData.base.clone();p.y+=1.15;emit(p,{n:1,colors:['#f0d060','#d8782a','#fff6c0'],speed:.15,up:1.1,life:.9,size:.07,spread:.25});}}});
    lCards.forEach((m,i)=>{if(!m.visible){m.userData.sh.visible=false;return;}upd(m,null,ms,dt);m.material.map=lTex[light()<.9?Math.floor(ms/420+i)%2:0];m.scale.y=1;if(map&&!still&&light()<.9&&Math.random()<.05){const p=m.userData.base.clone();p.x+=.28;p.y+=1.02;emit(p,{n:1,colors:['#ffd860','#fff4c0'],speed:.08,up:.3,life:.7,size:.06,spread:.1});}}); // v0.25
    mobs.forEach((m,i)=>{const o=S.mobs[i];if(!o||!m.visible){m.userData.sh.visible=false;if(badges[i])badges[i].visible=false;return;}
      if(!(fight&&m===F)){const t=at(o.L,o.c,o.r);if(m.userData.base.distanceTo(t)>4)m.userData.base.copy(t);else m.userData.base.lerp(t,.35);}
      upd(m,m===F?hero:null,ms,dt);
      const T=o.tr&&TEMPER[o.tr],sz=T?T.size:1;if(sz!==1&&!(m.userData.die>0)){m.scale.x*=sz;m.scale.y*=sz;} // v0.13: tempers show in size and colour
      if(!(fight&&m===F&&m.userData.die>0)){const tn=S.c&&S.c.called===i?[1.25,.72+.18*Math.sin(ms/160),.66]:S.c&&S.c.behind&&S.c.behind.i===i?[.62,.6,.66]:T?T.tint:[1,1,1],fr=o.tr==='frenzied'?.12*Math.sin(ms/140):0;m.material.color.setRGB(Math.min(2,tn[0]+fr),tn[1],tn[2]);}
      const bd=badgeFor(i),show=!!T&&o.alive&&!fight&&m.visible&&!(m.userData.die>0);bd.visible=show; // v0.14: temper badge
      if(show){if(bd.material.map!==badgeOf(o.tr)){bd.material.map=badgeOf(o.tr);bd.material.needsUpdate=true;}const h=m.userData.size*sz;bd.position.set(m.userData.base.x,m.userData.base.y+h*.86+.24+.04*Math.sin(ms/400+i),m.userData.base.z-h*.56);}});
    if(fight&&F&&S.c&&S.c.hp>0&&S.c.hp<=S.c.maxHp*HURTAT&&!(F.userData.die>0)&&!still){const u=F.userData,h=u.size||1; // v0.38 (looks): a badly hurt foe sags, sways and pants: it may run, call or hide now
      F.scale.y*=.88;F.scale.x*=1.05;F.rotation.z+=Math.sin(ms/260)*.08;if(Math.random()<.09)emit(new THREE.Vector3(u.base.x+(Math.random()-.5)*.3*h,u.base.y+h*.78,u.base.z+.05),{n:1,colors:['#f4f0e0','#c8c4bc'],speed:.12,up:.55,life:.7,size:.07,grow:1.6,alpha:.7});
      if(S.c.sag!==S.c.key){S.c.sag=S.c.key;sfx('hurt');number(F,'badly hurt','#e07a6a','tag',-4);}}
    for(let i=S.mobs?S.mobs.length:0;i<badges.length;i++)badges[i].visible=false;
    {let ni=0;if(S.mobs&&!fight)S.mobs.forEach(o=>{if(!o.nest||!o.alive||o.L!==L||!S.seen[L]||S.seen[L][o.hr*W+o.hc]!=='1')return;const n=nestFor(ni++),p=at(L,o.hc,o.hr);n.position.set(p.x,p.y+.04,p.z-.12);n.visible=true;const eg=Math.min(3,o.eggs||0),tx=nestTexs[eg];if(n.material.map!==tx){n.material.map=tx;n.material.needsUpdate=true;}n.rotation.z=Math.sin(ms/1400+ni)*.12;const ful=eg>=NESTEGGS-1&&(o.hatched||0)<NESTHATCH,ps=ful?1+.07*Math.sin(ms/180):1;n.scale.set(ps,ps,1);if(ful&&!still&&Math.random()<.04)emit(new THREE.Vector3(p.x,p.y+.15,p.z-.1),{n:1,colors:['#f2ead2','#ffd060'],up:.5,speed:.1,life:.7,size:.07}); /* v0.38: a full nest throbs */});for(let i=ni;i<nests.length;i++)nests[i].visible=false;}
    if(slash.visible){const su=slash.userData;su.t+=dt/.2;if(su.t>=1||!fight)slash.visible=false;else{slash.rotation.set(-.6,0,su.dir>0?.9-su.t*2.2:-(.9-su.t*2.2)+Math.PI);const s=.8+su.t*.5;slash.scale.set(s,s,1);slash.material.opacity=Math.min(1,(1-su.t)*2.2);}}
    { const g=map?nextGoal():null;pillar.visible=!!g; // v0.13: the goal pillar breathes
      if(g){const p=at(g.L,g.c,g.r);pillar.position.copy(p);const k=.75+.25*Math.sin(ms/500);pillar.children.forEach(m=>m.material.opacity=k);pillar.scale.set(1+.08*Math.sin(ms/330),1,1);
        if(!still&&ms-lastGoalP>160){lastGoalP=ms;const q=p.clone();q.y+=.3;emit(q,{n:1,colors:['#fff6c0','#f0d060'],speed:.1,up:1.6,life:1.1,size:.08,spread:.6});}
        if(g.id!==lastGoal){if(lastGoal!==-1)sfx('goal');lastGoal=g.id;}} }
    if(mark.visible){markT+=dt;const s=.6+markT*1.4;mark.scale.set(s,s,1);mark.material.opacity=Math.max(0,1-markT/.7);if(markT>.7)mark.visible=false;}
    if(bell.visible){
      if(bellDrop){bellDrop.t+=dt/.24;const k=Math.min(1,bellDrop.t);bell.userData.base.lerpVectors(bellDrop.from,bellDrop.to,k*k);
        if(k>=1&&!bellDrop.done){bellDrop.done=1;shake=.6;emit(bellDrop.mid,{n:18,colors:['#f0d060','#fff6c0','#c89a3a'],speed:3,life:.5,size:.14,grav:-4});}
        if(bellDrop.t>1.9){bell.visible=false;bellDrop=null;}}
      else bell.userData.base.y+=Math.sin(ms/200)*.004;
      upd(bell,null,ms,dt);
    }
    parts.forEach(m=>{const u=m.userData;if(u.life<=0)return;u.life-=dt;if(u.life<=0){m.visible=false;return;}
      m.position.addScaledVector(u.vel,dt);u.vel.y+=u.grav*dt;const a=u.life/u.max,s=u.size*(1+u.grow*(1-a));m.scale.set(s,s,1);m.material.opacity=Math.min(1,a*1.6)*u.alpha;});
    if(map&&!still&&ms-lastSmoke>420&&lay.smokers.length){lastSmoke=ms;const s=lay.smokers[Math.floor(Math.random()*lay.smokers.length)];emit(new THREE.Vector3(s[0],s[1],s[2]),{n:1,colors:L==='d'?['#8a7aa8','#6a5a80']:['#c8c0b8','#a8a098'],speed:.12,up:.55,life:2.4,size:.2,grow:1.6,alpha:.55,spread:.05});}
    if(map&&!still&&L==='s'&&!isArenaL(L)&&Math.random()<(light()<.62?.35:.08)){const c=S.px+Math.round((Math.random()-.5)*12),r=S.pz+Math.round((Math.random()-.5)*10),t=tileAt('s',c,r); // v0.37 (looks): the surface walks live: fireflies over the grass and reeds by night, seed-fluff on the wind by day; none in the dream
      if('.:r,'.includes(t)&&S.seen.s[r*W+c]==='1'&&!dreamAt(c,r)&&!(c===S.px&&r===S.pz)){const p=at('s',c,r).clone();p.x+=(Math.random()-.5)*.8;p.z+=(Math.random()-.5)*.8;
        if(light()<.62){p.y+=.25+Math.random()*.5;emit(p,{n:1,colors:t==='r'?['#b8ff9a','#e0ff8a']:['#f0ff9a','#d8ff70','#fff2a0'],up:.12,speed:.22,life:2.8,size:.11,spread:.2,alpha:1});}
        else{p.y+=.35+Math.random()*.4;emit(p,{n:1,colors:['#fffbe8','#f4eed8'],up:.06,speed:.35,life:2.8,size:.045,spread:.2,grav:-.02,alpha:.8});}}}
    if(map&&!still&&L==='d'&&lay.mossers&&Math.random()<.22){const near=lay.mossers.filter(m=>Math.abs(m[0]-S.px)+Math.abs(m[2]-S.pz)<9&&S.seen.d[Math.floor(m[2])*W+Math.floor(m[0])]==='1');if(near.length){const s=near[Math.floor(Math.random()*near.length)];emit(new THREE.Vector3(s[0]+(Math.random()-.5)*.6,s[1],s[2]+(Math.random()-.5)*.5),{n:2,colors:['#7af0d0','#b8fff0','#5ad0b0'],up:.4,speed:.05,life:1.8,size:.09,spread:.15});}} // v0.36: spores drift up from the glow-moss
    if(fight&&F)focus.lerp(hu.base.clone().lerp(F.userData.base,.5),.12);else focus.lerp(hu.base,.12);
    const fd=fight&&F?Math.hypot(F.userData.base.x-hu.base.x,F.userData.base.z-hu.base.z):0;kick*=.9;
    zm+=((fight?Math.min(1.02,.68+.07*fd)-.1*kick:zoomed?2.6:1.5)-zm)*(kick>.05?.3:.12);
    const fz=L==='d'?.6:1;scene.fog.near=16*Math.max(zm,1)*fz;scene.fog.far=38*Math.max(zm,1)*fz;
    shake*=.85;const sx=shake>.02?(Math.random()-.5)*shake:0,sy=shake>.02?(Math.random()-.5)*shake:0;
    const OC=fight&&L==='A_oruun'?(window.__ORUC||{h:8.5,d:10,ly:2}):null; // visuals live: Oruun's fight is framed lower, so he towers over the arena
    if(OC){cam.position.set(focus.x+sx,focus.y+OC.h*zm+sy,focus.z+OC.d*zm);cam.lookAt(focus.x+sx,focus.y+OC.ly,focus.z-.6);}else{
    cam.position.set(focus.x+sx,focus.y+12*zm+sy,focus.z+8.5*zm);cam.lookAt(focus.x+sx,focus.y+(fight?.5:0),focus.z-.6);}
    mists.forEach(m=>{m.position.x=m.userData.x+Math.sin(ms/4000+m.userData.ph)*1.6;});
    for(let i=0;i<MN;i++){const o=mo[i];o[1]=(o[1]+dt*o[3])%5;mp[i*3]=focus.x+o[0]+Math.sin(ms/1500+i)*.3;mp[i*3+1]=focus.y+.2+o[1];mp[i*3+2]=focus.z-2+o[2];}
    mgeo.attributes.position.needsUpdate=true;
    { const nt=L==='s'&&light()<.7,dd=L==='d';amb.material.color.set(dd?0x9a8ab8:nt?0xc8ff70:0xfff0b0);amb.material.size=nt?.13:.08;amb.material.opacity=dd?.45:nt?.9*(0.6+0.4*Math.sin(ms/300)):.55;
      for(let i=0;i<AN;i++){const o=ao2[i];o[3]+=dt*o[4];const x=focus.x+o[0]+Math.sin(o[3])*(nt?.6:.3),y=focus.y+.3+o[1]+(nt?Math.sin(o[3]*1.7)*.3:(o[3]*.15)%3),z=focus.z-2+o[2]+(dd?0:Math.cos(o[3]*.7)*.4);
        ap[i*3]=x;ap[i*3+1]=dd?focus.y+.2+((o[1]+o[3]*.05)%2.5):y;ap[i*3+2]=z;}ageo.attributes.position.needsUpdate=true; }
    $('vig').style.opacity=L==='d'?1:Math.min(1,.55+(1-light())*.6);
    ORU.update(ms/1000,dt,F);
    LU.uLan.value.x=hero.position.x;LU.uLan.value.y=hero.position.z-.12; // visuals pass: the lantern walks with the hero
    if(V2.on)V2.draw(ms,dt,hero,F);else if(PX.on)PX.draw(ms,dt,hero.userData,F,fight);else PP.draw(still?0:ms);
  }
  $('gl').addEventListener('click',e=>{
    if(S.screen==='combat'&&!busy){const b=$('gl').getBoundingClientRect();ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:-(e.clientY-b.top)/b.height*2+1},cam);
      const hit=ray.intersectObject(LAY[S.L].land)[0];if(hit){const q=hit.point.clone().addScaledVector(ray.ray.direction,.02);act('cmove',Math.floor(q.x)+','+Math.floor(q.z));}return;}
    if(S.screen!=='map'||busy||worldBusy)return;audio.unlock();
    const b=$('gl').getBoundingClientRect();
    ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:-(e.clientY-b.top)/b.height*2+1},cam);
    const mh=ray.intersectObjects(mobs.filter(m=>m.visible))[0];
    let c,r;
    if(mh){const i=mobs.indexOf(mh.object);c=S.mobs[i].c;r=S.mobs[i].r;}
    else{const lay=LAY[S.L],hit=ray.intersectObjects([lay.land,lay.props])[0];if(!hit)return;
      const q=hit.point.clone().addScaledVector(ray.ray.direction,.02);c=Math.floor(q.x);r=Math.floor(q.z);}
    if(!mh){const ph=ray.intersectObjects(pCards.filter(m=>m.visible))[0];if(ph){const k=PEOPLE[ph.object.userData.pk].at;c=k[0];r=k[1];}}
    if(!mh){const bh=ray.intersectObjects(beacons.filter(m=>m.visible))[0];if(bh){const i=beacons.indexOf(bh.object);c=BEACONS[i][0];r=BEACONS[i][1];}}
    if(S.L==='s'&&tileAt('s',c,r)==='G'&&Math.abs(c-S.px)+Math.abs(r-S.pz)<=1){act('seals');return;}
    if(tapTile(c,r)){const p=at(S.L,c,r);mark.position.set(p.x,p.y+.05,r+.5);mark.visible=true;markT=0;ov.visible=false;sfx('ui');}
    else status();
  });
  window.addEventListener('resize',fit);
  requestAnimationFrame(frame);
  return {sync,status,play:q=>q.forEach(f=>setTimeout(()=>run(f),f.t)),cells:()=>nCell,fps:()=>fpsAvg};
}
document.addEventListener('keydown',e=>{
  const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
  if(!d||S.screen!=='map'||busy||worldBusy)return;e.preventDefault();tapTile(S.px+d[0],S.pz+d[1]);
});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;act(b.dataset.a,b.dataset.v);});
function start(d){if(d&&d.screen&&(d.dream||d.screen==='title'))S=fixSave(d);
  try{world=buildWorld();}catch(e){$('stat').textContent='The 3D view could not start on this device ('+e.message+').';}
  render();}
window.claude?.hot?.snapshot?.(()=>S);
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
/* ---------- visuals pass (19 Dec): the title screen's backdrop. A pixel-art night over the valley: the lake where Oruun sleeps
   (his face under the water, breathing), the far hills, an Emberlight burning on the near hill with moths round it, Emberfall's
   windows, stars. Drawn small and scaled up crisp; it only runs while the title is on screen. ---------- */
const TBG=(()=>{if(window.NOFX)return {draw(){}}; /* v0.38: the headless bots (sim.js, fights.js) have no canvas: the title scene sat at module level and stopped them */const off=document.createElement('canvas'),x=off.getContext('2d');let last=0,st=null,mo=null;
  const R=mulberry(4242),px=(c,i,j,w=1,h=1)=>{x.fillStyle=c;x.fillRect(i|0,j|0,w|0||1,h|0||1);};
  function hills(W,y0,amp,seed,col){const r=mulberry(seed);let h=y0;x.fillStyle=col;for(let i=0;i<W;i++){h+=((r()-.5)*amp);h=Math.max(y0-amp*3,Math.min(y0+amp,h));x.fillRect(i,h|0,1,999);}}
  function draw(cv,t){
    const W=128,H=Math.max(150,Math.min(300,Math.round(W*cv.clientHeight/Math.max(1,cv.clientWidth)))),T=Math.max(60,Math.min(H*.36,cv.clientHeight?H*(cv.clientHeight-500)/cv.clientHeight:H*.3))|0; // T: the scene's height, above the words
    if(off.width!==W||off.height!==H){off.width=W;off.height=H;st=null;}
    if(!st){st=[];for(let i=0;i<70;i++)st.push([R()*W,R()*T*.5,R(),R()<.15]);mo=[];for(let i=0;i<7;i++)mo.push([R()*6.28,R()*6.28,.6+R()*.8]);}
    const hz=T*.42|0,lk=T*.76|0;
    const g=x.createLinearGradient(0,0,0,hz);g.addColorStop(0,'#07060f');g.addColorStop(.6,'#151030');g.addColorStop(1,'#2d1d45');x.fillStyle=g;x.fillRect(0,0,W,hz+2);x.fillStyle='#0b0d0c';x.fillRect(0,lk,W,H);
    st.forEach(([a,b,p,big])=>{const v=.45+.55*Math.sin(t/700+p*40);px(`rgba(230,225,255,${v.toFixed(2)})`,a,b);if(big&&v>.8){px('rgba(230,225,255,.35)',a-1,b);px('rgba(230,225,255,.35)',a+1,b);px('rgba(230,225,255,.35)',a,b-1);px('rgba(230,225,255,.35)',a,b+1);}});
    const mx=W*.8|0,my=Math.max(8,T*.16)|0;for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){if(i*i+j*j<=36&&(i-3)*(i-3)+(j+2)*(j+2)>30)px(i*i+j*j>26?'#c8c2a8':'#ece6cc',mx+i,my+j);}
    hills(W,hz-10,2.2,11,'#1c1634');hills(W,hz-4,1.6,23,'#141026');
    // the lake, and the sleeper under it
    const lg=x.createLinearGradient(0,hz,0,lk);lg.addColorStop(0,'#1a1238');lg.addColorStop(1,'#0c0a1c');x.fillStyle=lg;x.fillRect(0,hz,W,lk-hz+1);
    const br=.5+.5*Math.sin(t/1900),cx=W*.5,cy=(hz+lk)/2;
    const fg=x.createRadialGradient(cx,cy,2,cx,cy,W*.34);fg.addColorStop(0,`rgba(150,70,200,${(.22+.16*br).toFixed(2)})`);fg.addColorStop(1,'rgba(150,70,200,0)');x.fillStyle=fg;x.fillRect(0,hz,W,lk-hz);
    const ec=`rgba(240,170,255,${(.45+.35*br).toFixed(2)})`;for(const s of[-1,1])for(let i=-6;i<=6;i++){const yy=cy+1-Math.round(i*i/14);px(ec,cx+s*15+i,yy);}
    for(let i=-4;i<=4;i++)px(`rgba(240,170,255,${(.25+.25*br).toFixed(2)})`,cx+i,cy+9-Math.round(Math.abs(i)/3));
    for(let k=0;k<7;k++){const yy=hz+3+k*((lk-hz)/7)|0,o=(t/90+k*23)%W,w=6+k%3*4;px('rgba(120,140,220,.28)',o,yy,w,1);px('rgba(120,140,220,.28)',o-W,yy,w,1);}
    for(let k=0;k<5;k++)px('rgba(232,228,208,.5)',mx-3+Math.sin(t/400+k)*2,hz+4+k*3,5-k%2*2,1); // the moon on the water
    const mi=(t/120)%(W*2);for(let k=0;k<3;k++){x.fillStyle='rgba(170,110,220,.10)';x.fillRect((mi+k*70)%(W+60)-60,hz+2+k*4,46,3);}
    // the near hill: Emberfall's roofs and windows, and an Emberlight
    hills(W,lk+4,1.2,37,'#0b0f0c');
    const hs=[[W*.62,lk+3],[W*.7,lk+1],[W*.79,lk+4],[W*.87,lk+2]];
    hs.forEach(([a,b],i)=>{a|=0;b|=0;x.fillStyle='#090b0a';x.fillRect(a-5,b-4,11,7);for(let k=0;k<6;k++)x.fillRect(a-5+k,b-4-k,11-2*k,1);
      const on=Math.sin(t/(900+i*130)+i*2)>-.85;px(on?'#f0c060':'#3a2a18',a-2,b-1,2,2);if(i%2)px(on?'#f0c060':'#3a2a18',a+2,b-1,2,2);
      if(on){const wg=x.createRadialGradient(a,b,0,a,b,9);wg.addColorStop(0,'rgba(240,180,80,.22)');wg.addColorStop(1,'rgba(240,180,80,0)');x.fillStyle=wg;x.fillRect(a-9,b-9,18,18);}});
    const bx=W*.2|0,by=lk+1;x.fillStyle='#090b0a';x.fillRect(bx-1,by-6,3,8);x.fillRect(bx-3,by-7,7,2);
    const fl=.75+.25*Math.sin(t/90)*Math.sin(t/37);const bg=x.createRadialGradient(bx,by-9,0,bx,by-9,22*fl);bg.addColorStop(0,'rgba(255,190,90,.45)');bg.addColorStop(1,'rgba(255,150,60,0)');x.fillStyle=bg;x.fillRect(bx-24,by-32,48,48);
    px('#ff9a3a',bx-2,by-10,5,3);px('#ffd070',bx-1,by-11-(fl>.85?1:0),3,3);px('#fff4c0',bx,by-11,1,2);
    for(let k=0;k<4;k++){const a=(t/600+k*1.7)%1;px(`rgba(255,200,120,${(1-a).toFixed(2)})`,bx+Math.sin(k*9+t/300)*2,by-12-a*14);}
    mo.forEach(([a,b,s])=>{const xx=bx+Math.sin(t/700*s+a)*9,yy=by-12+Math.sin(t/430*s+b)*6,f=Math.sin(t/60+a*9)>0;px('#e8e0c8',xx,yy);px('rgba(232,224,200,.7)',xx+(f?1:-1),yy-(f?1:0));});
    for(let k=0;k<9;k++){const a=(t/5200+k*.37)%1,xx=(k*41+Math.sin(t/1300+k)*6)%W,yy=lk+8+((k*29)%Math.max(8,H-lk-16)),v=Math.max(0,Math.sin(t/500+k*2));if(v>.2)px(`rgba(216,255,112,${(v*.8).toFixed(2)})`,xx,yy-a*6);} // fireflies over the dark fields
    const sc=x.createLinearGradient(0,lk,0,H);sc.addColorStop(0,'rgba(20,17,24,0)');sc.addColorStop(.25,'rgba(20,17,24,.55)');sc.addColorStop(1,'rgba(20,17,24,.9)');x.fillStyle=sc;x.fillRect(0,lk,W,H-lk);
    if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}cv.getContext('2d').drawImage(off,0,0);}
  function loop(ms){const cv=document.getElementById('tbg');if(cv&&ms-last>70){last=ms;try{draw(cv,ms);}catch(e){}}requestAnimationFrame(loop);}
  requestAnimationFrame(loop);return {draw};})();
