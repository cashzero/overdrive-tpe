// 立體車道檢查：建好整個場景後，沿每條車道每 1.5 公尺走一遍，找「看得到但數值檢查抓不到」的問題。
//   落差 路面突然升降；洞 腳下沒有路面（掉到地形或水裡）；草地／人行道 車道落在非車道的地面上；牆 碰撞牆、柱子、台階橫在車道裡；斷頭 路走到底沒有接路、也沒有封閉設施
//   貼牆 高架與匝道的車道中心離護欄不到 0.85 公尺，車身會穿過護欄；陷入 橋面比路網線高，車流（高度照路網線）會陷進橋面
// 用法：node tools/check_lane3d.mjs [--root 專案根目錄] [--box x0,z0,x1,z1] [--json 輸出]（建模程式與 check_overlap.mjs 共用）
import fs from 'node:fs';import path from 'node:path';import{pathToFileURL}from 'node:url';
const A=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null},ROOT0=path.resolve(A('--root')||'.');
const s=fs.readFileSync(ROOT0+'/tools/check_overlap.mjs','utf8'),k=s.indexOf('// --digest'),tmp=(process.env.CLAUDE_JOB_DIR?process.env.CLAUDE_JOB_DIR+'/tmp':ROOT0+'/data/work')+`/lane3d_${process.pid}.mjs`;
fs.writeFileSync(tmp,s.slice(0,k).replace(/const ROOT=[^,]+(\([^;]*?'\.\.'\)),/,()=>`const ROOT=${JSON.stringify(ROOT0)},`).replaceAll('T,TAG:__TAG',"T,laneOff,RLN,edSh,lnFit:typeof lnFit==='undefined'?null:lnFit,lbW:typeof lbW==='undefined'?null:lbW,lbX:typeof lbX==='undefined'?null:lbX,TAG:__TAG")+'\nexport default G;\n');let G;try{G=(await import(pathToFileURL(tmp))).default}finally{fs.unlinkSync(tmp)}
const{WD,GND,NAV,laneOff,RLN,edSh,lnFit,lbW,lbX}=G,box=A('--box')?.split(',').map(Number),O=[],q={},ST=1.5;let km=0,skip=0;
// 取不到車道函式時每條車道都會被略過、看起來像沒問題，所以直接中止
for(const[k,f]of Object.entries({laneOff,RLN,edSh}))if(typeof f!=='function')throw Error(`從 check_overlap.mjs 取不到 ${k}，抽取方式要跟著改`);
const wall=(ax,az,bx,bz,y)=>{const l=WD.walls.at(bx,bz);if(l)for(const g of l){if(g.y0>y+1.3||g.y1<y+.35)continue;const d=(bx-ax)*(g.Z-g.z)-(bz-az)*(g.X-g.x);if(Math.abs(d)<1e-9)continue;const t=((g.x-ax)*(g.Z-g.z)-(g.z-az)*(g.X-g.x))/d,u=((g.x-ax)*(bz-az)-(g.z-az)*(bx-ax))/d;if(t>=0&&t<=1&&u>=0&&u<=1)return g}return null};
// 車道中心到最近一道牆（高度碰得到車身）的距離
const wallD=(x,z,y,R)=>{let b=R;WD.walls.near(x,z,R,NW);for(const g of NW){if(g.y0>y+1.3||g.y1<y+.35)continue;const X=g.X-g.x,Z=g.Z-g.z,t=Math.max(0,Math.min(1,((x-g.x)*X+(z-g.z)*Z)/(X*X+Z*Z||1))),d=Math.hypot(g.x+X*t-x,g.z+Z*t-z);if(d<b)b=d}return b},NW=[];
const cap=(e,x,z,r=14)=>(WD.shut||[]).some(h=>Math.hypot(h.x-x,h.z-z)<r+(h.w||0));
for(const e of NAV.E){if(e.t==='F'||e.cw)continue;
  const st='ABCDE'.includes(e.t),a=(e.ta||0)+.5,b=e.L-(e.tb||0)-.5;if(b-a<4)continue;let n;try{n=Math.max(1,RLN(e))}catch{n=1}
  for(const d of e.ow||e.one?[1]:[1,-1])for(let i=0;i<n;i++){let o;try{o=laneOff(e,i)}catch{continue}if(!Number.isFinite(o))continue;if(lbX&&lbX(e,d,i)||lnFit&&!lnFit(e,i)){skip++;continue}const o0=o;let px,pz,lx,lz,py=null;const last={};km+=(b-a)/1000;const hit=(kd,m)=>{if(s_-(last[kd]??-99)<12)return;last[kd]=s_;O.push({k:kd,t:e.t,n:e.n,x:+lx.toFixed(1),z:+lz.toFixed(1),y:+q.y.toFixed(1),lane:`${d>0?'順':'逆'}${i+1}`,m})};let s_;
    for(s_=a;s_<=b;s_+=ST){NAV.at(e,s_,q);o=o0-(edSh?.(e,s_)||0)/2;if(e.lb&&lbW)o=lbW(e,s_,o*d)*d;const x=q.x-q.tz*o*d,z=q.z+q.tx*o*d,g=GND.q(x,z,(py??q.y)+.6);lx=x;lz=z;if(box&&(x<box[0]+70||x>box[2]-70||z<box[1]+70||z>box[3]-70)){py=null;continue}const y=g.y;if(g.sf===3||g.surf===3||y<q.y-1.2)hit('洞',`路面應在 ${q.y.toFixed(1)}，實際 ${y.toFixed(1)}`);else{if(g.surf===2)hit('草地',`不是鋪面，地形 ${GND.terr(x,z).toFixed(2)}`);else if(g.surf===1)hit('人行道','車道壓在人行道上');if(py!==null&&Math.abs(y-py)>.38)hit('落差',`${py.toFixed(2)}→${y.toFixed(2)}`);if(py!==null){const w=wall(px,pz,x,z,y);if(w&&!cap(e,x,z,4))hit('牆',`高 ${w.y0?.toFixed(1)}–${w.y1?.toFixed(1)}`)}
      if('JKR'.includes(e.t)){const w=wallD(x,z,y,.85);if(w<.85&&!cap(e,x,z,4))hit('貼牆',`離護欄 ${w.toFixed(2)}`);if(y>q.y+.35)hit('陷入',`路網 ${q.y.toFixed(1)}，橋面 ${y.toFixed(1)}`)}}px=x;pz=z;py=y<q.y-1.2?q.y:y}}}
