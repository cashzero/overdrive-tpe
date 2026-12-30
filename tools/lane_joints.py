"""車道接頭：匝道／高架和市區道路相接處，一律用「車道中心對車道中心」產生，不拿路緣對路緣。

接頭種類（由幾何自動判斷，寫進 M['joint']）：
  側併  匝道由街道外側（單行道可在左側）併入：匝道車道沿曲線滑進最外側車道；外側邊線接到街道邊線，內側是穿越虛線
  側分  入口匝道由街道最外側車道分出：上面左右對調
  中併／中分  高架落在中央島、離路口還遠：同樣的做法，接最內側車道
  路口直行  高架落在路口前：路口內畫虛線導引線，車道對到路口對面的車道
  路口彎接  路口對面的街道方向或位置有偏：沿曲線畫導引線，車道一條對一條
  路口轉入  入口匝道前方沒有直行街道：由橫向道路左轉進匝道的導引線
  端對端    匝道正對街道起點、車道數不同：30 m 內對稱漸寬
  路口停止  出口匝道到丁字路口，沒有直行車道可對：停止線
  街道漸變  同一條街前後斷面不同（車道數、中央島）：在較寬的那段裡把車道逐漸移到位
  路口  夾角大的匝道：停止線與轉角弧（land_mouth.py，這裡不處理）
每個接頭都做四件事：1 橋面在標線交會點收尾，不再有一塊橋面蓋在街道上；2 補路面、人行道讓開；
3 裁掉接頭範圍內街道原本的邊線（paintCuts）；4 畫接頭自己的標線（mouth）。
用法：lane_joints.py 輸入地圖 輸出地圖　在 apply_transitions.py 之後跑；檢查用 check_lanealign.py。"""
import json,sys,math,os,numpy as np,shapely
H=os.path.dirname(os.path.abspath(__file__));V=os.path.join(H,'../data/work/v2_all/tools');sys.path[:0]=[V,H]
import ic_lib as I,check_lanealign as C,lane_drop,deck_joints
from shapely.geometry import LineString,Polygon,Point,box
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
nr=C.nr
EDG=.69          # 街道邊線離路緣
DE=.85           # 匝道邊線離橋面邊
def res(p,d=1.):
    s=I.S(np.c_[p,np.zeros(len(p))]);v=np.append(np.arange(0,s[-1],d),s[-1]);return np.c_[np.interp(v,s,p[:,0]),np.interp(v,s,p[:,1])],v
class Chain:
    """街道參考線：由落地點所在的邊往兩端接同名、同向的邊；給里程就知道是哪條邊、哪幾條車道"""
    def __init__(s,M,E,i,t,back=150,fwd=150):
        ed=M['edges'];e=ed[i];g=C.pts(e);d=g[-1]-g[0];rv=float(d@t)<0;s.seg=[(i,rv)];seen={i}
        for fr in(1,0):
            L=0
            while L<(fwd if fr else back):
                j,r=s.seg[-1] if fr else s.seg[0];a=ed[j];ga=C.pts(a);ga=ga[::-1] if r else ga;n=(a[0] if r else a[1]) if fr else (a[1] if r else a[0]);u=(ga[-1]-ga[-2]) if fr else (ga[1]-ga[0]);u=u/max(np.hypot(*u),1e-9);b=None
                for k in E.get(n,[]):
                    f=ed[k]
                    if k in seen or f[2] not in 'ABCDE' or len(f[7])<6: continue
                    q=C.pts(f);r2=(f[1]==n) if fr else (f[0]==n);q=q[::-1] if r2 else q;v=(q[1]-q[0]) if fr else (q[-1]-q[-2]);c=float(v@u)/max(np.hypot(*v),1e-9)
                    if c>.9 and bool(C.fld(f,10))==bool(C.fld(a,10)) and (not C.fld(f,10) or not r2==(not r)): z=c+.3*(f[3]==a[3]);b=max(b or (0,),(z,k,r2,I.S(np.c_[q,np.zeros(len(q))])[-1]))
                if not b: break
                seen.add(b[1]);L+=b[3];s.seg.append((b[1],b[2])) if fr else s.seg.insert(0,(b[1],b[2]))
        P=[];s.b=[]
        for j,r in s.seg:
            q=C.pts(ed[j]);q=q[::-1] if r else q;a=I.S(np.c_[P,np.zeros(len(P))])[-1] if len(P) else 0.;P=np.vstack([P,q[1:]]) if len(P) else q;s.b.append((a,I.S(np.c_[P,np.zeros(len(P))])[-1]))
        s.p=P;s.S=I.S(np.c_[P,np.zeros(len(P))]);s.ed=ed;s.h=np.c_[P,np.zeros(len(P))]
    def loc(s,q):
        d,u,_=I.proj(s.p,q);c=I.at(s.h,u)[:2];t=I.dir_(s.h,u)[:2];t=t/np.hypot(*t);return float(u),float((np.asarray(q)-c)@nr(t))
    def pt(s,u,o):
        c=I.at(s.h,u)[:2];t=I.dir_(s.h,u)[:2];return c+nr(t/np.hypot(*t))*o
    def at(s,u):
        k=next((k for k,(a,b) in enumerate(s.b) if u<=b),len(s.b)-1);j,r=s.seg[k];return j,r,s.ed[j]
    def lanes(s,u):
        """里程 u 處同向車道中心（右正，由左到右）"""
        j,r,e=s.at(u);return sorted((-o if r else o) for o,d in C.lanes(e) if (d<0)==r)
def nodes(M):
    E={}
    for i,e in enumerate(M['edges']):
        if e: E.setdefault(e[0],[]).append(i);E.setdefault(e[1],[]).append(i)
    return E
def ss(x): x=np.clip(x,0,1);return x*x*(3-2*x)
class Out:
    def __init__(s,M): s.M=M;s.fill=[];s.cut={};s.mk=[];s.clr=[];s.rec=[];s.con=[];s.wipe=[];s.void=[];s.drop=[]
    def line(s,P,w=.15,dash=None,col=0):
        l=LineString(P)
        def one(a,b):
            d=b-a;k=float(np.hypot(*d))
            if k>.05: m=(a+b)/2;s.mk.append([round(m[0]*100),round(m[1]*100),round(math.atan2(d[1],d[0])*1000),round((k+(0 if dash else .04))*100),round(w*100),-1,col])
        if dash:
            u=0.
            while u<l.length-.3: one(np.array(l.interpolate(u).coords[0]),np.array(l.interpolate(min(u+dash[0],l.length)).coords[0]));u+=sum(dash)
        else:
            for a,b in zip(np.asarray(P)[:-1],np.asarray(P)[1:]): one(np.asarray(a,float),np.asarray(b,float))
    def hatch(s,A,B,dr):
        """A、B 兩側邊線（同樣點數，由窄到寬）：外框＋人字斜紋"""
        s.line(A,.15);s.line(B,.15);u=I.S(np.c_[(A+B)/2,np.zeros(len(A))]);W=np.hypot(*(B-A).T);z=1.2
        at=lambda v,f:np.array([np.interp(v,u,A[:,j]*(1-f)+B[:,j]*f) for j in(0,1)])
        while z<u[-1]-.6:
            w=float(np.interp(z,u,W))
            if w>.6:
                d=min(w*.6,2.2);m=at(max(min(z-d*dr,u[-1]),0),.5)
                for f in(.04,.96): s.line(np.array([at(z,f),m]),.40)
            z+=2.4
_RR=None
def rr():
    global _RR
    if _RR is None: _RR=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../data/work/v2_all/data/ramp_real.json')))
    return _RR
def retype(M,log):
    """落地口種類以實際線形為準：分離角 25° 以內是平行併入／分出，不是有停止線的路口"""
    RB=[(M['names'][r[1]],np.reshape(r[3],(-1,3))[:,:2]/10) for r in M['rib'] if r[0] in 'JKRQ']
    for q in M['land']:
        if q['ty']!='A': continue
        g=min((g for n,g in RB if n==q['n']),key=lambda z:math.dist(z[-q['k']],q['q']));h=g[::-1] if q['k'] else g;h=h[np.r_[0,np.cumsum(np.hypot(*np.diff(h,axis=0).T))]<90];b=None
        for o in rr():
            if o['k']!=q['k'] or not o['st'].startswith(q['st']): continue
            P=np.array(o['pts']);j=int(np.argmax(P[:,2]>1));d=float(np.mean([np.hypot(*(P[:,3:]-x).T).min() for x in h]))
            if d<28 and (b is None or d<b[0]): b=(d,P,j)
        if not b: continue
        _,P,j=b;e=P[j:j+8];a=math.degrees(math.atan2(e[-1,2]-e[0,2],np.hypot(*np.diff(e[:,:2],axis=0).T).sum()/.8))
        if a<25: q['ty']='B';q['_rt']=1;log('  落地口改為平行併入',q['n'],'出' if q['k'] else '入',q['st'],q['q'],f'實際分離角 {a:.0f}°')
