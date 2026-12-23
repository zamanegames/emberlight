"""Which stand-in pictures (not our own art) are still drawn on screen? python3 standin.py"""
import asyncio,os,collections
from playwright.async_api import async_playwright
D=os.path.dirname(os.path.abspath(__file__))
g={'__file__':D+'/pxshot.py','__name__':'px'};exec(open(D+'/pxshot.py').read().rsplit('asyncio.run(main())',1)[0],g)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=g['CHROME'],args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--allow-file-access-from-files'])
        cx=await b.new_context(viewport={'width':390,'height':800});pg=await cx.new_page()
        await pg.add_init_script("window.__Q={};window.__on=0;const o=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(window.__on){const s=(im.src||'').split('/').pop().split('?')[0];const k=/^(terrain|trees|plants|rocks|mush|props|houses)\\.png$/.test(s)?s+' '+a.slice(0,4).join(','):im.src?'':'canvas '+im.width+'x'+im.height;if(k)__Q[k]=(__Q[k]||0)+1;}return o.call(this,im,...a);}")
        await pg.goto('file://'+g['local'](D+'/index.html'));await pg.wait_for_function("typeof S!=='undefined'");await pg.evaluate('window.NOINTRO=1');await pg.wait_for_timeout(1200)
        T=collections.defaultdict(list)
        for L in 'sd':
            for r in range(-10,46,9) if L=='s' else range(4,33,8):
                for c in range(-10,46,9) if L=='s' else range(4,33,8):
                    await pg.evaluate(g['SETUP']+g['TIPS']+f"S.L='{L}';S.px={c};S.pz={r};S.prev=[{c},{r}];S.turn=30;S.seen.s=S.seen.d='1'.repeat(W*HH);S.screen='map';render();__Q={{}};");await pg.wait_for_timeout(450);await pg.evaluate("__on=1");await pg.wait_for_timeout(160)
                    for k in await pg.evaluate("(()=>{__on=0;return Object.keys(__Q)})()"):T[k].append((L,c,r))
        for k,v in sorted(T.items(),key=lambda x:-len(x[1])):print(len(v),k,v[:4])
        await b.close()
asyncio.run(main())
