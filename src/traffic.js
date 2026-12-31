// ───────── 車流 ─────────
const TRF={a:[],n:0,on:1,t:0,tmp:[],seq:0};
const SPDL={A:15,B:15,C:12.5,D:14.5,E:7,K:22,J:25,M:12.5,T:16,R:13,Q:12,F:5};
// 公車專用道，與路面標線同一份依據：一般路段是最內側車道 0，信義路是分隔島中央的 -1；沒有就是 null。
// 一般車不可使用，公車有專用道就走專用道。仁愛路逆向專用道不在 laneOff 的車道內，順向車本來就不會開到。
const busLane=e=>{if(e.bl!==undefined)return e.bl;const D=e.dm;return e.bl=D?D.cf||D.bi&&!D.bus?null:-1:'ABCD'.includes(e.t)&&laneK(e)[3]&RF.BUS?0:null};
const isBus=k=>TRK[k].body==='bus',mayUse=(k,e,lane)=>lane!==busLane(e)||isBus(k);
function lanePos(e,d,s,lane,q={}){const S=d>0?s:e.L-s;NAV.at(e,S,q);let o=lane<0?e.dm.c/2:laneOff(e,lane)-edSh(e,S)/2;if(e.lb)o=lbW(e,S,o*d)*d;const tx=q.tx*d,tz=q.tz*d;q.x-=tz*o;q.z+=tx*o;q.tx=tx;q.tz=tz;const a=NAV.at(e,S-1.5,_nA),b=NAV.at(e,S+1.5,_nB);q.gr=(b.y-a.y)/3*d;return q}
const _nA={},_nB={},_lp={};
// 車流行駛點：取前後兩點平均，把路線折點磨圓
const _lA={},_lB={};
function laneSm(e,d,s,lane,q={}){const w=Math.min(6.5,s-.05,e.L-s-.05);const c=lanePos(e,d,s,lane,q);if(w<.4)return c;const a=lanePos(e,d,s-w,lane,_lA),b=lanePos(e,d,s+w,lane,_lB);if(Math.abs(a.tx*b.tz-a.tz*b.tx)<.03)return c;
  let X=0,Z=0,U=0,V=0,K=0;for(let i=-4;i<=4;i++){const k=5-Math.abs(i),p=lanePos(e,d,s+w*i/4.5,lane,_lA);X+=p.x*k;Z+=p.z*k;U+=p.tx*k;V+=p.tz*k;K+=k}const l=Math.hypot(U,V)||1;c.x=X/K;c.z=Z/K;c.tx=U/l;c.tz=V/l;return c}
