// ───────── 小油坑：崩塌崖坑、噴氣孔、芒草山谷 ─────────
// 依據：台2甲線小油坑橋一帶的街景（2025-03，朝谷頂看）、坑邊環景照與衛星圖。只做公路上看得到的部分，觀景台與遊客服務站不做。
// 遊戲的公路在坑的南側，實地在西北側，所以開口方向改朝遊戲公路。地形在執行期挖低，不動 assets/hf.bin。
// 座標：以 M.pois.fume 為原點的 x、z（公尺）；s 沿開口方向（下坡為正）、t 為左右。
const SF={ax:.40,az:.9165,D:null,R:null,gc:7,V:[[-1,-3,3.5],[5,9,1.2],[14,-13,2.2],[20,8,.9],[9,-15,5],[27,-5,.7],[2,13,4]]};
const sfN=(x,z,s=0)=>vn1(x+s*17.3,s*3+1)*.5+vn1(z+s*9.1,s*5+2)*.5;
// 平滑的二維亂數（0–1）與三層疊加
const sfV=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,a=f*f*(3-2*f),b=g*g*(3-2*g);return lerp(lerp(hash2(i,j),hash2(i+1,j),a),lerp(hash2(i,j+1),hash2(i+1,j+1),a),b)},sfF=(x,z)=>sfV(x,z)*.55+sfV(x*2.1+7,z*2.1+3)*.3+sfV(x*4.3+1,z*4.3+9)*.15;
// 原始地形（挖坑前留一份），以雙三次內插去掉 8 m 格的稜面
function sfT(x,z){const o=SF.o,G=M.g,fx=(x+o.x-M.b[0])/G-o.i,fz=(z+o.z-M.b[1])/G-o.j,i=Math.floor(fx),j=Math.floor(fz),a=fx-i,b=fz-j,h=(u,v)=>o.h[clamp(v,0,o.n-1)*o.n+clamp(u,0,o.n-1)],c=(p,q,r,s,t)=>q+.5*t*(r-p+t*(2*p-5*q+4*r-s+t*(3*(q-r)+s-p))),w=v=>c(h(i-1,v),h(i,v),h(i+1,v),h(i+2,v),a);return c(w(j-1),w(j),w(j+1),w(j+2),b)}
// 回傳 [高度, 離坑底邊界距離, 岩面比例]
function sfH(x,z){const T0=sfT(x,z),s=x*SF.ax+z*SF.az,t=x*SF.az-z*SF.ax,w=(sfF(x*.09,z*.09)-.5)*9+(sfF(x*.34+5,z*.34)-.5)*3.4,d=(s<15?Math.hypot(t*.95,s-15)-18:Math.abs(t)-lerp(17.1,5,sstep(15,60,s)))+w;
  const F=SF.y0+Math.max(0,60-s)*.40+Math.max(0,30-s)*.16+Math.max(0,Math.abs(t)-6)*.10+(sfF(x*.16,z*.16)-.5)*2.6+(sfF(x*.7,z*.7)-.5)*.7,k=1-sstep(46,60,s);
  const q=Math.max(0,d),W=q<3?q*.75:2.25+(q-3)*2.1+Math.sin(q*1.15+sfF(x*.2,z*.2)*7)*.75,C=F+W+(sfF(x*.5+3,z*.5)-.5)*(q>2?1.7:.3),dep=T0-C,H=dep>0?T0-dep*k:T0;return[H,d,sstep(-.3,1.1,dep*k)]}
