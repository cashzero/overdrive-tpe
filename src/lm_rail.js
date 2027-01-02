// ───────── 臺鐵路線與高架車站（共用元件） ─────────
// 位置全部在地圖資料 M.rail＝[{n, p:[x,z,軌面高,…], st:[{n:站名, u:[起,迄]（里程）, sd:1 北側有側線}]}]，由 data/work/zs_0102/tools/zs6.py 產生，程式不寫座標。
// 範例：縱貫線南港—汐止。斷面依 OSM 實地量測：三股道離中正線 −5.3／0／+6，站內 −4.2／0／+9.1；月台兩座；汐止站北側另有側線。正負號：正＝行進方向右側（南）。
// 依軌面高度自動分段：路塹（<−0.2）、平面（道碴）、擋土牆路堤、高架（>4.6，箱形梁、雙柱墩）。
ltDef('tr_xk',640,150,(g,w,h)=>{ltFit(g,'汐科車站',w*.42,h*.40,w*.70,92,{col:'#1c3f7c'});ltFit(g,'Xike Station',w*.42,h*.84,w*.5,34,{col:'#1c3f7c',ff:LT_AR,wt:700});trLogo(g,w*.89,h*.48,h*.36)});
ltDef('tr_xz',640,150,(g,w,h)=>{ltFit(g,'汐止車站',w*.42,h*.40,w*.70,92,{col:'#1c3f7c'});ltFit(g,'Xizhi Station',w*.42,h*.84,w*.5,34,{col:'#1c3f7c',ff:LT_AR,wt:700});trLogo(g,w*.89,h*.48,h*.36)});
for(const[k,a,b,l,r]of[['tr_p汐科','汐科','Xike','南港','汐止'],['tr_p汐止','汐止','Xizhi','汐科','七堵']])ltDef(k,420,150,(g,w,h)=>{g.fillStyle='#f4f5f2';g.fillRect(0,0,w,h);ltFit(g,a,w/2,h*.32,w*.5,62,{col:'#15233f'});ltFit(g,b,w/2,h*.62,w*.4,24,{col:'#15233f',ff:LT_AR,wt:700});g.fillStyle='#1f57a5';g.fillRect(0,h*.74,w,h*.26);ltFit(g,'◀ '+l,w*.2,h*.88,w*.34,26,{col:'#fff'});ltFit(g,r+' ▶',w*.8,h*.88,w*.34,26,{col:'#fff'})});
// 臺鐵標誌：圓框內的鐵道斷面意象
function trLogo(g,x,y,r){g.strokeStyle='#1c3f7c';g.lineWidth=r*.16;g.beginPath();g.arc(x,y,r*.9,0,7);g.stroke();g.fillStyle='#1c3f7c';g.fillRect(x-r*.10,y-r*.55,r*.20,r*1.1);g.fillRect(x-r*.46,y-r*.55,r*.92,r*.17);g.fillRect(x-r*.32,y+r*.40,r*.64,r*.17)}

const TRG={gs:.57,bed:.2,deck:2.5,mast:48};      // 半軌距、道碴面低於軌面、梁深、架空線門架間距
// 路線幾何：里程取樣、各股道與兩側結構邊緣的偏移
const trackRail=R=>{if(R.F)return R.F;const P=[];let s=0;for(let i=0;i<R.p.length;i+=3){const x=R.p[i],z=R.p[i+1],y=R.p[i+2],l=P.at(-1);if(l)s+=Math.hypot(x-l.x,z-l.z);P.push({x,y,z,s})}
  P.forEach((p,i)=>{const a=P[Math.max(0,i-1)],c=P[Math.min(P.length-1,i+1)],l=Math.hypot(c.x-a.x,c.z-a.z);p.nx=-(c.z-a.z)/l;p.nz=(c.x-a.x)/l});
  const L=s,at=u=>{u=clamp(u,0,L-.001);let a=0,b=P.length-1;while(b-a>1){const m=a+b>>1;P[m].s<=u?a=m:b=m}const p=P[a],q=P[b],t=(u-p.s)/(q.s-p.s);return{x:lerp(p.x,q.x,t),y:lerp(p.y,q.y,t),z:lerp(p.z,q.z,t),nx:lerp(p.nx,q.nx,t),nz:lerp(p.nz,q.nz,t),s:u}};
  const W=R.st.map(q=>u=>{const t=clamp(Math.min(u-q.u[0]+34,q.u[1]+34-u)/34);return t*t*(3-2*t)}),K=u=>Math.max(...W.map(f=>f(u))),sd=u=>Math.max(0,...W.map((f,i)=>R.st[i].sd?f(u):0));
  const F={P,L,at,K,sd,T:[u=>-lerp(5.3,4.2,K(u)),()=>0,u=>lerp(6,9.1,K(u))],TS:u=>{const a=-lerp(5.3,4.2,K(u));return a+(-15.4-a)*sd(u)},N:u=>8+Math.max(...W.map((f,i)=>f(u)*(R.st[i].sd?9.4:5.9))),S:u=>8.6+3*K(u)};
  F.w=(u,o)=>{const p=at(u);return[p.x+p.nx*o,p.z+p.nz*o,p.y]};F.ry=u=>{const p=at(u);return Math.atan2(-p.nx,p.nz)*-1};F.a=u=>{const p=at(u);return Math.atan2(p.nx,p.nz)};      // a：局部 +x 沿線、+z 為右側（南）
  return R.F=F};
