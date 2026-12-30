// ───────── 撞擊物理：機車、騎士、行人的 3D 剛體求解 ─────────
// 撞上之後怎麼飛完全由碰撞算出來，不預設拋飛高度、翻轉方向或倒地角度：
//   Hull   車體外殼：由實際網格取上／前／後／側四張深度圖，引擎蓋、擋風玻璃、車頭高度都照各車款真實形狀
//   RB     剛體：機車 1 塊，騎士與行人 11 塊（骨盆、胸、頭、上臂×2、前臂×2、大腿×2、小腿×2）
//   Joint  關節：球窩＋三軸活動範圍＋肌肉阻尼；騎士雙手握把是有力量上限的關節，拉太大力就脫手
//   CRASH  每幀依 1/480 秒分步求解：重力 → 接觸 → 關節 → 位置；汽車也會依動量守恆減速與偏轉
// 對外入口：CRASH.step(dt,cars,al)、CRASH.clear()；RAGDOLL（檔尾）保留給行人與玩家機車使用。
const CR={H:1/480,maxN:28,push:2.4,slop:.004,soft:.35,wake:.35,lean:70,maxBikes:44,maxRiders:14,
  mu:{bike:.5,wheel:.85,cloth:.62,car:.30,bikeCar:.32,wall:.4},
  grip:420,          // 單手握把可承受的力（牛頓）
  helmetOff:9.5,     // 頭部單次速度變化超過此值（m/s）安全帽才可能脫落
  prize:30,prizeMin:5, // 撞飛騎士：每公尺獎金、最少公尺數
  fadeDelay:1.6,fadeDur:1.3,maxLife:11,keep:false};
