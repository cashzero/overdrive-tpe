// 下承／中承式鋼拱橋（共用元件）。位置與尺寸全部寫在地圖資料 M.arch，程式裡不寫座標；產生方式見 data/work/nh_0101/tools/nh3.py
//   M.arch＝[{n:名稱, hi:上層橋面 rib, lo:下層橋面 rib（單層橋省略）, a:[x,z], b:[x,z]（兩端拱腳，橋面在這段必須是直線）,
//            rise:拱頂高出上層路面, foot:拱腳低於上層路面, wb／wt:拱腳／拱頂處拱肋中心離橋中線, panel:吊桿間距,
//            col:拱肋色, org:吊桿與橫梁色}]
//   ty:'pair' 街道用的雙肋拱：兩片橋面 hi（往 a→b）與 hi2（反向），拱肋在車道護欄與人行道之間（M.brw 第 6 欄要留出內緣），細直吊桿、上方橫梁加斜撐、兩端門形加腋；wb／wt 幾乎相等
//   ty:'skew' 斜跨單拱：a、b 是兩端拱腳（分別在橋的兩側），拱面斜跨車道上空，斜吊索拉到兩側橋緣；hi 與 hi2 是左右兩片橋面，橋墩照一般橋面
// 拱跨內的一般橋墩由 archSkip 取消，兩端的雙柱墩在這裡畫。
// 範例：環東大道跨基隆河（成功橋東側）。依 2024 正射影像與 2026-11 河濱街景：箱形拱肋內傾、上方 9 道橫梁、上下層橋面之間有吊柱。
const archF=A=>{if(A.F!==undefined)return A.F;const[ax,az]=A.a,[bx,bz]=A.b,L=Math.hypot(bx-ax,bz-az),tx=(bx-ax)/L,tz=(bz-az)/L,rb=i=>i===undefined?null:WD.rib.find(r=>r.ri===i),hi=rb(A.hi),lo=rb(A.lo);if(!hi||A.lo!==undefined&&!lo)return A.F=null;/* 局部檢查時橋面不在範圍內 */
  const yAt=r=>{let m=null;return u=>{const q=ribNear(r,ax+tx*u,az+tz*u);return q.y}};
  return A.F={L,tx,tz,nx:-tz,nz:tx,hi,lo,h2:rb(A.hi2),yH:yAt(hi),yL:lo&&yAt(lo),p:(u,o)=>[ax+tx*u-tz*o,az+tz*u+tx*o]}};
// 橋面 r 上的點是否在拱跨內（不立一般橋墩）
const archSkip=(r,x,z)=>(M.arch||[]).some(A=>{if(A.ty==='skew'||r.ri!==A.hi&&r.ri!==A.lo&&r.ri!==A.hi2)return false;const F=archF(A);if(!F)return false;const u=(x-A.a[0])*F.tx+(z-A.a[1])*F.tz;return u>-9&&u<F.L+9});
const ARCH_PIER={o:4.15,rx:1.25,rt:1.05}; // 雙柱墩：柱中心離中線、橫向與順向半寬
// 先登記兩端墩柱與拱肋的淨空，其他橋墩、路燈、行道樹會讓開
function archOcc(){for(const A of M.arch||[]){const F=archF(A);if(!F)continue;if(A.ty){archOcc2(A,F);continue}const Y=u=>(F.yL||F.yH)(u),ry=Math.atan2(F.tx,F.tz);
  for(const u of[0,F.L])for(const s of[-1,1]){const c=F.p(u,s*ARCH_PIER.o);OCC.put(OCC.rect(c[0],c[1],ry,-ARCH_PIER.rx-.2,ARCH_PIER.rx+.2,-ARCH_PIER.rt-.2,ARCH_PIER.rt+.2),-3,Y(u)-1,'r');(WD.pil??=[]).push([c[0],c[1],1.45,Y(u)-1])}
  for(const s of[-1,1])for(let u=0;u<F.L;u+=12){const v=Math.min(F.L,u+12),h=w=>A.rise-(A.rise+A.foot)*(2*w/F.L-1)**2,y=Math.min(F.yH(u),F.yH(v)),P=[[u,A.wt-1],[v,A.wt-1],[v,A.wb+1],[u,A.wb+1]].map(([w,o])=>F.p(w,o*s));OCC.put(P,y-A.foot-1.5,y+Math.max(h(u),h(v),h((u+v)/2))+1.2,'l')}}}
