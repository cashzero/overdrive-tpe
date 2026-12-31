"""公園資料產生器：OSM 公園邊界與內部設施 → 遊戲座標 → src/parks_data.js（PARK_AREAS 地圖色塊、PARK_SITES 立體公園）
用法（在專案根目錄）：<v2_all 的 .venv/bin/python> tools/parks_build.py 工作夾 [總覽圖.png]
  工作夾需有 inpark.pkl（公園內部的 OSM 步道／球場／水池／設施）與 sat/（衛星圖，選用，用來讀樹冠位置；只供判讀，不進專案）
做法：phi() 換算 → 用四周同名街道的實際位移校正 → 扣掉車道、人行道、地標與高架 → 剩下的就是公園。逐座的手動指定寫在 FIX。"""
import sys,os,json,pickle,re,base64,io,math,numpy as np
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));T=os.path.abspath(sys.argv[1]);PNG=os.path.abspath(sys.argv[2]) if len(sys.argv)>2 else None
V=os.environ.get('TPE_V2','/home/cashlin/work/tpe/data/work/v2_all');os.chdir(V);sys.path.insert(0,'tools')
import ic_lib as I
from field import phi
from shapely.geometry import Polygon,LineString,Point,MultiLineString,box
from shapely.ops import unary_union,linemerge,nearest_points
from shapely.strtree import STRtree
from shapely import affinity,contains_xy
M=json.load(open(ROOT+'/assets/map.json'));N=M['names'];rng=np.random.default_rng(5)
G_=M['g'];HF=np.fromfile(ROOT+'/assets/hf.bin','<i2').reshape(M['gz'],M['gx']);HF=np.cumsum(HF,1,dtype=np.int64)/20.
def terr(x,z): return HF[np.clip(((np.asarray(z)-M['b'][1])/G_).round().astype(int),0,M['gz']-1),np.clip(((np.asarray(x)-M['b'][0])/G_).round().astype(int),0,M['gx']-1)]
# 逐座指定：shift 平移量、c 指定街廓中心、skip 不做
FIX=json.load(open(ROOT+'/tools/parks_fix.json')) if os.path.exists(ROOT+'/tools/parks_fix.json') else {}
SKIP=re.compile('國家公園|保護區|景觀區|史蹟|中正紀念|二二八|新生公園|圓山公園|美術公園|花博|大湖公園|碧湖|中山公園|大安森林')
WILD=re.compile('河濱|森林公園|生態|福州山|象山|虎山|花卉|野雁|南港公園|後山埤')      # 只上地圖色塊，不做鄰里公園設施
def rings(o):
    if isinstance(o,(list,tuple)) and len(o) and isinstance(o[0],(list,tuple)) and len(o[0])==2 and isinstance(o[0][0],(int,float)): return [o]
    return [r for e in o for r in rings(e)] if isinstance(o,(list,tuple)) and not (o and isinstance(o[0],(int,float))) else []
base=lambda n:re.sub('[一二三四五六七八九十]+段$','',n or '')
big=lambda g:max(getattr(g,'geoms',[g]),key=lambda q:q.area)
PL=lambda v:Polygon(np.array(v,float).reshape(-1,2)/10).buffer(0)
W=[(base(w[1].get('name')),LineString([I.real(b,a) for a,b in w[3]])) for w in I.osm_ways() if w[1].get('highway') in('primary','secondary','tertiary','residential','unclassified','trunk','living_street') and w[1].get('name') and len(w[3])>1];WT=STRtree([w[1] for w in W])
GS={}
for e in M['edges']:
    if e and e[7] and len(e[7])>=6 and e[2] in 'ABCDEFT': GS.setdefault(base(N[e[3]]),[]).append(LineString(np.array(e[7],float).reshape(-1,3)[:,:2]/10))
GS={n:unary_union(v) for n,v in GS.items()}
def face(rs):      # 每塊圖磚：[格i,格j,[多邊形[外環,內環…]…]]
    for r in rs:
        for q in r[2]:
            R=[np.array(c,float).reshape(-1,2)/10 for c in q if len(c)>=6]
            if R: yield Polygon(R[0],[h for h in R[1:]]).buffer(0)
ROAD=[p for p in [*face(M['road'])]];WALK=[p for p in face(M['walk'])]
RIB=[LineString(np.array(r[3],float).reshape(-1,3)[:,:2]/10).buffer(7) for r in M['rib'] if len(r[3])>=6]
SI={k:PL(v[1]) for k,v in M['sites'].items()}
WAT=[Polygon(np.array(w[0],float).reshape(-1,2)/10).buffer(0) for w in M['water']]
O=ROAD+WALK+RIB+[p for k,p in SI.items() if k[:2]!='dn']+WAT;OT=STRtree(O);RW=ROAD+WALK;RT=STRtree(RW)
B=[PL(b[6]) for b in M['bld']];BT=STRtree(B)
def shift(P):
    sh=[];buf=P.buffer(35);q=WT.query(buf);ns={W[i][0] for i in q if W[i][1].intersection(buf).length>12}
    for n in ns&set(GS):
        L=unary_union([W[i][1].intersection(buf) for i in q if W[i][0]==n])
        for g in getattr(L,'geoms',[L]):
            if g.geom_type!='LineString' or g.length<8: continue
            m=np.array(g.interpolate(.5,normalized=True).coords[0]);pm=Point(phi(m[None])[0]);c=GS[n].interpolate(GS[n].project(pm));v=np.array([c.x-pm.x,c.y-pm.y])
            if np.hypot(*v)<60: t=np.subtract(g.coords[-1],g.coords[0]);sh.append((v,t/(np.hypot(*t)+1e-9),g.length))
    if not sh: return np.zeros(2),sorted(ns)
    A=np.eye(2)*.05*sum(s[2] for s in sh);b=np.zeros(2)
    for v,t,l in sh: k=np.array([-t[1],t[0]]);A+=l*np.outer(k,k);b+=l*k*(k@v)
    return np.linalg.solve(A,b),sorted(ns)
