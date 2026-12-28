/* ---------- v0.63 (the director, 23 Dec: "so much clutter in game menus and navigation, fix it"): one way to move, one way to read.
   - Every menu has ONE slim line on top (#mtop: where you are and only the numbers that screen needs) and ONE fixed tab bar at the bottom
     (#mnav). Nothing has a Done or Back button at the end of a scroll any more.
       yours:   back | Kit | Talents | Journal | Seals        Emberfall: Leave | Square | Smith | Stillroom | Board
   - Long lists are rows: picture, name, one line, price. Tap a row to read it and to find its button (S.mo). Buying always takes two taps.
   - A screen with several lists has tabs on top (S.mt). A tap keeps the list where it was; only a new screen or tab starts at the top.
   Rules, prices and texts are unchanged. Loaded after journal.js, before ui11.js. */
const MT={kit:'wpn',shop:'wpn'};
const mtab=g=>g==='shop'&&S.screen==='bforge'?'forge':(S.mt&&S.mt[g])||MT[g];
const mtabs=(g,L)=>`<div class="mtabs" role="tablist">${L.map(([k,n,d])=>`<button data-a="mtab" data-v="${g}:${k}" role="tab" aria-selected="${mtab(g)===k}" class="${mtab(g)===k?'on':''}"><b>${n}</b>${d?'<i class="mdot"></i>':''}</button>`).join('')}</div>`;
function mrow(id,o){const open=S.mo===id; // o: ic, name, line, tag (html, right side), r (rarity), on (yours/worn), desc, btns
  return `<div class="mr${open?' open':''}${o.on?' own':''}${o.r?' r-'+o.r:''}${o.off?' off':''}"><button data-a="mopen" data-v="${id}" class="mrow" aria-expanded="${open}"><img class="ic" alt="" src="${url(o.ic)}"><span class="tx"><b>${o.name}</b><small>${o.line||''}</small></span>${o.tag||''}</button><div class="mrd"><p>${o.desc}</p>${o.btns||''}</div></div>`;}
const mstar=o=>{const s=suitOf(o);return s&&suitMine(s)?'<i class="mstar" style="color:'+s.col+'">★</i> ':'';};
const mprice=(n,poor)=>`<i class="mtag${poor?' short':''}"><img alt="" src="px/b11/icon-coin.png">${n}</i>`;
const mnone=t=>`<p class="mnone">${t}</p>`;

/* the slim line on top and the bar at the bottom */
const MYOURS=['gifts','talents','quests','seals'],MTOWN=['village','smith','bforge','still'];
const menuGroup=()=>MYOURS.includes(S.screen)?(S.screen==='quests'&&S.back==='village'?'town':'yours'):MTOWN.includes(S.screen)?'town':'';
function menuBars(){const top=$('mtop'),nav=$('mnav'),app=$('app');if(!top||!nav||!app.dataset)return;const g=menuGroup();
  if(!g){top.innerHTML=nav.innerHTML='';delete app.dataset.mn;return;}app.dataset.mn=g;
  const b11=n=>'px/b11/icon-'+n+'.png',num=(ic,t,c)=>`<span class="num${c?' '+c:''}"><img alt="" src="${ic}">${t}</span>`,hp=()=>num(b11('heart'),Math.max(0,S.hp)+'/'+S.maxHp),au=()=>num(b11('coin'),S.gold),po=()=>num(b11('pot'),S.potions),
    sc=S.screen,n=(S.items||[]).length;
  const T={gifts:['Kit','Level '+S.lvl,hp()+au()],talents:['Talents',(S.tp||0)+' point'+(S.tp===1?'':'s')+' to spend',''],quests:[g==='town'?'Notice board':'Journal','Day '+dayNum()+', '+dayPart().toLowerCase(),''],seals:['The Gate',sealsDone()+' of 12 seals broken',''],
    village:['Emberfall','Day '+dayNum()+', '+dayPart().toLowerCase(),hp()+au()+po()],smith:['The smith','Benna',au()],bforge:['The smith','Benna',au()],still:['Stillroom','Wenna',po()]}[sc];
  top.innerHTML=`<div><b>${T[0]}</b><small>${T[1]}</small></div><div class="mnums">${T[2]}</div>`;
  const bk=S.back||'map',it=(a,ic,t,on,dot)=>`<button data-a="${a}" class="${on?'on':''}"${on?' aria-current="page"':''}><img alt="" src="${ic}"><b>${t}</b>${dot?'<i class="mdot"></i>':''}</button>`;
  nav.innerHTML=g==='yours'?it('back',b11('back'),{map:'Map',village:'Village',scene:'Fight'}[bk]||'Back')+it('gifts',b11('kit'),'Kit',sc==='gifts')+it('talents',url('i_xp'),'Talents',sc==='talents',S.tp>0)+it('quests',b11('book'),'Journal',sc==='quests')+it('seals',b11('seal'),'Seals',sc==='seals')
    :it('map',b11('back'),'Leave')+it('village',url('house'),'Square',sc==='village')+it('smith',url('i_ring'),'Smith',sc==='smith'||sc==='bforge')+it('still',url('i_still'),'Stillroom',sc==='still')+it('quests',b11('book'),'Board',sc==='quests',Object.keys(QUESTS).some(id=>questOn(id)&&S.quests[id].st===0));}
