#!/usr/bin/env python3
"""把新的山林系統套到專案。用法：python3 patches/woods/apply.py <專案根目錄> [--check]
先在暫存副本上套用並做語法檢查，全部成功才寫回；原檔備份到 <專案>/.woods-backup-<時間>/。
任何一個錨點對不上就中止，不會動到專案。"""
import sys,os,shutil,subprocess,tempfile,time
HERE=os.path.dirname(os.path.abspath(__file__));args=[a for a in sys.argv[1:] if not a.startswith('--')]
if len(args)!=1:sys.exit(__doc__)
DST=os.path.abspath(args[0]);CHECK='--check' in sys.argv
FILES=['src/props.js','src/world.js','index.dev.html','tools/check_overlap.mjs']
if os.path.exists(f'{DST}/src/woods.js'):sys.exit('已經套用過（src/woods.js 存在），未做任何更動')
_T=tempfile.TemporaryDirectory();R=_T.name;ORIG={}
for f in FILES:
    os.makedirs(os.path.dirname(f'{R}/{f}'),exist_ok=True);ORIG[f]=open(f'{DST}/{f}','rb').read();open(f'{R}/{f}','wb').write(ORIG[f])
shutil.copy(f'{HERE}/woods.js',f'{R}/src/woods.js')
def sub(f,pairs):
    p=f'{R}/src/{f}';s=open(p,encoding='utf8').read()
    for a,b in pairs:
        if s.count(a)!=1:sys.exit(f'{f} 的錨點對不上（出現 {s.count(a)} 次），未做任何更動：{a[:70]}')
        s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
