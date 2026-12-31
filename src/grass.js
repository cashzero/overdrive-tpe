// ───────── 近景草葉：鏡頭附近的草地長出立體的草 ─────────
// 適用範圍：地形的草地（cover 貼圖）、分隔島草皮（lawnMat）、地標草坪（ktMat 的 t(20)）。
//  1. 葉片位置只由世界座標決定，鏡頭移動時同一根草不會換位置
//  2. 遠近不跳變：每根草有固定名次，距離拉遠時依名次連續縮掉，留下的略為加寬；外圍再整體變矮，融入地面貼圖
//  3. 不穿出鋪面：鏡頭周圍 96 m 俯拍一張遮罩（路面、人行道、廣場、建物底），每根草各自查根部，
//     所以新增的地標、廣場不必另外登記；新草坪只要用 lawnMat 或 ktMat t(20) 就會自動長草
const GRASS={S:4,W:96,PX:768,N:({low:0,mid:4600,high:8800,ultra:13000})[SET.q]??8800,R:({mid:28,high:38,ultra:40})[SET.q]??38,
  // [離磚最近處的距離, 畫到第幾名]：比著色器在該距離保留的名次略多
  L:[[0,1],[5,.97],[11,.78],[17,.50],[24,.21]],m:[],fr:new T.Frustum(),mx:new T.Matrix4(),bx:new T.Box3()};
