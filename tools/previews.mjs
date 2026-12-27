// 重建 dist/fleet-review.html（車輛圖冊）與 dist/landmarks-preview.html（地標圖冊）。
// 用法：node tools/previews.mjs [fleet] [landmarks] [--only id,id] [--root 專案目錄] [--try 輸出夾] [--box x0,z0,x1,z1|--no-box]
//   不寫 fleet／landmarks 就兩頁都做，兩張顯示卡同時跑：地標（整個遊戲）用 0 號，車輛用 1 號。
//   --only 只重拍指定的車或地標，其餘沿用現有頁面裡的圖；地標 --only 會自動加 ?box= 局部載入以加速（加 --no-box 可停用）；--try 只把圖存到資料夾，不動頁面，用來試角度。
// 角度與座標都在 tools/preview_views.json。由 WSL 呼叫 Windows Edge headless；沒有用到 NVIDIA 就中止。
import fs from 'node:fs';import path from 'node:path';import http from 'node:http';import {spawn,execFileSync} from 'node:child_process';
const argv=process.argv.slice(2),opt=k=>{const i=argv.indexOf(k);return i<0?null:argv.splice(i,2)[1]},flag=k=>{const i=argv.indexOf(k);return i>=0&&(argv.splice(i,1),true)};
const only=opt('--only')?.split(','),tryDir=opt('--try'),explicitBox=opt('--box'),noBox=flag('--no-box'),HERE=path.resolve(import.meta.dirname,'..'),ROOT=path.resolve(opt('--root')||HERE);
const bad=argv.filter(a=>!['fleet','landmarks'].includes(a));if(bad.length){console.error('不認得的參數：'+bad.join(' '));process.exit(1)}
const want=argv.length?argv:['fleet','landmarks'],CFG=JSON.parse(fs.readFileSync(HERE+'/tools/preview_views.json','utf8'));
const EDGE='/mnt/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',sleep=t=>new Promise(r=>setTimeout(r,t));

