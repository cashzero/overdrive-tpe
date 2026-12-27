# 字型子集：python font_subset.py <字型目錄> <輸出目錄> <文字檔...>；只留遊戲實際用到的字
import sys,os
from fontTools import subset
D,O,*F=sys.argv[1:];t=set(map(chr,range(32,127)))
for f in F:t|={c for c in open(f,encoding='utf8').read() if ord(c)>126 and c.isprintable()}
os.makedirs(O,exist_ok=True)
for src,out in(('WDXLLubrifontTC-Regular.ttf','lub'),('NotoSansTC_wght.ttf','noto')):
    o=subset.Options();o.flavor='woff2';o.layout_features=['kern','palt','vert'];o.notdef_outline=True;f=subset.load_font(f'{D}/{src}',o);s=subset.Subsetter(o);s.populate(text=''.join(sorted(t)));s.subset(f);subset.save_font(f,f'{O}/{out}.woff2',o);print(out,len(t),os.path.getsize(f'{O}/{out}.woff2')//1024,'KB')
