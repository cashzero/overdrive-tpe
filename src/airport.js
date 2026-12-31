// 臺北松山機場：跑道 10/28、滑行道、停機坪、機棚與航廈依 OSM 真實配置（M.air，公尺×10）
const APX=[78.76,-670.47]; // 機場整組平移（M.air 與本檔座標為平移前）
const APC={gold:'#d6920c',conc:'#a9a69c',wht:'#e6e5df',red:'#7b3f33',steel:'#8e9698',glass:'#46595e'};
const apV=c=>c.map(p=>[p[0]/10,p[1]/10]);
// 最小外接矩形：回傳中心、半寬半深、角度（局部 +z 為第一軸的法線）
function apObb(c){let best=null;for(let i=0;i<c.length-1;i++){const a=c[i],b=c[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.5)continue;const ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const p of c){const u=p[0]*ux+p[1]*uz,v=-p[0]*uz+p[1]*ux;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}const A=(u1-u0)*(v1-v0);if(!best||A<best.A){const u=(u0+u1)/2,v=(v0+v1)/2;best={A,x:u*ux-v*uz,z:u*uz+v*ux,w:u1-u0,d:v1-v0,ry:-Math.atan2(uz,ux)}}}return best}
const apArea=c=>{let a=0;for(let i=0;i<c.length;i++){const p=c[i],q=c[(i+1)%c.length];a+=p[0]*q[1]-q[0]*p[1]}return a/2};
// 地面帶：沿折線畫固定寬度
function apLine(b,P,w,y,on=0,off=0){for(let i=0;i<P.length-1;i++){const p=P[i],q=P[i+1],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<.05)continue;const ux=(q[0]-p[0])/l,uz=(q[1]-p[1])/l,nx=-uz*w/2,nz=ux*w/2,sg=(s,e)=>{const a=[p[0]+ux*s,p[1]+uz*s],c=[p[0]+ux*e,p[1]+uz*e];b.quad([a[0]+nx,y,a[1]+nz],[c[0]+nx,y,c[1]+nz],[c[0]-nx,y,c[1]-nz],[a[0]-nx,y,a[1]-nz])};if(on)for(let s=0;s<l;s+=on+off)sg(s,Math.min(l,s+on));else sg(i?-w*.2:0,l+(i<P.length-2?w*.2:0))}}
function apGround(){const A=M.air,b=new LB(),y=.018;b.c('#8d8b84',.86).t(2,4.2);
  for(const[n,c]of A.apron)if(!/軍機2/.test(n)){let p=apV(c).slice(0,-1);b.cap(p,y,1)}
  b.cap([[480,-1052],[558,-1052],[573,-994],[560,-984],[529,-980],[495,-994]],y-.004,1);
  b.done(0,lkMk({polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4}));
  // 標線
  const m=new LB(),Y=.034,W='#d9d8d0',YL='#c99a12';const[r0,r1]=A.runway,L=Math.hypot(r0[0]-r1[0],r0[1]-r1[1]),ux=(r0[0]-r1[0])/L,uz=(r0[1]-r1[1])/L,at=(s,o)=>[r1[0]+ux*s-uz*o,r1[1]+uz*s+ux*o];const st=(s0,s1,o,w)=>apLine(m,[at(s0,o),at(s1,o)],w,Y);
  m.c(W,.7).t(0);for(const o of[-12.6,12.6])st(0,L,o,.5);for(let s=34;s<L-46;s+=24)st(s,s+14,0,.42);
  const DG={1:[[0,-1,0,1]],0:[[-.5,-1,-.5,1],[.5,-1,.5,1],[-.5,1,.5,1],[-.5,-1,.5,-1]],2:[[-.5,1,.5,1],[.5,1,.5,0],[-.5,0,.5,0],[-.5,0,-.5,-1],[-.5,-1,.5,-1]],8:[[-.5,-1,-.5,1],[.5,-1,.5,1],[-.5,1,.5,1],[-.5,-1,.5,-1],[-.5,0,.5,0]]};
  for(const e of[0,1]){const f=s=>e?L-s:s,k=e?-1:1;for(let i=0;i<6;i++)for(const sd of[-1,1])st(f(3),f(16),sd*(1.7+i*1.85),.85);st(f(.4),f(1.4),0,24);
    [...(e?'28':'10')].forEach((c,i)=>{const oo=(i?1:-1)*2.3;for(const[x0,z0,x1,z1]of DG[c]){const sx=x0===x1?0:.4,sz=x0===x1?.4:0;apLine(m,[at(f(24+z0*4.2-sz*k*0),(oo+x0*2.4-sx)*k),at(f(24+z1*4.2),(oo+x1*2.4+sx)*k)],.8,Y)}});
    for(const sd of[-1,1]){st(f(135),f(162),sd*5.5,2.7);for(const[q,n]of[[68,3],[203,2],[270,1]])for(let i=0;i<n;i++)st(f(q),f(q+10),sd*(4.6+i*1.5),.8)}}
  m.c(YL,.7);for(const c of A.taxi)apLine(m,c,.24,Y);
  // 跑道等待線
  for(const c of A.taxi){for(let i=0;i<c.length-1;i++){const f=p=>-(p[0]-r1[0])*uz+(p[1]-r1[1])*ux,a=f(c[i]),d=f(c[i+1]),h=31;if((a-h)*(d-h)<0){const t=(h-a)/(d-a),x=lerp(c[i][0],c[i+1][0],t),z=lerp(c[i][1],c[i+1][1],t),l=Math.hypot(c[i+1][0]-c[i][0],c[i+1][1]-c[i][1]),px=-(c[i+1][1]-c[i][1])/l,pz=(c[i+1][0]-c[i][0])/l,vx=-pz,vz=px;for(const[o,on]of[[0,0],[.45,0],[.9,.9],[1.35,.9]])apLine(m,[[x-px*5+vx*o,z-pz*5+vz*o],[x+px*5+vx*o,z+pz*5+vz*o]],.18,Y,on,on);break}}}
  for(const[n,c]of A.stand){const p=apV(c);apLine(m,p,.2,Y);if(n){const e=p.at(-1),q=p.at(-2),l=Math.hypot(e[0]-q[0],e[1]-q[1])||1,x=(e[0]-q[0])/l,z=(e[1]-q[1])/l;apLine(m,[[e[0]-z*1.6,e[1]+x*1.6],[e[0]+z*1.6,e[1]-x*1.6]],.3,Y)}}
  // 直升機坪
  for(const[x,z,n]of A.heli){if(!n)continue;m.c(YL,.7);const R=5.2,N=36;const ring=[];for(let i=0;i<=N;i++)ring.push([x+Math.sin(i/N*TAU)*R,z+Math.cos(i/N*TAU)*R]);apLine(m,ring,.3,Y);m.c(W,.7);for(const s of[-1,1])apLine(m,[[x+s*1.2,z-1.9],[x+s*1.2,z+1.9]],.5,Y);apLine(m,[[x-1.2,z],[x+1.2,z]],.5,Y)}
  // 1 號坪作業道（紅白界線、服務車道）
  m.c(W,.7);apLine(m,[[205,-1019.5],[400,-1023.5],[474,-1043]],.18,Y,2,1.4);m.c('#b3261c',.7);apLine(m,[[222,-980.5],[372,-979.4]],.2,Y);
  m.done(0,lkMk({polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8}));
  // 邊燈、PAPI、風向袋
  const g=new LB();for(let s=0;s<=L;s+=27)for(const o of[-14.6,14.6]){const p=at(s,o);g.c('#caa23a',.5).t(0).cyl(p[0],0,p[1],.13,.11,.22,8).c(s<30||s>L-30?'#39d06a':'#fff3d0').t(7,6).cyl(p[0],.22,p[1],.09,.05,.1,8)}
  for(const e of[0,1])for(let i=0;i<4;i++){const p=at(e?L-150:150,(e?-1:1)*-(19+i*4));g.c('#d8792a',.5).t(0).box(p[0],.35,p[1],1,.35,.8,-Math.atan2(uz,ux));for(const q of[-.35,.35])g.cyl(p[0]+q,0,p[1],.04,.04,.36,6)}
  for(const[x,z]of[[-71,-1288],[743,-1256]]){g.c('#c8ccca',.5).t(0).cyl(x,0,z,.09,.06,6.2,10);g.c('#e8641c',.7);const F=[];for(let k=0;k<=4;k++){const r=.5-.07*k,R=[];for(let i=0;i<=12;i++){const a=-i/12*TAU;R.push([x+.2+k*.75,5.9+Math.sin(a)*r-k*k*.04,z+Math.cos(a)*r])}F.push(R)}g.grid(F)}
  g.done(700)}
// 拱頂機棚：局部 +z 為棚門
function apHangar(b,o,h,col,door){const{w,d}=o,rs=Math.min(4.6,w*.13),N=14,arc=i=>[-w/2+w*i/N,h+rs*Math.sin(i/N*PI)];b.push(o.x,0,o.z,o.ry);b.c(col,.6).t(8,1.1).prism(b.rect(0,0,w,d),0,h,{cap:0});
  b.c('#8f9a9d',.5).t(8,.9);for(let i=0;i<N;i++){const p=arc(i),q=arc(i+1);b.quad([p[0]*1.01,p[1]+.15,d/2+.5],[q[0]*1.01,q[1]+.15,d/2+.5],[q[0]*1.01,q[1]+.15,-d/2-.5],[p[0]*1.01,p[1]+.15,-d/2-.5]);b.quad([q[0]*1.01,q[1]-.15,d/2+.5],[p[0]*1.01,p[1]-.15,d/2+.5],[p[0]*1.01,p[1]-.15,-d/2-.5],[q[0]*1.01,q[1]-.15,-d/2-.5]);for(const s of[1,-1]){const z=s*(d/2+.5),P=[[p[0]*1.01,p[1]-.15,z],[q[0]*1.01,q[1]-.15,z],[q[0]*1.01,q[1]+.15,z],[p[0]*1.01,p[1]+.15,z]];s>0?b.quad(...P):b.quad(P[1],P[0],P[3],P[2])}}
  b.c(col,.6).t(8,1.1);for(const s of[1,-1]){b.push(0,0,s>0?d/2-.02:-d/2+.02,s>0?0:PI);const pf=[];for(let i=0;i<=N;i++)pf.push(arc(i));extr(b,pf,.02);b.pop()}
  // 橫拉門
  const dw=w*.86,dh=h*.86,n=Math.max(4,Math.round(dw/4.4)),pw=dw/n;for(let i=0;i<n;i++){b.c(i%2?door:'#c6cbca',.55).t(8,.8).box(-dw/2+pw*(i+.5),0,d/2+(i%2?.34:.16),pw+.06,dh,.16);b.c('#2a3437',.2).t(14,.3).box(-dw/2+pw*(i+.5),dh*.62,d/2+(i%2?.44:.26),pw*.62,1.1,.04)}b.c('#5e6668',.5).t(0).box(0,dh,d/2+.3,dw+1.6,.5,.6);
  b.wall(b.rect(0,0,w+.4,d+1),0,h+rs);b.pop()}
function apBlock(b,c,o,fl,col,seed){const fh=3.4,h=fl*fh+.5,r=apArea(c),ratio=Math.abs(r)/o.A;let P;if(ratio>.74){b.push(o.x,0,o.z,o.ry);P=[b.rect(0,0,o.w,o.d)]}else{b.push(0,0,0);P=[r>0?[...c].reverse():c]}
  const p=P[0];b.c(col,.78).t(5,34+[.32,.28,.40][seed%3]).prism(p,0,h);b.c('#b9b6ac',.8).t(2,1);
  for(let i=0;i<p.length;i++){const a=p[i],q=p[(i+1)%p.length],l=Math.hypot(q[0]-a[0],q[1]-a[1]);if(l<.6)continue;b.box((a[0]+q[0])/2,h-.02,(a[1]+q[1])/2,l+.24,.7,.24,-Math.atan2(q[1]-a[1],q[0]-a[0]))}
  if(ratio>.74){b.c('#9aa09c',.6).t(0);if(o.w>12&&o.d>6){b.box(-o.w*.28,h,0,3,2.5,3).c('#c4c8c5',.5).cyl(o.w*.2,h,0,.8,.8,1.7,14).cyl(o.w*.2+2.2,h,0,.8,.8,1.7,14)}b.c('#6d7371',.6).box(0,2.7,o.d/2+.8,Math.min(6,o.w*.3),.18,1.6);b.wall(p,0,h+.7)}
  else for(const t of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[])){let q=t.map(i=>p[i]);if(apArea(q)>0)q.reverse();b.wall(q,0,h+.7)}
  b.pop()}
