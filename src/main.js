// ───────── 輸入 ─────────
const INP={k:{},p:new Set(),t:0,b:0,s:0,h:0,pad:null,touch:null,mx:0,my:0,lx:0,ly:0,src:'kb'};
const KEYS={thr:['KeyW','ArrowUp'],brk:['KeyS','ArrowDown'],lf:['KeyA','ArrowLeft'],rt:['KeyD','ArrowRight'],hb:['Space'],horn:['KeyH'],look:['KeyV']};
const kd=a=>KEYS[a].some(c=>INP.k[c]);
function initInput(){
  addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'&&e.target.type==='text')return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Tab','Enter'].includes(e.code))e.preventDefault();if(e.repeat)return;INP.src='kb';INP.k[e.code]=1;AUD.wake();UI.key(e.code)});
  addEventListener('keyup',e=>{INP.k[e.code]=0});addEventListener('blur',()=>{INP.k={};if(INP.touch)Object.assign(INP.touch,{t:0,b:0,h:0,left:0,right:0});if(GAME.state==='play'&&!GAME.auto)UI.pause()});
  const cv=$('#gl');let dn=0;cv.addEventListener('pointerdown',e=>{AUD.wake();if(GAME.state==='title'){UI.key('Enter');return}dn=1;cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointerup',()=>dn=0);cv.addEventListener('pointermove',e=>{if(dn){INP.mx+=e.movementX;INP.my+=e.movementY;INP.lookT=2.2}});cv.addEventListener('wheel',e=>{INP.wh=(INP.wh||0)+Math.sign(e.deltaY)},{passive:true})}
const PADB=[[0,'pA'],[1,'pB'],[2,'pX'],[3,'pY'],[4,'pLB'],[5,'pRB'],[8,'pBack'],[9,'pStart'],[12,'pU'],[13,'pD'],[14,'pL'],[15,'pR'],[11,'pRS']];
function readInput(){let t=kd('thr')?1:0,b=kd('brk')?1:0,s=(kd('rt')?1:0)-(kd('lf')?1:0),h=kd('hb')?1:0;INP.lookB=kd('look');INP.horn=kd('horn');let an=false;
  const g=[...(navigator.getGamepads?.()||[])].find(Boolean);if(g){const pv=INP.pb??=[];const ax=g.axes[0]||0;const x=Math.abs(ax)<.09?0:Math.sign(ax)*Math.pow((Math.abs(ax)-.09)/.91,1.35);const rt=g.buttons[7]?.value||0,lt=g.buttons[6]?.value||0;if(rt>.03||lt>.03||x)INP.src='pad';if(INP.src==='pad'){t=Math.max(t,rt);b=Math.max(b,lt);if(x){s=x;an=true}h=Math.max(h,g.buttons[0]?.pressed&&GAME.state==='play'?1:0);INP.horn||=g.buttons[10]?.pressed;INP.lookB||=g.buttons[11]?.pressed;const rx=g.axes[2]||0,ry=g.axes[3]||0;if(Math.hypot(rx,ry)>.18){INP.mx+=rx*11;INP.my+=ry*6;INP.lookT=1}}
    for(const[i,n]of PADB){const d=g.buttons[i]?.pressed;if(d&&!pv[i]){INP.src='pad';AUD.wake();UI.key(n)}pv[i]=d}INP.gp=g}
  const c=INP.touch;if(c){if(c.t)t=1;if(c.b)b=1;if(c.h)h=1;if(c.left||c.right){s=c.right-c.left;an=false}}
  INP.s=s;INP.analog=an;INP.t=t;INP.b=b;INP.h=h}
function rumble(a,b,ms){if(INP.src==='pad'&&INP.gp?.vibrationActuator)INP.gp.vibrationActuator.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:clamp(a),weakMagnitude:clamp(b)}).catch(()=>{})}
// ───────── 相機 ─────────
const CAM={mode:0,yaw:0,p:V3(),l:V3(),sh:0,ox:0,oy:0,fov:62,d:5.4,kind:'drive',orb:{a:.6,e:.13,d:6.2},dd:0,init:0};
const CMODES=['跟車（近）','跟車（遠）','引擎蓋','保險桿'];
const BIKE_MODES=['跟車（近）','跟車（遠）','騎士視角','前輪視角'];
function camStep(dt,car,P,Qt){const c=GL.cam,f=_cf.set(0,0,1).applyQuaternion(Qt),u=_cu.set(0,1,0).applyQuaternion(Qt),v=car.v,sp=car.spd;const kd0=CAM.kind;
  if(kd0==='orbit'||kd0==='photo'){const o=CAM.orb,gar=GAME.state==='garage';if(kd0==='orbit'){if(o.sw){o.st=(o.st||0)+dt;o.a+=Math.cos(o.st*.10)*.10*o.sw*dt}else o.a+=dt*(o.auto??.08)}o.a-=INP.mx*.006;o.e=clamp(o.e+INP.my*.004,gar?.03:-.12,gar?.65:1.35);if(INP.wh)o.d=clamp(o.d*(1+INP.wh*.1),2.6,gar?8.2:40);INP.mx=INP.my=INP.wh=0;const t=_ct.copy(P).addScaledVector(u,.55);t.x+=(o.px||0);t.y+=(o.py||0);t.z+=(o.pz||0);const ce=Math.cos(o.e);c.position.set(t.x+Math.sin(o.a)*ce*o.d,t.y+Math.sin(o.e)*o.d,t.z+Math.cos(o.a)*ce*o.d);const gy=gar?0:GND.q(c.position.x,c.position.z,c.position.y+1,_cg).y;if(c.position.y<gy+.25)c.position.y=gy+.25;c.up.set(0,1,0);c.lookAt(t);if(o.sx){c.updateMatrixWorld();c.translateX(o.sx*o.d*.16)}if(o.roll)c.rotateZ(o.roll);fovTo(c,o.fov||42,dt,20);CAM.init=0;return}
  if(kd0==='fly'){const o=CAM.fly;o.t+=dt;o.fn(o.t,c);fovTo(c,o.fov||50,dt,20);CAM.init=0;return}
  if(INP.lookT>0){INP.lookT-=dt;CAM.ox=clamp(CAM.ox-INP.mx*.005,-PI,PI);CAM.oy=clamp(CAM.oy+INP.my*.003,-.25,.7)}else{CAM.ox=damp(CAM.ox,0,4,dt);CAM.oy=damp(CAM.oy,0,4,dt)}INP.mx=INP.my=0;INP.wh=0;
  const sh=CAM.sh=Math.max(0,CAM.sh-dt*2.4);const t=U.uTime.value;const rough=(car.gr&&car.W[2].surf===2?.35:0)+sstep(50,95,sp)*.16;const k=sh*sh*.30+rough*.05*clamp(sp/14);const jx=(Math.sin(t*61)+Math.sin(t*43.7))*.5*k,jy=(Math.sin(t*53.3)+Math.sin(t*37.1+1))*.5*k;
  CAM.jt=(CAM.jt??9)+dt;const jp=CAM.jt<.4?CAM.jk*Math.sin(CAM.jt*75)*Math.exp(-CAM.jt*20)*.0045:0; // 伸縮縫的短促震動
  CAM.rt=(CAM.rt??9)+dt;const rp=CAM.rt<.28?CAM.rk*Math.sin(CAM.rt*105)*Math.exp(-CAM.rt*26):0; // 減速帶的高頻連續震動
  if(CAM.mode>=2){const hood=CAM.mode===2;const d=car.d;_ct.copy(P).addScaledVector(u,hood?d.hy-car.hcg+.02:.62-car.hcg).addScaledVector(f,hood?(d.bike?.22:.12):d.hz*.96);c.position.copy(_ct);const l=_cl.copy(f);if(INP.lookB)l.negate();if(CAM.ox)l.applyAxisAngle(_cy,CAM.ox);c.up.copy(u);c.position.y+=jy*.25+rp*.018;c.lookAt(_ct.add(l));c.rotateZ(clamp(-car.latG*.012,-.02,.02)+rp*.0018);c.rotateX(jp+rp*.0055);fovTo(c,68+sstep(10,85,sp)*16,dt,4);CAM.init=0;return}
  const far=CAM.mode===1;
  // Orbit uses a narrow field of view. Start the chase camera at its driving
  // FOV so the bumper is visible immediately after selecting a car.
  if(!CAM.init&&!car.d.bike){
    CAM.dd=0;
    const fov=far?56:60;
    if(c.fov<fov){c.fov=fov;c.updateProjectionMatrix()}
  }
  const fh=Math.atan2(f.x,f.z);let ty=fh;if(sp>5){const vy=Math.atan2(v.x,v.z);const back=v.dot(f)<-1;if(!back)ty=fh+clamp(wrapA(vy-fh),-1.1,1.1)*.55}if(!CAM.init){CAM.yaw=ty;CAM.pt=0;CAM.init=1;CAM.dy=0;CAM.lg=0}CAM.yaw+=wrapA(ty-CAM.yaw)*(1-Math.exp(-dt*lerp(4.2,7.5,sstep(5,40,sp))));
  const pt=Math.asin(clamp(f.y,-.6,.6));CAM.pt=damp(CAM.pt,pt,5,dt);CAM.lg=damp(CAM.lg,car.lonG,3,dt);
  // Measure the close follow distance from the bumper. Tall cars also raise
  // the camera, so allow extra room to see the bottom of the rear valance.
  const near=car.d.hz+3.65+Math.max(0,car.d.hy-1.52)*1.48;
  const D=(car.d.bike?(far?5.7:3.95):(far?7.4:near))+sstep(0,75,sp)*.7+CAM.lg*.32,H=(far?2.15:1.42);
  const a=CAM.yaw+CAM.ox+(INP.lookB?PI:0);const el=.06+CAM.oy-CAM.pt*.82;const ce=Math.cos(el);const tx=P.x,tz=P.z,tyy=P.y+.62+Math.max(0,car.d.hy-1.52)*.94;
  let dx=-Math.sin(a)*ce,dz=-Math.cos(a)*ce,dy=Math.sin(el);let dist=D;const L=_wl;WD.walls.near(tx,tz,D+1,L);for(const w of L){if(tyy>w.y1||tyy+H<w.y0||w.bar)continue;const ex=w.X-w.x,ez=w.Z-w.z;const den=dx*ez-dz*ex;if(Math.abs(den)<1e-6)continue;const q=((w.x-tx)*ez-(w.z-tz)*ex)/den,r=((w.x-tx)*dz-(w.z-tz)*dx)/den;if(q>0&&q<dist+.4&&r>-.02&&r<1.02)dist=Math.max(1.6,q-.4)}
  CAM.dd=dist<CAM.dd||!CAM.dd?dist:damp(CAM.dd,dist,3,dt);const dd=CAM.dd;c.position.set(tx+dx*dd,tyy+dy*dd+H*(dd/D)*.62+.28,tz+dz*dd);const g=GND.q(c.position.x,c.position.z,c.position.y+.6,_cg);if(c.position.y<g.y+.5)c.position.y=g.y+.5;
  c.position.x+=jx*.3;c.position.y+=jy*.3+rp*.028;const la=4.2;_ct.set(tx-dx*la,tyy+.42-dy*la*.75,tz-dz*la);c.up.set(0,1,0);c.lookAt(_ct);c.rotateZ(clamp(-car.latG*.016,-.03,.03)+jx*.02+rp*.0014);c.rotateX(jp*.5+rp*.0038);fovTo(c,(far?56:60)+sstep(8,92,sp)*21,dt,3.2)}
