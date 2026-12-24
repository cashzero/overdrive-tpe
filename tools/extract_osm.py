# 由 data/osm/taiwan-latest.osm.pbf 抽出建圖要用的部分：python -I tools/extract_osm.py data
#   osm/ways.pkl   市區與陽明山範圍的線、點    osm/areas.pkl  關聯型面（河川、公園、大型建物）
#   osm/exp.json   快速道路、高速公路與匝道    air/air.json   松山機場周邊
#   osm/ext3.pkl   陽金公路、北宜公路全線（到頭城青雲路口）    dem2/h.npy  高程拼圖
import osmium,pickle,json,sys,time,os,math,heapq,collections
import numpy as np
from PIL import Image
S=sys.argv[1];F=S+'/osm/taiwan-latest.osm.pbf';t0=time.time();os.makedirs(S+'/air',exist_ok=True)
W,So,Ea,N=121.485,24.995,121.605,25.175                      # 市區＋陽明山
XB=(121.44,24.94,121.66,25.16);AB=(121.530,25.056,121.578,25.080) # 快速道路、機場
KEY=('building','building:part','highway','railway','natural','landuse','leisure','waterway','water','aeroway','man_made','barrier','amenity','tourism','historic','shop','bridge')
AK=('aeroway','building','building:part','barrier','amenity','railway','man_made','highway','landuse','military','public_transport');HW={'motorway','trunk','motorway_link','trunk_link'}
inb=lambda b,x,y:b[0]<x<b[2] and b[1]<y<b[3]
def lines():
    # 線與點：市區、快速道路、機場、陽金與北宜
    nodes,ways,exp,an,aw,rel,hy,TC=[],[],[],[],[],[],[],{}
    TID=(1172874149,254109695,254110632,18142860,425376485,425376487) # 頭城端：二段、一段、分隔段兩幅×2
    fp=osmium.FileProcessor(F).with_locations().with_filter(osmium.filter.EmptyTagFilter()).with_filter(osmium.filter.KeyFilter(*{*KEY,*AK}))
    for o in fp:
        T=o.tags
        if o.is_node():
            x,y=o.location.lon,o.location.lat
            if W<x<Ea and So<y<N and any(k in T for k in KEY): nodes.append((o.id,x,y,dict(T)))
            if inb(AB,x,y) and ('aeroway' in T or 'man_made' in T): an.append([o.id,dict(T),x,y])
        elif o.is_way():
            p=[(n.lon,n.lat) for n in o.nodes if n.location.valid()]
            if len(p)<2: continue
            if any(k in T for k in KEY) and len(p)==len(o.nodes) and any(W<x<Ea and So<y<N for x,y in(p[0],p[len(p)//2],p[-1])): ways.append((o.id,dict(T),[n.ref for n in o.nodes],p))
            if T.get('highway') in HW and any(inb(XB,*q) for q in p): exp.append(dict(type='way',id=o.id,tags=dict(T),geometry=[dict(lat=y,lon=x) for x,y in p]))
            ref=T.get('ref','').replace('台','').split(';');nm=T.get('name','')
            if T.get('highway') and (('2甲' in ref or '9' in ref) or nm in('陽金公路','北宜公路','北宜路')) and 121.5<p[0][0]<121.9 and 24.78<p[0][1]<25.27: hy.append((ref,nm,[n.ref for n in o.nodes],p))
            if o.id in TID: TC[o.id]=np.array(p)
            if any(k in T for k in AK) and any(inb(AB,*q) for q in p): aw.append([o.id,dict(T),p])
        elif 'aeroway' in T or 'building' in T: rel.append([o.id,dict(T),[(m.type,m.ref,m.role) for m in o.members]])
    ids={w[0] for w in aw};rel=[r for r in rel if any(m[1] in ids for m in r[2])]
    pickle.dump((nodes,ways),open(S+'/osm/ways.pkl','wb'));json.dump(dict(elements=exp),open(S+'/osm/exp.json','w'),ensure_ascii=False);json.dump(dict(n=an,w=aw,r=rel),open(S+'/air/air.json','w'),ensure_ascii=False)
    print('線',len(ways),'點',len(nodes),'快速道路',len(exp),'機場',len(aw),len(rel),round(time.time()-t0),'秒',flush=True)
    # 陽金、北宜：沿路名／編號走最短路徑接成單線
    dk=lambda a,b:math.hypot((a[0]-b[0])*101000,(a[1]-b[1])*110770)
    def route(ref,a,b,names):
        G=collections.defaultdict(list);P={}
        for r,n,nd,c in hy:
            if ref not in r and n not in names: continue
            for u,v,p,q in zip(nd,nd[1:],c,c[1:]): P[u]=p;P[v]=q;d=dk(p,q);G[u].append((v,d));G[v].append((u,d))
        ends=[u for u in P if len(G[u])==1]                      # 接起小缺口
        for i,u in enumerate(ends):
            for v in ends[i+1:]:
                d=dk(P[u],P[v])
                if d<260: G[u].append((v,d*3));G[v].append((u,d*3))
        s,t=(min(P,key=lambda i:dk(P[i],q)) for q in(a,b));D={s:0};pr={};h=[(0,s)]
        while h:
            d,u=heapq.heappop(h)
            if u==t: break
            if d>D[u]: continue
            for v,w in G[u]:
                if d+w<D.get(v,1e18): D[v]=d+w;pr[v]=u;heapq.heappush(h,(d+w,v))
        o=[t]
        while o[-1]!=s: o.append(pr[o[-1]])
        return [P[i] for i in o[::-1]]
    Y=route('2甲',(121.548,25.155),(121.637,25.222),('陽金公路',));B=np.array(route('9',(121.541,24.957),(121.823,24.859),('北宜公路','北宜路')))
    def rs(p,n): s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];t=np.linspace(0,s[-1],n);return np.c_[np.interp(t,s,p[:,0]),np.interp(t,s,p[:,1])]
    a,b,c,c2,e,f=(TC[i] for i in TID);i=int(np.argmin(np.hypot(*(B-a[0]).T)))
    B=np.vstack([B[:i],a,b[1:],((rs(c,80)+rs(c2[::-1],80))/2)[1:],((rs(e,20)+rs(f[::-1],20))/2)[1:]]) # 分隔段取兩幅中線
    pickle.dump((Y,[tuple(p) for p in B]),open(S+'/osm/ext3.pkl','wb'));print('陽金',len(Y),'北宜',len(B))
def polys():
    # 關聯型面
    areas=[]
    fp=osmium.FileProcessor(F).with_areas(osmium.filter.KeyFilter('natural','landuse','leisure','water','building','waterway'),osmium.filter.EntityFilter(osmium.osm.RELATION)).with_filter(osmium.filter.EntityFilter(osmium.osm.AREA))
    for o in fp:
        if not o.is_area() or o.from_way(): continue
        try: ps=[([(n.lon,n.lat) for n in r],[[(n.lon,n.lat) for n in i] for i in o.inner_rings(r)]) for r in o.outer_rings()]
        except Exception: continue
        if any(W<x<Ea and So<y<N for r,_ in ps for x,y in r): areas.append((o.orig_id(),dict(o.tags),ps))
    pickle.dump(areas,open(S+'/osm/areas.pkl','wb'));print('面',len(areas),round(time.time()-t0),'秒',flush=True)
def dem():
    D=np.zeros((16*256,13*256),np.float32)
    for i in range(13):
        for j in range(16):
            a=np.asarray(Image.open(f'{S}/dem2/13_{6859+i}_{3498+j}.png').convert('RGB')).astype(np.float32);D[j*256:j*256+256,i*256:i*256+256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    np.save(S+'/dem2/h.npy',D);print('高程',D.shape,D.min(),D.max())

if __name__=='__main__':
    # 三部分互不相依，同時跑
    from multiprocessing import Process
    P=[Process(target=f) for f in(lines,polys,dem)]
    for p in P: p.start()
    for p in P: p.join()
    if any(p.exitcode for p in P): sys.exit('抽取失敗')
