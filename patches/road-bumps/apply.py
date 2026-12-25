#!/usr/bin/env python3
"""路面起伏與伸縮縫。用法：python3 patches/road-bumps/apply.py <專案根目錄> [--check]
以錨點小範圍替換 src/ 的 world、road、physics、main、audio 五個檔，並放入 tools/test_bumps.mjs。
任何錨點對不上、語法檢查不過、或檔案在途中被別人改動，就中止且不寫入；原檔備份到 <專案>/.bumps-backup-<時間>/。"""
import sys,os,shutil,subprocess,tempfile,time
HERE=os.path.dirname(os.path.abspath(__file__));args=[a for a in sys.argv[1:] if not a.startswith('--')]
if len(args)!=1:sys.exit(__doc__)
DST=os.path.abspath(args[0]);CHECK='--check' in sys.argv;F=['world','road','physics','main','audio']
rd=lambda n:open(f'{DST}/src/{n}.js',encoding='utf8',newline='').read()
ORIG={n:rd(n) for n in F};S=dict(ORIG)
if 'const bEv=' in S['world']:sys.exit('已經套用過，未做任何更動')
def sub(s,a,b,n=1):
    if s.count(a)!=n:sys.exit(f'錨點對不上（應為 {n} 次，出現 {s.count(a)} 次），未做任何更動：{a[:90]}')
    return s.replace(a,b)
w,r=S['world'],S['road']
a=w.index("// 路面起伏（公尺）：長波沉陷");b=w.index("const GND={hf:null")
w=w[:a]+r'''// 路面起伏（公尺）：平時平順，偶爾才有一處沉陷、隆起或坑補。位置、大小、深淺都由雜湊決定，沒有固定間隔，且好壞路段成群
// k 為路面等級（BK_）：市區／山路 1、快速道路與匝道 .35、國道 .08。BMP 與著色器的 bmp() 同一套整數雜湊，畫面與輪下是同一個坑
const HWY=r=>r.t==='J'||r.n==='汐五高架'||r.n==='國道3號甲線',BK_={st:1,xw:.35,hw:.08};
const bHs=(i,j,s)=>{let n=Math.imul(i,73856093)^Math.imul(j,19349663)^Math.imul(s,83492791);n=Math.imul(n^n>>>16,0x85ebca6b);n=Math.imul(n^n>>>13,0xc2b2ae35);return(n^n>>>16)>>>0};
// 一層事件：每格（邊長 S）至多一處，出現率 pr；格邊不落在事件上，所以只查一格
const bEv=(x,z,k,S,s,pr,r0,r1,A,up)=>{const i=Math.floor(x/S),j=Math.floor(z/S),n=bHs(i,j,s),g=(bHs(i>>2,j>>2,s+9)&255)/255,p=pr*k*(.2+2.4*g*g),w=(n>>>24)/255;if(w>=p)return 0;
  const R=r0+(r1-r0)*((n>>>16&255)/255),dx=x-i*S-R-(S-2*R)*((n&255)/255),dz=z-j*S-R-(S-2*R)*((n>>>8&255)/255),a=(n>>>12&15)*.3927,c=Math.cos(a),q=Math.sin(a),u=dx*c+dz*q,v=(dz*c-dx*q)*1.6,t=1-(u*u+v*v)/(R*R);if(t<=0)return 0;const m=w/p;return t*t*t*A*(.3+.7*m*m)*((n>>>3&15)<up*16?1:-1)};
const bVn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),f=q=>q*q*q*(q*(q*6-15)+10),a=f(x-i),b=f(z-j),h=(m,n)=>(bHs(i+m,j+n,5)&255)/127.5-1;return lerp(lerp(h(0,0),h(1,0),a),lerp(h(0,1),h(1,1),a),b)};
const BMP=(x,z,k=1)=>{const a=x*.857+z*.515,b=z*.857-x*.515,c=x*.342-z*.94,d=z*.342+x*.94;return k*.0016*bVn(a/9,b/9)+(.25+.75*k)*(bEv(a,b,k,26,1,.62,3.5,7.5,.052,.35)+bEv(c,d,k,8.5,2,.14,.5,1.3,.026,.1))};
const BMPF=`uint bHs(ivec2 c,int s){uint n=uint(c.x)*73856093u^uint(c.y)*19349663u^uint(s)*83492791u;n=(n^(n>>16))*0x85ebca6bu;n=(n^(n>>13))*0xc2b2ae35u;return n^(n>>16);}
float bEv(vec2 p,float k,float S,int s,float pr,float r0,float r1,float A,float up){ivec2 c=ivec2(floor(p/S));uint n=bHs(c,s);float g=float(bHs(c>>2,s+9)&255u)/255.,q=pr*k*(.2+2.4*g*g),w=float(n>>24)/255.;if(w>=q)return 0.;
 float R=r0+(r1-r0)*float((n>>16)&255u)/255.;vec2 d=p-vec2(c)*S-R-(S-2.*R)*vec2(float(n&255u),float((n>>8)&255u))/255.;float a=float((n>>12)&15u)*.3927,o=cos(a),i=sin(a);vec2 e=vec2(d.x*o+d.y*i,(d.y*o-d.x*i)*1.6);float t=1.-dot(e,e)/(R*R);if(t<=0.)return 0.;float m=w/q;return t*t*t*A*(.3+.7*m*m)*(float((n>>3)&15u)<up*16.?1.:-1.);}
float bVh(ivec2 c){return float(bHs(c,5)&255u)/127.5-1.;}
float bVn(vec2 p){ivec2 i=ivec2(floor(p));vec2 f=p-vec2(i);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(bVh(i),bVh(i+ivec2(1,0)),f.x),mix(bVh(i+ivec2(0,1)),bVh(i+ivec2(1,1)),f.x),f.y);}
float bmp(vec2 p,float k){vec2 a=vec2(p.x*.857+p.y*.515,p.y*.857-p.x*.515),c=vec2(p.x*.342-p.y*.94,p.y*.342+p.x*.94);return k*.0016*bVn(a/9.)+(.25+.75*k)*(bEv(a,k,26.,1,.62,3.5,7.5,.052,.35)+bEv(c,k,8.5,2,.14,.5,1.3,.026,.1));}`;
'''+w[b:]
a=w.index("  // 柏油面的起伏：市區／山路全幅");b=w.index("h+=k*BMP(x,z);",a)
w=w[:a]+r'''  // 柏油面的起伏：依道路等級（見 BMP）；橋面另有伸縮縫（見 xwJoint／bridgeJoints），o.jn／o.jd 回報最近的一道與距離；孔蓋四周下陷
  rough(x,z,b,o){let k=BK_.st,h=0,J=null,f=9;if(b){const r=b.s.r;if(r.t!=='M'){k=HWY(r)?BK_.hw:BK_.xw;J=r.js?.[b.s.i];if(J)f=r.s[b.s.i]+b.t*b.s.l-J.s}}
    else{const l=this.jb?.at(x,z);if(l)for(const q of l){const dx=x-q.x,dz=z-q.z,d=dx*q.tx+dz*q.tz;if(Math.abs(d)<2.4&&Math.abs(dz*q.tx-dx*q.tz)<q.w&&Math.abs(d)<Math.abs(f)){J=q;f=d}}}
    if(J){if(o){o.jn=J;o.jd=f}if(Math.abs(f)<.7)h-=J.k*(.016*Math.exp(-f*f/.05)-.008*Math.exp(-((Math.abs(f)-.34)**2)/.02))}'''+w[b:]