const sfRoad=(x,z)=>{let b=1e9;for(const p of SF.R)b=Math.min(b,Math.hypot(p[0]-x,p[1]-z));return b};
// 範圍權重：0 在外；公路彎內側（南、東南）不算
function sfZ(x,z){const e=1-Math.hypot((x-6)/76,(z-14)/82)+(sfF(x*.05,z*.05)-.5)*.22;if(e<=0)return 0;let r=1e9,zr=1e9;for(const p of SF.R){r=Math.min(r,Math.hypot(p[0]-x,p[1]-z));if(Math.abs(p[0]-x)<4&&x>12)zr=Math.min(zr,p[1])}return z>zr?0:Math.min(e*9,(r-9)/7)}
{const f0=lmFlat;lmFlat=function(){f0();SF.R=null;if(!M.pois?.fume)return;const X=M.pois.fume[0]/10,Z=M.pois.fume[1]/10,G=M.g,h=GND.hf,n=34,i0=Math.round((X-M.b[0])/G)-17,j0=Math.round((Z-M.b[1])/G)-17,H=new Float32Array(n*n);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++)H[j*n+i]=h[(j0+j)*M.gx+i0+i];SF.o={x:X,z:Z,i:i0,j:j0,n,h:H};
  const R=[];for(const r of WD.rib)if(r.t==='M')for(let i=0;i<r.p.length-1;i++){const a=r.p[i],b=r.p[i+1];if(Math.hypot(a[0]-X,a[2]-Z)<230)for(let k=0;k<4;k++)R.push([lerp(a[0],b[0],k/4)-X,lerp(a[2],b[2],k/4)-Z])}if(!R.length)return;SF.R=R;SF.y0=sfT(60*SF.ax,60*SF.az)-.2;
  // 地形格點壓到新表面之下，讓岩面與草坡蓋得住
  for(let j=2;j<n-2;j++)for(let i=2;i<n-2;i++){const x=(i0+i)*G+M.b[0]-X,z=(j0+j)*G+M.b[1]-Z;let ok=1;for(const[u,v]of[[0,0],[G,0],[-G,0],[0,G],[0,-G]])if(sfZ(x+u,z+v)<.5)ok=0;if(!ok)continue;let m=1e9;for(let v=-6;v<=6;v+=3)for(let u=-6;u<=6;u+=3)m=Math.min(m,sfH(x+u,z+v)[0]);const k=(j0+j)*M.gx+i0+i;h[k]=Math.min(h[k]-.5,m-.35)}
  // 芒草坡不長樹
  const C=WD.coverPx;if(C)for(let v=-100;v<=100;v+=2)for(let u=-90;u<=90;u+=2)if(sfZ(u,v)>.15){const k=((v+Z-M.b[1])/4|0)*WD.coverW+((u+X-M.b[0])/4|0);C[k*4+3]=0}
  for(let v=-96;v<=104;v+=8)for(let u=-80;u<=88;u+=8)if(sfZ(u,v)>.05)OCC.put(R4(u-4,v-4,u+4,v+4).map(p=>[p[0]+X,p[1]+Z]),-1e3,1e3,'l')}}

