"""產生 src/hwy_data.js：國道的 ETC 門架、CMS、里程牌、路肩開放告示、出口牌、警告與速限牌。

位置來源（tools/hwy_src.json）
  anchor／etc／cms／cctv  高公局公開資料：VD、CMS、計費門架、CCTV 的里程與座標
  sv                      沿線街景取樣點（每 120 m，n＝路線_序號）
牌面來源：下方 SV 表，逐張街景抄錄；(取樣點, 前方幾公尺) 換成實地座標，再用 field.phi 換成遊戲座標。
看不清楚的牌不收，記在 UNREAD。
用法：.venv/bin/python tools/hwy_table.py（需要 data/work/v2_ys；worktree 內用 TPE_DATA 指到有 data 的目錄）
"""
import json,math,os,sys
import numpy as np
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D=os.environ.get('TPE_DATA',ROOT+'/data');W=D+'/work/v2_ys';sys.path.insert(0,W+'/tools');os.chdir(W)
import field,ic_lib
S=json.load(open(ROOT+'/tools/hwy_src.json',encoding='utf8'));MAP=json.load(open(ROOT+'/assets/map.json'))
g=lambda la,lo:[float(v) for v in np.asarray(field.phi(np.asarray([ic_lib.real(la,lo)],float))).reshape(-1)[:2]]
KY,KX=110850.,100930. # 25 度附近每度公尺數
NAME={'N1':'國道1號','N1H':'汐五高架','N3':'國道3號','N3A':'國道3號甲線','N5':'國道5號'}
RIB={n:[] for n in NAME.values()}
for r in MAP['rib']:
    n=MAP['names'][r[1]]
    if n in RIB:RIB[n].append(np.array(r[3],float).reshape(-1,3)/[10,10,100])
def near(n,x,z,m=44):
    for p in RIB[n]:
        a,b=p[:-1,:2],p[1:,:2];d=b-a;t=np.clip(((np.array([x,z])-a)*d).sum(1)/np.maximum((d*d).sum(1),1e-9),0,1);q=a+d*t[:,None]
        if np.hypot(q[:,0]-x,q[:,1]-z).min()<m:return True
    return False
# ── 里程 → 實地座標：同路線同方向的官方點位依里程內插，先剔除里程差與距離不符的點
AN={}
for rd,d,km,la,lo in S['anchor']:       # 兩向里程相同，合併內插；併成至少 60 m 一點
    if rd in NAME:
        for q in(('N','S') if rd not in('N3A',) else('E','W')):AN.setdefault((rd,q),{}).setdefault(round(km/60)*60,[]).append((km,la,lo))
def clean(k):
    L=[tuple(np.mean(v,0)) for _,v in sorted(AN[k].items())];O=[]
    for i,q in enumerate(L):
        bad=0;n=0
        for j in(i-2,i-1,i+1,i+2):
            if 0<=j<len(L):
                n+=1;r=math.hypot((L[j][1]-q[1])*KY,(L[j][2]-q[2])*KX);dk=abs(L[j][0]-q[0]);bad+=r>dk*1.06+45 or(dk>250 and r<dk*.55)
        if bad<=n/2:O.append(q)
    return O
AL={k:clean(k) for k in AN}
def pos(rd,d,km):
    L=AL.get((rd,d),[])
    for a,b in zip(L,L[1:]):
        if a[0]<=km<=b[0] and b[0]-a[0]<2000:
            t=(km-a[0])/max(1,b[0]-a[0]);return a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t
    return None
def at(rd,d,km):                    # 方位取前後各 250 m，避免兩向錨點交錯造成的鋸齒
    p=pos(rd,d,km)
    if not p:return None
    a=next(q for q in(pos(rd,d,km-w) for w in(250,120,60,0)) if q);b=next(q for q in(pos(rd,d,km+w) for w in(250,120,60,0)) if q);dn=1 if d in'SE' else -1
    return*p,math.degrees(math.atan2((b[1]-a[1])*KX*dn,(b[0]-a[0])*KY*dn))%360
OUT=[];DROP=[]
def put(rd,la,lo,h,ty,*ps):
    x,z=g(la,lo);n=NAME.get(rd,rd)
    e=math.radians(h);X,Z=g(la+math.cos(e)*40/KY,lo+math.sin(e)*40/KX);hd=round(math.degrees(math.atan2(X-x,-(Z-z)))%360)
    if n in RIB and not near(n,x,z):DROP.append((n,round(x),round(z),ty,ps[0] if ps else''));return
    OUT.append([n,round(x,1),round(z,1),hd,ty,*ps])
def mile(rd,d,km,ty,*ps):
    q=at(rd,d,km)
    if q:put(rd,*q,ty,*ps)
    else:DROP.append((rd,d,km,ty))
