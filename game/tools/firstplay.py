# First 15 minutes as a new player, at phone size (390x800). Clicks real buttons, taps map tiles the way a tap would,
# and saves a numbered screenshot after every step to shots/firstplay/. Usage: python3 firstplay.py [outdir]
# Needs the same setup as smoke.py (npm i three@0.128.0 here, python playwright, Chromium).
import asyncio,os,sys,glob
from playwright.async_api import async_playwright
D=os.path.dirname(os.path.abspath(__file__))
OUT=os.path.join(D,sys.argv[1] if len(sys.argv)>1 else 'shots/firstplay')
html=open(D+'/index.html').read().replace('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','node_modules/three/build/three.min.js')
open(D+'/_local.html','w').write(html);os.makedirs(OUT,exist_ok=True)
for f in glob.glob(OUT+'/*.png'):os.remove(f)
CHROME=next((p for p in ['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'] if os.path.exists(p)),None)
n=0
async def shot(pg,name,wait=700):
    global n;await pg.wait_for_timeout(wait);n+=1
    await pg.screenshot(path='%s/%02d_%s.png'%(OUT,n,name))
    st=await pg.evaluate("[S.screen,S.hp,S.maxHp,S.px,S.pz,S.turn,(S.msg||'').slice(0,90),S.c?S.c.name+' '+S.c.hp+'/'+S.c.maxHp:'']")
    print('%02d %-16s'%(n,name),st)
