// 台灣車隊。建模和物理共用公尺座標，+Z 為車頭。車重、出力、極速為遊戲設定。
// dims = 車長、寬、高、軸距、前懸、胎半徑。profile 由前至後依序是
// 擋風玻璃下緣、車頂前緣、車頂後緣、後窗下緣的 Z，再接引擎蓋與車尾高度。
const FLEET = {};
const kWtoHp=kw=>Math.round(kw*1.35962);
const axleDrive=a=>a==='R'||a==='ER'?[0,1]:a==='A'?[.4,.6]:a==='EP'?[.40,.60]:a==='E'?[.43,.57]:[1,0];
const driveLabel=(d,ev)=>d[0]===0?'後驅':d[1]===0?'前驅':ev?'雙馬達四驅':'四驅';
const carClass=(pw,bike)=>bike?'M':pw>=300?'S1':pw>=175?'A':pw>=110?'B':'C';
// TODO: 車輛調校與改裝（輪胎配方、輪圈尺寸、煞車、懸吊、動力調校）；目前先保留內部配置並套用各車原廠設定，不開放玩家自選。
// 輪胎配方：影響乾地抓地、煞車縱向制動、滑移峰值、極限衰減與濕地／砂石適應性
const TIRES=[
  {id:'street',label:'節能舒適胎',sub:'均衡耐磨',dMu:0,  brk:1.30,kp:.105,ap:.148,drop:.15,wet:.13,dirt:.68},
  {id:'sport', label:'性能街胎',  sub:'街道操控',dMu:.06,brk:1.35,kp:.094,ap:.132,drop:.17,wet:.17,dirt:.60},
  {id:'semi',  label:'半熱熔胎',  sub:'山道競技',dMu:.14,brk:1.40,kp:.084,ap:.116,drop:.19,wet:.26,dirt:.48},
  {id:'slick', label:'熱熔胎',    sub:'乾地極限',dMu:.23,brk:1.45,kp:.075,ap:.102,drop:.22,wet:.42,dirt:.36}
];
const TIRE_MAP=Object.fromEntries(TIRES.map(t=>[t.id,t]));
const SPORT_TIRE_IDS=new Set(['c300','glc','modelY','modelYJuniper','model3']);
const defaultTireFor=(id,mu,bike,heavy)=>bike||heavy?'street':mu>=1.11||SPORT_TIRE_IDS.has(id)?'sport':'street';
// 懸吊設定（內部配置，後續改裝 TODO 可開放調校／換裝避震器）
// x0: 靜態下沉量（越小彈簧越硬）, travel: 觸底行程, arb: 防傾桿倍率, damp: 阻尼倍率, pitchK: 俯仰側傾力臂係數, hcg: 質心高度微調
const SUSPS=[
  {id:'utility',label:'商用強化',x0:.086,travel:.090,arb:.42,damp:.90,pitchK:.70,hcg:.02},
  {id:'comfort',label:'舒適懸吊',x0:.076,travel:.078,arb:.52,damp:.98,pitchK:.62,hcg:0},
  {id:'touring',label:'運動舒適',x0:.066,travel:.070,arb:.66,damp:1.08,pitchK:.56,hcg:-.01},
  {id:'sport',  label:'運動懸吊',x0:.057,travel:.063,arb:.80,damp:1.17,pitchK:.50,hcg:-.015},
  {id:'track',  label:'競技懸吊',x0:.050,travel:.058,arb:.92,damp:1.25,pitchK:.45,hcg:-.02}
];
const SUSP_MAP=Object.fromEntries(SUSPS.map(s=>[s.id,s]));
const TRACK_SUSP_IDS=new Set(['m2','m3','carrera']);
const TOURING_SUSP_IDS=new Set(['mazda3','focus','golf','c300','glc','modelY','modelYJuniper','model3','gogoro2']);
const SPORT_BIKE_IDS=new Set(['cygnus','jet']);
function defaultSuspFor(id,body,mu,bike,heavy,trimId){
  if(heavy||body==='van'||body==='pickup')return 'utility';
  if(bike)return SPORT_BIKE_IDS.has(id)?'sport':id==='gogoro2'?'touring':'comfort';
  if(TRACK_SUSP_IDS.has(id))return 'track';
  if(id==='gr'||trimId==='gti'||trimId==='r'||trimId==='st'||trimId==='perf'||trimId==='c43'||trimId==='glc43'||trimId==='25t'||trimId==='turbo')return 'sport';
  if(trimId==='grs'||trimId==='s'||trimId==='20'&&id==='altis10'||trimId==='20'&&id==='focus3'||(id==='nx'&&(trimId==='nx350'||trimId==='nx450h'))||TOURING_SUSP_IDS.has(id))return 'touring';
  return mu>=1.14?'sport':mu>=1.08?'touring':'comfort';
}
const suspFields=(id,body,mu,bike,heavy,layout,trimId,suspId)=>{
  const defId=defaultSuspFor(id,body,mu,bike,heavy,trimId);
  const s=SUSP_MAP[suspId]||SUSP_MAP[defId];
  return {susp:s.id,suspLabel:s.label,defaultSusp:defId,suspLayout:layout,suspSpec:s};
};
// 解析輪圈尺寸（吋），大輪圈可容納更大碟盤與卡鉗進而提升煞車能力
function parseRim(size){
  const m=[...String(size||'').matchAll(/(?:R|-)(\d+(?:\.\d+)?)/g)].map(q=>+q[1]);
  const f=m[0]||16,r=m[1]??f,avg=(f+r)/2;
  return {f,r,avg,label:f===r?f+' 吋':`前${f}/後${r}吋`};
}
const rimBrakeFactor=(rim,bike,heavy)=>heavy?.90:bike?Math.min(1.12,Math.max(.95,1+(rim.avg-10)*.025)):Math.min(1.18,Math.max(.90,1+(rim.avg-16)*.032));
const tireFields=(id,baseMu,bike,heavy,tireSize,tireId)=>{
  const defId=defaultTireFor(id,baseMu,bike,heavy);
  const defT=TIRE_MAP[defId],t=TIRE_MAP[tireId]||defT;
  const rim=parseRim(tireSize);
  const rimBrk=+rimBrakeFactor(rim,bike,heavy).toFixed(3);
  const mu=+(baseMu+(t.dMu-defT.dMu)).toFixed(3);
  const brkMul=+(bike?Math.min(t.brk*rimBrk,1.18):t.brk*rimBrk).toFixed(3);
  const brkG=+(mu*brkMul).toFixed(2);
  return {mu,tire:t.id,tireLabel:t.label,defaultTire:defId,defaultTireLabel:defT.label,tireSpec:t,
    rim:rim.avg,rimF:rim.f,rimR:rim.r,rimLabel:rim.label,rimBrk,brkMul,brkG};
};
// 同車系不同動力可覆寫基本聲浪，車流沿用預設車款。
const engineSound={
  crv:'i4t',crv5:'i4t',nx:'i4t',golf:'i4t',c300:'i4t',glc:'i4t',x3:'i4t',
  gr:'i3t',focus:'i3t',x1:'i3t',m2:'i6t',m3:'i6t',carrera:'b6t',
  macan:'v6t',cayenne:'v6t',rs6:'v8t'
};
const trimSound={
  nx:{nx200:'i4',nx250:'i4',nx350h:'i4',nx450h:'i4'},
  golf:{230:'i3t'},focus:{st:'i4t'},focus3:{st:'i4t'},tiida:{turbo:'i4t'},mazda3:{'25t':'i4t'}
};
function vehicle(id,n,body,dims,profile,drive,weight,col,desc){
  const [l,w,hy,wb,over,r]=dims, hz=l/2, hx=w/2, z=hz-over;
  const [mass,pw,top,pr,axle='F',mu=1.04]=drive;
  const heavy=['bus','coach','box','flat','mixer','garbage','semi'].includes(body);
  const ww=heavy?.26:r>.34?.225:.205, track=hx-ww/2-(heavy?.065:.032);
  const ev=axle[0]==='E',drv=axleDrive(axle);
  FLEET[id]={n,body,hx,hz,hy,wb,r,ww,wh:[[track,r,z],[track,r,z-wb]],profile,
    mass,pw,hp:kWtoHp(pw),top,pr,drive:drv,driveText:driveLabel(drv,ev),baseMu:mu,mu,
    rpm:ev?16000:pw>200?7500:6600,ev,snd:ev?'ev':heavy?'diesel':engineSound[id]||'i4',
    cls:carClass(pw,false),kind:bodyName[body],col,c2:'#191b20',
    desc,weight,heavy,play:pr!=null, taxi:body==='taxi'};
}
const bodyName={wagon:'旅行車',sedan:'四門房車',suv:'休旅車',hatch:'掀背車',mpv:'七人座 MPV',ev:'雙馬達電動車',coupe:'雙門跑車',van:'廂型車',pickup:'小貨車',taxi:'計程車',box:'廂式貨車',flat:'大貨車',mixer:'混凝土攪拌車',garbage:'壓縮式垃圾車',semi:'半掛式卡車',bus:'市區公車',coach:'國道客運'};
vehicle('altis','Toyota Corolla Altis','sedan',[4.63,1.78,1.435,2.7,.935,.316],[1.19,.32,-1.0,-1.84,.742,1.045],[1280,103,195,0],14,'#e7e9ed','1.8 升前驅房車，起步溫和，適合熟悉市區路線。');
vehicle('fit','Honda Fit','hatch',[4.045,1.695,1.535,2.53,.83,.3],[1.38,.49,-1.27,-1.89,.71,.99],[1110,89,185,8500],5,'#80bacc','短車尾與大面積前擋，穿梭巷弄很靈活。');
vehicle('sienta','Toyota Sienta','mpv',[4.235,1.695,1.675,2.75,.8,.31],[1.42,.48,-1.64,-2.04,.76,1.02],[1325,103,180,10000],4,'#adbe51','窄車身配上長軸距，過彎時記得留意內輪差。');
vehicle('yarisCross','Toyota Yaris Cross','suv',[4.31,1.77,1.655,2.62,.85,.341],[1.17,.5,-1.31,-1.96,.90,1.06],[1155,78,175,11500],6,'#dfcdc0','輕巧的 1.5 升小休旅，適合走走停停的市區。');
vehicle('kicks','Nissan Kicks','suv',[4.31,1.76,1.61,2.62,.87,.343],[1.14,.43,-1.22,-1.98,.86,1.04],[1190,100,182,13000],4,'#d86022','雙色車身配短後懸，收油就能輕快入彎。');
vehicle('hrv','Honda HR-V','suv',[4.385,1.79,1.59,2.61,.895,.343],[1.12,.37,-1.09,-2.03,.89,1.07],[1270,89,182,15000],5,'#b8bdc0','斜背小休旅，輕踩油門沿著河岸巡航。');
vehicle('cross','Toyota Corolla Cross','suv',[4.46,1.825,1.62,2.64,.955,.345],[1.12,.38,-1.34,-2.07,.93,1.165],[1335,103,190,18000],16,'#f0efed','1.8 升都會休旅，轉向平穩，適合長途探索。');
vehicle('mazda3','Mazda 3','hatch',[4.46,1.795,1.435,2.725,.92,.328],[.98,.19,-1.07,-2.04,.79,.977],[1380,121,210,22500],4,'#a00e21','長車頭與短車尾，彎中收油能讓車頭更快轉入。');
vehicle('rav4','Toyota RAV4','suv',[4.6,1.855,1.685,2.69,.91,.362],[1.13,.42,-1.49,-2.15,.962,1.097],[1530,127,195,25000],9,'#586d73','第五代 2.0 升前驅車型，寬輪距帶來穩定的高速表現。');
vehicle('camry','Toyota Camry','sedan',[4.885,1.84,1.445,2.825,.975,.334],[1.16,.23,-.95,-2.01,.78,.946],[1550,152,220,32000],4,'#303540','長軸距中型房車，適合在快速道路上巡航。');
vehicle('crv','Honda CR-V','suv',[4.695,1.865,1.68,2.7,.93,.36],[1.09,.35,-1.55,-2.22,.965,1.093],[1550,142,200,33500],6,'#575c62','1.5 升渦輪休旅，出彎再加速時扭力充足。');
vehicle('nx','Lexus NX 350','suv',[4.66,1.865,1.66,2.69,.995,.361],[1.08,.33,-1.23,-2.14,.92,1.095],[1830,205,215,46500,'A',1.10],5,'#d9d5c9','四輪驅動搭配渦輪引擎，雨天起步更穩。');
vehicle('golf','Volkswagen Golf GTI','hatch',[4.287,1.789,1.478,2.627,.88,.319],[1.07,.38,-1.41,-2.01,.8,.978],[1440,180,250,52000,'F',1.14],2,'#b91e23','前驅鋼砲，出彎時逐步加深油門，避免推頭。');
vehicle('c300','Mercedes-Benz C 300','sedan',[4.751,1.82,1.437,2.865,.87,.33],[1.01,.15,-.95,-1.887,.79,.93],[1675,190,250,59000,'R',1.12],3,'#979da4','前置後驅，利用重心轉移調整彎中路線。');
vehicle('modelY','Tesla Model Y LR','ev',[4.751,1.921,1.624,2.89,.875,.35605],null,[1979,324,217,66000,'E',1.13],6,'#e0e3e8','Long Range 雙馬達四輪驅動，搭配 19 吋 Gemini 輪圈和全景玻璃車頂。');
// 2020–2024 Long Range，19 吋 255/45 R19，前後輪距 1,636 mm。
FLEET.modelY.ww=.255;
for(const axle of FLEET.modelY.wh)axle[0]=.818;
vehicle('gr','Toyota GR Yaris','hatch',[3.995,1.805,1.455,2.56,.845,.319],[1.06,.38,-1.05,-1.87,.79,.994],[1280,200,230,72000,'A',1.19],.65,'#e3e4e0','三門短軸四驅，連續髮夾彎是它的強項。');
vehicle('model3','Tesla Model 3 Performance','ev',[4.72,1.85,1.431,2.875,.868,.336],null,[1851,338,262,88000,'E',1.19],4,'#8f1522','雙馬達四驅，出彎後能立即釋放扭力。');
vehicle('m3','BMW M3 Competition','sedan',[4.794,1.903,1.433,2.857,.86,.34],[.951,.13,-.97,-1.94,.80,.95],[1730,375,290,125000,'R',1.22],.7,'#185c47','直六雙渦輪後驅，給油過猛會讓車尾滑出去。');
vehicle('carrera','Porsche 911 Carrera S','coupe',[4.519,1.852,1.30,2.45,.89,.34],null,[1515,331,308,180000,'R',1.27],.4,'#d7b536','後置引擎跑車，進彎前完成減速，出彎再讓後輪發力。');
// 車流權重依可通行路型重算。價格為 null 的車輛只出現在道路上。
vehicle('wish','Toyota Wish','taxi',[4.59,1.745,1.6,2.75,.94,.319],[1.39,.39,-1.47,-2.15,.78,1.005],[1410,108,180,9000],12,'#ffbc08','台北街頭常見的小黃，車頂有 TAXI 燈箱。');
vehicle('taxi','Toyota Sienta TAXI','taxi',[4.235,1.695,1.675,2.75,.8,.31],[1.42,.48,-1.64,-2.04,.76,1.02],[1325,103,180,null],6,'#ffc20b');
vehicle('jspace','CMC J Space','van',[4.165,1.685,1.955,2.61,.91,.309],null,[1350,79,142,11000,'R',1.01],5,'#e7e9e7','高頂廂型車，進彎前先減速，保持車身穩定。');
vehicle('townace','Toyota Town Ace','pickup',[4.275,1.675,1.92,2.65,.765,.31],null,[1250,72,135,8000,'R',1.01],6,'#2355a4','鐵床版後驅發財車，空貨斗讓後軸較輕，雨中要控制油門。');
vehicle('canter','FUSO Canter','box',[6.35,2.16,3.12,3.4,1.12,.4],null,[4400,110,115,null],4,'#e2e4e7');
vehicle('hino500','Hino 500','flat',[8.4,2.46,2.89,4.65,1.29,.5],null,[8200,191,107,null],2,'#238377');
vehicle('bus','Hino HS8JRVL-UTF','bus',[11.8,2.5,3.24,5.87,2.55,.48],null,[11400,206,98,null,'R',.96],3.2,'#0a7c7a');

