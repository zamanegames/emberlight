# v0.50 pictures: python3 cap50.py <game dir> <out dir> <scene> [scale]
import asyncio,os,sys,types
from playwright.async_api import async_playwright
D=os.path.abspath(sys.argv[1]);OUT=os.path.abspath(sys.argv[2]);SC=sys.argv[3];SCALE=float(sys.argv[4]) if len(sys.argv)>4 else 2
P=types.SimpleNamespace(**(lambda n:(exec(open(D+'/pxshot.py').read().rsplit('asyncio.run(main())',1)[0],n),n)[1])({'__file__':D+'/pxshot.py','__name__':'pxshot'}))
R=P.FIGHT.replace("'warrior'","'ranger'")
async def main():
    os.makedirs(OUT,exist_ok=True);errs=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--allow-file-access-from-files'])
        cx=await b.new_context(viewport={'width':390,'height':800},device_scale_factor=SCALE,has_touch=True,is_mobile=True,record_video_dir=OUT+'/vid' if SC=='pinclip' else None,record_video_size={'width':390,'height':800});pg=await cx.new_page()
        pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        async def shot(n):await pg.screenshot(path=f'{OUT}/{n}.png')
        if SC=='title':
            await pg.goto('file://'+P.local(D+'/index.html'));await pg.wait_for_function("typeof S!=='undefined'",timeout=20000);await pg.wait_for_timeout(800)
            await pg.evaluate(P.SETUP+"S.gold=77;render()");await pg.wait_for_timeout(500)
            await pg.reload();await pg.wait_for_function("typeof S!=='undefined'",timeout=20000);await pg.wait_for_timeout(1500);await shot('title_saved')
            btns=await pg.evaluate("[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>[b.innerText.replace(/\\n/g,' '),b.dataset.a,Math.round(b.getBoundingClientRect().bottom)])");print('title buttons',btns)
            await pg.click('button:has-text("Continue")');await pg.wait_for_timeout(1200);await shot('title_continue')
            print('after Continue',await pg.evaluate("[S.screen,S.gold,S.cls,S.name]"))
            await pg.evaluate("act('title')");await pg.wait_for_timeout(800);await pg.click('button:has-text("New")');await pg.wait_for_timeout(1200);await shot('title_new')
            print('after New Game',await pg.evaluate("[S.screen,S.gold,S.cls]"),await pg.evaluate("document.querySelector('main').innerText.slice(0,160)"))
        else:
            await pg.goto('file://'+P.local(D+'/index.html'));await pg.wait_for_function("typeof S!=='undefined'",timeout=20000);await pg.evaluate('window.NOINTRO=1');await pg.wait_for_timeout(500)
            if SC=='warrior':
                await pg.evaluate(P.FIGHT);await pg.wait_for_timeout(2300);await shot('warrior_fight')
            elif SC=='hide':
                await pg.evaluate(P.SETUP.replace("'warrior'","'ranger'")+P.TIPS+"S.L='s';S.hp=S.maxHp;S.seen.s=S.seen.d='1'.repeat(W*HH);reveal();const i=S.mobs.findIndex(m=>m.alive&&m.L==='s'&&m.k==='mothling');const m=S.mobs[i];m.tr='';S.px=17;S.pz=27;S.prev=[17,27];m.c=19;m.r=27;startFight(m.k,-1,i);const c=S.c;c.fx=19;c.fz=27;c.tip='';render()");await pg.wait_for_timeout(2300);await shot('hide')
            elif SC in('pin','pinclip'):
                await pg.evaluate(P.SETUP.replace("'warrior'","'ranger'")+P.TIPS+"S.L='s';S.hp=S.maxHp;S.seen.s=S.seen.d='1'.repeat(W*HH);reveal();const i=S.mobs.findIndex(m=>m.alive&&m.L==='s'&&m.k==='stonekin');const m=S.mobs[i];m.tr='';S.px=16;S.pz=27;S.prev=[16,27];m.c=16;m.r=30;startFight(m.k,-1,i);const c=S.c;c.shielded=true;c.called=-1;c.callDone=true;c.fled=2;c.foeCharge=false;c.fx=16;c.fz=30;c.i=0;c.tip='';render()");await pg.wait_for_timeout(2300);await shot('ranger_fight')
                if await pg.evaluate("typeof pinOk==='function'"):
                    await pg.wait_for_timeout(300);await pg.evaluate("act('pin')");await pg.wait_for_timeout(450);await shot('pin_draw');await pg.wait_for_timeout(900);await shot('pinned');await pg.wait_for_timeout(2600);await shot('pin_after')
                    print('state',await pg.evaluate("[S.c.rooted,S.c.pinF,S.c.cd.pin,S.c.fx,S.c.fz,S.c.log.slice(-3).join(' | ').replace(/<[^>]+>/g,'')]"))
                    print('chips',await pg.evaluate("(document.querySelector('.fchips')||{innerText:''}).innerText"))
                    await pg.wait_for_timeout(1500)
        print('ERRORS',errs or 'none')
        await cx.close();await b.close()
asyncio.run(main())
