// ───────── 車輛物理 ─────────
const GR=9.81;
// 牆面長度與法線：法線取該段牆面本身（不用頂點平均值，否則急彎處碰撞面會歪掉而穿出去）
const wallN=w=>{let L=w.L;if(L===undefined){L=w.L=Math.hypot(w.X-w.x,w.Z-w.z);if(L>=.05){const nx=(w.Z-w.z)/L,nz=(w.x-w.X)/L,s=nx*w.nx+nz*w.nz<0?-1:1;w.nx=nx*s;w.nz=nz*s}}return L};
class Car{
  constructor(def,o={}){this.d=def;this.ai=!!o.ai;this.p=V3();this.q=new T.Quaternion();this.v=V3();this.w=V3();
    const su=this.su=def.suspSpec||(typeof SUSP_MAP!=='undefined'?SUSP_MAP.comfort:{x0:.076,travel:.078,arb:.52,damp:.98,pitchK:.62,hcg:0});
    const bodyHcg=def.body==='coupe'?-.025:def.body==='suv'||def.body==='mpv'?.03:def.body==='van'||def.body==='pickup'?.045:def.heavy?.10:0;
    this.hcg=def.bike?.51:clamp(.40+bodyHcg+(su.hcg||0),.35,.54);const m=this.m=def.mass;
    const F=def.wh[0],R=def.wh[1];this.wb=F[2]-R[2];this.W=[[F[0],F[1],F[2]],[-F[0],F[1],F[2]],[R[0],R[1],R[2]],[-R[0],R[1],R[2]]].map((c,i)=>({c:V3(c[0],c[1]-this.hcg,c[2]),x:0,xv:0,om:0,sp:0,st:0,Fz:0,k:0,a:0,s:0,on:false,surf:0,gy:0,n:V3(0,1,0),gp:V3(),load:1,wet:0}));
    const zf=F[2],zr=-R[2];this.zf=zf;this.zr=zr;this.wf=zr/(zf+zr);this.maxSteer=def.maxSteer||(def.bike?.72:.60);this.x0=def.bike?.072:su.x0;const L=def.hz*2,Wd=def.hx*2;this.I=V3(m*(L*L+.9)/12*.85,m*(L*L+Wd*Wd)/12*.92,m*(Wd*Wd+1.0)/12*1.1);
    this.gear=1;this.rpm=1000;this.shT=0;this.resetControls();this.inp={t:0,b:0,s:0,h:0};this.ng=def.ev||def.bike?1:def.gears||(def.rpm>8500?7:6);const vt=def.top/3.6,v1=def.ev?vt*1.03:Math.min(16.5+vt*.03,vt*.48);this.gv=[];for(let i=0;i<this.ng;i++)this.gv.push(this.ng===1?vt*1.05:v1*Math.pow(vt*1.05/v1,i/(this.ng-1)));this.up=0;
    // 扭力正規化
    const cv=x=>def.ev?(x<.38?1:.38/x):clamp(.46+1.72*x-1.34*x*x,.25,1.02);let pk=0;for(let x=.2;x<=1;x+=.02)pk=Math.max(pk,cv(x)*x);this.cv=cv;this.Pn=def.pw*1000/pk*.93;this.drag=def.pw*1000*.80/Math.pow(vt,3);this.hit=0;this.hitP=V3();this.air=0;this.upsd=0;this.nitro=0;this.muK=1;this.g={};this.tR=0;this.spd=0;this.latG=0;this.lonG=0;this._a=V3();this._b=V3();this._c=V3();this._f=V3();this._t=V3();this.f=V3(0,0,1);this.l=V3(1,0,0);this.u=V3(0,1,0)}
  place(x,y,z,yaw,v=0){this.p.set(x,y+this.hcg+.02,z);this.q.setFromAxisAngle(V3(0,1,0),yaw);this.v.set(Math.sin(yaw)*v,0,Math.cos(yaw)*v);this.w.set(0,0,0);this.axes();for(const w of this.W){w.om=v/this.d.r;w.x=0;w.xv=0;w.on=false;w.jn=null;w.rb=null}this.gr=0;this.gear=1;if(!this.d.ev)while(this.gear<this.ng&&v>this.gv[this.gear-1]*.85)this.gear++;this.resetControls();this.spd=Math.abs(v);this.shT=0;this.upsd=0;this.latG=this.lonG=0}
  resetControls(){
    this.thr=this.brk=this.hb=this.str=this.steer=this.reverseTime=0;
    this.slipR=this.slipF=0;
    for(const w of this.W)w.k=w.a=w.s=w.st=0;
  }
  // 停穩後持續踩煞車才進倒檔。切換方向後再平滑實際油門、煞車。
  pedals(dt,sp){
    const I=this.inp;
    const reverse=I.b>.1&&I.t<.05&&!I.h&&!I.lockRev&&this.spd<.45&&this.gr>=2;
    this.reverseTime=reverse&&this.gear>0?this.reverseTime+dt:0;
    if(this.reverseTime>=.32){
      this.gear=0;this.shT=0;this.thr=0;
    }else if(this.gear===0&&(I.lockRev||I.t>.05&&sp>-.45)){
      this.gear=1;this.thr=0;
    }
    const back=this.gear===0;
    this.thr=damp(this.thr,back?I.b:I.t,14,dt);
    this.brk=damp(this.brk,back?I.t:I.b,26,dt);
    this.hb=I.h;
  }
  axes(){this.f.set(0,0,1).applyQuaternion(this.q);this.l.set(1,0,0).applyQuaternion(this.q);this.u.set(0,1,0).applyQuaternion(this.q)}
  get yaw(){return Math.atan2(this.f.x,this.f.z)}
  imp(jx,jy,jz,rx,ry,rz){ // 施加衝量（世界座標，r 為相對質心）
    this.v.x+=jx/this.m;this.v.y+=jy/this.m;this.v.z+=jz/this.m;const t=this._t.set(ry*jz-rz*jy,rz*jx-rx*jz,rx*jy-ry*jx);const a=t.dot(this.l)/this.I.x,b=t.dot(this.u)/this.I.y,c=t.dot(this.f)/this.I.z;this.w.x+=this.l.x*a+this.u.x*b+this.f.x*c;this.w.y+=this.l.y*a+this.u.y*b+this.f.y*c;this.w.z+=this.l.z*a+this.u.z*b+this.f.z*c}
  step(dt,sub=2){const d=this.d,I=this.inp;const sp=this.v.dot(this.f);this.spd=this.v.length();
    this.pedals(dt,sp);
    const thr=this.thr,brk=this.brk;
    const va=Math.max(Math.abs(sp),1),muG=d.mu*this.muK*GR;
    const assisted=SET.tcs&&!this.ai&&!I.lockRev&&!I.h&&sp>0;
    // 軸距和抓地力決定彎道轉角。高速減少額外的前輪滑角，短軸機車保留的角度更小。
    const extra=assisted?lerp(.085,d.bike?.035:.05,sstep(5,22,va)):.085;
    const dm=clamp(Math.atan(this.wb*muG*1.12/(va*va))+extra,.04,this.maxSteer);
    // 扣除質心在後軸前方造成的阿克曼幾何橫向速度，只對真正的車尾側滑提供反打輔助，避免低中速正常轉彎誤加舵。
    const betaRear=sp>4?Math.atan2(this.v.dot(this.l)-this.w.dot(this.u)*this.zr,sp):0;
    const dead=this.ai?.11:.09;
    const bd=Math.sign(betaRear)*Math.max(0,Math.abs(betaRear)-dead);
    const cs=clamp(bd,-.7,.7)*(this.ai?.8:SET.tcs?.62:.35)*sstep(4,12,va);
    const limSt=Math.max(.68,this.maxSteer+.10);
    const tg=clamp(-I.s*dm+cs,-limSt,limSt);
    const rate=lerp(4.6,2.6,sstep(10,60,va));
    this.steer+=clamp(tg-this.steer,-rate*dt,rate*dt);
    // 檔位
    const wd=d.drive;let om=0;for(let i=0;i<4;i++)om+=this.W[i].om*(i<2?wd[0]:wd[1])*.5;const vw=Math.abs(om)*d.r;const gv=this.gear===0?14:this.gv[this.gear-1];const rx=vw/gv;const tr=clamp(rx,d.ev?0:.14,1.04);const lau=d.bike&&!d.ev?Math.max(tr,.16+.61*thr):this.gear<=1&&thr>.2&&!d.ev?Math.max(tr,.42*thr):tr;this.rpm=damp(this.rpm,lau*d.rpm,this.shT>0?9:22,dt);
    if(this.shT>0)this.shT-=dt;else if(!d.ev&&!d.bike&&this.gear>0){if(SET.auto||this.ai){const ld=this.W[2].on||this.W[0].on;if(rx>lerp(.80,.955,thr)&&this.gear<this.ng&&ld&&this.slipR<1.6){this.gear++;this.shT=.13;this.up=1}else if(this.gear>1&&vw<this.gv[this.gear-2]*lerp(.50,.72,thr)){this.gear--;this.shT=.09;this.up=-1}}}
    let Tq=0;if(this.gear===0)Tq=-thr*d.mass*4*d.r*sstep(7,5,-sp);else{const x=clamp(tr,.16,1);const lim=rx>1.0?0:1;const w0=Math.max(vw,gv*.16)/d.r;const powerRPM=d.bike&&!d.ev?Math.max(x,.76):x;let P=this.Pn*this.cv(powerRPM)*powerRPM;Tq=thr*lim*(this.shT>0?.12:1)*Math.min(P/w0,d.mass*GR*1.25*d.r)*(1+.38*this.nitro);if(thr<.05&&vw>2)Tq-=d.mass*.42*d.r*sstep(1,8,vw)}
    if((SET.tcs||this.ai)&&this.gear>0&&Tq>0&&!I.h){
      const W=this.W,e=Math.max(wd[0]?Math.max(W[0].k,W[1].k):0,wd[1]?Math.max(W[2].k,W[3].k):0);
      if(e>.13)Tq*=clamp(1-(e-.13)*3.2,.25,1);
      // 出彎時後輪若已側滑，先保留橫向抓地力，回正後再恢復驅動扭力。
      if(assisted&&wd[1]){
        const rearSlip=Math.abs((W[2].a+W[3].a)*.5);
        Tq*=1-.88*sstep(.09,.25,rearSlip);
      }
    }
    // 地面取樣
    const c=this._c;for(let i=0;i<4;i++){const w=this.W[i];c.copy(w.c).applyQuaternion(this.q).add(this.p);const g=GND.q(c.x,c.z,c.y+.25,this.g);w.n.set(g.nx,g.ny,g.nz);w.gp.set(c.x,g.y,c.z);w.surf=g.surf;w.ro=g.ro||0;if(g.jn&&g.jn===w.jn&&w.jd*g.jd<=0&&w.jd!==g.jd)this.onJoint?.(g.jn,i);w.jn=g.jn;w.jd=g.jd;if(g.rb&&g.rb===w.rb){const k0=Math.floor(w.rbu/g.rb.sp),k1=Math.floor(g.rbu/g.rb.sp);if(k0!==k1)this.onRumble?.(g.rb,k1>k0?k1:k0,i)}w.rb=g.rb;w.rbu=g.rbu}
    const h=dt/sub;for(let k=0;k<sub;k++)this.sub(h,Tq,brk,k===sub-1);
    // 空氣阻力、下壓力、滾阻
    const v2=this.spd*this.spd;const k=(this.drag*this.spd*(this.nitro>.1?.8:1)+(this.gr?d.mass*.012*GR/Math.max(this.spd,3):0))/d.mass*dt;this.v.multiplyScalar(1-Math.min(.5,k));
    if(this.gr){const df=Math.min(v2*.0032,8)*dt;this.v.addScaledVector(this.u,-df)}
    // 穩定輔助
    if(this.gr>=3&&(SET.tcs||this.ai)&&!I.h&&va>9){
      const cap=muG/va*1.06,cur=this.w.dot(this.u);
      const want=sp*Math.tan(clamp(this.steer-cs*.6,-.5,.5))/this.wb;
      // 穩定輔助以駕駛要求的轉向為準，避免把自動反打算進目標偏航率。
      const wy=assisted?-I.s*cap:clamp(want,-cap,cap);
      if(Math.abs(cur)>Math.abs(wy)+.05||cur*wy<0)
        this.w.addScaledVector(this.u,(wy-cur)*(1-Math.exp(-dt*(assisted?8:this.ai?4.5:2.1))));
    }
    if(!this.gr){this.air+=dt;const r=this.w.dot(this.f),pt=this.w.dot(this.l);this.w.addScaledVector(this.f,-r*dt*1.2);this.w.addScaledVector(this.l,-pt*dt*1.4)}else this.air=0;
    // 著地時偏航角速度由輪胎摩擦自然阻尼，僅對翻滾／俯仰（或未著地時全部軸）施加小幅角阻尼，避免低速轉彎產生系統性偏大
    if(this.gr<2)this.w.multiplyScalar(1-dt*.25);else{const wy=this.w.dot(this.u);this.w.multiplyScalar(1-dt*.25).addScaledVector(this.u,wy*dt*.25)}
    if(this.spd<.5&&I.t<.03&&this.gr>2){this.v.multiplyScalar(1-dt*5);this.w.multiplyScalar(1-dt*6)}
    // Scooter axles each share one centreline contact between the two
    // half-load tire samples. Balance the chassis and lean the visible rider.
    if(d.bike&&!this.down&&this.gr>=2){
      const roll=this.w.dot(this.f);
      this.w.addScaledVector(this.f,(-roll+this.l.y*-8)*Math.min(1,dt*20));
    }else if(d.bike&&this.down>0){
      const sd=this.downSide||(this.l.y>=0?1:-1);
      const roll=this.w.dot(this.f),want=sd*.98-this.l.y;
      this.w.addScaledVector(this.f,(want*9-roll*2.2)*Math.min(1,dt*10));
    }
    this.body(dt);this.upsd=!this.down&&this.u.y<.35&&this.spd<5?this.upsd+dt:0}
  sub(h,Tq,brk,last){const d=this.d,wd=d.drive,Wn=this.m*GR;const fx=this._f.set(0,-Wn,0);let tx=0,ty=0,tz=0;let gr=0,sR=0,sF=0;const up=this.u,W=this.W;
    // 前輪 Ackermann 內外輪差角，使兩前輪共同對齊轉向圓心，減少低速拉扯
    let stL=this.steer,stR=this.steer;
    const trF=Math.abs(W[0].c.x),trR=Math.abs(W[2].c.x);
    if(!d.bike&&Math.abs(this.steer)>1e-4){
      const sgn=Math.sign(this.steer),R0=this.wb/Math.tan(Math.abs(this.steer));
      const inA=Math.atan(this.wb/Math.max(.35,R0-trF)),outA=Math.atan(this.wb/(R0+trF));
      stL=sgn>0?inA:-outA;stR=sgn>0?outA:-inA;
    }
    // 限滑差速器先扣除正常過彎的幾何輪速差，只抑制真正的單輪打滑，不產生低速卡舵阻力矩
    const wU=this.w.dot(up),vF=this.v.dot(this.f),vL=this.v.dot(this.l);
    const gF=((vF-wU*trF)*Math.cos(stL)+(vL+wU*this.zf)*Math.sin(stL)-((vF+wU*trF)*Math.cos(stR)+(vL+wU*this.zf)*Math.sin(stR)))/d.r;
    const gR=-2*trR*wU/d.r;
    const lsd=[((W[0].om-W[1].om)-gF)*60,((W[2].om-W[3].om)-gR)*110];
    for(let i=0;i<4;i++){const w=W[i],fr=i<2;const a=this._a.copy(w.c).applyQuaternion(this.q);const cx=a.x+this.p.x,cy=a.y+this.p.y,cz=a.z+this.p.z,n=w.n;const un=Math.max(up.x*n.x+up.y*n.y+up.z*n.z,.3);const di=((cx-w.gp.x)*n.x+(cy-w.gp.y)*n.y+(cz-w.gp.z)*n.z)/un;const x=d.r-di;const sh=fr?this.wf:1-this.wf;const kS=Wn*sh*.5/this.x0;
      // 接觸點速度
      const rx=a.x-up.x*di,ry=a.y-up.y*di,rz=a.z-up.z*di;const vx0=this.v.x+this.w.y*rz-this.w.z*ry,vy0=this.v.y+this.w.z*rx-this.w.x*rz,vz0=this.v.z+this.w.x*ry-this.w.y*rx;
      let Td=Tq*(fr?wd[0]:wd[1])*.5;const df=lsd[fr?0:1]*(i%2?1:-1);if(!d.bike&&(fr?wd[0]:wd[1])>0)Td+=df;const Iw=d.bike?.18:1.1+d.mass*.0006;w.st=fr?(i===0?stL:stR):0;
      if(x<-.10){w.on=false;w.x=damp(w.x,-.10,18,h);w.Fz=0;w.s=0;w.k=0;w.a=0;w.om+=Td/Iw*h;w.om*=1-Math.min(1,brk*20*h);if(this.hb&&!fr)w.om*=.8;w.om=clamp(w.om,-60,d.top/3.6*1.15/d.r);continue}
      const xv=-(vx0*n.x+vy0*n.y+vz0*n.z)/un;const op=W[i^1],su=this.su,trv=d.bike?.075:su.travel;
      let Fz=kS*(x+this.x0)+(d.bike?0:(x-(op.on?op.x:0))*kS*su.arb)+xv*Wn*sh*.5*(xv>0?.135:.19)*1.35*su.damp;
      if(x>trv)Fz+=(x-trv)*kS*9+Math.max(0,xv)*Wn*.05;Fz=clamp(Fz,0,Wn*2.6);w.on=true;w.x=clamp(x,-.1,trv+.035);w.Fz=Fz;gr++;
      // 輪胎座標
      const s=Math.sin(w.st),co=Math.cos(w.st);let f0=this.f.x*co+this.l.x*s,f1=this.f.y*co+this.l.y*s,f2=this.f.z*co+this.l.z*s;let dn=f0*n.x+f1*n.y+f2*n.z;f0-=n.x*dn;f1-=n.y*dn;f2-=n.z*dn;let l=1/Math.hypot(f0,f1,f2);f0*=l;f1*=l;f2*=l;const s0=n.y*f2-n.z*f1,s1=n.z*f0-n.x*f2,s2=n.x*f1-n.y*f0;
      const vx=vx0*f0+vy0*f1+vz0*f2,vy=vx0*s0+vy0*s1+vz0*s2;const vr=Math.max(Math.abs(vx),3);
      const ts=d.tireSpec||(typeof TIRES!=='undefined'?TIRES[0]:{kp:.095,ap:.135,drop:.17,wet:.17,dirt:.60,brk:1.35});
      const surfK=w.surf===2?ts.dirt:w.surf===3?.3:w.surf===1?.94:1;
      const wetK=w.surf!==1&&w.surf!==0?1:1-ts.wet*(w.wet||0);
      let mu=d.mu*this.muK*surfK*wetK*(fr?1:1.035);mu*=1-.10*clamp(Fz/(Wn*.25)-1,-.5,1.5);if(this.hb&&!fr)mu*=.66;
      const D=mu*Fz,kp=w.surf===2?.18:ts.kp,ap=(w.surf===2?.22:ts.ap)*(1+.25*sstep(30,8,Math.abs(vx))),drop=ts.drop;
      const bg=d.brkMul||(d.bike?Math.min(ts.brk,1.15):ts.brk),brkBoost=1+(bg-1)*brk;
      const canBoost=brk>.01&&(!this.hb||fr);
      const Dx0=canBoost&&vx*(w.om*d.r-vx)<=.5?D*brkBoost:D;
      // 縱向：隱式輪速積分，制動力矩隨輪圈規格與胎面抓地力上限放寬並以漸進 ABS 維持峰值滑移
      const brkCap=Math.max(Wn*(d.bike?.65:.90)*(d.rimBrk||1)*(fr?1.30:.72),Dx0*1.25);
      let Tb=brk*brkCap*d.r;if(this.hb&&!fr)Tb+=Wn*.55*d.r;
      if((SET.abs||this.ai)&&!this.hb&&Math.abs(vx)>3){const sl=-w.k*Math.sign(vx);if(sl>kp*.85)Tb*=clamp(1-(sl-kp*.85)/(kp*.45),.12,1)}
      const al=-Math.atan2(vy,vr),sy=al/ap;const Kd=Dx0*2/kp*d.r/vr;let o0=w.om;const kap0=(o0*d.r-vx)/vr;const s_0=Math.hypot(kap0/kp,sy);const Fx0=Dx0*(this.shape(s_0,drop)/Math.max(s_0,1e-3))*(kap0/kp);const den=Iw+h*d.r*Kd*(s_0<1.2?1:.35);let o1=o0+h*(Td-Fx0*d.r)/den;const bd=Tb*h/den;if(Math.abs(o1)<=bd)o1=0;else o1-=Math.sign(o1)*bd;
      w.om=o1;const kap=(o1*d.r-vx)/vr,sx=kap/kp,st=Math.hypot(sx,sy);const Dx=canBoost&&kap*vx<=0?D*brkBoost:D;const fac=this.shape(st,drop)/Math.max(st,1e-3);let Fx=Dx*fac*sx,Fy=D*fac*sy;if(Math.abs(vx)<3){const q=Math.abs(vx)/3;Fy=lerp(clamp(-vy*this.m*.25/h*.10,-D,D),Fy,q)}
      w.k=kap;w.a=al;w.s=st;if(fr)sF=Math.max(sF,st);else sR=Math.max(sR,st);
      const X=n.x*Fz+f0*Fx+s0*Fy,Y=n.y*Fz+f1*Fx+s1*Fy,Z=n.z*Fz+f2*Fx+s2*Fy;fx.x+=X;fx.y+=Y;fx.z+=Z;
      // 依懸吊剛性調整側傾與俯仰力臂
      const ry2=ry*su.pitchK;tx+=ry2*Z-rz*Y;ty+=rz*X-rx*Z;tz+=rx*Y-ry2*X}
    this.gr=gr;this.slipR=sR;this.slipF=sF;if(last){this.latG=damp(this.latG,(fx.x*this.l.x+fx.z*this.l.z)/Wn,8,h*2);this.lonG=damp(this.lonG,(fx.x*this.f.x+fx.z*this.f.z)/Wn,8,h*2)}
    this.v.addScaledVector(fx,h/this.m);const t=this._t.set(tx,ty,tz);const A=t.dot(this.l)/this.I.x*h,B=t.dot(this.u)/this.I.y*h,C=t.dot(this.f)/this.I.z*h;this.w.addScaledVector(this.l,A).addScaledVector(this.u,B).addScaledVector(this.f,d.bike?0:C);const wl=this.w.length();if(wl>9)this.w.multiplyScalar(9/wl);
    this.p.addScaledVector(this.v,h);const q=this.q,wx=this.w.x*h*.5,wy=this.w.y*h*.5,wz=this.w.z*h*.5;const{x,y,z,w}=q;q.set(x+wx*w+wy*z-wz*y,y+wy*w+wz*x-wx*z,z+wz*w+wx*y-wy*x,w-wx*x-wy*y-wz*z).normalize();this.axes();for(const o of W)o.sp=(o.sp+o.om*h)%TAU}
  shape(s,drop=.17){return s<1?s*(2-s):1-drop*(1-Math.exp(-(s-1)*.55))}
  body(dt){ // 車身觸地
    const d=this.d,a=this._a;if(this.u.y>.86&&this.gr>1)return;for(let i=0;i<8;i++){a.set(i&1?d.hx*.9:-d.hx*.9,(i&2?d.hy*.94:.14)-this.hcg,i&4?d.hz*.92:-d.hz*.92).applyQuaternion(this.q);const x=a.x+this.p.x,y=a.y+this.p.y,z=a.z+this.p.z;const g=GND.q(x,z,y+1.2,this.g);const pen=g.y-y;if(pen<=0)continue;const vx=this.v.x+this.w.y*a.z-this.w.z*a.y,vy=this.v.y+this.w.z*a.x-this.w.x*a.z,vz=this.v.z+this.w.x*a.y-this.w.y*a.x;const vn=vx*g.nx+vy*g.ny+vz*g.nz;const j=Math.max(0,(-vn*.32+Math.min(pen,.3)*2.2)*this.m*.28);const tl=Math.hypot(vx,vz)||1,fr=Math.min(j*.5,tl*this.m*.08);this.imp(g.nx*j-vx/tl*fr,g.ny*j,g.nz*j-vz/tl*fr,a.x,a.y,a.z);if(vn<-3)this.onHit?.(-vn*.5,x,y,z,0);this.p.y+=pen*.12}}
  // ── 平面碰撞
  walls(tmp){const d=this.d,x=this.p.x,z=this.p.z;let y=this.p.y-this.hcg;{let g=-1e9;for(const w of this.W)g=Math.max(g,w.gp.y);y-=clamp(y-g,0,1.2)} // 擦撞彈起時仍以輪下路面判定，不會翻過護欄
    const R=Math.hypot(d.hx,d.hz);WD.walls.near(x,z,R+.5,tmp);let any=0;const fl=Math.hypot(this.f.x,this.f.z)||1,fx=this.f.x/fl,fz=this.f.z/fl,lx=fz,lz=-fx;
    for(const w of tmp){if(w.skip||y+.9<w.y0||y+.25>w.y1)continue;const L=wallN(w);if(L<.05)continue;const tx=(w.X-w.x)/L,tz=(w.Z-w.z)/L;let dx=this.p.x-w.x,dz=this.p.z-w.z;const dn=dx*w.nx+dz*w.nz;const en=Math.abs(fx*w.nx+fz*w.nz)*d.hz+Math.abs(lx*w.nx+lz*w.nz)*d.hx;const pen=en-dn;if(pen<=0||dn<-(w.th??1.4))continue; // 薄護欄內外各一面：車身中心過了牆面才換另一面作用
     const dt=dx*tx+dz*tz,et=Math.abs(fx*tx+fz*tz)*d.hz+Math.abs(lx*tx+lz*tz)*d.hx;if(dt+et<0||dt-et>L)continue;
      // 車體軸分離測試
      const ax=w.x-this.p.x,az=w.z-this.p.z,bx=w.X-this.p.x,bz=w.Z-this.p.z;const af=ax*fx+az*fz,bf=bx*fx+bz*fz,al=ax*lx+az*lz,bl=bx*lx+bz*lz;const mf=Math.max(af,bf)<-d.hz||Math.min(af,bf)>d.hz,ml=Math.max(al,bl)<-d.hx||Math.min(al,bl)>d.hx;if(mf||ml)continue;
      let nx=w.nx,nz=w.nz,p=pen;const pf=Math.min(Math.max(af,bf)+d.hz,d.hz-Math.min(af,bf)),pl=Math.min(Math.max(al,bl)+d.hx,d.hx-Math.min(al,bl));const endIn=dt-et<-.05||dt+et>L+.05;if(endIn){if(pf<p&&pf<=pl){const s=(af+bf)>0?-1:1;nx=fx*s;nz=fz*s;p=pf}else if(pl<p){const s=(al+bl)>0?-1:1;nx=lx*s;nz=lz*s;p=pl}}if(p>2)continue;
      // 接觸點：最深的角
      const sf=(fx*nx+fz*nz)>0?-1:1,sl=(lx*nx+lz*nz)>0?-1:1;const df=Math.abs(fx*nx+fz*nz),dl=Math.abs(lx*nx+lz*nz);let cf=df<.12?0:sf*d.hz,cl=dl<.12?0:sl*d.hx;let rx=fx*cf+lx*cl,rz=fz*cf+lz*cl;if(!endIn){}else{const e=dt<L/2?[ax,az]:[bx,bz];rx=e[0];rz=e[1]}
      this.p.x+=nx*p;this.p.z+=nz*p;any=Math.max(any,this.hitAt(nx,nz,rx,rz,.10,.22,w.bar))}
    return any}
  hitAt(nx,nz,rx,rz,e,mu){const wy=this.w.y;const vx=this.v.x+wy*rz,vz=this.v.z-wy*rx;const vn=vx*nx+vz*nz;if(vn>=0)return 0;const rn=rz*nx-rx*nz;const k=1/this.m+rn*rn/this.I.y;const j=-(1+e)*vn/k;const tx=-nz,tz=nx,vt=vx*tx+vz*tz,rt=rz*tx-rx*tz;const kt=1/this.m+rt*rt/this.I.y;const jt=clamp(-vt/kt,-mu*j,mu*j);const X=nx*j+tx*jt,Z=nz*j+tz*jt;this.v.x+=X/this.m;this.v.z+=Z/this.m;this.w.y+=(rz*X-rx*Z)/this.I.y*.8;const im=j/this.m;if(im>.6)this.onHit?.(im,this.p.x+rx,this.p.y,this.p.z+rz,1);return im}
  posts(tmp){const d=this.d,R=Math.hypot(d.hx,d.hz)+1;COL.near(this.p.x,this.p.z,R,tmp);const fl=Math.hypot(this.f.x,this.f.z)||1,fx=this.f.x/fl,fz=this.f.z/fl,lx=fz,lz=-fx;const y=this.p.y-this.hcg;for(const c of tmp){if(c.off||Math.abs(y-c.y)>2.2)continue;const dx=c.x-this.p.x,dz=c.z-this.p.z;const a=dx*fx+dz*fz,b=dx*lx+dz*lz;const ca=clamp(a,-d.hz,d.hz),cb=clamp(b,-d.hx,d.hx);let ex=a-ca,ez=b-cb;let l=Math.hypot(ex,ez);if(l>c.r)continue;let nx,nz,p;if(l<1e-4){if(d.hz-Math.abs(a)<d.hx-Math.abs(b)){const s=a>0?-1:1;nx=fx*s;nz=fz*s;p=d.hz-Math.abs(a)+c.r}else{const s=b>0?-1:1;nx=lx*s;nz=lz*s;p=d.hx-Math.abs(b)+c.r}}else{nx=-(fx*ex+lx*ez)/l;nz=-(fz*ex+lz*ez)/l;p=c.r-l}
      const rx=fx*ca+lx*cb,rz=fz*ca+lz*cb;if(c.br){const vr=-(this.v.x*nx+this.v.z*nz);if(vr>c.br){this.v.multiplyScalar(1-c.ms/(this.m*.5+c.ms));c.off=1;breakProp(c,this);this.onHit?.(Math.min(3,c.ms*.02),c.x,y+.5,c.z,2);continue}}
      this.p.x+=nx*p;this.p.z+=nz*p;this.hitAt(nx,nz,rx,rz,.08,.3)}}
  root(M,off){off=off||V3();off.set(0,-this.hcg,0).applyQuaternion(this.q).add(this.p);return off}
}
// 圓柱型碰撞體（樹、桿、路邊物）
const COL=new Hash(16);const addCol=(x,z,r,y=0,o)=>{const c={x,z,r,y,...o};COL.add(x-r,z-r,x+r,z+r,c);return c};
const DEB=[];const debPool={};
function breakProp(c,car){const d=c.d;if(!d)return;d.hide=true;INSTD.dirty=true;GAME.onBreak?.(c,car);const sp=c.mk?.();if(!sp)return;const m=sp.veh?new T.Object3D():new T.Mesh(sp.geo,sp.mat);m.castShadow=true;m.userData.noH=1;m.position.set(d.x,(d.y||0),d.z);m.rotation.y=d.a||0;if(sp.s)m.scale.copy(sp.s);if(!sp.veh)GL.scene.add(m);const wk=sp.veh?.38:1;DEB.push({m,veh:sp.veh,v:V3(car.v.x*1.05+(Math.random()-.5)*3,2.2+car.spd*.13,car.v.z*1.05+(Math.random()-.5)*3),w:V3((Math.random()-.5)*9*wk,(Math.random()-.5)*9*wk,(Math.random()-.5)*9*wk),t:0,h:sp.h||.5});if(DEB.length>26){const o=DEB.shift();o.m.removeFromParent()}}
function stepDebris(dt){for(let i=DEB.length-1;i>=0;i--){const o=DEB[i];o.t+=dt;const m=o.m;if(o.t>14){m.removeFromParent();DEB.splice(i,1);continue}if(o.rest)continue;o.v.y-=GR*1.3*dt;m.position.addScaledVector(o.v,dt);m.rotateOnWorldAxis(_ax.copy(o.w).normalize(),o.w.length()*dt);const g=GND.q(m.position.x,m.position.z,m.position.y+1,o.g??={});if(m.position.y<g.y+o.h){m.position.y=g.y+o.h;if(o.v.y<0)o.v.y*=-.32;o.v.x*=.72;o.v.z*=.72;o.w.multiplyScalar(.6);if(o.veh)o.dn=1;else if(o.v.length()<.7)o.rest=1}
  // 機車落地後順勢側倒
  if(o.dn){const f=_df.set(0,0,1).applyQuaternion(m.quaternion),l=_dl.set(1,0,0).applyQuaternion(m.quaternion);if(!o.sd)o.sd=l.y>0?1:-1;_dq.setFromEuler(_dE.set(0,Math.atan2(f.x,f.z),o.sd*1.38,'YXZ'));m.quaternion.slerp(_dq,1-Math.exp(-6*dt));o.w.multiplyScalar(Math.exp(-5*dt));if(o.v.length()<.5&&m.quaternion.angleTo(_dq)<.02)o.rest=1}}}
