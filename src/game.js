// ───────── 玩家進度 ─────────
// all：車輛預設全部擁有；bike：機車可否選用（先關閉）
const FREE={all:1,bike:0};
const PRO={d:null,
  def:()=>({cr:12000,xp:0,lv:1,tok:0,cars:['altis','duke'],cur:'altis',paint:{},plate:{},trim:{},tire:{},susp:{},best:{},med:{},stars:{},lan:[],roads:{},spots:{},km:0,vmax:0,skill:0,wins:0,intro:0}),
  init(){this.d=Object.assign(this.def(),store.get('pro.fleet',{}));this.d.trim??={};this.d.tire??={};this.d.susp??={};if(FREE.all)this.d.cars=Object.keys(CARS);if(!CARS[this.d.cur]||CARS[this.d.cur].bike&&!FREE.bike)this.d.cur='altis';if(!this.d.cars.includes('duke'))this.d.cars.push('duke');delete this.d.spots.expo;delete this.d.roads['機慢車專用道'];/* 已移除的地標與已改名的路，不計入舊存檔的進度 */this.names=[...new Set(NAV.E.filter(e=>e.n&&!'FR'.includes(e.t)).map(e=>e.n))];this.t=this.st=this._rd=this._rv=0;this._rx=this._rz=this._rc=null;GAME.setCar(this.d.cur)},
  save(){store.set('pro.fleet',this.d)},need(lv){return 1500+lv*500},
  addXP(n){n=Math.round(n);if(n<=0)return;const d=this.d;d.xp+=n;while(d.xp>=this.need(d.lv)){d.xp-=this.need(d.lv);d.lv++;d.tok++;UI.levelUp(d.lv)}this.save()},
  addCR(n){this.d.cr+=Math.round(n);this.save()},
  // 判定車輛目前行駛在哪條道路上：必須對齊路向、離開路口重疊區並沿該路前進一段距離，才切換路名與解鎖新道路
  roadStep(c,et){const d=this.d,x=c.p.x,z=c.p.z,y=c.p.y-c.hcg,vh=Math.hypot(c.v.x,c.v.z);let dx,dz;
    if(vh>2.5){dx=c.v.x/vh;dz=c.v.z/vh}else{const fh=Math.hypot(c.f.x,c.f.z)||1;dx=c.f.x/fh;dz=c.f.z/fh}
    let mvx=0,mvz=0,mvd=0;
    if(this._rx!=null){mvx=x-this._rx;mvz=z-this._rz;mvd=Math.hypot(mvx,mvz);if(mvd>Math.max(Math.max(vh,this._rv||0)*et*2.5+3,6)){this._rc=null;this._rd=0;GAME.road='';mvx=mvz=mvd=0}}
    this._rx=x;this._rz=z;this._rv=vh;
    const L=this._rl??=[],hits=this._rh??=new Map();hits.clear();
    const put=(nm,ex,dy,align,lat,w,tx,tz)=>{const sc=ex+dy*1.5-align*2+(lat/Math.max(w,3))*.5,o=hits.get(nm);if(!o||sc<o.sc)hits.set(nm,{nm,ex,dy,align,lat,w,sc,tx,tz})};
    const rb=typeof GND!=='undefined'&&GND.rib?.(x,z,y,1.5);
    if(rb&&rb.s.r.n&&Math.abs(rb.y-y)<1.8){const s=rb.s;put(s.r.n,0,Math.abs(rb.y-y),Math.abs(dx*s.tx+dz*s.tz),Math.abs(rb.lat),s.w,s.tx,s.tz)}
    NAV.sh.near(x,z,4,L);
    for(const s of L){const e=s.e;if(!e.n)continue;const px=x-s.x,pz=z-s.z,proj=px*s.tx+pz*s.tz,t=clamp(proj,0,s.l);const h=s.y+(s.y1-s.y)*t/s.l,dy=Math.abs(h-y);if(dy>3.8)continue;const lat=Math.abs(px*-s.tz+pz*s.tx),over=proj<0?-proj:proj>s.l?proj-s.l:0;if(lat>e.w+2.5||over>2.5)continue;put(e.n,Math.max(0,lat-e.w)+over,dy,Math.abs(dx*s.tx+dz*s.tz),lat,e.w,s.tx,s.tz)}
    if(this._rc&&!hits.has(this._rc)){this._rc=null;this._rd=0}
    let pick=null;const cur=GAME.road;
    if(cur&&hits.has(cur)&&hits.get(cur).align>=.65)pick=hits.get(cur);
    else for(const h of hits.values())if(h.align>=.78&&(!pick||h.sc<pick.sc))pick=h;
    if(!pick)return;
    const nm=pick.nm;if(this._rc&&this._rc!==nm){this._rc=null;this._rd=0}
    let inX=false;for(const[k,h]of hits)if(k!==nm&&h.ex<=.5){inX=true;break}
    if(!GAME.road&&!inX)GAME.road=nm;
    if(!inX&&pick.align>=.78){
      if(this._rc!==nm){this._rc=nm;this._rd=0;this._rsx=x;this._rsz=z}else if(mvd>.05)this._rd+=Math.abs(mvx*pick.tx+mvz*pick.tz);
      const net=Math.hypot(x-this._rsx,z-this._rsz);
      if(GAME.road!==nm&&this._rd>=4)GAME.road=nm;
      if(this._rd>=8&&net>=6){GAME.road=nm;if(!d.roads[nm]&&!'入口出口'.includes(nm.slice(-2))){d.roads[nm]=1;const have=Object.keys(d.roads).length;UI.sign(nm,`新道路　${have}/${this.names.length}`);this.addXP(250);AUD.ui('disc')}}}},
  step(dt){const c=GAME.car,d=this.d;d.km+=c.spd*dt/1000;const k=c.spd*3.6;if(k>d.vmax&&c.gr>2)d.vmax=k;
    this.t=(this.t||0)+dt;if(this.t>=.08){this.roadStep(c,this.t);this.t=0}
    this.st=(this.st||0)+dt;if(this.st<.4)return;this.st=0;
    for(const s of SPOTS)if(!d.spots[s.id]&&Math.hypot(c.p.x-s.x,c.p.z-s.z)<(s.r||85)){d.spots[s.id]=1;UI.sign(s.n,'抵達地標　+600 XP',1);this.addXP(600);this.addCR(1500);AUD.ui('disc')}}};
