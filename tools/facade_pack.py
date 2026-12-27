# EXR -> webp：fa(反照率) fn(法線xy,高度) fm(窗遮罩,粗糙度)；在 Blender 內建 Python 執行（需要 OpenImageIO）
import sys,os,numpy as np,OpenImageIO as o
S=sys.argv[sys.argv.index('--')+1:];D=S[0]+'/fac';names=S[1].split(',');SZ=int(S[2]) if len(S)>2 else 1024
def rd(p):
    i=o.ImageInput.open(p);k=0;A=[];C=[]
    while i.seek_subimage(k,0): s=i.spec();A.append(np.asarray(i.read_image(k,0,0,s.nchannels,'float')).reshape(s.height,s.width,s.nchannels));C+=list(s.channelnames);k+=1
    return np.concatenate(A,-1),C
def png(p,a):
    b=o.ImageBuf(o.ImageSpec(a.shape[1],a.shape[0],a.shape[2],'uint8'));b.set_pixels(o.ROI(),np.ascontiguousarray(a));b.write(p)
def rs(a): b=o.ImageBuf(np.ascontiguousarray(a.astype('f4')));r=o.ImageBufAlgo.resize(b,filtername='lanczos3',roi=o.ROI(0,SZ,0,SZ,0,1,0,a.shape[2]));return np.asarray(r.get_pixels('float')).reshape(SZ,SZ,a.shape[2])
for n in names:
    a,c=rd(f'{D}/{n}.exr');f=lambda *k:np.stack([a[...,next(i for i,q in enumerate(c) if q.endswith(x))] for x in k],-1)
    rgb=f('Combined.R','Combined.G','Combined.B');nr=f('Normal.X','Normal.Y','Normal.Z');z=f('Depth.Z');w=f('win.X');rg=f('rgh.X');wa=f('wal.X')
    base=n.endswith('base');d=20-z # 朝外為正
    d=np.where(w>.5,np.maximum(d,d),d);h=(d+.80)/.90 if base else .5+d/.34;h=np.clip(h,.01,1)
    win=np.clip(w,0,1);nx=np.where(w>.5,0,nr[...,:1]);nz=np.where(w>.5,0,nr[...,2:3]);r=np.where(wa>.5,np.maximum(rg,.78),np.minimum(rg,.72))
    rgb,nx,nz,h,win,r=map(rs,(rgb,nx,nz,h,win,r));srgb=lambda x:np.where(x<.0031308,x*12.92,1.055*np.clip(x,1e-6,None)**(1/2.4)-.055);u=lambda x:(np.clip(x,0,1)*255+.5).astype('u1')
    png(f'{D}/{n}_a.png',u(srgb(rgb)));png(f'{D}/{n}_n.png',u(np.concatenate([nx*.5+.5,nz*.5+.5,h],-1)));png(f'{D}/{n}_m.png',u(np.concatenate([win,r,win*0],-1)));print(n,'mean',rgb.mean((0,1)).round(3),'h',h.min().round(2),h.max().round(2),'win',win.mean().round(3))
