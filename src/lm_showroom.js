// ───────── 新車展示中心：元件＋16 處展間，逐棟依街景與實景照片製作 ─────────
// 基地位置在 lm_dealers.js 的 DL_SITES；本檔只管建築。照片來源與未比對項目寫在各棟的註解。
// 可重用元件（b 主體、D 細部，都是 KB；尺寸公尺；+z 為正面）：
//   srOpen(site)              開基地：鋪面、座標、標線與綠籬（接 KLot → 原生 Hedges／磨損標線）
//   srShow(C,{…})             有進深的玻璃展廳：地坪、背牆、天花燈、窗框、自動門、接待桌、洽談桌、展車
//   srGrid / srBody           逐窗凹入的開窗牆／四面開窗的樓房主體（真的有窗台、窗楣與壁柱深度）
//   srRoof 女兒牆與屋頂設備；srBand 門楣；srPylon 立牌；srBanner 直立旗；srRoll 捲門；srPark 車格＋實車；srCones 修剪灌木列
const SRF='"Helvetica Neue",Arial,"Noto Sans TC","Microsoft JhengHei",sans-serif';
const srQ=(x0,x1,z0,z1)=>[[x0,z1],[x1,z1],[x1,z0],[x0,z0]];

// ── 品牌標誌（畫布向量圖，(x,y) 為中心、r 為半寬）
const SRM={
  toyota(g,x,y,r,c){g.strokeStyle=c;g.lineWidth=r*.15;for(const[dy,a,b]of[[0,.93,.62],[-.26,.60,.27],[0,.25,.60]]){g.beginPath();g.ellipse(x,y+dy*r,a*r,b*r,0,0,TAU);g.stroke()}},
  lexus(g,x,y,r,c){g.strokeStyle=c;g.lineWidth=r*.13;g.beginPath();g.ellipse(x,y,r*.93,r*.70,0,0,TAU);g.stroke();g.lineWidth=r*.17;g.lineJoin='miter';g.beginPath();g.moveTo(x+r*.16,y-r*.60);g.lineTo(x-r*.40,y+r*.24);g.lineTo(x+r*.74,y+r*.24);g.stroke()},
  benz(g,x,y,r,c){g.strokeStyle=c;g.lineWidth=r*.10;g.beginPath();g.arc(x,y,r*.93,0,TAU);g.stroke();g.fillStyle=c;for(let i=0;i<3;i++){const a=-PI/2+i*TAU/3;g.beginPath();g.moveTo(x+Math.cos(a)*r*.93,y+Math.sin(a)*r*.93);g.lineTo(x+Math.cos(a+PI/3)*r*.17,y+Math.sin(a+PI/3)*r*.17);g.lineTo(x,y);g.lineTo(x+Math.cos(a-PI/3)*r*.17,y+Math.sin(a-PI/3)*r*.17);g.fill()}},
  bmw(g,x,y,r){const f=(q,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,q,0,TAU);g.fill()};f(r,'#c9ced2');f(r*.96,'#15181b');f(r*.62,'#f4f6f7');g.fillStyle='#1f86cf';for(const a of[PI,0]){g.beginPath();g.moveTo(x,y);g.arc(x,y,r*.60,a,a+PI/2);g.fill()}g.fillStyle='#f4f6f7';g.font=`700 ${r*.30}px ${SRF}`;g.textAlign='center';g.textBaseline='middle';[['B',-.62],['M',0],['W',.62]].forEach(([t,a])=>{g.save();g.translate(x+Math.sin(a)*r*.79,y-Math.cos(a)*r*.79);g.rotate(a);g.fillText(t,0,0);g.restore()})},
  honda(g,x,y,r,c){g.strokeStyle=c;g.lineWidth=r*.10;g.beginPath();g.moveTo(x-r*.86,y-r*.66);g.quadraticCurveTo(x,y-r*.80,x+r*.86,y-r*.66);g.quadraticCurveTo(x+r*.84,y+r*.2,x+r*.62,y+r*.66);g.quadraticCurveTo(x,y+r*.76,x-r*.62,y+r*.66);g.quadraticCurveTo(x-r*.84,y+r*.2,x-r*.86,y-r*.66);g.stroke();g.fillStyle=c;for(const s of[-1,1]){g.beginPath();g.moveTo(x+s*r*.66,y-r*.56);g.lineTo(x+s*r*.40,y-r*.58);g.lineTo(x+s*r*.30,y-r*.06);g.lineTo(x+s*r*.30,y+r*.14);g.lineTo(x+s*r*.24,y+r*.58);g.lineTo(x+s*r*.50,y+r*.56);g.fill()}g.fillRect(x-r*.34,y-r*.08,r*.68,r*.24)},
  nissan(g,x,y,r,c){g.strokeStyle=c;g.lineWidth=r*.14;for(const a of[PI,0]){g.beginPath();g.arc(x,y,r*.74,a+.24,a+PI-.24);g.stroke()}g.fillStyle=c;g.fillRect(x-r*.98,y-r*.17,r*1.96,r*.34)},
  mazda(g,x,y,r,c){g.strokeStyle=c;g.lineWidth=r*.11;g.beginPath();g.ellipse(x,y,r*.93,r*.74,0,0,TAU);g.stroke();g.lineWidth=r*.15;g.beginPath();g.moveTo(x-r*.86,y-r*.20);g.bezierCurveTo(x-r*.46,y-r*.22,x-r*.22,y-r*.10,x,y+r*.24);g.bezierCurveTo(x+r*.22,y-r*.10,x+r*.46,y-r*.22,x+r*.86,y-r*.20);g.stroke()},
  tesla(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.moveTo(x-r*.92,y-r*.66);g.quadraticCurveTo(x,y-r*1.0,x+r*.92,y-r*.66);g.lineTo(x+r*.82,y-r*.50);g.quadraticCurveTo(x,y-r*.80,x-r*.82,y-r*.50);g.fill();g.beginPath();g.moveTo(x-r*.76,y-r*.38);g.quadraticCurveTo(x-r*.4,y-r*.56,x-r*.18,y-r*.56);g.lineTo(x,y-r*.36);g.lineTo(x+r*.18,y-r*.56);g.quadraticCurveTo(x+r*.4,y-r*.56,x+r*.76,y-r*.38);g.quadraticCurveTo(x+r*.62,y-r*.16,x+r*.42,y-r*.16);g.quadraticCurveTo(x+r*.36,y-r*.30,x+r*.20,y-r*.30);g.lineTo(x,y+r*.95);g.lineTo(x-r*.20,y-r*.30);g.quadraticCurveTo(x-r*.36,y-r*.30,x-r*.42,y-r*.16);g.quadraticCurveTo(x-r*.62,y-r*.16,x-r*.76,y-r*.38);g.fill()},
  audi(g,x,y,r,c){g.strokeStyle=c;g.lineWidth=r*.085;for(let i=0;i<4;i++){g.beginPath();g.arc(x+(i-1.5)*r*.47,y,r*.27,0,TAU);g.stroke()}},
  ford(g,x,y,r){g.fillStyle='#dfe5ea';g.beginPath();g.ellipse(x,y,r,r*.42,0,0,TAU);g.fill();g.fillStyle='#123f8c';g.beginPath();g.ellipse(x,y,r*.95,r*.375,0,0,TAU);g.fill();g.fillStyle='#f2f5f7';g.font=`italic 700 ${r*.56}px "Brush Script MT","Snell Roundhand",Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('Ford',x,y+r*.02)},
  porsche(g,x,y,r){const h=r*1.28;g.beginPath();g.moveTo(x-r*.92,y-h*.80);g.quadraticCurveTo(x,y-h*1.02,x+r*.92,y-h*.80);g.quadraticCurveTo(x+r*1.0,y+h*.42,x,y+h);g.quadraticCurveTo(x-r*1.0,y+h*.42,x-r*.92,y-h*.80);g.closePath();g.fillStyle='#c9a24a';g.fill();g.save();g.clip();for(const[sx,sy]of[[1,-1],[-1,1]])for(let i=0;i<3;i++){g.fillStyle=i&1?'#1a1a1a':'#a8232b';g.fillRect(sx>0?x+r*(.08+i*.30):x-r*(.08+i*.30)-r*.2,sy<0?y-h*.56:y+h*.04,r*.2,h*.56)}g.fillStyle='#1a1a1a';g.font=`800 ${r*.30}px ${SRF}`;g.textAlign='center';g.textBaseline='middle';g.fillText('PORSCHE',x,y-h*.74);g.fillStyle='#d9b45a';g.beginPath();g.ellipse(x,y+h*.02,r*.36,r*.46,0,0,TAU);g.fill();g.fillStyle='#1a1a1a';g.beginPath();g.ellipse(x,y+h*.02,r*.14,r*.32,.2,0,TAU);g.fill();g.restore();g.strokeStyle='#6d5524';g.lineWidth=r*.05;g.stroke()},
};
{const df=ltDef;{const ltDef=(k,w,h,f)=>df(k,+w,h,f,h>=280?.42:.56);// 立牌、海報面積大，用較低倍率
 // 招牌：W 文字；E 標誌；L 標誌＋文字。背景透明的可做立體字
 const T_=(k,w,h,t,col,o={})=>ltDef(k,w,h,(g,W,H)=>{if(o.bg){g.fillStyle=o.bg;g.fillRect(0,0,W,H)}ltFit(g,t,W/2,H*(o.y||.54),W*.96,H*(o.k||.84),{col,ff:SRF,wt:700,...o})});
 const E_=(k,m,col,o={})=>{const W0=o.w||220,H0=o.h||220;ltDef(k,W0,H0,(g,W,H)=>{if(o.bg){g.fillStyle=o.bg;g.fillRect(0,0,W,H)}SRM[m](g,W/2,H*(o.y||.5),Math.min(W*.48,H*(o.f||.48)),col);if(o.t)ltFit(g,o.t,W/2,H*o.ty,W*.84,H*o.tk,{col:o.tc||col,ff:SRF,wt:700,...o.to})})};
 T_('sr_tes','640',110,'T E S L A','#e6e8ea');E_('sr_tes_t','tesla','#f6f6f6',{w:200,h:440,bg:'#d31f27',y:.27,f:.18});
 ltDef('sr_tes_ad',760,560,(g,w,h)=>{const G=g.createLinearGradient(0,0,0,h);G.addColorStop(0,'#a51a2b');G.addColorStop(.62,'#e2473f');G.addColorStop(.66,'#5f7f98');G.addColorStop(1,'#25506f');g.fillStyle=G;g.fillRect(0,0,w,h);ltFit(g,'T E S L A',w/2,h*.09,w*.3,h*.05,{col:'#f3dcdc',ff:SRF,wt:600});ltFit(g,'Model Y',w/2,h*.24,w*.5,h*.11,{col:'#fbeceb',ff:SRF,wt:500});
  g.fillStyle='#16080b';g.beginPath();g.ellipse(w*.5,h*.80,w*.30,h*.022,0,0,TAU);g.fill();g.fillStyle='#8f101c';g.beginPath();g.moveTo(w*.20,h*.77);g.bezierCurveTo(w*.20,h*.68,w*.28,h*.67,w*.34,h*.655);g.bezierCurveTo(w*.42,h*.56,w*.60,h*.55,w*.72,h*.65);g.bezierCurveTo(w*.79,h*.66,w*.81,h*.70,w*.80,h*.77);g.fill();g.fillStyle='#1a1f26';g.beginPath();g.moveTo(w*.37,h*.655);g.bezierCurveTo(w*.44,h*.585,w*.58,h*.58,w*.67,h*.65);g.fill();for(const x of[.30,.70]){g.fillStyle='#15171a';g.beginPath();g.arc(w*x,h*.77,h*.048,0,TAU);g.fill();g.fillStyle='#8d959b';g.beginPath();g.arc(w*x,h*.77,h*.030,0,TAU);g.fill()}});
 const TY='#c8202a';ltDef('sr_toy',760,150,(g,w,h)=>{SRM.toyota(g,h*.72,h*.5,h*.66,'#8f969b');ltFit(g,'TOYOTA',w*.60,h*.54,w*.74,h*.80,{col:TY,ff:SRF,wt:800})});E_('sr_toy_e','toyota','#c9ced1',{w:260,h:180,f:.7});E_('sr_toy_p','toyota','#f4f4f2',{w:220,h:640,bg:TY,y:.13,f:.13,t:'TOYOTA',ty:.27,tk:.07});
 T_('sr_toy_kd',420,100,'國都汽車','#4c5358',{ff:F_B,wt:800});T_('sr_toy_nh',560,100,'內湖營業所','#e9ebec',{ff:F_B,wt:700});T_('sr_toy_sl',560,100,'士林營業所','#e9ebec',{ff:F_B,wt:700});
 E_('sr_benz_s','benz','#dfe4e7',{w:360,h:360});T_('sr_benz_w',900,130,'Mercedes-Benz','#dfe4e7',{ff:'"Times New Roman",Georgia,serif',wt:500});T_('sr_benz_c',420,110,'中華賓士','#dfe4e7',{ff:F_B,wt:700});E_('sr_benz_p','benz','#dfe4e7',{w:220,h:760,bg:'#121417',y:.13,f:.115,t:'Mercedes-Benz',ty:.93,tk:.03,to:{ff:'Georgia,serif',wt:500}});
 T_('sr_por',900,120,'PORSCHE','#cf2a25',{ff:'"Arial Black","Arial Narrow",Arial,sans-serif',wt:900,ls:18});T_('sr_por_c',760,110,'Porsche Centre Taipei','#22262a');E_('sr_por_p','porsche','',{w:240,h:760,bg:'#8d9499',y:.15,f:.10,t:'台北保時捷中心',ty:.36,tk:.032,tc:'#24282b',to:{ff:F_B,wt:700}});
 ltDef('sr_audi',980,130,(g,w,h)=>{g.font=`800 ${h*.80}px ${SRF}`;g.textAlign='left';g.textBaseline='middle';g.fillStyle='#c4202b';g.fillText('Audi',8,h*.54);const x=g.measureText('Audi ').width+14;g.fillStyle='#22262a';g.font=`600 ${h*.76}px ${SRF}`;g.fillText('Centre Taipei',x,h*.54,w-x-8)});E_('sr_audi_r','audi','#d6dadd',{w:640,h:230,f:1.35});E_('sr_audi_p','audi','#dfe3e6',{w:240,h:640,bg:'#26292c',y:.12,f:.18,t:'Audi',ty:.25,tk:.06,tc:'#d33a40'});
 E_('sr_bmw_e','bmw','',{w:300,h:300});ltDef('sr_bmw_nh',820,130,(g,w,h)=>{g.fillStyle='#f0f1f0';g.fillRect(0,0,w,h);SRM.bmw(g,h*.62,h*.5,h*.36);ltFit(g,'台北 依鎔德',w*.58,h*.54,w*.66,h*.60,{col:'#54595d',ff:F_B,wt:600})});
 ltDef('sr_bmw_bj',1100,96,(g,w,h)=>{g.fillStyle='#f3f4f3';g.fillRect(0,0,w,h);SRM.bmw(g,h*.62,h*.5,h*.38);[['#62a8dc',0],['#22407c',1],['#c8313a',2]].forEach(([c,i])=>{g.fillStyle=c;g.save();g.transform(1,0,-.35,1,h*1.75+i*h*.17,h*.24);g.fillRect(0,0,h*.15,h*.52);g.restore()});ltFit(g,'BMW   MINI',w*.33,h*.54,w*.2,h*.42,{col:'#3c4246',ff:SRF,wt:700});ltFit(g,'台北 汎德',w*.62,h*.54,w*.3,h*.56,{col:'#3c4246',ff:F_B,wt:700})});
 ltDef('sr_bmw_f',160,560,(g,w,h)=>{const G=g.createLinearGradient(0,0,w,h);G.addColorStop(0,'#2e7cc4');G.addColorStop(.5,'#175a9f');G.addColorStop(1,'#3b8fd6');g.fillStyle=G;g.fillRect(0,0,w,h);SRM.bmw(g,w/2,h*.16,w*.32);ltFit(g,'BMW',w/2,h*.34,w*.7,h*.07,{col:'#f2f5f7',ff:SRF})});
 const HN='#cf2027';T_('sr_hon',520,110,'HONDA',HN,{ff:'Georgia,"Times New Roman",serif',wt:900,ls:4});E_('sr_hon_e','honda','#8b9297',{w:240,h:200,f:.6});T_('sr_hon_nh',900,110,'Honda Cars Taipei Neihu','#2a2f33');T_('sr_hon_sl',900,110,'Honda Cars Taipei Shilin','#565d62');T_('sr_svc',420,110,'Service','#3a4044');E_('sr_hon_p','honda','#f5f5f3',{w:220,h:640,bg:HN,y:.13,f:.13,t:'HONDA',ty:.27,tk:.07,to:{ff:'Georgia,serif',wt:900}});
 ltDef('sr_lex',820,140,(g,w,h)=>{SRM.lexus(g,h*.68,h*.5,h*.62,'#d5dadd');ltFit(g,'LEXUS',w*.60,h*.54,w*.74,h*.70,{col:'#d5dadd',ff:'"Arial Black",Arial,sans-serif',wt:900})});T_('sr_lex_nh',420,100,'內湖營業所','#d5dadd',{ff:F_B,wt:700});T_('sr_lex_bj',420,100,'濱江服務廠','#d5dadd',{ff:F_B,wt:700});E_('sr_lex_p','lexus','#dfe3e5',{w:220,h:640,bg:'#15171d',y:.13,f:.13,t:'LEXUS',ty:.25,tk:.05});
 ltDef('sr_maz',620,130,(g,w,h)=>{SRM.mazda(g,h*.68,h*.5,h*.58,'#d3d8db');ltFit(g,'mazda',w*.62,h*.52,w*.66,h*.72,{col:'#d3d8db',ff:SRF,wt:800})});T_('sr_maz_n',240,100,'北 達','#d3d8db',{ff:F_B,wt:700});E_('sr_maz_p','mazda','#d9dee1',{w:300,h:300,t:'mazda',y:.38,f:.36,ty:.86,tk:.2});
 E_('sr_ford_o','ford','',{w:520,h:240,f:1.0});T_('sr_ford_n',560,110,'九和汽車 濱江','#f0f3f6',{ff:F_B,wt:700});
 T_('sr_hon_xz',900,110,'Honda Cars Hsichih','#2a2f33');T_('sr_nis_xz',640,90,'裕信汽車 汐止展示中心','#f3f4f3',{ff:F_B,wt:700});T_('sr_ford_xz',560,110,'中太汽車 汐止','#33506f',{ff:F_B,wt:700});T_('sr_svc_w',420,110,'Service','#e6e9ea');
 T_('sr_nis',620,120,'NISSAN','#c4202e',{wt:800});ltDef('sr_nis_e',300,220,(g,w,h)=>{SRM.nissan(g,w/2,h/2,h*.46,'#e9ecee');ltFit(g,'NISSAN',w/2,h*.505,h*.80,h*.13,{col:'#4a1016',ff:SRF,wt:800})});T_('sr_nis_c',420,100,'裕信汽車','#53595e',{ff:F_B,wt:700});T_('sr_nis_s',420,100,'服務廠 Service','#53595e',{ff:F_B,wt:700});
 const AD=(k,a,c,t,s)=>ltDef(k,300,440,(g,w,h)=>{const G=g.createLinearGradient(0,0,w*.4,h);G.addColorStop(0,a);G.addColorStop(1,c);g.fillStyle=G;g.fillRect(0,0,w,h);ltFit(g,t,w/2,h*.13,w*.84,h*.10,{col:'#f6f8f9',ff:SRF,wt:800});ltFit(g,s,w/2,h*.24,w*.84,h*.055,{col:'#e6edf1',ff:F_B,wt:700});g.fillStyle='rgba(10,14,18,.55)';g.beginPath();g.ellipse(w*.5,h*.74,w*.42,h*.03,0,0,TAU);g.fill();g.fillStyle='#e9edef';g.beginPath();g.moveTo(w*.10,h*.72);g.bezierCurveTo(w*.08,h*.60,w*.22,h*.58,w*.29,h*.56);g.bezierCurveTo(w*.38,h*.46,w*.68,h*.46,w*.76,h*.56);g.bezierCurveTo(w*.90,h*.58,w*.92,h*.64,w*.90,h*.72);g.fill();g.fillStyle='#26323b';g.beginPath();g.moveTo(w*.33,h*.565);g.bezierCurveTo(w*.42,h*.49,w*.64,h*.49,w*.72,h*.565);g.fill();for(const x of[.25,.75]){g.fillStyle='#15181b';g.beginPath();g.arc(w*x,h*.715,w*.085,0,TAU);g.fill();g.fillStyle='#a4abb0';g.beginPath();g.arc(w*x,h*.715,w*.052,0,TAU);g.fill()}});
 for(const[k,t,bg,fg]of[['sr_u1','高價收車','#c8191f','#fff3c4'],['sr_u2','全額貸款','#f2c313','#a3141a'],['sr_u3','實車在店','#14539a','#ffffff'],['sr_u4','代辦過戶','#1f7a45','#ffffff']])ltDef(k,150,400,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=fg;g.lineWidth=5;g.strokeRect(8,8,w-16,h-16);[...t].forEach((c,i)=>ltFit(g,c,w/2,h*(.155+i*.23),w*.7,w*.58,{col:fg}))});
 for(const[k,t]of[['sr_v1','買賣・收購'],['sr_v2','貸款・過戶']])T_(k,640,120,t,'#f7f4e8',{ff:F_B,wt:900});
 AD('sr_ad1','#1d66b0','#58a4dd','全新車款','限時優惠 0 利率');AD('sr_ad2','#3a4249','#a5522e','電動休旅','預約試乘');AD('sr_ad3','#9c1d25','#d9503f','春季健檢','原廠零件 88 折');
}}

// ── 開基地：C={b,D,L,S,B,W,Z}；L 是 KLot（綠籬、標線），已換算到本基地的地面高
function srOpen(S,o={}){const y0=GND.terr(S.x,S.z),b=new KB(S.x,S.z,S.rot,y0),D=new KB(S.x,S.z,S.rot,y0),L=new KLot(S.x,S.z,S.rot*180/PI,srQ(-S.w/2,S.w/2,-S.d/2,S.d/2),{keep:1});
  const C={b,D,L,S,y0,B:BRAND_STYLE[S.brand],W:S.w,Z:S.d,R:RNG(S.id.length*131+Math.round(S.x)),n:0};L.gy=y0+.1;
  b.c(o.col||'#a9a59b',.86).t(...(o.t||[25,.6])).slab(0,0,S.w-1,S.d-1,.10);return C}
function srDone(C,h){const{b,D,L,S,y0}=C;for(const m of L.mk)m[1]+=y0-.05;(WD.lots??=[]).push(L);b.zone(b.rect(0,0,S.w-1,S.d-1),0,h);b.done(1400);D.done(330)}
const srHedge=(C,P,w=.8,h=.7,st=0)=>C.L.hedge(P,w,h,st,C.L.gy);
function srCar(C,x,z,a,o={}){const i=C.n++,B=C.B;dlPushCar(C.S,x,C.y0+(o.y??.10),z,a,o.k||B.cars[i%B.cars.length],o.col||B.cols[(i*2+(i/B.cols.length|0))%B.cols.length],o)}
// 車格：x 為整排中心、z 為格中心，n 格；f 停車率；車頭朝建築或朝路混合
function srPark(C,x,z,n,o={}){const{p=2.6,l=5.2,f=.75,stop=1}=o,x0=x-n*p/2;for(let i=0;i<=n;i++)C.L.ln(x0+i*p,z-l/2,x0+i*p,z+l/2,.10);C.L.ln(x0,z-l/2,x0+n*p,z-l/2,.10);
  for(let i=0;i<n;i++){const u=x0+(i+.5)*p;if(stop)for(const s of[-1,1]){C.D.c('#d7a92a',.7).t(0).box(u+s*.55,.1,z-l/2+.45,.62,.10,.14)}if(C.R()<f)srCar(C,u,z+.1,C.R()<.5?0:PI)}return C}

// ── 展廳：x0–x1 × z0–z1（z1 為正面玻璃），y 為樓地板、h 淨高；L／R 兩側玻璃所占進深（0 為實牆）
function srShow(C,o){const{b,D}=C,{x0,x1,z0,z1,h,y=.1,fl='#cfcec8',bw='#dcdcd8',side=bw,L=1,R=1,fr='#2b3035',tr=2.75,cars=[],desk=1,key,kw=4,door,df=fr,cols=0,fp=1.2}=o,w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2,nb=o.nb||Math.max(2,Math.round(w/2.1));
  b.c(fl,.46).t(25,fp).box(cx,y,cz,w-.12,.05,d-.12);b.c(bw,.6).t(8,1.1).box(cx,y,z0+.1,w,h,.2);
  // 品牌背牆：木格柵、標誌、燈箱
  b.c('#8b6748',.6).t(23,.14).box(cx+w*.20,y+.05,z0+.27,w*.26,h-.5,.14);b.c(o.fc||'#262a2e',.4).t(8,.9).box(cx-w*.16,y+.05,z0+.27,w*.34,h-.5,.14);if(key)ltText(b,key,cx-w*.16,y+Math.min(h*.66,3.1),z0+.36,Math.min(kw,w*.30),0,.9);
  for(const[u,k]of[[.20,'sr_ad1'],[.40,'sr_ad2'],[-.41,'sr_ad3']]){D.c('#1d2124',.4).t(0).box(cx+w*u,y+1.0,z0+.36,1.5,2.2,.05);ltText(D,k,cx+w*u,y+2.1,z0+.42,1.38,0,.9)}
  // 天花：板、線形燈、軌道
  b.c('#c4c5c2',.85).t(0).box(cx,y+h-.12,cz,w-.1,.12,d-.1,0,{bot:1});{const n=Math.max(2,Math.round(w/3.4));for(let i=0;i<n;i++)b.c('#fff3df').t(7,-1.25).box(x0+(i+.5)*w/n,y+h-.17,cz,.16,.05,d*.74,0,{bot:1});D.c('#2a2d30',.5).t(0);for(const s of[-.22,.24])D.box(cx,y+h-.3,cz+d*s,w*.9,.05,.06,0,{bot:1})}
  // 正面窗框：直料、上下橫料、氣窗橫料
  b.c(fr,.35).t(0);for(let i=0;i<=nb;i++)b.box(x0+i*w/nb,y,z1-.06,i%3?.06:.12,h,i%3?.12:.18);b.box(cx,y,z1-.06,w,.14,.16).box(cx,y+h-.14,z1-.06,w,.14,.16,0,{bot:1});if(h>tr+.6)b.box(cx,y+tr,z1-.06,w,.07,.13,0,{bot:1});
  dlGlassQuad(b,[x0,y+.1,z1-.05],[x1,y+.1,z1-.05],[x1,y+h-.1,z1-.05],[x0,y+h-.1,z1-.05]);
  for(const[s,x,f]of[[-1,x0,L],[1,x1,R]]){const zg=z1-d*f;if(f<1){b.c(side,.6).t(8,1.1).box(x-s*.1,y,(z0+zg)/2,.2,h,zg-z0)}if(f>0){b.c(fr,.35).t(0);const m=Math.max(1,Math.round((z1-zg)/2.1));for(let i=0;i<m;i++)b.box(x-s*.06,y,zg+i*(z1-zg)/m,.12,h,.06);b.box(x-s*.06,y,(zg+z1)/2,.16,.14,z1-zg).box(x-s*.06,y+h-.14,(zg+z1)/2,.16,.14,z1-zg,0,{bot:1});if(h>tr+.6)b.box(x-s*.06,y+tr,(zg+z1)/2,.13,.07,z1-zg,0,{bot:1});const A=[x-s*.05,y+.1,zg],B=[x-s*.05,y+.1,z1];dlGlassQuad(b,...(s>0?[B,A]:[A,B]),[x-s*.05,y+h-.1,s>0?zg:z1],[x-s*.05,y+h-.1,s>0?z1:zg])}}
  for(let i=0;i<cols;i++)b.c('#d8d8d4',.5).t(0).cyl(x0+(i+.5)*w/cols,y,z1-1.5,.24,.24,h-.1,14);
  // 自動門：門框、雙扇、把手、腳踏墊
  if(door!=null){const dw=3,dh=2.6;b.c(df,.4).t(8,1);for(const s of[-1,1])b.box(door+s*(dw/2+.12),y,z1+.12,.24,dh+.2,.55);b.box(door,y+dh,z1+.12,dw+.48,.34,.55,0,{bot:1});D.c('#c9ced0',.3).t(8,.6);for(const s of[-1,0,1])D.box(door+s*(dw/2-.03),y,z1+.05,.06,dh,.06);for(const s of[-1,1])D.box(door+s*.14,y+.85,z1+.12,.04,.7,.05);D.c('#3b3e40',.9).t(0).box(door,.10,z1+.9,dw-.4,.02,1.1)}
  // 接待桌、洽談桌椅、沙發、解說牌、盆栽
  if(desk){const zx=z0+2.0,ux=cx-w*(o.sx??.16);D.c('#eceae5',.35).t(0).box(ux,y+.05,zx,3.4,1.02,.75);D.c('#8b6748',.5).box(ux,y+1.07,zx,3.5,.06,.85);D.c('#1b1f22',.3);for(const s of[-.9,.7])D.box(ux+s,y+1.13,zx-.05,.5,.34,.04);
    for(let i=0;i<Math.max(1,Math.round(w/11));i++){const u=x0+w*(.60+.13*i);if(u>x1-2)break;const z=z0+2.3;D.c('#e8e6e1',.4).t(0).cyl(u,y+.05,z,.07,.07,.66,8).cyl(u,y+.71,z,.52,.52,.04,18);for(let k=0;k<3;k++){const a=k*TAU/3+.4,px=u+Math.sin(a)*.95,pz=z+Math.cos(a)*.95;D.c(k&1?'#55606a':'#7a4b38',.7).box(px,y+.42,pz,.48,.08,.48,a).box(px+Math.sin(a)*.22,y+.5,pz+Math.cos(a)*.22,.48,.42,.06,a);D.c('#2b2e31',.5).box(px,y+.05,pz,.06,.38,.06,a)}}
    D.c('#4a4f55',.8).box(x0+2.6,y+.05,z0+1.4,2.3,.42,.85).box(x0+2.6,y+.45,z0+1.06,2.3,.42,.2);D.c('#d4d0c6',.8).t(0).cyl(x1-1.1,y+.05,z0+1.3,.24,.30,.55,12);ktBush(D,x1-1.1,z0+1.3,[[y+.55,.12],[y+.9,.42],[y+1.35,.5],[y+1.75,.32],[y+2.0,0]],1)}
  for(const[x,z,a,t]of cars){D.c('#23272a',.4).t(8,.6).box(x+Math.cos(a)*1.55,y+.05,z+1.5,.42,.05,.3).box(x+Math.cos(a)*1.55,y+.1,z+1.5,.05,1.0,.05);D.c('#dfe8ee').t(7,-.7).box(x+Math.cos(a)*1.55,y+1.08,z+1.52,.44,.32,.04);if(t){b.c('#2d3236',.4).t(8).cyl(x,y+.05,z,2.75,2.75,.10,32);b.c(C.B.accent).t(7,-.5).cyl(x,y+.06,z,2.79,2.79,.04,32,0)}srCar(C,x,z,a,{y:y+(t?.16:.06),indoor:1,head:.5,rotSpd:t?.16:0})}return C}

// ── 開窗牆：面朝 +z、x 置中；玻璃由後方主體提供。nF 層 × nB 開口，pw 壁柱寬、sl 窗台高、hd 窗楣高、dp 凹入深度、m 每窗分格
function srGrid(b,D,w,y0,nF,fh,nB,o={}){const{pw=.7,ew=pw,sl=.95,hd=.45,dp=.4,m=3,col='#dcdcd8',t=[25,.45],r=.62,fr='#4a5156',tr=0,sc=col,st=t}=o,ow=(w-2*ew-(nB-1)*pw)/nB,H=nF*fh;
  b.c(col,r).t(...t);for(const s of[-1,1])b.box(s*(w/2-ew/2),y0,-dp/2,ew,H,dp);for(let i=1;i<nB;i++)b.box(-w/2+ew+i*(ow+pw)-pw/2,y0,-dp/2,pw,H,dp);
  b.c(sc,r).t(...st);for(let k=0;k<=nF;k++){const a=k?y0+k*fh-hd:y0,c=k<nF?y0+k*fh+sl:y0+H;b.box(0,a,-dp/2-.03,w-ew*1.2,c-a,dp-.06,0,{bot:1})}
  if(D){D.c(fr,.4).t(0);for(let k=0;k<nF;k++)for(let i=0;i<nB;i++){const x=-w/2+ew+i*(ow+pw)+ow/2,y=y0+k*fh+sl,h=fh-sl-hd;for(let j=0;j<=m;j++)D.box(x-ow/2+.03+j*(ow-.06)/m,y,-dp+.05,.055,h,.08);D.box(x,y,-dp+.05,ow,.06,.08).box(x,y+h-.06,-dp+.05,ow,.06,.08);if(tr)D.box(x,y+h*tr,-dp+.05,ow,.05,.07);D.box(x,y-.07,-dp/2+.12,ow+.1,.07,dp+.16)}D.c(col,r)}return b}
// 樓房主體：玻璃芯＋四面開窗牆＋屋頂。F 正面、G 側面、K 背面的開口數與選項
function srBody(C,x0,x1,z0,z1,y0,nF,fh,F,G,o={}){const{b,D}=C,w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2,dp=F.dp||.4,g=o.gd??.4,H=nF*fh;xyG(b,o.gl||'#5d7480',fh,1.6,.04).prism(srQ(x0+g,x1-g,z0+g,z1-dp),y0,y0+H,{cap:0});
  const q=(x,z,ry,W,f,DD)=>{b.push(x,0,z,ry);D.push(x,0,z,ry);srGrid(b,DD,W,y0,nF,fh,f.n,f);b.pop();D.pop()};if(!F.skip)q(cx,z1,0,w,F,D);q(cx,z0,PI,w,{...G,dp:g,n:o.kn||Math.max(2,Math.round(w/5))},null);for(const s of[-1,1])if(o.no!==s)q(s>0?x1:x0,(z0+g+z1-dp)/2,s*PI/2,d-g-dp,{...G,dp:g},D);
  if(o.bot!==0){b.c(F.col||'#dcdcd8',.7).t(0).cap(srQ(x0,x1,z0,z1),y0,-1)}if(o.roof!==0)srRoof(C,srQ(x0,x1,z0,z1),y0+H,{col:F.col,...o.rf});return C}
// 屋頂：女兒牆、屋面、機房、冷氣主機、水塔
function srRoof(C,P,y,o={}){const{b,D}=C,{ph=1.1,col='#dcdcd8',plant=1,ac=4}=o,X=P.map(p=>p[0]),Z=P.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),z0=Math.min(...Z),z1=Math.max(...Z),w=x1-x0,d=z1-z0;b.c(col,.62).t(0);xyScreen(b,P,P,y,y+ph,.28);b.c('#8f908b',.9).t(2,1.4).cap(ktOff(P,-.2),y+.12);D.c('#c6c9c8',.4).t(8).prism(ktOff(P,.05),y+ph,y+ph+.05);D.prism(ktOff(P,-.33).reverse(),y+ph,y+ph+.05,{cap:0});
  if(plant)xyPlant(b,x0+w*.74,z0+d*.36,Math.min(8,w*.24),Math.min(5,d*.4),y+.12,2.7);for(let i=0;i<ac;i++){const x=x0+w*(.10+.11*i),z=z0+d*.34;D.c('#c9cccb',.5).t(8,.8).box(x,y+.32,z,1.5,1.35,.95);D.c('#3a3f42',.6).t(0).cyl(x,y+1.67,z,.40,.40,.05,14).box(x,y+.12,z,1.3,.2,.7)}
  if(o.tank){for(const s of[0,1.9]){D.c('#cfd3d5',.22).t(8,.7).cyl(x0+w*.90-s,y+.8,z0+d*.72,.8,.8,1.8,18).lathe(x0+w*.90-s,y+2.6,z0+d*.72,[[.8,0],[0,.35]],18);D.c('#7c8285',.6).t(0).box(x0+w*.90-s,y+.12,z0+d*.72,1.3,.68,1.3)}}return C}
// 門楣：外突的水平板，上下收邊
function srBand(b,x0,x1,z,y,h,e,col,o={}){b.c(col,o.r??.38).t(...(o.t||[8,1.6])).box((x0+x1)/2,y,z+e/2-.2,x1-x0,h,e+.4,0,{bot:1});if(o.ed){b.c(o.ed,.35).t(0).box((x0+x1)/2,y+h-.1,z+e/2-.19,x1-x0+.06,.12,e+.42,0,{bot:1});b.box((x0+x1)/2,y-.02,z+e/2-.19,x1-x0+.06,.09,e+.42,0,{bot:1})}return b}
// 立牌：基座＋板身，兩面貼整張圖（圖含底色）
function srPylon(C,x,z,w,h,k,col,o={}){const{b}=C,t=o.t||.5;b.c('#8f8c85',.85).t(2,.8).box(x,0,z,w+.8,.42,t+.7);b.c(col,.36).t(8,1.4).box(x,.42,z,w,h,t);b.c('#c5cacd',.3).t(8).box(x,.42,z,w+.08,.10,t+.08);if(k)for(const s of[0,PI])ltText(b,k,x,.42+h-(o.kh||h)/2,z+(s?-1:1)*(t/2+.015),o.kw||w,s,.9,o.kh||h);ktTight(b,b.rect(x,z,w+.8,t+.7),0,h+.5);return C}
// 直立旗：旗桿＋橫桿＋雙面旗面（微彎）
function srBanner(C,x,z,k,h=6.4,w=1.15){const{D}=C;D.c('#d5d9db',.35).t(8,.6).cyl(x,.1,z,.055,.04,h,8);D.c('#8f8c85',.85).t(0).cyl(x,.1,z,.24,.20,.16,12);D.bar([[x,h-.15,z],[x+w+.06,h-.15,z]],.035,.035);const f=u=>Math.sin(u*4.2+x)*.10*u,H=3.9,y=h-.2-H;for(let i=0;i<4;i++){const a=i/4,c=(i+1)/4,P=(u,v,e)=>[x+.06+u*w,y+v*H,z+f(u)+e];ltQuad(D,k,[P(a,0,.012),P(c,0,.012),P(c,1,.012),P(a,1,.012)],[[a,0],[c,0],[c,1],[a,1]]);ltQuad(D,k,[P(c,0,-.012),P(a,0,-.012),P(a,1,-.012),P(c,1,-.012)],[[1-c,0],[1-a,0],[1-a,1],[1-c,1]])}ktTight(D,D.rect(x,z,.4,.4),0,h);return C}
// 捲門：門框、葉片；op＞0 為打開的比例，露出內部
function srRoll(C,x,y,z,w,h,o={}){const{b,D}=C,op=o.op||0,g=o.glass;if(op>0){b.c('#23272a',.8).t(0).box(x,y,z-4.6,w,h,.1);b.c('#6f716e',.8).t(2,1).box(x,y,z-2.4,w,.03,4.6);b.c('#b9bab6',.8).t(0).box(x-w/2-.02,y,z-2.4,.06,h,4.6).box(x+w/2+.02,y,z-2.4,.06,h,4.6);b.c('#fff3df').t(7,-1.1).box(x,y+h-.1,z-2.6,w*.7,.06,.2,0,{bot:1});b.c('#9a9b98',.8).t(0).box(x,y+h-.02,z-2.4,w,.04,4.6,0,{bot:1})}
  const hh=h*(1-op);if(hh>.2){b.c(o.col||'#aab0b3',.45).t(0).box(x,y+h-hh,z-.14,w,hh,.08,0,{bot:1});const n=Math.round(hh/(g?.62:.14));for(let i=0;i<n;i++){if(g){for(let j=0;j<Math.round(w/1.3);j++){const q=w/Math.round(w/1.3);D.c('#5f747d',.12).t(1,2).box(x-w/2+(j+.5)*q,y+h-hh+(i+.12)*hh/n,z-.12,q-.12,hh/n*.76,.08)}}else D.c(i&1?'#9da3a6':'#b6bcbf',.45).t(0).box(x,y+h-hh+i*hh/n,z-.12,w-.05,hh/n*.86,.09)}}
  b.c('#6d7377',.5).t(8,.8);for(const s of[-1,1])b.box(x+s*(w/2+.09),y,z-.06,.18,h,.26);b.box(x,y+h,z-.02,w+.36,.34,.34,0,{bot:1});return C}
// 修剪成圓錐的灌木列
function srCones(C,x0,x1,z,n,h=2.1,r=.52){for(let i=0;i<n;i++){const x=lerp(x0,x1,n>1?i/(n-1):.5),k=.92+.16*hash2(x*3,z);ktBush(C.D,x,z,ktCone(h*k,r).map(([y,q])=>[y+.12,q]),1,'#d3e2bf')}ktTight(C.D,srQ(Math.min(x0,x1)-r,Math.max(x0,x1)+r,z-r,z+r),0,h);return C}
// 花台：收邊石＋原生綠籬
function srBed(C,x0,x1,z,o={}){const{w=1.1,h=.42,col='#8f8c85',hh=.62,st=0}=o,{b}=C,a=Math.min(x0,x1),c=Math.max(x0,x1),t=.09,y=Math.max(.02,h-.2);
  // 中空花台：四邊石緣，土面低 0.2 m（綠籬葉片會往下垂約 0.13 m）
  b.c(col,.85).t(2,.8);for(const s of[-1,1])b.box((a+c)/2,.1,z+s*(w-t)/2,c-a,h,t).box(s<0?a+t/2:c-t/2,.1,z,t,h,w-2*t);b.c('#4a3b2c',.95).t(0).box((a+c)/2,.1,z,c-a-2*t,y,w-2*t);
  const hy=C.L.gy+y+.16;C.L.hd.push(H=>H.run(C.L.pts([[a+.55,z],[c-.55,z]]).map(p=>({...p,y:hy})),w*.62,hh,hy,st)); // 點帶高度，占位固體才會從土面算起
  if(y>.1)ktTight(b,srQ(a,c,z-w/2,z+w/2),0,.06+y);return C}

// ───────── 逐棟 ─────────
const SRB={
// Tesla 內湖：紅磚廠房改建（街景 2023-07，民權東路／舊宗路口）：深褐磚、零星淺色跳磚、層層外挑的簷口、整面紅色車款海報、臨路矮石牆
dealer_nh_tesla(S){const C=srOpen(S,{col:'#9b978e'}),{b,D,L}=C,x0=-20.5,x1=20.5,z0=-13.6,z1=1.2,BR='#7d4a38',xs=-7;
  b.c(BR,.86).t(4).prism(srQ(x0,xs,z0,z1),0,6.3,{cap:0});b.prism(srQ(xs,x1,z0,z0+.4),0,6.3,{cap:0});b.prism(srQ(x1-.4,x1,z0+.4,z1),0,6.3,{cap:0});
  srShow(C,{x0:xs+.05,x1:x1-.45,z0:z0+.45,z1:z1-.55,h:4.3,L:0,R:0,fl:'#bdbcb8',bw:'#e3e3e0',key:'sr_tes',kw:6,door:xs+7,tr:2.8,sx:.12,cars:[[-1.8,-4.2,.5,0],[5.2,-3.6,.35,1],[14.4,-3.8,-.5,0]]});
  // 臨路磚柱、窗台、窗楣
  const n=6,u=(x1-xs)/n;for(let i=0;i<=n;i++){b.c(BR,.86).t(4).box(xs+i*u+(i?i===n?-.45:0:.45),0,z1-.25,.9,4.5,.6)}for(let i=0;i<n;i++)if(i!==1)b.box(xs+(i+.5)*u,0,z1-.27,u-.9,.75,.5);b.box((xs+x1)/2,4.4,z1-.25,x1-xs,1.9,.6,0,{bot:1});b.c('#5f3629',.85).t(4).box((xs+x1)/2,4.28,z1-.2,x1-xs,.26,.62,0,{bot:1});
  // 磚牆層層外挑的簷口與低斜金屬屋面
  for(const[y,h,e]of[[5.5,.22,.08],[5.72,.22,.18],[5.94,.24,.30],[6.18,.2,.46]])b.c(e>.4?'#4a2f27':'#6b3e30',.85).t(4).prism(ktOff(srQ(x0,x1,z0,z1),e),y,y+h,{bot:1});
  syRoof(b,x0,z0,x1,z1,6.4,1.7,{ov:1.0,hip:1,ty:23,tw:.42,col:'#5b5550',r:.5,fc:'#3b3532'});
  // 淺色跳磚
  const R=C.R,sp=(ry,x,z,w)=>{D.push(x,0,z,ry);for(let i=0;i<w*4.2;i++){const y=(1.2+Math.pow(R(),.6)*4.1);D.c(R()<.5?'#c39a72':'#b2835f',.85).t(0).box((R()-.5)*(w-.6),Math.round(y/.068)*.068,.012,.23,.062,.03)}D.pop()};sp(0,(x0+xs)/2,z1,xs-x0);sp(-PI/2,x0,(z0+z1)/2,z1-z0);sp(PI/2,x1,(z0+z1)/2,z1-z0);D.push(0,0,0);for(let i=0;i<70;i++){D.c('#c39a72',.85).t(0).box(lerp(xs+.4,x1-.4,R()),4.7+R()*.75,z1+.062,.23,.062,.03)}D.pop();
  // 海報（正面與側面）
  for(const[x,z,ry,w]of[[(x0+xs)/2,z1+.10,0,6.4],[x0-.10,(z0+z1)/2,-PI/2,6.4]]){b.push(x,0,z,ry);b.c('#2b2422',.5).t(0).box(0,.75,-.04,w+.16,4.74,.1);b.pop();ltText(b,'sr_tes_ad',x+Math.sin(ry)*.03,3.12,z+Math.cos(ry)*.03,w,ry,.5,4.6)}
  srPylon(C,19.4,11.2,1.5,5.2,'sr_tes_t','#d31f27',{t:.4,kh:3.3});
  // 臨路矮石牆與草帶（車道口留空）
  for(const[a,c]of[[-22.2,-1.5],[7.5,17.2]]){b.c('#a8a59c',.85).t(2,.9).box((a+c)/2,.1,13.0,c-a,.78,.34);b.c('#bab7ae',.8).t(0).box((a+c)/2,.88,13.0,c-a+.1,.12,.46);for(let x=a+.25;x<=c;x+=(c-a-.5)/Math.round((c-a)/3.6))b.box(x,.1,13.0,.42,1.08,.52);L.pave(b,srQ(a,c,10.7,12.8),'#71894c',20,1,.125);ktTight(b,srQ(a,c,12.75,13.25),0,1.2)}
  srHedge(C,[[-21,11.7],[-3,11.7]],.8,.6);srPark(C,-13.6,4.7,4,{f:.7});srPark(C,11.6,4.7,5,{f:.8});
  b.wall(srQ(x0,x1,z0,z1),0,7.6);srDone(C,9)},

// Toyota 內湖營業所（街景 2025-02，內湖路一段 91 巷）：白磚六層，上兩層藍色斜玻璃，白色弧形門楣、右側深灰肋板入口
dealer_nh_toyota(S){const C=srOpen(S,{col:'#a7a49b',t:[25,.4]}),{b,D}=C,x0=-20.5,xm=14.2,x1=20.5,z0=-13.6,z1=-.2,WH='#dbdfe1';
  srShow(C,{x0:x0+.3,x1:xm,z0:z0+.3,z1:z1-.5,h:4.5,L:.7,R:0,key:'sr_toy_e',kw:3,fc:'#7e1a20',door:5.4,cols:5,cars:[[-15.4,-4.4,.5,0],[-9.4,-4.8,.35,0],[-3.2,-4.4,-.4,0],[10.4,-4.8,-.5,0]]});
  srBody(C,x0,xm,z0,z1,6.2,3,3.5,{n:8,pw:2.3,ew:1.7,sl:1.05,hd:.95,dp:.3,m:2,col:WH,t:[25,.3],tr:.7,fr:'#3e464b'},{n:3,pw:2.2,ew:1.4,sl:1.05,hd:.95,m:2,col:WH,t:[25,.3]},{roof:0,no:1,gd:.3});
  b.c('#8a4a3c',.7).t(0).prism(ktOff(srQ(x0,xm,z0,z1),.12),16.7,17.0,{bot:1});xyG(b,'#5f7c8c',3.4,1.45,.08).prism(srQ(x0+.2,xm,z0+.2,z1-.1),17,23.8,{top:srQ(x0+.2,xm,z0+.2,z1-1.5),cap:0});xyM(D,'#b9c3c8',.35);xyFins(D,srQ(x0+.2,xm,z0+.2,z1-.1),srQ(x0+.2,xm,z0+.2,z1-1.5),17,23.8,1.45,.07,.10);for(const y of[18.7,20.4,22.1])D.box((x0+xm)/2,y,lerp(z1-.1,z1-1.5,(y-17)/6.8)+.03,xm-x0-.2,.08,.12);srRoof(C,srQ(x0+.2,xm,z0+.2,z1-1.5),23.8,{ph:.7,col:'#c9ced0',tank:1});
  // 右側樓梯塔
  b.c(WH,.62).t(25,.3).prism(srQ(xm,x1,z0+1,z1+.5),0,26.2,{cap:0});srRoof(C,srQ(xm,x1,z0+1,z1+.5),26.2,{ph:.9,col:WH,plant:0,ac:0});for(let k=0;k<6;k++){const y=7.5+k*3.05;b.c('#3b454b',.15).t(1,1.3).box(xm+3.1,y,z1+.5,1.5,1.35,.06);D.c('#cfd1ce',.6).t(0).box(xm+3.1,y-.1,z1+.55,1.8,.1,.2);b.c('#3b454b',.15).t(1,1.3).box(x1,y,-6,.06,1.35,3.2)}
  // 門楣：白色折板微微前傾
  b.c('#eceded',.34).t(8,1.7).prism(srQ(x0-.3,xm-.6,z1-.4,z1+.6),4.7,6.3,{top:srQ(x0-.3,xm-.6,z1-.4,z1+1.05),bot:1});b.c('#aab0b3',.35).t(8).prism(srQ(x0-.35,xm-.55,z1-.4,z1+1.1),6.3,6.42,{bot:1});b.c('#fff3df').t(7,-.9).box(-3,4.66,z1+.2,31,.05,.18,0,{bot:1});
  ltSolid(b,'sr_toy',-.8,5.5,z1+.86,7.6,0,.8,.10,4);ltSolid(b,'sr_toy_kd',-15.6,5.42,z1+.84,3.2,0,.6,.08,3);
  // 入口：深灰肋板斜面盒子
  b.c('#5a6066',.45).t(23,.22).prism(srQ(xm-1.2,x1+.4,z1+.3,z1+3.0),4.1,6.1,{top:[[xm+1.0,z1+3.0],[x1+.4,z1+3.0],[x1+.4,z1+.3],[xm-1.2,z1+.3]],bot:1});b.c('#e6e8e8',.35).t(8).prism(srQ(xm-1.25,x1+.45,z1+.3,z1+3.05),3.95,4.12,{bot:1});ltSolid(b,'sr_toy_nh',xm+3.6,5.1,z1+3.02,4.4,0,.8,.08,3);b.c('#5d7480',.1).t(1,2.6).box(xm+3.1,.1,z1+.5,4.8,3.6,.1);D.c('#3e464b',.4).t(0);for(const u of[-2.4,-.8,.8,2.4])D.box(xm+3.1+u,.1,z1+.6,.08,3.6,.1);for(const x of[xm+.3,x1+.1])b.c('#d5d8d8',.4).t(8).box(x,.1,z1+2.7,.36,4,.36);
  srPylon(C,-21.6,12.4,1.7,5.4,'sr_toy_p','#c8202a',{kh:4.95,t:.45});srBed(C,-18.5,-4,12.9);srPark(C,-9,4.2,9,{f:.8});srPark(C,8,10.6,4,{f:.5});
  b.wall(srQ(x0,x1,z0,z1+.5),0,24);srDone(C,28)},

// 中華賓士內湖旗艦（街景 2025-05，舊宗路一段 279 號）：下段兩層樓高黑框展廳，上方五層玻璃帷幕，密集白色水平細線
dealer_nh_benz(S){const C=srOpen(S,{col:'#98968f',t:[2,1.3]}),{b,D}=C,x0=-21.5,x1=21.5,z0=-13.6,z1=.4,P=srQ(x0,x1,z0,z1),y1=9.6;
  srShow(C,{x0:x0+.4,x1:x1-.4,z0:z0+.3,z1:z1-.7,h:8.3,nb:18,tr:4.2,L:.8,R:.8,fr:'#191c1f',fl:'#a8a7a3',bw:'#3a3f44',key:'sr_benz_s',kw:3.2,door:0,cars:[[-15.5,-4.4,.5,0],[-8.6,-4.6,.3,0],[8.2,-4.4,-.35,1],[15.6,-4.8,-.5,0]]});
  // 夾層：樓板、玻璃欄板、樓上展車
  b.c('#d8d8d5',.6).t(0).box(0,4.35,z0+2.9,42,.35,5.2,0,{bot:1});dlGlassQuad(b,[-21,4.7,z0+5.45],[21,4.7,z0+5.45],[21,5.75,z0+5.45],[-21,5.75,z0+5.45]);D.c('#c9ced0',.3).t(8).box(0,5.75,z0+5.45,42,.06,.08);for(const x of[-13,-4.5,5,13.5])srCar(C,x,z0+2.6,x<0?1.2:-1.2,{y:4.72,indoor:1});
  b.c('#16181b',.32).t(8,1.8).prism(ktOff(P,.15),8.4,y1,{bot:1});for(let i=0;i<=6;i++)b.c('#1b1e21',.35).t(8).box(x0+.3+i*(x1-x0-.6)/6,.1,z1-.35,.42,8.3,.5);
  xyG(b,'#93a3a6',3.75,1.5,.10).prism(P,y1,y1+18.75,{cap:0});xyM(b,'#dfe4e6',.35);xyBands(b,P,P,y1,y1+18.8,3.75,.34,.34);xyM(D,'#d3dadd',.35);xyBands(D,P,P,y1,y1+18.6,.75,.06,.30,{s:.75});xyFins(D,P,P,y1,y1+18.75,3,.07,.32);
  b.c('#cfd6d9',.35).t(8,1.4);xyScreen(b,ktOff(P,.1),ktOff(P,.1),y1+18.75,y1+20.6,.25);b.c('#85878a',.9).t(2).cap(P,y1+18.9);xyPlant(b,6,-7,14,6,y1+18.9,3);
  ltSolid(b,'sr_benz_w',9.4,9.0,z1+.17,9.2,0,.9,.10,4);ltSolid(b,'sr_benz_c',-9.5,9.0,z1+.17,3.6,0,.9,.08,3);
  // 轉角銀星圓盤
  b.push(x0+1.9,8.6,z1+.55);b.pushM(new T.Matrix4().makeRotationX(PI/2));b.c('#101214',.25).t(8,2).cyl(0,-.35,0,1.95,1.95,.5,40);b.c('#cdd3d6',.2).lathe(0,.12,0,[[1.98,-.1],[1.98,.06],[1.84,.06],[1.84,.02]],40);b.pop();b.pop();ltSolid(b,'sr_benz_s',x0+1.9,8.6,z1+.74,3.4,0,.9,.10,4);
  srPylon(C,21.2,12.0,1.7,6.6,'sr_benz_p','#121417',{kh:5.9,t:.42});srBed(C,-22,-8,12.8);srBed(C,6,18.8,12.8);srPark(C,-11,4.4,7,{f:.7});srPark(C,12,4.4,6,{f:.6});
  b.wall(P,0,30);srDone(C,33)},

// 台北保時捷中心（2020-09 開幕照片，石潭路 88 號）：弧形銀灰鋁板量體浮在退縮的玻璃一樓上，紅色 PORSCHE 立體字，右側玻璃加橫百葉
dealer_nh_porsche(S){const C=srOpen(S,{col:'#6b6d6e',t:[0,1]}),{b,D,L}=C,x0=-20,x1=20,z0=-12.6,yb=4.0,f=x=>2.0-3.4*Math.pow((x-6)/26,2),N=22,X=i=>lerp(x0,x1,i/N),yt=x=>lerp(9.4,11.2,(x-x0)/(x1-x0));
  srShow(C,{x0:x0+1,x1:x1-1,z0:z0+.4,z1:-1.7,h:3.85,fl:'#4a4b4d',bw:'#5a5e62',fr:'#1d2023',L:.9,R:.9,tr:9,key:'sr_por',kw:6,fc:'#2a2d30',door:4,cars:[[-15,-6,.5,0],[-8.8,-6.2,.3,0],[-2.4,-6,-.3,1],[9.4,-6.1,.4,0],[15.2,-6.1,-.5,0]]});
  // 弧形鋁板：逐段四邊形，板縫 2.4×1.2 m 由材質畫
  b.c('#aeb6bb',.30).t(8,1.25);let u=0;for(let i=0;i<N;i++){const a=X(i),c=X(i+1),l=Math.hypot(c-a,f(c)-f(a));b.quad([a,yb,f(a)],[c,yb,f(c)],[c,yt(c),f(c)],[a,yt(a),f(a)],u);u+=l}
  b.quad([x0,yb,z0],[x0,yb,f(x0)],[x0,yt(x0),f(x0)],[x0,yt(x0),z0]);b.quad([x1,yb,z0],[x0,yb,z0],[x0,yt(x0),z0],[x1,yt(x1),z0]);xyG(b,'#6f8a96',3.4,1.6,.08);b.quad([x1,yb,f(x1)],[x1,yb,z0],[x1,yt(x1),z0],[x1,yt(x1),f(x1)]);
  D.c('#c9cfd2',.35).t(8);for(let y=4.4;y<11;y+=.42)D.box(x1+.14,y,(z0+f(x1))/2,.22,.07,f(x1)-z0);b.c('#aeb6bb',.3).t(8);for(const z of[z0+.3,(z0+f(x1))/2,f(x1)-.2])b.box(x1+.12,yb,z,.34,7.1,.4);
  // 屋面、頂緣、底緣燈溝
  for(let i=0;i<N;i++){const a=X(i),c=X(i+1);b.c('#7d8285',.7).t(8,2).quad([a,yt(a)-.25,f(a)-.1],[c,yt(c)-.25,f(c)-.1],[c,yt(c)-.25,z0+.1],[a,yt(a)-.25,z0+.1]);b.c('#8f969a',.35).t(0).quad([a,yt(a),f(a)],[c,yt(c),f(c)],[c,yt(c),f(c)-.3],[a,yt(a),f(a)-.3]);b.c('#8d9397',.5).t(8,1.4).quad([c,yb,z0],[c,yb,f(c)],[a,yb,f(a)],[a,yb,z0]);b.c('#fff1da').t(7,-1.0).quad([c,yb-.02,f(c)-.75],[c,yb-.02,f(c)-.55],[a,yb-.02,f(a)-.55],[a,yb-.02,f(a)-.75])}
  for(const x of[-17,-10,-3,4,11,18])b.c('#8f969a',.4).t(8,1).box(x,.1,f(x)-1.0,.75,3.95,.75);
  ltSolid(b,'sr_por',6.2,7.0,f(6)+.10,11.5,0,.75,.28,6);ltText(b,'sr_por_c',-14.4,6.0,f(-14.4)+.45,5.2,-.24,.5);
  xyPlant(b,-6,-7,9,5,yt(-6)-.3,1.6);srPylon(C,-20.6,11.4,1.9,6.2,'sr_por_p','#8d9499',{kh:6.1,t:.6});
  L.island(b,srQ(-22.2,-12,9.6,13.2));srHedge(C,[[-18.6,12.05],[-12.8,12.05]],1.2,.6,1);srCones(C,-18,-13,10.3,5,1.1,.42);srPark(C,-5.5,5.6,8,{f:.9});srPark(C,14.4,5.6,5,{f:.7});
  b.wall(srQ(x0,x1,z0,.6),0,11);srDone(C,14)},

// Audi Centre Taipei（街景 2025-04，新湖三路 288 號）：灰色橫紋金屬浪板大牆，斜邊平行四邊形開口，屋頂一排斜鋼柱
dealer_nh_audi(S){const C=srOpen(S,{col:'#7a7b79',t:[0,1]}),{b,D,L}=C,x0=-21,x1=21,z0=-12.6,z1=1.6,H=8.9,yo=4.5,GR='#8c9194';
  const h4=(P)=>b.q4(P,P.map(p=>[p[1],p[0]+p[2]]));b.c(GR,.42).t(23,.30);
  const F=(a,c)=>h4([[...a[0],z1],[...a[1],z1],[...c[1],z1],[...c[0],z1]]);const BL=-16.4,BR_=12.2,TL=-13.6,TR=13.8;
  F([[x0,0],[BL,0]],[[x0,yo],[TL,yo]]);F([[BR_,0],[x1,0]],[[TR,yo],[x1,yo]]);F([[x0,yo],[x1,yo]],[[x0,H],[x1,H]]);
  h4([[x1,0,z1],[x1,0,z0],[x1,H,z0],[x1,H,z1]]);h4([[x0,0,z0],[x0,0,z1],[x0,H,z1],[x0,H,z0]]);h4([[x1,0,z0],[x0,0,z0],[x0,H,z0],[x1,H,z0]]);
  // 開口側壁與頂板
  const zi=z1-1.5;b.c('#c9cdcf',.4).t(8,1.2);b.quad([BL,0,z1],[BL,0,zi],[TL,yo,zi],[TL,yo,z1]);b.quad([BR_,0,zi],[BR_,0,z1],[TR,yo,z1],[TR,yo,zi]);b.quad([TL,yo,zi],[TR,yo,zi],[TR,yo,z1],[TL,yo,z1]);b.c('#fff3df').t(7,-1).box(0,yo-.05,z1-.7,25,.05,.16,0,{bot:1});
  srShow(C,{x0:-16.4,x1:13.9,z0:z0+.4,z1:zi,h:4.4,L:0,R:0,fr:'#c3c8ca',fl:'#8b8c8b',bw:'#d8dad9',fc:'#1f2225',key:'sr_audi_r',kw:5,door:7.6,df:'#9aa0a3',cars:[[-8.6,-4.6,.45,0],[-2.8,-4.8,.3,0],[3.2,-4.6,-.35,0]]});b.c('#c21f2a',.35).t(0).box(-13,.15,-3.6,3.4,2.2,2.2,.18);for(const x of[-9.6,-4.6,.4,5.4,10.4])b.c('#e6e8e7',.5).t(0).bar([[x,.1,zi-.5],[x+.9,4.4,zi-.5]],.42,.01),b.hex([[x-.2,.1,zi-.3],[x+.2,.1,zi-.3],[x+.2,.1,zi-.7],[x-.2,.1,zi-.7]],[[x+.7,4.4,zi-.3],[x+1.1,4.4,zi-.3],[x+1.1,4.4,zi-.7],[x+.7,4.4,zi-.7]]);
  b.c('#8d8f8d',.9).t(23,.45).cap(srQ(x0,x1,z0,z1),H-.35);b.c('#b4b9bb',.4).t(8);xyScreen(b,ktOff(srQ(x0,x1,z0,z1),.05),ktOff(srQ(x0,x1,z0,z1),.05),H-.12,H+.06,.35);
  // 屋頂斜鋼柱與橫桿
  D.c('#c6cbcd',.4).t(8);const n=11;for(let i=0;i<n;i++){const x=lerp(x0+1.2,x1-1.2,i/(n-1));D.tube([[x,H-.3,z1-1.4],[x+.55,H+1.75,z1-.5]],.075,8);D.tube([[x,H-.3,z1-3.4],[x+.5,H+1.45,z1-.62]],.045,6)}for(const[y,z,k]of[[H+1.7,z1-.52,.55],[H+.95,z1-.86,.36]])D.tube([[x0+1.2+k,y,z],[x1-1.2+k,y,z]],.05,6);xyPlant(b,-9,-8,12,5,H-.3,1.7);
  ltSolid(b,'sr_audi',-7.4,5.5,z1+.04,10.4,0,.8,.14,5);srPylon(C,-20.6,11.6,1.6,4.6,'sr_audi_p','#26292c',{kh:4.3,t:.4});
  L.island(b,srQ(-17.4,20.6,11.1,13.2));srHedge(C,[[-15,12.1],[18.4,12.1]],.8,.5);srPark(C,-7,5.8,6,{f:.6});srPark(C,12.4,5.8,5,{f:.9});
  // 充電樁
  for(const x of[8.6,13.8,19]){b.c('#dfe2e2',.4).t(8,.8).box(x,.1,2.55,.62,1.9,.42);b.c('#1c2023',.3).t(0).box(x,1.25,2.77,.42,.5,.02);D.c('#1c2023',.6).t(0).tube([[x+.3,1.4,2.7],[x+.55,.7,2.9],[x+.35,.9,3.0]],.03,6);ktTight(b,b.rect(x,2.55,.62,.42),0,2)}
  b.wall(srQ(x0,x1,z0,z1),0,H);srDone(C,12)},

// 台北依鎔德 BMW 內湖（街景 2025-05，舊宗路一段 36 號）：左側整片白牆，右側兩層玻璃盒，飛翼狀薄簷屋頂，玻璃內側 M 三色帶
dealer_nh_bmw(S){const C=srOpen(S,{col:'#8b8c89',t:[2,1.2]}),{b,D}=C,z0=-13.4,z1=2.2,xg=-3.5,x1=21.2,xw=-21.5,WH='#e4e5e3';
  const sh={x0:xg,x1,z0:z0+.3,z1,fr:'#8d9599',L:.35,R:1,side:WH,fl:'#c9c9c5',bw:'#e6e7e5',fc:'#d9dad8',key:'sr_bmw_e',kw:2.2};srShow(C,{...sh,h:4.9,cars:[[2.6,-3.6,.45,0],[9.2,-3.4,.3,0],[16.4,-3.8,-.5,0]]});srShow(C,{...sh,y:5.45,h:5.4,desk:0,tr:3.4,cars:[[4.4,-3.4,1.2,0],[14.6,-3.4,-1.2,0]]});
  b.c('#c9cdce',.4).t(8,1.4).prism(ktOff(srQ(xg,x1,z0+.3,z1),.16),4.98,5.5,{bot:1});b.c('#dfe1df',.5).t(0);for(const x of[2.6,9,15.4]){b.cyl(x,.1,z1-1.6,.26,.26,10.8,16)}
  // M 三色帶（貼在玻璃內側）
  for(const[y,h,c]of[[8.95,.26,'#5fa3d8'],[9.21,.26,'#24427f'],[9.47,.26,'#c5323b']]){b.c(c,.5).t(0);b.box((xg+x1)/2,y,z1-.16,x1-xg-.3,h,.02);b.box(x1-.16,y,(z0+z1)/2+3,.02,h,z1-z0-7)}
  // 飛翼屋頂：下緣寬、上緣內縮，邊緣薄
  {const A=[[xg-2.2,z1+3.0],[x1+2.6,z1+3.6],[x1+2.2,z0-.2],[xg-2.2,z0-.2]],y=q=>11.0+(q[1]>0?.55:0)+(q[0]>0?.35:0),a=A.map(q=>[q[0],y(q),q[1]]),e=a.map(q=>[q[0],q[1]+.14,q[2]]),t=ktOff(A,-2.6).map(q=>[q[0],12.35,q[1]]);b.c('#d5d8d8',.4).t(8,1.6).hex(a,e);b.c('#b9bebf',.45).t(8,1.6);for(let i=0;i<4;i++){const j=(i+1)%4;b.quad(e[i],e[j],t[j],t[i])}b.quad(t[0],t[1],t[2],t[3]);b.c(WH,.5).t(0).prism(srQ(xg,x1,z0+.3,z1-.1),10.85,11.5,{cap:0})}
  // 白牆量體與玻璃樓梯間
  b.c(WH,.72).t(0).prism(srQ(xw,xg-3.4,z0,z1-1.2),0,12.6,{cap:0});srRoof(C,srQ(xw,xg-3.4,z0,z1-1.2),12.6,{ph:.6,col:WH});xyG(b,'#7d959e',4.1,1.7,.07).prism(srQ(xg-3.4,xg,z0+.4,z1-3),0,12.3);xyM(b,'#9aa2a5');for(const y of[4.05,8.1])b.box(xg-1.7,y,z1-2.95,3.4,.16,.2);b.c(WH,.7).t(0).box(xg-.05,0,z1-1.3,.5,11.2,3.6);
  D.c('#c4c6c4',.8).t(0);for(const y of[4.2,8.4])D.box((xw+xg-3.4)/2,y,z1-1.19,xg-3.4-xw,.025,.02);D.box(-14.6,0,z1-1.19,.025,12.6,.02);
  // 入口雨遮、拉桿、門
  b.c('#8d9599',.35).t(8,1).box(xg-1.9,3.35,z1-.7,5.4,.18,4.6,0,{bot:1});dlGlassQuad(b,[xg-4.6,3.6,z1+1.6],[xg+.8,3.6,z1+1.6],[xg+.8,3.6,z1-3],[xg-4.6,3.6,z1-3]);for(const x of[xg-4.3,xg+.5])D.c('#8d9599',.35).t(8).tube([[x,3.5,z1+1.4],[x,5.6,z1-1.2]],.035,6);D.c('#6f777b',.4).t(0);for(const u of[-3.1,-1.7,-.3])D.box(xg+u,.1,z1-2.9,.08,2.7,.12);
  ltSolid(b,'sr_bmw_e',-15,9.2,z1-1.16,3.0,0,.9,.12,4);b.c('#eff0ef',.4).t(0).box(4.4,4.75,z1+1.0,7.6,1.24,.22);for(const x of[1.2,7.6])b.c('#8d9599',.4).t(8).box(x,5.1,z1+.4,.12,.12,1.2);ltText(b,'sr_bmw_nh',4.4,5.37,z1+1.12,7.5,0,.7,1.19);
  srCones(C,-20.6,-8.6,z1+.2,11,2.0,.5);b.c('#6f706d',.85).t(2,.8).box(-14.6,.1,z1+1.0,13.4,.26,.16);srPylon(C,21.6,11.8,1.3,4.6,'sr_bmw_f','#175a9f',{kh:4.5,t:.36});for(let i=0;i<4;i++)srBanner(C,-22+i*2.0,12.6,'sr_bmw_f');srPark(C,-9.5,7.3,6,{f:.5});srPark(C,12.4,8.2,5,{f:.6});srBed(C,2,20.4,z1+2.2,{w:.8,h:.2,hh:.5});
  b.wall(srQ(xw,x1,z0,z1),0,12);srDone(C,15)},

// Honda Cars 內湖（街景 2025-05，港墘路 219 號）：深色玻璃外罩鋼構格架，銀色長招牌橫貫，屋頂斜玻璃
dealer_nh_honda(S){const C=srOpen(S,{col:'#a8877a',t:[25,.45]}),{b,D}=C,x0=-19.5,x1=19.5,z0=-12.6,z1=-.4,zs=z1+1.15,ST='#9aa3a8';
  srShow(C,{x0,x1,z0:z0+.2,z1,h:4.4,L:.7,R:.7,fr:'#3a4146',fl:'#b9b8b3',key:'sr_hon',kw:5,fc:'#d9dad8',door:-8,cars:[[-15,-4.4,.5,0],[-2.4,-4.6,.3,0],[4.6,-4.4,-.35,0],[13,-4.6,-.5,0]]});
  xyG(b,'#3d4a51',3.9,1.6,.05).prism(srQ(x0,x1,z0,z1),4.6,8.5,{cap:0});b.c('#d9dad7',.6).t(8,1.4).prism(srQ(x0-.1,x1+.1,z0-.1,z0+5.4),4.6,10.2,{cap:0});srRoof(C,srQ(x0-.1,x1+.1,z0-.1,z0+5.4),10.2,{ph:.6,col:'#d9dad7'});
  // 鋼構格架：直管、橫管、K 撐、細格
  const n=8,X=i=>lerp(x0-.2,x1+.2,i/n);b.c(ST,.35).t(8,.8);for(let i=0;i<=n;i++){b.cyl(X(i),.1,zs,.13,.13,8.6,12);b.c('#77736b',.9).t(0).cyl(X(i),.1,zs,.26,.24,.3,12);b.c(ST,.35).t(8,.8);D.c(ST,.35).t(8,.8);for(const y of[2.9,6.6,8.5])D.tube([[X(i),y,zs],[X(i),y,z1]],.05,6)}
  for(const y of[2.9,4.55,6.6,8.55])b.tube([[X(0),y,zs],[X(n),y,zs]],.075,8);D.c('#aab2b6',.35).t(8,.6);for(let i=0;i<n;i++){const a=X(i),c=X(i+1),m=(a+c)/2;D.tube([[a,8.5,zs],[m,6.65,zs],[c,8.5,zs]],.038,6);D.box(m,.1,zs,.05,8.4,.05);for(const y of[7.25,7.9])D.box(m,y,zs,c-a,.035,.035)}
  // 斜玻璃屋頂
  {const y0=8.6,y1=10.1,za=zs,zb=z0+5.5;dlGlassQuad(b,[X(0),y0,za],[X(n),y0,za],[X(n),y1,zb],[X(0),y1,zb]);b.c(ST,.35).t(8,.8);for(let i=0;i<=n;i++)b.tube([[X(i),y0,za],[X(i),y1,zb]],.07,6);D.c(ST,.35).t(8);for(let k=1;k<5;k++)D.tube([[X(0),lerp(y0,y1,k/5),lerp(za,zb,k/5)],[X(n),lerp(y0,y1,k/5),lerp(za,zb,k/5)]],.04,6);b.c('#6d7478',.8).t(8,1.6).cap(srQ(x0,x1,z0+5.4,z1),8.5)}
  b.c('#c9ced1',.28).t(8,2).box(0,4.72,zs+.12,39.8,1.35,.34,0,{bot:1});b.c('#8d959a',.35).t(0).box(0,4.66,zs+.12,39.9,.08,.4,0,{bot:1}).box(0,6.05,zs+.12,39.9,.08,.4);ltSolid(b,'sr_hon',-14.4,5.4,zs+.3,4.6,0,.8,.10,4);ltSolid(b,'sr_hon_nh',7.2,5.4,zs+.3,8.6,0,.6,.06,3);
  srPylon(C,19.6,11.4,1.5,5.2,'sr_hon_p','#cf2027',{kh:4.36,t:.4});srBed(C,-3,18.6,3.0,{w:1,h:.18,hh:.6});srBed(C,-18.6,-10.6,3.0,{w:1,h:.18,hh:.6});srPark(C,-10,8.4,7,{f:.6});srPark(C,9.8,8.4,5,{f:.7});
  b.wall(srQ(x0-.3,x1+.3,z0,zs+.2),0,10);srDone(C,13)},

// Lexus 內湖營業所（街景 2025-04，瑞光路 28 號；正面被樹遮住，樓上依側面推定）：挑高玻璃展廳、深色門楣，上方白色鋁板水平長窗加銀色遮陽橫條
dealer_nh_lexus(S){const C=srOpen(S,{col:'#8f8d87',t:[2,1.1]}),{b,D}=C,x0=-21,x1=21,z0=-12.6,z1=-.2,WH='#dcdedd';
  srShow(C,{x0:x0+.5,x1:x1-.5,z0:z0+.3,z1:z1-.5,h:6.3,nb:16,tr:3.1,L:.8,R:.8,fr:'#7d868a',fl:'#b8b4aa',bw:'#4a4540',fc:'#23211f',key:'sr_lex',kw:7,door:3,cols:6,cars:[[-15.4,-4.6,.5,0],[-8,-4.8,.3,0],[-1,-4.8,-.3,0],[9,-4.6,.35,0],[16,-4.8,-.5,0]]});
  srBand(b,x0-.2,x1+.2,z1,6.4,1.5,.6,'#191b22',{r:.3,ed:'#3a3d45'});ltSolid(b,'sr_lex',-13.4,7.16,z1+.62,7.2,0,.9,.12,4);ltSolid(b,'sr_lex_nh',15.6,7.1,z1+.62,4,0,.8,.08,3);
  srBody(C,x0,x1,z0,z1,7.9,5,3.7,{n:7,pw:.45,ew:.8,sl:1.35,hd:.35,dp:.35,m:5,col:WH,t:[8,1.5],fr:'#59646a'},{n:3,pw:.45,ew:1,sl:1.35,hd:.35,m:4,col:WH,t:[8,1.5]},{gl:'#537482',rf:{tank:1,ph:1.2}});
  D.c('#c3cacd',.32).t(8,1);for(let k=0;k<5;k++){for(const q of[.20,.62,1.04])D.box(0,7.9+k*3.7+q,z1+.52,x1-x0+.2,.05,.24);for(let i=0;i<=7;i++)D.box(lerp(x0+.4,x1-.4,i/7),7.9+k*3.7+.1,z1+.3,.06,1.1,.62)}
  // 前方花台、台階
  srBed(C,-20.6,-.6,4.0,{w:1.4,h:.7,hh:.6});srBed(C,6.6,20.6,4.0,{w:1.4,h:.7,hh:.6});b.c('#aeaaa1',.8).t(2,1).box(3,.1,1.4,6,.08,2.6);for(const x of[.2,5.8])D.c('#c9ced0',.3).t(8).tube([[x,.1,2.6],[x,1.0,2.6],[x,1.0,.4],[x,.1,.4]],.03,6);srPylon(C,-21.4,11.8,1.6,5.4,'sr_lex_p','#15171d',{kh:4.65,t:.42});srPark(C,-8,9.2,7,{f:.7});srPark(C,13,9.2,4,{f:.7});
  b.wall(srQ(x0,x1,z0,z1),0,27);srDone(C,30)},

// Toyota 士林營業所（街景 2025-02，文昌路 69 號）：三層白色樓房、深窗，白色弧形門楣從左側深灰肋板旁掃過
dealer_cd_toyota(S){const C=srOpen(S,{col:'#9d9a92',t:[25,.4]}),{b,D}=C,x0=-20.5,x1=20.5,z0=-12.6,z1=-.6,WH='#dde1e2';
  srShow(C,{x0:x0+.3,x1:x1-.3,z0:z0+.3,z1:z1-.4,h:4.2,L:.6,R:.6,key:'sr_toy_e',kw:3,fc:'#7e1a20',door:-4.6,cols:5,cars:[[-15.4,-4.6,.5,0],[-9.6,-4.8,.35,0],[2.6,-4.6,-.3,0],[9.2,-4.8,.35,0],[15.6,-4.6,-.5,0]]});
  srBody(C,x0,x1,z0,z1,6.0,2,3.7,{n:6,pw:1.5,ew:1.6,sl:1.0,hd:.8,dp:.65,m:3,col:WH,t:[25,.3],tr:.68,fr:'#59636a'},{n:3,pw:1.4,ew:1.2,sl:1.0,hd:.8,m:3,col:WH,t:[25,.3]},{rf:{tank:1}});b.c(WH,.62).t(25,.3).box(-15.5,13.4,-8.4,6,3.6,6);
  // 左：深灰肋板；中：弧形白色立板；右：白色弧面門楣
  b.c('#565b60',.45).t(23,.24).prism(srQ(x0-.3,-8.4,z1-.3,z1+.8),4.3,6.3,{top:srQ(x0-.3,-7.0,z1-.3,z1+1.15),bot:1});ltSolid(b,'sr_toy_sl',-15.4,5.3,z1+1.0,5,0,.8,.08,3);
  {const N=10,at=k=>{const t=k/N;return[lerp(-8.6,-5.2,t*t),lerp(.1,7.4,t)]};b.c('#eceded',.3).t(8,2);for(let k=0;k<N;k++){const p=at(k),q=at(k+1),e=1.25,d=.55+k/N*1.1,d2=.55+(k+1)/N*1.1;b.quad([p[0],p[1],z1+d],[p[0]+e,p[1],z1+d],[q[0]+e,q[1],z1+d2],[q[0],q[1],z1+d2]);b.quad([p[0]+e,p[1],z1+d],[p[0]+e,p[1],z1-.3],[q[0]+e,q[1],z1-.3],[q[0]+e,q[1],z1+d2]);b.quad([p[0],p[1],z1-.3],[p[0],p[1],z1+d],[q[0],q[1],z1+d2],[q[0],q[1],z1-.3])}b.box(-4.57,7.4,z1+.7,1.25,.08,2.0)}
  b.c('#eceded',.3).t(8,1.8);{const N=16;for(let i=0;i<N;i++){const X=k=>lerp(-4.0,x1+.4,k/N),e=k=>.65+.9*Math.pow(1-k/N,2),yb=k=>4.35+.35*Math.pow(1-k/N,2),A=X(i),B=X(i+1),a=e(i),c=e(i+1);b.quad([A,yb(i),z1+a],[B,yb(i+1),z1+c],[B,6.1,z1+c+.3],[A,6.1,z1+a+.3]);b.quad([A,6.1,z1+a+.3],[B,6.1,z1+c+.3],[B,6.1,z1-.2],[A,6.1,z1-.2]);b.quad([B,yb(i+1),z1-.2],[B,yb(i+1),z1+c],[A,yb(i),z1+a],[A,yb(i),z1-.2])}b.quad([x1+.4,4.35,z1+.65],[x1+.4,4.35,z1-.2],[x1+.4,6.1,z1-.2],[x1+.4,6.1,z1+.95])}
  ltSolid(b,'sr_toy',6.4,5.35,z1+1.14,7.4,0,.8,.18,5);ltSolid(b,'sr_toy_kd',17,5.25,z1+.86,3,0,.6,.10,3);ltText(b,'sr_toy_e',-5.4,5.3,z1+1.40,1.1,0,.7);
  srPylon(C,20.8,11.6,1.5,5.0,'sr_toy_p','#c8202a',{kh:4.36,t:.42});srBed(C,-20.4,-7,12.6,{h:.25});srBed(C,0,18.6,12.6,{h:.25});srPark(C,-12.4,4.2,6,{f:.8});srPark(C,9,4.2,8,{f:.8});
  b.wall(srQ(x0,x1,z0,z1),0,14.5);srDone(C,19)},

// Honda Cars 士林（2024-05 開幕照片，福國路 201 號）：淺灰白六層，深灰外框，右側樓梯塔頂著大簷平頂，一樓白磚與銀色雨庇
dealer_cd_honda(S){const C=srOpen(S,{col:'#7f807d',t:[2,1.1]}),{b,D}=C,x0=-20,xm=11,x1=19.5,z0=-12.6,z1=-.6,WH='#dfe0de',GY='#8f969b';
  srShow(C,{x0:x0+.4,x1:xm,z0:z0+.3,z1:z1-.5,h:4.9,L:.7,R:0,key:'sr_hon',kw:5,fc:'#dcdddb',fr:'#5f676c',door:1.5,df:'#b9bfc2',cars:[[-15.4,-4.6,.5,0],[-9,-4.8,.3,0],[-3.4,-4.6,-.3,0],[7,-4.8,-.4,0]]});
  srBody(C,x0,xm,z0,z1,6.3,4,3.5,{n:6,pw:1.5,ew:1.7,sl:1.0,hd:.7,dp:.4,m:2,col:WH,t:[8,1.6],tr:.7,fr:'#4d565b'},{n:3,pw:1.6,ew:1.4,sl:1.0,hd:.7,m:2,col:WH,t:[8,1.6]},{no:1,rf:{ph:1.2,tank:1}});
  // 深灰外框（左緣、頂緣）與頂部露空格架
  b.c(GY,.45).t(8,1.4).box(x0+.35,6.3,z1+.12,1.2,15.0,.5).box((x0+xm)/2,20.3,z1+.12,xm-x0,1.2,.5,0,{bot:1}).box(x0-.12,20.3,(z0+z1)/2,.5,1.2,z1-z0+.4,0,{bot:1});b.c(WH,.5).t(0);for(let i=0;i<=6;i++)b.box(lerp(x0+.4,xm-.4,i/6),21.4,z1-.1,.35,1.3,.35);b.box((x0+xm)/2,22.7,z1-.1,xm-x0,.35,.5,0,{bot:1});
  // 樓梯塔：直條窗、大簷平頂
  b.c(WH,.55).t(8,1.6).prism(srQ(xm,x1,z0+1,z1+.6),5.2,26,{cap:0});b.c(GY,.45).t(8,1.4).box(xm+.35,5.2,z1+.62,.7,20.8,.3);for(let k=0;k<6;k++){const y=6.6+k*3.4;b.c('#4b5a62',.12).t(1,1.6).box(xm+3,y,z1+.6,1.5,1.7,.08).box(xm+6,y,z1+.6,1.5,1.7,.08);D.c('#4d565b',.4).t(0).box(xm+3,y+1.1,z1+.65,1.5,.05,.05).box(xm+6,y+1.1,z1+.65,1.5,.05,.05).box(xm+3,y,z1+.65,.05,1.7,.05).box(xm+6,y,z1+.65,.05,1.7,.05);b.c('#4b5a62',.12).t(1,1.6).box(x1,y,-6,.08,1.7,4.6)}
  b.c('#c9cdcd',.5).t(8,1.4).prism(ktOff(srQ(xm,x1,z0+1,z1+.6),.4),26,26.5,{top:ktOff(srQ(xm,x1,z0+1,z1+.6),1.9),bot:1});b.c(GY,.4).t(8).prism(ktOff(srQ(xm,x1,z0+1,z1+.6),1.9),26.5,26.95,{top:ktOff(srQ(xm,x1,z0+1,z1+.6),1.7)});xyM(b,'#c3c7c7').box((xm+x1)/2,26.95,-6.5,4,1.6,4);
  // 一樓右側：白磚牆＋保養入口
  b.c('#e6e7e5',.35).t(25,.8).prism(srQ(xm+6.6,x1,z0+1,z1+.6),0,5.2,{cap:0});b.box(xm+.4,0,z1-.2,.8,5.2,1.6);b.box(xm+3.7,4.1,z1+.1,5.8,1.1,1.0,0,{bot:1});srRoll(C,xm+3.7,.1,z1+.4,5.6,3.7,{op:.8});ltSolid(b,'sr_svc',xm+4,4.68,z1+.62,3.2,0,.7,.08,3);
  srBand(b,x0-.3,xm+.2,z1,5.0,1.25,1.3,'#d3d7d9',{r:.28,ed:'#a4abaf'});ltSolid(b,'sr_hon_sl',-9.6,5.62,z1+1.32,8.4,0,.7,.07,3);b.c('#e9ebea',.35).t(8,1.4).box(1.5,5.0,z1+1.3,5.6,2.2,1.6,0,{bot:1});ltSolid(b,'sr_hon_e',1.5,6.1,z1+2.12,1.8,0,.8,.10,4);for(const x of[-1.1,4.1])b.c('#d3d7d9',.3).t(8).box(x,.1,z1+1.8,.34,4.9,.34);
  srPylon(C,-20.4,11.6,1.5,5.2,'sr_hon_p','#cf2027',{kh:4.36,t:.4});srBed(C,-18,-7,12.6);srPark(C,-10.6,5.2,7,{f:.7});srPark(C,8,9.6,4,{f:.5});
  b.wall(srQ(x0,x1,z0,z1+.6),0,26);srDone(C,30)},

// Mazda 北達濱江（街景 2022-08，濱江街 246 號）：黑色單層展間、白色細框、橫百葉女兒牆，前庭石磚、三公尺寬黑色立牌
dealer_bj_mazda(S){const C=srOpen(S,{col:'#9c988d',t:[25,.32]}),{b,D}=C,x0=-10.5,x1=17,z0=-11.6,z1=-1.6,BK='#1c1f23';
  srShow(C,{x0:x0+.5,x1:x1-.5,z0:z0+.3,z1:z1-.8,h:3.75,L:.7,R:.7,fr:'#111315',fl:'#8a8781',bw:'#3a342f',fc:'#17191c',key:'sr_maz',kw:5,tr:9,door:3.2,cars:[[-6.6,-5.8,.45,0],[-.6,-6,.3,0],[8,-5.8,-.35,0],[13.4,-6,-.5,0]]});
  b.c(BK,.34).t(8,1.8).prism(srQ(x0,x1,z0,z1),3.85,5.2,{bot:1,cap:0});b.c('#e4e6e6',.4).t(0).prism(ktOff(srQ(x0,x1,z0,z1),.12),5.2,5.62,{bot:1,cap:0});for(const x of[x0-.02,x1+.02])b.box(x,0,z1-.5,.5,5.4,1.3);b.c('#2a2e33',.5).t(0);for(let i=0;i<4;i++)b.prism(ktOff(srQ(x0,x1,z0,z1),.10-i*.05),5.66+i*.20,5.78+i*.20,{bot:1,cap:0});b.prism(ktOff(srQ(x0,x1,z0,z1),-.35),5.5,6.42);D.c('#c9cccb',.5).t(8,.8);for(const x of[-4,-1.6,9])D.box(x,6.42,-8,1.6,1.1,1.0);
  ltSolid(b,'sr_maz',-6.4,4.55,z1+.03,4.4,0,.9,.07,3);ltSolid(b,'sr_maz_n',14.4,4.5,z1+.03,1.7,0,.8,.05,3);
  // 左側較低的保養廠
  b.c('#2b2f34',.45).t(23,.3).prism(srQ(-18.4,x0-.2,z0,z1-1.2),0,4.4);b.c('#e4e6e6',.4).t(0).prism(ktOff(srQ(-18.4,x0-.2,z0,z1-1.2),.08),4.0,4.3,{bot:1,cap:0});srRoll(C,-14.5,.1,z1-1.0,4.6,3.2,{op:.7});
  // 立牌
  b.c('#8d8981',.85).t(2,.8).box(-15.6,.1,9.6,4.6,.75,1.7);b.c(BK,.3).t(8,3).box(-15.6,.85,9.6,3.0,7.6,.7);for(const s of[0,PI])ltText(b,'sr_maz_p',-15.6,6.9,9.6+(s?-1:1)*.37,2.3,s,.9);ktTight(b,b.rect(-15.6,9.6,4.6,1.7),0,8.5);
  // 右側圍牆
  b.c('#b9bdbf',.6).t(23,.5).box(18.7,.1,1,.16,2.2,20);ktTight(b,b.rect(18.7,1,.3,20),0,2.3);srPark(C,6,3.4,7,{f:.6});srPark(C,-13.8,2.4,3,{f:.6});
  b.wall(srQ(-18.4,x1,z0,z1),0,6.4);srDone(C,10)},

// Ford 九和濱江（街景 2025-02，自高架俯看；一樓店面依品牌推定）：白與灰藍橫條，右側方塔頂端橢圓標，臨路高桿招牌
dealer_bj_ford(S){const C=srOpen(S,{col:'#9a978e',t:[25,.4]}),{b,D}=C,x0=-20.5,xm=12.6,x1=19.4,z0=-13.6,z1=-.8,WH='#dfe4e7',BL='#8b9cb0';
  srShow(C,{x0:x0+.3,x1:xm,z0:z0+.3,z1:z1-.5,h:4.2,L:.6,R:0,fl:'#c4c3be',key:'sr_ford_o',kw:3.6,fc:'#123f8c',door:-4,cars:[[-15.4,-5,.5,0],[-9.4,-5.2,.3,0],[1.6,-5,-.3,0],[7.6,-5.2,-.5,0]]});
  srBand(b,x0-.2,xm+.1,z1,4.3,1.5,.7,'#123f8c',{r:.35,ed:'#dfe4e8'});ltSolid(b,'sr_ford_o',-14.6,5.06,z1+.72,3.2,0,.9,.08,3);ltSolid(b,'sr_ford_n',4.6,5.0,z1+.72,5.2,0,.8,.06,3);
  srBody(C,x0,xm,z0,z1,5.8,2,3.9,{n:7,pw:1.2,ew:1.4,sl:1.15,hd:.7,dp:.5,m:3,col:WH,t:[25,.4],sc:BL,tr:.7,fr:'#5a646b'},{n:3,pw:1.3,ew:1.4,sl:1.15,hd:.7,m:3,col:WH,t:[25,.4],sc:BL},{no:1,rf:{tank:1}});
  // 停車平台層：頂樓露空格柵
  b.c(WH,.6).t(25,.4);for(let i=0;i<=7;i++)b.box(lerp(x0+.35,xm-.35,i/7),14.7,z1-.35,.6,2.3,.5);b.box((x0+xm)/2,17.0,z1-.35,xm-x0,.6,.7,0,{bot:1}).box(x0+.35,17.0,(z0+z1)/2,.7,.6,z1-z0,0,{bot:1});for(const z of[z0+.4,-9,-5])b.box(x0+.35,14.7,z,.5,2.3,.6);
  // 方塔：白與灰藍橫條
  const TP=srQ(xm,x1,z0+2,z1+1.2);for(let k=0;k<12;k++)b.c(k&1?BL:WH,.6).t(25,.4).prism(TP,k*1.7,(k+1)*1.7,{cap:0});srRoof(C,TP,20.4,{ph:.9,col:WH,plant:0,ac:0});for(const[x,z,ry]of[[(xm+x1)/2,z1+1.28,0],[x1+.08,-5,PI/2],[xm-.08,-5,-PI/2]])ltSolid(b,'sr_ford_o',x,18.6,z,4.6,ry,.9,.14,4);for(let k=0;k<4;k++){b.c('#4b5a62',.12).t(1,1.4).box(xm+3.4,6.4+k*2.9,z1+1.2,1.3,1.5,.08);D.c('#cfd2d1',.6).t(0).box(xm+3.4,6.3+k*2.9,z1+1.26,1.6,.1,.2)}srRoll(C,xm+3.4,.1,z1+1.3,4.8,3.5,{op:.25,glass:1});
  // 高桿橢圓招牌
  {const x=-20,z=11.4;b.c('#8f8c85',.85).t(2,.8).box(x,0,z,1.6,.5,1.6);b.c('#b8bfc4',.35).t(8).cyl(x,.5,z,.24,.19,7.2,14);b.push(x,8.7,z);b.pushM(new T.Matrix4().makeRotationX(PI/2));b.pushM(new T.Matrix4().makeScale(1,1,.44));b.c('#dfe4e8',.35).t(8,1.2).cyl(0,-.22,0,2.35,2.35,.44,40).lathe(0,-.22,0,[[0,0],[2.35,0]],40);b.pop();b.pop();b.pop();for(const s of[0,PI])ltText(b,'sr_ford_o',x,8.7,z+(s?-1:1)*.24,4.5,s,.9);ktTight(b,b.rect(x,z,1.6,1.6),0,10)}
  srPark(C,-7,3.8,8,{f:.8});srPark(C,9.5,9.8,5,{f:.6});srBed(C,-17,-4,12.9,{h:.25});b.wall(srQ(x0,x1,z0,z1+1.2),0,20);srDone(C,24)},

// Nissan 裕信濱江（街景 2025-04，濱江街 213 號）：銀色鋁板五層、整排推窗，紅色方框入口與紅柱，右側維修入口
dealer_bj_nissan2(S){srNissan(S,{x0:-19.6,xs:10.6,x1:19.6,z0:-9.4,z1:1.0,nF:4})},

// 國都 Lexus 濱江服務廠（街景 2025-04，濱江街 235–251 號）：白色格子樓房深窗，深藍黑門楣，左側玻璃捲門、右側車道口
dealer_bj_lexus(S){const C=srOpen(S,{col:'#a19f98',t:[25,.32]}),{b,D}=C,x0=-17.5,xm=10,x1=17.5,z0=-10.8,z1=-.4,WH='#dde1e3';
  srShow(C,{x0:-5,x1:xm-.4,z0:z0+.3,z1:z1-.6,h:4.1,L:0,R:0,fr:'#3a3f44',fl:'#a8a59c',bw:'#4a4540',fc:'#23211f',key:'sr_lex',kw:4,door:7.4,cars:[[-1.6,-5,.45,0],[4,-5.2,-.4,0]]});
  b.c(WH,.6).t(25,.6).prism(srQ(x0,-5,z0,z0+.4),0,4.3,{cap:0});b.prism(srQ(x0,x0+.4,z0,z1),0,4.3,{cap:0});for(const x of[-17,-13.9,-5.2,xm-.1])b.box(x,0,z1-.35,.8,4.3,.9);xyG(b,'#6f9aa0',4.2,1.3,.04).box(-15.45,.1,z1-.6,2.4,4.2,.12);srRoll(C,-9.55,.1,z1-.3,7.6,3.5,{glass:1});b.c(WH,.6).t(25,.6).box(-9.55,3.6,z1-.4,7.9,.8,.5,0,{bot:1});
  srRoll(C,13.7,.1,z1-.3,5.6,3.4,{op:1});b.c(WH,.6).t(25,.6).prism(srQ(16.6,x1,z0,z1),0,4.4,{cap:0});b.prism(srQ(xm+.1,x1,z0,z0+.4),0,4.4,{cap:0});b.box(13.6,3.5,z1-.4,6.8,.9,.6,0,{bot:1});b.box(xm+.45,0,z1-.35,.7,4.4,.9);
  srBand(b,x0-.2,x1+.2,z1,4.35,1.75,.5,'#1a1d29',{r:.28,ed:'#34384a'});ltSolid(b,'sr_lex',-12.6,5.24,z1+.52,7.0,0,.9,.12,4);ltSolid(b,'sr_lex_bj',13.2,5.2,z1+.52,4.2,0,.8,.08,3);
  srBody(C,x0,xm,z0,z1,6.1,3,3.8,{n:7,pw:.95,ew:1.0,sl:.95,hd:.6,dp:.75,m:3,col:WH,t:[25,.6],tr:.66,fr:'#6a747a'},{n:3,pw:1.1,ew:1.0,sl:.95,hd:.6,m:3,col:WH,t:[25,.6]},{no:1,rf:{tank:1}});
  // 右側實牆＋玻璃磚直帶
  b.c(WH,.62).t(25,.9).prism(srQ(xm,x1,z0,z1-.1),6.1,17.5,{cap:0});srRoof(C,srQ(xm,x1,z0,z1-.1),17.5,{ph:1.1,col:WH,plant:0,ac:0});for(let k=0;k<3;k++){const y=6.9+k*3.8;b.c('#5b6a70',.2).t(25,.2).box(13.8,y,z1-.1,1.1,2.5,.08);D.c('#c6c8c5',.6).t(0).box(13.8,y-.1,z1-.02,1.4,.1,.2).box(13.7,y+3.0,z1-.06,7.4,.10,.12)}
  srBed(C,10.6,16.8,2.6,{w:1.3,h:.7,col:'#d3d3ce'});srPylon(C,17.0,9.8,1.3,4.2,'sr_lex_p','#15171d',{kh:3.75,t:.4});for(const x of[-1.4,.2]){D.c('#2f5a3a',.7).t(0).box(x-6.2,.25,1.0,1.3,1.0,.9);D.c('#274c31',.7).box(x-6.2,1.25,1.0,1.36,.1,1.0)}srPark(C,2.6,3.0,5,{f:.8});srPark(C,-12,8.6,3,{f:.6});
  b.wall(srQ(x0,x1,z0,z1),0,17.5);srDone(C,21)},

// 台北汎德 BMW 濱江（街景 2025-02，濱江街 337–339 號）：四層白樓、每層雙線外挑薄簷、藍色直窗、右段橫百葉，白色長招牌與一排藍旗
dealer_bj_bmw(S){const C=srOpen(S,{col:'#85868a',t:[0,1]}),{b,D}=C,x0=-25,x1=25,z0=-13.6,z1=-1.4,WH='#e6e8e7',P=srQ(x0,x1,z0,z1);
  srShow(C,{x0:x0+.6,x1:5.4,z0:z0+.3,z1:z1-.8,h:4.5,L:.8,R:0,fr:'#6f787d',fl:'#c4c4c0',fc:'#d9dad8',key:'sr_bmw_e',kw:2.2,door:-2.4,df:'#e6e8e7',cols:5,cars:[[-20,-5.8,.5,0],[-13.6,-6,.3,0],[-7.6,-5.8,-.3,0],[2.4,-6,-.5,0]]});srShow(C,{x0:17.2,x1:x1-.6,z0:z0+.3,z1:z1-.8,h:4.5,L:0,R:.8,fr:'#6f787d',desk:0,key:'sr_bmw_e',kw:1.4,cars:[[21,-5.6,.5,0]]});
  b.c(WH,.6).t(8,1.8).prism(srQ(5.4,17.2,z0,z1-.3),0,4.7,{cap:0});
  for(let k=0;k<3;k++){const y=4.9+k*4.05,h=4.05;b.push(0,0,z1);
    xyG(b,'#486480',h,1.5,.03).box((x0+6)/2,y,-.55,6-x0-.6,h,.1);b.c(WH,.55).t(8,2.2);const n=8,u=(5.6-(x0+.3))/n;for(let i=0;i<n;i++)b.box(x0+.3+i*u+u*.76,y,-.28,u*.50,h,.5);b.box(x0+.15,y,-.28,.5,h,.5);b.box(11.4,y,-.15,11.2,h,.6);
    b.c('#59656c',.4).t(0).box(21,y,-.5,7.8,h,.1);b.c('#c3c9cc',.35).t(8,1);for(let j=0;j<11;j++)b.box(21,y+.55+j*.30,-.16,7.8,.07,.34);b.box(17.1,y,-.2,.25,h,.5).box(24.8,y,-.2,.25,h,.5);D.c('#5d6b73',.4).t(0);for(let i=0;i<n;i++)D.box(x0+.3+i*u+u*.26,y+1.1,-.46,u*.5,.06,.1);b.pop()}
  // 其餘三面
  xyW(b,WH,4.05,3.6,.5,.4).prism(srQ(x0+.05,x1-.05,z0,z1-.6),4.9,17.05,{cap:0});
  // 雙線薄簷（四面外挑）
  for(let k=0;k<4;k++){const y=4.65+k*4.05;b.c('#c5cbce',.35).t(8,2);b.prism(ktOff(P,1.25),y,y+.11,{bot:1});b.prism(ktOff(P,.95),y+.36,y+.46,{bot:1});b.c('#e2e5e5',.4).prism(ktOff(P,.12),y+.11,y+.36,{cap:0});D.c('#aab1b5',.4).t(8);for(let i=0;i<=16;i++)D.box(lerp(x0,x1,i/16),y+.1,z1+.6,.06,.27,.9)}srRoof(C,ktOff(P,-.3),17.25,{ph:.8,col:WH,tank:1,ac:6});
  b.c('#f3f4f3',.4).t(0).box(8.4,4.35,z1+1.38,18,1.5,.3,0,{bot:1});ltText(b,'sr_bmw_bj',8.4,5.1,z1+1.55,17.6,0,.8,1.42);ltSolid(b,'sr_bmw_e',11.4,14.9,z1+.2,2.6,0,.9,.12,4);
  b.c('#e6e8e7',.5).t(8).box(-2.4,3.0,z1+.4,4.4,.3,2.6,0,{bot:1});for(let i=0;i<6;i++)srBanner(C,-26+i*1.95,13.2,'sr_bmw_f',6.8);srPark(C,-13.6,3.2,8,{f:.9});srPark(C,12.6,3.2,8,{f:.9});srPark(C,8,11.4,8,{f:.6});srBed(C,20.8,26.6,13.0,{h:.25});
  b.wall(P,0,18);srDone(C,22)},

// ── 汐止大同路一段（Costco 兩側與對面），街景 2024-01～2025-12 ──
// Honda Cars 汐止（156-2 號）：左側挑高車道口、中段三層鋼構格架展廳、右側 Service 廠房，白色斜格紋板，銀色立牌
dealer_xz_honda(S){const C=srOpen(S,{col:'#9fa6a8',t:[2,2.2]}),{b,D}=C,x0=-20,xa=-11.6,xb=9.4,x1=20,z0=-13.8,z1=-1.6,zs=z1+.95,ST='#8b9296',WH='#d3d5d1';
  srShow(C,{x0:xa,x1:xb,z0:z0+.3,z1,h:4.3,L:.7,R:0,fr:'#3a4146',fl:'#b5b3ad',key:'sr_hon',kw:5,fc:'#d9dad8',door:-7.4,cars:[[-2.6,-5.6,.45,0],[2.4,-5.8,.25,0],[7,-5.6,-.4,0]]});
  xyG(b,'#3d4a51',4.2,1.7,.05).prism(srQ(xa,xb,z0+.5,z1),4.5,8.4,{cap:0});b.c(WH,.6).t(8,1.6).prism(srQ(x0,x1,z0,z0+.3),0,8.8,{cap:0});
  // 車道口與廠房：斜格紋白板
  b.c(WH,.58).t(8,1.9).prism(srQ(x0,xa,z0,zs+.2),4.3,8.9,{bot:1,cap:0});b.prism(srQ(xb,x1,z0,z1+.3),4.3,8.6,{bot:1,cap:0});srLat(D,x0,xa,4.4,8.8,zs+.22,1.5);srLat(D,xb,x1,4.4,8.5,z1+.32,1.5);b.push(x0-.0,0,(z0+zs)/2,-PI/2);D.push(x0,0,(z0+zs)/2,-PI/2);srLat(D,-(zs-z0)/2,(zs-z0)/2,4.4,8.8,.03,1.5);D.pop();b.pop();
  for(const x of[x0+.35,xa-.35]){b.c('#c9ccc9',.6).t(0).box(x,.1,zs-.1,.55,4.3,.55).box(x,.1,z0+1.2,.55,4.3,.55);ktTight(b,b.rect(x,zs-.1,.6,.6),0,4.3)}b.c('#4f7f9e',.7).t(0).box((x0+xa)/2,.1,(z0+z1)/2,xa-x0-1.4,.02,z1-z0-1);b.c('#fff3df').t(7,-1.1);for(const z of[-11,-7,-3.4])b.box((x0+xa)/2,4.22,z,5,.06,.2,0,{bot:1});srCar(C,(x0+xa)/2,-9.6,0,{});
  srRoll(C,12.3,.1,z1+.2,4.6,3.6,{op:.8});srRoll(C,17.3,.1,z1+.2,4.6,3.6,{glass:1});b.c(WH,.58).t(8,1.9).prism(srQ(x1-.3,x1,z0,z1),0,4.4,{cap:0});ltSolid(b,'sr_svc',14.7,6.5,z1+.36,5.2,0,.5,.06,3);
  srRoof(C,srQ(x0,x1,z0,z1+.3),8.6,{ph:.7,col:WH,plant:0,ac:5});
  // 鋼構格架
  const n=6,X=i=>lerp(xa,xb,i/n);b.c(ST,.4).t(8,.8);for(let i=0;i<=n;i++){for(const d of[0,.42]){b.box(X(i),.1,zs-d,.14,8.5,.14)}D.c(ST,.4).t(8,.8);for(let k=0;k<8;k++)D.tube([[X(i),.3+k,zs-(k&1?.42:0)],[X(i),1.3+k,zs-(k&1?0:.42)]],.03,4)}
  for(const y of[2.55,4.35,6.5,7.5,8.5])b.box((xa+xb)/2,y,zs,xb-xa,.13,.13);D.c(ST,.4).t(8,.8);for(let i=0;i<n;i++){const a=X(i),c=X(i+1);D.tube([[a,2.6,zs],[c,4.3,zs]],.035,5);D.tube([[a,8.5,zs],[c,7.55,zs]],.035,5);D.box((a+c)/2,.1,zs,.07,8.4,.07)}
  b.c('#d3d7d9',.3).t(8,2).box((xa+xb)/2,5.0,zs+.16,xb-xa+.5,1.05,.3,0,{bot:1});ltText(b,'sr_hon_e',xa+1.1,5.52,zs+.33,1.0,0,.8);ltSolid(b,'sr_hon',xa+4.2,5.52,zs+.33,4,0,.8,.08,3);ltText(b,'sr_hon_xz',xb-7,5.52,zs+.34,6.4,0,.6);
  // 銀色立牌在左前方，水泥座
  b.c('#8f8a80',.9).t(2,.8).box(-17.2,.1,9.6,2.6,1.0,1.6);b.c('#c3c8cb',.32).t(8,1.5).box(-17.2,1.1,9.6,1.9,7.2,.7);for(const s of[0,PI])ltText(b,'sr_hon_e',-17.2,7.5,9.6+(s?-1:1)*.37,1.5,s,.9);ktTight(b,b.rect(-17.2,9.6,2.6,1.6),0,8.4);
  srPark(C,-1.5,4.4,7,{f:.75});srPark(C,13.6,4.6,4,{f:.8});srPark(C,4,11.2,10,{f:.6,stop:0});b.wall(srQ(xa,x1,z0,z1+.3),0,9);b.wall(srQ(x0,xa,z0,z0+.4),0,9);srDone(C,11)},

// Nissan 裕信汐止（199 號）：單層展廳，深灰門楣、白底紅字 NISSAN，右側紅框入口與標誌，屋頂大型車款看板
dealer_xz_nissan(S){const C=srOpen(S,{col:'#a9a69e',t:[25,.4]}),{b,D}=C,x0=-16,x1=15.4,z0=-10.2,z1=-1.2,xr=8.6,GY='#6d7479';
  srShow(C,{x0,x1,z0:z0+.3,z1,h:4.1,L:.9,R:.5,fr:'#4a5258',fl:'#c2c1bc',fc:'#8f1822',key:'sr_nis_e',kw:2.4,door:xr,df:'#c4202e',cars:[[-12.4,-5,.5,0],[-6.6,-5.2,.3,0],[-.6,-5,-.3,0],[13,-5.2,-.5,0]]});
  const P=srQ(x0,x1,z0,z1);b.c(GY,.42).t(8,1.7).prism(ktOff(P,.5),4.2,6.3,{bot:1,cap:0});b.c('#eef0ef',.4).t(8,2).box(-5.2,4.5,z1+.56,20.4,1.5,.2,0,{bot:1});ltSolid(b,'sr_nis',-8.6,5.25,z1+.68,8.4,0,.9,.12,4);srRoof(C,ktOff(P,.5),6.3,{ph:.5,col:GY,plant:0,ac:3});
  b.c('#c4202e',.35).t(0).box(xr,3.95,z1+.55,5.4,2.9,.7,0,{bot:1});for(const s of[-1,1])b.box(xr+s*2.5,.1,z1+.6,.34,3.9,.5);ltSolid(b,'sr_nis_e',xr,5.72,z1+.92,2.5,0,.9,.10,4);ltText(b,'sr_nis_xz',xr,4.32,z1+.92,4.8,0,.7);
  for(const[x,k]of[[-14.6,'sr_ad2'],[3.9,'sr_ad1']]){b.c('#e8eaea',.5).t(0).box(x,.35,z1+.06,2.3,3.5,.1);ltText(b,k,x,2.1,z1+.13,2.2,0,.8,3.3)}
  // 屋頂看板：鋼架加車款帆布
  {const x=9.6,z=-6.6;b.c('#7b8387',.45).t(8,.8);for(const u of[-4,0,4]){b.box(x+u,6.3,z-.5,.16,6.6,.16);b.tube([[x+u,6.4,z-3],[x+u,11.6,z-.5]],.07,5)}b.c('#dfe3e4',.5).t(0).box(x,7.6,z,10.4,5.2,.3,0,{bot:1});b.c('#e3e8ea',.5).quad([x-5,7.8,z+.16],[x+5,7.8,z+.16],[x+5,12.6,z+.16],[x-5,12.6,z+.16]);ltText(b,'sr_ad2',x+2.9,10.2,z+.18,3.2,0,.8,4.6);ltText(b,'sr_nis',x-2,11.2,z+.18,4.4,0,.8);ltText(b,'sr_nis_e',x-2,9.2,z+.18,2,0,.8)}
  srPark(C,-9.4,3.9,5,{f:.85});srPark(C,1.6,3.9,2,{f:1});srBanner(C,15.6,2.4,'sr_ad2',5.4);for(let i=0;i<5;i++){D.c('#b3241f',.6).t(0).box(5+i*1.8,.1,7.6,1.4,.9,.5)}ktTight(b,srQ(4.2,13,7.3,7.9),0,1);
  b.wall(P,0,6.5);srDone(C,13)},

// Mazda 展間（對街「經緯中心」大樓一樓）：銀灰水平窗帶辦公大樓，底層黑色門楣與黑框轉角入口
dealer_xz_mazda(S){const C=srOpen(S,{col:'#8f8d87',t:[2,1.1]}),{b,D}=C,x0=-15.6,x1=15.6,z0=-11.2,z1=3.4,BK='#1c1f23',P=srQ(x0,x1,z0,z1),H=44.6,fh=3.5;
  srShow(C,{x0:x0+.4,x1:x1-.4,z0:z0+.3,z1:z1-1.4,h:4.2,L:.7,R:.7,fr:'#111315',fl:'#8a8781',bw:'#3a342f',fc:'#17191c',key:'sr_maz',kw:5,tr:9,door:10.6,cols:5,cars:[[-11,-2,.45,0],[-5.4,-2.2,.3,0],[.4,-2,-.3,0],[5.6,-2.2,-.5,0]]});
  b.c(BK,.34).t(8,1.8).prism(ktOff(P,.35),4.3,6.1,{bot:1,cap:0});b.c(BK,.34).t(8,1.8).cap(ktOff(P,.35),6.1);ltSolid(b,'sr_maz',-8,5.2,z1+.38,6.2,0,.9,.08,3);ltSolid(b,'sr_maz_p',10.6,5.25,z1+.38,1.5,0,.9,.05,2);b.c(BK,.34).t(8,1.8);for(const s of[-1,1])b.box(10.6+s*3,.1,z1-.3,.7,4.3,1.6);
  // 塔身：銀色鋁板帶＋綠灰玻璃，直向分割；左右端為實牆柱
  const T_=srQ(x0,x1,z0,z1);xyG(b,'#7d9592',fh,1.5,.08).prism(ktOff(T_,-.35),6.1,H,{cap:0});b.c('#aeb4b3',.45).t(8,1.5);for(let k=0;k<=11;k++)b.prism(T_,6.1+k*fh-.05,6.1+k*fh+1.25,{bot:1});for(const x of[x0+1.1,x1-1.1])for(const z of[z0+1.1,z1-1.1]){b.c('#b8bcba',.5).t(8,1.5).box(x,6.1,z,2.3,H-6.1,2.3)}D.c('#8f9796',.45).t(8);for(let i=1;i<14;i++){const x=lerp(x0+2.2,x1-2.2,i/14);D.box(x,6.1,z1-.2,.14,H-6.1,.2)}
  srRoof(C,T_,H,{ph:1.3,col:'#b8bcba',tank:1,ac:5});b.c('#b8bcba',.5).t(8,1.5).prism(srQ(-5,6,z0+1.6,-2.4),H,H+5.4);
  srBed(C,x0+.6,x0+10,6.4,{h:.3});srPark(C,4.6,8.6,6,{f:.7,stop:0});b.wall(P,0,H);srDone(C,H+8)},

// Mazda 汐止服務廠（Costco 東側）：深灰單層長盒，左端黑色方框與標誌，右段開放式接車區，深色格柵圍籬
dealer_xz_mazda2(S){const C=srOpen(S,{col:'#8b8a86',t:[2,1.6]}),{b,D}=C,x0=-16.6,xm=-7.4,x1=16.6,z0=-9.2,z1=1.6,BK='#24282c',GR='#4b5054';
  b.c(BK,.4).t(8,1.8).prism(srQ(x0,xm,z0,z1+.5),.1,6.2);srShow(C,{x0:xm+.1,x1:1.4,z0:z0+.3,z1:z1-1,h:4.1,L:0,R:0,fr:'#111315',fl:'#8a8781',bw:'#3a342f',fc:'#17191c',key:'sr_maz',kw:3,tr:9,door:-.8,cars:[[-4.4,-4.4,.4,0]]});ltSolid(b,'sr_maz_p',x0+3.2,4.2,z1+.53,2.4,0,.9,.06,3);xyG(b,'#5f7076',3.4,1.3,.05).box(x0+6.6,.1,z1+.5,3.2,3.4,.1);
  // 接車區：三跨開口
  for(const x of[3.9,8.9,13.9])srRoll(C,x,.1,z1-.4,4.5,3.7,{op:1});b.c(GR,.5).t(8,1.4);for(const x of[1.5,6.4,11.4,16.4])b.box(x,.1,z1-.3,.5,4.2,.9);b.c(GR,.5).t(8,1.4).prism(srQ(1.4,x1,z0,z0+.3),0,4.3,{cap:0});b.prism(srQ(x1-.3,x1,z0,z1-.4),0,4.3,{cap:0});
  b.c(GR,.45).t(8,2).prism(srQ(xm,x1+.3,z0,z1+1.1),4.3,5.7,{bot:1,cap:0});srRoof(C,srQ(xm,x1+.3,z0,z1+1.1),5.7,{ph:.35,col:GR,plant:0,ac:4});ltSolid(b,'sr_maz',-3.2,5.0,z1+1.13,4.6,0,.9,.05,2);ltSolid(b,'sr_svc_w',8.9,5.0,z1+1.13,3.2,0,.8,.05,2);
  for(let i=0;i<22;i++)D.c('#2b2f33',.5).t(0).box(17.3,.1,z0+1+i*.72,.09,2.3,.3);D.box(17.3,2.4,-.6,.14,.1,16);ktTight(b,b.rect(17.3,-.6,.3,16),0,2.4);srPark(C,-10.8,5.0,4,{f:.8});srPark(C,7.6,5.2,6,{f:.6,stop:0});srBed(C,-5.2,-.2,8.2,{w:1.2,h:.45,hh:.8});
  b.wall(srQ(x0,1.4,z0,z1),0,6);b.wall(srQ(1.4,x1,z0,z1-5),0,6);srDone(C,8)},

// Ford 中太汐止（大同路一段北側）：銀白鋁板兩層，轉角圓弧，上層整片素面板帶，橢圓標誌，底層落地窗
dealer_xz_ford(S){const C=srOpen(S,{col:'#a09d95',t:[25,.45]}),{b,D}=C,x0=-20,x1=20,z0=-11.8,z1=-.6,WH='#d5d9db',P=xyRR(0,(z0+z1)/2,x1-x0,z1-z0,2.6,6);
  srShow(C,{x0:x0+1,x1:7.6,z0:z0+.3,z1:z1-.7,h:4.3,L:.5,R:0,fl:'#c4c3be',key:'sr_ford_o',kw:3.6,fc:'#123f8c',door:-3,cars:[[-15,-4.8,.5,0],[-9.4,-5,.3,0],[1.8,-4.8,-.3,0],[5.4,-7.4,-.5,0]]});
  b.c(WH,.38).t(8,2.4).prism(P,4.45,9.9,{bot:1,cap:0});b.c('#8d969b',.4).t(0).prism(ktOff(P,.05),4.45,4.62,{cap:0,bot:1});b.prism(ktOff(P,.06),9.1,9.2,{cap:0,bot:1});D.c('#b4babd',.4).t(0);for(const y of[6.1,7.7])D.prism(ktOff(P,.02),y,y+.05,{cap:0});
  // 上層帶狀窗（右半）、底層右側維修口
  xyG(b,'#50636c',2,1.5,.04).box(12.6,6.2,z1-.06,10,1.7,.16);b.c('#9ba3a7',.4).t(0);for(const y of[6.1,7.9])b.box(12.6,y,z1+.02,10.3,.12,.2);b.c(WH,.38).t(8,2.4).prism(srQ(7.7,8.5,z0+.3,z1-.3),0,4.5,{cap:0});b.prism(srQ(18.6,19.6,z0+.5,z1-.5),0,4.5,{cap:0});b.prism(srQ(7.7,19.6,z0+.3,z0+.6),0,4.5,{cap:0});srRoll(C,13.5,.1,z1-.5,9,3.8,{op:.72});for(const x of[x0+.8,-12.4,-5.6,1.2])b.box(x,0,z1-.5,.8,4.5,.7);
  srRoof(C,ktOff(P,-.1),9.9,{ph:.6,col:WH,tank:1,ac:5});for(const x of[-14.6,3.2])ltSolid(b,'sr_ford_o',x,7.3,z1+.04,4.2,0,.9,.14,4);ltSolid(b,'sr_ford_xz',-6,7.25,z1+.04,7.4,0,.5,.06,3);ktFace(b,x0,-6.2,-PI/2,b=>ltSolid(b,'sr_ford_o',0,7.3,.04,3.6,0,.9,.12,3));
  {const x=-19.4,z=9.8;b.c('#8f8c85',.85).t(2,.8).box(x,0,z,1.5,.5,1.5);b.c('#123f8c',.35).t(8).box(x,.5,z,1.5,6.6,.5);for(const s of[0,PI])ltText(b,'sr_ford_o',x,6.2,z+(s?-1:1)*.27,1.45,s,.9);ktTight(b,b.rect(x,z,1.5,1.5),0,7.2)}
  srPark(C,-6.5,3.9,9,{f:.8});srPark(C,4,9.8,8,{f:.55,stop:0});srBed(C,-16.6,-8.6,10.6,{h:.25});b.wall(srQ(x0,x1,z0,z1),0,10);srDone(C,12)},
};
// 白板上的斜格紋（細金屬線），面朝 +z
function srLat(D,x0,x1,y0,y1,z,st){D.c('#8f9693',.5).t(0);const h=y1-y0;for(const s of[-1,1])for(let x=x0-h;x<x1+h;x+=st){const P=[[x,y0],[x+s*h,y1]].sort((p,q)=>p[0]-q[0]);let[p,q]=P;const f=X=>lerp(p[1],q[1],(X-p[0])/(q[0]-p[0]));if(q[0]<=x0||p[0]>=x1)continue;const A=p[0]<x0?[x0,f(x0)]:p,B=q[0]>x1?[x1,f(x1)]:q;if(B[0]-A[0]>.15)D.bar([[A[0],A[1],z],[B[0],B[1],z]],.03,.05)}return D}
// Nissan：銀色鋁板樓房；xs 起為維修入口
function srNissan(S,o){const C=srOpen(S,{col:'#99978f',t:[25,.32]}),{b,D}=C,{x0,xs,x1,z0,z1,nF}=o,AL='#bfc4c7',xr=lerp(x0,xs,.52);
  srShow(C,{x0:x0+.4,x1:xs-.3,z0:z0+.3,z1:z1-.45,h:3.95,L:.6,R:xs<x1?0:.6,fr:'#4a5258',fl:'#b9b8b3',fc:'#8f1822',key:'sr_nis_e',kw:2.4,door:xr,df:'#c4202e',cars:[[x0+4.4,z1-4.4,.5,0],[xr-5,z1-4.6,.3,0],[xr+6,z1-4.4,-.4,0]]});
  for(let x=x0+.35;x<=x1;x+=(x1-x0-.7)/5)if(Math.abs(x-xr)>2.4)b.c('#5c646a',.4).t(8,1).box(x,0,z1-.3,.7,4.1,.6);if(xs<x1){srRoll(C,(xs+x1)/2+.1,.1,z1-.2,x1-xs-1.6,3.5,{op:.85});b.c(AL,.4).t(8,1).box((xs+x1)/2,3.6,z1-.35,x1-xs,.6,.5,0,{bot:1}).prism(srQ(x1-.4,x1,z0,z1-.6),0,4.2,{cap:0});b.prism(srQ(xs,x1,z0,z0+.4),0,4.2,{cap:0})}
  b.c('#c8cdd0',.32).t(8,1.7).prism(ktOff(srQ(x0,x1,z0,z1),.18),4.1,5.6,{bot:1});
  srBody(C,x0,x1,z0,z1,5.6,nF,3.6,{n:6,pw:.75,ew:.75,sl:1.55,hd:.35,dp:.32,m:7,col:AL,t:[8,.9],r:.42,tr:.68,fr:'#d3d8da'},{n:3,pw:.75,ew:.75,sl:1.55,hd:.35,m:5,col:AL,t:[8,.9],r:.42},{gl:'#4e5d63',rf:{tank:1,ph:1.0,col:AL}});
  D.c('#8d9498',.5).t(0);for(let k=0;k<nF;k++)for(let i=0;i<30;i++)D.box(lerp(x0+1,x1-1,i/29),5.7+k*3.6,z1-.045,.03,1.4,.03);
  // 紅色方框入口、紅柱、海報
  b.c('#c4202e',.35).t(0).box(xr,3.9,z1+.2,4.3,2.2,.7,0,{bot:1});ltSolid(b,'sr_nis_e',xr,5.0,z1+.56,2.3,0,.9,.10,4);b.c('#c4202e',.35).t(0).box(xr-2,0,z1+.35,.3,4,.4);ltSolid(b,'sr_nis',x0+(xr-x0)*.42,4.86,z1+.2,5.4,0,.8,.10,4);ltSolid(b,'sr_nis_c',lerp(xr,xs,.62),4.84,z1+.2,3,0,.6,.06,3);if(xs<x1)ltSolid(b,'sr_nis_s',(xs+x1)/2+.4,4.84,z1+.2,3.8,0,.6,.06,3);
  for(const[t,k]of[[.10,'sr_ad2'],[.80,'sr_ad1']]){const x=lerp(x0,xs,t);b.c('#e8eaea',.5).t(0).box(x,.35,z1-.28,2.5,3.6,.12);ltText(b,k,x,2.15,z1-.21,2.4,0,.8,3.5)}
  srPark(C,lerp(x0,xs,.16),z1+3.9,3,{f:.9});srPark(C,lerp(x0,xs,.84),z1+3.9,xs<x1?3:4,{f:.8});if(S.d>24)srBed(C,x0+1,x0+14,S.d/2-1.4,{h:.25});b.wall(srQ(x0,x1,z0,z1),0,6+nF*3.6);srDone(C,9+nF*3.6)}