def real(M,o,ch,h,k,S_,H,i,tg,edge,off,lim,sg,hl_):
    """照實際線形放匝道末段（data/ramp_real.json，ramp_real.py 由 OSM 量出，已疊衛星圖核對）：
    沿街每一點的「匝道離街道外緣距離」照搬到遊戲街道的外緣，再順接回原本的匝道。回傳 (W 由橋面往街道, 半徑, 橫移, 接回處里程)"""
    from scipy.ndimage import gaussian_filter1d as gf
    b=None
    for q in rr():
        if q['k']!=k: continue
        P=np.array(q['pts']);j=int(np.argmax(P[:,2]>1.));d=math.dist(P[j,3:],H[i,:2])
        if d>75: continue
        R_=P[j:j+40,3:];dv=float(np.mean([np.hypot(*(h[:,:2]-x).T).min() for x in R_]));c=dv+.25*d
        if dv<32 and (b is None or c<b[0]): b=(c,q,P,j)
    if b is None: return None
    _,q,P,j=b;L=np.array([ch.loc(x) for x in P[:,:2]]);u,e=L[:,0],P[:,2]*1.
    if not (np.diff(u)<.3).all(): e=e[:int(np.argmax(np.diff(u)>=.3))+1];u=u[:len(e)]
    if len(u)<8: return None
    e=np.where(e>4,4+(e-4)*.8,e);v=np.arange(u[-1],u[0]+.01,2.);e=np.interp(v,u[::-1],e[::-1]);lat=np.array([(edge(a)-tg(a))*sg-off*sg+x for a,x in zip(v,e)])      # 近街道照實際公尺，遠處照交流道 80%
    z=np.nonzero(lat<=.05)[0];n0=int(z[0]) if len(z) else len(v)-1      # v 由橋面往街道；n0 起已在目標車道中心
    v=np.r_[v[:n0+1],v[n0]+np.arange(2,13,2.)];lat=np.r_[np.maximum(lat[:n0+1],0),np.zeros(6)]
    if v[-1]>lim-2: v=v-(v[-1]-lim+2.1) if v[-1]-lim<25 else None      # 前方有路口：整段往回移
    if v is None: return None
    lat=gf(lat,3,mode='nearest');A=np.array([ch.pt(a,tg(a)+off+x*sg) for a,x in zip(v,lat)]);es=lat;best=None;Hh=np.c_[h[:,:2],np.zeros(len(h))]
    nb=[]      # 鄰近的其他匝道：改過的地方要留淨距（原本就貼著的不管）
    for z_,r2 in enumerate(M['rib']):
        if z_==o['rib'] or r2[0] not in 'JKRQ' or len(r2[4])<4: continue
        g2=np.array(r2[3],float).reshape(-1,3)*[.1,.1,.01]
        if np.abs(g2[:,:2]-A[0]).sum(1).min()<160: nb.append((g2,np.array(r2[4][3])/20,I.S(np.c_[g2[:,:2],np.zeros(len(g2))])))
    h7=max(M['rib'][o['rib']][4][3])/20
    def clear(G):
        for x in G[::3]:
            d0,u0_,_=I.proj(h[:,:2],x)
            if d0<1: continue
            y0=float(np.interp(u0_,S_,h[:,2]))
            for g2,w2,S2 in nb:
                d,u2,_=I.proj(g2[:,:2],x)
                if .5<u2<S2[-1]-.5 and abs(float(np.interp(u2,S2,g2[:,2]))-y0)<5 and d<h7+float(np.interp(u2,S2,w2))+1.2: return False
        return True
    for a in range(0,len(A)-8,2):
        if not 3.2<es[a]<40: continue
        t=A[a+2]-A[a];t=t/max(np.hypot(*t),1e-9);_,ua,_=I.proj(h[:,:2],A[a])
        for b_ in range(8,150,8):
            uq=ua+b_
            if uq>S_[-1]-25: break
            q0=I.at(Hh,uq)[:2];d=-I.dir_(Hh,uq)[:2]
            if float(d@(A[a]-q0))<3: continue
            for f in(.33,.45):
                W=np.vstack([bez(q0,d,A[a],t,f,40)[:-1],A[a:]]);W,_w=res(W,2.);G_=np.c_[gf(W[:,0],4,mode='nearest'),gf(W[:,1],4,mode='nearest')];G_[0],G_[-1]=W[0],W[-1];R=rmin(res(G_,4.)[0])
                if R<18: continue
                gp=np.array([(lambda c:(c[1]-edge(c[0]))*sg)(ch.loc(x)) for x in G_[::-1][::3]])-hl_;w_=np.nonzero(gp>.4)[0]      # 離開街道後不可再碰回街道
                if not len(w_) or gp[w_[0]:].min()<.2: continue
                mv=max(I.proj(h[:,:2],x)[0] for x in G_[::6])
                if not clear(G_): continue
                w4=res(G_,4.)[0];hd=np.unwrap(np.arctan2(*np.diff(w4,axis=0).T[::-1]));tv=math.degrees(np.abs(np.diff(hd)).sum()-abs(hd[-1]-hd[0]))      # 來回轉的角度
                c=-.4*tv+1.6*min(R,45.)-.13*b_-.35*mv+.15*min(es[a],15)
                if best is None or c>best[0]: best=(c,G_,R,mv,float(uq),q['id'])
    return best and best[1:]
def ease(M,o,out,log,ch,h,k,S_,v,H,L,i,tg,off,lim,hw,edge):
    """匝道以大角度直接接進街道：把最後一段改成順弧，切線接到目標車道。會改 M['rib']；成功回傳 True"""
    r=M['rib'][o['rib']];d_=lambda z:(lambda w:w/max(np.hypot(*w),1e-9))(H[max(z-2,0),:2]-H[min(z+2,len(H)-1),:2]);old_=H[:,:2];best=None
    for b in range(6,96,4):
        q0=i+b
        if q0>=len(H)-3 or H[q0,2]>6: break
        for D in range(10,96,6):
            s1=L[i,0]+D
            if s1>lim-2: break
            q=ch.pt(s1,tg(s1)+off);w=ch.pt(s1+1,tg(s1)+off)-ch.pt(s1-1,tg(s1)+off);w=w/np.hypot(*w)
            for f in(.3,.4,.5):
                W=bez(H[q0,:2],d_(q0),q,w,f,60);R=rmin(W);mv=max(float(np.abs(np.hypot(*(old_[:q0+1]-x).T)).min()) for x in W[::6] if (x-H[0,:2])@(w)<0) if any((x-H[0,:2])@(w)<0 for x in W[::6]) else 0.
                if mv>9 or R<18: continue
                sg=o['sg'];lw_=[(lambda c:(c[1]-tg(c[0])-off)*sg)(ch.loc(x)) for x in W[::5]]      # 不可越過目標車道再彎回來
                if min(lw_)<-.35 or min(lw_[:-1]+[9])<0 and max(np.diff(lw_))>.3: continue
                c=min(R,40.)-.12*b-.08*D-.5*mv      # 半徑 40 m 以上就夠順；其餘越少改動越好
                if best is None or c>best[0]: best=(c,b,q0,W,R,mv,D)
    rl=real(M,o,ch,h,k,S_,H,i,tg,edge,off,lim,o['sg'],o['nr']*1.75) if o.get('eased')!=2 else None
    if rl and rl[1]>=18: W,R,mv,u0,wid_=rl
    elif best is None: return False
    else: _,b,q0,W,R,mv,D=best;u0=float(v[q0]);wid_=0
    N=len(h);Wr,_=res(W[::-1],2.);sw=I.S(np.c_[Wr,np.zeros(len(Wr))]);f=sw/sw[-1]      # Wr：由街道端往橋面
    z=np.interp(np.maximum(sw-(sw[-1]-u0),0) if sw[-1]>u0 else f*u0,S_,h[:,2]);kp=np.nonzero(S_>u0+1)[0];hn=np.vstack([np.c_[Wr,z],h[kp]]);src=np.r_[np.clip(np.searchsorted(S_,f*u0),0,N-1),kp].astype(int)
    m_=(S_u:=I.S(hn[:,:2]))<sw[-1]+30;g3,_v=res(hn[m_][:,:2],2.);from scipy.ndimage import gaussian_filter1d as gf
    g3=np.c_[gf(g3[:,0],3,mode='nearest'),gf(g3[:,1],3,mode='nearest')];wt=np.clip((sw[-1]+28-S_u[m_])/16,0,1)*np.clip(S_u[m_]/8,0,1)
    for c_ in(0,1): hn[m_,c_]+=wt*(np.interp(S_u[m_],_v,g3[:,c_])-hn[m_,c_])
    Wr=hn[:len(Wr),:2].copy();sw=I.S(np.c_[Wr,np.zeros(len(Wr))])
    out.void.append(LineString(np.vstack([Wr,h[kp[:2],:2]]) if len(kp)>1 else Wr).buffer(hw+.6,cap_style=2))
    sg_=src if k==0 else (N-1-src)[::-1];near=lambda a:int(np.abs(sg_-a).argmin());x4=r[4]
    fz=lambda z_:([z_[a] for a in sg_] if isinstance(z_,list) else ''.join(z_[a] for a in sg_)) if isinstance(z_,(str,list)) and len(z_)==N else ([fz(q) if isinstance(q,(str,list)) else q for q in z_] if isinstance(z_,list) else z_)
    r[3]=I.pts(hn if k==0 else hn[::-1]);r[4]=[x4[0],[[near(a),near(b_)] for a,b_ in x4[1]],x4[2],*[fz(q) for q in x4[3:]]];dl=float(sw[-1])-u0
    pj=M.get('paintJoins',{})
    if k==0 and str(o['rib']) in pj: pj[str(o['rib'])]=[[a+dl if a>u0 else a*sw[-1]/u0,b_+dl if b_>u0 else b_*sw[-1]/u0,*q] for a,b_,*q in pj[str(o['rib'])]]
    for e in M['edges']:      # 路網線跟著走
        if not e or e[2] not in 'JKRQ' or e[3]!=r[1]: continue
        q=np.array(e[7],float).reshape(-1,3)/10;W3=np.c_[Wr,np.zeros(len(Wr))]
        pr=[I.proj(h[:,:2],x[:2])[:2] for x in q];on=[a for a in range(1,len(q)-1) if pr[a][0]<3 and pr[a][1]>u0]      # 沒動到的部分
        if not any(d<8 and u<u0+1 for d,u in pr): continue
        fe=len(q)-1 if k==0 else 0;sf=sw[-1]      # 整條邊都在改過的範圍內：接到另一端的節點為止
        if not on:
            if pr[fe][0]>4 or pr[fe][1]<8: continue
            on=[fe];sf=I.proj(Wr,q[fe,:2])[1]
        en=0 if k==0 else len(q)-1;nd=q[en]      # 街道端的節點不動；節點到匝道之間改走新線形
        if math.dist(nd[:2],Wr[0])>70: continue
        un=I.proj(Wr,nd[:2])[1];x=[[*I.at(W3,a)[:2],float(np.interp(a,sw,z))] for a in np.arange(max(un+8,2),sf-2,7.)]
        if un>12:      # 節點在匝道鼻端之後：改接街道上游（出口為下游）的節點，先沿目標車道走再進匝道
            us=ch.loc(Wr[0])[0];c_=[]
            for (j,rv),(a0,a1) in zip(ch.seg,ch.b):
                for uu,n_ in((a0,ch.ed[j][1 if rv else 0]),(a1,ch.ed[j][0 if rv else 1])):
                    if us-2<uu<us+160: c_.append((uu,n_))
            if c_:
                uu,n_=min(c_);nd=[M['nodes'][n_][0]/10,M['nodes'][n_][1]/10,0.];e[0 if k==0 else 1]=n_
                x=[[*ch.pt(a,tg(a)+off),0.] for a in np.arange(uu-8,us+3,-9.)]+[[*I.at(W3,a)[:2],float(np.interp(a,sw,z))] for a in np.arange(0,sf-2,7.)]
        w=[nd,*x,*q[on[0]:]] if k==0 else [*q[:on[-1]+1],*x[::-1],nd];e[7]=[int(round(float(a)*10)) for c_ in w for a in c_]
    p=[round(float(a),1) for a in Wr[0]]
    for q in M['land']:
        if q['n']==o['name'] and q['k']==k and math.dist(q['q'],o['at'])<2: q['q']=p
    log(f"  匝道末段{'照實際線形 way '+str(wid_) if wid_ else '改順弧'} {o['name']} {'出' if k else '入'} {o['to']} {o['at']} 由橋面口往回 {u0:.0f} m，半徑 {R:.0f} m，橫移 {mv:.1f} m");o['at']=p;o['eased']=1;return True
