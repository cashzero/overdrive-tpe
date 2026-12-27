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
// 資產：單檔版從內嵌 base64 取，分檔版用 fetch
const PACK=window.PACK||{},_pk={}; // 網頁版：名稱→[資料包,位移,長度]
const gunz=async u=>u[0]===0x1f&&u[1]===0x8b?new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():null;
async function asset(name,type='buf'){let buf;const e=document.getElementById('pk:'+name);
  if(e){const s=atob(e.textContent.trim());const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);buf=u.buffer;e.remove();
    buf=await gunz(u)||buf}
  else if(PACK[name]){const[f,o,n]=PACK[name],b=await(_pk[f]??=fetch(f).then(r=>{if(!r.ok)throw new Error('無法載入 '+f);return r.arrayBuffer()}));buf=b.slice(o,o+n);buf=await gunz(new Uint8Array(buf))||buf}
  else{const r=await fetch('assets/'+name);if(!r.ok)throw new Error('無法載入 '+name);buf=await r.arrayBuffer()}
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
