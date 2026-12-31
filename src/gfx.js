// ───────── 渲染核心：全域光照、天空、後製 ─────────
const GL={};
const U={ // 所有材質共用
 uTime:{value:0},uSun:{value:V3(0,1,0)},uSunC:{value:new T.Color(1,1,1)},uWet:{value:0},uRain:{value:0},uNight:{value:0},uLut:{value:null},uFog:{value:new T.Vector4(.00016,.004,0,1)},
 uHm:{value:null},uSh:{value:null},uSvf:{value:null},uWorld:{value:new T.Vector4(0,0,1,1)},uLF:{value:null},uLFr:{value:new T.Vector4(0,0,1/512,1)},uShR:{value:new T.Vector2(200,240)},
 uHLp:{value:V3()},uHLd:{value:V3(0,0,1)},uHLi:{value:0},uNoise:{value:null},uAmb:{value:1},uFlash:{value:0},uRefl:{value:1},uPeak:{value:0}};
const GLSL_COMMON=`
varying vec3 vWP;
uniform float uTime,uWet,uRain,uNight,uHLi,uAmb,uFlash,uRefl,uPeak;uniform vec3 uSun,uSunC,uHLp,uHLd;uniform vec4 uFog,uWorld,uLFr;uniform vec2 uShR;
uniform sampler2D uLut,uHm,uSh,uSvf,uLF,uNoise;
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 lutUv(vec3 d){float e=asin(clamp(d.y,-1.,1.))/1.5707963;return vec2(atan(d.x,-d.z)*.15915494+.5,.5+.5*sign(e)*sqrt(abs(e)));}
vec3 skyCol(vec3 d){return texture2D(uLut,lutUv(d)).rgb;}
vec2 wUv(vec3 p){return(p.xz-uWorld.xy)*uWorld.zw;}
vec3 applyFog(vec3 c,vec3 wp){vec3 v=wp-cameraPosition;float d=length(v);vec3 r=v/d;float k=uFog.y;float y0=max(cameraPosition.y,0.);float f=abs(r.y)<1e-3?1.:(1.-exp(-clamp(d*r.y*k,-20.,20.)))/(r.y*k*d);
 float od=uFog.x*exp(-y0*k)*d*f+uFog.x*.12*d;float a=1.-exp(-od);vec3 fr=normalize(vec3(r.x,max(r.y,.025),r.z));vec3 fc=skyCol(fr);return mix(c,fc,a);}
`;
const LIGHT_POST=`
{ vec3 wn=normalize((vec4(geometryNormal,0.)*viewMatrix).xyz);
  // 街谷天空可視率
  vec2 wuv=wUv(vWP+wn*2.);vec3 svt=texture2D(uSvf,wuv).rgb;float svf=mix(svt.r,1.,smoothstep(0.,1.,(vWP.y-svt.b)/max(svt.g-svt.b,8.)));
  #ifdef NO_SVF
  svf=mix(svf,1.,.35);
  #endif
  if(min(wuv.x,wuv.y)<.002||max(wuv.x,wuv.y)>.998)svf=1.;/* 範圍外沒有資料，不可沿用邊緣值 */
  svf=mix(1.,svf,uAmb);
  reflectedLight.indirectDiffuse*=mix(svf*.70+.30,svf*.88+.12,uNight)*mix(vec3(1.74,1.40,.98),vec3(1.24,1.03,.80),uNight);reflectedLight.indirectDiffuse+=material.diffuseColor*uSunC*max(uSun.y,0.)*(1.-svf)*.052*vec3(1.,.92,.80);reflectedLight.indirectSpecular*=mix(svf,1.,.25);
  // 路燈/霓虹光場
  vec2 lu=(vWP.xz+wn.xz*1.6-uLFr.xy)*uLFr.z+.5;
  if(uLFr.w>0.&&lu.x>0.&&lu.x<1.&&lu.y>0.&&lu.y<1.){vec4 lf=texture2D(uLF,lu);float ed=smoothstep(.5,.42,max(abs(lu.x-.5),abs(lu.y-.5)));
   float hy=smoothstep(17.,3.5,vWP.y-(LFBASE));vec3 li=lf.rgb*hy*ed*uLFr.w*(.5+.5*max(wn.y,0.)+.12*wn.y);li*=.72/(1.+dot(li,vec3(.3,.6,.1))*.16);
   reflectedLight.directDiffuse+=li*material.diffuseColor*.31831;
   reflectedLight.directSpecular+=li*material.specularColor*(1.-material.roughness)*.35;}
  // 車頭燈
  if(uHLi>0.){vec3 lv=vWP-uHLp;float dl=length(lv);vec3 ld=lv/dl;vec3 rt=normalize(cross(uHLd,vec3(0.,1.,0.)));float ax=dot(ld,rt),ay=ld.y-uHLd.y,az=dot(ld,uHLd);
   float bx=exp(-ax*ax*9.),by=smoothstep(.055,-.02,ay)*exp(-max(-ay-.02,0.)*5.);float at=uHLi*bx*by*step(0.,az)/(1.+dl*dl*.0045);float nl=max(dot(wn,-ld),0.)*.85+.15*max(wn.y,0.);
   vec3 hc=vec3(1.,.95,.86)*at;reflectedLight.directDiffuse+=hc*nl*material.diffuseColor*.31831;}
  reflectedLight.directDiffuse+=material.diffuseColor*uFlash*vec3(.7,.8,1.)*(.4+.6*max(wn.y,0.));
}
`;
const SUN_FROM='directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;';
{ // 改寫太陽陰影：近景級聯 + 遠景高度圖陰影
  let s=T.ShaderChunk.lights_fragment_begin;if(!s.includes(SUN_FROM))console.warn('sun shadow chunk mismatch');
  T.ShaderChunk.lights_fragment_begin=s.replace(SUN_FROM,`{ vec2 fu=wUv(vWP);vec2 fs=vec2(1.);if(fu.x>0.&&fu.x<1.&&fu.y>0.&&fu.y<1.){vec2 sv=texture2D(uSh,fu).rg;fs=smoothstep(vec2(-3.,-3.),vec2(2.,2.),vWP.y+.6-sv);}
   float vd=-vViewPosition.z;vd=vViewPosition.z;float k=smoothstep(uShR.x,uShR.y,vd);float ns=vd<uShR.y?getSunShadow(sunShadowMap[i],sunLightShadow,UNROLLED_LOOP_INDEX):1.;directLight.color*=mix(ns*fs.y,fs.x,k);}`);
}
function patch(m,o={}){const key=(o.key||'std')+(o.nosvf?'n':'')+(o.base?'b':'');
  m.onBeforeCompile=sh=>{for(const k in U)sh.uniforms[k]=U[k];if(o.u)for(const k in o.u)sh.uniforms[k]=o.u[k];
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;uniform float uTime;\n'+(o.vp||'')).replace('#include <begin_vertex>','#include <begin_vertex>\n'+(o.vb||''))
     .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+(o.vn||''))
     .replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvWP=(modelMatrix*q).xyz;}\n'+(o.ve||''));
    let f=sh.fragmentShader.replace('#include <common>','#include <common>\n#define LFBASE '+(o.base||'svt.b')+'\n'+(o.nosvf?'#define NO_SVF\n':'')+GLSL_COMMON+(o.fp||''))
     .replace('#include <map_fragment>',(o.map!=null?o.map:'#include <map_fragment>'))
     .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(o.rough||''))
     .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(o.norm||''))
     .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+(o.emi||''))
     .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n'+(o.physical||''))
     .replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\n'+(o.ibl||''))
     .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+LIGHT_POST+(o.lp||''))
     .replace('#include <opaque_fragment>','#include <opaque_fragment>\n'+(o.out||''))
     .replace('#include <fog_fragment>','gl_FragColor.rgb=applyFog(gl_FragColor.rgb,vWP);'+(o.end||''));
    sh.fragmentShader=f;m.userData.sh=sh};
  m.customProgramCacheKey=()=>key;return m}
