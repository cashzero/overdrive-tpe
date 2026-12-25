// 台灣車隊。建模和物理共用公尺座標，+Z 為車頭。車重、出力、極速為遊戲設定。
// dims = 車長、寬、高、軸距、前懸、胎半徑。profile 由前至後依序是
// 擋風玻璃下緣、車頂前緣、車頂後緣、後窗下緣的 Z，再接引擎蓋與車尾高度。
const FLEET = {};
const kWtoHp=kw=>Math.round(kw*1.35962);
const axleDrive=a=>a==='R'||a==='ER'?[0,1]:a==='A'?[.4,.6]:a==='EP'?[.40,.60]:a==='E'?[.43,.57]:[1,0];
const driveLabel=(d,ev)=>d[0]===0?'後驅':d[1]===0?'前驅':ev?'雙馬達四驅':'四驅';
const carClass=(pw,bike)=>bike?'M':pw>=300?'S1':pw>=175?'A':pw>=110?'B':'C';
function vehicle(id,n,body,dims,profile,drive,weight,col,desc){
  const [l,w,hy,wb,over,r]=dims, hz=l/2, hx=w/2, z=hz-over;
  const [mass,pw,top,pr,axle='F',mu=1.04]=drive;
  const heavy=['bus','box','flat'].includes(body);
  const ww=heavy?.26:r>.34?.225:.205, track=hx-ww/2-(heavy?.065:.032);
  const ev=axle[0]==='E',drv=axleDrive(axle);
  FLEET[id]={n,body,hx,hz,hy,wb,r,ww,wh:[[track,r,z],[track,r,z-wb]],profile,
    mass,pw,hp:kWtoHp(pw),top,pr,drive:drv,driveText:driveLabel(drv,ev),mu,
    rpm:ev?16000:pw>200?7500:6600,ev,snd:ev?'ev':'i4t',
    cls:carClass(pw,false),kind:bodyName[body],col,c2:'#191b20',
    desc,weight,heavy,play:pr!=null, taxi:body==='taxi'};
}
const bodyName={sedan:'四門房車',suv:'休旅車',hatch:'掀背車',mpv:'七人座 MPV',ev:'雙馬達電動車',coupe:'雙門跑車',van:'廂型車',pickup:'小貨車',taxi:'計程車',box:'廂式貨車',flat:'大貨車',bus:'市區公車'};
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
vehicle('bus','Hino RK8JRVA','bus',[11.5,2.5,3.28,5.8,2.42,.497],null,[10900,188,98,null],6,'#f0f0e6');

vehicle('tiida','Nissan Tiida','hatch',[4.295,1.76,1.52,2.7,.862,.316],[1.206,.38,-1.33,-2.036,.784,.98],[1223,85,182,9700],5,'#7c8991','1.6 升五門掀背，長軸距搭配短車尾，適合巷弄與市區通勤。');
vehicle('glc','Mercedes-Benz GLC 300','suv',[4.721,1.918,1.631,2.888,.872,.369],[1.015,.24,-1.38,-2.17,.928,1.065],[1925,190,240,61500,'A',1.13],3,'#334957','4MATIC 四輪驅動，出彎時能穩定地把扭力傳到路面。');
vehicle('focus','Ford Focus ST-Line X','hatch',[4.392,1.825,1.465,2.7,.905,.325],[1.064,.25,-1.353,-2.041,.788,.987],[1345,134,218,26500,'F',1.09],5,'#2369b6','五門 EcoBoost 182，三缸渦輪搭配短後懸，山路轉向俐落。');

