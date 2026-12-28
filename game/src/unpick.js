/* ---------- v0.94, made simple in v0.95 (the director, 28 Dec 2026, answers 137 and 138): TOBIT, and taking talents back ----------
   He stands before the blue cottage in Emberfall. His quest: bring him three trophies. Every crowned champion always drops one, any three will do.
   When it is done he takes talents out for gold and you get the points back. Your class's own start and the great talents stay for good.
   A trophy does nothing else; what you have left over the smith buys for a little gold. S.thr[k]: 1 in your pack, 2 given to him, 3 sold. */
const UNP={small:10,strong:25,need:3,sell:8,at:[-4,45]};
const THREAD={greywing:{name:"Greywing's feeler",icon:'i_veil'},bloated:{name:"The Bloated One's tooth",icon:'i_wave'},cairn:{name:"Old Cairn's stone",icon:'rubble'},bramblejack:{name:"Bramblejack's thorn",icon:'i_thorn'},gravedigger:{name:"The Gravedigger's candle",icon:'i_candle'},weaver:{name:"The Weaver's fang",icon:'i_snare'}};
const THK=Object.keys(THREAD);
PEOPLE.tobit={name:'Tobit the unpicker',spr:'villager2',at:UNP.at,wpn:null,ask:'"I can make you forget what you have learned, #, so you can learn something else. But first I need a favour."',opts:[],after:{},seal:{},end:{}};
QUESTS.tobit={name:'Three trophies',giver:'Tobit the unpicker',text:'"Bring me three trophies from the crowned champions out there. Any three. Then I will reset your talents whenever you like, for gold."',mob:'thread',need:UNP.need,pay:'he resets your talents for gold',
 line:q=>{const h=thMine().length;return h>=UNP.need?'Bring Tobit the three trophies':'Beat crowned champions: '+h+' of '+UNP.need+' trophies';}};
/* an older game in which a champion has already fallen: you have its trophy */
const thState=k=>{const t=(S.thr||{})[k];if(t)return t;const m=S.mobs&&S.mobs.find(m=>m.k===k);return m&&!m.alive&&m.dead!==undefined?1:0;};
const thMine=()=>THK.filter(k=>thState(k)===1||thState(k)===2),thCarry=()=>THK.filter(k=>thState(k)===1),unpDone=()=>!!(S.quests&&S.quests.tobit&&S.quests.tobit.st===9),thReady=()=>!unpDone()&&thMine().length>=UNP.need;
function thWin(c,card){if(!THREAD[c.key]||(S.thr||{})[c.key])return;(S.thr=S.thr||{})[c.key]=1;goalKey='';const T=THREAD[c.key];card(T.icon,'Trophy',T.name,unpDone()?'The smith gives you '+UNP.sell+' gold for it.':'Tobit in Emberfall wants three of these.','In your pack.','');}
/* the smith buys what is left over once Tobit has his three */
function thSell(k){if(!unpDone()||!THREAD[k]||thState(k)!==1)return false;(S.thr=S.thr||{})[k]=3;S.gold+=UNP.sell;return true;}
const thShop=()=>unpDone()&&thCarry().length?`<h3 class="sm">To sell</h3>`+thCarry().map(k=>mrow('t:'+k,{ic:THREAD[k].icon,name:THREAD[k].name,line:'A trophy',tag:mprice(UNP.sell),desc:'It has no other use.',btns:btn('thsell',k,'Sell for '+UNP.sell+' gold','','go')})).join(''):'';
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
  if(a==='thtake'&&q.st===0){q.st=1;S.ptalk='"Good. Any three will do, #."';sfx('goal');return true;}
  if(a==='thgive'&&thReady()){const n=UNP.need-THK.filter(k=>thState(k)===2).length;thCarry().slice(0,n).forEach(k=>{(S.thr=S.thr||{})[k]=2;});q.st=9;q.n=UNP.need;q.paid='Tobit resets your talents for gold';goalKey='';S.ptalk='"That is three. Now, #, what would you like to forget?"';sfx('learn');return true;}
  if(a==='unpgo'&&unpDone()){S.back='map';S.screen='talents';TV.sel=null;return true;}
  if(a==='unpall'){if(S.unpask!==1){S.unpask=1;return true;}S.unpask=0;if(!unpickAll())return false;S.ptalk='"Done. Spend them better this time, #."';sfx('learn');return true;}
  return false;}
function tobitView(){const q=S.quests.tobit,P=PEOPLE.tobit,on=unpDone(),[L,g]=on?unpAll():[[],0],h=Math.min(UNP.need,thMine().length);
  const say=S.ptalk||(on?'"What would you like to forget, #?"':q.st===1?(thReady()?'"You have three. Let me see."':'"Not three yet. Come back when you have them, #."'):P.ask);
  return `<div class="person"><img class="pface" alt="" src="${portrait(P.spr)}"><h2>${P.name}</h2></div><div class="panel psay"><p class="pline">${herName(say)}</p>
   ${on?`<p class="calm sm">Reset talents and get the points back: ${UNP.small} gold for a small one, ${UNP.strong} for a strong one. Your great choice stays for good. You have ${S.gold} gold.</p>`:q.st===0?`<p class="pline">${herName(QUESTS.tobit.text)}</p>`:`<p class="calm sm">Trophies: ${h} of ${UNP.need}. Every crowned champion drops one.</p>`}</div>
   <div class="stack">${q.st===0?btn('thtake','','"I will bring you three."','Quest: '+QUESTS.tobit.name,thReady()?'':'go',false,'i_scroll'):''}
   ${thReady()?btn('thgive','','Give him the three trophies','','go',false,'i_scroll'):''}
   ${on?btn('unpgo','','Reset one talent','Open your talents and tap the one to take out','go',S.tal.length<2,'i_xp')+btn('unpall','',S.unpask?'Sure? Reset all '+L.length:'Reset all talents',L.length?L.length+' talents, '+g+' gold'+(S.gold<g?'. You have '+S.gold:''):'Nothing can come out',S.unpask?'go':'',!L.length||S.gold<g,'i_scroll'):''}
   ${btn('map','','Walk on','')}</div>`;}