vehicle('tiida','Nissan Tiida','hatch',[4.295,1.76,1.52,2.7,.862,.316],[1.206,.38,-1.33,-2.036,.784,.98],[1223,85,182,9700],5,'#7c8991','1.6 升五門掀背，長軸距搭配短車尾，適合巷弄與市區通勤。');
vehicle('glc','Mercedes-Benz GLC 300','suv',[4.721,1.918,1.631,2.888,.872,.369],[1.015,.24,-1.38,-2.17,.928,1.065],[1925,190,240,61500,'A',1.13],3,'#334957','4MATIC 四輪驅動，出彎時能穩定地把扭力傳到路面。');
vehicle('focus','Ford Focus ST-Line X','hatch',[4.392,1.825,1.465,2.7,.905,.325],[1.064,.25,-1.353,-2.041,.788,.987],[1345,134,218,26500,'F',1.09],5,'#2369b6','五門 EcoBoost 182，三缸渦輪搭配短後懸，山路轉向俐落。');

// 車身尺寸與軸距用於建模。質量含騎士，動力與極速為遊戲調校值。
function scooterModel(id,n,l,w,wb,r,mass,pw,top,price,weight,col,desc){
  vehicle(id,n,'scooter',[l,w,1.675,wb,(l-wb)/2,r],null,[mass,pw,top,price,'R',1.02],weight,col,desc);
  const d=FLEET[id];
  Object.assign(d,{bike:true,ww:.104,wh:[[0,r,wb/2],[0,r,-wb/2]],cls:'M',kind:id==='gogoro2'?'電動機車':'速克達',
    ev:id==='gogoro2',rpm:id==='gogoro2'?9600:8600,snd:id==='gogoro2'?'ev':'single'});
}
scooterModel('duke','SYM 全新迪爵 125',1.805,.69,1.25,.219,177,7.5,99,0,21,'#b7c1c8','平踏板通勤車，起步平順，適合探索台北巷弄。');
scooterModel('jog','Yamaha JOG 125',1.74,.675,1.205,.215,165,7.1,98,3200,15,'#824356','輕巧的短軸通勤車，低速迴轉很靈活。');
scooterModel('gp','KYMCO GP 125',1.795,.705,1.245,.217,176,7.2,100,3600,12,'#d4d6d9','常見的通勤速克達，直立騎姿搭配小輪徑。');
scooterModel('gogoro2','Gogoro 2',1.88,.67,1.306,.245,192,6.4,90,4800,9,'#78cdbc','電動後驅，低速就能感受馬達扭力。');
scooterModel('cygnus','Yamaha 勁戰 125',1.89,.69,1.34,.25,194,9,108,6100,9,'#2448ad','水冷運動速克達，十二吋輪圈讓過彎更穩定。');
scooterModel('jet','SYM JET SL+ 158',1.8,.705,1.29,.246,199,11.6,119,7200,12,'#b7202d','水冷 158 級距，適合連續彎與郊區爬坡。');

