# 道路素材：venv/bin/python road_tex.py <scratch> <assets/tex>
#  rd_g.webp  2048² 灰階 2×2：裂縫｜標線剝落｜污漬／骨材亮度（瀝青 2.4m）
#  rd_n.webp  1024² 瀝青法線 xy＋粗糙
#  rd_m.webp  2048² 標字距離場 8×8（變體字拉長由幾何完成，橫筆自然較粗）
#  rd_i.webp / rd_j.webp / rd_k.webp  2048² 4×4 鑄鐵蓋、補丁、溝蓋、導盲磚：底色／法線＋粗糙／遮罩
#  rd_w.webp / rd_x.webp 2048² 2×2 人行道鋪面：底色／法線＋粗糙
import sys,math,glob,random,numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy import ndimage as nd
S,OUT=sys.argv[1:3];ONLY=sys.argv[3] if len(sys.argv)>3 else 'gmiw';rng=np.random.default_rng(7);random.seed(7)
def acg(k,m,n=1024,mode='L'):
    im=Image.open(glob.glob(f'{S}/acg/{k}/*{m}.jpg')[0]).convert(mode);return np.asarray(im.resize((n,n),Image.LANCZOS) if im.width!=n else im).astype(np.float32)/255
def save(a,f,q=86): Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(f'{OUT}/{f}.webp',quality=q,method=6)
def fbm(n,f0,oc,g=.55,r=rng):
    o=np.zeros((n,n),np.float32);w=1.;t=0
    for i in range(oc):
        f=f0*2**i
        if f>n: break
        k=r.random((f,f),dtype=np.float32);k=np.pad(k,3,mode='wrap');z=nd.zoom(k,n/f,order=3,mode='grid-wrap',grid_mode=True) if False else None
        ys=(np.arange(n)+.5)*f/n+2.5;xs=ys;z=nd.map_coordinates(k,np.meshgrid(ys,xs,indexing='ij'),order=3 if f<n/2 else 1,mode='nearest');o+=z*w;t+=w;w*=g
    return o/t
nz=lambda a:(a-a.min())/(a.max()-a.min())
def ramp(a,lo,hi): return np.clip((a-lo)/(hi-lo),0,1)
if 'g' in ONLY:
    d=acg('Road012C','Displacement');bh=nd.grey_closing(d,size=(9,9),mode='wrap')-d
    big=nd.uniform_filter(np.minimum(bh,.4),5,mode='wrap');crack=ramp(bh,.10,.42)*ramp(big,.02,.09)
    lab=nd.label(crack>.15)[0];sz=np.bincount(lab.ravel());crack*=np.where(sz[lab]>140,1,.25);crack=nd.gaussian_filter(crack,.5,mode='wrap')
    # 標線剝落：大小不一的碎塊，沿骨材凸點剝離
    f=.50*nz(fbm(1024,48,5,.62))+.32*nz(fbm(1024,9,3,.6))+.18*nz(fbm(1024,160,3,.8));f=np.argsort(np.argsort(f.ravel(),kind='stable'),kind='stable').reshape(f.shape)/f.size
    st=1-acg('Road012C','Roughness');st=nz(nd.gaussian_filter(st,1.2,mode='wrap'));st=.6*st+.4*nz(fbm(1024,4,5,.55))
    c=acg('Asphalt031','Color');lo=nd.gaussian_filter(c,40,mode='wrap');l=np.clip(.5+(c-lo)*1.55+(lo-lo.mean())*.35,0,1)
    save(np.block([[crack,f],[st,l]]),'rd_g',84)
    n=acg('Asphalt031','NormalGL',mode='RGB');r=acg('Asphalt031','Roughness');n2=np.clip(.5+(n[...,:2]-.5)*1.7,0,1);save(np.dstack([n2,.35+r*.6]),'rd_n',86)
    print('crack mean',crack.mean(),'lum',l.std())
