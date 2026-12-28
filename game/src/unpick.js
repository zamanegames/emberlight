/* ---------- v0.94 (the director, 28 Dec 2026, answer 137): TOBIT THE UNPICKER, and taking talents back ----------
   He lives in the blue cottage in Emberfall. For gold he takes a talent out again and you get the point back. Your class's own start and the great
   talents stay for good (the director's rule: one or the other). A talent that others hang on, or that a great one needs, has to wait.
   His quest: three crowned champions each always leave a thread. Every thread he gets makes him better at it. S.thr[k]: 1 in your pack, 2 his. */
const UNP={small:10,strong:25,at:[-4,45]};
const THREAD={greywing:{name:'Moth-silver thread',from:'Old Greywing',icon:'i_veil',gives:'Half price',line:'he asks half the gold for everything',say:'"Moth-silver. It slides. I shall ask you half from now on, #, because it will take me half as long."'},
 bloated:{name:'Drowned thread',from:'The Bloated One',icon:'i_wave',gives:'All at once',line:'he can take out everything in one go',say:'"This has been under water for longer than I have been alive, and it has not rotted. With this I can open the whole coat in one pull."'},
 gravedigger:{name:'Shroud thread',from:'The Gravedigger',icon:'i_candle',gives:'One a day free',line:'the first talent of every day costs nothing',say:'"A stitch nobody was meant to undo." He is quiet for a while. "One a day, #. For nothing. I would like to keep my hand in."'}};
const THK=Object.keys(THREAD);
PEOPLE.tobit={name:'Tobit the unpicker',spr:'villager2',at:UNP.at,wpn:null,ask:'"What you have learned is only a seam, #. I can take it out again."',opts:[],after:{},seal:{},end:{}};
QUESTS.tobit={name:'Three good threads',giver:'Tobit the unpicker',text:'"I can take out what you have learned, #, but my thread is poor and my hands are slow. Three old crowned things carry better: the grey moth, the swollen one in the marsh, and the one who digs behind the chapel. Each of them has a thread on it. Bring me those."',mob:'thread',need:3,pay:'a better unpicker with every thread',
 line:q=>{const l=THK.filter(k=>!thState(k)).map(k=>THREAD[k].from),h=THK.filter(k=>thState(k)===1).length;return (h?'Bring Tobit what you carry ('+h+')'+(l.length?'. ':''):'')+(l.length?'Beat '+l.join(', ').replace(/, ([^,]*)$/,' and $1'):'')+': '+THK.filter(k=>thState(k)===2).length+' of 3 threads his';}};
/* an older game in which one of the three has already fallen: the thread was in your pack all along */
const thState=k=>{const t=(S.thr||{})[k];if(t)return t;const m=S.mobs&&S.mobs.find(m=>m.k===k);return m&&!m.alive&&m.dead!==undefined?1:0;};
const thHas=k=>(S.thr||{})[k]===2;
function thWin(c,card){if(!THREAD[c.key]||(S.thr||{})[c.key])return;(S.thr=S.thr||{})[c.key]=1;goalKey='';const T=THREAD[c.key];card(T.icon,'For Tobit in Emberfall',T.name,'It was wound round it like a ribbon. Tobit the unpicker gets better with it: '+T.line+'.','In your pack.','r-epic');}
/* ---- taking a talent out ---- */
const unpHere=()=>!!S&&!S.c&&S.L==='s'&&mdist(S.px,S.pz,UNP.at[0],UNP.at[1])<=1;
const unpFree=()=>thHas('gravedigger')&&S.flags.unpday!==dayNum();
const unpCost=k=>{const n=TALENT[k].size==='notable'?UNP.strong:UNP.small;return thHas('greywing')?Math.ceil(n/2):n;};
const unpPrice=k=>unpFree()?0:unpCost(k);
/* why a talent cannot come out now, or '' */
function unpWhy(k,H0){const T=TALENT[k],H=new Set(H0||S.tal||[]);if(!H.has(k))return 'Not yours';if(k===TCLS[S.cls]+'0')return 'Your class begins here';if(T.price)return 'This choice is for good';H.delete(k);
  const g=[...H].filter(x=>TALENT[x].price);for(const x of g)if(sideN(H,TALENT[x].path)<TNEED)return TALENT[x].name+' needs it';
  const seen=new Set([TCLS[S.cls]+'0']),q=[...seen];while(q.length){const a=q.shift();if(TALENT[a].price)continue;for(const b of H)if(!seen.has(b)&&(TALENT[b].links.includes(a)||TALENT[b].rival&&TALENT[TALENT[b].rival].links.includes(a))){seen.add(b);q.push(b);}}
  return seen.size<H.size?'Others hang on it':'';}