// 短車身版本另做無人停放模型，沿用路邊機車格的 1.84 m 長度。
for(const id of ['duke','jog','gp'])FLEET[id].parkable=true;

// 只記錄此版本在台灣上市的時間。保留已知精度，日期不明時留空。
const generations={
  altis:['第 12 代 E210','2019-03-27'],
  fit:['第 4 代 GR','2021-09-11'],
  sienta:['第 2 代 XP170','2016-11-24'],
  yarisCross:['AC200','2023-09-28'],
  kicks:['第 1 代 P15','2018-11-07'],
  hrv:['第 3 代 RV','2022-06-18'],
  cross:['第 1 代 XG10','2020-10-12'],
  mazda3:['第 4 代 BP','2019-07'],
  rav4:['第 5 代 XA50','2019-03-04'],
  camry:['第 9 代 XV80','2024-07-04'],
  crv:['第 6 代 RS','2023-08-12'],
  nx:['第 2 代 AZ20','2021-12-20'],
  golf:['第 8 代 Mk8','2021-07-01'],
  c300:['第 5 代 W206','2021-09-15'],
  modelY:['第 1 代 改款前','2022-09-23'],
  gr:['第 1 代 GXPA16','2021-08-03'],
  model3:['第 1 代 煥新版','2024-04-24'],
  m3:['第 6 代 G80','2021-04-29'],
  carrera:['第 8 代 992.1','2019-04-19'],
  wish:['第 2 代 計程車','2009-11-12'],
  taxi:['第 2 代 XP170 計程車','2016-11-24'],
  jspace:['第 1 代','2024-11-19'],
  townace:['S400 貨卡','2022-02-10'],
  canter:['第 8 代','2013-05-08'],
  hino500:['500 系列六期版','2021-11'],
  bus:['HS8J 低地板','2015-05'],
  tiida:['第 2 代 C12 Big Tiida','2012-12-19'],
  glc:['第 2 代 X254 4MATIC','2022-12-19'],
  focus:['第 4 代 Mk4.5','2023-02-01'],
  duke:['雙火星塞版','2022-06'],
  jog:['BLUE CORE 版','2020-11'],
  gp:['GP 車系初代','2005'],
  gogoro2:['2 Series 初代','2017-07'],
  cygnus:['第 6 代 Gryphus','2020-07-24'],
  jet:['SL+ 158 初代','2024-01']
};
// 各代可獨立選用。從同車系原有的車流權重中分配，總出現率不變。
// 另列於原車單後，保持既有貼圖列及車牌編號穩定。
function variant(series,id,generation,dims,profile,drive,weight,col,desc,name=FLEET[series].n){
  const current=FLEET[series];
  vehicle(id,name,current.body,dims,profile,drive,weight,col,desc);
  current.weight-=weight;
  FLEET[id].series=series;
  generations[id]=generation;
}
variant('altis','altis10',['第 10 代 E140','2007-12-27'],
  [4.54,1.76,1.465,2.6,.905,.317],[1.147,.319,-.828,-1.704,.751,.937],
  [1235,97,185,4200],3,'#c4b8a2','1.8 升四速自排，圓弧車頂配短軸距，市區轉向輕巧。');
variant('altis','altis11',['第 11 代 E170','2013-10-07'],
  [4.62,1.775,1.46,2.7,.93,.317],[1.222,.315,-.884,-1.817,.754,.968],
  [1260,103,192,7300],5,'#828990','橫向鍍鉻飾條接上銳角頭燈，軸距較上一代加長 10 公分。');
variant('camry','camry7',['第 7 代 XV50','2011-12-13'],
  [4.825,1.82,1.47,2.775,.975,.331],[1.187,.38,-.99,-1.888,.836,.977],
  [1480,109,196,8500],1,'#786f67','國產 2.0 升房車，方正車頭搭配寬幅鍍鉻水箱罩。');
variant('camry','camry8',['第 8 代 XV70','2018-11-01'],
  [4.885,1.84,1.445,2.825,.975,.334],[1.138,.246,-.899,-1.95,.785,.97],
  [1525,133,211,19700],1.75,'#4d6882','日本進口 2.5 升汽油版，低車鼻、長軸距，適合長途巡航。');
variant('rav4','rav4xa30',['第 3 代 XA30 長軸版','2008-08-28'],
  [4.625,1.855,1.72,2.66,.915,.356],[1.216,.476,-1.632,-1.963,.938,1.078],
  [1570,125,181,9100],1.5,'#38546a','2.4 升長軸版，側開尾門外掛備胎，倒車時要多留一點空間。');
variant('rav4','rav4xa40',['第 4 代 XA40','2012-12-18'],
  [4.57,1.845,1.66,2.66,.926,.357],[1.168,.453,-1.429,-2.139,.917,1.09],
  [1500,107,184,14900],3,'#9a333d','2.0 升前驅，斜背輪廓搭配上掀式尾門，車身比上一代低。');
variant('fit','fit2',['第 2 代 GE','2008-10-24'],
  [3.9,1.695,1.525,2.5,.803,.294],[1.36,.504,-1.257,-1.844,.68,.942],
  [1095,88,176,4700],1.5,'#388cc8','台灣首代國產 Fit。三角窗搭配短車鼻，五速自排適合巷弄穿梭。');
variant('fit','fit3',['第 3 代 GK','2014-10-04'],
  [3.955,1.695,1.525,2.53,.819,.296],[1.336,.449,-1.319,-1.863,.735,.964],
  [1090,88,181,6600],2,'#d9dddf','1.5 升搭配 CVT，車側折線一路上揚到直立尾燈。');
variant('crv','crv4',['第 4 代 RM','2012-10-18'],
  [4.545,1.82,1.685,2.62,.902,.351],[1.206,.463,-1.464,-2.149,.904,1.077],
  [1550,140,190,12700],1.5,'#889180','2.4 升自然進氣，後側窗往上收束，尾燈沿後柱延伸。');
variant('crv','crv5',['第 5 代 RW','2017-07-01'],
  [4.57,1.855,1.68,2.66,.902,.36],[1.172,.405,-1.521,-2.16,.94,1.099],
  [1520,142,197,20600],2.5,'#862e35','1.5 升渦輪，寬版鍍鉻前飾條和 L 形尾燈是這一代的特徵。');
variant('focus','focus3',['第 3 代 Mk3','2012-11-05'],
  [4.358,1.823,1.461,2.648,.902,.316],[1.161,.318,-1.287,-2.01,.751,.977],
  [1355,125,209,9400,'F',1.07],2,'#a0b637','五門 2.0 升汽油版，三段式下氣壩和延伸至後葉子板的尾燈。','Ford Focus 2.0 GDi');
variant('tiida','tiida1',['第 1 代 C11','2006-07-15'],
  [4.205,1.695,1.535,2.6,.857,.31],[1.154,.423,-1.446,-2.007,.796,.994],
  [1199,93,182,5100],2,'#aa9975','1.8 升五門掀背，直立車頂和分離式水箱罩，後懸短，停車容易。');