// 地標（可快速移動）
const SPOTS=[{id:'exys',n:'花博公園圓山園區・爭艷館',x:-1524,z:-1850,r:110},{id:'tfam',n:'臺北市立美術館',x:-1508,z:-2020,r:90},{id:'exxs',n:'花博公園新生園區',x:-965,z:-1722,r:130},{id:'t101',n:'台北101',x:983,z:691,r:130},{id:'cityhall',n:'臺北市政府・市民廣場',x:946,z:454,r:110},{id:'xiangti',n:'香堤大道・信義商圈',x:1055,z:536,r:110},{id:'cks',n:'中正紀念堂',x:-1829,z:577,r:130},{id:'pres',n:'總統府',x:-2125,z:394,r:90},{id:'station',n:'台北車站',x:-1907,z:-280,r:110},{id:'ximen',n:'西門町',x:-2596,z:279,r:100},{id:'longshan',n:'龍山寺',x:-2776.2,z:611.8,r:150},{id:'beimen',n:'北門',x:-2300.7,z:-322.6,r:80},{id:'dadao',n:'大稻埕',x:-2350,z:-860,r:90},{id:'xing',n:'行天宮',x:-748,z:-1456,r:90},{id:'grand',n:'圓山大飯店',x:-1340.2,z:-2560.1,r:130},{id:'pac',n:'士林夜市・北藝中心',x:-1211.3,z:-2929.2,r:130},{id:'npm',n:'故宮博物院',x:246,z:-3700,r:140},{id:'wheel',n:'大直摩天輪',x:469,z:-2558,r:120},{id:'neike',n:'內湖科技園區・瑞光路',x:1576.7,z:-2361.8,r:130},{id:'bihu',n:'碧湖公園',x:2290,z:-2503,r:130},{id:'neihu_stn',n:'捷運內湖站・CITYLINK',x:2751.8,z:-2673.3,r:110},{id:'dahu',n:'大湖公園・錦帶橋',x:3259,z:-2584,r:140},{id:'arena',n:'小巨蛋',x:307,z:-482,r:90},{id:'dome',n:'大巨蛋',x:755,z:269,r:90},{id:'sys',n:'國父紀念館',x:754,z:475,r:120},{id:'ntu',n:'台大校門',x:-760,z:1704,r:110},{id:'daan',n:'大安森林公園',x:-644,z:859,r:110},{id:'elephant',n:'象山觀景台',x:1705,z:703.3,r:120},{id:'jinlong',n:'金龍湖',x:4684.8,z:-1873,r:130},{id:'xike',n:'汐科',x:5623.7,z:-1180.8,r:130},{id:'xizhi',n:'汐止車站',x:6243.1,z:-1635.8,r:130},{id:'lengshui',n:'陽明山',x:232.9,z:-6278.1,r:150},{id:'tianmu',n:'天母圓環',x:-564,z:-4963.4,r:120},{id:'xingyi',n:'行義路溫泉',x:-757.8,z:-5676.3,r:150},{id:'pingjing',n:'平等里平菁街',x:1387.2,z:-5219,r:170},{id:'xiaoyou',n:'小油坑',x:15.9,z:-7469.9,r:220},{id:'macao',n:'馬槽橋',x:562.7,z:-7577.3,r:120},{id:'jinshan',n:'金山海岸',x:3342.7,z:-8696.6,r:160},{id:'pinglin',n:'坪林茶鄉',x:2950.9,z:5961.6,r:220},{id:'shipai',n:'石牌縣界',x:3934.9,z:7126.5,r:140},{id:'jiuwan',n:'九彎十八拐',x:4646.3,z:7279,r:260},{id:'gate',n:'北宜管制口',x:5221.6,z:8662.5,r:120},{id:'toucheng',n:'頭城青雲路口',x:4804.5,z:9840.5,r:160}];
// ───────── 技巧連鎖 ─────────
const SK={sum:0,mul:1,t:0,ty:new Set(),lab:'',dr:0,near:new Map(),total:0,
  add(k,p,lab){if(GAME.state!=='play')return;if(!this.sum)this.start=1;this.sum+=p;this.t=2.6;this.lab=lab;if(!this.ty.has(k)){this.ty.add(k);this.mul=Math.min(10,1+(this.ty.size-1)*1+Math.floor(this.sum/4000))}else this.mul=Math.max(this.mul,Math.min(10,this.ty.size+Math.floor(this.sum/4000)));HUD.skill()},
  crash(j){if(j>4.5&&this.sum>0){this.lose()}},
  lose(q){if(this.sum>0){if(!q)HUD.skillEnd(0);this.reset()}HUD.skill()},reset(){this.sum=0;this.mul=1;this.ty.clear();this.t=0;this.drP=0},
  step(dt){const c=GAME.car,sp=c.spd;const lat=c.v.dot(c.l),fw=c.v.dot(c.f);const be=Math.abs(Math.atan2(lat,Math.abs(fw)));
    this.beta=be;const dr=c.gr>=2&&sp>8&&be>.22&&be<1.75&&fw>-2&&c.slipR>.9;if(dr){this.drP=(this.drP||0)+dt;const p=dt*sp*clamp(be,0,1)*13;EV.drift?.(p);if(this.drP>.35)this.add('drift',p,be>.75?'大角度甩尾':this.drP>4?'長甩尾':'甩尾')}else this.drP=0;
    if(sp>58)this.add('speed',dt*(sp-50)*4,sp>75?'極速狂飆':'高速巡航');
    if(c.air>.35)this.airT=c.air;else if(this.airT){const a=this.airT;this.airT=0;if(c.gr>1&&a>.45)this.add('air',a*420,a>1.1?'大飛躍':'騰空')}
    if(sp>15)for(const a of TRF.a){if(a.mode===2||a.dist>a.D.hz+4)continue;const dx=a.x-c.p.x,dz=a.z-c.p.z;if(Math.abs(a.y-c.p.y)>2)continue;const al=dx*c.f.x+dz*c.f.z,lt=Math.abs(dx*c.l.x+dz*c.l.z)-c.d.hx-a.D.hx;const rv=Math.hypot(c.v.x-(a.vx||0),c.v.z-(a.vz||0));if(Math.abs(al)<a.D.hz+1&&lt>0&&lt<1.0&&rv>12&&!(this.near.get(a.id)>U.uTime.value)){this.near.set(a.id,U.uTime.value+6);const on=(a.vx||0)*c.v.x+(a.vz||0)*c.v.z<0;this.add('near',on?260:140,on?'逆向驚險超越':lt<.45?'極限擦身':'驚險擦身');AUD.ui('near')}}
    if(this.near.size>80)this.near.clear();
    if(this.sum>0){this.t-=dt;if(this.t<=0){const s=Math.round(this.sum*this.mul);PRO.d.skill+=s;PRO.addXP(s*.05);PRO.addCR(s*.08);HUD.skillEnd(s);if(s>(PRO.d.best.skill||0)){PRO.d.best.skill=s}this.reset()}HUD.skill()}}};
