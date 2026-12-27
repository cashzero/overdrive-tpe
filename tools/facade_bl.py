# Blender（Cycles）立面產生器：blender -b --python facade_bl.py -- <scratch> <styles|all|export> [res] [spp]
# 每個樣式 4x4 格（一格 = 一開間 x 一樓層）。輸出 base（只有牆、窗洞、窗框）與 full（含鐵窗/冷氣/雨棚等外掛物）
import bpy,sys,math,random,json,os
import numpy as np
A=sys.argv[sys.argv.index('--')+1:];S=A[0];WHAT=A[1];RES=int(A[2]) if len(A)>2 else 1024;SPP=int(A[3]) if len(A)>3 else 48
OUT=S+'/fac';ACG=S+'/acg/'
CW,CH=3.5,3.2;W,H=CW*4,CH*4
# ───────── 幾何累加器：依材質分桶
class G:
    def __init__(s): s.b={}
    def q(s,m,vs):
        v,f=s.b.setdefault(m,([],[]));i=len(v);v+=vs;f.append(tuple(range(i,i+len(vs))))
    def box(s,m,cx,cy,cz,sx,sy,sz,skip=''):
        x0,x1,y0,y1,z0,z1=cx-sx/2,cx+sx/2,cy-sy/2,cy+sy/2,cz-sz/2,cz+sz/2
        P=[(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)]
        for n,f in (('f',(0,1,5,4)),('r',(1,2,6,5)),('b',(2,3,7,6)),('l',(3,0,4,7)),('t',(4,5,6,7)),('d',(3,2,1,0))):
            if n not in skip: s.q(m,[P[k] for k in f])
    def cyl(s,m,p,q,r,n=10,cap=True):
        a=np.array(p,float);b=np.array(q,float);d=b-a;d/=np.linalg.norm(d);u=np.cross(d,[0,0,1] if abs(d[2])<.9 else [1,0,0]);u/=np.linalg.norm(u);w=np.cross(d,u)
        R=[[tuple(c+r*(math.cos(t)*u+math.sin(t)*w)) for t in [2*math.pi*k/n for k in range(n)]] for c in(a,b)]
        for k in range(n): s.q(m,[R[0][k],R[0][(k+1)%n],R[1][(k+1)%n],R[1][k]][::-1])
        if cap: s.q(m,R[0]);s.q(m,R[1][::-1])
    def disc(s,m,cx,cy,cz,r,n=16): s.q(m,[(cx+r*math.cos(2*math.pi*k/n),cy,cz+r*math.sin(2*math.pi*k/n)) for k in range(n)])
# ───────── 模組（原點在牆面 y=0，朝外為 -y；L=1 高精度 / 0 遊戲用）
def tris(g): return sum(len(f)-2 for v,fs in g.b.values() for f in fs)
def bar(g,m,x,y,z0,z1,t,L): g.box(m,x,y,(z0+z1)/2,t,t,z1-z0,'td' if L else 'tdb')
def hbar(g,m,x0,x1,y,z,t,L): g.box(m,(x0+x1)/2,y,z,x1-x0,t,t,'lr' if L else 'lrb')
def dbar(g,m,x,y0,y1,z,t,L): g.box(m,x,(y0+y1)/2,z,t,abs(y1-y0),t,'fb')
def cage(g,L,kind,w=2.1,h=1.55,d=.48): # 鐵窗；tint = 'T'
    t=.026;f='T';n=15 if L else 12;x0,x1=-w/2,w/2
    for x in(x0,x1):
        bar(g,f,x,-d,0,h,.045,L)
        for z in(.03,h*.5,h-.03): dbar(g,f,x,0,-d,z,.034,L)
        for k in(1,2,3): bar(g,f,x,-d*k/4,0,h,t,L)
    for z in(.03,h*.33 if kind!=2 else h*.5,h*.66 if kind!=2 else h*.62,h-.03): hbar(g,f,x0,x1,-d,z,.036,L)
    if kind==0:
        for k in range(1,n): bar(g,f,x0+w*k/n,-d,0,h,t,L)
    if kind==1: # 菱形花
        for k in range(1,n): 
            if k%4: bar(g,f,x0+w*k/n,-d,0,h,t,L)
        m=6
        for k in range(m):
            cx=x0+w*(k+.5)/m;cz=h*.5;r=.13
            for a in range(4):
                p=(cx+r*math.cos(a*math.pi/2),-d,cz+r*math.sin(a*math.pi/2));q=(cx+r*math.cos((a+1)*math.pi/2),-d,cz+r*math.sin((a+1)*math.pi/2));g.cyl(f,p,q,.013,4 if L else 3,False)
    if kind==2: # 下半格柵、上半橫條
        for k in range(1,n): bar(g,f,x0+w*k/n,-d,0,h*.5,t,L)
        for k in range(5): hbar(g,f,x0,x1,-d,h*(.68+.06*k),t*.8,L)
        for k in(1,2): bar(g,f,x0+w*k/3,-d,h*.5,h,.034,L)
    g.box('T',0,-d/2,-.02,w,d,.035);# 底盤
    g.box('sheet',0,-d/2-.05,h+.05,w+.16,d+.14,.03)
def acw(g,L): # 窗型冷氣
    g.box('acw',0,-.20,.21,.66,.44,.42,'b')
    g.box('dark',0,-.421,.21,.58,.004,.34,'b')
    for k in range(9 if L else 5): g.box('acw',0,-.43,.065+.29*k/(8 if L else 4),.60,.014,.014,'lrb')
    g.box('rust',0,-.22,-.03,.70,.50,.03);g.box('rust',-.28,-.2,-.16,.03,.03,.28);g.box('rust',.28,-.2,-.16,.03,.03,.28)