// 與地面著色器（buildTerrain 的 grs、wg）同一組式子：草色與草地邊界才會和腳下的地面一致，改一邊要改兩邊
const GRASS_VP=`attribute vec4 aB;attribute vec3 aT;varying vec3 vG;varying float vH;
uniform sampler2D uNoise,tCov,tG,tMk,tY;uniform vec4 uWorld,uGw;
float gKeep(float d){return mix(1.,.07,smoothstep(1.5,${GRASS.R.toFixed(1)}*.80,d));}
float gTerr(vec2 p){vec2 f=clamp((p-uGw.xy)/uGw.z,0.,uGw.w-1.001);ivec2 i=ivec2(f);f-=vec2(i);
  #define GH(a,b) texelFetch(tY,i+ivec2(a,b),0).r
  return f.x+f.y<1.?GH(0,0)+(GH(1,0)-GH(0,0))*f.x+(GH(0,1)-GH(0,0))*f.y:GH(1,1)+(GH(0,1)-GH(1,1))*(1.-f.x)+(GH(1,0)-GH(1,1))*(1.-f.y);}
#define GN(u) textureLod(uNoise,u,0.)
vec4 gCol(vec2 p,float y,float lawn,float ck){vec4 o=vec4(0.);float n1=GN(p*.011).r,n2=GN(p*.09).g;vec3 gr=textureLod(tG,p/3.,3.).rgb;float gl=dot(gr,vec3(.35,.45,.2));
  if(lawn>.5&&ck>.5){float k=ck-1.;vec3 c=vec3(floor(k/128.)/7.,mod(floor(k/8.),16.)/15.,mod(k,8.)/7.);return vec4(c*c*.35*(.35+2.1*gl),1.);}
  if(lawn>.5)return vec4(mix(vec3(.105,.185,.030),vec3(.16,.22,.045),GN(p*.02).g)*(.25+2.3*gl),1.);
  vec3 cv=textureLod(tCov,(p-uWorld.xy)*uWorld.zw,0.).rgb;float cS=min(cv.r,min(cv.g,cv.b)),cT=max(0.,min(cv.r,cv.g)-cS),cP=max(0.,min(cv.r,cv.b)-cS),r0=max(0.,cv.r-cS-cT-cP),wf=max(0.,cv.g-cS-cT);
  float wg=clamp(r0+(n2-.5)*r0*(1.-r0)*3.,0.,1.)*(1.-wf)*step(cS+cT+cP,.15);if(wg<.02)return vec4(0.);
  vec2 rA=mat2(.829,.559,-.559,.829)*p,rB=mat2(.423,-.906,.906,.423)*p;float n3=GN(rB*.041).r,f1=GN(rA*.213+y*.11).r*.62+n3*.38,f2=GN(rB*.77+y*.31).g*.72+GN(rA*1.93).r*.28,fc=smoothstep(.36,.64,f1*.55+f2*.45),dry=smoothstep(.50,.72,n1*.55+f1*.45);
  vec3 c=mix(mix(vec3(.082,.128,.034),vec3(.150,.190,.058),fc),vec3(.235,.215,.105),dry*.55)*(.40+gl*2.3)*mix(.82,1.14,n2);
  c=mix(c,mix(vec3(.085,.115,.040),vec3(.19,.195,.075),n1)*(.55+gl*1.5),smoothstep(8.,24.,y));
  return vec4(c,wg*(1.-.8*smoothstep(.66,.80,n2*.5+f2*.3+n1*.2)));}
float gH(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
`;
const GRASS_VB=`{vG=vec3(0.);vH=position.y;vec2 r=aB.xy-.5;float k=aT.z;if(k>3.5){r.x=-r.x;k-=4.;}if(k>1.5){r=-r;k-=2.;}if(k>.5)r=vec2(-r.y,r.x);
 vec2 p=aT.xy+(r+.5)*${GRASS.S.toFixed(1)};float ty=gTerr(p),y=abs(ty)<.06?-.035:ty,d=distance(vec3(p.x,y,p.y),cameraPosition),lw=0.;transformed=vec3(p.x,-1e4,p.y);
 float kp=gKeep(d);if(d<${GRASS.R.toFixed(1)}&&aB.z<kp){
  vec4 mk=texelFetch(tMk,ivec2((p-uGw.xy)*${(GRASS.PX/GRASS.W).toFixed(4)}),0);bool ok=mk.r<1.;
  if(mk.g>1.){ok=mk.b<mk.g+.03;lw=1.;y=ty+mk.g-10.;}
  if(lw<.5&&ty>8.){float e=2.,sx=gTerr(p+vec2(e,0.))-ty,sz=gTerr(p+vec2(0.,e))-ty;if(length(vec2(sx,sz))>.8)ok=false;}
  if(ok){vec4 g=gCol(p,y,lw,mk.a);float w=smoothstep(aB.z*.75,aB.z*.75+.2,g.a);
   if(w>.01){float h1=gH(p*7.3),h2=gH(p*3.1+5.),a=aB.w*6.2831853+k*1.7,t=position.y;vec2 s=vec2(cos(a),sin(a)),n=vec2(-s.y,s.x);
    // 名次快到淘汰線時先縮小，最後才消失
    float fd=clamp((kp-aB.z)/(kp*.28),0.,1.)*(1.-smoothstep(${(GRASS.R*.62).toFixed(1)},${GRASS.R.toFixed(1)},d))*w;
    float ht=mix(.060,.150,h1*.5+h2*.5)*mix(.70,1.35,smoothstep(.35,.70,GN(p*.23).b))*mix(1.,.8,lw)*fd;
    float wd=max(mix(.0045,.0085,h2),d*.00095)*(1.-t*.88);
    vec2 b=n*(.35+.95*h2)*ht*t*t;b+=vec2(.8,.6)*sin(uTime*1.7+p.x*.6+p.y*.45)*ht*.13*t*t;
    transformed=vec3(p.x+s.x*wd*position.x+b.x,y-.004+ht*t*(1.-.42*t*h2),p.y+s.y*wd*position.x+b.y);
    if(ht<.012)transformed=vec3(p.x,-1e4,p.y); // 太矮的葉片只剩次像素三角形，多重取樣內插會出界成黑白點
    vG=g.rgb*mix(.80,1.24,gH(p*11.7));vG=mix(vG,vG*vec3(1.30,1.08,.70),step(.90,h1)*.7);}}}
}`;
function buildGrass(){const G=GRASS,r=GL.r;if(!G.N)return;
  const n=G.W/M.g+1,ty=G.ty=new T.DataTexture(new Float32Array(n*n),n,n,T.RedFormat,T.FloatType);G.n=n;ty.needsUpdate=true;
  const near={minFilter:T.NearestFilter,magFilter:T.NearestFilter};G.rt=mkRT(G.PX,G.PX,near);
  const u={tCov:{value:WD.coverT},tG:{value:TX.grassD},tMk:{value:G.rt.texture},tY:{value:ty},uGw:G.uGw={value:new T.Vector4(0,0,M.g,n)}};
  const mt=patch(new T.MeshStandardMaterial({roughness:.92,side:T.DoubleSide}),{key:'grass',base:'vWP.y',u,vp:GRASS_VP,vb:GRASS_VB,vn:'{float a=aB.w*6.2831853+aT.z*1.7;objectNormal=normalize(vec3(-sin(a)*.30,1.,cos(a)*.30));}',
    fp:'varying vec3 vG;varying float vH;',map:'diffuseColor.rgb=max(vG,0.)*mix(.95,1.75,clamp(vH,0.,1.));',norm:'normal*=faceDirection;',lp:'reflectedLight.indirectSpecular*=.2;reflectedLight.directSpecular*=.5;'});
  // 葉片依名次排序；近處一根 3 個三角形，其餘 1 個
  const R=RNG(9173),B=[];for(let i=0;i<G.N;i++)B.push([R(),R(),(i+.5)/G.N,R()]);
  const mk=seg=>{const V=seg?[[-1,0],[1,0],[-1,.55],[1,.55],[0,1]]:[[-1,0],[1,0],[0,1]],F=seg?[0,1,2,2,1,3,2,3,4]:[0,1,2],P=new Float32Array(G.N*V.length*3),A=new Float32Array(G.N*V.length*4),I=new Uint32Array(G.N*F.length);
    B.forEach((b,i)=>{V.forEach((v,k)=>{const o=i*V.length+k;P[o*3]=v[0];P[o*3+1]=v[1];A.set(b,o*4)});F.forEach((f,k)=>I[i*F.length+k]=i*V.length+f)});return{p:new T.BufferAttribute(P,3),a:new T.BufferAttribute(A,4),i:new T.BufferAttribute(I,1),f:F.length}};
  const q=[mk(1),mk(0)],max=G.max=Math.ceil((G.R/G.S+2)**2*PI);
  G.m=G.L.map(([,k],i)=>{const s=q[i?1:0],g=new T.InstancedBufferGeometry();g.setAttribute('position',s.p);g.setAttribute('normal',s.p);g.setAttribute('aB',s.a);g.setIndex(s.i);g.setDrawRange(0,Math.ceil(G.N*k)*s.f);const t=new T.InstancedBufferAttribute(new Float32Array(max*3),3);t.setUsage(T.DynamicDrawUsage);g.setAttribute('aT',t);g.instanceCount=0;
    const m=new T.Mesh(g,mt);m.frustumCulled=false;m.receiveShadow=true;m.matrixAutoUpdate=false;m.userData.noH=1;m.userData.grass=1;GL.scene.add(m);return m});
  // 俯拍遮罩：存「高出地形多少＋10」，取最高。r 貼地的鋪面、g 草坪、b 4 m 內的所有東西、a 地標草坪的顏色
  const vs='varying vec3 w;varying float k,ck;KA void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;k=KV;ck=KC;gl_Position=projectionMatrix*viewMatrix*q;}',mm=(ka,kv,kc='0.')=>new T.ShaderMaterial({glslVersion:null,side:T.DoubleSide,depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquationAlpha:T.MaxEquation,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor,uniforms:{tY:u.tY,uGw:u.uGw},vertexShader:vs.replace('KA',ka).replace('KV',kv).replace('KC',kc),
    fragmentShader:`varying vec3 w;varying float k,ck;uniform sampler2D tY;uniform vec4 uGw;${GRASS_VP.match(/float gTerr[\s\S]*?\(1\.-f\.y\);\}/)[0]}\nvoid main(){float d=w.y-gTerr(w.xz);if(d<-2.6||d>4.)discard;/* 挖山的路段路面比原始地形低 1–2 m，也要擋草；隧道更深，不受影響 */float e=d+10.;gl_FragColor=k>.5?vec4(0.,e,0.,floor(ck+.5)):vec4(d<.35?e:0.,0.,e,0.);}`});
  G.mB=mm('','0.');G.mL=mm('','1.');G.mK=mm('attribute vec4 aU,aC;vec3 ckq(vec3 c){return floor(sqrt(clamp(c/.35,0.,1.))*vec3(7.,15.,7.)+.5);}','(aU.z>19.5&&aU.z<20.5?1.:0.)','1.+dot(ckq(aC.rgb),vec3(128.,8.,1.))');
  G.sc=new T.Scene();G.sc.matrixWorldAutoUpdate=false;G.has=new Map();G.k=-1;const h=G.W/2;G.cam=new T.OrthographicCamera(-h,h,-h,h,1,2000);G.cam.up.set(0,0,-1);G.cx=G.cz=1e9;G.cells=new Map()}