def side(M,E,o,out,log):
    """側併／側分／中併／中分。o 是 check_lanealign 的一筆；成功回傳種類名稱"""
    r=M['rib'][o['rib']];k=o['k'];g=np.array(r[3],float).reshape(-1,3)*[.1,.1,.01];h=(g if k==0 else g[::-1]).copy();p,t=C.end(g[:,:2],k);u_=t if k else -t      # u_：由橋面往街道
    ch=Chain(M,E,o['edge'],u_);s0,o0=ch.loc(p);rev=k==0
    if s0<.05 and float((ch.p[0]-p)@u_)>3: return None,'落在街道起點外，中間隔著路口'      # 街道座標沿 u_；入口匝道的行進方向和 u_ 相反
    # u_ 座標下的同向車道：行進方向＝u_（出口）或 -u_（入口）
    def lanes(s):
        j,rr,e=ch.at(s);w=C.lanes(e);return sorted((-a if rr else a) for a,d in w if ((d<0)==rr)!=rev)
    def edges(s):
        """（同向半邊的內緣線, 外緣線, 內緣, 外緣）偏移"""
        j,rr,e=ch.at(s);W=I.wid(e)/2
        if C.fld(e,10): return -W+EDG,W-EDG,-W,W
        m=C.fld(e,9,C.RM.get(e[2],0)*10)/20 if len(e)>8 and e[8] else C.RM.get(e[2],0)/2;q=np.sign(np.median(lanes(s)));return q*(m+.05),q*(W-EDG),q*m,q*W
    la=lanes(s0);n=o['nr'];hw=r[4][3][-k]/20;S_=I.S(h[:,:2])
    v=np.arange(0,min(S_[-1]-15 if o.get('eased')==1 else S_[-1]*.8,150),1.);H=np.c_[[np.interp(v,S_,h[:,j]) for j in range(3)]].T;L=np.array([ch.loc(q[:2]) for q in H])
    e_=edges(s0);far=float(np.median(L[min(40,len(L)-1):min(70,len(L))+1,1])) if len(L)>45 else float(L[-1,1]);mid=float(np.mean(la));sg=(1 if far>mid else -1) if o.get('eased')!=1 else o['sg']      # 匝道在同向車道的哪一側
    outer=(abs(far)>abs(mid)) or C.fld(ch.at(s0)[2],10) or o.get('eased')==1;nm=('側' if outer else '中')+('併' if k else '分')
    edge=lambda s:(lambda e:max(e[:2]) if sg>0 else min(e[:2]))(edges(s));curb=lambda s:(lambda e:max(e[2:]) if sg>0 else min(e[2:]))(edges(s))
    m=min(n,len(la));tg=lambda s:(lambda l:float(np.mean(l[-m:] if sg>0 else l[:m])))(lanes(s))
    lw=3.5 if n!=2 or r[0]!='R' else 3.6;off=(n-m)*lw/2*sg      # 匝道車道較多時，靠街道側的 m 條對上去
    # 匝道中心原本的橫向位置（離車道側為正），改成由離開處一路滑到目標車道中心
    lat=(L[:,1]-np.array([tg(a) for a in L[:,0]]))*sg-off*sg;half=n*lw/2;edgo=lambda s:(edge(s)-tg(s))*sg
    gap=lat-half-np.array([edgo(a) for a in L[:,0]])      # 匝道內側車道線到街道邊線的淨距
    i=np.nonzero(gap>.4)[0]
    if not len(i): return None,'全程和街道重疊'
    i=int(i[0]);tip=i
    if float((ch.p[0]-H[i,:2])@u_)>3: return None,'分開處在街道起點外，匝道是直接接上街道起點'      # 剪到那裡中間會沒有路面
    st=L[i,0]
    j=ch.seg.index(next(z for z in ch.seg if z[0]==ch.at(st)[0]));lim=ch.S[-1]-3
    # 前方路口：接頭要在路口前結束
    for a,(x,y) in enumerate(ch.b):
        nd=(lambda z:(ch.ed[z[0]][0] if z[1] else ch.ed[z[0]][1]))(ch.seg[a])
        if y>st+3 and sum(1 for q in E.get(nd,[]) if M['edges'][q][2] in 'ABCDE')>2: lim=min(lim,y-9);break
        if y>st+3 and y<ch.S[-1]-1 and (abs(tg(y-.5)-tg(y+.5))>.6 or abs(edge(y-.5)-edge(y+.5))>.8): lim=min(lim,y-1);break      # 斷面改變的地方也不可跨過去
    j6=min(i+6,len(lat)-1);an=math.degrees(math.atan2(lat[j6]-lat[i],max(abs(L[j6,0]-L[i,0]),.1)))      # 分開處和街道的夾角
    if (an>9 and outer or o.get('rt')) and not o.get('eased'):
        pj=M.get('paintJoins',{});ky=str(o['rib']);bk=(r[3],r[4],[(e,e[7],e[0],e[1]) for e in M['edges'] if e and e[2] in 'JKRQ' and e[3]==r[1]],[(q,dict(q)) for q in M['land'] if q['n']==o['name']],pj.get(ky),o['at'],len(out.void))
        o['sg']=sg
        if ease(M,o,out,log,ch,h,k,S_,v,H,L,i,tg,off,lim,hw,edge):
            z=side(M,E,o,out,log)
            if z[0]: return z
            r[3],r[4]=bk[0],bk[1];o['at']=bk[5];del out.void[bk[6]:];log('    側向接頭不成立，還原：'+z[1])
            for e,q,a0,a1 in bk[2]: e[7],e[0],e[1]=q,a0,a1
            for q,w in bk[3]: q.clear();q.update(w)
            if bk[4] is not None: pj[ky]=bk[4]
            o['eased']=2;return side(M,E,o,out,log)
        log(f"  夾角 {an:.0f}° 但沒有空間改順弧 {o['name']} {o['to']} {o['at']}")
    if H[i,2]>.3:      # 分開處還沒落地：把下坡往前調，坡度增加量有上限
        z=float(H[i,2]);Lp=min(S_[-1]*.9-v[i],130.)
        if z>2.6 or Lp<30: return None,f'分開處橋面還有 {z:.1f} m 高'
        S2=np.clip((S_-v[i])/Lp,0,1);y=h[:,2]-z*(1-ss(S2));y=np.where(S_<=v[i],0,np.maximum(y,0));gr=np.abs(np.diff(y)/np.maximum(np.diff(S_),.5));g0=np.abs(np.diff(h[:,2])/np.maximum(np.diff(S_),.5))
        if gr.max()>max(.10,g0.max()+.012): return None,f'調平後坡度 {gr.max()*100:.0f}%'
        dy=h[:,2]-y;hx=[]
        for z_,r2 in enumerate(M['rib']):      # 並排貼著的另一座橋面不會跟著降，壓下去就撞在一起
            if z_==o['rib'] or r2[0] not in 'JKRQ' or len(r2[4])<4: continue
            g2=np.array(r2[3],float).reshape(-1,3)*[.1,.1,.01];w2=np.array(r2[4][3])/20;S3=I.S(np.c_[g2[:,:2],np.zeros(len(g2))])
            for a in np.nonzero(dy>.08)[0]:
                if np.abs(g2[:,:2]-h[a,:2]).sum(1).min()>90: continue
                d,u,_=I.proj(g2[:,:2],h[a,:2]);h2=float(np.interp(u,S3,g2[:,2]))
                if 0<u<S3[-1] and d<hw+float(np.interp(u,S3,w2))+.3 and y[a]-1.6<h2<y[a]+5.5 and abs(h2-y[a])>.08 and abs(h2-y[a])>abs(h2-h[a,2])-.02: hx.append(z_);break
        if hx: return None,f'坡尾往前調平會撞到並排的橋面 {hx}'
        K=np.nonzero((dy>.03)&(S_>v[i]-1))[0]
        if len(K)>1: out.void.append(LineString(h[K,:2][y[K]<4.9] if (y[K]<4.9).sum()>1 else h[K[:2],:2]).buffer(hw+.35,cap_style=2))
        h[:,2]=y;H[:,2]=np.interp(v,S_,y);lower=(S_,dy)
    else: lower=None
    # 滑進去的長度：橫移量×14，至少 30 m；由分開處 tip 往街道方向
    D=max(30.,14.*max(lat[i],2.))
    D=min(D,lim-st)
    if o.get('eased')==1: D=min(float(L[0,0]-st),lim-st)
    if D<(max(16.,6*lat[i]) if o.get('eased')!=1 else 10.): return None,f'離路口只剩 {D:.0f} m'
    v2=np.arange(0,D+.01,1.);sl=float(np.clip((lat[min(i+6,len(lat)-1)]-lat[i])/max(abs(L[min(i+6,len(L)-1),0]-L[i,0]),1),0,.35))      # 分開處的斜率，曲線要順接
    x=v2/D;y0=lat[i];Y=y0*(1-ss(x))-sl*D*(x*(1-x)**2)      # 端點斜率 -sl → 0
    U=st+v2;Y=np.maximum(Y if o.get('eased')!=1 else np.interp(U,L[:i+1,0][::-1],lat[:i+1][::-1]),0)      # 順弧過的直接沿用匝道線形
    cen=np.array([ch.pt(a,tg(a)+(b+off*sg)*sg) for a,b in zip(U,Y)])      # 匝道車道組中心
    ln=lambda q,i0=0:np.array([ch.pt(a,tg(a)+(b+off*sg+q*sg*sg)*sg) for a,b in zip(U[i0:],Y[i0:])])
    lane_out=Y+half*(np.hypot(1,np.gradient(Y,U)) if o.get('eased')==1 else 1);ed_=np.array([edgo(a) for a in U]);jn=np.nonzero(lane_out<=ed_+.02)[0];jn=int(jn[0]) if len(jn) else len(U)-1
    # 標線
    oline=np.array([ch.pt(a,tg(a)+off+max(b,c)*sg) for a,b,c in zip(U[:jn+1],lane_out,ed_)]);out.line(oline,.15,None,0 if outer else 1)
    for q in range(1,n):      # 多車道匝道自己的車道線
        z=Y+half-q*lw;K=z>ed_+.3
        if K.any(): out.line(np.array([ch.pt(a,tg(a)+off+b*sg) for a,b in zip(U[K],z[K])]),.12,(4.,6.))
    dl=np.array([ch.pt(a,edge(a)) for a in U[:jn+1]]);out.line(dl,.20,(2.,2.))      # 穿越虛線
    # 槽化區：匝道內側車道線和街道邊線之間，由分開處往回到淨距 3 m 或橋面離地
    a_=[];b_=[]
    for q in range(i,len(H)):
        if gap[q]>3.2 or H[q,2]>.5: break
        a_.append(ch.pt(L[q,0],edge(L[q,0])));b_.append(ch.pt(L[q,0],tg(L[q,0])+off+(lat[q]-half)*sg))
    if len(a_)>4: out.hatch(np.array(a_),np.array(b_),-1);out.fill.append(Polygon(np.vstack([a_,b_[::-1]])).buffer(.5))
    # 街道原本的邊線裁掉：每 6 m 一塊四邊形
    for q in range(0,jn,6):
        z=min(q+6,jn);j_=ch.at((U[q]+U[z])/2)[0];w1=.32;c=[ch.pt(U[q],edge(U[q])-w1*sg),ch.pt(U[z],edge(U[z])-w1*sg),ch.pt(U[z],curb(U[z])+.3*sg),ch.pt(U[q],curb(U[q])+.3*sg)];P=orient(Polygon(c),1);out.cut.setdefault(j_,[]).append([round(float(a),3) for w in list(P.exterior.coords)[:-1] for a in w])
        if z>=jn: break
    # 補路面：接頭範圍內匝道車道外緣再多 0.7 m；中央型另外要清掉中央島
    out.fill.append(Polygon(np.vstack([[ch.pt(a,tg(a)+off+(b+.7)*sg) for a,b in zip(U[:jn+1],lane_out)],[ch.pt(a,curb(a)-.6*sg) for a in U[:jn+1]][::-1]])).buffer(.05))
    # 橋面在分開處收尾
    c=np.r_[[H[i]],h[S_>v[i]+1.]];keep=int((S_>v[i]+1.).sum());N=len(h);x4=r[4]
    fz=lambda z:(z[-keep-1:] if k==0 else z[:keep+1]) if isinstance(z,(str,list)) and len(z)==N else ([fz(q) if isinstance(q,(str,list)) else q for q in z] if isinstance(z,list) else z)
    cutl=float(v[i]);r[3]=I.pts(c if k==0 else c[::-1]);dn=N-keep-1;r[4]=[x4[0],[[max(0,a-dn) if k==0 else min(a,keep),max(0,b-dn) if k==0 else min(b,keep)] for a,b in x4[1]],x4[2],*[fz(z) for z in x4[3:]]]
    if k==0 and str(o['rib']) in M.get('paintJoins',{}): M['paintJoins'][str(o['rib'])]=[[max(0,a-cutl),b-cutl,*z] for a,b,*z in M['paintJoins'][str(o['rib'])] if b>cutl]
    # 路網線跟著新中心走
    PL=np.vstack([cen[::-1],H[i:,:2]]);nm_=r[1]
    for e in M['edges']:
        if not e or e[2] not in 'JKRQ' or e[3]!=nm_: continue
        q=np.array(e[7],float).reshape(-1,3)/10;ch_=False
        if lower:
            for z in range(len(q)):
                dd,u,_=I.proj(h[:,:2],q[z,:2])
                if dd<4 and abs(q[z,2]-np.interp(u,S_,h[:,2]+lower[1]))<1.2: q[z,2]=max(q[z,2]-float(np.interp(u,*lower)),0);ch_=True
        d=np.hypot(*(q[:,None,:2]-cen[None,::3]).transpose(2,0,1)).min(1) if len(q) else [];hit=np.nonzero(d<8)[0]
        for z in hit:
            if z in(0,len(q)-1): continue
            _,u,_=I.proj(PL,q[z,:2]);q[z,:2]=I.at(np.c_[PL,np.zeros(len(PL))],u)[:2]
        if len(hit) or ch_: e[7]=[int(round(a*10)) for w in q for a in w]
    out.clr.append(Polygon(np.vstack([oline,dl[::-1]])).buffer(1.2));out.rec.append(dict(ty=nm,name=o['name'],to=o['to'],k=k,at=[round(float(a),1) for a in c[0][:2]],end=[round(float(a),1) for a in cen[-1]],D=round(float(D)),low=round(float(lower[1].max()),1) if lower else 0,lanes=[n,len(la)],rib=o['rib']))
    for q in M['land']:
        if q['n']==o['name'] and q['k']==k and math.dist(q['q'],o['at'])<2: q['q']=[round(float(a),1) for a in c[0][:2]];q['j']=nm
    return nm,''
