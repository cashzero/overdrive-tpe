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
  if(!roadFleets[e.t]){
    let total=0;
    const picks=[];
    for(const [id,d] of Object.entries(FLEET))if(fitsRoad(id,e.t)){
      let w=d.weight;
      if(d.trl&&'KJ'.includes(e.t))w*=2.5;
      else if(d.body==='coach'&&'KJR'.includes(e.t))w*=3.2;
      else if(d.body==='bus'&&!d.mini&&e.t==='K')w*=.25;
      picks.push([id,total+=w]);
    }
    roadFleets[e.t]={picks,total};
  }
  const {picks,total}=roadFleets[e.t],r=Math.random()*total;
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
let _blk=null;const blkSet=()=>{if(_blk)return _blk;const B=_blk=new Set(),kd=Object.keys(TRK).find(k=>TRK[k].body==='sedan'),D=TRK[kd],opt=new Map();for(const e of NAV.E){if(!(e.t in SPDL)||e.t==='F')continue;for(const d of[1,-1]){const K=e.i*2+(d>0?1:0),adj=NAV.adj[d>0?e.b:e.a].filter(k=>k.e!==e&&k.e.t!=='F'&&k.e.L>9);if(e.one&&d<0||allTaken(e,d)){B.add(K);continue}if(!adj.length){if(XWY(e.t))B.add(K);continue}const tr=Math.max(d>0?e.tb:e.ta,'KJRM'.includes(e.t)?1:3),nl=RLN(e),all=new Set();let bad=0;for(let ln=0;ln<nl;ln++){if(!mayUse(kd,e,ln))continue;const q=lanePos(e,d,e.L-tr,ln,{});q.xw=XWY(e.t);let ok=0;for(const k of adj){let h=0;if(!XWY(k.e.t)&&!XWY(e.t)){const l2=freeLane(k.e,k.d,turnLane(q,k,RLN(k.e),ln),kd);for(const rk of[1,.82,.66]){const p=planTurn(e,d,ln,Math.max(0,e.L-tr-40),tr,{e:k.e,d:k.d,lane:l2},D,rk);h=onKerb(p,D);if(!h||p.R>1e8)break}}if(!h){ok=1;all.add(k.e.i*2+(k.d>0?1:0))}}if(!ok)bad=1}if(bad)B.add(K);else opt.set(K,all)}}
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
  choose(){const to=this.d>0?this.e.b:this.e.a;const L=NAV.adj[to].filter(k=>k.e!==this.e&&k.e.t!=='F'&&fitsRoad(this.k,k.e.t)&&k.e.L>9);if(!L.length)return null;const q=lanePos(this.e,this.d,this.e.L-this.tr,this.lane,{});q.xw=XWY(this.e.t);let W=0;const k_=[];const w=L.map(k=>{const p=lanePos(k.e,k.d,Math.max(k.d>0?k.e.ta:k.e.tb,3),0,{});const dot=p.tx*q.tx+p.tz*q.tz,right=q.tx*p.tz-q.tz*p.tx>0,nl=RLN(this.e);let v=dot>.7?6:dot>-.3?1.3:.0005;if(dot<=.7&&nl>1){if(right?this.lane<nl-1:this.lane>(busLane(this.e)===0&&!isBus(this.k)?1:0))v*=.004}{const T_=M.trn&&M.trn[this.e.i+'_'+(this.d>0?1:0)];/* 路口轉向限制：車道箭頭不允許的方向不走 */if(T_){const c=this.lane===busLane(this.e)?'s':T_[T_.length===nl?this.lane:Math.round(this.lane*(T_.length-1)/Math.max(1,nl-1))],S_=dot>.7?'sab':right?'rbc':'lac';if(!S_.includes(c))v*=[...T_].some(q=>S_.includes(q))?.03:.002}}const ln=freeLane(k.e,k.d,trafficLane(this.k,k.e,turnLane(q,k,RLN(k.e),Math.max(0,this.lane))),this.k),nn={e:k.e,d:k.d,lane:ln};let pl=null,bad=0;if(!XWY(k.e.t)&&!XWY(this.e.t))for(const rk of[1,.82,.66]){pl=planTurn(this.e,this.d,this.lane,this.s,this.tr,nn,this.D,rk);bad=onKerb(pl,this.D);if(!bad||pl.R>1e8)break}k_.push([ln,pl]);if(bad)v=0;if(blkSet().has(k.e.i*2+(k.d>0?1:0)))v*=1e-6;if(k.e.t==='E')v*=.12;if(k.e.t==='R'||k.e.t==='Q'){v*=.35;if(DECK2(this.e.t)){const u=lanePos(k.e,k.d,Math.min(6,k.e.L*.5),0,{});if(Math.abs((u.x-q.x)*q.tz-(u.z-q.z)*q.tx)>4.6)v*=.01}}if(k.e.t==='M'&&this.e.t!=='M')v*=.6;W+=v;return v});if(!W)return null;let r=Math.random()*W,i=0;while((r-=w[i])>0&&i<w.length-1)i++;while(!w[i])i=(i+1)%w.length;const k=L[i];return{e:k.e,d:k.d,lane:k_[i][0],pl:k_[i][1]??undefined}}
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
  dyn(dt){if(this.down){this.dynBike(dt);return}this.lean=damp(this.lean,0,8,dt);this.dt+=dt;const T_=this.D.trl,hz=T_?T_.cabHz:this.D.hz;const f=this.vx*this.fx+this.vz*this.fz,l=this.vx*this.fz-this.vz*this.fx;const fa=Math.sign(f)*Math.min(Math.abs(f),5.5*dt),la=Math.sign(l)*Math.min(Math.abs(l),9*dt);this.vx-=this.fx*fa+this.fz*la;this.vz-=this.fz*fa-this.fx*la;this.wy*=1-Math.min(1,2.2*dt);
    let px=(T_?this.cx:this.x)+this.vx*dt,pz=(T_?this.cz:this.z)+this.vz*dt;this.yaw+=this.wy*dt;this.fx=Math.sin(this.yaw);this.fz=Math.cos(this.yaw);this.spin+=f*dt/this.D.r;this.br=1;this.turn=0;
    const g=GND.q(px,pz,(T_?this.cy:this.y)+1.2,this._g??={});let py=damp(T_?this.cy:this.y,g.y,14,dt);
    WD.walls.near(px,pz,hz+1,TRF.tmp);for(const w of TRF.tmp){if(w.skip||py+.9<w.y0||py+.2>w.y1)continue;const L=wallN(w);const tx=(w.X-w.x)/L,tz=(w.Z-w.z)/L,dx=px-w.x,dz=pz-w.z,t=dx*tx+dz*tz;if(t<0||t>L)continue;const n=dx*w.nx+dz*w.nz,en=Math.abs(this.fx*w.nx+this.fz*w.nz)*hz+Math.abs(this.fz*w.nx-this.fx*w.nz)*this.D.hx;if(n<-(w.th??1)||n>=en)continue;px+=w.nx*(en-n);pz+=w.nz*(en-n);const vn=this.vx*w.nx+this.vz*w.nz;if(vn<0){this.vx-=w.nx*vn*1.15;this.vz-=w.nz*vn*1.15;this.wy*=.6}}
    if(T_){this.cx=px;this.cy=py;this.cz=pz;this.pullTrailer(px+this.fx*T_.hitchZ,py+this.gr*T_.hitchZ,pz+this.fz*T_.hitchZ,this.fx,this.fz,this.gr)}
    else{this.x=px;this.y=py;this.z=pz}}
  // 機車被撞倒：轉入 3D 剛體側翻／滑行，並將騎士拋飛出去
  knockBike(dvx,dvz,dwy,hx,hz,hvx,hvz,ovx,ovz){
    const imp=Math.hypot(dvx,dvz);
    if(this.down){
      // 已經倒地的機車再被撞到：追加彈跳與翻滾
      this.vy=Math.min(6.5,(this.vy||0)+clamp(imp*.20,.3,3.6));
      this.bw.x+=clamp(-dvz*.35,-6,6);
      this.bw.y+=clamp(dwy*.9,-8,8);
      this.bw.z+=clamp(dvx*.35,-6,6);
      this.bRest=0;
      return;
    }
    this.down=1;this.mode=2;this.dt=0;this.bRest=0;
    const hcg=this.bHcg=.36;
    const q=_bQ0.setFromEuler(_bE0.set(-Math.atan(this.gr||0),this.yaw,this.lean,'YXZ'));
    this.bq=q.clone();
    const up=_bU.set(0,hcg,0).applyQuaternion(this.bq);
    this.bp=V3(this.x+up.x,this.y+up.y,this.z+up.z);
    // 撞擊側向分量決定倒向哪一側（左撞往右倒，右撞往左倒）
    const lx=this.fz,lz=-this.fx;
    const lat=dvx*lx+dvz*lz,fwd=dvx*this.fx+dvz*this.fz;
    const side=Math.abs(lat)>.35?(lat>0?1:-1):(dwy>=0?1:-1);
    this.bSide=side;
    this.vy=clamp(.85+imp*.25,0.75,6.8);
    // 3D 角速度：以車身縱軸側翻為主，輔以偏航旋轉與俯仰翻轉
    const rollW=side*clamp(3.6+imp*.42,3.6,10.8);
    const pitchW=clamp(-fwd*.22+(Math.random()-.5)*1.2,-5.5,5.5);
    const yawW=clamp(this.wy*1.1+(Math.random()-.5)*1.8,-9.5,9.5);
    this.bw=V3(this.fx*rollW+lx*pitchW,yawW,this.fz*rollW+lz*pitchW);
    this.wSpin=Math.max(0,(ovx*this.fx+ovz*this.fz)/this.D.r);
    this.st=clamp((this.st||0)+side*(.42+Math.random()*.35),-.82,.82);
    this.m=this.D.mass*.62;this.Iy=this.m*(this.D.hz*this.D.hz*1.2);
    // 生成飛出的多關節騎士
    RIDERS.spawn({id:this.k,col:this.col,x:this.x,y:this.y,z:this.z,q:this.bq,ovx,ovz,dvx,dvz,hvx,hvz,fx:this.fx,fz:this.fz,side});
  }
  dynBike(dt){
    this.dt+=dt;
    const hcg=this.bHcg||.36,p=this.bp,q=this.bq,w=this.bw;
    this.vy-=GR*1.12*dt;
    p.x+=this.vx*dt;p.y+=this.vy*dt;p.z+=this.vz*dt;
    // 依角速度積分 3D 四元數
    const wl=w.length();
    if(wl>1e-4){
      _bAx.copy(w).multiplyScalar(1/wl);
      _bDq.setFromAxisAngle(_bAx,Math.min(wl*dt,.65));
      q.premultiply(_bDq).normalize();
    }
    const fx=_bF.set(0,0,1).applyQuaternion(q);
    const lx=_bL.set(1,0,0).applyQuaternion(q);
    const up=_bU.set(0,1,0).applyQuaternion(q);
    // 依車身三軸投影計算離地包絡高度：直立貼輪、側倒貼殼、倒立不穿地
    const radY=Math.abs(lx.y)*.24+Math.abs(up.y)*(up.y>=0?hcg:.60)+Math.abs(fx.y)*.42;
    const g=GND.q(p.x,p.z,p.y+1.2,this._g??={});
    const floorY=g.y+radY;
    let onGnd=false;
    if(p.y<=floorY){
      p.y=floorY;onGnd=true;
      const spd=Math.hypot(this.vx,this.vz);
      if(this.vy<-1.8){
        const bnc=-this.vy;
        this.vy=bnc*.24;
        this.vx*=.84;this.vz*=.84;
        if(typeof FX!=='undefined'&&FX.spark)for(let k=0;k<Math.min(8,2+(bnc*1.5|0));k++)FX.spark(p.x+(Math.random()-.5)*.4,g.y+.08,p.z+(Math.random()-.5)*.4,this.vx*.45+(Math.random()-.5)*4,1+Math.random()*2.8,this.vz*.45+(Math.random()-.5)*4);
        w.multiplyScalar(.70);
      }else{
        this.vy=0;
      }
      // 金屬車殼磨地滑行摩擦
      if(spd>1e-3){
        const dec=Math.min(spd,(up.y>.5?6.5:9.6)*dt);
        this.vx-=this.vx/spd*dec;this.vz-=this.vz/spd*dec;
        if(spd>3.2&&typeof FX!=='undefined'&&FX.spark&&Math.random()<dt*spd*2.6){
          FX.spark(p.x+(Math.random()-.5)*.5,g.y+.06,p.z+(Math.random()-.5)*.5,this.vx*.35+(Math.random()-.5)*2.5,.6+Math.random()*2.0,this.vz*.35+(Math.random()-.5)*2.5);
        }
      }
      // 接地後順勢平穩側倒（收斂至 ±79° 側躺貼地）
      const side=lx.y>0?1:lx.y<0?-1:(this.bSide||1);
      this.bSide=side;
      const yaw=Math.atan2(fx.x,fx.z);
      _bQt.setFromEuler(_bE0.set(0,yaw,side*1.38,'YXZ'));
      q.slerp(_bQt,1-Math.exp(-5.5*dt));
      w.multiplyScalar(Math.exp(-4.8*dt));
    }else{
      w.multiplyScalar(1-Math.min(1,.35*dt));
    }
    // 牆壁／護欄反彈
    if(typeof WD!=='undefined'&&WD.walls){
      WD.walls.near(p.x,p.z,this.D.hz+1,TRF.tmp);
      for(const wl_ of TRF.tmp){
        if(wl_.skip||p.y+.6<wl_.y0||p.y-.2>wl_.y1)continue;
        const L=wallN(wl_);if(L<.05)continue;
        const tx=(wl_.X-wl_.x)/L,tz=(wl_.Z-wl_.z)/L,dx=p.x-wl_.x,dz=p.z-wl_.z,t=dx*tx+dz*tz;
        if(t<0||t>L)continue;
        const n=dx*wl_.nx+dz*wl_.nz,en=.55;
        if(n<-(wl_.th??1)||n>=en)continue;
        p.x+=wl_.nx*(en-n);p.z+=wl_.nz*(en-n);
        const vn=this.vx*wl_.nx+this.vz*wl_.nz;
        if(vn<0){this.vx-=wl_.nx*vn*1.25;this.vz-=wl_.nz*vn*1.25;w.multiplyScalar(.65);if(typeof FX!=='undefined'&&FX.spark)FX.spark(p.x,p.y,p.z,wl_.nx*3,2,wl_.nz*3)}
      }
    }
    // 輪胎慣性空轉逐漸停下
    this.wSpin=(this.wSpin||0)*Math.exp(-2.6*dt);
    this.spin=(this.spin+this.wSpin*dt)%TAU;
    this.br=0;this.turn=0;
    const f2=_bF.set(0,0,1).applyQuaternion(q);
    const fl=Math.hypot(f2.x,f2.z)||1;
    this.fx=f2.x/fl;this.fz=f2.z/fl;this.yaw=Math.atan2(this.fx,this.fz);
    this.wy=w.y;
    const u2=_bU.set(0,hcg,0).applyQuaternion(q);
    this.x=p.x-u2.x;this.y=p.y-u2.y;this.z=p.z-u2.z;
    if(onGnd&&Math.hypot(this.vx,this.vz)<.18&&w.length()<.25)this.bRest=1;
  }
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
  let trim=TRF.a.length>want?2:0;
  for(let i=TRF.a.length-1;i>=0;i--){const a=TRF.a[i];const d=a.dist=Math.hypot(a.x-px,a.z-pz);const ttl=a.down?15:9;if(a.dead||d>330||(a.mode===2&&a.dt>ttl&&d>60)||(!TRF.on&&d>70)||(TRF.block&&a.mode!==2&&TRF.block.has(a.e.k)&&d>60)){TRF.a.splice(i,1);continue}if(trim>0&&TRF.a.length>want&&a.mode!==2&&(d>210||(d>105&&(a.x-px)*P.f.x+(a.z-pz)*P.f.z<0))){TRF.a.splice(i,1);trim--;continue}if(a.mode===2)a.dyn(dt);else a.drive(dt,obs)}
  // 碰撞（半掛車分別檢測曳引車頭與半掛尾車 OBB；機車受撞立即倒車甩出騎士）
  const pushBody=(a,B,nx,nz,p)=>{if(a.D.trl){if(B===a._bt){a.tx+=nx*p;a.tz+=nz*p;a.trx+=nx*p;a.trz+=nz*p}else{a.cx+=nx*p;a.cz+=nz*p}a.x=(a.cx+a.tx)*.5;a.z=(a.cz+a.tz)*.5}else if(a.down){a.bp.x+=nx*p;a.bp.z+=nz*p;a.x+=nx*p;a.z+=nz*p}else{a.x+=nx*p;a.z+=nz*p}};
  const hitBike=(a,ovx,ovz,owy,h,hvx,hvz,j)=>{if(!a.D.bike)return false;const dvx=(a.vx||0)-ovx,dvz=(a.vz||0)-ovz,dwy=(a.wy||0)-owy;if(!a.down&&(j>80||Math.hypot(dvx,dvz)>.55)){a.knockBike(dvx,dvz,dwy,h.x,h.z,hvx,hvz,ovx,ovz);return true}if(a.down&&(j>60||Math.hypot(dvx,dvz)>.6))a.knockBike(dvx,dvz,dwy,h.x,h.z,hvx,hvz,ovx,ovz);return false};
  for(const c of cars){const A=c.b2();for(const a of TRF.a){for(const B of a.D.trl?[a.b2(),a.b2t()]:[a.b2()]){const lim=B.hz+A.hz+2;if(Math.abs(B.x-A.x)>lim||Math.abs(B.z-A.z)>lim)continue;const h=carHit(A,B);if(h){const pc=a.D.bike&&!c.d.bike?(a.down?.05:.14):.7;c.p.x+=h.nx*h.p*pc;c.p.z+=h.nz*h.p*pc;pushBody(a,B,-h.nx,-h.nz,h.p*(1-pc));const ovx=a.vx||0,ovz=a.vz||0,owy=a.wy||0,hvx=A.vx,hvz=A.vz;const j=resolveHit(A,B,h,.2,.25);const knocked=hitBike(a,ovx,ovz,owy,h,hvx,hvz,j);if(j/c.m>.5||knocked)c.onHit?.(Math.max(j/c.m,knocked?1.2:0),h.x,c.p.y,h.z,3,a);c.b2()}}}}
  for(let i=0;i<TRF.a.length;i++){const a=TRF.a[i];if(a.mode!==2)continue;for(let k=0;k<TRF.a.length;k++){const b=TRF.a[k];if(k===i||(b.mode===2&&k<i))continue;for(const A of a.D.trl?[a.b2(),a.b2t()]:[a.b2()])for(const B of b.D.trl?[b.b2(),b.b2t()]:[b.b2()]){const lim=A.hz+B.hz+2;if(Math.abs(A.x-B.x)>lim||Math.abs(A.z-B.z)>lim)continue;const h=carHit(A,B);if(h){pushBody(a,A,h.nx,h.nz,h.p*.5);pushBody(b,B,-h.nx,-h.nz,h.p*.5);const avx=a.vx||0,avz=a.vz||0,awy=a.wy||0,bvx=b.vx||0,bvz=b.vz||0,bwy=b.wy||0;const j=resolveHit(A,B,h,.2,.3);hitBike(a,avx,avz,awy,h,bvx,bvz,j);hitBike(b,bvx,bvz,bwy,h,avx,avz,j)}}}}}
