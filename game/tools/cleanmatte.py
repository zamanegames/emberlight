# removes leftover pale background patches from three demigods (source art stays untouched in art/source)
from PIL import Image
P={'silk':(18,150),'gorm':(34,120),'nhal':(18,168)} # most colour spread, least brightness of the leftover background
def run(n,a):
    fn=f'px/slots/foe--{n}--{a}.png';im=Image.open(fn).convert('RGBA');px=im.load();S,V=P[n];gone=0
    for f in range(4):
        red=a=='hurt' and f==1
        def like(x,y,s=S,v=V):
            r,g,b,al=px[x,y]
            if al<128:return False
            if red:r=min(r,max(g,b)+4) if r-max(g,b)<72 else 0
            return min(r,g,b)>=v and max(r,g,b)-min(r,g,b)<=s
        x0=f*96;L={(x,y) for x in range(x0,x0+96) for y in range(96) if like(x,y)}
        flat={p for p in L if sum((p[0]+a_,p[1]+b_) in L for a_ in(-1,0,1) for b_ in(-1,0,1))>=8}
        seen=set()
        for p in flat:
            if p in seen:continue
            comp=[];q=[p];seen.add(p)
            while q:
                c=q.pop();comp.append(c)
                for d in((1,0),(-1,0),(0,1),(0,-1)):
                    k=(c[0]+d[0],c[1]+d[1])
                    if k in L and k not in seen:seen.add(k);q.append(k)
            cx=[c for c in comp]
            edge=sum(1 for c in comp for d in((1,0),(-1,0),(0,1),(0,-1)) if not(x0<=c[0]+d[0]<x0+96 and 0<=c[1]+d[1]<96) or px[c[0]+d[0],c[1]+d[1]][3]<128)
            if edge==0 and n=='nhal' and len(comp)<6:continue
            for c in comp:px[c]=(0,0,0,0);gone+=1
        # thin leftovers: pale pixels now touching the open air on two sides
        for _ in range(3):
            t=[p for p in L if px[p][3]>128 and sum(1 for d in((1,0),(-1,0),(0,1),(0,-1)) if x0<=p[0]+d[0]<x0+96 and 0<=p[1]+d[1]<96 and px[p[0]+d[0],p[1]+d[1]][3]<128)>=1]
            for c in t:px[c]=(0,0,0,0);gone+=1
    return im,gone
if __name__=='__main__':
    s=Image.new('RGBA',(96*12,96*6),(60,58,86,255))
    for j,n in enumerate(P):
        for i,a in enumerate(['idle','attack','hurt']):
            o=Image.open(f'px/slots/foe--{n}--{a}.png').convert('RGBA');im,g=run(n,a);print(n,a,g)
            s.alpha_composite(o,(i*384,j*192));s.alpha_composite(im,(i*384,j*192+96));im.save(f'look/clean_{n}_{a}.png')
    s=s.crop((0,0,1152,576));k=Image.new('RGBA',(96*7,576))
    for i,c in enumerate([0,5,6,7,8,9,10]):k.paste(s.crop((c*96,0,c*96+96,576)),(i*96,0))
    k.resize((k.width*3,k.height*3),0).save('look/clean.png')