// 金黃琉璃瓦平頂檐：四周斜檐＋平屋面
function apEave(b,x,y,z,w,d,ov,h){const q=(o)=>[[x-w/2-o,z+d/2+o],[x+w/2+o,z+d/2+o],[x+w/2+o,z-d/2-o],[x-w/2-o,z-d/2-o]],A=q(ov),B=q(ov*.35),C=q(ov-.35);b.c('#8b877d',.85).t(2,2).cap(C,y,-1);b.c('#7c5410',.5).t(0).prism(A,y,y+.28,{cap:0});b.c(APC.gold,.34).t(3,.36);for(let i=0;i<4;i++){const j=(i+1)%4;b.quad([A[i][0],y+.28,A[i][1]],[A[j][0],y+.28,A[j][1]],[B[j][0],y+h,B[j][1]],[B[i][0],y+h,B[i][1]])}b.c('#b9780a',.4).t(0);b.prism(B,y+h,y+h+.32,{top:q(ov*.2)});b.c('#9c988d',.85).t(2,2).cap(q(ov*.19),y+h+.325,1);for(let i=0;i<4;i++){const j=(i+1)%4;b.quad([A[i][0],y,A[i][1]],[C[i][0],y,C[i][1]],[C[j][0],y,C[j][1]],[A[j][0],y,A[j][1]])}}
function apTerminals(){
  // 第一航廈：大廳正面朝南
  const b=new LB(315.6,-927.9,.0165);const W=93,D=24;
  b.c('#8c887d',.85).t(2,1.6).prism(b.rect(0,-D/2,W+6,D+5),0,.16);
  b.c('#39484c',.1).t(1,3.1).prism(b.rect(0,-D/2-.6,W-2.4,D-2.4),.16,12.4,{cap:0});
  const n=13,bw=(W-1.6)/n;for(let i=0;i<=n;i++){const x=-W/2+.8+i*bw;b.c(APC.conc,.8).t(2,1.5).box(x,.16,-.1,1.05,12.3,1.05);b.box(x,.16,-D+.4,1.05,12.3,1.05);if(i===n)break;const cx=x+bw/2;
    // 上層：紅褐豎板與長窗相間
    b.c(APC.red,.75).t(2,1.2);for(const o of[-.32,.32])b.box(cx+o*bw,5.1,-1.05,bw*.23,7.1,.5);b.c('#5c2e26',.75).t(0).box(cx,5.1,-1.2,bw*.10,7.1,.4);b.c('#b3b0a6',.7).t(0).box(cx,8.6,-1.0,bw-1.1,.32,.6);
    b.c(APC.conc,.8).t(2,1.5).box(cx,4.35,-.5,bw-1,.8,1.5);b.c('#c5c9c6',.4).t(0);for(const o of[-.25,.25])b.box(cx+o*bw,.16,-1.15,.12,4.2,.16)}
  for(const s of[-1,1])for(let i=0;i<3;i++){const z=-3.6-i*6.9;b.c(APC.red,.75).t(2,1.2).box(s*(W/2-1.1),5.1,z,.5,7.1,3.4);b.c(APC.conc,.8).t(2,1.5).box(s*(W/2-.4),.16,z-3.45,1,12.3,1)}
  b.c('#bab7ad',.8).t(2,1.6).prism(b.rect(0,-D/2,W+.6,D+.6),12.0,12.75);apEave(b,0,12.75,-D/2,W,D,3.1,2.3);
  // 低檐：各出入口金瓦雨庇
  for(const[x,w,y]of[[-37,12,4.5],[-17,14,4.5],[0,17,5.6],[17.5,13,4.5],[37,12,4.5]]){apEave(b,x,y,1.5,w,1.7,.95,.95);for(const s of[-1,1])b.c('#d7d4ca',.7).t(0).box(x+s*(w/2-.6),0,1.9,.5,y,.5)}
  // 屋頂站名鋼架
  const sw=77,sy=15.6;b.c('#6f787b',.5).t(0);for(let i=0;i<=22;i++){const x=-sw/2+sw*i/22;b.box(x,sy-.2,-3.6,.12,3.7,.12);b.bar([[x,sy,-6.4],[x,sy+3.2,-3.7]],.1,.1)}for(const y of[sy+.1,sy+3.35])b.box(0,y,-3.6,sw,.12,.14);b.c('#aab2b5',.5).t(8,.7).box(0,sy+.2,-3.6,sw,3.15,.06);b.text('tsazh',-20.6,sy+1.78,-3.5,29,0,.35);b.text('tsaen',16.4,sy+1.78,-3.5,42,0,.35);b.text('tsazh',20,sy+1.78,-3.7,29,PI,.1);
  // 旗桿
  b.c('#d5d8d6',.35).t(0).cyl(0,sy-.2,-8,.09,.05,9,10);b.c('#b8202a',.7);b.quad([.06,sy+7,-8],[2.6,sy+6.9,-7.8],[2.6,sy+8.6,-7.8],[.06,sy+8.7,-8]).quad([2.6,sy+6.9,-7.81],[.06,sy+7,-8.01],[.06,sy+8.7,-8.01],[2.6,sy+8.6,-7.81]);b.c('#1d3b8f',.7);b.quad([.06,sy+7.86,-7.97],[1.3,sy+7.81,-7.87],[1.3,sy+8.66,-7.87],[.06,sy+8.7,-7.97]);
  b.wall(b.rect(0,-D/2,W+1.2,D+1.6),0,17);b.zone(b.rect(0,1.4,W+6,3.4),0,7);
  // 後段候機樓（白色量體、空側長窗）
  const blk=(x0,z0,x1,z1,h,c=APC.wht)=>{const X=(x0+x1)/2-315.6,Z=(z0+z1)/2+927.9,w=Math.abs(x1-x0),d=Math.abs(z1-z0);b.c(c,.75).t(2,2.4).prism(b.rect(X,Z,w,d),0,h);b.c('#c9c7bf',.75).t(2,1.6).prism(b.rect(X,Z,w+.3,d+.3),h,h+.55);b.wall(b.rect(X,Z,w+.3,d+.3),0,h+.6);return[X,Z,w,d]};
  blk(269,-952.6,362,-966.5,10.4);blk(362.6,-941,368,-966.8,9);blk(368.4,-950.6,424.8,-967.4,10);blk(263,-930,268.4,-965,9.6);
  for(const[x0,x1,z,h]of[[270,361.6,-966.5,3.6],[370,423.6,-967.4,3.6]]){const X=(x0+x1)/2-315.6;b.c(APC.glass,.1).t(1,3.4).box(X,4.2,z+927.9-.12,x1-x0,h+.6,.3);b.c('#30383a',.7).t(8,1.4).box(X,.1,z+927.9-.1,x1-x0-2,2.9,.22)}
  b.c('#eceae4',.7).t(5,34.32).box(396.5-315.6,.0,-22.6,55,9.4,.3);
  for(const[x,z,w,d,h]of[[290,-958,9,5,2.6],[318,-959,14,6,3.2],[345,-958,7,5,2.4],[384,-959,10,5,2.6],[408,-958,6,6,3.4]])b.c('#b7bbb8',.55).t(8,1).box(x-315.6,z<-900&&x>362?10.5:10.9,z+927.9,w,h,d);
  // 屋頂舊塔台：灰柱、玻璃管制室、金色頂蓋
  b.push(303-315.6,10.9,-961.2+927.9);b.c('#96948c',.85).t(2,1.8).prism(ngon(8,2.3,PI/8),0,11);b.c(APC.gold,.45).t(0).prism(ngon(8,3.9,PI/8),11,11.8,{bot:1});b.c('#d9dad4',.6).prism(ngon(8,3.4,PI/8),11.8,12.7,{top:ngon(8,3.55,PI/8)});b.c('#2f4348',.08).t(1,2.7).prism(ngon(8,3.5,PI/8),12.7,15.3,{top:ngon(8,4.05,PI/8),cap:0});b.c('#e4e5e0',.5).t(0);for(const p of ngon(8,3.6,PI/8))b.box(p[0],12.6,p[1],.16,2.8,.16);b.c(APC.gold,.42).t(3,.36).prism(ngon(8,4.75,PI/8),15.3,17.6,{top:ngon(8,3.7,PI/8),bot:1});b.c('#b9780a',.45).t(0).prism(ngon(8,3.8,PI/8),17.6,18);b.c('#d7dad8',.4).cyl(0,18,0,.07,.03,4.6,8).cyl(1.4,18,.6,.04,.02,2.6,6);b.pop();b.done();
  // 第二航廈：藍色馬賽克長牆
  const t=new LB(234.6,-943.6,.0165),w=55,d=32;t.c('#d9d6ca',.8).t(2,2.2).prism(t.rect(0,0,w,d),0,11.6);t.c('#efeee8',.7).t(2,2).prism(t.rect(0,0,w+.5,d+.5),11.6,12.3);
  const Z=d/2;t.c('#23418f',.45).t(2,.42).box(-1.2,4.5,Z+.02,w-4.6,6.6,.3);const bl=['#1a3380','#3a5cb4','#5474c4','#2c4a9e','#16296a'];for(let i=0;i<520;i++){const X=-w/2+1.4+hash2(i,1)*(w-6.4),Y=4.7+hash2(i,2)*6,s=.22+hash2(i,3)*.5;t.c(bl[hash2(i,4)*5|0],.4).t(0);const z=Z+.178+i*.00002;t.quad([X,Y,z],[X+s*1.6,Y,z],[X+s*1.6,Y+s*.5,z],[X,Y+s*.5,z])}
  t.text('tsat2',14.2,9.2,Z+.23,13.5,0,.2);t.text('tsat2b',14.2,6.9,Z+.23,13.5,0,.2);t.c('#33454a',.1).t(1,3.6).box(-1.2,.15,Z+.02,w-4.6,3.9,.24);t.c('#efeee8',.6).t(0).box(-1.2,4.05,Z+.1,w-3.8,.45,.6);for(let i=0;i<=10;i++)t.box(-w/2+1.1+i*(w-4.6)/10,.1,Z+.2,.22,4,.22);
  t.c('#c4c1b6',.8).t(5,40.42).box(-w/2-.02,4.4,0,.3,6.4,d-5);
  // 波浪玻璃雨庇與樹狀柱
  const R=[];for(let k=0;k<=6;k++){const r=[];for(let i=0;i<=44;i++){const u=i/44,x=-w/2+1+u*(w-12);r.push([x,4.5+.85*Math.sin(u*9.5+k*.45)+.55*Math.sin(k/6*PI),Z+6.3-k*.95])}R.push(r)}t.c('#a9c4c1',.16).t(1,1.5).grid(R);t.grid(R.map(r=>[...r].reverse().map(p=>[p[0],p[1]-.08,p[2]])));t.c('#e9eae5',.45).t(0);for(let i=0;i<=6;i++){const x=-w/2+4+i*(w-18)/6,u=(x+w/2-1)/(w-12),y=k=>4.4+.85*Math.sin(u*9.5+k*.45)+.55*Math.sin(k/6*PI);t.tube([[x,0,Z+3.6],[x+.3,2.3,Z+3.5],[x-.9,y(1)-.1,Z+5.2]],[.24,.2,.1],10);t.tube([[x+.3,2.2,Z+3.5],[x+1,y(5)-.1,Z+1.7]],[.18,.09],10)}
  t.wall(t.rect(0,0,w+.6,d+.6),0,12.4);t.zone(t.rect(-5,Z+3.6,w-9,6),0,6.6);
  t.c('#b7bbb8',.55).t(8,1).box(-12,12.3,-6,11,2.6,6).box(10,12.3,-8,7,2.2,5);t.done()}
