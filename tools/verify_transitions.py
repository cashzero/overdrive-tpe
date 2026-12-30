"""逐筆覆核轉接資料，保留原始檢查的警示和缺少證據的事件。"""
import argparse
from collections import Counter, defaultdict
import json
from pathlib import Path

import numpy as np
import shapely as sh

from check_transitions import (STREET, DECK, roads, overlaps, classify, junctions,
                               changes, report)


def band(r,lo,hi):
    parts = r.polygons()[(r.s[:-1]<hi) & (r.s[1:]>lo)]
    return sh.union_all(sh.buffer(parts,0))


def clipped(m,a,b,x):
    s,t,u,v = x[:4]
    masks = []
    for r,h,lo,hi in ((a,b,s,t),(b,a,u,v)):
        if r.t not in STREET:
            continue
        if min(hi,r.s[-1]-r.trim[1])<=max(lo,r.trim[0]):
            return '原有路口退縮已涵蓋整段標線帶'
        for key,xy in m.get('paintCuts',{}).get(r.key[1:],{}).items():
            if key.startswith(h.key+'_'):
                poly = sh.Polygon(np.reshape(xy,(-1,2)))
                if poly.is_valid and poly.exterior.is_ccw and poly.equals(poly.convex_hull):
                    masks.append(poly)
    if masks:
        area = band(a,s,t).intersection(band(b,u,v))
        if area.area>0 and area.difference(sh.union_all(masks)).area<.001:
            return '交會區已由標線裁切多邊形覆蓋'


def landing(m,r,k):
    return next((q for q in m.get('land',[]) if q['n']==r.name and q['k']==k
                 and np.linalg.norm(r.xy[-k]-q['q'])<=1.5),None)


def proof(m,a,b,x):
    s,t,u,v = x[:4]
    if b.t in STREET:
        cut = clipped(m,a,b,x)
        if cut:
            return cut
    for r,h,lo,hi,p,q in ((a,b,s,t,u,v),(b,a,u,v,s,t)):
        if r.t=='M' and h.t=='M':
            if (np.linalg.norm(r.xy[0]-r.xy[-1])>.01 and
                    any(d<=2 and sh.LineString(h.xy).distance(sh.Point(pt))<=h.w[0]/2
                        for d,pt in ((lo,r.xy[0]),(r.s[-1]-hi,r.xy[-1])))):
                return '山路端點位於相鄰鋪面，符合 ribJoin 整坡條件'
        if r.t not in DECK:
            continue
        for start,end,side in m.get('paintJoins',{}).get(r.key[1:],[]):
            if start>lo+.01 or end<hi-.01:
                continue
            if h.t in STREET and not side:
                for k,d in enumerate((lo,r.s[-1]-hi)):
                    if d<=2 and landing(m,r,k):
                        return '落地端有接頭記錄及標線轉接區間'
            elif h.t in DECK and side:
                axis = r.at(hi)[:2]-r.at(lo)[:2]
                other = h.at(q)[:2]-h.at(p)[:2]
                mid = r.at((lo+hi)/2)
                offset = h.at((p+q)/2)-mid
                if (axis@other>.94*np.linalg.norm(axis)*np.linalg.norm(other)
                        and abs(offset[2])<=1.2
                        and side*(axis[0]*offset[1]-axis[1]*offset[0])>0):
                    return '同向交疊有對應側的標線轉接區間'


def node_proof(m,row,by_name):
    prefixes=('','另一')
    edges=[m['edges'][int(row[f+'編號'][1:])] for f in prefixes]
    if all(e[2] in DECK for e in edges):
        p=np.array([row['X'],row['Z'],row['高度']])
        ends=[]
        for f,e in zip(prefixes,edges):
            k=row[f+'節點']
            choices=[r for r in by_name[m['names'][e[3]]]
                     if r.t==e[2] and np.linalg.norm(p[:2]-r.xy[-k])<=3]
            if len(choices)!=1:
                return None
            r=choices[0]
            tangent=r.xy[-1]-r.xy[-2] if k else r.xy[1]-r.xy[0]
            ends.append((r.p[-k],r.ln[-1 if k else 1],r.w[-k],
                         tangent/max(np.linalg.norm(tangent),1e-9)))
        a,b=ends
        gap=np.linalg.norm(a[0]-b[0])
        row['證據']+=f'，橋面端點差 {gap:.2f} m，實際 {a[1]} ↔ {b[1]} 線'
        if gap>.5:
            row['結果']='警示'
            row['證據']+='，檢查端面間是否露出下層'
            return None
        if (gap<=.15 and a[1]==b[1]
                and abs(a[2]-b[2])<=.1 and a[3]@b[3]>=np.cos(np.radians(3))):
            return '實體橋面同寬同線，端點重合且切線差在 3 度內'
        return None
    for prefix in prefixes:
        e=m['edges'][int(row[prefix+'編號'][1:])]
        k=row[prefix+'節點']
        if e[2] not in DECK:
            continue
        p=np.array([row['X'],row['Z']])
        for r in by_name[m['names'][e[3]]]:
            if r.t!=e[2] or abs(np.linalg.norm(p-r.xy[-k])-e[5+k]/10)>1.5:
                continue
            q=landing(m,r,k)
            if q and sh.LineString(np.reshape(e[7],(-1,3))[:,:2]/10).distance(sh.Point(q['q']))<=1.5:
                return f"{r.key} 的 {q['ty']} 型落地端、引線長度和路網點吻合"


def verify(m):
    rs=roads(m)
    by_name=defaultdict(list)
    ports=defaultdict(list)
    for r in rs:
        by_name[r.name].append(r)
    def add(row,why):
        if why:
            row['結果']='有依據'
            row['證據']=why+'。原檢查記錄為「'+row['證據']+'」'
        return row
    for a,b,x in overlaps(rs):
        row=classify(a,b,x,ports)
        yield add(row,proof(m,a,b,x) if row['結果']=='複查' else None)
    for r in rs:
        yield from changes(r,ports[r.key])
    for row in junctions(m):
        yield add(row,node_proof(m,row,by_name) if row['結果']=='複查' else None)


if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('source',type=Path)
    ap.add_argument('--viewer',type=Path,required=True)
    ap.add_argument('--html',type=Path,required=True)
    args=ap.parse_args()
    if not args.viewer.is_file() or args.html.suffix!='.html' or args.viewer.resolve()==args.html.resolve():
        ap.error('請指定檢視器及獨立的 HTML 報表路徑')
    if args.html.with_suffix('.json').resolve()==args.source.resolve():
        ap.error('輸出檔不能覆寫地圖')
    rows=sorted(verify(json.loads(args.source.read_text())),key=lambda z:
                (['警示','複查','有依據'].index(z['結果']),z['事件'],z['編號']))
    report(rows,args.html,args.viewer.resolve())
    args.html.with_suffix('.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
    print(Counter(z['結果'] for z in rows))
    print(Counter(z['事件'] for z in rows if z['結果']!='有依據'))
