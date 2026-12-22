/* ---------- v0.02 art: monsters, new demigods, the deep, gate and icons ---------- */
Object.assign(PAL,{V:'#8ad0f0',Z:'#c86a2a',z:'#8a4a1a',u:'#4a4058',U:'#6a5a80'});
Object.assign(SPR,{
 mothling:{rows:[E8,E8,E8,E8,E8,'...k....','..kwk..k','.kwWwk.k','.kwowkkm','.kwwwkem','..kwwkkm','.kwowk.k','..kwk...','...k....',E8,E8]},
 bogspawn:{rows:[E8,E8,E8,E8,E8,E8,'.....kkk','....kTTT','...kTTTT','..kTTeTT','..kTTTTT','.kTTtTTT','.kTttTTT','kTtttttT','kkkkkkkk',E8]},
 stonekin:{rows:[E8,E8,E8,'....kkkk','...kSSSS','...kSkkS','...kSekS','...kSSSS','.kkkSSSS','kSSkSsSS','kSsksSSS','kSsksSSS','.kk.kSSS','...kSSkS','...kSSkS','...kkk.k'],shade:{S:'s',s:'d'}},
 thornling:{rows:[E8,E8,E8,E8,'...k.k..','..kGkGk.','.kGLGLGk','.kGeGLGG','kGLGGGLG','kGGLGEGG','.kGGGGGG','..kGLGGk','...kbkbk','...kb.kb','...kk.kk',E8],shade:{G:'g',L:'G'}},
 ghoul:{rows:[E8,E8,E8,'....kkkk','...kWWWW','...kWkkW','...kWekW','....kWWW','..kkqqqq','.kWkqqqq','.kWkqqqq','..kkqqqq','...kqqkq','...kWkkW','...kWk.k','...kk...']},
 silkling:{rows:[E8,E8,E8,E8,E8,'k..k....','.k..k.kk','..k.kkxx','kkkkxxex','..k.kxxx','.k..kxxx','k..k.kkx','.......k',E8,E8,E8]},
 corve:{rows:['.....kkk','....kvvv','...kvvvv','...kvkff','...kvfkf','...kvfff','..kkvvvv','.kNkvvvv','.kNkvvNv','.kNkkvvv','..kfkvvv','...kkvvN','....kvvv','....kNNk','....kxxk','....kkkk']},
 silk:{rows:[E8,'k......k','.k...kkk','..k.kmmm','kk.kmmmm','..kkmeMm','.k.kmmmm','k..kkmmm','...k.kmm','..k.kxxx','.k..kxxx','k..kxxxx','...k.kxx','..k...kk',E8,E8]},
 rust:{rows:['....kkkk','...kHHHH','...kHkkk','...kHkkO','...kHHHH','..kkkHHH','.kOHkHHH','.kHHkOHH','.kHOkHHH','.kkkkHHH','...kHHHH','...kHhkH','...kHhkH','...kOh.k','...kkk..',E8],shade:{H:'h'}},
 gorm:{rows:['.Y..Y..Y','.YkkYkkY','..kYYYYY','..knnnnn','.knNeNNN','.knNNNNN','.knnNkkN','kknnnNNN','knNnnnnN','knNNnnnn','.knNnNnn','.kn.knNn','kn..kn.n','k..kn..n','..kn...n','..k....k']},
 nhal:{rows:['.......k','......kW','.....kWV','....kWVV','....kVWV','...kVVkk','...kVkek','...kVVkk','..kVVWVV','..kWVVVW','.kVVWVVV','.kVWVVVW','kVVVWVVV','kWVVVVWV','kkkkkkkk',E8]},
 wdoor:{rows:[E8,'.......k','......kZ','......kW','.......k','..kkkkkk','..kZZZZZ','..kSssss','..kSsZss','..kSssss','..kZZZZZ','..kSssss','..kSszss','..kSssss','..kSssss','..kkkkkk']}, // v0.39: the Gate-warden's cell door in the deep's west walk, his lamp still kept above it (finds.js)
 wdoor2:{rows:[E8,'.......k','......kZ','......kW','.......k','..kkkkkk','..kZZZZZ','..kSkkkk','..kSkkkk','..kSkkkk','..kSkkkk','..kSkkkb','..kSkkbb','..kSkkkk','..kSkkkk','..kkkkkk']}, // v0.39: the same door, opened
 skep:{rows:[E8,E8,E8,E8,E8,'......kk','.....kll','....klol','...kNNNN','...kllol','..klollo','..kNNNNN','..kllolx','.kBBBBBB','.kbkkkbk',E8]}, // v0.38: the old skeps in the orchard (finds.js)
 kiln:{rows:[E8,E8,E8,'.....kkk','....kRRR','...kRrRR','..kRrRRR','..kRRRRR','.kRRRRkk','.kRRRkOO','.kRRkOYY','.kRRkOYY','.kRRkkkk','kkkkkkkk',E8,E8],shade:{r:'R'}},
 rubble:{rows:[E8,E8,E8,E8,E8,E8,E8,'....kkk.','..kkSSSk','.kSSsSSS','kSSSskkk','kSsSkSSS','kssskSss','.kkkkkkk',E8,E8],shade:{S:'s',s:'d'}},
 mushroom:{rows:[E8,E8,E8,E8,E8,E8,'......kk','.....kMM','....kMMW','....kMMM','.....kkk','......kW','..kk..kW','.kMMk.kW','.kkkk.kk',E8]},
 crystal:{rows:[E8,'.......k','......kV','......kV','.....kVW','..k..kVW','.kVk.kVV','.kVWkVVV','.kVVkVVW','kVVWkVVV','kVVVkVVV','kkkkkkkk',E8,E8,E8,E8]},
 frag:{rows:[E8,E8,'.......k','......kM','......kW','.....kMW','.....kMM','....kMMW','....kMMM','.....kMM','......kM','.......k',E8,E8,E8,E8]},
 gate:{rows:['...kkkkk','..kSSSSS','.kSSkkkk','.kSkYYYY','kSSkYkkk','kSkYkk..','kSkYk...','kSkYk...','kSkYk...','kSkYk...','kSkYk...','kSkYk...','kSkYk...','kSSkk...','kkkkk...',E8],shade:{S:'s'}},
 herob:{rows:SPR.hero.rows},heror:{rows:SPR.hero.rows},
 beacon:{rows:[E8,E8,E8,E8,E8,E8,'.kkkkkkk','.kSSSSSS','..kSSSSS','...kkkkk','.....kSS','.....kSs','.....kSs','.....kSs','....kkSs','...kSSSS'],shade:{S:'s',s:'d'}},
 i_bow:{rows:[]},i_wand:{rows:[]},i_scroll:{rows:[]},i_riposte:{rows:[]},i_snare:{rows:[]},i_quake:{rows:[]},i_boots:{rows:[]},i_maul:{rows:[]},i_longbow:{rows:[]},i_staff:{rows:[]},i_turn:{rows:[]},i_seal:{rows:[]},web:{rows:[]}
});
Object.assign(DETAIL,{
 mothling(p){p('#f0e060',14,8,1,2);p('#f0e060',17,8,1,2);},
 bogspawn(p){p('#fff',10,18);p('#fff',21,18);p(K,13,24,6,1);},
 stonekin(p){p('#f0d060',10,12,2,2);p('#f0d060',20,12,2,2);},
 thornling(p){p('#e04a3a',9,14,2,2);p('#e04a3a',21,14,2,2);},
 ghoul(p){p('#7fd8c8',9,12,2,2);p('#7fd8c8',21,12,2,2);},
 silkling(p){p('#e04a3a',13,16);p('#e04a3a',18,16);},
 corve(p){for(let i=0;i<20;i++)p('#8a5a2a',27+Math.round(Math.sin(i/6.3*Math.PI)*3),6+i);p('#d8d8c8',27,6,1,20);},
 silk(p){p('#e04a3a',11,10);p('#e04a3a',20,10);p('#e04a3a',13,12);p('#e04a3a',18,12);},
 rust(p){p('#f0d060',10,6,3,1);p('#f0d060',19,6,3,1);for(let i=0;i<14;i++)p('#c8ccd4',28,8+i);p('#8a8e98',29,9,1,13);p('#d8b84a',26,21,5,1);},
 gorm(p){p('#7fd860',10,8);p('#7fd860',21,8);},
 nhal(p){p('#fff',12,12);p('#fff',19,12);},
 kiln(p,x,f){p(f?'#f0d060':'#d8782a',13,20,6,3);},
 mushroom(p){p('#fff',12,15);},
 herob(p){p('#fff',12,10);p('#fff',18,10);p('#f0d060',15,22,2,2);for(let i=0;i<18;i++)p('#8a5a2a',27+Math.round(Math.sin(i/17*Math.PI)*3),8+i,1,1);p('#e8e0d0',27,8,1,18);},
 heror(p){p('#fff',12,10);p('#fff',18,10);p('#f0d060',15,22,2,2);p('#7a5230',26,10,2,17);p('#f0d060',25,6,4,4);p('#d8782a',26,7,2,2);p('#fff6c0',26,6,1,1);},
 beacon(p,x,f){if(!f){p('#5c5852',6,13,20,2);p('#8a3a2a',13,13,3,1);return;}
   const h=f===2?1:0;for(let y=0;y<13;y++){const w=Math.round((y<5?y*1.2:6-(y-5)*.15)*(1+.08*h));if(w<=0)continue;const yy=13-y-1+h;p(y<4?'#e04a3a':'#d8782a',16-w,yy,w*2,1);}
   for(let y=3;y<10;y++){const w=Math.max(1,Math.round(3-(y-3)*.35));p('#f0d060',16-w,13-y+h,w*2,1);}p('#fff6c0',15,9+h,2,3);},
 crystal(p){p('#fff',14,6,1,3);},
 gate(p){for(let i=0;i<12;i++)p('#dc84e6',8+(i%6)*3,12+Math.floor(i/6)*4,2,2);},
 web(p){const c='rgba(240,240,232,.92)';for(let a=0;a<8;a++){const an=a*Math.PI/4;for(let r=0;r<15;r++)p(c,Math.round(16+Math.cos(an)*r),Math.round(16+Math.sin(an)*r));}
   for(const R of [5,9,13])for(let a=0;a<48;a++){const an=a/48*Math.PI*2;p(c,Math.round(16+Math.cos(an)*R),Math.round(16+Math.sin(an)*R));}},
 i_bow(p){for(let y=3;y<29;y++){const x=Math.round(9+Math.sin((y-3)/26*Math.PI)*10);p('#8a5a2a',x,y,2,1);}p('#e8e0d0',9,4,1,24);for(let x=6;x<27;x++)p('#c8ccd4',x,16);p('#e04a3a',24,15,3,3);},
 i_wand(p){for(let i=0;i<18;i++)p('#7a5230',6+i,25-i,2,2);for(let y=2;y<12;y++)for(let x=20;x<30;x++)if((x-25)**2+(y-7)**2<20)p((x+y)%3?'#d8782a':'#f0d060',x,y);p('#fff6c0',24,6,2,2);},
 i_scroll(p){p('#d8c8a0',7,6,18,20);p('#b8a880',5,4,22,3);p('#b8a880',5,25,22,3);for(let i=0;i<5;i++)p('#7a6a52',9,10+i*3,13-(i%2)*4,1);},
 i_riposte(p){for(let i=0;i<20;i++){p('#c8ccd4',6+i,6+i,2,2);p('#c8ccd4',26-i,6+i,2,2);}p('#d8b84a',5,24,6,2);p('#d8b84a',21,24,6,2);},
 i_snare(p){DETAIL.web(p);},
 i_quake(p){p('#7a6a52',2,18,28,10);let x=16;for(let y=18;y<28;y++){x+=(y%3)-1;p(K,x,y,2,1);}p('#a89878',2,18,28,2);for(let i=0;i<5;i++)p('#c8b088',4+i*6,12-i%2*3,3,3);},
 i_boots(p){p('#7a5230',9,6,8,16);p('#7a5230',9,20,16,6);p('#5a3a1e',9,25,17,2);p('#d8b84a',9,10,8,2);},
 i_maul(p){for(let i=0;i<18;i++)p('#7a5230',6+i,26-i,2,2);p('#4a8f32',16,3,13,10);p('#2f6a24',16,10,13,3);p('#e04a3a',19,5,2,2);},
 i_longbow(p){DETAIL.i_bow(p);p('#d8b84a',17,14,3,5);},
 i_staff(p){for(let i=0;i<20;i++)p('#c8ccd4',8+i*.5|0,29-i,2,1);for(let y=2;y<12;y++)for(let x=12;x<24;x++)if(Math.abs(x-18)+Math.abs(y-7)<6)p(['#8ad0f0','#dc84e6','#f0d060'][(x+y)%3],x,y);},
 i_turn(p){for(let y=4;y<28;y++){const w=Math.abs(16-y)*.7+1;p('#d8c8a0',16-w|0,y,w*2|0,1);}p('#7a5230',8,3,16,2);p('#7a5230',8,27,16,2);p('#e8c25a',14,20,4,6);},
 i_seal(p){for(let y=4;y<28;y++)for(let x=4;x<28;x++)if((x-16)**2+(y-16)**2<130)p((x-16)**2+(y-16)**2<70?'#dc84e6':'#7a48b0',x,y);p('#fff',14,10,4,12);}
});
SPR.web.rows=[];
/* v0.06 stillroom icons */
SPR.i_candle={rows:[]};SPR.i_still={rows:[]};
Object.assign(DETAIL,{
 i_candle(p){p('#4a4058',8,26,16,3);p('#6a5a80',9,26,14,1);p('#c8bca8',12,12,8,14);p('#e8dfc8',12,12,2,14);p('#8a8070',19,12,1,14);p(K,15,9,2,3);
   for(let y=1;y<10;y++){const w=Math.max(1,Math.round(3-Math.abs(y-6)*.5));p(y<4?'#dc84e6':'#f0d060',16-w,y,w*2,1);}p('#fff6c0',15,6,2,2);},
 i_still(p){for(let y=10;y<29;y++)for(let x=4;x<28;x++)if((x-16)**2+((y-20)*1.2)**2<100)p((x+y)%5?'#7a5230':'#5a3a1e',x,y);
   p('#c89a3a',13,4,6,7);p(K,12,3,8,1);for(let i=0;i<9;i++)p('#c8ccd4',19+i,5+i);p('#7fd8c8',26,15,2,3);p('#d8782a',9,25,14,2);}
});
/* v0.05 gear icons */
Object.assign(SPR,{i_ring:{rows:[]},i_cloak:{rows:[]},i_mail:{rows:[]},i_tali:{rows:[]},i_eye:{rows:[]}});
Object.assign(DETAIL,{
 i_ring(p){for(let y=6;y<30;y++)for(let x=4;x<28;x++){const d=Math.hypot(x-16,y-19);if(d<9.5&&d>5.5)p(d<7?'#a8862a':'#e8c25a',x,y);}
   for(let y=2;y<11;y++)for(let x=11;x<22;x++)if(Math.abs(x-16)+Math.abs(y-6)<5)p((x+y)%3?'#e04a3a':'#ff9a8a',x,y);p('#fff',15,4);},
 i_cloak(p){for(let y=4;y<30;y++){const w=Math.round(4+(y-4)*.42);p(y<8?'#5a3a70':'#7a48b0',16-w,y,w*2,1);p('#4a2a60',16-w,y,2,1);p('#9a68c8',16+w-3,y,2,1);}
   p(K,10,4,12,2);p('#e8c25a',14,6,4,3);},
 i_mail(p){for(let y=5;y<29;y++){const w=y<10?6+(y-5):11-(y>22?y-22:0);p('#8a8e98',16-w,y,w*2,1);}
   for(let y=6;y<28;y+=2)for(let x=6;x<27;x+=3)p('#c8ccd4',x+(y%4?1:0),y);p(K,13,5,6,3);},
 i_tali(p){p('#c89a3a',15,2,2,8);for(let y=9;y<29;y++)for(let x=6;x<27;x++){const d=Math.hypot(x-16,y-19);if(d<9)p(d<5?'#f0d060':'#d8782a',x,y);}p('#fff6c0',13,15,2,2);},
 i_eye(p){for(let y=8;y<25;y++)for(let x=3;x<30;x++){const a=Math.abs(x-16)/13,h=8*(1-a*a);if(Math.abs(y-16)<h)p('#e8dfc8',x,y);}
   for(let y=10;y<23;y++)for(let x=10;x<23;x++)if((x-16)**2+(y-16)**2<30)p('#dc84e6',x,y);p(K,14,14,4,4);p('#fff',18,12,2,2);}
});
const _tile=tileCanvas;
tileCanvas=function(type,variant,nb,frame){
  if(!['cave','cavewall','cavetop','quarry','down'].includes(type))return _tile(type,variant,nb,frame);
  const cv=document.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d'),rng=mulberry(type.length*577+variant*97+7);
  const p=(c,i,j,w=1,h=1)=>{x.fillStyle=c;x.fillRect(i,j,w,h);},R=n=>Math.floor(rng()*n);
  const ground=(cols,n)=>{p(cols[0],0,0,32,32);for(let k=0;k<n;k++)p(cols[1+R(cols.length-1)],R(31),R(31),1+R(2),1+R(2));};
  if(type==='cave'){ground(['#5e5650','#554e49','#665e57'],140);for(let k=0;k<3;k++){const i=R(24),j=R(24);p('#3a3431',i,j,8,1);p('#3a3431',i,j,1,6);}for(let n=0;n<4;n++)p('#6a625a',R(30),R(30),2,1);if(variant===3){for(let n=0;n<7;n++){const i=1+R(25),j=1+R(26);p('#2a6a5a',i,j,6,3);p('#4ab89a',i+1,j,4,2);p('#8af0d0',i+2,j,2,1);}for(let n=0;n<16;n++)p(['#5ad0b0','#b8fff0'][R(2)],R(31),R(31),1,1);}} // v0.36: glow-moss
  else if(type==='cavewall'){for(let c=0;c<4;c++){const y=c*8,o=c%2?6:0;for(let b=-1;b<3;b++){const bx=b*13+o;p(['#3a3532','#34302d','#403a36'][R(3)],bx,y,13,8);p('#4a4440',bx,y,13,1);p('#221e1c',bx,y+7,13,1);p('#221e1c',bx,y,1,8);}}for(let n=0;n<3;n++)p('#5a4a7a',R(30),R(30),2,2);}
  else if(type==='cavetop'){ground(['#2a2624','#24211f','#302b28'],120);}
  else if(type==='quarry'){ground(['#a09a8c','#958f82','#aaa496'],160);for(let k=0;k<4;k++)p('#7e786c',0,4+k*8+R(3),32,1);for(let n=0;n<6;n++)p('#c8c2b4',R(29),R(29),3,1);}
  else if(type==='down'){p('#2a2624',0,0,32,32);for(let b=0;b<5;b++){const y=b*6,s=b*3;p('#6a625a',s,y,32-2*s,5);p('#8a827a',s,y,32-2*s,1);}p('#0c0a0a',12,26,8,6);}
  if(nb)nb.forEach((v,dir)=>{
    if(!v||!BASE[v])return;const cols=BASE[v];let d=2+R(3);
    for(let i=0;i<32;i++){if(i%2===0)d=Math.max(2,Math.min(5,d+R(3)-1));
      for(let j=0;j<=d;j++){const c=cols[R(cols.length)];const [px,py]=dir===0?[i,j]:dir===1?[31-j,i]:dir===2?[i,31-j]:[j,i];p(c,px,py);}}
  });
  return cv;
};
/* v0.07 crowned champions: their brood's shape in darker, older colours, with a crown */
Object.assign(SPR,{
 c_moth:{rows:SPR.mothling.rows,pal:{W:'#d0d0dc',w:'#8a8a9e',o:'#e04a3a',m:'#3a3448',e:'#f0e060'}},
 c_bog:{rows:SPR.bogspawn.rows,pal:{T:'#6a7a2a',t:'#44521c',e:'#f0d060'}},
 c_stone:{rows:SPR.stonekin.rows,shade:SPR.stonekin.shade,pal:{S:'#5e5a6e',s:'#47445a',d:'#302e3c',e:'#ff8a3a'}},
 c_thorn:{rows:SPR.thornling.rows,shade:SPR.thornling.shade,pal:{G:'#a8582a',L:'#d8883a',g:'#6e3418',e:'#f0e060',E:'#f0e060'}},
 c_ghoul:{rows:SPR.ghoul.rows,pal:{W:'#cfc6a4',q:'#2e2e40',e:'#ff8a3a'}},
 c_silk:{rows:SPR.silkling.rows,pal:{x:'#6a2244',e:'#f0e060'}}
});
function crown(p,name){ // a small gold crown just above the sprite's head
  const rows=SPR[name].rows;let top=0;while(top<rows.length&&!/[^.]/.test(rows[top]||''))top++;
  const y=Math.max(0,top*2-6);
  p(K,10,y+1,12,6);p('#e8c25a',11,y+3,10,3);p('#f8e890',11,y+3,10,1);
  [[11,y],[15,y-1],[19,y]].forEach(([x,yy])=>{p(K,x-1,Math.max(0,yy),4,4);p('#e8c25a',x,Math.max(0,yy+1),2,3);});
  p('#e04a3a',15,y+4,2,1);
}
['c_moth','c_bog','c_stone','c_thorn','c_ghoul','c_silk'].forEach(n=>{const base={c_moth:'mothling',c_bog:'bogspawn',c_stone:'stonekin',c_thorn:'thornling',c_ghoul:'ghoul',c_silk:'silkling'}[n];
  DETAIL[n]=(p,x,f)=>{if(DETAIL[base])DETAIL[base](p,x,f);crown(p,n);};});