w=sub(w,"h+=k*BMP(x,z);","h+=BMP(x,z,k);")
w=sub(w,"o.ro=0;if(sf===0&&y>-900)y+=o.ro=this.rough(x,z,r&&r.y>y-.02?r:null);","o.ro=0;o.jn=null;if(sf===0&&y>-900)y+=o.ro=this.rough(x,z,r&&r.y>y-.02?r:null,o);")
w=sub(w,"  for(let a=0;a<n-1;){let b=a+1;while(b<n-1&&r.s[b]-r.s[a]<170","  r.js=xwJoint(r,i=>!tu(i)&&!lo(i)&&!sol(i)&&!under[i]&&!under[i+1]);\n  for(let a=0;a<n-1;){let b=a+1;while(b<n-1&&r.s[b]-r.s[a]<170")
w=sub(w,"(op[1][k]===true?2:0),0]},r.sd,4,","(op[1][k]===true?2:0),r.js[k]?.s??-1]},r.sd,4,")
w=sub(w,"[-1e5,1e5,0,r.s.at(-1)],(RB.indexOf(r)*.61803)%1","[-1e5,1e5,0,r.t==='T'?-1:r.s.at(-1)],(RB.indexOf(r)*.61803)%1")
w=sub(w,"// 梁深：引道段離地不高時",r'''// 伸縮縫：只在真正架空的橋面（up）。橋台處必有一道、落差較明顯；中間每 72 m 一格、格內位置不固定，偶爾一道老舊的較響
// 每段橋面至多一道，放在段中央附近；著色器（aX.w）、輪下高低差、聲音都用同一個位置。k＝強度
function xwJoint(r,up){const n=r.s.length-1,J=new Array(n).fill(null),sd=Math.round(r.sd*1024),hw=HWY(r)?.72:1;let last=-99;
  for(let i=0;i<n;i++){if(!up(i)||r.s[i+1]-r.s[i]<2)continue;const h=bHs(i,sd,8),a=(h&255)/255,b=(h>>>8&255)/255,s=lerp(r.s[i],r.s[i+1],.35+.3*a);let k=0;
    if(i&&!up(i-1)||i<n-1&&!up(i+1))k=.95+.35*b;else{const j=Math.floor(s/72),t=(j+.5)*72+((bHs(j,sd,7)&255)/255-.5)*36;if(t>=r.s[i]&&t<r.s[i+1])k=b<.14?1.15:.5+.35*b}
    if(k&&s-last>=16){J[i]={s,k:k*hw};last=s}}return J}
// 平面道路的跨河橋：橋台與橋中的伸縮縫（鋼梳齒＋混凝土帶），同時登記給輪下查詢
function bridgeJoints(){const g=new GB({position:3,normal:3,color:3}),q={};GND.jb=new Hash(16);let n=0;
  for(const e of NAV.E){if(!'ABCDEF'.includes(e.t)||!e.flat)continue;const A=Math.max(e.ta||0,.5)+1.5,B=e.L-Math.max(e.tb||0,.5)-1.5,wet=s=>{NAV.at(e,s,q);return GND.terr(q.x,q.z)<-1.2};let a=-1,b=-1;const R=[];
    for(let s=A;s<=B;s+=2){if(wet(s)){if(a<0)a=s;b=s}else if(a>=0&&s-b>8){R.push([a,b]);a=-1}}if(a>=0)R.push([a,b]);
    for(const[s0,s1]of R){if(s1-s0<10)continue;const S=[];if(s0>A+1)S.push([s0-1.5,1]);for(let j=Math.floor(s0/72);j*72<s1;j++){const t=(j+.5)*72+((bHs(j,e.i,7)&255)/255-.5)*36;if(t>s0+16&&t<s1-16)S.push([t,0])}if(s1<B-2)S.push([s1+1.5,1]);
      for(const[s,ab]of S){NAV.at(e,s,q);if(GND.rib(q.x,q.z,.6,.8))continue;const h=(bHs(Math.round(s*4),e.i,8)&255)/255,k=ab?.95+.35*h:h<.14?1.15:.5+.35*h,w=e.w-.05,N=[-q.tz,q.tx];
        GND.jb.add(q.x-Math.abs(N[0])*w-3,q.z-Math.abs(N[1])*w-3,q.x+Math.abs(N[0])*w+3,q.z+Math.abs(N[1])*w+3,{x:q.x,z:q.z,tx:q.tx,tz:q.tz,w:e.w,k});n++;
        const band=(d0,d1,y,c)=>g.quad(...[[-w,d0],[-w,d1],[w,d1],[w,d0]].map(([o,d])=>g.v({position:[q.x+N[0]*o+q.tx*d,y,q.z+N[1]*o+q.tz*d],normal:[0,1,0],color:[c,c,c]})).reverse());
        band(-.42,-.19,.016,.24);band(.19,.42,.016,.24);band(-.19,-.15,.017,.20);band(.15,.19,.017,.20);band(-.15,.15,.016,.030)}}}
  if(g.n)addMesh(g.build(),patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.8,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-14}),{key:'bjt',base:'vWP.y'}));WD.bjN=n}
// 梁深：引道段離地不高時''')
w=sub(w,"function buildBridges(){const con=","function buildBridges(){bridgeJoints();const con=")
w=sub(w,"const K=KN(LN(a+1)),g=","const K=KN(LN(a+1)),_h=HWY(r)&&(K[3]|=RF.HWY),g=")
r=sub(r,"OW:1024,CF:2048}","OW:1024,CF:2048,HWY:4096}")
r=sub(r,"bh=bmp(vWP.xz)*fd;","bh=bmp(vWP.xz,BK)*fd;",2)
r=sub(r,"bh=bmp(vWP.xz+wsh)*fd;","bh=bmp(vWP.xz+wsh,BK)*fd;",2)
r=sub(r,"bgr=vec2(bmp(vWP.xz+wsh+vec2(.12,0.)),bmp(vWP.xz+wsh+vec2(0.,.12)))*fd;","bgr=vec2(bmp(vWP.xz+wsh+vec2(.12,0.),BK),bmp(vWP.xz+wsh+vec2(0.,.12),BK))*fd;",2)
r=sub(r,"float fd=(1.-smoothstep(55.,120.,dd))*BK,","float fd=1.-smoothstep(55.,120.,dd),",2)
r=sub(r,"#define BK 1.\n","#define BK ${BK_.st.toFixed(2)}\n")
r=sub(r,"#define BK ((int(vK.w+.5)&128)!=0?.5:1.)","#define BK ((int(vK.w+.5)&4096)!=0?${BK_.hw.toFixed(2)}:(int(vK.w+.5)&128)!=0?${BK_.xw.toFixed(2)}:${BK_.st.toFixed(2)})")
r=sub(r,"float f=mod(s+sd*30.,38.)-19.;float J=","float f=s-vX.w;float J=")
S['world']=w;S['road']=r
p=S['physics']
p=sub(p,"w.surf=g.surf;w.ro=g.ro||0}","w.surf=g.surf;w.ro=g.ro||0;if(g.jn&&g.jn===w.jn&&w.jd*g.jd<=0&&w.jd!==g.jd)this.onJoint?.(g.jn,i);w.jn=g.jn;w.jd=g.jd}")
S['physics']=p
p=S['main']
p=sub(p,"c.onHit=(j,x,y,z,kind,ag)=>this.hit(c,j,x,y,z,kind,ag);","c.onHit=(j,x,y,z,kind,ag)=>this.hit(c,j,x,y,z,kind,ag);c.onJoint=(q,i)=>this.joint(c,q,i);")
p=sub(p,"  st:{},\n  place(","""  // 壓過伸縮縫：前後軸各一下，聲音、鏡頭與手把同步；左右輪只算一次
  joint(c,q,i){const a=i>>1,t=U.uTime.value,k=c.jT??=[[],[]];if(!c.W[i].on||k[a][0]===q&&t-k[a][1]<.5)return;k[a]=[q,t];const v=q.k*sstep(1.5,24,c.spd);if(v<.05)return;AUD.joint(v,a);CAM.jk=v*(a?.8:1);CAM.jt=0;rumble(v*.22,v*.5,50)},
  st:{},
  place(""")