// ── 供檔（只開在本機，連接埠由系統分配）
const MIME={html:'text/html;charset=utf-8',js:'text/javascript',css:'text/css',json:'application/json',webp:'image/webp',png:'image/png',jpg:'image/jpeg'};
const server=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(new URL(q.url,'http://x').pathname));
  if(!f.startsWith(ROOT+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()){r.writeHead(404);return r.end()}
  r.writeHead(200,{'content-type':MIME[f.split('.').pop()]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(f).pipe(r)});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const BASE=`http://127.0.0.1:${server.address().port}/`;

// ── 顯示卡：LUID 重開機會變，用顯存用量對照 nvidia-smi 的編號
const ps=c=>execFileSync('powershell.exe',['-NoProfile','-Command',c],{encoding:'utf8',cwd:'/mnt/c'}).replace(/\r/g,'');
function gpus(){
  const t=ps('Get-ChildItem HKLM:\\SOFTWARE\\Microsoft\\DirectX|%{$p=Get-ItemProperty $_.PSPath;if($p.DedicatedVideoMemory -gt 1e9){"L $($p.AdapterLuid)"}};(Get-Counter "\\GPU Adapter Memory(*)\\Dedicated Usage").CounterSamples|%{"M $($_.InstanceName) $([int]($_.CookedValue/1MB))"};"T $env:TEMP"');
  const use=Object.fromEntries([...t.matchAll(/^M luid_0x0*0_0x([0-9a-f]+)_phys_0 (\d+)/gmi)].map(m=>[parseInt(m[1],16),+m[2]]));
  const ids=[...t.matchAll(/^L (\d+)/gm)].map(m=>+m[1]).filter(l=>l in use);
  const smi=execFileSync('nvidia-smi',['--query-gpu=memory.used','--format=csv,noheader,nounits'],{encoding:'utf8'}).trim().split('\n').map(Number);
  if(!ids.length)throw Error('找不到顯示卡');
  ids.sort((a,b)=>Math.abs(use[a]-smi[0])-Math.abs(use[b]-smi[0]));return{ids,tmp:t.match(/^T (.+)$/m)[1].trim()}}
const {ids:GPU,tmp:WTMP}=gpus(),opened=[];

async function open(luid,tag,url,w,h,scale=1){
  const dir=`${WTMP}\\tpe-preview-${process.pid}-${tag}`;
  const p=spawn(EDGE,['--headless=new','--use-gl=angle','--use-angle=d3d11',`--use-adapter-luid=0,${luid}`,`--user-data-dir=${dir}`,'--remote-debugging-port=0','--no-first-run','--mute-audio','--disable-extensions','--lang=zh-TW','about:blank'],{stdio:['ignore','ignore','pipe'],cwd:'/mnt/c'});
  const wsUrl=await new Promise((ok,no)=>{let b='';p.stderr.on('data',d=>{b+=d;const m=b.match(/ws:\/\/\S+/);if(m)ok(m[0])});setTimeout(()=>no(Error('Edge 沒有啟動 '+b.slice(-300))),40000)});
  const ws=new WebSocket(wsUrl),wait=new Map();let id=0;await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
  ws.onmessage=e=>{const m=JSON.parse(e.data),q=wait.get(m.id);if(q){wait.delete(m.id);m.error?q[1](Error(m.error.message)):q[0](m.result)}};
  const send=(method,params={},sessionId)=>new Promise((r,j)=>{wait.set(++id,[r,j]);ws.send(JSON.stringify({id,method,params,sessionId}))});
  const B={async close(){try{await Promise.race([send('Browser.close'),sleep(3000)])}catch{}await sleep(1500);try{ps(`Remove-Item -Recurse -Force -LiteralPath '${dir}' -ErrorAction SilentlyContinue`)}catch{}}};opened.push(B);
  const{targetId}=await send('Target.createTarget',{url:'about:blank'}),{sessionId:s}=await send('Target.attachToTarget',{targetId,flatten:true});
  await send('Page.enable',{},s);await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:scale,mobile:false},s);await send('Page.navigate',{url:BASE+url},s);
  B.js=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true},s);if(r.exceptionDetails)throw Error((r.exceptionDetails.exception?.description||r.exceptionDetails.text).slice(0,400));return r.result.value};
  B.shot=async()=>(await send('Page.captureScreenshot',{format:'webp',quality:84},s)).data;
  B.press=async()=>{for(const type of['mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,x:w/2,y:h*.6,button:'left',clickCount:1},s);for(const type of['keyDown','keyUp'])await send('Input.dispatchKeyEvent',{type,key:'Enter',code:'Enter',windowsVirtualKeyCode:13},s)};
  B.until=async(x,sec,what)=>{for(let i=0;i<sec;i++){if(await B.js(x).catch(()=>0))return;await sleep(1000)}throw Error(what+'逾時：'+await B.js('document.body.innerText.slice(0,200)'))};
  B.gpu=async()=>{const r=await B.js("(()=>{const g=document.createElement('canvas').getContext('webgl2'),e=g?.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'沒有 WebGL'})()");if(!/NVIDIA/.test(r))throw Error('沒有用到 NVIDIA 顯示卡，中止：'+r);console.log(tag,r)};
  return B}
const save=(n,b64)=>{if(tryDir){fs.mkdirSync(tryDir,{recursive:true});fs.writeFileSync(`${tryDir}/${n}.webp`,Buffer.from(b64,'base64'))}};
const pick=all=>all.filter(i=>!only||only.includes(i));

// ── 車輛
async function fleet(){
  const b=await open(GPU[1]??GPU[0],'車輛','dev_cars.html',960,600,1.5);await b.until('window.READY||window.err',90,'車輛載入');await b.gpu();
  const info=await b.js("ids.map(id=>{const d=FLEET[id];return{id,name:d.n,gen:d.gen||'',era:d.era||'',kind:d.kind,len:(2*d.hz).toFixed(2),use:d.play?(d.bike?'機車':'可駕駛'):'車流專用'}})");
  for(const c of info){if(!pick([c.id]).length)continue;c.imgs={};
    await b.js(`selectCar('${c.id}');$('#paint').value=FLEET['${c.id}'].col;1`);
    for(const{id,name,...v}of CFG.cars.views){const s={focus:'',mode:'auto',wet:false,brake:false,signal:false,night:false,...v,...CFG.cars.override[c.id]?.[id]};
      const d=await b.js(`(()=>{Object.assign(state,${JSON.stringify(s)});draw();draw();const c=document.createElement('canvas');c.width=960;c.height=600;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage($('#gl'),0,0,960,600);return c.toDataURL('image/webp',.82)})()`);
      c.imgs[id]=d.split(',')[1];save(c.id+'-'+id,c.imgs[id]);if(id===CFG.cars.views[0].id)c.tris=(await b.js("$('#stats').textContent")).match(/([\d,]+) 三角面/)?.[1]}
    console.log('車輛',c.id)}
  await b.close();return info}

// ── 地標：把遊戲切到照片模式，相機照設定擺；玩家車停在相機後方，不會入鏡
const CAMJS=`window.VIEW=v=>{const D=Math.PI/180,a=(180-v.from)*D,e=v.up*D,[x,z]=v.at,k=v.dist*Math.cos(e)+25,ty=v.y??GND.terr(x,z)+v.h;
GAME.place(x+Math.sin(a)*k,z+Math.cos(a)*k,0);GAME.state='photo';GAME.paused=1;CAM.kind='photo';GAME.tod=SET.tod=v.tod??14;const p=GAME.car.p;
CAM.orb={a,e,d:v.dist,fov:v.fov,px:x-p.x,py:ty-p.y-.55,pz:z-p.z,roll:0};return 1};
{const s=document.createElement('style');s.textContent='#hud,#menu,.hud,.page,#ui{opacity:0!important}';document.head.appendChild(s)}1`;
function landmarkBox(sel){
  if(explicitBox)return explicitBox;
  if(!only||noBox||!sel.length)return null;
  let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;const D=Math.PI/180;
  for(const v of sel){
    const a=(180-v.from)*D,e=v.up*D,[tx,tz]=v.at,k=v.dist*Math.cos(e)+25;
    const cx=tx+Math.sin(a)*k,cz=tz+Math.cos(a)*k;
    const fwd=Math.max(700,v.dist*1.4),fx=tx-Math.sin(a)*fwd,fz=tz-Math.cos(a)*fwd;
    const pad=Math.max(550,v.dist*.8);
    for(const[px,pz]of[[tx,tz],[cx,cz],[fx,fz]]){
      if(px-pad<x0)x0=px-pad;if(px+pad>x1)x1=px+pad;
      if(pz-pad<z0)z0=pz-pad;if(pz+pad>z1)z1=pz+pad;
    }
  }
  if((x1-x0)*(z1-z0)>4.5e7)return null;
  return [x0,z0,x1,z1].map(Math.round).join(',');
}
async function landmarks(){
  const sel=CFG.landmarks.filter(v=>pick([v.id]).length),bx=landmarkBox(sel);
  if(bx)console.log('地標局部載入 box='+bx);
  const b=await open(GPU[0],'地標','index.dev.html'+(bx?'?box='+bx:''),1280,760);await b.until("window.READY&&!document.querySelector('#ld')",150,'遊戲載入');await b.gpu();
  for(let i=0;i<20&&await b.js('GAME.state')!=='play';i++){await b.press();await sleep(700)}
  await b.js(CAMJS);const out=[];
  for(const v of CFG.landmarks){const c={id:v.id,name:v.name,text:v.text};out.push(c);if(!pick([v.id]).length)continue;
    await b.js(`VIEW(${JSON.stringify(v)})`);await sleep(2300);c.img=await b.shot();save(v.id,c.img);console.log('地標',v.id)}
  await b.close();return out}

// ── 頁面
const CSS=`*{box-sizing:border-box}body{background:#10191e;color:#f8f5ea;font:16px/1.6 system-ui,"Noto Sans TC",sans-serif;margin:0 auto;max-width:1500px;padding:clamp(16px,3.5vw,60px)}header{border-top:3px solid #ecbe77;padding-top:20px;display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px}h1{font-size:clamp(26px,3.6vw,46px);line-height:1.2;margin:0}small{color:#b6c4c9;font-size:14px}button,select,input{font:inherit;color:inherit}nav{position:sticky;top:0;z-index:1;background:#10191e;padding:14px 0;display:flex;flex-wrap:wrap;gap:8px}nav button,nav select,nav input{background:#1d2a31;border:1px solid #3a4b54;border-radius:6px;padding:6px 12px}nav button{cursor:pointer}nav button[aria-pressed=true]{background:#ecbe77;border-color:#ecbe77;color:#10191e;font-weight:700}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(var(--w),100%),1fr));gap:28px 22px;margin:22px 0}figure{margin:0}figure button{padding:0;border:0;background:#1d2a31;display:block;width:100%;cursor:zoom-in}img{display:block;width:100%;height:auto}figcaption{margin-top:10px;color:#b6c4c9;font-size:14px}strong{display:block;color:#fff;font-size:18px;line-height:1.35}dialog{border:0;padding:0;background:#10191e;color:inherit;max-width:min(96vw,1280px);width:100%;max-height:96vh;overflow:auto}dialog::backdrop{background:#050a0ee8}dialog>div{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px 14px}dialog p{margin:0;flex:1 1 260px}dialog button{background:#1d2a31;border:1px solid #3a4b54;border-radius:6px;padding:5px 12px;cursor:pointer}dialog button[aria-pressed=true]{background:#ecbe77;color:#10191e}dialog img{max-height:78vh;object-fit:contain}:focus-visible{outline:3px solid #ecbe77;outline-offset:3px}[hidden]{display:none!important}`;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const page=(title,note,w,body,data,js)=>`<!doctype html><html lang="zh-Hant"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="claude:search" content="${title}，台北賽車遊戲 TAIPEI OVERDRIVE 的模型圖冊"><title>${title} ｜ TAIPEI OVERDRIVE</title><style>${CSS}main{--w:${w}px}</style>
<header><h1>${title}</h1><small>TAIPEI OVERDRIVE　${note}</small></header>
${body}
<script type="application/json" id="data">
${JSON.stringify(data).replace(/</g,'\\u003c')}
</script>
<script>const DATA=JSON.parse(document.getElementById('data').textContent),$=s=>document.querySelector(s),src=b=>'data:image/webp;base64,'+b;
${js}</script></html>
`;
const old=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8').match(/<script type="application\/json" id="data">\n(.*)\n<\/script>/)[1])}catch{return null}};
const today=new Date().toLocaleDateString('sv-SE');
function write(f,html){fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f+'.tmp',html);fs.renameSync(f+'.tmp',f);console.log(f,(html.length/1048576).toFixed(1)+' MB')}
// 沒有重拍的項目沿用舊頁的圖；舊頁也沒有就停下來，不產生缺圖的頁面
function merge(list,prev,key){const P=Object.fromEntries((prev||[]).map(c=>[c.id,c]));for(const c of list)if(!c[key]){if(!P[c.id]?.[key])throw Error(`${c.id} 沒有圖，請不要用 --only，或把它加進 --only`);c[key]=P[c.id][key];if(P[c.id].tris)c.tris=P[c.id].tris}return list}

function fleetPage(list){const f=ROOT+'/dist/fleet-review.html',V=CFG.cars.views;list=merge(list,old(f)?.cars,'imgs');
  for(const c of list)for(const v of V)if(!c.imgs[v.id])throw Error(`${c.id} 缺「${v.name}」，請整批重拍`);
  const kinds=[...new Set(list.map(c=>c.kind))];
  write(f,page('車輛圖冊',`${list.length} 款　/　${V.length} 個角度　/　${today} 遊戲模型實拍`,300,
`<nav aria-label="角度與篩選">${V.map((v,i)=>`<button type="button" data-v="${v.id}" aria-pressed="${!i}">${v.name}</button>`).join('')}<select id="kind" aria-label="車種"><option value="">所有車種</option>${kinds.map(k=>`<option>${esc(k)}</option>`).join('')}</select><input id="q" type="search" placeholder="搜尋車名" aria-label="搜尋車名"></nav>
<main>${list.map((c,i)=>`<figure data-i="${i}"><button type="button" aria-label="放大 ${esc(c.name)}"><img width="960" height="600" alt=""></button><figcaption><strong>${esc(c.name)}</strong>${esc([c.gen,c.era].filter(Boolean).join('　'))}<br>${esc([c.kind,c.use,c.len+' m',c.tris&&c.tris+' 三角面'].filter(Boolean).join(' · '))}</figcaption></figure>`).join('\n')}</main><p id="none" hidden>沒有符合的車款。</p>
<dialog aria-label="放大檢視"><img alt=""><div><p></p>${V.map(v=>`<button type="button" data-v="${v.id}">${v.name}</button>`).join('')}<button type="button" id="prev">上一款</button><button type="button" id="next">下一款</button><button type="button" id="x">關閉</button></div></dialog>`,
  {built:today,cars:list},
`const figs=[...document.querySelectorAll('figure')],dlg=$('dialog'),big=$('dialog img'),names=Object.fromEntries([...document.querySelectorAll('nav [data-v]')].map(b=>[b.dataset.v,b.textContent]));let view='${V[0].id}',cur=0;
const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting)paint(e.target)},{rootMargin:'600px'});
function paint(f){const c=DATA.cars[f.dataset.i],m=f.querySelector('img');if(m.dataset.v===view)return;m.dataset.v=view;m.src=src(c.imgs[view]);m.alt=c.name+' '+names[view]}
function set(v){view=v;for(const b of document.querySelectorAll('[data-v]'))if(b.tagName==='BUTTON')b.setAttribute('aria-pressed',b.dataset.v===v);for(const f of figs){io.unobserve(f);io.observe(f)}if(dlg.open)show(cur)}
function show(i){cur=i;const c=DATA.cars[i];big.src=src(c.imgs[view]);big.alt=c.name+' '+names[view];$('dialog p').textContent=[c.name,c.gen,names[view]].filter(Boolean).join('　');if(!dlg.open)dlg.showModal()}
function step(n){const v=figs.filter(f=>!f.hidden).map(f=>+f.dataset.i);show(v[(v.indexOf(cur)+n+v.length)%v.length])}
function filter(){const k=$('#kind').value,q=$('#q').value.trim().toLowerCase();let n=0;for(const f of figs){const c=DATA.cars[f.dataset.i];f.hidden=!!(k&&c.kind!==k)||!(c.name+' '+c.gen).toLowerCase().includes(q);n+=!f.hidden}$('#none').hidden=n>0}
for(const b of document.querySelectorAll('button[data-v]'))b.onclick=()=>set(b.dataset.v);for(const f of figs)f.querySelector('button').onclick=()=>show(+f.dataset.i);
$('#kind').onchange=$('#q').oninput=filter;$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);$('#x').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
dlg.onkeydown=e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)};set(view);`))}
function landmarksPage(list){const f=ROOT+'/dist/landmarks-preview.html';list=merge(list,old(f)?.landmarks,'img');
  write(f,page('台北地標景觀',`${list.length} 處　/　${today} 遊戲實景`,440,
`<main>${list.map((c,i)=>`<figure><button type="button" data-i="${i}" aria-label="放大 ${esc(c.name)}"><img width="1280" height="760" alt="${esc(c.name)}"></button><figcaption><strong>${esc(c.name)}</strong>${esc(c.text)}</figcaption></figure>`).join('\n')}</main>
<dialog aria-label="放大檢視"><img alt=""><div><p></p><button type="button" id="prev">上一處</button><button type="button" id="next">下一處</button><button type="button" id="x">關閉</button></div></dialog>`,
  {built:today,landmarks:list},
`const L=DATA.landmarks,dlg=$('dialog'),big=$('dialog img');let cur=0;for(const b of document.querySelectorAll('figure button')){b.firstChild.src=src(L[b.dataset.i].img);b.onclick=()=>show(+b.dataset.i)}
function show(i){cur=(i+L.length)%L.length;big.src=src(L[cur].img);big.alt=L[cur].name;$('dialog p').textContent=L[cur].name+'　'+L[cur].text;if(!dlg.open)dlg.showModal()}
$('#prev').onclick=()=>show(cur-1);$('#next').onclick=()=>show(cur+1);$('#x').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg)dlg.close()};dlg.onkeydown=e=>{if(e.key==='ArrowRight')show(cur+1);if(e.key==='ArrowLeft')show(cur-1)};`))}

const t0=Date.now(),R=await Promise.allSettled(want.map(async k=>{const list=await({fleet,landmarks})[k]();if(only&&!list.some(c=>c.imgs||c.img)&&want.length===1)throw Error('--only 沒有對到任何項目');if(!tryDir&&(!only||list.some(c=>c.imgs||c.img)))({fleet:fleetPage,landmarks:landmarksPage})[k](list)}));
let fail=0;for(const r of R)if(r.status==='rejected'){fail=1;console.error(r.reason)}if(fail)for(const b of opened)await b.close();
server.close();console.log(`${((Date.now()-t0)/1000).toFixed(0)} 秒`);process.exit(fail);