/* v0.08 spoils icons: a stack of coins and a star of experience */
SPR.i_coin={rows:[]};SPR.i_xp={rows:[]};
Object.assign(DETAIL,{
 i_coin(p){[[6,20],[14,22],[10,12]].forEach(([x,y],i)=>{for(let j=0;j<3;j++){p(K,x-1,y+j*2-1,14,4);p('#c89a3a',x,y+j*2,12,3);p('#f0d060',x,y+j*2,12,1);}
   p(K,x-1,y-5,14,6);p('#e8c25a',x,y-4,12,4);p('#fff6c0',x+2,y-4,5,1);p('#a8862a',x+5,y-3,2,2);});},
 i_xp(p){for(let y=2;y<30;y++)for(let x=2;x<30;x++){const dx=x-16,dy=y-17,a=Math.atan2(dy,dx),r=Math.hypot(dx,dy),R=6+7*Math.pow(Math.abs(Math.cos(a*2.5)),3);
   if(r<R+1.2)p(r<R?(r<R*.5?'#fff6c0':'#f0d060'):K,x,y);}p('#ffffff',13,12,2,2);}
});
/* v0.12 the three paths: the hero in each class's colours, with a mark of the path (warrior helm crest, ranger hood feather, mage hat) */
/* v0.19: who you are, drawn: a woman or a man, a skin tone and a hair colour over the class's clothes. The look is part of the sprite name,
   so every place that draws the hero (map, fights, intros, the create screen) shows it. Women wear their hair to the shoulder; men wear a beard in their hair colour. */