vehicle('yaris150','Toyota Yaris','hatch',[4.115,1.7,1.475,2.55,.845,.302],[1.20,.36,-1.26,-1.96,.80,.99],[1080,80,180,5200],12,'#f0f1ef','1.5 升四速自排，鷹爪式尾燈與下探保桿的銀色飾條最好認。');
generations.yaris150=['第 3 代 XP150','2014-09-10'];
variant('yaris150','yaris90',['第 2 代 XP90','2006-11-08'],
  [3.75,1.695,1.52,2.46,.745,.302],[1.28,.42,-1.18,-1.74,.86,1.0],
  [1090,80,180,3600],5,'#a9c3cf','首代國產 Yaris。車長只有 3.75 公尺，圓潤短車尾在巷弄裡很好停。');

variant('modelY','modelYJuniper',['第 1 代改款 Juniper','2025-03-01'],
  [4.79,1.92,1.624,2.89,.889,.35605],null,[1997,331,201,71000,'E',1.14],2,
  '#e0e3e8','Long Range 雙馬達四輪驅動，橫貫式日行燈搭配分離式頭燈，車尾採用間接照明燈帶。');
FLEET.modelYJuniper.ww=.255;
for(const axle of FLEET.modelYJuniper.wh)axle[0]=.818;

// 半掛式卡車（曳引車頭＋半掛貨櫃尾車，NPC 車流專用，行駛時於第五輪鉸接轉向）
vehicle('semi','Scania R500','semi',[14.6,2.5,3.8,3.875,1.35,.52],null,[18500,368,100,null,'R',.96],1.8,'#e9ecee');
generations.semi=['NTG R 系列 6x4','2018-04-12'];
FLEET.semi.ww=.30;
FLEET.semi.wh=[[1.04,.52,5.95],[1.06,.52,2.70],[1.06,.52,1.45],[1.06,.52,-4.95],[1.06,.52,-6.25]];
FLEET.semi.trl={
  cabOff:4.30,cabHz:3.00,cabWb:3.875,cabF:1.65,hitchZ:-2.15,
  trlOff:-1.90,trlHz:5.40,kingZ:4.05,trlWb:7.75,
  cols:['#0e6b43','#1c5f8a','#9e3223','#e4e7ea','#58646e','#b85c19','#1f4c7a'],
  types:[
    {id:'dry',   name:'標準貨櫃',   w:32,cols:['#0e6b43','#1c5f8a','#9e3223','#58646e','#b85c19','#1f4c7a','#c8941c']},
    {id:'twin20',name:'雙 20 呎櫃', w:20,cols:['#0e6b43','#1c5f8a','#c8941c','#e4e7ea','#58646e','#b85c19']},
    {id:'reefer',name:'冷凍貨櫃',   w:15,cols:['#e6eaed','#dce3e8','#d9e8e4','#ebeae4']},
    {id:'wing',  name:'鷗翼物流廂', w:15,cols:['#16549a','#0e6b43','#c95218','#b82520','#2d3a4b','#2b7885']},
    {id:'flat',  name:'平板載貨',   w:10,cols:['#234f7a','#1b5e3c','#8f331e','#464d54','#b56b17']},
    {id:'tank',  name:'槽車罐體',   w:8, cols:['#c5ccd2','#d8dde2','#b4bcc4','#d4c8b4']}
  ]
};

// 純電低地板公車、中型社區小巴、高層國道客運（雙軸與三軸），均為 NPC 車流專用。
vehicle('ebus','華德動能 RAC-700','bus',[12.0,2.5,3.26,6.0,2.60,.48],null,[12600,250,95,null,'ER',.96],3.0,'#0e8896');
generations.ebus=['RAC-700 純電低地板','2021-05'];
FLEET.ebus.kind='電動公車';FLEET.ebus.ledPool='ebus';

vehicle('minibus','Toyota Coaster','bus',[6.99,2.08,2.63,3.935,1.15,.373],null,[4100,110,105,null,'R',.99],1.5,'#1a7d6b');
generations.minibus=['第 4 代 XZB70L','2017-03-07'];
FLEET.minibus.kind='中型公車';FLEET.minibus.mini=true;FLEET.minibus.ww=.215;
FLEET.minibus.wh=[[0.87,.373,2.345],[0.87,.373,-1.590]];FLEET.minibus.ledPool='mini';

vehicle('coach','Scania K400','coach',[12.2,2.5,3.72,6.0,2.65,.505],null,[14800,294,115,null,'R',.96],1.8,'#144a8e');
generations.coach=['K400IB 4x2 高層客運','2013-06'];
FLEET.coach.ledPool='coach';

vehicle('coach3','Volvo B11R','coach',[12.6,2.5,3.78,5.9,2.55,.505],null,[16800,316,118,null,'R',.96],1.4,'#163a6b');
generations.coach3=['B11R 6x2 三軸客運','2018-09'];
FLEET.coach3.wh=[[1.05,.505,3.75],[1.05,.505,-2.15],[1.05,.505,-3.55]];
FLEET.coach3.ledPool='coach';
FLEET.bus.ledPool='city';

// 新車附加在既有車隊後方，保留原有車款的標誌與車牌圖集索引。
vehicle('rs6','Audi RS 6 Avant','wagon',[4.995,1.951,1.514,2.930,.952,.365],[.957,.144,-1.66,-2.328,.812,1.018],
  [2230,441,250,159000,'A',1.19],.37,'#2861a4','雙渦輪 V8 搭配 quattro 四驅，長軸距旅行車高速穩定，進彎要提早收油。');
generations.rs6=['第 4 代 C8','2020'];
vehicle('m2','BMW M2','coupe',[4.580,1.887,1.403,2.747,.858,.339],[.862,.082,-.865,-1.692,.761,.990],
  [1725,338,250,96500,'R',1.21],.6,'#85b9d6','短軸距雙門跑車，直六動力集中在後輪，出彎逐步補油。');
generations.m2=['第 2 代 G87','2023'];
vehicle('macan','Porsche Macan GTS','suv',[4.726,1.927,1.596,2.807,.925,.371],[.950,.159,-1.27,-2.147,.857,1.083],
  [1960,324,272,118000,'A',1.17],1.45,'#ad2432','雙渦輪 V6 與七速 PDK，四輪驅動搭配較低的車身，適合連續彎。');
generations.macan=['第 1 代 95B 二次改款','2021'];

// BMW 台灣 U11、G01 小改款規格表。車身採入門車型，前懸依側照估算。
vehicle('x1','BMW X1 sDrive18i xLine','suv',[4.500,1.845,1.642,2.692,.865,.352],[1.081,.328,-1.486,-2.101,.97,1.147],
  [1500,100,208,42200,'F',1.075],2.3,'#c96832','前輪驅動的小型休旅，軸距短，低速轉向靈活，適合市區巷道。');
generations.x1=['第 3 代 U11','2023-02-23'];
vehicle('x3','BMW X3 xDrive20i 運動版','suv',[4.708,1.891,1.676,2.864,.847,.364],[.923,.156,-1.472,-2.159,.979,1.156],
  [1800,135,215,57800,'A',1.11],2.6,'#395578','縱置四缸搭配八速手自排，四輪驅動與長軸距讓高速變換車道更平穩。');
generations.x3=['第 3 代 G01 小改款','2021'];

// 標準車頂 Cayenne 與台灣五人座 Livina。前懸以側照估算，輪距依原廠規格。
vehicle('cayenne','Porsche Cayenne','suv',[4.930,1.983,1.698,2.895,.974,.390],[.95,.196,-1.405,-2.245,.943,1.119],
  [2055,260,248,109800,'A',1.135],1.65,'#236079','3.0 升 V6 渦輪搭配八速手自排與四輪驅動，車身較寬，入彎前要預留煞車距離。');
generations.cayenne=['第 3 代 E3 小改款','2023-08'];
// 原廠同時標示 260 kW 與 353 PS，避免從整數 kW 換算時重複進位。
Object.assign(FLEET.cayenne,{hp:353,ww:.255});
FLEET.cayenne.wh[0][0]=.838;
FLEET.cayenne.wh[1][0]=.8265;
vehicle('livina','Nissan Livina','mpv',[4.308,1.734,1.630,2.600,.857,.311],[1.222,.437,-1.503,-2.044,.757,1.044],
  [1173,84.6,175,8750,'F',1.035],5.2,'#be2836','1.6 升自然進氣四缸搭配無段變速箱，車身窄、坐姿高，適合穿梭市區。');
generations.livina=['第 1 代 L10 小改款','2014-03'];
Object.assign(FLEET.livina,{kind:'五人座 MPV',ww:.185});
FLEET.livina.wh[0][0]=.735;
FLEET.livina.wh[1][0]=.7375;

// 台灣 HINO 700 FS1EPSM 24 噸底盤。全長含卸料槽，筒體尺寸與雙後軸間距依型錄照片估算。
// https://www.hino.com.tw/upload/carpage/cars/202511/202511241520569RBJV345.pdf
vehicle('mixer','HINO 700 水泥攪拌車','mixer',[8.62,2.49,3.84,5.55,1.41,.525],null,
  [20700,302,90,null,'R',.96],1.25,'#eceeea');
