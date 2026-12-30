"""只讀檢查道路交接。用法見 docs/road-transitions.md。"""
import argparse
import csv
import json
import os
from html import escape
from itertools import combinations
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np
import shapely as sh

WIDTH = dict(A=23.6,B=30,C=14.6,D=24.4,E=8.2,F=5.6,M=9.4,T=10.5)
LANES = dict(A=3,B=3,C=2,D=2,E=1,F=1,M=1,T=1)
STREET = 'ABCDEF'
DECK = 'JKRQ'
HEIGHT = 1.2
SLOPE = .16
MIN_AREA = 1.
FIELDS = '結果 事件 道路 編號 節點 另一道路 另一編號 另一節點 X Z 高度 證據'.split()


class Road:
    def __init__(self, key, typ, name, xyz, width, lanes, shoulder=0, trim=(0,0)):
        self.key, self.t, self.name = key, typ, name
        self.p = np.asarray(xyz, float)
        self.xy = self.p[:,:2]
        n = len(self.p)
        self.w = np.broadcast_to(width, n)
        self.ln = np.broadcast_to(lanes, n)
        self.usable = self.w - shoulder - 1.45
        self.ds = np.linalg.norm(np.diff(self.xy, axis=0), axis=1)
        self.s = np.r_[0, np.cumsum(self.ds)]
        self.trim = trim
        self.closed = (False, False)

    def at(self, s):
        return np.array([np.interp(s, self.s, v) for v in self.p.T])

    def polygons(self):
        # 與相鄰斷面共用邊界，以免彎道路緣出現人造縫隙。
        t = np.gradient(self.xy, axis=0)
        if np.allclose(self.p[0],self.p[-1],rtol=0,atol=.01):
            t[0] = t[-1] = self.xy[1]-self.xy[-2]
        t /= np.maximum(np.linalg.norm(t,axis=1), 1e-9)[:,None]
        v = np.column_stack((-t[:,1], t[:,0])) * self.w[:,None]/2
        a,b = self.xy-v, self.xy+v
        return sh.polygons(np.stack((a[:-1],a[1:],b[1:],b[:-1]),axis=1))


def roads(m):
    out = []
    for i,r in enumerate(m['rib']):
        t,n,_,pts = r[:4]
        p = np.reshape(pts,(-1,3))*[.1,.1,.01]
        if t in DECK:
            meta = r[4]
            w = np.array(meta[3])*.1
            ln = np.array(list(meta[4]),int)
            shoulder = np.array(meta[7])*.1 if t in 'JK' and len(meta)>7 else 0
            out.append(Road(f'R{i}',t,m['names'][n],p,w,ln,shoulder))
            out[-1].closed = meta[2]
        elif t in 'MT':
            w,ln = (r[4][0]/10,r[4][1]) if t=='T' else (WIDTH[t],1)
            out.append(Road(f'R{i}',t,m['names'][n],p,w,ln))
    # 高架路網是橋面的副本，不能再當成一層實體路面。
    for i,e in enumerate(m['edges']):
        if not e or e[2] not in STREET:
            continue
        a,b,t,n,_,ta,tb,pts = e[:8]
        w = e[8]/10 if len(e)>8 and e[8] else WIDTH[t]
        ln = e[11] if len(e)>11 and e[11] else (3 if len(e)>10 and e[10] else LANES[t])
        r = Road(f'E{i}',t,m['names'][n],np.reshape(pts,(-1,3))*.1,w,ln,trim=(ta/10,tb/10))
        out.append(r)
    return out


def record(status, kind, a, i, reason, b=None, j=None, p=None):
    if p is None:
        p = a.p[i]
    return dict(zip(FIELDS,[status,kind,a.name,a.key,int(i),b.name if b else '',
                            b.key if b else '',int(j) if j is not None else '',
                            *[round(float(x),2) for x in p],reason]))


def contact(a,i,b,j,poly):
    # 斜坡的高度差可能在交疊面內變號，不能只比較兩段起點或中點。
    xy = sh.get_coordinates(poly)
    def station(r,k):
        v = r.xy[k+1]-r.xy[k]
        return r.s[k]+np.clip((xy-r.xy[k])@v / max(r.ds[k],1e-9),0,r.ds[k])
    sa,sb = station(a,i),station(b,j)
    delta = np.interp(sa,a.s,a.p[:,2])-np.interp(sb,b.s,b.p[:,2])
    if delta.min()>HEIGHT or delta.max() < -HEIGHT:
        return None
    return (sa.min(),sa.max(),sb.min(),sb.max(),poly.area,i,j)


