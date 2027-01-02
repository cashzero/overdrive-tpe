// ───────── 汐止：汐科站三座園區與中興路變電所 ─────────
// 依 2024 NLSC 正射影像與 2024-02／2025-12 街景；水平縮為約 55%、高度約 65%（基地在地圖上只有這麼大）。基地多邊形由 data/work/zs_0102/tools/site1.py 算出。
//   XUT 遠雄 U-TOWN：+v 朝南（新台五路），北側緊貼汐科站。XFW 遠東世界中心：+v 朝南。XEP 東方科學園區：+v 朝北（新台五路）。XSB 變電所：−v 為中興路，−u 端與 +v 側為工建路。
// 可重用：ktLattice 格構桿、ktPowerTower 輸電塔、ktGantry 變電所鋼構架、ktTrafo 變壓器、ktOldWall 舊水泥磚牆加蛇籠
const XUT=new KLot(5735,-1240,24,[[-58.18,6.87],[65.76,29.68],[79.41,31.62],[94,32.2],[94,-40.98],[59.59,-40.6],[-32.58,-41.27],[-65.03,-42.55],[-78,-44.2],[-78,3.55]],{seed:81});
const XFW=new KLot(5490,-1130,27,[[-56,33.06],[-5.52,17.53],[10.32,13.36],[31.99,9.04],[44.54,7.35],[58,6.11],[58,-37.68],[-52.18,-29.75],[-56,-22.26]],{seed:82});
const XEP=new KLot(5674.7,-1147.4,195.1,[[-43,24],[43,24],[43,-26],[-43,-26]],{seed:83});
const XSB=new KLot(4957,-1112,-49,[[-62,58],[74,58],[74,-28.5],[-62,-28.5]],{seed:84});
{const one=(k,w,h,t,col,o={})=>ltDef(k,w,h,(g,W,H)=>ltFit(g,t,W/2,H*.54,W*.97,H*(o.k||.84),{col,...o}));
 one('xk_ifg',640,120,'iFG 遠雄廣場','#f4f2ea');one('xk_ut',560,120,'U-TOWN','#f4f4f0',{ff:LT_AR,ls:5});one('xk_far',760,110,'遠東世界中心','#f1efe6');one('xk_east',760,110,'東方科學園區','#f1e6c8');
 for(const[k,t,bg,c]of[['xk_s0','迴轉壽司','#c9342c','#fff'],['xk_s1','生活百貨','#2f8f9a','#fff'],['xk_s2','咖啡．輕食','#5d4234','#f3e6cf'],['xk_s3','3C 家電','#d83a7c','#fff'],['xk_s4','影城','#e7e4dc','#a3262a'],['xk_s5','美食廣場','#8e2f86','#fff'],['xk_s6','運動用品','#1f4f93','#fff'],['xk_s7','書店','#e6e2d3','#35543f']])ltPlate(k,t,bg,c,{w:420,h:96});
 ltPlate('xk_tpc','台灣電力公司','#f0f1ee','#1f5f9e',{w:620,h:150,sub:'南港一次變電所',sc:'#20262b'});ltDef('xk_dng',200,200,(g,w,h)=>{g.fillStyle='#f0c419';g.fillRect(0,0,w,h);g.fillStyle='#16181a';g.beginPath();g.moveTo(w*.56,h*.08);g.lineTo(w*.30,h*.42);g.lineTo(w*.48,h*.42);g.lineTo(w*.38,h*.68);g.lineTo(w*.70,h*.30);g.lineTo(w*.52,h*.30);g.closePath();g.fill();ltFit(g,'高壓危險',w/2,h*.85,w*.9,h*.2,{col:'#c4201c'})});}