const menuKey=()=>S.screen+'|'+JSON.stringify(S.mt||0)+'|'+(JSEC.some(x=>x[0]===S.jsec)||S.jsec==='stir'?S.jsec:''); // a tap inside the same list keeps its place

/* the Kit: Weapons, Gear, Skills, Satchel, You */
V.gifts=()=>{const k=mtab('kit'),burnOk=S.back==='map'||S.back==='village';
  const wp=['melee','ranged','magic'].map(s=>S.weapons.filter(w=>WPN[w].style===s).map(w=>{const X=WPN[w],on=S.style===s&&S.wield[s]===w,r=wrarOf(w);
    return mrow('w:'+w,{ic:X.icon,name:mstar(X)+X.name,line:STYLE[s].name+' · '+cap(X.type),r,on,tag:on?'<i class="mtag ok">In hand</i>':'',desc:rarTag(r)+suitPill(X)+'<br>'+X.desc,btns:on?'':btn('wield',w,'Take in hand','','go')});}).join('')||`<div class="mr mempty"><img alt="" src="${url(STYLE[s].icon)}"><span><b>${STYLE[s].name}</b>${styleNote(s)||'<em>no weapon yet</em>'}</span></div>`).join('');
  const gs=S.mt&&S.mt.gs||'',gk=s=>s.replace(/\d/,''),slots=`<div class="mslots">${Object.keys(GSLOT).map(s=>{const g=S.gear[s],I=g&&ITEM[g],n=S.items.filter(k=>ITEM[k].slot===gk(s)&&!worn(k)).length;return `<button data-a="mtab" data-v="gs:${gs===gk(s)?'':gk(s)}" aria-pressed="${gs===gk(s)}" class="${g?'r-'+rarOf(g):'no'}${gs===gk(s)?' on':''}">${n&&s!=='ring2'?`<i>+${n}</i>`:''}<img alt="" src="${url(I?I.icon:GSLOT[s].icon)}"><small>${GSLOT[s].name}</small></button>`;}).join('')}</div>`+(gs?'':'<p class="mhint">Worn now. Tap a slot to see what else you have for it.</p>');
  const gear=S.items.filter(g=>gs?ITEM[g].slot===gs:worn(g)).map((g,i)=>[g,i]).sort((a,b)=>suitMine(suitOf(ITEM[b[0]]))-suitMine(suitOf(ITEM[a[0]]))||b[1]-a[1]).map(x=>x[0]).sort((a,b)=>worn(b)-worn(a)).map(g=>{const I=ITEM[g],on=worn(g),r=rarOf(g);
    return mrow('g:'+g,{ic:I.icon,name:mstar(I)+I.name,line:I.desc,r,on,tag:on?'<i class="mtag ok">Worn</i>':'',desc:rarTag(r)+suitPill(I)+' '+(I.slot==='ring'?'Ring':GSLOT[I.slot].name)+'.<br>'+I.desc+(on?'':' '+cmpLine(g,1))+setLine(g),btns:btn('wear',g,on?'Take off':'Put on','',on?'':'go')});}).join('');
  const full=S.equip.length>=SLOTS,sk=S.powers.filter(p=>POW[p].cd!==undefined).sort((a,b)=>S.equip.includes(b)-S.equip.includes(a)).map(p=>{const P=POW[p],on=S.equip.includes(p);
    return mrow('p:'+p,{ic:P.icon,name:mstar(P)+P.name,line:(P.style?STYLE[P.style].name:'Any style')+' · '+P.short,on,tag:on?'<i class="mtag ok">Carried</i>':'',desc:suitPill(P)+'<br>'+P.desc+' <span class="calm">'+P.combo+'</span> <span class="dim">Taken from '+P.from+'.</span>',btns:btn('equip',p,on?'Leave behind':full?'All '+SLOTS+' places are full':'Carry','',on||full?'':'go',!on&&full)});}).join('');
  const br=Object.keys(BREW).filter(b=>S.brews[b]>0).map(b=>{const B=BREW[b],burn=b==='candle'&&burnOk;return mrow('b:'+b,{ic:B.icon,name:B.name,line:burn?'Burn it now: the Stir falls by 6':B.desc,tag:'<i class="mtag">×'+S.brews[b]+'</i>',desc:(burn?'The Stir falls by 6, and the dream around you burns back.':B.desc)+(B.fight?' <span class="dim">Used in a fight, from your satchel.</span>':''),btns:burn?btn('candle',b,'Burn it','','go'):''});}).join('');
  const P={wpn:()=>`<p class="mhint">The weapon in your hand decides your moves, spells and skills. You cannot change it in a fight.</p>`+wp,gear:()=>slots+(gear||mnone(S.items.length?'Nothing for this slot yet.':'Nothing yet. Demigods, some monsters, chests, quests and the smith have gear.')),
    skill:()=>`<p class="mhint">${S.equip.length} of ${SLOTS} carried. A skill shows only with its own kind of weapon in your hand.</p>`+(sk||mnone('None yet. Demigods carry them.')),
    bag:()=>mrow('b:potion',{ic:'i_potion',name:'Potion',line:'Heals '+potHeal()+', puts out fire',tag:'<i class="mtag">×'+S.potions+'</i>',desc:'Heals '+potHeal()+' and shakes off fire, silk and pins. Drink it in a fight.'})+(br||mnone('No brews. Wenna in Emberfall makes them from what monsters leave behind.')),
    you:()=>buildCard()+landCardK()};
  return mtabs('kit',[['wpn','Weapons'],['gear','Gear'],['skill','Skills'],['bag','Satchel'],['you','You']])+`<div class="mlist">${(P[k]||P.wpn)()}</div>`;};