const _cf=V3(),_cu=V3(),_ct=V3(),_cl=V3(),_cy=V3(0,1,0),_cg={},_wl=[];
function fovTo(c,f,dt,k){const n=damp(c.fov,f,k,dt);if(Math.abs(n-c.fov)>.004){c.fov=n;c.updateProjectionMatrix()}}
// ───────── 天氣 ─────────
const WX={over:.35,wet:0,rain:0,haze:1,tg:'clear',T:{clear:{over:.18,wet:0,rain:0,haze:1},cloudy:{over:.72,wet:.0,rain:0,haze:1.5},drizzle:{over:.86,wet:.75,rain:.35,haze:2.2},storm:{over:1,wet:1,rain:1,haze:3},after:{over:.38,wet:.85,rain:0,haze:1.4}},N:{clear:'晴',cloudy:'多雲',drizzle:'毛毛雨',storm:'午後雷陣雨',after:'雨後'},next:200,fl:0,rainOn:0, /* 雨天暫停安排，改 1 恢復 */
  dry(k){return this.rainOn?k:({drizzle:'cloudy',storm:'cloudy',after:'clear'}[k]||k)},
  set(k,now){k=this.dry(k);this.tg=k;if(now){const t=this.T[k];this.over=t.over;this.wet=t.wet;this.rain=t.rain;this.haze=t.haze}},
  step(dt){const t=this.T[this.tg];const m=(a,b,r)=>a+clamp(b-a,-r*dt,r*dt);this.over=m(this.over,t.over,.03);this.rain=m(this.rain,this.over>.7||t.rain<this.rain?t.rain:0,.05);this.wet=m(this.wet,t.wet,t.wet>this.wet?.035*this.rain*2+.004:.008);this.haze=m(this.haze,t.haze,.05);
    if(!GAME.ev&&SET.wx==='auto'){this.next-=dt;if(this.next<0){this.next=170+Math.random()*200;const S={clear:['cloudy','clear','cloudy'],cloudy:['drizzle','storm','clear'],drizzle:['after','storm'],storm:['after'],after:['clear','cloudy']}[this.tg];this.tg=this.dry(S[Math.random()*S.length|0])}}
    if(this.rain>.8&&Math.random()<dt*.045){this.fl=1;AUD.thunder?.()}this.fl=Math.max(0,this.fl-dt*3.2);U.uFlash.value=this.fl>0?this.fl*(.4+.6*Math.random())*.9:0;U.uWet.value=this.wet;U.uRain.value=this.rain}};
