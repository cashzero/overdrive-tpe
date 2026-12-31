// ───────── 松山文創園區（松山菸廠）、臺北文創大樓、大巨蛋園區影城棟與雙塔：依正射影像、街景與實景照片 ─────────
// 遊戲裡這一帶南北只有實地的四成多，所以縮短長度與開間數，樓高、柱距、門窗照實際尺寸
// 廠房共用元件（日治時期磚造／水泥廠房都能用；b＝主體、D＝細部，立面函式的本地座標 +z 朝外）：
//   syRoof 斜屋頂（山牆或四坡，瓦或金屬）；syWin 格子窗；syRow 一整排開窗牆（壁柱、腰線、簷線）；syGable 山牆
//   syBl 灌木球輪廓（給 lathe）；材質 t(29,週期) 波浪拼花鋪面
const SY={conc:'#9f998c',tile:'#4b4f52',metal:'#5d6771',win:'#1d2526',mu:'#3b4038',tan:'#a89b80',white:'#d9d7ce'};
{const D=(k,w,h,f)=>ltDef(k,w,h,f),ser='"Noto Serif TC","Times New Roman",serif';
 D('sy_park',760,230,(g,w,h)=>{ltFit(g,'松山文創園區',w/2,h*.38,w*.94,h*.52,{col:'#f4f1ec'});ltFit(g,'Songshan Cultural and Creative Park',w/2,h*.80,w*.94,h*.2,{col:'#f4f1ec',wt:600})});
 D('sy_tnh',900,110,(g,w,h)=>ltFit(g,'臺北文創  TAIPEI NEW HORIZON',w/2,h*.54,w*.97,h*.8,{col:'#e9e7e1',wt:700}));
 D('sy_esl',760,110,(g,w,h)=>ltFit(g,'誠品生活  the eslite spectrum',w/2,h*.54,w*.97,h*.8,{col:'#f1efe9',ff:ser}));
 D('sy_twm',560,130,(g,w,h)=>ltFit(g,'台灣大哥大',w/2,h*.54,w*.97,h*.86,{col:'#d8402c',wt:800}));
 D('sy_far',420,120,(g,w,h)=>ltFit(g,'遠雄人壽',w/2,h*.54,w*.95,h*.84,{col:'#1f9a94',wt:800}));}
// 斜屋頂：矩形平面，長向為脊；y 牆頂、h 升起、ov 出檐、hip 四坡
function syRoof(b,x0,z0,x1,z1,y,h,o={}){const{ov=.7,oe=ov,hip=0,tw=.32,col=SY.tile,ty=18,r=.55,fc='#57534a',rg=col,ax=x1-x0>z1-z0?0:1}=o,L0=ax?z0:x0,L1=ax?z1:x1,C0=ax?x0:z0,C1=ax?x1:z1,m=(C0+C1)/2,hw=(C1-C0)/2,k=h/hw,yo=y-ov*k,Y=y+h;
  const p=(l,c,Y)=>ax?[c,Y,l]:[l,Y,c],q=(A,B,C,D)=>ax?b.quad(B,A,D,C):b.quad(A,B,C,D),r0=hip?L0+hw*hip:L0-oe,r1=hip?L1-hw*hip:L1+oe,e0=hip?L0-ov:L0-oe,e1=hip?L1+ov:L1+oe;
  const face=(d,f)=>{const S=[[p(e0,C1+ov,yo-d),p(e1,C1+ov,yo-d),p(r1,m,Y-d),p(r0,m,Y-d)],[p(e1,C0-ov,yo-d),p(e0,C0-ov,yo-d),p(r0,m,Y-d),p(r1,m,Y-d)]];if(hip)S.push([p(e0,C0-ov,yo-d),p(e0,C1+ov,yo-d),p(r0,m,Y-d),p(r0,m,Y-d)],[p(e1,C1+ov,yo-d),p(e1,C0-ov,yo-d),p(r1,m,Y-d),p(r1,m,Y-d)]);for(const s of S)f?q(s[1],s[0],s[3],s[2]):q(...s)};
  b.c(col,r).t(ty,tw);face(0);b.c(fc,.8).t(0);face(.16,1);
  for(const c of[C0-ov,C1+ov])b.bar([p(e0,c,yo-.2),p(e1,c,yo-.2)],.12,.26);if(hip)for(const l of[e0,e1])b.bar([p(l,C0-ov,yo-.2),p(l,C1+ov,yo-.2)],.12,.26);else for(const l of[e0,e1])for(const s of[-1,1])b.bar([p(l,m+s*(hw+ov),yo-.18),p(l,m,Y-.18)],.14,.26);
  b.c(rg,r).t(0).bar([p(r0,m,Y-.06),p(r1,m,Y-.06)],.42,.26);if(hip)for(const[l,rr]of[[e0,r0],[e1,r1]])for(const c of[C0-ov,C1+ov])b.bar([p(l,c,yo-.02),p(rr,m,Y-.04)],.3,.2);return b}
// 格子窗：x 中心、y 窗台
function syWin(b,D,x,y,w,h,o={}){const{nx=4,ny=3,fr=SY.conc,gl=SY.win,mu=SY.mu,d=.16,hood=0}=o;b.push(x,y,0);b.c(gl,.12).t(0).quad([-w/2,0,.03],[w/2,0,.03],[w/2,h,.03],[-w/2,h,.03]);b.c(fr,.82).t(0);for(const s of[-1,1])b.box(s*(w/2+.09),0,d/2,.18,h,d);b.box(0,h,d/2,w+.36,.2,d).box(0,-.16,d*.75,w+.5,.16,d*1.5);if(hood)b.box(0,h+.32,.38,w+.7,.12,.76);b.pop();
  D.push(x,y,0);D.c(mu,.6).t(0);for(let i=0;i<=nx;i++)D.box(-w/2+.03+i*(w-.06)/nx,0,.07,i%nx?.05:.09,h,.06);for(let i=0;i<=ny;i++)D.box(0,i*(h-.06)/ny,.07,w,.06,.06);D.pop();return b}
// 一排開窗牆：len 寬、n 間、F=[[窗台高,窗高]…]；door=[間號] 改成門
function syRow(b,D,len,n,F,H,o={}){const s=len/n,w=o.w||s*.64,col=o.col||SY.conc;b.c(col,.85).t(2,1.6);for(let i=0;i<=n;i++)if(o.pl!==0)b.box(-len/2+i*s,o.y0||.1,.1,o.pw||.42,H-(o.y0||.1),.24);
  for(let i=0;i<n;i++){const x=-len/2+(i+.5)*s;for(const[k,[y,h]]of F.entries())if(!k&&(o.door||[]).includes(i)){b.c('#4a2f20',.6).t(0).box(x,.1,.05,w*.8,2.7,.12);D.c('#1d2324',.15).t(0).box(x-w*.2,1.1,.13,w*.3,1.4,.04).box(x+w*.2,1.1,.13,w*.3,1.4,.04);b.c(col,.8).t(2,1).box(x,3,.6,w*1.2,.16,1.3)}else syWin(b,D,x,y,w,h,{fr:col,...o.win})}
  b.c(o.tr||'#b1ab9b',.8).t(0);for(const y of o.bd||[])b.box(0,y,.15,len,.24,.36);return b}