if(!(km>0))throw Error('沒有走到任何車道，檢查無效');
// 斷頭路
const X0=Math.min(...NAV.N.map(p=>p[0]??p.x)),X1=Math.max(...NAV.N.map(p=>p[0]??p.x));
// 進出都算：單行道開進來的路不在 NAV.adj 裡，只看它會把正常接續的路當成斷頭
const TCH=NAV.N.map(()=>new Set());for(const e of NAV.E)if(e.t!=='F'){TCH[e.a].add(e);TCH[e.b].add(e)}
// 隧道口的封閉設施放在洞口外幾十公尺，要沿同一條路找
const shutOn=(e,x,z)=>'JK'.includes(e.t)&&(WD.shut||[]).some(h=>h.n===e.n&&Math.hypot(h.x-x,h.z-z)<70);
for(let v=0;v<NAV.N.length;v++){if(TCH[v].size!==1)continue;const e=[...TCH[v]][0],s0=e.a===v?0:e.L;NAV.at(e,s0,q);if(box&&(q.x<box[0]+70||q.x>box[2]-70||q.z<box[1]+70||q.z>box[3]-70))continue;{const w=s0?1:-1,X=q.x+q.tx*w*6,Z=q.z+q.tz*w*6,g=GND.q(X,Z,q.y+.8);if(Math.abs(g.y-q.y)<.9&&(g.surf===0||'JKRQT'.includes(e.t)&&GND.terr(X,Z)<g.y-.5))continue}if('ABCDJKMRQT'.includes(e.t)&&!cap(e,q.x,q.z)&&!shutOn(e,q.x,q.z)&&!'EF'.includes(e.t))O.push({k:'斷頭',t:e.t,n:e.n,x:+q.x.toFixed(1),z:+q.z.toFixed(1),y:+q.y.toFixed(1),m:'沒有接其他路，也沒有封閉設施'})}
const c={};for(const o of O)c[o.k]=(c[o.k]||0)+1;console.log('走過車道',km.toFixed(0),'km；併入匝道或收掉',skip,'條；',JSON.stringify(c));for(const o of O.slice(0,+(A('--n')||60)))console.log(` ${o.k} ${o.t} ${o.n||''} ${o.lane||''} @ ${o.x},${o.z} 高 ${o.y} ${o.m}`);if(A('--json'))fs.writeFileSync(A('--json'),JSON.stringify(O));process.exit(0);
