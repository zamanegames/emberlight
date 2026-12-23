# v0.60: the five boss moves of answers 85 to 89, warned and landed, filmed at 390x800 into look/. Usage: python3 bossmoves.py [boss ...]
import asyncio,os,sys
from playwright.async_api import async_playwright
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))
g={'__file__':D+'/pxshot.py','__name__':'px'};exec(open(D+'/pxshot.py').read().rsplit('asyncio.run(main())',1)[0],g)
go="busy=false;const run=()=>{const q=1;};"
A={ # boss: [(name, js, wait ms)]
'corve':[('warn',"(()=>{const c=S.c,f=c.feat.find(f=>f.k==='reeds'&&f.r>c.az);c.hx=f.c+1;c.hz=f.r;omenSet('hit');render()})()",900),('burn',"omenFall();render()",900),('burnt',"fireTurn();fireTurn();render()",700)],
'twin':[('warn',"(()=>{const c=S.c,f=c.feat.filter(f=>f.k==='pillar')[2];c.hx=f.c+1;c.hz=f.r;omenSet('hit');render()})()",900),('broken',"omenFall();render()",900)],
'hob':[('drain',"(()=>{const c=S.c,f=c.feat.filter(f=>f.k==='pool')[0];c.hx=f.c;c.hz=f.r;c.hp-=20;fireTurn();c.hx=f.c+1;c.hz=f.r+1;render()})()",900)],
'cinder':[('warn',"(()=>{const c=S.c,f=c.feat.filter(f=>f.k==='coals'&&f.r>c.az)[0];c.hx=f.c+1;c.hz=f.r;omenSet('hit');render()})()",900),('burn',"omenFall();render()",900)],
'oruun':[('lull',"S.c.rounds=2;godTurn();render()",1100),('bell',"S.c.omen=null;S.c.nextW=null;S.c.fires=[];S.c.hp=S.c.maxHp*0.7|0;phaseCheck();godTurn();render()",1100),('bellhit',"omenFall();render()",130),('bell2',"godTurn();render()",1000),('flood',"S.c.omen=null;S.c.nextW=null;S.c.fires=[];S.c.hp=S.c.maxHp*0.45|0;phaseCheck();godTurn();render()",1100),('floodhit',"omenFall();render()",130),('flood2',"godTurn();render()",900),('glass',"S.c.omen=null;S.c.nextW=null;S.c.fires=[];S.c.hp=S.c.maxHp*0.2|0;phaseCheck();godTurn();render()",1100),('glass2',"omenFall();godTurn();render()",1000),('both',"S.c.omen=null;S.c.nextW=null;S.c.fires=[];S.c.g4=1;S.c.gt=99;godTurn();render()",1100)]}
async def main():
    W=[];os.makedirs('look',exist_ok=True)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=g['CHROME'],args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--allow-file-access-from-files'])
        for i,n in enumerate(sys.argv[1:] or A):
            cx=await b.new_context(viewport={'width':390,'height':800},device_scale_factor=2,has_touch=True,is_mobile=True);pg=await cx.new_page()
            pg.on('pageerror',lambda e:print('ERR',n,str(e)[:300]));pg.on('requestfailed',lambda r:print('MISSING',n,r.url[-60:]) if r.url.startswith('file:') else None)
            await pg.goto('file://'+g['local'](D+'/index.html'));await pg.wait_for_function("typeof S!=='undefined'");await pg.evaluate('window.NOINTRO=1');await pg.wait_for_timeout(700)
            await pg.evaluate(g['SETUP'].replace("'warrior'","'%s'"%['ranger','warrior','mage'][i%3])+g['TIPS']+"S.maxHp=S.hp=200;(()=>{const id=Object.keys(NODES).find(i=>NODES[i].enemy==='%s');S.L=NODES[id].L;S.scene=+id;S.screen='scene';render();act('fight')})()"%n)
            await pg.wait_for_timeout(3000)
            for k,js,w in A.get(n,[]):
                try:await pg.evaluate("busy=false;"+js)
                except Exception as e:print('JS',n,k,str(e)[:300])
                await pg.wait_for_timeout(w)
                f=f'look/b_{n}_{k}.png';await pg.screenshot(path=f);W.append(f)
                print(n,k,await pg.evaluate("[S.c&&JSON.stringify(S.c.omen),[...document.querySelectorAll('.chip,.chips span')].map(x=>x.innerText).join('|').slice(0,160),Math.max(...[...document.querySelectorAll('.grid button')].map(b=>Math.round(b.getBoundingClientRect().bottom)))]"))
            await cx.close()
        await b.close()
    s=Image.new('RGB',(6*400,-(-len(W)//6)*800),(16,12,10))
    for i,f in enumerate(W):s.paste(Image.open(f).convert('RGB').resize((390,800),Image.LANCZOS),((i%6)*400,(i//6)*800))
    s.save('look/bossmoves.png')
asyncio.run(main())
