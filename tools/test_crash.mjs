// 撞機車物理測試：各情境 × 車速 × 車款，檢查守恆、貫穿、關節、倒地姿勢、靜止與耗時。
// 用法：node tools/test_crash.mjs [情境,情境] [--v]
import {readFileSync} from 'node:fs';import {fileURLToPath} from 'node:url';import {dirname,resolve} from 'node:path';import vm from 'node:vm';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');process.chdir(root);const noop=()=>{},grad=()=>({addColorStop:noop});
const ctx=new Proxy({createRadialGradient:grad,createLinearGradient:grad},{get:(o,k)=>o[k]||noop});
Object.assign(globalThis,{Path2D:class{},window:globalThis,self:globalThis,location:{search:''},document:{getElementById:()=>null,createElement:()=>({getContext:()=>ctx})},createImageBitmap:async()=>({width:1,height:1})});
Object.defineProperty(globalThis,'localStorage',{value:{getItem:noop,setItem:noop},configurable:true});
const nf=fetch;globalThis.fetch=async p=>String(p).startsWith('blob:')?nf(p):new Response(readFileSync(p));
const run=(s,f)=>vm.runInThisContext(s,{filename:f});for(const n of['vendor','core','tex','gfx','woods','world','fleet','cars','physics','traffic','crash'])run(readFileSync(`src/${n}.js`,'utf8'),n+'.js');run(readFileSync('tools/crash_scenes.js','utf8'),'crash_scenes.js');
const V=process.argv.includes('--v'),only=process.argv[2]&&!process.argv[2].startsWith('--')?process.argv[2].split(','):null;let bad=0,n=0;const rows=[],ok=(c,m)=>{n++;if(!c){bad++;console.log('✗',m)}};
const sim=async()=>run(`(async only=>{GL.scene=new T.Scene();GL.aniso=4;CR.keep=true;for(const id of['altis','bus','carrera',...BIKES])await loadFleetCar(id);LAB.flat();const out=[],J=[];
  for(const s in LAB.scenes){if(only&&!only.includes(s))continue;const v=LAB.scenes[s].v;J.push([s,v,'altis','duke',0]);if(LAB.scenes[s].bikes&&s!=='nudge'){J.push([s,v*2,'altis','jet',0],[s,v,'bus','gogoro2',0]);if(s!=='group')J.push([s,v,'carrera','gp',s==='swipe'?0:.4])}}if(!only||only.includes('rear'))J.push(['rear',110,'altis','duke',.05,0,0]/* 不煞車：汽車會開到 240 公尺外，騎士不可因此消失 */,['rear',60,'altis','duke',0]);
  for(const[s,v,car,bike,off,brake=1,b=LAB.scenes[s].b]of J){const S=LAB.scenes[s];LAB.reset({scene:s,v,car,bike,b,off:(S.off||0)+off,brake});const R={s,v,car,bike,nan:0,low:9,sep:0,sink:0,p:null,ms:[],top:0,ovl:0};let P0=null,dp=0;
    // 動量：撞擊首 0.1 秒，汽車失去的水平動量應等於機車與騎士得到的（扣除地面摩擦）
    const mom=()=>{let z=0,x=0;for(const e of CRASH.bikes)if(!e.idle){z+=e.b.m*e.b.vz;x+=e.b.m*e.b.vx}for(const d of RAGDOLL.list)for(const b of d.B){z+=b.m*b.vz;x+=b.m*b.vx}return[x,z]};let cx=0,cz=0,gx=0,gz=0,frames=0;CRASH.probe=c=>{const p=c.A.own,q=c.B?.own;if(p?.bike&&(q?.bike||c.B?.car)){p.lean=LAB.t;if(q?.bike)q.lean=LAB.t}if(!c.B){gx+=c.nx*c.jn+c.fx;gz+=c.nz*c.jn+c.fz}};const ev=CRASH.onEvent;
    CRASH.onEvent=(t,e)=>{ev(t,e);if(t==='car'){cx+=e.c.b.m*(e.c.b.vx-e.c.vx);cz+=e.c.b.m*(e.c.b.vz-e.c.vz)}};
    const single=LAB.agents.length===1&&s!=='nudge';let m0=null;if(single){const a=LAB.agents[0],m=bikeShape(a.k).m+68;m0=[m*a.vx,m*a.vz]}
    for(let i=0;i<60*14;i++){const t0=performance.now();LAB.step(1/60);R.ms.push(performance.now()-t0);
      if(single&&s!=='wall'&&LAB.hitT>=0&&++frames===3){const m=mom();R.p=[Math.hypot(m[0]-m0[0]+cx-gx,m[1]-m0[1]+cz-gz),Math.hypot(cx,cz),Math.hypot(gx,gz)]}
      for(const e of CRASH.bikes){const b=e.b;if(!Number.isFinite(b.x+b.y+b.z+b.wx+b.qw))R.nan++;if(e.idle)continue;R.top=Math.max(R.top,b.spd());for(const p of e.S.pts){if(!p[4])continue;const y=b.y+b.R[3]*p[0]+b.R[4]*p[1]+b.R[5]*p[2];R.low=Math.min(R.low,y)}}
      for(const d of RAGDOLL.list){for(const b of d.B){if(!Number.isFinite(b.x+b.y+b.z+b.wx+b.qw))R.nan++;R.top=Math.max(R.top,b.spd())}for(const j of d.J)if(!j.off&&!j.grip)R.sep=Math.max(R.sep,j.sep);for(const p of d.sp){const w=p.b.rot(p.x,p.y,p.z);R.sink=Math.min(R.sink,p.b.y+w.y-p.r);}
        // 騎士各部位不可卡在車體內
        const c=CRASH.cars[0];if(c)for(const p of d.sp){const w=p.b.rot(p.x,p.y,p.z),Q=c.b.R,x=p.b.x+w.x-c.b.x,y=p.b.y+w.y-c.b.y,z=p.b.z+w.z-c.b.z;R.ovl=Math.max(R.ovl,p.r-c.hull.q(Q[0]*x+Q[3]*y+Q[6]*z,Q[1]*x+Q[4]*y+Q[7]*z,Q[2]*x+Q[5]*y+Q[8]*z).s)}}}
    R.up=CRASH.bikes.filter(e=>!e.idle&&e.ag).map(e=>/* 斜靠在別的車上可以較直 */e.lean>LAB.hitT+e.t-1?e.b.R[4]*.85:e.b.R[4]);R.lost=CRASH.bikes.filter(e=>!e.idle&&e.ag).length-RAGDOLL.list.filter(d=>d.vis.body?.parent).length;R.unpaid=RAGDOLL.list.filter(d=>!d.landed).length;R.land=LAB.s.land.slice();R.busy=CRASH.busy;R.hit=LAB.hitT;R.fell=CRASH.bikes.filter(e=>!e.idle&&e.b.R[4]<.7).length;R.woke=CRASH.bikes.filter(e=>!e.idle).length;R.st={...LAB.s};R.close=(v+(LAB.scenes[s].b||0))/3.6;R.sig=CRASH.bikes.map(e=>e.b.x.toFixed(6)+e.b.z.toFixed(6)).join();out.push(R);if(!(out.length%4))await new Promise(r=>setTimeout(r,0))}
  return out})(${JSON.stringify(only)})`,'sim');