// 高架墩位：避開街道，登記後固定
function railPiers(R){const F=trackRail(R);if(F.pier)return F.pier;const o=[];let last=-99;
  for(let u=10;u<F.L-22;u+=2){const p=F.at(u);if(p.y<4.9||u-last<22)continue;const hw=(F.N(u)+F.S(u))/2*.56,m=(F.S(u)-F.N(u))/2;if(ok2(u,hw,m)){o.push({u,hw,m});last=u}}
  function ok2(u,hw,m){const a=F.a(u),p=F.at(u);for(const s of[-1,1]){const c=F.w(u,m+s*hw),Q=OCC.rect(c[0],c[1],a,-1.25,1.25,-1.1,1.1);if(laneHit(Q,.5)||OCC.hit(Q,0,p.y-3,'rl'))return false}return true}
  return F.pier=o}
// 先登記淨空：國道橋墩、路燈、行道樹、招牌都讓開
function railOcc(){for(const R of M.rail||[]){const F=trackRail(R);for(const q of railPiers(R)){const a=F.a(q.u),p=F.at(q.u);for(const s of[-1,1]){const c=F.w(q.u,q.m+s*q.hw);OCC.put(OCC.rect(c[0],c[1],a,-1.1,1.1,-.95,.95),-1,p.y-2.5,'r');(WD.pil??=[]).push([c[0],c[1],1.35,p.y-2.5])}}
  for(let u=0;u<F.L;u+=12){const v=Math.min(F.L,u+12),p=F.at(u),q=F.at(v),lo=Math.min(p.y,q.y),hi=Math.max(p.y,q.y),k=F.K((u+v)/2),A=F.w(u,-F.N(u)-.2),B=F.w(v,-F.N(v)-.2),C=F.w(v,F.S(v)+.2),D=F.w(u,F.S(u)+.2);OCC.put([A,B,C,D],lo<4.6?-4:lo-3.9,hi+(k>.5?8.4:5.9),'r')}}}

// 斷面隨里程變化的掃掠：f(點)→[[偏移,高],…]（各點數量相同）
function trSweep(b,Q,f,o={}){const S=Q.map(f),at=(p,c)=>[p.x+p.nx*c[0],p.y+c[1],p.z+p.nz*c[0]];let A=0;const C0=S[0];for(let i=0;i<C0.length;i++){const d=C0[(i+1)%C0.length];A+=C0[i][0]*d[1]-d[0]*C0[i][1]}const n=C0.length,ix=A>0?[...Array(n).keys()]:[...Array(n).keys()].reverse();
  for(let i=0;i<Q.length-1;i++)for(let k=0;k<n;k++){const c=ix[k],d=ix[(k+1)%n];if(o.top&&!o.top(c,d))continue;b.quad(at(Q[i],S[i][c]),at(Q[i+1],S[i+1][c]),at(Q[i+1],S[i+1][d]),at(Q[i],S[i][d]),Q[i].s)}
  for(const[e,i]of[[1,0],[-1,Q.length-1]]){if(!o.cap||!(o.cap&(e>0?1:2)))continue;if(n===4){const[a,c,d,g]=ix.map(k=>at(Q[i],S[i][k]));e>0?b.quad(a,c,d,g):b.quad(g,d,c,a);continue}const c=S[i].reduce((a,p)=>[a[0]+p[0]/n,a[1]+p[1]/n],[0,0]),m=at(Q[i],c);for(let k=0;k<n;k++){const p=at(Q[i],S[i][ix[k]]),q=at(Q[i],S[i][ix[(k+1)%n]]);e>0?b.tri(m,p,q):b.tri(m,q,p)}}return b}
const trBox=(a,c,y0,y1)=>p=>{const A=typeof a==='function'?a(p.s):a,C=typeof c==='function'?c(p.s):c,f=v=>typeof v==='function'?v(p):v;return[[A,f(y0)],[C,f(y0)],[C,f(y1)],[A,f(y1)]]};