// ── 遠雄 U-TOWN
// 塔樓：藍綠玻璃帷幕，南北兩面中央夾灰白方窗帶，四角內縮；玻璃面散布較亮的青色板
function utTower(b,D,u,v,s,h,y0,R){const e=s/2,n=2.2,fh=3.7,P=[[-e+n,e],[e-n,e],[e-n,e-n],[e,e-n],[e,-e+n],[e-n,-e+n],[e-n,-e],[-e+n,-e],[-e+n,-e+n],[-e,-e+n],[-e,e-n],[-e+n,e-n]].map(([x,z])=>[u+x,v+z]);
  xyG(b,'#7d8a8e',fh,1.5,.14).prism(P,y0,h,{cap:0});b.c('#a6a8a4',.9).t(0).cap(P,h-.9);
  const G='#c3c7c8',sw=s*.15;for(const d of[-1,1]){const z0=v+d*e,z1=v+d*(e+.55),A=x=>[[x-sw,Math.max(z0,z1)],[x+sw,Math.max(z0,z1)],[x+sw,Math.min(z0,z1)],[x-sw,Math.min(z0,z1)]];xyW(b,G,fh,2.5,.5,.5).prism(A(u+d*s*.05),y0,h+1.2)}
  {const x0=u+e,x1=u+e+.5;xyW(b,G,fh,2.5,.5,.5).prism([[x0,v+e-n-.6],[x1,v+e-n-.6],[x1,v-e*.1],[x0,v-e*.1]],y0,h+1.2)}
  // 亮板：貼在玻璃外 6 公分
  for(const[ax,sg]of[['z',1],['z',-1],['x',-1],['x',1]])for(let i=0;i<34;i++){const t=(R()-.5)*(s-2*n-2),k=Math.floor(R()*(h-y0)/fh),y=y0+k*fh+.9;if(y+2.7>h)continue;if(ax==='z'&&Math.abs(t-sg*s*.05)<sw+1)continue;if(ax==='x'&&sg>0&&t>-e*.1-1)continue;const q=Math.round(t/1.5)*1.5,o=sg*(e+.06);D.c(R()<.5?'#8fa8a6':'#71908f',.14).t(0);ax==='z'?ktFace(D,u+q,v+o,sg>0?0:PI,D=>D.quad([-.7,y,0],[.7,y,0],[.7,y+2.7,0],[-.7,y+2.7,0])):ktFace(D,u+o,v+q,sg>0?PI/2:-PI/2,D=>D.quad([-.7,y,0],[.7,y,0],[.7,y+2.7,0],[-.7,y+2.7,0]))}
  xyParapet(b,P,h-.05,1.5,'#d3d6d5');xyPlant(b,u,v-1,s*.52,s*.34,h-.9,6.4);b.c('#c9cccb',.6).t(8,1);for(const x of[-1,1])b.box(u+x*s*.36,h-.9,v,2.6,3.8,s*.4);xyWall(b,P,y0,h)}