const t0=Date.now(),O=await sim();const f=(v,d=2)=>v.toFixed(d);
for(const R of O){const k=`${R.s} ${R.v}km/h ${R.car}→${R.bike}`,ms=R.ms.sort((a,b)=>a-b);
  if(V)console.log(k.padEnd(34),'汽車Δv',f(R.st.carDv*3.6,1),'機車',f(R.st.bikeDist,1)+'m','騎士',f(R.st.riderDist,1)+'m','頭高',f(R.st.riderMax),'關節',f(R.sep,3),'貫穿',f(R.ovl,3),'地面',f(R.low,3)+'/'+f(R.sink,3),'立角',R.up.map(u=>f(u)).join(' '),'倒',R.fell+'/'+R.woke,'動量誤差',R.p?f(R.p[0]/Math.max(R.p[1],1)*100,0)+'%':'-','p99',f(ms[ms.length*.99|0],1)+'ms');
  ok(R.hit>=0,k+' 沒有撞到');ok(!R.nan,k+' 出現 NaN');ok(!R.lost,k+` 有 ${R.lost} 位騎士消失`);ok(!R.unpaid,k+` 有 ${R.unpaid} 位騎士沒有結算距離`);for(const m of R.land)ok(m>=0&&m<=R.st.riderDist+.6,k+' 飛行距離不合理 '+f(m));ok(!R.busy,k+' 14 秒後仍未靜止');ok(R.sep<.12,k+' 關節脫開 '+f(R.sep,3)+' m');ok(R.low>-.09,k+' 機車陷入地面 '+f(R.low,3));ok(R.sink>-.09,k+' 騎士陷入地面 '+f(R.sink,3));ok(R.ovl<.16,k+' 騎士卡進車體 '+f(R.ovl,3));
  ok(R.top<R.close*1.7+7,k+' 速度不合理 '+f(R.top)+' m/s（相對速度 '+f(R.close)+'）');if(R.s!=='nudge')for(const u of R.up)ok(u<.75,k+' 機車停穩後仍直立 '+f(u));if(R.p)ok(R.p[0]<R.p[1]*.03+25,/* 已扣掉地面給的衝量，只剩空氣阻力與時間離散的誤差 */k+` 動量不守恆 ${f(R.p[0],0)}／${f(R.p[1],0)}`);if(R.s==='domino')ok(R.fell>=8,k+' 骨牌只倒 '+R.fell+' 台');if(R.s==='park')ok(R.fell>=6,k+' 只撞倒 '+R.fell+' 台')}
{const a=O.filter(r=>r.s==='rear'&&r.v===60&&r.car==='altis');if(a.length>1)ok(a[0].sig===a.at(-1).sig,'同樣設定兩次結果不同')}
console.log(bad?`撞擊測試：${bad}/${n} 項未通過`:`撞擊測試通過：${O.length} 種撞擊、${n} 項檢查`,`（${((Date.now()-t0)/1000).toFixed(0)} 秒）`);process.exit(bad?1:0);