// 通勤電聯車 EMU800 型：銀白車身、藍色腰帶、黃色車頭下緣；局部 +z 為車頭方向，原點在軌面、車長中央
function trEmu(head){const c=new KB(),zf=head?7.3:9.85,sec=[[-1.36,.95],[1.36,.95],[1.45,1.5],[1.45,2.55],[1.33,3.35],[1.0,3.72],[-1.0,3.72],[-1.33,3.35],[-1.45,2.55],[-1.45,1.5]];
  c.c('#d9dddf',.34).t(8,1.1).sweep([[0,0,-9.85,-1,0],[0,0,zf,-1,0]],sec,{cap:1});c.c('#2a2d30',.75).t(0).box(0,.34,0,2.5,.62,head?17.6:18.6);for(const z of[-6.9,6.4]){c.c('#3a3633',.8).box(0,.16,z,2.3,.62,3.0);for(const e of[-1.05,1.05])for(const s of[-1,1]){c.push(s*.57,.42,z+e,PI/2);c.c('#5b5652',.55).lathe(0,0,0,[[0,-.01],[.42,-.01]],12);c.pop();c.box(s*.60,.02,z+e,.12,.82,.82)}}
  c.c('#b9bfc2',.45).t(8).box(0,3.68,-4.6,1.9,.34,3.6).box(0,3.68,3.2,1.9,.34,3.6);c.c('#1b1f23',.85).t(0).box(0,.9,-9.9,1.9,2.5,.24);
  for(const s of[-1,1]){const X=s*1.452;c.c('#1a4f9c',.35).t(0).box(X,1.22,(zf-9.85)/2,.03,.34,zf+9.8);c.c('#e7b81e',.4).box(X,1.10,(zf-9.85)/2,.03,.10,zf+9.8);c.c('#141b21',.09).t(14,1.4);for(const z of head?[-8.3,-4.7,-1.05,2.6]:[-8.3,-4.7,-1.05,2.6,6.25,8.9])c.box(X,1.82,z,.03,.84,z>8||z<-8?1.1:1.95);
    for(const z of head?[-6.5,-2.9,.75,4.4]:[-6.5,-2.9,.75,4.4,7.75]){if(z>7&&!head)continue;c.c('#eceeed',.35).t(8).box(s*1.456,1.0,z,.03,2.0,1.32);c.c('#141b21',.09).t(14,1).box(s*1.462,1.82,z,.03,.80,.98)}}
  if(head){      // 前端：下緣外凸、擋風玻璃後傾
    const Z=[[7.3,1,0,0],[8.6,.985,.0,.05],[9.5,.93,.02,.42],[9.95,.84,.08,1.15]],ring=([z,k,lo,dn])=>sec.map(([x,y])=>[x*k,y>2.5?Math.max(2.2,y-dn*(y-2.2)/1.2):y<1.2?y-.1+lo:y,z]),R=Z.map(ring),n=sec.length;
    for(let i=0;i<R.length-1;i++)for(let k=0;k<n;k++){const d=(k+1)%n,y=(R[i][k][1]+R[i][d][1])/2;c.c(k===0?'#3a3d40':y>2.45?'#16191c':y<1.25?'#e7b81e':k===1||k===8?'#1a4f9c':'#e3e6e6',y>2.45?.12:.36).t(0);c.quad(R[i][k],R[i][d],R[i+1][d],R[i+1][k])}
    const E=R.at(-1),m=[0,1.7,9.98];for(let k=0;k<n;k++){const d=(k+1)%n;c.c(k<2||k>7?'#e7b81e':'#15181b',.25).t(0).tri(E[k],E[d],m)}c.c('#15181b',.1).t(0).box(0,1.62,9.80,2.0,.72,.24);c.c('#e3e6e6',.35).box(0,1.02,9.84,2.05,.36,.2);c.c('#fff4d8').t(7,2).box(-.78,1.34,9.96,.34,.14,.06).box(.78,1.34,9.96,.34,.14,.06);c.c('#ffb02e').t(7,1.3).box(0,2.12,9.93,1.1,.16,.05);c.c('#2a2d30',.8).t(0).box(0,.42,9.9,.5,.4,.5)}
  return c.g.build()}

