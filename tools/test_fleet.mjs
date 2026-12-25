// Run from the project root with Node 22+. Uses the game's bundled Three.js and GLB decoder.
// No browser or external packages required. Canvas drawing is stubbed.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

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
for(const name of ['vendor','core','tex','gfx','woods','world','fleet','cars','physics','traffic','game','hud','main'])
  vm.runInThisContext(read('src/'+name+'.js'),{filename:name+'.js'});

GL.scene=new T.Scene();GL.aniso=4;
// Only the player's paint samples the rolling reflection capture. A draw
// inside that capture must never bind its own framebuffer as a texture.
GL.cube={texture:new T.CubeTexture()};
GL.cubeReady={value:0};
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
function checkBody(id,d,geo){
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
  if(d.taxi||d.body==='bus')assert(sign,id+' missing illuminated sign');
  for(const side of d.bike?['center']:[-1,1]){
    for(const k of [4,5])assert(lights.has(k+'/'+side),id+' missing light '+k+'/'+side);
  }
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
const frontProjectors={fit:1,fit2:1,fit3:1,golf:2,sienta:2,altis:3,modelYJuniper:3,modelY:3,camry:2,wish:2,jspace:2,crv:3,hrv:5,nx:3,cross:3,kicks:2,yarisCross:3,camry7:2,camry8:2,mazda3:1,rav4:3,rav4xa30:2,rav4xa40:1,altis10:2,altis11:2,c300:3,crv4:1,crv5:3,glc:3,focus:3,m3:2,focus3:2,gr:3,tiida:1,tiida1:1,carrera:1,model3:3,yaris150:1,yaris90:1};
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
      assert([12,20].includes(m.getZ(i)),id+' reflector flutes');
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
      assert.equal(centres.length,id==='gr'||id==='hrv'?1:2,id+' door pulls');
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
function checkMotion(view,d){
  const {id,C}=view;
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
  assert(g[1].index.count<g[0].index.count,id+' parked LOD');
  for(const dist of [10,30])TRQ.add(id,new T.Matrix4(),new T.Color(),0,.42,0,0,0,dist);
}
for(const [id,d] of Object.entries(FLEET)){
  assert(d.gen&&!/發表|發布|\d{4} 年/.test(d.gen+d.era),id);
  if(d.launch){
    assert.match(d.launch,/^\d{4}(-\d{2}(-\d{2})?)?$/,id);
    assert(new Date(d.launch).toISOString().startsWith(d.launch),id);
    assert.equal(d.year,Number(d.launch.slice(0,4)),id);
    assert.equal(d.era,d.launch.replaceAll('-','/')+' 台灣上市',id);
  }else{
    assert.equal(id,'bus');
    assert.equal(d.year,null);
    assert.equal(d.era,'台灣上市時間未確認');
  }
  const {g,lamp}=TRL[id];
  assert(g[0].index.count>g[1].index.count,id);
  assert(lamp.h.concat(lamp.t).every(Number.isFinite),id);
  assert(lamp.h[2]>0&&lamp.t[2]<0,id);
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
      assert(Math.abs(size.x-(geo===g[0]?2.129:1.921))<.015);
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
  assert.equal(ids.includes('canter'),'ABDKJRQ'.includes(t));
  assert.equal(ids.includes('hino500'),'ABDKJRQ'.includes(t));
  assert(ids.includes('taxi')&&ids.includes('wish')&&ids.includes('townace'));
}
console.log('OK',Object.keys(CARS).length,'player models including',bikes.length,'scooters,',Object.keys(FLEET).length,'traffic variants');

// Verify trim definitions, carSpec resolution, and opponent pool safety.
let trimCount=0;
for(const [id,d] of Object.entries(CARS)){
  const baseSpec=carSpec(id);
  assert(baseSpec&&baseSpec.pw>0&&baseSpec.hp>0&&baseSpec.mass>0,id+' base spec');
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
    assert(sp.hp>0&&sp.driveText&&sp.desc,id+'/'+t.id+' fields');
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
      let last=-1;
      for(const k of family){
        const pos=html.indexOf('data-a="g'+k+'"');
        assert(pos>last,k+' generation order');
        last=pos;
      }
    }
    if(d.trims){
      for(const t of d.trims){
        assert(html.includes('data-a="t'+t.id+'"'),id+'/'+t.id+' trim button');
      }
    }
  }
  // Test switching trims and categories in the garage.
  if(!bike){
    UI.o.act('cat:ev');
    const evList=nodes['#menu .cs'].innerHTML;
    assert(evList.includes('Tesla Model Y')&&evList.includes('Tesla Model 3')&&!evList.includes('Toyota Corolla Altis'));
    UI.o.act('cat:all');
    UI.o.act('cmodelY');
    UI.o.act('tsr');
    assert.equal(GAME.car.d.trim,'sr');
    assert.equal(GAME.car.d.pw,carSpec('modelY','sr').pw);
    assert.equal(PRO.d.trim.modelY,'sr');
    UI.o.act('tperf');
    assert.equal(GAME.car.d.trim,'perf');
    assert.equal(GAME.car.d.top,250);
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