// 山牆：輪廓含直牆，往 +z 突出 d
function syGable(b,w,y0,yE,yR,d=.35,col=SY.conc,pr=2.2,ty=2){b.c(col,.86).t(ty,pr);extr(b,[[-w/2,y0],[w/2,y0],[w/2,yE],[0,yR],[-w/2,yE]],d);return b}
const syBl=r=>[[r*.72,0],[r,r*.38],[r*.92,r*.8],[r*.58,r*1.16],[0,r*1.32]]; // 灌木球輪廓（半徑、高）
const syKB=(x,z,ry=0)=>[new KB(x,z,ry,0),new KB(x,z,ry,0)];
// ── 辦公廳舍：U 字形兩層、綠銅瓦四坡頂，中央塔樓紅瓦；正面朝西對著廣場軸線
function syOffice(){const[b,D]=syKB(748,117,-PI/2),H=8.3,C='#a99c84',G='#5f7365';xyS(b,C,1.1,.88);b.prism(xyR(0,8.5,36,9),.1,H,{cap:0});for(const s of[-1,1])b.prism(xyR(s*14.2,-5,7.6,18),.1,H,{cap:0});
  const win={fr:'#bdb29b',nx:3,ny:4};b.push(0,0,13);D.push(0,0,13);for(const s of[-1,1]){b.push(s*11.8,0,0);D.push(s*11.8,0,0);syRow(b,D,12.4,4,[[1.1,2.3],[4.9,2.2]],H,{col:C,win,w:1.7,pw:.5,bd:[4.1,H-.5]});b.pop();D.pop()}b.pop();D.pop();
  for(const s of[-1,1]){b.push(s*18,0,-.5,s*PI/2);D.push(s*18,0,-.5,s*PI/2);syRow(b,D,26,7,[[1.1,2.3],[4.9,2.2]],H,{col:C,win,w:1.8,bd:[4.1,H-.5]});b.pop();D.pop();b.push(s*10.4,0,-5,-s*PI/2);D.push(s*10.4,0,-5,-s*PI/2);syRow(b,D,17,4,[[1.1,2.3],[4.9,2.2]],H,{col:C,win,w:1.8,bd:[4.1]});b.pop();D.pop()}
  syRoof(b,-18,4,18,13,H,3,{hip:1,col:G,rg:'#4d6054',ov:.9,tw:.36});for(const s of[-1,1])syRoof(b,s*14.2-3.8,-14,s*14.2+3.8,8.5,H,2.6,{hip:.98,col:G,rg:'#4d6054',ov:.9,tw:.36,ax:1});
  // 中央塔樓：三道直長窗、鋸齒隅石、門廊
  xyS(b,'#b3a58b',1.1,.86).prism(xyR(0,10,11.6,11),.1,13.2,{cap:0});b.c('#c4b89f',.8).t(0).prism(xyR(0,10,12.4,11.8),12.7,13.3,{bot:1});syRoof(b,-5.8,4.5,5.8,15.5,13.3,1.5,{hip:1,col:'#94513f',rg:'#7d4436',ov:.5,ax:0});xyS(b,'#a99c84',1).box(0,14,5,4.2,3.4,3.4).box(0,17.4,5,4.8,.3,4);
  b.push(0,0,15.5);D.push(0,0,15.5);for(const x of[-2.7,0,2.7]){syWin(b,D,x,5.2,1.35,6.1,{nx:2,ny:8,fr:'#c8bda6',d:.3})}b.c('#c4b89f',.8).t(0);for(const s of[-1,1])for(let i=0;i<14;i++)b.box(s*(5.45-(i%2?.12:0)),.4+i*.88,.08,i%2?.95:.7,.62,.3);
  b.c('#8f8878',.85).t(2,.9).steps(0,0,3.4,9,.75,1.6,4);b.box(0,.1,1.4,9,.65,2.9);b.c('#b3a58b',.85).t(2,1);for(const x of[-3.9,-1.4,1.4,3.9])b.box(x,.75,2.4,.62,3,.62);b.box(0,3.75,1.4,9.4,.75,3.2);b.c('#4b2f1f',.6).t(0).box(0,.75,.1,7,2.8,.12);D.c('#ffdf9c').t(7,.8);for(const x of[-2.4,0,2.4])D.box(x,1.5,.18,1.3,1.7,.04);b.pop();D.pop();
  // 旗桿、迴車道中央的植栽島
  b.c('#8a6a5a',.8).t(2,.6).cyl(0,0,23.5,3.6,3.6,.55,24);b.c('#6f9246',.95).t(20).cap(ngon(24,3.3).map(([x,z])=>[x,z+23.5]).reverse(),.58);ktFl(D,1);for(let i=0;i<7;i++){const a=i/7*TAU;D.lathe(Math.cos(a)*2.4,.5,23.5+Math.sin(a)*2.4,syBl(.7),8)}
  b.wall(xyR(0,-.5,36.4,27),0,H+1);b.wall(xyR(0,15,11.8,5),0,13);b.zone(ngon(12,3.8).map(([x,z])=>[x,z+23.5]),0,.8);b.done();D.done(420)}