const _df=V3(),_dl=V3(),_dq=new T.Quaternion(),_dE=new T.Euler();
const _ax=V3();const INSTD={dirty:false};
// 車對車：平面 OBB
function carHit(A,B){ // 具 x,z,fx,fz,hx,hz,vx,vz,wy,m,Iy
  const dx=B.x-A.x,dz=B.z-A.z;const rr=Math.hypot(A.hx,A.hz)+Math.hypot(B.hx,B.hz);if(dx*dx+dz*dz>rr*rr||Math.abs(A.y-B.y)>1.7)return null;let best=1e9,nx=0,nz=0;const ax=[[A.fx,A.fz],[A.fz,-A.fx],[B.fx,B.fz],[B.fz,-B.fx]];for(const[x,z]of ax){const ea=Math.abs(A.fx*x+A.fz*z)*A.hz+Math.abs(A.fz*x-A.fx*z)*A.hx,eb=Math.abs(B.fx*x+B.fz*z)*B.hz+Math.abs(B.fz*x-B.fx*z)*B.hx;const d=dx*x+dz*z,p=ea+eb-Math.abs(d);if(p<=0)return null;if(p<best){best=p;const s=d>0?-1:1;nx=x*s;nz=z*s}}
  // 接觸點：雙方角點落在對方體內的平均
  let cx=0,cz=0,n=0;const cor=(P,Q)=>{for(let i=0;i<4;i++){const u=(i&1?1:-1)*P.hz,v=(i&2?1:-1)*P.hx;const x=P.x+P.fx*u+P.fz*v,z=P.z+P.fz*u-P.fx*v;const ex=x-Q.x,ez=z-Q.z;if(Math.abs(ex*Q.fx+ez*Q.fz)<Q.hz+.12&&Math.abs(ex*Q.fz-ez*Q.fx)<Q.hx+.12){cx+=x;cz+=z;n++}}};cor(A,B);cor(B,A);if(!n){cx=(A.x+B.x)/2;cz=(A.z+B.z)/2;n=1}return{nx,nz,p:best,x:cx/n,z:cz/n}}
