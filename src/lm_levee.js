// 堤防道路的共用元件：防洪牆（素牆、彩繪、爬藤）、抽水站閘門塔、牆邊樓梯。全部由地圖資料指定，程式裡不寫座標。
//   M.lev ＝[[x,z,…]…]（×10），一般段，牆高 3.6 m
//   M.levH＝[[牆高,樣式,[x,z,…]]…]（折線 ×10），樣式 c 素牆、m 彩繪、v 整面爬藤、p 牆腳花台加零星藤蔓；折線走向的左手邊是馬路。上方有橋面或匝道時牆頂自動降低
//   M.levG＝[['gate'|'stair',x,z,方位,寬,深,高]…]（公尺、弧度），方位的 -z 面朝馬路
// 範例：明水路、樂群一路（2025 年街景）。用法見 docs/map-sop.md「堤防道路」
// ── 防洪牆（OSM wall=flood_wall 的真實線形）：混凝土牆身、基座、扶壁柱、壓頂與伸縮縫；碰到車道、橋面、墩柱的節不立（疏散門開口）
// M.lev＝一般段（3.6 m）；M.levH＝[牆高,樣式,折線]，樣式 c 素牆、m 彩繪、v 爬藤、p 花台，折線走向的左手邊是馬路；M.levG＝牆邊的閘門塔與樓梯
function levRun(p,H0,st){let b=null,iv=null,ox=0,oz=0,acc=0,qx=1,qz=0;let pn=0;const flush=()=>{b?.done();if(iv){iv.done(700);ltDone(900)}};
  for(let i=0;i<p.length-2;i+=2){const ax=p[i]/10,az=p[i+1]/10,X=p[i+2]/10,Z=p[i+3]/10,L=Math.hypot(X-ax,Z-az);if(L<.3)continue;const n=Math.ceil(L/6),tx=(X-ax)/L,tz=(Z-az)/L,l=L/n,ry=Math.atan2(-tz,tx);
  for(let k=0;k<n;k++){const x=ax+tx*l*(k+.5),z=az+tz*l*(k+.5),y=st?0:GND.terr(x,z);if(y<-1.2)continue;const R=(a,w)=>OCC.rect(x,z,ry,-l/2-a,l/2+a,-w,w);let H=H0;
    // 橋面或匝道從上方跨過時，牆頂降到橋下
    while(st&&H>2.4&&GND.deckIn(R(0,.6),-1,H+.7,null))H-=.4;
    if(laneHit(R(.1,.75))||OCC.hit(R(.1,.55),-1,H+.4,'r')||OCC.hit(R(-.7,.36),0,H+.2,'l')||GND.deckIn(R(0,.6),-1,H+.7,null)){LMK.lev[1]++;continue}
    if(!b||Math.hypot(x-ox,z-oz)>110&&tx*qx+tz*qz>.9995){/* 只在直的地方分段，轉角處兩段才不會互疊 */flush();ox=x;oz=z;b=new LB(x,z,0);iv=st==='v'||st==='p'?new KB(x,z,0):null}const u=x-ox,v=z-oz,h=l/2+.02,y0=Math.min(y,0)-(st?1.6:.3),P=(s,y)=>[u+tx*s,y,v+tz*s];
    b.c('#8d8a80',.92).t(2,1.6).bar([P(-h,y0),P(h,y0)],.42,H-y0);
    if(st!=='m')b.c('#7c7970',.94).t(2,1.4).bar([P(-h,y0),P(h,y0)],.64,.48-y0);
    b.c('#737168',.90).t(2,1.2).bar([P(-h,H-.32),P(h,H-.32)],.48,.10);
    b.c('#a4a197',.88).t(2,1.4).bar([P(-h,H),P(h,H)],.66,.18);
    acc+=l;if(acc>=18){acc%=18;if(st!=='m')b.c('#868379',.92).t(2,1.5).bar([P(-.32,y0),P(.32,y0)],.68,H+.02-y0)}
    if(iv&&st==='p'&&laneHit(OCC.rect(x-tz*0+tz*.75,z-tx*.75,ry,-l/2,l/2,-.55,.55))){/* 牆前太窄，不放花台 */iv.push(u,0,v,ry);ltText(iv,'levP'+(3-pn++%4),0,.35+(H-.5)/2,-.345,l+.01,PI,0,H-.5);iv.pop()}
    else if(iv&&st==='p'){/* 牆腳花台灌木＋零星藤蔓 */iv.push(u,0,v,ry);iv.c('#a29e94',.9).t(17,.8).box(0,-.4,-1.02,l+.02,.86,.16);iv.c('#4b4032',1).t(20,1).box(0,-.4,-.63,l+.02,.70,.64);const m=Math.max(3,Math.round(l/1.1)),w=l/m;for(let q=0;q<m;q++){const c=-l/2+w*(q+.5),j=hash2(x+q*3.1,z-q*1.7),g=hash2(z+q,x*.7);ktFl(iv,g>.9?3:1);iv.k=[1+.3*j,1.05+.25*j,.85,.9];iv.box(c,.28,-.62,w+.10,.42+.55*g,.54+.16*j);}ltText(iv,'levP'+(3-pn++%4),0,.35+(H-.5)/2,-.345,l+.01,PI,0,H-.5);iv.pop()}
    else if(iv){/* 整面爬藤：兩層葉片錯開 */iv.push(u,0,v,ry);const q=pn++;ltText(iv,'levV'+(3-q%4),0,(H+.35)/2,-.345,l+.01,PI,0,H+.35);ltText(iv,'levV'+((q+2)%4),0,(H+.2)/2,-.47,l+.01,PI,0,H+.2);iv.pop()}
    const e=h-.24;(st?(P,a,c)=>ktTight(b,P,a,c):(P,a,c)=>b.wall(P,a,c))([[u-tx*e+tz*.21,v-tz*e-tx*.21],[u+tx*e+tz*.21,v+tz*e-tx*.21],[u+tx*e-tz*.21,v+tz*e+tx*.21],[u-tx*e-tz*.21,v-tz*e+tx*.21]],0,H);b.zone([[u-tx*e+tz*(st?.55:.3),v-tz*e-tx*(st?.55:.3)],[u+tx*e+tz*(st?.55:.3),v+tz*e-tx*(st?.55:.3)],[u+tx*e-tz*(st?1.5:.3),v+tz*e+tx*(st?1.5:.3)],[u-tx*e-tz*(st?1.5:.3),v-tz*e+tx*(st?1.5:.3)]],0,H+.2);/* 高牆的河側也留 1.5 m，路燈不會立在牆後、燈臂卡進牆頂 */{/* 藤蔓、花台的範圍也佔用，路燈、綠籬不會插進來 */const f=st==='p'?1.2:st==='v'?.65:0;if(f)b.zone([[u-tx*e+tz*.2,v-tz*e-tx*.2],[u-tx*e+tz*f,v-tz*e-tx*f],[u+tx*e+tz*f,v+tz*e-tx*f],[u+tx*e+tz*.2,v+tz*e-tx*.2]],0,H+.3)}LMK.lev[0]++;qx=tx;qz=tz}}flush();
  if(st==='m')levMural(p,H0)}