// ── 製菸工廠：回字形兩層水泥廠房、鐵窗格、深灰金屬斜屋頂，中庭是巴洛克花園
function syFactory(){const[b,D]=syKB(801.5,116.5),X=38.5,Z=18.5,w=10.2,H=8.8,R=2.3,C=SY.conc,zi=Z-w,xi=X-w;xyS(b,C,1.9,.88);b.prism(xyR(0,-Z+w/2,2*X,w),.1,H,{cap:0}).prism(xyR(0,Z-w/2,2*X,w),.1,H,{cap:0});for(const x of[-X+w/2,X-w/2,-14])b.prism(xyR(x,0,x===-14?w-.6:w,2*zi+.2),.1,H,{cap:0});
  const F=[[1.25,2.35],[5.25,2.35]],row=(x,z,ry,l,n,o={})=>{b.push(x,0,z,ry);D.push(x,0,z,ry);syRow(b,D,l,n,F,H,{w:3.3,bd:[4.3,8.05],...o});b.pop();D.pop()};
  row(0,-Z,PI,2*X,15,{door:[4,11]});row(0,Z,0,2*X,15,{door:[7]});row(X,0,PI/2,2*Z,7);row(-X,0,-PI/2,2*Z,7);row(9.6,-zi,0,37.4,7,{door:[3]});row(9.6,zi,PI,37.4,7);row(xi,0,-PI/2,2*zi,3);row(-14+w/2-.3,0,PI/2,2*zi,3,{door:[1]});
  // 回字形屋面（轉角斜接）與簷線
  b.c('#b1ab9b',.8).t(0).prism(ktOff(xyR(0,0,2*X,2*Z),.75),H-.35,H+.02,{cap:0});for(const s of[1,-1]){const u=X+.75,v=Z+.75,y=H-.35;b.quad([-s*u,y,s*Z],[s*u,y,s*Z],[s*u,y,s*v],[-s*u,y,s*v]);b.quad([s*X,y,s*Z],[s*X,y,-s*Z],[s*u,y,-s*Z],[s*u,y,s*Z])} /* 只封外挑的一圈，中庭要露天 */const e=.85,A=[X+e,Z+e],B=[X-w/2,Z-w/2],I=[xi-e,zi-e],y0=H,y1=H+R;b.c(SY.metal,.5).t(23,.46);
  for(const s of[1,-1]){b.quad([-s*A[0],y0,s*A[1]],[s*A[0],y0,s*A[1]],[s*B[0],y1,s*B[1]],[-s*B[0],y1,s*B[1]]);b.quad([s*A[0],y0,s*A[1]],[s*A[0],y0,-s*A[1]],[s*B[0],y1,-s*B[1]],[s*B[0],y1,s*B[1]]);b.quad([s*I[0],y0,s*I[1]],[-s*I[0],y0,s*I[1]],[-s*B[0],y1,s*B[1]],[s*B[0],y1,s*B[1]]);b.quad([s*I[0],y0,-s*I[1]],[s*I[0],y0,s*I[1]],[s*B[0],y1,s*B[1]],[s*B[0],y1,-s*B[1]])}
  b.c('#48515a',.5).t(0);b.bar([[-B[0],y1-.05,-B[1]],[B[0],y1-.05,-B[1]],[B[0],y1-.05,B[1]],[-B[0],y1-.05,B[1]],[-B[0],y1-.05,-B[1]]],.5,.22);b.c('#6a675d',.85);for(const s of[1,-1]){b.quad([-s*I[0],H-.02,s*I[1]],[s*I[0],H-.02,s*I[1]],[s*I[0],H-.02,s*zi],[-s*I[0],H-.02,s*zi])}
  syRoof(b,-14-w/2+.3,-Z+w/2,-14+w/2-.3,Z-w/2,H,R-.06,{ax:1,oe:0,ov:.8,ty:23,tw:.46,col:SY.metal,rg:'#48515a'});
  // 多功能展演廳（白屋面，跨兩排廠房）、三座平頂樓梯間與水塔
  xyS(b,'#b3ad9e',1.6,.85).prism(xyR(-24,0,28,9.6),H-.6,H+1.9,{cap:0});syRoof(b,-38.2,-4.8,-10,4.8,H+1.9,1.7,{ax:0,ov:.5,ty:23,tw:.6,col:'#d6d3c6',rg:'#c5c2b5'});
  for(const[x,z,ww,d,tx,tz]of[[4,-Z+w/2,8,w+.8,2.4,2.6],[3,Z-w/2,8,w+.8,-2.2,-2.6],[X-w/2,0,w+.8,7.4,-2.6,-1.6]]){xyS(b,'#bdb9ad',1.6,.85).prism(xyR(x,z,ww,d),.12,H+2.75,{cap:0});b.c('#c9c6bb',.85).t(0).cap(xyR(x,z,ww,d),H+2.6);xyParapet(b,xyR(x,z,ww+.3,d+.3),H+2.5,.7,'#c6c2b6');xyS(b,'#8f897b',1.2,.9).box(x+tx,H+2.5,z+tz,3.3,3.2,3.3).box(x+tx,H+5.7,z+tz,3.7,.25,3.7).box(x+tx-.3,H+5.9,z+tz,2.3,2.1,2.3);b.c('#22282a',.3).t(0).box(x+tx,H+3.4,z+tz+1.66,1.4,1.3,.06).box(x+tx,H+3.4,z+tz-1.66,1.4,1.3,.06)
    const f=Math.abs(z)<1?null:Math.sign(z);if(f){b.push(x,0,z+f*(d/2),f>0?0:PI);D.push(x,0,z+f*(d/2),f>0?0:PI);syWin(b,D,0,5.2,4.2,2.6,{nx:6,ny:3,fr:'#c6c2b6'});b.c('#4a2f20',.6).t(0).box(0,.12,.04,3.4,3,.1);b.c('#c6c2b6',.8).box(0,3.4,.9,5,.2,1.9);b.pop();D.pop()}}
  // 巴洛克花園：圓形噴水池、紅磚步道、矮石欄花壇、棕櫚
  const gy=.14;b.c('#6f9246',.95).t(20).cap(xyR(9.6,0,37.2,2*zi-.2),.08);b.c('#96543f',.88).t(25,.42).cap(xyR(9.6,0,36,2.2),gy).cap(xyR(9.6,5.9,36,1.5),gy).cap(xyR(9.6,-5.9,36,1.5),gy);for(const x of[-7.4,17,26.6])b.cap(xyR(x,0,1.7,13.2),gy+.01);b.c('#a7a294',.85).t(2,.6).cap(ngon(28,5.1).map(([x,z])=>[x+4,z]).reverse(),gy+.02);
  b.c('#aaa598',.8).t(2,.5).lathe(4,0,0,[[3.5,0],[3.5,.75],[3.15,.75],[3.15,.4],[0,.4]],28);b.c('#47584f',.1).t(0).cap(ngon(24,3.15).map(([x,z])=>[x+4,z]).reverse(),.58);b.c('#b5b0a3',.75).t(0).lathe(4,.4,0,[[.9,0],[.55,.35],[.4,1.1],[1.55,1.45],[1.6,1.6],[.45,1.62],[.3,2.3],[.85,2.55],[.9,2.66],[.2,2.68],[.22,3.2],[.3,3.5],[0,3.9]],20);
  for(const[x,z]of[[12,3.3],[12,-3.3],[21.8,3.3],[21.8,-3.3]]){b.c('#a7a294',.85).t(2,.8);xyScreen(b,xyR(x,z,7.4,2.9),xyR(x,z,7.4,2.9),.1,.42,.22);ktFl(D,1).box(x,.1,z,6.6,.55,2.1);ktFl(D,2+(x>15?1:0));for(let i=0;i<4;i++)D.lathe(x-2.4+i*1.6,.5,z,syBl(.55),8);b.c('#b5b0a3',.75).t(0).lathe(x-4.4,.1,z,[[.38,0],[.38,.8],[.2,.9],[.5,1.35],[.56,1.55],[0,1.4]],12)}
  D.c('#7a5a3c',.7).t(0);for(const x of[9,14,19,24])for(const s of[-1,1])D.box(x,.5,s*7,1.7,.08,.45).box(x-.65,.14,s*7,.08,.4,.4).box(x+.65,.14,s*7,.08,.4,.4);
  for(const q of[xyR(0,-Z+w/2,2*X,w),xyR(0,Z-w/2,2*X,w),xyR(-X+w/2,0,w,2*Z),xyR(X-w/2,0,w,2*Z),xyR(-14,0,w,2*Z)])b.wall(q,0,H+R);b.done();D.done(420)}
