// ───────── 車流 ─────────
const TRF={a:[],n:0,on:1,t:0,tmp:[],seq:0};
const SPDL={A:15,B:15,C:12.5,D:14.5,E:7,K:22,J:25,M:12.5,T:16,R:13,Q:12,F:5};
// 公車專用道，與路面標線同一份依據：一般路段是最內側車道 0，信義路是分隔島中央的 -1；沒有就是 null。
// 一般車不可使用，公車有專用道就走專用道。仁愛路逆向專用道不在 laneOff 的車道內，順向車本來就不會開到。
const busLane=e=>{if(e.bl!==undefined)return e.bl;const D=e.dm;return e.bl=D?D.cf?null:-1:'ABCD'.includes(e.t)&&laneK(e)[3]&RF.BUS?0:null};
const isBus=k=>TRK[k].body==='bus',mayUse=(k,e,lane)=>lane!==busLane(e)||isBus(k);
function lanePos(e,d,s,lane,q={}){const S=d>0?s:e.L-s;NAV.at(e,S,q);const o=lane<0?e.dm.c/2:laneOff(e,lane);const tx=q.tx*d,tz=q.tz*d;q.x-=tz*o;q.z+=tx*o;q.tx=tx;q.tz=tz;const a=NAV.at(e,S-1.5,_nA),b=NAV.at(e,S+1.5,_nB);q.gr=(b.y-a.y)/3*d;return q}
const _nA={},_nB={},_lp={};
// 車流行駛點：取前後兩點平均，把路線折點磨圓
const _lA={},_lB={};
function laneSm(e,d,s,lane,q={}){const w=Math.min(6.5,s-.05,e.L-s-.05);const c=lanePos(e,d,s,lane,q);if(w<.4)return c;const a=lanePos(e,d,s-w,lane,_lA),b=lanePos(e,d,s+w,lane,_lB);if(Math.abs(a.tx*b.tz-a.tz*b.tx)<.03)return c;
  let X=0,Z=0,U=0,V=0,K=0;for(let i=-4;i<=4;i++){const k=5-Math.abs(i),p=lanePos(e,d,s+w*i/4.5,lane,_lA);X+=p.x*k;Z+=p.z*k;U+=p.tx*k;V+=p.tz*k;K+=k}const l=Math.hypot(U,V)||1;c.x=X/K;c.z=Z/K;c.tx=U/l;c.tz=V/l;return c}
