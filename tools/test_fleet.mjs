// Run from the project root with Node 22+. Uses the game's bundled Three.js and GLB decoder.
// No browser or external packages required. Canvas drawing is stubbed.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {endSpecs} from './ends.mjs';

const read=path=>readFileSync(path,'utf8');
for(const page of ['index.dev.html','index.src.html','dev_cars.html']){
  const scripts=[...read(page).matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)];
  const src=scripts.map(([,path,inline])=>path?read(path):inline).join('\n;');
  new vm.Script(src,{filename:page});
  assert(src.indexOf('const FLEET')>=0&&src.indexOf('const FLEET')<src.indexOf('const CARS'));
}
const noop=()=>{};
const gradient=()=>({addColorStop:noop});
const ctx=new Proxy({createRadialGradient:gradient,createLinearGradient:gradient},{get:(o,k)=>o[k]||noop});
Object.assign(globalThis,{
  Path2D:class{},window:globalThis,self:globalThis,location:{search:''},
  document:{getElementById:()=>null,createElement:()=>({getContext:()=>ctx})},
  createImageBitmap:async()=>({width:1,height:1})
});
Object.defineProperty(globalThis,'localStorage',{value:{getItem:noop,setItem:noop}});
const nativeFetch=fetch;
globalThis.fetch=async path=>String(path).startsWith('blob:')?nativeFetch(path):new Response(readFileSync(path));
for(const name of ['vendor','core','tex','gfx','woods','world','fleet','cars','physics','traffic','crash','game','hud','main'])
  vm.runInThisContext(read('src/'+name+'.js'),{filename:name+'.js'});

