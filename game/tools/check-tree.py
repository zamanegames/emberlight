import asyncio,json,sys
from playwright.async_api import async_playwright
import os
D=os.path.dirname(os.path.abspath(__file__))
open(D+'/_t.html','w').write(open(D+'/index.html').read().replace('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','node_modules/three/build/three.min.js'))
START="act('title');act('new');S.name='Tess';act('pick','%s');act('ok');act('ok');1"
RULES=r"""
(async()=>{const out=[],bad=[];window.NOFX=1;const T=(n,v)=>{out.push(n+': '+JSON.stringify(v));};
 const fresh=cls=>{S.c=null;S.aret=null;S.L='s';S.cls=cls;S.tal=[TCLS[cls]+'0'];S.mv=TCLS[cls];S.tp=0;S.maxHp=S.hp=300;S.atk=8;S.def=2;S.equip=['kindle','undertow','storm','quake'];S.powers=S.equip.slice();S.weapons=['axe','bow','wand'];S.wield={melee:'axe',ranged:'bow',magic:'wand'};S.style=CLASS[cls].style;S.gear={armour:null,talisman:null,back:null,ring1:null,ring2:null};S.potions=9;S.keeps=[];};
 const fight=boss=>{if(boss){startFight('brakka',NODES.findIndex(n=>n.enemy==='brakka'));}else{const i=S.mobs.findIndex(m=>m.alive&&m.L==='s'&&m.k==='stonekin'&&passable('s',m.c+1,m.r));const m=S.mobs[i];S.px=m.c+1;S.pz=m.r;S.prev=[S.px,S.pz];S.L='s';startFight(m.k,-1,i);}S.c.hp=S.c.maxHp=5000;treeStart();};
 // 1 every talent can be reached and learned
 for(const cls of ['warrior','ranger','mage']){let n=0;for(const k in TALENT){fresh(cls);S.tp=99;const p=tpath(k);if(k===S.tal[0])continue;if(!p||!p.length){bad.push('no way '+cls+' '+k);continue;}for(const x of p)if(!learn(x))bad.push('cannot learn '+x+' for '+k);n++;if(TALENT[k].rival&&(canLearn(TALENT[k].rival)||tpath(TALENT[k].rival)))bad.push('rival open '+k);}T(cls+' talents reached',n);}
 // 2 every rule in a fight, a few turns each, monster and arena
 const list=Object.keys(TALENT).filter(k=>TALENT[k].size!=='small');
 for(const boss of [0,1])for(const k of list)for(const st of ['melee','ranged','magic'])try{fresh(st==='melee'?'warrior':st==='ranged'?'ranger':'mage');S.tp=99;(tpath(k)||[]).forEach(x=>learn(x));S.hp=S.maxHp;S.mv=TALENT[k].path;S.style=st;fight(boss);const a=MOVEA[moveNow()];
   for(let t=0;t<9&&S.c;t++){if(S.c.hp<4000)S.c.hp=5000;S.hp=S.maxHp;S.style=st;const seq=[a,'strike','kindle','strike','guard',a,'undertow','strike','storm'][t],h=S.c.hp;if(seq==='strike'||a===seq&&!isMove(a))stepIn();if(isMove(seq)&&dist()>3&&S.c.hx!==undefined){S.c.hx=S.c.fx+1;S.c.hz=S.c.fz;if(!inArena(S.c.hx,S.c.hz)){S.c.hx=S.c.fx-1;}}if(POW[seq])S.style=POW[seq].style;S.c.ap=3;playerAct(seq);FXQ=[];if(S.c&&(isNaN(S.c.hp)||isNaN(S.hp)))bad.push('NaN '+k+' '+seq);specialBtn();}}catch(e){bad.push(k+' '+st+' '+boss+' '+e.message+' '+(e.stack||'').split('\n')[1]);}
 // 3 what each move and great talent does
 const go=(cls,tal,mv,st)=>{fresh(cls);S.tp=99;tal.forEach(k=>(tpath(k)||[]).forEach(x=>learn(x)));S.mv=mv;S.style=st;S.hp=S.maxHp;fight(1);const c=S.c;c.hx=c.fx+1;c.hz=c.fz;if(!inArena(c.hx,c.hz)){c.hx=c.fx;c.hz=c.fz+1;}c.pat=['hit'];treeStart();return c;};
 const dealt=(c,a)=>{const h=c.hp;playerAct(a);FXQ=[];return h-c.hp;};let c;
 c=go('warrior',[],'might','melee');T('strike',dealt(c,'strike'));T('heavy',dealt(c,'heavy'));
 c=go('warrior',['guile1n'],'guile','melee');T('vanish',[dealt(c,'vanish'),c.cd.vanish]);
 c=go('warrior',['guilek0'],'guile','melee');let h0=S.hp;const v1=dealt(c,'vanish');T('shadowstep: dealt, cooldown, my loss, max health',[v1,c.cd.vanish,h0-S.hp,S.maxHp]);dealt(c,'strike');T('ready again after one turn',moveWhy('vanish'));
 c=go('warrior',['guilek1'],'guile','melee');T('cutthroat first vanish',dealt(c,'vanish'));h0=S.hp;c.cd={};dealt(c,'guard');T('guard helps not, loss',h0-S.hp);
 c=go('mage',['wrathk0'],'wrath','magic');S.style='magic';dealt(c,'kindle');S.style='magic';dealt(c,'undertow');T('forge heat',c.heat);T('flame cut hot',dealt(c,'flame'));T('heat spent',c.heat);
 c=go('mage',['wrathk1'],'wrath','magic');h0=S.hp;c.pat=['brace'];dealt(c,'flame');T('blood: cost, cooldown',[h0-S.hp,c.cd.flame]);
 c=go('ranger',['vigil1n'],'vigil','ranged');T('seals, burn, soaked, sigil',[dealt(c,'triseal'),c.burn,c.soaked]);
 c=go('ranger',['craftk1'],'craft','ranged');const hx=c.hx;T('quarry pin, stays, mark',[dealt(c,'pin'),c.hx===hx,c.quar]);
 c=go('mage',['arcanak1'],'arcana','magic');T('standing storm first',[dealt(c,'burst'),c.stm]);c=go('mage',['arcanak0'],'arcana','magic');dealt(c,'burst');const b0=c.burn;dealt(c,'guard');dealt(c,'guard');T('wildfire keeps burning',[b0,c.burn]);
 c=go('warrior',['mightk0'],'might','melee');S.hp=1;c.pat=['heavy'];playerAct('strike');FXQ=[];T('unbroken',[!!S.c,S.hp,S.c&&S.c.unb,S.c&&S.c.rally]);
 // spell shield and silk
 for(const sh of [0,1]){c=go('mage',sh?['arcana3n']:[],'arcana','magic');c.pat=['storm'];c.turn=0;const h=S.hp;playerAct('guard');FXQ=[];T('lightning into a guard'+(sh?', shield':''),h-S.hp);}
 for(const f of [0,1]){c=go('mage',[],'arcana','magic');S.wield.magic=f?'wand':'rainwand';S.weapons.push('rainwand');c.pat=['web'];playerAct('guard');FXQ=[];const w0=c.webbed,b=burstOk(),k=silkHolds('kindle'),u=silkHolds('undertow');c.pat=['hit'];const h=c.hp;playerAct('burst');FXQ=[];T('web: bound, Spellburst goes ('+(f?'fire':'water')+' wand), Kindle held, Undertow held, dealt',[w0,b,k,u,h-c.hp]);}
 // the button itself, through act()
 for(const [m,st] of [['guile','melee'],['wrath','melee'],['vigil','ranged']]){c=go('ranger',[m+'1n'],m,st);S.screen='combat';busy=false;const h=c.hp;act(MOVEA[m]);T('button '+m,[h-c.hp>0,S.screen]);busy=false;}
 // 4 an old hero
 const d=JSON.parse(JSON.stringify(S));d.c=null;d.screen='map';d.cls='ranger';d.lvl=9;d.tree=undefined;d.tal=['r1','r4','m2','m4','s2'];d.tp=2;d.move=8;d.def=4;d.maxHp=100;d.hp=90;d.cleared={};SEALS.slice(0,3).forEach(i=>d.cleared[i]=true);const x=fixSave(d);T('old hero: talents, points, move, def, health',[x.tal,x.tp,x.move,x.def,x.maxHp,x.mv]);const y=fixSave(JSON.parse(JSON.stringify(x)));T('again: unchanged',[y.tp,y.def]);
 return {out,bad};})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--allow-file-access-from-files']);pg=await b.new_page(viewport={'width':390,'height':800},has_touch=True);errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    await pg.goto('file://'+D+'/_t.html');await pg.wait_for_timeout(5000);await pg.evaluate(START%'warrior');await pg.wait_for_timeout(2500)
    if 'pics' not in sys.argv:
      r=await pg.evaluate(RULES);print('\n'.join(r['out']));print('BAD',len(r['bad']),*r['bad'][:12],sep='\n')
    else:
      await pg.evaluate("S.tp=16;act('gifts');act('talents')");await pg.wait_for_timeout(1500);await pg.screenshot(path='/tmp/n1.png')
      await pg.evaluate("treeTap('way:guile1n');TV.sel=null;treeCard()");await pg.evaluate("treeTap('fly:5')");await pg.wait_for_timeout(1200);await pg.screenshot(path='/tmp/n2.png')
      await pg.evaluate("TV.sel='guilek0';treeCard();treePair('guilek0');TV.dirty=true;treeRun()");await pg.wait_for_timeout(1200);await pg.screenshot(path='/tmp/n3.png')
      await pg.evaluate("S.mv='guile';S.screen='map';const i=S.mobs.findIndex(m=>m.alive&&m.L==='s'&&passable('s',m.c+2,m.r));const m=S.mobs[i];S.px=m.c+2;S.pz=m.r;S.prev=[S.px,S.pz];reveal();startFight(m.k,-1,i);render()");await pg.wait_for_timeout(2600);await pg.screenshot(path='/tmp/n4.png')
      await pg.click('[data-a=vanish]');await pg.wait_for_timeout(700);await pg.screenshot(path='/tmp/n5.png')
      from PIL import Image
      o=Image.new('RGB',(2000,800))
      for i in range(5):o.paste(Image.open('/tmp/n%d.png'%(i+1)).convert('RGB'),(i*402,0))
      o.save('/tmp/nn.png')
    print('errors',errs);await b.close()
asyncio.run(main())
