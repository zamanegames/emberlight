# Menus (v0.63), tested by TAPPING the real controls since v0.65 (code review 001, finding 002). Usage: python3 menus.py [outname] [--walk]
# walk: taps through every tab, buys, takes a job, leaves; checks where each tap lands and that a failed save is announced. Any script error, dead tap,
# wrong screen or skipped step fails it (MENUS FAIL, exit 1). Without --walk it then photographs every screen with a mid-game save.
import asyncio,os,sys
os.makedirs('look',exist_ok=True)
from playwright.async_api import async_playwright
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));A=[a for a in sys.argv[1:] if a[0]!='-'];O=A[0] if A else 'menus';BAD=[]
g={'__file__':D+'/pxshot.py','__name__':'px'};exec(open(D+'/pxshot.py').read().rsplit('asyncio.run(main())',1)[0],g)
MID="""S.lvl=7;S.maxHp=80;S.hp=61;S.gold=140;S.potions=3;S.turn=60;[1,2,6].forEach(i=>S.cleared[i]=true);['veil','undertow','kindle'].forEach(p=>{if(!S.powers.includes(p))S.powers.push(p)});S.equip=['veil','undertow','kindle'];S.mats=Object.assign(S.mats||{},{dust:4,jelly:3,grit:2});S.stir=34;S.prov=60;S.salv=50;S.quests.moths&&(S.quests.moths.st=1);S.L='s';S.px=16;S.pz=26;"""
SCR=[('map',"S.screen='map';render()"),('village',"S.screen='map';enter(0);render()"),('smith',"act('smith')"),('sgear',"act('mtab','shop:gear');act('mopen',document.querySelector('.mrow').dataset.v)"),('still',"act('village');act('still')"),('hearth',"S.screen='map';enter(0);S.bld.forge=1;S.vsel='b:tower';render()"),('forge',"S.bld.forge=1;act('mtab','shop:forge');S.screen='smith';render()"),('board',"act('village');act('quests')"),('gifts',"S.screen='map';render();act('gifts')"),('kgear',"['r_grey','lampcoat','dustcloak','runemail'].forEach(k=>{if(!S.items.includes(k))S.items.push(k)});act('mtab','kit:gear');act('mopen','g:'+S.items[0])"),('kskill',"act('mtab','kit:skill');act('mopen','p:veil')"),('kyou',"act('mtab','kit:you')"),('talents',"act('talents')"),('quests',"S.screen='map';render();act('quests')"),('jopen',"act('jsec','q:moths')"),('stir',"act('jsec','stir')"),('beasts',"S.best={mothling:{slash:'w'},bogspawn:{slash:'r'}};act('jsec','beasts')"),('seals',"S.screen='map';render();act('seals')"),('scene',"S.L='s';S.scene=3;S.screen='scene';render()"),('person',"S.screen='map';talkTo('hild');render()")]
WALK=[ # what to tap, what must be true afterwards
("#hkit","S.screen==='gifts'"),(".mtabs [data-v='kit:gear']","mtab('kit')==='gear'"),(".mtabs [data-v='kit:skill']","mtab('kit')==='skill'"),(".mrow >> nth=0","!!S.mo&&!!document.querySelector('.mr.open')"),
(".mtabs [data-v='kit:bag']","mtab('kit')==='bag'"),(".mtabs [data-v='kit:you']","!!document.querySelector('.bcard')"),(".mtabs [data-v='kit:wpn']","mtab('kit')==='wpn'"),
("#mnav [data-a=talents]","S.screen==='talents'"),("#mnav [data-a=quests]","S.screen==='quests'"),(".mtabs [data-v=stir]","!!document.getElementById('stirp')"),(".mtabs [data-v=beasts]","S.jsec==='beasts'"),(".mtabs [data-v=champs]","S.jsec==='champs'"),(".mtabs [data-v=shards]","S.jsec==='shards'"),(".mtabs button >> nth=0","S.jsec===''"),
("#mnav [data-a=seals]","S.screen==='seals'&&document.querySelectorAll('.mseals>div').length===12"),("#mnav [data-a=gifts]","S.screen==='gifts'"),("#mnav [data-a=back]","S.screen==='map'"),
("#hud [data-a=zoom]","zoomed===true"),("!0","new Promise(r=>setTimeout(()=>r(window.__PXH.bw===576),700))"),("#hud [data-a=zoom]","zoomed===false"),("!0","new Promise(r=>setTimeout(()=>r(window.__PXH.bw===384),700))"),("#snd","$('snd').classList.contains('muted')"),("#snd","!$('snd').classList.contains('muted')"),
("#hud [data-a=quests]","S.screen==='quests'"),("#mnav [data-a=back]","S.screen==='map'"),("!enter(0);render()","S.screen==='village'"),
(".mq[data-a=buy]","S.potions===window.t0.p+1&&S.gold===window.t0.g-12"),("#mnav [data-a=smith]","S.screen==='smith'"),(".mtabs [data-v='shop:gear']","mtab('shop')==='gear'"),(".mr:not(.own) .mrow >> nth=0","!!S.mo"),(".mr.open [data-a=forge]","S.items.length===window.t0.n+1"),
(".mtabs [data-v='shop:forge']","mtab('shop')==='forge'"),("#mnav [data-a=still]","S.screen==='still'"),(".mr:not(.off) .mrow >> nth=0","!!S.mo"),(".mr.open [data-a=brewmake]","S.brews.grit===1"),
("#mnav [data-a=quests]","S.screen==='quests'&&menuGroup()==='town'"),(".jtake >> nth=0","Object.values(S.quests).filter(q=>q.st===1).length===window.t0.q+1"),("#mnav [data-a=village]","S.screen==='village'"),("#mnav [data-a=map]","S.screen==='map'"),
("!S.L='s';S.scene=3;S.screen='scene';render()","S.screen==='scene'"),(".mfoot [data-a=gifts]","S.screen==='gifts'"),("#mnav [data-a=back]","S.screen==='scene'"),(".mfoot [data-a=leave]","S.screen==='map'"),
# a save that fails is announced, the game goes on, and the warning goes away when saving works again
("!S.quests.bog.st=1;S.quests.bog.s=[];S.back='map';S.screen='quests';S.jsec='q:bog';render()","!!document.querySelector('[data-a=qpin]')"),("[data-a=qpin]","S.qpin==='bog'&&!!document.querySelector('.jpin')"),("#mnav [data-a=back]","S.screen==='map'&&nextGoal().pin==='bog'&&nextGoal().c!==undefined"),
("!S.back='map';S.screen='quests';S.jsec='q:bog';render()","S.screen==='quests'"),("[data-a=qpin]","S.qpin===''&&!(nextGoal()||{}).pin"),("!S.quests.bog.st=0;S.screen='map';render()","S.screen==='map'"),
("!window.realSet=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('full')};render()","!$('unsaved').hidden&&S.screen==='map'"),("#hkit","S.screen==='gifts'&&!$('unsaved').hidden"),("!Storage.prototype.setItem=window.realSet;render()","$('unsaved').hidden&&JSON.parse(localStorage.getItem(SAVE)).gold===S.gold")]
async def walk(pg):
    await pg.evaluate("window.t0={p:S.potions,g:S.gold,n:S.items.length,q:Object.values(S.quests).filter(q=>q.st===1).length};S.screen='map';render()");await pg.wait_for_timeout(300)
    for sel,ok in WALK:
        try:
            if sel[0]=='!':await pg.evaluate("busy=false;"+sel[1:])
            else:await pg.locator(sel).first.tap(timeout=4000)
            await pg.wait_for_timeout(180)
            if not await pg.evaluate("Promise.resolve("+ok+").then(x=>!!x)"):BAD.append(f'{sel}: expected {ok}, on '+await pg.evaluate("S.screen"))
        except Exception as e:BAD.append(f'{sel}: '+str(e).split('\n')[0][:120])
    print('walk:',len(WALK),'steps')