// 長車只走能轉入的幹道，依路型重新計算候選車種的權重。中型小巴可進入次要道路與山道。
function fitsRoad(k,t){
  const d=TRK[k];
  if(d.bike)return 'ABCDEM'.includes(t);
  if(d.mini)return 'ABCDEMQ'.includes(t);
  if(d.heavy||d.body==='bus'||d.body==='coach')return 'ABDKJRQ'.includes(t);
  return true;
}
const roadFleets={};
function pickType(e){
  if(!roadFleets[e.sb?'A':e.t]){
    let total=0;
    const picks=[];
    for(const [id,d] of Object.entries(FLEET))if(fitsRoad(id,e.sb?'A':e.t)){
      let w=d.weight;
      if(d.trl&&'KJ'.includes(e.t))w*=2.5;
      else if(d.body==='coach'&&'KJR'.includes(e.t))w*=3.2;
      else if(d.body==='bus'&&!d.mini&&e.t==='K')w*=.25;
      picks.push([id,total+=w]);
    }
    roadFleets[e.sb?'A':e.t]={picks,total};
  }
  const {picks,total}=roadFleets[e.sb?'A':e.t],r=Math.random()*total;
  return picks.find(([,limit])=>r<limit)[0];
}
// 匝道從路中升降時佔掉的車道：該段改走最近的空車道；整個方向都被佔就視為不通
const _lkM=new Map(),_lkQ={};
function laneTaken(e,d){const K=e.i*2+(d>0?1:0);let a=_lkM.get(K);if(a)return a;a=[];_lkM.set(K,a);if(!'ABCDE'.includes(e.t)){for(let ln=0;ln<RLN(e);ln++)if(!lnFit(e,ln))a[ln]=1;return a}for(let ln=busLane(e)===-1?-1:0;ln<RLN(e);ln++)if(lbX(e,d,ln))a[ln]=1;else for(let s=2;s<e.L-1&&!a[ln];s+=3){const q=lanePos(e,d,s,ln,_lkQ);for(const g of GND.rb.at(q.x,q.z)||[]){if(!XWY(g.r.t))continue;const dx=q.x-g.x,dz=q.z-g.z,t=dx*g.tx+dz*g.tz;if(t<-1||t>g.l+1||Math.abs(dx*-g.tz+dz*g.tx)>g.w+1.2)continue;const h=g.y+(g.y1-g.y)*clamp(t/g.l)-q.y;if(h>.45&&h<4.7){a[ln]=1;break}}}return a}
// 可行駛的車道中離目標最近的一條；k 為車種。公車優先回到專用道。
const freeLane=(e,d,ln,k)=>{const a=laneTaken(e,d),B=busLane(e);if(B!==null&&isBus(k)&&!a[B])return B;let b=null,v=99;for(let i=0;i<RLN(e);i++){if(!mayUse(k,e,i))continue;const c=Math.abs(i-ln)+(a[i]?20:0);if(c<v){v=c;b=i}}return b??ln};
// 一般車能走的車道全被佔就視為不通。
const allTaken=(e,d)=>{const a=laneTaken(e,d),B=busLane(e);for(let i=0;i<RLN(e);i++)if(!a[i]&&i!==B)return false;return RLN(e)>0};
function trafficLane(k,e,lane){return TRK[k].bike||TRK[k].trl?RLN(e)-1:lane}
function cruisingSpeed(d,e){return Math.min(d.top/3.6,SPDL[e.t]*(.82+Math.random()*.36)*(d.body==='coach'?.91:d.mini?.89:d.heavy?.81:d.bike?.94:1))}
function bikeLean(g,speed){return -clamp(Math.atan(g),-.66,.66)*sstep(1,5,speed)}
// 路口轉彎：前輪沿「直線—圓弧—直線」走，半徑依車種下限；空間不夠就提早起彎、延後回正
// 進出單向橋面、匝道時，選橫向最近的車道
const nearLane=(q,k,nl)=>{let b=0,bd=1e9;for(let i=0;i<nl;i++){const p=lanePos(k.e,k.d,Math.min(Math.max(k.d>0?k.e.ta:k.e.tb,3),k.e.L*.5),i,{}),d=Math.abs((p.x-q.x)*q.tz-(p.z-q.z)*q.tx);if(d<bd-.05){bd=d;b=i}}return b};
const turnLane=(q,k,nl,lane)=>{if(k.e.t==='R'&&nl<2)return 0;if(XWY(k.e.t)||q.xw||k.e.ow)return nearLane(q,k,nl);const p=lanePos(k.e,k.d,Math.max(k.d>0?k.e.ta:k.e.tb,3),0,{});if(q.tx*p.tx+q.tz*p.tz>.7)return Math.min(nl-1,lane);return q.tx*p.tz-q.tz*p.tx>0?nl-1:0};
const turnR=D=>D.bike?4.2:D.trl?11.5:D.mini?7.4:D.heavy?11:6.6;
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
// 路徑會不會壓到分隔島或人行道：照 Agent.set 的拖曳方式推算車輪軌跡（含後輪與半掛尾車內切），回傳壓到的次數
const onKerb=(p,D)=>{if(p.y0>1||p.y1>1)return 0;const P=p.pts.slice(),n=P.length,tr=D.trl,F=tr?tr.cabF:D.wh[0][2],wb=D.wb;
  const W=(tr?D.wh.slice(0,3).map(w=>[w[0]+.16,w[2]-tr.cabOff-F]):D.wh.map(w=>[w[0]+.16,w[2]-F]));
  const tw=tr?D.wh.slice(3).map(w=>[w[0]+.16,w[2]-tr.trlOff-tr.kingZ]):null;
  {const A=P[n-2],B=P[n-1],l=Math.hypot(B[0]-A[0],B[1]-A[1])||1;P.push([B[0]+(B[0]-A[0])/l*(tr?tr.trlWb+wb:wb*1.6),B[1]+(B[1]-A[1])/l*(tr?tr.trlWb+wb:wb*1.6)])}
  let hit=0,l0=Math.hypot(P[1][0]-P[0][0],P[1][1]-P[0][1])||1,d0x=(P[1][0]-P[0][0])/l0,d0z=(P[1][1]-P[0][1])/l0;
  let rx=P[0][0]-d0x*wb,rz=P[0][1]-d0z*wb,trx=tr?P[0][0]-d0x*(F-tr.hitchZ+tr.trlWb):0,trz=tr?P[0][1]-d0z*(F-tr.hitchZ+tr.trlWb):0;
  for(let i=1;i<P.length;i++){const A=P[i-1],B=P[i],l=Math.hypot(B[0]-A[0],B[1]-A[1]),m=Math.max(1,Math.ceil(l/.5));
    for(let j=1;j<=m;j++){const x=lerp(A[0],B[0],j/m),z=lerp(A[1],B[1],j/m);let dx=x-rx,dz=z-rz;const q=Math.hypot(dx,dz)||1;dx/=q;dz/=q;rx=x-dx*wb;rz=z-dz*wb;
      let b=0;for(const[o,f]of W){if(GND.walk(x+dx*f-dz*o,z+dz*f+dx*o)>0||GND.walk(x+dx*f+dz*o,z+dz*f-dx*o)>0){b=1;break}}
      if(tr){const hx=x-dx*(F-tr.hitchZ),hz=z-dz*(F-tr.hitchZ);let tdx=hx-trx,tdz=hz-trz;const tq=Math.hypot(tdx,tdz)||1;tdx/=tq;tdz/=tq;trx=hx-tdx*tr.trlWb;trz=hz-tdz*tr.trlWb;
        if(!b)for(const[o,f]of tw){if(GND.walk(hx+tdx*f-tdz*o,hz+tdz*f+tdx*o)>0||GND.walk(hx+tdx*f+tdz*o,hz+tdz*f-tdx*o)>0){b=1;break}}}
      if(b)hit++}}return hit};
// 開到底會無路可走的方向（地圖邊緣的幹道盡頭、左轉被分隔島擋住）：不生成車、也不往那裡開
let _blk=null;const blkSet=()=>{if(_blk)return _blk;const B=_blk=new Set(),kd=Object.keys(TRK).find(k=>TRK[k].body==='sedan'),D=TRK[kd],opt=new Map();for(const e of NAV.E){if(!(e.t in SPDL)||e.t==='F')continue;for(const d of[1,-1]){const K=e.i*2+(d>0?1:0),adj=NAV.adj[d>0?e.b:e.a].filter(k=>k.e!==e&&k.e.t!=='F'&&k.e.L>9);if(e.one&&d<0||allTaken(e,d)){B.add(K);continue}if(!adj.length){if(XWY(e.t)||M.dead?.includes(d>0?e.b:e.a))B.add(K);continue}const tr=Math.max(d>0?e.tb:e.ta,'KJRM'.includes(e.t)?1:3),nl=RLN(e),all=new Set();let bad=0;for(let ln=0;ln<nl;ln++){if(!mayUse(kd,e,ln))continue;const q=lanePos(e,d,e.L-tr,ln,{});q.xw=XWY(e.t);let ok=0;for(const k of adj){let h=0;if(!XWY(k.e.t)&&!XWY(e.t)){const l2=freeLane(k.e,k.d,turnLane(q,k,RLN(k.e),ln),kd);for(const rk of[1,.82,.66]){const p=planTurn(e,d,ln,Math.max(0,e.L-tr-40),tr,{e:k.e,d:k.d,lane:l2},D,rk);h=onKerb(p,D);if(!h||p.R>1e8)break}}if(!h){ok=1;all.add(k.e.i*2+(k.d>0?1:0))}}if(!ok)bad=1}if(bad)B.add(K);else opt.set(K,all)}}
  for(let it=0,ch=1;ch&&it<30;it++){ch=0;for(const[K,a]of opt)if(!B.has(K)&&[...a].every(k=>B.has(k))){B.add(K);ch=1}}return B};
