// ───────── 第 3 層地標：汽車經銷商旗艦展間（內湖／承德／濱江）與二手車商聚落 ─────────
// 基地範圍由 tools/l3_dealers.py 寫入 M['sites'] 與下表 DL_SITES（座標為 v2 遊戲座標；未與街景逐一並排比對，外觀屬推定）
const DL_SITES=[{"id":"dealer_nh_tesla","title":"Tesla 內湖服務中心","kind":"new","brand":"tesla","x":1678.39,"z":-1636.82,"rot":-1.4558,"w":46,"d":30,"lots":1},{"id":"dealer_nh_toyota","title":"Toyota 內湖旗艦展示中心","kind":"new","brand":"toyota","x":1780.26,"z":-1437.31,"rot":-1.05341,"w":48,"d":30,"lots":1},{"id":"dealer_nh_benz","title":"Mercedes-Benz 內湖旗艦中心","kind":"new","brand":"benz","x":1824.62,"z":-1363.46,"rot":-0.9999,"w":48,"d":30,"lots":1},{"id":"dealer_nh_porsche","title":"Porsche 台北內湖展示中心","kind":"new","brand":"porsche","x":2557.42,"z":-1310.86,"rot":-2.49983,"w":46,"d":28,"lots":1},{"id":"dealer_nh_audi","title":"Audi 內湖旗艦中心","kind":"new","brand":"audi","x":2143.98,"z":-1713.92,"rot":-2.62943,"w":46,"d":28,"lots":1},{"id":"dealer_nh_bmw","title":"BMW 台北內湖展示中心","kind":"new","brand":"bmw","x":2004.08,"z":-978.63,"rot":2.15534,"w":48,"d":30,"lots":1},{"id":"dealer_nh_honda","title":"Honda 內湖瑞光展示中心","kind":"new","brand":"honda","x":1673.96,"z":-2283.5,"rot":2.59142,"w":44,"d":28,"lots":1},{"id":"dealer_nh_lexus","title":"Lexus 內湖瑞光展示中心","kind":"new","brand":"lexus","x":1775.45,"z":-2215.65,"rot":2.54237,"w":46,"d":28,"lots":1},{"id":"dealer_cd_toyota","title":"Toyota 士林承德展示中心","kind":"new","brand":"toyota","x":-1655.46,"z":-3654.67,"rot":-1.64277,"w":46,"d":28,"lots":1},{"id":"dealer_cd_honda","title":"Honda Cars 台北士林店","kind":"new","brand":"honda","x":-1783.44,"z":-3650.63,"rot":-2.8561,"w":44,"d":28,"lots":1},{"id":"used_cd_6e","title":"承德路六段二手車聚落(東)","kind":"used","brand":"cd_6e","x":-1647.13,"z":-3846.71,"rot":-1.48858,"w":92,"d":26,"lots":3},{"id":"used_cd_6w","title":"承德路六段二手車聚落(西)","kind":"used","brand":"cd_6w","x":-1728.13,"z":-3860.95,"rot":1.70829,"w":96,"d":26,"lots":3},{"id":"used_cd_7e1","title":"承德路七段二手車聚落(東1)","kind":"used","brand":"cd_7e1","x":-1948.08,"z":-4485.75,"rot":-0.71912,"w":108,"d":28,"lots":4},{"id":"used_cd_7w1","title":"承德路七段二手車聚落(西1)","kind":"used","brand":"cd_7w1","x":-2052.27,"z":-4473.08,"rot":2.43457,"w":108,"d":28,"lots":4},{"id":"used_cd_7e2","title":"承德路七段二手車聚落(東2)","kind":"used","brand":"cd_7e2","x":-2115.08,"z":-4634.5,"rot":-0.796,"w":86,"d":26,"lots":3},{"id":"used_bj_import","title":"濱江外匯名車與保修聚落","kind":"used","brand":"bj_imp","x":144.82,"z":-2003.43,"rot":2.99207,"w":72,"d":26,"lots":2},{"id":"dealer_bj_mazda","title":"Mazda 濱江展示中心","kind":"new","brand":"mazda","x":-224.03,"z":-2045.41,"rot":3.0836,"w":40,"d":26,"lots":1},{"id":"dealer_bj_ford","title":"Ford 濱江展示中心","kind":"new","brand":"ford","x":-101.68,"z":-2112.99,"rot":-0.05819,"w":46,"d":30,"lots":1,"fl":2},{"id":"dealer_bj_nissan","title":"Nissan 民族東路展示中心","kind":"new","brand":"nissan","x":-532.14,"z":-1780.52,"rot":0.27028,"w":42,"d":26,"lots":1},{"id":"used_bj_minzu","title":"民族東路中古車聚落","kind":"used","brand":"bj_mz","x":-439.93,"z":-1801.68,"rot":0.1635,"w":82,"d":26,"lots":3},{"id":"dealer_bj_nissan2","title":"Nissan 濱江展示中心","kind":"new","brand":"nissan","x":-285.34,"z":-2116.67,"rot":-0.08309,"w":42,"d":21,"lots":1,"fl":1},{"id":"dealer_bj_lexus","title":"Lexus 濱江展示中心","kind":"new","brand":"lexus","x":-231.79,"z":-2114.34,"rot":-0.06597,"w":38,"d":24,"lots":1,"fl":3},{"id":"dealer_bj_bmw","title":"BMW 濱江展示中心","kind":"new","brand":"bmw","x":262.4,"z":-2062.63,"rot":-0.01179,"w":56,"d":30,"lots":1,"fl":4}];

