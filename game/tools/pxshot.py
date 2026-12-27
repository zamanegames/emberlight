# visuals live (22 Dec): screenshots of the pixel-art view. Usage: python3 pxshot.py OUTDIR [scene ...]
import asyncio,os,sys
from playwright.async_api import async_playwright
D=os.path.dirname(os.path.abspath(__file__))
# scene setups (copied from the v0.37 capture script, so this file stands alone)
CHROME=next((p for p in ['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'] if os.path.exists(p)),None)
SETUP="act('title');act('new');if(typeof LOOK!=='undefined'){S.name='Ysa';S.look={sex:'f',skin:3,hair:2};}act('pick','warrior');act('ok');act('ok');S.flags.styleok=true;"
FIGHT=SETUP+"S.L='s';S.px=16;S.pz=27;S.prev=[16,27];S.hp=S.maxHp;reveal();const i=S.mobs.findIndex(m=>m.k==='mothling'&&m.L==='s');S.mobs[i].alive=true;S.mobs[i].tr='';S.mobs[i].c=20;S.mobs[i].r=27;startFight('mothling',-1,i);if(typeof FEAT!=='undefined'){S.c.feat=[{k:'coals',c:18,r:26},{k:'rock',c:17,r:28},{k:'shard',c:18,r:28}];S.c.tip=undefined;}render()"
VIL=SETUP+"S.lvl=6;S.bld={wall:1,tower:2,granary:1};S.prov=90;S.salv=60;S.homes=4;[1,2,3,4,6].forEach(i=>S.cleared[i]=true);S.relics={vessa:true,hob:true,brakka:true,aldous:true,cinder:true};S.marks={vessa:true,hob:true,brakka:true,aldous:true};if(typeof postGuards!=='undefined')postGuards();S.L='s';S.px=16;S.pz=27;S.prev=[16,27];S.seen.s='1'.repeat(W*HH);for(const k in TIPS)S.flags['tip_'+k]=1;"
NIGHT="S.turn=15;S.L='s';S.seen.s='1'.repeat(W*HH);for(const k in TIPS)S.flags['tip_'+k]=1;"
MOTH=SETUP+"S.style='melee';S.hp=S.maxHp;const i=S.mobs.findIndex(m=>m.k==='mothling'&&m.L==='s');const m=S.mobs[i];m.alive=true;m.tr='';S.L='s';S.px=m.c-2;S.pz=m.r;S.prev=[S.px,S.pz];reveal();startFight('mothling',-1,i);S.c.tip='';S.c.feat=[];render()"
def local(src):
    h=open(src).read().replace('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','file://'+D+'/node_modules/three/build/three.min.js')
    out=os.path.dirname(os.path.abspath(src))+'/_cap_'+os.path.basename(src);open(out,'w').write(h);return out # v0.35: beside its own game.js
TIPS="for(const k in TIPS)S.flags['tip_'+k]=1;"
SC={
 'village':(VIL+TIPS+"S.turn=4;S.px=VILLAGE[0];S.pz=VILLAGE[1]+1;S.prev=[S.px,S.pz];S.seen.s='1'.repeat(W*HH);reveal();S.screen='map';render()",2500),
 'vdusk':(VIL+TIPS+"S.turn=13;S.lit={};BEACONS.forEach((b,i)=>S.lit[i]=1);S.px=VILLAGE[0];S.pz=VILLAGE[1]+1;S.prev=[S.px,S.pz];S.seen.s='1'.repeat(W*HH);reveal();S.screen='map';render()",2500),
 'vnight':(VIL+TIPS+"S.turn=15;S.lit={};BEACONS.forEach((b,i)=>S.lit[i]=1);S.px=VILLAGE[0];S.pz=VILLAGE[1]+1;S.prev=[S.px,S.pz];S.seen.s='1'.repeat(W*HH);reveal();S.screen='map';render()",2500),
 'heroes':(SETUP+TIPS+"S.turn=4;S.L='s';S.px=VILLAGE[0];S.pz=VILLAGE[1]+1;S.prev=[S.px,S.pz];S.seen.s='1'.repeat(W*HH);reveal();S.screen='map';render()",1500),
 'ranger_f':(SETUP.replace("'warrior'","'ranger'")+TIPS+"S.turn=4;S.L='s';S.px=VILLAGE[0];S.pz=VILLAGE[1]+1;S.prev=[S.px,S.pz];S.seen.s='1'.repeat(W*HH);reveal();S.screen='map';render()",1500),
 'mage_m':(SETUP.replace("'warrior'","'mage'").replace("sex:'f'","sex:'m'")+TIPS+"S.turn=4;S.L='s';S.px=VILLAGE[0];S.pz=VILLAGE[1]+1;S.prev=[S.px,S.pz];S.seen.s='1'.repeat(W*HH);reveal();S.screen='map';render()",1500),
 'rangerfight':(FIGHT.replace("'warrior'","'ranger'"),2500),
 'dusk':(SETUP+TIPS+"S.turn=10;S.L='s';S.px=16;S.pz=16;S.prev=[16,16];S.seen.s='1'.repeat(W*HH);reveal();S.screen='map';render()",2500),
 'night':(SETUP+NIGHT+"S.px=8;S.pz=16;S.prev=[8,16];reveal();S.screen='map';render()",2500),
 'start':(SETUP+TIPS+"S.screen='map';render()",2500),
 'fight':(FIGHT,2500),
 'moth':(MOTH,2500),
}
async def main():
    out=sys.argv[1];os.makedirs(out,exist_ok=True);names=sys.argv[2:] or list(SC)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--allow-file-access-from-files'])
        cx=await b.new_context(viewport={'width':390,'height':800},device_scale_factor=2,has_touch=True,is_mobile=True);pg=await cx.new_page()
        pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await pg.goto('file://'+local(D+'/index.html'));await pg.evaluate('window.NOINTRO=1');await pg.wait_for_timeout(900)
        for n in names:
            js,w=SC[n]
            try:await pg.evaluate(js)
            except Exception as e:print(n,'js error',str(e)[:200])
            await pg.wait_for_timeout(w);await pg.screenshot(path=f'{out}/{n}.png')
            print(n,await pg.evaluate("[S.screen,S.L,document.getElementById('px').style.display,light()]"))
        await b.close()
asyncio.run(main())
