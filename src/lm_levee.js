// 堤防道路的共用元件：防洪牆（素牆、彩繪、爬藤）、抽水站閘門塔、牆邊樓梯。全部由地圖資料指定，程式裡不寫座標。
//   M.lev ＝[[x,z,…]…]（×10），一般段，牆高 3.6 m
//   M.levLow＝[[x,z,半徑,牆高]…]（公尺），一般段在這附近逐節降到指定高度（橋面被上方高架壓低、又要從堤防上方過的地方）
//   M.levH＝[[牆高,樣式,[x,z,…]]…]（折線 ×10），樣式 c 素牆、m 彩繪、v 整面爬藤、p 牆腳花台加零星藤蔓、i 混凝土牆爬藤（疏密連續變化，無花台）、w1／w2／w3 混凝土牆馬賽克波浪帶（小鳥、梅花鹿、海豚）、s 混凝土牆零星藤蔓（無花台）；折線走向的左手邊是馬路。上方有橋面或匝道時牆頂自動降低
//   M.levG＝[['gate'|'stair',x,z,方位,寬,深,高]…]（公尺、弧度），方位的 -z 面朝馬路
//           ['flood',x,z,方位,淨寬,門洞深,淨高,河側翼牆長,樣式]＝疏散門（車行門洞）；樣式 park 河濱公園門（藍色立柱、門額、鋼拱）、fish 魚市場門（管理室、鋼梯）。牆與土堤要在門的位置斷開
//   M.levB＝[[牆背x,z,堤頂外緣x,z,坡腳x,z,堤頂高,…]…]（公尺，每 4 m 一組）土堤：牆後的堤頂與河側草坡，可行駛、可種樹（GND.berm 會給高度）
//           尾端可再加兩個數 [樣式,坡腳高]：樣式 1＝混凝土格框護坡（平直坡面、格框、堤頂欄杆），0＝草坡；坡腳高＝前面另有矮擋牆時的起點高度。坡腳也可以朝馬路（通河西街）
// 範例：明水路、樂群一路（2025 年街景）。用法見 docs/map-sop.md「堤防道路」
// ── 防洪牆（OSM wall=flood_wall 的真實線形）：混凝土牆身、基座、扶壁柱、壓頂與伸縮縫；碰到車道、橋面、墩柱的節不立（疏散門開口）
// M.lev＝一般段（3.6 m）；M.levH＝[牆高,樣式,折線]，樣式 c 素牆、m 彩繪、v 爬藤、p 花台，折線走向的左手邊是馬路；M.levG＝牆邊的閘門塔與樓梯
// 兩道堤防相接、急轉角與閘門塔旁：牆維持原厚 0.42 m，不加厚，免得互相插入
let LVJ=null;function levTight(x,z,l){if(!LVJ){LVJ=[];const A=[...(M.lev||[]),...(M.levH||[]).map(q=>q[2])].map(p=>{const a=[];for(let i=0;i<p.length;i+=2)a.push([p[i]/10,p[i+1]/10]);return a}),D=(p,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],t=clamp(((p[0]-a[0])*u+(p[1]-a[1])*v)/(u*u+v*v||1),0,1);return Math.hypot(p[0]-a[0]-u*t,p[1]-a[1]-v*t)};
  for(const P of A){for(const e of[P[0],P.at(-1)])if(A.some(Q=>Q!==P&&Q.some((q,i)=>i&&D(e,Q[i-1],q)<2)))LVJ.push(e);for(let i=1;i<P.length-1;i++){const u=[P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]],v=[P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]];if((u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v)||1)<.77)LVJ.push(P[i])}}
  for(const q of M.levG||[])if(q[0]!=='flood')LVJ.push([q[1],q[2],q[4]/2+1])}
 return LVJ.some(q=>Math.hypot(q[0]-x,q[1]-z)<l/2+2.5+(q[2]||0))}
