"""把道路轉接（road_transitions）與隧道洞口（transition_portals）套到重建後的地圖。
那兩支程式的道路編號寫死在當時的地圖上；重建後 edge 編號會位移，這裡用路名、種類和端點座標把舊編號對到新編號。
橋面（rib）編號與節點數由原程式的檢查把關，對不上就停。洞口外側的鋪面和人行道也在這裡接順（mouths）。
在 data/work/v2 這類工作夾執行：PYTHONPATH=tools:../../../tools python ../../../tools/apply_transitions.py 舊地圖.json 輸入.json 輸出.json [輸入hf.bin 輸出hf.bin]"""
import json,sys
from collections import defaultdict
import numpy as np
import road_transitions as R,transition_portals as P
from check_transitions import roads,overlaps,classify

LIT=(9125,9240,8912,8693,8694,8696,8697,8913,8692,7659,8695)

PORT={8913:-1,8692:0,7659:-1,8695:0}      # 接隧道口的街道：哪一端是洞口

def match(old,new):
    """回傳 {舊編號: 新編號}；同名同類、兩端都在 3 公尺內，而且只有一筆。接隧道口的街道若被拆段，只比洞口那一端"""
    ends=lambda e:np.reshape(e[7],(-1,3))[[0,-1],:2]/10
    by=defaultdict(list)
    for i,e in enumerate(new['edges']):
        if e: by[new['names'][e[3]],e[2]].append((i,ends(e)))
    out={}
    for k in LIT:
        e=old['edges'][k];p=ends(e)
        c=[i for i,q in by[old['names'][e[3]],e[2]] if np.hypot(*(p-q).T).max()<3]
        if not c and k in PORT: c=[i for i,q in by[old['names'][e[3]],e[2]] if np.hypot(*(p-q)[PORT[k]])<.5]
        if len(c)!=1: raise SystemExit(f'舊編號 E{k} {old["names"][e[3]]} 對到 {c}')
        out[k]=c[0]
    return out