p=sub(p,"  if(CAM.mode>=2){const hood=CAM.mode===2;","  CAM.jt=(CAM.jt??9)+dt;const jp=CAM.jt<.4?CAM.jk*Math.sin(CAM.jt*75)*Math.exp(-CAM.jt*20)*.0045:0; // 伸縮縫的短促震動\n  if(CAM.mode>=2){const hood=CAM.mode===2;")
p=sub(p,"c.rotateZ(clamp(-car.latG*.012,-.02,.02));","c.rotateZ(clamp(-car.latG*.012,-.02,.02));c.rotateX(jp);")
p=sub(p,"c.rotateZ(clamp(-car.latG*.016,-.03,.03)+jx*.02);","c.rotateZ(clamp(-car.latG*.016,-.03,.03)+jx*.02);c.rotateX(jp*.5);")
S['main']=p
p=S['audio']
p=sub(p,"  thunder(){","  joint(v,a){v*=CAM.mode>=2?1.2:1;this.burst(240,.9,.085,.42*v,'lowpass',70);this.tone(a?62:70,.075,.34*v,'sine',40);this.burst(1250,1.4,.022,.07*v)}, // 伸縮縫：a 0 前軸 1 後軸\n  thunder(){")
S['audio']=p

with tempfile.TemporaryDirectory() as t:
    for n in F:
        p=f'{t}/{n}.js';open(p,'w',encoding='utf8',newline='').write(S[n]);subprocess.run(['node','--check',p],check=True)
if CHECK:sys.exit(print('檢查通過，可以套用（未寫入）') or 0)
if any(rd(n)!=ORIG[n] for n in F):sys.exit('檔案在套用途中被改動，未做任何更動，請重跑')
B=f"{DST}/.bumps-backup-{time.strftime('%m%d-%H%M%S')}";os.makedirs(B+'/src')
for n in F:open(f'{B}/src/{n}.js','w',encoding='utf8',newline='').write(ORIG[n])
for n in F:open(f'{DST}/src/{n}.js','w',encoding='utf8',newline='').write(S[n])
shutil.copyfile(f'{HERE}/test_bumps.mjs',f'{DST}/tools/test_bumps.mjs');print('已套用；備份在 '+B)