// ───────── 遊戲主體 ─────────
const H=1/120,_tp=[],_cp=[];
const GAME={state:'boot',tod:15.6,todRate:1/115,car:null,view:null,riv:[],lights:0,rew:[],rewT:0,ts:1,dirt:0,
  onBreak(c,car){if(car===this.car){SK?.add('smash',c.ms>150?60:30,'撞飛路邊物');AUD.hit(.35,0)}},
  setCar(id,col,at,trim,tire,susp){const p=this.car;const pos=at||(p?[p.p.x,p.p.y-p.hcg,p.p.z,p.yaw]:[0,0,0,0]);const spec=carSpec(id,trim??PRO.d?.trim?.[id],tire??PRO.d?.tire?.[id],susp??PRO.d?.susp?.[id]);const paint=col||PRO.d.paint[id]||spec.col;const c=this.car=new Car(spec);c.id=id;c.trim=spec.trim;c.tire=spec.tire;c.susp=spec.susp;if(this.view&&this.view.id===id&&this.view.root.parent){this.view.setPaint(paint);this.view.setPlate(plateOf(id))}else{if(this.view){this.view.dispose()}this.view=new CarView(id,{col:paint})}c.place(...pos);c.pp=c.p.clone();c.pq=c.q.clone();c.onHit=(j,x,y,z,kind,ag)=>this.hit(c,j,x,y,z,kind,ag);c.onJoint=(q,i)=>this.joint(c,q,i);c.onRumble=(q,k,i)=>this.rumbleStrip(c,q,k,i);this.rew.length=0;CAM.init=0;AUD.setCar(spec);return c},
  hit(c,j,x,y,z,kind,ag){if(this.hT>U.uTime.value-.09)return;this.hT=U.uTime.value;const k=clamp(j/9);CAM.sh=Math.min(1,CAM.sh+k*.9+.1);AUD.hit(k,kind);rumble(k,k,160);if(kind!==2)FX.burst(x,y,z,4+k*22|0,c.v.x,c.v.z);if(kind!==2&&j>2.2)SK.crash(j);if(kind===3&&ag&&j>3)this.st.crash=(this.st.crash||0)+1;
    // 玩家騎機車遭受猛烈撞擊時，車體倒下且騎士飛出，數秒後自動扶起
    if(c.d.bike&&!c.down&&kind!==0&&j>4.2){
      const side=(x-c.p.x)*c.l.x+(z-c.p.z)*c.l.z>0?-1:1;
      c.down=2.6;c.downSide=side;
      c.v.y=Math.max(c.v.y,1.1+clamp(j*.18,0,3.2));
      c.w.addScaledVector(c.f,side*clamp(4.2+j*.35,4.2,9.5));
      // 車被擋下來，人依原本的速度繼續往前飛
      const r=c.root();RAGDOLL.spawnRider({id:c.id,col:this.view?.u?.uP1?.value,x:r.x,y:r.y,z:r.z,q:c.q,vx:c.v.x+c.f.x*j*.8,vy:.4,vz:c.v.z+c.f.z*j*.8});
    }},
  // 壓過伸縮縫：前後軸各一下，聲音、鏡頭與手把同步；左右輪只算一次
  joint(c,q,i){const a=i>>1,t=U.uTime.value,k=c.jT??=[[],[]];if(!c.W[i].on||k[a][0]===q&&t-k[a][1]<.5)return;k[a]=[q,t];const v=q.k*sstep(1.5,24,c.spd);if(v<.05)return;AUD.joint(v,a);CAM.jk=v*(a?.8:1);CAM.jt=0;rumble(v*.22,v*.5,50)},
  // 壓過減速帶：每條標線前後軸各觸發一次短促震動，同軸同條去重
  rumbleStrip(c,q,idx,i){const a=i>>1,t=U.uTime.value,k=c.rT??=[[],[]];if(!c.W[i].on||k[a][0]===q&&k[a][1]===idx&&t-k[a][2]<.35)return;k[a]=[q,idx,t];const st=clamp(.072/(c.su?.x0||.072),.85,1.25),v=sstep(1.2,22,c.spd)*st;if(v<.05)return;AUD.rumble(v,a,c.spd);CAM.rk=v*(a?.85:1);CAM.rt=0;rumble(v*.32,v*.65,38)},
  st:{},
  place(x,z,yaw,y){const n=NAV.nearest(x,z,y??null,e=>e.t!=='F'&&e.t!=='R',120);let Y=y;if(Y==null){const g=GND.q(x,z,n?n.y+1.5:GND.terr(x,z)+2);Y=g.y}this.car.place(x,Y,z,yaw);this.car.down=0;this.car.pp.copy(this.car.p);this.car.pq.copy(this.car.q);CAM.init=0;CAM.dd=0;this.rew.length=0;GL.prevVP=null;TRF.a.length=0;RAGDOLL.clear();TRF.fill=1;for(let i=0;i<60;i++)stepTraffic(.03,this.car,[this.car]);TRF.fill=0;fillInst(this.car.p,true);WD.forest.fill(this.car.p,true);PARK.dirty=1},
  // 放到最近道路
  reset(){const c=this.car;if(this.ev?.route){const r=this.ev.route,i=r.near(c.p.x,c.p.z).i,p=r.at(i);this.place(p.x,p.z,Math.atan2(p.tx,p.tz),p.y);this.car.v.set(p.tx*8,0,p.tz*8);return}const n=NAV.nearest(c.p.x,c.p.z,c.p.y,e=>!'FR'.includes(e.t),500)||NAV.nearest(c.p.x,c.p.z,null,e=>!'FR'.includes(e.t),900);if(!n)return;let d=c.f.x*n.tx+c.f.z*n.tz>0?1:-1;const q=lanePos(n.e,d,d>0?n.s:n.e.L-n.s,0,{});this.place(q.x,q.z,Math.atan2(q.tx,q.tz),q.y)},
  rec(){const c=this.car;const r=this.rew;r.push([c.p.x,c.p.y,c.p.z,c.q.x,c.q.y,c.q.z,c.q.w,c.v.x,c.v.y,c.v.z,c.w.x,c.w.y,c.w.z,c.gear,this.ev?.snap?.()]);if(r.length>240)r.shift()},
  rewind(){if(this.rw||this.rew.length<12||this.state!=='play'||this.ev?.noRew)return;this.rw={n:Math.min(this.rew.length-1,64)};SK.lose(1);AUD.rew?.();this.st.rew=(this.st.rew||0)+1},
  stepRewind(dt){const w=this.rw,r=this.rew,c=this.car;c.down=0;w.a=(w.a||0)+dt*44;while(w.a>=1&&w.n>0&&r.length>1){w.a--;w.n--;r.pop()}const s=r[r.length-1];c.pp.copy(c.p);c.pq.copy(c.q);c.p.set(s[0],s[1],s[2]);c.q.set(s[3],s[4],s[5],s[6]);c.v.set(s[7],s[8],s[9]);c.w.set(s[10],s[11],s[12]);c.gear=s[13];c.axes();for(const W of c.W){W.om=c.v.dot(c.f)/c.d.r;W.sk=null}FXs.fade=.12;FXs.sat=.35;if(w.n<=0||r.length<=1){this.rw=null;c.resetControls();FXs.fade=0;FXs.sat=1;if(s[14])this.ev?.restore?.(s[14]);CAM.init=0;c.pp.copy(c.p);c.pq.copy(c.q)}},
  // 每個物理步進處理一次按鍵，點按幅度不受畫面更新率影響。
  driveInput(dt){
    const c=this.car,I=c.inp,s=INP.s;
    if(c.down>0){I.t=0;I.b=1;I.h=0;I.s=0;I.lockRev=1;return}
    I.t=this.lock?0:INP.t;I.b=this.lock?1:INP.b;I.h=this.lock?1:INP.h;I.lockRev=!!this.lock;
    if(INP.analog){
      c.str=damp(c.str,s,22,dt);
      I.s=c.str;
    }else{
      // 鍵盤與觸控共用漸進轉向，回正和換向比入彎快。
      const fast=sstep(6,38,c.spd);
      const rate=!s?10:c.str*s<0?12:lerp(5,3.5,fast);
      c.str+=clamp(s-c.str,-rate*dt,rate*dt);
      I.s=c.str*lerp(.72,1,Math.abs(c.str));
    }
  },
  sim(dt){const c=this.car,all=this.all??=[];all.length=0;all.push(c);for(const r of this.riv)all.push(r.car);const wet=U.uWet.value;for(const q of all){q.pp.copy(q.p);q.pq.copy(q.q);for(const w of q.W)w.wet=wet}
    if(EV.apd&&!this.lock)EV.apd.step(dt,all);
    else this.driveInput(dt);
    for(const r of this.riv)if(!this.lock)r.drv.step(dt,all);else{r.car.inp.t=0;r.car.inp.b=1;r.car.inp.lockRev=1}
    for(const q of all){q.step(dt,2);const n=Math.max(1,Math.ceil(q.spd*dt/1.1));q.walls(_tp);q.posts(_cp)}
    if(c.down>0){c.down-=dt;if(c.down<=0){c.down=0;const g=GND.q(c.p.x,c.p.z,c.p.y+1.2);c.place(c.p.x,g.y,c.p.z,c.yaw,0);c.pp.copy(c.p);c.pq.copy(c.q)}}
    for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const A=all[i],B=all[j];if(Math.abs(A.p.x-B.p.x)>6||Math.abs(A.p.z-B.p.z)>6)continue;const a=A.b2(),b=B.b2(),h=carHit(a,b);if(h){A.p.x+=h.nx*h.p*.5;A.p.z+=h.nz*h.p*.5;B.p.x-=h.nx*h.p*.5;B.p.z-=h.nz*h.p*.5;const J=resolveHit(a,b,h,.15,.2);if(J/A.m>.5&&(i===0))A.onHit?.(J/A.m,h.x,A.p.y,h.z,4)}}
    if(c.p.y<-1.7-.2&&GND.terr(c.p.x,c.p.z)<-1.2||c.p.y<-30){UI.toast('落水了，已拖回路上');this.reset()}else if(c.upsd>2.2)this.reset()},
  // 每輪輪胎特效與音訊參數
  wheelFX(dt,q,near){const wet=U.uWet.value;let sk=0,dirt=0;for(let i=0;i<4;i+=q.d.bike?2:1){const w=q.W[i];if(!w.on){w.sk=null;continue}const s=w.s,sp=q.spd;const x=w.gp.x,y=w.gp.y,z=w.gp.z;if(w.surf===2){dirt++;w.sk=null;if(near&&sp>4&&Math.random()<dt*sp*1.1)FX.smoke(x,y+.1,z,q.v.x,q.v.z,.6,[.72,.58,.40]);continue}
      if(s>1.35&&sp>2){const k=clamp((s-1.35)*.6);sk=Math.max(sk,k);FX.skid(w,x,y,z,0,1,0,q.l.x,q.l.z,q.d.ww*.46,k*.55*(1-wet*.7));if(near&&Math.random()<dt*42*k*(1-wet*.55))FX.smoke(x,y+.12,z,q.v.x,q.v.z,.55+k*.65*(1-wet*.4))}else w.sk=null;
      if(near&&wet>.35&&sp>13&&i>1&&Math.random()<dt*sp*.75*wet)FX.add({x,y:y+.15,z,vx:q.v.x*.45+(Math.random()-.5)*2,vy:1+sp*.03,vz:q.v.z*.45+(Math.random()-.5)*2,s:.25,gs:2.6,life:.55,a:.13*wet,r:Math.random()*6,kind:0})}return{sk,dirt}},
};
// ───────── 車庫展間場景（清水模＋木格柵建築展間、懸吊棚燈與專用柔光反射貼圖） ─────────
const GARAGE={scene:null,env:null,init(){if(this.scene)return;const sc=this.scene=new T.Scene(),R=RNG(42);
  sc.background=new T.Color(0x283133);
  const mkT=(w,h,fn,srgb=1,rx=1,ry=rx)=>{const c=mkC(w,h);fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=GL.aniso||4;if(rx>1||ry>1){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry)}return t};
  const mat=(o,k='gar')=>patch(new T.MeshStandardMaterial(o),{key:k,nosvf:1});
  // 1) 專用棚燈環境貼圖（明亮中性建築反射＋頂部與腰線柔光條，車漆與玻璃自然有光澤）
  {const es=new T.Scene(),tmp=[];const add=(g,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);es.add(o);tmp.push(g,m)};
    add(new T.SphereGeometry(30,24,12),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec3 vD;void main(){float y=vD.y;vec3 fl=vec3(.24,.27,.28),wl=vec3(.42,.46,.48),cl=vec3(.26,.30,.32);vec3 c=y<0.?mix(wl,fl,smoothstep(0.,-.35,y)):mix(wl,cl,smoothstep(0.,.55,y));gl_FragColor=vec4(c,1.);}'}),0,0,0);
    const bar=(w,h,col,x,y,z,rx,ry,rz)=>add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:col,side:T.DoubleSide}),x,y,z,rx,ry,rz);
    bar(3.4,14,new T.Color(4.2,4.0,3.7), 2.8,10,0, PI/2,0,0);
    bar(3.0,14,new T.Color(3.6,3.9,4.3),-2.8,10,0, PI/2,0,0);
    bar(10,1.4,new T.Color(2.6,2.5,2.4), 0,10.2, 5.8, PI/2,0,0);
    bar(10,1.4,new T.Color(2.4,2.5,2.7), 0,10.2,-5.8, PI/2,0,0);
    bar(20,1.2,new T.Color(1.45,1.42,1.38), 13,1.8,0, 0,-PI/2,0);
    bar(20,1.2,new T.Color(1.30,1.42,1.52),-13,1.8,0, 0, PI/2,0);
    bar(14,.8,new T.Color(1.5,1.15,.55), 0,1.4,-13, 0,0,0);
    bar(14,.9,new T.Color(1.3,1.4,1.5), 0,2.0, 13, 0,PI,0);
    this.env=GL.pm.fromScene(es,.016,.1,100,{size:128});
    for(const o of tmp)o.dispose()}
  // 2) 拋光清水模地磚地坪（y = -0.055，R = 11.4m）
  const flCol=mkT(1024,1024,(g,W)=>{g.fillStyle='#5c6569';g.fillRect(0,0,W,W);
    for(let y=0;y<4;y++)for(let x=0;x<4;x++){const v=R()*10-5;g.fillStyle=`rgb(${92+v|0},${101+v|0},${105+v|0})`;g.fillRect(x*256+2,y*256+2,252,252)}
    for(let i=0;i<16000;i++){const x=R()*W,y=R()*W,s=1+R()*4,a=.02+R()*.03;g.fillStyle=R()<.5?`rgba(255,255,255,${a})`:`rgba(0,0,0,${a})`;g.fillRect(x,y,s,s)}
    g.strokeStyle='rgba(36,42,45,.75)';g.lineWidth=3;
    for(let k=0;k<4;k++){const p=k*256+1.5;g.beginPath();g.moveTo(p,0);g.lineTo(p,W);g.moveTo(0,p);g.lineTo(W,p);g.stroke()}
    g.strokeStyle='rgba(255,255,255,.08)';g.lineWidth=1.5;
    for(let k=0;k<4;k++){const p=k*256+4;g.beginPath();g.moveTo(p,0);g.lineTo(p,W);g.moveTo(0,p);g.lineTo(W,p);g.stroke()}},1,5);
  const flRgh=mkT(512,512,(g,W)=>{g.fillStyle='#727272';g.fillRect(0,0,W,W);
    for(let y=0;y<4;y++)for(let x=0;x<4;x++){const v=96+R()*38|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x*128+2,y*128+2,124,124)}
    for(let i=0;i<5000;i++){const x=R()*W,y=R()*W,v=80+R()*75|0;g.fillStyle=`rgba(${v},${v},${v},.15)`;g.fillRect(x,y,3,3)}},0,5);
  const fl=new T.Mesh(new T.CircleGeometry(11.4,64),mat({map:flCol,roughnessMap:flRgh,roughness:.68,metalness:.10,envMapIntensity:1.1},'garFl'));
  fl.rotation.x=-PI/2;fl.position.y=-.055;fl.receiveShadow=true;sc.add(fl);
  // 3) 圓形展示轉盤（頂面 y = 0.0，拉絲鋁斜邊＋琥珀微光底環）
  const tbTex=mkT(1024,1024,(g,W)=>{const c=W/2;const rg=g.createRadialGradient(c,c,20,c,c,c);
    rg.addColorStop(0,'#7b8488');rg.addColorStop(.55,'#6b7478');rg.addColorStop(.90,'#586166');rg.addColorStop(1,'#464e52');
    g.fillStyle=rg;g.fillRect(0,0,W,W);
    for(let r=18;r<c;r+=3){g.strokeStyle=r%9?'rgba(255,255,255,.025)':'rgba(0,0,0,.035)';g.lineWidth=1.5;g.beginPath();g.arc(c,c,r,0,TAU);g.stroke()}
    for(let i=0;i<8000;i++){const x=R()*W,y=R()*W,a=R()*.032;g.fillStyle=R()<.5?`rgba(255,255,255,${a})`:`rgba(0,0,0,${a})`;g.fillRect(x,y,2,2)}
    g.strokeStyle='rgba(246,247,242,.26)';g.lineWidth=2.5;g.beginPath();g.arc(c,c,c*.955,0,TAU);g.stroke();
    g.strokeStyle='rgba(246,247,242,.10)';g.lineWidth=1.5;g.beginPath();g.arc(c,c,c*.885,0,TAU);g.stroke();
    for(let i=0;i<72;i++){const a=i/72*TAU,l=i%6?10:20;g.strokeStyle=i%6?'rgba(246,247,242,.22)':'rgba(255,176,32,.55)';g.lineWidth=i%6?1.5:2.8;g.beginPath();g.moveTo(c+Math.cos(a)*(c*.955-l),c+Math.sin(a)*(c*.955-l));g.lineTo(c+Math.cos(a)*c*.955,c+Math.sin(a)*c*.955);g.stroke()}});
  const tb=new T.Mesh(new T.CircleGeometry(3.35,72),mat({map:tbTex,roughness:.58,metalness:.08,envMapIntensity:.95},'garMap'));
  tb.rotation.x=-PI/2;tb.receiveShadow=true;sc.add(tb);
  const rimM=mat({color:0x96a0a6,roughness:.28,metalness:.82});
  const bevel=new T.Mesh(new T.CylinderGeometry(3.35,3.54,.055,72,1,true),rimM);
  bevel.position.y=-.0275;bevel.receiveShadow=true;sc.add(bevel);
  const ledRing=new T.Mesh(new T.TorusGeometry(3.565,.014,8,96),new T.MeshBasicMaterial({color:new T.Color(1.45,.88,.14)}));
  ledRing.rotation.x=PI/2;ledRing.position.y=-.040;sc.add(ledRing);
  // 4) 清水模建築環形展間牆面（R = 11.2m，高 4.95m，含嵌燈洗牆光暈與模板分縫）
  const wlTex=mkT(1024,512,(g,W,H)=>{const gr=g.createLinearGradient(0,0,0,H);
    gr.addColorStop(0,'#3b4448');gr.addColorStop(.14,'#5c666b');gr.addColorStop(.52,'#758085');gr.addColorStop(.82,'#5f696e');gr.addColorStop(.84,'#475054');gr.addColorStop(1,'#3e464a');
    g.fillStyle=gr;g.fillRect(0,0,W,H);
    // 天花板嵌燈投射在清水模牆面的柔和弧形洗牆光暈
    for(const cx of[128,384,640,896]){const sg=g.createRadialGradient(cx,H*.08,8,cx,H*.34,H*.52);
      sg.addColorStop(0,'rgba(255,248,236,.30)');sg.addColorStop(.45,'rgba(255,244,228,.12)');sg.addColorStop(1,'rgba(255,244,228,0)');
      g.fillStyle=sg;g.fillRect(cx-240,0,480,H)}
    for(let i=0;i<11000;i++){const x=R()*W,y=R()*H,a=R()*.026;g.fillStyle=R()<.5?`rgba(255,255,255,${a})`:`rgba(0,0,0,${a})`;g.fillRect(x,y,2,3)}
    // 清水模水平與垂直模板接縫＋拉桿圓孔
    g.strokeStyle='rgba(28,34,37,.45)';g.lineWidth=2;
    for(let x=0;x<W;x+=128){g.beginPath();g.moveTo(x+1,0);g.lineTo(x+1,H);g.stroke()}
    for(const y of[H*.28,H*.56,H*.83]){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
    g.fillStyle='rgba(26,32,35,.48)';
    for(let x=32;x<W;x+=64)for(const y of[H*.16,H*.42,H*.70]){g.beginPath();g.arc(x,y,2.8,0,TAU);g.fill()}
    g.fillStyle='rgba(255,255,255,.14)';g.fillRect(0,H*.834,W,2)},1,6,1);
  const wall=new T.Mesh(new T.CylinderGeometry(11.2,11.2,4.96,64,1,true),mat({map:wlTex,roughness:.84,metalness:.05,side:T.BackSide},'garMap'));
  wall.position.y=2.425;sc.add(wall);
  // 深灰金屬踢腳板＋牆腳溫和間接光
  const skirt=new T.Mesh(new T.CylinderGeometry(11.12,11.12,.14,64,1,true),mat({color:0x363e42,roughness:.45,metalness:.45,side:T.BackSide}));
  skirt.position.y=.015;sc.add(skirt);
  const cove=new T.Mesh(new T.TorusGeometry(11.09,.014,6,96),new T.MeshBasicMaterial({color:new T.Color(.95,.76,.46)}));
  cove.rotation.x=PI/2;cove.position.y=.095;sc.add(cove);
  // 12 根周邊建築鋼構柱（啞光深灰，帶低調暖琥珀側邊飾條，不再搶鏡）
  const colM=mat({color:0x3a4347,roughness:.52,metalness:.38});
  const colG=new T.BoxGeometry(.36,4.95,.46),capG=new T.BoxGeometry(.44,.16,.54),slitG=new T.PlaneGeometry(.032,3.8);
  const slitM=new T.MeshBasicMaterial({color:new T.Color(1.05,.88,.62)});
  for(let i=0;i<12;i++){const a=i/12*TAU,r=10.92;
    const cl=new T.Mesh(colG,colM);cl.position.set(Math.sin(a)*r,2.42,Math.cos(a)*r);cl.rotation.y=a;sc.add(cl);
    const cp=new T.Mesh(capG,rimM);cp.position.set(Math.sin(a)*r,.03,Math.cos(a)*r);cp.rotation.y=a;sc.add(cp);
    const sl=new T.Mesh(slitG,slitM);sl.position.set(Math.sin(a)*(r-.24),2.40,Math.cos(a)*(r-.24));sl.rotation.y=a+PI;sc.add(sl)}
  // 溫潤實木格柵背牆（四面主視覺區，搭配深色金屬框）
  const wdTex=mkT(512,512,(g,W,H)=>{g.fillStyle='#241d18';g.fillRect(0,0,W,H);
    for(let x=0;x<W;x+=16){const v=R()*16-8;g.fillStyle=`rgb(${168+v|0},${124+v|0},${82+v|0})`;g.fillRect(x+2,0,10,H);g.fillStyle='rgba(255,240,215,.18)';g.fillRect(x+2,0,2,H);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x+10,0,2,H)}});
  const wdM=mat({map:wdTex,roughness:.68,metalness:.05},'garMap'),wdG=new T.BoxGeometry(3.2,3.3,.10);
  const wdFrG=new T.BoxGeometry(3.34,3.44,.06);
  for(const deg of[15,105,195,285]){const a=deg*PI/180,r=10.88;
    const fr=new T.Mesh(wdFrG,colM);fr.position.set(Math.sin(a)*(r+.03),2.22,Math.cos(a)*(r+.03));fr.rotation.y=a+PI;sc.add(fr);
    const p=new T.Mesh(wdG,wdM);p.position.set(Math.sin(a)*r,2.22,Math.cos(a)*r);p.rotation.y=a+PI;sc.add(p)}
  // 背牆 TAIPEI OVERDRIVE 展間主視覺招牌（對準前側與後側鏡頭背景）
  const sgTex=mkT(1024,320,(g,W,H)=>{g.fillStyle='#1b2425';g.fillRect(0,0,W,H);
    g.strokeStyle='rgba(246,247,242,.32)';g.lineWidth=4;g.strokeRect(10,10,W-20,H-20);
    g.fillStyle='#0b5d3b';g.beginPath();g.roundRect(48,44,210,66,10);g.fill();
    g.strokeStyle='#f6f7f2';g.lineWidth=4;g.beginPath();g.roundRect(54,50,198,54,7);g.stroke();
    g.fillStyle='#f6f7f2';g.font='700 36px "Noto Sans TC",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('TAIPEI',153,78);
    g.textAlign='left';g.font='700 84px "WD XL Lubrifont TC","Noto Sans TC",sans-serif';g.fillStyle='#f2f5f2';g.fillText('OVERDRIVE',48,194);
    g.fillStyle='#ffb020';g.fillRect(48,252,W-96,8);g.fillRect(48,268,W-96,8)});
  const sgM=mat({map:sgTex,emissiveMap:sgTex,emissive:new T.Color(.42,.45,.42),roughness:.42,metalness:.20},'garSg');
  for(const a of[-2.42,.72]){const r=10.80,sb=new T.Mesh(new T.BoxGeometry(4.0,1.25,.12),sgM);
    sb.position.set(Math.sin(a)*r,2.25,Math.cos(a)*r);sb.rotation.y=a+PI;sc.add(sb)}
  // 5) 展間周邊擺設（工具櫃、輪圈展示架、室內清水模植栽，營造真實車庫比例感且絕不遮擋主角車）
  const addProp=(x,z,ry,fn)=>{const g=new T.Group();g.position.set(x,-.055,z);g.rotation.y=ry;fn(g);sc.add(g)};
  const cabM=mat({color:0x1b4d38,roughness:.38,metalness:.42});
  const topM=mat({color:0x8a9296,roughness:.55,metalness:.25});
  for(const a of[-1.65,1.48]){addProp(Math.sin(a)*9.6,Math.cos(a)*9.6,a+PI,g=>{
    const b=new T.Mesh(new T.BoxGeometry(1.9,.95,.62),cabM);b.position.y=.475;g.add(b);
    const tp=new T.Mesh(new T.BoxGeometry(1.98,.06,.68),topM);tp.position.y=.98;g.add(tp);
    for(let i=0;i<4;i++){const h=new T.Mesh(new T.BoxGeometry(1.55,.035,.04),rimM);h.position.set(0,.20+i*.20,.32);g.add(h)}})}
  // 輪圈展示架（三顆備胎與鋁圈斜列）
  const tireM=mat({color:0x1d2022,roughness:.85});
  const rackG=new T.CylinderGeometry(.32,.32,.22,24),hubG=new T.CylinderGeometry(.21,.21,.235,16);
  for(const a of[-.85,2.25]){addProp(Math.sin(a)*9.5,Math.cos(a)*9.5,a+PI,g=>{
    for(const x of[-.95,.95]){const p=new T.Mesh(new T.BoxGeometry(.06,1.55,.46),colM);p.position.set(x,.775,0);g.add(p)}
    for(const y of[.38,1.12]){const bar=new T.Mesh(new T.BoxGeometry(1.94,.05,.05),colM);bar.position.set(0,y,.14);g.add(bar);
      const b2=bar.clone();b2.position.z=-.14;g.add(b2)}
    for(let i=0;i<3;i++){const x=(i-1)*.52;
      const t=new T.Mesh(rackG,tireM);t.rotation.z=PI/2;t.position.set(x,.66,0);g.add(t);
      const h=new T.Mesh(hubG,rimM);h.rotation.z=PI/2;h.position.set(x,.66,0);g.add(h)}})}
  // 清水模圓盆室內植栽（置於招牌兩側，柔化空間感）
  const potM=mat({color:0x757d80,roughness:.85}),leafM=mat({color:0x2e593c,roughness:.65}),barkM=mat({color:0x4c3a2b,roughness:.9});
  for(const a of[-2.74,-2.10,.40,1.04]){addProp(Math.sin(a)*9.8,Math.cos(a)*9.8,a,g=>{
    const pot=new T.Mesh(new T.CylinderGeometry(.34,.28,.56,20),potM);pot.position.y=.28;g.add(pot);
    const st=new T.Mesh(new T.CylinderGeometry(.03,.04,.65,8),barkM);st.position.y=.80;g.add(st);
    for(let k=0;k<6;k++){const la=k/6*TAU,lf=new T.Mesh(new T.DodecahedronGeometry(.24+(k%2)*.06,1),leafM);
      lf.scale.set(1.1,.65,1.1);lf.position.set(Math.cos(la)*.18,1.10+(k%3)*.16,Math.sin(la)*.18);g.add(lf)}})}
  // 6) 展間天花板結構樑＋低垂懸吊式大型棚燈柔光燈箱（y = 4.2m，鏡頭內看得到完整棚燈結構）
  const ceil=new T.Mesh(new T.CircleGeometry(11.4,64),mat({color:0x293134,roughness:.90}));
  ceil.rotation.x=PI/2;ceil.position.y=4.88;sc.add(ceil);
  const beamM=mat({color:0x363f43,roughness:.52,metalness:.50});
  const truss=new T.Mesh(new T.TorusGeometry(6.4,.10,8,64),beamM);truss.rotation.x=PI/2;truss.position.y=4.62;sc.add(truss);
  for(let i=0;i<6;i++){const bm=new T.Mesh(new T.BoxGeometry(.14,.20,22.2),beamM);bm.position.y=4.72;bm.rotation.y=i/6*PI;sc.add(bm)}
  const rig=new T.Group();rig.position.y=4.05;sc.add(rig);
  const fM=mat({color:0x323b3f,roughness:.42,metalness:.65});
  for(const x of[-1.92,1.92]){const b=new T.Mesh(new T.BoxGeometry(.14,.14,6.4),fM);b.position.x=x;rig.add(b)}
  for(const z of[-3.14,3.14]){const b=new T.Mesh(new T.BoxGeometry(3.98,.14,.14),fM);b.position.z=z;rig.add(b)}
  for(const x of[-.64,.64]){const b=new T.Mesh(new T.BoxGeometry(.09,.12,6.2),fM);b.position.x=x;rig.add(b)}
  const topCap=new T.Mesh(new T.PlaneGeometry(3.84,6.28),fM);topCap.rotation.x=-PI/2;topCap.position.y=.07;rig.add(topCap);
  const panelM=new T.MeshBasicMaterial({color:new T.Color(1.38,1.34,1.28),side:T.DoubleSide});
  for(const x of[-1.28,0,1.28]){const pl=new T.Mesh(new T.PlaneGeometry(1.14,6.12),panelM);pl.rotation.x=PI/2;pl.position.set(x,-.05,0);rig.add(pl)}
  const cabG=new T.CylinderGeometry(.012,.012,.85,6);
  for(const[x,z]of[[-1.85,-3.0],[1.85,-3.0],[-1.85,3.0],[1.85,3.0]]){const cb=new T.Mesh(cabG,rimM);cb.position.set(x,.45,z);rig.add(cb)}
  // 兩側斜向輔助線型燈條
  const sideM=new T.MeshBasicMaterial({color:new T.Color(1.25,1.28,1.35),side:T.DoubleSide});
  for(const s of[-1,1]){const h=new T.Mesh(new T.BoxGeometry(.16,.09,5.4),fM);h.position.set(s*4.1,3.55,0);h.rotation.z=s*.45;sc.add(h);
    const l=new T.Mesh(new T.PlaneGeometry(.11,5.28),sideM);l.position.set(s*4.06,3.50,0);l.rotation.set(PI/2,0,s*.45);sc.add(l)}
  // 7) 車底接觸陰影
  const sh=this.blob=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
    vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 u;void main(){vec2 d=max(abs(u)-vec2(.60,.78),0.)/vec2(.40,.22);float k=1.-smoothstep(0.,1.,length(d));gl_FragColor=vec4(vec3(1.-.80*k*k),1.);}'}));
  sh.rotation.x=-PI/2;sh.position.y=.004;sh.renderOrder=5;sc.add(sh);
  // 8) 展間三點棚燈＋柔和室內頂光（照亮轉盤與四周建築細節）
  const sun=this.sun=new T.SunLight(0xfff7ec,3.3);sun.position.set(5.5,9.5,7.5);sun.castShadow=true;
  sun.shadow.mapSize.set(Math.min(2048,Q.sh),Math.min(2048,Q.sh));
  Object.assign(sun.shadow.camera,{left:-4.8,right:4.8,top:4.8,bottom:-4.8,near:2,far:32});
  sun.shadow.bias=-.0003;sun.shadow.normalBias=.022;sun.shadow.radius=2.2;sc.add(sun);
  sc.add(new T.HemisphereLight(0xf0f4f8,0x667074,1.15));
  const fill=new T.DirectionalLight(0xdceaff,1.15);fill.position.set(-8,5,5);sc.add(fill);
  const rim=new T.DirectionalLight(0xffe9cc,1.20);rim.position.set(-4,5,-9);sc.add(rim);
  const pt=new T.PointLight(0xfff3e2,16,22,1.3);pt.position.set(0,3.6,0);sc.add(pt)},
  render(dt,c){this.init();this.scene.environment=this.env.texture;this.scene.environmentIntensity=1.0;
    const v=GAME.view;if(v.root.parent!==this.scene)this.scene.add(v.root);
    v.root.position.set(0,0,0);v.root.quaternion.identity();
    const ws=v._w??=[{},{},{},{}];for(let i=0;i<4;i++){ws[i].sus=0;ws[i].st=0;ws[i].sp=0}v.wheels(ws);
    v.hi.visible=true;v.lo.visible=false;if(v.bare)v.bare.visible=false;v.u.uLt.value.set(.18,.55,0,0);v.u.uDirt.value=0;v.root.updateMatrixWorld();
    this.blob.scale.set(c.d.hx*2.65,c.d.hz*2.38,1);
    camStep(dt,c,_gp.set(0,c.hcg,0),_gq);
    // 暫時關閉街景陰影圖、街谷遮蔽、濕地、夜間、大氣霧與街景立方體反射，呈現純淨展間光照
    const sAmb=U.uAmb.value,sLF=U.uLFr.value.w,sWet=U.uWet.value,sRain=U.uRain.value,sNight=U.uNight.value,sHL=U.uHLi.value,sFog=U.uFog.value.x,sCube=GL.cubeReady?.value??0,sExpo=GL.expo;
    const sW0=U.uWorld.value.x,sW1=U.uWorld.value.y,sW2=U.uWorld.value.z,sW3=U.uWorld.value.w;
    U.uAmb.value=0;U.uLFr.value.w=0;U.uWet.value=0;U.uRain.value=0;U.uNight.value=0;U.uHLi.value=0;U.uFog.value.x=0;U.uWorld.value.set(1e6,1e6,0,0);
    if(GL.cubeReady)GL.cubeReady.value=0;GL.expo=1.06;FXs.mb=0;FXs.spd=0;FXs.lens=0;FXs.carM=v.root.matrixWorld;
    renderFrame(dt,this.scene);
    U.uAmb.value=sAmb;U.uLFr.value.w=sLF;U.uWet.value=sWet;U.uRain.value=sRain;U.uNight.value=sNight;U.uHLi.value=sHL;U.uFog.value.x=sFog;U.uWorld.value.set(sW0,sW1,sW2,sW3);
    if(GL.cubeReady)GL.cubeReady.value=sCube;GL.expo=sExpo}};
