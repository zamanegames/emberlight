#!/usr/bin/env python3
"""Drops new art into the game without touching game code.
  python3 dropart.py DELIVERY          check a delivery (a folder with manifest.json and PNGs, or ChatGPT's single JSON file with base64), nothing changes
  python3 dropart.py DELIVERY --apply  check, then copy the drawings to px/slots/ and write art-list.js. Nothing is applied if one file fails.
  python3 dropart.py --slots           every slot, the exact size it needs, and whether it is ours already or still stand-in (the list for ChatGPT)
  python3 dropart.py --remove SLOT     take a drawing out again: the one before it comes back
Every asset in the manifest needs "slot" and "name" (the PNG). Optional: "sha256", "cell" (frame size), "frame_ms", "show" (width on screen), "hands"
(hero sheets: [row][frame] = [x, y, 1 if the weapon is behind the body]). An asset without a slot is reported and left for a person."""
import sys,os,json,re,hashlib,base64,io,subprocess,shutil
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))+'/'
LIST=D+'art-list.js'
def current():
    m=re.search(r'window\.ART_LIST=(\[.*\]);',open(LIST).read(),re.S);t=re.sub(r',\s*\]$',']',m.group(1));return json.loads(t)
def write(L):
    head=open(LIST).read().split('window.ART_LIST=')[0]
    open(LIST,'w').write(head+'window.ART_LIST=[\n'+',\n'.join(json.dumps(e,separators=(',',':')) for e in sorted(L,key=lambda e:e['slot']))+'\n];\n')
def game():  # names come from the game itself, so a new boss, weapon or arena is known at once
    js="""const fs=require('fs');const el=()=>({innerHTML:'',style:{},classList:{add(){},remove(){},toggle(){}},firstElementChild:{},appendChild(){},getContext(){return {}}});
    global.document={getElementById:()=>el(),addEventListener(){},createElement(){throw 0}};global.window={NOFX:true,matchMedia:()=>({matches:false})};global.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
    const G=new Function(fs.readFileSync(process.argv[1],'utf8')+';return {EN,WPN,ARENAS}')();const a={};for(const k in G.ARENAS){if(['ring','hall','den'].includes(k))continue;const A=G.ARENAS[k];a[k]={w:A.rows[0].length,h:A.rows.length,f:[...new Set(A.feat.map(f=>f.k))]}}
    const foes={};for(const k in G.EN)foes[G.EN[k].spr||k]=foes[G.EN[k].spr||k]||G.EN[k].name||k;console.log(JSON.stringify({foes,wpn:Object.fromEntries(Object.entries(G.WPN).map(([k,w])=>[k,w.name])),arenas:a}))"""
    return json.loads(subprocess.check_output(['node','-e',js,D+'game.js']))
