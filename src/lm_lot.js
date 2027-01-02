// ───────── 停車場／賣場／廣場共用元件：基地鋪面、車格、機車格、標線、綠籬、樹、車道斜坡、收費亭、燈桿、推車、自行車、立體招牌 ─────────
// 用法：
//   const L=new KLot(x,z,角度°,[[u,v]…基地多邊形，同 prism 順序],{seed})   檔案載入時建立（會登記清除佔地的一般建物）
//   地標函式裡：L.open()  清掉基地內舊的車格／樹／機車／路燈，登記 15 cm 高的地面
//               const b=L.kb()  取得同座標的 KB；L.pave(b,多邊形,顏色,材質,pr,y)
//   L.row(u,v,n,{d,f,no})   一排車格（中心線由 u,v 起、沿 d 方向；f 停車率；no 跳過的格號）→ 由遊戲畫白線與實車（FLEET）
//   L.scoot(u,v,n,{d,p})    一排機車格；L.tree／L.trees  樹；L.hedge／L.flower／L.ball  原生綠籬、花叢、修剪球
//   L.ln／L.arrow／L.hatch  地面標線（與道路同一套磨損標線）；L.gate(b,邊,位置,寬,內緣,路緣)  跨人行道的車道斜坡
//   ltDef(名稱,寬,高,畫法) ＋ ltText(b,名稱,…)  招牌圖集（畫布透明處鏤空，可做立體字）；地標函式結尾呼叫 ltDone()
//   ktHoard 工地圍籬、ktPath 曲線步道、ktRound 圓角環、ktStrat 沿環貼面、ltQuad 任意四點貼圖集、ktBed 花床、L.grove 隨機種樹、ktCut 清掉壓到某條線的一般建物
const LTA={R:{},D:[],g:null,m:null};
const ltDef=(k,w,h,f,s=.75)=>LTA.D.push([k,w,h,f,s]); // s：圖集倍率，大面積看板可調低，圖集上限 4096×4096
const LT_L='"Arial Black","Helvetica Neue",Arial,"Noto Sans TC","Microsoft JhengHei",sans-serif';
// 置中縮放文字（超過寬度自動縮小）
function ltFit(g,t,x,y,w,px,o={}){let f=px;if(o.ls)g.letterSpacing=o.ls+'px';const F=()=>g.font=`${o.st||''} ${o.wt||900} ${f}px ${o.ff||F_B}`;F();while(g.measureText(t).width>w&&f>8){f-=2;F()}g.textAlign=o.al||'center';g.textBaseline='middle';if(o.sk){g.strokeStyle=o.sk;g.lineWidth=o.lw||4;g.lineJoin='round';g.strokeText(t,x,y)}g.fillStyle=o.col||'#fff';g.fillText(t,x,y)}
// 單色底文字看板
const ltPlate=(k,t,bg,fg,o={})=>ltDef(k,o.w||512,o.h||128,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);if(o.bar){g.fillStyle=o.bar;g.fillRect(0,h*.88,w,h*.12)}ltFit(g,t,w/2,h*(o.sub?.40:.52),w*.88,h*(o.sub?.46:.60),{col:fg,st:o.st,ff:o.ff,wt:o.wt});if(o.sub)ltFit(g,o.sub,w/2,h*.76,w*.88,h*.22,{col:o.sc||fg,wt:700})});
function ltInit(){if(LTA.t)return;let S=2048,L,x,y,rh;/* 先排版、再依需要的高度開畫布；寬 2048 放不下（高度超過 4096）就改用 4096 */for(;;S=4096){L=[];x=y=rh=0;for(const[k,W0,H0,f,K]of[...LTA.D].sort((a,b)=>b[2]*b[4]-a[2]*a[4])){const w=Math.round(W0*K),h=Math.round(H0*K);if(x+w+8>S){x=0;y+=rh+8;rh=0}L.push([k,W0,H0,f,x,y,w,h]);x+=w+8;rh=Math.max(rh,h)}if(y+rh+8<=4096||S===4096)break}
  const N=Math.min(4096,Math.ceil((y+rh+8)/256)*256),cv=mkC(S,N),g=cv.getContext('2d');for(const[k,W0,H0,f,x,y,w,h]of L){if(y+h+8>N){console.error('招牌圖集放不下',k);break}g.save();g.translate(x+4,y+4);g.beginPath();g.rect(0,0,w,h);g.clip();g.scale(w/W0,h/H0);f(g,W0,H0);g.restore();LTA.R[k]=[(x+5)/S,(y+5)/N,(x+3+w)/S,(y+3+h)/N,w/h]}
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=GL.aniso||4;t.needsUpdate=true;LTA.t=t}
function ltText(b,k,x,y,z,w,ry=0,em=.8,h){ltInit();const q=LTA.R[k];if(!q)return b;LTA.g??=new GB({position:3,normal:3,aU:3});const H=h||w/q[4];b.push(x,y,z,ry);const e=b.M.elements,P=[[-w/2,-H/2],[w/2,-H/2],[w/2,H/2],[-w/2,H/2]].map(([a,c])=>[e[0]*a+e[4]*c+e[12],e[1]*a+e[5]*c+e[13],e[2]*a+e[6]*c+e[14]]),n=[e[8],e[9],e[10]],U=[[q[0],1-q[3]],[q[2],1-q[3]],[q[2],1-q[1]],[q[0],1-q[1]]];LTA.g.quad(...P.map((p,i)=>LTA.g.v({position:p,normal:n,aU:[...U[i],em]})));return b.pop()}
// 立體字：同一張鏤空字由後往前疊，產生厚度
function ltSolid(b,k,x,y,z,w,ry=0,em=.8,d=.3,n=10){for(let i=0;i<n;i++)ltText(b,k,x+Math.sin(ry)*d*i/(n-1),y,z+Math.cos(ry)*d*i/(n-1),w,ry,i===n-1?em:-1);return b}
function ltDone(vis=1100){if(!LTA.g||!LTA.g.n)return;LTA.m??=patch(new T.MeshStandardMaterial({roughness:.42,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6}),{key:'ltxs2',nosvf:1,u:{tT:{value:LTA.t}},vp:'attribute vec3 aU;varying vec3 vU;',vb:'vU=aU;',fp:'varying vec3 vU;uniform sampler2D tT;',map:'vec4 q_=texture2D(tT,vU.xy);if(q_.a<.5)discard;diffuseColor.rgb=q_.rgb/max(q_.a,.5)*(vU.z<0.?.42:1.);',emi:'totalEmissiveRadiance+=diffuseColor.rgb*max(vU.z,0.)*mix(.10,1.2,uNight);'});const g=LTA.g.build(),m=addMesh(g,LTA.m,{}),c=g.boundingSphere;(WD.lod??=[]).push({m,x:c.center.x,z:c.center.z,r:c.radius+vis-Q.det*2.6});LTA.g=null}
// 碰撞牆，但不把四周 5 公尺內的樹一起清掉（樹另由佔用表判斷）
function ktTight(b,P,y0,y1){b.wall(P,y0,y1);LMK.fp.at(-1).tight=1;return b}

