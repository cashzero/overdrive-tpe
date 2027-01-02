// ───────── 第 3 層地標：汽車經銷商旗艦展間（內湖／承德／濱江）與二手車商聚落 ─────────
// 基地範圍由 tools/l3_dealers.py 寫入 M['sites'] 與下表 DL_SITES（座標為 v2 遊戲座標）。新車展間的建築在 lm_showroom.js，逐棟依街景；二手車行店名為虛構、外觀為綜合街景的推定
const DL_SITES=[{"id":"dealer_nh_tesla","title":"Tesla 內湖服務中心","kind":"new","brand":"tesla","x":1678.39,"z":-1636.82,"rot":-1.4558,"w":46,"d":30,"lots":1},{"id":"dealer_nh_toyota","title":"Toyota 內湖營業所","kind":"new","brand":"toyota","x":836.42,"z":-2783.15,"rot":-0.32944,"w":48,"d":30,"lots":1},{"id":"dealer_nh_benz","title":"Mercedes-Benz 內湖旗艦中心","kind":"new","brand":"benz","x":1824.62,"z":-1363.46,"rot":-0.9999,"w":48,"d":30,"lots":1},{"id":"dealer_nh_porsche","title":"Porsche 台北內湖展示中心","kind":"new","brand":"porsche","x":2557.42,"z":-1310.86,"rot":-2.49983,"w":46,"d":28,"lots":1},{"id":"dealer_nh_audi","title":"Audi 內湖旗艦中心","kind":"new","brand":"audi","x":2143.98,"z":-1713.92,"rot":-2.62943,"w":46,"d":28,"lots":1},{"id":"dealer_nh_bmw","title":"BMW 台北內湖展示中心","kind":"new","brand":"bmw","x":2004.08,"z":-978.63,"rot":2.15534,"w":48,"d":30,"lots":1},{"id":"dealer_nh_honda","title":"Honda Cars 台北內湖店","kind":"new","brand":"honda","x":1563.43,"z":-2287.7,"rot":-3.05324,"w":44,"d":28,"lots":1},{"id":"dealer_nh_lexus","title":"Lexus 內湖營業所","kind":"new","brand":"lexus","x":2166.91,"z":-1868.45,"rot":2.29388,"w":46,"d":28,"lots":1},{"id":"dealer_cd_toyota","title":"Toyota 士林承德展示中心","kind":"new","brand":"toyota","x":-1835.81,"z":-3635.52,"rot":-1.4716,"w":46,"d":28,"lots":1},{"id":"dealer_cd_honda","title":"Honda Cars 台北士林店","kind":"new","brand":"honda","x":-2059.81,"z":-3694.48,"rot":-3.12311,"w":44,"d":28,"lots":1},{"id":"used_cd_6e","title":"承德路六段二手車聚落(東)","kind":"used","brand":"cd_6e","x":-1845.2,"z":-3856.51,"rot":-1.50423,"w":92,"d":26,"lots":3},{"id":"used_cd_6w","title":"承德路六段二手車聚落(西)","kind":"used","brand":"cd_6w","x":-1923.14,"z":-3882.97,"rot":1.63736,"w":96,"d":26,"lots":3},{"id":"used_cd_7e1","title":"承德路七段二手車聚落(東1)","kind":"used","brand":"cd_7e1","x":-1989.27,"z":-4526.05,"rot":-0.80251,"w":108,"d":28,"lots":4},{"id":"used_cd_7w1","title":"承德路七段二手車聚落(西1)","kind":"used","brand":"cd_7w1","x":-2063.39,"z":-4477.48,"rot":2.41806,"w":108,"d":28,"lots":4},{"id":"used_cd_7e2","title":"承德路七段二手車聚落(東2)","kind":"used","brand":"cd_7e2","x":-2115.08,"z":-4634.5,"rot":-0.796,"w":86,"d":26,"lots":3},{"id":"used_bj_import","title":"濱江外匯名車與保修聚落","kind":"used","brand":"bj_imp","x":144.82,"z":-2003.43,"rot":2.99207,"w":72,"d":26,"lots":2},{"id":"dealer_bj_mazda","title":"Mazda 濱江展示中心","kind":"new","brand":"mazda","x":-224.03,"z":-2045.41,"rot":3.0836,"w":40,"d":26,"lots":1},{"id":"dealer_bj_ford","title":"Ford 濱江展示中心","kind":"new","brand":"ford","x":-101.68,"z":-2112.99,"rot":-0.05819,"w":46,"d":30,"lots":1,"fl":2},{"id":"dealer_bj_nissan","title":"民族東路中古車行(西)","kind":"used","brand":"bj_mz2","x":-532.14,"z":-1780.52,"rot":0.27028,"w":42,"d":26,"lots":1},{"id":"used_bj_minzu","title":"民族東路中古車聚落","kind":"used","brand":"bj_mz","x":-439.93,"z":-1801.68,"rot":0.1635,"w":82,"d":26,"lots":3},{"id":"dealer_bj_nissan2","title":"Nissan 濱江展示中心","kind":"new","brand":"nissan","x":-285.34,"z":-2116.67,"rot":-0.08309,"w":42,"d":21,"lots":1,"fl":1},{"id":"dealer_bj_lexus","title":"Lexus 濱江展示中心","kind":"new","brand":"lexus","x":-231.79,"z":-2114.34,"rot":-0.06597,"w":38,"d":24,"lots":1,"fl":3},{"id":"dealer_bj_bmw","title":"BMW 濱江展示中心","kind":"new","brand":"bmw","x":262.4,"z":-2062.63,"rot":-0.01179,"w":56,"d":30,"lots":1,"fl":4},{"id":"dealer_xz_honda","title":"Honda Cars 汐止","kind":"new","brand":"honda","x":4827.9,"z":-817.44,"rot":-2.68781,"w":42,"d":30,"lots":1},{"id":"dealer_xz_nissan","title":"Nissan 裕信汐止","kind":"new","brand":"nissan","x":4853.81,"z":-946.99,"rot":0.76794,"w":34,"d":22,"lots":1},{"id":"dealer_xz_mazda","title":"Mazda 汐止展示中心","kind":"new","brand":"mazda","x":4822.91,"z":-911.38,"rot":0.90757,"w":34,"d":24,"lots":1},{"id":"dealer_xz_mazda2","title":"Mazda 汐止服務廠","kind":"new","brand":"mazda","x":5004.66,"z":-840.6,"rot":2.75762,"w":36,"d":20,"lots":1},{"id":"dealer_xz_ford","title":"Ford 中太汐止","kind":"new","brand":"ford","x":4721.96,"z":-826.31,"rot":0.36652,"w":44,"d":26,"lots":1}];