function lmSulfur(){if(!SF.R)return;const{x:X,z:Z}=SF.o,b=new LB();b.t(13);const K=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]},mx=(a,c,t)=>a.map((v,i)=>lerp(v,c[i],t));
  const CR=K('#a3947a'),GY=K('#77736b'),TA=K('#85817a'),WH=K('#c3beb2'),YL=K('#a3935a'),DK=K('#4d4a45'),RU=K('#84694a');
  const V=SF.V.map(([s,t,up])=>{const x=s*SF.ax+t*SF.az,z=s*SF.az-t*SF.ax;return[x,z,up]});
  const vt=(x,z,yy)=>{const q=sfH(x,z),y=yy??q[0],e=.9,N=V3(sfH(x-e,z)[0]-sfH(x+e,z)[0],2*e,sfH(x,z-e)[0]-sfH(x,z+e)[0]).normalize(),st=sstep(.80,.55,N.y),n=sfF(x*.13+3,z*.13+y*.10),m=lerp(sfF(x*.42,z*.42+y*.3),sfF(x*.12+y*.34,z*.12+y*.21),st);
    let c=mx(mx(TA,GY,m),mx(mx(CR,GY,sstep(.45,.68,n)),DK,sstep(.60,.80,m)*.8),st);c=mx(c,RU,sstep(.62,.80,sfF(x*.2+11,y*.35))*.5*st);let dv=1e9;for(const v of V)dv=Math.min(dv,Math.hypot(x-v[0],z-v[1]));const g=sstep(8.5,1.5,dv+(m-.5)*7);c=mx(c,WH,g*.75);c=mx(c,YL,sstep(3.6,.8,dv+(n-.5)*6)*.6);
    b.k=[...c,.95];return b.v([X+x,y+.12,Z+z],[N.x,N.y,N.z],q[2],sfZ(x,z))};
  // 坑內 1.25 m 細格、外圍 5 m 粗格；細格外緣沿粗格邊線內插，兩者接得起來
  const c=5,f=1.25,B=[-35,-35,55,65],m=c/f,I=(B[2]-B[0])/f,J=(B[3]-B[1])/f,id=[];
  for(let j=0;j<=J;j++)for(let i=0;i<=I;i++){const x=B[0]+i*f,z=B[1]+j*f;let y;if((j===0||j===J)&&i%m){const a=x-(i%m)*f,t=(i%m)/m;y=lerp(sfH(a,z)[0],sfH(a+c,z)[0],t)}else if((i===0||i===I)&&j%m){const a=z-(j%m)*f,t=(j%m)/m;y=lerp(sfH(x,a)[0],sfH(x,a+c)[0],t)}id.push(vt(x,z,y))}
  const cell=(A,w,i,j)=>{const a=A[j*w+i],e=A[j*w+i+1],g=A[(j+1)*w+i],h=A[(j+1)*w+i+1];if(a>=0&&e>=0&&g>=0&&h>=0)b.g.ix.push(a,g,e,e,g,h)};for(let j=0;j<J;j++)for(let i=0;i<I;i++)cell(id,I+1,i,j);
  const x0=-85,z0=-85,nx=36,nz=39,od=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+i*c,z=z0+j*c;od.push(sfZ(x,z)>-.01||sfZ(x+c,z)>0||sfZ(x-c,z)>0||sfZ(x,z+c)>0||sfZ(x,z-c)>0?vt(x,z):-1)}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+i*c,z=z0+j*c;if(x>=B[0]&&x<B[2]&&z>=B[1]&&z<B[3])continue;if(Math.max(sfZ(x,z),sfZ(x+c,z),sfZ(x,z+c),sfZ(x+c,z+c))<=0)continue;cell(od,nx+1,i,j)}
  b.done().userData.soil=1;
  // 落石：崖腳多、坡底少；噴氣孔口圍一圈帶硫磺色的石塊
  const D=new LB(),r=RNG(711),st=(x,z,s,col)=>{const y=sfH(x,z)[0],n=6,P=[],q=Array.from({length:n},()=>r.r(.66,1.2)),tl=r.r(-.25,.25);for(const[t,k]of[[-.4,.9],[.15,1.05],[.5,.85],[.75,.5]])P.push(Array.from({length:n},(_,i)=>{const a=i/n*TAU+.3;return[X+x+Math.cos(a)*s*k*q[i],y+t*s*(.7+.35*q[(i+2)%n])+tl*Math.cos(a)*s*k,Z+z+Math.sin(a)*s*k*q[(i+3)%n]]}));D.c(col,.95).t(0);for(let k=0;k<3;k++)for(let i=0;i<n;i++){const j=(i+1)%n;D.quad(P[k][j],P[k][i],P[k+1][i],P[k+1][j])}const c=[X+x,y+s*.78,Z+z];for(let i=0;i<n;i++)D.tri(P[3][(i+1)%n],P[3][i],c)};
  for(let i=0,n=0;i<4000&&n<230;i++){const x=r.r(-32,50),z=r.r(-32,62),q=sfH(x,z);if(q[2]<.8||q[1]>1.5||r()>(q[1]>-6?1:.35))continue;n++;const g=r();st(x,z,g<.06?r.r(1.1,2):g<.3?r.r(.55,1):r.r(.2,.5),['#5f5b53','#747067','#4b4842','#857d6c'][r.i(0,3)])}
  V.forEach(([x,z])=>{for(let k=0;k<8;k++){const a=k/8*TAU;st(x+Math.cos(a)*r.r(.9,1.5),z+Math.sin(a)*r.r(.9,1.5),r.r(.25,.55),k%3?'#978438':'#8a8577')}});D.done(420);
  // 芒草：與路肩同一套草叢貼圖，高 1–2 m
  const L=[],Q_=SET.q==='low'?.4:1;for(let j=0;j<132;j++)for(let i=0;i<123;i++){const x=-82+i*1.4+hash2(i,j)*1.6,z=-82+j*1.4+hash2(j,i+9)*1.6,w=sfZ(x,z);if(w<.25)continue;const q=sfH(x,z),h=hash2(i*3+1,j*7+2);if(q[2]>.12||q[1]<.6&&q[1]>-1e3&&h<.4&&q[2]>0||h>Q_*(.52+.48*sstep(.34,.60,sfF(x*.075,z*.075))))continue;const s=.95+hash2(j+3,i*5)*1.05,p=sfF(x*.045+4,z*.045);L.push({x:X+x,z:Z+z,y:q[0]-.05,a:h*40,s,sy:s*(.8+.5*hash2(i,j*3)),e:[hash2(j*2,i)<.22?5:hash2(i*2,j)<.93?SF.gc:11,-.30+.22*p,0,.12]})}
  new Inst(plantGeo(),cardMat(),L,{dist:230,max:14000,extra:1,cell:32});SF.n=L.length;
  // 蒸氣：貼著崖面往上飄，越高越大越淡
  let ac=0;LMK.st.push((dt,p)=>{if(!p||Math.hypot(p.x-X,p.z-Z)>430)return;ac+=dt*24;while(ac>1){ac--;const k=Math.random()*V.length|0,v=V[k],g=k%3?.7:1.15;FX.add({x:X+v[0]+(Math.random()-.5),y:sfH(v[0],v[1])[0]+.5,z:Z+v[1]+(Math.random()-.5),vx:.5+Math.random()*1.3,vy:(2.6+Math.random()*2.2)*g,vz:-.3+(Math.random()-.5)*1.1,s:.6,gs:(1.7+Math.random()*1.3)*g,life:4+Math.random()*3,a:.30*g,r:Math.random()*6,c:[1.18,1.18,1.15],kind:0})}})}