class KLot{
  constructor(x,z,deg,P,o={}){Object.assign(this,{x,z,P,ry:deg*PI/180,h:.15,hd:[],mk:[],R:RNG(o.seed||11)});this.X=ktXf(x,z,this.ry);if(!o.keep)ktSite(this.X,P);/* keep：保留基地內的一般建物 */}
  w(u,v){return ktW(this.X,u,v)}
  kb(){return new KB(this.x,this.z,this.ry)}
  // 局部多邊形內的既有樹、機車、車格、路燈清掉
  clear(P){const W=P.map(p=>this.w(p[0],p[1])),f=(A,n)=>{const o=[];for(let i=0;i<A.length;i+=n)if(!ktIn(W,A[i]/10,A[i+1]/10))for(let k=0;k<n;k++)o.push(A[i+k]);return o};M.park=f(M.park||[],5);M.trees=f(M.trees,4);M.scoot=f(M.scoot,3);M.lamps=f(M.lamps,4);return this}
  floor(P,h=.15){const r=P.flatMap(p=>this.w(p[0],p[1]).map(v=>v*10)),X=r.filter((_,i)=>!(i&1)),Z=r.filter((_,i)=>i&1),q={r:[r],x0:Math.min(...X),x1:Math.max(...X),z0:Math.min(...Z),z1:Math.max(...Z),h},tl=M.tl;for(let i=(q.x0/10-M.b[0])/tl|0;i<=((q.x1/10-M.b[0])/tl|0);i++)for(let j=(q.z0/10-M.b[1])/tl|0;j<=((q.z1/10-M.b[1])/tl|0);j++){const k=i*1000+j;let l=GND.pl.get(k);if(!l)GND.pl.set(k,l=[]);l.push(q)}return this}
  open(){this.clear(this.P);this.floor(ktOff(this.P,.1));(WD.lots??=[]).push(this);return this}
  pave(b,P,col,t=0,pr=1,y=.15,r=.9){const A=T.ShapeUtils.area(P.map(p=>new T.Vector2(p[0],-p[1])));if(A<0)P=[...P].reverse();b.c(col,r).t(t,pr).cap(P,y);return this}
  rc(u0,v0,u1,v1){return[[u0,v1],[u1,v1],[u1,v0],[u0,v0]]}
  // 路緣石收邊的綠地／樹島
  island(b,P,o={}){const Q=ktOff(P,-.18);b.c(o.curb||'#aeaaa1',.85).t(0).prism(P,.1,.30,{cap:0});b.prism(Q.slice().reverse(),.22,.30,{cap:0});for(let i=0;i<P.length;i++){const j=(i+1)%P.length;b.quad([P[i][0],.30,P[i][1]],[P[j][0],.30,P[j][1]],[Q[j][0],.30,Q[j][1]],[Q[i][0],.30,Q[i][1]])}this.pave(b,Q,o.soil?'#5a4a38':'#71894c',o.soil?0:20,1,.25);return this}
  row(u,v,n,o={}){const d=o.d||0,p=o.p||2.5,c=Math.cos(d),s=Math.sin(d);let a=d+PI/2-this.ry;a=((a+PI)%TAU+TAU)%TAU-PI;for(let i=0;i<n;i++){if(o.no?.includes(i))continue;const q=this.w(u+c*p*(i+.5),v+s*p*(i+.5));const g=this.R()<(o.f??.72)?(o.car||1):0,l=o.ty===6?3.3:2.45;M.park.push(q[0]*10,q[1]*10,a*1000,o.ty||5,g);/* 登記占用：樹、路燈不可移到車上 */if(g)OCC.put(OCC.rect(q[0],q[1],-a,-l,l,-1,1),.1,1.5,'m')}if(o.back)this.ln(u,v+(o.back>0?2.5:-2.5),u+c*p*n,v+s*p*n+(o.back>0?2.5:-2.5));return this}
  scoot(u,v,n,o={}){const d=o.d||0,p=o.p||.86,c=Math.cos(d),s=Math.sin(d),a=(o.a??d+PI/2)-this.ry;for(let i=0;i<n;i++){const q=this.w(u+c*p*(i+.5),v+s*p*(i+.5));M.scoot.push(Math.round(q[0]*100)/10,Math.round(q[1]*100)/10,a*1000)}return this}
  tree(u,v,k=0,s=95){const q=this.w(u,v);M.trees.push(q[0]*10,q[1]*10,k,s);return this}
  // 沿線種樹
  trees(u0,v0,u1,v1,g,k=0,s0=85,s1=110){const l=Math.hypot(u1-u0,v1-v0),n=Math.max(1,Math.round(l/g));for(let i=0;i<n;i++){const t=(i+.5)/n,j=(this.R()-.5)*g*.14;this.tree(lerp(u0,u1,t)+j,lerp(v0,v1,t)+j,k,this.R.i(s0,s1))}return this}
  pts(P,st=.9){const Q=[];for(let i=0;i<P.length-1;i++){const a=P[i],c=P[i+1],n=Math.max(1,Math.round(Math.hypot(c[0]-a[0],c[1]-a[1])/st));for(let k=0;k<n;k++)Q.push(this.w(lerp(a[0],c[0],k/n),lerp(a[1],c[1],k/n)))}Q.push(this.w(...P.at(-1)));return Q.map((p,i)=>{const a=Q[Math.max(0,i-1)],c=Q[Math.min(Q.length-1,i+1)],dx=c[0]-a[0],dz=c[1]-a[1],l=Math.hypot(dx,dz)||1;return{x:p[0],z:p[1],nx:-dz/l,nz:dx/l}})}
  hedge(P,w=.9,h=.75,st=0,y=.15){this.hd.push(H=>H.run(this.pts(P),w,h,y,st));return this}
  // 花叢：cell 2 紅、3 粉紅、6／7／11 觀葉
  flower(P,cell=2,o={}){this.hd.push(H=>this.pts(P,o.p||.5).forEach(p=>{const h=hash2(p.x*7.1,p.z*5.3),j=(hash2(p.x*3,p.z*5)-.5)*(o.j||.3);H.p.push({x:p.x+p.nx*j,z:p.z+p.nz*j,y:o.y||.2,a:h*40,s:(o.s||.6)*(.85+.3*h),sy:(o.h||.46)*(.82+.36*hash2(p.z,p.x)),e:[cell+16*(o.v||0),h*.8-.1,0,0]})}));return this}
  ball(u,v,r=.6,st=0){this.hd.push(H=>{const q=this.w(u,v);H.ball(q[0],q[1],.15,r,st)});return this}
  // 標線：cell/顏色同 road.js Decals（0 白、1 黃、2 紅、3 綠）
  dec(u,v,a,l,w,cell=-1,col=0,wear=.3,y=.166){const q=this.w(u,v);this.mk.push([q[0],y,q[1],a-this.ry,l,w,cell,col,wear]);return this}
  ln(u0,v0,u1,v1,w=.12,col=0){return this.dec((u0+u1)/2,(v0+v1)/2,Math.atan2(v1-v0,u1-u0),Math.hypot(u1-u0,v1-v0),w,-1,col,.35)}
  dash(u0,v0,u1,v1,w=.12,col=0,on=2,off=2){const l=Math.hypot(u1-u0,v1-v0),x=(u1-u0)/l,z=(v1-v0)/l;for(let s=0;s<l-on*.5;s+=on+off)this.ln(u0+x*s,v0+z*s,u0+x*Math.min(l,s+on),v0+z*Math.min(l,s+on),w,col);return this}
  arrow(u,v,a,c='up',l=3.6,w=1.2){return this.dec(u,v,a,l,w,DGL[c],0,.3)}
  word(u,v,a,s,h=2,col=0){const n=s.length;[...s].forEach((k,i)=>this.dec(u+Math.cos(a)*(n/2-.5-i)*h*1.15,v+Math.sin(a)*(n/2-.5-i)*h*1.15,a,h,h*.62,DGL[k],col,.3));return this}
  hatch(u,v,a,l,w,col=1){return this.dec(u,v,a,l,w,-2,col,.3)}
  // 斑馬線：中心、行走方向 a、長、寬
  zebra(u,v,a,l,w){const n=Math.floor(l/.9);for(let i=0;i<n;i++){const o=(i-(n-1)/2)*.9;this.dec(u+Math.cos(a)*o,v+Math.sin(a)*o,a,.42,w,-1,0,.25)}return this}
  // 跨人行道的車道斜坡：side 為 E/W/S/N，c 為沿邊位置，w 寬，i 內緣、o 路緣
  gate(b,side,c,w,i,o){const s=o>i?1:-1,H=side==='E'||side==='W',q=(a,d,y)=>H?[d,y,a]:[a,y,d],f=(a0,a1,d0,d1,y0,y1)=>{const P=[q(a0,d0,y0),q(a1,d0,y0),q(a1,d1,y1),q(a0,d1,y1)],n=(P[1][0]-P[0][0])*(P[2][2]-P[0][2])-(P[1][2]-P[0][2])*(P[2][0]-P[0][0]);n<0?b.quad(...P):b.quad(P[1],P[0],P[3],P[2])};const h=w/2;b.c('#6b6d6c',.92).t(0);f(c-h,c+h,i-s*.4,o-s*.55,.160,.160);b.c('#8f8d86',.9);f(c-h,c+h,o-s*.55,o+s*.28,.160,.012);b.c('#c9a92c',.7);for(const e of[-1,1])f(c+e*h-.06,c+e*h+.06,i-s*.4,o-s*.55,.166,.166);const R=H?this.rc(Math.min(i,o)-.6,c-h-.4,Math.max(i,o)+.3,c+h+.4):this.rc(c-h-.4,Math.min(i,o)-.6,c+h+.4,Math.max(i,o)+.3);const T2=ktOff(R,2.2);this.clear(T2);b.zone(R,.1,4.2);return this}
}
// 收費亭：車道中央島上的亭子、讀票機與升起的柵欄；局部 +z 為車道行進方向，w 為單側車道寬
function ktBooth(b,D,u,v,ry,o={}){const w=o.w||3.4,L=o.l||7;b.push(u,.15,v,ry);b.c('#b7b4ab',.85).t(0).prism([[-.7,L/2-.4],[-.35,L/2],[.35,L/2],[.7,L/2-.4],[.7,-L/2+.4],[.35,-L/2],[-.35,-L/2],[-.7,-L/2+.4]],0,.18);
  D.push(u,.15,v,ry);for(let i=0;i<4;i++)D.c(i&1?'#1f2224':'#e8bf2a',.6).t(0).box(-.72,.02,L/2-.8-i*.4,.03,.15,.4).box(.72,.02,L/2-.8-i*.4,.03,.15,.4);
  if(o.cabin!==0){b.c('#d9dcda',.5).t(8,.8).box(0,.18,0,1.15,1.0,2.0);b.c('#26343a',.12).t(14,.2).box(0,1.18,0,1.08,1.05,1.92);b.c('#d9dcda',.5).t(0);for(const x of[-.54,.54])for(const z of[-.96,.96])b.box(x,1.18,z,.08,1.05,.08);b.c(o.col||'#c8352c',.5).t(0).box(0,2.23,0,1.6,.22,2.6);b.c('#eef0ee',.6).box(0,2.45,0,1.4,.06,2.4)}
  for(const s of[-1,1]){const z=s*(L/2-1.5);D.c(s>0?'#d8a521':'#e4e6e4',.5).t(8,.6).box(0,.18,z,.34,1.15,.36);D.c('#1c2226',.3).t(0).box(-.18,.95,z,.02,.26,.24).box(.18,.95,z,.02,.26,.24);
    // 柵欄（升起）
    const zb=z-s*.75;D.c('#d8541e',.5).t(0).box(0,.18,zb,.34,.95,.30);D.c('#eef0ee',.5);const a=1.32;for(let k=0;k<6;k++){const r0=k*.5,r1=r0+.5,q=r=>[s*(.2+Math.cos(a)*r),1.0+Math.sin(a)*r,zb];D.c(k&1?'#c8261e':'#f0f1ee',.5).tube([q(r0),q(r1)],.045,5)}}
  D.pop();b.pop();ktTight(b,ktW2(u,v,ry,[[-.75,L/2],[.75,L/2],[.75,-L/2],[-.75,-L/2]]),0,2.6);return b}