const _tm=new T.Matrix4(),_te=new T.Euler(),_blM=new T.Matrix4(),_bQ0=new T.Quaternion(),_bDq=new T.Quaternion(),_bQt=new T.Quaternion(),_bE0=new T.Euler(),_bAx=V3(),_bF=V3(),_bL=V3(),_bU=V3();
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
      if(a.bp.y-gy<1.8)blob(a.bp.x,gy,a.bp.z,a.yaw,.52,a.D.hz);
      continue;
    }
    _te.set(-Math.atan(a.gr||0),a.yaw,a.lean,'YXZ');_tm.makeRotationFromEuler(_te);_tm.setPosition(a.x,a.y,a.z);TRQ.add(a.k,_tm,a.col,a.spin,a.st,a.D.bike?1:nt,a.br,turn,Math.hypot(a.x-cam.x,a.z-cam.z),a.id*7);blob(a.x,a.y,a.z,a.yaw,a.D.hx,a.D.hz)}}
function blob(x,y,z,yaw,hx,hz,q){const n=BLOB.count;if(n>=120)return;const c=Math.cos(yaw),s=Math.sin(yaw),w=hx*2.7,l=hz*2.36,A=BLOB.instanceMatrix.array,k=n*16;A[k]=c*w;A[k+1]=0;A[k+2]=-s*w;A[k+3]=0;A[k+4]=0;A[k+5]=1;A[k+6]=0;A[k+7]=0;A[k+8]=s*l;A[k+9]=0;A[k+10]=c*l;A[k+11]=0;A[k+12]=x;A[k+13]=y+.03;A[k+14]=z;A[k+15]=1;BLOB.count=n+1}
// 停放機車
const PARK={H:null,near:[],lx:1e9,lz:1e9};
const CPK={H:null,near:[],lx:1e9,lz:1e9};
function buildParked(){const P=M.park||[],R=RNG(77),H=CPK.H=new Map(),ids=Object.keys(FLEET).filter(k=>TRL[k]&&!FLEET[k].bike&&!FLEET[k].heavy&&FLEET[k].hz<2.5);CPK.ids=ids;
  const col=['#e9e9e6','#d9dadb','#22262b','#3b3f44','#8d9195','#b9bcbf','#6b1f1f','#2b3f63','#f2f2ef','#4a4d50'];
  for(let i=0;i<P.length;i+=5){if(!P[i+4]||P[i+3]===4)continue;const x=P[i]/10,z=P[i+1]/10,t=P[i+2]/1000,k=[ids[R()*ids.length|0],'wish','canter'][P[i+4]-1]||ids[0]/* 2 計程車、3 貨車 */,b=[FLEET[k].hx*2,0,FLEET[k].hz*2],c=Math.cos(t),s=Math.sin(t),j=(R()-.5)*.3;const d={y:P[i+3]>=5?drvY(x,z)??.15:0,x:x+c*j,z:z+s*j,a:PI/2-t+(R()-.5)*.03+(P[i+3]>1&&R()<.35&&P[i+3]<6?PI:0),k,c:new T.Color(col[R()*col.length|0]),pv:R()*997|0};if(P[i+4]===2)d.c.set(FLEET.wish.color||'#ffbc08');
    const q=(d.x/32+4096|0)*8192+(d.z/32+8192|0);let l=H.get(q);if(!l)H.set(q,l=[]);l.push(d);
    const w=b[0]/2-.05,L=b[2]/2-.05,C=[[L,-w],[L,w],[-L,w],[-L,-w]].map(([u,v])=>[d.x+c*u-s*v,d.z+s*u+c*v]);for(let n=0;n<4;n++){const a=C[n],e=C[(n+1)%4],m=Math.hypot(e[0]-a[0],e[1]-a[1])||1;WD.walls.add(a[0],a[1],e[0],e[1],{x:a[0],z:a[1],X:e[0],Z:e[1],nx:(e[1]-a[1])/m,nz:-(e[0]-a[0])/m,y0:-1,y1:1.35})}}}
