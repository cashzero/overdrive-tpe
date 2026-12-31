// 地點錨點檢查（1 秒內）：換地圖後座標會整批改變，共用程式若寫死座標就會畫錯地方而不報錯。
// 用法：node tools/check_anchors.mjs　（tools/build.mjs 打包前會自動執行；規則見 docs/map-anchors.md）
//  1. 共用模組不可寫死世界座標的範圍或圓心（x>832&&x<1072、Math.hypot(x-944.5,z-455.5)），要用 PLACE.jn／box／zn
//  2. PLACE.jn、PLACE.box、XDIAG 用到的路口，現行地圖都要找得到
//  3. 市區測速點要有 on 路名，且 200 m 內有那條路
import fs from 'node:fs';import path from 'node:path';
const ROOT=path.resolve(import.meta.dirname,'..'),rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
// 只放單一地點模型的檔案（地標、機場）本來就要座標，由重疊檢查把關；這裡列的是會套用到整張地圖的模組
const SHARED=['world','road','city','props','guide','hwy','traffic','people','grass','woods','mroad','game','hud','fx','main','map_view'];
// 核對過、確定要用座標的地方：[檔名, 片段, 理由]
const OK=[['world','z<-1820.5&&z>-1920.5&&x>-141.2&&x<958.8','松山機場跑道帶，換新地圖時已換算過'],['props','Math.hypot(x+434.5,z-256)<.6','單一樹穴與轉角車阻差 0.2 m']];
const N='-?\\d{3,5}(?:\\.\\d+)?',V='[\\w.]*(?:\\.p\\[[01]\\]|[xXzZ])',BOX=new RegExp(`\\b(${V})\\s*[<>]=?\\s*${N}\\s*(?:&&|\\|\\|)\\s*(${V})\\s*[<>]=?\\s*${N}`,'g'),CIR=/hypot\([^()]*?\b[\w.]*[xX]\s*[-+]\s*\d{2,5}(?:\.\d+)?\s*,\s*[\w.]*[zZ]\s*[-+]\s*\d{2,5}(?:\.\d+)?/g;
let bad=0;const no=(a,b)=>{bad++;console.error('✗ '+a+'：'+b)};
export function lint(name,t){const o=[];for(const[,s]of OK.filter(q=>q[0]===name))t=t.split(s).join(' '.repeat(s.length));t.split('\n').forEach((l,i)=>{for(const R of[BOX,CIR])for(const m of l.matchAll(R))o.push([i+1,m[0]])});return o}
// 自測：這次出錯的三種寫法都要抓得到
for(const s of['if(sx>832&&sx<1072&&sz>285&&sz<608)return','k=Math.hypot(x-944.5,z-455.5);','e.p[0]>720&&e.p[0]<1350'])if(!lint('自測',s).length)no('自測','抓不到 '+s);
for(const f of SHARED)for(const[l,s]of lint(f,rd(`src/${f}.js`)))no(`src/${f}.js:${l}`,'寫死座標「'+s+'」，改用 PLACE（路名路口、分區）');
for(const[f,s,why]of OK)if(!rd(`src/${f}.js`).includes(s))no('例外清單',`src/${f}.js 已沒有「${s}」（${why}），請從清單移除`);
const M=JSON.parse(rd('assets/map.json')),J=new Map(),R=new Map();
for(const e of M.edges){if(!e)continue;const n=M.names[e[3]];for(const v of[e[0],e[1]]){let s=J.get(v);if(!s)J.set(v,s=new Set());s.add(n)}let l=R.get(n);if(!l)R.set(n,l=[]);l.push(e[7])}
const pairs=new Set(),ALL=fs.readdirSync(path.join(ROOT,'src')).filter(f=>f.endsWith('.js')&&f!=='vendor.js').map(f=>rd('src/'+f)).join('\n');
for(const m of ALL.matchAll(/PLACE\.(?:jn|box)\(([^;]*?)\)|const XDIAG=(\[\[.*?\]\]);/g))for(const q of(m[1]||m[2]).matchAll(/'([^']+)','([^']+)'/g))pairs.add(q[1]+'|'+q[2]);
for(const p of pairs){const[a,b]=p.split('|');if(![...J.values()].some(s=>s.has(a)&&s.has(b)))no('路口','地圖上找不到 '+a+'×'+b)}
let st=0;for(const m of rd('src/game.js').matchAll(/\{id:'(\w+)',ty:'(?:cam|zone|drift)',n:'([^']+)',(?:on:'([^']+)',)?x:(-?[\d.]+),z:(-?[\d.]+)/g)){st++;const[,,n,on,x,z]=m;if(!on){no('測速點',n+' 沒有指定路名 on');continue}
  let d=1e9;for(const p of R.get(on)||[])for(let k=0;k+5<p.length;k+=3){const ax=p[k]/10,az=p[k+1]/10,dx=p[k+3]/10-ax,dz=p[k+4]/10-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)));d=Math.min(d,Math.hypot(ax+dx*t-x,az+dz*t-z))}if(d>200)no('測速點',`${n} 離 ${on} ${d>1e8?'（地圖沒有這條路）':d.toFixed(0)+' m'}`)}
if(!pairs.size||!st)no('自測','沒有讀到任何路口或測速點');
console.log(`地點錨點：共用模組 ${SHARED.length} 個、路口 ${pairs.size} 組、測速點 ${st} 個；問題 ${bad} 處`);process.exitCode=bad?1:0;
