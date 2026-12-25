import {crossflow} from './juniper.mjs';
// node tools/build_fleet.mjs [dependency directory] [comma-separated IDs]
// npm install three@0.186 @gltf-transform/{core,extensions,functions}@4.5 meshoptimizer@1.2 clipper-lib@6.4
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {readFileSync,writeFileSync} from 'node:fs';
import vm from 'node:vm';
import {passenger} from './passenger.mjs';
import {useClipper} from './end_build.mjs';
import {carrera} from './carrera.mjs';
import {model3} from './model_3.mjs';
import {commercial} from './commercial.mjs';
import {modelY,gemini} from './model_y.mjs';
const req=createRequire(resolve(process.argv[2]||'.','package.json'));
const T=await import(req.resolve('three').replace('three.cjs','three.module.js')),{Document,NodeIO}=req('@gltf-transform/core');
const {ALL_EXTENSIONS}=req('@gltf-transform/extensions'),{meshopt}=req('@gltf-transform/functions');
const {MeshoptEncoder}=await import(req.resolve('meshoptimizer'));
await MeshoptEncoder.ready;
useClipper(req('clipper-lib'));
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder});
const fleet=vm.runInNewContext(readFileSync('src/fleet.js','utf8')+';FLEET');
const {PI,cos,sin,abs,min,max}=Math, mix=(a,b,t)=>a+(b-a)*t;
const seq=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
const sides=[-1,1], clamp=t=>min(1,max(0,t)), smooth=t=>clamp(t)**2*(3-2*clamp(t));
const V=p=>new T.Vector3(...p), black=3,paint=0,glass=1,chrome=2,rubber=11,alloy=9,gun=10,head=4,tail=5,turn=8,drl=18;
const dark=[.007,.009,.012,3],clad=[.029,.035,.041,3],red=[.24,.005,.009,3],white=[.73,.75,.78,3];
const color=k=>typeof k==='number'?[.012,.015,.018,k]:k;