// ── 虛構二手車行看板圖集（Canvas 動態繪製，單一 Draw Call）
const DLTX={R:{},g:null};
const DL_SIGNS=[
  ['cpc',    '中油',          'CPC 台灣中油',           '#16459b','#ffffff','#d22630','#e8eefc'],
  // 二手車商聚落（虛構台灣味車行）
  ['u_cd1',  '承德嚴選汽車',   '實車實價・第三方認證',   '#b91d22','#fff8dc','#f5c518','#ffe875'],
  ['u_cd2',  '大台北認證中古車','全額貸・引擎變速箱保固', '#124a8c','#ffffff','#f0b429','#e3f0ff'],
  ['u_cd3',  '順發優質車業',   '高價收購・代客尋車',     '#e66a12','#ffffff','#1d2733','#fff0d4'],
  ['u_cd4',  '實價車庫',       '透明車況・履約保證',     '#1b242c','#f7d138','#e63946','#edf2f4'],
  ['u_cd5',  '聯盛中古車聯盟', '百台現車・免頭款交車',   '#0e6b46','#ffffff','#f4c430','#dff7ec'],
  ['u_cd6',  '阿龍車業',       '在地經營・誠信中古車',   '#c92a2a','#ffffff','#ffd43b','#ffec99'],
  ['u_cd7',  '北投車城',       '承德七段旗艦二手車廣場', '#1a3a6b','#ffdd44','#e63946','#ffffff'],
  ['u_cd8',  '鑫旺二手車廣場', '全車系實車在店・可全貸', '#d9480f','#ffffff','#ffd43b','#fff4e6'],
  ['u_cd9',  '立達認證車行',   '無重大事故・里程保證',   '#1864ab','#ffffff','#4dabf7','#e7f5ff'],
  ['u_cd10', '好車通嚴選店',   '超低利率・當天交車',     '#2b8a3e','#ffffff','#ffd43b','#ebfbee'],
  ['u_cd11', '石牌誠信車商',   '精選代步車・家庭休旅',   '#a61e4d','#ffffff','#fcc419','#fff0f6'],
  ['u_cd12', '宏達優質中古車', '高價估車・以車換車',     '#212529','#ffca2c','#dc3545','#f8f9fa'],
  ['u_cd13', '聯誠汽車廣場',   '原廠保養紀錄・實跑里程', '#0b4f6c','#ffffff','#f5b700','#e0f4fc'],
  ['u_cd14', '永信二手車行',   '日系德系精選・保固一年', '#c92a2a','#fff3bf','#2b2d42','#ffffff'],
  ['u_cd15', '承德名車匯',     '嚴選進口車・雙B專賣',    '#1c1f24','#e6c670','#b08d3c','#e9ecef'],
  ['u_cd16', '大業嚴選車庫',   '實車實價・預約賞車',     '#1971c2','#ffffff','#ffd43b','#e7f5ff'],
  ['u_cd17', '新豐汽車商行',   '經濟代步・商用貨車專賣', '#d97706','#181a1d','#181a1d','#fffbeb'],
  ['u_bj1',  '濱江歐系外匯車', '美規歐規雙B・保時捷專營','#14181e','#f0d484','#c9342b','#dce3ea'],
  ['u_bj2',  '松江名車工坊',   '進口車保修・底盤定位',   '#232b35','#4cc9f0','#f72585','#e6eef5'],
  ['u_mz1',  '民族汽車商行',   '國產中古車・實價透明',   '#b8231e','#ffffff','#f2b705','#ffefc2'],
  ['u_mz2',  '榮星優質中古車', '休旅房車・商旅貨車現車', '#145da0','#ffffff','#f5b700','#e4f1fe'],
  ['u_mz4',  '民族東路車業',   '自售寄售・代辦過戶',     '#1f4e79','#ffffff','#f5b700','#e2edf7'],
  ['u_mz5',  '松江中古車行',   '代步車・商用車・可分期', '#c2571a','#ffffff','#ffd43b','#fff0e0'],
  ['u_mz3',  '建國實價車業',   '高價收購・現場過戶',     '#1e6b45','#ffffff','#f4c430','#e3f7ec'],
];