/* the smith: Weapons, Gear, Forge */
const shopTabs=()=>mtabs('shop',[['wpn','Weapons'],['gear','Gear'],['forge','Forge marks']]);
V.smith=()=>{const k=mtab('shop');if(k==='forge')return V.bforge();
  const line=t=>`<div class="mwho"><img alt="" src="${portrait(window.B4&&B4.npc.p_benna?'p_benna':'i_ring')}"><p>${t}</p></div>`;
  if(k==='wpn')return shopTabs()+line('"Bring me gold, I\'ll bring you something that keeps you breathing."')+`<p class="mhint">The weapon in your hand decides your moves. Change it in your Kit, before a fight.</p><div class="mlist">${WSMITH.slice().sort((a,b)=>S.weapons.includes(a)-S.weapons.includes(b)||suitMine(suitOf(WPN[b]))-suitMine(suitOf(WPN[a]))).map(w=>{const X=WPN[w],own=S.weapons.includes(w),r=wrarOf(w),cur=WPN[S.wield[X.style]],poor=S.gold<X.price;
    return mrow('s:'+w,{ic:X.icon,name:mstar(X)+X.name,line:STYLE[X.style].name+' · '+cap(X.type),r,on:own,tag:own?'<i class="mtag ok">Yours</i>':mprice(X.price,poor),desc:rarTag(r)+suitPill(X)+'<br>'+X.desc+(own?'':!cur?' <span class="cmp">Your first '+STYLE[X.style].name.toLowerCase()+' weapon.</span>':' <span class="cmp">Instead of '+cur.name+': '+cap(cur.type)+' → '+cap(X.type)+(X.pow===cur.pow?', same attack':', attack '+(X.pow>cur.pow?'+':'−')+Math.abs(X.pow-cur.pow))+'.</span>'),btns:own?'':btn('buyw',w,poor?'Needs '+X.price+' gold':'Buy for '+X.price+' gold','',poor?'':'go',poor)});}).join('')}</div>`;
  const row=g=>{const I=ITEM[g],own=ownItem(g),r=rarOf(g),pr=gearPrice(g),poor=S.gold<pr,cb=I.cb&&Object.keys(I.cb)[0],x=cb&&TALENT[cb];
    return mrow('s:'+g,{ic:I.icon,name:mstar(I)+I.name,line:I.desc,r,on:own,tag:own?'<i class="mtag ok">Yours</i>':mprice(pr,poor),desc:rarTag(r)+suitPill(I)+' '+(I.slot==='ring'?'Ring':GSLOT[I.slot].name)+'.<br>'+I.desc+(x&&!knowsMove(x.path)?' <span class="dim">Needs the move '+TSIDE.find(q=>q.k===x.path).move[0]+'.</span>':'')+(own?'':' '+cmpLine(g)+(pr<I.price?' <span class="good">Forge price.</span>':'')),btns:own?'':btn('forge',g,poor?'Needs '+pr+' gold':'Buy for '+pr+' gold','',poor?'':'go',poor)});};
  const all=smithList().slice().sort((a,b)=>ownItem(a)-ownItem(b)),mine=all.filter(g=>{const s=suitOf(ITEM[g]);return !s||suitMine(s);}),oth=all.filter(g=>!mine.includes(g)),so=S.mt&&S.mt.oth==='1';
  return shopTabs()+line(bld('forge')>1?'"The rare shelf is open. Bridge gear at two thirds, for you."':'"It goes on by itself if you have nothing there."')+`<div class="mlist">${thShop()}<h3 class="sm">For you</h3>${mine.map(row).join('')}${oth.length?`<button data-a="mtab" data-v="oth:${so?0:1}" class="mmore"><b>${so?'Hide':'Show'} ${oth.length} for other paths</b></button>`+(so?oth.map(row).join(''):''):''}</div>`;};