// ── 一至五號倉庫：連續山牆、文化瓦、南側拱廊；北面朝市民大道
function syWare(){const[b,D]=syKB(766,74),W=11.4,H=6.2,R=4,C=SY.tan,z0=-15.5,z1=12.5,U=[-24.3,-9.8,1.6,13,24.4];
  for(const[i,x]of U.entries()){xyS(b,C,2.1,.88).prism(xyR(x,(z0+z1)/2,W,z1-z0),.1,H,{cap:0});b.push(x,0,z1-.3);D.push(x,0,z1-.3);syGable(b,W,H-.2,H,H+R+.25,.55,C);b.c('#8d7f63',.85).t(0);for(const s of[-1,1])b.bar([[s*(W/2+.1),H-.05,.3],[0,H+R+.3,.3]],.8,.3);b.push(0,0,.55);D.push(0,0,.55);b.c('#8d7f63',.85).box(0,H+1.75,.25,5.6,.14,.6);for(let k=0;k<4;k++)syWin(b,D,-1.95+k*1.3,H+.62,1,.95,{nx:2,ny:2,fr:C,d:.12});b.pushM(new T.Matrix4().makeRotationX(PI/2).setPosition(0,H+2.75,0));b.c('#1f2526',.3).t(0).cyl(0,0,0,.42,.42,.06,16);b.c('#8d7f63',.8).lathe(0,0,0,[[.42,.02],[.42,.12],[.56,.12],[.56,0]],16);b.pop();b.pop();D.pop();
    b.c('#6f6552',.8).t(0).box(0,H+R+.25,.3,.9,.55,.9);D.c('#3c4246',.45).t(8).cyl(0,H+R+.8,.3,.05,.04,1.9,6);D.c('#e9e4d4',.4).t(0);for(const s of[-1,0,1])D.lathe(s*.36,H+R+(s?2.1:2.7),.3,[[0,0],[.13,.1],[.13,.24],[0,.34]],8);D.c('#3c4246',.45).t(8).box(0,H+R+2.05,.3,.75,.05,.05);b.pop();D.pop();
    // 北山牆：灰水泥、兩扇木格大窗、雨庇、花格通風孔
    b.push(x,0,z0+.3,PI);D.push(x,0,z0+.3,PI);syGable(b,W,.1,H,H+R+.25,.6,'#a09b8f',1.5,17);b.push(0,0,.6);D.push(0,0,.6);b.c('#938e82',.85).t(17,1.5);for(const u of[-W/2+.3,0,W/2-.3])b.box(u,.1,.12,.6,H-.3,.3);b.c('#958e7e',.85).t(0).box(0,4.15,.35,W-.4,.16,.9);for(const s of[-1,1])b.bar([[s*(W/2),H-.1,.15],[0,H+R+.2,.15]],.5,.28);for(const s of[-1,1]){syWin(b,D,s*2.75,.95,2.7,3,{nx:4,ny:5,fr:'#8f8878',mu:'#6d4a32'});syWin(b,D,s*2.75,4.55,2.7,1.1,{nx:4,ny:1,fr:'#8f8878'})}b.c('#8f8878',.8).t(0).box(0,H+1.75,.2,4.6,.16,.7);b.c('#22282a',.4);for(let k=0;k<7;k++)for(let j=0;j<2;j++)b.box(-1.5+k*.5,H+.65+j*.5,.01,.34,.36,.06);b.pop();D.pop();b.pop();D.pop();
    syRoof(b,x-W/2,z0,x+W/2,z1,H,R,{ax:1,ov:.08,oe:.1,tw:.3,fc:'#6f6552'})}
  b.c('#4d5357',.5).t(8);for(const x of[-4.1,7.3,18.7])b.box(x,H-.15,(z0+z1)/2,.7,.3,z1-z0);
  for(const[x,s]of[[U[0]-W/2,-1],[U[0]+W/2,1],[U[1]-W/2,-1],[U[4]+W/2,1]]){b.push(x,0,-1.5,s*PI/2);D.push(x,0,-1.5,s*PI/2);syRow(b,D,27.4,6,[[1.3,1.9]],H,{col:C,w:2.3,bd:[4.4,H-.35],door:[1,4]});b.pop();D.pop()}
  // 南側拱廊與單斜瓦頂
  for(const[a,c,n]of[[U[0]-W/2,U[0]+W/2,3],[U[1]-W/2,U[4]+W/2,12]]){ktArcade(b,D,a,c,n,.35,4.4,16.4,{r:1.25,ys:2.55,dp:.55,col:C,tr:'#8d7f63',ba:0,st:0,pr:1.6});b.c('#857d6c',.85).t(2,.8).box((a+c)/2,.1,14.6,c-a+.4,.25,4.4);b.c(SY.tile,.55).t(18,.3).quad([a-.4,4.35,17.3],[c+.4,4.35,17.3],[c+.4,6.05,z1],[a-.4,6.05,z1]);b.c('#5e5546',.8).t(0).quad([c+.4,4.2,17.3],[a-.4,4.2,17.3],[a-.4,5.9,z1],[c+.4,5.9,z1]);b.bar([[a-.4,4.15,17.3],[c+.4,4.15,17.3]],.14,.24);
    b.push((a+c)/2,0,z1+.02);D.push((a+c)/2,0,z1+.02);b.c('#c3a878',.85).t(2,1.8).box(0,.35,.05,c-a-.3,4.6,.1);for(let i=0;i<n;i++)if(i%3===1){b.c('#4b3021',.6).t(0).box(-(c-a)/2+(i+.5)*(c-a)/n,.35,.16,1.9,2.6,.08)}D.c('#fff0c8').t(7,.9);for(let i=0;i<n;i++)D.lathe(-(c-a)/2+(i+.5)*(c-a)/n,3.7,2,[[0,0],[.16,.12],[0,.3]],8);b.pop();D.pop()}
  // 往工廠的木造覆頂走道
  b.c('#4a3a2c',.8).t(0);for(const z of[17.8,20.4,23])for(const s of[-1,1])b.box(-17+s*1.1,.1,z,.18,3,.18);syRoof(b,-18.3,17.4,-15.7,24,3.1,.7,{ax:1,ov:.35,col:'#3f3d39',ty:23,tw:.4});
  b.wall(xyR(U[0],(z0+16.6)/2,W+.3,16.6-z0),0,H+3);b.wall(xyR(7.3,(z0+16.6)/2,4*W+.3,16.6-z0),0,H+3);b.zone(xyR(-17,20.7,2.7,6.8),0,4);b.done();D.done(420)}
