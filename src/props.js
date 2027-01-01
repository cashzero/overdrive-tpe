// ───────── 道具：樹木、路燈、號誌、招牌、機車、光場 ─────────
// 依格子分桶的 instancing；相機移動超過門檻才重填
class Inst{
  constructor(geo,mat,data,o={}){ // data: [{x,y,z,a,s,sy,e:[..extra]}]
    this.o=o;this.R=o.dist||150;this.R0=o.near||0;this.ex=o.extra||0;this.cell=o.cell||32;const B=this.B=new Map();for(const d of data){const k=(d.x/this.cell+4096|0)*8192+(d.z/this.cell+8192|0);let l=B.get(k);if(!l)B.set(k,l=[]);l.push(d);d.k??=1}
    this.max=Math.min(o.max||2000,Math.max(1,data.length));geo=geo.clone?geo:geo;if(this.ex){geo=geo.clone();this.xa=new T.InstancedBufferAttribute(new Float32Array(this.max*4),4);geo.setAttribute('aX',this.xa)}
    const m=this.m=new T.InstancedMesh(geo,mat,this.max);m.count=0;m.castShadow=!!o.cast;m.receiveShadow=true;m.frustumCulled=false;m.matrixAutoUpdate=false;if(o.noH)m.userData.noH=1;m.userData.inst=this;GL.scene.add(m);this.lx=1e9;this.lz=1e9;this.n=data.length;INST.push(this)}
  fill(c,force){const mv=Math.min(this.R*.1,14);if(!force&&Math.hypot(c.x-this.lx,c.z-this.lz)<mv)return;this.lx=c.x;this.lz=c.z;const R=this.R+mv,R0=this.R0?this.R0:0,q=this.cell,A=this.m.instanceMatrix.array;let n=0;const x0=(c.x-R)/q+4096|0,x1=(c.x+R)/q+4096|0,z0=(c.z-R)/q+8192|0,z1=(c.z+R)/q+8192|0;
    if(this.o.sort)return this.fillS(c,R,R0,x0,x1,z0,z1);
    for(let i=x0;i<=x1&&n<this.max;i++)for(let j=z0;j<=z1;j++){const l=this.B.get(i*8192+j);if(!l)continue;for(const d of l){if(d.hide||n>=this.max)continue;const dx=d.x-c.x,dz=d.z-c.z,r=Math.hypot(dx,dz);if(r>R||r<R0)continue;const cs=Math.cos(d.a||0),sn=Math.sin(d.a||0),s=d.s||1,sy=d.sy||s,sz=d.sz||s,k=n*16;A[k]=cs*s;A[k+1]=0;A[k+2]=-sn*s;A[k+3]=0;A[k+4]=0;A[k+5]=sy;A[k+6]=0;A[k+7]=0;A[k+8]=sn*sz;A[k+9]=0;A[k+10]=cs*sz;A[k+11]=0;A[k+12]=d.x;A[k+13]=d.y||0;A[k+14]=d.z;A[k+15]=1;if(this.ex)this.xa.array.set(d.e,n*4);n++}}
    this.m.count=n;this.m.visible=n>0;this.m.instanceMatrix.needsUpdate=true;if(this.ex)this.xa.needsUpdate=true}
  // 由近到遠：超量時保留近的，也減少葉片重複著色
  fillS(c,R,R0,x0,x1,z0,z1){const L=this.L_??=[];L.length=0;for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){const l=this.B.get(i*8192+j);if(l)for(const d of l){if(d.hide)continue;const r=Math.hypot(d.x-c.x,d.z-c.z);if(r>R||r<R0)continue;d.r_=r;L.push(d)}}L.sort((a,b)=>a.r_-b.r_);const n=Math.min(L.length,this.max),A=this.m.instanceMatrix.array;for(let i=0;i<n;i++){const d=L[i],cs=Math.cos(d.a||0),sn=Math.sin(d.a||0),s=d.s||1,sz=d.sz||s,k=i*16;A[k]=cs*s;A[k+1]=0;A[k+2]=-sn*s;A[k+3]=0;A[k+4]=0;A[k+5]=d.sy||s;A[k+6]=0;A[k+7]=0;A[k+8]=sn*sz;A[k+9]=0;A[k+10]=cs*sz;A[k+11]=0;A[k+12]=d.x;A[k+13]=d.y||0;A[k+14]=d.z;A[k+15]=1;if(this.ex)this.xa.array.set(d.e,i*4)}
    this.m.count=n;this.m.visible=n>0;this.m.instanceMatrix.needsUpdate=true;if(this.ex)this.xa.needsUpdate=true}
}
const INST=[];const fillInst=(c,f)=>{let b=0;for(const i of INST){i.fill(c,f)}};
// ── 小型幾何工具
const PG={
  box(w,h,d,x=0,y=0,z=0,ry=0){const g=new T.BoxGeometry(w,h,d);if(ry)g.rotateY(ry);g.translate(x,y,z);return g},
  cyl(r0,r1,h,x=0,y=0,z=0,n=12,o){const g=new T.CylinderGeometry(r1,r0,h,n,1,!!o);g.translate(x,y+h/2,z);return g},
  tube(pts,r,n=8,seg=20){return new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V3(...p))),seg,r,n)},
  // 具真實壁厚與斜切鴨舌輪廓的圓弧遮陽／防雨罩（+Z 前伸，a=0 為正上方 +Y）
  visor(r,lTop,lBot,t=.012,seg=20,a0=-PI*.56,a1=PI*.56){
    const P=[],I=[],ro=r+t,ri=r;
    const zi=a=>lerp(lBot,lTop,Math.pow(Math.max(0,Math.cos(a)),.72));
    for(let i=0;i<=seg;i++){
      const a=lerp(a0,a1,i/seg),sa=Math.sin(a),ca=Math.cos(a),z=zi(a);
      P.push(sa*ro,ca*ro,0, sa*ro,ca*ro,z, sa*ri,ca*ri,z, sa*ri,ca*ri,0);
    }
    const q=(a,b,c,d)=>I.push(a,b,c,a,c,d);
    for(let i=0;i<seg;i++){
      const k=i*4,n=k+4;
      q(k,k+1,n+1,n);       // 外弧面
      q(k+1,k+2,n+2,n+1);   // 前端弧邊
      q(k+2,k+3,n+3,n+2);   // 內弧面
      q(k+3,k,n,n+3);       // 後端面
    }
    q(0,3,2,1);const e=seg*4;q(e,e+1,e+2,e+3); // 兩側端封口
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);
    const ng=g.toNonIndexed();ng.computeVertexNormals();return ng},
  // 四邊斜切防眩方形遮陽罩（用於行人號誌窗）
  boxVisor(w,h,dTop,dBot,t=.011){
    const hw=w/2,hh=h/2,iw=hw-t,ih=hh-t,P=[],I=[];
    const addQ=(a,b,c,d)=>{const k=P.length/3;P.push(...a,...b,...c,...d);I.push(k,k+2,k+1,k,k+3,k+2)};
    const slab=(ax,ay,az0,az1,bx,by,bz0,bz1,cx,cy,dx,dy)=>{
      addQ([ax,ay,az0],[bx,by,bz0],[bx,by,bz1],[ax,ay,az1]);
      addQ([dx,dy,az0],[cx,cy,bz0],[bx,by,bz0],[ax,ay,az0]);
      addQ([ax,ay,az1],[bx,by,bz1],[cx,cy,bz1],[dx,dy,az1]);
      addQ([dx,dy,az1],[cx,cy,bz1],[cx,cy,bz0],[dx,dy,az0]);
    };
    // 頂板、底板、左側斜板、右側斜板
    slab(-hw,hh,0,dTop, hw,hh,0,dTop, iw,ih, -iw,ih);
    slab(hw,-hh,0,dBot, -hw,-hh,0,dBot, -iw,-ih, iw,-ih);
    slab(-hw,-hh,0,dBot, -hw,hh,0,dTop, -iw,ih, -iw,-ih);
    slab(hw,hh,0,dTop, hw,-hh,0,dBot, iw,-ih, iw,ih);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g},
  // 微凸球冠透鏡（面向 +Z，uv 為 -1..1 正規化圓盤座標）
  lens(r,depth=.03,seg=22,rings=5){
    const P=[],N=[],UV=[],I=[];
    P.push(0,0,depth);N.push(0,0,1);UV.push(0,0);
    for(let j=1;j<=rings;j++){
      const f=j/rings,rr=r*f,z=depth*(1-f*f),dz=-2*depth*f/r,nl=Math.hypot(dz,1);
      for(let i=0;i<seg;i++){
        const a=i/seg*TAU,ca=Math.cos(a),sa=Math.sin(a);
        P.push(ca*rr,sa*rr,z);N.push(-dz*ca/nl,-dz*sa/nl,1/nl);UV.push(ca*f,sa*f);
      }
    }
    for(let i=0;i<seg;i++)I.push(0,1+i,1+(i+1)%seg);
    for(let j=1;j<rings;j++){const b0=1+(j-1)*seg,b1=1+j*seg;for(let i=0;i<seg;i++){const n=(i+1)%seg;I.push(b0+i,b1+i,b1+n,b0+i,b1+n,b0+n)}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setIndex(I);return g},
  merge(list){ // [geo,color,rough,emis]
    const gs=list.map(([g,c,r=.6,e=0])=>{g=g.index?g:T.mergeVertices(g);const n=g.attributes.position.count,k=new T.Color(c),a=new Float32Array(n*4);const o=new T.BufferGeometry();o.setAttribute('position',g.attributes.position);o.setAttribute('normal',nrm4(g.attributes.normal.array));for(let i=0;i<n;i++)a.set([k.r,k.g,k.b,r+(e?2*e:0)],i*4);o.setAttribute('aC',new T.BufferAttribute(a,4));o.setIndex([...g.index.array]);return o});return T.mergeGeometries(gs)},
  mergeUV(list){ // 同 merge，但保留每個零件的 uv 至 uv2q（無 uv 則補 0）
    const gs=list.map(([g,c,r=.6,e=0])=>{g=g.index?g:T.mergeVertices(g);const n=g.attributes.position.count,k=new T.Color(c),a=new Float32Array(n*4),uv=new Float32Array(n*2);if(g.attributes.uv)uv.set(g.attributes.uv.array);const o=new T.BufferGeometry();o.setAttribute('position',g.attributes.position);o.setAttribute('normal',nrm4(g.attributes.normal.array));for(let i=0;i<n;i++)a.set([k.r,k.g,k.b,r+(e?2*e:0)],i*4);o.setAttribute('aC',new T.BufferAttribute(a,4));o.setAttribute('uv2q',new T.BufferAttribute(uv,2));o.setIndex([...g.index.array]);return o});return T.mergeGeometries(gs)},
  // 共用高精細道路轉角凸面反射鏡（山路與市區巷口共用）：含法蘭基座、黃黑反光桿、雙抱箍萬向支架、穹頂橘殼、加強肋、厚壁鴨舌遮雨罩、橡膠壓條與光學廣角鏡面
  mirrorAsset(){
    if(PG._mir)return PG._mir;
    const OR='#e2540d',OR2='#c54407',ST='#8e969a',DK='#202327',BK='#141618',YL='#ebb014';
    const parts=[
      // 水泥基礎座、鍍鋅法蘭盤與地腳螺栓
      [PG.cyl(.118,.094,.065,0,-.01,0,18),'#8a877f',.9],
      [PG.cyl(.082,.082,.024,0,.055,0,18),ST,.42],
      ...[0,1,2,3].map(i=>[PG.cyl(.011,.011,.028,Math.cos(i*PI/2+PI/4)*.062,.072,Math.sin(i*PI/2+PI/4)*.062,6),'#62686b',.4]),
      // 主立柱（含地下預埋延伸與頂部圓弧防雨帽）
      [PG.cyl(.045,.045,3.12,0,-.30,0,18),OR,.42],
      [PG.cyl(.049,.042,.045,0,2.82,0,18),'#d6dad8',.45],
      // 下段黃黑相間高反光警示帶
      ...Array.from({length:6},(_,i)=>[PG.cyl(.049,.049,.145,0,.32+i*.15,0,18),i%2?BK:YL,i%2?.52:.34,i%2?0:1]),
      // 桿身中上段反光識別環
      [PG.cyl(.048,.048,.09,0,1.98,0,18),'#f2f4f0',.32,1],
      // 雙道不鏽鋼抱箍與鎖緊耳片
      ...[2.50,2.70].flatMap(y=>[
        [PG.cyl(.053,.053,.052,0,y,0,18),ST,.36],
        [PG.box(.026,.046,.085,0,y+.026,.056),ST,.38],
        [PG.cyl(.009,.009,.044,0,0,0,8).rotateZ(PI/2).translate(.022,y+.026,.074),'#596064',.4]
      ]),
      // 背面萬向傾角調整連桿＋鏡背圓形鋼製固定座（外露於穹頂背殼頂點，視覺結構清晰）
      [PG.box(.044,.25,.028,0,2.62,.082),ST,.38],
      [PG.cyl(.022,.022,.050,0,0,0,14).rotateX(PI/2).translate(0,2.62,.086),'#62696d',.4],
      [PG.cyl(.125,.138,.026,0,0,0,22).rotateX(PI/2).translate(0,2.62,.110),ST,.38],
      ...[0,1,2,3].map(i=>[PG.cyl(.009,.009,.016,0,0,0,6).rotateX(PI/2).translate(Math.cos(i*PI/2+PI/4)*.095,2.62+Math.sin(i*PI/2+PI/4)*.095,.100),'#4c5256',.4]),
      // 圓弧隆起玻璃纖維橘色穹頂背殼（從 z=0.125 平滑隆起收至鏡框 z=0.232）
      (()=>{const p=[[0,.0],[.12,.006],[.24,.024],[.36,.054],[.45,.084],[.495,.102],[.504,.108]].map(([r,z])=>new T.Vector2(r,z));
        const g=new T.LatheGeometry(p,44);g.rotateX(PI/2);g.translate(0,2.62,.124);return [g,OR,.38]})(),
      // 鏡背 8 道放射加強肋（沿穹頂弧面傾角順貼，由中心固定座延伸至外緣內側）
      ...[0,1,2,3,4,5,6,7].map(i=>{
        const a=i*PI/4,g=new T.BoxGeometry(.24,.022,.022);
        g.rotateY(-.28);g.translate(.26,0,.0);g.rotateZ(a);g.translate(0,2.62,.158);
        return[g,OR2,.42]
      }),
      // 厚實斜切鴨舌防雨罩（外橘內暗橘，帶實體厚度）
      [PG.visor(.502,.24,.035,.014,34,-PI*.58,PI*.58).translate(0,2.62,.215),OR,.40],
      // 外圈深炭黑橡膠防撞壓條與內側薄不鏽鋼鏡框環
      [new T.TorusGeometry(.486,.024,12,44).translate(0,2.62,.232),DK,.55],
      [new T.TorusGeometry(.464,.009,8,44).translate(0,2.62,.242),'#b8c0c4',.26]
    ];
    const body=PG.merge(parts);
    // 48 邊 × 10 環極致平滑凸面球冠鏡面
    const cap=PG.lens(.468,.112,48,10);cap.translate(0,2.62,.238);
    // 專屬光學廣角凸面鏡著色器：真實天光採樣＋柔和廣角景物地平線與路面層次＋太陽銳利高光
    const mat=patch(new T.MeshStandardMaterial({color:0xf2f6f8,metalness:.98,roughness:.028}),{
      key:'mirr2',nosvf:1,
      vp:'varying vec2 vMU;varying vec3 vMN;',
      vb:'vMU=uv;vMN=normal;',
      fp:'varying vec2 vMU;varying vec3 vMN;',
      lp:`{
        vec3 Nw=normalize((vec4(geometryNormal,0.)*viewMatrix).xyz);
        vec3 Vw=normalize(cameraPosition-vWP);
        vec3 Rw=reflect(-Vw,Nw);
        vec3 skyR=skyCol(vec3(Rw.x,max(Rw.y,.012),Rw.z));
        float az=atan(Rw.x,Rw.z);
        float hill=.04+.07*sin(az*2.7+vWP.x*.013)+.04*cos(az*5.3-vWP.z*.017)+.02*sin(az*9.1+vWP.x*.04);
        float veg=smoothstep(hill+.05,hill-.04,Rw.y);
        float road=smoothstep(-.06,-.24,Rw.y);
        float nz=texture2D(uNoise,vec2(az*.8+vWP.x*.01,Rw.y*2.2)).r;
        vec3 folC=mix(vec3(.07,.115,.052),vec3(.13,.155,.135),smoothstep(18.,2.,vWP.y))*(.75+.45*nz)*mix(1.,.22,uNight);
        vec3 rdC=vec3(.068,.073,.080)*(.85+.30*nz)*mix(1.,.24,uNight);
        vec3 envR=mix(skyR*.95,folC,veg*.84);
        envR=mix(envR,rdC,road*.86);
        float sunSpec=pow(max(dot(Rw,uSun),0.),320.)*3.0*smoothstep(.02,.18,uSun.y);
        float r2=dot(vMU,vMU),rim=smoothstep(1.01,.78,r2);
        float fres=mix(.82,1.,pow(1.-max(dot(Nw,Vw),0.),3.));
        reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,envR*fres+uSunC*sunSpec,.80)*mix(.58,1.,rim);
        reflectedLight.directSpecular*=mix(.6,1.,rim);
      }`,
      out:'gl_FragColor.a=1.;'
    });
    return PG._mir={body,cap,mat}}};