def through(M,E,o,out,log):
    """路口直行：橋面口到路口對面車道起點之間畫虛線導引線"""
    r=M['rib'][o['rib']];k=o['k'];g=np.array(r[3],float).reshape(-1,3)*[.1,.1,.01];p,t=C.end(g[:,:2],k);u_=t if k else -t;ed=M['edges'];ch=Chain(M,E,o['edge'],u_,60,60);s0,o0=ch.loc(p)
    ix=next(z for z,x in enumerate(ch.seg) if x[0]==o['edge']);a=ch.b[ix];j,rv=ch.seg[ix];e=ed[j];ta=(e[6] if rv else e[5])/10;S1=max(a[0]+ta,s0+4)      # 對面街道標線的起點
    if S1-s0>75: return None,'離對面車道太遠'
    n=o['nr'];lw=3.6 if n==2 and r[0]=='R' else 3.5;sgn=1 if k else -1      # 換到 u_ 座標
    A=[x*sgn for x in [z+C.rib_off(r,k) for z in C.rlanes(r,k)]];w=C.lanes(e);B=sorted((-x if rv else x) for x,d in w if ((d<0)==rv)!=(k==0));A=sorted(o0+x for x in A)
    D=S1-s0;sh=min((float(np.mean([B[c+x]-A[a_+x] for x in range(min(len(A),len(B)))])) for a_ in range(max(1,len(A)-len(B)+1)) for c in range(max(1,len(B)-len(A)+1))),key=abs)
    if abs(sh)>max(D/3.3,1.2): return None,f'橫移 {sh:.1f} m、只有 {D:.0f} m 可用'
    # 對到哪幾條
    b=min(((abs(np.mean([B[c+x]-A[a_+x] for x in range(min(len(A),len(B)))])),a_,c) for a_ in range(max(1,len(A)-len(B)+1)) for c in range(max(1,len(B)-len(A)+1))));nn=min(len(A),len(B));P=A[b[1]:b[1]+nn];Q=B[b[2]:b[2]+nn];lq=(Q[1]-Q[0]) if nn>1 else (B[1]-B[0] if len(B)>1 else 3.3)
    x=np.linspace(0,1,max(4,int(D/1.5)));U=s0+D*x
    for z in range(nn+1):
        a0=(P[z]-lw/2) if z<nn else P[-1]+lw/2;b0=(Q[z]-lq/2) if z<nn else Q[-1]+lq/2;out.line(np.array([ch.pt(v_,a0+(b0-a0)*f) for v_,f in zip(U,ss(x))]),.12,(1.,1.5))
    out.clr.append(Polygon(np.vstack([[ch.pt(v_,P[0]-lw/2+(Q[0]-P[0])*f) for v_,f in zip(U,ss(x))],[ch.pt(v_,P[-1]+lw/2+(Q[-1]-P[-1])*f) for v_,f in zip(U,ss(x))][::-1]])).buffer(-.2))
    out.fill.append(out.clr[-1].buffer(.4));out.rec.append(dict(ty='路口直行',name=o['name'],to=o['to'],k=k,at=o['at'],end=[round(float(a),1) for a in ch.pt(S1+.5,float(np.mean(Q)))],D=round(float(D)),sh=round(sh,2),lanes=[n,len(B)],rib=o['rib']))
    for q in M['land']:
        if q['n']==o['name'] and q['k']==k and math.dist(q['q'],o['at'])<2: q['j']='路口直行'
    return '路口直行',''