// ── 臺北文創大樓：西南側凹弧、逐層退縮的水泥格構；北面格柵側面是紅黃綠色板；頂層深色挑簷
function syTnh(){const[b,D]=syKB(806,53,-.095),FH=4.05,NF=14,cc='#b3b1ab',
  Gs=[[0,20.5],[8,20.7],[15.8,21.6],[23.3,25],[27.7,29],[31,34],[32.6,37.4],[35.4,36.6]],Us=[[0,11.5],[7.6,12.8],[14.8,15.6],[21,19.6],[25.4,23.8],[28.8,28.6],[30.8,32.6],[33.6,32.6]],
  Re=[[37,32.4],[41.4,30.9],[47.3,30.2],[53.5,31.1],[58.4,33],[61.6,34.6],[67.1,33],[74.6,30.8],[82.5,29.4],[93.5,29],[93.5,15.6],[87,8],[80,13.6],[74.1,10],[70.3,3.4],[61.8,4.6],[36.3,3.9],[14,1.8],[0,0]];
  const at=f=>{const t=f<7?f/7*.8:.8+(f-7)/7*.2;return xyP([...xyMix(Gs,Us,t),...Re])},pal=['#6a2630','#ab7c30','#94372f','#732a33','#b08a3a','#848a3c','#6c7a3c'];
  const fin=(A,B,n,w,d,cs)=>{const t=[n[1]*w/2,-n[0]*w/2],p=(q,s,e)=>[q[0]+t[0]*s+n[0]*e,q[1],q[2]+t[1]*s+n[1]*e];b.c(cc,.8).t(2,3).quad(p(A,-1,d),p(A,1,d),p(B,1,d),p(B,-1,d));if(cs)b.c(cs,.6).t(0);b.quad(p(A,1,d),p(A,1,0),p(B,1,0),p(B,1,d));b.quad(p(A,-1,0),p(A,-1,d),p(B,-1,d),p(B,-1,0))};
  // 一樓：內退玻璃與方柱
  const P0=at(0);b.c('#c3c0b7',.8).t(2,1.2).prism(ktOff(P0,.3),.02,.16);xyG(b,'#4c595f',4.6,2.4,.04).prism(ktOff(P0,-2.6),.16,4.7,{cap:0});
  for(let f=0;f<NF;f++){const P=at(f),y=f?4.6+(f-1)*FH:.16,y1=f?y+FH:4.6,Y=y1;const n=P.length,hi=f>1&&f<7;b.c(cc,.8).t(2,3).prism(P,Y-.05,Y+.55,{bot:1});
    if(f)xyG(b,f>11?'#56646b':'#61717a',FH,2.1,.03).prism(ktOff(P,-1.5),y+.5,Y,{cap:0});
    for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz),N=[-dz/l,dx/l],nN=N[1]<-.55,we=Math.abs(N[0])>.9;if(we)continue;const m=Math.max(1,Math.round(l/4.3));for(let k=0;k<m;k++){const s=(k+(m===1&&l<3?.0:0))/m,x=lerp(p[0],q[0],s)-N[0]*1.5,z=lerp(p[1],q[1],s)-N[1]*1.5,u=lerp(p[0],q[0],s),c=nN?pal[(hash2(Math.floor(u/9)+3,Math.floor((f+Math.floor(u/6))/3))*pal.length)|0]:u<1?'#a8252b':0;fin([x,f?y+.5:.16,z],[x,Y,z],N,f?.42:.85,f?1.46:1.2,c)}
      // 橫向遮陽板與露台花槽
      if(f>1&&!nN){D.c('#c8c5bc',.7).t(0);const a=[p[0]-N[0]*.12,y+FH*.62,p[1]-N[1]*.12],c=[q[0]-N[0]*.12,y+FH*.62,q[1]-N[1]*.12];D.bar([a,c],.22,.2)}
      if(hi&&!nN&&p[0]<33&&q[0]<33&&l>3){ktFl(D,1);const v=xyMix([p],[q],.5)[0];D.push(v[0]-N[0]*.7,y+.5,v[1]-N[1]*.7,Math.atan2(N[0],N[1]));D.box(0,0,0,l*.9,.55,.8);D.pop()}}
    // 西端：紅色凹縫與直條金屬板；東端：灰白金屬板
    const vw=P.reduce((m,p)=>p[0]<.01?Math.max(m,p[1]):m,0);xyV(b,'#c6c9c7',.45,.45).box(-.12,y,(vw-1.9)/2,.36,Y-y+.5,vw-1.9);b.c('#a8252b',.6).t(0).box(.5,y+.5,vw-1.05,.9,Y-y-.5,1.7);xyV(b,'#c9ccca',.6,.5).box(93.5,y,22.3,.36,Y-y+.5,13.2)}
  const Yt=4.6+13*FH+.5,U=at(13),E=xyP([[34,31.5],...Re]);
  // 屋頂：西側平台與半圓草坪，東側內退玻璃層與深色大挑簷
  b.c('#9da1a1',.7).t(2,2.4).cap(ktOff(U,-.4),Yt+.03);xyParapet(b,ktOff(U,-.2),Yt,1.0,'#b7b3aa');xyG(b,'#46585f',3.6,2.1,.05).prism(ktOff(E,-3.2),Yt,Yt+3.7,{cap:0});b.c('#3b4043',.5).t(8,1.6).prism(ktOff(E,.5),Yt+3.7,Yt+4.25,{bot:1});b.c('#92989a',.55).t(23,.9).cap(ktOff(E,-.4),Yt+4.3);
  {const L=[];for(let i=0;i<=16;i++){const a=i/16*PI;L.push([26.5+Math.cos(a)*7.6,24.5-Math.sin(a)*9])}b.c('#6f9246',.95).t(20).cap(xyP(L),Yt+.5);b.c('#c4c1b7',.7).t(0).bar([...L,L[0]].map(p=>[p[0],Yt,p[1]]),.35,.7)}
  b.c('#3b4043',.5).t(8,1.6).prism(xyP([[-.4,-.4],[15,1.3],[14,12.4],[-.4,9.6]]),Yt+3.2,Yt+3.7,{bot:1});xyG(b,'#46585f',3.2,2.1,.05).prism(xyP([[1.6,1.4],[13,2.8],[12.4,10.4],[1.6,8.2]]),Yt,Yt+3.2,{cap:0});xyPlant(b,58,18,18,7,Yt+4.3,2.6);xyPlant(b,20,8,8,5,Yt,3);
  // 招牌
  {const P=at(1),q=P.filter(p=>p[0]>5&&p[0]<17&&p[1]>18).sort((m,n)=>m[0]-n[0]),p0=q[0],p1=q.at(-1),x=(p0[0]+p1[0])/2,z=(p0[1]+p1[1])/2,ry=-Math.atan2(p1[1]-p0[1],p1[0]-p0[0]);b.push(x,8.35,z,ry);b.c('#3b4043',.5).t(8).box(0,0,.12,7.4,1.15,.2);b.pop();ltText(b,'sy_esl',x+Math.sin(ry)*.24,8.92,z+Math.cos(ry)*.24,7,ry,1)}ltText(b,'sy_tnh',60,5.05,4.1,14,PI,1);ltText(b,'sy_twm',93.75,Yt-2.2,22.6,10,PI/2,1.15);ltText(b,'sy_twm',-.36,Yt-2.2,5,8,-PI/2,1.15);
  b.wall(P0.filter(p=>1),0,Yt+4);b.done();D.done(520)}
