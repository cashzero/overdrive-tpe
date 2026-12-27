# 地標匾額與站名文字圖集：python -I lmk_text.py <fonts> <assets>
import sys,json,os
from PIL import Image,ImageDraw,ImageFont
F,A=sys.argv[1:3]
W,H=2048,2432
S=2
T=[ # 名稱,文字,字型,底色,字色,框色,寬高比,副標
('plaza','自由廣場','kai','#ecebe6','#1b3f86','#c9c6bb',4.2,''),
('music','國家音樂廳','kai','#12336e','#e6bd55','#c79a33',4.6,''),
('drama','國家戲劇院','kai','#12336e','#e6bd55','#c79a33',4.6,''),
('station','臺北車站','noto','#efe9dc','#b3121f','',6.2,'TAIPEI  MAIN  STATION'),
('sys','國父紀念館','kai','#3a1a10','#e6bd55','#c79a33',4.6,''),
('grand','圓山大飯店','kai','#7c1710','#f0c760','#c79a33',4.6,''),
('north','承恩門','kai','#cfc5ae','#2a231b','#8f8268',3.0,''),
('lungshan','龍山寺','kai','#15110d','#e8bd4c','#b98a2a',3.0,''),
('xingtian','行天宮','kai','#15110d','#e8bd4c','#b98a2a',3.0,''),
('npm','國立故宮博物院','kai','#12336e','#e6bd55','#c79a33',5.6,''),
('gong','天下為公','kai','#ecebe6','#1b3f86','#c9c6bb',4.2,''),
('arena','臺北小巨蛋','noto','#0a1222','#eaf4ff','',5.4,'TAIPEI ARENA'),
('dome','臺北大巨蛋','noto','#d6d9d9','#1f2a33','',5.4,'TAIPEI DOME'),
('pac','臺北表演藝術中心','noto','#aab0b2','#15181a','',8.0,''),
('tsazh','臺北國際航空站','noto','#aab2b5','#1d4f9e','',9.0,''),
('tsaen','TAIPEI INTERNATIONAL AIRPORT','noto','#aab2b5','#1d4f9e','',13.2,''),
('tsat2','臺北航空站','noto','#23418f','#eef0f2','',6.4,''),
('tsat2b','第二航站大廈','noto','#23418f','#eef0f2','',6.4,''),
('redhouse','西門紅樓','kai','#e6dcc6','#6c1f14','#8b3a28',4.2,''),
('yongle','永樂市場','kai','#e6dcc6','#6c1f14','#8b3a28',4.2,''),
('museum','國立臺灣博物館','kai','#c9bfa8','#2a231b','',6.0,''),
('library','國立臺灣大學圖書館','kai','#a6785a','#2a1a10','',8.0,''),
('tfam','臺北市立美術館','noto','#eceeec','#23282b','',8.0,'TAIPEI FINE ARTS MUSEUM'),
('s1','科技大樓','noto','#5c3a17','#ffffff','',6.4,'Technology Building'),
('s2','大安','noto','#5c3a17','#ffffff','',6.4,'Daan'),
('s3','忠孝復興','noto','#5c3a17','#ffffff','',6.4,'Zhongxiao Fuxing'),
('s4','南京復興','noto','#5c3a17','#ffffff','',6.4,'Nanjing Fuxing'),
('s5','中山國中','noto','#5c3a17','#ffffff','',6.4,'Zhongshan Junior High School'),
('s6','松山機場','noto','#5c3a17','#ffffff','',6.4,'Songshan Airport'),
('p_xiaoyou','小油坑','noto','#6b3f1d','#ffffff','#ffffff',3.0,'Xiaoyoukeng'),
('p_macao','馬槽橋','noto','#6b3f1d','#ffffff','#ffffff',3.0,'Macao Bridge'),
('p_shipai','石牌縣界','noto','#6b3f1d','#ffffff','#ffffff',3.0,'Shipai'),
('p_pinglin','坪林茶鄉','noto','#6b3f1d','#ffffff','#ffffff',3.0,'Pinglin'),
('p_jiuwan','九彎十八拐','noto','#6b3f1d','#ffffff','#ffffff',3.0,'Nine Turns'),
('p_jinshan','金山海岸','noto','#6b3f1d','#ffffff','#ffffff',3.0,'Jinshan Coast'),
('n5work','國道5號 施工中','noto','#e8720c','#17181a','#17181a',3.0,'ROAD WORK  •  CLOSED'),
('n5name','南港隧道','noto','#f1f1ec','#1c1f22','#1c1f22',2.2,'長 456 公尺'),
('n5a','隧道內禁止','noto','#a81d1a','#ffffff','',.24,''),
('n5b','變換車道','noto','#a81d1a','#ffffff','',.24,''),
('shut','施工封閉','noto','#c62419','#ffffff','#ffffff',3.0,'ROAD CLOSED'),
 ('p_toucheng','頭城','noto','#6b3f1d','#ffffff','#ffffff',3.0,'Toucheng'),
('ntu','國立臺灣大學','kai','#ded1b6','#211d1b','',5.4,''),
('daan','大安森林公園','kai','#344b40','#ffecc9','',5.4,'DAAN FOREST PARK'),
('mall','TAIPEI 101','barlow','#153333','#fff9e8','',6.0,''),
('cks','中正紀念堂','kai','#17366a','#f0c666','#c79a33',4.6,''),
('tsaclk','台北松山機場','kai','#ecebe5','#a9781c','',.17,''),
('stele','石牌','kai','#8d8a80','#8c1710','',.5,''),
]
im=Image.new('RGB',(W*S,H*S),'#808080');d=ImageDraw.Draw(im)
def font(n,px):
    f=ImageFont.truetype(f'{F}/{n}.ttf',px)
    if n=='noto':
        try:f.set_variation_by_axes([800])
        except Exception:pass
    return f
