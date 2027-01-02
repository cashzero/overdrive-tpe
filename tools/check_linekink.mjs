// 標線歪折檢查：建好路面後，逐條算出「實際畫出來的線」（路面邊線、車道線、中線）的世界座標，找短距離內突然橫移的地方。
//   橫折 線自己轉了一個角度再轉回來，路面中心與左右緣都沒有跟著轉（典型原因：車道數在一個節點切換，路肩寬同時跳掉）
//   斷開 同一條路前後兩段網格的線沒有接在一起，錯開 0.25 公尺以上
//   鈍端 單向橋面整個寬度直接切齊，旁邊還有同高的橋面：車道開到一半沒有路面，應該漸變收掉
//   斷頭 橋面終點沒有接任何路面
// 算法要和 road.js 的路面著色器一致；改了著色器的畫線公式，這裡的 lines() 要跟著改，並跑 tools/test_linekink.mjs。
// 用法：node --max-old-space-size=6000 tools/check_linekink.mjs [--root 專案根目錄] [--json 輸出] [--box x0,z0,x1,z1] [--n 列出筆數] [--full] [--dump 橋面編號,起,迄]
import fs from 'node:fs';import path from 'node:path';import{pathToFileURL}from 'node:url';
const A=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null},ROOT0=path.resolve(A('--root')||'.'),box=A('--box')?.split(',').map(Number);
const DEG=180/Math.PI,ANG=+(A('--ang')||6)/* 1:12 的漸變是 4.8° */,OFF=+(A('--off')||.3),STEP=.25;
// 地標、地形、路口鋪面與畫線無關，預設略過（約 30 秒）；--full 全部建完，結果應相同
// ── 建模：借用 check_overlap.mjs 的前半段，攔下每一次 ribbonGeo 的輸入
const s=fs.readFileSync(ROOT0+'/tools/check_overlap.mjs','utf8'),k0=s.indexOf('// --digest'),tmp=(process.env.CLAUDE_JOB_DIR?process.env.CLAUDE_JOB_DIR+'/tmp':ROOT0+'/data/work')+`/linekink_${process.pid}.mjs`;
const FULL=process.argv.includes('--full'),CUT='batch([...ch.values()].map(g=>g.build()),laneMat(),{ro:-3});';
const HOOK=`;globalThis.__RG=[];{let cur=null;const f=ribbonGeo,d=xwDeck;ribbonGeo=function(g,P,N,S,hw,K,X,sd,na,skip,_,wp){const n=P.length,v=(a,i)=>Array.isArray(a)?a[i]:a;__RG.push({r:cur,sd:Array.isArray(sd)?null:sd,K:[...K],S:[...S],P:P.map(p=>[p[0],p[1],p[2]]),N:N.map(q=>[q[0],q[1]]),h:P.map((_,i)=>v(hw,i)),sh:P.map((_,i)=>v(sd,i)),X:P.map((_,i)=>typeof X==='function'?X(i):X),sk:P.map((_,i)=>!!(i&&skip&&skip(i))),wp:wp||null});return f.apply(this,arguments)};xwDeck=function(r,G){cur=r;try{return d.apply(this,arguments)}finally{cur=null}};if(!globalThis.__FULL){buildLandmarks=()=>{};buildTerrain=()=>{}}}`;
let src=s.slice(0,k0).replace(/const ROOT=[^,]+(\([^;]*?'\.\.'\)),/,()=>`const ROOT=${JSON.stringify(ROOT0)},`).replaceAll("PART=PI_>0?process.argv[PI_+1]:''","PART='paint'").replace('vm.runInContext(src+RUN',()=>`globalThis.__x=0,ctx.__FULL=${FULL};const SRC_=src.replace(${JSON.stringify(CUT)},m=>${FULL}?m:'return;'+m);if(SRC_===src&&!${FULL})throw Error('road.js 的車道帶寫法改了，提早結束的位置要跟著改');vm.runInContext(SRC_+${JSON.stringify(HOOK)}+RUN`).replaceAll('T,TAG:__TAG','T,RF,RG:globalThis.__RG,TAG:__TAG')+'\nexport default G;\n';
if(!src.includes('__RG=[]')||!src.includes('RG:globalThis'))throw Error('check_overlap.mjs 的寫法改了，攔不到 ribbonGeo，抽取方式要跟著改');
fs.writeFileSync(tmp,src);let G;const av=process.argv;process.argv=av.slice(0,2);try{G=(await import(pathToFileURL(tmp))).default}finally{fs.unlinkSync(tmp);process.argv=av}
const{GND,NAV,M,RF,RG,WD}=G,WDs=WD.shut||[];let nT=0,nH=0;if(!RG?.length)throw Error('沒有攔到任何路面，檢查無效');
const bySd=new Map;for(const e of NAV.E)if(e.sd!==undefined)bySd.set(e.sd,e);
// ── 依著色器公式，列出第 i 點上每條線的橫向位置（null＝這一點沒畫）
const lines=q=>{const[k0,nl,lw,fl]=q.K,F=b=>(fl&b)!==0,L=new Map,n=q.P.length,put=(id,i,o)=>{let a=L.get(id);if(!a)L.set(id,a=new Array(n).fill(null));a[i]=o};
  const dkl=F(RF.YL),dks=dkl||F(RF.DECK)&&F(RF.SV),m=dks?0:k0;
  for(let i=0;i<n;i++){const h=q.h[i],X=q.X[i||1]/* 著色器用 flat 變數，取每一格後端的值 */,sh=dks?q.sh[i]:F(RF.DECK)&&F(RF.OW)&&nl>1.5?Math.max(0,Math.min(2.6,h*2-nl*lw-1.45)):0;
    if(F(RF.DECK)){if(X[2]>3.5)continue;put('左緣線',i,-(h-.85));put('右緣線',i,h-.85-sh);if(F(RF.DY))put('中線',i,0);if(m>.1){put('左中線',i,-m-.35);put('右中線',i,m+.35)}
      for(let b=1;b<nl;b++){if(dkl&&b*lw>h*2-sh-2.65)continue;if(F(RF.OW))put('車道線'+b,i,dkl?b*lw-h+.725:b*lw-sh*.5-nl*lw*.5);else{put('左車道線'+b,i,-(m+b*lw));put('右車道線'+b,i,m+b*lw)}}}
    else if(F(RF.MT)){put('中線',i,0);put('左緣線',i,-(h-.72));put('右緣線',i,h-.72)}
    else{if(F(RF.DY)||F(RF.DC))put('中線',i,0);if(m>.5){put('左中線',i,-m-.05);put('右中線',i,m+.05)}if(F(RF.EDGE)){put('左緣線',i,-(h-.69));put('右緣線',i,h-.69)}
      for(let b=1;b<nl;b++)if(F(RF.OW))put('車道線'+b,i,b*lw-nl*lw*.5);else{put('左車道線'+b,i,-(m+b*lw));put('右車道線'+b,i,m+b*lw)}}}
  return L};