function lmUtown(){const L=XUT,R=RNG(811);L.open();const b=L.kb(),D=L.kb(),F=L.kb(),ST='#cbbfa8',SB='#b6aa94';
  L.pave(b,L.P,'#a19e96',2,1.3);
  // 裙樓：米色石材橫帶與玻璃帶相間，往上逐層內縮；西南角切平
  const P0=[[-66,-5],[62,-5],[62,-37.5],[-66,-38.5]],HP=19;xyShop(b,P0,.15,5.4,{gl:'#4b5f65',sp:6.4,cw:2.1});
  for(let i=0;i<3;i++){const P=ktOff(P0,-i*.9),y=5.55+i*4.5;xyG(b,'#6d7a7c',4.5,2.1,.06).prism(ktOff(P,-.5),y,y+4.5,{cap:0});xyS(b,i===1?SB:ST,1.1).prism(P,y,y+1.9,{bot:1});xyS(b,ST,1.1).prism(ktOff(P,.14),y+1.9,y+2.1,{bot:1})}
  {const P=ktOff(P0,-2.5);xyS(b,ST,1.1).prism(P,HP-.05,HP+1.3);b.c('#8f8d84',.9).t(0).cap(P,HP+1.32)}xyWall(b,P0,0,HP);
  // 四棟塔樓
  utTower(b,D,-43,-21.5,27.5,99,HP,R);utTower(b,D,-8,-21.5,27.5,104,HP,R);utTower(b,D,27,-21.5,27.5,104,HP,R);
  {const A=[[63.5,-4],[92,-4],[92,-38.5],[63.5,-38.5]];xyShop(b,A,.15,5.4,{gl:'#4b5f65',sp:6.4});xyS(b,ST,1.1).prism(A,5.55,8.1);b.c('#8f8d84',.9).t(0).cap(A,8.12);xyWall(b,A,0,8);utTower(b,D,78,-21,26.5,97,8.1,R)}
  // 正面：大螢幕、店招、入口雨遮
  ktFace(b,2,-5,0,b=>{b.c('#15191c',.3).t(0).box(0,10.6,.35,11,5.6,.5);b.c('#35506a').t(11,.9);b.quad([-5.1,10.95,.62],[5.1,10.95,.62],[5.1,15.85,.62],[-5.1,15.85,.62]);ltSolid(b,'xk_ifg',0,8.6,.5,11,0,1,.3,6);ltText(b,'xk_ut',-44,16.9,.3,8,0,.9)});xyCanopy(b,2,5.2,-3.1,15,3.4);b.c('#b3241f',.5).t(0).box(2,.17,-4.82,8,3.6,.12);
  for(let i=0;i<16;i++){const u=-60+i*7.7;if(Math.abs(u-2)<9)continue;ktFace(b,u,-5,0,b=>{b.c('#e9e7e0',.5).t(0).box(0,5.75,.2,6.6,1.6,.16);ltText(b,'xk_s'+(i*5%8),0,6.55,.34,6.4,0,.9,1.46)})}
  // 廣場：灰階斜向鋪帶、樹陣綠籬、旗桿
  for(let i=0;i<7;i++){const u=-34+i*17;L.pave(b,[[u,(u+58)*.184+5],[u+5,(u+63)*.184+5],[u+13,-3.4],[u+8,-3.4]].map(([x,z])=>[x,Math.min(z,x>60?27:30)]),i%2?'#7f7d77':'#bdb9af',2,1.0,.158)}
  for(const[u0,v0,u1,v1]of[[-54,0,-42,4.5],[-26,6,-14,10.2],[18,10,34,16.5],[70,16,90,28.5]]){L.island(b,L.rc(u0,v0,u1,v1));L.hedge([[u0+.95,v1-.95],[u1-.95,v1-.95]],.9,.6,0,.25);L.trees(u0+1,(v0+v1)/2,u1-1,(v0+v1)/2,6.2,0,62,84)}
  for(let i=0;i<4;i++){D.c('#c9cdd0',.3).t(8).cyl(-8+i*2.1,.15,8.5,.07,.05,11,8);ktTight(D,D.rect(-8+i*2.1,8.5,.2,.2),0,10)}D.c('#7b756b',.85).t(2,.6).cyl(8.5,.15,8,1.05,.85,1.5,14);ktTight(D,D.rect(8.5,8,1.8,1.8),0,1.6);
  for(const u of[-30,-2,26,54])ktPost(D,u,2.6,4.2);
  // 白色曲面鋼構頂棚：捷運出入口造型，弧形肋往一側張開
  {const cx=51,cz=12,n=15,W=16,rib=i=>{const t=i/(n-1),u=cx-W/2+W*t,w=3.4+3.0*Math.sin(t*PI),h=4.1+3.6*t*t+.9*Math.sin(t*PI),Q=[];for(let k=0;k<=10;k++){const a=k/10*PI*1.06;Q.push([u+1.6*t*(k/10),.15+Math.sin(Math.min(a,PI))*h*(1+.12*t)+(k>9?-.2:0),cz+Math.cos(a)*w])}return Q},G=Array.from({length:n},(_,i)=>rib(i));b.c('#eceeed',.35).t(0);for(let i=0;i<n;i++)b.tube(G[i],.085,6);const M1=G.slice(0,10).map(q=>q.slice(2,10));b.c('#f2f3f1',.5);b.grid(M1);b.grid(M1.map(r=>[...r].reverse().map(p=>[p[0],p[1]-.05,p[2]])));b.c('#dfe2e1',.4);for(const k of[2,5,8])b.tube(G.map(q=>q[k]),.06,5);for(let i=0;i<n;i+=3){for(const k of[0,10]){const p=G[i][k];ktTight(b,b.rect(p[0],p[2],.3,.3),0,2.5)}}
   xyG(b,'#6f9298',3,1.3,.05).box(cx-2,.15,cz,6,2.9,4);ktTight(b,b.rect(cx-2,cz,6,4),0,3)}
  L.scoot(-74,-1.5,14,{p:.9});b.done(2800);D.done(620);F.g.n&&F.done(500);ltDone(1500)}