def groups(parts):
    # 只合併兩條路里程都相連的片段，同一對道路可以有多次交會。
    merged = []
    for part in sorted(parts):
        x = list(part)
        for y in merged[:]:
            if x[0]>y[1]+.5 or x[2]>y[3]+.5 or y[2]>x[3]+.5:
                continue
            merged.remove(y)
            x[:5] = [min(x[0],y[0]),max(x[1],y[1]),min(x[2],y[2]),max(x[3],y[3]),x[4]+y[4]]
        merged.append(x)
    return merged


def overlaps(rs):
    polys, ids = [], []
    for h,r in enumerate(rs):
        for i,p in enumerate(r.polygons()):
            if r.ds[i]>.01:
                polys.append(p if p.is_valid else p.buffer(0))
                ids.append((h,i))
    if not polys:
        return
    polys = np.array(polys)
    ids = np.array(ids)
    u,v = sh.STRtree(polys).query(polys)
    # 保留同一路徑折返壓到自身的情況。
    mask = (u<v) & ((ids[u,0]!=ids[v,0]) | (ids[v,1]-ids[u,1]>1))
    u,v = u[mask],v[mask]
    cuts = sh.intersection(polys[u],polys[v])
    pairs = defaultdict(list)
    for k in np.flatnonzero(sh.area(cuts)>1e-5):
        h,i = ids[u[k]]
        l,j = ids[v[k]]
        if h==l and i==0 and j==len(rs[h].ds)-1 and np.linalg.norm(rs[h].p[0]-rs[h].p[-1])<.01:
            continue  # 封閉環線的首尾兩段相鄰
        part = contact(rs[h],i,rs[l],j,cuts[k])
        if part:
            pairs[h,l].append(part)
    for (h,l),parts in pairs.items():
        for x in groups(parts):
            if x[4]>=MIN_AREA:
                yield rs[h],rs[l],x


def classify(a,b,x,ports):
    s,t,u,v,area,i,j = x
    p = a.at((s+t)/2)
    def result(status,kind,why):
        return record(status,kind,a,i,f'投影 {area:.1f} m²，{why}',b,j,p)
    if a is b:
        return result('警示','自身重疊','非相鄰路段')
    if a.t in STREET and b.t in STREET:
        # 以實際裁切里程判定，不能只因兩條路共用節點就排除整條路。
        ca = s>=a.s[-1]-a.trim[1]-.3 or t<=a.trim[0]+.3
        cb = u>=b.s[-1]-b.trim[1]-.3 or v<=b.trim[0]+.3
        if ca or cb:
            return result('有依據','平面路口','至少一側標線帶已裁切')
        return result('複查','路口裁切','兩側裁切未覆蓋重疊範圍，需檢查執行期裁切')
    for r,h,start,end,lo,hi in [(a,b,s,t,u,v),(b,a,u,v,s,t)]:
        for k,d in [(0,start),(1,r.s[-1]-end)]:
            if d>2 or r.closed[k]:
                continue
            if h.t in STREET and r.t not in STREET:
                return result('複查','落地口','橋面端進入街道，需核對落地接口')
            if r.t in STREET:
                continue
            tang = r.xy[-1]-r.xy[-2] if k else r.xy[1]-r.xy[0]
            axis = h.at(hi)[:2]-h.at(lo)[:2]
            dot = tang@axis/max(np.linalg.norm(tang)*np.linalg.norm(axis),1e-9)
            if dot<.94 and not ('Q' in (r.t,h.t) and dot<-.94):
                continue
            if r.t in 'RQ' and h.t in DECK:
                pt = r.p[-k]
                seg = sh.LineString(h.xy)
                station = seg.project(sh.Point(pt[:2]))
                if not lo-2<=station<=hi+2:
                    continue
                offset = seg.distance(sh.Point(pt[:2]))
                half = np.interp(station,h.s,h.w)/2
                if offset>half+1 or abs(h.at(station)[2]-pt[2])>1:
                    continue
                if end-start>180 or (start<1 and end>r.s[-1]-1):
                    continue
                if h.t in 'JK' and offset<.5 and end-start>30:
                    continue
                ports[h.key].append((station,k,r.key,int(r.ln[-k])))
                return result('有依據','匝道重疊','端點在接收路面內且方向相容，另查車道變化')
    return result('複查','未辨識轉接','同層路面重疊，未找到路口裁切或相容匝道端點')