const _gp=V3(),_gq=new T.Quaternion();
// ───────── 主迴圈 ─────────
const _ip=V3(),_iq=new T.Quaternion(),_m4=new T.Matrix4(),_mz=V3(1,1,1);
function poseView(car,view,al,cam){_ip.lerpVectors(car.pp,car.p,al);_iq.slerpQuaternions(car.pq,car.q,al);const o=_ct.set(0,-car.hcg,0).applyQuaternion(_iq).add(_ip);{let r=0;for(const w of car.W)r+=w.on?w.ro||0:0;view._ro=damp(view._ro||0,r/4,16,.016);o.y-=view._ro}/* 路面網格是平的，起伏由著色器表現；扣掉平均起伏，輪胎才不會浮沉 */view.root.position.copy(o);view.root.quaternion.copy(_iq);if(car.d.bike&&!car.down)view.root.rotateZ(bikeLean(car.latG,car.spd));const ws=view._w??=[{},{},{},{}];for(let i=0;i<4;i++){const w=car.W[i];ws[i].sus=w.x;ws[i].st=w.st;ws[i].sp=w.sp}view.wheels(ws);const d=o.distanceTo(cam);if(car.down>0&&view.bare){view.hi.visible=false;view.lo.visible=false;view.bare.visible=true}else{if(view.bare)view.bare.visible=false;view.hi.visible=d<(view.near||26);view.lo.visible=!view.hi.visible}const L=view.u.uLt.value;const nt=U.uNight.value>.22||U.uWet.value>.6||car.lt||car.d.bike?1:0;L.x=damp(L.x,nt,8,.016);L.y=nt;L.z=damp(L.z,car.brk>.05||car.hb?1:0,20,.016);view.u.uDirt.value=car.dirt||0;if(o.distanceTo(cam)<80){const g=car.W;let gy=0,n=0;for(const w of g)if(w.on){gy+=w.gp.y;n++}if(n>2)blob(o.x,o.y+.02,o.z,Math.atan2(car.f.x,car.f.z),car.d.hx,car.d.hz)}return o}
function carGlow(car,view,cam){const L=view.u.uLt.value;if(L.x<.05&&L.y<.05&&L.z<.05)return;const o=view.root.position,f=car.f,l=car.l,u=car.u,K=CARLIB[view.id].lamp;const dx=cam.x-o.x,dz=cam.z-o.z,dl=Math.hypot(dx,dz)||1;const fr=(dx*f.x+dz*f.z)/dl;const put=(q,s,e,r,a,b,c)=>FX.glow(o.x+l.x*q[0]*s+u.x*q[1]+f.x*(q[2]+e),o.y+l.y*q[0]*s+u.y*q[1]+f.y*(q[2]+e),o.z+l.z*q[0]*s+u.z*q[1]+f.z*(q[2]+e),r,a,b,c);
  if(car.d.bike){
    const q=fr>0?K.h:K.t,p=_cl.set(q[0],q[1],q[2]+(fr>0?.04:-.04)).applyQuaternion(view.root.quaternion).add(o);
    const k=Math.abs(fr)*(fr>0?L.x:L.y*.22+L.z);
    FX.glow(p.x,p.y,p.z,.32,1.7*k,fr>0?1.6*k:.08*k,fr>0?1.4*k:.04*k);return;
  }
  for(const s of[-1,1]){if(fr>.05)put(K.h,s,.024,.49,1.65*L.x*fr,1.58*L.x*fr,1.47*L.x*fr);if(fr<-.05){const k=(-fr)*(L.y*.16+L.z*1.1);put(K.t,s,-.02,.36,1.3*k,.05*k,.025*k)}}}