function drawParked(c){const R=Math.min(Q.det*1.5,230);if(Math.hypot(c.x-CPK.lx,c.z-CPK.lz)>9){CPK.lx=c.x;CPK.lz=c.z;const N=CPK.near=[],S=R+9;for(let i=(c.x-S)/32+4096|0;i<=((c.x+S)/32+4096|0);i++)for(let j=(c.z-S)/32+8192|0;j<=((c.z+S)/32+8192|0);j++){const l=CPK.H.get(i*8192+j);if(l)for(const d of l)if(Math.hypot(d.x-c.x,d.z-c.z)<S)N.push(d)}N.sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z));if(N.length>420)N.length=420}
  for(const d of CPK.near){_te.set(0,d.a,0,'YXZ');_tm.makeRotationFromEuler(_te);_tm.setPosition(d.x,d.y,d.z);TRQ.add(d.k,_tm,d.c,0,0,0,0,0,Math.hypot(d.x-c.x,d.z-c.z),d.pv,1)}}
function buildScooters(){const s=M.scoot,R=RNG(12),H=PARK.H=new Map();for(let i=0;i<s.length;i+=3){if(R()<.18)continue;const x=s[i]/10,z=s[i+1]/10,a=-s[i+2]/1000+PI/2;const d={x,z,y:null,a:a+(R()-.5)*.12,k:PARK_MODELS[Math.floor(hash2(x,z)*PARK_MODELS.length)],c:new T.Color(PARK_COLORS[R()*PARK_COLORS.length|0]),st:R()<.8?.42:-.1};const k=(x/32+4096|0)*8192+(z/32+8192|0);let l=H.get(k);if(!l)H.set(k,l=[]);l.push(d)}}
function drawScooters(c){const R=Math.min(Q.det*.62,95);if(Math.hypot(c.x-PARK.lx,c.z-PARK.lz)>7||PARK.dirty){PARK.dirty=0;PARK.lx=c.x;PARK.lz=c.z;const N=PARK.near=[];const R2=R+7;for(let i=(c.x-R2)/32+4096|0;i<=((c.x+R2)/32+4096|0);i++)for(let j=(c.z-R2)/32+8192|0;j<=((c.z+R2)/32+8192|0);j++){const l=PARK.H.get(i*8192+j);if(l)for(const d of l){if(d.hide)continue;const r=Math.hypot(d.x-c.x,d.z-c.z);if(r<R2){d.y??=GND.walk(d.x,d.z);if(!d.cl){d.cl=1;addCol(d.x,d.z,.42,d.y,{br:2.5,ms:110,d,mk:()=>({veh:{k:d.k,c:d.c,st:d.st,pv:d.pv},h:.30})})}N.push(d)}}}if(N.length>680){N.sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z));N.length=680}}
  for(const d of PARK.near){if(d.hide)continue;_te.set(0,d.a,-.156,'YXZ');_tm.makeRotationFromEuler(_te);_tm.setPosition(d.x,d.y,d.z);TRQ.add(d.k,_tm,d.c,0,d.st,0,0,0,Math.hypot(d.x-c.x,d.z-c.z),d.pv??=hash2(d.z,d.x)*997|0)}
  for(const o of DEB)if(o.veh){const m=o.m;m.updateMatrix();TRQ.add(o.veh.k,m.matrix,o.veh.c,0,o.veh.st,0,0,0,Math.hypot(m.position.x-c.x,m.position.z-c.z),o.veh.pv)}}