function dlInitTex(){
  const W=1024,CW=512,CH=128,rows=Math.ceil(DL_SIGNS.length/2),H=rows*CH;
  const cv=mkC(W,H),g=cv.getContext('2d');
  g.fillStyle='#222';g.fillRect(0,0,W,H);g.textAlign='center';g.textBaseline='middle';
  DLTX.R={};DLTX.g=new GB({position:3,normal:3,aU:3});
  DL_SIGNS.forEach(([k,t,sub,bg,fg,ac,subc],idx)=>{
    const x=(idx%2)*CW,y=(idx>>1)*CH;
    g.fillStyle=bg;g.fillRect(x+2,y+2,CW-4,CH-4);
    if(ac){
      g.fillStyle=ac;g.fillRect(x+2,y+CH-13,CW-4,9);
      g.strokeStyle=ac;g.lineWidth=4;g.strokeRect(x+6,y+6,CW-12,CH-12);
    }
    g.fillStyle=fg;
    let f=k.startsWith('u_')?46:54;
    g.font=`900 ${f}px ${F_B}`;
    while(g.measureText(t).width>CW-56&&f>22){f-=2;g.font=`900 ${f}px ${F_B}`}
    g.fillText(t,x+CW/2,y+CH*(sub?.41:.50));
    if(sub){
      g.font=`700 22px ${F_B}`;g.fillStyle=subc||fg;
      g.fillText(sub,x+CW/2,y+CH*.77);
    }
    DLTX.R[k]=[(x+4)/W,(y+4)/H,(x+CW-4)/W,(y+CH-4)/H,4];
  });
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=GL.aniso||4;tex.needsUpdate=true;TX.dlT=tex;
  return tex;
}
function dlText(b,k,x,y,z,w,ry=0,em=0,h){
  const q=DLTX.R[k];if(!q||!DLTX.g)return;
  const H=h||w/q[4];b.push(x,y,z,ry);
  const e=b.M.elements,P=[[-w/2,-H/2],[w/2,-H/2],[w/2,H/2],[-w/2,H/2]].map(([a,c])=>[e[0]*a+e[4]*c+e[12],e[1]*a+e[5]*c+e[13],e[2]*a+e[6]*c+e[14]]);
  const n=[e[8],e[9],e[10]],U=[[q[0],1-q[3]],[q[2],1-q[3]],[q[2],1-q[1]],[q[0],1-q[1]]];
  DLTX.g.quad(...P.map((p,i)=>DLTX.g.v({position:p,normal:n,aU:[...U[i],em]})));
  b.pop();
}
function dlTexDone(){
  if(!DLTX.g||!DLTX.g.n||!TX.dlT)return;
  const m=new T.Mesh(DLTX.g.build(),patch(new T.MeshStandardMaterial({roughness:.38,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6}),{
    key:'dltxt',nosvf:1,u:{tT:{value:TX.dlT}},vp:'attribute vec3 aU;varying vec3 vU;',vb:'vU=aU;',fp:'varying vec3 vU;uniform sampler2D tT;',
    map:'diffuseColor.rgb=texture2D(tT,vU.xy).rgb;',emi:'totalEmissiveRadiance+=diffuseColor.rgb*vU.z*mix(.28,1.3,uNight);'
  }));
  m.userData.noH=1;GL.scene.add(m);
}

// ── 透明展間玻璃共用網格（獨立 renderOrder，可看穿看到室內 TRQ 展示車）
let DLGL=null;
function dlGlassQuad(b,p0,p1,p2,p3){
  const e=b.M.elements;
  const xf=p=>[e[0]*p[0]+e[4]*p[1]+e[8]*p[2]+e[12],e[1]*p[0]+e[5]*p[1]+e[9]*p[2]+e[13],e[2]*p[0]+e[6]*p[1]+e[10]*p[2]+e[14]];
  const A=xf(p0),B=xf(p1),C=xf(p2),D=xf(p3);
  const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=D[0]-A[0],vy=D[1]-A[1],vz=D[2]-A[2];
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  DLGL.quad(...[A,B,C,D].map(p=>DLGL.v({position:p,normal:[nx,ny,nz]})));
}
function dlGlassDone(){
  if(!DLGL||!DLGL.n)return;
  // 菲涅耳玻璃：正看看得到展車，斜看映出天空與街景。受光材質必經 patch()：lights_fragment_begin 已全域改寫，要用到它宣告的 vWP／wUv／uSh
  const mat=patch(new T.MeshStandardMaterial({color:'#a4b6be',roughness:.05,metalness:.62,transparent:true,opacity:1,depthWrite:false,side:T.DoubleSide}),{key:'dlgl2',nosvf:1,vp:'varying vec3 vNg;',vb:'vNg=mat3(modelMatrix)*normal;',fp:'varying vec3 vNg;',map:'diffuseColor.a=mix(.30,.90,pow(1.-abs(dot(normalize(cameraPosition-vWP),normalize(vNg))),2.6));'});
  const m=new T.Mesh(DLGL.build(),mat);
  m.renderOrder=7;m.userData.noH=1;GL.scene.add(m);
}

// ── 新車品牌的主色與配車表（全使用 fleet.js 既有車款）
const BRAND_STYLE={
  tesla:  {accent:'#e82127',cars:['modelYJuniper','model3','modelY'],cols:['#e9edf0','#8f1522','#121417','#0b57c4','#8f959b']},
  benz:   {accent:'#b8c1c9',cars:['c300','glc'],cols:['#e9edf0','#121417','#8f959b','#334957','#c0140f']},
  toyota: {accent:'#d41b22',cars:['cross','altis','rav4','camry','yarisCross','gr','sienta'],cols:['#f0efed','#e7e9ed','#586d73','#303540','#c0140f','#dfcdc0','#8f959b']},
  porsche:{accent:'#c99b3b',cars:['carrera','macan'],cols:['#d7b536','#ad2432','#e9edf0','#121417','#0b57c4','#1f7a4d']},
  audi:   {accent:'#bb0a30',cars:['rs6'],cols:['#2861a4','#e9edf0','#121417','#8f959b','#c0140f','#1f7a4d']},
  bmw:    {accent:'#1c69d4',cars:['m3','m2'],cols:['#185c47','#85b9d6','#e9edf0','#121417','#0b57c4','#c0140f']},
  honda:  {accent:'#cc0000',cars:['crv','hrv','fit'],cols:['#e9edf0','#575c62','#b8bdc0','#80bacc','#c0140f','#121417']},
  lexus:  {accent:'#bfa46b',cars:['nx'],cols:['#d9d5c9','#e9edf0','#121417','#334957','#8f959b','#6b1f1f']},
  mazda:  {accent:'#9b1623',cars:['mazda3'],cols:['#a00e21','#e9edf0','#4a4d50','#121417','#303540']},
  ford:   {accent:'#003478',cars:['focus'],cols:['#2369b6','#e9edf0','#c0140f','#8f959b','#121417']},
  vw:     {accent:'#0c2340',cars:['golf','id4'],cols:['#b91e23','#dfa338','#e9edf0','#0b57c4','#121417']},
  nissan: {accent:'#c3002f',cars:['kicks','tiida'],cols:['#d86022','#e9edf0','#7c8991','#c0140f','#121417']},
};