// ── 遠東世界中心：玻璃量體外疊階梯狀石材
// 石材疊面：face 為面中心與朝向，W 寬、tiers=[[寬比例,高比例]…]，條窗直貫
function fwStone(b,u,v,ry,W,h,T_,y0=0){ktFace(b,u,v,ry,b=>{for(const[k,f,o]of T_){xyW(b,'#a8998d',3.5,2.6,.4,.8).box(0,y0,o/2,W*k,h*f-y0,o)}})}
function lmFarWorld(){const L=XFW;L.open();const b=L.kb(),D=L.kb(),GL_='#88a99a',SN='#a8998d';L.pave(b,L.P,'#a5a097',2,1.3);
  const box=(u0,v0,u1,v1,h)=>{const P=L.rc(u0,v0,u1,v1);xyG(b,GL_,3.5,1.5,.16).prism(P,8,h,{cap:0});xyS(b,SN,1).prism(ktOff(P,.35),4.6,9,{bot:1});xyShop(b,P,.15,4.5,{gl:'#45575a',sp:5.6,cw:1.9});b.c('#a09d96',.9).t(0).cap(P,h-.8);xyParapet(b,P,h-.1,1.4,'#b9b0a6');xyPlant(b,(u0+u1)/2,(v0+v1)/2,(u1-u0)*.5,(v1-v0)*.42,h-.8,4.4);xyWall(b,P,0,h);return[(u0+u1)/2,(v0+v1)/2,u1-u0,v1-v0]},ST=[[.94,.34,.45],[.72,.55,.62],[.48,.76,.80],[.24,.90,.98]];
  const all=(q,h,t=ST)=>{const[u,v,w,d]=q;fwStone(b,u,v+d/2,0,w,h,t,4.6);fwStone(b,u,v-d/2,PI,w,h,t,4.6);fwStone(b,u+w/2,v,PI/2,d,h,t,4.6);fwStone(b,u-w/2,v,-PI/2,d,h,t,4.6)};
  all(box(-48,-27,-8,-10,62),62);all(box(4,-32,52,-17,62),62);all(box(-33,-3,-15,13,57),57);all(box(20,-10,38,4,57),57);
  // 中庭玻璃頂與正門
  xyG(b,'#7ea6a5',3.6,1.4,.06).prism(L.rc(-14,-11,19,-3),.15,8.6);xyWall(b,L.rc(-14,-11,19,-3),0,8.6);for(let i=0;i<8;i++){b.c('#dfe2e0',.4).t(8).tube([[-12+i*4.2,8.6,-10.6],[-12+i*4.2,10.4,-7],[-12+i*4.2,8.6,-3.4]],.10,5)}b.c('#8fb5b4',.1).t(1,2);b.quad([-13,8.7,-3.3],[18.5,8.7,-3.3],[18.5,10.3,-7],[-13,10.3,-7]);b.quad([18.5,8.7,-10.7],[-13,8.7,-10.7],[-13,10.3,-7],[18.5,10.3,-7]);
  xyCanopy(b,2.5,5,-1.6,12,3);ktFace(b,2.5,-3,0,b=>ltSolid(b,'xk_far',0,7.3,.3,10,0,1,.22,5));ktFace(b,-24,13,0,b=>ltText(b,'xk_far',0,8.2,1.2,8,0,.9));ktFace(b,29,4,0,b=>ltText(b,'xk_far',0,8.2,1.2,8,0,.9));
  for(const[u0,v0,u1,v1]of[[-52,16,-38,27],[-10,2.5,-3,8],[8,1.5,16,7.5],[42,-4,55,3.6]]){L.island(b,L.rc(u0,v0,u1,v1));L.hedge([[u0+.95,v1-.95],[u1-.95,v1-.95]],.9,.7,0,.25);L.trees(u0+1,(v0+v1)/2,u1-1,(v0+v1)/2,5.6,0,64,88)}
  L.trees(-44,-4,-44,12,6,0,68,90);for(const[u,v]of[[-36,15],[3,6],[42,5]])ktPost(D,u,v,4);L.scoot(-52,12,1,{p:.9});b.done(2600);D.done(500);ltDone(1400)}