const VOID=-9;
// ── 車體外殼
const _hq={s:0,x:0,y:0,z:0},_sm={v:0,a:0,b:0};
class Hull{
  constructor(geos,{cell=.08,hx=9,fill=true}={}){
    const c=this.c=cell;let X=0,Y=0,Z0=1e9,Z1=-1e9;
    for(const g of geos){const p=g.attributes.position;for(let i=0;i<p.count;i++){X=Math.max(X,Math.abs(p.getX(i)));Y=Math.max(Y,p.getY(i));const z=p.getZ(i);if(z<Z0)Z0=z;if(z>Z1)Z1=z}}
    this.hx=X=Math.min(X,hx);this.hy=Y;this.z0=Z0;this.z1=Z1;this.R=Math.hypot(X,Math.max(-Z0,Z1));
    const nx=this.nx=Math.ceil(2*X/c)+1,ny=this.ny=Math.ceil(Y/c)+1,nz=this.nz=Math.ceil((Z1-Z0)/c)+1;
    const top=new Float32Array(nx*nz).fill(VOID),fr=new Float32Array(nx*ny).fill(VOID),re=new Float32Array(nx*ny).fill(VOID),sd=new Float32Array(nz*ny).fill(VOID);
    const put=(x,y,z)=>{const ax=Math.abs(x);if(ax>X+.02||y<0)return;x=clamp(x,-X,X);
      const i=(x+X)/c+.5|0,j=y/c+.5|0,k=(z-Z0)/c+.5|0;let q=k*nx+i;if(y>top[q])top[q]=y;q=j*nx+i;if(z>fr[q])fr[q]=z;if(-z>re[q])re[q]=-z;q=j*nz+k;if(ax>sd[q])sd[q]=Math.min(ax,X)};
    for(const g of geos){const p=g.attributes.position.array,I=g.index.array;for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,d=I[t+2]*3;
      const ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[d]-p[a],vy=p[d+1]-p[a+1],vz=p[d+2]-p[a+2];
      const n=Math.max(1,Math.ceil(Math.max(Math.hypot(ux,uy,uz),Math.hypot(vx,vy,vz),Math.hypot(ux-vx,uy-vy,uz-vz))/(c*.55)));
      for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const u=i/n,v=j/n;put(p[a]+ux*u+vx*v,p[a+1]+uy*u+vy*v,p[a+2]+uz*u+vz*v)}}}
    // 保險桿下緣以下補到地面，倒地的人車會被往前推，不會卡進車底
    // 輪胎比保險桿低又縮在裡面，前後兩面要以保險桿那一段（90 公分以下最突出處）為準往下補
    if(fill)for(const[A,w]of[[fr,nx],[re,nx],[sd,nz]])for(let i=0;i<w;i++){let m=VOID;if(A!==sd)for(let j=0;j<ny&&j*c<.9;j++)m=Math.max(m,A[j*w+i]);let j=0;while(j<ny&&(A[j*w+i]===VOID||A[j*w+i]<m-.3))j++;if(j<ny)for(let q=0;q<j;q++)A[q*w+i]=A[j*w+i]}
    // 同一面上的階梯磨平；落差超過 25 公分視為不同面，保留稜線
    const sm=(A,w,h)=>{const B=A.slice();for(let j=0;j<h;j++)for(let i=0;i<w;i++){const v=B[j*w+i];if(v===VOID)continue;let s=0,n=0;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const a=i+x,b=j+y;if(a<0||b<0||a>=w||b>=h)continue;const q=B[b*w+a];if(q!==VOID&&Math.abs(q-v)<.25){s+=q;n++}}A[j*w+i]=s/n}
      // 四張圖的輪廓邊緣會差一格：各往外延伸一格，貼著表面的薄層才不會被其中一張誤判成車外（外形仍由其他三張限制）。機車很細，不加寬
      if(fill){const D=A.slice();for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(D[j*w+i]!==VOID)continue;let m=VOID;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const a=i+x,b=j+y;if(a>=0&&b>=0&&a<w&&b<h)m=Math.max(m,D[b*w+a])}A[j*w+i]=m}}return A};
    this.top=sm(top,nx,nz);this.fr=sm(fr,nx,ny);this.re=sm(re,nx,ny);this.sd=sm(sd,nz,ny)}
  samp(A,w,h,u,v){let i=Math.floor(u),j=Math.floor(v);i=i<0?0:i>w-2?w-2:i;j=j<0?0:j>h-2?h-2:j;let s=u-i,t=v-j;s=s<0?0:s>1?1:s;t=t<0?0:t>1?1:t;const k=j*w+i,a=A[k],b=A[k+1],c=A[k+w],d=A[k+w+1];
    const lo=Math.min(a,b,c,d),hi=Math.max(a,b,c,d);if(hi-lo>.35){_sm.v=t<.5?(s<.5?a:b):(s<.5?c:d);_sm.a=_sm.b=0;return}
    _sm.v=(a+(b-a)*s)*(1-t)+(c+(d-c)*s)*t;_sm.a=clamp(((b-a)*(1-t)+(d-c)*t)/this.c,-2.5,2.5);_sm.b=clamp(((c-a)*(1-s)+(d-b)*s)/this.c,-2.5,2.5)}
  // 局部座標點到外殼的有號距離（內部為負）與法線；距離是四面取最大，超過 lim 就提早結束
  q(x,y,z,lim=1e9){const c=this.c,X=this.hx,u=(x+X)/c,v=y/c,w=(z-this.z0)/c,ax=Math.abs(x),o=_hq;let l,s;
    this.samp(this.sd,this.nz,this.ny,w,v);l=1/Math.sqrt(1+_sm.a*_sm.a+_sm.b*_sm.b);o.s=(ax-_sm.v)*l;o.x=x<0?-l:l;o.y=-_sm.b*l;o.z=-_sm.a*l;if(o.s>lim)return o;
    this.samp(this.top,this.nx,this.nz,u,w);l=1/Math.sqrt(1+_sm.a*_sm.a+_sm.b*_sm.b);s=(y-_sm.v)*l;if(s>o.s){o.s=s;o.x=-_sm.a*l;o.y=l;o.z=-_sm.b*l;if(s>lim)return o}
    this.samp(this.fr,this.nx,this.ny,u,v);l=1/Math.sqrt(1+_sm.a*_sm.a+_sm.b*_sm.b);s=(z-_sm.v)*l;if(s>o.s){o.s=s;o.x=-_sm.a*l;o.y=-_sm.b*l;o.z=l;if(s>lim)return o}
    this.samp(this.re,this.nx,this.ny,u,v);l=1/Math.sqrt(1+_sm.a*_sm.a+_sm.b*_sm.b);s=(-z-_sm.v)*l;if(s>o.s){o.s=s;o.x=-_sm.a*l;o.y=-_sm.b*l;o.z=-l}
    return o}
}
const _hulls={};
const carHull=(id,part)=>_hulls[id+(part||'')]??=new Hull([part?TRL[id].parts[part].g[1]:TRL[id].g[1]],{cell:FLEET[id].heavy?.1:.07,hx:FLEET[id].hx});
// ── 剛體
class RB{
  constructor(m,Ix,Iy,Iz){this.m=m;this.I=[Ix,Iy,Iz];this.x=this.y=this.z=0;this.qx=this.qy=this.qz=0;this.qw=1;this.vx=this.vy=this.vz=0;this.wx=this.wy=this.wz=0;
    this.dyn=true;this.car=false;this.R=new Float64Array(9);this.im=this.imy=0;this.a=this.b=this.c=this.d=this.e=this.f=0;this.wmax=40;this.gyro=false;this.dvh=0}
  upd(){const{qx:x,qy:y,qz:z,qw:w,R}=this;
    R[0]=1-2*(y*y+z*z);R[1]=2*(x*y-z*w);R[2]=2*(x*z+y*w);R[3]=2*(x*y+z*w);R[4]=1-2*(x*x+z*z);R[5]=2*(y*z-x*w);R[6]=2*(x*z-y*w);R[7]=2*(y*z+x*w);R[8]=1-2*(x*x+y*y);
    if(this.car){this.im=1/this.m;this.imy=0;this.a=this.b=this.c=this.e=this.f=0;this.d=1/this.I[1];return}
    if(!this.dyn){this.im=this.imy=this.a=this.b=this.c=this.d=this.e=this.f=0;return}
    this.im=this.imy=1/this.m;const i=1/this.I[0],j=1/this.I[1],k=1/this.I[2];
    this.a=R[0]*R[0]*i+R[1]*R[1]*j+R[2]*R[2]*k;this.b=R[0]*R[3]*i+R[1]*R[4]*j+R[2]*R[5]*k;this.c=R[0]*R[6]*i+R[1]*R[7]*j+R[2]*R[8]*k;
    this.d=R[3]*R[3]*i+R[4]*R[4]*j+R[5]*R[5]*k;this.e=R[3]*R[6]*i+R[4]*R[7]*j+R[5]*R[8]*k;this.f=R[6]*R[6]*i+R[7]*R[7]*j+R[8]*R[8]*k}
  imp(rx,ry,rz,X,Y,Z){this.vx+=X*this.im;this.vy+=Y*this.imy;this.vz+=Z*this.im;this.ang(ry*Z-rz*Y,rz*X-rx*Z,rx*Y-ry*X)}
  ang(x,y,z){this.wx+=this.a*x+this.b*y+this.c*z;this.wy+=this.b*x+this.d*y+this.e*z;this.wz+=this.c*x+this.e*y+this.f*z}
  // 方向 n 上每單位衝量造成的速度變化
  k(rx,ry,rz,x,y,z){const p=ry*z-rz*y,q=rz*x-rx*z,s=rx*y-ry*x;return this.im*(x*x+z*z)+this.imy*y*y+this.a*p*p+this.d*q*q+this.f*s*s+2*(this.b*p*q+this.c*p*s+this.e*q*s)}
  ka(x,y,z){return this.a*x*x+this.d*y*y+this.f*z*z+2*(this.b*x*y+this.c*x*z+this.e*y*z)}
  integ(h){if(!this.dyn)return;let wl=Math.sqrt(this.wx*this.wx+this.wy*this.wy+this.wz*this.wz);if(wl>this.wmax){const k=this.wmax/wl;this.wx*=k;this.wy*=k;this.wz*=k}
    let Lx,Ly,Lz;const R=this.R;if(this.gyro){const{wx,wy,wz,I}=this,a=(R[0]*wx+R[3]*wy+R[6]*wz)*I[0],b=(R[1]*wx+R[4]*wy+R[7]*wz)*I[1],c=(R[2]*wx+R[5]*wy+R[8]*wz)*I[2];Lx=R[0]*a+R[1]*b+R[2]*c;Ly=R[3]*a+R[4]*b+R[5]*c;Lz=R[6]*a+R[7]*b+R[8]*c}
    this.x+=this.vx*h;this.y+=this.vy*h;this.z+=this.vz*h;
    const p=this.wx*h*.5,q=this.wy*h*.5,r=this.wz*h*.5,{qx:x,qy:y,qz:z,qw:w}=this;let a=x+p*w+q*z-r*y,b=y+q*w+r*x-p*z,c=z+r*w+p*y-q*x,d=w-p*x-q*y-r*z;const l=1/Math.sqrt(a*a+b*b+c*c+d*d);this.qx=a*l;this.qy=b*l;this.qz=c*l;this.qw=d*l;this.upd();
    // 角動量守恆：不對稱的車體在空中會自然出現進動與翻面
    if(this.gyro){this.wx=this.a*Lx+this.b*Ly+this.c*Lz;this.wy=this.b*Lx+this.d*Ly+this.e*Lz;this.wz=this.c*Lx+this.e*Ly+this.f*Lz}}
  // 局部 → 世界偏移，結果放 _w
  rot(x,y,z){const R=this.R;_w.x=R[0]*x+R[1]*y+R[2]*z;_w.y=R[3]*x+R[4]*y+R[5]*z;_w.z=R[6]*x+R[7]*y+R[8]*z;return _w}
  spd(){return Math.sqrt(this.vx*this.vx+this.vy*this.vy+this.vz*this.vz)}
  setQ(q){this.qx=q.x;this.qy=q.y;this.qz=q.z;this.qw=q.w;this.upd()}
}
const _w={x:0,y:0,z:0};
// ── 接觸
class Contact{
  set(A,B,x,y,z,nx,ny,nz,s,mu,e,tx,ty,tz){this.A=A;this.B=B;this.nx=nx;this.ny=ny;this.nz=nz;this.s=s;this.mu=mu;this.e=e;this.tx=tx;this.ty=ty;this.tz=tz;this.x=x;this.y=y;this.z=z;
    this.ax=x-A.x;this.ay=y-A.y;this.az=z-A.z;let k=A.k(this.ax,this.ay,this.az,nx,ny,nz);if(B){this.bx=x-B.x;this.by=y-B.y;this.bz=z-B.z;k+=B.k(this.bx,this.by,this.bz,nx,ny,nz)}
    this.kn=k>1e-9?1/k:0;this.jn=0;this.push=CR.push;this.fx=this.fy=this.fz=0;this.rel();this.vn0=this.vx*nx+this.vy*ny+this.vz*nz;return this}
  rel(){const{A,B}=this;let x=A.vx+A.wy*this.az-A.wz*this.ay,y=A.vy+A.wz*this.ax-A.wx*this.az,z=A.vz+A.wx*this.ay-A.wy*this.ax;
    if(B){x-=B.vx+B.wy*this.bz-B.wz*this.by;y-=B.vy+B.wz*this.bx-B.wx*this.bz;z-=B.vz+B.wx*this.by-B.wy*this.bx}this.vx=x;this.vy=y;this.vz=z}
  app(X,Y,Z){this.A.imp(this.ax,this.ay,this.az,X,Y,Z);if(this.B)this.B.imp(this.bx,this.by,this.bz,-X,-Y,-Z)}
  solve(ih,bias){const{nx,ny,nz}=this;this.rel();let vn=this.vx*nx+this.vy*ny+this.vz*nz,b=0;if(this.s>0)b=this.s*ih;else if(bias)b=-Math.min(this.push,Math.max(0,-this.s-CR.slop)*.2*ih);
    let j=Math.max(this.jn-(vn+b)*this.kn,0),d=j-this.jn;this.jn=j;if(d)this.app(nx*d,ny*d,nz*d);
    if(j<=0&&!this.fx&&!this.fy&&!this.fz)return;this.rel();vn=this.vx*nx+this.vy*ny+this.vz*nz;let x=this.vx-nx*vn,y=this.vy-ny*vn,z=this.vz-nz*vn;
    if(this.tx||this.tz){const r=x*this.tx+y*this.ty+z*this.tz;x-=this.tx*r;y-=this.ty*r;z-=this.tz*r}
    const l=Math.sqrt(x*x+y*y+z*z);let fx=this.fx,fy=this.fy,fz=this.fz;if(l>1e-5){const ux=x/l,uy=y/l,uz=z/l;let k=this.A.k(this.ax,this.ay,this.az,ux,uy,uz);if(this.B)k+=this.B.k(this.bx,this.by,this.bz,ux,uy,uz);if(k>1e-9){const q=l/k;fx-=ux*q;fy-=uy*q;fz-=uz*q}}
    const m=this.mu*j,fl=Math.sqrt(fx*fx+fy*fy+fz*fz);if(fl>m){const q=m/fl;fx*=q;fy*=q;fz*=q}const X=fx-this.fx,Y=fy-this.fy,Z=fz-this.fz;this.fx=fx;this.fy=fy;this.fz=fz;if(X||Y||Z)this.app(X,Y,Z)}
  bounce(){if(this.vn0>-1.1||this.jn<=0)return;this.rel();const vn=this.vx*this.nx+this.vy*this.ny+this.vz*this.nz,d=Math.max(-(vn+this.e*this.vn0)*this.kn,-this.jn);this.jn+=d;this.app(this.nx*d,this.ny*d,this.nz*d)}
}
// ── 關節：A 為近端（靠軀幹），活動範圍以 A 座標的旋轉向量三分量表示
const _r3=[0,0,0];
class Joint{
  constructor(A,B,x,y,z,lo,hi,o={}){this.A=A;this.B=B;const f=(b)=>{const R=b.R,dx=x-b.x,dy=y-b.y,dz=z-b.z;return[R[0]*dx+R[3]*dy+R[6]*dz,R[1]*dx+R[4]*dy+R[7]*dz,R[2]*dx+R[5]*dy+R[8]*dz]};
    this.a=f(A);this.b=f(B);this.px=this.py=this.pz=0;this.r=[0,0,0];this.ax=[[0,0,0],[0,0,0],[0,0,0]];this.k=[0,0,0];this.j=[0,0,0];this.fmax=o.fmax||0;this.damp=o.damp??4;this.tone=o.tone||0;this.M=new Float64Array(6);this.off=false;this.sep=0;
    if(lo){this.ang();this.lo=lo.map((v,i)=>Math.min(v,this.r[i]-.03));this.hi=hi.map((v,i)=>Math.max(v,this.r[i]+.03));this.r0=[...this.r]}}
  ang(){const{A,B}=this,ax=-A.qx,ay=-A.qy,az=-A.qz,aw=A.qw,{qx:x,qy:y,qz:z,qw:w}=B;let a=aw*x+ax*w+ay*z-az*y,b=aw*y-ax*z+ay*w+az*x,c=aw*z+ax*y-ay*x+az*w,d=aw*w-ax*x-ay*y-az*z;if(d<0){a=-a;b=-b;c=-c;d=-d}const s=Math.hypot(a,b,c),k=s>1e-6?2*Math.atan2(s,d)/s:2;this.r[0]=a*k;this.r[1]=b*k;this.r[2]=c*k}
  pre(warm){const{A,B,a,b,M}=this;let w=A.rot(a[0],a[1],a[2]);this.x0=w.x;this.y0=w.y;this.z0=w.z;w=B.rot(b[0],b[1],b[2]);this.x1=w.x;this.y1=w.y;this.z1=w.z;
    this.cx=B.x+this.x1-A.x-this.x0;this.cy=B.y+this.y1-A.y-this.y0;this.cz=B.z+this.z1-A.z-this.z0;this.sep=Math.hypot(this.cx,this.cy,this.cz);
    // 3×3 有效質量的逆矩陣
    let xx=0,xy=0,xz=0,yy=0,yz=0,zz=0;for(let i=0;i<2;i++){const o=i?B:A,x=i?this.x1:this.x0,y=i?this.y1:this.y0,z=i?this.z1:this.z0;let p,q,r;
      p=o.b*z-o.c*y;q=o.d*z-o.e*y;r=o.e*z-o.f*y;xx+=o.im+q*z-r*y;xy+=r*x-p*z;xz+=p*y-q*x;
      p=o.c*x-o.a*z;q=o.e*x-o.b*z;r=o.f*x-o.c*z;yy+=o.imy+r*x-p*z;yz+=p*y-q*x;
      p=o.a*y-o.b*x;q=o.b*y-o.d*x;zz+=o.im+p*y-q*x}
    const c0=yy*zz-yz*yz,c1=xz*yz-xy*zz,c2=xy*yz-xz*yy,D=1/(xx*c0+xy*c1+xz*c2);M[0]=c0*D;M[1]=c1*D;M[2]=c2*D;M[3]=(xx*zz-xz*xz)*D;M[4]=(xy*xz-xx*yz)*D;M[5]=(xx*yy-xy*xy)*D;
    if(this.lo){this.ang();const R=A.R;for(let i=0;i<3;i++){const x=this.ax[i];x[0]=R[i];x[1]=R[3+i];x[2]=R[6+i];const k=A.ka(x[0],x[1],x[2])+B.ka(x[0],x[1],x[2]);this.k[i]=k>1e-9?1/k:0;this.j[i]=0}}
    if(warm){this.app(this.px,this.py,this.pz)}else this.px=this.py=this.pz=0}
  app(X,Y,Z){this.B.imp(this.x1,this.y1,this.z1,X,Y,Z);this.A.imp(this.x0,this.y0,this.z0,-X,-Y,-Z)}
  solve(h,ih,bias){const{A,B,M}=this;
    if(this.lo)for(let i=0;i<3;i++){const x=this.ax[i],k=this.k[i],r=this.r[i];let w=(B.wx-A.wx)*x[0]+(B.wy-A.wy)*x[1]+(B.wz-A.wz)*x[2],j=0;
      if(bias){j=-w*k*(1-Math.exp(-this.damp*h));if(this.tone){const f=clamp(((this.r0[i]-r)*9-w)*k*.05,-this.tone*h,this.tone*h);j+=f}w+=j/(k||1)}
      const lo=this.lo[i],hi=this.hi[i],e=r<lo?r-lo:r>hi?r-hi:0,t=bias?clamp(e*.2*ih,-6,6):0;let L=0;
      if(hi-lo<.2)L=-(w+t)*k; // 只容許單軸彎曲的關節（膝、肘）：另兩軸鎖住
      else if(r-lo<.12)L=Math.max(this.j[i]-(w+(e<0?t:(r-lo)*ih))*k,0)-this.j[i];
      else if(hi-r<.12)L=Math.min(this.j[i]-(w+(e>0?t:(r-hi)*ih))*k,0)-this.j[i];
      this.j[i]+=L;j+=L;if(j){const X=x[0]*j,Y=x[1]*j,Z=x[2]*j;B.ang(X,Y,Z);A.ang(-X,-Y,-Z)}}
    let x=B.vx+B.wy*this.z1-B.wz*this.y1-A.vx-A.wy*this.z0+A.wz*this.y0,y=B.vy+B.wz*this.x1-B.wx*this.z1-A.vy-A.wz*this.x0+A.wx*this.z0,z=B.vz+B.wx*this.y1-B.wy*this.x1-A.vz-A.wx*this.y0+A.wy*this.x0;
    if(bias){const q=.25*ih,m=8,l=this.sep*q,k=l>m?q*m/l:q;x+=this.cx*k;y+=this.cy*k;z+=this.cz*k}
    let X=-(M[0]*x+M[1]*y+M[2]*z),Y=-(M[1]*x+M[3]*y+M[4]*z),Z=-(M[2]*x+M[4]*y+M[5]*z);
    if(this.fmax){const a=this.px+X,b=this.py+Y,c=this.pz+Z,l=Math.hypot(a,b,c),m=this.fmax*h;if(l>m){const k=m/l;X=a*k-this.px;Y=b*k-this.py;Z=c*k-this.pz}}
    this.px+=X;this.py+=Y;this.pz+=Z;this.app(X,Y,Z)}
}
// ── 機車外形：外殼＋支撐點（實際網格的最外緣頂點）＋兩個車輪圓盤
const _bk={},BKCOM=[0,.42,-.06];
function bikeShape(key){return _bk[key]??=(()=>{
  const park=key.startsWith('park_'),id=park?key.slice(5):key,d=FLEET[id],g=park?TRL[key].g[1]:TRL[id].bare[1],p=g.attributes.position,h=g.attributes.aH;
  const hull=new Hull([g],{cell:.045,hx:.4,fill:false}),V=[];
  for(let i=0;i<p.count;i++){const k=h.getZ(i),x=p.getX(i),y=p.getY(i);if(k===1||k===2||y>1.09||Math.abs(x)>.37)continue;V.push([x,y,p.getZ(i)])}
  const S=new Set(),n=150;for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.39996;let b=-1e9,q=0;for(let k=0;k<V.length;k++){const v=V[k],t=v[0]*r*Math.cos(a)+v[1]*y+v[2]*r*Math.sin(a);if(t>b){b=t;q=k}}S.add(q)}
  const pts=[];for(const k of S){const v=V[k];if(pts.every(q=>Math.hypot(q[0]-v[0],q[1]-v[1],q[2]-v[2])>.055))pts.push([v[0],v[1],v[2],.008,1])}
  // 車身側面補點：給汽車車角、其他機車碰撞用，不必參與地面接觸
  for(const y of[.34,.52,.7])for(let z=-.72;z<.75;z+=.2){hull.samp(hull.sd,hull.nz,hull.ny,(z-hull.z0)/hull.c,y/hull.c);const x=_sm.v;if(x>.06)for(const s of[1,-1])pts.push([s*(x-.01),y,z,.01,0])}
  for(const q of pts){q[0]-=BKCOM[0];q[1]-=BKCOM[1];q[2]-=BKCOM[2]}
  const m=d.mass-68,L=d.hz*2;
  return{id,key,park,d,hull,pts,m,r:d.r,wh:d.wh.map(w=>[0,w[1]-BKCOM[1],w[2]-BKCOM[2]]),I:[m*(L*L+.9)/12*.78,m*(L*L+.12)/12*.76,m*1.02/12*.9],R:Math.max(d.hz,.8)+.25}})()}
