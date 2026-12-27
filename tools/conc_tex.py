# 清水混凝土：venv/bin/python -I conc_tex.py <scratch> <assets/tex>
#  conc_d.webp 1024² 5 m 一格：底色（中性灰，平均約 .52）；conc_n.webp：法線 xy＋粗糙
#  來源 ambientCG Concrete046、Concrete034、Leaking017B（CC0）＋自繪模板接縫、繫件孔、雨痕
import sys,glob,numpy as np
from PIL import Image
from scipy import ndimage as nd
S,OUT=sys.argv[1:3];N=1024;rng=np.random.default_rng(11)
def acg(k,m,mode='L'):
    return np.asarray(Image.open(glob.glob(f'{S}/acg/{k}/*_{m}.jpg')[0]).convert(mode).resize((N,N),Image.LANCZOS)).astype(np.float32)/255
hp=lambda a,s:a-nd.gaussian_filter(a,s,mode='wrap')
def fbm(f0,o,g=.55):
    r=np.zeros((N,N),np.float32);w=1.;t=0
    for i in range(o):
        f=f0*2**i;k=np.pad(rng.random((f,f),dtype=np.float32),3,mode='wrap');y=(np.arange(N)+.5)*f/N+2.5;r+=w*nd.map_coordinates(k,np.meshgrid(y,y,indexing='ij'),order=3,mode='nearest');t+=w;w*=g
    return r/t
c6,c3=acg('Concrete046','Color'),acg('Concrete034','Color')
L=.52+hp(c6,90)*1.7+hp(np.roll(c3,300,1),60)*1.5
h=hp(acg('Concrete046','Displacement'),30)*.9+hp(acg('Concrete034','Displacement'),40)*.5
yy,xx=np.mgrid[0:N,0:N]/N                               # 0..1 = 5 m，y 向下
# 模板：寬 1.25 m × 高 2.5 m，相鄰塊有色差與錯縫
px=np.floor(xx*4).astype(int);py=np.floor(yy*2).astype(int);tone=rng.normal(0,.030,(2,4));L+=tone[py,px]
fx=np.abs((xx*4+.5)%1-.5)/4*5;fy=np.abs((yy*2+.5)%1-.5)/2*5 # 到縫的距離（m）
wob=(fbm(24,3)-.5)*.010;seam=np.maximum(np.exp(-((fx+wob)/.008)**2),np.exp(-((fy+wob)/.010)**2))
leak=np.maximum(np.exp(-(fx/.05)**2),np.exp(-(fy/.06)**2))*np.clip((fbm(12,3)-.42)*4,0,1)
L-=seam*.17+leak*.06;h-=seam*.10
# 繫件孔
for cx in np.arange(4)/4+.125:
    for cy in (.12,.38,.62,.88):
        d=np.hypot(xx-cx,yy-cy)*5;L-=.20*np.clip(1-(d/.022)**4,0,1);L-=.05*np.exp(-((d-.03)/.012)**2);h-=.22*np.clip(1-(d/.022)**4,0,1)
        dy=(yy-cy)*5;run=np.exp(-(((xx-cx)*5+(fbm(32,2)-.5)*.02)/.014)**2)*np.clip(dy/.02,0,1)*np.exp(-np.clip(dy,0,9)/.35);L-=.07*run*(rng.random()>.4)
# 氣孔
m=rng.random((N,N));b=nd.gaussian_filter((m>.9988).astype(np.float32),1.15,mode='wrap');b=np.clip(b*5,0,1);L-=b*.13;h-=b*.09
# 雨痕：由上往下的深色流痕
ml=1-acg('Leaking017B','Roughness');ml=np.clip((ml-ml.mean())/(ml.std()+1e-6),0,2.5)/2.5;st=nd.gaussian_filter1d(rng.random(N),2.2,mode='wrap');st=(st-st.min())/np.ptp(st)
col=np.clip((st[None,:]-.50)*3.2,0,1)*np.clip(fbm(6,3)*1.6-.45,0,1);L-=.11*nd.gaussian_filter(col,(26,1.2),mode='wrap')+.05*nd.gaussian_filter(ml,(5,1),mode='wrap')
L+=(fbm(5,4)-.5)*.10
L=np.clip(L,.10,.86);warm=(fbm(4,3)-.5)*.05
rgb=np.dstack([L*(1.006+warm),L*1.0,L*(.972-warm)])
gx=(np.roll(h,-1,1)-np.roll(h,1,1))*9;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*9;nz=1/np.sqrt(gx*gx+gy*gy+1)
R=np.clip(.80+hp(acg('Concrete046','Roughness'),40)*.6-(L-.52)*.2,.55,.98)
sv=lambda a,f,q:Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(f'{OUT}/{f}.webp',quality=q,method=6)
sv(rgb,'conc_d',84);sv(np.dstack([.5-gx*nz*.5,.5+gy*nz*.5,R]),'conc_n',86);print('L',L.mean(),L.std())
