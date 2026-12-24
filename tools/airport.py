# 松山機場（OSM 真實配置）→ $S/osm/airport.json；用法：python -I tools/airport.py <暫存夾>
# 內容：圍籬、跑道、滑行道、停機坪、機位線、直升機坪、機場建物
import json,math,sys
from shapely.geometry import LineString,Polygon,Point
from shapely.ops import polygonize,unary_union,linemerge
S=sys.argv[1];d=json.load(open(S+'/air/air.json'));K=.45
G=lambda p:(round((p[0]-121.545)*111320*math.cos(math.radians(25.045))*K,1),round(-(p[1]-25.045)*110770*K,1))
W={w[0]:w for w in d['w']};mem=[m[1] for m in d['r'][0][2] if m[2]=='outer' and m[1] in W]
u=linemerge(unary_union([LineString([G(p) for p in W[i][2]]) for i in mem]));gs=list(getattr(u,'geoms',[u]))
# 缺一段：把端點依最近順序接起來
ring=list(gs[0].coords);gs=gs[1:]
while gs:
    k,rev=min(((k,r) for k in range(len(gs)) for r in(0,1)),key=lambda a:math.dist(ring[-1],gs[a[0]].coords[-1 if a[1] else 0]));c=list(gs.pop(k).coords);ring+=c[::-1] if rev else c
fence=Polygon(ring).buffer(0);fence=max(getattr(fence,'geoms',[fence]),key=lambda g:g.area).simplify(.8)
A=dict(fence=[list(p) for p in fence.exterior.coords],apron=[],taxi=[],stand=[],heli=[],bld=[],runway=None)
for i,T,Q in d['w']:
    c=[G(p) for p in Q];a=T.get('aeroway')
    if a=='runway': A['runway']=[c[0],c[-1]]
    elif a=='stopway': A['stop']=[c[0],c[-1]]
    elif a=='apron': A['apron'].append([T.get('name',''),c])
    elif a in('taxiway','taxilane'): A['taxi'].append(c)
    elif a=='parking_position': A['stand'].append([T.get('ref',''),c])
    elif a=='helipad':
        p=Polygon(c).centroid;A['heli'].append([round(p.x,1),round(p.y,1),T.get('name','')])
    elif 'building' in T and len(c)>3:
        p=Polygon(c).buffer(0)
        if p.area>25 and (fence.buffer(3).contains(p.centroid) or a in('hangar','terminal') or any(k in T.get('name','') for k in('棚廠','貨運站','第三立體停車場','民用航空局','雷達站','航空警察'))): A['bld'].append([T.get('name',''),a or '',round(p.area),c])
print('圍籬',round(fence.area),[round(v) for v in fence.bounds],'滑行道',len(A['taxi']),'機位',len(A['stand']),'坪',[a[0] for a in A['apron']],'直升機',len(A['heli']),'建物',len(A['bld']),'跑道',A['runway'])
json.dump(A,open(S+'/osm/airport.json','w'),ensure_ascii=False)
