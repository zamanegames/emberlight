# Turns the cut weapons into game files: px/h_<id>.png (held, pointing up) and px/wi_<id>.png (32 px icon). Bowstrings are redrawn as one pixel line tip to tip.
import sys,numpy as np,math
sys.path.insert(0,''+__import__('os').path.dirname(__file__)+'')
from cut_sprites import shrink,outline
from PIL import Image,ImageDraw
from scipy import ndimage as nd
BOWS=('bow','recurve','longbow')
def main_only(im):
  a=np.array(im);m=a[...,3]>0;lab,n=nd.label(m,structure=np.ones((3,3)));
  if n<2:return im
  sz=nd.sum(m,lab,range(1,n+1));a[...,3]=np.where(lab==1+int(sz.argmax()),a[...,3],0);return Image.fromarray(a)
def string(im,diag):
  a=np.array(im)[...,3]>0;ys,xs=np.nonzero(a)
  if diag: t=np.argmax(xs-ys);b=np.argmin(xs-ys)
  else: t=np.argmin(ys);b=np.argmax(ys)
  d=ImageDraw.Draw(im);d.line([(xs[t],ys[t]),(xs[b],ys[b])],fill=(214,182,104,255));return im
H={'axe':44,'felling':46,'hammer':44,'maul':46,'bow':46,'recurve':46,'longbow':50,'sling':36,'wand':34,'kilnrod':34,'rainwand':34,'staff':36}
for k,h in H.items():
  im=Image.open(f'/home/claude/wout/{k}_cut.png').convert('RGBA')
  a=np.array(im)[...,3]>0;ys,xs=np.nonzero(a)
  c=np.cov(np.vstack([xs-xs.mean(),ys-ys.mean()]));w,v=np.linalg.eigh(c);dx,dy=v[:,1]
  if dx<0:dx,dy=-dx,-dy        # point toward the right (head top-right)
  if dy>0:dx,dy=-dx,-dy        # and upward
  ang=math.degrees(math.atan2(dx,-dy)) # clockwise from up
  up=im.rotate(ang,resample=Image.BICUBIC,expand=True);up=up.crop(up.getbbox())
  al=np.array(up);al[...,3]=np.where(al[...,3]>128,255,0);up=Image.fromarray(al)
  sh=shrink(up,max(1,round(up.width*(h-2)/up.height)),h-2,colors=40)
  if k in BOWS: sh=main_only(sh)
  held=outline(sh)
  if k in BOWS: held=string(held,False)
  held.save(f'/home/claude/wout/game/h_{k}.png')
  # icon: diagonal as drawn, fit in 30x30 + outline = 32
  s=28/max(im.width,im.height);ic=shrink(im,max(1,round(im.width*s)),max(1,round(im.height*s)),colors=32)
  if k in BOWS: ic=main_only(ic)
  ic=outline(ic)
  if k in BOWS: ic=string(ic,True)
  cv=Image.new('RGBA',(32,32));cv.alpha_composite(ic,((32-ic.width)//2,(32-ic.height)//2));cv.save(f'/home/claude/wout/game/wi_{k}.png')
  print(k,round(ang),held.size)
