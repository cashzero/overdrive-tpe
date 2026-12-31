// 打包：node tools/build.mjs <esbuild 執行檔> <python> <字型目錄> [--web-only|--single-only|--code-only] [--fast] [--no-cache]
//  dist/taipei-overdrive.html  單一檔案，雙擊即可玩（所有資料內嵌）
//  dist/web/                   同內容的分檔版（發佈網頁用）
//  --web-only     只產出 dist/web/（不組單檔 HTML）
//  --single-only  只產出 dist/taipei-overdrive.html
//  --code-only    只更新 dist/web/ 的 game.js 與 index.html（沿用既有素材包，需先做過一次 web 版）
//  --fast         使用 gzip level 1（開發測試打包用）
//  --no-cache     忽略 dist/.cache/ 強制重壓與重切字型
import {readFileSync as rd,writeFileSync as wr,mkdirSync,rmSync,readdirSync,statSync,existsSync} from 'node:fs';
import {execFileSync as run} from 'node:child_process';import {gzipSync} from 'node:zlib';import {createHash} from 'node:crypto';import {join} from 'node:path';
const t0=Date.now(),pos=[],flags=new Set();
for(const a of process.argv.slice(2))a.startsWith('--')?flags.add(a):pos.push(a);
const known=new Set(['--web-only','--single-only','--code-only','--fast','--no-cache']);
for(const f of flags)if(!known.has(f))throw new Error('不認得的參數：'+f);
const webOnly=flags.has('--web-only'),singleOnly=flags.has('--single-only'),fast=flags.has('--fast'),noCache=flags.has('--no-cache');
let codeOnly=flags.has('--code-only');
if(webOnly&&singleOnly)throw new Error('--web-only 與 --single-only 不可同時使用');
if(codeOnly&&singleOnly)throw new Error('--code-only 只適用於 dist/web/，不可搭配 --single-only');
const [ESB,PY,FD]=pos,TMP='dist/.tmp',CACHE='dist/.cache',gzLevel=fast?1:9;
if(!ESB||!PY||!FD)throw new Error('用法：node tools/build.mjs <esbuild> <python> <字型目錄> [--web-only|--single-only|--code-only] [--fast] [--no-cache]');
run(process.execPath,['tools/check_anchors.mjs'],{stdio:'inherit'});      // 寫死的地點座標對不上現行地圖就不打包（docs/map-anchors.md）
mkdirSync(TMP,{recursive:true});mkdirSync(CACHE,{recursive:true});
const html=rd('index.dev.html','utf8'),names=[...html.matchAll(/<script src="src\/([\w.]+)"><\/script>/g)].map(m=>m[1]);if(names.length<18)throw new Error('腳本清單不完整');
const all=names.map(n=>rd('src/'+n,'utf8')).join('\n;\n');wr(TMP+'/all.js',all);
run(ESB,[TMP+'/all.js','--minify-whitespace','--minify-syntax','--charset=utf8','--legal-comments=inline','--log-level=error','--outfile='+TMP+'/all.min.js']);
run(ESB,['src/style.css','--minify','--charset=utf8','--log-level=error','--outfile='+TMP+'/s.css']);
// 字型子集快取：依字型檔＋腳本狀態＋實際非 ASCII 字元集合雜湊，字元未增減時直接沿用
const fontInputs=[...names.filter(n=>n!=='vendor.js').map(n=>'src/'+n),'src/style.css','index.dev.html','assets/map.json'];
const sha1=v=>createHash('sha1').update(v).digest('hex');
const fontHash=(()=>{
  const h=createHash('sha1');
  for(const p of[join(FD,'WDXLLubrifontTC-Regular.ttf'),join(FD,'NotoSansTC_wght.ttf'),'tools/font_subset.py']){
    const s=statSync(p);h.update(`${p}:${s.size}:${s.mtimeMs}\n`);
  }
  const chars=new Set();
  for(const f of fontInputs){const txt=rd(f,'utf8');for(const ch of txt)if(ch.codePointAt(0)>126)chars.add(ch)}
  h.update([...chars].sort().join(''));return h.digest('hex').slice(0,16);
})();
const lubC=join(CACHE,`font-${fontHash}-lub.woff2`),notoC=join(CACHE,`font-${fontHash}-noto.woff2`);
let fontCached=false;
if(!noCache&&existsSync(lubC)&&existsSync(notoC)){fontCached=true}else{
  run(PY,['-I','tools/font_subset.py',FD,TMP,...fontInputs],{stdio:'inherit'});
  wr(lubC,rd(TMP+'/lub.woff2'));wr(notoC,rd(TMP+'/noto.woff2'));
}
const b64=f=>rd(f).toString('base64');
const font=`@font-face{font-family:"WD XL Lubrifont TC";src:url(data:font/woff2;base64,${b64(lubC)}) format("woff2")}@font-face{font-family:"Noto Sans TC";font-weight:100 900;src:url(data:font/woff2;base64,${b64(notoC)}) format("woff2")}`;
const js=rd(TMP+'/all.min.js','utf8').replace(/<\/script/gi,'<\\/script'),css=font+rd(TMP+'/s.css','utf8');
let page=html.replace(/<link rel="stylesheet"[^>]*>\s*/g,'').replace(/<link rel="preconnect"[^>]*>\s*/g,'').replace(/(<script src="src\/[\w.]+"><\/script>)+/,'@@JS@@').replace('</head>',()=>`<style>${css}</style></head>`);
if(!page.includes('@@JS@@')||/src="src\//.test(page))throw new Error('頁面樣板不符');
// --code-only：若 dist/web 已有既有素材包，直接沿用其索引只更新 game.js 與 index.html
const packMeta=join(CACHE,'web_pack.json');
function readExistingPack(){
  let idx=null;
  if(existsSync(packMeta))try{idx=JSON.parse(rd(packMeta,'utf8'))}catch{}
  if(!idx&&existsSync('dist/web/index.html')){
    const m=rd('dist/web/index.html','utf8').match(/window\.PACK=(\{[\s\S]*?\})<\/script>/);
    if(m)try{idx=JSON.parse(m[1])}catch{}
  }
  if(!idx||!Object.keys(idx).length)return null;
  const bins=new Set(Object.values(idx).map(v=>v[0]));
  for(const b of bins)if(!existsSync(join('dist/web',b)))return null;
  return idx;
}
let existingIdx=null;
if(codeOnly){
  existingIdx=readExistingPack();
  if(!existingIdx){console.log('找不到既有的 dist/web 素材包，改做完整 --web-only 打包');codeOnly=false}
}
if(codeOnly){
  wr('dist/web/index.html',page.replace('@@JS@@',()=>`<script>window.PACK=${JSON.stringify(existingIdx)}</script><script src="game.js"></script>`));
  wr('dist/web/game.js',js);
  rmSync(TMP,{recursive:true,force:true});
  console.log(`code-only 更新 dist/web/ 完成；程式 ${(js.length/1024|0)} KB；字型${fontCached?'快取命中':'重建'}；${((Date.now()-t0)/1000).toFixed(2)} 秒`);
  process.exit(0);
}
// 只收錄程式會用到的素材
const files=[];const walk=(d,p='')=>{for(const f of readdirSync(d)){const q=join(d,f);statSync(q).isDirectory()?walk(q,p+f+'/'):files.push(p+f)}};walk('assets');files.sort();if(/const PPL=\{on:0/.test(all))for(let i=files.length;i--;)if(/people\./.test(files[i]))files.splice(i,1);
// 單次壓縮＋磁碟快取：單檔版與分檔版共用同一份壓縮結果，不再重複壓兩次
const memPack=new Map();let gzHit=0,gzMiss=0;
function getAsset(f){
  let v=memPack.get(f);if(v)return v;
  const b=rd('assets/'+f);let u=b;
  if(/\.(json|bin|glb)$/.test(f)){
    const cf=join(CACHE,`gz-${sha1(b)}-l${gzLevel}.bin`);let z;
    if(!noCache&&existsSync(cf)){z=rd(cf);gzHit++}else{z=gzipSync(b,{level:gzLevel});wr(cf,z);gzMiss++}
    u=z.length<b.length*.97?z:b;
  }
  v={raw:b,u};memPack.set(f,v);return v;
}
let raw=0,enc=0;
if(!webOnly){
  let pk='';
  for(const f of files){if(f.startsWith('ui/'))continue;const{raw:b,u}=getAsset(f);raw+=b.length;const s=u.toString('base64');enc+=s.length;pk+=`<script type="application/octet-stream" id="pk:${f}">${s}</script>\n`}
  wr('dist/taipei-overdrive.html',page.replace(/src="assets\/(ui\/[\w.]+)"/g,(_,f)=>`src="data:image/webp;base64,${b64('assets/'+f)}"`).replace('@@JS@@',()=>pk+'<script>'+js+'</script>'));
}
// 分檔版：圖片維持 .webp 原檔（增量同步），其餘（模型、地圖）併成約 6 MB 的資料包
if(!singleOnly){
  mkdirSync('dist/web',{recursive:true});
  for(const f of readdirSync('dist/web'))if(/^data\d+\.bin$/.test(f))rmSync(join('dist/web',f),{force:true});
  const wantWebp=new Set(),idx={};let cur=[],size=0,np=0,webpCopy=0;
  const flush=()=>{if(!cur.length)return;wr(`dist/web/data${np}.bin`,Buffer.concat(cur));cur=[];size=0;np++};
  for(const f of files){
    const{raw:b,u}=getAsset(f);
    if(/\.webp$/.test(f)){
      wantWebp.add(f);const dst=join('dist/web/assets',f);
      if(!existsSync(dst)||statSync(dst).size!==b.length||Buffer.compare(rd(dst),b)!==0){mkdirSync(join(dst,'..'),{recursive:true});wr(dst,b);webpCopy++}
      continue;
    }
    if(size+u.length>6.5e6)flush();idx[f]=[`data${np}.bin`,size,u.length];cur.push(u);size+=u.length;
  }
  flush();
  // 清掉 dist/web/assets 裡已不存在的舊 webp
  if(existsSync('dist/web/assets')){
    const prune=(d,p='')=>{for(const f of readdirSync(d)){const q=join(d,f),r=p+f;if(statSync(q).isDirectory())prune(q,r+'/');else if(!wantWebp.has(r))rmSync(q,{force:true})}};
    prune('dist/web/assets');
  }
  wr(packMeta,JSON.stringify(idx));
  wr('dist/web/index.html',page.replace('@@JS@@',()=>`<script>window.PACK=${JSON.stringify(idx)}</script><script src="game.js"></script>`));
  wr('dist/web/game.js',js);
}
rmSync(TMP,{recursive:true,force:true});
const parts=[`素材 ${files.length} 個（gzip 快取 ${gzHit}/${gzHit+gzMiss}，L${gzLevel}）`,`字型${fontCached?'快取':'重建'}`,`程式 ${(js.length/1024|0)} KB`];
if(!webOnly)parts.push(`原始 ${(raw/1048576).toFixed(1)} MB → 內嵌 ${(enc/1048576).toFixed(1)} MB；單檔 ${(statSync('dist/taipei-overdrive.html').size/1048576).toFixed(1)} MB`);
if(!singleOnly)parts.push('dist/web/ 已更新');
console.log(parts.join('；')+`；${((Date.now()-t0)/1000).toFixed(2)} 秒`);
