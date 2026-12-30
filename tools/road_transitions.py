"""由工作地圖建立道路轉接資料。輸出另存，不修改輸入檔或正式地圖。"""
from pathlib import Path
from collections import defaultdict
import argparse
from hashlib import sha256
import json
import numpy as np
import shapely as sh
from check_transitions import roads, overlaps, classify, changes, STREET


def expand(values, ds, lo, hi, slope=1.5):
    """只向較窄一端延長展寬段。單位為分米，保留最寬斷面。"""
    w = values.copy()
    for k in range(lo,hi):
        w[k+1] = max(w[k+1],w[k]-int(ds[k]*slope))
    for k in reversed(range(lo,hi)):
        w[k] = max(w[k],w[k+1]-int(ds[k]*slope))
    return w


def taper(m, rs, ports):
    for r in rs:
        if r.t not in 'JKR':
            continue
        i = int(r.key[1:])
        meta = m['rib'][i][4]
        width = np.array(meta[3])
        shoulder = np.array(meta[7]) if r.t in 'JK' else np.zeros_like(width)
        lane = width-shoulder
        for row in changes(r,ports[r.key]):
            if row['結果']=='有依據':
                continue
            j = row['節點']
            s = r.s[j-1]
            delta = r.ln[j]-r.ln[j-1]
            exits = [n for at,end,_,n in ports[r.key] if abs(s-at)<=12 and end==int(delta>0)]
            if r.t in 'JK' and sum(exits)>=abs(delta):
                # 重疊區另一側由匝道接手，維持接手前的線寬到共同斷面。
                for k in range(max(0,j-3),min(len(lane),j+3)):
                    target = round(14.5+35*int(r.ln[k]))
                    if width[k]>=target:
                        lane[k] = target
                continue
            lo = int(np.searchsorted(r.s,s-90))
            hi = min(len(lane)-1,int(np.searchsorted(r.s,s+90)))
            # 同一條路上獨立的分匯流口不共用漸變。
            for at,end,_,n in ports[r.key]:
                k = int(np.argmin(abs(r.s-at)))
                if at<s-18:
                    lo=max(lo,k+1)
                if at>s+18:
                    hi=min(hi,k)
            if lo>=hi:
                continue
            # 短輔助車道要有可容納整線的斷面，原有外肩先保留。
            if r.t in 'JK' and delta>0 and (row['結果']=='複查' or (i,j)==(2,832)):
                last = next((q for q in range(j+1,len(lane)) if r.ln[q]!=r.ln[j]),len(lane))
                peak = j+np.argmax(lane[j:last])
                if i==9 and j==384:
                    peak=389
                lane[peak] = max(lane[peak],round(14.5+35*int(r.ln[j])))
            if i==9 and j==384:
                hi = min(len(lane)-1,max(hi,j+14))
            if i==2 and j==832:
                # 這裡的第五線向右展開後接出口匝道，先保留展寬斷面。
                lane[836:839]=190
            if i==24 and j==128:
                hi=min(len(lane)-1,max(hi,j+11))
            target = expand(lane,r.ds,lo,hi,.81 if r.t=='R' else (1.0 if i==2 else 1.25))
            # 只更動與本次交接連續的展寬區，不借用相鄰交流道的寬度。
            mask = np.flatnonzero(target>lane)
            for part in np.split(mask,np.flatnonzero(np.diff(mask)>1)+1):
                if len(part) and min(abs(r.s[part]-s))<=20:
                    lane[part] = target[part]
        if r.t in 'JK':
            # 優先使用原有的額外鋪面。必要時向外展寬，內側基準不動。
            if i==2:
                # 外側出口在 852 分出，保持其上游的外緣連續。
                lane[843:852] = expand(lane[843:852],r.ds[843:851],0,8,1.15)
            if i in (9,24):
                # 兩端相近的短輔助道必須連續，不能在匝道端點突然收掉。
                a,b = (377,402) if i==9 else (120,140)
                lane = expand(lane,r.ds,a,b,1.05)
            # 放寬時也把實體橋緣的增量平順帶回原寬，避免產生尖角。
            extra = np.maximum(lane-width,0)
            if np.any(extra):
                extra = expand(extra,r.ds,0,len(lane)-1,.65)
            new = width+extra
            if i in (10,13,18,20):
                # 與另一橋面共用端點，不拉動接頭。由外肩漸變吸收寬差。
                new = width.copy()
                for k in range(len(lane)):
                    if lane[k]>width[k]:
                        lane = np.minimum(lane,width[k]+np.floor(1.48*abs(r.s-r.s[k])).astype(int))
                if i==18:
                    lane[1:4] = [118,119,120]
                if i==20:
                    lane[9:11]=[118,119]
            if i in (9,24,2):
                new = width+np.maximum(extra,np.rint(np.convolve(extra,np.ones(5)/5,'same')).astype(int))
            if np.any(new>width):
                g = np.array(m['rib'][i][3]).reshape(-1,3)
                t = np.gradient(r.xy,axis=0)
                t /= np.maximum(np.linalg.norm(t,axis=1),1e-9)[:,None]
                delta_xy = np.stack((-t[:,1],t[:,0]),axis=1)*(new-width)[:,None]/2
                from scipy.ndimage import gaussian_filter1d
                g[:,:2] += np.rint(gaussian_filter1d(delta_xy,2,axis=0)).astype(int)
                m['rib'][i][3] = g.ravel().tolist()
            assert np.all(new>=lane)
            meta[7] = (new-lane).tolist()
            meta[3] = new.tolist()
        else:
            # 短匝道的兩端可能同時展寬，以原始橋寬為下限並保留接頭。
            if i==101:
                # 新店兩個漸變共用一處窄頸。分開處理，避免彼此吃掉中間的單線段。
                lane[18:40] = np.maximum(width[18:40], [
                    86,87,88,89,88,87,86,82,76,70,65,60,65,70,76,82,86,88,89,88,87,86])
            if i==51:
                lane[254:262]=np.maximum(lane[254:262],[121,122,123,124,123,122,121,119])
            if i==67:
                # 台北出口兩側既有護欄間的漸變延伸到分流鼻端。
                lane[31:45] = expand(lane[31:45],r.ds[31:44],0,13,.97)
            if i==108:
                lane[44:56]=np.maximum(width[44:56],[83,85,86,87,86,83,79,75,71,67,63,60])
            assert np.all(lane>=width)
            meta[3] = lane.tolist()


