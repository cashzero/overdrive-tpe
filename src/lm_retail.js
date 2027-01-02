// ───────── 內湖舊宗商圈四大賣場：好市多、大全聯（原大潤發二店）、IKEA、家樂福，含停車場、前庭、車道 ─────────
// 館體 1:1，平面量自正射影像、立面照 2025 年街景；各基地局部座標 u 朝舊宗路、v 朝南。元件都在 lm_lot.js
const LT_AR='"Arial Black",Arial,sans-serif';
ltDef('costco',1024,430,(g,w,h)=>{ltFit(g,'COSTCO',w/2,h*.36,w*.98,300,{col:'#d9202a',st:'italic',ff:LT_AR,ls:5});g.fillStyle='#1f5fae';for(let i=0;i<3;i++)g.fillRect(w*.03+i*14,h*(.70+i*.085),w*.24-i*14,h*.052);ltFit(g,'WHOLESALE',w*.635,h*.80,w*.68,128,{col:'#1f5fae',st:'italic',ff:LT_AR,ls:9})});
ltDef('receiving',384,150,(g,w,h)=>{ltFit(g,'收 貨 區',w/2,h*.26,w*.7,56,{col:'#c8261e'});ltFit(g,'RECEIVING',w/2,h*.72,w*.98,72,{col:'#c8261e',ff:LT_AR})});
ltDef('ikea',900,260,(g,w,h)=>ltFit(g,'IKEA',w/2,h*.54,w*.98,300,{col:'#ffda1a',ff:LT_AR,sk:'#ffda1a',lw:5,ls:12}));
ltDef('ikea_in',512,128,(g,w,h)=>{g.fillStyle='#0051ba';g.fillRect(0,0,w,h);ltFit(g,'入口  ENTRANCE',w/2,h*.52,w*.86,70,{col:'#ffda1a'})});
ltDef('rtmart',1024,300,(g,w,h)=>{g.fillStyle='#d5121f';g.fillRect(0,0,w,h);const c=h*.5,r=h*.34;g.fillStyle='#fff';g.beginPath();g.arc(h*.62,c,r,0,TAU);g.fill();g.strokeStyle='#d5121f';g.lineWidth=h*.055;g.lineCap='round';for(const s of[-1,1]){g.beginPath();g.moveTo(h*.62+s*h*.05,c+h*.20);g.lineTo(h*.62+s*h*.13,c-h*.10);g.lineTo(h*.62+s*h*.23,c+h*.14);g.stroke();g.fillStyle='#d5121f';g.beginPath();g.arc(h*.62+s*h*.13,c-h*.185,h*.04,0,TAU);g.fill()}ltFit(g,'大全聯',w*.655,h*.53,w*.60,230,{col:'#fff'})});
ltDef('carrefour',768,900,(g,w,h)=>{g.fillStyle='#d9dde0';g.fillRect(0,0,w,h);const X=w/2,Y=h*.33,s=w*.30;g.fillStyle='#e1251b';g.beginPath();g.moveTo(X-s*1.28,Y);g.lineTo(X-s*.18,Y-s*.86);g.quadraticCurveTo(X-s*.62,Y-s*.40,X-s*.62,Y);g.quadraticCurveTo(X-s*.62,Y+s*.40,X-s*.18,Y+s*.86);g.closePath();g.fill();g.fillStyle='#0a4d9c';g.beginPath();g.moveTo(X-s*.05,Y-s*.86);g.quadraticCurveTo(X+s*.42,Y-s*.92,X+s*.40,Y-s*.42);g.quadraticCurveTo(X+s*.02,Y-s*.52,X-s*.02,Y);g.quadraticCurveTo(X+s*.02,Y+s*.52,X+s*.40,Y+s*.42);g.quadraticCurveTo(X+s*.42,Y+s*.92,X-s*.05,Y+s*.86);g.quadraticCurveTo(X-s*.42,Y+s*.4,X-s*.42,Y);g.quadraticCurveTo(X-s*.42,Y-s*.4,X-s*.05,Y-s*.86);g.fill();g.beginPath();g.moveTo(X+s*1.22,Y);g.lineTo(X+s*.52,Y-s*.54);g.quadraticCurveTo(X+s*.80,Y-s*.2,X+s*.52,Y);g.quadraticCurveTo(X+s*.80,Y+s*.2,X+s*.52,Y+s*.54);g.closePath();g.fill();ltFit(g,'Carrefour',X,h*.70,w*.86,150,{col:'#0a4d9c',wt:800});ltFit(g,'家樂福',X,h*.87,w*.62,140,{col:'#0a4d9c'})});
ltDef('cf_own',512,512,(g,w,h)=>{g.fillStyle='#1c5ba6';g.fillRect(0,0,w,h);ltFit(g,'家樂福',w/2,h*.22,w*.7,92);ltFit(g,'自有品牌',w/2,h*.43,w*.86,100);g.fillStyle='#fff';for(let i=0;i<3;i++){g.beginPath();g.arc(w*(.22+.28*i),h*.72,w*.115,0,TAU);g.fill();g.fillStyle=['#e9a01c','#5fae4a','#d9483b'][i];g.beginPath();g.arc(w*(.22+.28*i),h*.72,w*.08,0,TAU);g.fill();g.fillStyle='#fff'}});
ltPlate('cf_e','家樂福 Carrefour','#eef1f3','#0a4d9c',{w:640,h:110,bar:'#e1251b'});
ltPlate('cf_in','入口  ENTRANCE','#17355e','#ffffff',{w:420,h:90});
for(const[k,t,bg,fg,o]of[['b_asics','asics','#23305e','#fff',{st:'italic'}],['b_nike','NIKE','#e9e9e7','#e0531f',{st:'italic',ff:LT_AR}],['b_sk','SKECHERS','#e4e7ea','#1b3f86',{st:'italic',ff:LT_AR}],['b_levi',"Levi's",'#2a2a2c','#e4231f',{ff:LT_AR}],['b_tim','Timberland','#1f2022','#f0f0ec',{ff:'Georgia,serif'}],['b_adi','adidas','#3c4046','#fff',{ff:LT_AR}],['b_zx','爭鮮 SUSHI EXPRESS','#2c2f36','#e8e3d6',{}],['b_lzg','老子鍋','#3a3034','#efe6da',{}],['b_gio','GIORDANO','#24313f','#fff',{}],['b_out','OUTLET','#1f2226','#fff',{ff:LT_AR}],['b_muji','MUJI 無印良品','#7c1f2a','#fff',{}],['b_sushi','壽司郎 SUSHIRO','#f1efe9','#b3202a',{}]])ltPlate(k,t,bg,fg,{w:384,h:150,...o});
ltPlate('b_nk2','NIKE','#25282c','#fff',{w:384,h:150,st:'italic',ff:LT_AR});ltPlate('b_ad2','adidas','#25282c','#fff',{w:384,h:150,ff:LT_AR});
ltDef('p_sign',160,400,(g,w,h)=>{g.fillStyle='#1b57a5';g.fillRect(0,0,w,h);ltFit(g,'P',w/2,h*.20,w*.8,150,{ff:LT_AR});ltFit(g,'停',w/2,h*.45,w*.7,84);ltFit(g,'車',w/2,h*.65,w*.7,84);ltFit(g,'場',w/2,h*.85,w*.7,84)});
ltDef('p_rate',256,300,(g,w,h)=>{g.fillStyle='#f3c51c';g.fillRect(0,0,w,h);g.fillStyle='#1c1e20';g.fillRect(8,8,w-16,h*.30);ltFit(g,'停車場',w/2,h*.18,w*.8,62,{col:'#f3c51c'});ltFit(g,'購物折抵',w/2,h*.48,w*.84,50,{col:'#1c1e20'});ltFit(g,'限高 2.1M',w/2,h*.68,w*.84,50,{col:'#c8261e'});ltFit(g,'24H',w/2,h*.87,w*.6,54,{col:'#1c1e20',ff:LT_AR})});
ltPlate('p_out','出口 EXIT ↑','#1f7a45','#fff',{w:320,h:90});ltPlate('p_in','入口 ENTER ↑','#1b57a5','#fff',{w:320,h:90});
ltPlate('p_scoot','機車停車場','#1b57a5','#fff',{w:384,h:90});