// ── 東方科學園區：兩翼玻璃高樓夾內縮中段，淺紅花崗石裙樓、大王椰子前庭
function lmEastPark(){const L=XEP;L.open();const b=L.kb(),D=L.kb(),GR='#bb9a8c',GL_='#84ab9c';L.pave(b,L.P,'#a69e94',2,1.2);
  const gl=(P,y0,h)=>{xyG(b,GL_,3.4,1.5,.10).prism(P,y0,h,{cap:0});b.c('#9a9c97',.9).t(0).cap(P,h-.8);xyParapet(b,P,h-.1,1.3,'#8fa8a4');xyWall(b,P,y0,h)},H=70;
  // 兩翼朝內的角切斜；中段內縮並有灰白方窗帶
  const A=[[-38,10],[-17,10],[-12,3],[-12,-22],[-38,-22]],B=[[12,3],[17,10],[38,10],[38,-22],[12,-22]],C=[[-12,-3],[12,-3],[12,-21],[-12,-21]];gl(A,0,H);gl(B,0,H);gl(C,0,H-4);
  for(const u of[-7.4,7.4]){xyW(b,'#cdd0cd',3.4,1.9,.5,.5).prism(L.rc(u-2.2,-3.1,u+2.2,-2.3),4,H-2.6)}for(const u of[-25,25])xyPlant(b,u,-8,14,13,H-.8,5);xyPlant(b,0,-12,14,8,H-4.8,7);
  // 花崗石裙樓：方窗格、頂層往上階梯收
  for(const s of[-1,1]){const W=(a,c,z0,z1,y)=>{const P=L.rc(Math.min(s*a,s*c),z0,Math.max(s*a,s*c),z1);xyW(b,GR,3.5,3.2,.6,.6).prism(P,.15,y,{cap:0});b.c('#9c8377',.85).t(0).cap(P,y-.05);xyS(b,'#c9ab9c',1).prism(ktOff(P,.16),y-.6,y+.25,{bot:1});xyWall(b,P,0,y)};W(16,40,10.1,15.5,17.6);W(28,40.4,-22.4,10,24.6);W(38.05,40.4,-22.4,10,31.6)}
  xyS(b,GR,1).prism(L.rc(-15.8,-2.9,15.8,4),4.6,7.4,{bot:1});xyG(b,'#4a6a68',4.4,1.8,.05).prism(L.rc(-15.5,-2.9,15.5,2.4),.15,4.6,{cap:0});xyWall(b,L.rc(-15.5,-2.9,15.5,2.4),0,7);ktFace(b,0,4,0,b=>ltSolid(b,'xk_east',0,6,.1,11,0,1,.2,5));for(const u of[-12,-4,4,12]){xyS(b,GR,1).box(u,.15,3.4,1.1,4.5,1.1)}xyCanopy(b,0,4.4,6.4,12,4.4);for(const u of[-5,5]){b.c('#b9bfc0',.35).t(8).cyl(u,.15,8,.2,.2,4.3,10);ktTight(b,b.rect(u,8,.4,.4),0,4.4)}
  for(const s of[-1,1]){const P=L.rc(Math.min(s*8,s*15.5),9,Math.max(s*8,s*15.5),15.5);L.island(b,P);for(const[u,v]of[[9.6,10.6],[13.9,10.6],[11.7,13.6]])L.tree(s*u,v,1,88);L.hedge([[s*8.95,14.55],[s*14.55,14.55]],.9,.6,0,.25)}
  L.island(b,L.rc(-38,18.4,-12,22.6));L.island(b,L.rc(12,18.4,38,22.6));for(const s of[-1,1]){L.flower([[s*13.5,21.6],[s*36.5,21.6]],3,{y:.27});L.trees(s*14,19.8,s*37,19.8,7.5,0,60,78)}for(const u of[-9,9])ktPost(D,u,19,4.2);
  b.done(2600);D.done(500);ltDone(1400)}

// ── 變電所共用元件
// 格構桿：A、B 兩端點（公尺），w0／w1 兩端邊長，n 節數；四根主材加交叉腹材
function ktLattice(D,A,B,w0,w1,n,o={}){const e=V3(B[0]-A[0],B[1]-A[1],B[2]-A[2]).normalize(),r=Math.abs(e.y)>.9?V3(1,0,0):V3(0,1,0),s=V3().crossVectors(r,e).normalize(),t=V3().crossVectors(e,s),R=i=>{const k=i/n,w=lerp(w0,w1,o.pw?k**o.pw:k)/2;return[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,c])=>[lerp(A[0],B[0],k)+(s.x*a+t.x*c)*w,lerp(A[1],B[1],k)+(s.y*a+t.y*c)*w,lerp(A[2],B[2],k)+(s.z*a+t.z*c)*w])},Q=Array.from({length:n+1},(_,i)=>R(i)),m=o.r||.055,d=o.d||.032;
  for(let k=0;k<4;k++)D.tube(Q.map(q=>q[k]),m,4);for(let i=0;i<n;i++)for(let k=0;k<4;k++){const j=(k+1)%4;D.tube((i+k)%2?[Q[i][k],Q[i+1][j]]:[Q[i][j],Q[i+1][k]],d,3);if(o.x)D.tube((i+k)%2?[Q[i][j],Q[i+1][k]]:[Q[i][k],Q[i+1][j]],d,3)}return D}