def changes(r,ports):
    if r.t not in DECK:
        return
    for j in np.flatnonzero(np.diff(r.ln))+1:
        a,b = r.ln[j-1:j+1]
        gain = b>a
        s = r.s[j-1]
        nearby = {key:count for at,end,key,count in ports if abs(at-s)<=12 and end==int(gain)}
        matched = sum(nearby.values()) >= abs(b-a)
        # 不把匝道接手斷面本身的寬度突變當作白線急折。檢查前後各自的線形。
        change = np.diff(r.usable)
        rate = change/np.maximum(r.ds,.01)
        end = r.s[1:]
        start = r.s[:-1]
        window = (end>s-18)&(start<s+18)
        if matched:
            window[j-1] = False
        candidates = np.flatnonzero(window & (abs(rate)>SLOPE) & (abs(change)>.6))
        kind = '增線' if gain else '減線'
        why = f'{a}→{b}，'
        status = '有依據'
        if len(candidates):
            k = candidates[np.argmax(abs(rate[candidates]))]
            status = '警示'
            why += f'外緣急折 {k}→{k+1}，走 {r.ds[k]:.2f} m，橫移 {change[k]:+.2f} m'
        elif matched:
            why += '相容匝道端點 '+','.join(nearby)
        else:
            sign = 1 if gain else -1
            smooth = (end>s-120*abs(b-a))&(start<s+120*abs(b-a))&(sign*rate>.005)&(abs(rate)<=SLOPE)
            # 不借用另一段很遠的增減線。容許整數量化造成短暫平台。
            idx = np.flatnonzero(smooth)
            length = movement = 0.
            for part in np.split(idx,np.flatnonzero(start[idx[1:]]-end[idx[:-1]]>12)+1):
                if not len(part) or start[part[0]]>s+18 or end[part[-1]]<s-18:
                    continue
                shift = sign*change[part].sum()
                if shift>movement:
                    length, movement = r.ds[part].sum(), shift
            if length<30 or movement<2.5*abs(b-a):
                status = '複查'
            why += f'鄰近同向漸變 {length:.1f} m，橫移 {movement:.1f} m'
        yield record(status,kind,r,j,why,p=r.p[j-1])


def audit(rs):
    ports = defaultdict(list)
    rows = [classify(a,b,x,ports) for a,b,x in overlaps(rs)]
    for r in rs:
        rows.extend(changes(r,ports[r.key]))
    return rows


def junctions(m):
    # 路網共點但只有邊界接觸時，面積相交測試看不到這種事件。
    ends = defaultdict(list)
    for i,e in enumerate(m['edges']):
        if not e:
            continue
        t = e[2]
        w = e[8]/10 if len(e)>8 and e[8] else WIDTH.get(t,0)
        ln = e[11] if len(e)>11 and e[11] else (3 if len(e)>10 and e[10] else LANES.get(t,0))
        ow = t in 'JKR' or bool(len(e)>10 and e[10])
        pattern = (t,ln,ow,e[12] if len(e)>12 else 0,e[9] if len(e)>9 else None)
        for k,node in enumerate(e[:2]):
            ends[node].append((i,k,pattern,w,e[5+k]/10))
    for node,items in ends.items():
        if len(items)<2:
            continue
        for (i,k,a,w,c),(j,l,b,v,d) in combinations(items,2):
            if i==j or (a[2] and b[2] and k==l):
                continue
            if a[0] in DECK and b[0] in DECK and (len(items)>2 or a[0]==b[0]):
                # 導航邊的代表線數不等於橋面逐點線數，分匯流另以實體路面判斷。
                continue
            if a==b and abs(w-v)<.5:
                continue
            if len(items)>2 and a[0] in STREET and b[0] in STREET:
                # 多岔平面路口另以重疊區裁切判斷。
                continue
            p = np.array(m['nodes'][node])*.1
            kind = '共點換型'
            evidence = f'路網點 {node}，{a[0]} {a[1]} 線 {w:g} m ↔ {b[0]} {b[1]} 線 {v:g} m，裁切 {c:g}/{d:g} m'
            if a[2:]!=b[2:]:
                evidence += '，方向、分隔島或配置改變'
            status = '複查'
            if a[0] in STREET and b[0] in STREET and max(c,d)>=min(w,v)/2:
                status = '有依據'
            yield dict(zip(FIELDS,[status,kind,m['names'][m['edges'][i][3]],f'E{i}',k,
                                  m['names'][m['edges'][j][3]],f'E{j}',l,
                                  *[round(float(x),2) for x in p],evidence]))