// 二手車商聚落各分格店招、配色與車池
const USED_THEMES={
  cd_6e:  {lots:[['u_cd1','#b91d22','#e6e4dc'],['u_cd2','#124a8c','#dce3eb'],['u_cd3','#d96314','#ebe6dc']],pool:'used_mix'},
  cd_6w:  {lots:[['u_cd4','#232c35','#e2e5e8'],['u_cd5','#0e6b46','#e1ebe6'],['u_cd6','#c92a2a','#ece4dc']],pool:'used_mix'},
  cd_7e1: {lots:[['u_cd7','#1a3a6b','#dde4ec'],['u_cd8','#d9480f','#ece4dc'],['u_cd9','#1864ab','#dfe7ef'],['u_cd10','#2b8a3e','#e1ece3']],pool:'used_mix'},
  cd_7w1: {lots:[['u_cd11','#a61e4d','#ece1e6'],['u_cd12','#262b30','#e4e5e7'],['u_cd13','#0b4f6c','#dde8ec'],['u_cd14','#c92a2a','#ece4df']],pool:'used_mix'},
  cd_7e2: {lots:[['u_cd15','#1e2228','#dfe2e6'],['u_cd16','#1971c2','#dee7f0'],['u_cd17','#c87108','#ece6dc']],pool:'used_mix'},
  bj_imp: {lots:[['u_bj1','#171c22','#dfe2e6'],['u_bj2','#242f3b','#dbe3ea']],pool:'import_mix',bay:1},
  bj_mz2: {lots:[['u_mz4','#1f4e79','#dfe6ec'],['u_mz5','#c2571a','#ece5dc']],pool:'used_work'}, // 原 Nissan 展間；實地查該處是中古車行
  bj_mz:  {lots:[['u_mz1','#b8231e','#eae4de'],['u_mz2','#145da0','#dfe7ef'],['u_mz3','#1e6b45','#e1ebe5']],pool:'used_work'},
};

const CAR_POOLS={
  // 承德路經典二手車海：高比例跨世代舊款國民車＋少量主流與雙B
  used_mix:['altis10','altis11','altis','camry7','camry8','rav4xa30','rav4xa40','fit2','fit3','crv4','crv5','focus3','tiida1','tiida','yaris90','yaris150','wish','sienta','kicks','hrv','mazda3','c300','golf'],
  // 濱江街外匯名車與性能中古車
  import_mix:['c300','glc','m2','m3','macan','carrera','rs6','golf','model3','modelY','nx','focus','mazda3','id4'],
  // 民族東路綜合中古與商用車
  used_work:['altis10','altis11','rav4xa40','crv4','crv5','fit3','tiida','yaris150','sienta','townace','jspace','kicks','wish','camry7','focus3','cross'],
};
const USED_COLS=['#eef0f2','#d8dbde','#24282e','#464b52','#8d9399','#c22026','#1c559e','#2b6e49','#d69e1e','#d45c20','#5e6e78','#7c3840','#dfded6'];

// 區域座標轉世界座標
function dlWorld(site,lx,ly,lz){
  const c=Math.cos(site.rot),s=Math.sin(site.rot);
  return[site.x+lx*c+lz*s,ly,site.z-lx*s+lz*c];
}
function dlPushCar(site,lx,ly,lz,localYaw,k,col,o={}){
  const[x,y,z]=dlWorld(site,lx,ly,lz);
  const a=site.rot+localYaw;
  WD.dealerCars.push({x,y,z,a,k,col,rotSpd:o.rotSpd||0,indoor:!!o.indoor,head:o.head||0,pv:(o.pv??(Math.abs((x*17+z*31)|0)%997))});
  // 戶外展示車加靜態碰撞框，防止穿車
  if(!o.indoor){
    const ca=Math.cos(a),sa=Math.sin(a),hw=1.02,hl=2.42;
    const C=[[-hw,-hl],[hw,-hl],[hw,hl],[-hw,hl]].map(([u,v])=>[x+u*ca+v*sa,z-u*sa+v*ca]);
    for(let i=0;i<4;i++){
      const p=C[i],q=C[(i+1)%4],m=Math.hypot(q[0]-p[0],q[1]-p[1])||1;
      WD.walls.add(p[0],p[1],q[0],q[1],{x:p[0],z:p[1],X:q[0],Z:q[1],nx:(q[1]-p[1])/m,nz:-(q[0]-p[0])/m,y0:y-.5,y1:y+1.45});
    }
  }
}

