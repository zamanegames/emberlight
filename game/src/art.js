/* ---------- pixel art: 16x16 drawings (left half, mirrored), smoothed up to 32x32, then shaded and detailed ---------- */
const K='#1a1410';
const PAL={k:K,G:'#4a8f32',L:'#6ab044',g:'#2f6a24',b:'#5a3a1e',B:'#7a5230',S:'#a8a49c',s:'#8a8680',W:'#f4f0e0',d:'#5c5852',
 R:'#a84a32',r:'#c86a4a',w:'#d8c8a0',Y:'#f0d060',H:'#b8bcc4',h:'#8a8e98',f:'#e8b890',O:'#d8782a',C:'#3a6ab8',P:'#7a48b0',p:'#4a2a70',
 M:'#ff8af0',o:'#c89a3a',m:'#5a4a6a',e:'#f0e060',T:'#4aa890',t:'#2a7a6a',D:'#1a5a50',v:'#3a5a2a',N:'#8a6a3a',n:'#6a4a2a',E:'#e04a3a',
 x:'#3a2a1a',l:'#d8b84a',q:'#5a4a3a'};
const E8='........';
const SPR={
 hero:{rows:[E8,'.....kkk','....kHHH','....kHhh','....kfff','....kfkf','...kkOOO','..kCkOOO','..kCCkOO','..kCCCkk','..kfCCCC','...kkCCl','....kCCC','....kqqk','....kxxk','....kkkk']},
 vessa:{rows:[E8,'..kk....','.kWWk..k','kWWWWk.k','kWoWWWkm','kWWWWWke','.kWWWWkm','.kwWWWkm','kwwwWkkm','kwowwk.m','kwwwwk.m','.kwwk..k','..kk....',E8,E8,E8]},
 hob:{rows:[E8,'....vkkk','...kkTTT','..kTTTTT','..kTTeTT','..kTTTTT','.kTTTTkk','.kTtTTTT','kTTtTTTT','kTttTTTT','kTttTTTt','kttkTTtt','.kk.kttt','....kttk','...kDDDk','...kkkkk']},
 brakka:{rows:['.k...k..','kGk.kGk.','kGkkkGkk','.kNNNNNN','kkNNNNNN','GkNENNNN','kkNNNNNN','.kNNkkkk','kkNNNNNN','GknNNNNN','kknnNNNN','.knnnNNn','.knnknnn','.knk.knn','.kkk.kkk',E8]},
 aldous:{rows:['....YYYY','...Y....','...Ykkkk','...kSSSS','..kSSkkk','..kSkkkk','..kSkkek','..kSSkkk','.kSSSSSS','.kSsSSSS','kSSsSSSS','kSssSSSS','kSssSSSS','kSsssSSS','kkssssss','.kkkkkkk']},
 oruun:{rows:['...kkkkk','..kPPPPP','.kPPPPPP','kPPkkkkk','kPkWWWMM','kPkWWMMk','kPPkkkkk','kPPPPPPP','.kPPpPPP','kkPppPPP','kPPppPPP','kPpkpPPP','kPpkpppP','kkpkpppp','..kkpkkp','...kkkkk']},
 stray:{rows:[E8,E8,E8,E8,'....kkkk','...kpppp','..kppppp','..kpMppp','..kppppp','.kpppppk','.kppkppp','.kpk.kpp','..k...kk',E8,E8,E8]},
 wisp:{rows:[E8,'.....kkk','....kMMM','...kMMWW','...kMWWW','...kMWWW','...kMMWW','....kMMM','.....kMM','......kM','.......k',E8,E8,E8,E8,E8]},
 tree:{rows:['....kkkk','..kkGLLG','.kGLLLLG','kGLLLGGG','kGLLGGGG','kGLGGGGG','kGGGGGGg','kgGGGGgG','.kgGGggG','..kggggg','...kkkbB','......bB','......bB','.....kbB','....kbbB','.....kkk'],shade:{G:'g',L:'G',B:'b'}},
 pine:{rows:['.......k','......kG','.....kGL','......kG','.....kGL','....kGLG','.....kGG','....kGLG','...kGLGG','..kGLGGG','...kkGGG','..kGLGGG','.kGGGGGG','..kkkkbB','......bB','......kk'],shade:{G:'g',L:'G',B:'b'}},
 rock:{rows:[E8,E8,E8,E8,E8,'.....kkk','...kkSSS','..kSSWSS','.kSSWSSS','.kSSSSSs','kSSSSsss','kSSsssss','kssssssd','.kdddddd','..kkkkkk',E8],shade:{S:'s',s:'d',W:'S'}},
 house:{rows:[E8,'.......k','......kR','.....kRr','....kRrR','...kRrRR','..kRrRRR','.kRrRRRR','kkkkkkkk','.kwwwwww','.kwYYwwb','.kwYYwwb','.kwwwwwb','.kwwwwwb','.kkkkkkk',E8],shade:{r:'R',w:'o'}},
 column:{rows:[E8,E8,'.....kkk','....kSSS','....kkSS','.....kSs','.....kSs','.....kSs','.....kSs','.....kSs','.....kSs','.....kSs','....kkSs','....kSSS','....kkkk',E8],shade:{S:'s',s:'d'}},
 grave:{rows:[E8,E8,E8,E8,E8,E8,'......kk','.....kSS','....kSSS','....kSSd','....kSdd','....kSSd','....kSSS','...kkSSS','...kgggg','....kkkk'],shade:{S:'s'}},
 bramble:{rows:[E8,E8,E8,E8,E8,'..k...k.','.kgk.kGk','kgGgkGgG','.kgGGgEg','kgGgGGgG','kGgEgGgg','.kgGggGg','kgGgGgEg','.kgggggg','..kkkkkk',E8]},
 fence:{rows:[E8,E8,E8,E8,E8,E8,E8,'.kk...kk','.kBk..kB','kBBBBBBB','kbbbbbbb','.kBk..kB','kBBBBBBB','kbbbbbbb','.kBk..kB','.kkk..kk']},
 well:{rows:[E8,'...kkkkk','..kRRRRR','.kRrrrrr','.kkkkkkk','...kb...','...kb..k','...kb..k','..kkkkkk','.kSSsSSs','.kSsSSsS','.kSSsSSs','.kSsSSsS','.kkkkkkk',E8,E8]},
 mill:{rows:[E8,E8,E8,'......kk','.....kRR','....kRRR','....kkkk','....kwww','....kwww','....kwwY','...kwwww','...kwwww','...kwwwb','...kwwwb','...kkkkk',E8],shade:{w:'o'}},
 idol:{rows:[E8,E8,E8,E8,'.....kkk','....kSSS','...kSSkk','...kSkMM','...kSSkk','....kSSS','.....kSS','.....kSs','....kkSs','...kSSSS','...kkkkk',E8],shade:{S:'s'}},
 tuft:{rows:[E8,E8,E8,E8,E8,E8,E8,E8,E8,E8,'..k...k.','.kLk.kLk','.kGLkLGk','kGLGLLGL','.kGGLGGL','..kkkkkk']},
 flowers:{rows:[E8,E8,E8,E8,E8,E8,E8,E8,E8,'..W...Y.','.WYW.YEY','..W...Y.','..G..MG.','.GG.MWMG','..G..MG.',E8]},
 bell:{rows:[E8,'.......k','......kY','.....kYY','....kYYY','....kYYY','....kYYY','...kYYYY','...kYYYY','..kYYYYY','..kYYYYY','.kkkkkkk','......kY','......kk',E8,E8],shade:{Y:'o'}},
 i_shield:{rows:[E8,'.kkkkkkk','.kCCCCCW','.kCCCCCW','.kCCCCCW','.kCCCCCW','.kCCCCCW','.kCCCCCW','..kCCCCW','..kCCCCW','...kCCCW','....kCCW','.....kCW','......kk',E8,E8],shade:{C:'p'}},
 i_potion:{rows:[E8,'.....kkk','.....kBB','......kk','......kW','......kW','.....kEE','....kEEE','...kEEEE','...kEEEE','...kEEEE','...kEEEE','....kEEE','.....kkk',E8,E8],shade:{E:'R'}},
 skarn:{rows:['...k....','..kmk.kk','..kmmkmm','...kmmmm','..kmmemm','..kmmmmY','...kmmYY','.kkmmmkY','kmmCmmmm','kmCCmmmm','kmCmmmmm','kCCmkmmm','kCmk.kmm','.kk..kYk','.....kYk','......kk']},
 cinder:{rows:['...E..E.','..EOE.EO','..kOOEOO','.kOOYOOO','.kOYkfff','..kOkfkf','..kOkfff','...kkfff','..kkRRRR','.kRRRwww','.kfRRwww','.kkRRwww','..kRRRww','..kRRRRR','..kkRRRR','...kkkkk']},
 twin:{rows:[E8,'..kkkkk.','.kSSSSSk','.kSkSSSk','.kSSSSSk','.kSSkkSk','..kSSSSk','...kkkkk','..kssssS','.ksSssSS','.ksSssSS','.kssSssS','..ksssss','..kssksk','..kkk.kk',E8],shade:{S:'s',s:'d'}},
 chest:{rows:[E8,E8,E8,E8,E8,E8,E8,'..kkkkkk','.kBBBBBB','.kBBBBBY','.kkkkkkY','.kbbbbbY','.kbbbbbb','.kbbbbbb','.kkkkkkk',E8]},
 thicket:{rows:[E8,E8,E8,E8,E8,'..k...k.','.kLk.kGk','kLGgkGLG','.kLGGgLg','kLGgGGLG','kGgLgGgL','.kLGLgGg','kLGgGLLg','.kgLgggg','..kkkkkk',E8]},
 i_bolt:{rows:[]},i_flame:{rows:[]},i_echo:{rows:[]},
 i_sword:{rows:[]},i_back:{rows:[]},i_veil:{rows:[]},i_wave:{rows:[]},i_thorn:{rows:[]},i_moon:{rows:[]}
};
SPR.apple=SPR.tree;
SPR.oruun.pal={P:'#2a1e5c',p:'#181036'}; // visuals live 21 Dec: Oruun is made of night sky
SPR.house2={rows:SPR.house.rows,shade:{r:'R',w:'o'},pal:{R:'#4a5a7a',r:'#6a7a9a'}};
const DETAIL={
 hero(p){p('#fff',12,10);p('#fff',18,10);p('#f0d060',15,22,2,2);p(K,24,9,1,18);p('#7a5230',25,10,2,17);p(K,22,6,8,1);p(K,21,7,1,6);p(K,30,7,1,6);p('#c8ccd4',22,7,8,5);p('#8a8e98',22,12,8,1);p('#eef0f4',23,8,5,1);},
 vessa(p){p(K,13,2,1,4);p(K,18,2,1,4);p('#f0e060',12,1,2,2);p('#f0e060',18,1,2,2);p('#c89a3a',5,7,3,3);p('#c89a3a',24,7,3,3);p(K,6,8);p(K,25,8);},
 hob(p){p(K,13,13,6,1);p(K,11,9);p(K,20,9);p('#7fd8c8',6,27,1,3);p('#7fd8c8',24,24,1,3);p('#7fd8c8',10,30,1,2);},
 brakka(p){p('#f4f0e0',11,14,2,4);p('#f4f0e0',19,14,2,4);p('#fff',11,10);p('#fff',21,10);},
 aldous(p){p(K,12,21,8,1);p('#f0d060',13,22,6,5);p('#c89a3a',13,26,6,1);p('#f8e890',14,22,1,4);p(K,15,27,2,2);},
 oruun(p){p(K,15,8,2,4);p('#fff',13,8,1,1);p('#ff8af0',15,13,2,2);p('#ff8af0',15,16,2,1);[[9,18],[21,20],[12,25],[19,27],[7,23],[24,15],[15,22]].forEach(([i,j],n)=>p(n%3?'#c8b0ff':'#fff',i,j));},
 wisp(p){p('#fff',14,8,2,2);},
 apple(p){[[8,6],[21,8],[12,14],[22,15],[6,13],[16,4],[15,10]].forEach(([x,y])=>{p('#e04a3a',x,y,2,2);p('#ff9a8a',x,y);});},
 mill(p,x,frame){
  x.save();x.translate(16,11);x.rotate(frame?Math.PI/4:0);
  for(let a=0;a<4;a++){x.rotate(Math.PI/2);x.fillStyle=K;x.fillRect(-2,-1,15,5);x.fillStyle='#e8dcc0';x.fillRect(-1,0,13,3);x.fillStyle='#b8a888';x.fillRect(2,2,10,1);}
  x.restore();p(K,14,9,4,4);p('#7a5230',15,10,2,2);},
 i_sword(p){for(let i=0;i<17;i++){p('#eef0f4',25-i,4+i,2,2);p('#8a8e98',26-i,6+i);}for(let j=0;j<8;j++)p('#e8c25a',5+j,17+j,2,2);p('#7a5230',5,24,3,3);p('#7a5230',3,26,3,3);p(K,2,28,2,2);},
 i_back(p){p('#e8dfc8',9,14,17,4);for(let j=0;j<8;j++)p('#e8dfc8',4+j,15-j,1,2+2*j);},
 i_veil(p){[[7,9,6],[16,6,7],[22,14,5],[11,18,7],[20,22,4],[5,21,3]].forEach(([x,y,s])=>{p('#d8c8a0',x,y,s,s);p('#f4f0e0',x,y,s-2,1);});},
 i_wave(p){for(let x=2;x<30;x++){const y=9+Math.round(3*Math.sin(x/3));p('#5a96cc',x,y,1,3);p('#cfe4f0',x,y);p('#7fc8d8',x,y+10,1,3);}},
 i_thorn(p){p('#4a8f32',15,3,2,26);[[10,7],[17,12],[10,17],[17,22]].forEach(([x,y])=>{p('#6ab044',x,y,5,2);p(K,x===10?9:22,y);});p('#e04a3a',14,2,4,3);},
 skarn(p){p('#fff',11,8);p('#fff',21,8);p('#f8e890',15,10,2,1);},
 cinder(p){p('#fff8c0',15,2,2,3);p(K,13,12,6,1);},
 twin(p){p('#dc84e6',6,6);p('#dc84e6',24,6);},
 chest(p){p('#f8e890',15,19,2,3);p('#fff',15,19);},
 i_bolt(p){for(let y=2;y<15;y++)p('#f0d060',Math.round(19-(y-2)*.55),y,6,1);p('#f0d060',9,13,15,3);for(let y=15;y<30;y++)p('#f0d060',Math.round(19-(y-15)*.75),y,Math.max(1,5-Math.floor((y-15)/4)),1);for(let y=3;y<13;y++)p('#fff6c0',Math.round(20-(y-2)*.55),y);},
 i_flame(p){for(let y=3;y<30;y++)for(let x=4;x<28;x++){const w=y<18?(y-2)*.55:Math.sqrt(Math.max(0,90-(y-20)**2));if(Math.abs(x-16)<w)p(y<9?'#e04a3a':'#d8782a',x,y);}for(let y=14;y<29;y++)for(let x=9;x<23;x++)if((x-16)**2+(y-22)**2<30)p('#f0d060',x,y);},
 i_echo(p){for(let y=2;y<30;y++)for(let x=2;x<30;x++){const d=Math.hypot(x-16,y-16);if(Math.abs(d-6)<1.1)p('#e8f4ff',x,y);else if(Math.abs(d-12)<1.1)p('#7fc8d8',x,y);}p('#fff',15,15,2,2);},
 i_moon(p){for(let y=4;y<28;y++)for(let x=4;x<28;x++){const a=(x-16)**2+(y-16)**2<121,b=(x-21)**2+(y-13)**2<90;if(a&&!b)p('#dc84e6',x,y);}}
};
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mul=(h,f)=>{const c=hex(h).map(v=>Math.max(0,Math.min(255,Math.round(v*f))));return `rgb(${c})`;};
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const sprCache={};
function spr(name,frame){ // 32x32 canvas
  if(window.B4&&B4.npc[name])return B4.npc[name];
  const B=window.ART;if(B&&B.map[name]){const k='art|'+name;if(sprCache[k])return sprCache[k];const i=B.img[B.map[name]];
    if(i){const s=Math.max(i.width,i.height),c=document.createElement('canvas');c.width=c.height=s;c.getContext('2d').drawImage(i,(s-i.width)/2,s-i.height);c.art=B.size[name]||0;if(name==='mothling')c.frames=B.img['mothling-flutter']||null;c.anim=B.anim&&B.anim[name]||null;return sprCache[k]=c;}}
  const key=name+'|'+(frame||0);if(sprCache[key])return sprCache[key];
  const cv=document.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d');
  const p=(c,i,j,w=1,h=1)=>{x.fillStyle=c;x.fillRect(i,j,w,h);};
  if(name==='reeds'){
    const rng=mulberry(7);
    for(let c=1;c<31;c+=2){const h=12+Math.floor(rng()*14),o=frame&&h>18?1:0;p(rng()<.5?'#6ab044':'#4a8f32',c,32-h,1,h);p('#3a6224',c+1,32-h+4,1,h-4);p('#8a5a2a',c+o,32-h-3,2,4);}
    return sprCache[key]=cv;
  }
  if(name==='blob'){const g=x.createRadialGradient(16,16,1,16,16,15);g.addColorStop(0,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,32,32);return sprCache[key]=cv;}
  if(name==='ring'){x.strokeStyle='#f0d060';x.lineWidth=3;x.beginPath();x.arc(16,16,11,0,7);x.stroke();return sprCache[key]=cv;}
  if(name==='puff'){const g=x.createRadialGradient(16,16,1,16,16,15);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32);return sprCache[key]=cv;}
  const sp=SPR[name],pal=sp.pal?{...PAL,...sp.pal}:PAL,g16=[];
  for(let j=0;j<16;j++){const l=(sp.rows[j]||E8).padEnd(8,'.').slice(0,8),row=[];
    for(let i=0;i<16;i++){let ch=i<8?l[i]:l[15-i];if(ch==='.'){row.push(null);continue;}if(i>=8&&sp.shade&&sp.shade[ch])ch=sp.shade[ch];row.push(pal[ch]||'#ff00ff');}
    g16.push(row);}
  const at=(i,j)=>(g16[j]&&g16[j][i]!==undefined)?g16[j][i]:null,g=[];
  for(let j=0;j<32;j++)g.push(new Array(32).fill(null));
  for(let j=0;j<16;j++)for(let i=0;i<16;i++){ // Scale2x
    const P=at(i,j),A=at(i,j-1),B=at(i+1,j),C=at(i-1,j),D=at(i,j+1);
    g[2*j][2*i]=(C===A&&C!==D&&A!==B)?A:P;g[2*j][2*i+1]=(A===B&&A!==C&&B!==D)?B:P;
    g[2*j+1][2*i]=(D===C&&D!==B&&C!==A)?C:P;g[2*j+1][2*i+1]=(B===D&&B!==A&&D!==C)?D:P;
  }
  const edge=c=>!c||c===K,sway=frame&&(name==='tree'||name==='pine'||name==='apple'),walk=frame&&name.startsWith('hero');
  for(let j=0;j<32;j++)for(let i=0;i<32;i++){
    const c=g[j][i];if(!c)continue;
    let f=1;if(c!==K){if(edge(g[j-1]&&g[j-1][i]))f=1.17;else if(edge(g[j+1]&&g[j+1][i]))f=.8;else if(edge(g[j][i+1]))f=.88;else if((i*7+j*13)%11===0)f=.94;}
    let xi=i,yj=j;if(sway&&j<16)xi=i+1;if(walk&&j>=26)yj=i<16?j-2:j;
    p(c===K?K:mul(c,f),xi,yj);
  }
  if(DETAIL[name])DETAIL[name](p,x,frame||0);
  return sprCache[key]=cv;
}
const urls={};
function url(name,bg){if(name&&name.slice(0,4)==='b26:'){const [,m,old]=name.split(':');return icon26(m,old);} if(name&&name.slice(0,5)==='mv25:'){const [,m,old]=name.split(':');return icon25('move/'+m,old);} if(name&&name.slice(0,3)==='b4:'){const [,m,f]=name.split(':');return window.B4?B4.icon(m):url(f,bg);} if(name&&name.slice(0,3)==='wi_')return window.ART_SRC?ART_SRC('weapon-icon/'+name.slice(3),'px/'+name+'.png'):'px/'+name+'.png'; // visuals live (22 Dec): ChatGPT's weapon icons are files, one per weapon
 const k=name+(bg||'');if(urls[k])return urls[k];try{const src=spr(name),n=src.npc?64:window.ART&&ART.map[name]?Math.max(32,src.width):32,cv=document.createElement('canvas');cv.width=cv.height=n;const x=cv.getContext('2d');if(bg){x.fillStyle=bg;x.fillRect(0,0,n,n);}x.drawImage(src,0,0,n,n);return urls[k]=cv.toDataURL();}catch(e){return '';}}