GL.scene=new T.Scene();GL.aniso=4;
// Only the player's paint samples the rolling reflection capture. A draw
// inside that capture must never bind its own framebuffer as a texture.
GL.cube={texture:new T.CubeTexture()};
GL.cubeReady={value:0};
buildBlob();
await loadTraffic();
function checkFinish(m){
  assert(m.isMeshPhysicalMaterial&&m.clearcoat>0);
  const shader={...T.ShaderLib.physical,uniforms:{}};
  m.onBeforeCompile(shader);
  const f=shader.fragmentShader;
  assert(f.includes(CAR_FINISH)&&f.includes(CAR_ENV));
  assert(f.indexOf(CAR_FINISH)<f.indexOf('#include <lights_fragment_begin>'));
  assert(f.indexOf(CAR_ENV)<f.indexOf('#include <lights_fragment_end>'));
  assert.equal(shader.uniforms.uWet,U.uWet);
  assert(f.includes('cabinTint()')&&shader.vertexShader.includes('vCabRay=position-'));
  if(m.userData.u.uWM){
    assert(shader.vertexShader.includes('uWM[8]')&&shader.vertexShader.includes(CAR_MOVE));
    assert.equal(shader.uniforms.uWM,m.userData.u.uWM);
  }else{
    assert(shader.vertexShader.includes('modelMatrix*instanceMatrix'));
    assert(shader.vertexShader.includes('aH.z<0.'));
  }
}
// 從遊戲解碼後的網格量測。玩家車用輪心座標，車流用整車座標。
// 正側照以輪心對齊縱向位置，地面至車頂依各車設定高度換算。每 20 公分一站，從後方 1.4 m 至前方 1.4 m。
// 數值是照片投影估計值（mm），M3 天線處取前後各 10 公分處車頂高度的平均值。
// https://www.porschedrive.jp/car/19511
// https://www.cars.com/research/mercedes_benz-glc_300-2023/
// https://www.copilotsearch.com/overview/2021-bmw-m3/
const roofHeights={
  carrera:[1012,1079,1147,1202,1251,1282,1300,1300,1282,1208,1110,1006,932,914,889],
  glc:[1599,1615,1626,1631,1631,1626,1615,1594,1546,1446,1319,1181,1154,1144,1128],
  m3:[1250,1331,1393,1422,1433,1438,1428,1411,1374,1277,1164,1045,997,980,964]
};
// 以同代車型的正側照作為比例參考，市場、輪圈與等級可能和遊戲不同。
const sidePhotos={
  // https://www.motortrend.com/cars/bmw/x1/2023/
  x1:[1590,1611,1626,1637,1642,1642,1637,1626,1580,1486,1356,1232,1138,1128,1107],
  // https://www.motortrend.com/cars/bmw/x3/2023/
  x3:[1618,1631,1650,1669,1676,1676,1670,1650,1580,1464,1335,1194,1162,1150,1124],
  // https://www.capitalone.com/cars/used-2020-toyota-corolla/silver-in-miami-fl
  altis:[1266,1324,1371,1413,1429,1435,1435,1425,1384,1343,1266,1178,1080,987,971],
  // https://www.motortrend.com/cars/toyota/corolla/2010/
  altis10:[1229,1310,1390,1444,1460,1465,1465,1444,1395,1352,1267,1192,1106,1031,993],
  // https://www.motortrend.com/cars/toyota/corolla/2015/
  altis11:[1276,1357,1409,1425,1440,1456,1460,1452,1420,1388,1296,1211,1107,1028,996],
  // https://www.toyotaoforange.com/vehicle/New/2025/Toyota/Camry/4T1DAACK2SU208471/
  camry:[1297,1360,1397,1422,1440,1445,1438,1411,1371,1319,1242,1145,1029,996,982],
  // https://www.kbb.com/toyota/camry/2013/se-sedan-4d/
  camry7:[1202,1290,1385,1435,1464,1470,1465,1450,1429,1369,1288,1207,1103,1022,984],
  // https://www.ssmotor.com/2019-toyota-camry-le-houston-tx
  camry8:[1335,1381,1392,1427,1439,1445,1440,1429,1406,1355,1253,1157,1043,992,975],
  // https://www.cars.com/research/honda-fit-2016/
  fit3:[1490,1509,1515,1525,1525,1516,1493,1488,1460,1384,1318,1213,1123,1057,962],
  // https://www.motortrend.com/cars/toyota/corolla-cross/2023/
  cross:[1578,1591,1604,1611,1618,1620,1611,1585,1542,1466,1363,1249,1123,1086,1093],
  // https://www.motortrend.com/cars/honda/cr-v/2024/
  crv:[1647,1650,1653,1656,1659,1677,1680,1667,1639,1596,1484,1317,1205,1131,1126],
  // https://www.motortrend.com/cars/honda/cr-v/2014/
  crv4:[1665,1678,1685,1672,1678,1678,1685,1685,1618,1564,1516,1408,1253,1145,1118],
  // https://www.motortrend.com/cars/honda/cr-v/2018/
  crv5:[1618,1645,1646,1666,1680,1668,1663,1639,1602,1565,1490,1390,1257,1182,1158],
  // https://www.motortrend.com/cars/lexus/nx/2023/
  nx:[1573,1618,1641,1653,1660,1655,1645,1618,1569,1481,1393,1294,1206,1152,1147],
  // https://www.motortrend.com/cars/nissan/kicks/2021/
  kicks:[1519,1550,1581,1595,1602,1609,1610,1593,1552,1487,1385,1265,1122,1050,1045],
  // https://www.motortrend.com/cars/tesla/model-3/2024/
  model3:[1291,1346,1389,1413,1431,1430,1424,1405,1361,1299,1206,1126,1020,952,927],
  // https://www.motortrend.com/cars/tesla/model-y/2023/
  modelY:[1490,1535,1573,1611,1624,1618,1611,1586,1541,1465,1363,1248,1159,1037,980],
  // https://www.motortrend.com/cars/mazda/mazda3/2022/
  mazda3:[1354,1385,1417,1433,1434,1435,1413,1384,1347,1303,1198,1101,1019,989,968],
  // https://www.toyotavinlookup.com/rav4/2011/2T3WF4DV1BW067985/
  rav4xa30:[1699,1710,1698,1720,1720,1719,1702,1668,1606,1584,1511,1410,1298,1208,1141],
  // https://www.motortrend.com/cars/toyota/rav4/2016/
  rav4xa40:[1617,1633,1644,1655,1660,1660,1633,1606,1558,1493,1396,1278,1165,1105,1084],
  // https://www.motortrend.com/cars/nissan/versa/2012/
  tiida1:[1485,1518,1524,1526,1533,1535,1532,1524,1500,1442,1328,1199,1075,971,958],
  // https://www.motortrend.com/cars/volkswagen/gti/2024/
  golf:[1428,1453,1467,1475,1478,1476,1457,1427,1381,1345,1239,1116,1043,980,950]
};
function checkProfile(id,geo){
  const targets=roofHeights[id]??sidePhotos[id];
  if(!targets)return;
  const {position:p}=geo.attributes,idx=geo.index.array,top=targets.map(()=>0);
  // 用三角形邊與縱向測站的交點求輪廓，略過中央的鯊魚鰭天線。
  for(let j=0;j<idx.length;j+=3)for(let k=0;k<3;k++){
    let a=idx[j+k],b=idx[j+(k+1)%3];
    if(p.getZ(a)>p.getZ(b))[a,b]=[b,a];
    const z=p.getZ(a),dz=p.getZ(b)-z;
    if(dz<=0||Math.max(p.getY(a),p.getY(b))<.8)continue;
    for(let i=Math.max(0,Math.ceil(z*5)+7);i<top.length&&(i-7)/5<=z+dz;i++){
      const t=((i-7)/5-z)/dz;
      if(Math.abs(p.getX(a)*(1-t)+p.getX(b)*t)<.03)continue;
      top[i]=Math.max(top[i],(p.getY(a)*(1-t)+p.getY(b)*t)*1000);
    }
  }
  const errors=top.map((h,i)=>Math.abs(h-targets[i]));
  const mean=errors.reduce((a,b)=>a+b)/errors.length;
  // 車流模型的玻璃往外移以避免穿入簡化後的車身，遠景保留較寬的容許範圍。
  const limits=roofHeights[id]?[[12,25],[15,32],[24,50]]:[[16,48],[19,52],[26,65]];
  const [avg,peak]=limits[geo===CARLIB[id].hi?0:geo===TRL[id].g[0]?1:2];
  assert(mean<avg&&Math.max(...errors)<peak,id+' 側面輪廓偏差超出範圍，平均 '+mean.toFixed(1)+' mm，最大 '+Math.max(...errors).toFixed(1)+' mm');
}
function checkPassenger(id,d,geo){
  checkProfile(id,geo);
  const {position:p,normal:n,aM:m,aW,aH}=geo.attributes;
  const spec=carSpec(id),widths=[...spec.tireSize.matchAll(/(\d+)\//g)].map(m=>Number(m[1]));
  const wheels=Array.from({length:4},()=>({min:Infinity,max:-Infinity,rim:Infinity,ground:Infinity}));
  const roof=new Map(),panels=new Set();
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=m.getW(i);
    const pivot=aW?aW.getX(i):aH.getZ(i);
    if(pivot&&k===11){
      const wi=aW?pivot-1:(pivot===2?0:2)+Number(x<0),ax=wi>>1;
      const wheel=wheels[wi],[cx,cy,cz]=d.wh[ax];
      const outward=aW?(wi%2?-x:x):Math.abs(x)-cx;
      wheel.min=Math.min(wheel.min,outward);
      wheel.max=Math.max(wheel.max,outward);
      wheel.ground=Math.min(wheel.ground,aW?y+cy:y);
      if(outward>.03)wheel.rim=Math.min(wheel.rim,aW?Math.hypot(y,z):Math.hypot(y-cy,z-cz));
    }
    if(pivot||k!==0)continue;
    if(Math.abs(x)>.42&&Math.abs(z)<.49&&y>d.hy-.13){
      const key=[x,y,z].join(','),normal=new T.Vector3().fromBufferAttribute(n,i).normalize();
      if(roof.has(key))assert(roof.get(key).dot(normal)>Math.cos(Math.PI/12),id+' 車頂接縫法線突變');
      roof.set(key,normal);
    }
    if(aW&&Math.abs(x)>d.hx-.155&&Math.abs(z)<.7&&y>.32&&y<.74)panels.add(i);
  }
  assert(roof.size>0,id+' 找不到車頂');
  for(const [wi,w] of wheels.entries()){
    const ax=wi>>1;
    assert(Math.abs((w.max-w.min)*1000-(widths[ax]??widths[0]))<1,id+' 輪胎寬度 '+wi);
    assert(Math.abs(w.rim-(ax?spec.rimR:spec.rimF)*.0127)<.001,id+' 輪圈半徑 '+wi);
    assert(Math.abs(w.ground)<.001,id+' 輪胎接地 '+wi);
  }
  if(!aW)return;
  assert(n.array instanceof Int16Array&&n.normalized,id+' 近景法線精度');
  assert(panels.size>0,id+' 找不到門板');
  const idx=geo.index.array,v=new T.Vector3(),w=new T.Vector3();
  for(let j=0;j<idx.length;j+=3)for(let k=0;k<3;k++){
    const a=idx[j+k],b=idx[j+(k+1)%3];
    if(panels.has(a)&&panels.has(b))
      assert(v.fromBufferAttribute(p,a).distanceTo(w.fromBufferAttribute(p,b))<.14,id+' 門板三角形過長');
  }
}
function checkBody(id,d,geo){
  if(endSpecs[id==='taxi'?'sienta':id])checkPassenger(id,d,geo);
  const {position,aM,aH,aW}=geo.attributes;
  let clearance=Infinity,panes=0;
  const materials=new Set();
  for(let i=0;i<position.count;i++){
    if(aW?aW.getX(i):aH.getZ(i))continue;
    clearance=Math.min(clearance,position.getY(i));
    materials.add(aM.getW(i));
    if(aM.getW(i)===1&&aM.getX(i)>.5){
      panes++;
      assert(aM.getX(i)<=d.hx&&aM.getY(i)>.5&&aM.getY(i)<d.hy&&Math.abs(aM.getZ(i))<d.hz,id+' cabin dimensions');
    }
  }
  assert.equal(panes>0,geo!==TRL[id].g[1],id+' cabin LOD');
  // Wheel well backings used to extend almost all the way to the road.
  assert(clearance>.11,id+' body clearance '+clearance);
  for(const k of [0,1,4,5])assert(materials.has(k),id+' missing paint, glass or lamps at this LOD');
  if(!geo.boundingBox)geo.computeBoundingBox();
  // Player wheels are stored relative to their own hubs. Check the roof
  // above ground, not the bounding box height including unplaced wheels.
  const {min,max}=geo.boundingBox;
  const length=max.z-min.z;
  assert(Math.abs(length-2*d.hz)<.18,id+' length');
  assert(Math.abs(max.y-d.hy)<(d.taxi?.19:.08),id+' height');
}
function checkLamps(id,d,geo){
  const {position:p,aM:m,aW}=geo.attributes;
  const lights=new Set();
  let sign=false;
  for(let i=0;i<p.count;i++){
    const k=m.getW(i);
    if(k===17)sign=true;
    if(k!==4&&k!==5)continue;
    // Handlebar-mounted lamps use the local front-wheel pivot.
    const pivot=aW&&CARLIB[id].C[(aW.getX(i)-1)%4];
    const end=p.getZ(i)+(pivot?.z??0)>0?'front':'rear';
    if(k===4)assert.equal(end,'front',id+' headlight');
    if(k===5)assert.equal(end,'rear',id+' tail light');
    lights.add(k+'/'+(d.bike?'center':Math.sign(p.getX(i))));
  }
  if(d.taxi||d.body==='bus'||d.body==='coach')assert(sign,id+' missing illuminated sign');
  for(const side of d.bike?['center']:[-1,1]){
    for(const k of [4,5])assert(lights.has(k+'/'+side),id+' missing light '+k+'/'+side);
  }
}
// 光暈錨點須位於發光面上。機車左右共用中央光暈，X 固定為零。
function checkLightSource(id,d,geo,lamp){
  const {position:p,aM:m}=geo.attributes,idx=geo.index.array;
  const tri=new T.Triangle(),hit=V3();
  for(const k of [4,5]){
    const source=V3(...(k===4?lamp.h:lamp.t));
    let gap=Infinity,mainGap=Infinity;
    for(let i=0;i<idx.length;i+=3){
      const j=idx[i];
      if(m.getW(j)!==k)continue;
      if(k===4){
        assert([4,5,6,7,14,15,16].includes(m.getZ(j)),id+' 缺少簡化透鏡類型');
        assert(m.getX(j)>=-.001&&m.getX(j)<=1.001&&m.getY(j)>=-.001&&m.getY(j)<=1.001,id+' 透鏡座標');
      }
      tri.setFromAttributeAndIndices(p,j,idx[i+1],idx[i+2]);
      tri.closestPointToPoint(source,hit);
      const distance=source.distanceTo(hit);
      gap=Math.min(gap,distance);
      if(m.getZ(j)>10)mainGap=Math.min(mainGap,distance);
    }
    if(!d.bike)assert(gap<.001,id+' 光暈落在燈組之外');
    if(k===4&&!d.bike)assert(mainGap<.001,id+' 頭燈光暈偏離主燈');
  }
}
// 從車頭正前方與斜前方確認主燈沒有被燈座、鍍鉻框或保桿遮住。
function checkBeam(id,geo,point){
  const ray=new T.Raycaster(),mesh=new T.Mesh(geo,new T.MeshBasicMaterial());
  const target=V3(...point);
  for(const x of [0,1.4]){
    const origin=V3(x,1.45,point[2]+3.2);
    ray.set(origin,target.clone().sub(origin).normalize());
    const hit=ray.intersectObject(mesh,false)[0];
    assert(hit&&geo.attributes.aM.getW(hit.face.a)===4,id+' 車流主燈遭遮擋 '+x);
  }
  mesh.material.dispose();
}

// 模擬上下坡與車身傾斜，驗證光暈沿用實際車隊網格的旋轉方向。
{
  const save={fx:globalThis.FX,traffic:TRF.a,night:U.uNight.value,wet:U.uWet.value};
  const lights=[];
  globalThis.FX={glow:(x,y,z)=>lights.push(V3(x,y,z))};
  const a={k:'golf',D:FLEET.golf,dist:8,fx:0,fz:1,x:3,y:2,z:6,yaw:0,lean:.09,gr:.12,br:0};
  TRF.a=[a];
  U.uNight.value=0;U.uWet.value=.55;
  trafficGlow(V3(3,4,14));
  assert.equal(lights.length,0,'關燈時沒有光暈');
  U.uNight.value=1;
  for(const side of [1,-1]){
    lights.length=0;
    trafficGlow(V3(3,4,6+side*8));
    assert.equal(lights.length,2);
    const lamp=TRL.golf.lamp[side>0?'h':'t'];
    const pose=new T.Euler(-Math.atan(a.gr),a.yaw,a.lean,'YXZ');
    for(const sign of [-1,1]){
      const expected=V3(lamp[0]*sign,lamp[1],lamp[2]).applyEuler(pose).add(V3(a.x,a.y,a.z));
      assert(lights.some(v=>v.distanceTo(expected)<.025),'坡道光暈偏離車燈');
    }
  }
  TRF.a=save.traffic;U.uNight.value=save.night;U.uWet.value=save.wet;
  if(save.fx===undefined)delete globalThis.FX;else globalThis.FX=save.fx;
}
// The grille and badge are separate from the plate. Check actual packed
// geometry with the same front-face culling as the player's car.
function checkStar(id,model,ray){
  const {aM:m,position:p}=model.geometry.attributes;
  const grille=new T.Box3(),badge=new T.Box3(),plate=new T.Box3(),v=new T.Vector3();
  for(let i=0;i<p.count;i++){
    const k=m.getW(i);
    if(p.getZ(i)<1.8)continue;
    if(k===28&&p.getY(i)>(id==='glc'?.60:.47))grille.expandByPoint(v.fromBufferAttribute(p,i));
    if(k===16&&m.getZ(i)<0)plate.expandByPoint(v.fromBufferAttribute(p,i));
    if(k===2&&Math.abs(p.getX(i))<.12&&p.getY(i)<.81&&p.getY(i)>.44)
      badge.expandByPoint(v.fromBufferAttribute(p,i));
  }
  const glc=id==='glc',y=glc?.775:.600,r=glc?.098:.082;
  assert(grille.getSize(v).x>(glc?1.10:.98),id+' grille span');
  assert(!plate.isEmpty()&&plate.max.y<grille.min.y,id+' plate overlaps grille');
  assert(badge.getSize(v).x>r*1.8,id+' chrome rim');
  const probe=(a,t)=>{
    ray.set(v.set(r*t*Math.sin(a),y+r*t*Math.cos(a),4),new T.Vector3(0,0,-1));
    const hit=ray.intersectObject(model,false)[0];
    assert(hit,id+' missing emblem');
    return m.getW(hit.face.a);
  };
  for(let i=0;i<3;i++){
    const a=i*2*Math.PI/3;
    assert([2,9].includes(probe(a+.024,.67)),id+' missing spoke');
    assert.equal(probe(a+Math.PI/3,.63),3,id+' star backing');
  }
}
const frontProjectors={cayenne:4,livina:1,x1:2,x3:2,rs6:3,m2:1,macan:1,fit:1,fit2:1,fit3:1,golf:2,sienta:2,altis:3,modelYJuniper:3,modelY:3,camry:2,wish:2,jspace:2,crv:3,hrv:5,nx:3,cross:3,kicks:2,yarisCross:3,camry7:2,camry8:2,mazda3:1,rav4:3,rav4xa30:2,rav4xa40:1,altis10:2,altis11:2,c300:3,crv4:1,crv5:3,glc:3,focus:3,m3:2,focus3:2,gr:3,tiida:1,tiida1:1,carrera:1,model3:3,yaris150:3,yaris90:2};
function checkPlayerDetail(id,d,lib){
  const {position:p,normal:n,aM:m,aW}=lib.hi.attributes;
  const glass=[new T.Box3(),new T.Box3()],v=new T.Vector3();
  const optics=[[],[]],reflectors=[0,0];
  const sideGaps=[new Set(),new Set()],pockets=[[],[]];
  const lenses=[0,0],joints=[new Set(),new Set()];
  for(let i=0;i<p.count;i++){
    const k=m.getW(i),s=Number(p.getX(i)>0);
    if(k===20){
      assert.equal(aW.getX(i),0,id+' fixed mirror');
      assert(p.getZ(i)>.15&&p.getY(i)>.72,id+' mirror position');
      glass[s].expandByPoint(v.fromBufferAttribute(p,i));
    }
    if(k===4&&m.getZ(i)>.5){
      assert(p.getZ(i)>d.hz-.81&&aW.getX(i)===0,id+' headlamp placement');
      assert([1,2,3].includes(m.getZ(i)),id+' optical material');
      const r=Math.hypot(m.getX(i)-.5,m.getY(i)-.5);
      assert(r<=.501,id+' lens projection');
      if(r<.05)optics[s].push(i);
    }
    if(k===26){
      assert([12,16,20].includes(m.getZ(i)),id+' 反射碗類型');
      reflectors[s]++;
    }
    if(k===21&&p.getZ(i)<-d.hz+.6)lenses[s]++;
    if(k===30){
      assert.equal(aW.getX(i),0,id+' fixed handle');
      assert(m.getX(i)>=0&&m.getX(i)<=1&&Math.abs(m.getY(i))<=1,id+' pocket shading');
      if(m.getX(i)===0)pockets[s].push(p.getZ(i));
    }
    if(k===24&&m.getY(i)===1){
      assert.equal(aW.getX(i),0,id+' fixed door panel');
      assert(Math.abs(p.getX(i))>.65,id+' door on side');
      sideGaps[s].add(Math.round(m.getX(i)*4));
    }else if(k===24&&p.getZ(i)>0){
      assert((id==='glc'||id==='c300'||frontProjectors[id])&&p.getZ(i)>1&&p.getY(i)>({modelY:.59,model3:.58,carrera:.50}[id]??.64),id+' hood joint');
    }else if(k===24){
      assert(p.getZ(i)<-d.hz+.95,id+' rear panel joint');
      joints[s].add(Math.round(m.getX(i)*4));
    }
  }
  const model=new T.Mesh(lib.hi,new T.MeshBasicMaterial());
  const ray=new T.Raycaster();
  for(const side of [0,1]){
    const size=glass[side].getSize(v);
    assert(size.x>.135&&size.y>.078&&size.z>.01,id+' curved mirror glass');
    assert(optics[side].length&&reflectors[side]>=30,id+' missing headlamp lens or bowl');
    for(const t of [0,2,4])assert(sideGaps[side].has(t),id+' door gap coordinate '+t);
    if(d.profile){
      // One centre per pull, allowing for duplicated UVs at a fan centre.
      const centres=pockets[side].sort((a,b)=>a-b).filter((z,i,a)=>!i||z-a[i-1]>.01);
      assert.equal(centres.length,id==='m2'||id==='gr'||id==='hrv'?1:2,id+' door pulls');
      if(centres.length===2)assert(centres[1]-centres[0]>.6,id+' overlapping handles');
    }
    assert(lenses[side]>7,id+' rear lens');
    // Probe both lights from a standing observer in front of the car.
    // A luminous mesh behind a bumper or a reversed lens fails this test.
    const observer=new T.Vector3(0,1.55,d.hz+3);
    const visible=new Set();
    const required=frontProjectors[id]||1;
    for(const i of optics[side]){
      const x=Math.round(p.getX(i)*1000);
      if(visible.has(x))continue;
      ray.set(observer,v.fromBufferAttribute(p,i).sub(observer).normalize());
      const hit=ray.intersectObject(model,false)[0];
      if(hit&&m.getW(hit.face.a)===4&&hit.point.distanceTo(v.fromBufferAttribute(p,i))<.01)
        visible.add(x);
      if(visible.size===required)break;
    }
    assert(visible.size===required,id+' obscured headlamp '+side+' visible centres '+visible.size);
    // The shader needs both edges and the centre of each gap after GLB packing.
    if(d.profile||d.series==='modelY'||id==='model3'){
      for(const t of [0,2,4])assert(joints[side].has(t),id+' panel joint coordinate '+t);
    }
  }
  if(id==='glc'||id==='c300')checkStar(id,model,ray);
  model.material.dispose();
  const a=glass[0].getCenter(new T.Vector3()),b=glass[1].getCenter(v);
  assert(Math.abs(a.x+b.x)<.002&&Math.abs(a.y-b.y)<.002&&Math.abs(a.z-b.z)<.002,id+' paired mirrors');
  // Check the winding as well as the vertex normals. Back-facing glass is
  // invisible with the single-sided player material.
  const idx=lib.hi.index;
  let count=0;
  for(let i=0;i<idx.count;i+=3){
    const j=idx.getX(i);
    if(m.getW(j)!==20)continue;
    const x=idx.getX(i+1),y=idx.getX(i+2);
    const area=(p.getX(x)-p.getX(j))*(p.getY(y)-p.getY(j))-(p.getX(y)-p.getX(j))*(p.getY(x)-p.getY(j));
    if(Math.abs(area)<1e-6)continue;
    assert(area<0&&n.getZ(j)<-.6,id+' mirror faces rearward');
    count++;
  }
  assert(count>200,id+' mirror surface');
  const low=lib.lo.attributes.aM;
  for(let i=0;i<low.count;i++)assert(low.getW(i)<20,id+' player detail leaked into traffic');
}
// 車輪座標以輪心為原點。前碟在右側，卡鉗靠近同一面但單獨跟著前叉轉向。
function checkScooterBrake(id,geo){
  const {position:p,aM:m,aW:w}=geo.attributes;
  let radius=0,caliper=false;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.hypot(y,z);
    if(w.getX(i)===1&&m.getW(i)===9&&x>.033&&x<.043)radius=Math.max(radius,r);
    if(w.getX(i)===2&&m.getW(i)===10&&x>.019&&x<.058&&z<-.04&&r<.135)caliper=true;
  }
  const expected=id==='gogoro2'?.106:['jet','cygnus'].includes(id)?.118:.095;
  assert(Math.abs(radius-expected)<.001&&caliper,id+' 前碟與卡鉗安裝位置');
}
function checkMotion(view,d){
  const {id,C}=view;
  if(d.bike)checkScooterBrake(id,CARLIB[id].hi);
  const matrices=view.u.uWM.value;
  assert.equal(matrices.length,8);
  const depth={...T.ShaderLib.depth,uniforms:{}};
  view.hi.customDepthMaterial.onBeforeCompile(depth);
  assert(depth.vertexShader.includes(CAR_MOVE)&&depth.vertexShader.includes('uWM[8]'));
  assert.equal(depth.uniforms.uWM,view.u.uWM);
  for(const [level,geo] of [CARLIB[id].hi,CARLIB[id].lo].entries()){
    const weights=geo.attributes.aW.array;
    const calipers=!level&&!d.bike&&!['modelY','modelYJuniper','townace'].includes(id);
    for(let slot=5;slot<=8;slot++)assert.equal(weights.includes(slot),calipers,id+' caliper '+slot);
    assert(weights.every(w=>d.bike?w>=-1&&w<=3:Number.isInteger(w)&&w>=0&&w<=8),id+' valid pivots');
    if(d.bike)assert(weights.includes(-1)&&weights.some(w=>w<-.1&&w>-.9),id+' moving cuffs and elbows');
  }
  for(const sign of [-1,1]){
    const pose=C.map((_,i)=>({sp:.818,sus:sign*.053,st:i<2?sign*.427:0}));
    view.wheels(pose);
    if(d.bike){
      // The cuff and the glove must arrive at the same world-space point.
      const grip=new T.Vector3(sign*.271,1.023,.409);
      const glove=grip.clone().sub(C[1]).applyMatrix4(matrices[1]);
      assert(grip.applyMatrix4(matrices[4]).distanceTo(glove)<1e-6,id+' cuff');
    }else for(let i=0;i<4;i++){
      const c=C[i],p=pose[i],brake=matrices[i+4];
      const upright=new T.Matrix4().makeRotationY(p.st).setPosition(c.x,c.y+p.sus,c.z);
      assert(brake.equals(upright),id+' stationary caliper');
      const rolling=upright.multiply(new T.Matrix4().makeRotationX(p.sp));
      assert(rolling.elements.every((n,j)=>Math.abs(n-matrices[i].elements[j])<1e-6),id+' rotating disc');
    }
  }
}
for(const {mat} of Object.values(TRL)){
  checkFinish(mat);
  assert.equal(mat.userData.u.uCube.value,null);
}
const player=new CarView('modelY'),rival=new CarView('modelY',{cube:false});
checkFinish(player.mat);
assert.equal(player.u.uCube.value,GL.cube.texture);
assert.equal(player.u.uCubeK.value,0);
GL.cubeReady.value=1;
assert.equal(player.u.uCubeK.value,1);
assert.equal(rival.u.uCube.value,null);
assert.equal(rival.u.uCubeK.value,0);
player.dispose();rival.dispose();
GL.cube.texture.dispose();GL.cube=null;
assert.equal(Object.keys(TRL).length,Object.keys(FLEET).length+PARK_MODELS.length);
assert(Object.keys(FLEET).filter(k=>k!=='taxi').length>=20);
assert(Object.keys(CARS).length>=20);
assert(CARS.wish&&CARS.townace&&CARS.jspace);
for(const [id,body,kw] of [['rs6','wagon',441],['m2','coupe',338],['macan','suv',324],['x1','suv',100],['x3','suv',135],['cayenne','suv',260],['livina','mpv',84.6]]){
  assert(CARS[id]?.play&&CARS[id].weight>0,id);
  assert.equal(CARS[id].body,body);
  assert.equal(carSpec(id).pw,kw);
}
assert.deepEqual([...carSpec('m2').drive],[0,1]);
assert.deepEqual([...carSpec('x1').drive],[1,0]);
assert.deepEqual([...carSpec('x3').drive],[.4,.6]);
assert.equal(carSpec('x1','20i').rimLabel,'19 吋');
assert.equal(carSpec('x1').gears,7);
assert.equal(carSpec('x3').gears,8);
assert.deepEqual([...carSpec('cayenne').drive],[.4,.6]);
assert.equal(carSpec('cayenne').hp,353);
assert.equal(carSpec('cayenne').gears,8);
assert.equal(carSpec('cayenne').rimLabel,'20 吋');
assert.deepEqual([...carSpec('livina').drive],[1,0]);
assert.equal(carSpec('livina').kind,'五人座 MPV');
assert.equal(carSpec('livina').hp,115);
assert.equal(carSpec('livina').rimLabel,'15 吋');