generations.mixer=['700 系列六期 6×4','2021'];
// 後雙胎的模型座標使用外胎中心。軸距由前軸量到最後一軸。
const mixer=FLEET.mixer;
mixer.wh=[[1.025,mixer.r,2.90],[1.074,mixer.r,-1.34],[1.074,mixer.r,-2.65]];
mixer.ww=.295;
mixer.drum={y:2.085,z:1.285,slope:.212};

// 台灣 Fighter FM 15.6 噸短軸底盤。上裝尺寸及作業載重依清運車照片估算。
vehicle('garbage','FUSO Fighter 垃圾車','garbage',[8.08,2.475,3.244,4.28,1.28,.51],null,
  [12800,199,110,null,'R',.96],1.45,'#ffb309');
generations.garbage=['Fighter FM 4×2 後裝壓縮式',null];
const garbage=FLEET.garbage;
garbage.wh[0][0]=.9625;
garbage.wh[1][0]=1.072;
garbage.ww=.295;
garbage.sideText='臺北市環保局';
garbage.beacon=true;

// 各車原廠輪胎尺寸（依台灣上市規格；前後配以「前 … · 後 …」標示）。
const tireSizes={
  garbage:'295/80 R22.5',
  mixer:'12R22.5',
  cayenne:'前 255/55 R20 · 後 295/45 R20',livina:'185/65 R15',
  x1:'225/55 R18',x3:'245/50 R19',
  rs6:'285/30 R22',m2:'前 275/35 R19 · 後 285/30 R20',
  macan:'前 265/40 R21 · 後 295/35 R21',
  altis:'205/55 R16',altis10:'195/65 R15',altis11:'205/55 R16',
  fit:'185/55 R16',fit2:'175/65 R15',fit3:'185/55 R16',
  sienta:'195/50 R16',yarisCross:'215/60 R17',yaris150:'185/60 R15',yaris90:'185/60 R15',
  kicks:'205/55 R17',hrv:'215/60 R17',cross:'215/60 R17',mazda3:'215/45 R18',
  rav4:'225/60 R18',rav4xa30:'225/65 R17',rav4xa40:'225/65 R17',
  camry:'235/45 R18',camry7:'215/60 R16',camry8:'235/45 R18',
  crv:'235/60 R18',crv4:'225/60 R18',crv5:'235/60 R18',
  nx:'235/50 R20',golf:'225/40 R18',c300:'前 225/45 R18 · 後 245/40 R18',
  modelY:'255/45 R19',modelYJuniper:'255/45 R19',gr:'225/40 R18',
  model3:'前 235/35 R20 · 後 275/30 R20',m3:'前 275/35 R19 · 後 285/30 R20',
  carrera:'前 245/35 R20 · 後 305/30 R21',wish:'195/65 R15',taxi:'185/60 R15',
  jspace:'185/65 R15',townace:'165/80 R14',canter:'205/75 R17.5',
  hino500:'295/80 R22.5',semi:'315/80 R22.5',bus:'275/70 R22.5',ebus:'275/70 R22.5',minibus:'215/70 R17.5',coach:'295/80 R22.5',coach3:'295/80 R22.5',tiida:'195/60 R16',tiida1:'185/65 R15',
  glc:'前 235/55 R19 · 後 255/50 R19',focus:'235/40 R18',focus3:'215/50 R17',
  duke:'100/90-10',jog:'90/90-10',gp:'100/90-10',
  gogoro2:'前 100/80-14 · 後 110/70-13',cygnus:'前 120/70-12 · 後 130/70-12',jet:'前 110/70-12 · 後 120/70-12'
};

// 各車原廠變速箱：[物理檔位數, 顯示名稱]（依台灣上市規格；CVT 模擬檔位用於引擎轉速與換檔節奏）。
const transmissions={
  garbage:[6,'6 速手排'],
  mixer:[7,'7 速手排附副排檔'],
  cayenne:[8,'8 速 Tiptronic S'],livina:[7,'X-CVT 無段變速'],
  x1:[7,'7 速雙離合器自手排'],x3:[8,'8 速手自排'],
  rs6:[8,'8 速 tiptronic'],m2:[8,'8 速手自排'],macan:[7,'7 速 PDK'],
  altis:[7,'CVT 7 速'],altis10:[4,'4 速自排'],altis11:[7,'CVT 7 速'],
  fit:[7,'CVT 7 速'],fit2:[5,'5 速自排'],fit3:[7,'CVT 7 速'],
  sienta:[7,'CVT 7 速'],yarisCross:[7,'CVT 7 速'],yaris150:[4,'4 速自排'],yaris90:[4,'4 速自排'],
  kicks:[7,'CVT 7 速'],hrv:[7,'CVT 7 速'],cross:[7,'CVT 7 速'],mazda3:[6,'6 速手自排'],
  rav4:[10,'CVT 10 速'],rav4xa30:[4,'4 速自排'],rav4xa40:[7,'CVT 7 速'],
  camry:[6,'E-CVT'],camry7:[4,'4 速自排'],camry8:[6,'6 速手自排'],
  crv:[7,'CVT 7 速'],crv4:[5,'5 速自排'],crv5:[7,'CVT 7 速'],
  nx:[8,'8 速手自排'],golf:[7,'7 速雙離合'],c300:[9,'9 速手自排'],
  modelY:[1,'單速直驅'],modelYJuniper:[1,'單速直驅'],gr:[6,'6 速手排'],
  model3:[1,'單速直驅'],m3:[8,'8 速手自排'],carrera:[8,'8 速 PDK'],
  wish:[4,'4 速手自排'],taxi:[7,'CVT 7 速'],jspace:[8,'8 速自排'],townace:[4,'4 速自排'],
  canter:[6,'6 速自手排'],hino500:[6,'6 速手排'],semi:[12,'12 速自手排'],bus:[6,'6 速自排'],ebus:[1,'單速直驅'],minibus:[6,'6 速自排'],coach:[12,'12 速自手排'],coach3:[12,'12 速 I-Shift'],
  tiida:[6,'CVT 6 速'],tiida1:[4,'4 速自排'],glc:[9,'9 速手自排'],
  focus:[8,'8 速手自排'],focus3:[6,'6 速雙離合'],
  duke:[1,'CVT 無段'],jog:[1,'CVT 無段'],gp:[1,'CVT 無段'],
  gogoro2:[1,'單速直驅'],cygnus:[1,'CVT 無段'],jet:[1,'CVT 無段']
};
// 各車原廠前後懸吊結構（依台灣上市規格）
const suspLayouts={
  garbage:'前後葉片彈簧',
  mixer:'前後葉片彈簧',
  cayenne:'前多連桿 / 後多連桿',livina:'前麥花臣 / 後扭力樑',
  x1:'前單接頭彈簧柱 / 後多連桿',x3:'前雙接頭彈簧柱 / 後多連桿',
  rs6:'前五連桿 / 後五連桿',m2:'前雙接頭 / 後五連桿',macan:'前雙A臂 / 後多連桿',
  altis:'前麥花臣 / 後雙A臂',altis10:'前麥花臣 / 後扭力樑',altis11:'前麥花臣 / 後扭力樑',
  fit:'前麥花臣 / 後扭力樑',fit2:'前麥花臣 / 後扭力樑',fit3:'前麥花臣 / 後扭力樑',
  sienta:'前麥花臣 / 後扭力樑',yarisCross:'前麥花臣 / 後扭力樑',yaris150:'前麥花臣 / 後扭力樑',yaris90:'前麥花臣 / 後扭力樑',
  kicks:'前麥花臣 / 後扭力樑',hrv:'前麥花臣 / 後扭力樑',cross:'前麥花臣 / 後扭力樑',mazda3:'前麥花臣 / 後扭力樑',
  rav4:'前麥花臣 / 後雙A臂',rav4xa30:'前麥花臣 / 後雙A臂',rav4xa40:'前麥花臣 / 後雙A臂',
  camry:'前麥花臣 / 後雙A臂',camry7:'前麥花臣 / 後雙連桿',camry8:'前麥花臣 / 後雙A臂',
  crv:'前麥花臣 / 後多連桿',crv4:'前麥花臣 / 後多連桿',crv5:'前麥花臣 / 後多連桿',
  nx:'前麥花臣 / 後雙A臂',golf:'前麥花臣 / 後多連桿',c300:'前四連桿 / 後多連桿',
  modelY:'前雙A臂 / 後多連桿',modelYJuniper:'前雙A臂 / 後多連桿',gr:'前麥花臣 / 後雙A臂',
  model3:'前雙A臂 / 後多連桿',m3:'前雙接頭 / 後五連桿',carrera:'前麥花臣 / 後多連桿',
  wish:'前麥花臣 / 後扭力樑',taxi:'前麥花臣 / 後扭力樑',jspace:'前麥花臣 / 後葉片彈簧',townace:'前麥花臣 / 後葉片彈簧',
  canter:'前後葉片彈簧',hino500:'前後葉片彈簧',semi:'前葉片 / 後氣壓懸吊',bus:'低地板全氣壓懸吊',ebus:'全車氣壓懸吊',minibus:'前雙A臂 / 後葉片彈簧',coach:'全車氣壓懸吊',coach3:'三軸電子氣壓懸吊',
  tiida:'前麥花臣 / 後扭力樑',tiida1:'前麥花臣 / 後扭力樑',glc:'前四連桿 / 後多連桿',
  focus:'前麥花臣 / 後多連桿',focus3:'前麥花臣 / 後多連桿',
  duke:'前正叉 / 後單槍',jog:'前正叉 / 後單槍',gp:'前正叉 / 後單槍',
  gogoro2:'前正叉 / 後雙槍',cygnus:'前正叉 / 後雙槍',jet:'前正叉 / 後雙槍'
};
// 各車原廠最小迴轉半徑（外前輪軌跡半徑 curb-to-curb，公尺；依台灣上市規格表）
const turnRadii={
  garbage:7.5,mixer:9.5,
  cayenne:6.05,livina:5.2,
  x1:5.85,x3:6.0,
  rs6:6.05,m2:5.95,macan:6.0,
  altis:5.3,altis10:5.3,altis11:5.4,
  fit:4.9,fit2:4.7,fit3:4.9,
  sienta:5.3,yarisCross:5.2,yaris150:5.1,yaris90:4.7,
  kicks:5.1,hrv:5.5,cross:5.2,mazda3:5.3,
  rav4:5.5,rav4xa30:5.4,rav4xa40:5.3,
  camry:5.7,camry7:5.5,camry8:5.7,
  crv:5.5,crv4:5.5,crv5:5.5,
  nx:5.8,golf:5.45,c300:5.55,
  modelY:6.06,modelYJuniper:6.06,gr:5.3,
  model3:5.8,m3:6.1,carrera:5.6,
  wish:5.4,taxi:5.3,jspace:4.9,townace:4.9,
  canter:6.2,hino500:8.5,semi:8.0,bus:10.5,ebus:10.8,minibus:6.5,coach:11.0,coach3:11.2,
  tiida:5.2,tiida1:5.2,glc:5.9,
  focus:5.4,focus3:5.5,
  duke:1.9,jog:1.8,gp:1.9,
  gogoro2:2.0,cygnus:2.05,jet:1.95
};
// 由軸距、前輪半輪距與原廠最小迴轉半徑反推 Ackermann 等效中心前輪最大轉角（弧度）
const maxSteerOf=(wb,track,turnR,bike)=>{
  const rRear=Math.sqrt(Math.max(turnR*turnR-wb*wb,.25))-(bike?0:track);
  return +Math.min(bike?.80:.72,Math.max(.42,Math.atan2(wb,Math.max(.5,rRear)))).toFixed(4);
};

