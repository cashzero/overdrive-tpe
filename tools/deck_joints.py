"""橋面上的接頭（lane_joints.py 只管匝道和市區道路）：
  橋面平交  高快速道路中途的號誌路口（木柵交流道中央聯絡口）：橋面與匝道進路口前畫停止線、車道箭頭
  落地停止  快速道路終點就是號誌路口（水源快速道路→中正路）：停止線、車道箭頭，清掉讓路三角
  橋面分岔／橋面匯入  兩條多車道橋面以大角度相接（市民高架－麥帥二橋）：重疊區兩邊各畫各的線會交叉，
            所以把兩條橋面在重疊區的標線都關掉（M['deckBlank']），由這裡畫唯一一組線
標線寫進 M['mouth']，第 8 欄是高度*100。由 lane_joints.py 最後呼叫；位置用路名＋座標找，不寫死編號。"""
import math,os,sys,numpy as np
H=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[os.path.join(H,'../data/work/v2_all/tools'),H]
import ic_lib as I
nr=lambda t:np.array([-t[1],t[0]])
def ss(x): x=np.clip(x,0,1);return x*x*(3-2*x)
class Deck:
    def __init__(s,M,i):
        s.i=i;s.r=M['rib'][i];s.g=np.reshape(s.r[3],(-1,3))/[10,10,100];s.S=I.S(np.c_[s.g[:,:2],np.zeros(len(s.g))]);s.W=np.array(s.r[4][3],float)/10;s.n=s.r[4][4];s.L=float(s.S[-1]);s.ref=s.r[0] in 'JK'
    def at(s,u): return np.array([np.interp(u,s.S,s.g[:,k]) for k in range(3)])
    def t(s,u): a=s.at(min(u+1.5,s.L))-s.at(max(u-1.5,0));return a[:2]/np.hypot(*a[:2])
    def w(s,u): return float(np.interp(u,s.S,s.W))
    def N(s,u): return int(s.n[min(max(int(np.searchsorted(s.S,u)),0),len(s.n)-1)])
    def p(s,u,o): q=s.at(u);return np.r_[q[:2]+nr(s.t(u))*o,q[2]]
    def lane(s,u,k,n=None):
        n=n or s.N(u);return -s.w(u)/2+.725+(k+.5)*3.5 if s.ref else (k-(n-1)/2)*(3.6 if n==2 else 3.5)
    def loc(s,p): d,u,_=I.proj(s.g[:,:2],np.asarray(p)[:2]);return u,float((np.asarray(p)[:2]-s.at(u)[:2])@nr(s.t(u)))
def pick(M,name,p,t='JKRQ',R=9):
    """離 p 最近、路名相符的橋面"""
    b=[]
    for i,r in enumerate(M['rib']):
        if r[0] in t and M['names'][r[1]]==name: b.append((np.hypot(*(np.reshape(r[3],(-1,3))[:,:2]/10-p).T).min(),i))
    b.sort();assert b and b[0][0]<R,(name,p,b[:2]);return Deck(M,b[0][1])
def line(mk,P,w=.15,dash=None,col=0):
    P=np.asarray(P,float);S=np.r_[0,np.cumsum(np.hypot(*np.diff(P[:,:2],axis=0).T))];at=lambda u:np.array([np.interp(u,S,P[:,k]) for k in range(3)]);u=0.
    on,off=dash or (3.,0.)
    while u<S[-1]-.2:
        a,b=at(u),at(min(u+on,S[-1]));d=b-a;l=float(np.hypot(*d[:2]));m=(a+b)/2;mk.append([round(m[0]*100),round(m[1]*100),round(math.atan2(d[1],d[0])*1000),round((l+(0 if dash else .05))*100),round(w*100),-1,col,round(m[2]*100)]);u+=on+off
def stopline(mk,d,u,cells,back=(7.,34.)):
    """橋面 d 里程 u 處：停止線＋車道箭頭（cells 由左到右）"""
    n=len(cells);a,b=d.lane(u,0,n)-1.65,d.lane(u,n-1,n)+1.65;p,q=d.p(u,a),d.p(u,b);m=(p+q)/2;t=d.t(u)
    mk.append([round(m[0]*100),round(m[1]*100),round(math.atan2(t[1],t[0])*1000),40,round(float(np.hypot(*(q-p)[:2]))*100),-1,0,round(m[2]*100)])
    for k in range(1,n): line(mk,[d.p(v,d.lane(v,k,n)-1.75) for v in np.linspace(u-22,u-.3,9)],.12)      # 路口前的禁止變換車道線
    for s in back:
        if u-s<4 or d.N(u-s)!=n: continue
        for k,c in enumerate(cells): m=d.p(u-s,d.lane(u-s,k,n));t=d.t(u-s);mk.append([round(m[0]*100),round(m[1]*100),round(math.atan2(t[1],t[0])*1000),500,150,c,0,round(m[2]*100)])