def run(m):
    rows = audit(roads(m))+list(junctions(m))
    return sorted(rows,key=lambda r: (['警示','複查','有依據'].index(r['結果']),r['事件'],r['編號'],r['節點']))


def report(rows,path,viewer=None):
    viewer = viewer or Path(__file__).resolve().parents[1]/'dist/map-view.html'
    if not viewer.exists():
        viewer = viewer.parents[1]/'map_view.html'
    link = escape(Path(os.path.relpath(viewer,path.resolve().parent)).as_posix(),quote=True)
    with path.open('w',encoding='utf-8') as f:
        f.write("""<!doctype html><html lang="zh-Hant"><meta charset="utf-8">
<title>道路交接檢查</title><style>
body{font:15px system-ui;margin:2em;color:#17293a}table{border-collapse:collapse;width:100%}
td,th{padding:.55em;text-align:left;border-bottom:1px solid #ddd}
th{background:#15384c;color:white;position:sticky;top:0}
tr[data-s=警示] td:first-child{color:#b10;font-weight:bold}
input,select{font:inherit;padding:.4em;margin-right:1em}a{color:#075f90}
</style><h1>道路交接檢查</h1><p>點選定位可開啟地圖檢視器。下列為靜態幾何判讀，街景未比對。</p>
<select id="filter"><option>警示</option><option>複查</option><option>有依據</option><option>全部</option></select>
<input type="search" id="query" placeholder="道路、事件或編號"><span id="count"></span>
<table><thead><tr>""")
        f.write(''.join(f'<th>{x}</th>' for x in FIELDS+['檢視器'])+'</tr></thead><tbody>')
        for row in rows:
            url = f"{link}#{row['X']},{row['Z']},0,82,105"
            f.write(f"""<tr data-s="{row['結果']}">"""+''.join(f'<td>{escape(str(row[x]))}</td>' for x in FIELDS))
            f.write(f'<td><a target="_blank" rel="noopener" href="{url}">定位</a></td></tr>\n')
        f.write("""</tbody></table><script>
const select=document.querySelector('#filter'),q=document.querySelector('#query');
if(!document.querySelector('tr[data-s="警示"]'))select.value=document.querySelector('tr[data-s="複查"]')?'複查':'全部';
function show(){let n=0;for(const r of document.querySelectorAll('tbody tr')){
r.hidden=(select.value!=='全部'&&r.dataset.s!==select.value)||!r.textContent.includes(q.value.trim());
if(!r.hidden)n++}document.querySelector('#count').textContent=n+' 筆'}
select.onchange=q.oninput=show;show()</script></html>""")


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('map',type=Path,nargs='?',default=Path('assets/map.json'))
    ap.add_argument('--html',type=Path)
    ap.add_argument('--csv',type=Path)
    ap.add_argument('--json',type=Path)
    ap.add_argument('--strict',action='store_true',help='有警示或複查時傳回 1')
    args = ap.parse_args()
    paths = [p.resolve() for p in (args.map,args.csv,args.json,args.html) if p]
    if len(set(paths))!=len(paths):
        ap.error('輸入地圖和各輸出檔必須分開')
    rows = run(json.loads(args.map.read_text(encoding='utf-8')))
    if args.html:
        report(rows,args.html)
    if args.csv:
        with args.csv.open('w',encoding='utf-8-sig',newline='') as f:
            writer = csv.DictWriter(f,fieldnames=FIELDS)
            writer.writeheader()
            writer.writerows(rows)
    if args.json:
        args.json.write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    for status in ('警示','複查','有依據'):
        counts = Counter(r['事件'] for r in rows if r['結果']==status)
        print(status,sum(counts.values()),dict(counts))
    return int(args.strict and any(r['結果']!='有依據' for r in rows))


if __name__=='__main__':
    raise SystemExit(main())