for(const [id,date] of Object.entries({
  fit:'2021-09-11',glc:'2022-12-19',modelY:'2022-09-23',modelYJuniper:'2025-03-01',model3:'2024-04-24',
  tiida:'2012-12-19',tiida1:'2006-07-15',yaris150:'2014-09-10',yaris90:'2006-11-08',focus:'2023-02-01',crv:'2023-08-12'
})){
  assert.equal(CARS[id].launch,date,id);
  assert(CARS[id].weight>0,id);
}
// The original traffic share is split across distinct vehicle generations.
assert.deepEqual([...fleetOrder].sort(),Object.keys(FLEET).sort());
for(const [series,[weight,...years]] of Object.entries({
  modelY:[6,2025,2022],altis:[14,2019,2013,2007],camry:[4,2024,2018,2011],rav4:[9,2019,2012,2008],
  fit:[5,2021,2014,2008],crv:[6,2023,2017,2012],focus:[5,2023,2012],tiida:[5,2012,2006],
  yaris150:[12,2014,2006]
})){
  const ids=fleetSeries[series],models=ids.map(k=>CARS[k]);
  assert.deepEqual(models.map(d=>d.year),years,series);
  assert.equal(models.reduce((w,d)=>w+d.weight,0),weight,series);
  assert.equal(new Set(models.map(d=>d.gen)).size,models.length);
  for(const [i,k] of ids.entries()){
    const d=models[i];
    assert(d.series===series&&d.weight>0&&d.displayName.includes(String(d.year)),k);
    assert.equal(fleetOrder.indexOf(k),fleetOrder.indexOf(ids[0])+i,k);
    assert(Math.abs(d.wh[0][2]-d.wh[1][2]-d.wb)<1e-5,k);
    if(i)for(const level of ['hi','lo']){
      assert.notDeepEqual(CARLIB[k][level].attributes.position.array,
        CARLIB[ids[0]][level].attributes.position.array,k+' distinct body');
    }
  }
}
const bikes=Object.keys(CARS).filter(id=>CARS[id].bike);
assert(bikes.length>=6&&bikes.some(id=>CARS[id].ev));
assert(PRO.def().cars.includes('duke'));
assert(CARS[PRO.def().cur]);
assert(PRO.def().cars.includes(PRO.def().cur));
GND.q=(x,z,h,q={})=>Object.assign(q,{y:0,nx:0,ny:1,nz:0,surf:0});
TRQ.begin();
assert.equal(PARK_MODELS.length,3);
M={scoot:Array.from({length:65},(_,i)=>[30*i,-i*12.5,321]).flat()};
buildScooters();
const parked=[...PARK.H.values()].flat();
assert(parked.length>0&&parked.every(o=>TRL[o.k]?.parked&&o.c.isColor));
assert.equal(new Set(parked.map(o=>o.k)).size,PARK_MODELS.length);
M=null;
for(const id of PARK_MODELS){
  const {g,mat}=TRL[id];
  assert.equal(mat.userData.u.uTrack.value,0);
  for(const geo of g){
    geo.computeBoundingBox();
    const {min,max}=geo.boundingBox;
    assert(max.y<1.26&&max.y>.96&&max.z-min.z<1.85,id+' parked envelope');
    const {aM,aH}=geo.attributes;
    for(let i=0;i<aM.count;i++){
      assert(![4,5,18,19].includes(aM.getW(i)),id+' lights off');
      assert(aH.getZ(i)>=0,id+' no rider');
    }
  }
  assert(g[1].index.count<g[2].index.count&&g[2].index.count<g[0].index.count*.55,id+' parked LOD');
  for(const dist of [5,15,30])TRQ.add(id,new T.Matrix4(),new T.Color(),0,.42,0,0,0,dist);
}
for(const [id,d] of Object.entries(FLEET)){
  assert(d.gen&&!/發表|發布|\d{4} 年/.test(d.gen+d.era),id);
  if(d.launch){
    assert.match(d.launch,/^\d{4}(-\d{2}(-\d{2})?)?$/,id);
    assert(new Date(d.launch).toISOString().startsWith(d.launch),id);
    assert.equal(d.year,Number(d.launch.slice(0,4)),id);
    assert.equal(d.era,d.launch.replaceAll('-','/')+' 台灣上市',id);
  }else{
    assert(['bus','garbage'].includes(id),id+' 缺上市資料');
    assert.equal(d.year,null);
    assert.equal(d.era,'台灣上市時間未確認');
  }
  const {g,lamp}=TRL[id];
  assert(g[0].index.count>g[1].index.count,id);
  // 遠景兩軸都要保留輪圈內部的層次，只有圓心和外緣的灰色圓片會失敗。
  const {position:p,aM:material,aH:hub}=g[1].attributes;
  const radii=[new Set(),new Set()];
  for(let i=0;i<p.count;i++){
    const pivot=hub.getZ(i),finish=material.getW(i);
    if((pivot!==1&&pivot!==2)||(finish!==9&&finish!==10))continue;
    const r=Math.hypot(p.getY(i)-hub.getX(i),p.getZ(i)-hub.getY(i))/d.r;
    if(r>.095&&r<.77)radii[pivot-1].add(Math.round(r*50));
  }
  assert(radii.every(r=>r.size>=3),id+' 遠景輪圈缺少輪心或輻條');
  assert(lamp.h.concat(lamp.t).every(Number.isFinite),id);
  assert(lamp.h[2]>0&&lamp.t[2]<0,id);
  checkLightSource(id,d,g[0],lamp);
  if(!d.bike)for(const geo of g)checkBeam(id,geo,lamp.h);
  for(const geo of g){
    checkLamps(id,d,geo);
    geo.computeBoundingBox();
    assert(Math.abs(geo.boundingBox.min.y)<.005,id);
    for(const name of ['position','normal','aM','aH'])assert(geo.attributes[name].array.every(Number.isFinite),id);
    if(!d.bike)checkBody(id,d,geo);
    const pivots=geo.attributes.aH;
    let sleeve=false;
    for(let i=0;i<pivots.count;i++){
      const w=pivots.getZ(i);
      assert(w>=(d.bike?-1:0)&&w<=(d.bike?3:2),id+' traffic pivot');
      if(w<0)sleeve=true;
    }
    assert.equal(sleeve,!!d.bike,id+' traffic sleeve');
  }
  if(d.series==='modelY'){
    const [front,rear]=d.wh;
    assert(Math.abs(front[2]-rear[2]-2.89)<.001);
    assert(Math.abs(d.hz-front[2]-(id==='modelY'?.875:.889))<.001);
    assert(d.wh.every(([x])=>Math.abs(x*2-1.636)<.001));
    for(const geo of g){
      const size=geo.boundingBox.getSize(new T.Vector3());
      // Near LOD includes mirrors. Both LODs include protruding plate mounts.
      assert(Math.abs(size.x-(geo===g[1]?1.921:2.129))<.015);
      assert(Math.abs(size.y-1.624)<.005);
      assert(Math.abs(size.z-(id==='modelY'?4.751:4.79))<.035,id+' body length');
      if(id==='modelYJuniper'){
        const {position:p,aM:m}=geo.attributes;
        let brow=false,reflector=false;
        for(let i=0;i<p.count;i++){
          const k=m.getW(i);
          if(k===4)assert(p.getY(i)<.66,'Juniper low headlamp');
          if(Math.abs(p.getX(i))>.01)continue;
          if(k===18&&p.getY(i)>.67&&p.getZ(i)>2)brow=true;
          if(k===5&&m.getZ(i)===1&&p.getZ(i)<-2)reflector=true;
        }
        assert(brow&&reflector,'Juniper continuous light bars');
      }
    }
  }
  for(const dist of [5,80])TRQ.add(id,new T.Matrix4(),new T.Color(d.col),.3,.1,1,1,0,dist);
  // 路邊停放的車款都要有中間級；行駛中的車不使用。
  assert.equal(!!TRL[id].g[2],!d.bike&&(!d.heavy||id==='canter'),id+' 停放中間級');
  if(TRL[id].g[2]){
    const [near,farther,mid]=TRL[id].g.map(g=>g.index.count);
    assert(farther<mid&&mid<near*.75,id+' 停放中間級面數 '+mid/3);
    TRQ.add(id,new T.Matrix4(),new T.Color(d.col),0,0,0,0,0,15,0,1);
  }
  if(!d.play)continue;
  const lib=CARLIB[id];
  checkLamps(id,d,lib.hi);
  if(!d.bike){
    checkBody(id,d,lib.hi);
    checkPlayerDetail(id,d,lib);
  }
  for(const geo of [lib.hi,lib.lo])for(const i of d.bike?[1,2,3]:[1,2,3,4])assert(geo.attributes.aW.array.includes(i),id);
  const view=new CarView(id),car=new Car(d);
  checkMotion(view,d);
  car.place(0,0,0,0);car.inp.t=1;
  for(let i=0;i<720;i++)car.step(1/120);
  const speed=car.spd;
  car.inp.t=0;car.inp.b=1;
  for(let i=0;i<150;i++)car.step(1/120);
  assert(speed>8&&car.spd<speed&&car.p.toArray().every(Number.isFinite),id);
  if(d.bike){
    assert.equal(lamp.h[0],0,id);
    assert.equal(lamp.t[0],0,id);
    assert.equal(trafficLane(id,{t:'A'},0),2,id);
    assert.equal(trafficLane(id,{t:'E'},0),0,id);
    car.place(0,0,0,0,12);
    car.inp.b=0;car.inp.t=.48;
    let left=false,right=false;
    for(let t=0;t<2400;t++){
      car.inp.s=.35*Math.sin(t/100);
      car.step(1/120);
      const lean=bikeLean(car.latG,car.spd);
      assert(Math.abs(lean)<=.66&&car.u.y>.9&&car.spd>5,id);
      left ||= lean<-.1&&car.w.y>.1;
      right ||= lean>.1&&car.w.y<-.1;
    }
    assert(left&&right,id);
    assert(car.W.every(w=>Math.abs(w.om)<250),id);
  }
  view.wheels(car.W.map(w=>({sus:w.x,sp:w.sp,st:w.st})));
  view.dispose();
}
TRQ.end();
for(const id in TRL)for(const draw of TRL[id].im)assert.equal(draw.m.count,1);
for(const t of Object.keys(SPDL)){
  pickType({t});
  const ids=roadFleets[t].picks.map(([id])=>id);
  for(const id of fleetOrder)if(FLEET[id].series!==id)assert(ids.includes(id),id+' missing from '+t);
  for(const id of bikes)assert.equal(ids.includes(id),'ABCDEM'.includes(t),id+' '+t);
  assert.equal(ids.includes('bus'),'ABDKJRQ'.includes(t));
  assert.equal(ids.includes('ebus'),'ABDKJRQ'.includes(t));
  assert.equal(ids.includes('minibus'),'ABCDEMQ'.includes(t));
  assert.equal(ids.includes('coach'),'ABDKJRQ'.includes(t));
  assert.equal(ids.includes('coach3'),'ABDKJRQ'.includes(t));
  assert.equal(ids.includes('canter'),'ABDKJRQ'.includes(t));
  assert.equal(ids.includes('hino500'),'ABDKJRQ'.includes(t));
  assert.equal(ids.includes('mixer'),'ABDKJRQ'.includes(t));
  assert.equal(ids.includes('garbage'),'ABDKJRQ'.includes(t));
  assert.equal(ids.includes('semi'),'ABDKJRQ'.includes(t));
  assert(ids.includes('taxi')&&ids.includes('wish')&&ids.includes('townace'));
}
// 清運車的黃漆、雙後胎底盤、警示燈與車斗字樣。
{
  const d=FLEET.garbage,{g,mat}=TRL.garbage;
  assert(d.heavy&&!d.play&&d.weight>0&&d.beacon);
  assert.equal(d.wh.length,2);
  assert.equal(plateType(d),'truck');
  assert.deepEqual([...d.cols],[d.col]);
  const shader={...T.ShaderLib.physical,uniforms:{}};
  mat.onBeforeCompile(shader);
  assert(shader.fragmentShader.includes('isC(34.)'));
  for(const geo of g){
    const {position:p,aM:m}=geo.attributes;
    const lights=new Set(),text=new Set();
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i);
      if(m.getW(i)===34)lights.add(Math.sign(x)+'/'+Math.sign(z));
      if(m.getW(i)===16&&Math.abs(x)>1&&p.getY(i)>1.8&&z<1.45)text.add(Math.sign(x));
    }
    assert.equal(lights.size,4);
    assert.equal(text.size,geo===g[0]?2:0);
  }
}
// 攪拌車的兩個細節層均需保留三軸輪組、斜筒彩帶和固定的上料斗。
{
  const d=FLEET.mixer,{g,mat}=TRL.mixer;
  assert(d.heavy&&!d.play&&d.weight>0);
  assert.equal(plateType(d),'truck');
  assert.equal(d.wh.length,3);
  const shader={...T.ShaderLib.physical,uniforms:{}};
  mat.onBeforeCompile(shader);
  assert(shader.vertexShader.includes('spinDrum(position-origin)'));
  assert.equal(shader.uniforms.uDrum.value.z,d.drum.slope);
  for(const geo of g){
    const {position:p,aM:m,aH:h}=geo.attributes;
    let radius=0,band=false,hopper=false;
    const hubs=new Set();
    for(let i=0;i<p.count;i++){
      if(h.getZ(i))hubs.add(h.getY(i));
      if(m.getW(i)!==33){
        if(p.getZ(i)<-3.3&&p.getY(i)>3.75)hopper=true;
        continue;
      }
      assert.equal(h.getZ(i),0);
      const {y,z,slope}=d.drum;
      const radial=(p.getY(i)-y+slope*(p.getZ(i)-z))/Math.hypot(1,slope);
      radius=Math.max(radius,Math.hypot(p.getX(i),radial));
      if(m.getZ(i)>m.getX(i)+.2)band=true;
    }
    assert.equal(hubs.size,3);
    assert(radius>1.12&&radius<1.2&&band&&hopper);
  }
}
// Verify buses, coaches, electric bus plates, and multi-pool LED signage (not hard-coded to 307).
{
  const busIds=['bus','ebus','minibus','coach','coach3'];
  assert(LED_ROUTES.length>=30,'expected rich LED route database across pools');
  for(const k of ['city','ebus','mini','coach']){
    const [off,cnt]=LED_POOL_RANGE[k];
    assert(cnt>=6,'LED pool '+k+' has multiple routes');
    assert(off>=0&&off+cnt<=LED_ROUTES.length,'LED pool '+k+' bounds');
  }
  assert.equal(plateType(FLEET.ebus),'ebus','electric bus uses ebus plate');
  assert.equal(plateType(FLEET.coach),'bus','coach uses commercial bus plate');
  assert.equal(plateType(FLEET.coach3),'bus','tri-axle coach uses commercial bus plate');
  assert.equal(FLEET.coach3.wh.length,3,'coach3 has 3 axles');
  for(const id of busIds){
    const d=FLEET[id],u=TRL[id].mat.userData.u;
    assert(d.busSign&&d.ledPool,id+' has own busSign and ledPool');
    const [off,cnt]=LED_POOL_RANGE[d.ledPool];
    assert.equal(u.uLedPool.value.x,off,id+' pool offset');
    assert.equal(u.uLedPool.value.y,cnt,id+' pool count');
    assert.equal(u.uBusF.value.x,d.busSign.front[0],id+' front sign plane');
    assert(d.cols.length>=5,id+' multi-livery colors');
  }
}
// Verify articulated semi-trailer variants, fifth-wheel kinematics, and dual-OBB collision.
{
  const trlKeys=FLEET.semi.trl.types.map(t=>'trl_'+t.id);
  assert(trlKeys.length>=6,'semi trailer variants');
  assert(TRL.semi.parts?.cab&&trlKeys.every(k=>TRL.semi.parts[k]),'semi split parts');
  for(const pk of ['cab',...trlKeys]){
    const part=TRL.semi.parts[pk];
    checkFinish(part.mat);
    assert(part.g[0].index.count>part.g[1].index.count,'semi '+pk+' LOD');
    for(const geo of part.g){
      geo.computeBoundingBox();
      assert(Math.abs(geo.boundingBox.min.y)<.005,'semi '+pk+' ground contact');
    }
  }
  const seen=new Set();
  for(let i=0;i<200;i++)seen.add(pickTrailer(FLEET.semi.trl).pk);
  for(const pk of trlKeys)assert(seen.has(pk),'semi random trailer spawns '+pk);
  const semi=Object.create(Agent.prototype);
  Object.assign(semi,{id:999,k:'semi',D:FLEET.semi,col:new T.Color(FLEET.semi.col),tpk:trlKeys[0],tcol:new T.Color(FLEET.semi.trl.cols[0]),v:10,vx:0,vz:10,wy:0,spin:0,st:0,mode:0,br:0,turn:0,lean:0,dt:0,m:FLEET.semi.mass,Iy:1e5});
  for(let i=0;i<=40;i++){
    const a=i*.03,R=18;
    semi.set({x:R*(1-Math.cos(a)),z:R*Math.sin(a),y:0,tx:Math.sin(a),tz:Math.cos(a),gr:0});
  }
  const fold=Math.abs(wrapA(semi.yaw-semi.tyaw));
  assert(fold>.15&&fold<=.96,'semi fifth-wheel articulation '+fold);
  const cabB=semi.b2(),trlB=semi.b2t();
  assert(cabB.hz===FLEET.semi.trl.cabHz&&trlB.hz===FLEET.semi.trl.trlHz,'semi dual OBBs');
  const probe={x:trlB.x+trlB.fx*1.5,z:trlB.z+trlB.fz*1.5,y:0,fx:0,fz:1,hx:.9,hz:2.2,vx:0,vz:0,wy:0,m:1300,Iy:3000,dv:()=>{}};
  assert(carHit(probe,trlB),'player hits articulated trailer OBB');
  TRQ.begin();
  TRQ.addPart('semi','cab',new T.Matrix4(),semi.col,0,0,0,0,0,10,0);
  for(const pk of trlKeys)TRQ.addPart('semi',pk,new T.Matrix4(),semi.tcol,0,0,0,0,0,10,3);
  TRQ.end();
  assert.equal(TRL.semi.parts.cab.im[0].m.count,1);
  for(const pk of trlKeys)assert.equal(TRL.semi.parts[pk].im[0].m.count,1);
}
console.log('OK',Object.keys(CARS).length,'player models including',bikes.length,'scooters,',Object.keys(FLEET).length,'traffic variants');