// ── 品牌與虛構二手車行看板圖集（Canvas 動態繪製，單一 Draw Call）
const DLTX={R:{},g:null};
const DL_SIGNS=[
  // 新車經銷商（真實品牌）
  ['tesla',  'TESLA',         '內湖服務中心',           '#1a1d21','#e82127','#e82127','#e5e8ec'],
  ['benz',   'Mercedes-Benz', '內湖旗艦展示中心',       '#111316','#f0f3f6','#9ca5ad','#c8d0d8'],
  ['toyota', 'TOYOTA',        '展示暨服務中心',         '#f4f6f7','#d41b22','#d41b22','#24282c'],
  ['porsche','PORSCHE',       '台北內湖展示中心',       '#1c1e22','#e8dfc8','#c99b3b','#d5c7a1'],
  ['audi',   'Audi',          '內湖旗艦中心',           '#1d2024','#f2f4f6','#bb0a30','#cfd4da'],
  ['bmw',    'BMW',           '台北內湖展示中心',       '#f4f6f8','#134a8e','#1c69d4','#1f2730'],
  ['honda',  'HONDA',         '展示暨服務中心',         '#f5f6f7','#cc0000','#cc0000','#262a2e'],
  ['lexus',  'LEXUS',         '內湖展示中心',           '#141619','#ece9e0','#b8a16b','#d7caa5'],
  ['mazda',  'MAZDA',         '濱江展示中心',           '#181b1f','#eceff2','#8f98a0','#cfd5dc'],
  ['ford',   'FORD',          '濱江展示中心',           '#003478','#ffffff','#4294e8','#dcecff'],
  ['vw',     'VOLKSWAGEN',    '濱江展示中心',           '#0c2340','#ffffff','#2e7de1','#cfe4ff'],
  ['nissan', 'NISSAN',        '展示暨服務中心',           '#f2f4f6','#c3002f','#262a2e','#22262a'],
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
      if(k==='bmw'){ // BMW M 三色細飾條
        g.fillStyle='#009ada';g.fillRect(x+8,y+12,18,CH-26);
        g.fillStyle='#1c4293';g.fillRect(x+26,y+12,18,CH-26);
        g.fillStyle='#e11b22';g.fillRect(x+44,y+12,18,CH-26);
      }else{
        g.strokeStyle=ac;g.lineWidth=4;g.strokeRect(x+6,y+6,CW-12,CH-12);
      }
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
  const mat=patch(new T.MeshStandardMaterial({color:'#9dc2d6',roughness:.06,metalness:.22,transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide}),{key:'dlgl',nosvf:1}); // 受光材質必經 patch()：lights_fragment_begin 已全域改寫，要用到它宣告的 vWP／wUv／uSh
  const m=new T.Mesh(DLGL.build(),mat);
  m.renderOrder=7;m.userData.noH=1;GL.scene.add(m);
}