let _pm={};
// aC: rgb + (粗糙度 | 2+ 自發光類型)（信義計畫區路燈／號誌桿呈現深鐵灰現代質感）
function propMat(k='p',o={}){return _pm[k]??=patch(new T.MeshStandardMaterial({roughness:.6,side:o.side||T.FrontSide}),{key:'prop'+k,u:o.u,vp:'attribute vec4 aC;varying vec4 vC;'+(o.vp||''),vb:'vC=aC;'+(o.vb||''),fp:'varying vec4 vC;'+(o.fp||''),map:'float emk=floor(vC.a*.5);diffuseColor.rgb=vC.rgb;{float xy_=step(735.,vWP.x)*step(vWP.x,1310.)*step(170.,vWP.z)*step(vWP.z,612.)*step(emk,.5)*step(max(vC.r,max(vC.g,vC.b))-min(vC.r,min(vC.g,vC.b)),.06)*step(.22,vC.r)*step(vC.r,.62)*step(.35,vWP.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.085,.095),xy_*.82);}'+(o.map||''),rough:'roughnessFactor=mod(vC.a,2.);',emi:'metalnessFactor=roughnessFactor<.45&&emk<.5?.55:0.;'+(o.emi||'totalEmissiveRadiance+=vC.rgb*step(.5,emk)*uNight*9.;'),nosvf:o.nosvf})}
// ── 樹
function decTree(d){const by=s=>{const a=atob(s),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return u.buffer};const p=new Int16Array(by(d.p)),n=new Int8Array(by(d.n)),u=new Uint16Array(by(d.u)),ix=new Uint16Array(by(d.i));const c=p.length/3,P=new Float32Array(p.length),N=new Int8Array(c*4),Uv=new Float32Array(c*2);for(let i=0;i<p.length;i++)P[i]=p[i]/1000;for(let i=0;i<c;i++){N[i*4]=n[i*3];N[i*4+1]=n[i*3+1];N[i*4+2]=n[i*3+2];Uv[i*2]=u[i*2]/4096;Uv[i*2+1]=u[i*2+1]/4096}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,4,true));g.setAttribute('uv',new T.BufferAttribute(Uv,2));g.setIndex(new T.BufferAttribute(ix,1));g.computeBoundingBox();return g}
const leafMat=(o={})=>patch(new T.MeshStandardMaterial({roughness:.78,side:T.DoubleSide,alphaTest:.42,map:TX.leaf}),{key:'leaf'+(o.k||''),vp:'attribute vec4 aX;attribute float aAo;varying vec3 vT;'+fadeOf(o.f).vp,
  vb:`{vec3 ip=vec3(instanceMatrix[3]);float w=sin(uTime*1.3+ip.x*.3+position.y*.6)*.5+sin(uTime*2.7+ip.z*.4+position.x)*.3;float k=smoothstep(1.5,7.,position.y)*.07;transformed.x+=w*k;transformed.z+=w*k*.7;vT=aX.rgb*aAo;}`+fadeOf(o.f).vb,
  fp:'varying vec3 vT;'+fadeOf(o.f).fp,map:fadeOf(o.f).map+'vec4 lt=texture2D(map,vMapUv);lt.a=min(1.,lt.a*(1.+.35*max(0.,log2(max(length(dFdx(vMapUv)),length(dFdy(vMapUv)))*1024.))));float lg=dot(lt.rgb,vec3(.3,.6,.1));diffuseColor=vec4(mix(lt.rgb,vec3(lg)*vec3(1.25,1.65,.62),.12)*vT*1.35,lt.a);diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.76)*vec3(1.04,.93,1.02);',
  lp:`{reflectedLight.indirectSpecular*=.18;vec3 sl=(viewMatrix*vec4(uSun,0.)).xyz;float bk=pow(max(dot(normalize(vViewPosition),-sl),0.),3.);reflectedLight.directDiffuse+=reflectedLight.directDiffuse*.25+diffuseColor.rgb*uSunC*(.10+.9*bk)*.5*texture2D(uSvf,wUv(vWP)).r;}`,nosvf:1,norm:'normal*=faceDirection;',out:'gl_FragColor.a=1.;'});
// 大王椰子（仁愛路、敦化南路）：灰白鼓形樹幹、綠色葉鞘、立體羽狀葉。hi 為近景
function palmGeo(hi){const R=RNG(5);const P=[],N=[],C=[],I=[];const add=(p,n,c)=>{P.push(p[0],p[1],p[2]);N.push(n[0],n[1],n[2]);C.push(c[0],c[1],c[2],c[3]);return P.length/3-1};
  const mul=(c,k)=>[c[0]*k,c[1]*k,c[2]*k,c[3]];
  // 樹幹與葉鞘：[高, 半徑]；基部膨大、中段微鼓、上段收細
  const seg=hi?20:9,rg=hi?[[0,.44],[.12,.41],[.35,.345],[.8,.30],[1.6,.285],[2.8,.30],[4,.318],[5,.312],[6,.285],[7,.245],[7.9,.21],[8.6,.19]]:[[0,.42],[.5,.32],[1.6,.285],[4,.318],[6,.285],[8.6,.19]];
  const sh=hi?[[8.6,.205],[8.72,.225],[9.1,.20],[9.7,.16],[10.25,.115]]:[[8.6,.215],[9.7,.16],[10.25,.115]];
  const lathe=(A,col)=>{const b0=P.length/3;A.forEach(([y,r],k)=>{const q=A[Math.min(k+1,A.length-1)],p=A[Math.max(k-1,0)],sl=-(q[1]-p[1])/((q[0]-p[0])||1);for(let i=0;i<=seg;i++){const a=i/seg*TAU;add([Math.cos(a)*r,y,Math.sin(a)*r],[Math.cos(a),sl,Math.sin(a)],col(k/(A.length-1)))}});for(let r=0;r<A.length-1;r++)for(let i=0;i<seg;i++){const a=b0+r*(seg+1)+i,b=a+seg+1;I.push(a,b,a+1,a+1,b,b+1)}};
  lathe(rg,()=>[.40,.39,.355,.95]);lathe(sh,t=>[lerp(.105,.075,t),lerp(.185,.155,t),lerp(.045,.035,t),.50]);
  // 羽狀葉：黃金角螺旋排列，新葉直立、老葉下垂；小葉分上下兩層，斷面呈刷狀
  const NF=hi?17:14,NS=hi?16:8,NL=hi?44:11;
  for(let f=0;f<NF;f++){const u=f/(NF-1),az=f*2.39996+R()*.2,L=lerp(3.0,3.7,Math.min(1,u*1.6))*(.94+R()*.12),ca=Math.cos(az),sa=Math.sin(az);let el=lerp(1.36,-.12,Math.pow(u,.85))+(R()-.5)*.12,x=.07,y=10.05-.45*u;const bend=lerp(.085,.150,u)*16/NS,Q=[];
    for(let s=0;s<=NS;s++){Q.push([x,y,el]);x+=Math.cos(el)*L/NS;y+=Math.sin(el)*L/NS;el-=bend*(.35+1.25*s/NS)*(el<-1.2?.15:1)}
    const at=t=>{const q=clamp(t)*NS,i=Math.min(NS-1,q|0),k=q-i,A=Q[i],B=Q[i+1];return[lerp(A[0],B[0],k),lerp(A[1],B[1],k),lerp(A[2],B[2],k)]};
    const bx=-sa,bz=ca,tone=lerp(1.30,.84,Math.min(1,u*1.5))*(.93+R()*.14),old=u>.93?1:0;
    // 葉軸
    const rw=hi?[[1,0],[0,1],[-1,0]]:[[1,0],[-1,0]];let pr=null;for(let s=0;s<=NS;s++){const[X,Y,E]=Q[s],w=lerp(.040,.007,s/NS),nx=-Math.sin(E)*ca,ny=Math.cos(E),nz=-Math.sin(E)*sa;const row=rw.map(([a,b])=>add([X*ca+bx*w*a+nx*w*b*.8,Y+ny*w*b*.8,X*sa+bz*w*a+nz*w*b*.8],[nx+bx*a*.7,ny,nz+bz*a*.7],old?[.20,.16,.06,.62]:[.125,.19,.055,.6]));if(pr)for(let j=0;j<rw.length-1;j++)I.push(pr[j],row[j],pr[j+1],pr[j+1],row[j],row[j+1]);pr=row}
    // 小葉
    for(let i=0;i<NL;i++){const t=.10+.90*(i+.5)/NL,[X,Y,E]=at(t),tx=Math.cos(E)*ca,ty=Math.sin(E),tz=Math.cos(E)*sa,ux=-Math.sin(E)*ca,uy=Math.cos(E),uz=-Math.sin(E)*sa;
      const len=(hi?.86:.92)*Math.pow(Math.sin(PI*clamp(.16+.80*t)),.62)*(.90+R()*.2);
      for(const sd of[-1,1]){const lay=hi?((i+(sd>0?1:0))%3-1):(i%2?.75:-.55),fw=lerp(.50,1.05,t)+(R()-.5)*.14,pl=lay*.55+(R()-.5)*.22;let dx=bx*sd+tx*fw+ux*pl,dy=ty*fw+uy*pl,dz=bz*sd+tz*fw+uz*pl;const l=Math.hypot(dx,dy,dz);dx/=l;dy/=l;dz/=l;
        const w=(hi?.027:.095)*(.8+R()*.4),dr=(.30+.35*R())*len;let nx=ux-dx*(ux*dx+uy*dy+uz*dz),ny=uy-dy*(ux*dx+uy*dy+uz*dz),nz=uz-dz*(ux*dx+uy*dy+uz*dz);const wx=tx*w,wy=ty*w,wz=tz*w;
        const g=tone*(.80+R()*.42),c0=old?[.17*g,.15*g,.045*g,.64]:[.052*g,.098*g,.026*g,.62],c1=old?[.25*g,.19*g,.07*g,.66]:[.092*g,.150*g,.036*g,.60];const B=[X*ca,Y,X*sa],pt=(s,k)=>[B[0]+dx*len*s+wx*k,B[1]+dy*len*s-dr*s*s+wy*k,B[2]+dz*len*s+wz*k];
        const nn=[nx*.75+sd*bx*.18,ny*.75+.35,nz*.75+sd*bz*.18],n2=[nn[0]+dx*.4,nn[1],nn[2]+dz*.4];
        if(hi){const a=add(pt(0,-.5),nn,c0),b=add(pt(0,.5),nn,c0),c=add(pt(.42,-1),nn,mul(c0,1.12)),d=add(pt(.42,1),nn,mul(c0,1.12)),e=add(pt(1,0),n2,c1);I.push(a,b,c,c,b,d,c,d,e)}
        else{const a=add(pt(0,-1),nn,c0),b=add(pt(0,1),nn,c0),e=add(pt(1,.3),n2,c1);I.push(a,b,e)}}}}
  if(hi){ // 未展開的矛葉、葉鞘下的花序
    {const a=add([.05,10.1,0],[1,.2,0],[.12,.20,.05,.55]),b=add([-.03,10.1,.04],[-.5,.2,.8],[.12,.20,.05,.55]),c=add([-.03,10.1,-.04],[-.5,.2,-.8],[.12,.20,.05,.55]),d=add([.10,12.3,.06],[0,1,0],[.16,.25,.06,.55]);I.push(a,d,b,b,d,c,c,d,a)}
    for(const az of[.7,3.4]){for(let i=0;i<34;i++){const a=az+(R()-.5)*1.1,l=.35+R()*.55,X=.22,Y=8.52,w=.006,c=[.30,.27,.13,.75];const p1=[Math.cos(a)*(X+l*.55),Y+.05-R()*.1,Math.sin(a)*(X+l*.55)],p2=[Math.cos(a)*(X+l*.8),Y-l*.75,Math.sin(a)*(X+l*.8)],n=[Math.cos(a),.4,Math.sin(a)];const q=[[Math.cos(az)*X,Y,Math.sin(az)*X],p1,p2].map(p=>[add([p[0]-Math.sin(a)*w,p[1],p[2]+Math.cos(a)*w],n,c),add([p[0]+Math.sin(a)*w,p[1],p[2]-Math.cos(a)*w],n,c)]);for(let k=0;k<2;k++)I.push(q[k][0],q[k+1][0],q[k][1],q[k][1],q[k+1][0],q[k+1][1])}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}g.setAttribute('normal',nrm4(N));g.setAttribute('aC',new T.BufferAttribute(new Float32Array(C),4));g.setIndex(I);g.computeBoundingBox();g.computeBoundingSphere();return g}
const palmMat=(k,f)=>patch(new T.MeshStandardMaterial({roughness:.6,side:T.DoubleSide}),{key:'palm'+k,nosvf:1,vp:fadeOf(f).vp+'attribute vec4 aC;varying vec4 vC;varying vec3 vLP;varying vec2 vPh;',
  vb:fadeOf(f).vb+`vC=aC;vLP=position;vec3 ip=vec3(instanceMatrix[3]);vPh=fract(ip.xz*.173);{float w=sin(uTime*1.1+ip.x)*.6+sin(uTime*2.3+ip.z)*.4,r=length(position.xz);transformed.xz+=w*smoothstep(3.,12.,position.y)*.07;if(aC.a<.8)transformed.y+=(sin(uTime*1.9+ip.x+position.x*1.7)*.05+sin(uTime*3.7+position.z*2.6)*.02)*smoothstep(.6,3.6,r);}`,
  fp:fadeOf(f).fp+'varying vec4 vC;varying vec3 vLP;varying vec2 vPh;float pRg;',
  map:fadeOf(f).map+`diffuseColor.rgb=vC.rgb*(.88+.24*fract(vPh.x*7.+vPh.y*3.));pRg=0.;
   if(vC.a>.9){float w=vLP.z*vLP.z/max(1e-4,dot(vLP.xz,vLP.xz)),y=vLP.y;
     #define PT(k,o) mix(texture2D(uNoise,vec2(vLP.z,vLP.y*.5)*k+o+vPh),texture2D(uNoise,vec2(vLP.x,vLP.y*.5)*k+o+vPh),w)
     vec4 a=PT(.42,0.),b=PT(1.9,.37);float f=PT(5.2,.71).g;
     float ry=y*mix(4.6,7.4,smoothstep(1.,8.6,y))+(a.g-.5)*.5,ln=abs(fract(ry)-.5)*2.;pRg=smoothstep(.80,.97,ln)*mix(.14,.46,smoothstep(1.5,7.5,y))*(.55+.9*b.r);
     vec3 c=mix(vec3(.30,.285,.25),vec3(.50,.485,.445),smoothstep(.25,.75,a.r));c*=.74+.34*b.g+.18*f;
     c=mix(c,vec3(.56,.57,.51),smoothstep(.60,.74,b.r)*.55);c=mix(c,vec3(.17,.175,.12),smoothstep(.55,.80,a.b)*.55*smoothstep(6.,1.,y));
     c*=mix(.46,1.,smoothstep(0.,.75,y+a.g*.35-.1));c*=1.-.62*pRg;c*=1.-.30*smoothstep(.74,.86,PT(3.1,.13).r);diffuseColor.rgb=c;}
   else if(vC.a<.52&&vC.a>.48){float s=texture2D(uNoise,vec2(atan(vLP.z,abs(vLP.x))*.8+vPh.x,vLP.y*.12)).r;diffuseColor.rgb*=.78+.5*s;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.15,.075),smoothstep(8.78,8.62,vLP.y)*.8);}`,
  rough:'roughnessFactor=vC.a;',norm:'if(vC.a<.8&&vC.a>.52)normal*=1.;else normal=normalize(normal-(viewMatrix*vec4(0.,1.,0.,0.)).xyz*(dFdy(pRg)>0.?1.:-1.)*min(.35,abs(dFdy(pRg))*1.2)*step(.9,vC.a));',
  lp:`if(vC.a>.52&&vC.a<.8){reflectedLight.indirectSpecular*=.35;vec3 sl=(viewMatrix*vec4(uSun,0.)).xyz;float bk=pow(max(dot(normalize(vViewPosition),-sl),0.),2.);reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.15,1.1,.6)*uSunC*(.10+.75*bk)*.45;}`});
const barkMat=f=>patch(new T.MeshStandardMaterial({map:TX.bark,roughness:.95}),{key:'bark'+(f?f.join():''),vp:fadeOf(f).vp,vb:fadeOf(f).vb,fp:fadeOf(f).fp,map:fadeOf(f).map+'{vec3 bk=texture2D(map,vMapUv*vec2(1.,2.)).rgb;diffuseColor.rgb=mix(vec3(dot(bk,vec3(.33))),bk,.45)*vec3(.80,.80,.76);}'});
const TCB=3.1; // 樹冠底（未縮放）
// 樹冠範圍內有高架橋面
const underDeck=(x,z,r,H=14)=>{for(const q of[r,r*.5,0])for(let i=0;i<(q?12:1);i++){const a=i/12*TAU,h=GND.rib(x+Math.cos(a)*q,z+Math.sin(a)*q,H,0);if(h&&h.y>GND.terr(x,z)+1)return true}return false};
async function buildTrees(){
  const J=await asset('trees.json','json');const SP=[['camphor',.5],['palm',0],['luan',0],['gum',0]];const G={};for(const k of['camphor','luan','gum']){G[k]={};for(const l of['b0','b1','l0','l1'])G[k][l]=decTree(J[k][l]);const off=k==='camphor'?.5:0;for(const l of['l0','l1']){const u=G[k][l].attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,off+clamp(u.getX(i),0,1)*.5,1-u.getY(i))}G[k].h=G[k].l0.boundingBox.max.y;
    // 行道樹修剪：去掉低於 TCB（單位高）的葉片，人車都能從樹下通過
    for(const l of['l0','l1']){const g=G[k][l],p=g.attributes.position,ix=g.index.array,o=[];for(let i=0;i<ix.length;i+=6){const q=[...ix.subarray(i,i+6)];if(Math.min(...q.map(v=>p.getY(v)))>=TCB)o.push(...q)}(WD.trim??=[]).push([k+l,ix.length/6,o.length/6]);g.setIndex(o);let a=1e9,b=-1e9;for(const v of o){a=Math.min(a,p.getY(v));b=Math.max(b,p.getY(v))}g.boundingBox.min.y=a;g.boundingBox.max.y=b}
    // 球狀法線讓樹冠柔和
    for(const l of['l0','l1']){const g=G[k][l],p=g.attributes.position,n=g.attributes.normal.array,b=g.boundingBox;const cy=lerp(b.min.y,b.max.y,.42),cx=(b.min.x+b.max.x)/2,cz=(b.min.z+b.max.z)/2;for(let i=0;i<p.count;i++){let x=p.getX(i)-cx,y=(p.getY(i)-cy)*1.2+.6,z=p.getZ(i)-cz;const L=Math.hypot(x,y,z)||1;const m=[x/L*.8+n[i*4]/127*.2,y/L*.8+n[i*4+1]/127*.2,z/L*.8+n[i*4+2]/127*.2],q=Math.hypot(...m)||1;n[i*4]=m[0]/q*127;n[i*4+1]=m[1]/q*127;n[i*4+2]=m[2]/q*127}}}
  // 枝幹同步修剪：整枝都在樹冠底以下、或末梢下垂的側枝拿掉
  for(const k in G)for(const l of['b0','b1']){const g=G[k][l],p=g.attributes.position,ix=g.index.array,n=p.count,f=new Int32Array(n).map((_,i)=>i),fd=i=>{while(f[i]!==i)i=f[i]=f[f[i]];return i};const at=new Map();for(let i=0;i<n;i++){const q=(p.getX(i)*500|0)+','+(p.getY(i)*500|0)+','+(p.getZ(i)*500|0),j=at.get(q);j===undefined?at.set(q,i):f[fd(i)]=fd(j)}for(let i=0;i<ix.length;i+=3){f[fd(ix[i])]=fd(ix[i+1]);f[fd(ix[i+1])]=fd(ix[i+2])}
    const B=new Map();for(let i=0;i<n;i++){const r=fd(i);let b=B.get(r);if(!b)B.set(r,b={lo:1e9,hi:-1e9,r:0,R:0,n:0,out:-1e9});const y=p.getY(i),q=Math.hypot(p.getX(i),p.getZ(i));b.lo=Math.min(b.lo,y);b.hi=Math.max(b.hi,y);b.R=Math.max(b.R,q);b.r+=q;b.n++}for(let i=0;i<n;i++){const b=B.get(fd(i));if(Math.hypot(p.getX(i),p.getZ(i))>b.R*.8)b.out=Math.max(b.out,p.getY(i))}
    const o=[];for(let i=0;i<ix.length;i+=3){const b=B.get(fd(ix[i]));if(b.lo>.6&&(b.hi<TCB+.5||b.out<TCB+.35))continue;o.push(ix[i],ix[i+1],ix[i+2])}(WD.trim??=[]).push([k+l,B.size,ix.length/3,o.length/3]);g.setIndex(o)}
  const pal=palmGeo(0),palH=palmGeo(1);for(const k in G)for(const l of['l0','l1']){const b=G[k].l0.boundingBox;leafAO(G[k][l],Math.max(-b.min.x,b.max.x,-b.min.z,b.max.z)+.1,b.max.y+.2)}
  const L=[[],[],[],[]];const tr=M.trees,R=RNG(31);const PALT=[[1,1.05,.8],[1,1,1],[1.15,1.05,.7],[.95,1.1,.85]];
  for(let i=0;i<tr.length;i+=4){const k=tr[i+2],x=tr[i]/10,z=tr[i+1]/10;const s=(tr[i+3]/100)*(k===1?1:.92),v=.8+hash2(x*1.7+3,z*.9)*.4;/* 外形依樹的位置決定：地圖增減樹時，別處的樹不會跟著變 */if(k===3?underDeck(x,z,6.6*s):k!==1&&underDeck(x,z,3.4*s,10)||onLane(x,z,.35)||onLane(x+.4,z,.1)||onLane(x-.4,z,.1))continue;L[k].push({x,z,y:GND.berm(x,z),a:hash2(z*1.3,x*.7+11)*TAU,s,sy:Math.max(s*(.92+hash2(x*.6+29,z*1.9)*.18)*(k===1?1.22:1),k===1?0:.70),e:[PALT[k][0]*v,PALT[k][1]*v,PALT[k][2]*v,0]})}
  for(const[x,z,i,K]of WD.medTr||[]){const k=K??(hash2(i,2)<.6?0:3),v=.85+R()*.35,q=K===1?.95+R()*.3:.62+R()*.22;L[k].push({x,z,y:.15,a:R()*TAU,s:q,sy:Math.max(q*(1+R()*.15),.70),e:[PALT[k][0]*v,PALT[k][1]*v,PALT[k][2]*v,0]})}
  // 山道旁真樹
  for(const r of WD.rib)if(r.t==='M')for(let i=0;i<r.p.length-1;i++){if((i&15)===0&&SLICE.due())await SLICE.yield();const p=r.p[i],n=r.nr[i],R=RNG(((p[0]*10|0)*73856093^(p[2]*10|0)*19349663)>>>0);for(let q=0;q<3;q++)for(const sd of[-1,1]){if(R()<.35)continue;const o=sd*(r.w+3.2+R()*15),t=R();const q2=r.p[i+1];const x=lerp(p[0],q2[0],t)+n[0]*o,z=lerp(p[2],q2[2],t)+n[1]*o,y=GND.terr(x,z);if(y<.5||WD.open?.(x,z))continue;if(!treeOK(x,z,y-.2,0,1.3)||!treeOK(x,z,y-.2,3,1.3))continue;{const q=(((z-M.b[1])/4|0)*WD.coverW+((x-M.b[0])/4|0))*4;if(WD.coverPx[q]>90&&R()<.85)continue;if(WD.coverPx[q+2]>90)continue}if(GND.rib(x,z,y+30,40)||nearRib(x,z,5.6)||WD.mtj.some(J=>J.has(x,z,J.r.stub?10:7)||J.r.stub&&Math.hypot(J.r.p[0][0]-x,J.r.p[0][2]-z)<80&&ribNear(J.r,x,z).d<13))continue;const k=R()<.6?0:R()<.6?3:2,v=.62+R()*.35,s=.75+R()*.55;OCC.put(OCC.circ(x,z,.34*s),y-.2,y+3,'t');L[k].push({x,z,y:y-.2,a:R()*TAU,s,e:[v*.9,v,v*.75,0]})}}
  for(const q of M.drive||[])if(q[0]==='tree'){const k=q[4],v=.85+R()*.3,s=q[5]/100;OCC.put(OCC.circ(q[1],q[2],.3*s),q[3],q[3]+3,'t');L[k].push({x:q[1],z:q[2],y:q[3],a:R()*TAU,s,sy:Math.max(s*(.95+R()*.15),.7),e:[PALT[k][0]*v,PALT[k][1]*v,PALT[k][2]*v,0]})}
  // 遠近層都留重疊帶，用互補抖動淡化：精細→次級（d-7~d）→替身圖（D-12~D）；重疊寬度大於重填延遲
  for(const l of L)for(let i=l.length-1;i>=0;i--)if((M.nox||[]).some(q=>Math.hypot(q[0]-l[i].x,q[1]-l[i].z)<.8))l.splice(i,1);WD.trees=L;const d=Q.tree,D=Q.det*.58,f0=[0,0,d-7,d],f1=[d-7,d,D-12,D],lm0=leafMat({k:'0',f:f0}),lm1=leafMat({k:'1',f:f1}),bk0=barkMat(f0),bk1=barkMat(f1);
  ['camphor','luan','gum'].forEach((k,i)=>{const l=L[[0,2,3][i]],n1=Math.max(1,d-16);new Inst(G[k].b0,bk0,l,{dist:d,max:130,cast:1,sort:1});new Inst(G[k].l0,lm0,l,{dist:d,max:130,cast:1,extra:1,sort:1});new Inst(G[k].b1,bk1,l,{near:n1,dist:D,max:700});new Inst(G[k].l1,lm1,l,{near:n1,dist:D,max:520,cast:1,extra:1,sort:1})});
  const pd=Q.tree*1.35,PD=Q.det*1.5;new Inst(pal,palmMat('1',[pd-7,pd,PD-20,PD]),L[1],{near:pd-16,dist:PD,max:420,cast:1});new Inst(palH,palmMat('0',[0,0,pd-7,pd]),L[1],{dist:pd,max:70,cast:1,sort:1});
  // 替身圖：由上面同一批模型烘焙
  bakeWoods(G,pal);const pg=new T.PlaneGeometry(1,1),far=[[],[]];L.forEach((l,k)=>{for(const t of l)far[k===1?1:0].push({x:t.x,y:t.y,z:t.z,a:0,s:t.s,sy:t.sy,e:[t.e?.[0]||1,t.e?.[1]||1,t.e?.[2]||1,k+(((t.a||0)/TAU%1+1)%1)*.999]})});
  new Inst(pg,WOOD.mat([D-12,D],'t'),far[0],{near:D-28,dist:900,max:9000,cell:64,extra:1,noH:1});new Inst(pg,WOOD.mat([PD-20,PD],'p'),far[1],{near:PD-36,dist:900,max:3000,cell:64,extra:1,noH:1});
  WD.forest=woods(G)}
