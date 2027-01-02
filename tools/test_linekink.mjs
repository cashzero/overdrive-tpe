// check_linekink 的對照測試：在建模用的橋面資料裡故意弄壞兩處，確認都抓得到，並確認沒弄壞時那裡不報。
//   橫折 挑一條有逐點車道線的街道（M.lbend），中段以後的一條車道線突然橫移 1.2 公尺
//   斷頭 把一條快速道路的尾端切掉 60 公尺（橋面懸空）
// 快速道路的路肩突然變寬不能拿來測：world.js 的 laneTaper 會自動抹成 1:12 的漸變
// 用法：node --max-old-space-size=5000 tools/test_linekink.mjs [--rib 橋面編號]（約 1 分鐘；每次建模約 30 秒）
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import{spawnSync}from 'node:child_process';import{fileURLToPath}from 'node:url';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),D=fs.mkdtempSync(path.join(process.env.CLAUDE_JOB_DIR?process.env.CLAUDE_JOB_DIR+'/tmp':os.tmpdir(),'lk-')),A=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null};
try{
  for(const d of['src','tools','data'])if(fs.existsSync(R+'/'+d))fs.symlinkSync(R+'/'+d,D+'/'+d);
  fs.mkdirSync(D+'/assets');for(const f of fs.readdirSync(R+'/assets'))if(f!=='map.json')fs.symlinkSync(R+'/assets/'+f,D+'/assets/'+f);
  const M=JSON.parse(fs.readFileSync(R+'/assets/map.json','utf8'));
  // 沒指定就挑一條夠長、中段線數固定、有逐點路肩的快速道路
  const ok=(r,i)=>r[0]==='K'&&Array.isArray(r[4]?.[7])&&r[4][7].length===r[3].length/3&&r[3].length/3>150&&!M.deckBlank?.[i]&&!M.paintJoins?.[i];
  const ri=A('--rib')?+A('--rib'):M.rib.findIndex(ok);if(ri<0)throw Error('找不到適合的橋面，用 --rib 指定');
  const r=M.rib[ri],n=r[3].length/3,m=r[4],P=k=>[r[3][k*3]/10,r[3][k*3+1]/10];
  const[ek,lb]=Object.entries(M.lbend).find(([i,b])=>M.edges[i]&&!b.x?.length&&b.s.length>24&&b.w[0].length>5&&b.s.at(-1)>110),eg=M.edges[ek],mid=b=>b.s.findIndex(v=>v>b.s.at(-1)/2);
  const along=u=>{const q=eg[7];let c=0;for(let i=3;i<q.length;i+=3){const a=[q[i-3]/10,q[i-2]/10],b=[q[i]/10,q[i+1]/10],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(c+l>=u){const t=(u-c)/l;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}c+=l}return[q.at(-3)/10,q.at(-2)/10]};
  const run=()=>{const q=spawnSync('node',['--max-old-space-size=5000',R+'/tools/check_linekink.mjs','--root',D,'--n','400','--json',D+'/o.json'],{encoding:'utf8',maxBuffer:1e8});if(!fs.existsSync(D+'/o.json'))throw Error('檢查沒有跑完：'+(q.stderr||q.stdout).slice(-400));const o=JSON.parse(fs.readFileSync(D+'/o.json','utf8'));fs.unlinkSync(D+'/o.json');return o};
  const put=()=>fs.writeFileSync(D+'/assets/map.json',JSON.stringify(M)),near=(O,p,ks,id)=>O.filter(o=>ks.includes(o.k)&&o.id===id&&Math.hypot(o.x-p[0],o.z-p[1])<40).length;
  const a=along(lb.s[mid(lb)]);let c=0,e=n-1;while(e>n/2&&c<60){const u=P(e),v=P(e-1);c+=Math.hypot(u[0]-v[0],u[1]-v[1]);e--}const b=P(e);
  put();const O0=run();
  {const i0=mid(lb),j=lb.w[0].length-3;for(let i=i0;i<lb.w.length;i++)lb.w[i][j]-=1.2}
  const cut=x=>x.slice(0,e+1);r[3]=r[3].slice(0,(e+1)*3);for(const q of[3,4,5,7,8])if(m[q]?.length===n)m[q]=cut(m[q]);if(Array.isArray(m[6]))m[6]=m[6].map(x=>x.length===n?cut(x):x);
  put();const O1=run();
  let bad=0;for(const[t,p,ks,id,nm]of[['橫折',a,['橫折'],'edge '+ek,M.names[eg[3]]],['斷頭',b,['斷頭','鈍端'],'rib '+ri,M.names[r[1]]]]){const x=near(O0,p,ks,id),y=near(O1,p,ks,id),g=!x&&y>0;bad+=!g;console.log(g?'✓':'✗',t,`${id} ${nm} @ ${p.map(v=>v.toFixed(0))}：弄壞前 ${x} 處、弄壞後 ${y} 處`)}
  process.exitCode=bad?1:0;
}finally{fs.rmSync(D,{recursive:true,force:true})}
