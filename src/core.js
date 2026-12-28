'use strict';
// ───────── 核心工具 ─────────
const SEAM_SRC=8; // 原始碼裡寫死的座標已套用到 tools/stretch.py 的第幾條接縫（見 tools/stretch_src.py）
const T=THREE,TAU=Math.PI*2,PI=Math.PI;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,sstep=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
const wrapA=a=>{a=(a+PI)%TAU;return(a<0?a+TAU:a)-PI};
const V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
function RNG(s){s=s>>>0||1;const f=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};f.r=(a,b)=>a+(b-a)*f();f.i=(a,b)=>Math.floor(a+(b-a+1)*f());f.p=a=>a[Math.floor(f()*a.length)];return f}
const hash2=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const $=s=>document.querySelector(s);
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const store={get(k,d){try{const v=localStorage.getItem('tpod.'+k);return v?JSON.parse(v):d}catch{return d}},set(k,v){try{localStorage.setItem('tpod.'+k,JSON.stringify(v))}catch{}}};
// 資產：單檔版從內嵌 base64 取，分檔版用 fetch；瀏覽器端以輕量 Worker 執行 base64／gzip／差分還原以免卡主執行緒
const PACK=window.PACK||{},_pk={}; // 網頁版：名稱→[資料包,位移,長度]
const gunz=async u=>u[0]===0x1f&&u[1]===0x8b?new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():null;
const _b64Sync=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const _deltaSync=(buf,nx,nz,div)=>{const d=new Int16Array(buf),h=new Float32Array(d.length);for(let j=0;j<nz;j++){let a=0;for(let i=0;i<nx;i++){const k=j*nx+i;a+=d[k];h[k]=a/div}}return h};
const WKR=(()=>{
  let w=null,dead=false,id=0;const pending=new Map();
  const code=`self.onmessage=async e=>{const{id,op,s,buf,nx,nz,div}=e.data;try{
    if(op==='b64'||op==='b64gunz'){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
      let out=u.buffer;if(op==='b64gunz'&&u[0]===0x1f&&u[1]===0x8b)out=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
      self.postMessage({id,res:out},[out]);return}
    if(op==='delta'){const d=new Int16Array(buf),h=new Float32Array(d.length);for(let j=0;j<nz;j++){let a=0;for(let i=0;i<nx;i++){const k=j*nx+i;a+=d[k];h[k]=a/div}}
      self.postMessage({id,res:h.buffer},[h.buffer]);return}
  }catch(err){self.postMessage({id,err:String(err)})}};`;
  const ensure=()=>{if(dead)return null;if(w)return w;if(typeof Worker==='undefined'||typeof URL==='undefined'||!URL.createObjectURL)return dead=true,null;
    try{const u=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));w=new Worker(u);URL.revokeObjectURL(u);
      w.onmessage=e=>{const{id:k,res,err}=e.data,q=pending.get(k);if(!q)return;pending.delete(k);err?q[1](new Error(err)):q[0](res)};
      w.onerror=()=>{dead=true;for(const q of pending.values())q[1](new Error('worker'));pending.clear();try{w.terminate()}catch{}w=null};return w}
    catch{dead=true;return null}};
  const call=(msg,xfer=[])=>{const wk=ensure();if(!wk)return null;return new Promise((r,j)=>{const k=++id;pending.set(k,[r,j]);try{wk.postMessage({id:k,...msg},xfer)}catch(e){pending.delete(k);j(e)}})};
  return{
    async b64(s){const p=call({op:'b64',s});if(p)try{return new Uint8Array(await p)}catch{}return _b64Sync(s)},
    async b64gunz(s){const p=call({op:'b64gunz',s});if(p)try{return await p}catch{}const u=_b64Sync(s);return await gunz(u)||u.buffer},
    async delta(buf,nx,nz,div){const wk=ensure();if(!wk)return _deltaSync(buf,nx,nz,div);return new Float32Array(await call({op:'delta',buf,nx,nz,div},[buf]))},
    stop(){if(w&&!pending.size){try{w.terminate()}catch{}w=null}}};
})();
// 合作式時間片：地圖檢視器背景建構時開啟，重型迴圈每超過 ms 毫秒即讓出主執行緒；遊戲本體與檢查工具預設關閉（0）
const SLICE={ms:0,t:0,wait:null,
  on(ms=8,wait=null){this.ms=ms;this.wait=wait;this.t=performance.now()},
  off(){this.ms=0;this.wait=null},
  due(){return this.ms>0&&performance.now()-this.t>=this.ms},
  async yield(){await(this.wait?this.wait():new Promise(r=>setTimeout(r,0)));this.t=performance.now()}};