const ktWire=(D,a,b,sag=1.2,r=.022,n=8)=>D.tube(Array.from({length:n+1},(_,i)=>{const t=i/n;return[lerp(a[0],b[0],t),lerp(a[1],b[1],t)-sag*4*t*(1-t),lerp(a[2],b[2],t)]}),r,3);
// 礙子串：由上往下的傘裙
const ktIns=(D,x,y,z,h,r=.13)=>{D.c('#5e4035',.35).t(0);const P=[],n=Math.max(4,Math.round(h/.16));for(let i=0;i<n;i++){P.push([r*.42,i*h/n],[r,(i+.35)*h/n],[r*.42,(i+.8)*h/n])}return D.lathe(x,y,z,P,8)};
// 輸電塔：高 h、底寬 w，三層橫擔；回傳導線掛點（局部座標）
function ktPowerTower(D,u,v,ry,h=34,w=6){const c=Math.cos(ry),s=Math.sin(ry),X=(x,y,z)=>[u+x*c+z*s,y,v-x*s+z*c],o=[];D.c('#a9b0b1',.5).t(8,1);ktLattice(D,[u,.15,v],[u,h*.58,v],w,1.7,7,{r:.11,d:.05,x:1,pw:.85});ktLattice(D,[u,h*.58,v],[u,h*.95,v],1.7,1.0,8,{r:.08,d:.04});D.tube([[u,h*.95,v],[u,h,v]],.07,4);
  for(const[k,l]of[[.60,4.6],[.74,5.4],[.88,4.3]])for(const d of[-1,1]){const y=h*k,T_=X(d*l,y+.15,0);D.c('#a9b0b1',.5).t(8,1);for(const z of[-.7,.7]){D.tube([X(d*.7,y,z),T_],.06,4);D.tube([X(d*.7,y+1.5,z),T_],.045,4);for(let i=1;i<4;i++){const t=i/4;D.tube([X(d*lerp(.7,l,t),y,z*(1-t)),X(d*lerp(.7,l,t),y+1.5*(1-t),z*(1-t))],.03,3)}}ktIns(D,T_[0],y-1.75,T_[2],1.8);o.push([T_[0],y-1.75,T_[2]])}
  D.c('#b3afa6',.9).t(0);for(const a of[-1,1])for(const e of[-1,1]){const p=X(a*w/2,0,e*w/2);D.box(p[0],.1,p[2],1.1,.6,1.1)}ktTight(D,ktW2(u,v,ry,D.rect(0,0,w+.6,w+.6)),0,8);return o}
// 鋼構架：沿 u 由 u0 到 u1 共 n 跨，位置 v，柱高 h、橫梁高 y；每跨三相懸垂礙子
function ktGantry(D,u0,u1,v,n,h=11,y=8.6){const p=(u1-u0)/n,o=[];D.c('#98a1a2',.5).t(8,1);for(let i=0;i<=n;i++){const u=u0+i*p;ktLattice(D,[u,.15,v],[u,h,v],.95,.5,9,{r:.05,d:.028});D.tube([[u,h,v],[u,h+2.2,v]],.035,4);ktTight(D,D.rect(u,v,1,1),0,h);D.c('#aaa69d',.9).t(0).box(u,.1,v,1.3,.35,1.3);D.c('#98a1a2',.5).t(8,1)}
  ktLattice(D,[u0,y,v],[u1,y,v],.72,.72,n*9,{r:.045,d:.026});for(let i=0;i<n;i++)for(const k of[.24,.5,.76]){const u=u0+(i+k)*p;ktIns(D,u,y-1.75,v,1.4);o.push([u,y-1.75,v])}return o}
// 變壓器：本體、散熱片、油枕、套管與防火牆
function ktTrafo(b,D,u,v,ry){b.push(u,.15,v,ry);b.c('#a9a59b',.9).t(0).box(0,0,0,8.4,.3,6.2);b.c('#8b9698',.5).t(8,1.2).box(0,.3,0,5,3.0,2.5).box(0,3.3,0,5.2,.16,2.7);b.pop();D.push(u,.15,v,ry);D.c('#7f8a8c',.5).t(8,.4);for(const z of[-1,1])for(let i=0;i<12;i++)D.box(-2.3+i*.42,.7,z*1.95,.08,2.4,1.1);D.c('#8b9698',.45).t(8);D.push(-2.1,4.5,0,0);D.tube([[0,0,-1.3],[0,0,1.3]],.42,12);D.pop();D.box(-2.1,3.4,-.9,.14,.8,.14).box(-2.1,3.4,.9,.14,.8,.14);for(const x of[-.6,.7,2.0]){ktIns(D,x,3.46,.5,1.7,.2);ktIns(D,x,3.46,-.7,.9,.14)}D.pop();
  b.push(u,.15,v,ry);b.c('#b0aca2',.9).t(2,1.2);for(const x of[-4.6,4.6])b.box(x,0,0,.35,5,6.4);b.pop();ktTight(b,ktW2(u,v,ry,b.rect(0,0,9.6,6.6)),0,4)}