// 空橋＋停靠客機＋其他機位
function apPlanes(){const b=new LB();const LV=['#1f5f9a','#0f7f6a','#b0343a','#4a4f86','#c7781e','#2c6e45'];
  const G=[[425.6,-967.6,425.2],[399,-967.4,394.7],[368.4,-966.8,361.2],[336.6,-966.5,329.9],[308.6,-966.5,300.5],[258.4,-965.2,253.1]];
  G.forEach(([x,z,ex],i)=>{const zr=-977.6,ez=-984.6,tun=(p,q,y0,y1,w)=>{const dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz),nx=-dz/l*w/2,nz=dx/l*w/2,A=[[p[0]+nx,y0,p[1]+nz],[q[0]+nx,y1,q[1]+nz],[q[0]-nx,y1,q[1]-nz],[p[0]-nx,y0,p[1]-nz]];b.c('#c2c8c8',.5).t(8,1).hex(A,A.map(v=>[v[0],v[1]+2.5,v[2]]));b.c('#33454a',.12).t(14,.4);for(const s of[1,-1]){const f=(k,h)=>[lerp(p[0],q[0],k)+nx*1.02*s,lerp(y0,y1,k)+h,lerp(p[1],q[1],k)+nz*1.02*s];const Q=[f(.06,1),f(.94,1),f(.94,1.9),f(.06,1.9)];s>0?b.quad(...Q):b.quad(Q[1],Q[0],Q[3],Q[2])}};
    tun([x,z+.2],[x,zr],4.1,4.1,2.2);b.c('#aab0b0',.5).t(8,.8).cyl(x,3.8,zr,1.9,1.9,3.1,18);b.c('#777f80',.6).t(0).cyl(x,0,zr,.55,.55,3.9,14);tun([x,zr],[ex,ez],4.0,2.65,2.1);b.c('#6d7576',.6).t(0);const mx=lerp(x,ex,.72),mz=lerp(zr,ez,.72);b.box(mx-1,0,mz,.3,3.1,.3).box(mx+1,0,mz,.3,3.1,.3).c('#23282b',.7).box(mx,0,mz,2.8,.7,.7);b.c('#e8b51a',.6).t(0).box(ex,2.55,ez-.2,2.5,2.7,1.2);b.zone(b.rect((x+ex)/2,(z+ez)/2-1,Math.abs(x-ex)+4,Math.abs(z-ez)),0,7);
    b.push(ex-2.9,2.95,ez-10.6,0,.8);lmPlane(b,LV[i]);b.pop();b.wall(b.rect(ex-2.9,ez-10.6,4,30),0,7)});
  const far=(x,z,ry,s,c)=>{b.push(x,3.7*s,z,ry,s);lmPlane(b,c);b.pop();b.push(x,0,z,ry);b.wall(b.rect(0,0,5*s,38*s),0,8*s);b.pop()};
  far(372,-1053,PI,.72,LV[4]);far(404,-1050,PI,.72,LV[1]);far(334,-1056,PI,.72,LV[0]);far(352,-1104,0,.7,LV[5]);far(394,-1102,0,.7,LV[2]);
  for(const[x,z]of[[641,-1046],[689,-1058],[737,-1070]])far(x,z,-.244+PI,.86,'#7b858a');
  // 救護直升機（紅白塗裝）
  M.air.heli.filter((h,i)=>h[2]&&i%2===0).slice(0,4).forEach(([x,z],i)=>{b.push(x,.62,z,i*1.1);b.c('#e6e4dc',.4).t(0);b.pushM(new T.Matrix4().makeRotationX(PI/2));b.lathe(0,0,0,[[.0,-6.2],[.16,-6],[.3,-3.2],[.75,-1.8],[1.12,-.4],[1.15,1.4],[.95,2.7],[.5,3.5],[0,3.7]].map(p=>[p[0],p[1]]),18,{smooth:1});b.pop();b.c('#c3231f',.4).box(0,.62,-.3,1.5,.75,2.9).box(0,.1,-5.9,.14,1.9,.9);b.c('#1f2a2e',.12).t(14,.4).box(0,.15,2.35,1.55,.62,1.1);b.c('#23282b',.6).t(0).cyl(0,1.35,-.3,.12,.12,.55,8);for(let k=0;k<4;k++){b.push(0,1.88,-.3,k*PI/2+.3);b.box(2.6,0,0,5.1,.05,.32);b.pop()}for(const s of[-1,1]){b.box(s*1,-.6,.1,.12,.1,3.6);for(const q of[-.8,1])b.box(s*.8,-.55,q,.1,.7,.1,0)}b.wall(b.rect(0,-.8,2.6,9),-.6,2.4);b.pop()});
  // 地勤車輛：拖車頭、行李車、扶梯車
  for(const[x,z,a]of[[410,-990,.4],[378,-986,-.3],[346,-989,.2],[314,-987,.1],[282,-988,1.2],[268,-990,-.5]]){if(OCC.hit(OCC.circ(x+APX[0],z+APX[1],5),.1,3,'l'))continue;b.push(x,0,z,a);b.c('#e3a714',.5).t(0).box(0,.3,0,1.5,.8,2.7).box(0,1.1,-.5,1.3,.75,1.1);b.c('#15181a',.8);for(const s of[-1,1])for(const q of[-.85,.85]){b.pushM(new T.Matrix4().makeRotationZ(PI/2).setPosition(s*.72,.32,q));b.cyl(0,-.1,0,.32,.32,.2,12);b.pop()}for(let k=1;k<4;k++){const q=-1.2-k*2.1;b.c('#7a8486',.6).box(0,.4,q,1.4,.12,1.8);b.c(['#3d5a78','#7b4a32','#4b5557'][k%3],.8).box(0,.52,q,1.2,.85,1.5);b.c('#15181a',.8);for(const s of[-1,1])for(const e of[-.6,.6]){b.pushM(new T.Matrix4().makeRotationZ(PI/2).setPosition(s*.62,.2,q+e));b.cyl(0,-.06,0,.2,.2,.12,10);b.pop()}}b.wall(b.rect(0,-3.4,1.7,9.5),0,1.8);b.pop()}
  b.done()}
function apBuildings(){const ap=M.air.apron.map(a=>apV(a[1])),b=new LB(),mil=new LB();const nearAp=(x,z)=>{let B=null;for(const c of ap)for(const p of c){const d=Math.hypot(p[0]-x,p[1]-z);if(!B||d<B[0])B=[d,p]}return B[1]};const col=['#d8d3c4','#cfc9b8','#c8ccc6','#dcd8cd','#bfb8a6'];
  M.air.bld.forEach(([n,a,ar,q],i)=>{const c=apV(q),o=apObb(c),r=(q.length*7+i*13)%97;if(a==='terminal'||a==='jet_bridge'||/捷運|觀景台/.test(n)||o.x>262&&o.x<362&&o.z>-932&&o.z<-868)return;const t=/軍|基地|指揮/.test(n)||o.x>600?mil:b;const face=(tx,tz)=>{let B=null;for(let k=0;k<4;k++){const ry=o.ry+k*PI/2,s=Math.sin(ry)*(tx-o.x)+Math.cos(ry)*(tz-o.z);if(!B||s>B[0])B=[s,ry,k]}return{...o,ry:B[1],w:B[2]%2?o.d:o.w,d:B[2]%2?o.w:o.d}};
    if(OCC.hit(OCC.rect(o.x+APX[0],o.z+APX[1],o.ry,-o.w/2,o.w/2,-o.d/2,o.d/2),.1,3,'rl')&&!/塔台|雷達/.test(n))return;
    if(/網球場/.test(n)){t.push(o.x,0,o.z,o.w>o.d?o.ry+PI/2:o.ry);const w=Math.min(o.w,o.d),d=Math.max(o.w,o.d);t.c('#3d6b50',.85).t(0).box(0,.0,0,w,.05,d);t.c('#35608a',.85).box(0,.05,0,w*.62,.012,d*.82);t.c('#e6e6df',.7);for(const s of[-1,1]){t.box(s*w*.29,.062,0,.09,.008,d*.78);t.box(0,.062,s*d*.39,w*.58,.008,.09);t.box(0,.062,s*d*.2,w*.44,.008,.07)}t.c('#2c3233',.7).box(0,.06,0,w*.66,.95,.05);for(const x of[-1,1])for(let k=0;k<=5;k++)t.box(x*(w/2-.1),0,-d/2+.1+k*(d-.2)/5,.09,3.2,.09);for(const x of[-1,1])for(const y of[1.6,3.15])t.box(x*(w/2-.1),y,0,.06,.06,d);t.wall(t.rect(-w/2+.1,0,.2,d),0,3.2);t.wall(t.rect(w/2-.1,0,.2,d),0,3.2);t.pop();return}
    if(q.some(p=>{const e=NAV.nearest(p[0]/10+APX[0],p[1]/10+APX[1],0,e=>'ABCDEFT'.includes(e.t),40);return e&&e.d<e.e.w+(SWW[e.e.t]||0)+.4}))return;
    if(/棚廠/.test(n)||a==='hangar'){const p=nearAp(o.x,o.z);apHangar(t,face(p[0],p[1]),ar>700?10.5:8.4,i%2?'#cfd4d2':'#d9d6cb',i%3?'#8fa3ad':'#b4b9b4');return}
    if(/貨運站/.test(n)){const f=face(o.x,o.z+50);t.push(f.x,0,f.z,f.ry);t.c('#c9ccc8',.6).t(8,1.3).prism(t.rect(0,0,f.w,f.d),0,8);t.c('#8e9a9c',.5).t(8,1).prism(t.rect(0,0,f.w+.5,f.d+.5),8,8.7);const k=Math.max(2,Math.floor(f.w/5));for(let j=0;j<k;j++){const x=-f.w/2+(j+.5)*f.w/k;t.c('#5f7078',.55).t(8,.6).box(x,.9,f.d/2+.04,3.4,3.6,.16);t.c('#e3a714',.6).t(0).box(x-1.9,.0,f.d/2+.2,.2,1,.2).box(x+1.9,.0,f.d/2+.2,.2,1,.2)}t.c('#7d8789',.5).t(8,1).box(0,5.2,f.d/2+1,f.w-1,.18,2);t.wall(t.rect(0,0,f.w+.5,f.d+.6),0,8.8);t.pop();return}
    if(/立體停車場/.test(n)){t.push(o.x,0,o.z,o.ry);for(let l=0;l<5;l++){t.c('#b4b1a8',.85).t(2,2).box(0,l*3,0,o.w,.45,o.d);if(l<5){t.c('#d5d2c8',.8).t(2,1.6);for(const s of[-1,1]){t.box(0,l*3+.45,s*(o.d/2-.12),o.w,1,.24);t.box(s*(o.w/2-.12),l*3+.45,0,.24,1,o.d-.5)}}if(l<4){t.c('#a5a299',.85).t(0);for(let x=0;x<=5;x++)for(let z=0;z<=4;z++)t.box(-o.w/2+.7+x*(o.w-1.4)/5,l*3+.45,-o.d/2+.7+z*(o.d-1.4)/4,.55,2.6,.55);t.c('#2a2c2c',.9).box(0,l*3+.45,0,o.w*.7,2.55,o.d*.6)}}t.c('#e8b51a',.6).t(0).box(0,2.45,o.d/2+.3,7,.4,.2);t.wall(t.rect(0,0,o.w,o.d),0,14);t.pop();return}
    if(/塔台/.test(n)){apBlock(t,c,o,3,'#dcd9cf',1);return}
    if(/雷達站/.test(n)&&ar<90){t.push(258.6,0,-1374.6);const BR='#a5552f';t.c(BR,.85).t(4).cyl(0,0,0,4.1,4.1,15.2,40);for(const y of[2.6,3.3,6.4,7.1,10.2,10.9])t.c('#9b9789',.85).t(0).lathe(0,y,0,[[4.1,0],[4.18,0],[4.18,.32],[4.1,.32]],40);t.c('#22292b',.2).t(14,.3);for(let k=0;k<8;k++){t.push(0,0,0,k*TAU/8);for(let f=0;f<4;f++)t.box(0,1.3+f*3.7,4.06,.7,2,.14);t.pop()}t.c('#a9a79c',.85).t(2,1).lathe(0,14.6,0,[[4.1,0],[4.9,.5],[4.9,1.7],[4.7,1.7]],40).lathe(0,18,0,[[4.1,0],[4.8,.5],[4.8,1.5],[0,1.5]],40);t.c('#8f8b80',.85).t(2,1).cyl(0,15.2,0,4.1,4.1,3,40);t.c(BR,.85).t(4).cyl(-4.4,0,2.2,1.9,1.9,16.5,24);t.c('#b1ada1',.85).t(0).cyl(-4.4,16.5,2.2,2,2,.4,24);const S=[];for(let k=0;k<=16;k++){const a=-.55+k/16*(PI/2+.55);S.push([Math.cos(a)*4,Math.sin(a)*4+2.1])}t.c('#e9ebea',.45).t(0).lathe(0,19.5,0,S,40,{smooth:1});t.c('#c2c6c6',.5);for(let k=0;k<6;k++){const L=[];for(let j=0;j<=12;j++){const a=-.5+j/12*(PI/2+.4),h=k*TAU/6+.35*Math.sin(j*1.05);L.push([Math.sin(h)*Math.cos(a)*4.03,Math.sin(a)*4.03+21.6,Math.cos(h)*Math.cos(a)*4.03])}t.tube(L,.05,5)}t.wall(ngon(10,4.6),0,25);t.wall(ngon(8,2).map(p=>[p[0]-4.4,p[1]+2.2]),0,17);t.pop();return}
    if(/雷達站/.test(n))return;
    if(/民用航空局$/.test(n)&&c.length>9){let p=apArea(c)>0?[...c].reverse():c;p=p.slice(0,-1);
      // 交通部民用航空局（對照街景 A1/A2：3–4 層藍灰現代水平帶窗＋直向窗柱弧形大樓，高約 11.4 m）
      t.c('#8d99a1',.76).t(2,1.6).prism(p,0,1.25).prism(p,3.35,4.45).prism(p,6.55,7.65).prism(p,9.75,11.0);
      t.c('#293b46',.14).t(1,3.2).prism(p,1.25,3.35,{cap:0}).prism(p,4.45,6.55,{cap:0}).prism(p,7.65,9.75,{cap:0});
      t.c('#96a2aa',.72).t(2,1.2);ktPiers(t,p,1.25,10.95,2.9,.32,.36);
      t.c('#cfd4d6',.66).t(2,1.4).prism(p,11.0,11.65);
      t.c('#6e787e',.7).t(0).box(316.8,11.65,-843.2,14,1.8,5.5);
      for(const q of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[])){let g=q.map(k=>p[k]);if(apArea(g)>0)g.reverse();t.wall(g,0,12)}return}
    const fl=/航空公司|行政|大樓|辦公室|警察|空廚|訓練|醫務/.test(n)?4:t===mil?(ar>150?2:1)+(r%3===0?1:0):2+r%2;apBlock(t,c.slice(0,-1),o,fl,col[r%5],r)});
  // 北側塔台：混凝土筒身、外擴管制室
  b.push(300,0,-1331.5);b.c('#d3d1c8',.75).t(2,1.7).prism(ngon(8,2.9,PI/8),10,37,{cap:0});b.c('#eceae4',.6).t(8,1).prism(ngon(12,3),37,40,{top:ngon(12,5.4),cap:1});b.c('#2f4348',.08).t(1,3).prism(ngon(12,5.1),40,43.4,{top:ngon(12,5.9),cap:0});b.c('#e2e4e0',.5).t(8,1).prism(ngon(12,6.6),43.4,44.4,{bot:1,top:ngon(12,6)});b.c('#d7dad8',.4).t(0).cyl(0,44.4,0,.1,.04,7,8).cyl(2,44.4,1,.05,.03,3.4,6);b.c('#ff3a22').t(7,8).cyl(0,51.3,0,.2,.2,.4,8);b.pop();
  b.done();mil.done(1100)}