// 一個 LOD 一個 primitive。每個頂點記錄材質、車輪編號，遠景不保留小零件。
let P,N,A,W,I,wheel,d,id,hi,far,lod;
function add(g,k){
  const pos=g.attributes.position, nor=g.attributes.normal, base=P.length/3;
  for(let i=0;i<pos.count;i++){
    P.push(pos.getX(i),pos.getY(i),pos.getZ(i));N.push(nor.getX(i),nor.getY(i),nor.getZ(i));
    A.push(...color(k)); W.push(wheel);
  }
  for(const i of g.index.array)I.push(base+i);
}
function box(k,x,y,z,w,h,l){add(new T.BoxGeometry(w,h,l).translate(x,y,z),k)}
function oval(k,x,y,z,w,h,l){add(new T.SphereGeometry(1,hi?20:10,hi?10:5).scale(w,h,l).translate(x,y,z),k)}
function line(k,r,pts){
  const vs=pts.map(V),curve=new T.CurvePath();
  for(let j=1;j<vs.length;j++)curve.add(new T.LineCurve3(vs[j-1],vs[j]));
  const g=new T.TubeGeometry(curve,max(pts.length-1,2),r,hi?6:4,false);add(g,k);
}
// Parametric patch with shared normals. Direction is the outward normal near the middle.
function patch(k,n,m,f,dir,normal){
  const pos=[],idx=[],start=P.length/3;
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const u=i/n,v=j/m;pos.push(...f(u,v));A.push(...color(typeof k==='function'?k(u,v):k));W.push(wheel);
  }
  const a=V(f(.5,.5)),b=V(f(.501,.5)),c=V(f(.5,.501));
  const flip=b.sub(a).cross(c.sub(a)).dot(V(dir))<0;
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const p=j*(n+1)+i,q=p+n+1;
    if(flip)idx.push(p,q,p+1,q,q+1,p+1);else idx.push(p,p+1,q,q,p+1,q+1);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  P.push(...pos);
  if(normal){
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)N.push(...normal(i/n,j/m));
  }else N.push(...g.attributes.normal.array);
  for(const i of idx)I.push(i+start);
}
// 直接輸出任意三角網，頂點自帶法線與材質。
function mesh(p,n,a,idx){
  const start=P.length/3;
  for(const v of p)P.push(v);for(const v of n)N.push(v);for(const v of a)A.push(v);
  for(let i=0;i<p.length/3;i++)W.push(wheel);
  for(const i of idx)I.push(i+start);
}
// Shared label atlas. Image rows are defined in src/cars.js.
function label(row,x,y,z,w,h,s,side=false,lit=false){
  if(far&&!lit)return;
  patch((u,v)=>[u,v,row,lit?17:16],1,1,(u,v)=>side?[x,y+(v-.5)*h,z-s*(u-.5)*w]:[x+s*(u-.5)*w,y+(v-.5)*h,z],side?[s,0,0]:[0,0,s]);
}
function plate(s,y,z,frame=true){
  if(frame)box(black,0,y,z,.407,.178,.025);
  box(14,0,y,z+s*.014,.383,.156,.01);
  label(d.taxi?1:d.heavy?2:0,0,y,z+s*.021,.378,.15,s);
}
// spoke count, fork angle, sweep, finish, angular width
const wheelStyles={
  altis10:[7,0,.039,alloy,.345],altis11:[8,0,-.076,alloy,.218],
  camry7:[10,0,.056,alloy,.193],camry8:[5,.182,.197,gun,.22],
  fit2:[6,0,.128,alloy,.331],fit3:[5,.194,-.102,gun,.207],
  tiida1:[6,0,-.064,alloy,.32],focus3:[8,.118,.041,alloy,.132],
  rav4xa30:[5,0,.017,alloy,.388],rav4xa40:[5,.172,.135,alloy,.183],
  crv4:[10,0,.113,alloy,.172],crv5:[5,.204,.235,gun,.196],
  altis:[8,.108,.05,alloy,.107],fit:[8,0,.20,alloy,.256],tiida:[7,0,-.09,alloy,.272],
  mazda3:[10,0,.054,gun,.178],focus:[5,.213,.081,gun,.191],golf:[5,0,.245,alloy,.317],
  gr:[10,0,.029,gun,.136],model3:[5,.228,.245,gun,.166],carrera:[5,.197,-.075,alloy,.11],
  cross:[5,.177,.24,alloy,.186],yarisCross:[5,.251,.158,gun,.237],rav4:[5,.205,-.09,alloy,.202],
  crv:[6,.181,.101,gun,.151],glc:[5,.136,.078,alloy,.206],nx:[10,.094,.079,gun,.093],
  kicks:[5,.187,.216,gun,.213],hrv:[5,.242,-.126,alloy,.201],camry:[10,.094,.072,alloy,.091],
  m3:[7,.149,.041,gun,.098],c300:[5,.092,.037,alloy,.162],jspace:[7,0,.144,alloy,.294],
  wish:[5,0,.04,alloy,.315],taxi:[6,0,.148,alloy,.34],sienta:[6,0,.148,alloy,.34]
};
function wheels(){
  const R=d.r, half=d.ww/2, rim=d.series==='modelY'?.248:R*(d.heavy?.58:id==='carrera'||id==='model3'||id==='m3'?.756:.665);
  const seg=far?12:hi?48:20;
  for(const [ax,[cx,cy,z]] of d.wh.entries())for(const s of [1,-1]){
    wheel=ax*2+(s===1?1:2);
    const ring=(k,profile)=>{
      const g=new T.LatheGeometry(profile.map(([r,x])=>new T.Vector2(r,x)),seg);
      g.rotateZ(-s*PI/2);g.translate(s*cx,cy,z);add(g,k);
    };
    ring(rubber,far?[[0,-half],[R,-half],[R,half],[rim,half]]:[[0,-half],[R*.92,-half],[R*.987,-half*.83],[R,-.62*half],[R,.62*half],[R*.986,.88*half],[R*.935,half],[R*.82,half*1.035],[rim,half]]);
    const backing=far||d.heavy||id==='townace'||d.series==='modelY'?half:half-.039;
    ring(far?alloy:dark,[[rim,backing],[0,backing]]);
    if(hi){
      // Moulded sidewall bead, shoulders and longitudinal tread grooves.
      for(const t of [-.42,0,.42])ring(black,[[R+.0005,half*t-.003],[R+.0005,half*t+.003]]);
      ring(clad,[[R*.88,half*1.031],[R*.871,half*1.046],[R*.858,half*1.033]]);
      ring(rubber,[[rim+.012,half+.002],[rim+.008,half+.006],[rim,half+.002]]);
    }
    if(d.heavy||id==='townace'){
      if(!far){
        // Stamped steel wheels with recessed ventilation holes and a raised hub.
        const steel=[.31,.34,.37,3];
        ring(steel,[[rim,half],[rim*.94,half+.008],[rim*.83,half+.005],[rim*.71,half+.013],[rim*.46,half+.016],[0,half+.016]]);
        ring(gun,[[rim*.41,half+.016],[rim*.29,half+.033],[0,half+.033]]);
        for(let j=0;j<8;j++){
          const angle=j*PI/4;
          patch(dark,8,1,(u,v)=>{
            const a=angle+.128*cos(2*PI*u)*v,rad=rim*(.647+.105*sin(2*PI*u)*v);
            return [s*(cx+half+.019),cy+rad*cos(a),z+rad*sin(a)];
          },[s,0,0]);
        }
      }
      continue;
    }
    if(d.series==='modelY'){
      if(!far)(id==='modelYJuniper'?crossflow:gemini)({s,cx,cy,z,half,rim,hi,ring,patch});
      continue;
    }
    if(far)continue;
    // Separate the brake disc from the spokes so dark wheels retain depth.
    const [spokes,split,sweep,finish,blade]=wheelStyles[id];
    ring(gun,[[rim,half-.019],[rim,half+.004],[rim*.912,half+.004],[rim*.905,half-.021]]);
    ring(alloy,[[rim*.995,half+.005],[rim*.966,half+.007],[rim*.927,half+.005]]);
    ring([.145,.156,.164,3],[[rim*.786,half-.033],[rim*.763,half-.028],[rim*.373,half-.028]]);
    if(hi){
      ring(gun,[[rim*.706,half-.027],[rim*.68,half-.027]]);
      ring(black,[[rim*.782,half-.028],[rim*.771,half-.027]]);
    }
    ring(gun,[[rim*.276,half+.008],[rim*.217,half+.022],[0,half+.022]]);
    for(let j=0;j<spokes;j++){
      const a=j*2*PI/spokes;
      for(const branch of split?sides:[0]){
        const point=(u,v)=>{
          const r=rim*(.185+u*.762);
          const b=branch*split*(.27+.73*u*u),ang=a+b+sweep*u+(v-.5)*blade*(1.42-.72*u);
          const depth=.019-.014*u+.011*sin(PI*u)-.005*(2*v-1)**2;
          return [s*(cx+half+depth),cy+cos(ang)*r,z+sin(ang)*r];
        };
        // Cut adjacent facets instead of laying coplanar paint on top.
        const seam=finish===gun?.548:.785;
        for(const [a,b,k] of [[0,seam,finish],[seam,1,finish===gun?alloy:gun]]){
          patch(k,hi?6:3,hi?2:1,(u,v)=>point(u,mix(a,b,v)),[s,0,0]);
        }
        if(hi)for(const edge of [0,1]){
          const dir=edge?1:-1;
          patch(gun,6,1,(u,v)=>{
            const p=point(u,edge);p[0]-=s*v*.016;return p;
          },[0,-dir*sin(a),dir*cos(a)]);
        }
      }
      if(id==='model3'||id==='golf'){
        patch(clad,4,3,(u,v)=>{
          const t=a+sweep+.61+v*.36-.39*u,r=rim*(.51+u*.399);
          return [s*(cx+half+.003),cy+cos(t)*r,z+sin(t)*r];
        },[s,0,0]);
      }
    }
    if(hi){
      // Pivot slots 5–8 track suspension and steering only.
      const sport=['m3','model3','gr','golf','carrera','focus'].includes(id);
      wheel+=4;
      const side=ax?1:-1;
      patch(sport?red:gun,10,4,(u,v)=>{
        const a=(u-.5)*(ax?.746:.914),r=rim*(.572+.234*v-.055*(u*2-1)**4);
        return [s*(cx+half-.017+.005*sin(PI*v)),cy+r*sin(a),z+side*r*cos(a)];
      },[s,0,0]);
      wheel-=4;
      for(let i=0;i<5;i++){
        const a=i*PI*.4;
        patch(chrome,8,1,(u,v)=>[s*(cx+half+.024),cy+.037*cos(a)+.007*v*cos(u*2*PI),z+.037*sin(a)+.007*v*sin(u*2*PI)],[s,0,0]);
      }
      ring(alloy,[[rim*.136,half+.022],[rim*.117,half+.025],[0,half+.025]]);
      // Brand crest on the centre cap shares the body badge atlas.
      const r=rim*.206;
      label(6,s*(cx+half+.026),cy,z,r,r*.776,s,true);
    }
  }
  wheel=0;
}
// Step-through scooters. The steering group uses pivot 2, tires use 1 and 3.
// Each cross section lists height, half-width, centre Z and half-depth.
function scooter(parked){
  const jog=id==='jog',gp=id==='gp',jet=id==='jet';
  const sport=jet||id==='cygnus',round=jog||d.ev;
  const {r:R,hz:Z}=d,F=d.wh[0][2],B=-F;
  const saddle={duke:.755,jog:.734,gp:.745,gogoro2:.756,jet:.778,cygnus:.785}[id];
  const steel=[.136,.156,.18,3], denim=[.025,.046,.093,3];
  const suit=({jet:[.156,.018,.023,3],cygnus:[.032,.056,.109,3],gp:[.214,.165,.112,3],
    duke:[.047,.098,.081,3],jog:[.222,.137,.161,3],gogoro2:[.091,.107,.124,3]})[id];
  const count=far?8:hi?24:12;
  function loft(k,rows,corners=1){
    const pts=[],idx=[];
    for(const [y,w,z,l] of rows){
      const p=pts.length/3;
      for(let i=0;i<count;i++){
        const a=2*PI*i/count,curve=x=>Math.sign(x)*abs(x)**corners;
        pts.push(w*curve(cos(a)),y,z+l*curve(sin(a)));
        if(p){const j=p+i,b=p+(i+1)%count;idx.push(j-count,j,b,b,b-count,j-count)}
      }
    }
    const last=pts.length/3-count;
    for(let i=1;i<count-1;i++)idx.push(0,i,i+1,last,last+i+1,last+i);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();add(g,k);
  }
  function bar(k,a,b,r0,r1=r0){
    const v=V(b).sub(V(a)),g=new T.CylinderGeometry(r1,r0,v.length(),far?5:hi?12:7);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V([0,1,0]),v.normalize()));
    add(g.translate(...V(a).lerp(V(b),.5).toArray()),k);
  }
  const ball=(k,x,y,z,rx,ry,rz)=>add(new T.SphereGeometry(1,far?6:hi?16:10,far?4:hi?10:6).scale(rx,ry,rz).translate(x,y,z),k);
  for(const [i,z] of [F,B].entries()){
    wheel=i?3:1;
    const r=R*.66,t=R*.205;
    add(new T.TorusGeometry(R-t,t,far?5:hi?12:8,far?12:hi?32:20).rotateY(PI/2).translate(0,R,z),rubber);
    add(new T.TorusGeometry(r,.014,far?4:8,far?12:24).rotateY(PI/2).translate(0,R,z),alloy);
    bar(gun,[-.057,R,z],[.057,R,z],.039);
    if(!far){
      for(let j=0;j<(sport?6:5);j++){
        const a=2*PI*j/(sport?6:5);
        bar(sport?gun:alloy,[0,R+.026*sin(a),z+.026*cos(a)],[0,R+r*sin(a+.21),z+r*cos(a+.21)],.018,.012);
      }
      bar(steel,[-.034,R,z],[-.023,R,z],r*.658);
      if(hi)for(let j=0;j<10;j++){
        const a=2*PI*j/10;bar(black,[-.037,R+.077*sin(a),z+.077*cos(a)],[-.034,R+.077*sin(a),z+.077*cos(a)],.006);
      }
    }else bar(gun,[-.023,R,z],[.023,R,z],r);
  }
  wheel=0;
  // Frame, floor, two-level seat and rear cowl.
  loft(paint,[[.142,.159,.068,.273],[.156,.183,.071,.31],[.186,.194,.075,.327]],.28);
  loft(black,[[.18,.193,.077,.322],[.21,.199,.074,.324],[.23,.193,.074,.319]],.28);
  // Moulded transition between the floorboard and the under-seat storage tub.
  loft(clad,[[.186,.168,-.141,.112],[.237,.19,-.137,.143],[.268,.18,-.119,.135],
    [.307,.176,-.123,.142],[.463,.165,-.131,.127],[saddle-.179,.15,-.12,.121],
    [saddle-.084,.127,-.095,.114]],.6);
  if(!far)for(const s of sides){
    line(gun,.007,[[s*.194,.205,.313],[s*.196,.205,.024],[s*.193,.217,-.127],[s*.181,.26,-.196]]);
    bar(black,[s*.094,.294,-.112],[s*.164,.265,-.288],.034,.031);
  }
  bar(gun,[0,.215,-.144],[0,saddle-.12,B],.072);
  // Continuous sections from the step-through to the grab rail. A shortened
  // passenger pad and upswept sill distinguish the sports frames.
  const rear=-Z+.022;
  const [rise,pad,waist,back,angle,crest]={
    duke:[.045,.19,.204,.175,.012,.044],gp:[.063,.17,.214,.147,.014,.057],
    jog:[.031,.163,.187,.151,.006,.049],gogoro2:[.021,.182,.216,.165,.007,.071],
    cygnus:[.112,.177,.228,.119,.055,.029],jet:[.137,.168,.234,.097,.071,.022]
  }[id];
  const N=far?parked?6:9:hi?32:16;
  const up=t=>rise*smooth((t-.245)/.546);
  const seat=(t,a,offset=0)=>{
    const w=(pad-.036*cos(PI*t)-.039*t*t)*(.613+.387*sin(PI*t)**.36);
    return [(w+offset)*sin(a),saddle+up(t)-.056+.061*cos(a),
      mix(.028,rear+.076,t)-(.057*sin(a)**2+.023*(1-cos(a)))*(1-t)**7];
  };
  const fairing=(t,a,o=0)=>{
    const top=saddle+up(t)-.046;
    const bottom=mix(.271,saddle-.217+angle,t**.704)+.041*sin(PI*t)+(sport?.097:.022)*t**5;
    const w=mix(.174,back,t)+(waist-(.174+back)/2)*sin(PI*t)**.643;
    return [(w+o)*Math.sign(sin(a))*abs(sin(a))**(round?.71:.47),
      mix(bottom,top,.5+.5*Math.sign(cos(a))*abs(cos(a))**.707),mix(-.018,rear,t)-.112*(1-t)**7*abs(sin(a))**2+(.047*abs(sin(a))**3+.035*(1-cos(a)))*t**6];
  };
  for(const [surface,k] of [[seat,black],[fairing,paint]]){
    for(const s of sides){
      patch(k,N,N,(u,v)=>surface(u,s*v*PI),[s,0,0]);
      patch(k,N,1,(u,v)=>{
        const a=surface(s<0?1:0,2*PI*u),b=surface(s<0?1:0,0),c=surface(s<0?1:0,PI);
        return [a[0]*v,mix((b[1]+c[1])/2,a[1],v),mix(b[2],a[2],v)];
      },[0,0,s]);
    }
  }
  const lampYRear=saddle+rise-.129;
  // Rear splash shield connects the plate bracket to the swing arm.
  patch(black,far?7:18,far?2:6,(u,v)=>{
    const a=mix(-.47,1.301,u),b=v*2-1,r=R+.036-.018*b*b;
    return [.081*b,R+r*cos(a),B-r*sin(a)];
  },[0,1,-1]);
  bar(clad,[0,lampYRear,rear+.084],[0,.384,rear+.011],.061,.045);
  box(clad,0,.458,rear-.004,.247,.148,.019);
  box(14,0,.457,rear-.016,.237,.13,.009);
  label(0,0,.457,rear-.023,.229,.127,-1);
  if(!far)box(red,0,.363,rear-.009,.114,.028,.018);
  const lamp=(x,v,o)=>{
    const y=lampYRear+(jet?.044*abs(x):sport?.037*x*x:gp?.037*abs(x):jog?-.014*x*x:.008*x*x);
    return [x*(back+.027),y+(v-.5)*(.101-crest*abs(x)**3),rear-o+.103*abs(x)**3];
  };
  const ribbon=(k,a,b,c,e,o)=>patch(k,N,3,(u,v)=>lamp(mix(a,b,u),mix(c,e,v),o),[0,0,-1]);
  ribbon(black,-1,1,0,1,.029);
  for(const v of [0,1])patch(clad,N,1,(u,t)=>lamp(u*2-1,v,.029-t*.064),[0,v?1:-1,0]);
  ribbon(red,-.93,.93,.074,.935,.035);
  if(d.ev||jog){
    ribbon(tail,-.836,.836,.289,.737,.041);
  }else for(const s of sides){
    ribbon(tail,s*(jet?.13:.033),s*.786,.499,.851,.042);
    ribbon(tail,s*.069,s*(gp?.435:.682),.132,.349,.041);
    if(jet||gp)ribbon(tail,s*.061,s*.171,.179,.631,.044);
  }
  for(const s of sides){
    if(sport){
      bar(gun,[s*.083,.56,rear+.049],[s*.187,.578,rear+.033],.009);
      ball(turn,s*.192,.58,rear+.028,.042,.021,.023);
    }else ribbon(turn,s*.783,s*.958,.19,.729,.047);
    bar(gun,[s*.073,R,B],[s*.085,.25,-.205],.035);
    bar(steel,[s*.096,R,B],[s*.124,.598,B-.065],.021);
    if(!far){
      patch(sport?gun:clad,N,4,(u,v)=>{
        const t=mix(.073,.934,u);
        return fairing(t,s*(1.481+.805*v+.484*(1-u)-angle*u*5),.006);
      },[s,0,0]);
      line(d.ev?alloy:gun,.005,seq(N,t=>fairing(.111+t*.791,s*(1.21+.416*(1-t)),.009)));
      line(clad,.004,seq(N,t=>seat(t,s*1.359,.004)));
      const handle=[[s*.151,saddle+up(.53)-.074,-.446],[s*(pad+.028),saddle+up(.53)-.015,-.466],[s*(pad+.037),saddle+rise+.014,rear+.225],
        [s*(back+.012),saddle+rise+.032,rear+.062]];
      bar(gun,handle[2],[s*(back-.017),saddle+rise-.088,rear+.102],.014);
      if(!sport)handle.push([0,saddle+rise+.029,rear+.032]);
      line(d.ev||jog?alloy:gun,sport?.019:.015,handle);
      if(hi){
        line(sport?red:gun,.006,seq(82,t=>[s*(.102+.022*cos(t*PI*13)),R+.031+t*.214,B-.036*t+.022*sin(t*PI*13)]));
        bar(steel,[s*.163,.293,-.18],[s*.227,.318,-.288],.014,.018);

      }
    }
  }
  if(!d.ev){
    const end=[-.154,.316+angle,B-.176];
    bar(black,[-.134,.232,-.352],end,.055,.072);
    bar(steel,end,[-.154,end[1]+.008,end[2]-.027],.049);
    bar(black,[-.154,end[1]+.008,end[2]-.027],[-.154,end[1]+.012,end[2]-.034],.03);
    if(!far){
      bar(clad,[-.127,R,B],[-.144,.295+angle,B-.054],.028);
      bar(sport?gun:alloy,[-.192,.255,-.454],[-.213,end[1],end[2]+.061],.029,.043);
      for(const t of [.19,.84])ball(clad,-.233,mix(.255,end[1],t),mix(-.454,end[2]+.061,t),.008,.009,.009);
    }
    ball(clad,.102,R+.01,B+.149,.072,.09,.257);
  }else{
    ball(gun,.107,R+.06,B+.162,.091,.111,.237);
    bar(clad,[-.096,R,B],[-.096,R+.051,-.3],.04,.075);
  }
  // Raked leg shield clears the front wheel and steering fender.
  const [span,point,nip]={
    duke:[.221,.684,.151],jog:[.201,.655,.134],gp:[.216,.681,.129],
    gogoro2:[.227,.689,.2],cygnus:[.24,.747,.173],jet:[.252,.743,.162]
  }[id];
  loft(clad,[[.204,.173,.334,.091],[.315,.196,.342,.098],[.652,.211,.47,.107],[.902,.151,.433,.086]],.63);
  loft(paint,[[.182,.165,.365,.054],[.328,.195,.378,.071],[2*R+.049,span*.941,.403,.09],
    [2*R+.111,span,.488,point-.541],[.71,span,.56,point-.56],[.795,span*.978,.545,point-.57],
    [.894,nip,.497,.117],[.957,.111,.464,.081]],round?.94:gp?.44:.58);
  if(!far)for(const s of sides){
    line(clad,.009,[[s*.171,.26,.381],[s*(span-.019),2*R+.042,.389],[s*span,.646,.471],[s*nip,.881,.465]]);
    if(sport){
      patch(gun,10,3,(u,v)=>{
        const x=.114+.118*u;
        return [s*x,.628+.182*u+v*(.116-.06*u),point-.112*u-.031*v];
      },[s*.611,0,1]);
    }
  }
  // Fork and mudguard turn with the handlebar, independently of tire spin.
  wheel=2;
  for(const s of sides){
    bar(gun,[s*.077,R,F],[s*.077,R+.173,F-.044],.025);
    bar(chrome,[s*.077,R+.173,F-.044],[s*.074,.655,F-.085],.017);
  }
  patch(paint,far?6:16,far?4:8,(u,v)=>{
    const a=mix(-1.1,1.24,u),b=(v-.5)*2,rad=R+.046-.037*b*b;
    return [.083*b,R+rad*cos(a),F+rad*sin(a)];
  },[0,1,0]);
  bar(gun,[0,.84,.478],[0,1.016,.414],.041);
  bar(black,[-.338,1.016,.408],[.338,1.016,.408],.019);
  ball(paint,0,1.027,.467,jog?.18:.211,jog?.101:.085,.106);
  for(const s of sides){
    if(!far){
      line(gun,.009,[[s*.208,1.027,.424],[s*.269,1.149,.463],[s*.319,1.188,.454]]);
      ball(black,s*.332,1.19,.461,.074,.041,.025);ball(chrome,s*.332,1.19,.443,.063,.032,.011);
      bar(alloy,[s*.215,1.017,.464],[s*.339,1.024,.446],.007);
    }
  }
  wheel=0;
  const lowLight=sport||d.ev;
  const lampY=lowLight?(sport?.704:.753):1.036,lampZ=lowLight?(sport?.722:.695):.569;
  if(!lowLight)wheel=2;
  if(sport){
    for(const s of sides){
      const mask=(u,v,o)=>{
        const x=.009+.198*u;
        const y=.648+.087*u+(v-.5)*(.119-.069*u)+.028*u*u;
        return [s*x,y,.767-.082*u*u+o];
      };
      const dir=[s*.45,0,1];
      patch(black,12,4,(u,v)=>mask(u,v,.005),dir);
      patch(gun,12,3,(u,v)=>mask(.04+.891*u,.093+.803*v,.009),dir);
      if(!jet){
        patch(head,10,3,(u,v)=>mask(.109+.581*u,.228+.488*v,.019),dir);
        patch(drl,10,1,(u,v)=>mask(.053+.893*u,.047+.11*v,.021),dir);
      }
    }
  }else ball(black,0,lampY,lampZ-.025,jog?.12:.148,jog?.076:.069,.056);
  if(jog)ball(head,0,lampY,lampZ+.006,.099,.06,.035);
  if(gp)loft(head,[[.985,.048,.589,.022],[1.043,.132,.582,.04],[1.082,.117,.567,.03]],.54);
  for(const s of sides){
    if(jog||gp||id==='cygnus')continue;
    const split=sport?.092:d.ev?.059:.049;
    if(jet)ball(chrome,s*split,lampY-.012,lampZ+.029,.064,.061,.041);
    ball(head,s*split,lampY-(jet?.012:0),lampZ+(jet?.038:.008),jet?.047:.062,d.ev?.029:.044,.04);
    if(jet)line(drl,.012,[[s*.036,.775,.75],[s*.147,.798,.712],[s*.209,.83,.669]]);

  }
  wheel=0;
  for(const s of sides){
    if(gp||id==='duke'){
      const start=[s*.196,.82,.629],end=[s*(gp?.127:.083),gp?.595:.704,gp?.607:.677];
      bar(gun,start,end,.04,.018);
      bar(gp?turn:chrome,[s*.196,.82,.644],[end[0],end[1],end[2]+.013],.029,.009);
      if(!gp)ball(turn,s*.179,.794,.669,.024,.03,.014);
    }else ball(turn,s*(jog?.146:.192),sport?.663:.743,sport?.674:jog?.603:.621,.028,jog?.043:.058,.032);
  }
  if(!far){
    if(!sport)ball(d.ev?white:gun,0,jog?.777:.68,jog?.637:.677,jog?.032:.084,jog?.032:.015,.017);
    else ball(glass,0,.932,.545,.137,.123,.054);
    if(id==='duke')line(drl,.013,[[-.088,.706,.69],[0,.68,.696],[.088,.706,.69]]);
    if(gp)for(let i=0;i<3;i++)box(gun,0,.621+i*.036,.668+i*.007,.123-.023*i,.014,.012);
    if(id==='cygnus')line(chrome,.01,[[-.171,.827,.672],[0,.776,.737],[.171,.827,.672]]);
  }

  if(!far){
    line(rubber,.009,[[.082,R+.044,F-.016],[.081,.409,F-.087],[.084,.528,.437],[.084,.686,.432]]);
    box(gun,.081,R+.065,F-.077,.033,.083,.054);
    for(const s of sides){
      // Frame the battery access cover and rubber tread in the step-through.
      line(gun,.006,[[s*.086,.233,.256],[s*.083,.233,.061],[s*.06,.233,.037]]);
      for(let i=0;i<6;i++)box(clad,s*.135,.233,.01+i*.046,.084,.006,.011);
    }
  }
  if(parked){
    // Contact pad rests on the ground when the frame leans onto the stand.
    bar(gun,[.131,.186,-.136],[.257,.049,-.211],.018,.013);
    box(rubber,.257,.047,-.211,.063,.012,.045);
    if(!far){
      bar(black,[.097,.194,-.133],[.158,.194,-.133],.029);
      bar(steel,[.143,.172,-.036],[.222,.092,-.185],.006);

    }
    // No active headlamps, running lights or brake lights while parked.
    for(let i=0;i<A.length;i+=4){
      const k=A[i+3];
      if(k===head||k===drl)A[i+3]=glass;
      if(k===tail)for(let j=0;j<4;j++)A[i+j]=red[j];
    }
    return;
  }
  // Tailored sections around a curved limb. The last number in each section
  // is fork influence in percent, so the cuff travels with the handlebar.
  function garment(k,rows,accent){
    const pts=[],idx=[],n=hi?16:far?6:10,base=W.length;
    for(const [j,[p,w,h,follow]] of rows.entries()){
      const t=V(rows[min(rows.length-1,j+1)][0]).sub(V(rows[max(0,j-1)][0])).normalize();
      const vertical=t.cross(V([1,0,0])).normalize();
      for(let i=0;i<n;i++){
        const a=i*2*PI/n,x=cos(a),y=sin(a);
        pts.push(p[0]+w*x,p[1]+vertical.y*h*y,p[2]+vertical.z*h*y);
        const q=j*n+i,r=j*n+(i+1)%n;
        if(j)idx.push(q-n,r-n,q,r-n,r,q);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);
    g.computeVertexNormals();add(g,k);
    for(const [j,[p,w,h,follow]] of rows.entries())for(let i=0;i<n;i++){
      const index=base+j*n+i;
      if(follow)W[index]=10+follow;
      if(accent&&!far){
        const side=cos(i*2*PI/n)*Math.sign(p[0]);
        const trim=j>=rows.length-3?clad:side>.96&&j>0?accent:side>.6&&j<4?dark:null;
        if(trim)for(let c=0;c<4;c++)A[index*4+c]=trim[c];
      }
    }
  }
  const between=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
  const hip=saddle+.079,lean={jog:.005,gp:.046,duke:.026,gogoro2:.038,cygnus:.129,jet:.167}[id];
  const shoulder=hip+.441-lean*.29,neckZ=-.185+lean,headY=shoulder+.211;
  const piping=sport?[.57,.58,.54,3]:[.24,.254,.261,3];
  loft(denim,[[hip-.103,.139,-.211,.129],[hip-.038,.172,-.192,.153],[hip+.072,.139,-.2,.122]],.86);
  loft(suit,[[hip-.014,.161,-.198,.137],[hip+.023,.176,-.197,.151],[hip+.061,.171,-.19,.138],
    [hip+.099,.157,-.181,.132],[hip+.148,.162,mix(-.183,neckZ,.341),.142],
    [hip+.264,.184,mix(-.183,neckZ,.693),.148],[shoulder-.095,.199,neckZ,.143],
    [shoulder-.021,.204,neckZ,.126],[shoulder+.031,.168,neckZ,.105],[shoulder+.058,.087,neckZ,.092]],.79);
  bar(black,[0,shoulder,neckZ],[0,headY-.067,neckZ],.069);
  if(!far){
    loft(clad,[[hip-.016,.165,-.198,.139],[hip+.008,.176,-.196,.15]],.78);
    loft(suit,[[shoulder+.012,.129,neckZ,.113],[shoulder+.075,.103,neckZ,.104]],.88);
    line(clad,.006,[[0,hip+.003,-.044],[0,hip+.127,mix(-.183,neckZ,.341)+.147],
      [0,hip+.264,mix(-.183,neckZ,.693)+.151],[0,shoulder-.088,neckZ+.15],[0,shoulder+.048,neckZ+.114]]);
  }
  for(const s of sides){
    const thigh=[s*.108,hip,-.208],knee=[s*.163,hip-.219,.178],ankle=[s*.135,.292,.056];
    garment(denim,[
      [thigh,.081,.092],[between(thigh,knee,.24),.103,.107],[between(thigh,knee,.59),.087,.094],
      [between(thigh,knee,.82),.076,.08],[knee,.075,.075],[between(knee,ankle,.174),.063,.065],
      [between(knee,ankle,.35),.064,.077],[between(knee,ankle,.68),.053,.061],
      [between(knee,ankle,.83),.056,.061],[ankle,.052,.054]
    ]);
    ball(black,s*.135,.269,.111,.065,.049,.135);
    if(!far){
      ball(steel,s*.137,.245,.104,.066,.022,.141);
      ball(black,s*.135,.298,.049,.058,.067,.073);
      line(gun,.007,[[s*.191,.28,.041],[s*.2,.273,.112],[s*.19,.269,.161]]);
      if(hi)for(let j=0;j<3;j++)bar(clad,[s*.103,.315-j*.004,.109+j*.021],[s*.167,.315-j*.004,.109+j*.021],.005);
    }
    const arm=[s*.161,shoulder-.028,neckZ],elbow=[s*(sport?.276:.249),shoulder-.229,.043+lean*.47];
    const hand=[s*.271,1.023,.409],fore=t=>between(elbow,hand,t);
    garment(suit,[
      [arm,.064,.068],[between(arm,elbow,.146),.083,.091,3],
      [between(arm,elbow,.478),.073,.079,14],[between(arm,elbow,.788),.069,.067,28],
      [elbow,.064,.063,39],[fore(.139),.061,.056,49],[fore(.333),.064,.062,64],
      [fore(.572),.054,.053,82],[fore(.668),.057,.056,91],
      [fore(.731),.047,.047,96],[fore(.791),.05,.048,99],[fore(.917),.041,.042,100]
    ],piping);
    ball(suit,...arm,.081,.076,.082);
    wheel=2;
    ball(black,...hand,.054,.046,.059);
    if(!far){
      ball(clad,s*.27,1.05,.413,.046,.023,.041);
      ball(black,s*.229,1.007,.397,.021,.027,.046);
      if(hi)for(let j=0;j<4;j++)ball(black,s*(.237+.022*j),1.019,.445,.013,.032,.016);
      bar(rubber,[s*.314,1.016,.408],[s*.339,1.016,.408],.024);
      bar(gun,[s*.339,1.016,.408],[s*.347,1.016,.408],.021);
    }
    wheel=0;
  }
  const helmet=jet?gun:id==='cygnus'?black:jog?paint:white;
  ball(black,0,headY-.026,neckZ+.027,.136,.148,.149);
  ball(helmet,0,headY,neckZ+.012,.143,.158,.159);
  const visor=(u,v,o=0)=>{
    const a=(2*u-1)*1.493,t=2*v-1,r=1-.093*t*t+o;
    return [.151*sin(a)*r,headY-.014+.077*t+.018*(1-cos(a)),neckZ+.036+.161*cos(a)*r];
  };
  patch(glass,N,far?3:9,visor,[0,0,1]);
  if(!far){
    ball(helmet,0,headY-.098,neckZ+.068,.124,.049,.121);
    for(const v of [0,1])line(clad,.006,seq(N,u=>visor(u,v,.002)));
    for(const s of sides){
      ball(gun,s*.149,headY-.003,neckZ+.049,.009,.024,.024);
      ball(clad,s*.156,headY-.003,neckZ+.049,.007,.016,.016);
      ball(black,s*.027,headY-.099,neckZ+.184,.019,.009,.005);
      if(hi)line(gun,.006,seq(12,t=>[s*.116,headY-.117+.086*t,neckZ+.115-.197*t]));
    }
    for(const s of sides)line(sport?paint:gun,.009,seq(16,u=>[s*.047,headY+.151*sin(u*PI),neckZ+.012+.154*cos(u*PI)]));
    box(red,0,headY-.049,neckZ-.138,.091,.024,.013);

    line(steel,.008,seq(13,t=>[(t-.5)*.299,shoulder-.062,neckZ-.14+.047*(t*2-1)**2]));
    if(sport)for(const s of sides)line(black,.016,[[s*.113,shoulder-.031,neckZ-.119],[s*.095,hip+.187,neckZ-.17],[s*.137,hip+.042,-.258]]);
    if(gp||jog){
      // Day pack follows the rider's upper body.
      for(const s of sides)line(black,.019,[[s*.103,hip+.088,-.279],[s*.155,shoulder-.073,neckZ-.087],[s*.132,shoulder+.034,neckZ],[s*.118,shoulder-.048,neckZ+.127],[s*.15,hip+.133,-.097]]);
      ball(gp?clad:suit,0,hip+.243,neckZ-.154,.158,.197,.088);
      ball(black,0,hip+.177,neckZ-.21,.122,.081,.049);
      box(gun,0,hip+.251,neckZ-.238,.178,.018,.009);
    }
  }
}