// Verify trim definitions, carSpec resolution, and opponent pool safety.
let trimCount=0;
for(const [id,d] of Object.entries(CARS)){
  const baseSpec=carSpec(id);
  assert(baseSpec&&baseSpec.pw>0&&baseSpec.hp>0&&baseSpec.mass>0,id+' base spec');
  assert(baseSpec.tireSize&&typeof baseSpec.tireSize==='string',id+' tire size');
  assert(baseSpec.rim>=10&&baseSpec.rimLabel&&baseSpec.rimBrk>0,id+' rim size');
  assert(baseSpec.gears>=1&&baseSpec.trans&&typeof baseSpec.trans==='string',id+' transmission');
  assert(SUSP_MAP[baseSpec.susp]&&baseSpec.suspLayout&&baseSpec.suspSpec,id+' suspension');
  assert(TIRE_MAP[baseSpec.tire]&&TIRE_MAP[baseSpec.defaultTire]&&baseSpec.brkG>1,id+' default tire spec');
  let prevMu=0,prevBrk=0;
  for(const tr of TIRES){
    const ts=carSpec(id,d.defaultTrim,tr.id);
    assert.equal(ts.tire,tr.id,id+'/'+tr.id);
    assert(ts.mu>prevMu&&ts.brkG>prevBrk,id+' monotonic tire grip/braking');
    prevMu=ts.mu;prevBrk=ts.brkG;
  }
  if(!d.trims)continue;
  assert(d.trims.some(t=>t.id===d.defaultTrim),id+' default trim exists');
  assert.equal(new Set(d.trims.map(t=>t.id)).size,d.trims.length,id+' unique trim ids');
  for(const t of d.trims){
    trimCount++;
    const sp=carSpec(id,t.id);
    assert.equal(sp.trim,t.id,id+'/'+t.id);
    assert.equal(sp.pw,t.pw,id+'/'+t.id+' pw');
    assert.equal(sp.mass,t.mass,id+'/'+t.id+' mass');
    assert.equal(sp.top,t.top,id+'/'+t.id+' top');
    assert.equal(sp.n,t.name,id+'/'+t.id+' name');
    assert(sp.hp>0&&sp.driveText&&sp.desc&&sp.tireSize&&sp.gears>=1&&sp.trans&&sp.suspLayout&&sp.suspSpec,id+'/'+t.id+' fields');
    const car=new Car(sp);
    car.place(0,0,0,0);car.inp.t=1;
    for(let i=0;i<480;i++)car.step(1/120);
    assert(car.spd>8&&car.p.toArray().every(Number.isFinite),id+'/'+t.id+' physics');
  }
}
assert(trimCount>=50,'expected powertrain trims across fleet');
assert.notEqual(carSpec('nx','nx200').pw,carSpec('nx','nx350').pw);
assert.deepEqual(carSpec('nx','nx200').drive,[1,0]);
assert.deepEqual(carSpec('nx','nx350').drive,[.4,.6]);
assert.deepEqual(carSpec('modelY','sr').drive,[0,1]);
assert(carSpec('modelY','sr').pw<carSpec('modelY','lr').pw&&carSpec('modelY','lr').pw<carSpec('modelY','perf').pw);
assert(carSpec('modelYJuniper','sr').pw<carSpec('modelYJuniper','lr').pw&&carSpec('modelYJuniper','lr').pw<carSpec('modelYJuniper','perf').pw);
console.log('OK',trimCount,'powertrain trims verified across fleet');

