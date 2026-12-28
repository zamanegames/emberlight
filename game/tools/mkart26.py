# Batch 26 (ChatGPT): one handover file -> px/b26.png (effects on top, then icons, ground pieces and Tobit, then the 55 gear icons),
# art26.js (the list, plus art26-rules.js) and the Sentinel patch in px/b25b.png. Usage: python3 -I mkart26.py HANDOVER.json
import sys,json,base64,hashlib,io,os
from PIL import Image
sha=lambda b:hashlib.sha256(b).hexdigest()
P=json.load(open(sys.argv[1],encoding='utf-8'));A={}
for a in P['assets']+P['attachments']:
    b=base64.b64decode(a['base64'],validate=True);assert len(b)==a['bytes'] and sha(b)==a['sha256'],a['name'];A[a['name']]=b
im=lambda b:Image.open(io.BytesIO(b)).convert('RGBA')
box=lambda s:(s['x'],s['y'],s['x']+s['width'],s['y']+s['height'])
fxs,art=im(A['spell-effects.png']),im(A['spell-art.png'])
G=json.loads(A['Emberlight-Gear-v093.json']);gear=im(base64.b64decode(G['assets'][0]['base64']))
O={'spell-effects.png':(0,0),'spell-art.png':(0,1536)};out=Image.new('RGBA',(1024,1536+512+160));out.paste(fxs,(0,0));out.paste(art,(0,1536));out.paste(gear,(0,2048))
L={}
for s in P['sprites']:
    src={'spell-effects.png':fxs,'spell-art.png':art}[s['sheet']];assert sha(src.crop(box(s)).tobytes())==s['rgba_sha256'],s['slot']
    ox,oy=O[s['sheet']];L[s['slot']]=[s['x']+ox,s['y']+oy,s['cell_width'],s['cell_height'],s['frames'],s['frame_ms'],*s['anchor']]
for s in G['sprites']:
    assert sha(gear.crop(box(s)).tobytes())==s['rgba_sha256'],s['slot'];L[s['slot']]=[s['x'],s['y']+2048,32,32,1,0,16,16]
out.save('px/b26.png',optimize=True)
b25=Image.open('px/b25b.png').convert('RGBA')
for a in json.loads(A['Emberlight-25-Sentinel-Cutthroat.json'])['assets']:
    b=base64.b64decode(a['base64']);assert sha(b)==a['sha256'];n=im(b);assert sha(n.tobytes())==a['rgba_sha256'],a['slot']
    now=sha(b25.crop(box(a)).tobytes());print(a['slot'],'already in' if now==a['rgba_sha256'] else 'patched' if now==a['previous_rgba_sha256'] else 'WAS CHANGED: look');assert now in(a['rgba_sha256'],a['previous_rgba_sha256'])
    b25.paste(n,(a['x'],a['y']))
b25.save('px/b25b.png',optimize=True)
open('art26.js','w').write('/* Batch 26 (ChatGPT, handed over by the director 28 Dec 2026): twelve spells, their effects, what stays on the ground, Tobit, 55 gear icons.\n   Made by mkart26.py from art/source/batch-26/ plus art26-rules.js; never edit it by hand. slot: [x, y, cell width, cell height, frames, ms a frame, anchor x, anchor y] */\nconst B26='+json.dumps(L,separators=(',',':'))+';\n'+open('art26-rules.js').read())
print(len(L),'slots, sheet',out.size,os.path.getsize('px/b26.png'),'bytes; b25b',os.path.getsize('px/b25b.png'))
