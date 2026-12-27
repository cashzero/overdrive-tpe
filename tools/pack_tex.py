# 立面/店面/招牌貼圖 -> assets/tex/*.webp ： venv/bin/python pack_tex.py <scratch> <assets/tex>
import sys,os,glob,shutil,numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
S,O=sys.argv[1:3];F=S+'/fac/';CUR={6:'Facade023B',7:'Facade025B',15:'Facade021B'};sz=lambda im,n:im.resize((n,n),Image.LANCZOS)
def one(i):
    if i in CUR:
        g=lambda k:Image.open(glob.glob(f'{S}/acg/{CUR[i]}/*_{k}.jpg')[0]);a=g('Color').convert('RGB');n=np.asarray(g('NormalGL').convert('RGB')).copy();r=np.asarray(g('Roughness').convert('L')).astype('f4')/255;n[...,2]=227;w=np.clip((.42-r)/.12,0,1);m=np.stack([w*255,r*255,r*0],-1).astype('u1');L=[(a,Image.fromarray(n),Image.fromarray(m))]*2
    else: L=[tuple(Image.open(f'{F}s{i}_{k}_{q}.png').convert('RGB') for q in 'anm') for k in('base','full')]
    a,n,m=L[0];sz(a,1024).save(f'{O}/a{i}.webp',quality=80,method=6);sz(n,1024).save(f'{O}/n{i}.webp',quality=84,method=6);sz(m,512).save(f'{O}/m{i}.webp',quality=80,method=6)
    return i,[sz(x,512) for x in L[1]]
with ThreadPoolExecutor(6) as P: R=dict(P.map(one,range(16)))
for q,nm in enumerate(('fa','fn','fm')):
    o=Image.new('RGB',(2048,2048))
    for i in range(16): o.paste(R[i][q],((i%4)*512,(i//4)*512))
    o.save(f'{O}/{nm}.webp',quality=[82,84,80][q],method=6)
n=len(glob.glob(S+'/shop/*.png'));o=Image.new('RGB',(4096,3280 if n<=20 else 0),(40,40,42))
for i in range(20):
    p=f'{S}/shop/{i}.png'
    if os.path.exists(p): o.paste(Image.open(p).convert('RGB').resize((1024,656),Image.LANCZOS),((i%4)*1024,(i//4)*656))
o.save(f'{O}/shop.webp',quality=82,method=6)
for k in('signh','signv','poster'): shutil.copy(f'{S}/sg/{k}.webp',f'{O}/{k}.webp')
T=[(os.path.getsize(p),os.path.basename(p)) for p in glob.glob(O+'/*.webp')];print('共',sum(t for t,_ in T)//1024,'KB',sorted(T)[-6:])