function pickTrailer(tr){
  const list=tr.types;if(!list?.length)return{pk:'trl_dry',col:tr.cols[Math.random()*tr.cols.length|0]};
  let tot=0;for(const t of list)tot+=t.w;
  let r=Math.random()*tot,pick=list[0];
  for(const t of list){if((r-=t.w)<=0){pick=t;break}}
  return{pk:'trl_'+pick.id,col:pick.cols[Math.random()*pick.cols.length|0]};
}
class Agent{constructor(e,d,s,lane,k=pickType(e)){this.id=++TRF.seq;this.e=e;this.d=d;this.s=s;this.lane=freeLane(e,d,trafficLane(k,e,lane),k);this.k=k;this.lean=0;this.D=TRK[this.k];this.col=new T.Color(this.D.cols[Math.random()*this.D.cols.length|0]);if(this.D.trl){const p=pickTrailer(this.D.trl);this.tpk=p.pk;this.tcol=new T.Color(p.col)}this.v=SPDL[e.t]*.7;this.vf=cruisingSpeed(this.D,e);this.spin=0;this.st=0;this.mode=0;this.br=0;this.turn=0;this.m=this.D.mass;this.Iy=this.m*(this.D.hz*this.D.hz*1.4);this.wy=0;this.dt=0;this.near=0;this.nxt=null;this.upd(0)}
  get tr(){return Math.max(this.d>0?this.e.tb:this.e.ta,'KJRM'.includes(this.e.t)?1:3)}
  upd(){const q=laneSm(this.e,this.d,this.s,this.lane,_lp);this.set(q)}
  // 半掛尾車由第五輪牽引點 (hx,hy,hz) 拖曳，自然產生內輪差並獨立貼合路面坡度
  pullTrailer(hx,hy,hz,dx,dz,gr){
    const T_=this.D.trl,tw=T_.trlWb;
    let tdx,tdz,tl=0;
    if(this.trx!=null){tdx=hx-this.trx;tdz=hz-this.trz;tl=Math.hypot(tdx,tdz)}
    if(tl<tw*.5||tl>tw*1.8){tdx=dx;tdz=dz;tl=1}
    tdx/=tl;tdz/=tl;
    const da=wrapA(Math.atan2(tdx,tdz)-Math.atan2(dx,dz));
    if(Math.abs(da)>.96){const a=Math.atan2(dx,dz)+Math.sign(da)*.96;tdx=Math.sin(a);tdz=Math.cos(a)}
    this.trx=hx-tdx*tw;this.trz=hz-tdz*tw;
    this.tx=hx-tdx*T_.kingZ;this.tz=hz-tdz*T_.kingZ;
    this.tfx=tdx;this.tfz=tdz;this.tyaw=Math.atan2(tdx,tdz);
    let by=hy-gr*tw;
    if(typeof GND!=='undefined'&&GND.q&&GND.hf){const g=GND.q(this.trx,this.trz,hy+1.5,this._tg??={});if(Number.isFinite(g.y)&&Math.abs(g.y-hy)<3.5)by=g.y}
    const gT=clamp((hy-by)/tw,-.24,.24);
    this.tgr=damp(this.tgr??gT,gT,.3,1);
    this.ty=hy-this.tgr*T_.kingZ;
    this.x=(this.cx+this.tx)*.5;this.z=(this.cz+this.tz)*.5;this.y=(this.cy+this.ty)*.5;
  }
  // q 為前輪位置；後輪被拖著走，車頭方向自然連續（轉彎時後輪內切）
  set(q){const D=this.D,T_=D.trl,F=T_?T_.cabF:D.wh[0][2],w=D.wb;let dx,dz,l=0;if(this.rx!=null){dx=q.x-this.rx;dz=q.z-this.rz;l=Math.hypot(dx,dz)}if(l<w*.5||l>w*1.8){dx=q.tx;dz=q.tz;l=1}dx/=l;dz/=l;this.rx=q.x-dx*w;this.rz=q.z-dz*w;
    this.fx=dx;this.fz=dz;this.gr=damp(this.gr??q.gr,q.gr,.3,1);this.yaw=Math.atan2(dx,dz);
    if(T_){this.cx=q.x-dx*F;this.cz=q.z-dz*F;this.cy=q.y-this.gr*F;this.pullTrailer(this.cx+dx*T_.hitchZ,this.cy+this.gr*T_.hitchZ,this.cz+dz*T_.hitchZ,dx,dz,this.gr)}
    else{this.x=q.x-dx*F;this.z=q.z-dz*F;this.y=q.y-this.gr*F}}
  choose(){const to=this.d>0?this.e.b:this.e.a;const L=NAV.adj[to].filter(k=>k.e!==this.e&&k.e.t!=='F'&&fitsRoad(this.k,k.e.sb?'A':k.e.t)&&k.e.L>9);if(!L.length)return null;const q=lanePos(this.e,this.d,this.e.L-this.tr,this.lane,{});const fk=L.some(k=>k.e.sb);q.xw=XWY(this.e.t)||fk;/* 街道橋與橋旁側車道的分合點：照橫向位置選車道 */let W=0;const k_=[];const w=L.map(k=>{const p=lanePos(k.e,k.d,Math.max(k.d>0?k.e.ta:k.e.tb,3),0,{});const dot=p.tx*q.tx+p.tz*q.tz,right=q.tx*p.tz-q.tz*p.tx>0,nl=RLN(this.e);let v=dot>.7?6:dot>-.3?1.3:.0005;if(dot<=.7&&nl>1){if(right?this.lane<nl-1:this.lane>(busLane(this.e)===0&&!isBus(this.k)?1:0))v*=.004}{const T_=M.trn&&M.trn[this.e.i+'_'+(this.d>0?1:0)];/* 路口轉向限制：車道箭頭不允許的方向不走 */if(T_){const c=this.lane===busLane(this.e)?'s':T_[T_.length===nl?this.lane:Math.round(this.lane*(T_.length-1)/Math.max(1,nl-1))],S_=dot>.7?'sab':right?'rbc':'lac';if(!S_.includes(c))v*=[...T_].some(q=>S_.includes(q))?.03:.002}}const ln=freeLane(k.e,k.d,trafficLane(this.k,k.e,turnLane(q,k,RLN(k.e),Math.max(0,this.lane))),this.k),nn={e:k.e,d:k.d,lane:ln};let pl=null,bad=0;if(!XWY(k.e.t)&&!XWY(this.e.t))for(const rk of[1,.82,.66]){pl=planTurn(this.e,this.d,this.lane,this.s,this.tr,nn,this.D,rk);bad=onKerb(pl,this.D);if(!bad||pl.R>1e8)break}k_.push([ln,pl]);if(fk&&dot>.7){const u=lanePos(k.e,k.d,Math.min(6,k.e.L*.5),ln,{});if(Math.abs((u.x-q.x)*q.tz-(u.z-q.z)*q.tx)>3)v*=.01}if(bad)v=0;if(blkSet().has(k.e.i*2+(k.d>0?1:0)))v*=1e-6;if(k.e.t==='E')v*=.12;if(k.e.t==='R'||k.e.t==='Q'){v*=.35;if(DECK2(this.e.t)){const u=lanePos(k.e,k.d,Math.min(6,k.e.L*.5),0,{});if(Math.abs((u.x-q.x)*q.tz-(u.z-q.z)*q.tx)>4.6)v*=.01}}if(k.e.t==='M'&&this.e.t!=='M')v*=.6;W+=v;return v});if(!W)return null;let r=Math.random()*W,i=0;while((r-=w[i])>0&&i<w.length-1)i++;while(!w[i])i=(i+1)%w.length;const k=L[i];return{e:k.e,d:k.d,lane:k_[i][0],pl:k_[i][1]??undefined}}
  drive(dt,obs){const e=this.e,T_=this.D.trl;let lim=this.vf,gap=1e9,lv=0;const hz=T_?T_.cabHz:this.D.hz,ax0=T_?this.cx:this.x,az0=T_?this.cz:this.z,ay0=T_?this.cy:this.y;
    for(const o of obs){if(o===this||o.ag===this)continue;const dx=o.x-ax0,dz=o.z-az0;const a=dx*this.fx+dz*this.fz;if(a<.5||a>46)continue;const b=Math.abs(dx*this.fz-dz*this.fx);if(b>this.D.hx+(o.hx||o.D?.hx||1)+.10||Math.abs((o.y||0)-ay0)>3)continue;const g=a-hz-(o.hz||o.D?.hz||2.3)-1.8;if(g<gap){gap=g;lv=Math.max(0,(o.vx||0)*this.fx+(o.vz||0)*this.fz)}}
    const rem=e.L-this.tr-this.s;const to=this.d>0?e.b:e.a;
    if(this.mode===0&&rem<48){const ax=Math.abs(this.fx)>Math.abs(this.fz)?0:1;if(WD.sig.has(to*2+ax)){const st=sigState(to,ax);const g=rem-7.6-this.D.hz+this.D.wh[0][2];if(st===0||(st===1&&g>this.v*1.1)){if(g>-3&&g<gap){gap=Math.max(g,.05);lv=0}}}if(!this.nxt&&!this.no){this.nxt=this.choose();if(!this.nxt)this.no=1}if(this.no&&this.v<.5&&this.dist>60)this.dead=1;if(this.no&&rem<gap+hz){gap=Math.max(rem-1,.05);lv=0}if(this.nxt){const q=this.nxt;const p=q.pl??=planTurn(e,this.d,this.lane,this.s,this.tr,q,this.D);lim=Math.min(lim,Math.sqrt(p.v**2+2*2*Math.max(p.a-this.s,0)));this.turn=p.turn}}else if(this.mode===1&&this.bt<this.pl.L*.72)lim=Math.min(lim,this.pl.v);
    // 彎道減速
    if(this.mode===0&&!DECK2(e.t)){const p=lanePos(e,this.d,Math.min(e.L,this.s+14),this.lane,{});const c=Math.abs(this.fx*p.tz-this.fz*p.tx);lim=Math.min(lim,lerp(lim,6,sstep(.12,.85,c)))}
    const s0=2,Th=1.25,a=2.1,b=3.2;const ds=s0+Math.max(0,this.v*Th+this.v*(this.v-lv)/(2*Math.sqrt(a*b)));let ac=a*(1-Math.pow(this.v/Math.max(lim,.5),4)-(gap<200?(ds/Math.max(gap,.3))**2:0));ac=clamp(ac,-9,a);this.v=Math.max(0,this.v+ac*dt);this.br=damp(this.br,ac<-.7||this.v<.3?1:0,10,dt);const mv=this.v*dt;const oy=this.yaw;
    if(this.mode===0){this.s+=mv;if(this.s>=(this.nxt?.pl?.a??e.L-this.tr)){const n=this.nxt||(this.no?null:this.choose());if(!n){this.s=e.L-this.tr;this.v=0;this.no=1;if(this.dist>70)this.dead=1;this.upd();return}const ov=this.s;this.pl=n.pl??planTurn(e,this.d,this.lane,this.s,this.tr,n,this.D);this.bt=Math.max(0,ov-this.pl.a);this.bi=1;this.mode=1;this.nx=n;this.nxt=null;this.curve()}else this.upd()}
    else if(this.mode===1){this.bt+=mv;this.curve()}
    this.vx=this.fx*this.v;this.vz=this.fz*this.v;this.spin=(this.spin+mv/this.D.r)%TAU;this.st=damp(this.st,clamp(wrapA(this.yaw-oy)/Math.max(mv,.02)*this.D.wb,-.55,.55),8,dt);if(this.D.bike)this.lean=damp(this.lean,bikeLean(this.v*this.v*Math.tan(this.st)/(9.81*this.D.wb),this.v),7,dt)}
  curve(){const p=this.pl;if(this.bt>=p.L){const n=this.nx;this.e=n.e;this.d=n.d;this.lane=n.lane;this.s=p.b+this.bt-p.L;this.vf=cruisingSpeed(this.D,this.e);this.mode=0;this.turn=0;this.upd();return}
    let i=this.bi;while(i<p.S.length-1&&p.S[i]<this.bt)i++;this.bi=i;const A=p.pts[i-1],B=p.pts[i],l=p.S[i]-p.S[i-1]||1,t=clamp((this.bt-p.S[i-1])/l);this.set({x:lerp(A[0],B[0],t),z:lerp(A[1],B[1],t),y:lerp(p.y0,p.y1,this.bt/p.L),tx:(B[0]-A[0])/l,tz:(B[1]-A[1])/l,gr:(p.y1-p.y0)/p.L})}
  dyn(dt){if(this.down){this.dt+=dt;return} // 倒地的機車由 crash.js 求解
    this.lean=damp(this.lean,0,8,dt);this.dt+=dt;const T_=this.D.trl,hz=T_?T_.cabHz:this.D.hz;const f=this.vx*this.fx+this.vz*this.fz,l=this.vx*this.fz-this.vz*this.fx;const fa=Math.sign(f)*Math.min(Math.abs(f),5.5*dt),la=Math.sign(l)*Math.min(Math.abs(l),9*dt);this.vx-=this.fx*fa+this.fz*la;this.vz-=this.fz*fa-this.fx*la;this.wy*=1-Math.min(1,2.2*dt);
    let px=(T_?this.cx:this.x)+this.vx*dt,pz=(T_?this.cz:this.z)+this.vz*dt;this.yaw+=this.wy*dt;this.fx=Math.sin(this.yaw);this.fz=Math.cos(this.yaw);this.spin+=f*dt/this.D.r;this.br=1;this.turn=0;
    const g=GND.q(px,pz,(T_?this.cy:this.y)+1.2,this._g??={});let py=damp(T_?this.cy:this.y,g.y,14,dt);
    WD.walls.near(px,pz,hz+1,TRF.tmp);for(const w of TRF.tmp){if(w.skip||py+.9<w.y0||py+.2>w.y1)continue;const L=wallN(w);const tx=(w.X-w.x)/L,tz=(w.Z-w.z)/L,dx=px-w.x,dz=pz-w.z,t=dx*tx+dz*tz;if(t<0||t>L)continue;const n=dx*w.nx+dz*w.nz,en=Math.abs(this.fx*w.nx+this.fz*w.nz)*hz+Math.abs(this.fz*w.nx-this.fx*w.nz)*this.D.hx;if(n<-(w.th??1)||n>=en)continue;px+=w.nx*(en-n);pz+=w.nz*(en-n);const vn=this.vx*w.nx+this.vz*w.nz;if(vn<0){this.vx-=w.nx*vn*1.15;this.vz-=w.nz*vn*1.15;this.wy*=.6}}
    if(T_){this.cx=px;this.cy=py;this.cz=pz;this.pullTrailer(px+this.fx*T_.hitchZ,py+this.gr*T_.hitchZ,pz+this.fz*T_.hitchZ,this.fx,this.fz,this.gr)}
    else{this.x=px;this.y=py;this.z=pz}}
  b2(){const T_=this.D.trl,s=this._b??={dv:(x,z,w)=>{if(this.mode!==2){this.mode=2;this.dt=0}this.vx+=x;this.vz+=z;this.wy+=w;}};s.x=T_?this.cx:this.down?this.bp.x:this.x;s.z=T_?this.cz:this.down?this.bp.z:this.z;s.y=T_?this.cy:this.down?this.bp.y-.36:this.y;s.fx=this.fx;s.fz=this.fz;s.hx=this.down?Math.max(this.D.hx,.46):this.D.hx;s.hz=T_?T_.cabHz:this.D.hz;s.vx=this.vx||0;s.vz=this.vz||0;s.wy=this.wy;s.m=T_?this.m*.45:this.m;s.Iy=T_?s.m*T_.cabHz*T_.cabHz*1.4:this.Iy;s.ag=this;return s}
  b2t(){const T_=this.D.trl,s=this._bt??={dv:(x,z,w)=>{if(this.mode!==2){this.mode=2;this.dt=0}this.vx+=x*.55;this.vz+=z*.55;this.wy+=w*.25;this.trx-=this.tfz*w*T_.trlWb*.12;this.trz+=this.tfx*w*T_.trlWb*.12;}};s.x=this.tx;s.z=this.tz;s.y=this.ty;s.fx=this.tfx;s.fz=this.tfz;s.hx=this.D.hx;s.hz=T_.trlHz;s.vx=this.vx||0;s.vz=this.vz||0;s.wy=0;s.m=this.m*.65;s.Iy=s.m*T_.trlHz*T_.trlHz*1.4;s.ag=this;return s}}