V.bforge=()=>{const lv=bld('forge'),cost=MARKGOLD(),poor=S.gold<cost;
  if(!lv)return shopTabs()+mnone('<b class="gold">No forge yet.</b> Benna works other people\'s iron on a borrowed fire. Build the Forge on the square and she will mark your weapons and armour.');
  const mk=(id,M,on)=>mrow('m:'+id,{ic:M.icon,name:M.name,line:M.desc,on,tag:on?'<i class="mtag ok">Worked</i>':mprice(cost,poor),desc:M.desc+(on?' <span class="dim">'+M.say+'</span>':''),btns:on?'':btn('mark',id,poor?'Needs '+cost+' gold':'Work it in for '+cost+' gold','',poor?'':'go',poor)});
  return shopTabs()+`<p class="mhint">One mark for each weapon and one for your armour. Change it whenever you like.</p><div class="mlist">${S.weapons.map(w=>`<h3 class="sm">${WPN[w].name}</h3>`+Object.keys(WMARK).map(m=>mk(w+':'+m,WMARK[m],wmarkOf(w)===m)).join('')).join('')}<h3 class="sm">Your armour</h3>${Object.keys(AMARK).map(m=>mk('armour:'+m,AMARK[m],S.amark===m)).join('')}</div>`;};

/* Wenna's stillroom */
V.still=()=>{const have=Object.keys(MAT).filter(m=>S.mats[m]>0);
  return `<div class="mwho"><img alt="" src="${portrait('i_still')}"><p>"Bring me the bits and I'll brew. No charge, I like the smell."</p></div>
  <div class="mmats">${have.length?have.map(m=>`<span title="${MAT[m].name}"><img alt="" src="${url(MAT[m].icon)}"><small>${MAT[m].name}</small><b>${S.mats[m]}</b></span>`).join(''):'<p class="mnone">Every monster you kill leaves something she can use.</p>'}</div>
  <div class="mlist">${Object.keys(BREW).sort((a,b)=>canBrew(b)-canBrew(a)).map(b=>{const B=BREW[b],n=b==='potion'?S.potions:S.brews[b]||0,ok=canBrew(b);
    return mrow('n:'+b,{ic:B.icon,name:B.name,line:cap(needTxt(b)),off:!ok,tag:(n?'<i class="mtag">×'+n+'</i>':'')+(ok?'<i class="mtag ok">Ready</i>':''),desc:B.desc+(n>=BREWMAX&&b!=='potion'?' You can carry '+BREWMAX+'.':''),btns:btn('brewmake',b,ok?'Brew it':'Needs '+needTxt(b),'',ok?'go':'',!ok)});}).join('')}</div>`;};