const RT_ASP='#4c4f51',RT_WALK='#a9a59b',RT_CONC='#8f8d86';
// 收尾：主體遠看也在、細部近看才畫
const rtDone=(b,D,G)=>{b.done(1500);D.done(330);if(G)G.done(420)};
// 直條鋼板大牆（上緣色帶、下段石砌腰牆）
function rtShell(b,P,H,o){const{col,rib=.42,band,by,bh,base,hb=3.0,cop='#c9cdce'}=o;b.c(col,.55).t(23,rib).prism(P,0,H,{cap:0});b.c(o.roof||'#a7a7a2',.9).t(0).cap(ktOff(P,-.1),H-.55);const I=ktOff(P,-.28);b.c(cop,.5).t(0).prism(P,H,H+.1,{cap:0});b.prism(I.slice().reverse(),H-.55,H+.1,{cap:0});for(let i=0;i<P.length;i++){const j=(i+1)%P.length;b.quad([P[i][0],H+.1,P[i][1]],[P[j][0],H+.1,P[j][1]],[I[j][0],H+.1,I[j][1]],[I[i][0],H+.1,I[i][1]])}if(band)b.c(band,.42).t(0).prism(ktOff(P,.07),by,by+bh,{bot:1});if(base)b.c(base,.85).t(17,.42).prism(ktOff(P,.10),0,hb);return b}

// 收貨碼頭：紅色雨遮、捲門、緩衝墊與防撞柱（w 寬、n 門數）
const rtDock=(b,w,n,RD)=>{b.c(RD,.42).t(0).box(0,4.9,1.4,w,.6,2.8,0,{bot:1});b.c('#6f7476',.7).t(0).box(0,.15,.25,w-.6,1.15,.5);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*4.1;b.c('#9aa1a3',.45).t(8,.6).box(x,1.3,.06,2.9,3.1,.10);b.c('#1c1e1f',.9).t(0).box(x-1.62,1.2,.42,.34,3.3,.5).box(x+1.62,1.2,.42,.34,3.3,.5).box(x,4.4,.42,3.6,.36,.5);b.c('#e2b622',.6).box(x-1.0,.2,.56,.22,.75,.16).box(x+1.0,.2,.56,.22,.75,.16)}};