function levRun(p,H0,st){let b=null,iv=null,ox=0,oz=0,acc=0,qx=1,qz=0;let pn=0,N4=0;const up=[];if(st==='i'){for(let i=0;i<p.length-2;i+=2){const L=Math.hypot(p[i+2]-p[i],p[i+3]-p[i+1])/10;if(L>=.3)N4+=Math.ceil(L/6)}N4-=N4%4}const flush=()=>{b?.done();if(iv){iv.done(700);ltDone(900)}};
  for(let i=0;i<p.length-2;i+=2){const ax=p[i]/10,az=p[i+1]/10,X=p[i+2]/10,Z=p[i+3]/10,L=Math.hypot(X-ax,Z-az);if(L<.3)continue;const n=Math.ceil(L/6),tx=(X-ax)/L,tz=(Z-az)/L,l=L/n,ry=Math.atan2(-tz,tx);
  for(let k=0;k<n;k++){const x=ax+tx*l*(k+.5),z=az+tz*l*(k+.5),y=st?0:GND.terr(x,z);if(y<-1.2)continue;const R=(a,w)=>OCC.rect(x,z,ry,-l/2-a,l/2+a,-w,w);let H=H0;
    // 橋面或匝道從上方跨過時，牆頂降到橋下
    for(const[a,b,r,m]of M.levLow||[]){const t=Math.hypot(x-a,z-b)/r;if(t<1)H=Math.min(H,m+(H0-m)*sstep(.35,1,t))}
    while(st&&H>2.4&&(GND.deckIn(R(0,.6),-1,H+.7,null)||OCC.hit(R(.1,.55),-1,H+.4,'r')))H-=.4;/* 梁底也算 */
    if(!st){/* 一般段：橋從堤防上方跨過，牆頂收到橋下，不開缺口；M.levLow＝[[x,z,半徑,牆高]…] 指定的地方逐節降低 */
      const lo=()=>GND.deckIn(R(0,.6),-1,H+1.15,null)||OCC.hit(R(.1,.55),-1,H+.4,'r');if(GND.deckIn(R(0,3.6),2.3,H+1.6,null)||lo()){while(H>1.2&&lo())H-=.3;if(OCC.hit(R(.4,.9),-1,H+.4,'r')||GND.deckIn(R(.4,.9),-1,3.5,null)){LMK.lev[1]++;continue}/* 墩柱多留一點間隙；橋面低於 3.5 m 是實心橋台，牆接到橋台為止 */}}
    // 牆厚 1 m；旁邊沒有空間（車道、墩柱、橋面太近）才逐級變薄。高牆的路側面不動，只往河側加厚
    let W=levTight(x,z,l)?.42:1.0;for(;W>.43;W-=.29){const q=st?OCC.rect(x,z,ry,-l/2-.1,l/2+.1,-.55,W-.21+.34):R(.1,W/2+.36);if(!(laneHit(q)||OCC.hit(q,-1,H+.4,'rp')||OCC.hit(st?OCC.rect(x,z,ry,-l/2+.7,l/2-.7,-.36,W-.1):R(-.7,W/2+.15),0,H+.2,'l')||GND.deckIn(q,-1,H+.7,null)))break}W=Math.max(W,.42);
    if(laneHit(R(.1,.75))||OCC.hit(R(.1,.55),-1,H+.4,'r')||OCC.hit(R(-.7,.36),0,H+.2,'l')||GND.deckIn(R(0,.6),-1,H+.7,null)){LMK.lev[1]++;continue}
    if(!b||Math.hypot(x-ox,z-oz)>110&&tx*qx+tz*qz>.9995){/* 只在直的地方分段，轉角處兩段才不會互疊 */flush();ox=x;oz=z;b=new LB(x,z,0);iv=st&&'vpis'.includes(st)?new KB(x,z,0):null}const of=st?(W-.42)/2:0,u=x-ox,v=z-oz,h=l/2+.02,y0=Math.min(y,0)-(st?1.6:.3),P=(s,y)=>[u+tx*s-tz*of,y,v+tz*s+tx*of];
    b.c('#8d8a80',.92).t(2,1.6).bar([P(-h,y0),P(h,y0)],W,H-y0);
    if(st!=='m')b.c('#7c7970',.94).t(2,1.4).bar([P(-h,y0),P(h,y0)],W+.22,.48-y0);
    b.c('#737168',.90).t(2,1.2).bar([P(-h,H-.32),P(h,H-.32)],W+.06,.10);
    b.c('#a4a197',.88).t(2,1.4).bar([P(-h,H),P(h,H)],W+.24,.18);
    acc+=l;if(acc>=18){acc%=18;if(st!=='m')b.c('#868379',.92).t(2,1.5).bar([P(-.32,y0),P(.32,y0)],W+.26,H+.02-y0)}
    if(iv&&st==='p'&&laneHit(OCC.rect(x-tz*0+tz*.75,z-tx*.75,ry,-l/2,l/2,-.55,.55))){/* 牆前太窄，不放花台 */iv.push(u,0,v,ry);ltText(iv,'levP'+(3-pn++%4),0,.35+(H-.5)/2,-.345,l+.01,PI,0,H-.5);iv.pop()}
    else if(iv&&st==='p'){/* 牆腳花台灌木＋零星藤蔓 */iv.push(u,0,v,ry);iv.c('#a29e94',.9).t(17,.8).box(0,-.4,-1.02,l+.02,.86,.16);iv.c('#4b4032',1).t(20,1).box(0,-.4,-.63,l+.02,.70,.64);const m=Math.max(3,Math.round(l/1.1)),w=l/m;for(let q=0;q<m;q++){const c=-l/2+w*(q+.5),j=hash2(x+q*3.1,z-q*1.7),g=hash2(z+q,x*.7);ktFl(iv,g>.9?3:1);iv.k=[1+.3*j,1.05+.25*j,.85,.9];iv.box(c,.28,-.62,w+.10,.42+.55*g,.54+.16*j);}ltText(iv,'levP'+(3-pn++%4),0,.35+(H-.5)/2,-.345,l+.01,PI,0,H-.5);iv.pop()}
    else if(iv&&st==='s'){iv.push(u,0,v,ry);ltText(iv,'levP'+(3-pn++%4),0,(H+.2)/2,-.345,l+.01,PI,0,H+.2);iv.pop()}
    else if(iv&&st==='i'){/* 混凝土牆爬藤：疏密連續變化（levX 以 28 m 循環、接頭在稀疏處，只鋪完整循環，不會有硬邊），露出部分牆面；沒有花台（北安路 2025-05 街景） */iv.push(u,0,v,ry);const q=pn++;if(q<N4)ltText(iv,'levX'+(3-q%4),0,(H+.2)/2,-.345,l+.01,PI,0,H+.2);ltText(iv,'levP'+((q+(q<N4?1:3))%4),0,(H+.2)/2,-.45,l+.01,PI,0,H+.2);iv.pop()}
    else if(iv){/* 整面爬藤：兩層葉片錯開 */iv.push(u,0,v,ry);const q=pn++;ltText(iv,'levV'+(3-q%4),0,(H+.35)/2,-.345,l+.01,PI,0,H+.35);ltText(iv,'levV'+((q+2)%4),0,(H+.2)/2,-.47,l+.01,PI,0,H+.2);iv.pop()}
    const e=h-.24,fA=W/2-of,fB=W/2+of;(st?(P,a,c)=>ktTight(b,P,a,c):(P,a,c)=>b.wall(P,a,c))([[u-tx*e+tz*fA,v-tz*e-tx*fA],[u+tx*e+tz*fA,v+tz*e-tx*fA],[u+tx*e-tz*fB,v+tz*e+tx*fB],[u-tx*e-tz*fB,v-tz*e+tx*fB]],0,H);b.zone([[u-tx*e+tz*(st?.55:fA+.09),v-tz*e-tx*(st?.55:fA+.09)],[u+tx*e+tz*(st?.55:fA+.09),v+tz*e-tx*(st?.55:fA+.09)],[u+tx*e-tz*(st?1.5:fB+.09),v+tz*e+tx*(st?1.5:fB+.09)],[u-tx*e-tz*(st?1.5:fB+.09),v-tz*e+tx*(st?1.5:fB+.09)]],0,H+.2);/* 高牆的河側也留 1.5 m，路燈不會立在牆後、燈臂卡進牆頂 */{/* 藤蔓、花台的範圍也佔用，路燈、綠籬不會插進來 */const f=st==='p'?1.2:st==='v'||st==='i'?.65:0;if(f)b.zone([[u-tx*e+tz*.2,v-tz*e-tx*.2],[u-tx*e+tz*f,v-tz*e-tx*f],[u+tx*e+tz*f,v+tz*e-tx*f],[u+tx*e+tz*.2,v+tz*e-tx*.2]],0,H+.3)}LMK.lev[0]++;up.push([x,z,H]);qx=tx;qz=tz}}flush();
  if(st==='m')levMural(p,H0);else if(st&&st!=='p'&&st!=='v'){levSkin(p,H0,up,'levC',4,LVH,.24);if(st[0]==='w')levSkin(p,H0,up,'levW'+(+st[1]||1),2,LMH,.275,.06)}}