const glowPose=new T.Matrix4(),glowEuler=new T.Euler(),glowPoint=V3();
function trafficGlow(cam){
  const nt=U.uNight.value;
  if(!trafficLampsOn())return;
  for(const a of TRF.a){
    if(a.dist>300)continue;
    if(a.down&&a.dt>=3.5)continue;
    const dx=cam.x-a.x,dz=cam.z-a.z,fr=(dx*a.fx+dz*a.fz)/(Math.hypot(dx,dz)||1);
    const K=TRL[a.k].lamp,trailer=a.D.trl,front=fr>0,q=front?K.h:K.t;
    // 與 drawTraffic 使用同一種旋轉順序。牽引車和拖車各有自己的坡度與朝向。
    const rear=trailer&&!front,offset=trailer?(front?trailer.cabOff:trailer.trlOff):0;
    if(a.down){
      glowPose.makeRotationFromQuaternion(a.bq);
      glowPose.setPosition(a.x,a.y,a.z);
    }else{
      glowEuler.set(-Math.atan((rear?a.tgr:a.gr)||0),rear?a.tyaw:a.yaw,trailer?0:a.lean,'YXZ');
      glowPose.makeRotationFromEuler(glowEuler);
      if(trailer)glowPose.setPosition(front?a.cx:a.tx,front?a.cy:a.ty,front?a.cz:a.tz);
      else glowPose.setPosition(a.x,a.y,a.z);
    }
    const bike=a.D.bike,k=Math.abs(fr)*(front?nt*.75+.26:nt*.23+a.br);
    for(let side=1;side>=-1;side-=2){
      const p=glowPoint.set(q[0]*side,q[1],q[2]-offset+(front?.018:-.018)).applyMatrix4(glowPose);
      if(front)FX.glow(p.x,p.y,p.z,bike?.26:.46,1.72*k,1.62*k,1.48*k);
      else FX.glow(p.x,p.y,p.z,bike?.23:.34,1.34*k,.06*k,.03*k);
      if(bike)break;
    }
  }
}
function dynLights(add){const nt=U.uNight.value;for(const a of TRF.a){if(a.dist>200)continue;const T_=a.D.trl,hx0=T_?a.cx:a.x,hz0=T_?a.cz:a.z,hhz=T_?T_.cabHz:a.D.hz;const tx0=T_?a.tx:a.x,tz0=T_?a.tz:a.z,tfx=T_?a.tfx:a.fx,tfz=T_?a.tfz:a.fz,thz=T_?T_.trlHz:a.D.hz;const y=Math.atan2(a.fz,a.fx);for(const[o,l,k]of[[9,7.5,1.5],[16,8,.6]])add(hx0+a.fx*(hhz+o-3),hz0+a.fz*(hhz+o-3),l,3.6,2.4*k,2.3*k,2.0*k,((y%TAU)+TAU)%TAU>5?((y%TAU)+TAU)%TAU-PI:((y%TAU)+TAU)%TAU);if(a.br>.4)add(tx0-tfx*(thz+1),tz0-tfz*(thz+1),3.2,3.2,1.5*a.br,.07,.04,9)}for(const r of GAME.riv){const c=r.car;add(c.p.x+c.f.x*10,c.p.z+c.f.z*10,8,8,3,2.9,2.7,9)}const c=GAME.car;if(c&&(c.brk>.05||c.hb))add(c.p.x-c.f.x*(c.d.hz+1.2),c.p.z-c.f.z*(c.d.hz+1.2),3.6,3.6,2.4,.10,.05,9);LAN?.lights?.(add)}
let _last=0,_acc=0,_fps=60,_ft=0;
function frame(now){requestAnimationFrame(frame);const raw=(now-_last)/1000;_last=now;let dt=clamp(raw,.001,.1);_fps=lerp(_fps,1/Math.max(raw,.001),.05);GAME.fps=_fps;try{tick(dt)}catch(e){if(!GAME.err){GAME.err=1;console.error(e.stack||e)}}}
function tick(dt){readInput();const play=GAME.state==='play',run=play&&!GAME.paused;const c=GAME.car;const sdt=run?dt*GAME.ts:0;
  if(run){if(GAME.rw)GAME.stepRewind(dt);else{_acc+=sdt;let n=0;while(_acc>=H&&n++<14){GAME.sim(H);_acc-=H}if(n>=14)_acc=0;GAME.rewT+=sdt;if(GAME.rewT>.05){GAME.rewT=0;GAME.rec()}stepTraffic(Math.min(sdt,.05),c,GAME.all||[c]);RAGDOLL.step(Math.min(sdt,.05),GAME.all||[c],clamp(_acc/H));stepDebris(sdt);EV.step(sdt);SK.step(sdt);FLY.step(sdt);PRO.step(sdt);GPS.step(sdt)}}
  const al=GAME.rw?1:clamp(_acc/H);U.uTime.value+=run||GAME.state==='title'||GAME.state==='garage'?dt:GAME.state==='photo'?0:dt*.0;
  // 時間與天氣
  if((run||GAME.state==='title')&&SET.tod==='auto'&&!GAME.ev?.fixT)GAME.tod=DAY.step(GAME.tod,dt*GAME.todRate);WX.step(run?dt:0);GAME.tod=DAY.c(GAME.tod);setTimeOfDay(GAME.tod,WX.over,WX.haze);updateSky();
  if(GAME.state==='garage'){GARAGE.render(dt,c);AUD.step(dt,c,false);dynRes(dt);return}
  if(GAME.view.root.parent!==GL.scene)GL.scene.add(GAME.view.root);
  stepShadowMap();
  const cam=GL.cam;BLOB.count=0;poseView(c,GAME.view,al,cam.position);const o=GAME.view.root.position,P=_pp.copy(_ip),Qt=_pq.copy(_iq);camStep(dt,c,P,Qt);for(const r of GAME.riv)poseView(r.car,r.view,al,cam.position);
  if(run){const fx=GAME.wheelFX(sdt,c,1);GAME.sk=damp(GAME.sk||0,fx.sk,14,dt);GAME.gvl=fx.dirt;c.dirt=clamp((c.dirt||0)+(fx.dirt?dt*.05:0)-U.uRain.value*dt*.03,0,1);for(const r of GAME.riv)if(r.car.p.distanceTo(cam.position)<90)GAME.wheelFX(sdt,r.car,1)}
  FXs.carM=GAME.view.root.matrixWorld;GAME.view.root.updateMatrixWorld();const mbOn=run&&!GAME.rw;FXs.mb=mbOn?clamp(.0075/dt,.08,.45):0;FXs.spd=run?sstep(38,95,c.spd)*.9:0;FXs.lens=CAM.mode>=2?0:U.uRain.value*.6*(CAM.kind==='drive'?1:0);
  // 頭燈
  const hl=GAME.view.u.uLt.value.x*(GAME.state==='garage'?0:1);
  const lamp=CARLIB[GAME.view.id].lamp.h;
  U.uHLp.value.set(0,lamp[1],lamp[2]).applyQuaternion(GAME.view.root.quaternion).add(o);
  U.uHLd.value.copy(c.f).addScaledVector(c.u,-.045).normalize();U.uHLi.value=hl*lerp(3,34,U.uNight.value);
  FX.step(run?sdt:0);carGlow(c,GAME.view,cam.position);for(const r of GAME.riv)carGlow(r.car,r.view,cam.position);trafficGlow(cam.position);LMK.step?.(run||GAME.state==='title'?dt:0,cam.position);LAN.draw?.(cam.position);FX.flushGlow();
  TRQ.begin();drawTraffic(cam.position);drawScooters(cam.position);drawParked(cam.position);drawDealerCars(cam.position);TRQ.end();BLOB.instanceMatrix.needsUpdate=true;BLOB.visible=BLOB.count>0;WD.lodT();for(const l of WD.lod)l.m.visible=Math.hypot(l.x-cam.position.x,l.z-cam.position.z)<l.r+Q.det*2.6;fillInst(cam.position,INSTD.dirty);MODF.fill(cam.position,INSTD.dirty);INSTD.dirty=false;WD.forest.fill(cam.position);stepGrass(cam);if(PPL.on)PPL.step(run||GAME.state==='title'||GAME.state==='photo'?dt:0,cam);stepLightField(cam.position.x,cam.position.z,dynLights);
  if(GL.cube&&(GAME.fr=(GAME.fr||0)+1)%3===0)stepCube(_ct.set(o.x,o.y+.9,o.z),[GAME.view.root,...GRASS.m]);
  AUD.step(dt,c,run);HUD.step(dt,c,run);dynRes(dt);renderFrame(dt)}