def bez(p,u,q,v,f=.4,n=40):
    """p 往 u 出發、到 q 時方向為 v 的三次曲線"""
    L=np.hypot(*(q-p))*f;t=np.linspace(0,1,n)[:,None];a,b=p+u*L,q-v*L;return (1-t)**3*p+3*t*(1-t)**2*a+3*t*t*(1-t)*b+t**3*q
def rmin(P):
    d=np.diff(P,axis=0);h=np.unwrap(np.arctan2(d[:,1],d[:,0]));l=np.hypot(*d.T);return float(1/max((np.abs(np.diff(h))/np.maximum((l[1:]+l[:-1])/2,1e-6)).max(),1e-6))
def untangle(M,log,wipe):
    """同一條路進、出兩向橋面在落地處左右交叉（都已貼地）：後落地的那一端往回收到兩塊橋面分開"""
    N=M['names'];Z=[]
    for i,r in enumerate(M['rib']):
        if r[0] in 'JKR' and len(r[4])>3: g=np.array(r[3],float).reshape(-1,3)*[.1,.1,.01];Z.append((i,r,g,np.array(r[4][3])/20))
    for i,r,g,w in Z:
        for k in(0,1):
            h,wh=(g,w) if k==0 else (g[::-1],w[::-1])
            if h[0,2]>.05: continue
            S_=I.S(np.c_[h[:,:2],np.zeros(len(h))])
            for j,r2,g2,w2 in Z:
                if j==i or r2[1]!=r[1] or r2[0]!=r[0] or g2[-(1-k),2]>.05 or np.hypot(*(g2[-(1-k),:2]-h[0,:2]))>25: continue
                e2=g2[-(1-k),:2];d0,u0,_=I.proj(g2[:,:2],h[0,:2])
                if d0>w2[0]*.6 or np.hypot(*(e2-h[0,:2]))<6: continue      # 這一端壓在對向橋面上，而且比對向伸得深
                S2=I.S(np.c_[g2[:,:2],np.zeros(len(g2))]);c=None
                for a in range(len(h)):
                    if S_[a]>45 or h[a,2]>.3: break
                    d,u,_=I.proj(g2[:,:2],h[a,:2])
                    if d>wh[a]+float(np.interp(u,S2,w2))+.6: c=a;break
                if not c: continue
                L=len(g);x4=r[4];cut=lambda q:(q[c:] if k==0 else q[:L-c]) if isinstance(q,(str,list)) and len(q)==L else ([cut(a) if isinstance(a,(str,list)) else a for a in q] if isinstance(q,list) else q)
                wipe.append(LineString(h[:c+1,:2]).buffer(12));q0=h[0,:2].copy();r[3]=I.pts(g[c:] if k==0 else g[:L-c]);r[4]=[x4[0],[[max(0,a-c) if k==0 else min(a,L-c-1),max(0,b-c) if k==0 else min(b,L-c-1)] for a,b in x4[1]],x4[2],*[cut(q) for q in x4[3:]]]
                if k==0 and str(i) in M.get('paintJoins',{}): M['paintJoins'][str(i)]=[[max(0,a-S_[c]),b-S_[c],*q] for a,b,*q in M['paintJoins'][str(i)] if b>S_[c]]
                for q in M['land']:
                    if q['n']==N[r[1]] and q['k']==k and math.dist(q['q'],q0)<2: q['q']=[round(float(a),1) for a in h[c,:2]]
                log('  兩向橋面交叉，收回',N[r[1]],'出' if k else '入',f'{S_[c]:.0f} m');break
def same(M,o):
    """落地點就在同向街道的路面上（例如單行道的一側分出）：回傳那條邊"""
    r=M['rib'][o['rib']];k=o['k'];p,t=C.end(np.array(r[3],float).reshape(-1,3)[:,:2]/10,k);b=None
    for i,e in enumerate(M['edges']):
        if not e or e[2] not in 'ABCDE' or len(e[7])<6 or C.fld(e,4): continue
        g=C.pts(e);d,u,_=I.proj(g,p)
        if d>I.wid(e)/2 or not 1<u<I.eline(e).length-1: continue
        D=I.dir_(np.c_[g,np.zeros(len(g))],u)[:2];co=float(D@t)/np.hypot(*D)
        if abs(co)>.9 and any(z==(1 if co>0 else -1) for _,z in C.lanes(e)) and (b is None or d<b[0]): b=(d,i)
    return b and b[1]
