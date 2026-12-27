# 行人打包：venv/bin/python -I people_pack.py <people_bl 輸出目錄> <assets>
#  people.json／people.bin（兩級網格＋骨骼動畫）＋ tex/people.webp（4×2 格，每格 512²，alpha 供髮絲鏤空）
import sys,json,numpy as np
from PIL import Image,ImageFilter,ImageDraw
S,A=sys.argv[1:3];CH=[c for c in json.load(open(S+'/chars.json'))];F=20;CELL=512
R={'head':(0,0,232,232),'top':(232,0,280,256),'bottom':(232,256,280,256),'suit':(232,0,280,512),'hair':(0,232,232,140),'shoes':(0,372,128,140),'limb':(128,372,104,100),'eyes':(128,472,52,40),'brow':(180,472,52,40)}
# 正常步行一週期的關節角（度）：髖屈、膝屈、踝背屈；0＝腳跟著地
K=np.arange(0,1.0001,.1);HIP=[28,24,15,5,-5,-10,-4,13,26,31,28];KNE=[4,16,14,7,6,14,38,60,50,18,4];ANK=[0,-6,3,7,10,5,-16,-8,0,1,0]
def cyc(T,t):
    from numpy.fft import rfft
    y=np.array(T[:-1],float);n=len(y);c=rfft(y)/n;r=np.full_like(t,c[0].real)
    for k in range(1,min(5,len(c))):r=r+2*(c[k]*np.exp(2j*np.pi*k*t)).real
    return r
rx=lambda a:np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]])
ry=lambda a:np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]])
rz=lambda a:np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1]])
D=np.pi/180;b3=lambda p:np.stack([p[...,0],p[...,2],-p[...,1]],-1)
atlas=Image.new('RGBA',(CELL*4,CELL*2),(120,110,100,255));blob=bytearray();J={'F':F,'an':['walk','stand','phone','umb'],'c':[]}
def add(a):
    while len(blob)%4:blob.append(0)
    o=len(blob);blob.extend(a.tobytes());return o