R_OF=lambda n:{'1':'N1','1H':'N1H','3':'N3','3A':'N3A'}[n.split('_')[0]]
def sv(n,dist,ty,*ps,rd=None):
    la,lo,h=S['sv'][n];e=math.radians(h);put(rd or R_OF(n),la+math.cos(e)*dist/KY,lo+math.sin(e)*dist/KX,h,ty,*ps)
kk=lambda km:f'{km/1000:.1f}'

# ── 1. ETC 門架：官方座標。單向或雙向共構依街景（鍵＝路線＋百公尺；值 b 為共構），門架上另掛的綠牌一併列出
SHARE={('N1',9900),('N1',14700),('N1',15300),('N3A',1500),('N3A',4100)}
EB={('N1H','N',20000):['18 堤頂@堤頂大道/右線'],('N1H','S',20600):['五股~13/林口~21'],('N1H','N',20800):['20 下塔悠@濱江街/↗'],('N3A','W',4100):['辛亥路/^','3 萬芳@木柵路|信義路/↗']}
for rd,d,km,la,lo in S['etc']:
    q=at(rd,d,km)
    if q:put(rd,la,lo,q[2],'C',kk(km)+'K','b' if(rd,km)in SHARE else '',*EB.get((rd,d,km),[]))
# 這些 GSIGN 牌面其實掛在上面的 ETC 門架上，原本的懸臂架不再另立
SKIP=[[577,-2033],[2203,2275],[2159.3,-1804],[1197.2,-1976.4],[2317.2,-1690.9]]   # 後三筆是原位放不下，改由下面的 ramp() 沿路挪移

# ── 1b. 出口匝道上的跨越門架（街景 1H_156、1H_033、1H_170 與使用者提供的 23B 圓山出口照片）
def ramp(n,x,z,hd,*ps):OUT.append([n,x,z,hd,'G',*ps])
ramp('圓山交流道',-885,-2091,119,'建國北路/v','民權東路/v','松江路/v')
ramp('堤頂交流道',1436.5,-1934.8,112,'舊宗路/v','堤頂大道/v')
ramp('堤頂交流道',1786,-1950.9,287,'舊宗路/↖','堤頂大道/↗')
ramp('內湖交流道',2465,-1607,120,'內湖/v','南港/v')
# 原表（signs_data.js）的門架，原位放不下，沿路挪移
ramp('汐五高架',2159.3,-1804,297,'五股/^','18 堤頂@堤頂大道/↗')
ramp('汐五高架',1197.2,-1976.4,92,'汐止/^','{1}高速公路/^','18 堤頂@堤頂大道/↗')
ramp('國道1號',2317.2,-1690.9,116,'17 內湖@成功路/↗')

# ── 2. CMS：官方座標；門架式或單柱依街景
SIDE={('N1','N',16150):'w',('N1','S',15800):'w'};i=0
for rd,d,km,la,lo,su in S['cms']:
    if su!='M':continue                       # 隧道口左右小型看板、試辦版不收
    if rd=='N1?':rd='N1' if km in(15800,14500,23600,25480) else 'N1H'
    if rd not in NAME:continue
    q=at(rd,d,km)
    if q:put(rd,la,lo,q[2],SIDE.get((rd,d,km),'W' if rd in('N3A','N5') else 'V'),i,kk(km)+'K');i+=1