x=y=0;RH=134;R={}
for n,t,fn,bg,fg,fr,ar,sub in T:
    h=RH-10;w=int(h*ar)
    if ar<1:h=RH*2-10;w=int(h*ar)
    if x+w+10>W:x=0;y+=RH
    if ar<1 and y+h>H:raise SystemExit('full')
    a,b,c,e=x+5,y+5,x+5+w,y+5+h
    d.rectangle([(a-4)*S,(b-4)*S,(c+4)*S,(e+4)*S],fill=bg)
    if fr:d.rectangle([(a+5)*S,(b+5)*S,(c-5)*S,(e-5)*S],outline=fr,width=4*S)
    if ar<1:
        q=font(fn,int(w*.70*S))
        for i,ch in enumerate(t):d.text(((a+c)/2*S,(b+h*(.27+.46*i if len(t)==2 else (i+.5)/len(t)))*S),ch,font=q,fill=fg,anchor='mm')
    else:
        th=h*(.50 if sub else .70);q=font(fn,int(th*S));tw=q.getlength(t)
        m=w*S*.88
        if tw>m:q=font(fn,int(th*S*m/tw));tw=q.getlength(t)
        sp=min((m-tw)/max(1,len(t)),th*S*.28);tot=tw+sp*(len(t)-1);X=(a+c)/2*S-tot/2
        cy=(b+h*(.38 if sub else .5))*S
        for ch in t:d.text((X,cy),ch,font=q,fill=fg,anchor='lm');X+=q.getlength(ch)+sp
        if sub:
            q=font('barlow',int(h*.24*S));tw=q.getlength(sub)
            if tw>m:q=font('barlow',int(h*.24*S*m/tw))
            d.text(((a+c)/2*S,(b+h*.80)*S),sub,font=q,fill=fg,anchor='mm')
    R[n]=[round(a/W,5),round(b/H,5),round(c/W,5),round(e/H,5),round(w/h,3)]
    x+=w+10
print('rows used',y+RH,'of',H,len(R))
im=im.resize((W,H),Image.LANCZOS);im.save(f'{A}/tex/lmk.webp',quality=88,method=6)
json.dump(R,open(f'{A}/lmk.json','w'),separators=(',',':'))
print(os.path.getsize(f'{A}/tex/lmk.webp'))
im.resize((W//1,H//1)).save(sys.argv[3])