// 車身尺寸與軸距用於建模。質量含騎士，動力與極速為遊戲調校值。
function scooterModel(id,n,l,w,wb,r,mass,pw,top,price,weight,col,desc){
  vehicle(id,n,'scooter',[l,w,1.675,wb,(l-wb)/2,r],null,[mass,pw,top,price,'R',1.02],weight,col,desc);
  const d=FLEET[id];
  Object.assign(d,{bike:true,ww:.104,wh:[[0,r,wb/2],[0,r,-wb/2]],cls:'M',kind:id==='gogoro2'?'電動機車':'速克達',
    ev:id==='gogoro2',rpm:id==='gogoro2'?9600:8600,snd:id==='gogoro2'?'ev':'i4t'});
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
  bus:['RK8J 底盤',null],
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

// 同車型不同動力／規格：不影響車體建模與車流貼圖，由玩家在車庫切換。
function setTrims(id,modelName,defaultTrim,list){
  const d=FLEET[id];
  d.modelName=modelName;
  d.defaultTrim=defaultTrim;
  d.trims=list.map(([tid,label,[mass,pw,top,axle='F',mu=d.mu],desc,name])=>{
    const ev=axle[0]==='E',drive=axleDrive(axle);
    return {id:tid,label,name:name||modelName+' '+label,mass,pw,hp:kWtoHp(pw),top,axle,drive,
      driveText:driveLabel(drive,ev),mu,ev,cls:carClass(pw,d.bike),desc};
  });
}
setTrims('nx','Lexus NX','nx350',[
  ['nx200','NX 200',[1690,127,195,'F',1.06],'2.0 升自然進氣前驅，輸出平順好掌控，台北街頭最常見的 NX。','Lexus NX 200'],
  ['nx250','NX 250',[1730,151,200,'F',1.07],'2.5 升自然進氣前驅，中高速延伸性更好。','Lexus NX 250'],
  ['nx350h','NX 350h',[1810,179,205,'A',1.08],'2.5 升油電四驅，起步輕快順暢，兼顧市區與山路。','Lexus NX 350h'],
  ['nx350','NX 350',[1830,205,215,'A',1.10],'2.4 升渦輪搭配四輪驅動，雨天與出彎起步更穩。','Lexus NX 350'],
  ['nx450h','NX 450h+',[2020,227,210,'A',1.10],'插電式油電四驅旗艦，綜效突破三百匹馬力，車重較沉。','Lexus NX 450h+']
]);
setTrims('modelY','Tesla Model Y','lr',[
  ['sr','SR',[1909,220,217,'ER',1.10],'Standard Range 單馬達後驅，車重最輕，彎中車尾更靈活。','Tesla Model Y RWD'],
  ['lr','Long Range',[1979,324,217,'E',1.13],'Long Range 雙馬達四輪驅動，搭配 19 吋 Gemini 輪圈和全景玻璃車頂。','Tesla Model Y LR'],
  ['perf','Performance',[1995,393,250,'EP',1.18],'Performance 雙馬達性能版，高輸出馬達配更強抓地力，極速達 250 km/h。','Tesla Model Y Performance']
]);
setTrims('modelYJuniper','Tesla Model Y','lr',[
  ['sr','SR',[1921,220,201,'ER',1.11],'Standard Range 單馬達後驅，改款懸吊更平穩，適合日常巡航。','Tesla Model Y RWD'],
  ['lr','Long Range',[1997,331,201,'E',1.14],'Long Range 雙馬達四輪驅動，橫貫式日行燈搭配分離式頭燈，車尾採用間接照明燈帶。','Tesla Model Y LR'],
  ['perf','Performance',[2033,380,250,'EP',1.19],'Performance 雙馬達性能版，電門反應直接，高速穩定性更高。','Tesla Model Y Performance']
]);
setTrims('model3','Tesla Model 3','perf',[
  ['sr','SR',[1765,208,201,'ER',1.11],'Standard Range 單馬達後驅，輕量化車身搭配俐落後驅手感。','Tesla Model 3 RWD'],
  ['lr','Long Range',[1828,294,201,'E',1.15],'Long Range 雙馬達四驅，出彎循跡穩定，高速巡航輕鬆。','Tesla Model 3 LR'],
  ['perf','Performance',[1851,338,262,'EP',1.19],'雙馬達四驅性能版，出彎後能立即釋放扭力。','Tesla Model 3 Performance']
]);
setTrims('c300','Mercedes-Benz C-Class','c300',[
  ['c180','C 180',[1625,125,231,'R',1.08],'1.5 升輕油電後驅入門款，輕快好上手。','Mercedes-Benz C 180'],
  ['c200','C 200',[1650,150,246,'R',1.10],'1.5 升渦輪高輸出後驅，均衡的市區與高速節奏。','Mercedes-Benz C 200'],
  ['c300','C 300',[1675,190,250,'R',1.12],'前置後驅，利用重心轉移調整彎中路線。','Mercedes-Benz C 300'],
  ['c43','AMG C 43',[1765,300,265,'A',1.18],'2.0 升電子渦輪配四輪驅動，突破四百匹的性能房車。','Mercedes-AMG C 43']
]);
setTrims('glc','Mercedes-Benz GLC','glc300',[
  ['glc200','GLC 200',[1925,150,221,'A',1.10],'2.0 升輕油電四驅，沉穩順暢的豪華中型休旅。','Mercedes-Benz GLC 200'],
  ['glc300','GLC 300',[1925,190,240,'A',1.13],'4MATIC 四輪驅動，出彎時能穩定地把扭力傳到路面。','Mercedes-Benz GLC 300'],
  ['glc43','AMG GLC 43',[1975,310,250,'A',1.17],'AMG 電子渦輪四驅性能休旅，山路出彎推力驚人。','Mercedes-AMG GLC 43']
]);
setTrims('golf','Volkswagen Golf','gti',[
  ['230','230 eTSI',[1300,81,202,'F',1.06],'1.0 升三缸輕油電，車頭輕盈，市區穿梭靈活。','Volkswagen Golf 230 eTSI'],
  ['280','280 eTSI',[1340,110,224,'F',1.08],'1.5 升四缸渦輪，台灣最主力的歐系掀背規格。','Volkswagen Golf 280 eTSI'],
  ['gti','GTI',[1440,180,250,'F',1.14],'前驅鋼砲，出彎時逐步加深油門，避免推頭。','Volkswagen Golf GTI'],
  ['r','Golf R',[1551,235,270,'A',1.19],'2.0 升渦輪四驅旗艦鋼砲，抓地力強、出彎極快。','Volkswagen Golf R']
]);
setTrims('focus','Ford Focus','stline',[
  ['stline','ST-Line',[1345,134,218,'F',1.09],'五門 EcoBoost 182，三缸渦輪搭配短後懸，山路轉向俐落。','Ford Focus ST-Line X'],
  ['st','ST 280',[1495,206,250,'F',1.15],'2.3 升渦輪前驅鋼砲，280 匹馬力配運動底盤，攻彎犀利。','Ford Focus ST']
]);
setTrims('focus3','Ford Focus','20',[
  ['16','1.6 汽油',[1310,92,193,'F',1.04],'1.6 升自然進氣五門掀背，輕鬆好開。','Ford Focus 1.6'],
  ['20','2.0 GDi',[1355,125,209,'F',1.07],'五門 2.0 升汽油版，三段式下氣壩和延伸至後葉子板的尾燈。','Ford Focus 2.0 GDi'],
  ['st','ST 250',[1437,184,248,'F',1.13],'2.0 升 EcoBoost 渦輪前驅鋼砲，馬力大幅升級。','Ford Focus ST']
]);
setTrims('altis','Toyota Corolla Altis','18',[
  ['18','1.8 汽油',[1280,103,195,'F',1.04],'1.8 升前驅房車，起步溫和，適合熟悉市區路線。','Toyota Corolla Altis 1.8'],
  ['hyb','1.8 Hybrid',[1365,90,180,'F',1.04],'油電複合動力，車身較重但市區巡航平順。','Toyota Corolla Altis Hybrid'],
  ['grs','GR Sport 2.0',[1345,125,205,'F',1.08],'換裝 2.0 升引擎與運動懸吊，馬力與過彎支撐同步升級。','Toyota Corolla Altis GR Sport']
]);
setTrims('altis10','Toyota Corolla Altis','18',[
  ['18','1.8E',[1235,97,185,'F',1.04],'1.8 升四速自排，圓弧車頂配短軸距，市區轉向輕巧。','Toyota Corolla Altis 1.8E'],
  ['20','2.0Z',[1295,104,195,'F',1.06],'2.0 升運動版，中高速再加速更從容。','Toyota Corolla Altis 2.0Z']
]);
setTrims('camry','Toyota Camry','hyb',[
  ['20','2.0 汽油',[1525,126,210,'F',1.04],'2.0 升自然進氣前驅，沉穩順暢的日系中大型房車。','Toyota Camry 2.0'],
  ['hyb','2.5 Hybrid',[1625,165,220,'F',1.05],'2.5 升油電系統，225 匹馬力適合在快速道路上巡航。','Toyota Camry Hybrid']
]);
setTrims('camry8','Toyota Camry','25',[
  ['20','2.0 汽油',[1510,123,205,'F',1.04],'2.0 升自然進氣前驅，穩重舒適的家庭房車。','Toyota Camry 2.0'],
  ['25','2.5 汽油',[1525,133,211,'F',1.04],'日本進口 2.5 升汽油版，低車鼻、長軸距，適合長途巡航。','Toyota Camry 2.5'],
  ['hyb','2.5 Hybrid',[1650,160,210,'F',1.05],'2.5 升油電旗艦，起步與中段再加速更飽滿。','Toyota Camry Hybrid']
]);
setTrims('camry7','Toyota Camry','20',[
  ['20','2.0E',[1480,109,196,'F',1.04],'國產 2.0 升房車，方正車頭搭配寬幅鍍鉻水箱罩。','Toyota Camry 2.0E'],
  ['25','2.5G',[1515,133,210,'F',1.04],'2.5 升汽油版，六速手自排高速更從容。','Toyota Camry 2.5G'],
  ['hyb','2.5 Hybrid',[1625,151,205,'F',1.04],'國產首代油電旗艦，超過兩百匹綜效輸出。','Toyota Camry Hybrid']
]);
setTrims('rav4','Toyota RAV4','20',[
  ['20','2.0 汽油',[1530,127,195,'F',1.04],'第五代 2.0 升前驅車型，寬輪距帶來穩定的高速表現。','Toyota RAV4 2.0'],
  ['hyb','2.5 Hybrid',[1665,160,195,'F',1.05],'2.5 升油電前驅，馬力躍升至 218 匹，加速更輕快。','Toyota RAV4 Hybrid'],
  ['efour','2.5 Hybrid 4WD',[1730,163,200,'A',1.08],'E-Four 電子四驅油電旗艦，過彎與爬坡循跡力更強。','Toyota RAV4 Hybrid 4WD']
]);
setTrims('rav4xa40','Toyota RAV4','20',[
  ['20','2.0 汽油',[1500,107,184,'F',1.04],'2.0 升前驅，斜背輪廓搭配上掀式尾門，車身比上一代低。','Toyota RAV4 2.0'],
  ['25','2.5 4WD',[1625,132,195,'A',1.06],'2.5 升自然進氣搭配四輪驅動，山路爬坡更有餘裕。','Toyota RAV4 2.5 4WD'],
  ['hyb','2.5 Hybrid',[1745,145,190,'A',1.06],'2.5 升油電四驅，將近兩百匹的平順推力。','Toyota RAV4 Hybrid']
]);
setTrims('cross','Toyota Corolla Cross','18',[
  ['18','1.8 汽油',[1335,103,190,'F',1.04],'1.8 升都會休旅，轉向平穩，適合長途探索。','Toyota Corolla Cross 1.8'],
  ['hyb','1.8 Hybrid',[1410,90,180,'F',1.04],'油電複合動力，市區低速順暢安靜。','Toyota Corolla Cross Hybrid'],
  ['grs','GR Sport',[1355,103,192,'F',1.09],'運動化懸吊與底盤強化支架，過彎側傾更少。','Toyota Corolla Cross GR Sport']
]);
setTrims('sienta','Toyota Sienta','18',[
  ['15','1.5 經典',[1265,79,170,'F',1.04],'1.5 升五人座入門版，車重更輕、巷弄靈活。','Toyota Sienta 1.5'],
  ['18','1.8 豪華',[1325,103,180,'F',1.04],'窄車身配上長軸距，過彎時記得留意內輪差。','Toyota Sienta 1.8']
]);
setTrims('tiida','Nissan Tiida','na',[
  ['na','1.6 汽油',[1223,85,182,'F',1.04],'1.6 升五門掀背，長軸距搭配短車尾，適合巷弄與市區通勤。','Nissan Tiida 1.6'],
  ['turbo','1.6 Turbo',[1315,136,210,'F',1.09],'缸內直噴渦輪版，185 匹馬力讓國民掀背脫胎換骨。','Nissan Tiida Turbo']
]);
setTrims('yaris90','Toyota Yaris','g',[
  ['g','1.5 G',[1090,80,180,'F',1.04],'首代國產 Yaris。車長只有 3.75 公尺，圓潤短車尾在巷弄裡很好停。','Toyota Yaris 1.5 G'],
  ['s','1.5 S',[1100,80,180,'F',1.07],'同一具 1.5 升引擎，換上運動化懸吊與四輪碟煞。','Toyota Yaris 1.5 S']
]);
setTrims('crv4','Honda CR-V','24',[
  ['20','2.0 VTi',[1465,114,185,'F',1.04],'2.0 升前驅入門版，車頭更輕、日常通勤舒適。','Honda CR-V 2.0'],
  ['24','2.4 VTi-S',[1550,140,190,'F',1.04],'2.4 升自然進氣，後側窗往上收束，尾燈沿後柱延伸。','Honda CR-V 2.4'],
  ['24awd','2.4 S 4WD',[1615,140,190,'A',1.07],'2.4 升搭配四輪驅動，雨天與山道出彎更穩。','Honda CR-V 2.4 4WD']
]);
setTrims('mazda3','Mazda 3','20',[
  ['20','2.0 汽油',[1380,121,210,'F',1.04],'長車頭與短車尾，彎中收油能讓車頭更快轉入。','Mazda 3 2.0'],
  ['25t','2.5 Turbo',[1530,184,235,'A',1.12],'2.5 升渦輪四驅高階規格，彎道穩定度與加速力道全面躍升。','Mazda 3 2.5 Turbo']
]);
setTrims('m3','BMW M3','comp',[
  ['base','M3',[1705,353,250,'R',1.20],'標準版直六雙渦輪後驅，480 匹馬力且車重更輕。','BMW M3'],
  ['comp','Competition',[1730,375,290,'R',1.22],'直六雙渦輪後驅，給油過猛會讓車尾滑出去。','BMW M3 Competition'],
  ['xdrive','M xDrive',[1780,390,290,'A',1.25],'四驅版 530 匹馬力，大腳油門出彎更穩更猛。','BMW M3 M xDrive'],
  ['cs','M3 CS',[1765,405,302,'A',1.27],'輕量化賽道特仕版，550 匹直六雙渦輪配四驅，極速突破三百。','BMW M3 CS']
]);
setTrims('carrera','Porsche 911','s',[
  ['base','Carrera',[1505,283,293,'R',1.24],'3.0 升水平對臥雙渦輪後驅入門 911，均衡好掌控。','Porsche 911 Carrera'],
  ['s','Carrera S',[1515,331,308,'R',1.27],'後置引擎跑車，進彎前完成減速，出彎再讓後輪發力。','Porsche 911 Carrera S'],
  ['4s','Carrera 4S',[1565,331,306,'A',1.29],'四輪驅動 911，出彎抓地力更上一層。','Porsche 911 Carrera 4S'],
  ['gts','Carrera GTS',[1545,353,311,'R',1.30],'480 匹高階設定，更直接的油門反應與最高極限抓地力。','Porsche 911 Carrera GTS']
]);

for(const [id,d] of Object.entries(FLEET)){
  const [gen,launch]=generations[id];
  const year=launch?Number(launch.slice(0,4)):null;
  const era=launch?launch.replaceAll('-','/')+' 台灣上市':'台灣上市時間未確認';
  Object.assign(d,{gen,launch,year,era,series:d.series??id,modelName:d.modelName??d.n});
}

// 車庫與預覽按車系相鄰排列，新款在前。賽事也標明多世代車款的年份。
const fleetSeries={};
for(const [id,d] of Object.entries(FLEET))(fleetSeries[d.series]??=[]).push(id);
for(const ids of Object.values(fleetSeries)){
  ids.sort((a,b)=>FLEET[b].year-FLEET[a].year);
  for(const id of ids){
    const d=FLEET[id];
    d.displayName=ids.length>1?d.n+' ('+d.year+')':d.n;
  }
}
const fleetOrder=Object.values(fleetSeries).flat();

function carSpec(id,trimId){
  const d=FLEET[id];
  if(!d||!d.trims)return d;
  const t=d.trims.find(q=>q.id===trimId)||d.trims.find(q=>q.id===d.defaultTrim)||d.trims[0];
  const kind=d.body==='ev'?(t.drive[0]===0?'單馬達電動車':'雙馬達電動車'):d.kind;
  const displayName=fleetSeries[d.series].length>1?t.name+' ('+d.year+')':t.name;
  return {...d,mass:t.mass,pw:t.pw,hp:t.hp,top:t.top,drive:t.drive,driveText:t.driveText,mu:t.mu,
    ev:t.ev,rpm:t.ev?16000:t.pw>200?7500:6600,snd:t.ev?'ev':d.snd,cls:t.cls,kind,
    n:t.name,displayName,desc:t.desc,trim:t.id,trimLabel:t.label};
}
// 公車三處字幕機的燈板：[平面位置, 中心高, 中心 z, 半寬, 半高]，單位公尺。燈板裝在玻璃後方的燈箱內。
const BUS_SIGN={front:[5.517,2.715,0,.925,.155],rear:[-5.637,2.625,0,.81,.135],side:[1.203,2.766,2.938,.98,.128]};
