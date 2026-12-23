# Play Vessa, Hob and Cinder to the end as each class at 390x800; record the lowest fight button every turn.
# v0.64: python3 arena50.py DIR OUT [bosses,comma,separated] [max turns]: check.sh full plays Cinder and the Twin 10 turns each class and fails on any button below 800 px.
import asyncio,os,sys,types,json
from playwright.async_api import async_playwright
D=os.path.abspath(sys.argv[1]);OUT=os.path.abspath(sys.argv[2]);BOSSES=sys.argv[3].split(',') if len(sys.argv)>3 else ['vessa','hob','cinder'];MAXT=int(sys.argv[4]) if len(sys.argv)>4 else 70
P=types.SimpleNamespace(**(lambda n:(exec(open(D+'/pxshot.py').read().rsplit('asyncio.run(main())',1)[0],n),n)[1])({'__file__':D+'/pxshot.py','__name__':'pxshot'}))
PICK="""(()=>{const c=S.c;if(!c)return 'none';if(S.hp<S.maxHp*.35&&S.potions>0)return 'potion';
 if(S.cls==='ranger'&&typeof pinOk==='function'&&pinOk()&&!canHit('strike')&&dist()>=2)return 'pin';
 if(S.cls==='warrior'&&heavyOk()&&!canHit('strike'))return 'heavy';
 if(!canHit('strike')||approachTile('strike')>=0)return 'strike';return 'guard';})()"""
async def main():
    os.makedirs(OUT,exist_ok=True);res=[];errs=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--allow-file-access-from-files'])
        for cls in ['warrior','ranger','mage']:
            for boss in BOSSES:
                cx=await b.new_context(viewport={'width':390,'height':800},has_touch=True,is_mobile=True);pg=await cx.new_page()
                pg.on('pageerror',lambda e:errs.append(cls+' '+boss+': '+str(e)[:160]))
                await pg.goto('file://'+P.local(D+'/index.html'));await pg.wait_for_function("typeof S!=='undefined'",timeout=20000);await pg.evaluate('window.NOINTRO=1');await pg.wait_for_timeout(400)
                await pg.evaluate(P.SETUP.replace("'warrior'","'%s'"%cls)+P.TIPS+"S.lvl=4;S.maxHp+=24;S.hp=S.maxHp;S.potions=4;S.L='s';S.scene=NODES.findIndex(n=>n.enemy==='%s');S.screen='scene';render();act('fight')"%boss)
                worst=0;turns=0;who=''
                for t in range(MAXT):
                    await pg.wait_for_timeout(1700)
                    st=await pg.evaluate("[S.screen,[...document.querySelectorAll('main .grid button')].map(b=>[b.innerText.split('\\n')[0],Math.round(b.getBoundingClientRect().bottom)])]")
                    if st[0]!='combat':break
                    lo=max([y for _,y in st[1]] or [0])
                    if lo>worst:worst=lo;who=[n for n,y in st[1] if y==lo][0]
                    a=await pg.evaluate(PICK);await pg.evaluate(f"act('{a}')");turns+=1
                    if t==3:await pg.screenshot(path=f'{OUT}/{cls}_{boss}.png')
                end=await pg.evaluate("[S.screen,S.notice&&S.notice.title,S.hp,S.maxHp]")
                res.append((cls,boss,turns,worst,who,end));print(cls,boss,'turns',turns,'lowest button',worst,who,'end',end,flush=True)
                await cx.close()
        await b.close()
    W=max(r[3] for r in res);print('ERRORS',errs or 'none');print('WORST',W);print('FIGHTTHRU',('FAIL' if W>800 or errs else 'PASS'),W)
asyncio.run(main())