function resolveHit(A,B,c,e=.18,mu=.3){const ra=[c.x-A.x,c.z-A.z],rb=[c.x-B.x,c.z-B.z];const vx=A.vx+A.wy*ra[1]-B.vx-B.wy*rb[1],vz=A.vz-A.wy*ra[0]-B.vz+B.wy*rb[0];const vn=vx*c.nx+vz*c.nz;const ka=ra[1]*c.nx-ra[0]*c.nz,kb=rb[1]*c.nx-rb[0]*c.nz;const k=1/A.m+1/B.m+ka*ka/A.Iy+kb*kb/B.Iy;if(vn>=0)return 0;const j=-(1+e)*vn/k;const tx=-c.nz,tz=c.nx,vt=vx*tx+vz*tz;const jt=clamp(-vt/k,-mu*j,mu*j);const X=c.nx*j+tx*jt,Z=c.nz*j+tz*jt;A.dv(X/A.m,Z/A.m,(ra[1]*X-ra[0]*Z)/A.Iy);B.dv(-X/B.m,-Z/B.m,-(rb[1]*X-rb[0]*Z)/B.Iy);return j}
Car.prototype.b2=function(){const s=this._b2??={dv:(x,z,w)=>{this.v.x+=x;this.v.z+=z;this.w.y+=w*.75}};const l=Math.hypot(this.f.x,this.f.z)||1;s.x=this.p.x;s.z=this.p.z;s.y=this.p.y-this.hcg;s.fx=this.f.x/l;s.fz=this.f.z/l;s.hx=this.d.hx;s.hz=this.d.hz;s.vx=this.v.x;s.vz=this.v.z;s.wy=this.w.y;s.m=this.m;s.Iy=this.I.y;s.car=this;return s};
// ───────── 路線與 AI ─────────
// 分隔島避讓：8 向外圈＋4 向內圈取樣，避免窄島從取樣縫隙漏過
const _MD8=[0,1,2,3,4,5,6,7].map(k=>[Math.cos(k*PI/4),Math.sin(k*PI/4)]),_MD4=[[1,0],[-1,0],[0,1],[0,-1]];
const medNear=(x,z,r)=>{if(inMed(x,z))return true;for(const[c,s]of _MD8)if(inMed(x+c*r,z+s*r))return true;const r2=r*.5;for(const[c,s]of _MD4)if(inMed(x+c*r2,z+s*r2))return true;return false};
const pushMed=(x,z,px,pz,nx,nz,e,pad=1.25,allowL=false)=>{if(!medNear(x,z,pad))return null;const o0=(x-px)*nx+(z-pz)*nz,ok=(qx,qz,r)=>!medNear(qx,qz,r)&&!(typeof GND!=='undefined'&&GND.walk(qx,qz)>=.1);
  for(const r of[pad,.95,.72]){let sR=null,sL=null;for(let s=.25;s<=18;s+=.25)if(ok(x+nx*s,z+nz*s,r)){sR=s;break}
    if(allowL){const loL=e.one?-e.w+r:Math.max(e.m,0)+r;for(let s=.25;s<=12&&o0-s>=loL;s+=.25)if(ok(x-nx*s,z-nz*s,r)){sL=-s;break}}
    const best=sR!==null&&sL!==null?(Math.abs(sR)<=Math.abs(sL)?sR:sL):sR??sL;if(best!==null)return[x+nx*best,z+nz*best]}return null};