// ───────── 通用人形布娃娃物理（機車騎士與行人共用） ─────────
const RIDER_SPEC={
  duke:   {saddle:.755,lean:.08,suit:[.047,.098,.081],helm:[.76,.78,.80],pack:0},
  jog:    {saddle:.734,lean:.04,suit:[.222,.137,.161],helm:null,pack:1},
  gp:     {saddle:.745,lean:.10,suit:[.214,.165,.112],helm:[.76,.78,.80],pack:2},
  gogoro2:{saddle:.756,lean:.09,suit:[.091,.107,.124],helm:[.76,.78,.80],pack:0},
  cygnus: {saddle:.785,lean:.22,suit:[.032,.056,.109],helm:[.018,.020,.024],pack:0},
  jet:    {saddle:.778,lean:.26,suit:[.156,.018,.023],helm:[.105,.113,.122],pack:0}
};
// 與 people.js 著色器同步的行人上衣／下身調色盤
const PED_TOP=[[0.92,0.91,0.88],[0.10,0.11,0.13],[0.16,0.24,0.42],[0.62,0.60,0.56],[0.44,0.10,0.10],[0.30,0.42,0.36],[0.78,0.66,0.44],[0.34,0.46,0.62],[0.80,0.50,0.48],[0.22,0.22,0.24],[0.86,0.84,0.74],[0.40,0.34,0.46]];
const PED_BOT=[[0.13,0.13,0.15],[0.18,0.22,0.32],[0.44,0.38,0.30],[0.28,0.28,0.29],[0.60,0.56,0.48],[0.10,0.10,0.11]];
const pedHash=(sd,k)=>{const v=Math.sin(sd*k)*43758.5453;return v-Math.floor(v)};
const _rV0=V3(),_rV1=V3(),_rV2=V3(),_rAx=V3(),_rDq=new T.Quaternion(),_rQt=new T.Quaternion(),_rM=new T.Matrix4(),_rTx=V3(),_rTy=V3(),_rTz=V3(),_rUp=V3(0,1,0);
const RAGDOLL={list:[],helmets:[],props:[],G:null,M:null,
  init(){
    if(this.G)return;
    const mk=(g,sx,sy,sz,tx,ty,tz)=>{if(sx!==1||sy!==1||sz!==1)g.scale(sx,sy,sz);if(tx||ty||tz)g.translate(tx,ty,tz);return g};
    this.G={
      pelvis:mk(new T.SphereGeometry(.155,10,7),1.06,.78,.88,0,0,0),
      torso:mk(new T.CylinderGeometry(.182,.152,.44,10),1,1,.70,0,.22,0),
      neck:mk(new T.CylinderGeometry(.056,.064,.10,8),1,1,1,0,.04,0),
      helmet:mk(new T.SphereGeometry(.152,12,9),.94,1.04,1.05,0,0,0),
      visor:mk(new T.SphereGeometry(.152,10,7),.94,.52,.96,0,-.012,.038),
      hRed:new T.BoxGeometry(.09,.024,.016).translate(0,-.048,-.152),
      head:mk(new T.SphereGeometry(.112,10,8),.92,1.06,.98,0,0,0),
      hair:mk(new T.SphereGeometry(.118,10,6),.95,.82,1.0,0,.032,-.012),
      uArm:mk(new T.CylinderGeometry(.055,.046,.27,8),1,1,1,0,-.135,0),
      fArm:mk(new T.CylinderGeometry(.045,.037,.25,8),1,1,1,0,-.125,0),
      glove:mk(new T.SphereGeometry(.048,7,5),.92,.85,1.15,0,-.02,.015),
      thigh:mk(new T.CylinderGeometry(.080,.064,.37,8),1,1,1,0,-.185,0),
      shin:mk(new T.CylinderGeometry(.060,.046,.36,8),1,1,1,0,-.18,0),
      shoe:new T.BoxGeometry(.096,.074,.22).translate(0,-.03,.052),
      pack:new T.BoxGeometry(.27,.34,.14).translate(0,.22,-.155),
      umbTop:new T.ConeGeometry(.42,.18,10,1,true).translate(0,.30,0),
      umbPole:new T.CylinderGeometry(.008,.008,.56,6).translate(0,.04,0)
    };
    const std=(r,g,b,ro=.84,mt=0)=>new T.MeshStandardMaterial({color:new T.Color().setRGB(r,g,b),roughness:ro,metalness:mt});
    this.M={
      denim:std(.025,.046,.093,.88),
      black:std(.014,.016,.019,.72),
      clad:std(.036,.042,.048,.78),
      visor:std(.010,.016,.024,.09,.15),
      red:std(.42,.012,.014,.35),
      skin:std(.52,.33,.24,.78),
      hair:std(.018,.016,.015,.85),
      pole:std(.55,.58,.60,.38,.7),
      suit:{},helm:{},dyn:{}
    };
  },
  matColor(c,ro=.84,mt=0,side=T.FrontSide){
    this.init();
    const col=Array.isArray(c)?new T.Color().setRGB(c[0],c[1],c[2]):(c?.isColor?c.clone():new T.Color(c||'#555'));
    const key=col.getHex()+'_'+Math.round(ro*100)+'_'+side;
    return this.M.dyn[key]??=new T.MeshStandardMaterial({color:col,roughness:ro,metalness:mt,side});
  },
  matSuit(id){
    const s=(RIDER_SPEC[id]||RIDER_SPEC.duke).suit;
    return this.M.suit[id]??=new T.MeshStandardMaterial({color:new T.Color().setRGB(s[0],s[1],s[2]),roughness:.82});
  },
  matHelm(id,col){
    const sp=RIDER_SPEC[id]||RIDER_SPEC.duke;
    const key=sp.helm?id:'jog_'+(col?col.getHex():0);
    let m=this.M.helm[key];
    if(!m){
      const c=sp.helm?new T.Color().setRGB(sp.helm[0],sp.helm[1],sp.helm[2]):(col?col.clone():new T.Color('#824356'));
      m=this.M.helm[key]=new T.MeshStandardMaterial({color:c,roughness:.22,metalness:.08});
    }
    return m;
  },
  mesh(g,m){const o=new T.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;o.userData.noH=1;return o},
  buildHelmetGroup(hm){
    const g=new T.Group();
    g.add(this.mesh(this.G.helmet,hm),this.mesh(this.G.visor,this.M.visor),this.mesh(this.G.hRed,this.M.red));
    return g;
  },
  buildUmbrellaGroup(col){
    const g=new T.Group();
    g.add(this.mesh(this.G.umbTop,this.matColor(col,.65,0,T.DoubleSide)),this.mesh(this.G.umbPole,this.M.pole));
    return g;
  },
  buildRig({topMat,botMat,handMat,neckMat,helmMat,helmOff,packMat,scale=1}){
    this.init();
    const G=this.G,M=this.M;
    const root=new T.Group();root.userData.noH=1;
    if(scale!==1)root.scale.setScalar(scale);
    const pelvis=this.mesh(G.pelvis,botMat);pelvis.position.set(0,-.15,0);root.add(pelvis);
    const torso=new T.Group();torso.position.set(0,-.07,0);root.add(torso);
    torso.add(this.mesh(G.torso,topMat));
    if(packMat)torso.add(this.mesh(G.pack,packMat));
    const neck=this.mesh(G.neck,neckMat);neck.position.set(0,.42,.01);torso.add(neck);
    const head=new T.Group();head.position.set(0,.58,.02);torso.add(head);
    if(helmOff||!helmMat){head.add(this.mesh(G.head,M.skin),this.mesh(G.hair,M.hair))}
    else head.add(this.buildHelmetGroup(helmMat));
    const mkArm=s=>{
      const sh=new T.Group();sh.position.set(s*.185,.39,.01);torso.add(sh);
      sh.add(this.mesh(G.uArm,topMat));
      const el=new T.Group();el.position.set(0,-.27,0);sh.add(el);
      el.add(this.mesh(G.fArm,topMat));
      const gl=this.mesh(G.glove,handMat);gl.position.set(0,-.25,0);el.add(gl);
      return{sh,el};
    };
    const mkLeg=s=>{
      const hp=new T.Group();hp.position.set(s*.105,-.15,-.01);root.add(hp);
      hp.add(this.mesh(G.thigh,botMat));
      const kn=new T.Group();kn.position.set(0,-.37,0);hp.add(kn);
      kn.add(this.mesh(G.shin,botMat));
      const sh=this.mesh(G.shoe,M.black);sh.position.set(0,-.36,0);kn.add(sh);
      return{hp,kn};
    };
    const armL=mkArm(1),armR=mkArm(-1),legL=mkLeg(1),legR=mkLeg(-1);
    return{root,torso,head,armL,armR,legL,legR,hm:helmMat};
  },
  pushBody(r){
    r.ft=0;r.alpha=1;
    this.applyPose(r);
    r.rig.root.position.copy(r.p);r.rig.root.quaternion.copy(r.q);
    if(typeof GL!=='undefined'&&GL.scene)GL.scene.add(r.rig.root);
    this.list.push(r);
    if(this.list.length>20){const old=this.list.shift();this.disposeFade(old);old.rig.root.removeFromParent()}
    return r;
  },
  pushProp(m,p,v,q,w,rad=.15,isHelm=false){
    m.position.copy(p);m.quaternion.copy(q);
    if(typeof GL!=='undefined'&&GL.scene)GL.scene.add(m);
    const o={m,p,v,q:q.clone(),w,t:0,ft:0,alpha:1,rest:0,rad,isHelm,_g:{}};
    this.props.push(o);
    if(isHelm)this.helmets.push(o);
    if(this.props.length>20){
      const old=this.props.shift();this.disposeFade(old);old.m.removeFromParent();
      if(old.isHelm){const k=this.helmets.indexOf(old);if(k>=0)this.helmets.splice(k,1)}
    }
    return o;
  },
  // 進入淡出階段時才複製獨立透明材質，避免影響其他未淡出的共用材質實例
  setFade(root,obj,alpha){
    alpha=clamp(alpha,0,1);
    obj.alpha=alpha;
    if(!obj._fm){
      const mats=[],seen=new Map();
      root.traverse(o=>{
        if(!o.isMesh||!o.material)return;
        let fm=seen.get(o.material);
        if(!fm){
          fm=o.material.clone();
          fm.transparent=true;fm.depthWrite=false;
          seen.set(o.material,fm);mats.push(fm);
        }
        o.material=fm;o.castShadow=false;
      });
      obj._fm=mats;
    }
    for(const m of obj._fm)m.opacity=alpha;
  },
  disposeFade(obj){
    if(!obj?._fm)return;
    for(const m of obj._fm)m.dispose();
    obj._fm=null;
  },
  // 統一入口：kind === 'ped' 生成行人布娃娃，否則生成機車騎士布娃娃
  spawn(opts){return opts?.kind==='ped'?this.spawnPed(opts):this.spawnRider(opts)},
  spawnRider({id,col,x,y,z,q,ovx=0,ovz=0,dvx=0,dvz=0,hvx,hvz,fx=0,fz=1,side=1}){
    this.init();
    const sp=RIDER_SPEC[id]||RIDER_SPEC.duke;
    const imp=Math.hypot(dvx,dvz),rel=Math.hypot((hvx??0)-ovx,(hvz??0)-ovz);
    const hitSpd=Math.max(imp,rel*.82);
    const helmOff=hitSpd>13.5&&Math.random()<.48;
    const sm=this.matSuit(id),hm=this.matHelm(id,col);
    const rig=this.buildRig({topMat:sm,botMat:this.M.denim,handMat:this.M.black,neckMat:this.M.black,helmMat:hm,helmOff,packMat:sp.pack?(sp.pack===2?this.M.clad:sm):null});
    const hip=sp.saddle+.079;
    // 騎士質心相對於機車底部原點的位置
    const off=_rV0.set(0,hip+.16,-.18).applyQuaternion(q);
    const p=V3(x+off.x,y+off.y,z+off.z);
    // 結合原行進慣性與撞擊動量（不重複疊加，呈現真實拋飛弧線）
    const vx=ovx*.72+dvx*.66+((hvx??ovx)-ovx)*.18+(Math.random()-.5)*1.4;
    const vz=ovz*.72+dvz*.66+((hvz??ovz)-ovz)*.18+(Math.random()-.5)*1.4;
    const vy=clamp(2.2+hitSpd*.26+Math.random()*.9,2.0,8.2);
    // 依撞擊方向產生前/後空翻與側翻角速度
    const lx=fz,lz=-fx;
    const fwdImp=dvx*fx+dvz*fz,latImp=dvx*lx+dvz*lz;
    const pitchW=clamp(-fwdImp*.42+(Math.random()-.5)*2.4,-8.5,8.5);
    const rollW=clamp((latImp*.45||side*3.2)+(Math.random()-.5)*2.0,-8.5,8.5);
    const yawW=clamp((Math.random()-.5)*6.5+side*1.8,-7,7);
    const w=V3(lx*pitchW+fx*rollW,yawW,lz*pitchW+fz*rollW);
    const wl=w.length();if(wl>11)w.multiplyScalar(11/wl);
    // 初始關節角度對齊騎乘坐姿，隨後於空中自然甩開揮舞
    const j={
      sX:[sp.lean,0],hX:[-.05,0],hY:[0,0],
      aLX:[-1.12,(Math.random()-.5)*4],aLZ:[.16,2.5],fLX:[-.42,0],
      aRX:[-1.12,(Math.random()-.5)*4],aRZ:[-.16,-2.5],fRX:[-.42,0],
      tLX:[-1.28,3.2],tLZ:[.14,.8],kLX:[1.48,-2.5],
      tRX:[-1.28,2.6],tRZ:[-.14,-.8],kRX:[1.48,-2.0]
    };
    const r=this.pushBody({kind:'rider',rig,p,v:V3(vx,vy,vz),q:q.clone(),w,j,t:0,gt:0,bnc:0,rest:0,scale:1,sd:Math.random()*6.28,
      poseA:(.6+Math.random()*.6)*(Math.random()<.5?1:-1),poseB:(Math.random()-.5)*.5,_g:{}});
    // 猛烈撞擊時安全帽獨立飛脫彈跳滾走
    if(helmOff){
      const hg=this.buildHelmetGroup(hm);
      const ho=_rV1.set(0,.58,.02).applyQuaternion(q);
      this.pushProp(hg,V3(p.x+ho.x,p.y+ho.y,p.z+ho.z),V3(vx*1.08+(Math.random()-.5)*3.2,vy*1.12+1.4,vz*1.08+(Math.random()-.5)*3.2),q,V3((Math.random()-.5)*14,(Math.random()-.5)*14,(Math.random()-.5)*14),.15,true);
    }
    return r;
  },
  // 行人被撞飛：對齊行人上衣／褲子配色、身高與當下步態，並支援雨天雨傘脫手飛出
  spawnPed({x,y,z,yaw=0,ovx=0,ovz=0,hvx=0,hvz=0,hx,hz,topCol,botCol,scale=1,sd=Math.random(),pack=0,walkPh=0,umbrella=null}){
    this.init();
    const tc=topCol??PED_TOP[Math.floor(pedHash(sd,127.1)*11.99)];
    const bc=botCol??PED_BOT[Math.floor(pedHash(sd,311.7)*5.99)];
    const topMat=this.matColor(tc,.84),botMat=this.matColor(bc,.88);
    const rig=this.buildRig({topMat,botMat,handMat:this.M.skin,neckMat:this.M.skin,helmMat:null,helmOff:true,packMat:pack?this.M.clad:null,scale});
    const q=new T.Quaternion().setFromAxisAngle(_rUp,yaw);
    const p=V3(x,y+.96*scale,z);
    const rvx=hvx-ovx,rvz=hvz-ovz,rel=Math.hypot(rvx,rvz);
    let ox=hx!=null?x-hx:rvx,oz=hz!=null?z-hz:rvz;
    const ol=Math.hypot(ox,oz);
    if(ol>.01){ox/=ol;oz/=ol}else{ox=Math.sin(yaw);oz=Math.cos(yaw)}
    const vx=hvx*.76+ovx*.24+ox*clamp(1.6+rel*.14,1.4,4.4)+(Math.random()-.5)*1.2;
    const vz=hvz*.76+ovz*.24+oz*clamp(1.6+rel*.14,1.4,4.4)+(Math.random()-.5)*1.2;
    const vy=clamp(1.85+rel*.26+Math.random()*.85,1.75,7.6);
    // 保險桿撞擊下肢低於質心，產生往車頭上方倒翻的角速度
    const spin=clamp(3.2+rel*.35,3.0,9.5);
    const w=V3(-oz*spin+(Math.random()-.5)*2.4,(Math.random()-.5)*6.0,ox*spin+(Math.random()-.5)*2.4);
    const wl=w.length();if(wl>10.5)w.multiplyScalar(10.5/wl);
    const sw=Math.sin(walkPh);
    const j={
      sX:[.04,(Math.random()-.5)*3],hX:[0,(Math.random()-.5)*3],hY:[0,0],
      aLX:[-sw*.36,(Math.random()-.5)*5],aLZ:[.10,3.2],fLX:[-.24,-2],
      aRX:[sw*.36,(Math.random()-.5)*5],aRZ:[-.10,-3.2],fRX:[-.24,-2],
      tLX:[sw*.36,(Math.random()-.5)*4],tLZ:[.05,1.2],kLX:[Math.max(0,-sw)*.45+.06,2],
      tRX:[-sw*.36,(Math.random()-.5)*4],tRZ:[-.05,-1.2],kRX:[Math.max(0,sw)*.45+.06,2]
    };
    const r=this.pushBody({kind:'ped',rig,p,v:V3(vx,vy,vz),q,w,j,t:0,gt:0,bnc:0,rest:0,scale,sd:sd*TAU,
      poseA:(.6+Math.random()*.6)*(Math.random()<.5?1:-1),poseB:(Math.random()-.5)*.5,_g:{}});
    if(umbrella){
      const ug=this.buildUmbrellaGroup(umbrella);
      this.pushProp(ug,V3(p.x,p.y+.45*scale,p.z),V3(vx*.95+(Math.random()-.5)*2.5,vy*1.18+1.5,vz*.95+(Math.random()-.5)*2.5),q,V3((Math.random()-.5)*11,(Math.random()-.5)*9,(Math.random()-.5)*11),.22,false);
    }
    return r;
  },
  applyPose(r){
    const{rig,j}=r;
    rig.torso.rotation.x=j.sX[0];
    rig.head.rotation.set(j.hX[0],j.hY[0],0);
    rig.armL.sh.rotation.set(j.aLX[0],0,j.aLZ[0]);
    rig.armL.el.rotation.x=j.fLX[0];
    rig.armR.sh.rotation.set(j.aRX[0],0,j.aRZ[0]);
    rig.armR.el.rotation.x=j.fRX[0];
    rig.legL.hp.rotation.set(j.tLX[0],0,j.tLZ[0]);
    rig.legL.kn.rotation.x=j.kLX[0];
    rig.legR.hp.rotation.set(j.tRX[0],0,j.tRZ[0]);
    rig.legR.kn.rotation.x=j.kRX[0];
  },
  clear(){
    for(const r of this.list){this.disposeFade(r);r.rig.root.removeFromParent()}
    for(const h of this.props){this.disposeFade(h);h.m.removeFromParent()}
    this.list.length=0;this.props.length=0;this.helmets.length=0;
  },
  step(dt,cars){
    if(!dt)return;
    const ref=cars?.[0]?.p;
    const FADE_DELAY=.65,FADE_DUR=1.35,FADE_END=FADE_DELAY+FADE_DUR;
    const driveJ=(jv,tgt,k,dp,lo,hi,kick=0)=>{
      jv[1]+=((tgt-jv[0])*k-jv[1]*dp+kick)*dt;
      jv[0]+=jv[1]*dt;
      if(jv[0]<lo){jv[0]=lo;if(jv[1]<0)jv[1]*=-.25}
      else if(jv[0]>hi){jv[0]=hi;if(jv[1]>0)jv[1]*=-.25}
    };
    for(let i=this.list.length-1;i>=0;i--){
      const r=this.list[i];r.t+=dt;
      const dist=ref?Math.hypot(r.p.x-ref.x,r.p.z-ref.z):0;
      if(dist>240){this.disposeFade(r);r.rig.root.removeFromParent();this.list.splice(i,1);continue}
      if(!r.rest){
        r.v.y-=GR*1.08*dt;
        r.p.addScaledVector(r.v,dt);
        const wl=r.w.length();
        if(wl>1e-4){
          _rAx.copy(r.w).multiplyScalar(1/wl);
          _rDq.setFromAxisAngle(_rAx,Math.min(wl*dt,.7));
          r.q.premultiply(_rDq).normalize();
        }
        const bUp=_rV0.set(0,1,0).applyQuaternion(r.q);
        const bFw=_rV1.set(0,0,1).applyQuaternion(r.q);
        const sc=r.scale||1;
        // 依身體傾斜度估算質心離地高度：平躺約 0.15m，直立/倒立約 0.54m
        const radY=lerp(.15,.54,Math.abs(bUp.y))*sc;
        const g=GND.q(r.p.x,r.p.z,r.p.y+1.2,r._g);
        const floorY=g.y+radY;
        if(r.p.y<=floorY){
          r.p.y=floorY;r.gt+=dt;
          const hSpd=Math.hypot(r.v.x,r.v.z);
          if(r.v.y<-1.8){
            const impact=-r.v.y;
            r.v.y=impact*.24;r.v.x*=.78;r.v.z*=.78;r.bnc++;
            // 著地衝擊轉為翻滾角速度，並讓四肢震開
            if(hSpd>1.2){
              const rx=-r.v.z/hSpd,rz=r.v.x/hSpd,spin=Math.min(6,hSpd*.55);
              r.w.x=lerp(r.w.x,rx*spin,.55);r.w.z=lerp(r.w.z,rz*spin,.55);
            }
            for(const k of ['aLX','aRX','tLX','tRX','fLX','fRX','kLX','kRX'])r.j[k][1]+=(Math.random()-.5)*impact*2.2;
            if(typeof FX!=='undefined'&&FX.smoke&&impact>2.4)FX.smoke(r.p.x,g.y+.1,r.p.z,r.v.x*.4,r.v.z*.4,.45);
          }else{
            r.v.y=0;
          }
          // 地面滑行摩擦
          if(hSpd>1e-3){
            const dec=Math.min(hSpd,10.5*dt);
            r.v.x-=r.v.x/hSpd*dec;r.v.z-=r.v.z/hSpd*dec;
          }
          // 著地後引導身體平躺（仰躺或趴倒），避免頭或腳倒插地面
          const ul=Math.hypot(bUp.x,bUp.z);
          if(ul>.15)_rTy.set(bUp.x/ul,0,bUp.z/ul);
          else if(hSpd>.3)_rTy.set(r.v.x/hSpd,0,r.v.z/hSpd);
          else _rTy.set(Math.cos(r.sd),0,Math.sin(r.sd));
          const faceUp=bFw.y>=0;
          _rTz.set(0,faceUp?1:-1,0);
          _rTx.crossVectors(_rTy,_rTz).normalize();
          _rM.makeBasis(_rTx,_rTy,_rTz);
          _rQt.setFromRotationMatrix(_rM);
          const alignRate=hSpd<2.5?5.8:2.2;
          r.q.slerp(_rQt,1-Math.exp(-alignRate*dt));
          r.w.multiplyScalar(Math.exp(-4.5*dt));
          if(hSpd<.20&&r.w.length()<.30&&r.gt>.65&&Math.abs(bUp.y)<.15)r.rest=1;
        }else{
          r.w.multiplyScalar(1-Math.min(1,.25*dt));
        }
        // 牆壁／護欄阻擋
        if(typeof WD!=='undefined'&&WD.walls){
          WD.walls.near(r.p.x,r.p.z,1.2,TRF.tmp);
          for(const wl_ of TRF.tmp){
            if(wl_.skip||r.p.y+.4<wl_.y0||r.p.y-.2>wl_.y1)continue;
            const L=wallN(wl_);if(L<.05)continue;
            const tx=(wl_.X-wl_.x)/L,tz=(wl_.Z-wl_.z)/L,dx=r.p.x-wl_.x,dz=r.p.z-wl_.z,t=dx*tx+dz*tz;
            if(t<0||t>L)continue;
            const n=dx*wl_.nx+dz*wl_.nz,en=.38;
            if(n<-(wl_.th??1)||n>=en)continue;
            r.p.x+=wl_.nx*(en-n);r.p.z+=wl_.nz*(en-n);
            const vn=r.v.x*wl_.nx+r.v.z*wl_.nz;
            if(vn<0){r.v.x-=wl_.nx*vn*1.35;r.v.z-=wl_.nz*vn*1.35;r.w.multiplyScalar(.6)}
          }
        }
        // 行駛車輛二次擦撞彈開（尚未淡出時）
        if(cars&&r.t>.22&&!r.ft)for(const c of cars){
          if(!c?.p||!c.d)continue;
          const dx=r.p.x-c.p.x,dz=r.p.z-c.p.z;
          if(Math.abs(dx)>c.d.hz+1||Math.abs(dz)>c.d.hz+1||Math.abs(r.p.y-c.p.y)>1.3)continue;
          const al=dx*c.f.x+dz*c.f.z,lt=dx*c.l.x+dz*c.l.z;
          if(Math.abs(al)<c.d.hz+.25&&Math.abs(lt)<c.d.hx+.25){
            const nx=Math.abs(lt)/c.d.hx>Math.abs(al)/c.d.hz?(lt>=0?c.l.x:-c.l.x):(al>=0?c.f.x:-c.f.x);
            const nz=Math.abs(lt)/c.d.hx>Math.abs(al)/c.d.hz?(lt>=0?c.l.z:-c.l.z):(al>=0?c.f.z:-c.f.z);
            r.p.x+=nx*.35;r.p.z+=nz*.35;
            r.v.x=c.v.x*1.1+nx*3.5;r.v.z=c.v.z*1.1+nz*3.5;r.v.y=Math.max(r.v.y,2.2+c.spd*.18);
            r.w.set((Math.random()-.5)*9,(Math.random()-.5)*9,(Math.random()-.5)*9);
            r.rest=0;r.gt=0;
          }
        }
        r.rig.root.position.copy(r.p);
        r.rig.root.quaternion.copy(r.q);
      }else if(r.gt<2.2){
        r.gt+=dt;
      }
      // 更新關節布娃娃：空中張開揮舞 → 落地平攤放鬆
      if(!r.rest||r.gt<2.2){
        const settle=sstep(.15,1.15,r.gt),air=1-settle;
        const ph=r.t*(6.2+Math.min(r.w.length(),8)*.55)+r.sd,sa=Math.sin(ph),ca=Math.cos(ph);
        const k=lerp(22,14,settle),dp=lerp(4.2,6.5,settle);
        const j=r.j;
        driveJ(j.sX,air*(.18*sa)+settle*.04,k,dp,-.35,.55);
        driveJ(j.hX,air*(.32*ca)+settle*.05,k,dp,-.55,.55);
        driveJ(j.hY,air*(.35*sa)+settle*r.poseB,k,dp,-.75,.75);
        driveJ(j.aLX,air*(-1.75+.75*sa)+settle*(-.15+.2*r.poseB),k,dp,-2.7,.7);
        driveJ(j.aLZ,air*(.95+.45*ca)+settle*(1.15+.25*r.poseB),k,dp,-.15,2.4);
        driveJ(j.fLX,air*(-.45-.55*Math.abs(sa))+settle*(-.28),k,dp,-2.1,0);
        driveJ(j.aRX,air*(-1.65-.75*sa)+settle*(-.22-.2*r.poseB),k,dp,-2.7,.7);
        driveJ(j.aRZ,air*(-.95-.45*ca)+settle*(-1.05+.25*r.poseB),k,dp,-2.4,.15);
        driveJ(j.fRX,air*(-.45-.55*Math.abs(ca))+settle*(-.42),k,dp,-2.1,0);
        driveJ(j.tLX,air*(-.32+.62*sa)+settle*(-.06),k,dp,-1.7,.35);
        driveJ(j.tLZ,air*(.28+.22*ca)+settle*(.22+Math.abs(r.poseB)*.2),k,dp,-.1,.75);
        driveJ(j.kLX,air*(.55+.75*Math.max(0,ca))+settle*(.24),k,dp,0,2.2);
        driveJ(j.tRX,air*(-.32-.62*sa)+settle*(-.08),k,dp,-1.7,.35);
        driveJ(j.tRZ,air*(-.28-.22*ca)+settle*(-.18-Math.abs(r.poseB)*.2),k,dp,-.75,.1);
        driveJ(j.kRX,air*(.55+.75*Math.max(0,-ca))+settle*(.14),k,dp,0,2.2);
        this.applyPose(r);
      }
      // 布娃娃落地停穩（或超時 6 秒）後漸漸淡出並移除，不留屍體
      if(r.rest||r.t>6){
        r.ft+=dt;
        if(r.ft>=FADE_END){
          this.disposeFade(r);r.rig.root.removeFromParent();this.list.splice(i,1);continue;
        }
        if(r.ft>FADE_DELAY)this.setFade(r.rig.root,r,1-(r.ft-FADE_DELAY)/FADE_DUR);
      }
    }
    // 獨立飛脫的小道具物理（安全帽、雨傘）：停穩後同步淡出移除
    for(let i=this.props.length-1;i>=0;i--){
      const h=this.props[i];h.t+=dt;
      const dist=ref?Math.hypot(h.p.x-ref.x,h.p.z-ref.z):0;
      if(dist>200){
        this.disposeFade(h);h.m.removeFromParent();this.props.splice(i,1);
        if(h.isHelm){const k=this.helmets.indexOf(h);if(k>=0)this.helmets.splice(k,1)}
        continue;
      }
      if(!h.rest){
        h.v.y-=GR*1.08*dt;
        h.p.addScaledVector(h.v,dt);
        const wl=h.w.length();
        if(wl>1e-4){_rAx.copy(h.w).multiplyScalar(1/wl);_rDq.setFromAxisAngle(_rAx,Math.min(wl*dt,.8));h.q.premultiply(_rDq).normalize()}
        const g=GND.q(h.p.x,h.p.z,h.p.y+1,h._g);
        const rad=h.rad||.15;
        if(h.p.y<g.y+rad){
          h.p.y=g.y+rad;
          if(h.v.y<-1.1){h.v.y*=-.48;h.v.x*=.78;h.v.z*=.78;h.w.multiplyScalar(.75)}
          else{
            h.v.y=0;const sp=Math.hypot(h.v.x,h.v.z);
            if(sp>1e-3){const dec=Math.min(sp,4.2*dt);h.v.x-=h.v.x/sp*dec;h.v.z-=h.v.z/sp*dec;h.w.set(h.v.z/rad,h.w.y*.9,-h.v.x/rad)}
            else{h.w.multiplyScalar(Math.exp(-5*dt));if(h.w.length()<.2)h.rest=1}
          }
        }
        h.m.position.copy(h.p);h.m.quaternion.copy(h.q);
      }
      if(h.rest||h.t>5.5){
        h.ft+=dt;
        if(h.ft>=FADE_END){
          this.disposeFade(h);h.m.removeFromParent();this.props.splice(i,1);
          if(h.isHelm){const k=this.helmets.indexOf(h);if(k>=0)this.helmets.splice(k,1)}
          continue;
        }
        if(h.ft>FADE_DELAY)this.setFade(h.m,h,1-(h.ft-FADE_DELAY)/FADE_DUR);
      }
    }
  }
};
const RIDERS=RAGDOLL;
