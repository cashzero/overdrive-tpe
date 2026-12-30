// 路面起伏量測：載入實際路網，把道路拉直後用遊戲的車輛物理以常見速度開過，只看路面起伏造成的晃動（不含坡道）。
// 用法：node tools/test_bumps.mjs [--src 另一份 src 目錄] [--report 只列數字不判定]
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import zlib from 'node:zlib';import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const SI=process.argv.indexOf('--src'),SRC=SI>0?path.resolve(process.argv[SI+1]):ROOT+'/src';
const FILES=[...fs.readFileSync(ROOT+'/index.dev.html','utf8').matchAll(/src="src\/(\w+)\.js"/g)].map(m=>m[1]).filter(f=>!/^(cars|traffic|crash|fx|game|hud|audio|main|start)$/.test(f));
function png(buf){let p=8,W,H,ct,d=[];while(p<buf.length){const n=buf.readUInt32BE(p),t=buf.toString('latin1',p+4,p+8),b=buf.subarray(p+8,p+8+n);if(t==='IHDR'){W=b.readUInt32BE(0);H=b.readUInt32BE(4);ct=b[9];if(b[8]!==8||b[12])throw Error('png')}else if(t==='IDAT')d.push(b);p+=12+n}
  const c={0:1,2:3,4:2,6:4}[ct],r=zlib.inflateSync(Buffer.concat(d)),S=W*c,o=new Uint8ClampedArray(W*H*4);let pr=new Uint8Array(S);for(let y=0;y<H;y++){const f=r[y*(S+1)],l=new Uint8Array(r.subarray(y*(S+1)+1,(y+1)*(S+1)));for(let i=0;i<S;i++){const a=i>=c?l[i-c]:0,b=pr[i],e=i>=c?pr[i-c]:0;let v=0;if(f===1)v=a;else if(f===2)v=b;else if(f===3)v=a+b>>1;else if(f===4){const q=a+b-e,x=Math.abs(q-a),yy=Math.abs(q-b),z=Math.abs(q-e);v=x<=yy&&x<=z?a:yy<=z?b:e}l[i]=l[i]+v&255}
    for(let x=0;x<W;x++){const k=(y*W+x)*4;if(c>=3){o[k]=l[x*c];o[k+1]=l[x*c+1];o[k+2]=l[x*c+2];o[k+3]=c===4?l[x*c+3]:255}else{o[k]=o[k+1]=o[k+2]=l[x*c];o[k+3]=c===2?l[x*c+1]:255}}pr=l}return{width:W,height:H,data:o}}
const any=()=>{const f=function(){return px};const px=new Proxy(f,{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k==='then'?undefined:k==='getContextAttributes'?()=>({}):px,set:()=>true,apply:()=>px,construct:()=>px});return px};
const mkCanvas=()=>{let im=null;const g=new Proxy({},{get:(t,k)=>k==='drawImage'?i=>{im=i}:k==='getImageData'?(x,y,w,h)=>im&&im.data?{data:im.data}:{data:new Uint8ClampedArray(w*h*4)}:k==='measureText'?q=>{const z=+(/([\d.]+)px/.exec(t.font||'')||[0,16])[1];return{width:[...String(q)].reduce((w,c)=>w+(c.charCodeAt(0)>0x2e7f?1:.56),0)*z}}:k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):k in t?t[k]:()=>{},set:(t,k,v)=>(t[k]=v,true)});return{width:1,height:1,style:{},getContext:()=>g,addEventListener(){}}};
const el=()=>new Proxy(mkCanvas(),{get:(t,k)=>k in t?t[k]:k==='classList'?{add(){},remove(){},toggle(){}}:k==='querySelector'?()=>el():()=>{},set:(t,k,v)=>(t[k]=v,true)});
const ctx={console,setTimeout,clearTimeout,performance,TextDecoder,TextEncoder,Blob,Response,URLSearchParams,atob,btoa,structuredClone,location:{search:'?q=high'},navigator:{userAgent:'node',hardwareConcurrency:4},localStorage:{getItem:()=>null,setItem(){}},innerWidth:1600,innerHeight:900,devicePixelRatio:1,addEventListener(){},requestAnimationFrame(){},matchMedia:()=>({matches:false,addEventListener(){}}),
  document:{getElementById:()=>null,querySelector:()=>el(),createElement:()=>el(),createElementNS:()=>el(),addEventListener(){},body:el(),documentElement:el(),hidden:false},
  fetch:async n=>({ok:fs.existsSync(path.join(ROOT,n)),arrayBuffer:async()=>{const b=fs.readFileSync(path.join(ROOT,n));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}}),
  createImageBitmap:async b=>{const u=Buffer.from(await b.arrayBuffer());try{return png(u)}catch{return{width:4,height:4,data:new Uint8ClampedArray(64)}}},ImageData:class{},Image:class{},HTMLCanvasElement:class{},OffscreenCanvas:class{},__any:any(),__out:null};
