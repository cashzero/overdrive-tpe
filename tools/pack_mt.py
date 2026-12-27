# venv/bin/python -I pack_mt.py <acg> <assets/tex>：山路岩土（ambientCG CC0）2x2 圖集
import sys,glob,numpy as np
from PIL import Image
A,O=sys.argv[1:3]
L=['Rock064','PavingStones138','Rock051','Ground068']
def rd(k,n):
    f=glob.glob(f'{A}/{k}/*_{n}.jpg');return np.asarray(Image.open(f[0]).convert('RGB').resize((1024,1024),3)).astype(np.float32)/255 if f else np.ones((1024,1024,3),np.float32)
sheet=lambda q:np.concatenate([np.concatenate(q[:2],1),np.concatenate(q[2:],1)],0)
sv=lambda a,f,q:Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(f'{O}/{f}.webp',quality=q,method=4)
C=[];N=[]
for k in L:
    c=rd(k,'Color')**2.2*(.35+.65*rd(k,'AmbientOcclusion'));n=rd(k,'NormalGL');d=rd(k,'Displacement')[...,:1]
    d=(d-d.min())/(np.ptp(d)+1e-6);C.append(np.clip(c,0,1)**.5);N.append(np.dstack([n[...,:2],d]));print(k,c.mean((0,1)).round(3))
sv(sheet(C),'mt_a',80);sv(sheet(N),'mt_n',74)