def edit(m,key,zone,fn):
    """把 zone 碰到的路面／人行道格子換成 fn(原多邊形, 格子)"""
    import ic_lib as I,shapely as sh
    from shapely.geometry.polygon import orient
    b,t=m['b'],m['tl'];old={(i,j):o for i,j,o in m[key]};r=m['road'][0][2][0][0];cc=sh.is_ccw(sh.LinearRing(np.reshape(r,(-1,2))))
    x0,z0,x1,z1=zone.bounds
    for i in range(int((x0-b[0])//t),int((x1-b[0])//t)+1):
        for j in range(int((z0-b[1])//t),int((z1-b[1])//t)+1):
            q=sh.box(b[0]+i*t,b[1]+j*t,b[0]+(i+1)*t,b[1]+(j+1)*t)
            if not q.intersects(zone): continue
            g=fn(sh.union_all([I.poly(v).buffer(0) for v in old.get((i,j),[])]),q).buffer(.02).buffer(-.02).simplify(.05)
            old[i,j]=[I.rings(orient(p,1 if cc else -1),cc) for p in sh.get_parts(g) if p.geom_type=='Polygon' and p.area>.6]
    m[key]=[[i,j,o] for (i,j),o in old.items() if o]

def mouths(m,mp):
    """辛亥、懷恩隧道四個洞口：外側鋪面由街道寬度收到孔寬，人行道連續；清掉兩孔之間的殘塊"""
    import ic_lib as I,shapely as sh
    ss=lambda t:(lambda u:u*u*(3-2*u))(np.clip(t,0,1));road=[];walk=[];wipe=[];deck=[]
    for rid,streets in((151,(8913,8692)),(153,(7659,8695))):
        g=[np.reshape(m['rib'][rid+q][3],(-1,3))[:,:2]/10 for q in(0,1)];g[1]=g[1][::-1]
        for q in(0,1): deck.append(sh.LineString(g[q]).buffer(3.85+.16,cap_style='flat'))
        for k,sid in enumerate(streets):
            e=m['edges'][mp[sid]];c=np.reshape(e[7],(-1,3))[:,:2]/10;c=c[::-1] if k==0 else c      # 由洞口往街道
            hw=I.wid(e)/2;sw=I.SW[e[2]];u=I.S(I.res(c,1.));near=sh.LineString(I.res(c,1.)[u<=26])
            r=near.buffer(hw,cap_style='flat');road.append(r);walk.append(near.buffer(hw+sw,cap_style='flat').difference(r))
            B=[I.res(v[::-1] if k else v,1.) for v in g];S=[I.S(v) for v in B];B=[v[w<=34] for v,w in zip(B,S)];n=min(map(len,B));B=[v[:n] for v in B]
            wipe.append(sh.Polygon(np.vstack([B[0],B[1][::-1]])).buffer(0))
            for q in(0,1):
                v,o=B[q],B[1-q];t=np.gradient(v,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];nn=np.c_[-t[:,1],t[:,0]];nn*=np.sign((nn*(v-o)).sum(1))[:,None]
                a=np.arange(n)/(n-1);w0=max(hw-abs((v[0]-c[0])@nn[0]),3.85);w=w0+(4.05-w0)*ss(a/.85);z=sw*(1-ss((a-.6)/.4))
                P=lambda lo,hi:sh.Polygon(np.vstack([v+nn*lo[:,None],(v+nn*hi[:,None])[::-1]])).buffer(0)
                road.append(P(0*w,w));walk.append(P(w,w+z));wipe.append(P(0*w,w+sw+3))
    A=sh.union_all(road).buffer(.05);K=sh.union_all(walk);X=sh.union_all(wipe);D=sh.union_all(deck);Z=sh.union_all([A,K,X])
    edit(m,'road',A,lambda g,q:g.union(A.intersection(q)))
    bb=sh.box(*Z.bounds);now=sh.union_all([v for t in m['road'] for r in t[2] if (v:=I.poly(r).buffer(0)).intersects(bb)])      # 停車彎等原有路面不可被人行道蓋住
    edit(m,'walk',Z,lambda g,q:g.difference(X).union(K.intersection(q)).difference(sh.union_all([now,D])))

def flatten(m,hi,ho):
    """洞口外新鋪的路面和人行道底下，地形壓到路面高度，否則土坡會蓋住路。洞口 10 公尺內的山坡不動。"""
    import ic_lib as I,shapely as sh
    g,b=m['g'],m['b'];h=np.cumsum(np.fromfile(hi,'<i2').reshape(m['gz'],m['gx']).astype(int),1);n=0
    for rid in(151,152,153,154):
        r=np.reshape(m['rib'][rid][3],(-1,3))[:,:2]/10
        for p in(r[0],r[-1]):
            q=sh.Point(p).buffer(70);S=sh.union_all([v for k in('road','walk') for t in m[k] for u in t[2] if (v:=I.poly(u).buffer(0)).intersects(q)]).intersection(q)
            port=sh.Point(min((c for e in(0,-1) for c in[np.reshape(m['rib'][rid][3],(-1,3))[e,:2]/10]),key=lambda c:np.hypot(*(c-p)))).buffer(10)
            for j in range(int((p[1]-70-b[1])//g),int((p[1]+70-b[1])//g)+2):
                for i in range(int((p[0]-70-b[0])//g),int((p[0]+70-b[0])//g)+2):
                    x,z=b[0]+i*g,b[1]+j*g
                    if h[j,i]>0 and not port.contains(sh.Point(x,z)) and sh.box(x-g,z-g,x+g,z+g).intersection(S.buffer(.3)).area>.5: h[j,i]=0;n+=1
    np.diff(h,axis=1,prepend=0).astype('<i2').tofile(ho);print('洞口整平地形格點',n)

def main(fo,fi,fn,hi=None,ho=None):
    old,m=json.load(open(fo)),json.load(open(fi))
    if any(k in m for k in('paintJoins','paintCuts','paintHatches')): raise SystemExit('已套用過')
    for i,n in((2,1411),(9,1154),(10,239),(13,774),(18,409),(20,425)):
        if len(m['rib'][i][4][4])!=n: raise SystemExit(f'橋面 R{i} 節點數不同：{len(m["rib"][i][4][4])}≠{n}')
    mp=match(old,m);print('編號對應',mp)
    ports=defaultdict(list)
    for a,b,x in overlaps(roads(m)): classify(a,b,x,ports)
    R.taper(m,roads(m),ports);R.seams(m)
    real=m['edges'];view=list(real)+[None]*max(0,max(LIT)+1-len(real))
    for k,i in mp.items(): view[k]=real[i]
    m['edges']=view;R.landings(m);P.bores(m);P.verify(m);m['edges']=real      # 路段是同一個物件，改動會留在原編號
    P.clear_walk(m);mouths(m,mp);R.paint(m)
    if hi: flatten(m,hi,ho)
    json.dump(m,open(fn,'x'),ensure_ascii=False,separators=(',',':'))
main(*sys.argv[1:])