# ── 3. 里程牌：整公里立牌、每 100 公尺小牌（護欄上）
for(rd,d),L in AL.items():
    if rd not in NAME:continue
    for km in range(int(-(-L[0][0]//100)*100),int(L[-1][0])+1,100):
        if km%1000==0:mile(rd,d,km,'S','%km:'+('高架 ' if rd=='N1H' else '')+str(km//1000))
        else:mile(rd,d,km,'k','%kms:'+kk(km))

# ── 4. 路肩開放告示：官方起訖里程與時段；終點為匝道者，由街景的終點牌決定
def sho(rd,d,a,b,T_,lim='限小型車'):
    s=1 if d in'SE' else -1;mile(rd,d,a,'S','%sho:S:'+lim+':'+T_);L=abs(b-a) if b else 1200
    k=600
    while k<L-300:
        mile(rd,d,a+s*k,'S','%spd:60','%wh:路肩限速') if (k//600)%2 else mile(rd,d,a+s*k,'S','%vt:r:路肩限行小車|開放變換車道:'+T_.split('/')[0].split(',')[1]);k+=600
    if b:mile(rd,d,b,'S','%sho:E')
sho('N1','S',18200,23150,'每日,7-12,14-20');sho('N1','N',22000,17500,'每日,7-12,15-20')
sho('N1H','S',16266,None,'平日,7-10');sho('N1H','N',20520,None,'每日,6-12');sho('N1H','N',25800,20800,'每日,6-12')
sho('N3','S',11550,None,'每日,7-10');sho('N3','N',17950,16550,'假日,7-14')

# ── 5. 街景逐張抄錄。S 右側單柱、s 中央單柱、D 右側雙柱、G 門架、T 緊急電話、Y 測速照相
OUTL='%vt:o:最外車道|出口專用'
sv('1_002',40,'S',OUTL);sv('1_004',50,'S',OUTL)
sv('1_019',40,'S','%spd:90','%min:60','%wh:大貨車');sv('1_019',45,'s','%vt:g:松江路↗')
sv('1_029',25,'S','%tri:merge');sv('1_029',34,'S','%vt:o:前方交織區|請互相禮讓');sv('1_029',50,'S','%vt:g:濱江街↗')
sv('1_045',18,'T');sv('1_049',65,'D','內湖|x/成功路~3/康寧路~5')
sv('1_066',73,'G','17 內湖@成功路/右線');sv('1_066',34,'S','%cnt:200');sv('1_067',17,'S','%cnt:100');sv('1_078',50,'T')
sv('1_081',43,'S','%spd:100','%min:60','%wh:小型車');sv('1_081',62,'S','%spd:90','%min:60','%wh:大貨車')
sv('1_086',14,'S','%spd:90','%min:60','%vt:w:總重20噸以上|大貨車');sv('1_087',28,'S',OUTL);sv('1_089',46,'S',OUTL)
sv('1_093',50,'D','%diag:1000m:成功路:南京東路:17AB 內湖');sv('1_094',55,'S','%dirp:南:SOUTH','%shl:1');sv('1_096',55,'S','%spd:90','%min:60')
sv('1_099',95,'S',OUTL);sv('1_115',23,'S','%vt:r:主線車輛|禁行加速車道')
sv('1_120',40,'D','建國北路~4/重慶北路~6');sv('1_136',78,'D','23B 圓山@建國北路/2km');sv('1_151',31,'s','%vt:r:車道不限車種|通行路段起點')
sv('1_156',14,'Y');sv('1_161',14,'D','25A-B 台北@重慶北路/2km');sv('1_163',42,'s','%vt:g:重慶北路靠右');sv('1_169',32,'s','%vt:g:重慶北路↗')
sv('1_173',62,'S','%vt:g:台北市區↗');sv('1_180',55,'D','27 三重@三重/右線');sv('1_185',28,'S','%cnt:200')
sv('1H_002',45,'S','%tel');sv('1H_107',55,'S','%tel');sv('1H_111',45,'S','%tel')
for n,d in(('1H_027',25),('1H_044',15),('1H_119',45),('1H_128',18),('1H_133',60)):sv(n,d,'T')
sv('1H_012',140,'G','18 堤頂@堤頂大道/2km');sv('1H_014',46,'S','%spd:60','%wh:路肩限速')
sv('1H_021',48,'G','18 堤頂@堤頂大道/右線');sv('1H_021',30,'S','%vt:g:內湖松山右線');sv('1H_028',70,'S','%vt:g:內湖松山↗')
sv('1H_136',46,'S','%vt:r:路肩限行小車|禁止變換車道');sv('1H_139',150,'G','18 堤頂@堤頂大道/2km','20 下塔悠@濱江街/1km');sv('1H_141',11,'S','%cnt:100')
sv('1H_142',33,'S','%sho:E');sv('1H_145',13,'S','%spd:60','%wh:路肩限速');sv('1H_148',48,'S','%cnt:100')
sv('1H_155',33,'S','%vt:r:路肩限行小車|開放變換車道:6-12');sv('1H_156',37,'S','%vt:r:禁行路肩');sv('1H_165',150,'G','{3}{5}高速公路~4/汐止~7')
sv('3_015',35,'S','%vt:f:{5}宜蘭^:替代路線');sv('3_063',35,'S','%vt:f:{5}宜蘭^:替代路線')
for n in('3_024','3A_006','3A_021','3A_079'):sv(n,35,'S','%tri:merge')
for n in('3_027','3_137','3A_023','3A_053','3A_064'):sv(n,30,'S','%vt:r:隧道內禁止|變換車道')
for n in('3_028','3_066','3_119','3_137','3_164'):sv(n,60,'G','%lsg','%led:90','%lsg','%led:90','%lsg')
for n in('3A_039','3A_052','3A_063'):sv(n,50,'G','%lsg','%led:70','%lsg')
sv('3A_023',50,'D','%tun:台北1號隧道:長 784 公尺');sv('3A_053',45,'D','%tun:台北2號隧道')
sv('3_026',40,'D','20 木柵@{3甲}台北|[106乙]深坑/3km');sv('3_034',45,'D','20 木柵@{3甲}台北|[106乙]深坑/右線')
sv('3_064',35,'S','%dirp:北:NORTH','%shl:3');sv('3_065',35,'S','%tri:tun');sv('3_065',60,'S','%tri:sig')
sv('3_083',60,'D','%diag:2000m:{5}宜蘭:[109]中央研究院:16 南港系統');sv('3_088',30,'T')
sv('3_105',90,'S','%cnt:200');sv('3_106',45,'S','%cnt:100');sv('3_114',35,'S','%tri:cam');sv('3_116',55,'S','%spd:90','%min:60')
sv('3_145',35,'D','26 新店@新店/2km');sv('3_150',35,'D','26 新店@新店/1公里或右線')
sv('3_156',35,'S','%cnt:300');sv('3_157',35,'S','%cnt:200');sv('3_158',35,'S','%cnt:100')
sv('3_068',30,'S','%spd:90','%min:60')
sv('3A_001',30,'D','台北/^/{3}<新店|{3}南港>');sv('3A_003',17,'S','%vt:g:新店靠左');sv('3A_009',28,'D','3 萬芳@木柵路|信義路/右線')
sv('3A_009',60,'S','%dirp:西:WEST','%shl:3甲');sv('3A_010',45,'S','%spd:80','%min:50');sv('3A_022',40,'S','%dirp:西:WEST','%shl:3甲')
sv('3A_015',45,'S','%tri:cam');sv('3A_042',20,'S','%spd:60');sv('3A_048',50,'G','{3}高速公路/^','木柵路/^')
sv('3A_058',12,'D','木柵路/{3}高速公路/深坑');sv('3A_061',50,'D','3 萬芳@木柵路/右線');sv('3A_071',30,'S','%cnt:200')
sv('3A_082',70,'S','%spd:80','%min:50');sv('3A_083',30,'S','%vt:o:前有號誌|小心駕駛')
UNREAD='1_022 1_123 3_011 3_051 3_084 3_085 橘／白直牌；1_046 3_117 綠牌；1H_119 旁；3_017 3_023 木柵休息站（遊戲沒有休息站）；1H_134 1H_145 橘直牌；3A_057'

# ── 6. 出口鼻端立牌的編號（主線名, 實地里程附近的遊戲座標由程式比對分流縫）
N1,NH,N3,N3A=(NAME[k] for k in('N1','N1H','N3','N3A'))
X=[[-904,-2111,N1,'23B 圓山'],[-246,-2135,N1,'23A 圓山'],[-875,-2130,N1,'23B 圓山'],[-2006,-2509,N1,'25A 台北'],[-2158,-2527,N1,'25B 台北'],[-2376,-2507,N1,'25 台北'],
   [3316,-1475,N1,'17A 內湖'],[2883,-1500,N1,'17B 內湖'],[2451,-1623,N1,'17 內湖'],[4913,-1764,N1,'11 汐止系統'],[6122,-2121,N1,'10 汐止'],[2000,-1871,NH,'18 堤頂'],[1403,-1953,NH,'18 堤頂'],
   [2716,3002,N3,'20 木柵'],[2822,2243,N3,'20 木柵'],[644,4030,N3,'26 新店'],[645,4086,N3,'26 新店'],[4118,666,N3,'16 南港系統'],[4050,675,N3,'16 南港系統'],[4445,103,N3,'14 南港'],[4621,-473,N3,'14 南港'],
   [5703,-2455,N3,'10 汐止系統'],[5511,-1669,N3,'10 汐止系統'],[2092,2255,N3A,'3 萬芳'],[1573,2144,N3A,'3 萬芳'],[3043,2412,N3A,'5B 木柵'],[2675,2413,N3A,'5A 木柵']]
f=lambda L:json.dumps(L,ensure_ascii=False,separators=(',',':'))
with open(ROOT+'/src/hwy_data.js','w',encoding='utf8') as o:
    o.write('// 由 tools/hwy_table.py 產生，不要手改。HWS：[路名,x,z,方位,型式,牌面…]；HWX：出口鼻端 [x,z,主線,編號]；HWO：改掛在 ETC 門架上的 GSIGN\n')
    o.write('const HWS=[\n'+',\n'.join(f(e) for e in OUT)+'];\nconst HWX='+f(X)+',HWO='+f(SKIP)+';\n')
from collections import Counter
print(len(OUT),Counter(e[4] for e in OUT),'範圍外',len(DROP),Counter(str(d[0]) for d in DROP));print([d for d in DROP if d[-2]!='k' and d[-1]!='k'][:60])