def acs(g,L): # 分離式室外機
    y=-.22;g.box('acw',0,y,.29,.80,.30,.56,'b');n=20 if L else 12
    g.disc('dark',-.12,y-.152,.29,.225,n)
    for r in((.215,.155,.095,.04) if L else(.21,.12)):
        for k in range(n):
            a,b=2*math.pi*k/n,2*math.pi*(k+1)/n;c=(-.12,y-.158,.29)
            g.q('acw',[(c[0]+(r-.006)*math.cos(a),c[1],c[2]+(r-.006)*math.sin(a)),(c[0]+(r-.006)*math.cos(b),c[1],c[2]+(r-.006)*math.sin(b)),(c[0]+(r+.007)*math.cos(b),c[1],c[2]+(r+.007)*math.sin(b)),(c[0]+(r+.007)*math.cos(a),c[1],c[2]+(r+.007)*math.sin(a))][::-1])
    for a in(0,math.pi/4,math.pi/2,3*math.pi/4): dx,dz=.215*math.cos(a),.215*math.sin(a);g.cyl('acw',(-.12-dx,y-.156,.29-dz),(-.12+dx,y-.156,.29+dz),.006,3,False)
    for k in range(6 if L else 3): g.box('grey',.28,y-.152,.15+.055*k*(1 if L else 2),.14,.006,.02,'b')
    for x in(-.3,.3): g.box('rust',x,-.2,-.015,.035,.40,.03);g.cyl('rust',(x,-.37,-.02),(x,-.01,-.30),.013,4 if L else 3,False)
    g.cyl('white',(.41,-.2,.12),(.47,-.03,.05),.022,6 if L else 4,False);g.cyl('white',(.47,-.03,.05),(.47,-.03,-.75),.022,6 if L else 4,False)
def awn(g,L,w=2.5,d=.85): # 浪板雨棚
    n=int(w/.076) if L else int(w/.13);z0,z1=0,-.26
    for k in range(n):
        a,b=-w/2+w*k/n,-w/2+w*(k+1)/n;m=(a+b)/2;h=.032;x=[a,a+(b-a)*.3,m,m+(b-a)*.3,b];y=[0,h,h,0,0]
        for i in range(4): g.q('T',[(x[i],0,z0+y[i]),(x[i],-d,z1+y[i]),(x[i+1],-d,z1+y[i+1]),(x[i+1],0,z0+y[i+1])])
    for x in(-w/2+.1,0,w/2-.1): g.cyl('grey',(x,0,z0-.03),(x,-d+.04,z1-.03),.016,4 if L else 3,False);g.cyl('grey',(x,-d+.08,z1-.02),(x,0,-.62),.013,4 if L else 3,False)
def canopy(g,L,w=2.2,d=.7): g.box('white',0,-d/2,0,w,d,.09);g.box('grey',0,-d,-.02,w+.02,.03,.15)
def rail(g,L,w=3.3,h=1.05): # 欄杆
    y=-.06;hbar(g,'T',-w/2,w/2,y,h,.05,L);hbar(g,'T',-w/2,w/2,y,.10,.03,L);n=int(w/.115)
    for k in range(n+1): bar(g,'T',-w/2+w*k/n,y,.1,h,.018 if k%8 else .036,L)
def railg(g,L,w=3.3,h=1.08):
    y=-.06;hbar(g,'grey',-w/2,w/2,y,h,.055,L);g.box('gls',0,y,.55,w-.06,.012,.92)
    for k in range(4): bar(g,'grey',-w/2+.03+(w-.06)*k/3,y-.02,.0,h,.04,L)
def clothes(g,L,seed=0):
    R=random.Random(seed);w=2.2;g.cyl('grey',(-w/2,-.3,0),(w/2,-.3,0),.013,5 if L else 3,False);x=-w/2+.12
    while x<w/2-.3:
        cw=R.uniform(.28,.5);l=R.uniform(.45,.85);m='c%d'%R.randrange(6);n=6 if L else 2
        for k in range(n):
            a,b=x+cw*k/n,x+cw*(k+1)/n;ya,yb=-.3+.025*math.sin(k*2.1),-.3+.025*math.sin((k+1)*2.1);g.q(m,[(a,ya,-l),(b,yb,-l*R.uniform(.96,1)),(b,yb,-.02),(a,ya,-.02)]);
            if not L: g.q(m,[(a,ya+.005,-.02),(b,yb+.005,-.02),(b,yb+.005,-l),(a,ya+.005,-l)])
        x+=cw+R.uniform(.04,.12)
def plants(g,L,seed=0,w=1.7):
    R=random.Random(seed);x=-w/2
    while x<w/2:
        r=R.uniform(.09,.14);g.cyl(R.choice(['pot','white','pot']),(x,-.2,0),(x,-.2,r*1.7),r,8 if L else 5);n=34 if L else 9
        for k in range(n):
            a=R.uniform(0,6.28);e=R.uniform(.1,1.5);l=R.uniform(.12,.34);c=(x+math.cos(a)*math.cos(e)*l*.8,-.2+math.sin(a)*math.cos(e)*l*.7,r*1.7+math.sin(e)*l);s=R.uniform(.04,.07) if L else R.uniform(.09,.14);u=np.array([R.uniform(-1,1),R.uniform(-1,1),R.uniform(-.6,.6)]);u/=np.linalg.norm(u);v=np.cross(u,[R.uniform(-1,1),-1,R.uniform(0,1)]);v/=np.linalg.norm(v);c=np.array(c)
            pts=[tuple(c-u*s),tuple(c-v*s*.45),tuple(c+u*s),tuple(c+v*s*.45)];g.q('leaf%d'%R.randrange(3),pts);
            if not L: g.q('leaf%d'%R.randrange(3),pts[::-1])
        x+=R.uniform(.24,.42)
