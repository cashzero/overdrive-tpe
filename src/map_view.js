'use strict';
// ───────── 地圖檢視器：漸進式非同步載入世界，不載車流、停放車輛與玩家車 ─────────
// 不含 start.js、不呼叫 boot()；建構順序與 main.js 的 boot() 相同，略過車輛相關步驟。
// 先載入地形、遠山與高架橋即開放互動，其餘圖層於背景依鏡頭焦點由近到遠分批建構、平行編譯著色器，
// 建築立面先以 512px 低 LOD 顯示並於背景熱替換為 1024px 高解析貼圖；
// window.READY 仍待全圖（含高解析立面、高度圖與遠景陰影）就緒後才設為 1，確保 shots.mjs 截圖完整。
const MV={x:983,y:0,z:691,a:-35,p:32,d:420,tod:11,bird:null,goal:null,trees:new Set(),instN:0,modfOn:false,forestOn:false,live:false,lastFrame:0};
const MVLIM={p0:4,p1:89.5,d0:8,d1:6000};
// 主要交流道與快速道路樞紐（座標取自 assets/map.json 實作橋面與匝道中心）
const MV_ICS=[
  {id:'ic_xizhi_sys',n:'汐止系統交流道',tag:'國1・國3',grp:'國道交流道',x:5586,z:-2049,d:860,p:42},
  {id:'ic_xizhi',n:'汐止交流道',tag:'國1',grp:'國道交流道',x:5920,z:-2090,d:540,p:42},
  {id:'ic_neihu',n:'內湖交流道',tag:'國1',grp:'國道交流道',x:2820,z:-1475,d:680,p:42},
  {id:'ic_tiding',n:'堤頂交流道',tag:'國1・汐五',grp:'國道交流道',x:1578,z:-1930,d:620,p:42},
  {id:'ic_yuanshan',n:'圓山交流道',tag:'國1・建國',grp:'國道交流道',x:-725,z:-2024,d:720,p:42},
  {id:'ic_taipei',n:'台北交流道',tag:'國1・重慶北',grp:'國道交流道',x:-2117,z:-2510,d:600,p:42},
  {id:'ic_nangang',n:'南港交流道',tag:'國3・聯絡道',grp:'國道交流道',x:4328,z:-414,d:760,p:42},
  {id:'ic_nangang_sys',n:'南港系統交流道',tag:'國3・國5',grp:'國道交流道',x:4129,z:626,d:540,p:42},
  {id:'ic_muzha',n:'木柵交流道',tag:'國3・國3甲',grp:'國道交流道',x:2826,z:2474,d:680,p:42},
  {id:'ic_wanfang',n:'萬芳交流道',tag:'國3甲・信義快',grp:'國道交流道',x:1764,z:2191,d:580,p:42},
  {id:'ic_xindian',n:'新店交流道',tag:'國3',grp:'國道交流道',x:385,z:4117,d:600,p:42},
  {id:'ic_huandong_tiding',n:'環東・堤頂・麥帥二橋',tag:'環東',grp:'快速道路樞紐',x:1626,z:-885,d:620,p:42},
  {id:'ic_huandong_nangang',n:'環東・南港聯絡道',tag:'環東',grp:'快速道路樞紐',x:4255,z:-1050,d:520,p:42},
  {id:'ic_civic_jianguo',n:'市民・建國高架',tag:'市民・建國',grp:'快速道路樞紐',x:-505,z:-20,d:460,p:42},
  {id:'ic_civic_huanhe',n:'市民・環河・忠孝橋',tag:'市民・環河',grp:'快速道路樞紐',x:-2591,z:-350,d:540,p:42},
  {id:'ic_jianguo_xinhai',n:'建國・辛亥高架',tag:'建國・辛亥',grp:'快速道路樞紐',x:-540,z:1340,d:560,p:42},
  {id:'ic_shuiyuan_keelung',n:'水源・基隆路高架',tag:'水源・基隆',grp:'快速道路樞紐',x:-710,z:2420,d:540,p:42},
  {id:'ic_xinsheng_dazhi',n:'新生・圓山・大直',tag:'新生・國1',grp:'快速道路樞紐',x:-1320,z:-2300,d:540,p:42},
  {id:'ic_zhoumei_fuguo',n:'洲美・福國交流道',tag:'洲美快',grp:'快速道路樞紐',x:-2370,z:-3650,d:560,p:42},
];
// 單檔版的 asset() 讀完就移除內嵌資料；廣告貼圖會被讀兩次（lm_corner、lm_ximen），永久快取。
// 開發版支援提前並行 prefetch，取用一次即釋放快取以免佔用記憶體。
const _asset=asset,_isPack=!!document.getElementById('pk:map.json'),_keepC=new Map(),_preC=new Map();
const mvPrefetch=(n,t='buf')=>{if(_isPack)return;const k=n+'|'+t;if(!_preC.has(k))_preC.set(k,_asset(n,t).catch(e=>{_preC.delete(k);throw e}))};
asset=(n,t='buf')=>{if(n==='tex/ads.webp'){let q=_keepC.get(n);if(!q)_keepC.set(n,q=_asset(n,t));return q}
  const k=n+'|'+t,p=_preC.get(k);if(p){_preC.delete(k);return p}return _asset(n,t)};
