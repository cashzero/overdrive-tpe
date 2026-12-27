# 招牌圖集：venv/bin/python signs.py <scratch> <out_dir> [h|v|p]；店名、電話全為虛構（02-0xxx 為不存在的號段）
import sys,math,random,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageChops
from fontTools.ttLib import TTFont
S,OUT=sys.argv[1:3];ONLY=sys.argv[3] if len(sys.argv)>3 else 'hvp';FD=S+'/fonts/'
F={'hei':('noto.ttf',900),'heib':('noto.ttf',700),'ming':('serif.ttf',900),'lub':('wdxl.ttf',0),'kai':('kai.ttf',0),'yuan':('huninn.ttf',0),'pen':('iansui.ttf',0),'choco':('choco.ttf',0),'cact':('cactus.ttf',0),'dela':('dela.ttf',0),'yuji':('yuji.ttf',0),'potta':('potta.ttf',0),'reg':('reggae.ttf',0),'ramp':('rampart.ttf',0),'ant':('anton.ttf',0),'lob':('lob.ttf',0),'bar':('barlow.ttf',0)}
CM={k:set(TTFont(FD+v[0],lazy=True).getBestCmap()) for k,v in F.items()};_c={};MISS=set()
def font(k,sz):
    if (k,sz) not in _c:
        f=ImageFont.truetype(FD+F[k][0],sz)
        if F[k][1]: f.set_variation_by_axes([F[k][1]])
        _c[k,sz]=f
    return _c[k,sz]
def ok(k,s): return all(ord(c) in CM[k] or c==' ' for c in s)
BK_={'hei':0,'dela':0,'heib':.3,'ming':.35,'ant':0,'bar':.8,'potta':.2,'reg':.3,'yuji':.45,'lub':.5,'yuan':.75,'kai':.8,'pen':.8,'cact':.6,'choco':.8}
def pick(k,s):
    if ok(k,s): return k
    MISS.add((k,s))
    for q in('hei','ming','kai'):
        if ok(q,s): return q
    raise SystemExit('缺字 '+s)
def H(c): return tuple(int(c[i:i+2],16) for i in(1,3,5))
def mask(s,k,bold=0,sz=200,track=0):
    k=pick(k,s);dens=max(len(__import__('unicodedata').normalize('NFC',s)),1);bold=round(bold*BK_.get(k,.5));f=font(k,sz);w=int(sum(f.getlength(c)+track for c in s))+80+bold*4;m=Image.new('L',(w,int(sz*1.6)));d=ImageDraw.Draw(m);x=40
    for c in s: d.text((x,sz*.12),c,font=f,fill=255,stroke_width=bold,stroke_fill=255);x+=f.getlength(c)+track
    return m.crop(m.getbbox())
class C:
    """畫布（2x 超取樣）"""
    def __init__(s,w,h,bg): s.w,s.h=w,h;s.i=Image.new('RGB',(w*2,h*2),H(bg));s.d=ImageDraw.Draw(s.i)
    def rect(s,x,y,w,h,c,r=0,o=None,ow=0): s.d.rounded_rectangle([x*2,y*2,(x+w)*2,(y+h)*2],r*2,fill=H(c) if c else None,outline=H(o) if o else None,width=int(ow*2))
    def circ(s,x,y,r,c,o=None,ow=0): s.d.ellipse([(x-r)*2,(y-r)*2,(x+r)*2,(y+r)*2],fill=H(c) if c else None,outline=H(o) if o else None,width=int(ow*2))
    def poly(s,p,c): s.d.polygon([(a*2,b*2) for a,b in p],fill=H(c))
    def line(s,p,c,w): s.d.line([(a*2,b*2) for a,b in p],fill=H(c),width=int(w*2),joint='curve')
    def arc(s,x,y,r,a,b,c,w): s.d.arc([(x-r)*2,(y-r)*2,(x+r)*2,(y+r)*2],a,b,fill=H(c),width=int(w*2))
    def grad(s,c0,c1,x=0,y=0,w=None,h=None,hz=0):
        w,h=w or s.w,h or s.h;t=np.linspace(0,1,(w if hz else h)*2)[:,None]*(np.array(H(c1))-H(c0))+H(c0);a=np.broadcast_to(t[None] if hz else t[:,None],(h*2,w*2,3)).astype('u1');s.i.paste(Image.fromarray(a),(int(x*2),int(y*2)))
    def put(s,m,x,y,c,out=None,ow=0,sh=None,so=(0,0),glow=None,gr=10):
        x,y=int(x*2),int(y*2);P=60;M=Image.new('L',(m.width+P*2,m.height+P*2));M.paste(m,(P,P));o=(x-P,y-P)
        if glow: g=M.filter(ImageFilter.GaussianBlur(gr*2));g=g.point(lambda v:min(255,int(v*1.5)));s.i.paste(Image.new('RGB',M.size,H(glow)),o,g)
        O=M.filter(ImageFilter.MaxFilter(int(ow*2)*2+1)).filter(ImageFilter.GaussianBlur(.8)) if ow else M
        if sh:
            n=max(abs(so[0]),abs(so[1]))
            for k in range(int(n*2),0,-1): s.i.paste(Image.new('RGB',M.size,H(sh)),(o[0]+int(so[0]*2*k/(n*2)),o[1]+int(so[1]*2*k/(n*2))),O)
        if ow: s.i.paste(Image.new('RGB',M.size,H(out)),o,O)
        s.i.paste(Image.new('RGB',M.size,H(c)),o,M)
    def text(s,t,x,y,w,h,k,c,al='c',bold=0,mx=1.22,mn=.72,track=0,**kw):
        """把字串塞進方框：高度優先，水平可拉伸 mn..mx"""
        m=mask(t,k,bold,track=track);r=h*2/m.height;W=m.width*r;t2=min(w*2,W*mx) if al!='l' else min(w*2,W*1.05)
        if W*mn>w*2: r*=w*2/(W*mn);t2=w*2
        m=m.resize((max(1,int(t2)),max(1,int(m.height*r))),Image.LANCZOS);X=x if al=='l' else x+w-m.width/2 if al=='r' else x+(w-m.width/2)/2;s.put(m,X,y+(h-m.height/2)/2,c,**kw);return m.width/2
    def vtext(s,t,x,y,w,h,k,c,bold=0,tile=None,fillr=.90,**kw):
        n=len(t);bold=round(bold*BK_.get(k,.5));p=h/n;q=min(w,p*1.08)
        for j,ch in enumerate(t):
            cy=y+p*j
            if tile: tile(s,j,x,cy,w,p)
            f=font(pick(k,ch),200);m=Image.new('L',(260,300));ImageDraw.Draw(m).text((130,150),ch,font=f,fill=255,anchor='mm',stroke_width=bold,stroke_fill=255);bb=m.getbbox();m=m.crop((min(bb[0],36),min(bb[1],54),max(bb[2],224),max(bb[3],246)));H2=min(p*fillr,w*1.06)*2;W2=min(w*fillr*2,H2*1.2);m=m.resize((int(W2),int(H2)),Image.LANCZOS);s.put(m,x+(w-W2/2)/2,cy+(p-H2/2)/2,c,**kw)
