"""The four quiet places (v0.69), played by rule in a phone-sized page: python3 placecheck.py [--shots]. About 20 s; --shots also takes pictures into look/."""
import asyncio,os,sys
from playwright.async_api import async_playwright
D=os.path.dirname(os.path.abspath(__file__))
g={'__file__':D+'/pxshot.py','__name__':'px'};exec(open(D+'/pxshot.py').read().rsplit('asyncio.run(main())',1)[0],g)
SHOTS='--shots' in sys.argv;BAD=[]
U=g['SETUP']+g['TIPS']+"S.c=null;S.L='s';S.screen='map';S.flags.finds={};S.flags.pl={};S.seen.s='1'.repeat(W*HH);S.hp=S.maxHp;S.mobs.forEach(m=>{if(Math.abs(m.c)>90)m.alive=false});"
T={
'pinefall':"""(()=>{%s S.flags.finds.ledge=1;S.stir=30;S.px=14;S.pz=-4;S.prev=[14,-4];const o=[];S.turn=30;o.push(canListen());S.turn=40;busy=false;tapTile(13,-4);o.push(S.notice.title);act('ok');S.screen='map';S.turn=40;act('wait');o.push(S.ev&&S.ev.key);act('choose',1);act('ok');S.screen='map';S.turn=40;S.flags.pl.stay=0;S.stir=30;const n=nightRise(),h=hearth();act('wait');act('choose',0);o.push(hour(),S.stir===30-n-h,n>0,S.notice.title);act('ok');S.screen='map';S.turn=64;S.px=14;S.pz=-4;o.push(canListen(),night());return o;})()""",
'landing':"""(()=>{%s const o=[];S.flags.finds.landing=10;S.turn=15;S.px=-13;S.pz=15;o.push(scarfOut());S.turn=22;o.push(scarfOut());step(-12,15,true);o.push(S.ev&&S.ev.key);act('choose',0);act('ok');S.screen='map';o.push(!!plGet().got,scarfOut());S.px=16;S.pz=27;talkTo('bram');o.push(S.ev&&S.ev.key);act('choose',1);act('ok');S.screen='map';talkTo('bram');o.push(S.screen);S.screen='map';S.px=-13;S.pz=15;step(-12,15,true);o.push(S.notice&&S.notice.title,plGet().scarf,scarfOut());act('ok');S.screen='map';S.turn=38+2;o.push(wetSteps());S.turn=29;o.push(wetSteps());S.turn=48;o.push(wetSteps());return o;})()""",
'landing2':"""(()=>{%s S.flags.finds.landing=1;S.flags.pl={got:5};S.turn=40;talkTo('bram');act('choose',0);const o=[plGet().scarf,scarfOut(),wetSteps(),S.notice.title];S.notice=null;S.end='win';S.screen='ending';o.push(V.ending().includes('red scarf'));S.end=null;S.screen='map';return o;})()""",
'court':"""(()=>{%s const o=[];S.flags.finds.court=1;S.turn=30;S.cleared={};S.px=44;S.pz=8;step(44,8,true);o.push(S.screen);tapTile(45,7);o.push(S.notice.body.includes('dry'));act('ok');S.screen='map';SEALS.slice(0,5).forEach(i=>S.cleared[i]=true);step(44,8,true);o.push(S.notice&&(S.notice.body.match(/<p><i>/g)||[]).length);act('ok');S.screen='map';step(44,8,true);o.push(S.screen);S.screen='map';tapTile(45,7);o.push((S.notice.body.match(/<p><i>/g)||[]).length,cupsNew().length);act('ok');S.screen='map';SEALS.forEach(i=>S.cleared[i]=true);for(let k=0;k<4;k++){tapTile(45,7);act('ok');S.screen='map';}o.push(cupsNew().length,foundIt('twelve'));return o;})()""",
'spring':"""(()=>{%s const o=[];S.flags.finds.spring=1;S.turn=30;S.px=13;S.pz=37;S.hp=S.maxHp-20;S.stir=10;o.push(springAt().includes('+15'));S.turn=40;S.hp=S.maxHp-20;o.push(springAt());step(13,37,true);o.push(S.ev&&S.ev.key,EVENTS.springnight.opts[1].label);act('choose',0);o.push(S.notice.body.includes('walking'),S.maxHp-S.hp);act('ok');S.screen='map';S.turn=64;S.stir=50;tapTile(13,36);act('choose',1);o.push(S.maxHp-S.hp);act('ok');S.screen='map';S.stir=90;tapTile(13,36);act('choose',0);o.push(S.notice.body.slice(0,18));act('ok');S.screen='map';S.stir=10;S.turn=30;tapTile(13,36);o.push(S.notice.title);act('ok');S.screen='map';return o;})()""",
'before':"""(()=>{%s const o=[];S.px=44;S.pz=9;o.push(placeTap('s',45,7),placeTap('s',-11,15),placeTap('s',13,-4));return o;})()"""}
W_={'pinefall':lambda r:r==[False,'Behind the water','listen',7,True,True,'Behind the water',False,True],
'landing':lambda r:r==[False,True,'scarf',True,False,'bramscarf','person','A double knot','post',True,1,0,0.5] or r[:11]==[False,True,'scarf',True,False,'bramscarf','person','A double knot','post',True,1],
'landing2':lambda r:r==['bram',False,0,'Old Bram',True],'court':lambda r:r[1:]==[True,3,'map',2,0,0,True],
'spring':lambda r:r==[True,'','springnight','Leave it be',True,20,5,'There is something','Orchard Spring'],'before':lambda r:r==['','','']}
VIEW=[('pine',"S.flags.finds.ledge=1;S.turn=34;S.px=14;S.pz=-5"),('room',"S.flags.finds.ledge=1;S.turn=40;S.px=14;S.pz=-4;render();tapTile(13,-4)"),('listen',"S.flags.finds.ledge=1;S.turn=40;S.px=14;S.pz=-4;render();act('wait')"),('nothing',"S.flags.finds.ledge=1;S.turn=40;S.px=14;S.pz=-4;render();act('wait');act('choose',0)"),('land_day',"S.flags.finds.landing=1;S.turn=30;S.px=-12;S.pz=14"),('land_night',"S.flags.finds.landing=1;S.turn=43;S.px=-10;S.pz=14"),('bram',"S.flags.finds.landing=1;S.flags.pl={got:5};S.turn=30;S.px=16;S.pz=27;render();talkTo('bram')"),
 ('court',"S.flags.finds.court=1;SEALS.slice(0,7).forEach(i=>S.cleared[i]=true);S.turn=30;S.px=44;S.pz=10"),('court_n',"S.flags.finds.court=1;SEALS.forEach(i=>S.cleared[i]=true);S.turn=43;S.px=44;S.pz=10"),('cups',"S.flags.finds.court=1;SEALS.slice(0,7).forEach(i=>S.cleared[i]=true);S.turn=30;S.px=44;S.pz=8;render();tapTile(45,7)"),
 ('spring0',"S.flags.finds.spring=1;S.turn=43;S.stir=10;S.px=13;S.pz=37"),('spring1',"S.flags.finds.spring=1;S.turn=43;S.stir=50;S.px=13;S.pz=37"),('springask',"S.flags.finds.spring=1;S.turn=43;S.stir=10;S.px=13;S.pz=37;render();tapTile(13,36)"),('spring2',"S.flags.finds.spring=1;S.turn=43;S.stir=90;S.px=13;S.pz=37")]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=g['CHROME'],args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--allow-file-access-from-files'])
        cx=await b.new_context(viewport={'width':390,'height':800},device_scale_factor=1);pg=await cx.new_page();pg.on('pageerror',lambda e:BAD.append('script error '+str(e)[:300]))
        await pg.goto('file://'+g['local'](D+'/index.html'));await pg.wait_for_function("typeof S!=='undefined'");await pg.evaluate('window.NOINTRO=1');await pg.wait_for_timeout(900)
        await pg.evaluate('window.NOFX=1')
        for n,js in T.items():
            try:r=await pg.evaluate(js%U)
            except Exception as e:BAD.append(n+': '+str(e)[:300]);continue
            print(n,r)
            if not W_[n](r):BAD.append(n+' is not as it should be')
        await pg.evaluate('window.NOFX=0')
        for n,js in VIEW:
            await pg.evaluate("busy=false;"+U+"S.cleared={};"+js+";if(S.screen==='map')S.prev=[S.px,S.pz];render()");await pg.wait_for_timeout(1300)
            low=await pg.evaluate("S.screen==='map'?0:Math.max(...[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>Math.round(b.getBoundingClientRect().bottom)))")
            if low>800:BAD.append(f'{n}: a button ends at {low}')
            if SHOTS:os.makedirs('look',exist_ok=True);await pg.screenshot(path=f'look/p_{n}.png')
        await b.close()
    print('\n'.join('FAIL '+x for x in BAD) or 'PLACES PASS');sys.exit(1 if BAD else 0)
asyncio.run(main())
