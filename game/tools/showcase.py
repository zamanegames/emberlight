"""Fresh pictures for the README, all from the version in this folder: python3 showcase.py OUTDIR"""
import asyncio,os,sys
from playwright.async_api import async_playwright
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True)
g={'__file__':D+'/pxshot.py','__name__':'px'};exec(open(D+'/pxshot.py').read().rsplit('asyncio.run(main())',1)[0],g)
U=g['SETUP']+g['TIPS']+"S.c=null;S.L='s';S.seen.s='1'.repeat(W*HH);S.seen.d='1'.repeat(W*HH);"
def at(c,r,t,x=''):return U+x+f"S.px={c};S.pz={r};S.prev=[{c},{r}];S.turn={t};refreshDream();S.screen='map';render()"
def boss(k,cls):return U.replace("'warrior'","'%s'"%cls)+"S.maxHp=S.hp=90;(()=>{const id=Object.keys(NODES).find(i=>NODES[i].enemy==='%s');S.L=NODES[id].L;S.scene=+id;S.screen='scene';render();act('fight')})()"%k
SETS={
'1-game':[('title',"S.screen='title';render()",2500),('village',g['SC']['vdusk'][0],2600),('vessa',boss('vessa','ranger'),4200),('oruun',boss('oruun','mage'),4500)],
'2-quiet-places':[('pine',at(14,-5,34,"S.flags.finds={ledge:1};"),2200),('room',at(14,-4,40,"S.flags.finds={ledge:1};")+";tapTile(13,-4)",900),('landing',at(-10,14,43,"S.flags.finds={landing:1};"),2200),('court',at(44,10,43,"S.flags.finds={court:1};SEALS.slice(0,9).forEach(i=>S.cleared[i]=true);"),2200),('spring',at(13,37,43,"S.flags.finds={spring:1};S.stir=50;"),2200)],
'3-demigods':[(k,boss(k,c),4200) for k,c in (('hob','warrior'),('brakka','mage'),('skarn','ranger'),('silk','warrior'),('nhal','mage'))],
'4-valley':[('green',at(16,27,30),2300),('chapel',at(5,8,30),2300),('gate',at(16,13,43,"S.lit={0:true,1:true};"),2300),('orchard',at(5,24,34),2300),('deep',U+"S.L='d';S.px=16;S.pz=18;S.prev=[16,18];S.turn=30;S.screen='map';render()",2300)]}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=g['CHROME'],args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--allow-file-access-from-files'])
        for n,L in SETS.items():
            I=[]
            for k,js,w in L:
                cx=await b.new_context(viewport={'width':390,'height':800},device_scale_factor=2);pg=await cx.new_page();pg.on('pageerror',lambda e:print('ERR',k,str(e)[:200]))
                await pg.goto('file://'+g['local'](D+'/index.html'));await pg.wait_for_function("typeof S!=='undefined'");await pg.evaluate('window.NOINTRO=1');await pg.wait_for_timeout(900)
                if k!='title':await pg.evaluate(js)
                await pg.wait_for_timeout(w);await pg.screenshot(path='/tmp/s.png');I.append(Image.open('/tmp/s.png').convert('RGB').resize((390,800),Image.LANCZOS));await cx.close()
            s=Image.new('RGB',(len(I)*404-14,800),(13,12,11))
            for i,m in enumerate(I):s.paste(m,(i*404,0))
            s.save(f'{OUT}/{n}.png');print(n,s.size)
        await b.close()
asyncio.run(main())
