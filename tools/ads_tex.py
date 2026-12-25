# 街景招牌與看板圖集：python -I tools/ads_tex.py <assets 資料夾>。輸出 tex/ads.webp；格位要和 lm_kit.js 的 KTD 一致
import sys,glob,os,random
from PIL import Image,ImageDraw,ImageFont
A=sys.argv[1];W,H=2048,1024;im=Image.new('RGB',(W,H),'#222');d=ImageDraw.Draw(im)
f=lambda k:sorted(glob.glob(os.path.expanduser(f'~/.local/share/fonts/noto-tc/*{k}*')))[0];SA,SE=f('Sans'),f('Serif')
def T(t,x,y,z,c,F=SA,b=1):d.text((x,y),t,fill=c,font=ImageFont.truetype(F,z),anchor='mm',stroke_width=b,stroke_fill=c)
def R(x,y,w,h,c):d.rectangle([x,y,x+w-1,y+h-1],fill=c)
random.seed(3)
# 看板 512×340
R(0,0,512,340,'#1b1140');[d.ellipse([x-r,y-r,x+r,y+r],fill=c) for x,y,r,c in((400,120,150,'#e23c68'),(380,140,100,'#ff8a3c'),(430,90,50,'#ffd84a'))];T('看電影',150,120,92,'#fff',b=3);T('到西門町',150,215,60,'#ffd84a',b=2);T('CINEMA STREET',150,285,34,'#fff')
R(512,0,512,340,'#f4e3c8');[d.ellipse([512+300+i%5*34,190+i//5*30,512+326+i%5*34,216+i//5*30],fill='#3a2015') for i in range(15)];d.polygon([(790,60),(1000,60),(975,310),(815,310)],outline='#b98a5a',width=6);R(822,120,146,66,'#c89a6a');T('珍珠',650,110,96,'#5a2f18',b=3);T('奶茶',650,215,96,'#5a2f18',b=3)
R(1024,0,512,340,'#10204a')
for i in range(9):d.line([(1024,340),(1024+i*64+60,0)],fill=('#ff4d9a','#3cd0ff','#ffd23c')[i%3],width=10)
T('KTV',1290,130,150,'#fff',b=5);T('歡唱',1290,260,80,'#ffd23c',b=3)
R(1536,0,512,340,'#c4152c');T('西門町',1792,130,128,'#fff',b=4);T('XIMENDING',1792,250,66,'#ffe08a',b=2)
# 橫招牌
R(0,340,700,110,'#dfe3e4');T('PARTYWORLD',350,395,80,'#5b6468',b=2)
R(700,340,500,110,'#17181b');T('德立莊',860,395,74,'#e8e6e0');T('MIDTOWN',1080,395,40,'#e8e6e0')
R(1200,340,848,110,'#30383d');T('SOTETSU GRAND FRESA',1624,395,62,'#e6eaec')
for x,n in((0,'6'),(900,'1')):
    R(x,450,900,140,'#1c6b52');R(x,520,900,70,'#1f5fae');d.polygon([(x+720,450),(x+899,450),(x+899,589),(x+670,589)],fill='#f0c419');T('西門站',x+340,500,68,'#fff',b=2);T('XIMEN STATION',x+340,560,34,'#fff');T(n,x+810,520,120,'#1b1b1b',b=3)
R(1800,450,248,140,'#eceeee');T('新世界',1924,500,58,'#b5242c',b=2);T('大樓',1924,560,40,'#555')
R(0,590,400,150,'#ece8dc');R(8,598,384,134,'#2a221c');R(16,606,368,118,'#efece2');T('紅',90,665,84,'#16110d',SE,3);T('西門',200,665,40,'#16110d',SE,1);T('樓',310,665,84,'#16110d',SE,3)
R(400,590,500,150,'#15408a');T('西門町派出所',650,640,66,'#fff',b=2);T('POLICE',650,705,40,'#ffd23c')
R(900,590,560,150,'#e9ecee');T('廣告出租',1180,665,104,'#1f3f8f',b=4)
R(1460,590,588,150,'#146a4a');T('藥妝  眼鏡  潮流服飾',1754,640,54,'#fff',b=2);T('COSMETICS  OPTICAL  FASHION',1754,705,30,'#e8f2c0')
# 彩虹地景
for i,c in enumerate(('#d8343a','#ee8a2c','#f2d23a','#3d9a50','#2f66b5','#7a3f98')):R(0,740+i*284//6,W,284//6+1,c)
T('TAIPEI',1024,882,300,'#f4f4f0',b=10)
im.save(A+'/tex/ads.webp',quality=88,method=6)