for(const [key,def] of Object.entries(fleet)){
  if(process.argv[3]&&!process.argv[3].split(',').includes(key))continue;
  id=key;d=def;
  const doc=new Document(),buf=doc.createBuffer(),sc=doc.createScene(),counts=[];
  const variants=['hero','near','far'];
  if(d.parkable)variants.push('standNear','standFar');
  for(lod=d.play?0:1;lod<variants.length;lod++){
    hi=lod===0;far=lod===2||lod===4;P=[];N=[];A=[];W=[];I=[];wheel=0;
    if(d.series==='modelY')modelY({id,d,hi,far,patch,line,box,oval,plate});
    else if(id==='carrera')carrera({d,hi,far,patch,line,box,oval,plate,label});
    else if(id==='model3')model3({d,hi,far,patch,line,box,oval,plate,label});
    else if(d.bike)scooter(lod>2);
    else if(d.profile){
      // XA30 length includes the spare on the rear door. Centre the shorter
      // body ahead of the vehicle origin, keeping the physics hubs fixed.
      const offset=id==='rav4xa30'?.117:0;
      const body=offset?{...d,hz:d.hz-offset,wh:d.wh.map(([x,y,z])=>[x,y,z-offset])}:d;
      passenger({id,d:body,hi,far,patch,mesh,line,box,oval,label,plate});
      if(offset)for(let i=2;i<P.length;i+=3)P[i]+=offset;
    }
    else commercial({id,d,hi,far,patch,line,box,oval,label,plate});
    if(!d.bike)wheels();
    if(P.length!==N.length||P.length!==W.length*3||A.length!==W.length*4||![P,N,A].every(a=>a.every(Number.isFinite)))throw new Error(id);
    const acc=(a,t)=>doc.createAccessor().setType(t).setArray(a).setBuffer(buf);
    const pr=doc.createPrimitive().setAttribute('POSITION',acc(new Float32Array(P),'VEC3'))
      .setAttribute('NORMAL',acc(new Float32Array(N),'VEC3'))
      .setAttribute('_MAT',acc(new Float32Array(A),'VEC4')).setAttribute('_WHEEL',acc(new Uint8Array(W),'SCALAR'))
      .setIndices(acc(new Uint32Array(I),'SCALAR'));
    sc.addChild(doc.createNode(variants[lod]).setMesh(doc.createMesh().addPrimitive(pr)));
    counts.push(I.length/3);
  }
  await doc.transform(meshopt({encoder:MeshoptEncoder,level:'high',quantizePosition:14,quantizeNormal:10}));
  const bytes=await io.writeBinary(doc);
  writeFileSync('assets/cars/'+id+'.glb',bytes);
  console.log(id,counts.join('/'),Math.round(bytes.length/1024)+' KiB');
}