const LOOK={sex:{f:'Woman',m:'Man'},skin:[['#f4d2ae','Pale'],['#e8b890','Fair'],['#c8946a','Olive'],['#9a6a48','Brown'],['#6a4632','Dark']],
 hair:[['#2a1e16','#160e08','Black'],['#6a4224','#45280f','Brown'],['#a8562a','#7a3a1a','Auburn'],['#dcc070','#ad8f3e','Fair'],['#c8c4bc','#8e8a82','Grey'],['#9a2e2a','#661a18','Red']]};
const HROWS={f:SPR.hero.rows.map((r,j)=>j===3?'...kAHhh':j===4?'..kAAfff':j===5?'..kAAfkf':j===6?'..kAkfff':j===7?'..kCAkOO':r),
 m:SPR.hero.rows.map((r,j)=>j===4?'....kAff':r)};
const lookKey=lk=>lk?(lk.sex==='f'?'f':'m')+(lk.skin|0)+(lk.hair|0):'';
const heroName=(style,cls,lk)=>{const b=(style==='ranged'?'herob':style==='magic'?'heror':'hero'),n0=b+(cls?'_'+cls:'');
  lk=lk||(typeof S!=='undefined'&&S&&S.look)||null;if(!cls||!lk||!SPR[n0])return n0;
  const n=n0+'_'+lookKey(lk);if(!SPR[n]){const sk=LOOK.skin[lk.skin|0]||LOOK.skin[1],hr=LOOK.hair[lk.hair|0]||LOOK.hair[1];
    SPR[n]={rows:HROWS[lk.sex==='f'?'f':'m'],pal:{...SPR[n0].pal,f:sk[0],A:hr[0],a:hr[1],O:lk.sex==='f'?(SPR[n0].pal.C||PAL.C):hr[0]}};DETAIL[n]=DETAIL[n0];}
  return n;};
/* v0.52: a painted hero (art list, or the male Warrior's own sheet) is shown standing, facing you, wherever the hero's picture is: the create
   screen, the path cards and the fight intro. A hero without painted sheets keeps the drawn sprite. Painted sheets have their own skin and hair. */
const heroPic=(style,cls,attrs,lk)=>{lk=lk||(typeof S!=='undefined'&&S&&S.look)||null;const sex=lk&&lk.sex==='f'?'f':'m';
  const e=typeof window!=='undefined'&&window.ART_SLOT&&window.ART_SLOT('hero/'+cls+'/'+sex+'/walk');
  const f=e?'px/slots/'+e.file:cls==='warrior'&&sex==='m'&&typeof window!=='undefined'&&window.ART_SRC?window.ART_SRC('b6/warrior-m-walk','px/b6/warrior-m-walk-v06.png'):'';
  return f?`<svg ${attrs} viewBox="8 134 48 54" role="img" aria-label="${cls}" style="image-rendering:pixelated"><image href="${f}" width="576" height="256"/></svg>`
    :`<img ${attrs} alt="${cls}" src="${url(heroName(style,cls,lk),attrs.includes('me')?undefined:'#221d2a')}">`;};