// ── 建構：二手車商聚落。前場是鋼構棚架，後排是玻璃辦公室與維修間；門面三種輪替（燈箱、黑格柵、彩色浪板），參考民族東路、濱江街街景 2025-02
function buildUsedCluster(site,idx){
  const TH=USED_THEMES[site.brand]||USED_THEMES.cd_6e,pool=CAR_POOLS[TH.pool]||CAR_POOLS.used_mix,R=RNG(9001+idx*131);
  const C=srOpen(site,{col:'#85847f',t:[2,2.2]}),{b,D}=C,W=site.w,Z=site.d,lots=TH.lots,nLot=lots.length,lw=(W-1.6)/nLot;
  // 後圍牆（空心磚＋壓頂）與左右矮牆
  b.c('#8a877f',.88).t(25,.4).box(0,.08,-Z/2+.65,W-1.2,2.2,.3);b.c('#a5a29a',.8).t(0).box(0,2.28,-Z/2+.65,W-1.1,.1,.42);for(const sd of[-1,1]){b.c('#8a877f',.88).t(25,.4).box(sd*(W/2-.65),.08,0,.3,1.5,Z-1.6);b.c('#a5a29a',.8).t(0).box(sd*(W/2-.65),1.58,0,.42,.1,Z-1.5)}
  const zBack=-Z/2+1.0,offD=5.6,zF=zBack+offD,z0=zF-.2,z1=Z/2-3.4,rd=z1-z0,zm=(z0+z1)/2;
  lots.forEach(([signKey,colMain,roofCol],li)=>{
    const cx=-((W-1.6)/2)+(li+.5)*lw,hR=4.5+(li%2)*.28,w=lw-.45,st=(li+idx)%3,x0=cx-w/2,x1=cx+w/2,sd=li%2?1:-1;
    // 1. 辦公室：看得進去的玻璃屋
    const ow=Math.min(11.5,w*.48),ox=cx-sd*w*.18;
    srShow(C,{x0:ox-ow/2,x1:ox+ow/2,z0:zBack,z1:zF,h:2.95,y:.08,L:.5,R:.5,side:'#d5d3cb',bw:'#dcd9d0',fc:colMain,fr:'#6b7175',tr:9,door:ox+ow*.2});
    b.c('#cfcdc5',.7).t(0).prism(srQ(ox-ow/2,ox+ow/2,zBack,zF),3.03,3.5);b.c(colMain,.45).t(8,1.4).prism(ktOff(srQ(ox-ow/2,ox+ow/2,zBack,zF),.14),2.98,3.52,{cap:0,bot:1});
    for(const k of[.1,.24]){D.c('#d3d5d4',.5).t(8,.7).box(ox-ow*k,3.62,zBack+2.6,.95,.7,.42);D.c('#33383b',.6).t(0).box(ox-ow*k-.12,3.72,zBack+2.82,.5,.5,.02).box(ox-ow*k,3.5,zBack+2.6,.8,.12,.36)}
    D.c('#cfd3d5',.22).t(8,.7).cyl(ox+ow*.36,3.9,zBack+1.5,.62,.62,1.4,16).lathe(ox+ow*.36,5.3,zBack+1.5,[[.62,0],[0,.28]],16);D.c('#7c8285',.6).t(0).box(ox+ow*.36,3.5,zBack+1.5,1,.42,1);
    b.wall(b.rect(ox,zBack+offD/2,ow+.3,offD+.3),0,3.8);
    // 2. 維修／美容間：浪板外牆與捲門（外匯聚落兩個工位）
    const bw=Math.min(10,w*.40),bx=cx+sd*(w*.5-bw/2-.5),nb=TH.bay?2:1,cw=(bw-.6)/nb;
    b.c('#8b9195',.6).t(23,.24).prism(srQ(bx-bw/2,bx+bw/2,zBack,zBack+.25),.08,4.1,{cap:0});for(const s of[-1,1])b.prism(srQ(bx+s*bw/2-.12,bx+s*bw/2+.12,zBack+.25,zF),.08,4.1,{cap:0});b.prism(srQ(bx-bw/2,bx+bw/2,zF-.2,zF),3.36,4.1,{bot:1});b.c('#6e7376',.7).t(23,.4).cap(srQ(bx-bw/2-.1,bx+bw/2+.1,zBack-.05,zF+.05),4.12);
    for(let i=0;i<nb;i++){srRoll(C,bx-bw/2+.3+(i+.5)*cw,.08,zF,cw-.45,3.0,{op:i?.25:.8});b.c('#d9ab22',.6).t(0).box(bx-bw/2+.3+(i+.5)*cw,3.46,zF+.03,cw-.4,.14,.04)}b.wall(b.rect(bx,zBack+offD/2,bw+.3,offD+.3),0,4.4);
    // 3. 鋼構棚架：H 型鋼柱、桁架、桁條、肋板屋面、日光燈
    const pc='#4a5157',Z3=[z0+.6,zm,z1-.5];b.c(pc,.48).t(0);for(const x of[x0+.35,x1-.35]){for(const z of Z3){b.box(x,.08,z-.11,.26,hR,.04).box(x,.08,z+.11,.26,hR,.04).box(x,.08,z,.05,hR,.2);D.c('#8d8a83',.9).t(0).box(x,.08,z,.46,.12,.46)}b.box(x,hR-.24,zm,.2,.28,rd)}
    for(const z of Z3){b.c(pc,.48).t(0).box(cx,hR-.12,z,w,.1,.12,0,{bot:1}).box(cx,hR-.66,z,w-.7,.08,.1,0,{bot:1});D.c(pc,.48);const n=Math.round(w/1.5),q=(w-.7)/n;for(let i=0;i<n;i++){const a=x0+.35+i*q;D.tube(i%2?[[a,hR-.6,z],[a+q,hR-.1,z]]:[[a,hR-.1,z],[a+q,hR-.6,z]],.032,5)}}
    D.c('#5a6167',.5).t(0);for(let z=z0+.3;z<z1;z+=1.35)D.box(cx,hR-.03,z,w,.07,.07,0,{bot:1});b.c(roofCol,.55).t(23,.33).prism(srQ(x0-.05,x1+.05,z0,z1),hR+.04,hR+.13,{bot:1});for(const k of[.3,.62])b.c('#dfe9ea',.3).t(23,.33).box(x0+w*k,hR+.125,zm,1.0,.02,rd-.6);
    for(const k of[.32,.72])for(let i=0;i<4;i++){const x=x0+w*(.14+.24*i),z=z0+rd*k;b.c('#fffaf0').t(7,-1.35).box(x,hR-.74,z,1.5,.05,.18,0,{bot:1});D.c('#c9cccc',.5).t(0).box(x,hR-.69,z,1.56,.05,.26)}
    // 4. 門面招牌（字板維持 4:1）
    const fh=2.25,fy=hR+.2,sw=Math.min(w-1.4,fh*4.2);
    if(st===0){b.c(colMain,.42).t(8,1.6).box(cx,fy-.05,z1-.15,w+.1,fh+.22,.36,0,{bot:1});b.c('#d6dadb',.35).t(8);for(const y of[fy-.09,fy+fh+.15])b.box(cx,y,z1-.12,w+.16,.08,.46,0,{bot:1})}
    else if(st===1){b.c('#1d2022',.6).t(0).box(cx,fy-.05,z1-.3,w+.1,fh+.22,.1);b.c('#303438',.5);const n=w/.24|0;for(let i=0;i<=n;i++)D.box(lerp(x0,x1,i/n),fy-.05,z1-.16,.07,fh+.22,.14);b.box(cx,fy-.1,z1-.16,w+.1,.1,.2,0,{bot:1}).box(cx,fy+fh+.15,z1-.16,w+.1,.1,.2);b.c(colMain,.45).box(cx,fy+fh/2-sw/8-.12,z1-.06,sw+.24,sw/4+.24,.16,0,{bot:1})}
    else{b.c(colMain,.5).t(23,.26).box(cx,fy-.05,z1-.15,w+.1,fh+.22,.3,0,{bot:1});b.c('#e9ebea',.4).t(0).box(cx,fy+fh/2-sw/8-.1,z1-.02,sw+.2,sw/4+.2,.14,0,{bot:1}).box(cx,fy+fh+.17,z1-.15,w+.14,.1,.38)}
    dlText(b,signKey,cx,fy+fh/2,z1+(st===2?.07:st===1?.04:.05),sw,0,1.35,sw/4);
    {const gap=(w-sw)/2-.5,tw=Math.min(gap*.8,6.4);if(tw>2.2)[-1,1].forEach((e,i)=>ltText(b,'sr_v'+(1+i),cx+e*(sw/2+.25+gap/2),fy+fh/2,z1+.06,tw,0,.9))} // 門楣兩側大字
    b.c('#4a5157',.5).t(0);for(const x of[x0+w*.1,cx,x1-w*.1])D.tube([[x,hR+.1,z1-1.5],[x,fy+fh-.2,z1-.35]],.04,5);
    for(let k=0;k<4;k++){const x=cx-w*.36+k*w*.24;D.c('#303438',.5).t(0).tube([[x,fy+fh+.1,z1-.1],[x,fy+fh+.34,z1+.5],[x,fy+fh+.26,z1+.85]],.025,5).box(x,fy+fh+.12,z1+.9,.34,.14,.2);D.c('#fff5d6').t(7,1.8).box(x,fy+fh+.10,z1+.9,.28,.03,.15,0,{bot:1})}
    // 5. 三角旗串、直立布條、直式燈箱
    const pC=['#d52b2b','#eebd1c','#2463c4','#eceeec','#e8772a'],nf=Math.max(8,Math.floor(w/.62));for(let k=0;k<nf;k++){const u=x0+.5+(k+.5)*(w-1)/nf,g=y=>hR-.16-Math.abs(Math.sin((k+.5)/nf*PI*3))*.34-y,f=(hash2(u,li)-.5)*.16,q=(w-1)/nf*.42;D.c(pC[(k+li)%5],.7).t(0).tri([u-q,g(0),z1+.12],[u,g(.5),z1+.12+f],[u+q,g(0),z1+.12]).tri([u+q,g(0),z1+.12],[u,g(.5),z1+.12+f],[u-q,g(0),z1+.12])}
    {const x=x0+.35,k='sr_u'+(1+(li+idx)%4),y=2.35;b.c('#d6dadb',.4).t(0).box(x,y-1.08,z1-.08,.84,2.16,.26,0,{bot:1});for(const s of[0,PI])ltText(b,k,x,y,z1-.08+(s?-1:1)*.145,.78,s,.9);for(const[u,q]of[[ox-ow/2+.7,(li+1)%4],[ox+ow/2-.7,(li+2)%4]])ltText(D,'sr_u'+(1+q),u,1.75,zF+.03,.62,0,.8)}
    // 6. 車陣：前後兩排，每間 6–12 台
    const iw=w-2.4,pr=Math.max(3,Math.min(6,Math.floor(iw/3.7))),rows=rd>=13.5?[z1-3.1,z1-9.6]:[z1-3.6];
    rows.forEach((rz,ri)=>{if(rz-2.8<zF+.6)return;for(let ci=0;ci<pr;ci++)dlPushCar(site,cx-iw/2+(ci+.5)*(iw/pr),C.y0+.10,rz,(ri===0?.24:-.18)+(R()-.5)*.08,pool[R.i(0,pool.length-1)],USED_COLS[R.i(0,USED_COLS.length-1)],{indoor:0})});
  });
  b.wall(b.rect(0,-Z/2+.65,W-1.2,.45),0,2.4);for(const s of[-1,1])b.wall(b.rect(s*(W/2-.65),0,.45,Z-1.6),0,1.8);srDone(C,7.6);
}