const _nb={};let _bid=0;
class Bike{
  constructor(key,o){const S=this.S=bikeShape(key);this.id=++_bid;this.key=key;this.bike=true;const b=this.b=new RB(S.m,...S.I);b.gyro=true;b.wmax=24;b.own=this;
    this.st=o.st||0;this.spin=o.spin||0;this.ws=0;this.col=o.col;this.pv=o.pv||0;this.ag=o.ag||null;this.par=o.par||null;this.src=o.par?.d||null;this.rider=null;this.t=0;this.rest=0;this.asleep=false;this.idle=true;this.g=[{},{},{}];this.gy=0;this.wl=[];this.po=[];this.drag=.0033;this.cd=new Map();this.fxT=0;b.dyn=false;b.setQ(o.q);const w=b.rot(...BKCOM);b.x=o.x+w.x;b.y=o.y+w.y;b.z=o.z+w.z}
  root(o){const w=this.b.rot(-BKCOM[0],-BKCOM[1],-BKCOM[2]);o.x=this.b.x+w.x;o.y=this.b.y+w.y;o.z=this.b.z+w.z;return o}
  // 車輪圓盤朝 n 反方向的最外點（輪胎中心圓；胎寬另以半徑計），結果放 _w；_ax 為輪軸
  rim(i,nx,ny,nz){const b=this.b,R=b.R,c=this.S.wh[i],s=i?0:Math.sin(this.st),k=i?1:Math.cos(this.st),ax=R[0]*k-R[2]*s,ay=R[3]*k-R[5]*s,az=R[6]*k-R[8]*s,q=ax*nx+ay*ny+az*nz;let x=-nx+ax*q,y=-ny+ay*q,z=-nz+az*q;const l=Math.hypot(x,y,z)||1,r=(this.S.r-.045)*Math.min(1,l*6)/l;
    b.rot(c[0],c[1],c[2]);_w.x+=b.x+x*r;_w.y+=b.y+y*r;_w.z+=b.z+z*r;_nb.x=ay*nz-az*ny;_nb.y=az*nx-ax*nz;_nb.z=ax*ny-ay*nx;_nb.q=q;return _w}
}
// ── 騎士與行人
const RIDER_SPEC={
  duke:   {saddle:.755,lean:.026,suit:[.047,.098,.081]},
  jog:    {saddle:.734,lean:.005,suit:[.222,.137,.161],pack:1},
  gp:     {saddle:.745,lean:.046,suit:[.214,.165,.112],pack:1},
  gogoro2:{saddle:.756,lean:.038,suit:[.091,.107,.124]},
  cygnus: {saddle:.785,lean:.129,suit:[.032,.056,.109],sport:1},
  jet:    {saddle:.778,lean:.167,suit:[.156,.018,.023],sport:1}
};
// 坐姿關節位置（機車座標）與 tools/build_fleet.mjs 的騎士建模相同，換手瞬間外形不跳動
const mixV=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
function sitPose(id){const s=RIDER_SPEC[id]||RIDER_SPEC.duke,hip=s.saddle+.079,sh=hip+.441-s.lean*.29,nz=-.185+s.lean,hy=sh+.211,S=f=>[f(1),f(-1)];
  return{pel:[0,hip+.02,-.2],waist:[0,hip+.1,lerp(-.183,nz,.25)],chest:[0,hip+.29,lerp(-.183,nz,.76)],neck:[0,sh+.06,nz],head:[0,hy-.01,nz+.015],
    hip:S(k=>[k*.108,hip,-.208]),knee:S(k=>[k*.163,hip-.219,.178]),ank:S(k=>[k*.135,.292,.056]),heel:S(k=>[k*.135,.262,.02]),toe:S(k=>[k*.135,.258,.19]),
    sh:S(k=>[k*.161,sh-.028,nz]),el:S(k=>[k*(s.sport?.276:.249),sh-.229,.043+s.lean*.47]),hand:S(k=>[k*.271,1.023,.409]),top:sh-.05,pack:s.pack?[0,hip+.243,nz-.17]:null}}
const STAND=(S=>({pel:[0,.83,0],waist:[0,.93,0],chest:[0,1.13,0],neck:[0,1.33,.01],head:[0,1.47,.02],hip:S(k=>[k*.105,.81,-.01]),knee:S(k=>[k*.105,.44,-.01]),ank:S(k=>[k*.105,.08,-.01]),heel:S(k=>[k*.105,.05,-.04]),toe:S(k=>[k*.105,.05,.12]),sh:S(k=>[k*.185,1.28,.01]),el:S(k=>[k*.185,1.01,.01]),hand:S(k=>[k*.185,.75,.01]),top:1.24,pack:null}))(f=>[f(1),f(-1)]);
// 11 段：0 骨盆 1 胸 2 頭 3 左上臂 4 左前臂 5 右上臂 6 右前臂 7 左大腿 8 左小腿 9 右大腿 10 右小腿
const SEG=[.153,.345,.081,.027,.023,.027,.023,.105,.056,.105,.055];
const _qa=new T.Quaternion(),_qm=new T.Matrix4(),_vx=V3(),_vy=V3(),_vz=V3();
// 每段的姿勢：近端 a → 遠端 b；up=1 為軀幹（+Y 朝上），-1 為四肢（-Y 朝遠端）
function segFrames(P){const F=(a,b,up,c)=>{_vy.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).multiplyScalar(up).normalize();_vx.set(1,0,0).addScaledVector(_vy,-_vy.x).normalize();_vz.crossVectors(_vx,_vy);return{c,q:new T.Quaternion().setFromRotationMatrix(_qm.makeBasis(_vx,_vy,_vz))}};
  const o=[{c:P.pel,q:new T.Quaternion()},F(P.waist,P.neck,1,P.chest),{c:P.head,q:new T.Quaternion()}];
  for(let i=0;i<2;i++)o.push(F(P.sh[i],P.el[i],-1,mixV(P.sh[i],P.el[i],.45)),F(P.el[i],P.hand[i],-1,mixV(P.el[i],P.hand[i],.55)));
  for(let i=0;i<2;i++)o.push(F(P.hip[i],P.knee[i],-1,mixV(P.hip[i],P.knee[i],.44)),F(P.knee[i],P.ank[i],-1,mixV(P.knee[i],P.ank[i],.55)));
  return o}