const sub=(a,b)=>[b[0]-a[0],b[1]-a[1]],ang=(u,v)=>Math.atan2(u[0]*v[1]-u[1]*v[0],u[0]*v[0]+u[1]*v[1]);
// 折線在 s0 前後的方向（取 2.5 公尺以上的弦，避開極短線段的雜訊）
const turnAt=(L,i)=>{let a=i-1,b=i+1;while(a>0&&Math.hypot(...sub(L[a],L[i]))<2)a--;while(b<L.length-1&&Math.hypot(...sub(L[i],L[b]))<2)b++;const u=sub(L[a],L[i]),v=sub(L[i],L[b]);return Math.hypot(...u)<.5||Math.hypot(...v)<.5?0:ang(u,v)};
const hid=(q,x,z,y)=>{const g=GND.rib(x,z,y+.1,1.2,q.r);return !!g&&g.y>y+.02};
// 路口裁掉的標線不算
const cutAt=(q,x,z)=>{const e=q.sd===null||q.r?null:bySd.get(q.sd),C=e&&M.paintCuts?.[e.i];if(!C)return false;return Object.values(C).some(p=>{let c=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){if((p[i+1]>z)!==(p[j+1]>z)&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])c=!c}return c})};
const inB=(x,z)=>!box||x>=box[0]&&x<=box[2]&&z>=box[1]&&z<=box[3];
const ROAD=q=>{if(q.r)return[q.r.t,q.r.n,'rib '+q.r.ri];const e=q.sd===null?null:bySd.get(q.sd);return e?[e.t,e.n,'edge '+e.i]:['?','','']};
const O=[];let nL=0,km=0;
// 同一座橋依車道數切成好幾段網格：先串成一條，折點剛好在交界時才看得到
const CH=[],byR=new Map;for(const q of RG){if(q.P.length<2)continue;if(q.r){const l=byR.get(q.r);l?l.push(q):byR.set(q.r,[q])}else CH.push([q])}
for(const l of byR.values()){let c=[l[0]];for(let i=1;i<l.length;i++){const a=c.at(-1);if(Math.abs(a.S.at(-1)-l[i].S[0])<.05)c.push(l[i]);else{CH.push(c);c=[l[i]]}}CH.push(c)}
const eff=(q,i,o)=>q.wp?q.wp(i,o):o;
// 車道由別的橋面接手（出口匝道帶走、入口匝道併入）：邊線在分岔點換一條接續是對的，不算斷開
const taken=(V,i,o0,o1,y)=>{const r=V.q.r;if(!r)return false;const c=(o0+o1)/2;for(const d of[-9,-5,-2,2,5,9]){const s=V.S[i]+d;let j=0;while(j<V.S.length-2&&V.S[j+1]<s)j++;const f=Math.max(0,Math.min(1,(s-V.S[j])/(V.S[j+1]-V.S[j]||1))),L=-V.h[i],hh=V.h[j]+(V.h[j+1]-V.h[j])*f,o=c-L-hh,x=V.P[j][0]+(V.P[j+1][0]-V.P[j][0])*f+V.N[j][0]*o,z=V.P[j][2]+(V.P[j+1][2]-V.P[j][2])*f+V.N[j][1]*o;let g=GND.rib(x,z,y+.3,1.2,r);for(let k=0;k<4&&g?.s.r.fill;k++)g=GND.rib(x,z,g.y-.005,0,r);/* 鼻端補的鋪面不算接手，看它底下 */if(g&&!g.s.r.fill&&Math.abs(g.y-y)<1)return true}return false};
for(const c of CH){const q=c[0],[t,name,id]=ROAD(q),V={q,P:[],N:[],S:[],h:[],sk:[]},LS=new Map;
  for(const p of c){const b=V.P.length?V.P.length-1:0;p.LN=lines(p);for(let i=V.P.length?1:0;i<p.P.length;i++){V.P.push(p.P[i]);V.N.push(p.N[i]);V.S.push(p.S[i]);V.h.push(p.h[i]);V.sk.push(p.sk[i])}
    for(const[ln,a]of p.LN){let l=LS.get(ln);if(!l)LS.set(ln,l=[]);for(let i=0;i<a.length;i++){if(a[i]===null)continue;const o=eff(p,i,a[i]),k=b+i,z=l.at(-1),e=z?.at(-1);
        if(e&&!p.sk[i]&&(e[0]===k-1&&i||e[0]===k&&Math.abs(e[1]-o)<.05)){if(e[0]!==k)z.push([k,o])}else l.push([[k,o]])}}}
  const n=V.P.length,at=(i,o)=>[V.P[i][0]+V.N[i][0]*o,V.P[i][2]+V.N[i][1]*o],ref=[V.P.map((_,i)=>at(i,0)),V.h.map((h,i)=>at(i,-h)),V.h.map((h,i)=>at(i,h))],TR=ref.map(R=>R.map((_,i)=>i&&i<n-1?turnAt(R,i):0));
  for(const[ln,segs]of LS)for(let si=0;si<segs.length;si++){const sg=segs[si];nL++;const L=sg.map(([i,o])=>at(i,o)),I=j=>sg[j][0];km+=(V.S[I(sg.length-1)]-V.S[I(0)])/1000;
      // 每個節點的多餘轉角：扣掉路面中心或任一側路緣同一點的轉角（取扣完最小的）
      const ex=L.map((_,j)=>{if(!j||j===L.length-1)return 0;const T=turnAt(L,j);let b=T;for(const R of TR){const d=T-R[I(j)];if(Math.abs(d)<Math.abs(b))b=d}return b*DEG});
      for(let j=1;j<L.length-1;j++){if(Math.abs(ex[j])<ANG)continue;
        // 反向轉回：40 公尺內反向的多餘轉角；橫移量相對路面中心、左緣、右緣各算一次，取最小
        let best=0,e=-1;for(let k=j+1;k<L.length-1&&V.S[I(k)]-V.S[I(j)]<40;k++)if(ex[k]*ex[j]<0&&Math.abs(ex[k])>best){best=Math.abs(ex[k]);e=k}
        if(e<0||best<ANG*.5)continue;const A=I(j),B=I(e),d0=sg[j][1],d1=sg[e][1],off=Math.min(Math.abs(d1-d0),Math.abs(d1+V.h[B]-d0-V.h[A]),Math.abs(d1-V.h[B]-d0+V.h[A]));
        if(off<OFF)continue;const x=(L[j][0]+L[e][0])/2,z=(L[j][1]+L[e][1])/2,y=(V.P[A][1]+V.P[B][1])/2;if(!inB(x,z)||hid(q,x,z,y)||cutAt(q,x,z))continue;
        O.push({k:'橫折',t,n:name,id,line:ln,x:+x.toFixed(1),z:+z.toFixed(1),y:+y.toFixed(1),s:+V.S[A].toFixed(1),len:+(V.S[B]-V.S[A]).toFixed(1),off:+off.toFixed(2),ang:+Math.max(best,Math.abs(ex[j])).toFixed(1)});j=e}
      // 斷開：下一段從同一點、不同位置開始
      const nx=segs[si+1],E_=sg.at(-1);if(nx&&nx[0][0]===E_[0]){const d=Math.abs(nx[0][1]-E_[1]),[x,z]=at(E_[0],(nx[0][1]+E_[1])/2),y=V.P[E_[0]][1];if(d>=STEP&&inB(x,z)&&!hid(q,x,z,y)){const tk=taken(V,E_[0],E_[1],nx[0][1],y);if(tk&&/緣線/.test(ln))nT++;else if(t==='R'&&/車道線/.test(ln)&&Math.abs(d-1.75)<.15)nH++;else O.push({k:'斷開',t,n:name,id,line:ln,x:+x.toFixed(1),z:+z.toFixed(1),y:+y.toFixed(1),s:+V.S[E_[0]].toFixed(1),len:0,off:+d.toFixed(2),ang:90,tk})}}}}