// ── 濱江街地標（街景 2025-02：D5、W01、W05、X01）：忠泰紅磚拱大樓、松山雷達站、中油加油站
const BJ_SITES={"lm_zhongtai":{"x":13.22,"z":-2109.2,"rot":-0.15549,"w":30,"d":32},"lm_radar":{"x":349.96,"z":-2067.89,"rot":0.05532,"w":40,"d":36},"lm_cpc":{"x":395.21,"z":-2066.1,"rot":0.08809,"w":38,"d":26},"lm_hoard":{"x":-451.8,"z":-2054.73,"rot":-3.02906,"w":86,"d":42}};
function lmBinjiang(){
  // 1. 忠泰：紅磚方盒，底層大半圓拱窗，頂部一排半月形凹口露出斜玻璃，向上外擴
  {const s=BJ_SITES.lm_zhongtai,b=new KB(s.x,s.z,s.rot,GND.terr(s.x,s.z)),w=26,d=23,H=17.5,z0=-2.2,BR='#a9755a',GL_='#1d262b';
   b.c('#b7b2a8',.85).t(2,1.4).slab(0,0,s.w-1,s.d-1,.1);
   const top=k=>[[-w/2-k,z0+d/2+k],[w/2+k,z0+d/2+k],[w/2+k,z0-d/2-k],[-w/2-k,z0-d/2-k]];
   b.c(GL_,.12).t(1,2.4).prism(ktOff(top(0),-1.1),.1,H-1);b.c('#6f6a62',.8).t(2,1.2).prism(ktOff(top(0),-1.),H-1.2,H-.9);
   // 四面磚牆：底層拱＋頂部倒半圓
   const face=(W,n)=>{const zf=y=>1.1*Math.pow(Math.max(0,y/H),2),u=W/n,r=u*.40,yS=4.4-r*.35;
     for(let i=0;i<n;i++){const x0=-W/2+i*u,x1=x0+u,cx=(x0+x1)/2;
       const A=ktArch(b,x0,x1,.1,9.2,cx,r,yS,zf,{col:BR,pr:.32});b.c('#8a5b45',.8).t(4,.5);for(let k=0;k<A.length-1;k++){const p=A[k],q=A[k+1];b.quad([p[0],p[1],zf(p[1])],[q[0],q[1],zf(q[1])],[q[0],q[1],zf(q[1])-.9],[p[0],p[1],zf(p[1])-.9])}
       b.c('#2a3338',.4).t(8);for(const o of[-.5,0,.5])b.box(cx+r*o,.1,-.75,.12,yS+r*Math.sqrt(1-o*o)-.2,.12);b.box(cx,yS,-.75,r*2,.14,.12);
       // 中段磚牆與小方窗
       b.c(BR,.82).t(4,.32);b.quad([x0,9.2,zf(9.2)],[x1,9.2,zf(9.2)],[x1,12.6,zf(12.6)],[x0,12.6,zf(12.6)]);
       if(i%2===n%2)b.c('#27343b',.15).t(1,1.2).box(cx+u*.18,10.1,zf(10.8)+.02,1.0,1.0,.1);
       // 頂部：半月形凹口（弧在下），兩側為磚柱尖角
       b.c(BR,.82).t(4,.32);const N=12,R=u*.44,C=j=>{const a=PI+PI*j/N;return[cx+Math.cos(a)*R,H+Math.sin(a)*R*1.05]};
       for(let j=0;j<N;j++){const p=C(j),q=C(j+1);b.quad([p[0],12.6,zf(12.6)],[q[0],12.6,zf(12.6)],[q[0],q[1],zf(q[1])],[p[0],p[1],zf(p[1])])}
       for(const[a,c]of[[x0,cx-R],[cx+R,x1]])b.quad([a,12.6,zf(12.6)],[c,12.6,zf(12.6)],[c,H,zf(H)],[a,H,zf(H)]);
       b.c('#45545c',.16).t(1,1.6);b.quad([cx-R,12.6,zf(12.6)-.7],[cx+R,12.6,zf(12.6)-.7],[cx+R,H-.2,zf(H)-1.5],[cx-R,H-.2,zf(H)-1.5])}};
   for(const[x,z,ry,W,n]of[[0,z0+d/2,0,w,3],[w/2,z0,PI/2,d,3],[0,z0-d/2,PI,w,3],[-w/2,z0,-PI/2,d,3]]){b.push(x,0,z,ry);face(W,n);b.pop()}
   b.c('#4d7034',.9).t(16,.35).box(-6,.1,s.d/2-1.6,13,.7,1.3).box(9,.1,s.d/2-1.6,6,.7,1.3);
   b.wall(b.rect(0,z0,w+1,d+1),0,H);b.zone(b.rect(0,0,s.w-1,s.d-1),0,H+1);b.done(1100)}
  // 2. 松山雷達站：褐磚圓塔、出挑環廊、白色圓球
  {const s=BJ_SITES.lm_radar,b=new KB(s.x,s.z,s.rot,GND.terr(s.x,s.z));b.c('#a8a49a',.85).t(2,1.6).slab(0,0,s.w-1,s.d-1,.1);
   b.push(4,0,-6);b.c('#a98c72',.8).t(25,.9).cyl(0,.1,0,5.6,5.6,16.5,28,0);for(let i=0;i<12;i++){const a=i/12*TAU;b.c('#8a6f59',.8).t(0).box(Math.sin(a)*5.75,.1,Math.cos(a)*5.75,.7,16.5,.5,a)}
   for(const y of[5.4,10.4,15])b.c('#2a3338',.2).t(1,1.2).lathe(0,y,0,[[5.68,0],[5.68,1.3]],28);b.c('#c9b8a2',.75).t(0).lathe(0,16.6,0,[[5.6,0],[7.6,.9],[7.6,2.3],[7.2,2.3],[0,2.3]],32);
   b.c('#e9e7e0',.55).t(25,1.6);const P=[];for(let i=0;i<=16;i++){const a=-.42+(PI/2+.42)*i/16;P.push([Math.max(0,Math.cos(a)*5.9),2.4+5.9*Math.sin(a)+2.4])}b.lathe(0,16.6,0,P,36,{smooth:1});b.wall(ngon(12,6),0,24);b.pop();
   b.push(-11,0,-4);const Q_=b.rect(0,0,13,20);ktFloors(b,Q_,.1,8.2,4,{col:'#b79c82',gl:'#2a363c',f:.5});b.c('#8f8b82',.8).t(2).prism(b.rect(0,0,12.6,19.6),8.2,8.8);b.wall(b.rect(0,0,13.6,20.6),0,8.8);b.pop();
   b.zone(b.rect(0,0,s.w-1,s.d-1),0,28);b.done(1200)}
  // 4. 松江路口東南側長條工地：整圈淺色鋼板圍籬、裸土（W10、E01）
  {const s=BJ_SITES.lm_hoard,y=GND.terr(s.x,s.z),b=new KB(s.x,s.z,s.rot,y),D=new KB(s.x,s.z,s.rot,y),P=b.rect(0,0,s.w-.6,s.d-.6);b.c('#87745a',.9).t(0).slab(0,0,s.w-.8,s.d-.8,.1);ktDirt(b,ktOff(P,-1),.13);ktHoard(b,D,P,{h:3,p:4.8,panels:['steel','steel','steel','steel','steel','green'],gate:[[0,.62,8]]});b.done(900);D.done(260)}
  // 3. 中油濱江站：白色雨棚、藍紅色帶、加油島與站房
  {const s=BJ_SITES.lm_cpc,b=new KB(s.x,s.z,s.rot,GND.terr(s.x,s.z));b.c('#8f8d88',.9).t(2,2.4).slab(0,0,s.w-1,s.d-1,.08);
   b.c('#f1f3f4',.4).t(8,2).prism(b.rect(1,2,27,14),5.2,6.3,{bot:1});for(const[y,h,c]of[[5.35,.42,'#16459b'],[5.82,.18,'#d22630']])b.c(c,.4).t(0).prism(b.rect(1,2,27.1,14.1),y,y+h,{cap:0});
   dlText(b,'cpc',1,5.85,9.12,4.2,0,1.2,1.0);for(const x of[-7,9])for(const lz of[-1.5,5.5]){b.c('#e6e8ea',.4).t(8).box(x,.08,lz,.5,5.2,.5);b.c('#c9c6bd',.8).t(2).box(x,.08,lz,5.4,.18,1.3);for(const o of[-1.5,1.5]){b.c('#f3f4f4',.4).t(8).box(x+o,.26,lz,.95,1.75,.6);b.c('#16459b',.4).t(0).box(x+o,1.6,lz,.98,.42,.63);b.c('#15191c',.2).t(1).box(x+o,1.12,lz,.7,.36,.64)}b.wall(b.rect(x,lz,5.4,1.3),0,2.1)}
   for(const x of[-7,1,9])b.c('#fff7e6').t(7,1.6).box(x,5.14,2,2.4,.06,1.2);
   b.push(0,0,-9);ktFloors(b,b.rect(0,0,24,5),.08,4,3.9,{col:'#eceeef',gl:'#27343b',f:.3,t:8});b.wall(b.rect(0,0,24.5,5.5),0,4);b.pop();
   b.push(-15.5,0,10.2);b.c('#e6e8ea',.4).t(8).box(0,.08,0,.4,7,.4);b.c('#16459b',.4).box(0,4.4,0,2.6,2.6,.5);dlText(b,'cpc',0,5.7,.27,2.4,0,1.2,1.2);dlText(b,'cpc',0,5.7,-.27,2.4,PI,1.2,1.2);b.wall(b.rect(0,0,1,1),0,7);b.pop();
   b.zone(b.rect(0,0,s.w-1,s.d-1),0,7);b.done(900)}
}