# ---------- 標字
if 'm' in ONLY:
    N=1024;ft=lambda p,sz,w=0:(lambda f:(f.set_variation_by_axes([w]) if w else None,f)[1])(ImageFont.truetype(f'{S}/fonts/{p}',sz))
    hei=ft('noto.ttf',900,800);num=ft('barlow.ttf',1100);cells=[]
    def glyph(ch,f):
        m=Image.new('L',(2600,2600));ImageDraw.Draw(m).text((700,500),ch,font=f,fill=255);b=m.getbbox();m=m.crop(b);P=70
        o=Image.new('L',(N,N));o.paste(m.resize((N-2*P,N-2*P),Image.LANCZOS),(P,P));return o
    for ch in '慢停公車專用禁行機左彎待轉區讓優先右直高架往山大台北宜路金學校臨': cells.append(glyph(ch,hei))
    for ch in '0123456789': cells.append(glyph(ch,num))
    def poly(*ps,fn=None):
        o=Image.new('L',(N,N));d=ImageDraw.Draw(o)
        for p in ps: d.polygon([(x*N,y*N) for x,y in p],fill=255)
        if fn: fn(d)
        return o
    A=lambda x0,y0,x1,y1,w:(lambda L,nx,ny:[(x0+nx,y0+ny),(x1+nx,y1+ny),(x1-nx,y1-ny),(x0-nx,y0-ny)])(1,*(lambda l:(-(y1-y0)/l*w/2,(x1-x0)/l*w/2))(math.hypot(x1-x0,y1-y0)))
    def arc(cx,cy,rx,ry,a0,a1,w,n=24):
        a=np.linspace(a0,a1,n);return [(cx+math.cos(t)*(rx+w/2),cy+math.sin(t)*(ry+w/2)) for t in a]+[(cx+math.cos(t)*(rx-w/2),cy+math.sin(t)*(ry-w/2)) for t in a[::-1]]
    # 指向線：格寬 1.5m × 長 5m，桿寬 .15m、箭頭長 2.0m 寬 .75m
    sh=.10;up=[(.5,.05),(.5+.25,.45),(.5+sh/2,.45),(.5+sh/2,.95),(.5-sh/2,.95),(.5-sh/2,.45),(.25,.45)]
    lf=[[(.04,.27),(.42,.13),(.42,.225),(.62,.235),(.72,.29),(.72,.95),(.62,.95),(.62,.345),(.57,.315),(.42,.31),(.42,.41)]]
    cells+=[poly(up),poly(*lf),poly(*[[(1-x,y) for x,y in p] for p in lf])]
    ul=[(.62,.04),(.80,.36),(.67,.36),(.67,.95),(.57,.95),(.57,.36),(.44,.36)];br=[(.04,.62),(.33,.50),(.33,.575),(.58,.66),(.58,.76),(.33,.665),(.33,.74)]
    cells+=[poly(ul,br),poly([(1-x,y) for x,y in ul],[(1-x,y) for x,y in br])]
    cells.append(poly([(.5,.04),(.95,.5),(.5,.96),(.05,.5)],fn=lambda d:d.polygon([(N*x,N*y) for x,y in((.5,.17),(.77,.5),(.5,.83),(.23,.5))],fill=0))) # 47 菱形
    def moto(d): # 側視機車圖案
        W=lambda x,y,r,c:d.ellipse([(x-r)*N,(y-r*1.0)*N,(x+r)*N,(y+r*1.0)*N],fill=c)
        for x in(.21,.79): W(x,.74,.175,255);W(x,.74,.085,0)
        P=lambda *p:d.polygon([(a*N,b*N) for a,b in p],fill=255)
        P((.13,.50),(.30,.44),(.52,.46),(.60,.62),(.66,.62),(.72,.30),(.64,.27),(.65,.20),(.80,.22),(.90,.56),(.80,.58),(.74,.44),(.68,.72),(.42,.74),(.36,.56),(.20,.56));P((.10,.40),(.46,.36),(.48,.42),(.12,.48));P((.05,.52),(.22,.50),(.36,.60),(.33,.64),(.2,.57),(.06,.60))
    cells.append(poly(fn=moto))
    def bike(d):
        for x in(.22,.78): d.ellipse([(x-.19)*N,.47*N,(x+.19)*N,.85*N],outline=255,width=int(.055*N))
        L=lambda *p:d.line([(a*N,b*N) for a,b in p],fill=255,width=int(.05*N),joint='curve')
        L((.22,.66),(.36,.38),(.68,.38),(.5,.66),(.22,.66));L((.36,.38),(.5,.66));L((.78,.66),(.66,.27),(.76,.24));L((.30,.32),(.43,.32))
    cells.append(poly(fn=bike))
    def ped(d): # 牽著兒童的行人
        E=lambda x,y,r:d.ellipse([(x-r)*N,(y-r)*N,(x+r)*N,(y+r)*N],fill=255);L=lambda w,*p:d.line([(a*N,b*N) for a,b in p],fill=255,width=int(w*N),joint='curve')
        E(.36,.12,.075);L(.15,(.36,.25),(.36,.52));L(.075,(.33,.52),(.27,.92));L(.075,(.40,.52),(.47,.92));L(.055,(.30,.26),(.18,.50));L(.055,(.42,.26),(.56,.50));E(.70,.42,.06);L(.12,(.70,.53),(.70,.70));L(.06,(.67,.70),(.63,.92));L(.06,(.73,.70),(.78,.92));L(.045,(.66,.54),(.56,.50));L(.045,(.75,.54),(.83,.68))
    cells.append(poly(fn=ped))
    def wh(d):
        E=lambda x,y,r:d.ellipse([(x-r)*N,(y-r)*N,(x+r)*N,(y+r)*N],fill=255);L=lambda w,*p:d.line([(a*N,b*N) for a,b in p],fill=255,width=int(w*N),joint='curve')
        E(.40,.13,.075);L(.09,(.41,.25),(.44,.56),(.66,.56),(.76,.84));L(.07,(.42,.38),(.62,.38));d.arc([.16*N,.40*N,.66*N,.92*N],25,250,fill=255,width=int(.07*N))
    cells.append(poly(fn=wh))
    cells.append(poly([(.05,.05),(.95,.05),(.5,.95)],fn=lambda d:d.polygon([(N*x,N*y) for x,y in((.21,.15),(.79,.15),(.5,.77))],fill=0))) # 52 讓路線
    # 53、54 車道縮減標線（設置規則第 188 條之 1 附圖，單位公分，外框 220×435；53 向左、54 向右）
    dl=[(x/220,y/435) for x,y in((0,0),(115,60),(115,145),(220,330),(220,435),(115,250),(115,335))];cells+=[poly(dl),poly([(1-x,y) for x,y in dl])]
    print('cells',len(cells));sheet=np.zeros((2048,2048),np.float32)
    for k,c in enumerate(cells):
        b=np.asarray(c)>127;sd=(nd.distance_transform_edt(b)-nd.distance_transform_edt(~b))/4;v=np.clip(.5+sd/20,0,1);v=v.reshape(256,4,256,4).mean((1,3));sheet[(k//8)*256:(k//8)*256+256,(k%8)*256:(k%8)*256+256]=v
    save(sheet,'rd_m',88)
# ---------- 鑄鐵蓋等
if 'i' in ONLY:
    N=1024;y,x=np.mgrid[0:N,0:N].astype(np.float32);u=(x+.5)/N-.5;v=(y+.5)/N-.5
    n1=nz(fbm(N,5,7,.6));n2=nz(fbm(N,40,5,.7));n3=nz(fbm(N,220,2,.7));edge=lambda d,w:np.clip(d/w+.5,0,1)
    f9=ImageFont.truetype(f'{S}/fonts/noto.ttf',100);f9.set_variation_by_axes([900])
    def txt(s,cx,cy,h):
        f=ImageFont.truetype(f'{S}/fonts/noto.ttf',int(h*N));f.set_variation_by_axes([900]);m=Image.new('L',(N,N));ImageDraw.Draw(m).text(((cx+.5)*N,(cy+.5)*N),s,font=f,fill=255,anchor='mm');return nd.gaussian_filter(np.asarray(m).astype(np.float32)/255,1.2)
    def box(hw,hh,cx=0,cy=0,r=0): qx=np.abs(u-cx)-hw+r;qy=np.abs(v-cy)-hh+r;return r-(np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0))
    def iron(H,m,rust=.5):
        ao=np.clip(1-(nd.gaussian_filter(H,7)-H)*1.6,.35,1.25);r_=ramp(n1*.6+n2*.4,.42,.62)*rust;g=np.array([.215,.205,.195]);ru=np.array([.27,.175,.115]);hi=ramp(H,.75,1.)*.10
        c=(g*(1-r_[...,None])+ru*r_[...,None])*(ao*(.75+.5*n3))[...,None]+hi[...,None];d=ramp(1-H,.45,1)*ramp(n2,.35,.65);c=c*(1-.55*d[...,None])+np.array([.24,.225,.20])*.55*d[...,None];return c,np.clip(.62-.22*ramp(H,.7,1.)+.2*r_,.2,1)
    def conc(t=.47): 
        c=t*(.72+.36*n1+.18*(n3-.5)+.2*(n2-.5));return np.dstack([c*1.02,c,c*.95]),np.full((N,N),.86)
    def asp(t): c=t*(.8+.7*(n3-.35)+.3*(n1-.5));return np.dstack([c,c,c*1.02]),np.full((N,N),.9)
    CA=[];CN=[];CK=[]
    def put(H,C,R,al,sc):
        # H: 高度（mm），sc：格子公尺數
        h=nd.gaussian_filter(H,1.0);gx=np.gradient(h,axis=1);gy=np.gradient(h,axis=0);k=N/(sc*1000)*1.5;nx=-gx*k;ny=gy*k;l=np.sqrt(nx*nx+ny*ny+1);nn=np.dstack([.5+.5*nx/l,.5+.5*ny/l,R]);D=lambda a:a.reshape(512,2,512,2,-1).mean((1,3))
        CA.append(D(np.sqrt(np.clip(C,0,1))));CN.append(D(nn));CK.append(D(al[...,None])[...,0])
    rr=np.hypot(u,v);th=np.arctan2(v,u);jag=(n1-.5)*.03+(n2-.5)*.02
    def rnd(R,sc,pat,tx,sur,rust=.5,ring=.055):
        f=R/sc;cov=edge(f-rr,.004);gap=np.exp(-((rr-f)/(.008/sc))**2);fr=edge(f+ring/sc-rr,.004);H=pat*cov
        inner=edge(f*.93-rr,.004);H=H*inner+cov*(1-inner)*.9
        if tx: q=txt(tx[0],0,tx[1]/sc,tx[2]/sc);z=box(tx[2]*len(tx[0])*.56/sc,tx[2]*.62/sc,0,tx[1]/sc,.02/sc);zz=edge(z,.004);H=H*(1-zz)+zz*(.15+.85*q)
        H=np.where(cov>.5,H,.85);ci,ri=iron(H,cov,rust);sm,sr,sd=sur;ci*=(1-.8*gap)[...,None];C=ci*fr[...,None]+sm*(1-fr[...,None]);R_=ri*fr+sr*(1-fr);al=np.maximum(fr,edge(sd,.012));Hm=(H*5-7*gap)*fr;put(Hm,C,R_,al,sc)
    sq=lambda h,sc:box(h/sc,h/sc,0,0,.03/sc)+jag*.35;ci=lambda h,sc:h/sc-rr+jag
    S0=1.3
    lug=lambda s:np.clip(np.sin((u*S0+v*S0)*math.tau/s)*np.sin((u*S0-v*S0)*math.tau/s)*3,0,1)
    rad=np.clip(np.cos(th*24)*3,0,1)*(np.sin(rr*S0*math.tau/.075)>-.3);ringp=np.clip(np.sin(rr*S0*math.tau/.05)*2.5,0,1)*np.clip(np.cos(th*6)*8+6,0,1)
    grid=np.clip(3*(np.abs(((u*S0/.045)%1)-.5)*2-.35),0,1)*np.clip(3*(np.abs(((v*S0/.045)%1)-.5)*2-.35),0,1)
    rnd(.35,S0,rad,('污水',0,.13),(*conc(.44),sq(.56,S0)),.5);rnd(.35,S0,lug(.085),('雨水',0,.13),(*asp(.085),ci(.60,S0)),.75);rnd(.33,S0,grid,('電信',.0,.10),(*conc(.40),ci(.54,S0)),.35);rnd(.37,S0,ringp,('電力',0,.12),(*asp(.12),sq(.60,S0)),.6)
    # 4 方形雙片花紋鋼板＋淺色水泥框（仁愛路常見）
    def plate(sc,hw,hh,nx_,ny_,s,seed,tx=None,sur=.50,pad=.17):
        d=box(hw/sc,hh/sc);cov=edge(d,.003);a=u*sc/.034;b=v*sc/.034;ch=((np.floor(a)+np.floor(b))%2);fa=a%1-.5;fb=b%1-.5;p=np.where(ch>0,np.clip(1.6-np.abs(fa+fb)*7,0,1)*(np.abs(fa-fb)<.62),np.clip(1.6-np.abs(fa-fb)*7,0,1)*(np.abs(fa+fb)<.62))
        H=.35+.65*p;gap=np.exp(-(d/(.007/sc))**2);px=((u*sc+hw)/(2*hw)*nx_)%1;py=((v*sc+hh)/(2*hh)*ny_)%1;j=np.minimum(np.minimum(px,1-px)*2*hw/nx_,np.minimum(py,1-py)*2*hh/ny_);gap=np.maximum(gap,np.exp(-(j/.006)**2)*cov);fr2=edge(j-.022,.006);H=H*fr2+(1-fr2)*.9
        for i in range(nx_):
            for k in(-1,1): H*=1-edge(box(.022/sc,.010/sc,(-hw+(i+.5)*2*hw/nx_)/sc,k*hh*.72/sc,.008/sc),.004)
        if tx: q=txt(tx,0,0,.09/sc);z=edge(box(.10*len(tx)*.55/sc,.065/sc,0,0),.004);H=H*(1-z)+z*(.3+.7*q)
        cI,rI=iron(H,cov,.55);cI=cI*1.25;cC,rC=conc(sur);cI*=(1-.85*gap)[...,None];fr=edge(d+.03/sc,.003);C=cI*fr[...,None]+cC*(1-fr[...,None]);o=edge(box((hw+pad)/sc,(hh+pad)/sc,0,0,.02/sc)+jag*.25,.008);seam=np.exp(-((box((hw+pad)/sc,(hh+pad)/sc)+jag*.25)/.006)**2);C*=(1-.5*seam)[...,None];put((H*4-8*gap)*fr,C,rI*fr+rC*(1-fr),np.maximum(o,fr),sc)
    plate(S0,.40,.40,2,1,1,1);plate(S0,.44,.30,3,1,1,2,None,.42,.12)
    # 6 制水閥：方形水泥座內小圓蓋；7 消防栓：黃框
    sc=.8;S0=sc;rnd(.115,sc,lug(.05),('水',0,.10),(*conc(.50),sq(.24,sc)),.7,.02)
    d=box(.24/sc,.17/sc);cov=edge(d,.004);H=.5+.5*np.clip(np.sin(u*sc*math.tau/.03)*2,0,1);q=txt('消防栓',0,0,.105/sc);z=edge(box(.19/sc,.07/sc),.004);H=H*(1-z)+z*(.2+.8*q);c,r=iron(H,cov,.4);wy=ramp(n2*.6+n1*.4,.30,.42);ye=np.array([.62,.42,.03]);gap=np.exp(-(d/(.006/sc))**2);c*=(1-.8*gap)[...,None];red=np.array([.48,.05,.03]);c=c*(1-.8*wy[...,None])+red*.8*wy[...,None]*(1-(z*q)[...,None])+np.array([.75,.73,.7])*(z*q*wy)[...,None]*.8
    sC,sR=asp(.10);yb=edge(box(.37/sc,.30/sc),.004)*(1-edge(box(.30/sc,.23/sc),.004));sC=sC*(1-(yb*wy)[...,None])+ye*(yb*wy)[...,None];put((H*3-6*gap)*cov,c*cov[...,None]+sC*(1-cov[...,None]),r*cov+sR*(1-cov),np.maximum(cov,np.maximum(yb*wy,edge(box(.30/sc,.23/sc)+jag*.3,.01))),sc)
    # 8 新補瀝青、9 舊水泥補塊
    d=box(.45,.45)+jag*.5;c,r=asp(.052);tar=np.exp(-((d-.010)/.012)**2)*ramp(n2,.2,.4);c=c*(1-tar[...,None])+.018*tar[...,None];put(edge(d,.02)*4+n3*1.5,c,r-.45*tar,edge(d,.008),1.6)
    d=box(.45,.45)+jag*.6;c,r=conc(.42);cr=np.exp(-((v-.06*np.sin(u*9)-.1*(n1-.5)*4)/.003)**2);c*=(1-.6*cr-.5*np.exp(-(d/.006)**2))[...,None];put(edge(d,.02)*2-cr*3,c,r,edge(d,.008),1.6)
    # 10 油漬、11 煞車胎痕（長 6m）、12 灌縫瀝青
    al=ramp(1-rr*2.05+(n1-.5)*.9+(n2-.5)*.35,.15,.75)*.62;z=np.zeros((N,N));put(z,np.full((N,N,3),.012),np.full((N,N),.42),al,1)
    tr=lambda c:edge(.075-np.abs(u-c-.02*np.sin(v*3)),.02)*(.55+.45*np.clip(np.sin((u-c)*200)*2,0,1));al=np.maximum(tr(-.30),tr(.30))*ramp(.5-np.abs(v),0,.22)*(.35+.65*ramp(n1*.5+n3*.5,.3,.7))*.62;put(z,np.full((N,N,3),.010),np.full((N,N),.6),al,3)
    w=.018+.012*n1;c0=.22*(nz(fbm(N,3,6,.62))[:,:1]-.5)*2;d1=w-np.abs(u-c0);c1=.18*(nz(fbm(N,4,6,.6))[:1,:]-.5)*2;d2=np.where((u>c0)&(u<.46),w*.8-np.abs(v-c1-.1),-1);d=np.maximum(d1,d2);al=edge(d,.008)*ramp(.5-np.abs(v),.0,.03);put(edge(d,.02)*2.5,np.full((N,N,3),.014)+n3[...,None]*.012,np.full((N,N),.30),al*.96,2)
    # 13 導盲定位磚、14 導盲引導磚（30cm 一塊，格子 60cm）
    for k in(0,1):
        a=(u+.5)*2%1;b=(v+.5)*2%1;j=np.minimum(np.minimum(a,1-a),np.minimum(b,1-b));gr=1-ramp(j,.008,.022)
        if k==0: q=np.hypot(a*6%1-.5,b*6%1-.5);H=ramp(.36-q,0,.09)
        else: H=ramp(.27-np.abs(a*4%1-.5),0,.08)*ramp(.44-np.abs(b-.5),0,.02)
        t=1.12+.28*(n1-.5)+.16*(n3-.5);dirt=ramp(n1*.5+n2*.5,.45,.7)*.35;c=np.dstack([.60*t,.40*t,.055*t]);c=c*(1-dirt[...,None])+np.array([.16,.13,.09])*dirt[...,None];c*=(1-.65*gr)[...,None]*(.82+.18*H)[...,None];put(H*5-3*gr,c,np.full((N,N),.62),np.ones((N,N)),.6)
    # 15 落葉
    li=Image.open(glob.glob(f'{S}/acg/LeafSet024/*Color.jpg')[0]).convert('RGB');lo=Image.open(glob.glob(f'{S}/acg/LeafSet024/*Opacity.jpg')[0]).convert('L');W=li.width;lb,nl=nd.label(nd.binary_opening(np.asarray(lo)>128,iterations=2));bb=[s for s in nd.find_objects(lb) if (s[0].stop-s[0].start)*(s[1].stop-s[1].start)>W*W*.012][:9];print('leaves',len(bb))
    cv=Image.new('RGBA',(N,N));
    for i in range(135):
        s=random.choice(bb);b=(s[1].start,s[0].start,s[1].stop,s[0].stop);a=np.asarray(li.crop(b)).astype(np.float32)/255;l=a.mean(2,keepdims=True);t=random.choice([(1.15,.78,.36),(1.0,.60,.28),(.72,.45,.26),(1.05,.98,.42),(.55,.38,.24)]);a=np.clip(l*np.array(t)*1.5,0,1);im=Image.fromarray((a*255).astype(np.uint8)).convert('RGBA');im.putalpha(lo.crop(b));k=random.uniform(46,84)/max(im.size);im=im.resize((max(4,int(im.width*k)),max(4,int(im.height*k*random.uniform(.5,1)))),Image.LANCZOS).rotate(random.uniform(0,360),expand=True,resample=Image.BICUBIC)
        r=random.gauss(0,.2);p=(int(min(N-90,max(4,(random.gauss(.5,.19))*N))),int(min(N-90,max(4,random.gauss(.5,.19)*N))));sh=Image.new('RGBA',im.size,(0,0,0,0));sh.putalpha(im.getchannel('A').point(lambda q:q*.55));cv.alpha_composite(sh,(p[0]+3,p[1]+4));cv.alpha_composite(im,p)
    a=np.asarray(cv).astype(np.float32)/255;H=a[...,3]*(a[...,:3].mean(2))*6;put(nd.gaussian_filter(H,1),a[...,:3]**2.2,np.full((N,N),.72),a[...,3],1.4)
    G=lambda L:np.block([[L[r*4+c] for c in range(4)] for r in range(4)]) if L[0].ndim==2 else np.concatenate([np.concatenate(L[r*4:r*4+4],1) for r in range(4)],0)
    print('iron',len(CA));save(G(CA),'rd_i',86);save(G(CN),'rd_j',84);save(G(CK),'rd_k',88)
# ---------- 人行道鋪面
if 'w' in ONLY:
    N=1024;y,x=np.mgrid[0:N,0:N].astype(np.float32);n1=nz(fbm(N,5,7,.6));n3=nz(fbm(N,200,3,.75))
    def pav(cols,rows,bond,pal,seed,jw,spk=.35,TM=2.0):
        r=np.random.default_rng(seed);b=np.floor(y*rows/N).astype(int);xx=x*cols/N+(b%2)*bond;a=np.floor(xx).astype(int)%cols;fx=xx%1;fy=y*rows/N%1;id_=b*cols+a;k=r.random(rows*cols);k2=r.random(rows*cols);P=np.array(pal);pi=r.integers(0,len(pal),rows*cols)
        dx=np.minimum(fx,1-fx)*TM/cols;dy=np.minimum(fy,1-fy)*TM/rows;d=np.minimum(dx,dy);H=ramp(d,jw*.35,jw*1.6);c=P[pi[id_]]*(.84+.30*k[id_])[...,None]*(1+spk*(n3-.5)+.30*(n1-.5))[...,None];g=1-H;c=c*(1-.80*g[...,None])+np.array([.085,.080,.065])*.80*g[...,None];h=H*4+(k2[id_]-.5)*1.6*H+n3*.7
        gx=np.gradient(nd.gaussian_filter(h,.8,mode='wrap'),axis=1);gy=np.gradient(nd.gaussian_filter(h,.8,mode='wrap'),axis=0);q=N/(TM*1000)*1.4;nx=-gx*q;ny=gy*q;l=np.sqrt(nx*nx+ny*ny+1);return np.sqrt(np.clip(c,0,1)),np.dstack([.5+.5*nx/l,.5+.5*ny/l,.72+.15*(1-H)+.1*(n3-.5)])
    a0=pav(10,20,.5,[(.30,.295,.28),(.26,.255,.245),(.34,.33,.31)],1,.004)       # 灰色透水磚 20×10
    a1=pav(10,20,.5,[(.29,.115,.085),(.25,.105,.08),(.33,.15,.11),(.27,.24,.22)],2,.004) # 紅灰混色磚
    a2=pav(4,4,0,[(.36,.345,.325),(.33,.32,.305),(.385,.37,.345)],3,.005,.55)     # 50×50 花崗石板
    c=acg('PavingStones128','Color',mode='RGB')**2.2;m=c.mean((0,1));c=c*(np.array([.31,.30,.28])/m);n=acg('PavingStones128','NormalGL',mode='RGB');rg=acg('PavingStones128','Roughness');a3=(np.sqrt(np.clip(c,0,1)),np.dstack([n[...,:2],.45+rg*.45]))
    q=lambda i:np.concatenate([np.concatenate([a0[i],a1[i]],1),np.concatenate([a2[i],a3[i]],1)],0)
    save(q(0),'rd_w',82);save(q(1),'rd_x',82)