function unlearn(k){const T=TALENT[k];S.tal=S.tal.filter(x=>x!==k);S.tp=(S.tp||0)+1;S.def-=T.def||0;S.move-=T.move||0;if(T.hp){S.maxHp-=T.hp;S.hp=Math.max(1,Math.min(S.hp,S.maxHp));}}
function unpick(k){if(!unpHere()||unpWhy(k)||S.gold<unpPrice(k))return false;const fr=unpFree();S.gold-=unpPrice(k);if(fr)S.flags.unpday=dayNum();unlearn(k);return true;}
/* everything that can come out, from the outside in: [talents, gold] */
function unpAll(){const H=new Set(S.tal||[]),out=[];let on=true;while(on){on=false;for(const k of [...H].reverse())if(!unpWhy(k,H)){H.delete(k);out.push(k);on=true;}}return [out,out.reduce((n,k)=>n+unpCost(k),0)];}
function unpickAll(){if(!unpHere()||!thHas('bloated'))return false;const [L,g]=unpAll();if(!L.length||S.gold<g)return false;S.gold-=g;L.forEach(unlearn);return true;}
/* the button on an owned talent's card, only while you stand beside him */
function unpBtn(k){const why=unpWhy(k),p=unpPrice(k);return why?`<button disabled>${why}</button>`:S.gold<p?`<button disabled>Needs ${p} gold</button>`:`<button class="go" data-t="unp:${k}">Take it out: ${p?p+' gold':'free today'}</button>`;}
/* ---- the talk ---- */
const tobNews=()=>!S.quests||!S.quests.tobit||S.quests.tobit.st===0||S.quests.tobit.st===1&&THK.some(k=>thState(k)===1);
function tobAct(a,v){const q=S.quests.tobit;
  if(a==='thtake'&&q.st===0){q.st=1;S.ptalk='"Good. They will not give them up kindly, #. Nothing that wears a crown does."';sfx('goal');return true;}
  if(a==='thgive'&&THREAD[v]&&thState(v)===1){if(q.st===0)q.st=1;(S.thr=S.thr||{})[v]=2;q.n=THK.filter(thHas).length;goalKey='';S.ptalk=THREAD[v].say;if(q.n===3){q.st=9;q.paid='Tobit has all three threads';}sfx(q.n===3?'learn':'goal');return true;}
  if(a==='unpgo'){S.back='map';S.screen='talents';TV.sel=null;return true;}
  if(a==='unpall'){if(S.unpask!==1){S.unpask=1;return true;}S.unpask=0;const n=unpAll()[0].length;if(!unpickAll())return false;S.ptalk='He finds the one end that matters and pulls. '+n+' talents come out like a hem. "There. Now, who would you like to be, #?"';sfx('learn');return true;}
  return false;}
function tobitView(){const q=S.quests.tobit,P=PEOPLE.tobit,[L,g]=unpAll(),all=thHas('bloated'),carry=THK.filter(k=>thState(k)===1),fr=unpFree(),h=thHas('greywing');
  const say=S.ptalk||(q.st===9?'"Best thread I ever had. Sit down, #. What is it you no longer want to be?"':q.st===1?'"Still looking? The grey moth, the swollen one, the digger. Take your time. I have plenty to unpick."':P.ask);
  return `<div class="person"><img class="pface" alt="" src="${portrait(P.spr)}"><h2>${P.name}</h2></div><div class="panel psay"><p class="pline">${herName(say)}</p>
   <p class="calm sm">He takes a talent out for gold and you get the point back: ${unpCost('might0')} for a small one, ${unpCost('might1n')} for a strong one${fr?', <span class="gold">and one is free today</span>':''}. Your great choice stays for good. You have ${S.gold} gold.</p></div>
   ${q.st===0?`<div class="panel psay"><p class="pline">${herName(QUESTS.tobit.text)}</p></div>`:`<div class="thr">${THK.map(k=>{const T=THREAD[k],s=thState(k);return `<div class="${s===2?'on':s?'has':''}"><img alt="" src="${url(T.icon)}"><b>${T.gives}</b><small>${s===2?'Done':s?'In your pack':T.from}</small></div>`;}).join('')}</div>`}
   <div class="stack">${carry.map(k=>btn('thgive',k,'Give him the '+THREAD[k].name.toLowerCase(),'From now on '+THREAD[k].line,'go',false,THREAD[k].icon)).join('')}
   ${q.st===0?btn('thtake','','"I will bring you three."','Quest: '+QUESTS.tobit.name,carry.length?'':'go',false,'i_scroll'):''}
   ${btn('unpgo','','Show me the seams','Open your talents and tap the one that should come out',q.st===0||carry.length?'':'go',S.tal.length<2,'i_xp')}
   ${all?btn('unpall','',S.unpask?'Sure? Take out all '+L.length:'Take out everything',L.length?L.length+' talents, '+g+' gold'+(S.gold<g?'. You have '+S.gold:''):'Nothing can come out',S.unpask?'go':'',!L.length||S.gold<g,'i_scroll'):''}
   ${btn('map','','Walk on','')}</div>`;}