S_,L_,R_,SL,SR=42,43,44,45,46
def signal(M,mk,log):
    """木柵交流道中央聯絡口（衛星圖：兩向橋面與北側匝道都有停止線和箭頭）"""
    A='國道3號甲線';B='木柵交流道';w=pick(M,A,(2720.7,2400.5));e=pick(M,A,(2718.9,2413.5));n=pick(M,B,(2721.9,2395.4));s=pick(M,B,(2719.,2418.8))
    un,_=w.loc(n.g[-1]);us,_=e.loc(s.g[0]);stopline(mk,w,un-n.w(n.L)/2-3.5,[SL,S_]);stopline(mk,e,us-s.w(0)/2-6,[S_,SR]);stopline(mk,n,n.L-1.6,[SL,R_]);c=pick(M,B,(2719.7,2407.),R=4);blank(M,c,0,c.L);log('橋面平交',B,'3 個方向停止線')
def terminal(M,mk,log):
    """水源快速道路南端：新北市中正路的號誌路口"""
    d=pick(M,'水源快速道路',(-804.6,3098.3),'K',4)
    if np.hypot(*(d.g[-1,:2]-(-804.6,3098.3)))>8: log('落地停止：端點位置變了，略過');return
    q=d.g[-1,:2];a=len(M['mouth']);M['mouth']=[m for m in M['mouth'] if not(m[5]==52 and math.dist((m[0]/100,m[1]/100),q)<12 or m[5]==-1 and m[4]==12 and len(m)==7 and math.dist((m[0]/100,m[1]/100),q+(5.,2.5))<13)];stopline(mk,d,d.L-.8,[SL,S_,SR][:d.N(d.L-3)]);log('落地停止 水源快速道路→中正路；清掉舊標線',a-len(M['mouth']))
def herm(a,ta,b,tb,k=.42,n=24):
    """a、b 兩點（含高）以切線 ta、tb 相接的曲線"""
    a,b=np.asarray(a),np.asarray(b);l=np.hypot(*(b-a)[:2])*k;c1=np.r_[a[:2]+ta*l,a[2]];c2=np.r_[b[:2]-tb*l,b[2]];x=np.linspace(0,1,n)[:,None];return (1-x)**3*a+3*(1-x)**2*x*c1+3*(1-x)*x*x*c2+x**3*b
