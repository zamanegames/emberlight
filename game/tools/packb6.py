"""Packs the small ground and shore pictures of batch 06 (px/b6/*-v06.png, except the big water sheets and the Warrior) into one sheet, px/b6-small.png, and writes their places into px.js.
The live game holds at most 512 files. Run it again after one of those pictures changes: python3 packb6.py && python3 build.py. The single files stay in the repository, not in the live game."""
import re,json
from PIL import Image
s=open('px.js').read();m=re.search(r'const B6N=(\[.*?\]),B6AT=(\{.*?\});',s);N=json.loads(m[1])
I=sorted(((n,Image.open(f'px/b6/{n}-v06.png').convert('RGBA')) for n in N if not re.search(r'-47$|^warrior-',n)),key=lambda x:(-x[1].height,-x[1].width,x[0]))
W=1024;x=y=h=0;T={}
for n,i in I:
    if x+i.width>W:x=0;y+=h;h=0
    T[n]=[x,y,i.width,i.height];x+=i.width;h=max(h,i.height)
S=Image.new('RGBA',(W,y+h),(0,0,0,0))
for n,i in I:S.paste(i,tuple(T[n][:2]))
S.save('px/b6-small.png');open('px.js','w').write(s[:m.start()]+'const B6N='+m[1]+',B6AT='+json.dumps(T,separators=(',',':'))+';'+s[m.end():]);print(len(T),'pictures',S.size)