// 站前：飛馬鐘塔、捷運出入口、圓環內圈
function apPlaza(){const b=new LB();b.c('#bdb6a8',.8).t(2,1.4);const R=[[275.5,-901.5],[349.5,-901.5],[355.5,-896],[355.5,-880],[352,-874.5],[300,-873],[274,-873],[271.5,-877],[271.5,-896]];const P=apArea(R)>0?[...R].reverse():R;b.cap(P,.155,1);
  b.c('#44474a',.88).t(2,2.2).cap([[320,-877.5],[352.5,-877.5],[352.5,-901.5],[320,-901.5]],.158,1); // 地面停車場車格線與停放車輛由既有 M.park 種類 5 繪製
  // 鐘塔
  b.push(284,.15,-882);b.c('#a39f94',.8).t(2,1).prism(b.rect(0,0,5.4,5.4),0,.5).prism(b.rect(0,0,4.2,4.2),.5,1);const sq=(r)=>b.rect(0,0,r*2,r*2);b.c('#ecebe5',.55).t(9,1).prism(sq(1.5),1,12.6,{top:sq(1.18)});b.c('#e0ddd2',.6).t(0).prism(sq(1.55),12.6,13);b.c('#ecebe5',.55).t(9,1).prism(sq(1.3),13,14);apEave(b,0,14,0,2.6,2.6,.75,.8);b.c('#ecebe5',.55).t(9,1).prism(sq(.95),14.9,16);
  for(let k=0;k<4;k++){b.push(0,0,0,k*PI/2);b.pushM(new T.Matrix4().makeRotationX(PI/2).setPosition(0,10.9,1.24));b.c('#3a3a38',.5).t(0).cyl(0,0,0,.92,.92,.1,30);b.c('#f3f1ea',.4).cyl(0,.1,0,.82,.82,.03,30);b.pop();b.c('#15171a',.5);for(let h=0;h<12;h++){const a=h/12*TAU;b.box(Math.sin(a)*.68,10.9+Math.cos(a)*.68-.05,1.39,.06,.12,.02)}b.quad([-.04,10.9,1.4],[.04,10.9,1.4],[.03,11.4,1.4],[-.03,11.4,1.4]);b.quad([0,10.86,1.41],[.52,10.72,1.41],[.52,10.78,1.41],[0,10.94,1.41]);b.text('tsaclk',0,5.9,1.47,1.05,0,0,6.4);b.pop()}
  // 球與飛馬銅像
  const BZ='#6e5230';b.c(BZ,.38).t(0);const S=[];for(let k=0;k<=14;k++){const a=-PI/2+k/14*PI;S.push([Math.cos(a)*.85,Math.sin(a)*.85])}b.lathe(0,16.8,0,S,24,{smooth:1});b.c('#8a6a3e',.35);for(const t of[0,1,2]){const L=[];for(let i=0;i<=20;i++){const a=i/20*TAU;L.push(t===0?[Math.cos(a)*.88,16.8,Math.sin(a)*.88]:t===1?[Math.cos(a)*.88,16.8+Math.sin(a)*.88,0]:[0,16.8+Math.sin(a)*.88,Math.cos(a)*.88])}b.tube(L,.05,6)}
  b.c(BZ,.38);b.push(0,18.6,0,.5);b.tube([[-1.7,.1,0],[-1.1,.35,0],[-.2,.35,0],[.7,.5,0],[1.15,1,0],[1.5,1.65,0],[1.75,1.95,0],[2.25,1.75,0],[2.45,1.6,0]],[.12,.44,.46,.48,.36,.25,.24,.17,.1],14);for(const s of[-1,1]){b.tube([[.75,.35,s*.25],[1.4,.05,s*.3],[1.75,-.45,s*.3],[2.05,-.35,s*.3]],[.2,.13,.09,.07],8);b.tube([[-1.05,.25,s*.25],[-1.5,-.3,s*.3],[-2.1,-.45,s*.3],[-2.6,-.8,s*.3]],[.24,.15,.09,.07],8);
    const wg=[];for(let k=0;k<=5;k++){const r=[];for(let i=0;i<=8;i++){const u=i/8,q=k/5;r.push([.5-q*(1.1+u*.9)+u*.1,.8+u*2.1-q*.35*u-u*u*.35,s*(.3+u*1.5)])}wg.push(r)}b.grid(wg);b.grid(wg.map(r=>[...r].reverse().map(p=>[p[0],p[1]-.05,p[2]])))}b.tube([[-1.7,.25,0],[-2.2,.55,0],[-2.8,.35,0],[-3.1,-.1,0]],[.12,.16,.12,.03],8);b.tube([[1.05,1.25,0],[1.35,1.95,0],[1.6,2.2,0]],[.1,.14,.05],6);b.pop();b.wall(sq(2.7),0,1.2);b.wall(sq(1.5),1,20);b.pop();
  // 捷運松山機場站出入口：弧形懸挑玻璃頂
  for(const[x,z,r]of[[300,-895.8,0],[312,-880.5,PI]]){b.push(x,.15,z,r);b.c('#8f9390',.7).t(2,1).box(-2.6,0,0,.3,1.1,8).box(2.6,0,0,.3,1.1,8).box(0,0,-4,5.5,1.1,.3);b.c('#101314',.9).t(0).box(0,.0,-.2,4.9,.06,7.4);for(let i=0;i<7;i++)b.c('#77736a',.8).box(0,.06,3-i*.9,4.8,.04,.08);b.c('#dfe3e2',.35).t(0);const f=[];for(let k=0;k<=8;k++){const u=k/8,R_=[];for(let i=0;i<=6;i++)R_.push([-3.3+i*1.1,2.7+2.5*Math.sin(u*PI*.62)+.25*Math.sin(i/6*PI),-5+u*10.4].map((v,j)=>j===2?-v:v));f.push(R_)}b.c('#8fb0b2',.12).t(1,1.3).grid(f.map(q=>[...q].reverse()).reverse().map(q=>[...q].reverse()));b.grid(f.map(q=>q.map(p=>[p[0],p[1]-.07,p[2]])).map(q=>[...q]));b.c('#e4e7e5',.35).t(0);for(const s of[-1,1])for(const z0 of[-4.1,0,3.9]){const u=(-z0+5)/10.4;b.box(s*2.6,1.1,z0,.18,1.5+2.5*Math.sin(u*PI*.62),.18)}b.c('#1c6fb8',.5).box(3.6,0,4.6,.16,3.4,.16).box(3.6,3.4,4.6,1.3,1.3,.2);b.c('#ffffff',.5).box(3.6,3.75,4.72,.7,.6,.02);b.wall(b.rect(0,0,5.6,8.4),0,1.4);b.zone(b.rect(0,0,7,11),1.4,5.6);b.pop()}
  // 飛馬鐘塔周邊低石緣花圃框（外擴至 11.2 m，完全避開鐘塔 5.4 m 底座；高度 <0.28 m）
  b.push(284,.155,-882);b.c('#8d8980',.82).t(2,1.2);
  for(const s of[-1,1]){b.box(0,0,s*5.55,11.3,.11,.20);b.box(s*5.55,0,0,.20,.11,10.9)}
  b.c('#3d3225',.95).t(0).cap(b.rect(0,0,10.9,10.9),.07,1);b.pop();
  // 廣場南緣深灰圓柱石墩車阻（對照街景 A2 左側）
  for(let x=277;x<=350;x+=3.6){if(x>312&&x<322)continue;b.c('#55595c',.75).t(2,1).cyl(x,.16,-873.6,.24,.26,.60,12);b.c('#2c3033',.6).t(0).cyl(x,.76,-873.6,.25,.22,.05,12)}
  b.done()}