// 長車只走能轉入的幹道，依路型重新計算候選車種的權重。
function fitsRoad(k,t){
  if(TRK[k].bike)return 'ABCDEM'.includes(t);
  if(TRK[k].heavy||k==='bus')return 'ABDKJRQ'.includes(t);
  return true;
}
const roadFleets={};
function pickType(e){
  if(!roadFleets[e.t]){
    let total=0;
    const picks=[];
    for(const [id,d] of Object.entries(FLEET))if(fitsRoad(id,e.t))picks.push([id,total+=d.weight]);
    roadFleets[e.t]={picks,total};
  }
  const {picks,total}=roadFleets[e.t],r=Math.random()*total;
  return picks.find(([,limit])=>r<limit)[0];
}
// 匝道從路中升降時佔掉的車道：該段改走最近的空車道；整個方向都被佔就視為不通
const _lkM=new Map(),_lkQ={};
function laneTaken(e,d){const K=e.i*2+(d>0?1:0);let a=_lkM.get(K);if(a)return a;a=[];_lkM.set(K,a);if(!'ABCDE'.includes(e.t))return a;for(let ln=busLane(e)===-1?-1:0;ln<RLN(e);ln++)for(let s=2;s<e.L-1&&!a[ln];s+=3){const q=lanePos(e,d,s,ln,_lkQ);for(const g of GND.rb.at(q.x,q.z)||[]){if(!XWY(g.r.t))continue;const dx=q.x-g.x,dz=q.z-g.z,t=dx*g.tx+dz*g.tz;if(t<-1||t>g.l+1||Math.abs(dx*-g.tz+dz*g.tx)>g.w+1.2)continue;const h=g.y+(g.y1-g.y)*clamp(t/g.l)-q.y;if(h>.45&&h<4.7){a[ln]=1;break}}}return a}
// 可行駛的車道中離目標最近的一條；k 為車種。公車優先回到專用道。
const freeLane=(e,d,ln,k)=>{const a=laneTaken(e,d),B=busLane(e);if(B!==null&&isBus(k)&&!a[B])return B;let b=null,v=99;for(let i=0;i<RLN(e);i++){if(!mayUse(k,e,i))continue;const c=Math.abs(i-ln)+(a[i]?20:0);if(c<v){v=c;b=i}}return b??ln};
// 一般車能走的車道全被佔就視為不通。
const allTaken=(e,d)=>{const a=laneTaken(e,d),B=busLane(e);for(let i=0;i<RLN(e);i++)if(!a[i]&&i!==B)return false;return RLN(e)>0};
function trafficLane(k,e,lane){return TRK[k].bike?RLN(e)-1:lane}
function cruisingSpeed(d,e){return Math.min(d.top/3.6,SPDL[e.t]*(.82+Math.random()*.36)*(d.heavy?.81:d.bike?.94:1))}
function bikeLean(g,speed){return -clamp(Math.atan(g),-.66,.66)*sstep(1,5,speed)}
// 路口轉彎：前輪沿「直線—圓弧—直線」走，半徑依車種下限；空間不夠就提早起彎、延後回正
// 進出單向橋面、匝道時，選橫向最近的車道
const nearLane=(q,k,nl)=>{let b=0,bd=1e9;for(let i=0;i<nl;i++){const p=lanePos(k.e,k.d,Math.min(Math.max(k.d>0?k.e.ta:k.e.tb,3),k.e.L*.5),i,{}),d=Math.abs((p.x-q.x)*q.tz-(p.z-q.z)*q.tx);if(d<bd-.05){bd=d;b=i}}return b};
const turnLane=(q,k,nl,lane)=>{if(k.e.t==='R'&&nl<2)return 0;if(XWY(k.e.t)||q.xw||k.e.ow)return nearLane(q,k,nl);const p=lanePos(k.e,k.d,Math.max(k.d>0?k.e.ta:k.e.tb,3),0,{});if(q.tx*p.tx+q.tz*p.tz>.7)return Math.min(nl-1,lane);return q.tx*p.tz-q.tz*p.tx>0?nl-1:0};
const turnR=D=>D.bike?4.2:D.heavy?11:6.6;
function planTurn(e,d,lane,s0,tr,n,D,rk=1){
  const P=(E,dd,s,l)=>laneSm(E,dd,s,l,{});
  let a=Math.max(s0,e.L-tr),b=Math.min(Math.max(n.d>0?n.e.ta:n.e.tb,'KJRM'.includes(n.e.t)?1:3),n.e.L*.5),p,q,X=null,T=0,R=1e9;
  const cross=()=>{const c=p.tx*q.tz-p.tz*q.tx,dx=q.x-p.x,dz=q.z-p.z;if(Math.abs(c)<.25)return null;return{u:(dx*q.tz-dz*q.tx)/c,w:(p.tx*dz-p.tz*dx)/c}};
  p=P(e,d,a,lane);q=P(n.e,n.d,b,n.lane);const dot=p.tx*q.tx+p.tz*q.tz,side=p.tx*q.tz-p.tz*q.tx,th=Math.acos(clamp(dot,-1,1)),tn=Math.tan(Math.min(th,2.5)/2);
  X=dot>-.8?cross():null;
  if(X&&th>.26){const need=turnR(D)*rk*tn;
    if(X.u<need)a=Math.max(s0,a-(need-X.u),e.L*.4);if(X.w<need)b=Math.min(b+need-X.w,n.e.L*.6);
    p=P(e,d,a,lane);q=P(n.e,n.d,b,n.lane);X=cross();if(X&&X.u>.3&&X.w>.3){T=Math.min(X.u,X.w,need*(side>0?1.12:1.3));R=T/tn}else X=null}else X=null;
  // 併入、變換車道：側移愈多，拉得愈長
  if(!X&&dot>.5){const dx=q.x-p.x,dz=q.z-p.z,la=Math.abs(dx*p.tz-dz*p.tx),f=dx*p.tx+dz*p.tz,m=Math.min(34,la*6)-f;if(m>0){a=Math.max(s0,a-m/2,e.L*.4);b=Math.min(b+m/2,n.e.L*.6);p=P(e,d,a,lane);q=P(n.e,n.d,b,n.lane)}}
  const pts=[];const bez=(A,B,C,E,m)=>{for(let i=pts.length?1:0;i<=m;i++){const t=i/m,u=1-t;pts.push([u*u*u*A[0]+3*u*u*t*B[0]+3*u*t*t*C[0]+t*t*t*E[0],u*u*u*A[1]+3*u*u*t*B[1]+3*u*t*t*C[1]+t*t*t*E[1]])}};
  if(X){const cx=p.x+p.tx*X.u,cz=p.z+p.tz*X.u,A=[cx-p.tx*T,cz-p.tz*T],E=[cx+q.tx*T,cz+q.tz*T],k=4/3*Math.tan(th/4)/tn*T;
    if(X.u-T>.05)pts.push([p.x,p.z]);bez(A,[A[0]+p.tx*k,A[1]+p.tz*k],[E[0]-q.tx*k,E[1]-q.tz*k],E,18);if(X.w-T>.05)pts.push([q.x,q.z])}
  else{const D_=Math.hypot(q.x-p.x,q.z-p.z),k=D_*(dot<-.3?.67:.4);bez([p.x,p.z],[p.x+p.tx*k,p.z+p.tz*k],[q.x-q.tx*k,q.z-q.tz*k],[q.x,q.z],18);if(dot<.9)R=Math.max(D_/2/Math.max(Math.sin(th/2),.2),2.5)}
  const S=[0];for(let i=1;i<pts.length;i++)S.push(S[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  return{a,b,pts,S,L:Math.max(S[S.length-1],.05),R,y0:p.y,y1:q.y,turn:dot>.75?0:side>0?-1:1,v:th<.26?99:Math.sqrt((D.heavy?1.7:2.5)*Math.max(R,2.5))}}
// 路徑會不會壓到分隔島或人行道：照 Agent.set 的拖曳方式推算四輪軌跡（含後輪內切），回傳壓到的次數
const onKerb=(p,D)=>{if(p.y0>1||p.y1>1)return 0;const P=p.pts.slice(),n=P.length,F=D.wh[0][2],wb=D.wb,W=D.wh.map(w=>[w[0]+.16,w[2]-F]);{const A=P[n-2],B=P[n-1],l=Math.hypot(B[0]-A[0],B[1]-A[1])||1;P.push([B[0]+(B[0]-A[0])/l*wb*1.6,B[1]+(B[1]-A[1])/l*wb*1.6])}
  let hit=0,l0=Math.hypot(P[1][0]-P[0][0],P[1][1]-P[0][1])||1,rx=P[0][0]-(P[1][0]-P[0][0])/l0*wb,rz=P[0][1]-(P[1][1]-P[0][1])/l0*wb;for(let i=1;i<P.length;i++){const A=P[i-1],B=P[i],l=Math.hypot(B[0]-A[0],B[1]-A[1]),m=Math.max(1,Math.ceil(l/.5));for(let j=1;j<=m;j++){const x=lerp(A[0],B[0],j/m),z=lerp(A[1],B[1],j/m);let dx=x-rx,dz=z-rz;const q=Math.hypot(dx,dz)||1;dx/=q;dz/=q;rx=x-dx*wb;rz=z-dz*wb;for(const[o,f]of W){if(GND.walk(x+dx*f-dz*o,z+dz*f+dx*o)>0||GND.walk(x+dx*f+dz*o,z+dz*f-dx*o)>0){hit++;break}}}}return hit};
// 開到底會無路可走的方向（地圖邊緣的幹道盡頭、左轉被分隔島擋住）：不生成車、也不往那裡開
let _blk=null;const blkSet=()=>{if(_blk)return _blk;const B=_blk=new Set(),kd=Object.keys(TRK).find(k=>TRK[k].body==='sedan'),D=TRK[kd],opt=new Map();for(const e of NAV.E){if(!(e.t in SPDL)||e.t==='F')continue;for(const d of[1,-1]){const K=e.i*2+(d>0?1:0),adj=NAV.adj[d>0?e.b:e.a].filter(k=>k.e!==e&&k.e.t!=='F'&&k.e.L>9);if(e.one&&d<0||allTaken(e,d)){B.add(K);continue}if(!adj.length){if(XWY(e.t))B.add(K);continue}const tr=Math.max(d>0?e.tb:e.ta,'KJRM'.includes(e.t)?1:3),nl=RLN(e),all=new Set();let bad=0;for(let ln=0;ln<nl;ln++){if(!mayUse(kd,e,ln))continue;const q=lanePos(e,d,e.L-tr,ln,{});q.xw=XWY(e.t);let ok=0;for(const k of adj){let h=0;if(!XWY(k.e.t)&&!XWY(e.t)){const l2=freeLane(k.e,k.d,turnLane(q,k,RLN(k.e),ln),kd);for(const rk of[1,.82,.66]){const p=planTurn(e,d,ln,Math.max(0,e.L-tr-40),tr,{e:k.e,d:k.d,lane:l2},D,rk);h=onKerb(p,D);if(!h||p.R>1e8)break}}if(!h){ok=1;all.add(k.e.i*2+(k.d>0?1:0))}}if(!ok)bad=1}if(bad)B.add(K);else opt.set(K,all)}}
  for(let it=0,ch=1;ch&&it<30;it++){ch=0;for(const[K,a]of opt)if(!B.has(K)&&[...a].every(k=>B.has(k))){B.add(K);ch=1}}return B};
class Agent{constructor(e,d,s,lane,k=pickType(e)){this.id=++TRF.seq;this.e=e;this.d=d;this.s=s;this.lane=freeLane(e,d,trafficLane(k,e,lane),k);this.k=k;this.lean=0;this.D=TRK[this.k];this.col=new T.Color(this.D.cols[Math.random()*this.D.cols.length|0]);this.v=SPDL[e.t]*.7;this.vf=cruisingSpeed(this.D,e);this.spin=0;this.st=0;this.mode=0;this.br=0;this.turn=0;this.m=this.D.mass;this.Iy=this.m*(this.D.hz*this.D.hz*1.4);this.wy=0;this.dt=0;this.near=0;this.nxt=null;this.upd(0)}
  get tr(){return Math.max(this.d>0?this.e.tb:this.e.ta,'KJRM'.includes(this.e.t)?1:3)}
  upd(){const q=laneSm(this.e,this.d,this.s,this.lane,_lp);this.set(q)}
  // q 為前輪位置；後輪被拖著走，車頭方向自然連續（轉彎時後輪內切）
  set(q){const D=this.D,F=D.wh[0][2],w=D.wb;let dx,dz,l=0;if(this.rx!=null){dx=q.x-this.rx;dz=q.z-this.rz;l=Math.hypot(dx,dz)}if(l<w*.5||l>w*1.8){dx=q.tx;dz=q.tz;l=1}dx/=l;dz/=l;this.rx=q.x-dx*w;this.rz=q.z-dz*w;
    this.x=q.x-dx*F;this.z=q.z-dz*F;this.fx=dx;this.fz=dz;this.gr=damp(this.gr??q.gr,q.gr,.3,1);this.y=q.y-this.gr*F;this.yaw=Math.atan2(dx,dz)}
  choose(){const to=this.d>0?this.e.b:this.e.a;const L=NAV.adj[to].filter(k=>k.e!==this.e&&k.e.t!=='F'&&fitsRoad(this.k,k.e.t)&&k.e.L>9);if(!L.length)return null;const q=lanePos(this.e,this.d,this.e.L-this.tr,this.lane,{});q.xw=XWY(this.e.t);let W=0;const k_=[];const w=L.map(k=>{const p=lanePos(k.e,k.d,Math.max(k.d>0?k.e.ta:k.e.tb,3),0,{});const dot=p.tx*q.tx+p.tz*q.tz,right=q.tx*p.tz-q.tz*p.tx>0,nl=RLN(this.e);let v=dot>.7?6:dot>-.3?1.3:.0005;if(dot<=.7&&nl>1){if(right?this.lane<nl-1:this.lane>(busLane(this.e)===0&&!isBus(this.k)?1:0))v*=.004}{const T_=M.trn&&M.trn[this.e.i+'_'+(this.d>0?1:0)];/* 路口轉向限制：車道箭頭不允許的方向不走 */if(T_){const c=this.lane===busLane(this.e)?'s':T_[T_.length===nl?this.lane:Math.round(this.lane*(T_.length-1)/Math.max(1,nl-1))],S_=dot>.7?'sab':right?'rbc':'lac';if(!S_.includes(c))v*=[...T_].some(q=>S_.includes(q))?.03:.002}}const ln=freeLane(k.e,k.d,trafficLane(this.k,k.e,turnLane(q,k,RLN(k.e),Math.max(0,this.lane))),this.k),nn={e:k.e,d:k.d,lane:ln};let pl=null,bad=0;if(!XWY(k.e.t)&&!XWY(this.e.t))for(const rk of[1,.82,.66]){pl=planTurn(this.e,this.d,this.lane,this.s,this.tr,nn,this.D,rk);bad=onKerb(pl,this.D);if(!bad||pl.R>1e8)break}k_.push([ln,pl]);if(bad)v=0;if(blkSet().has(k.e.i*2+(k.d>0?1:0)))v*=1e-6;if(k.e.t==='E')v*=.12;if(k.e.t==='R'||k.e.t==='Q'){v*=.35;if(DECK2(this.e.t)){const u=lanePos(k.e,k.d,Math.min(6,k.e.L*.5),0,{});if(Math.abs((u.x-q.x)*q.tz-(u.z-q.z)*q.tx)>4.6)v*=.01}}if(k.e.t==='M'&&this.e.t!=='M')v*=.6;W+=v;return v});if(!W)return null;let r=Math.random()*W,i=0;while((r-=w[i])>0&&i<w.length-1)i++;while(!w[i])i=(i+1)%w.length;const k=L[i];return{e:k.e,d:k.d,lane:k_[i][0],pl:k_[i][1]??undefined}}
  drive(dt,obs){const e=this.e;let lim=this.vf,gap=1e9,lv=0;const hz=this.D.hz;
    for(const o of obs){if(o===this)continue;const dx=o.x-this.x,dz=o.z-this.z;const a=dx*this.fx+dz*this.fz;if(a<.5||a>46)continue;const b=Math.abs(dx*this.fz-dz*this.fx);if(b>this.D.hx+(o.hx||o.D?.hx||1)+.10||Math.abs((o.y||0)-this.y)>3)continue;const g=a-hz-(o.hz||o.D?.hz||2.3)-1.8;if(g<gap){gap=g;lv=Math.max(0,(o.vx||0)*this.fx+(o.vz||0)*this.fz)}}
    const rem=e.L-this.tr-this.s;const to=this.d>0?e.b:e.a;
    if(this.mode===0&&rem<48){const ax=Math.abs(this.fx)>Math.abs(this.fz)?0:1;if(WD.sig.has(to*2+ax)){const st=sigState(to,ax);const g=rem-7.6-hz+this.D.wh[0][2];if(st===0||(st===1&&g>this.v*1.1)){if(g>-3&&g<gap){gap=Math.max(g,.05);lv=0}}}if(!this.nxt&&!this.no){this.nxt=this.choose();if(!this.nxt)this.no=1}if(this.no&&this.v<.5&&this.dist>60)this.dead=1;if(this.no&&rem<gap+this.D.hz){gap=Math.max(rem-1,.05);lv=0}if(this.nxt){const q=this.nxt;const p=q.pl??=planTurn(e,this.d,this.lane,this.s,this.tr,q,this.D);lim=Math.min(lim,Math.sqrt(p.v**2+2*2*Math.max(p.a-this.s,0)));this.turn=p.turn}}else if(this.mode===1&&this.bt<this.pl.L*.72)lim=Math.min(lim,this.pl.v);
    // 彎道減速
    if(this.mode===0&&!DECK2(e.t)){const p=lanePos(e,this.d,Math.min(e.L,this.s+14),this.lane,{});const c=Math.abs(this.fx*p.tz-this.fz*p.tx);lim=Math.min(lim,lerp(lim,6,sstep(.12,.85,c)))}
    const s0=2,Th=1.25,a=2.1,b=3.2;const ds=s0+Math.max(0,this.v*Th+this.v*(this.v-lv)/(2*Math.sqrt(a*b)));let ac=a*(1-Math.pow(this.v/Math.max(lim,.5),4)-(gap<200?(ds/Math.max(gap,.3))**2:0));ac=clamp(ac,-9,a);this.v=Math.max(0,this.v+ac*dt);this.br=damp(this.br,ac<-.7||this.v<.3?1:0,10,dt);const mv=this.v*dt;const oy=this.yaw;
    if(this.mode===0){this.s+=mv;if(this.s>=(this.nxt?.pl?.a??e.L-this.tr)){const n=this.nxt||(this.no?null:this.choose());if(!n){this.s=e.L-this.tr;this.v=0;this.no=1;if(this.dist>70)this.dead=1;this.upd();return}const ov=this.s;this.pl=n.pl??planTurn(e,this.d,this.lane,this.s,this.tr,n,this.D);this.bt=Math.max(0,ov-this.pl.a);this.bi=1;this.mode=1;this.nx=n;this.nxt=null;this.curve()}else this.upd()}
    else if(this.mode===1){this.bt+=mv;this.curve()}
    this.vx=this.fx*this.v;this.vz=this.fz*this.v;this.spin=(this.spin+mv/this.D.r)%TAU;this.st=damp(this.st,clamp(wrapA(this.yaw-oy)/Math.max(mv,.02)*this.D.wb,-.55,.55),8,dt);if(this.D.bike)this.lean=damp(this.lean,bikeLean(this.v*this.v*Math.tan(this.st)/(9.81*this.D.wb),this.v),7,dt)}
  curve(){const p=this.pl;if(this.bt>=p.L){const n=this.nx;this.e=n.e;this.d=n.d;this.lane=n.lane;this.s=p.b+this.bt-p.L;this.vf=cruisingSpeed(this.D,this.e);this.mode=0;this.turn=0;this.upd();return}
    let i=this.bi;while(i<p.S.length-1&&p.S[i]<this.bt)i++;this.bi=i;const A=p.pts[i-1],B=p.pts[i],l=p.S[i]-p.S[i-1]||1,t=clamp((this.bt-p.S[i-1])/l);this.set({x:lerp(A[0],B[0],t),z:lerp(A[1],B[1],t),y:lerp(p.y0,p.y1,this.bt/p.L),tx:(B[0]-A[0])/l,tz:(B[1]-A[1])/l,gr:(p.y1-p.y0)/p.L})}
  dyn(dt){this.lean=damp(this.lean,0,8,dt);this.dt+=dt;const f=this.vx*this.fx+this.vz*this.fz,l=this.vx*this.fz-this.vz*this.fx;const fa=Math.sign(f)*Math.min(Math.abs(f),5.5*dt),la=Math.sign(l)*Math.min(Math.abs(l),9*dt);this.vx-=this.fx*fa+this.fz*la;this.vz-=this.fz*fa-this.fx*la;this.wy*=1-Math.min(1,2.2*dt);this.x+=this.vx*dt;this.z+=this.vz*dt;this.yaw+=this.wy*dt;this.fx=Math.sin(this.yaw);this.fz=Math.cos(this.yaw);this.spin+=f*dt/this.D.r;this.br=1;this.turn=0;const g=GND.q(this.x,this.z,this.y+1.2,this._g??={});this.y=damp(this.y,g.y,14,dt);
    WD.walls.near(this.x,this.z,this.D.hz+1,TRF.tmp);for(const w of TRF.tmp){if(w.skip||this.y+.9<w.y0||this.y+.2>w.y1)continue;const L=wallN(w);const tx=(w.X-w.x)/L,tz=(w.Z-w.z)/L,dx=this.x-w.x,dz=this.z-w.z,t=dx*tx+dz*tz;if(t<0||t>L)continue;const n=dx*w.nx+dz*w.nz,en=Math.abs(this.fx*w.nx+this.fz*w.nz)*this.D.hz+Math.abs(this.fz*w.nx-this.fx*w.nz)*this.D.hx;if(n<-(w.th??1)||n>=en)continue;this.x+=w.nx*(en-n);this.z+=w.nz*(en-n);const vn=this.vx*w.nx+this.vz*w.nz;if(vn<0){this.vx-=w.nx*vn*1.15;this.vz-=w.nz*vn*1.15;this.wy*=.6}}}
  b2(){const s=this._b??={dv:(x,z,w)=>{if(this.mode!==2){this.mode=2;this.dt=0}this.vx+=x;this.vz+=z;this.wy+=w;}};s.x=this.x;s.z=this.z;s.y=this.y;s.fx=this.fx;s.fz=this.fz;s.hx=this.D.hx;s.hz=this.D.hz;s.vx=this.vx||0;s.vz=this.vz||0;s.wy=this.wy;s.m=this.m;s.Iy=this.Iy;s.ag=this;return s}}
function spawnTraffic(px,pz,py,fx,fz,vis){const r=lerp(95,Q.traffic>30?270:190,Math.random()),a=Math.random()*TAU;let x=px+Math.cos(a)*r,z=pz+Math.sin(a)*r;const n=NAV.nearest(x,z,null,e=>'ABCDEKJMT'.includes(e.t)&&(e.t!=='E'||Math.random()<.12),42);if(!n)return;if(TRF.block&&TRF.block.has(n.e.k))return;const e=n.e;let d=e.one||Math.random()<.5?1:-1;if(blkSet().has(e.i*2+(d>0?1:0))){d=-d;if(blkSet().has(e.i*2+(d>0?1:0)))return}const s=d>0?n.s:e.L-n.s;const kind=pickType(e),lo=busLane(e)===0?1:0,lane=freeLane(e,d,trafficLane(kind,e,lo+(Math.random()*(RLN(e)-lo)|0)),kind);const q=lanePos(e,d,s,lane,{});const dd=Math.hypot(q.x-px,q.z-pz);if(dd<75||s>e.L-12||s<4)return;const dt=(q.x-px)*fx+(q.z-pz)*fz;if(dt>0&&dd<140&&Math.abs(q.y-py)<8&&!vis)return;for(const o of TRF.a)if(Math.hypot(o.x-q.x,o.z-q.z)<15)return;TRF.a.push(new Agent(e,d,s,lane,kind))}
function stepTraffic(dt,P,cars){const px=P.p.x,pz=P.p.z;const want=TRF.on?Math.round(Q.traffic*(TRF.dens??1)):0;for(let k=0;k<3&&TRF.a.length<want;k++)spawnTraffic(px,pz,P.p.y,P.f.x,P.f.z,TRF.fill);const obs=TRF.obs??=[];obs.length=0;for(const c of cars){const b=c.b2();obs.push(b)}for(const a of TRF.a)obs.push(a);
  for(let i=TRF.a.length-1;i>=0;i--){const a=TRF.a[i];const d=a.dist=Math.hypot(a.x-px,a.z-pz);if(a.dead||d>330||(a.mode===2&&a.dt>9&&d>60)||(!TRF.on&&d>70)||(TRF.block&&a.mode!==2&&TRF.block.has(a.e.k)&&d>60)){TRF.a.splice(i,1);continue}if(a.mode===2)a.dyn(dt);else a.drive(dt,obs)}
  // 碰撞
  for(const c of cars){const A=c.b2();for(const a of TRF.a){if(Math.abs(a.x-A.x)>9||Math.abs(a.z-A.z)>9)continue;const B=a.b2();const h=carHit(A,B);if(h){c.p.x+=h.nx*h.p*.7;c.p.z+=h.nz*h.p*.7;a.x-=h.nx*h.p*.3;a.z-=h.nz*h.p*.3;const j=resolveHit(A,B,h,.2,.25);if(j/c.m>.5)c.onHit?.(j/c.m,h.x,c.p.y,h.z,3,a);c.b2()}}}
  for(let i=0;i<TRF.a.length;i++){const a=TRF.a[i];if(a.mode!==2)continue;for(let k=0;k<TRF.a.length;k++){const b=TRF.a[k];if(k===i||(b.mode===2&&k<i)||Math.abs(a.x-b.x)>9||Math.abs(a.z-b.z)>9)continue;const A=a.b2(),B=b.b2(),h=carHit(A,B);if(h){a.x+=h.nx*h.p*.5;a.z+=h.nz*h.p*.5;b.x-=h.nx*h.p*.5;b.z-=h.nz*h.p*.5;resolveHit(A,B,h,.2,.3)}}}}
const _tm=new T.Matrix4(),_te=new T.Euler(),_blM=new T.Matrix4();
function drawTraffic(cam){const nt=U.uNight.value>.25||U.uWet.value>.6?1:0;const blink=(U.uTime.value*1.5%1)<.5?1:0;for(const a of TRF.a){_te.set(-Math.atan(a.gr||0),a.yaw,a.lean,'YXZ');_tm.makeRotationFromEuler(_te);_tm.setPosition(a.x,a.y,a.z);const hz=a.mode===2&&a.dt<9;TRQ.add(a.k,_tm,a.col,a.spin,a.st,a.D.bike?1:nt,a.br,hz?(blink?2:0):blink*a.turn*1.5,Math.hypot(a.x-cam.x,a.z-cam.z),a.id*7);blob(a.x,a.y,a.z,a.yaw,a.D.hx,a.D.hz)}}
function blob(x,y,z,yaw,hx,hz,q){const n=BLOB.count;if(n>=90)return;const c=Math.cos(yaw),s=Math.sin(yaw),w=hx*2.7,l=hz*2.36,A=BLOB.instanceMatrix.array,k=n*16;A[k]=c*w;A[k+1]=0;A[k+2]=-s*w;A[k+3]=0;A[k+4]=0;A[k+5]=1;A[k+6]=0;A[k+7]=0;A[k+8]=s*l;A[k+9]=0;A[k+10]=c*l;A[k+11]=0;A[k+12]=x;A[k+13]=y+.03;A[k+14]=z;A[k+15]=1;BLOB.count=n+1}
// 停放機車
const PARK={H:null,near:[],lx:1e9,lz:1e9};
function buildScooters(){const s=M.scoot,R=RNG(12),H=PARK.H=new Map();for(let i=0;i<s.length;i+=3){if(R()<.18)continue;const x=s[i]/10,z=s[i+1]/10,a=-s[i+2]/1000+PI/2;const d={x,z,y:null,a:a+(R()-.5)*.12,k:PARK_MODELS[Math.floor(hash2(x,z)*PARK_MODELS.length)],c:new T.Color(PARK_COLORS[R()*PARK_COLORS.length|0]),st:R()<.8?.42:-.1};const k=(x/32+4096|0)*8192+(z/32+8192|0);let l=H.get(k);if(!l)H.set(k,l=[]);l.push(d)}}
function drawScooters(c){const R=Math.min(Q.det*.62,95);if(Math.hypot(c.x-PARK.lx,c.z-PARK.lz)>7||PARK.dirty){PARK.dirty=0;PARK.lx=c.x;PARK.lz=c.z;const N=PARK.near=[];const R2=R+7;for(let i=(c.x-R2)/32+4096|0;i<=((c.x+R2)/32+4096|0);i++)for(let j=(c.z-R2)/32+8192|0;j<=((c.z+R2)/32+8192|0);j++){const l=PARK.H.get(i*8192+j);if(l)for(const d of l){if(d.hide)continue;const r=Math.hypot(d.x-c.x,d.z-c.z);if(r<R2){d.y??=GND.walk(d.x,d.z);if(!d.cl){d.cl=1;addCol(d.x,d.z,.42,d.y,{br:2.5,ms:110,d,mk:()=>({veh:{k:d.k,c:d.c,st:d.st,pv:d.pv},h:.30})})}N.push(d)}}}if(N.length>680){N.sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z));N.length=680}}
  for(const d of PARK.near){if(d.hide)continue;_te.set(0,d.a,-.156,'YXZ');_tm.makeRotationFromEuler(_te);_tm.setPosition(d.x,d.y,d.z);TRQ.add(d.k,_tm,d.c,0,d.st,0,0,0,Math.hypot(d.x-c.x,d.z-c.z),d.pv??=hash2(d.z,d.x)*997|0)}
  for(const o of DEB)if(o.veh){const m=o.m;m.updateMatrix();TRQ.add(o.veh.k,m.matrix,o.veh.c,0,o.veh.st,0,0,0,Math.hypot(m.position.x-c.x,m.position.z-c.z),o.veh.pv)}}
