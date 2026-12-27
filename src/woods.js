// ───────── 山林：近、中、遠三種畫法共用同一批樹 ─────────
//  0–64m     3D 樹（與替身圖同一模型、同一角度、同一顏色）
//  50m–1.45km 替身圖：12 方位 × 2 俯角，混合最近兩個方位（做法參考 Croteam《Serious Sam 4》GDC 2019）
//  更遠       同一批樹俯拍成的地形貼圖
// 不跳變的三個原則：
//  1. 每棵樹的位置、角度、樹種、顏色只由世界座標決定，遠近都是同一棵
//  2. 距離拉遠時依固定名次讓樹連續縮掉，留下的連續變大補足面積
//     （Cook 等人 2007, Stochastic Simplification of Aggregate Detail）
//  3. 3D 樹與替身圖重疊換手：替身圖先完整補上，3D 樹才退場，任何時刻都有一層是實心的
const WOOD={ub:{value:new T.Vector2(.2,.1)}, /* 透光、散射補光 */
  uk:{value:new T.Vector4(.10,.9,.46,1.2)}, /* 樹冠自陰影下限、葉片對比、亮度、環境光 */
  GR:5.4,CH:16,D0:150,P:1.2,...(SET.q==='low'?{R0:480,R1:700}:{R0:1050,R1:1450}),N0:50,N1:64,AZ:12,EL:[.12,.72],sink:[2.7,0,2.5,2.6],max:SET.q==='low'?26000:56000};