// 松山機場專屬白色雙翼展翅造型路燈（纖細比例，對照街景 A2/A3/A4）
function apWingLamp(b,x,z,ry=0){
  b.push(x,.15,z,ry);
  b.c('#464c50',.55).t(0).cyl(0,0,0,.14,.12,.22,12);
  b.c('#dce0e2',.38).t(0).cyl(0,.20,0,.088,.058,6.15,12);
  // 中段修長乳白倒錐燈罩筒＋上下深灰金屬束環（直徑約 17–32 cm，避免過粗）
  b.c('#5a6266',.45).cyl(0,3.88,0,.095,.095,.06,12).cyl(0,5.24,0,.172,.172,.06,14);
  b.c('#eff2f0',.26).t(7,.35).cyl(0,3.93,0,.086,.162,1.32,14);
  b.c('#dce0e2',.38).t(0);
  for(const s of[-1,1]){
    b.tube([[0,5.32,0],[s*.42,5.88,0],[s*.98,6.32,0],[s*1.38,6.50,0]],[.038,.032,.026,.022],8);
    b.tube([[0,5.75,0],[s*.48,6.12,0],[s*.86,6.28,0]],[.020,.018,.016],6);
    b.c('#c4cbce',.36).box(s*1.36,6.49,0,.44,.055,.19);
    b.c('#fff6df',.2).t(7,2.4).box(s*1.36,6.46,0,.36,.03,.13);
    b.c('#dce0e2',.38).t(0);
  }
  b.wall(b.rect(0,0,.32,.32),0,6.6);b.pop();
}
// 原生 Hedges 輔助：將機場局部折線轉為世界座標取樣點（每 ~0.9 m 一點，配合 road.js 葉卡密度）
function apHedgePts(P,step=.9){
  const Q=[];
  for(let i=0;i<P.length-1;i++){
    const a=P[i],c=P[i+1],L=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.max(1,Math.round(L/step));
    for(let k=0;k<n;k++)Q.push([lerp(a[0],c[0],k/n)+APX[0],lerp(a[1],c[1],k/n)+APX[1]]);
  }
  Q.push([P.at(-1)[0]+APX[0],P.at(-1)[1]+APX[1]]);
  return Q.map((p,i)=>{
    const a=Q[Math.max(0,i-1)],c=Q[Math.min(Q.length-1,i+1)],dx=c[0]-a[0],dz=c[1]-a[1],l=Math.hypot(dx,dz)||1;
    return{x:p[0],z:p[1],nx:-dz/l,nz:dx/l};
  });
}
// 兩次 Chaikin 圓滑化折線（繪製 S 形流線綠籬）
function apSmooth(P,it=2){
  for(;it--;){
    const o=[P[0]];
    for(let i=0;i<P.length-1;i++){
      const a=P[i],c=P[i+1];
      if(i)o.push([lerp(a[0],c[0],.25),lerp(a[1],c[1],.25)]);
      if(i<P.length-2)o.push([lerp(a[0],c[0],.75),lerp(a[1],c[1],.75)]);
    }
    o.push(P.at(-1));P=o;
  }
  return P;
}
// 在原生 Hedges.p 直接加入交叉花草葉片（紅花 cell=2,v=0；粉紅花 cell=3,v=0；黃花 cell=2,v=1；觀葉草叢 cell=6/7/11）
function apTuft(HD,lx,lz,y,cell,s=.56,sy=.42,v=0){
  const x=lx+APX[0],z=lz+APX[1],h=hash2(x*7.1,z*5.3);
  HD.p.push({x,z,y,a:h*40,s:s*(.85+.3*h),sy:sy*(.82+.36*hash2(z,x)),e:[cell+16*v,h*.8-.1,0,0]});
}
function apFlowerLine(HD,P,y,cell=2,v=0,step=.55,s=.54,sy=.38){
  const pts=apHedgePts(P,step);
  pts.forEach((p,i)=>{const j=(hash2(p.x*3,p.z*5)-.5)*.14;const h=hash2(p.x*7.1,p.z*5.3);
    HD.p.push({x:p.x+p.nx*j,z:p.z+p.nz*j,y,a:h*40,s:s*(.85+.3*h),sy:sy*(.82+.36*hash2(p.z,p.x)),e:[cell+16*v,h*.8-.1,0,0]})});
}
// 黃底黑字圓形月台站號牌（1–5 號，雙面朝東西，對照街景 A3）
function apBerthSign(b,x,y,z,num){
  b.push(x,y,z);
  b.c('#454d53',.45).t(0).box(0,.38,.12,.06,.34,.24); // 吊掛支架接回雨庇前緣
  b.pushM(new T.Matrix4().makeRotationZ(PI/2));
  b.c('#24292e',.45).lathe(0,-.040,0,[[0,0],[.41,0],[.41,.080],[0,.080]],24);
  b.c('#f0be14',.30).lathe(0,-.046,0,[[0,0],[.37,0],[.37,.092],[0,.092]],24);
  b.pop();
  b.c('#16191c',.5);
  for(const s of[-1,1]){
    const X=s*.048;
    if(num===1){b.box(X,-.20,0,.014,.40,.085).box(X,.11,-s*.06,.014,.065,.10)}
    else if(num===2){b.box(X,.13,0,.014,.065,.24).box(X,-.02,0,.014,.065,.24).box(X,-.20,0,.014,.065,.24).box(X,.01,s*.09,.014,.15,.065).box(X,-.16,-s*.09,.014,.15,.065)}
    else if(num===3){b.box(X,.13,0,.014,.065,.24).box(X,-.02,0,.014,.065,.22).box(X,-.20,0,.014,.065,.24).box(X,-.20,s*.09,.014,.40,.065)}
    else if(num===4){b.box(X,-.20,s*.07,.014,.40,.065).box(X,-.02,-s*.09,.014,.22,.065).box(X,-.04,0,.014,.065,.26)}
    else{b.box(X,.13,0,.014,.065,.24).box(X,-.02,0,.014,.065,.24).box(X,-.20,0,.014,.065,.24).box(X,.01,-s*.09,.014,.15,.065).box(X,-.16,s*.09,.014,.15,.065)}
  }
  b.pop();
}
// 松山機場入口街道景觀：第一航廈公車月台島長廊、展翅路燈、原生 Hedges 綠籬花圃、標誌與地面標線（對照街景 A1–A4）
function apStreetscape(){
  const b=new LB(),m=new LB();
  const H=(WD.airHedges=[]);

  // 1. 第一航廈前長條公車候車月台島（東段 x=311..344、西段 x=284.5..303.5，中心 z=-912.53，對照街景 A3）
  const shelter=(x0,x1,nums)=>{
    const z=-912.53,L=x1-x0,cx=(x0+x1)/2,ST='#4b545b',FR='#3d454b';
    // 月台地坪與公車側黃色導盲警示條（比照 props.js WD.busSt）
    b.c('#c2bdb3',.82).t(2,1.5).box(cx,0,z,L,.18,3.06);
    b.c('#d9b21c',.68).t(0).box(cx,.182,z-1.36,L-.4,.012,.14);
    // 面向南側小客車道的低矮紅磚花台緣石（對照街景 A3 約兩皮磚高，頂面 y=0.295；上方由原生 Hedges.run 種黃金榕綠籬）
    b.c('#8d473b',.86).t(4).box(cx,.18,z+1.16,L-.3,.095,.66);
    b.c('#b8b3a8',.78).t(2,1.2).box(cx,.272,z+1.16,L-.24,.022,.70);
    b.c('#3b2f22',.95).t(0).box(cx,.275,z+1.16,L-.46,.012,.52);
    // 斜頂金屬雨庇長廊：厚實收邊壓頂＋銀灰頂板＋淺灰底板＋暖白 LED 燈帶＋橫向鋼構懸臂梁
    const zN=z-.96,zS=z+.92,yN=3.20,yS=2.70;
    b.c('#c4c9cc',.36).t(8,1.2).quad([x0,yN,zN],[x1,yN,zN],[x1,yS,zS],[x0,yS,zS]);
    b.c('#d4d8da',.44).t(0).quad([x1,yN-.11,zN],[x0,yN-.11,zN],[x0,yS-.11,zS],[x1,yS-.11,zS]);
    b.c('#454d53',.42).box(cx,yN-.13,zN,L+.08,.16,.10).box(cx,yS-.13,zS,L+.08,.15,.10);
    // 兩端封口側板，使雨庇成完整立體結構
    for(const ex of[x0,x1]){
      const s=ex===x0?-1:1;
      const Q=[[ex,yN-.12,zN],[ex,yN,zN],[ex,yS,zS],[ex,yS-.12,zS]];
      b.c('#454d53',.42).quad(...(s>0?Q:[...Q].reverse()));
    }
    // 藍色航廈公車帶飾條與連續暖白嵌入式 LED 照明燈帶
    b.c('#1d5c8c',.45).box(cx,yN-.24,zN-.02,L-.2,.11,.04);
    b.c('#fff2dd',.25).t(7,.85).box(cx,(yN+yS)/2-.125,z-.06,L-1.2,.025,.14);
    const n=Math.max(3,Math.round(L/4.8)),dx=(L-1.2)/n;
    for(let i=0;i<=n;i++){
      const px=x0+.6+dx*i;
      // 深灰圓鋼柱＋底座法蘭＋上橫梁與斜撐
      b.c(FR,.45).t(0).cyl(px,.18,z+.66,.10,.09,.10,10).cyl(px,.18,z-.58,.10,.09,.10,10);
      b.c(ST,.40).cyl(px,.26,z+.66,.06,.058,2.40,12).cyl(px,.26,z-.58,.06,.058,2.76,12);
      b.bar([[px,yN-.14,zN+.06],[px,yS-.14,zS-.06]],.07,.09);
      b.bar([[px,2.35,z+.64],[px,2.85,z+.12]],.045,.045);
      if(i<n){
        const mx=px+dx*.5,bw=dx-.16;
        // 鋁框玻璃擋風牆＋交錯發光路線燈箱（比照 WD.busSt）
        if(i%3===1){
          b.c('#dfe8ee',.28).t(7,.45).box(mx,.48,z+.66,bw-.36,1.62,.10);
          b.c('#1d5c8c',.45).t(0).box(mx,1.98,z+.66,bw-.32,.20,.12);
          b.c(FR,.42).box(mx,2.18,z+.66,bw-.28,.07,.13).box(mx,.44,z+.66,bw-.28,.07,.13);
        }else{
          b.c('#7b949c',.12).t(1,2.2).box(mx,.46,z+.66,bw-.08,1.72,.03);
          b.c(FR,.42).t(0).box(mx,2.19,z+.66,bw,.055,.065).box(mx,.44,z+.66,bw,.055,.065).box(mx,.46,z+.66,.045,1.72,.06);
          // 柚木色長椅＋深灰鋼腳
          b.c('#a7763f',.58).box(mx,.48,z+.34,Math.min(2.2,bw-.7),.06,.38).box(mx,.72,z+.52,Math.min(2.2,bw-.7),.16,.04);
          b.c('#3f464b',.5).box(mx-.72,.18,z+.34,.06,.32,.30).box(mx+.72,.18,z+.34,.06,.32,.30);
        }
      }
    }
    nums.forEach(([px,num])=>apBerthSign(b,px,2.52,zN-.14,num));
    b.wall(b.rect(cx,z-.18,L,1.88),0,3.25);
    // 月台紅磚花台上的原生黃金榕修剪綠籬（由 y=0.29 長至 0.87 m，茂密自然且零重疊）
    H.push(HD=>{
      HD.run(apHedgePts([[x0+.55,z+1.16],[x1-.55,z+1.16]],.85),.58,.58,.29,0);
      for(let x=x0+1.4;x<x1-1.0;x+=3.2)apTuft(HD,x,z+1.16,.76,7,.36,.24,0);
      apTuft(HD,x0+.85,z+1.16,.80,2,.42,.28,0);apTuft(HD,x1-.85,z+1.16,.80,2,.42,.28,0);
    });
  };
  shelter(311.0,344.0,[[335.5,1],[325.0,2],[314.5,3]]);
  shelter(284.5,303.5,[[297.5,4],[286.5,5]]);

  // 2. 白色雙翼展翅造型路燈（月台島款置於北緣 z=-913.80、雙臂南北跨展，絕不穿插雨庇）
  for(const[x,z,ry]of[
    [289,-913.78,PI/2],[300,-913.78,PI/2],[316,-913.78,PI/2],[328,-913.78,PI/2],[340,-913.78,PI/2],
    [303,-856.6,0],[318,-856.6,0],[333,-856.6,0],[348,-856.6,0],
    [295,-871.2,0],[310,-871.2,0],[325,-871.2,0],[340,-871.2,0],
    [270,-855,0],[268.8,-838,0],[284,-842,0],
    [253.6,-886,PI/2],[253.6,-868,PI/2],[253.6,-850,PI/2],[253.6,-832,PI/2],
    [372.0,-892,PI/2],[372.0,-875,PI/2],
  ])apWingLamp(b,x,z,ry);

  // 3. 原生 Hedges 景觀植栽群（對照街景 A1/A2/A4：3D 葉卡綠籬＋修剪灌木球＋紅／粉紅花叢）
  H.push(HD=>{
    // (a) 飛馬鐘塔環繞花圃（完全位於 5.4 m 底座四角 r=3.82 m 外側，低綠籬環＋紅粉花帶＋四角修剪球）
    const cr=[];for(let i=0;i<=24;i++){const a=i/24*TAU;cr.push([284+Math.cos(a)*4.42,-882+Math.sin(a)*4.42])}
    HD.run(apHedgePts(cr,.85),.66,.46,.22,0);
    for(let i=0;i<28;i++){const a=i/28*TAU;apTuft(HD,284+Math.cos(a)*5.02,-882+Math.sin(a)*5.02,.22,i%3?2:3,.52,.34,0)}
    for(const sx of[-1,1])for(const sz of[-1,1])HD.ball(284+APX[0]+sx*4.75,-882+APX[1]+sz*4.75,.22,.44,1);

    // (b) 入口中央三角綠島（雙弧交錯黃金榕／深綠綠籬＋紅花點綴＋低修剪球，避開 (268.8,-838) 路燈並保持鐘塔視線開闊）
    HD.run(apHedgePts(apSmooth([[267.0,-869.5],[270.0,-870.2],[273.0,-869.4],[272.4,-860.0],[271.4,-848.0],[270.2,-836.5]]),.9),.82,.54,.19,0);
    HD.run(apHedgePts(apSmooth([[267.2,-864.5],[267.8,-853.0],[268.3,-841.5]]),.9),.78,.58,.19,1);
    apFlowerLine(HD,apSmooth([[266.6,-868.5],[270.0,-871.0],[273.5,-868.5]]),.19,2,0,.52,.54,.36);
    apFlowerLine(HD,apSmooth([[273.3,-862.0],[272.2,-849.0],[270.8,-837.5]]),.19,2,0,.65,.48,.34);
    for(const[lx,lz,r,st]of[[269.8,-866.0,.52,1],[269.6,-859.0,.48,0],[270.0,-851.5,.50,1],[269.4,-844.5,.42,0],[268.9,-832.0,.38,1]])HD.ball(lx+APX[0],lz+APX[1],.19,r,st);

    // (c) 進場道右側經典 S 形黃金榕大綠籬＋紅花花圃（對照街景 A1 右前景）
    const sCurve=apSmooth([[286.6,-833.5],[289.8,-838.5],[287.2,-844.2],[290.6,-849.4],[296.8,-852.4]],3);
    HD.run(apHedgePts(sCurve,.85),1.28,.74,.16,0);
    apFlowerLine(HD,apSmooth([[285.4,-835.0],[287.6,-839.2],[285.6,-844.2],[288.2,-849.5]]),.16,2,0,.48,.58,.40);
    apFlowerLine(HD,apSmooth([[290.6,-842.0],[292.4,-846.8],[296.0,-850.0]]),.16,2,0,.55,.54,.36);
    for(const[lx,lz,r,st]of[[291.2,-836.5,.55,1],[289.2,-846.5,.48,1],[294.2,-848.8,.52,0]])HD.ball(lx+APX[0],lz+APX[1],.16,r,st);

    // (d) 民航局北側沿環道南段雙層景觀綠籬＋紅粉花帶（北移 0.7 m 完全避開民航局弧牆，對照街景 A2 右側）
    HD.run(apHedgePts(apSmooth([[300.0,-855.7],[311.5,-855.8],[323.5,-855.5],[335.5,-855.8],[346.5,-855.6]]),.9),.74,.48,.16,0);
    HD.run(apHedgePts([[300.5,-854.4],[315.0,-854.4]],.9),.86,.88,.16,1);
    HD.run(apHedgePts([[323.5,-854.4],[346.0,-854.4]],.9),.88,.94,.16,1);
    apFlowerLine(HD,[[301.0,-855.0],[316.0,-855.0]],.16,2,0,.62,.52,.38);
    apFlowerLine(HD,[[324.0,-855.0],[345.0,-855.0]],.16,3,0,.62,.52,.38);
    for(const[lx,lz,r,st]of[[306,-855.1,.52,1],[317.8,-854.6,.58,1],[329.5,-855.1,.54,0],[341.0,-855.1,.54,1]])HD.ball(lx+APX[0],lz+APX[1],.16,r,st);

    // (e) 地面停車場西緣與北緣自然修剪矮綠籬（避開種類 5 停車格至少 0.85 m）
    HD.run(apHedgePts([[319.0,-899.4],[319.0,-879.0]],.9),.74,.56,.16,1);
    HD.run(apHedgePts([[320.6,-901.05],[350.6,-901.05]],.9),.62,.48,.16,0);
    for(const[lx,lz,r,st]of[[319.0,-878.2,.44,0],[319.0,-900.8,.46,1],[351.4,-900.8,.44,1]])HD.ball(lx+APX[0],lz+APX[1],.16,r,st);

    // (f) 出口段西側紅磚圍牆後方茂密高綠籬（與紅磚牆 x=252.2 分隔 0.55 m，零重疊，對照街景 A4 右側）
    HD.run(apHedgePts([[251.1,-878.5],[251.1,-831.5]],.95),.92,1.38,.15,1);
  });

  // 4. 進場道右側機場黑灰直立導覽牌（對照街景 A1 右側；環道南段號誌改由既有 M.xs 原生號誌繪製）
  b.push(288.2,.15,-851.8,.25);
  b.c('#55595c',.6).t(0).box(0,0,0,1.35,.14,.32);
  b.c('#24292e',.48).box(0,.14,0,1.22,2.78,.20);
  b.c('#e8ecf0',.4).box(0,2.15,.11,.92,.16,.015).box(0,1.68,.11,.84,.10,.015).box(0,1.34,.11,.84,.10,.015);
  b.c('#e8be1a',.4).box(-.36,2.50,.11,.20,.20,.015);
  b.wall(b.rect(0,0,1.35,.32),0,2.95);b.pop();

  // 6. 出口段西側矮紅磚圍牆＋石壓頂＋磚柱（後方綠籬由原生 Hedges 繪製，對照街景 A4 右側）
  b.c('#8a4439',.86).t(4).box(252.2,.0,-855.0,.32,.94,48);
  b.c('#b8b3a8',.78).t(2,1.2).box(252.2,.94,-855.0,.38,.07,48.1);
  for(let z=-878;z<=-832;z+=6)b.c('#7e3d33',.86).t(4).box(252.2,.0,z,.42,1.04,.42);
  b.wall(b.rect(252.2,-855.0,.45,48),0,1.1);

  // 7. 地面特殊標線：環道南段減速條紋（街景 A2，退開行穿線不重疊）＋出口段黃色網狀線與綠底白條行穿線（街景 A4）
  const Y=.028;
  m.c('#e6e6de',.72).t(0);
  for(let i=0;i<5;i++)apLine(m,[[304.2+i*1.35,-868.0],[304.2+i*1.35,-859.0]],.26,Y);
  m.c('#e0aa16',.72);
  const wx0=255.8,wx1=265.4,wz0=-866.5,wz1=-858.5;
  apLine(m,[[wx0,wz0],[wx1,wz0],[wx1,wz1],[wx0,wz1],[wx0,wz0]],.22,Y);
  for(let k=-6;k<=12;k++){
    const a=wx0+k*1.8,xA=Math.max(wx0,Math.min(wx1,a)),zA=wz0+(xA-a),xB=Math.max(wx0,Math.min(wx1,a+wz1-wz0)),zB=wz0+(xB-a);
    if(Math.hypot(xB-xA,zB-zA)>.5)apLine(m,[[xA,zA],[xB,zB]],.16,Y);
    const b0=wx0+k*1.8,xC=Math.max(wx0,Math.min(wx1,b0)),zC=wz1-(xC-b0),xD=Math.max(wx0,Math.min(wx1,b0+wz1-wz0)),zD=wz1-(xD-b0);
    if(Math.hypot(xD-xC,zD-zC)>.5)apLine(m,[[xC,zC],[xD,zD]],.16,Y);
  }
  m.c('#2b8a5c',.78).quad([wx0,Y-.004,-857.6],[wx1,Y-.004,-857.6],[wx1,Y-.004,-854.0],[wx0,Y-.004,-854.0]);
  m.c('#ecece4',.7);for(let x=wx0+.5;x<=wx1-.4;x+=.95)apLine(m,[[x,-857.4],[x,-854.2]],.42,Y);
  m.done(0,lkMk({polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8}));
  b.done(700);
}