['warrior','ranger','mage'].forEach(cls=>{
  const pal={warrior:{C:'#a84a32',O:'#d8782a'},ranger:{C:'#3a6a2a',O:'#8a6a3a',H:'#6a5a3a',h:'#4a3a22'},mage:{C:'#5a3a8a',O:'#d8d8d0',H:'#4a2a70',h:'#341c52'}}[cls];
  const mark={warrior:p=>{p(K,14,0,4,4);p('#e04a3a',15,0,2,4);},
   ranger:p=>{p(K,19,1,2,6);p('#e8e0d0',20,1,1,5);p('#e04a3a',20,1);},
   mage:p=>{for(let y=0;y<6;y++){const w=y+1;p(K,16-w-1,y,w*2+2,1);p('#5a3a8a',16-w,y,w*2,1);}p('#f0d060',15,1,2,2);p(K,9,5,14,1);p('#7a48b0',10,4,12,1);}}[cls];
  ['hero','herob','heror'].forEach(b=>{const n=b+'_'+cls;SPR[n]={rows:SPR.hero.rows,pal};DETAIL[n]=(p,x,f)=>{DETAIL[b](p,x,f);mark(p);};});
});
/* v0.15: arena features and the hybrid talent icon */
SPR.eshard={rows:SPR.crystal.rows,pal:{V:'#e8823a',W:'#fff0a0'}};
SPR.i_combo={rows:[]};SPR.coals={rows:[]};
DETAIL.eshard=p=>{p('#fff8d0',14,6,1,3);p('#ffd060',9,14,1,1);};
DETAIL.i_combo=p=>{for(let i=0;i<18;i++){p('#eef0f4',6+i,6+i,2,2);p('#8a8e98',7+i,8+i);}p('#e8c25a',20,22,5,2);p('#e8c25a',22,20,2,5);p('#7a5230',24,24,3,3);
 for(let i=0;i<16;i++)p('#7a5230',24-i,8+i,2,2);for(let y=2;y<10;y++)for(let x=23;x<31;x++)if((x-27)**2+(y-6)**2<12)p((x+y)%3?'#b868dc':'#f0c0ff',x,y);p('#fff',26,5,2,2);};
DETAIL.coals=(p,x,f)=>{const R=mulberry(11+(f||0));for(let n=0;n<26;n++){const a=R()*6.28,d=Math.sqrt(R())*13,cx=16+Math.cos(a)*d,cy=16+Math.sin(a)*d*.8,s=2+Math.floor(R()*3);
 p('#2a1a14',cx-1,cy-1,s+2,s+1);p(R()<.5?'#c84a1a':'#e8782a',cx,cy,s,s-1);if(R()<.45)p('#ffd060',cx+1,cy,1,1);}};
/* v0.16: a demigod's own ground: Vessa's lamp posts and Hob's pools */
SPR.lamp={rows:[]};SPR.pool={rows:[]};
DETAIL.lamp=(p,x,f)=>{p(K,14,9,4,23);p('#3a3a44',15,10,2,21);p('#5a5a66',15,10,1,21);p(K,11,28,10,4);p('#4a4a54',12,29,8,2); // the post
 p(K,10,2,12,10);p(K,12,0,8,2);p('#2a2a32',13,1,6,1);p('#ffd860',11,3,10,8);p('#fff4c0',13,4,6,5);p('#fffbe8',15,5,2,3);p(K,15,3,2,8);p(K,11,6,10,1);p('#c89a3a',10,11,12,1);
 p('#f4f0e0',f?4:23,f?6:4,2,1);p('#f4f0e0',f?26:6,f?3:8,2,1);}; // two moths at the light
DETAIL.pool=(p,x,f)=>{const R=mulberry(5);for(let y=0;y<32;y++)for(let i=0;i<32;i++){const d=((i-16)/14.5)**2+((y-16)/12.5)**2+Math.sin(i*.7+y*.4)*.05;
 if(d<1)p(d>.84?'#9ae8f0':d>.7?'#3a9ac0':d>.4?'#2a78b0':'#1d5a98',i,y);}
 for(let k=0;k<3;k++){const rr=3+((f*2+k*4)%9),cx=13+k*3,cy=14+k%2*3;for(let a=0;a<24;a++){const t=a/24*6.28,px=Math.round(cx+Math.cos(t)*rr),py=Math.round(cy+Math.sin(t)*rr*.7);if(((px-16)/14)**2+((py-16)/12)**2<.8)p(rr>8?'#5ab0d8':'#cff4ff',px,py);}}
 [[7,10],[22,20],[9,21]].forEach(([i,y],n)=>{p('#2a6a24',i-2,y-1,6,4);p('#4aa03a',i-1,y-1,4,3);p('#1a4a1a',i+1,y,1,2);if(n===1){p('#ff9ad8',i,y-2,2,2);p('#fff',i,y-2);}});};
