# Cuts the 12 selected weapon variants out of ChatGPT's 'weapon model variations' sheet (art/source/weapons/03_...png). Usage: python3 cut_weapons_sheet.py SHEET OUTDIR
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
src=sys.argv[1];out=sys.argv[2]
im=np.array(Image.open(src).convert('RGB')).astype(int)
cells_x=[(10,385),(395,770),(778,1145),(1152,1525)]
rows=[(128,280),(430,578),(722,880)]
ids=[['axe','felling','hammer','maul'],['bow','recurve','sling','longbow'],['wand','kilnrod','rainwand','staff']]
pick=[['A','C','A','C'],['A','B','A','C'],['A','B','B','C']]
for r,(y0,y1) in enumerate(rows):
  for c,(x0,x1) in enumerate(cells_x):
    w=(x1-x0)/3; k='ABC'.index(pick[r][c])
    a,b=max(0,int(x0+k*w)-18),min(1536,int(x0+(k+1)*w)+18)
    crop=im[y0:y1,a:b]
    bg=np.median(np.concatenate([crop[:3].reshape(-1,3),crop[-3:].reshape(-1,3),crop[:,:3].reshape(-1,3),crop[:,-3:].reshape(-1,3)]),0)
    d=np.abs(crop-bg).sum(2)
    m=d>(70 if ids[r][c] in ('bow','recurve','longbow','sling') else 42)
    m=nd.binary_closing(m,iterations=2)
    lab,n=nd.label(m);sz=nd.sum(m,lab,range(1,n+1))
    keep=np.zeros_like(m);W=crop.shape[1]
    for i in range(n):
      if sz[i]<25: continue
      cy,cx=nd.center_of_mass(m,lab,i+1)
      yy,xx=np.nonzero(lab==i+1)
      if yy.min()<14 and yy.max()-yy.min()<18: continue
      if 18+0.02*W<cx<W-18-0.02*W: keep|=lab==i+1
    if ids[r][c] not in ('bow','recurve','longbow','sling'): keep=nd.binary_fill_holes(keep)
    rgba=np.dstack([crop,keep*255]).astype(np.uint8)
    ys,xs=np.nonzero(keep)
    Image.fromarray(rgba[ys.min():ys.max()+1,xs.min():xs.max()+1]).save(f'{out}/{ids[r][c]}_cut.png')
    print(ids[r][c],pick[r][c],xs.max()-xs.min(),ys.max()-ys.min())