// 近遠淡化：f=[進場起,進場迄,退場起,退場迄]（公尺，水平距離）
// 淡化遮罩固定在樹身上（約 0.4m 的葉簇），不用螢幕網點：鏡頭移動不閃爍，也不會被色散後製染色
const LEAFN=p=>`clamp((texture2D(uNoise,${p}).b-.5)*1.7+.5,.004,.996)`;
const fadeOf=f=>{if(f&&f.length===4){f=[...f];f[1]=f[0]+(f[1]-f[0])/2;f[2]=f[3]-(f[3]-f[2])/2}return f?{vp:'varying vec2 vFd;varying vec3 vFp;',vb:`{vFp=position;float fd=distance(instanceMatrix[3].xz,cameraPosition.xz);vFd=vec2(${f[1]>0?`clamp((fd-${f[0].toFixed(1)})/${(f[1]-f[0]).toFixed(1)},0.,1.)`:'1.'},${f[3]?`clamp((fd-${f[2].toFixed(1)})/${(f[3]-f[2]).toFixed(1)},0.,1.)`:'0.'});}`,fp:'varying vec2 vFd;varying vec3 vFp;',map:`if(vFd.x<1.||vFd.y>0.){float ig=${LEAFN('(vFp.xy+vFp.zx*.73)*.0098')};if(ig>=vFd.x||ig<vFd.y)discard;}`}:{vp:'',vb:'',fp:'',map:''}};
// 大範圍林相色差：替身圖與地形貼圖共用
const WD_TINT=`vec3 wdTint(vec2 p){float a=texture2D(uNoise,p*.0016).r,b=texture2D(uNoise,p*.0061+.37).g;float t=smoothstep(.30,.72,a*.6+b*.4);return mix(vec3(.74,.88,.88),vec3(1.04,1.03,.90),t)*mix(.86,1.08,b);}`;
// 樹冠內部遮蔽（頂點）：3D 樹與替身圖用同一組數值
function leafAO(g,W,H){const p=g.attributes.position,a=new Float32Array(p.count);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.hypot(x/W,(y/H-.56)*2.1,z/W);a[i]=lerp(.36,1,sstep(.42,1.02,r))*lerp(.66,1.10,sstep(.30,.95,y/H))}g.setAttribute('aAo',new T.BufferAttribute(a,1))}
const LEAF_COL='float lg=dot(lt.rgb,vec3(.3,.6,.1));lt.rgb=mix(lt.rgb,vec3(lg)*vec3(1.25,1.65,.62),.12)*1.35;';
// 降飽和要在乘上樹色之後（與 leafMat 相同順序），否則替身圖的黃綠會比 3D 樹鮮豔
const DESAT='vec3 wdSat(vec3 c){return mix(vec3(dot(c,vec3(.3,.6,.1))),c,.76)*vec3(1.04,.93,1.02);}';
const treeTint=(h,h2,hu)=>{const e=.60+h2*.36;return[e*(.80+hu*.24),e*(.98+h*.1),e*(.74-hu*.16)]};
// ── 烘焙：G＝{camphor,luan,gum}、pal＝椰子
function bakeWoods(G,pal){const r=GL.r,SPK=['camphor',null,'luan','gum'],{AZ,EL}=WOOD,CW=SET.q==='low'?128:256,AW=CW*16,AH=CW*6;
  const dim=SPK.map(k=>{if(!k)return[4.4,12.6];const b=G[k].l0.boundingBox;return[Math.hypot(Math.max(-b.min.x,b.max.x),Math.max(-b.min.z,b.max.z))*.86+.1,b.max.y+.15]});WOOD.dim=dim;
  const mk=(w,h,o={})=>{const t=mkRT(w,h,{depthBuffer:true,type:T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,...o});t.texture.anisotropy=Math.min(4,GL.aniso||1);return t};
  const vs='attribute float aAo;attribute vec4 aC;varying vec2 u;varying vec3 n,c;varying float ao,hy;uniform float uB;void main(){u=uv;n=mat3(modelMatrix)*normal;c=aC.rgb;ao=uB<.5?aAo:1.;vec4 w=modelMatrix*vec4(position,1.);hy=w.y;gl_Position=projectionMatrix*viewMatrix*w;}';
  const fs=`varying vec2 u;varying vec3 n,c;varying float ao,hy;uniform sampler2D map;uniform float uB,uN;uniform vec3 uT;void main(){vec4 lt=uB>1.5?vec4(c,1.):uB>.5?vec4(.085,.075,.062,1.):texture2D(map,u);if(lt.a<.35)discard;
    if(uN>1.5){vec3 m=normalize(n);if(m.y<0.)m.y*=-.3;gl_FragColor=vec4(clamp(hy/14.,0.,1.),m.x*.5+.5,m.z*.5+.5,1.);return;}
    if(uN>.5){gl_FragColor=vec4(normalize(n)*.5+.5,1.);return;}
    if(uB<.5){${LEAF_COL}lt.rgb*=ao;}else if(uB<1.5)lt.rgb*=.6;gl_FragColor=vec4(sqrt(clamp(lt.rgb*uT,0.,1.)),1.);}`;
  const sm=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:vs,fragmentShader:fs,uniforms:{map:{value:TX.leaf},uB:{value:0},uN:{value:0},uT:{value:V3(1,1,1)}}}),mats=[];
  const sc=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,-80,80);
  const add=(k,x,y,z,s,sy,a,t,lod=0)=>{const mkm=(g,b)=>{const m=sm.clone();m.uniforms.map.value=TX.leaf;m.uniforms.uB.value=b;if(t)m.uniforms.uT.value.set(...t);mats.push(m);const q=new T.Mesh(g,m);q.position.set(x,y,z);q.scale.set(s,sy,s);q.rotation.y=a;q.frustumCulled=false;sc.add(q)};if(k===1)mkm(pal,2);else{mkm(G[SPK[k]]['b'+lod],1);mkm(G[SPK[k]]['l'+lod],0)}};
  const setN=n=>mats.forEach(m=>m.uniforms.uN.value=n),wipe=()=>{sc.clear();mats.forEach(m=>m.dispose());mats.length=0};
  const cc=r.getClearColor(new T.Color()).getHex(),ca=r.getClearAlpha();
  const at=mk(AW,AH),an=mk(AW,AH);for(const q of[at,an]){r.setRenderTarget(q);r.setClearColor(0,0);r.clear()}
  // 每格：影像縱軸＝y·cosE − 朝相機距離·sinE；四周留 2.5% 邊
  for(let k=0;k<4;k++){const[W,H]=dim[k];add(k,0,0,0,1,1,0,null,1);for(let e=0;e<2;e++)for(let a=0;a<AZ;a++){const i=k*AZ*2+e*AZ+a,x=i%16*CW,y=(i/16|0)*CW,el=EL[e],az=a/AZ*TAU,cs=Math.cos(el),sn=Math.sin(el),d=V3(Math.sin(az)*cs,sn,Math.cos(az)*cs);const lo=-W*sn,hi=H*cs+W*sn,m=(hi-lo)*.0256;
      cam.left=-W*1.0526;cam.right=W*1.0526;cam.bottom=lo-m;cam.top=hi+m;cam.updateProjectionMatrix();cam.up.set(0,1,0);cam.position.set(0,0,0);cam.lookAt(-d.x,-d.y,-d.z);cam.updateMatrixWorld();
      for(const[t,n]of[[at,0],[an,1]]){setN(n);t.viewport.set(x,y,CW,CW);t.scissor.set(x,y,CW,CW);t.scissorTest=true;r.setRenderTarget(t);r.render(sc,cam)}}wipe()}
  for(const q of[at,an]){q.scissorTest=false;q.viewport.set(0,0,AW,AH)}
  // 俯拍林冠：64m 可無縫拼接
  {const S=SET.q==='low'?512:1024,L=64,opt={wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping},A=mk(S,S,opt),B=mkRT(S,S,{depthBuffer:true,type:T.UnsignedByteType,...opt}),C=mk(S,S,{...opt,depthBuffer:false}),R=RNG(4711),n=12,g=L/n;
   for(let i=0;i<n;i++)for(let j=0;j<n;j++){const h=R(),h2=R(),hu=R(),k=h<.5?0:h<.76?3:2,s=.80+R()*.55,x=(i+R())*g,z=(j+R())*g,y=-WOOD.sink[k]*s,a=R()*TAU,t=treeTint(h,h2,hu);for(const ox of[-L,0,L])for(const oz of[-L,0,L]){const X=x+ox,Z=z+oz;if(X>-6&&X<L+6&&Z>-6&&Z<L+6)add(k,X,y,Z,s,s*(.85+hu*.4),a,t,1)}}
   cam.left=0;cam.right=L;cam.top=0;cam.bottom=-L;cam.position.set(0,0,0);cam.up.set(0,0,-1);cam.lookAt(0,-1,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();
   for(const[t,m]of[[A,0],[B,2]]){setN(m);r.setRenderTarget(t);r.setClearColor(m?0x008080:0x1c2a14,1);r.clear();r.render(sc,cam)}wipe();
   // 樹縫遮蔽：比周圍低多少
   const ao=fsm(`uniform sampler2D tB;void main(){vec4 b=texture(tB,uv0);float a=0.;for(int i=0;i<16;i++){float t=float(i)*2.39996,q=(1.+float(i))*.0034;a+=clamp((texture(tB,uv0+vec2(cos(t),sin(t))*q).r-b.r)*3.2,0.,1.);}o=vec4(b.rgb,clamp(1.15-a/16.*2.6,.16,1.));}`,{tB:{value:B.texture}});blit(ao,C);ao.dispose();B.dispose();TX.canC=A.texture;TX.canN=C.texture;for(const k of['tCanA','tCanB'])for(const u of WOOD.tu||[])u[k].value=k==='tCanA'?TX.canC:TX.canN}
  r.setClearColor(cc,ca);r.setRenderTarget(null);WOOD.at=at;WOOD.an=an;sm.dispose();
  const f=v=>v.toFixed(4);
  WOOD.mat=(nearFade,key)=>patch(new T.MeshStandardMaterial({roughness:.78,side:T.DoubleSide}),{key:'wd'+key,nosvf:1,u:{uWk:WOOD.uk,uWb:WOOD.ub,uIn:{value:new T.Vector2(nearFade[0],(nearFade[1]-nearFade[0])/2)},tI:{value:at.texture},tIN:{value:an.texture}},
   vp:`attribute vec4 aX,aP;attribute vec2 aR;varying vec3 vT;varying vec4 vL;flat varying vec4 vC0;flat varying vec4 vY;varying float vFi;uniform sampler2D uNoise;uniform vec2 uIn;${WD_TINT}`,
   vn:'objectNormal=vec3(0.,1.,0.);',
   vb:`{
    #ifdef USE_INSTANCING
     vec3 ip=instanceMatrix[3].xyz;vec2 sz=vec2(length(instanceMatrix[0].xyz),instanceMatrix[1].y);
    #else
     vec3 ip=aP.xyz;vec2 sz=vec2(aP.w,aP.w*aR.y);
    #endif
     int k=int(floor(aX.w));float yaw=fract(aX.w)*6.2831853;vec2 dm=k==0?vec2(${dim[0].map(f)}):k==1?vec2(${dim[1].map(f)}):k==2?vec2(${dim[2].map(f)}):vec2(${dim[3].map(f)});
     vec2 dh=cameraPosition.xz-ip.xz;float d=max(length(dh),.01),g=1.;
    #ifndef USE_INSTANCING
     // 隨機簡化：名次 aR.x 高的先縮掉，留下的放大補滿面積
     {float l=min(1.,pow(${f(WOOD.D0)}/d,${f(WOOD.P)})),w=clamp((l*1.15-aR.x)/.15,0.,1.);g=sqrt(w)*pow(l,-.38);g*=(1.-smoothstep(${f(WOOD.R0)},${f(WOOD.R1)},d));}
    #endif
     vFi=clamp((d-uIn.x)/uIn.y,0.,1.);
     vec2 q=dm*sz*vec2(g,g>1.?pow(g,.4):g);float el=clamp(atan(cameraPosition.y-ip.y-q.y*.5,d),0.,1.25),ce=cos(el),se=sin(el);vec3 h=vec3(dh.x/d,0.,dh.y/d),rt=vec3(h.z,0.,-h.x),up=vec3(-h.x*se,ce,-h.z*se);
     float lo=-q.x*se,hi=q.y*ce+q.x*se,md=q.y*.5*ce,vv=mix(lo,hi,uv.y*1.05-.025)-md;
     vec3 wo=rt*((uv.x*2.-1.)*q.x*1.05)+vec3(0.,q.y*.5,0.)+up*vv;
     wo.y-=max(g-1.,0.)*sz.y*(k==0?2.7:2.5)*.5;
     float az=(atan(dh.x,dh.y)-yaw)/6.2831853;az=fract(az)*${f(AZ)};float a0=floor(az),fe=clamp((el-${f(EL[0])})/${f(EL[1]-EL[0])},0.,1.);
     vC0=vec4(a0,mod(a0+1.,${f(AZ)}),az-a0,float(k));vY=vec4(cos(yaw),sin(yaw),fe,0.);vL=vec4(uv,(uv.x*2.-1.)*q.x,vv);vT=aX.rgb;
    #ifndef USE_INSTANCING
     vT*=wdTint(ip.xz);transformed=ip+wo;if(g<.02||vFi<=0.)transformed=vec3(0.,-1e5,0.);
    #else
     transformed=wo/vec3(sz.x,sz.y,sz.x);if(vFi<=0.)transformed=vec3(0.,-1e5,0.);
    #endif
    }`,
   fp:`uniform vec2 uWb;uniform vec4 uWk;uniform sampler2D tI,tIN;varying vec3 vT;varying vec4 vL;flat varying vec4 vC0;flat varying vec4 vY;varying float vFi;vec3 wdN;${DESAT}
    vec2 wdUv(float a,float e){float i=vC0.w*${f(AZ*2)}+e*${f(AZ)}+a;return(vec2(mod(i,16.),floor(i/16.+1e-3))+clamp(vL.xy,.006,.994))/vec2(16.,6.);}`,
   map:`{if(vFi<1.){float ig=${LEAFN('vL.zw*.0098+vT.xy')};if(ig>=vFi)discard;}vec2 cs=1./vec2(16.,6.),dx=dFdx(vL.xy)*cs,dy=dFdy(vL.xy)*cs;
     float b=smoothstep(.2,.8,vC0.z),e=smoothstep(.15,.85,vY.z);
     #define WDS(t,e) mix(textureGrad(t,wdUv(vC0.x,e),dx,dy),textureGrad(t,wdUv(vC0.y,e),dx,dy),b)
     vec4 t=e<=0.?WDS(tI,0.):e>=1.?WDS(tI,1.):mix(WDS(tI,0.),WDS(tI,1.),e);vec2 px=vec2(${AW}.,${AH}.);float ml=max(0.,.5*log2(max(dot(dx*px,dx*px),dot(dy*px,dy*px))));
     if(t.a*(1.+.20*ml)<.42)discard;t.rgb/=t.a;{vec4 c=textureGrad(tI,wdUv(vC0.x,e<.5?0.:1.),dx*9.+cs*.05*vec2(1.,0.),dy*9.+cs*.05*vec2(0.,1.));float q=dot(t.rgb,vec3(.3,.6,.1))/max(dot(c.rgb,vec3(.3,.6,.1))/max(c.a,.05),.02);t.rgb*=clamp(1.+(q-1.)*uWk.y,.45,1.7);}diffuseColor.rgb=t.rgb*t.rgb*vT*uWk.z;if(vC0.w!=1.)diffuseColor.rgb=wdSat(diffuseColor.rgb);
     vec4 n=e<.5?WDS(tIN,0.):WDS(tIN,1.);vec3 m=normalize(n.rgb/max(n.a,.01)*2.-1.);wdN=vec3(vY.x*m.x+vY.y*m.z,m.y,-vY.y*m.x+vY.x*m.z);}`,
   norm:'normal=normalize((viewMatrix*vec4(wdN,0.)).xyz);',
   lp:'{reflectedLight.indirectSpecular*=.18;reflectedLight.directSpecular*=.5;float ss=mix(uWk.x,1.,smoothstep(.05,.95,dot(wdN,uSun)));reflectedLight.directDiffuse*=ss;reflectedLight.indirectDiffuse*=uWk.w;vec3 sl=(viewMatrix*vec4(uSun,0.)).xyz;float bk=pow(max(dot(normalize(vViewPosition),-sl),0.),3.);reflectedLight.directDiffuse+=reflectedLight.directDiffuse*uWb.y+diffuseColor.rgb*uSunC*(.10+.9*bk)*uWb.x*ss*texture2D(uSvf,wUv(vWP)).r;}',out:'gl_FragColor.a=1.;'})}