/* v0.18: smith weapons and the Lamplighter's set */
Object.assign(SPR,{i_hammer:{rows:[]},i_sling:{rows:[]},i_rwand:{rows:[]},i_lantern:{rows:[]},i_lcoat:{rows:[]}});
Object.assign(DETAIL,{
 i_hammer(p){for(let i=0;i<19;i++)p('#7a5230',6+i,27-i,2,2);p('#6a6660',14,3,16,10);p('#8a8680',14,3,16,3);p('#4a4640',14,11,16,2);p('#c8c4bc',15,4,2,7);p(K,13,3,1,10);p(K,30,3,1,10);},
 i_sling(p){for(let t=0;t<=20;t++){const a=t/20*Math.PI;p('#8a5a2a',Math.round(6+t),Math.round(6+Math.sin(a)*14),2,1);}p('#c8a878',12,16,9,5);p('#8a6a42',12,20,9,1);
   for(let y=13;y<20;y++)for(let x=13;x<20;x++)if((x-16.5)**2+(y-16.5)**2<10)p((x+y)%3?'#8a8680':'#c8c4bc',x,y);p('#e8e0d0',4,5,3,3);p('#e8e0d0',26,5,3,3);},
 i_rwand(p){for(let i=0;i<18;i++)p('#5a6a7a',6+i,25-i,2,2);for(let y=1;y<13;y++)for(let x=19;x<31;x++){const d=Math.abs(x-25)+Math.abs(y-7);if(d<6)p(d<3?'#cfe4f0':(x+y)%2?'#5a96cc':'#7fc8d8',x,y);}
   p('#ffffff',24,4,2,2);p('#7fc8d8',27,15,2,3);p('#5a96cc',22,17,2,2);},
 i_lantern(p){p('#4a4038',11,3,10,2);p('#3a3028',15,1,2,3);for(let y=5;y<26;y++){const w=y<8||y>22?6:7;p('#5a4a38',16-w,y,2,1);p('#5a4a38',14+w,y,2,1);}
   for(let y=8;y<23;y++)for(let x=11;x<21;x++)p(Math.hypot(x-15.5,y-16)<4?'#fff6c0':Math.hypot(x-15.5,y-16)<6?'#f0d060':'#d8782a',x,y);p('#4a4038',9,25,14,3);p('#5a4a38',15,8,2,15);},
 i_lcoat(p){for(let y=4;y<30;y++){const w=Math.round(6+(y-4)*.3);p(y<9?'#6a4a2a':'#8a5a32',16-w,y,w*2,1);p('#5a3a1e',16-w,y,2,1);}
   p('#d8782a',15,9,2,20);for(const yy of [12,17,22])p('#f0d060',14,yy,4,2);p('#3a2a1a',10,4,12,3);p('#f0d060',8,8,3,3);}
});
/* v0.20: the village's two stores. Provisions: a grain sack with a loaf. Salvage: timber and an iron bar, tied */
Object.assign(SPR,{i_prov:{rows:[]},i_salv:{rows:[]}});
Object.assign(DETAIL,{
 i_prov(p){for(let y=8;y<29;y++){const w=Math.round(7+Math.sin((y-8)/21*Math.PI)*4);p(K,15-w,y,w*2+2,1);p(y<12?'#a8865a':'#c8a878',16-w,y,w*2,1);p('#8a6a42',16-w,y,2,1);}
   p('#6a4a2a',11,9,10,2);p('#e8d8a0',13,5,6,4);p('#f0e0b0',14,4,2,1);for(const [x,y] of [[13,16],[18,19],[14,23]])p('#8a6a42',x,y,2,1);
   p(K,19,21,11,8);p('#c87a3a',20,22,9,6);p('#e89a4a',21,22,6,2);p('#8a4a1e',22,25,1,2);p('#8a4a1e',25,25,1,2);},
 i_salv(p){for(let i=0;i<3;i++){const y=8+i*7;p(K,3,y-1,24,6);p(i===1?'#9a6a3a':'#b07a42',4,y,22,4);p('#7a5230',4,y+3,22,1);p('#d8a868',6,y,8,1);}
   p(K,7,4,20,5);p('#6a6660',8,5,18,3);p('#a8a49c',8,5,18,1);p('#4a4640',8,7,18,1);
   p('#3a2a1a',10,4,2,26);p('#3a2a1a',22,4,2,26);p('#c8c4bc',26,22,3,3);p('#e8c25a',27,23,1,1);}
});
/* v0.21: Emberfall's buildings: a watchtower, a granary, palisade stakes and a stone wall (the map props and the Hearth icons) */
Object.assign(SPR,{tower:{rows:[]},granary:{rows:[]},stakes:{rows:[]},stonewall:{rows:[]},i_tower:{rows:[]},i_granary:{rows:[]},i_wall:{rows:[]}});
Object.assign(DETAIL,{
 tower(p,x,f){
  p(K,8,13,3,19);p(K,21,13,3,19);p('#8a5a32',9,13,1,19);p('#7a5230',22,13,1,19); // legs
  for(let i=0;i<10;i++){p('#5a3a1e',10+i,19+i,2,1);p('#5a3a1e',20-i,19+i,2,1);} // braces
  p(K,5,11,22,3);p('#a87c48',6,11,20,1);p('#8a6238',6,12,20,1); // platform
  p(K,7,5,18,7);p('#94693c',8,6,16,5);p('#6a4a2a',8,10,16,1); // the watch hut
  p(K,13,6,6,4);p(f?'#ffe890':'#ffd060',14,7,4,2); // its lit window
  for(let y=0;y<6;y++){const w=4+y*2;p(K,16-w-1,y,w*2+2,1);p(y%2?'#a84a32':'#c86a4a',16-w,y,w*2,1);} // roof
  p('#e8c25a',15,0,2,1);},
 granary(p){
  p(K,6,14,20,17);p('#b8875a',7,15,18,15);for(let y=17;y<30;y+=3)p('#946a40',7,y,18,1); // timber walls
  p(K,13,21,6,9);p('#5a3a1e',14,22,4,8);p('#e8c25a',17,25,1,1); // door
  p(K,4,29,24,3);p('#8a8680',5,29,22,2); // stone footing
  for(let y=2;y<15;y++){const w=Math.round(3+(y-2)*.95);p(K,16-w-1,y,w*2+2,1);p(y%3?'#d8b84a':'#b8943a',16-w,y,w*2,1);} // thatch
  p('#f0d878',14,3,4,1);p(K,22,25,6,6);p('#d8c8a0',23,26,4,4);p('#b8a880',23,26,4,1);}, // a sack by the door
 stakes(p){p(K,0,19,32,1);p('#5a3a1e',0,20,32,2);
  for(let i=0;i<6;i++){const x=1+i*5,h=15+(i%2)*3;p(K,x,32-h-2,5,h+2);p('#8a6238',x+1,32-h,3,h);p('#a87c48',x+1,32-h,1,h);p('#c89a62',x+2,32-h-2,1,2);}},
 stonewall(p){for(let row=0;row<4;row++){const y=14+row*4,o=row%2?4:0;for(let b=-1;b<4;b++){const x=b*9+o;p(K,x,y,9,4);p(['#8a8680','#7a7670','#9a968e'][(b+row+3)%3],x+1,y+1,7,2);}}p(K,0,30,32,2);
  for(let i=0;i<4;i++){p(K,2+i*8,10,5,4);p('#9a968e',3+i*8,11,3,2);}}
});
DETAIL.i_tower=DETAIL.tower;DETAIL.i_granary=DETAIL.granary;DETAIL.i_wall=DETAIL.stakes;
/* v0.22: a guard of the Emberfall watch: kettle helm, an ember-orange tabard with the village's flame, a spear and a lantern */
SPR.guard={rows:[]};
DETAIL.guard=(p,x,f)=>{
 p(K,23,1,3,31);p('#8a5a2a',24,5,1,26);p(K,22,0,5,6);p('#d8dce4',23,1,3,4);p('#ffffff',23,1,1,3); // the spear
 const s=f?1:0;p(K,11,25,4,7);p(K,17,25,4,7);p('#5a3a1e',12,25+s,2,5-s);p('#5a3a1e',18,26-s,2,4+s);p('#3a2a1a',11,30,4,2);p('#3a2a1a',17,30,4,2); // legs and boots
 p(K,10,13,12,13);p('#d8782a',11,14,10,11);p('#b85a1e',11,23,10,2);p('#f0d060',15,16,2,4);p('#fff0a0',15,16,1,2); // tabard and its flame
 p(K,8,14,3,9);p('#a8a49c',9,15,1,7);p(K,21,13,3,9);p('#a8a49c',22,14,1,7);p('#e8b890',22,20,2,3); // arms, the spear hand
 p(K,12,7,8,7);p('#e8b890',13,8,6,5);p(K,14,10,1,1);p(K,17,10,1,1); // face
 p(K,9,4,14,5);p('#8a8e98',10,5,12,3);p('#c8ccd4',11,5,8,1);p(K,12,2,8,3);p('#8a8e98',13,3,6,2); // kettle helm
 p(K,4,20,7,9);p('#3a3028',5,21,5,1);p(f?'#fff6c0':'#ffd860',5,22,5,5);p('#fffbe8',7,23,1,3);p('#3a3028',5,27,5,1);p(K,7,18,1,3);}; // the lantern
/* v0.23: the village you can see. A home with dark windows (the Stir is Rising), two villagers who walk the square, and the cart that
   comes back full after a seal breaks */
SPR.housedark={rows:SPR.house.rows,shade:{r:'R',w:'o'},pal:{Y:'#2a2420',w:'#a89878',o:'#8a7a5e'}};
Object.assign(SPR,{villager:{rows:[]},villager2:{rows:[]},cart:{rows:[]}});
const villagerArt=(col,hair,extra)=>(p,x,f)=>{
 const s=f?1:0;p(K,11,25,4,7);p(K,17,25,4,7);p('#5a3a1e',12,25+s,2,5-s);p('#5a3a1e',18,26-s,2,4+s);p('#3a2a1a',11,30,4,2);p('#3a2a1a',17,30,4,2); // legs
 p(K,9,13,14,14);p(col[0],10,14,12,12);p(col[1],10,23,12,3);p('#e8dfc8',13,16,6,8);p('#c8bca0',13,22,6,2); // smock and apron
 p(K,7,15,3,8);p(col[0],8,16,1,6);p(K,22,15,3,8);p(col[0],23,16,1,6);p('#e8b890',8,21,2,2);p('#e8b890',22,21,2,2); // arms
 p(K,12,6,8,8);p('#e8b890',13,7,6,6);p(K,14,9,1,1);p(K,17,9,1,1);p('#c86a4a',15,11,2,1); // face
 p(K,11,3,10,5);p(hair,12,4,8,3);p(hair,12,7,1,3);p(hair,19,7,1,3);extra(p);};
DETAIL.villager=villagerArt(['#5a7a9a','#3a5a7a'],'#a8562a',p=>{p(K,22,19,8,7);p('#c89a3a',23,20,6,5);p('#e04a3a',24,20,2,2);p('#7ac25a',26,20,2,2);}); // a basket of apples
DETAIL.villager2=villagerArt(['#7a6a3a','#5a4a2a'],'#2a1e16',p=>{p(K,9,2,14,3);p('#b8943a',10,2,12,2);p(K,12,0,8,3);p('#d8b84a',13,0,6,2);}); // a straw hat
// v0.29: Tam, the woodcutter's boy: small, a green smock, a hatchet over his shoulder (drawn as a card a size smaller than the grown-ups)
SPR.tam={rows:[]};DETAIL.tam=villagerArt(['#5a8a3a','#3a6a2a'],'#d89a3a',p=>{p(K,22,6,3,14);p('#7a5230',23,7,1,12);p(K,20,3,8,5);p('#c8c4bc',21,4,6,3);p('#e8e4dc',21,4,6,1);});
DETAIL.cart=(p,x,f)=>{
 p(K,3,14,26,10);p('#8a6238',4,15,24,8);p('#6a4a2a',4,19,24,1);p('#a87c48',4,15,24,1); // the bed
 p(K,5,8,9,7);p('#b07a42',6,9,7,5);p('#d8a868',6,9,7,1); // timber
 p(K,15,6,11,9);p('#c8a878',16,7,9,7);p('#a8865a',16,11,9,1);p('#8a6a42',20,7,1,7); // a grain sack
 p(K,26,10,2,2);p('#a8a49c',22,10,4,1); // iron bar
 for(const cx of [9,23]){for(let y=-5;y<=5;y++)for(let xx=-5;xx<=5;xx++){const d=Math.hypot(xx,y);if(d<5.6&&d>4)p(K,cx+xx,26+y);else if(d<=4&&d>3)p('#7a5230',cx+xx,26+y);}p(K,cx-1+(f?1:0),25,2,2);} // wheels
 p(K,28,18,4,2);p('#5a3a1e',28,18,3,1);}; // the shaft
