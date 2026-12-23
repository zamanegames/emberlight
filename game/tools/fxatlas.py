# Packs the fight effects into one sheet, px/fx13.png, and rewrites the FX13 table in px.js.
#   python3 fxatlas.py SOURCE_FOLDER [DELIVERY.json|.html]   a delivery's fx/ strips are checked and replace those of the same name first
import json,sys,os,re,base64,hashlib,io
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))+'/';S=sys.argv[1];M=json.load(open(S+'/manifest.json'));A={a['id']:a for a in M['assets']}
if len(sys.argv)>2:
    s=open(sys.argv[2],encoding='utf8').read();N=json.JSONDecoder().raw_decode(s[s.index('const data=')+11:])[0] if sys.argv[2].endswith('.html') else json.loads(s)['assets']
    for a in N:
        if not str(a.get('slot','')).startswith('fx/'):continue
        i=a['slot'][3:];b=base64.b64decode(a.pop('base64'));im=Image.open(io.BytesIO(b));o=dict(A.get(i,{}));o.update(a);o['id']=i
        if a.get('sha256') and hashlib.sha256(b).hexdigest()!=a['sha256']:sys.exit('damaged: '+i)
        if im.size!=(o['frame_width']*o['frames'],o['frame_height']):sys.exit(f'{i}: is {im.size}, needs {o["frame_width"]*o["frames"]}x{o["frame_height"]}')
        o['name']=os.path.basename(o['name']);open(S+'/'+o['name'],'wb').write(b);print(('new  ' if i not in A else 'over ')+i);A[i]=o
    M['assets']=list(A.values());json.dump(M,open(S+'/manifest.json','w'),indent=1)
W=1408;x=y=h=0;T={};P=[]
for a in sorted(A.values(),key=lambda a:(-a['frame_height'],-a['frame_width']*a['frames'],a['id'])):
    im=Image.open(os.path.join(S,a['name'])).convert('RGBA')
    if x+im.width>W:x=0;y+=h;h=0
    P.append((im,x,y));T[a['id']]=[x,y,a['frame_width'],a['frame_height'],a['frames'],a['frame_ms'],*a['anchor']];x+=im.width;h=max(h,im.height)
s=Image.new('RGBA',(W,y+h))
for im,x,y in P:s.paste(im,(x,y))
s.save(D+'px/fx13.png');p=D+'px.js';t=open(p).read();t,n=re.subn(r'const FX13=\{.*?\};',lambda m:'const FX13='+json.dumps(T,separators=(',',':'))+';',t,count=1);open(p,'w').write(t);print(len(T),'effects packed; table',['NOT written','written'][n])