function lmRail(){for(const R of M.rail||[])railLine(R)}
function railLine(R){const F=trackRail(R),{P,L,N,S,K,T:TK,TS,sd}=F,n=P.length,CC='#b3afa6',CD='#9a968d';
  const ab=y=>p=>y-p.y,Z0=16,Z1=L-9;      // 兩端洞口里程
  const cls=p=>p.y<-.15?0:p.y<1.5?1:p.y<4.75?2:3,pier=railPiers(R);
  for(let i0=0;i0<n-1;i0+=10){const Q=P.slice(i0,Math.min(n,i0+11)),b=new KB(),D=new KB(),e0=i0===0?1:0,e1=i0+11>=n?2:0;
    // 結構
    for(let a=0;a<Q.length-1;){const k=Math.max(cls(Q[a]),cls(Q[a+1]));let z=a+1;while(z<Q.length-1&&Math.max(cls(Q[z]),cls(Q[z+1]))===k)z++;const G=Q.slice(a,z+1);a=z;
      b.c('#6f665b',.95).t(0);trSweep(b,G,p=>[[-N(p.s)+.3,-TRG.bed-.25],[S(p.s)-.3,-TRG.bed-.25],[S(p.s)-.3,-TRG.bed],[-N(p.s)+.3,-TRG.bed]],{top:(c,d)=>c+d===5});
      if(k===3){b.c(CC,.85).t(2,2.4);trSweep(b,G,p=>{const a=-N(p.s),c=S(p.s),w=(c-a)*.17;return[[a,-.45],[a,-.8],[a+w*.8,-1.2],[a+w*1.25,-TRG.deck],[c-w*1.25,-TRG.deck],[c-w*.8,-1.2],[c,-.8],[c,-.45]]},{cap:3})}
      else if(k===2){b.c(CC,.88).t(2,1.8);trSweep(b,G,p=>[[-N(p.s),-.45],[-N(p.s),-p.y-.4],[S(p.s),-p.y-.4],[S(p.s),-.45]],{cap:3,top:(c,d)=>c+d!==3})}
      for(const s of[-1,1]){const e=u=>s<0?-N(u):S(u);
        if(k>=2){b.c('#bcb8af',.85).t(0);trSweep(b,G,p=>[[e(p.s)-s*.24,-.5],[e(p.s),-.5],[e(p.s),.85],[e(p.s)-s*.24,.85]],{cap:3});D.c('#8f979a',.45).t(0);trSweep(D,G,p=>[[e(p.s)-s*.16,1.16],[e(p.s)-s*.08,1.16],[e(p.s)-s*.08,1.24],[e(p.s)-s*.16,1.24]]);for(const p of G)D.box(p.x+p.nx*(e(p.s)-s*.12),p.y+.85,p.z+p.nz*(e(p.s)-s*.12),.06,.34,.06)}
        else if(k===1){b.c('#a5a198',.9).t(2,1.1);trSweep(b,G,p=>[[e(p.s)-s*.2,-p.y-1.3],[e(p.s),-p.y-1.3],[e(p.s),-p.y+1.0],[e(p.s)-s*.2,-p.y+1.0]],{cap:3});b.c('#7f9a8c',.6).t(28,.16);trSweep(b,G,p=>[[e(p.s)-s*.12,-p.y+1.0],[e(p.s)-s*.08,-p.y+1.0],[e(p.s)-s*.08,-p.y+2.1],[e(p.s)-s*.12,-p.y+2.1]]);D.c('#6f8a7c',.5).t(0);for(const p of G)D.box(p.x+p.nx*(e(p.s)-s*.1),1.0,p.z+p.nz*(e(p.s)-s*.1),.09,1.16,.09)}
        else{b.c(CC,.88).t(2,1.8);trSweep(b,G,p=>[[e(p.s),-.9],[e(p.s)+s*.5,-.9],[e(p.s)+s*.5,-p.y+1.0],[e(p.s),-p.y+1.0]],{cap:3});b.c('#9a968c',.92).t(2,2.2);trSweep(b,G,p=>[[e(p.s)+s*.5,-p.y-.3],[e(p.s)+s*2.6,-p.y-.3],[e(p.s)+s*2.6,-p.y+.05],[e(p.s)+s*.5,-p.y+.05]],{cap:3});b.c('#71894c',.9).t(20);trSweep(b,G,p=>[[e(p.s)+s*2.6,-p.y-.3],[e(p.s)+s*12.5,-p.y-.3],[e(p.s)+s*12.5,-p.y+.04],[e(p.s)+s*2.6,-p.y+.04]],{cap:3})/* 坡腳植草，與旁邊的土坡接順 */}
        // 防止車輛穿過
        if(k<3)for(let i=0;i<G.length-1;i++){const p=G[i],q=G[i+1],o=e(p.s),r=e(q.s),a=[p.x+p.nx*o,p.z+p.nz*o],c=[q.x+q.nx*r,q.z+q.nz*r],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1;WD.walls.add(a[0],a[1],c[0],c[1],{x:a[0],z:a[1],X:c[0],Z:c[1],nx:p.nx*s,nz:p.nz*s,y0:-4,y1:Math.max(2.1,p.y+1.2)})}}}
    // 鋼軌與道碴：側線只在站區
    const tr=[...TK];if(Q.some(p=>sd(p.s)>.02))tr.push(TS);for(const t of tr){const G=t===TS?Q.filter(p=>sd(p.s)>.01):Q;if(G.length<2)continue;for(const s of[-1,1]){D.c('#6b5a4c',.5).t(0);trSweep(D,G,p=>[[t(p.s)+s*TRG.gs-.07,-.15],[t(p.s)+s*TRG.gs+.07,-.15],[t(p.s)+s*TRG.gs+.035,-.01],[t(p.s)+s*TRG.gs-.035,-.01]],{top:(c,d)=>c+d!==1});D.c('#aeb2b2',.25);trSweep(D,G,p=>[[t(p.s)+s*TRG.gs-.035,-.02],[t(p.s)+s*TRG.gs+.035,-.02],[t(p.s)+s*TRG.gs+.035,0],[t(p.s)+s*TRG.gs-.035,0]],{top:(c,d)=>c+d===5})}
      // 接觸線與主吊線
      D.c('#4a4038',.6);for(const[y,w]of[[5.0,.022],[6.05,.026]])trSweep(D,G.filter(p=>p.s>Z0&&p.s<Z1).length>1?G.filter(p=>p.s>Z0&&p.s<Z1):G.slice(0,1),p=>{const q=y>5.5?-.55*Math.sin(PI*((p.s%TRG.mast)/TRG.mast)):0;return[[t(p.s)-w,y+q-w],[t(p.s)+w,y+q-w],[t(p.s)+w,y+q+w],[t(p.s)-w,y+q+w]]})}
    b.done(2600);D.done(620)}
  // 枕木
  {const g=new KB();g.c('#8f8b82',.9).t(0).prism(g.rect(0,0,.24,2.0),-.24,-.13);const geo=g.g.build(),q=new T.Quaternion(),o=new T.Matrix4(),one=V3(1,1,1),up=V3(0,1,0);for(let c=0;c<L;c+=150){const I=[];for(let u=c+.3;u<Math.min(L,c+150);u+=.68){const p=F.at(u),a=F.a(u);for(const t of[...TK,...(sd(u)>.13?[TS]:[])]){const k=t(u);I.push([p.x+p.nx*k,p.y,p.z+p.nz*k,a])}}
    const im=new T.InstancedMesh(geo,ktMat(),I.length);I.forEach((v,i)=>im.setMatrixAt(i,o.compose(V3(v[0],v[1],v[2]),q.setFromAxisAngle(up,v[3]),one)));im.receiveShadow=true;im.frustumCulled=false;GL.scene.add(im);const m=F.at(c+75);(WD.lod??=[]).push({m:im,x:m.x,z:m.z,r:430})}}
  // 墩柱：雙矩形柱、蓋梁
  for(const q of pier){const p=F.at(q.u),a=F.a(q.u),y=p.y-TRG.deck,m=F.w(q.u,q.m),b=new KB(m[0],m[1],a),g=Math.min(GND.terr(m[0],m[1]),0),H=1.25;b.c(CC,.86).t(2,2.0);b.prism([[-.95,q.hw+1.6],[.95,q.hw+1.6],[.95,-q.hw-1.6],[-.95,-q.hw-1.6]],y-H*.55,y,{bot:0});b.hex([[-.95,y-H,q.hw+.95],[.95,y-H,q.hw+.95],[.95,y-H,-q.hw-.95],[-.95,y-H,-q.hw-.95]],[[-.95,y-H*.55,q.hw+1.6],[.95,y-H*.55,q.hw+1.6],[.95,y-H*.55,-q.hw-1.6],[-.95,y-H*.55,-q.hw-1.6]]);
    for(const s of[-1,1]){const P_=[[-.85,s*q.hw+.95],[-.65,s*q.hw+1.05],[.65,s*q.hw+1.05],[.85,s*q.hw+.95],[.85,s*q.hw-.95],[.65,s*q.hw-1.05],[-.65,s*q.hw-1.05],[-.85,s*q.hw-.95]].map(([u,v])=>[u,(v-s*q.hw)*.78+s*q.hw]);b.c(CC,.86).t(2,2.0).prism(P_,g-1,y-H+.02,{cap:0});ktTight(b,P_,0,y-H)}b.done(1800)}
  // 架空線門架：避開上方的國道橋面
  for(let u=Z0+14;u<Z1-6;u+=TRG.mast){let v=u,ok=0;for(const d of[0,6,-6,12,-12,18,-18]){const a=F.w(u+d,-N(u+d)+.4),c=F.w(u+d,S(u+d)-.4),y=F.at(u+d).y,Q=OCC.rect((a[0]+c[0])/2,(a[1]+c[1])/2,F.a(u+d),-.4,.4,-9,9);if(!(WD.rib||[]).some(r=>{for(const o of[-7,0,7]){const k=F.w(u+d,o),e=GND.rib(k[0],k[1],y+6.5,2.6);if(e)return true}return false})){v=u+d;ok=1;break}}
    if(!ok)continue;const inS=R.st.some(q=>v>q.u[0]-4&&v<q.u[1]+4);if(inS)continue;const p=F.at(v),a=F.a(v),b=new KB(p.x,p.z,a,p.y),n0=-N(v)+.42,s0=S(v)-.42;b.c('#8d9496',.45).t(8,1);for(const o of[n0,s0])b.box(0,-.45,o,.26,7.2,.26);for(const y of[6.1,6.7])b.box(0,y,(n0+s0)/2,.12,.12,s0-n0);const m=Math.round((s0-n0)/1.3);for(let i=0;i<m;i++){const z0=n0+(s0-n0)*i/m,z1=n0+(s0-n0)*(i+1)/m;b.tube([[0,i%2?6.7:6.1,z0],[0,i%2?6.1:6.7,z1]],.035,4)}for(const t of[...TK,...(sd(v)>.5?[TS]:[])]){b.c('#6a5548',.5).t(0).tube([[0,6.1,t(v)+.9],[0,5.05,t(v)]],.03,4).tube([[0,5.55,t(v)+.45],[0,6.05,t(v)]],.022,4);b.c('#7a3a2a',.5).cyl(0,5.9,t(v)+.72,.07,.07,.24,6)}b.done(800)}
  railPortal(R,Z0,1);railPortal(R,L-9,-1);for(const q of R.st)railStation(R,q);railTrains(R,Z0,Z1)}