def pipe(g,L,h=CH): 
    g.cyl('pvc',(0,-.075,0),(0,-.075,h),.052,10 if L else 6,False)
    for z in(.4,h*.5,h-.4): g.box('grey',0,-.05,z,.15,.10,.035)
    g.cyl('pvc',(0,-.075,h*.72),(0,-.075,h*.72+.12),.066,10 if L else 6)
def heater(g,L): g.box('white',0,-.1,.32,.40,.20,.62,'b');g.box('dark',0,-.202,.10,.28,.004,.08,'b');g.cyl('grey',(0,-.12,.62),(0,-.12,.92),.05,8 if L else 5);g.cyl('grey',(0,-.12,.9),(0,-.34,.96),.05,8 if L else 5)
def dish(g,L):
    n=16 if L else 9;c=np.array((0,-.42,.34));nrm=np.array((.25,-.8,.45));nrm/=np.linalg.norm(nrm);u=np.cross(nrm,[0,0,1]);u/=np.linalg.norm(u);v=np.cross(u,nrm)
    for r0,r1,d0,d1 in((0,.18,.09,.05),(.18,.34,.05,-.02)):
        for k in range(n):
            f=lambda r,d,t:tuple(c-nrm*d+r*(math.cos(t)*u+math.sin(t)*v));a,b=2*math.pi*k/n,2*math.pi*(k+1)/n;P=[f(r0,d0,a),f(r1,d1,a),f(r1,d1,b),f(r0,d0,b)];g.q('white',P);g.q('grey',P[::-1])
    g.cyl('grey',(0,0,.1),(0,-.38,.3),.025,6 if L else 4,False);g.cyl('grey',(0,-.42,.2),(.1,-.75,.6),.012,4 if L else 3,False);g.box('white',.1,-.75,.6,.08,.1,.08)
def slab(g,L,w=1,d=1,h=1): g.box('T',0,-d/2,h/2,w,d,h) # 單位方塊：樓板、線板、柱
def box2(g,L): # 電表箱群
    for k in range(3): g.box('grey',-.3+.3*k,-.06,.2,.24,.12,.36,'b');g.disc('dark',-.3+.3*k,-.123,.26,.07,10 if L else 6)
    g.cyl('pvc',(-.3,-.05,.38),(-.3,-.05,1.6),.018,4,False);g.cyl('pvc',(0,-.05,.38),(0,-.05,2.0),.018,4,False)
MODS={'cageA':lambda g,L:cage(g,L,0),'cageB':lambda g,L:cage(g,L,1),'cageC':lambda g,L:cage(g,L,2),'acw':acw,'acs':acs,'awn':awn,'canopy':canopy,'rail':rail,'railg':railg,'clothA':lambda g,L:clothes(g,L,3),'clothB':lambda g,L:clothes(g,L,8),'plA':lambda g,L:plants(g,L,1),'plB':lambda g,L:plants(g,L,5),'pipe':pipe,'heater':heater,'dish':dish,'slab':slab,'meter':box2}
COL={'T':(1,1,1),'sheet':(.52,.54,.55),'acw':(.74,.73,.68),'dark':(.03,.03,.032),'grey':(.38,.40,.41),'white':(.80,.80,.77),'rust':(.26,.13,.07),'gls':(.16,.24,.25),'pvc':(.62,.61,.57),'pot':(.42,.17,.09),'leaf0':(.07,.16,.035),'leaf1':(.11,.21,.05),'leaf2':(.05,.11,.04),'c0':(.62,.60,.58),'c1':(.10,.16,.34),'c2':(.50,.10,.09),'c3':(.78,.76,.70),'c4':(.08,.08,.09),'c5':(.55,.45,.18)}
RGH={'T':.45,'sheet':.4,'acw':.55,'dark':.7,'grey':.4,'white':.5,'rust':.8,'gls':.08,'pvc':.5,'pot':.8}
TINT={'cage':[(.72,.74,.75),(.60,.63,.65),(.70,.70,.66),(.16,.30,.23),(.30,.16,.10),(.46,.48,.49),(.75,.74,.70)],'awn':[(.12,.30,.22),(.16,.32,.42),(.55,.56,.55),(.40,.13,.10),(.62,.60,.52),(.30,.42,.36)],'rail':[(.10,.10,.105),(.42,.44,.45),(.60,.58,.52),(.18,.12,.08)]}
# ───────── 樣式：每格回傳 openings=[(x0,x1,z0,z1,kind)] 與 mods=[(type,x,y,z,sx,sy,sz,tint)]
def T(R,k): return R.choice(TINT[k])
def cell_old(R,st,c,r):
    o=[];m=[];t=R.random();ca=T(R,'cage')
    if t<.60:
        w=R.choice([1.9,1.9,2.2]);x0=(CW-w)/2+R.uniform(-.15,.15);z0=.92;h=1.40;o.append((x0,x0+w,z0,z0+h,R.choice(['s4','s4','s2t'])));q=R.random();cx=x0+w/2
        if q<.62:
            m.append((R.choice(['cageA','cageA','cageB','cageC']),cx,0,z0-.08,(w+.2)/2.1,1,1,ca))
            if R.random()<.55: m.append((R.choice(['plA','plB']),cx-.1,-.03,z0-.06,w/2.1,1,1,(1,1,1)))
        elif q<.85: m.append(('awn',cx,0,z0+h+.30,(w+.5)/2.5,1,1,T(R,'awn')))
        else: m.append(('canopy',cx,0,z0+h+.22,(w+.35)/2.2,.8,1,(1,1,1)))
        s=R.random()
        if s<.34: m.append(('acs',x0+w+.28 if x0+w<2.75 else x0-.10,0,.28,.95,1,.95,(1,1,1)))
        elif s<.60: m.append(('acw',cx+R.choice([-.45,.45]),0,z0+h+.08 if q>=.85 else .34,1,1,1,(1,1,1)))
    else:
        o.append((.28,CW-.28,.0,2.62,'balc'));m.append(('slab',CW/2,0.0,-.02,CW-.40,.12,1.05,(.62,.58,.52) if st!=2 else (.45,.45,.43)))
        if R.random()<.66: m.append((R.choice(['cageA','cageC']),CW/2,.10,1.05,1.42,.8,1.0,ca))
        else: m.append((R.choice(['clothA','clothB']),CW/2,.25,2.35,1.2,1,1,(1,1,1)))
        if R.random()<.3: m.append(('plB',CW/2,.0,1.05,1.3,.7,1,(1,1,1)))
    return o,m
