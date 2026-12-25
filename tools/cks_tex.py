# 中正紀念堂浮雕材質：回紋拱圈、雲紋、銅門、丹陛、直式匾額。輸出 assets/tex/cks_a.webp（顏色）、cks_n.webp（法線）
# 用法：python -I tools/cks_tex.py <assets 資料夾>
# 版面（2048 見方，y 向下）：0–256 回紋（橫向可接）；256–512 欄板雲紋（512 一格）；
#   512–2048：銅門 x0–1100、丹陛 x1112–1636、匾額 x1648–2048（高 560）；其下 y1080 山花 400×300、y1400 兩廳院直匾各 200×280
import sys,json,math
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter as blur,distance_transform_edt as edt
A=sys.argv[1];N=2048;S=2
H=np.zeros((N,N),np.float32);C=np.zeros((N,N,3),np.float32);rng=np.random.default_rng(7)
def canvas(w,h):
    im=Image.new('L',(w*S,h*S),0);return im,ImageDraw.Draw(im)
def arr(im):return np.asarray(im.resize((im.width//S,im.height//S),Image.LANCZOS),np.float32)/255
def bevel(m,r):   # 遮罩→有倒角的浮凸
    return np.clip(edt(m>.5)/r,0,1)**.7*(m>.02)
def put(x,y,h,col,ao=.55):
    hh,w=h.shape;H[y:y+hh,x:x+w]=h
    cav=blur(h,5)-h;shade=np.clip(1-ao*np.clip(cav*2.4,0,1),.3,1)[...,None]
    n=blur(rng.random((hh,w)),14);n=(n-n.mean())/n.std()*.035
    C[y:y+hh,x:x+w]=np.array(col,np.float32)*shade*(1+n[...,None])
line=lambda d,P,w:d.line([(x*S,y*S) for x,y in P],fill=255,width=int(w*S),joint='curve')
WHITE=(.80,.785,.745)
# ── 回紋：八組方形迴旋，左右成對
im,d=canvas(N,256)
def fret(cx,cy,r,s):
    P=[(cx-s*r,cy+r),(cx-s*r,cy-r),(cx+s*r,cy-r),(cx+s*r,cy+r*.55),(cx-s*r*.45,cy+r*.55),(cx-s*r*.45,cy-r*.42),(cx+s*r*.42,cy-r*.42),(cx+s*r*.42,cy+.05*r)];line(d,P,15)
for k in range(8):
    x=128+k*256;fret(x-62,130,50,1);fret(x+62,130,50,-1);line(d,[(x-128,204),(x+128,204)],9)
    d.ellipse([(x-15)*S,(56)*S,(x+15)*S,(86)*S],fill=255)
for y in(14,242):line(d,[(0,y),(N,y)],14)
line(d,[(0,36),(N,36)],6);put(0,0,bevel(arr(im),6),WHITE)
# ── 欄板雲紋
im,d=canvas(512,256)
def curl(d,x,y,r,s,w,t0=0,turns=1.6):
    P=[]
    for i in range(46):
        t=i/45;a=t0+t*turns*2*math.pi;q=r*(1-t*.86);P.append((x+s*q*math.cos(a),y+q*math.sin(a)))
    line(d,P,w)
for s in(-1,1):
    curl(d,256+s*70,120,44,s,14,math.pi);curl(d,256+s*160,140,34,s,12,math.pi);line(d,[(256+s*200,176),(256+s*120,184),(256+s*30,166)],14)
d.ellipse([(232)*S,(140)*S,(280)*S,(188)*S],fill=255)
for q in[(14,14,498,14),(14,242,498,242),(14,14,14,242),(498,14,498,242)]:line(d,[q[:2],q[2:]],12)
p=bevel(arr(im),6)
for k in range(4):put(k*512,256,p,WHITE)
# ── 銅門：兩扇，拱形門心板＋方格浮雕
w,h=1100,1530;im,d=canvas(w,h);im2,d2=canvas(w,h);R=w/2;YS=R   # 圓心高度
box=lambda d,x0,y0,x1,y1,f:d.rectangle([x0*S,y0*S,x1*S,y1*S],fill=f)
d.pieslice([0,0,w*S,w*S],180,360,fill=110);box(d,0,YS,w,h,110)
def panel(x0,y0,x1,y1):
    box(d,x0,y0,x1,y1,190);box(d,x0+12,y0+12,x1-12,y1-12,70);cx,cy=(x0+x1)/2,(y0+y1)/2
    n=max(1,round((y1-y0)/(x1-x0)*2))
    for i in range(2):
        for j in range(n):
            ux=(x1-x0-30)/2;uy=(y1-y0-30)/n;X=x0+15+ux*(i+.5);Y=y0+15+uy*(j+.5);r=min(ux,uy)*.38
            curl(d,X,Y,r,1 if i else -1,7,0,1.5)
            d.rectangle([(X-r*1.15)*S,(Y-r*1.15)*S,(X+r*1.15)*S,(Y+r*1.15)*S],outline=170,width=4*S)
for s in(0,1):
    X=lambda a:R+(a if s else -a)
    def pn(a,b,y0,y1):x=sorted((X(a),X(b)));panel(x[0],y0,x[1],y1)
    pn(395,520,650,1010);pn(395,520,1040,1490)
    pn(60,350,1240,1490)
    # 門心拱板
    a,b=sorted((X(50),X(360)));d.pieslice([a*S,330*S,b*S,(330+(b-a))*S],180,360,fill=200);box(d,a,330+(b-a)/2,b,1200,200)
    d.pieslice([(a+16)*S,346*S,(b-16)*S,(346+(b-a-32))*S],180,360,fill=70);box(d,a+16,330+(b-a)/2,b-16,1184,70)
    for j in range(5):
        for i in range(2):curl(d,a+85+i*(b-a-170),560+j*130,46,1 if i else -1,9,0,1.6)
        d.ellipse([((a+b)/2-22)*S,(540+j*130)*S,((a+b)/2+22)*S,(584+j*130)*S],fill=190)
    # 上方放射板
    for k in range(4):
        t0=math.radians(8+k*20);t1=math.radians(24+k*20);q=[(R+(1 if s else -1)*r*math.cos(t),YS-r*math.sin(t)) for r,t in((395,t0),(515,t0),(515,(t0+t1)/2),(515,t1),(395,t1),(395,(t0+t1)/2))]
        d.polygon([(x*S,y*S) for x,y in q],fill=195);m=(t0+t1)/2;curl(d,R+(1 if s else -1)*455*math.cos(m),YS-455*math.sin(m),34,1,8)
box(d,R-4,0,R+4,h,0)
for y in range(660,1500,60):
    for s in(-1,1):d.ellipse([(R+s*26-7)*S,(y-7)*S,(R+s*26+7)*S,(y+7)*S],fill=230)
hd=blur(arr(im),1.2);put(0,512,hd,(.085,.062,.048),.7)
C[512:512+h,0:w]*=(1+1.1*hd[...,None])*np.array([1,.96,.9])
# ── 丹陛：下段海水江崖、上段雲紋與徽章，四周雲紋邊
w,h=524,1536;im,d=canvas(w,h)
for q in[(12,0,12,h),(w-12,0,w-12,h),(62,0,62,h),(w-62,0,w-62,h),(0,12,w,12),(0,h-12,w,h-12),(62,70,w-62,70),(62,h-150,w-62,h-150)]:line(d,[q[:2],q[2:]],9)
for y in range(60,h-40,64):
    for x,s in((37,1),(w-37,-1)):curl(d,x,y,17,s,6)
for x in range(110,w-80,74):curl(d,x,h-82,30,1,9)
for j in range(17):
    y=1360-j*34;P=[(x,y+9*math.sin(x/w*2*math.pi*3+j*1.9)+6*math.sin(x*.05+j)) for x in range(76,w-70,6)];line(d,P,8)
    if j%3==1:
        for x in range(120+(j*37)%60,w-100,110):curl(d,x,y-14,17,1 if j%2 else -1,7)
for j in range(5):
    for i in range(4):
        x=112+i*100+(j%2)*36;y=130+j*52 if j<2 else 520+(j-2)*78
        if x<w-90:curl(d,x,y,26,1 if (i+j)%2 else -1,9);line(d,[(x-34,y+30),(x+34,y+30)],7)
p=bevel(arr(im),5)*.8;im,d=canvas(w,h);cx,cy=w/2,370;r=150
d.ellipse([(cx-r)*S,(cy-r)*S,(cx+r)*S,(cy+r)*S],fill=110)
for k in range(12):
    a=k*math.pi/6;q=[(cx+92*math.cos(a+u)*1,cy+92*math.sin(a+u)) for u in(-.2,.2)]+[(cx+140*math.cos(a),cy+140*math.sin(a))];d.polygon([(x*S,y*S) for x,y in q],fill=235)
d.ellipse([(cx-74)*S,(cy-74)*S,(cx+74)*S,(cy+74)*S],fill=235);e=blur(arr(im),1.5);yy,xx=np.mgrid[:h,:w];ins=(xx-cx)**2+(yy-cy)**2<(r+10)**2
put(1112,512,np.where(ins,e,p),(.86,.85,.82),.75)
# ── 匾額：金框紅底，字取自既有匾額圖集
w,h=400,560;im,d=canvas(w,h);box(d,0,0,w,h,150);box(d,54,54,w-54,h-54,40)
for x in range(27,w,43):
    for y in(27,h-27):curl(d,x,y,15,1,6)
for y in range(70,h-50,42):
    for x in(27,w-27):curl(d,x,y,15,1,6)
hp=blur(arr(im),1);put(1648,512,hp,(.66,.45,.22),.5)
C[512+54:512+h-54,1648+54:1648+w-54]=(.20,.022,.022)
L=Image.open(A+'/tex/lmk.webp').convert('RGB');Q=json.load(open(A+'/lmk.json'))
def glyphs(key):   # 既有橫式匾額切成單字
    q=Q[key];g=np.asarray(L.crop((int(q[0]*L.width),int(q[1]*L.height),int(q[2]*L.width),int(q[3]*L.height))),np.float32)/255
    m=np.clip((g[...,0]-.42)/.30,0,1);m[:int(m.shape[0]*.16)]=0;m[int(m.shape[0]*.84):]=0
    cols=m.sum(0)>.6;e=int(m.shape[1]*.035);cols[:e]=cols[-e:]=False;runs=[];st=None
    for i,v in enumerate(list(cols)+[False]):
        if v and st is None:st=i
        if not v and st is not None:runs.append([st,i]);st=None
    while len(runs)>5:   # 部件分開的字，把最近的併起來
        k=min(range(len(runs)-1),key=lambda i:runs[i+1][1]-runs[i][0]);runs[k:k+2]=[[runs[k][0],runs[k+1][1]]]
    print('匾額字',key,runs);o=[]
    for a,b in runs:ys=np.where(m[:,a:b].sum(1)>.3)[0];o.append(m[ys[0]:ys[-1]+1,a:b])
    return o
def vtext(key,cx,y0,c,gw,gh):
    for i,t in enumerate(glyphs(key)):
        k=min(gh/t.shape[0],gw/t.shape[1]);t=np.asarray(Image.fromarray((t*255).astype('uint8')).resize((max(1,int(t.shape[1]*k)),max(1,int(t.shape[0]*k))),Image.LANCZOS),np.float32)/255
        Y=y0+i*c+(c-t.shape[0])//2;X=cx-t.shape[1]//2;s=(slice(Y,Y+t.shape[0]),slice(X,X+t.shape[1]));C[s]=C[s]*(1-t[...,None])+np.array([.93,.68,.26])*t[...,None];H[s]=np.maximum(H[s],.3+t*.5)
vtext('cks',1648+w//2,512+69,84,96,72)
# ── 兩廳院直式匾額（音樂廳、戲劇院）y1400，各 200×280
for i,k in enumerate(('music','drama')):
    w,h=200,280;x=1648+i*200;im,d=canvas(w,h);box(d,2,2,w-2,h-2,160);box(d,26,26,w-26,h-26,40);put(x,1400,blur(arr(im),1),(.66,.45,.18),.5)
    C[1426:1400+h-26,x+26:x+w-26]=(.05,.035,.03);vtext(k,x+w//2,1400+32,43,52,37)
# ── 歇山山花：藍底金飾卷草，y1080，400×300
w,h=400,300;im,d=canvas(w,h);d.polygon([(0,h*S),(w*S,h*S),(w*S/2,0)],fill=0)
for r,row in enumerate(((246,3,44),(166,2,34),(104,1,24))):
    y,n,R=row
    for i in range(-n,n+1):
        x=w/2+i*(R*1.55)
        if abs(x-w/2)<(y-22)/h*w/2-R*.55:curl(d,x,y,R*.62,1 if i>=0 else -1,9,0,1.5);line(d,[(x-14,y+22),(x+14,y+17)],6)
d.ellipse([(w/2-17)*S,196*S,(w/2+17)*S,230*S],fill=255);g=bevel(arr(im),4);put(1648,1080,g,(.05,.10,.20),.3)
t=np.clip(g*1.6,0,1)[...,None];C[1080:1380,1648:2048]=C[1080:1380,1648:2048]*(1-t)+np.array([.66,.56,.36])*t
# ── 牌樓「自由廣場」白底黑字 y1700，400×120
q=Q['plaza'];g=np.asarray(L.crop((int(q[0]*L.width),int(q[1]*L.height),int(q[2]*L.width),int(q[3]*L.height))).resize((400,120),Image.LANCZOS),np.float32)/255;l=g[...,0]
t=np.clip((l.max()*.80-l)/(l.max()*.35),0,1)[...,None];t[:10]=t[-10:]=0;t[:,:10]=t[:,-10:]=0;C[1700:1820,1648:2048]=np.array(WHITE)*(1-t)+np.array([.02,.02,.025])*t;H[1700:1820,1648:2048]=.5
# ── 景福門匾額 y1824（400×100）與剪黏花帶 y1932（400×112，橫向可接）
from PIL import ImageFont
import os
FT=os.path.expanduser('~/.local/share/fonts/noto-tc/');FT+=next(f for f in sorted(os.listdir(FT)) if 'Serif' in f)
w,h=400,100;im,d=canvas(w,h);box(d,2,2,w-2,h-2,150);box(d,34,20,w-34,h-20,60);put(1648,1824,blur(arr(im),1),(.36,.03,.025),.4);C[1844:1904,1682:2014]=(.78,.72,.55)
im,d=canvas(w,h);F=ImageFont.truetype(FT,56*S)
try:F.set_variation_by_axes([900])
except Exception:pass
for i,t in enumerate('門福景'):d.text(((100+i*100)*S,50*S),t,fill=255,font=F,anchor='mm')
t=arr(im)[...,None];C[1824:1924,1648:2048]=C[1824:1924,1648:2048]*(1-t)+np.array([.62,.36,.05])*t;H[1824:1924,1648:2048]+=t[...,0]*.5
w,h=400,112;Y0=1932;C[Y0:Y0+h,1648:2048]=(.42,.17,.17);H[Y0:Y0+h,1648:2048]=.3
for y0,y1,c in((0,14,(.05,.22,.18)),(14,18,(.75,.68,.5)),(94,98,(.75,.68,.5)),(98,112,(.05,.22,.18))):C[Y0+y0:Y0+y1,1648:2048]=c;H[Y0+y0:Y0+y1,1648:2048]=.55
rr=np.random.default_rng(3);PC=[(.75,.50,.08),(.62,.08,.05),(.80,.76,.66),(.10,.25,.45),(.70,.28,.30)]
def blot(poly,col,z):
    im,d=canvas(w,h)
    for ox in(-w,0,w):d.polygon([((x+ox)*S,y*S) for x,y in poly],fill=255)
    m=arr(im);C[Y0:Y0+h,1648:2048]=C[Y0:Y0+h,1648:2048]*(1-m[...,None])+np.array(col)*m[...,None];H[Y0:Y0+h,1648:2048]=np.maximum(H[Y0:Y0+h,1648:2048],m*z)
for i in range(26):
    x,y,a=rr.uniform(0,w),rr.uniform(28,84),rr.uniform(0,6.28);L=rr.uniform(16,26);c,s_=math.cos(a),math.sin(a);blot([(x+c*L*u-s_*L*.28*v,y+(s_*L*u+c*L*.28*v)*.8) for u,v in((-1,0),(-.3,1),(.4,.8),(1,0),(.4,-.8),(-.3,-1))],(.06,.24+rr.uniform(0,.12),.14),.6)
for i in range(6):
    x,y=33+i*66.6,56+(-1)**i*9;c=PC[i%5]
    for r,kk,f in((21,8,1),(13,7,.72),(6,6,1.25)):blot([(x+math.cos(t)*r*(1+.16*math.cos(kk*t)),y+math.sin(t)*r*(1+.16*math.cos(kk*t))) for t in np.linspace(0,6.28,48)],tuple(min(1,q*f) for q in c),.95-r*.01)
# ── 承恩門匾額：黑底金字，借用欄板列的第三格 x1100–1500、y300–440
w,h=400,140;im,d=canvas(w,h);box(d,2,2,w-2,h-2,150);box(d,26,26,w-26,h-26,50);put(1100,300,blur(arr(im),1),(.10,.10,.095),.4);C[326:414,1126:1474]=(.045,.04,.035)
for x in range(1122,1480,44):blot2=[(x,313),(x,427)];[C.__setitem__((slice(y-4,y+5),slice(x-15,x+16)),(.42,.45,.42)) for x,y in blot2]
im,d=canvas(w,h)
for i,t in enumerate('門恩承'):d.text(((92+i*108)*S,68*S),t,fill=255,font=F,anchor='mm')
t=np.clip(blur(arr(im),.4)*1.3,0,1)[...,None];C[300:440,1100:1500]=C[300:440,1100:1500]*(1-t)+np.array([.72,.46,.09])*t;H[300:440,1100:1500]+=t[...,0]*.5
# ── 站前招牌：借用欄板列重複的兩格（x516–1012、x1536–2032，y262–506），每列高 80
def sign(x,y,w,rows,bg,fg,hh=80):
    from PIL import ImageFont
    import glob,os
    fs=sorted(glob.glob(os.path.expanduser('~/.local/share/fonts/noto-tc/*Sans*')));im,d=canvas(w,hh)
    for t,cx,cy,z in rows:d.text((cx*S,cy*S),t,fill=255,font=ImageFont.truetype(fs[0],z*S),anchor='mm',stroke_width=S,stroke_fill=255)
    t=np.clip(arr(im)*1.15,0,1);H[y:y+hh,x:x+w]=t*.5;C[y:y+hh,x:x+w]=np.array(bg)*(1-t[...,None])+np.array(fg)*t[...,None]
GD=(.62,.44,.14);WT=(.86,.86,.84)
sign(516,262,496,[('新光人壽保險摩天大樓',248,29,42),('SHIN KONG LIFE TOWER',248,64,20)],(.105,.075,.065),GD)
sign(516,344,496,[('天成大飯店',150,40,52),('COSMOS HOTEL',385,42,26)],(.13,.125,.115),WT)
sign(516,426,496,[('桃園機場捷運',150,28,36),('Taoyuan Airport MRT',150,62,18),('A1 台北車站',390,40,36)],(.13,.03,.24),WT)
sign(1536,262,496,[('Q square',120,38,42),('京站時尚廣場',355,40,42)],(.02,.025,.03),WT)
sign(1536,344,496,[('台北凱撒大飯店',165,40,42),('CAESAR PARK',410,41,22)],(.34,.012,.03),WT)
sign(1536,426,246,[('大直橋',123,40,58)],(.23,.225,.21),(.75,.6,.2))
sign(1784,426,248,[('新光三越',124,40,54)],(.45,.01,.02),WT)
# ── 輸出
gx=np.gradient(H,axis=1);gy=np.gradient(H,axis=0);k=3.2;nx,ny=-gx*k,gy*k;l=np.sqrt(nx*nx+ny*ny+1)
nm=np.stack([nx/l*.5+.5,ny/l*.5+.5,np.clip(.5+(H-blur(H,6)),0,1)],-1)
lin=np.clip(C,0,1);srgb=np.where(lin<=.0031308,lin*12.92,1.055*lin**(1/2.4)-.055)
Image.fromarray((srgb*255).astype('uint8')).save(A+'/tex/cks_a.webp',quality=86,method=6);Image.fromarray((np.clip(nm,0,1)*255).astype('uint8')).save(A+'/tex/cks_n.webp',quality=88,method=6)
Image.fromarray((srgb*255).astype('uint8')).save(sys.argv[2]) if len(sys.argv)>2 else None