// 局部旋轉後的多邊形
const ktW2=(u,v,ry,P)=>{const c=Math.cos(ry),s=Math.sin(ry);return P.map(([x,z])=>[u+c*x+s*z,v-s*x+c*z])};
// 停車場燈桿（雙燈頭）
function ktLotLamp(D,u,v,ry=0,h=8,o={}){const pc=o.col||'#b9bec0';D.push(u,.15,v,ry);D.c('#9ea3a4',.5).t(0).box(0,0,0,.5,.55,.5);D.c(pc,.4).t(8).cyl(0,.55,0,.10,.065,h-.55,8);for(const s of[-1,1]){D.tube([[0,h-.15,0],[s*1.0,h+.18,0]],.04,6);D.c('#6f7678',.5).box(s*1.35,h+.12,0,.8,.12,.34);D.c('#fff3d8').t(7,1.4).box(s*1.35,h+.10,0,.66,.03,.26);D.c(pc,.4).t(8)}D.pop();ktTight(D,ktW2(u,v,ry,D.rect(0,0,.5,.5)),0,h);return D}
// 庭園矮燈（人行道、廣場）
function ktPost(D,u,v,h=3.6){D.push(u,.15,v);D.c('#2f3436',.45).t(0).cyl(0,0,0,.12,.10,.5,8).cyl(0,.5,0,.05,.045,h-.9,7);D.c('#fff2d2').t(7,1.2).cyl(0,h-.42,0,.13,.18,.34,8);D.c('#2f3436',.45).t(0).lathe(0,h-.08,0,[[.30,0],[.10,.16],[0,.2]],8);D.pop();ktTight(D,D.rect(u,v,.26,.26),0,h);return D}
// 立柱招牌（停車場 P、店招）：兩面
function ktPylon(b,u,v,ry,k,w,h,o={}){const y0=o.y0??1.2;b.push(u,.15,v,ry);b.c(o.col||'#8d9396',.45).t(8,.8);if(o.one)b.cyl(0,0,0,.09,.09,y0+.1,8);else for(const s of[-1,1])b.box(s*(w/2-.12),0,0,.16,y0,.16);b.c(o.bg||'#d9dcdc',.5).t(0).box(0,y0,0,w,h,o.d||.24);b.pop();const c=Math.cos(ry),s=Math.sin(ry),d=(o.d||.24)/2+.012;ltText(b,k,u+s*d,.15+y0+h/2,v+c*d,w*.98,ry,.9,h*.98);ltText(b,o.k2||k,u-s*d,.15+y0+h/2,v-c*d,w*.98,ry+PI,.9,h*.98);ktTight(b,ktW2(u,v,ry,b.rect(0,0,w,.3)),0,y0+h);return b}
// 購物推車（一列套疊）
function ktCarts(D,u,v,ry,n=6,col='#b9bfc2',hc='#c8261e'){D.push(u,.15,v,ry);for(let i=0;i<n;i++){const z=-i*.30;D.c(col,.35).t(0);for(const x of[-.26,.26]){D.tube([[x,.12,z+.42],[x,.12,z-.38],[x*.95,.98,z-.46]],.016,4);D.tube([[x*.8,.42,z+.44],[x*.8,.80,z+.48],[x,.92,z-.42]],.012,4)}for(const y of[.45,.62,.80])D.box(0,y,z+.46,.44,.014,.014).box(0,y+.03,z-.40,.52,.014,.014);D.box(0,.42,z+.02,.42,.012,.84);D.c(hc,.5).box(0,.97,z-.46,.56,.045,.045)}D.pop();ktTight(D,ktW2(u,v,ry,[[-.35,.6],[.35,.6],[.35,-n*.3-.4],[-.35,-n*.3-.4]]),0,1.1);return D}
// 推車回收棚
function ktCartBay(b,D,u,v,ry,l=5){b.push(u,.15,v,ry);b.c('#7f868a',.4).t(8);for(const x of[-1.15,1.15])for(const z of[-l/2,0,l/2])b.cyl(x,0,z,.035,.035,2.2,6);for(const x of[-1.15,1.15])for(const y of[.45,.95])b.tube([[x,y,-l/2],[x,y,l/2]],.026,5);b.c('#c9d3d8',.3).t(0).box(0,2.2,0,2.6,.06,l+.5);b.pop();for(const s of[-.5,.5]){const p=ktW2(u,v,ry,[[s,l/2-.8]])[0];ktCarts(D,p[0],p[1],ry,10)}return b}
// 公共自行車（車體橘黃）與車柱
function ktBike(D,u,v,ry){D.push(u,.15,v,ry);const W=(z,r=.31)=>{const P=[];for(let i=0;i<=12;i++){const a=i/12*TAU;P.push([0,r+Math.sin(a)*r,z+Math.cos(a)*r])}D.c('#1d1f20',.7).t(0).tube(P,.022,5)};W(.52);W(-.52);D.c('#f0a21c',.4).t(0).tube([[0,.31,-.52],[0,.40,0],[0,.72,.40],[0,.98,.36]],.032,6).tube([[0,.31,.52],[0,.72,.40]],.026,5).tube([[0,.38,-.05],[0,.86,-.20]],.028,5);D.box(0,.56,-.52,.10,.05,.62).box(0,.66,.52,.10,.04,.5);D.c('#eef0ee',.5).box(0,.86,.66,.34,.24,.26);D.c('#26292b',.6).box(0,.86,-.22,.16,.06,.24).box(0,.98,.34,.52,.03,.03);D.c('#d9dcdc',.4).box(0,0,.98,.16,.86,.16);D.c('#f0a21c',.4).box(0,.70,.90,.14,.12,.03);D.pop();return D}
function ktBikes(D,u,v,ry,n){for(let i=0;i<n;i++){const p=ktW2(u,v,ry,[[(i-(n-1)/2)*.86,0]])[0];ktBike(D,p[0],p[1],ry)}ktTight(D,ktW2(u,v,ry,D.rect(0,.1,n*.86,2)),0,1.2);return D}
// 螺旋車道：r0–r1 為車道內外緣，每圈升 p，共 n 圈，a0 起始角（0＝+z，順時針為正）；外圍立柱、斜板與護欄
function ktHelix(b,D,u,v,o){const{r0=7.6,r1=14.4,p=3.5,n=5,a0=0,dir=1,col='#8e8d87',y=.15,ph=1.05,cn=12}=o,N=n*36,f=(i,r,h=0)=>{const a=a0+dir*i/36*TAU;return[Math.sin(a)*r,y+i/36*p+h,Math.cos(a)*r]};b.push(u,0,v);const Q=(A,B,C,E)=>dir>0?b.quad(A,B,C,E):b.quad(B,A,E,C);
  for(let i=0;i<N;i++){const j=i+1;b.c('#6d6b66',.92).t(0);Q(f(i,r1-.22),f(j,r1-.22),f(j,r0+.18),f(i,r0+.18));if(i>9){b.c(col,.9);Q(f(j,r1,-.32),f(i,r1,-.32),f(i,r0,-.32),f(j,r0,-.32))}
    const e=i>9?-.42:-Math.min(.42,i/36*p+y);b.c(col,.9).t(0);Q(f(i,r1,e),f(j,r1,e),f(j,r1,ph),f(i,r1,ph));Q(f(j,r1-.22,0),f(i,r1-.22,0),f(i,r1-.22,ph),f(j,r1-.22,ph));Q(f(i,r1,ph),f(j,r1,ph),f(j,r1-.22,ph),f(i,r1-.22,ph));Q(f(j,r0,e),f(i,r0,e),f(i,r0,ph),f(j,r0,ph));Q(f(i,r0+.18,0),f(j,r0+.18,0),f(j,r0+.18,ph),f(i,r0+.18,ph));Q(f(i,r0+.18,ph),f(j,r0+.18,ph),f(j,r0,ph),f(i,r0,ph));
    if(i%3===0&&i<N-2){D.push(u,0,v);D.c('#d9b52a',.6).t(0);const m=(r,h)=>{const A=f(i,r,h),B=f(i+1.4,r,h);return[A,B]},[A,B]=m(r1-.235,.35),[C,E]=m(r1-.235,.55);dir>0?D.quad(B,A,C,E):D.quad(A,B,E,C);D.pop()}}
  const H=n*p+y;b.c(col,.88).t(0);for(let k=0;k<cn;k++){const a=(k+.5)/cn*TAU,i=((a-a0)*dir/TAU%1+1)%1*36,top=Math.min(H,y+((n-1)+i/36)*p+ph*.6);b.box(Math.sin(a)*(r1+.12),0,Math.cos(a)*(r1+.12),.62,top,.55,a).box(Math.sin(a)*(r0-.10),0,Math.cos(a)*(r0-.10),.5,top,.4,a)}
  b.pop();ktTight(b,ngon(20,r1+.4).map(q=>[q[0]+u,q[1]+v]),0,H+1);return b}