// 檢視器不放會動的起降客機（lmAirport 依名稱呼叫 apFly，換成空函式即可；停機坪的靜止飛機保留）
apFly=()=>{};
const FWD=()=>[Math.sin(MV.a*PI/180),-Math.cos(MV.a*PI/180)];
const mvYield=()=>new Promise(r=>document.hidden?setTimeout(r,0):requestAnimationFrame(()=>setTimeout(r,0)));
// 智慧時間片等待：快到下一幀前等 rAF 維持 60fps 互動，其餘只讓出一個 macrotask 以兼顧總載入速度
const mvSliceWait=()=>new Promise(r=>{if(!MV.live||document.hidden||performance.now()-MV.lastFrame<13)setTimeout(r,0);else requestAnimationFrame(()=>setTimeout(r,0))});

// 提早渲染前的 1×1 安全佔位貼圖：避免未建高度圖／光場前天空光變黑或產生假遠影
function mvInitDefaults(){
  const dSh=new T.DataTexture(new Float32Array([-500,-500,0,0]),1,1,T.RGBAFormat,T.FloatType);
  dSh.minFilter=dSh.magFilter=T.NearestFilter;dSh.needsUpdate=true;
  const dSvf=new T.DataTexture(new Uint8Array([255,255,0,255]),1,1);dSvf.needsUpdate=true;
  const dZero=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);dZero.needsUpdate=true;
  U.uSh.value=dSh;U.uSvf.value=dSvf;U.uHm.value=dZero;U.uLF.value=dZero;U.uLFr.value.w=0;
  return()=>{dSh.dispose();dSvf.dispose();dZero.dispose()}}