sub('props.js',[
 ("{key:'leaf'+(o.k||''),vp:'attribute vec4 aX;varying vec3 vT;',","{key:'leaf'+(o.k||''),vp:'attribute vec4 aX;attribute float aAo;varying vec3 vT;'+fadeOf(o.f).vp,"),
 ("transformed.x+=w*k;transformed.z+=w*k*.7;vT=aX.rgb;}`,\n  fp:'varying vec3 vT;',map:'vec4 lt","transformed.x+=w*k;transformed.z+=w*k*.7;vT=aX.rgb*aAo;}`+fadeOf(o.f).vb,\n  fp:'varying vec3 vT;'+fadeOf(o.f).fp,map:fadeOf(o.f).map+'vec4 lt"),
 ("const palmMat=()=>patch(new T.MeshStandardMaterial({roughness:.6,side:T.DoubleSide}),{key:'palm',nosvf:1,vp:'","const palmMat=(k,f)=>patch(new T.MeshStandardMaterial({roughness:.6,side:T.DoubleSide}),{key:'palm'+k,nosvf:1,vp:fadeOf(f).vp+'"),
 ("  vb:`vC=aC;vLP=position;vec3 ip=vec3(instanceMatrix[3]);","  vb:fadeOf(f).vb+`vC=aC;vLP=position;vec3 ip=vec3(instanceMatrix[3]);"),
 ("  fp:'varying vec4 vC;varying vec3 vLP;varying vec2 vPh;float pRg;',\n  map:`","  fp:fadeOf(f).fp+'varying vec4 vC;varying vec3 vLP;varying vec2 vPh;float pRg;',\n  map:fadeOf(f).map+`"),
 ("const pal=palmGeo(0),palH=palmGeo(1);const bark=patch(new T.MeshStandardMaterial({map:TX.bark,roughness:.95}),{key:'bark',map:'{vec3 bk","const pal=palmGeo(0),palH=palmGeo(1);for(const k in G)for(const l of['l0','l1']){const b=G[k].l0.boundingBox;leafAO(G[k][l],Math.max(-b.min.x,b.max.x,-b.min.z,b.max.z)+.1,b.max.y+.2)}"),
])
p=f'{R}/src/props.js';s=open(p,encoding='utf8').read()
# 樹皮材質改成可帶淡化參數的函式
a=s.index("=texture2D(map,vMapUv*vec2(1.,2.)).rgb;",s.index('leafAO('));b=s.index("const lm=leafMat(),pm=palmMat();",a)
s=s[:a]+s[b+len("const lm=leafMat(),pm=palmMat();"):]
s=s.replace("const TCB=3.1;","const barkMat=f=>patch(new T.MeshStandardMaterial({map:TX.bark,roughness:.95}),{key:'bark'+(f?f.join():''),vp:fadeOf(f).vp,vb:fadeOf(f).vb,fp:fadeOf(f).fp,map:fadeOf(f).map+'{vec3 bk=texture2D(map,vMapUv*vec2(1.,2.)).rgb;diffuseColor.rgb=mix(vec3(dot(bk,vec3(.33))),bk,.45)*vec3(.80,.80,.76);}'});\nconst TCB=3.1;",1)
a=s.index("  WD.trees=L;const d=Q.tree;");b=s.index("\nconst nearRib=")
new='''  // 遠近層都留重疊帶，用互補抖動淡化：精細→次級（d-7~d）→替身圖（D-12~D）；重疊寬度大於重填延遲
  WD.trees=L;const d=Q.tree,D=Q.det*.58,f0=[0,0,d-7,d],f1=[d-7,d,D-12,D],lm0=leafMat({k:'0',f:f0}),lm1=leafMat({k:'1',f:f1}),bk0=barkMat(f0),bk1=barkMat(f1);
  ['camphor','luan','gum'].forEach((k,i)=>{const l=L[[0,2,3][i]],n1=Math.max(1,d-16);new Inst(G[k].b0,bk0,l,{dist:d,max:130,cast:1,sort:1});new Inst(G[k].l0,lm0,l,{dist:d,max:130,cast:1,extra:1,sort:1});new Inst(G[k].b1,bk1,l,{near:n1,dist:D,max:700});new Inst(G[k].l1,lm1,l,{near:n1,dist:D,max:520,cast:1,extra:1,sort:1})});
  const pd=Q.tree*1.35,PD=Q.det*1.5;new Inst(pal,palmMat('1',[pd-7,pd,PD-20,PD]),L[1],{near:pd-16,dist:PD,max:420,cast:1});new Inst(palH,palmMat('0',[0,0,pd-7,pd]),L[1],{dist:pd,max:70,cast:1,sort:1});
  // 替身圖：由上面同一批模型烘焙
  bakeWoods(G,pal);const pg=new T.PlaneGeometry(1,1),far=[[],[]];L.forEach((l,k)=>{for(const t of l)far[k===1?1:0].push({x:t.x,y:t.y,z:t.z,a:0,s:t.s,sy:t.sy,e:[t.e?.[0]||1,t.e?.[1]||1,t.e?.[2]||1,k+(((t.a||0)/TAU%1+1)%1)*.999]})});
  new Inst(pg,WOOD.mat([D-12,D],'t'),far[0],{near:D-28,dist:900,max:9000,cell:64,extra:1,noH:1});new Inst(pg,WOOD.mat([PD-20,PD],'p'),far[1],{near:PD-36,dist:900,max:3000,cell:64,extra:1,noH:1});
  WD.forest=woods(G)}'''
