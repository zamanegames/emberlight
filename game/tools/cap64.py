# v0.64: before/after of a netted Stone-kin: the red danger tiles now stay at arm's reach. Usage: python3 cap64.py DIR OUT.png
import asyncio,os,sys
from playwright.async_api import async_playwright
D=os.path.abspath(sys.argv[1]);OUT=sys.argv[2]
g={'__file__':D+'/pxshot.py','__name__':'px'};exec(open(D+'/pxshot.py').read().rsplit('asyncio.run(main())',1)[0],g)
JS=g['SETUP'].replace("'warrior'","'ranger'")+g['TIPS']+"S.hp=S.maxHp;S.brews.net=1;const i=S.mobs.findIndex(m=>m.k==='stonekin'&&m.L==='s');const m=S.mobs[i];m.alive=true;m.tr='';S.L='s';for(const [a,b] of [[0,3],[3,0],[-3,0],[0,-3],[2,2],[-2,2],[2,-2],[-2,-2],[0,2],[2,0]]){if(!passable('s',m.c+a,m.r+b))continue;S.px=m.c+a;S.pz=m.r+b;S.prev=[S.px,S.pz];startFight('stonekin',-1,i);if(!canHit('net'))break;}reveal();S.c.tip='';S.c.feat=[];render()"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=g['CHROME'],args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--allow-file-access-from-files'])
        cx=await b.new_context(viewport={'width':390,'height':800},device_scale_factor=2,has_touch=True,is_mobile=True);pg=await cx.new_page()
        pg.on('pageerror',lambda e:print('ERR',str(e)[:200]))
        await pg.goto('file://'+g['local'](D+'/index.html'));await pg.wait_for_function("typeof S!=='undefined'",timeout=20000);await pg.evaluate('window.NOINTRO=1');await pg.wait_for_timeout(500)
        await pg.evaluate(JS);await pg.wait_for_timeout(1500)
        print(await pg.evaluate("[busy,canHit('net'),S.brews.net,S.c.hx,S.c.hz,S.c.fx,S.c.fz]"));await pg.evaluate("busy=false;act('brew','net')");await pg.wait_for_timeout(3500)
        print(await pg.evaluate("[S.screen,S.c&&S.c.rooted,S.c&&S.c.log.slice(-2).join(' | ')]"))
        await pg.screenshot(path=OUT);await b.close()
asyncio.run(main())
