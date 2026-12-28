'use strict';
// ───────── 地圖檢視器：只建世界，不載車流、停放車輛與玩家車 ─────────
// 不含 start.js、不呼叫 boot()；建構順序與 main.js 的 boot() 相同，略過車輛相關步驟。
const MV={x:983,y:0,z:691,a:-35,p:32,d:420,tod:11,bird:null,goal:null,trees:new Set()};
const MVLIM={p0:4,p1:89.5,d0:8,d1:6000};
// 單檔版的 asset() 讀完就移除內嵌資料；廣告貼圖會被讀兩次（lm_corner、lm_ximen），這裡快取起來
const _asset=asset,_texC=new Map();asset=(n,t)=>{if(!n.startsWith('tex/'))return _asset(n,t);let q=_texC.get(n);if(!q)_texC.set(n,q=_asset(n,t));return q};
// 檢視器不放會動的起降客機（lmAirport 依名稱呼叫 apFly，換成空函式即可；停機坪的靜止飛機保留）
apFly=()=>{};
const FWD=()=>[Math.sin(MV.a*PI/180),-Math.cos(MV.a*PI/180)];

async function mvBoot(){const st=$('#st'),say=async s=>{st.textContent=s;await new Promise(r=>setTimeout(r,30))};
  try{if(!document.createElement('canvas').getContext('webgl2'))throw new Error('這個瀏覽器不支援 WebGL2，請改用新版 Chrome、Edge 或 Firefox 並開啟硬體加速。');
    await say('初始化繪圖');initGfx();await say('攤開地圖');const cv=await loadMap(()=>{});
    await Promise.race([Promise.all(['700 40px "Noto Sans TC"','40px "WD XL Lubrifont TC"'].map(f=>document.fonts.load(f,'台北路牌'))).catch(()=>{}),new Promise(r=>setTimeout(r,3000))]);
    await say('掛招牌');await buildTextures(()=>{});setTimeOfDay(MV.tod,0,1);updateSky(true);
    await say('鋪高架橋與山路');buildRibbons();await say('堆出山脈');buildTerrain(cv);await buildFar();
    await say('蓋地標');const k0=new Set(GL.scene.children);await buildLandmarks(0);
    // 捷運列車是地標裡唯一用 InstancedMesh＋lkMat 的物件：拿掉（軌道、車站、高架保留）
    const tr=GL.scene.children.filter(o=>!k0.has(o)&&o.isInstancedMesh&&o.material===lkMat());for(const o of tr)GL.scene.remove(o);MV.trains=tr.length;await say('畫雙黃線');buildRoads();await say('蓋房子');buildCity();buildWater();buildBridges();
    await say('鋪山路');buildMountain();await buildLandmarks(1);await say('裝路燈和號誌');buildProps();buildStreetFurniture();await buildFront();
    await say('種樹');const n0=INST.length;await buildTrees();MV.trees=new Set(INST.slice(n0));buildLightField();initFX();
    await say('量測天光');setTimeOfDay(MV.tod,0,1);buildHeightMaps();updateSky(true);stepShadowMap(true);
    await say('編譯著色器');mvUI();mvInput();mvReadHash();MV.y=GND.terr(MV.x,MV.z);
    mvFrame(performance.now());$('#ld').remove();window.READY=1}
  catch(e){console.error(e.stack||e);st.textContent='載入失敗：'+(e.message||e);window.FAIL=String(e.stack||e)}}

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
function mvFrame(now){requestAnimationFrame(mvFrame);const dt=clamp((now-_mvT)/1000||.016,.001,.1);_mvT=now;
  mvKeys(dt);mvPlace(dt);const cam=GL.cam,P=cam.position;
  U.uTime.value+=dt;setTimeOfDay(MV.tod,0,1);updateSky();stepShadowMap();
  // 樹的淡出在著色器裡依相機距離計算，必須用相機位置填；路燈等道具用視線焦點
  const F={x:MV.x,y:MV.y,z:MV.z};for(const i of INST)i.fill(MV.trees.has(i)?P:F,INSTD.dirty);
  MODF.fill(P,INSTD.dirty);INSTD.dirty=false;WD.forest.fill(P);
  WD.lodT();const R=Math.max(Q.det*2.6,MV.d*3);for(const l of WD.lod)l.m.visible=Math.hypot(l.x-MV.x,l.z-MV.z)<l.r+R;
  stepLightField(P.x,P.z);LMK.step?.(dt,P);FX.step(dt);FX.flushGlow();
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
  addEventListener('keydown',e=>{if(e.target.tagName==='SELECT'||e.ctrlKey||e.metaKey||e.altKey)return;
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

// ── 介面
function mvUI(){const sel=$('#spot');for(const s of[...SPOTS].sort((a,b)=>a.n.localeCompare(b.n,'zh-Hant'))){const o=el('option');o.value=s.id;o.textContent=s.n;sel.append(o)}
  sel.onchange=()=>{const s=SPOTS.find(q=>q.id===sel.value);if(!s)return;MV.goal=null;MV.x=s.x;MV.z=s.z;MV.y=GND.terr(s.x,s.z);MV.d=clamp(s.r*3,200,600);if(!MV.bird)MV.p=28;sel.value='';sel.blur()};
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
