/* ---------- v0.37 (weekly review 3, Remove or merge 4): the Journal folds from about five phone screens to two.
   Each quest is ONE line: an icon, its name and its next step. Tap a line to open it (who asked, what they said, every step); tap again
   to close it. Finished quests share one line at the bottom. Lore (the lullaby shards), the crowned champions, the Bestiary and the tips
   you have seen are four tiles; tap one to open it under them. The Stir card stays open (the top bar's Stir jumps to it). The notice
   board in Emberfall is the same screen: a job you have not taken shows a Take button on its own line. S.jsec is the open line. */
const jFull=(id,inVillage)=>{const Q=QUESTS[id],q=S.quests[id];
    let body;
    if(typeof CHAIN!=='undefined'&&CHAIN[id]&&q.st>=1){const C=CHAIN[id],at=q.st===9?3:q.st-1;body=C.steps.map((s,i)=>`<p class="${i===at?'':'dim'}">${i<at?'Done':i===at?'Now':'Later'}: ${s}${i===0&&q.st===1?' ('+q.n+' of '+Q.need+')':i===1&&q.st===2?' <small>('+C.find.where+')</small>':''}.</p>`).join('')+(q.st===9?'<p class="dim">Done. Paid '+Q.pay+', then 30 gold and a potion.</p>':'');} // v0.28: three steps
    else if(Q.home){const at=q.st===9?2:q.st-1;body=Q.home.steps.map((t,i)=>`<p class="${i===at&&q.st>=1?'':'dim'}">${q.st<1?'':i<at?'Done: ':i===at?'Now: ':'Later: '}${t}${i===0&&q.st===1?' <small>('+Q.home.where+')</small>':''}.</p>`).join('')+(q.st===9?'<p class="dim">Done. Tam is home.</p>':'<p class="dim">Pays '+Q.pay+'.</p>');} // v0.29: bring someone home
    else if(Q.find){const n=(q.s||[]).length;body=`<p class="${q.st===9?'dim':''}">${q.st===9?'Done. She has her ring. Paid '+Q.pay+'.':(q.st===1?'Now: ':'')+Q.find.step+' <small>('+Q.find.where+')</small>'+(q.st===1?': '+n+' of '+Q.find.spots.length+' searched':'')+'. Pays '+Q.pay+'.'}</p>`;} // v0.30: find
    else if(Q.line){body=`<p class="${q.st===9?'dim':''}">${q.st===9?'Done. '+(q.paid||'Paid '+Q.pay)+'.':(q.st>=1?'Now: ':'')+Q.line(q)+'. Pays '+Q.pay+'.'}</p>`;} // v0.75: a protect and a choice
    else if(Q.road){const at=q.st===9?4:q.st;body=Q.steps.map((s,i)=>`<p class="${i===at?'':'dim'}">${i<at?'Done':i===at?'Now':'Later'}: ${s}${i===1&&q.st===1?' ('+q.n+' of '+Q.need+')':''}.</p>`).join('');}
    else{const nn=Q.mob==='champ'?'crowned champions':Q.mob==='light'?'Emberlights':EN[Q.mob].name+'s',vb=Q.mob==='light'?'Light ':'Kill ';body=`<p class="${q.st===9?'dim':''}">${q.st===9?'Done. Paid '+Q.pay+'.':q.st===1?vb+Q.need+' '+nn+': '+q.n+' of '+Q.need+'. Pays '+Q.pay+'.':vb+Q.need+' '+nn+'. Pays '+Q.pay+'.'}</p>`;}
    return `<div class="panel${Q.cls&&q.st===1?' mine':''}"><h3>${Q.cls?'<small class="gold">Your own · </small>':''}${Q.name}</h3><p class="dim">${Q.giver}: ${herName(Q.text)}</p>${body}${q.st===0?(inVillage?btn('take',id,'Take the job','','go'):'<p class="calm">Take this at the notice board in Emberfall.</p>'):qpinBtn(id)}</div>`;};