function lmArch(){for(const A of M.arch||[]){const F=archF(A);if(!F)continue;if(A.ty){archB(A,F);continue}
  const{L,tx,tz,nx,nz,p}=F,GY=A.col||'#aaa6a4',GD='#8f8b89',OR=A.org||'#dc6a38',OD='#b9552b',m=p(L/2,0),b=new LB(m[0],m[1],0),ry=Math.atan2(-tz,tx);
  const q=(u,o,y)=>{const c=p(u,o);return[c[0]-m[0],y,c[1]-m[1]]},K=A.rise+A.foot,h=u=>A.rise-K*(2*u/L-1)**2,YM=F.yH(L/2),yr=u=>YM+h(u),lat=u=>lerp(A.wb,A.wt,(h(u)+A.foot)/K),yh=F.yH,yl=F.yL;
  const bx=(u,o,y,du,H,dz,e)=>{const c=q(u,o,0);b.box(c[0],y,c[2],du,H,dz,ry,e||{})};          // du 順橋向、dz 橫向
  // 拱肋：箱形斷面，法向高 2 m。坡度大的地方把鉛直高度放大，厚度才一致
  const N=84,dY=u=>1/Math.cos(Math.atan(4*K/L*Math.abs(2*u/L-1))),rib=(s,w,t0,t1,i0=0,i1=N)=>{const R=[];for(let i=i0;i<=i1;i++){const u=L*i/N,k=dY(u),o=s*lat(u);R.push([[o-w,t0*k],[o+w,t0*k],[o+w,t1*k],[o-w,t1*k]].map(([a,y])=>q(u,a,yr(u)+y)))}
    for(let i=0;i<R.length-1;i++)for(let k=0;k<4;k++){const c=R[i],d=R[i+1],k1=(k+1)%4;b.quad(c[k1],c[k],d[k],d[k1],L*i/N)}b.quad(R[0][0],R[0][1],R[0][2],R[0][3]);const e=R.at(-1);b.quad(e[3],e[2],e[1],e[0])};
  const n=Math.floor((L/2-2)/A.panel),US=[];for(let i=-n;i<=n;i++)US.push(L/2+i*A.panel);
  for(const s of[-1,1]){b.c(GY,.5).t(0);rib(s,.62,-1,1);b.c(GD,.5);rib(s,.68,.9,1.04);rib(s,.68,-1.04,-.9);                    // 上下翼板略寬，形成邊線
    // 節段接縫的拼接板
    b.c('#9f9b99',.52);for(let i=-n;i<n;i++){const u=L/2+(i+.5)*A.panel,o=s*lat(u),k=dY(u),sl=(yr(u+.5)-yr(u-.5));for(const t of[-1,1]){const a=o+t*.645;b.quad(...(t*1>0?[[u-.45,-.72],[u+.45,-.72],[u+.45,.72],[u-.45,.72]]:[[u+.45,-.72],[u-.45,-.72],[u-.45,.72],[u+.45,.72]]).map(([v,y])=>q(v,a,yr(u)+(v-u)*sl+y*k)))}}
    // 上、下層邊梁（灰色鋼箱梁）
    for(const[y,H,w,f]of yl?[[yh,1.5,.32,1],[yl,2.1,.36,1]]:[[yh,1.9,.36,1]]){b.c(GY,.52);const o=y===yl?A.wb-.35:lat(L/2-Math.min(L/2,L/2*Math.sqrt(A.rise/K)))-.1,P=[];for(let i=0;i<=28;i++){const u=L*i/28,c=q(u,s*o,y(u)-.25);P.push([...c,nx,nz])}b.sweep(P,[[-w,-H],[w,-H],[w,0],[-w,0]],{cap:1});b.c(GD,.55).sweep(P,[[-w-.07,-H-.06],[w+.07,-H-.06],[w+.07,-H+.06],[-w-.07,-H+.06]],{cap:1})}
    for(const u of US){const H=h(u),o=s*lat(u),oU=s*(lat(L/2*(1-Math.sqrt(A.rise/K)))-.1),oL=s*(A.wb-.35),yu=yh(u)-.25,col=(a,y0,c,y1,w,d)=>{const B=[[-w,d],[w,d],[w,-d],[-w,-d]],l=B.map(([e,f])=>q(u+e,a+f,y0)),t=B.map(([e,f])=>q(u+e,c+f,y1));b.hex(l,t)};
      if(H>2.6){b.c(OR,.45);col(oU,yu-.1,o,yr(u)-.9,.24,.21);for(const d of[-.27,.27]){b.c(OD,.5);const B=[[d-.03,.3],[d+.03,.3],[d+.03,-.3],[d-.03,-.3]];b.hex(B.map(([e,f])=>q(u+e,oU+f,yu-.1)),B.map(([e,f])=>q(u+e,o+f,yr(u)-.9)))}   // 吊桿：H 型（腹板＋兩片翼板）
        b.c(GY,.5);col(oU,yu-.5,oU+(o-oU)*.06,yu+1.05,.42,.34)}                                                     // 灰色下節點
      // 上下層之間的吊柱；拱肋穿過橋面的那兩根較粗
      if(yl){const ed=Math.abs(H)<4.2&&H<2.6,yb=yl(u)-.5;if(yr(u)-1>yl(u)+.6){const T=Math.min(yu-1.3,yr(u)-.8);b.c(OR,.45);col(oL,yb,lerp(oL,oU,clamp((T-yb)/(yu-yb))),T,ed?.52:.3,ed?.3:.24);b.c(OD,.5);col(oL*1.001,yb+.2,oL,yb+.75,ed?.6:.38,.33)}}}
  }
  // 上方橫梁：橘色箱梁，兩端是灰色加腋
  for(const u of US){const H=h(u);if(H<7.5)continue;const o=lat(u)-.55,y=yr(u),d=.55;b.c(OR,.45);bx(u,0,y-.62,.75,1.15,2*(o-.9));b.c(OD,.5);bx(u,0,y-.66,.9,.07,2*(o-.9));bx(u,0,y+.5,.9,.07,2*(o-.9));b.c(GY,.5);for(const s of[-1,1]){const a=s*(o-.95),c=s*(o+.1),V=(e,z,t)=>q(u+e,z,y+t),lo=[V(-.42,a,-.64),V(.42,a,-.64),V(.42,c,-1.05),V(-.42,c,-1.05)],hi=[V(-.42,a,.6),V(.42,a,.6),V(.42,c,.85),V(-.42,c,.85)];s<0?b.hex(lo,hi):b.hex([lo[1],lo[0],lo[3],lo[2]],[hi[1],hi[0],hi[3],hi[2]])}}
  // 橋面下的橫梁
  for(const u of US)for(const[y,o,D]of yl?[[yh,A.wb-.95,1.25],[yl,A.wb-.6,1.5]]:[[yh,A.wb-.95,1.5]]){b.c(GD,.58);bx(u,0,y(u)-.55-D,.5,D-.35,2*o)}
  // 兩端：拱腳節點、端橫梁、支承與雙柱混凝土墩
  for(const[u,e]of[[0,1],[L,-1]]){const Y=(yl||yh)(u),gs=[-1,1].map(s=>{const c=p(u,s*ARCH_PIER.o);return GND.terr(c[0],c[1])}),top=Y-3.05;
    b.c(GY,.52);for(const s of[-1,1])bx(u+e*1.2,s*(A.wb-.1),Y-2.65,3.4,2.6,1.25);bx(u+e*1.0,0,Y-2.45,1.5,1.75,2*(A.wb-.7));
    if(yl){const yt=yh(u)-.25,ob=A.wb-.55;b.c(GY,.5);for(const s of[-1,1]){bx(u+e*1.0,s*ob,Y-.3,1.5,yt-Y+.3,1.0);b.c(GD,.55);for(const t of[-1,1])bx(u+e*1.0+t*.78,s*ob,Y-.3,.07,yt-Y+.3,1.1);b.c(GY,.5)}bx(u+e*1.0,0,yt-1.75,1.3,1.35,2*ob-.9);b.c(GD,.55);bx(u+e*1.0,0,yt-1.82,1.45,.08,2*ob-.9)}      // 端門架：立柱與端橫梁托住上層橋面
    b.c('#6d6b68',.7);for(const s of[-1,1]){bx(u+e*.9,s*(A.wb-.3),top,1.1,.22,1.0);b.c('#3c3c3c',.8);bx(u+e*.9,s*(A.wb-.3),top+.2,.85,.24,.8);b.c('#6d6b68',.7)}
    b.c('#a5a199',.9).t(2,1.6);const cp=p(u+e*.4,0);b.push(cp[0]-m[0],0,cp[1]-m[1],ry);b.prism([[-1.25,A.wb+.75],[1.25,A.wb+.75],[1.25,-A.wb-.75],[-1.25,-A.wb-.75]],top-1.7,top,{bot:1});b.pop();
    [-1,1].forEach((s,i)=>{const c=p(u,s*ARCH_PIER.o),g=Math.min(gs[i],0)-1.2;b.push(c[0]-m[0],0,c[1]-m[1],ry);b.prism([[-.75,1.25],[.75,1.25],[1.05,.95],[1.05,-.95],[.75,-1.25],[-.75,-1.25],[-1.05,-.95],[-1.05,.95]],g,top-1.65);b.pop();b.wall([[-1.1,1.3],[1.1,1.3],[1.1,-1.3],[-1.1,-1.3]].map(([a,d])=>{const w=q(u+a,s*ARCH_PIER.o+d,0);return[w[0],w[2]]}),Math.max(gs[i],-2)-.3,top-1.7)});b.t(0)}
  b.done(1500)}}