// ── 新車品牌建築風格與配車表（全使用 fleet.js 既有車款）
const BRAND_STYLE={
  tesla:  {wall:'#eceef0',trim:'#25292e',accent:'#e82127',floor:'#e6e8ea',pylon:'#1e2227',cars:['modelYJuniper','model3','modelY'],cols:['#e9edf0','#8f1522','#121417','#0b57c4','#8f959b']},
  benz:   {wall:'#1b1e23',trim:'#2f353d',accent:'#b8c1c9',floor:'#e2e4e6',pylon:'#14171b',cars:['c300','glc'],cols:['#e9edf0','#121417','#8f959b','#334957','#c0140f']},
  toyota: {wall:'#f0f2f3',trim:'#c8ced3',accent:'#d41b22',floor:'#eaece9',pylon:'#d41b22',cars:['cross','altis','rav4','camry','yarisCross','gr','sienta'],cols:['#f0efed','#e7e9ed','#586d73','#303540','#c0140f','#dfcdc0','#8f959b']},
  porsche:{wall:'#23262b',trim:'#e5e2da',accent:'#c99b3b',floor:'#e8e6e0',pylon:'#1b1d21',cars:['carrera','macan'],cols:['#d7b536','#ad2432','#e9edf0','#121417','#0b57c4','#1f7a4d']},
  audi:   {wall:'#262a30',trim:'#464d56',accent:'#bb0a30',floor:'#e2e4e7',pylon:'#1e2126',cars:['rs6'],cols:['#2861a4','#e9edf0','#121417','#8f959b','#c0140f','#1f7a4d']},
  bmw:    {wall:'#eff2f5',trim:'#cfd6de',accent:'#1c69d4',floor:'#eaedf0',pylon:'#f2f5f8',cars:['m3','m2'],cols:['#185c47','#85b9d6','#e9edf0','#121417','#0b57c4','#c0140f']},
  honda:  {wall:'#eff1f2',trim:'#d2d6da',accent:'#cc0000',floor:'#e8eae9',pylon:'#cc0000',cars:['crv','hrv','fit'],cols:['#e9edf0','#575c62','#b8bdc0','#80bacc','#c0140f','#121417']},
  lexus:  {wall:'#191c20',trim:'#34383e',accent:'#bfa46b',floor:'#dfdcd4',pylon:'#14161a',cars:['nx'],cols:['#d9d5c9','#e9edf0','#121417','#334957','#8f959b','#6b1f1f']},
  mazda:  {wall:'#1d2025',trim:'#3a3f46',accent:'#9b1623',floor:'#e4e6e8',pylon:'#1a1d21',cars:['mazda3'],cols:['#a00e21','#e9edf0','#4a4d50','#121417','#303540']},
  ford:   {wall:'#edf0f3',trim:'#c5ccd4',accent:'#003478',floor:'#e7eaed',pylon:'#003478',cars:['focus'],cols:['#2369b6','#e9edf0','#c0140f','#8f959b','#121417']},
  vw:     {wall:'#eef2f6',trim:'#cbd4df',accent:'#0c2340',floor:'#e8ecf0',pylon:'#0c2340',cars:['golf','id4'],cols:['#b91e23','#dfa338','#e9edf0','#0b57c4','#121417']},
  nissan: {wall:'#eceef0',trim:'#34383d',accent:'#c3002f',floor:'#e6e8ea',pylon:'#24282d',cars:['kicks','tiida'],cols:['#d86022','#e9edf0','#7c8991','#c0140f','#121417']},
};

