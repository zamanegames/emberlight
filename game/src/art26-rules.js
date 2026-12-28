/* the sheet px/b26.png is loaded by art-ui.js before the game starts (window.B26IM), because Tobit stands in it. Without it the older pictures stay */
const sheet26=()=>typeof window!=='undefined'&&window.B26IM||null;
const ICO26={};
function icon26(slot,old){const im=sheet26(),R=B26[slot];if(!im||!R)return url(old);if(!ICO26[slot]){const c=document.createElement('canvas');c.width=R[2];c.height=R[3];c.getContext('2d').drawImage(im,R[0],R[1],R[2],R[3],0,0,R[2],R[3]);try{ICO26[slot]=c.toDataURL();}catch(e){return url(old);}}return ICO26[slot];}
/* every piece of v0.93 gets its own icon; the shared old icons stay as they are for everything else */
for(const k in B26)if(k.slice(0,5)==='gear/'&&ITEM[k.slice(5)]){const I=ITEM[k.slice(5)];I.icon='b26:'+k+':'+I.icon;}