def paint(m):
    """只裁切油漆，不改導航、路口號誌和實體路面。"""
    rs = roads(m)
    ports = defaultdict(list)
    cuts = defaultdict(dict)
    openings = defaultdict(list)
    def clip(edge,other,lo,hi):
        # 交會區留給一條路繪製，按實際平面交集裁切，保留斜交時未重疊的部分。
        for k,poly in enumerate(other.polygons()):
            if other.s[k]>=hi or other.s[k+1]<=lo or poly.area<1e-6:
                continue
            mask = poly.convex_hull
            pts = sh.get_coordinates(sh.orient_polygons(mask))[:-1].round(5)
            cuts[edge.key[1:]][other.key+'_'+str(k)] = pts.ravel().tolist()

    for a,b,x in overlaps(rs):
        s,t,u,v,area,i,j = x
        event = classify(a,b,x,ports)['事件']
        if event == '路口裁切':
            # 兩條路都保留原本的路口退縮。在尚未退足的路上補到實際交集邊緣。
            choices = []
            for r,lo,hi in ((a,s,t),(b,u,v)):
                start,stop = max(lo,r.trim[0]),min(hi,r.s[-1]-r.trim[1])
                if stop<=start:
                    choices=[]
                    break
                choices.append((stop-start,r.key,start,stop))
            if choices:
                _,key,start,stop = min(choices)
                if key==a.key:
                    clip(a,b,u,v)
                else:
                    clip(b,a,s,t)
        if a.t in 'JKRQ' and b.t in 'JKRQ':
            # 對向及斜交橋面不能憑投影交集畫上匯流虛線。
            d = a.at(t)[:2]-a.at(s)[:2]
            e = b.at(v)[:2]-b.at(u)[:2]
            if d@e <= .94*np.linalg.norm(d)*np.linalg.norm(e):
                continue
            # 匝道與相鄰橋面重疊時，交接範圍內以分道虛線銜接。
            for r,h,lo,hi,p0,p1 in ((a,b,s,t,u,v),(b,a,u,v,s,t)):
                mid = (lo+hi)/2
                axis = r.at(hi)[:2]-r.at(lo)[:2]
                side = h.at((p0+p1)/2)[:2]-r.at(mid)[:2]
                right = axis[0]*side[1]-axis[1]*side[0]>0
                if r.t in 'JK' and not right:
                    continue
                openings[r.key[1:]].append([round(lo,2),round(hi,2),1 if right else -1])
        if a.t in 'MT' and b.t in STREET and event=='落地口':
            # 山路、隧道口由原路面接手，保留街道中未被接頭覆蓋的部分。
            clip(b,a,s,t)
        if a.t in 'JKRQ' and b.t in STREET:
            # 落地後的重疊區保留街道標線，匝道末端改由停止線、讓路線接管。
            if s<=2 or t>=a.s[-1]-2:
                openings[a.key[1:]].append([round(s,2),round(t,2),0])
            elif abs(a.at((s+t)/2)[2]-b.at((u+v)/2)[2])<.45:
                clip(b,a,s,t)
    # 汐止北上外側車道收回後的剩餘鋪面。槽化線不能跨入下一段第四線。
    north = next(r for r in rs if r.key=='R12')
    m['paintHatches'] = [[12,round(north.s[1459],2),round(north.s[1464],2),3]]
    m['paintCuts'] = dict(cuts)
    m['paintJoins'] = dict(openings)