// ── 1. 好市多內湖店（舊宗路一段 268 號）
const LCO=new KLot(1697,-1426.8,31.2,[[-40,-90.9],[-40,-44],[-62,-44],[-62,71.9],[-34.9,71.2],[20.6,68.5],[21.2,70.6],[27.6,70.4],[29.15,69.8],[30.5,68.3],[30.9,58.5],[32.6,-5.3],[32.7,-21],[32.6,-36.8],[30.85,-90.9]],{seed:31});
function lmCostco(){const L=LCO;L.open();const b=L.kb(),D=L.kb(),H=15.2,WH='#e3e4e0',RD='#c9202b';
  L.pave(b,L.P,RT_ASP);
  const P=[[-36,50],[29,50],[29,-26],[24.5,-30],[-36,-30]];rtShell(b,P,H,{col:WH,band:RD,by:10.1,bh:.62,base:'#98968f',hb:3.0});ktTight(b,P,0,H);
  const A=[[-48,45],[-35.9,45],[-35.9,21],[-48,21]];rtShell(b,A,H-1.2,{col:WH,band:RD,by:10.1,bh:.62});ktTight(b,A,0,H-1.2);
  const N=[[-37,-29.9],[-12,-29.9],[-12,-42],[-37,-42]];rtShell(b,N,H,{col:WH,band:RD,by:10.1,bh:.62,base:'#98968f',hb:3.0});ktTight(b,N,0,H);
  // 東面（舊宗路）：大招牌、紅雨遮、橫長暗色窗帶
  ktFace(b,29,10,PI/2,b=>{ltSolid(b,'costco',27,11.7,.12,19,0,.9,.2);b.c(RD,.42).t(0).box(17,4.5,1.0,40,.75,2.0,0,{bot:1});ktStrip(b,17,3.1,38,1.25,19,{fr:'#5d6466'});b.c('#6e7678',.45).t(8,.7);for(const x of[-28,-19])b.box(x,0,.12,4.2,3.6,.12)});
  // 北面與西北角：招牌、紅雨遮、高窗、入口
  ktFace(b,-24.5,-42,PI,b=>{ltSolid(b,'costco',0,11.6,.12,15,0,.9,.2);b.c(RD,.42).t(0).box(0,4.3,1.5,25.2,.85,3.0,0,{bot:1});b.c('#fff0d2').t(7,1.1).box(0,4.24,1.5,23,.05,2.2,0,{bot:1});b.c('#23333a',.1).t(14,.35).box(-3,.15,.10,13,3.7,.12);b.c('#b9bfc1',.4).t(0);for(let i=0;i<8;i++)b.box(-9.5+i*1.86,.15,.18,.09,3.7,.08);b.c('#e9eae7',.6).t(0);for(const x of[-10.8,4.6])b.box(x,.15,.09,1.6,3.2,.10)});
  ktFace(b,6.5,-30,PI,b=>{b.c(RD,.42).t(0).box(0,4.5,.8,34,.7,1.6,0,{bot:1});for(const x of[-11,-3,5,13])ktStrip(b,x,6.6,5.4,1.5,4);ltSolid(b,'costco',-6,12.4,.12,11,0,.9,.3)});
  ktFace(b,-37,-36,-PI/2,b=>{ltSolid(b,'costco',0,11.8,.12,10.2,0,.9,.2);for(const x of[-3.6,-1.2,1.2,3.6])ktStrip(b,x,4.6,1.1,1.7,1)});
  // 西面：空調排、直立窗
  ktFace(b,-36,-2,-PI/2,b=>{for(let i=0;i<9;i++)ktStrip(b,-19+i*4.4,6.7,2.6,1.5,2);b.c('#8b8f8d',.6).t(8,.8).box(0,.15,1.6,34,.5,2.2);for(let i=0;i<14;i++){const x=-15.6+i*2.4;b.c('#c5c9c7',.5).t(8,.7).box(x,.65,1.6,1.9,1.9,1.7);b.c('#2a2e30',.8).t(0).lathe(x,2.56,1.6,[[.68,0],[.68,.06],[0,.07]],10)}});ktTight(b,b.rect(-37.7,-2,2.6,34),0,2.7);
  // 屋頂：採光板與空調箱
  b.c('#c3c4bf',.7).t(0);for(let i=0;i<6;i++)for(let j=0;j<8;j++)b.box(-29+i*10,H-.55,-23+j*9.4,1.5,.35,2.6);b.c('#b3b7b6',.5).t(8,.9);for(const[x,z]of[[-24,-14],[-6,-2],[12,12],[-18,26],[8,34],[20,-8]])b.box(x,H-.55,z,4.4,1.9,2.6);
  // 投射燈
  D.c('#8a9092',.4).t(8);for(const[x,z,nx,nz,l]of[[29,-24,1,0,66],[-34,-42.0,0,-1,0],[-30,-42,0,-1,0],[-22,-42,0,-1,0],[-16,-42,0,-1,0]]){const n=l?10:1;for(let i=0;i<n;i++){const X=x,Z=z+(l?i*5.2:0),y=H;D.tube([[X,y,Z],[X+nx*.9,y+1.3,Z+nz*.9],[X+nx*2.1,y+1.0,Z+nz*2.1]],.045,5);D.box(X+nx*2.2,y+.82,Z+nz*2.2,.42,.2,.42)}}
  // 收貨碼頭（南面、西南附屬棟）
  const dock=(b,w,n)=>rtDock(b,w,n,RD);
  ktFace(b,-42,45,0,b=>{dock(b,11.4,2);ltText(b,'receiving',0,6.7,.1,4.6,0,.7)});
  ktFace(b,-23,50,0,b=>{dock(b,18,4);ltText(b,'receiving',0,6.7,.1,4.6,0,.7);for(const x of[14,21,28])ktStrip(b,x,6.6,1.2,1.5,1)});
  // 卸貨場
  L.pave(b,L.rc(-61,45.2,-13,69.8),RT_CONC,2,3.2,.156,.92);for(let i=0;i<5;i++)L.ln(-31.2+i*4.1,51.6,-31.2+i*4.1,62,.12,1);for(let i=0;i<3;i++)L.ln(-46.1+i*4.1,46.6,-46.1+i*4.1,57,.12,1);
  for(const[u,v]of[[-29.2,55.2],[-21,55.2],[-44,50.2]])L.row(u,v,1,{ty:6,f:1,car:3,p:0,d:PI});
  L.gate(b,'S',-30,15,70.9,74.4);
  // 東南角草坪與圓形磚廣場
  {const C=[17,60.2],R=7.4;
   L.island(b,[[-11,68.2],[8.5,67.4],...Array.from({length:9},(_,i)=>{const a=lerp(2.45,3.83,i/8);return[C[0]+Math.cos(a)*(R+.6),C[1]+Math.sin(a)*(R+.6)]}),[9.4,54.0],[-11,54.0]]);
   L.pave(b,L.rc(9,51.2,30.6,68.2),RT_WALK,2,1.0,.157);b.c('#9a5d49',.9).t(4).lathe(C[0],.158,C[1],[[R,0],[R,.02],[0,.02]],40);b.c('#c4b79f',.85).t(0);for(const r of[R-.2,4.6,2.0])b.lathe(C[0],.18,C[1],[[r,0],[r-.35,.012]],40);b.c('#b1ada3',.85).t(2,.8);for(let i=0;i<7;i++){const a=.5+i*.42+PI;b.box(C[0]+Math.cos(a)*(R-1.2),.17,C[1]+Math.sin(a)*(R-1.2),1.6,.42,.5,-a+PI/2)}
   L.hedge([[-9.8,67.1],[7.2,66.3]],.9,.8,0,.25);L.flower([[-10,55],[8,55]],2,{y:.28});L.trees(-9,63.5,7,63,6.4,0);L.tree(17,60.2,0,120)}
  // 東側人行鋪面與綠籬
  L.pave(b,L.rc(29.1,-29,32.6,51),RT_WALK,2,1.0,.157);L.hedge([[29.95,-24],[29.95,48]],.8,.7,0);
  // 北側：前庭、推車、機車、車格
  L.pave(b,L.rc(-13.5,-35.4,29,-30.05),RT_WALK,2,1.0,.157);L.pave(b,L.rc(-37,-44,-11.5,-42.05),RT_WALK,2,1.0,.157);L.hedge([[-3,-34.7],[26,-34.7]],.9,.8,0);L.trees(-2,-34.1,27,-34.1,5.6,0,58,68);ktCarts(D,-9,-32.6,PI/2,12);ktCarts(D,-9,-31.4,PI/2,12);
  L.row(-3,-38.2,12,{f:.9});L.ln(-3,-35.7,27,-35.7);
  for(const u of[-31.4,-15.4,.6,16.6])for(const e of[0,5]){L.row(u+e,-85.5,11,{d:PI/2,f:.85,no:[0,5,10]})}
  for(const u of[-28.9,-12.9,3.1,19.1]){L.ln(u,-83,u,-60.5);for(const i of[0,5,10]){const v=-84.25+i*2.5;L.island(b,L.rc(u-4.6,v-1.1,u+4.6,v+1.1));if(i===5)ktLotLamp(D,u,v,PI/2);else L.tree(u,v,0,100);for(const s of[-1,1])L.flower([[u+s*1.5,v],[u+s*4,v]],7,{y:.28,h:.5})}}
  for(const u of[-37,-20.9,-4.9,11.1,27.4]){L.arrow(u,-66,-PI/2);L.arrow(u,-79,-PI/2)}for(const v of[-88.2,-50.6,-45.6])for(const u of[8,-24])L.arrow(u,v,v<-60?PI:v<-48?0:PI);L.dash(-39,-48.1,22,-48.1,.12,1);
  L.gate(b,'E',-48,8.4,32.3,35.8);ktBooth(b,D,25.6,-48.1,PI/2);ktPylon(b,31.2,-41.6,PI/2,'p_sign',1.1,2.8,{y0:2.2,bg:'#1b57a5'});ktPylon(b,31.2,-55.2,PI/2,'p_rate',1.3,1.5,{y0:1.2});
  L.hedge([[30.0,-88],[30.0,-55.5]],.9,.8,0);L.hedge([[-9,-90.2],[8,-90.2]],.7,.7,0);L.hedge([[-39.2,-89],[-39.2,-52.5]],.8,.75,0);L.zebra(-6,-46.6,PI/2,4.4,3);
  // 西側巷道：員工車格、機車、行道樹
  L.row(-59.2,-26,18,{d:PI/2,f:.8});L.ln(-61.7,-26,-61.7,19);L.scoot(-60,-41.4,24,{});L.scoot(-60,-37.4,24,{});L.pave(b,L.rc(-61.5,-43.6,-38.6,-35),'#a8916f',2,1.0,.157);
  L.pave(b,L.rc(-46.5,-34,-39.3,20),'#7d8a5a',20,1,.157);L.hedge([[-46.2,-33.4],[-46.2,19]],.9,.75,0);L.trees(-43,-32,-43,19,7.2,0);L.arrow(-51.5,-10,PI/2);L.arrow(-51.5,8,PI/2);L.zebra(-51.5,-29.6,PI/2,3.2,3);
  rtDone(b,D)}