// 撞飛騎士：依騎士從被撞處到停下來的距離給獎金，同一波撞飛的人合併結算
const FLY={n:0,far:0,cr:0,t:0,
  land(d,m){if(d.from!==GAME.car||GAME.state!=='play'||m<CR.prizeMin)return;this.n++;this.far=Math.max(this.far,m);this.cr+=RAGDOLL.prize(m);this.t=0},
  reset(){this.n=this.far=this.cr=this.t=0},
  step(dt){if(!this.n)return;this.t+=dt;if(this.t<6&&RAGDOLL.list.some(d=>d.from===GAME.car&&!d.landed))return;
    const m=Math.round(this.far*10)/10,nb=m>(PRO.d.best.fly||0);if(nb)PRO.d.best.fly=m;PRO.addCR(this.cr);
    UI.sign(`撞飛 ${m.toFixed(1)} 公尺`,`${this.n>1?this.n+' 人　':''}+$${num(this.cr)}${nb?'　新紀錄':''}`,3);AUD.ui('cp');this.reset()}};
RAGDOLL.onLand=(d,m)=>FLY.land(d,m);
// ───────── 賽事 ─────────
const MAIN=e=>'ABCDM'.includes(e.t)||e.sb/* 街道上的橋 */,FAST=e=>'ABCDKJRQ'.includes(e.t);
const EVS=[
 {id:'xinyi',n:'信義霓虹環',ty:'race',laps:3,via:[[1124.4,285.2,0.0],[828.9,285.9,0.0],[649.3,381.3,0.0],[697.7,692.9,0.0],[998.1,691.2,0.0],[1211.1,612.2,0.0],[1228.9,459.8,0.0]],tod:18.35,wx:'clear',riv:5,cr:9000,cl:'B',d:'101 腳下的方形賽道。四個直角彎，看誰煞得晚。'},
 {id:'dadao',n:'大稻埕夜環',ty:'race',laps:3,via:[[-2022.4,-1391.1,0.0],[-2337.5,-1391.8,0.0],[-2441.0,-1196.0,0.0],[-2466.1,-819.6,0.0],[-2388.5,-636.3,0.0],[-2004.7,-622.4,0.0],[-1799.4,-689.5,0.0],[-1798.5,-976.6,0.0],[-1797.7,-1205.9,0.0]],tod:20.5,wx:'clear',riv:5,cr:9000,cl:'B',d:'淡水河邊的老街區，路燈黃、招牌密、煞車點短。'},
 {id:'zhongshan',n:'中山北路縱走',ty:'race',via:[[-1803.8,342.7,0.0],[-1689.5,28.6,0.0],[-1581.8,-276.1,0.0],[-1537.8,-496.0,0.0],[-1525.0,-702.5,0.0],[-1525.0,-1126.5,0.0],[-1525.0,-1441.0,0.0],[-1525.0,-1553.0,0.0],[-1488.8,-2114.6,0.0],[-1377.9,-2686.8,0.0],[-1154.9,-2966.8,0.0],[-1029.2,-3196.0,0.0],[-980.3,-3645.3,0.0],[-980.8,-4181.3,0.0],[-825.8,-4478.6,0.0]],tod:16.6,wx:'clear',riv:5,cr:11000,cl:'A',d:'從中正紀念堂一路衝到天母，穿過整座城的中軸。'},
 {id:'ring',n:'市民建國高架大迴轉',ty:'race',fast:1,via:[[-1762.2,-257.6,10.5],[105.6,34.2,10.5],[1352.2,-549.7,10.6],[1562.7,-746.5,3.1],[1965.4,-701.0,0.0],[2400.0,-961.8,0.0],[2715.6,-1232.2,0.0],[2680.1,-1563.8,0.0],[2504.6,-1640.6,1.9],[811.4,-2014.9,8.5],[-777.0,-2157.8,4.8],[-504.6,-967.0,8.5],[-431.1,515.8,8.5]],tod:16.2,wx:'clear',riv:5,cr:14000,cl:'S1',d:'市民高架往東上麥帥二橋，經成功路接國道1號，到圓山再走建國高架一路往南。十三公里。'},
 {id:'northsouth',n:'國3甲到內湖 高架縱貫',ty:'race',fast:1,via:[[1754.5,2228.1,24.6],[789.8,1744.7,15.0],[2.2,1382.7,0.0],[-257.6,1312.0,0.0],[-412.4,1106.0,9.1],[-423.3,437.2,8.5],[-490.3,-896.0,8.5],[-730.3,-1805.8,8.7],[-652.8,-2066.5,6.7],[1025.8,-1987.7,7.6],[2671.5,-1538.9,7.9],[3149.2,-1448.0,2.4],[3781.6,-1511.1,4.2]],tod:10.5,wx:'clear',riv:5,cr:16000,cl:'S1',d:'木柵出發，穿過國3甲隧道，從辛亥路上建國高架，圓山轉國道1號，衝到內湖。'},
 {id:'yangjin',n:'陽金天空衝刺',ty:'race',rib:'陽金公路',tod:16.9,wx:'cloudy',riv:5,cr:16000,cl:'A',d:'台2甲。翻過七星山，經小油坑與馬槽橋，一路下到金山海邊。'},
 {id:'beiyi',n:'北宜九彎對決',ty:'race',rib:'北宜公路',s0:7763,s1:15867,tod:6.6,wx:'cloudy',riv:1,duel:1,cr:18000,cl:'A',d:'台9。60.3K 起跑、頭城管制口結束，一對一下坡。連續髮夾，先煞住的人先贏。'},
 {id:'airport',n:'濱江街直線加速',ty:'race',via:[[-1624,-1787],[45.4,-2040.8,0],[525.9,-2032.6,0],[944,-1949.5],[1184.3,-1579.3]],tod:12.5,wx:'clear',riv:3,cr:7000,cl:'B',d:'沿著松山機場外牆，比誰先把油門踩到底。'},
 {id:'neihu_loop',n:'內湖雙湖科技環線',ty:'race',laps:2,via:[[1576.7,-2361.8],[1928.2,-2136.3],[2283.2,-1833.2],[2656.2,-1823.2],[3480,-2025],[3510.5,-2418.9],[3259,-2589],[2757.7,-2675.2],[2498.2,-2406.5],[1880.9,-2416.2],[1598.5,-2524.6]],tod:16.4,wx:'clear',riv:5,cr:12000,cl:'A',d:'從瑞光路出發，貫穿內湖科技園區與民權東路六段，繞過大湖公園錦帶橋與碧湖公園，沿著文湖線高架一路衝回港墘。'},
 {id:'t_yangde',n:'仰德大道計時',ty:'tt',rib:'仰德大道',s0:40.0,s1:2855,tod:8.5,wx:'clear',cr:7000,d:'從福林路口一路爬到山仔后。沒有對手，只有碼錶。'},
 {id:'t_xingyi',n:'行義路上山計時',ty:'tt',rib:'行義路',s0:20.0,tod:16.2,wx:'clear',cr:7000,d:'從石牌榮總後方一路爬到溫泉區，連續彎接連而來。'},
 {id:'t_pingjing',n:'平菁街下坡計時',ty:'tt',rib:'平菁街',s0:20.0,tod:9.2,wx:'clear',cr:9000,d:'從平等里往下鑽到外雙溪，2.7 公里、一路髮夾彎。'},
 {id:'t_yangjin',n:'陽金公路計時',ty:'tt',rib:'陽金公路',tod:15.5,wx:'clear',cr:9000,d:'6.2 公里，從箭竹草原到太平洋。'},
 {id:'t_beiyi',n:'北宜公路全線計時',ty:'tt',rib:'北宜公路',s1:15867,tod:14.8,wx:'cloudy',cr:14000,d:'新店到頭城管制口，15.9 公里。前段茶園快彎，後段九彎十八拐。'},
 {id:'t_beiyiup',n:'九彎十八拐上坡計時',ty:'tt',rib:'北宜公路',s0:7763,s1:15867,rev:1,tod:5.9,wx:'clear',cr:10000,d:'從頭城管制口起跑，往上爬完九彎十八拐，每個髮夾出彎都在考馬力。'},
];
// 測速、區間、甩尾；市區測速點用 on 指定路名，附近找不到那條路會報錯，不會改掛到別條路上
const STN=[
 {id:'c1',ty:'cam',n:'市民高架下 測速',on:'市民大道',x:344.2,z:58.4,st:[90,130,170]},{id:'c2',ty:'cam',n:'基隆路 測速',on:'基隆路',x:540.8,z:998.3,st:[95,135,175]},{id:'c3',ty:'cam',n:'仁愛圓環東 測速',on:'仁愛路',x:485.1,z:445.3,st:[90,125,165]},{id:'c4',ty:'cam',n:'環河路 測速',on:'環河北路',x:-2548.6,z:-1640,st:[110,150,190]},{id:'c5',ty:'cam',n:'濱江街 測速',on:'濱江街',x:484.2,z:-2031.7,st:[110,150,195]},{id:'c6',ty:'cam',n:'自強隧道 測速',on:'自強隧道',x:173.6,z:-3156.7,st:[110,150,190]},{id:'c11',ty:'cam',n:'民權大橋 測速',on:'民權大橋',x:1322.6,z:-1495.6,st:[110,150,195]},{id:'c7',ty:'cam',n:'國道1號 測速',rib:'國道1號',s:8433,st:[160,210,260]},{id:'c8',ty:'cam',n:'建國高架 測速',rib:'建國高架道路',s:1498,st:[140,190,235]},{id:'c9',ty:'cam',n:'金山海岸 測速',rib:'陽金公路',s:5708,st:[120,160,205]},{id:'c10',ty:'cam',n:'蘭陽平原 測速',rib:'北宜公路',s:16599,st:[130,170,215]},
 {id:'z1',ty:'zone',n:'北宜 區間測速',rib:'北宜公路',s:2650,s1:3498,st:[75,95,115]},{id:'z2',ty:'zone',n:'市民高架 區間測速',rib:'市民高架道路',s:1442,s1:3515,st:[130,175,220]},{id:'z3',ty:'zone',n:'自強隧道 區間測速',rib:'自強隧道',s:20.0,s1:412,st:[90,130,170]},
 {id:'d1',ty:'drift',n:'九彎十八拐 甩尾區',rib:'北宜公路',s:8571,s1:10571,st:[6000,14000,26000]},{id:'d2',ty:'drift',n:'小油坑 甩尾區',rib:'陽金公路',s:1147,s1:1952,st:[4000,10000,18000]},{id:'d3',ty:'drift',n:'仰德大道 甩尾區',rib:'仰德大道',s:203,s1:1002,st:[4000,10000,18000]},{id:'d6',ty:'drift',n:'平菁街 甩尾區',rib:'平菁街',s:1677,s1:2474,st:[4000,10000,18000]},{id:'d5',ty:'drift',n:'陽金下坡 甩尾區',rib:'陽金公路',s:3604,s1:4607,st:[5000,12000,22000]}];