// 牆面彩繪：28 m 一個循環，切成四片 7 m 的圖，沿牆逐片貼
const LVW=7,LVH=4.9;for(let k=0;k<4;k++)ltDef('levM'+k,560,392,(g,w,h)=>{g.save();g.scale(w/LVW,h/LVH);g.translate(-k*LVW,0);levArt(g);g.restore()});
// 藤蔓：28 m 一個循環、四片，鏤空。V 整面（底邊參差、留小縫），P 零星（由花台往上攀、由牆頂垂下）
const levLeaf={};
function levVine(D){if(levLeaf[D])return levLeaf[D];const W4=LVW*4,H=LVH,R=RNG(D==='V'?91:D==='P'?92:93),lf=[],st=[],leaf=(x,y,s)=>lf.push([((x%W4)+W4)%W4,y,s,R()*TAU,R()]);
  const run=(x,y,a,n,w,dn)=>{const P=[[x,y]];for(let i=0;i<n;i++){a+=(R()-.5)*.55;a=lerp(a,dn?PI/2:-PI/2,.10);x+=Math.cos(a)*.13;y+=Math.sin(a)*.13;if(y<.02||y>H)break;P.push([x,y]);if(R()<.62)leaf(x+(R()-.5)*.34,y+(R()-.5)*.26,.075+.065*R());if(R()<.055&&n-i>8)run(x,y,a+(R()<.5?-1:1)*(.6+.6*R()),(n-i)*.7|0,w*.7,dn)}st.push([P,w])};
  if(D==='V'){for(let i=0;i<13500;i++){const x=R()*W4,y=H*Math.pow(R(),.92),e=H-.35-.8*Math.abs(Math.sin(x*.9+Math.sin(x*.45)*2))*Math.abs(Math.sin(x*TAU/W4*5));if(y>e&&R()<.86||y<.34*(.5+.5*Math.sin(x*TAU/W4*9)*Math.sin(x*TAU/W4*23)))continue;const q=Math.sin(x*TAU/W4*7+y*1.9)*Math.sin(y*2.3+x*TAU/W4*4);if(q>.80&&R()<.8)continue;leaf(x,y,.085+.075*R())}for(let i=0;i<26;i++)run(R()*W4,H-.02,-PI/2,30+R()*14|0,.035)}
  else if(D==='X'){/* 疏密連續變化：由牆頂垂下較密，0 與 28 m 兩端稀疏，可無縫循環 */const w=x=>x*TAU/W4,g=(x,y)=>.34-.62*Math.cos(w(x))+.34*Math.sin(w(x)*3+.5)+.22*Math.sin(w(x)*7+y*1.9)+.20*Math.sin(w(x)*13-y*2.7)+.30*(.5-y/H);
    for(let i=0;i<15000;i++){const x=R()*W4,y=H*R();if(g(x,y)<.05+.75*R())continue;leaf(x,y,.085+.075*R())}for(let i=0;i<30;i++){const x=R()*W4;if(g(x,0)>.1)run(x,.03,PI/2+(R()-.5)*.6,16+R()*22|0,.03,1);if(g(x,H)>.1)run(x,H-.02,-PI/2+(R()-.5)*.6,20+R()*18|0,.034)}}
  else{for(let i=0;i<17;i++)run(R()*W4,H-.02,-PI/2+(R()-.5)*.8,14+R()*26|0,.032);for(let i=0;i<11;i++)run(R()*W4,.03,PI/2+(R()-.5)*.8,7+R()*17|0,.024,1);for(let c=0;c<7;c++){const x=R()*W4,y=R()<.5?.5*R():H-.2-1.4*R(),r=.5+.7*R();for(let i=0;i<150*r;i++){const a=R()*TAU,q=r*Math.sqrt(R());leaf(x+Math.cos(a)*q*1.5,clamp(y+Math.sin(a)*q*.8,.05,H-.05),.08+.07*R())}}}
  return levLeaf[D]=[lf,st]}
for(const D of['V','P','X'])for(let k=0;k<4;k++)ltDef('lev'+D+k,560,392,(g,w,h)=>{const[lf,st]=levVine(D),x0=k*LVW,W4=LVW*4;g.scale(w/LVW,h/LVH);g.lineCap='round';for(const[P,u]of st)for(const o of[-W4,0,W4]){g.strokeStyle='#4a3d2c';g.lineWidth=u;g.beginPath();P.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0]+o-x0,q[1]));g.stroke()}
  for(const[lx,y,s,a,c]of lf)for(const o of[-W4,0,W4]){const x=lx+o-x0;if(x<-.3||x>LVW+.3)continue;g.save();g.translate(x,y);g.rotate(a);const L=16+c*15-(y/LVH)*4;g.fillStyle=`hsl(${74+c*26|0},${24+c*14|0}%,${L|0}%)`;g.beginPath();g.moveTo(0,-s*1.15);g.quadraticCurveTo(s*.35,-s*.45,s*1.05,-s*.35);g.quadraticCurveTo(s*.6,s*.15,s*.55,s*.85);g.lineTo(0,s*.6);g.lineTo(-s*.55,s*.85);g.quadraticCurveTo(-s*.6,s*.15,-s*1.05,-s*.35);g.quadraticCurveTo(-s*.35,-s*.45,0,-s*1.15);g.fill();g.strokeStyle=`hsla(78,28%,${L+13|0}%,.5)`;g.lineWidth=s*.13;g.beginPath();g.moveTo(0,s*.5);g.lineTo(0,-s*.8);g.stroke();g.restore()}});
function levArt(g){const W4=LVW*4,H=LVH,R=RNG(77),blob=(x,y,r,s=1)=>{g.beginPath();g.ellipse(x,y,r,r*s,0,0,TAU);g.fill()};
  g.fillStyle='#dcdad2';g.fillRect(-1,0,W4+2,H);for(let i=0;i<90;i++){g.fillStyle=`rgba(${R()<.5?'120,118,108':'245,244,238'},${.05+.09*R()})`;g.fillRect(R()*W4,0,.05+.35*R(),H*(.25+.75*R()))}
  // 底部藍色波浪，深淺兩層
  for(const[c,a,o,f]of[['#6d9fc4',1.52,.22,2],['#2f6ea3',1.12,.16,3]]){g.fillStyle=c;g.beginPath();g.moveTo(-1,H+1);for(let x=-1;x<=W4+1;x+=.2)g.lineTo(x,H-a-o*Math.sin(x/W4*TAU*f+a*3));g.lineTo(W4+1,H+1);g.fill()}
  const cactus=(x,s)=>{g.strokeStyle='#3f8b7c';g.lineCap='round';g.lineJoin='round';const y=H-1.25;for(const[w,p]of[[.42,[[0,0],[0,-2.4]]],[.27,[[0,-.8],[-.62,-.9],[-.62,-1.75]]],[.27,[[0,-1.15],[.6,-1.25],[.6,-2.05]]]]){g.lineWidth=w*s;g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo'](x+q[0]*s,y+q[1]*s));g.stroke()}g.strokeStyle='rgba(220,240,225,.55)';g.lineWidth=.04*s;g.setLineDash([.12,.14]);g.beginPath();g.moveTo(x,y);g.lineTo(x,y-2.4*s);g.stroke();g.setLineDash([])};
  const flower=(x,y,r)=>{g.strokeStyle='#4f8f56';g.lineWidth=.10;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+.18,(y+H-1.1)/2,x-.05,H-1.05);g.stroke();for(let i=0;i<7;i++){const a=i/7*TAU+x;g.save();g.translate(x,y);g.rotate(a);g.fillStyle=i&1?'#c9382f':'#d8483b';blob(0,-r*.62,r*.30,1.55);g.restore()}g.fillStyle='#f0c24a';blob(x,y,r*.26)};
  const bird=(x,y,s,d)=>{g.fillStyle='#edbd3f';blob(x,y,.62*s,.80);blob(x+d*.46*s,y-.52*s,.40*s);g.fillStyle='#d79e2a';g.save();g.translate(x-d*.12*s,y);g.rotate(-d*.5);blob(0,0,.40*s,.55);g.restore();g.fillStyle='#e0762c';g.beginPath();g.moveTo(x+d*.82*s,y-.62*s);g.lineTo(x+d*1.12*s,y-.48*s);g.lineTo(x+d*.80*s,y-.36*s);g.fill();g.fillStyle='#fff';blob(x+d*.56*s,y-.60*s,.11*s);g.fillStyle='#222';blob(x+d*.59*s,y-.60*s,.055*s)};
  cactus(2.3,1.05);cactus(4.4,.8);flower(6.6,1.9,.62);flower(8.2,2.7,.42);flower(9.5,2.1,.52);bird(12.6,1.9,1.15,1);bird(14.7,2.7,.62,1);flower(17.2,2.0,.66);flower(18.8,2.8,.40);cactus(21.2,.95);flower(23.6,2.3,.5);flower(25.4,1.7,.64);flower(26.8,2.8,.38);
  // 牆頂雨痕
  for(let i=0;i<60;i++){const x=R()*W4,l=.3+1.6*R(),q=g.createLinearGradient(0,0,0,l);q.addColorStop(0,'rgba(70,68,60,.34)');q.addColorStop(1,'rgba(70,68,60,0)');g.fillStyle=q;g.fillRect(x,0,.05+.22*R(),l)}}
function levMural(p,H){const Q=[],S=[0];for(let i=0;i<p.length;i+=2)Q.push([p[i]/10,p[i+1]/10]);for(let i=1;i<Q.length;i++)S.push(S[i-1]+Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));const at=s=>{let i=1;while(i<Q.length-1&&S[i]<s)i++;const t=(s-S[i-1])/(S[i]-S[i-1]);return[lerp(Q[i-1][0],Q[i][0],t),lerp(Q[i-1][1],Q[i][1],t)]},n=Math.round(S.at(-1)/LVW),w=S.at(-1)/n,b=new LB(0,0,0);
  for(let k=0;k<n;k++){const a=at(k*w),c=at((k+1)*w),l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,tx=(c[0]-a[0])/l,tz=(c[1]-a[1])/l;/* 牆從中央縫往路側貼；圖由路側看是左到右，所以倒著取片 */ltText(b,'levM'+(3-k%4),(a[0]+c[0])/2+tz*.27,H-.36-LVH/2,(a[1]+c[1])/2-tx*.27,w+.01,Math.atan2(tz,-tx),0,LVH)}ltDone(900)}