// ── 2. 大全聯內湖店（原大潤發內湖二店，舊宗路一段 188 號）
const LRT=new KLot(1731.2,-1275.5,33.1,[[-95,44],[-15,44],[-15,77.5],[13.4,83.5],[27,86.1],[27,44],[58,44],[58,32],[81.3,32],[81.2,-21.2],[81.7,-56],[81.2,-57.6],[80.4,-58.4],[79,-59.2],[17,-58.2],[-13,-58.4],[-43.5,-59.8],[-85.4,-62.8],[-95,-63.9]],{seed:47});
function lmRtmart(){const L=LRT;L.open();const b=L.kb(),D=L.kb(),H=21.6,W='#dfdeda',GL='#56736c';
  L.pave(b,L.P,RT_ASP);
  const P=[[-90,35],[1,35],[1,-54],[-90,-54]];ktTight(b,P,0,H);
  // 主體：淺色大板牆、停車屋頂
  b.c(W,.72).t(25,4.4).prism(P,0,H,{cap:0});const Rf=H-1.15,I=ktOff(P,-.35);b.c('#77787a',.92).t(0).cap(I,Rf);b.c(W,.7).t(0).prism(I.slice().reverse(),Rf,H,{cap:0});for(let i=0;i<4;i++){const j=(i+1)%4;b.quad([P[i][0],H,P[i][1]],[P[j][0],H,P[j][1]],[I[j][0],H,I[j][1]],[I[i][0],H,I[i][1]])}b.c('#a8a49b',.8).t(2,1.4).prism(ktOff(P,.12),0,1.5);
  // 屋頂車格（四組背對背＋外圈）
  {const y=Rf+.03,q=(u0,v0,u1,v1,c='#d9dad6')=>b.c(c,.8).t(0).quad([u0,y,v1],[u1,y,v1],[u1,y,v0],[u0,y,v0]);const st=(u0,u1,v,l=5)=>{for(let u=u0;u<=u1+.01;u+=2.5)q(u-.06,v-l/2,u+.06,v+l/2)};for(const v of[-36,-19.5,-3,13.5]){st(-76,-14,v-2.5);st(-76,-14,v+2.5);q(-76,v-.06,-14,v+.06)}st(-84,-6,-50.4);q(-84,-47.9,-6,-47.8);st(-84,-24,31.2);
   for(let v=-44;v<=20;v+=2.5)q(-89.2,v-.06,-84.2,v+.06);for(const v of[-44,-27.7,-11.2,5.3,22])for(const u of[-68,-44,-20]){const s=v%2?1:-1;q(u-1.4,v-.09,u+1.0,v+.09);b.c('#d9dad6',.8).tri([u+s*2.2,y,v],[u+s*.8,y,v-(-s)*.5],[u+s*.8,y,v+(-s)*.5])}
   b.c('#c9c8c2',.75).t(2,1.6).box(-71,Rf,27.4,32,3.4,6.6).box(-10,Rf,-43,9,4.2,7);b.c('#8f9492',.6).t(8,.8);for(let i=0;i<5;i++)b.box(-82+i*5.4,Rf+3.4,27.4,3.2,1.5,3.4);D.c('#9fa5a6',.4).t(8);for(const v of[-27.7,-11.2,5.3])for(const u of[-62,-32]){D.cyl(u,Rf,v,.08,.06,4.6,6);D.box(u,Rf+4.5,v,1.6,.1,.3)}}
  // 北面（新湖三路）：橫長高窗、整排遮棚、側門、看板
  ktFace(b,-44.5,-54,PI,b=>{for(let i=0;i<7;i++)ktStrip(b,-33+i*11,17.2,7.6,1.3,5,{fr:'#c4c6c3'});for(let i=0;i<5;i++)ktStrip(b,-28+i*14,11.4,3.0,1.2,2,{fr:'#c4c6c3'});b.c('#8a8f90',.5).t(8,.6);for(const x of[-34,-14,6,22])b.box(x,.15,.06,4.6,3.3,.1);b.c('#b9bcb9',.6).t(0);for(const x of[-34,-14,6,22])ktCanopy(b,x,3.7,0,6,1.5,'#7b8082',.18);ltText(b,'rtmart',-37,14.4,.14,13,0,.9);b.c('#b6b7b3',.7).t(0);for(let x=-44;x<45;x+=8.8)b.box(x,1.5,.05,.12,H-1.6,.06)});
  // 南面：出口指標藍帶、通風窗
  ktFace(b,-44.5,35,0,b=>{for(let i=0;i<6;i++)ktStrip(b,-37+i*13,12.6,5.4,1.1,4,{fr:'#c4c6c3'});b.c('#20406e',.5).t(0).box(24,3.6,.08,26,1.2,.10);ltText(b,'p_out',15,4.2,.15,3.6,0,.6,1.0);ltText(b,'p_out',30,4.2,.15,3.6,0,.6,1.0);b.c('#8a8f90',.5).t(8,.6);for(const x of[-34,-24,-14])b.box(x,.15,.06,4.6,4.0,.1)});
  ktFace(b,-90,-9,-PI/2,b=>{for(const[x,k]of[[-30,'b_muji'],[-14,'b_out'],[4,'b_sushi']])ltText(b,k,x,8.4,.1,11,0,.8);b.c('#c9c7c1',.8).t(2,1.4).box(0,.15,.1,84,1.2,.1)});
  // 東面：青綠玻璃帷幕、上方招牌帶
  const A=[[1,-33],[8,-33],[8,-54],[1,-54]];b.c(GL,.12).t(1,4.4).prism(A,.15,16.2,{cap:0});b.c('#c8302f',.45).t(0).prism(ktOff(A,.25),16.2,17.0,{bot:1});b.c('#d0d1cd',.6).t(8,1).prism(A,17.0,22.6);ktTight(b,A,0,22.6);b.c('#d8dedc',.4).t(0);for(let y=4.55;y<16;y+=4.4)b.prism(ktOff(A,.10),y,y+.32,{bot:1});
  ktFace(b,8.02,-43.5,PI/2,b=>{ltText(b,'rtmart',0,19.8,.12,18.2,0,1,5.3);ltText(b,'b_nike',-6.6,14.2,.16,5,0,.8);ltText(b,'b_adi',0,14.2,.16,5,0,.8);ltText(b,'b_muji',6.6,14.2,.16,5,0,.8);b.c('#1d2b30',.12).t(14,.35).box(0,.15,.12,17,3.4,.1);ktCanopy(b,0,3.7,0,19,3.0,'#c8302f',.45)});
  ktFace(b,4.5,-54,PI,b=>{ltText(b,'rtmart',0,19.8,.12,6.8,0,1,2.0);ltText(b,'b_adi',0,14.2,.16,5,0,.8)});
  // 東側採光中庭：整片玻璃帷幕立面，頂為青綠採光罩
  b.c(GL,.10).t(1,4.4).box(1.35,3.9,-9.5,.7,15.6,35);b.c('#1e2c31',.12).t(14,.3).box(1.3,.15,-9.5,.5,3.7,35);b.c('#d8dedc',.4).t(0);for(const z of[-27,8])b.box(1.4,.15,z,1.1,19.6,.6);b.box(1.4,19.4,-9.5,1.1,.5,35.6);for(let i=1;i<8;i++)b.box(1.72,3.9,-27+i*4.4,.16,15.5,.10);b.c('#6fb7a8',.18).t(1,1.6).prism(b.rect(-5,-9.5,11,33),Rf,Rf+.9,{top:b.rect(-5,-9.5,10,32)});
  ktFace(b,1.7,-9.5,PI/2,b=>{ktCanopy(b,0,4.0,0,35,3.6,'#c8302f',.5);b.c('#2b2f33',.6).t(0).box(0,17.3,.12,35.2,4.5,.5);for(const[x,k]of[[-11.6,'b_nk2'],[0,'b_ad2'],[11.6,'b_muji']])ltText(b,k,x,19.5,.40,11.2,0,.9,4.0);ltText(b,'rtmart',0,5.2,3.72,5.4,0,1,1.0)});
  // 螺旋車道與接屋頂的橋
  ktHelix(b,D,18.6,21.2,{r0:7.6,r1:14.4,p:3.72,n:5.25,a0:-PI/2,dir:1,y:.15});
  {b.c('#71894c',.9).t(20);for(let i=0;i<22;i++){const a=.35+i*.17,c=a+.17,p=(a,r)=>[18.6+Math.sin(a)*r,.162,21.2+Math.cos(a)*r];b.quad(p(a,16.6),p(c,16.6),p(c,14.9),p(a,14.9))}b.cap(ngon(20,7.2).map(q=>[q[0]+18.6,q[1]+21.2]),.17);L.tree(18.6,21.2,0,84)}
  {const y=Rf,z0=21.2+7.6,z1=21.2+14.4;b.c('#97928a',.9).t(0).prism([[.8,z1],[18.6,z1],[18.6,z0],[.8,z0]],y-.6,y,{bot:1});b.box(9.7,y,z1-.12,17.8,1.05,.22).box(9.7,y,z0+.12,17.8,1.05,.22);b.box(3.4,.1,z1-.7,.7,y-.6,.7)}
  // 前庭鋪面、木階、植栽
  L.pave(b,L.rc(1.2,-58.2,13.4,5.8),RT_WALK,2,1.0,.157);b.c('#9a6f48',.8).t(0).box(10.6,.15,-43.5,1.6,.18,17).box(9.9,.33,-43.5,1.4,.18,17).box(9.2,.51,-43.5,1.2,.18,17);for(const v of[-24,-14,-4]){L.island(b,L.rc(9.6,v-3.4,12.8,v+3.4));L.flower([[10.4,v-3],[10.4,v+3]],2,{y:.28});L.flower([[11.6,v-3],[11.6,v+3]],11,{y:.28,h:.7});L.tree(11.2,v,0,74)}
  ktCarts(D,5.6,-29.5,0,12);ktCarts(D,6.6,-29.5,0,12);
  // 機車停車區（北側四排）
  L.pave(b,L.rc(25.6,-57.4,75.4,-37.6),'#a3a097',2,.9,.157);for(const v of[-55.4,-50.6,-45.6,-40.4])L.scoot(27,v,54,{});ktPylon(b,25.0,-47.6,PI/2,'p_scoot',2.6,.7,{y0:2.4,bg:'#1b57a5'});L.zebra(50,-36.4,0,46,1.2);
  // 汽車格
  L.row(27,-32.6,18,{f:.86});L.ln(27,-35.1,72,-35.1);
  for(const v of[-21.6,-5.6,10.4]){const w0=v>5?36:27,n=v>5?14:18,no=v>5?[0,5,13]:[0,5,11,17];for(const e of[0,5])L.row(w0,v+e,n,{f:.84,no});L.ln(w0+2.5,v+2.5,w0+n*2.5-2.5,v+2.5);for(const i of no){const u=w0+i*2.5+1.25;L.island(b,L.rc(u-1.1,v-2.2,u+1.1,v+7.2));if(i===no[1])ktLotLamp(D,u,v+2.5,0);else L.tree(u,v+2.5,i%2?0:3,104);for(const s of[-1,1])L.flower([[u,v+2.5+s*1.4],[u,v+2.5+s*4]],i%2?6:7,{y:.28,h:.55})}}
  L.row(38,26.8,15,{f:.8});L.ln(38,29.3,75.5,29.3);
  for(const v of[-27.1,-11.1,4.9,20.9]){L.arrow(40,v,v>-20&&v<0||v>10?PI:0);L.arrow(64,v,v>-20&&v<0||v>10?PI:0)}for(const v of[-47,-18,-4]){L.arrow(17.4,v,PI/2);L.arrow(21.9,v,-PI/2)}
  L.dash(19.6,-57,19.6,4,.12,1);
  L.gate(b,'N',19.6,9,-58.2,-61.7);ktBooth(b,D,19.6,-51,0);ktPylon(b,14.6,-56.6,0,'p_sign',1.1,2.8,{y0:2.2,bg:'#1b57a5'});
  // 南側出口巷：接新湖二路
  L.arrow(20.2,60,PI/2);L.arrow(24.4,60,-PI/2);L.arrow(20.2,75,PI/2);L.dash(22.3,46,22.3,84,.12,1);L.gate(b,'S',22,8.4,85.2,88.7);ktBooth(b,D,22.3,50.5,0,{col:'#c8352c'});ktPylon(b,16.6,48.2,0,'p_rate',1.4,1.6,{y0:1.0});
  L.row(1,49.5,12,{d:PI/2,f:.7});L.ln(-1.5,49.5,-1.5,79.5);L.island(b,[[-14.6,77.0],[-3.4,79.4],[-3.4,44.8],[-14.6,44.8]]);L.trees(-9,47,-9,76,7,0);L.hedge([[-13.6,46],[-13.6,75.6]],.9,.8,0,.25);L.arrow(9.5,62,PI/2);
  // 南側服務巷
  L.arrow(-20,40,PI);L.arrow(-60,40,PI);L.dash(-88,39.7,-4,39.7,.12,1);
  // 舊宗路側綠帶、公共自行車
  L.island(b,[[76.2,31.4],[80.9,31.4],[80.8,-21],[81.1,-55],[76.2,-55]]);L.hedge([[77.2,-53.6],[77.2,30]],1,.85,0,.25);L.trees(79.2,-52,79.2,30,9.5,0,80,100);L.flower([[80.2,-54],[80.2,30]],7,{y:.28,h:.5,p:.8});
  ktBikes(D,70.6,-57.0,PI,12);for(const u of[60,66])L.ball(u,30.8,.6,0);L.hedge([[36,31.2],[57,31.2]],.9,.8,0);
  
  rtDone(b,D)}