// 舊圍牆：水泥框架嵌紅磚、頂部蛇籠；gate=[邊,起,迄]（公尺）
function ktOldWall(b,D,P,o={}){const h=o.h||2.7;ktSides(P).forEach((s,si)=>{const n=Math.max(1,Math.round(s.l/3.6)),p=s.l/n,ry=-Math.atan2(s.d[1],s.d[0]),A=P[si],at=t=>[A[0]+s.d[0]*t,A[1]+s.d[1]*t],g=(o.gate||[]).filter(q=>q[0]===si);for(let i=0;i<n;i++){const t=(i+.5)*p;if(g.some(q=>t>q[1]&&t<q[2]))continue;const c=at(t);b.push(c[0],.05,c[1],ry);b.c(hash2(c[1],c[0])<.5?'#5f594f':'#686156',.97).t(17,1.1).box(0,0,0,p,h,.16);b.c('#524d45',.97).t(17,.9).box(-p/2,0,0,.34,h+.06,.36);b.box(0,0,0,p,.55,.26).box(0,h-.28,0,p,.3,.3);if(hash2(c[0],c[1])<.72){b.c('#4a2a22',.95).t(4,1);for(const z of[-.09,.09])b.box(0,.7,z,p*.74,h-1.25,.03)}b.pop()}
    if(!o.coil||o.coil.includes(si)){D.c('#9aa1a3',.4).t(0);let Q=[];const fl=()=>{if(Q.length>3)D.tube(Q,.014,3);Q=[]};for(let t=.3,k=0;t<s.l-.3;t+=.14,k++){if(g.some(q=>t>q[1]-p*.5&&t<q[2]+p*.5)){fl();continue}const c=at(t),a=k*TAU/7;Q.push([c[0]-s.d[1]*Math.cos(a)*.34,h+.42+Math.sin(a)*.34,c[1]+s.d[0]*Math.cos(a)*.34])}fl()}
    // 碰撞
    const seg=[];let c0=0;for(const q of g){seg.push([c0,q[1]]);c0=q[2]}seg.push([c0,s.l]);for(const[a,e]of seg)if(e-a>.5){const m=at((a+e)/2);ktTight(b,ktW2(m[0],m[1],ry,b.rect(0,0,e-a,.36)),0,h)}})}