// 同車型不同動力／規格：不影響車體建模與車流貼圖，由玩家在車庫切換。
function setTrims(id,modelName,defaultTrim,list){
  const d=FLEET[id];
  d.modelName=modelName;
  d.defaultTrim=defaultTrim;
  const defTr=transmissions[id];
  d.trims=list.map(([tid,label,[mass,pw,top,axle='F',mu=d.mu],desc,name,tireSize,tr,suspLayout])=>{
    const ev=axle[0]==='E',drive=axleDrive(axle);
    const [gears,trans]=tr||defTr;
    return {id:tid,label,name:name||modelName+' '+label,mass,pw,hp:kWtoHp(pw),top,axle,drive,
      driveText:driveLabel(drive,ev),mu,ev,cls:carClass(pw,d.bike),desc,tireSize:tireSize||tireSizes[id],
      gears,trans,suspLayout:suspLayout||suspLayouts[id]};
  });
}
setTrims('x1','BMW X1','18i',[
  ['18i','sDrive18i xLine',[1500,100,208,'F',1.075],FLEET.x1.desc],
  ['20i','sDrive20i xLine',[1550,125,216,'F',1.095],'1.5 升三缸搭配 48V 輕油電，起步與中段加速更輕快。',null,'245/45 R19']
]);
setTrims('x3','BMW X3','20i',[
  ['20i','xDrive20i 運動版',[1800,135,215,'A',1.11],FLEET.x3.desc],
  ['30i','xDrive30i M Sport',[1810,180,235,'A',1.145],'高輸出 2.0 升渦輪引擎搭配運動化懸吊，出彎再加速更有力。',null,null,[8,'運動化 8 速手自排']]
]);
setTrims('nx','Lexus NX','nx350',[
  ['nx200','NX 200',[1690,127,195,'F',1.06],'2.0 升自然進氣前驅，輸出平順好掌控，台北街頭最常見的 NX。','Lexus NX 200','235/60 R18',[10,'CVT 10 速']],
  ['nx250','NX 250',[1730,151,200,'F',1.07],'2.5 升自然進氣前驅，中高速延伸性更好。','Lexus NX 250','235/60 R18',[8,'8 速手自排']],
  ['nx350h','NX 350h',[1810,179,205,'A',1.08],'2.5 升油電四驅，起步輕快順暢，兼顧市區與山路。','Lexus NX 350h','235/60 R18',[6,'E-CVT']],
  ['nx350','NX 350',[1830,205,215,'A',1.10],'2.4 升渦輪搭配四輪驅動，雨天與出彎起步更穩。','Lexus NX 350','235/50 R20',[8,'8 速手自排']],
  ['nx450h','NX 450h+',[2020,227,210,'A',1.10],'插電式油電四驅旗艦，綜效突破三百匹馬力，車重較沉。','Lexus NX 450h+','235/50 R20',[6,'E-CVT']]
]);
setTrims('modelY','Tesla Model Y','lr',[
  ['sr','SR',[1909,220,217,'ER',1.10],'Standard Range 單馬達後驅，車重最輕，彎中車尾更靈活。','Tesla Model Y RWD','255/45 R19'],
  ['lr','Long Range',[1979,324,217,'E',1.13],'Long Range 雙馬達四輪驅動，搭配 19 吋 Gemini 輪圈和全景玻璃車頂。','Tesla Model Y LR','255/45 R19'],
  ['perf','Performance',[1995,393,250,'EP',1.18],'Performance 雙馬達性能版，高輸出馬達配更強抓地力，極速達 250 km/h。','Tesla Model Y Performance','前 255/35 R21 · 後 275/35 R21']
]);
setTrims('modelYJuniper','Tesla Model Y','lr',[
  ['sr','SR',[1921,220,201,'ER',1.11],'Standard Range 單馬達後驅，改款懸吊更平穩，適合日常巡航。','Tesla Model Y RWD','255/45 R19'],
  ['lr','Long Range',[1997,331,201,'E',1.14],'Long Range 雙馬達四輪驅動，橫貫式日行燈搭配分離式頭燈，車尾採用間接照明燈帶。','Tesla Model Y LR','255/45 R19'],
  ['perf','Performance',[2033,380,250,'EP',1.19],'Performance 雙馬達性能版，電門反應直接，高速穩定性更高。','Tesla Model Y Performance','前 255/35 R21 · 後 275/35 R21']
]);
setTrims('model3','Tesla Model 3','perf',[
  ['sr','SR',[1765,208,201,'ER',1.11],'Standard Range 單馬達後驅，輕量化車身搭配俐落後驅手感。','Tesla Model 3 RWD','235/45 R18'],
  ['lr','Long Range',[1828,294,201,'E',1.15],'Long Range 雙馬達四驅，出彎循跡穩定，高速巡航輕鬆。','Tesla Model 3 LR','235/45 R18'],
  ['perf','Performance',[1851,338,262,'EP',1.19],'雙馬達四驅性能版，出彎後能立即釋放扭力。','Tesla Model 3 Performance','前 235/35 R20 · 後 275/30 R20']
]);
setTrims('c300','Mercedes-Benz C-Class','c300',[
  ['c180','C 180',[1625,125,231,'R',1.08],'1.5 升輕油電後驅入門款，輕快好上手。','Mercedes-Benz C 180','225/50 R17'],
  ['c200','C 200',[1650,150,246,'R',1.10],'1.5 升渦輪高輸出後驅，均衡的市區與高速節奏。','Mercedes-Benz C 200','225/45 R18'],
  ['c300','C 300',[1675,190,250,'R',1.12],'前置後驅，利用重心轉移調整彎中路線。','Mercedes-Benz C 300','前 225/45 R18 · 後 245/40 R18'],
  ['c43','AMG C 43',[1765,300,265,'A',1.18],'2.0 升電子渦輪配四輪驅動，突破四百匹的性能房車。','Mercedes-AMG C 43','前 245/40 R19 · 後 265/35 R19']
]);
setTrims('glc','Mercedes-Benz GLC','glc300',[
  ['glc200','GLC 200',[1925,150,221,'A',1.10],'2.0 升輕油電四驅，沉穩順暢的豪華中型休旅。','Mercedes-Benz GLC 200','235/55 R19'],
  ['glc300','GLC 300',[1925,190,240,'A',1.13],'4MATIC 四輪驅動，出彎時能穩定地把扭力傳到路面。','Mercedes-Benz GLC 300','前 235/55 R19 · 後 255/50 R19'],
  ['glc43','AMG GLC 43',[1975,310,250,'A',1.17],'AMG 電子渦輪四驅性能休旅，山路出彎推力驚人。','Mercedes-AMG GLC 43','前 265/45 R20 · 後 295/40 R20']
]);
setTrims('golf','Volkswagen Golf','gti',[
  ['230','230 eTSI',[1300,81,202,'F',1.06],'1.0 升三缸輕油電，車頭輕盈，市區穿梭靈活。','Volkswagen Golf 230 eTSI','205/55 R16',null,'前麥花臣 / 後扭力樑'],
  ['280','280 eTSI',[1340,110,224,'F',1.08],'1.5 升四缸渦輪，台灣最主力的歐系掀背規格。','Volkswagen Golf 280 eTSI','225/45 R17'],
  ['gti','GTI',[1440,180,250,'F',1.14],'前驅鋼砲，出彎時逐步加深油門，避免推頭。','Volkswagen Golf GTI','225/40 R18'],
  ['r','Golf R',[1551,235,270,'A',1.19],'2.0 升渦輪四驅旗艦鋼砲，抓地力強、出彎極快。','Volkswagen Golf R','235/35 R19']
]);
setTrims('focus','Ford Focus','stline',[
  ['stline','ST-Line',[1345,134,218,'F',1.09],'五門 EcoBoost 182，三缸渦輪搭配短後懸，山路轉向俐落。','Ford Focus ST-Line X','235/40 R18',[8,'8 速手自排']],
  ['st','ST 280',[1495,206,250,'F',1.15],'2.3 升渦輪前驅鋼砲，280 匹馬力配運動底盤，攻彎犀利。','Ford Focus ST','235/35 R19',[7,'7 速手自排']]
]);
setTrims('focus3','Ford Focus','20',[
  ['16','1.6 汽油',[1310,92,193,'F',1.04],'1.6 升自然進氣五門掀背，輕鬆好開。','Ford Focus 1.6','205/55 R16',[6,'6 速雙離合']],
  ['20','2.0 GDi',[1355,125,209,'F',1.07],'五門 2.0 升汽油版，三段式下氣壩和延伸至後葉子板的尾燈。','Ford Focus 2.0 GDi','215/50 R17',[6,'6 速雙離合']],
  ['st','ST 250',[1437,184,248,'F',1.13],'2.0 升 EcoBoost 渦輪前驅鋼砲，馬力大幅升級。','Ford Focus ST','235/40 R18',[6,'6 速手排']]
]);
setTrims('altis','Toyota Corolla Altis','18',[
  ['18','1.8 汽油',[1280,103,195,'F',1.04],'1.8 升前驅房車，起步溫和，適合熟悉市區路線。','Toyota Corolla Altis 1.8','205/55 R16',[7,'CVT 7 速']],
  ['hyb','1.8 Hybrid',[1365,90,180,'F',1.04],'油電複合動力，車身較重但市區巡航平順。','Toyota Corolla Altis Hybrid','205/55 R16',[6,'E-CVT']],
  ['grs','GR Sport 2.0',[1345,125,205,'F',1.08],'換裝 2.0 升引擎與運動懸吊，馬力與過彎支撐同步升級。','Toyota Corolla Altis GR Sport','225/40 R18',[10,'CVT 10 速']]
]);
setTrims('altis10','Toyota Corolla Altis','18',[
  ['18','1.8E',[1235,97,185,'F',1.04],'1.8 升四速自排，圓弧車頂配短軸距，市區轉向輕巧。','Toyota Corolla Altis 1.8E','195/65 R15',[4,'4 速自排']],
  ['20','2.0Z',[1295,104,195,'F',1.06],'2.0 升運動版，中高速再加速更從容。','Toyota Corolla Altis 2.0Z','205/55 R16',[4,'4 速手自排']]
]);
setTrims('camry','Toyota Camry','hyb',[
  ['20','2.0 汽油',[1525,126,210,'F',1.04],'2.0 升自然進氣前驅，沉穩順暢的日系中大型房車。','Toyota Camry 2.0','215/55 R17',[10,'CVT 10 速']],
  ['hyb','2.5 Hybrid',[1625,165,220,'F',1.05],'2.5 升油電系統，225 匹馬力適合在快速道路上巡航。','Toyota Camry Hybrid','235/45 R18',[6,'E-CVT']]
]);
setTrims('camry8','Toyota Camry','25',[
  ['20','2.0 汽油',[1510,123,205,'F',1.04],'2.0 升自然進氣前驅，穩重舒適的家庭房車。','Toyota Camry 2.0','215/55 R17',[6,'6 速手自排']],
  ['25','2.5 汽油',[1525,133,211,'F',1.04],'日本進口 2.5 升汽油版，低車鼻、長軸距，適合長途巡航。','Toyota Camry 2.5','235/45 R18',[6,'6 速手自排']],
  ['hyb','2.5 Hybrid',[1650,160,210,'F',1.05],'2.5 升油電旗艦，起步與中段再加速更飽滿。','Toyota Camry Hybrid','235/45 R18',[6,'E-CVT']]
]);
setTrims('camry7','Toyota Camry','20',[
  ['20','2.0E',[1480,109,196,'F',1.04],'國產 2.0 升房車，方正車頭搭配寬幅鍍鉻水箱罩。','Toyota Camry 2.0E','215/60 R16',[4,'4 速自排']],
  ['25','2.5G',[1515,133,210,'F',1.04],'2.5 升汽油版，六速手自排高速更從容。','Toyota Camry 2.5G','215/55 R17',[6,'6 速手自排']],
  ['hyb','2.5 Hybrid',[1625,151,205,'F',1.04],'國產首代油電旗艦，超過兩百匹綜效輸出。','Toyota Camry Hybrid','215/55 R17',[6,'E-CVT']]
]);
setTrims('rav4','Toyota RAV4','20',[
  ['20','2.0 汽油',[1530,127,195,'F',1.04],'第五代 2.0 升前驅車型，寬輪距帶來穩定的高速表現。','Toyota RAV4 2.0','225/60 R18',[10,'CVT 10 速']],
  ['hyb','2.5 Hybrid',[1665,160,195,'F',1.05],'2.5 升油電前驅，馬力躍升至 218 匹，加速更輕快。','Toyota RAV4 Hybrid','225/60 R18',[6,'E-CVT']],
  ['efour','2.5 Hybrid 4WD',[1730,163,200,'A',1.08],'E-Four 電子四驅油電旗艦，過彎與爬坡循跡力更強。','Toyota RAV4 Hybrid 4WD','225/60 R18',[6,'E-CVT']]
]);
setTrims('rav4xa40','Toyota RAV4','20',[
  ['20','2.0 汽油',[1500,107,184,'F',1.04],'2.0 升前驅，斜背輪廓搭配上掀式尾門，車身比上一代低。','Toyota RAV4 2.0','225/65 R17',[7,'CVT 7 速']],
  ['25','2.5 4WD',[1625,132,195,'A',1.06],'2.5 升自然進氣搭配四輪驅動，山路爬坡更有餘裕。','Toyota RAV4 2.5 4WD','235/55 R18',[6,'6 速手自排']],
  ['hyb','2.5 Hybrid',[1745,145,190,'A',1.06],'2.5 升油電四驅，將近兩百匹的平順推力。','Toyota RAV4 Hybrid','225/65 R17',[6,'E-CVT']]
]);
setTrims('cross','Toyota Corolla Cross','18',[
  ['18','1.8 汽油',[1335,103,190,'F',1.04],'1.8 升都會休旅，轉向平穩，適合長途探索。','Toyota Corolla Cross 1.8','215/60 R17',[7,'CVT 7 速']],
  ['hyb','1.8 Hybrid',[1410,90,180,'F',1.04],'油電複合動力，市區低速順暢安靜。','Toyota Corolla Cross Hybrid','215/60 R17',[6,'E-CVT']],
  ['grs','GR Sport',[1355,103,192,'F',1.09],'運動化懸吊與底盤強化支架，過彎側傾更少。','Toyota Corolla Cross GR Sport','225/50 R18',[7,'CVT 7 速']]
]);
setTrims('sienta','Toyota Sienta','18',[
  ['15','1.5 經典',[1265,79,170,'F',1.04],'1.5 升五人座入門版，車重更輕、巷弄靈活。','Toyota Sienta 1.5','185/60 R15'],
  ['18','1.8 豪華',[1325,103,180,'F',1.04],'窄車身配上長軸距，過彎時記得留意內輪差。','Toyota Sienta 1.8','195/50 R16']
]);
setTrims('tiida','Nissan Tiida','na',[
  ['na','1.6 汽油',[1223,85,182,'F',1.04],'1.6 升五門掀背，長軸距搭配短車尾，適合巷弄與市區通勤。','Nissan Tiida 1.6','195/60 R16'],
  ['turbo','1.6 Turbo',[1315,136,210,'F',1.09],'缸內直噴渦輪版，185 匹馬力讓國民掀背脫胎換骨。','Nissan Tiida Turbo','205/50 R17']
]);
setTrims('yaris90','Toyota Yaris','g',[
  ['g','1.5 G',[1090,80,180,'F',1.04],'首代國產 Yaris。車長只有 3.75 公尺，圓潤短車尾在巷弄裡很好停。','Toyota Yaris 1.5 G','185/60 R15'],
  ['s','1.5 S',[1100,80,180,'F',1.07],'同一具 1.5 升引擎，換上運動化懸吊與四輪碟煞。','Toyota Yaris 1.5 S','195/50 R16']
]);
setTrims('crv4','Honda CR-V','24',[
  ['20','2.0 VTi',[1465,114,185,'F',1.04],'2.0 升前驅入門版，車頭更輕、日常通勤舒適。','Honda CR-V 2.0','225/65 R17'],
  ['24','2.4 VTi-S',[1550,140,190,'F',1.04],'2.4 升自然進氣，後側窗往上收束，尾燈沿後柱延伸。','Honda CR-V 2.4','225/60 R18'],
  ['24awd','2.4 S 4WD',[1615,140,190,'A',1.07],'2.4 升搭配四輪驅動，雨天與山道出彎更穩。','Honda CR-V 2.4 4WD','225/60 R18']
]);
setTrims('mazda3','Mazda 3','20',[
  ['20','2.0 汽油',[1380,121,210,'F',1.04],'長車頭與短車尾，彎中收油能讓車頭更快轉入。','Mazda 3 2.0','215/45 R18'],
  ['25t','2.5 Turbo',[1530,184,235,'A',1.12],'2.5 升渦輪四驅高階規格，彎道穩定度與加速力道全面躍升。','Mazda 3 2.5 Turbo','215/45 R18']
]);
setTrims('m3','BMW M3','comp',[
  ['base','M3',[1705,353,250,'R',1.20],'標準版直六雙渦輪後驅，480 匹馬力且車重更輕。','BMW M3','前 275/40 R18 · 後 285/35 R19',[6,'6 速手排']],
  ['comp','Competition',[1730,375,290,'R',1.22],'直六雙渦輪後驅，給油過猛會讓車尾滑出去。','BMW M3 Competition','前 275/35 R19 · 後 285/30 R20',[8,'8 速手自排']],
  ['xdrive','M xDrive',[1780,390,290,'A',1.25],'四驅版 530 匹馬力，大腳油門出彎更穩更猛。','BMW M3 M xDrive','前 275/35 R19 · 後 285/30 R20',[8,'8 速手自排']],
  ['cs','M3 CS',[1765,405,302,'A',1.27],'輕量化賽道特仕版，550 匹直六雙渦輪配四驅，極速突破三百。','BMW M3 CS','前 275/35 R19 · 後 285/30 R20',[8,'8 速手自排']]
]);
setTrims('carrera','Porsche 911','s',[
  ['base','Carrera',[1505,283,293,'R',1.24],'3.0 升水平對臥雙渦輪後驅入門 911，均衡好掌控。','Porsche 911 Carrera','前 235/40 R19 · 後 295/35 R20'],
  ['s','Carrera S',[1515,331,308,'R',1.27],'後置引擎跑車，進彎前完成減速，出彎再讓後輪發力。','Porsche 911 Carrera S','前 245/35 R20 · 後 305/30 R21'],
  ['4s','Carrera 4S',[1565,331,306,'A',1.29],'四輪驅動 911，出彎抓地力更上一層。','Porsche 911 Carrera 4S','前 245/35 R20 · 後 305/30 R21'],
  ['gts','Carrera GTS',[1545,353,311,'R',1.30],'480 匹高階設定，更直接的油門反應與最高極限抓地力。','Porsche 911 Carrera GTS','前 245/35 R20 · 後 305/30 R21']
]);

