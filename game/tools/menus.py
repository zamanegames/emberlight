# every menu screen at 390x800 with a mid-game save; prints height, words and buttons. Usage: python3 menus.py [outname]
import asyncio,os,sys
os.makedirs('look',exist_ok=True)
from playwright.async_api import async_playwright
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));O=sys.argv[1] if len(sys.argv)>1 else 'menus'
g={'__file__':D+'/pxshot.py','__name__':'px'};exec(open(D+'/pxshot.py').read().rsplit('asyncio.run(main())',1)[0],g)
MID="""S.lvl=7;S.maxHp=80;S.hp=61;S.gold=140;S.potions=3;S.turn=60;[1,2,6].forEach(i=>S.cleared[i]=true);['veil','undertow','kindle'].forEach(p=>{if(!S.powers.includes(p))S.powers.push(p)});S.equip=['veil','undertow','kindle'];S.mats=Object.assign(S.mats||{},{dust:4,jelly:3,grit:2});S.stir=34;S.prov=60;S.salv=50;S.quests.moths&&(S.quests.moths.st=1);S.L='s';S.px=16;S.pz=26;"""
SCR=[('map',"S.screen='map';render()"),('village',"S.screen='map';enter(0);render()"),('smith',"act('smith')"),('sgear',"act('mtab','shop:gear');act('mopen',document.querySelector('.mrow').dataset.v)"),('still',"act('village');act('still')"),('hearth',"S.screen='map';enter(0);S.bld.forge=1;S.vsel='b:tower';render()"),('forge',"S.bld.forge=1;act('mtab','shop:forge');S.screen='smith';render()"),('board',"act('village');act('quests')"),('gifts',"S.screen='map';render();act('gifts')"),('kgear',"['r_grey','lampcoat','dustcloak','runemail'].forEach(k=>{if(!S.items.includes(k))S.items.push(k)});act('mtab','kit:gear');act('mopen','g:'+S.items[0])"),('kskill',"act('mtab','kit:skill');act('mopen','p:veil')"),('kyou',"act('mtab','kit:you')"),('talents',"act('talents')"),('quests',"S.screen='map';render();act('quests')"),('jopen',"act('jsec','q:moths')"),('stir',"act('jsec','stir')"),('beasts',"S.best={mothling:{slash:'w'},bogspawn:{slash:'r'}};act('jsec','beasts')"),('seals',"S.screen='map';render();act('seals')"),('scene',"S.L='s';S.scene=3;S.screen='scene';render()"),('person',"S.screen='map';talkTo('hild');render()")]
async def main():
    W=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=g['CHROME'],args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--allow-file-access-from-files'])
        cx=await b.new_context(viewport={'width':390,'height':800},device_scale_factor=2,has_touch=True,is_mobile=True);pg=await cx.new_page();pg.on('pageerror',lambda e:print('ERR',str(e)[:200]))
        await pg.goto('file://'+g['local'](D+'/index.html'));await pg.wait_for_function("typeof S!=='undefined'");await pg.evaluate('window.NOINTRO=1');await pg.wait_for_timeout(700)
        await pg.evaluate(g['SETUP']+g['TIPS']+MID)
        for n,js in SCR:
            try:await pg.evaluate("busy=false;try{closeInfo&&closeInfo()}catch(e){};"+js)
            except Exception as e:print('JS',n,str(e)[:160]);continue
            await pg.wait_for_timeout(500);f=f'look/{O}_{n}.png'
            print(n,await pg.evaluate("[S.screen,document.documentElement.scrollHeight,document.body.innerText.split(/\\s+/).length,[...document.querySelectorAll('button')].filter(b=>b.offsetParent).length]"))
            await pg.screenshot(path=f,full_page=True);W.append(f)
        await b.close()
    ims=[Image.open(f).convert('RGB') for f in W];ims=[i.resize((330,int(i.height*330/i.width)),Image.LANCZOS) for i in ims]
    H=min(1900,max(i.height for i in ims));c=7;s=Image.new('RGB',(c*340,-(-len(ims)//c)*(H+10)),(70,20,60))
    for k,i in enumerate(ims):s.paste(i.crop((0,0,330,min(H,i.height))),(k%c*340,k//c*(H+10)))
    s.save(f'look/{O}.png')
asyncio.run(main())