// 雙層拱橋（M.arch 的 deck2）兩向之間是中央板，由 lm_arch.js 畫、不在路面資料裡；匝道接在中央板端點不算斷頭
const onArch=(x,z)=>(M.arch||[]).some(A=>{if(A.ty!=='deck2')return false;const dx=A.b[0]-A.a[0],dz=A.b[1]-A.a[1],L=Math.hypot(dx,dz),u=((x-A.a[0])*dx+(z-A.a[1])*dz)/L,v=((z-A.a[1])*dx-(x-A.a[0])*dz)/L;return u>-3&&u<L+3&&Math.abs(v)<A.mid});
// ── 鈍端：單向橋面在別的橋面旁邊整個寬度直接切齊，車道開到一半就沒有路面
for(const c of CH){const q=c[0],r=q.r;if(!r||!'JKR'.includes(r.t))continue;const P=r.p,n=P.length;for(const e of[0,n-1]){const i=e?n-2:1,[x0,y,z0]=P[e],l=Math.hypot(x0-P[i][0],z0-P[i][2])||1,tx=(x0-P[i][0])/l,tz=(z0-P[i][2])/l,h=r.wv?r.wv[e]:r.w;if(!inB(x0,z0)||onArch(x0,z0)||(WDs.some(h=>Math.hypot(h.x-x0,h.z-z0)<20)))continue;
    let free=0,beside=false;for(let o=-h+.45;o<=h-.4;o+=.2){const X=x0+tx*1.5-tz*o,Z=z0+tz*1.5+tx*o,g=GND.rib(X,Z,y+.3,1.3,r);if(g&&Math.abs(g.y-y)<1){beside=true;continue}const d=GND.q(X,Z,y+.6);if(d.y>y-.4&&d.surf===0)continue;free+=.2}
    if(!beside)for(const o of[-h-1.2,h+1.2])if(GND.rib(x0-tx*3-tz*o,z0-tz*3+tx*o,y+.3,1.3,r))beside=true;
    if(free>1.2)O.push({k:beside?'鈍端':'斷頭',t:r.t,n:r.n,id:'rib '+r.ri,line:e?'終點':'起點',x:+x0.toFixed(1),z:+z0.toFixed(1),y:+y.toFixed(1),s:+r.s[e].toFixed(1),len:0,off:+free.toFixed(2),ang:90})}}