// 圍牆：機場地界內縮 1 m，航廈前庭與道路處留空
function apFence(){const F=M.air.fence,b=new LB(),n=F.length-1;let A=0;for(let i=0;i<n;i++)A+=F[i][0]*F[i+1][1]-F[i+1][0]*F[i][1];const sg=A>0?1:-1;let cnt=0;
  for(let i=0;i<n;i++){const p=F[i],q=F[i+1],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<1)continue;const ux=(q[0]-p[0])/L,uz=(q[1]-p[1])/L,nx=-uz*sg,nz=ux*sg,k=Math.max(1,Math.round(L/6)),l=L/k,ry=-Math.atan2(uz,ux);
    for(let j=0;j<k;j++){const s=(j+.5)*l,x=p[0]+ux*s+nx*1.1,z=p[1]+uz*s+nz*1.1;if(x>110&&x<530&&z>-965)continue;const r=OCC.rect(x+APX[0],z+APX[1],ry,-l/2+.3,l/2-.3,-.16,.16);if(OCC.hit(r,.05,2.6,'lrb'))continue;const e=NAV.nearest(x+APX[0],z+APX[1],0,e=>'ABCDEF'.includes(e.t)||e.t==='T',34);if(e&&!(e.e.t==='T'&&e.y<-1.5)&&e.d<e.e.w+(SWW[e.e.t]||0)+.7)continue;
      b.push(x,0,z,ry);b.c('#c6c4ba',.85).t(2,1.6).box(0,0,0,l,1.5,.18);b.c('#aeaba0',.85).t(0).box(-l/2+.12,0,0,.26,2.5,.26);b.c('#7e8a86',.5).box(0,2.35,0,l,.06,.06).box(0,1.95,0,l,.04,.04).box(0,1.7,0,l,.04,.04);for(let u=-l/2+.6;u<l/2;u+=.6)b.box(u,1.5,0,.035,.88,.035);b.wall(b.rect(0,0,l,.24),0,2.5);b.pop();cnt++}}
  // 民權東路北側與民族東路北側沿街 3 m 灰色方格預鑄混凝土機場圍牆（對照街景 A5、J031、J030）
  const wallSeg=(P)=>{for(let i=0;i<P.length-1;i++){const a=P[i],c=P[i+1],L=Math.hypot(c[0]-a[0],c[1]-a[1]),ux=(c[0]-a[0])/L,uz=(c[1]-a[1])/L,k=Math.max(1,Math.round(L/4.5)),l=L/k,ry=-Math.atan2(uz,ux);
    for(let j=0;j<k;j++){const s=(j+.5)*l,wx=a[0]+ux*s,wz=a[1]+uz*s,x=wx-APX[0],z=wz-APX[1];
      const r=OCC.rect(wx,wz,ry,-l/2+.2,l/2-.2,-.28,.28);if(OCC.hit(r,.05,3.2,'lrb'))continue;
      const e=NAV.nearest(wx,wz,0,e=>'ABCDEFT'.includes(e.t),28);if(e&&!(e.e.t==='T'&&e.y<-1.5)&&e.d<e.e.w+(SWW[e.e.t]||0)+.4)continue;
      b.push(x,0,z,ry);
      b.c('#9ea09b',.86).t(2,1.5).box(0,0,0,l,2.95,.26);
      b.c('#868984',.88).box(0,.55,.13,l-.65,1.85,.04).box(0,.55,-.13,l-.65,1.85,.04);
      b.c('#b5b6b0',.82).t(0).box(-l/2,0,0,.38,3.15,.40).box(0,2.95,0,l+.06,.16,.38);
      b.wall(b.rect(0,0,l,.4),0,3.2);b.pop();cnt++}}};
  wallSeg([[434,-1491.8],[545,-1500.2],[595,-1501.8]]);
  wallSeg([[196,-1624.0],[268,-1558.5],[323,-1508.5]]);
  LMK.fence=cnt;if(b.g.n)b.done(520)}
// 起降客機
function apFly(){const[r0,r1]=M.air.runway.map(p=>[p[0]+APX[0],p[1]+APX[1]]);
  const p=new LB();lmPlane(p,'#d08a1c');p.c('#ff2a1c').t(7,30).cyl(0,2,0,.14,.14,.2,8);p.c('#ffffff').t(7,40).box(-1.4,-1.2,5.2,.3,.3,.3).box(1.4,-1.2,5.2,.3,.3,.3);const m=addMesh(p.g.build(),lkMat(),{cast:1});m.frustumCulled=false;const A=V3(r1[0]+12,3.7,r1[1]+.5),B=V3(r0[0]-12,3.7,r0[1]-.5),d=B.clone().sub(A).normalize();let t=20;const e=new T.Euler(0,0,0,'YXZ');LMK.st.push((dt,c)=>{t+=dt;const T_=95,u=t%T_,ln=(t/T_|0)%2;if(u>62){m.visible=false;return}m.visible=true;let s,h,pt;if(!ln){const q=Math.max(0,u-5);const v=Math.min(q*3.2,82);s=q*3.2<82?1.6*q*q:1050+82*(q-25.6);const a=Math.max(0,s-820);h=a<900?a*a/900*.075:67.5+(a-900)*.15;pt=-Math.min(.17,a*.0009)}else{const q=62-u;s=q<26?1010-1.2*q*q:199-72*(q-26);const a=Math.max(0,250-s);h=a<200?a*a/200*.026:5.2+(a-200)*.052;pt=-(h>0?.045:0)}m.position.set(A.x+d.x*s,3.7+h,A.z+d.z*s);if(ln?s<-3800:s>5200)m.visible=false;e.set(pt,Math.atan2(d.x,d.z),0);m.quaternion.setFromEuler(e);m.updateMatrix();LMK.plane=m.visible?m.position:null})}