def bend(M,E,o,out,log,turn=False):
    """路口彎接／路口轉入：橋面口 → 前方路口另一側某段街道的車道，逐條曲線對接"""
    r=M['rib'][o['rib']];k=o['k'];g=np.array(r[3],float).reshape(-1,3)*[.1,.1,.01];p,t=C.end(g[:,:2],k);u_=t if k else -t;ed=M['edges'];N=M['names'];n=o['nr'];lw=3.6 if n==2 and r[0]=='R' else 3.5
    sgn=1 if k else -1;A=sorted(x*sgn for x in [z+C.rib_off(r,k) for z in C.rlanes(r,k)]);best=None      # 橋面車道：u_ 右向
    for i,e in enumerate(ed):
        if not e or e[2] not in 'ABCDE' or len(e[7])<6 or C.fld(e,4): continue
        G=C.pts(e)
        if np.abs(G-p).sum(1).min()>400: continue
        for z in(0,1):
            h=G if z==0 else G[::-1];Z=I.S(np.c_[h,np.zeros(len(h))])
            if np.hypot(*(h[0]-p))>95 or Z[-1]<12: continue
            for dp in((0,) if turn else (0,8,16,24)):
             it=(e[5] if z==0 else e[6])/10+.5+dp
             if dp==0: it=min(it,Z[-1]-6)
             elif it>Z[-1]-(e[6] if z==0 else e[5])/10-6: continue
             H=np.c_[h,np.zeros(len(h))];q=I.at(H,it)[:2];v=I.dir_(H,it)[:2];v=v/np.hypot(*v);f=float((q-p)@u_);dd=float(np.hypot(*(q-p)));co=float(v@u_)
             if f<4 or dd>95 or (co<.6 if not turn else abs(co)>.6): continue
             B=sorted((x if z==0 else -x) for x,d in C.lanes(e) if (d if z==0 else -d)==(1 if k else -1))      # v 右向；行進方向＝v（出口）或 -v（入口）
             if not B: continue
             m=min(n,len(B))
             for a in range(n-m+1):
                 for c in range(len(B)-m+1):
                     if turn and not(c==0 if B[0]>0 else c==len(B)-m) : continue      # 轉入用最靠路中央的車道
                     Pc=[bez(p+nr(u_)*x,u_,q+nr(v)*y,v) for x,y in zip(A[a:a+m],B[c:c+m])];mv=float(np.mean([abs((w[-1]-w[0])@nr(u_+v)/np.hypot(*(u_+v))) for w in Pc]));ra=min(rmin(w) for w in Pc)
                     if turn:
                         lf=float((q-p)@nr(u_));tl=(lf<0) if k else (lf>0)      # 左轉：入口匝道的車由右前方（u_ 座標）來
                         if ra<10 or dd>60 or not tl: continue
                     elif ra<(14 if dd<45 else 60) or mv/dd>.42: continue
                     cost=mv+.12*dd+.1*dp+(0 if N[e[3]]==o['to'] else 1)-1.5*m
                     if best is None or cost<best[0]: best=(cost,i,z,q,v,A[a:a+m],B[c:c+m],Pc,mv,dd,h[0],it-dp,it)
    if best is None: return None,'路口對面沒有接得上的車道'
    _,i,z,q,v,P,Q,Pc,mv,dd,hn,i0,i1=best;m=len(P);lb=abs(Q[1]-Q[0]) if m>1 else 3.3;ty='路口轉入' if turn else '路口彎接'
    L=[bez(p+nr(u_)*x,u_,q+nr(v)*y,v,n=max(24,int(dd))) for x,y in zip([P[0]-lw/2,*[x+lw/2 for x in P]],[Q[0]-lb/2,*[y+lb/2 for y in Q]])]
    if i1>i0+1:      # 街道標線讓開
        G=C.pts(ed[i]);h=G if z==0 else G[::-1];H=np.c_[h,np.zeros(len(h))];at=lambda u,x:I.at(H,u)[:2]+nr((lambda d:d/np.hypot(*d))(I.dir_(H,u)[:2]))*x;x0,x1=Q[0]-lb/2-.2,Q[-1]+lb/2+.2
        for a in np.arange(i0-.6,i1-.1,6.):
            b=min(a+6,i1);out.cut.setdefault(i,[]).append([round(float(c),3) for w in list(orient(Polygon([at(a,x0),at(b,x0),at(b,x1),at(a,x1)]),1).exterior.coords)[:-1] for c in w])
    out.wipe.append(shapely.MultiPoint(np.array([p+u_*.8,hn])).convex_hull.buffer(24 if dd>48 else 11).difference(Polygon([p-u_*60-nr(u_)*40,p-u_*60+nr(u_)*40,p+u_*.3+nr(u_)*40,p+u_*.3-nr(u_)*40])))      # 舊的箭頭、停止線一起清掉
    far=dd>48;cut=max(0,float((hn-p)@u_)-14) if far else 0      # 離路口還遠：路口前是一般車道（實線邊線、車道線），進路口才是導引線
    for a,w in enumerate(L):
        S_=I.S(np.c_[w,np.zeros(len(w))])
        if cut>3:
            x=w[S_<=cut];len(x)>1 and out.line(x,.15,None if a in(0,m) else (4.,6.),1 if a==(0 if k else m) else 0);w=w[S_>=cut]
        if len(w)>1: out.line(w,.12,(1.,1.5))
    F=Polygon(np.vstack([L[0],L[-1][::-1]])).buffer(0);out.clr.append(F.buffer(-.2));out.fill.append(F.buffer(.5))
    if k:      # 出口：進路口前的停止線
        a=[w[min(int(np.searchsorted(I.S(np.c_[w,np.zeros(len(w))]),max(cut,.6))),len(w)-1)] for w in(L[0],L[-1])];out.line(np.array(a),.40)
    if far:      # 路網線接到路口，車流不再先切到外側車道
        nd=ed[i][0] if z==0 else ed[i][1];x=np.mean(Pc,axis=0)
        for e in ed:
            if e and e[2]==r[0] and e[3]==r[1]:
                w=np.reshape(e[7],(-1,3)).astype(float);a=-1 if k else 0
                near=np.nonzero(np.hypot(*(w[:,:2]/10-p).T)<6)[0]
                if not len(near) or len(w)-near[-1]>12 and near[0]>12: continue
                x3=[[*(b*10),0.] for b in x[2:-8]]+[[*M['nodes'][nd][:2],0.]]
                w=np.vstack([w[:near[0]+1],x3]) if k else np.vstack([x3[::-1],w[near[-1]:]]);e[7]=[int(round(b)) for c in w for b in c];e[1 if k else 0]=nd;break
    out.rec.append(dict(ty=ty,name=o['name'],to=N[ed[i][3]],k=k,at=o['at'],end=[round(float(b),1) for b in np.mean([w[-1] for w in Pc],axis=0)],D=round(dd),sh=round(mv,2),lanes=[n,len(Q)],rib=o['rib'],lane=[[[round(float(b),2) for b in w[0]],[round(float(b),2) for b in w[-1]]] for w in Pc]))
    for a in M['land']:
        if a['n']==o['name'] and a['k']==k and math.dist(a['q'],o['at'])<2: a['j']=ty
    return ty,''
def flare(M,E,o,out,log):
    """端對端：匝道端正對街道起點、中心對齊、車道數不同 → 對稱漸寬"""
    r=M['rib'][o['rib']];k=o['k'];g=np.array(r[3],float).reshape(-1,3)*[.1,.1,.01];p,t=C.end(g[:,:2],k);u_=t if k else -t;n=o['nr']
    for i,e in enumerate(M['edges']):
        if not e or e[2] not in 'ABCDE' or len(e[7])<6 or not C.fld(e,10): continue
        G=C.pts(e);h=G if k else G[::-1]
        if np.hypot(*(h[0]-p))>2.5: continue
        H=np.c_[h,np.zeros(len(h))];S_=I.S(H);v=I.dir_(H,1.)[:2];v/=np.hypot(*v);B=sorted((x if k else -x) for x,_ in C.lanes(e))
        if v@u_<.97 or abs(np.mean(B)-float((p-h[0])@nr(v)))>.6 or S_[-1]<34: continue
        D=min(30.,S_[-1]-8);U=np.linspace(0,D,24);w0=n*3.5/2;w1=I.wid(e)/2-EDG;at=lambda u,x:I.at(H,u)[:2]+nr((lambda d:d/np.hypot(*d))(I.dir_(H,u)[:2]))*x
        X=[np.array([at(u,sd*(w0+(w1-w0)*f)) for u,f in zip(U,ss(U/D))]) for sd in(-1,1)];[out.line(x,.15) for x in X];hw=I.wid(e)/2+.2
        for a in np.arange(0,D-.1,6.):
            b=min(a+6,D);out.cut.setdefault(i,[]).append([round(float(c),3) for q in list(orient(Polygon([at(a,-hw),at(b,-hw),at(b,hw),at(a,hw)]),1).exterior.coords)[:-1] for c in q])
        F=Polygon(np.vstack([X[0],X[1][::-1]])).buffer(0);out.clr.append(F.buffer(.4));out.fill.append(F.buffer(.4));A=[z+C.rib_off(r,k) for z in C.rlanes(r,k)];c0=[p+nr(t)*x for x in A]
        out.rec.append(dict(ty='端對端',name=o['name'],to=M['names'][e[3]],k=k,at=o['at'],end=[round(float(c),1) for c in at(D,float(np.mean(B)))],D=round(D),lanes=[n,len(B)],rib=o['rib'],lane=[[[round(float(c),2) for c in min(c0,key=lambda q:np.hypot(*(q-at(D,b))))],[round(float(c),2) for c in at(D,b)]] for b in B]))
        return '端對端',''
    return None,'不是正對街道'
