// ───────── 世界：地形、道路、建物、高架、水 ─────────
let M=null;let NAVREADY=0;const WD={walls:null,circ:null,rib:[],lamps:[],glow:[]};
const RW={A:23.6,B:30,C:14.6,D:24.4,E:8.2,F:5.6,M:9.4,K:8.6,J:12,R:6,Q:8.4,T:10.5,P:11},RL={A:3,B:3,C:2,D:2,E:1,F:1,M:1,K:2,J:3,R:1,Q:1,T:1},RM={A:2.4,B:8.8,D:9.6},SWW={A:4.6,B:5,C:3.4,D:3.6,E:1.7,F:0};
// 快速道路：K 兩車道、J 三車道單向橋面，R 單向匝道，Q 雙向匝道
// 國道、快速道路外側路肩寬（各段寬度照街景，見 tools/sv_lanes.py）：橋面寬扣掉車道與兩側路緣後的剩餘（隧道內為 0）；車道群因此往左偏半個路肩
const shOf=(w,n)=>n<2?0:clamp(w*2-n*3.5-1.45,0,2.6);
const hwSh=(r,s)=>{if(r.t!=='J'&&r.t!=='K')return 0;let i=0;const S=r.s;while(i<S.length-2&&S[i+1]<s)i++;if(r.shv)return lerp(r.sh0?.[i]??r.shv[i],r.shv[i+1],clamp((s-S[i])/(S[i+1]-S[i]||1)));return shOf(ribW(r,s),r.ln?r.ln[Math.min(i+1,r.ln.length-1)]:r.t==='J'?3:2)};
// 匝道實際可並行的車道數：照路網線數走時，最外側車身會超出橋緣（旁邊也沒有相接的橋面）累計滿 12 公尺，就少用一線
const rampK=e=>e.rk_??=(()=>{const n=RLN(e);let k=n;for(;k>1;k--){let bad=0;const o=(k-1)/2*(n===2?3.6:3.5)+1/* 半個車身加護欄內緣 */,q={};for(let s=2;s<e.L-1;s+=2){NAV.at(e,s,q);if(q.y<.8||!GND.rib(q.x,q.z,q.y,1))continue;for(const d of[-o,o]){const g=GND.rib(q.x-q.tz*d,q.z+q.tx*d,q.y,1);if(!g||g.y<q.y-1){bad+=2;break}}}if(bad<12)break}return k})();
// 少用一線的匝道，橋面寬度漸變時留用的車道跟著往中央收
const edSh=(e,S)=>{const RP_=e.t==='R';if(RP_?RLN(e)<2||rampK(e)===RLN(e):e.t!=='J'&&e.t!=='K')return 0;const A=e.sh_??=Array.from({length:Math.ceil(e.L/8)+1},(_,i)=>{const q=NAV.at(e,Math.min(i*8,e.L),{}),g=GND.rib(q.x,q.z,q.y,2.5);if(!g||g.s.r.n!==e.n)return null;const n=RLN(e);if(RP_)return(clamp((ribW(g.s.r,g.s.r.s[g.s.i]+g.t*g.s.l)*2-1.4)/3.6,1,n)-n)*(n===2?3.6:3.5);const d=ribW(g.s.r,g.s.r.s[g.s.i]+g.t*g.s.l)*2-n*3.5-1.45;return n<2?clamp(d,0,3):d}).map((v,i,a)=>{if(v!==null)return v;/* 被別的橋面蓋住的點：用前後最近的有效值內插，不可拿路段起點的值，車會突然往旁邊偏 */let l=i,r=i;while(l>=0&&a[l]===null)l--;while(r<a.length&&a[r]===null)r++;return l<0?a[r]??0:r>=a.length?a[l]:lerp(a[l],a[r],(i-l)/(r-l))}),f=clamp(S,0,e.L)/8,i=f|0;return lerp(A[i],A[Math.min(i+1,A.length-1)],f-i)};
const lnFit=(e,i)=>{if(e.t!=='J'&&e.t!=='K'&&e.t!=='R')return true;const n=RLN(e);if(n<2)return true;if(e.t==='R')return i<rampK(e);const F=e.fit_??=(()=>{let m=n;for(let s=0;s<=e.L;s+=4){const W=edSh(e,s)+n*3.5+1.45;m=Math.min(m,Math.max(1,Math.floor((W-1.45)/3.5+.28)))}return m})();return i<F};   // 整段都有鋪面的車道
const RLN=e=>e.ln||(e.ow?3:RL[e.t]||1); // 單向市區道路固定三車道
// 雙分隔島單行斷面（自中線量）：c 中央車道半寬、m 分隔島中心、h 半寬、a–b 側車道；o 各車道中心（左→右）；n 中央線數、sn 側車道線數
// 1 仁愛路：中央最左一線為公車逆向專用道（cf）；2／3 信義路：中央為雙向公車專用道，一般車走兩側
const DMS={1:{c:6.5,m:7.9,h:1.4,a:9.3,b:15.8,n:4,sn:2,cf:1,k:1,o:[-13.93,-11.18,-1.5,1.5,4.5,11.18,13.93]},
  2:{c:3.9,m:4.85,h:.95,a:5.8,b:12.8,n:1,sn:2,o:[-10.8,-7.8,7.8,10.8]},3:{c:3.9,m:4.85,h:.95,a:5.8,b:16.1,n:1,sn:3,o:[-14.05,-10.95,-7.85,7.85,10.95,14.05]},
  // 4–8 雙向：4 敦化、5 中山、6 中華、7 堤頂二段、8 愛國西與辛亥；nc 中央每向車道數
  4:{bi:1,c:6.2,nc:2,m:13.1,h:6.9,a:20,b:28,sn:2,n:2,o:[1.55, 4.35, 22.25, 25.75]},5:{bi:1,c:7,nc:2,m:8.3,h:1.3,a:9.6,b:16.4,sn:2,n:2,o:[1.75, 4.95, 11.55, 14.45]},6:{bi:1,c:10,nc:2,m:12,h:2,a:14,b:23.7,sn:3,n:2,o:[4.9, 8.0, 15.95, 18.85, 21.75]},7:{bi:1,c:9,nc:2,m:10.5,h:1.5,a:12,b:18.8,sn:2,n:2,o:[4.05, 7.05, 13.95, 16.85]},8:{bi:1,c:9.6,nc:2,m:14.8,h:5.2,a:20,b:27,sn:2,n:2,o:[4.2, 7.5, 22.0, 25.0]},
  // 9–11 中央雙向公車專用道＋側月台島：重慶北、松江、新生南、羅斯福、南京東；o 只列一般車道
  9:{bi:1,bus:1,c:3.9,nc:1,m:4.85,h:.95,a:5.8,b:12.8,sn:2,n:1,o:[7.8,10.8]},10:{bi:1,bus:1,c:3.9,nc:1,m:4.85,h:.95,a:5.8,b:16.1,sn:3,n:1,o:[7.85,10.95,14.05]},11:{bi:1,bus:1,c:3.9,nc:1,m:4.85,h:.95,a:5.8,b:19.2,sn:4,n:1,o:[7.85,10.95,14.05,17.15]}};
const laneOff=(e,i)=>{const t=e.t;if(e.dm)return e.dm.o[i];if(t==='R'||t==='K'||t==='J'){const n=RLN(e);return n<2?0:(i-(n-1)/2)*(n===2&&t==='R'?3.6:3.5)}if(t==='Q')return 1.95;if(t==='M')return e.ow?(i-(RLN(e)-1)/2)*3:2.25;if(t==='T'){const n=RLN(e);return e.ow?(i-(n-1)/2)*3.25:e.m+.3+(i+.5)*3.25}if(t==='E')return 1.75;if(e.ow){const n=RLN(e);return(i-(n-1)/2)*(e.w*2-1)/n}const m=e.m,lw=(e.w-m-.6)/RLN(e);return m+(i+.5)*lw+.15};
// 車道讓位：匝道落地段旁的車道依 M.lbend 往旁邊讓；o 為自中線量的名目橫距（右正），回傳實際橫距
const lbW=(e,S,o)=>{const b=e.lb;if(!b)return o;const s=b.s,O=b.o,n=O.length-1;let i=0,j=s.length-1;if(S<=s[0])j=1;else if(S>=s[j])i=j-1;else while(j-i>1){const m=i+j>>1;s[m]<=S?i=m:j=m}const t=clamp((S-s[i])/((s[i+1]-s[i])||1));let k=0;while(k<n-1&&O[k+1]<o)k++;const u=(o-O[k])/((O[k+1]-O[k])||1),A=b.w[i],B=b.w[i+1],v=o<O[0]?0:o>O[n]?1:u,d=o<O[0]?o-O[0]:o>O[n]?o-O[n]:0;return lerp(lerp(A[k],A[k+1],v),lerp(B[k],B[k+1],v),t)+d};
const lbX=(e,d,i)=>!!e.lb&&e.lb.x.some(q=>q[0]===d&&q[1]===i);      // 這條車道已併給匝道或收掉
const XWY=t=>t==='K'||t==='J'||t==='R'||t==='Q',DECK2=t=>t==='K'||t==='J',ONEW=t=>t==='K'||t==='J'||t==='R';
// 格點容器：介面同 Map（鍵 i*8192+j），內部分頁陣列，查詢不必算雜湊；values() 依放入順序
class Cells{constructor(){this.g=new Array(16384).fill(null);this.o=[];this.x=null}get size(){return this.o.length}
  get(k){if(k>=0&&k<33554432){const p=this.g[k>>>11];return p===null?undefined:p[k&2047]}return this.x?.get(k)}
  set(k,v){if(this.get(k)===undefined)this.o.push(k);if(k>=0&&k<33554432){let p=this.g[k>>>11];if(p===null)p=this.g[k>>>11]=new Array(2048).fill(undefined);p[k&2047]=v}else(this.x??=new Map()).set(k,v);return this}
  has(k){return this.get(k)!==undefined}*values(){for(const k of this.o)yield this.get(k)}*[Symbol.iterator](){for(const k of this.o)yield[k,this.get(k)]}}
class Hash{constructor(s=16){this.s=s;this.m=new Cells();this.c0=-1;this.c1=undefined}k(i,j){return i*8192+j}
  add(x0,z0,x1,z1,v){this.c0=-1;const s=this.s,a=Math.floor(Math.min(x0,x1)/s)+2048,b=Math.floor(Math.max(x0,x1)/s)+2048,c=Math.floor(Math.min(z0,z1)/s)+2048,d=Math.floor(Math.max(z0,z1)/s)+2048;for(let i=a;i<=b;i++)for(let j=c;j<=d;j++){const k=this.k(i,j);let l=this.m.get(k);if(!l)this.m.set(k,l=[]);l.push(v)}}
  at(x,z){const k=this.k(Math.floor(x/this.s)+2048,Math.floor(z/this.s)+2048);if(k===this.c0)return this.c1;this.c0=k;return this.c1=this.m.get(k)}
  near(x,z,r,out){const s=this.s;out.length=0;const a=Math.floor((x-r)/s)+2048,b=Math.floor((x+r)/s)+2048,c=Math.floor((z-r)/s)+2048,d=Math.floor((z+r)/s)+2048;for(let i=a;i<=b;i++)for(let j=c;j<=d;j++){const l=this.m.get(this.k(i,j));if(l)for(const v of l)if(!out.includes(v))out.push(v)}return out}}
WD.walls=new Hash(16);
// 地面查詢
// 路面起伏（公尺）：平時平順，偶爾才有一處沉陷、隆起或坑補。位置、大小、深淺都由雜湊決定，沒有固定間隔，且好壞路段成群
// k 為路面等級（BK_）：市區／山路 1、快速道路與匝道 .35、國道 .08。BMP 與著色器的 bmp() 同一套整數雜湊，畫面與輪下是同一個坑
const HWY=r=>r.t==='J'||r.n==='汐五高架'||r.n==='國道5號'||r.n==='國道3號甲線',BK_={st:1,xw:.35,hw:.08};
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
const GND={hf:null,berm(x,z){if(M.levB){const h=levBankH(x,z);if(h>.06)return h}for(const[a,b,w,n]of M.berm||[]){const i=(x-M.b[0])/M.g,j=(z-M.b[1])/M.g;if(i>a&&j>b&&i<a+w-1&&j<b+n-1){const h=this.terr(x,z);return h>.06?h:0}}return 0},mh:new Hash(4),
  // 柏油面的起伏：依道路等級（見 BMP）；橋面另有伸縮縫（見 xwJoint／bridgeJoints），o.jn／o.jd 回報最近的一道與距離；山路減速帶（r.rmb）回報 o.rb／o.rbu；孔蓋四周下陷
  rough(x,z,b,o){let k=BK_.st,h=0,J=null,f=9;if(b){const r=b.s.r;if(r.t!=='M'){k=HWY(r)?BK_.hw:BK_.xw;J=r.js?.[b.s.i];if(J)f=r.s[b.s.i]+b.t*b.s.l-J.s}
      else if(r.rmb?.[b.s.i]){const s=r.s[b.s.i]+b.t*b.s.l;for(const q of r.rmb[b.s.i]){if(Math.abs(b.lat-q.o)>q.hw)continue;const u=s-q.s0,u1=(q.n-1)*q.sp;if(u<-.35||u>u1+.35)continue;if(o){o.rb=q;o.rbu=u}const du=u-clamp(Math.round(u/q.sp),0,q.n-1)*q.sp;if(Math.abs(du)<.14){const c=Math.cos(du/.14*PI*.5);h+=.013*c*c}break}}}
    else{const l=this.jb?.at(x,z);if(l)for(const q of l){const dx=x-q.x,dz=z-q.z,d=dx*q.tx+dz*q.tz;if(Math.abs(d)<2.4&&Math.abs(dz*q.tx-dx*q.tz)<q.w&&Math.abs(d)<Math.abs(f)){J=q;f=d}}}
    if(J){if(o){o.jn=J;o.jd=f}if(Math.abs(f)<.7)h-=J.k*(.016*Math.exp(-f*f/.05)-.008*Math.exp(-((Math.abs(f)-.34)**2)/.02))}h+=BMP(x,z,k);const l=this.mh.at(x,z);if(l)for(const m of l){const d=Math.hypot(x-m.x,z-m.z);if(d<m.r+.3)h-=m.d*(1-sstep(m.r-.05,m.r+.3,d))}return h},rb:new Hash(16),pl:new Map(),
  terr(x,z){const X=M.b[0],Z=M.b[1],G=M.g;let fx=clamp((x-X)/G,0,M.gx-1.001),fz=clamp((z-Z)/G,0,M.gz-1.001);const i=fx|0,j=fz|0,a=fx-i,b=fz-j,h=this.hf,k=j*M.gx+i;return a+b<1?h[k]+(h[k+1]-h[k])*a+(h[k+M.gx]-h[k])*b:h[k+M.gx+1]+(h[k+M.gx]-h[k+M.gx+1])*(1-a)+(h[k+1]-h[k+M.gx+1])*(1-b)},
  // 以斜接橫斷面參數化，與路面網格一致，高度與坡度沿路連續
  rib(x,z,y,up=1.1,skip){let best=null;const l=this.rb.at(x,z);if(l)for(const s of l){if(s.r===skip)continue;const dx=x-s.x,dz=z-s.z;const di=dx*s.ax+dz*s.az,dj=(x-s.X)*s.bx+(z-s.Z)*s.bz;if(di<-.02||dj>.02)continue;const lat=dx*-s.tz+dz*s.tx;if(Math.abs(lat)>s.w)continue;const t=clamp(di/((di-dj)||1)),h=s.y+(s.y1-s.y)*t+(s.b0===undefined?0:(s.b0+(s.b1-s.b0)*t)*lat);if(h>y+up)continue;if(!best||h>best.y)best={y:h,s,lat,t}}return best},
  // 任一點上方 y0～y1 之間有別的橋面（skip 除外）
  deckIn(P,y0,y1,skip){for(const[x,z]of P){const l=this.rb.at(x,z);if(l)for(const s of l){if(s.r===skip)continue;const dx=x-s.x,dz=z-s.z,t=dx*s.tx+dz*s.tz;if(t<-.5||t>s.l+.5||Math.abs(dz*s.tx-dx*s.tz)>s.w+.6)continue;const h=s.y+(s.y1-s.y)*clamp(t/s.l);if(h>y0&&h<y1)return true}}return false},
  pip(rs,x,z){let c=false;for(const r of rs)for(let i=0,n=r.length,j=n-2;i<n;j=i,i+=2){const zi=r[i+1],zj=r[j+1];if((zi>z)!==(zj>z)&&x<(r[j]-r[i])*(z-zi)/(zj-zi)+r[i])c=!c}return c},
  walk(x,z){const k=((x-M.b[0])/M.tl|0)*1000+((z-M.b[1])/M.tl|0);const l=this.pl.get(k);if(!l)return 0;const X=x*10,Z=z*10;for(const p of l){if(X<p.x0||X>p.x1||Z<p.z0||Z>p.z1)continue;if(this.pip(p.r,X,Z))return p.h}return 0},
  tunnelHole(x,z,h){const l=this.rb.at(x,z);if(l)for(const s of l){if(!s.tu)continue;const dx=x-s.x,dz=z-s.z,t=dx*s.tx+dz*s.tz;if(t>-1&&t<s.l+1&&Math.abs(dx*-s.tz+dz*s.tx)<s.w+.5&&h<s.y+(s.y1-s.y)*clamp(t/s.l)+6.2)return true}return false},
  // 回傳 {y,nx,ny,nz,surf} surf:0 柏油 1 人行道 2 草地/泥土 3 水
  q(x,z,yh,o={}){let y=-1e3,sf=0,nx=0,ny=1,nz=0;let t=this.terr(x,z);if(!this.tunnelHole(x,z,t)&&t<yh+1.6){y=t;
      if(t<-.06&&yh>-.3&&(this.deck(x,z)||this.paved(x,z)&&!(this.rib(x,z,yh)?.y<-.02))){y=0;sf=0}/* 地形為讓出橋面而挖低，鋪面仍在地面高度；地下道引道除外 */else if(t<-1){sf=3}else if(Math.abs(t)<.06){const w=this.walk(x,z);y=w;sf=w?1:0;if(!w&&!this.onRoad(x,z))sf=2}else{sf=t>0&&t<.3&&this.paved(x,z)?0:2;const e=.8,a=this.terr(x+e,z),b=this.terr(x,z+e);nx=-(a-t)/e;nz=-(b-t)/e;const l=Math.hypot(nx,1,nz);nx/=l;ny=1/l;nz/=l}}
    for(const p of this.pave||[])if(x>p.x0&&x<p.x1&&z>p.z0&&z<p.z1&&this.pip(p.r,x,z)){const h=p.h(x,z);if(h<yh+1.6){y=h;sf=0;const e=.8,a=p.h(x+e,z),b=p.h(x,z+e);nx=-(a-h)/e;nz=-(b-h)/e;const l=Math.hypot(nx,1,nz);nx/=l;ny=1/l;nz/=l}break}
    const r=this.rib(x,z,yh);if(r&&r.y>y-.02){y=r.y;sf=0;const s=r.s,g=lerp(s.ga,s.gb,r.t);const b=s.b0===undefined?0:lerp(s.b0,s.b1,r.t),l=Math.hypot(g,b,1);nx=(b*s.tz-g*s.tx)/l;ny=1/l;nz=(-g*s.tz-b*s.tx)/l;}
    if(y<-900){if(yh>-.3&&(this.deck(x,z)||this.paved(x,z))){y=0;sf=0}/* 隧道口前 1 公尺：地形已挖開，仍是平面道路 */else{y=t;sf=Math.abs(t)<.06&&this.onRoad(x,z)?0:2}}o.ro=0;o.jn=null;o.rb=null;if(sf===0&&y>-900)y+=o.ro=this.rough(x,z,r&&r.y>y-.02?r:null,o);o.y=y;o.nx=nx;o.ny=ny;o.nz=nz;o.surf=sf;return o},
  deck(x,z){const l=NAV.sh.at(x,z);if(l)for(const s of l){if(s.y>.05||s.y1>.05||s.y<-.05||!'ABCDEF'.includes(s.e.t))continue;const dx=x-s.x,dz=z-s.z,t=dx*s.tx+dz*s.tz;if(t<-1||t>s.l+1)continue;if(Math.abs(dx*-s.tz+dz*s.tx)<s.w+.45)return true}return false},
  onRoad(x,z){const l=NAV.sh.at(x,z);if(l)for(const s of l){const dx=x-s.x,dz=z-s.z,t=dx*s.tx+dz*s.tz;if(t<-6||t>s.l+6)continue;if(Math.abs(dx*-s.tz+dz*s.tx)<s.w+5.4)return true}if(z<-1820.5&&z>-1920.5&&x>-141.2&&x<958.8)return true;return this.paved(x,z)},
  /* 匝道開口、路口的寬鋪面離中心線較遠：看實際鋪面圖形，不可當成草地 */
  paved(x,z){const T=this.rt||(this.rt=new Map(M.road.map(([i,j,p])=>[i*1000+j,p]))),X=x*10,Z=z*10,k=T.get(((x-M.b[0])/M.tl|0)*1000+((z-M.b[1])/M.tl|0));return !!k&&k.some(r=>this.pip(r,X,Z))}};
// 山路曲線細分：讓髮夾彎圓滑
function catmull(P,ix,iz,iy,st){const n=P.length/st,o=[];const g=(i,k)=>P[clamp(i,0,n-1)*st+k];const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);for(let i=0;i<n;i++){const r=[];r[ix]=g(i,ix);r[iz]=g(i,iz);r[iy]=g(i,iy);o.push(...r);if(i===n-1)break;const l=Math.hypot(g(i+1,ix)-g(i,ix),g(i+1,iz)-g(i,iz));if(l<34)continue;const m=l>45?2:1;for(let q=1;q<=m;q++){const t=q/(m+1),r2=[];for(const k of[ix,iz,iy])r2[k]=cr(g(i-1,k),g(i,k),g(i+1,k),g(i+2,k),t);o.push(...r2)}}return o}
// 導航圖
const NAV={sh:new Hash(32),N:[],E:[],adj:[],
 init(){this.N=M.nodes.map(n=>({x:n[0]/10,z:n[1]/10,y:n[2]/10}));this.adj=this.N.map(()=>[]);
  M.edges.forEach((e,i)=>{if(!e)return;if(e[2]==='M')e[7]=catmull(e[7],0,1,2,3);const p=[];for(let k=0;k<e[7].length;k+=3)p.push(e[7][k]/10,e[7][k+1]/10,e[7][k+2]/10);const s=[0];for(let k=3;k<p.length;k+=3)s.push(s.at(-1)+Math.hypot(p[k]-p[k-3],p[k+1]-p[k-2]));const o={i,sb:M.stbr?.includes(i)?1:0/* 街道上的橋：橋面類路網，但屬於平面道路 */,a:e[0],b:e[1],t:e[2],n:M.names[e[3]],ramp:e[4],ta:e[5]/10,tb:e[6]/10,p,s,L:s.at(-1),w:(e[8]?e[8]/10:RW[e[2]])/2,m:(e[9]!=null?e[9]/10:RM[e[2]]||0)/2,one:ONEW(e[2])||!!e[10]||!!(e[12]&&!DMS[e[12]].bi),ow:!!e[10],ln:e[11]||0,dm:DMS[e[12]]||null,lb:M.lbend?.[i]||null};
   if(o.L<.5)return;this.E.push(o);o.k=this.E.length-1;this.adj[o.a].push({e:o,to:o.b,d:1});if(!o.one)this.adj[o.b].push({e:o,to:o.a,d:-1});
   for(let k=0;k<s.length-1;k++){const x=p[k*3],z=p[k*3+1],X=p[k*3+3],Z=p[k*3+4],l=s[k+1]-s[k];if(l<.01)continue;const w=o.w+1;this.sh.add(Math.min(x,X)-w,Math.min(z,Z)-w,Math.max(x,X)+w,Math.max(z,Z)+w,{x,z,y:p[k*3+2],y1:p[k*3+5],tx:(X-x)/l,tz:(Z-z)/l,l,w:o.w,e:o,s0:s[k]})}});this.trim()},
 // 小路端點伸進大路車道時，裁到大路邊緣（路面、標線、車流共用 ta／tb）
 trim(){const RK={A:4,B:5,D:4,C:3,E:2,F:1},q={};this.cut=0;const over=(e,x,z,y)=>{const l=this.sh.at(x,z);let m=0;if(l)for(const h of l){const o=h.e;if(o===e||!(RK[o.t]>RK[e.t]||RK[o.t]===RK[e.t]&&RK[e.t]>2&&o.i>e.i&&o.a!==e.a&&o.a!==e.b&&o.b!==e.a&&o.b!==e.b)||Math.abs(h.y-y)>1)continue;const dx=x-h.x,dz=z-h.z,t=dx*h.tx+dz*h.tz;if(t<-.3||t>h.l+.3)continue;m=Math.max(m,o.w-Math.abs(dx*-h.tz+dz*h.tx))}return m};
  for(const e of this.E){if(!RK[e.t])continue;for(const k of[0,1]){const t0=k?e.tb:e.ta,P=s=>this.at(e,k?e.L-s:s,q);let p=P(t0+.05);if(over(e,p.x,p.z,p.y)<1.2)continue;let s=t0;const mx=Math.min(e.L*.9,60);while(s<mx){p=P(s);if(over(e,p.x,p.z,p.y)<=0)break;s+=.5}if(k)e.tb=Math.max(e.tb,s);else e.ta=Math.max(e.ta,s);this.cut++}}},
 at(o,s,q={}){s=clamp(s,0,o.L);let k=0;const S=o.s;let a=0,b=S.length-1;while(b-a>1){const m=a+b>>1;S[m]<=s?a=m:b=m}k=a;const l=S[k+1]-S[k]||1,t=(s-S[k])/l,p=o.p;q.x=lerp(p[k*3],p[k*3+3],t);q.z=lerp(p[k*3+1],p[k*3+4],t);q.y=lerp(p[k*3+2],p[k*3+5],t);q.tx=(p[k*3+3]-p[k*3])/l;q.tz=(p[k*3+4]-p[k*3+1])/l;return q},
 nearest(x,z,y,flt,R=60){let b=null,bd=R;const L=[];this.sh.near(x,z,R,L);for(const s of L){if(flt&&!flt(s.e))continue;const dx=x-s.x,dz=z-s.z,t=clamp(dx*s.tx+dz*s.tz,0,s.l);const px=s.x+s.tx*t,pz=s.z+s.tz*t,h=s.y+(s.y1-s.y)*t/s.l;const d=Math.hypot(x-px,z-pz)+(y==null?0:Math.abs(h-y)*4);if(d<bd){bd=d;b={e:s.e,s:s.s0+t,d,x:px,z:pz,y:h,lat:dx*-s.tz+dz*s.tx,tx:s.tx,tz:s.tz}}}return b},
 path(ax,az,bx,bz,o={}){const f=o.flt||(()=>true);const A=this.nearest(ax,az,o.ay??null,f,400),B=this.nearest(bx,bz,o.by??null,f,400);if(!A||!B)return null;
  const n=this.N.length,g=new Float64Array(n).fill(1e18),pr=new Array(n),H=[];const push=(d,v)=>{H.push([d,v]);let i=H.length-1;while(i>0){const p=i-1>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}};const pop=()=>{const r=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){let c=i*2+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[i][0]<=H[c][0])break;[H[i],H[c]]=[H[c],H[i]];i=c}}return r};
  const cost=e=>e.L*({A:1,B:1,D:1.02,C:1.1,E:1.7,F:2.6,M:1.15,K:.72,J:.7,R:.8,Q:.9,T:1}[e.t]||1)*(o.w?.(e)??1);const h=v=>Math.hypot(this.N[v].x-bx,this.N[v].z-bz)*.72;
  const sd=(v,d,dir)=>{if(d<g[v]){g[v]=d;pr[v]={e:A.e,dir,from:-1};push(d+h(v),v)}};sd(A.e.b,cost(A.e)*(1-A.s/A.e.L),1);if(!A.e.one)sd(A.e.a,cost(A.e)*A.s/A.e.L,-1);
  let end=-1,bd=1e18;while(H.length){const[f0,v]=pop();if(f0-h(v)>g[v]+1e-6)continue;if(f0>bd)break;for(const q of this.adj[v]){if(q.e===B.e){const d=g[v]+cost(q.e)*(q.d>0?B.s/B.e.L:1-B.s/B.e.L);if(d<bd){bd=d;end=v}}if(!f(q.e))continue;const d=g[v]+cost(q.e);if(d<g[q.to]-1e-9){g[q.to]=d;pr[q.to]={e:q.e,dir:q.d,from:v};push(d+h(q.to),q.to)}}}
  const pts=[];const addE=(e,d,s0,s1)=>{const st=Math.max(1,Math.ceil(Math.abs(s1-s0)/9));for(let i=0;i<=st;i++){const q=this.at(e,lerp(s0,s1,i/st));const l=pts.at(-1);if(!l||Math.hypot(l.x-q.x,l.z-q.z)>2)pts.push({x:q.x,z:q.z,y:q.y,e})}};
  if(A.e===B.e&&(end<0||Math.abs(A.s-B.s)<bd)){addE(A.e,1,A.s,B.s);return pts}if(end<0)return null;
  const ch=[];let v=end;while(v>=0){ch.push([pr[v],v]);v=pr[v].from}ch.reverse();ch.forEach(([p,v],i)=>{const e=p.e;if(i===0)addE(e,p.dir,A.s,p.dir>0?e.L:0);else addE(e,p.dir,p.dir>0?0:e.L,p.dir>0?e.L:0)});
  if(B.e.a===end)addE(B.e,1,0,B.s);else addE(B.e,-1,B.e.L,B.s);return pts}};
// 佔用表：落地／懸掛物件擺放前先查，避免模型互相穿插（tools/check_overlap.mjs 以實際三角形複查）
const satPen=(A,B)=>{let m=1e9;for(let w=0;w<2;w++){const P=w?B:A,Q=w?A:B;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];let nx=b[1]-a[1],nz=a[0]-b[0];const l=Math.sqrt(nx*nx+nz*nz);if(l<1e-6)continue;nx/=l;nz/=l;let p0=1e9,p1=-1e9,q0=1e9,q1=-1e9;for(let j=0;j<P.length;j++){const v=P[j],d=v[0]*nx+v[1]*nz;if(d<p0)p0=d;if(d>p1)p1=d}for(let j=0;j<Q.length;j++){const v=Q[j],d=v[0]*nx+v[1]*nz;if(d<q0)q0=d;if(d>q1)q1=d}const o=Math.min(p1,q1)-Math.max(p0,q0);if(o<m){m=o;if(m<=0)return m}}}return m};
const OCC={h:new Hash(10),bb(P){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<P.length;i++){const x=P[i][0],z=P[i][1];if(x<a)a=x;if(x>c)c=x;if(z<b)b=z;if(z>d)d=z}return[a,b,c,d]},
  // 種類字元→位元（a-z→0..25，其餘大寫→26+），查詢字串的遮罩有快取
  bit:k=>{const c=k.charCodeAt(0);return 1<<(c>=97?c-97:26+c%6)},ms:new Map(),mask(ks){let m=this.ms.get(ks);if(m===undefined){m=0;for(const k of ks)m|=this.bit(k);this.ms.set(ks,m)}return m},
  put(P,y0,y1,k){const b=this.bb(P),o={P,y0,y1,k,b,m:this.bit(k)};this.h.add(b[0],b[1],b[2],b[3],o);return o},
  // ks：要比對的種類字串；m：容許穿透深度
  hit(P,y0,y1,ks,m=.02,not){const b=this.bb(P),b0=b[0],b1=b[1],b2=b[2],b3=b[3],s=this.h.s,mk=ks?this.mask(ks):-1,i1=Math.floor(b2/s)+2048,j0=Math.floor(b1/s)+2048,j1=Math.floor(b3/s)+2048;for(let i=Math.floor(b0/s)+2048;i<=i1;i++)for(let j=j0;j<=j1;j++){const l=this.h.m.get(i*8192+j);if(l)for(let q=0,n=l.length;q<n;q++){const o=l[q];if(!(o.m&mk)||o===not||o.y1<=y0||o.y0>=y1)continue;const c=o.b;if(c[0]>=b2||c[2]<=b0||c[1]>=b3||c[3]<=b1)continue;if(satPen(P,o.P)>m)return o}}return null},
  C8:[0,1,2,3,4,5,6,7].map(i=>[Math.sin(i*PI/4),Math.cos(i*PI/4)]),circ(x,z,r){const o=new Array(8),C=this.C8;for(let i=0;i<8;i++){const c=C[i];o[i]=[x+c[0]*r*1.05,z+c[1]*r*1.05]}return o},
  rect(x,z,a,x0,x1,z0,z1){const c=Math.cos(a),s=Math.sin(a);return[[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(([u,v])=>[x+u*c+v*s,z-u*s+v*c])}};
// 地點定位：換地圖後座標會整批改變，共用程式不可寫死路口座標或分區範圍（docs/map-anchors.md）。
// 路口用路名找，分區由建物標記 b[10] 推算（1 信義商辦區、2 內湖科技園區）；找不到就報錯並回傳 null，不可退回預設座標
const PLACE={bad:[],crop:0,J:null,Z:null,miss(s){this.bad.push(s);if(!this.crop)console.error('地點對不到：'+s);return null},
  // 兩條路的路口；分隔道路有多個節點時取接最多路段的
  jn(a,b){if(!this.J){this.J=new Map();for(const e of NAV.E)for(const v of[e.a,e.b]){let q=this.J.get(v);if(!q)this.J.set(v,q=[]);q.push(e.n)}}let r=null,k=0;for(const[v,l]of this.J)if(l.length>k&&l.includes(a)&&l.includes(b)){k=l.length;r=v}return r===null?this.miss(a+'×'+b):{v:r,x:NAV.N[r].x,z:NAV.N[r].z}},
  // 由數個路口圍出的範圍，回傳判斷函式
  box(L,m=0){const P=L.map(q=>this.jn(...q)).filter(Boolean);if(P.length<L.length)return()=>false;const X=P.map(p=>p.x),Z=P.map(p=>p.z),a=Math.min(...X)-m,b=Math.max(...X)+m,c=Math.min(...Z)-m,d=Math.max(...Z)+m;return(x,z)=>x>a&&x<b&&z>c&&z<d},
  // 所在分區：標記建物的範圍（各邊去掉 1% 離群）；0＝一般市區
  zn(x,z){if(!this.Z){this.Z=[1,2].map(k=>{const X=[],Z=[];for(const b of M.bld)if(b[10]===k){const c=b[6],n=c.length/2;let p=0,q=0;for(let i=0;i<c.length;i+=2){p+=c[i];q+=c[i+1]}X.push(p/n/10);Z.push(q/n/10)}if(!X.length){this.miss('分區 '+k);return null}X.sort((a,b)=>a-b);Z.sort((a,b)=>a-b);const i=X.length*.01|0,j=X.length-1-i;return[X[i],X[j],Z[i],Z[j]]})}for(let i=0;i<2;i++){const q=this.Z[i];if(q&&x>q[0]&&x<q[1]&&z>q[2]&&z<q[3])return i+1}return 0}};
// 分隔島多邊形（不依賴人行道索引，任何階段都可查）
const inMed=(()=>{let H=null;return(x,z)=>{if(!H){H=new Hash(32);for(const[,rs]of M.med){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const q of rs)for(let i=0;i<q.length;i+=2){a=Math.min(a,q[i]);c=Math.max(c,q[i]);b=Math.min(b,q[i+1]);d=Math.max(d,q[i+1])}H.add(a/10,b/10,c/10,d/10,rs)}}const l=H.at(x,z);if(l)for(const rs of l)if(GND.pip(rs,x*10,z*10))return true;return false}})();
const medPad=(x,z,r)=>inMed(x,z)&&inMed(x+r,z)&&inMed(x-r,z)&&inMed(x,z+r)&&inMed(x,z-r);
// 平面車道（扣掉人行道與分隔島）；m 為向外加寬
const onLane=(x,z,m=0)=>{const l=NAV.sh.at(x,z);if(l)for(const s of l){if(!'ABCDEF'.includes(s.e.t)||Math.abs(s.y)>1.2)continue;const dx=x-s.x,dz=z-s.z,t=dx*s.tx+dz*s.tz;const la=Math.abs(dz*s.tx-dx*s.tz);if(la>s.w+m||t<-.06*la||t>s.l+.06*la)continue;if(GND.walk(x,z)<.05&&!inMed(x,z))return true}return false};
const laneHit=(P,m=0)=>{for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.2));for(let k=0;k<n;k++)if(onLane(lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n),m))return true}return false};
// 路邊機車：車身若超出路緣就往人行道側推
function tuckScooters(){const s=M.scoot;for(let i=0;i<s.length;i+=3){let x=s[i]/10,z=s[i+1]/10;const a=-s[i+2]/1000+PI/2,c=Math.cos(a),n=Math.sin(a);for(let k=0;k<2;k++){const l=NAV.sh.at(x,z);let b=null;if(l)for(const g of l){if(!'ABCDEF'.includes(g.e.t)||Math.abs(g.y)>1.2)continue;const dx=x-g.x,dz=z-g.z,t=dx*g.tx+dz*g.tz;if(t<-.5||t>g.l+.5)continue;const la=-dx*g.tz+dz*g.tx,sd=la>0?1:-1,nx=-g.tz*sd,nz=g.tx*sd,ex=Math.abs(nx*c-nz*n)*.32+Math.abs(nx*n+nz*c)*.92,o=g.w+.04-(Math.abs(la)-ex);if(o>.02&&o<1.6&&(!b||o>b.o))b={o,nx,nz}}if(!b)break;x+=b.nx*b.o;z+=b.nz*b.o}s[i]=x*10;s[i+1]=z*10}}
// ── 幾何累加器
// 法線一律存成 4 分量 int8：3 分量 8/16 位元格式在 D3D 沒有對應，會退回 CPU 逐頂點轉換
function nrm4(a){const n=a.length/3,o=new Int8Array(n*4);for(let i=0,j=0,k=0;i<n;i++,j+=3,k+=4){o[k]=(a[j]*127+128.5|0)-128;o[k+1]=(a[j+1]*127+128.5|0)-128;o[k+2]=(a[j+2]*127+128.5|0)-128}return new T.BufferAttribute(o,4,true)}
// 包圍盒／球直接掃陣列：three 內建版逐點建 Vector3，千萬頂點時佔載入時間近半
{const P=T.BufferGeometry.prototype,ob=P.computeBoundingBox,os=P.computeBoundingSphere;const ok=g=>{const p=g.attributes.position;return p&&!p.isInterleavedBufferAttribute&&p.itemSize===3&&p.array instanceof Float32Array&&!g.morphAttributes.position?.length&&p.count?p:null};
P.computeBoundingBox=function(){const p=ok(this);if(!p)return ob.call(this);const A=p.array,n=p.count*3;let a=Infinity,b=a,c=a,d=-a,e=-a,f=-a;for(let i=0;i<n;i+=3){const x=A[i],y=A[i+1],z=A[i+2];if(x<a)a=x;if(x>d)d=x;if(y<b)b=y;if(y>e)e=y;if(z<c)c=z;if(z>f)f=z}(this.boundingBox??=new T.Box3).min.set(a,b,c);this.boundingBox.max.set(d,e,f)};
P.computeBoundingSphere=function(){const p=ok(this);if(!p)return os.call(this);const h=this.boundingBox;if(!h)this.computeBoundingBox();const B=this.boundingBox;const X=(B.min.x+B.max.x)/2,Y=(B.min.y+B.max.y)/2,Z=(B.min.z+B.max.z)/2;const A=p.array,n=p.count*3;let r=0;for(let i=0;i<n;i+=3){const x=A[i]-X,y=A[i+1]-Y,z=A[i+2]-Z,q=x*x+y*y+z*z;if(q>r)r=q}const s=this.boundingSphere??=new T.Sphere;s.center.set(X,Y,Z);s.radius=Math.sqrt(r)}}
class IxBuf{constructor(){this.a=new Uint32Array(192);this.length=0}
  push(...v){let n=this.length;if(n+v.length>this.a.length){const b=new Uint32Array(Math.max(this.a.length*2,n+v.length));b.set(this.a);this.a=b}for(let i=0;i<v.length;i++)this.a[n++]=v[i];return this.length=n}}
class GB{constructor(at){this.at=at;this.K=Object.keys(at);this.cap=64;this.d={};for(const k of this.K)this.d[k]=new Float32Array(64*at[k]);this.ix=new IxBuf;this.n=0}
  v(o){const n=this.n,K=this.K;if(n===this.cap){this.cap*=2;for(const k of K){const b=new Float32Array(this.cap*this.at[k]);b.set(this.d[k]);this.d[k]=b}}for(let i=0;i<K.length;i++){const k=K[i],z=this.at[k],s=o[k],a=this.d[k],q=n*z;for(let j=0;j<z;j++)a[q+j]=s[j]}return this.n++}
  quad(a,b,c,d){this.ix.push(a,b,c,a,c,d)}
  build(){const g=new T.BufferGeometry();for(const k of this.K){const s=this.at[k],a=this.d[k];g.setAttribute(k,k==='normal'?nrm4(a.subarray(0,this.n*s)):new T.BufferAttribute(a.slice(0,this.n*s),s))}const I=this.ix.a,m=this.ix.length;g.setIndex(new T.BufferAttribute(this.n>65535?I.slice(0,m):Uint16Array.from(I.subarray(0,m)),1));g.computeBoundingBox();g.computeBoundingSphere();return g}}
// 分塊幾何依大磚塊合併，壓低 draw call
function batch(gs,m,o={}){const t=o.tile||1100,B=new Map();for(const g of gs){if(!g||!g.index||!g.index.count)continue;g.computeBoundingSphere();const c=g.boundingSphere.center,k=Math.floor(c.x/t)+','+Math.floor(c.z/t);let l=B.get(k);if(!l)B.set(k,l=[]);l.push(g)}
  return[...B.values()].map(l=>{const g=l.length>1?T.mergeGeometries(l):l[0];if(l.length>1)l.forEach(q=>q.dispose());g.computeBoundingSphere();return addMesh(g,m,o)})}
const addMesh=(g,m,o={})=>{const x=new T.Mesh(g,m);x.castShadow=!!o.cast;x.receiveShadow=o.recv!==false;x.matrixAutoUpdate=false;if(o.ro)x.renderOrder=o.ro;(o.p||GL.scene).add(x);return x};
// ── 地面系列材質
const WETF=`
uniform sampler2D tD,tN;
float gPud,gWet,gWa;
vec3 sq(vec3 c){return c*c;}
void wetness(vec3 p,float up){vec2 u=wUv(p);float hm=texture2D(uHm,u).r;float open=1.-smoothstep(2.2,3.2,hm-p.y);float n=texture2D(uNoise,p.xz*.017).r*.6+texture2D(uNoise,p.zx*.071+.3).g*.4;gWet=uWet*open*up;gPud=smoothstep(.70-.13*uWet,.79-.12*uWet,n)*gWet;gWa=gWet*(.10+.62*gPud);}
`;
const WET_ROUGH=`roughnessFactor=mix(roughnessFactor,mix(.52,.12,gPud),gWet);`;
const WET_LP=`reflectedLight.indirectSpecular*=1.-gWa*uRefl;`;
const WET_OUT=`if(gWa*uRefl>.03)gl_FragColor.a=.62-.6*gWa;`;
const RIP=`{float rn=uRain*gWet;if(rn>.01){vec2 rp=vWP.xz*2.6;vec2 ri=floor(rp),rf=fract(rp)-.5;float rh=h21(ri);float rt=fract(uTime*1.7+rh*9.);vec2 rc=rf-(vec2(h21(ri+7.),h21(ri+3.))-.5)*.5;float rl=length(rc);float rw=sin((rl-rt*.42)*46.)*smoothstep(.09,.0,abs(rl-rt*.42))*(1.-rt);normal=normalize(normal+(viewMatrix*vec4(rc.x/rl*rw*.5*rn,0.,rc.y/rl*rw*.5*rn,0.)).xyz);}}`;
function gMat(kind,o={}){const t={road:['asphalt',5.2],walk:['walk',2.6],brick:['brick',2.2],conc:['conc',5]}[kind];
  const col={road:`vec2 gu=vWP.xz/5.2;vec3 a=texture2D(tD,gu).rgb;vec3 a2=texture2D(tD,gu.yx*.23+.4).rgb;float mac=texture2D(uNoise,vWP.xz*.006).r;float pt=smoothstep(.57,.6,texture2D(uNoise,vWP.xz*.013+.7).g);diffuseColor.rgb=mix(a,a2,.35)*mix(.78,1.12,mac)*mix(1.,.72,pt)*${o.dark||'.92'};`,
   walk:`bool sf=abs(normalize(cross(dFdx(vWP),dFdy(vWP))).y)<.5;vec2 gu=sf?vec2((vWP.x+vWP.z)*.21,vWP.y*.3+.1):vWP.xz/2.6;vec3 a=texture2D(tD,gu).rgb;if(sf)a=vec3(.40,.39,.37)*(.75+.5*dot(a,vec3(.33)))*(.62+.38*smoothstep(.0,.02,abs(fract((vWP.x+vWP.z)*1.1)-.5)));float zn=step(.52,texture2D(uNoise,floor(vWP.xz/64.)*.37+.1).r);if(!sf)a=mix(a,vec3(dot(a,vec3(.33)))*vec3(1.25,.82,.68),zn*.55);diffuseColor.rgb=a*mix(.85,1.15,texture2D(uNoise,vWP.xz*.02).g)*1.1;`,
   conc:`bool sf=abs(gN.y)<.6;vec2 gu=(sf?vec2(abs(gN.x)>abs(gN.z)?vWP.z:vWP.x,vWP.y):vWP.xz)/5.;vec3 a=texture2D(tD,gu).rgb;diffuseColor.rgb=diffuse*a*2.75*mix(.80,1.12,texture2D(uNoise,gu*.17).r)*mix(vec3(1.),vec3(.92,.95,.90),texture2D(uNoise,gu*.06+.3).g*.7);`}[kind];
  const m=new T.MeshStandardMaterial({color:o.color||0xffffff,roughness:.9,metalness:0,side:o.side||T.FrontSide});if(o.po){m.polygonOffset=true;m.polygonOffsetFactor=o.po;m.polygonOffsetUnits=o.po*4}
  return patch(m,{key:'g'+kind+(o.dark||'')+(o.base||''),base:o.base,u:{tD:{value:TX[t[0]+'D']},tN:{value:TX[t[0]+'N']}},fp:WETF,
   map:`vec3 gN=normalize(cross(dFdx(vWP),dFdy(vWP)));float up=smoothstep(.55,.8,abs(gN.y));${col}wetness(vWP,up);diffuseColor.rgb*=mix(1.,.56,gWet*(.6+.4*gPud));`,
   rough:`vec4 gn=texture2D(tN,gu);roughnessFactor=clamp(gn.b*1.02,.2,1.);`+WET_ROUGH,
   norm:kind==='conc'?`{vec2 b=gn.rg*2.-1.;vec3 tw=normalize(vec3(gN.z,0.,-gN.x)+1e-5);vec3 nw=mix(tw*b.x+vec3(0.,b.y,0.),vec3(b.x,0.,-b.y),up)*.8;normal=normalize(normal+(viewMatrix*vec4(nw,0.)).xyz);}`:`{vec2 b=(gn.rg*2.-1.)*(1.-gPud)*.75;normal=normalize(normal+(viewMatrix*vec4(b.x*up,0.,-b.y*up,0.)).xyz);}`+RIP,lp:WET_LP,out:WET_OUT})}
// ── 立面
// 店面識別：GLSL 與 JS 用同一個整數雜湊（店內圖層、招牌編號、是否營業）
const hU=n=>{n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return (n^(n>>>16))>>>0};
function shopId(k,i,cl,mod){const h=hU(k*64+i),c=h&15,r=h>>>4&15;let lay=c,sid=c*4+(h>>>12&3),lit=1;if(mod){if(r<11){lay=18+(r&1);sid=-1}}else if(cl<3&&r<10){lay=r<5?16:17;sid=-1;lit=0}if(sid>=0){if((h>>>8&7)===0){lay=4;lit=0}else if(lay===4)lay=10}return[lay,sid,lit,h]}
const FACP=`
precision highp sampler2DArray;uniform sampler2DArray tFA,tFB,tFC,tFD,tShop;uniform sampler2D tSH;uniform vec2 uMod;varying vec4 vU;flat varying vec4 vB;flat varying vec2 vLH;varying vec3 vNw;
vec3 lin(vec3 c){return c*(c*(c*.305306011+.682171111)+.012522878);}
uint hU(uint n){n=(n^(n>>16))*0x45d9f3bu;n=(n^(n>>16))*0x45d9f3bu;return n^(n>>16);}
vec3 shopId(float sd,float i,float cl,float mo){uint h=hU(uint(sd*4096.+.5)*64u+uint(max(i,0.)));float c=float(h&15u),lay=c,sid=c*4.+float((h>>12)&3u),lit=1.;uint r=(h>>4)&15u;if(mo>.5){if(r<11u){lay=18.+float(r&1u);sid=-1.;}}else if(cl<2.5&&r<10u){lay=r<5u?16.:17.;sid=-1.;lit=0.;}if(sid>=0.){if(((h>>8)&7u)==0u){lay=4.;lit=0.;}else if(lay==4.)lay=10.;}return vec3(lay,sid,lit);}
vec3 gEm;float gRo,gMe;vec3 gNo;
`;
const FACM=`
{ float st=floor(vB.x+.5),sd=vB.y,cl=floor(vB.z+.01),bs=fract(vB.z+.01)*1.9,fh=vB.w;vec3 N=normalize(vNw),Tn=vec3(N.z,0.,-N.x);vec3 V=vWP-cameraPosition;float ds=length(V);V/=ds;vec3 d=vec3(dot(V,Tn),V.y,max(-dot(V,N),.02));
  float u=vU.x,v=vU.y,L=vLH.x,H=vLH.y;gEm=vec3(0.);gRo=.85;gMe=0.;gNo=N;float px=ds*.0011/max(d.z,.15);float cu=step(5.5,st)*step(st,7.5)+step(14.5,st),mo=min(1.,cu+step(8.5,st)*step(st,9.5)+step(4.5,st)*step(st,5.5));
  float gf=cl>1.5&&cl<4.?4.25:0.;vec3 col;float night=uNight,on=night;
  vec3 tint=vec3(.84)+.30*vec3(fract(bs*3.1),fract(bs*3.1)*.6+fract(bs*5.3)*.4,fract(bs*3.1)*.4+fract(bs*7.7)*.6);
  if(cl>8.5){col=lin(textureLod(tFA,vec3(.5,.5,11.),6.).rgb);gRo=.95;}
  else if(v<gf){float nc=max(1.,floor(L/4.+.3503)),cw=L/nc,i=clamp(floor(u/cw),0.,nc-1.),fu=u-i*cw;vec3 id=shopId(sd,i,cl,mo);
   vec3 pier=mo>.5?vec3(.20,.19,.18):lin(textureLod(tFA,vec3(u/14.,(2.45+mod(v,.33))/12.8,st),max(0.,log2(px*73.))).rgb)*tint*.95;
   if(v>3.32){vec2 s=vec2(fu/cw,(v-3.36)/.84);if(s.y<0.||s.y>1.||fu<.06||fu>cw-.06||id.y<0.){col=mo>.5?vec3(.24,.23,.22):pier*(.8+.2*step(.06,abs(v-3.36)));}
     else{vec2 o=vec2(mod(id.y,4.),15.-floor(id.y/4.));vec3 c=textureLod(tSH,(o+clamp(s,.012,.988))/vec2(4.,16.),max(0.,log2(px*256.))).rgb;col=c*.72;gRo=.35;gEm=c*on*(id.z<.5?.2:1.5);}}
   else if(fu<.24||fu>cw-.24){col=pier;gRo=.55;if(id.y>=0.&&fu<.24&&v>1.3&&v<2.3&&mo<.5){vec2 o=vec2(mod(id.y+7.,16.),floor(mod(id.y,64.)/16.));col=mix(col,vec3(.6),.0);}}
   else{float D=id.x>15.5&&id.x<17.5?.55:cl>2.5?2.7:1.1;float t=D/d.z;vec2 p=vec2(u+d.x*t,v+d.y*t);float z=D;
     float lt=id.z;
     if(p.y>3.32){t=(3.32-v)/d.y;p=vec2(u+d.x*t,3.32);z=t*d.z;float tb=smoothstep(.16,.1,abs(z-D*.5))*step(.25,fract(p.x/cw))*step(fract(p.x/cw),.75);col=vec3(.55,.54,.5)*(.55+.45*(1.-z/D));gEm=vec3(1.,.96,.88)*(tb*2.4+.10)*on*lt;gRo=.8;}
     else if(p.y<0.){t=-v/d.y;p=vec2(u+d.x*t,0.);z=t*d.z;vec2 q=p.xx*0.+vec2(p.x,z)*2.5;vec2 qf=fract(q);col=mix(vec3(.30,.22,.18),vec3(.40,.39,.37),step(.5,fract(bs*11.)))*(.82+.3*h21(floor(q)))*(.7+.3*step(.035,min(qf.x,qf.y)))*(1.-.55*z/D);gEm=col*vec3(1.,.93,.8)*.5*on*lt*(.4+z/D);gRo=.35;}
     else{float j=clamp(floor(p.x/cw),0.,nc-1.);vec3 jd=shopId(sd,j,cl,mo);vec2 sv=clamp(vec2((p.x-j*cw)/cw,p.y/3.32),.004,.996);
      vec3 k=lin(textureLod(tShop,vec3(sv,jd.x),max(0.,log2(px*256.))).rgb);if(j!=i)k*=.8;float dk=mix(.40,.75,smoothstep(2.6,0.,z));float gl=(jd.x==0.||jd.x==3.||jd.x==6.||jd.x==7.||jd.x==9.||jd.x==10.||jd.x>17.5||(jd.x>11.5&&jd.x<13.5))?1.:0.;
      if(jd.z<.5||jd.x==4.){col=k*dk*1.25;gRo=.5;gEm=k*.10*night;}else{col=k*.22*dk;gRo=mix(.55,.09,gl);gEm=k*mix(.42,1.45,night)*(.85+.3*fract(sd*37.+j*.37));}}
     col*=mix(1.,.62,smoothstep(0.,D,z)*.8);}
  }else{
   float bw=cu>.5||st==11.?4.4:3.5;float nb=max(1.,floor(L/bw+.5));vec2 dv=vec2(4.,cu>.5?12.:4.);vec2 q=vec2(u/L*nb,(v-gf)/fh);vec2 g=(q+floor(fract(sd*vec2(17.3,5.7))*4.))/dv;vec2 gx=dFdx(g),gy=dFdy(g);
   float top=step(H-1.,v);float nr=1.-smoothstep(uMod.x,uMod.y,ds);
   if(top>.5&&cu<.5){vec2 pr=st==4.?vec2(.84,.96):st==5.?vec2(.05,.22):st==8.?vec2(.01,.09):st==9.?vec2(.87,.97):st==10.?vec2(.05,.18):st==12.?vec2(.83,.95):st==11.?vec2(.7,.95):vec2(.766,.868);float cx=st==3.||st==4.?floor(q.x*.5)*2.+1.+fract(q.x):q.x;g=vec2(cx,mix(pr.x,pr.y,fract((v-H)/(fh*(pr.y-pr.x)))))/4.;nr=1.;}
   else if(nr>.01&&cu<.5){vec2 g0=g,mv=vec2(d.x*nb/L,d.y/fh)/d.z/dv*.80*nr;float NP=floor(mix(26.,10.,d.z)),pz=1.,ph=1.,cz2=1.,hh=0.;for(float i=0.;i<=NP;i+=1.){cz2=1.-i/NP;hh=min(1.,textureGrad(tFB,vec3(g0+mv*(1.-cz2),st),gx,gy).a*1.125);if(cz2<=hh)break;pz=cz2;ph=hh;}
     if(cz2<.999){float lo=pz,hi=cz2;for(int k=0;k<5;k++){float m=(lo+hi)*.5;if(min(1.,textureGrad(tFB,vec3(g0+mv*(1.-m),st),gx,gy).a*1.125)>=m)hi=m;else lo=m;}cz2=hi;}g=g0+mv*(1.-cz2);}
   vec4 a,b;if(nr>.99||cu>.5){a=textureGrad(tFA,vec3(g,st),gx,gy);b=textureGrad(tFB,vec3(g,st),gx,gy);}else{a=textureGrad(tFC,vec3(g,st),gx,gy);b=textureGrad(tFD,vec3(g,st),gx,gy);if(nr>.01){a=mix(a,textureGrad(tFA,vec3(g,st),gx,gy),nr);b=mix(b,textureGrad(tFB,vec3(g,st),gx,gy),nr);}}
   if(top>.5){a.a=0.;}
   col=lin(a.rgb)*mix(mix(tint,vec3(1.),a.a*.7),vec3(1.),cu*.5);
   float wl=0.,wr=.8;vec2 wn=vec2(0.);
   if(st==11.||st==12.){wl=top>.5?1.:smoothstep(.62,.72,b.b);float ff=fract(bs*17.31+.13),pk=fract(bs*41.7);if(H>24.&&ff>=.74&&ff<.88)ff=.3;float od=smoothstep(40.,16.,H);float lm=clamp(dot(lin(a.rgb),vec3(.3,.6,.1))/.335,.6,1.3);vec3 w;
    float n1=texture2D(uNoise,vec2(u*.021+sd,v*.017+bs)).r,n2=texture2D(uNoise,vec2(u*.13+sd*3.,v*.11)).g,sk=texture2D(uNoise,vec2(u*.30+sd*7.,v*.006+n1*.05)).b;
    if(ff<.42){ // 二丁掛磁磚，局部剝落露出打底
     vec3 p0=pk<.22?vec3(.60,.56,.47):pk<.42?vec3(.63,.63,.60):pk<.55?vec3(.43,.31,.24):pk<.70?vec3(.52,.43,.31):pk<.85?vec3(.38,.42,.42):vec3(.53,.45,.41);
     vec2 ts=vec2(.235,.068),tu=vec2(u,v)/ts;tu.x+=.5*mod(floor(tu.y),2.);vec2 fw=max(vec2(px)/ts,1e-4)*1.3,tf=abs(fract(tu)-.5),gw=vec2(.480,.435);vec2 e=smoothstep(gw-fw,gw+fw*.5,tf);float gr=mix(.17,max(e.x,e.y),1.-smoothstep(.22,.6,fw.y));
     w=p0*mix(1.,.84+.32*h21(floor(tu)),1.-smoothstep(.15,.8,fw.x));w=mix(w,vec3(.38,.37,.35),gr*.6);w=mix(w,vec3(.34,.33,.31)*lm,smoothstep(.0,.012,n2*.6+n1*.4+(h21(floor(tu*.5))-.5)*.02-mix(.75,.665,od)));wr=.40;}
    else if(ff<.74){ // 粉刷牆：樓層分割縫、補漆
     vec3 p0=pk<.2?vec3(.64,.58,.44):pk<.36?vec3(.45,.55,.46):pk<.52?vec3(.45,.53,.59):pk<.70?vec3(.66,.66,.62):pk<.86?vec3(.59,.49,.44):vec3(.60,.50,.32);
     w=p0*(.90+.20*n2);w=mix(w,mix(vec3(dot(w,vec3(.33))),w,.5)*.82,smoothstep(.56,.59,n1));float fj=abs(fract((v-gf)/fh+.5)-.5)*fh;w*=1.-.30*(1.-smoothstep(.012,.022+px*1.5,fj))*(1.-smoothstep(.05,.25,px));wr=.88;}
    else if(ff<.88){ // 鐵皮包覆牆
     vec3 p0=pk<.30?vec3(.075,.21,.15):pk<.52?vec3(.10,.22,.36):pk<.78?vec3(.55,.52,.43):vec3(.42,.44,.45);float fd=1.-smoothstep(.12,.42,px/.19),a0=u/.19*6.2832;wn.x=cos(a0)*.55*fd;w=p0*(.94-.09*sin(a0)*fd)*(.86+.28*n2);
     float pl=abs(fract(v/2.44+sd)-.5)*2.44;w*=1.-.40*(1.-smoothstep(.010,.02+px*1.5,pl))*(1.-smoothstep(.06,.3,px));w=mix(w,vec3(.20,.095,.045),.75*smoothstep(.565,.66,sk*.65+n2*.35));wr=.46;}
    else w=lin(a.rgb)*tint;
    w*=1.-.46*smoothstep(.50,.68,sk)*(.35+.65*smoothstep(7.,0.,H-v))*(ff<.42?.65:1.);w*=mix(1.,lm,ff<.88?.5:0.);col=mix(col,w,wl);}
   col*=mix(.74,1.,smoothstep(0.,3.5,v))*mix(.90,1.06,texture2D(uNoise,vec2(u*.013+sd,v*.02)).r);
   float win=smoothstep(.35,.65,a.a);gRo=mix(mix(b.b,wr,wl),.06,win);gMe=win*(cu>.5?.78:.10);vec2 nn=(b.rg*2.-1.)*(1.-.9*win)+wn*wl;gNo=normalize(N+Tn*nn.x+vec3(0.,1.,0.)*nn.y);
   if(win>.1&&night>.001){vec2 id=floor(g*vec2(4.,dv.y));float r=h21(id+sd*113.),r2=h21(id.yx*1.7+sd*51.);float oc=mo>.5?.42:.46;float lit=step(r,oc*(.5+1.*fract(bs*23.)))*night;
     vec3 wc=r2<.40?vec3(1.,.70,.38):r2<.78?vec3(1.,.90,.74):vec3(.80,.92,1.);if(mo>.5)wc=mix(wc,vec3(.93,.97,1.),.6);
     float ro=1.;if(ds<140.){vec2 f=fract(g*vec2(4.,dv.y));float t=.55/d.z;vec2 p=f+vec2(d.x*nb/L,d.y/fh)*t*3.2;ro=p.y>1.?1.5:p.y<0.?.42:.6+.4*h21(floor(p*vec2(5.,3.))+id);}
     gEm=wc*lit*win*(.45+.7*r2)*mix(vec3(ro),.12+lin(a.rgb)*5.5,cu>.5?.2:.55)*(cu>.5?.6:.95);}
  }
  diffuseColor.rgb=col; }
`;
const uModR={value:new T.Vector2(Q.mod-13,Q.mod)};
let matFac=null;
function facadeMat(){if(matFac)return matFac;const m=new T.MeshStandardMaterial({roughness:.8}),u=TX._facU={tFA:{value:TX.facA},tFB:{value:TX.facB},tFC:{value:TX.facC},tFD:{value:TX.facD},uMod:uModR,tShop:{value:TX.shop},tSH:{value:TX.signH}};return matFac=patch(m,{key:'fac',nosvf:1,base:'vWP.y-vU.y',u,
  vp:'attribute vec4 aU,aB;varying vec4 vU;flat varying vec4 vB;flat varying vec2 vLH;varying vec3 vNw;',vb:'vU=aU;vB=aB;vLH=aU.zw;vNw=normal;',fp:FACP,map:FACM,rough:'roughnessFactor=gRo;',norm:'normal=normalize((viewMatrix*vec4(gNo,0.)).xyz);',emi:'metalnessFactor=gMe;totalEmissiveRadiance+=gEm;'})}
function roofMat(){return patch(new T.MeshStandardMaterial({roughness:.92}),{key:'roof',nosvf:1,vp:'attribute float aS;attribute vec4 aC;varying float vS;varying vec4 vC;',vb:'vS=aS;vC=aC;',fp:'varying float vS;varying vec4 vC;uniform sampler2D tD;',u:{tD:{value:TX.concD}},
  map:`{vec3 a=texture2D(tD,vWP.xz/5.).rgb;float n=texture2D(uNoise,vWP.xz*.03).r;float s=fract(vS*7.);vec3 c=s<.42?vec3(.44,.44,.42):s<.66?vec3(.23,.36,.29):s<.8?vec3(.42,.24,.19):vec3(.56,.55,.52);float n5=texture2D(uNoise,vWP.xz*.11+vS).g;if(vC.a>.5){vec3 a2=texture2D(tD,(mat2(.8,.6,-.6,.8)*vWP.xz)/13.7+vS).rgb;float g=dot(a+a2,vec3(.33));c=mix(vC.rgb,c,.08)*mix(1.,g*2.6,.42)*mix(.86,1.12,n);}else c=c*(a*2.)*mix(.72,1.1,n);if(vC.a>1.5){float q=vWP.x*cos(vS*3.)+vWP.z*sin(vS*3.);c=vC.rgb*(.90+.10*sin(q*26.)*exp(-length(vWP-cameraPosition)*.02))*mix(.74,1.08,n5)*mix(.8,1.08,n);}else c*=mix(.80,1.08,n5);diffuseColor.rgb=c;diffuseColor.rgb*=mix(1.,.6,uWet);}`,rough:'roughnessFactor=mix(.9,.35,uWet);'})}
function shedMat(){return patch(new T.MeshStandardMaterial({roughness:.55,metalness:.25,vertexColors:true}),{key:'shed',map:'{float w=vWP.x+vWP.z;float s=sin(w*24.);diffuseColor.rgb*=.86+.14*s;diffuseColor.rgb*=mix(.62,1.05,texture2D(uNoise,vWP.xz*.05+vWP.y*.1).r);}',rough:'roughnessFactor=mix(.55,.3,uWet);'})}
async function buildCity(){ // 建物主體：分塊合併（FOCUS.on 時依鏡頭距離由近到遠分批即時建構並顯示）
  const CH=256,mkC_=()=>({f:new GB({position:3,normal:3,aU:4,aB:4}),r:new GB({position:3,normal:3,aS:1,aC:4}),s:new GB({position:3,normal:3,color:3})});
  WD.blds=[];WD.face=[];WD.city=[];const R=RNG(4242);const RUST=['#4f7f63','#2f6f93','#a5483a','#8f9698','#5d8f7a','#b0b4b2','#7a4a3a'].map(c=>new T.Color(c));
  WD.bcut=0;const mf=facadeMat(),mr=roofMat(),ms=shedMat();
  const addBld=(b,getC,SHQ)=>{let[fl,fh100,st,neon,y010,fs,c,by10,rfc,shc,zn,nsh]=b;const RC=rfc>=0?[(rfc>>16)/255,(rfc>>8&255)/255,(rfc&255)/255].map(v=>v*v*(v*.31+.68)+v*.0126):null;const fh=fh100/100,y0=y010/10,by=(by10||0)/10,n=c.length/2;const P=[];let cx=0,cz=0;for(let i=0;i<n;i++){P.push([c[i*2]/10,c[i*2+1]/10]);cx+=P[i][0]/n;cz+=P[i][1]/n}
   const inXY=zn===1,inNK=zn===2;
   const seed=(Math.round(cx*10)*31+Math.round(cz*10)*17)%997/997;const s=Math.abs(seed),kb=s*4095|0;{const r=hU(kb+77)&15;if((inXY&&fl>=8||inNK&&fl>=6)&&(st<=3||st===8))st=r<5?6:r<10?9:r<13?7:15;else if(st===0&&r<4)st=13;else if(st===1&&r<5)st=14;else if(st===2&&r<5)st=14;else if((st===6||st===7)&&r<6)st=15}const cur=st===6||st===7||st===15;const hasG=y0===0&&/[23]/.test(fs);const h=y0+(hasG?4.25:0)+(fl-(hasG?1:0))*fh,pr=y0>0||cur?1.4:1.05,H=h+pr;{const Q=P.length<5?[P]:null;let cv=Q;if(!cv){try{cv=T.ShapeUtils.triangulateShape(P.map(p=>new T.Vector2(p[0],p[1])),[]).map(t=>t.map(k=>P[k]))}catch{cv=[P]}}const Y0=by+y0+.1,Y1=by+h-.1;if(y0<4&&laneHit(P,-.35)||cv.some(q=>OCC.hit(q,Y0,Y1,'lr',.12)||OCC.hit(q,Y0,Y1,'b',.3))){WD.bcut++;return}for(const q of cv)OCC.put(q,by+y0,by+h,'b')}const C=getC(cx,cz);const o={x:cx,z:cz,by,H,h,P,fs,st,s,neon,y0,fl,fh,zn};WD.blds.push(o);let mnx=1e9,mxx=-1e9,mnz=1e9,mxz=-1e9;
   for(let i=0;i<n;i++){const a=P[i],q=P[(i+1)%n];const dx=q[0]-a[0],dz=q[1]-a[1],L=Math.hypot(dx,dz);if(L<.05)continue;const nx=dz/L,nz=-dx/L;const cl=+fs[i];let ly=st;if(cl===0&&!cur)ly=11;else if(cl===1&&(st<=3||st===8||st===13||st===14))ly=12;const sk=(kb+i*127)&4095;
     const y=y0?y0-.2:-.3;const B=[ly,sk/4096,cl+s*.5,fh];const f=C.f;const v=[[q[0],y,q[1],0,y],[a[0],y,a[1],L,y],[a[0],H,a[1],L,H],[q[0],H,q[1],0,H]].map(p=>f.v({position:[p[0],p[1]+by,p[2]],normal:[nx,0,nz],aU:[p[3],p[4]-y0,L,H-y0],aB:B}));f.quad(...v);
     const w=[[a[0],h-.05,a[1]],[q[0],h-.05,q[1]],[q[0],H,q[1]],[a[0],H,a[1]]].map(p=>f.v({position:[p[0],p[1]+by,p[2]],normal:[-nx,0,-nz],aU:[0,p[1],L,H],aB:[11,s,9.02,fh]}));f.quad(...w);
     if(L>1.6)WD.face.push({x:q[0],z:q[1],tx:-dx/L,tz:-dz/L,nx,nz,L,y:by+y0,H:H-y0,h:h-y0,fh,ly,sk,cl,st,neon,fl,cur,s,g:y0<.1,zn});
     if(y0<3)WD.walls.add(a[0],a[1],q[0],q[1],{x:a[0],z:a[1],X:q[0],Z:q[1],nx,nz,y0:by-1,y1:by+H});
     mnx=Math.min(mnx,a[0]);mxx=Math.max(mxx,a[0]);mnz=Math.min(mnz,a[1]);mxz=Math.max(mxz,a[1])}
   const ct=P.map(p=>new T.Vector2(p[0],p[1]));let tr;try{tr=T.ShapeUtils.triangulateShape(ct,[])}catch{tr=[]}const r=C.r,i0=r.n;P.forEach(p=>r.v({position:[p[0],h+by,p[1]],normal:[0,1,0],aS:[s],aC:RC?[...(shc&&fl<8&&s<.55?[(shc>>16)/255,(shc>>8&255)/255,(shc&255)/255].map(v=>v*v*(v*.31+.68)+v*.0126):RC),shc&&fl<8?2:1]:[0,0,0,0]}));for(const t of tr){const[a,b1,c1]=t.map(k=>P[k]);const cr=(b1[0]-a[0])*(c1[1]-a[1])-(b1[1]-a[1])*(c1[0]-a[0]);cr<0?r.ix.push(i0+t[0],i0+t[1],i0+t[2]):r.ix.push(i0+t[0],i0+t[2],i0+t[1])}
   // 頂樓加蓋鐵皮屋、樓梯間（信義計畫區與內湖科技園區不放老舊鐵皮屋，高樓改配現代機房帷幕遮罩）
   const area=Math.abs(T.ShapeUtils.area(ct));o.area=area;const modZ=inXY||inNK,old=!modZ&&(st<=3||st===8||st===13||st===14);const SHC=shc>0&&!modZ&&fl<16;if(area>70&&(SHC||(!modZ&&fl<16&&R()<(old?.62:.3))||(modZ&&fl>=(inXY?14:9)&&R()<.5))){const e=P[0],g=P[1],L=Math.hypot(g[0]-e[0],g[1]-e[1])||1,ux=(g[0]-e[0])/L,uz=(g[1]-e[1])/L;const k=modZ?.75:SHC?.1:R();const sw=SHC?Math.min(L*.42,9):Math.min(L*.36,k<.6?6:modZ?5.2:3),sd=SHC?R.r(4.2,6.5):k<.6?R.r(3.2,5):modZ?4.0:2.2,hh=k<.6?R.r(2.3,3):modZ?R.r(3.0,4.4):2.9;const px=cx+(R()-.5)*(modZ?1.2:3),pz=cz+(R()-.5)*(modZ?1.2:3);const col=modZ?new T.Color(.60,.64,.66):SHC?new T.Color((shc>>16)/255,(shc>>8&255)/255,(shc&255)/255).convertSRGBToLinear():k<.6&&old?R.p(RUST):new T.Color(.55,.54,.5);const S=C.s;
     const box=(cx,cz,w,d,y,Y,col,ov=0)=>{const cr=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>[cx+ux*a-uz*b,cz+uz*a+ux*b]);const cA=[col.r,col.g,col.b];for(let i=0;i<4;i++){const a=cr[i],b=cr[(i+1)%4],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/l,nz=-(b[0]-a[0])/l;S.quad(...[[b[0],y,b[1]],[a[0],y,a[1]],[a[0],Y,a[1]],[b[0],Y,b[1]]].map(p=>S.v({position:p,normal:[nx,0,nz],color:cA.map(v=>v*.85)})))}const o2=1+ov;const t=cr.map(p=>S.v({position:[cx+(p[0]-cx)*o2,Y+(ov?.03:0),cz+(p[1]-cz)*o2],normal:[0,1,0],color:cA}));S.quad(t[0],t[3],t[2],t[1])};
     if(sw>1.2){const dz_=Math.min(sd,area/L/2-.8>1?Math.min(sd,area/L/2-.6):1.2),Z=[[-sw,-dz_],[sw,-dz_],[sw,dz_],[-sw,dz_]].map(([a,b])=>[px+ux*a*1.08-uz*b*1.08,pz+uz*a*1.08+ux*b*1.08]);SHQ.push(()=>{if(!nsh&&!OCC.hit(Z,h+by+.2,h+hh+by,'blru',.02)&&Z.every(([x,z])=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c})){OCC.put(Z,h+by,h+hh+by+.1,'u');(WD.sheds??=[]).push([Z,h+by,h+hh+by]);box(px,pz,sw,dz_,h+by,h+hh+by,col,k<.6?.07:0)}})}}};
  const emit=L=>{WD.city.push(...batch(L.map(c=>c.f.n?c.f.build():null),mf,{cast:1,tile:700}),...batch(L.map(c=>c.r.n?c.r.build():null),mr),...batch(L.map(c=>c.s.n?c.s.build():null),ms,{cast:1}))};
  if(FOCUS.on){
    const bk=new Map();for(const b of M.bld){const c=b[6],i=((c[0]/10-M.b[0])/CH|0),j=((c[1]/10-M.b[1])/CH|0),k=i+','+j;let q=bk.get(k);if(!q)bk.set(k,q={x:M.b[0]+(i+.5)*CH,z:M.b[1]+(j+.5)*CH,list:[]});q.list.push(b)}
    const todo=[...bk.values()];let ver=-1,wave=0;
    const sort=()=>{ver=FOCUS.ver;todo.sort((a,b)=>FOCUS.dist2(a.x,a.z)-FOCUS.dist2(b.x,b.z))};
    while(todo.length){if(ver!==FOCUS.ver)sort();const take=wave<2?4:wave<5?8:14;const grp=todo.splice(0,take),L=[],SHQ=[];let bi=0;
      for(const q of grp){const C=mkC_();L.push(C);for(const b of q.list){addBld(b,()=>C,SHQ);if((++bi&63)===0&&SLICE.due())await SLICE.yield()}}
      for(let i=0;i<SHQ.length;i++){SHQ[i]();if((i&127)===127&&SLICE.due())await SLICE.yield()}
      emit(L);wave++;if(FOCUS.flush)await FOCUS.flush();else if(SLICE.due())await SLICE.yield()}
    return}
  const ch=new Map();const get=(x,z)=>{const k=((x-M.b[0])/CH|0)+','+((z-M.b[1])/CH|0);let c=ch.get(k);if(!c)ch.set(k,c=mkC_());return c};
  const SHQ=[];let _bi=0;for(const b of M.bld){if((++_bi&63)===0&&SLICE.due())await SLICE.yield();addBld(b,get,SHQ)}
  for(let i=0;i<SHQ.length;i++){SHQ[i]();if((i&127)===127&&SLICE.due())await SLICE.yield()}
  if(SLICE.due())await SLICE.yield();
  emit([...ch.values()])}
// ── 道路
function ringsGeo(list,y,gb,side){for(const rs of list){const ct=rs[0],n=ct.length/2;const V=[];for(let i=0;i<n;i++)V.push(new T.Vector2(ct[i*2]/10,ct[i*2+1]/10));const H=rs.slice(1).map(h=>{const o=[];for(let i=0;i<h.length;i+=2)o.push(new T.Vector2(h[i]/10,h[i+1]/10));return o});
   const i0=gb.n,all=[V,...H].flat();let t;try{t=T.ShapeUtils.triangulateShape(V,H)}catch{continue}for(const p of all)gb.v({position:[p.x,y,p.y],normal:[0,1,0]});for(const q of t){const[a,b,c]=q.map(k=>all[k]);const cr=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);if(Math.abs(cr)<1e-6)continue;cr<0?gb.ix.push(i0+q[0],i0+q[1],i0+q[2]):gb.ix.push(i0+q[0],i0+q[2],i0+q[1])}
   if(side!=null)for(const r of rs){const m=r.length;let ar=0;for(let i=0,j=m-2;i<m;j=i,i+=2)ar+=(r[j]*r[i+1]-r[i]*r[j+1]);const sg=(ar>0?1:-1)*(r===rs[0]?1:-1);
     for(let i=0,j=m-2;i<m;j=i,i+=2){const ax=r[j]/10,az=r[j+1]/10,bx=r[i]/10,bz=r[i+1]/10;const tl=M.tl;const ox=v=>Math.abs((v-M.b[0])/tl-Math.round((v-M.b[0])/tl))*tl<.06,oz=v=>Math.abs((v-M.b[1])/tl-Math.round((v-M.b[1])/tl))*tl<.06;if((ox(ax)&&ox(bx)&&Math.abs(ax-bx)<.08)||(oz(az)&&oz(bz)&&Math.abs(az-bz)<.08))continue;const l=Math.hypot(bx-ax,bz-az);if(l<.01)continue;const nx=(bz-az)/l*sg,nz=-(bx-ax)/l*sg;
       const q=[[ax,y],[ax,side],[bx,side],[bx,y]].map((p,k)=>gb.v({position:[p[0],p[1],k<2?az:bz],normal:[nx,0,nz]}));sg>0?gb.ix.push(q[0],q[2],q[1],q[0],q[3],q[2]):gb.ix.push(q[0],q[1],q[2],q[0],q[2],q[3])}}}}
// ── 高架、匝道、山路、隧道
// 山路與平面道路相接、並行的路段降到平面道路高度，兩側以緩曲線接回原縱坡，避免路面互疊成台階
function mtFlat(r){const P=r.p,n=P.length,Z=new Array(n).fill(null);for(let i=0;i<n;i++)for(const o of[-1,-.5,0,.5,1]){const x=P[i][0]+r.nr[i][0]*o*(r.w+.6),z=P[i][2]+r.nr[i][1]*o*(r.w+.6),l=NAV.sh.at(x,z);if(l)for(const q of l){if(!'ABCDEF'.includes(q.e.t))continue;const dx=x-q.x,dz=z-q.z,t=dx*q.tx+dz*q.tz;if(t<0||t>q.l||Math.abs(dz*q.tx-dx*q.tz)>q.w)continue;const y=q.y+(q.y1-q.y)*t/q.l;if(Math.abs(P[i][1]-y)<1.2)Z[i]=Z[i]===null?y:Math.min(Z[i],y)}}
  for(let i=0,l=-1;i<n;i++)if(Z[i]!==null){if(l>=0&&i-l>1&&r.s[i]-r.s[l]<90){let m=0;for(let k=l;k<=i;k++)m=Math.max(m,P[k][1]-Z[l]);if(m<1.2)for(let k=l+1;k<i;k++)Z[k]=lerp(Z[l],Z[i],(r.s[k]-r.s[l])/(r.s[i]-r.s[l]))}l=i}
  const lim=(k,i)=>{const d=Math.abs(r.s[k]-r.s[i]);return d>70?1e9:Z[k]+.02*d+.0035*d*d};const ed=[];for(let i=0;i<n;i++)if(Z[i]!==null&&(i===0||i===n-1||Z[i-1]===null||Z[i+1]===null))ed.push(i);
  for(let i=0;i<n;i++){if(Z[i]!==null){P[i][1]=Math.min(P[i][1],Z[i]);continue}for(const k of ed){const y=lim(k,i);if(y<P[i][1])P[i][1]=y}}}
// 導航圖的山路高度跟著實際路面
function mtNavY(){for(const e of NAV.E){if(e.t!=='M')continue;for(let k=2;k<e.p.length;k+=3){const g=GND.rib(e.p[k-2],e.p[k-1],e.p[k],2);if(g&&Math.abs(g.y-e.p[k])<2)e.p[k]=g.y}}for(const s of new Set([...NAV.sh.m.values()].flat()))if(s.e.t==='M'){const q=NAV.at(s.e,s.s0+.01,{}),w=NAV.at(s.e,s.s0+s.l-.01,{});s.y=q.y;s.y1=w.y}}
// 最近點：回傳 {d,lat,s,y}
const ribNear=(r,x,z)=>{let b=null,m2=Infinity;const P=r.p;for(let i=0;i<P.length-1;i++){const a=P[i],c=P[i+1],dx=c[0]-a[0],dz=c[2]-a[2],l2=dx*dx+dz*dz||1,t=clamp(((x-a[0])*dx+(z-a[2])*dz)/l2),ex=x-a[0]-dx*t,ez=z-a[2]-dz*t,d2=ex*ex+ez*ez;if(d2>m2)continue;m2=d2*1.000001+1e-12;const d=Math.hypot(x-a[0]-dx*t,z-a[2]-dz*t);if(!b||d<b.d)b={d,s:r.s[i]+Math.sqrt(l2)*t,y:lerp(a[1],c[1],t),end:(i===0&&t===0)||(i===P.length-2&&t===1)}}return b};
const ribNr=(P,loop)=>{const m=P.length;return P.map((q,i)=>{const a=P[i?i-1:loop?m-2:0],b=P[i<m-1?i+1:loop?1:m-1],l=Math.hypot(b[0]-a[0],b[2]-a[2])||1;return[-(b[2]-a[2])/l,(b[0]-a[0])/l]})};
const ribS=P=>{const s=[0];for(let i=1;i<P.length;i++)s.push(s[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][2]-P[i-1][2]));return s};
function ribJoin(RB){const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
  // 2. 山路接山路：側接時交會處兩條都整平約 8 m 再順坡接回；頭尾相接只消除高差，坡度連續
  const MT=RB.filter(r=>r.t==='M'),done=new Set();
  const fit=(r,s0,Y,flat)=>{const y0=r.p.map(p=>p[1]),L=r.s.at(-1),at=s=>{s=clamp(s,0,L);let a=0,b=r.s.length-1;while(b-a>1){const m=a+b>>1;r.s[m]<=s?a=m:b=m}return lerp(y0[a],y0[b],(s-r.s[a])/((r.s[b]-r.s[a])||1))},e=Y-at(s0);
    for(let i=0;i<r.p.length;i++){let v=r.s[i]-s0;if(r.loop&&Math.abs(v)>L/2)v-=Math.sign(v)*L;const d=Math.abs(v);if(d>=136)continue;const u=!flat?d:d<16?d*d/32:8+(d-16)*128/120;r.p[i][1]=at(s0+Math.sign(v)*u)+e*(1-ss(4,110,d))}};
  for(const r of MT)for(const e of r.loop?[]:[0,r.p.length-1])for(const q of MT){if(q===r)continue;const c=ribNear(q,r.p[e][0],r.p[e][2]);if(!c||c.d>q.w)continue;const L=q.s.at(-1),end=!q.loop&&(c.s<4||c.s>L-4);
    if(end){const k=[RB.indexOf(r),RB.indexOf(q)].sort((a,b)=>a-b).join();if(done.has(k))continue;done.add(k)}
    const Y=c.y;fit(q,c.s,Y,!end);fit(r,r.s[e],Y,!end)}
}
// ── 山路口（推定，未比對街景）：側接處做圓角喇叭口、支線裁到停止線；山腳比街道窄很多時，由街寬漸變收窄
function mtFlare(RB){for(const r of RB){if(r.t!=='M'||r.loop)continue;for(const e of[0,1]){const p=r.p[e?r.p.length-1:0];
  const A=NAV.E.filter(q=>'ABCDEF'.includes(q.t)&&[0,q.p.length-3].some(k=>Math.hypot(q.p[k]-p[0],q.p[k+1]-p[2])<1.5));
  if(A.length!==1||A[0].w<r.w+1)continue;/* 兩條以上街道＝本來就是路口 */
  const W=A[0].w,L=r.s.at(-1),len=clamp((W-r.w)*6,18,45);r.wv??=r.s.map(()=>r.w);
  // 漸變段內加密，邊緣才不會是折線
  for(let i=r.s.length-1;i>0;i--){const a=r.s[i-1],b=r.s[i],n=Math.ceil((b-a)/3);if(n<2||Math.min(e?L-b:a,len)>=len)continue;const P=r.p[i-1],q=r.p[i],na=r.nr[i-1],nb=r.nr[i];for(let k=n-1;k>0;k--){const t=k/n;r.p.splice(i,0,P.map((v,j)=>lerp(v,q[j],t)));r.s.splice(i,0,lerp(a,b,t));r.wv.splice(i,0,r.w);const x=lerp(na[0],nb[0],t),z=lerp(na[1],nb[1],t),l=Math.hypot(x,z)||1;r.nr.splice(i,0,[x/l,z/l])}}
  r.s.forEach((s,i)=>{const t=clamp((e?L-s:s)/len);r.wv[i]=Math.max(r.wv[i],lerp(W,r.w,t*t*(3-2*t)))});(r.flare??=[]).push(e?[L-len,L]:[0,len])}}}
function mtJunc(RB){const R=6,MT=RB.filter(r=>r.t==='M');WD.mtj=[];
  for(const r of MT)for(const e of r.loop?[]:[0,1])for(const q of MT){if(q===r)continue;const L=r.s.at(-1),p=r.p[e?r.p.length-1:0],c0=ribNear(q,p[0],p[2]);
    if(!c0||c0.d>q.w*.7||Math.abs(c0.y-p[1])>1||!(q.loop||c0.s>12&&c0.s<q.s.at(-1)-12))continue;
    const at=d=>{const m=ribAt(r,e?L-d:d),k=e?-1:1;return{x:m.x,y:m.y,z:m.z,tx:m.tx*k,tz:m.tz*k}};
    const side=(x,z,c)=>{const m=ribAt(q,c.s);return Math.sign((x-m.x)*-m.tz+(z-m.z)*m.tx)};
    const f=at(Math.min(30,L)),sd=side(f.x,f.z,ribNear(q,f.x,f.z));
    const corner=k=>{for(let d=0;d<Math.min(70,L-4);d+=.25){const m=at(d),cx=m.x-m.tz*k*(r.w+R),cz=m.z+m.tx*k*(r.w+R),c=ribNear(q,cx,cz);if(c.d<q.w+R||side(cx,cz,c)!==sd)continue;
        const h=ribAt(q,c.s),T0=[h.x-h.tz*sd*q.w,h.z+h.tx*sd*q.w],T1=[m.x-m.tz*k*r.w,m.z+m.tx*k*r.w],a0=Math.atan2(T0[1]-cz,T0[0]-cx);let da=Math.atan2(T1[1]-cz,T1[0]-cx)-a0;da=Math.atan2(Math.sin(da),Math.cos(da));
        const arc=o=>Array.from({length:13},(_,i)=>{const a=a0+da*i/12;return[cx+Math.cos(a)*(R+o),cz+Math.sin(a)*(R+o)]});return{k,d,s:c.s,arc}}return null};
    const A=corner(1),B=corner(-1);if(!A||!B)continue;const cut=Math.max(A.d,B.d)+.3;
    const edge=(C,o)=>{const O=[];for(let d=C.d;;d+=1){const m=at(Math.min(d,cut));O.push([m.x-m.tz*C.k*(r.w-o),m.z+m.tx*C.k*(r.w-o)]);if(d>=cut)return O}};
    const main=[];const Ls=q.s.at(-1);let ds=A.s-B.s;if(q.loop)ds-=Math.round(ds/Ls)*Ls;for(let i=0,n=Math.max(2,Math.ceil(Math.abs(ds)/1.5));i<=n;i++){let s=B.s+ds*i/n;if(q.loop)s=(s+Ls)%Ls;const h=ribAt(q,s);main.push([h.x-h.tz*sd*(q.w-.95),h.z+h.tx*sd*(q.w-.95)])}
    const poly=[...A.arc(0),...edge(A,0).slice(1),...edge(B,0).reverse(),...B.arc(0).reverse().slice(1),...main.slice(0,-1),main.at(-1)];
    /* 支線在坡道上交會：鋪面由幹道的坡面漸變到支線，停止線處剛好等於支線 */const d0=Math.max(0,Math.min(A.d,B.d)-R*.5),yAt=r.stub?(x,z)=>{const c=ribNear(q,x,z);if(c.d<q.w+.2)return c.y;const m=ribNear(r,x,z),d=e?L-m.s:m.s,t=clamp((d-d0)/(cut-d0));return lerp(c.y,m.y,t*t*(3-2*t))}:(x,z)=>{const c=ribNear(q,x,z);return c.d<q.w+.2?c.y:ribNear(r,x,z).y};
    (r.cut??=[0,L])[e]=e?L-cut:cut;
    WD.mtj.push({r,q,e,cut,at,yAt,poly,sd,cor:[A,B],lines:[A,B].map(C=>[...C.arc(.72),...edge(C,.72)]),rims:[A,B].map(C=>[...C.arc(0),...edge(C,0).slice(1)]),
      has(x,z,pad){let odd=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1));if(Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<pad)return true;if(a[1]>z!==b[1]>z&&x<a[0]+dx*(z-a[1])/dz)odd=!odd}return odd}});
    if(r.stub&&r.sg)for(let i=0;i<r.sg.length;i++)if(r.s[i+1]<=cut+.4)r.sg[i].w=0;/* 停止線以內改由下面的細條判定 */
    // 喇叭口也要能開：沿支線補幾段較寬的路面判定
    for(let d=0;d<cut;d+=1.5){const a=at(d),b=at(Math.min(cut,d+1.5)),l=Math.hypot(b.x-a.x,b.z-a.z)||1,tx=(b.x-a.x)/l,tz=(b.z-a.z)/l,x=Math.max(...[A,B].map(C=>d<C.d?R-Math.sqrt(Math.max(0,R*R-(R-Math.min(R,C.d-d))**2)):0)),w=r.w+Math.min(R,x);
      if(r.stub){/* 坡道上的喇叭口：橫向分成 1.5 m 寬的細條，各自取鋪面高度，車輪才貼得住 */const n=Math.ceil(w/.75);for(let k=0;k<n;k++){const o=-w+(k+.5)*2*w/n,h=w/n+.03,ax=a.x-tz*o,az=a.z+tx*o,X=b.x-tz*o,Z=b.z+tx*o;GND.rb.add(Math.min(ax,X)-h,Math.min(az,Z)-h,Math.max(ax,X)+h,Math.max(az,Z)+h,{X,Z,ax:tx,az:tz,bx:tx,bz:tz,ga:(yAt(X,Z)-yAt(ax,az))/l,gb:(yAt(X,Z)-yAt(ax,az))/l,x:ax,z:az,y:yAt(ax,az)+.005,y1:yAt(X,Z)+.005,tx,tz,l,w:h,r,i:e?r.s.length-2:0,tu:false})}continue}
      GND.rb.add(Math.min(a.x,b.x)-w,Math.min(a.z,b.z)-w,Math.max(a.x,b.x)+w,Math.max(a.z,b.z)+w,{X:b.x,Z:b.z,ax:tx,az:tz,bx:tx,bz:tz,ga:0,gb:0,x:a.x,z:a.z,y:a.y-.01,y1:b.y-.01,tx,tz,l,w,r,i:e?r.s.length-2:0,tu:false})}
    break}}
// 裁掉支線路口那一段（內插出裁切點）
function mtCut(r){const P=r.p,N=r.nr,S=r.s,W=r.wv||P.map(()=>r.w);if(!r.cut)return{P,N,S,W};const[a,b]=r.cut,o={P:[],N:[],S:[],W:[]};
  const add=s=>{const h=ribAt(r,s);o.P.push([h.x,h.y,h.z]);o.N.push([-h.tz,h.tx]);o.S.push(s);o.W.push(ribW(r,s))};
  add(a);S.forEach((s,i)=>{if(s>a+.3&&s<b-.3){o.P.push(P[i]);o.N.push(N[i]);o.S.push(s);o.W.push(W[i])}});add(b);return o}
// ── 快速道路與匝道（單向橋面、護欄、擋土牆、隧道、橋墩）
class CGB{constructor(at){this.at_=at;this.m=new Map()}g(x,z){const k=Math.floor(x/360)+','+Math.floor(z/360);let g=this.m.get(k);if(!g)this.m.set(k,g=new GB(this.at_));return g}}
// 路側設施逐點紀錄（XSIDE，依街景）：取同一條主線上最近的取樣點
function xsPrep(r){if(r.xs)return r.xs;const L=[];for(const[n,x,z,hd,a,b]of XSIDE){if(n!==r.n)continue;const c=ribNear(r,x,z);if(!c||c.d>26)continue;const q=ribAt(r,c.s);if(q.tx*Math.sin(hd*PI/180)-q.tz*Math.cos(hd*PI/180)<.5)continue;L.push([c.s,a,b])}L.sort((a,b)=>a[0]-b[0]);return r.xs=L}
function xaPrep(r){if(r.xa)return r.xa;const L=[];for(const[n,x,z,hd,f]of XAUX){if(n!==r.n)continue;const c=ribNear(r,x,z);if(!c||c.d>26)continue;const q=ribAt(r,c.s);if(q.tx*Math.sin(hd*PI/180)-q.tz*Math.cos(hd*PI/180)>.5)L.push([c.s,f])}return r.xa=L}
const GLR=c=>c==='c'||c==='g'||c==='s',GMD={G:'g',C:'c',S:'s'};
const xsAt=(r,s,sd,R=230)=>{let b=null,d=R;for(const q of xsPrep(r)){const v=q[sd<0?1:2];if(v==='x')continue;const e=Math.abs(q[0]-s);if(e<d){d=e;b=v}}return b||'.'};
const xwGeo=()=>({nw:new CGB({position:3,normal:3,aS:4}),agp:new CGB({position:3,normal:3,color:3}),top:new CGB({position:3,normal:3,aR:4,aK:4,aX:4}),con:new CGB({position:3,normal:3}),rail:new CGB({position:3,normal:3}),slv:new CGB({position:3,normal:3,aS:2}),tun:new CGB({position:3,normal:3,color:3})});
// 匝道併入或分出主線的重疊段：主線在斜坡上、匝道斜著切入時，水平的匝道橫斷面會一側凸起成台階。
// 每個站點取主線當地的斜面，匝道的中心高度與橫坡都照這個斜面，離開重疊段後 30 m 內漸漸轉正。主線優先，匝道之間編號小的優先
const JBO=[true,false].flatMap(d=>[0,.5,-.5,.98,-.98].map(o=>[d,o]));
function joinBank(RB){const BL=30;RB.forEach((r,ri)=>{if(!XWY(r.t)||DECK2(r.t)||!r.sg||r.n==='國道5號')return;const P=r.p,N=r.nr,n=P.length,D=[],C=[];
  const host=(x,z,y,dk,m)=>{let b=null;const l=GND.rb.at(x,z);if(l)for(const s of l){if(s.r===r||!XWY(s.r.t)||s.r.fill||DECK2(s.r.t)!==dk||!dk&&RB.indexOf(s.r)>ri)continue;const dx=x-s.x,dz=z-s.z,di=dx*s.ax+dz*s.az,dj=(x-s.X)*s.bx+(z-s.Z)*s.bz;if(di<-.02||dj>.02)continue;const lat=dx*-s.tz+dz*s.tx;if(Math.abs(lat)>s.w-m)continue;const t=clamp(di/((di-dj)||1)),k=s.b0===undefined?0:lerp(s.b0,s.b1,t),h=lerp(s.y,s.y1,t)+k*lat,d=h-y;if(Math.abs(d)<.7&&(!b||Math.abs(d)<Math.abs(b.d))){const g=lerp(s.ga,s.gb,t);b={d,gx:g*s.tx-k*s.tz,gz:g*s.tz+k*s.tx}}}return b};
  for(let i=0;i<n;i++){const w=r.wv?r.wv[i]:r.w;let b=null;/* 主線優先；匝道之間路緣要真的疊進去 .3 m 以上才算，只是邊碰邊的不算 */for(const[dk,o]of JBO){const h=host(P[i][0]+N[i][0]*w*o,P[i][2]+N[i][1]*w*o,P[i][1],dk,dk?-.2:o?.3:0);if(h){const k=h.gx*N[i][0]+h.gz*N[i][1];b={k,d:h.d-k*w*o};break}}D.push(b)}
  if(!D.some(Boolean))return;const s=r.s;for(let i=0;i<n;i++){if(D[i]){C.push([D[i].d,D[i].k]);continue}let a=i-1,b=i+1;while(a>=0&&!D[a])a--;while(b<n&&!D[b])b++;const f=e=>{if(e<0||e>=n)return 0;const u=Math.max(0,1-Math.abs(s[e]-s[i])/BL);return u*u*(3-2*u)},A=f(a),B=f(b),W=Math.max(A+B,1);C.push([0,1].map(j=>((A?A*(j?D[a].k:D[a].d):0)+(B?B*(j?D[b].k:D[b].d):0))/W))}
  r.bk=C.map(c=>c[1]);for(let i=0;i<n;i++)P[i][1]+=C[i][0];const gs=(p,q)=>(q[1]-p[1])/(Math.hypot(q[0]-p[0],q[2]-p[2])||1);for(let i=0;i<n-1;i++){const q=r.sg[i];q.y=P[i][1];q.y1=P[i+1][1];q.ga=gs(P[Math.max(0,i-1)],P[i+1]);q.gb=gs(P[i],P[Math.min(n-1,i+2)]);q.b0=r.bk[i];q.b1=r.bk[i+1]}})}
const ribAt=(r,s)=>{let a=0,b=r.s.length-1;s=clamp(s,0,r.s[b]);while(b-a>1){const m=a+b>>1;r.s[m]<=s?a=m:b=m}const t=(s-r.s[a])/((r.s[b]-r.s[a])||1),P=r.p[a],Q2=r.p[b];const l=Math.hypot(Q2[0]-P[0],Q2[2]-P[2])||1;return{x:lerp(P[0],Q2[0],t),y:lerp(P[1],Q2[1],t),z:lerp(P[2],Q2[2],t),tx:(Q2[0]-P[0])/l,tz:(Q2[2]-P[2])/l}};
const XTH=t=>DECK2(t)?1.5:1.1;
// 伸縮縫：只在真正架空的橋面（up）。橋台處必有一道、落差較明顯；中間每 72 m 一格、格內位置不固定，偶爾一道老舊的較響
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
// 梁深：引道段離地不高時改用較淺的梁，橋下至少留 4 m（實地跨街短跨多為淺梁）
const xwTh=(t,y,g)=>clamp(y-g-4,.6,XTH(t));
// 區域邊界：施工封閉（路障模型在 lmShut）
// 已放施工圍籬（M.drive 的 shut 第 10 欄）的封閉端不再放一般護欄
const hoarded=(x,z)=>(M.drive||[]).some(q=>q[0]==='shut'&&q[9]&&Math.hypot(q[1]-x,q[2]-z)<14);
function shutStreets(){WD.shutSt=1;const dg=new Map();for(const e of NAV.E)for(const k of[e.a,e.b])dg.set(k,(dg.get(k)||0)+1);
  for(const e of NAV.E){if(!'ABCD'.includes(e.t)||e.L<20)continue;for(const k of[0,1]){if(dg.get(k?e.b:e.a)!==1)continue;const q=NAV.at(e,k?e.L-3:3,{}),nx=-q.tz,nz=q.tx,w=e.w+.6;if(hoarded(q.x,q.z))continue;(WD.shut??=[]).push({x:q.x,y:q.y,z:q.z,nx,nz,tx:q.tx*(k?1:-1),tz:q.tz*(k?1:-1),w,n:e.n});
    for(const d of[-1,1])WD.walls.add(q.x-nx*w,q.z-nz*w,q.x+nx*w,q.z+nz*w,{x:q.x-nx*w+q.tx*.3*d,z:q.z-nz*w+q.tz*.3*d,X:q.x+nx*w+q.tx*.3*d,Z:q.z+nz*w+q.tz*.3*d,nx:q.tx*d,nz:q.tz*d,y0:q.y-1,y1:q.y+1.1,bar:1})}}}
function shutEnds(r){if(!WD.shutSt)shutStreets();
  if(r.shut)for(const e of[0,1])if(r.shut[e]){const w=r.wv?r.wv.at(-e):r.w;const L=r.s.at(-1),o_=r.n==='國道5號'?49:2.5/* 南港隧道口外 9 m */;/* 封閉支線：路口停止線後 8 m 一排，路面盡頭再一排 */for(const f of r.stub?[r.cut?L-r.cut[0]-8:31,2]:[o_]){const s=e?L-f:f,q=ribAt(r,s),nx=-q.tz,nz=q.tx;if(hoarded(q.x,q.z))continue;(WD.shut??=[]).push({x:q.x,y:q.y,z:q.z,nx,nz,tx:q.tx*(e?1:-1),tz:q.tz*(e?1:-1),w,n:r.n,jb:r.stub?f===2?2:1:0});
    for(const d of[-1,1])WD.walls.add(q.x-nx*w,q.z-nz*w,q.x+nx*w,q.z+nz*w,{x:q.x-nx*w+q.tx*.3*d,z:q.z-nz*w+q.tz*.3*d,X:q.x+nx*w+q.tx*.3*d,Z:q.z+nz*w+q.tz*.3*d,nx:q.tx*d,nz:q.tz*d,y0:q.y-1,y1:q.y+1.1,bar:1})}}}
// 橋面寬逐點變化：斷面以最大寬 r.w 描述，MW 換算成該點的實際橫距
const ribW=(r,s)=>{if(!r.wv)return r.w;let a=0,b=r.s.length-1;s=clamp(s,0,r.s[b]);while(b-a>1){const m=a+b>>1;r.s[m]<=s?a=m:b=m}return lerp(r.wv[a],r.wv[b],(s-r.s[a])/((r.s[b]-r.s[a])||1))};
// 遮光設施：'c' 市區快速道路的綠色圓柱（八瓣、圓頂），'g' 國道的方形平板（橫肋、錐形座）
function antiGlare(g,x,y,z,k,tx,tz){const C=k==='g'?[.075,.27,.13]:[.012,.155,.062],v=(p,n,s=1)=>g.v({position:p,normal:n,color:C.map(c=>c*s)});
  if(k==='g'){const N=[-tz,tx],bx=(o0,o1,y0,y1,t,s,q0=o0,q1=o1)=>{const P=(o,h,w)=>[x+N[0]*o+tx*w,y+h,z+N[1]*o+tz*w];for(const d of[-1,1]){const n=[tx*d,0,tz*d],a=[P(o0,y0,t*d),P(o1,y0,t*d),P(q1,y1,t*d),P(q0,y1,t*d)].map(p=>v(p,n,s));d>0?g.quad(a[3],a[2],a[1],a[0]):g.quad(...a)}for(const[a,b,d]of[[o0,q0,-1],[o1,q1,1]])g.quad(...[P(a,y0,-t),P(a,y0,t),P(b,y1,t),P(b,y1,-t)].map(p=>v(p,[N[0]*d,0,N[1]*d],s)));g.quad(...[P(q0,y1,-t),P(q0,y1,t),P(q1,y1,t),P(q1,y1,-t)].map(p=>v(p,[0,1,0],s)))};
    bx(-.13,.13,-.02,.36,.05,.62,-.05,.05);for(let i=0;i<3;i++)bx(-.17,.17,.30+i*.255,.30+i*.255+.24,.022,1);bx(-.155,.155,.31,1.05,.013,.7);return}
  const m=12,R=.105,H=[[-.02,1],[.74,1],[.83,.86],[.87,.45]],q=H.map(([h,f])=>Array.from({length:m+1},(_,i)=>{const a=i/m*TAU,r=R*f*(1-.09*(i%2)),u=f<1?.6:0;return v([x+Math.cos(a)*r,y+h,z+Math.sin(a)*r],[Math.cos(a)*(1-u),u,Math.sin(a)*(1-u)],i%2?.62:1.1)}));
  for(let k=0;k<3;k++)for(let i=0;i<m;i++)g.quad(q[k][i],q[k+1][i],q[k+1][i+1],q[k][i+1])}
// 隔音牆：立在護欄外緣的薄板，aS＝(里程, 離護欄頂高度, 樣式, 內外)；板片與立柱由材質畫出
// 8 新店寶高（米棕斜紋板） 9 新店寶高（米色橫條板）
// 0 市民 1 建國 2 新生 3 國道1號 4 國道3號 5 水源（透明板） 6 環東（白色實牆） 7 市民（淺藍板）
const NWH=[1.75,2.3,2.7,1.9,1.9,2.2,1.9,1.75,2.1,1.35];
function noiseWall(g,pt,nn,ni,s0,s1,k,fl,e0,e1){const y=.9,H=.95+NWH[k],a=.31,b=.38,F=(q,n)=>{const v=q.map(([o,h,j])=>g.v({position:pt(o,h,j),normal:n,aS:[j?s1:s0,h-.95,k,0]}));fl?g.quad(v[3],v[2],v[1],v[0]):g.quad(...v)};
  F([[a,y,0],[a,y,1],[a,H,1],[a,H,0]].reverse(),ni);F([[b,y,0],[b,y,1],[b,H,1],[b,H,0]],nn);F([[b,H,0],[b,H,1],[a,H,1],[a,H,0]],[0,1,0]);
  const tx=nn[2],tz=-nn[0];if(e0)F([[a,y,0],[b,y,0],[b,H,0],[a,H,0]],[-tx,0,-tz]);if(e1)F([[b,y,1],[a,y,1],[a,H,1],[b,H,1]],[tx,0,tz])}
const WD_ribs=(r,fam)=>WD.rib.filter(h=>DECK2(h.t)&&h.n===fam);
// 分匯流鼻端：兩側橋面分開後的窄縫鋪滿路面，讓槽化區延伸到縫寬 2.8 m（或 45 m 長），護欄從那裡才開始
// 外側邊線怎麼接（全圖自動判斷，不靠逐處登錄）。E＝左緣到外側邊線的距離＝橋寬－路肩；車道數切換時資料裡的路肩會在一個節點跳掉
//   多出來的那一線有別的橋面接手（匝道併入、分出）：邊線在節點換線，後一段的起始路肩記在 r.sh0
//   其餘任何地方：邊線內縮不得快過 1:12，由較寬的一側往較窄的一側漸變，不超出鋪面
// 匝道（R）的車道置中、路肩由路寬算出：線數切換時兩邊路肩不同寬，以較窄的為準，較寬的那一側用 1:16 展開（匝道路寬本身也在變）（r.shr，逐點交給著色器）
const shR=(w,n)=>n<2?0:clamp(w*2-n*(n===2?3.6:3.5)-1.45,0,2.6);
function laneTaper(RB){for(const r of RB){if(r.t==='R'&&r.ln&&r.wv){const S=r.s,W=r.wv,n=S.length,A=W.map((w,i)=>shR(w,r.ln[Math.max(i,1)]));let any=0;
    for(let a=1;a<n-1;a++){if(r.ln[a]===r.ln[a+1])continue;const p=shR(W[a],r.ln[a]),q=shR(W[a],r.ln[a+1]);if(Math.abs(p-q)<.2)continue;any=1;const m=Math.min(p,q),dir=p>q?-1:1;A[a]=Math.min(A[a],m);for(let i=a+dir;i>0&&i<n;i+=dir){const v=m+Math.abs(S[i]-S[a])/16;if(v>=A[i])break;A[i]=v}}
    if(any)r.shr=A;continue}
  if(!DECK2(r.t)||!r.shv||!r.ln)continue;const S=r.s,W=r.wv,n=S.length,V=r.shv,E=V.map((v,i)=>2*W[i]-v),C=[[[0,E[0]]]];
  for(let a=0;a<n-1;a++){const d=E[a+1]-E[a];if(a&&a<n-2&&r.ln[a]!==r.ln[a+1]&&Math.abs(d)>.3){const c=(E[a]+E[a+1])/2-.85;let tk=false;
      for(const u of[-9,-5,-2,2,5,9]){const s=clamp(S[a]+u,0,S[n-1]),q=ribAt(r,s),o=c-ribW(r,s),g=GND.rib(q.x-q.tz*o,q.z+q.tx*o,q.y+.3,1.2,r);if(g&&Math.abs(g.y-q.y)<1&&XWY(g.s.r.t)){tk=true;break}}
      if(tk)C.push([[a,E[a+1]]])}
    C.at(-1).push([a+1,E[a+1]])}
  r.sh0={};C.forEach((c,k)=>{const f=(i,j)=>{c[j][1]=Math.max(c[j][1],Math.min(2*W[c[j][0]],c[i][1]-Math.abs(S[c[i][0]]-S[c[j][0]])/12))};for(let i=1;i<c.length;i++)f(i-1,i);for(let i=c.length-1;i;i--)f(i,i-1);
    c.forEach(([i,e],j)=>{const v=clamp(2*W[i]-e,0,9);if(k&&!j)r.sh0[i]=v;else V[i]=Math.min(V[i],v)})})}}
function goreFill(RB,G){WD.fill=[];for(const r of RB){if(r.t!=='R'||M.mj?.includes(r.ri))continue;const L=r.s.at(-1);for(const e of[0,1]){const q0=ribAt(r,e?L:0);let h=GND.rib(q0.x,q0.z,q0.y,1.2,r);if(!h||!XWY(h.s.r.t)||h.s.r.t!=='R'&&!DECK2(h.s.r.t)||Math.abs(h.y-q0.y)>1)continue;const M_=h.s.r,S=[];
    for(let u=1;u<Math.min(L*.6,220);u+=1.5){const s=e?L-u:u,q=ribAt(r,s),m=ribNear(M_,q.x,q.z);if(!m||m.end){if(S.length)break;continue}const c=ribAt(M_,m.s),wr=ribW(r,s),wm=ribW(M_,m.s),g=m.d-wr-wm;if(g<-.12){S.length=0;continue}if(g>2.8||S.length>30||Math.abs(q.y-c.y)>.32||m.d<.5)break;const f=wr/m.d,k=1-wm/m.d;
      S.push({a:[q.x+(c.x-q.x)*f,q.y,q.z+(c.z-q.z)*f],b:[q.x+(c.x-q.x)*k,c.y,q.z+(c.z-q.z)*k],g:Math.max(g,.02)})}
    if(S.length<3)continue;const R={t:'R',n:r.n,ramp:1,ri:1e5,fill:1,w:1,p:[],nr:[],s:[],js:[]},C=S.map(v=>[0,1,2].map(i=>(v.a[i]+v.b[i])/2)),T_=G.top.g(C[0][0],C[0][2]),K_=G.con.g(C[0][0],C[0][2]);
    // 中途有別的橋面、墩柱在縫裡就不鋪
    if(C.some(c=>{const q=GND.rib(c[0],c[2],c[1],1,r);return q&&q.s.r!==M_&&q.s.r!==r||GND.rib(c[0],c[2],c[1]+5,2.5,null)?.y>c[1]+.5}))continue;
    let d=0;for(let i=0;i<S.length-1;i++){const A=S[i],B=S[i+1],a=C[i],b=C[i+1],l=Math.hypot(b[0]-a[0],b[2]-a[2]);if(l<.2)continue;const tx=(b[0]-a[0])/l,tz=(b[2]-a[2])/l,w=(A.g+B.g)/4+.14,V=(p,y=0)=>[p[0],p[1]+y,p[2]];
      const sg=((A.b[0]-A.a[0])*-tz+(A.b[2]-A.a[2])*tx)>0?1:-1,l0=sg>0?[A.a,B.a]:[A.b,B.b],r0=sg>0?[A.b,B.b]:[A.a,B.a],Q=[l0[0],r0[0],r0[1],l0[1]];
      const v=Q.map((p,k)=>T_.v({position:V(p,-.004),normal:[0,1,0],aR:[(k===1||k===2?1:-1)*w,d+(k>1?l:0),60,r.sd],aK:[0,1,2.1,RF.DECK|(HWY(M_)?RF.HWY:0)],aX:[-1e5,1e5,0,-1]}));T_.ix.push(v[0],v[1],v[2],v[0],v[2],v[3]);
      const y=-.55,o=Q.map(p=>K_.v({position:V(p,y),normal:[0,-1,0]}));K_.quad(o[3],o[2],o[1],o[0]);K_.quad(o[0],o[1],o[2],o[3]);
      const cut=i===S.length-2?Math.min(.45+Math.abs((B.b[0]-B.a[0])*tx+(B.b[2]-B.a[2])*tz)/2,l*.95):0;/* 端牆站的位置不算路面 */GND.rb.add(Math.min(a[0],b[0])-w,Math.min(a[2],b[2])-w,Math.max(a[0],b[0])+w,Math.max(a[2],b[2])+w,{X:b[0]-tx*cut,Z:b[2]-tz*cut,ax:tx,az:tz,bx:tx,bz:tz,ga:0,gb:0,x:a[0],z:a[2],y:a[1],y1:b[1],tx,tz,l:l-cut,w,r:R,i:0,tu:false});d+=l}
    // 端牆：矮胸牆封住兩道護欄之間
    const c_=C.at(-1),HE=c_[1]-Math.max(GND.terr(c_[0],c_[2]),0)<.6?.3:.95,A={g:S.at(-1).g},k0=Math.min(.3,A.g*.3)/A.g,dx=C.at(-1)[0]-C.at(-2)[0],dz=C.at(-1)[2]-C.at(-2)[2],l=Math.hypot(dx,dz)||1,tx=dx/l,tz=dz/l,_a=S.at(-1).a,_b=S.at(-1).b,_l=t=>_a.map((v,i)=>lerp(v,_b[i],t)),p=(q,y,k)=>[q[0]-tx*k,q[1]+y,q[2]-tz*k],F=(Q,n)=>{const v=Q.map(q=>K_.v({position:q,normal:n}));K_.quad(...v);K_.quad(v[3],v[2],v[1],v[0])};A.a=_l(k0);A.b=_l(1-k0);
    F([p(A.a,-.55,-.04),p(A.b,-.55,-.04),p(A.b,HE,-.04),p(A.a,HE,-.04)],[-tx,0,-tz]);F([p(A.a,HE,-.04),p(A.b,HE,-.04),p(A.b,HE,-.40),p(A.a,HE,-.40)],[0,1,0]);F([p(A.a,HE,-.40),p(A.b,HE,-.40),p(A.b,-.55,-.40),p(A.a,-.55,-.40)],[tx,0,tz]);
    const u=p(A.a,0,-.04),v=p(A.b,0,-.04);WD.walls.add(u[0],u[2],v[0],v[2],{x:u[0],z:u[2],X:v[0],Z:v[2],nx:-tx,nz:-tz,y0:A.a[1]-1,y1:A.a[1]+HE,bar:1,th:.3});WD.fill.push([r.n,e,C.at(-1),S.length,A.g,{x:C.at(-1)[0]+tx*.04,y:C.at(-1)[1],z:C.at(-1)[2]+tz*.04,tx,tz,ri:r.ri,mi:M_.ri,he:HE,S:S.map((v,i)=>[...C[i],v.g])}])}}}
// 國道5號南港隧道口：兩向之間的黃色槽化鋪面（街景），由施工圍欄往外約 30 m，可駛入；洞側由鋼板護欄與草皮島收住（模型在 lmNangang）
function n5Gore(RB,G){const A=RB.filter(r=>r.n==='國道5號'&&r.tn);if(A.length!==2)return;const po=r=>{const e=r.tn.at(-1)?1:0;return{r,e,s:r.s[e?r.tn.indexOf(1):r.tn.lastIndexOf(1)]}},[E,W]=[po(A.find(r=>r.tn.at(-1))),po(A.find(r=>!r.tn.at(-1)))],S=[];
  const ed=(r,s)=>{const q=ribAt(r,s),w=ribW(r,s);return[q.x+q.tz*w,q.y,q.z-q.tx*w]}; // 行進方向左側的橋面邊
  for(let d=0;d<=42;d+=2){const a=ed(E.r,E.s-d);let b=null,bd=1e9;for(let u=-6;u<54;u+=.5){const p=ed(W.r,W.s+u),l=Math.hypot(p[0]-a[0],p[2]-a[2]);if(l<bd){bd=l;b=p}}S.push({d,a,b,g:bd})}
  WD.n5=S;const R={t:'K',n:'國道5號',ramp:0,ri:1e5,fill:1,w:1,p:[],nr:[],s:[],js:[]},T_=G.top.g(S[0].a[0],S[0].a[2]),K_=G.con.g(S[0].a[0],S[0].a[2]);
  const dB=49-(E.r.s.at(-1)-E.s)+.5; /* 施工圍欄的位置；鋪面只到圍欄，不通往洞口 */{const a=ed(E.r,E.s-dB);let b=null,bd=1e9;for(let u=-6;u<54;u+=.25){const p=ed(W.r,W.s+u),l=Math.hypot(p[0]-a[0],p[2]-a[2]);if(l<bd){bd=l;b=p}}S.push({d:dB,a,b,g:bd});S.sort((p,q)=>p.d-q.d)}
  const use=S.filter(q=>q.d>=dB&&q.g>1.2);for(let i=0;i<use.length-1;i++){const p=use[i],q=use[i+1],c=v=>[0,1,2].map(k=>(v.a[k]+v.b[k])/2),a=c(p),b=c(q),l=Math.hypot(b[0]-a[0],b[2]-a[2]),tx=(b[0]-a[0])/l,tz=(b[2]-a[2])/l,w=(p.g+q.g)/4+.14;
    const v=[p.a,p.b,q.b,q.a].map((o,k)=>T_.v({position:[o[0],o[1]-.004,o[2]],normal:[0,1,0],aR:[(k===1||k===2?1:-1)*w,p.d+(k>1?l:0),60,.37],aK:[0,1,2.1,RF.DECK|RF.HWY],aX:[-1e5,1e5,0,-1]}));const up=(p.b[0]-p.a[0])*(q.a[2]-p.a[2])-(p.b[2]-p.a[2])*(q.a[0]-p.a[0])<0;up?T_.ix.push(v[0],v[1],v[2],v[0],v[2],v[3]):T_.ix.push(v[2],v[1],v[0],v[3],v[2],v[0]);
    const o=[p.a,p.b,q.b,q.a].map(z=>K_.v({position:[z[0],z[1]-.55,z[2]],normal:[0,-1,0]}));K_.quad(...o);K_.quad(o[3],o[2],o[1],o[0]);
    GND.rb.add(Math.min(a[0],b[0])-w,Math.min(a[2],b[2])-w,Math.max(a[0],b[0])+w,Math.max(a[2],b[2])+w,{X:b[0]-tx*(i===use.length-2?.5:0),Z:b[2]-tz*(i===use.length-2?.5:0),ax:tx,az:tz,bx:tx,bz:tz,ga:(b[1]-a[1])/l,gb:(b[1]-a[1])/l,x:a[0],z:a[2],y:a[1],y1:b[1],tx,tz,l,w,r:R,i:0,tu:false})}
  // 兩端收口：來車側矮胸牆、洞側鋼板護欄（只有碰撞，模型在 lmNangang）
  for(const[q,m,h]of[[use[0],0,.85],[use.at(-1),1,.95]]){const n=m?use.at(-2):use[1],dx=n.a[0]-q.a[0],dz=n.a[2]-q.a[2],l=Math.hypot(dx,dz),nx=dx/l,nz=dz/l;WD.walls.add(q.a[0],q.a[2],q.b[0],q.b[2],{x:q.a[0],z:q.a[2],X:q.b[0],Z:q.b[2],nx,nz,y0:q.a[1]-1,y1:q.a[1]+h,bar:1,th:.3});
    if(m){const P=(o,y,k)=>[o[0]-nx*k,o[1]+y,o[2]-nz*k],F=(Q,nn)=>{const v=Q.map(z=>K_.v({position:z,normal:nn}));K_.quad(...v);K_.quad(v[3],v[2],v[1],v[0])},a=q.a.map((v,i)=>lerp(v,q.b[i],.2)),b=q.a.map((v,i)=>lerp(v,q.b[i],.8));F([P(a,-.5,0),P(b,-.5,0),P(b,.95,0),P(a,.95,0)],[nx,0,nz]);F([P(a,.95,0),P(b,.95,0),P(b,.95,.34),P(a,.95,.34)],[0,1,0]);F([P(a,.95,.34),P(b,.95,.34),P(b,-.5,.34),P(a,-.5,.34)],[-nx,0,-nz])}}
  WD.n5use=[use[0].d,use.at(-1).d]}
// W 型鋼板護欄：波形鋼板加方形立柱（每 2 m 一支），地面段匝道用（街景）
function wBeam(g,V,nn,ni,fl,s0,s1,at){const Q=[[.17,.46],[.10,.53],[.17,.60],[.17,.63],[.10,.70],[.17,.77]];for(let k=0;k<Q.length-1;k++){const[a,h]=Q[k],[b,q]=Q[k+1],dy=q-h,dx=b-a,l=Math.hypot(dx,dy),n=[ni[0]*dy/l,dx/l,ni[2]*dy/l],v=[V(0,a,h),V(1,a,h),V(1,b,q),V(0,b,q)].map(p=>g.v({position:p,normal:n}));fl?g.quad(...v):g.quad(v[3],v[2],v[1],v[0])}
  for(let s=Math.ceil(s0/2)*2;s<s1;s+=2){const t=(s-s0)/(s1-s0),d=.055/(s1-s0),P=(e,o,h)=>at(clamp(t+e*d),o,h);for(const[a,b]of[[[-1,.19],[1,.19]],[[1,.19],[1,.31]],[[1,.31],[-1,.31]],[[-1,.31],[-1,.19]]])g.quad(...[P(...a,-.35),P(...b,-.35),P(...b,.74),P(...a,.74)].map(p=>g.v({position:p,normal:a[1]===b[1]?(a[1]<.2?ni:nn):[-nn[2]*a[0],0,nn[0]*a[0]]})))}}
function xwDeck(r,G){const P=r.p,N=r.nr,n=P.length,w=r.w,WV=r.wv||P.map(()=>w),MW=(i,o)=>Math.abs(o)<=w?o*WV[i]/w:o+Math.sign(o)*(WV[i]-w),bw=.38,hB=.95,V=(i,o,y)=>{o=MW(i,o);return[P[i][0]+N[i][0]*o,r.bk?y+r.bk[i]*o:y,P[i][2]+N[i][1]*o]};
  const gr=P.map(p=>Math.max(GND.terr(p[0],p[2]),-3)),tu=i=>!!(r.tn&&r.tn[i]&&r.tn[i+1]);
  const TH=P.map((p,i)=>xwTh(r.t,p[1],gr[i])),lo=i=>P[i][1]-gr[i]<.4&&P[i+1][1]-gr[i+1]<.4,xU=i=>[0,.5,1].some(f=>[0,-1,1].some(o=>{const c=lerp(P[i][0],P[i+1][0],f)+N[i][0]*WV[i]*o,d=lerp(P[i][2],P[i+1][2],f)+N[i][1]*WV[i]*o,y=lerp(P[i][1],P[i+1][1],f);return GND.rib(c,d,y-5.9,1.6,r)})),sol=i=>!lo(i)&&!((r.em?.[i]||P[i][1]-gr[i]<3||P[i+1][1]-gr[i+1]<3)&&xU(i))&&(r.em?.[i]||P[i][1]-gr[i]<3||P[i+1][1]-gr[i+1]<3)&&gr[i]>-.5&&gr[i+1]>-.5;
  const mid=i=>G.con.g((P[i][0]+P[i+1][0])/2,(P[i][2]+P[i+1][2])/2),quad=(g,a,b,c,d,nn,fl)=>{const v=[a,b,c,d].map(q=>g.v({position:q,normal:nn,color:[1,1,1]}));fl?g.quad(v[3],v[2],v[1],v[0]):g.quad(...v)};
  // 與別條橋面重疊、同高的側邊開口（分合流）
  const joins=M.paintJoins?.[r.ri]||[];
  // 由接頭統一畫線的橋面範圍（deck_joints.py）：這一段橋面自己不畫任何線
  const BLK=M.deckBlank?.[r.ri],noP=i=>!!BLK&&BLK.some(([a,b])=>r.s[i]>a-.05&&r.s[i+1]<b+.05);
  const joining=(i,side)=>joins.some(([start,end,dir])=>(!dir||side===dir)&&r.s[i]<end&&r.s[i+1]>start);
  // 護欄開口決定碰撞；標線轉接另算，避免因裁切油漆移除護欄。
  const joinPaint=(i,side)=>op[side][i]===true||joining(i,side)||noP(i);
  // 左側開口緊鄰的是對向橋面：不是可以變換的車道，仍畫黃實線
  const opp=i=>{if(!DECK2(r.t))return false;const f=WV[i]+.35,x=(P[i][0]-N[i][0]*f+P[i+1][0]-N[i+1][0]*f)/2,z=(P[i][2]-N[i][1]*f+P[i+1][2]-N[i+1][1]*f)/2,q=GND.rib(x,z,(P[i][1]+P[i+1][1])/2,1.3,r);return !!q&&q.s.tx*(P[i+1][0]-P[i][0])+q.s.tz*(P[i+1][2]-P[i][2])<0};
  const op={},KS_=20;for(const sd of[-1,1]){op[sd]=[];for(let i=0;i<n-1;i++){const H=[];for(let k=0;k<KS_;k++){const f=(k+.5)/KS_,o=WV[i]+.2,o1=WV[i+1]+.2,x=lerp(P[i][0]+N[i][0]*o*sd,P[i+1][0]+N[i+1][0]*o1*sd,f),z=lerp(P[i][2]+N[i][1]*o*sd,P[i+1][2]+N[i+1][1]*o1*sd,f),y=lerp(P[i][1],P[i+1][1],f),q=GND.rib(x,z,y,1.3,r);if(q&&Math.abs(q.y-y)<1.3&&Math.abs(q.lat)<q.s.w-(q.s.r.ri<r.ri?-.16:.1))H.push(1);else H.push(0)}
    // 只有一部分落在別條橋面上：保留另一部分的護欄
    const c=H.filter(v=>!v).length;let R=null;if(c>1&&c<KS_){let a=0,b=0;for(let k=0,t=0;k<=KS_;k++)if(k<KS_&&!H[k])t++;else{if(t>b-a){a=k-t;b=k}t=0}const gE=Math.max(1/KS_,.95/((r.s[i+1]-r.s[i])||1));R=[a?a/KS_+gE:0,b<KS_?b/KS_-gE:1];if(R[1]-R[0]<.12)R=null}
    // 端點接在別條橋面上：端角會斜插進對方車道，護欄提早 1.2 m 收尾
    if(c>1&&(i===0||i===n-2)){const L=r.s[i+1]-r.s[i],e=i===0?0:n-1,u=[(P[i+1][0]-P[i][0])/L,(P[i+1][2]-P[i][2])/L],k=i===0?-1.5:1.5,q=GND.rib(P[e][0]+u[0]*k,P[e][2]+u[1]*k,P[e][1],1,r),mj=M.mj&&r.t==='Q'&&(h=>h&&M.mj.includes(h.s.r.ri))(GND.rib(P[e][0]+u[0]*k+N[e][0]*WV[e]*.5*sd,P[e][2]+u[1]*k+N[e][1]*WV[e]*.5*sd,P[e][1],1,r))/* 中央匝道頂端接著兩片匝道面，中線正好是接縫 */;if(mj||q&&Math.abs(q.lat)<q.s.w-.5){const d=Math.min(.45,1.2/L);if(c===KS_)R=[0,1];if(!R);else if(i===0)R[0]=Math.max(R[0],d);else R[1]=Math.min(R[1],1-d);if(R&&R[1]-R[0]<.12)R=null}else if(c===KS_)R=null}
    op[sd].push(r.gs?.[sd<0?0:1][i+1]==='o'?true/* 平面路口的中央開口 */:R||(c<KS_))}}
  // 匝道與主線重疊處，匝道面略低，讓主線標線完整
  const under=P.map((p,i)=>{if(DECK2(r.t))return 0;const J=r.jo?.[r.s[i]<r.s[n-1]/2?0:1];for(const o of[0,-WV[i]*.7,WV[i]*.7]){const q=GND.rib(p[0]+N[i][0]*o,p[2]+N[i][1]*o,p[1],1.2,r);if(q&&Math.abs(q.y-p[1])<.6&&(DECK2(q.s.r.t)||q.s.r.ri<r.ri))return J&&DECK2(q.s.r.t)?2:1}return 0});
  const T_=P.map((p,i)=>[p[0],p[1]<.03?Math.max(p[1],0)+.014:p[1]+(under[i]===2||under[i-1]===2||under[i+1]===2?.02:under[i]||under[i-1]||under[i+1]?-.03:0),p[2],r.bk?r.bk[i]:0]);
  const KN=n=>r.t==='Q'?[0,1,w-.9,RF.DECK|RF.DY]:n<2?[0,1,2.1,RF.DECK]:[0,n,n===2&&!DECK2(r.t)?3.6:3.5,RF.DECK|RF.OW],LN=i=>r.ln?r.ln[i]:r.t==='J'?3:r.t==='K'?2:1;
  // 輔助車道段：車道數比前後任一側的路段多，且段長不到 400 m → 最外側車道線畫粗短虛線（穿越虛線）
  const auxAt=i=>{if(r.ax)return !!r.ax[i];const v=LN(i);{const q=xaPrep(r),s=r.s[i];let b=null,d=260;for(const[c,f]of q){const e=Math.abs(c-s);if(e>=d)continue;let k=0;while(k<n-2&&r.s[k+1]<c)k++;if(LN(k+1)===v){d=e;b=f}}if(b!==null)return !!b}let a=i,b=i;while(a>1&&LN(a-1)===v)a--;while(b<n-1&&LN(b+1)===v)b++;return r.s[b]-r.s[a-1]<400&&(a>1&&LN(a-1)<v||b<n-1&&LN(b+1)<v)};
  r.js=xwJoint(r,i=>!tu(i)&&!lo(i)&&!sol(i)&&!under[i]&&!under[i+1]);
  // 中央匝道接口的匝道面和主線是同一片橋面：伸縮縫接著旁邊主線的那一道
  if(M.mj?.includes(r.ri)){r.js=r.js.map(()=>null);for(const m of WD.rib)if(DECK2(m.t)&&m.js)for(const j of m.js){if(!j)continue;const c=ribAt(m,j.s),q=ribNear(r,c.x,c.z);if(!q||q.s<.6||q.s>r.s[n-1]-.6||Math.abs(ribAt(r,q.s).y-c.y)>.5||q.d>ribW(m,j.s)+ribW(r,q.s)+.5)continue;let i=0;while(i<n-2&&r.s[i+1]<q.s)i++;r.js[i]={s:q.s,k:j.k}}}
  for(let a=0;a<n-1;){let b=a+1;while(b<n-1&&r.s[b]-r.s[a]<170&&LN(b+1)===LN(a+1)&&noP(b)===noP(a))b++;const K=!noP(a)&&DECK2(r.t)&&LN(a+1)===1?[0,1,3.5,RF.DECK|RF.OW]/* 縮成一線時仍要畫出路肩，外側邊線才接得上 */:KN(noP(a)?1:LN(a+1)),_h=(HWY(r)&&(K[3]|=RF.HWY),DECK2(r.t)&&K[3]&RF.OW&&(K[3]|=RF.YL,K[0]=-r.sd),DECK2(r.t)&&!noP(a)&&LN(a+1)>1&&auxAt(a+1)&&(K[3]|=RF.AX)),g=G.top.g((P[a][0]+P[b][0])/2,(P[a][2]+P[b][2])/2);
    const skip=i=>r.n!=='環河快速道路'&&P[i][1]<.03&&P[i-1][1]<.03&&onLane(P[i][0],P[i][2])&&onLane(P[i-1][0],P[i-1][2]);
    const SV=r.shv||P.map((p,i)=>shOf(WV[i],LN(Math.max(i,1)))),PP=T_.slice(a,b+1),NN=N.slice(a,b+1),SS=r.s.slice(a,b+1);
    const shoulder=(r.shr||SV).slice(a,b+1);if(r.shr){K[3]|=RF.SV;K[0]=-r.sd}
    if(r.sh0?.[a]!==undefined)shoulder[0]=r.sh0[a]; // 車道由匝道接手：前後兩段共用同一個頂點，邊線在這裡換線（laneTaper）
    ribbonGeo(g,PP,NN,SS,WV.slice(a,b+1),K,i=>{const k=Math.max(0,a+i-1);return[P[0][1]-gr[0]<.35?r.s[0]:-1e5,P[n-1][1]-gr[n-1]<.35?r.s[n-1]:1e5,(noP(k)?4:0)+(joinPaint(k,-1)&&r.n!=='國道5號'&&!opp(k)?1:0)+(joinPaint(k,1)?2:0),r.js[k]?.s??-1]},K[3]&(RF.YL|RF.SV)?shoulder:r.sd,4,i=>skip(a+i),k=>[-N[a+k][0]*0,0,0]);a=b}
  const fam=DECK2(r.t)?r.n:(()=>{for(const j of[0,n-1]){const q=GND.rib(P[j][0],P[j][2],P[j][1],1.5,r);if(q&&DECK2(q.s.r.t)&&Math.abs(q.y-P[j][1])<1.5)return q.s.r.n}})(),MAIN=DECK2(r.t),FR=MAIN?null:WD_ribs(r,fam),KS={'-1':[],1:[]},FC=[];
  const GR_=(i,sd)=>r.gs?.[sd<0?0:1][i+1]||'.',GQ=(i,sd)=>{const q=GR_(i,sd);return GMD[q]?'m':q==='k'?'l':q}; // 街景指定的護欄：w 鋼板 m 對向共用的中央護欄（G／C／S＝加遮光板 g／c／s）l 矮路緣 0–9 隔音牆 c/g/s 遮光板 n 確認沒有遮光板
  // 左側緊鄰對向橋面＝中央護欄；外側離別的橋面夠遠、（非全線者）附近有建物才設隔音牆
  const side=(i,sd)=>{const sm=(r.s[i]+r.s[i+1])/2,m=o=>[(P[i][0]+P[i+1][0])/2+N[i][0]*o*sd,(P[i][2]+P[i+1][2])/2+N[i][1]*o*sd,(P[i][1]+P[i+1][1])/2],tx=P[i+1][0]-P[i][0],tz=P[i+1][2]-P[i][2];let c='.';
    {const q=GQ(i,sd);const gm=GMD[GR_(i,sd)];if(gm){KS[sd][i]=gm;return 1}if(q!=='.'){if('wmlon'.includes(q))return 0;KS[sd][i]=GLR(q)?q:+q;return GLR(q)?1:2}if(r.gs&&!MAIN)return 0}
    if(r.sf&&!MAIN){c=r.sf[i]&2&&sd<0?'g':r.sf[i]&4&&sd>0?'3':'.';if(c==='.')return 0;KS[sd][i]=c==='3'?3:c;return c==='3'?2:1}/* 逐段照街景指定 */
    if(MAIN)c=xsAt(r,sm,sd);else if(FR.length){const ck=sm/24|0;if(FC[ck]===undefined){const[x,z]=m(0);let bd=170,v_='.';for(const h of FR){const B=h.bb_??=[Math.min(...h.p.map(p=>p[0]))-170,Math.min(...h.p.map(p=>p[2]))-170,Math.max(...h.p.map(p=>p[0]))+170,Math.max(...h.p.map(p=>p[2]))+170];if(x<B[0]||z<B[1]||x>B[2]||z>B[3])continue;const q=ribNear(h,x,z);if(!q||q.d>bd)continue;const a=xsAt(h,q.s,1),b=xsAt(h,q.s,-1),v=a>='0'&&a<='9'?a:b>='0'&&b<='9'?b:null;if(v){bd=q.d;v_=v}}FC[ck]=v_}c=FC[ck];const[bx,bz]=m(WV[i]+16);if(c!=='.'&&!WD.nearB(bx,bz))c='.'}
    const gl=GLR(c);let NB=0;
    for(const o of sd<0?[1,1.9,2.8,4.4,6,8]:[1,1.9,2.8]){const[x,z,y]=m(WV[i]+o),q=GND.rib(x,z,y,1.4,r);if(!q||Math.abs(q.y-y)>=1.4)continue;const op_=DECK2(q.s.r.t)&&q.s.tx*tx+q.s.tz*tz<0;if(o>=3&&!op_)continue;if(sd<0&&MAIN&&op_){const w=xsAt(q.s.r,q.s.r.s[q.s.i],-1),t=GLR(w);if(gl&&(r.ri<q.s.r.ri||!t)){KS[sd][i]=c;return 1}if(t&&(!gl||r.ri>q.s.r.ri)&&o<4)return 3}if(o<3){if(MAIN&&op_&&c>='0'&&c<='9'){const[u,v,h]=m(WV[i]+.62);if(o>1||!GND.rib(u,v,h,1.4,r)){NB=1;continue}}return 0}}
    if(gl){KS[sd][i]=c;return 1}if(c==='.'||P[i][1]<1.2&&!MAIN)return 0;
    for(const o of NB?[.1]:[.1,.6,1.6]){const[x,z,y]=m(WV[i]+o);for(const h of[-2.4,-.6,1.4,3.4]){const q=GND.rib(x,z,y+h,1.1,r);if(q&&!(NB&&Math.abs(q.y-y)<1.4)&&q.y>y-3.7&&q.y<y+4.4)return 0}}KS[sd][i]=+c;return 2};
  const SD_={};for(const sd of[-1,1]){const a=SD_[sd]=[];for(let i=0;i<n-1;i++)a.push(side(i,sd));for(let i=1;i<n-2;i++)if(!a[i]&&a[i-1]===2&&a[i+1]===2&&!MAIN){a[i]=2;KS[sd][i]=KS[sd][i-1]}for(let i=0;i<n-1;){let j=i;while(j<n-1&&a[j]===a[i])j++;if(a[i]===2&&r.s[j]-r.s[i]<14)for(let k=i;k<j;k++)a[k]=0;i=j}}
  for(const sd of[-1,1])for(let i=0;i<n-1;i++){const gq=GQ(i,sd),WB=gq==='w',LC=gq==='l'||!!(r.sf&&r.sf[i]&(sd>0?8:16))/* 矮路緣護欄，街景逐段指定 */,hB=WB?-.03:GR_(i,sd)==='k'?.18:LC?.4:gq==='m'?.82:.95,L=lo(i),S=sol(i),tn=tu(i),OR=op[sd][i],O=OR===true,fr=OR&&!O?OR:[0,1],Vf=(j,o,y)=>{if(fr[j]===j)return V(i+j,o,y);const a=V(i,o,0),b=V(i+1,o,0),f=fr[j];return[lerp(a[0],b[0],f),y,lerp(a[2],b[2],f)]},g=mid(i),up=[0,1,0],nn=[N[i][0]*sd,0,N[i][1]*sd],ni=[-nn[0],0,-nn[2]],Y0=P[i][1],Y1=P[i+1][1],y0=lerp(Y0,Y1,fr[0]),y1=lerp(Y0,Y1,fr[1]),Z=(o,d,u)=>u?[V(i,sd*o,Y0+(d===-99?-TH[i]:d)),V(i+1,sd*o,Y1+(d===-99?-TH[i+1]:d))]:[Vf(0,sd*o,y0+d),Vf(1,sd*o,y1+d)];
    const ST=(g,oa,da,ob,db,nv,fl)=>{const u=db===-99,[a,b]=Z(oa,da,u),[d,c]=Z(ob,db,u);quad(g,a,b,c,d,nv,fl)};const GL_=L&&(DECK2(r.t)||LC||WB||gq==='m')&&!O&&[0,1].every(k=>{const q=V(i+k,sd*(w+.3),0);return!onLane(q[0],q[2],.6)&&GND.walk(q[0],q[2])<.05}); // 貼地的主線同樣要有護欄
    if(L&&!GL_||tn)continue;const f=sd<0;
    if(!O){ST(g,w,hB,w+bw,hB,up,f);ST(g,w,-.02,w,hB,ni,f);if(!S){ST(g,w+bw,hB,w+bw,-.05,nn,f);ST(g,w+bw,-.05,w+bw,-.5,nn,f)}const K_=SD_[sd][i],R=G.rail.g(P[i][0],P[i][2]);if(K_===1){const A=G.agp.g(P[i][0],P[i][2]);const gk=KS[sd][i];if(gk==='s'){const g=G.slv.g(P[i][0],P[i][2]);for(const e of[-.004,bw+.004]){const v=[[0,.03],[1,.03],[1,hB],[0,hB]].map(([j,h])=>g.v({position:Vf(j,sd*(w+e),(j?y1:y0)+h),normal:e<0?ni:nn,aS:[j?r.s[i+1]:r.s[i],h]}));(e<0)===f?g.quad(...v):g.quad(v[3],v[2],v[1],v[0])}}const gp=gk==='g'?2.4:1.4,gl=r.s[i+1]-r.s[i];for(let s=Math.ceil(r.s[i]/gp)*gp;s<r.s[i+1];s+=gp){if(Math.abs((s-17+3600)%36-18)>17.4)continue;const f=(s-r.s[i])/(r.s[i+1]-r.s[i]);if(f<fr[0]||f>fr[1])continue/* 護欄缺口內不放 */;const a=V(i,sd*(w+.2),Y0+hB),b=V(i+1,sd*(w+.2),Y1+hB);antiGlare(A,lerp(a[0],b[0],f),lerp(a[1],b[1],f),lerp(a[2],b[2],f),gk,(P[i+1][0]-P[i][0])/gl,(P[i+1][2]-P[i][2])/gl)}}
      else if(K_===2)noiseWall(G.nw.g(P[i][0],P[i][2]),(o,h,j)=>Vf(j,sd*(w+o),(j?y1:y0)+h),nn,ni,r.s[i],r.s[i+1],KS[sd][i],f,i===0||SD_[sd][i-1]!==2||KS[sd][i-1]!==KS[sd][i]||op[sd][i-1]===true,i===n-2||SD_[sd][i+1]!==2||KS[sd][i+1]!==KS[sd][i]||op[sd][i+1]===true);
      else if(WB)wBeam(R,(j,o,h)=>Vf(j,sd*(w+o),lerp(y0,y1,j)+h),nn,ni,f,r.s[i],r.s[i+1],(t,o,h)=>{const a=Vf(0,sd*(w+o),y0+h),b=Vf(1,sd*(w+o),y1+h);return[0,1,2].map(k=>lerp(a[k],b[k],t))});
      else if(!K_&&!r.em?.[i]&&!LC&&gq!=='m'){ST(R,w+.1,hB+.28,w+.24,hB+.28,up,f);ST(R,w+.1,hB+.2,w+.1,hB+.28,ni,f);ST(R,w+.24,hB+.28,w+.24,hB+.2,nn,f)}
      // 護欄頂部反光導標點位（標準水泥護欄且未設遮光板／隔音牆／鋼板）
      if(!WB&&!LC&&!K_&&hB>.7){
        const gp=r.t==='R'?9:14,gl=r.s[i+1]-r.s[i];
        if(gl>.2)for(let s=Math.ceil(r.s[i]/gp)*gp;s<r.s[i+1];s+=gp){
          const u=(s-r.s[i])/gl;if(u<fr[0]+.05||u>fr[1]-.05)continue;
          const a0=V(i,sd*(w+.12),Y0+hB),b0=V(i+1,sd*(w+.12),Y1+hB);
          (WD.barRef??=[]).push({x:lerp(a0[0],b0[0],u),y:lerp(a0[1],b0[1],u),z:lerp(a0[2],b0[2],u),a:Math.atan2(-(P[i+1][0]-P[i][0])/gl,-(P[i+1][2]-P[i][2])/gl),e:[sd<0?1:r.t==='R'?1:.95,sd<0?.74:r.t==='R'?.24:.97,sd<0?.08:r.t==='R'?.08:1,0]});
        }
      }
      const a=Vf(0,sd*(w+.02),y0),b=Vf(1,sd*(w+.02),y1);WD.walls.add(a[0],a[2],b[0],b[2],{x:a[0],z:a[2],X:b[0],Z:b[2],nx:ni[0],nz:ni[2],y0:Math.min(y0,y1)-1,y1:Math.max(y0,y1)+(K_===2?3:1.1),bar:1,th:.3})}
    else if(!S)ST(g,w+bw,-.05,w+bw,-.5,nn,f);
    if(S&&OR&&!O)ST(g,w+bw,hB,w+bw,-.05,nn,f);
    if(S){const t=O||OR?-.05:hB,A=V(i,sd*(w+bw),Y0+t),B=V(i+1,sd*(w+bw),Y1+t),C=V(i+1,sd*(w+bw),gr[i+1]-.6),D=V(i,sd*(w+bw),gr[i]-.6);quad(g,A,B,C,D,nn,f);
      /* 只開一部分缺口時，牆也只放到缺口邊，否則開口裡會留下看不見的牆 */if(OR&&!O){const a=Vf(0,sd*(w+bw),0),b=Vf(1,sd*(w+bw),0);A[0]=a[0];A[2]=a[2];B[0]=b[0];B[2]=b[2]}
      if(!O)WD.walls.add(A[0],A[2],B[0],B[2],{x:A[0],z:A[2],X:B[0],Z:B[2],nx:nn[0],nz:nn[2],y0:Math.min(gr[i],gr[i+1])-1,y1:Math.max(y0,y1)+.9,bar:1,th:.3})}
    else if(!L){const gk=r.gs?.[2]?.[i+1];if(gk==='s'){const A=G.agp.g(P[i][0],P[i][2]),C_=[.30,.31,.30],q=(oa,da,ob,db,nv,cc=C_)=>{const[a,b]=Z(oa,da,da===-99),[d,c]=Z(ob,db,db===-99),v=[a,b,c,d].map(p=>A.v({position:p,normal:nv,color:cc}));f?A.quad(v[3],v[2],v[1],v[0]):A.quad(...v)};const W0=w*.74,W1=w*.60,W2=w*.17;ST(g,w+bw,-.5,W0,-.62,[0,-1,0],f);q(W0,-.62,W1,-99,[nn[0]*.94,-.34,nn[2]*.94]);q(W1,-99,W2,-99,[0,-1,0]);q(W2,-99,W2,-.62,[-nn[0],0,-nn[2]]);q(W2,-.62,0,-.62,[0,-1,0],[.13,.13,.125])}else if(gk==='r'||gk==='e'){const A=G.agp.g(P[i][0],P[i][2]),q=(oa,da,ob,db,nv)=>{const[a,b]=Z(oa,da,da===-99),[d,c]=Z(ob,db,db===-99),v=[a,b,c,d].map(p=>A.v({position:p,normal:nv,color:gk==="e"?[.022,.085,.045]:[.27,.022,.016]}));f?A.quad(v[3],v[2],v[1],v[0]):A.quad(...v)};ST(g,w+bw,-.5,w+bw-.5,-.5,[0,-1,0],f);q(w+bw-.5,-.5,w+bw-.5,-99,nn);q(w+bw-.5,-99,w*.55-.02,-99,[0,-1,0])}else ST(g,w+bw,-.5,w*.55,-99,[nn[0]*.6,-.8,nn[2]*.6],f)}}
  for(let i=0;i<n-1;i++){const g=mid(i);if(!lo(i)&&!sol(i)&&!tu(i)&&r.gs?.[2]?.[i+1]!=='s')quad(g,V(i,-w*.55,P[i][1]-TH[i]),V(i+1,-w*.55,P[i+1][1]-TH[i+1]),V(i+1,w*.55,P[i+1][1]-TH[i+1]),V(i,w*.55,P[i][1]-TH[i]),[0,-1,0],false);
    // 擋土牆段的端牆
    for(const[q,j]of[[i-1,i],[i+1,i+1]])if(sol(i)&&(q<0||q>=n-1||!sol(q)&&!lo(q))&&P[j][1]-gr[j]>.4){const s=j===i?-1:1,tx=(P[i+1][0]-P[i][0]),tz=(P[i+1][2]-P[i][2]),l=Math.hypot(tx,tz)||1,W=w+bw;quad(g,V(j,-W,P[j][1]-.05),V(j,W,P[j][1]-.05),V(j,W,gr[j]-.6),V(j,-W,gr[j]-.6),[tx/l*s,0,tz/l*s],s<0)}}
  // 隧道
  if(r.tn){WD.port??=[];const sec=[],M_=14;for(let k=0;k<=M_;k++){const a=PI*k/M_;sec.push(k===0?[-w-.1,-.05]:k===M_?[w+.1,-.05]:[-Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.6*(w+.1),3.3+Math.sin(a)*2.9])}
   const tCol=(k,qy)=>k<2||k>sec.length-4?(qy<1.25?[.50,.48,.44]:[.85,.83,.77]):(Math.abs(k-M_/2)<2.5?[.52,.51,.48]:[.42,.42,.41]);
   for(let i=0;i<n-1;i++){if(!tu(i))continue;const g=G.tun.g(P[i][0],P[i][2]),pt=(j,q)=>{const o=MW(j,q[0]);return[P[j][0]+N[j][0]*o,P[j][1]+q[1],P[j][2]+N[j][1]*o]};
     for(let k=0;k<sec.length-1;k++){const a=sec[k],b=sec[k+1],ax=a[0]-b[0],ay=a[1]-b[1],l=Math.hypot(ax,ay)||1,n0=[-N[i][0]*ay/l,ax/l,-N[i][1]*ay/l],ca=tCol(k,a[1]),cb=tCol(k,b[1]),v=[g.v({position:pt(i,a),normal:n0,color:ca}),g.v({position:pt(i+1,a),normal:n0,color:ca}),g.v({position:pt(i+1,b),normal:n0,color:cb}),g.v({position:pt(i,b),normal:n0,color:cb})];g.quad(v[0],v[1],v[2],v[3]);g.quad(v[3],v[2],v[1],v[0])}
     for(const sd of[-1,1]){const o=sd*(w-.1),a=V(i,o,0),b=V(i+1,o,0);WD.walls.add(a[0],a[2],b[0],b[2],{x:a[0],z:a[2],X:b[0],Z:b[2],nx:-N[i][0]*sd,nz:-N[i][1]*sd,y0:Math.min(P[i][1],P[i+1][1])-1,y1:P[i][1]+5,bar:1})}
     if(i%2===0)(WD.tl??=[]).push([P[i],P[i+1],N[i],5.9]);
     (WD.tunSegs??=[]).push({r,a:P[i],b:P[i+1],na:N[i],nb:N[i+1],s0:r.s[i],s1:r.s[i+1],w:Math.min(WV[i],WV[i+1]),hc:6.2,und:0,ow:1,ln:LN(i+1),fast:1});
     // 洞門
     for(const[q,j,s]of[[i-1,i,-1],[i+1,i+1,1]])if(!(q>=0&&q<n-1&&tu(q))){const tx=P[i+1][0]-P[i][0],tz=P[i+1][2]-P[i][2],l=Math.hypot(tx,tz)||1,nv=[tx/l*s,0,tz/l*s],c=mid(i),ext=sd=>{for(let e=.7;e<=3.5;e+=.35){const o=sd*(WV[j]+e),x=P[j][0]+N[j][0]*o,z=P[j][2]+N[j][1]*o,q=GND.rib(x,z,P[j][1]+3,3,r);if(q&&Math.abs(q.y-P[j][1])<6)return w+Math.max(.3,e-.5)}return w+3.2},eL=-ext(-1),eR=ext(1),H=8.2,ou=q=>[clamp(q[0]*1.6,eL,eR),q[1]>1.7?H:q[1]];
        for(let k=0;k<sec.length-1;k++){const a=sec[k],b=sec[k+1],A=k===0?[eL,-.6]:[lerp(eL,eR,(k)/(sec.length-1)),H],B=k===sec.length-2?[eR,-.6]:[lerp(eL,eR,(k+1)/(sec.length-1)),H];const v=[pt(j,a),pt(j,b),pt(j,B),pt(j,A)].map(q=>[q[0]+nv[0]*.12,q[1],q[2]+nv[2]*.12]);quad(c,...v,nv,s>0)}
        quad(c,...[[eL,-.6],[eL,H],[lerp(eL,eR,1/(sec.length-1)),H],sec[0]].map(q=>pt(j,q)).map(q=>[q[0]+nv[0]*.12,q[1],q[2]+nv[2]*.12]),nv,s>0);quad(c,...[[eR,-.6],[eR,H],[lerp(eL,eR,1-1/(sec.length-1)),H],sec.at(-1)].map(q=>pt(j,q)).map(q=>[q[0]+nv[0]*.12,q[1],q[2]+nv[2]*.12]),nv,s<0);
        if(s<0)(WD.tunPortals??=[]).push({x:P[j][0],y:P[j][1]+6.95,z:P[j][2],nx:nv[0],nz:nv[2],fast:1});
        const gy=(P[i+1][1]-P[i][1])/l;WD.port.push([new T.Vector4(P[j][0],P[j][2],tx/l,tz/l),new T.Vector4(P[j][1],gy,17,WV[j]+.25)])}}}
  shutEnds(r)}
// 橋墩：先單柱（可偏心），不行就用跨街的門架；都避開車道、下層橋面與建物
// 捷運紅線：M.red.p＝[x×10,z×10,軌面×100,軌距心×100,跨水]…，每 4 m 一點
function redPts(){if(!M.red)return null;if(redPts.L)return redPts.L;const q=M.red.p,L=[];for(let i=0;i<q.length;i+=5)L.push([q[i]/10,q[i+2]/100,q[i+1]/10,0,0,0,q[i+3]/100,q[i+4]]);
  for(let i=0;i<L.length;i++){const a=L[Math.max(0,i-1)],c=L[Math.min(L.length-1,i+1)],l=Math.hypot(c[0]-a[0],c[2]-a[2])||1;L[i][3]=-(c[2]-a[2])/l;L[i][4]=(c[0]-a[0])/l;if(i)L[i][5]=L[i-1][5]+Math.hypot(L[i][0]-L[i-1][0],L[i][2]-L[i-1][2])}return redPts.L=L}
// 先登錄淨空：國道橋墩、路燈、行道樹、招牌都讓開
function redOcc(){const L=redPts();if(!L)return;for(let i=0;i<L.length-1;i+=2){const a=L[i],c=L[Math.min(L.length-1,i+2)],w=Math.max(a[6],c[6])+2.45,y=Math.min(a[1],c[1]);OCC.put([[a[0]-a[3]*w,a[2]-a[4]*w],[c[0]-c[3]*w,c[2]-c[4]*w],[c[0]+c[3]*w,c[2]+c[4]*w],[a[0]+a[3]*w,a[2]+a[4]*w]],y<3.2?-1:y-2.05,Math.max(a[1],c[1])+4.2,'r')}}
function xwPiers(RB,G){const BH=new Hash(24);for(const b of M.bld){const q=b[6];let a=1e9,c=1e9,d=-1e9,f=-1e9;for(let i=0;i<q.length;i+=2){a=Math.min(a,q[i]);d=Math.max(d,q[i]);c=Math.min(c,q[i+1]);f=Math.max(f,q[i+1])}BH.add(a/10,c/10,d/10,f/10,q)}
  const inB=(x,z)=>{const l=BH.at(x,z);if(l)for(const q of l)if(GND.pip([q],x*10,z*10))return true;return false};
  const free=(x,z,a,top)=>{for(const[u,v]of[[0,0],[a,a],[-a,a],[a,-a],[-a,-a],[a,0],[-a,0],[0,a],[0,-a],[a,a/2],[a,-a/2],[-a,a/2],[-a,-a/2],[a/2,a],[-a/2,a],[a/2,-a],[-a/2,-a]]){const X=x+u,Z=z+v;if(inB(X,Z))return false;if(!inMed(X,Z)&&onLane(X,Z,.3))return false;const l=GND.rb.at(X,Z);if(l)for(const s of l){const dx=X-s.x,dz=Z-s.z,t=dx*s.tx+dz*s.tz;if(t<-1||t>s.l+1||Math.abs(dx*-s.tz+dz*s.tx)>s.w+.5)continue;if(s.y+(s.y1-s.y)*clamp(t/s.l)<top-.6)return false}}return !OCC.hit(OCC.circ(x,z,a),0,top-.3,'rbls',.02)};
  // 帽梁下方須保有淨空
  const under=(A,B,y,r)=>{const L=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.max(1,Math.ceil(L/.4));for(let i=0;i<=n;i++){const x=lerp(A[0],B[0],i/n),z=lerp(A[1],B[1],i/n),l=GND.rb.at(x,z);if(l)for(const s of l){if(s.r===r)continue;const dx=x-s.x,dz=z-s.z,t=dx*s.tx+dz*s.tz;if(t<0||t>s.l||Math.abs(dx*-s.tz+dz*s.tx)>s.w+.4)continue;const h=s.y+(s.y1-s.y)*t/s.l;if(h>y-4.5&&h<y+3.2)return false}if(onLane(x,z)&&y<4.4)return false}return true};
  const box=(g,x,z,nx,nz,a,b,y0,y1,x2=x,z2=z,a2=a)=>{const tx=nz,tz=-nx,c=(X,Z,a,y)=>[[-a,-b],[a,-b],[a,b],[-a,b]].map(([u,v])=>[X+nx*u+tx*v,y,Z+nz*u+tz*v]),A=c(x,z,a,y0),B=c(x2,z2,a2,y1);const F=(p,nn)=>{const v=p.map(q=>g.v({position:q,normal:nn}));g.quad(...v)};for(let k=0;k<4;k++){const m=(k+1)%4,q=[[-tx,0,-tz],[nx,0,nz],[tx,0,tz],[-nx,0,-nz]][k];F([A[k],A[m],B[m],B[k]],q)}F([A[0],A[3],A[2],A[1]],[0,-1,0]);F([B[0],B[1],B[2],B[3]],[0,1,0])};
  const STL=(x,z)=>{const A=G.agp.g(x,z);return{v:o=>A.v({...o,color:[.40,.41,.41]}),quad:(...a)=>A.quad(...a)}},ST2=(r,s)=>{let i=0;while(i<r.s.length-2&&r.s[i+1]<s)i++;return r.gs?.[2]?.[i+1]==='s'};let sf=0;
  const col=(x,z,nx,nz,pw,y1,rn='',pidx=0)=>{const g=sf?STL(x,z):G.con.g(x,z),gy=Math.min(GND.terr(x,z),0.15),pb=pw*.85;box(g,x,z,nx,nz,pw,pb,gy-1,y1);const tx=nz,tz=-nx,W=(u,v)=>[x+nx*u+tx*v,z+nz*u+tz*v];
    for(const[a,b,qx,qz]of[[W(-pw,-pb),W(pw,-pb),-tx,-tz],[W(pw,-pb),W(pw,pb),nx,nz],[W(pw,pb),W(-pw,pb),tx,tz],[W(-pw,pb),W(-pw,-pb),-nx,-nz]])WD.walls.add(a[0],a[1],b[0],b[1],{x:a[0],z:a[1],X:b[0],Z:b[1],nx:qx,nz:qz,y0:gy-1,y1:y1,bar:1});
    if(/^市民高架/.test(rn)&&y1>3){      // 市民高架：街景的墩腳是一圈長短不一的木樁，不是黃黑護套
      const A=G.agp.g(x,z),WP=o=>A.v({...o,color:WC});let WC,i=0;const g2={v:WP,quad:(...q)=>A.quad(...q)};for(let k=0;k<4;k++){const al=k%2===0,hl=(al?pw:pb)+.15,of=(al?pb:pw)+.15,sg=k<2?-1:1,n=Math.round(hl*2/.175);for(let j=0;j<=n;j++,i++){const u=-hl+hl*2*j/n,c=al?W(u,of*sg):W(of*sg,u),r=hash2(x+i*1.7,z+i),v=.085+.085*r;WC=[v*1.25,v*.98,v*.70];al?box(g2,c[0],c[1],nx,nz,.052,.022,gy-.1,gy+1.12+.42*hash2(z+i,x)):box(g2,c[0],c[1],nx,nz,.022,.052,gy-.1,gy+1.12+.42*hash2(z+i,x))}}
    }else{const y0=gy+.12,yy=y0+1.35;if(y1>yy+.4){const A=pw+.018,B=pb+.018,C=[W(-A,-B),W(A,-B),W(A,B),W(-A,B)],sl=G.slv.g(x,z);let s0=0;for(let k=0;k<4;k++){const a=C[k],b=C[(k+1)%4],l=Math.hypot(b[0]-a[0],b[1]-a[1]),q=[[-tx,-tz],[nx,nz],[tx,tz],[-nx,-nz]][k];const v=[[a,0,y0],[b,l,y0],[b,l,yy],[a,0,yy]].map(([p,s,y])=>sl.v({position:[p[0],y,p[1]],normal:[q[0],0,q[1]],aS:[s0+s,y-y0]}));sl.quad(v[0],v[1],v[2],v[3]);sl.quad(v[3],v[2],v[1],v[0]);s0+=l}}}
    if(y1-gy>3.3&&gy>-.4)(WD.pierMeta??=[]).push({x,z,nx,nz,tx,tz,pw,pb,gy,y1,rn,pidx});
    OCC.put([W(-pw-.18,-pb-.18),W(pw+.18,-pb-.18),W(pw+.18,pb+.18),W(-pw-.18,pb+.18)],-1,y1,'r');(WD.pil??=[]).push([x,z,pw+.15,y1])};
  let nS=0,nP=0,gap=0;const gaps=WD.pgap=[];
  for(const r of RB){if(!XWY(r.t))continue;const L=r.s.at(-1),big=DECK2(r.t),pw0=big?1.15:.78,sp=big?32:26;let last=0,pSeq=0,pw=pw0,pg=.5;
    const site=s=>{sf=ST2(r,s);const q=ribAt(r,s),w=ribW(r,s);let i=0;while(i<r.s.length-2&&r.s[i+1]<s)i++;if(r.tn&&(r.tn[i]||r.tn[i+1])||r.em?.[i])return'skip';if(pw!==pw0&&!M.pslim.some(b=>q.x>b[0]&&q.x<b[2]&&q.z>b[1]&&q.z<b[3]))return null;if(M.arch&&archSkip(r,q.x,q.z))return'skip';const nx=-q.tz,nz=q.tx,gy=Math.max(GND.terr(q.x,q.z),-3),top=q.y-xwTh(r.t,q.y,gy);if(q.y-gy<3.6)return'skip';const cb=1.35,P=o=>[q.x+nx*o,q.z+nz*o];
      // 主線下已有匝道同高重疊：由主線的墩支撐
      if(!big){const m=GND.rib(q.x,q.z,q.y,1.2,r);if(m&&Math.abs(m.y-q.y)<.8&&DECK2(m.s.r.t))return'skip'}
      const cap=(a,b)=>under(P(a),P(b),top-cb,r)&&!OCC.hit(OCC.rect(q.x,q.z,Math.atan2(-nz,nx),a,b,-pw,pw),top-cb,top-.05,'rbl',.03,r);
      for(const o of[0,.7,-.7,1.4,-1.4,2.1,-2.1,2.8,-2.8,3.4,-3.4,...(pw!==pw0?[3.25,-3.25,3.55,-3.55,3.1,-3.1,3.7,-3.7]:[])]){if(Math.abs(o)>w-.6)continue;const c=P(o);if(!free(c[0],c[1],pw+pg,top)||!cap(-w*.62,w*.62))continue;const g=G.con.g(q.x,q.z),h=Math.min(cb+.35,(top-gy)*.4);col(c[0],c[1],nx,nz,pw,top-h,r.n,++pSeq);box(g,c[0],c[1],nx,nz,pw,pw*.85,top-h,top+.04,q.x,q.z,Math.max(w*.62,Math.abs(o)+pw));const e=Math.max(w*.62,Math.abs(o)+pw);OCC.put([[-e,-pw],[e,-pw],[e,pw],[-e,pw]].map(([u,v])=>[q.x+nx*u+nz*v,q.z+nz*u-nx*v]),top-h,top+.05,'r');nS++;return'ok'}
      // 門架：兩側各找一處能落柱的位置
      const pk=sd=>{for(let o=2.4;o<=17;o+=.6){const c=P(o*sd);if(free(c[0],c[1],pw+pg,top))return o*sd}return null},a=pk(-1),b=pk(1);if(a!==null&&b!==null&&b-a<29&&cap(a-pw,b+pw)){const A=Math.min(a-pw,-w*.55),B=Math.max(b+pw,w*.55),m=(A+B)/2,c=P(m),g=sf?STL(q.x,q.z):G.con.g(q.x,q.z);pSeq++;for(const o of[a,b]){const k=P(o);col(k[0],k[1],nx,nz,pw,top-cb,r.n,pSeq)}box(g,c[0],c[1],nx,nz,(B-A)/2,pw*.9,top-cb,top+.04);OCC.put([[A,-pw],[B,-pw],[B,pw],[A,pw]].map(([u,v])=>[q.x+nx*u+nz*v,q.z+nz*u-nx*v]),top-cb,top+.05,'r');nP++;return'ok'}return null};
    for(let s0=Math.min(8,L/2);s0<L-4;s0+=sp){let k=null;for(const sl of M.pslim?[0,1]:[0]){if(k)break;pw=sl?big?.78:.62:pw0;pg=sl?.3:.5;for(let o=0;o<=sp*.5&&!k;o+=3)for(const s of o?[s0-o,s0+o]:[s0]){if(s<3||s>L-3||s-last<9&&last)continue;k=site(s);if(k){if(k==='ok'){if(s-last>58)gaps.push([r.n,ribAt(r,(s+last)/2),s-last]);last=s}else last=s;break}}}}}
  WD.pierN=[nS,nP]}
const NWMAP=`{float k=floor(vS.z+.5),bl=step(6.5,k)*step(k,7.5);k=mix(k,0.,bl);float u=vS.x,y=vS.y,fu=fwidth(u)+1e-4,fy=fwidth(y)+1e-4;float L=k<.5?2.:k<1.5?2.4:k<2.5?3.:k<4.5?3.6:k<5.5?2.4:k<6.5?3.:k<8.5?2.4:4.,H=k<.5?1.75:k<1.5?2.3:k<2.5?2.7:k<4.5?1.9:k<5.5?2.2:k<6.5?1.9:k<8.5?2.1:1.35;
 float du=abs(fract(u/L+.5)-.5)*L,pw=k<.5?.05:k<1.5?.06:k<2.5?.11:k<4.5?.075:.07;float post=1.-smoothstep(pw-fu*.5,pw+fu*.5,du);vec3 c;float dt=texture2D(uNoise,vec2(u*.11,y*.23)).r,st=texture2D(uNoise,vec2(u*.9,y*.05)).r;
 #define SLAT(p) mix(.5+.5*sin(y*6.2832/(p)),.5,clamp(fy*2.2/(p),0.,1.))
 if(k<.5){vec2 g=vec2(fract(u/.5),fract(y/.29));float f=smoothstep(0.,.09,g.x)*smoothstep(1.,.91,g.x)*smoothstep(0.,.14,g.y)*smoothstep(1.,.86,g.y);f=mix(f,.72,clamp(fy*4.,0.,1.));c=mix(vec3(.38,.37,.32),vec3(.66,.64,.56),f);c=mix(c,vec3(.50,.50,.46),post);c=mix(c,c*vec3(.80,1.08,1.42),bl);}
 else if(k<1.5){float a=step(1.62,y),b=step(y,.62),w=SLAT(.085);float rail=max(max(1.-smoothstep(.035,.035+fy,abs(y-1.62)),1.-smoothstep(.035,.035+fy,abs(y-.62))),step(H-.07,y));c=mix(vec3(.52,.50,.41),vec3(.60,.58,.48),dt);c=mix(c,mix(vec3(.32,.43,.29),vec3(.52,.60,.42),w),a);c=mix(c,mix(vec3(.13,.36,.24),vec3(.24,.52,.36),w),b);c=mix(c,vec3(.17,.43,.28),max(post,rail));}
 else if(k<2.5){float w=SLAT(.18);c=mix(vec3(.46,.56,.63),vec3(.68,.74,.77),w);c=mix(c,vec3(.03,.10,.42),post);}
 else if(k<3.5){float m=abs(fract(y/.475)-.5);float seam=smoothstep(.46,.485,m)*(1.-clamp(fy*4.,0.,1.));c=mix(vec3(.10,.25,.10),vec3(.36,.50,.25),step(.95,y));c*=.92+.16*dt;c=mix(c,c*.7,seam);c=mix(c,vec3(.40,.58,.42),max(post,step(H-.05,y)));}
 else if(k<4.5){float w=SLAT(.24),g=clamp((y-.12)/.72,0.,1.);c=mix(vec3(.50,.52,.50),vec3(.70,.71,.68),w);vec3 gr=mix(vec3(.01,.16,.13),vec3(.36,.55,.28),floor(g*5.)/4.);c=mix(c,gr*(.8+.2*w),step(y,.84));c=mix(c,vec3(.62,.64,.62),max(post*.8,step(H-.05,y)));}
 else if(k<5.5){float a=step(1.66,y),b=step(y,.55),w=SLAT(.075);vec3 l=mix(vec3(.42,.47,.48),vec3(.74,.77,.76),w);c=mix(vec3(.42,.38,.29),vec3(.55,.51,.41),smoothstep(.2,.8,st));c=mix(c,l,max(a,b));float rail=max(max(1.-smoothstep(.04,.04+fy,abs(y-1.66)),1.-smoothstep(.04,.04+fy,abs(y-.55))),step(H-.06,y));c=mix(c,vec3(.68,.69,.65),max(post,rail));}
 else if(k>7.5){float j=floor(u/L+.5),f=0.;if(k<8.5){float q=(mod(j,2.)<.5?1.:-1.)*u+y*1.35,w=fwidth(q)*1.4/.24;f=mix(smoothstep(.18,.32,abs(fract(q/.24)-.5)),.5,clamp(w,0.,1.));}else f=SLAT(.21);c=mix(vec3(.40,.34,.24),vec3(.80,.73,.58),f);c*=.9+.2*dt;c=mix(c,vec3(.19,.115,.065),max(post,max(step(H-.13,y),step(y,.10))));}
 else{float m=abs(fract(y/.62)-.5);float seam=smoothstep(.47,.49,m)*(1.-clamp(fy*4.,0.,1.));c=mix(vec3(.58,.59,.57),vec3(.70,.70,.67),dt);c=mix(c,c*.78,max(seam,post*.6));}
 c*=mix(.72,1.04,smoothstep(0.,.5,y+dt*.35))*mix(.86,1.05,st);diffuseColor.rgb=c;}`;
async function buildRibbons(){
  const RB=M.rib.map(([t,n,ramp,a,meta])=>{let tp=null,mow=0,stub=0;if(t==='T'){tp=meta;meta=null}if(t==='M'){a=catmull(a,0,1,2,3);mow=meta?.[9]||0;stub=meta?.[10]?meta[2]:0;if(mow)meta=null}/* 單行山路：meta 第 9 欄＝[車道數,寬 dm]；第 10 欄＝1：只做頭一段、以紐澤西護欄封閉的支線 */const p=[];for(let i=0;i<a.length;i+=3)p.push([a[i]/10,a[i+2]/100,a[i+1]/10]);const r={t,n:M.names[n],ramp,p:[p[0]],w:(tp?tp[0]/10:mow?mow[1]/10:RW[t])/2};if(mow)r.mow=mow[0];if(stub){r.stub=1;r.shut=stub}if(tp){r.ln=tp[1];r.ow=tp[2];r.m=tp[3]/20;r.hc=tp[4]/100;r.und=tp[5];r.cv=tp[6]}const ix=[0];p.forEach((q,k)=>{const a=r.p.at(-1),l=Math.hypot(q[0]-a[0],q[2]-a[2]);if(l>.5){if(meta&&l>7.5){r.p.push(a.map((v,j)=>(v+q[j])/2));ix.push((ix.at(-1)+k)/2)}r.p.push(q);ix.push(k)}});if(meta){r.shut=meta[2];r.tn=ix.map(k=>meta[1].some(u=>k>=u[0]&&k<=u[1])?1:0);if(meta[3]){r.wv=ix.map(k=>{const a=Math.floor(k),b=Math.min(a+1,meta[3].length-1);return lerp(meta[3][a],meta[3][b],k-a)/20});r.w=Math.max(...r.wv);r.ln=ix.map(k=>+meta[4][Math.ceil(k)])}if(meta[5]){const f=ix.map(k=>parseInt(meta[5][Math.floor(k)],36));r.em=f.map(v=>v&1);r.sf=f}if(meta[6])r.gs=meta[6].map(q=>ix.map(k=>q[Math.min(Math.ceil(k),q.length-1)]))/* 左、右護欄型式與梁型，街景逐點指定 */;if(DECK2(t)&&meta[7]){r.shv=ix.map(k=>{const a=Math.floor(k),b=Math.min(a+1,meta[7].length-1);/* 補的中點落在車道數切換的那一格：屬於後一段，不可取前後路肩的平均 */if(k>a&&meta[4][a]!==meta[4][b])return Math.max(0,(lerp(meta[3][a],meta[3][b],k-a)-meta[3][b]+meta[7][b])/10);return lerp(meta[7][a],meta[7][b],k-a)/10});r.ax=ix.map(k=>+meta[8][Math.ceil(k)])}else if(t==='R'&&meta[7])r.jo=meta[7]}const P=r.p,m=P.length;const loop=Math.hypot(P[0][0]-P[m-1][0],P[0][2]-P[m-1][2])<1;r.loop=loop;r.nr=P.map((q,i)=>{const a=P[i?i-1:loop?m-2:0],b=P[i<m-1?i+1:loop?1:m-1];const l=Math.hypot(b[0]-a[0],b[2]-a[2]);return[-(b[2]-a[2])/l,(b[0]-a[0])/l]});r.s=[0];for(let i=1;i<m;i++)r.s.push(r.s[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][2]-P[i-1][2]));if(t==='M')mtFlat(r);return r});ribJoin(RB);mtFlare(RB);for(const r of RB){const P=r.p,m=P.length,loop=r.loop;
    for(let i=0;i<m-1;i++){const a=P[i],b=P[i+1],l=Math.hypot(b[0]-a[0],b[2]-a[2]),w=(r.wv?(r.wv[i]+r.wv[i+1])/2:r.w)+(r.t==='M'?1.4:.1);const na=r.nr[i],nb=r.nr[i+1];const g0=i?P[i-1]:loop?P[m-2]:a,g1=i<m-2?P[i+2]:loop?P[1]:b;const gs=(p,q)=>(q[1]-p[1])/(Math.hypot(q[0]-p[0],q[2]-p[2])||1);const s=(r.sg??=[])[i]={X:b[0],Z:b[2],ax:na[1],az:-na[0],bx:nb[1],bz:-nb[0],ga:gs(g0,b),gb:gs(a,g1),x:a[0],z:a[2],y:a[1],y1:b[1],tx:(b[0]-a[0])/l,tz:(b[2]-a[2])/l,l,w,r,i,tu:!!(r.tn&&(r.tn[i]||r.tn[i+1]||r.tn[i-1]||r.tn[i+2]))||r.t==='T'&&!(r.und&&i>=r.cv[0]&&i<r.cv[1])};GND.rb.add(Math.min(a[0],b[0])-w,Math.min(a[2],b[2])-w,Math.max(a[0],b[0])+w,Math.max(a[2],b[2])+w,s)}}mtJunc(RB);joinBank(RB);WD.rib=RB;mtNavY();
  // 地下道引道與隧道洞口：地形要挖開的範圍，彎道、變坡處分段近似成長方形
  WD.cutU=[];WD.cutT=[];for(const r of RB){if(r.t!=='T')continue;const P=r.p,n=P.length,open=i=>r.und?(i<r.cv[0]||i>=r.cv[1])&&Math.min(P[i][1],P[i+1][1])<-.04:[P[i],P[i+1]].some(p=>{const h=GND.terr(p[0],p[2]);return h>p[1]+.02&&h<p[1]+9});
    for(let i=0;i<n-1;i++){if(!open(i))continue;let j=i+1;const fit=k=>{const a=P[i],b=P[k],L=Math.hypot(b[0]-a[0],b[2]-a[2]);for(let q=i+1;q<k;q++){const c=P[q],t=((c[0]-a[0])*(b[0]-a[0])+(c[2]-a[2])*(b[2]-a[2]))/L/L;if(Math.abs((c[0]-a[0])*(b[2]-a[2])-(c[2]-a[2])*(b[0]-a[0]))/L>.22||Math.abs(lerp(a[1],b[1],t)-c[1])>.35)return false}return true};while(j<n-1&&open(j)&&fit(j+1))j++;
      const a=P[i],b=P[j],L=Math.hypot(b[0]-a[0],b[2]-a[2]);(r.und?WD.cutU:WD.cutT).push([[(a[0]+b[0])/2,(a[2]+b[2])/2,(b[0]-a[0])/L,(b[2]-a[2])/L],[(a[1]+b[1])/2,(b[1]-a[1])/L,L/2+.1,r.w+.12]]);i=j-1}}
  const top=LG(),con=new GB({position:3,normal:3}),tun=new GB({position:3,normal:3,color:3});
  const strip=(g,A,B,nA,flip,ex)=>{for(let i=0;i<A.length-1;i++){if(ex&&ex(i))continue;const n=nA(i),m=nA(i+1);const v=[g.v({position:A[i],normal:n,color:[1,1,1]}),g.v({position:A[i+1],normal:m,color:[1,1,1]}),g.v({position:B[i+1],normal:m,color:[1,1,1]}),g.v({position:B[i],normal:n,color:[1,1,1]})];flip?g.quad(v[3],v[2],v[1],v[0]):g.quad(...v)}};
  {const h=new Hash(32);for(const b of M.bld){const q=b[6];let x=0,z=0;for(let i=0;i<q.length;i+=2){x+=q[i];z+=q[i+1]}const k=q.length*5;h.add(x/k-14,z/k-14,x/k+14,z/k+14,1)}WD.nearB=(x,z)=>!!h.at(x,z)?.length}
  const off=(r,o,dy)=>r.p.map((p,i)=>[p[0]+r.nr[i][0]*o,p[1]+dy,p[2]+r.nr[i][1]*o]);WD.barr=[];const XG=xwGeo();
  RB.forEach((r,i)=>{r.ri=i;r.sd=i*.61803%1});walkOcc(RB);laneTaper(RB);goreFill(RB,XG);n5Gore(RB,XG);for(const r of RB){if(SLICE.due())await SLICE.yield();const w=r.w,P=r.p,up=()=>[0,1,0];if(XWY(r.t)){xwDeck(r,XG);continue}if(r.t==='M'){const c=mtCut(r);ribbonGeo(top,c.P,c.N,c.S,c.W,r.mow?[0,r.mow,(w*2-1)/r.mow,RF.DECK|RF.OW]:[0,1,w-.72,RF.MT],[-1e5,1e5,0,r.s.at(-1)],(RB.indexOf(r)*.61803)%1,6)}else ribbonGeo(top,P,r.nr,r.s,w,r.ow?[0,r.ln,(w*2-1)/r.ln,RF.DECK|RF.OW]:[r.m,r.ln,(w-r.m-.9)/r.ln,RF.DECK|(r.m?0:RF.DY)],[-1e5,1e5,0,r.t==='T'?-1:r.s.at(-1)],(RB.indexOf(r)*.61803)%1,4);
   if(r.t==='M'){shutEnds(r);for(const sd of[-1,1]){const se=off(r,sd*(w+.35),0),bad=se.map((q,k)=>{if(onLane(q[0],q[2],.4))return true;const g=GND.rib(q[0],q[2],r.p[k][1]+.3,1.1,r);return!!g&&Math.abs(g.y-r.p[k][1])<2});strip(con,off(r,sd*w,0),off(r,sd*(w+.7),-2.4),i=>[r.nr[i][0]*sd*.8,.6,r.nr[i][1]*sd*.8],sd<0,i=>bad[i]||bad[i+1]);}}
   if(r.t==='T'){const und=r.und,HC=und?r.hc:4.6,sec=[];const N=14;for(let k=0;k<=N;k++){if(und){sec.push([[-w,0],[-w,HC],[w,HC],[w,0]][Math.min(3,k)]);if(k===3)break}else{const a=PI*k/N;sec.push(k===0?[-w,0]:k===N?[w,0]:[-Math.cos(a)*w,1.6+Math.sin(a)*4.6])}}
     // 洞口頂板與胸牆（頂板 HC 以上到平面路緣上 0.95 m）
     if(und)for(const[j,m]of[[r.cv[0],-1],[r.cv[1],1]]){const q=P[j],nr=r.nr[j],tx=nr[1]*m,tz=-nr[0]*m,pf=(o,y,d)=>[q[0]+nr[0]*o+tx*d,y,q[2]+nr[1]*o+tz*d],y0=q[1]+HC,Q=(A,n)=>con.quad(...A.map(p=>con.v({position:p,normal:n}))),E=w+.45;
       Q([pf(-E,y0,.05),pf(E,y0,.05),pf(E,.95,.05),pf(-E,.95,.05)],[tx,0,tz]);Q([pf(-E,.95,.05),pf(E,.95,.05),pf(E,.95,-.28),pf(-E,.95,-.28)],[0,1,0]);Q([pf(-E,.95,-.28),pf(E,.95,-.28),pf(E,0,-.28),pf(-E,0,-.28)],[-tx,0,-tz]);
       WD.walls.add(q[0]-nr[0]*w,q[2]-nr[1]*w,q[0]+nr[0]*w,q[2]+nr[1]*w,{x:q[0]-nr[0]*w-tx*.28,z:q[2]-nr[1]*w-tz*.28,X:q[0]+nr[0]*w-tx*.28,Z:q[2]+nr[1]*w-tz*.28,nx:-tx,nz:-tz,y0:-.4,y1:.95,bar:1})}
     // 雙向之間的中央護欄（黃黑斜紋）
     if(und&&r.m>.1&&!r.ow){const G=XG.slv.g(P[P.length>>1][0],P[P.length>>1][2]),K=.2,Hh=.82;for(let i=0;i<P.length-1;i++){if(Math.min(P[i][1],P[i+1][1])>-.35)continue;const n=r.nr[i],m=r.nr[i+1],V=(j,nr,o,y,u,q)=>G.v({position:[P[j][0]+nr[0]*o,P[j][1]+y,P[j][2]+nr[1]*o],normal:u,aS:[r.s[j],q]});
       for(const sd of[-1,1]){const u=[n[0]*sd,0,n[1]*sd],A=[V(i,n,sd*K,0,u,0),V(i+1,m,sd*K,0,u,0),V(i+1,m,sd*K*.6,Hh,u,Hh),V(i,n,sd*K*.6,Hh,u,Hh)];sd>0?G.quad(A[3],A[2],A[1],A[0]):G.quad(...A);const a=P[i],b=P[i+1],o=sd*.25;WD.walls.add(a[0]+n[0]*o,a[2]+n[1]*o,b[0]+m[0]*o,b[2]+m[1]*o,{x:a[0]+n[0]*o,z:a[2]+n[1]*o,X:b[0]+m[0]*o,Z:b[2]+m[1]*o,nx:n[0]*sd,nz:n[1]*sd,y0:Math.min(a[1],b[1])-1,y1:Math.max(a[1],b[1])+.85,bar:1})}
       const U=[0,1,0];G.quad(V(i,n,-K*.6,Hh,U,Hh),V(i+1,m,-K*.6,Hh,U,Hh),V(i+1,m,K*.6,Hh,U,Hh+.24),V(i,n,K*.6,Hh,U,Hh+.24))}}
     for(let i=0;i<P.length-1;i++){const cov=j=>{const h=GND.terr(P[j][0],P[j][2]);return h>P[j][1]+5.4};const cv=und?i>=r.cv[0]&&i<r.cv[1]:cov(i)||cov(i+1);if(und&&!cv&&Math.min(P[i][1],P[i+1][1])>-.35)continue;
      if(!und&&cv)for(const[q,j,m]of[[i-1,i,-1],[i+1,i+1,1]])if(q<0||q>=P.length-1||!(cov(q)||cov(q+1))){const l=Math.hypot(P[i+1][0]-P[i][0],P[i+1][2]-P[i][2])||1,nv=[(P[i+1][0]-P[i][0])/l*m,0,(P[i+1][2]-P[i][2])/l*m],Hp=8.6,pf=(o,y,d)=>[P[j][0]+r.nr[j][0]*o+nv[0]*d,P[j][1]+y,P[j][2]+r.nr[j][1]*o+nv[2]*d],E=w+4.2,Q=(A,n)=>con.quad(...A.map(p=>con.v({position:p,normal:n})));
        const top=k=>[lerp(-E,E,k/(sec.length-1)),Hp];Q([pf(-E,-.6,.15),pf(-w,-.6,.15),pf(-w,sec[0][1],.15),pf(-E,Hp,.15)],nv);Q([pf(E,-.6,.15),pf(w,-.6,.15),pf(w,sec.at(-1)[1],.15),pf(E,Hp,.15)],nv);
        for(let k=0;k<sec.length-1;k++){const a=sec[k],b=sec[k+1],A=top(k),B=top(k+1);Q([pf(...a,.15),pf(...b,.15),pf(...B,.15),pf(...A,.15)],nv);{const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2-1.6,ml=Math.hypot(mx,my)||1;Q([pf(...a,.15),pf(...a,-.12),pf(...b,-.12),pf(...b,.15)],[-r.nr[j][0]*mx/ml,-my/ml,-r.nr[j][1]*mx/ml])}}
        Q([pf(-E,Hp,.45),pf(E,Hp,.45),pf(E,Hp,-1),pf(-E,Hp,-1)],[0,1,0]);Q([pf(-E,Hp-.55,.45),pf(E,Hp-.55,.45),pf(E,Hp,.45),pf(-E,Hp,.45)],nv);for(const o of[-E,E])Q([pf(o,-.6,.15),pf(o,-.6,-1),pf(o,Hp,-1),pf(o,Hp,.15)],[r.nr[j][0]*Math.sign(o),0,r.nr[j][1]*Math.sign(o)])
        ;(WD.tunPortals??=[]).push({x:P[j][0],y:P[j][1]+7.05,z:P[j][2],nx:nv[0],nz:nv[2],fast:0})}
      for(let k=0;k<sec.length-1;k++){let[a,b]=[sec[k],sec[k+1]];if(!cv&&und){if(k===1)continue;a=[a[0],Math.min(a[1],Math.max(0,-P[i][1])+.9)];b=[b[0],Math.min(b[1],Math.max(0,-P[i][1])+.9)]}else if(!cv)continue;
        const pt=(j,q)=>[P[j][0]+r.nr[j][0]*q[0],und&&!cv&&q[1]>0?.9:P[j][1]+q[1],P[j][2]+r.nr[j][1]*q[0]];const ax=a[0]-b[0],ay=a[1]-b[1],l=Math.hypot(ax,ay)||1;const n0=[r.nr[i][0]*ay/l*-1,ax/l*1,r.nr[i][1]*ay/l*-1];
        const tc=(q)=>und?(k===1?[.48,.48,.47]:q[1]<1.15?[.52,.50,.46]:[.85,.83,.77]):(k<2||k>sec.length-4?(q[1]<1.15?[.50,.48,.44]:[.85,.83,.77]):(Math.abs(k-7)<2.5?[.52,.51,.48]:[.42,.42,.41]));
        const ca=tc(a),cb=tc(b),V=[tun.v({position:pt(i,a),normal:n0,color:ca}),tun.v({position:pt(i+1,a),normal:n0,color:ca}),tun.v({position:pt(i+1,b),normal:n0,color:cb}),tun.v({position:pt(i,b),normal:n0,color:cb})];tun.quad(V[0],V[1],V[2],V[3]);tun.quad(V[3],V[2],V[1],V[0])}
       // 引道擋土牆的壓頂與外側面
       if(und&&!cv)for(const sd of[-1,1]){const pf=(j,o,y)=>[P[j][0]+r.nr[j][0]*o*sd,y,P[j][2]+r.nr[j][1]*o*sd],Q=(A,n)=>{const v=A.map(p=>con.v({position:p,normal:n}));sd>0?con.quad(v[3],v[2],v[1],v[0]):con.quad(...v)},n=r.nr[i];Q([pf(i,w,.9),pf(i+1,w,.9),pf(i+1,w+.36,.9),pf(i,w+.36,.9)],[0,1,0]);Q([pf(i,w+.36,.9),pf(i+1,w+.36,.9),pf(i+1,w+.36,-.05),pf(i,w+.36,-.05)],[n[0]*sd,0,n[1]*sd])}
       for(const sd of[-1,1]){const a=P[i],b=P[i+1],o=sd*(w-.25);WD.walls.add(a[0]+r.nr[i][0]*o,a[2]+r.nr[i][1]*o,b[0]+r.nr[i+1][0]*o,b[2]+r.nr[i+1][1]*o,{x:a[0]+r.nr[i][0]*o,z:a[2]+r.nr[i][1]*o,X:b[0]+r.nr[i+1][0]*o,Z:b[2]+r.nr[i+1][1]*o,nx:-r.nr[i][0]*sd,nz:-r.nr[i][1]*sd,y0:Math.min(a[1],b[1])-1,y1:(und?cv?a[1]+HC:.9:a[1]+5),bar:1,skip:!und&&!cv})}
       if(cv&&(und||i%2===0))(WD.tl??=[]).push([P[i],P[i+1],r.nr[i],und?HC-.12:5.9]);
       if(cv)(WD.tunSegs??=[]).push({r,a:P[i],b:P[i+1],na:r.nr[i],nb:r.nr[i+1],s0:r.s[i],s1:r.s[i+1],w,hc:und?HC:6.2,und:und?1:0,ow:r.ow?1:0,ln:r.ln||2,m:r.m||0,fast:0})}}
  }
  // 匝道落地口到街道之間是行車路面：先登記佔用，橋墩、路樹、路燈、綠籬都會避開
  for(const e of NAV.E){if(!'RQ'.includes(e.t))continue;const q={},w=e.w-.35;for(const d of[0,1]){NAV.at(e,d?e.L:0,q);if(Math.abs(q.y)>.5)continue;let p=null;for(let s=0;s<Math.min(e.L,120);s+=2.5){NAV.at(e,d?e.L-s:s,q);if(Math.abs(q.y)>.5)break;const on=GND.rib(q.x,q.z,.6,1.1),v=[q.x,q.z,-q.tz*w,q.tx*w];if(p&&!inMed(q.x,q.z)&&!onLane(q.x,q.z))OCC.put([[p[0]-p[2],p[1]-p[3]],[v[0]-v[2],v[1]-v[3]],[v[0]+v[2],v[1]+v[3]],[p[0]+p[2],p[1]+p[3]]],0,2.4,'r');if(on)break;p=v}}}
  redOcc();archOcc();railOcc();xwPiers(RB,XG);
  for(const r of RB){if(!XWY(r.t)&&r.t!=='T')continue;for(let i=0;i<r.p.length-1;i++){const a=r.p[i],b=r.p[i+1],n=r.nr[i],m=r.nr[i+1],w=(r.wv?r.wv[i]:r.w)+.45,v=(r.wv?r.wv[i+1]:r.w)+.45;OCC.put([[a[0]-n[0]*w,a[2]-n[1]*w],[b[0]-m[0]*v,b[2]-m[1]*v],[b[0]+m[0]*v,b[2]+m[1]*v],[a[0]+n[0]*w,a[2]+n[1]*w]],Math.min(a[1],b[1])-(Math.min(a[1],b[1])>2.85&&Math.min(a[1],b[1])<3?1.8:1.6)/* 3 m 以下兩側是落地擋牆 */,r.t==='T'&&r.und?(i>=r.cv[0]&&i<r.cv[1]?-.3:2.4):Math.max(a[1],b[1])+5,'r')}}
  const cM=gMat('conc',{color:0xb9b6ae,side:T.DoubleSide,base:'min(vWP.y,9.)'}),lodB=(C,mt,o)=>{for(const g of C.m.values()){if(!g.ix.n&&!g.n)continue;const q=g.build(),c=q.boundingSphere;(WD.lod??=[]).push({m:addMesh(q,mt,o),x:c.center.x,z:c.center.z,r:c.radius+1500})}};
  addMesh(top.build(),laneMat(),{cast:1,ro:-3});addMesh(con.build(),cM,{cast:1});lodB(XG.top,laneMat(),{cast:1,ro:-3});lodB(XG.con,cM,{cast:1});
  lodB(XG.slv,patch(new T.MeshStandardMaterial({roughness:.45}),{key:'slv',vp:'attribute vec2 aS;varying vec2 vS;',vb:'vS=aS;',fp:'varying vec2 vS;',map:'{float w=fwidth(vS.x+vS.y)*1.6,t=abs(fract((vS.x+vS.y)*1.35)-.5);float k=smoothstep(.25-w,.25+w,t);float dt=texture2D(uNoise,vS*vec2(.31,.23)).r;diffuseColor.rgb=mix(vec3(.018),vec3(.80,.47,.03),k)*mix(.55,1.05,smoothstep(.0,.35,vS.y+dt*.25))*mix(.8,1.05,dt);}',emi:'totalEmissiveRadiance+=diffuseColor.rgb*uHLi*smoothstep(.80,.985,dot(normalize(vWP-uHLp),uHLd))*.34/(1.+dot(vWP-uHLp,vWP-uHLp)*.0016);'}),{});
  for(const q of M.drive||[])if(q[0]==='post'){const P=drv3(q[1]);let r=0;for(let i=1;i<P.length;i++){const a=P[i-1],c=P[i],l=Math.hypot(c[0]-a[0],c[1]-a[1]);for(;r<l;r+=q[2])antiGlare(XG.agp.g(a[0],a[1]),lerp(a[0],c[0],r/l),lerp(a[2],c[2],r/l),lerp(a[1],c[1],r/l),'c',(c[0]-a[0])/l,(c[1]-a[1])/l);r-=l}}
  lodB(XG.agp,patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.46,side:T.DoubleSide}),{key:'agp'}),{});
  lodB(XG.nw,patch(new T.MeshStandardMaterial({roughness:.62,side:T.DoubleSide}),{key:'nw',vp:'attribute vec4 aS;varying vec4 vS;',vb:'vS=aS;',fp:'varying vec4 vS;',map:NWMAP}),{cast:1});
  lodB(XG.rail,patch(new T.MeshStandardMaterial({color:0xaeb4b6,metalness:.75,roughness:.42,side:T.DoubleSide}),{key:'rail',base:'max(vWP.y-1.,0.)'}),{cast:1});
  const tm=patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.38}),{key:'tun',map:'{vec2 q=fract(vec2(vWP.z+vWP.x,vWP.y)*vec2(1.6,3.2));float n1=texture2D(uNoise,vec2((vWP.x+vWP.z)*.11,vWP.y*.23)).r;float tile=.74+.26*step(.04,min(q.x,q.y));diffuseColor.rgb=vec3(tile)*mix(.80,1.08,n1);}',emi:'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.84,.58)*.32;',lp:'reflectedLight.indirectDiffuse*=.14;reflectedLight.indirectSpecular*=.22;'});tm.shadowSide=T.DoubleSide;if(tun.n)addMesh(tun.build(),tm,{cast:1});lodB(XG.tun,tm,{cast:0});
  if(WD.tl){const g=new GB({position:3,normal:3});for(const[a,b,n,h]of WD.tl)for(const o of[-2.4,2.4])g.quad(...[[a,o-.12],[b,o-.12],[b,o+.12],[a,o+.12]].map(([p,k])=>g.v({position:[p[0]+n[0]*k,p[1]+h-(h>5.5?Math.abs(o)*.18:0),p[2]+n[1]*k],normal:[0,-1,0]})));addMesh(g.build(),new T.MeshBasicMaterial({color:new T.Color(5,3.9,2.4),side:T.DoubleSide}),{recv:false})}
  buildRibbonDetails(RB)}
// ── 高架護欄反光導標、橋柱編號牌、橋下限高警示帶與限高圓牌、隧道內部設施（抽風機／車道燈／SOS／洞口牌）
function buildRibbonDetails(RB){
  // 1. 高架／國道護欄頂部反光導標（左黃、右白、匝道紅）
  {
    const L=WD.barRef||[];
    const g=PG.merge([[PG.box(.09,.028,.075,0,.014,0),'#464b4e',.55],[PG.box(.072,.115,.018,0,.085,0),'#d8dce0',.42],[PG.box(.060,.095,.024,0,.088,0),'#ffffff',.18,1]]);
    const m=patch(new T.MeshStandardMaterial({roughness:.35}),{
      key:'barref',nosvf:1,vp:'attribute vec4 aC,aX;varying vec4 vC;flat varying vec4 vX;',vb:'vC=aC;vX=aX;',fp:'varying vec4 vC;flat varying vec4 vX;',
      map:'float ek=floor(vC.a*.5);diffuseColor.rgb=ek<.5?vC.rgb:vX.rgb*.85;',
      rough:'roughnessFactor=mod(vC.a,2.);',
      emi:'if(floor(vC.a*.5)>.5){vec3 lv=vWP-uHLp;float dl=length(lv);float bm=smoothstep(.74,.985,dot(lv/max(dl,1e-4),uHLd))*uHLi/(1.+dl*dl*.0008);totalEmissiveRadiance+=vX.rgb*(bm*1.55+uNight*.35/(1.+dl*dl*.0008));}'
    });
    new Inst(g,m,L,{dist:Q.det*1.15,max:1600,extra:1,cell:32,noH:1});
  }
  // 2. 高架橋柱編號牌（貼附於橋墩柱身 y = gy + 2.35 m）
  {
    const tags=['建國','市民','新生','環東','國1','國3','汐五','水源'];
    const pC=mkC(1024,512),pg=pC.getContext('2d');pg.textAlign='center';pg.textBaseline='middle';
    for(let i=0;i<64;i++){
      const cx=(i%8)*128,cy=(i>>3)*64,t=tags[i>>3],num='P'+String((i%8)+1).padStart(2,'0');
      pg.fillStyle='#f3f5f1';pg.fillRect(cx,cy,128,64);
      pg.strokeStyle='#154896';pg.lineWidth=4;pg.strokeRect(cx+3,cy+3,122,58);
      pg.fillStyle='#154896';pg.fillRect(cx+5,cy+5,118,22);
      pg.fillStyle='#ffffff';pg.font=`700 16px ${F_B}`;pg.fillText(t+'高架',cx+64,cy+17);
      pg.fillStyle='#14171a';pg.font=`900 28px ${F_B}`;pg.fillText(num,cx+64,cy+46);
    }
    const pTx=TX.pierPlate=new T.CanvasTexture(pC);pTx.colorSpace=T.SRGBColorSpace;pTx.anisotropy=GL.aniso;
    const plG=PG.mergeUV([[PG.box(.66,.36,.018,0,0,0),'#7e8588',.45],[new T.PlaneGeometry(.62,.32).translate(0,0,.011),'#ffffff',.35,1]]);
    const plM=patch(new T.MeshStandardMaterial({roughness:.42}),{
      key:'pierpl',nosvf:1,u:{tP:{value:pTx}},
      vp:'attribute vec4 aC,aX;attribute vec2 uv2q;varying vec4 vC;varying vec2 vQ;',
      vb:'vC=aC;{float id=floor(aX.x+.5);vQ=vec2((mod(id,8.)+uv2q.x)/8.,1.-(floor(id/8.)+1.-uv2q.y)/8.);}',
      fp:'varying vec4 vC;varying vec2 vQ;uniform sampler2D tP;',
      map:'diffuseColor.rgb=floor(vC.a*.5)>.5?textureLod(tP,vQ,0.).rgb:vC.rgb;',
      emi:'if(floor(vC.a*.5)>.5)totalEmissiveRadiance+=diffuseColor.rgb*(.16*uNight+uHLi*smoothstep(.76,.985,dot(normalize(vWP-uHLp),uHLd))*.95/(1.+dot(vWP-uHLp,vWP-uHLp)*.0015));'
    });
    const PL=[],tagIdx=rn=>/建國/.test(rn)?0:/市民/.test(rn)?1:/新生/.test(rn)?2:/環東/.test(rn)?3:/國道1/.test(rn)?4:/國道3/.test(rn)?5:/汐五/.test(rn)?6:/水源/.test(rn)?7:-1;
    for(const p of WD.pierMeta||[]){
      const ti=tagIdx(p.rn);if(ti<0)continue;const id=ti*8+(p.pidx%8),py=Math.min(p.y1-.9,Math.max(p.gy+2.35,2.2));
      for(const s of[-1,1]){
        const fx=p.tx*s,fz=p.tz*s,x=p.x+fx*(p.pb+.022),z=p.z+fz*(p.pb+.022);
        PL.push({x,y:py,z,a:Math.atan2(fx,fz),e:[id,0,0,0]});
      }
    }
    new Inst(plG,plM,PL,{dist:Q.det*.85,max:900,extra:1,cell:32,noH:1});
  }
  // 3. 高架跨平面道路「限高 4.6m」黃黑警示帶與限高圓牌（貼附於梁體兩側外緣，下緣 >= 4.55m）
  {
    const clC=mkC(768,256),cg=clC.getContext('2d');cg.clearRect(0,0,768,256);
    ['4.5m','4.6m','4.8m'].forEach((txt,idx)=>{
      cg.save();cg.translate(idx*256+128,128);
      cg.fillStyle='#f4f6f2';cg.beginPath();cg.arc(0,0,122,0,TAU);cg.fill();
      cg.strokeStyle='#c91e1a';cg.lineWidth=22;cg.beginPath();cg.arc(0,0,104,0,TAU);cg.stroke();
      // 上下雙黑三角（台灣標準限高標誌）
      cg.fillStyle='#14171a';
      cg.beginPath();cg.moveTo(0,-66);cg.lineTo(-22,-92);cg.lineTo(22,-92);cg.closePath();cg.fill();
      cg.beginPath();cg.moveTo(0,66);cg.lineTo(-22,92);cg.lineTo(22,92);cg.closePath();cg.fill();
      cg.textAlign='center';cg.textBaseline='middle';cg.font=`900 72px ${F_B}`;cg.fillText(txt,0,4);
      cg.restore();
    });
    const clTx=TX.clrSign=new T.CanvasTexture(clC);clTx.colorSpace=T.SRGBColorSpace;clTx.anisotropy=GL.aniso;
    // 寬 3.4m 黃黑斜紋警示帶 + 中央直徑 0.64m 限高圓牌（全部 y >= 0，擺放於梁底 y >= 4.55m）
    const clG=PG.mergeUV([
      [PG.box(3.4,.30,.028,0,.15,0),'#e6aa12',.42,2],
      [PG.cyl(.325,.325,.018,0,0,0,28).rotateX(PI/2).translate(0,.56,.018),'#889093',.44],
      [new T.CircleGeometry(.315,28).translate(0,.56,.042),'#ffffff',.34,1]
    ]);
    const clM=patch(new T.MeshStandardMaterial({roughness:.42}),{
      key:'clrsign',nosvf:1,u:{tCl:{value:clTx}},
      vp:'attribute vec4 aC,aX;attribute vec2 uv2q;varying vec4 vC;varying vec2 vQ;varying vec3 vLP;',
      vb:'vC=aC;vLP=position;{float id=floor(aX.x+.5);vQ=vec2((id+uv2q.x)/3.,uv2q.y);}',
      fp:'varying vec4 vC;varying vec2 vQ;varying vec3 vLP;uniform sampler2D tCl;',
      map:`{float ek=floor(vC.a*.5);
        if(ek>.5&&ek<1.5){vec4 t=textureLod(tCl,vQ,0.);if(t.a<.1)discard;diffuseColor.rgb=t.rgb;}
        else if(ek>1.5){float k=step(.5,fract((vLP.x+vLP.y)*2.4));diffuseColor.rgb=mix(vec3(.02),vec3(.88,.62,.04),k);}
        else diffuseColor.rgb=vC.rgb;}`,
      emi:`{float ek=floor(vC.a*.5);
        if(ek>.5)totalEmissiveRadiance+=diffuseColor.rgb*(.18*uNight+uHLi*smoothstep(.72,.985,dot(normalize(vWP-uHLp),uHLd))*1.1/(1.+dot(vWP-uHLp,vWP-uHLp)*.0014));}`
    });
    const CL=[],seenC=[];
    for(const e of NAV.E){
      if(!'ABCD'.includes(e.t)||e.L<20)continue;
      for(let s=6;s<e.L-6;s+=6){
        const q=NAV.at(e,s,{});if(Math.abs(q.y)>.4)continue;
        const h=GND.rib(q.x,q.z,11,0);
        if(!h||!DECK2(h.s.r.t)||h.s.r.fill)continue;
        const r=h.s.r,dot=Math.abs(q.tx*h.s.tx+q.tz*h.s.tz);
        if(dot>.58)continue; // 只取實質跨越平面道路的橋梁（夾角 > 54°）
        const gy=Math.max(GND.terr(q.x,q.z),0),th=xwTh(r.t,h.y,gy),yBot=h.y-th;
        if(yBot<4.3||yBot>8.6||h.y<5.5)continue;
        const rn=ribNear(r,q.x,q.z);if(!rn)continue;
        const rq=ribAt(r,rn.s),rw=Math.max(ribW(r,rn.s-3),ribW(r,rn.s),ribW(r,rn.s+3)),nx=-rq.tz,nz=rq.tx;
        const code=yBot<4.7?0:yBot<5.1?1:2;
        for(const sd of[-1,1]){
          const o=sd*(rw+.50),px=rq.x+nx*o,pz=rq.z+nz*o;
          if(seenC.some(p=>Math.hypot(p[0]-px,p[1]-pz)<14))continue;
          // 檢查整條 3.4m 警示帶的左右兩端，皆不切入自身彎道／變寬梁側或鄰近匝道／橋面
          let bad=0;
          for(const u of[-1.85,-.95,0,.95,1.85]){
            const cx=px+rq.tx*u,cz=pz+rq.tz*u;
            const m0=ribNear(r,cx,cz);
            const mw=m0?Math.max(ribW(r,m0.s-3),ribW(r,m0.s),ribW(r,m0.s+3)):99;
            if(!m0||m0.d<mw+.48){bad=1;break}
            for(const dd of[-.15,.3,.95]){
              const qx=cx+nx*sd*dd,qz=cz+nz*sd*dd;
              const adj=GND.rib(qx,qz,h.y+1.6,2.0,r);
              if(adj&&adj.y>h.y-2.2&&adj.y<h.y+2.2){bad=1;break}
            }
            if(bad)break;
          }
          if(bad)continue;
          if(OCC.hit(OCC.rect(px,pz,Math.atan2(nx*sd,nz*sd),-1.75,1.75,-.12,.22),h.y-.52,h.y+.95,'blpa',.02))continue;
          const nr=NAV.nearest(px,pz,0,g=>'ABCD'.includes(g.t),14);
          if(!nr||nr.d>nr.e.w+2)continue;
          seenC.push([px,pz]);
          CL.push({x:px,y:h.y-.46,z:pz,a:Math.atan2(nx*sd,nz*sd),e:[code,0,0,0]});
        }
      }
    }
    new Inst(clG,clM,CL,{dist:Q.det*1.15,max:220,extra:1,cell:32,noH:1});
    WD.clrSignN=CL.length;WD.clrPts=CL;
  }
  // 4. 隧道內部細節：噴流抽風機、車道管制號誌 LCS、側壁緊急電話／消防箱 SOS、側壁反光條、洞口三合一標誌
  buildTunnelDetails();
}
function buildTunnelDetails(){
  const segs=WD.tunSegs||[];
  const FANS=[],LCS=[],SOS=[],WREF=[],PORT=[];
  // 按所屬橋面 r 分組，沿里程規則布置
  const byR=new Map();for(const s of segs){let l=byR.get(s.r);if(!l)byR.set(s.r,l=[]);l.push(s)}
  for(const[r,L]of byR){
    L.sort((a,b)=>a.s0-b.s0);
    const sA=L[0].s0,sB=L.at(-1).s1;if(sB-sA<24)continue;
    const atS=s=>{for(const g of L)if(s>=g.s0&&s<=g.s1){const t=(s-g.s0)/((g.s1-g.s0)||1),nx=lerp(g.na[0],g.nb[0],t),nz=lerp(g.na[1],g.nb[1],t),nl=Math.hypot(nx,nz)||1;return{g,x:lerp(g.a[0],g.b[0],t),y:lerp(g.a[1],g.b[1],t),z:lerp(g.a[2],g.b[2],t),nx:nx/nl,nz:nz/nl,tx:nz/nl,tz:-nx/nl}}return null};
    const archY=(g,o)=>{
      if(g.und)return g.hc;
      if(g.fast){const u=clamp(Math.abs(o)/(g.w+.1),0,.96),ca=Math.pow(u,1/.6);return 3.3+Math.sqrt(Math.max(0,1-ca*ca))*2.9}
      const ca=clamp(Math.abs(o)/g.w,0,.96);return 1.6+Math.sqrt(Math.max(0,1-ca*ca))*4.6;
    };
    // 噴流式抽風機（每 50m，避開洞口 14m，確保底部淨高 >= 4.70m 且不觸碰拱頂）
    for(let s=sA+18;s<sB-14;s+=50){
      const q=atS(s);if(!q)continue;
      const g=q.g;if(g.hc<5.35)continue;
      const fanY=g.und?g.hc-.48:5.22;
      const os=g.w>=5.2?[-Math.min(2.0,g.w*.34),Math.min(2.0,g.w*.34)]:[0];
      for(const o of os){
        const aH=archY(g,Math.abs(o)+.32);
        const cy=Math.min(fanY,aH-.48);if(cy<4.88)continue;
        FANS.push({x:q.x+q.nx*o,y:q.y+cy,z:q.z+q.nz*o,a:Math.atan2(q.tx,q.tz)});
      }
    }
    // 車道管制號誌 LCS（每 82m，與抽風機錯開 22m，顯示翠綠向下箭頭 ↓；依精確拱頂弧高計算安全安裝高度）
    for(let s=sA+38;s<sB-16;s+=82){
      const q=atS(s);if(!q)continue;
      const g=q.g,topY=g.und?g.hc-.34:5.10;if(topY<4.35)continue;
      const nl=Math.max(1,g.ln||2);
      const putL=(o,dx,dz)=>{
        const aH=archY(g,Math.abs(o)+.30);
        const cy=Math.min(topY,aH-.46);
        if(cy<(g.und?4.28:4.80))return;
        LCS.push({x:q.x+q.nx*o,y:q.y+cy,z:q.z+q.nz*o,a:Math.atan2(dx,dz)});
      };
      if(g.ow){
        const lw=Math.min(3.4,(g.w*2-1.2)/nl);
        for(let k=0;k<nl;k++)putL((k-(nl-1)/2)*lw,-q.tx,-q.tz);
      }else{
        const m=g.m||.2,lw=Math.min(3.3,(g.w-m-.8)/nl);
        for(const sd of[-1,1])for(let k=0;k<nl;k++)putL(sd*(m+(k+.5)*lw),-q.tx*sd,-q.tz*sd);
      }
    }
    // 側壁緊急電話＋消防栓箱 SOS（每 36m）與側壁反光條（每 14m）
    for(let s=sA+14;s<sB-10;s+=36){
      const q=atS(s);if(!q)continue;
      const g=q.g,sds=g.ow?[1]:[-1,1];
      for(const sd of sds){
        const o=sd*(g.w-.06);
        SOS.push({x:q.x+q.nx*o,y:q.y,z:q.z+q.nz*o,a:Math.atan2(-q.nx*sd,-q.nz*sd)});
      }
    }
    for(let s=sA+6;s<sB-6;s+=14){
      const q=atS(s);if(!q)continue;
      const g=q.g;
      for(const sd of[-1,1]){
        const o=sd*(g.w-.05);
        WREF.push({x:q.x+q.nx*o,y:q.y+.95,z:q.z+q.nz*o,a:Math.atan2(-q.tx,-q.tz),e:[sd<0?1:.95,sd<0?.74:.97,sd<0?.08:1,0]});
      }
    }
  }
  // 1) 噴流抽風機實例（長 2.3m × 直徑 0.56m 圓筒＋前後消音環＋內黑葉輪＋雙吊桿）
  {
    const cylZ=(r0,r1,l,z)=>{const c=new T.CylinderGeometry(r1,r0,l,18,1);c.rotateX(PI/2);c.translate(0,0,z);return c};
    const fanG=PG.merge([
      [cylZ(.28,.28,2.25,0),'#8f979a',.38],
      [cylZ(.305,.305,.18,1.06),'#646c70',.44],
      [cylZ(.305,.305,.18,-1.06),'#646c70',.44],
      [cylZ(.24,.24,.10,1.12),'#141618',.75],
      [cylZ(.24,.24,.10,-1.12),'#141618',.75],
      [PG.box(.06,.32,.06,-.18,.28,.55),'#596064',.45],
      [PG.box(.06,.32,.06,.18,.28,.55),'#596064',.45],
      [PG.box(.06,.32,.06,-.18,.28,-.55),'#596064',.45],
      [PG.box(.06,.32,.06,.18,.28,-.55),'#596064',.45]
    ]);
    new Inst(fanG,propMat(),FANS,{dist:Q.det*1.1,max:180,noH:1});
  }
  // 2) 隧道車道管制號誌 LCS（黑鋁箱＋LED 翠綠向下箭頭 ↓）
  {
    const lcsC=mkC(128,128),lg=lcsC.getContext('2d');
    lg.fillStyle='#07090b';lg.fillRect(0,0,128,128);
    lg.fillStyle='#19ff7a';
    lg.beginPath();lg.moveTo(64,108);lg.lineTo(106,62);lg.lineTo(80,62);lg.lineTo(80,18);lg.lineTo(48,18);lg.lineTo(48,62);lg.lineTo(22,62);lg.closePath();lg.fill();
    const lcsTx=TX.lcs=new T.CanvasTexture(lcsC);lcsTx.colorSpace=T.SRGBColorSpace;
    const lcsG=PG.mergeUV([
      [PG.box(.54,.52,.22,0,0,0),'#191c1f',.56],
      [PG.box(.05,.16,.05,0,.32,0),'#5a6164',.45],
      [new T.PlaneGeometry(.46,.44).translate(0,0,.116),'#ffffff',.18,1]
    ]);
    const lcsM=patch(new T.MeshStandardMaterial({roughness:.45}),{
      key:'lcs',nosvf:1,u:{tL:{value:lcsTx}},
      vp:'attribute vec4 aC;attribute vec2 uv2q;varying vec4 vC;varying vec2 vQ;',
      vb:'vC=aC;vQ=uv2q;',fp:'varying vec4 vC;varying vec2 vQ;uniform sampler2D tL;',
      map:'diffuseColor.rgb=floor(vC.a*.5)>.5?vec3(.02):vC.rgb;',
      emi:`if(floor(vC.a*.5)>.5){vec3 c=texture2D(tL,vQ).rgb;vec2 g=fract(vQ*16.)-.5;float d=.48+.52*smoothstep(.45,.20,length(g));totalEmissiveRadiance+=c*d*6.5;}`
    });
    new Inst(lcsG,lcsM,LCS,{dist:Q.det*1.3,max:220,noH:1});
  }
  // 3) 側壁緊急電話／消防栓箱＋SOS 翠綠自發光指示燈箱
  {
    const sosC=mkC(128,64),sg=sosC.getContext('2d');
    sg.fillStyle='#088a46';sg.fillRect(0,0,128,64);sg.strokeStyle='#e8fff0';sg.lineWidth=4;sg.strokeRect(4,4,120,56);
    sg.fillStyle='#ffffff';sg.textAlign='center';sg.textBaseline='middle';sg.font=`900 38px ${F_B}`;sg.fillText('SOS',64,34);
    const sosTx=TX.sos=new T.CanvasTexture(sosC);sosTx.colorSpace=T.SRGBColorSpace;
    const sosG=PG.mergeUV([
      [PG.box(.64,.88,.08,0,1.25,.04),'#b9221c',.42],
      [PG.box(.54,.76,.02,0,1.25,.085),'#c8ced0',.36],
      [PG.box(.32,.22,.025,0,1.46,.092),'#182026',.22],
      [PG.box(.46,.24,.09,0,2.18,.045),'#0a7c40',.32,2],
      [new T.PlaneGeometry(.42,.20).translate(0,2.18,.094),'#ffffff',.20,1]
    ]);
    const sosM=patch(new T.MeshStandardMaterial({roughness:.45}),{
      key:'tunsos',nosvf:1,u:{tS:{value:sosTx}},
      vp:'attribute vec4 aC;attribute vec2 uv2q;varying vec4 vC;varying vec2 vQ;',
      vb:'vC=aC;vQ=uv2q;',fp:'varying vec4 vC;varying vec2 vQ;uniform sampler2D tS;',
      map:'{float ek=floor(vC.a*.5);diffuseColor.rgb=ek>.5&&ek<1.5?texture2D(tS,vQ).rgb:vC.rgb;}',
      emi:'{float ek=floor(vC.a*.5);if(ek>.5&&ek<1.5)totalEmissiveRadiance+=diffuseColor.rgb*3.2;else if(ek>1.5)totalEmissiveRadiance+=vec3(.06,.85,.38)*1.8;}'
    });
    new Inst(sosG,sosM,SOS,{dist:Q.det*1.1,max:320,noH:1});
  }
  // 4) 側壁反光導引標記
  {
    const wrG=PG.merge([[PG.box(.04,.20,.14,0,0,0),'#222528',.55],[PG.box(.05,.16,.10,0,0,0),'#ffffff',.18,1]]);
    const wrM=patch(new T.MeshStandardMaterial({roughness:.35}),{
      key:'tunref',nosvf:1,vp:'attribute vec4 aC,aX;varying vec4 vC;flat varying vec4 vX;',vb:'vC=aC;vX=aX;',fp:'varying vec4 vC;flat varying vec4 vX;',
      map:'diffuseColor.rgb=floor(vC.a*.5)>.5?vX.rgb*.85:vC.rgb;',
      emi:'if(floor(vC.a*.5)>.5){vec3 lv=vWP-uHLp;float dl=length(lv);float bm=smoothstep(.70,.985,dot(lv/max(dl,1e-4),uHLd))*uHLi/(1.+dl*dl*.0008);totalEmissiveRadiance+=vX.rgb*(bm*1.8+.42);}'
    });
    new Inst(wrG,wrM,WREF,{dist:Q.det*.95,max:900,extra:1,cell:32,noH:1});
  }
  // 5) 隧道洞口三合一標誌（請開頭燈／速限 70 或 50／禁止變換車道）
  {
    const tpC=mkC(768,512),tg=tpC.getContext('2d');tg.clearRect(0,0,768,512);
    [50,70].forEach((spd,row)=>{
      const y0=row*256;
      // 左：藍底「請開頭燈」圓牌
      tg.save();tg.translate(128,y0+128);
      tg.fillStyle='#f4f6f2';tg.beginPath();tg.arc(0,0,116,0,TAU);tg.fill();
      tg.fillStyle='#0d54a8';tg.beginPath();tg.arc(0,0,106,0,TAU);tg.fill();
      tg.fillStyle='#ffffff';tg.beginPath();tg.arc(16,-14,34,-PI/2,PI/2);tg.lineTo(-10,20);tg.lineTo(-10,-48);tg.closePath();tg.fill();
      tg.strokeStyle='#ffffff';tg.lineWidth=8;for(const dy of[-34,-14,6]){tg.beginPath();tg.moveTo(-22,dy);tg.lineTo(-68,dy+8);tg.stroke()}
      tg.font=`700 32px ${F_B}`;tg.textAlign='center';tg.textBaseline='middle';tg.fillText('開頭燈',0,66);
      tg.restore();
      // 中：速限圓牌
      tg.save();tg.translate(384,y0+128);
      tg.fillStyle='#f4f6f2';tg.beginPath();tg.arc(0,0,116,0,TAU);tg.fill();
      tg.strokeStyle='#c91e1a';tg.lineWidth=22;tg.beginPath();tg.arc(0,0,98,0,TAU);tg.stroke();
      tg.fillStyle='#14171a';tg.font=`900 108px ${F_B}`;tg.textAlign='center';tg.textBaseline='middle';tg.fillText(String(spd),0,6);
      tg.restore();
      // 右：禁止變換車道
      tg.save();tg.translate(640,y0+128);
      tg.fillStyle='#f4f6f2';tg.fillRect(-108,-96,216,192);
      tg.strokeStyle='#c91e1a';tg.lineWidth=14;tg.strokeRect(-100,-88,200,176);
      tg.fillStyle='#14171a';tg.font=`900 44px ${F_B}`;tg.textAlign='center';tg.textBaseline='middle';
      tg.fillText('禁止變換',0,-26);tg.fillText('車道',0,34);
      tg.restore();
    });
    const tpTx=TX.tunPort=new T.CanvasTexture(tpC);tpTx.colorSpace=T.SRGBColorSpace;tpTx.anisotropy=GL.aniso;
    const tpG=PG.mergeUV([
      [PG.box(3.3,.98,.03,0,0,0),'#7c8487',.44],
      [new T.PlaneGeometry(3.18,.94).translate(0,0,.02),'#ffffff',.34,1]
    ]);
    const tpM=patch(new T.MeshStandardMaterial({roughness:.40}),{
      key:'tunport',nosvf:1,u:{tTp:{value:tpTx}},
      vp:'attribute vec4 aC,aX;attribute vec2 uv2q;varying vec4 vC;varying vec2 vQ;',
      vb:'vC=aC;vQ=vec2(uv2q.x,uv2q.y*.5+(aX.x>.5?0.:.5));',
      fp:'varying vec4 vC;varying vec2 vQ;uniform sampler2D tTp;',
      map:'if(floor(vC.a*.5)>.5){vec4 t=textureLod(tTp,vQ,0.);if(t.a<.1)discard;diffuseColor.rgb=t.rgb;}else diffuseColor.rgb=vC.rgb;',
      emi:'if(floor(vC.a*.5)>.5)totalEmissiveRadiance+=diffuseColor.rgb*(.26*uNight+uHLi*smoothstep(.72,.985,dot(normalize(vWP-uHLp),uHLd))*1.15/(1.+dot(vWP-uHLp,vWP-uHLp)*.0014));'
    });
    for(const p of WD.tunPortals||[])PORT.push({x:p.x+p.nx*.22,y:p.y,z:p.z+p.nz*.22,a:Math.atan2(p.nx,p.nz),e:[p.fast?1:0,0,0,0]});
    new Inst(tpG,tpM,PORT,{dist:Q.det*1.6,max:40,extra:1,noH:1});
  }
  WD.tunDetN=[FANS.length,LCS.length,SOS.length,WREF.length,PORT.length];
}
// ── 地形
function maskForest(){const C=WD.coverPx,W=WD.coverW,H=WD.coverH;
 // 北宜管制口：靠平原側視野開闊，不長樹
 {const r=M.ext?.sGT&&WD.rib.filter(q=>q.t==='M'&&q.n==='北宜公路').sort((a,b)=>b.s.at(-1)-a.s.at(-1))[0];if(r){const p=mtAtS(r,M.ext.sGT/10+25),hs=s=>GND.terr(p[0]+p[3]*s*34,p[2]+p[4]*s*34),V=hs(1)<hs(-1)?1:-1;WD.open=(x,z)=>{const dx=x-p[0],dz=z-p[2],v=(dx*p[3]+dz*p[4])*V,u=dx*-p[4]+dz*p[3];return v>-6&&v<95&&Math.abs(u)<78-v*.25};for(let v=-28;v<=28;v++)for(let u=-28;u<=28;u++){const x=p[0]+u*4,z=p[2]+v*4;if(WD.open(x,z)){const k=((z-M.b[1])/4|0)*W+((x-M.b[0])/4|0);C[k*4+3]=0}}}}
 for(const r of WD.rib)if(r.t==='M'||r.t==='T')for(let i=0;i<r.p.length-1;i++)for(let q=0;q<2;q++){const a=r.p[i],b=r.p[i+1],t=q/2,x=(lerp(a[0],b[0],t)-M.b[0])/4,z=(lerp(a[2],b[2],t)-M.b[1])/4;if(r.t==='T'&&GND.terr(lerp(a[0],b[0],t),lerp(a[2],b[2],t))>a[1]+10.5)continue;/* 隧道上方山體照樣長樹 */for(let u=-3;u<=3;u++)for(let v=-3;v<=3;v++){if(u*u+v*v>8.5)continue;const k=(z+v|0)*W+(x+u|0);if(k>=0&&k<W*H)C[k*4+3]=0}}}
// 地形網格較粗，路面範圍內高出者削到路面下
function carveRoads(){const h=GND.hf,G=M.g;let n=0;for(let it=0;it<3;it++)for(const r of WD.rib){if(r.t!=='M'&&!XWY(r.t))continue;for(let i=0;i<r.p.length-1;i++){const a=r.p[i],b=r.p[i+1],na=r.nr[i],nb=r.nr[i+1];if(r.t!=='M'&&(r.tn&&(r.tn[i]||r.tn[i+1])))continue;/* 快速道路的路塹段也要挖開，隧道段保留覆土 */const rw=r.wv?Math.max(r.wv[i],r.wv[i+1]):r.w;for(let q=0;q<2;q++)for(let o=-rw-1.2;o<=rw+1.21;o+=1.18){const t=q/2,x=lerp(a[0]+na[0]*o,b[0]+nb[0]*o,t),z=lerp(a[2]+na[1]*o,b[2]+nb[1]*o,t),e=GND.terr(x,z)-lerp(a[1],b[1],t)+.34;if(e<=(r.t!=='M'&&a[1]<1.5?.36:0))continue;/* 低路面只在地形真的高過路面時才挖 */const fx=(x-M.b[0])/G,fz=(z-M.b[1])/G,I=fx|0,J=fz|0,k=J*M.gx+I;const L=fx-I+fz-J<1?[k,k+1,k+M.gx]:[k+M.gx+1,k+M.gx,k+1];for(const m of L)h[m]-=e;n++}}}return n}
// ── 山林地表：用同一批 3D 樹俯拍的林冠貼圖（見 woods.js），近處是林下暗部，遠處就是林冠本身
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
// ── 水田：pq 田塊座標（公尺）、pc 田塊長寬；回傳顏色，a＝水面比例
const PADDY_FP=`
vec4 paddy(vec2 pq,vec2 pc,float n1,float fw){vec2 pi=floor(pq/pc),pf=fract(pq/pc)*pc;float bd=min(min(pf.x,pc.x-pf.x),min(pf.y,pc.y-pf.y)),ph=h21(pi);float rows=mix(.5+.5*sin(pf.y*18.),.6,smoothstep(.04,.13,fw));
  vec3 c=ph<.45?mix(vec3(.045,.05,.035),vec3(.10,.24,.05),rows*.55):ph<.8?mix(vec3(.11,.22,.04),vec3(.20,.34,.07),rows*.6):vec3(.34,.33,.12)*(.7+rows*.4);
  float e=smoothstep(.5-fw*.5,.9+fw*.5,bd);return vec4(mix(vec3(.16,.20,.07),c,e),ph<.45?e*smoothstep(.6,1.2+fw*.5,bd):0.);}
vec2 ylPq(vec2 p,float q){float a=q*.09817477;vec2 s=vec2(cos(a),sin(a));p-=vec2(5000.,20000.);vec2 r=vec2(dot(p,s),dot(p,vec2(-s.y,s.x)));r.x+=52.*floor(h21(vec2(floor(r.y/26.),q))*3.);return r;}`;
// ── 蘭陽平原（實地 1:1）：M.ylan＝[x0,z0,每格公尺,寬,高,PNG]，每格＝類別|田塊方向<<4
//    類別：0 山林 1 水田 2 聚落 3 工業 4 水 5 魚塭 6 河床礫石 7 沙灘 8 草地 9 幹道
const YLAN_FP=PADDY_FP+`
uniform sampler2D tYL;uniform vec4 uYL;uniform vec2 uYS;
// 取雙線性權重最大的類別：邊界是平順的斜線，不是方格
vec2 ylAt(vec2 p){vec2 t=(p-uYL.xy)*uYL.z-.5;ivec2 i=ivec2(floor(t)),m=ivec2(uYS)-1;vec2 f=fract(t);vec4 w=vec4((1.-f.x)*(1.-f.y),f.x*(1.-f.y),(1.-f.x)*f.y,f.x*f.y);
  ivec4 c;for(int k=0;k<4;k++)c[k]=int(texelFetch(tYL,clamp(i+ivec2(k&1,k>>1),ivec2(0),m),0).r*255.+.5);
  float b=-1.;int o=0;for(int k=0;k<4;k++){float s=0.;for(int j=0;j<4;j++)if((c[j]&15)==(c[k]&15))s+=w[j];s+=w[k]*.01;if(s>b){b=s;o=c[k];}}return vec2(float(o&15),float(o>>4));}
float ylIn(vec2 p){vec2 u=(p-uYL.xy)*uYL.z/uYS;return step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);}
// 俯視地表顏色；a：0 樹林、.5 陸地、1 水面
vec4 ylGround(vec2 p,vec2 k,float fw){float n1=texture2D(uNoise,p*.011).r,n2=texture2D(uNoise,p*.09).g,n0=texture2D(uNoise,p*.0021).b;int c=int(k.x+.5);
  if(c==0)return vec4(.045,.075,.026,0.);
  if(c==4)return vec4(vec3(.040,.066,.058)*mix(.8,1.25,n1),1.);
  if(c==1){vec2 q=ylPq(p,k.y);vec4 d=paddy(q,vec2(104.,26.),n1,fw);d.rgb*=mix(.82,1.16,n0);
    // 農舍與屋旁的樹：約每十塊田一戶
    vec2 g=q/vec2(104.,78.),gi=floor(g),gf=(fract(g)-.5)*vec2(104.,78.);float h=h21(gi+7.3);
    if(h<.30){vec2 o=gf-(vec2(h21(gi+1.7),h21(gi+4.1))-.5)*vec2(60.,40.);float ho=h21(gi+9.1);float tr=smoothstep(3.,-3.,length(o-vec2(3.,2.))-13.-5.*n2);d=mix(d,vec4(.045,.080,.028,0.),tr*.85);
      float s=max(abs(o.x)-5.5-ho*3.,abs(o.y)-5.);vec3 rf=ho<.5?vec3(.42,.41,.39):ho<.8?vec3(.30,.15,.11):vec3(.25,.28,.30);d=mix(d,vec4(rf,0.),smoothstep(fw*.5+.4,-fw*.5-.4,s));}
    return vec4(d.rgb,.5+.5*d.a*.75);}
  if(c==5){vec2 q=ylPq(p,k.y)/vec2(72.,44.),f=(.5-abs(fract(q)-.5))*vec2(72.,44.);float e=smoothstep(2.2-fw*.4,3.4+fw*.4,min(f.x,f.y));float h=h21(floor(q));return mix(vec4(.17,.175,.10,.5),vec4(mix(vec3(.035,.060,.060),vec3(.075,.095,.065),h),1.),e);}
  if(c==2){vec2 q=ylPq(p,floor(h21(floor(p/900.))*16.)),b=q/vec2(74.,46.),bf=(.5-abs(fract(b)-.5))*vec2(74.,46.);vec2 u=q/vec2(9.,13.);float h=h21(floor(u));vec3 rf=h<.55?vec3(.34,.33,.31)*(.65+h):h<.72?vec3(.29,.15,.11):h<.84?vec3(.16,.22,.26):h<.93?vec3(.06,.10,.035):vec3(.50,.49,.46);
    return vec4(mix(vec3(.135,.135,.135),rf*mix(.85,1.1,n2),smoothstep(3.-fw*.4,4.2+fw*.4,min(bf.x,bf.y))),.5);}
  if(c==3){vec2 q=ylPq(p,4.),b=q/vec2(86.,58.),bf=(.5-abs(fract(b)-.5))*vec2(86.,58.);float h=h21(floor(b));vec3 rf=h<.5?vec3(.44,.44,.43):h<.7?vec3(.17,.26,.33):h<.85?vec3(.14,.24,.18):vec3(.13,.17,.06);return vec4(mix(vec3(.16,.16,.155),rf*mix(.9,1.08,n2),smoothstep(8.-fw*.4,9.4+fw*.4,min(bf.x,bf.y))),.5);}
  if(c==6)return vec4(mix(mix(vec3(.20,.195,.18),vec3(.31,.30,.275),n2),vec3(.13,.16,.065),smoothstep(.58,.70,n1*.7+n2*.3)*.8),.5);
  if(c==7)return vec4(vec3(.235,.225,.20)*mix(.85,1.12,n2),.5);
  if(c==9)return vec4(.125,.125,.128,.5);
  return vec4(mix(vec3(.085,.135,.036),vec3(.160,.190,.066),n2)*mix(.8,1.15,n1),.5);}
`;
const ylU=()=>({tYL:{value:TX.ylan},uYL:{value:new T.Vector4(M.ylan[0],M.ylan[1],1/M.ylan[2],0)},uYS:{value:new T.Vector2(M.ylan[3],M.ylan[4])}});
// 遠看用的底圖：把同一套地表畫成 16 m 一格並做 mipmap，斜看不會閃爍
function bakeYlan(){const[,,m,w,h]=M.ylan,mat=fsm(`uniform sampler2D uNoise;\nfloat h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}\n#define texture2D texture\n${YLAN_FP}
  void main(){vec4 s=vec4(0.);for(int j=0;j<4;j++)for(int i=0;i<4;i++){vec2 p=uYL.xy+(uv0*uYS+(vec2(i,j)-1.5)*.25)/uYL.z;vec4 c=ylGround(p,ylAt(p),${(m/4).toFixed(1)});s+=vec4(c.rgb,c.a);}s/=16.;o=vec4(sqrt(s.rgb),s.a);}`,{...ylU(),uNoise:U.uNoise});
  const rt=mkRT(w,h,{type:T.UnsignedByteType,minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true,anisotropy:GL.aniso});blit(mat,rt);GL.r.setRenderTarget(null);mat.dispose();TX.ylanM=rt.texture}
function bakeCanopy(){TX.canA=TX.canB=TX.concD}
async function buildTerrain(cover){WD.coverT=cover;lmFlat();lmView();maskForest();WD.carved=carveRoads();
  if(CANOPY)bakeCanopy();
  const u={tCov:{value:cover},tC:{value:TX.concD},tP:{value:TX.walkD},tG:{value:TX.grassD},tGN:{value:TX.grassN},tN:{value:TX.walkN},tD:{value:TX.concD},uHole:{value:[]}};
  if(CANOPY){u.tCanA={value:TX.canA};u.tCanB={value:TX.canB}}
  WD.port=[...(WD.port??[]),...WD.cutT.map(([a,b])=>[new T.Vector4(...a),new T.Vector4(...b)])];if(!WD.cutU.length)WD.cutU.push([[1e6,1e6,1,0],[0,0,.1,.1]]);u.uUA={value:WD.cutU.map(q=>new T.Vector4(...q[0]))};u.uUB={value:WD.cutU.map(q=>new T.Vector4(...q[1]))};u.uPA={value:WD.port.map(q=>q[0])};u.uPB={value:WD.port.map(q=>q[1])};
  const m=patch(new T.MeshStandardMaterial({roughness:.95,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:8,userData:{terr:1}}),{key:'terr'+(CANOPY?'c':'')+WD.port.length+'_'+WD.cutU.length,u,base:'vWP.y',vp:'attribute float aYq;flat varying float vYq;',vb:'vYq=aYq;',fp:WETF+(CANOPY?CANOPY_FP:'')+PADDY_FP+`flat varying float vYq;uniform sampler2D tCov,tC,tP,tG,tGN;uniform vec4 uPA[PN_],uPB[PN_],uUA[UN_],uUB[UN_];`.replaceAll('PN_',WD.port.length||1).replaceAll('UN_',WD.cutU.length||1),
   map:`if(abs(vWP.y)<.4)for(int k=0;k<${WD.cutU.length};k++){vec2 d=vWP.xz-uUA[k].xy;if(abs(dot(d,uUA[k].zw))<uUB[k].z&&abs(dot(d,vec2(-uUA[k].w,uUA[k].z)))<uUB[k].w)discard;}
    for(int k=0;k<${WD.port.length};k++){vec2 d=vWP.xz-uPA[k].xy;float t=dot(d,uPA[k].zw),l=abs(dot(d,vec2(-uPA[k].w,uPA[k].z))),y=uPB[k].x+t*uPB[k].y;if(abs(t)<uPB[k].z&&l<uPB[k].w&&vWP.y<y+5.6&&vWP.y>y+.05)discard;}
    vec3 cv=texture2D(tCov,wUv(vWP)).rgb;vec3 gN=normalize(cross(dFdx(vWP),dFdy(vWP)));float up=smoothstep(.55,.85,abs(gN.y));vec2 gu=vWP.xz/3.;float n1=texture2D(uNoise,vWP.xz*.011).r,n2=texture2D(uNoise,vWP.xz*.09).g;
    vec3 urb=texture2D(tC,vWP.xz/5.).rgb*vec3(.98,.94,.87)*mix(.62,1.02,n2);vec3 pav=texture2D(tP,vWP.xz/3.2).rgb*vec3(1.35,1.28,1.2);vec3 gr=texture2D(tG,gu).rgb;float gl=dot(gr,vec3(.35,.45,.2));
    vec2 rA=mat2(.829,.559,-.559,.829)*vWP.xz,rB=mat2(.423,-.906,.906,.423)*vWP.xz;float n3=texture2D(uNoise,rB*.041).r,f1=texture2D(uNoise,rA*.213+vWP.y*.11).r*.62+n3*.38,f2=texture2D(uNoise,rB*.77+vWP.y*.31).g*.72+texture2D(uNoise,rA*1.93).r*.28,fc=smoothstep(.36,.64,f1*.55+f2*.45);float dry=smoothstep(.50,.72,n1*.55+f1*.45);vec3 grs=mix(mix(vec3(.082,.128,.034),vec3(.150,.190,.058),fc),vec3(.235,.215,.105),dry*.55)*(.40+gl*2.3)*mix(.82,1.14,n2);grs=mix(grs,vec3(.175,.135,.088)*(.55+gl*1.4),smoothstep(.66,.80,n2*.5+f2*.3+n1*.2)*.75);vec3 fo=mix(vec3(.030,.040,.018),mix(vec3(.050,.082,.026),vec3(.105,.125,.040),n1),fc)*(.45+gl*1.7)*mix(.75,1.2,n2);vec3 rk=mix(fo,texture2D(tC,vWP.xz/7.).rgb*vec3(.40,.36,.26),smoothstep(.60,.80,n2*.6+n1*.4)*.55);
    float cS=min(cv.r,min(cv.g,cv.b)),cT=max(0.,min(cv.r,cv.g)-cS),cP=max(0.,min(cv.r,cv.b)-cS);float r0=max(0.,cv.r-cS-cT-cP),wf=max(0.,cv.g-cS-cT),wb=max(0.,cv.b-cS-cP);float wg=clamp(r0+(n2-.5)*r0*(1.-r0)*3.,0.,1.);
    {float hi=max(smoothstep(40.,70.,vWP.y),smoothstep(5900.,6300.,abs(vWP.z)));vec3 so=mix(vec3(.30,.255,.19),vec3(.46,.42,.35),n2)*mix(.72,1.12,texture2D(uNoise,vWP.xz*.45).r);so=mix(so,mix(vec3(.150,.122,.082)*mix(.7,1.2,f2)*(.6+gl*1.2),mix(fo,grs*.62,.45)*1.15,smoothstep(.34,.52,f1*.6+f2*.4)),smoothstep(5.,11.,vWP.y));urb=mix(urb,so,hi);pav=mix(pav,so,hi);float mh=smoothstep(8.,24.,vWP.y),h1=texture2D(uNoise,vWP.xz*.31).r,h2=texture2D(uNoise,vWP.xz*1.13).g;float cl=smoothstep(.40,.62,h1*.55+h2*.45);vec3 md=mix(vec3(.085,.115,.040),vec3(.19,.195,.075),n1)*mix(.55,1.25,cl)*(.55+gl*1.5);grs=mix(grs,md,mh);}diffuseColor.rgb=mix(mix(mix(urb,pav,wb),grs,wg),fo,wf);float pw=0.;
    if(cT>.01){vec3 tn=normalize((vec4(vNormal,0.)*viewMatrix).xyz);float lk=clamp(log2(1./(1.7*max(length(tn.xz)/max(tn.y,.2),.03))),-2.,5.),k0=exp2(floor(lk)),q=vWP.y*k0+(n1-.5)*.8;float aa=fwidth(q),wA=abs(fract(q)-.5)*2.,wB=abs(fract(q*2.)-.5)*2.;float w=mix(wA,wB,smoothstep(.35,.65,fract(lk)));w+=(f2-.5)*.30;
     vec3 tc=mix(vec3(.075,.062,.034),mix(vec3(.040,.092,.022),vec3(.085,.150,.036),clamp(w*1.1-.2+(n2-.5)*.6,0.,1.))*(.45+gl*2.),smoothstep(.12,.36,w));tc=mix(tc,vec3(.060,.112,.030)*(.55+gl*1.6),smoothstep(.30,.95,aa));diffuseColor.rgb=mix(diffuseColor.rgb,tc,cT);}
    if(cP>.01){float fw=length(vWP-cameraPosition)*.0011;vec4 pd;
     if(vYq>.5){pd=paddy(ylPq(vWP.xz,vYq-1.),vec2(104.,26.),n1,fw);pd.rgb*=mix(.82,1.16,texture2D(uNoise,vWP.xz*.0021).b);}
     else pd=paddy(mat2(.94,.34,-.34,.94)*vWP.xz,vec2(46.,27.),n1,fw);pw=cP*pd.a;diffuseColor.rgb=mix(diffuseColor.rgb,pd.rgb,cP);}
    float sR=0.;if(cS>.01){float s1=texture2D(uNoise,vWP.xz*.83).r,s2=texture2D(uNoise,vWP.zx*3.7).g,nr=exp(-length(vWP-cameraPosition)*.03);float wt=smoothstep(-.75,-1.35,vWP.y+(n2-.5)*.5);sR=(sin(dot(vWP.xz,vec2(2.6,7.4))+n2*11.+s1*3.)*.5+.5)*nr*(1.-wt);
     vec3 sd=mix(vec3(.40,.335,.235),vec3(.215,.205,.182),step(0.,vWP.z))*mix(.80,1.14,n2)*mix(.90,1.08,n1)*mix(1.,.72+.5*s2,.25+.55*nr)*(1.-.16*(1.-sR)*nr);sd=mix(sd,sd*.60,smoothstep(.62,.74,s1*.6+f2*.4)*.35);
     float lit=smoothstep(.60,.70,f1*.4+s2*.35+n2*.25)*smoothstep(.35,.0,abs(vWP.y+.72+(n1-.5)*.6));sd=mix(sd,vec3(.10,.075,.05),lit*.6);
     float vi=smoothstep(.0,.9,vWP.y+(n1-.5)*2.4)*smoothstep(.46,.60,f1*.5+f2*.3+n2*.2);sd=mix(sd,mix(vec3(.045,.085,.024),vec3(.115,.150,.045),s2)*(.5+gl*1.8),vi*.88);sd*=mix(1.,.50,wt);diffuseColor.rgb=mix(diffuseColor.rgb,sd,cS);}wg=max(wg,max(cT,max(cP,cS)));
    `+(CANOPY?`vec3 cWN=vec3(0.,1.,0.);float cMask=0.,cSh=1.,cAO=1.;
    {float cd=length(vWP-cameraPosition);float cm=1.;
     if(cm>.01){vec3 wTN=normalize((vec4(vNormal,0.)*viewMatrix).xyz);
      float slp=smoothstep(.96,.85,abs(wTN.y))*smoothstep(10.,22.,vWP.y)*(1.-clamp((cT+cP+cS+wb)*2.,0.,1.));
      float cup=smoothstep(.40,.66,abs(wTN.y));
      cMask=clamp(max(wf*smoothstep(2.5,7.,vWP.y),slp),0.,1.)*cup*cm;
      if(cMask>.01){vec3 cc;canopy(vWP,wTN,cc,cWN,cAO);diffuseColor.rgb=mix(diffuseColor.rgb,cc,cMask);}}}`:'')+`
    diffuseColor.rgb=mix(rk,diffuseColor.rgb,max(up,max(1.-wf,`+(CANOPY?'cMask':'0.')+`)));
    if(vWP.y<-.65&&cS<.5){float sb=smoothstep(-.65,-1.95,vWP.y);float cb=texture2D(tC,vWP.xz/3.6).r,sn2=texture2D(uNoise,vWP.xz*.65).r,sn3=texture2D(uNoise,vWP.xz*2.1).g;vec3 stn=mix(vec3(.13,.125,.108),vec3(.24,.22,.185),smoothstep(.25,.75,cb*.6+sn2*.4))*mix(.78,1.16,sn3);float ms=smoothstep(-1.25,-1.88,vWP.y)*smoothstep(.42,.68,sn2*.6+n2*.4);stn=mix(stn,vec3(.062,.085,.038),ms*.65);float wl=smoothstep(-1.42,-1.88,vWP.y+n2*.14);stn*=mix(1.,.52,wl);diffuseColor.rgb=mix(diffuseColor.rgb,stn,sb);}wetness(vWP,up);gWet*=1.-.7*max(wg,wf);gPud*=1.-max(wg,wf);gWa=gWet*(.3+.7*gPud)*step(max(wg,wf),.4);if(pw>.01){gWa=max(gWa,pw*.62);gWet=max(gWet,pw*.8);gPud=max(gPud,pw);}diffuseColor.rgb*=mix(1.,.62,gWet);`,
   rough:'vec4 gn=texture2D(tGN,gu);roughnessFactor=mix(.92,.98,wg);if(vWP.y<-1.35&&cS<.5)roughnessFactor=mix(roughnessFactor,.24,smoothstep(-1.35,-1.88,vWP.y));'+WET_ROUGH,
   norm:'{vec2 b=(gn.rg*2.-1.)*max(wg,wf)*.8*(1.-.7*cS)*(1.-.9*pw);b+=vec2(.33,.94)*(sR-.5)*.22*cS;normal=normalize(normal+(viewMatrix*vec4(b.x,0.,-b.y,0.)).xyz);'+(CANOPY?'if(cMask>.01)normal=normalize(mix(normal,(viewMatrix*vec4(cWN,0.)).xyz,cMask*.96));':'')+'}',
   lp:WET_LP+(CANOPY?`{if(cMask>.01){reflectedLight.directDiffuse*=mix(1.,cSh,cMask);reflectedLight.indirectDiffuse*=mix(1.,mix(.16,1.18,cAO),cMask);reflectedLight.indirectSpecular*=mix(1.,.12,cMask);}}`:''),
   out:WET_OUT});
  const G=M.g,N=128,S=32,h=GND.hf;WD.terr=[];const ni=(i,j)=>h[clamp(j,0,M.gz-1)*M.gx+clamp(i,0,M.gx-1)];const X=i=>M.b[0]+i*G,Z=j=>M.b[1]+j*G,yy=v=>Math.abs(v)<.06?-.035:v;
  for(let cj=0;cj*N<M.gz-1;cj++)for(let ci=0;ci*N<M.gx-1;ci++){if(SLICE.due())await SLICE.yield();const i0=ci*N,j0=cj*N,i1=Math.min(i0+N,M.gx-1),j1=Math.min(j0+N,M.gz-1),w=i1-i0+1,hh=j1-j0+1;const pos=new Float32Array(w*hh*3),nor=new Int8Array(w*hh*4);let q=0,qn=0;
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){pos[q]=X(i);pos[q+1]=yy(ni(i,j));pos[q+2]=Z(j);const a=ni(i-1,j)-ni(i+1,j),b=ni(i,j-1)-ni(i,j+1),l=Math.hypot(a,2*G,b)/127;nor[qn]=a/l;nor[qn+1]=2*G/l;nor[qn+2]=b/l;q+=3;qn+=4}
   const mk=st=>{const ix=[];for(let sj=0;sj<hh-1;sj+=S)for(let si=0;si<w-1;si+=S){const ei=Math.min(si+S,w-1),ej=Math.min(sj+S,hh-1);let fl=true;for(let j=sj;j<=ej&&fl;j++)for(let i=si;i<=ei;i++)if(Math.abs(ni(i0+i,j0+j))>.03){fl=false;break}const e=fl?S:st;for(let j=sj;j<ej;j+=e)for(let i=si;i<ei;i+=e){const I=Math.min(i+e,ei),J=Math.min(j+e,ej),a=j*w+i,b=j*w+I,c=J*w+I,d=J*w+i;ix.push(a,d,b,b,d,c)}}return ix};
   /* 蘭陽平原：這個頂點的田塊方向＋1（0＝不在平原），材質貼圖已滿 16 張，所以走頂點 */const[yx,yz,ym,yw,yh]=M.ylan,yq=new Uint8Array(w*hh);if(X(i1)>2400&&Z(j1)>yz)for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const a=(X(i)-yx)/ym|0,b=(Z(j)-yz)/ym|0;if(X(i)>2400&&b>=0&&a<yw&&b<yh)yq[(j-j0)*w+i-i0]=1+(TX.ylan.image.data[b*yw+a]>>4)}
   const qa=new T.BufferAttribute(yq,1),pa=new T.BufferAttribute(pos,3),na=new T.BufferAttribute(nor,4,true),ms=[1,4].map(st=>{const g=new T.BufferGeometry();g.setAttribute('position',pa);g.setAttribute('normal',na);g.setAttribute('aYq',qa);g.setIndex(mk(st));g.computeBoundingSphere();return addMesh(g,m,{cast:st===1})});if(ms[0].geometry.index.count===ms[1].geometry.index.count){ms[1].removeFromParent();continue}
   WD.terr.push({ms,x:(X(i0)+X(i1))/2,z:(Z(j0)+Z(j1))/2,r:Math.max(i1-i0,j1-j0)*G/2})}
  WOOD.tu=[u];
  WD.lodT=all=>{const c=GL.cam.position;/* 遠景分塊：看得多遠隨視點高度，霧裡看不見的不畫 */for(const m of WD.farM||[]){const b=m.geometry.boundingSphere;m.visible=all||Math.hypot(b.center.x-c.x,b.center.z-c.z)-b.radius<13000+c.y*14}for(const q of WD.terr){const near=all||Math.max(Math.abs(q.x-c.x),Math.abs(q.z-c.z))-q.r<450;q.ms[0].visible=near;q.ms[1].visible=!near}}}
// 橋面人行道的占位：鋪橋面時先登記，之後的堤防牆、樹、路燈、建物都會避開
function walkOcc(RB){const by=new Map(RB.map(r=>[r.ri,r]));for(const[ri,sd,W,A0=0,A1=1e9]of M.brw||[]){const r=by.get(ri);if(!r)continue;const at=(i,o)=>[r.p[i][0]+r.nr[i][0]*sd*o,r.p[i][2]+r.nr[i][1]*sd*o],w=i=>r.wv?r.wv[i]:r.w;for(let i=0;i<r.p.length-1;i++)if(r.s[i+1]>A0+.5&&r.s[i]<A1-.5)OCC.put([at(i,w(i)),at(i+1,w(i+1)),at(i+1,w(i+1)+.4+W),at(i,w(i)+.4+W)],Math.min(r.p[i][1],r.p[i+1][1])-.7,Math.max(r.p[i][1],r.p[i+1][1])+1.25,'r')}}
// ── 橋面人行道：M.brw＝[[橋面編號,側（1 右 -1 左）,寬,起里程?,迄里程?,[[塔柱里程,半長,內緣退縮],…]?],…]，掛在護欄外側，跟著橋面起伏；外緣欄杆與平面跨河橋同一套材質
function deckWalks(con,rail){const by=new Map((WD.rib||[]).map(r=>[r.ri,r]));for(const[ri,sd,W,A0=0,A1=1e9,TW=[]]of M.brw||[]){const r=by.get(ri);if(!r)continue;const n=r.p.length,at=(i,o,y)=>[r.p[i][0]+r.nr[i][0]*sd*o,r.p[i][1]+y,r.p[i][2]+r.nr[i][1]*sd*o];
  // 六面體：沿橋方向兩端各自的高度
  const bar=(g,f,o0,o1,y0,y1,ends)=>{const A=f(0),B=f(1),c=(p,o,y)=>[p[0]+p[3]*sd*o,p[1]+y,p[2]+p[4]*sd*o],q=(a,b,c1,d,N)=>{const u=b.map((v,k)=>v-a[k]),v=d.map((w,k)=>w-a[k]),k=(u[1]*v[2]-u[2]*v[1])*N[0]+(u[2]*v[0]-u[0]*v[2])*N[1]+(u[0]*v[1]-u[1]*v[0])*N[2];g.quad(...(k>0?[a,b,c1,d]:[d,c1,b,a]).map(p=>g.v({position:p,normal:N})))},O=[A[3]*sd,0,A[4]*sd],I=O.map(v=>-v),T=[B[0]-A[0],0,B[2]-A[2]],L=Math.hypot(T[0],T[2])||1;
    q(c(A,o0,y1),c(A,o1,y1),c(B,o1,y1),c(B,o0,y1),[0,1,0]);q(c(A,o0,y0),c(A,o1,y0),c(B,o1,y0),c(B,o0,y0),[0,-1,0]);q(c(A,o1,y0),c(B,o1,y0),c(B,o1,y1),c(A,o1,y1),O);q(c(A,o0,y0),c(B,o0,y0),c(B,o0,y1),c(A,o0,y1),I);
    if(ends)for(const[P,k]of[[A,-1],[B,1]])q(c(P,o0,y0),c(P,o1,y0),c(P,o1,y1),c(P,o0,y1),[T[0]/L*k,0,T[2]/L*k])};
  const on=i=>i>=0&&i<n-1&&r.s[i+1]>A0+.5&&r.s[i]<A1-.5;
  for(let i=0;i<n-1;i++){if(!on(i))continue;const w=[r.wv?r.wv[i]:r.w,r.wv?r.wv[i+1]:r.w],L=r.s[i+1]-r.s[i],P=t=>{const l=(a,b)=>a+(b-a)*t,nx=l(r.nr[i][0],r.nr[i+1][0]),nz=l(r.nr[i][1],r.nr[i+1][1]),o=l(w[0],w[1])+.36;return[l(r.p[i][0],r.p[i+1][0])+nx*sd*o,Math.max(0,l(r.p[i][1],r.p[i+1][1])),l(r.p[i][2],r.p[i+1][2])+nz*sd*o,nx,nz]};
    for(const[k,t]of[[i-1,0],[i+1,1]])if(!on(k)&&k>=0&&k<n-1)for(const[a,b]of[[1.12,1.2],[.72,.77],[.15,.36]])bar(a<.2?con:rail,j=>P(t?1-(1-j)*.09/L:j*.09/L),0,W,a,b,1);/* 中途起訖：端部欄杆 */const e=!on(i-1)||!on(i+1),ym=Math.max(P(0)[1],P(1)[1]);{const y0=ym>.9?-.32:-Math.min(P(0)[1],P(1)[1])-.25,K=[0,1];for(const[c,h]of TW)for(const v of[c-h,c+h]){const t=(v-r.s[i])/L;if(t>.001&&t<.999)K.push(t)}K.sort((a,b)=>a-b);/* 塔柱占掉內側：踏板只留外側 */for(let k=1;k<K.length;k++){const m=r.s[i]+(K[k-1]+K[k])/2*L,c=TW.find(q=>Math.abs(m-q[0])<q[1]);bar(con,K.length>2?j=>P(K[k-1]+(K[k]-K[k-1])*j):P,c?c[2]:0,W,y0,.15,e||K.length>2)}}bar(con,P,W-.16,W,.15,.36,e);bar(rail,P,W-.13,W-.05,1.12,1.2,e);bar(rail,P,W-.115,W-.065,.72,.77,e);
    for(let s=Math.ceil(r.s[i]/2.2)*2.2;s<r.s[i+1];s+=2.2){const t=(s-r.s[i])/L,h=.045/L;bar(rail,k=>P(Math.min(1,Math.max(0,t+(k?h:-h)))),W-.13,W-.05,.36,1.12,1)}}
  // 人行道底下由懸臂梁托住（離地夠高才有）
  for(let s=Math.max(3,A0+2);s<Math.min(r.s[n-1],A1)-2;s+=6){if(TW.some(q=>Math.abs(s-q[0])<q[1]+.2))continue;let i=0;while(i<n-2&&r.s[i+1]<s)i++;const L=r.s[i+1]-r.s[i],t=(s-r.s[i])/L,l=(a,b)=>a+(b-a)*t,y=l(r.p[i][1],r.p[i+1][1]);if(y<1.6)continue;const nx=l(r.nr[i][0],r.nr[i+1][0]),nz=l(r.nr[i][1],r.nr[i+1][1]),o=(r.wv?l(r.wv[i],r.wv[i+1]):r.w)+.2,tx=(r.p[i+1][0]-r.p[i][0])/L*.17,tz=(r.p[i+1][2]-r.p[i][2])/L*.17,b=k=>[l(r.p[i][0],r.p[i+1][0])+nx*sd*o+(k?tx:-tx),y,l(r.p[i][2],r.p[i+1][2])+nz*sd*o+(k?tz:-tz),nx,nz];bar(con,b,-.1,W-.35,-.68,-.3,1)}}}
// ── 平面道路跨水：橋側梁、欄杆、橋墩
// 停車格被墩柱、橋欄、擋土牆占到，或急彎內側互相擠到的：留空格
function parkFix(){const P=M.park||[],H=new Hash(12);let n=0;for(let i=0;i<P.length;i+=5){if(!P[i+4]||P[i+3]===4||P[i+3]===7/* 屋頂車格 */)continue;const x=P[i]/10,z=P[i+1]/10,a=P[i+2]/1000,c=Math.cos(a),s=Math.sin(a),C=[[-2.4,-.95],[2.4,-.95],[2.4,.95],[-2.4,.95]].map(([u,v])=>[x+u*c-v*s,z+u*s+v*c]),b=OCC.bb(C);if(OCC.hit(C,.1,1.5,'r',.02)||(H.at(x,z)||[]).some(q=>satPen(C,q)>.02)){P[i+4]=0;n++;continue}H.add(b[0]-2.6,b[1]-2.6,b[2]+2.6,b[3]+2.6,C)}WD.parkOff=n}
function buildBridges(){bridgeJoints();const con=new GB({position:3,normal:3}),rail=new GB({position:3,normal:3});
  /* 外側還是鋪面（匝道開口、路口轉角的地形也會被挖低）就不是橋邊，不加欄杆 */const RT=new Map(M.road.map(([i,j,p])=>[i+','+j,p])),onRd=(x,z)=>!!RT.get(Math.floor((x-M.b[0])/M.tl)+','+Math.floor((z-M.b[1])/M.tl))?.some(rs=>GND.pip(rs,x*10,z*10));
  const cover=(x,z,me,pd=.2)=>{const l=NAV.sh.at(x,z);if(l)for(const s of l){if(s.e===me||s.y>.6||!'ABCDEF'.includes(s.e.t))continue;const dx=x-s.x,dz=z-s.z,t=dx*s.tx+dz*s.tz;if(t<-1||t>s.l+1)continue;if(Math.abs(dx*-s.tz+dz*s.tx)<s.w+pd)return true}return false};
  const box=(g,P,Q,n,o0,o1,y0,y1)=>{const c=(p,o,y)=>[p[0]+n[0]*o,y,p[1]+n[1]*o];const f=(a,b,c1,d,N)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];const k=(u[1]*v[2]-u[2]*v[1])*N[0]+(u[2]*v[0]-u[0]*v[2])*N[1]+(u[0]*v[1]-u[1]*v[0])*N[2];g.quad(...(k>0?[a,b,c1,d]:[d,c1,b,a]).map(q=>g.v({position:q,normal:N})))};
    f(c(P,o0,y1),c(P,o1,y1),c(Q,o1,y1),c(Q,o0,y1),[0,1,0]);f(c(P,o0,y0),c(P,o1,y0),c(Q,o1,y0),c(Q,o0,y0),[0,-1,0]);f(c(P,o1,y0),c(Q,o1,y0),c(Q,o1,y1),c(P,o1,y1),[n[0],0,n[1]]);f(c(P,o0,y0),c(Q,o0,y0),c(Q,o0,y1),c(P,o0,y1),[-n[0],0,-n[1]])};
  let n=0;const q={},q2={},qa={},qb={};for(const e of NAV.E){if(!'ABCDEF'.includes(e.t)||!e.flat)continue;let lastP=-99;const st=e.L/Math.max(1,Math.round(e.L/3));
      /* 對側不是水、連續又不到 15 公尺：只是匝道邊坡或岸角的小凹地，不是橋 */const want=(s,sd)=>{NAV.at(e,s,qa);NAV.at(e,Math.min(e.L,s+st),qb);const nx=-qa.tz,nz=qa.tx,o=sd*(e.w+.22),x=(qa.x+qb.x)/2+nx*(o+sd*.6),z=(qa.z+qb.z)/2+nz*(o+sd*.6);return!(GND.terr(x,z)>-.35||GND.walk(x,z)>.1||cover(x,z,e)||onRd(x+nx*sd*.8,z+nz*sd*.8))},real=(s,sd)=>{if(want(s,-sd))return true;let c=1;for(let t=s-st;t>=-.01&&c<5&&want(t,sd);t-=st)c++;for(let t=s+st;t<e.L-.5&&c<5&&want(t,sd);t+=st)c++;return c>4};
      for(let s=0;s<e.L-.5;s+=st){NAV.at(e,s,q);NAV.at(e,Math.min(e.L,s+st),q2);const N=[-q.tz,q.tx];const mx=(q.x+q2.x)/2,mz=(q.z+q2.z)/2;
      for(const sd of[-1,1]){const o=sd*(e.w+.22),px=mx+N[0]*(o+sd*.6),pz=mz+N[1]*(o+sd*.6);if(GND.terr(px,pz)>-.35||GND.walk(px,pz)>.1||cover(px,pz,e)||onRd(px+N[0]*sd*.8,pz+N[1]*sd*.8)||!real(s,sd))continue;const nn=[N[0]*sd,N[1]*sd],P=[q.x+N[0]*o,q.z+N[1]*o],Q=[q2.x+N[0]*o,q2.z+N[1]*o];if([P,Q,[mx+N[0]*o,mz+N[1]*o]].some(([x,z])=>cover(x,z,e,-.05)||GND.rib(x,z,.6,1.1)||GND.rib(x+nn[0]*.6,z+nn[1]*.6,.6,1.1))||OCC.hit([[P[0]-nn[0]*.15,P[1]-nn[1]*.15],[Q[0]-nn[0]*.15,Q[1]-nn[1]*.15],[Q[0]+nn[0]*.25,Q[1]+nn[1]*.25],[P[0]+nn[0]*.25,P[1]+nn[1]*.25]],-.5,1,'b'))continue;
        OCC.put([[P[0]-nn[0]*.15,P[1]-nn[1]*.15],[Q[0]-nn[0]*.15,Q[1]-nn[1]*.15],[Q[0]+nn[0]*.25,Q[1]+nn[1]*.25],[P[0]+nn[0]*.25,P[1]+nn[1]*.25]],-1.5,1.06,'r');box(con,P,Q,nn,-.15,.25,-1.5,.62);box(rail,P,Q,nn,-.02,.08,.98,1.06);if((s/st|0)%1===0)box(rail,P,[P[0]+q.tx*.09,P[1]+q.tz*.09],nn,-.02,.06,.6,1.0);
        WD.walls.add(P[0],P[1],Q[0],Q[1],{x:P[0]-nn[0]*.15,z:P[1]-nn[1]*.15,X:Q[0]-nn[0]*.15,Z:Q[1]-nn[1]*.15,nx:-nn[0],nz:-nn[1],y0:-1.5,y1:1,bar:1});n++}
      const tc=GND.terr(mx,mz);if(tc<-1.2){box(con,[q.x,q.z],[q2.x,q2.z],[N[0],N[1]],-e.w-.2,e.w+.2,-1.0,-.12);if(tc<-2.4&&s-lastP>26&&s>8&&e.L-s>8){lastP=s;box(con,[q.x,q.z],[q.x+q.tx*1.5,q.z+q.tz*1.5],[N[0],N[1]],-e.w*.8,e.w*.8,tc-1,-1.0)}}}}
  /* M.wrail＝[[矮牆高,x,z,x,z…]…]（公尺）：人行道外緣臨水的矮牆＋金屬欄杆（同跨河橋材質），高度取人行道面 */
  for(const q of M.wrail||[]){const H=q[0],low=H>.4?-1.5:-.5;let u=0;for(let i=1;i+3<q.length;i+=2){const A=[q[i],q[i+1]],B=[q[i+2],q[i+3]],L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<.3)continue;const tx=(B[0]-A[0])/L,tz=(B[1]-A[1])/L,nn=[-tz,tx],c=[-.14,.14],F=[[A[0]+nn[0]*c[0],A[1]+nn[1]*c[0]],[B[0]+nn[0]*c[0],B[1]+nn[1]*c[0]],[B[0]+nn[0]*c[1],B[1]+nn[1]*c[1]],[A[0]+nn[0]*c[1],A[1]+nn[1]*c[1]]];
    if(OCC.hit(F,-.4,1.1,'b',.02)||GND.rib((A[0]+B[0])/2,(A[1]+B[1])/2,.6,1.1))continue;OCC.put(F,low,1.2,'r');box(con,A,B,nn,-.14,.14,low,H+.16);for(const y of H>.4?[1.1,.88]:[1.1,.8,.5])box(rail,A,B,nn,-.03,.03,y,y+.06);
    for(let s=(2-u%2)%2;s<L;s+=2){const P=[A[0]+tx*s,A[1]+tz*s];box(rail,P,[P[0]+tx*.07,P[1]+tz*.07],nn,-.04,.04,H+.1,1.14)}u+=L;
    WD.walls.add(A[0],A[1],B[0],B[1],{x:A[0],z:A[1],X:B[0],Z:B[1],nx:nn[0],nz:nn[1],y0:-1.5,y1:1.1,bar:1,th:.14});n++}}
  deckWalks(con,rail);
  if(con.n)addMesh(con.build(),gMat('conc',{color:0xc0bcb2}),{cast:1});if(rail.n)addMesh(rail.build(),gMat('conc',{color:0x7e8a8c}),{cast:1});parkFix();return n}
// ── 河岸與湖岸（依 M.water 真實水岸線建置平滑 3D 護岸、壓頂、親水步道與水際浪花）
function waterRingsInfo(){
  const [X0,Z0,X1,Z1]=M.b,out=[];
  /* 河在西邊被切斷的直邊（後面接遠景的河）不是河岸 */const wf=p=>(M.wfill||[]).some(q=>p[0]>q[0]&&p[0]<q[2]+1&&p[1]>q[1]&&p[1]<q[3]);
  const onB=(a,b)=>wf(a)&&wf(b)||(Math.abs(a[0]-X0)<3&&Math.abs(b[0]-X0)<3)||(Math.abs(a[0]-X1)<3&&Math.abs(b[0]-X1)<3)||(Math.abs(a[1]-Z0)<3&&Math.abs(b[1]-Z0)<3)||(Math.abs(a[1]-Z1)<3&&Math.abs(b[1]-Z1)<3);
  for(const rs of M.water){
    const c0=rs[0];let mnx=1e9,mxx=-1e9,mnz=1e9,mxz=-1e9;
    for(let i=0;i<c0.length;i+=2){const x=c0[i]/10,z=c0[i+1]/10;if(x<mnx)mnx=x;if(x>mxx)mxx=x;if(z<mnz)mnz=z;if(z>mxz)mxz=z}
    const lake=Math.hypot(mxx-mnx,mxz-mnz)<520;
    for(const r of rs){
      const raw=[];for(let i=0;i<r.length;i+=2)raw.push([r[i]/10,r[i+1]/10]);
      if(raw.length<3)continue;
      // 判定指向陸地側的法線符號（用多邊形內外查詢驗證）
      const cand=[];for(let i=0;i<raw.length;i++){const a=raw[i],b=raw[(i+1)%raw.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>1.5&&!onB(a,b))cand.push([l,a,b])}
      cand.sort((u,v)=>v[0]-u[0]);let vote=0;
      for(const[l,a,b]of cand.slice(0,7)){const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,nx=(b[1]-a[1])/l,nz=-(b[0]-a[0])/l;
        const p1=GND.pip(rs,(mx+nx*1.8)*10,(mz+nz*1.8)*10),p2=GND.pip(rs,(mx-nx*1.8)*10,(mz-nz*1.8)*10);
        if(!p1&&p2)vote++;else if(p1&&!p2)vote--}
      const sg=vote>=0?1:-1;
      // 長線段細分（每段 <= 9m），確保彎道與高程取樣平順
      // 岸邊有落地的匝道口或路面時加密到 2.2m，否則壓頂石會從兩側直接拉過路面
      const nearPv=(a,b,l)=>{const nx=(b[1]-a[1])/l*sg,nz=-(b[0]-a[0])/l*sg,n=Math.ceil(l/4);for(let j=0;j<=n;j++)for(const o of[1,3.2]){const x=lerp(a[0],b[0],j/n)+nx*o,z=lerp(a[1],b[1],j/n)+nz*o;if(GND.paved(x,z))return true;const q=GND.rib(x,z,1.4,1.8);if(q&&q.y<1.4)return true}return false};
      const P=[],bd=[];for(let i=0;i<raw.length;i++){const a=raw[i],b=raw[(i+1)%raw.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.2)continue;const B=onB(a,b),k=B?1:Math.max(1,Math.ceil(l/(nearPv(a,b,l)?2.2:9)));for(let j=0;j<k;j++){P.push([lerp(a[0],b[0],j/k),lerp(a[1],b[1],j/k)]);bd.push(B)}}
      const m=P.length;if(m<3)continue;
      const eN=[],eT=[],eL=[];for(let i=0;i<m;i++){const a=P[i],b=P[(i+1)%m],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;eT.push([dx/l,dz/l]);eN.push([dz/l*sg,-dx/l*sg]);eL.push(l)}
      const vN=[],mit=[],s=[0];for(let i=0;i<m;i++){const n0=eN[(i-1+m)%m],n1=eN[i];let mx=n0[0]+n1[0],mz=n0[1]+n1[1],ml=Math.hypot(mx,mz);if(ml<1e-3){mx=n1[0];mz=n1[1];ml=1}mx/=ml;mz/=ml;const dp=Math.max(mx*n1[0]+mz*n1[1],.35);vN.push([mx,mz]);mit.push(clamp(1/dp,1,1.65));if(i>0)s.push(s[i-1]+eL[i-1])}
      /* M.shoal＝[[x,z]…]：環內有這個點的是天然沙洲，用泥灘草坡岸，不做混凝土護岸與步道 */const shoal=r!==c0&&(M.shoal||[]).some(q=>GND.pip([r],q[0]*10,q[1]*10));
      out.push({rs,lake,shoal,P,bd,eN,eT,eL,vN,mit,s,sg});
    }
  }
  return out;
}
// 天然沙洲的岸坡：2 m 方格，高度只看離岸多遠（泥灘緩升、再接草坡），尖角與窄處不會互相折疊；往內接到地形為止
function shoalMesh(BG,P,eL){const S=2,m=P.length,rg=[P.flat()],B=OCC.bb(P),x0=B[0]-3,z0=B[1]-3,w=Math.ceil((B[2]+3-x0)/S)+1,h=Math.ceil((B[3]+3-z0)/S)+1,D=new Float32Array(w*h),Y=new Float32Array(w*h);
  const K=[[-2,-2.9],[.2,-1.93],[1.9,-1.42],[3.5,-.8],[4.9,-.32],[6.3,-.05],[7.6,-.012]],f=d=>{if(d<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(d<K[i][0])return lerp(K[i-1][1],K[i][1],(d-K[i-1][0])/(K[i][0]-K[i-1][0]));return K.at(-1)[1]};
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=x0+i*S,z=z0+j*S;let q=1e9;for(let k=0;k<m;k++){const a=P[k],b=P[(k+1)%m],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(eL[k]*eL[k])),u=x-a[0]-dx*t,v=z-a[1]-dz*t,l=u*u+v*v;if(l<q)q=l}
    const d=Math.sqrt(q)*(GND.pip(rg,x,z)?1:-1);D[j*w+i]=d;Y[j*w+i]=f(d+(d>.5&&d<7?.45*Math.sin(x*.41+z*.23)+.35*Math.sin(z*.67-x*.19):0))}
  const id=new Map(),at=(g,i,j)=>{const k=j*w+i;let M_=id.get(g);if(!M_)id.set(g,M_=new Map());let v=M_.get(k);if(v===undefined){const y=(a,b)=>Y[clamp(b,0,h-1)*w+clamp(a,0,w-1)],nx=y(i-1,j)-y(i+1,j),nz=y(i,j-1)-y(i,j+1),l=Math.hypot(nx,2*S,nz),X=x0+i*S,Z=z0+j*S;v=g.v({position:[X,Y[k],Z],normal:[nx/l,2*S/l,nz/l],aB:[X+Z,1,3,0]});M_.set(k,v)}return v};
  for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){const k=j*w+i,q=[k,k+1,k+w+1,k+w];if(q.every(n=>D[n]<-1.9)||q.every(n=>D[n]>6.5&&GND.terr(x0+n%w*S,z0+(n/w|0)*S)>-.03))continue;const g=BG.g(x0+(i+.5)*S,z0+(j+.5)*S);g.quad(at(g,i,j),at(g,i,j+1),at(g,i+1,j+1),at(g,i+1,j))}}
// M.creek＝[{n,w,p:[[x,z]…]}…]：兩岸是草坡的溪（w＝水面半寬），岸腳一道塊石，不做混凝土護岸與步道
const onCreek=(x,z)=>(M.creek||[]).some(c=>{const r=c.w+3.2;for(let i=1;i<c.p.length;i++){const a=c.p[i-1],b=c.p[i],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)),u=x-a[0]-dx*t,v=z-a[1]-dz*t;if(u*u+v*v<r*r)return true}return false});
function buildRiverbanks(rings){
  const BG=new CGB({position:3,normal:3,aB:4}),FG=new CGB({position:3,normal:3,aF:3});
  const addQuad=(g,a,b,c,d,n,flip,ex)=>{
    const v=[a,b,c,d].map((p,k)=>g.v({position:p,normal:n,...ex[k]}));
    flip?g.quad(v[0],v[3],v[2],v[1]):g.quad(v[0],v[1],v[2],v[3]);
  };
  for(const R of rings){
    const{rs,lake,shoal,P,bd,eT,eN,eL,vN,mit,s}=R,m=P.length;
    // 每點先評估岸型、高程與道路／橋梁／建物避讓，並找出地形回到地面的真實外緣距離 oLand
    const st=new Float32Array(m),yTop=new Float32Array(m),lip=new Float32Array(m),reach=new Float32Array(m),tuck=new Float32Array(m),oLand=new Float32Array(m);
    for(let i=0;i<m;i++){
      const [x,z]=P[i],[nx,nz]=vN[i],mt=mit[i],sharp=mt>1.32?clamp(1.75-mt*.45,.55,1):1;
      const y6=GND.terr(x+nx*6,z+nz*6),y10=GND.terr(x+nx*10,z+nz*10),y14=GND.terr(x+nx*14,z+nz*14);
      const narrow=y10<-1.1&&y14<-1.1||GND.pip(rs,(x+nx*9.5)*10,(z+nz*9.5)*10);
      const hill=!lake&&!narrow&&(y10>1.35||y14>2.8);
      const ck=onCreek(x,z);st[i]=ck?4:hill?2:lake?1:0;
      let rdIn=false,rdOut=false,lmHit=false;
      for(const o of[0,1.6,3.2]){const px=x+nx*o,pz=z+nz*o;if(onLane(px,pz,.75)||GND.deck(px,pz)||GND.walk(px,pz)>.05||GND.paved(px,pz)){rdIn=true;break}const rb=GND.rib(px,pz,1.4,1.8);if(rb&&rb.y<1.4){rdIn=true;break}}
      for(const o of[4.2,6.5,9.0,11.0]){const px=x+nx*o,pz=z+nz*o;if(onLane(px,pz,.6)||GND.walk(px,pz)>.05||GND.paved(px,pz)||OCC.hit(OCC.circ(px,pz,.7),-.2,1.8,'b')){rdOut=true;break}const rb=GND.rib(px,pz,1.4,1.8);if(rb&&rb.y<1.4){rdOut=true;break}}
      for(const o of[1.2,2.8,4.2]){const px=x+nx*o,pz=z+nz*o;if(OCC.hit(OCC.circ(px,pz,.9),-.3,1.6,'l')){lmHit=true;break}}
      yTop[i]=hill?clamp(Math.max(y6,0),0,2.4):rdIn?-.16:.015;
      lip[i]=(ck||hill||rdIn||lmHit)?0:lake?.065:.085;
      reach[i]=(narrow?.48:1)*sharp;
      tuck[i]=(rdIn||rdOut)?1:0;
      // 往陸地側尋找 8m 地形網格回到平地 (>-0.12m) 的距離，避免湖角凹處步道後方露出下陷溝槽
      let ol=lake?10.5:11.2;
      if(!hill&&!rdIn&&!rdOut&&!narrow){
        for(let o=7.5;o<=19.5;o+=1.5){
          const px=x+nx*o*mt,pz=z+nz*o*mt;
          if(onLane(px,pz,.6)||GND.walk(px,pz)>.05||OCC.hit(OCC.circ(px,pz,.7),-.2,1.8,'b')||GND.pip(rs,px*10,pz*10)){ol=Math.max(6.5,o-1.2);break}
          ol=o;if(GND.terr(px,pz)>-.10)break;
        }
      }
      oLand[i]=ol*reach[i];
    }
    // 沿岸線平滑 2 輪，消除橋頭與山坡接縫台階
    for(let pass=0;pass<2;pass++){
      const y2=yTop.slice(),l2=lip.slice(),o2=oLand.slice();
      for(let i=0;i<m;i++){const a=(i-1+m)%m,b=(i+1)%m;if(bd[i]||bd[a])continue;yTop[i]=y2[a]*.25+y2[i]*.5+y2[b]*.25;lip[i]=l2[a]*.25+l2[i]*.5+l2[b]*.25;oLand[i]=o2[a]*.25+o2[i]*.5+o2[b]*.25}
    }
    // 斷面輪廓（由水底往陸地 8 個控制點）：[offset, y, vProfile]
    const prof=i=>{
      const [x,z]=P[i],[nx,nz]=vN[i],mt=mit[i],r=reach[i],k=st[i],yt=yTop[i],lp=lip[i],tk=tuck[i],ol=oLand[i];
      const pt=(o,y)=>{const O=o*mt;return[x+nx*O,y,z+nz*O]};
      const yOut=o=>{const h=GND.terr(x+nx*o*mt,z+nz*o*mt);return tk?Math.min(h,-.16):Math.min(h,yt)-.14};
      if(k===1){ // 公園湖岸（大湖、碧湖）：石砌護岸＋壓頂＋環湖步道＋草坪無縫接回地形
        const o6=Math.max(4.6*r,ol-.5),o7=o6+1.8;
        return [
          [pt(-.9,-2.70),0.00],[pt(.20,-1.90),0.24],[pt(1.10,yt-.02),0.55],[pt(1.18,yt+lp),0.59],
          [pt(1.68,yt+lp),0.64],[pt(4.10*r,tk?-.14:yt+.012),0.78],[pt(o6,tk?-.16:Math.max(yt-.018,-.018)),0.91],[pt(o7,tk?yOut(o7):Math.min(GND.terr(x+nx*o7*mt,z+nz*o7*mt),-.02)-.12),1.00]
        ];
      }
      if(k===2){ // 山谷溪岸（新店溪上游等）：自然塊石護坡接山坡
        const yMid=lerp(-1.90,yt,.55);
        return [
          [pt(-1.1,-2.75),0.00],[pt(.35,-1.90),0.24],[pt(2.4,yMid),0.52],[pt(4.2,yt),0.66],
          [pt(5.8*r,yt+.08),0.78],[pt(8.2*r,Math.max(GND.terr(x+nx*8.2*r*mt,z+nz*8.2*r*mt)-.08,yt-.15)),0.91],[pt(10.8*r,yOut(10.8*r)),1.00],[pt(11.4*r,yOut(11.4*r)-.15),1.00]
        ];
      }
      const o6=Math.max(6.8*r,ol-.4),o7=o6+1.8;
      if(k===4){ // 草坡溪岸：岸腳塊石，其上整面草坡到岸頂
        return [
          [pt(-1.1,-2.75),0.00],[pt(.15,-1.90),0.24],[pt(.55,-1.50),0.34],[pt(2.5*r,lerp(-1.5,yt,.52)),0.60],
          [pt(4.3*r,yt-.05),0.72],[pt(5.6*r,tk?-.14:yt+.012),0.82],[pt(o6,tk?-.16:Math.max(yt-.018,-.018)),0.91],[pt(o7,tk?yOut(o7):Math.min(GND.terr(x+nx*o7*mt,z+nz*o7*mt),-.02)-.12),1.00]
        ];
      }
      // 都市河川（淡水河、基隆河、新店溪）：混凝土／塊石護岸斜坡＋壓頂＋親水步道＋草皮過渡
      return [
        [pt(-1.1,-2.75),0.00],[pt(.35,-1.90),0.24],[pt(2.85,yt-.03),0.55],[pt(2.98,yt+lp),0.59],
        [pt(3.52,yt+lp),0.64],[pt(5.85*r,tk?-.14:yt+.016),0.78],[pt(o6,tk?-.16:Math.max(yt-.018,-.018)),0.91],[pt(o7,tk?yOut(o7):Math.min(GND.terr(x+nx*o7*mt,z+nz*o7*mt),-.02)-.12),1.00]
      ];
    };
    const rows=[];for(let i=0;i<m;i++)rows.push(prof(i));
    if(shoal)shoalMesh(BG,P,eL);
    for(let i=0;i<m;i++){
      if(bd[i])continue;
      const j=(i+1)%m,A=rows[i],B=rows[j],mx=(P[i][0]+P[j][0])/2,mz=(P[i][1]+P[j][1])/2;
      const g=BG.g(mx,mz),fg=FG.g(mx,mz),flip=(eT[i][0]*eN[i][1]-eT[i][1]*eN[i][0])<0;
      const s0=s[i],s1=j>i?s[j]:s[i]+R.eL[i],ck=st[i]===4||st[j]===4,sti=ck?4:st[i],stj=ck?4:st[j],ti=tuck[i],tj=tuck[j];
      if(!shoal)for(let k=0;k<A.length-1;k++){
        const a0=A[k][0],a1=A[k+1][0],b0=B[k][0],b1=B[k+1][0];
        const u=[a1[0]-a0[0],a1[1]-a0[1],a1[2]-a0[2]],v=[b0[0]-a0[0],b0[1]-a0[1],b0[2]-a0[2]];
        let nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0];
        if(flip){nx=-nx;ny=-ny;nz=-nz}
        const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;
        addQuad(g,a0,a1,b1,b0,[nx,ny,nz],flip,[
          {aB:[s0,A[k][1],sti,ti]},{aB:[s0,A[k+1][1],sti,ti]},{aB:[s1,B[k+1][1],stj,tj]},{aB:[s1,B[k][1],stj,tj]}
        ]);
      }
      // 水際動畫微浪與岸線接觸陰影帶（y = -1.885，緊貼水岸往水心延伸 2.2m）
      const fo=(idx,o)=>{const O=o*mit[idx];return[P[idx][0]+vN[idx][0]*O,-1.885,P[idx][1]+vN[idx][1]*O]};
      const f0=fo(i,.50),f1=fo(i,-2.25),f2=fo(j,-2.25),f3=fo(j,.50),lk=lake?1:0;
      const ff=!flip; // f0->f1 指向水心（與 A->B 相反）
      addQuad(fg,f0,f1,f2,f3,[0,1,0],ff,[
        {aF:[s0,0,lk]},{aF:[s0,1,lk]},{aF:[s1,1,lk]},{aF:[s1,0,lk]}
      ]);
    }
  }
  const bm=patch(new T.MeshStandardMaterial({roughness:.88,metalness:0}),{
    key:'bank',base:'vWP.y',
    u:{tC:{value:TX.concD},tCN:{value:TX.concN},tW:{value:TX.walkD},tG:{value:TX.grassD},tGN:{value:TX.grassN}},
    vp:'attribute vec4 aB;varying vec4 vB;',vb:'vB=aB;',
    fp:WETF+'uniform sampler2D tC,tCN,tW,tG,tGN;varying vec4 vB;float gBRo;vec2 gBN;',
    map:`{
      float s=vB.x,vp=vB.y,st=vB.z,tk=vB.w;vec3 gN=normalize(cross(dFdx(vWP),dFdy(vWP)));float up=smoothstep(.55,.85,abs(gN.y));
      float n1=texture2D(uNoise,vWP.xz*.011).r,n2=texture2D(uNoise,vWP.xz*.09).g,n3=texture2D(uNoise,vWP.xz*.37).b;
      vec3 cn=texture2D(tC,vec2(s*.18,vWP.y*.28)).rgb;vec4 cnn=texture2D(tCN,vec2(s*.18,vWP.y*.28));
      gBRo=.86;gBN=cnn.rg*2.-1.;
      // 與地形一致的草皮色，確保外緣與河濱公園無縫銜接
      vec2 gu=vWP.xz/3.;vec3 gr=texture2D(tG,gu).rgb;float gl=dot(gr,vec3(.35,.45,.2));
      vec2 rA=mat2(.829,.559,-.559,.829)*vWP.xz,rB=mat2(.423,-.906,.906,.423)*vWP.xz;
      float f1=texture2D(uNoise,rA*.213+vWP.y*.11).r*.62+texture2D(uNoise,rB*.041).r*.38,f2=texture2D(uNoise,rB*.77+vWP.y*.31).g*.72+texture2D(uNoise,rA*1.93).r*.28;
      float fc=smoothstep(.36,.64,f1*.55+f2*.45),dry=smoothstep(.50,.72,n1*.55+f1*.45);
      vec3 grs=mix(mix(vec3(.082,.128,.034),vec3(.150,.190,.058),fc),vec3(.235,.215,.105),dry*.55)*(.40+gl*2.3)*mix(.82,1.14,n2);
      grs=mix(grs,vec3(.175,.135,.088)*(.55+gl*1.4),smoothstep(.66,.80,n2*.5+f2*.3+n1*.2)*.75);
      vec3 col=grs;
      if(st>3.5){ // Style 4: 草坡溪岸，只有岸腳一道塊石
        vec2 bu=vec2(s*1.6,vWP.y*2.2);bu.x+=.45*mod(floor(bu.y),2.);vec2 bf=abs(fract(bu)-.5);float stone=smoothstep(.47,.36,max(bf.x,bf.y)+(n3-.5)*.14);
        vec3 rk=mix(vec3(.075,.07,.055),mix(vec3(.17,.165,.145),vec3(.30,.285,.245),h21(floor(bu)))*(.65+cn*1.1),stone);
        float gk=smoothstep(-1.72,-1.42,vWP.y+(n2-.5)*.35);col=mix(rk,grs*mix(.78,1.,smoothstep(-1.6,-.4,vWP.y)),gk);gBRo=mix(.80,.96,gk);
      }else if(st>2.5){ // Style 3: 河中沙洲的泥灘，越高草越密
        float mh=vWP.y+(n2-.5)*.7+(f2-.5)*.6;vec3 md=mix(vec3(.150,.122,.086),vec3(.235,.200,.145),n3)*(.62+cn*.9)*mix(.84,1.12,n1);
        float ck=texture2D(uNoise,vWP.xz*.9).r;md*=mix(.80,1.06,smoothstep(.35,.6,ck));
        col=mix(md,grs,smoothstep(-1.05,-.30,mh));gBRo=mix(.70,.96,smoothstep(-1.05,-.30,mh));
      }else if(st>1.5){ // Style 2: 山谷自然塊石護岸
        vec2 bu=vec2(s*1.25,vWP.y*1.65);bu.x+=.45*mod(floor(bu.y),2.);vec2 bf=abs(fract(bu)-.5),bi=floor(bu);
        float stone=smoothstep(.46,.34,max(bf.x,bf.y)+(n3-.5)*.14),hv=h21(bi);
        vec3 rk=mix(vec3(.15,.145,.13),vec3(.29,.27,.23),hv)*(.65+cn*1.1)*mix(.82,1.14,n2);
        rk=mix(vec3(.08,.075,.06),rk,stone);
        float ms=smoothstep(.35,.72,n2*.6+n3*.4)*smoothstep(.6,-1.6,vWP.y);rk=mix(rk,vec3(.055,.09,.035),ms*.55);
        col=mix(rk,grs,smoothstep(.66,.86,vp));gBRo=mix(.82,.96,smoothstep(.66,.86,vp));
      }else if(vp<.57){ // 護岸坡面／石砌湖岸
        if(st>.5){ // Style 1: 公園石砌護岸（大湖、碧湖）
          vec2 su=vec2(s/0.58,vWP.y/0.29);su.x+=.5*mod(floor(su.y),2.);vec2 sf=abs(fract(su)-.5);float hv=h21(floor(su));
          float fw=max(fwidth(su.x),fwidth(su.y));float mt=smoothstep(.44-fw,.47+fw,max(sf.x,sf.y));
          vec3 stc=mix(vec3(.30,.285,.255),vec3(.46,.435,.385),hv)*(.65+cn*1.15)*mix(.86,1.12,n2);
          col=mix(stc,vec3(.16,.15,.135),mt*.75);gBRo=.82;
        }else{ // Style 0: 台北河川混凝土護岸（伸縮縫、預鑄紋、水痕、排水孔）
          vec3 cc=vec3(.34,.33,.30)*(.55+cn*1.55)*mix(.84,1.12,n1);
          float streak=texture2D(uNoise,vec2(s*.55,vWP.y*.06)).r;
          cc*=1.-.30*smoothstep(.48,.76,streak)*smoothstep(.05,-1.55,vWP.y);
          float jp=abs(fract(s/4.2)-.5)*4.2,jw=fwidth(s)*.8+.02;float jnt=1.-smoothstep(.02,.04+jw,jp);
          float cr=abs(fract(vWP.y/.45)-.5)*.45;float rib=1.-smoothstep(.01,.025+fwidth(vWP.y),cr);
          cc*=1.-jnt*.36-rib*.12;
          // 護岸下部排水孔（每 4.2m 一處，帶垂直微水漬）
          vec2 dp=vec2(mod(s+2.1,4.2)-2.1,vWP.y+1.18);float hole=1.-smoothstep(.045,.085,length(dp));
          float drip=smoothstep(.12,.02,abs(dp.x))*smoothstep(0.,-.08,dp.y)*smoothstep(-.75,-.10,dp.y)*.24;
          cc*=1.-drip;cc=mix(cc,vec3(.045,.045,.04),hole*.80);
          // 護腳拋石帶（-1.90 ~ -1.45）
          float toe=smoothstep(-1.38,-1.68,vWP.y+n2*.15);
          vec2 ru=vec2(s*1.5,vWP.y*2.2);ru.x+=.5*mod(floor(ru.y),2.);float rk=smoothstep(.45,.32,length(fract(ru)-.5)*1.4);
          vec3 rip=mix(vec3(.12,.11,.095),vec3(.24,.225,.195),h21(floor(ru)))*(.7+.8*cn.r)*(.65+.35*rk);
          col=mix(cc,rip,toe*.82);gBRo=mix(.84,.76,toe);
        }
      }else if(vp<.65){ // 壓頂緣石（淺灰白花崗／混凝土壓頂）
        float jp=abs(fract(s/1.4)-.5)*1.4,jnt=1.-smoothstep(.01,.028+fwidth(s),jp);
        col=mix(vec3(.45,.435,.40),vec3(.53,.515,.48),step(.5,st))*(.62+cn*1.35)*mix(.9,1.08,n2)*(1.-jnt*.28);
        gBRo=.74;
      }else if(vp<.81){ // 親水步道／環湖步道
        vec3 pk=texture2D(tW,vWP.xz/2.8).rgb;
        if(st>.5){ // 公園花崗石步道
          vec2 tu=vec2(s/1.2,vp*8.);vec2 tf=abs(fract(tu)-.5);float seam=smoothstep(.45,.485,max(tf.x,tf.y));
          col=pk*vec3(1.18,1.12,1.02)*mix(.88,1.10,n2)*(1.-seam*.24);gBRo=.78;
        }else{ // 台北河濱親水石板步道＋沉穩舊化磚紅自行車道（細白虛線）
          float bk=smoothstep(.695,.715,vp)*smoothstep(.798,.780,vp);
          vec3 walkC=pk*vec3(1.04,1.02,.97)*mix(.86,1.10,n2);
          vec3 bikeC=mix(vec3(.165,.115,.105),vec3(.215,.142,.125),n2*.6+n3*.4)*(.72+cn.r*.65);
          float ln=1.-smoothstep(.0018,.0042,abs(vp-.748));
          bikeC=mix(bikeC,vec3(.56,.55,.51),ln*step(.52,fract(s/3.6))*(.45+.35*n3));
          col=mix(walkC,bikeC,bk*.78*(1.-tk));gBRo=mix(.82,.76,bk);
        }
        col=mix(col,grs,smoothstep(.765,.81,vp));
      }else{ // 草皮肩部，無縫融入公園草地
        col=grs;gBRo=.95;gBN=(texture2D(tGN,gu).rg*2.-1.)*.65;
      }
      // 水際潮濕變暗＋波浪狀青苔水痕（所有岸型共用）
      float tide=sin(s*.45+n2*5.)*.05+(n3-.5)*.14;
      float wl=smoothstep(-1.38,-1.92,vWP.y+tide);
      float algae=smoothstep(-1.44,-1.74,vWP.y+tide)*smoothstep(-2.15,-1.88,vWP.y)*smoothstep(.28,.66,n2*.55+n3*.45);
      col=mix(col,vec3(.052,.086,.036),algae*.74);
      col*=mix(1.,.42,wl);gBRo=mix(gBRo,.16,wl);
      wetness(vWP,up);diffuseColor.rgb=col*mix(1.,.62,gWet);
    }`,
    rough:'roughnessFactor=gBRo;'+WET_ROUGH,
    norm:'{vec2 b=gBN*.55;normal=normalize(normal+(viewMatrix*vec4(b.x,0.,-b.y,0.)).xyz);}',
    lp:WET_LP,out:WET_OUT
  });
  WD.banks=[];for(const g of BG.m.values()){if(!g.n)continue;const m=addMesh(g.build(),bm,{cast:1,recv:true});WD.banks.push(m)}
  // 水際動態浪花與岸線接觸陰影
  const fm=patch(new T.MeshBasicMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6}),{
    key:'sfoam',
    vp:'attribute vec3 aF;varying vec3 vF;',vb:'vF=aF;',fp:'varying vec3 vF;',
    map:`{
      float s=vF.x,u=vF.y,lk=vF.z,wd=length(vWP-cameraPosition);
      float n1=texture2D(uNoise,vec2(s*.045,u*.4)+uTime*vec2(.004,-.025)).r;
      float n2=texture2D(uNoise,vec2(s*.21,u*1.1)-uTime*vec2(.009,.035)).g;
      // 岸際微影（水接石壁的接觸暗帶）
      float ao=smoothstep(.26,.02,u)*smoothstep(0.,.05,u)*.42;
      // 輕柔往返水際波紋與微白沫
      float lap=sin(u*13.-uTime*2.1+n1*6.28)*.5+.5;
      float w1=smoothstep(.58,.86,lap*n2*1.35)*smoothstep(.55,.06,u)*smoothstep(0.,.07,u);
      float w2=smoothstep(.45,.75,n1*.5+n2*.5)*smoothstep(.16,.03,u)*smoothstep(0.,.04,u);
      float f=clamp((w1*.65+w2*.85)*mix(1.,.42,lk),0.,1.)*smoothstep(520.,60.,wd);
      vec3 fc=mix(vec3(.02,.04,.035),vec3(.78,.83,.81)*max(uSunC*.35+vec3(.45,.50,.52),vec3(.18)),smoothstep(.05,.35,f));
      diffuseColor=vec4(fc,clamp(max(ao*(1.-f*.6),f*.58),0.,.68)*smoothstep(1.,.82,u));
    }`,
    lp:'',out:''
  });
  WD.sfoam=[];for(const g of FG.m.values()){if(!g.n)continue;const m=addMesh(g.build(),fm,{cast:0,recv:false,ro:2});m.userData.noH=1;WD.sfoam.push(m)}
}
function buildWater(){
  // 無橋梁干擾的純地形高度貼圖（給水深與海岸碎浪使用）
  {const n=M.gx*M.gz,b=new Uint8Array(n),h=GND.hf;for(let i=0;i<n;i++)b[i]=clamp(Math.round((h[i]+6)/12*255),0,255);
   const t=TX.terrH=new T.DataTexture(b,M.gx,M.gz,T.RedFormat,T.UnsignedByteType);t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.generateMipmaps=false;t.needsUpdate=true}
  const rings=waterRingsInfo();
  const g=new GB({position:3,normal:3});ringsGeo(M.water,-1.9,g);
  // 水面外擴裙邊（緊貼壓在護岸下方，避免 8m 網格露底、也不外溢到步道後方）
  for(const R of rings){
    const{P,bd,vN,mit,eT,eN,lake}=R,m=P.length,sk=lake?1.8:3.8;
    for(let i=0;i<m;i++){if(bd[i])continue;const j=(i+1)%m,flip=(eT[i][0]*eN[i][1]-eT[i][1]*eN[i][0])<0;
      const pt=(k,o)=>{const O=o*mit[k];return[P[k][0]+vN[k][0]*O,-1.9,P[k][1]+vN[k][1]*O]};
      const v=[pt(i,-.4),pt(i,sk),pt(j,sk),pt(j,-.4)].map(p=>g.v({position:p,normal:[0,1,0]}));
      flip?g.quad(v[0],v[3],v[2],v[1]):g.quad(v[0],v[1],v[2],v[3])}
  }
  for(const[z0,z1]of[[-46000,-6190.6],[2603.4,46000]]){const xs=[-46000,-10012,-3351,1043.3,2632.9,7000,7808,9908,46000],zs=z0<0?[-46000,-15300,-9900,-7892.2,-6190.6]:[2603.4,6006.8,10496,14496,46000];for(let i=0;i<8;i++)for(let j=0;j<4;j++)if(!(z0>0&&i>0&&i<(j>1?5:6)))/* 近景範圍、蘭陽平原與南側山區底下不鋪海面，遠看才不會蓋過低地 */g.quad(...[[xs[i],zs[j]],[xs[i],zs[j+1]],[xs[i+1],zs[j+1]],[xs[i+1],zs[j]]].map(([x,z])=>g.v({position:[x,-1.9,z],normal:[0,1,0]})))}
  /* 西側的淡水河、大漢溪。近景範圍內沒有物件的空白帶（M.wcut＝每 64 m 一列，從西緣起幾個 64 m）只在低於水面的格子鋪，其餘是草地，遠看才不會透出水色；M.wfill＝河面多邊形被切斷的直邊到空白帶之間 */
  {const R=(x0,z0,x1,z1)=>g.quad(...[[x0,z0],[x0,z1],[x1,z1],[x1,z0]].map(([x,z])=>g.v({position:[x,-1.9,z],normal:[0,1,0]}))),h=GND.hf,X=M.b[0],Z=M.b[1];
    R(-20100,-6190.6,X,6006.8);/* 東北角外海 */R(M.b[2],-6190.6,46000,2603.4);for(const q of M.wfill)R(...q);
    M.wcut.forEach((c,r)=>{if(Z+r*64<-6190||Z+r*64>2600)return;const wet=(i,j)=>{const k=j*M.gx+i;return Math.min(h[k],h[k+1],h[k+M.gx],h[k+M.gx+1])<-1.8};
      for(let j=r*8;j<r*8+8;j++)for(let i=0;i<c*8;){let e=i;while(e<c*8&&wet(e,j))e++;if(e>i)R(X+i*8,Z+j*8,X+e*8,Z+j*8+8);i=e+1}})}
  const m=patch(new T.MeshStandardMaterial({color:0x1b2a26,roughness:.12,metalness:0}),{key:'water2',
   u:{tTH:{value:TX.terrH},uTH:{value:new T.Vector2(M.gx,M.gz)}},
   fp:'uniform sampler2D tTH;uniform vec2 uTH;float gWa,wSea,wLake,wDp,wFo,wGust;\nfloat wBox(vec2 p,vec2 a,vec2 b){vec2 s=step(a,p)*step(p,b);return s.x*s.y;}',
   map:`float wd=length(vWP-cameraPosition);vec2 p=vWP.xz,iu=wUv(vWP);
    wSea=min(smoothstep(-5456.,-5656.,vWP.z)+smoothstep(2320.,2600.,vWP.z)*smoothstep(2200.,2600.,vWP.x),1.);
    wLake=min(wBox(p,vec2(2580.,-2156.),vec2(2840.,-1896.))+wBox(p,vec2(1620.,-2186.),vec2(1880.,-1986.))+wBox(p,vec2(2200.,-170.),vec2(2390.,-40.))+wBox(p,vec2(-470.,-2156.),vec2(-320.,-1996.)),1.);
    wDp=1.;wFo=0.;
    if(iu.x>0.&&iu.x<1.&&iu.y>0.&&iu.y<1.){vec2 tu=(iu*(uTH-1.)+.5)/uTH;float th=texture2D(tTH,tu).r*12.-6.;wDp=clamp((-1.9-th)/3.6,0.,1.);}
    float n0=texture2D(uNoise,p*.0043+uTime*vec2(.0006,.0004)).r,n1=texture2D(uNoise,p*.016-uTime*vec2(.0015,-.0012)).g;
    wGust=smoothstep(.26,.74,texture2D(uNoise,p*.0028+uTime*.0004).r);
    // 河川與公園湖泊：深淺混濁色差、水流渦紋與背光散射
    vec3 rivS=vec3(.056,.078,.052),rivD=vec3(.013,.041,.040);
    vec3 lakS=vec3(.042,.078,.054),lakD=vec3(.010,.047,.044);
    vec3 rc=mix(mix(rivS,rivD,smoothstep(.08,.75,wDp)),mix(lakS,lakD,smoothstep(.08,.72,wDp)),wLake);
    rc*=mix(.82,1.18,n0*.65+n1*.35);
    vec2 wnM=(texture2D(uNoise,p*.020+uTime*vec2(.007,.005)).rg-.5)*.6+(texture2D(uNoise,p*.076-uTime*vec2(.013,-.015)).rg-.5)*.4;
    rc*=mix(.84,1.18,clamp(.5+dot(wnM,uSun.xz)*2.2,0.,1.));
    vec3 vd=normalize(vWP-cameraPosition);float sss=pow(max(dot(vd,uSun),0.),4.)*max(uSun.y,0.);
    rc+=vec3(.036,.082,.060)*sss*(.4+.6*wDp);
    diffuseColor.rgb=rc;
    if(wSea>0.){
     float nA=texture2D(uNoise,mat2(.8,.6,-.6,.8)*p*.037+uTime*.008).r,nB=texture2D(uNoise,mat2(.9,-.44,.44,.9)*p*.16-uTime*.017).g,nC=texture2D(uNoise,p*.71+uTime*.03).r;
     float ph=wDp*19.+n0*9.+nA*1.6+uTime*.62,surf=smoothstep(.80,.18,wDp),br=nA*.45+nB*.35+nC*.2;
     wFo=pow(.5+.5*sin(ph),9.)*surf*smoothstep(.36,.56,br)+pow(.5+.5*sin(ph-1.0),2.)*surf*smoothstep(.54,.70,nB*.5+nC*.5)*.55+smoothstep(.10,.015,wDp)*smoothstep(.34,.56,nB*.5+nC*.5)*.8;
     wFo+=smoothstep(.62,.72,nB*.5+nC*.3+n0*.2)*smoothstep(.5,1.,wDp)*.30*exp(-wd*.0035);wFo=clamp(wFo,0.,1.)*mix(1.,.35,smoothstep(200.,1600.,wd));
     vec3 sc=mix(vec3(.135,.160,.122),vec3(.018,.102,.112),smoothstep(.0,.42,wDp));sc=mix(sc,vec3(.006,.032,.068),smoothstep(.30,1.,wDp));sc*=mix(.82,1.18,n0);diffuseColor.rgb=mix(diffuseColor.rgb,mix(sc,vec3(.82,.85,.84),wFo),wSea);}`,
   rough:'roughnessFactor=mix(mix(mix(.09,.24,wGust),mix(.06,.14,wGust),wLake)+.08*(1.-exp(-wd*.0015)),mix(mix(.12,.28,1.-exp(-wd*.0022)),.88,wFo),wSea);',
   norm:`{vec2 p=vWP.xz;vec2 a=texture2D(uNoise,p*.020+uTime*vec2(.007,.005)).rg-.5,b=texture2D(uNoise,p*.076-uTime*vec2(.013,-.015)).rg-.5,c=texture2D(uNoise,p*.24+uTime*vec2(-.021,.017)).rg-.5,d=texture2D(uNoise,p*.56+uTime*vec2(.024,-.021)).rg-.5;
    float calm=mix(mix(.78,1.48,wGust),.56,wLake);
    vec2 n=(a*.52+b*.36+c*.24*exp(-wd*.010)+d*.15*exp(-wd*.024))*.68*calm/(1.+wd*.0014);
    if(wSea>0.){float q1=dot(p,vec2(.196,.112))+uTime*1.35+a.x*5.,q2=dot(p,vec2(-.13,.33))+uTime*1.75+a.y*6.;n=mix(n,n*1.2+(vec2(.87,.50)*cos(q1)*.085+vec2(-.37,.93)*cos(q2)*.060)*(.35+wDp)/(1.+wd*.003),wSea);}
    normal=normalize((viewMatrix*vec4(n.x,1.,n.y,0.)).xyz);}`,
   lp:'reflectedLight.indirectSpecular*=1.-uRefl;',
   out:'if(uRefl>.5)gl_FragColor.a=mix(.02,.56,wFo);'});
  WD.water=addMesh(g.build(),m);WD.water.userData.noH=1;
  buildRiverbanks(rings);
} // 高度圖要的是河床與海床，不是水面
// ── 高度圖（遠影、天空可視率、遮雨）
function buildHeightMaps(){const r=GL.r,wx=M.b[2]-M.b[0],wz=M.b[3]-M.b[1],W=wx/4,H=wz/4;U.uWorld.value.set(M.b[0],M.b[1],1/wx,1/wz);
  const cam=new T.OrthographicCamera(-wx/2,wx/2,wz/2,-wz/2,1,3000);cam.position.set((M.b[0]+M.b[2])/2,2000,(M.b[1]+M.b[3])/2);cam.up.set(0,0,-1);cam.lookAt(cam.position.x,0,cam.position.z);cam.updateMatrixWorld();
  const R1={format:T.RedFormat},R2={format:T.RGFormat};const rt=mkRT(W,H,{depthBuffer:true,...R1});const hm=new T.ShaderMaterial({vertexShader:'varying float h;void main(){vec4 w=modelMatrix*\n#ifdef USE_INSTANCING\ninstanceMatrix*\n#endif\nvec4(position,1.);h=w.y;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying float h;void main(){gl_FragColor=vec4(h,0.,0.,1.);}',side:T.DoubleSide});
  const s=GL.scene;const om=s.overrideMaterial,vis=GL.sky.visible;GL.sky.visible=false;s.overrideMaterial=hm;const sh=r.shadowMap.enabled;r.shadowMap.enabled=false;const hid=[];s.traverse(o=>{if(o.isMesh&&o.userData.noH&&o.visible){o.visible=false;hid.push(o)}});WD.lodT(true);
  r.setRenderTarget(rt);r.setClearColor(0,1);r.clear();r.render(s,cam);hid.forEach(o=>o.visible=true);s.overrideMaterial=om;GL.sky.visible=vis;r.shadowMap.enabled=sh;
  const flip=mkRT(W,H,R1);blit(fsm('uniform sampler2D tC;void main(){o=vec4(texture(tC,vec2(uv0.x,1.-uv0.y)).r,0.,0.,1.);}',{tC:{value:rt.texture}}),flip);rt.dispose();U.uHm.value=flip.texture;GL.hmRT=flip;
  const strips=(m,t,n)=>{t.scissorTest=true;for(let i=0;i<n;i++){t.scissor.set(0,i*t.height/n,t.width,t.height/n);blit(m,t)}t.scissorTest=false};
  // r:天空可視率 g:周邊最高 b:地面高（最小值濾波）
  const sv=mkRT(W/2,H/2);strips(fsm(`uniform sampler2D tH;uniform vec2 uP;void main(){float h0=texture(tH,uv0).r;float lo=h0;for(int i=0;i<16;i++){float an=float(i)/16.*6.2831853+.1;lo=min(lo,texture(tH,uv0+vec2(cos(an),sin(an))*(i%2==0?13.:7.)*uP).r);}float a=0.,mx=lo;for(int i=0;i<12;i++){float an=float(i)/12.*6.2831853+.2;vec2 d=vec2(cos(an),sin(an));float m=0.;for(int k=1;k<9;k++){float s=float(k)*float(k)*1.3+2.;float h=texture(tH,uv0+d*s*uP).r;m=max(m,(h-lo-1.5)/s);mx=max(mx,h*step(s,40.));}a+=1.-m/sqrt(1.+m*m);}a/=12.;o=vec4(clamp(a*1.08+.05,0.,1.),mx,lo,1.);}`,{tH:{value:flip.texture},uP:{value:new T.Vector2(1/wx,1/wz)}}),sv,6);U.uSvf.value=sv.texture;
  GL.shA=mkRT(W,H,R2);GL.shB=mkRT(W,H,R2);GL.mSh=fsm(`uniform sampler2D tH;uniform vec2 uP;uniform vec3 uD;void main(){vec2 l=normalize(uD.xz);float tn=uD.y/max(length(uD.xz),1e-3);float m=-50.,f=-50.;float s=5.;for(int i=0;i<44;i++){float h=texture(tH,uv0+l*s*uP).r-s*tn;m=max(m,h);if(s>230.)f=max(f,h);s*=1.105;s+=1.;}o=vec4(m,f,0.,1.);}`,{tH:{value:flip.texture},uP:{value:new T.Vector2(1/wx,1/wz)},uD:{value:V3()}});U.uSh.value=GL.shA.texture;GL.shI=99;r.setRenderTarget(null)}
function stepShadowMap(full){const N=20;if(GL.shI>=N){const k=[GL.shDir.x,GL.shDir.y,GL.shDir.z].map(v=>v.toFixed(2)).join();if(k===GL.shK&&!full)return;GL.shK=k;GL.mSh.uniforms.uD.value.copy(GL.shDir);GL.shI=0}
  const rt=GL.shB;for(;GL.shI<N;){const h=rt.height/N;rt.scissorTest=true;rt.scissor.set(0,Math.floor(GL.shI*h),rt.width,Math.ceil(h)+1);blit(GL.mSh,rt);rt.scissorTest=false;GL.shI++;if(!full)break}if(GL.shI>=N){[GL.shA,GL.shB]=[GL.shB,GL.shA];U.uSh.value=GL.shA.texture}}
// ── 遠景地形（64m 格，地圖範圍外）
async function buildFar(){const[x0,z0,s,nx,nz]=M.far;const h=await WKR.delta(await asset('far.bin'),nx,nz,5);const at=(i,j)=>{const v=h[clamp(j,0,nz-1)*nx+clamp(i,0,nx-1)];return v<-200?null:v};
  const hv=(i,j)=>h[j*nx+i],GS=[],S=64,id=new Int32Array(nx*nz);
  for(let cj=0;cj<nz-1;cj+=S)for(let ci=0;ci<nx-1;ci+=S){const P=[],N=[],I=[];id.fill(-1,cj*nx,Math.min(nz,cj+S+1)*nx);
    const vx=(i,j)=>{const k=j*nx+i;if(id[k]>=0)return id[k];const v=h[k],a=(at(i-1,j)??v)-(at(i+1,j)??v),b=(at(i,j-1)??v)-(at(i,j+1)??v),l=Math.hypot(a,2*s,b)/127;P.push(x0+i*s,v,z0+j*s);N.push(a/l,2*s/l,b/l,0);return id[k]=P.length/3-1};
    for(let j=cj;j<Math.min(cj+S,nz-1);j++)for(let i=ci;i<Math.min(ci+S,nx-1);i++){const a=hv(i,j),b=hv(i+1,j),c=hv(i,j+1),d=hv(i+1,j+1);if(Math.min(a,b,c,d)<=-200||Math.max(a,b,c,d)<=-6)continue;const A=vx(i,j),B=vx(i+1,j),C=vx(i,j+1),D=vx(i+1,j+1);
      /* 對角線順著高差小的方向，海岸線不成鋸齒 */Math.abs(a-d)<Math.abs(b-c)?I.push(A,C,D,A,D,B):I.push(A,C,B,B,C,D)}
    if(!I.length)continue;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(N),4,true));g.setIndex(I);g.computeBoundingSphere();GS.push(g)}
  bakeYlan();const fu={tCanA:{value:TX.canA},tCanB:{value:TX.canB},tYM:{value:TX.ylanM},...ylU()};WOOD.tu.push(fu);const fm=patch(new T.MeshStandardMaterial({roughness:.95}),CANOPY?{
    key:'farc',base:'vWP.y',u:fu,fp:CANOPY_FP+YLAN_FP+'uniform sampler2D tYM;float yWat;',
    map:`vec3 cWN=vec3(0.,1.,0.);float fMask=0.,cSh=1.,cAO=1.;
     {vec3 wTN=normalize((vec4(vNormal,0.)*viewMatrix).xyz);
      float a=texture2D(uNoise,vWP.xz*.0021).r,b=texture2D(uNoise,vWP.xz*.017).g,c=texture2D(uNoise,vWP.xz*.09).b;
      /* 平地：和範圍內的草地同色 */vec3 u=mix(vec3(.085,.135,.036),vec3(.160,.190,.066),c)*mix(.8,1.15,texture2D(uNoise,vWP.xz*.011).r);
      fMask=smoothstep(4.,18.,vWP.y+b*8.);
      vec3 f=mix(vec3(.035,.075,.022),vec3(.075,.13,.04),b)*mix(.7,1.2,a)*(.75+.5*c);
      yWat=0.;float yl=ylIn(vWP.xz);
      if(yl>.5){vec2 dx=dFdx(vWP.xz),dz=dFdy(vWP.xz);float fw=max(length(dx),length(dz));vec4 m=texture2D(tYM,(vWP.xz-uYL.xy)*uYL.z/uYS);m.rgb*=m.rgb;
        if(fw<14.)m=mix(ylGround(vWP.xz,ylAt(vWP.xz),fw),m,smoothstep(5.,14.,fw));
        fMask=1.-smoothstep(.12,.38,m.a);yWat=smoothstep(.55,.95,m.a);u=m.rgb;}
      if(fMask>.01){vec3 cc;canopy(vWP,wTN,cc,cWN,cAO);f=cc;}
      diffuseColor.rgb=mix(u,f,fMask);if(vWP.y<.0)diffuseColor.rgb=mix(vec3(.4,.35,.25),vec3(.235,.225,.20),yl);}`,
    rough:'roughnessFactor=mix(roughnessFactor,.16,yWat);',out:'if(yWat*uRefl>.05)gl_FragColor.a=.62-.48*yWat;',
    norm:`{if(fMask>.01){float k=fMask*smoothstep(13000.,3000.,length(vWP-cameraPosition))*.96;normal=normalize(mix(normal,(viewMatrix*vec4(cWN,0.)).xyz,k));}}`,
    lp:`{if(fMask>.01){reflectedLight.directDiffuse*=mix(1.,cSh,fMask);reflectedLight.indirectDiffuse*=mix(1.,mix(.18,1.16,cAO),fMask);reflectedLight.indirectSpecular*=mix(1.,.15,fMask);}}`
  }:{key:'far',base:'vWP.y',map:'{float a=texture2D(uNoise,vWP.xz*.0021).r,b=texture2D(uNoise,vWP.xz*.017).g,c=texture2D(uNoise,vWP.xz*.09).b;vec3 f=mix(vec3(.035,.075,.022),vec3(.075,.13,.04),b)*mix(.7,1.2,a)*(.75+.5*c);/* 平地：和範圍內的草地同色 */vec3 u=mix(vec3(.085,.135,.036),vec3(.160,.190,.066),c)*mix(.8,1.15,texture2D(uNoise,vWP.xz*.011).r);diffuseColor.rgb=mix(u,f,smoothstep(3.,16.,vWP.y+b*8.));if(vWP.y<.0)diffuseColor.rgb=vec3(.4,.35,.25);}'}
  );WD.farM=GS.map(g=>{const m=addMesh(g,fm,{recv:true});m.userData.noH=1;return m})}
// 開發用：網址 ?box=x0,z0,x1,z1 或檢查工具 --box 只載入範圍內的建物、樹、設施（道路與橋面照常），迭代時快很多
function cropMap(B){const[x0,z0,x1,z1]=B.map(v=>v*10),i_=(x,z)=>x>x0&&x<x1&&z>z0&&z<z1,keep=(A,n)=>{const o=[];for(let i=0;i<A.length;i+=n)if(i_(A[i],A[i+1]))for(let k=0;k<n;k++)o.push(A[i+k]);return o},near=q=>{const p=Array.isArray(q[0])?q[0]:q;for(let i=0;i<p.length;i+=2)if(i_(p[i],p[i+1]))return true;return false};
  M.trees=keep(M.trees,4);M.lamps=keep(M.lamps,4);M.scoot=keep(M.scoot,3);M.stops=keep(M.stops,3);M.bld=M.bld.filter(b=>i_(b[6][0],b[6][1]));M.lev=(M.lev||[]).filter(near);M.levH=(M.levH||[]).filter(q=>near(q[2]));WD.box=B;if(!globalThis.MAPHARD)return;
  // 檢查工具用：道路與橋面也裁到範圍外 140 m，建模時間跟著縮小（edges 留空位，編號不變）
  const G=1400,X0=x0-G,Z0=z0-G,X1=x1+G,Z1=z1+G,hit=(a,b,c,d)=>Math.min(a,c)<X1&&Math.max(a,c)>X0&&Math.min(b,d)<Z1&&Math.max(b,d)>Z0,seg=(p,n)=>{for(let i=n;i<p.length;i+=n)if(hit(p[i-n],p[i-n+1],p[i],p[i+1]))return true;return false},tl=M.tl*10,T_=q=>hit(M.b[0]*10+q[0]*tl,M.b[1]*10+q[1]*tl,M.b[0]*10+(q[0]+1)*tl,M.b[1]*10+(q[1]+1)*tl);
  M.edges=M.edges.map(e=>e&&seg(e[7],3)?e:null);M.sig=M.sig.filter(q=>M.edges[q[1]]);M.road=M.road.filter(T_);M.walk=M.walk.filter(T_);M.med=M.med.filter(q=>seg(q[1][0],2));{const o=[];for(let i=0;i<M.cw.length;i++){const q=M.cw[i];if(hit(q[0],q[1],q[0],q[1]))o.push(q)}M.cw=o}
  M.rib=M.rib.flatMap(r=>{const p=r[3],n=p.length/3;if(!'KJRQ'.includes(r[0]))return seg(p,3)?[r]:[];const o=[],m=r[4];let a=-1;for(let i=0;i<n;i++){const h=i<n-1&&hit(p[3*i],p[3*i+1],p[3*i+3],p[3*i+4]);if(h&&a<0)a=i;if(!h&&a>=0){const b=i;o.push([r[0],r[1],r[2],p.slice(3*a,3*b+3),[m[0],m[1].map(([u,v])=>[Math.max(u,a)-a,Math.min(v,b)-a]).filter(([u,v])=>v>u),[a?0:m[2][0],b<n-1?0:m[2][1]],m[3].slice(a,b+1),m[4].slice(a,b+1),m[5]?m[5].slice(a,b+1):0,m[6]?m[6].map(q=>q.slice(a,b+1)):0,m[7]?(r[0]==='R'||m[7].length!==n?[a?0:m[7][0],b<n-1?0:m[7][1]]:m[7].slice(a,b+1)):0,...(m[8]?[m[8].slice(a,b+1)]:[])],...r.slice(5)]);a=-1}}return o})}
async function loadMap(prog){M=await asset('map.json','json');{const b=globalThis.MAPBOX||new URLSearchParams(location.search).get('box')?.split(',').map(Number);if(b?.length===4){PLACE.crop=1;cropMap(b)}}prog(.4);{const[,,,w,h_,b]=M.ylan,im=await createImageBitmap(new Blob([await WKR.b64(b)],{type:'image/png'}),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),c=mkC(w,h_),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const px=g.getImageData(0,0,w,h_).data,d=new Uint8Array(w*h_);for(let i=0;i<d.length;i++)d[i]=px[i*4];const t=TX.ylan=new T.DataTexture(d,w,h_,T.RedFormat,T.UnsignedByteType);t.unpackAlignment=1;t.needsUpdate=true;M.ylan[5]=''}
  const h=GND.hf=await WKR.delta(await asset('hf.bin'),M.gx,M.gz,20);/* 交流道土堤：[格i,格j,寬,高,[公寸…]] */for(const[a,b,w,n,v]of M.berm||[])for(let j=0;j<n;j++)for(let i=0;i<w;i++)if(v[j*w+i]){const k=(b+j)*M.gx+a+i;h[k]=Math.max(h[k],v[j*w+i]/10)}/* 1:1 交流道：路側表的位置跟著新線形 */if(M.mv)for(const q of[...XSIDE,...GSIGN]){const v=M.mv[q.slice(0,4).join('|')];if(v)[q[1],q[2],q[3]]=v}NAV.init();if(SLICE.due())await SLICE.yield();tuckScooters();
  const im=await createImageBitmap(new Blob([await WKR.b64(M.cover)],{type:'image/png'}),{colorSpaceConversion:'none'});{const c=mkC(im.width,im.height),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);WD.coverPx=g.getImageData(0,0,im.width,im.height).data;WD.coverW=im.width;WD.coverH=im.height}const t=new T.Texture(im);t.flipY=false;t.colorSpace=T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t}