class Route{constructor(pts,o={}){ // pts:[{x,z,y,e}]
    this.loop=!!o.loop;const P=pts.map(p=>({...p}));let n=P.length;const off=[];const hasMed=typeof inMed==='function'&&M?.med;
    for(let i=0;i<n;i++){const a=P[this.loop?(i-1+n)%n:Math.max(0,i-1)],b=P[this.loop?(i+1)%n:Math.min(n-1,i+1)];const l=Math.hypot(b.x-a.x,b.z-a.z)||1;P[i].nx=-(b.z-a.z)/l;P[i].nz=(b.x-a.x)/l;const e=P[i].e,m=e.m,D=e.dm;let of=e.one?0:D?(D.bus?D.a+(D.b-D.a)*(o.lane??.34):m+(D.c-m)*(o.lane??.34)):m?m+(e.w-m)*(o.lane??.34):'MCTEQ'.includes(e.t)?(o.center??1.9):1.4;
      if('ABCD'.includes(e.t)&&RLN(e)>1&&!e.one){const q=NAV.nearest(P[i].x,P[i].z,P[i].y,k=>k===e,20),d=q&&q.tx*(b.x-a.x)+q.tz*(b.z-a.z)<0?-1:1,L=laneTaken(e,d),nl=D?D.o.length:RLN(e);if(L.some(Boolean)){let g=-1;for(let k=0;k<nl;k++)if(!L[k]&&(g<0||Math.abs(laneOff(e,k)-of)<Math.abs(laneOff(e,g)-of)))g=k;if(g>=0)of=laneOff(e,g)}if(e.lb&&q)of=lbW(e,q.s,of*d)*d}off.push(of)}
    // 雙分隔島：前段已在慢車道且側分隔島連續時，維持走慢車道直到路口缺口再切回快車道
    if(hasMed)for(let q=0;q<2;q++)for(let i=0;i<n;i++){const e=P[i].e,D=e.dm;if(!(D&&D.bi&&!D.bus)||off[i]>=D.m||P[i].y>=.8)continue;const pi=this.loop?(i-1+n)%n:i-1;if(pi>=0&&off[pi]>D.m&&medNear(P[i].x+P[i].nx*D.m,P[i].z+P[i].nz*D.m,D.h+.3))off[i]=D.o[D.nc]}
    const ROOM=[],sm=(a,k)=>{for(let q=0;q<k;q++){const c=[...a];for(let i=0;i<n;i++){if(!this.loop&&(i===0||i===n-1))continue;a[i]=(c[(i-1+n)%n]+2*c[i]+c[(i+1)%n])/4}}return a};
    // 橫向偏移平滑時套用分隔島邊界，讓變道提前在無島區完成而不斜切島頭
    if(hasMed){const loO=new Float64Array(n).fill(-1e9),hiO=new Float64Array(n).fill(1e9);
      for(let i=0;i<n;i++){if(P[i].y>=.8||off[i]<=.5)continue;const p=P[i],e=p.e;for(let s=off[i];s>=0;s-=.3)if(medNear(p.x+p.nx*s,p.z+p.nz*s,1.15)){loO[i]=Math.min(off[i],s+.3);break}if(e.dm&&off[i]<e.dm.m)hiO[i]=Math.max(off[i],e.dm.c-1.25)}
      for(let q=0;q<8;q++){const c=[...off];for(let i=0;i<n;i++){if(!this.loop&&(i===0||i===n-1))continue;off[i]=clamp((c[(i-1+n)%n]+2*c[i]+c[(i+1)%n])/4,loO[i],hiO[i])}}}
    else sm(off,4);
    const X=P.map((p,i)=>p.x+p.nx*off[i]),Z=P.map((p,i)=>p.z+p.nz*off[i]),Y=P.map(p=>p.y);{const X0=[...X],Z0=[...Z];sm(X,o.sm??3);sm(Z,o.sm??3);
      // 匝道窄且兩側有護欄：平滑造成的切彎不得超出車道
      const cl=()=>{for(let i=0;i<n;i++){const e=P[i].e;if(!'RQ'.includes(e.t)||P[i].y<.6)continue;const dx=X[i]-X0[i],dz=Z[i]-Z0[i],d=Math.hypot(dx,dz),m=Math.max(.5,e.w-2);if(d>m){X[i]=X0[i]+dx*m/d;Z[i]=Z0[i]+dz*m/d}}};cl();sm(X,1);sm(Z,1);cl();
      // 有分隔島的幹道與實際分隔島多邊形：平滑後不得切進島裡
      const HT=new Set(),mark=i=>{for(let k=-6;k<=6;k++)HT.add(this.loop?(i+k+n)%n:clamp(i+k,0,n-1))};
      const md=()=>{for(let i=0;i<n;i++){const e=P[i].e;if(e.m&&off[i]>e.m){const g=k=>P[this.loop?(i+k+n)%n:clamp(i+k,0,n-1)].e;if(![-12,-8,-4,4,8,12].some(k=>g(k).n!==e.n||!g(k).m)){const o=(X[i]-P[i].x)*P[i].nx+(Z[i]-P[i].z)*P[i].nz,lo=Math.min(e.m+1.5,off[i]);if(o<lo-.02){X[i]+=P[i].nx*(lo-o);Z[i]+=P[i].nz*(lo-o);mark(i)}}}
          if(hasMed&&Y[i]<.8){const r=pushMed(X[i],Z[i],P[i].x,P[i].z,P[i].nx,P[i].nz,e,1.25,!!(e.dm&&off[i]<e.dm.m));if(r){X[i]=r[0];Z[i]=r[1];mark(i)}}}
        if(hasMed)for(let i=0,m=this.loop?n:n-1;i<m;i++){const j=(i+1)%n;if(Y[i]>=.8||Y[j]>=.8)continue;const mx=(X[i]+X[j])*.5,mz=(Z[i]+Z[j])*.5;if(!inMed(mx,mz))continue;const oi=(X[i]-P[i].x)*P[i].nx+(Z[i]-P[i].z)*P[i].nz,oj=(X[j]-P[j].x)*P[j].nx+(Z[j]-P[j].z)*P[j].nz,t=oi<oj?i:j,r=pushMed(mx,mz,P[t].x,P[t].z,P[t].nx,P[t].nz,P[t].e,1.25,false);if(r){const dp=(r[0]-X[t])*P[t].nx+(r[1]-Z[t])*P[t].nz;if(dp>.1){X[t]+=P[t].nx*dp;Z[t]+=P[t].nz*dp;mark(t)}}}},lsm=a=>{const c=[...a];for(const i of HT)if(this.loop||i&&i<n-1)a[i]=(c[(i-1+n)%n]+2*c[i]+c[(i+1)%n])/4};/* 只重新平滑推過的那幾點，其他路段的走線不變 */for(let q=0;q<6;q++){md();for(const a of[X,Z]){lsm(a);lsm(a)}}md();
      for(let i=0;i<n;i++){const e=P[i].e,g=k=>P[this.loop?(i+k+n)%n:clamp(i+k,0,n-1)].e,mi=e.dm&&off[i]>e.dm.m?e.dm.a:e.m;ROOM[i]=mi&&off[i]>mi&&[-8,8].every(k=>g(k).n===e.n&&(g(k).m||g(k).dm))?Math.max(.15,(X[i]-P[i].x)*P[i].nx+(Z[i]-P[i].z)*P[i].nz-mi-1.15):9}}
    // 重取樣 5m
    const R=this.p=[],RP=[];const m=this.loop?n+1:n;let s=0,nx=0;for(let i=0;i<m-1;i++){const a=i%n,b=(i+1)%n;const l=Math.hypot(X[b]-X[a],Z[b]-Z[a]);while(nx<=s+l&&l>0){const t=(nx-s)/l;R.push({x:lerp(X[a],X[b],t),z:lerp(Z[a],Z[b],t),y:lerp(Y[a],Y[b],t),e:P[a].e,rm:Math.min(ROOM[a],ROOM[b])});RP.push([lerp(P[a].x,P[b].x,t),lerp(P[a].z,P[b].z,t),!!(P[a].e.dm&&off[a]<P[a].e.dm.m)]);nx+=5}s+=l}this.L=s;this.n=R.length;
    const calcT=()=>{for(let i=0;i<R.length;i++){const g=k=>R[this.loop?(i+k+R.length)%R.length:clamp(i+k,0,R.length-1)];const u=g(-1),v=g(1),l=Math.hypot(v.x-u.x,v.z-u.z)||1;R[i].tx=(v.x-u.x)/l;R[i].tz=(v.z-u.z)/l}};
    calcT();
    // 複查重取樣後的每一個引導箭頭四邊形，確保四角也不壓到分隔島
    if(hasMed){let ch=0;for(let i=0;i<R.length;i++){const p=R[i];if(p.y>=.8)continue;const nx=-p.tz,nz=p.tx;let hit=0;for(const sx of[-.68,0,.68]){for(const sy of[-1.1,0,1.1])if(inMed(p.x+nx*sx+p.tx*sy,p.z+nz*sx+p.tz*sy)){hit=1;break}if(hit)break}if(hit){const r=pushMed(p.x,p.z,RP[i][0],RP[i][1],nx,nz,p.e,1.25,RP[i][2]);if(r){p.x=r[0];p.z=r[1];ch=1}}}if(ch)calcT()}
    for(let i=0;i<R.length;i++){const g=k=>R[this.loop?(i+k+R.length)%R.length:clamp(i+k,0,R.length-1)];const a=g(-2),b=R[i],c=g(2);const A=Math.hypot(b.x-a.x,b.z-a.z),B=Math.hypot(c.x-b.x,c.z-b.z),C=Math.hypot(c.x-a.x,c.z-a.z);const ar=((b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x))/2;b.k=C>1?4*ar/(A*B*C+1e-6):0}
    for(let q=0;q<2;q++){const k=R.map(p=>p.k);R.forEach((p,i)=>{const g=j=>k[this.loop?(i+j+R.length)%R.length:clamp(i+j,0,R.length-1)];p.k=(g(-1)+g(0)*2+g(1))/4})}}
  speeds(mu,vmax,dec=8.5){const R=this.p,n=R.length;const v=new Float32Array(n);for(let i=0;i<n;i++)v[i]=Math.min(vmax,Math.sqrt(mu*GR/Math.max(Math.abs(R[i].k),1e-4)));for(let q=0;q<(this.loop?2:1);q++)for(let i=n-1;i>=0;i--){const j=this.loop?(i+1)%n:Math.min(n-1,i+1);v[i]=Math.min(v[i],Math.sqrt(v[j]*v[j]+2*dec*5))}return v}
  near(x,z,h,w=30,y){const R=this.p,n=R.length;let b=-1,bd=1e18;const f=h==null?0:h-w,t=h==null?n:h+w;for(let q=f;q<t;q++){const i=this.loop?((q%n)+n)%n:q;if(i<0||i>=n)continue;const p=R[i];const d=(p.x-x)**2+(p.z-z)**2+(y==null?0:9*(p.y-y)**2);if(d<bd){bd=d;b=i}}return{i:b,d:Math.sqrt(bd)}}
  lerp(u,o){const i=Math.floor(u),t=u-i,a=this.at(i),b=this.at(i+1);o.k=lerp(a.k,b.k,t);o.tx=lerp(a.tx,b.tx,t);o.tz=lerp(a.tz,b.tz,t);return o}
  at(i){const n=this.n;return this.p[this.loop?((Math.round(i)%n)+n)%n:clamp(Math.round(i),0,n-1)]}
  static via(list,o={}){let P=[];const L=o.loop?[...list,list[0]]:list;for(let i=0;i<L.length-1;i++){const s=NAV.path(L[i][0],L[i][1],L[i+1][0],L[i+1][1],{flt:o.flt,ay:L[i][2],by:L[i+1][2]});if(!s)continue;if(P.length)s.shift();P=P.concat(s)}
    // 途經點偏離路口會產生「進去再退出」的死巷：加密後把走回頭的部分整段剪掉
    {const D=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[i+1];D.push(a);if(b){const l=Math.hypot(b.x-a.x,b.z-a.z),n=Math.floor(l/3);for(let k=1;k<n;k++){const t=k/n;D.push({...a,x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),z:lerp(a.z,b.z,t)})}}}P=D;
      const cl=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)<3.2&&Math.abs(a.y-b.y)<2;
      for(let i=0;i<P.length;i++)for(let j=Math.min(P.length-1,i+90);j>i+3;j--)if(cl(P[i],P[j])){P.splice(i+1,j-i);break}
      if(o.loop){let bs=0,ba=0,bb=0;for(let a=0;a<60&&a<P.length;a++)for(let b=0;b<60;b++){const q=P[P.length-1-b];if(q&&a+b>bs&&a<P.length-1-b&&cl(P[a],q)){bs=a+b;ba=a;bb=b}}if(bs)P=P.slice(ba,P.length-bb)}}
    if(o.loop&&P.length>3&&Math.hypot(P[0].x-P.at(-1).x,P[0].z-P.at(-1).z)<6)P.pop();return new Route(P,o)}}
