# Version check: opens every kind of view as each class, saves pictures plus one contact sheet (views.png), and FAILS on:
# a script error, an art file that does not load (the game hides that silently), or any fight button below the 800 px screen edge.
# Usage: python3 viewcheck.py [outdir]   (about 1 minute; run it in the folder that holds index.html, game.js, px/ and node_modules/)
import asyncio,os,sys
from PIL import Image
from playwright.async_api import async_playwright
import types
P=types.SimpleNamespace(**(lambda n:(exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'pxshot.py')).read().rsplit('asyncio.run(main())',1)[0],n),n)[1])({'__file__':os.path.abspath(__file__),'__name__':'pxshot'}))
D=P.D;OUT=os.path.join(D,sys.argv[1] if len(sys.argv)>1 else 'shots/views')
def cls(js,c):return js.replace("'warrior'","'%s'"%c)
SEE="S.seen.s=S.seen.d='1'.repeat(W*HH);reveal();S.screen='map';render()"
V={}
for c in ['warrior','ranger','mage']:
    V[c+'_fight']=(cls(P.FIGHT,c),2300)
    V[c+'_boss']=(cls(P.SETUP,c)+P.TIPS+"S.L='s';S.scene=1;S.screen='scene';render();act('fight')",4000)
for i,k in enumerate(['corve','silk','oruun']): # v0.57: the painted arenas of the later demigods, one a class
    V[k+'_boss']=(cls(P.SETUP,['ranger','warrior','mage'][i])+P.TIPS+"(()=>{const id=Object.keys(NODES).find(i=>NODES[i].enemy==='%s');S.L=NODES[id].L;S.scene=+id;S.screen='scene';render();act('fight')})()"%k,3500)
# the Deep: stand beside the way up, wherever it is, on a floor tile the hero can walk
V['deep']=(P.SETUP+P.TIPS+"S.L='d';(()=>{for(let z=0;z<HH;z++)for(let x=0;x<W;x++)if(passable('d',x,z)&&[[1,0],[0,1],[-1,0],[0,-1]].every(d=>passable('d',x+d[0],z+d[1]))){S.px=x;S.pz=z;S.prev=[x,z];return}})();"+SEE,2300)
V['newland']=(P.SETUP+P.TIPS+"S.L='s';S.px=14;S.pz=-5;S.prev=[14,-5];S.turn=34;"+SEE,2300) # v0.67: the land round the valley, at the waterfall
V['village']=(P.SC['village'][0],2300);V['night']=(P.SC['vnight'][0],2300);V['moth']=(P.SC['moth'][0],2300)
W0="act('title');act('new');S.name='Ysa';render();"
V['create']=(W0,900);V['path']=(W0+"act('looksok')",900);V['talents']=(P.SETUP+"S.tp=2;S.screen='talents';render()",900) # v0.56: the walnut menus
async def main():
    os.makedirs(OUT,exist_ok=True);bad=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=P.CHROME,args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--allow-file-access-from-files'])
        for n,(js,w) in V.items():
            cx=await b.new_context(viewport={'width':390,'height':800},has_touch=True,is_mobile=True);pg=await cx.new_page();now=[n]
            pg.on('pageerror',lambda e:bad.append(now[0]+': script error '+str(e)[:160]))
            pg.on('requestfailed',lambda r:bad.append(now[0]+': missing file '+r.url[-60:]) if r.url.startswith('file:') else None)
            await pg.goto('file://'+P.local(D+'/index.html'));await pg.wait_for_function("typeof S!=='undefined'",timeout=20000);await pg.evaluate('window.NOINTRO=1');await pg.wait_for_timeout(500)
            try:await pg.evaluate(js)
            except Exception as e:bad.append(n+': setup failed '+str(e)[:160])
            await pg.wait_for_timeout(w);await pg.screenshot(path=f'{OUT}/{n}.png')
            st=await pg.evaluate("""()=>({scr:S.screen,L:S.L,flat:(document.getElementById('px')||{style:{}}).style.display,low:S.screen==='combat'?[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>[b.innerText.split('\\n')[0],Math.round(b.getBoundingClientRect().bottom)]).filter(x=>x[1]>800):[]})""")
            for t,y in st['low']:bad.append(f'{n}: button "{t}" ends at {y} px (screen is 800)')
            print(n,st['scr'],st['L'],'flat' if st['flat']=='block' else '3D');await cx.close()
        await b.close()
    ims=[Image.open(f'{OUT}/{n}.png').convert('RGB') for n in V];s=Image.new('RGB',(390*5,800*((len(ims)+4)//5)))
    for i,m in enumerate(ims):s.paste(m,((i%5)*390,(i//5)*800))
    s.save(OUT+'/views.png')
    print('\n'.join(['FAIL '+x for x in dict.fromkeys(bad)]) or 'VIEWS PASS');sys.exit(1 if bad else 0)
asyncio.run(main())