def seams(m):
    """同一個導航節點的兩個實體端面必須接合。只延續原有路徑。"""
    for ramp,main,k in ((41,15,1),(60,18,1),(61,20,0),(76,22,1)):
        r=m['rib'][ramp]
        h=m['rib'][main]
        g=np.asarray(r[3]).reshape(-1,3)
        road=np.asarray(h[3]).reshape(-1,3)
        a=g[::-1] if k else g
        b=road if k else road[::-1]
        if np.linalg.norm(a[0,:2]-b[0,:2])>21 or abs(a[0,2]-b[0,2])>5:
            raise ValueError('共點橋面位置不符')
        a[0]=b[0]
        if ramp==60:
            # 末段先順著主線切線進入，再回到既有匝道軸線。
            a[1:6,0]=[-7484,-7486,-7492,-7501,-7512]
        if ramp==61:
            a[1:6,0]=[-7373,-7369,-7364,-7360,-7358]
        if ramp==76:
            a[1:4,0]=[14648,14641,14629]
            # 信義快速道路的第三線在入口末段由外肩展開。
            r[4][3][-7:]=[86,88,94,102,111,118,120]
        r[3]=g.ravel().tolist()


def landings(m):
    """補足既有路網的落地引線。保留街道節點、車道數和通行方向。"""
    for i,eid in ((43,9125),(123,9240)):
        r,e = m['rib'][i],m['edges'][eid]
        g,meta = r[3:5]
        end = [v/10 for v in g[-3:-1]]
        rec, = [q for q in m['land'] if q['k']==1 and q['q']==end and q['n']==m['names'][r[1]]]
        if e[7][-6:-3]!=g[-3:] or e[3]!=r[1]:
            raise ValueError('落地引線與橋面不符')
        if i==43:
            # 南港沿既有 16 公尺直線接到街道起點，這段不再屬於橋外引線。
            for j in range(4):
                g.extend([g[-3]-24,g[-2]+32,0])
            assert g[-3:]==e[7][-3:]
            meta[3].extend([60]*4)
            for k in (4,5):
                meta[k]+='1111'
            meta[6]=[s+'....' for s in meta[6]]
            e[6]=0
        else:
            # 內湖橋面緊貼人行道。沿共用鋪面調整圓環單線的併入軌跡，保留兩端節點。
            street=m['edges'][8912]
            assert m['names'][street[3]]==rec['st'] and street[1]==e[1]
            for j,dz in enumerate((0,0,0,3,8,14,21,22,0)):
                street[7][3*j+1]-=dz
        rec['q']=[v/10 for v in g[-3:-1]]


def apply(m):
    if any(k in m for k in ('paintJoins','paintCuts','paintHatches')):
        raise ValueError('已有轉接資料，請使用原始工作副本')

    if any(len(m['rib'][i][4][4])!=n for i,n in ((2,1411),(9,1154),(10,239),(13,774),(18,409),(20,425))):
        raise ValueError('橋面已重新切段，請先核對轉接索引')
    rs = roads(m)
    ports = defaultdict(list)
    for a,b,x in overlaps(rs):
        classify(a,b,x,ports)
    taper(m,rs,ports)
    seams(m)
    landings(m)
    paint(m)
    return m


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('source',type=Path)
    ap.add_argument('output',type=Path)
    args = ap.parse_args()
    raw = args.source.read_bytes()
    if sha256(raw).hexdigest()!='470ea0a65704a983c65583a831b5041a86c473a1dc4a8ec184ac9d5a625fb524':
        ap.error('資料版本不符，需重新確認逐段索引與幾何')
    m = apply(json.loads(raw))
    with args.output.open('x') as f:
        json.dump(m,f,ensure_ascii=False,separators=(',',':'))