// Exercise the garage actions without a browser or audio output.
const nodes={};
document.querySelector=k=>nodes[k]??={getContext:()=>ctx,querySelectorAll:()=>[],classList:{toggle:noop},scrollIntoView:noop,focus:noop,select:noop};
globalThis.AUD={setCar:noop};
const defaultBikes=FREE.bike;
NAV.E=[];
// 舊存檔選用已移除的車型時，保留進度並改開預設車。
localStorage.getItem=k=>k==='tpod.pro.fleet'?JSON.stringify({cur:'id4',cars:['id4'],trim:{id4:'gtx'},xp:123}):null;
PRO.init();
localStorage.getItem=noop;
assert.equal(PRO.d.cur,'altis');
assert.equal(GAME.view.id,'altis');
assert(!PRO.d.cars.includes('id4')&&!FLEET.id4);
assert.equal(PRO.d.xp,123);
for(const bike of [0,1]){
  FREE.bike=bike;
  PRO.init();
  UI.garage();
  const list=nodes['#menu .cs'].innerHTML;
  const cats=nodes['#menu .cats'].innerHTML;
  assert.equal(cats.includes('data-a="cat:bike"'),!!bike,'bike filter tab');
  for(const [id,d] of Object.entries(CARS)){
    if(d.bike&&!bike){
      assert(!list.includes('data-a="c'+id+'"'),id);
      continue;
    }
    const family=fleetSeries[d.series].filter(k=>CARS[k]&&(bike||!CARS[k].bike));
    if(id===family[0])assert(list.includes(d.modelName),id+' series in list');
    UI.o.act('c'+id);
    assert.equal(GAME.view.id,id);
    const html=nodes['#menu .inf'].innerHTML;
    assert(html.includes(d.gen)&&(!d.year||html.includes(String(d.year)))&&!html.includes('class="desc"'),id);
    if(family.length>1){
      const rows=nodes['#menu .cs'].innerHTML;
      let left=-1,right=-1;
      for(const k of family){
        const shortcut=rows.indexOf('data-a="y'+k+'"'),detail=html.indexOf('data-a="g'+k+'"');
        assert(shortcut>left&&detail>right,k+' generation order');
        const button=rows.slice(shortcut,rows.indexOf('</button>',shortcut));
        assert(button.includes('aria-pressed="'+(k===id)+'"'),k+' selected year');
        assert(button.endsWith('>'+String(CARS[k].year).slice(-2)+'’'),k+' compact year');
        left=shortcut;right=detail;
      }
      const next=family[(family.indexOf(id)+1)%family.length];
      UI.o.act('y'+next);
      assert.equal(GAME.view.id,next);
      assert(nodes['#menu .inf'].innerHTML.includes('data-a="g'+next+'" class="on"'));
      assert(nodes['#menu .cs'].innerHTML.includes('data-a="c'+next+'"'));
    }else assert(!list.includes('data-a="y'+id+'"'),id+' single generation');
    if(d.trims){
      for(const t of d.trims){
        assert(html.includes('data-a="t'+t.id+'"'),id+'/'+t.id+' trim button');
      }
    }
    const curSpec=carSpec(id);
    assert(html.includes(curSpec.rimLabel),id+' rim size shown in garage');
    assert(html.includes(curSpec.tireSize),id+' tire size shown in garage');
    assert(html.includes(curSpec.trans),id+' transmission shown in garage');
    assert(html.includes(curSpec.suspLabel)&&html.includes(curSpec.suspLayout),id+' suspension shown in garage');
    assert(!html.includes('data-a="tire:'),id+' tire compound selector stays hidden (TODO)');
  }
  // Test switching trims and categories in the garage.
  if(!bike){
    UI.o.act('cat:ev');
    const evList=nodes['#menu .cs'].innerHTML;
    assert(evList.includes('Tesla Model Y')&&evList.includes('Tesla Model 3')&&!evList.includes('Toyota Corolla Altis'));
    assert(!evList.includes('Macan'));
    UI.o.act('cat:suv');
    assert(nodes['#menu .cs'].innerHTML.includes('Macan GTS'));
    for(const id of ['cayenne','livina']){
      assert(nodes['#menu .cs'].innerHTML.includes('data-a="c'+id+'"'));
      UI.o.act('c'+id);
      assert.equal(GAME.view.id,id);
      assert.equal(GAME.car.d.n,CARS[id].n);
    }
    for(const [id,trim,pw] of [['x1','20i',125],['x3','30i',180]]){
      assert(nodes['#menu .cs'].innerHTML.includes('data-a="c'+id+'"'));
      UI.o.act('c'+id);
      UI.o.act('t'+trim);
      assert.equal(GAME.view.id,id);
      assert.equal(GAME.car.d.pw,pw);
      assert.equal(PRO.d.trim[id],trim);
    }
    UI.o.act('cat:wagon');
    assert(nodes['#menu .cs'].innerHTML.includes('RS 6 Avant')&&!nodes['#menu .cs'].innerHTML.includes('BMW M2'));
    UI.o.act('cat:sport');
    for(const name of ['BMW M2','Macan GTS','RS 6 Avant'])assert(nodes['#menu .cs'].innerHTML.includes(name),name);
    UI.o.act('cat:all');
    UI.o.act('cmodelY');
    UI.o.act('tsr');
    assert.equal(GAME.car.d.trim,'sr');
    assert.equal(GAME.car.d.pw,carSpec('modelY','sr').pw);
    assert.equal(PRO.d.trim.modelY,'sr');
    UI.o.act('tperf');
    assert.equal(GAME.car.d.trim,'perf');
    assert.equal(GAME.car.d.top,250);
    assert(nodes['#menu .inf'].innerHTML.includes(carSpec('modelY','perf').tireSize));
    assert(nodes['#menu .inf'].innerHTML.includes(carSpec('modelY','perf').rimLabel));
    assert(carSpec('modelY','perf').rim>carSpec('modelY','lr').rim);
    assert(carSpec('modelY','perf').rimBrk>carSpec('modelY','lr').rimBrk);
    assert.equal(carSpec('altis','18').tire,'street');
    assert.equal(carSpec('carrera','s').tire,'sport');
    assert.equal(carSpec('altis','18').susp,'comfort');
    assert.equal(carSpec('altis','grs').susp,'touring');
    assert.equal(carSpec('golf','230').suspLayout,'前麥花臣 / 後扭力樑');
    assert.equal(carSpec('golf','gti').suspLayout,'前麥花臣 / 後多連桿');
    assert.equal(carSpec('golf','gti').susp,'sport');
    assert.equal(carSpec('carrera','s').susp,'track');
    assert.equal(carSpec('jspace').susp,'utility');
    // Tire/tuning hook stays wired for future garage upgrades (TODO).
    assert(carSpec('modelY','perf','semi').mu>carSpec('modelY','perf','sport').mu);
    assert(carSpec('modelY','perf','slick').brkG>carSpec('modelY','perf','semi').brkG);
    UI.o.act('gmodelYJuniper');
    assert.equal(GAME.view.id,'modelYJuniper');
    UI.o.act('cnx');
    UI.o.act('tnx200');
    assert.equal(GAME.car.d.n,'Lexus NX 200');
    assert.equal(GAME.car.d.cls,'B');
    UI.o.act('tnx350');
    assert.equal(GAME.car.d.n,'Lexus NX 350');
    assert.equal(GAME.car.d.cls,'A');
    // Compact plate editor open/close.
    UI.o.act('pl');
    assert(nodes['#menu .inf'].innerHTML.includes('pl edit'));
    UI.o.act('plx');
    assert(!nodes['#menu .inf'].innerHTML.includes('pl edit'));
  }
  const pick=bike?'duke':FREE.all?'altis10':'altis';
  UI.o.act('c'+pick);
  assert(nodes['#menu .inf'].innerHTML.includes(bike?'騎這台':'開這台'));
  UI.o.act('ok');
  assert.equal(PRO.d.cur,pick);
  assert.equal(GAME.state,'play');
}
FREE.bike=defaultBikes;
GAME.view.dispose();
console.log('OK garage series, trims, generation order, plate editor and selection with scooters enabled and disabled');
// First frame out of the garage and settled follow view, on unobstructed flat ground.
WD.walls={near(x,z,r,out){out.length=0}};
CAM.kind='drive';
for(const [id,d] of Object.entries(CARS)){
  if(d.bike)continue;
  const car=new Car(d);car.place(0,0,0,0);
  const camera=GL.cam=new T.PerspectiveCamera(42,16/9,.25,14000);
  const {position:p,aW}=CARLIB[id].hi.attributes;
  for(const mode of [0,1]){
    camera.fov=42;camera.updateProjectionMatrix();
    Object.assign(CAM,{mode,init:0,dd:4,lg:0});
    for(const frame of [0,1]){
      for(let i=0;i<(frame?120:1);i++)camStep(1/60,car,car.p,car.q);
      camera.updateMatrixWorld();
      const v=V3(),offset=car.p.y-car.hcg;
      let bottom=1;
      for(let i=0;i<p.count;i++){
        if(aW.getX(i)||p.getZ(i)>-d.hz+.35)continue;
        v.fromBufferAttribute(p,i);v.y+=offset;
        bottom=Math.min(bottom,v.project(camera).y);
      }
      assert(bottom>-.91&&bottom<-.35,id+' bumper projection '+bottom+' mode '+mode+' frame '+frame);
    }
  }
}
console.log('OK rear bumper visible at both follow distances');