// ── 機器修理廠、育嬰室、鍋爐房與煙囪、檢查室
function syShops(){{const[b,D]=syKB(850.5,118),H=4.4,C='#9d9585';xyS(b,C,1.8,.88).prism(xyR(0,0,9,28),.1,H,{cap:0});for(const s of[-1,1]){b.push(s*4.5,0,0,s*PI/2);D.push(s*4.5,0,0,s*PI/2);syRow(b,D,28,7,[[1.1,2.2]],H,{col:C,w:2.5,bd:[3.7],door:[s>0?1:5]});b.pop();D.pop();b.push(0,0,s*13.7,s>0?0:PI);D.push(0,0,s*13.7,s>0?0:PI);syGable(b,9,.1,H,H+2.5,.35,C);b.push(0,0,.35);D.push(0,0,.35);syWin(b,D,-2.2,1.1,2,2,{nx:3});syWin(b,D,2.2,1.1,2,2,{nx:3});b.pop();D.pop();b.pop();D.pop()}syRoof(b,-4.5,-14,4.5,14,H,2.4,{ax:1,ov:.7,oe:.4});b.wall(xyR(0,0,9.2,28),0,6);b.done();D.done(380)}
  {const[b,D]=syKB(851,99),H=3.9;xyS(b,'#b9b3a3',1.4,.86).prism(xyR(0,0,9,6),.1,H,{cap:0});b.c('#c9c5b8',.8).t(0).prism(xyR(0,0,10.2,7.2),H,H+.35,{bot:1});for(const[x,z,ry,l,n]of[[0,3,0,9,3],[0,-3,PI,9,3],[4.5,0,PI/2,6,2],[-4.5,0,-PI/2,6,2]]){b.push(x,0,z,ry);D.push(x,0,z,ry);syRow(b,D,l,n,[[1,2.1]],H,{col:'#b9b3a3',w:1.9,door:ry?[]:[1]});b.pop();D.pop()}b.wall(xyR(0,0,9,6),0,H);b.done();D.done(380)}
  // 鍋爐房：高挑水泥山牆，圓形氣窗；圓煙囪 30 公尺
  {const[b,D]=syKB(851.4,141.5),H=9.6,R=2.9,C='#8a877e';b.c(C,.9).t(17,1.2).prism(xyR(0,0,10.4,11),.1,H,{cap:0});const eye=(x,y)=>{b.pushM(new T.Matrix4().makeRotationX(PI/2).setPosition(x,y,0));b.c('#1d2324',.3).t(0).cyl(0,0,0,.46,.46,.05,16);b.c(C,.85).lathe(0,0,0,[[.46,.02],[.46,.16],[.62,.16],[.62,0]],16);b.pop()};
   for(const s of[-1,1]){b.push(0,0,s*5.2,s>0?0:PI);D.push(0,0,s*5.2,s>0?0:PI);syGable(b,10.4,.1,H,H+R+.2,.4,C,1.2,17);b.push(0,0,.4);D.push(0,0,.4);b.c(C,.88).t(2,1.2);for(const u of[-4.9,-1.75,1.75,4.9])b.box(u,.1,.1,.5,Math.abs(u)>4?H-.2:H+1.3,.34);for(const u of[-3.3,0,3.3]){syWin(b,D,u,6.1,1.6,1.5,{nx:2,ny:2,fr:C,gl:'#cfd0c6'});eye(u,8.5);if(u)syWin(b,D,u,1.1,1.8,2.5,{nx:4,ny:4,fr:C})}b.c('#37271b',.6).t(0).box(0,.1,.06,2.6,3.2,.1);b.c(C,.85).t(2,1).box(0,3.7,.8,4.2,.24,1.6);syWin(b,D,0,H+.5,1.5,.5,{nx:3,ny:1,fr:C});for(const e of[-1,1])b.bar([[e*5.3,H-.05,.05],[0,H+R+.15,.05]],.7,.26);b.pop();D.pop();b.pop();D.pop();
    b.push(s*5.2,0,0,s*PI/2);D.push(s*5.2,0,0,s*PI/2);b.c(C,.88).t(2,1.2);for(let i=0;i<=3;i++)b.box(-5.3+i*3.53,.1,.12,.5,H-.2,.36);for(let i=0;i<3;i++){const u=-3.53+i*3.53;syWin(b,D,u,5.7,1.8,2,{nx:3,ny:3,fr:C});eye(u,8.6);syWin(b,D,u,1.4,1.8,1.9,{nx:3,ny:3,fr:C})}b.c('#a19c8e',.85).t(0).box(0,H-.35,.2,11,.35,.5);b.pop();D.pop()}
   syRoof(b,-5.2,-5.4,5.2,5.4,H,R,{ax:1,ov:.4,oe:.2,col:'#5c5d58',ty:23,tw:.5});b.c('#a09b8f',.88).t(17,.9).lathe(-7.5,0,1.5,[[1.75,0],[1.7,1.2],[1.5,1.25],[1.08,28.6],[1.35,28.7],[1.42,29.6],[1.2,29.7],[1.2,30.2],[.9,30.2],[.85,28.5]],20);b.c('#6a665c',.7).t(0);for(const y of[7,14,21])b.lathe(-7.5,y,1.5,[[1.52-y*.0155,0],[1.6-y*.0155,.02],[1.6-y*.0155,.2],[1.52-y*.0155,.22]],20);b.wall(xyR(0,0,10.6,11),0,12);b.wall(ngon(8,1.8).map(([x,z])=>[x-7.5,z+1.5]),0,30);b.done();D.done(520)}
  // 檢查室：灰藍雨淋板、文化瓦四坡頂、藍色拱形帆布雨棚
  {const[b,D]=syKB(727.6,97.6),C='#9fa4aa';b.c('#8a857a',.88).t(2,.8).box(0,0,0,6.6,.55,5);b.c(C,.75).t(0).box(0,.55,0,6.4,2.6,4.8);D.c('#868b92',.8).t(0);for(let i=0;i<11;i++)for(const s of[-1,1])D.box(s*3.21,.7+i*.22,0,.04,.03,4.8).box(0,.7+i*.22,-2.41,6.4,.03,.04);b.push(0,0,2.4);D.push(0,0,2.4);for(const x of[-2.2,2.2])syWin(b,D,x,1.2,1.5,1.7,{nx:2,ny:3,fr:'#4a3226',mu:'#4a3226',gl:'#8c7a55'});syWin(b,D,0,.6,2.2,2.3,{nx:4,ny:4,fr:'#4a3226',mu:'#4a3226',gl:'#8c7a55'});b.pop();D.pop();syRoof(b,-3.2,-2.4,3.2,2.4,3.15,1.7,{hip:.96,ov:.75,tw:.28,col:'#6a6c6b',rg:'#5a5c5b'});
   {const Rw=[];for(let i=0;i<=8;i++){const a=PI-i/8*PI;Rw.push([[4.9+Math.cos(a)*1.4,2.35+Math.sin(a)*.6,2.4],[4.9+Math.cos(a)*1.4,2.35+Math.sin(a)*.6,-1.6]])}b.c('#34465f',.85).t(0);for(let i=0;i<8;i++){b.quad(Rw[i][0],Rw[i+1][0],Rw[i+1][1],Rw[i][1]);b.quad(Rw[i][1],Rw[i+1][1],Rw[i+1][0],Rw[i][0])}D.c('#a9adb0',.4).t(8);for(const x of[3.55,6.25])for(const z of[-1.5,2.3])D.cyl(x,0,z,.04,.04,2.4,6)}b.wall(xyR(1.3,0,9.6,5),0,3.4);b.done();D.done(300)}}
