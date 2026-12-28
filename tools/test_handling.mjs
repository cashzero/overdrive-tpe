// node tools/test_handling.mjs — use the game's 120 Hz simulation on flat asphalt.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

Object.assign(globalThis,{window:globalThis,location:{search:''}});
Object.defineProperty(globalThis,'localStorage',{value:{getItem:()=>null}});
let pad=null;
Object.defineProperty(globalThis,'navigator',{value:{getGamepads:()=>[pad]}});
for(const name of ['vendor','core','woods','world','fleet','physics','main']){
  const filename='src/'+name+'.js';
  vm.runInThisContext(readFileSync(filename,'utf8'),{filename});
}
GND.q=(x,z,h,q)=>Object.assign(q,{y:0,nx:0,ny:1,nz:0,surf:0});

function start(id,speed=0){
  const c=GAME.car=new Car(FLEET[id]);
  c.place(0,0,0,0,speed);
  return c;
}
function drive(steps,keys={},fps=60){
  INP.k=keys;
  for(let i=0;i<steps;i++){
    if(i%(120/fps)===0)readInput();
    GAME.driveInput(H);
    GAME.car.step(H);
  }
}
function tap(fps,touch=false){
  const c=start('altis',30);
  if(touch)INP.touch={left:0,right:1};
  drive(12,{KeyD:!touch},fps);
  INP.touch=null;
  drive(228,{},fps);
  assert.equal(c.inp.s,0);
  assert(c.p.x<-.15&&c.p.x>-.7);
  return [c.p.x,c.yaw];
}
const reference=tap(120);
for(const fps of [20,30,60])assert.deepEqual(tap(fps),reference);
assert.deepEqual(tap(60,true),reference);
const stick=start('altis',20);
pad={axes:[.07],buttons:[]};
drive(60);
assert.equal(stick.inp.s,0);
pad.axes[0]=.5;
drive(60);
assert(stick.inp.s>.25&&stick.inp.s<.5);
pad=null;