// 依周圍路網、地點繁華度與實測交通量（高公局日交通量參考值、北市交工處調查）決定車流量，並為遊戲性適度封頂：
// 市中心多線幹道車流最密、郊區次之、山路稀少；高快速道路維持真實相對排行，但壓低上限保留超車空間（輛／km 車道，high 畫質基準）
const XWY_RATE={
  '國道1號':8.0,'建國高架道路':6.6,'市民高架道路':6.5,'台北橋':6.2,'汐五高架':5.8,'重陽橋':5.8,
  '基隆路高架道路':5.6,'民權大橋':5.4,'華江橋':5.3,'麥帥二橋':5.1,'環東大道':5.0,'水源快速道路':4.9,
  '國道3號':4.6,'環河快速道路':4.3,'國道3號甲線':4.0,'新生高架道路':3.6,'洲美快速道路':3.5,'信義快速道路':3.1
};
const xwyRate=(nm,u=.5)=>XWY_RATE[nm]??lerp(3.1,4.6,u);
let _tdG=null;
function trafficGrid(){
  if(_tdG)return _tdG;
  if(!NAV.E.length)return null;
  const G=new Map();
  for(const e of NAV.E){
    if(!'ABCDEKJMT'.includes(e.t)||e.n==='國道5號')continue;
    const isX='KJ'.includes(e.t),ti='ABD'.includes(e.t)?0:'CT'.includes(e.t)?1:e.t==='E'?2:isX?3:4;
    const lanes=RLN(e)*(e.one?1:2),p=e.p,xr=isX?xwyRate(e.n):0;
    const mk=e.t==='M'&&(e.n==='仰德大道'||e.n==='格致路')?1.6:1;
    for(let k=0;k<p.length-3;k+=3){
      const x0=p[k],z0=p[k+1],x1=p[k+3],z1=p[k+4],l=Math.hypot(x1-x0,z1-z0);
      if(l<.1)continue;
      const m=Math.max(1,Math.ceil(l/32)),dl=l/m*lanes;
      for(let j=0;j<m;j++){
        const f=(j+.5)/m,i=Math.floor((x0+(x1-x0)*f)/64),q=Math.floor((z0+(z1-z0)*f)/64),K=(i+4096)*8192+(q+4096);
        let c=G.get(K);if(!c)G.set(K,c=[0,0,0,0,0,0,null]);
        if(isX){c[3]+=dl/1000*xr;c[5]+=dl;if(e.n){const b=c[6]??={};b[e.n]=(b[e.n]||0)+dl}}
        else c[ti]+=dl*mk;
      }
    }
  }
  return _tdG=G;
}
function trafficZone(px,pz,rmax){
  const C=TRF._z;
  if(C&&C.rmax===rmax&&Math.hypot(px-C.x,pz-C.z)<24)return C;
  const G=trafficGrid();
  if(!G)return{x:px,z:pz,rmax,raw:0,u:0,hw:0,tot:0,xwy:{}};
  const gi=Math.floor(px/64),gj=Math.floor(pz/64);
  let urb=0,ab=0,ct=0,ev=0,kjc=0,mv=0,kjlm=0;
  const xwy={};
  for(let i=gi-10;i<=gi+10;i++){
    const dx=(i+.5)*64-px;
    for(let j=gj-10;j<=gj+10;j++){
      const c=G.get((i+4096)*8192+(j+4096));if(!c)continue;
      const d=Math.hypot(dx,(j+.5)*64-pz);
      if(d<=650)urb+=c[0]+c[1];
      if(d<=rmax+32){
        const w=clamp((rmax+32-d)/64);
        ab+=c[0]*w;ct+=c[1]*w;ev+=c[2]*w;kjc+=c[3]*w;mv+=c[4]*w;kjlm+=c[5]*w;
        if(c[6])for(const nm in c[6])xwy[nm]=(xwy[nm]||0)+c[6][nm]*w;
      }
    }
  }
  const u=clamp(urb/55000),hw=clamp((kjc-10)/18);
  const raw=(ab/1000)*lerp(3.2,7.6,u)+(ct/1000)*lerp(1.8,4.2,u)+(ev/1000)*.4+kjc+(mv/1000)*lerp(1.8,3,u);
  return TRF._z={x:px,z:pz,rmax,raw,u,hw,tot:ab+ct+ev+kjlm+mv,xwy};
}
function xwyCap(nm,e,tz){
  const lm=tz.xwy[nm],base=lm>0?lm/1000:(e?tz.rmax*2/1000*RLN(e)*2:2);
  return Math.min(28,Math.max(1,Math.round(base*xwyRate(nm,tz.u)*tz.sc)));
}
function trafficWant(px,pz,py){
  const dens=TRF.dens??1,rmax=Q.traffic>30?270:190;
  if(!TRF.on||dens<=0)return{want:0,u:0,rmax,sc:0,xwy:{},curXwy:null};
  const z=trafficZone(px,pz,rmax);
  if(z.tot<50)return{want:0,u:z.u,rmax,sc:0,xwy:z.xwy,curXwy:null};
  const sc=Q.traffic/44*dens,raw=z.raw*sc,cap=Math.min(68,44*lerp(.85,1.05,Math.max(z.u,z.hw))*sc);
  const val=raw/Math.pow(1+Math.pow(raw/Math.max(cap,1),2.4),1/2.4);
  let curXwy=null;
  if(py!=null){const pn=NAV.nearest(px,pz,py,e=>'KJ'.includes(e.t)&&e.n!=='國道5號',16);if(pn&&Math.abs(pn.y-py)<4.5)curXwy=pn.e.n}
  return{want:Math.max(1,Math.round(val)),u:z.u,rmax,sc,xwy:z.xwy,curXwy};
}
function spawnTraffic(px,pz,py,fx,fz,vis,tz=trafficWant(px,pz,py)){
  const u=tz.u,rmax=u>.6&&py<4?Math.min(tz.rmax,250):tz.rmax;
  let curNeed=false;
  if(tz.curXwy){let cnt=0;for(const o of TRF.a)if(o.e.n===tz.curXwy)cnt++;curNeed=cnt<xwyCap(tz.curXwy,null,tz)}
  const onlyCur=curNeed&&Math.random()<.78;
  const corrP=u>.3&&py<4?.5:.45,corr=onlyCur||Math.random()<corrP;
  let x,z;
  if(corr){
    const fl=Math.hypot(fx,fz)||1,ux=fx/fl,uz=fz/fl,fwd=Math.random()<.62?1:-1;
    const lo=fwd>0?(vis?85:Math.min(145,rmax-25)):85,along=lerp(lo,rmax,Math.random())*fwd,lat=(Math.random()*2-1)*(onlyCur?18:38);
    x=px+ux*along-uz*lat;z=pz+uz*along+ux*lat;
  }else{
    const r=lerp(95,rmax,Math.random()),a=Math.random()*TAU;
    x=px+Math.cos(a)*r;z=pz+Math.sin(a)*r;
  }
  const yHint=corr?py:tz.curXwy?null:(Math.random()<.45?py:null);
  const noE=Math.random()>=.1,noC=u>.35&&Math.random()<.56,noM=u>.1&&Math.random()<.5;
  const n=onlyCur
    ?NAV.nearest(x,z,yHint,e=>'KJ'.includes(e.t)&&e.n===tz.curXwy,48)
    :NAV.nearest(x,z,yHint,e=>'ABCDEKJMT'.includes(e.t)&&e.n!=='國道5號'&&!(noE&&e.t==='E')&&!(noC&&e.t==='C')&&!(noM&&e.t==='M'),42);
  if(!n)return;if(TRF.block&&TRF.block.has(n.e.k))return;const e=n.e;
  const isX='KJ'.includes(e.t);
  if(isX&&e.n){let cnt=0;for(const o of TRF.a)if(o.e.n===e.n)cnt++;if(cnt>=xwyCap(e.n,e,tz))return}
  let d=e.one||Math.random()<.5?1:-1;if(blkSet().has(e.i*2+(d>0?1:0))){d=-d;if(blkSet().has(e.i*2+(d>0?1:0)))return}const s=d>0?n.s:e.L-n.s;const kind=pickType(e),semi=!!TRK[kind].trl,lo=busLane(e)===0?1:0,lane=freeLane(e,d,trafficLane(kind,e,lo+(Math.random()*(RLN(e)-lo)|0)),kind);const q=lanePos(e,d,s,lane,{});const dd=Math.hypot(q.x-px,q.z-pz);if(dd<75||s>e.L-12||s<(semi?14:4))return;const dt=(q.x-px)*fx+(q.z-pz)*fz;if(dt>0&&dd<140&&Math.abs(q.y-py)<8&&!vis)return;
  const gap=e.t==='M'?(semi?50:45):isX?(xwyRate(e.n,u)<4.5?(semi?36:32):(semi?28:24)):(semi?22:16);
  const adjGap=isX?(semi?18:14):(semi?14:11);
  for(const o of TRF.a){
    if(Math.abs((o.y??0)-q.y)>=4.5)continue;
    const dx=o.x-q.x,dz=o.z-q.z;
    if(e.t==='M'){if(Math.hypot(dx,dz)<(o.D.trl?Math.max(gap,50):gap))return}
    else{
      const al=Math.abs(dx*q.tx+dz*q.tz),lt=Math.abs(-dx*q.tz+dz*q.tx);
      if(lt<2.8){if(al<(o.D.trl?Math.max(gap,22):gap))return}
      else if(Math.hypot(dx,dz)<(o.D.trl?Math.max(adjGap,18):adjGap))return;
    }
  }
  TRF.a.push(new Agent(e,d,s,lane,kind))}