let _rid=0;const _q0=new T.Quaternion();
class Doll{
  // P：關節位置（機車或站立座標，公尺）；o：{x,y,z,q,v,w,m,s}
  constructor(P,o){const s=o.s||1,q=o.q;this.id=++_rid;this.kind=o.kind;this.F=segFrames(P);this.P=P;this.s=s;this.t=0;this.ft=0;this.rest=0;this.still=0;this.alpha=1;this.B=[];this.J=[];this.sp=[];this.drag=.005;this.hits=0;this.own=null;this.maxY=o.y;this.p=V3();this.v=V3();this.x0=o.x;this.z0=o.z;
    const M=(o.m||68)*s*s*s,W=o.w||{x:0,y:0,z:0},w=V3(),IN=[[.0115,.013,.011],[.021,.017,.02],[.0105,.0098,.0105],[.0085,.0022,.0085],[.0092,.0018,.0092],0,0,[.0165,.005,.0165],[.0175,.0036,.0175],0,0];IN[5]=IN[3];IN[6]=IN[4];IN[9]=IN[7];IN[10]=IN[8];
    this.F.forEach((f,i)=>{const m=M*SEG[i],k=IN[i],b=new RB(m,m*k[0]*s*s,m*k[1]*s*s,m*k[2]*s*s);w.set(f.c[0]*s,f.c[1]*s,f.c[2]*s).applyQuaternion(q);b.x=o.x+w.x;b.y=o.y+w.y;b.z=o.z+w.z;b.setQ(_qa.copy(q).multiply(f.q));
      b.vx=o.v.x+W.y*w.z-W.z*w.y;b.vy=(o.v.y||0)+W.z*w.x-W.x*w.z;b.vz=o.v.z+W.x*w.y-W.y*w.x;b.wx=W.x;b.wy=W.y;b.wz=W.z;b.own=this;this.B.push(b)});
    const B=this.B,wp=p=>{w.set(p[0]*s,p[1]*s,p[2]*s).applyQuaternion(q);return[o.x+w.x,o.y+w.y,o.z+w.z]},J=(a,b,p,lo,hi,op)=>this.J.push(new Joint(B[a],B[b],...wp(p),lo,hi,op));
    const sp=(i,p,r)=>{const c=wp(p),b=B[i],R=b.R,x=c[0]-b.x,y=c[1]-b.y,z=c[2]-b.z;this.sp.push({b,i,x:R[0]*x+R[3]*y+R[6]*z,y:R[1]*x+R[4]*y+R[7]*z,z:R[2]*x+R[5]*y+R[8]*z,r:r*s,al:0})};
    J(0,1,P.waist,[-.35,-.55,-.4],[.75,.55,.4],{damp:9,tone:14});J(1,2,P.neck,[-.6,-.9,-.5],[.6,.9,.5],{damp:11,tone:5});
    for(let i=0;i<2;i++){const L=i?[-2.7,-.8,-2.3]:[-2.7,-.8,-.35],H=i?[.9,.8,.35]:[.9,.8,2.3],a=3+i*2,l=7+i*2;
      J(1,a,P.sh[i],L,H,{damp:4,tone:6});J(a,a+1,P.el[i],[-2.45,-.03,-.03],[.02,.03,.03],{damp:4,tone:4});
      J(0,l,P.hip[i],i?[-2,-.5,-.75]:[-2,-.5,-.3],i?[.35,.5,.3]:[.35,.5,.75],{damp:5,tone:12});J(l,l+1,P.knee[i],[-.02,-.03,-.03],[2.4,.03,.03],{damp:4,tone:8})}
    for(const k of[.075,-.075])sp(0,[P.pel[0]+k,P.pel[1]-.02,P.pel[2]],.112);const lo=mixV(P.waist,P.chest,.55),hi=mixV(P.chest,P.neck,.5);for(const k of[.065,-.065]){sp(1,[lo[0]+k,lo[1],lo[2]],.115);sp(1,[hi[0]+k*1.3,hi[1]-.02,hi[2]],.112)}
    if(P.pack)sp(1,P.pack,.09);sp(2,P.head,o.kind==='rider'?.152:.115);
    for(let i=0;i<2;i++){const a=3+i*2,l=7+i*2;sp(a,P.el[i],.058);sp(a+1,P.hand[i],.05);sp(l,mixV(P.hip[i],P.knee[i],.5),.088);sp(l,P.knee[i],.072);sp(l+1,mixV(P.knee[i],P.ank[i],.5),.06);sp(l+1,P.heel[i],.044);sp(l+1,P.toe[i],.044)}
    this.g=B.map(()=>({}));this.wl=[];this.po=[];this.lastV=[0,0,0]}
  hold(bike){// 雙手握把；與自己的機車初始重疊量先記下，之後只許變小
    this.own=bike;bike.rider=this;const s=[4,6];for(let i=0;i<2;i++){const f=this.B[s[i]],p=this.sp.find(q=>q.b===f),w=f.rot(p.x,p.y,p.z);const j=new Joint(bike.b,f,f.x+w.x,f.y+w.y,f.z+w.z,null,null,{fmax:CR.grip});j.grip=1;this.J.push(j)}
    for(const p of this.sp){const w=p.b.rot(p.x,p.y,p.z),R=bike.b.R,x=p.b.x+w.x-bike.b.x,y=p.b.y+w.y-bike.b.y,z=p.b.z+w.z-bike.b.z,h=bike.S.hull.q(R[0]*x+R[3]*y+R[6]*z+BKCOM[0],R[1]*x+R[4]*y+R[7]*z+BKCOM[1],R[2]*x+R[5]*y+R[8]*z+BKCOM[2]);p.al=Math.max(0,p.r-h.s)}}
  get holding(){return this.J.some(j=>j.grip&&!j.off)}
}
// ── 騎士外觀：從機車模型分離出原本的騎士，綁上 11 段骨架；安全帽另存一份，可單獨脫落
const _rg={};
function riderGeo(id){return _rg[id]??=(()=>{
  const g=TRL[id].g[0],p=g.attributes.position,nm=g.attributes.normal,am=g.attributes.aM,ah=g.attributes.aH,I=g.index.array,nv=p.count,P=sitPose(id),F=segFrames(P);
  const rd=new Uint8Array(nv),keep=bikeRiderMask(g,FLEET[id],false);for(let i=0;i<nv;i++)rd[i]=keep(i)?1:0;
  // 依連通元件判斷屬於哪個部位，管狀的手臂、腿、軀幹再依關節平面漸變
  const par=new Int32Array(nv).map((_,i)=>i),find=x=>{while(par[x]!==x){par[x]=par[par[x]];x=par[x]}return x};for(let i=0;i<I.length;i+=3){par[find(I[i])]=find(I[i+1]);par[find(I[i+1])]=find(I[i+2])}
  const C=new Map();for(let i=0;i<nv;i++){if(!rd[i])continue;const r=find(i);let c=C.get(r);if(!c)C.set(r,c={x0:9,x1:-9,y0:9,y1:-9,sl:0});const x=p.getX(i),y=p.getY(i);c.x0=Math.min(c.x0,x);c.x1=Math.max(c.x1,x);c.y0=Math.min(c.y0,y);c.y1=Math.max(c.y1,y);const h=ah.getZ(i);if(h<-.001)c.sl=1;if(h>2.5)c.gl=1}
  const hip=P.hip[0][1],sh=P.neck[1]-.06;for(const c of C.values()){const cx=(c.x0+c.x1)/2,s=cx>0?0:1;c.s=s;c.k=c.gl?'hand':c.sl?'arm':c.y1>sh+.1&&c.y0>sh-.03?(c.y0>sh+.03?'head':'neck'):Math.abs(cx)>.1&&c.x1-c.x0<.2&&c.y0>hip+.22?'ua':Math.abs(cx)>.05&&c.y0<hip-.35?(c.y1>hip-.1?'leg':'shin'):'torso'}
  const map=new Int32Array(nv).fill(-1),L=[];let n=0;for(let i=0;i<nv;i++)if(rd[i]){map[i]=n++;L.push(i)}
  const A=k=>new Float32Array(n*k),pos=A(3),col=A(3),gl=A(3),si=new Uint16Array(n*4),sw=A(4),nor=new Int8Array(n*4);
  const bend=(v,a,j,b,r)=>{const d=[0,1,2].map(i=>(j[i]-a[i])),e=[0,1,2].map(i=>(b[i]-j[i])),dl=Math.hypot(...d),el=Math.hypot(...e);let t=0;for(let i=0;i<3;i++)t+=(v[i]-j[i])*(d[i]/dl+e[i]/el);return sstep(-r,r,t)};
  L.forEach((i,q)=>{const v=[p.getX(i),p.getY(i),p.getZ(i)],c=C.get(find(i)),s=c.s,a=3+s*2,l=7+s*2;let b0=1,b1=1,w=0;
    if(c.k==='head')b0=b1=2;else if(c.k==='neck'){b0=1;b1=2;w=sstep(sh+.02,sh+.12,v[1])}else if(c.k==='hand')b0=b1=a+1;else if(c.k==='ua')b0=b1=a;
    else if(c.k==='arm'){b0=a;b1=a+1;w=bend(v,P.sh[s],P.el[s],P.hand[s],.05)}
    else if(c.k==='shin')b0=b1=l+1;
    else if(c.k==='leg'){const t=[0,1,2].reduce((o,k)=>o+(v[k]-P.hip[s][k])*(P.knee[s][k]-P.hip[s][k]),0)/.2;if(t<.12){b0=0;b1=l;w=sstep(-.04,.12,t)}else{b0=l;b1=l+1;w=bend(v,P.hip[s],P.knee[s],P.ank[s],.06)}}
    else{b0=0;b1=1;w=sstep(hip+.03,hip+.17,v[1])}
    pos.set(v,q*3);nor.set([0,1,2,3].map(k=>nm.array[i*4+k]),q*4);si.set([b0,b1,0,0],q*4);sw.set([1-w,w,0,0],q*4);
    const m=Math.round(am.getW(i)),lit=[am.getX(i),am.getY(i),am.getZ(i)];col.set(lit,q*3);const hd=c.k==='head';
    gl.set(m===1?[.07,0,0]:m===0?[.24,.0,1]:m===10||m===9||m===2?[.34,.5,0]:[hd&&lit[0]>.5?.24:hd?.5:lit[2]>.075&&lit[0]<.04?.92:.84,0,0],q*3)});
  const idx=[[],[]];for(let i=0;i<I.length;i+=3)if(rd[I[i]])(C.get(find(I[i])).k==='head'?idx[1]:idx[0]).push(map[I[i]],map[I[i+1]],map[I[i+2]]);
  const mk=(ix)=>{const o=new T.BufferGeometry();o.setAttribute('position',new T.BufferAttribute(pos,3));o.setAttribute('normal',new T.BufferAttribute(nor,4,true));o.setAttribute('color',new T.BufferAttribute(col,3));o.setAttribute('aG',new T.BufferAttribute(gl,3));o.setAttribute('skinIndex',new T.BufferAttribute(si,4));o.setAttribute('skinWeight',new T.BufferAttribute(sw,4));o.setIndex(ix);return o};
  const inv=F.map(f=>new T.Matrix4().compose(V3(...f.c),f.q,V3(1,1,1)).invert());
  return{body:mk(idx[0]),helm:mk(idx[1]),inv,P}})()}
function riderMat(paint){const u={uPt:{value:new T.Color(paint||'#888')}},m=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,metalness:0});m.userData.own=1;
  return patch(m,{key:'rider',nosvf:1,u,vp:'attribute vec3 aG;varying vec3 vG;',vb:'vG=aG;',fp:'varying vec3 vG;uniform vec3 uPt;',rough:'if(vG.z>.5)diffuseColor.rgb=uPt;roughnessFactor=vG.x;',emi:'metalnessFactor=vG.y;'})}
