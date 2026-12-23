# packs the fight-effect strips (art/source/batch-13) into one sheet, px/fx13.png, and prints the table for px.js
import json,sys,os
from PIL import Image
S=sys.argv[1];A=json.load(open(S+'/manifest.json'))['assets'];W=1408
A=sorted(A,key=lambda a:(-a['frame_height'],-a['frame_width']*a['frames']));x=y=h=0;T={};P=[]
for a in A:
    im=Image.open(os.path.join(S,a['name'])).convert('RGBA')
    if x+im.width>W:x=0;y+=h;h=0
    P.append((im,x,y));T[a['id']]=[x,y,a['frame_width'],a['frame_height'],a['frames'],a['frame_ms'],*a['anchor']];x+=im.width;h=max(h,im.height)
s=Image.new('RGBA',(W,y+h))
for im,x,y in P:s.paste(im,(x,y))
s.save(sys.argv[2]);print(json.dumps(T,separators=(',',':')))