// 幀率不足時自動降低內部解析度，介面不受影響
const DR={t:0,n:0,hold:4,up:2,pf:0,pd:0};
function dynRes(dt){if(DR.off||document.hidden||dt>.4){DR.t=DR.n=0;return}if((DR.hold-=dt)>0){DR.t=DR.n=0;return}DR.t+=dt;DR.n++;if(DR.t<2.5)return;const f=DR.n/DR.t,d=GL.dyn||1;DR.t=DR.n=0;const set=q=>{GL.dyn=q;resize();DR.hold=1.5};
  // 降了沒變快，表示瓶頸不在像素：還原並停用
  if(DR.pd){if(f<DR.pf*1.07){set(DR.pd);DR.off=1;return}DR.pd=0}
  if(f<44&&d>.63){DR.pf=f;DR.pd=d;set(Math.max(.62,d*(f<30?.82:.90)))}else if(f>58&&d<1&&DR.up-->0)set(Math.min(1,d*1.1))}
const _pp=V3(),_pq=new T.Quaternion();
// ───────── 啟動 ─────────
const LDT=[['調整後照鏡',400],['攤開地圖',600],['掛招牌',8000],['鋪高架橋與山路',2700],['堆出七星山與雪山山脈',700],['蓋地標',1000],['畫雙黃線',5500],['蓋房子',2100],['鋪山路',1700],['裝路燈和號誌',1600],['種榕樹',1100],['發動車子',2200],['量測天光',500],['編譯著色器',17000]];
{const s=store.get('ldt',null);if(Array.isArray(s)&&s.length===LDT.length)LDT.forEach((q,i)=>q[1]=clamp(+s[i]||q[1],100,6e4))}
async function boot(){const box=$('#ld'),tx=$('#ld .st'),cl=$('#ld .cl'),ci=$('#ld .cl>div'),mk=$('#ld .mk'),pb=$('#ld .rt');const sum=LDT.reduce((a,q)=>a+q[1],0),T0=[];
  const mv=(p,ms)=>{for(const[e,v]of[[cl,p-100],[ci,100-p],[mk,p]]){e.style.transition='transform '+ms+'ms linear';e.style.transform='translateX('+v+'%)'}pb.setAttribute('aria-valuenow',p|0)};
  const pg=async(v,s)=>{(window.BT??=[]).push([s,performance.now()|0]);const i=LDT.findIndex(q=>q[0]===s);T0.push(performance.now());if(i>=0){const p=LDT.slice(0,i+1).reduce((a,q)=>a+q[1],0)/sum*100;mv(p*.985,LDT[i][1])}else if(v>=1){store.set('ldt',T0.slice(1).map((t,k)=>Math.round(t-T0[k])));mv(100,220)}if(s)tx.textContent=s;await new Promise(r=>{let d=0;const f=()=>{if(!d){d=1;setTimeout(r,0)}};requestAnimationFrame(()=>requestAnimationFrame(f));setTimeout(f,90)})};
  // 邊蓋城市邊把貼圖、幾何送上 GPU 並送出著色器編譯：與 CPU 建構重疊，首幀才不會全部擠在一起
  const upl=new Set(),um=new T.MeshBasicMaterial(),US=new T.Scene();US.overrideMaterial=um;const warm=()=>{const r=GL.r,o0=r.getRenderTarget();try{for(const k in TX){const t=TX[k];if(t?.isTexture&&!t.isRenderTargetTexture&&t.version&&!upl.has(t)){upl.add(t);r.initTexture(t)}}
      r.setRenderTarget(GL.main);r.compile(GL.scene,GL.cam);const K=[];GL.scene.traverse(o=>{if(!o.isMesh||!o.geometry||upl.has(o.geometry)||!o.geometry.attributes.position)return;upl.add(o.geometry);K.push([o,o.visible,o.frustumCulled,o.count,o.castShadow])});if(!K.length)return;
      GL.wrt??=new T.WebGLRenderTarget(2,2);r.setRenderTarget(GL.wrt);for(const[o]of K){o.visible=true;o.frustumCulled=false;if(o.isInstancedMesh)o.count=1}US.children=K.map(k=>k[0]);const sm=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;r.render(US,GL.cam);r.shadowMap.autoUpdate=sm;for(const[o,v,f,c]of K){o.visible=v;o.frustumCulled=f;if(o.isInstancedMesh)o.count=c}US.children=[]}
    catch(e){console.warn('warm',e)}finally{r.setRenderTarget(o0)}};
  try{const t=document.createElement('canvas').getContext('webgl2');if(!t)throw new Error('這個瀏覽器不支援 WebGL2。請改用新版 Chrome、Edge、Firefox 或 Safari，並確認硬體加速已開啟。');
    await pg(.03,'調整後照鏡');initGfx();await pg(.06,'攤開地圖');const cv=await loadMap(v=>{});const _nm=[...new Set(M.names.join('')+JSON.stringify(GSIGN)+JSON.stringify([HWS,HWX,HMSG])+'路肩通行起點終假日'+Object.keys(ZHEN).join('')+'出口公尺下次')].join('');await Promise.race([document.fonts?.ready,new Promise(r=>setTimeout(r,2500))]);await Promise.race([Promise.all(['700 40px "Noto Sans TC"','40px "WD XL Lubrifont TC"'].map(f=>document.fonts?.load(f,'台北路牌'+_nm))).catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);
    await pg(.18,'掛招牌');await buildTextures(v=>BT.push(['tex'+v.toFixed(2),performance.now()|0]));await pg(.36,'鋪高架橋與山路');try{setTimeOfDay(GAME.tod,WX.over,WX.haze);updateSky(true)}catch(e){console.warn('sky',e)}await buildRibbons();warm();await pg(.42,'堆出七星山與雪山山脈');await buildTerrain(cv);await buildFar();warm();await pg(.47,'蓋地標');await buildLandmarks(0);warm();await pg(.5,'畫雙黃線');await buildRoads();warm();await pg(.60,'蓋房子');await buildCity();buildWater();buildBridges();warm();await pg(.66,'鋪山路');await buildMountain();await buildLandmarks(1);warm();await pg(.72,'裝路燈和號誌');await buildProps();buildStreetFurniture();await buildFront();warm();await pg(.76,'種榕樹');await buildTrees();if(PPL.on)await PPL.load();buildLightField();warm();
    await pg(.82,'發動車子');initCube();buildBlob();await loadTraffic();buildScooters();buildParked();colliders();initFX();warm();await pg(.9,'量測天光');setTimeOfDay(GAME.tod,WX.over,WX.haze);buildHeightMaps();updateSky(true);stepShadowMap(true);
    PRO.init();HUD.init();EV.init();LAN.init();initInput();await pg(.95,'編譯著色器');UI.title();try{GL.r.setRenderTarget(GL.main);await Promise.race([GL.r.compileAsync(GL.scene,GL.cam),new Promise(r=>setTimeout(r,30000))]);GL.r.setRenderTarget(null)}catch{}BT.push(['首幀',performance.now()|0]);tick(.016);BT.push(['讀回',performance.now()|0]);await pg(1,'出發');_last=performance.now();requestAnimationFrame(frame);await new Promise(r=>setTimeout(r,250));$('#ld').classList.add('off');setTimeout(()=>$('#ld').remove(),900);window.READY=1;
    if(!GL.r.debug.checkShaderErrors){const g=GL.r.getContext();for(const p of GL.r.info.programs)if(!g.getProgramParameter(p.program,g.LINK_STATUS))console.error('著色器連結失敗',p.name,g.getProgramInfoLog(p.program),g.getAttachedShaders(p.program).map(q=>g.getShaderInfoLog(q)).join('\n').slice(0,800))}}
  catch(e){console.error(e.stack||e);$('#ld').classList.add('err');tx.textContent=e.message||String(e)}}
function colliders(){for(const l of WD.trees)for(const t of l)addCol(t.x,t.z,.26*t.s,t.y);const mt=propMat();for(const[d,r,k]of WD.colS){const o={d};if(k){const g=k==='lamp0'||k==='lamp1'?WD.geoL[k]:WD.geoL[k];o.br=k==='lamp0'?11:k==='lamp1'?10:4;o.ms=k[0]==='l'?150:k==='box'?220:90;if(g)o.mk=()=>({geo:g,mat:k==='plant'?propMat('pl'):mt,h:k[0]==='l'?.15:.4})}else{o.br=9;o.ms=260}addCol(d.x,d.z,r,d.y||0,o)}}
