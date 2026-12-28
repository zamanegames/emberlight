/* ---------- v0.94, v0.95, v0.96 (the director, 28 Dec 2026, answers 137, 138, 140): TOBIT, and taking talents back ----------
   He stands before the blue cottage in Emberfall. His quest: bring him one item each from three ordinary monsters. They drop it every time.
   When it is done he takes talents out for gold and you get the points back. Your class's own start and the great talents stay for good.
   The items do nothing else; what you have left over the smith buys for a little gold. S.trin[monster]: how many you carry. */
const UNP={small:10,strong:25,sell:2,at:[-4,45]};
const THREAD={mothling:{name:'Moth wing',icon:'i_veil'},bogspawn:{name:'Bog tooth',icon:'i_wave'},stonekin:{name:'Stone heart',icon:'rubble'}};
const THK=Object.keys(THREAD);
PEOPLE.tobit={name:'Tobit the unpicker',spr:'villager2',at:UNP.at,wpn:null,ask:'"I can make you forget, #. A blow, a trick, a whole way of fighting. Then you learn a better one."'};
QUESTS.tobit={name:'Wing, tooth and stone',giver:'Tobit the unpicker',text:'"Bring me a moth wing, a bog tooth and a stone heart. Mothlings, Bog-spawn, Stone-kin. Kill one of each. After that I reset your talents whenever you like, for gold."',mob:'thread',need:3,pay:'he resets your talents for gold',
 line:q=>thReady()?'Bring Tobit the three items':'Still missing: '+THK.filter(k=>!thN(k)).map(k=>THREAD[k].name.toLowerCase()+' ('+EN[k].name+')').join(', ')};
const thN=k=>(S.trin||{})[k]||0,thCarry=()=>THK.filter(thN),unpDone=()=>!!(S.quests&&S.quests.tobit&&S.quests.tobit.st===9),thReady=()=>!unpDone()&&THK.every(thN);
function thWin(c,chips){const T=THREAD[c.key];if(!T)return;(S.trin=S.trin||{})[c.key]=thN(c.key)+1;goalKey='';chips.push([T.icon,T.name,thN(c.key)+' carried']);}
/* the smith buys what is left over once Tobit has his three */
function thSell(k){const n=thN(k);if(!unpDone()||!THREAD[k]||!n)return false;S.trin[k]=0;S.gold+=n*UNP.sell;return true;}
const thShop=()=>unpDone()&&thCarry().length?`<h3 class="sm">To sell</h3>`+thCarry().map(k=>{const n=thN(k),g=n*UNP.sell;return mrow('t:'+k,{ic:THREAD[k].icon,name:THREAD[k].name+(n>1?' ×'+n:''),line:'From '+EN[k].name,tag:mprice(g),desc:'It has no other use.',btns:btn('thsell',k,'Sell '+(n>1?'all ':'')+'for '+g+' gold','','go')});}).join(''):'';
/* ---- taking a talent out ---- */
const unpHere=()=>!!S&&unpDone()&&!S.c&&S.L==='s'&&mdist(S.px,S.pz,UNP.at[0],UNP.at[1])<=1;
const unpCost=k=>TALENT[k].size==='notable'?UNP.strong:UNP.small;
/* why a talent cannot come out now, or '' */
function unpWhy(k,H0){const T=TALENT[k],H=new Set(H0||S.tal||[]);if(!H.has(k))return 'Not yours';if(k===TCLS[S.cls]+'0')return 'Your class begins here';if(T.price)return 'This choice is for good';H.delete(k);
  const g=[...H].filter(x=>TALENT[x].price);for(const x of g)if(sideN(H,TALENT[x].path)<TNEED)return TALENT[x].name+' needs it';
  const seen=new Set([TCLS[S.cls]+'0']),q=[...seen];while(q.length){const a=q.shift();if(TALENT[a].price)continue;for(const b of H)if(!seen.has(b)&&(TALENT[b].links.includes(a)||TALENT[b].rival&&TALENT[TALENT[b].rival].links.includes(a))){seen.add(b);q.push(b);}}
  return seen.size<H.size?'Others hang on it':'';}