const jIcon=id=>{const Q=QUESTS[id];return Q.icon&&EN[Q.icon]?EN[Q.icon].spr:Q.cls?'i_scroll':Q.home?'i_boots':Q.find?'i_ring':Q.mob==='light'?'i_lantern':Q.mob==='champ'?'i_seal':Q.mob&&EN[Q.mob]?EN[Q.mob].spr:'i_scroll';};
function jNext(id){const Q=QUESTS[id],q=S.quests[id];
  if(q.st===9)return 'Done';if(q.st===0)return Q.road?Q.steps[0]:'Not taken'+(Q.pay?'. Pays '+Q.pay:'');
  if(typeof CHAIN!=='undefined'&&CHAIN[id]){const C=CHAIN[id];return 'Step '+q.st+' of 3: '+C.steps[q.st-1]+(q.st===1?' ('+q.n+' of '+Q.need+')':q.st===2?' ('+C.find.where+')':'');}
  if(Q.home)return Q.home.steps[q.st-1]+(q.st===1?' ('+Q.home.where+')':'');
  if(Q.find)return Q.find.step+': '+(q.s||[]).length+' of '+Q.find.spots.length+' searched';
  if(Q.line)return Q.line(q);
  if(Q.road)return (Q.steps[q.st]||'')+(q.st===1?' ('+q.n+' of '+Q.need+')':'');
  const nn=Q.mob==='champ'?'crowned champions':Q.mob==='light'?'Emberlights':EN[Q.mob].name+'s';return (Q.mob==='light'?'Light ':'Kill ')+Q.need+' '+nn+': '+q.n+' of '+Q.need;}
function jLine(id,inVillage){const Q=QUESTS[id],q=S.quests[id],open=S.jsec==='q:'+id,mine=Q.cls&&q.st>=1&&q.st<9;
  return `<div class="jq${mine?' mine':''}${open?' open':''}">${btn('jsec','q:'+id,pinTag(id)+(mine?'<span class="gold">Yours · </span>':'')+Q.name,jNext(id),open?'w':'',false,jIcon(id))}${q.st===0&&inVillage?btn('take',id,'Take','','go jtake'):''}</div>${open?jFull(id,inVillage):''}`;}
const JSEC=[['shards','Lullaby shards','frag',()=>fragsFound()+' of 6'],['champs','Crowned ones','i_seal',()=>champsDown()+' of '+CHAMPS.length],['beasts','Bestiary','i_eye',()=>Object.keys(S.best||{}).filter(k=>EN[k]).length+' known'],['tips','Tips','i_scroll',()=>Object.keys(S.flags&&S.flags.tipt||{}).length+' seen']];
function jSection(k){
  if(k==='shards'){const fr=FRAGTXT.map((f,i)=>S.frags[i]?`<p>${f[1]}</p>`:'').join('');return `<div class="panel"><h3>The shards of a lullaby</h3><p class="dim">${fragsFound()} of 6 found. ${fragsFound()?'':'They glow where the dream leaks out. Some are behind thorns, water, or stone.'}</p>${fr}</div>`;}
  if(k==='champs')return `<div class="panel"><h3>The crowned champions</h3><p class="dim">Each guards a far corner and never comes back once it falls. Old Teodor says:</p>${champRows()}</div>`;
  if(k==='beasts')return bestiary();
  if(k==='tips')return tipsPanel()||'<div class="panel"><p class="dim">No tips yet. Every tip you see is kept here.</p></div>';return '';}
function journalView(){const inVillage=S.back==='village',ids=Object.keys(QUESTS).filter(id=>questOn(id)),mq=myQuest();
  const live=ids.filter(id=>S.quests[id].st<9).sort((a,b)=>(b===mq)-(a===mq)||(S.quests[b].st>0)-(S.quests[a].st>0)),done=ids.filter(id=>S.quests[id].st===9);
  const sec=JSEC.find(x=>x[0]===S.jsec);
  return `<div class="panel jhead"><h2>${inVillage?'Notice board':'Journal'}</h2><span class="dim">Day ${dayNum()} · ${S.kills} killed</span></div>
  ${live.map(id=>jLine(id,inVillage)).join('')}
  ${done.length?`<p class="dim sm jdone">Done: ${done.map(id=>QUESTS[id].name).join(' · ')}</p>`:''}
  ${btn('seals','','The Twelve Seals',sealsDone()+' of 12 broken','go',false,'i_seal')}
  ${stirCard()}
  <div class="vtiles jt">${JSEC.map(([k,nm,ic,f])=>`<button data-a="jsec" data-v="${k}" class="vt has${S.jsec===k?' on':''}" aria-label="${nm}"><img alt="" src="${url(ic)}"><b>${nm}</b><span class="dim sm">${f()}</span></button>`).join('')}</div>
  ${sec?jSection(sec[0]):''}
  ${btn('back','','Done','','go')}`;}