def fit(Q,extra=0):
    near=[O[i].buffer(.15+extra) for i in OT.query(Q.buffer(3))];F=Q.difference(unary_union(near)) if near else Q
    F=F.buffer(-3).buffer(3)
    return None if F.is_empty else big(F).simplify(.5)
A=pickle.load(open('data/osm/areas.pkl','rb'));PN,PW=pickle.load(open(T+'/inpark.pkl','rb'))
FL=[LineString([I.real(y,x) for x,y in w[2]]) for w in PW];FT=STRtree(FL);NP=[Point(*I.real(n[1][1],n[1][0])) for n in PN];NT=STRtree(NP)
SAT={}
if os.path.exists(T+'/sat/log.txt'):
    for f in('log.txt','log2.txt'):
        if os.path.exists(f'{T}/sat/{f}'):
            for m in re.finditer(r'^(\w+) \S*@([\d.]+),([\d.]+),([\d.]+)m',open(f'{T}/sat/{f}').read(),re.M): SAT[m[1]]=tuple(float(m[k]) for k in(2,3,4))
from PIL import Image
def green(P):
    """回傳 f(實地 xy)→樹冠分數（0–1）；沒有衛星圖時為 None"""
    c=P.centroid
    for k,(la,lo,m) in SAT.items():
        o=I.real(la,lo)
        if not re.match(r'p\d',k) or not box(o[0]-m/2,o[1]-m/2,o[0]+m/2,o[1]+m/2).contains(P.buffer(-6)) or math.dist(o,(c.x,c.y))>25: continue
        im=np.array(Image.open(f'{T}/sat/{k}.jpg').convert('RGB').resize((600,600)),float);s=600/m
        from scipy import ndimage as ni
        ex=ni.gaussian_filter(2*im[...,1]-im[...,0]-im[...,2],2.2);lu=ni.gaussian_filter(im.mean(2),2.2)
        def f(X,ex=ex,lu=lu,o=o,s=s):
            i=np.clip(((X[:,1]-o[1])*s+300).astype(int),0,599);j=np.clip(((X[:,0]-o[0])*s+300).astype(int),0,599);e,l=ex[i,j],lu[i,j]
            lo_,hi=np.percentile(e,8),np.percentile(e,75);return np.clip((e-lo_)/(hi-lo_+1e-6),0,1)*np.where(l>np.percentile(l,90),.3,1)
        return k,f
    return None,None
def flat(F): 
    p=np.array(F.buffer(2).exterior.coords);x0,z0,x1,z1=F.bounds;X,Z=np.meshgrid(np.arange(x0,x1,4),np.arange(z0,z1,4));k=contains_xy(F,X.ravel(),Z.ravel());h=np.r_[terr(p[:,0],p[:,1]),terr(X.ravel()[k],Z.ravel()[k])];return float(h.min()),float(h.max())
r1=lambda L:[round(float(v),1) for p in L for v in p[:2]]
KIND={'凱歌堂':'chapel','腊葉館':'herb','新蘭亭':'pav','慈雲亭':'pav','八角亭':'oct'}      # 指定樣式的館舍（src/lm_garden.js）
areas=[];sites=[];seen=[]
def area(g):
    g=g.buffer(-1).buffer(1)
    for q in getattr(g,'geoms',[g]):
        if q.geom_type=='Polygon' and q.area>150: q=q.simplify(.8);areas.append({'r':[r1(q.exterior.coords[:-1])]+[r1(h.coords[:-1]) for h in q.interiors if Polygon(h).area>60]})
