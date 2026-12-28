const IM25={};
function sheet25(n){if(typeof Image==='undefined')return null;let o=IM25[n];if(!o){o=IM25[n]={img:new Image(),ok:false};o.img.onload=()=>{o.ok=true;if(n==='a'&&typeof TV!=='undefined'){TV.dirty=true;TV.key='';if($('tw'))treeRun();}};o.img.src='px/b25'+n+'.png';}return o.ok?o.img:null;}
/* you look like the move you carry: Vanish a Rogue, Flame cut a Battlemage, Three seals a Sentinel; with your own class's move you look as you always did */
const LOOK25={guile:'rogue',wrath:'battlemage',vigil:'sentinel'};
const look25=()=>S.tal&&S.tal.length?LOOK25[moveNow()]||null:null;
const sex25=()=>S.look&&S.look.sex==='f'?'f':'m';
function face25(px){const l=look25();if(!l)return '';const [x,y]=B25['portrait/'+l+'/'+sex25()],k=px/128;return `<i class="p25" style="width:${px}px;height:${px}px;background:url(px/b25b.png) ${-x*k}px ${-y*k}px/${3072*k}px ${2560*k}px no-repeat"></i>`;}
/* one picture of the tree's sheet as an icon for a button; until the sheet is there, the old icon */
const ICO25={};
function icon25(slot,old){const im=sheet25('a');if(!im)return url(old);if(!ICO25[slot]){const [x,y,w,h]=A25[slot],c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,x,y,w,h,0,0,w,h);try{ICO25[slot]=c.toDataURL();}catch(e){return url(old);}}return ICO25[slot];}
if(typeof Image!=='undefined'){sheet25('a');sheet25('b');} // both sheets are asked for at the start, so nothing pops in later