ctx.window=ctx.self=ctx.globalThis=ctx;vm.createContext(ctx);
const src=FILES.map(f=>fs.readFileSync(`${SRC}/${f}.js`,'utf8')).join('\n;\n');
const RUN=`
;{GL.scene=new T.Scene()}
Object.assign(GL,{r:__any,aniso:1,W:1600,H:900,cam:new T.PerspectiveCamera(60,1.7,.1,9000)});
Object.setPrototypeOf(TX,new Proxy({},{get:(t,k)=>typeof k!=='string'?undefined:/^(signHA|signVA|postA)$/.test(k)?Array.from({length:256},()=>new T.Color(1,1,1)):new T.Texture()}));
__out=(async()=>{const cv=await loadMap(()=>{});await buildRibbons();await buildTerrain(cv);await buildRoads();buildBridges();return{WD,GND,NAV,Car,FLEET}})();`;
const t0=performance.now();vm.runInContext(src+RUN,ctx,{filename:'game.js'});const G=await ctx.__out;console.log('載入',(performance.now()-t0|0),'ms');
const {WD,GND,NAV,Car,FLEET}=G,Q0=GND.q.bind(GND),H=1/120;
// 路段：{L,at(s)->[x,z,y,tx,tz]}，沿行車方向
const ofRib=r=>{let i=0;return{js:r.js,L:r.s.at(-1),at(s){while(i&&r.s[i]>s)i--;while(i<r.p.length-2&&r.s[i+1]<s)i++;const a=r.p[i],b=r.p[i+1],l=r.s[i+1]-r.s[i]||1,t=(s-r.s[i])/l;return[a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t,a[1]+(b[1]-a[1])*t,(b[0]-a[0])/l,(b[2]-a[2])/l]}}};
const ofEdge=e=>({L:e.L,at(s){const q=NAV.at(e,s,{});return[q.x,q.z,q.y,q.tx,q.tz]}});
const pct=(a,p)=>a.length?[...a].sort((x,y)=>x-y)[Math.min(a.length-1,a.length*p|0)]:0;
let bad=0;
function run(name,kmh,lat,roads,lim){let cur=null,dist=0,tQ=0,n=0,ev=[],gap=[],A=[],sum=0;const v=kmh/3.6,g={},c=new Car(FLEET.altis);
  GND.q=(x,z,h,o={})=>{const s=Math.min(Math.max(z,0),cur.L-.01),p=cur.at(s),w=x+cur.lat,q=Q0(p[0]+p[4]*w,p[1]-p[3]*w,p[2]+.6,g),y=q.surf===0?q.ro||0:0;return Object.assign(o,{y,nx:0,ny:1,nz:0,surf:0,ro:y,jn:q.jn||null,jd:q.jd})};
  const JH=[0,0],hit=[[],[]];let JN=0;c.onJoint=(q,i)=>{const a=i>>1;if(!hit[a].includes(q)&&(!cur.js||cur.js.includes(q))){hit[a].push(q);JH[a]++}};
  for(const r of roads){if(r.L<v*6)continue;cur=r;cur.lat=lat(r);hit[0]=[];hit[1]=[];c.place(0,0,2,0,v);let vy=0,a=0,last=-9,t=0,pk=0;
    while(c.p.z<r.L-6&&t<130){c.inp.t=c.v.z<v?.6:0;c.inp.b=0;c.inp.s=0;c.step(H);c.p.x=0;c.v.x=0;t+=H;const d=(c.v.y-vy)/H/9.81;vy=c.v.y;a+=(d-a)*(1-Math.exp(-H*30));if(t<2.5)continue;const m=Math.abs(a);n++;sum+=m*m;A.push(m);if(m<.03)tQ++;
      if(m>.06){if(t-last>1.6){if(last>0)gap.push(t-last);ev.push(m)}else ev[ev.length-1]=Math.max(ev.at(-1),m);last=t}}const D=c.p.z;dist+=D;if(r.js)for(const q of r.js)if(q&&q.s>5&&q.s<D-4){const p=r.at(q.s),w=cur.lat,k=Q0(p[0]+p[4]*w,p[1]-p[3]*w,p[2]+.6,{});if(k.jn===q)JN++}}
  if(!n)return console.log(name,'沒有取樣路段');const km=dist/1000,rms=Math.sqrt(sum/n),mg=gap.reduce((p,q)=>p+q,0)/(gap.length||1),cv=Math.sqrt(gap.reduce((p,q)=>p+(q-mg)**2,0)/(gap.length||1))/(mg||1),qt=tQ/n;
  const R={平穩:qt,每公里:ev.length/km},ng=[];if(qt<lim[0])ng.push('不夠平穩');if(R.每公里<lim[1])ng.push('起伏太少');if(R.每公里>lim[2])ng.push('起伏太多');if(JN&&(Math.abs(JH[0]-JN)>1+JN*.02||Math.abs(JH[1]-JN)>1+JN*.02))ng.push('伸縮縫與畫面不符');if(ng.length)bad++;
  console.log(`${name}　${km.toFixed(1)} km @${kmh} km/h｜平穩時間 ${(qt*100).toFixed(0)}%｜有感起伏 ${R.每公里.toFixed(1)} 次/公里，間隔 ${mg.toFixed(1)} s（變異 ${cv.toFixed(2)}）${JH[0]?`｜伸縮縫 ${(JH[0]/km).toFixed(1)} 道/公里（畫 ${JN}、前軸 ${JH[0]}、後軸 ${JH[1]}）`:''}｜晃動 RMS ${rms.toFixed(3)} g，p95 ${pct(A,.95).toFixed(3)}，最大 ${pct(A,1).toFixed(2)}${ng.length?'　← '+ng.join('、'):''}`)}