async function mvBoot(){
  const st=$('#st'),lbar=$('#lbar'),prog=$('#prog'),pst=$('#pst'),pbar=$('#pbar');
  const t0=performance.now(),timings=(window.MV_TIMING=[]);
  const mark=s=>timings.push([s,Math.round(performance.now()-t0)]);
  const show=async(p,s)=>{mark(s);const pct=Math.round(clamp(p)*100);
    if(!MV.live){if(st)st.textContent=s;if(lbar)lbar.style.width=pct+'%';await new Promise(r=>setTimeout(r,16))}
    else{if(pst)pst.textContent=`背景載入中 ${pct}%・${s}`;if(pbar)pbar.style.width=pct+'%';await mvYield()}};
  const upl=new Set(),compiled=new Set();
  const uploadTex=async()=>{for(const k in TX){const t=TX[k];if(t?.isTexture&&!t.isRenderTargetTexture&&t.version&&!upl.has(t)){upl.add(t);try{GL.r.initTexture(t)}catch{}if(SLICE.due())await SLICE.yield()}}};
  // 背景階段攔截 GL.scene.add：新物件在函式內中途 yield 時保持隱藏，待逐材質平行編譯就緒才顯示；
  // 建構地標期間同時直接攔截捷運列車（InstancedMesh＋lkMat），避免分批顯示時列車閃現
  let holdNew=false,held=[],skipTrains=false;
  const hookAdd=()=>{const sc=GL.scene,orig=sc.add.bind(sc);sc.add=(...objs)=>{
    const keep=[];
    for(const o of objs){
      if(skipTrains&&o&&o.isInstancedMesh&&o.material===lkMat()){MV.trains=(MV.trains||0)+1;continue}
      if(holdNew&&o&&!o.userData._mvHeld){held.push([o,o.visible]);o.visible=false;o.userData._mvHeld=1;o.traverse(c=>{c.userData._mvWait=1})}
      keep.push(o)}
    return keep.length?orig(...keep):sc}};
  const startStage=()=>{held=[];if(MV.live)holdNew=true};
  // 逐材質分批觸發 compileAsync（關閉 shadowMap 重畫），主執行緒每次只送 1 支 program、GPU 背景全部平行編譯；
  // keepHold=true 用於階段中途（FOCUS.flush）分批釋出已建好的近處區塊，同時維持後續區塊的攔截
  const commit=async(keepHold=false)=>{
    holdNew=!!keepHold;const list=held;held=[];
    if(MV.live&&!list.length){if(SLICE.due())await SLICE.yield();return}
    await uploadTex();
    const reps=[];
    const collect=root=>{root.traverse(o=>{if(!(o.isMesh||o.isPoints||o.isLine||o.isSprite))return;const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms){if(!m)continue;const k=m.id+'|'+(o.isInstancedMesh?1:0);if(!compiled.has(k)){compiled.add(k);reps.push(o)}}})};
    if(MV.live){for(const[o]of list)if(o.parent)collect(o)}else collect(GL.scene);
    const ps=[],r=GL.r;
    for(const o of reps){
      const sm=r.shadowMap.autoUpdate,sn=r.shadowMap.needsUpdate;
      try{r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=false;r.setRenderTarget(GL.main);ps.push(r.compileAsync(o,GL.cam,GL.scene))}
      catch(e){console.warn('mvCompile',e)}
      finally{r.setRenderTarget(null);r.shadowMap.autoUpdate=sm;r.shadowMap.needsUpdate=sn}
      if(MV.live)await mvSliceWait()}
    if(ps.length)await Promise.race([Promise.all(ps),new Promise(r=>setTimeout(r,20000))]);
    for(const[o,v]of list){delete o.userData._mvHeld;o.traverse(c=>{delete c.userData._mvWait});o.visible=v}
    MV.instN=INST.length;INSTD.dirty=true};
  try{
    if(!document.createElement('canvas').getContext('webgl2'))throw new Error('這個瀏覽器不支援 WebGL2，請改用新版 Chrome、Edge 或 Firefox 並開啟硬體加速。');
    // 字型改為背景載入，直到需要畫路牌的 buildProps() 之前才等待
    const fontP=Promise.race([Promise.all(['700 40px "Noto Sans TC"','40px "WD XL Lubrifont TC"'].map(f=>document.fonts?.load(f,'台北路牌'))).catch(()=>{}),new Promise(r=>setTimeout(r,3000))]);
    await show(.04,'初始化繪圖');initGfx();hookAdd();const freeDef=mvInitDefaults();initFX();
    // 開發版提早並行預讀地形與基礎資產
    mvPrefetch('map.json','json');mvPrefetch('hf.bin');mvPrefetch('far.bin');
    await show(.10,'攤開地圖與基礎材質');
    const[cv]=await Promise.all([loadMap(()=>{}),buildTexturesCore()]);
    U.uWorld.value.set(M.b[0],M.b[1],1/(M.b[2]-M.b[0]),1/(M.b[3]-M.b[1]));
    setTimeOfDay(MV.tod,0,1);updateSky(true);
    await show(.20,'鋪高架橋與山路');await buildRibbons();
    await show(.28,'堆出山脈');await buildTerrain(cv);await buildFar();
    await show(.34,'編譯基礎著色器');await commit();
    // 階段 1 就緒：立刻移除全螢幕遮罩、開放視角操作，其餘圖層於背景依鏡頭焦點由近到遠合作式分片建構
    mvUI();mvInput();mvReadHash();MV.y=GND.terr(MV.x,MV.z);
    FOCUS.on=true;FOCUS.set(MV.x,MV.z,true);FOCUS.flush=()=>commit(true);
    MV.live=true;SLICE.on(8,mvSliceWait);mark('可互動');
    if(prog)prog.hidden=false;
    $('#ld')?.remove();
    _mvT=performance.now();mvFrame(_mvT);

    // 預讀背景階段資產（開發版與 CPU 建構重疊）
    mvPrefetch('lmk.json','json');mvPrefetch('tex/lmk.webp');mvPrefetch('mods.json','json');mvPrefetch('trees.json','json');
    await show(.39,'載入道路材質');await buildTexturesRoad();
    await show(.44,'由近到遠蓋地標');{MV.trains=0;skipTrains=true;startStage();try{await buildLandmarks(0)}finally{skipTrains=false}await commit()}
    await show(.52,'由近到遠鋪道路與人行道');{startStage();await buildRoads();await commit()}
    await show(.58,'載入低解析建築立面');await buildTexturesCityLow();
    await show(.62,'由近到遠蓋房子與橋樑');{startStage();await buildCity();buildWater();buildBridges();await commit()}
    await show(.72,'鋪山路');await buildTexturesMtn();{startStage();await buildMountain();await buildLandmarks(1);await commit()}
    await show(.77,'裝路燈和號誌');await Promise.all([fontP,buildTexturesSigns()]);
    {startStage();await buildProps();await commit()}
    await show(.81,'擺放街道家具');{startStage();buildStreetFurniture();await commit()}
    await show(.84,'掛招牌與立面外掛');{startStage();await buildFront();await commit();MV.modfOn=true;INSTD.dirty=true}
    await show(.88,'種樹與山林');await buildTexturesTrees();
    {startStage();const n0=INST.length;await buildTrees();MV.trees=new Set(INST.slice(n0));buildLightField();await commit();MV.forestOn=true;INSTD.dirty=true}
    await show(.92,'升級高解析建築立面');
    await buildTexturesCityHi(v=>{const pct=Math.round((.92+v*.05)*100);if(pst)pst.textContent=`背景載入中 ${pct}%・升級高解析建築立面`;if(pbar)pbar.style.width=pct+'%'});
    await show(.98,'量測天光與遠景陰影');
    FOCUS.on=false;FOCUS.flush=null;SLICE.off();WKR.stop();
    setTimeOfDay(MV.tod,0,1);buildHeightMaps();updateSky(true);freeDef();
    // 分幀完成 20 條遠景陰影，兼顧畫面平順與 window.READY 完整度
    GL.shK='';stepShadowMap(false);
    for(let k=1;k<20&&GL.shI<20;k++){stepShadowMap(false);if(k%4===0)await mvYield()}
    if(GL.shI<20)stepShadowMap(true);
    if(!GL.r.debug.checkShaderErrors){const g=GL.r.getContext();for(const p of GL.r.info.programs)if(!g.getProgramParameter(p.program,g.LINK_STATUS))console.error('著色器連結失敗',p.name,g.getProgramInfoLog(p.program))}
    mark('全部完成');
    if(prog){if(pst)pst.textContent='載入完成';if(pbar)pbar.style.width='100%';prog.classList.add('off');setTimeout(()=>prog.remove(),400)}
    const tti=timings.find(q=>q[0]==='可互動')?.[1]||0,tot=timings.at(-1)?.[1]||0;
    console.info(`[map_view] 可互動 ${(tti/1000).toFixed(2)}s / 全部完成 ${(tot/1000).toFixed(2)}s`,timings);
    window.READY=1}
  catch(e){FOCUS.on=false;FOCUS.flush=null;skipTrains=false;SLICE.off();WKR.stop();holdNew=false;console.error(e.stack||e);const msg='載入失敗：'+(e.message||e);
    const ld=$('#ld');if(ld){ld.classList.add('err');if(st)st.textContent=msg}
    else if(prog){prog.hidden=false;prog.classList.remove('off');prog.classList.add('err');if(pst)pst.textContent=msg}
    window.FAIL=String(e.stack||e)}}