function unlearn(k){const T=TALENT[k];S.tal=S.tal.filter(x=>x!==k);S.tp=(S.tp||0)+1;S.def-=T.def||0;S.move-=T.move||0;if(T.hp){S.maxHp-=T.hp;S.hp=Math.max(1,Math.min(S.hp,S.maxHp));}}
function unpick(k){if(!unpHere()||unpWhy(k)||S.gold<unpCost(k))return false;S.gold-=unpCost(k);unlearn(k);return true;}
/* everything that can come out, from the outside in: [talents, gold] */
function unpAll(){const H=new Set(S.tal||[]),out=[];let on=true;while(on){on=false;for(const k of [...H].reverse())if(!unpWhy(k,H)){H.delete(k);out.push(k);on=true;}}return [out,out.reduce((n,k)=>n+unpCost(k),0)];}
function unpickAll(){if(!unpHere())return false;const [L,g]=unpAll();if(!L.length||S.gold<g)return false;S.gold-=g;L.forEach(unlearn);return true;}
/* the button on an owned talent's card, only while you stand beside him */
function unpBtn(k){const why=unpWhy(k),p=unpCost(k);return why?`<button disabled>${why}</button>`:S.gold<p?`<button disabled>Needs ${p} gold</button>`:`<button class="go" data-t="unp:${k}">Take it out: ${p} gold</button>`;}
/* ---- the talk ---- */
const tobNews=()=>!S.quests||!S.quests.tobit||S.quests.tobit.st===0||thReady();
function tobAct(a,v){const q=S.quests.tobit;
  if(a==='thtake'&&q.st===0){q.st=1;S.ptalk='"Good. Mind the big moths, #."';sfx('goal');return true;}
  if(a==='thgive'&&thReady()){THK.forEach(k=>S.trin[k]--);q.st=9;q.n=3;q.paid='Tobit resets your talents for gold';goalKey='';S.ptalk='"Wing, tooth, stone. Good. Now, #: what do you want to forget?"';sfx('learn');return true;}
  if(a==='unpgo'&&unpDone()){S.back='map';S.screen='talents';TV.sel=null;return true;}
  if(a==='unpall'){if(S.unpask!==1){S.unpask=1;return true;}S.unpask=0;if(!unpickAll())return false;S.ptalk='"Done. Spend them better this time, #."';sfx('learn');return true;}
  return false;}
function tobitView(){const q=S.quests.tobit,P=PEOPLE.tobit,on=unpDone(),[L,g]=on?unpAll():[[],0];
  const say=S.ptalk||(on?'"What do you want to forget, #?"':q.st===1?(thReady()?'"You have all three. Show me."':'"Not yet, #. All three."'):P.ask);
  return `<div class="person"><img class="pface" alt="" src="${portrait(P.spr)}"><h2>${P.name}</h2></div><div class="panel psay"><p class="pline">${herName(say)}</p>
   ${on?`<p class="calm sm">Reset talents and get the points back: ${UNP.small} gold for a small one, ${UNP.strong} for a strong one. Your great choice stays for good. You have ${S.gold} gold.</p>`:q.st===0?`<p class="pline">${herName(QUESTS.tobit.text)}</p>`:`<p class="calm sm">${THK.map(k=>THREAD[k].name+' '+(thN(k)?'✓':'('+EN[k].name+')')).join(' · ')}</p>`}</div>
   <div class="stack">${q.st===0?btn('thtake','','"I will get them."','Quest: '+QUESTS.tobit.name,thReady()?'':'go',false,'i_scroll'):''}
   ${thReady()?btn('thgive','','Give him all three','','go',false,'i_scroll'):''}
   ${on?btn('unpgo','','Reset one talent','Open your talents and tap the one to take out','go',S.tal.length<2,'i_xp')+btn('unpall','',S.unpask?'Sure? Reset all '+L.length:'Reset all talents',L.length?L.length+' talents, '+g+' gold'+(S.gold<g?'. You have '+S.gold:''):'Nothing can come out',S.unpask?'go':'',!L.length||S.gold<g,'i_scroll'):''}
   ${btn('map','','Walk on','')}</div>`;}