for ci,C in enumerate(CH):
    m=json.load(open(f"{S}/{C['id']}.json"));z=np.load(f"{S}/{C['id']}.npz");bones=m['bones'];ix={b:i for i,b in enumerate(bones)};HD=b3(np.array(m['heads']));par=[ix.get(p,-1) for p in m['par']];nb=len(bones)
    cell=Image.new('RGBA',(CELL,CELL),(120,110,100,255));done={};out={'id':C['id'],'lod':[]}
    for lod in(0,1):
        VV,NN,UU,BB,WW,TT,ZZ=[],[],[],[],[],[],[];off=0
        yr={q['kind']:(z[f"{lod}_{q['i']}_v"][:,2].min(),z[f"{lod}_{q['i']}_v"][:,2].max()) for q in m['parts'] if q['lod']==lod}
        for p in m['parts']:
            if p['lod']!=lod:continue
            k=f"{lod}_{p['i']}";v,n,uv,t,lv,bi,bw=[z[k+s] for s in('_v','_n','_uv','_t','_lv','_b','_w')];kind=p['kind']
            if kind in('top','bottom') and {'top','bottom'}<=set(yr):
                cy=v[lv[t]][:,:,2].mean(1);tuck=any('tucked' in q[1] for q in C['parts'])
                keep=(cy>yr['bottom'][1]-.035) if (kind=='top' and tuck) else (cy<yr['top'][0]+.045) if (kind=='bottom' and not tuck) else np.ones(len(t),bool);t=t[keep]
            hd=np.zeros(len(t),bool)
            if kind=='skin':
                hw=np.zeros(len(v))
                for a in range(3):hw+=bw[:,a]*np.isin(bi[:,a],[ix['head'],ix['neck_01']])
                hd=hw[lv[t]].mean(1)>.5
                # UV 島：口腔、舌頭等看不到的紅色內面丟掉；頭部只用臉那一島
                f=np.arange(len(uv));q=np.round(uv*4096).astype(int);kk=q[:,0]*8192+q[:,1]
                def fd(i):
                    while f[i]!=i:f[i]=f[f[i]];i=f[i]
                    return i
                _,first=np.unique(kk,return_index=True);mp={kk[i]:i for i in first}
                for i in range(len(uv)):f[i]=mp[kk[i]]
                for tr in t:
                    a0=fd(tr[0]);f[fd(tr[1])]=a0;f[fd(tr[2])]=a0
                isl=np.array([fd(tr[0]) for tr in t]);sk=np.asarray(Image.open(p['tex']).convert('RGB').resize((1024,1024))).astype(float)/255;cu=uv[t].mean(1);px=sk[np.clip(((1-cu[:,1])*1023).astype(int),0,1023),np.clip((cu[:,0]*1023).astype(int),0,1023)]
                keep=np.ones(len(t),bool)
                for g in np.unique(isl):
                    m_=isl==g;c=px[m_].mean(0)
                    if c[0]-c[1]>.34:keep[m_]=False
                tw=np.zeros(len(v))
                for a in range(3):tw+=bw[:,a]*np.isin(bi[:,a],[ix[b] for b in('pelvis','spine_01','spine_02','spine_03','thigh_l','thigh_r','Root') if b in ix])
                nk=m['heads'][ix['neck_01']][2];keep&=~((tw[lv[t]].mean(1)>.45)&(v[lv[t]][:,:,2].mean(1)<nk-.045)&~hd)  # 衣服蓋住的軀幹
                t=t[keep];hd=hd[keep];isl=isl[keep]
                if hd.any():
                    ar=np.linalg.norm(np.cross(v[lv[t[:,1]]]-v[lv[t[:,0]]],v[lv[t[:,2]]]-v[lv[t[:,0]]]),axis=1);gs=np.unique(isl[hd]);mg=max(gs,key=lambda g:ar[(isl==g)&hd].sum());hd=hd&(isl==mg)
            for sub,sel in((('head',hd),('limb',~hd)) if kind=='skin' else ((kind,np.ones(len(t),bool)),)):
                tt=t[sel]
                if not len(tt):continue
                L=np.unique(tt);u=uv[L].copy()
                if (sub,p['i']) not in done:
                    lo,hi=u.min(0),u.max(0);lo,hi=np.maximum(lo-.004,0),np.minimum(hi+.004,1);x,y,w,h=R[sub if sub in R else 'top']
                    im=Image.open(p['tex']).convert('RGBA') if p['tex'] else Image.new('RGBA',(64,64),tuple(int(255*c) for c in p['col'])+(255,))
                    iw,ih=im.size
                    if kind=='skin': # 只留用到的面片，其餘填平均膚色
                        im=im.resize((2048,2048),Image.LANCZOS);iw,ih=im.size;mk=Image.new('L',im.size,0);dr=ImageDraw.Draw(mk)
                        for tr in tt:dr.polygon([(float(a0*iw),float((1-b0)*ih)) for a0,b0 in uv[tr]],fill=255)
                        mk=mk.filter(ImageFilter.MaxFilter(9));ma=np.asarray(mk)[...,None]>0;ra=np.asarray(im).copy();mean=ra[ma[...,0]].mean(0);im=Image.fromarray(np.where(ma,ra,mean).astype(np.uint8),'RGBA')
                    im=im.crop((int(lo[0]*iw),int((1-hi[1])*ih),max(int(lo[0]*iw)+2,int(hi[0]*iw)),max(int((1-hi[1])*ih)+2,int((1-lo[1])*ih)))).resize((w,h),Image.LANCZOS);a=np.asarray(im).astype(np.float32)/255
                    if kind in('hair','brow'):
                        g=C['hair'];al=a[...,3:];lum=(a[...,:3]*[.3,.6,.1]).sum(-1,keepdims=True);mm=(lum*al).sum()/max(al.sum(),1);rel=np.clip(lum/max(mm,.02),.3,2.2);al=al*(.62 if kind=='brow' else 1);c=np.array([.145,.125,.115])*abs(g)/.42 if g>0 else np.array([.66,.65,.64])*abs(g)/.62;c=c*1.7 if kind=='brow' and g>0 else c
                        a[...,:3]=np.where(al>.05,rel*c,c);a[...,3:]=np.clip(al*1.15,0,1)
                    else:
                        al=a[...,3:];bg=(a[...,:3]*al).sum((0,1))/max(al.sum(),1);a[...,:3]=a[...,:3]*al+bg*(1-al);a[...,3]=1
                    if C.get('clean') and kind=='suit': # 白 T 恤：抹掉胸前背後的圖樣
                        u8=Image.fromarray((np.clip(a[...,:3],0,1)*255).astype(np.uint8));md=np.asarray(u8.filter(ImageFilter.MedianFilter(61)).filter(ImageFilter.GaussianBlur(6))).astype(np.float32)/255
                        br=(md.min(-1)>.62)[...,None];big=np.abs(a[...,:3]-md).max(-1,keepdims=True)>.07;gr=np.asarray(Image.fromarray((big[...,0]*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))).astype(np.float32)[...,None]/255
                        a[...,:3]=np.where(br&(gr>.5),md,a[...,:3])
                    if C['tint'].get(kind):
                        lum=(a[...,:3]*[.3,.6,.1]).sum(-1,keepdims=True);a[...,:3]=np.clip(lum/max(np.percentile(lum,70),.02)*.86,0,1)
                    cell.paste(Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8),'RGBA'),(x,y));done[(sub,p['i'])]=(lo,hi,(x,y,w,h))
                lo,hi,(x,y,w,h)=done[(sub,p['i'])];q=np.clip((u-lo)/np.maximum(hi-lo,1e-6),0,1);U=np.stack([(x+1.5+q[:,0]*(w-3)),(y+1.5+(1-q[:,1])*(h-3))],-1)
                U=(U+[ci%4*CELL,ci//4*CELL])/[CELL*4,CELL*2];U[:,1]=1-U[:,1]
                # 合併相同頂點
                key=np.concatenate([lv[L][:,None],np.round(U*8192),np.round(n[L]*20)],1);_,fi,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1)
                re=np.zeros(len(lv),int);re[L]=inv+off;s=L[fi];VV.append(b3(v[lv[s]]));NN.append(b3(n[s]));UU.append(U[fi]);BB.append(bi[lv[s]]);WW.append(bw[lv[s]]);TT.append(re[tt]);zn=({'top':1,'bottom':2}.get(kind,0) if C['tint'].get(kind) else 3 if kind in('top','bottom','suit') else 0);ZZ.append(np.full(len(s),zn));off+=len(s)
        V,N,U,B,W,TR,Z=[np.concatenate(q) for q in(VV,NN,UU,BB,WW,TT,ZZ)]
        if lod==0:gy=V[:,1].min();rest=(V,B,W)
        V=V-[0,gy,0];wq=np.round(W*255).astype(int);wq[:,0]+=255-wq.sum(1)
        out['lod'].append({'nv':len(V),'nt':len(TR),'p':add(np.round(V*10000).astype('<i2')),'n':add(np.concatenate([np.round(np.clip(N,-1,1)*127),Z[:,None]],1).astype('i1')),'u':add(np.round(U*65535).astype('<u2')),'b':add(np.concatenate([B,Z[:,None]],1).astype('u1')),'w':add(np.concatenate([wq,Z[:,None]*0],1).astype('u1')),'t':add(TR.astype('<u2'))})
    HD=HD-[0,gy,0];V,B,W=rest;V=V-[0,gy,0];VH=np.concatenate([V,np.ones((len(V),1))],1)
    # 垂臂角：靜止姿勢為 A 字，先放下
    def down(sd):
        a,b,c=HD[ix['upperarm_'+sd]],HD[ix['lowerarm_'+sd]],HD[ix['hand_'+sd]];s=1 if a[0]>0 else -1
        f=lambda d:np.arctan2(d[0]*s,-d[1]);return s,f(b-a),f(c-b)
    def leg(sd):
        d=HD[ix['foot_'+sd]]-HD[ix['thigh_'+sd]];s=1 if d[0]+HD[ix['thigh_'+sd]][0]>0 else -1;return s*(np.arctan2(d[0]*s,-d[1])+(1.2 if walk else -.8)*D)
    fem=C['mac'][0]<.5;AN=[]
    for an in range(4):
        for f in range(F):
            t=f/F;L={b:np.eye(3) for b in bones};w2=2*np.pi*t;walk=an in(0,3);old=1 if C['mac'][1]>.8 else 0
            for sd in 'lr':
                s,ua,la=down(sd);lg=leg(sd);ph=t if sd=='r' else (t+.5)%1;ab=(3.5 if fem else 5)*D
                if walk:
                    q=np.array([ph]);k=.72 if old else (.86 if C['id']=='f1' else 1.);h=cyc(HIP,q)[0]*1.16*k;kn=cyc(KNE,q)[0]*(.85 if old else 1);an_=cyc(ANK,q)[0]*k
                    L['thigh_'+sd]=rx(-h*D)@rz(-lg);L['calf_'+sd]=rx(kn*D);L['foot_'+sd]=rx(-an_*D)@rz(lg*.9);L['ball_'+sd]=rx(-max(0,-an_)*1.1*D)
                    sh=-17*np.cos(2*np.pi*ph)*k+2;el=16+9*max(0,np.sin(2*np.pi*(ph-.30)))
                else:
                    sw=np.sin(w2);sh=2+.6*sw;el=14;lean=1 if sd=='r' else -1
                    L['thigh_'+sd]=rz(-1.2*D*sw)@rx((-1.5 if sd=='l' else -6)*D)@rz(-lg);L['calf_'+sd]=rx((2 if sd=='l' else 9)*D);L['foot_'+sd]=rx((-.5 if sd=='l' else -3)*D)@rz(1.2*D*sw)@rz(lg*.9)
                hx=0
                if an==2 and sd=='r':sh,el,hx=26,98,1
                if an==3 and sd=='r':sh,el,hx=14,112,1
                # 放下手臂 → 再繞橫軸擺動；前臂相對上臂伸直
                L['upperarm_'+sd]=rx(-sh*D)@rz(s*-(ua-ab));L['lowerarm_'+sd]=rz(s*(ua-ab))@(rz(s*(26*D*hx))@rx(-el*D)@rz(s*-(la+2*D)));
            if walk:
                L['pelvis']=ry(-4*D*np.cos(w2))@rz(2.4*D*np.sin(w2));L['spine_01']=rz(-2*D*np.sin(w2))@ry(4*D*np.cos(w2))@rx((3+6*old)*D);L['spine_03']=ry(4.5*D*np.cos(w2))@rx((4*old)*D);L['neck_01']=ry(-4*D*np.cos(w2))@rx(-(1+7*old)*D)
            else:
                L['pelvis']=rz(1.2*D*np.sin(w2));L['spine_01']=rz(-1.5*D*np.sin(w2))@rx((1+6*old)*D);L['spine_03']=rx((.6*np.sin(w2*1)+3*old)*D);L['neck_01']=rx((12 if an==2 else -5*old)*D);L['head']=rx((14 if an==2 else 0)*D)@ry((0 if an==2 else 14*np.sin(w2)+6*np.sin(2*w2))*D)
            G=[None]*nb;P=[None]*nb
            def go(i):
                if G[i] is not None:return
                l=L[bones[i]]
                if par[i]<0:G[i]=l;P[i]=HD[i].copy()
                else:go(par[i]);G[i]=G[par[i]]@l;P[i]=P[par[i]]+G[par[i]]@(HD[i]-HD[par[i]])
            for i in range(nb):go(i)
            MM=np.stack([np.concatenate([G[i],(P[i]-G[i]@HD[i])[:,None]],1) for i in range(nb)])
            pv=sum(W[:,a][:,None]*np.einsum('nij,nj->ni',MM[B[:,a]],VH) for a in range(3));dy=np.percentile(pv[:,1],.15)
            MM[:,1,3]-=dy;AN.append((MM,P[ix['foot_r']][2],P[ix['hand_r']]+(P[ix['hand_r']]-P[ix['lowerarm_r']])*.30-[0,dy,0],pv.min(0),pv.max(0)))
    z0=np.array([a[1] for a in AN[:F]]);out['stride']=round(float((z0[2]-z0[10])/.4),3);out['hand']=np.mean([a[2] for a in AN[3*F:]],0).round(3).tolist();out['h']=round(float(V[:,1].max()),3)
    Q=np.stack([a[0] for a in AN]);fr=np.empty(Q.shape,'<i2');fr[...,:3]=np.round(np.clip(Q[...,:3],-1,1)*32767);fr[...,3]=np.round(np.clip(Q[...,3]*10000,-32767,32767));out['a']=add(fr);out['nb']=nb;J['c'].append(out)
    atlas.paste(cell,(ci%4*CELL,ci//4*CELL));bx=(np.min([a[3] for a in AN[:F]],0),np.max([a[4] for a in AN[:F]],0));print(C['id'],[(l['nv'],l['nt']) for l in out['lod']],'步幅',out['stride'],'身高',out['h'],'手',out['hand'],'步行範圍',bx[0].round(2),bx[1].round(2))
atlas.save(A+'/tex/people.webp',quality=86,method=6,exact=True);open(A+'/people.bin','wb').write(blob);json.dump(J,open(A+'/people.json','w'),separators=(',',':'));print(len(blob))