# ── 圖示
def ic(s,n,x,y,r,c,b):
    if n=='cup': s.poly([(x-r*.55,y-r*.5),(x+r*.55,y-r*.5),(x+r*.38,y+r*.85),(x-r*.38,y+r*.85)],c);s.rect(x-r*.66,y-r*.66,r*1.32,r*.2,c,r*.08);s.line([(x+r*.05,y-r*.6),(x+r*.3,y-r*1.05)],c,r*.12);[s.circ(x+a*r,y+d*r,r*.09,b) for a,d in((-.18,.6),(.05,.66),(.2,.5),(-.05,.45))]
    if n=='bowl': s.d.pieslice([(x-r*.9)*2,(y-r*.75)*2,(x+r*.9)*2,(y+r*.95)*2],0,180,fill=H(c));s.rect(x-r*.38,y+r*.78,r*.76,r*.18,c);[s.arc(x+a*r,y-r*.32,r*.2,90,270,c,r*.09) or s.arc(x+a*r,y-r*.66,r*.2,-90,90,c,r*.09) for a in(-.4,.05,.5)]
    if n=='cross': s.rect(x-r*.26,y-r*.8,r*.52,r*1.6,c);s.rect(x-r*.8,y-r*.26,r*1.6,r*.52,c)
    if n=='tooth': s.d.rounded_rectangle([(x-r*.68)*2,(y-r*.8)*2,(x+r*.68)*2,(y+r*.25)*2],r*.8,fill=H(c));s.poly([(x-r*.66,y),(x-r*.12,y+r*.1),(x-r*.36,y+r*.9)],c);s.poly([(x+r*.66,y),(x+r*.12,y+r*.1),(x+r*.36,y+r*.9)],c)
    if n=='glass': s.circ(x-r*.5,y,r*.4,None,c,r*.13);s.circ(x+r*.5,y,r*.4,None,c,r*.13);s.arc(x,y,r*.16,180,360,c,r*.12)
    if n=='wheel': s.circ(x,y,r*.88,None,c,r*.2);s.circ(x,y,r*.2,c);[s.line([(x,y),(x+math.cos(a)*r*.75,y+math.sin(a)*r*.75)],c,r*.09) for a in[k*math.pi/4 for k in range(8)]]
    if n=='coin': s.circ(x,y,r*.88,None,c,r*.17);s.rect(x-r*.27,y-r*.27,r*.54,r*.54,None,0,c,r*.13)
    if n=='book': s.poly([(x-r*.9,y-r*.55),(x-r*.05,y-r*.35),(x-r*.05,y+r*.75),(x-r*.9,y+r*.55)],c);s.poly([(x+r*.9,y-r*.55),(x+r*.05,y-r*.35),(x+r*.05,y+r*.75),(x+r*.9,y+r*.55)],c)
    if n=='flower': [s.circ(x+math.cos(a)*r*.5,y+math.sin(a)*r*.5,r*.36,c) for a in[k*math.tau/5-1.57 for k in range(5)]];s.circ(x,y,r*.24,b)
    if n=='leaf':
        P=[(u,math.sin(u*math.pi)**.8*.42) for u in [q/20 for q in range(21)]];f=lambda u,v:(x+r*((u-.5)*1.35+v*.75),y-r*((u-.5)*1.35-v*.75));s.poly([f(u,v) for u,v in P]+[f(u,-v) for u,v in P[::-1]],c);s.line([f(.02,0),f(.85,0)],b,r*.07);[s.line([f(u,0),f(u+.14,sg*.22)],b,r*.045) for u in(.25,.43,.61) for sg in(-1,1)];s.line([f(-.14,0),f(.05,0)],c,r*.1)
    if n=='sci': [s.circ(x+a*r*.42,y+r*.55,r*.27,None,c,r*.13) for a in(-1,1)];s.line([(x-r*.28,y+r*.34),(x+r*.4,y-r*.9)],c,r*.15);s.line([(x+r*.28,y+r*.34),(x-r*.4,y-r*.9)],c,r*.15)
    if n=='star': s.poly([(x+math.cos(k*math.pi/5-1.571)*r*(.92 if k%2==0 else .38),y+math.sin(k*math.pi/5-1.571)*r*(.92 if k%2==0 else .38)) for k in range(10)],c)
    if n=='bolt': s.poly([(x+r*.15,y-r*.95),(x-r*.55,y+r*.15),(x-r*.05,y+r*.15),(x-r*.2,y+r*.95),(x+r*.55,y-r*.2),(x+r*.05,y-r*.2)],c)
    if n=='fish': s.d.ellipse([(x-r*.9)*2,(y-r*.42)*2,(x+r*.5)*2,(y+r*.42)*2],fill=H(c));s.poly([(x+r*.35,y),(x+r*.95,y-r*.5),(x+r*.95,y+r*.5)],c);s.circ(x-r*.55,y-r*.08,r*.08,b)
    if n=='moon': s.circ(x,y,r*.85,c);s.circ(x+r*.38,y-r*.18,r*.7,b)
    if n=='bean': s.d.ellipse([(x-r*.6)*2,(y-r*.85)*2,(x+r*.6)*2,(y+r*.85)*2],fill=H(c));s.arc(x-r*.45,y,r*.6,-62,62,b,r*.12)
    if n=='fire': s.poly([(x,y-r*.95),(x+r*.5,y-r*.1),(x+r*.6,y+r*.4),(x+r*.3,y+r*.85),(x-r*.3,y+r*.85),(x-r*.6,y+r*.35),(x-r*.35,y-r*.15),(x-r*.15,y+r*.05)],c);s.circ(x,y+r*.5,r*.24,b)