for a in A:
    t=a[1];n=t.get('name','')
    if t.get('leisure')!='park' or not n or SKIP.search(n) or not rings(a[2]): continue
    P=Polygon([I.real(y,x) for x,y in max(rings(a[2]),key=len)]).buffer(0)
    if P.is_empty or P.area<2500: continue
    P=big(P);fx=FIX.get(n,{})
    if fx.get('skip'): continue
    f=lambda X:phi(np.asarray(X,float).reshape(-1,2))
    Q0=big(Polygon(f(P.exterior.coords)).buffer(0));c=Q0.centroid
    if not(M['b'][0]+40<c.x<M['b'][2]-40 and M['b'][1]+40<c.y<M['b'][3]-40): continue
    dv,ns=shift(P);dv=np.array(fx.get('shift',dv),float);Q=affinity.translate(Q0,*dv);F=fit(Q)
    if F is None or F.area<250: continue
    if any(F.intersection(s).area>.3*F.area for s in seen): continue
    h0,h1=flat(F);nb=sum(B[i].intersects(F) for i in BT.query(F));wild=bool(WILD.search(n)) or P.area>60000 or h1-h0>1.2
    gd=fx.get('garden')
    if gd:      # 兩座大園區：地圖塗整塊，立體只做平緩的部分
        seen.append(F);area(F)
        if 'maxh' in fx:
            x0,z0,x1,z1=F.bounds;X,Z=np.meshgrid(np.arange(x0,x1,2.),np.arange(z0,z1,2.));from scipy import ndimage as ni
            H=ni.map_coordinates(HF,[(Z-M['b'][1])/G_,(X-M['b'][0])/G_],order=1);F=big(F.intersection(unary_union([box(a_-1.01,b_-1.01,a_+1.01,b_+1.01) for a_,b_ in zip(X[H<fx['maxh']],Z[H<fx['maxh']])])).buffer(-4).buffer(4)).simplify(.6)
            if 'add' in fx:      # 山腳的館舍基地：整塊納入整平範圍
                k_,q=fx['add'];la,lo,m=SAT[k_];o=I.real(la,lo);v=Polygon(f([(o[0]+(x-600)*m/1200,o[1]+(y-600)*m/1200) for x,y in q])+dv);v=affinity.scale(v,1.9,1.9).buffer(4);F=big(F.union(v).union(LineString([v.centroid,F.intersection(v.buffer(30)).representative_point()]).buffer(5))).simplify(.6)
            h0,h1=flat(F)
        wild=False;print('園區',n,'立體範圍',round(F.area),'地形',round(h0,1),round(h1,1))
    if fx.get('flat'): seen.append(F);area(F);print('只上色',n,fx.get('note'));continue
    if wild or F.area<700:
        if nb: F=F.difference(unary_union([B[i].buffer(5) for i in BT.query(F)]).buffer(0)).buffer(-5).buffer(5)      # 有建物佔住的部分不上色
        if not F.is_empty and F.area>300: seen.append(F);area(F);print('只上色',n,round(F.area),'地形',round(h0,1),round(h1,1))
        continue
    rm=[];cut=[]
    for i in BT.query(F):
        a_=B[i].intersection(F).area
        if a_<.3: continue
        if a_>.4*B[i].area: rm.append(i)
        else: cut.append(B[i].buffer(.7,join_style=2))
    if cut:
        F=F.difference(unary_union(cut)).buffer(-2.5).buffer(2.5)
        if F.is_empty: continue
        F=big(F).simplify(.4)
        if F.area<600: continue
    if not gd: seen.append(F);area(F)
    g=lambda X,f=f,dv=dv:f(X)+dv;s=dict(n=n,p=r1(F.exterior.coords[:-1]),rm=[int(v) for i in rm if B[i].intersects(F) for v in M['bld'][i][6][:2]])
    # 衛星圖像素（1200 px 方圖）→ 實地公尺，給 parks_fix.json 用
    def px(k,q): la,lo,m=SAT[k];o=I.real(la,lo);return [(o[0]+(x-600)*m/1200,o[1]+(y-600)*m/1200) for x,y in q]
    # 內部設施
    paths=[];pit=[];pg=[];wa=[];sh=[];wc=[];pl=[];bl=[]
    for q in fx.get('water',[]): wa.append(Polygon(g(px(*q))).buffer(0))
    zn=[];bl+=[(Polygon(px(v[0],v[1])).buffer(0),{'building:levels':str(v[2]),'_k':v[3] if len(v)>3 else '','_p':1}) for v in fx.get('hall',[])]
    for q in fx.get('lawn',[]): zn.append(('lawn',Polygon(g(px(*q))).buffer(0)))
    for q in fx.get('shelter',[]): sh.append(Point(g(px(q[0],[q[1]]))[0]))
    for i in FT.query(P):
        w=PW[i][1];L=FL[i];x=L.intersection(P)
        if x.length<.45*L.length and not(w.get('highway') and x.length>12): continue
        closed=PW[i][2][0]==PW[i][2][-1] and len(PW[i][2])>3;hw=w.get('highway');q=Polygon(g(L.coords)).buffer(0) if closed else None
        if w.get('leisure')=='pitch' and closed: pit.append((q,w.get('sport','')))
        elif w.get('leisure')=='playground' and closed: pg.append(q)
        elif (w.get('natural')=='water' or w.get('leisure')=='swimming_pool') and closed: wa.append(q)
        elif w.get('amenity')=='shelter' or w.get('building') in('roof','pavilion'): sh.append(q.centroid if closed else None)
        elif w.get('amenity')=='toilets' or w.get('building')=='toilets': wc.append(q.centroid if closed else None)
        elif hw=='pedestrian' and closed: pl.append(q)
        elif w.get('name')=='士林官邸正館': pass
        elif w.get('name') in fx.get('zone',{}) and closed: zn.append((fx['zone'][w['name']],q))
        elif w.get('building') and closed and Polygon(L.coords).area>(8 if w.get('name') in KIND else 20 if gd else 45): bl.append((Polygon(L.coords).buffer(0),{**w,'_k':KIND.get(w.get('name'),'gh' if w['building']=='greenhouse' else 'lodge') if gd else ''}))
        elif hw in('footway','path','pedestrian','steps','cycleway','service','track'):
            for u in getattr(x,'geoms',[x]):
                if u.geom_type=='LineString' and u.length>6: paths.append(LineString(g(u.coords)))
    for i in NT.query(P):
        if not P.contains(NP[i]): continue
        w=PN[i][0];q=Point(g([NP[i].coords[0]])[0])
        if w.get('leisure')=='playground': pg.append(q.buffer(6))
        elif w.get('amenity')=='shelter': sh.append(q)
        elif w.get('amenity')=='toilets': wc.append(q)
    keep=lambda L,m:[p for p in L if p is not None and F.buffer(-m).contains(p)]
    use=Polygon();pit2=[]
    for q,sp in pit:
        r=q.minimum_rotated_rectangle
        if r.geom_type!='Polygon': continue
        e=np.array(r.exterior.coords);a0,b0=e[1]-e[0],e[2]-e[1];la,lb=np.hypot(*a0),np.hypot(*b0);u=(a0 if la>lb else b0)/max(la,lb);cc=r.centroid
        for LL,WW in((28,15),(22,13),(15,11)):
            z=affinity.rotate(box(cc.x-LL/2,cc.y-WW/2,cc.x+LL/2,cc.y+WW/2),math.degrees(math.atan2(u[1],u[0])),origin=cc)
            if F.buffer(-1.5).contains(z) and not z.intersects(use): use=use.union(z.buffer(1.5));pit2.append([round(cc.x,1),round(cc.y,1),round(math.atan2(u[1],u[0]),3),LL,WW,sp.split(';')[0]]);break
    wa=[big(q.intersection(F.buffer(-2.5)).difference(use).buffer(-1).buffer(1)) for q in wa if q.intersection(F.buffer(-2.5)).area>25];wa=[q for q in wa if not q.is_empty and q.area>25]
    use=unary_union([use]+[q.buffer(1.4) for q in wa]);bl2=[]
    for q,w in sorted(bl,key=lambda v:(-v[1].get('_p',0),-(v[1].get('_k','') not in('','lodge','gh')),-v[0].area))[:18 if gd else 4]:      # 真實館舍：尺寸照實際，放不下才縮（最多到 .7）
        c=q.centroid;gc=g([(c.x,c.y)])[0];r=q.minimum_rotated_rectangle if q.area>.82*q.minimum_rotated_rectangle.area else q.simplify(1.)
        in_=np.array(F.representative_point().coords[0])-gc;in_/=np.hypot(*in_)+1e-9;hit=0
        for k_ in(1,.85,.7):
            for mv in((0,4,8,13,18,24) if w.get('_k')!='villa' else range(0,60,4)):      # 街道壓縮後會貼到邊，往園內讓一點
                e=gc+in_*mv;z=affinity.scale(affinity.translate(r,e[0]-c.x,e[1]-c.y),k_,k_,origin=(e[0],e[1]))
                if F.buffer(-1.5).contains(z) and not z.intersects(use): use=use.union(z.buffer(1.2));lv=w.get('building:levels','');bl2.append([int(float(lv)) if lv.replace('.','').isdigit() else (1 if q.area<140 else 2),r1(z.exterior.coords[:-1])]+([w['_k']] if w.get('_k') else []));hit=1;break
            if hit: break
    s.update(_pg=pg,_sh=keep(sh,4),_wc=keep(wc,4),_pl=pl,_pa=paths,pit=pit2,wa=[r1(q.simplify(.5).exterior.coords[:-1]) for q in wa],bl=bl2,_fx=fx,_use=use,_F=F,_P=P,_g=g,_b=nb,_h=(h0,h1),_ns=ns,_dv=dv,_zn=zn,_gd=gd);sites.append(s)