// ── 影城棟：和光復南路商場同一套玻璃立面，圓角長方形
function syCinema(){const[b,D]=syKB(694.6,80.5),P=xyRR(0,0,51,44,8,5);xyShop(b,ktOff(P,-1.4),.18,7,{gl:'#86a7a0'});xyG(b,'#a9bdb9',4.7,1.2,.1).prism(P,7.2,30,{bot:1});xyM(b,'#e4e8e6',.4);for(let y=7.2;y<31;y+=4.56)b.prism(ktOff(P,.4),y,y+.7,{bot:1});
  for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<.1)continue;const n=Math.max(1,Math.round(l/1.45)),N=[-(q[1]-p[1])/l,(q[0]-p[0])/l];for(let k=0;k<n;k++)for(let f=0;f<5;f++){const h=hash2(i*13+k,f*5+7);if(h<.42)continue;const s=(k+.5)/n,x=lerp(p[0],q[0],s),z=lerp(p[1],q[1],s),y=7.95+f*4.56;D.c(h<.70?'#e9ecea':h<.88?'#b9d3cb':'#d49a93',.4).t(0);xyBeam(D,[x,y,z],[x,y+3.75,z],N,.62,.16)}}
  b.c('#c9c8bf',.8).t(2,1.4).cap(ktOff(P,-1),30.75);xyParapet(b,ktOff(P,.2),30.5,1.2,'#dfe3e1');b.c('#6f9246',.95).t(20);for(const[x,z,w,d]of[[10,-12,22,12],[14,6,14,12],[-14,14,12,8],[-16,-6,8,14]])b.box(x,30.75,z,w,.35,d);ktFl(D,1);for(let i=0;i<12;i++){const a=i/12*TAU;D.lathe(Math.cos(a)*21,30.7,Math.sin(a)*17.5,[[.9,0],[1.3,.7],[1,1.6],[0,2.3]],7)}xyG(b,'#7ea0ab',4,1.3,.06).box(-3,30.75,4,11,4,8);xyM(b,'#e4e8e6',.4).box(-3,34.75,4,12,.4,9);xyPlant(b,-14,-15,11,6,30.75,3);
  b.push(0,0,22);xyM(b,'#dfe3e4',.35).box(0,6.4,1.5,30,.4,3.4,0,{bot:1});b.pop();ltText(b,'xy_gc',8,5.2,20.95,10,0,1);ltText(b,'xy_gc',-25.2,33.2,6,11,-PI/2,1.05);xyWall(b,P,0,31);b.done();D.done(600)}
// ── 大巨蛋東側雙塔：洲際酒店與遠雄巨蛋大樓，東面往下外斜，頂部鏤空格柵
function syTowers(){for(const[z,H,k]of[[163.5,97,0],[192.5,102,1]]){const[b,D]=syKB(874.5,z),P=xyR(0,0,28.4,24),Q=xyP([[-14.2,11.6],[8.6,11.6],[8.6,-11.6],[-14.2,-11.6]]),y0=13.5,yc=H-7;const at=y=>xyMix(P,Q,(y-y0)/(H-y0));xyG(b,k?'#7f8a8f':'#75828b',4.2,1.45,.16).prism(P,y0,yc,{top:at(yc),cap:0});b.c('#8d9395',.8).t(0).cap(at(yc),yc-.05);
   const ns=(p,q)=>Math.abs(q[1]-p[1])<1,we=(p,q)=>!ns(p,q);xyM(b,'#c9ced0',.42);xyFins(b,P,at(yc),y0,yc,1.45,.34,.42,{side:ns});for(let y=y0+4.2;y<yc;y+=4.2){const S=at(y);for(let i=0;i<4;i++){const p=S[i],q=S[(i+1)%4];if(ns(p,q))continue;const l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[-(q[1]-p[1])/l,0];b.c('#c3c9cb',.42).t(0);const a=[p[0]+n[0]*.35,y,p[1]],c=[q[0]+n[0]*.35,y,q[1]];b.bar([a,c],.8,.7);D.c('#aeb6b9',.45).t(0).bar([[a[0]-n[0]*.1,y+2,a[2]],[c[0]-n[0]*.1,y+2,c[2]]],.4,.22)}}
   xyM(b,'#d3d8d9',.4);for(const p of P){const j=P.indexOf(p),c=at(yc)[j];b.bar([[p[0],y0,p[1]],[c[0],yc,c[1]]],.9,.9)}xyFins(b,at(yc),Q,yc,H,3.6,.7,.6,{edge:1,min:1});for(const y of[yc,H-1.1])b.prism(ktOff(Q,.6),y,y+(y>yc?1.1:.6),{cap:0,bot:1});b.prism(ktOff([...Q],-.4).reverse(),H-1.1,H,{cap:0});xyG(b,'#4e5a60',4,2,.1).prism(ktOff(Q,-3.2),yc,H-2,{cap:0});b.c('#9a9fa0',.8).t(23,1).cap(ktOff(Q,-3.2),H-2);
   // 東南下角的深色三角玻璃
   for(const s of k?[1]:[-1]){b.push(0,0,s*12.05,s>0?0:PI);xyG(b,'#33424c',4.2,1.45,.05);const e=s>0?1:-1;const A=[e*2,y0,.55],B=[e*14.2,y0,.55],C=[e*12.6,y0+32,.55];e>0?b.tri(A,B,C):b.tri(B,A,C);b.pop()}
   if(k){ltText(b,'sy_far',-10.6,H-3.4,12.35,6,0,1.1)}xyWall(b,P,y0,H);b.done();D.done(700)}
  // 裙樓
  const[b,D]=syKB(874.5,178),P=xyR(0,0,30,55);xyShop(b,ktOff(P,-1),.16,5.4,{gl:'#6d8890'});xyG(b,'#93a5a8',4,1.8,.14).prism(P,5.6,12.9,{bot:1,cap:0});xyM(b,'#dfe2e1',.42);for(const y of[5.5,9.2,12.7])b.prism(ktOff(P,.45),y,y+.8,{bot:1});xyFins(D,P,P,5.6,12.9,3.4,.5,.4,{edge:1});b.c('#b3b1a8',.8).t(2,1.4).cap(P,13.52);b.c('#6f9246',.95).t(20).box(-4,13.52,0,18,.4,3.4);xyWall(b,P,0,13.4);xyCanopy(b,-16.6,5,0,10,3.4,-PI/2);b.done();D.done(500)}