/* the Twelve Seals */
V.seals=()=>{const open=sealsDone()===12;
  return (open?'<p class="mhint gold">All twelve are broken. The Gate stands open.</p>':'')+`<div class="mseals">${SEALS.map(id=>{const n=NODES[id],e=EN[n.enemy],done=S.cleared[id];
    return `<div class="${done?'done':''}"><img alt="" src="${url(done?'i_seal':e.spr)}"><b>${done?e.name.replace(/,.*| in the Quarry| the Huntsman| Thornhide/,''):where(id).replace(', below','')}</b><small>${done?'gave you '+(e.gift?POW[e.gift].name:WPN[e.weapon].name):cap(e.kind.replace('Demigod of ',''))+(n.L==='d'?' · below':'')}</small></div>`;}).join('')}</div>`;};

/* the Journal: Quests, Stir, Beasts, Crowned, Lore. In Emberfall it is the notice board: jobs only */
const jtabOf=()=>S.jsec==='stir'||S.jsec==='beasts'||S.jsec==='champs'?S.jsec:S.jsec==='shards'||S.jsec==='tips'?'shards':'q';
function journalMenu(){const inV=S.back==='village',ids=Object.keys(QUESTS).filter(id=>questOn(id)),mq=myQuest(),tab=inV?'q':jtabOf();
  const live=ids.filter(id=>S.quests[id].st>0&&S.quests[id].st<9).sort((a,b)=>(b===mq)-(a===mq)),jobs=ids.filter(id=>S.quests[id].st===0),done=ids.filter(id=>S.quests[id].st===9),so=inV||S.mt&&S.mt.jobs==='1';
  const tabs=inV?'':`<div class="mtabs" role="tablist">${[['q','Quests'],['stir','Stir'],['beasts','Beasts'],['champs','Crowned'],['shards','Lore']].map(([k,n])=>`<button data-a="jsec" data-v="${k==='q'?'':k}" role="tab" aria-selected="${tab===k}" class="${tab===k?'on':''}"><b>${n}</b></button>`).join('')}</div>`;
  const body=tab==='stir'?stirCard():tab==='shards'?jSection('shards')+jSection('tips'):tab!=='q'?jSection(tab):
    (inV&&jobs.length?'<h3 class="sm">New jobs</h3>'+jobs.map(id=>jLine(id,true).replace('Not taken. ','')).join('')+(live.length?'<h3 class="sm">In progress</h3>':''):'')+(live.map(id=>jLine(id,inV)).join('')||(inV?'':mnone('No quest in hand. Look at the notice board in Emberfall.')))
    +(!inV&&jobs.length?`<button data-a="mtab" data-v="jobs:${so?0:1}" class="mmore"><b>${so?'Hide':'Show'} ${jobs.length} job${jobs.length>1?'s':''} waiting in Emberfall</b></button>`+(so?jobs.map(id=>jLine(id,false)).join(''):''):'')
    +(done.length?`<p class="mhint">Done: ${done.map(id=>QUESTS[id].name).join(' · ')}</p>`:'');
  return tabs+`<div class="mlist mj">${body}</div>`;}
V.quests=()=>journalMenu();

