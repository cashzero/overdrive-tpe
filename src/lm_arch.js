// 下承／中承式鋼拱橋（共用元件）。位置與尺寸全部寫在地圖資料 M.arch，程式裡不寫座標；產生方式見 data/work/nh_0101/tools/nh3.py
//   M.arch＝[{n:名稱, hi:上層橋面 rib, lo:下層橋面 rib（單層橋省略）, a:[x,z], b:[x,z]（兩端拱腳，橋面在這段必須是直線）,
//            rise:拱頂高出上層路面, foot:拱腳低於上層路面, wb／wt:拱腳／拱頂處拱肋中心離橋中線, panel:吊桿間距,
//            col:拱肋色, org:吊桿與橫梁色}]
// 拱跨內的一般橋墩由 archSkip 取消，兩端的雙柱墩在這裡畫。
// 範例：環東大道跨基隆河（成功橋東側）。依 2024 正射影像與 2026-11 河濱街景：箱形拱肋內傾、上方 9 道橫梁、上下層橋面之間有吊柱。
const archF=A=>{if(A.F!==undefined)return A.F;const[ax,az]=A.a,[bx,bz]=A.b,L=Math.hypot(bx-ax,bz-az),tx=(bx-ax)/L,tz=(bz-az)/L,rb=i=>i===undefined?null:WD.rib.find(r=>r.ri===i),hi=rb(A.hi),lo=rb(A.lo);if(!hi||A.lo!==undefined&&!lo)return A.F=null;/* 局部檢查時橋面不在範圍內 */
  const yAt=r=>{let m=null;return u=>{const q=ribNear(r,ax+tx*u,az+tz*u);return q.y}};
  return A.F={L,tx,tz,nx:-tz,nz:tx,hi,lo,yH:yAt(hi),yL:lo&&yAt(lo),p:(u,o)=>[ax+tx*u-tz*o,az+tz*u+tx*o]}};
// 橋面 r 上的點是否在拱跨內（不立一般橋墩）
const archSkip=(r,x,z)=>(M.arch||[]).some(A=>{if(r.ri!==A.hi&&r.ri!==A.lo)return false;const F=archF(A);if(!F)return false;const u=(x-A.a[0])*F.tx+(z-A.a[1])*F.tz;return u>-9&&u<F.L+9});
const ARCH_PIER={o:4.15,rx:1.25,rt:1.05}; // 雙柱墩：柱中心離中線、橫向與順向半寬
// 先登記兩端墩柱與拱肋的淨空，其他橋墩、路燈、行道樹會讓開
function archOcc(){for(const A of M.arch||[]){const F=archF(A);if(!F)continue;const Y=u=>(F.yL||F.yH)(u),ry=Math.atan2(F.tx,F.tz);
  for(const u of[0,F.L])for(const s of[-1,1]){const c=F.p(u,s*ARCH_PIER.o);OCC.put(OCC.rect(c[0],c[1],ry,-ARCH_PIER.rx-.2,ARCH_PIER.rx+.2,-ARCH_PIER.rt-.2,ARCH_PIER.rt+.2),-3,Y(u)-1,'r');(WD.pil??=[]).push([c[0],c[1],1.45,Y(u)-1])}
  for(const s of[-1,1])for(let u=0;u<F.L;u+=12){const v=Math.min(F.L,u+12),h=w=>A.rise-(A.rise+A.foot)*(2*w/F.L-1)**2,y=Math.min(F.yH(u),F.yH(v)),P=[[u,A.wt-1],[v,A.wt-1],[v,A.wb+1],[u,A.wb+1]].map(([w,o])=>F.p(w,o*s));OCC.put(P,y-A.foot-1.5,y+Math.max(h(u),h(v),h((u+v)/2))+1.2,'l')}}}
function lmArch(){for(const A of M.arch||[]){const F=archF(A);if(!F)continue;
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