// 驗證機車無騎士空車分離、被撞倒地翻滾物理與騎士飛出布娃娃物理。
{
  const bikeIds=Object.keys(FLEET).filter(id=>FLEET[id].bike);
  for(const id of bikeIds){
    const d=FLEET[id],t=TRL[id];
    assert(t.bare&&t.bare.length===2&&t.bareIm&&t.bareIm.length===2,id+' missing bare bike geometry');
    for(const geo of t.bare){
      geo.computeBoundingBox();
      const {min,max}=geo.boundingBox;
      assert(max.y<1.26&&max.y>.96,id+' bare bike height '+max.y);
      assert(Math.abs(min.y)<.01,id+' bare bike ground contact '+min.y);
      const {aM,aH}=geo.attributes;
      let hasHead=false,hasTail=false,hasSteer=false,hasWheel=false;
      for(let i=0;i<aM.count;i++){
        const w=aH.getZ(i),k=aM.getW(i);
        assert(w>=0,id+' bare bike still has sleeve weight '+w);
        if(Math.abs(k-3)<.24){
          const r=aM.getX(i),g=aM.getY(i),b=aM.getZ(i);
          assert(!(r>.015&&r<.040&&g>.036&&g<.058&&b>.078&&b<.112),id+' bare bike still has denim rider');
        }
        if(k===4)hasHead=true;
        if(k===5)hasTail=true;
        if(w===3)hasSteer=true;
        if(w===1||w===2)hasWheel=true;
      }
      assert(hasHead&&hasTail&&hasSteer&&hasWheel,id+' bare bike missing lights/steering/wheels');
    }
    if(d.play){
      const bg=CARLIB[id].bare;
      assert(bg,id+' player bare bike geometry');
      bg.computeBoundingBox();
      assert(bg.boundingBox.max.y<1.26,id+' player bare bike height '+bg.boundingBox.max.y);
    }
  }
  // 模擬汽車撞擊行駛中的 NPC 機車：車體倒地滑行、騎士拋飛翻滾落地靜止。
  RIDERS.clear();
  const prevTrf=TRF.a.slice(),prevOn=TRF.on;
  TRF.on=0;TRF.a.length=0;
  WD.sig??=new Set();
  const mockEdge={t:'A',L:100,s:[0,100],p:[0,-20,0,0,80,0],w:6,ta:3,tb:3,a:0,b:1,k:'test',m:0,one:1};
  const bike=Object.create(Agent.prototype);
  Object.assign(bike,{
    id:777,k:'duke',D:FLEET.duke,col:new T.Color(FLEET.duke.col),
    x:0,y:0,z:0,fx:0,fz:1,yaw:0,gr:0,v:8,vf:12,vx:0,vz:8,wy:0,
    spin:0,st:0,mode:0,br:0,turn:0,lean:0,dt:0,m:FLEET.duke.mass,
    Iy:FLEET.duke.mass*FLEET.duke.hz*FLEET.duke.hz*1.4,
    e:mockEdge,d:1,s:20,lane:0
  });
  bike.upd();
  TRF.a.push(bike);
  const hitter=new Car(FLEET.altis);
  hitter.place(bike.x-0.2,0,bike.z-3.8,0,22);
  // 平地；真正的地面查詢需要整張地圖
  const prevQ=GND.q;GND.q=(x,z,yh,o={})=>Object.assign(o,{y:0,nx:0,ny:1,nz:0,surf:0,ro:0,jn:null,rb:null});
  let hitFired=false;
  hitter.onHit=()=>{hitFired=true};
  const v0=hitter.v.z;
  // 撞擊由 crash.js 的 3D 求解決定，順序與 main.js 相同：車流、汽車、撞擊
  const tickCrash=()=>{
    hitter.v.z*=bike.down?.97:1;hitter.p.addScaledVector(hitter.v,1/60);
    stepTraffic(1/60,hitter,[hitter]);RAGDOLL.step(1/60,[hitter],1);
  };
  for(let i=0;i<30&&!bike.down;i++)tickCrash();
  assert(bike.down===1&&bike.mode===2,'NPC scooter should fall when hit');
  assert(hitFired,'collision callback should fire on scooter impact');
  assert.equal(RIDERS.list.length,1,'rider should be ejected on impact');
  const lost=(v0-hitter.v.z)*hitter.m;
  assert(lost>250&&lost<4000,'car loses the momentum the scooter gains '+lost);
  const rider=RIDERS.list[0],knee=rider.J.map(j=>[...j.r]);
  assert(rider.B.length===11&&rider.vis.body.isSkinnedMesh&&rider.vis.helm.isSkinnedMesh,'rider keeps its original model on an 11-part skeleton');
  let maxRiderY=0,maxBikeY=0,riderFaded=false,bent=0,sep=0;
  for(let i=0;i<780;i++){
    tickCrash();
    if(RIDERS.list.includes(rider)){
      maxRiderY=Math.max(maxRiderY,rider.B[2].y);
      rider.J.forEach((j,k)=>{if(!j.lo)return;bent=Math.max(bent,Math.hypot(...j.r.map((v,q)=>v-knee[k][q])));sep=Math.max(sep,j.sep);
        j.r.forEach((v,q)=>assert(v>j.lo[q]-.7&&v<j.hi[q]+.7,`joint ${k} axis ${q} beyond its range ${v}`))});
      if(rider.alpha<1&&rider.alpha>0)riderFaded=true;
    }
    maxBikeY=Math.max(maxBikeY,bike.bp.y);
  }
  assert(maxRiderY>1.3&&maxRiderY<6,'rider head height during the crash '+maxRiderY);
  assert(rider.p.y<.65&&rider.p.y>.02,'rider lands cleanly on ground '+rider.p.y);
  assert(bent>.5&&sep<.12,`limbs bend (${bent}) without coming apart (${sep})`);
  assert(riderFaded&&!RIDERS.list.includes(rider)&&!rider.vis.body.parent,'rider fades out and is removed after ragdoll finishes');
  assert.equal(RAGDOLL.M.black.opacity,1,'shared ragdoll material stays opaque');
  assert(rider.p.toArray().every(Number.isFinite),'rider finite state');
  const bikeUp=V3(0,1,0).applyQuaternion(bike.bq);
  assert(Math.abs(bikeUp.y)<.6,'fallen scooter rests on its side, up.y='+bikeUp.y);
  assert(bike.bp.y<.6&&bike.bp.y>.1&&bike.bRest,'fallen scooter rests on ground, bp.y='+bike.bp.y);
  assert(bike.bp.toArray().every(Number.isFinite)&&bike.bq.toArray().every(Number.isFinite),'bike finite state');
  TRQ.begin();
  drawTraffic(V3(bike.x,2,bike.z+5));
  TRQ.end();
  assert(TRL.duke.bareIm[0].m.count+TRL.duke.bareIm[1].m.count===1,'fallen scooter draws bare mesh');
  assert(TRL.duke.im[0].m.count+TRL.duke.im[1].m.count===0,'fallen scooter does not draw seated rider mesh');
  // 行人共用同一套求解：車頭實際撞上站立的人，雨傘脫手，落地後淡出
  RAGDOLL.clear();TRF.a.length=0;hitter.place(0,0,0,0,14);
  RAGDOLL.step(1/60,[hitter],1);
  const pedR=RAGDOLL.spawn({kind:'ped',x:.2,y:0,z:hitter.d.hz+.1,yaw:1,hvx:0,hvz:14,hx:0,hz:0,umbrella:[.1,.2,.3]});
  assert(pedR&&pedR.kind==='ped'&&RAGDOLL.props.length>=1,'pedestrian ragdoll spawns via shared RAGDOLL');
  let maxPedY=0,maxPedV=0,pedFaded=false;
  for(let i=0;i<780;i++){
    hitter.v.z*=.97;hitter.p.addScaledVector(hitter.v,1/60);RAGDOLL.step(1/60,[hitter],1);
    if(RAGDOLL.list.includes(pedR)){
      maxPedY=Math.max(maxPedY,pedR.B[2].y);maxPedV=Math.max(maxPedV,pedR.B[1].vz);
      if(pedR.alpha<1&&pedR.alpha>0)pedFaded=true;
    }
  }
  assert(maxPedV>6&&maxPedV<26&&maxPedY<5,'pedestrian is carried by the bonnet '+maxPedV+' '+maxPedY);
  assert(pedR.p.y<.6&&pedR.p.toArray().every(Number.isFinite),'pedestrian landing '+pedR.p.y);
  assert(pedFaded&&!RAGDOLL.list.includes(pedR)&&RAGDOLL.props.length===0,'pedestrian & umbrella fade out after rest');
  GND.q=prevQ;
  RAGDOLL.clear();TRF.a=prevTrf;TRF.on=prevOn;
  console.log('OK scooter crash & shared pedestrian ragdoll physics');
}
