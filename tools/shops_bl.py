# 16 種店面內裝（Cycles）：blender -b --python shops_bl.py -- <scratch> <ids|all> [resx] [spp]；GPU=第幾張卡
import bpy,bmesh,sys,math,random,os,numpy as np
A=sys.argv[sys.argv.index('--')+1:];S=A[0];IDS=range(20) if A[1]=='all' else [int(x) for x in A[1].split(',')];RX=int(A[2]) if len(A)>2 else 1024;SPP=int(A[3]) if len(A)>3 else 64
W,H,D=4.0,3.2,5.0;OUT=S+'/shop';os.makedirs(OUT,exist_ok=True)
class B: # 依材質分桶；每面一個頂點色
    def __init__(s): s.b={};s.t=[]
    def f(s,m,vs,c):
        v,F,C=s.b.setdefault(m,([],[],[]));i=len(v);v+=vs;F.append(tuple(range(i,i+len(vs))));C.append(c)
    def box(s,m,x,y,z,sx,sy,sz,c,a=0):
        X,Y,Z=sx/2,sy/2,sz/2;ca,sa=math.cos(a),math.sin(a);P=[(x+p*ca-q*sa,y+p*sa+q*ca,z+r) for p,q,r in((-X,-Y,-Z),(X,-Y,-Z),(X,Y,-Z),(-X,Y,-Z),(-X,-Y,Z),(X,-Y,Z),(X,Y,Z),(-X,Y,Z))]
        for F in((0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7),(3,2,1,0)): s.f(m,[P[k] for k in F],c)
    def cyl(s,m,p,q,r,c,n=14,r2=None):
        a=np.array(p,float);b=np.array(q,float);d=b-a;d/=np.linalg.norm(d);u=np.cross(d,[0,0,1] if abs(d[2])<.9 else [1,0,0]);u/=np.linalg.norm(u);w=np.cross(d,u);r2=r if r2 is None else r2
        R=[[tuple(o+rr*(math.cos(t)*u+math.sin(t)*w)) for t in[math.tau*k/n for k in range(n)]] for o,rr in((a,r),(b,r2))]
        for k in range(n): s.f(m,[R[0][k],R[1][k],R[1][(k+1)%n],R[0][(k+1)%n]],c)
        s.f(m,R[0],c);s.f(m,R[1][::-1],c)
    def sph(s,m,x,y,z,r,c,sz=1,n=12):
        P=[[(x+r*math.sin(a)*math.cos(b),y+r*math.sin(a)*math.sin(b),z+r*sz*math.cos(a)) for b in[math.tau*k/n for k in range(n)]] for a in[math.pi*j/(n//2) for j in range(n//2+1)]]
        for j in range(n//2):
            for k in range(n): s.f(m,[P[j][k],P[j+1][k],P[j+1][(k+1)%n],P[j][(k+1)%n]],c)
    def bush(s,x,y,z0,z1,r,n=420,sz=.055):
        R=s.R
        for _ in range(int(n)):
            a=R.uniform(0,math.tau);t=R.random();q=r*(.35+.65*math.sin(math.pi*min(1,t*.85+.12)))*math.sqrt(R.random());c=np.array((x+math.cos(a)*q,y+math.sin(a)*q,z0+(z1-z0)*t));d=np.array((math.cos(a)*.8+R.uniform(-.5,.5),math.sin(a)*.8+R.uniform(-.5,.5),R.uniform(-.5,.7)));d/=np.linalg.norm(d);u=np.cross(d,(R.uniform(-.4,.4),R.uniform(-.4,.4),1));u/=np.linalg.norm(u);w=np.cross(u,d);l=sz*R.uniform(.7,1.5);g=R.uniform(.6,1.4);k=(.045*g,.15*g,.028*g)
            P=[c,c+d*l*.55+u*l*.34+w*l*.05,c+d*l*1.25-w*l*.12,c+d*l*.55-u*l*.34+w*l*.05];s.f('lf',[tuple(q) for q in P],k)
        for _ in range(5): a=R.uniform(0,math.tau);s.cyl('d',(x,y,z0-.05),(x+math.cos(a)*r*.4,y+math.sin(a)*r*.4,z0+(z1-z0)*.8),.008,(.12,.08,.04),5)
    def torus(s,m,x,y,z,R_,r,c,ax='x',n=24,k2=10):
        def p(a,b): u,v,w=(R_+r*math.cos(b))*math.cos(a),(R_+r*math.cos(b))*math.sin(a),r*math.sin(b);return (x+w,y+u,z+v) if ax=='x' else (x+u,y+w,z+v) if ax=='y' else (x+u,y+v,z+w)
        for a in range(n):
            for b in range(k2): s.f(m,[p(math.tau*(a+i)/n,math.tau*(b+j)/k2) for i,j in((0,0),(1,0),(1,1),(0,1))],c)
    def img(s,file,x,y,z,w,h,e=0,yaw=0): s.t.append((file,x,y,z,w,h,e,yaw))
def hsv(h,s,v): import colorsys;return colorsys.hsv_to_rgb(h%1,s,v)
WHT=(.78,.78,.76);STL=(.62,.63,.64);DK=(.04,.04,.045);WOOD=(.36,.20,.10);RED=(.55,.03,.03)
class Sh(B):
    def __init__(s,i): super().__init__();s.R=random.Random(i*41+7);s.i=i;s.light=[]
    def room(s,wall=WHT,floor=(.42,.40,.37),ceil=(.7,.7,.68),tile=.6):
        s.box('d',W/2,D+.05,H/2,W,.1,H,wall);s.box('d',-.05,D/2,H/2,.1,D,H,wall);s.box('d',W+.05,D/2,H/2,.1,D,H,wall);s.box('d',W/2,D/2,3.02,W,D,.06,ceil)
        n=int(W/tile);m=int(D/tile)
        for a in range(n+1):
            for b in range(m+1): v=s.R.uniform(.92,1.05);s.box('g',(a+.5)*tile,(b+.5)*tile,-.01,tile-.008,tile-.008,.02,tuple(c*v for c in floor))
        s.box('d',W/2,D/2,-.03,W,D,.02,tuple(c*.5 for c in floor))
    def led(s,n=2,c=(1,.97,.90),p=9,ys=(1.2,2.7,4.2),w=1.2,d=.3):
        for y in ys:
            for k in range(n): x=W*(k+.5)/n;s.box('e%g'%p,x,y,2.975,w,d,.02,c)
    def glassfront(s,door=1,fr=STL,top=.35,post=1):
        for x in(.04,W-.04)+((W*.34,W*.66) if door else ()): s.box('m',x,.03,H/2-.1,.06,.08,H-.2,fr)
        for z in(.06,H-top,H-.03): s.box('m',W/2,.03,z,W,.08,.07 if z>1 else .12,fr)
        if door:
            s.box('m',W/2,.02,.4,.0+W*.32,.05,.05,fr);s.box('m',W/2,.02,1.0,.03,.06,2.2,fr)
            for x in(-.12,.12): s.cyl('m',(W/2+x,-.05,.85),(W/2+x,-.05,1.45),.018,STL)
        P=s.R.sample([.40,.98,3.02,3.6],post)
        for k in range(post): x=P[k];s.img('menu%d'%s.R.randrange(4,12),x,.0,s.R.uniform(1.1,1.75),.42,.56)
    def goods(s,x,y,z,w,h,dp,ax=0,hue=None,sat=.75):
        """一層貨架商品，朝 -y（ax=0）或 ±x（ax=1/-1）"""
        R=s.R;u=0
        while u<w-.05:
            t=R.random();bw=R.uniform(.07,.18);bh=R.uniform(.5,.93)*h;c=hsv(R.random() if hue is None else hue+R.uniform(-.06,.06),R.uniform(.25,1)*sat,R.uniform(.25,.85));c2=R.choice([WHT,(.7,.6,.1),RED,hsv(R.random(),.8,.5)]);n=max(1,int(R.choice([1,2,3])))
            for _ in range(n):
                if u>w-bw: break
                px,py=(x+u+bw/2,y) if ax==0 else (x,y+u+bw/2)
                if t<.35:
                    r=bw*.42;s.cyl('g',(px,py,z),(px,py,z+bh*.72),r,c,10);s.cyl('g',(px,py,z+bh*.72),(px,py,z+bh),r,c2,10,r*.45);s.cyl('d',(px,py,z+bh*.22),(px,py,z+bh*.55),r*1.03,c2,10)
                else:
                    sx,sy=(bw*.93,dp) if ax==0 else (dp,bw*.93);s.box('g',px,py,z+bh/2,sx,sy,bh,c)
                    if ax==0: s.box('d',px,py-dp/2-.001,z+bh*R.uniform(.4,.65),bw*.7,.004,bh*R.uniform(.15,.35),c2)
                    else: s.box('d',px-ax*(dp/2+.001),py,z+bh*.55,.004,bw*.7,bh*.28,c2)
                u+=bw
            u+=R.uniform(.0,.02)
    def shelf(s,x,y,w,h=2.1,n=5,dp=.38,ax=0,c=WHT,hue=None,lit=0,sat=.75):
        cx,cy=(x+w/2,y) if ax==0 else (x,y+w/2);sx,sy=(w,dp) if ax==0 else (dp,w);bk=.5*dp
        if ax==0: s.box('d',cx,cy+bk,h/2+.05,w,.02,h,c)
        else: s.box('d',cx+ax*bk,cy,h/2+.05,.02,w,h,c)
        for k in range(n+1):
            z=.12+(h-.1)*k/n;s.box('g',cx,cy,z,sx,sy,.03,c)
            if ax==0: s.box('d',cx,cy-dp/2-.006,z,w,.01,.045,(.7,.6,.12) if hue is None else WHT)
            if lit and k: s.box('e4',cx if ax==0 else cx-ax*dp*.35,cy-dp*.35 if ax==0 else cy,z-.025,w*.95 if ax==0 else .03,.03 if ax==0 else w*.95,.012,(1,.96,.88))
            if k<n: s.goods(x if ax==0 else x,y,z+.015,w,(h-.1)/n-.05,dp*.7,ax,hue,sat) if ax==0 else s.goods(x,y,z+.015,w,(h-.1)/n-.05,dp*.7,ax,hue,sat)
    def table(s,x,y,c=STL,n=4,st=RED,r=.36):
        s.box('m' if c==STL else 'g',x,y,.74,.95,.62,.035,c);[s.cyl('m',(x+a,y+b,0),(x+a,y+b,.73),.018,STL,6) for a in(-.4,.4) for b in(-.25,.25)]
        for a,b in((-.28,-.55),(.28,-.55),(-.28,.55),(.28,.55))[:n]: s.cyl('g',(x+a,y+b,.40),(x+a,y+b,.45),.16,st,16);[s.cyl('g',(x+a+p*.13,y+b+q*.13,0),(x+a+p*.10,y+b+q*.10,.41),.014,st,6) for p in(-1,1) for q in(-1,1)]
        s.cyl('g',(x-.3,y,.76),(x-.3,y,.92),.035,(.6,.12,.05),10);s.cyl('g',(x-.18,y+.05,.76),(x-.18,y+.05,.90),.03,DK,10);s.cyl('m',(x+.3,y+.1,.76),(x+.3,y+.1,.88),.05,STL,12)
    def pend(s,x,y,z,c=(1,.72,.38),sh=DK,p=26): s.cyl('d',(x,y,z+.2),(x,y,3),.006,DK,5);s.cyl('m',(x,y,z+.02),(x,y,z+.2),.17,sh,20,.05);s.sph('e%g'%p,x,y,z+.03,.055,c)
def shop(i):
    s=Sh(i);R=s.R
    if i==0:
        s.room(floor=(.62,.62,.60));s.led(3,p=8);s.shelf(.22,1.0,3.6,2.3,6,.36,-1,lit=1)
        for k in range(4): s.box('m',.42,1.0+.9*k,1.25,.04,.05,2.3,STL)
        for y in(1.5,2.9): s.shelf(1.0,y,1.4,1.45,4,.42);s.shelf(2.55,y,.0+.6,1.3,3,.42)
        s.box('g',3.45,1.5,.5,.75,1.9,1.0,(.75,.75,.73));s.box('g',3.45,1.5,1.02,.85,2.0,.05,(.16,.38,.22));s.box('d',3.35,1.0,1.2,.3,.28,.3,DK);s.box('e3',3.5,1.9,1.25,.4,.5,.35,(1,.62,.25));s.shelf(1.0,4.7,2.8,2.4,6,.4,lit=1)
        s.img('menu4',2.9,.9,2.45,.5,.5,1);s.glassfront(post=2)
        for z,c in((2.86,(.02,.36,.14)),(2.98,(.75,.45,.02)),(3.10,(.02,.36,.14))): s.box('g',W/2,-.02,z,W,.03,.11,c)
    elif i==1:
        s.room((.16,.32,.24),(.30,.28,.25));s.led(2,p=6,ys=(.9,2.4));s.box('g',W/2,.45,.52,W-.3,.6,1.04,(.72,.70,.62));s.box('g',W/2,.45,1.06,W-.2,.72,.05,WOOD);[s.box('d',.35+.22*k,.14,.52,.2,.02,.9,WOOD) for k in range(16)]
        for k in range(5): x=.5+.17*k;h=R.uniform(.35,.6);s.cyl('g',(x,.5,1.08),(x,.5,1.08+h),.05,WHT,16,.062)
        for k in range(3): x=1.7+k*.34;s.cyl('m',(x,.55,1.08),(x,.55,1.55),.13,STL,24);s.cyl('m',(x,.55,1.55),(x,.55,1.62),.14,DK,24,.05)
        s.box('m',3.2,.55,1.35,.55,.4,.55,STL);s.box('e2',3.2,.345,1.45,.36,.01,.2,(.2,.7,1));s.box('d',2.75,.3,1.2,.2,.05,.26,DK)
        s.shelf(.4,2.0,3.2,2.0,4,.35,hue=.1,lit=1);[s.img('menu0',.72+k*1.28,.62,2.42,1.2,.8,1.6) for k in range(3)]
        for k in range(6): s.pend(.5+k*.6,.35,1.95,p=16)
    elif i==2:
        s.room((.66,.66,.60),(.40,.30,.26),tile=.3);s.led(2,(.96,1,.95),8);s.box('m',1.15,.35,.45,1.9,.62,.9,STL);s.box('m',1.15,.35,.92,2.0,.7,.04,STL);[s.box('m',.22+.62*k,.03,.45,.57,.02,.78,(.72,.73,.74)) for k in range(4)];s.img('menu1',1.15,.015,.5,.95,.62);s.box('g',1.15,-.02,2.72,2.3,.05,.30,RED)
        for x in(.5,1.05): s.cyl('m',(x,.35,.94),(x,.35,1.22),.22,STL,28);s.cyl('d',(x,.35,1.2),(x,.35,1.205),.20,(.35,.17,.06),28);s.torus('m',x,.35,1.22,.22,.012,STL,'z')
        s.box('g',1.75,.4,1.18,.55,.42,.5,(.6,.68,.68));s.box('e3',1.75,.4,1.42,.5,.36,.02,(1,.7,.3));[s.sph('g',1.55+.1*(k%5),.3+.09*(k//5),1.02,.05,R.choice([(.35,.13,.04),(.45,.22,.08),(.5,.42,.30)])) for k in range(15)]
        for x,y in((2.9,1.2),(1.1,2.2),(2.8,2.7),(1.2,3.7),(2.9,4.1)): s.table(x,y)
        s.img('menu1',1.1,4.9,2.0,1.7,1.1);s.img('menu1',3.0,4.9,2.0,1.4,.95);s.box('m',.5,3.4,2.5,.3,.3,.35,DK);[s.box('d',W-.02,1+.35*k,2.1,.02,.26,.9,R.choice([(.75,.72,.60),RED,(.7,.55,.1)])) for k in range(9)]
        s.box('e6',.28,.05,2.55,.36,.05,.8,(1,.25,.12))
    elif i==3:
        s.room((.74,.80,.76),(.60,.62,.60));s.led(3,p=8);s.shelf(.25,.9,3.8,2.2,6,.36,-1,lit=1,sat=.5);s.shelf(W-.25,.9,3.8,2.2,6,.36,1,lit=1,hue=.45,sat=.5);s.box('g',W/2,3.4,.52,2.0,.5,1.04,WHT);s.box('g',W/2,3.13,.6,1.8,.02,.6,(.02,.36,.18));s.shelf(1.0,4.7,2.0,1.9,5,.35,hue=.35,sat=.4,lit=1)
        s.box('e7',W/2,4.8,2.45,.62,.05,.2,(.1,1,.4));s.box('e7',W/2,4.8,2.45,.2,.05,.62,(.1,1,.4));s.shelf(1.55,1.7,.9,1.2,3,.4,sat=.6);s.img('menu9',.62,.0,1.5,.5,.68);s.glassfront(post=2)
        s.box('g',W/2,-.02,2.98,W,.03,.36,(.02,.36,.18))
    elif i==4:
        for k in range(44): z=.02+k*.066;s.cyl('m2',(0,.10,z),(W,.10,z),.036,tuple(c*R.uniform(.88,1.05) for c in(.40,.45,.46)),8)
        s.box('m',.05,.03,H/2,.1,.14,H,STL);s.box('m',W-.05,.03,H/2,.1,.14,H,STL);s.box('m',W/2,.06,.05,W,.07,.10,STL);s.box('m2',W/2,-.02,3.04,W,.3,.32,(.42,.46,.47));s.box('d',.55,.0,1.35,.26,.12,.34,RED);s.box('d',.55,-.07,1.44,.18,.01,.03,DK);[s.img('menu%d'%m,x,.045,z,.2,.27) for m,x,z in((8,1.3,1.3),(6,1.55,1.24),(11,3.2,1.5))];s.box('d',2.0,.055,1.0,.12,.02,.05,DK);s.light.append((W/2,-3,3.2,130))
    elif i==5:
        s.room((.50,.52,.52),(.22,.22,.22),tile=1);s.led(3,(.95,.98,1),9)
        for k in range(9): s.torus('d',.3+(k%3)*.0,1.0+.36*(k%5),1.75+.62*(k//5),.25,.075,(.02,.02,.022),'x')
        for k in range(6): s.torus('d',3.45,1.2,.09+.15*k,.24,.075,(.022,.022,.024),'z');s.torus('d',2.85,1.35,.09+.15*k if k<4 else .1,.24,.075,(.022,.022,.024),'z')
        s.shelf(.8,4.7,3.0,2.2,5,.4,hue=.02);s.box('g',3.5,3.0,.5,.55,1.2,1.0,RED);[s.box('m',3.21,3.0,.15+.16*k,.02,1.1,.02,STL) for k in range(6)];s.box('g',.42,3.4,.45,.5,1.4,.9,(.1,.2,.4))
        for X,c in((1.35,(.55,.02,.02)),(2.35,(.05,.16,.42))): # 機車（側身）
            y=2.2;[s.torus('d',X,y+a,.27,.19,.06,(.02,.02,.02),'x') or s.cyl('m',(X-.03,y+a,.27),(X+.03,y+a,.27),.13,STL,20) for a in(-.62,.62)]
            s.box('g',X,y,.36,.24,.62,.06,c);s.sph('g',X,y+.48,.62,.24,c,1.0,16);s.box('g',X,y+.25,.70,.24,.62,.09,DK);s.box('g',X,y-.42,.62,.34,.07,.62,c,0);s.sph('g',X,y-.50,.92,.13,c,1,14);s.sph('e2',X,y-.60,.92,.07,(1,.95,.8));s.cyl('d',(X-.33,y-.38,1.02),(X+.33,y-.38,1.02),.02,DK,8);[s.cyl('m',(X+a*.2,y-.38,1.02),(X+a*.28,y-.36,1.24),.008,STL,6) or s.sph('m',X+a*.29,y-.36,1.28,.06,DK) for a in(-1,1)]
        s.img('menu7',3.5,4.4,2.6,.5,.66)
    elif i==6:
        s.room((.72,.68,.62),WOOD,tile=.18);[s.sph('e20',x,y,2.95,.05,(1,.86,.66)) for x in(.7,2,3.3) for y in(.8,2,3.2,4.4)]
        for y0,x0,w in((2.2,.5,1.3),(2.2,2.3,1.3),(3.7,.4,3.2)):
            s.cyl('m',(x0,y0,1.62),(x0+w,y0,1.62),.014,DK,8);[s.cyl('m',(a,y0,0),(a,y0,1.62),.014,DK,8) for a in(x0,x0+w)];u=x0+.06
            while u<x0+w-.05: h=R.uniform(.62,1.05);s.box('d',u,y0,1.58-h/2,.028,.42,h,hsv(R.choice([.02,.08,.55,.6,.95,.1]),R.uniform(.05,.6),R.uniform(.1,.75)),R.uniform(-.25,.25));u+=R.uniform(.035,.06)
        for x,c in((.75,(.62,.10,.16)),(3.25,(.08,.12,.22))): # 人台
            s.cyl('m',(x,.6,0),(x,.6,.75),.02,STL,8);s.cyl('m',(x,.6,0),(x,.6,.02),.18,STL,24);s.cyl('d',(x,.6,.62),(x,.6,1.05),.27,c,24,.13);s.sph('d',x,.6,1.22,.17,c,1.3,18);s.cyl('d',(x,.6,1.4),(x,.6,1.52),.05,(.6,.52,.45),14)
        s.box('g',2,1.5,.42,.9,.6,.84,WHT);[s.box('d',1.75+.25*k,1.5,.88+.02*j,.2,.28,.02,hsv(R.random(),.35,.6)) for k in range(3) for j in range(5)];s.glassfront(fr=DK,post=1)
    elif i==7:
        s.room((.58,.58,.60),(.46,.45,.44));s.led(2,p=7)
        for sd in(0,1):
            X=.03 if sd==0 else W-.03
            for k in range(3): y=1.2+1.25*k;s.box('mir',X,y,1.45,.02,.75,1.25,(.8,.85,.85));[s.box('e6',X+(.02 if sd==0 else -.02),y+a,1.45,.02,.035,1.2,(1,.93,.82)) for a in(-.42,.42)];s.box('g',X+(.17 if sd==0 else -.17),y,.80,.34,.9,.05,WHT);x=X+(.85 if sd==0 else -.85);s.cyl('m',(x,y,0),(x,y,.03),.28,STL,28);s.cyl('m',(x,y,0),(x,y,.45),.05,STL,14);s.box('g',x,y,.50,.52,.52,.13,DK);s.box('g',x+(.25 if sd==0 else -.25),y,.85,.10,.50,.62,DK)
        s.box('g',2,4.4,.5,1.6,.5,1.0,(.35,.10,.20));s.img('menu5',2,4.93,1.9,.7,.95);s.glassfront(post=1)
        s.cyl('e2',(.18,-.02,1.5),(.18,-.02,2.2),.08,WHT,20);[s.cyl('e3',(.18+.0,-.02,1.52+.14*k),(.18,-.02,1.57+.14*k),.083,(1,.05,.05) if k%2 else (.05,.1,1),20) for k in range(5)]
    elif i==8:
        s.room((.52,.55,.46),(.34,.32,.30));s.led(2,(1,.95,.82),7);F=[((.62,.06,.03),.045),((.72,.30,.02),.05),((.60,.50,.04),.045),((.22,.42,.05),.05),((.35,.02,.08),.035),((.70,.38,.10),.06),((.12,.28,.04),.11)]
        for row in range(4):
            y=.25+.42*row;z=.35+.26*row
            for k in range(6):
                x=.36+.655*k;s.box('d',x,y,z-.10,.62,.40,.20,(.36,.24,.12));c,r=R.choice(F);n=int(.58/(2*r));m=max(1,int(.38/(2*r)))
                for a in range(n):
                    for b in range(m): s.sph('g',x-.29+r+a*2*r,y-.17+r+b*2*r,z+r*.6+R.uniform(0,.02),r*.97,tuple(q*R.uniform(.8,1.15) for q in c),1,10)
                s.box('d',x,y-.205,z+.02,.16,.01,.12,WHT)
        for k in range(5): s.pend(.45+k*.78,.55,2.15,sh=RED,p=30)
        s.shelf(.3,4.6,3.4,2.2,4,.4,hue=.12);s.box('d',W/2,-.12,2.98,W,.4,.04,(.5,.05,.04));[s.box('d',.25+.5*k,-.33,2.86,.25,.012,.26,(.55,.04,.03) if k%2 else WHT) for k in range(8)]
    elif i==9:
        s.room((.80,.82,.84),(.55,.56,.58));s.led(3,(.95,.98,1),9)
        for sd in(0,1):
            X=.12 if sd==0 else W-.12
            for r in range(6):
                z=.75+.28*r;s.box('g',X,2.6,z,.2,3.6,.015,WHT);s.box('e5',X,2.6,z+.24,.05,3.6,.012,(.95,.98,1))
                for k in range(16): y=.95+.22*k;c=R.choice([DK,(.25,.12,.05),(.5,.42,.2),(.1,.12,.25)]);[s.torus('g',X+(.06 if sd==0 else -.06),y+a,z+.07,.032,.006,c,'x',14,5) for a in(-.04,.04)]
        for y in(1.5,2.9): s.box('g',2,y,.45,1.4,.5,.9,WHT);s.box('gl',2,y,.98,1.42,.52,.16,(.6,.8,.85));[s.box('g',1.42+.13*k,y,.93,.07,.14,.01,DK) for k in range(10)];s.box('e4',2,y+.24,1.04,1.38,.02,.015,(1,1,1))
        s.img('menu7',1.2,4.93,1.9,.75,1.0,.6);s.img('menu6',2.8,4.93,1.9,.75,1.0,.6);s.glassfront(post=2)
    elif i==10:
        s.room((.62,.56,.46),WOOD,tile=.2);s.led(2,(1,.9,.72),7)
        def books(x,y,w,ax):
            s.box('d',x+(w/2 if ax==0 else 0),y+(w/2 if ax else 0),1.2,w if ax==0 else .04,.04 if ax==0 else w,2.3,WOOD)
            for r in range(7):
                z=.1+.33*r;q=.13;s.box('g',x+(w/2 if ax==0 else -ax*q),y+(w/2 if ax else -q),z,w if ax==0 else .28,.28 if ax==0 else w,.025,WOOD);u=0
                while u<w-.03:
                    t=R.uniform(.012,.04);h=R.uniform(.19,.28);c=hsv(R.random(),R.uniform(.1,.7),R.uniform(.15,.75))
                    if ax==0: s.box('d',x+u+t/2,y-q,z+.015+h/2,t*.94,.19,h,c)
                    else: s.box('d',x-ax*q,y+u+t/2,z+.015+h/2,.19,t*.94,h,c)
                    u+=t
        books(.1,4.8,3.8,0);books(.05,.7,3.9,-1);books(W-.05,.7,3.9,1)
        for y in(1.4,2.8): s.box('g',2,y,.40,1.5,.75,.80,WOOD);[s.box('d',1.42+.29*k,y-.2+.36*j,.82+.012*q,.24,.32,.022,hsv(R.random(),.5,R.uniform(.3,.8)),R.uniform(-.1,.1)) for k in range(5) for j in range(2) for q in range(R.randrange(1,6))]
        s.pend(1.4,1.4,2.1);s.pend(2.6,1.4,2.1);s.glassfront(fr=WOOD,post=1)
    elif i==11:
        s.room((.34,.09,.06),(.18,.12,.10),(.16,.12,.10));[s.pend(x,y,1.75,sh=RED,p=34) for x in(1.0,2.9) for y in(1.1,2.5,3.9)]
        for x in(1.0,2.9):
            for y in(1.1,2.5,3.9): s.table(x,y,WOOD,4,DK);s.cyl('m',(x,y,.76),(x,y,.86),.17,STL,28);s.cyl('d',(x,y,.855),(x,y,.858),.155,(.55,.06,.02),28);[s.cyl('g',(x+a,y+b,.765),(x+a,y+b,.78),.08,WHT,18) for a,b in((.3,-.2),(.36,.15),(-.33,.2))]
        s.box('e2',.55,4.7,1.1,.9,.3,.7,(.1,.45,.7));[s.sph('g',.25+.13*k,4.5,1.0+R.uniform(-.2,.2),.05,(.7,.25,.05),.5) for k in range(6)];s.img('menu3',2.4,4.92,2.0,1.9,1.2,.5);[s.sph('e3',.4+.62*k,.25,2.66,.17,(1,.07,.03),1.15,18) for k in range(6)];[s.box('d',.02 if k<2 else W-.02,0,1.4,.12,.12,2.8,WOOD) for k in(0,2)]
    elif i==12:
        s.room((.62,.52,.42),(.38,.28,.20),(.30,.25,.20),.25);[s.pend(.8+.8*k,1.35,2.0) for k in range(4)];s.led(2,(1,.84,.62),9,ys=(.9,2.2,3.6))
        s.box('g',2.4,1.7,.5,2.9,.65,1.0,WOOD);s.box('g',2.4,1.7,1.02,3.0,.75,.05,(.62,.58,.52));s.box('m',3.0,1.7,1.28,.72,.45,.45,STL);s.box('m',3.0,1.45,1.30,.6,.04,.10,DK);[s.cyl('m',(2.8+.2*k,1.42,1.2),(2.8+.2*k,1.25,1.2),.02,DK,8) for k in range(3)];s.box('gl',1.6,1.6,1.25,1.1,.45,.42,(.7,.8,.8));s.box('e3',1.6,1.6,1.44,1.05,.4,.012,(1,.85,.6))
        [s.sph('g',1.16+.13*(k%8),1.5+.14*(k//8),1.09,.055,R.choice([(.50,.24,.07),(.60,.34,.12),(.35,.13,.04)]),.65) for k in range(16)]
        for r in range(4): s.box('g',2.4,4.7,1.2+.4*r,2.6,.3,.04,WOOD);[s.cyl('g',(1.25+.17*k,4.7,1.22+.4*r),(1.25+.17*k,4.7,1.22+.4*r+R.uniform(.12,.24)),.05,R.choice([WHT,DK,(.4,.2,.1),(.15,.3,.25)]),14) for k in range(14)]
        s.img('menu2',1.0,4.93,2.15,1.5,1.0,.4);s.table(.75,.8,WOOD,2,DK);s.glassfront(fr=DK,post=0)
        s.bush(3.6,.6,.5,1.45,.30,700)
        s.cyl('g',(3.6,.6,0),(3.6,.6,.5),.16,WHT,20,.2)
    elif i==13:
        s.room((.72,.78,.80),(.66,.66,.64));s.led(3,(.96,.99,1),8);s.box('g',2.6,3.4,.55,2.4,.6,1.1,WHT);s.box('g',2.6,3.08,.55,2.2,.02,.7,(.1,.35,.55));s.box('g',2.6,3.4,1.12,2.5,.7,.04,WOOD);[s.box('d',1.9+1.1*k,3.4,1.36,.45,.04,.3,DK) for k in range(2)];[(s.box('g',.45,1.0+.55*k,.45,.5,.5,.06,(.05,.3,.45)),s.box('g',.22,1.0+.55*k,.75,.05,.5,.5,(.05,.3,.45)),s.cyl('m',(.45,1.0+.55*k,0),(.45,1.0+.55*k,.43),.03,STL,8)) for k in range(5)]
        s.box('e4',2.6,4.9,2.2,1.5,.04,.34,(.2,.6,1));s.box('g',3.6,1.2,.35,.5,.5,.7,WHT);s.bush(3.6,1.2,.70,1.55,.30,600);s.box('d',2.0,4.93,1.5,.9,.02,1.2,(.55,.62,.64));s.glassfront(post=1);s.box('fr',.68,.02,1.15,1.2,.012,.42,(.8,.85,.88));s.box('fr',3.32,.02,1.15,1.2,.012,.42,(.8,.85,.88))
    elif i==14:
        s.room((.20,.10,.32),(.10,.10,.13));s.led(2,(.9,.4,1),6,ys=(1.4,3.6))
        for j,y in enumerate((.55,3.3)):
            for k in range(4):
                x=.52+.99*k;c=hsv(.80+.13*k+j*.3,.85,.7);s.box('g',x,y,.42,.90,.8,.84,c);s.box('d',x,y-.41,.5,.5,.02,.3,DK);s.box('e4',x,y-.41,.72,.72,.02,.05,WHT);[s.box('m',x+a,y+b,1.35,.04,.04,1.0,STL) for a in(-.43,.43) for b in(-.38,.38)];s.box('g',x,y,2.0,.94,.84,.34,c);s.box('e7',x,y-.43,2.0,.82,.01,.22,hsv(.13+.2*k,.6,1));s.box('e12',x,y,1.82,.7,.6,.015,WHT);s.cyl('m',(x,y,1.45),(x,y,1.8),.012,STL,6);[s.cyl('m',(x,y,1.45),(x+.08*math.cos(q),y+.08*math.sin(q),1.32),.008,STL,5) for q in(0,2.1,4.2)]
                for _ in range(26): s.sph('d',x+R.uniform(-.33,.33),y+R.uniform(-.28,.28),.92+R.uniform(0,.24),R.uniform(.07,.12),hsv(R.random(),R.uniform(.3,.8),R.uniform(.5,.9)),1,9)
        s.box('e8',W/2,.02,2.96,W-.3,.04,.05,(1,.1,.7));s.box('e8',W/2,.02,2.62,W-.3,.04,.05,(.1,.7,1));s.img('menu5',2,4.93,2.2,.8,1.0,1)
    elif i in(16,17): # 住宅門口：鐵門＋車庫捲門 / 老公寓紅門＋鐵窗
        nw=i==16;wc=(.55,.52,.46) if nw else (.42,.40,.36)
        for a in range(27):
            for b in range(43): s.box('g',.075+.15*a,.05,.037+.075*b,.143,.1,.068,tuple(c*R.uniform(.86,1.08) for c in wc))
        x0,x1=(.2,1.35) if nw else (2.5,3.6);c=(.50,.52,.53) if nw else (.34,.05,.03);cx=(x0+x1)/2;s.box('m2' if nw else 'g',cx,.0,1.12,x1-x0,.06,2.24,c)
        for x in(x0,x1): s.box('m',x,-.03,1.14,.07,.10,2.28,c)
        s.box('m',cx,-.03,2.27,x1-x0+.07,.10,.07,c)
        for k in range(11): z=.18+k*.185;s.box('m',cx,-.05,z,x1-x0-.1,.02,.05 if k%5 else .09,tuple(min(1,q*1.15) for q in c))
        for k in range(7): s.box('m',x0+.12+k*(x1-x0-.24)/6,-.055,1.62,.022,.02,.9,tuple(min(1,q*1.2) for q in c))
        s.box('au',x1-.12,-.08,1.05,.05,.06,.18,(.6,.45,.2));s.box('g',x1+.22,-.04,1.45,.22,.06,.34,(.65,.66,.66));[s.sph('d',x1+.16+.06*(k%3),-.075,1.36+.055*(k//3),.014,DK) for k in range(9)];s.box('d',cx,-.25,2.62,x1-x0+.5,.62,.05,(.50,.52,.53) if nw else (.18,.32,.24));s.box('g',cx,-.06,2.46,.34,.02,.13,(.05,.18,.45));s.box('e5',x1+.22,-.09,2.1,.12,.10,.16,(1,.85,.6))
        if nw:
            for k in range(36): s.cyl('m2',(1.85,-.0,.04+k*.068),(3.85,-.0,.04+k*.068),.037,tuple(q*R.uniform(.9,1.05) for q in(.52,.54,.52)),8)
            s.box('m',2.85,-.05,2.62,2.15,.24,.34,(.5,.52,.53));[s.box('m',x,-.04,1.25,.09,.12,2.5,STL) for x in(1.80,3.90)];s.box('d',2.85,-.045,1.35,.62,.012,.30,(.72,.70,.64));s.box('d',2.85,-.052,1.35,.50,.012,.07,RED);s.box('d',2.85,-.052,1.26,.40,.012,.04,RED)
        else:
            s.box('g',1.2,.0,1.62,1.9,.05,1.25,(.03,.04,.045));[s.box('m',x,-.03,1.62,.05,.08,1.3,(.6,.62,.62)) for x in(.25,.88,1.52,2.15)];[s.cyl('m',(.2+.125*k,-.22,.98),(.2+.125*k,-.22,2.3),.013,(.62,.64,.62),6) for k in range(17)];[s.cyl('m',(.2,-.22,z),(2.2,-.22,z),.016,(.62,.64,.62),6) for z in(.98,1.42,1.86,2.3)];[s.cyl('m',(x,0,z),(x,-.22,z),.016,(.62,.64,.62),6) for x in(.2,2.2) for z in(.98,2.3)];s.box('m2',1.2,-.14,2.36,2.2,.34,.03,(.40,.42,.42))
            for k in range(6): x=.4+.32*k;s.cyl('d',(x,-.32,0),(x,-.32,.26),.11,(.40,.16,.08),14,.15);s.bush(x,-.32,.27,.80,.18,360,.045)
        for k in range(3): s.box('g',x0-.0+.17*k if nw else 3.78,-.05,1.0+(0 if nw else .24*k),.0+(.15 if nw else .18),.09,.20,(.45,.47,.47)) if not nw else None
        s.box('d',W/2,.02,.10,W,.09,.20,(.25,.24,.22));s.light.append((W/2,-3,3.2,120))
    elif i in(18,19): # 辦公／住宅大廳
        dk=i==19;s.room((.20,.17,.14) if dk else (.60,.58,.54),(.30,.28,.26) if dk else (.55,.53,.50),(.5,.48,.45),.8);[s.sph('e26',x,y,2.96,.05,(1,.88,.70)) for x in(.6,1.5,2.5,3.4) for y in(.8,2.2,3.6)];s.box('g',2,4.1,.55,2.4,.6,1.1,WOOD if dk else (.72,.70,.66));s.box('au' if dk else 'd',2,4.93,1.7,2.6,.03,1.9,(.40,.30,.16) if dk else WOOD);[s.box('d',.75+.105*k,4.88,1.7,.03,.05,1.9,WOOD) for k in range(25)];s.box('e4',2,3.78,.12,2.4,.03,.03,(1,.85,.6))
        for x in(.55,3.45): s.cyl('g',(x,1.3,0),(x,1.3,.6),.2,DK if dk else WHT,20,.26);s.bush(x,1.3,.60,1.95,.36,1100,.07)
        s.box('g',2,2.4,.01,1.6,2.2,.02,(.22,.05,.05) if dk else (.25,.28,.32));s.box('g',W/2,-.04,3.0,W,.16,.4,(.10,.095,.09) if dk else (.55,.53,.50));[s.box('g',x,-.03,1.5,.34,.18,3.0,(.10,.095,.09) if dk else (.55,.53,.50)) for x in(.0,W)];s.glassfront(fr=DK if dk else STL,post=0,top=.45)
    else:
        s.room((.40,.03,.03),(.40,.34,.26),(.55,.5,.42));s.led(2,(1,.86,.6),8)
        for y in(1.2,2.9): s.box('g',2,y,.45,3.2,.55,.9,WOOD);s.box('gl',2,y,1.06,3.2,.55,.30,(.8,.85,.8));s.box('d',2,y,.915,3.1,.5,.02,RED);s.box('e7',2,y+.24,1.18,3.1,.02,.02,(1,.9,.7));[s.torus('au',.6+.16*k,y-.1+.2*(k%2),.95,.045,.010,(.75,.48,.12),'z',16,6) for k in range(18)]
        for r in range(4): s.box('g',2,4.75,1.2+.42*r,3.2,.25,.02,WHT);[s.sph('au',.55+.22*k,4.7,1.30+.42*r,.07,(.75,.48,.12),1.2,12) for k in range(14)];s.box('e5',2,4.85,1.57+.42*r,3.2,.02,.015,(1,.88,.6))
        s.glassfront(fr=(.45,.33,.12),post=1);[s.box('au',x,-.02,1.6,.10,.06,3.0,(.55,.36,.10)) for x in(.06,W-.06)]
    return s
def mat(nm,img=None,e=0):
    m=bpy.data.materials.new(nm);m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;b=N['Principled BSDF']
    if img: t=N.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f'{S}/{img}.png',check_existing=True);src=t.outputs[0]
    else: a=N.new('ShaderNodeVertexColor');a.layer_name='c';src=a.outputs[0]
    L.new(src,b.inputs['Base Color']);k=nm.split('.')[0]
    if k[0]=='e' or e: L.new(src,b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=e or float(k[1:]);b.inputs['Base Color'].default_value=(0,0,0,1)
    b.inputs['Roughness'].default_value={'d':.75,'g':.28,'m':.25,'m2':.42,'au':.2,'mir':.03,'gl':.05,'fr':.5}.get(k,.5);b.inputs['Metallic'].default_value={'m':1,'m2':.55,'au':1,'mir':1}.get(k,0)
    if k in('gl','fr'): b.inputs['Alpha'].default_value=.16 if k=='gl' else .8
    return m
def render(i):
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;s=shop(i)
    for m,(v,F,Cc) in s.b.items():
        me=bpy.data.meshes.new(m);me.from_pydata(v,[],F);ca=me.color_attributes.new('c','FLOAT_COLOR','CORNER');a=np.repeat(np.array([(*c,1) for c in Cc],'f4'),[len(f) for f in F],0);ca.data.foreach_set('color',a.ravel());bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bm.to_mesh(me);bm.free();me.shade_smooth();me.set_sharp_from_angle(angle=.7);me.update();o=bpy.data.objects.new(m,me);sc.collection.objects.link(o);me.materials.append(mat(m))
        if m in('m','g','au','d') : bv=None
    for k,(f,x,y,z,w,h,e,yaw) in enumerate(s.t):
        me=bpy.data.meshes.new('t');me.from_pydata([(x-w/2,y,z-h/2),(x+w/2,y,z-h/2),(x+w/2,y,z+h/2),(x-w/2,y,z+h/2)],[],[(0,1,2,3)]);uv=me.uv_layers.new();uv.data.foreach_set('uv',[0,0,1,0,1,1,0,1]);o=bpy.data.objects.new('t',me);sc.collection.objects.link(o);me.materials.append(mat('t%d'%k,f,e))
    for x,y,z,p in s.light+[(W/2,-2.6,3.4,45)]: l=bpy.data.lights.new('l','AREA');l.energy=p;l.size=2.5;o=bpy.data.objects.new('l',l);o.location=(x,y,z);o.rotation_euler=(math.radians(52),0,0);sc.collection.objects.link(o)
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.5,.56,.66,1);w.node_tree.nodes['Background'].inputs[1].default_value=.25
    c=bpy.data.cameras.new('c');d=6.5;c.sensor_width=36;c.lens=36*d/W;co=bpy.data.objects.new('c',c);sc.collection.objects.link(co);co.location=(W/2,-d,1.6);co.rotation_euler=(math.pi/2,0,0);sc.camera=co
    r=sc.render;r.engine='CYCLES';r.resolution_x=RX;r.resolution_y=round(RX*H/W);cy=sc.cycles;cy.samples=SPP;cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.max_bounces=5;cy.sample_clamp_indirect=4
    g=os.environ.get('GPU')
    if g:
        p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='CUDA';p.get_devices();n=0
        for q in p.devices:
            q.use=q.type=='CUDA' and n==int(g);n+=q.type=='CUDA'
        cy.device='GPU'
    sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - High Contrast';sc.view_settings.exposure=.25;r.image_settings.file_format='PNG';r.filepath=f'{OUT}/{i}.png';bpy.ops.render.render(write_still=True);print('DONE',i,flush=True)
for i in IDS: render(i)
