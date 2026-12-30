"""車道縮減標線（設置規則第 188 條之 1）：同向車道變少時，在要結束的車道上畫斜箭頭，指向要併入的車道。
漸變起點前 6 m 起，每 35 m 一組、最多 3 組；箭頭寬 1.5 m、長 2.97 m（附圖 2.2×4.35 m 等比縮小，與其他車道箭頭同寬；字形在 rd_m.webp 第 53、54 格）。
漸變段的分隔線改成穿越虛線（meta[8]＝輔助車道旗標）。
橋面：車道由左緣排起，結束的是最右側車道，箭頭向左；一次少兩條時兩條都畫。
街道：由 lane_joints.py 的「街道漸變」處理，結束的是哪一側就指向另一側。
不畫：車道直接接出口匝道（那條車道是駛出，不是縮減）、橋面起訖端 25 m 內。
寫進 M['drop']＝[x*100, z*100, 方向*1000, 格（53 向左、54 向右）, 高*100]；畫面端在 src/road.js。
由 lane_joints.py 呼叫；單獨執行 lane_drop.py 地圖 會列出每一處。"""
import json,sys,os,math,numpy as np
H=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[os.path.join(H,'../data/work/v2_all/tools'),H]
import ic_lib as I
GAP,N,FIRST=35.,3,6.;SZ=(2.97,1.5)
nr=lambda t:np.array([-t[1],t[0]])
def find(M):
    """橋面上每一個縮減：回傳 dict(rib,z,s 漸變起點,n0,n1,exit)"""
    R=[(i,r,np.reshape(r[3],(-1,3))/[10,10,100]) for i,r in enumerate(M['rib']) if r[0] in 'JKRQ' and len(r[3])>18]
    st=[(i,g[0],(g[3]-g[0])[:2]/np.hypot(*(g[3]-g[0])[:2])) for i,r,g in R];out=[]
    for i,r,g in R:
        if len(r[4])<5 or not isinstance(r[4][4],str) or not isinstance(r[4][3],list): continue
        n=r[4][4];W=np.array(r[4][3],float)/10;S=I.S(np.c_[g[:,:2],np.zeros(len(g))])
        for z in range(1,len(n)):
            if n[z]>=n[z-1]: continue
            # 漸變起點＝上游 130 m 內、同車道數、還維持滿寬的最後一點（收完後寬度會微增，不能由縮減點往回找）
            q=[x for x in range(z) if S[z]-S[x]<130 and set(n[x:z])=={n[z-1]}] or [z-1];f=max(W[x] for x in q);k=max(x for x in q if W[x]>=f-.4)
            ex=False
            for j,p,d in st:
                if j==i or np.hypot(*(g[max(0,z-40):z+40,:2]-p[:2]).T).min()>30: continue
                dd,u,_=I.proj(g[:,:2],p[:2]);a=min(max(np.searchsorted(S,u),1),len(g)-1);t=g[a,:2]-g[a-1,:2];t/=np.hypot(*t)
                if dd<14 and abs(np.interp(u,S,g[:,2])-p[2])<1.5 and d@t>.85 and -60<S[z]-u<90: ex=True
            out.append(dict(rib=i,z=z,s=float(S[k]),e=float(S[z]),n0=int(n[z-1]),n1=int(n[z]),exit=ex,L=float(S[-1]),name=M['names'][r[1]],at=[round(float(v)) for v in g[z]]))
    return out
def deck(M,D,log=print):
    mk=[];cnt=0;no=[]
    for d in D:
        if d['exit']: continue
        r=M['rib'][d['rib']];g=np.reshape(r[3],(-1,3))/[10,10,100];S=I.S(np.c_[g[:,:2],np.zeros(len(g))]);n=r[4][4];W=np.array(r[4][3],float)/10;at=lambda s:np.array([np.interp(s,S,g[:,k]) for k in range(3)])
        if d['e']<25 or d['e']>d['L']-25: no.append((d['name'],d['at'],'在橋面端點'));continue
        a=0
        for q in range(N):
            s=d['s']-FIRST-q*GAP;j=int(np.searchsorted(S,s))
            if s<8 or n[min(j,len(n)-1)]!=str(d['n0']) or n[max(j-1,0)]!=str(d['n0']): break
            p=at(s);t=(at(s+2)-at(s-2))[:2];t/=np.hypot(*t);w=float(np.interp(s,S,W))
            for i in range(d['n1'],d['n0']):
                o=(i-(d['n0']-1)/2)*(3.6 if d['n0']==2 else 3.5) if r[0] in 'RQ' else -w/2+.725+(i+.5)*3.5
                if r[0] not in 'RQ' and o+1.3>w/2-.5: continue
                c=p[:2]+nr(t)*o;mk.append([round(float(c[0])*100),round(float(c[1])*100),round(math.atan2(t[1],t[0])*1000),53,round(float(p[2])*100)]);a+=1
        # 漸變段：分隔線改穿越虛線
        if len(r[4])>8 and isinstance(r[4][8],str):
            b=list(r[4][8]);k=int(np.searchsorted(S,d['s']-1))
            for x in range(max(0,k),d['z']+1): b[x]='1'
            r[4][8]=''.join(b)
        if a: cnt+=1
        else: no.append((d['name'],d['at'],'漸變前沒有等寬段'))
    M['drop']=M.get('drop',[])+mk;log('車道縮減標線：橋面',cnt,'處',len(mk),'個箭頭；接出口匝道不畫',sum(d['exit'] for d in D),'；放不下',len(no));[log('    ',*q) for q in no];return M
def apply(M,log=print): return deck(M,find(M),log)
if __name__=='__main__':
    M=json.load(open(sys.argv[1]));M['drop']=[]
    for d in find(M): print(d['name'],d['at'],d['n0'],'→',d['n1'],'出口' if d['exit'] else '縮減','漸變',round(d['e']-d['s']),'m')
    apply(M)
