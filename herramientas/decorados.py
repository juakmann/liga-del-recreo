# Une los decorados en un atlas y guarda las fachadas. Uso: decorados.py carpeta_raw carpeta_salida
import sys,glob,os,json,numpy as np
from PIL import Image
src,out=sys.argv[1:3];L=[];meta={}
for f in sorted(glob.glob(src+'/*.raw')):
    n=os.path.basename(f)[:-4];d=np.fromfile(f,'uint8');w,h=d[:8].view('int32');a=d[8:].reshape(h,w,4).copy()
    ax,ay,ppu=map(float,open(f[:-3]+'txt').read().split())
    if n.startswith('f_'):Image.fromarray(a).save(f'{out}/{n}.webp',quality=86,method=6);continue
    ys,xs=np.where(a[...,3]>0);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;a=a[y0:y1,x0:x1];L.append((n,a,ax-x0,ay-y0,ppu))
L.sort(key=lambda q:-q[1].shape[0]);W=1024;x=y=2;row=0;pos=[]
for q in L:
    h,w=q[1].shape[:2]
    if x+w+2>W:x=2;y+=row+3;row=0
    pos.append((x,y));x+=w+3;row=max(row,h)
H=(y+row+2+3)//4*4;T=np.zeros((H,W,4),'uint8')
for q,(x,y) in zip(L,pos):
    h,w=q[1].shape[:2];T[y:y+h,x:x+w]=q[1];meta[q[0]]=[x,y,w,h,round(q[2],1),round(q[3],1),q[4]]
Image.fromarray(T).save(out+'/cosas.webp',quality=90,method=6,alpha_quality=100);json.dump({'w':W,'h':H,'s':meta},open(out+'/cosas.json','w'));print(W,H)