// ── 建構全部車商地標
function lmDealers(){
  WD.dealerCars=[];
  if(!DL_SITES.length)return;
  dlInitTex();
  DLGL=new GB({position:3,normal:3});
  DL_SITES.forEach((site,i)=>{
    if(site.kind==='new'){try{SRB[site.id](site)}catch(e){console.error('LMK '+site.id+' '+(e.stack||e))}} // 逐棟建模，見 lm_showroom.js
    else buildUsedCluster(site,i);
  });
  ltDone(1500);
  lmBinjiang();
  dlTexDone();
  dlGlassDone();
}
{const a=lmOld;lmOld=function lmOld(){a();LMK.fn_='lmDealers';lmDealers()}}

// ── 車商聚落座標（預留給未來專屬車商標記使用，不併入地標 SPOTS）
const DEALER_SPOTS=[
  {id:'dealer_neihu',   n:'內湖舊宗汽車展間街',     x:1810,  z:-1360, r:140},
  {id:'used_chengde',   n:'承德路二手車聚落',       x:-2015, z:-4491, r:150},
  {id:'dealer_binjiang',n:'濱江街汽車展間與車行聚落',x:-150, z:-2090, r:260},
];

// ── 執行階段：將視野內展車送進 TRQ 實例管線繪製（不佔路邊停車 CPK 配額）
const DLC={H:null,near:[],lx:1e9,lz:1e9};
function drawDealerCars(c){
  const list=WD.dealerCars;
  if(!list||!list.length||typeof TRQ==='undefined'||typeof TRL==='undefined')return;
  if(!DLC.H){
    const H=DLC.H=new Map();
    for(const d of list){
      if(!TRL[d.k])continue;
      d._c=new T.Color(d.col);
      const q=(d.x/32+4096|0)*8192+(d.z/32+8192|0);
      let l=H.get(q);if(!l)H.set(q,l=[]);l.push(d);
    }
  }
  const R=Math.min(Q.det*1.6,240);
  if(Math.hypot(c.x-DLC.lx,c.z-DLC.lz)>10){
    DLC.lx=c.x;DLC.lz=c.z;
    const N=DLC.near=[],S=R+12;
    for(let i=(c.x-S)/32+4096|0;i<=((c.x+S)/32+4096|0);i++)
      for(let j=(c.z-S)/32+8192|0;j<=((c.z+S)/32+8192|0);j++){
        const l=DLC.H.get(i*8192+j);
        if(l)for(const d of l)if(Math.hypot(d.x-c.x,d.z-c.z)<S)N.push(d);
      }
  }
  const tm=U.uTime.value;
  for(const d of DLC.near){
    const a=d.rotSpd?d.a+tm*d.rotSpd:d.a;
    _te.set(0,a,0,'YXZ');_tm.makeRotationFromEuler(_te);_tm.setPosition(d.x,d.y,d.z);
    TRQ.add(d.k,_tm,d._c,0,0,d.head,0,0,Math.hypot(d.x-c.x,d.z-c.z),d.pv,1);
  }
}