function stepTraffic(dt,P,cars){const px=P.p.x,pz=P.p.z,tz=trafficWant(px,pz,P.p.y),want=tz.want;for(let k=0,n=TRF.fill?8:4;k<n&&TRF.a.length<want;k++)spawnTraffic(px,pz,P.p.y,P.f.x,P.f.z,TRF.fill,tz);const obs=TRF.obs??=[];obs.length=0;for(const c of cars){const b=c.b2();obs.push(b)}for(const a of TRF.a){obs.push(a.b2());if(a.D.trl)obs.push(a.b2t())}
  for(const r of CRASH.dolls)if(!r.ft){const c=r.B[0];obs.push({x:c.x,y:c.y-.4,z:c.z,hx:.5,hz:.8,vx:c.vx,vz:c.vz})} // 後方來車會為倒地的人煞停
  let trim=TRF.a.length>want?2:0;
  for(let i=TRF.a.length-1;i>=0;i--){const a=TRF.a[i];const d=a.dist=Math.hypot(a.x-px,a.z-pz);const ttl=a.down?15:9;if(a.dead||d>330||(a.mode===2&&a.dt>ttl&&d>60)||(!TRF.on&&d>70)||(TRF.block&&a.mode!==2&&TRF.block.has(a.e.k)&&d>60)){TRF.a.splice(i,1);continue}if(trim>0&&TRF.a.length>want&&a.mode!==2&&(d>210||(d>105&&(a.x-px)*P.f.x+(a.z-pz)*P.f.z<0))){TRF.a.splice(i,1);trim--;continue}if(a.mode===2)a.dyn(dt);else a.drive(dt,obs)}
  // 碰撞（半掛車分別檢測曳引車頭與半掛尾車 OBB；機車只在這裡處理低速輕推，真正的撞擊交給 crash.js）
  const pushBody=(a,B,nx,nz,p)=>{if(a.D.trl){if(B===a._bt){a.tx+=nx*p;a.tz+=nz*p;a.trx+=nx*p;a.trz+=nz*p}else{a.cx+=nx*p;a.cz+=nz*p}a.x=(a.cx+a.tx)*.5;a.z=(a.cz+a.tz)*.5}else{a.x+=nx*p;a.z+=nz*p}};
  const soft=(a,o)=>!a.D.bike||!a.down&&Math.hypot((a.vx||0)-o.vx,(a.vz||0)-o.vz)<CR.wake;
  for(const c of cars){const A=c.b2();for(const a of TRF.a){if(!c.d.bike&&!soft(a,A))continue;for(const B of a.D.trl?[a.b2(),a.b2t()]:[a.b2()]){const lim=B.hz+A.hz+2;if(Math.abs(B.x-A.x)>lim||Math.abs(B.z-A.z)>lim)continue;const h=carHit(A,B);if(h){const pc=a.D.bike&&!c.d.bike?.14:.7;c.p.x+=h.nx*h.p*pc;c.p.z+=h.nz*h.p*pc;pushBody(a,B,-h.nx,-h.nz,h.p*(1-pc));const j=resolveHit(A,B,h,.2,.25);if(j/c.m>.5)c.onHit?.(j/c.m,h.x,c.p.y,h.z,3,a);c.b2()}}}}
  for(let i=0;i<TRF.a.length;i++){const a=TRF.a[i];if(a.mode!==2||a.down)continue;for(let k=0;k<TRF.a.length;k++){const b=TRF.a[k];if(k===i||(b.mode===2&&k<i)||!soft(b,a.b2()))continue;for(const A of a.D.trl?[a.b2(),a.b2t()]:[a.b2()])for(const B of b.D.trl?[b.b2(),b.b2t()]:[b.b2()]){const lim=A.hz+B.hz+2;if(Math.abs(A.x-B.x)>lim||Math.abs(A.z-B.z)>lim)continue;const h=carHit(A,B);if(h){pushBody(a,A,h.nx,h.nz,h.p*.5);pushBody(b,B,-h.nx,-h.nz,h.p*.5);resolveHit(A,B,h,.2,.3)}}}}}