for(const [id,d] of Object.entries(FLEET)){
  const [gen,launch]=generations[id];
  const year=launch?Number(launch.slice(0,4)):null;
  const era=launch?launch.replaceAll('-','/')+' 台灣上市':'台灣上市時間未確認';
  const [gears,trans]=transmissions[id];
  const ts=tireSizes[id];
  const sl=suspLayouts[id];
  const turnR=turnRadii[id]||(d.bike?1.95:d.heavy?9.5:5.4);
  const maxSteer=maxSteerOf(d.wb,d.wh[0][0],turnR,!!d.bike);
  Object.assign(d,{gen,launch,year,era,tireSize:ts,gears,trans,turnR,maxSteer,series:d.series??id,modelName:d.modelName??d.n},
    tireFields(id,d.baseMu,!!d.bike,!!d.heavy,ts),
    suspFields(id,d.body,d.baseMu,!!d.bike,!!d.heavy,sl,d.defaultTrim));
}

// 車庫與預覽按車系相鄰排列，新款在前。賽事也標明多世代車款的年份。
const fleetSeries={};
for(const [id,d] of Object.entries(FLEET)){d.fid=id;(fleetSeries[d.series]??=[]).push(id)} // fid：車款代號，carSpec 複製後仍在，撞擊外殼用
for(const ids of Object.values(fleetSeries)){
  ids.sort((a,b)=>FLEET[b].year-FLEET[a].year);
  for(const id of ids){
    const d=FLEET[id];
    d.displayName=ids.length>1?d.n+' ('+d.year+')':d.n;
  }
}
const fleetOrder=Object.values(fleetSeries).flat();

