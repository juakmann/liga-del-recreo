# Colorea una hoja índice (sombra, materiales, mezcla) con una paleta, para revisar.
import sys,numpy as np
from PIL import Image
def hx(s):return [int(s[i:i+2],16)/255 for i in(0,2,4)]
PAL={0:'f2b81c',1:'f0b58a',2:'4a2a1a',3:'d8262c',4:'f2b81c',5:'d8262c',6:'d8262c',7:'1f3f9a',8:'ffffff',9:'d8262c',10:'2a2a35',11:'ffffff',12:'22161c',13:'d8485a',14:'f0b58a',15:'35b6e6'}
def color(a,pal=PAL,bg=(.62,.66,.62)):
    P=np.array([hx(pal[i]) for i in range(16)]);s=a[...,0:1]/255*1.5;A=a[...,1]>>4;B=a[...,1]&15;m=a[...,2:3]/255
    same=(A==B)[...,None];c=np.where(same,P[A],P[A]*(1-m)+P[B]*m);al=np.where(same,m,1)
    t=np.clip((s-.3)/.7,0,1);tint=np.array([.80,.74,.98])*(1-t)+np.array([1.0,1,1])*t
    c=np.clip(c*s*tint,0,1);return c*al+np.array(bg)*(1-al)
if __name__=='__main__':
    rows=[color(np.array(Image.open(f)).astype(int)) for f in sys.argv[2:]]
    w=max(r.shape[1] for r in rows);rows=[np.pad(r,((0,0),(0,w-r.shape[1]),(0,0)),constant_values=.6) for r in rows]
    Image.fromarray((np.concatenate(rows)*255).astype('uint8')).save(sys.argv[1])