async def click(pg,a,v=None):
    sel='[data-a="%s"]'%a+('[data-v="%s"]'%v if v else '')
    b=pg.locator(sel+':visible').first
    if await b.count()==0 or await b.is_disabled():return False
    await b.click();return True
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--allow-file-access-from-files'])
        cx=await b.new_context(viewport={'width':390,'height':800},device_scale_factor=1,has_touch=True,is_mobile=True)
        pg=await cx.new_page();errs=[]
        pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e.stack)[:600]))
        pg.on('console',lambda m: errs.append(m.text) if m.type=='error' and 'ERR_TUNNEL' not in m.text and 'Failed to load resource' not in m.text else None)
        await pg.goto('file://'+D+'/_local.html');await shot(pg,'title',900)
        await click(pg,'new');await shot(pg,'create')
        # v0.19: who you are: a name, woman or man, skin and hair, then the path
        await pg.locator('#hname').fill('Ysa');await click(pg,'look','sex:f');await click(pg,'look','skin:2');await click(pg,'look','hair:2');await shot(pg,'looks',300)
        await click(pg,'looksok');await shot(pg,'path',300)
        await click(pg,'diff','standard');await shot(pg,'difficulty',300) # v0.14: a new player reads the three levels and keeps Standard
        await click(pg,'pick','warrior');await shot(pg,'intro1')
        await click(pg,'ok');await shot(pg,'intro2')
        await click(pg,'ok');await shot(pg,'map_start',1500)
        # walk out of Emberfall toward the nearest monster, the way a new player would: tap it, or tap toward it
        fights=0
        for t in range(10):
            if await pg.evaluate("S.screen")!='map':break
            tgt=await pg.evaluate("""(()=>{let best=null,bd=1e9;S.mobs.forEach(m=>{if(!m.alive||m.L!==S.L||EN[m.k].champ)return;const d=Math.abs(m.c-S.px)+Math.abs(m.r-S.pz);if(d<bd){bd=d;best=m;}});return best?[best.c,best.r,best.k,bd]:null;})()""")
            await pg.evaluate("tapTile(%d,%d)"%(tgt[0],tgt[1]));await shot(pg,'walk_to_'+tgt[2],2600)
            for k in range(4):
                if await pg.evaluate("S.screen")=='notice':await click(pg,'ok');await shot(pg,'notice_ok',900)
        # the first fight: a new player presses Strike, switches style if Strike is out of reach, and drinks when low
        for t in range(14):
            if await pg.evaluate("S.screen")!='combat':break
            if t==0:await shot(pg,'fight_start',300)
            low=await pg.evaluate("S.hp<S.maxHp*.35&&S.potions>0")
            if low:
                await click(pg,'bag');await click(pg,'potion')
            elif t>0 and await pg.locator('.tab.on small.bad').count()>0:
                # v0.19: nothing says which style is best; a new player who sees "resisted" on the tab tries another style
                await shot(pg,'style_resisted',200);await click(pg,'style','ranged' if await pg.evaluate("S.style")!='ranged' else 'magic');await shot(pg,'style_picked',400);continue
            elif t==1 and await pg.evaluate("!!S.c&&mdist(S.c.hx,S.c.hz,S.c.fx,S.c.fz)<=1") and await click(pg,'guard'):
                await shot(pg,'guard_standfast',900) # v0.32: a new Warrior tries the other big button: Guard · Stand fast answers a blow up close
            elif t<3 and await click(pg,'strike'):
                # v0.09: the two beats of a turn: your wind-up and blow, a pause, then its tell (red, "!") and its blow
                import time;t0=time.time()
                for name,at in (('windup',.09),('impact',.24),('foe_tell',.75),('foe_hit',1.0)):
                    await pg.wait_for_timeout(max(0,int((at-(time.time()-t0))*1000)));n_=await pg.evaluate("1");
                    await shot(pg,'beat_%s_%dms'%(name,int((time.time()-t0)*1000)),0)
            elif not await click(pg,'strike'):
                if not (await click(pg,'style','ranged') and await click(pg,'strike')):
                    if not (await click(pg,'style','magic') and await click(pg,'strike')):await click(pg,'guard')
            await shot(pg,'fight_turn',1700)
        for k in range(3):
            if await pg.evaluate("S.screen")=='notice':await shot(pg,'fight_result',900);await click(pg,'ok');await shot(pg,'after_fight',900)
        # open the Kit and the Journal like a curious new player
        await pg.evaluate("if(S.screen!=='map'){S.screen='map';render()}")
        await click(pg,'gifts');await shot(pg,'kit',500)
        await click(pg,'talents');await shot(pg,'talents',500)
        # v0.20: the talent web: a new player taps a glowing node to read it, then taps it again to learn it
        if await pg.locator('.tweb g.tn.ok').count()>0:
            n=pg.locator('.tweb g.tn.ok').first;await n.click();await shot(pg,'web_read',300);await n.click();await shot(pg,'web_learned',300)
        await pg.locator('#mnav [data-a=gifts]').click()
        await click(pg,'back');await click(pg,'quests');await shot(pg,'journal',500)
        await click(pg,'back');await shot(pg,'map_again',800)
        # v0.13: seek out a monster with a temper (the Swift Mothling north-east of Emberfall) so the second fight is not the first one again
        for t in range(5):
            if await pg.evaluate("S.screen")!='map':break
            tgt=await pg.evaluate("""(()=>{let best=null,bd=1e9;S.mobs.forEach(m=>{if(!m.alive||m.L!==S.L||!m.tr||EN[m.k].champ)return;const d=Math.abs(m.c-S.px)+Math.abs(m.r-S.pz);if(d<bd){bd=d;best=m;}});return best?[best.c,best.r,best.tr]:null;})()""")
            if not tgt:break
            await pg.evaluate("tapTile(%d,%d)"%(tgt[0],tgt[1]));await shot(pg,'seek_'+tgt[2],2600)
            for k in range(3):
                if await pg.evaluate("S.screen")=='notice':await click(pg,'ok');await shot(pg,'notice_ok',900)
        for t in range(14):
            if await pg.evaluate("S.screen")!='combat':break
            if t==0:await shot(pg,'temper_fight',300)
            if await pg.evaluate("S.hp<S.maxHp*.35&&S.potions>0"):await click(pg,'bag');await click(pg,'potion')
            elif await pg.locator('.tab.on small.bad').count()>0:await click(pg,'style','magic' if await pg.evaluate("S.style")!='magic' else 'melee')
            elif not await click(pg,'strike'):await click(pg,'guard')
            await shot(pg,'temper_turn',1900)
        if await pg.evaluate("S.screen")=='notice':await shot(pg,'temper_spoils',900);await click(pg,'ok')
        await pg.evaluate("if(S.screen!=='map'){S.screen='map';render()}")
        # v0.27: a gold mark over somebody's head: walk up to Old Bram and answer him, then see who will lend a weapon
        for c,r in [tuple(x) for x in await pg.evaluate("[PEOPLE.bram.at,PEOPLE.hild.at]")]: # v0.84: the people moved with the village in v0.81
            for t in range(8): # v0.84: the walks are longer since v0.81
                if await pg.evaluate("S.screen")!='map':break
                await pg.evaluate("tapTile(%d,%d)"%(c,r));await pg.wait_for_timeout(2200)
            if await pg.evaluate("S.screen")=='person':
                await shot(pg,'person_ask',300);await click(pg,'plend')
                await click(pg,'pchoose');await shot(pg,'person_answer',300);await click(pg,'map');await pg.wait_for_timeout(900)
        await pg.evaluate("if(S.screen!=='map'){S.c=null;S.screen='map';render()}")
        # v0.16: back through Emberfall square: what are people saying, is there a bounty?
        await pg.evaluate("S.screen='village';render()");await shot(pg,'emberfall_talk',500)
        await click(pg,'smith');await shot(pg,'smith',400) # v0.17: a new player looks at the smith: rarity pills, compare lines, the hybrid shelf
        await pg.evaluate("document.querySelector('main [data-a=buyw]')&&document.querySelector('main [data-a=buyw]').scrollIntoView({block:'center'})");await shot(pg,'smith_weapons',300) # v0.18: a second damage type per style
        await pg.evaluate("document.querySelector('main .tip')&&document.querySelector('main .tip').scrollIntoView({block:'center'})");await shot(pg,'smith_noforge',300) # v0.26: with no forge yet, Benna tells you what the Forge would do
        await click(pg,'village');await click(pg,'map')
        await pg.evaluate("if(S.screen!=='map'){S.screen='map';render()}")
        # head for the first demigod (Vessa on the Mill Road)
        for t in range(6):
            if await pg.evaluate("S.screen")!='map':break
            # v0.13: follow the gold "Next:" pill at the top of the map, the way a new player would
            if await pg.locator('#goal').is_visible():await pg.locator('#goal').click()
            else:await pg.evaluate("(()=>{const n=NODES.find(n=>n.enemy==='vessa');tapTile(n.c,n.r);})()")
            await shot(pg,'to_vessa',2600)
            for k in range(3):
                if await pg.evaluate("S.screen")=='notice':await click(pg,'ok');await shot(pg,'notice_ok',900)
                if await pg.evaluate("S.screen")=='combat':
                    for q in range(12):
                        if await pg.evaluate("S.screen")!='combat':break
                        if not await click(pg,'strike'):await click(pg,'guard')
                        await pg.wait_for_timeout(1900)
                    await shot(pg,'side_fight_end',200)
                    if await pg.evaluate("S.screen")=='notice':await click(pg,'ok')
        if await pg.evaluate("S.screen")=='scene':
            await shot(pg,'demigod_scene',300);await click(pg,'fight');await shot(pg,'demigod_fight',1500)
            for t in range(12):
                if await pg.evaluate("S.screen")!='combat':break
                low=await pg.evaluate("S.hp<S.maxHp*.35&&S.potions>0")
                if low:await click(pg,'bag');await click(pg,'potion')
                elif not await click(pg,'strike'):
                    if not (await click(pg,'style','melee') and await click(pg,'strike')):await click(pg,'guard')
                await shot(pg,'demigod_hit',250);await shot(pg,'demigod_turn',1800)
            await shot(pg,'demigod_end',900)
        # v0.21: Vessa's haul comes home: a new player opens Emberfall's Hearth and builds the first thing they can afford
        if await pg.evaluate("S.screen")=='notice':await click(pg,'ok');await shot(pg,'back_on_map',900)
        await pg.evaluate("if(!S.c){S.L='s';S.px=VILLAGE[0];S.pz=VILLAGE[1];S.prev=[VILLAGE[0],VILLAGE[1]+1];S.screen='village';render()}");await pg.evaluate("document.querySelector('.hearth')&&document.querySelector('.hearth').scrollIntoView()");await shot(pg,'hearth_after_vessa',400)
        if await pg.evaluate("!!document.querySelector('button.bld.ok')"):
            await pg.locator('button.bld.ok').first.click();await pg.evaluate("document.querySelector('.hearth').scrollIntoView()");await shot(pg,'hearth_built',400)
        # v0.26: the Forge is the new thing Vessa's haul can pay for. Build it, then go and have a weapon marked
        print('   stores after the first demigod attempt:',await pg.evaluate("[S.salv||0,S.prov||0,S.gold,sealsDone()]"))
        if await pg.evaluate("bld('forge')>0 || (S.salv||0)>=25"):
            await pg.evaluate("if(!bld('forge')&&canBuild('forge'))act('build','forge');document.querySelector('.hearth').scrollIntoView()");await shot(pg,'forge_built',600)
            await click(pg,'smith');await shot(pg,'smith_with_forge',400)
            if await click(pg,'mtab','shop:forge'):
                await shot(pg,'forge_screen',500)
                await pg.evaluate("document.querySelectorAll('main [data-a=mark]')[0]&&document.querySelectorAll('main [data-a=mark]')[0].scrollIntoView({block:'center'})");await shot(pg,'forge_marks',300)
                mk=await pg.evaluate("(()=>{const b=document.querySelector('main [data-a=mark]:not([disabled])');if(!b)return '';b.click();return b.dataset.v;})()")
                await shot(pg,'forge_marked',700)
                await click(pg,'village')
            else:
                await click(pg,'village')
        await click(pg,'map');await pg.evaluate("if(S.screen!=='map'){S.screen='map';render()}");await shot(pg,'village_on_map',1500)
        print('ERRORS:',errs if errs else 'none')
        await b.close()
asyncio.run(main())