// 洞口：d=1 西端（路塹、覆蓋段），d=-1 東端（山壁）
function railPortal(R,u,d){const F=trackRail(R),p=F.at(u),a=F.a(u),b=new KB(p.x,p.z,a),n=F.N(u)+.5,s=F.S(u)+.5,y=p.y,o=d>0?1:-1,C='#a9a59c';b.push(0,0,0,0);const X=(x,z)=>[o*x,z],Q=(x0,x1,z0,z1)=>{const A=Math.min(o*x0,o*x1),B=Math.max(o*x0,o*x1);return[[A,z1],[B,z1],[B,z0],[A,z0]]},H=y+6.5,g=Math.max(GND.terr(p.x,p.z),0);
  // 門面與翼牆（x 負向＝洞內）
  const top=d>0?H+1.5:H+3.2,w=d>0?1.2:9;b.c(C,.9).t(2,1.8).prism(Q(-1.4,0,-n-w,s+w),H,top);b.prism(Q(-1.4,0,-n-w,-n+.3),Math.min(y,0)-1.5,H);b.prism(Q(-1.4,0,s-.3,s+w),Math.min(y,0)-1.5,H);b.c('#8e8a81',.9).prism(Q(-1.6,.25,-n-w-.2,s+w+.2),top,top+.35,{bot:1});b.c('#0a0c0d',.98).t(0).prism(Q(-5.2,-5,-n,s),y-1,H);for(const[z0,z1]of[[-n-.1,-n+.3],[s-.3,s+.1]]){b.c('#4b4945',.95).t(2,1.8).prism(Q(-5.2,-1.4,z0,z1),y-1,H)}b.c('#3c3a37',.95).t(0).prism(Q(-5.2,-1.4,-n,s),H-.2,H,{bot:1});
  if(d>0){b.c(C,.9).t(2,2.2).prism(Q(-17,-1.4,-n-w,s+w),-.3,top);b.c('#7f9a8c',.5).t(0);for(const[x0,x1,z0,z1]of[[-16.8,-16.7,-n-w+.2,s+w-.2],[-16.8,-1,-n-w+.2,-n-w+.3],[-16.8,-1,s+w-.3,s+w-.2],[-.3,-.2,-n-w+.2,s+w-.2]])for(const y_ of[.55,1.05])b.prism(Q(x0,x1,z0,z1),top+y_,top+y_+.05);b.wall(Q(-17,0,-n-w,s+w),-4,top)}else b.wall(Q(-5.2,0,-n-w,s+w),0,top);
  b.pop();b.done(1800)}