// ── 3. IKEA 宜家家居內湖店（舊宗路一段 128 號）
const LIK=new KLot(1873,-1129.6,33.15,[[-33,-92],[-33,23],[-46,23],[-46,57.4],[-25.5,61.6],[11.3,68.5],[33,72.2],[36.1,72.6],[36.5,74.9],[39.5,75.3],[41.5,74.9],[43.2,72.9],[42.75,-78.9],[41.9,-81],[40,-82.2],[33.7,-83.1],[33,-81],[12.8,-84.4],[-25.5,-92]],{seed:59});
function lmIkea(){const L=LIK;L.open();const b=L.kb(),D=L.kb(),H=18.4,BL='#0a4fae',GY='#c6cbcd',YE='#f7c61a';
  L.pave(b,L.P,RT_ASP);
  const P=[[-28,28],[38,28],[38,-66],[-28,-66]];rtShell(b,P,H,{col:GY,rib:.6,base:'#9ea2a2',hb:1.1,cop:'#0a4fae',roof:'#c3c3bd'});ktTight(b,P,0,H);b.c(BL,.45).t(23,.42).prism(ktOff(P,.14),H-2.6,H+.2,{bot:1,cap:0});
  // 北端藍盒與屋頂立體字
  const Q=[[3,-60],[38.2,-60],[38.2,-75],[3,-75]],HB=22;b.c(BL,.42).t(23,.42).prism(Q,0,HB,{cap:0});b.c('#2a5ea8',.7).t(0).cap(Q,HB-.3);ktTight(b,[[3,-66],[38.2,-66],[38.2,-75],[3,-75]],0,HB);
  ktFace(b,20.6,-75,PI,b=>{ltSolid(b,'ikea',-4,18.2,.12,17,0,1,.45);b.c('#6e7678',.5).t(8,.6).box(9,.15,.06,5,3.6,.1)});ktFace(b,38.2,-67.5,PI/2,b=>ltSolid(b,'ikea',0,18.2,.12,12,0,1,.45));ktFace(b,3,-67.5,-PI/2,b=>ltSolid(b,'ikea',0,18.2,.12,11,0,1,.45));
  // 東南角屋頂立體字
  {const y=H+.2;b.c('#7d8589',.4).t(8);for(const x of[24,28,32,36])b.box(x,y,25.6,.16,4.0,.16).tube([[x,y+3.6,25.6],[x,y,23.2]],.06,5);b.box(30,y+.5,25.6,13,.12,.12).box(30,y+3.6,25.6,13,.12,.12);ltSolid(b,'ikea',30,y+2.4,25.8,13.4,0,1,.4);ltText(b,'ikea',30,y+2.4,25.4,13.4,PI,1)}
  // 東面：方格玻璃帷幕（下緣內收的斜帶）、黃色入口框、橫窗
  ktFace(b,38,4,PI/2,b=>{b.c('#5f7f92',.10).t(1,2.6).box(0,3.6,.35,46,10.6,.7);b.c('#e4e8ea',.4).t(0);for(let x=-23;x<=23.1;x+=2.3)b.box(x,3.6,.74,.10,10.6,.10);for(let y=3.6;y<14.4;y+=2.12)b.box(0,y,.74,46,.10,.10);b.c('#22323a',.12).t(14,.35).box(0,.15,.12,46,3.4,.12);
    b.c(YE,.42).t(0).box(-9,4.0,2.2,20,.7,3.6,0,{bot:1}).box(-18.6,.15,3.6,.8,3.9,.8).box(.6,.15,3.6,.8,3.9,.8);b.c('#fff2d2').t(7,1.1).box(-9,3.94,2.2,18,.05,2.8,0,{bot:1});for(let i=0;i<4;i++)ktStrip(b,30+i*9,8.2,6.4,1.3,4,{fr:'#e3e6e7'});for(let i=0;i<4;i++)ktStrip(b,30+i*9,12.6,6.4,1.3,4,{fr:'#e3e6e7'})});
  // 北翼（藍盒西側）：白柱架空、藍色遮棚
  ktFace(b,-12.5,-66,PI,b=>{b.c('#2a3034',.8).t(0).box(0,.15,.08,29,4.3,.1);b.c('#eceeed',.5).t(0);for(let i=0;i<6;i++)b.box(-14+i*5.6,.15,.5,.8,4.6,.8);ktCanopy(b,0,4.6,0,30,1.8,BL,.7);for(let i=0;i<4;i++)for(const y of[8.2,12.4])ktStrip(b,-10.5+i*7,y,5.2,1.3,3,{fr:'#e3e6e7'})});
  ktFace(b,-28,-19,-PI/2,b=>{for(let i=0;i<7;i++)for(const y of[8.2,12.4])ktStrip(b,-36+i*12,y,5.6,1.3,4,{fr:'#e3e6e7'});b.c('#8f979a',.5).t(8,.6);for(let i=0;i<5;i++)b.box(-30+i*13,.15,.06,4.6,4.0,.1)});
  // 南面：黃色入口、藍色遮棚、橫窗
  ktFace(b,5,28,0,b=>{for(let i=0;i<7;i++)for(const y of[8.0,12.2])ktStrip(b,-28+i*9.2,y,6.4,1.3,4,{fr:'#e3e6e7'});b.c('#1f2f37',.12).t(14,.4).box(14,.15,.12,15,4.4,.12);b.c(YE,.42).t(0).box(14,4.6,2.4,17.4,1.5,4.8,0,{bot:1}).box(5.7,.15,4.3,.8,4.5,.8).box(22.3,.15,4.3,.8,4.5,.8);b.c('#fff2d2').t(7,1.1).box(14,4.55,2.4,15,.05,3.8,0,{bot:1});ltText(b,'ikea_in',14,5.35,4.86,7.6,0,1,1.3);
    b.c('#26343b',.2).t(14,.3).box(-12,.15,.12,30,3.2,.1);ktCanopy(b,-12,3.6,0,32,2.6,BL,.45);ktCanopy(b,29.4,3.4,0,7,4.6,'#2f74c8',.2);b.c('#e9ebea',.5).t(0);for(const x of[26.4,32.4])b.cyl(x,.15,4.3,.07,.07,3.3,8)});
  ltSolid(b,'ikea',19,15.6,28.2,10.5,0,1,.3);
  // 屋頂：太陽能板、機房、梯塔
  b.c('#1b2b45',.22).t(25,1.05);for(let r=0;r<13;r++){const v=-55+r*4.35,u1=v<-26&&v>-52?21:30;b.quad([-24,H+.1,v+1.7],[u1,H+.1,v+1.7],[u1,H+.95,v-1.7],[-24,H+.95,v-1.7])}
  b.c('#b9bdbc',.6).t(23,.5).box(31,H-.5,-44,13,4.6,13);b.c('#d2d4d1',.6).t(2,1.6).box(-19,H-.5,18,14,3.2,15);ktFans(b,4,H-.5,14.5,3,2,{p:4});ktFans(b,19,H-.5,14.5,2,2,{p:4});
  // 南側停車場：建物前車道、三排車格、沿新湖一路斜排
  L.pave(b,L.rc(-28,28.1,38.6,33.2),RT_WALK,2,1.0,.157);L.arrow(-14,36.3,PI);L.arrow(10,36.3,PI);L.zebra(19,36.3,PI/2,5.6,4);ktCartBay(b,D,-22,30.6,PI/2,8);
  const no=[0,6,12,18,23];for(const e of[0,5])L.row(-31,42+e,24,{f:.88,no});  L.ln(-28.5,44.5,29,44.5);for(const i of no){const u=-31+i*2.5+1.25;L.island(b,L.rc(u-1.1,39.7,u+1.1,49.3));if(i===6||i===18)ktLotLamp(D,u,44.5,0);else L.tree(u,44.5,0,102);for(const s of[-1,1])L.flower([[u,44.5+s*1.4],[u,44.5+s*4.2]],i%4?7:6,{y:.28,h:.5})}
  L.arrow(-20,52.6,0);L.arrow(4,52.6,0);L.dash(-33,52.6,17,52.6,.12,1);
  L.row(-43.2,24.5,11,{d:PI/2,f:.85});L.arrow(-37.2,34,-PI/2);L.arrow(-37.2,45,-PI/2);
  {const s=Math.atan(.1855),e=u=>57.4+(u+46)*.1855;L.row(-26,e(-26)-3.9,5,{d:s,f:.8});
   // 機車棚：藍色帳篷
   L.pave(b,[[-10.5,e(-10.5)-.4],[15.5,e(15.5)-.4],[15.5,59.2],[-10.5,56.4]],'#a3a097',2,.9,.157);L.scoot(-10,e(-10)-2.3,29,{d:s});L.scoot(-10,e(-10)-5.0,29,{d:s});for(let i=0;i<8;i++){const u=-8.4+i*3.1,v=e(u)-3.65;for(const x of[-1.4,1.4])for(const z of[0,-2.75])D.c('#dfe2e2',.5).t(0).cyl(u+x,.15,v+z,.03,.03,2.4,5);b.c('#2b78cf',.7).t(0).prism([[u-1.5,v+2.1],[u+1.5,v+2.1],[u+1.5,v-2.1],[u-1.5,v-2.1]],2.5,3.35,{top:[[u-.12,v+.12],[u+.12,v+.12],[u+.12,v-.12],[u-.12,v-.12]],bot:1})}
   L.hedge([[-44,e(-44)-.65],[15.6,e(15.6)-.65]],.7,.8,0)}
  L.gate(b,'S',22.2,8.8,70.5,74.0);L.arrow(20,60,-PI/2);L.arrow(24.4,60,PI/2);L.dash(22.2,55.5,22.2,69.5,.12,1);ktBooth(b,D,22.2,64,0,{col:'#0a4fae'});ktPylon(b,29.0,69.6,0,'p_rate',1.5,1.8,{y0:.5,bg:'#f3c51c'});ktPylon(b,16.8,67.0,0,'p_sign',1.0,2.6,{y0:1.6,bg:'#1b57a5'});
  // 東側綠地、石椅、步道
  L.island(b,[[31.5,68.6],[42.6,69.5],[42.6,34.4],[31.5,34.4]]);L.trees(35.6,38,35.6,66,11,0,72,86);L.trees(40.4,40,40.4,70,12,2,74,88);L.hedge([[32.5,35.4],[32.5,67]],.9,.75,0,.25);b.c('#c9c6bd',.8).t(0);for(const v of[42,50,58])b.box(37.3,.25,v,.6,.45,2.4);
  L.pave(b,L.rc(38.9,-74,42.6,34),RT_WALK,2,1.0,.157);L.hedge([[42,-72],[42,-6]],.8,.7,0);L.hedge([[42,24.6],[42,32.6]],.8,.7,0);for(const v of[-60,-44,-28,-12])ktPost(D,40.2,v);
  // 北側草坡、綠籬、樹
  L.island(b,[[-25,-86.2],[12.8,-79.2],[33,-79.2],[41.6,-77.6],[41.6,-76.4],[1.6,-76.4],[1.6,-72.5],[-25,-72.5]].reverse());L.hedge([[-23.8,-84.6],[12.4,-77.9]],1,1.0,0,.25);L.hedge([[-24,-73.6],[.4,-73.6]],.9,.8,0,.25);L.trees(-21,-79,-1,-77.2,7,0,84,104);L.arrow(-30.3,-60,PI/2);L.arrow(-30.3,-10,PI/2);
  L.gate(b,'N',-29.4,6.6,-92.6,-96.2);
  rtDone(b,D)}

