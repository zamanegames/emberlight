# Turns ChatGPT's large source drawings into game-size pixel sprites: key out magenta, crop, shrink on a clean grid, limit colours.
import sys,numpy as np
from PIL import Image
SRC='/home/claude/inbox/art1/art/source/emberfall/'
def key(path):
    a=np.array(Image.open(path).convert('RGB')).astype(np.int32)
    r,g,b=a[...,0],a[...,1],a[...,2]
    # magenta distance: high r and b, low g
    mag=(r>150)&(b>150)&(g<110)&(np.abs(r-b)<90)
    fringe=(r-g>60)&(b-g>60)&~mag   # pinkish edge pixels
    alpha=np.where(mag,0,255).astype(np.uint8)
    # despill fringe: pull magenta out
    m=np.minimum(r,b)-g
    a2=a.copy()
    a2[...,0]=np.where(fringe,np.clip(r-m*0.8,0,255),r);a2[...,2]=np.where(fringe,np.clip(b-m*0.8,0,255),b)
    img=np.dstack([a2.astype(np.uint8),alpha])
    im=Image.fromarray(img,'RGBA');bb=im.getbbox();return im.crop(bb)
def shrink(im,w,h=None,colors=40):
    if h is None:h=round(im.height*w/im.width)
    # shrink: box filter for colour, majority for alpha
    rgb=im.convert('RGBA');a=np.array(rgb).astype(np.float32)
    al=a[...,3:4]/255
    pre=np.dstack([a[...,:3]*al,a[...,3:4]])
    s=np.array(Image.fromarray(pre[...,:3].astype(np.uint8)).resize((w,h),Image.BOX)).astype(np.float32)
    sa=np.array(Image.fromarray(a[...,3].astype(np.uint8)).resize((w,h),Image.BOX)).astype(np.float32)
    col=np.where(sa[...,None]>0,s/np.maximum(sa[...,None]/255,1e-3),0)
    col=np.clip(col,0,255).astype(np.uint8)
    keep=sa>110
    q=Image.fromarray(col).quantize(colors,method=Image.MEDIANCUT,dither=Image.NONE).convert('RGB')
    out=np.dstack([np.array(q),np.where(keep,255,0).astype(np.uint8)])
    return Image.fromarray(out,'RGBA')
def outline(im,col=(24,16,26)):
    a=np.array(im);al=a[...,3]>0
    n=np.zeros_like(al)
    n[1:]|=al[:-1];n[:-1]|=al[1:];n[:,1:]|=al[:,:-1];n[:,:-1]|=al[:,1:]
    edge=n&~al;a[edge]=[*col,255];return Image.fromarray(a,'RGBA')