s=s[:a]+new+s[b:]
# 移除舊的撒樹函式
a=s.index("// 山林：啟用遠山樹冠（CANOPY）");b=s.index("// ── 路燈、號誌、招牌\n",a);s=s[:a]+s[b:]
open(p,'w',encoding='utf8').write(s)
# world.js：換掉程序圖案與殼層
p=f'{R}/src/world.js';s=open(p,encoding='utf8').read()
a=s.index("// ── 遠山樹冠：程序烘焙");b=s.index("function buildTerrain(cover){")
fp='''// ── 山林地表：用同一批 3D 樹俯拍的林冠貼圖（見 woods.js），近處是林下暗部，遠處就是林冠本身
const CANOPY=1,CANOPY_FP=`
uniform sampler2D tCanA,tCanB;
${WD_TINT}${DESAT}
void canopy(vec3 wp,vec3 gN,out vec3 col,out vec3 wn,out float ao){
  float cd=length(wp-cameraPosition);vec2 p=wp.xz;
  // 兩組不同角度與比例，以大塊雜訊挑選，看不出拼貼重複
  vec2 u0=p/64.,u1=mat2(.574,.819,-.819,.574)*p/81.+.37;float k=smoothstep(.44,.56,texture2D(uNoise,p*.0043).b);
  vec4 a0=texture2D(tCanA,u0),a1=texture2D(tCanA,u1),n0=texture2D(tCanB,u0),n1=texture2D(tCanB,u1);
  vec3 c=mix(a0.rgb*a0.rgb,a1.rgb*a1.rgb,k);vec2 m0=n0.gb*2.-1.,m1=(n1.gb*2.-1.)*mat2(.574,.819,-.819,.574);vec2 m=mix(m0,m1,k);ao=mix(n0.a,n1.a,k);
  // 斜看時只看得到樹頂，樹縫變淡
  float gz=clamp(abs(dot(normalize(wp-cameraPosition),gN)),0.,1.);ao=mix(mix(ao,1.,.35),ao,smoothstep(.1,.6,gz));
  float fl=smoothstep(${(WOOD.R0*.5).toFixed(1)},${WOOD.R1.toFixed(1)},cd);
  col=wdSat(c*wdTint(p))*mix(.42,1.,fl);ao*=mix(.45,1.,fl);
  wn=normalize(gN*.9+vec3(m.x,.25,m.y));
}
`;
function bakeCanopy(){TX.canA=TX.canB=TX.concD}
'''
s=s[:a]+fp+s[b:]
def r(x,y,n=1):
    global s
    assert s.count(x)==n,(s.count(x),x[:80]);s=s.replace(x,y)
r("float cm=smoothstep(170.,290.,cd);\n     if(cm>.01)","float cm=1.;\n     if(cm>.01)")
r("vec3 cc;canPOM(vWP,wTN,cMask,cc,cWN,cSh,cAO);","vec3 cc;canopy(vWP,wTN,cc,cWN,cAO);")
r("vec3 cc;canPOM(vWP,wTN,fMask,cc,cWN,cSh,cAO);f=mix(f,cc,smoothstep(14000.,4000.,length(vWP-cameraPosition))*.88+.12);","vec3 cc;canopy(vWP,wTN,cc,cWN,cAO);f=cc;")
r("  if(CAN_SH)buildCanopyShells(cover);\n","  WOOD.tu=[u];\n")
a=s.index("\n   if(WD.canopy&&!all)");b=s.index("}}}}\n",a);s=s[:a]+"}}\n"+s[b+5:]
r("  const fm=patch(new T.MeshStandardMaterial({roughness:.95}),CANOPY?{","  const fu={tCanA:{value:TX.canA},tCanB:{value:TX.canB}};WOOD.tu.push(fu);const fm=patch(new T.MeshStandardMaterial({roughness:.95}),CANOPY?{")
r("u:{tCanA:{value:TX.canA},tCanB:{value:TX.canB}},fp:CANOPY_FP,","u:fu,fp:CANOPY_FP,")
open(p,'w',encoding='utf8').write(s)
p=f'{R}/index.dev.html';s=open(p,encoding='utf8').read();t='<script src="src/world.js"></script>';assert s.count(t)==1
open(p,'w',encoding='utf8').write(s.replace(t,'<script src="src/woods.js"></script>'+t))

p=f'{R}/tools/check_overlap.mjs';s=open(p,encoding='utf8').read()
if "'woods'" not in s:
    if s.count("'tex','world'")!=1:sys.exit('check_overlap.mjs 的腳本清單對不上，未做任何更動')
    open(p,'w',encoding='utf8').write(s.replace("'tex','world'","'tex','woods','world'"))
for f in ['src/woods.js','src/props.js','src/world.js']:subprocess.run(['node','--check',f'{R}/{f}'],check=True)
if CHECK:sys.exit(print('檢查通過，可以套用（未寫入）') or 0)
for f in FILES:
    if open(f'{DST}/{f}','rb').read()!=ORIG[f]:sys.exit(f'{f} 在套用途中被改動，未做任何更動，請重跑')
B=f"{DST}/.woods-backup-{time.strftime('%m%d-%H%M%S')}"
for f in FILES:
    os.makedirs(os.path.dirname(f'{B}/{f}'),exist_ok=True);open(f'{B}/{f}','wb').write(ORIG[f])
for f in FILES+['src/woods.js']:shutil.copyfile(f'{R}/{f}',f'{DST}/{f}')
print('已套用；備份在 '+B)