// ── 園區鋪面、草坪、生態池、廣場裝置與樹
const SYP={pond:null};
function syGround(){const[b,D]=syKB(800,100),L=P=>P.map(([x,z])=>[x-800,z-100]),G=new KB(800,100,0,0),pv=(P,y,c,pr=1.2,t=2)=>b.c(c,.85).t(t,pr).cap(xyP(L(P)),y);
  // 軸線廣場的波浪鋪面（與大巨蛋平台同一套）
  pv([[667.5,102.8],[722.4,102.8],[722.4,138.9],[667.5,138.9]],.13,'#bab9b4',7,29);
  pv([[722.4,90],[736,90],[762.8,90.8],[762.8,98],[842,98],[846,94.6],[846,136],[841.5,139],[722.4,139]],.07,'#8f8c85',.62);
  pv([[797.5,58.5],[806,58],[842,92],[846,95],[846,97.9],[797.5,97.9]],.1,'#b9b0a4',1.35);
  pv([[841.6,138.9],[859.4,138.9],[859.4,206],[841.6,206]],.12,'#bab9b4',7,29);
  // 草坪：正面前庭兩側、園區東側
  const gr=(P,y=.15)=>{b.c('#6f9246',.95).t(20).cap(xyP(L(P)),y);b.c('#a9a69c',.8).t(0).bar([...L(P),L(P)[0]].map(p=>[p[0],y-.06,p[1]]),.24,.16)};
  gr([[723.4,103],[733.4,103],[733.4,111.6],[728,112.6],[723.4,110]]);gr([[723.4,124],[728,121.4],[733.4,122.4],[733.4,137.8],[723.4,137.8]]);gr([[723.4,57],[734.6,57],[734.6,91],[723.4,91]]);
  gr([[857,95],[872,94],[901,79.5],[911,79.5],[911,146.5],[859.6,146.5],[857,140]],.1);
  // 生態池：不規則水岸、小島、岸邊水草
  const W=[],cx=884,cz=122;for(let i=0;i<30;i++){const a=i/30*TAU,r=1+.10*Math.sin(3*a+.7)+.07*Math.sin(5*a+2);W.push([cx+Math.cos(a)*16.5*r,cz+Math.sin(a)*18*r])}SYP.pond=W;b.c('#74705f',.95).t(2,.7).cap(xyP(ktOff(xyP(L(W)),.7)),.13);b.c('#2c3a2e',.06).t(0).cap(xyP(L(W)),.17);
  {const I=[];for(let i=0;i<16;i++){const a=i/16*TAU;I.push([890+Math.cos(a)*(5+.6*Math.sin(3*a)),130+Math.sin(a)*4.4])}b.c('#6f9246',.95).t(20).prism(xyP(L(I)),.1,.5);ktFl(G,1);for(let i=0;i<9;i++){const a=i/9*TAU;G.lathe(90+Math.cos(a)*3.9,.3,30+Math.sin(a)*3.3,syBl(.7+.4*hash2(i,3)),8)}}
  for(let i=0;i<30;i++){const p=W[i],q=W[(i+1)%30];for(let k=0;k<3;k++){const h=hash2(i,k+9);if(h<.25)continue;const x=lerp(p[0],q[0],(k+.5)/3)-800,z=lerp(p[1],q[1],(k+.5)/3)-100,e=1.03+.05*h;const X=(cx-800)+(x-(cx-800))*e,Z=(cz-100)+(z-(cz-100))*e;if(h>.72){ktFl(G,1).lathe(X,0,Z,[[.5,0],[.8,.5],[.65,1.2],[0,1.7]],7)}else{D.c(h>.5?'#7d8a45':'#5f7a35',.9).t(0);for(let j=0;j<7;j++){const a=j*2.4+i,l=.9+.7*hash2(j,i),dx=Math.cos(a)*.35,dz=Math.sin(a)*.35;D.tri([X+dx*.3-.05,.1,Z+dz*.3],[X+dx*.3+.05,.1,Z+dz*.3],[X+dx*1.6,l,Z+dz*1.6]);D.tri([X+dx*.3+.05,.1,Z+dz*.3],[X+dx*.3-.05,.1,Z+dz*.3],[X+dx*1.6,l,Z+dz*1.6])}}}}
  // 池畔步道與木平台
  pv([[857.4,96],[861.4,96],[861.4,146],[857.4,146]],.16,'#9a968c',.6);b.c('#7b5d42',.8).t(6,.3).box(64.6,.14,20,6.4,.3,9);D.c('#5d4835',.7).t(0);for(let i=0;i<6;i++)D.box(67.6,.44,16+i*1.6,.1,1,.1);D.box(67.6,1.4,20,.12,.08,8.4);
  // 入口紅色識別牆、積木人柱、樹池長椅
  b.push(-73.6,0,8,-PI/2);b.c('#8f8c85',.85).t(2,.8).box(0,.1,0,7.4,.7,1.5);b.c('#a5301f',.6).t(8,2.4).box(0,.8,0,6.6,2.4,1);ltText(b,'sy_park',0,1.95,.52,5.4,0,.95);b.zone(b.rect(0,0,7.6,1.8),0,3.4);b.pop();
  b.push(17,.1,-15);D.push(17,.1,-15);b.c('#e6e6e2',.6).t(0);for(let i=0;i<6;i++){const a=hash2(i,5)*1.2-.6,y=i*1.05;b.box(0,y,0,.62,.55,.42,a).box(0,y+.55,0,.46,.4,.42,a).box(Math.cos(a)*.42,y+.1+.25*(i%2),-Math.sin(a)*.42,.22,.5,.24,a).box(-Math.cos(a)*.42,y+.1,Math.sin(a)*.42,.22,.5,.24,a);D.c('#33383a',.5).t(0).box(Math.sin(a)*.215,y+.68,Math.cos(a)*.215,.26,.05,.02,a);}b.zone(b.rect(0,0,1.4,1.2),0,6.4);b.pop();D.pop();
  for(const[x,z]of[[-30,-6.4],[-22,-6.4],[-2,-4],[6,-4],[32,-4.6],[38,-4.6]]){b.c('#8f8c85',.85).t(2,.8).box(x,.08,z,2.4,.5,2.4);ktFl(G,1).lathe(x,.45,z,syBl(1),9);b.zone(b.rect(x,z,2.4,2.4),0,2)}
  for(const x of[-126,-116,-106,-96,-86])for(const z of[7.4,35]){D.c('#c5c9ca',.4).t(8).cyl(x,.13,z,.11,.11,4.6,8);D.c('#fff3d8').t(7,1.1).cyl(x,4.4,z,.115,.115,.9,8,0)}
  for(const x of[-124,-112,-100,-88]){b.c('#9c998f',.85).t(2,.8).box(x,.13,20.8,8,.42,3);ktFl(G,2).box(x,.5,20.8,7.5,.5,2.5);b.zone(b.rect(x,20.8,8,3),0,1.2)}
  b.zone(xyP(L(W)),-.5,1.5);b.done();D.done(320);G.done(420)}
// 清掉佔用基地的一般建物（原本的影城、臺北文創、雙塔量體與池畔被占用的五棟）
{const X=ktXf(0,0,0);ktSite(X,[[676,62],[905,72],[905,143],[676,143]]);ktSite(X,[[862,152],[886,152],[886,200],[862,200]])}
function lmSongyan(){const S=GL.scene,n0=S?S.children.length:0;syOffice();syFactory();syWare();syTnh();syShops();syCinema();syTowers();syGround();ltDone(1500);
  const x0=LB.X;LB.X=ktXf(0,0,0);try{const pd=(x,z)=>ktIn(SYP.pond,x,z)||ktDist(SYP.pond,x,z)<1.6,ax=(x,z)=>x>720&&x<735&&z>111&&z<123;
   ktTrees([[667,54],[806,54],[912,68],[912,149],[842,149],[842,139],[667,139]],[[724,58,734,92,6,0],[723.6,103,733,112,5,3],[723.6,123,733,138,5.4,0],[670,105,720,109,7.6,1],[670,122.6,720,126.6,7.6,1],[858,100,866,146,6.4,0],[900,82,911,146,6.6,3],[868,140,900,147,6,0],[872,96,900,103,7,2],[887,127,893,133,5,0]],{seed:1937,s0:82,s1:122,no:[pd,ax,(x,z)=>x>856&&x<869&&z>113&&z<128]});for(const[x,z]of[[7992,1138],[7992,1192]])M.trees.push(x,z,1,84)}finally{LB.X=x0}
  if(S)for(const m of S.children.slice(n0))m.userData.sy=1}