// 頂面高度隨位置變化的量體：f(u,v) 回傳屋頂高
function ktSlope(b,P,y0,f,o={}){const n=P.length;let u=0;for(let i=0;i<n;i++){const a=P[i],c=P[(i+1)%n],l=Math.hypot(c[0]-a[0],c[1]-a[1]);b.quad([a[0],y0,a[1]],[c[0],y0,c[1]],[c[0],f(...c),c[1]],[a[0],f(...a),a[1]],u);u+=l}if(o.cap!==0)ktLid(b,P,f,o);return b}
function ktLid(b,P,f,o={}){if(o.col)b.c(o.col,o.r??.8).t(o.t||0,o.pr||1);const V=P.map(([x,z])=>new T.Vector2(x,-z)),e=.5,id=P.map(([x,z])=>{const n=[-(f(x+e,z)-f(x-e,z)),2*e,-(f(x,z+e)-f(x,z-e))];return b.v([x,f(x,z)+(o.dy||0),z],n,x,z)});for(const[a,c,d]of T.ShapeUtils.triangulateShape(V,[]))b.g.ix.push(id[a],id[c],id[d]);return b}
// 某一面牆的座標系：原點 (u,v)、+z 朝外（ry：0 南、PI/2 東、PI 北、-PI/2 西）、+x 自外側看由左至右
const ktFace=(b,u,v,ry,f)=>{b.push(u,0,v,ry);f(b);return b.pop()};
// 帶框橫窗：n 格
function ktStrip(b,x,y,w,h,n,o={}){b.c(o.fr||'#aab0b2',.45).t(0).box(x,y-.08,.02,w+.16,h+.16,.10);b.c(o.gl||'#1f2b31',.12).t(14,.25);const p=w/n;for(let i=0;i<n;i++)b.box(x-w/2+(i+.5)*p,y,.045,p-.10,h,.10);return b}
// 雨遮＋燈帶
function ktCanopy(b,x,y,z,w,d,col,h=.7){b.c(col,.45).t(0).box(x,y,z+d/2,w,h,d,0,{bot:1});b.c('#fff2d6').t(7,1.2).box(x,y-.05,z+d/2,w*.92,.05,d*.72,0,{bot:1});return b}
// 屋頂冷卻風扇機組
function ktFans(b,x,y,z,nx,nz,o={}){const p=o.p||3.2,r=p*.36;b.c('#a9aeae',.5).t(8,.8).box(x,y,z,nx*p,o.h||1.9,nz*p);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const X=x+(i-(nx-1)/2)*p,Z=z+(j-(nz-1)/2)*p,Y=y+(o.h||1.9);b.c('#c3c7c7',.5).t(0).lathe(X,Y,Z,[[r,0],[r,.35],[r*.86,.35],[r*.86,.05]],12);b.c('#1c1f20',.8).lathe(X,Y+.12,Z,[[r*.86,0],[0,.02]],12);b.c('#5d6263',.6);for(let k=0;k<4;k++)b.box(X,Y+.16,Z,r*1.6,.02,.16,k*PI/4)}return b}
// 圖集貼到任意四點（左下、右下、右上、左上）；U 為圖塊內 0–1 座標
function ltQuad(b,k,P,U=[[0,0],[1,0],[1,1],[0,1]],em=-1){ltInit();const q=LTA.R[k];if(!q)return b;LTA.g??=new GB({position:3,normal:3,aU:3});const e=b.M.elements,W=P.map(([a,c,d])=>[e[0]*a+e[4]*c+e[8]*d+e[12],e[1]*a+e[5]*c+e[9]*d+e[13],e[2]*a+e[6]*c+e[10]*d+e[14]]),s=(a,c)=>a.map((v,i)=>v-c[i]),A=s(W[2],W[0]),B=s(W[3],W[1]);let n=[A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]];const l=Math.hypot(...n)||1;n=n.map(v=>v/l);LTA.g.quad(...W.map((p,i)=>LTA.g.v({position:p,normal:n,aU:[lerp(q[0],q[2],U[i][0]),lerp(1-q[3],1-q[1],U[i][1]),em]})));return b}
// 圓角矩形環：u0,v0–u1,v1、圓角 r、間距約 p；順序同 prism（南側由左至右起），回傳 {x,z,nx,nz}
function ktRound(u0,v0,u1,v1,r,p){const q=PI/2*r,A=u1-u0-2*r,B=v1-v0-2*r,L=2*A+2*B+4*q,n=Math.round(L/p),f=s=>{const C=(cx,cz,a)=>({x:cx+Math.sin(a)*r,z:cz+Math.cos(a)*r,nx:Math.sin(a),nz:Math.cos(a)});if(s<A)return{x:u0+r+s,z:v1,nx:0,nz:1};s-=A;if(s<q)return C(u1-r,v1-r,s/r);s-=q;if(s<B)return{x:u1,z:v1-r-s,nx:1,nz:0};s-=B;if(s<q)return C(u1-r,v0+r,PI/2+s/r);s-=q;if(s<A)return{x:u1-r-s,z:v0,nx:0,nz:-1};s-=A;if(s<q)return C(u0+r,v0+r,PI+s/r);s-=q;if(s<B)return{x:u0,z:v0+r+s,nx:-1,nz:0};s-=B;return C(u0+r,v1-r,PI*1.5+s/r)};return Array.from({length:n},(_,i)=>f(i/n*L))}
// 沿環 i→i+1 的帶狀面：外側距 d0、高 y0 到內側距 d1、高 y1（d 向內為正）；up＝朝上，否則朝外（d0=d1）或朝內（inn）
const ktStrat=(b,R,i,d0,y0,d1,y1,inn=0)=>{const a=R[i],c=R[(i+1)%R.length],p=(q,d,y)=>[q.x-q.nx*d,y,q.z-q.nz*d];return inn?b.quad(p(c,d0,y0),p(a,d0,y0),p(a,d1,y1),p(c,d1,y1)):b.quad(p(a,d0,y0),p(c,d0,y0),p(c,d1,y1),p(a,d1,y1))};
// 曲線步道：P 折線（圓滑化）、w 寬；ed 兩側收邊寬與色，mid 中央帶
function ktPath(b,P,w,o={}){const{col='#8f8d88',t=2,pr=.9,y=.2,ed=.5,ec='#cfcabd',sm=2}=o,Q=ktSm(P,sm),N=Q.map((p,i)=>{const a=Q[Math.max(0,i-1)],c=Q[Math.min(Q.length-1,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1;return[-(c[1]-a[1])/l,(c[0]-a[0])/l]}),f=(i,d)=>[Q[i][0]+N[i][0]*d,y,Q[i][1]+N[i][1]*d];for(let i=0;i<Q.length-1;i++){const S=(d0,d1)=>b.quad(f(i,d1),f(i+1,d1),f(i+1,d0),f(i,d0));b.c(col,.85).t(t,pr);S(-w/2+ed,w/2-ed);if(ed){b.c(ec,.8).t(2,.6);S(-w/2,-w/2+ed);S(w/2-ed,w/2)}}return b}
// 工地圍籬：P 為閉合多邊形（同 prism 順序，牆面朝外）；每 p 公尺一片
//   panels 依序輪替：文字（圖集名稱，淺灰鋼板黑字）、'green' 植生綠牆、'steel' 直條烤漆鋼板；gate=[[邊,位置 0–1,寬]…] 為工地大門（折疊鋼門、黃黑警示帶）
function ktHoard(b,D,P,o={}){const{h=3,p=6,panels=['steel'],gate=[],y=.15,lamp=3}=o;let k=0;ktSides(P).forEach((s,si)=>{const ry=-Math.atan2(s.d[1],s.d[0]),G=gate.filter(g=>g[0]===si).map(g=>[g[1]*s.l-g[2]/2,g[1]*s.l+g[2]/2]).sort((a,c)=>a[0]-c[0]),seg=[];let c0=0;for(const g of G){seg.push([c0,g[0],0]);seg.push([g[0],g[1],1]);c0=g[1]}seg.push([c0,s.l,0]);
    for(const[a,c,g]of seg){if(c-a<.2)continue;const n=g?1:Math.max(1,Math.round((c-a)/p)),w=(c-a)/n;for(let i=0;i<n;i++){const m=a+(i+.5)*w,u=s.a[0]+s.d[0]*m,v=s.a[1]+s.d[1]*m;b.push(u,y,v,ry);
        if(g){b.c('#8f9698',.5).t(23,.34).box(0,.08,-.12,w-.5,h+.3,.10);b.c('#5e6568',.5).t(0);for(const e of[-1,1])b.box(e*(w/2-.13),0,-.1,.26,h+.7,.26);b.box(0,h+.42,-.1,w,.22,.22);for(let q=0;q<Math.floor(w/.5);q++){D.push(u,y,v,ry);D.c(q&1?'#1f2224':'#e6bf2a',.6).t(0).box(-w/2+.5+q*.5,.62,-.055,.46,.34,.03);D.pop()}b.pop();continue}
        const kd=panels[k++%panels.length];b.c('#b9b8b2',.85).t(0).box(0,0,-.16,w,.42,.36);
        if(kd==='green'){b.c('#3c4a34',.9).t(0).box(0,.42,-.2,w-.1,h-.5,.10);ktFl(b,1);b.k=[1.15,1.25,.9,.85];b.box(0,.42,-.07,w-.16,h-.5,.16,0,{cap:0})}
        else if(kd==='steel')b.c('#d3d7d6',.5).t(23,.30).box(0,.42,-.14,w-.04,h-.5,.08);
        else{b.c('#d8d9d5',.55).t(0).box(0,.42,-.14,w-.04,h-.5,.10);ltText(b,kd,0,h*.55,-.075,Math.min(w*.72,4.4),0,.05)}
        // 頂部收邊與背面斜撐
        b.c('#eceded',.5).t(0).box(0,h-.08,-.10,w,.16,.46);D.push(u,y,v,ry);D.c('#8b9092',.5).t(8,.6).box(-w/2,0,-.26,.12,h,.12).tube([[-w/2,h*.8,-.3],[-w/2,.05,-1.5]],.04,5);if(lamp&&(k%lamp)===0){D.c('#c8281e',.4).t(7,.5).cyl(-w/2,h+.08,-.1,.09,.09,.22,8)}D.pop();b.pop()}}
    const N=s.n,q=(t,d)=>[s.a[0]+s.d[0]*t+N[0]*d,s.a[1]+s.d[1]*t+N[1]*d];ktTight(b,[q(0,.05),q(s.l,.05),q(s.l,-.4),q(0,-.4)],0,h)});return b}
// 花床：多邊形滿鋪花葉（st 同葉片樣式：0 黃金榕 1 綠 2 紅花 3 粉紅花），h 高；側面同材質
function ktBed(b,P,st=2,h=.35,y=.2,k){const A=T.ShapeUtils.area(P.map(p=>new T.Vector2(p[0],-p[1]))),Q=A<0?[...P].reverse():P;ktFl(b,st);if(k)b.k=[...k,.8];b.prism(Q,y,y+h,{top:ktOff(Q,-Math.min(.18,h*.4))});return b}
// 清掉壓到折線（基地座標、閉合）的一般建物：距離小於 d
const KTCL=[];const ktCut=(X,P,d=2)=>KTCL.push({X,P,d});
{const v0=lmView;lmView=function(){v0();if(!KTCL.length)return;const L=KTCL.map(q=>({W:q.P.map(p=>ktW(q.X,p[0],p[1])),d:q.d}));for(const q of L){const B=OCC.bb(q.W),near=(x,z)=>ktDist(q.W,x,z)<q.d;M.bld=M.bld.filter(b=>{const c=b[6],n=c.length;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<n;i+=2){const x=c[i]/10,z=c[i+1]/10;x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}if(x1<B[0]-3||x0>B[2]+3||z1<B[1]-3||z0>B[3]+3)return true;for(let i=0;i<n;i+=2){const a=[c[i]/10,c[i+1]/10],e=[c[(i+2)%n]/10,c[(i+3)%n]/10],m=Math.max(1,Math.ceil(Math.hypot(e[0]-a[0],e[1]-a[1])));for(let k=0;k<m;k++)if(near(lerp(a[0],e[0],k/m),lerp(a[1],e[1],k/m)))return false}return true})}}}
// 多邊形內隨機種樹：間距 g、樹種表 ks、避開 no（多邊形或 [u,v,半徑]）
KLot.prototype.grove=function(P,g,ks=[0],no=[],o={}){const B=OCC.bb(P),n=Math.round((B[2]-B[0])*(B[3]-B[1])/g/g*2.2),L=[];for(let i=0;i<n;i++){const u=lerp(B[0],B[2],this.R()),v=lerp(B[1],B[3],this.R());if(!ktIn(P,u,v)||L.some(q=>Math.hypot(q[0]-u,q[1]-v)<g*.86)||no.some(q=>typeof q[0]==='number'?Math.hypot(q[0]-u,q[1]-v)<q[2]:ktIn(q,u,v)||ktDist(q,u,v)<(o.m??2.4)))continue;L.push([u,v]);this.tree(u,v,ks[Math.floor(this.R()*ks.length)],this.R.i(o.s0||85,o.s1||120))}return this};