/* v0.24: landmarks raised from seal relics. The Thorn hedge, the Bell tower, and a plinth for each of the other demigods' relics */
Object.assign(SPR,{hedge:{rows:[]},belltower:{rows:[]},mark_cinder:{rows:[]},mark_skarn:{rows:[]},mark_rust:{rows:[]},mark_corve:{rows:[]},mark_twin:{rows:[]},mark_silk:{rows:[]},mark_gorm:{rows:[]},mark_nhal:{rows:[]}});
const plinth=p=>{p(K,6,25,20,7);p('#8a8680',7,26,18,5);p('#a8a49c',7,26,18,1);p('#5c5852',7,30,18,1);p(K,9,22,14,4);p('#9a968e',10,23,12,2);};
Object.assign(DETAIL,{
 hedge(p,x,f){for(let i=0;i<5;i++){const cx=4+i*6,h=12+(i%2)*4;for(let y=0;y<h;y++){const w=Math.round(Math.sin((y+1)/h*Math.PI)*4)+1;p(y%3?'#3a7a2a':'#2f6a24',cx-w,31-y,w*2,1);}}
   p(K,0,31,32,1);[[6,22],[13,18],[19,21],[26,19],[9,26],[23,25]].forEach(([a,b])=>{p('#e04a3a',a,b,2,2);p('#ffb0a0',a,b);});for(let i=0;i<8;i++)p('#d8c8a0',3+i*4,24-(i%3)*3,1,2);},
 belltower(p,x,f){p(K,7,6,3,26);p(K,22,6,3,26);p('#8a6238',8,6,1,26);p('#7a5230',23,6,1,26);for(let i=0;i<9;i++){p('#5a3a1e',10+i,22+i,2,1);p('#5a3a1e',21-i,22+i,2,1);}
   for(let y=0;y<6;y++){const w=4+y*2;p(K,16-w-1,y,w*2+2,1);p(y%2?'#a84a32':'#c86a4a',16-w,y,w*2,1);}p(K,9,6,14,2);p('#8a6238',10,6,12,1);
   const s=f?1:0;for(let y=0;y<9;y++){const w=Math.round(2+y*.5);p(y>6?'#c89a3a':'#e8c25a',16-w+s,9+y,w*2,1);}p('#fff0a0',14+s,10,2,4);p(K,15+s,18,2,2);},
 mark_cinder(p){plinth(p);for(let y=10;y<22;y++)for(let x=10;x<22;x++){const d=Math.hypot(x-16,y-17);if(d<5.5)p(d<2.5?'#fff6c0':d<4?'#f0d060':'#d8782a',x,y);}p('#e04a3a',12,8,2,3);p('#f0d060',17,6,2,4);p('#d8782a',20,9,2,2);},
 mark_skarn(p){plinth(p);p(K,15,2,2,21);p('#5a5a66',15,3,1,19);p(K,6,6,20,3);p('#8a8e98',7,7,18,1);p('#5a4a6a',22,4,5,7);p('#f0d060',23,5,2,2);for(let i=0;i<6;i++)p('#5a4a6a',5+i,7-(i%2),1,3);p('#f0d060',16,1,1,1);},
 mark_rust(p){plinth(p);p(K,14,12,4,11);p('#6a4a2a',15,12,2,11);p(K,9,3,14,11);p('#8a8e98',10,4,12,9);p('#b8bcc4',11,4,10,2);p('#a84a32',12,8,3,3);p('#d8782a',19,6,2,4);p(K,11,8,10,2);p('#f0d060',14,8,4,1);},
 mark_corve(p){plinth(p);for(let y=3;y<23;y++){const w=y<6?y-1:5;p(K,16-w-1,y,w*2+2,1);p(y%4?'#7a7670':'#6e6a64',16-w,y,w*2,1);}for(let y=8;y<17;y++){const w=Math.max(0,Math.round((16-y)*.5));p('#d8b84a',16-w,y,w*2+1,1);}p('#3a5a2a',11,18,10,2);},
 mark_twin(p){plinth(p);for(let y=4;y<23;y++){const w=y<7?y+2:8;p(K,16-w-1,y,w*2+2,1);p('#8a8680',16-w,y,w,1);p('#a8a49c',16,y,w,1);}p(K,15,4,2,19);p('#dc84e6',11,11,2,2);p('#dc84e6',20,11,2,2);p(K,10,16,4,1);p(K,19,16,4,1);},
 mark_silk(p){plinth(p);p(K,15,2,2,21);p('#7a5230',15,3,1,19);for(let y=8;y<18;y++){const w=Math.round(5-Math.abs(y-13)*.6);p('#d8d0e8',16-w,y,w*2,1);p('#a898c8',16-w,y,1,1);}p('#5a4a6a',12,19,8,2);for(let i=0;i<7;i++)p('rgba(240,240,232,.9)',17+i,6+i*2);},
 mark_gorm(p){plinth(p);for(let i=0;i<5;i++){const x=8+i*4;for(let y=4+(i%2)*3;y<23;y++)p(y%3?'#6a4a2a':'#5a3a1e',x+Math.round(Math.sin(y/3+i)*1),y,2,1);}p(K,8,15,17,3);p('#8a6a3a',9,15,15,2);p('#7fd860',10,5,2,2);p('#7fd860',22,7,2,2);p('#e8c25a',15,2,3,2);},
 mark_nhal(p){plinth(p);p(K,13,16,6,7);p('#cfe4f0',14,16,4,6);for(let y=6;y<17;y++){const w=Math.round(4+(y-6)*.6);if(y<9)continue;p(K,16-w-1,y,w*2+2,1);p(y<11?'#8ad0f0':'#cfe4f0',16-w,y,w*2,1);}p('#ffffff',12,10,3,1);p('#dc84e6',18,11,2,2);for(const [a,b] of [[9,4],[22,5],[16,2]])p('#e8f4ff',a,b,1,2);}
});
/* v0.25: the Lamp hall (Ysolde's guild comes back), a lamplighter with pole and lantern who stands at a guarded Emberlight, and the Twin's echo pillars */
Object.assign(SPR,{hall:{rows:[]},i_hall:{rows:[]},lamplighter:{rows:[]},echopillar:{rows:[]}});
Object.assign(DETAIL,{
 hall(p,x,f){
  p(K,4,14,24,17);p('#9a7a5a',5,15,22,15);for(let y=18;y<30;y+=4)p('#7a5a3a',5,y,22,1);p('#6a4a2a',5,15,1,15);p('#6a4a2a',26,15,1,15); // timber walls
  p(K,13,21,6,10);p('#5a3a1e',14,22,4,9);p('#e8c25a',17,26,1,1); // the door
  for(const wx of [7,21]){p(K,wx,18,4,4);p(f?'#ffe890':'#ffd060',wx+1,19,2,2);} // lit windows
  for(let y=3;y<15;y++){const w=Math.round(3+(y-3)*1.1);p(K,16-w-1,y,w*2+2,1);p(y%3?'#5a5a6e':'#6a6a80',16-w,y,w*2,1);} // slate roof
  p(K,14,0,4,5);p(f?'#fff6c0':'#ffd860',15,1,2,3); // the guild lantern on the ridge
  p(K,3,30,26,2);p('#8a8680',4,30,24,1);},
 lamplighter(p,x,f){villagerArt(['#3a4a6a','#2a3450'],'#c8c4bc',q=>{q(K,25,1,2,30);q('#7a5230',25,2,1,28);q(K,24,1,6,2);q('#5a4a38',25,1,4,1); // the pole
   q(K,27,3,5,8);q('#3a3028',28,4,3,1);q(f?'#fff6c0':'#ffd860',28,5,3,4);q('#fffbe8',29,6,1,2);})(p,x,f);}, // and its lantern
 echopillar(p){
  p(K,9,2,14,29);p('#8a8680',10,3,12,27);p('#6e6a64',18,3,4,27);p('#a8a49c',11,3,2,27); // the shaft
  for(const y of [8,16,23]){p(K,9,y,14,1);p('#5c5852',10,y+1,12,1);}
  p(K,7,0,18,3);p('#9a968e',8,1,16,1);p(K,6,29,20,3);p('#7a7670',7,30,18,1); // capital and foot
  p('#dc84e6',14,11,3,1);p('#dc84e6',15,12,1,2);p('#c8a0f0',13,19,2,2);p('#dc84e6',16,20,2,1);p('#dc84e6',14,26,4,1);p(K,19,4,1,3);p(K,12,24,1,3);} // echo runes, old cracks
});
DETAIL.i_hall=DETAIL.hall;
/* v0.29: a storm cairn on Skarn's perch: stacked flat stones, a shepherd's rag on a stick, lichen on the windward side */
SPR.stormcairn={rows:[]};
DETAIL.stormcairn=p=>{
 p(K,5,24,22,8);p('#7a7670',6,25,20,6);p('#9a968e',6,25,20,1);p('#5c5852',6,30,20,1); // the broad bottom stone
 p(K,7,17,18,8);p('#8a8680',8,18,16,6);p('#a8a49c',8,18,16,1);p('#6e6a64',20,18,4,6); // the second course
 p(K,9,11,14,7);p('#7a7670',10,12,12,5);p('#9a968e',10,12,12,1); // the third
 p(K,11,6,10,6);p('#8a8680',12,7,8,4);p('#b0aca4',12,7,8,1); // the cap stone
 p(K,15,0,2,7);p('#7a5230',15,1,1,6);p(K,17,0,8,5);p('#c8c4bc',17,1,6,3);p('#e8e4dc',17,1,6,1);p('#a8a49c',23,2,2,2); // the rag streams in the wind
 p('#7a9a5a',7,26,3,2);p('#7a9a5a',9,19,2,2);p('#8ab06a',11,13,2,1);p('#6a8a4a',13,8,1,1);}; // lichen