// 馬賽克拼貼：白色卵石波浪帶（14 m 一個波，兩片 7 m），波谷放一隻動物：1 小鳥、2 梅花鹿、3 海豚（新店環河路 2025-05 街景）。鏤空貼在混凝土牆上，沒立牆的地方不貼
const LMH=3;for(const a of[1,2,3])for(let k=0;k<2;k++)ltDef('levW'+a+k,560,240,(g,w,h)=>{g.save();g.scale(w/LVW,h/LMH);g.translate(-k*LVW,0);levMos(g,a);g.restore()});
function levMos(g,a){const W=LVW*2,R=RNG(40+a),yc=x=>1.62+.44*Math.sin(x/W*TAU),band=(w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='butt';g.beginPath();for(let x=-1;x<=W+1;x+=.1)g[x>-1?'lineTo':'moveTo'](x,yc(x));g.stroke()};
  band(.56,'#8f8f89');for(let i=0;i<2300;i++){const x=R()*W,y=yc(x)+(R()-.5)*.47,q=.035+.045*R();g.fillStyle=`hsl(50,${4+R()*5|0}%,${74+R()*22|0}%)`;g.beginPath();g.ellipse(x,y,q*1.25,q*.8,R()*PI,0,TAU);g.fill()}
  // 小石片：在輪廓內鋪碎片，留深色縫
  const tile=(P,hue,sat,lo,hi,curve=1)=>{g.save();g.beginPath();if(curve){const n=P.length;g.moveTo((P[0][0]+P[n-1][0])/2,(P[0][1]+P[n-1][1])/2);for(let i=0;i<n;i++){const q=P[i],e=P[(i+1)%n];g.quadraticCurveTo(q[0],q[1],(q[0]+e[0])/2,(q[1]+e[1])/2)}}else P.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0],q[1]));g.closePath();g.fillStyle=`hsl(${hue},${sat*.7}%,${lo*.6}%)`;g.fill();g.clip();const X=P.map(q=>q[0]),Y=P.map(q=>q[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y);for(let y=y0;y<y1;y+=.075)for(let x=x0;x<x1;x+=.085){g.save();g.translate(x+.03*R(),y+.03*R());g.rotate((R()-.5)*.9);g.fillStyle=`hsl(${hue+(R()-.5)*10},${sat}%,${lerp(lo,hi,R())}%)`;g.fillRect(-.036,-.032,.072,.064);g.restore()}g.restore()};
  const at=(x,y,k)=>P=>P.map(q=>[x+q[0]*k,y+q[1]*k]);
  if(a===1){const t=at(3.5,yc(3.5)-.10,1);tile(t([[-.75,-.02],[-.25,-.55],[.08,-1.25],[.42,-1.78],[.52,-1.70],[.20,-.85],[-.05,-.35]]),188,24,34,50);tile(t([[-1.05,-.10],[-.78,-.26],[-.45,-.22],[-.05,-.55],[.25,-1.20],[.62,-1.74],[.72,-1.30],[.58,-.60],[.52,-.12],[.95,.02],[1.18,-.02],[1.05,.28],[.55,.26],[.05,.38],[-.45,.28],[-.80,.10]]),48,74,48,64);g.fillStyle='#5c4a22';g.beginPath();g.arc(2.72,yc(3.5)-.24,.035,0,TAU);g.fill()}
  else if(a===2){const t=at(3.5,yc(3.5)-.42,1);for(const L of[[[-.55,.15],[-.36,.18],[-.52,.62],[-.40,1.05],[-.50,1.07],[-.66,.62]],[[-.40,.15],[-.20,.18],[-.22,.55],[.02,.92],[-.06,.98],[-.36,.60]],[[.45,.10],[.70,.05],[.72,.50],[.55,1.02],[.45,1.0],[.56,.52]],[[.58,.05],[.84,0],[.98,.45],[.88,.98],[.78,.98],[.82,.50]]])tile(t(L),27,46,40,56,0);tile(t([[-.62,.28],[-.78,-.10],[-.86,-.55],[-1.18,-.62],[-1.20,-.74],[-.92,-.90],[-.86,-1.12],[-.76,-.92],[-.62,-.98],[-.66,-.72],[-.50,-.32],[-.10,-.28],[.45,-.34],[.86,-.26],[1.06,-.10],[.94,.02],[.84,.28],[.30,.24],[-.20,.34]]),27,48,44,60);g.fillStyle='#efe3cc';for(let i=0;i<26;i++){g.beginPath();g.arc(3.5-.35+1.15*R(),yc(3.5)-.42-.20+.34*R(),.032,0,TAU);g.fill()}g.fillStyle='#3a2a1a';g.beginPath();g.arc(3.5-.90,yc(3.5)-.42-.74,.03,0,TAU);g.fill()}
  else{const t=at(3.7,yc(3.5)-.42,1);tile(t([[-2.05,.02],[-1.75,.0],[-1.2,-.05],[-.2,.12],[.7,.05],[.55,.28],[-.1,.48],[-.9,.52],[-1.5,.30]]),30,58,50,64);tile(t([[-.95,.40],[-.70,.38],[-.62,.72],[-.82,.80]]),30,50,46,58);tile(t([[-2.15,.0],[-1.72,-.20],[-1.45,-.42],[-.75,-.56],[-.28,-.58],[.05,-.92],[.22,-.90],[.20,-.52],[.95,-.34],[1.75,-.24],[2.05,-.50],[2.32,-.58],[2.20,-.28],[2.36,.04],[2.05,-.02],[1.75,-.10],[1.0,.06],[.3,.14],[-.6,.05],[-1.3,-.02],[-1.75,.03]]),205,7,40,62);g.fillStyle='#1e2224';g.beginPath();g.arc(2.25,yc(3.5)-.62,.04,0,TAU);g.fill()}
  // 雨痕
  for(let i=0;i<24;i++){const x=R()*W,l=.5+1.3*R();g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(60,58,50,${.05+.10*R()})`;g.fillRect(x,0,.06+.25*R(),l+1)}g.globalCompositeOperation='source-over'}
// 混凝土牆面：雨痕、水漬、模板縫（街景裡的素牆都是深色帶汙痕），28 m 一個循環、四片。素牆、零星藤蔓、爬藤、馬賽克共用
for(let k=0;k<4;k++)ltDef('levC'+k,560,392,(g,w,h)=>{g.save();g.scale(w/LVW,h/LVH);g.translate(-k*LVW,0);levStain(g);g.restore()},.6);
function levStain(g){const W=LVW*4,H=LVH,R=RNG(58),wrap=(x,f)=>{for(const o of[-W,0,W])f(x+o)},grad=(x,y0,y1,w,c,a0,a1)=>wrap(x,X=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,`rgba(${c},${a0})`);q.addColorStop(1,`rgba(${c},${a1})`);g.fillStyle=q;g.fillRect(X,Math.min(y0,y1),w,Math.abs(y1-y0))});
  g.fillStyle='#837f74';g.fillRect(-1,0,W+2,H);
  for(let i=0;i<150;i++){const x=R()*W,y=R()*H,r=.5+1.5*R(),d=R()<.55;wrap(x,X=>{const q=g.createRadialGradient(X,y,0,X,y,r);q.addColorStop(0,`rgba(${d?'70,67,58':'158,154,142'},${.10+.13*R()})`);q.addColorStop(1,'rgba(120,116,104,0)');g.fillStyle=q;g.fillRect(X-r,y-r,2*r,2*r)})}
  for(let i=0;i<7000;i++){g.fillStyle=`rgba(${R()<.55?'52,50,44':'176,172,160'},${.06+.16*R()})`;const q=.015+.05*R();g.fillRect(R()*W,R()*H,q,q*(.6+R()))}
  // 牆頂往下的雨痕：寬窄、長短不一，成群出現
  for(let c=0;c<26;c++){const x0=R()*W,n=4+R()*9|0;for(let i=0;i<n;i++)grad(x0+(R()-.5)*2.6,.0,.6+3.6*R()*R()+.5*R(),.03+.20*R(),R()<.85?'44,42,36':'70,64,48',.22+.34*R(),0)}
  grad(-.01,0,.75,W,'46,44,38',.42,0);grad(0,H,H-1.25,W,'50,52,38',.40,0);
  for(let i=0;i<16;i++)grad(R()*W,.4+1.4*R(),1.6+2.4*R(),.05+.16*R(),'190,186,174',.22,0);
  // 模板縫：每 3.5 m 直縫、每 1.6 m 橫縫
  g.fillStyle='rgba(48,46,40,.42)';for(let x=0;x<W;x+=3.5)g.fillRect(x-.012,0,.026,H);g.fillStyle='rgba(48,46,40,.20)';for(let y=1.6;y<H;y+=1.6)g.fillRect(-1,y,W+2,.018)}
// 沿牆逐片貼圖，沒立牆的地方不貼；cnt 片一個循環，片寬約 7 m
function levSkin(p,H,up,name,cnt,hg,of,drop=0){const Q=[],S=[0];for(let i=0;i<p.length;i+=2)Q.push([p[i]/10,p[i+1]/10]);for(let i=1;i<Q.length;i++)S.push(S[i-1]+Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));const at=s=>{let i=1;while(i<Q.length-1&&S[i]<s)i++;const t=(s-S[i-1])/(S[i]-S[i-1]);return[lerp(Q[i-1][0],Q[i][0],t),lerp(Q[i-1][1],Q[i][1],t)]},m=cnt===2?2:1,n=Math.max(m,Math.round(S.at(-1)/LVW/m)*m),w=S.at(-1)/n,b=new LB(0,0,0),hit=c=>{let h=0;for(const u of up)if(Math.hypot(u[0]-c[0],u[1]-c[1])<3.4)h=Math.max(h,u[2]);return h};
  for(let k=0;k<n;k++){const q=[0,1,2,3,4].map(j=>at((k+j/4)*w)),hs=q.map(hit),h0=Math.min(...hs);if(h0<2.4)continue;const a0=q[0],c=q[4],l=Math.hypot(c[0]-a0[0],c[1]-a0[1])||1,tx=(c[0]-a0[0])/l,tz=(c[1]-a0[1])/l,dv=Math.max(0,...q.map(e=>(e[0]-a0[0])*tz-(e[1]-a0[1])*tx));/* 弧線上牆會比弦更靠路側，貼圖往外移到最凸處；牆頂因橋面降低時跟著降 */ltText(b,name+(cnt-1-k%cnt),(a0[0]+c[0])/2+tz*(of+dv),h0-.36-drop-hg/2,(a0[1]+c[1])/2-tx*(of+dv),l+.01,Math.atan2(tz,-tx),0,hg)}ltDone(900)}
function levGate(k,x,z,ry,w,d,h){const b=new KB(x,z,ry);
  if(k==='gate'){// 抽水站排水閘門：三支柱撐起機房，爬滿藤蔓，頂上有欄杆
    b.c('#96928a',.9).t(17,1);for(const s of[-1,0,1])b.box(s*(w/2-.45),-3,0,.9,h*.62+3,d);b.box(0,h*.58,0,w,h*.42,d);b.c('#5d625f',.6).t(8);for(const s of[-1,1])b.box(s*w*.24,-2.4,.2,w*.36,h*.40+2.4,.18);
    b.c('#8b8f8c',.45).t(8);for(const s of[-1,1]){b.bar([[-w/2+.1,h+1.02,s*(d/2-.12)],[w/2-.1,h+1.02,s*(d/2-.12)]],.05,.05);b.bar([[-w/2+.1,h+.55,s*(d/2-.12)],[w/2-.1,h+.55,s*(d/2-.12)]],.04,.04);for(let i=0;i<=6;i++)b.cyl(lerp(-w/2+.12,w/2-.12,i/6),h,s*(d/2-.12),.025,.025,1.05,6)}
    const L=(k,x,z,W,ry,y0,y1)=>{for(const[o,q]of[[.05,k],[.17,k+2]])ltText(b,'levV'+q%4,x+Math.sin(ry)*o,(y0+y1)/2,z+Math.cos(ry)*o,W,ry,0,y1-y0)};
    L(0,-w/4,-d/2,w/2,PI,h*.40,h+.3);L(1,w/4,-d/2,w/2,PI,h*.40,h+.3);L(2,-w/4,d/2,w/2,0,h*.46,h+.3);L(3,w/4,d/2,w/2,0,h*.46,h+.3);L(1,-w/2,0,d,-PI/2,h*.42,h+.3);L(2,w/2,0,d,PI/2,h*.42,h+.3);ltDone(900);
    b.wall(b.rect(0,0,w,d),-1,h)}
  else{// 牆邊直梯：由路面登上牆頂
    const N=Math.round(h/.2);b.c('#a19d93',.88).t(17,.8);for(let i=0;i<N;i++){const y=h*(i+1)/N;b.box(lerp(-w/2,w/2,(i+.5)/N),y-.30,0,w/N+.02,.30,d)}b.c('#c8b23a',.5).t(0);const q=(y,r)=>b.tube([[-w/2,y,-d/2+.06],[w/2,h+y,-d/2+.06]],r,6);q(1.0,.03);q(.55,.022);for(let i=0;i<=7;i++)b.cyl(lerp(-w/2,w/2,i/7),h*i/7,-d/2+.06,.022,.022,1.0,6);
    b.wall(b.rect(0,0,w,d),0,h)}
  b.done(700)}
// ── 土堤：擋土牆後方的堤頂與河側草坡。高度由資料算出，樹、可行駛地面、草坡網格三者一致
const lvB=A=>{const o=[];for(let i=0;i+6<A.length;i+=7)o.push(A.slice(i,i+7));return o};
const lvX=A=>A.length%7===2?A.slice(-2):[0,0],lvF=([m,b],h,t)=>b+(h-b)*(m?1-t:1-sstep(0,1,t));      // 坡面高度
const lvBankQ=()=>WD.lvBank??=(M.levB||[]).flatMap(A=>{const S=lvB(A);return S.slice(1).map((c,i)=>{const a=S[i],xs=[a[0],a[4],c[0],c[4]],zs=[a[1],a[5],c[1],c[5]];return{a,c,e:lvX(A),x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)}})});
function levBankH(x,z){for(const q of lvBankQ()){if(x<q.x0||x>q.x1||z<q.z0||z>q.z1)continue;const{a,c}=q,dx=c[0]-a[0],dz=c[1]-a[1],t=((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1);if(t<-.02||t>1.02)continue;const L=k=>lerp(a[k],c[k],clamp(t)),bx=L(0),bz=L(1),tx=L(4)-bx,tz=L(5)-bz,w=Math.hypot(tx,tz)||1,u=((x-bx)*tx+(z-bz)*tz)/w,cr=Math.hypot(L(2)-bx,L(3)-bz),h=L(6);if(u<-.05||u>w)continue;return u<cr?h:lvF(q.e,h,(u-cr)/Math.max(w-cr,.1))}return 0}
function levBank(A){const S=lvB(A),EX=lvX(A),CO=EX[0],N_=CO?2:5;for(let i0=0;i0<S.length-1;i0+=24){const so=new(CO?LB:KB)(0,0,0);CO?so.c('#8a857a',.95).t(2,1.6):so.c('#6c7d43',.95).t(20,1);const row=s=>{const[bx,bz,cx,cz,tx,tz,h]=s,o=[[bx,h,bz],[cx,h,cz]];for(let j=1;j<=N_;j++){const t=j/N_;o.push([lerp(cx,tx,t),lvF(EX,h,t)-(j===N_?.12:0),lerp(cz,tz,t)])}return o};
    for(let i=i0;i<Math.min(i0+24,S.length-1);i++){const a=row(S[i]),c=row(S[i+1]);for(let j=0;j<a.length-1;j++){const s=(c[j][0]-a[j][0])*(a[j+1][2]-a[j][2])-(c[j][2]-a[j][2])*(a[j+1][0]-a[j][0]);s<0?so.quad(a[j],c[j],c[j+1],a[j+1]):so.quad(a[j+1],c[j+1],c[j],a[j])}
      const s0=S[i],s1=S[i+1],R=[[s0[0],s0[1]],[s1[0],s1[1]],[s1[4],s1[5]],[s0[4],s0[5]]],xs=R.map(p=>p[0]),zs=R.map(p=>p[1]);(GND.pave||=[]).push({r:[R.flat()],x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs),h:levBankH})}
    if(CO){/* 格框：每 4 m 一道斜肋、坡面中間一道橫梁、坡腳與堤頂收邊；堤頂鍍鋅鋼管欄杆 */const E=Math.min(i0+24,S.length-1),at=(s,t,d)=>[lerp(s[2],s[4],t),lvF(EX,s[6],t)+d,lerp(s[3],s[5],t)];
      so.c('#77736a',.95).t(2,1.4);for(let i=i0;i<E+(E===S.length-1?1:0);i++)so.bar([at(S[i],0,-.2),at(S[i],.5,-.2),at(S[i],.985,-.2)],.28,.29);
      for(let i=i0;i<E;i++)for(const t of[.01,.5,.97])so.bar([at(S[i],t,-.2),at(S[i+1],t,-.2)],.26,.30);
      so.c('#9aa09c',.45).t(0);for(let i=i0;i<E;i++){const a=at(S[i],0,0),c=at(S[i+1],0,0);for(const y of[.55,1.0])so.tube([[a[0],a[1]+y,a[2]],[c[0],c[1]+y,c[2]]],.028,6);for(const t of[0,.5])so.cyl(lerp(a[0],c[0],t),lerp(a[1],c[1],t),lerp(a[2],c[2],t),.03,.03,1.02,6)}}
    so.done().userData.soil=1}}
// ── 疏散門：混凝土石砌門框、門洞內的綠色鋼門槽、河側翼牆；局部 -z 朝市區、+z 朝河
const LVF='"DFKai-SB","BiauKai","Noto Serif TC",serif';
ltDef('lvPlaque',768,128,(g,w,h)=>{g.fillStyle='#17181b';g.fillRect(0,0,w,h);g.strokeStyle='#8f7a3c';g.lineWidth=5;g.strokeRect(5,5,w-10,h-10);g.font=`700 86px ${LVF}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#d9b24c';[...'華中河濱公園'].forEach((c,i)=>g.fillText(c,w*(i+.72)/6.44,h*.53))});
ltPlate('lvFish','臺北市魚類批發市場','#1f4f9c','#ffffff',{w:1024,h:150,wt:700});
ltDef('lvGateNo',320,200,(g,w,h)=>{g.fillStyle='#1c6b45';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=6;g.strokeRect(9,9,w-18,h-18);ltFit(g,'華中一疏散門',w/2,h*.40,w*.84,56,{col:'#fff',wt:700});ltFit(g,'Evacuation Gate',w/2,h*.74,w*.8,30,{col:'#fff',wt:600})});
// 沖孔板上的運動剪影（打球、奔跑、揮拍），藍底淺灰板
const lvMan=(g,x,y,s,P,c)=>{g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle=g.fillStyle=c;g.lineCap=g.lineJoin='round';for(const[w,q]of P.l){g.lineWidth=w;g.beginPath();q.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.stroke()}g.beginPath();g.arc(...P.h,.115,0,TAU);g.fill();g.restore()};
const LVM=[{h:[.05,-.92],l:[[.24,[[0,-.68],[-.03,-.36]]],[.14,[[-.05,-.32],[.20,-.10],[.12,.22]]],[.14,[[-.05,-.32],[-.26,-.04],[-.44,.10]]],[.095,[[.04,-.70],[.30,-.82],[.42,-1.08]]],[.095,[[-.04,-.68],[-.28,-.56],[-.36,-.78]]]]},{h:[.12,-.90],l:[[.24,[[.05,-.66],[-.06,-.36]]],[.14,[[-.06,-.32],[.24,-.24],[.20,.08]]],[.14,[[-.08,-.32],[-.22,-.02],[-.52,-.02]]],[.095,[[.06,-.68],[.32,-.52],[.46,-.70]]],[.095,[[.02,-.68],[-.22,-.70],[-.34,-.46]]]]},{h:[-.02,-.94],l:[[.24,[[0,-.70],[.02,-.36]]],[.14,[[.02,-.32],[-.16,-.04],[-.14,.24]]],[.14,[[.02,-.32],[.22,-.06],[.30,.22]]],[.095,[[.02,-.72],[.26,-.94],[.20,-1.20]]],[.04,[[.20,-1.20],[.02,-1.50]]],[.095,[[-.03,-.70],[-.28,-.60],[-.22,-.36]]]]}];
for(const k of[0,1])ltDef('lvPyl'+k,256,768,(g,w,h)=>{g.fillStyle='#a9b6c6';g.fillRect(0,0,w,h);g.fillStyle='rgba(60,76,98,.30)';for(let y=22;y<h-16;y+=12)for(let x=22+(y/12&1)*6;x<w-16;x+=12)g.fillRect(x-2.4,y-2.4,4.8,4.8);g.strokeStyle='#7f9cc6';g.lineWidth=16;g.strokeRect(8,8,w-16,h-16);lvMan(g,w*.50,h*.39,190,LVM[k],'#4f93d8');lvMan(g,w*.52,h*.83,175,LVM[2-k],'#4f93d8');g.fillStyle='#e0a02e';for(let i=0;i<6;i++){g.beginPath();g.arc(38+i*36,h*.10+Math.sin(i*1.4)*8,i&1?7:11,0,TAU);g.fill()}});
ltDef('lvBand',1024,96,(g,w,h)=>{g.fillStyle='#a9b6c6';g.fillRect(0,0,w,h);g.fillStyle='rgba(60,76,98,.28)';for(let y=10;y<h-6;y+=12)for(let x=8+(y/12&1)*6;x<w;x+=12)g.fillRect(x-2.4,y-2.4,4.8,4.8);g.strokeStyle='#7f9cc6';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);g.fillStyle='#e0a02e';for(const s of[0,1])for(let i=0;i<6;i++){const x=s?w-70-i*62:70+i*62;g.beginPath();for(let q=0;q<12;q++){const a=q/12*TAU,r=(q&1?.72:1)*(i&1?15:21);g[q?'lineTo':'moveTo'](x+Math.cos(a)*r,h/2+Math.sin(a)*r)}g.fill()}});
ltDef('lvRun',1024,512,(g,w,h)=>{g.fillStyle='#b8b9b3';g.fillRect(0,0,w,h);g.strokeStyle='rgba(120,122,116,.55)';g.lineWidth=2;for(let x=0;x<=w;x+=42){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let y=0;y<=h;y+=42){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}lvMan(g,w*.20,h*.78,270,LVM[1],'#b4473c');lvMan(g,w*.52,h*.76,235,LVM[0],'#4f93d8');lvMan(g,w*.82,h*.78,235,LVM[2],'#4f93d8');g.fillStyle='#e0a02e';for(let i=0;i<11;i++){g.beginPath();g.arc(60+i*90,44+10*Math.sin(i),i&1?9:14,0,TAU);g.fill()}});
for(const c of new Set('GOLAND'))ltDef('lvA_'+c,128,160,(g,w,h)=>{g.font=`900 150px ${LT_L}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#8d97a3';g.fillText(c,w/2,h*.54)});
function lvFlood(x,z,ry,w,d,h,s,st){const b=new KB(x,z,ry),D=new KB(x,z,ry),t=1.1,T_=h+1.15,X=w/2+t/2,hc=3.1,m='#a7a397';
  // 門框：兩側石砌厚牆、上方過梁（堤頂通路從上面過）
  b.c(m,.9).t(17,.42);for(const k of[-1,1])b.box(k*X,-1,d/2-.55,t,T_+1,d);b.box(0,h,d/2-.55,w,T_-h,d,0,{bot:1});
  b.c('#b9b5a9',.85).t(2,1.3);b.box(0,T_,-.42,w+2*t+.3,.26,.5);b.box(0,T_,d-1.0,w+2*t+.3,.26,.5);for(const k of[-1,1])b.box(k*(X+t/2-.2),T_,d/2-.55,.4,.62,d-.9);
  // 河側翼牆：由堤頂順坡降到地面
  b.c(m,.9).t(17,.42);for(const k of[-1,1]){const x0=k*X-.35,x1=k*X+.35,z0=d-.55,z1=z0+s;ktSlope(b,[[x0,z1],[x1,z1],[x1,z0],[x0,z0]],-1,(u,v)=>lerp(hc+.5,.55,sstep(0,1,(v-z0)/s)))}
  // 鋼門槽與捲門箱
  b.c('#1f5f43',.5).t(8,.8);for(const k of[-1,1]){b.box(k*(w/2-.13),0,d*.42,.26,h,.42);b.box(k*(w/2-.07),0,d*.42+1.1,.14,h,.2)}b.box(0,h-.34,d*.42,w-.5,.34,.42);
  // 門洞內照明
  b.c('#fff4dc').t(7,1.0);for(const k of[-1,1])b.box(k*w*.28,h-.09,d*.75,.24,.08,1.2,0,{bot:1});
  // 黃黑防撞邊
  D.c('#e6b91e',.5).t(0);for(const k of[-1,1])D.box(k*(w/2+.02),0,-1.12,.10,1.2,.05);
  for(const k of[-1,1])ktTight(b,ktW2(0,0,0,b.rect(k*X,d/2-.55,t,d)),-1,T_);for(const k of[-1,1])ktTight(b,ktW2(0,0,0,b.rect(k*X,d-.55+s/2,.7,s)),-1,hc);b.zone(b.rect(0,d/2-.55,w+2*t,d),0,T_+.7);
  if(st==='park'){// 藍色立柱、橫帶、門額、半圓鋼拱
    const Pz=-1.35,W=1.7,H=6.1,Xp=w/2+W/2+.25;b.c('#7d92ad',.6).t(0);for(const k of[-1,1])b.box(k*Xp,-.5,Pz,W,H+.5,.42);b.box(0,h+.35,Pz,w+.5,1.0,.36,0,{bot:1});for(const k of[-1,1]){ltText(b,'lvPyl'+(k<0?0:1),k*Xp,H/2,Pz-.225,W-.04,PI,0,H-.04);ltText(b,'lvPyl'+(k<0?1:0),k*Xp,H/2,Pz+.225,W-.04,0,0,H-.04);ktTight(b,b.rect(k*Xp,Pz,W,.42),-1,H)}
    ltText(b,'lvBand',0,h+.85,Pz-.195,w+.46,PI,0,.96);b.c('#17181b',.4).t(0).box(0,h+1.52,-.86,6.0,1.02,.16,0,{bot:1});ltText(b,'lvPlaque',0,h+2.03,-.945,5.9,PI,0);
    const y=T_+1.25,R=4.35,arc=(r,k,n=28)=>{const o=[];for(let i=0;i<=n;i++){const a=i/n*PI;o.push([Math.cos(a)*r,y+Math.sin(a)*r,-.5])}b.tube(o,k,6)};b.c('#8f8a6a',.5).t(8,.6);b.box(0,T_+.2,-.5,2*R+.5,y-T_-.1,.3);arc(R,.09);arc(R*.70,.06);arc(R*.26,.05,14);for(let i=1;i<18;i++){const a=i/18*PI,c=Math.cos(a),e=Math.sin(a);b.tube([[c*R*.26,y+e*R*.26,-.5],[c*R,y+e*R,-.5]],.028,5)}
    [...'GOGOLAND'].forEach((c,i)=>{const a=PI*(.10+.80*i/7),r=R*.85;/* 由市區側看由左至右 */for(let q=0;q<4;q++){b.push(Math.cos(a)*r,y+Math.sin(a)*r,-.60-.03*q,PI);const e=b.M;const o=new T.Matrix4().makeRotationZ(PI/2-a);b.M=e.clone().multiply(o);ltText(b,'lvA_'+c,0,0,0,.98,0,q===3?0:-1);b.M=e;b.pop()}});
    // 中央藍星
    b.c('#3f7fd0',.45).t(0);const Q=[];for(let i=0;i<10;i++){const a=-PI/2+i/10*TAU,r=i&1?.42:.92;Q.push([Math.cos(a)*r,y+1.55-Math.sin(a)*r])}for(let i=0;i<10;i++){const p=Q[i],q=Q[(i+1)%10];b.tube([[p[0],p[1],-.62],[q[0],q[1],-.62]],.085,6)}
    // 門號牌
    D.c('#7e8688',.5).t(0).box(Xp+W/2+.9,0,Pz,.09,1.2,.09).box(Xp+W/2+1.9,0,Pz,.09,1.2,.09);D.box(Xp+W/2+1.4,1.1,Pz,1.5,.96,.06);ltText(b,'lvGateNo',Xp+W/2+1.4,1.58,Pz-.035,1.44,PI,0)}
  else{// 牆面彩繪、市場路牌、堤頂管理室（清水混凝土、斜屋頂、出挑平台）與鋼梯
    for(const k of[-1,1]){b.c('#b8b9b3',.8).t(0).box(k*(w/2+3.4),-.5,-.98,6.4,4.0,.22);ltText(b,'lvRun',k*(w/2+3.4),1.75,-1.095,6.36,PI,0,3.4);ktTight(b,b.rect(k*(w/2+3.4),-.98,6.4,.22),-1,3.6)}
    b.c('#8d9396',.5).t(8,.8);for(const k of[-1,1])b.box(k*2.9,T_+.1,-.55,.16,1.2,.16);b.c('#1f4f9c',.45).t(0).box(0,T_+.42,-.62,7.4,1.12,.14,0,{bot:1});ltText(b,'lvFish',0,T_+.98,-.70,7.3,PI,.25);
    const gx=-(w/2+t+4.0),gz=1.9;b.push(gx,.62,gz);b.c('#8a8983',.92).t(2,1.8);b.prism([[-2.4,1.5],[2.4,1.5],[2.4,-1.1],[-2.4,-1.1]],1.9,3.35);ktSlope(b,[[-2.3,1.4],[2.3,1.4],[2.3,-1.4],[-2.3,-1.4]],3.35,(u,v)=>6.5-.28*(u+2.3)*.6);b.c('#9a9992',.9).t(2,1.6);const rf=(u,v)=>6.5-.28*(u+2.6)*.6;ktSlope(b,[[-2.7,1.8],[2.8,1.8],[2.8,-1.9],[-2.7,-1.9]],6.02,(u,v)=>rf(u,v)+.32);
    ktStrip(b.push(0,0,-1.42,PI),.5,4.35,2.6,1.05,3);b.pop();ktStrip(b.push(2.32,0,0,PI/2),0,4.3,1.6,1.05,2);b.pop();b.c('#5d6163',.5).t(0).box(-1.5,3.35,-1.44,.85,2.0,.06);
    b.c('#4c5254',.5).t(8,.8).box(-.2,3.23,-2.9,5.4,.12,2.8,0,{bot:1});for(const y of[3.8,4.32])b.tube([[-2.9,y,-4.24],[2.45,y,-4.24]],.03,6);for(let i=0;i<=6;i++)b.cyl(-2.9+i*.89,3.33,-4.24,.026,.026,1.0,6);for(const q of[-2.6,0,2.2])b.box(q,-.62,-4.1,.12,3.85,.12);
    // 鋼梯：由平台沿牆面下到人行面（在牆與彩繪板前方）
    const n=20,zc=-3.75;for(let i=0;i<n;i++)b.box(-3.05-i*.27,3.23-(i+1)*3.85/n,zc,.28,.05,1.0);for(const k of[zc-.54,zc+.54]){b.tube([[-2.9,3.15,k],[-2.9-n*.27,-.66,k]],.07,6);b.tube([[-2.9,4.3,k],[-2.9-n*.27,.38,k]],.028,6);for(let i=0;i<=5;i++)b.cyl(-2.9-i*n*.27/5,3.18-i*3.85/5,k,.022,.022,1.05,6)}
    ktTight(b,b.rect(-2.9,-3.75,11.2,1.1),-1,4.7);ktTight(b,b.rect(0,.2,4.8,2.6),3.95,7.4);b.pop()}
  D.done(500);b.done(1000);ltDone(1000)}
function lmLevee(){LMK.lev=[0,0];for(const p of M.lev||[])levRun(p,3.6,'');for(const[h,s,p]of M.levH||[])levRun(p,h,s);/* 牆先立，閘門塔與樓梯貼著牆，不可反過來把牆擠掉 */for(const q of M.levG||[])q[0]==='flood'?lvFlood(...q.slice(1)):levGate(...q);for(const A of M.levB||[])levBank(A)}