// ── 相機
function mvPlace(dt){const c=GL.cam;
  if(MV.goal){const g=MV.goal,k=1-Math.exp(-7*dt);let done=true;for(const q in g){const d=g[q]-MV[q];if(Math.abs(d)>.05){MV[q]+=d*k;done=false}else MV[q]=g[q]}if(done)MV.goal=null}
  MV.y=damp(MV.y,GND.terr(MV.x,MV.z),6,dt);
  const p=MV.p*PI/180,[fx,fz]=FWD(),h=Math.cos(p)*MV.d;
  c.position.set(MV.x-fx*h,MV.y+Math.sin(p)*MV.d,MV.z-fz*h);
  const gy=GND.terr(c.position.x,c.position.z)+2;if(c.position.y<gy)c.position.y=gy;
  c.rotation.order='YXZ';c.rotation.set(-Math.atan2(c.position.y-MV.y,Math.max(h,1e-3)),-MV.a*PI/180,0);
  const fov=MV.bird?35:55;if(c.fov!==fov){c.fov=fov;c.updateProjectionMatrix()}}
let _mvT=0;
function mvFrame(now){requestAnimationFrame(mvFrame);const dt=clamp((now-_mvT)/1000||.016,.001,.1);_mvT=now;MV.lastFrame=now;
  mvKeys(dt);mvPlace(dt);if(FOCUS.on)FOCUS.set(MV.x,MV.z);const cam=GL.cam,P=cam.position;
  U.uTime.value+=dt;setTimeOfDay(MV.tod,0,1);updateSky();if(GL.mSh)stepShadowMap();
  // 樹的淡出在著色器裡依相機距離計算，必須用相機位置填；路燈等道具用視線焦點
  const F={x:MV.x,y:MV.y,z:MV.z};for(let k=0;k<MV.instN;k++){const i=INST[k];i.fill(MV.trees.has(i)?P:F,INSTD.dirty)}
  if(MV.modfOn)MODF.fill(P,INSTD.dirty);INSTD.dirty=false;if(MV.forestOn)WD.forest?.fill(P);
  WD.lodT?.();const R=Math.max(Q.det*2.6,MV.d*3);for(const l of WD.lod||[])if(!l.m.userData._mvWait)l.m.visible=Math.hypot(l.x-MV.x,l.z-MV.z)<l.r+R;
  if(GL.lfS)stepLightField(P.x,P.z);LMK.step?.(dt,P);if(FX.pm){FX.step(dt);FX.flushGlow()}
  renderFrame(dt);mvHud()}