// 二手車商聚落各分格店招、配色與車池
const USED_THEMES={
  cd_6e:  {lots:[['u_cd1','#b91d22','#e6e4dc'],['u_cd2','#124a8c','#dce3eb'],['u_cd3','#d96314','#ebe6dc']],pool:'used_mix'},
  cd_6w:  {lots:[['u_cd4','#232c35','#e2e5e8'],['u_cd5','#0e6b46','#e1ebe6'],['u_cd6','#c92a2a','#ece4dc']],pool:'used_mix'},
  cd_7e1: {lots:[['u_cd7','#1a3a6b','#dde4ec'],['u_cd8','#d9480f','#ece4dc'],['u_cd9','#1864ab','#dfe7ef'],['u_cd10','#2b8a3e','#e1ece3']],pool:'used_mix'},
  cd_7w1: {lots:[['u_cd11','#a61e4d','#ece1e6'],['u_cd12','#262b30','#e4e5e7'],['u_cd13','#0b4f6c','#dde8ec'],['u_cd14','#c92a2a','#ece4df']],pool:'used_mix'},
  cd_7e2: {lots:[['u_cd15','#1e2228','#dfe2e6'],['u_cd16','#1971c2','#dee7f0'],['u_cd17','#c87108','#ece6dc']],pool:'used_mix'},
  bj_imp: {lots:[['u_bj1','#171c22','#dfe2e6'],['u_bj2','#242f3b','#dbe3ea']],pool:'import_mix',bay:1},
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

// ── 建構：新車品牌旗艦展間
function buildNewDealer(site,idx){
  const S=BRAND_STYLE[site.brand]||BRAND_STYLE.toyota;
  const R=RNG(7001+idx*97);
  const y0=GND.terr(site.x,site.z);
  const b=new LB(site.x,site.z,site.rot,y0);
  const W=site.w,D=site.d;
  // 整片基地高質感石板前庭鋪面（留 0.5m 內縮避免擦邊）
  b.c('#bdbab2',.78).t(2,1.5).slab(0,0,W-1,D-1,.10);
  // 建築主體坐落於基地後半段：寬 bw、深 bd、正面櫥窗位於 zFront
  const bw=W-4.4,bd=Math.min(14.5,D*.49),zBack=-D/2+1.2,zFront=zBack+bd,zMid=(zBack+zFront)/2;
  const h1=5.6,h2=9.6;

  // 1F 室內展間亮面地坪＋後背品牌形象牆＋兩側實牆後段
  b.c(S.floor,.35).t(2,1.2).box(0,.06,zMid,bw-.4,.12,bd-.4);
  b.c(S.wall,.48).t(8,1.5).box(0,0,zBack+.35,bw,h1,.7);
  for(const sd of[-1,1]){
    b.c(S.wall,.48).t(8,1.5).box(sd*(bw/2-.35),0,zBack+bd*.26,.7,h1,bd*.52);
  }
  // 室內後背發光品牌主視覺牆＋展示牆招牌
  b.c(S.pylon,.42).t(8,1.2).box(0,.18,zBack+.88,Math.min(18,bw*.44),4.6,.22);
  dlText(b,site.brand,0,3.2,zBack+1.04,Math.min(12,bw*.30),0,1.25);
  // 1F 天花白光線形燈帶（照亮室內展車）
  b.c('#eef2f4',.6).t(0).box(0,h1-.14,zMid,bw-.4,.14,bd-.4);
  for(const lx of[-bw*.28,0,bw*.28])b.c('#fff7e6').t(7,1.9).box(lx,h1-.18,zMid+.6,bw*.20,.06,.35);
  // 1F 中央圓形展示轉盤
  const turZ=zMid+.8;
  b.c('#30353b',.4).t(8).cyl(0,.14,turZ,2.75,2.75,.12,24);
  b.c('#dfe4e8',.28).t(0).cyl(0,.26,turZ,2.62,2.62,.02,24);
  b.c(S.accent).t(7,1.4).cyl(0,.16,turZ,2.78,2.78,.05,24);

  // 1F 正面與前側落地櫥窗鋁框立柱＋透明玻璃
  const nBay=Math.max(4,Math.round(bw/4.6));
  b.c('#2c3238',.35).t(8);
  for(let i=0;i<=nBay;i++){
    const x=-bw/2+i*bw/nBay;
    b.box(x,.1,zFront-.12,.22,h1-.1,.24);
  }
  // 落地門框橫樑
  b.box(0,h1-.22,zFront-.12,bw,.26,.28);
  b.box(0,.16,zFront-.12,bw,.12,.24);
  // 兩側前半段窗框柱
  for(const sd of[-1,1]){
    b.box(sd*(bw/2-.12),h1-.22,zBack+bd*.76,.26,.26,bd*.48);
    b.box(sd*(bw/2-.12),.1,zMid+bd*.24,.24,h1-.1,.22);
  }
  // 透明玻璃櫥窗（正面＋兩側前半段）
  dlGlassQuad(b,[-bw/2+.2,.22,zFront-.10],[bw/2-.2,.22,zFront-.10],[bw/2-.2,h1-.24,zFront-.10],[-bw/2+.2,h1-.24,zFront-.10]);
  dlGlassQuad(b,[bw/2-.10,.22,zFront-.2],[bw/2-.10,.22,zBack+bd*.52],[bw/2-.10,h1-.24,zBack+bd*.52],[bw/2-.10,h1-.24,zFront-.2]);
  dlGlassQuad(b,[-bw/2+.10,.22,zBack+bd*.52],[-bw/2+.10,.22,zFront-.2],[-bw/2+.10,h1-.24,zFront-.2],[-bw/2+.10,h1-.24,zBack+bd*.52]);

  // 2F 上層現代鋁板建築量體＋兩側商辦長窗＋企業色帶＋迎賓雨棚
  b.c(S.wall,.45).t(8,1.6).prism(b.rect(0,zMid,bw+.4,bd+.4),h1,h2);
  const sw=Math.min(18.0,bw*.44),sh=sw/4;
  // 2F 正面左右深色玻璃長窗（避開中央招牌）
  const gw=Math.max(0,(bw-sw)/2-1.8);
  if(gw>2.5){
    for(const sd of[-1,1])b.c('#2b3b44',.10).t(1,3.4).box(sd*(sw/2+1.0+gw/2),h1+.95,zFront+.24,gw,2.55,.12);
  }
  b.c(S.trim,.42).t(8,1.2).prism(b.rect(0,zMid,bw+.7,bd+.7),h2-.5,h2+.35,{cap:0});
  // 企業識別色帶與夜間光條
  b.c(S.accent,.38).t(0).prism(b.rect(0,zMid,bw+.78,bd+.78),h1+.1,h1+.72,{cap:0});
  b.c('#fff5de').t(7,1.5).box(0,h1-.06,zFront+1.0,bw*.72,.08,1.5);
  // 迎賓出挑雨棚（正面出挑 2.0m）
  b.c(S.trim,.42).t(8).box(0,h1-.12,zFront+1.0,bw*.82,.38,2.0);
  // 正面與側面 2F 大型品牌招牌（維持 4:1 原生字體比例）
  dlText(b,site.brand,0,h1+2.25,zFront+.48,sw,0,1.35,sh);
  dlText(b,site.brand,bw/2+.48,h1+2.25,zMid,Math.min(10.5,bd*.75),PI/2,1.1);
  dlText(b,site.brand,-bw/2-.48,h1+2.25,zMid,Math.min(10.5,bd*.75),-PI/2,1.1);
  // 展間上方的辦公樓層（濱江街一帶是 4～6 層的汽車大樓）
  const hT=h2+(site.fl||0)*3.7;
  if(site.fl){const Q_=b.rect(0,zMid,bw-1.2,bd-1.2);ktFloors(b,Q_,h2+.35,hT,3.7,{col:S.wall,gl:'#2b3b44',f:.46,e:.22,r:.5,t:8,tp:1.6});ktPiers(b,ktOff(Q_,.12),h2+.35,hT,4.6,.42,.34,{});b.c(S.trim,.5).t(8).prism(b.rect(0,zMid,bw-.6,bd-.6),hT,hT+.9);dlText(b,site.brand,-bw*.28,hT-1.9,zMid+bd/2-.18,Math.min(11,bw*.3),0,1.2)}
  // 屋頂空調機組
  b.c('#8d9396',.65).t(8).box(-bw*.25,hT+(site.fl?.9:0),zMid-1,4.8,1.8,3.2).box(bw*.25,hT+(site.fl?.9:0),zMid-1,4.2,1.5,2.8);

  // 路側獨立品牌圖騰柱（Pylon Sign，放在右前角退縮處）
  const px=W/2-3.4,pz=D/2-3.2;
  b.c('#686d70',.8).t(2,1).box(px,0,pz,2.2,.35,1.2);
  b.c(S.pylon,.38).t(8).box(px,.35,pz,1.8,6.8,.62);
  b.c(S.accent,.35).t(7,1.4).box(px,.5,pz,1.88,6.5,.14);
  dlText(b,site.brand,px,5.6,pz+.34,2.0,0,1.4,1.3);
  dlText(b,site.brand,px,5.6,pz-.34,2.0,PI,1.4,1.3);

  // 左前角小花台點綴
  const fx=-W/2+4.2,fz=D/2-2.6;
  b.c('#7d7a72',.85).t(2,1).box(fx,.08,fz,4.6,.48,1.8);
  b.c('#4d7034',.9).t(16,.35).box(fx,.56,fz,4.2,.45,1.4);

  // 碰撞與地標占地（包住建築主體與圖騰柱；前庭留空給玩家開進去打卡拍照）
  b.wall(b.rect(0,zMid,bw+.8,bd+.8),0,hT+.9);
  b.wall(b.rect(px,pz,2.2,1.3),0,7.2);
  b.wall(b.rect(fx,fz,4.6,1.8),0,1.2);
  b.zone(b.rect(0,0,W-1,D-1),0,hT+2.8);
  b.done(1000);

  // ── 室內展示車（3 台：中央轉盤 1 台緩慢自轉 ＋ 左右各 1 台）
  const pickCar=i=>S.cars[i%S.cars.length];
  const pickCol=i=>S.cols[i%S.cols.length];
  dlPushCar(site,0,y0+.28,turZ,.45,pickCar(0),pickCol(0),{indoor:1,rotSpd:.18,head:1});
  if(bw>=26){
    const sx=Math.min(9.5,bw*.29);
    dlPushCar(site,-sx,y0+.18,turZ-.4,.26,pickCar(1),pickCol(1),{indoor:1,head:.6});
    dlPushCar(site, sx,y0+.18,turZ-.4,-.26,pickCar(2),pickCol(2),{indoor:1,head:.6});
  }
  // ── 戶外前庭展示車（整齊斜停面向馬路）
  const outZ=zFront+5.6;
  if(outZ+2.6<D/2-1.2){
    const span=W-14.5;
    const cnt=Math.max(3,Math.min(6,Math.floor(span/4.4)));
    for(let i=0;i<cnt;i++){
      const u=-span/2+(i+.5)*(span/cnt)-.8;
      // 避開圖騰柱與花台
      if(Math.hypot(u-px,outZ-pz)<4.5||Math.hypot(u-fx,outZ-fz)<4.5)continue;
      const ci=i+3;
      dlPushCar(site,u,y0+.10,outZ,.36,pickCar(ci),pickCol((ci+R.i(0,4))%S.cols.length),{indoor:0});
    }
  }
}

// ── 建構：二手車商聚落（多間緊鄰的台灣開放式鐵皮雨棚車行＋密集跨世代車陣）
function buildUsedCluster(site,idx){
  const TH=USED_THEMES[site.brand]||USED_THEMES.cd_6e;
  const pool=CAR_POOLS[TH.pool]||CAR_POOLS.used_mix;
  const R=RNG(9001+idx*131);
  const y0=GND.terr(site.x,site.z);
  const b=new LB(site.x,site.z,site.rot,y0);
  const W=site.w,D=site.d;
  const lots=TH.lots,nLot=lots.length;
  const lw=(W-1.6)/nLot;

  // 整座聚落的水泥瀝青場地鋪面
  b.c('#8d8c86',.86).t(2,1.6).slab(0,0,W-.8,D-.8,.08);
  // 場地後圍牆與左右分隔矮牆
  b.c('#75736c',.85).t(2,1.2).box(0,.08,-D/2+.65,W-1.2,2.2,.35);
  for(const sd of[-1,1])b.box(sd*(W/2-.65),.08,0,.35,1.6,D-1.6);

  const zBack=-D/2+1.0,offD=5.6,zOffMid=zBack+offD/2,zOffFront=zBack+offD;
  const zRoof0=zOffFront-.2,zRoof1=D/2-3.4,roofD=zRoof1-zRoof0,zRoofMid=(zRoof0+zRoof1)/2;

  lots.forEach(([signKey,colMain,roofCol],li)=>{
    const cx0=-((W-1.6)/2)+(li+.5)*lw;
    const hRoof=4.5+(li%2)*.28;
    const wUse=lw-.45;

    // 1. 後方小型玻璃辦公室（或濱江外匯保修捲門工位）
    const ow=Math.min(11.5,wUse*.48);
    const ox=cx0-(li%2?1:-1)*(wUse*.18);
    b.c('#e6e5de',.68).t(8,1.3).prism(b.rect(ox,zOffMid,ow,offD),0,3.5);
    b.c(colMain,.45).t(0).prism(b.rect(ox,zOffMid,ow+.24,offD+.24),3.05,3.55,{cap:0});
    b.c('#2b3c46',.14).t(1,3.4).box(ox,.35,zOffFront+.04,ow*.72,2.4,.12);
    // 辦公室屋頂冷氣室外機
    b.c('#c4c7c9',.6).t(8).box(ox-ow*.25,3.5,zOffMid,.9,.7,.5).box(ox-ow*.12,3.5,zOffMid,.9,.7,.5);
    b.wall(b.rect(ox,zOffMid,ow+.3,offD+.3),0,3.8);

    // 若是濱江外匯保修聚落，在辦公室另一側加灰色鐵捲門保修工位
    if(TH.bay){
      const bx=cx0+(li%2?1:-1)*(wUse*.24),bw2=Math.min(10,wUse*.42);
      b.c('#555b60',.65).t(8,1.2).prism(b.rect(bx,zOffMid,bw2,offD),0,4.2);
      for(const dx of[-bw2*.24,bw2*.24]){
        b.c('#9fa4a8',.55).t(8,.6).box(bx+dx,.08,zOffFront+.04,bw2*.40,3.1,.12);
        b.c('#e6b81c',.6).t(0).box(bx+dx,3.22,zOffFront+.08,bw2*.42,.16,.12);
      }
      b.wall(b.rect(bx,zOffMid,bw2+.3,offD+.3),0,4.4);
    }

    // 2. 挑高開放式鋼構鐵皮雨棚（柱子排在左右邊界與後側，中間完全淨空擺車）
    const pCol='#43494f';
    b.c(pCol,.48).t(8);
    for(const sx of[-wUse/2+.35,wUse/2-.35]){
      for(const sz of[zRoof0+.6,zRoofMid,zRoof1-.5]){
        b.box(cx0+sx,.08,sz,.28,hRoof,.28);
      }
      // 縱向鋼樑
      b.box(cx0+sx,hRoof-.22,zRoofMid,.22,.28,roofD);
    }
    // 橫向桁架鋼樑
    for(const sz of[zRoof0+.6,zRoofMid,zRoof1-.5]){
      b.box(cx0,hRoof-.20,sz,wUse,.24,.22);
    }
    // 浪板微斜屋頂（前略高後略低）
    b.c(roofCol,.58).t(8,1.6).prism(
      [[cx0-wUse/2,zRoof1],[cx0+wUse/2,zRoof1],[cx0+wUse/2,zRoof0],[cx0-wUse/2,zRoof0]],
      hRoof,hRoof+.28
    );
    // 棚下高亮度白色日光燈條（2 排）
    for(const sz of[zRoof0+roofD*.32,zRoof0+roofD*.72]){
      b.c('#fffaf0').t(7,2.1).box(cx0,hRoof-.28,sz,wUse*.76,.06,.24);
    }

    // 3. 超大高彩度門眉橫式招牌（掛在雨棚最前方，面向馬路，嚴格保持 4:1 原生字體比例不拉伸！）
    const fh=2.25,fy=hRoof+.20,signW=Math.min(wUse-1.4,fh*4.2);
    b.c(colMain,.45).t(0).box(cx0,fy-.05,zRoof1-.15,wUse+.1,fh+.22,.36);
    dlText(b,signKey,cx0,fy+fh/2,zRoof1+.09,signW,0,1.35,signW/4);
    // 招牌投射燈臂
    b.c('#303438',.5).t(0);
    for(let k=0;k<4;k++){
      const lx=cx0-wUse*.36+k*(wUse*.24);
      b.box(lx,fy+fh+.05,zRoof1+.45,.06,.06,.95);
      b.c('#fff5d6').t(7,1.8).box(lx,fy+fh-.02,zRoof1+.90,.28,.08,.16);
      b.c('#303438',.5).t(0);
    }

    // 4. 台灣中古車行靈魂：簷下五彩三角旗串（紅／黃／藍／白交錯）
    const pCols=['#e02424','#f5c518','#1c64f2','#f3f4f6','#f97316'];
    const nFlag=Math.max(8,Math.floor(wUse/1.3));
    for(let k=0;k<nFlag;k++){
      const fx=cx0-wUse/2+.8+k*((wUse-1.6)/nFlag);
      const sag=Math.sin((k+.5)/nFlag*PI)*.26;
      const fy0=hRoof-.24-sag;
      b.c(pCols[(k+li)%pCols.length],.65).t(0).tri([fx-.22,fy0,zRoof1-.05],[fx+.22,fy0,zRoof1-.05],[fx,fy0-.52,zRoof1-.05]);
    }

    // 5. 密集跨世代二手車車陣（前排＋後排，每間 8–10 台，車距精算確保 0 重疊！）
    const innerW=wUse-2.4;
    const perRow=Math.max(3,Math.min(6,Math.floor(innerW/3.7)));
    const rowZs=roofD>=13.5?[zRoof1-3.1,zRoof1-9.6]:[zRoof1-3.6];
    for(let ri=0;ri<rowZs.length;ri++){
      const rz=rowZs[ri];
      if(rz-2.8<zOffFront+.6)continue;
      for(let ci=0;ci<perRow;ci++){
        const u=cx0-innerW/2+(ci+.5)*(innerW/perRow);
        const k=pool[R.i(0,pool.length-1)];
        const col=USED_COLS[R.i(0,USED_COLS.length-1)];
        const ang=(ri===0?.24:-.18)+(R()-.5)*.08;
        dlPushCar(site,u,y0+.10,rz,ang,k,col,{indoor:0});
      }
    }
  });

  // 左右後圍牆碰撞
  b.wall(b.rect(0,-D/2+.65,W-1.2,.45),0,2.4);
  for(const sd of[-1,1])b.wall(b.rect(sd*(W/2-.65),0,.45,D-1.6),0,1.8);
  b.zone(b.rect(0,0,W-.8,D-.8),0,6.8);
  b.done(950);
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
    if(site.kind==='new')buildNewDealer(site,i);
    else buildUsedCluster(site,i);
  });
  lmBinjiang();
  dlTexDone();
  dlGlassDone();
}
{const a=lmOld;lmOld=function lmOld(){a();LMK.fn_='lmDealers';lmDealers()}}

// ── 車商聚落座標（預留給未來專屬車商標記使用，不併入地標 SPOTS）
const DEALER_SPOTS=[
  {id:'dealer_neihu',   n:'內湖舊宗汽車展間街',     x:1810,  z:-1360, r:140},
  {id:'used_chengde',   n:'承德路二手車聚落',       x:-1995, z:-4480, r:150},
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