// ── 全螢幕工具
const FS={g:null,c:new T.OrthographicCamera(-1,1,1,-1,0,1),s:new T.Scene(),m:null};
{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));FS.m=new T.Mesh(g);FS.m.frustumCulled=false;FS.s.add(FS.m)}
const fsm=(frag,u,def={})=>new T.ShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,uniforms:u,defines:def,vertexShader:'out vec2 uv0;void main(){uv0=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'precision highp float;precision highp sampler2D;in vec2 uv0;layout(location=0) out vec4 o;\n'+frag});
function blit(mat,rt){FS.m.material=mat;GL.r.setRenderTarget(rt||null);GL.r.render(FS.s,FS.c)}
const mkRT=(w,h,o={})=>new T.WebGLRenderTarget(Math.max(1,w|0),Math.max(1,h|0),{type:T.HalfFloatType,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,...o});
const ATM=`
uniform vec3 uSun;uniform float uHaze,uOver,uNightG;
const float RE=6371e3,RA=6471e3;const vec3 BR=vec3(5.8,13.5,33.1)*1e-6,BO=vec3(.65,1.88,.085)*1e-6;
vec2 rs(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,h=b*b-c;if(h<0.)return vec2(-1.,-1.);h=sqrt(h);return vec2(-b-h,-b+h);}
vec3 dens(vec3 p){float h=max(length(p)-RE,0.);return vec3(exp(-h/8000.),exp(-h/1200.),max(0.,1.-abs(h-25000.)/15000.));}
vec3 tr(vec3 p,vec3 d){float L=rs(p,d,RA).y,ds=L/8.;vec3 od=vec3(0.);for(int i=0;i<8;i++)od+=dens(p+d*(float(i)+.5)*ds)*ds;return exp(-(BR*od.x+21e-6*uHaze*1.1*od.y+BO*od.z));}
vec3 atmo(vec3 d,vec3 s){vec3 p=vec3(0.,RE+60.,0.);vec2 g=rs(p,d,RE);float L=g.x>0.?g.x:rs(p,d,RA).y;float mu=dot(d,s);float pr=.0596831*(1.+mu*mu),gg=.78;float pm=.1193662*((1.-gg*gg)*(1.+mu*mu))/((2.+gg*gg)*pow(1.+gg*gg-2.*gg*mu,1.5));
 vec3 od=vec3(0.),sr=vec3(0.),sm=vec3(0.),ms=vec3(0.);float t0=0.;for(int i=0;i<20;i++){float t1=L*pow(float(i+1)/20.,1.7),ds=t1-t0;vec3 q=p+d*(t0+ds*.5);t0=t1;vec3 dn=dens(q);od+=dn*ds;vec3 a=exp(-(BR*od.x+21e-6*uHaze*1.1*od.y+BO*od.z));vec3 T=rs(q,s,RE).x>0.?vec3(0.):tr(q,s);sr+=a*T*dn.x*ds;sm+=a*T*dn.y*ds;ms+=a*(BR*dn.x+21e-6*uHaze*dn.y)*ds*max(0.,s.y+.12);}
 return sr*BR*pr+sm*21e-6*uHaze*pm+ms*vec3(.055,.062,.075);}
`;
function initGfx(){
  const cv=$('#gl');const r=GL.r=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',reversedDepthBuffer:true,stencil:false});
  r.outputColorSpace=T.LinearSRGBColorSpace;r.toneMapping=T.NoToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.info.autoReset=false;r.autoClear=false;r.debug.checkShaderErrors=false; /* 啟動完成後一次檢查，避免逐一同步等待 */
  GL.rev=r.capabilities.reversedDepthBuffer===true;GL.aniso=Math.min(8,r.capabilities.getMaxAnisotropy());
  GL.scene=new T.Scene();GL.cam=new T.PerspectiveCamera(62,1,.25,30000);
  GL.sun=new T.SunLight(0xffffff,4);GL.sun.castShadow=true;GL.sun.shadow.mapSize.set(Q.sh,Q.sh);GL.sun.shadow.camera.far=Q.shFar;GL.sun.shadow.camera.near=.5;GL.sun.shadow.bias=-.0004;GL.sun.shadow.normalBias=.11;GL.sun.shadow.radius=1.6;U.uShR.value.set(Q.shFar*.8,Q.shFar*.98);GL.scene.add(GL.sun);
  // 噪聲貼圖
  {const n=256,d=new Uint8Array(n*n*4),R=RNG(9);const oct=[];for(const f of[4,8,16,32,64]){const g=new Float32Array(f*f*2).map(()=>R());oct.push([f,g])}
   const smp=(f,g,x,y,o)=>{const u=x*f,v=y*f,i=u|0,j=v|0,a=u-i,b=v-j,s=a*a*(3-2*a),t=b*b*(3-2*b),q=(i,j)=>g[((j%f)*f+i%f)*2+o];return lerp(lerp(q(i,j),q(i+1,j),s),lerp(q(i,j+1),q(i+1,j+1),s),t)};
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=0,b=0,w=.5,c=0;oct.forEach(([f,g])=>{a+=w*smp(f,g,x/n,y/n,0);b+=w*smp(f,g,x/n,y/n,1);c+=w;w*=.55});const k=(y*n+x)*4;d[k]=a/c*255;d[k+1]=b/c*255;d[k+2]=R()*255;d[k+3]=R()*255}
   const t=U.uNoise.value=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true}
  // 天空 LUT
  GL.lut=mkRT(256,128);GL.lut.texture.wrapS=T.RepeatWrapping;U.uLut.value=GL.lut.texture;
  GL.mLut=fsm(ATM+`uniform float uTw;void main(){float az=(uv0.x-.5)*6.2831853;float s=uv0.y*2.-1.;float e=sign(s)*s*s*1.5707963;vec3 d=vec3(sin(az)*cos(e),sin(e),-cos(az)*cos(e));vec3 q=normalize(vec3(d.x,max(d.y,.006),d.z));vec3 c=atmo(q,uSun)*22.;
   float dn=smoothstep(-.12,.12,uSun.y);vec3 gry=vec3(dot(c,vec3(.3,.5,.2)));float zen=mix(1.,.62,smoothstep(0.,.9,q.y));vec3 ov=mix(vec3(.030,.030,.034),vec3(.62,.67,.73)*(.35+.65*max(uSun.y,0.))*1.15,dn)*zen;c=mix(c,ov,uOver*.93);
   vec3 ng=vec3(.0035,.006,.0135)*(1.+.8*q.y)+vec3(.052,.030,.020)*exp(-q.y*7.)*(1.+uOver*1.4)+vec3(.012,.008,.010)*exp(-q.y*2.2);c+=ng*uNightG;
   if(d.y<0.)c*=mix(1.,.35,smoothstep(0.,-.3,d.y));o=vec4(max(c,0.),1.);}`,{uSun:U.uSun,uHaze:{value:1},uOver:{value:0},uNightG:{value:0},uTw:{value:0}});
  // 天空球
  const sm=GL.skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:true,uniforms:{...U,uCov:{value:.5},uDisk:{value:1},uMoon:{value:V3(0,.5,-1)},uEnv:{value:0}},
   vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p;'+(GL.rev?'gl_Position.z=1e-7*p.w;':'gl_Position.z=p.w*.9999999;')+'}',
   fragmentShader:'uniform float uCov,uDisk,uEnv;uniform vec3 uMoon;varying vec3 vD;\n'+GLSL_COMMON.replace('varying vec3 vWP;','')+`
   float fbm(vec2 p){float a=0.,w=.55;for(int i=0;i<4;i++){a+=w*texture2D(uNoise,p).r;p=p*2.13+.37;w*=.5;}return a;}
   // 平滑插值取樣：避免雙線性放大時的菱形格紋
   float sn(vec2 p){p=p*256.+.5;vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture2D(uNoise,(i+f-.5)/256.).r;}
   float cb(vec2 q){return sn(q)*.52+sn(q*2.07+.31)*.27+sn(q*4.31+.77)*.14+sn(q*9.1+.13)*.07;}
   void main(){vec3 d=normalize(vD);vec3 c=skyCol(d);float day=smoothstep(-.1,.12,uSun.y);float mu=dot(d,uSun);
    if(d.y>-.02){
     vec3 g=floor(d*190.);float sh_=h21(g.xy+g.z*17.3);float st=step(.9965,sh_)*smoothstep(.30,.05,length(d-normalize(g+.5))*190.)*(.35+1.6*fract(sh_*7919.));c+=st*vec3(.9,.95,1.)*.55*(1.-day)*smoothstep(.05,.4,d.y)*(1.-uCov)*(.6+.4*sin(uTime*3.+h21(g.yz)*40.))*(1.-uEnv);
     float md=dot(d,uMoon);c+=(smoothstep(.99985,.99991,md)*vec3(2.2,2.15,2.)*(.75+.25*texture2D(uNoise,d.xy*9.).r)+vec3(.10,.11,.14)*pow(max(md,0.),900.))*(1.-day)*(1.-uCov*.8);
     float sd=smoothstep(.99990,.99996,mu);c+=uSunC*sd*60.*uDisk*(1.-smoothstep(.6,.95,uCov));
     vec2 w=vec2(uTime*.0011,uTime*.0007);float th=mix(.572,.345,uCov);vec2 so=uSun.xz/(max(uSun.y,0.)+.55);
     vec3 amb=skyCol(normalize(vec3(-uSun.x*.4,.75,-uSun.z*.4)))*1.05+skyCol(vec3(d.x,.08,d.z))*.30;float ph=.34+.55*pow(max(mu,0.),4.)+1.3*pow(max(mu,0.),24.);
     // 卷雲：高空薄層，順風拉長
     {vec2 p=mat2(.83,.55,-.55,.83)*(d.xz/(d.y+.16));vec2 q=p*vec2(.045,.17)+w*.4;q+=(vec2(sn(p*.06),sn(p*.06+.37))-.5)*.16;float n=sn(q)*.5+sn(q*2.3+.2)*.28+sn(q*5.1+.6)*.22;float ci=smoothstep(.47,.64,n)*smoothstep(.44,.56,sn(p*.03+.71))*.55*(1.-uCov);c=mix(c,amb*.85+uSunC*(.45+ph*.5),ci*smoothstep(.03,.25,d.y));}
     // 積雲：薄板內 9 層取樣，底平頂蓬；朝太陽方向取樣算自陰影
     float tr=1.;vec3 ac=vec3(0.);
     for(int i=0;i<9;i++){float h=(float(i)+.5)/9.;vec2 q=d.xz*(1.+h*.16)/(d.y+.075)*.095+w;
      float n=cb(q);float pr=th+.085*pow(h,1.5)+.02*smoothstep(.14,.0,h);if(n<pr-.035)continue;
      float de=sn(q*13.7+h*.21)*.6+sn(q*31.+.4)*.4;
      float den=smoothstep(0.,.030,n-pr-(de-.46)*.19*mix(.5,1.25,h));if(den<=0.)continue;
      float l=max(cb(q+so*.018)-th-.05*h,0.)+max(cb(q+so*.05)-th-.08*h,0.)*.7;
      float li=exp(-l*17.)*mix(.50,1.,h);
      vec3 cc=amb*mix(.50,1.02,h)*mix(1.,.62,uCov)+uSunC*li*(.55+ph)*1.35*mix(1.,.06,smoothstep(.55,1.,uCov));
      float k=den*.48;ac+=cc*k*tr;tr*=1.-k;if(tr<.03)break;}
     ac+=(vec3(.045,.028,.02)*(1.-day)*(.35+uCov)+uFlash*vec3(.5,.6,.9)*.6)*(1.-tr);
     float hz=smoothstep(.0,.10,d.y);c=mix(c,c*tr+ac,hz);}
    gl_FragColor=vec4(c,1.);}`});
  GL.sky=new T.Mesh(new T.IcosahedronGeometry(100,4),sm);GL.sky.frustumCulled=false;GL.sky.renderOrder=900;GL.scene.add(GL.sky);
  GL.envScene=new T.Scene();const s2=new T.Mesh(GL.sky.geometry,sm.clone());s2.material.uniforms={...sm.uniforms,uDisk:{value:.0},uEnv:{value:1}};GL.envScene.add(s2);GL.envSky=s2;
  GL.pm=new T.PMREMGenerator(r);
  initPost();resize();addEventListener('resize',resize)}