// 靜態網格的分身：共用幾何，只換材質；檢視器分批加入的圖層也會補上
function grassSync(){const G=GRASS;let n=0;
  GL.scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.matrixAutoUpdate||o.userData.noH||G.has.has(o)||o.material?.userData.terr||!o.geometry?.attributes.position||o.geometry.isInstancedBufferGeometry)return;const mt=o.material;if(!mt||mt.transparent||mt.isShaderMaterial)return;
    const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();
    const p=new T.Mesh(g,mt.userData.lawn?G.mL:mt===_ktm&&g.attributes.aU?G.mK:G.mB);p.matrixAutoUpdate=false;o.updateWorldMatrix(true,false);p.matrix.copy(o.matrixWorld);p.matrixWorld.copy(o.matrixWorld);G.has.set(o,p);G.sc.add(p);n++});return n}
function grassMask(x,z){const G=GRASS,r=GL.r,g=M.g,A=G.ty.image.data,x0=x-G.W/2,z0=z-G.W/2;G.cx=x;G.cz=z;for(let j=0;j<G.n;j++)for(let i=0;i<G.n;i++)A[j*G.n+i]=GND.terr(x0+i*g,z0+j*g);G.ty.needsUpdate=true;G.uGw.value.x=x0;G.uGw.value.y=z0;
  const c=G.cam;c.position.set(x,1500,z);c.lookAt(x,0,z);c.updateMatrixWorld();
  const o=r.getRenderTarget(),cc=r.getClearColor(new T.Color()),ca=r.getClearAlpha(),ac=r.autoClear;r.autoClear=false;r.setRenderTarget(G.rt);r.setClearColor(0,0);r.clear();r.render(G.sc,c);r.autoClear=ac;r.setClearColor(cc,ca);r.setRenderTarget(o)}