/* v0.30: a well shaft Mother Silk has spun shut: a hanging curtain of grey-white thread, thicker at the top, a few strands loose, a dead leaf caught in it */
SPR.silkcurtain={rows:[]};
DETAIL.silkcurtain=p=>{
 p(K,6,0,20,4);p('#d8d4e0',7,0,18,3);p('#f0eef4',7,0,18,1); // the knot at the well-mouth
 for(let x=7;x<25;x+=2){const h=18+((x*7)%9);p('#b8b4c4',x,3,1,h);p('#e0dce8',x+1,3,1,h-4);} // the hanging strands
 p('#c8c4d4',8,10,16,1);p('#c8c4d4',9,16,14,1);p('#c8c4d4',10,22,12,1); // cross threads
 p('#8a7a5a',15,12,3,2);p('#6a5a3a',16,14,1,1); // a dead leaf caught in it
 p('#a8a4b4',9,27,1,4);p('#a8a4b4',22,26,1,5);}; // loose ends

/* v0.26 (emberfall-hearth.md step 7): Benna's forge in Emberfall, and the six marks she works into your gear.
   The forge glows at night like the Emberlights do; the marks are small, flat icons so they read on a phone list. */
Object.assign(SPR,{forge:{rows:[]},i_forge:{rows:[]},i_mkeen:{rows:[]},i_mweight:{rows:[]},i_mbank:{rows:[]},i_mriv:{rows:[]},i_mquilt:{rows:[]},i_mlight:{rows:[]}});
Object.assign(DETAIL,{
 forge(p,x,f){
  p(K,3,15,26,17);p('#6e6660',4,16,24,15);for(let y=19;y<31;y+=4)p('#565048',4,y,24,1); // the stone shed
  p('#4a443e',4,16,1,15);p('#4a443e',27,16,1,15);
  p(K,11,19,10,12);p('#2a1c14',12,20,8,11); // the mouth of the forge
  const g=f?'#ffd060':'#ff8c2a';p(g,13,24,6,6);p(f?'#fff0b0':'#ffc060',14,26,4,4);p('#fff6dc',15,28,2,2); // the coals, brighter at night
  for(let i=0;i<4;i++)p(f?'#ffb040':'#e8762a',13+i*2,22-(i%2),1,1); // sparks over the fire
  p(K,6,8,6,8);p('#5a5450',7,9,4,7);p('#8a8680',7,9,4,1); // the anvil block
  p(K,4,6,11,3);p('#a8a49c',5,7,9,1);p('#8a8680',5,8,9,1);p('#c8c4bc',12,7,2,1); // the anvil
  for(let y=2;y<15;y++){const w=Math.round(2+(y-2)*.9);p(K,22-w,y,w*2+2,1);p(y%3?'#5a5a6e':'#6a6a80',23-w,y,w*2,1);} // the roof over the fire
  p(K,21,0,5,4);p('#4a4640',22,0,3,4);for(let i=0;i<3;i++)p(f?'#8a8498':'#6e6a74',22+(i%2),0-i,2,1); // chimney and smoke
  p(K,2,31,28,1);},
 i_mkeen(p){p(K,5,24,8,6);p('#6a4a2a',6,25,6,4); // a bright edge, taken back three times
  for(let i=0;i<20;i++){p(K,10+i,22-i,5,4);p(i>13?'#fffbe8':'#c8c4bc',11+i,22-i,3,2);}
  p('#fff6dc',27,3,3,3);p('#ffe070',26,6,2,2);},
 i_mweight(p){p(K,13,6,6,22);p('#6a4a2a',14,7,4,20); // a heavy lead head on a short haft
  p(K,5,3,22,12);p('#4a4640',6,4,20,10);p('#6e6a64',6,4,20,3);p('#8a8680',7,5,6,1);p('#2e2a26',6,12,20,2);
  p('#a8a49c',8,8,3,3);},
 i_mbank(p){p(K,10,4,12,24);p('#5a3a1e',11,5,10,22); // a haft with a coal alive inside it
  p(K,12,12,8,10);p('#ff8c2a',13,13,6,8);p('#ffd060',14,15,4,5);p('#fff6dc',15,17,2,2);
  for(const [a,b] of [[9,8],[22,10],[16,1],[24,20]])p('#ffb040',a,b,2,2);},
 i_mriv(p){p(K,6,4,20,25);p('#6e6a64',7,5,18,23);p('#8a8680',7,5,18,2);p('#4a4640',7,26,18,2); // plates and rivet heads
  for(const y of [9,15,21])for(const xx of [9,15,21]){p(K,xx,y,4,4);p('#c8c4bc',xx+1,y+1,2,2);}
  p('#2e2a26',15,5,2,23);},
 i_mquilt(p){p(K,4,6,24,21);p('#8a6a42',5,7,22,19); // quilted squares, soft and deep
  for(let i=0;i<4;i++)p('#6a4a2a',5,10+i*5,22,1);for(let i=0;i<4;i++)p('#6a4a2a',9+i*5,7,1,19);
  for(let y=0;y<4;y++)for(let xx=0;xx<4;xx++)p('#a8865a',6+xx*5,8+y*5,3,3);
  p('#c8a878',6,8,3,3);},
 i_mlight(p){p(K,9,3,14,9);p('#9a7a5a',10,4,12,7);p('#c8a878',10,4,12,2); // a cut-down coat and a quick boot
  p(K,6,12,20,6);p('#8a6a42',7,13,18,4);
  p(K,8,20,16,10);p('#5a3a1e',9,21,14,8);p('#3a2a1a',9,27,14,2);p('#c8c4bc',20,22,3,2);
  for(const [a,b] of [[3,16],[1,21],[4,25]])p('#9ad8ff',a,b,4,1);}
});
DETAIL.i_forge=DETAIL.forge;

/* v0.26 (ROADMAP D, answer 4): Corve's isle. A stand of reed you can step into, and the flattened stand left after he poles round for the angle. */
Object.assign(SPR,{reedbed:{rows:[]},reedtrod:{rows:[]}});
Object.assign(DETAIL,{
 reedbed(p,x,f){
  const G1=f?'#4a5a3a':'#6a7a46',G2=f?'#3a4a2e':'#55683a',H='#8a7a4a';
  for(let i=0;i<13;i++){const bx=3+i*2+((i*7)%2),h=16+((i*5)%11),lean=((i%3)-1);
    p(K,bx-1,31-h,3,h);p(i%2?G1:G2,bx,31-h,1,h);
    if(lean)p(i%2?G1:G2,bx+lean,31-h-2,1,3);
    p(H,bx,31-h-3,1,3);p(K,bx-1,31-h-4,3,2);p(f?'#6a5a38':'#a89050',bx,31-h-3,1,1);}
  p(K,1,29,30,3);p(f?'#2a3a30':'#3e5244',2,29,28,2);},
 reedtrod(p,x,f){
  const G1=f?'#3a4a2e':'#55683a';
  for(let i=0;i<9;i++){const y=22+(i%5)*2,w=7+((i*5)%9);p(K,3+((i*7)%14),y-1,w+2,3);p(i%2?G1:'#6a7a46',4+((i*7)%14),y,w,1);}
  p(K,1,29,30,3);p(f?'#2a3a30':'#3e5244',2,29,28,2);}
});

/* v0.27: the people of Emberfall on the map, the thorn walls of Brakka's hedge, and what is left when one burns */
Object.assign(SPR,{p_bram:{rows:[]},p_hild:{rows:[]},p_pell:{rows:[]},thornwall:{rows:[]},thornash:{rows:[]}});
DETAIL.p_bram=villagerArt(['#a84a32','#7a3020'],'#d8d4cc',p=>{p('#d8d4cc',12,10,8,3);p('#d8d4cc',13,13,6,4);p('#b8b4ac',14,15,4,3);p('#c86a4a',15,11,2,1); // a long white beard
 p(K,25,8,3,22);p('#7a5230',26,9,1,20);p(K,23,6,8,7);p('#b8bcc4',24,7,6,5);p('#eef0f4',28,7,2,5);p(K,26,18,3,3);p('#e04a3a',26,18,2,2);}); // the axe, a red rag round it
DETAIL.p_hild=villagerArt(['#3a5a3a','#28402a'],'#3a5a3a',p=>{p(K,9,2,14,3);p(K,9,3,3,12);p(K,20,3,3,12);p('#4a7048',10,3,12,3);p('#3a5a3a',10,5,2,9);p('#3a5a3a',20,5,2,9);p('#6a4a2a',13,6,6,1); // a green hood
 p(K,3,6,2,20);p('#8a5a2a',3,8,1,16);p('#8a5a2a',4,6,2,2);p('#8a5a2a',4,24,2,2);p('#e8e0d0',6,8,1,16);}); // an unstrung bow