// ── 街道尺度的兩種拱橋 ──
// 範例：新江北橋（汐止，2024 正射影像：兩肋平行、11 道橫梁、每格一根斜撐、端部門形加腋）；汐止聯絡道跨基隆河（淺藍單拱，北端拱腳在東側、南端在西側，斜吊索拉到兩側橋緣的托架）
const archH=(A,F)=>{const K=A.rise+A.foot,YM=F.yH(F.L/2);return{K,YM,h:u=>A.rise-K*(2*u/F.L-1)**2,y:u=>YM+A.rise-K*(2*u/F.L-1)**2}};
function archOcc2(A,F){const{h,y}=archH(A,F),sk=A.ty==='skew',S=sk?[0]:[-1,1],w=A.w||.62;
  for(const s of S)for(let u=0;u<F.L;u+=4){const v=Math.min(F.L,u+4),o=sk?0:s*A.wb,P=[[u,o-w-.1],[v,o-w-.1],[v,o+w+.1],[u,o+w+.1]].map(([a,b])=>F.p(a,b));OCC.put(P,Math.min(y(u),y(v))-1.3,Math.max(y(u),y(v),y((u+v)/2))+1.3,'l')}
  for(const[u,e]of[[0,1],[F.L,-1]]){const P=sk?[[u-2.2,-1.7],[u+2.2,-1.7],[u+2.2,1.7],[u-2.2,1.7]]:[[u-1.4,-A.wb-1],[u+1.4,-A.wb-1],[u+1.4,A.wb+1],[u-1.4,A.wb+1]];OCC.put(P.map(([a,b])=>F.p(a,b)),-3,sk?.9:F.yH(u)-1,'r');const c=F.p(u,0);if(!sk)(WD.pil??=[]).push([c[0],c[1],1.5,F.yH(u)-1])}
  // 橫梁、斜吊索也登記，路燈不可穿過
  if(!sk){const u0=F.L/2*(1-Math.sqrt(Math.max(0,(A.rise-5.6)/(A.rise+A.foot))));OCC.put([[u0,-A.wb],[F.L-u0,-A.wb],[F.L-u0,A.wb],[u0,A.wb]].map(([a,b])=>F.p(a,b)),F.yH(F.L/2)+5.2,y(F.L/2)+1.2,'l')}}
