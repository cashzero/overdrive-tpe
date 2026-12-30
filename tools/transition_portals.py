"""修正辛亥與懷恩隧道的四個洞口。限 2026-12-29 的轉接工作圖。
在 data/work/v2 執行，PYTHONPATH=tools，輸出只能是新檔。
"""
import argparse
from hashlib import sha256
import json
from pathlib import Path

import numpy as np
import shapely as sh
from shapely.geometry.polygon import orient

from check_transitions import roads
from road_transitions import paint


SOURCE='aaca0d668da86f43b43aeb60b25ff466d91a56ba2c19fb1ab798820ade9bf048'


def bores(m):
    """雙孔隧道兩向各接街道同向車道。以既有中央分隔和孔寬決定偏移。"""
    for rid,eid,streets in [(151,8693,(8913,8692)),(153,8696,(7659,8695))]:
        pair=m['rib'][rid:rid+2]
        a,b=[np.reshape(r[3],(-1,3)).copy() for r in pair]
        b=b[::-1]
        center=(a[:,:2]+b[:,:2])*.5
        for k,street in enumerate(streets):
            e=m['edges'][street]
            road=np.reshape(e[7],(-1,3))[:,:2]
            axis=(road[1]-road[0] if k else road[-1]-road[-2])
            axis=axis/np.linalg.norm(axis)
            normal=np.array([-axis[1],axis[0]])
            assert np.array_equal(center[-k],road[k-1])
            # 座標與寬度為分米。A 級街道預設中央帶 2.4 公尺，孔邊多留 20 公分。
            median=e[9] if len(e)>9 else 24
            for side,g,r in ((1,a,pair[0]),(-1,b,pair[1])):
                width=r[4][0]
                offset=(median+width)*.5+2
                # 沿原圖每 4 公尺一點的取樣，在 40 公尺內平順接回原線。
                for j in range(10):
                    ix=-(1+j) if k else j
                    d=j/10
                    base=center[-k]+axis*(40*j*(-1 if k else 1))+side*normal*offset
                    g[ix,:2]=np.rint(base+(g[ix,:2]-base)*d*d*(3-2*d))
        for side,g in enumerate((a,b[::-1])):
            e=m['edges'][eid+side]
            assert e[2]=='T' and e[3]==pair[side][1]
            pair[side][3]=g.ravel().tolist()
            e[7]=np.vstack([g[:-1:2],g[-1:]]).ravel().tolist()


def clear_walk(m):
    """按新斷面及 16 公分淨距，裁去擋在洞口車道上的人行道。"""
    import ic_lib as I
    rs=roads(dict(rib=m['rib'][151:155],edges=[],names=m['names']))
    parts=[]
    for r in rs:
        polys=r.polygons()
        parts.extend(polys[:10])
        parts.extend(polys[-10:])
    zone=sh.union_all(parts).buffer(.16)
    sh.prepare(zone)
    for i,j,tiles in m['walk']:
        x,z=m['b'][:2]
        t=m['tl']
        if not zone.intersects(sh.box(x+i*t,z+j*t,x+(i+1)*t,z+(j+1)*t)):
            continue
        keep=[]
        for rings in tiles:
            p=I.poly(rings)
            if not zone.intersects(p):
                keep.append(rings)
                continue
            cc=sh.is_ccw(sh.LinearRing(np.reshape(rings[0],(-1,2))))
            for piece in sh.get_parts(p.difference(zone)):
                if piece.geom_type=='Polygon' and piece.area>.1:
                    keep.append(I.rings(orient(piece,1 if cc else -1),cc))
        tiles[:]=keep
    m['walk']=[a for a in m['walk'] if a[2]]


def verify(m):
    """檢查實體車道、隧道路網與兩孔的方向，避免只檢查共用節點。"""
    rs=roads(dict(rib=m['rib'][151:155],edges=[],names=m['names']))
    for i,r in enumerate(rs):
        e=m['edges'][(8693,8694,8696,8697)[i]]
        path=np.reshape(e[7],(-1,3))[:,:2]/10
        if not np.allclose(path,np.vstack([r.xy[:-1:2],r.xy[-1]])):
            raise ValueError(f'隧道 {151+i} 的路面與導航不符')
        if not np.all(r.ln==2) or not np.allclose(r.w,7.7):
            raise ValueError('隧道線數或孔寬改變')
    areas=[sh.union_all(r.polygons()) for r in rs]
    for i in (0,2):
        if areas[i].intersects(areas[i+1]):
            raise ValueError('對向孔仍有交疊')
    for k,eid in enumerate((8913,8692,7659,8695)):
        a,b=rs[2*(k//2):2*(k//2)+2]
        road=m['edges'][eid]
        g=np.reshape(road[7],(-1,3))[:,:2]/10
        side=k%2
        t=g[-1]-g[-2] if not side else g[1]-g[0]
        normal=np.array([-t[1],t[0]])/np.linalg.norm(t)
        half=road[8]/20 if len(road)>8 else 11.8
        median=road[9]/20 if len(road)>9 else 1.2
        for sign,pt in ((1,a.xy[-side]),(-1,b.xy[side-1])):
            offset=sign*((pt-g[side-1])@normal)
            if not median+3.85<=offset<=half-3.85:
                raise ValueError(f'E{eid} 洞口超出同向鋪面')


if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('source',type=Path)
    ap.add_argument('output',type=Path)
    args=ap.parse_args()
    raw=args.source.read_bytes()
    if sha256(raw).hexdigest()!=SOURCE:
        ap.error('輸入版本不符，請先核對橋面及道路索引')
    m=json.loads(raw)
    bores(m)
    verify(m)
    clear_walk(m)
    paint(m)
    with args.output.open('x',encoding='utf-8') as f:
        json.dump(m,f,ensure_ascii=False,separators=(',',':'))