let ENVT=null;
function updateSky(force){const w=GL.w;U.uSun.value.copy(w.sun);const key=[w.sun.x,w.sun.y,w.sun.z,w.over,w.haze].map(v=>v.toFixed(3)).join();if(key===GL.lk&&!force)return;GL.lk=key;
  GL.mLut.uniforms.uHaze.value=w.haze;GL.mLut.uniforms.uOver.value=w.over;GL.mLut.uniforms.uNightG.value=U.uNight.value;blit(GL.mLut,GL.lut);
  const ek=[w.sun.x,w.sun.y,w.over].map(v=>v.toFixed(2)).join();if(ek!==GL.ek||force){GL.ek=ek;const old=ENVT;ENVT=GL.pm.fromScene(GL.envScene,0,.1,1000,{size:128});GL.scene.environment=ENVT.texture;GL.scene.environmentIntensity=1;old?.dispose()}}
// 太陽/月亮/曝光
function setTimeOfDay(h,over,haze){ // h: 0-24
  const w=GL.w??={sun:V3(),over:0,haze:1,h:0};w.h=h;w.over=over;w.haze=haze;const a=(h-12)/12*PI;const dec=.12,lat=25.04*PI/180;
  const sinE=Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(a);const E=Math.asin(sinE);let az=Math.atan2(Math.sin(a),Math.cos(a)*Math.sin(lat)-Math.tan(dec)*Math.cos(lat)); // 由南起算，向西為正
  const sx=-Math.sin(az)*Math.cos(E),sz=Math.cos(az)*Math.cos(E);w.sun.set(sx,Math.sin(E),sz).normalize();
  const day=sstep(-.06,.1,sinE);U.uNight.value=1-sstep(-.07,.09,sinE);U.uPeak.value=(h>=7&&h<=9.5||h>=17&&h<=19.5)?1:0;
  // 直射光色（大氣透射近似）
  const m=1/(Math.max(sinE,0)+.15*Math.pow(Math.max(3.9+E*57.3,.5),-1.253));const t=[.045+.02*haze,.10+.028*haze,.235+.04*haze].map(k=>Math.exp(-k*m));const sc=U.uSunC.value.setRGB(t[0],t[1],t[2]);
  const vis=(1-over*.97)*sstep(-.02,.05,sinE);const L=GL.sun;
  if(sinE>-.03){L.position.copy(w.sun).multiplyScalar(100);if(L.position.y<4)L.position.y=4;L.color.copy(sc);L.intensity=5.4*vis;U.uSunC.value.multiplyScalar(vis)}
  else{L.position.set(45,72,-52);L.color.setRGB(.55,.68,1);L.intensity=.16*(1-over);U.uSunC.value.setRGB(0,0,0)}
  GL.skyMat.uniforms.uMoon.value.set(45,72,-52).normalize();GL.shDir=L.position.clone().normalize();
  GL.expo=lerp(1.75,.98,day)*lerp(1,1.12,over*day);if(sinE>-.06&&sinE<.18)GL.expo*=1.15}