const _tm=new T.Matrix4(),_te=new T.Euler(),_blM=new T.Matrix4();
function trafficLampsOn(){return U.uNight.value>.25||U.uWet.value>.6?1:0}
function drawTraffic(cam){const nt=trafficLampsOn();const blink=(U.uTime.value*1.5%1)<.5?1:0;for(const a of TRF.a){const hz=a.mode===2&&a.dt<9,turn=hz?(blink?2:0):blink*a.turn*1.5;
    if(a.D.trl){const T_=a.D.trl,d=Math.hypot(a.x-cam.x,a.z-cam.z);
      _te.set(-Math.atan(a.gr||0),a.yaw,0,'YXZ');_tm.makeRotationFromEuler(_te);_tm.setPosition(a.cx,a.cy,a.cz);
      TRQ.addPart(a.k,'cab',_tm,a.col,a.spin,a.st,nt,a.br,turn,d,a.id*7);blob(a.cx,a.cy,a.cz,a.yaw,a.D.hx,T_.cabHz);
      _te.set(-Math.atan(a.tgr||0),a.tyaw,0,'YXZ');_tm.makeRotationFromEuler(_te);_tm.setPosition(a.tx,a.ty,a.tz);
      TRQ.addPart(a.k,a.tpk||'trl_dry',_tm,a.tcol,a.spin,0,nt,a.br,turn,d,a.id*7+3);blob(a.tx,a.ty,a.tz,a.tyaw,a.D.hx,T_.trlHz);
      continue}
    if(a.down){
      const d=Math.hypot(a.bp.x-cam.x,a.bp.z-cam.z);
      _tm.makeRotationFromQuaternion(a.bq);
      _tm.setPosition(a.x,a.y,a.z);
      TRQ.addBare(a.k,_tm,a.col,a.spin,a.st,a.dt<3.5?(a.dt<.6||blink?1:.25):0,0,a.dt<8&&blink?2:0,d,a.id*7);
      const gy=a._g?.y??a.y;
      if(a.bp.y-gy<.85)blob(a.bp.x,gy,a.bp.z,a.yaw,.52,a.D.hz);
      continue;
    }
    _te.set(-Math.atan(a.gr||0),a.yaw,a.lean,'YXZ');_tm.makeRotationFromEuler(_te);_tm.setPosition(a.x,a.y,a.z);TRQ.add(a.k,_tm,a.col,a.spin,a.st,a.D.bike?1:nt,a.br,turn,Math.hypot(a.x-cam.x,a.z-cam.z),a.id*7);blob(a.x,a.y,a.z,a.yaw,a.D.hx,a.D.hz)}}