HERO={'walk':(576,256),'slash':(384,256),'shoot':(832,256),'spellcast':(448,256),'hurt':(384,64)}
FRAMES={'walk':9,'slash':6,'shoot':13,'spellcast':7}
def slots(G):
    S={}  # slot -> (what it is, size check, size in words)
    for k,n in G['foes'].items():
        for a in ('idle','attack','hurt'):S[f'foe/{k}/{a}']=(f'{n}: {a}',lambda w,h:h in(48,64,96,128) and w%h==0 and w//h>=2,'one row of square frames, 48, 64, 96 or 128 px; 4 frames usual')
    for c in ('warrior','ranger','mage'):
        for s in 'mf':
            for a,z in HERO.items():S[f'hero/{c}/{s}/{a}']=(f'{c} {"man" if s=="m" else "woman"}: {a}',lambda w,h,z=z:(w,h)==z,f'{z[0]}x{z[1]}, 64 px frames, rows up, left, down, right'+(' (one row)' if a=='hurt' else '; needs hands'))
    for p in ('bram','hild','pell','orrin','benna','watch','basket','farmhand'):
        for a,z in {'stand':(64,256),'idle':(256,256),'walk':(576,256)}.items():S[f'npc/{p}/{a}']=(f'villager {p}: {a}',lambda w,h,z=z:(w,h)==z,f'{z[0]}x{z[1]}, 64 px frames, rows up, left, down, right')
    for k,n in G['wpn'].items():
        S[f'weapon/{k}']=(f'{n}, in the hand',lambda w,h:w<=32 and h<=48,'one upright drawing, at most 32x48');S[f'weapon-icon/{k}']=(f'{n}, icon',lambda w,h:(w,h)==(32,32),'32x32')
    for k,a in G['arenas'].items():
        z=(a['w']*32,a['h']*32);S[f'arena/{k}/den']=(f'arena {k}: the painted floor and walls',lambda w,h,z=z:(w,h)==z,f'{z[0]}x{z[1]}, one plate over the map in arenas.js')
        S[f'arena/{k}/arch']=(f'arena {k}: arch over the north wall',lambda w,h:w%2==0 and w<=160 and h<=96,'64x64 usual')
        for f in a['f']:S[f'arena/{k}/{f}']=(f'arena {k}: {f}',lambda w,h:w%32==0 and h in(32,48,64),'strip of 32 px wide frames, 32, 48 or 64 px high')
    for s,h in {'corve/reeds-warn':32,'corve/reeds-burning':32,'corve/reeds-burnt':32,'twin/pillar-cracking':48,'twin/pillar-broken':48,'hob/pool-draining':32,'hob/pool-dry':32,'cinder/coal-hot':32}.items():
        S['arena/'+s]=(f'arena {s}: a change during the fight (px.js LOOKS)',lambda w,k,h=h:(w,k)==(128,h),f'128x{h}, four 32 px wide frames')
    for s in ('quiet-star','bell-shadow','dream-thorns','dream-water','glass-crack','ground-fire'):S['arena/oruun/'+s]=(f'floor of the last fight: {s} (px.js drawWeave, drawFeats)',lambda w,h:(w,h)==(128,32),'128x32, four 32x32 frames, loop')
    for s,z,t in (('dream-bolt',(256,128),'four 64x128 frames, foot at the bottom middle'),('dream-bell',(256,64),'four 64x64 frames, foot at the bottom middle')):S['fx/'+s]=(f'last fight, played once: {s} (px.js drawOnce)',lambda w,h,z=z:(w,h)==z,f'{z[0]}x{z[1]}, {t}')
    for i in ('stage1','stage2','stage3','stage4','hurt'):S[f'god/oruun/{i}']=(f'Oruun rising out of his lake: {i}',lambda w,h:(w,h)==(1280,256),'1280x256, four 320x256 frames, bottom edge = the waterline')
    S['icon-sheet']=('32 icons in one sheet (names: ICON_SHEET in art-load.js)',lambda w,h:(w,h)==(256,128),'256x128, 32x32 cells, 8 columns')
    return S
# any other drawing already in the game: art/<name>, b5/<name> ... b9/<name> (same name, same size) and icon/<sprite>
def known(slot,S):
    if slot in S:return S[slot]
    m=re.fullmatch(r'(art|b[5-9])/([a-z0-9-]+)',slot)
    if m:
        for suf in ('','-v0'+m[1][-1]):
            f=f'{D}px/{m[1]}/{m[2]}{suf}.png'
            if os.path.exists(f):z=Image.open(f).size;return ('replaces '+f[len(D):],lambda w,h:(w,h)==z,f'{z[0]}x{z[1]}, the same as now')
    if slot=='fx/pin':return ('the Ranger\'s pin in the ground at a pinned foe\'s feet (px.js pinMark)',lambda w,h:w<=32 and h<=32,'at most 32x32, the foot of the shaft at the bottom middle')
    if re.fullmatch(r'icon/[a-z0-9_]+',slot):return ('icon',lambda w,h:w==h and w in(32,64),'32x32 or 64x64')
def load(p):
    if os.path.isdir(p):
        mf=json.load(open(os.path.join(p,'manifest.json')));A=mf['assets'];A=A if isinstance(A,list) else [dict(v,name=v.get('name',k)) for k,v in A.items()]
        for a in A:
            f=os.path.join(p,os.path.basename(a.get('name','')));a['_png']=open(f,'rb').read() if os.path.isfile(f) else None
        return A
    if p.endswith('.html'): # ChatGPT's preview page holds the same list as: const data=[...]
        s=open(p,encoding='utf8').read();mf={'assets':json.JSONDecoder().raw_decode(s[s.index('const data=')+11:])[0]}
    else:mf=json.load(open(p))
    A=mf['assets'];A=A if isinstance(A,list) else [dict(v,name=v.get('name',k)) for k,v in A.items()]
    for a in A:
        b=next((a[k] for k in('base64','data','png_base64','content_base64','data_base64') if isinstance(a.get(k),str)),None);a['_png']=base64.b64decode(b.split(',')[-1]) if b else None
    return A
def check(a,S):
    e=[];w=[];slot=a.get('slot');k=known(slot,S)
    if not k:return ['no such slot (see --slots)'],w,None
    if not a['_png']:return ['the PNG is missing'],w,None
    if a.get('sha256') and hashlib.sha256(a['_png']).hexdigest()!=a['sha256']:e.append('checksum does not match: the file was damaged on the way')
    try:im=Image.open(io.BytesIO(a['_png']));im.load()
    except Exception:return e+['not a readable PNG'],w,None
    if im.format!='PNG':e.append('not a PNG')
    if not k[1](*im.size):e.append(f'is {im.size[0]}x{im.size[1]}, needs {k[2]}')
    r=im.convert('RGBA');px=[tuple(p) for p in __import__('numpy').asarray(r).reshape(-1,4).tolist()];n=len(px)
    if any(p[:3]==(255,0,255) and p[3]>0 for p in px):e.append('still has the magenta background')
    if not any(p[3] for p in px):e.append('is empty')
    soft=sum(0<p[3]<255 for p in px)/n
    if soft>.02:w.append(f'{soft:.0%} half-see-through pixels: edges may look soft')
    if slot.split('/')[0] in('foe','hero','npc','weapon','icon','god','icon-sheet') and all(p[3]==255 for p in px):e.append('has no transparent background')
    p=slot.split('/')
    if p[0]=='hero' and p[3]!='hurt':
        H=a.get('hands')
        if not H:e.append('needs "hands": where the weapon hand is in every frame')
        elif len(H)!=4 or any(len(x)!=FRAMES[p[3]] for x in H) or any(len(q)<2 or not(0<=q[0]<64 and 0<=q[1]<64) for x in H for q in x):e.append(f'"hands" must be 4 rows of {FRAMES[p[3]]} points inside the 64 px frame')
    if p[0]in('foe','god'):
        c=320 if p[0]=='god' else im.size[1]
        for i in range(im.size[0]//c):
            if not r.crop((i*c,0,i*c+c,im.size[1])).getbbox():e.append(f'frame {i+1} is empty')
    if p[0]in('foe','god'):
        q=r.load();W,H=r.size;f=0
        for y in range(1,H-1):
            for x in range(1,W-1):
                c=q[x,y]
                if c[3]>250 and min(c[:3])>150 and max(c[:3])-min(c[:3])<=16 and all(q[x+i,y+j][3]>250 and max(abs(q[x+i,y+j][k]-c[k]) for k in range(3))<=10 for i,j in((1,0),(-1,0),(0,1),(0,-1))):f+=1
        if f>W*H*.004:w.append(f'{f} flat pale pixels: look for leftover background (cleanmatte.py)')
    return e,w,im
def main():
    v=sys.argv[1:]
    if not v or v[0] in('-h','--help'):print(__doc__);return 0
    if v[0]=='--remove':
        L=current();K=[e for e in L if e['slot']!=v[1]]
        if len(K)==len(L):print('not in the list:',v[1]);return 1
        for e in L:
            if e['slot']==v[1] and os.path.exists(D+'px/slots/'+e['file']):os.remove(D+'px/slots/'+e['file'])
        write(K);print('removed',v[1]);return 0
    S=slots(game())
    if v[0]=='--slots':
        have={e['slot'] for e in current()};src=open(D+'art-load.js').read();mp=dict(re.findall(r"(\w+):'([a-z-]+)'",src));px=open(D+'px.js').read()
        def ours(s):
            p=s.split('/')
            if s in have:return True
            if p[0]=='foe':return {'idle':p[1] in mp or p[1] in('vessa','hob','cinder'),'attack':p[1] in('vessa','hob','cinder','mothling','bogspawn','stonekin','thornling','ghoul','silkling','stray')}.get(p[2] if p[2]!='hurt' else 'attack')
            if p[0]=='hero':return s.startswith('hero/warrior/m/')
            if p[0]=='npc':return True
            if p[0]=='weapon':return os.path.exists(f'{D}px/h_{p[1]}.png')
            if p[0]=='weapon-icon':return os.path.exists(f'{D}px/wi_{p[1]}.png')
            if p[0]=='arena':
                return os.path.exists(f'{D}px/b9/{p[1]}-{p[2]}.png') or (p[1] in('vessa','hob','cinder'))
        print('| Slot | What | Size | Now |\n|---|---|---|---|')
        for s,(d,_,z) in S.items():
            o=ours(s);print(f'| `{s}` | {d} | {z} | {"ours" if o else "**needed**"} |')
        return 0
    A=load(v[0]);bad=0;ok=[];left=[]
    seen=set()
    for a in A:
        if not a.get('slot'):left.append(a.get('name','?'));continue
        if a['slot'].startswith('fx/') and a.get('frame_width'):left.append(a['slot']+' (fight effect: fxatlas.py packs it)');continue
        e,w,im=check(a,S)
        if a['slot'] in seen:e.append('this slot appears twice')
        seen.add(a['slot'])
        print(('FAIL ' if e else 'ok   ')+a['slot']+' ('+a.get('name','?')+')'+''.join('\n       - '+x for x in e)+''.join('\n       ! '+x for x in w));bad+=bool(e)
        if not e:ok.append((a,im))
    if left:print(f'{len(left)} without a slot, left for a person:',', '.join(left))
    print(f'{len(ok)} fit, {bad} fail, {len(left)} without a slot')
    if bad or not ok:return 1 if bad or not left else 0
    if '--apply' not in v:print('Nothing changed. Add --apply to put them in.');return 0
    L={e['slot']:e for e in current()};os.makedirs(D+'px/slots',exist_ok=True)
    for a,im in ok:
        f=a['slot'].replace('/','--')+'.png';open(D+'px/slots/'+f,'wb').write(a['_png']);e={'slot':a['slot'],'file':f};p=a['slot'].split('/')
        if p[0]=='foe':e['cell']=im.size[1]
        ms=a.get('frame_ms',a.get('ms'))
        if ms and p[0] in('foe','arena','fx'):e['ms']=ms
        for q in('show','hands'):
            if a.get(q):e[q]=a[q]
        L[a['slot']]=e
    write(list(L.values()));print(f'Applied {len(ok)}. Now: python3 build.py && bash check.sh quick, and look at views.png.');return 0
sys.exit(main())