/* the square: what you can do now, what you can build, what people say */
V.village=()=>{const th=villageThreat().n,ks=Object.keys(BUILD),Rl=S.relics||{},mk=Object.keys(MARK).filter(x=>Rl[x]||hasMark(x));
  const ok=x=>x==='-'||(x&&(x[0]==='b'?BUILD[x.slice(2)]:mk.includes(x.slice(2)))),sel=ok(S.vsel)?S.vsel:(x=>x?'b:'+x:mk.find(canRaise)?'m:'+mk.find(canRaise):'')(ks.find(canBuild));
  const tile=(v,ic,nm,cl,foot)=>`<button data-a="vsel" data-v="${v}" class="vt ${cl}${sel===v?' on':''}" aria-label="${nm}"><img alt="" src="${url(ic)}"><b>${nm}</b>${foot}</button>`;
  const bt=ks.map(x=>{const B=BUILD[x],l=bld(x);return tile('b:'+x,B.icon,{wall:'Wall',tower:'Watch',granary:'Granary',hall:'Lamps',forge:'Forge'}[x]||B.names[0],(l?'has':'')+(canBuild(x)?' ok':''),`<span class="pips">${B.names.map((_,n)=>`<i class="${n<l?'on':''}"></i>`).join('')}</span>`);}).join('');
  const mt=mk.length?`<div class="vtiles mk">${mk.map(x=>tile('m:'+x,MARK[x].spr,MARK[x].name,hasMark(x)?'has':canRaise(x)?'ok':'','')).join('')}</div>`:'';
  const det=!sel||sel==='-'?'':sel[0]==='b'?bldCard(sel.slice(2))+(sel==='b:tower'?guardRow():''):markCard(sel.slice(2));
  const q=(a,ic,t,s,dis)=>`<button data-a="${a}" class="mq"${dis?' disabled':''}><img alt="" src="${url(ic)}"><b>${t}</b><small>${s}</small></button>`;
  return `<div class="mqs">${q('rest','i_moon','Sleep',S.hp<S.maxHp?'full health':'a night')}${q('buy','i_potion','Potion','12 gold',S.gold<12)}${q('shrine','idol','Offering',shrineCost()+' gold · Stir −10',S.gold<shrineCost()||S.stir<=0)}${q('stirup','idol','Wake him','Stir +10',S.stir>=80)}</div>
  <div class="panel hearth"><p class="mhold">${th?'<span class="bad">Nightmares are at the fences.</span> ':''}Holds back <b class="gold">${hearth()} Stir</b> each dawn. <span class="dim">Tonight +${nightRise()}.</span></p>
   <div class="mstores"><span><img alt="" src="${url('i_prov')}"><b>${S.prov||0}</b> Provisions</span><span><img alt="" src="${url('i_salv')}"><b>${S.salv||0}</b> Salvage</span></div>
   <div class="vtiles">${bt}</div>${mt}<div class="blds">${det}</div>
   <div class="homes" aria-label="Homes: ${homes()} of ${HOMEAT.length}">${HOMEAT.map((_,i)=>`<img alt="" class="${i<homes()?(homesLit()?'lit':'dark'):i<homeCap()?'room':'no'}" src="${url(i<homes()&&!homesLit()?'housedark':'house')}">`).join('')}<small>${homes()&&!homesLit()?'<span class="bad">dark: the Stir is Rising</span>':homes()<homeCap()?'next family: '+HOMECOST+' Provisions':homes()<HOMEAT.length?'build to make room':''}</small></div></div>
  ${talkHtml().replace('<h3>Talk of the square</h3>','')}`;};

/* before a boss: the three choices sit at the bottom, always on screen; your kit is one tap away, so it is not listed again */
{const old=V.scene;V.scene=()=>{const s=old(),i=s.indexOf('<div class="stack"><button data-a="fight"');return (i<0?s:s.slice(0,i)+`<div class="mfoot">${btn('gifts','','Kit','','',false,'i_echo')}${btn('fight','','Fight','','go',false,'i_sword')}${S.woke?'':btn('leave','','Walk away','','',false,'i_back')}</div>`);};}
{const old=V.talents;V.talents=()=>{const s=old(),i=s.lastIndexOf('<button data-a="gifts"');return i<0?s:s.slice(0,i);};}