function blob(x,y,z,yaw,hx,hz,q){const n=BLOB.count;if(n>=120)return;const c=Math.cos(yaw),s=Math.sin(yaw),w=hx*2.7,l=hz*2.36,A=BLOB.instanceMatrix.array,k=n*16;A[k]=c*w;A[k+1]=0;A[k+2]=-s*w;A[k+3]=0;A[k+4]=0;A[k+5]=1;A[k+6]=0;A[k+7]=0;A[k+8]=s*l;A[k+9]=0;A[k+10]=c*l;A[k+11]=0;A[k+12]=x;A[k+13]=y+.03;A[k+14]=z;A[k+15]=1;BLOB.count=n+1}
// 停放機車
const PARK={H:null,near:[],lx:1e9,lz:1e9};
const CPK={H:null,near:[],lx:1e9,lz:1e9};
function buildParked(){const P=M.park||[],R=RNG(77),H=CPK.H=new Map(),ids=Object.keys(FLEET).filter(k=>TRL[k]&&!FLEET[k].bike&&!FLEET[k].heavy&&FLEET[k].hz<2.5);CPK.ids=ids;
  const col=['#e9e9e6','#d9dadb','#22262b','#3b3f44','#8d9195','#b9bcbf','#6b1f1f','#2b3f63','#f2f2ef','#4a4d50'];
  for(let i=0;i<P.length;i+=5){if(!P[i+4]||P[i+3]===4)continue;const x=P[i]/10,z=P[i+1]/10,t=P[i+2]/1000,k=[ids[R()*ids.length|0],'wish','canter'][P[i+4]-1]||ids[0]/* 2 計程車、3 貨車 */,b=[FLEET[k].hx*2,0,FLEET[k].hz*2],c=Math.cos(t),s=Math.sin(t),j=(R()-.5)*.3;const d={y:drvY(x,z)??(P[i+3]>=5?.15:0),x:x+c*j,z:z+s*j,a:PI/2-t+(R()-.5)*.03+(P[i+3]>1&&R()<.35&&P[i+3]<6?PI:0),k,c:new T.Color(col[R()*col.length|0]),pv:R()*997|0};if(P[i+4]===2)d.c.set(FLEET.wish.color||'#ffbc08');
    const q=(d.x/32+4096|0)*8192+(d.z/32+8192|0);let l=H.get(q);if(!l)H.set(q,l=[]);l.push(d);
    const w=b[0]/2-.05,L=b[2]/2-.05,C=[[L,-w],[L,w],[-L,w],[-L,-w]].map(([u,v])=>[d.x+c*u-s*v,d.z+s*u+c*v]);for(let n=0;n<4;n++){const a=C[n],e=C[(n+1)%4],m=Math.hypot(e[0]-a[0],e[1]-a[1])||1;WD.walls.add(a[0],a[1],e[0],e[1],{x:a[0],z:a[1],X:e[0],Z:e[1],nx:(e[1]-a[1])/m,nz:-(e[0]-a[0])/m,y0:d.y-1,y1:d.y+1.35})}}}