def style(i):
    R=random.Random(900+i*17);cells=[]
    for r in range(4):
        for c in range(4):
            if i in(0,1,2,13,14):
                o,m=cell_old(R,i,c,r)
                if c==0: m.append(('pipe',.09,0,0,1,1,1,(1,1,1)))
                if i==14 and o and o[0][4]!='balc': o=[(o[0][0],o[0][1],o[0][2],o[0][3],'wood')]
            elif i==3: # 華廈：陽台 + 窗
                if c%2==0: o=[(.12,CW-.12,.0,2.68,'balc')];m=[('slab',CW/2,0,-.10,CW-.1,.62,.16,(.60,.56,.49)),('slab',CW/2,-.50,.06,CW-.1,.10,.30,(.60,.56,.49)),('rail',CW/2,-.50,.30,1.0,1,.78,(.13,.12,.11))]+([('clothA',CW/2,.0,2.45,1.1,1,1,(1,1,1))] if R.random()<.35 else [])+([('acs',.62,-.02,.10,.9,1,.9,(1,1,1))] if R.random()<.45 else [])+([('plA',2.3,-.24,.07,.9,1,1,(1,1,1))] if R.random()<.45 else [])
                else: o=[(.80,2.70,.88,2.38,'s2d')];m=[('slab',CW/2,0,.80,2.1,.09,.08,(.66,.62,.55)),('slab',CW/2,0,2.38,2.1,.09,.08,(.66,.62,.55))]+([('acs',CW/2,0,.12,.95,1,.95,(1,1,1))] if R.random()<.5 else [])
                m.append(('slab',0,0,0,.34,.10,CH,(.52,.42,.33)))
            elif i==4: # 現代住宅：石材 + 玻璃欄杆
                if c%2==0: o=[(.0,CW,.0,2.78,'balcm')];m=[('slab',CW/2,0,-.12,CW,.95,.20,(.62,.60,.56)),('railg',CW/2,-.88,.08,1.06,1,1,(1,1,1))]+([('plB',2.4,-.66,.08,.9,1,1.2,(1,1,1))] if R.random()<.5 else [])
                else: o=[(.55,2.95,.30,2.62,'dk')];m=[('slab',.42,0,0,.16,.34,CH,(.20,.19,.18)),('slab',3.08,0,0,.16,.34,CH,(.20,.19,.18))]
            elif i==5: # 辦公橫帶窗
                o=[(.0,CW,1.0,2.62,'rib')];m=[('slab',CW/2,0,.88,CW,.16,.10,(.58,.55,.50)),('slab',CW/2,0,2.64,CW,.22,.10,(.58,.55,.50))]
            elif i==8: # 紅磚洋樓
                o=[(.82,2.68,.72,2.32,'arch')];m=[('slab',0,0,0,.42,.13,CH,(.62,.55,.44)),('slab',CW/2,0,2.92,CW,.26,.14,(.66,.59,.48)),('slab',CW/2,0,2.78,CW,.15,.12,(.62,.55,.44)),('slab',CW/2,0,.60,2.2,.17,.11,(.66,.59,.48))]
                for k in range(5): m.append(('slab',.95+.4*k,0,.36,.12,.09,.24,(.62,.55,.44)))
            elif i==9: # 白磚旅館/辦公
                o=[(.55,2.95,.80,2.55,'dk2')];m=[('slab',CW/2,0,.70,2.62,.12,.09,(.76,.75,.71)),('slab',.48,0,.70,.10,.12,1.95,(.76,.75,.71)),('slab',3.02,0,.70,.10,.12,1.95,(.76,.75,.71)),('slab',CW/2,0,2.56,2.62,.30,.09,(.76,.75,.71))]
            elif i==10: # 磚紅 + 白框
                o=[(.42,3.08,.80,2.42,'s4d')];m=[('slab',0,0,0,.36,.24,CH,(.74,.71,.64)),('slab',CW/2,0,2.68,CW,.42,.14,(.74,.71,.64)),('slab',CW/2,0,.66,2.9,.12,.10,(.70,.67,.60))]+([('acs',CW/2+R.choice([-.8,.8]),0,.02,.9,1,.9,(1,1,1))] if R.random()<.6 else [])
            elif i==11: # 側牆
                o=[];m=[]
                if R.random()<.42: x=R.uniform(.6,2.1);o=[(x,x+.72,1.15,2.0,'s1')];m=[('canopy',x+.36,0,2.14,.45,.5,.8,(1,1,1))] if R.random()<.5 else []
                if c==2: m.append(('pipe',.3,0,0,1,1,1,(1,1,1)));m.append(('pipe',.52,0,0,.7,.8,1,(1,1,1)))
                if R.random()<.16: m.append(('acs',2.7,0,.7,.95,1,.95,(1,1,1)))
            elif i==12: # 後牆
                t=R.random();ca=T(R,'cage')
                if t<.5: o=[(.35,1.75,.95,2.25,'s2')];m=[('cageA',1.05,0,.88,.76,.9,.95,ca)] if R.random()<.7 else [('awn',1.05,0,2.55,.72,.7,1,T(R,'awn'))];m.append(('acs',2.7,0,R.choice([.4,1.5]),.95,1,.95,(1,1,1)))
                elif t<.82: o=[(.35,3.0,.0,2.55,'balc')];m=[('slab',1.68,0,0,2.75,.10,1.0,(.46,.45,.42)),('cageC',1.68,.08,1.02,1.24,.75,.98,ca)]
                else: o=[(1.2,1.95,1.2,2.0,'s1')];m=[('heater',2.6,0,.6,1,1,1,(1,1,1)),('acs',.62,0,.9,.95,1,.95,(1,1,1))]
                if c in(1,3): m.append(('pipe',3.28,0,0,1,1,1,(1,1,1)))
            else: o=[];m=[]
            cells.append((o,m))
    # 橫向線板（樓層帶）
    band={0:(.60,.55,.46),1:(.62,.57,.50),2:(.42,.42,.40),13:(.55,.56,.50),14:(.50,.47,.40)}.get(i)
    if band:
        for k,(o,m) in enumerate(cells): m.append(('slab',CW/2,0,2.96,CW,.10,.24,band))
    return cells