// ── 後製
const RECON=`uniform mat4 uIP,uIV;uniform sampler2D tD;
vec3 vpos(vec2 u,float d){vec4 p=uIP*vec4(u*2.-1.,`+'REVZ'+`,1.);return p.xyz/p.w;}
`;
const recon=()=>RECON.replace('REVZ',GL.rev?'d':'d*2.-1.');
function initPost(){const P=GL.P={};const c=GL.rev?'d<=1e-7':'d>=.9999999';
  const cu=P.cu={uIP:{value:new T.Matrix4()},uIV:{value:new T.Matrix4()},uVP:{value:new T.Matrix4()},uPV:{value:new T.Matrix4()},uPr:{value:new T.Matrix4()},tD:{value:null},tC:{value:null},uRes:{value:new T.Vector2()},uCar:{value:new T.Matrix4()},uCarS:{value:V3(1.3,1.5,2.7)},uF:{value:0},uTime:U.uTime,uLut:U.uLut,uRain:U.uRain,uNoise:U.uNoise,uCP:{value:V3()}};
  const LUTF=`uniform sampler2D uLut;vec3 skyCol(vec3 d){float e=asin(clamp(d.y,-1.,1.))/1.5707963;return texture(uLut,vec2(atan(d.x,-d.z)*.15915494+.5,.5+.5*sign(e)*sqrt(abs(e)))).rgb;}\n`;
  P.ao=fsm(recon()+`uniform mat4 uPr;uniform vec2 uRes;uniform float uF;
   float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
   void main(){float d=texture(tD,uv0).r;if(${c}){o=vec4(1.,0.,0.,1.);return;}vec3 p=vpos(uv0,d);float z=-p.z;if(z>220.){o=vec4(1.,z,0.,1.);return;}
   vec2 px=1./uRes;vec3 a=vpos(uv0+vec2(px.x,0.),texture(tD,uv0+vec2(px.x,0.)).r)-p,b=p-vpos(uv0-vec2(px.x,0.),texture(tD,uv0-vec2(px.x,0.)).r);vec3 e=vpos(uv0+vec2(0.,px.y),texture(tD,uv0+vec2(0.,px.y)).r)-p,f=p-vpos(uv0-vec2(0.,px.y),texture(tD,uv0-vec2(0.,px.y)).r);
   vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(e.z)<abs(f.z)?e:f;vec3 n=normalize(cross(dx,dy));float R=1.1+z*.022;float rs=R*uPr[1][1]*.5/z;float occ=0.;float j=ign(gl_FragCoord.xy)*6.2831;
   for(int i=0;i<10;i++){float fi=(float(i)+.5)/10.;float an=j+float(i)*2.3999;vec2 u=uv0+vec2(cos(an)*uRes.y/uRes.x,sin(an))*rs*fi;vec3 q=vpos(u,texture(tD,u).r)-p;float l2=dot(q,q);occ+=max(0.,dot(n,q)/sqrt(l2+1e-4)-.12)*max(0.,1.-l2/(R*R*1.6));}
   o=vec4(clamp(1.-occ/10.*2.5,0.,1.),z,0.,1.);}`,{...cu});
  P.ssr=fsm(recon()+LUTF+`uniform sampler2D tC,uNoise;uniform mat4 uPr;uniform vec2 uRes;uniform vec3 uCP,uSun,uSunC;uniform float uTime,uRain,uNight,uCov;
   float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
   float boxM(vec2 p,vec2 a,vec2 b){vec2 s=step(a,p)*step(p,b);return s.x*s.y;}
   void main(){vec4 s=texture(tC,uv0);float wet=clamp((.62-s.a)/.6,0.,1.);if(wet<.02){o=vec4(0.);return;}float d=texture(tD,uv0).r;if(${c}){o=vec4(0.);return;}vec3 p=vpos(uv0,d);vec3 wp=(uIV*vec4(p,1.)).xyz;
   float wat=step(wp.y,-1.4);float ds=length(p);vec2 wn;
   if(wat>0.){
    vec2 q=wp.xz;float wSea=min(smoothstep(-5456.,-5656.,wp.z)+smoothstep(2320.,2600.,wp.z)*smoothstep(2200.,2600.,wp.x),1.);
    float wLake=min(boxM(q,vec2(2580.,-2156.),vec2(2840.,-1896.))+boxM(q,vec2(1620.,-2186.),vec2(1880.,-1986.))+boxM(q,vec2(2200.,-170.),vec2(2390.,-40.))+boxM(q,vec2(-470.,-2156.),vec2(-320.,-1996.)),1.);
    vec2 a=texture(uNoise,q*.020+uTime*vec2(.007,.005)).rg-.5,b=texture(uNoise,q*.076-uTime*vec2(.013,-.015)).rg-.5,c2=texture(uNoise,q*.24+uTime*vec2(-.021,.017)).rg-.5;
    float gust=smoothstep(.26,.74,texture(uNoise,q*.0028+uTime*.0004).r),calm=mix(mix(.78,1.48,gust),.56,wLake);
    wn=(a*.105+b*.072+c2*.042*exp(-ds*.008))*calm/(1.+ds*.0011);
    if(wSea>0.){float q1=dot(q,vec2(.196,.112))+uTime*1.35+a.x*4.5,q2=dot(q,vec2(-.13,.33))+uTime*1.75+a.y*5.5;wn=mix(wn,wn*1.2+(vec2(.87,.50)*cos(q1)*.095+vec2(-.37,.93)*cos(q2)*.068)/(1.+ds*.0018),wSea);}
   }else{vec2 n=texture(uNoise,wp.xz*.045).rg-.5,nd=texture(uNoise,wp.xz*.61).rg-.5;wn=(nd*.028+n*.012)*(1.+uRain)/(1.+ds*.012);}
   vec3 N=normalize(vec3(wn.x,1.,wn.y));vec3 V=normalize(wp-uCP);vec3 R=reflect(V,N);if(R.y<.008)R.y=.008;R=normalize(R);vec3 r=mat3(transpose(mat3(uIV)))*R;
   vec3 col=skyCol(R);
   float wSea2=wat*min(smoothstep(-5456.,-5656.,wp.z)+smoothstep(2320.,2600.,wp.z)*smoothstep(2200.,2600.,wp.x),1.);
   float wLake2=wat*min(boxM(wp.xz,vec2(2580.,-2156.),vec2(2840.,-1896.))+boxM(wp.xz,vec2(1620.,-2186.),vec2(1880.,-1986.))+boxM(wp.xz,vec2(2200.,-170.),vec2(2390.,-40.))+boxM(wp.xz,vec2(-470.,-2156.),vec2(-320.,-1996.)),1.);
   if(wat>0.){float hz=smoothstep(0.,.14,R.y);vec2 cq=R.xz/(R.y+.085)*.095+vec2(uTime*.0011,uTime*.0007);
    float cn=texture(uNoise,cq).r*.58+texture(uNoise,cq*2.15+.31).r*.28+texture(uNoise,cq*4.7+.73).r*.14;
    float th=mix(.56,.35,uCov),cd=smoothstep(th-.04,th+.12,cn)*hz;
    vec3 amb=skyCol(normalize(vec3(-uSun.x*.4,.75,-uSun.z*.4)))+skyCol(vec3(R.x,.08,R.z))*.28;
    vec3 cc=amb*mix(.88,.58,uCov)+uSunC*mix(.72,.08,smoothstep(.55,1.,uCov))*(.6+.4*max(dot(R,uSun),0.));
    col=mix(col,cc,cd*.75*(1.-uNight*.7));}
   float j=ign(gl_FragCoord.xy);float t=.25+ds*.012;float hit=0.;vec2 hu=vec2(0.);float st=.35+ds*.018;t+=st*j;float pt=0.;
   int NS=wat>0.?44:34;
   for(int i=0;i<44;i++){if(i>=NS)break;vec3 q=p+r*t;if(q.z>-.1)break;vec4 cp=uPr*vec4(q,1.);vec2 u=cp.xy/cp.w*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float zd=vpos(u,texture(tD,u).r).z;float df=zd-q.z;float tk=wat>0.?st*2.4+.95:st*2.2+.6;if(df>0.&&df<tk){float lo=pt,hi=t;for(int k=0;k<5;k++){float m=(lo+hi)*.5;vec3 w=p+r*m;vec4 cw=uPr*vec4(w,1.);vec2 uu=cw.xy/cw.w*.5+.5;if(vpos(uu,texture(tD,uu).r).z>w.z)hi=m;else lo=m;hu=uu;}hit=1.;break;}pt=t;t+=st;st*=1.125;}
   if(hit>0.){vec2 e=smoothstep(vec2(0.),vec2(.06),hu)*smoothstep(vec2(0.),vec2(.06,.12),1.-hu);vec3 h=min(texture(tC,hu).rgb,vec3(24.));float k=e.x*e.y,dk=smoothstep(.25,.95,dot(h,vec3(1.))/max(dot(col,vec3(1.)),1e-3));k*=mix(mix(.60,.0,smoothstep(12.,45.,ds)),1.,max(dk,wat));col=mix(col,h,k);}
   if(wat>0.){vec3 H=normalize(uSun-V);float ndh=max(dot(N,H),0.);float glt=(pow(ndh,620.)*14.+pow(ndh,90.)*.85)*(1.-hit*.88)*smoothstep(.02,.15,uSun.y)*(1.-smoothstep(.55,.92,uCov));col+=uSunC*glt;}
   float ndv=max(dot(-V,N),0.);
   float fRiv=clamp(.035+.66*pow(1.-ndv,3.8),0.,.72),fLak=clamp(.04+.72*pow(1.-ndv,4.0),0.,.78),fSea=clamp(.025+.46*pow(1.-ndv,4.2),0.,.50);
   float F=wat>0.?mix(mix(fRiv,fLak,wLake2),fSea,wSea2):(.028+.972*pow(1.-ndv,5.))*.9;o=vec4(col,clamp(F*wet,0.,.88));}`,{...cu,uSun:U.uSun,uSunC:U.uSunC,uNight:U.uNight,uCov:GL.skyMat.uniforms.uCov});
  P.comp=fsm(recon()+`uniform sampler2D tC,tAO,tR;uniform vec2 uRes,uHR;uniform mat4 uPV,uCar;uniform vec3 uCarS;uniform float uMB,uAOk,uSSR;
   void main(){vec4 c=texture(tC,uv0);float d=texture(tD,uv0).r;vec3 p=vpos(uv0,d);float z=-p.z;vec2 h=1./uHR;
    if(uAOk>0.&&z<220.){float a=0.,w=0.;for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++){vec2 t=texture(tAO,uv0+(vec2(i,j)-.5)*h).rg;float k=1./(.02*z+abs(t.g-z)+.02);a+=t.r*k;w+=k;}a/=w;c.rgb*=mix(1.,a,uAOk*smoothstep(220.,120.,z));}
    if(uSSR>0.&&c.a<.62){vec4 r=vec4(0.);float w=0.;for(int i=-2;i<=2;i++){vec4 t=texture(tR,uv0+vec2(float(i&1)*.4-.2,float(i)*.65)*h);float k=step(.001,t.a);r+=t*k;w+=k;}if(w>.001)r/=w;else r=texture(tR,uv0);c.rgb=c.rgb*(1.-r.a)+r.rgb*r.a;}
    o=vec4(min(c.rgb,vec3(60.)),1.);}`,{...cu,tAO:{value:null},tR:{value:null},uHR:{value:new T.Vector2()},uMB:{value:0},uAOk:{value:.85},uSSR:{value:1}});
  P.mb=fsm(recon()+`uniform sampler2D tC;uniform mat4 uPV,uCar;uniform vec3 uCarS;uniform float uMB;uniform vec2 uRes;
   float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
   void main(){vec3 c=texture(tC,uv0).rgb;float d=texture(tD,uv0).r;vec4 w=uIV*vec4(vpos(uv0,max(d,1e-6)),1.);vec3 l=abs((uCar*w).xyz);if(all(lessThan(l,uCarS))){o=vec4(c,1.);return;}
    vec4 q=uPV*w;vec2 v=(uv0-(q.xy/q.w*.5+.5))*uMB;float m=length(v*uRes);v*=min(1.,26./max(m,1e-3));if(m<.8){o=vec4(c,1.);return;}
    float j=ign(gl_FragCoord.xy)-.5,W=1.;for(int i=0;i<7;i++){vec2 u=uv0+v*((float(i)+j)/7.-.5);float dd=texture(tD,u).r;vec3 lw=abs((uCar*uIV*vec4(vpos(u,max(dd,1e-6)),1.)).xyz);float k=all(lessThan(lw,uCarS))?0.:1.;c+=texture(tC,u).rgb*k;W+=k;}o=vec4(c/W,1.);}`,{...cu,uMB:{value:0}});
  P.dn=fsm(`uniform sampler2D tC;uniform vec2 uPx;uniform float uTh;void main(){vec3 s=texture(tC,uv0).rgb*4.;s+=texture(tC,uv0+uPx*vec2(1.,1.)).rgb+texture(tC,uv0+uPx*vec2(-1.,1.)).rgb+texture(tC,uv0+uPx*vec2(1.,-1.)).rgb+texture(tC,uv0-uPx).rgb;s/=8.;if(uTh>0.){float l=max(s.r,max(s.g,s.b));s*=smoothstep(uTh*.55,uTh*2.2,l);s=min(s,vec3(18.));}o=vec4(s,1.);}`,{tC:{value:null},uPx:{value:new T.Vector2()},uTh:{value:0}});
  P.up=fsm(`uniform sampler2D tC;uniform vec2 uPx;uniform float uK;void main(){vec3 s=(texture(tC,uv0+uPx*vec2(-2.,0.)).rgb+texture(tC,uv0+uPx*vec2(2.,0.)).rgb+texture(tC,uv0+uPx*vec2(0.,2.)).rgb+texture(tC,uv0+uPx*vec2(0.,-2.)).rgb)+2.*(texture(tC,uv0+uPx).rgb+texture(tC,uv0-uPx).rgb+texture(tC,uv0+uPx*vec2(1.,-1.)).rgb+texture(tC,uv0+uPx*vec2(-1.,1.)).rgb);o=vec4(s/12.*uK,1.);}`,{tC:{value:null},uPx:{value:new T.Vector2()},uK:{value:1}});P.up.blending=T.AdditiveBlending;P.up.transparent=true;
  P.fin=fsm(`uniform sampler2D tC,tB,uNoise;uniform sampler2D tL;uniform float uKey,uAE;uniform float uEx,uTime,uSpd,uFade,uRain,uBl,uSat,uDof,uLens;uniform vec2 uRes;uniform vec3 uTint;uniform float uNightK;
   vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.432951)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
   float drop(vec2 u,out vec2 n){vec2 g=u*vec2(uRes.x/uRes.y,1.)*7.;vec2 i=floor(g),f=fract(g)-.5;vec4 r=texture(uNoise,(i+.5)/256.*7.13+.1);float t=fract(uTime*.13+r.b*7.);vec2 q=f-(r.ra-.5)*.6-vec2(0.,(t-.5)*.18);float s=.13*r.a*smoothstep(1.,.2,t);float d=length(q*vec2(1.,.8));n=q/max(s,1e-3);return step(.45,r.b)*smoothstep(s,s*.7,d);}
   void main(){vec2 u=uv0,c=u-.5;float r2=dot(c,c);vec2 dn=vec2(0.);float dr=0.;if(uLens>0.){dr=drop(u,dn)*uLens;u-=dn*.035*dr;}
    vec2 px=1./uRes;vec3 k;float ca=(.0011+uSpd*.0032)*r2*4.;k.r=texture(tC,u-c*ca).r;k.g=texture(tC,u).g;k.b=texture(tC,u+c*ca).b;
    vec3 n4=texture(tC,u+vec2(px.x,0.)).rgb+texture(tC,u-vec2(px.x,0.)).rgb+texture(tC,u+vec2(0.,px.y)).rgb+texture(tC,u-vec2(0.,px.y)).rgb;vec3 sh=k+(k-n4*.25)*.32;k=max(mix(k,sh,step(max(k.r,max(k.g,k.b)),6.)),0.);
    if(uSpd>.02){vec3 z=k;for(int i=1;i<5;i++)z+=texture(tC,u-c*float(i)*.011*uSpd*smoothstep(.02,.25,r2)).rgb;k=z/5.;}
    vec3 b=texture(tB,u).rgb;k+=b*uBl;k*=uEx*mix(1.,clamp(pow(uKey/exp(texture(tL,vec2(.5)).r),.50),.80,2.3),uAE);k*=mix(vec3(1.),uTint,.5);
    {float L=dot(k,vec3(.2126,.7152,.0722));k*=1.+.9*exp(-L*14.);}k=aces(k*1.05);float l=dot(k,vec3(.2126,.7152,.0722));k=mix(vec3(l),k,uSat);k=mix(k,k*k*(3.-2.*k),.08);k+=vec3(-.004,.0,.010)*(1.-l)*(1.-l);
    k*=1.-smoothstep(.12,.62,r2)*.42;k=pow(max(k,0.),vec3(1./2.2));k+=(fract(sin(dot(gl_FragCoord.xy+fract(uTime)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;o=vec4(k*uFade,1.);}`,
   {tC:{value:null},tB:{value:null},uNoise:U.uNoise,tL:{value:null},uKey:{value:.20},uAE:{value:1},uEx:{value:1},uTime:U.uTime,uSpd:{value:0},uFade:{value:1},uRain:U.uRain,uBl:{value:.09},uSat:{value:1.12},uDof:{value:0},uLens:{value:0},uRes:{value:new T.Vector2()},uTint:{value:V3(1,1,1)},uNightK:U.uNight});
  P.ad=fsm(`uniform sampler2D tC,tP;uniform float uK;void main(){float s=0.,w=0.;for(int i=0;i<12;i++)for(int j=0;j<8;j++){vec2 u=(vec2(i,j)+.5)/vec2(12.,8.);vec2 c=(u-vec2(.5,.40))*vec2(1.3,1.7);float k=exp(-dot(c,c)*2.2);s+=k*log(clamp(dot(texture(tC,u).rgb,vec3(.21,.71,.08)),2e-3,4.));w+=k;}float v=s/w,p=texture(tP,vec2(.5)).r;o=vec4(mix(p,v,uK),0.,0.,1.);}`,{tC:{value:null},tP:{value:null},uK:{value:1}});GL.ad=[mkRT(1,1),mkRT(1,1)];GL.adI=0;GL.adN=0}