def pal(b,t,a,x='#ffffff'): return dict(b=b,t=t,a=a,x=x)
RED=pal('#c4161a','#ffffff','#ffd21e');RY=pal('#c9151b','#ffe135','#ffffff');YR=pal('#ffd20a','#c8101a','#0b3f9c');GR=pal('#0a7a45','#ffffff','#ffe13a');BL=pal('#0f4aa8','#ffffff','#ffd733');WR=pal('#f6f3ea','#c61218','#0d4aa6');WB=pal('#f4f5f3','#123f94','#d5202a');BK=pal('#141414','#f2c44c','#c61218');OR=pal('#ee6a12','#ffffff','#fff04a');PU=pal('#5b1f78','#ffe25a','#ff7ac0');TL=pal('#0b8a90','#ffffff','#ffe96b');PK=pal('#e2407c','#ffffff','#fff0a0');WG=pal('#f3f5ec','#0a7142','#e2701a');WD=pal('#5a3a22','#f7ead0','#d8a24a');GY=pal('#e9e6df','#2a2a2a','#b98a3a');NV=pal('#16243f','#ffffff','#ff9a3c')
# 16 類 x 4 家：(店名, 字型, 配色, 版型, 副標, 圖示)
CAT=[
 [('天天便利','hei',GR,'conv','24H 全年無休','star'),('小福便利店','yuan',OR,'conv','24H 繳費 影印 宅配','moon'),('夜光超商','lub',BL,'conv','NIGHTGLOW MART 24H','star'),('巷仔口便利','hei',WR,'conv','24H OPEN','bolt')],
 [('春水綠茶','kai',WG,'logo','現泡茶飲 外送專線','leaf'),('茶山問路','yuji',GY,'mod','TEA MOUNTAIN','cup'),('甘蔗小子','potta',YR,'logo','甘蔗青茶・檸檬蜜','cup'),('冰沙公園','yuan',TL,'logo','FRESH SMOOTHIE','cup')],
 [('阿財滷肉飯','yuji',RY,'sub','滷肉飯 焢肉飯 下水湯 燙青菜','bowl'),('老張牛肉麵','ming',YR,'sub','紅燒 清燉 半筋半肉 冠軍湯頭','bowl'),('東門水餃','kai',WR,'sub','手工現包 酸辣湯 小菜','bowl'),('三味臭豆腐','reg',RED,'sub','麻辣 清蒸 脆皮 大腸麵線','fire')],
 [('永順藥局','hei',WG,'logo','健保處方箋調劑 奶粉尿布','cross'),('安和大藥局','hei',GR,'logo','處方調劑 血壓量測','cross'),('神農中藥行','ming',BK,'frame','參茸燕窩 科學中藥 代客煎藥','leaf'),('長生藥局','hei',WB,'logo','健保特約 藥師諮詢','cross')],
 [('大發五金行','hei',BL,'sub','水電材料 油漆 工具 打鎖','bolt'),('和興水電行','hei',YR,'sub','馬桶 熱水器 抓漏 24H服務','bolt'),('豐年米店','ming',WR,'frame','池上米 五穀雜糧 送貨到府','leaf'),('勝利鐘錶','ming',BK,'frame','維修 換電池 收購名錶','coin')],
 [('順發機車行','hei',RED,'sub','換機油 補胎 驗車 道路救援','wheel'),('環島單車','lub',TL,'logo','租車 維修 旅遊規劃','wheel'),('阿弟仔車業','potta',BK,'sub','改裝 傳動 煞車 避震器','bolt'),('飛輪輪胎行','hei',YR,'sub','四輪定位 平衡 批發零售','wheel')],
 [('新月服飾','cact',PK,'mod','NEW MOON BOUTIQUE','moon'),('麗人精品','ming',GY,'mod','LADY SELECT','flower'),('布知道','potta',WB,'logo','手作布包 修改衣服','star'),('小巷選物','kai',WD,'mod','ALLEY GOODS','leaf')],
 [('麗絲髮型','yuan',PU,'logo','洗剪 $199 染燙護髮','sci'),('巨星理容','hei',RED,'sub','剪髮 修面 挖耳','star'),('剪單髮藝','lub',NV,'mod','HAIR STUDIO','sci'),('雲朵髮廊','huninn' if 0 else 'yuan',TL,'mod','CLOUD HAIR SALON','flower')],
 [('福氣水果行','reg',GR,'sub','進口水果 禮盒 現切 宅配','leaf'),('日日春花坊','kai',PK,'logo','花束 盆栽 開幕花籃','flower'),('果然好鮮','potta',OR,'sub','產地直送 當季鮮果','flower'),('鳳梨公主','yuan',YR,'logo','現切水果 果汁','leaf')],
 [('文山眼鏡','hei',WB,'logo','驗光配鏡 隱形眼鏡','glass'),('光點眼鏡','lub',NV,'mod','LIGHTSPOT OPTICAL','glass'),('訊達通訊','hei',OR,'sub','門號攜碼 手機維修 二手收購','bolt'),('明日手機','hei',BL,'sub','現場維修 30分鐘 換電池','bolt')],
 [('小林文具','yuan',YR,'sub','文具 禮品 影印 證件快照','book'),('迦南書房','ming',WD,'mod','BOOKS & ZAKKA','book'),('明日影印','hei',WB,'sub','影印 輸出 裝訂 名片 大圖','book'),('木馬童書','pen',GR,'logo','繪本 教具 說故事','star')],
 [('四季火鍋','yuji',RED,'sub','麻辣鴛鴦 石頭火鍋 吃到飽','fire'),('海港熱炒','reg',BL,'sub','活海鮮 100元熱炒 生啤酒','fish'),('暖冬羊肉爐','yuji',RY,'sub','帶皮羊 當歸湯 麵線','fire'),('圍爐鍋物','kai',BK,'mod','HOT POT','fire')],
 [('巷口咖啡','cact',WD,'mod','CORNER COFFEE ROASTERS','bean'),('麥田烘焙','kai',GY,'mod','WHEATFIELD BAKERY','leaf'),('慢慢咖啡','pen',WG,'logo','手沖 甜點 早午餐','bean'),('月光麵包店','yuan',NV,'logo','每日現烤 天然酵母','moon')],
 [('安心牙醫診所','hei',WB,'logo','植牙 矯正 週日看診','tooth'),('長安診所','hei',GR,'logo','內科 小兒科 健兒門診','cross'),('狀元補習班','hei',YR,'sub','國小 國中 高中 數理 英文','book'),('盆地商業銀行','ming',BL,'mod','BASIN COMMERCIAL BANK','coin')],
 [('好運彩券行','reg',RY,'sub','公益彩券 刮刮樂 投注站','star'),('夾到賺','potta',PU,'logo','24H 選物販賣機','star'),('大亨電器行','hei',RED,'sub','冷氣 冰箱 洗衣機 分期零利率','bolt'),('西施檳榔','lub',PK,'neon','菁仔 飲料 香菸','flower')],
 [('金福珠寶銀樓','ming',RY,'frame','黃金買賣 結婚金飾','coin'),('鴻運當舖','ming',YR,'sub','汽機車借款 免留車','coin'),('圓滿喜餅','kai',RED,'frame','大餅 彌月禮盒 伴手禮','flower'),('蓮花佛具','ming',WR,'frame','神桌 佛像 香燭 開光','flower')]]