// 高架車站：兩座島式／側式月台、雨棚、橋下站房
function railStation(R,q){const F=trackRail(R),[a,e]=q.u,G=(x0,x1,st=6)=>{const n=Math.max(1,Math.round((x1-x0)/st));return Array.from({length:n+1},(_,i)=>({...F.at(lerp(x0,x1,i/n))}))},xk=!q.sd,PL=[[xk?-13.2:-13.72,-5.82],[1.68,7.42]],Y=1.12,x0=a+5,x1=e-5,mid=(a+e)/2,at=(u,o,y=0)=>{const p=F.at(u);return[p.x+p.nx*o,p.y+y,p.z+p.nz*o]};
  for(let c=x0;c<x1-1;c+=60){const Q=G(c,Math.min(x1,c+60)),b=new KB(),D=new KB(),cp=(c===x0?1:0)|(c+60>=x1?2:0);
    for(const[p0,p1]of PL){b.c('#a8a49b',.85).t(0);trSweep(b,Q,()=>[[p0,-.3],[p1,-.3],[p1,Y-.14],[p0,Y-.14]],{cap:cp,top:(k,l)=>k+l!==1});b.c('#b9b4aa',.7).t(25,.6);trSweep(b,Q,()=>[[p0-.06,Y-.14],[p1+.06,Y-.14],[p1+.06,Y],[p0-.06,Y]],{cap:cp});for(const[o,s]of[[p1,-1],...(p0<-10&&xk?[]:[[p0,1]])]){D.c('#f1f1ec',.6).t(0);trSweep(D,Q,()=>{const A=o+s*.02,B=o+s*.14;return[[Math.min(A,B),Y+.004],[Math.max(A,B),Y+.004],[Math.max(A,B),Y+.012],[Math.min(A,B),Y+.012]]},{top:(k,l)=>k+l===5});D.c('#e2b32a',.6).t(25,.3);trSweep(D,Q,()=>{const A=o+s*.75,B=o+s*1.05;return[[Math.min(A,B),Y+.004],[Math.max(A,B),Y+.004],[Math.max(A,B),Y+.014],[Math.min(A,B),Y+.014]]},{top:(k,l)=>k+l===5})}}
    if(xk){      // 汐科：灰白弧形大棚連續蓋住兩座月台與中間兩股道，北側層疊的水平格柵與玻璃胸牆
      const RF=[[-14.7,4.5],[-13.2,5.35],[-10.4,6.25],[-6.8,6.85],[-3,7.05],[1,6.85],[4.6,6.2],[7.0,5.35],[8.3,4.55]];b.c('#c9cdcd',.45).t(23,.45);trSweep(b,Q,()=>[...RF.map(([o,y])=>[o,y+.26]),...[...RF].reverse().map(([o,y])=>[o,y])],{cap:cp});b.c('#e4e7e5',.35).t(8);for(const[o,y]of[RF[0],RF.at(-1)])trSweep(b,Q,()=>[[o-.16,y-.25],[o+.16,y-.25],[o+.16,y+.34],[o-.16,y+.34]],{cap:cp});
      b.c('#a7c3c6',.1).t(1,2.4);trSweep(b,Q,()=>[[-13.55,Y-.3],[-13.45,Y-.3],[-13.45,Y+1.5],[-13.55,Y+1.5]],{cap:cp});b.c('#aab0b1',.4).t(8,1);for(let i=0;i<4;i++)trSweep(b,Q,()=>[[-14.05-i*.14,2.95+i*.42],[-13.55-i*.14,2.95+i*.42],[-13.55-i*.14,3.05+i*.42],[-14.05-i*.14,3.05+i*.42]],{cap:cp})}
    else for(const[c0,w]of[[-9.78,4.1],[4.55,3.3]]){b.c('#b48a62',.55).t(23,.5);trSweep(b,Q,()=>[[c0-w,4.55],[c0,4.1],[c0+w,4.55],[c0+w,4.72],[c0,4.3],[c0-w,4.72]],{cap:cp});b.c('#7fb9ae',.3).t(1,2);trSweep(b,Q,()=>[[c0-.75,4.36],[c0+.75,4.36],[c0+.75,4.52],[c0-.75,4.52]],{cap:cp})}
    b.done(2400);D.done(700)}
  // 雨棚構架
  for(let u=x0+3;u<x1;u+=xk?8:16){const p=F.at(u),b=new KB(p.x,p.z,F.a(u),p.y);b.c(xk?'#dfe2e0':'#a8774d',.4).t(8,1);
    if(xk){const A=[[-14.5,4.3],[-12,5.55],[-8,6.5],[-3,6.95],[2,6.6],[6,5.6],[8.1,4.4]].map(([o,y])=>[0,y-.12,o]);b.tube(A,.13,6);b.box(0,-.4,-13.0,.34,5.5,.34);b.tube([[0,Y,4.5],[0,4.2,4.5],[0,6.45,2.2]],.17,8);b.tube([[0,4.2,4.5],[0,5.6,6.6]],.13,7);b.tube([[0,3.6,-12.9],[0,6.3,-9.6]],.11,6);b.c('#fff3dc').t(7,1.2).box(0,4.9,-9.6,1.6,.07,.18).box(0,5.1,4.5,1.6,.07,.18)}
    else{for(const o of[-16.95,-9.78,4.55,11.2])b.box(0,o<-16||o>11?-.45:Y,o,.36,o<-16||o>11?7.9:6.3-Y+1.1,.36);b.box(0,7.0,-2.9,.5,.62,28.4);for(const[c0,w]of[[-9.78,4],[4.55,3.2]]){b.tube([[0,4.45,c0-w],[0,4.02,c0],[0,4.45,c0+w]],.1,6)}b.c('#fff3dc').t(7,1.2).box(3,3.95,-9.78,1.6,.07,.18).box(3,3.95,4.55,1.6,.07,.18)}b.done(1300)}
  // 月台設施：站名牌、座椅、樓梯與電梯
  for(const[k,[p0,p1]]of PL.entries()){const o=(p0+p1)/2;for(let u=x0+14,i=0;u<x1-8;u+=24,i++){const p=at(u,o,Y),D=new KB(p[0],p[2],F.a(u),p[1]);if(i%2){D.c('#3b4044',.5).t(0).box(-1.2,0,0,.1,2.5,.1).box(1.2,0,0,.1,2.5,.1).box(0,1.35,0,2.5,.98,.1);for(const s of[0,1])ltText(D,'tr_p'+q.n,0,1.84,s?-.06:.06,2.4,s?PI:0,.5)}else for(const s of[-1,1]){D.c('#3f6f9f',.5).t(0).box(s*1.5,.42,0,2.2,.07,.5).box(s*1.5,.5,0,2.2,.42,.07);D.c('#8a9092',.4).box(s*1.5-.9,0,0,.08,.42,.4).box(s*1.5+.9,0,0,.08,.42,.4)}D.done(420)}
    for(const s of[-1,1]){const u=mid+s*(q.n==='汐科'?22:30),p=at(u,o,Y),D=new KB(p[0],p[2],F.a(u),p[1]);D.c('#d3d7d6',.4).t(8).box(0,0,-1.45,7.4,1.15,.12).box(0,0,1.45,7.4,1.15,.12).box(-s*3.64,0,0,.12,1.15,2.8);D.c('#17191b',.95).t(0).box(0,.01,0,7.2,.015,2.7);D.c('#a9c0c6',.08).t(1,1.3).box(-s*7.2,0,0,2.1,2.75,2.1);D.c('#c8cccb',.4).t(8).box(-s*7.2,2.75,0,2.3,.16,2.3);D.done(700)}}
  // 橋下站房：玻璃立面、站名、入口雨遮
  {const hl=q.n==='汐科'?21:30,y=F.at(mid).y-TRG.deck-.05;const Q=G(mid-hl,mid+hl,6),b=new KB(),D=new KB(),s1=F.S(mid)-1.2,n1=F.N(mid)-1.2;const f=o0=>p=>[[-n1,.02-p.y],[s1,.02-p.y],[s1,y-p.y],[-n1,y-p.y]];xyG(b,'#7f9aa0',4.6,1.6,.05);trSweep(b,Q,f(),{cap:3,top:(k,l)=>k+l===3||k+l===1&&false||(k===1&&l===2)||(k===2&&l===1)});
    for(const s of[-1,1]){const o=s<0?-n1:s1;b.c('#e6e4dc',.6).t(25,.6);trSweep(b,Q,p=>{const A=o+s*.02,B=o+s*.28;return[[Math.min(A,B),y-1.25-p.y],[Math.max(A,B),y-1.25-p.y],[Math.max(A,B),y-p.y],[Math.min(A,B),y-p.y]]},{cap:3});b.c('#8f8b82',.8).t(17,.5);trSweep(b,Q,p=>{const A=o+s*.02,B=o+s*.16;return[[Math.min(A,B),-p.y],[Math.max(A,B),-p.y],[Math.max(A,B),.55-p.y],[Math.min(A,B),.55-p.y]]},{cap:3})}
    const W=[...Q.map(p=>[p.x-p.nx*n1,p.z-p.nz*n1]),...[...Q].reverse().map(p=>[p.x+p.nx*s1,p.z+p.nz*s1])];ktTight(b,xyP(W),0,y);
    b.done(1800);for(const s of[-1,1]){const u=mid,c=F.w(u,s<0?-n1:s1),p=F.at(u),E=new KB(c[0],c[1],F.a(u)+(s<0?PI:0));xyM(E,'#dfe3e2',.35).box(0,3.55,1.0,13,.28,2.1,0,{bot:1});E.c('#fff2d8').t(7,1.3);for(let i=-2;i<3;i++)E.box(i*2.4,3.50,1.0,1.2,.05,.3);E.c('#23292c',.3).t(8);for(const x of[-5.2,-1.75,1.75,5.2])E.box(x,0,.12,.16,3.4,.2);E.c('#1b2226',.1).t(14,.5).box(0,.05,.06,10.2,3.1,.08);ltText(E,q.n==='汐科'?'tr_xk':'tr_xz',0,y-.62,.34,6.4,0,.9);E.done(900)}
    // 橋下機車停車格（汐科站西側，照街景）
    for(const[u0,u1]of[[a+4,mid-hl-5],[mid+hl+5,e-4]])for(const o of xk?[-10.6,-7.4,4.2]:[-12.4,-8.8,5.2])for(let u=u0;u<u1;u+=.9){const c=F.w(u,o);if(pierNear(u,o))continue;if(hash2(u,o)<.86)M.scoot.push(Math.round(c[0]*100)/10,Math.round(c[1]*100)/10,(PI/2-F.a(u))*1000)}
    function pierNear(u,o){return railPiers(R).some(k=>Math.abs(k.u-u)<2.2&&[-1,1].some(s=>Math.abs(k.m+s*k.hw-o)<2.4))}}}