#            材質            重複(x,z)  色調             凹凸  漏水強度
WALL={0:('Tiles008',(20,18),(.88,.76,.60),.010,.8),1:('Tiles024',(12,11),'pink',.004,.8),2:('Concrete012',(5,5),(1.69,1.95,2.46),.02,1.25),3:('Tiles008',(20,18),(.66,.46,.33),.010,.5),4:('Tiles143',(5,4),(0.66,0.96,1.52),.004,.25),5:('Concrete046',(4,4),(0.82,0.76,0.86),.006,.5),8:('Bricks085',(9,8),(.86,.70,.62),.012,.6),9:('Tiles010',(9,8),(1.12,1.12,1.08),.006,.55),10:('Tiles008',(20,18),(.62,.31,.20),.010,.5),11:('Concrete012',(4,4),(1.77,1.95,2.34),.02,1.5),12:('PaintedPlaster015',(4,4),(1.22,1.2,1.19),.02,1.4),13:('Tiles024',(12,11),(5.53,3.95,5.18),.004,.8),14:('PaintedPlaster009',(4,4),(2.65,2.46,2.67),.02,1.2)}
# ───────── 材質
def img(n,s,cs):
    f=f'{ACG}{n}/{n}_1K-JPG_{s}.jpg'
    if not os.path.exists(f): f=[ACG+n+'/'+x for x in os.listdir(ACG+n) if s in x][0]
    i=bpy.data.images.load(f,check_existing=True);i.colorspace_settings.name=cs;return i
def mk(name,rgb,rough,win=0,tex=None,rep=None,bump=0,leak=0,ao=.55,wall=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;N.clear();out=N.new('ShaderNodeOutputMaterial');d=N.new('ShaderNodeBsdfDiffuse');L.new(d.outputs[0],out.inputs[0])
    geo=N.new('ShaderNodeNewGeometry');bev=N.new('ShaderNodeBevel');bev.samples=4;bev.inputs[0].default_value=.012;nrm=bev.outputs[0]
    def mapv(rx,rz):
        v=N.new('ShaderNodeVectorMath');v.operation='MULTIPLY';v.inputs[1].default_value=(rx/W,rx/W,rz/H);L.new(geo.outputs['Position'],v.inputs[0]);return v.outputs[0]
    def timg(n,s,cs,v):
        t=N.new('ShaderNodeTexImage');t.image=img(n,s,cs);t.projection='BOX';t.projection_blend=.1;L.new(v,t.inputs[0]);return t.outputs[0]
    def mul(a,b,f=1,mode='MULTIPLY'):
        x=N.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type=mode;x.clamp_result=False;x.clamp_factor=True;x.inputs[0].default_value=f
        for k,s in((6,a),(7,b)):
            if isinstance(s,tuple): x.inputs[k].default_value=(*s,1)
            else: L.new(s,x.inputs[k])
        return x.outputs[2]
    col=rgb
    if tex:
        v=mapv(*rep);c=timg(tex,'Color','sRGB',v)
        if rgb=='pink':
            hs=N.new('ShaderNodeSeparateColor');L.new(c,hs.inputs[0]);cr=N.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].color=(.26,.17,.13,1);cr.color_ramp.elements[1].color=(.72,.56,.46,1);cr.color_ramp.elements[0].position=.04;cr.color_ramp.elements[1].position=.26;L.new(hs.outputs[1],cr.inputs[0]);col=cr.outputs[0]
        else: col=mul(c,rgb)
        if bump:
            b=N.new('ShaderNodeBump');b.inputs['Distance'].default_value=bump;b.inputs['Strength'].default_value=1;L.new(timg(tex,'Displacement','Non-Color',v),b.inputs['Height']);L.new(nrm,b.inputs['Normal']);nrm=b.outputs[0]
    # 大尺度髒污 + 漏水漬 + 縫隙積垢
    no=N.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=.55;no.inputs['Detail'].default_value=6;L.new(geo.outputs['Position'],no.inputs['Vector']);cr=N.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].color=(.70,.67,.62,1);cr.color_ramp.elements[1].color=(1,1,1,1);cr.color_ramp.elements[0].position=.33;cr.color_ramp.elements[1].position=.62;L.new(no.outputs[0],cr.inputs[0]);col=mul(col,cr.outputs[0],.75 if wall else .4)
    if leak:
        for n,r,f in(('Leaking012C',(2,2),.55),('Leaking019B',(1,1),.5)): col=mul(col,timg(n,'Color','sRGB',mapv(*r)),min(1,f*leak))
    if ao:
        a=N.new('ShaderNodeAmbientOcclusion');a.inputs['Distance'].default_value=.35;a.samples=6;cr=N.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].color=(.42,.36,.30,1);cr.color_ramp.elements[1].color=(1,1,1,1);cr.color_ramp.elements[0].position=.25;cr.color_ramp.elements[1].position=.9;L.new(a.outputs[1],cr.inputs[0]);col=mul(col,cr.outputs[0],ao)
    if isinstance(col,tuple): d.inputs[0].default_value=(*col,1)
    else: L.new(col,d.inputs[0])
    L.new(nrm,d.inputs['Normal'])
    for nm,v in(('win',win),('rgh',rough),('wal',wall)):
        o=N.new('ShaderNodeOutputAOV');o.aov_name=nm;o.inputs['Value'].default_value=v
    return m