const nearRib=(x,z,r)=>{const l=[];GND.rb.near(x,z,r+4,l);for(const s of l){const dx=x-s.x,dz=z-s.z,t=clamp((dx*s.tx+dz*s.tz)/s.l),px=s.x+s.tx*s.l*t,pz=s.z+s.tz*s.l*t;if(Math.hypot(x-px,z-pz)<s.w+r)return true}return false};
// ── 路燈、號誌、招牌
const SIGT=40; // 號誌週期
const sigState=(node,ax)=>{const t=(U.uTime.value+node*7.3)%SIGT,h=SIGT/2,u=ax?(t+h)%SIGT:t;return u<h-4?2:u<h-1.5?1:0}; // 2 綠 1 黃 0 紅
// 依優先序登錄：路燈 → 號誌 → 站牌 → 樹 → 機車；撞到先登錄者就不放
const CRX=[6.55,0,4.7,5.2]/* 最外側葉片 */,CRN=[3.5,0,2.95,2.85],CRH=[10.8,0,10.2,12]; // 各樹種樹冠半徑（查核用）
// 補燈：主要道路離最近路燈超過 21 m 的路段，在人行道側補單臂燈
function fillLamps(){const G=new Map(),A=M.lamps,K=(x,z)=>(Math.floor(x/30))+','+Math.floor(z/30),add=(x,z)=>{const k=K(x,z);(G.get(k)||G.set(k,[]).get(k)).push([x,z])};for(let i=0;i<A.length;i+=4)add(A[i]/10,A[i+1]/10);
  const near=(x,z)=>{let d=1e9;const a=Math.floor(x/30),b=Math.floor(z/30);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const p of G.get((a+i)+','+(b+j))||[])d=Math.min(d,Math.hypot(p[0]-x,p[1]-z));return d};let n=0;
  for(const e of NAV.E){if(!'ABCDE'.includes(e.t)||e.L<24)continue;const wide=e.w>8.5;let k=e.i;for(let s=11;s<e.L-9;s+=6){const q=eAt(e,s);if(Math.abs(q[1])>1||!wide&&near(q[0],q[2])<21)continue;k++;for(const sd of wide?[1,-1]:[k%2?1:-1,k%2?-1:1]){let ok=0;if(wide&&near(q[0]+q[3]*(e.w-3)*sd,q[2]+q[4]*(e.w-3)*sd)<19)continue;for(const o of[.75,1.05,1.5,2.1]){const x=q[0]+q[3]*(e.w+o)*sd,z=q[2]+q[4]*(e.w+o)*sd;if(GND.walk(x,z)<.1||inMed(x,z)||onLane(x,z,.3)||(NAV.sh.at(x,z)||[]).some(s=>{const u=x-s.x,v=z-s.z,t=u*s.tx+v*s.tz;return s.e!==e&&t>-1&&t<s.l+1&&Math.abs(v*s.tx-u*s.tz)<s.w+.4&&"ABCD".includes(s.e.t)&&Math.abs(s.y)<1.2})||OCC.hit(OCC.circ(x,z,.24),.1,9.6,'blrp'))continue;const c=-q[3]*sd,d=-q[4]*sd;A.push(Math.round(x*10),Math.round(z*10),Math.round(Math.atan2(d,c)*1000),1);add(x,z);n++;ok=1;break}if(ok&&!wide)break}}}
  WD.lampAdd=n}
function clearStreet(){fillLamps();const keep=(A,n,f)=>{const o=[];for(let i=0;i<A.length;i+=n)if(f(A,i))for(let k=0;k<n;k++)o.push(A[i+k]);return o},st=WD.cull={};const cnt=(k,a,n)=>st[k]=(a-n);let a=M.lamps.length/4;
  const why=st.why={};M.lamps=keep(M.lamps,4,(A,i)=>{const x0=A[i]/10,z0=A[i+1]/10,k=A[i+3],t=A[i+2]/1000,c=Math.cos(t),s=Math.sin(t);for(const o of[0,1.5,-1.5,3,-3,5,-5,8,-8]){const x=x0-s*o,z=z0+c*o;if(o&&(onLane(x,z,.3)||(k===0)!==inMed(x,z)&&k===0))continue;const C=OCC.circ(x,z,.24);const w=OCC.hit(C,.1,9.6,'blrpt');if(w){if(!o)why[w.k]=(why[w.k]||0)+1;continue}const R=k===0?3.72:1.92,q=.18,arm=[[x-(k===0?c*R:0)-s*q,z-(k===0?s*R:0)+c*q],[x+c*R-s*q,z+s*R+c*q],[x+c*R+s*q,z+s*R-c*q],[x-(k===0?c*R:0)+s*q,z-(k===0?s*R:0)-c*q]];const w2=OCC.hit(arm,k===0?8.7:6,k===0?10.6:7.3,'blr');const lowR=(k===0?[-1,-.5,.5,1]:[.5,1]).some(f=>GND.rib(x+c*R*f,z+s*R*f,3,2.8)?.y>.3);if(lowR)continue;if(w2){if(!o)why['臂'+w2.k]=(why['臂'+w2.k]||0)+1;continue}OCC.put(C,0,k===0?10.3:7.3,'p');OCC.put(arm,k===0?7.9:5.1,k===0?10.6:7.3,'a');A[i]=x*10;A[i+1]=z*10;return true}return false});cnt('路燈',a,M.lamps.length/4);a=M.stops.length/3;
  M.stops=keep(M.stops,3,(A,i)=>{const q=OCC.rect(A[i]/10,A[i+1]/10,-A[i+2]/1000,-2.12,2.12,-.78,.78);if(OCC.hit(q,.1,2.7,'blrps')||laneHit(q,-.1))return false;OCC.put(q,0,2.7,'s');return true});cnt('站牌',a,M.stops.length/3)}
function clearGreen(){for(const s of WD.nose||[]){const c=(f,n)=>[s.x+s.fx*f+s.nx*n,s.z+s.fz*f+s.nz*n],w=s.m>3?2.6:.85;OCC.put([c(.3,-w),c(.3,w),c(-1.8,w),c(-1.8,-w)],0,2.4,'n')}const keep=(A,n,f)=>{const o=[];for(let i=0;i<A.length;i+=n)if(f(A,i))for(let k=0;k<n;k++)o.push(A[i+k]);return o},st=WD.cull;let a=M.trees.length/4;
  M.trees=keep(M.trees,4,(A,i)=>{const x=A[i]/10,z=A[i+1]/10;const w=GND.walk(x,z),md=inMed(x,z),q=NAV.nearest(x,z,0,e=>'ABCDE'.includes(e.t),40);for(const f of[1,.86,.72])for(const o of q?[0,1.4,-1.4,2.8,-2.8,4.2,-4.2,5.6,-5.6]:[0]){const X=x+(q?q.tx*o:0),Z=z+(q?q.tz*o:0),s=A[i+3]*f/100;if(o&&(inMed(X,Z)!==md||Math.abs(GND.walk(X,Z)-w)>.06))continue;const Y=GND.berm(X,Z);if(treeOK(X,Z,Y,A[i+2],s)){A[i]=X*10;A[i+1]=Z*10;A[i+3]=s*100;putTree(X,Z,Y,A[i+2],s);return true}}return false});st['樹']=a-M.trees.length/4;WD.medTr=(WD.medTr||[]).filter(t=>{const[x,z,i]=t,k=t[3]??(hash2(i,2)<.6?0:3),e=NAV.E.find(e=>e.i===i),q=NAV.nearest(x,z,0,g=>g===e,30);for(const o of q?[0,1.4,-1.4,2.8,-2.8,4.2,-4.2]:[0]){const X=x+(q?q.tx*o:0),Z=z+(q?q.tz*o:0);if(o&&!medPad(X,Z,.4))continue;if(treeOK(X,Z,0,k,.9)){t[0]=X;t[1]=Z;putTree(X,Z,0,k,.9);return true}}return false});a=M.scoot.length/3;
  // 信義計畫區核心人行徒步區（101／市政府／香堤／南山周邊）實景禁停路邊機車
  const inCore=PLACE.box([['市府路','松高路'],['松仁路','松高路'],['市府路','信義路'],['松仁路','信義路']],6);      // 信義商圈路邊不停機車
  M.scoot=keep(M.scoot,3,(A,i)=>{const sx=A[i]/10,sz=A[i+1]/10;if(inCore(sx,sz))return false;const q=OCC.rect(sx,sz,-A[i+2]/1000+PI/2,-.33,.33,-.92,.92);if(OCC.hit(q,.1,1.2,'blrpst',.01)||OCC.hit(q,.1,1.2,'m',.1))return false;OCC.put(q,0,1.2,'m');return true});st['機車']=a-M.scoot.length/3}