// ── 撒樹：88m 區塊，內容只算一次並依名次排序；移動時只複製陣列
function woods(G,bark){const{GR,CH,D0,P,R1,N1,max}=WOOD,CS=GR*CH,C=WD.coverPx,W=WD.coverW,H=WD.coverH,map=new Map(),F=10;
  const g=new T.InstancedBufferGeometry(),pl=new T.PlaneGeometry(1,1);g.setIndex(pl.index);g.setAttribute('position',pl.attributes.position);g.setAttribute('normal',pl.attributes.normal);g.setAttribute('uv',pl.attributes.uv);
  const buf=new T.InstancedInterleavedBuffer(new Float32Array(max*F),F,1);buf.setUsage(T.DynamicDrawUsage);g.setAttribute('aP',new T.InterleavedBufferAttribute(buf,4,0));g.setAttribute('aX',new T.InterleavedBufferAttribute(buf,4,4));g.setAttribute('aR',new T.InterleavedBufferAttribute(buf,2,8));g.instanceCount=0;
  const m=new T.Mesh(g,WOOD.mat([WOOD.N0,N1],'f'));m.frustumCulled=false;m.receiveShadow=true;m.matrixAutoUpdate=false;m.userData.noH=1;GL.scene.add(m);WOOD.mesh=m;
  // 近處 3D 樹
  const fo=[0,0,WOOD.N0,N1],lm=leafMat({k:'w',f:fo}),bm=barkMat(fo),NM=420,near=['camphor',null,'luan','gum'].map(k=>k&&[[G[k].l1,lm,1],[G[k].b1,bm,0]].map(([q,mt,x])=>{q=q.clone();let xa=null;if(x){xa=new T.InstancedBufferAttribute(new Float32Array(NM*4),4);q.setAttribute('aX',xa)}const o=new T.InstancedMesh(q,mt,NM);o.count=0;o.castShadow=!!x;o.receiveShadow=true;o.frustumCulled=false;o.matrixAutoUpdate=false;o.userData.noH=1;GL.scene.add(o);return{o,xa}}));
  const NT=(p,s)=>{const a=wdNoise(p[0]*.0016,p[1]*.0016,0),b=wdNoise(p[0]*.0061+.37,p[1]*.0061+.37,1),t=sstep(.30,.72,a*.6+b*.4),k=lerp(.86,1.08,b);return[lerp(.74,1.04,t)*k,lerp(.88,1.03,t)*k,lerp(.88,.90,t)*k]};
  const gen=(ci,cj)=>{const L=[];for(let a=0;a<CH;a++)for(let b=0;b<CH;b++){const i=ci*CH+a,j=cj*CH+b,h=hash2(i,j),h2=hash2(j+31,i),x=(i+h)*GR,z=(j+h2)*GR,u=(x-M.b[0])/4|0,v=(z-M.b[1])/4|0;if(u<0||v<0||u>=W||v>=H)continue;const q=(v*W+u)*4;if(C[q+3]===0)continue;
      if(C[q+1]<110||C[q]>90){if(C[q+2]>90||C[q+1]>90&&C[q]>90)continue;const e=5;if(Math.abs(TERR0(x+e,z)-TERR0(x-e,z))+Math.abs(TERR0(x,z+e)-TERR0(x,z-e))<(TERR0(x,z)>14?2.6+h2*2.2:5.5))continue}
      const y=GND.terr(x,z);if(y<.3||OCC.hit(OCC.circ(x,z,2.2),y,y+9,'blrpasv',.1)||OCC.hit(OCC.circ(x,z,5.6),y,y+9,'b',.1))continue;
      const r1=hash2(i*3+7,j*5+1),r2=hash2(i*7+3,j*11+5),r3=hash2(i*13+1,j*3+9),k=r3<.5?0:r3<.76?3:2,s=.80+r2*.55,sy=.85+r1*.4;if(crownHit(x,z,y,CRX[k]*s,CRH[k]*s*sy))continue; /* 樹冠不伸進國道、快速道路、匝道 */L.push([hash2(i*5+11,j*7+2),x,y-WOOD.sink[k]*s*sy,z,s,sy,k,hash2(i+17,j*3+4)*.999,...treeTint(h,h2,r1)])}
    L.sort((a,b)=>a[0]-b[0]);const A=new Float32Array(L.length*F);L.forEach((t,n)=>A.set([t[1],t[2],t[3],t[4],t[8],t[9],t[10],t[6]+t[7],t[0],t[5]],n*F));return{A,n:L.length,x:(ci+.5)*CS,z:(cj+.5)*CS}};
  const RC=CS*.71,lam=d=>d<=D0?1:Math.pow(D0/d,P);let lx=1e9,lz=1e9,todo=[],dirty=0;
  const build=(cx,cz)=>{const A=buf.array;let n=0;const near_=[],V=[...map.values()];for(const c of V)c.d=Math.hypot(c.x-cx,c.z-cz);V.sort((a,b)=>a.d-b.d);/* 由近到遠：萬一超量只會少掉最遠的 */for(const c of V){const d=c.d,dn=Math.max(0,d-RC-26);if(dn>R1||!c.n)continue;let e=c.n;const l=lam(dn)*1.15;if(l<1){let a=0,b=c.n;while(a<b){const q=a+b>>1;c.A[q*F+8]<l?a=q+1:b=q}e=a}if(n+e>max)e=max-n;if(e<=0)continue;A.set(e===c.n?c.A:c.A.subarray(0,e*F),n*F);n+=e;if(d<RC+N1+26)near_.push(c)}
    g.instanceCount=n;WOOD.n=n;buf.clearUpdateRanges();buf.addUpdateRange(0,n*F);buf.needsUpdate=true;m.visible=n>0;
    const cnt=[0,0,0,0];for(const c of near_)for(let i=0;i<c.n;i++){const o=i*F,x=c.A[o],z=c.A[o+2];if((x-cx)**2+(z-cz)**2>(N1+10)**2)continue;const k=c.A[o+7]|0,q=cnt[k];if(q>=NM)continue;cnt[k]++;const y=(c.A[o+7]-k)*TAU,s=c.A[o+3],sy=s*c.A[o+9],cs=Math.cos(y)*s,sn=Math.sin(y)*s,tt=NT([x,z]);for(const p of near[k]){p.o.instanceMatrix.array.set([cs,0,-sn,0,0,sy,0,0,sn,0,cs,0,x,c.A[o+1],z,1],q*16);p.xa?.array.set([c.A[o+4]*tt[0],c.A[o+5]*tt[1],c.A[o+6]*tt[2],0],q*4)}}
    near.forEach((p,k)=>p&&p.forEach(q=>{q.o.count=cnt[k];q.o.visible=cnt[k]>0;q.o.instanceMatrix.needsUpdate=true;if(q.xa)q.xa.needsUpdate=true}));WOOD.nn=cnt};
  return{fill(c,f){const mv=Math.hypot(c.x-lx,c.z-lz);if(f||mv>8){lx=c.x;lz=c.z;dirty=1;const q=R1+RC+30,a0=Math.floor((lx-q)/CS),a1=Math.floor((lx+q)/CS),b0=Math.floor((lz-q)/CS),b1=Math.floor((lz+q)/CS);todo=[];for(let i=a0;i<=a1;i++)for(let j=b0;j<=b1;j++){const K=i*4096+j;if(map.has(K))continue;const d=Math.hypot((i+.5)*CS-lx,(j+.5)*CS-lz);if(d<q)todo.push([d,i,j,K])}todo.sort((a,b)=>b[0]-a[0]);for(const[K,v]of map)if(Math.hypot(v.x-lx,v.z-lz)>q+400)map.delete(K)}
    if(todo.length){const t=performance.now();while(todo.length&&(f||performance.now()-t<1.2)){const[,i,j,K]=todo.pop();map.set(K,gen(i,j));dirty=1}}
    if(dirty){dirty=0;build(lx,lz)}}}}
// 讀 uNoise 的 CPU 版，讓 3D 樹與替身圖林相色差一致
const wdNoise=(u,v,c)=>{const t=U.uNoise.value.image,S=t.width,x=(u-Math.floor(u))*S-.5,y=(v-Math.floor(v))*S-.5,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,q=(m,n)=>t.data[(((n%S+S)%S)*S+(m%S+S)%S)*4+c]/255;return lerp(lerp(q(i,j),q(i+1,j),a),lerp(q(i,j+1),q(i+1,j+1),a),b)};
