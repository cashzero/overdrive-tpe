# venv/bin/python pack_plants.py <scratch>/plants <assets/tex>
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
P,O=sys.argv[1:3]
import subprocess
def rd(f):
    im=Image.open(f'{P}/{f}.png');a=np.asarray(im);return a.astype(np.float32)/(65535 if a.dtype==np.uint16 else 255)
enc=lambda x:np.where(x<=.0031308,x*12.92,1.055*np.clip(x,1e-9,None)**(1/2.4)-.055)
sheet=lambda L,c:np.concatenate([np.concatenate(L[i:i+c],1) for i in range(0,len(L),c)],0)
half=lambda a:a.reshape(a.shape[0]//2,2,a.shape[1]//2,2,-1).mean((1,3))
sv=lambda a,f,q:Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(f'{O}/{f}.webp',quality=q,method=6)
A=[rd(f'h{i}_a')[...,:3]*(1.25 if i else 1.1) for i in range(4)];N=[rd(f'h{i}_n')[...,:3] for i in range(4)]
sv(enc(sheet([half(a) for a in A],2)),'hg_a',84);sv(sheet([half(n) for n in N],2),'hg_n',78)
C=[]
# 0-3 綠籬花木、4 山蘇、5 芒草、6 姑婆芋、7 草叢、8 灰綠灌木、9 咬人貓、10 花穗草、11 蕨；4/6/8/9/10 為 Poly Haven CC0 掃描（plants_ph.py）
SRC_=['c0','c1','c2','c3','q0','c5','q1','c7','q4','q5','q3','c4','c8','c9'];R=np.random.default_rng(3)
def load(n):
    c=rd(n)
    if c.shape[:2]!=(512,512):
        im=[Image.fromarray(c[...,j],'F').resize((512,512),Image.LANCZOS) for j in range(4)];c=np.clip(np.stack([np.asarray(x) for x in im],-1),0,1)
    return c
for n in SRC_:
    c=load(n);a=c[...,3:];k=np.clip(c[...,:3],0,1)*1.3  # Blender PNG 為非預乘
    if n in('c0','c1','c2','c3','c4','c5','c7'):  # 自繪葉色降飽和、加葉面雜色，與掃描件一致
        g=(k*[.3,.6,.1]).sum(-1,keepdims=True);gr=np.clip((k[...,1:2]-np.maximum(k[...,0:1],k[...,2:3]))/(k[...,1:2]+1e-4)*4,0,1);q=nd.zoom(R.random((32,32)),16,order=1)[:512,:512,None]
        kk=(g+(k-g)*.70)*(.62+.55*q)*np.where(q>.80,[1.18,1.0,.8],[1.,.96,.95]);k=k+(kk-k)*gr
    if n=='q1':k=k*1.35
    if n=='q4':k=k*[.86,.98,.78]
    ix=nd.distance_transform_edt(a[...,0]<.5,return_distances=False,return_indices=True);k=np.where(a>.5,k,k[ix[0],ix[1]]);C.append(np.dstack([enc(k),a]))
sv(sheet(C[:12],4),'pl',86)
if len(sys.argv)>3:sv(np.concatenate(C[12:],1),'leaf2',88)
print([round(float(a.mean()),3) for a in A])