function archB(A,F){const{L,tx,tz,nx,nz,p}=F,{K,YM,h,y:yr}=archH(A,F),sk=A.ty==='skew',C=A.col||'#e4dfd3',CD=A.cod||'#cbc5b8',W=A.w||.62,T_=A.t||.8,m=p(L/2,0),b=new LB(m[0],m[1],0),ry=Math.atan2(-tz,tx),lat=u=>sk?0:lerp(A.wb,A.wt,(h(u)+A.foot)/K);
  const q=(u,o,y)=>{const c=p(u,o);return[c[0]-m[0],y,c[1]-m[1]]},bx=(u,o,y,du,H,dz)=>{const c=q(u,o,0);b.box(c[0],y,c[2],du,H,dz,ry,{bot:1})},N=72,dY=u=>Math.hypot(1,4*K/L*(2*u/L-1));
  const rib=(s,w,t0,t1)=>{const R=[];for(let i=0;i<=N;i++){const u=L*i/N,k=dY(u),o=s*lat(u);R.push([[o-w,t0*k],[o+w,t0*k],[o+w,t1*k],[o-w,t1*k]].map(([a,y])=>q(u,a,yr(u)+y)))}for(let i=0;i<N;i++)for(let k=0;k<4;k++){const c=R[i],d=R[i+1],k1=(k+1)%4;b.quad(c[k1],c[k],d[k],d[k1],L*i/N)}b.quad(R[0][0],R[0][1],R[0][2],R[0][3]);const e=R.at(-1);b.quad(e[3],e[2],e[1],e[0])};
  // 沿橋方向的箱梁：兩端點（u,o,y 中心），寬 w、高 t
  const beam=(a,c,w,t)=>{const dx=c[0]-a[0],dz=c[1]-a[1],l=Math.hypot(dx,dz)||1,ox=-dz/l*w/2,oz=dx/l*w/2,f=(v,y)=>[[v[0]-ox,v[1]-oz],[v[0]+ox,v[1]+oz]].map(([u,o])=>q(u,o,v[2]+y));const[A0,A1]=f(a,-t/2),[B0,B1]=f(c,-t/2),[A2,A3]=f(a,t/2),[B2,B3]=f(c,t/2);b.hex([A1,B1,B0,A0],[A3,B3,B2,A2])};
  const S=sk?[0]:[-1,1],n=Math.floor((L/2-2)/A.panel),US=[];for(let i=-n;i<=n;i++)US.push(L/2+i*A.panel);
  for(const s of S){b.c(C,.42).t(0);rib(s,W,-T_,T_);b.c(CD,.48);rib(s,W+.05,T_-.07,T_+.05);rib(s,W+.05,-T_-.05,-T_+.07);
    b.c(CD,.5);for(let i=-n;i<n;i++){const u=L/2+(i+.5)*A.panel,o=s*lat(u),k=dY(u),sl=yr(u+.5)-yr(u-.5);for(const t of[-1,1]){const a=o+t*(W+.022),c=[[u-.28,-T_*.8],[u+.28,-T_*.8],[u+.28,T_*.8],[u-.28,T_*.8]];b.quad(...(t>0?c:[c[1],c[0],c[3],c[2]]).map(([v,y])=>q(v,a,yr(u)+(v-u)*sl+y*k)))}}}
  if(!sk){const yh=F.yH,Y=u=>yh(u);
    // 吊桿落在護欄外側的邊梁上；邊梁補滿橋面與人行道之間
    const er=Math.max(0,L/2*(1-Math.sqrt(Math.max(0,(A.rise-.6)/K))));
    for(const s of S){const P=[];for(let i=0;i<=24;i++){const u=L*i/24,c=q(u,s*(A.wb-.02),Y(u));P.push([...c,nx,nz])}b.c(CD,.55).sweep(P,[[-.60,-1.35],[.60,-1.35],[.60,.02],[-.60,.02]],{cap:1});
      for(const u of US){if(h(u)<2.2)continue;const o=s*lat(u),yb=Y(u)+.02;b.c('#eceae4',.35).t(8);for(const d of[-.17,.17])b.tube([q(u+d,s*A.wb,yb+.35),q(u+d,o,yr(u)-T_*dY(u)+.03)],.036,6);b.c(C,.45).t(0);bx(u,s*A.wb,yb,.62,.42,.34);b.c(CD,.5);bx(u,o,yr(u)-T_*dY(u)-.26,.56,.32,.3)}}
    // 橫梁、每格一根斜撐（中央對稱）、端部門形加腋
    const X=US.filter(u=>h(u)>6.6);b.c(C,.42);for(const[i,u]of X.entries()){const o=lat(u)-W+.05,y=yr(u);bx(u,0,y-.38,.52,.76,2*o);if(i<X.length-1){const v=X[i+1],f=u+A.panel/2<L/2?1:-1,o1=lat(v)-W+.05;beam([u+.2,f*o,yr(u)],[v-.2,-f*o1,yr(v)],.34,.34)}}
    for(const u of[X[0],X.at(-1)]){const o=lat(u)-W,y=yr(u)-.38,d=u<L/2?-1:1;b.c(C,.42);for(const s of S){const R=[];for(let i=0;i<=6;i++){const a=i/6*PI/2;R.push([o-2.9*(1-Math.sin(a)),2.3*(1-Math.cos(a))])}for(let i=0;i<6;i++){const[a0,y0]=R[i],[a1,y1]=R[i+1],uy=t=>u+d*t*.55,V=(a,t,e)=>q(uy(t)+e,s*a,y+.3-t);const lo=[V(a0,y0+.55,-.22),V(a0,y0+.55,.22),V(a1,y1+.55,.22),V(a1,y1+.55,-.22)],hi=[V(a0,y0,-.22),V(a0,y0,.22),V(a1,y1,.22),V(a1,y1,-.22)];s>0?b.hex([lo[1],lo[0],lo[3],lo[2]],[hi[1],hi[0],hi[3],hi[2]]):b.hex(lo,hi)}}}
    for(const u of US){b.c(CD,.6);bx(u,0,Y(u)-1.5,.42,.95,2*A.wb-1)}
    // 端墩：牆式墩與帽梁
    for(const[u,e]of[[0,1],[L,-1]]){const top=Y(u)-1.45,P=[[-1.1,A.wb+.85],[1.1,A.wb+.85],[1.1,-A.wb-.85],[-1.1,-A.wb-.85]],Q=[[-.8,A.wb-.5],[.8,A.wb-.5],[.8,-A.wb+.5],[-.8,-A.wb+.5]],c=p(u,0);b.c('#a8a49b',.9).t(2,1.6);b.push(c[0]-m[0],0,c[1]-m[1],ry);b.prism(P,top-.9,top,{bot:1});b.prism(Q,Math.min(GND.terr(c[0],c[1]),0)-2.2,top-.85);b.wall(Q,-2.5,top);b.pop();b.c(C,.45).t(0);for(const s of S){bx(u+e*.9,s*A.wb,top,2.3,Math.max(.3,yr(u+.9)-top),W*2+.24)}}
  }else{
    // 斜吊索：拱上每格兩條，拉到左右橋緣的托架
    const ed=[F.hi,F.h2].filter(Boolean);
    for(const u of US){if(h(u)<5)continue;const c=p(u,0);for(const[k,r]of ed.entries()){const g=ribNear(r,c[0],c[1]),s=g.s,a=ribAt(r,s),w=ribW(r,s)+.42,tx1=a.tx,tz1=a.tz,d0=k?ed[0]:ed[1],o0=d0?ribAt(d0,ribNear(d0,a.x,a.z).s):null,sg=o0?Math.sign((a.x-o0.x)*-tz1+(a.z-o0.z)*tx1)||1:1,E=[a.x-tz1*sg*(w+.55),a.y+.05,a.z+tx1*sg*(w+.55)];
        b.c('#dfe9ec',.35).t(8);b.tube([[c[0]-m[0],yr(u)-T_*dY(u)+.05,c[1]-m[1]],[E[0]-m[0],E[1]+.35,E[2]-m[1]]],.045,6);b.c(C,.45).t(0);b.box(E[0]-m[0]+tz1*sg*.35,E[1]-.75,E[2]-m[1]-tx1*sg*.35,.75,.7,1.3,Math.atan2(-tz1,tx1),{bot:1});b.box(E[0]-m[0],E[1]-.1,E[2]-m[1],.5,.5,.34,Math.atan2(-tz1,tx1))}}
    // 拱腳：混凝土座
    for(const[u,e]of[[0,1],[L,-1]]){const c=p(u,0),g=Math.min(GND.terr(c[0],c[1]),0);b.c('#a8a49b',.9).t(2,1.6);b.push(c[0]-m[0],0,c[1]-m[1],ry);const P=[[-2,1.5],[2,1.5],[2,-1.5],[-2,-1.5]];b.prism(P,g-1.5,Math.max(g,GND.terr(c[0],c[1]))+.7);b.wall(P,-2,.8);b.pop();b.t(0)}}
  b.done(1500)}