function lmAirport(){if(!M.air)return;LB.X=new T.Matrix4().makeTranslation(APX[0],0,APX[1]);try{apGround();apTerminals();apBuildings();apPlanes();apPlaza();apStreetscape();apFence()}finally{LB.X=null}apFly()}
// ── 北宜公路管制口（台9線 68.5K 附近）：黃色閘門、紅頂鐵皮屋、路面「北宜公路」標字
function lmGate(){const r=WD.rib.filter(q=>q.t==='M'&&q.n==='北宜公路').sort((a,b)=>b.s.at(-1)-a.s.at(-1))[0];if(!r||!M.ext?.sGT){for(const[n,f]of[['lmShut',lmShut],['lmNangang',lmNangang],['lmN5Gore',lmN5Gore]]){LMK.fn_=n;f()}return}const S0=M.ext.sGT/10,at=s=>mtAtS(r,s);
  const p0=at(S0+20),hs=sd=>GND.terr(p0[0]+p0[3]*sd*34,p0[2]+p0[4]*sd*34),V=hs(1)<hs(-1)?1:-1; // V：靠平原（下邊坡）側
  const b=new LB(),put=(s,sd,o)=>{const p=at(s),n=at(s+2),dx=n[0]-p[0],dz=n[2]-p[2],x=p[0]+p[3]*sd*o,z=p[2]+p[4]*sd*o;b.push(x,GND.terr(x,z)-.02,z,Math.atan2(p[3]*-sd,p[4]*-sd));return p[1]-GND.terr(x,z)};
  // 鐵皮屋：局部 +z 朝路面
  {const W=9,D=5.6,o=r.w+3+D/2;const h=put(S0+27,V,o);const y=Math.max(0,h-.1);b.c('#8d897f',.9).t(2,1.6).box(0,-2.4,.2,W+2.2,2.4+y+.06,D+2.4);b.c('#dcdeda',.55).t(0).prism(b.rect(0,0,W,D),y,y+2.75);b.c('#c9ccc8',.5);for(let i=0;i<=36;i++)for(const s of[-1,1]){const x=-W/2+i*W/36;if(s>0&&x>-3.8&&x<.4||s>0&&x>1.75&&x<3.45)continue;b.box(x,y,s*(D/2+.012),.09,2.72,.05)}for(let i=0;i<=22;i++)for(const s of[-1,1])b.box(s*(W/2+.012),y,-D/2+i*D/22,.05,2.7,.09);b.c('#23211e',.9).t(0).box(-1.7,y+.06,D/2-.02,3.9,2.25,.1);b.c('#7f7a70',.8).box(-1.7,y+.06,D/2+.06,.1,2.25,.08).box(-3.6,y+.06,D/2+.06,.1,2.25,.08);b.c('#2c3a40',.15).t(14,.3).box(2.6,y+1.15,D/2+.02,1.5,.85,.07);b.c('#b9bcb8',.5).t(0).box(2.6,y+1.08,D/2+.05,1.7,.07,.12).box(2.6,y+2,D/2+.05,1.7,.07,.12);
    const R=[[-W/2-.7,y+2.72,D/2+1.5],[W/2+.7,y+2.72,D/2+1.5],[W/2+.7,y+3.35,-D/2-.5],[-W/2-.7,y+3.35,-D/2-.5]];b.c('#9c3a2c',.5).t(0).quad(...R);for(let i=0;i<=52;i++){const x=lerp(R[0][0],R[1][0],i/52);b.bar([[x,R[0][1]+.02,R[0][2]],[x,R[2][1]+.02,R[2][2]]],.07,.05)}b.c('#8c8f8b',.6).t(0).quad(...[...R].reverse().map(p=>[p[0],p[1]-.07,p[2]]));b.c('#a5402f',.5).t(0).bar([R[0],R[1],R[2],R[3],R[0]],.1,.16);b.c('#dcdeda',.55).t(0);for(const s of[-1,1]){const P=[[s*W/2,y+2.7,D/2],[s*W/2,y+2.7,-D/2],[s*W/2,y+3.28,-D/2]];b.quad(...(s>0?[P[0],P[1],P[2],P[0]]:[P[0],P[2],P[1],P[0]]))}
    b.c('#6d5a45',.85).t(0);for(const x of[-W/2-.4,-W/2+3.6])b.box(x,y,D/2+1.3,.1,2.74,.1);b.c('#2f5f8f',.6).cyl(-W/2-1.1,y,.6,.29,.29,.88,16).cyl(-W/2-1.15,y,-.2,.29,.29,.88,16);b.c('#8a6a48',.85).box(3.4,y,D/2+.45,1.1,.42,.5);b.wall(b.rect(0,.4,W+.6,D+1.6),0,y+3.3);b.zone(b.rect(0,D/2+1.8,W+5,3.4),0,3);b.pop()}
  // 閘門：平時收在路肩外
  const gate=(s,sd,o,rot)=>{const h=put(s,sd,o),y=h-.05;b.push(0,y,0,rot);b.c('#e8b414',.5).t(0);const w=2.7;for(const x of[-w/2,-w/6,w/6,w/2])b.box(x,.08,0,.09,1.2,.09);for(const q of[.18,.42,.66,.9,1.18])b.box(0,q,0,w,.075,.06);b.c('#c8971a',.6);b.bar([[-w/2,.2,.02],[w/2,1.2,.02]],.05,.05);b.c('#15171a',.6);for(const x of[-w/2,w/2])b.box(x,-.35,0,.16,.45,.3);b.c('#a01c18',.4);for(const x of[-.7,.7])b.box(x,.95,.05,.32,.2,.02);b.wall(b.rect(0,0,w,.24),-.4,1.3);b.pop();b.pop()};
  gate(S0+3,V,r.w+2.7,.42);gate(S0-7,-V,r.w+1.75,PI/2);
  {const h=put(S0+8,V,r.w+1.3);b.c('#8f9598',.45).t(0).cyl(0,h-.6,0,.045,.045,3.5,10);b.push(0,0,0,PI/2);b.c('#1f5d3a',.5).box(0,h+1.75,.06,.72,1.05,.03);b.c('#f1f1ec',.5).box(0,h+2.42,.08,.56,.06,.01).box(0,h+2.2,.08,.56,.06,.01).box(0,h+1.98,.08,.4,.06,.01);b.pop();b.wall(b.rect(0,0,.2,.2),0,3);b.pop()}
  b.done(420);
  const D=new Decals();[...'路公宜北'].forEach((c,i)=>D.on(at,S0+46+i*2.75,2.25,1,2.45,1.45,DGL[c],0,.22,.02));D.build(decalMat(0),-6);LMK.fn_='lmShut';lmShut();LMK.fn_='lmNangang';lmNangang();LMK.fn_='lmN5Gore';lmN5Gore()}
// ── 國道5號南港隧道北口（照街景：前伸的斜切混凝土洞門、白色襯砌加橘綠腰線、洞口前鋼桁架門架、白底隧道名牌、紅底禁止變換車道牌）
function lmNangang(){for(const r of WD.rib){if(r.n!=='國道5號'||!r.tn)continue;const e=r.tn.at(-1)?1:0,k=e?r.tn.indexOf(1):r.tn.lastIndexOf(1),L=r.s.at(-1),q=ribAt(r,clamp(r.s[k],.1,L-.1)),d=e?1:-1,w=(r.wv?Math.max(...r.wv.filter((_,i)=>Math.abs(r.s[i]-r.s[k])<22)):r.w)+.28; // 局部 +z 朝洞外
  const b=new LB(q.x,q.z,Math.atan2(-q.tx*d,-q.tz*d),q.y),N=22,CC='#a9a69c',sec=o=>Array.from({length:N+1},(_,i)=>{const a=PI*i/N,c=Math.cos(a);return[-Math.sign(c)*Math.abs(c)**.3*(w+o),i===0||i===N?-.05:3.3*Math.min(1,Math.sin(a)*4)+Math.sin(a)*(2.9+o)]}),I=sec(0),O=sec(.58),zf=y=>.7+3.6*Math.max(0,1-y/6.6)**1.25;
  for(let i=0;i<N;i++){const a=I[i],c=I[i+1],A=O[i],C=O[i+1],za=zf(a[1]),zc=zf(c[1]);
    b.c('#e8e7e0',.55).t(0).quad([a[0],a[1],za],[a[0],a[1],-.4],[c[0],c[1],-.4],[c[0],c[1],zc]);b.quad([c[0],c[1],zc],[c[0],c[1],-.4],[a[0],a[1],-.4],[a[0],a[1],za]);
    b.c(CC,.85).t(2,1).quad([a[0],a[1],za],[c[0],c[1],zc],[C[0],C[1],zc],[A[0],A[1],za]);b.quad([A[0],A[1],-.4],[A[0],A[1],za],[C[0],C[1],zc],[C[0],C[1],-.4])}
  b.t(0);for(const sd of[-1,1])for(const[y,c]of[[.62,'#1f7a55'],[.86,'#d9822b']]){b.c(c,.5);const x=sd*(w-.035);b.box(x,y,-2.6,.03,.2,6.4)}
  // 端部：隧道內施工圍板
  {const u=ribAt(r,e?L-.6:.6),c=new LB(u.x,u.z,Math.atan2(-u.tx*d,-u.tz*d),u.y);c.c('#26282a',.9).box(0,.02,-.95,w*2-.1,6.2,.3);c.done(300)}
  // 鋼桁架門架（補法蘭座、地腳螺栓與加強肋）
  const z=6.2,X=w+1.02,y0=6.0,y1=7.0,TC='#a39a78';for(const sd of[-1,1]){b.c('#8f9390',.55).t(0).box(sd*X,-.4,z,.34,8.2,.34);b.c('#6d7375',.48).box(sd*X,-.02,z,.58,.08,.58).box(sd*X,.18,z,.46,.22,.05).box(sd*X,.18,z,.05,.22,.46);b.wall(b.rect(sd*X,z,.4,.4),-.4,7);b.c('#1d5fae',.4).push(sd*X,7.35,z+.2);b.cyl(0,0,0,.02,.02,.02,6);b.pop();b.push(sd*X,7.3,z+.19);{const P=[];for(let i=0;i<20;i++){const a=TAU*i/20;P.push([Math.cos(a)*.48,Math.sin(a)*.48])}for(let i=0;i<20;i++){const p=P[i],s=P[(i+1)%20];b.c('#1d5fae',.4).tri([0,0,.02],[p[0],p[1],.02],[s[0],s[1],.02])}b.c('#f2f4f4',.4).quad([-.4,-.1,.03],[.1,.0,.03],[.4,.16,.03],[-.1,.1,.03])}b.pop()}
  b.c(TC,.6).t(0);for(const zz of[-.4,.4])for(const y of[y0,y1])b.box(0,y,z+zz,X*2,.09,.09);const M_=Math.round(X*2/1.05);for(let i=0;i<=M_;i++){const x=-X+X*2*i/M_;for(const zz of[-.4,.4])b.box(x,y0,z+zz,.06,y1-y0,.06);b.box(x,y0,z,.05,.05,.8).box(x,y1,z,.05,.05,.8);if(i<M_)for(const zz of[-.4,.4]){const x2=x+X*2/M_,u=i%2;b.bar([[x,u?y1:y0,z+zz],[x2,u?y0:y1,z+zz]],.05,.05)}}
  // 車道管制號誌（LCS）：雙鋼管吊架＋消光黑厚鋁箱＋四邊斜切防眩深遮陽罩＋抗反光黑玻璃＋高亮度點陣 LED 紅叉（全天候自發光）
  for(const x of[-w/2,w/2]){
    const by=y0-.96,H=.92,W=.92,zf=z+.54;
    // 雙支垂直吊架連回鋼桁架上下弦與背部角鋼
    b.c('#6f7678',.45).t(0);
    for(const dx of[-.28,.28])b.box(x+dx,by+H-.04,z+.40,.06,.96,.06).box(x+dx,by+.12,z+.40,.05,.72,.08);
    b.box(x,by+H*.5,z+.41,W*.86,.06,.05);
    // 消光黑厚實號誌箱體與背面加強筋、四周內框壓條
    b.c('#16191c',.56).t(0).box(x,by,zf-.10,W,H,.24);
    b.c('#23272c',.50).box(x,by+H,zf-.10,W+.04,.035,.26).box(x,by-.03,zf-.10,W+.04,.035,.26);
    b.c('#0c0e10',.14).box(x,by+.05,zf+.025,W-.10,H-.10,.02);
    // 四邊斜切防眩深遮陽罩（頂深 0.28 m、側翼斜收 0.26→0.10 m、底緣 0.08 m）
    b.c('#101214',.62).t(0);
    b.box(x,by+H-.025,zf+.15,W+.02,.028,.28); // 頂罩
    b.box(x,by-.005,zf+.05,W+.02,.024,.09);   // 底緣
    for(const sd of[-1,1]){
      const sx=x+sd*(W/2);
      b.quad([sx,by,zf+.02],[sx,by,zf+.11],[sx,by+H,zf+.28],[sx,by+H,zf+.02]);
      b.quad([sx-sd*.022,by,zf+.02],[sx-sd*.022,by+H,zf+.02],[sx-sd*.022,by+H,zf+.28],[sx-sd*.022,by,zf+.11]);
      b.quad([sx,by,zf+.11],[sx-sd*.022,by,zf+.11],[sx-sd*.022,by+H,zf+.28],[sx,by+H,zf+.28]);
    }
    // 熄滅狀態的暗綠箭頭模組輪廓（微弱質感）
    b.c('#0a2416',.25).t(0).box(x,by+.22,zf+.038,.09,.44,.008);
    // 高亮度點陣 LED 紅叉 ✕（兩條對角斜臂，每條 9 顆獨立高亮度 LED 模組塊，全天候發光 t(7, -4.6)）
    b.c('#ff2a1c',.18).t(7,-4.6);
    const cy=by+H/2;
    for(let k=-4;k<=4;k++){
      const o=k*.074;
      b.box(x+o,cy+o-.028,zf+.044,.058,.058,.014);
      b.box(x+o,cy-o-.028,zf+.044,.058,.058,.014);
    }
    b.t(0);
  }
  // 隧道名牌（來車左側）與禁止變換車道牌（右側）
  const s=e?1:1;b.c('#8f9598',.45);for(const x of[-(X+.75),-(X+2.35)])b.box(x*s,-.5,z+.6,.08,3.5,.08);b.c('#dfe1df',.5).box(-(X+1.55)*s,2.0,z+.66,2.3,1.05,.04);b.text('n5name',-(X+1.55)*s,2.52,z+.7,2.24);
  b.c('#8f9598',.45);for(const x of[X+.7,X+1.7])b.box(x,-.5,z+.6,.08,4.4,.08);b.c('#a81d1a',.5).box(X+1.2,1.7,z+.66,1.3,2.2,.04);b.text('n5b',X+.9,2.8,z+.7,.5);b.text('n5a',X+1.5,2.8,z+.7,.5);
  b.done(700)}}