def stop(M,E,o,out,log):
    """路口停止：出口匝道到丁字路口"""
    r=M['rib'][o['rib']];k=o['k']
    if not k: return None,'入口'
    g=np.array(r[3],float).reshape(-1,3)*[.1,.1,.01];p,t=C.end(g[:,:2],k);w=r[4][3][-1]/20-.9;n=nr(t);ed=M['edges'];f=0.
    # 前方橫向街道的路緣前才是停止線；橋面口到那裡補一般車道線
    for e in ed:
        if e and e[2] in 'ABCDE' and len(e[7])>5 and not C.fld(e,4):
            G=C.pts(e)
            for h in(G,G[::-1]):
                d=h[0]-p;v=h[1]-h[0];v=v/max(np.hypot(*v),1e-9);x=float(d@t)
                if abs(v@t)<.6 and 3<x<30 and abs(float(d@n))<9: f=max(f,x-I.wid(e)/2-1.5)
    q=p+t*f;off=[z+C.rib_off(r,k) for z in C.rlanes(r,k)];out.line(np.array([q-n*w,q+n*w]),.40)
    if f>1:
        for i_,x in enumerate([-w,*[(a+b)/2 for a,b in zip(off,off[1:])],w]): out.line(np.array([p+n*x,p+t*f+n*x]),.15 if abs(x)==w else .12,None if abs(x)==w else (4.,6.))
        out.fill.append(Polygon([p-n*(w+.6),p+t*(f+.5)-n*(w+.6),p+t*(f+.5)+n*(w+.6),p+n*(w+.6)]))
    out.wipe.append(LineString([p-t*2,p+t*(f+4)]).buffer(w+1))
    # 和匝道疊在一起、同方向的街道標線讓開（標線只留匝道自己的）
    sf=I.S(np.c_[g[:,:2],np.zeros(len(g))])
    for i,e in enumerate(ed):
        if not e or e[2] not in 'ABCDE' or len(e[7])<6 or C.fld(e,4): continue
        G=C.pts(e)
        if np.hypot(*(G-p).T).min()>60: continue
        H=np.c_[G,np.zeros(len(G))];Z=I.S(H);hw=I.wid(e)/2+.3
        for a in np.arange(0,Z[-1]-.1,4.):
            z=min(a+4,Z[-1]);c=I.at(H,(a+z)/2)[:2];D=I.dir_(H,(a+z)/2)[:2];D=D/np.hypot(*D);d,u,_=I.proj(np.vstack([g[:,:2],p+t*(f+3)]),c)
            if d>w+hw-1 or abs(D@t)<.75 or np.hypot(*(c-p))>70: continue
            at=lambda u,x:I.at(H,u)[:2]+nr((lambda d:d/np.hypot(*d))(I.dir_(H,u)[:2]))*x;out.cut.setdefault(i,[]).append([round(float(v),3) for m in list(orient(Polygon([at(a,-hw),at(z,-hw),at(z,hw),at(a,hw)]),1).exterior.coords)[:-1] for v in m])
    out.rec.append(dict(ty='路口停止',name=o['name'],to=o['to'],k=k,at=o['at'],end=o['at'],D=0,lanes=[o['nr'],0],rib=o['rib']));return '路口停止',''
def taper(M,E,o,out,log,sw=False):
    """街道漸變：o 是 check_lanealign 的街道一筆（e＝兩段邊、node）"""
    ed=M['edges'];i,j=o['e'];wd=lambda a:max(abs(x) for x,_ in C.lanes(ed[a]));i,j=(i,j) if (wd(i)<=wd(j))!=sw else (j,i);nw,wi=ed[i],ed[j];nd=o['node']      # nw 窄、wi 寬
    g=C.pts(wi);d=(g[1]-g[0]) if wi[0]==nd else (g[-2]-g[-1]);ch=Chain(M,E,j,d/np.hypot(*d),4,4);ix=next(z for z,x in enumerate(ch.seg) if x[0]==j);a,b=ch.b[ix];rw=ch.seg[ix][1]
    gn=C.pts(nw);rn=nw[0]==nd;pn=gn[0] if rn else gn[-1];tn=(gn[0]-gn[1]) if rn else (gn[-1]-gn[-2]);tn=tn/np.hypot(*tn);p0=ch.pt(a+.01,0);t0=ch.pt(a+1,0)-p0;t0/=np.hypot(*t0);sh=float((pn-p0)@nr(t0))
    LN=[(-x if rn else x,-z if rn else z) for x,z in C.lanes(nw)];LW=[(-x if rw else x,-z if rw else z) for x,z in C.lanes(wi)];tb=(wi[5] if rw else wi[6])/10;ta=(wi[6] if rw else wi[5])/10;end=b-a-tb-10
    W=min(max(12*o['err'],24.),70.,end)
    if W<max(14,3*o['err']) and not sw and o['err']<2.5: return taper(M,E,o,out,log,True)      # 寬的那段太短、差得不多：改在窄的那段裡移
    if W<max(14,3*o['err']): return None,f'寬的那段只有 {end:.0f} m 可用'
    u=np.linspace(0,W,int(W/1.5)+2);f=ss(u/W);U=a+u;lane=[];cor=[]
    P=lambda x,y:np.array([ch.pt(v,x+(y-x)*k) for v,k in zip(U,f)])
    for dr in(1,-1):
        A=sorted([x+sh for x,z in LN if z==dr],key=lambda x:x*dr);B=sorted([x for x,z in LW if z==dr],key=lambda x:x*dr);n=min(len(A),len(B))
        if not n: continue
        # 高架也落在這裡：內側車道給高架，平面道只留外側，兩組車道才不會交叉
        up=max((r_['lanes'][0] for r_ in out.rec if r_['ty'] in('路口直行','中併','中分') and math.dist(r_['end'],p0)<50 and ch.loc(r_['end'])[1]*dr>0),default=0);n=max(1,min(n,len(A)-up)) if up else n;A,B=A[-n:],B[-n:];wa=min([abs(y-x) for x,y in zip(A,A[1:])]+[3.4]);wb=min([abs(y-x) for x,y in zip(B,B[1:])]+[3.4])
        for q in range(n-1):
            if abs(A[q+1]-A[q])<4.6 and abs(B[q+1]-B[q])<4.6: out.line(P((A[q]+A[q+1])/2,(B[q]+B[q+1])/2),.12,(4.,6.))
        out.line(P(A[-1]+dr*wa/2,B[-1]+dr*wb/2),.15);out.line(P(A[0]-dr*(wa/2-.05),B[0]-dr*(wb/2-.05)),.12,(4.,6.) if up else None,0 if up else 1);cor.append(Polygon(np.vstack([P(A[0]-dr*(wa/2+.25),B[0]-dr*(wb/2+.25)),P(A[-1]+dr*(wa/2+.3),B[-1]+dr*(wb/2+.3))[::-1]])))
        # 往窄的那段走、車道變少：在要結束的內側車道畫縮減箭頭（指向外側），漸變起點前每 35 m 一組
        if dr==-1 and not up and not sw:
            for x in sorted([x for x,z in LW if z==dr],key=lambda x:x*dr)[:-n]:
                for q in range(lane_drop.N):
                    v=a+W+lane_drop.FIRST+q*lane_drop.GAP
                    if v>b-tb-14: break
                    c=ch.pt(v,x);t=ch.pt(v-1,x)-ch.pt(v+1,x);out.drop.append([round(float(c[0])*100),round(float(c[1])*100),round(math.atan2(t[1],t[0])*1000),54,0])
        lane+=[[[round(float(v),2) for v in ch.pt(a+.01,x)],[round(float(v),2) for v in ch.pt(a+W,y)]] for x,y in zip(A,B)]
    w=I.wid(wi)/2+.3
    for q in np.arange(ta if ta<W else 0,W,8.):
        z=min(q+8,W);c=[ch.pt(a+q,-w),ch.pt(a+z,-w),ch.pt(a+z,w),ch.pt(a+q,w)];out.cut.setdefault(j,[]).append([round(float(v),3) for p in list(orient(Polygon(c),1).exterior.coords)[:-1] for v in p])
    out.fill+=[c.buffer(0) for c in cor];out.clr+=[c.buffer(0) for c in cor];out.rec.append(dict(ty='街道漸變',name=o['name'],to=o['to'],k=0,at=o['at'],end=lane[0][1],D=round(W),node=nd,lane=lane,e=[i,j],rib=-1,lanes=o['lanes']));return '街道漸變',''