// ── 4. 家樂福內湖店（民善街 88 號）
const LCF=new KLot(1673.1,-1103.8,12.4,[[47.7,-47.9],[1.2,-47.6],[-38,-48.3],[-55,-49.3],[-55,64],[-46,64],[-46,91.8],[-41,92.4],[-17.8,94.9],[-5.9,95.7],[3,96],[47.7,95.9]],{seed:71});
function lmCarrefour(){const L=LCF;L.open();const b=L.kb(),D=L.kb(),H=24.6,TL='#c9cac5',RD='#742f3a',R2='#c4272f',GL='#64766f';
  L.pave(b,L.P,RT_ASP);
  const P=[[-50,15],[30,15],[42,4],[42,-34],[33,-41],[26,-41],[-50,-41]];b.c(TL,.62).t(25,1.2).prism(P,0,H,{cap:0});ktTight(b,P,0,H);b.c('#5f625f',.92).t(0).cap(ktOff(P,-.4),H-1.1);b.c('#d4d5d1',.6).t(0).prism(ktOff(P,-.4).slice().reverse(),H-1.1,H,{cap:0});{const I=ktOff(P,-.4);for(let i=0;i<P.length;i++){const j=(i+1)%P.length;b.quad([P[i][0],H,P[i][1]],[P[j][0],H,P[j][1]],[I[j][0],H,I[j][1]],[I[i][0],H,I[i][1]])}}
  // 西南附屬棟（停車塔）：開放樓層
  const S=[[-50,45],[-10,45],[-10,14.9],[-50,14.9]];ktTight(b,S,0,20);b.c('#23282a',.8).t(0).prism(ktOff(S,-.9),0,19.4,{cap:0});b.c('#c2c2bc',.75).t(2,1.6);for(let i=0;i<5;i++)b.prism(S,i*4,i*4+1.75,{bot:1});b.prism(S,19.2,20.4,{bot:1});b.c('#c2c2bc',.75).t(2,1.6);ktPiers(b,S,0,20,5,.7,.5);b.c('#c8c9c5',.6).t(8,.9).box(-42,20.4,30,8,3.4,8);ktFans(b,-22,20.4,33,4,2,{p:3.6});
  // 屋頂淡綠鐵皮十字
  b.c('#a9bb9c',.6).t(23,.6).box(-12,H-1.1,-13,15,2.6,50).box(-12,H-1.1,-32,22,2.9,8).box(-12,H-1.1,-8,20,2.9,7);b.c('#b7bbb9',.5).t(8,.8);for(const[u,v]of[[14,-6],[20,-16],[12,-22],[-32,-8],[-38,-24]])b.box(u,H-1.1,v,4.2,2.2,3);
  // 北面：弧形玻璃帶（外凸）、紅色格子塔與尖頂、方格磚牆、紅色飾板、紅雨遮
  {const N=14,R=[];for(let i=0;i<=N;i++){const t=i/N,u=lerp(27,-4,t);R.push([u,-41-4.0*Math.sin(t*PI)])}const Q=[[27,-40.9],...R.slice(1,-1),[-4,-40.9]];const F=(y0,y1,col,ty,pr,e,r)=>{const A=R.map(([u,v])=>[u,v-e]);b.c(col,r??.5).t(ty,pr);let s=0;for(let i=0;i<N;i++){const p=A[i],q=A[i+1];b.quad([p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],s);s+=Math.hypot(q[0]-p[0],q[1]-p[1])}const V=(y,up)=>{for(let i=0;i<N;i++){const p=A[i],q=A[i+1];const a=[p[0],y,p[1]],c=[q[0],y,q[1]],d=[q[0],y,-40.8],e=[p[0],y,-40.8];up?b.quad(a,c,d,e):b.quad(e,d,c,a)}};V(y1,1);V(y0,0)};
   F(4.4,H-1.6,GL,1,4.6,0,.12);for(const y of[4.4,9.0,13.6,18.2])F(y,y+1.5,'#cfd3cf',0,1,.16);F(H-2.2,H+.3,'#cfd3cf',0,1,.2);b.c('#e6e9e6',.45).t(0);for(const[u,v]of R)b.cyl(u,.15,v+.25,.28,.28,4.3,10);ktTight(b,[[27,-41],[-4,-41],[4,-44.6],[19,-44.6]].reverse(),0,H)}
  {const u=30,v=-41.6,w=6.4,h=36;b.c(RD,.5).t(25,.8).box(u,0,v,w,h,w);b.c('#d8d2cf',.5).t(0);for(let y=5;y<h;y+=5.2)b.box(u,y,v,w+.16,.16,w+.16);for(const s of[-1,0,1])for(let k=0;k<4;k++)b.push(u,0,v,k*PI/2).box(s*2.1,4.5,w/2+.03,.16,h-4.5,.10).pop();b.c('#b84a55',.5).t(0).prism(b.rect(u,v,w+.6,w+.6),h,h+.5,{bot:1});b.prism(b.rect(u,v,w-.4,w-.4),h+.5,h+7,{top:b.rect(u,v,.3,.3)});b.c('#cfd3d4',.3).t(8).cyl(u,h+6.6,v,.08,.03,4,6);ktTight(b,b.rect(u,v,w,w),0,h);ktFace(b,u,v-w/2-.02,PI,b=>ltText(b,'carrefour',0,30.5,.08,5.6,0,1,6.4));ktFace(b,u+w/2+.02,v,PI/2,b=>ltText(b,'carrefour',0,30.5,.08,5.6,0,1,6.4))}
  ktFace(b,-20,-41,PI,b=>{b.c(TL,.6).t(25,1.2).box(0,4.6,.7,24,H-2.4,1.4);b.c(R2,.45).t(0).box(0,4.2,1.8,30,.8,3.6,0,{bot:1});b.c('#fff2d6').t(7,1.1).box(0,4.15,1.8,27,.05,2.8,0,{bot:1});ltText(b,'cf_in',10,4.6,3.64,3.4,0,.9,.7);ltText(b,'cf_e',0,20.4,1.46,17,0,1);b.c('#26333a',.12).t(14,.35).box(0,.15,.1,26,3.8,.12);b.c('#c9cecf',.4).t(0);for(let i=0;i<14;i++)b.box(-13+i*2,.15,.2,.09,3.8,.08);b.c(RD,.5).t(0).prism([[13,.9],[20,.9],[20,0],[13,0]],4.4,H+1.4,{top:[[15.5,.9],[20,.9],[20,0],[15.5,0]]})});
  // 無障礙坡道欄杆、機車
  D.c('#c9cecf',.3).t(8);for(const y of[.6,1.05])D.tube([[-30,.15+y,-46.0],[-10,.15+y,-46.0]],.03,5);for(let i=0;i<9;i++)D.cyl(-30+i*2.5,.15,-46.0,.03,.03,1.05,5);
  // 東面：滿牆品牌看板、店面
  ktFace(b,42,-15,PI/2,b=>{const K=[['b_adi','b_asics','b_sk'],['b_nike','b_lzg','b_tim'],['b_sk','b_zx','b_levi'],['b_levi','b_gio','b_out'],['b_out','b_tim','b_nike']];for(let i=0;i<5;i++)for(let j=0;j<3;j++){const x=-15+i*7.4,y=20.2-j*5.0;b.c('#6e7476',.5).t(0).box(x,y-1.45,.06,6.2,2.9,.12);ltText(b,K[i][j],x,y,.14,5.9,0,.8,2.6)}b.c('#1f2a30',.12).t(14,.4).box(0,.15,.1,36,3.6,.12);b.c('#d9dad6',.5).t(0);for(let i=0;i<7;i++)b.box(-18+i*6,.15,.2,.6,4.4,.3);b.c('#39414a',.5).t(0).box(0,3.9,.5,37,1.3,.9,0,{bot:1});for(let i=0;i<5;i++)ltText(b,['b_out','b_gio','b_zx','b_levi','b_muji'][i],-15+i*7.4,4.55,.98,4.6,0,.9,1.05)});
  // 東南斜切面：家樂福大看板；玻璃側條、紅色基座
  {const l=Math.hypot(12,11),ry=Math.atan2(11,12);ktFace(b,36,9.5,ry,b=>{b.c('#e5e8ea',.5).t(0).box(0,4.0,.12,l-1.6,21.6,.22);ltText(b,'carrefour',0,19.2,.26,11.0,0,1,12.6);ltText(b,'cf_own',-2.9,8.5,.26,5.4,0,.9,8.2);ltText(b,'rate_cf',2.9,8.5,.26,5.4,0,.9,8.2);b.c(RD,.55).t(25,.8).box(0,0,.16,l-.2,4.0,.3);b.c(GL,.12).t(1,4).box(-l/2+.35,4,.10,.7,H-4.4,.4)})}
  // 南面：停車塔入口、窗帶、限高
  ktFace(b,10,15,0,b=>{for(let i=0;i<4;i++)for(const y of[8.4,13,17.6])ktStrip(b,-15+i*9.4,y,5.6,1.2,4,{fr:'#d6d8d5'});b.c('#15181a',.9).t(0).box(-9,.15,.04,8.4,4.4,.12);b.c(R2,.45).box(-9,4.6,.6,9.4,1.0,1.2,0,{bot:1});ltText(b,'p_in',-9,5.1,1.22,5.6,0,.9,.85);b.c('#8f979a',.5).t(8,.6);for(const x of[4,12,20])b.box(x,.15,.06,4.4,3.8,.1)});
  D.c('#e8bf2a',.5).t(0).box(1,2.6,19.2,8.6,.24,.24);for(const x of[-3.4,5.4])D.cyl(x,.15,19.2,.09,.09,2.6,8);
  // 東側騎樓鋪面、行道樹、自行車
  L.pave(b,[[42.1,15.6],[47.9,15.6],[47.9,-47.8],[33,-47.8],[33.2,-41.1],[42.1,-34]],RT_WALK,2,1.0,.157);L.pave(b,[[30.2,15.1],[36,21],[47.9,21],[47.9,15.5],[42.1,4]],RT_WALK,2,1.0,.157);L.pave(b,L.rc(-54.8,-47.5,33,-41.1),RT_WALK,2,1.0,.157);
  L.scoot(45.4,-27,40,{d:PI/2,p:.86});ktBikes(D,46.0,-37.4,PI/2,9);L.scoot(-52,-45.9,22,{});L.scoot(10,-46.4,20,{});for(const v of[-30,-14,2])L.ball(47,v,.5,0);
  // 南側停車場
  L.gate(b,'S',21,8.8,96.1,99.6);L.dash(21,32,21,95,.12,1);ktBooth(b,D,21,88,0);ktPylon(b,15.0,93.6,0,'p_sign',1.1,2.8,{y0:2.2,bg:'#1b57a5'});ktPylon(b,27.6,93.4,0,'p_rate',1.5,1.8,{y0:.8,bg:'#f3c51c'});
  for(const v of[36,60,78]){L.arrow(18.9,v,-PI/2);L.arrow(23.1,v,PI/2)}
  const no=[0,6,12,18];for(const u of[10,28.2])for(const e of[0,5])L.row(u+e,28,19,{d:PI/2,f:.84,no});for(const u of[12.5,30.7]){L.ln(u,30.5,u,73);for(const i of no){const v=28+i*2.5+1.25;L.island(b,L.rc(u-4.7,v-1.1,u+4.7,v+1.1));if(i===6)ktLotLamp(D,u,v,PI/2);else L.tree(u,v,0,102);for(const s of[-1,1])L.flower([[u+s*1.4,v],[u+s*4.2,v]],i%4?7:6,{y:.28,h:.5})}}
  L.row(44.8,24,25,{d:PI/2,f:.8});L.ln(47.3,24,47.3,86.5);for(const v of[40,64]){L.arrow(39.2,v,-PI/2);L.arrow(4.4,v,PI/2)}
  L.row(-1,48,14,{d:PI/2,f:.75});L.ln(-3.5,48,-3.5,83);for(const v of[80.5,24.6])L.arrow(33,v,v>50?0:PI);
  // 西南綠地與機車區
  L.island(b,[[-45.4,91.2],[-41,91.7],[-17.8,94.1],[-5.6,94.9],[-5.6,64],[-45.4,64]]);L.trees(-42,68.5,-10,68.5,8,0,94,118);L.trees(-42,78,-10,79,8,0,94,122);L.trees(-42,87,-10,89.6,9,0,90,112);L.hedge([[-6.6,66.6],[-6.6,93.6]],.9,.8,0,.25);L.hedge([[-44.4,65],[-8,65]],.9,.8,0,.25);
  L.pave(b,L.rc(-54.4,48,-6,63.4),'#a3a097',2,.9,.157);for(const v of[51,56,61])L.scoot(-51,v,50,{});ktPylon(b,-5.0,46.6,PI/2,'p_scoot',2.6,.7,{y0:2.2,bg:'#1b57a5'});
  L.hedge([[-54.2,-38],[-54.2,44]],.8,.8,0);L.hedge([[30,94.8],[46.4,94.8]],.9,.8,0);
  rtDone(b,D)}
ltDef('rate_cf',512,512,(g,w,h)=>{g.fillStyle='#e9eef2';g.fillRect(0,0,w,h);ltFit(g,'手機＋錢包',w/2,h*.24,w*.86,80,{col:'#1c5ba6'});ltFit(g,'一次搞定',w/2,h*.46,w*.8,88,{col:'#e1251b'});g.fillStyle='#1c5ba6';g.fillRect(w*.12,h*.66,w*.76,h*.2);ltFit(g,'家樂福錢包',w/2,h*.77,w*.66,56)});

function lmRetail(){for(const f of[lmCostco,lmRtmart,lmIkea,lmCarrefour])try{f()}catch(e){console.error('LMK '+f.name+' '+(e.stack||e))}ltDone(1300)}
{const a=lmNeihuRetail;lmNeihuRetail=function lmNeihuRetail(){a();lmRetail()}}