const fleet=Object.keys(FLEET).filter(id=>FLEET[id].play);
let variantsTested=0;
for(const id of fleet){
  const specs=FLEET[id].trims?FLEET[id].trims.map(t=>carSpec(id,t.id)):[FLEET[id]];
  for(const spec of specs){
    variantsTested++;
    const tag=spec.trim?id+'/'+spec.trim:id;
    // A tight launch must keep moving even on the short-wheelbase scooters.
    const c=GAME.car=new Car(spec);
    c.place(0,0,0,0,0);
    drive(360,{KeyW:1,KeyD:1});
    assert(c.v.dot(c.f)>4&&c.w.y<-.3,tag+' launch');
    c.place(0,0,0,0,25);
    assert.equal(c.str,0);
    drive(120,{KeyW:1,KeyD:1});
    assert(c.w.y<-.2&&Math.abs(c.v.dot(c.l))<.22*c.spd,tag+' corner');
    drive(30,{KeyW:1,KeyA:1});
    assert(c.w.y>0,tag+' change direction');
    drive(120);
    assert(Math.abs(c.w.y)<.06&&c.u.y>.9,tag+' release');

    c.place(0,0,0,0,15);
    const brake={KeyS:1};
    for(let i=0;i<300&&c.spd>.4;i++)drive(1,brake);
    drive(24,brake);
    assert(c.spd<.45&&c.gear>0,tag+' stop');
    drive(12);
    drive(24,brake);
    assert(c.gear>0,tag+' reverse delay resets');
    drive(600,brake);
    assert(c.gear===0&&c.v.z<-4&&c.v.z>=-7&&c.brk<.01,tag+' reverse');
    drive(240,{KeyW:1});
    assert(c.gear>0&&c.v.z>1,tag+' return to drive');
  }
}
const locked=start('m3');
GAME.lock=1;
drive(120,{KeyW:1});
assert(locked.gear===1&&locked.spd<.1);
GAME.lock=0;
drive(120,{KeyS:1,Space:1});
assert.equal(locked.gear,1);
for(const handbrake of [0,1]){
  SET.tcs=handbrake;
  const c=start('m3',20);
  drive(180,{KeyD:1,KeyW:1,Space:handbrake});
  assert(Math.abs(c.v.dot(c.l))>.3*c.spd,'allow intentional slides');
}
// Braking & tire compound verification (100->0 km/h and 180->0 km/h).
function brakeDist(spec,v0Kmh,abs=1){
  const prevAbs=SET.abs;
  SET.abs=abs;
  const c=GAME.car=new Car(spec);
  c.place(0,0,0,0,v0Kmh/3.6);
  // Settle briefly at speed before braking.
  drive(12,{});
  const z0=c.p.z;
  for(let i=0;i<1200&&c.v.dot(c.f)>.25;i++)drive(1,{KeyS:1});
  const dist=c.p.z-z0;
  SET.abs=prevAbs;
  return {dist,pitch:c.u.y,spd:c.spd};
}
const altisDists=TIRES.map(t=>brakeDist(carSpec('altis','18',t.id),100,1).dist);
assert(altisDists[0]<28,'Altis 100->0 street should stop under 28m, got '+altisDists[0].toFixed(1));
for(let i=1;i<altisDists.length;i++){
  assert(altisDists[i]<altisDists[i-1]-1,'stickier tires should shorten braking: '+altisDists.map(x=>x.toFixed(1)).join(' > '));
}
const altisNoAbs=brakeDist(carSpec('altis','18','street'),100,0).dist;
assert(altisNoAbs>altisDists[0],'ABS should beat full-lock braking');
const porscheHigh=brakeDist(carSpec('carrera','s'),180,1);
assert(porscheHigh.dist<60,'911 S 180->0 should stop under 60m, got '+porscheHigh.dist.toFixed(1));
// Larger rim size (larger rotors/calipers) improves braking on the same model/tire compound.
const golf16=brakeDist(carSpec('golf','230','street'),100,1).dist;
const golf19=brakeDist(carSpec('golf','r','street'),100,1).dist;
assert(golf19<golf16-2,'larger rim size should shorten braking: 19" '+golf19.toFixed(1)+'m vs 16" '+golf16.toFixed(1)+'m');
const bikeStop=brakeDist(carSpec('jog',null,'street'),80,1);
assert(bikeStop.dist<22&&bikeStop.pitch>.95,'scooter hard braking stays stable');
// Suspension differentiation: softer utility/comfort cars roll noticeably more than stiff track cars.
function cornerRoll(spec){
  const c=GAME.car=new Car(spec);
  c.place(0,0,0,0,22);
  let maxRoll=0;
  for(let i=0;i<150;i++){drive(1,{KeyW:1,KeyD:1});maxRoll=Math.max(maxRoll,Math.abs(c.l.y))}
  return maxRoll;
}
const vanRoll=cornerRoll(carSpec('jspace'));
const altisRoll=cornerRoll(carSpec('altis','18'));
const porscheRoll=cornerRoll(carSpec('carrera','s'));
assert(vanRoll>altisRoll&&altisRoll>porscheRoll,'suspension roll ordering: van '+vanRoll.toFixed(3)+' > altis '+altisRoll.toFixed(3)+' > 911 '+porscheRoll.toFixed(3));
// Turning radius & Ackermann verification: steady-state 10 km/h curb-to-curb radius matches spec.turnR.
function turnRadius(spec,kmh=10){
  SET.tcs=1;
  const c=new Car(spec),vT=kmh/3.6,tr=spec.wh[0][0],zf=spec.wh[0][2];
  c.place(0,0,0,0,vT);
  let sumR=0,cnt=0;
  for(let i=0;i<600;i++){
    const f=c.v.dot(c.f);
    c.inp.t=clamp(.12+(vT-f)*.45,0,1);c.inp.b=0;c.inp.s=1;c.inp.h=0;c.inp.lockRev=1;
    c.step(H,2);
    if(i>=420){
      const wU=c.w.dot(c.u),icrX=f/wU,icrZ=-c.v.dot(c.l)/wU;
      sumR+=Math.max(Math.hypot(tr-icrX,zf-icrZ),Math.hypot(-tr-icrX,zf-icrZ));cnt++;
    }
  }
  return {r:sumR/cnt,inA:Math.abs(c.W[1].st),outA:Math.abs(c.W[0].st),steer:Math.abs(c.steer)};
}
for(const id of fleet){
  const spec=carSpec(id),tr2=turnRadius(spec,2),tr10=turnRadius(spec,10);
  assert(Math.abs(tr2.r-spec.turnR)<.03,id+' 2 km/h turning radius '+tr2.r.toFixed(3)+'m vs spec '+spec.turnR+'m');
  assert(Math.abs(tr10.r-spec.turnR)<.05,id+' 10 km/h turning radius '+tr10.r.toFixed(3)+'m vs spec '+spec.turnR+'m');
  if(!spec.bike)assert(tr10.inA>tr10.outA+.10,id+' Ackermann inner '+tr10.inA.toFixed(3)+' <= outer '+tr10.outA.toFixed(3));
}
// Low-mid speed countersteer must not over-steer past maxSteer during normal cornering.
const altis25=turnRadius(carSpec('altis','18'),25);
assert(altis25.steer<=carSpec('altis','18').maxSteer+1e-3,'Altis 25 km/h steer should not exceed maxSteer: '+altis25.steer.toFixed(3));
const rYaris=turnRadius(carSpec('yaris90')).r,rAltis=turnRadius(carSpec('altis','18')).r,rRs6=turnRadius(carSpec('rs6')).r,rJog=turnRadius(carSpec('jog')).r;
assert(rJog<2.0&&rYaris<rAltis&&rAltis<rRs6,'turning radius ordering: jog '+rJog.toFixed(2)+' < yaris90 '+rYaris.toFixed(2)+' < altis '+rAltis.toFixed(2)+' < rs6 '+rRs6.toFixed(2));
console.log('OK handling, turning radius (JOG '+rJog.toFixed(2)+'m / Yaris90 '+rYaris.toFixed(2)+'m / Altis '+rAltis.toFixed(2)+'m / RS6 '+rRs6.toFixed(2)+'m), braking (Altis '+altisDists.map(x=>x.toFixed(1)+'m').join(' / ')+', Golf 16" '+golf16.toFixed(1)+'m vs 19" '+golf19.toFixed(1)+'m, 911 180->0 '+porscheHigh.dist.toFixed(1)+'m), suspension roll ('+vanRoll.toFixed(3)+' / '+altisRoll.toFixed(3)+' / '+porscheRoll.toFixed(3)+') and reverse on',fleet.length,'vehicles ('+variantsTested+' trim variants), keyboard/touch/analog inputs');