const portrait=name=>url(name,'#221d2a');

/* ---------- ground textures, 32x32, with ragged borders where two kinds of ground meet ---------- */
const BASE={grass:['#4a7a2c','#44722a','#518233'],barley:['#6f5f26','#665722','#786829'],marsh:['#3a5f3a','#34563a','#2f5048'],path:['#8a6a42','#7e603b','#95744c'],shore:['#b8a070','#a89060','#c4ac7c'],rim:['#9a968e','#a8a49c'],shade:['rgba(4,8,30,.4)']};
const PRI={grass:5,barley:4,marsh:3,path:2};
function tileCanvas(type,variant,nb,frame){
  const cv=document.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d'),rng=mulberry(type.length*977+variant*131+type.charCodeAt(0)*7);
  const p=(c,i,j,w=1,h=1)=>{x.fillStyle=c;x.fillRect(i,j,w,h);},R=n=>Math.floor(rng()*n);
  const ground=(cols,n)=>{p(cols[0],0,0,32,32);for(let k=0;k<n;k++)p(cols[1+R(cols.length-1)],R(31),R(31),1+R(2),1+R(2));};
  frame=frame||0;
  if(type==='grass'){ground(BASE.grass,110);for(let n=0;n<30;n++){const i=R(30),j=1+R(28);p('#6aa042',i,j,1,3);p('#3a6224',i+1,j+2);}
    if(variant===3)[[7,9,'#f0e060'],[22,20,'#f4f0e0'],[15,27,'#f0e060'],[26,6,'#ff8af0']].forEach(([i,j,c])=>{p(c,i-1,j,3,1);p(c,i,j-1,1,3);p('#d8782a',i,j);});}
  else if(type==='path'){ground(BASE.path,120);for(let n=0;n<3;n++)p('#735735',R(20),4+R(26),8+R(6),1);for(let n=0;n<6;n++){const i=R(28),j=R(28);p('#b09570',i,j,3,2);p('#c8b088',i,j);p('#6a5030',i,j+2,3,1);}}
  else if(type==='barley'){ground(BASE.barley,80);for(let i=1;i<31;i+=3){const j=R(6),h=14+R(10),o=frame&&i%2?1:0;p('#b89632',i,j+5,1,h);p('#8a6f24',i+1,j+7,1,h-3);p('#e8cc60',i+o-1,j,3,5);p('#f8e488',i+o,j,1,3);}}
  else if(type==='marsh'){ground(BASE.marsh,100);for(let n=0;n<4;n++){const i=R(22),j=R(27);p('#2a4a6a',i,j,8,3);p('#2a4a6a',i+1,j-1,6,5);p('#4a78a0',i+2,j,3,1);}for(let n=0;n<14;n++){const i=R(30),j=R(28);p('#5a8a4a',i,j,1,3);}}
  else if(type==='starfloor'||type==='starvein'){ // visuals live 21 Dec: Oruun's Bed, black glass with stars in it and pink seams of dream
    const v=type==='starvein';ground(['#17122a','#1d1733','#130f22','#221a3a'],150);p('#2e2548',0,0,32,1);p('#2e2548',0,0,1,32);p('#0c0918',0,31,32,1);p('#0c0918',31,0,1,32);
    if(variant)p('#2a2244',16,1,1,30);
    for(let n=0;n<10;n++){const i=R(30)+1,j=R(30)+1;p(R(3)?'#8a78c8':'#ffffff',i,j);}
    for(let k=0;k<(v?3:1);k++){let i=R(28)+2,j=0;for(let n=0;n<34;n++){p(v?'#ff8af0':'#6a3a8a',i,j);if(v&&n%4===0)p('#ffd8ff',i,j);j+=1;i+=R(3)-1;if(j>31)break;}}
    if(frame&&v)for(let n=0;n<4;n++)p('#ffe8ff',R(31),R(31));}
  else if(type==='water'||type==='god'){const g=type==='god';ground(g?['#4a2a70','#52307c','#44266a']:['#2a5a8a','#265280','#2e6092'],70);
    for(let n=0;n<9;n++){const w=5+R(5),i=(R(32)+frame*4)%32,j=1+R(29),hi=g?'#b868dc':'#5a96cc',lo=g?'#341c52':'#1f4670';
      p(hi,i,j,w,1);p(hi,i-32,j,w,1);p(lo,i+2,j+1,w,1);p(lo,i-30,j+1,w,1);if(n<3){p(g?'#f0c0ff':'#cfe4f0',i+1,j,2,1);}}
    if(g)for(let n=0;n<7;n++){const a=(n*7+frame*3)%5;p(a?'#c8a8ff':'#ffffff',R(31),R(31));}}
  else if(type==='stone'){ground(['#7a7670','#6e6a64','#86827c'],140);for(let k=0;k<2;k++){let i=4+R(22),j=R(6);for(let n=0;n<16;n++){p('#4e4c48',i,j);p('#8e8a84',i+1,j);j+=1+R(2);i+=R(3)-1;}}for(let n=0;n<5;n++)p('#7a8a5a',R(29),R(30),2+R(2),1);}
  else if(type==='cliff'){for(let c=0;c<4;c++){const y=c*8,o=c%2?8:0;for(let b=-1;b<2;b++){const bx=b*16+o,col=['#625e57','#5a564f','#6a665e'][R(3)];p(col,bx,y,16,8);p('#7e7a72',bx,y,16,1);p('#35332f',bx,y+7,16,1);p('#35332f',bx,y,1,8);for(let n=0;n<7;n++)p(n%2?'#55514a':'#706c64',bx+1+R(14),y+1+R(6),1+R(2),1);}}
    for(let n=0;n<5;n++)p('#4a6a3a',R(30),R(31),2,1+R(2));}
  else if(type==='earth'){ground(['#5a4630','#52402c','#644e36'],130);for(let n=0;n<3;n++)p('#4a3826',0,8+n*8+R(3),32,1);for(let n=0;n<6;n++){const i=R(28),j=6+R(24);p('#7a6a52',i,j,3,2);p('#948468',i,j);}p('#3f6a27',0,0,32,4);for(let i=0;i<32;i++)p('#33561f',i,4,1,1+R(3));}
  else if(type==='planks'){for(let b=0;b<4;b++){const y=b*8;p(b%2?'#8a6238':'#94693c',0,y,32,7);p('#5a3a1e',0,y+7,32,1);p('#a87c48',0,y,32,1);for(let n=0;n<5;n++)p('#7a5430',R(26),y+2+R(4),5,1);p('#3a2a1a',2,y+3);p('#3a2a1a',29,y+3);}}
  else if(type==='stairs'){for(let b=0;b<4;b++){const y=b*8;p('#8a8680',0,y,32,8);p('#a8a49c',0,y,32,2);p('#5c5852',0,y+6,32,2);for(let n=0;n<6;n++)p('#7a7670',R(30),y+2+R(4),2,1);}}
  if(nb)nb.forEach((v,dir)=>{
    if(!v)return;const cols=BASE[v],foam=v==='shore',lo=v==='rim'?2:foam?2:3,hi=v==='rim'?3:foam?5:8;let d=lo+R(hi-lo+1);
    for(let i=0;i<32;i++){
      if(i%2===0)d=Math.max(lo,Math.min(hi,d+R(3)-1));
      for(let j=0;j<=d;j++){const c=j===d?(foam?'#cfe4f0':v==='rim'||v==='shade'?null:cols[1]):cols[R(cols.length)];if(!c)continue;
        const [px,py]=dir===0?[i,j]:dir===1?[31-j,i]:dir===2?[i,31-j]:[j,i];p(c,px,py);}
    }
  });
  return cv;
}

