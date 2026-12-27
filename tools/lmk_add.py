# 只把圖集裡還沒有的匾額補進空位（不重畫既有的）：python -I lmk_add.py <NotoSansTC.ttf> <assets>
import sys,json,re,ast
from PIL import Image,ImageDraw,ImageFont
F,A=sys.argv[1:3];s=open('tools/lmk_text.py').read()
T=ast.literal_eval(re.search(r"^T=(\[.*?^\])",s,re.S|re.M).group(1));R=json.load(open(A+'/lmk.json'));im=Image.open(A+'/tex/lmk.webp').convert('RGB');W,H=im.size;S=4;RH=134
def font(px):
    f=ImageFont.truetype(F,px);f.set_variation_by_axes([800]);return f
box=[(q[0]*W,q[1]*H,q[2]*W,q[3]*H) for q in R.values()];n=0
def place(w,h):
    for y in range(5,H-h-5,3):
        x=5
        while x+w<W-5:
            c=[b for b in box if b[0]-10<x+w and b[2]+10>x and b[1]-10<y+h and b[3]+10>y]
            if not c: return x,y
            x=int(max(b[2] for b in c))+11
    raise SystemExit('圖集已滿')
for k,t,fn,bg,fg,fr,ar,sub in T:
    if k in R: continue
    if fn!='noto': print('略過（缺字型）',k);continue
    h=RH-10 if ar>=1 else RH*2-10;w=int(h*ar);x,y=place(w,h);g=Image.new('RGB',((w+8)*S,(h+8)*S),bg);d=ImageDraw.Draw(g);o=4*S
    if fr: d.rectangle([o+4*S,o+4*S,o+(w-4)*S,o+(h-4)*S],outline=fr,width=3*S)
    if ar<1:
        q=font(int(min(w*.8,h/len(t)*.86)*S))
        for i,ch in enumerate(t): d.text((o+w/2*S,o+h*(i+.5)/len(t)*S),ch,font=q,fill=fg,anchor='mm')
    else:
        th=h*(.46 if sub else .68)*S;q=font(int(th));tw=q.getlength(t);m=w*S*.86
        if tw>m: q=font(int(th*m/tw))
        d.text((o+w/2*S,o+h*(.40 if sub else .5)*S),t,font=q,fill=fg,anchor='mm')
        if sub:
            q=font(int(h*.19*S));tw=q.getlength(sub)
            if tw>m: q=font(int(h*.19*S*m/tw))
            d.text((o+w/2*S,o+h*.78*S),sub,font=q,fill=fg,anchor='mm')
    im.paste(g.resize((w+8,h+8),Image.LANCZOS),(x-4,y-4));R[k]=[round(x/W,5),round(y/H,5),round((x+w)/W,5),round((y+h)/H,5),round(w/h,3)];box.append((x,y,x+w,y+h));n+=1;print(k,x,y,w,h)
if n: im.save(A+'/tex/lmk.webp',quality=90,method=6);json.dump(R,open(A+'/lmk.json','w'),separators=(',',':'))
