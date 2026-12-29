# Reparte los sprites en dos capas de 4096 de ancho sin que ninguno cruce el borde. Uso: reempaqueta.py kids carpeta
import sys,json,numpy as np
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
Image.MAX_IMAGE_PIXELS=None
def guarda(t):
    a,f=t;s=a[...,0].astype(int);m=a[...,2].astype(int);vac=((a[...,1]>>4)==(a[...,1]&15))&(m==0)
    s=np.clip((s+3)//6*6,1,255);m=np.where(m>=250,255,np.clip((m+10)//21*21,0,252))
    a[...,0]=np.where(vac,0,s);a[...,2]=np.where(vac,0,m);a[...,1]=np.where(vac,0,a[...,1]);Image.fromarray(a).save(f,lossless=True,quality=60,method=4)
if __name__=='__main__':
    pre,out=sys.argv[1:3];A=np.array(Image.open(pre+'.ppm'));J=json.load(open(pre+'.json'));R=[]
    for n,a in J['anims'].items():
        f=a['f']
        for i in range(0,len(f),6):R.append((n,i,f[i:i+6]))
    R.sort(key=lambda r:(-r[2][3],-r[2][2]));W=4096;area=sum((r[2][2]+1)*(r[2][3]+1) for r in R);lim=int(area/2/W)+45
    sh=[];x=1
    for r in R:
        w,h=r[2][2:4]
        if not sh or x+w+1>W:sh.append([h,[]]);x=1
        sh[-1][1].append((r,x));x+=w+1
    lay=[[],[]];hh=[1,1]
    for s in sh:
        k=0 if hh[0]<=hh[1] else 1
        for r,x in s[1]:lay[k].append((r,x,hh[k]))
        hh[k]+=s[0]+1
    H=(max(hh)+3)//4*4;T=[np.zeros((H,W,3),'uint8') for _ in lay]
    for k in(0,1):
        for r,x,y in lay[k]:
            X,Y,w,h=r[2][:4];T[k][y:y+h,x:x+w]=A[Y:Y+h,X:X+w];f=J['anims'][r[0]]['f'];f[r[1]]=x;f[r[1]+1]=y+k*H
    J['w']=W;J['h']=H;json.dump(J,open(out+'/ninos.json','w'),separators=(',',':'));print(W,H)
    with ProcessPoolExecutor(2) as e:list(e.map(guarda,[(T[k],f'{out}/ninos{k}.webp') for k in(0,1)]))