def tel(R): return '(02)0%03d-%04d'%(R.randrange(200,990),R.randrange(100,9999))
def age(im,R,fr,amt=1,vert=0):
    """裝框、接縫、髒污、褪色、燈管亮帶"""
    im=im.resize((im.width//2,im.height//2),Image.LANCZOS);w,h=im.size;a=np.asarray(im).astype('f4')/255;f=R.uniform(0,.13)*amt;g=a.mean(-1,keepdims=True);a=a*(1-f)+(g*.35+.62)*f
    rs=np.random.default_rng(R.randrange(1<<30));y=np.linspace(0,1,h)[:,None];x=np.linspace(0,1,w)[None]
    n=(w if not vert else h);k=R.choice([2,3,4]) if not vert else R.choice([4,5,6]);t=np.cos((y if not vert else y)*math.tau*k)*.045;a*=(1+t)[...,None]
    e=np.minimum(np.minimum(x,1-x)*w,np.minimum(y,1-y)*h);a*=(1-.24*np.exp(-e/14))[...,None]
    sx=np.asarray(Image.fromarray((rs.random((1,max(8,w//5)))*255).astype('u1')).resize((w,1),Image.BICUBIC)).astype('f4')/255;st=np.clip(sx-.62,0,1)*2.2*(1-y)**1.6*R.uniform(.1,.75)*amt;a=a*(1-st*.5)[...,None]+np.array([.16,.13,.10])*(st*.28)[...,None]
    bl=np.asarray(Image.fromarray((rs.random((max(2,h//60),max(2,w//60)))*255).astype('u1')).resize((w,h),Image.BICUBIC)).astype('f4')/255;a*=(1-.13*amt*bl)[...,None]
    im=Image.fromarray((np.clip(a,0,1)*255).astype('u1'));d=ImageDraw.Draw(im);B=max(5,min(w,h)//34)
    if fr:
        c=H(fr);L=tuple(min(255,int(v*1.35)+20) for v in c);D=tuple(int(v*.5) for v in c);d.rectangle([0,0,w-1,h-1],outline=c,width=B);d.line([0,0,w,0],fill=L,width=2);d.line([0,0,0,h],fill=L,width=2);d.rectangle([B,B,w-1-B,h-1-B],outline=D,width=2)
        for q in(1,2) if (w>600 or vert) else ():
            if R.random()<.55:
                if vert: d.line([B,h*q//3,w-B,h*q//3],fill=tuple(int(v*.55) for v in c),width=2)
                else: d.line([w*q//3,B,w*q//3,h-B],fill=tuple(int(v*.55) for v in c),width=2)
    return im
FR=['#8f9496','#b9bcbb','#5b5e60','#2a2b2d','#a2a49f']
def led(c,x,y,w,h,s,col):
    c.rect(x,y,w,h,'#0a0606');m=mask(s,'heib');r=(h-4)/m.height;q=4.4;m=m.resize((int(m.width*r*2/q),int((h-6)*2/q)),Image.BOX);p=np.asarray(m);x0=x+(w-m.width*q/2)/2
    for j in range(p.shape[0]):
        for i in range(p.shape[1]):
            X=x0+i*q/2;Y=y+3+j*q/2
            if x+2<X<x+w-3: c.d.ellipse([X*2,Y*2,X*2+q-1,Y*2+q-1],fill=H(col) if p[j,i]>105 else (46,16,10))
def hsign(cat,j):
    n,k,P,lay,sub,icn=CAT[cat][j];R=random.Random(cat*31+j*7+5);w,h=1024,224;c=C(w,h,P['b']);b,t,a=P['b'],P['t'],P['a'];light=sum(H(b))>520
    out='#ffffff' if not light else '#ffffff'
    if lay=='conv':
        c.rect(0,0,w,h,'#f7f7f4');c.rect(0,0,w,46,b);c.rect(0,h-46,w,46,b if b!='#f6f3ea' else t);c.rect(0,50,w,10,a);c.rect(0,h-60,w,10,a);
        if b=='#f6f3ea': c.rect(0,0,w,46,t)
        T=t if b=='#f6f3ea' else b;c.circ(118,h/2,66,T);ic(c,icn,118,h/2,46,'#ffffff',T);c.text(n,206,64,500,96,k,T,bold=5);c.text(sub,730,84,260,52,'heib',a if a!='#ffe13a' and a!='#ffd733' and a!='#fff04a' else '#d5202a',bold=2)
    elif lay=='logo':
        if R.random()<.5: c.poly([(0,0),(250,0),(190,h),(0,h)],a if not light else t);LC=(a if not light else t);IC=b if not light else '#ffffff'
        else: LC=b;IC=t;c.circ(112,h/2,88,t);IC=b
        ic(c,icn,108,h/2,64,IC,LC if LC!=b else t);c.text(n,246,22,748,124,k,t,bold=4 if k in('hei','yuan','kai','pen') else 1,**({'out':'#ffffff','ow':4,'sh':'#2a1a10','so':(4,5)} if not light and R.random()<.35 and t!='#ffffff' else {}));c.text(sub,262,162,470,34,'heib',a if a!=b else t,bold=1);c.text(tel(R),760,162,236,34,'bar',t,bold=2)
    elif lay=='sub':
        s=R.randrange(3)
        if s==0: c.rect(0,h-62,w,62,a if not light else t);SC=b if not light else '#ffffff';c.text(sub,30,h-52,660,40,'hei',SC);c.text(tel(R),720,h-54,280,44,'bar',SC,bold=3);y0,hh=16,132
        elif s==1: c.rect(0,0,w,50,a if not light else t);SC=b if not light else '#ffffff';c.text(sub,40,7,944,36,'hei',SC);y0,hh=62,148
        else: led(c,16,h-54,w-32,42,'★ '+sub+' ★','#ff6a30');y0,hh=16,140
        kw={'out':'#ffffff','ow':5,'sh':'#1b1410','so':(5,6)} if t!='#ffffff' and R.random()<.7 else {'sh':'#3a0a08' if b.startswith('#c') else '#101820','so':(5,6)} if t=='#ffffff' and R.random()<.6 else {}
        if R.random()<.75: c.circ(104,y0+hh/2,hh*.47,a if not light else t);ic(c,icn,104,y0+hh/2,hh*.33,b if not light else '#ffffff',a if not light else t);c.text(n,196,y0+4,800,hh-8,k,t,bold=5,**kw)
        else: c.text(n,30,y0+2,964,hh-4,k,t,bold=5,**kw)
    elif lay=='frame':
        c.rect(14,14,w-28,h-28,None,0,a,5);c.rect(24,24,w-48,h-48,None,0,a,2)
        for X in(46,w-46):
            for Y in(46,h-46): c.rect(X-12,Y-12,24,24,None,0,a,3)
        c.text(n,90,34,844,110,k,t,bold=4,track=14,**({'sh':'#2a0a06','so':(3,4)} if not light else {}));c.text(sub,150,160,724,30,'ming',a if not light else '#3a2a1c',bold=1,track=10)
    elif lay=='mod':
        if b==WD['b']:
            for q in range(7): v=R.randrange(-9,10);c.rect(0,q*32,w,31,'#%02x%02x%02x'%tuple(max(0,min(255,z+v)) for z in H(b)))
        kw={'glow':'#fff0c8','gr':9} if not light else {'sh':'#b9b2a4','so':(3,4)}
        if R.random()<.5: ic(c,icn,120,h/2,62,t,b);c.text(n,220,34,560,106,k,t,bold=2,track=24,mx=1.0,al='l',**kw);c.text(sub,224,162,700,28,'bar',a if not light else t,al='l',track=14)
        else: c.text(n,170,30,684,112,k,t,bold=2,track=36,mx=1.0,**kw);c.text(sub,200,162,624,28,'bar',a if not light else t,track=16)
    elif lay=='neon':
        c.rect(0,0,w,h,'#12060e');c.rect(20,20,w-40,h-40,None,26,a,4);c.text(n,120,38,784,120,k,'#ffe6f2',bold=1,glow=b,gr=12);c.text(sub,260,168,504,28,'heib','#8ff5ff',glow='#1090c0',gr=6)
    return age(c.i,R,R.choice(FR) if lay not in('mod',) else '#3a3c3e',1 if lay not in('mod','conv') else .35)
# 直式：64 面
VN=[('永順藥局',WG,'cross'),('安心牙醫',WB,'tooth'),('鴻運當舖',YR,'coin'),('金福銀樓',RY,'coin'),('大旅社',RED,'star'),('百樂歌廳',PU,'star'),('狀元補習班',YR,'book'),('長安診所',GR,'cross'),('文山眼鏡',WB,'glass'),('阿財滷肉飯',RY,'bowl'),('老張牛肉麵',YR,'bowl'),('海港熱炒',BL,'fish'),('四季火鍋',RED,'fire'),('巨星理容',WR,'sci'),('麗絲髮型',PK,'sci'),('好運彩券',RY,'star'),('大亨電器',BL,'bolt'),('飛輪輪胎',YR,'wheel'),('順發機車',RED,'wheel'),('和興水電',WR,'bolt'),('明日影印',WB,'book'),('春水綠茶',GR,'leaf'),('神農中藥',BK,'leaf'),('東門水餃',WR,'bowl'),('夜貓網咖',NV,'moon'),('圓滿喜餅',RED,'flower'),('蓮花佛具',WR,'flower'),('鑰匙刻印',YR,'star'),('代書貸款',GR,'coin'),('三溫暖',OR,'fire'),('腳底按摩',GR,'leaf'),('撞球運動館',BL,'star')]
def vsign(i):
    R=random.Random(i*13+3);n,P,icn=VN[i%32];b,t,a=P['b'],P['t'],P['a'];w,h=224,896;c=C(w,h,b);light=sum(H(b))>520;k=R.choice(['hei','hei','ming','yuji','reg','yuan','kai','lub']);v=[0,1,2,3,4,5,1,0][(i*5+i//32*3)%8];fr=R.choice(FR);am=1
    if v==0: # 上圖示、下電話
        c.rect(0,0,w,206,a if not light else t);ic(c,icn,w/2,104,72,b if not light else '#ffffff',a if not light else t);c.rect(0,h-92,w,92,a if not light else t);c.text(R.choice(['2F','3F','B1','24H','由此進']),30,h-80,w-60,40,'hei',b if not light else '#ffffff');c.text(tel(R),14,h-34,w-28,22,'bar',b if not light else '#ffffff',bold=2);c.vtext(n,16,216,w-32,h-318,k,t,bold=5)
    elif v==1: # 整面大字
        c.rect(12,12,w-24,h-24,None,0,t,4);kw={'out':'#ffffff','ow':4,'sh':'#151515','so':(3,4)} if t!='#ffffff' and R.random()<.6 else {};c.vtext(n,20,26,w-40,h-52,k,t,bold=6,**kw)
    elif v==2: # 逐字色塊
        cs=[a if not light else t,t if not light else a];q=R.random()<.5
        def tl(s,j,x,y,tw,p): (s.circ(x+tw/2,y+p/2,min(tw,p)*.49,'#ffffff' if not light or b=='#ffd20a' else t) if q else s.rect(x+4,y+4,tw-8,p-8,'#ffffff' if not light or b=='#ffd20a' else t,10))
        c.vtext(n,10,14,w-20,h-28,k,(t if b=='#ffd20a' else b if b!='#141414' else '#c61218') if not light else t if b=='#ffd20a' else '#ffffff',bold=5,tile=tl,fillr=.74)
    elif v==3: # 多樓層名牌
        L=[('2F','安心牙醫',WB),('3F','佳倫美語',YR),('4F','青田瑜珈',GR),('5F','旭日會計',GY),('6F','鴻運貸款',RY),('7F','星塵錄音',BK),('B1','地下音樂',PU),('8F','長安律師',NV),('9F','光點攝影',TL),('2F','麗絲美甲',PK),('3F','圓夢留學',BL),('4F','晴光鋼琴',WR),('5F','明察徵信',RED),('6F','安和中醫',WG),('7F','飛鳥設計',OR),('10F','盆地保險',BL),('3F','好睡旅店',NV),('4F','桌遊部落',YR),('5F','速成日語',PK),('8F','健身工場',BK),('11F','雲端教會',WB),('2F','電玩王國',PU)];R.shuffle(L);m=R.choice([6,7,8]);q=h/m
        c.rect(0,0,w,h,'#d8d8d4')
        for j,(f,s2,P2) in enumerate(sorted(L[:m],key=lambda z:-int(z[0][:-1]) if z[0][0]!='B' else 1)): y=j*q;c.rect(3,y+3,w-6,q-6,P2['b']);c.rect(3,y+3,50,q-6,P2['t']);c.text(f,8,y+q*.3,40,q*.4,'bar',P2['b'],bold=4);c.text(s2,60,y+q*.18,w-70,q*.38,'hei',P2['t']);c.text(tel(R),62,y+q*.66,w-76,q*.17,'bar',P2['a'],bold=2)
    elif v==4: # 霓虹管
        c.rect(0,0,w,h,'#0e0a10');g=R.choice([('#ff3a52','#ffe2e4'),('#24d6ff','#e4fbff'),('#ff54d0','#ffe6f8'),('#ffb01e','#fff4d8'),('#4cff8a','#e8ffef')]);g2=R.choice(['#24d6ff','#ff3a52','#ffd21e']);
        im=Image.new('RGB',c.i.size);d=ImageDraw.Draw(im)
        for q in(18,32): d.rounded_rectangle([q*2,q*2,(w-q)*2,(h-q)*2],36,outline=H(g2 if q==18 else g[0]),width=7)
        gl=im.filter(ImageFilter.GaussianBlur(14));c.i=ImageChops.add(ImageChops.add(c.i,gl),im);c.d=ImageDraw.Draw(c.i);c.vtext(n,40,50,w-80,h-100,R.choice(['lub','yuan','reg']),g[1],bold=1,glow=g[0],gr=11);fr='#2a2b2d';am=.3
    else: # 雙色直分
        c.rect(0,0,46,h,a if not light else t);c.rect(w-46,0,46,h,a if not light else t);sb=R.choice(['營業中','歡迎光臨','專業服務','老店','免費諮詢']);sh2=len(sb)*46;c.vtext(sb,6,(h-sh2)/2,34,sh2,'hei',b if not light else '#ffffff');c.vtext(sb,w-40,(h-sh2)/2,34,sh2,'hei',b if not light else '#ffffff');c.vtext(n,50,20,w-100,h-40,k,t,bold=5)
    return age(c.i,R,fr,am,1)
# 廣告看板：16 面 4:2.5
def mount(c,y,cols,R):
    for j,co in enumerate(cols):
        p=[(0,c.h)];z=0
        for q in range(33): z=z*.72+R.uniform(-1,1)*26;p.append((c.w*q/32,y+j*46+z+math.sin(q*.35+j*1.7)*34))
        c.poly(p+[(c.w,c.h)],co)
def poster(i):
    R=random.Random(i*7+1);w,h=1024,640;c=C(w,h,'#ffffff');am=.55
    if i==0: c.grad('#f6b25a','#b8402c');c.circ(760,210,120,'#fff0c0');mount(c,300,['#8a3a38','#5c2a3a','#341b30'],R);c.text('陽金公路','0' and 60,50,560,170,'lub','#ffffff',bold=2,sh='#5c1a1a',so=(5,6));c.text('下一個彎，就是雲海',64,240,520,52,'heib','#fff3d8');c.text('北海岸觀光季',64,560,360,44,'hei','#ffcf5a')
    elif i==1: c.grad('#0d2550','#2f6fb4');[c.rect(X,h-H_,58,H_,'#0a1a38') for X,H_ in[(q*64,R.randrange(90,330)) for q in range(16)]];[c.rect(R.randrange(0,1000),R.randrange(360,630),7,10,'#ffd98a') for _ in range(260)];c.text('河岸首席',60,50,900,190,'ming','#f3d58c',bold=2,track=20);c.text('28～45 坪　即將完銷',120,270,784,60,'ming','#ffffff')
    elif i==2: c.rect(0,0,w,h,'#ffd400');c.rect(0,430,w,210,'#c8101a');c.text('狀元榜',40,40,560,250,'hei','#c8101a',bold=8,out='#ffffff',ow=8);c.text('學測滿級 38 人',50,320,900,86,'hei','#0b3f9c',bold=3);c.text('暑期班熱烈招生',50,462,924,100,'hei','#ffffff',bold=3);c.text(tel(R),320,580,384,44,'bar','#ffe135',bold=3);ic(c,'star',800,170,130,'#c8101a','#ffd400')
    elif i==3: c.rect(0,0,w,h,'#f4f1e8');c.text('廣告招租',70,150,884,220,'hei','#c61218',bold=8);c.text(tel(R),200,440,624,100,'bar','#1a1a1a',bold=5);am=1.6
    elif i==4:
        c.grad('#ffe0ec','#ff8ab4')
        for q in range(26): c.circ(R.randrange(560,1000),R.randrange(330,620),R.randrange(12,24),'#3a1a14')
        c.poly([(640,120),(940,120),(890,600),(690,600)],'#e8b888');c.poly([(655,250),(926,250),(890,600),(690,600)],'#c98a58');c.rect(620,96,340,36,'#ffffff',12);[c.circ(700+q%6*36,560-q//6*34,15,'#3a1a14') for q in range(18)];c.text('珍珠',40,60,520,230,'potta','#d81e5b');c.text('加倍不加價',40,310,540,100,'potta','#ffffff',sh='#a01848',so=(4,5));c.text('甘蔗小子 7 月限定',44,470,520,56,'heib','#7a1038')
    elif i==5: c.rect(0,0,w,h,'#0a0a0e');[c.line([(w/2,h*.62),(w/2+math.cos(q*.13)*1200,h*.62+math.sin(q*.13)*1200)],'#%02x%02x%02x'%(40+q*4%60,14,60),4) for q in range(49)];c.text('TAIPEI',60,60,904,130,'ant','#ffffff');c.text('OVERDRIVE',60,205,904,220,'ant','#ffb020',bold=3,glow='#ff4a10',gr=14);c.text('信義街頭賽　本週開跑',180,500,664,64,'hei','#4fe0ff')
    elif i==6: c.grad('#e9f6ff','#9fd4f4');c.text('涼一夏',50,60,520,220,'yuan','#0f4aa8',bold=9);c.text('變頻冷氣 舊換新',52,320,560,76,'hei','#d5202a',bold=2);c.rect(610,120,370,130,'#ffffff',26,'#aab8c0',3);c.rect(640,206,310,22,'#5a6a74',8);[c.arc(670+q*82,330,46,20,160,'#5ab0e8',9) for q in range(4)];c.rect(0,500,w,140,'#0f4aa8');c.text('大亨電器行　分期零利率',50,528,924,80,'hei','#ffffff',bold=2)
    elif i==7: c.grad('#1a0a28','#5a1440');[c.circ(R.randrange(0,w),R.randrange(20,260),R.randrange(26,54),R.choice(['#ff5a2a','#ffb01e','#ff2e4a'])) for _ in range(20)];c.text('寧夏夜食祭',40,280,944,190,'reg','#ffe13a',out='#c4161a',ow=9);c.text('每晚 17:00 起　吃到打烊',120,520,784,64,'hei','#ffffff')
    elif i==8: c.rect(0,0,w,h,'#0b5d3b');c.text('慢一點',50,60,600,210,'hei','#ffffff',bold=4);c.text('比較快回家',50,300,760,140,'hei','#ffd21e',bold=3);c.text('山區道路請減速・交通安全宣導',52,520,860,54,'heib','#ffffff');c.poly([(860,80),(980,290),(740,290)],'#ffd21e');c.text('彎',812,150,96,110,'hei','#111111')
    elif i==9: c.grad('#fdf3df','#f0c98a');c.circ(740,330,250,'#ffffff');c.circ(740,330,215,'#7a2c10');[c.arc(740+R.randrange(-90,90),330+R.randrange(-90,90),R.randrange(40,110),R.randrange(0,180),R.randrange(190,360),'#f0d28a',9) for _ in range(34)];[c.rect(740+R.randrange(-130,90),330+R.randrange(-120,90),80,54,R.choice(['#5a1c0c','#6a2612']),16) for _ in range(6)];[c.circ(740+R.randrange(-150,150),330+R.randrange(-150,150),9,'#3f8a2a') for _ in range(30)];c.text('牛肉麵',30,70,430,200,'yuji','#b3130f',bold=5);c.text('老張 紅燒',40,300,400,90,'yuji','#3a1408',bold=2);c.text('左轉 50 公尺',40,460,400,66,'hei','#c61218')
    elif i==10: c.rect(0,0,w,h,'#eceae4');c.rect(0,0,360,h,'#1a1a1a');c.text('光',40,130,280,340,'ming','#ffffff');c.text('LIGHTSPOT',410,120,560,120,'ant','#1a1a1a');c.text('看見城市的輪廓',410,290,560,64,'ming','#3a3a3a');ic(c,'glass',690,460,110,'#1a1a1a','#eceae4')
    elif i==11: c.grad('#062a4a','#0a86a8');[c.arc(512,900,R_,200,340,'#7fe6f0',5) for R_ in range(360,900,44)];c.text('東北角',50,60,620,220,'cact','#ffffff',bold=4);c.text('北宜九彎十八拐　直達頭城海岸',52,310,900,62,'heib','#e6fbff');c.circ(860,150,72,'#ffd98a')
    elif i==12: c.rect(0,0,w,h,'#c4161a');c.rect(24,24,w-48,h-48,None,0,'#ffd21e',8);c.text('開運彩',60,70,560,210,'hei','#ffd21e',bold=6);c.text('頭獎上看',640,90,320,70,'hei','#ffffff');c.text('3.8億',620,180,360,120,'ant' if 0 else 'hei','#ffffff',bold=4);c.text('好運彩券行　這裡中過',70,430,884,110,'hei','#ffffff',bold=3)
    elif i==13: c.grad('#2a1c5a','#c0407a');[c.rect(q*34,h-R.randrange(40,380),22,400,R.choice(['#ff5ac0','#ffb01e','#5ae0ff'])) for q in range(31)];c.text('西門音樂祭',40,60,944,190,'dela','#ffffff',sh='#2a0a3a',so=(7,8));c.text('8/12 – 8/14　全日免費',160,290,704,64,'hei','#ffe25a')
    elif i==14: c.rect(0,0,w,h,'#f7f5ef');c.rect(0,0,w,120,'#0f4aa8');c.text('急售　電梯三房',40,20,944,84,'hei','#ffffff',bold=2);c.text('1,680萬',60,160,904,230,'hei','#d5202a',bold=8);c.text('近捷運・採光佳・附車位',90,430,844,74,'hei','#1a1a1a');c.text(tel(R),260,540,504,72,'bar','#0f4aa8',bold=4);am=1.4
    else: c.grad('#dff3d2','#5aa84a');mount(c,330,['#4a9440','#2f7a34','#1c5a2a'],R);c.text('陽明山花季',50,50,800,190,'kai','#b3246a',bold=6,out='#ffffff',ow=7);c.text('2月中～3月底　請搭公車上山',52,270,760,56,'heib','#1c4a24');[ic(c,'flower',R.randrange(20,1000),R.randrange(400,620),R.randrange(14,34),R.choice(['#ff7ab0','#ffffff','#ff4a90']),'#ffd21e') for _ in range(60)]
    return age(c.i,R,'#7c8082',am)
def sheet(name,n,cols,f,q):
    im=[f(i) for i in range(n)];w,h=im[0].size;o=Image.new('RGB',(w*cols,h*((n+cols-1)//cols)))
    for i,m in enumerate(im): o.paste(m,((i%cols)*w,(i//cols)*h))
    o.save(f'{OUT}/{name}.webp',quality=q,method=4);o.save(f'{S}/{name}.png');import os;print(name,o.size,os.path.getsize(f'{OUT}/{name}.webp')//1024,'KB')
def menu(i):
    R=random.Random(i+60);L=[('#0a5a38','#ffffff','春水綠茶',['茉香綠茶 30','四季春 30','鮮奶茶 55','珍珠奶綠 50','冬瓜檸檬 45','多多綠 50','翡翠檸檬 50','甘蔗青茶 60']),('#fff8ea','#c61218','招牌小吃',['滷肉飯 35','焢肉飯 80','牛肉麵 160','乾麵 45','餛飩湯 40','燙青菜 35','滷蛋 15','豆干 20']),('#1c1a18','#f2e6cc','COFFEE',['美式 70','拿鐵 100','卡布奇諾 100','手沖單品 150','肉桂捲 80','司康 65','檸檬塔 120','氣泡飲 110']),('#b3130f','#ffe135','麻辣鍋物',['鴛鴦鍋 320','牛肉盤 280','羊肉盤 260','花枝漿 160','鴨血 60','手工餃 90','王子麵 25','啤酒 60'])]
    if i<4:
        b,t,h0,it=L[i];c=C(768,512,b);c.rect(8,8,752,496,None,8,t,3);c.text(h0,40,24,688,96,'kai' if i!=2 else 'ant',t,bold=3)
        for j,q in enumerate(it): n,pr=q.rsplit(' ',1);x=44+(j%2)*356;y=140+(j//2)*88;c.text(n,x,y,220,56,'heib',t,al='l');c.text(pr,x+230,y,84,56,'bar','#ffd21e' if b!='#fff8ea' else '#0d4aa6',bold=2,al='r')
    else:
        P=[('全面5折','週年慶','#d5202a','#ffffff'),('買一送一','限時三天','#ffd20a','#c8101a'),('新品上市','NEW','#0b8a90','#ffffff'),('刷卡分期','零利率','#0f4aa8','#ffffff'),('誠徵夥伴','時薪面議','#f6f3ea','#c61218'),('健康諮詢','免費量血壓','#0a7142','#ffffff'),('學生優惠','持證9折','#e2407c','#ffffff'),('公休','每週一','#f6f3ea','#222222')][i-4];c=C(384,512,P[2]);c.rect(12,12,360,488,None,6,P[3],4);c.text(P[0],30,70,324,150,'hei',P[3]);c.text(P[1],50,270,284,90,'hei',P[3]);ic(c,R.choice(['star','flower','bolt','leaf']),192,430,44,P[3],P[2])
    c.i.resize((c.w,c.h),Image.LANCZOS).save(f'{S}/menu{i}.png')
if 'm' in ONLY: [menu(i) for i in range(12)]
if 'h' in ONLY: sheet('signh',64,4,lambda i:hsign(i//4,i%4),82)
if 'v' in ONLY: sheet('signv',64,16,vsign,82)
if 'p' in ONLY: sheet('poster',16,4,poster,80)
print('改用後備字型:',sorted({f'{k}:{s}' for k,s in MISS}))