function drawParked(c){const R=Math.min(Q.det*1.5,230);if(Math.hypot(c.x-CPK.lx,c.z-CPK.lz)>9){CPK.lx=c.x;CPK.lz=c.z;const N=CPK.near=[],S=R+9;for(let i=(c.x-S)/32+4096|0;i<=((c.x+S)/32+4096|0);i++)for(let j=(c.z-S)/32+8192|0;j<=((c.z+S)/32+8192|0);j++){const l=CPK.H.get(i*8192+j);if(l)for(const d of l)if(Math.hypot(d.x-c.x,d.z-c.z)<S)N.push(d)}N.sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z));if(N.length>420)N.length=420}
  for(const d of CPK.near){_te.set(0,d.a,0,'YXZ');_tm.makeRotationFromEuler(_te);_tm.setPosition(d.x,d.y,d.z);TRQ.add(d.k,_tm,d.c,0,0,0,0,0,Math.hypot(d.x-c.x,d.z-c.z),d.pv,1)}}
function buildScooters(){const s=M.scoot,R=RNG(12),H=PARK.H=new Map();for(let i=0;i<s.length;i+=3){if(R()<.18)continue;const x=s[i]/10,z=s[i+1]/10,a=-s[i+2]/1000+PI/2;const d={x,z,y:null,a:a+(R()-.5)*.12,k:PARK_MODELS[Math.floor(hash2(x,z)*PARK_MODELS.length)],c:new T.Color(PARK_COLORS[R()*PARK_COLORS.length|0]),st:R()<.8?.42:-.1};const k=(x/32+4096|0)*8192+(z/32+8192|0);let l=H.get(k);if(!l)H.set(k,l=[]);l.push(d)}}
function drawScooters(c){const R=Math.min(Q.det*.62,95);if(Math.hypot(c.x-PARK.lx,c.z-PARK.lz)>7||PARK.dirty){PARK.dirty=0;PARK.lx=c.x;PARK.lz=c.z;const N=PARK.near=[];const R2=R+7;for(let i=(c.x-R2)/32+4096|0;i<=((c.x+R2)/32+4096|0);i++)for(let j=(c.z-R2)/32+8192|0;j<=((c.z+R2)/32+8192|0);j++){const l=PARK.H.get(i*8192+j);if(l)for(const d of l){if(d.hide)continue;const r=Math.hypot(d.x-c.x,d.z-c.z);if(r<R2){d.y??=GND.walk(d.x,d.z);if(!d.cl){d.cl=1;addCol(d.x,d.z,.42,d.y,{br:2.5,ms:110,d,bk:1})}N.push(d)}}}if(N.length>680){N.sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z));N.length=680}}
  for(const d of PARK.near){if(d.hide)continue;_te.set(0,d.a,-.156,'YXZ');_tm.makeRotationFromEuler(_te);_tm.setPosition(d.x,d.y,d.z);TRQ.add(d.k,_tm,d.c,0,d.st,0,0,0,Math.hypot(d.x-c.x,d.z-c.z),d.pv??=hash2(d.z,d.x)*997|0)}
  CRASH.draw(c)}
