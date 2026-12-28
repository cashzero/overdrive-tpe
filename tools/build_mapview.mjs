// 打包地圖檢視器成單一 HTML（雙擊即可開）：node tools/build_mapview.mjs [--root 專案目錄] [--out 檔案]
// 程式與素材取自 --root（預設本專案），版面與檢視程式取自本檔所在專案；腳本清單跟著 index.dev.html。
import {readFileSync as rd,writeFileSync as wr,readdirSync,statSync,mkdirSync,existsSync} from 'node:fs';
import {join,resolve,dirname} from 'node:path';import {gzipSync} from 'node:zlib';
const arg=(k,d)=>{const i=process.argv.indexOf(k);return i>0?process.argv[i+1]:d};
const HERE=resolve(import.meta.dirname,'..'),ROOT=resolve(arg('--root',HERE)),OUT=resolve(arg('--out',join(ROOT,'dist/map-view.html')));
const names=[...rd(join(ROOT,'index.dev.html'),'utf8').matchAll(/<script src="src\/([\w.]+)"><\/script>/g)].map(m=>m[1]).filter(n=>n!=='start.js');
if(names.length<18)throw new Error('腳本清單不完整');
const js=[...names.map(n=>rd(join(ROOT,'src',n),'utf8')),rd(join(HERE,'src/map_view.js'),'utf8')].join('\n;\n').replace(/<\/script/gi,'<\\/script');
// 只收世界素材；車輛與路人模型用不到
let pk='';const walk=(d,p='')=>{for(const f of readdirSync(d).sort()){const q=join(d,f),r=p+f;if(statSync(q).isDirectory()){if(!/^(cars|ui)$/.test(r))walk(q,r+'/');continue}
  if(/^people\./.test(r))continue;let b=rd(q);if(/\.(json|bin|glb)$/.test(r)){const z=gzipSync(b,{level:6});if(z.length<b.length*.97)b=z}
  pk+=`<script type="application/octet-stream" id="pk:${r}">${b.toString('base64')}</script>\n`}};
walk(join(ROOT,'assets'));
// 字型：沿用遊戲打包時切好的子集（沒有就用系統字型）
const cache=[ROOT,HERE].map(d=>join(d,'dist/.cache')).find(existsSync)||'';let font='';
if(cache)for(const[k,fam]of[['lub','WD XL Lubrifont TC'],['noto','Noto Sans TC']]){const f=readdirSync(cache).filter(n=>n.startsWith('font-')&&n.endsWith(`-${k}.woff2`)).map(n=>join(cache,n)).sort((a,b)=>statSync(b).mtimeMs-statSync(a).mtimeMs)[0];
  if(f)font+=`@font-face{font-family:"${fam}";${k==='noto'?'font-weight:100 900;':''}src:url(data:font/woff2;base64,${rd(f).toString('base64')}) format("woff2")}`}
let page=rd(join(HERE,'map_view.html'),'utf8').replace(/<link rel="stylesheet"[^>]*>\s*/g,'').replace('<style>',()=>'<style>'+font).replace(/(<script src="src\/[\w.]+"><\/script>)+/,'@@JS@@');
if(!page.includes('@@JS@@')||/src="src\//.test(page))throw new Error('頁面樣板不符');
mkdirSync(dirname(OUT),{recursive:true});wr(OUT,page.replace('@@JS@@',()=>pk+'<script>'+js+'</script>'));
console.log(OUT,(statSync(OUT).size/1048576).toFixed(1)+' MB',font?'含字型子集':'未嵌字型');