def strip(d,u0,u1,f): return np.array([d.p(u,f(u)) for u in np.linspace(u0,u1,max(8,int(abs(u1-u0)/3)))])
def blank(M,d,a,b): M.setdefault('deckBlank',{}).setdefault(str(d.i),[]).append([round(max(a,0),2),round(min(b,d.L),2)])
def snap(d,u,up): i=int(np.searchsorted(d.S,u));return float(d.S[min(max(i if up else i-1,0),len(d.S)-1)])      # 標線開關只能落在節點上
def fork(M,mk,log,mk_drop):
    """市民高架→麥帥二橋（左側分岔）：左邊 2 線接麥帥，其餘直行，最右側基隆路匯入的車道漸變收掉"""
    h=pick(M,'市民高架道路',(1350.1,-313.6),'K',4);b=pick(M,'麥帥二橋',(1344.9,-314.3),'K',4);u0=snap(h,h.loc(b.g[0])[0]-14,False);n0=h.N(u0)
    ue=next(u for u in np.arange(6,90,1.) if abs(h.loc(b.at(u))[1])>(h.w(h.loc(b.at(u))[0])+b.w(u))/2+.2);ub=snap(b,ue+8,True);us=h.loc(b.at(ue))[0];u1=snap(h,next(u for u in np.arange(us+20,h.L-6,1.) if h.w(u)<9.4),True)
    blank(M,h,u0,u1);blank(M,b,0,ub);t0,tb=h.t(u0),b.t(ub);o=lambda k:h.lane(u0,k,n0);x=lambda k:b.lane(ub,k,2)
    C=lambda a,z:herm(h.p(u0,a),t0,b.p(ub,z),tb);line(mk,C(o(0)-1.75,x(0)-1.75),.15,None,1);line(mk,C((o(0)+o(1))/2,(x(0)+x(1))/2),.12,(4,6));R=C(o(1)+1.75,x(1)+1.75)
    # 直行：車道 2、3 → 收窄後的兩線
    f=lambda a,z:lambda u:a+(z-a)*ss((u-u0)/(u1-u0));e=lambda k:h.lane(u1,k,2);Lf=strip(h,u0,u1,f(o(2)-1.75,e(0)-1.75));gap=np.hypot(*(R[:,None,:2]-Lf[None,:,:2]).transpose(2,0,1)).min(1);g=int(np.argmax(gap>.5)) or 6;g2=int(np.argmin(np.hypot(*(Lf[:,:2]-R[g,:2]).T)))
    line(mk,R[:g+1],.12,(4,6));line(mk,R[g:],.15);line(mk,Lf[g2:],.15,None,1);line(mk,strip(h,u0,u1,f((o(2)+o(3))/2,(e(0)+e(1))/2)),.12,(4,6))
    # 右側：基隆路入口匝道併入的車道，維持到一半再漸變收掉；邊線由匝道右緣接到主線右緣
    r=pick(M,'基隆路入口匝道',(1363.,-318.),'R',6);ur=float(max(u for u in r.S if h.loc(r.at(u))[0]<u0)) if h.loc(r.at(0))[0]<u0 else 0.;blank(M,r,ur,r.L);X=np.array([h.loc(r.at(u)) for u in np.linspace(ur,r.L,20)]);er=r.w(r.L)/2-.85;ud=u0+(u1-u0)*.55
    right=lambda u:float(np.interp(u,X[:,0],X[:,1]+er)) if u<=X[-1,0] else (X[-1,1]+er)+(f(o(3)+1.75,e(1)+1.75)(u)-(X[-1,1]+er))*ss((u-X[-1,0])/(u1-X[-1,0]))
    line(mk,strip(h,X[0,0],u1,lambda u:min(right(u),h.w(u)/2-.6) if u>X[-1,0] else right(u)),.15);line(mk,strip(h,u0,ud+12,f(o(3)+1.75,e(1)+1.75)),.2,(2,2))
    for u in(ud-4,ud-34):
        if u>u0+6: c=h.p(u,(f(o(3)+1.75,e(1)+1.75)(u)+right(u))/2);t=h.t(u);mk_drop.append([round(c[0]*100),round(c[1]*100),round(math.atan2(t[1],t[0])*1000),53,round(c[2]*100)])
    # 鼻端槽化線：麥帥右緣與主線左緣之間還是橋面的部分
    z=float(h.loc(Lf[g2])[0])+4;lat=np.array([h.loc(q) for q in R[g:]])
    while z<u1-4:
        lo=max(float(np.interp(z,lat[:,0],lat[:,1],right=-99)),-h.w(z)/2+.6);hi=f(o(2)-1.75,e(0)-1.75)(z)
        if hi-lo>.7: line(mk,[h.p(z-min((hi-lo)*.5,2.5),lo),h.p(z,hi)],.4)
        elif z>u0+50: break
        z+=3.2
    log('橋面分岔 市民高架→麥帥二橋',f'主線 {u0:.0f}–{u1:.0f}、支線 0–{ub:.0f}')