// 視域優先序（僅地圖檢視器啟用）：依鏡頭焦點由近到遠建構，跳轉時自動重排；遊戲本體預設關閉以維持確定性順序
const FOCUS={on:false,x:0,z:0,ver:0,flush:null,
  set(x,z,force){if(!Number.isFinite(x)||!Number.isFinite(z))return;if(force||Math.hypot(x-this.x,z-this.z)>120){this.x=x;this.z=z;this.ver++}},
  dist2(x,z){const dx=x-this.x,dz=z-this.z;return dx*dx+dz*dz}};
async function asset(name,type='buf'){let buf;const e=document.getElementById('pk:'+name);
  if(e){const s=e.textContent.trim();e.remove();buf=await WKR.b64gunz(s)}
  else if(PACK[name]){const[f,o,n]=PACK[name],b=await(_pk[f]??=fetch(f).then(r=>{if(!r.ok)throw new Error('無法載入 '+f);return r.arrayBuffer()}));buf=b.slice(o,o+n);buf=await gunz(new Uint8Array(buf))||buf}
  else{const r=await fetch('assets/'+name);if(!r.ok)throw new Error('無法載入 '+name);if(type==='json'&&typeof r.json==='function')return r.json();buf=await r.arrayBuffer()}
  return type==='json'?JSON.parse(new TextDecoder().decode(buf)):buf}
const nextFrame=()=>new Promise(r=>setTimeout(r,0));
// 畫質
const QL={low:{mod:26,px:.75,msaa:0,sh:1024,shFar:130,ssr:0,ao:0,fac:512,det:80,tree:20,traffic:22,mb:0,cube:0},mid:{mod:40,px:.9,msaa:2,sh:1536,shFar:190,ssr:1,ao:1,fac:1024,det:110,tree:28,traffic:32,mb:1,cube:0},high:{mod:54,px:1,msaa:4,sh:2048,shFar:240,ssr:1,ao:1,fac:1024,det:140,tree:29,traffic:44,mb:1,cube:1},ultra:{mod:76,px:1.35,msaa:4,sh:3072,shFar:300,ssr:1,ao:1,fac:1024,det:200,tree:55,traffic:60,mb:1,cube:1}};
const urlq=new URLSearchParams(location.search);
const SET=Object.assign({q:'high',vol:.8,mus:.55,mph:0,abs:1,tcs:1,line:1,hud:1,auto:1,tod:'auto',wx:'auto',trf:1},store.get('set',{}));if(urlq.get('q'))SET.q=urlq.get('q');
// 目前只開放白天：on 改 0 即恢復全日循環與夜間選項
const DAY={on:1,a:8,b:16.6,d:1,c(h){return this.on?clamp(h,this.a,this.b):h},step(h,dh){if(!this.on)return(h+dh)%24;h+=dh*this.d;if(h>=this.b){h=this.b;this.d=-1}else if(h<=this.a){h=this.a;this.d=1}return h}};
if(DAY.on&&SET.tod!=='auto')SET.tod=[9,12.5,15,16.6].includes(+SET.tod)?+SET.tod:'auto';
let Q=QL[SET.q]||QL.high;