const _ra={},_rb={};
class Driver{constructor(car,route,o={}){this.c=car;this.r=route;this.sk=o.skill??.9;this.off=o.off||0;this.v=route.speeds(car.d.mu*.93*this.sk*this.sk,car.d.top/3.6,Math.max(8.5,car.d.mu*(car.d.brkMul||car.d.tireSpec?.brk||1.30)*GR*.68));this.i=route.near(car.p.x,car.p.z).i;this.prog=0;this.stuck=0;this.rb=1;this.noise=Math.random()*9}
  step(dt,others){const c=this.c,R=this.r,sp=c.v.dot(c.f);const o=this.i;const n=R.near(c.p.x,c.p.z,this.i,12);let di=n.i-o;if(R.loop){if(di<-R.n/2)di+=R.n;if(di>R.n/2)di-=R.n}this.prog+=di;this.i=n.i;this.far=n.d;
    const la=(3+Math.max(sp,0)*.22)/5;const wob=Math.sin(U.uTime.value*.31+this.noise)*.8;let of=this.off+wob;let blk=1;
    for(const q of others){if(q===c)continue;const dx=q.p.x-c.p.x,dz=q.p.z-c.p.z;const a=dx*c.f.x+dz*c.f.z,b=dx*c.l.x+dz*c.l.z;if(a>1&&a<8+sp*.55&&Math.abs(b)<2.5){const dv=sp-q.v.dot(c.f);if(dv>-2){of+=(b>0?1:-1)*2.3;if(a<6.5&&Math.abs(b)<1.8)blk=Math.min(blk,.9)}}}
    const T0=R.at(this.i+la),lim='AB'.includes(T0.e.t)?3.4:T0.e.t==='J'?3.4:T0.e.t==='K'?2.2:T0.e.t==='R'?1.2:2.0;of=clamp(of,-Math.min(lim,T0.rm??9),lim*.85);this.of=damp(this.of??of,of,1.6,dt);const tx=T0.x-T0.tz*this.of,tz=T0.z+T0.tx*this.of;const dx=tx-c.p.x,dz=tz-c.p.z;const a=dx*c.f.x+dz*c.f.z,b=dx*c.l.x+dz*c.l.z;const ld=Math.hypot(a,b)||1;// 路徑追蹤：曲率前饋＋橫向誤差/航向誤差的二階臨界阻尼回授
    const A0=R.at(this.i);const u0=this.i+clamp(((c.p.x-A0.x)*A0.tx+(c.p.z-A0.z)*A0.tz)/5,-.6,.6);const eL=(c.p.x-A0.x)*-A0.tz+(c.p.z-A0.z)*A0.tx-this.of;const vv=Math.max(sp,5);const A1=R.lerp(u0+vv*.022,_ra),kap=(R.lerp(u0+vv*.026,_rb).k+R.lerp(u0+vv*.05,_rb).k)/2;const hx=c.v.x*.6/vv+c.f.x*.4,hz=c.v.z*.6/vv+c.f.z*.4;const psi=Math.atan2(hx*-A1.tz+hz*A1.tx,hx*A1.tx+hz*A1.tz);const om=lerp(3.1,1.9,sstep(10,60,vv));const k1=Math.min(om*om*c.wb/(vv*vv),.17),k2=Math.min(2*om*c.wb/vv,1.5);const de=-Math.atan(c.wb*kap)*(1+.10*sstep(10,40,vv))+clamp(eL,-3.5,3.5)*k1+psi*k2;
    const va=Math.max(Math.abs(sp),1),dm=clamp(Math.atan(c.wb*c.d.mu*c.muK*GR*1.12/(va*va))+.085,.04,c.maxSteer);
    const vt=Math.min(this.v[this.i],R.at(this.i+2)?this.v[R.loop?(this.i+2)%R.n:Math.min(R.n-1,this.i+2)]:99)*Math.sqrt(c.muK)*this.rb*blk;const I=c.inp;I.s=clamp(-de/dm,-1,1);if(a<0)I.s=b>0?-1:1;const e=vt-sp;I.t=e>0?clamp(.25+e*.4,0,1):0;I.b=e<-1.2?clamp(-e*.16,0,1):0;I.h=0;I.lockRev=1;if(Math.abs(I.s)>.85&&sp>12)I.t*=.6;
    if(sp<1.5&&!this.hold)this.stuck+=dt;else this.stuck=Math.max(0,this.stuck-dt*2);if(this.stuck>2.6||n.d>26||c.upsd>2||c.p.y<-2.3){const p=R.at(this.i+2);c.place(p.x,p.y+.2,p.z,Math.atan2(p.tx,p.tz),8);this.stuck=0}}}