// 這塊 4 m 方格附近有沒有草：地形看 cover 貼圖，草坪看登記的網格
function grassCell(i,j){const G=GRASS,K=i*65536+j;let v=G.cells.get(K);if(v===undefined){const C=WD.coverPx,W=WD.coverW,H=WD.coverH,u=((i+.5)*G.S-M.b[0])/4|0,w=((j+.5)*G.S-M.b[1])/4|0;v=0;for(let b=-1;b<2&&!v;b++)for(let a=-1;a<2;a++){const x=u+a,y=w+b;if(x<0||y<0||x>=W||y>=H)continue;const k=(y*W+x)*4;if(C[k]-Math.min(C[k],Math.max(C[k+1],C[k+2]))>25){v=1;break}}
    if(!v&&lawnNear((i+.5)*G.S,(j+.5)*G.S))v=1;if(G.cells.size>40000)G.cells.clear();G.cells.set(K,v)}return v}
function lawnNear(x,z){const H=GRASS.lh??=new Hash(16);return!!H.at(x,z)}
// 草坪三角形登記到格子（只有草坪網格，數量少）
function grassLawns(){const G=GRASS,H=G.lh??=new Hash(16);for(const[o,p]of G.has){if(p.userData.done||p.material===G.mB)continue;p.userData.done=1;const P=o.geometry.attributes.position,U_=p.material===G.mK?o.geometry.attributes.aU:null,I=o.geometry.index,n=I?I.count:P.count,v=V3(),e=o.matrixWorld;if(!P.array)continue;
    for(let i=0;i<n;i+=3){const t=[0,1,2].map(k=>I?I.getX(i+k):i+k);if(U_&&Math.abs(U_.getZ(t[0])-20)>.4)continue;let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const k of t){v.fromBufferAttribute(P,k).applyMatrix4(e);a=Math.min(a,v.x);c=Math.max(c,v.x);b=Math.min(b,v.z);d=Math.max(d,v.z)}H.add(a-3,b-3,c+3,d+3,1)}}G.cells.clear()}
function stepGrass(cam){const G=GRASS;if(!G.N||!WD.terr)return;if(!G.m.length)buildGrass();const c=cam.position,gy=GND.terr(c.x,c.z);
  // 鏡頭高過草的範圍就不必算
  if(c.y-gy>G.R+6&&c.y>G.R+6){for(const m of G.m)m.geometry.instanceCount=0;return}
  const now=performance.now();let re=false;if(GL.scene.children.length!==G.k&&now-(G.t||0)>1500){G.t=now;G.k=GL.scene.children.length;if(grassSync()){re=true;grassLawns()}}
  const mx=Math.round(c.x/M.g)*M.g,mz=Math.round(c.z/M.g)*M.g;
  cam.updateMatrixWorld();G.fr.setFromProjectionMatrix(G.mx.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  const S=G.S,R=G.R,cnt=G.L.map(()=>0),i0=Math.floor((c.x-R)/S),i1=Math.floor((c.x+R)/S),j0=Math.floor((c.z-R)/S),j1=Math.floor((c.z+R)/S);
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const x=i*S,z=j*S,dx=Math.max(x-c.x,0,c.x-x-S),dz=Math.max(z-c.z,0,c.z-z-S),h=dx*dx+dz*dz;if(h>R*R||!grassCell(i,j))continue;const y=GND.terr(x+S/2,z+S/2),dy=Math.max(c.y-y-3,0),d=Math.sqrt(h+dy*dy);if(d>R)continue;
    G.bx.min.set(x-.2,y-2.5,z-.2);G.bx.max.set(x+S+.2,y+4.2,z+S+.2);if(!G.fr.intersectsBox(G.bx))continue;let k=G.L.length-1;while(k&&d<G.L[k][0])k--;const n=cnt[k];if(n>=G.max)continue;cnt[k]++;G.m[k].geometry.attributes.aT.array.set([x,z,hash2(i,j)*8|0],n*3)}
  let tot=0;G.m.forEach((m,k)=>{const g=m.geometry,a=g.attributes.aT;g.instanceCount=cnt[k];tot+=cnt[k];if(cnt[k]){a.clearUpdateRanges();a.addUpdateRange(0,cnt[k]*3);a.needsUpdate=true}});G.cnt=cnt;
  if(tot&&(re||Math.abs(c.x-G.cx)>6||Math.abs(c.z-G.cz)>6))grassMask(mx,mz)}