async def main():
    W=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=g['CHROME'],args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--allow-file-access-from-files'])
        cx=await b.new_context(viewport={'width':390,'height':800},device_scale_factor=2,has_touch=True,is_mobile=True);pg=await cx.new_page();pg.on('pageerror',lambda e:(BAD.append('script error '+str(e)[:200])))
        await pg.goto('file://'+g['local'](D+'/index.html'));await pg.wait_for_function("typeof S!=='undefined'");await pg.evaluate('window.NOINTRO=1');await pg.wait_for_timeout(700)
        await pg.evaluate(g['SETUP']+g['TIPS']+MID)
        await walk(pg)
        if '--walk' in sys.argv:await b.close();return
        await pg.evaluate(g['SETUP']+g['TIPS']+MID)
        for n,js in SCR:
            try:await pg.evaluate("busy=false;try{closeInfo&&closeInfo()}catch(e){};"+js)
            except Exception as e:BAD.append(n+' '+str(e)[:160]);continue
            await pg.wait_for_timeout(500);f=f'look/{O}_{n}.png'
            print(n,await pg.evaluate("[S.screen,document.documentElement.scrollHeight,document.body.innerText.split(/\\s+/).length,[...document.querySelectorAll('button')].filter(b=>b.offsetParent).length]"))
            await pg.screenshot(path=f,full_page=True);W.append(f)
        await b.close()
    ims=[Image.open(f).convert('RGB') for f in W];ims=[i.resize((330,int(i.height*330/i.width)),Image.LANCZOS) for i in ims]
    H=min(1900,max(i.height for i in ims));c=7;s=Image.new('RGB',(c*340,-(-len(ims)//c)*(H+10)),(70,20,60))
    for k,i in enumerate(ims):s.paste(i.crop((0,0,330,min(H,i.height))),(k%c*340,k//c*(H+10)))
    s.save(f'look/{O}.png')
asyncio.run(main())
print('MENUS PASS' if not BAD else 'MENUS FAIL\n  '+'\n  '.join(BAD));sys.exit(bool(BAD))