function carSpec(id,trimId,tireId,suspId){
  const d=FLEET[id];
  if(!d)return d;
  if(!d.trims){
    const tf=tireFields(id,d.baseMu,!!d.bike,!!d.heavy,d.tireSize,tireId);
    const sf=suspFields(id,d.body,d.baseMu,!!d.bike,!!d.heavy,d.suspLayout,null,suspId);
    return (tireId&&tf.tire!==d.tire)||(suspId&&sf.susp!==d.susp)?{...d,...tf,...sf}:d;
  }
  const t=d.trims.find(q=>q.id===trimId)||d.trims.find(q=>q.id===d.defaultTrim)||d.trims[0];
  const kind=d.body==='ev'?(t.drive[0]===0?'單馬達電動車':'雙馬達電動車'):d.kind;
  const displayName=fleetSeries[d.series].length>1?t.name+' ('+d.year+')':t.name;
  const ts=t.tireSize||d.tireSize;
  const tf=tireFields(id,t.mu,!!d.bike,!!d.heavy,ts,tireId);
  const sf=suspFields(id,d.body,t.mu,!!d.bike,!!d.heavy,t.suspLayout||d.suspLayout,t.id,suspId);
  return {...d,mass:t.mass,pw:t.pw,hp:t.hp,top:t.top,drive:t.drive,driveText:t.driveText,...tf,...sf,
    tireSize:ts,gears:t.gears||d.gears,trans:t.trans||d.trans,
    ev:t.ev,rpm:t.ev?16000:t.pw>200?7500:6600,snd:t.ev?'ev':trimSound[id]?.[t.id]||d.snd,cls:t.cls,kind,
    n:t.name,displayName,desc:t.desc,trim:t.id,trimLabel:t.label};
}
// 各款公車與國道客運三處字幕機的燈板：[平面位置, 中心高, 中心 z, 半寬, 半高]，單位公尺。燈板裝在玻璃後方的燈箱內。
const BUS_SIGNS={
  bus:    {front:[5.635,2.675,0,.94,.152], rear:[-5.780,2.610,0,.82,.135],side:[1.185,2.710,3.040,.98,.125]},
  ebus:   {front:[5.724,2.695,0,.96,.152], rear:[-5.875,2.630,0,.84,.135],side:[1.185,2.718,3.150,.98,.125]},
  minibus:{front:[3.015,2.215,0,.66,.112], rear:[-3.305,2.135,0,.56,.102],side:[0.965,2.205,0.250,.64,.098]},
  coach:  {front:[5.765,3.160,0,.96,.152], rear:[-5.955,3.120,0,.82,.135],side:[1.185,3.180,3.550,.98,.125]},
  coach3: {front:[5.932,3.210,0,.98,.152], rear:[-6.145,3.160,0,.84,.135],side:[1.185,3.220,3.750,1.00,.125]}
};
const BUS_SIGN=BUS_SIGNS.bus;
for(const [id,sign] of Object.entries(BUS_SIGNS))if(FLEET[id])FLEET[id].busSign=sign;