DETAIL.p_pell=villagerArt(['#d8d0c0','#b0a890'],'#8a4a22',p=>{p(K,10,0,12,5);p('#f4f0e6',11,0,10,4);p('#d8d0c0',11,3,10,1); // a baker's cap
 p(K,20,18,11,7);p('#c88a42',21,19,9,5);p('#e8b870',22,19,7,2);p('#8a5a2a',23,21,1,2);p('#8a5a2a',26,21,1,2);p('#f4f0e6',12,12,2,1);}); // a loaf, flour on her chin
// v0.37 (answer 70): Master Orrin at his kiln: grey hair, a scorched leather apron, long tongs
SPR.p_orrin={rows:[]};DETAIL.p_orrin=villagerArt(['#6a4a32','#4a3222'],'#b8b4ac',p=>{p('#8a5a3a',13,16,6,8);p('#3a2418',14,18,1,1);p('#3a2418',17,21,1,1);p('#b8b4ac',11,6,2,5);p('#b8b4ac',19,6,2,5); // apron, scorch marks, grey hair to the ears
 p(K,24,4,2,22);p('#8a8e96',24,5,1,20);p(K,27,4,2,22);p('#8a8e96',28,5,1,20);p(K,23,2,7,3);p('#ff9a3a',25,2,3,2);p('#ffe070',26,2,1,1);}); // tongs holding a coal
DETAIL.thornwall=p=>{ // a thick wall of thorn, taller than a man
 for(let y=4;y<32;y++){const w=y<8?9+y-4:14+((y*5)%3);p(K,16-w-1,y,w*2+2,1);p(y%4?'#2f5a22':'#24481c',16-w,y,w*2,1);}
 for(let i=0;i<46;i++){const a=3+(i*11)%26,b=6+(i*17)%24;p(i%3?'#447a30':'#5c9a3e',a,b,2,1);}
 for(let i=0;i<14;i++){const a=2+(i*13)%27,b=5+(i*7)%25;p('#e8dcb8',a,b,1,2);p('#e8dcb8',a+1,b-1,1,1);}
 for(const [a,b] of [[7,10],[21,8],[13,17],[24,20],[6,24],[17,27]]){p('#8a1e1e',a,b,2,2);p('#e04a3a',a,b);}
 for(const x of [4,9,14,19,24,28])p(K,x,2+(x%3),1,4);p(K,1,31,30,1);};
DETAIL.thornash=(p,x,f)=>{for(let i=0;i<9;i++)p(i%2?'#2a2420':'#453a32',3+(i*7)%22,24+(i*3)%7,5,2);for(const [a,b] of [[6,16],[14,19],[22,15]]){p(K,a,b,2,15);p('#3a2e26',a,b,1,14);}for(const [a,b] of [[8,27],[18,25],[24,29]])p(f?'#ff7a2a':'#ffb040',a,b,2,1);};

/* v0.28 (review 2, plan item 4): Aldous's belfry. Bell ropes hanging from the dark, each with a striped grip (a sally), and what is left once one is pulled through. */
Object.assign(SPR,{bellrope:{rows:[]},ropecut:{rows:[]}});
DETAIL.bellrope=(p,x,f)=>{const R=f?'#8a7048':'#b89a62',D=f?'#6a5434':'#8a7048';
 p(K,14,0,4,27);p(R,15,0,2,26);for(let y=1;y<26;y+=3)p(D,15,y,1,1);for(let y=2;y<26;y+=3)p(D,16,y,1,1); // the rope, twisted
 p(K,12,12,8,10);for(let y=13;y<21;y++)p(['#c03a32','#f0e8d8','#3a5a9a'][((y-13)/3|0)%3],13,y,6,1);p('#ffffff',13,13,1,7); // the sally, red white and blue wool
 p(K,11,26,10,4);p(R,12,27,8,2);p(D,13,28,6,1);p(K,9,29,14,2);p(f?'#3a3028':'#4a3e30',10,29,12,1);}; // the tail, coiled on the floor
DETAIL.ropecut=(p,x,f)=>{const R=f?'#8a7048':'#b89a62';
 p(K,8,24,16,6);p(R,9,25,14,4);p('#8a7048',10,26,12,1);p('#8a7048',11,28,10,1); // a coil of rope that came down
 p(K,14,20,4,5);p(R,15,20,2,4);p('#f0e8d8',14,19,1,2);p('#f0e8d8',17,19,1,2);p('#f0e8d8',16,18,1,2); // the frayed end
 p(K,12,26,8,3);p('#c03a32',13,27,2,1);p('#f0e8d8',15,27,2,1);p('#3a5a9a',17,27,2,1);};

/* v0.32 (review 2, plan item 4): the Rust Knight's last watch. An old standard on a leaning pole: tattered colours, rust-red and faded gold,
   a broken spear-point on top. And what is left once he has cut one down: the pole snapped, the cloth in the mud. */
Object.assign(SPR,{standard:{rows:[]},standardcut:{rows:[]}});
DETAIL.standard=(p,x,f)=>{const P='#6a5a44',Pd='#4a3e30',R=f?'#8a2a22':'#a8382c',Rd='#6a1e1a',G='#c8a050';
 p(K,14,2,4,28);p(P,15,3,2,27);p(Pd,16,4,1,25); // the pole
 p(K,13,0,6,4);p('#8a8e98',14,1,4,2);p('#c0c4cc',15,0,2,1); // a broken spear-point, rusted
 p(K,17,5,13,13);for(let y=6;y<17;y++){const w=11-((y*3+(f?1:0))%4)-(y>13?(y-13)*2:0);p(y%3?R:Rd,18,y,Math.max(2,w),1);} // the cloth, torn along its edge
 p(G,19,8,6,1);p(G,19,12,5,1);p(G,21,9,2,3); // the faded device: a gold tower
 for(const [a,b] of [[27,7],[25,15],[23,16]])p(K,a,b,1,1); // holes
 p(K,11,29,10,2);p('#3a3026',12,29,8,1);}; // the foot, sunk in mud
DETAIL.standardcut=(p,x,f)=>{const P='#6a5a44',R='#8a2a22';
 p(K,14,20,4,11);p(P,15,21,2,9);p('#e8dcb8',15,20,2,1); // the stump, cut clean
 p(K,4,26,14,4);p(R,5,27,12,2);p('#c8a050',8,27,3,1); // the colours in the mud
 p(K,18,27,11,3);p(P,19,28,9,1);}; // the rest of the pole

/* v0.33 (review 2, plan item 4): Nhal's Glass Cathedral. A tall pane of old glass in a lead frame on a stone foot, pointed like a chapel window,
   its cells pale blue, violet, rose and green (they shift a little between frames); and what is left once one has burst: the foot and a spray of glints. */
Object.assign(SPR,{glasspane:{rows:[]},glassburst:{rows:[]}});
DETAIL.glasspane=(p,x,f)=>{const Ld='#2e2838',Lt='#5a5070',C=f?['#b8c8f0','#e0c0e8','#b8ecdc','#a8d0f0']:['#a8d0f0','#c8b8f0','#f0c8dc','#b8ecdc'];
 p(K,14,0,4,1);p(K,12,1,8,1);p(K,10,2,12,1);p(K,9,3,14,24); // the pointed outline
 p(Ld,15,1,2,1);p(Ld,13,2,6,1);p(Ld,10,3,12,23); // lead
 p(C[0],14,2,4,1);p(C[1],12,3,8,2); // the point
 for(let r=0;r<4;r++)for(let q=0;q<2;q++)p(C[(r+q+(f?1:0))%4],11+q*5,5+r*5,4,4); // the cells
 p(Lt,16,3,1,23);p('#ffffff',12,6,1,2);p('#ffffff',13,8,1,1);p('#ffffff',17,11,1,2);p('#ffffff',18,13,1,1);p('#ffffff',12,17,1,2); // a light caught in the glass
 p(K,7,26,18,5);p('#6a6478',8,27,16,3);p('#8a84a0',8,27,16,1);p('#4a4458',8,29,16,1);}; // the stone foot
DETAIL.glassburst=(p,x,f)=>{const C=['#a8d0f0','#c8b8f0','#f0c8dc','#b8ecdc','#ffffff'];
 p(K,7,26,18,5);p('#6a6478',8,27,16,3);p('#8a84a0',8,27,16,1); // the foot, empty
 p(K,9,22,3,5);p('#2e2838',10,23,1,4);p(K,20,21,3,6);p('#2e2838',21,22,1,5); // two stubs of lead
 for(let i=0;i<14;i++){const a=3+(i*7)%26,b=24+(i*5)%7;p(C[i%5],a,b,(i%3)?1:2,1);} // glints on the floor
 p(C[f?1:0],12,23,2,1);p(C[f?3:2],18,24,1,2);};