function resize(){const W=innerWidth,H=innerHeight,pr=Math.min(devicePixelRatio||1,1.5)*Q.px*(GL.dyn||1);const w=Math.max(320,Math.round(W*pr)),h=Math.max(200,Math.round(H*pr));if(GL.W===w&&GL.H===h)return;GL.W=w;GL.H=h;const r=GL.r;r.setPixelRatio(1);r.setSize(w,h,false);
  for(const k of['main','comp','mbR','aoR','ssrR'])GL[k]?.dispose();GL.bl?.forEach(b=>b.dispose());
  const dt=new T.DepthTexture(w,h,T.FloatType);dt.format=T.DepthFormat;GL.main=mkRT(w,h,{depthBuffer:true,samples:Q.msaa,depthTexture:dt});
  GL.comp=mkRT(w,h);GL.mbR=mkRT(w,h);const hw=w>>1,hh=h>>1;GL.aoR=mkRT(hw,hh);GL.ssrR=mkRT(hw,hh);GL.bl=[];let a=hw,b=hh;for(let i=0;i<6&&b>8;i++){GL.bl.push(mkRT(a,b));a>>=1;b>>=1}
  GL.cam.aspect=W/H;GL.cam.updateProjectionMatrix()}
const FXs={mb:0,spd:0,fade:1,lens:0,sat:1.12,carM:new T.Matrix4()};
function renderFrame(dt,scene=GL.scene){const r=GL.r,P=GL.P,cu=P.cu,cam=GL.cam;r.info.reset();cam.updateMatrixWorld();
  GL.preRender?.(dt);
  const ssr=!!(Q.ssr&&scene===GL.scene&&(U.uWet.value>.02||(typeof WD!=='undefined'&&WD.water&&WD.water.visible)));
  U.uRefl.value=ssr?1:0;
  r.setRenderTarget(GL.main);r.setClearColor(0,1);r.clear();r.render(scene,cam);
  cu.uPV.value.copy(GL.prevVP||cu.uVP.value);cu.uIP.value.copy(cam.projectionMatrixInverse);cu.uIV.value.copy(cam.matrixWorld);cu.uPr.value.copy(cam.projectionMatrix);cu.uVP.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);if(!GL.prevVP){GL.prevVP=new T.Matrix4();cu.uPV.value.copy(cu.uVP.value)}
  cu.uCP.value.copy(cam.position);cu.tD.value=GL.main.depthTexture;cu.uRes.value.set(GL.W,GL.H);cu.uCar.value.copy(FXs.carM).invert();
  const hr=new T.Vector2(GL.aoR.width,GL.aoR.height);
  cu.tC.value=GL.main.texture;if(Q.ao)blit(P.ao,GL.aoR);if(ssr)blit(P.ssr,GL.ssrR);
  const c=P.comp.uniforms;c.tAO.value=GL.aoR.texture;c.tR.value=GL.ssrR.texture;c.uHR.value.copy(hr);c.uAOk.value=Q.ao?.9:0;c.uSSR.value=ssr?1:0;blit(P.comp,GL.comp);let src=GL.comp;
  if(Q.mb&&FXs.mb>0){cu.tC.value=GL.comp.texture;P.mb.uniforms.uMB.value=FXs.mb;blit(P.mb,GL.mbR);src=GL.mbR}
  {const i=GL.adI^=1,a=P.ad.uniforms;a.tC.value=src.texture;a.tP.value=GL.ad[i^1].texture;a.uK.value=GL.adN++<3?1:1-Math.exp(-Math.min(dt||.016,.1)*1.7);blit(P.ad,GL.ad[i]);P.fin.uniforms.tL.value=GL.ad[i].texture;P.fin.uniforms.uAE.value=1-.8*U.uNight.value}
  let s=src;P.dn.uniforms.uTh.value=lerp(1.6,.42,U.uNight.value);for(const b of GL.bl){P.dn.uniforms.tC.value=s.texture;P.dn.uniforms.uPx.value.set(1/s.width,1/s.height);blit(P.dn,b);P.dn.uniforms.uTh.value=0;s=b}
  for(let i=GL.bl.length-1;i>0;i--){P.up.uniforms.tC.value=GL.bl[i].texture;P.up.uniforms.uPx.value.set(1/GL.bl[i].width,1/GL.bl[i].height);P.up.uniforms.uK.value=1;blit(P.up,GL.bl[i-1])}
  const f=P.fin.uniforms;f.tC.value=src.texture;f.tB.value=GL.bl[0].texture;f.uRes.value.set(GL.W,GL.H);f.uEx.value=GL.expo;f.uSpd.value=FXs.spd;f.uFade.value=FXs.fade;f.uLens.value=FXs.lens;f.uSat.value=FXs.sat;f.uBl.value=lerp(.05,.13,U.uNight.value);blit(P.fin,null);
  GL.prevVP.copy(cu.uVP.value)}
