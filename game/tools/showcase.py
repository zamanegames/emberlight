"""Fresh pictures for the README, all from the version in this folder: python3 showcase.py OUTDIR [set ...]"""
import asyncio,os,sys
from playwright.async_api import async_playwright
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True)
g={'__file__':D+'/pxshot.py','__name__':'px'};exec(open(D+'/pxshot.py').read().rsplit('asyncio.run(main())',1)[0],g)
ALL="S.c=null;S.L='s';S.seen.s='1'.repeat(W*HH);S.seen.d='1'.repeat(W*HH);Object.keys(LANDS).forEach(k=>S.seen[k]='1'.repeat(6000));"
U=g['SETUP']+g['TIPS']+ALL
MV="S.lvl=9;S.tp=60;(tpath('%s')||[]).forEach(x=>learn(x));S.mv='%s';S.tp=2;S.maxHp=S.hp=90;S.weapons=['axe','bow','wand'];S.wield={melee:'axe',ranged:'bow',magic:'wand'};S.gold=140;S.style='%s';"
LOOK={'rogue':('warrior',MV%('guilek0','guile','melee')),'battlemage':('mage',MV%('wrathk0','wrath','melee')),'sentinel':('ranger',MV%('vigilk0','vigil','ranged')),
 'warrior':('warrior',"S.maxHp=S.hp=90;S.tp=0;"),'ranger':('ranger',"S.maxHp=S.hp=90;S.tp=0;"),'mage':('mage',"S.maxHp=S.hp=90;S.tp=0;")}
def who(k,sex='f'):c,x=LOOK[k];return U.replace("'warrior'","'%s'"%c).replace("sex:'f'","sex:'%s'"%sex)+x
def at(c,r,t,x='',w='warrior',s='f',L='s'):return who(w,s)+x+f"S.L='{L}';S.px={c};S.pz={r};S.prev=[{c},{r}];S.turn={t};refreshDream();S.screen='map';render()"
def boss(k,w,s='f',x=''):return who(w,s)+"(()=>{const id=Object.keys(NODES).find(i=>NODES[i].enemy==='%s');S.L=NODES[id].L;S.scene=+id;S.screen='scene';render();act('fight');%s})()"%(k,x)
def vil(t,h,b,c):return g['VIL']+g['TIPS']+ALL+"S.homes=%d;S.bld=%s;S.turn=%d;BEACONS.forEach((b,i)=>S.lit[i]=1);S.px=VILLAGE[0]+1;S.pz=VILLAGE[1]+1;S.prev=[S.px,S.pz];S.screen='map';render()"%(h,b,t)
B0='{wall:0,tower:0,granary:0,hall:0,forge:0}';B1='{wall:1,tower:1,granary:1,hall:0,forge:0}';B2='{wall:2,tower:2,granary:2,hall:1,forge:1}'
M=who('rogue')+"S.homes=5;S.bld="+B2+";S.prov=60;S.salv=50;S.relics={vessa:true,hob:true,brakka:true};SEALS.slice(0,4).forEach(i=>S.cleared[i]=true);S.back='village';"
FULL=(0,0,390,800);TOP=(0,31,390,318)
ORDER=['vessa','hob','cinder','corve','aldous','silk','skarn','rust','brakka','twin','gorm','nhal'];WHO=['rogue','warrior','sentinel','mage','battlemage','ranger']
SETS={ # name: (columns, crop, [(key, setup, wait)])
'game':(5,FULL,[('title',"S.screen='title';render()",2500),('village',vil(4,8,B2,0),2600),('glass',at(16,1,4,'','sentinel','m','L_nhal'),2600),('tree',who('battlemage')+"S.back='map';S.tp=3;act('gifts');act('talents');treeTap('fly:1')",2600),('fight',boss('brakka','battlemage'),4500)]),
'emberfall':(4,FULL,[('start',vil(4,0,B0,0),2600),('half',vil(4,4,B1,0),2600),('full',vil(4,8,B2,0),2600),('night',vil(15,8,B2,0),2600)]),
'demigods':(4,TOP,[(k,boss(k,WHO[i%6],'fm'[i//6%2]),4500) for i,k in enumerate(ORDER)]),
'oruun':(4,FULL,[('s%d'%n,boss('oruun',w,'f',"S.c.phase=%d;S.c.hp=Math.round(S.c.maxHp*%s);"%(n,h))+";render()",4500) for n,h,w in ((1,'1','rogue'),(2,'.7','battlemage'),(3,'.45','sentinel'),(4,'.2','mage'))]),
'quiet-places':(5,FULL,[('pine',at(14,-5,34,"S.flags.finds={ledge:1};"),6000),('room',at(14,-4,40,"S.flags.finds={ledge:1};")+";tapTile(13,-4)",900),('landing',at(-10,14,43,"S.flags.finds={landing:1};",'ranger'),7000),('court',at(44,10,43,"S.flags.finds={court:1};SEALS.slice(0,9).forEach(i=>S.cleared[i]=true);",'mage'),7000),('spring',at(13,37,43,"S.flags.finds={spring:1};S.stir=50;",'sentinel'),7000)]),
'menus':(5,FULL,[('village',M+"S.screen='village';render()",1200),('smith',M+"S.screen='smith';render()",1200),('kit',M+"S.back='map';S.mt={kit:'you'};S.screen='gifts';render()",1200),('journal',M+"S.back='map';S.screen='quests';render()",1200),('seals',M+"S.back='map';S.screen='seals';render()",1200)]),
}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=g['CHROME'],args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--allow-file-access-from-files'])
        for n,(cols,crop,L) in SETS.items():
            if sys.argv[2:] and n not in sys.argv[2:]:continue
            I=[]
            for k,js,w in L:
                cx=await b.new_context(viewport={'width':390,'height':800},device_scale_factor=2);pg=await cx.new_page();pg.on('pageerror',lambda e:print('ERR',n,k,str(e)[:200]))
                await pg.goto('file://'+g['local'](D+'/index.html'));await pg.wait_for_function("typeof S!=='undefined'");await pg.evaluate('window.NOINTRO=1');await pg.wait_for_timeout(900)
                try:await pg.evaluate(js)
                except Exception as e:print('FAIL',n,k,str(e)[:300])
                await pg.wait_for_timeout(w);await pg.screenshot(path='/tmp/s.png');I.append(Image.open('/tmp/s.png').convert('RGB').resize((390,800),Image.LANCZOS).crop(crop));await cx.close()
            w,h=I[0].size;rows=(len(I)+cols-1)//cols;s=Image.new('RGB',(cols*(w+14)-14,rows*(h+14)-14),(13,12,11))
            for i,m in enumerate(I):s.paste(m,(i%cols*(w+14),i//cols*(h+14)))
            s.save(f'{OUT}/{n}.png');print(n,s.size,flush=True)
        await b.close()
    os.path.exists(D+'/_cap_index.html') and os.remove(D+'/_cap_index.html')
asyncio.run(main())
