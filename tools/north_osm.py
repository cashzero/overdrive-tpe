#!/usr/bin/env python3
"""士林・天母・北投・陽明山主要道路：由 OSM 抽出中心線（雙向分隔道路取兩側平均）→ data/osm/north_roads.json
用法：python north_osm.py <scratch>。座標為遊戲座標（經緯度等比 0.45）。"""
import pickle,math,json,sys,re,heapq,collections
import numpy as np
S=sys.argv[1];K=.45;KX=111320*math.cos(math.radians(25.045));KZ=110770
G=lambda p:((p[0]-121.545)*KX*K,-(p[1]-25.045)*KZ*K)
_,ways=pickle.load(open(S+'/osm/ways.pkl','rb'))
OK={'primary','secondary','tertiary','unclassified','residential','trunk','primary_link','secondary_link','tertiary_link','living_street','road'}
adj=collections.defaultdict(list);pos={};nm=collections.defaultdict(set);cls={}
for i,t,r,c in ways:
    if t.get('highway') not in OK:continue
    q=[G(p) for p in c]
    if not any(-2600<x<2100 and -6000<z<-1000 for x,z in q):continue
    n=re.sub(r'[一二三四五六七八九十]+段$','',t.get('name','') or '')
    for a,b,p,w in zip(r,r[1:],q,q[1:]):
        pos[a]=p;pos[b]=w;d=math.dist(p,w);nm[n]|={a,b}
        adj[a].append((b,d,n,t['highway']))
        if t.get('oneway')!='yes' and t.get('junction')!='roundabout':adj[b].append((a,d,n,t['highway']))
def near(p,names):
    return min((n for k in names for n in nm.get(k,())),key=lambda n:math.dist(pos[n],p))
def path(a,b,names,pen=5.):
    D={a:0};pr={};h=[(0,a)]
    while h:
        d,u=heapq.heappop(h)
        if u==b:break
        if d>D[u]:continue
        for v,l,n,c in adj[u]:
            e=d+l*(1 if n in names else pen)
            if e<D.get(v,1e18):D[v]=e;pr[v]=u;heapq.heappush(h,(e,v))
    if b not in D:return None
    o=[b]
    while o[-1]!=a:o.append(pr[o[-1]])
    return np.array([pos[n] for n in o[::-1]])
def rs(p,st):
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];n=max(1,round(s[-1]/st));q=np.linspace(0,s[-1],n+1);return np.c_[np.interp(q,s,p[:,0]),np.interp(q,s,p[:,1])]
def dp(p,e):
    if len(p)<3:return p
    a,b=p[0],p[-1];d=b-a;l=np.hypot(*d);v=p-a;x=np.abs(v[:,0]*d[1]-v[:,1]*d[0])/l if l>1e-6 else np.hypot(*v.T);i=int(np.argmax(x))
    return np.vstack([dp(p[:i+1],e)[:-1],dp(p[i:],e)]) if x[i]>e else np.array([a,b])
def line(names,pts,tol=1.6,merge=45,pen=5.):
    """依序經過 pts（遊戲座標）的中心線"""
    names=names if isinstance(names,(list,tuple)) else [names];o=[]
    for a,b in zip(pts,pts[1:]):
        na,nb=near(a,names),near(b,names);f=path(na,nb,names,pen);r=path(nb,na,names,pen)
        if f is None and r is None:raise SystemExit(f'{names} {a}->{b} 不通')
        if f is None:f=r[::-1]
        f=rs(f,3.)
        if r is not None:
            r=rs(r,3.);d=np.hypot(f[:,None,0]-r[None,:,0],f[:,None,1]-r[None,:,1]);j=d.argmin(1);m=d.min(1);w=np.clip((merge-m)/8,0,1)[:,None];f=f+(r[j]-f)*.5*w
            k=9;pad=np.pad(f,((k,k),(0,0)),'edge');sm=np.stack([np.convolve(pad[:,c],np.ones(5)/5,'same')[k:-k] for c in(0,1)],1);f=np.where((m>1.)[:,None]&(w>0),sm,f)
        o.append(f if not o else f[1:])
    return [[round(float(x),1),round(float(z),1)] for x,z in dp(np.vstack(o),tol)]
R={}
def add(k,*a,**kw):
    R[k]=line(*a,**kw);p=np.array(R[k]);print(k,len(p),'長',round(np.hypot(*np.diff(p,axis=0).T).sum()),p[0],p[-1])
exec(open(sys.path[0]+'/north_list.py').read())
# 分隔道兩側取平均後，頭尾或接合處會留下短折返：轉角超過約 100° 且有一側短於 22 m 就拿掉
def unfold(p):
    p=list(p);i=1
    while 0<i<len(p)-1:
        a=(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);b=(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]);la,lb=math.hypot(*a),math.hypot(*b)
        if min(la,lb)<.05 or (a[0]*b[0]+a[1]*b[1])/(la*lb)<-.2 and min(la,lb)<22: p.pop(i+1 if i+1==len(p)-1 and lb<=la else i);i=max(1,i-1)
        else: i+=1
    return p
R={k:unfold(v) for k,v in R.items()}
json.dump(R,open(S+'/osm/north_roads.json','w'),ensure_ascii=False,separators=(',',':'))