function lmXizhiSub(){const L=XSB;L.open();const b=L.kb(),D=L.kb(),W=L.kb(),E=L.kb();for(const q of[[-62,-28.5,9.5,-22],[18.5,-28.5,74,-22],[-62,-22,-56,58],[8,-22,9.5,21.5],[18.5,-22,20,21.5],[68,-22,74,58],[-56,20,8,21.5],[20,20,68,21.5],[-56,27.5,9.5,58],[18.5,27.5,68,58],[9.5,54,18.5,58]])L.pave(b,L.rc(...q),'#71894c',20);/* 草地不鋪在碎石與道路底下，免得草葉長出來 */L.pave(b,L.rc(9.5,-28.5,18.5,-27.8),'#6f7170',0,1);
  const RD='#6f7170',gv='#98938a';L.pave(b,L.rc(-56,-22,8,20),gv,0,1,.158,.95);L.pave(b,L.rc(20,-22,68,20),gv,0,1,.158,.95);
  L.pave(b,L.rc(9.5,-27.8,18.5,54),RD,0,1,.162,.94);L.pave(b,L.rc(-56,21.5,68,27.5),RD,0,1,.160,.94);
  // 圍牆與大門：中興路側
  const Q=ktOff(L.P,-.45),S=ktSides(Q),gi=S.findIndex(s=>Math.abs(s.d[1])<.05&&s.l>130&&s.d[0]<0),gs=Q[gi][0]-18.6;ktOldWall(b,D,Q,{gate:[[gi,gs,gs+9.2]]});
  ktFace(b,14,-28,PI,b=>{for(const s of[-1,1]){b.c('#b9b4a8',.85).t(2,1).box(s*4.9,.1,0,.8,3.1,.8)}b.c('#5e7c6c',.5).t(23,.3);for(const s of[-1,1])b.box(s*2.25,.25,0,4.2,2.1,.08);b.c('#4a6356',.5).t(0);for(const s of[-1,1])for(const y of[.25,2.3])b.box(s*2.25,y,0,4.3,.1,.14);ltText(b,'xk_tpc',-8.3,1.75,.35,4.2,0,.3);ltText(b,'xk_dng',7.3,1.75,.35,1.1,0,.3)});ktTight(b,b.rect(14,-28,9,.3),0,2.4);
  // 兩大區鋼構架，長邊平行中興路；三相母線
  const yard=(u0,u1,n)=>{const G=[-18,-6,6,17].map(v=>ktGantry(E,u0,u1,v,n));W.c('#4c5355',.5).t(0);for(let r=0;r<3;r++)for(let i=0;i<G[r].length;i++)ktWire(W,G[r][i],G[r+1][i],.7);for(const r of[0,2])for(const k of[0,1,2]){const q=G[r].filter((_,i)=>i%3===k);for(let i=0;i<q.length-1;i++)ktWire(W,[q[i][0],q[i][1]+.2,q[i][2]+.9],[q[i+1][0],q[i+1][1]+.2,q[i+1][2]+.9],.3,.03)}
    // 斷路器、隔離開關座
    const p=(u1-u0)/n;for(let i=0;i<n;i++)for(const v of[-12,0,11.5])for(const k of[.24,.5,.76]){const u=u0+(i+k)*p;E.c('#98a1a2',.5).t(8).box(u,.15,v,.16,2.1,.16);E.c('#a7afb0',.45).box(u,2.2,v,.5,.5,1.5);for(const z of[-.55,.55])ktIns(E,u,2.7,v+z,1.3,.12);E.c('#4c5355',.5).t(0).tube([[u,4.0,v-.55],[u,4.0,v+.55]],.03,4)}for(let i=0;i<n;i++)for(const v of[-12,0,11.5])ktTight(E,E.rect(u0+(i+.5)*p,v,p*.62,1.8),0,4);return G};
  const GA=yard(-52,4,5),GB_=yard(25,65,4);
  for(const u of[-46,-34,-22,27,38])ktTrafo(b,D,u,32.5,0);
  // 控制室、綠色鐵皮屋、倉庫
  {const P=L.rc(46,31,67,47),h=9.6;xyW(b,'#b9b5a9',4.6,3.2,.5,.4).prism(P,.15,h,{cap:0});b.c('#96938a',.9).t(0).cap(P,h-.5);xyParapet(b,P,h-.1,.9,'#a7a399');xyPlant(b,56.5,39,8,5,h-.5,3);xyWall(b,P,0,h)}
  const shed=(u0,v0,u1,v1,h,c,rf)=>{const P=L.rc(u0,v0,u1,v1),m=(v0+v1)/2;xyV(b,c,.28,.55).prism(P,.15,h,{cap:0});b.c(rf,.5).t(23,.4);b.quad([u0-.4,h-.05,v1+.4],[u1+.4,h-.05,v1+.4],[u1+.4,h+1.7,m],[u0-.4,h+1.7,m]);b.quad([u1+.4,h-.05,v0-.4],[u0-.4,h-.05,v0-.4],[u0-.4,h+1.7,m],[u1+.4,h+1.7,m]);xyV(b,c,.28,.55);b.tri([u1,h,v1],[u1,h,v0],[u1,h+1.6,m]);b.tri([u0,h,v0],[u0,h,v1],[u0,h+1.6,m]);b.c('#4a5558',.4).t(0);for(let u=u0+2;u<u1-1;u+=4.4)b.box(u+1,h*.55,v1+.03,1.5,1.2,.06);b.box((u0+u1)/2,.15,v0-.03,3,3,.06);xyWall(b,P,0,h)};
  shed(-10,42,4,52,8.2,'#7f9479','#6f8569');shed(24,44,42,54,5.4,'#9aa09b','#7d8b8f');
  // 輸電塔與進線
  const P1=ktPowerTower(E,-47,48,PI/2,36,6.2),P2=ktPowerTower(E,-22,49,PI/2,31,5.6);W.c('#4c5355',.5).t(0);P1.forEach((p,i)=>ktWire(W,p,P2[i],1.3,.025,10));P2.forEach((p,i)=>{const g=GA[3][Math.min(GA[3].length-1,5+i)];ktWire(W,p,[g[0],g[1]+1.7,g[2]],1.0,.025,10)});P1.forEach((p,i)=>{const g=GA[3][i%3];ktWire(W,p,[g[0],g[1]+1.7,g[2]],1.0,.025,10)});
  // 樹與燈
  L.trees(-58,-25.6,6,-25.6,9,0,58,86);L.trees(23,-25.6,70,-25.6,9,0,58,86);L.trees(-58.6,-18,-58.6,40,8.5,0,70,96);L.trees(46,54,58,54,6,0,80,104);L.trees(71,-16,71,44,10,0,62,88);for(const[u,v]of[[7.6,-20],[7.6,18],[46,24.5-4.2],[-30,20.6]])ktLotLamp(D,u,v,0,9);
  b.done(1800);E.done(1100);W.done(700);D.done(420);ltDone(900)}