// ── 總管
const _ctx=V3(),_cq=new T.Quaternion(),_ce=new T.Euler(),_cmx=new T.Matrix4(),_near=[],_root={x:0,y:0,z:0};
const CRASH={bikes:[],dolls:[],props:[],cars:[],C:Array.from({length:640},()=>new Contact()),n:0,kk:0,dt:0,T:0,ms:0,
  onEvent:null,   // 測試頁用：(type,{x,y,z,j,...})
  clear(){for(const b of this.bikes)if(b.par)b.par.ent=null;this.bikes.length=0;this.cars.length=0},
  get busy(){return this.bikes.some(b=>!b.idle&&!b.asleep)||this.dolls.some(d=>!d.rest)||this.props.some(p=>!p.rest)},
  ev(t,o){this.onEvent?.(t,o)},
  // ── 汽車代理：位置沿本幀路徑推進，速度會因撞擊改變
  carProxy(o,x,y,z,q,vx,vz,wy,m,Iy,hull,dt,ref,mover){const b=new RB(m,1,Iy,1);b.car=true;b.x=x-vx*dt;b.y=y;b.z=z-vz*dt;b.vx=vx;b.vz=vz;b.wy=wy;b.setQ(q);const c={b,o,hull,ref,mover,vx,vz,wy,hit:null,hx:0,hy:0,hz:0,j:0,px:0,pz:0,R:hull.R};b.own=c;this.cars.push(c);return c},
  gather(dt,cars,al){const L=this.cars;L.length=0;
    for(const c of cars||[]){if(!c?.p||!c.d||c.d.bike)continue;const id=c.d.fid;if(!TRL[id])continue;const k=c.pp&&al!=null&&al<1?al:1;_ctx.set(0,-c.hcg,0).applyQuaternion(c.q);const x=lerp(c.pp?c.pp.x:c.p.x,c.p.x,k),y=lerp(c.pp?c.pp.y:c.p.y,c.p.y,k),z=lerp(c.pp?c.pp.z:c.p.z,c.p.z,k);
      this.carProxy(c,x+_ctx.x,y+_ctx.y,z+_ctx.z,c.q,c.v.x,c.v.z,c.w.y,c.m,c.I.y,carHull(id),dt,c,true)}
    const need=this.busy;for(const a of TRF.a){if(a.D.bike)continue;const mv=a.mode===2&&Math.hypot(a.vx||0,a.vz||0)>.6;if(!mv&&!need)continue;if(!mv&&!this.nearAny(a.x,a.z,a.D.hz+Math.abs(a.v)*dt+3))continue;
      const P=(x,y,z,yaw,gr,h,m,box)=>{_cq.setFromEuler(_ce.set(-Math.atan(gr||0),yaw,0,'YXZ'));this.carProxy(a,x,y,z,_cq,a.vx||0,a.vz||0,mv?a.wy:0,m,box.Iy,h,dt,box,mv)};
      if(a.D.trl){P(a.cx,a.cy,a.cz,a.yaw,a.gr,carHull(a.k,'cab'),a.m*.45,a.b2());P(a.tx,a.ty,a.tz,a.tyaw,a.tgr,carHull(a.k,a.tpk||'trl_dry'),a.m*.65,a.b2t())}else P(a.x,a.y,a.z,a.yaw,a.gr,carHull(a.k),a.m,a.b2())}},
  nearAny(x,z,r){for(const e of this.bikes)if(!e.idle&&!e.asleep&&Math.hypot(e.b.x-x,e.b.z-z)<r+1)return true;for(const d of this.dolls)if(!d.rest&&Math.hypot(d.B[0].x-x,d.B[0].z-z)<r+1)return true;return false},
  // ── 還沒被撞到的機車：騎行中（跟著車流）或停放中（不動），被碰到才真正開始模擬
  scout(dt){const S=this.stamp=(this.stamp||0)+1,P=[];
    for(const c of this.cars)if(c.mover&&Math.hypot(c.vx,c.vz)>.3)P.push([c.b.x+c.vx*dt*.5,c.b.z+c.vz*dt*.5,c.R+Math.hypot(c.vx,c.vz)*dt+.5,c.b.y]);
    for(const e of this.bikes)if(!e.idle&&!e.asleep)P.push([e.b.x,e.b.z,1.2+e.b.spd()*dt,e.b.y-.4]);
    for(const d of this.dolls)if(!d.rest){const b=d.B[1];P.push([b.x,b.z,1+b.spd()*dt,b.y-.8])}
    for(const p of P){COL.near(p[0],p[1],p[2]+1,_near);for(const c of _near){if(!c.bk||c.off||Math.hypot(c.x-p[0],c.z-p[1])>p[2]+1||Math.abs(c.y-p[3])>2.6)continue;if(!c.ent){const d=c.d;_cq.setFromEuler(_ce.set(0,d.a,-.156,'YXZ'));const e=c.ent=new Bike(d.k,{x:d.x,y:d.y||0,z:d.z,q:_cq,st:d.st,col:d.c,pv:d.pv,par:c});e.asleep=true;this.bikes.push(e)}c.ent.stamp=S}}
    if(P.length)for(const a of TRF.a){if(!a.D.bike||a.down)continue;let ok=false;for(const p of P)if(Math.hypot(a.x-p[0],a.z-p[1])<p[2]+1.4+Math.abs(a.v||0)*dt&&Math.abs(a.y-p[3])<3){ok=true;break}if(!ok)continue;
      _cq.setFromEuler(_ce.set(-Math.atan(a.gr||0),a.yaw,a.lean||0,'YXZ'));const vx=a.vx||0,vz=a.vz||0,e=new Bike(a.k,{x:a.x-vx*dt,y:a.y,z:a.z-vz*dt,q:_cq,st:a.st,spin:a.spin,col:a.col,ag:a});e.b.vx=vx;e.b.vz=vz;e.b.vy=0;e.ride=true;e.stamp=S;this.bikes.push(e)}
    for(let i=this.bikes.length-1;i>=0;i--){const e=this.bikes[i];if(e.idle&&e.stamp!==S){if(e.par)e.par.ent=null;this.bikes.splice(i,1)}}},
  // 開始模擬：停放的翻倒、騎行的帶著騎士一起進入動力學
  wake(e,by){if(!e.idle&&!e.asleep)return;const first=e.idle;e.idle=false;e.asleep=false;e.rest=0;e.by=by;const b=e.b;b.dyn=true;b.upd();if(!first)return;e.t=0;
    if(e.par){const c=e.par;c.off=1;c.d.hide=true;PARK.dirty=1;e.par.ent=null;e.par=null;e.parked=true;if(by?.o&&typeof GAME!=='undefined')GAME.onBreak?.(c,by.o)}
    if(e.ride){e.ride=false;const a=e.ag,q=_cq.set(b.qx,b.qy,b.qz,b.qw),r=e.root(_root);b.wx=b.wy=b.wz=0;e.ws=(a.v||0)/a.D.r;
      a.down=1;a.mode=2;a.dt=0;a.bRest=0;a.bp=V3();a.bq=new T.Quaternion();a.bw=V3();a.m=e.S.m;a.Iy=e.S.I[1];a.ent=e;
      const d=RAGDOLL.addRider(a.k,a.col,{x:r.x,y:r.y,z:r.z,q,v:{x:b.vx,y:b.vy,z:b.vz}});d.hold(e);e.rider=d;d.from=this.culprit(by);d.sx=b.x;d.sz=b.z}
    this.prep(e);this.ev('wake',{e,by,x:b.x,y:b.y,z:b.z})},
  // 最初是哪輛車造成的（被撞的機車再撞到別台，也算在同一輛車頭上）
  culprit(by){for(let i=0;by&&i<8;i++){if(by.o)return by.o;by=by.by||by.own?.by}return null},
  // 玩家騎機車撞開路邊停放的機車
  knock(c,car){const d=c.d;if(c.off&&d.hide)return;_cq.setFromEuler(_ce.set(0,d.a,-.156,'YXZ'));const e=c.ent||new Bike(d.k,{x:d.x,y:d.y||0,z:d.z,q:_cq,st:d.st,col:d.c,pv:d.pv,par:c});if(!c.ent)this.bikes.push(e);const b=e.b,k=.6;this.wake(e,{o:car});const j=b.m*k;b.imp(0,.1,0,car.v.x*j,b.m*.3,car.v.z*j)},
  // ── 地面、牆、桿柱：每幀查一次
  prep(e){const b=e.b||null;
    if(e.bike){const h=e.S.wh[0][2];[-h,0,h].forEach((z,i)=>{const w=b.rot(0,0,z);const g=e.g[i];GND.q(b.x+w.x,b.z+w.z,b.y+w.y+.75,g);g.px=b.x+w.x;g.pz=b.z+w.z});this.solids(e,b.x,b.y-.4,b.z,1.2+b.spd()*this.dt)}
    else if(e.B){const c=e.B[1];e.B.forEach((b,i)=>{const g=e.g[i];GND.q(b.x,b.z,Math.max(b.y,c.y-.3)+.6,g);g.px=b.x;g.pz=b.z});this.solids(e,c.x,c.y-.5,c.z,1.2+c.spd()*this.dt)}
    else{GND.q(b.x,b.z,b.y+1,e.g);e.g.px=b.x;e.g.pz=b.z}},
  solids(e,x,y,z,r){e.wl.length=e.po.length=0;if(WD.walls){WD.walls.near(x,z,r,_near);for(const w of _near)if(!w.skip&&y+2>w.y0&&y-.6<w.y1&&wallN(w)>.05)e.wl.push(w)}
    COL.near(x,z,r,_near);for(const c of _near)if(!c.off&&!c.bk&&Math.abs(y-c.y)<3.2)e.po.push(c)},
  add(A,B,x,y,z,nx,ny,nz,s,mu,e,tx=0,ty=0,tz=0){if(this.n>=this.C.length)this.C.push(new Contact());return this.C[this.n++].set(A,B,x,y,z,nx,ny,nz,s,mu,e,tx,ty,tz)},
  // 球（世界座標、半徑 r）對靜態環境
  env(b,o,g,x,y,z,r,h,mu,e){const m=h*b.spd()+.02,s=(x-g.px)*g.nx+(y-g.y)*g.ny+(z-g.pz)*g.nz-r;if(s<m&&s>-1.2)this.add(b,null,x-g.nx*r,y-g.ny*r,z-g.nz*r,g.nx,g.ny,g.nz,s,mu,e);
    for(const w of o.wl){if(y+r<w.y0||y-r>w.y1)continue;const L=w.L,tx=(w.X-w.x)/L,tz=(w.Z-w.z)/L,dx=x-w.x,dz=z-w.z,t=dx*tx+dz*tz;if(t<0||t>L)continue;const n=dx*w.nx+dz*w.nz-r;if(n>m||n<-(w.th??1))continue;this.add(b,null,x-w.nx*r,y,z-w.nz*r,w.nx,0,w.nz,n,CR.mu.wall,.2)}
    for(const c of o.po){if(c.off||y>c.y+(c.br?1.1:4))continue;const dx=x-c.x,dz=z-c.z,l=Math.hypot(dx,dz)||1e-3,s=l-r-(c.br?c.r:Math.min(c.r,.35));if(s>m)continue;const nx=dx/l,nz=dz/l;if(c.br&&-(b.vx*nx+b.vz*nz)>c.br*1.3&&(c.ms||0)<b.m*1.2){c.off=1;const k=(c.ms||5)/(c.ms*1.5+b.m);b.vx*=1-k;b.vz*=1-k;breakProp(c,{v:{x:b.vx,y:0,z:b.vz},spd:Math.hypot(b.vx,b.vz)*.6});continue}this.add(b,null,x-nx*r,y,z-nz*r,nx,0,nz,s,CR.mu.wall,.15)}},
  // 球對移動外殼 T（汽車或機車）；of 為外殼原點相對質心
  vs(b,x,y,z,r,Tb,hull,of,h,mu,e,al,tgt){const R=Tb.R,dx=x-Tb.x,dy=y-Tb.y,dz=z-Tb.z;const lx=R[0]*dx+R[3]*dy+R[6]*dz+of[0],ly=R[1]*dx+R[4]*dy+R[7]*dz+of[1],lz=R[2]*dx+R[5]*dy+R[8]*dz+of[2];
    if(ly>hull.hy+r+.15||ly<-.3||Math.abs(lx)>hull.hx+r+.15||lz>hull.z1+r+.15||lz<hull.z0-r-.15)return null;const ux=b.vx-Tb.vx,uy=b.vy-Tb.vy,uz=b.vz-Tb.vz,o=hull.q(lx,ly,lz,r-al+.004+(Math.sqrt(ux*ux+uy*uy+uz*uz)+Math.sqrt(Tb.wx*Tb.wx+Tb.wy*Tb.wy+Tb.wz*Tb.wz)*hull.R)*h);let s=o.s-r+al;const px=o.x,py=o.y,pz=o.z;
    const nx=R[0]*px+R[1]*py+R[2]*pz,ny=R[3]*px+R[4]*py+R[5]*pz,nz=R[6]*px+R[7]*py+R[8]*pz;const cx=x-nx*r,cy=y-ny*r,cz=z-nz*r,ax=cx-Tb.x,ay=cy-Tb.y,az=cz-Tb.z;
    const vn=(b.vx-Tb.vx-Tb.wy*az+Tb.wz*ay)*nx+(b.vy-Tb.vy-Tb.wz*ax+Tb.wx*az)*ny+(b.vz-Tb.vz-Tb.wx*ay+Tb.wy*ax)*nz;_hv.s=s;_hv.vn=vn;if(s>Math.max(0,-vn)*h+.004)return null;if(tgt)return _hv;
    return this.add(b,Tb,cx,cy,cz,nx,ny,nz,s,mu,e)},
  // 機車支撐點對某個外殼的候選清單：每 4 個分步重算一次，只留近期可能碰到的點
  cand(e,T,hull,of,h){let c=e.cd.get(T);if(!c)e.cd.set(T,c={k:-9,L:[]});if(this.kk-c.k<4)return c.L;c.k=this.kk;const L=c.L;L.length=0;const b=e.b,R=b.R,Q=T.R,ux=b.vx-T.vx,uy=b.vy-T.vy,uz=b.vz-T.vz;
    const m=(Math.sqrt(ux*ux+uy*uy+uz*uz)+Math.sqrt(b.wx*b.wx+b.wy*b.wy+b.wz*b.wz)*1.2+Math.sqrt(T.wx*T.wx+T.wy*T.wy+T.wz*T.wz)*hull.R)*h*4+.05;
    for(const p of e.S.pts){const x=R[0]*p[0]+R[1]*p[1]+R[2]*p[2]+b.x-T.x,y=R[3]*p[0]+R[4]*p[1]+R[5]*p[2]+b.y-T.y,z=R[6]*p[0]+R[7]*p[1]+R[8]*p[2]+b.z-T.z,l=p[3]+m;if(hull.q(Q[0]*x+Q[3]*y+Q[6]*z+of[0],Q[1]*x+Q[4]*y+Q[7]*z+of[1],Q[2]*x+Q[5]*y+Q[8]*z+of[2],l).s<=l)L.push(p)}return L},
  near(a,b,r){const x=a.x-b.x,y=a.y-b.y,z=a.z-b.z;return x*x+y*y+z*z<r*r},
  collide(h){const B=this.bikes,of=BKCOM;
    for(const e of B){const b=e.b,R=b.R,act=!e.idle&&!e.asleep,S=e.S;
      if(act){for(let i=0;i<2;i++){const g=e.g[i?0:2],w=e.rim(i,g.nx,g.ny,g.nz),x=w.x,y=w.y,z=w.z,q=Math.abs(_nb.q),s=(x-g.px)*g.nx+(y-g.y)*g.ny+(z-g.pz)*g.nz-.045;if(s<h*b.spd()+.02&&s>-1.2){const roll=q<.72?1/Math.sqrt(1-q*q):0;this.add(b,null,x-g.nx*.045,y-g.ny*.045,z-g.nz*.045,g.nx,g.ny,g.nz,s,CR.mu.wheel,.12,_nb.x*roll,_nb.y*roll,_nb.z*roll);if(roll&&s<.01)e.ws=(b.vx*_nb.x+b.vz*_nb.z)*roll/S.r}
          for(const c of e.wl)if(c.y1>y-.2){const w2=e.rim(i,c.nx,0,c.nz);this.env(b,{wl:[c],po:_none},_far,w2.x,w2.y,w2.z,.045,h)}}
        for(const p of S.pts){const x=R[0]*p[0]+R[1]*p[1]+R[2]*p[2]+b.x,y=R[3]*p[0]+R[4]*p[1]+R[5]*p[2]+b.y,z=R[6]*p[0]+R[7]*p[1]+R[8]*p[2]+b.z,g=e.g[p[2]<-.35?0:p[2]>.35?2:1];if(p[4])this.env(b,e,g,x,y,z,p[3],h,CR.mu.bike,.18)}}
      // 對汽車
      for(const c of this.cars){const C=c.b;if(!this.near(b,C,c.R+1.3+c.hull.hy*.3))continue;if(!act&&!c.mover)continue;const test=!act;let hit=false;
        const one=(x,y,z,r)=>{const k=this.vs(b,x,y,z,r,C,c.hull,_zero,h,CR.mu.bikeCar,.1,0,test);if(!k)return;if(test){if(-k.vn>CR.wake)hit=true}else{k.c=c;k.e2=e}};
        for(const p of this.cand(e,C,c.hull,_zero,h)){one(R[0]*p[0]+R[1]*p[1]+R[2]*p[2]+b.x,R[3]*p[0]+R[4]*p[1]+R[5]*p[2]+b.y,R[6]*p[0]+R[7]*p[1]+R[8]*p[2]+b.z,p[3]);if(hit)break}
        if(!hit)for(let i=0;i<2&&!hit;i++){const w=b.rot(...S.wh[i]);const dx=b.x+w.x-C.x,dz=b.z+w.z-C.z,Q=C.R,o=c.hull.q(Q[0]*dx+Q[6]*dz,S.r,Q[2]*dx+Q[8]*dz);const nx=Q[0]*o.x+Q[2]*o.z,nz=Q[6]*o.x+Q[8]*o.z,l=Math.hypot(nx,nz);if(l<.3)continue;const t=e.rim(i,nx/l,0,nz/l);one(t.x,t.y,t.z,.045)}
        if(hit)this.wake(e,c)}
      // 對其他機車（骨牌、追撞）
      for(const f of B){if(f===e||!this.near(b,f.b,1.75))continue;const fa=!f.idle&&!f.asleep;if(!act&&!fa)continue;if(!act){// 本車靜止：用本車的點去碰對方外殼，衝得夠快就會被撞醒
          for(const p of this.cand(e,f.b,f.S.hull,of,h)){const k=this.vs(b,R[0]*p[0]+R[1]*p[1]+R[2]*p[2]+b.x,R[3]*p[0]+R[4]*p[1]+R[5]*p[2]+b.y,R[6]*p[0]+R[7]*p[1]+R[8]*p[2]+b.z,p[3],f.b,f.S.hull,of,h,.35,.15,0,true);if(k&&-k.vn>CR.wake){this.wake(e,f);break}if(k)this.vs(b,R[0]*p[0]+R[1]*p[1]+R[2]*p[2]+b.x,R[3]*p[0]+R[4]*p[1]+R[5]*p[2]+b.y,R[6]*p[0]+R[7]*p[1]+R[8]*p[2]+b.z,p[3],f.b,f.S.hull,of,h,.35,.15,0)}continue}
        for(const p of this.cand(e,f.b,f.S.hull,of,h)){const k=this.vs(b,R[0]*p[0]+R[1]*p[1]+R[2]*p[2]+b.x,R[3]*p[0]+R[4]*p[1]+R[5]*p[2]+b.y,R[6]*p[0]+R[7]*p[1]+R[8]*p[2]+b.z,p[3],f.b,f.S.hull,of,h,.35,.15,0);if(k)k.push=CR.soft;if(k&&!fa&&-k.vn0>CR.wake){this.wake(f,e);k.set(k.A,k.B,k.x,k.y,k.z,k.nx,k.ny,k.nz,k.s,k.mu,k.e,0,0,0);break}}}}
    for(const d of this.dolls){if(d.rest)continue;const c0=d.B[0];for(const p of d.sp){const b=p.b,w=b.rot(p.x,p.y,p.z),x=b.x+w.x,y=b.y+w.y,z=b.z+w.z;this.env(b,d,d.g[p.i],x,y,z,p.r,h,CR.mu.cloth,.08);p.X=x;p.Y=y;p.Z=z}
      for(const c of this.cars){if(!this.near(c0,c.b,c.R+1.6+c.hull.hy*.4))continue;for(const p of d.sp){const k=this.vs(p.b,p.X,p.Y,p.Z,p.r,c.b,c.hull,_zero,h,CR.mu.car,.08,0);if(k){k.c=c;k.d=d;k.i=p.i;d.car=1;if(k.vn0<-4)this.hard=1}}}
      for(const e of B){if(!this.near(c0,e.b,2.2))continue;const own=d.own===e;for(const p of d.sp){let al=own?p.al:0;const k=this.vs(p.b,p.X,p.Y,p.Z,p.r,e.b,e.S.hull,of,h,.5,.05,al,e.idle||e.asleep);if(own)p.al=Math.max(0,Math.min(al,al-_hv.s));_hv.s=9;if(k&&!(e.idle||e.asleep))k.push=.8;if(k&&(e.idle||e.asleep)&&-k.vn>CR.wake*2.5&&p.b.m>4){this.wake(e,d);break}}}
      for(const q of this.dolls){if(q.id<=d.id||!this.near(c0,q.B[0],1.8))continue;for(let i=0;i<7;i++)for(let j=0;j<7;j++){const a=d.sp[i],b=q.sp[j],x=a.X-(b.X??1e9),y=a.Y-b.Y,z=a.Z-b.Z,l=Math.hypot(x,y,z),s=l-a.r-b.r;if(s<.01&&l>1e-3)this.add(a.b,b.b,b.X+x/l*b.r,b.Y+y/l*b.r,b.Z+z/l*b.r,x/l,y/l,z/l,s,.4,.05)}}}
    for(const p of this.props)if(!p.rest)for(const s of p.pts){const b=p.b,w=b.rot(s[0],s[1],s[2]),x=b.x+w.x,y=b.y+w.y,z=b.z+w.z;this.env(b,_nosolid,p.g,x,y,z,s[3],h,.45,p.e);for(const c of this.cars)if(this.near(b,c.b,c.R+1.2+c.hull.hy*.4))this.vs(b,x,y,z,s[3],c.b,c.hull,_zero,h,.3,p.e,0)}},
  sub(h){const ih=1/h,B=this.bikes;this.n=0;this.kk++;const g=GR*h;
    const free=(b,k)=>{const s=b.spd(),q=1/(1+k*s*h);b.vx*=q;b.vz*=q;b.vy=b.vy*q-g};
    for(const e of B)if(!e.idle&&!e.asleep)free(e.b,e.drag);for(const d of this.dolls)if(!d.rest)for(const b of d.B)free(b,d.drag);for(const p of this.props)if(!p.rest)free(p.b,p.drag);
    this.collide(h);const C=this.C,n=this.n;
    for(const d of this.dolls)if(!d.rest){d.hot=0;for(const j of d.J)if(!j.off){j.pre(true);if(!j.fmax&&j.sep>.02)d.hot=1}}
    // 重擊時關節一時拉開：關節與接觸一起多解幾輪
    let K=this.hard?6:2;this.hard=0;for(const d of this.dolls)if(d.hot&&!d.rest)K=6;
    for(let it=0;it<K;it++){for(const d of this.dolls)if(!d.rest)for(const j of d.J)if(!j.off)j.solve(h,ih,true);for(let i=0;i<n;i++)C[i].solve(ih,true)}
    for(const e of B){if(e.idle){if(e.ride){e.b.x+=e.b.vx*h;e.b.z+=e.b.vz*h}}else if(!e.asleep)e.b.integ(h)}
    for(const d of this.dolls)if(!d.rest)for(const b of d.B)b.integ(h);for(const p of this.props)if(!p.rest)p.b.integ(h);
    for(const c of this.cars){c.b.x+=c.b.vx*h;c.b.z+=c.b.vz*h}
    for(const d of this.dolls)if(!d.rest)for(const j of d.J)if(!j.off)j.solve(h,ih,false);for(let i=0;i<n;i++)C[i].solve(ih,false);
    for(const d of this.dolls)if(d.hot&&!d.rest)for(const j of d.J)if(!j.off){j.solve(h,ih,false);
      // 手腳被車壓住硬扯時，超過 4 公分的部分直接把兩段拉回來（依質量分攤）
      if(!j.fmax&&j.sep>.04){const A=j.A,B=j.B,f=.25*(1-.04/j.sep),p=f*B.m/(A.m+B.m),q=f-p;A.x+=j.cx*p;A.y+=j.cy*p;A.z+=j.cz*p;B.x-=j.cx*q;B.y-=j.cy*q;B.z-=j.cz*q}}
    for(let i=0;i<n;i++)C[i].bounce();
    // 本步的撞擊統計：車速變化、火花、頭部衝擊
    for(let i=0;i<n;i++){const c=C[i];if(c.c&&c.jn>0){const k=c.c;k.j+=c.jn;if(c.jn>(k.top||0)){k.top=c.jn;k.hx=c.x;k.hy=c.y;k.hz=c.z;k.hit=c.e2||c.d}}if(c.jn>0&&!c.tx&&!c.tz){if(c.A.own?.bike)c.A.own.sup=1;if(c.B?.own?.bike)c.B.own.sup=1}if(c.jn>0)for(const b of[c.A,c.B])if(b&&!b.dyn&&b.own?.bike)b.own.load=(b.own.load||0)+c.jn;if(this.probe&&c.jn>0)this.probe(c);if(!c.B&&c.jn>0&&c.A.own?.bike){const e=c.A.own,v=-c.vn0;if(v>1.2&&v>(e.land||0)){e.land=v;e.lx=c.x;e.ly=c.y;e.lz=c.z}const sl=Math.hypot(c.vx,c.vz);if(!c.tx&&!c.tz&&sl>(e.slide||0)){e.slide=sl;e.sx=c.x;e.sy=c.y;e.sz=c.z}}
      c.c=c.d=c.e2=null}
    for(const d of this.dolls){if(d.rest)continue;const b=d.B[2],v=d.lastV,dv=Math.hypot(b.vx-v[0],b.vy-v[1],b.vz-v[2]);if(dv>d.hits)d.hits=dv;v[0]=b.vx;v[1]=b.vy;v[2]=b.vz;d.maxY=Math.max(d.maxY,b.y);
      for(const j of d.J)if(j.grip&&!j.off&&(j.sep>.07||d.t>1.4||d.own.b.R[4]<.45)){j.off=true;if(!d.holding)this.ev('release',{d,x:b.x,y:b.y,z:b.z})}}},
  step(dt,cars,al){if(!(dt>0))return;const t0=performance.now();this.T+=dt;this.dt=dt;
    this.gather(dt,cars,al);this.scout(dt);
    for(let i=this.bikes.length-1;i>=0;i--){const e=this.bikes[i];if(e.ag&&!e.idle&&!TRF.a.includes(e.ag))this.bikes.splice(i,1)}
    if(!this.bikes.length&&!this.dolls.length&&!this.props.length){this.ms=0;return}
    for(const e of this.bikes)if(!e.idle&&!e.asleep)this.prep(e);for(const d of this.dolls)if(d.rest&&this.cars.some(k=>k.mover&&Math.hypot(k.vx,k.vz)>1&&this.near(d.B[0],k.b,k.R+1.5))){d.rest=0;d.still=0}
    for(const d of this.dolls)if(!d.rest)this.prep(d);for(const p of this.props)if(!p.rest)this.prep(p);
    for(const e of this.bikes)e.cd.clear();
    const n=Math.min(CR.maxN,Math.max(1,Math.ceil(dt/CR.H-1e-6))),h=dt/n;for(let i=0;i<n;i++)this.sub(h);
    this.after(dt,cars);this.ms=lerp(this.ms,performance.now()-t0,.1)},
  after(dt,cars){
    // 撞擊力回饋給汽車：減速、偏轉、音效與計分
    for(const c of this.cars){if(!c.j)continue;const dx=c.b.vx-c.vx,dz=c.b.vz-c.vz,dw=c.b.wy-c.wy,dv=Math.hypot(dx,dz);c.dv=dv;const e=c.hit,o=c.ref;
      if(o instanceof Car){o.v.x+=dx;o.v.z+=dz;o.w.y+=dw*.75;const fresh=e&&!e.struck;if(fresh)e.struck=1;if(fresh||dv>.45)o.onHit?.(Math.max(dv,fresh?1.2:0),c.hx,c.hy,c.hz,e?.parked?2:3,e?.ag||undefined)}
      else if(dv>.3)o.dv(dx,dz,dw);
      this.ev('car',{c,dv,x:c.hx,y:c.hy,z:c.hz})}
    // 停著的機車被別台慢慢壓上來：受力超過側柱撐得住的程度就跟著倒
    for(const e of this.bikes){if(e.load&&!e.ride&&!e.b.dyn&&e.load/dt>(e.idle?CR.lean:e.t<5?CR.lean*5:1e9))this.wake(e,null);e.load=0}
    for(const e of this.bikes){if(e.idle)continue;const b=e.b;if(!e.asleep){e.t+=dt;const tilt=b.R[4];
        if(tilt<.8){const s=b.R[3]>0?1:-1;e.st=damp(e.st,s*.5,2.5,dt)}
        e.ws*=Math.exp(-(tilt<.7?1.6:.15)*dt);e.spin=(e.spin+e.ws*dt)%TAU;
        const sp=b.spd(),w=Math.hypot(b.wx,b.wy,b.wz);// 只剩兩個輪子著地的車會繼續倒下；有側柱、車身或別的車撐著，才會慢慢停穩
        const late=e.t>5;if((late?sp<1:sp<.5)&&w<(late?2:1)&&e.sup){const k=Math.exp(-(late?9+(e.t-5)*8:3)*dt);b.vx*=k;b.vz*=k;b.wx*=k;b.wy*=k;b.wz*=k}
        e.rest=sp<(late?.25+(e.t-5)*.1:.1)&&w<(late?.5+(e.t-5)*.2:.2)&&e.sup?e.rest+dt:0;e.sup=0;if(e.rest>.45){e.asleep=true;b.dyn=false;b.vx=b.vy=b.vz=b.wx=b.wy=b.wz=0;b.upd()}
        if(typeof FX!=='undefined'&&FX.spark){if(e.land>2){const k=Math.min(10,e.land*1.6|0);for(let i=0;i<k;i++)FX.spark(e.lx,e.ly+.03,e.lz,b.vx*.5+(Math.random()-.5)*4,.6+Math.random()*e.land*.5,b.vz*.5+(Math.random()-.5)*4)}
          if(e.slide>3&&Math.random()<dt*e.slide*4)FX.spark(e.sx,e.sy+.02,e.sz,b.vx*.45+(Math.random()-.5)*2,.4+Math.random()*1.6,b.vz*.45+(Math.random()-.5)*2)}
        if(e.land>2)this.ev('land',{e,v:e.land,x:e.lx,y:e.ly,z:e.lz});e.slip=e.slide||0;e.land=e.slide=0}
      const a=e.ag;if(a){const r=e.root(_root);a.x=r.x;a.y=r.y;a.z=r.z;a.bp.set(b.x,b.y,b.z);a.bq.set(b.qx,b.qy,b.qz,b.qw);a.bw.set(b.wx,b.wy,b.wz);a.vx=b.vx;a.vy=b.vy;a.vz=b.vz;a.wy=b.wy;a.v=Math.hypot(b.vx,b.vz);const fx=b.R[2],fz=b.R[8],l=Math.hypot(fx,fz)||1;a.fx=fx/l;a.fz=fz/l;a.yaw=Math.atan2(a.fx,a.fz);a.st=e.st;a.spin=e.spin;a.bRest=e.asleep?1:0;a._g=e.g[1];a.br=0;a.turn=0;a.lean=0}}
    // 停放機車倒地後留在原地，數量過多或離太遠才移除
    const ref=CR.keep?null:cars?.[0]?.p;let cnt=0;for(let i=this.bikes.length-1;i>=0;i--){const e=this.bikes[i];if(e.idle||e.ag)continue;cnt++;if(cnt>CR.maxBikes&&e.asleep||ref&&Math.hypot(e.b.x-ref.x,e.b.z-ref.z)>220)this.bikes.splice(i,1)}},
  // 倒地的停放機車（騎行中被撞的由 drawTraffic 畫）
  draw(c){for(const e of this.bikes){if(e.idle||e.ag)continue;const b=e.b,r=e.root(_root);_cmx.makeRotationFromQuaternion(_cq.set(b.qx,b.qy,b.qz,b.qw)).setPosition(r.x,r.y,r.z);TRQ.add(e.key,_cmx,e.col,e.spin,e.st,0,0,0,Math.hypot(r.x-c.x,r.z-c.z),e.pv)}}
};
const _hv={s:9,vn:0},_zero=[0,0,0],_none=[],_nosolid={wl:_none,po:_none},_far={px:0,y:-1e6,pz:0,nx:0,ny:1,nz:0};
// 與 people.js 著色器同步的行人上衣／下身調色盤
const PED_TOP=[[0.92,0.91,0.88],[0.10,0.11,0.13],[0.16,0.24,0.42],[0.62,0.60,0.56],[0.44,0.10,0.10],[0.30,0.42,0.36],[0.78,0.66,0.44],[0.34,0.46,0.62],[0.80,0.50,0.48],[0.22,0.22,0.24],[0.86,0.84,0.74],[0.40,0.34,0.46]];
const PED_BOT=[[0.13,0.13,0.15],[0.18,0.22,0.32],[0.44,0.38,0.30],[0.28,0.28,0.29],[0.60,0.56,0.48],[0.10,0.10,0.11]];
const pedHash=(sd,k)=>{const v=Math.sin(sd*k)*43758.5453;return v-Math.floor(v)};

