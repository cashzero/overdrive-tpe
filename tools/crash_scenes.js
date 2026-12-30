// 撞機車測試場：dev_crash.html 與 tools/test_crash.mjs 共用的情境與步進。平坦 200 m 測試道，單位公尺、公里／時。
const BIKES=['duke','jog','gp','gogoro2','cygnus','jet'];
const LAB={
  scenes:{
    rear:{n:'追撞',d:'從正後方追撞行進中的機車',v:60,b:30,bikes:o=>[{z:0,yaw:0,v:o.b}]},
    side:{n:'路口側撞',d:'機車橫越路口，被車頭攔腰撞上',v:50,b:25,bikes:o=>[{x:-o.b/3.6*o.T,z:0,yaw:Math.PI/2,v:o.b}]},
    head:{n:'對撞',d:'機車逆向，正面相撞',v:45,b:35,bikes:o=>[{z:o.b/3.6*o.T,yaw:Math.PI,v:o.b}]},
    diag:{n:'斜角撞',d:'機車以 45° 切入車道',v:50,b:25,bikes:o=>{const s=o.b/3.6*o.T*Math.SQRT1_2;return[{x:-s,z:-s,yaw:Math.PI/4,v:o.b}]}},
    swipe:{n:'車側擦撞',d:'同向併行，車頭邊角擦到把手',v:55,b:30,off:.95,bikes:o=>[{z:0,yaw:0,v:o.b}]},
    nudge:{n:'低速輕碰',d:'停等紅燈時被後車輕碰',v:9,b:0,bikes:()=>[{z:0,yaw:0,v:0}]},
    group:{n:'連撞車陣',d:'停等區五台機車，一次撞進去',v:55,b:0,bikes:()=>[-1.2,-.4,.4,1.2].map((x,i)=>({x,z:i%2*.45,yaw:0,v:0})).concat([{x:0,z:2.7,yaw:0,v:0}])},
    park:{n:'路邊停放機車',d:'偏向路邊，斜切進一整排停好的機車',v:45,b:0,car:{x:-3.35,yaw:-.16},parked:()=>Array.from({length:12},(_,i)=>({x:-5.05,z:i*.86-2,a:-Math.PI/2}))},
    domino:{n:'骨牌',d:'低速頂到機車格第一台，看整排怎麼倒',v:15,b:0,car:{x:-5.05},parked:()=>Array.from({length:14},(_,i)=>({x:-5.05,z:i,a:Math.PI/2}))},
    wall:{n:'撞向護欄',d:'側撞後把機車推向右側鋼板護欄',v:60,b:20,car:{x:-3.4},wall:1,bikes:o=>[{x:-3.8,z:0,yaw:-.5,v:o.b}]}
  },
  P:{scene:'rear',car:'altis',bike:'duke',v:60,b:30,off:0,brake:1,seed:1},car:null,agents:[],parked:[],t:0,acc:0,hitT:-1,S:null,
  flat(){GND.q=(x,z,yh,o={})=>{o.y=0;o.nx=0;o.ny=1;o.nz=0;o.surf=0;o.ro=0;o.jn=null;o.rb=null;return o};GND.walk=()=>0;GND.terr=()=>0},
  agent(k,o,i){const D=FLEET[k],v=(o.v||0)/3.6,a=Object.create(Agent.prototype);return Object.assign(a,{id:900+i,k,D,col:new T.Color(D.cols?.[0]||D.col),x:o.x||0,y:0,z:o.z||0,yaw:o.yaw||0,fx:Math.sin(o.yaw||0),fz:Math.cos(o.yaw||0),v,vx:Math.sin(o.yaw||0)*v,vz:Math.cos(o.yaw||0)*v,wy:0,gr:0,lean:0,spin:0,st:0,mode:0,br:0,turn:0,dt:0,m:D.mass,Iy:D.mass*D.hz*D.hz*1.4,e:{t:'A'}})},
  // T：從起點到碰撞點的時間
  reset(p={}){const P=Object.assign(this.P,p),S=this.scenes[P.scene],T0=1.1;RAGDOLL.clear();_rid=_bid=0;TRF.a.length=0;COL.m=new Cells();WD.walls.m=new Cells();COL.c0=WD.walls.c0=-1;PARK.near=[];PARK.dirty=0;
    const spec=carSpec(P.car),c=this.car=new Car(spec);const v=P.v/3.6,yaw=S.car?.yaw||0,gap=spec.hz+.93;c.place((S.car?.x||0)+(P.off||S.off||0)-Math.sin(yaw)*(v*T0+gap),0,-Math.cos(yaw)*(v*T0+gap),yaw,v);c.pp=c.p.clone();c.pq=c.q.clone();
    const o={...P,T:T0},rel=S.bikes?.(o)||[];
    // 騎行中的機車倒推到起點；同向者直接減去行程
    rel.forEach((b,i)=>{const k=rel.length>1?BIKES[(BIKES.indexOf(P.bike)+i)%6]:P.bike;const w=(b.v||0)/3.6;const fwd=P.scene==='rear'||P.scene==='swipe'||P.scene==='wall';TRF.a.push(this.agent(k,{...b,x:(b.x||0)-(fwd?Math.sin(b.yaw)*w*T0:0),z:(b.z||0)-(fwd?Math.cos(b.yaw)*w*T0:0)},i))});
    this.agents=TRF.a.slice();this.rec=null;this.parked=(S.parked?.(o)||[]).map((q,i)=>{const k=PARK_MODELS[i%PARK_MODELS.length],d={x:q.x,z:q.z,y:0,a:q.a,k,c:new T.Color(PARK_COLORS[(i*3+1)%PARK_COLORS.length]),st:.42,pv:i*37%997};d.i=i;d.cl=addCol(d.x,d.z,.42,0,{br:2.5,ms:110,d,bk:1});PARK.near.push(d);return d});
    if(S.wall){const x=-6.1;WD.walls.add(x,-30,x,60,{x,z:-30,X:x,Z:60,nx:1,nz:0,y0:-.2,y1:.9})}
    this.S=S;this.t=0;this.acc=0;this.hitT=-1;this.v0=v;this.s={carDv:0,bikeMax:0,riderMax:0,bikeDist:0,riderDist:0,head:0,vmin:P.v,bikeTop:0,riderTop:0,land:[]};RAGDOLL.onLand=(d,m)=>{if(d.from===this.car)this.s.land.push(m)};this.o0=null;CRASH.onEvent=(t,e)=>this.event(t,e);
    c.onHit=()=>{};this.rec={h:1/120,n:0,T:[],car:this.track(this.car,'car',12),ev:[],fx:[],ct:[],sp:[],ms:0,done:false};this.maps=new Map();this.capture();return this},
  event(t,e){if(t==='wake'&&this.hitT<0){this.hitT=this.t;this.o0={x:e.x,z:e.z}}if(t==='car')this.s.carDv+=e.dv;if(t==='land'||t==='car'&&e.dv<.15){}else this.rec?.ev.push({t:this.t,k:t,dv:e.dv||0,x:e.x,y:e.y,z:e.z});this.onEvent?.(t,e)},
  // ── 錄影：每 1/120 秒存一次姿態，測試頁只讀這份紀錄，所以能倒退、慢放、逐格
  track(o,kind,w){const t={o,kind,w,f0:this.rec?.n||0,d:[]};this.rec?.T.push(t);return t},
  capture(){const R=this.rec,A=(o,k,w)=>{let t=this.maps.get(o);if(!t)this.maps.set(o,t=this.track(o,k,w));return t.d},r={},c=this.car;let vb=null,vr=null;
    const s=_labQ.set(0,-c.hcg,0).applyQuaternion(c.q);R.car.d.push(c.p.x+s.x,c.p.y+s.y,c.p.z+s.z,c.q.x,c.q.y,c.q.z,c.q.w,c.W[0].st||0,c.W[0].sp||0,c.W[2].sp||0,c.inp.b||0,c.v.length());
    for(const a of this.agents)if(!a.down)A(a,'agent',6).push(a.x,a.y,a.z,a.yaw,a.spin,a.v);
    for(const e of CRASH.bikes){if(e.idle)continue;e.root(r);const b=e.b;A(e,'bike',13).push(r.x,r.y,r.z,b.qx,b.qy,b.qz,b.qw,e.spin,e.st,b.x,b.y,b.z,b.spd());vb??=b.spd()}
    for(const d of RAGDOLL.list){const q=A(d,'doll',78);for(const b of d.B)q.push(b.x,b.y,b.z,b.qx,b.qy,b.qz,b.qw);q.push(d.B[1].spd());vr??=d.B[1].spd()}
    for(const p of RAGDOLL.props){const b=p.b;A(p,'prop',7).push(b.x,b.y,b.z,b.qx,b.qy,b.qz,b.qw)}
    // 還沒被撞到之前，機車與騎士同速
    const v0=this.agents[0]?.v||0;R.sp.push(c.v.length()*3.6,(vb??v0)*3.6,this.agents.length?(vr??v0)*3.6:NaN);
    const C=[];for(let i=0;i<CRASH.n;i++){const k=CRASH.C[i];if(k.jn>0)C.push(k.x,k.y,k.z,k.nx,k.ny,k.nz,k.jn)}R.ct.push(C);R.n++},
  // 一直算到全部靜止（或滿 T 秒）；budget 為本次可用毫秒
  simulate(budget=1e9,T=12){const R=this.rec,t0=performance.now();if(!R||R.done)return true;let k=0;while(performance.now()-t0<budget){this.step(R.h);this.capture();k++;if(this.t>=T||this.hitT>=0&&this.t>this.hitT+1.5&&!CRASH.busy&&this.car.v.length()<.2||this.hitT<0&&this.t>4){R.done=true;break}}R.ms+=performance.now()-t0;return R.done},
  // 駕駛：撞擊前定速，撞擊後可選煞車
  step(dt){this.t+=dt;const c=this.car,I=c.inp;this.acc+=dt;const H=1/120;while(this.acc>=H-1e-9){this.acc-=H;c.pp.copy(c.p);c.pq.copy(c.q);const sp=c.v.dot(c.f),hit=this.hitT>=0;I.s=0;I.h=0;I.lockRev=1;
        if(hit&&this.P.brake){I.t=0;I.b=this.t-this.hitT>.25?1:0}else{I.b=0;I.t=clamp((this.v0-sp)*1.2)}
        c.step(H,2);if(!hit&&c.gr>1){const k=this.v0/Math.max(sp,.1);if(Math.abs(k-1)<.2)c.v.multiplyScalar(k)}c.walls(_labT);c.posts(_labP)}
    for(const a of TRF.a)if(!a.down){a.x+=a.vx*dt;a.z+=a.vz*dt;a.spin=(a.spin+a.v*dt/a.D.r)%TAU}else a.dt+=dt;
    RAGDOLL.step(dt,[c],1);this.measure()},
  measure(){const s=this.s,o=this.o0;if(!o)return;for(const e of CRASH.bikes){if(e.idle)continue;s.bikeTop=Math.max(s.bikeTop,e.b.spd()*3.6);s.bikeMax=Math.max(s.bikeMax,e.b.y-.42);s.bikeDist=Math.max(s.bikeDist,Math.hypot(e.b.x-o.x,e.b.z-o.z))}
    for(const d of RAGDOLL.list){const b=d.B[1];s.riderTop=Math.max(s.riderTop,b.spd()*3.6);s.riderMax=Math.max(s.riderMax,d.maxY);s.riderDist=Math.max(s.riderDist,Math.hypot(b.x-o.x,b.z-o.z))}s.vmin=Math.min(s.vmin,this.car.v.length()*3.6)}
};
const _labT=[],_labP=[],_labQ=new T.Vector3();