const putTree=(x,z,y,k,s)=>{OCC.put(OCC.circ(x,z,.34*s),y,y+3,'t');k===1?OCC.put(OCC.circ(x,z,1.5*s),y+8.4*s,y+10.8*s,'c'):OCC.put(OCC.circ(x,z,CRN[k]*s-.4),y+Math.max(2.6*s,2.1),y+CRH[k]*Math.max(s,.64),'c')};
// 點是否在山路車道上：急彎處同一點可能同時落在相鄰兩段內，必須逐段都看
const onMt=(x,z,y)=>{const l=GND.rb.at(x,z);if(l)for(const s of l){if(s.r.t!=='M')continue;const dx=x-s.x,dz=z-s.z,di=dx*s.ax+dz*s.az,dj=(x-s.X)*s.bx+(z-s.Z)*s.bz;if(di<-.02||dj>.02)continue;const h=s.y+(s.y1-s.y)*clamp(di/((di-dj)||1));if(h<y+5&&h>y-10&&Math.abs(dx*-s.tz+dz*s.tx)<s.w-1.2)return true}return false};
// 樹冠（半徑 R、頂高 h）是否伸進國道、快速道路、匝道的車道與護欄上方 6 m 內；隧道段不算
const crownHit=(x,z,y,R,h)=>{const l=[];GND.rb.near(x,z,R+12,l);for(const s of l){if(!XWY(s.r.t)||s.r.tn?.[s.i])continue;const dx=x-s.x,dz=z-s.z,t=clamp((dx*s.tx+dz*s.tz)/s.l),ry=s.y+(s.y1-s.y)*t;if(y+h<ry-1||y>ry+6)continue;if(Math.hypot(x-s.x-s.tx*s.l*t,z-s.z-s.tz*s.l*t)<s.w+R+.45)return true}return false};
// 樹冠不得伸進地標牆體（只比對實際輪廓與高度，不用範圍較大的佔用區）
const FPN=[];const crownFp=(x,z,y,R,h)=>{const B=LMK.fpb??=LMK.fp.map((P,i)=>{const q=LMK.fpy?.[i]||[0,30];return[Math.min(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[0])),Math.max(...P.map(p=>p[1])),q[0],q[1],P]});if(!LMK.fpg){LMK.fpg=new Hash(24);for(const b of B)LMK.fpg.add(b[0],b[1],b[2],b[3],b)}for(const b of LMK.fpg.near(x,z,R,FPN)){if(x<b[0]-R||x>b[2]+R||z<b[1]-R||z>b[3]+R||y+h*.35>b[5]||y+h<b[4])continue;const P=b[6];let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],d=P[j];if((a[1]>z)!==(d[1]>z)&&x<(d[0]-a[0])*(z-a[1])/(d[1]-a[1])+a[0])c=!c;const u=d[0]-a[0],v=d[1]-a[1],t=clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v||1));if(Math.hypot(x-a[0]-u*t,z-a[1]-v*t)<R)return true}if(c)return true}return false};
const _tw=[],trunkWall=(x,z,y,m=.5)=>{WD.walls.near(x,z,1.2,_tw);return _tw.some(w=>{if(w.y1<y+.9||w.y0>y+3)return false;const dx=w.X-w.x,dz=w.Z-w.z,t=clamp(((x-w.x)*dx+(z-w.z)*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(w.x+dx*t-x,w.z+dz*t-z)<m})};
const treeOK=(x,z,y,k,s)=>{if(trunkWall(x,z,y,.3+.22*s))return false;if(k!==1&&crownHit(x,z,y,CRX[k]*s,CRH[k]*s)||k===1&&crownHit(x,z,y,2.6*s,11*s))return false;if(onLane(x,z,.3*s-.1)||OCC.hit(OCC.circ(x,z,.36*s),y,y+3,'blrpstmn'))return false;if(k!==1&&crownFp(x,z,y,CRN[k]*s*.62,CRH[k]*s))return false;if(k!==1){const q=CRN[k]*s+.05;for(let i=0;i<16;i++){if(onMt(x+Math.cos(i*.3927)*q,z+Math.sin(i*.3927)*q,y))return false}}if(k!==1&&OCC.hit(OCC.circ(x,z,CRN[k]*s-.42),y+Math.max(2.5*s,2),y+CRH[k]*Math.max(s,.64),'pasv',0))return false;if(k===1)return!OCC.hit(OCC.circ(x,z,1.6*s),y+7.6*s,y+11*s,'blra',.02)&&!OCC.hit(OCC.circ(x,z,3.0*s),y+7*s,y+11*s,'pa',.02);return!OCC.hit(OCC.circ(x,z,(CRN[k]||2.4)*s),y+.6,y+CRH[k]*s,'bl',.3)&&!OCC.hit(OCC.circ(x,z,(CRN[k]||2.4)*s+.3),y+.6,y+CRH[k]*s,'r',0)};
async function buildProps(){clearStreet();if(SLICE.due())await SLICE.yield();
  const R=RNG(88),lp=M.lamps;const L0=[],L1=[];WD.lampL=[];
  for(let i=0;i<lp.length;i+=4){const x=lp[i]/10,z=lp[i+1]/10,a=lp[i+2]/1000,k=lp[i+3];const y=k===0?GND.walk(x,z):GND.walk(x,z);(k===0?L0:L1).push({x,z,y,a:-a});const c=Math.cos(a),s=Math.sin(a);if(k===0)for(const o of[-3.1,3.1])WD.lampL.push([x+c*o,z+s*o,k]);else WD.lampL.push([x+c*1.5,z+s*1.5,k])}
  // 大路口中央離四角路燈較遠：補上燈光外溢；另補信義空橋與廣場氣氛光場
  {const N=new Map();for(const e of NAV.E){if(!'ABCDE'.includes(e.t))continue;for(const[n,s]of[[e.a,0],[e.b,e.L]]){const q=eAt(e,s);if(Math.abs(q[1])>1)continue;const o=N.get(n);if(o){o.c++;o.w=Math.max(o.w,e.w)}else N.set(n,{x:q[0],z:q[2],w:e.w,c:1})}}for(const o of N.values())if(o.c>2&&o.w>6)WD.lampL.push([o.x,o.z,5,14+o.w]);for(const[x,z,r]of[[1055,456,18],[1059,603,18],[1014,535,18],[1107,536,20],[1123.5,392,18],[987,455,28],[1107,456,28],[1037,613,20],[1107,493,24],[1079,493,24]])WD.lampL.push([x,z,5,r])}
  const st='#6f7678',lampG=PG.merge([[PG.cyl(.13,.075,9.6,0,0,0,10),st,.4],[PG.cyl(.22,.2,.5,0,0,0,10),'#4d5355',.6],[PG.tube([[0,8.8,0],[.7,9.9,0],[2.2,10.25,0],[3.0,10.3,0]],.05),st,.4],[PG.tube([[0,8.8,0],[-.7,9.9,0],[-2.2,10.25,0],[-3.0,10.3,0]],.05),st,.4],[PG.box(.95,.12,.3,3.2,10.3,0),'#8d9496',.4],[PG.box(.95,.12,.3,-3.2,10.3,0),'#8d9496',.4],[PG.box(.7,.03,.22,3.25,10.225,0),'#ffd7a0',.3,1],[PG.box(.7,.03,.22,-3.25,10.225,0),'#ffd7a0',.3,1]]);
  const lamp1=PG.merge([[PG.cyl(.13,.10,7.2,0,0,0,9),'#8a8780',.85],[PG.tube([[0,6.2,0],[.6,6.7,0],[1.4,6.75,0]],.035,6,10),st,.5],[PG.box(.62,.1,.24,1.55,6.74,0),'#8d9496',.5],[PG.box(.5,.03,.18,1.55,6.68,0),'#fff0d2',.3,1],[PG.box(.34,.5,.24,0,1.5,.16),'#9aa09a',.6]]);
  new Inst(lampG,propMat(),L0,{dist:Q.det*2.2,max:500,cast:1});new Inst(lamp1,propMat(),L1,{dist:Q.det*1.1,max:700,cast:1});
  WD.colS=[];for(const l of L0)WD.colS.push([l,.2,'lamp0']);for(const l of L1)WD.colS.push([l,.18,'lamp1']);WD.geoL={lamp0:lampG,lamp1};WD.colS.push(...(WD.colS_m||[]));
  // 高架路燈、反光導標
  const LH=[],TW=new Set(); // 國道1號平面主線：中央護欄上的雙臂燈（街景），兩向共用一排
  for(const r of WD.rib)if(r.n==='國道1號'&&DECK2(r.t))for(let s=17;s<r.s.at(-1)-6;s+=36){const q=ribAt(r,s),w=ribW(r,s),x=q.x+q.tz*(w+.24),z=q.z-q.tx*(w+.24),o=WD.rib.find(h=>{if(h===r||h.n!==r.n||!DECK2(h.t))return false;const c=ribNear(h,x,z);if(!c||c.end||c.d-ribW(h,c.s)>7)return false;const k=ribAt(h,c.s);return k.tx*q.tx+k.tz*q.tz<-.9&&Math.abs(k.y-q.y)<1});if(!o)continue;TW.add(r.ri+','+(s/36|0));if(o.ri<r.ri)continue;const P=[-3.6,-2,0,2,3.6].map(u=>[x-q.tz*u,z+q.tx*u]),c=OCC.circ(x,z,.24);if(GND.deckIn(P,q.y+2,q.y+12,null)||OCC.hit(c,q.y+1,q.y+11.5,'blpas')||OCC.hit(OCC.rect(x,z,Math.atan2(-q.tx,-q.tz),-3.7,3.7,-.3,.3),q.y+9.6,q.y+11.5,'blpas'))continue;OCC.put(c,q.y+1,q.y+11.5,'p');LH.push({x,y:q.y+.93,z,a:-Math.atan2(q.tx,-q.tz)});WD.lampL.push([q.x,q.z,4,q.y])}
  for(const r of WD.rib){if(DECK2(r.t))for(let s=17;s<r.s.at(-1)-6;s+=36){if(TW.has(r.ri+','+(s/36|0)))continue;let i=0;while(r.s[i+1]<s)i++;const p=r.p[i],n=r.nr[i];if(r.tn&&(r.tn[i]||r.tn[i+1])||!HWY(r)&&p[1]-GND.terr(p[0],p[2])<2)continue;for(const sd of r.n==='建國高架道路'?[1]:[1,-1]){let o=sd*(Math.max(ribW(r,s),ribW(r,r.s[i]),ribW(r,r.s[i+1]))+.24);for(let t=0;t<4&&GND.rib(p[0]+n[0]*(o-sd*.18),p[2]+n[1]*(o-sd*.18),p[1]+1,1);t++)o+=sd*.1;const x=p[0]+n[0]*o,z=p[2]+n[1]*o,q=GND.rib(x,z,p[1]+2,1.6,r);if([q,GND.rib(x+n[0]*.36,z+n[1]*.36,p[1]+2,1.6,r),GND.rib(x-n[0]*.36,z-n[1]*.36,p[1]+2,1.6,r)].some(u=>u&&Math.abs(u.y-p[1])<3.5))continue;const up=GND.rib(p[0]+n[0]*sd*r.w*.5,p[2]+n[1]*sd*r.w*.5,p[1]+11,0,r);if(up&&up.y>p[1]+2)continue;if((M.nox||[]).some(k=>Math.hypot(k[0]-x,k[1]-z)<.8))continue;const c=OCC.circ(x,z,.16);if(OCC.hit(c,p[1]+1.1,p[1]+8.4,'blpa')||p[1]<4.8&&onLane(x,z,.4))continue;let bad=0;for(const k of[-.55,0,.8,1.6,2.4,3.2]){const h=GND.rib(p[0]+n[0]*(o-sd*k),p[2]+n[1]*(o-sd*k),p[1]+10.5,.55,r);if(h&&h.y>p[1]+(k<=0?-4.2:.6)){bad=1;break}}{const h=GND.rib(p[0]+n[0]*(o-sd*.4),p[2]+n[1]*(o-sd*.4),p[1]+2,1,r);if(h&&Math.abs(h.y-p[1])<2)bad=1}for(const d of[-.7,.7]){const h=GND.rib(x+n[1]*d,z-n[0]*d,p[1]+10.5,.55,r);if(h&&h.y>p[1]+.6)bad=1}if(bad)continue;OCC.put(c,p[1]+1,p[1]+8.4,'p');(LH.m??=[]).push({x,y:p[1]+.93,z,a:-Math.atan2(-n[1]*sd,-n[0]*sd)});WD.lampL.push([p[0],p[2],4,p[1]]);break}}
    else if(r.t==='M')for(let s=20,k=0;s<r.s.at(-1);s+=38,k++){if(r.stub||mtTown(r,s)&&s>M.pl.B[0]-3&&s<M.pl.B[1]+3)continue;/* 坪林橋上沒有路燈 */let i=0;while(r.s[i+1]<s)i++;const p=r.p[i],sd=k%2?1:-1,o=sd*(ribW(r,s)+(mtTown(r,s)?3:r.flare?.some(([a,b])=>s>a-2&&s<b+2)?1.7:.7));const n=r.nr[i];L1.push({});L1.pop();LH.m??=[];const ml=mtLamp(r,s,sd),mo=ml?sd*(r.w+ml[0]):o;const lx=p[0]+n[0]*mo,lz=p[2]+n[1]*mo;if(WD.mtj.some(J=>J.has(lx,lz,2.5))||(M.nox||[]).some(q=>Math.hypot(q[0]-lx,q[1]-lz)<.8))continue;const ly=ml?ml[1]:p[1]-.1,lc=OCC.circ(lx,lz,.34);if(mcSpan(r,s)||GND.rib(lx,lz,p[1],3,r)||OCC.hit(lc,ly+.1,ly+7.5,'blrp')||onLane(lx,lz,.1))continue;OCC.put(lc,ly,ly+7.5,'p');LH.m.push({x:p[0]+n[0]*mo,y:ml?p[1]-p[1]+ml[1]:p[1]+(r.mow&&sd<0?.02:-.1),z:p[2]+n[1]*mo,a:-Math.atan2(-n[1]*sd,-n[0]*sd)});WD.lampL.push([p[0]+n[0]*(o-sd*2),p[2]+n[1]*(o-sd*2),4,p[1]])}}
  for(const q of M.drive||[])if(q[0]==='lamp'){OCC.put(OCC.circ(q[1],q[2],.3),q[3],q[3]+9.6,'p');LH.push({x:q[1],z:q[2],y:q[3],a:q[4]});WD.lampL.push([q[1],q[2],4,q[3]])}
  new Inst(lampG,propMat(),LH,{dist:Q.det*2.2,max:120,cast:1});new Inst(lamp1,propMat(),LH.m,{dist:Q.det*1.4,max:120,cast:1});
  // 號誌：升級中英雙語懸掛路名牌（含方位／編號大道副標）＋四燈／五燈箭頭號誌＋大型行車倒數顯示器＋懸臂附掛禁制／指示圓牌（8 款）
  const names=M.names,nC=12,nR=Math.max(1,Math.ceil(names.length/nC)),cwN=340,chN=92,nm=mkC(nC*cwN,nR*chN),ng=nm.getContext('2d');
  ng.textAlign='center';ng.textBaseline='middle';
  names.forEach((n,i)=>{
    const x=(i%nC)*cwN,y=(i/nC|0)*chN,en=romOf(n),av=typeof AVE!=='undefined'&&AVE[n]?AVE[n]:'';
    ng.fillStyle='#0b5f3a';ng.fillRect(x,y,cwN,chN);
    ng.strokeStyle='#f2f5f1';ng.lineWidth=4;ng.strokeRect(x+5,y+5,cwN-10,chN-10);
    // 雙向方位箭頭（依路名判斷東西／南北向）
    const isEW=/[東西]路|市民大道|仁愛路|信義路|南京|民生|民權|忠孝|和平|長安|長春|八德|愛國|辛亥|民族|桂林|西藏|永吉/.test(n);
    const isNS=/[南北]路|松江|松仁|松智|建國|復興|敦化|光復|新生|承德|重慶|延平|中華|中山|基隆|羅斯福|堤頂|舊宗|成功|瑞光|文林/.test(n);
    ng.fillStyle='#dceee3';ng.font=`700 13px ${F_B}`;
    if(isEW){ng.fillText('◀ W',x+26,y+30);ng.fillText('E ▶',x+cwN-26,y+30)}
    else if(isNS){ng.fillText('◀ N',x+26,y+30);ng.fillText('S ▶',x+cwN-26,y+30)}
    // 上排中文路名
    ng.fillStyle='#f6f8f5';let f=en?36:40;const maxW=(isEW||isNS)?cwN-92:cwN-28;
    ng.font=`700 ${f}px ${F_B}`;while(ng.measureText(n).width>maxW&&f>18){f-=2;ng.font=`700 ${f}px ${F_B}`}
    ng.fillText(n,x+cwN/2,y+(en?32:47));
    // 下排英文譯名（若有編號大道則併列）
    if(en){
      const sub=av?en+'  ('+av.replace(/^.*◀ | ▶.*$/g,'')+')':en;
      let ef=18;ng.font=`600 ${ef}px ${F_B}`;while(ng.measureText(sub).width>cwN-28&&ef>11){ef-=1;ng.font=`600 ${ef}px ${F_B}`}
      ng.fillStyle='#e5efe8';ng.fillText(sub,x+cwN/2,y+68);
    }
  });
  TX.names=new T.CanvasTexture(nm);TX.names.colorSpace=T.SRGBColorSpace;TX.names.anisotropy=GL.aniso;
  // 懸臂附掛禁制／指示圓牌 8 款（2048×256，各 256×256；依台北街景實景繪製）：
  // 1 禁止左轉、2 單行道(向右)、3 單行道(向左)、4 禁止進入、5 速限50、6 速限40、7 禁止迴轉、8 機慢車兩段左轉
  const rgC=mkC(2048,256),rg=rgC.getContext('2d');rg.clearRect(0,0,2048,256);
  const drawReg=(idx,fn)=>{rg.save();rg.translate(idx*256+128,128);fn(rg);rg.restore()};
  const redRing=c=>{c.fillStyle='#f4f6f2';c.beginPath();c.arc(0,0,122,0,TAU);c.fill();c.strokeStyle='#c91e1a';c.lineWidth=22;c.beginPath();c.arc(0,0,104,0,TAU);c.stroke()};
  const redSlash=c=>{c.strokeStyle='#c91e1a';c.lineWidth=19;c.beginPath();c.moveTo(-72,-72);c.lineTo(72,72);c.stroke()};
  const blueDisc=c=>{c.fillStyle='#f4f6f2';c.beginPath();c.arc(0,0,122,0,TAU);c.fill();c.fillStyle='#0d54a8';c.beginPath();c.arc(0,0,113,0,TAU);c.fill()};
  // 1 禁止左轉
  drawReg(0,c=>{redRing(c);c.strokeStyle='#15171a';c.fillStyle='#15171a';c.lineWidth=20;c.lineCap='butt';c.lineJoin='round';
    c.beginPath();c.moveTo(26,68);c.lineTo(26,-8);c.quadraticCurveTo(26,-34,0,-34);c.lineTo(-34,-34);c.stroke();
    c.beginPath();c.moveTo(-64,-34);c.lineTo(-26,-62);c.lineTo(-26,-6);c.closePath();c.fill();redSlash(c)});
  // 2 單行道（向右單行／遵行右轉）
  drawReg(1,c=>{blueDisc(c);c.fillStyle='#f5f7f4';c.strokeStyle='#f5f7f4';c.lineWidth=24;c.lineCap='butt';
    c.beginPath();c.moveTo(-76,-14);c.lineTo(30,-14);c.stroke();
    c.beginPath();c.moveTo(82,-14);c.lineTo(22,-54);c.lineTo(22,26);c.closePath();c.fill();
    c.textAlign='center';c.textBaseline='middle';c.font=`900 42px ${F_B}`;c.fillText('單行道',0,56)});
  // 3 單行道（向左單行／遵行左轉）
  drawReg(2,c=>{blueDisc(c);c.fillStyle='#f5f7f4';c.strokeStyle='#f5f7f4';c.lineWidth=24;c.lineCap='butt';
    c.beginPath();c.moveTo(76,-14);c.lineTo(-30,-14);c.stroke();
    c.beginPath();c.moveTo(-82,-14);c.lineTo(-22,-54);c.lineTo(-22,26);c.closePath();c.fill();
    c.textAlign='center';c.textBaseline='middle';c.font=`900 42px ${F_B}`;c.fillText('單行道',0,56)});
  // 4 禁止進入（單行道逆向禁入，紅底白橫槓）
  drawReg(3,c=>{c.fillStyle='#f4f6f2';c.beginPath();c.arc(0,0,122,0,TAU);c.fill();c.fillStyle='#c91e1a';c.beginPath();c.arc(0,0,113,0,TAU);c.fill();
    c.fillStyle='#f4f6f2';c.fillRect(-78,-22,156,44)});
  // 5 速限 50 / 6 速限 40
  drawReg(4,c=>{redRing(c);c.fillStyle='#15171a';c.textAlign='center';c.textBaseline='middle';c.font=`900 118px ${F_B}`;c.fillText('50',0,6)});
  drawReg(5,c=>{redRing(c);c.fillStyle='#15171a';c.textAlign='center';c.textBaseline='middle';c.font=`900 118px ${F_B}`;c.fillText('40',0,6)});
  // 7 禁止迴轉
  drawReg(6,c=>{redRing(c);c.strokeStyle='#15171a';c.fillStyle='#15171a';c.lineWidth=18;c.lineCap='butt';
    c.beginPath();c.moveTo(32,64);c.lineTo(32,-18);c.arc(0,-18,32,0,PI,true);c.lineTo(-32,20);c.stroke();
    c.beginPath();c.moveTo(-32,54);c.lineTo(-56,16);c.lineTo(-8,16);c.closePath();c.fill();redSlash(c)});
  // 8 機慢車兩段左轉（對照街景 J018 繪製：右側直上再左折大箭頭＋左下機車騎士剪影）
  drawReg(7,c=>{blueDisc(c);c.strokeStyle='#f5f7f4';c.fillStyle='#f5f7f4';
    // 右側上行折左兩段箭頭
    c.lineWidth=18;c.lineCap='butt';c.lineJoin='round';
    c.beginPath();c.moveTo(46,78);c.lineTo(46,-26);c.stroke();
    c.beginPath();c.moveTo(46,-68);c.lineTo(22,-22);c.lineTo(70,-22);c.closePath();c.fill();
    c.beginPath();c.moveTo(22,-54);c.lineTo(-32,-54);c.stroke();
    c.beginPath();c.moveTo(-74,-54);c.lineTo(-28,-78);c.lineTo(-28,-30);c.closePath();c.fill();
    // 左下機車＋騎士簡潔剪影
    c.lineWidth=8;c.beginPath();c.arc(-52,48,16,0,TAU);c.arc(0,48,16,0,TAU);c.stroke();
    c.lineWidth=10;c.lineCap='round';c.beginPath();c.moveTo(-52,48);c.lineTo(-36,16);c.lineTo(-6,18);c.lineTo(0,48);c.moveTo(-36,16);c.lineTo(-42,-4);c.stroke();
    c.beginPath();c.arc(-14,-12,13,0,TAU);c.fill();
    c.lineWidth=12;c.beginPath();c.moveTo(-14,2);c.lineTo(-8,26);c.lineTo(-24,38);c.moveTo(-14,6);c.lineTo(-34,10);c.stroke()});
  TX.regSign=new T.CanvasTexture(rgC);TX.regSign.colorSpace=T.SRGBColorSpace;TX.regSign.anisotropy=GL.aniso;
  // 依路口等級分為三燈(S3)、四燈附倒數(S4)、五燈附倒數(S5)
  const S3=[],S4=[],S5=[];
  WD.sig=new Map();for(const[node,ei,side]of M.sig){const e=NAV.E.find(q=>q.i===ei);if(!e)continue;const atB=side!==0&&e.b===node?1:e.a===node?0:1;if(e.ow&&!atB)continue;const q={},tr=(atB?e.tb:e.ta);NAV.at(e,atB?e.L-tr-1.2:tr+1.2,q);const d=atB?1:-1;const fx=q.tx*d,fz=q.tz*d;const ax=Math.abs(fx)>Math.abs(fz)?0:1;const rx=-fz,rz=fx;const o=e.w+.9;
    const adjC=NAV.adj[node].filter(k=>k.e!==e&&'ABCD'.includes(k.e.t));
    const oth=adjC.sort((a,b)=>b.e.w-a.e.w)[0]||NAV.adj[node].find(k=>k.e!==e);const ni=Math.max(0,names.indexOf(oth?.e.n));WD.sig.set(node*2+ax,1);
    // 判讀橫向道路單行方向與路口車道轉向限制（避免「禁止左轉」與「左轉綠箭頭」矛盾）
    const ndP=NAV.N[node];let canL=0,canR=0,owL=0,owR=0;
    for(const k of adjC){const p=NAV.at(k.e,k.d>0?Math.min(k.e.L,6):Math.max(0,k.e.L-6),{});let ux=p.x-(ndP.x??ndP[0]),uz=p.z-(ndP.z??ndP[1]);const ul=Math.hypot(ux,uz)||1;ux/=ul;uz/=ul;if(ux*fx+uz*fz>.72)continue;const sd=fx*uz-fz*ux;if(sd>0){canR=1;if(k.e.ow||k.e.one)owR=1}else{canL=1;if(k.e.ow||k.e.one)owL=1}}
    const trnStr=M.trn&&M.trn[e.i+'_'+(atB?1:0)];
    const trnHasL=!!(trnStr&&/[lac]/.test(trnStr)),trnNoL=!!(trnStr&&!/[lac]/.test(trnStr));
    // 選配懸臂附掛禁制／指示圓牌（0 無牌、1 禁左、2 單行道→、3 單行道←、4 禁止進入、5 速限50、6 速限40、7 禁迴轉、8 機慢車兩段左轉）
    let sc=0;const hs=hash2(node*1.3+ei,ax*7+3);
    if(owR&&!canL)sc=hs<.52?2:hs<.84?1:4;
    else if(owL&&!canR)sc=hs<.58?3:hs<.82?8:5;
    else if(trnNoL)sc=hs<.62?1:hs<.84?8:5;
    else if('ABD'.includes(e.t)&&!e.ow){sc=hs<.26?1:hs<.50?8:hs<.68?5:hs<.82?7:hs<.90?2:0}
    else if(e.ow){sc=hs<.34?5:hs<.58?8:hs<.78?1:hs<.90?2:0}
    else if(e.t==='C'){sc=hs<.36?6:hs<.58?1:hs<.72?8:0}
    if(trnHasL&&(sc===1||sc===2||sc===4))sc=0; // 車道箭頭可以左轉，就不掛禁左、單行道向右、禁止進入
    const noLeft=(sc===1||sc===2||sc===4||trnNoL||(!canL&&owR))?1:0;
    // 選配號誌型式：5 燈（主幹道大路口雙向皆可轉）、4 燈（幹道／有左轉箭頭）、3 燈（次要街口）
    let mode=3;
    const isMaj='AB'.includes(e.t)||('CD'.includes(e.t)&&e.w>=7.2);
    const othMaj=oth&&'ABD'.includes(oth.e.t)&&oth.e.w>=5.8;
    if(isMaj&&othMaj&&canR&&!noLeft&&hash2(node*2.1+ei,ax*5+1)<.52)mode=5;
    else if('ABD'.includes(e.t)||(e.t==='C'&&(e.w>=5.2||trnHasL||othMaj)))mode=4;
    const leadL=hash2(node*3.7+ei,ax*11+2)<.5?1:0;
    // 桿位：對向遠端人行道上，逐步往外找到不在任何車道內的點；找不到就退回近端路口
    let X=null;const free=(x,z)=>{if(GND.walk(x,z)<.1)return false;if(OCC.hit(OCC.circ(x,z,.42),0,6.6,'blrps')||OCC.hit(OCC.rect(x,z,Math.atan2(fx,fz)+PI,-5.85,.3,-.35,.55),4.8,6.8,'blrpa'))return false;const l=NAV.sh.at(x,z);if(l)for(const s of l){const dx=x-s.x,dz=z-s.z,t=clamp(dx*s.tx+dz*s.tz,0,s.l);if(Math.hypot(dx-s.tx*t,dz-s.tz*t)<s.w+.25)return false}return true};
    for(const [f0,f1] of [[tr+4,tr*2+22],[-1,-9]]){const st=Math.sign(f1-f0);for(let f=f0;(f1-f)*st>=0&&!X;f+=st)for(const oo of[o,o+.8,o+1.8,o+3]){const x=q.x+rx*oo+fx*f,z=q.z+rz*oo+fz*f;if(free(x,z)){X=[x,z];break}}if(X)break}
    if(!X)continue;OCC.put(OCC.circ(X[0],X[1],.44),0,6.4,'p');OCC.put(OCC.rect(X[0],X[1],Math.atan2(fx,fz)+PI,-5.75,.2,-.1,.4),5.2,6.6,'a');
    const rec={x:X[0],z:X[1],y:.12,a:Math.atan2(fx,fz)+PI,e:[node,ax,ni,sc*8+leadL*4+noLeft*2]};
    (mode===5?S5:mode===4?S4:S3).push(rec)}
  // 快速道路上的平面路口號誌（主線方向恆綠，流量不在此停等）
  for(const[x,z,y,a,nm]of M.xs||[]){OCC.put(OCC.circ(x,z,.44),y,y+6.4,'p');OCC.put(OCC.rect(x,z,a,-5.75,.2,-.1,.4),y+5.2,y+6.6,'a');S3.push({x,z,y,a,e:[0,0,Math.max(0,names.indexOf(nm)),5*8+1]})}
  // 局部座標：+Z 面向來車、懸臂朝 +X；支援台北實景三燈／四燈（含左轉保護綠箭頭）／五燈（左、直、右綠箭頭）＋大型行車倒數顯示器＋懸臂圓牌（全懸臂元件下緣皆 >= 5.25m）
  const mkArm=mode=>{
    const PO='#636b6e',PO2='#4e5558',HS='#1a2c24',HS2='#243a30',VS='#111416',CB='#949b98',CB2='#7b827f',CBD='#5f6664';
    const armY=u=>{const x=Math.abs(u);return x<1.45?lerp(5.92,6.24,clamp((x-.08)/1.37)):lerp(6.24,6.30,clamp((x-1.45)/4.17))};
    const headParts=(cx,lenses,sp=.38)=>{
      const n=lenses.length,bw=n*sp+.20,hw=bw/2,modW=sp-.014;
      const hangXs=n<=3?[-.40,.40]:n===4?[-.54,.54]:[-.72,.72];
      return[
        ...hangXs.flatMap(o=>{const ay=armY(cx+o);return[
          [PG.cyl(.085,.085,.055,0,0,0,14).rotateZ(PI/2).translate(cx+o+.0275,ay,0),PO2,.44],
          [PG.cyl(.026,.026,Math.max(.14,ay-6.08),cx+o,6.08,.04,10),PO,.44],
          [PG.box(.09,.028,.12,cx+o,6.20,.06),PO2,.46]
        ]}),
        // 防眩背板（消光黑＋四邊高反光白框 emk=2）
        [PG.box(bw,.54,.014,cx,6.02,.025),VS,.68],
        [PG.box(bw,.034,.016,cx,6.275,.028),'#f2f4f0',.32,2],
        [PG.box(bw,.034,.016,cx,5.765,.028),'#f2f4f0',.32,2],
        [PG.box(.034,.54,.016,cx-hw+.017,6.02,.028),'#f2f4f0',.32,2],
        [PG.box(.034,.54,.016,cx+hw-.017,6.02,.028),'#f2f4f0',.32,2],
        [PG.box(bw-.20,.12,.06,cx,6.02,-.01),HS2,.58],
        ...lenses.flatMap(([em,col],i)=>{
          const lx=cx+(i-(n-1)/2)*sp;
          return[
            [PG.box(modW,.404,.195,lx,6.02,.118),HS,.56],
            [PG.box(modW+.008,.022,.206,lx,6.224,.118),HS2,.54],
            [PG.box(modW+.008,.022,.206,lx,5.816,.118),HS2,.54],
            [new T.TorusGeometry(.152,.014,8,22).translate(lx,6.02,.218),VS,.52],
            [PG.visor(.164,.23,.052,.012,16,-PI*.58,PI*.58).translate(lx,6.02,.214),VS,.62],
            [PG.lens(.146,.028,20,5).translate(lx,6.02,.214),col,.16,em]
          ]
        })
      ];
    };
    // 給汽機車看的大型行車倒數顯示器（emk=12：大字雙位數紅／綠 7 段 LED＋方形深遮陽罩）
    const cdBox=cx=>{const ay=armY(cx);return[
      [PG.cyl(.085,.085,.052,0,0,0,14).rotateZ(PI/2).translate(cx+.026,ay,0),PO2,.44],
      [PG.cyl(.026,.026,Math.max(.14,ay-6.18),cx,6.18,.04,10),PO,.44],
      [PG.box(.52,.56,.20,cx,6.02,.118),HS,.56],
      [PG.box(.54,.026,.214,cx,6.302,.118),HS2,.54],
      [PG.box(.54,.026,.214,cx,5.738,.118),HS2,.54],
      [PG.box(.52,.024,.016,cx,6.288,.216),'#f2f4f0',.32,2],
      [PG.box(.52,.024,.016,cx,5.752,.216),'#f2f4f0',.32,2],
      [PG.boxVisor(.49,.53,.20,.06,.012).translate(cx,6.02,.216),VS,.62],
      [new T.PlaneGeometry(.45,.49).translate(cx,6.02,.222),'#0c0f11',.15,12]
    ]};
    const L3=[[5,'#ff2c1e'],[4,'#ffb422'],[3,'#24f292']];
    const L4=[[5,'#ff2c1e'],[4,'#ffb422'],[6,'#18f68c'],[13,'#18f68c']];
    const L5=[[5,'#ff2c1e'],[4,'#ffb422'],[6,'#18f68c'],[13,'#18f68c'],[14,'#18f68c']];
    // 依三／四／五燈配置懸臂各附掛件座標，確保彼此零干涉且下緣皆 >= 5.25m
    if(!mode){const H=headParts(3.55,L4,.38);return PG.mergeUV([[PG.cyl(.225,.225,.042,0,0,0,16),PO2,.44],[PG.box(.52,.46,.52,0,0,0),'#9aa3a8',.6],[PG.cyl(.15,.10,6.05,0,.3,0,20),PO,.42],[PG.cyl(.114,.096,.065,0,6.35,0,20),PO2,.44],[PG.cyl(.134,.130,.30,0,5.72,0,20),PO2,.44],...[1,-1].flatMap(s=>[[PG.tube([[s*.08,5.92,0],[s*1.45,6.24,0],[s*4.45,6.30,0]],.07,14,18),PO,.42],[PG.cyl(.074,.06,.04,0,0,0,14).rotateZ(-s*PI/2).translate(s*4.45,6.30,0),PO2,.44]]),...H,...headParts(3.55,L4,.38).map(p=>[p[0].rotateY(PI),...p.slice(1)])])}
    const rx=mode===5?-.68:mode===4?-.70:-.76,ry=mode===5?5.70:5.64;
    const nx=mode===5?-2.00:mode===4?-3.04:-3.30,ny=mode===5?5.70:5.50,nw=mode===5?1.74:mode===4?1.88:1.98;
    const P=[
      // 基礎法蘭盤、地腳螺栓與補強肋
      [PG.cyl(.225,.225,.042,0,0,0,16),PO2,.44],
      ...[0,1,2,3].flatMap(i=>{const a=i*PI/2+PI/4,ca=Math.cos(a),sa=Math.sin(a);return[
        [PG.cyl(.016,.016,.042,ca*.182,.038,sa*.182,6),'#42474a',.4],
        [PG.box(.022,.16,.075,ca*.155,.115,sa*.155,-a+PI/2),PO2,.46]
      ]}),
      // 漸縮鍍鋅主桿、桿底檢修蓋與頂部防雨鋁帽
      [PG.cyl(.146,.106,6.42,0,0,0,20),PO,.42],
      [PG.cyl(.114,.096,.065,0,6.42,0,20),PO2,.44],
      [PG.box(.125,.34,.026,0,.64,-.138),PO2,.48],
      [PG.box(.10,.29,.012,0,.64,-.150),PO,.44],
      // 懸臂承重法蘭座、雙層套箍與加強板
      [PG.cyl(.134,.130,.36,0,5.74,0,20),PO2,.44],
      [PG.box(.055,.32,.24,-.13,5.92,0),PO2,.44],
      [PG.box(.18,.045,.14,-.18,6.12,0),PO2,.44],
      [PG.box(.18,.045,.14,-.18,5.78,0),PO2,.44],
      // 弧形懸臂鋼管與端蓋
      [PG.tube([[-.08,5.92,0],[-1.45,6.24,0],[-5.62,6.30,0]],.074,14,18),PO,.42],
      [PG.cyl(.078,.062,.04,0,0,0,14).rotateZ(PI/2).translate(-5.62,6.30,0),PO2,.44],
      // 號誌控制箱（雙抱箍、不鏽鋼烤漆箱、斜頂防雨蓋、門板、把手、鉸鏈、百葉、警示標示）
      ...[1.12,1.64].map(y=>[PG.cyl(.152,.152,.042,0,y,0,18),PO2,.42]),
      [PG.box(.46,.90,.29,0,1.40,.06),CB,.50],
      [PG.box(.50,.055,.34,0,1.87,.06),CB2,.46],
      [PG.box(.48,.04,.31,0,.94,.06),CBD,.52],
      [PG.box(.40,.78,.018,0,1.40,.212),CB,.46],
      [PG.box(.41,.012,.010,0,1.79,.218),CBD,.55],
      [PG.box(.41,.012,.010,0,1.01,.218),CBD,.55],
      [PG.box(.028,.14,.032,.145,1.40,.226),'#343a3d',.38],
      ...[1.18,1.62].map(y=>[PG.box(.024,.075,.024,-.195,y,.216),'#474e52',.42]),
      ...[1.64,1.68,1.72,1.08,1.12,1.16].map(y=>[PG.box(.26,.014,.012,-.03,y,.222),CBD,.56]),
      [PG.box(.11,.11,.008,-.11,1.46,.224),'#e6ae18',.48],
      [PG.box(.02,.055,.010,-.11,1.47,.226),'#16181a',.55],
      // 車行號誌箱（3 燈雙組／4 燈雙組＋大型行車倒數／5 燈全箭頭主燈＋大型行車倒數）
      ...(mode===3?[...headParts(-1.92,L3,.40),...headParts(-4.74,L3,.40)]
        :mode===4?[...headParts(-2.02,L4,.38),...headParts(-4.18,L4,.38),...cdBox(-5.36)]
        :[...headParts(-4.00,L5,.38),...cdBox(-5.36)]),
      // 行人號誌箱（雙橫管緊貼固定於主桿、上下兩格模組箱、四邊斜切防眩罩、上格倒數 LED emk=8、下格小綠人／小紅人 LED emk=9）
      ...[2.72,3.12].flatMap(y=>[
        [PG.cyl(.136,.136,.042,0,y,0,18),PO2,.44],
        [PG.cyl(.022,.022,.20,0,0,0,10).rotateZ(PI/2).translate(0,y,.02),PO,.44]
      ]),
      [PG.box(.30,.33,.15,.20,3.09,.085),HS,.56],
      [PG.box(.30,.33,.15,.20,2.73,.085),HS,.56],
      [PG.box(.31,.024,.16,.20,2.91,.085),HS2,.54],
      [PG.box(.31,.022,.16,.20,3.26,.085),HS2,.54],
      [PG.box(.31,.022,.16,.20,2.56,.085),HS2,.54],
      [PG.boxVisor(.275,.29,.095,.030,.010).translate(.20,3.09,.160),VS,.62],
      [PG.boxVisor(.275,.29,.095,.030,.010).translate(.20,2.73,.160),VS,.62],
      [new T.PlaneGeometry(.245,.255).translate(.20,3.09,.165),'#0d1012',.15,8],
      [new T.PlaneGeometry(.245,.255).translate(.20,2.73,.165),'#0d1012',.15,9],
      // 路名牌（中英雙語）：雙支吊桿＋懸臂抱箍＋鋁框背板＋貼圖正面 (emk=7)，下緣 >= 5.25m 保留車道淨空
      ...[nx-nw*.38,nx+nw*.38].flatMap(x=>{const ay=armY(x);return[
        [PG.cyl(.086,.086,.048,0,0,0,14).rotateZ(PI/2).translate(x+.024,ay,0),PO2,.44],
        [PG.cyl(.018,.018,Math.max(.18,ay-(ny+.23)),x,ny+.23,.05,8),PO,.44]
      ]}),
      [PG.box(nw+.04,.50,.042,nx,ny,.058),'#868d90',.42],
      [PG.box(nw,.46,.012,nx,ny,.080),'#0b5f3a',.45],
      [new T.PlaneGeometry(nw-.02,.44).translate(nx,ny,.092),'#ffffff',.38,7],
      // 懸臂附掛大型禁制／指示圓牌（Ø 68 cm，下緣 >= 5.29m；emk=10 貼圖正面、emk=11 吊桿背板）
      [PG.cyl(.082,.082,.048,0,0,0,14).rotateZ(PI/2).translate(rx+.024,armY(rx),0),PO2,.44,11],
      [PG.cyl(.018,.018,Math.max(.14,armY(rx)-(ry+.31)),rx,ry+.31,.05,8),PO,.44,11],
      [PG.cyl(.348,.348,.018,0,0,0,28).rotateX(PI/2).translate(rx,ry,.064),'#889093',.42,11],
      [new T.CircleGeometry(.340,28).translate(rx,ry,.088),'#ffffff',.34,10]
    ];
    return PG.mergeUV(P)};
  const arm3=mkArm(3),arm4=mkArm(4),arm5=mkArm(5);
  // 行人號誌點陣圖，由左到右：走路 7 格（面向左、依序循環）＋站立小紅人。
  // 走路 7 格依台北實拍動畫（Wikimedia Commons「Walkingman.gif」）對齊燈珠取樣；站立小紅人沿用原本造型改成點陣。
  const PED_ART=`
    .....##......... .....##......... ......##........ ......##........ ......##........ ......##........ .....##......... .......##.......
    ....####........ ....####........ .....####....... .....####....... .....####....... .....####....... ....####........ ......####......
    .....##......... .....##......... ......##........ ......##........ ......##........ ......##........ .....##......... ......####......
    ......##........ ......##........ .......##....... .......##....... .......##....... .......##....... ......##........ .......##.......
    ......####...... ......####...... .......###...... .......###...... .......##....... .......###...... ......###....... .....######.....
    ......###.#..... ......###.#..... .......##.#..... .......##.#..... .......###...... .......###...... ......####...... .....######.....
    ......###..#.... .....#.##..#.... ......####.#.... ......####.#.... .......##.#..... .......###...... ......###.#..... ....#.####.#....
    .....#.##....... ....#..##..#.... .....#..##.#.... .....#..##.#.... ........###..... ........##...... .......##.#..... ....#.####.#....
    .......###...... .......###...... ........###..... ........###..... ........##...... ........##...... .......###...... ....#.####.#....
    .......#.#...... .......#.#...... ........#.#..... ........#.#..... ........##...... ........##...... .......#.#...... ......####......
    ......#...###... ......#...###... .......#...#.... .......#..#..... .......#.#...... ........##...... ......#...#..... ......#..#......
    ......#......#.. ......#......#.. ......#.....#... ......#....##... .......#..#..... .........#...... ......#....#.... ......#..#......
    ....###......... ......#.....#... .......##....#.. .......##...#... ........#..#.... .........#...... ....###.....##.. ......#..#......
    ................ ....##.......... ........#...##.. ........##.##... .........#.#.... .........#...... .............#.. ......#..#......
    ................ ................ .......##....... .......###...... ........##...... ........##...... ................ .....##..##.....`.trim().split('\n').map(r=>r.trim().split(' '));
  const PED=PED_ART[0].flatMap((_,f)=>PED_ART.map(r=>parseInt(r[f].replace(/\./g,'0').replace(/#/g,'1'),2)));
  // 共用 LED 透鏡、方向箭頭（左／直／右）與台灣行人小綠人／7 段倒數 GLSL 片段
  const SIG_FN=`
    float sigLed(vec2 p){
      float r=length(p);
      float mask=smoothstep(1.01,.90,r);
      vec2 g=fract(p*7.2)-.5;
      float dots=smoothstep(.46,.22,length(g));
      float fres=0.86+0.14*sin(r*26.);
      return mask*(0.52+0.48*dots)*fres;
    }
    float sdSeg(vec2 p,vec2 a,vec2 b,float r){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-5),0.,1.);return length(pa-ba*h)-r;}
    // LED 箭頭透鏡（dir: 0 左←、1 直↑、2 右→）
    float sigArrow(vec2 p,int dir){
      vec2 q=dir==0?vec2(p.y,-p.x):dir==2?vec2(-p.y,p.x):p;
      float d=sdSeg(q,vec2(0.,-.58),vec2(0.,.44),.135);
      d=min(d,sdSeg(q,vec2(0.,.58),vec2(-.46,.08),.125));
      d=min(d,sdSeg(q,vec2(0.,.58),vec2(.46,.08),.125));
      float shape=smoothstep(.055,-.02,d)*smoothstep(.96,.86,length(p));
      vec2 g=fract(p*8.5)-.5;
      float dots=.58+.42*smoothstep(.46,.20,length(g));
      return shape*dots;
    }
    float dig7(vec2 p,int d){
      // 7 段編號位元：a頂 b右上 c右下 d底 e左下 f左上 g中
      int m=d==0?63:d==1?6:d==2?91:d==3?79:d==4?102:d==5?109:d==6?125:d==7?7:d==8?127:111;
      float w=.075,e=1e3;
      if((m&1)!=0)e=min(e,sdSeg(p,vec2(-.28,.62),vec2(.28,.62),w));
      if((m&2)!=0)e=min(e,sdSeg(p,vec2(.32,.56),vec2(.32,.06),w));
      if((m&4)!=0)e=min(e,sdSeg(p,vec2(.32,-.06),vec2(.32,-.56),w));
      if((m&8)!=0)e=min(e,sdSeg(p,vec2(-.28,-.62),vec2(.28,-.62),w));
      if((m&16)!=0)e=min(e,sdSeg(p,vec2(-.32,-.06),vec2(-.32,-.56),w));
      if((m&32)!=0)e=min(e,sdSeg(p,vec2(-.32,.56),vec2(-.32,.06),w));
      if((m&64)!=0)e=min(e,sdSeg(p,vec2(-.26,0.),vec2(.26,0.),w));
      return smoothstep(.045,-.01,e);
    }
    // 行人號誌 LED 點陣：燈珠固定在 16×16 格，動作只靠整格換圖，不做連續內插
    const int PED[${PED.length}]=int[${PED.length}](${PED});
    float pedBit(int f,ivec2 c){return c.x<0||c.x>15||c.y<0||c.y>14?0.:float((PED[f*15+c.y]>>(15-c.x))&1);}
    // f：格號（0–6 走路、7 站立）；cpp：每個螢幕像素跨幾顆燈珠，遠看時改用雙線性涵蓋率，避免閃爍
    float pedIcon(vec2 uv,int f,float cpp){
      vec2 q=vec2(uv.x,1.-uv.y)*16.-vec2(0.,.5),b=q-.5,w=fract(b);ivec2 i=ivec2(floor(b));
      float m=mix(mix(pedBit(f,i),pedBit(f,i+ivec2(1,0)),w.x),mix(pedBit(f,i+ivec2(0,1)),pedBit(f,i+ivec2(1,1)),w.x),w.y);
      float dot_=pedBit(f,ivec2(floor(q)))*smoothstep(.52,.26,length(fract(q)-.5));
      return mix(max(dot_,m*.26),m*.85,smoothstep(.22,.55,cpp));
    }
  `;
  const sm=propMat('sig',{side:T.DoubleSide,u:{tNm:{value:TX.names},tRg:{value:TX.regSign}},
    vp:'attribute vec4 aX;attribute vec2 uv2q;varying vec2 vQ;varying vec3 vS;varying vec4 vPh;',
    vb:`{float emv=floor(aC.a*.5),sc=floor(aX.w/8.),leadL=mod(floor(aX.w/4.),2.),noL=mod(floor(aX.w/2.),2.),xw=mod(aX.w,2.);
      if(emv>9.5&&emv<11.5&&sc<.5)transformed=vec3(0.,6.05,0.);
      vQ=emv>6.5&&emv<7.5?(vec2(mod(aX.z,${nC}.),${nR-1}.-floor(aX.z/${nC}.))+uv2q)/vec2(${nC}.,${nR}.)
        :emv>9.5&&emv<10.5?vec2((sc-1.+uv2q.x)/8.,uv2q.y):uv2q;
      float t=mod(uTime+aX.x*7.3+aX.y*${SIGT/2}.,${SIGT}.);
      vS=xw>.5||t<${SIGT/2-4}.?vec3(1.,0.,0.):t<${SIGT/2-1.5}?vec3(0.,1.,0.):vec3(0.,0.,1.);
      vPh=vec4(t,xw,noL,leadL);}`,
    fp:'varying vec2 vQ;varying vec3 vS;varying vec4 vPh;uniform sampler2D tNm,tRg;'+SIG_FN,
    map:`if(emk>6.5&&emk<7.5)diffuseColor.rgb=textureLod(tNm,vQ,0.).rgb;
      else if(emk>9.5&&emk<10.5){vec4 rs=textureLod(tRg,vQ,0.);if(rs.a<.1)discard;diffuseColor.rgb=rs.rgb;}
      else if(emk>10.5&&emk<11.5)diffuseColor.rgb=vC.rgb;
      else if((emk>7.5&&emk<9.5)||(emk>11.5&&emk<12.5))diffuseColor.rgb=vec3(.020,.024,.027);
      else if((emk>2.5&&emk<6.5)||emk>12.5){float r=length(vQ);diffuseColor.rgb=vC.rgb*(.07+.05*smoothstep(.95,.2,r))+vec3(.010);}
      else if(emk>1.5&&emk<2.5)diffuseColor.rgb=vC.rgb*.96;`,
    emi:`float ledC=max(fwidth(vQ.x),fwidth(vQ.y))*16.;
      if(emk>6.5&&emk<7.5)totalEmissiveRadiance+=diffuseColor.rgb*(.38*uNight+uHLi*smoothstep(.76,.98,dot(normalize(vWP-uHLp),uHLd))*.85/(1.+dot(vWP-uHLp,vWP-uHLp)*.0014));
      else if(emk>9.5&&emk<10.5)totalEmissiveRadiance+=diffuseColor.rgb*(.20*uNight+uHLi*smoothstep(.74,.985,dot(normalize(vWP-uHLp),uHLd))*1.08/(1.+dot(vWP-uHLp,vWP-uHLp)*.0014));
      else if(emk>10.5&&emk<11.5){metalnessFactor=.55;}
      else if(emk>1.5&&emk<2.5)totalEmissiveRadiance+=vC.rgb*uHLi*smoothstep(.78,.985,dot(normalize(vWP-uHLp),uHLd))*.95/(1.+dot(vWP-uHLp,vWP-uHLp)*.0015);
      else if(emk>2.5&&emk<5.5){
        float k=emk<3.5?vS.x:emk<4.5?vS.y:vS.z;
        float pat=sigLed(vQ),r=length(vQ),core=smoothstep(.88,.08,r);
        vec3 lc=mix(vC.rgb,vec3(1.,.98,.92),core*.34);
        totalEmissiveRadiance+=lc*k*pat*(.72+.62*core)*mix(5.4,9.2,uNight);
      }else if((emk>5.5&&emk<6.5)||emk>12.5){
        // 方向箭頭綠燈：emk=6 左轉保護綠箭頭(←)、13 直行(↑)、14 右轉(→)
        int dir=emk<7.?0:emk<13.5?1:2;
        float ar=sigArrow(vQ,dir);
        float t_=vPh.x,hG=${SIGT/2-4}.;
        float onA=dir==0?(vPh.y>.5||vPh.z>.5?0.:(vPh.w>.5?step(t_,10.5):step(9.5,t_)*step(t_,hG))):vS.x;
        vec3 ac=mix(vec3(.08,.98,.56),vec3(.88,1.,.94),ar*.38);
        totalEmissiveRadiance+=ac*ar*onA*mix(6.2,10.2,uNight);
      }else if(emk>11.5&&emk<12.5&&vPh.y<.5){
        // 給汽機車看的大型行車倒數顯示器（綠燈剩餘秒數綠字、紅燈剩餘秒數紅字、黃燈熄滅）
        vec2 g=fract(vQ*vec2(24.,26.))-.5;float px=.60+.40*smoothstep(.45,.18,length(g));
        float t_=vPh.x,hG=${SIGT/2-4}.,hY=${(SIGT/2-1.5).toFixed(1)};
        bool isG=t_<hG,isR=t_>=hY;
        vec2 p=(vQ-.5)*2.;
        float gh=max(dig7((p-vec2(-.44,0.))/vec2(.82,1.08),8),dig7((p-vec2(.44,0.))/vec2(.82,1.08),8));
        totalEmissiveRadiance+=vec3(.03,.04,.035)*gh;
        if(isG||isR){
          float rem=isG?(hG-t_):(${SIGT}.-t_);
          int sec=int(clamp(ceil(rem),1.,99.)),d1=sec/10,d0=sec-d1*10;
          float m=0.;
          if(d1>0)m=max(m,dig7((p-vec2(-.44,0.))/vec2(.82,1.08),d1));
          m=max(m,dig7((p-vec2(.44,0.))/vec2(.82,1.08),d0));
          vec3 col=isG?vec3(.10,1.,.48):vec3(1.,.15,.09);
          totalEmissiveRadiance+=col*m*px*mix(5.4,9.0,uNight);
        }
      }else if(emk>7.5&&emk<9.5&&vPh.y<.5){
        vec2 g=fract(vQ*vec2(16.,16.))-.5;float px=.55+.45*smoothstep(.45,.18,length(g));
        float t=vPh.x,hG=${SIGT/2-4}.,hR=${SIGT/2}.;
        bool isG=t<hG;float rem=isG?(hG-t):(t<hR?hR-t:(${SIGT}.-t));
        int sec=int(clamp(ceil(rem),0.,99.)),d1=sec/10,d0=sec-d1*10;
        if(emk<8.5){
          vec2 p=(vQ-.5)*2.;
          float m=0.;if(d1>0)m=max(m,dig7((p-vec2(-.40,-.04))/vec2(.52,.64),d1));
          m=max(m,dig7((p-vec2(.40,-.04))/vec2(.52,.64),d0));
          vec3 col=isG?vec3(1.,.64,.08):vec3(1.,.18,.12);
          totalEmissiveRadiance+=col*m*px*mix(4.2,7.2,uNight);
        }else{
          float rush=isG&&rem<4.5?1.:0.;
          float blk=rush>.5?step(.38,fract(uTime*3.2)):1.;
          // 走路每秒 8 格，最後 4.5 秒加快為每秒 16 格；以本燈的綠燈秒數計格，每次綠燈都從第 0 格開始
          int fr=isG?int(mod(floor(t*8.+max(0.,4.5-rem)*8.),7.)):7;
          float ic=pedIcon(vQ,fr,ledC);
          vec3 col=isG?vec3(.12,1.,.52):vec3(1.,.16,.10);
          totalEmissiveRadiance+=mix(col,vec3(1.),ic*.22)*ic*blk*mix(4.4,7.4,uNight);
        }
      }`});
  new Inst(arm3,sm,S3,{dist:Q.det*1.8,max:120,cast:1,extra:1});
  new Inst(arm4,sm,S4,{dist:Q.det*1.8,max:140,cast:1,extra:1});
  new Inst(arm5,sm,S5,{dist:Q.det*1.8,max:90,cast:1,extra:1});
  // 中央分隔島上的雙臂號誌（青雲路口街景）：右臂照本向來車、左臂照對向直行的遠端
  const ST=(M.drive||[]).filter(q=>q[0]==='sig').map(q=>{OCC.put(OCC.circ(q[1],q[2],.3),q[3],q[3]+6.4,'p');OCC.put(OCC.rect(q[1],q[2],q[4],-4.6,4.6,-.3,.3),q[3]+5.6,q[3]+6.6,'a');return{x:q[1],z:q[2],y:q[3],a:q[4],e:[777,q[5],0,0]}});new Inst(mkArm(0),sm,ST,{dist:Q.det*1.8,max:20,cast:1,extra:1});
  const S=[...S3,...S4,...S5,...ST];for(const s of S)WD.colS.push([s,.24,null]);WD.sigP=S;WD.sig345=[S3.length,S4.length,S5.length];
  // 站牌候車亭
  const bs=M.stops,BS=[];for(let i=0;i<bs.length;i+=3){const x=bs[i]/10,z=bs[i+1]/10;BS.push({x,z,y:GND.walk(x,z),a:-bs[i+2]/1000})}WD.stops=BS;
  new Inst(PG.merge([[PG.box(4.2,.1,1.5,0,2.55,0),'#3f474b',.4],[PG.box(4.0,.05,1.3,0,2.48,0),'#fff2dd',.3,1],...[-1.9,1.9].map(x=>[PG.cyl(.05,.05,2.5,x,0,-.55,8),'#777f82',.4]),[PG.box(3.6,1.5,.04,0,1.35,-.6),'#7f949a',.12],[PG.box(2.6,.06,.4,-.4,.48,-.35),'#a7763f',.6],[PG.box(.08,.45,.3,-1.4,.24,-.35),'#555',.5],[PG.box(.08,.45,.3,.6,.24,-.35),'#555',.5],[PG.box(1.1,1.8,.12,1.45,1.15,-.45),'#d9e6ee',.3,1]]),propMat(),BS,{dist:Q.det*1.2,max:60,cast:1});
  // 中央公車專用道月台：背牆朝一般車道、開口朝公車道；兩端路線牌與燈箱
  if(WD.busSt?.length){const C='#59626a',P=[[PG.box(24,.10,1.44,0,.05,0),'#b9b4a8',.85],[PG.box(23.6,.02,.10,0,.11,-.60),'#d9b21c',.7],[PG.box(22.4,.12,1.42,0,2.78,.02),'#454d53',.4],[PG.box(22.0,.05,1.2,0,2.70,.02),'#d9dcdb',.4],[PG.box(21.6,.03,.10,0,2.665,-.30),'#fff2dd',.3,1],[PG.box(22.4,.24,.05,0,2.62,-.66),'#1d5c8c',.45]];
    for(let i=0;i<7;i++){const x=-10.8+i*3.6;P.push([PG.cyl(.055,.055,2.62,x,.08,.55,10),C,.4],[PG.box(.07,.09,1.1,x,2.60,.05),C,.4])}
    for(let i=0;i<6;i++){const x=-9+i*3.6;if(i===1||i===4)P.push([PG.box(3.2,1.7,.12,x,1.32,.60),'#dfe8ee',.3,1],[PG.box(3.3,.08,.14,x,2.20,.60),C,.4],[PG.box(3.3,.08,.14,x,.44,.60),C,.4]);else P.push([PG.box(3.44,1.75,.03,x,1.32,.60),'#7f949a',.12],[PG.box(3.44,.05,.06,x,2.22,.60),C,.4],[PG.box(3.44,.05,.06,x,.42,.60),C,.4],[PG.box(2.2,.06,.34,x,.52,.32),'#a7763f',.6],[PG.box(.06,.42,.28,x-.8,.29,.32),'#555',.5],[PG.box(.06,.42,.28,x+.8,.29,.32),'#555',.5])}
    for(const x of[-11.6,11.6])P.push([PG.cyl(.05,.05,3.0,x,.08,.1,10),C,.4],[PG.box(.62,.95,.08,x,2.40,.1),'#1d5c8c',.45],[PG.box(.50,.50,.10,x,2.52,.1),'#f2f4f3',.5]);
    new Inst(PG.merge(P),propMat(),WD.busSt,{dist:Q.det*1.8,max:24,cast:1});for(const s of WD.busSt)for(let u=-11;u<=11;u+=2.2)WD.colS.push([{x:s.x+Math.cos(s.a)*u,z:s.z-Math.sin(s.a)*u,y:.15},.5,null])}
  if(WD.busRail?.length){const c='#6f6a60',P=[[PG.box(3,.26,.26,0,.13,0),'#a29d92',.9]];for(const x of[-1.45,-.5,.5])P.push([PG.box(.06,.80,.06,x,.62,0),c,.5]);for(const y of[.48,.74,1.0])P.push([PG.box(3,.05,.05,0,y,0),c,.5]);new Inst(PG.merge(P),propMat(),WD.busRail,{dist:Q.det*1.3,max:420,cast:1})}
  // 變電箱、郵筒、垃圾桶、花台
  if(SLICE.due())await SLICE.yield();buildGuide();if(SLICE.due())await SLICE.yield();const RM_DATA=placeRampSignals(),CM_DATA=placeCityMirrors();if(SLICE.due())await SLICE.yield();clearGreen();if(SLICE.due())await SLICE.yield();const BX=[],PB=[],PL=[];WD.knock=[];for(const s of L0){if(s.y<.1)continue;const r=R();if(r>=.95)continue;const H=r<.35?[.74,.46]:r<.6?[.58,.28]:[.84,.36];for(let k=0;k<7;k++){const o=2.2+R()*8,c=Math.cos(-s.a),n=Math.sin(-s.a);const x=s.x-n*o,z=s.z+c*o;const q=OCC.rect(x,z,s.a,-H[0],H[0],-H[1],H[1]);if(q.some(([u,v])=>GND.walk(u,v)<.1)||OCC.hit(q,0,1.5,'blrpstmxh',.01))continue;OCC.put(q,0,1.5,'x');(r<.35?BX:r<.6?PB:PL).push({x,z,y:.15,a:s.a});break}}
  // 路邊變電箱：混凝土座、對開門、鉸鏈、把手、百葉、警示標示、黃黑防撞條
  {const G='#57796a',L='#638877',D='#3d574b',P=[[PG.box(1.44,.16,.9,0,.08,0),'#8d8b84',.92],[PG.box(1.32,1.16,.76,0,.74,0),G,.55],[PG.box(1.42,.045,.88,0,1.342,0),D,.55],[PG.box(1.30,.045,.76,0,1.385,0),L,.55]];
   for(const f of[1,-1]){const z=f*.388;for(const x of[-.325,.325]){P.push([PG.box(.62,1.02,.018,x,.76,z),L,.52],[PG.box(.50,.018,.01,x,1.16,z+f*.012),D,.6],[PG.box(.50,.018,.01,x,1.12,z+f*.012),D,.6],[PG.box(.50,.018,.01,x,1.08,z+f*.012),D,.6]);for(const y of[.38,1.14])P.push([PG.box(.03,.10,.03,x*1.93,y,z+f*.012),'#2f3f38',.5])}
    P.push([PG.box(.05,.17,.04,f*.07,.80,z+f*.022),'#23282a',.5],[PG.box(.21,.21,.008,-f*.33,.86,z+f*.013),'#e8b21c',.6],[PG.box(.035,.11,.01,-f*.33,.875,z+f*.016),'#17181a',.6],[PG.box(.035,.03,.01,-f*.33,.795,z+f*.016),'#17181a',.6],[PG.box(.27,.13,.008,f*.36,.90,z+f*.013),'#e9e7de',.6],[PG.box(.21,.016,.01,f*.36,.925,z+f*.015),'#33506e',.6],[PG.box(.21,.016,.01,f*.36,.885,z+f*.015),'#33506e',.6]);
    for(let i=0;i<12;i++)P.push([PG.box(.12,.12,.012,-.66+i*.12,.085,f*.452),i&1?'#1b1b1b':'#e2ac16',.6])}
   for(const f of[1,-1])for(let k=0;k<7;k++)P.push([PG.box(.012,.022,.46,f*.664,.86+k*.055,0),D,.6]);
   new Inst(PG.merge(P),propMat(),BX,{dist:Q.det,max:140,cast:1})}
  // 郵筒：綠（平信）、紅（限時）成對，圓頂、投信口、開箱時間牌、水泥座
  {const P=[];for(const[x,c,d]of[[-.29,'#14693c','#0d4a2a'],[.29,'#b8231e','#84150f']]){const t=new T.CylinderGeometry(.235,.235,.50,18,1,false,PI/2,PI);t.rotateZ(PI/2);t.rotateX(PI/2);t.scale(1,.62,1);const tb=new T.Box3().setFromBufferAttribute(t.attributes.position);t.translate(x,1.20-tb.min.y,0);
    P.push([PG.box(.44,.20,.40,x,.10,0),'#8f8c84',.92],[PG.box(.50,1.00,.47,x,.70,0),c,.48],[t,c,.48],[PG.box(.52,.035,.49,x,1.19,0),d,.5],[PG.box(.52,.04,.49,x,.22,0),d,.5]);
    for(const f of[1,-1]){const z=f*.238;P.push([PG.box(.33,.075,.03,x,1.075,z),d,.5],[PG.box(.28,.022,.034,x,1.068,z+f*.003),'#0c0d0d',.8],[PG.box(.34,.02,.06,x,1.122,z+f*.012),c,.48],[PG.box(.30,.10,.01,x,.955,z),'#ecebe4',.6],[PG.box(.22,.026,.012,x,.968,z+f*.001),c,.6],[PG.box(.22,.012,.012,x,.932,z+f*.001),'#4a4d50',.6],[PG.box(.40,.50,.012,x,.58,z),c,.5],[PG.box(.40,.008,.016,x,.832,z),d,.6],[PG.box(.008,.50,.016,x-.2,.58,z),d,.6],[PG.box(.008,.50,.016,x+.2,.58,z),d,.6],[PG.box(.12,.15,.014,x,.68,z+f*.002),'#ecebe4',.6],[PG.box(.03,.045,.03,x+.15,.56,z+f*.004),'#b9bcbd',.5])}}
   new Inst(PG.merge(P),propMat(),PB,{dist:Q.det*.8,max:80,cast:1})}
  const bush=[];{const r=RNG(3);for(let i=0;i<150;i++){const g=new T.PlaneGeometry(.2,.13);g.rotateX(r.r(-1.3,.2));g.rotateY(r()*TAU);g.translate((r()-.5)*1.4,.55+r()*.45,(r()-.5)*.5);const v=.6+r()*.6;bush.push([g,new T.Color(.10*v,.24*v,.06*v),.7])}}
  new Inst(PG.merge([[PG.box(1.6,.5,.62,0,.25,0),'#a49d90',.9],[PG.box(1.5,.06,.52,0,.5,0),'#3a2c1e',.95],...bush]),propMat('pl',{side:T.DoubleSide}),PL,{dist:Q.det*.8,max:160,cast:1});for(const b of BX)WD.colS.push([b,.7,'box']);for(const b of PB)WD.colS.push([b,.5,'post']);for(const b of PL)WD.colS.push([b,.7,'plant']);
  buildPits();
  buildRampSignalInst(RM_DATA);
  buildCityMirrorInst(CM_DATA);
}
// ── 高快速道路入口匝道儀控號誌（Ramp Metering Signal）
// 掃描所有由低處匯入主線（國道／高架／快速道路）的單向入口匝道，於匯流前段右側護欄頂（架空）或路肩外（地面）自動落位
function placeRampSignals(){
  const L=[];
  for(const r of WD.rib){
    if(r.t!=='R'||r.fill)continue;
    const tot=r.s.at(-1);if(tot<42)continue;
    const p0=r.p[0],p1=r.p.at(-1);
    // 入口匝道判別：終點匯入主線高快速道路（DECK2），起點不貼在主線上
    const h1=GND.rib(p1[0],p1[2],p1[1],2.0,r);
    if(!h1||!DECK2(h1.s.r.t))continue;
    const h0=GND.rib(p0[0],p0[2],p0[1],1.6,r);
    if(h0&&DECK2(h0.s.r.t))continue;
    // 在距起點 28%~68% 區間候選，避開隧道與分匯流重疊區
    const cands=[.42,.52,.34,.60,.26,.68].map(f=>clamp(tot*f,16,tot-24));
    let placed=null;
    for(const s of cands){
      let si=0;while(si<r.s.length-2&&r.s[si+1]<s)si++;
      if(r.tn&&(r.tn[si]||r.tn[si+1]))continue;
      const q=ribAt(r,s),w=Math.max(ribW(r,s-2),ribW(r,s),ribW(r,s+2));
      // 行進右側法線：(+tz, -tx)？驗證：向北 tx=0,tz=-1 → 右是東 (+1,0) = (-tz, tx)！
      const rx=-q.tz,rz=q.tx,a=Math.atan2(-q.tx,-q.tz);
      const terr=GND.terr(q.x+rx*(w+.7),q.z+rz*(w+.7));
      const elev=q.y-terr>1.15;
      // 地面段立於路肩外側平地；架空段立於右側水泥護欄頂中央（y+0.93，底座 y=0 不穿高架結構）
      const oList=elev?[w+.34,w+.42]:[w+1.05,w+1.35,w+1.65];
      for(const o of oList){
        const x=q.x+rx*o,z=q.z+rz*o;
        const y=elev?q.y+.93:Math.max(GND.terr(x,z),q.y-.04);
        if(!elev&&(Math.abs(y-q.y)>.65||onLane(x,z,.65)||inMed(x,z)))continue;
        // 避開其他橋面／匝道車道與上方橋面遮擋
        const hitOther=[-0.4,0,.4].some(dv=>{
          const ox=x+rx*dv,oz=z+rz*dv,u=GND.rib(ox,oz,y+4.6,1.2,r);
          return u&&u.y>y-2.5&&u.y<y+4.8;
        });
        if(hitOther)continue;
        if(GND.deckIn([[x,z],[x-rx*.3,z-rz*.3],[x+rx*.3,z+rz*.3]],y+.4,y+5.2,r))continue;
        // 確認燈箱最內側邊緣不進入自身匝道車道淨空
        const boxZone=OCC.rect(x,z,a,-.32,.32,-.30,.38);
        if(OCC.hit(boxZone,y+.05,y+4.5,'blrpstmxahnu',.01))continue;
        // 地面段再檢查整個箱體投影不壓到鄰近平面車道
        if(!elev&&boxZone.some(([u,v])=>onLane(u,v,.25)))continue;
        // 與鄰近已放置的匝道儀控保持至少 35 m 距離
        if(L.some(m=>Math.hypot(m.x-x,m.z-z)<35))continue;
        OCC.put(OCC.circ(x,z,.34),y,y+4.5,'p');
        OCC.put(boxZone,y+1.7,y+4.5,'a');
        placed={x,y,z,a,elev,n:r.n};
        if(!elev)WD.colS.push([{x,z,y},.22,null]);
        break;
      }
      if(placed)break;
    }
    if(placed)L.push(placed);
  }
  WD.rampSig=L;return L;
}
function buildRampSignalInst(L){
  // 高解析台灣高公局「匝道儀控／一綠燈通行一車」反光指示牌貼圖
  const cv=mkC(256,352),g=cv.getContext('2d');
  g.fillStyle='#f3f5f1';g.fillRect(0,0,256,352);
  g.strokeStyle='#15181c';g.lineWidth=10;g.strokeRect(9,9,238,334);
  g.fillStyle='#0c5b38';g.fillRect(16,16,224,78);
  g.fillStyle='#f6f8f4';g.textAlign='center';g.textBaseline='middle';
  g.font=`900 42px ${F_B}`;g.fillText('匝道儀控',128,57);
  g.fillStyle='#c42018';g.fillRect(16,94,224,10);
  g.fillStyle='#14171b';g.font=`900 50px ${F_B}`;
  g.fillText('一綠燈',128,158);
  g.fillText('通行一車',128,224);
  g.fillStyle='#363c42';g.font=`700 22px ${F_B}`;
  g.fillText('ONE CAR',128,278);
  g.fillText('PER GREEN',128,308);
  const tx=TX.rampSign=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=GL.aniso;
  const PO='#6b7376',PO2='#52595c',HS='#181b1e',HS2='#24282c',VS='#111315',CB='#949b98',CB2='#7b827f',CBD='#5f6664',YL='#ebb014',BK='#141618';
  const P=[
    // 基礎法蘭盤、地腳螺栓與補強肋（底從 y=0 起，立於護欄頂或平地皆齊平無穿幫）
    [PG.cyl(.175,.175,.038,0,0,0,16),PO2,.44],
    ...[0,1,2,3].flatMap(i=>{const a=i*PI/2+PI/4,ca=Math.cos(a),sa=Math.sin(a);return[
      [PG.cyl(.013,.013,.034,ca*.138,.034,sa*.138,6),'#42474a',.4],
      [PG.box(.018,.12,.055,ca*.118,.095,sa*.118,-a+PI/2),PO2,.46]
    ]}),
    // 主鍍鋅鋼管立柱與防雨頂帽
    [PG.cyl(.078,.068,4.34,0,0,0,18),PO,.42],
    [PG.cyl(.074,.062,.052,0,4.34,0,18),PO2,.44],
    // 下段高反光黃黑環狀警示帶（emk=2 反光黃）
    ...Array.from({length:6},(_,i)=>[PG.cyl(.082,.082,.135,0,.28+i*.14,0,18),i%2?BK:YL,i%2?.54:.32,i%2?0:2]),
    // 柱背／柱側儀控控制箱（不鏽鋼箱、斜頂蓋、門板、把手與百葉）
    ...[1.02,1.44].map(y=>[PG.cyl(.086,.086,.034,0,y,0,16),PO2,.42]),
    [PG.box(.30,.56,.22,0,1.24,-.15),CB,.50],
    [PG.box(.33,.04,.25,0,1.53,-.15),CB2,.46],
    [PG.box(.24,.46,.016,0,1.24,-.264),CB,.46],
    [PG.box(.022,.10,.024,.09,1.24,-.274),'#343a3d',.4],
    ...[1.40,1.43,1.06,1.09].map(y=>[PG.box(.18,.012,.010,0,y,-.272),CBD,.56]),
    // 柱身中段「匝道儀控／一綠燈通行一車」指示牌（雙抱箍＋鋁背板＋貼圖正面 emk=7）
    ...[2.02,2.46].flatMap(y=>[
      [PG.cyl(.082,.082,.038,0,y,0,16),PO2,.44],
      [PG.box(.08,.032,.11,0,y+.019,.075),PO2,.46]
    ]),
    [PG.box(.54,.74,.024,0,2.24,.118),'#8d9496',.42],
    [new T.PlaneGeometry(.52,.72).translate(0,2.24,.134),'#ffffff',.36,7],
    // 直立式三燈儀控號誌箱（雙水平支架＋抱箍＋防眩白反光框黑背板＋三格模組鋁箱＋斜切鴨舌遮陽罩＋球冠 LED 透鏡）
    ...[3.18,4.02].flatMap(y=>[
      [PG.cyl(.080,.080,.044,0,y,0,16),PO2,.44],
      [PG.box(.065,.040,.13,0,y+.022,.07),PO,.44]
    ]),
    // 防眩背板（消光黑＋四邊高反光白框 emk=2）
    [PG.box(.54,1.34,.014,0,3.60,.095),VS,.68],
    [PG.box(.54,.034,.016,0,4.253,.098),'#f2f4f0',.32,2],
    [PG.box(.54,.034,.016,0,2.947,.098),'#f2f4f0',.32,2],
    [PG.box(.034,1.34,.016,-.253,3.60,.098),'#f2f4f0',.32,2],
    [PG.box(.034,1.34,.016,.253,3.60,.098),'#f2f4f0',.32,2],
    // 三格直立模組箱體（由上至下：紅 4.00、黃 3.60、綠 3.20）
    [PG.box(.12,1.16,.055,0,3.60,.065),HS2,.58],
    ...[4.00,3.60,3.20].flatMap((ly,i)=>{
      const em=[5,4,3][i],col=['#ff2c1e','#ffb422','#24f292'][i];
      return[
        [PG.box(.404,.386,.195,0,ly,.188),HS,.56],
        [PG.box(.412,.022,.206,0,ly+.196,.188),HS2,.54],
        [PG.box(.412,.022,.206,0,ly-.196,.188),HS2,.54],
        [new T.TorusGeometry(.158,.014,8,24).translate(0,ly,.288),VS,.52],
        [PG.visor(.170,.24,.055,.012,18,-PI*.58,PI*.58).translate(0,ly,.284),VS,.62],
        [PG.lens(.152,.030,22,5).translate(0,ly,.284),col,.16,em]
      ]
    })
  ];
  const rmG=PG.mergeUV(P);
  const rmMat=propMat('rmsig',{side:T.DoubleSide,u:{tRs:{value:tx}},
    vp:'attribute vec2 uv2q;varying vec2 vQ;',
    vb:'vQ=uv2q;',
    fp:`varying vec2 vQ;uniform sampler2D tRs;
      float rmLed(vec2 p){float r=length(p);vec2 g=fract(p*7.2)-.5;return smoothstep(1.01,.90,r)*(.52+.48*smoothstep(.46,.22,length(g)))*(.86+.14*sin(r*26.));}`,
    map:`if(emk>6.5&&emk<7.5)diffuseColor.rgb=textureLod(tRs,vQ,0.).rgb;
      else if(emk>2.5&&emk<5.5){float r=length(vQ);diffuseColor.rgb=vC.rgb*(.09+.06*smoothstep(.95,.2,r))+vec3(.012);}
      else if(emk>1.5&&emk<2.5)diffuseColor.rgb=vC.rgb*.96;`,
    emi:`if(emk>6.5&&emk<7.5)totalEmissiveRadiance+=diffuseColor.rgb*(.32*uNight+uHLi*smoothstep(.76,.98,dot(normalize(vWP-uHLp),uHLd))*.95/(1.+dot(vWP-uHLp,vWP-uHLp)*.0014));
      else if(emk>1.5&&emk<2.5)totalEmissiveRadiance+=vC.rgb*uHLi*smoothstep(.78,.985,dot(normalize(vWP-uHLp),uHLd))*.95/(1.+dot(vWP-uHLp,vWP-uHLp)*.0015);
      else if(emk>2.5&&emk<5.5){
        // 入口匝道儀控：非尖峰恆綠通行；尖峰時段（7:00-9:30 / 17:00-19:30）依 8 秒週期紅綠儀控切換
        float cy=fract((uTime+(vWP.x+vWP.z)*.023)/8.);
        float on=uPeak<.5?(emk<3.5?1.:0.):(emk<3.5?step(cy,.56):emk<4.5?step(.56,cy)*step(cy,.68):step(.68,cy));
        float pat=rmLed(vQ),r=length(vQ),core=smoothstep(.88,.08,r);
        vec3 lc=mix(vC.rgb,vec3(1.,.98,.92),core*.34);
        totalEmissiveRadiance+=lc*on*pat*(.72+.62*core)*mix(5.4,9.2,uNight);
      }`});
  new Inst(rmG,rmMat,L,{dist:Q.det*1.8,max:80,cast:1});
}
// ── 市區巷口／無號誌急轉角凸面反射鏡（與山路反射鏡共用 PG.mirrorAsset）
function placeCityMirrors(){
  const L=[],sigNodes=new Set(),sigEdgeAt=new Map();
  for(const[n,ei]of M.sig){sigNodes.add(n);let s=sigEdgeAt.get(n);if(!s)sigEdgeAt.set(n,s=new Set());s.add(ei)}
  const tryPut=(px,pz,ax,az,fx,fz)=>{
    // ax,az 為往外側尋找人行道的方向；fx,fz 為鏡面應面向的方向（+Z 面向來車）
    if(L.some(m=>Math.hypot(m.x-px,m.z-pz)<22))return false;
    const a=Math.atan2(fx,fz);
    for(const o of[0,.7,1.4,2.1,2.9,-0.6]){
      const x=px+ax*o,z=pz+az*o,y=GND.walk(x,z);
      if(y<.1||inMed(x,z)||onLane(x,z,.42))continue;
      if(GND.rib(x,z,y+2,1.6))continue;
      if(GND.deckIn([[x,z]],y+.2,y+3.3))continue;
      // 檢查整組反射鏡（含凸出鏡面與遮雨罩）不與建物、路燈、號誌、站牌、招牌、護欄或車道重疊
      const c=OCC.circ(x,z,.48);
      if(OCC.hit(c,y+.02,y+3.3,'blrpstmxahnu',.01))continue;
      const fm=OCC.rect(x,z,a,-.46,.46,-.20,.46);
      if(OCC.hit(fm,y+1.8,y+3.2,'blrpstmxahnu',.01)||fm.some(([u,v])=>onLane(u,v,.12)))continue;
      OCC.put(OCC.circ(x,z,.42),y,y+3.2,'p');
      L.push({x,z,y,a,s:.85,sy:.90,sz:.85});
      WD.colS.push([{x,z,y},.09,'post']);
      return true;
    }
    return false;
  };
  // 1) 無號誌街道 L 型急轉角與無號誌次要路口（排除圓環）
  for(let ni=0;ni<NAV.N.length;ni++){
    const lst=NAV.adj[ni];if(!lst||lst.length<2)continue;
    const nd=NAV.N[ni];if(Math.abs(nd.y)>1)continue;
    if(lst.some(k=>!'ABCD'.includes(k.e.t)||/圓環/.test(k.e.n||'')))continue;
    const hasSig=sigNodes.has(ni);
    if(!hasSig&&lst.length===2){
      // L 型轉角：放於轉角外側人行道，鏡面朝向轉角內側角平分線
      const dirs=lst.map(k=>{const q=NAV.at(k.e,k.d>0?Math.min(k.e.L,8):Math.max(0,k.e.L-8),{});let ux=q.x-nd.x,uz=q.z-nd.z,l=Math.hypot(ux,uz)||1;return[ux/l,uz/l,k.e.w]});
      const dot=dirs[0][0]*dirs[1][0]+dirs[0][1]*dirs[1][1];
      if(dot<-.72||dot>.82)continue; // 夾角約 35°~136°
      let bx=dirs[0][0]+dirs[1][0],bz=dirs[0][1]+dirs[1][1],bl=Math.hypot(bx,bz)||1;bx/=bl;bz/=bl;
      const r0=Math.max(dirs[0][2],dirs[1][2])+1.1;
      tryPut(nd.x-bx*r0,nd.z-bz*r0,-bx,-bz,bx,bz);
    }else if(lst.length>=3&&lst.some(k=>k.e.t==='C')){
      // 次要街道（C）交會口：對沒有設紅綠燈的 C 路支線，在其對側人行道補設轉角反射鏡
      const se=sigEdgeAt.get(ni);
      for(const k of lst){
        if(k.e.t!=='C'||(se&&se.has(k.e.i)))continue;
        if(k.e.L<22)continue;
        const atB=k.e.b===ni,q=NAV.at(k.e,atB?k.e.L-3:3,{});
        // 支線開進路口的方向
        const fx=q.tx*(atB?1:-1),fz=q.tz*(atB?1:-1);
        const rx=-fz,rz=fx;
        // 找垂直相交主路的半寬，往支線直行過路口對面的人行道放鏡，面向支線來車 (-fx,-fz)
        const mw=Math.max(...lst.filter(u=>u!==k).map(u=>u.e.w),5.5);
        const px=nd.x+fx*(mw+1.2)+rx*(k.e.w*.55),pz=nd.z+fz*(mw+1.2)+rz*(k.e.w*.55);
        if(tryPut(px,pz,fx,fz,-fx*0.92-rx*0.38,-fz*0.92-rz*0.38))break;
      }
    }
  }
  // 2) 單條次要街道（C）大曲率彎道外側人行道
  for(const e of NAV.E){
    if(e.t!=='C'||e.L<36)continue;
    let best=null;
    for(let s=14;s<e.L-14;s+=6){
      const a=NAV.at(e,s-10,{}),b=NAV.at(e,s,{}),c=NAV.at(e,s+10,{});
      if(Math.abs(b.y)>1)continue;
      const ux=b.x-a.x,uz=b.z-a.z,vx=c.x-b.x,vz=c.z-b.z,lu=Math.hypot(ux,uz)||1,lv=Math.hypot(vx,vz)||1;
      const dot=clamp((ux*vx+uz*vz)/(lu*lv),-1,1);
      if(dot<.84){ // > ~33° 彎角
        const cr=ux*vz-uz*vx,sd=cr>0?-1:1; // 外側
        const nx=-b.tz*sd,nz=b.tx*sd;
        if(!best||dot<best.dot)best={dot,x:b.x+nx*(e.w+1.1),z:b.z+nz*(e.w+1.1),nx,nz};
      }
    }
    if(best)tryPut(best.x,best.z,best.nx,best.nz,-best.nx,-best.nz);
  }
  WD.cityMirrors=L;return L;
}
function buildCityMirrorInst(L){
  const mr=PG.mirrorAsset();
  const pm=propMat('mt',{side:T.DoubleSide,map:'float rtk=emk;',emi:'totalEmissiveRadiance+=vC.rgb*rtk*uHLi*smoothstep(.80,.985,dot(normalize(vWP-uHLp),uHLd))*.42/(1.+dot(vWP-uHLp,vWP-uHLp)*.0016);'});
  new Inst(mr.body,pm,L,{dist:Q.det*1.4,max:120,cast:1});
  new Inst(mr.cap,mr.mat,L,{dist:Q.det*1.4,max:120});
}
// 人行道樹穴：預鑄緣石框、裸土，部分種地被
function buildPits(){const P=[],V=[];for(let i=0;i<M.trees.length;i+=4){const x=M.trees[i]/10,z=M.trees[i+1]/10,y=GND.walk(x,z);if(y<.1||inMed(x,z)||Math.hypot(x+434.5,z-256)<.6||pkAt(x,z)/* 公園草坪上的樹不放人行道樹穴 */)continue;const q=NAV.nearest(x,z,0,e=>'ABCDEF'.includes(e.t),40);if(!q)continue;const h=.62,a=-Math.atan2(q.tz,q.tx),C=OCC.rect(x,z,a,-h,h,-h,h);if(C.some(([u,v])=>GND.walk(u,v)<.1||inMed(u,v))||OCC.hit(C,0,.6,'blrpsmxhn',.01))continue;P.push({x,z,y,a});
    const r=hash2(x,z);if(r<.5&&!OCC.hit(OCC.circ(x,z,.46),y,y+.7,'blrpsmxhnuq',0)){OCC.put(OCC.circ(x,z,.44),y,y+.55,'h');const c=[7,8,10,7,1][r*10|0],s=.80;V.push({x,z,y:y+.01,a:r*40,s,sy:s*(c===1?.55:.62)*(.8+r*.5),e:[c,-.12,0,.12]})}}
  const st='#a7a39a',so=PG.box(1.10,.012,1.10,0,.020,0);const m=patch(new T.MeshStandardMaterial({roughness:.9}),{key:'pit',vp:'attribute vec4 aC;varying vec4 vC;',vb:'vC=aC;',fp:'varying vec4 vC;',map:'{float a=texture2D(uNoise,vWP.xz*.83).r,b=texture2D(uNoise,vWP.zx*3.1).g,s=step(.95,vC.a);diffuseColor.rgb=vC.rgb*mix(mix(.75,1.15,a),mix(.35,1.75,b)*mix(.7,1.2,a),s);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.075,.022),s*smoothstep(.52,.68,a*.7+b*.3)*.7);diffuseColor.rgb*=mix(1.,.6,uWet);}',rough:'roughnessFactor=mix(.92,.55,uWet);'});
  new Inst(PG.merge([[PG.box(1.24,.055,.075,0,.020,.5825),st,.9],[PG.box(1.24,.055,.075,0,.020,-.5825),st,.9],[PG.box(.075,.055,1.09,.5825,.020,0),st,.9],[PG.box(.075,.055,1.09,-.5825,.020,0),st,.9],[so,'#3d3022',.98]]),m,P,{dist:Q.det*.8,max:400});
  if(WD.plG)new Inst(WD.plG,cardMat(),V,{dist:Q.det*.45,max:240,extra:1});WD.pits=[P.length,V.length]}
// ── 綠底指示標誌：快速道路出口門架、幹道路口前懸臂牌
// 英譯路名：主名＋方位＋段；沒列到的不加英文
const ROMB={中山:'Zhongshan',中正:'Zhongzheng',中華:'Zhonghua',仁愛:"Ren'ai",信義:'Xinyi',健康:'Jiankang',光復:'Guangfu',內湖:'Neihu',八德:'Bade',北安:"Bei'an",南京:'Nanjing',南港:'Nangang',和平:'Heping',基隆:'Keelung',塔悠:'Tayou',大業:'Daye',市府:'Shifu',康寧:'Kangning',延平:'Yanping',建國:'Jianguo',復興:'Fuxing',德行:'Dexing',忠孝:'Zhongxiao',愛國:'Aiguo',成功:'Chenggong',承德:'Chengde',敦化:'Dunhua',敬業:'Jingye',文林:'Wenlin',新生:'Xinsheng',明水:'Mingshui',木柵:'Muzha',東興:'Dongxing',松仁:'Songren',松壽:'Songshou',松山:'Songshan',松智:'Songzhi',松江:'Songjiang',松高:'Songgao',桂林:'Guilin',民族:'Minzu',民權:'Minquan',民生:'Minsheng',水源:'Shuiyuan',永吉:'Yongji',環河:'Huanhe',研究院:'Yanjiuyuan',福國:'Fuguo',立賢:'Lixian',經貿一:'Jingmao 1st',經貿二:'Jingmao 2nd',羅斯福:'Roosevelt',至善:'Zhishan',舊宗:'Jiuzong',萬大:'Wanda',西藏:'Xizang',辛亥:'Xinhai',重慶:'Chongqing',重陽:'Chongyang',金山:'Jinshan',長安:"Chang'an",長春:'Changchun',三重:'Sanchong',格致:'Gezhi',竹子湖:'Zhuzihu',故宮:'Gugong',行義:'Xingyi',泉源:'Quanyuan',紗帽:'Shamao',菁山:'Jingshan',石牌:'Shipai',天母:'Tianmu',忠誠:'Zhongcheng',士東:'Shidong',東山:'Dongshan',福林:'Fulin',瑞光:'Ruiguang',港墘:'Gangqian',基湖:'Jihu',文德:'Wende',金湖:'Jinhu',行善:'Xingshan',新湖二:'Xinhu 2nd',東湖:'Donghu'},
 ROMX={平菁街:'Pingjing St.',仰德大道:'Yangde Blvd.',凱達格蘭大道:'Ketagalan Blvd.',堤頂大道:'Tiding Blvd.',市民大道:'Civic Blvd.',貴陽街:'Guiyang St.',濱江街:'Binjiang St.',泉州街:'Quanzhou St.',陽光街:'Yangguang St.',大直橋:'Dazhi Bridge',民權大橋:'Minquan Bridge',成美橋:'Chengmei Bridge',麥帥二橋:'MacArthur 2nd Bridge',自強隧道:'Ziqiang Tunnel',復北地下道:'Fubei Underpass',陽金公路:'Yangjin Hwy.',北宜公路:'Beiyi Hwy.',國道1號:'Freeway 1',汐五高架:'Xizhi–Wugu Viaduct',國道3號:'Freeway 3',國道3號甲線:'Freeway 3A',市民高架道路:'Civic Blvd. Expy.',建國高架道路:'Jianguo Elevated Rd.',新生高架道路:'Xinsheng Elevated Rd.',基隆路高架道路:'Keelung Rd. Viaduct',環河快速道路:'Huanhe Expy.',水源快速道路:'Shuiyuan Expy.',洲美快速道路:'Zhoumei Expy.',信義快速道路:'Xinyi Expy.',環東大道:'Huandong Blvd.',南港聯絡道:'Nangang Connector'};
const romOf=n=>{if(ROMX[n])return ROMX[n];const m=n.match(/^(.+?)([東西南北]?)路(?:([一二三四五六七])段)?$/);if(!m)return'';let b=ROMB[m[1]],d=m[2];if(!b&&d){b=ROMB[m[1]+d];d=''}return b?b+(d?' '+{東:'E.',西:'W.',南:'S.',北:'N.'}[d]:'')+' Rd.'+(m[3]?' Sec. '+('一二三四五六七'.indexOf(m[3])+1):''):''};
// ── 光場：以玩家為中心，俯視加法繪製所有地面光
function buildLightField(){const rt=GL.lf=mkRT(1024,1024,{wrapS:T.ClampToEdgeWrapping});U.uLF.value=rt.texture;const N=4200;const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);const A=GL.lfA=new T.InstancedBufferAttribute(new Float32Array(N*4),4),B=GL.lfB=new T.InstancedBufferAttribute(new Float32Array(N*4),4);A.setUsage(T.DynamicDrawUsage);B.setUsage(T.DynamicDrawUsage);g.setAttribute('a',A);g.setAttribute('b',B);
  const m=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthTest:false,depthWrite:false,uniforms:{uL:U.uLFr},vertexShader:'attribute vec4 a,b;uniform vec4 uL;varying vec2 p;varying vec3 c;varying float k;void main(){p=position.xy;c=b.rgb;k=b.a;float an=k>5.?0.:k;vec2 q=position.xy*a.zw;float cs=cos(an),sn=sin(an);vec2 w=a.xy+vec2(cs*q.x-sn*q.y,sn*q.x+cs*q.y);gl_Position=vec4((w-uL.xy)*uL.z*2.,0.,1.);}',fragmentShader:'varying vec2 p;varying vec3 c;varying float k;void main(){float r=dot(p,p);float f=max(0.,1.-r);f=f*f*(.35+.65/(1.+r*9.));gl_FragColor=vec4(c*f,1.);}'});
  const s=GL.lfS=new T.Scene();const q=GL.lfM=new T.Mesh(g,m);q.frustumCulled=false;s.add(q);g.instanceCount=0;
  const hh=(l)=>{const h=new Map();for(const q of l){const k=(q[0]/64+4096|0)*8192+(q[1]/64+8192|0);let a=h.get(k);if(!a)h.set(k,a=[]);a.push(q)}return h};GL.lfH=[hh(WD.lampL),hh(WD.shopL),hh(WD.glow)];GL.lfP=(id)=>TX.signVA[id];GL.lfQ=id=>id<0?_lfw:TX.signHA[id]}
const _lfw=new T.Color(1,.9,.74);
function stepLightField(px,pz,dyn){const nt=U.uNight.value;if(nt<.02){U.uLFr.value.w=0;return}const S=512,tx=S/1024;const cx=Math.round(px/tx)*tx,cz=Math.round(pz/tx)*tx;U.uLFr.value.set(cx,cz,1/S,nt);const A=GL.lfA.array,B=GL.lfB.array,N=A.length/4;let n=0;const add=(x,z,w,h,r,g,b,k)=>{if(n>=N)return;const i=n*4;A[i]=x;A[i+1]=z;A[i+2]=w;A[i+3]=h;B[i]=r;B[i+1]=g;B[i+2]=b;B[i+3]=k;n++};GL.lfAdd=add;
  if(!GL.lfC||Math.hypot(cx-GL.lfC[0],cz-GL.lfC[1])>10){const st=[];GL.lfC=[cx,cz];for(let t=0;t<3;t++)for(let i=(cx-262)/64+4096|0;i<=((cx+262)/64+4096|0);i++)for(let j=(cz-262)/64+8192|0;j<=((cz+262)/64+8192|0);j++){const l=GL.lfH[t].get(i*8192+j);if(l)for(const q of l)st.push([t,q])}GL.lfL=st}
  for(const[t,q]of GL.lfL){if(t===0){const k=q[2];if(k===0||k===3)add(q[0],q[1],22,22,5.2,3.6,2.05,9);else if(k===4)add(q[0],q[1],18,18,5,3.5,2.0,9);else if(k===5)add(q[0],q[1],q[3],q[3],2.0,1.55,1.05,9);else add(q[0],q[1],17,17,3.5,2.85,2.0,9)}else if(t===1){if(q[4]<.15)continue;const w=q[4],c=GL.lfQ(q[5]);add(q[0],q[1],q[3]*.62+2.6,6.4,(.62+c.r*.9)*w,(.58+c.g*.8)*w,(.48+c.b*.85)*w,q[2])}else{const c=GL.lfP(q[2]);const v=q[3]*1.5;add(q[0],q[1],8,8,(c.r+.12)*v,(c.g+.1)*v,(c.b+.12)*v,9)}}
  dyn?.(add);const g=GL.lfM.geometry;g.instanceCount=n;GL.lfA.clearUpdateRanges();GL.lfB.clearUpdateRanges();GL.lfA.addUpdateRange(0,n*4);GL.lfB.addUpdateRange(0,n*4);GL.lfA.needsUpdate=GL.lfB.needsUpdate=true;GL.r.setRenderTarget(GL.lf);GL.r.setClearColor(0,1);GL.r.clear();GL.r.render(GL.lfS,FS.c)}