const ribOf=n=>WD.rib.filter(r=>r.n===n).sort((a,b)=>b.s.at(-1)-a.s.at(-1))[0];
function mkRoute(d){if(d.rib){const r=ribOf(d.rib);const e=NAV.E.find(q=>q.n===d.rib&&q.t===r.t);const s0=d.s0||6,s1=d.s1||(r.loop?r.s.at(-1):r.s.at(-1)-(d.rib==='陽金公路'||d.rib==='北宜公路'?26:8));const P=[];const lp=r.loop&&d.laps;for(let s=lp?0:s0;s<(lp?r.s.at(-1)-4:s1);s+=8){const q=ribAt(r,s);P.push({x:q.x,y:q.y,z:q.z,e})}if(d.rev)P.reverse();return new Route(P,{loop:lp,sm:r.t==='M'?2:3,center:.5})}
  return Route.via(d.via,{loop:d.loop||d.laps>1,flt:d.fast?FAST:MAIN,sm:7})}
const EV={list:EVS,cur:null,near:null,mk:[],stn:[],diff:store.get('diff',1),route:null,
  DIFF:[['新手',.80,.75],['熟手',.89,1],['高手',.965,1.3],['山道王',1.03,1.7]],
  init(){{const k=a=>{for(let i=a.length;i--;){const d=a[i];if(!d.rib&&!(d.via?NAV.nearest(d.via[0][0],d.via[0][1],null,d.fast?FAST:MAIN,300):NAV.nearest(d.x,d.z,null,e=>'ABCDT'.includes(e.t),200)))a.splice(i,1)}};k(EVS);k(STN)}for(const d of EVS){let p;if(d.rib){const r=ribOf(d.rib);const q=ribAt(r,d.rev?(d.s1||r.s.at(-1)-60):(d.s0||30));p=q}else{const n=NAV.nearest(d.via[0][0],d.via[0][1],d.via[0][2]??null,d.fast?FAST:MAIN,300);p={x:n.x,z:n.z,y:n.y}}d.p=p;d.b=FX.beacon(d.ty==='tt'?'#37b7ff':d.duel?'#ff3d5a':'#ffb020',2.2,46);d.b.position.set(p.x,p.y-.5,p.z)}
    for(const s of STN){const o={...s};if(s.rib){const r=ribOf(s.rib);o.a=ribAt(r,s.s);o.r=r;if(s.s1)o.b=ribAt(r,s.s1);o.w=r.w+3}else{const n=(s.on&&(NAV.nearest(s.x,s.z,null,e=>e.n===s.on,200)||PLACE.miss('測速點 '+s.n)))||NAV.nearest(s.x,s.z,null,e=>'ABCDT'.includes(e.t),200);o.a={x:n.x,y:n.y,z:n.z,tx:n.tx,tz:n.tz};o.w=n.e.w+4}o.g=FX.gate(s.ty==='cam'?'#ffd23a':s.ty==='zone'?'#ff8a2a':'#c15bff',.16,3.2);o.g.set(o.a.x,o.a.y,o.a.z,o.a.tx,o.a.tz,o.w-2.4);if(o.b){o.g2=FX.gate('#ffffff',.16,3.2);o.g2.set(o.b.x,o.b.y,o.b.z,o.b.tx,o.b.tz,o.w-2.4)}this.stn.push(o)}
    this.g1=FX.gate('#ffb020',.55,10);this.g2=FX.gate('#ffb020',.4,6);this.g2.mat.uniforms.k.value=.35},
  // 自由漫遊：偵測附近賽事與測速
  step(dt){const c=GAME.car;if(this.cur){this.run(dt);return}let nr=null;for(const d of EVS){const q=Math.hypot(c.p.x-d.p.x,c.p.z-d.p.z);d.b.visible=q<900;d.b.mat;d.b.material.uniforms.k.value=clamp(q/40,.12,1)*.55;if(q<17&&Math.abs(c.p.y-d.p.y)<5)nr=d}if(nr!==this.near){this.near=nr;HUD.prompt(nr?`<b>${nr.n}</b>${nr.ty==='tt'?'計時賽':nr.duel?'一對一':'競速'}`:null,nr?'Enter':null)}this.stunts(dt)},
  drift(p){if(this.zone?.ty==='drift')this.zone.v+=p},
  stunts(dt){const c=GAME.car,x=c.p.x,z=c.p.z,L=this._l||{x,z};for(const o of this.stn){const a=o.a,dx=x-a.x,dz=z-a.z;const near=dx*dx+dz*dz<900;o.g.visible=dx*dx+dz*dz<250000;if(o.g2){const q=o.b;o.g2.visible=(x-q.x)**2+(z-q.z)**2<250000}
      const hit=(q)=>{const u=(x-q.x)*q.tx+(z-q.z)*q.tz,v=(L.x-q.x)*q.tx+(L.z-q.z)*q.tz,l=Math.abs((x-q.x)*-q.tz+(z-q.z)*q.tx);return u*v<=0&&u!==v&&l<o.w&&Math.abs(c.p.y-q.y)<4.5};
      if(near&&hit(a)){if(o.ty==='cam'){const k=c.spd*3.6;if(k>30&&!(o.cd>U.uTime.value)){o.cd=U.uTime.value+6;U.uFlash.value=.8;WX.fl=.7;AUD.ui('cam');this.score(o,k,'km/h')}}else if(!this.zone&&c.v.x*a.tx+c.v.z*a.tz>3)this.zone={o,ty:o.ty,t:0,v:0,s:0,e:o.b};else if(this.zone?.o===o&&this.zone.t>1.5){this.zone=null;HUD.zone(null)}}
      if(this.zone?.o===o){const Z=this.zone;Z.t+=dt;Z.s+=c.spd*dt;if(hit(o.b)){this.zone=null;HUD.zone(null);if(o.ty==='zone')this.score(o,(o.s1-o.s)/Z.t*3.6,'km/h 平均');else this.score(o,Z.v,'分')}else if(Z.t>240||Math.hypot(x-a.x,z-a.z)>(o.s1-o.s)*1.15+60){this.zone=null;HUD.zone(null)}else HUD.zone(o,o.ty==='zone'?Z.s/Math.max(Z.t,.1)*3.6:Z.v)}}this._l={x,z}},
  score(o,v,u){const d=PRO.d,st=o.st.filter(k=>v>=k).length,old=d.stars[o.id]||0,b=d.best[o.id]||0;const nb=v>b;if(nb)d.best[o.id]=Math.round(v*10)/10;if(st>old){d.stars[o.id]=st;PRO.addXP((st-old)*700);PRO.addCR((st-old)*2500)}PRO.save();UI.stunt(o,Math.round(v),u,st,nb,o.st[st])},
  stars(){let s=0;for(const o of STN)s+=PRO.d.stars[o.id]||0;for(const e of EVS)s+=PRO.d.med[e.id]||0;return s},starMax(){return(STN.length+EVS.length)*3},
  // ── 開賽
  async start(d,diff){this.diff=diff??this.diff;store.set('diff',this.diff);await UI.fade(1);const r=this.route=d.route??=mkRoute(d);this.cur=d;GAME.ev=this;this.fixT=1;HUD.prompt(null);this.near=null;SK.reset();this.zone=null;HUD.zone(null);this.prev={tod:GAME.tod,wx:WX.tg};GAME.tod=d.tod;WX.set(d.wx,1);
    TRF.block=new Set(r.p.map(p=>p.e.k));{const ex=new Set();for(const p of r.p)for(const nd of[p.e.a,p.e.b])for(const k of NAV.adj[nd])if('EF'.includes(k.e.t))ex.add(k.e.k);for(const k of ex)TRF.block.add(k)}
    const dec=GAME.car.d.mu*(GAME.car.d.brkMul||GAME.car.d.tireSpec?.brk||1.30)*GR*.76;this.dec=dec;
    this.vt=r.speeds(GAME.car.d.mu*.97,GAME.car.d.top/3.6,dec);const n=d.ty==='tt'?0:d.riv;const loop=r.loop;const gi=loop?r.n:Math.min(8+(n+1),r.n-20);this.gi=gi;
    const slot=k=>{const i=gi-2-k*1.7|0;const p=r.at(i);const o=n?(k%2?-1.9:1.35):0;const nx=-p.tz,nz=p.tx;const lat=('AB'.includes(p.e.t)?1.25:'MCTE'.includes(p.e.t)?.88:1)*o;return[p.x+nx*lat,p.y,p.z+nz*lat,Math.atan2(p.tx,p.tz)]};
    // 對手：同級距車
    const pi=n?Math.min(n,d.duel?1:Math.ceil(n*.6)):0;const cls=Object.keys(CARS);const mine=GAME.car.d;const pool=cls.filter(k=>!!CARS[k].bike===!!mine.bike&&!CARS[k].taxi&&Math.abs(CARS[k].pw/CARS[k].mass-mine.pw/mine.mass)<.055&&Math.abs(CARS[k].top-mine.top)<55);if(!pool.length)pool.push(GAME.car.id);const nm=['阿凱','小卉','老柯','Mina','阿德','婷婷','山豬','Leo','阿嬤'];const R=RNG(Date.now()&65535),nmo=R.i(0,8);let q=0;for(let k=0;k<=n;k++){if(k===pi){const s=slot(k);GAME.place(s[0],s[2],s[3],s[1]);continue}const id=R.p(pool);const cd={...CARS[id]};const eq=mine.pw/mine.mass/(cd.pw/cd.mass);cd.pw*=lerp(1,eq,.8);cd.mu=lerp(cd.mu,mine.mu,.8);cd.top=lerp(cd.top,mine.top,.8);if(mine.tireSpec)cd.tireSpec=mine.tireSpec;const car=new Car(cd,{ai:1});car.id=id;const view=new CarView(id,{col:R.p(PAINTS),cube:false,plate:{s:randPlate(plateType(CARS[id]),R),ty:plateType(CARS[id])},pw:512});view.near=14;const s=slot(k);car.place(s[0],s[1],s[2],s[3]);car.pp=car.p.clone();car.pq=car.q.clone();const drv=new Driver(car,r,{skill:this.DIFF[this.diff][1]*(1-.018*q),off:(R()-.5)*1.2});drv.prog=0;drv.i0=gi-2-k*1.7|0;GAME.riv.push({car,view,drv,n:nm[(q*2+nmo)%nm.length]});q++}
    // 檢查點
    const step=56;this.cps=[];const lapN=r.n;const tot=loop?d.laps*r.n:r.n-3;const base=loop?r.n:0;if(loop){for(let L=0;L<d.laps;L++){const m=Math.max(3,Math.round(lapN/step));for(let j=1;j<=m;j++)this.cps.push(base+L*lapN+Math.round(j*lapN/m))}}else{for(let i=gi+step;i<tot-step*.6;i+=step)this.cps.push(i);this.cps.push(tot)}
    this.ci=0;this.idx=gi-2-pi*1.7|0;this.prog=this.idx;this.t=0;this.lapT=0;this.lap=1;this.laps=[];this.go=0;this.cd=3.99;this.fin=0;this.miss=0;GAME.lock=1;this.noRew=0;GAME.st={};this.totI=this.cps.at(-1);this.gates();CAM.init=0;HUD.race(1);GAME.state='play';GAME.paused=0;UI.close();updateSky(true);stepShadowMap(true);await UI.fade(0)},
  gates(){const r=this.route,a=this.cps[this.ci],b=this.cps[this.ci+1];const set=(g,i,fin)=>{if(i==null){g.visible=false;return}const p=r.at(i);const w=Math.max(p.e.w,4.6)+.6;const cx=NAV.nearest(p.x,p.z,p.y,e=>e===p.e,30);const q=cx||p;g.set(q.x,p.y-.3,q.z,p.tx,p.tz,w);g.mat.uniforms.c.value.set(fin?'#ffffff':'#ffb020')};set(this.g1,a,this.ci===this.cps.length-1);set(this.g2,b,this.ci+1===this.cps.length-1)},
  snap(){return[this.ci,this.idx,this.prog,this.t,this.lap,this.lapT]},restore(s){const t=this.t;[this.ci,this.idx,this.prog,,this.lap,this.lapT]=s;this.gates()},
  medal(d,t){const g=this.gold(d);return t<=g?3:t<=g*1.10?2:t<=g*1.25?1:0},gold(d){if(d._g)return d._g;const r=d.route??=mkRoute(d);const v=r.speeds(1.16*.93*.80,72);let t=2.2;for(let i=1;i<r.n;i++)t+=5/Math.max(3,v[i]);return d._g=t*1.12},
  run(dt){const d=this.cur,r=this.route,c=GAME.car;if(this.cd>-1){const k=Math.ceil(this.cd-1);this.cd-=dt;const m=Math.ceil(this.cd-1);if(m!==k&&this.cd>0){HUD.count(m>0?m:'衝');AUD.ui(m>0?'cd':'go');if(m<=0){GAME.lock=0;this.go=1}}if(this.cd<0)HUD.count('')}
    const n=r.near(c.p.x,c.p.z,r.loop?((this.idx%r.n)+r.n)%r.n:this.idx,34);let di=n.i-(r.loop?((this.idx%r.n)+r.n)%r.n:this.idx);if(r.loop){if(di<-r.n/2)di+=r.n;if(di>r.n/2)di-=r.n}if(n.d<60){this.idx+=di;this.prog=this.idx}
    if(this.go&&!this.fin){this.t+=dt;this.lapT+=dt}
    // 對手
    const base=this.DIFF[this.diff][1];for(const q of GAME.riv){const pg=q.drv.i0+q.drv.prog;q.pg=pg;const gap=(pg-this.prog)*5;q.drv.rb=clamp(1-gap*.00055,.90,1.09);if(!q.fin&&pg>=this.totI){q.fin=this.t;this.order=(this.order||0)}if(q.fin)q.drv.rb=.45}
    this.pos=1+GAME.riv.filter(q=>q.fin?(!this.fin||q.fin<this.fin):q.pg>this.prog).length;
    if(!this.fin){const tg=this.cps[this.ci],p=r.at(tg);const pass=this.idx>=tg-1&&Math.hypot(c.p.x-p.x,c.p.z-p.z)<Math.max(p.e.w,5)+16;if(pass){this.ci++;this.miss=0;AUD.ui('cp');if(r.loop&&tg%r.n===0&&this.ci<this.cps.length){this.laps.push(this.lapT);HUD.lap(this.lapT);this.lapT=0;this.lap++}if(this.ci>=this.cps.length){this.finish();return}this.gates()}else if(this.idx>tg+5||n.d>40){this.miss+=dt;if(this.miss>.6)HUD.warn(n.d>40?'偏離路線　按 R 倒帶':'漏掉檢查點　按 R 倒帶');if(this.miss>7){this.miss=0;const q=r.at(this.ci?this.cps[this.ci-1]:this.gi-2);this.idx=this.ci?this.cps[this.ci-1]:this.gi-2;GAME.place(q.x,q.z,Math.atan2(q.tx,q.tz),q.y);this.gates()}}else this.miss=0;
      const wrong=c.spd>6&&(()=>{const q=r.at(this.idx);return c.v.x*q.tx+c.v.z*q.tz<-4})();this.wr=wrong?(this.wr||0)+dt:0;if(this.wr>1.2)HUD.warn('逆向行駛')
      FX.drawLine(r,r.loop?((this.idx%r.n)+r.n)%r.n:this.idx,c.spd,this.vt,this.dec)}HUD.raceStep(this)},
  finish(){const d=this.cur,D=PRO.d;this.fin=this.t;FX.line.visible=false;this.g1.visible=this.g2.visible=false;const pos=this.pos;const best=D.best[d.id];const rec=!best||this.t<best;if(rec)D.best[d.id]=this.t;const med=d.ty==='tt'?this.medal(d,this.t):pos===1?3:pos===2?2:pos===3?1:0;const old=D.med[d.id]||0;const k=(this.DIFF[this.diff][2])*(d.ty==='tt'?1:1);const cr=Math.round(d.cr*[.25,.45,.7,1][med]*(d.ty==='tt'?1:k)/100)*100;const xp=Math.round((600+med*450)*(d.ty==='tt'?1:k));if(med>old)D.med[d.id]=med;if(d.ty!=='tt'&&pos===1)D.wins++;PRO.addCR(cr);PRO.addXP(xp);AUD.ui(med===3?'win':'fin');rumble(.7,.7,400);
    // 完賽後由 AI 接手、慢動作運鏡
    GAME.auto=1;this.apd=new Driver(GAME.car,this.route,{skill:.7});this.apd.rb=.6;const c=GAME.car;const s=Math.random()<.5?1:-1;CAM.kind='orbit';CAM.orb={a:Math.atan2(c.f.x,c.f.z)+.75*s,e:.10,d:6.8,auto:.22*s,sx:0,fov:46};GAME.ts=.45;
    setTimeout(()=>{GAME.ts=1;UI.results({d,pos,t:this.fin,best,rec,med,cr,xp,n:GAME.riv.length+1,laps:[...this.laps,...(this.route.loop?[this.lapT]:[])],riv:GAME.riv.map(q=>({n:q.n,car:CARS[q.car.id].displayName,t:q.fin||this.fin+Math.max(.8,(this.totI-q.pg)*5/Math.max(24,q.car.spd))}))})},1700)},
  async quit(free=1){await UI.fade(1);const d=this.cur;for(const q of GAME.riv)q.view.dispose();GAME.riv.length=0;TRF.block=null;this.cur=null;GAME.ev=null;GAME.lock=0;GAME.auto=0;GAME.ts=1;this.apd=null;this.g1.visible=this.g2.visible=false;FX.line.visible=false;CAM.kind='drive';CAM.init=0;HUD.race(0);HUD.warn('');HUD.count('');if(SET.tod!=='auto')GAME.tod=+SET.tod;else if(this.prev)GAME.tod=this.prev.tod;if(this.prev)WX.set(SET.wx==='auto'?this.prev.wx:SET.wx,1);if(free)GAME.reset();updateSky(true);stepShadowMap(true);await UI.fade(0)},
  async again(){const d=this.cur;await this.quit(0);await this.start(d,this.diff)}};
