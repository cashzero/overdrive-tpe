// ───────── 光復橋：紅色門形塔柱與斜索（預力混凝土斜張橋） ─────────
// 樣式依 2025-05 街景：雙柱微內傾、頂樑略拱，每柱前後各兩索，錨在橋面外緣。
// 實地三座塔、跨距約 134 m；遊戲橋面只到板橋岸，放前兩座，跨距與索距同比縮短。塔高以街景中「塔高約等於塔寬」推定為橋面上 19 m。
// 塔柱貼著車道護欄外側，人行道從塔柱外側繞過（2025-05 街景）；人行道的缺口寫在 M.brw 第 6 欄，要和塔的位置一致。
// 可重用：whStay(A 主橋面, B 對向橋面, [塔位置 s…], 選項)
function whStay(A,B,S,o={}){const cen=s=>{const p=ribAt(A,s),q=ribAt(B,ribNear(B,p.x,p.z).s);return{x:(p.x+q.x)/2,z:(p.z+q.z)/2,y:(p.y+q.y)/2,tx:p.tx,tz:p.tz,w:Math.hypot(p.x-q.x,p.z-q.z)/2+ribW(A,s)}},{h=19,reach=[24,44],col='#a33b2c'}=o;
  for(const s0 of S){const c=cen(s0),ry=Math.atan2(c.tx,c.tz),b=new LB(c.x,c.z,ry,0),D=c.y,H=D+h,X=c.w+1.28,XT=X-1.5,leg=(s,x0,x1,z0,z1,m)=>[[m+s*x0,z0],[m+s*x1,z0],[m+s*x1,z1],[m+s*x0,z1]];
    // 橋面下：混凝土墩柱與橫樑
    b.c('#aaa598',.85).t(2,2);b.prism(b.rect(0,0,X*2+2.6,2.6),D-3.9,D-1.9,{cap:0});b.cap(b.rect(0,0,X*2+2.6,2.6),D-1.9);for(const s of[-1,1]){b.prism(b.rect(s*(X+.1),0,2.3,2.6),-6,D-3.9,{cap:0});b.wall(b.rect(s*(X+.1),0,2.3,2.6),-6,D-1.9);b.zone(b.rect(s*(X+.1),0,2.3,2.6),-1,D-1.9)}b.zone(b.rect(0,0,X*2+2.6,2.6),D-3.9,D-1.95);
    b.c(col,.5).t(0);for(const s of[-1,1]){const n=6;for(let i=0;i<n;i++){const f=k=>{const t=k/n,m=lerp(X,XT,t)*s,a=lerp(.62,.5,t),d=lerp(1.15,.85,t);return[[m-a,d],[m+a,d],[m+a,-d],[m-a,-d]]},y=k=>lerp(D-1.9,H,k/n);b.prism(f(i),y(i),y(i+1),{top:f(i+1),cap:i===n-1})}
      for(let k=1;k<5;k++){const t=k/5,m=lerp(X,XT,t)*s;b.c('#8f2d22',.55).box(m,lerp(D,H,t),0,lerp(1.27,1.03,t),.12,lerp(2.34,1.74,t)).c(col,.5)}b.wall(b.rect(s*(X-.1),0,1.5,2.3),D-1.9,D+5);/* 柱身往內傾，占位分段貼著柱身 */for(let k=0;k<6;k++){const u=lerp(X,XT,k/6)+.63,v=lerp(X,XT,(k+1)/6)-.63;b.zone(b.rect(s*(u+v)/2,0,u-v,2.34),lerp(D-1.9,H,k/6),lerp(D-1.9,H,(k+1)/6))}}
    // 頂樑（中央略高）
    {const n=8;for(let i=0;i<n;i++){const g=k=>{const x=lerp(-XT,XT,k/n);return[x,H-1.5+.55*(1-(x/XT)**2)]},a=g(i),e=g(i+1);b.bar([[a[0],a[1],0],[e[0],e[1],0]],1.3,1.35)}b.zone(b.rect(0,0,XT*2,1.5),H-1.7,H+.6)}
    b.c('#c4c8c8',.5).box(0,H-.05,0,XT*2,.06,.06);
    for(const s of[-1,1])for(const d of[-1,1])reach.forEach((r,i)=>{const s1=s0+d*r;if(s1<2||s1>A.s.at(-1)-2)return;const q=cen(s1),dx=q.x-c.x,dz=q.z-c.z,z=dx*c.tx+dz*c.tz,x=dx*Math.cos(ry)-dz*Math.sin(ry)+s*(q.w+1.0),y=q.y+.2,T0=[s*XT,H-.7-i*.2,d*.8];b.c(col,.45).t(0).tube([T0,[x,y,z]],.2,10);b.c('#8f2d22',.55);for(let k=1;k<6;k++){const t=k/6;b.box(lerp(T0[0],x,t),lerp(T0[1],y,t)-.23,lerp(T0[2],z,t),.46,.46,.12)}b.c('#aaa598',.85).t(2,1).box(x,y-1.5,z,1,1.7,1.8);b.c('#8f2d22',.5).t(0).cyl(x,y+.1,z,.38,.3,.5,10)});
    b.done(0)}}
function lmGuangfu(){const R=WD.rib.filter(r=>r.n==='光復橋'&&r.t==='K');if(R.length<2)return;const A=ribAt(R[0],2).y<ribAt(R[0],R[0].s.at(-1)-2).y?R[0]:R[1];whStay(A,A===R[0]?R[1]:R[0],[212,312])}