// 牆面彩繪：28 m 一個循環，切成四片 7 m 的圖，沿牆逐片貼
const LVW=7,LVH=4.9;for(let k=0;k<4;k++)ltDef('levM'+k,560,392,(g,w,h)=>{g.save();g.scale(w/LVW,h/LVH);g.translate(-k*LVW,0);levArt(g);g.restore()});
// 藤蔓：28 m 一個循環、四片，鏤空。V 整面（底邊參差、留小縫），P 零星（由花台往上攀、由牆頂垂下）
const levLeaf={};
function levVine(D){if(levLeaf[D])return levLeaf[D];const W4=LVW*4,H=LVH,R=RNG(D==='V'?91:92),lf=[],st=[],leaf=(x,y,s)=>lf.push([((x%W4)+W4)%W4,y,s,R()*TAU,R()]);
  const run=(x,y,a,n,w,dn)=>{const P=[[x,y]];for(let i=0;i<n;i++){a+=(R()-.5)*.55;a=lerp(a,dn?PI/2:-PI/2,.10);x+=Math.cos(a)*.13;y+=Math.sin(a)*.13;if(y<.02||y>H)break;P.push([x,y]);if(R()<.62)leaf(x+(R()-.5)*.34,y+(R()-.5)*.26,.075+.065*R());if(R()<.055&&n-i>8)run(x,y,a+(R()<.5?-1:1)*(.6+.6*R()),(n-i)*.7|0,w*.7,dn)}st.push([P,w])};
  if(D==='V'){for(let i=0;i<13500;i++){const x=R()*W4,y=H*Math.pow(R(),.92),e=H-.35-.8*Math.abs(Math.sin(x*.9+Math.sin(x*.45)*2))*Math.abs(Math.sin(x*TAU/W4*5));if(y>e&&R()<.86||y<.34*(.5+.5*Math.sin(x*TAU/W4*9)*Math.sin(x*TAU/W4*23)))continue;const q=Math.sin(x*TAU/W4*7+y*1.9)*Math.sin(y*2.3+x*TAU/W4*4);if(q>.80&&R()<.8)continue;leaf(x,y,.085+.075*R())}for(let i=0;i<26;i++)run(R()*W4,H-.02,-PI/2,30+R()*14|0,.035)}
  else{for(let i=0;i<17;i++)run(R()*W4,H-.02,-PI/2+(R()-.5)*.8,14+R()*26|0,.032);for(let i=0;i<11;i++)run(R()*W4,.03,PI/2+(R()-.5)*.8,7+R()*17|0,.024,1);for(let c=0;c<7;c++){const x=R()*W4,y=R()<.5?.5*R():H-.2-1.4*R(),r=.5+.7*R();for(let i=0;i<150*r;i++){const a=R()*TAU,q=r*Math.sqrt(R());leaf(x+Math.cos(a)*q*1.5,clamp(y+Math.sin(a)*q*.8,.05,H-.05),.08+.07*R())}}}
  return levLeaf[D]=[lf,st]}
for(const D of['V','P'])for(let k=0;k<4;k++)ltDef('lev'+D+k,560,392,(g,w,h)=>{const[lf,st]=levVine(D),x0=k*LVW,W4=LVW*4;g.scale(w/LVW,h/LVH);g.lineCap='round';for(const[P,u]of st)for(const o of[-W4,0,W4]){g.strokeStyle='#4a3d2c';g.lineWidth=u;g.beginPath();P.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0]+o-x0,q[1]));g.stroke()}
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
function lmLevee(){LMK.lev=[0,0];for(const p of M.lev||[])levRun(p,3.6,'');for(const[h,s,p]of M.levH||[])levRun(p,h,s);/* 牆先立，閘門塔與樓梯貼著牆，不可反過來把牆擠掉 */for(const q of M.levG||[])levGate(...q)}