def flush(M,out,log):
    """路面、人行道、分隔島、舊標線、路邊物件一起更新"""
    if not out.rec: return
    U=unary_union([p.buffer(0) for p in out.fill]);TL=M['tl'];bx,bz=M['b'][:2];RP=[I.poly(q).buffer(0) for a in M['road'] for q in a[2]];T=shapely.STRtree(RP);TX={(a[0],a[1]):a for a in M['road']};r0=M['road'][0][2][0][0];cc=sum(r0[i]*r0[(i+3)%len(r0)]-r0[(i+2)%len(r0)]*r0[i+1] for i in range(0,len(r0),2))>0
    for p in getattr(U,'geoms',[U]):
        x0,z0,x1,z1=p.bounds
        for i in range(int((x0-bx)//TL),int((x1-bx)//TL)+1):
            for j in range(int((z0-bz)//TL),int((z1-bz)//TL)+1):
                d=p.intersection(box(bx+i*TL,bz+j*TL,bx+(i+1)*TL,bz+(j+1)*TL)).difference(unary_union([RP[k] for k in T.query(p)]).buffer(-.02))
                for q in getattr(d,'geoms',[d]):
                    if q.geom_type!='Polygon' or q.area<.08: continue
                    if (i,j) not in TX: TX[(i,j)]=[i,j,[]];M['road'].append(TX[(i,j)])
                    TX[(i,j)][2].append(I.rings(orient(q,1 if cc else -1),cc))
    U0=U;U=unary_union([U,*[p.buffer(0) for p in out.void]])
    for t in M['walk']:
        if not box(bx+t[0]*TL,bz+t[1]*TL,bx+(t[0]+1)*TL,bz+(t[1]+1)*TL).intersects(U): continue
        o=[]
        for q in t[2]:
            g=I.poly(q).buffer(0)
            if not g.intersects(U): o.append(q);continue
            d=g.difference(U).buffer(-.2).buffer(.2);r0=q[0];c1=sum(r0[i]*r0[(i+3)%len(r0)]-r0[(i+2)%len(r0)]*r0[i+1] for i in range(0,len(r0),2))>0;o+=[I.rings(orient(p,1 if c1 else -1),c1) for p in getattr(d,'geoms',[d]) if p.geom_type=='Polygon' and p.area>.8]
        t[2]=o
    M['walk']=[t for t in M['walk'] if t[2]];o=[]
    for t,rs in M['med']:
        g=I.poly(rs).buffer(0)
        if not g.intersects(U): o.append([t,rs]);continue
        d=g.difference(U.buffer(.35)).buffer(-.25).buffer(.25);o+=[[t,[[I.I10(v) for p in list(r.coords)[:-1] for v in p] for r in(p_.exterior,*p_.interiors)]] for p_ in getattr(d,'geoms',[d]) if p_.geom_type=='Polygon' and p_.area>min(35,g.area*.5)]
    M['med']=o;Z=U.buffer(1.2);cn={}
    for key,k_ in(('trees',4),('lamps',4),('stops',3),('scoot',3),('park',5)):
        a=np.array(M[key]).reshape(-1,k_);b=shapely.contains_xy(Z if key!='trees' else U.buffer(2.6),a[:,0]/10,a[:,1]/10);M[key]=[int(v) for v in a[~b].ravel()];cn[key]=int(b.sum())
    K=unary_union(out.clr);Kn=unary_union(out.con);Kw=unary_union(out.wipe+[Point(0,0).buffer(.01)]);Ky=unary_union([Point(r['at']).buffer(45) for r in out.rec if r['ty'][:2]!='路口']+[Point(0,0).buffer(.01)])
    old=lambda m:K.contains(Point(m[0]/100,m[1]/100)) or Kw.contains(Point(m[0]/100,m[1]/100)) or m[5]==-1 and m[4]<=20 and Kn.contains(Point(m[0]/100,m[1]/100)) or m[5]==52 and Ky.contains(Point(m[0]/100,m[1]/100))
    a=len(M['mouth']);M['mouth']=[m for m in M['mouth'] if not old(m)];log('  清掉舊標線',a-len(M['mouth']));M['mouth']+=out.mk
    pc=M.setdefault('paintCuts',{})
    for j,L in out.cut.items():
        for a,q in enumerate(L): pc.setdefault(str(j),{})[f'J{a}']=q
    M['joint']=out.rec;log('  補路面',round(U0.area),'㎡；讓開',cn)
def portals(M):
    """隧道一端只接一條街道、車道數不同的節點"""
    nd={}
    for i,e in enumerate(M['edges']):
        if e and e[2] in 'ABCDET' and e[0]!=e[1] and len(e[7])>5:
            for v in e[:2]: nd.setdefault(v,[]).append((i,e))
    for n,Q in nd.items():
        if len(Q)==2 and sum(e[2]=='T' for _,e in Q)==1 and len(C.lanes(Q[0][1]))!=len(C.lanes(Q[1][1])) and not Q[0][1][10] and not Q[1][1][10]: yield n,sorted(Q,key=lambda q:q[1][2]!='T')
def apply(M,log=print):
    wp=[];untangle(M,log,wp);retype(M,log);E=nodes(M);out=Out(M);out.wipe+=wp;L=C.run(M,log=lambda *a:None);bad=[];cnt={}
    ND=M['nodes']
    for o in L:
        if not o['kind'].startswith('落地'): continue
        # 路網節點到橋面口之間的舊標線（land_mouth 沿路網線畫的）整段清掉，由接頭重畫
        r=M['rib'][o['rib']];g=np.array(r[3],float).reshape(-1,3)[:,:2]/10;p,t=C.end(g,o['k']);u_=t if o['k'] else -t;Q=[p,p+u_*20]
        for e in M['edges']:
            if e and e[2]==r[0] and e[3]==r[1]:
                q=np.array(ND[e[1] if o['k'] else e[0]][:2],float)/10
                if math.dist(q,p)<62 and float((q-p)@u_)>-10: Q.append(q)
        out.con.append(shapely.MultiPoint(np.array(Q)).convex_hull.buffer(7))
        ty,why=None,'找不到對應街道'
        qr=next((q for q in M['land'] if q.get('_rt') and q['n']==o['name'] and q['k']==o['k'] and math.dist(q['q'],o['at'])<2),None)
        if qr:      # 依實際線形改成平行併入的：只接受側向接頭，不成立就維持原本的路口型
            i=min((i for i,e in enumerate(M['edges']) if e and e[2] in 'ABCDE' and len(e[7])>5 and M['names'][e[3]]==qr['st']),key=lambda i:I.proj(C.pts(M['edges'][i]),p)[0]);o['edge']=i;o['to']=qr['st'];qr.pop('_rt');o['rt']=1;old_=p.copy();ty,why=side(M,E,o,out,log)
            if ty: cnt[ty]=cnt.get(ty,0)+1;out.wipe.append(Point(old_).buffer(16).difference(unary_union([Point(0,0).buffer(.01),*[LineString([w[0]+(w[0]-w[1])/max(np.hypot(*(w[0]-w[1])),.1)*5,*w[:6]]).buffer(5) for z_,r2 in enumerate(M['rib']) if z_!=o['rib'] and r2[0] in 'JKRQ' for f in [np.reshape(r2[3],(-1,3))[:,:2]/10] for w in(f,f[::-1]) if len(w)>6 and math.dist(w[0],old_)<25]])))      # 原本路口型的停止線、箭頭
            else: qr['ty']='A';out.con.pop();log('    維持路口型',o['name'],o['to'],o['at'],why)
            continue
        if 'edge' not in o and (i:=same(M,o)) is not None: o['edge']=i;o['to']=M['names'][M['edges'][i][3]]
        if 'edge' in o:
            ty,why=side(M,E,o,out,log)
            if not ty: ty,w2=through(M,E,o,out,log);why=why+'；'+w2
        for fn in(flare,bend,lambda *a:bend(*a,turn=True),stop):
            if ty: break
            ty,w2=fn(M,E,o,out,log);why=why+'；'+w2
        if ty: cnt[ty]=cnt.get(ty,0)+1
        else: bad.append((o['name'],o['to'],'出' if o['k'] else '入',o['at'],o['kind'],'差',o['err'],why))
    for o in L:
        if o['kind']!='街道' or o['err']<=.6: continue
        ty,why=taper(M,E,o,out,log)
        if ty: cnt[ty]=cnt.get(ty,0)+1
        else: bad.append((o['name'],o['to'],o['at'],'街道','差',o['err'],why))
    # 單孔雙向隧道口接較寬的街道（復北地下道—大直橋）：同樣用街道漸變；雙孔隧道由 transition_portals.py 處理
    for n,Q in portals(M):
        (i,e),(j,f)=Q;ty,why=taper(M,E,dict(e=(i,j),node=n,err=5.,name=M['names'][e[3]],to=M['names'][f[3]],at=[ND[n][0]/10,ND[n][1]/10],lanes=[e[11],f[11]]),out,log)
        if ty:
            cnt['隧道口漸變']=cnt.get('隧道口漸變',0)+1
            # 洞口外約 10 m 是轉接鋪面，沒有標線：把隧道的線直接延伸出來
            g=C.pts(e);p,t=C.end(g,0 if e[0]==n else 1);t=t if e[0]!=n else -t;X=sorted(x for x,z in C.lanes(e) if x>0);Y=lambda x:np.array([p-t*11.+nr(t)*x,p+nr(t)*x])
            for d in(1,-1):
                for x,y in zip(X,X[1:]): out.line(Y(d*(x+y)/2),.12,(4.,6.))
                out.line(Y(d*(X[-1]+1.65)),.15);out.line(Y(d*(X[0]-1.65)),.12,None,1)
        else: bad.append((M['names'][e[3]],M['names'][f[3]],'隧道口',why))
    flush(M,out,log);M['drop']=out.drop;log('車道縮減標線：街道',len(out.drop),'個箭頭');lane_drop.apply(M,log);deck_joints.apply(M,log);log('車道接頭',cnt,'未處理',len(bad));[log('    ',*b) for b in bad];return M
if __name__=='__main__':
    M=json.load(open(sys.argv[1]));apply(M);[print('  ',q) for q in M.get('joint',[])];json.dump(M,open(sys.argv[2],'w'),ensure_ascii=False,separators=(',',':'))