if(A('--dump')){const[ri,s0,s1]=A('--dump').split(',').map(Number),r=WD.rib.find(r=>r.ri===ri);for(let i=0;i<r.s.length;i++)if(r.s[i]>=s0&&r.s[i]<=s1)console.log(`  ${r.n} ${i} 里程 ${r.s[i].toFixed(1)} @${r.p[i][0].toFixed(0)},${r.p[i][2].toFixed(0)} 寬 ${(r.wv[i]*2).toFixed(1)} 線數 ${r.ln?.[i]} 路肩 ${(r.shr||r.shv||[])[i]?.toFixed(2)}${r.sh0?.[i]!==undefined?' 換線後 '+r.sh0[i].toFixed(2):''}`)}
if(!(km>0))throw Error('沒有走到任何標線，檢查無效');
O.sort((a,b)=>b.off*Math.min(b.ang,40)-a.off*Math.min(a.ang,40));
const c={};for(const o of O){const k=o.k+' '+({J:'國道',K:'快速道路',R:'匝道',Q:'匝道',M:'山路',T:'地下道'}[o.t]||'街道');c[k]=(c[k]||0)+1}
console.log(`標線 ${nL} 段、${km.toFixed(0)} km；匝道接手的正常換線 ${nT} 處、匝道車道置中換線 ${nH} 處；不合格 ${O.length} 處`,JSON.stringify(c));
for(const o of O.slice(0,+(A('--n')||40)))console.log(` ${o.k} ${o.t} ${o.n||''} ${o.id} ${o.line} @ ${o.x},${o.z} 高 ${o.y}：${o.k==='橫折'?`${o.len} m 內橫移 ${o.off} m，折 ${o.ang}°`:o.k==='斷開'?`錯開 ${o.off} m`:`${o.off} m 寬沒有接路面`}`);
if(A('--json'))fs.writeFileSync(A('--json'),JSON.stringify(O));process.exit(O.length?1:0);