// ───────── 天燈收集 ─────────
const LAN={a:[],fly:[],N:36,
  init(){const R=RNG(77);const es=NAV.E.filter(e=>'ABCDEMTH'.includes(e.t)&&e.L>25);const P=this.a;const add=(x,y,z)=>{if(P.every(q=>Math.hypot(q.x-x,q.z-z)>330)){P.push({x,y:y+1.7,z,i:P.length});return 1}};for(const[r,l]of[['陽金公路',[901,2048,3052,4102,5304]],['北宜公路',[703,1898,3298,4700,6099,7399,8299,9299]],['仰德大道',[700,1901]],['平菁街',[885,1983]],['行義路',[748]],['菁山路',[701]],['國道1號',[8961]],['市民高架道路',[2548]]])for(const s of ribOf(r)?l:[]){const b=ribOf(r),q=ribAt(b,s);add(q.x-q.tz*2.2,q.y,q.z+q.tx*2.2)}let g=0;while(P.length<this.N&&g++<4000){const e=es[R()*es.length|0];if('MHT'.includes(e.t))continue;const q=NAV.at(e,e.L*(.3+R()*.4),{});add(q.x-q.tz*(e.t==='E'?0:laneOff(e,0)),q.y,q.z+q.tx*(e.t==='E'?0:laneOff(e,0)))}
    P.forEach((p,i)=>p.i=i);for(const i of PRO.d.lan)if(P[i])P[i].got=1;
    // 天燈模型：紙罩（分面曲線）＋竹圈＋火焰
    const pts=[];for(let i=0;i<=14;i++){const t=i/14;pts.push(new T.Vector2((.34+.30*Math.sin(Math.pow(t,.8)*PI*.72))*(t>.93?Math.sqrt(Math.max(0,1-((t-.93)/.07)**2))*.98+.02:1),t*1.5))}const g1=new T.LatheGeometry(pts,28);const m=this.m=new T.InstancedMesh(g1,patch(new T.MeshStandardMaterial({color:'#ffb35c',roughness:.9,side:T.DoubleSide}),{key:'lan',vp:'varying vec3 vq;',vb:'vq=position;',fp:'varying vec3 vq;',map:'float rb=smoothstep(.06,.0,abs(fract(atan(vq.z,vq.x)*.6366)-.5)-.44);diffuseColor.rgb=mix(vec3(.95,.55,.22),vec3(.9,.2,.08),step(vq.y,.14))*mix(1.,.72,rb);',emi:'totalEmissiveRadiance+=vec3(1.,.42,.10)*(2.6*exp(-vq.y*1.5)+.55)*mix(.7,1.4,uNight);'}),64);m.count=0;m.frustumCulled=false;m.userData.noH=1;GL.scene.add(m)},
  step(){},
  draw(cam){let n=0;const t=U.uTime.value,c=GAME.car;this.vis=[];for(const p of this.a){if(p.got)continue;const d=Math.hypot(p.x-cam.x,p.z-cam.z);if(d>420)continue;const y=p.y+Math.sin(t*1.4+p.i)*.12-.5;_te.set(0,t*.4+p.i,0);_tm.makeRotationFromEuler(_te);_tm.setPosition(p.x,y,p.z);this.m.setMatrixAt(n++,_tm);FX.glow(p.x,y+.5,p.z,2.2,.9,.42,.12);this.vis.push(p);if(GAME.state==='play'&&!GAME.rw&&Math.hypot(p.x-c.p.x,p.z-c.p.z)<2.9&&Math.abs(p.y-1.2-c.p.y)<3)this.get(p)}
    for(let i=this.fly.length-1;i>=0;i--){const f=this.fly[i];f.t+=1/60;if(f.t>26){this.fly.splice(i,1);continue}const y=f.y+f.t*2.6+f.t*f.t*.05;const x=f.x+Math.sin(f.t*.5+f.k)*1.5+f.t*.8,z=f.z+Math.cos(f.t*.43+f.k)*1.2;_te.set(.05*Math.sin(f.t),f.t*.3,0);_tm.makeRotationFromEuler(_te);_tm.setPosition(x,y,z);if(n<64)this.m.setMatrixAt(n++,_tm);FX.glow(x,y+.5,z,2.6,1.1,.5,.14)}
    this.m.count=n;this.m.visible=n>0;this.m.instanceMatrix.needsUpdate=true},
  lights(add){for(const p of this.vis||[])if(Math.hypot(p.x-GAME.car.p.x,p.z-GAME.car.p.z)<230)add(p.x,p.z,7,7,3.2,1.5,.45,9)},
  get(p){p.got=1;PRO.d.lan.push(p.i);const k=PRO.d.lan.length;PRO.addXP(400);PRO.addCR(1200+(k%12===0?15000:0));UI.sign(`天燈 ${k}/${this.a.length}`,k===this.a.length?'全數升空。整座盆地都看得到。':k%12===0?'集滿一輪　+16,200':'放飛　+1,200',2);AUD.ui('lan');for(let i=0;i<(k%12===0?14:1);i++)this.fly.push({x:p.x+(Math.random()-.5)*i*3,y:p.y-Math.random()*i*.5,z:p.z+(Math.random()-.5)*i*3,t:0,k:Math.random()*6})}};