def merge(M,mk,log,mk_drop):
    """麥帥二橋→市民高架（右側匯入）：主線第 3 線先收掉，麥帥 2 線接成外側兩線"""
    h=pick(M,'市民高架道路',(1335.,-310.),'K',9)
    b=pick(M,'麥帥二橋',(1336.,-310.),'K',4)
    if h.loc(b.g[-1])[1]<0 or h.i==pick(M,'市民高架道路',(1350.1,-313.6),'K',4).i: h=next(Deck(M,i) for i,r in enumerate(M['rib']) if r[0]=='K' and M['names'][r[1]]=='市民高架道路' and i!=h.i and np.hypot(*(np.reshape(r[3],(-1,3))[:,:2]/10-(1336,-310)).T).min()<14)
    ue=next(u for u in np.arange(b.L-4,b.L-90,-1.) if abs(h.loc(b.at(u))[1])>(h.w(h.loc(b.at(u))[0])+b.w(u))/2+.2);ub=snap(b,ue-6,False);uj=h.loc(b.g[-1])[0];n1=h.N(uj+24)
    u0=snap(h,h.loc(b.at(ue))[0]-4,False);u1=snap(h,uj+34,True);nh=h.N(u0)
    if n1<4 or nh!=3: log('橋面匯入：車道數變了，略過',nh,n1);return
    blank(M,h,u0,u1);blank(M,b,ub,b.L);o=lambda k:h.lane(u0,k,nh);e=lambda k:h.lane(u1,k,n1);x=lambda k:b.lane(ub,k,2);tb,t1=b.t(ub),h.t(u1);f=lambda a,z:lambda u:a+(z-a)*ss((u-u0)/(u1-u0))
    line(mk,strip(h,u0,u1,f(o(0)-1.75,e(0)-1.75)),.15,None,1);line(mk,strip(h,u0,u1,f((o(0)+o(1))/2,(e(0)+e(1))/2)),.12,(4,6))
    C=lambda a,z:herm(b.p(ub,a),tb,h.p(u1,z),t1);Lb=C(x(0)-1.75,e(2)-1.75);Rh=strip(h,u0,u1,f(o(2)+1.75,e(2)-1.75));gap=np.hypot(*(Lb[:,None,:2]-Rh[None,:,:2]).transpose(2,0,1)).min(1);g=int(np.argmax(gap<.5)) or len(Lb)-6;g2=int(np.argmin(np.hypot(*(Rh[:,:2]-Lb[g,:2]).T)))
    line(mk,Lb[:g+1],.15);line(mk,Rh[:g2+1],.15);line(mk,Lb[g:],.12,(4,6));line(mk,C((x(0)+x(1))/2,(e(2)+e(3))/2),.12,(4,6));line(mk,C(x(1)+1.75,e(3)+1.75),.15)
    um=u0+(u1-u0)*.45;line(mk,strip(h,u0,um,f((o(1)+o(2))/2,(e(1)+e(2))/2)),.2,(2,2))
    for q in range(3):      # 主線第 3 線的縮減箭頭
        s=u0-6-35*q
        if s>6 and h.N(s)==3: c=h.p(s,h.lane(s,2,3));t=h.t(s);mk_drop.append([round(c[0]*100),round(c[1]*100),round(math.atan2(t[1],t[0])*1000),53,round(c[2]*100)])
    log('橋面匯入 麥帥二橋→市民高架',f'主線 {u0:.0f}–{u1:.0f}、支線 {ub:.0f}–{b.L:.0f}',nh,'→',n1)
def tails(M,log):
    """匝道尾端首尾接上車道較多的橋面，路寬已經展開、線數還沒加：把展開後的那一段改成下游的線數"""
    R=[Deck(M,i) for i,r in enumerate(M['rib']) if r[0] in 'JKR' and len(r[3])>18 and isinstance(r[4][4],str)];o=[]
    for d in R:
        if d.ref: continue
        for h in R:
            v=h.g[0]-d.g[-1];n=int(h.n[0])
            if not h.ref or np.hypot(*v[:2])>5 or abs(v[2])>1 or h.t(0)@d.t(d.L)<.9 or int(d.n[-1])>=n: continue
            k=len(d.n)
            while k>1 and d.W[k-1]>=n*3.5+1.05: k-=1
            if len(d.n)-k>1: d.r[4][4]=d.n[:k]+str(n)*(len(d.n)-k);o.append((M['names'][d.r[1]],M['names'][h.r[1]],d.n[-1]+'→'+str(n),round(d.L-float(d.S[k]))))
            else: o.append((M['names'][d.r[1]],M['names'][h.r[1]],'尾端太窄，沒改',d.W[-3:].tolist()))
    log('匝道尾端補線',o)
def apply(M,log=print):
    mk=[];M['deckBlank']={}
    dr=[];tails(M,log)
    for fn in(signal,terminal,lambda *a:fork(*a,dr),lambda *a:merge(*a,dr)):
        try: fn(M,mk,log)
        except (AssertionError,StopIteration,IndexError) as x: log('橋面接頭沒套用',fn.__name__,repr(x)[:160])
    # 重疊區內原本的縮減箭頭由接頭重畫
    for i,L in M['deckBlank'].items():
        d=Deck(M,int(i))
        def inside(q): u,o=d.loc((q[0]/100,q[1]/100));return abs(o)<d.w(u)/2 and abs(d.at(u)[2]-q[4]/100)<1 and any(a-2<u<b+2 for a,b in L)
        M['drop']=[q for q in M['drop'] if not inside(q)]
    M['drop']+=dr;M['mouth']+=mk;log('橋面接頭標線',len(mk));return M
if __name__=='__main__':
    import json
    M=json.load(open(sys.argv[1]));apply(M);json.dump(M,open(sys.argv[2],'w'),ensure_ascii=False,separators=(',',':'))