# ───────── 組裝場景
def wall(g,i,cells):
    """依每格開口切牆；開口內做窗框、窗簾、室內"""
    R=random.Random(77+i);fr={0:'alu',1:'alu',2:'alu',13:'alu',14:'wood',3:'bronze',4:'bronze',5:'bronze',8:'wood',9:'bronze',10:'alu',11:'alu',12:'alu'}[i]
    for k,(ops,_) in enumerate(cells):
        cx,cz=(k%4)*CW,(k//4)*CH
        xs=sorted({0,CW,*[v for o in ops for v in o[:2]]});zs=sorted({0,CH,*[v for o in ops for v in o[2:4]]})
        for a,b in zip(xs,xs[1:]):
            for c,d in zip(zs,zs[1:]):
                mx,mz=(a+b)/2,(c+d)/2
                if any(o[0]<mx<o[1] and o[2]<mz<o[3] for o in ops): continue
                g.q('wall',[(cx+a,0,cz+c),(cx+b,0,cz+c),(cx+b,0,cz+d),(cx+a,0,cz+d)])
        for x0,x1,z0,z1,kd in ops:
            X0,X1,Z0,Z1=cx+x0,cx+x1,cz+z0,cz+z1;bal=kd.startswith('balc');D=.78 if bal else .13 if kd not in('dk','rib','balcm') else .10;wm='wall' if not bal else 'wallin'
            for q in([(X0,0,Z0),(X0,D,Z0),(X0,D,Z1),(X0,0,Z1)],[(X1,D,Z0),(X1,0,Z0),(X1,0,Z1),(X1,D,Z1)],[(X0,D,Z1),(X1,D,Z1),(X1,0,Z1),(X0,0,Z1)],[(X0,0,Z0),(X1,0,Z0),(X1,D,Z0),(X0,D,Z0)]): g.q(wm,q)
            def pane(a,b,c,d,y,cur=.6,room=1): # 一片玻璃：窗簾/室內
                t=R.random();g.q('room%d'%R.randrange(3),[(a,y+.03,c),(b,y+.03,c),(b,y+.03,d),(a,y+.03,d)])
                if t<cur:
                    m='cur%d'%R.randrange(6);w=b-a;f=R.choice([1,1,.5,.62,.35]);s=R.choice([0,1]);aa,bb=(a,a+w*f) if s else (b-w*f,b);n=max(4,int(w*f/.05));top=d;bot=c if R.random()<.75 else c+(d-c)*R.uniform(.25,.6)
                    for q in range(n):
                        u,v=aa+(bb-aa)*q/n,aa+(bb-aa)*(q+1)/n;yu,yv=y+.012+.010*(q%2),y+.012+.010*((q+1)%2);g.q(m,[(u,yu,bot),(v,yv,bot),(v,yv,top),(u,yu,top)])
                elif t<cur+.12: # 百葉
                    n=int((d-c)/.05)
                    for q in range(n): z=c+(d-c)*q/n;g.q('blind',[(a,y+.02,z),(b,y+.02,z),(b,y+.006,z+.036),(a,y+.006,z+.036)])
            def frame(a,b,c,d,y,t=.05,dp=.05): g.box(fr,(a+b)/2,y,c+t/2,b-a,dp,t);g.box(fr,(a+b)/2,y,d-t/2,b-a,dp,t);g.box(fr,a+t/2,y,(c+d)/2,t,dp,d-c-2*t);g.box(fr,b-t/2,y,(c+d)/2,t,dp,d-c-2*t)
            def slide(a,b,c,d,n,y,tr=0,cur=.6):
                frame(a,b,c,d,y,.05,.09);top=d
                if tr:
                    zt=c+(d-c)*(1-tr);g.box(fr,(a+b)/2,y,zt,b-a,.08,.045);w=(b-a)/2
                    for k2 in(0,1): pane(a+w*k2,a+w*(k2+1),zt,d,y+.03,.2)
                    g.box(fr,(a+b)/2,y,(zt+d)/2,.04,.06,d-zt);top=zt
                w=(b-a-.06)/n
                for k2 in range(n): u=a+.03+w*k2;yy=y+(.018 if k2%2 else -.018);frame(u-.012,u+w+.012,c+.03,top-.02,yy,.042,.028);pane(u,u+w,c+.03,top-.02,yy+.02,cur)
            if bal:
                g.q('wallin',[(X0,D,Z0),(X1,D,Z0),(X1,D,Z1),(X0,D,Z1)]);dx=X0+.18;dw=min(1.75,(X1-X0)*.58)
                if kd=='balcm': slide(X0+.06,X1-.06,Z0+.02,Z1-.12,3,D-.04,0,.55)
                else: slide(dx,dx+dw,Z0+.02,Z0+2.12,2,D-.04,0,.55);slide(dx+dw+.12,X1-.10,Z0+.95,Z0+2.12,2,D-.04,0,.5);g.box('white',(X0+X1)/2,D-.10,Z1-.10,.32,.14,.07)
            elif kd=='rib':
                n=3;w=(X1-X0)/n
                for k2 in range(n): pane(X0+w*k2,X0+w*(k2+1),Z0,Z1,D,.35);g.box(fr,X0+w*k2,D-.02,(Z0+Z1)/2,.055,.07,Z1-Z0)
                g.box(fr,(X0+X1)/2,D-.02,Z1-.03,X1-X0,.07,.06);g.box(fr,(X0+X1)/2,D-.02,Z0+.03,X1-X0,.07,.06);g.box(fr,(X0+X1)/2,D-.015,Z0+.42,X1-X0,.05,.035)
            elif kd in('dk','dk2'):
                n=2;w=(X1-X0)/n;frame(X0,X1,Z0,Z1,D-.03,.055,.08)
                for k2 in range(n): pane(X0+w*k2,X0+w*(k2+1),Z0,Z1,D,.5)
                g.box(fr,(X0+X1)/2,D-.03,(Z0+Z1)/2,.05,.07,Z1-Z0);g.box(fr,(X0+X1)/2,D-.03,Z0+(Z1-Z0)*.30,X1-X0,.06,.045)
            elif kd=='arch':
                frame(X0,X1,Z0,Z1,D-.03,.07,.08);n=3;w=(X1-X0)/n
                for k2 in range(n):
                    a=X0+w*k2;pane(a,a+w,Z0,Z1,D,.35);frame(a+.01,a+w-.01,Z0+.05,Z1-.42,D-.035,.055,.05);g.box(fr,a+w/2,D-.03,Z0+.68,w-.1,.03,.03);g.box(fr,a+w/2,D-.03,Z0+.98,w-.1,.03,.03);frame(a+.01,a+w-.01,Z1-.42,Z1-.05,D-.035,.045,.05)
                # 弧形拱帶
                nA=18;cxA=(X0+X1)/2;ra=(X1-X0)/2+.02
                for k2 in range(nA):
                    a,b=math.pi*k2/nA,math.pi*(k2+1)/nA;f=lambda t,r,y:(cxA+math.cos(t)*r,y,Z1+math.sin(t)*r*.30)
                    g.q('trim',[f(a,ra-.10,-.05),f(a,ra+.16,-.05),f(b,ra+.16,-.05),f(b,ra-.10,-.05)]);g.q('trim',[f(a,ra+.16,-.05),f(a,ra+.16,0),f(b,ra+.16,0),f(b,ra+.16,-.05)])
                    if k2<nA: g.q('wall',[f(a,0,-.02),f(a,ra-.10,-.02),f(b,ra-.10,-.02)])
                g.box('trim',cxA,-.06,Z1+ra*.30+.06,.20,.10,.26)
            else:
                n={'s1':1,'s2':2,'s2t':2,'s2d':2,'s4':4,'s4d':4,'wood':3}[kd];slide(X0,X1,Z0,Z1,n,D-.05,.26 if kd in('s2t','wood') else 0,.6)
                g.box('sill',(X0+X1)/2,-.03,Z0-.03,X1-X0+.14,.10,.06)
def build(i,full):
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;cells=style(i);g=G();wall(g,i,cells)
    MT={}
    tx,rep,rgb,bp,lk=WALL[i];tr={0:(.60,.55,.46),8:(.66,.59,.48)}.get(i,(.55,.53,.48))
    base={'wall':dict(rgb=rgb,rough=.86 if 'Tiles' not in tx else .80,tex=tx,rep=rep,bump=bp,leak=lk,wall=1),'wallin':dict(rgb=(.55,.53,.48),rough=.9,wall=0,leak=.4),'sill':dict(rgb=(.48,.46,.42),rough=.85),'trim':dict(rgb=tr,rough=.85,leak=.5),'alu':dict(rgb=(.56,.58,.59),rough=.35),'bronze':dict(rgb=(.10,.09,.085),rough=.35),'wood':dict(rgb=(.20,.12,.075),rough=.6),'blind':dict(rgb=(.60,.60,.57),rough=.07,win=1)}
    for k,c in enumerate([(.030,.034,.038),(.045,.042,.038),(.020,.024,.028)]): base['room%d'%k]=dict(rgb=c,rough=.05,win=1,ao=0)
    for k,c in enumerate([(.50,.47,.40),(.34,.38,.41),(.44,.33,.24),(.28,.34,.29),(.58,.56,.52),(.22,.22,.27)]): base['cur%d'%k]=dict(rgb=tuple(v*.62 for v in c),rough=.06,win=1,ao=.8)
    if full:
        for k,(_,ms) in enumerate(cells):
            cx,cz=(k%4)*CW,(k//4)*CH
            for j,(ty,x,y,z,sx,sy,sz,t) in enumerate(ms):
                h=G();MODS[ty](h,1)
                for m,(vs,fs) in h.b.items():
                    nm=m if m!='T' else 'T%d_%d'%(k,j)
                    if m=='T': base[nm]=dict(rgb=t,rough=.45 if ty not in('slab',) else .85,ao=.6,leak=.5 if ty=='slab' else 0)
                    v,f=g.b.setdefault(nm,([],[]));o=len(v);v+=[(cx+x+p[0]*sx,y+p[1]*sy,cz+z+p[2]*sz) for p in vs];f+=[tuple(q+o for q in a) for a in fs]
    for m,(vs,fs) in g.b.items():
        me=bpy.data.meshes.new(m);me.from_pydata(vs,[],fs);me.update();ob=bpy.data.objects.new(m,me);sc.collection.objects.link(ob)
        me.materials.append(mk(m,**(base.get(m) or dict(rgb=COL[m],rough=RGH.get(m,.7)))))
    # 左右上下複製邊界物體的影響可忽略；背後放黑牆
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;N=w.node_tree.nodes;L=w.node_tree.links;bg=N['Background'];tc=N.new('ShaderNodeTexCoord');sp=N.new('ShaderNodeSeparateXYZ');mr=N.new('ShaderNodeMapRange');mr.inputs[1].default_value=-1;mr.inputs[2].default_value=1;mr.inputs[3].default_value=.52;mr.inputs[4].default_value=1.48;L.new(tc.outputs['Generated'],sp.inputs[0]);L.new(sp.outputs[2],mr.inputs[0]);L.new(mr.outputs[0],bg.inputs[1]);bg.inputs[0].default_value=(1,1,1,1)
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=W;c.clip_end=60;co=bpy.data.objects.new('c',c);sc.collection.objects.link(co);co.location=(W/2,-20,H/2);co.rotation_euler=(math.pi/2,0,0);sc.camera=co
    r=sc.render;r.engine='CYCLES';r.resolution_x=RES;r.resolution_y=round(RES*H/W);r.resolution_percentage=100;cy=sc.cycles;cy.samples=SPP;cy.use_denoising=True;cy.max_bounces=3;cy.diffuse_bounces=3;cy.use_adaptive_sampling=False
    try: cy.denoiser='OPENIMAGEDENOISE'
    except Exception: pass
    if os.environ.get('GPU'):
        p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='CUDA';p.get_devices();n=0
        for d in p.devices: d.use=(d.type=='CUDA' and n==int(os.environ.get('CARD','0')));n+=d.type=='CUDA'
        cy.device='GPU'
    else: r.threads_mode='FIXED';r.threads=int(os.environ.get('THR','5'))
    vl=sc.view_layers[0];vl.use_pass_normal=True;vl.use_pass_z=True
    for nm in('win','rgh','wal'): a=vl.aovs.add();a.name=nm;a.type='VALUE'
    r.image_settings.media_type='MULTI_LAYER_IMAGE';r.image_settings.file_format='OPEN_EXR_MULTILAYER';r.image_settings.color_depth='16';r.filepath=f'{OUT}/s{i}_{"full" if full else "base"}.exr';bpy.ops.render.render(write_still=True)
def export():
    out={'mods':{},'styles':{},'cw':CW,'ch':CH}
    for n,f in MODS.items():
        g=G();f(g,0);P=[];N=[];C=[];I=[]
        for m,(vs,fs) in g.b.items():
            c=COL[m];rg=RGH.get(m,.7)
            for fc in fs:
                p=[np.array(vs[k]) for k in fc];nr=np.cross(p[1]-p[0],p[2]-p[0]);l=np.linalg.norm(nr);nr=nr/l if l>1e-9 else np.array([0,-1,0]);o=len(P)
                for q in p: P.append([round(float(q[0]),3),round(float(q[2]),3),round(float(-q[1]),3)]);N.append([round(float(nr[0]),2),round(float(nr[2]),2),round(float(-nr[1]),2)]);C.append([*[round(v,3) for v in c],round(rg+(2 if m=='T' else 0),2)])
                for k in range(1,len(p)-1): I+=[o,o+k,o+k+1]
        out['mods'][n]=[sum(P,[]),sum(N,[]),sum(C,[]),I];print(n,len(I)//3,'tris',len(P),'v')
    for i in(0,1,2,3,4,5,8,9,10,11,12,13,14): out['styles'][i]=[[[list(MODS).index(t),round(x/CW,4),round(-y,3),round(z/CH,4),round(sx,3),round(sy,3),round(sz,3),*[round(v,2) for v in c]] for t,x,y,z,sx,sy,sz,c in m] for _,m in style(i)]
    json.dump(out,open(OUT+'/mods.json','w'),separators=(',',':'));print('json',os.path.getsize(OUT+'/mods.json')//1024,'KB')
if WHAT=='export': export()
else:
    for i in (sorted(WALL) if WHAT=='all' else map(int,WHAT.split(','))):
        for full in((0,1) if not os.environ.get('ONLY') else (int(os.environ['ONLY']),)): build(i,full);print('DONE',i,full,flush=True)