const cut=(L,km)=>{let s=0;const o=[];for(let i=0;i<L.length&&s<km*1000;i+=1){o.push(L[i]);s+=L[i].L}return o};
const ribs=f=>WD.rib.filter(f).map(ofRib),edges=t=>cut(NAV.E.filter(e=>t.includes(e.t)&&e.L>150&&e.flat&&!e.dm).map(e=>Object.assign(ofEdge(e),{w:e.w,m:e.m})),5);
const HW=r=>r.t==='J'||r.n==='汐五高架'||r.n==='國道3號甲線';
// 門檻：[平穩時間下限, 每公里有感起伏下限, 上限]
{const J=WD.rib.flatMap(r=>(r.js||[]).filter(Boolean)),B=GND.jb?[...new Set([...GND.jb.m.values()].flat())]:[];console.log(`伸縮縫：高架與匝道 ${J.length} 道、平面跨河橋 ${B.length} 道`);if(process.argv.includes('-v'))for(const q of B.slice(0,400))console.log(NAV.nearest(q.x,q.z,0,e=>'ABCDEF'.includes(e.t))?.e.n,q.x|0,q.z|0,q.k.toFixed(2))}
run('國道　　',100,()=>1.75,cut(ribs(HW),6),[.93,0,1.5]);
run('快速道路',80,()=>1.8,cut(ribs(r=>r.t==='K'&&!HW(r)),7),[.75,.2,4]);
run('匝道　　',50,()=>0,cut(ribs(r=>r.t==='R'),9),[.75,.1,5]);
run('山路　　',60,()=>-2.2,cut(ribs(r=>r.t==='M'),6),[.8,1,9]);
run('幹道　　',60,r=>-(r.m+(r.w-r.m)*.5),edges('AB'),[.8,1.5,9]);
run('次要道路',50,r=>-(r.m+(r.w-r.m)*.5),edges('CD'),[.8,1.5,9]);
run('巷弄　　',35,()=>-1.4,edges('EF'),[.8,1,12]);
if(!process.argv.includes('--report')){if(bad)console.log(`${bad} 類道路不符`);process.exit(bad?1:0)}