// 站姿起步的行人：依步態相位擺好雙腿
function walkPose(ph){const P=structuredClone(STAND),w=Math.sin(ph);for(let i=0;i<2;i++){const s=i?-1:1,a=w*s*.36,b=Math.max(0,-w*s)*.45,h=P.hip[i],k=P.knee[i],n=P.ank[i];k[1]=h[1]-.37*Math.cos(a);k[2]=h[2]+.37*Math.sin(a);n[1]=k[1]-.36*Math.cos(a-b);n[2]=k[2]+.36*Math.sin(a-b);P.heel[i]=[h[0],n[1]-.03,n[2]-.03];P.toe[i]=[h[0],n[1]-.03,n[2]+.13];
    const e=P.el[i],d=P.hand[i];e[2]=P.sh[i][2]-.27*Math.sin(a);d[2]=e[2]-.25*Math.sin(a)+.06}return P}
const _rm=new T.Matrix4(),_rq=new T.Quaternion(),_rp=V3(),_one=V3(1,1,1);
// ───────── 人形外觀與生命週期：機車騎士（原模型蒙皮）、行人（組合件）、脫落的安全帽與雨傘 ─────────
const RAGDOLL={list:CRASH.dolls,props:CRASH.props,helmets:[],G:null,M:null,
  init(){
    if(this.G)return;
    const mk=(g,sx,sy,sz,tx,ty,tz)=>{if(sx!==1||sy!==1||sz!==1)g.scale(sx,sy,sz);if(tx||ty||tz)g.translate(tx,ty,tz);return g};
    this.G={
      pelvis:mk(new T.SphereGeometry(.155,14,10),1.06,.78,.88,0,0,0),
      torso:mk(new T.CylinderGeometry(.182,.152,.44,14),1,1,.70,0,.22,0),
      neck:mk(new T.CylinderGeometry(.056,.064,.10,10),1,1,1,0,.04,0),
      head:mk(new T.SphereGeometry(.112,14,11),.92,1.06,.98,0,0,0),
      hair:mk(new T.SphereGeometry(.118,14,9),.95,.82,1.0,0,.032,-.012),
      uArm:mk(new T.CylinderGeometry(.055,.046,.27,10),1,1,1,0,-.135,0),
      fArm:mk(new T.CylinderGeometry(.045,.037,.25,10),1,1,1,0,-.125,0),
      glove:mk(new T.SphereGeometry(.048,9,7),.92,.85,1.15,0,-.02,.015),
      thigh:mk(new T.CylinderGeometry(.080,.064,.37,10),1,1,1,0,-.185,0),
      shin:mk(new T.CylinderGeometry(.060,.046,.36,10),1,1,1,0,-.18,0),
      shoe:new T.BoxGeometry(.096,.074,.22).translate(0,-.03,.052),
      pack:new T.BoxGeometry(.27,.34,.14).translate(0,.22,-.155),
      umbTop:new T.ConeGeometry(.42,.18,10,1,true).translate(0,.30,0),
      umbPole:new T.CylinderGeometry(.008,.008,.56,6).translate(0,.04,0)
    };
    const std=(r,g,b,ro=.84,mt=0)=>this.std({color:new T.Color().setRGB(r,g,b),roughness:ro,metalness:mt});
    this.M={black:std(.014,.016,.019,.72),clad:std(.036,.042,.048,.78),skin:std(.52,.33,.24,.78),hair:std(.018,.016,.015,.85),pole:std(.55,.58,.60,.38,.7),dyn:{}};
  },
  // 遊戲的光照區塊需要 patch 提供的變數；直接用 MeshStandardMaterial 會編譯失敗而看不見
  std(o){return patch(new T.MeshStandardMaterial(o),{key:'doll',nosvf:1})},
  matColor(c,ro=.84,side=T.FrontSide){
    const col=Array.isArray(c)?new T.Color().setRGB(c[0],c[1],c[2]):(c?.isColor?c.clone():new T.Color(c||'#555'));
    return this.M.dyn[col.getHex()+'_'+Math.round(ro*100)+'_'+side]??=this.std({color:col,roughness:ro,side});
  },
  mesh(g,m){const o=new T.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;o.userData.noH=1;return o},
  show(o){o.userData.noH=1;if(typeof GL!=='undefined'&&GL.scene)GL.scene.add(o);return o},
  skin(geo,mat,inv){const m=new T.SkinnedMesh(geo,mat);m.bindMode='detached';const bones=inv.map(()=>{const b=new T.Bone();b.matrixAutoUpdate=false;b.matrixWorldAutoUpdate=false;return b});m.bind(new T.Skeleton(bones,inv),new T.Matrix4());m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;return this.show(m)},
  bareHead(){const g=new T.Group();g.add(this.mesh(this.G.head,this.M.skin),this.mesh(this.G.hair,this.M.hair));return g},
  // 行人：每段一組零件，掛在該段剛體座標下
  buildPed(P,F,o){this.init();const G=this.G,root=new T.Group(),S=[];root.scale.setScalar(1);
    for(const f of F){const g=new T.Group();g.matrixAutoUpdate=false;root.add(g);S.push(g);g.userData.inv=new T.Matrix4().compose(V3(...f.c),f.q,_one).invert()}
    const put=(i,m,p,align)=>{const L=new T.Matrix4().compose(V3(...p),align?F[i].q:_rq.identity(),_one).premultiply(S[i].userData.inv);m.matrixAutoUpdate=false;m.matrix.copy(L);S[i].add(m)};
    const top=this.matColor(o.top,.84),bot=this.matColor(o.bot,.88),M=this.M;
    put(0,this.mesh(G.pelvis,bot),[0,.81,0]);put(1,this.mesh(G.torso,top),[0,.89,0]);if(o.pack)put(1,this.mesh(G.pack,M.clad),[0,.89,0]);put(1,this.mesh(G.neck,M.skin),[0,1.31,.01]);put(2,this.mesh(G.head,M.skin),P.head);put(2,this.mesh(G.hair,M.hair),P.head);
    for(let i=0;i<2;i++){const a=3+i*2,l=7+i*2;put(a,this.mesh(G.uArm,top),P.sh[i],1);put(a+1,this.mesh(G.fArm,top),P.el[i],1);put(a+1,this.mesh(G.glove,M.skin),P.hand[i],1);put(l,this.mesh(G.thigh,bot),P.hip[i],1);put(l+1,this.mesh(G.shin,bot),P.knee[i],1);put(l+1,this.mesh(G.shoe,M.black),P.ank[i],1)}
    return{root:this.show(root),S}},
  add(d){this.list.push(d);this.sync(d);while(this.list.length>CR.maxRiders)this.drop(0);return d},
  // 騎士坐在（或剛離開）機車上；o：{x,y,z,q,v,w} 為機車原點姿態與速度
  addRider(id,col,o){this.init();if(!RIDER_SPEC[id])id='duke';const g=riderGeo(id),d=new Doll(g.P,{...o,kind:'rider'});const mat=riderMat(col);d.model=id;d.paint=col;d.vis={root:new T.Group(),mat,body:this.skin(g.body,mat,g.inv),helm:this.skin(g.helm,mat,g.inv)};return this.add(d)},
  spawn(o){return o?.kind==='ped'?this.spawnPed(o):this.spawnRider(o)},
  spawnRider({id,col,x,y,z,q,vx=0,vy=0,vz=0,w}){return this.addRider(id,col,{x,y,z,q,v:{x:vx,y:vy,z:vz},w})},
  // 行人站立起步，由車體外殼把人撞飛；找不到撞擊的車時，依傳入的車速直接推動下半身
  spawnPed({x,y,z,yaw=0,ovx=0,ovz=0,hvx=0,hvz=0,hx,hz,topCol,botCol,scale=1,sd=Math.random(),pack=0,walkPh=0,umbrella=null}){
    this.init();const P=walkPose(walkPh),q=new T.Quaternion().setFromAxisAngle(_yAx,yaw),rx=hvx-ovx,rz=hvz-ovz,rl=Math.hypot(rx,rz);if(pack)P.pack=[0,1.12,-.17];
    const car=hx==null?null:CRASH.cars.find(c=>Math.hypot(c.b.x-hx,c.b.z-hz)<3);
    if(car&&rl>.1){let k=0;const C=car.b,R=C.R;for(;k<36;k++){let hit=false;for(const p of[P.pel,P.chest,P.knee[0],P.knee[1],P.toe[0],P.toe[1]]){_rp.set(...p).multiplyScalar(scale).applyQuaternion(q);const dx=x+_rp.x-C.x,dy=y+_rp.y-C.y,dz=z+_rp.z-C.z;if(car.hull.q(R[0]*dx+R[3]*dy+R[6]*dz,R[1]*dx+R[4]*dy+R[7]*dz,R[2]*dx+R[5]*dy+R[8]*dz).s<.13){hit=true;break}}if(!hit)break;x+=rx/rl*.05;z+=rz/rl*.05}}
    const d=new Doll(P,{x,y,z,q,v:{x:ovx,y:0,z:ovz},s:scale,kind:'ped',m:66});
    if(!car&&rl>.1)d.B.forEach((b,i)=>{const k=i>6?1:i===0?.95:i===1?.7:.55;b.vx+=rx*k;b.vz+=rz*k;b.vy+=rl*(i>6?.05:.2)});
    d.vis=this.buildPed(P,d.F,{top:topCol??PED_TOP[Math.floor(pedHash(sd,127.1)*11.99)],bot:botCol??PED_BOT[Math.floor(pedHash(sd,311.7)*5.99)],pack});
    if(umbrella){const g=new T.Group();g.add(this.mesh(this.G.umbTop,this.matColor(umbrella,.65,T.DoubleSide)),this.mesh(this.G.umbPole,this.M.pole));
      this.addProp(this.show(g),{x,y:y+1.35*scale,z,q,vx:ovx+rx*.35,vy:1+rl*.12,vz:ovz+rz*.35,wx:rz*.4,wy:2,wz:-rx*.4,m:.5,I:.02,drag:.25,e:.25,pts:[[.4,.21,0,.01],[-.4,.21,0,.01],[0,.21,.4,.01],[0,.21,-.4,.01],[0,.39,0,.01],[0,-.24,0,.01]]})}
    return this.add(d)},
  addProp(m,o){const b=new RB(o.m,o.I,o.I,o.I);b.x=o.x;b.y=o.y;b.z=o.z;b.setQ(o.q);b.vx=o.vx;b.vy=o.vy;b.vz=o.vz;b.wx=o.wx||0;b.wy=o.wy||0;b.wz=o.wz||0;const p={b,m,pts:o.pts,e:o.e??.3,drag:o.drag??.01,g:{},t:0,ft:0,rest:0,still:0,alpha:1,helm:o.helm,p:V3(b.x,b.y,b.z)};this.props.push(p);if(p.helm)this.helmets.push(p);while(this.props.length>16)this.dropProp(0);return p},
  // 安全帽脫落：頭部承受的速度變化過大時扣帶鬆脫
  popHelmet(d){const v=d.vis,h=d.B[2],r=h.rot(0,.03,0);d.bare=true;v.head=this.show(this.bareHead());v.head.matrixAutoUpdate=false;const k=.12;const p=this.addProp(v.helm,{x:h.x+r.x,y:h.y+r.y,z:h.z+r.z,q:{x:h.qx,y:h.qy,z:h.qz,w:h.qw},vx:h.vx*1.04+r.x*20,vy:h.vy+1.2,vz:h.vz*1.04+r.z*20,wx:h.wx*1.3,wy:h.wy+4,wz:h.wz*1.3,m:1.2,I:.012,e:.42,drag:.02,helm:1,pts:[[0,0,0,.13],[0,.03,-.04,.125],[0,-.05,.05,.1],[.03,.02,0,.12],[-.03,.02,0,.12]]});p.mat=v.helm.material=riderMat(d.paint);v.helm=null;CRASH.ev('helmet',{d,x:h.x,y:h.y,z:h.z});return p},
  bone(o,i,b,x,y,z){o.skeleton.bones[i].matrixWorld.compose(_rp.set(b.x-x,b.y-y,b.z-z),_rq.set(b.qx,b.qy,b.qz,b.qw),_one)},
  sync(d){const v=d.vis,B=d.B,c=B[1];d.p.set(c.x,c.y,c.z);d.v.set(c.vx,c.vy,c.vz);if(!v)return;
    if(v.body){const{x,y,z}=B[0];for(const o of[v.body,v.helm])if(o){o.position.set(x,y,z);for(let i=0;i<11;i++)this.bone(o,i,B[i],x,y,z)}if(v.head)v.head.matrix.compose(_rp.set(B[2].x,B[2].y,B[2].z),_rq.set(B[2].qx,B[2].qy,B[2].qz,B[2].qw),_one)}
    else{v.root.position.set(B[0].x,B[0].y,B[0].z);_rp.setScalar(d.s);for(let i=0;i<11;i++){const b=B[i];v.S[i].matrix.compose(_ctx.set(b.x-B[0].x,b.y-B[0].y,b.z-B[0].z),_rq.set(b.qx,b.qy,b.qz,b.qw),_rp)}}},
  // 停穩後淡出：騎士用自己的材質，行人共用材質所以先複製一份
  fade(o,roots,a){o.alpha=clamp(a);if(!o._fm){o._fm=new Map();for(const r of roots)r?.traverse(m=>{if(!m.isMesh)return;let f=o._fm.get(m.material);if(!f){const q=m.material;f=q.userData.own?q:this.std({color:q.color,roughness:q.roughness,metalness:q.metalness,side:q.side});f.transparent=true;f.depthWrite=false;o._fm.set(m.material,f)}m.material=f;m.castShadow=false})}for(const f of o._fm.values())f.opacity=o.alpha},
  drop(i){const d=this.list[i],v=d.vis;this.list.splice(i,1);d._fm?.forEach(m=>m.dispose());for(const o of[v.root,v.body,v.helm,v.head])o?.removeFromParent();v.body?.skeleton.dispose();v.helm?.skeleton.dispose();v.mat?.dispose()},
  dropProp(i){const p=this.props[i];this.props.splice(i,1);p._fm?.forEach(m=>m.dispose());p.mat?.dispose();p.m.removeFromParent();p.m.skeleton?.dispose();const k=this.helmets.indexOf(p);if(k>=0)this.helmets.splice(k,1)},
  clear(){while(this.list.length)this.drop(0);while(this.props.length)this.dropProp(0);CRASH.clear()},
  // 騎士停下來（或離開範圍）時結算飛行距離，每人只算一次
  onLand:null,
  prize(m){return m<CR.prizeMin?0:Math.round(m*CR.prize)},
  land(d){if(d.landed||!d.from)return;d.landed=1;const c=d.B[1];this.onLand?.(d,Math.hypot(c.x-d.sx,c.z-d.sz))},
  step(dt,cars,al){
    if(!(dt>0))return;CRASH.step(dt,cars,al);const ref=cars?.[0]?.p,end=CR.fadeDelay+CR.fadeDur;
    for(let i=this.list.length-1;i>=0;i--){const d=this.list[i],c=d.B[1];d.t+=dt;
      if(!d.rest){let s=0,w=0;for(const b of d.B){s=Math.max(s,b.spd());w=Math.max(w,Math.hypot(b.wx,b.wy,b.wz))}
        const late=Math.max(0,d.t-3);if(s<.9){const k=Math.exp(-(4+late*7)*dt);for(const b of d.B){b.vx*=k;b.vz*=k;b.wx*=k;b.wy*=k;b.wz*=k}}
        d.still=s<.22+late*.1&&w<1.2+late*.5?d.still+dt:0;if(d.still>.35)d.rest=1;
        if(d.kind==='rider'&&d.vis.helm&&!d.bare&&d.hits>CR.helmetOff){if(((d.id*.618+.9)%1)<.55)this.popHelmet(d);else d.bare=true}
        d.hits=0;this.sync(d)}
      if(!CR.keep&&ref&&Math.hypot(c.x-ref.x,c.z-ref.z)>240){this.land(d);this.drop(i);continue}
      if(d.rest||d.t>CR.maxLife)this.land(d);
      if((d.rest||d.t>CR.maxLife)&&!CR.keep){d.ft+=dt;if(d.ft>=end){this.drop(i);continue}if(d.ft>CR.fadeDelay)this.fade(d,[d.vis.root,d.vis.body,d.vis.helm,d.vis.head],1-(d.ft-CR.fadeDelay)/CR.fadeDur)}}
    for(let i=this.props.length-1;i>=0;i--){const p=this.props[i],b=p.b;p.t+=dt;
      if(!p.rest){const s=b.spd(),w=Math.hypot(b.wx,b.wy,b.wz);{const k=Math.exp(-(p.t>5?5:1.1)*dt);if(s<4){b.wx*=k;b.wy*=k;b.wz*=k}}if(s<1){const k=Math.exp(-(p.t>5?6:2.4)*dt);b.vx*=k;b.vz*=k;b.wx*=k;b.wy*=k;b.wz*=k}p.still=s<.12&&w<.6?p.still+dt:0;if(p.still>.3)p.rest=1;p.p.set(b.x,b.y,b.z);p.m.position.copy(p.p);if(p.m.isSkinnedMesh)this.bone(p.m,2,b,b.x,b.y,b.z);else p.m.quaternion.set(b.qx,b.qy,b.qz,b.qw)}
      if((p.rest||p.t>CR.maxLife)&&!CR.keep){p.ft+=dt;if(p.ft>=end){this.dropProp(i);continue}if(p.ft>CR.fadeDelay)this.fade(p,[p.m],1-(p.ft-CR.fadeDelay)/CR.fadeDur)}}
  }
};
const _yAx=V3(0,1,0),RIDERS=RAGDOLL;