// ── 操作
const mvZoom=(k,px,py)=>{MV.goal=null;const d=clamp(MV.d*k,MVLIM.d0,MVLIM.d1),t=1-d/MV.d;
  if(px!=null){const g=mvPick(px,py);if(g){MV.x+=(g.x-MV.x)*t;MV.z+=(g.z-MV.z)*t}}MV.d=d};
const mvTurn=(da,dp=0)=>{MV.goal=null;MV.a=(MV.a+da+540)%360-180;MV.p=clamp(MV.p+dp,MVLIM.p0,MVLIM.p1)};
const mvPan=(dx,dy)=>{MV.goal=null;const[fx,fz]=FWD(),k=2*MV.d*Math.tan(GL.cam.fov*PI/360)/innerHeight,ky=k/Math.max(Math.sin(MV.p*PI/180),.35);
  MV.x+=fz*dx*k+fx*dy*ky;MV.z+=-fx*dx*k+fz*dy*ky};
// 螢幕座標 → 焦點高度的水平面
function mvPick(px,py){const v=V3(px/innerWidth*2-1,1-py/innerHeight*2,.5).unproject(GL.cam),o=GL.cam.position,d=v.sub(o).normalize();
  if(d.y>-.02)return null;const t=(MV.y-o.y)/d.y;return t>0&&t<MV.d*8?{x:o.x+d.x*t,z:o.z+d.z*t}:null}
// 垂直俯瞰 ↔ 原本的斜視角
function mvBird(){const r=a=>(a+540)%360-180;
  if(MV.bird){const b=MV.bird;MV.bird=null;MV.goal={p:b.p,d:b.d,a:MV.a+r(b.a-MV.a)}}
  else{MV.bird={p:MV.p,d:MV.d,a:MV.a};MV.goal={p:MVLIM.p1,d:Math.max(MV.d*1.8,700),a:MV.a+r(0-MV.a)}}
  $('#bBird').classList.toggle('on',!!MV.bird)}