// 列車：兩向各一列，由洞口駛出、停靠兩站、駛入另一端洞口；另有一列停在側線
function railTrains(R,Z0,Z1){const F=trackRail(R),NC=6,CL=20.1,SG=R.st.some(q=>q.sd)?1:0,NT=2+SG,mk=(g,n)=>{const m=new T.InstancedMesh(g,ktMat(),n);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;GL.scene.add(m);return m},H=mk(trEmu(1),NT*2),C=mk(trEmu(0),NT*(NC-2)),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ'),o=new T.Matrix4(),one=V3(1,1,1),zero=V3(1e-4,1e-4,1e-4);
  const ST=R.st.map(s=>(s.u[0]+s.u[1])/2),LN=NC*CL,TR=[{t:F.T[1],d:1,s:ST[0]},{t:F.T[0],d:-1,s:ST[1]}].map(v=>({...v,v:0,w:9,i:0}));if(SG){const s=R.st.find(q=>q.sd);TR.push({t:F.TS,d:1,s:(s.u[0]+s.u[1])/2,park:1})}
  const put=(m,i,tr,u,f)=>{const on=u>Z0+CL*.5-7&&u<Z1-CL*.5+7,a=F.at(u-CL*.35),b=F.at(u+CL*.35),ta=tr.t(a.s),tb=tr.t(b.s),A=[a.x+a.nx*ta,a.z+a.nz*ta],B=[b.x+b.nx*tb,b.z+b.nz*tb],dx=(B[0]-A[0])*f,dz=(B[1]-A[1])*f,dy=(b.y-a.y)*f,l=Math.hypot(dx,dz);q.setFromEuler(e.set(-Math.atan2(dy,l),Math.atan2(dx,dz),0));m.setMatrixAt(i,o.compose(V3((A[0]+B[0])/2,(a.y+b.y)/2,(A[1]+B[1])/2),q,on?one:zero))};
  const set=()=>{TR.forEach((t,k)=>{for(let j=0;j<NC;j++){const u=t.s+(j-(NC-1)/2)*CL;if(j===0)put(H,k*2,t,u,-1);else if(j===NC-1)put(H,k*2+1,t,u,1);else put(C,k*(NC-2)+j-1,t,u,1)}});H.instanceMatrix.needsUpdate=C.instanceMatrix.needsUpdate=true};set();
  const c0=F.at(F.L/2);LMK.st.push((dt,cam)=>{if(cam&&Math.hypot(cam.x-c0.x,cam.z-c0.z)>2600)return;for(const t of TR){if(t.park)continue;if(t.w>0){t.w-=dt;continue}const nx=ST.filter(s=>(s-t.s)*t.d>1.5).sort((a,b)=>(a-b)*t.d)[0],ds=nx===undefined?1e9:Math.abs(nx-t.s),vm=Math.min(21,Math.sqrt(1.7*Math.max(0,ds-.3))+.4);t.v+=clamp(vm-t.v,-1.5*dt,.9*dt);t.s+=t.v*t.d*dt;if(ds<1.5&&t.v<1.2){t.s=nx;t.v=0;t.w=14}else if(t.d>0?t.s>F.L+LN:t.s<-LN){t.s=t.d>0?-LN*.6:F.L+LN*.6;t.w=18}}set()})}