# ── 內部配置
def poisson(R,d,w,n=30000):
    """R 內隨機撒點、間距 d；w(xy) 為保留機率"""
    x0,z0,x1,z1=R.bounds;X=rng.uniform((x0,z0),(x1,z1),(min(n,int((x1-x0)*(z1-z0)*3)+50),2));X=X[contains_xy(R,X[:,0],X[:,1])];o=[]
    p=w(X) if len(X) else [];cell={}
    for q,k in zip(X,p):
        if rng.random()>k: continue
        c=(int(q[0]//d),int(q[1]//d))
        if any(np.hypot(*(q-r))<d for i in(-1,0,1) for j in(-1,0,1) for r in cell.get((c[0]+i,c[1]+j),[])): continue
        cell.setdefault(c,[]).append(q);o.append(q)
    return o
lines=lambda g:[l for l in getattr(g,'geoms',[g]) if l.geom_type=='LineString' and l.length>.5]
out=[]
for s in sites:
    F,P,g,use=s['_F'],s['_P'],s['_g'],s['_use'];rw=unary_union([RW[i] for i in RT.query(F.buffer(4))]);x=F.exterior.intersection(rw.buffer(1.6)) if not rw.is_empty else Polygon();ls=lines(x);x=linemerge(MultiLineString(ls)) if len(ls)>1 else ls[0] if ls else x;fr=[l for l in lines(x) if l.length>4]
    key,sc=green(P);IN=F.buffer(-1.4);guess=[]
    # 實地細格：讀樹冠與鋪面
    x0,z0,x1,z1=P.bounds;st=1.5;X,Z=np.meshgrid(np.arange(x0,x1,st),np.arange(z0,z1,st));R=np.c_[X.ravel(),Z.ravel()];k=contains_xy(P,R[:,0],R[:,1])
    gr=np.zeros(len(R))+.8
    if sc is not None and k.any(): gr[k]=sc(R[k])
    pl=[q for q in s['_pl']]
    if sc is not None:
        from scipy import ndimage as ni
        m=ni.binary_opening(((gr<.16)&k).reshape(X.shape),iterations=2);lb,nn=ni.label(m);sz=[(int((lb==i+1).sum()),i+1) for i in range(nn)]
        for a_,i in sorted(sz,reverse=True)[:2]:
            if a_*st*st<90: continue
            u=R[(lb==i).ravel()];q=unary_union([Point(*v).buffer(1.5) for v in g(u)]).buffer(1).buffer(-1.6);pl.append(q)
    pl=[big(q.intersection(F.buffer(-1.6)).difference(use)) for q in pl if q.intersection(F.buffer(-1.6)).area>30];pl=[q.buffer(-1).buffer(1.8).buffer(-.8).simplify(.35) for q in pl];pl=[big(q) for q in pl if not q.is_empty];cap=.28*F.area;P2=[]
    for q in sorted(pl,key=lambda q:-q.area):
        if q.area>cap: q=big(q.intersection(q.representative_point().buffer(math.sqrt(cap/math.pi))))
        if q.area>28 and not any(q.intersects(p) for p in P2): P2.append(q)
    pl=P2[:2]
    # 步道：長的優先，和已收的平行太近就捨去
    acc=[];U=Polygon()
    for l in sorted((v for p in s['_pa'] for v in lines(p.intersection(F.buffer(.4)).difference(use.buffer(.8)))),key=lambda l:-l.length):
        for q in lines(l.difference(U)):
            if q.length<(4 if s['_gd'] else 6): continue
            c=list(q.simplify(.25).coords)      # 去重時切短的端頭接回既有步道，交會處才不會斷開
            if acc:
                AL=unary_union(acc)
                for e in(0,-1):
                    p=Point(c[e]);d_=AL.distance(p)
                    if .3<d_<7:
                        t=nearest_points(AL,p)[0]
                        if not LineString([p,t]).intersects(use): c.insert(0,(t.x,t.y)) if e==0 else c.append((t.x,t.y))
            acc.append(LineString(c))
        U=unary_union([q.buffer(5) for q in acc])
    if sum(q.length for q in acc)<.45*math.sqrt(F.area)*2:      # OSM 沒畫步道：沿邊界內縮一圈，接到臨路側（推定）
        r=F.buffer(-min(7,math.sqrt(F.area)*.16));guess.append('步道')
        if not r.is_empty: acc.append(LineString(big(r).simplify(2.2).exterior.coords))
    # 廣場沒有就放在離邊界最遠處（推定）
    from shapely import maximum_inscribed_circle
    def spot(r0,avoid,near=None):
        """離邊界最遠的空位；回傳中心與可用半徑"""
        Z_=F.buffer(-1.5).difference(avoid) if not avoid.is_empty else F.buffer(-1.5)
        if Z_.is_empty: return None
        c=maximum_inscribed_circle(big(Z_),tolerance=.4);p=np.array(c.coords);r=float(np.hypot(*(p[1]-p[0])))
        return (p[0],min(r0,r)) if r>3 else None
    if not pl:
        v=spot(6.5,use);
        if v: guess.append('廣場');pl=[Point(*v[0]).buffer(v[1]*.92,8).simplify(.1)]
    use=unary_union([use]+[q.buffer(.4) for q in pl])
    # 遊戲場
    pg=[]
    for q in s['_pg']:
        c=q.centroid
        if not F.buffer(-4.5).contains(c): c=F.buffer(-5.5).exterior.interpolate(F.buffer(-5.5).exterior.project(c)) if F.buffer(-5.5).geom_type=='Polygon' and not F.buffer(-5.5).is_empty else None
        if c is None: continue
        r=min(8.,F.exterior.distance(c)-1,max(5.,math.sqrt(q.area/math.pi)));z=c.buffer(r)
        if r>=4.2 and not any(math.dist(v[:2],(c.x,c.y))<v[2]+r for v in pg) and not z.intersects(s['_use']) : pg.append([round(c.x,1),round(c.y,1),round(r,1)])
    if s['_fx'].get('noplay'): pg=[]
    elif not pg:
        v=spot(7.5,unary_union([use]+[q.buffer(1.2) for q in acc]))
        if v is None or v[1]<4.2: v=spot(7,use)
        if v and v[1]>=4.2: guess.append('遊戲場');pg=[[*(round(float(t),1) for t in v[0]),round(v[1]*.95,1)]]
    pg=pg[:2];pgU=unary_union([Point(*v[:2]).buffer(v[2]+.3) for v in pg]) if pg else Polygon();pl=[big(q.difference(pgU.buffer(.3))) for q in pl if q.difference(pgU.buffer(.3)).area>18]
    use=unary_union([use,pgU]);acc=[q for l in acc for q in lines(l.difference(unary_union([pgU]+[p.buffer(-.6) for p in pl]))) if q.length>3]
    # 入口：步道碰到臨路側的地方；沒有就在最長臨路側開一個並接到廣場
    fu=unary_union(fr) if fr else None;gate=[]
    for l in acc:
        for e in(0,-1):
            p=Point(l.coords[e])
            if fu is not None and fu.distance(p)<2.2 and all(p.distance(Point(*v[:2]))>13 for v in gate): q=fu.interpolate(fu.project(p)) if fu.geom_type=='LineString' else min((l_.interpolate(l_.project(p)) for l_ in fu.geoms),key=p.distance);gate.append([q.x,q.y])
    tgt=(pl[0].centroid if pl else F.representative_point())
    for l in sorted(fr,key=lambda l:-l.length)[:2]:
        if l.length<14 or any(l.distance(Point(*v))<2 for v in gate): continue
        p=l.interpolate(l.project(tgt)) if 5<l.project(tgt)<l.length-5 else l.interpolate(.5,normalized=True);c=LineString([(p.x,p.y),(tgt.x,tgt.y)]).difference(unary_union([s['_use']]+[q.buffer(-.6) for q in pl]))
        c=lines(c);c=[q for q in c if q.distance(p)<.6]
        if c and F.buffer(.5).contains(c[0]): gate.append([p.x,p.y]);acc.append(c[0])
    gate=gate[:5]
    PA=unary_union([l.buffer(1.3) for l in acc]) if acc else Polygon()
    # 小建物
    ob=[]
    def put(c,r,k,ry):
        z=Point(*c).buffer(r)
        if not F.buffer(-1.2).contains(z) or any(z.intersects(Point(*v[1:3]).buffer(v[4])) for v in ob): return False
        ob.append([k,round(c[0],1),round(c[1],1),round(ry,2),r]);return True
    def ang(c):
        d=[(l.distance(Point(*c)),l) for l in acc]
        if not d: return 0.
        l=min(d,key=lambda v:v[0])[1];q=l.interpolate(l.project(Point(*c)));return math.atan2(q.x-c[0],q.y-c[1])
    def off(p,r,k):
        for rr in np.arange(0,16,1.):
            for a_ in np.linspace(0,2*math.pi,13)[:-1]:
                c=(p.x+math.cos(a_)*rr,p.y+math.sin(a_)*rr);z=Point(*c).buffer(r)
                if F.buffer(-1.2).contains(z) and not z.intersects(use) and not z.intersects(PA) and put(c,r,k,ang(c)): return True
        return False
    ns=0
    for p in s['_sh'][:2]: ns+=off(p,3.3,'s')
    if not ns and F.area>1500 and off(tgt,3.3,'s'): guess.append('涼亭')
    nw=0
    for p in s['_wc'][:1]: nw+=off(p,3.6,'w')
    OB=unary_union([Point(*v[1:3]).buffer(v[4]+.2) for v in ob]) if ob else Polygon()
    # 沿步道的路燈與座椅
    lam=[];ben=[];hard=unary_union([use,OB]);side=1
    for l in acc:
        for d in np.arange(3.5,l.length-1,6.):
            p=np.array(l.interpolate(d).coords[0]);q=np.array(l.interpolate(min(d+.4,l.length)).coords[0]);t=(q-p)/(np.hypot(*(q-p))+1e-9);nv=np.array([-t[1],t[0]])*side;side=-side;i=int(round((d-3.5)/6));c=p+nv*1.75
            if not F.buffer(-.7).contains(Point(*c)) or hard.buffer(.5).contains(Point(*c)) or PA.buffer(.15).contains(Point(*c)): continue
            if i%3==0 and all(math.dist(c,v)>13 for v in lam): lam.append(c)
            elif i%3 and all(math.dist(c,v[:2])>5 for v in ben) and all(math.dist(c,v)>2.6 for v in lam) and F.buffer(-1.6).contains(Point(*c)): ben.append([*(p+nv*2.05),math.atan2(-nv[0],-nv[1])])
    for q in pl:      # 廣場邊座椅
        r=q.exterior;m=max(3,int(r.length/7))
        for i in range(m):
            p=np.array(r.interpolate((i+.5)/m,normalized=True).coords[0]);cc=np.array(q.centroid.coords[0]);v=cc-p;v/=np.hypot(*v)+1e-9;c=p+v*.75
            if not PA.buffer(.6).contains(Point(*c)) and q.contains(Point(*c)) and all(math.dist(c,b_[:2])>4 for b_ in ben): ben.append([*c,math.atan2(v[0],v[1])])
    for v in pg:      # 遊戲場旁一盞
        if all(math.dist(v[:2],u)>9 for u in lam):
            for a_ in np.linspace(0,6.28,17):
                c=(v[0]+math.cos(a_)*(v[2]+.9),v[1]+math.sin(a_)*(v[2]+.9))
                if F.buffer(-.8).contains(Point(*c)) and not unary_union([PA,OB,s['_use']]+[q.buffer(.4) for q in pl]).contains(Point(*c)): lam.append(np.array(c));break
    # 花圃：列在分區內，避開步道、燈、椅（k：rose 玫瑰列 hedge 矮綠籬 mix 花帶 herb 香草）
    fl=[];ZN=[];stop=unary_union([PA.buffer(.35),hard.buffer(.5)]+[Point(*c).buffer(1.1) for c in lam]+[Point(*b_[:2]).buffer(1.9) for b_ in ben]+[Point(*c).buffer(2.5) for c in gate])
    for kd,z in s['_zn']:
        z=z.intersection(F.buffer(-1.2)).difference(use)
        if z.is_empty: continue
        z=big(z);ZN.append(z)
        def rows(q,d,al,k,m=2.):
            c=q.centroid;R_=math.hypot(*(np.subtract(q.bounds[2:],q.bounds[:2])));ca,sa=math.cos(al),math.sin(al)
            for t in np.arange(-R_/2,R_/2,d):
                for l in lines(LineString([(c.x-sa*t-ca*R_,c.y+ca*t-sa*R_),(c.x-sa*t+ca*R_,c.y+ca*t+sa*R_)]).intersection(q).difference(stop)):
                    if l.length>m: fl.append([k,r1(l.coords)])
        e=np.array(z.minimum_rotated_rectangle.exterior.coords);a_,b_=e[1]-e[0],e[2]-e[1];lo=a_ if np.hypot(*a_)>np.hypot(*b_) else b_;al=math.atan2(lo[1],lo[0])
        if kd=='rose': rows(z.buffer(-1.2),2.4,al+math.pi/2,'rose')
        elif kd=='herb': rows(z.buffer(-1),1.9,al,'herb')
        elif kd=='round':
            c=np.array(z.centroid.coords[0]);rr=z.exterior.distance(z.centroid)
            for f_,kf in((.92,'hedge'),(.78,'mix'),(.70,'mix'),(.42,'mix'),(.34,'hedge')):
                q=LineString([c+rr*f_*(1+.13*math.sin(3*t+f_*2))*np.array([math.cos(t),math.sin(t)]) for t in np.linspace(0,2*math.pi,49)])
                fl+=[[kf,r1(l.coords)] for l in lines(q.difference(stop)) if l.length>2]
        elif kd=='formal':
            L_,W_=np.hypot(*lo),z.area/np.hypot(*lo);nx,nz=max(2,round(L_/11)),2;ux=lo/L_;uz=np.array([-ux[1],ux[0]]);c=np.array(z.centroid.coords[0])
            for i in range(nx):
                for j in range(nz):
                    m=c+ux*(i-(nx-1)/2)*L_/nx+uz*(j-(nz-1)/2)*W_/nz;hx,hz=L_/nx/2-1.3,W_/nz/2-1.3;q=Polygon([m+ux*a1*hx+uz*b1*hz for a1,b1 in((-1,-1),(1,-1),(1,1),(-1,1))])
                    if not z.contains(q) or min(hx,hz)<1.5: continue
                    fl+=[['hedge',r1(l.coords)] for l in lines(q.exterior.difference(stop)) if l.length>1.5];rows(q.buffer(-1.1),1.5,al,'mix')
    # 大王椰子道：指定點附近最長的步道兩側
    pm=[]
    if s['_fx'].get('palm') and acc:
        p=Point(g([I.real(*s['_fx']['palm'])])[0]);l=max(acc,key=lambda l:l.intersection(p.buffer(45)).length)
        for t in np.arange(2,l.length-2,6.5):
            a_=l.interpolate(t);b_=l.interpolate(t+.4);v=np.array([b_.x-a_.x,b_.y-a_.y]);v/=np.hypot(*v)+1e-9
            for sd in(-1,1):
                c=np.array([a_.x-v[1]*sd*3.1,a_.y+v[0]*sd*3.1]);q=Point(*c)
                if a_.distance(p)<60 and F.buffer(-2).contains(q) and not hard.buffer(2.2).contains(q) and all(math.dist(c,u)>1.8 for u in lam+[b_1[:2] for b_1 in ben]) and PA.distance(q)>.6: pm.append(c)
    # 樹：分數高的地方密
    free=F.buffer(-1.7).difference(unary_union([hard.buffer(.9),OB.buffer(4.3),unary_union([Polygon(np.array(v[1]).reshape(-1,2)) for v in s['bl']]).buffer(3.4),unary_union([Point(*v[:2]).buffer(v[2]+3.2) for v in pg]) if pg else Polygon(),PA.buffer(.7)]+[q.buffer(1.6) for q in ZN]+[Point(*c).buffer(5) for c in pm]+[Point(*c).buffer(3.5) for c in lam]+[Point(*b_[:2]).buffer(1.5) for b_ in ben]+[Point(*c).buffer(4) for c in gate]))
    from scipy.spatial import cKDTree
    KT=cKDTree(g(R[k])) if k.any() else None;gk=gr[k]
    wt=lambda Y:np.clip(gk[KT.query(Y)[1]]*1.15-.08,.03,1) if KT is not None else np.full(len(Y),.8)
    tr=poisson(free,6. if s['_gd'] else 6.4,wt) if not free.is_empty else []
    o={'n':s['n'],'p':s['p'],'pa':[[2.4 if l.length>18 else 2.,r1(l.coords)] for l in acc],'pl':[r1(q.exterior.coords[:-1]) for q in pl if q.geom_type=='Polygon'],'pg':pg,'pit':s['pit'],'wa':s['wa'],'ob':[v[:4] for v in ob],'bl':s['bl'],'rm':s['rm'],'h':round(s['_h'][1],1),'st':s['_fx'].get('style',0),'la':r1(lam),'be':[[round(float(u),2) for u in b_] for b_ in ben],'tr':[round(float(v)*10) for q in tr for v in q],'fr':[r1(l.simplify(.3).coords) for l in fr],'ga':[[round(v,1) for v in q] for q in gate]}
    if s['_fx'].get('fence'): o['fe']=1
    if s['_gd']: o.update(gd=1,fl=fl,pm=r1(pm),lo=s['_fx'].get('lotus',0))
    out.append(o);ge=np.mean(gk) if len(gk) else 0
    print(f"{s['n'][:12]:<12} {F.area:6.0f} m² 建物{s['_b']:<2} 地形{s['_h'][0]:.1f}~{s['_h'][1]:.1f} 移{np.round(s['_dv']).astype(int).tolist()} 步道{len(acc)} 廣場{len(pl)} 遊戲場{len(pg)} 球場{len(s['pit'])} 水{len(s['wa'])} 亭{sum(v[0]=='s' for v in ob)} 館{len(s['bl'])} 廁{sum(v[0]=='w' for v in ob)} 口{len(gate)} 燈{len(lam)} 椅{len(ben)} 樹{len(tr)} 圖{key} 推定{guess} 臨{s['_ns'][:4]}")
# ── 既有的大公園：只補地圖色塊
def lot(x,z,deg,p):
    c,s_=math.cos(math.radians(deg)),math.sin(math.radians(deg));return Polygon([(x+c*u+s_*v,z-s_*u+c*v) for u,v in p]).buffer(0)
for f in('lm_expo','lm_xinsheng'):
    for m in re.finditer(r'const (\w+)=new KLot\((-?[\d.]+),(-?[\d.]+),(-?[\d.]+),(\[\[.*?\]\])',open(f'{ROOT}/src/{f}.js',encoding='utf8').read()):
        if m[1]!='LTF': area(lot(float(m[2]),float(m[3]),float(m[4]),json.loads(m[5])))
for k in('p228','daan','cks','sys'): area(SI[k])
WU=unary_union(WAT).buffer(0)
for a in A:
    n=a[1].get('name','')
    if a[1].get('leisure')=='park' and n in('大湖公園','碧湖公園') and rings(a[2]):
        k='dahu' if n[0]=='大' else 'bihu';q=Polygon(phi(np.array([I.real(y,x) for x,y in max(rings(a[2]),key=len)]))).buffer(0);q=affinity.translate(q,*shift(Polygon([I.real(y,x) for x,y in max(rings(a[2]),key=len)]).buffer(0))[0]);nr=[RW[i] for i in RT.query(q)]+[B[i].buffer(3) for i in BT.query(q)];area(q.union(SI[k]).difference(unary_union([WU]+nr)).buffer(-2).buffer(2))
J=lambda v:json.dumps(v,ensure_ascii=False,separators=(',',':'))
with open(ROOT+'/src/parks_data.js','w',encoding='utf8') as h:
    h.write('// 由 tools/parks_build.py 產生，不要手改；逐座調整寫在 tools/parks_fix.json。座標為遊戲公尺（tr 為 ×10）\n// PARK_AREAS：地圖上的公園色塊（r＝外環與內環）。PARK_SITES：立體公園配置，n 名稱 p 邊界 pa 步道[寬,折線] pl 廣場 pg 遊戲場[x,z,半徑] pit 球場[x,z,角,長,寬,種類] wa 水池 ob 小建物[s 涼亭｜w 公廁,x,z,角] bl 館舍[樓層,平面] rm 要移走的一般建物（首點）h 地形高差 st 樣式（1 中式庭園）la 燈 be 座椅[x,z,角] tr 樹 fr 臨路側 ga 入口 fe 臨路為鐵欄杆圍牆 gd 大園區（館舍第三欄為樣式，fl 花圃列 pm 大王椰子 lo 第一座水池是荷花池）\n')
    h.write('const PARK_AREAS=['+',\n'.join(J(v) for v in areas)+'];\nconst PARK_SITES=['+',\n'.join(J(v) for v in out)+'];\n')
print('色塊',len(areas),'立體公園',len(out),'檔案',os.path.getsize(ROOT+'/src/parks_data.js')//1024,'KB')