const mvNorth=()=>{MV.goal={...MV.goal,a:MV.a-((MV.a+540)%360-180)}};
const KD=new Set();
function mvKeys(dt){const h=c=>KD.has(c)?1:0,sp=520*dt*(h('ShiftLeft')||h('ShiftRight')?3:1);
  const x=h('KeyA')+h('ArrowLeft')-h('KeyD')-h('ArrowRight'),y=h('KeyW')+h('ArrowUp')-h('KeyS')-h('ArrowDown');if(x||y)mvPan(x*sp,y*sp);
  const q=h('KeyE')-h('KeyQ'),t=h('KeyR')-h('KeyF');if(q||t)mvTurn(q*70*dt,t*45*dt);
  const z=h('Minus')+h('NumpadSubtract')-h('Equal')-h('NumpadAdd');if(z)mvZoom(Math.exp(z*1.4*dt))}
function mvInput(){const cv=$('#gl'),pt=new Map();
  addEventListener('keydown',e=>{if(/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.code==='KeyJ'&&!e.repeat){e.preventDefault();mvToggleJump();return}
    if(e.code==='KeyB'&&!e.repeat)mvBird();if(e.code==='KeyN')mvNorth();if(e.code==='KeyH'&&!e.repeat)document.body.classList.toggle('bare');
    if(e.code.startsWith('Arrow'))e.preventDefault();KD.add(e.code)});
  addEventListener('keyup',e=>KD.delete(e.code));addEventListener('blur',()=>{KD.clear();pt.clear()});
  cv.addEventListener('contextmenu',e=>e.preventDefault());
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,{x:e.clientX,y:e.clientY,b:e.button,s:e.shiftKey})});
  for(const k of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(k,e=>pt.delete(e.pointerId));
  cv.addEventListener('pointermove',e=>{const q=pt.get(e.pointerId);if(!q)return;const dx=e.clientX-q.x,dy=e.clientY-q.y;
    if(pt.size===2){const[o]=[...pt.entries()].filter(([id])=>id!==e.pointerId).map(v=>v[1]),d0=Math.hypot(q.x-o.x,q.y-o.y),d1=Math.hypot(e.clientX-o.x,e.clientY-o.y);
      if(d0>8&&d1>8){mvZoom(d0/d1);mvTurn(-wrapA(Math.atan2(e.clientY-o.y,e.clientX-o.x)-Math.atan2(q.y-o.y,q.x-o.x))*180/PI)}mvPan(dx/2,dy/2)}
    else{// 一般視角：左鍵轉、右鍵移；俯瞰時對調
      const pan=(q.b===2||q.b===1||q.s)!==!!MV.bird;if(pan)mvPan(dx,dy);else mvTurn(-dx*.3,dy*.25)}
    q.x=e.clientX;q.y=e.clientY});
  cv.addEventListener('wheel',e=>{e.preventDefault();mvZoom(Math.exp(clamp(e.deltaY*(e.deltaMode?33:1),-300,300)*.0016),e.clientX,e.clientY)},{passive:false});
  cv.addEventListener('dblclick',e=>{const g=mvPick(e.clientX,e.clientY);if(g)MV.goal={x:g.x,z:g.z}})}

// ── 介面與可收合快速跳轉
function mvToggleJump(open){
  const top=$('#top'),body=$('#jumpBody'),btn=$('#jumpToggle');if(!top||!body||!btn)return;
  const next=open??body.hidden;
  body.hidden=!next;top.classList.toggle('jopen',next);btn.setAttribute('aria-expanded',String(next));
  if(!next)$('#jumpQ')?.blur()}
function mvJumpTo(item){
  MV.goal=null;MV.x=item.x;MV.z=item.z;MV.y=GND.terr(item.x,item.z);MV.d=item.d;
  if(FOCUS.on)FOCUS.set(item.x,item.z,true);
  if(!MV.bird)MV.p=item.p??28;
  MV.actJump=item.id;
  for(const b of document.querySelectorAll('#jumpList .jitem'))b.classList.toggle('act',b.dataset.id===item.id)}