// 槽化區標線、草皮島、鋼板護欄、伸縮桿與交通錐
function lmN5Gore(){const S=WD.n5;if(!S)return;const[d0,d1]=WD.n5use,mx=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t)),at=(d,t)=>{let i=0;while(i<S.length-2&&S[i+1].d<d)i++;return mx(mx(S[i].a,S[i].b,t),mx(S[i+1].a,S[i+1].b,t),(d-S[i].d)/(S[i+1].d-S[i].d))},gp=d=>{const p=at(d,0),q=at(d,1);return Math.hypot(p[0]-q[0],p[2]-q[2])};
  const b=new LB(),up=(p,y)=>[p[0],p[1]+y,p[2]],Q=(a,c,d,e)=>{const k=(c[0]-a[0])*(e[2]-a[2])-(c[2]-a[2])*(e[0]-a[0]);k<0?b.quad(a,c,d,e):b.quad(e,d,c,a)};
  // 黃色斜紋：每 1.15 m 一道，寬 0.36 m
  b.c('#c99a35',.75).t(0);for(let u=d0-2.6;u<d1-.4;u+=1.15){let p=null;for(let k=0;k<=8;k++){const t=lerp(.03,.97,k/8),d=u+2.8*t;if(d<d0+.8||d+.36>d1-.3){p=null;continue}const x=up(at(d,t),.034),y=up(at(d+.36,t),.034);if(p)Q(p[0],x,y,p[1]);p=[x,y]}}
  // 草皮島（洞口側）
  for(let d=1.5;d<d0-1.3;d+=1){const e=Math.min(d+1,d0-1.3);for(let k=0;k<6;k++){const t=.06+k*.88/6,v=t+.88/6,h=x=>.05+.38*Math.sin(clamp((x-.06)/.88)*PI);b.c(k%2?'#5f7a34':'#668238',.95).t(0);Q(up(at(d,t),h(t)),up(at(d,v),h(v)),up(at(e,v),h(v)),up(at(e,t),h(t)))}}
  // 施工圍欄接滿兩向之間
  {const a=at(d0+.35,.04),c=at(d0+.35,.96),l=Math.hypot(c[0]-a[0],c[2]-a[2]),n=Math.max(2,Math.round(l/1.9)),ry=-Math.atan2(c[2]-a[2],c[0]-a[0]);for(let i=0;i<n;i++){const p=mx(a,c,(i+.5)/n),k=l/n-.07;b.push(p[0],p[1]+.01,p[2],ry);b.c(i%2?'#e9e7e0':'#d9571c',.42).t(0).box(0,0,0,k,.16,.56).box(0,.16,0,k,.12,.46).box(0,.28,0,k-.04,.44,.26).box(0,.72,0,k,.2,.2);b.pop()}}
  // 鋼板護欄：圍欄後方
  {const P=[];for(let k=0;k<=10;k++){const t=.05+k*.09;P.push(at(d0-1,t))}b.c('#9aa1a4',.38);for(const y of[.42,.62])b.bar(P.map(p=>up(p,y)),.07,.13);b.c('#878e91',.45);b.bar(P.map(p=>up(p,.54)),.03,.09);for(let k=0;k<=10;k+=2){const p=P[k];b.box(p[0],p[1]-.4,p[2],.11,1.15,.11)}}
  // 不鏽鋼桿與交通錐
  const pin=(d,t)=>{const p=at(d,t);b.c('#b9bec0',.3).cyl(p[0],p[1],p[2],.05,.05,1.05,10);return up(p,.9)};const W=[[d0+3,.28],[d0+3,.72],[d0+7,.72],[d0+7,.28]].filter(q=>gp(q[0])>3).map(q=>pin(...q));b.c('#d8672a',.6);for(let i=0;i<W.length-1;i++){const m=mx(W[i],W[i+1],.5);m[1]-=.32;b.bar([W[i],m,W[i+1]],.03,.03)}
  for(const[d,t]of[[d0+2,.5],[d0+10,.4]]){const p=at(d,t);b.c('#2a2a2a',.8).box(p[0],p[1]+.005,p[2],.36,.03,.36);b.c('#e2561b',.45).cyl(p[0],p[1]+.03,p[2],.14,.03,.66,14);b.c('#f1efe8',.4).cyl(p[0],p[1]+.34,p[2],.092,.07,.13,14,0)}
  b.done(420)}
// ── 已做好路口、尚未開放的支線：混凝土紐澤西護欄（一塊 2 m，黃黑斜紋、反光片、警示燈）＋封閉牌與交通錐。q.jb：1 路口側、2 路面盡頭
const NJP=[[-.30,0],[.30,0],[.30,.08],[.155,.33],[.085,.82],[-.085,.82],[-.155,.33],[-.30,.08]];
function shutNJ(q){const b=new LB(q.x,q.z,Math.atan2(-q.tx,-q.tz),q.y),W=q.w*2-.1,n=Math.max(2,Math.round(W/2)),L=W/n;
  for(let i=0;i<n;i++){const h=hash2(q.x+i*3.1,q.z);b.push(-W/2+(i+.5)*L,0,(h-.5)*.10,(hash2(q.z,i+q.x)-.5)*.035);const l=L/2-.03,cc=['#b9b5aa','#aeaa9f','#c2beb3'][h*3|0];b.c(cc,.9).t(17,1.1).sweep([[-l,-.015,0,0,1],[l,-.015,0,0,1]],NJP.map(([o,y])=>[o,y]),{cap:1});
    for(const s of[1,-1]){const z=y=>s*(lerp(.155,.085,(y-.33)/.49)+.004),m=Math.round(L/.36);for(let k=0;k<m;k++){const a=-l+k*2*l/m,c=2*l/m,P=[[a,.40],[a+c,.40],[a+c,.70],[a,.70]].map(([x,y])=>[clamp(x+(y-.40)*.7,-l,l),y,z(y)]);b.c(k%2?'#1b1b1b':'#e3a90f',.55).t(0);s>0?b.quad(...P):b.quad(P[1],P[0],P[3],P[2])}
      b.c('#c9362a',.3).box(-l*.55,.735,z(.76),.10,.05,.012).box(l*.55,.735,z(.76),.10,.05,.012)}
    b.c('#6a675f',.9).t(0).box(-l*.5,0,0,.22,.07,.61).box(l*.5,0,0,.22,.07,.61);// 堆高機叉孔
    if((i+q.jb)%2){b.c('#2b2c2e',.6).box(0,.80,0,.20,.13,.12);b.c('#ff9d14',.25).lathe(0,.93,0,[[.075,0],[.088,.05],[.082,.13],[.04,.165],[0,.17]],14,{smooth:1})}
    b.pop()}
  if(q.jb===1){b.c('#83898b',.45).t(0);for(const x of[-1.15,1.15])b.box(x,.01,-.72,.07,2.7,.07).box(x,.01,-.72,.1,.06,1.0);b.c('#c62419',.5).box(0,1.28,-.665,2.9,1.02,.04);b.text('shut',0,1.79,-.64,2.86,0,.15);b.c('#f0b81c',.5).box(0,2.4,-.665,2.9,.22,.04);b.c('#17181a',.5);for(let i=0;i<7;i++)b.quad([-1.4+i*.42,2.41,-.64],[-1.22+i*.42,2.41,-.64],[-1.08+i*.42,2.61,-.64],[-1.26+i*.42,2.61,-.64]);
    const m=Math.max(3,Math.round(W/1.8));for(let i=0;i<m;i++){const x=lerp(-W/2+.5,W/2-.5,i/(m-1)),z=1.5+.12*hash2(i,q.x);b.c('#2a2a2c',.8).box(x,0,z,.38,.035,.38);b.c('#e2541b',.5).lathe(x,.03,z,[[.145,0],[.030,.67],[.022,.69],[0,.69]],14);b.c('#f2f1ec',.35).lathe(x,.03,z,[[.1135,.20],[.0955,.31]],14).lathe(x,.03,z,[[.0775,.41],[.0615,.51]],14)}}
  b.done(200)}
// ── 地圖邊界的封閉端：一整排塑膠護欄＋施工封閉牌（碰撞牆在 world.js）
function lmShut(){for(const q of WD.shut||[]){if(q.jb){shutNJ(q);continue}const b=new LB(q.x,q.z,Math.atan2(-q.tx,-q.tz),q.y),W=q.w*2-.3,n=Math.max(2,Math.round(W/1.9)),L=W/n; // 局部 +z 朝來車
  for(let i=0;i<n;i++){b.push(-W/2+(i+.5)*L,.01,0);b.c(i%2?'#e9e7e0':'#d9571c',.42).t(0);const l=L-.07;b.box(0,0,0,l,.16,.56).box(0,.16,0,l,.12,.46).box(0,.28,0,l-.04,.44,.26).box(0,.72,0,l,.2,.2);b.c('#2a2a28',.6).box(-l*.3,0,.285,.22,.09,.02).box(l*.3,0,.285,.22,.09,.02);b.c(i%2?'#d9571c':'#f3f1ea',.35).box(0,.44,.132,l*.72,.14,.012);b.pop()}
  b.c('#83898b',.45).t(0);for(const x of[-1.15,1.15])b.box(x,.01,-.62,.07,2.7,.07).box(x,.01,-.62,.1,.06,1.0);b.c('#c62419',.5).box(0,1.28,-.565,2.9,1.02,.04);b.text(q.n==='國道5號'?'n5work':'shut',0,1.79,-.54,2.86,0,.15);
  b.c('#f0b81c',.5).box(0,2.4,-.565,2.9,.22,.04);b.c('#17181a',.5);for(let i=0;i<7;i++)b.quad([-1.4+i*.42,2.41,-.54],[-1.22+i*.42,2.41,-.54],[-1.08+i*.42,2.61,-.54],[-1.26+i*.42,2.61,-.54]);b.done(160)}}
