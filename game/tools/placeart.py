#!/usr/bin/env python3
"""Puts batch 17 (the four quiet places) into the game from ChatGPT's one JSON file.
  python3 placeart.py DELIVERY.json          check only, nothing changes
  python3 placeart.py DELIVERY.json --apply  check, then write px/b17.png and place-art.js. Nothing is written if anything is wrong.
Then: python3 build.py && node --check game.js. What each picture is for: docs/archive/batch-17-proposal.md, section 3; px.js (batch 17) draws them."""
import sys,os,json,base64,hashlib,io
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))+'/'
# slot: frame w, h, pictures in a row, rows, must it be there
SPEC={'place/pinefall/mark':(64,64,1,1,1),'place/pinefall/part':(32,32,8,1,0),'place/pinefall/room':(176,96,1,1,1),
 'place/landing/lamp':(32,64,2,1,0),'place/landing/post':(32,64,9,1,1),'place/landing/steps':(96,64,1,1,1),'place/landing/things':(32,32,1,1,0),
 'place/court/statue':(64,96,2,1,1),'place/court/cups':(96,64,1,1,1),'place/court/light':(16,16,8,1,1),
 'place/spring/cup':(16,16,1,1,0),'place/spring/night':(96,64,8,3,1)}
def main():
    d=json.load(open(sys.argv[1]));bad=[];note=[]
    A=[a for a in d.get('assets',[]) if a.get('sprites')]
    if len(A)!=1:sys.exit(f'FAIL: expected one sheet with a list of sprites, found {len(A)}')
    a=A[0];raw=base64.b64decode(a['base64'])
    if a.get('sha256') and hashlib.sha256(raw).hexdigest()!=a['sha256']:bad.append('the sheet does not match its sha256')
    im=Image.open(io.BytesIO(raw)).convert('RGBA');W,H=im.size;px=im.load()
    if W>1024 or H>1024:bad.append(f'sheet is {W}x{H}, larger than 1024')
    if sum(1 for p in (im.get_flattened_data() if hasattr(im,'get_flattened_data') else im.getdata()) if p[3]>200 and p[0]>240 and p[1]<20 and p[2]>240):bad.append('magenta left in the sheet')
    T={}
    # a slot may come as several entries (rows, or the post without its scarf): they are put together by hand below if they do not lie side by side
    by={}
    for s in a['sprites']:by.setdefault(s.get('slot') or s.get('name'),[]).append(s)
    for n,L in by.items():
        if n not in SPEC:note.append(f'{n}: no such slot, left out');continue
        w,h,f,rows,_=SPEC[n];L.sort(key=lambda s:(s['y'],s['x']));s=L[0]
        if any((q['width'],q['height'])!=(w,h) for q in L):bad.append(f'{n}: frame should be {w}x{h}, is {sorted({(q["width"],q["height"]) for q in L})}');continue
        cells=[(q['x']+i*w,q['y']+r*h) for q in L for r in range(q.get('rows',1)) for i in range(q.get('frames',1))]
        want=[(s['x']+i*w,s['y']+r*h) for r in range(rows) for i in range(f)]
        if len(cells)==f and rows>1:cells=want  # listed as one row, the other rows below it
        if n=='place/landing/post' and len(cells)==8:cells.append((s['x']+8*w,s['y']))
        if len(cells)!=f*rows:bad.append(f'{n}: {f*rows} pictures expected, {len(cells)} listed');continue
        if sorted(cells,key=lambda c:(c[1],c[0]))!=want:bad.append(f'{n}: its pictures do not lie side by side on the sheet: {cells[:10]}');continue
        for i,(x,y) in enumerate(want):
            if x+w>W or y+h>H:bad.append(f'{n}: picture {i} lies outside the sheet');break
            al=im.crop((x,y,x+w,y+h)).getchannel('A')
            if not al.getbbox():bad.append(f'{n}: picture {i} is empty')
            elif n!='place/pinefall/room' and n!='place/spring/night' and n!='place/pinefall/part' and al.getextrema()[0]==255:bad.append(f'{n}: picture {i} has no transparent background')
        e={'x':s['x'],'y':s['y'],'w':w,'h':h}
        if f>1:e.update(f=f,ms=s.get('frame_ms') or 150,still=s.get('still_frame',0))
        T[n]=e
    for n,v in SPEC.items():
        if n not in T and n not in by:(bad if v[4] else note).append(f'{n}: missing'+('' if v[4] else ' (the game manages without it)'))
    C=d.get('cup_centres') or a.get('cup_centres') or []
    if len(C)!=13 or any(not(0<=x<96 and 0<=y<64) for x,y in C):bad.append(f'cup_centres: 13 points inside 96x64 expected, got {len(C)}')
    for n in note:print('note:',n)
    if bad:print('\n'.join('FAIL: '+b for b in bad));sys.exit(1)
    print(f'OK: sheet {W}x{H}, {len(T)} of {len(SPEC)} pictures')
    if '--apply' in sys.argv:
        open(D+'px/b17.png','wb').write(raw)
        open(D+'place-art.js','w').write('/* written by placeart.py from ChatGPT\'s delivery: the sheet px/b17.png and where each picture is on it. px.js (batch 17) draws them. */\nconst PLACEART='+json.dumps({'w':W,'h':H,'s':T,'cups':C},separators=(',',':'))+';\n')
        print('written: px/b17.png, place-art.js')
main()