function mvUI(){
  const spots=[...SPOTS].sort((a,b)=>a.n.localeCompare(b.n,'zh-Hant')).map(s=>({id:'sp_'+s.id,n:s.n,tag:'地標',grp:'地標',kind:'spot',x:s.x,z:s.z,d:clamp(s.r*3,200,600),p:28}));
  const ics=MV_ICS.map(q=>({...q,kind:'ic'}));
  const items=[...ics,...spots];
  const tabs=[...document.querySelectorAll('#jumpTabs button')];
  const counts={all:items.length,ic:ics.length,spot:spots.length};
  for(const b of tabs)b.textContent=`${{all:'全部',ic:'交流道',spot:'地標'}[b.dataset.tab]} (${counts[b.dataset.tab]})`;
  const list=$('#jumpList'),qIn=$('#jumpQ');
  let curTab='all',shown=[];
  const render=()=>{
    const kw=qIn.value.trim().toLowerCase();
    shown=items.filter(it=>(curTab==='all'||it.kind===curTab)&&(!kw||it.n.toLowerCase().includes(kw)||it.tag.toLowerCase().includes(kw)||it.grp.toLowerCase().includes(kw)));
    list.textContent='';
    if(!shown.length){const e=el('div','jempty');e.textContent='找不到符合的地標或交流道';list.append(e);return}
    let lastG='';
    for(const it of shown){
      if(it.grp!==lastG){lastG=it.grp;const g=el('div','jgrp');g.textContent=lastG;list.append(g)}
      const b=el('button','jitem');b.type='button';b.dataset.id=it.id;
      if(MV.actJump===it.id)b.classList.add('act');
      const nm=el('span');nm.textContent=it.n;const tg=el('small');tg.textContent=it.tag;
      b.append(nm,tg);b.onclick=()=>{mvJumpTo(it);b.blur()};
      list.append(b)}};
  $('#jumpToggle').onclick=()=>mvToggleJump();
  for(const b of tabs)b.onclick=()=>{curTab=b.dataset.tab;for(const t of tabs)t.classList.toggle('on',t===b);render()};
  qIn.oninput=render;
  qIn.addEventListener('keydown',e=>{
    if(e.key==='Escape'){qIn.value='';render();qIn.blur()}
    else if(e.key==='Enter'&&shown.length){e.preventDefault();mvJumpTo(shown[0]);qIn.blur()}});
  render();
  const hold=(id,f)=>{const b=$(id);let t=0;const stop=()=>{clearInterval(t);t=0};b.addEventListener('pointerdown',e=>{stop();b.setPointerCapture(e.pointerId);f();t=setInterval(f,50)});for(const k of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(k,stop);b.addEventListener('click',e=>{if(!e.detail)f()})};
  hold('#bIn',()=>mvZoom(.93));hold('#bOut',()=>mvZoom(1.075));hold('#bL',()=>mvTurn(-3));hold('#bR',()=>mvTurn(3));hold('#bUp',()=>mvTurn(0,2));hold('#bDn',()=>mvTurn(0,-2));
  $('#bBird').onclick=mvBird;$('#bN').onclick=mvNorth;
  $('#ui').hidden=false;document.body.classList.remove('loading')}
let _hud=0,_hash='';
function mvHud(){$('#needle').style.transform=`rotate(${-MV.a}deg)`;const n=performance.now();if(n-_hud<400)return;_hud=n;
  $('#info').textContent=`座標 ${MV.x|0}, ${MV.z|0}　距離 ${MV.d|0} m　俯角 ${MV.p|0}°`;
  const h='#'+[MV.x,MV.z,MV.a,MV.p,MV.d].map(v=>+v.toFixed(1)).join(',');if(h!==_hash&&!MV.goal){_hash=h;try{history.replaceState(null,'',h)}catch{}}}
function mvReadHash(){const v=location.hash.slice(1).split(',').map(Number);if(v.length===5&&v.every(Number.isFinite))[MV.x,MV.z,MV.a,MV.p,MV.d]=v}
mvBoot();
