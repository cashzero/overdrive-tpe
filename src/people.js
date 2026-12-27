// ───────── 行人：骨架動畫實例＋人行道走道 ─────────
// 走道只鋪在與 OCC 佔用表完全不相交的帶狀空間；同一走道上的人以相同速度繞行，互相不會碰到
const PPL={on:0, /* 路人暫時移除，改 1 恢復 */
R0:38,R1:Math.min(165,Q.det*.95),T:0,side_:new Map(),q:[],act:[],LANE:.46,CR:.90,
  async load(){const J=await asset('people.json','json'),buf=await asset('people.bin','buf'),ab=buf.buffer||buf,o0=buf.byteOffset||0;this.F=J.F;this.C=J.c;
    const im=await createImageBitmap(new Blob([await asset('tex/people.webp')],{type:'image/webp'}),{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'});const tx=new T.Texture(im);tx.flipY=false;tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=Math.min(4,GL.aniso);tx.needsUpdate=true;TX.pplT=tx;
    const nb=Math.max(...J.c.map(c=>c.nb)),rows=J.c.length*J.F*4,BT=new Float32Array(nb*3*rows*4);
    J.c.forEach((c,ci)=>{const a=new Int16Array(ab,o0+c.a,J.F*4*c.nb*12);for(let f=0;f<J.F*4;f++)for(let b=0;b<c.nb;b++)for(let r=0;r<3;r++)for(let k=0;k<4;k++)BT[(((ci*J.F*4+f)*nb+b)*3+r)*4+k]=a[(f*c.nb+b)*12+r*4+k]/(k<3?32767:10000)});
    const bt=new T.DataTexture(BT,nb*3,rows,T.RGBAFormat,T.FloatType);bt.minFilter=bt.magFilter=T.NearestFilter;bt.needsUpdate=true;
    const SK=`attribute vec4 aB,aW,aX;uniform sampler2D tBn;
     mat4 bnM(float b,float r){int x=int(b+.5)*3,y=int(r+.5);return transpose(mat4(texelFetch(tBn,ivec2(x,y),0),texelFetch(tBn,ivec2(x+1,y),0),texelFetch(tBn,ivec2(x+2,y),0),vec4(0.,0.,0.,1.)));}
     mat4 skM(){mat4 a=bnM(aB.x,aX.x)*aW.x+bnM(aB.y,aX.x)*aW.y+bnM(aB.z,aX.x)*aW.z,b=bnM(aB.x,aX.y)*aW.x+bnM(aB.y,aX.y)*aW.y+bnM(aB.z,aX.y)*aW.z;return a*(1.-aX.z)+b*aX.z;}\n`;
    const u={tBn:{value:bt}};const mat=this.mat=patch(new T.MeshStandardMaterial({roughness:.84,map:tx,alphaTest:.38,side:T.DoubleSide}),{key:'ppl',nosvf:1,u,vp:SK+`varying vec3 vTi;
     const vec3 PT[12]=vec3[12](vec3(.92,.91,.88),vec3(.10,.11,.13),vec3(.16,.24,.42),vec3(.62,.60,.56),vec3(.44,.10,.10),vec3(.30,.42,.36),vec3(.78,.66,.44),vec3(.34,.46,.62),vec3(.80,.50,.48),vec3(.22,.22,.24),vec3(.86,.84,.74),vec3(.40,.34,.46));
     const vec3 PP[8]=vec3[8](vec3(1.),vec3(1.35,.92,.82),vec3(.82,.98,1.25),vec3(.62,.62,.64),vec3(1.2,1.12,.86),vec3(1.28,.84,1.02),vec3(.86,1.12,.92),vec3(1.3,1.3,1.28));
     const vec3 PB[6]=vec3[6](vec3(.13,.13,.15),vec3(.18,.22,.32),vec3(.44,.38,.30),vec3(.28,.28,.29),vec3(.60,.56,.48),vec3(.10,.10,.11));`,
     vn:'mat4 sk_=skM();objectNormal=mat3(sk_)*objectNormal;',vb:'transformed=(sk_*vec4(transformed,1.)).xyz;{vec2 h=fract(sin(aX.w*vec2(127.1,311.7))*43758.5453);vTi=aB.w<.5?vec3(1.):aB.w<1.5?PT[int(h.x*11.99)]:aB.w<2.5?PB[int(h.y*5.99)]:PP[int(h.x*7.99)];}',fp:'varying vec3 vTi;',map:'#include <map_fragment>\ndiffuseColor.rgb*=vTi;'});
    const dp=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});dp.onBeforeCompile=s=>{s.uniforms.tBn=u.tBn;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+SK).replace('#include <begin_vertex>','vec3 transformed=(skM()*vec4(position,1.)).xyz;')};dp.customProgramCacheKey=()=>'pplD';
    this.G=J.c.map((c,ci)=>c.lod.map((l,li)=>{const g=new T.BufferGeometry(),P=new Int16Array(ab,o0+l.p,l.nv*3),p=new Float32Array(l.nv*3);for(let i=0;i<p.length;i++)p[i]=P[i]/10000;g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(ab,o0+l.n,l.nv*4),4,true));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(ab,o0+l.u,l.nv*2),2,true));g.setAttribute('aB',new T.BufferAttribute(new Uint8Array(ab,o0+l.b,l.nv*4),4));g.setAttribute('aW',new T.BufferAttribute(new Uint8Array(ab,o0+l.w,l.nv*4),4,true));g.setIndex(new T.BufferAttribute(new Uint16Array(ab,o0+l.t,l.nt*3),1));
      const mx=li?70:26,xa=new T.InstancedBufferAttribute(new Float32Array(mx*4),4);xa.setUsage(T.DynamicDrawUsage);g.setAttribute('aX',xa);const m=new T.InstancedMesh(g,mat,mx);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.count=0;m.frustumCulled=false;m.matrixAutoUpdate=false;m.castShadow=true;m.receiveShadow=true;m.customDepthMaterial=dp;m.userData.noH=1;m.visible=false;GL.scene.add(m);return{m,xa,mx,n:0}}));
    // 雨傘
    {const P=[],N=[],C=[],I=[],K=8,RR=5;for(let r=0;r<=RR;r++)for(let k=0;k<=K*2;k++){const a=k/(K*2)*TAU,t=r/RR,sc=k%2?.955:1,ph=t*1.12,R=.44*Math.sin(ph)/Math.sin(1.12)*(1-(1-sc)*t),y=.40-.215*(1-Math.cos(ph))/(1-Math.cos(1.12));P.push(Math.cos(a)*R,y,Math.sin(a)*R);N.push(Math.cos(a)*Math.sin(ph),Math.cos(ph),Math.sin(a)*Math.sin(ph))}for(let r=0;r<RR;r++)for(let k=0;k<K*2;k++){const a=r*(K*2+1)+k,b=a+K*2+1;I.push(a,a+1,b,a+1,b+1,b)}
     const cg=new T.BufferGeometry();cg.setAttribute('position',new T.Float32BufferAttribute(P,3));cg.setAttribute('normal',new T.Float32BufferAttribute(N,3));cg.setIndex(I);const g=PG.merge([[cg,'#ffffff',.5],[PG.cyl(.006,.006,.53,0,-.12,0,8),'#aeb2b5',.35],[PG.cyl(.013,.013,.13,0,-.17,0,8),'#1c1c1e',.5]]);const xa=new T.InstancedBufferAttribute(new Float32Array(160*4),4);g.setAttribute('aX',xa);
     const m=new T.InstancedMesh(g,propMat('umb',{side:T.DoubleSide,vp:'attribute vec4 aX;',vb:'if(vC.r>.9&&position.y>.1)vC.rgb=aX.rgb;'}),160);m.count=0;m.visible=false;m.frustumCulled=false;m.matrixAutoUpdate=false;m.castShadow=true;m.userData.noH=1;GL.scene.add(m);this.U={m,xa,mx:160,n:0};this.UC=[[.05,.05,.06],[.10,.14,.30],[.35,.06,.07],[.07,.22,.16],[.62,.60,.55],[.42,.22,.32],[.16,.32,.42]]}
    this.stops();this.grid()},
  // 公車站候車的人：站在候車亭兩側與亭前
  stops(){this.st=[];const n=this.C?.length||8;(WD.stops||[]).forEach((b,i)=>{const c=Math.cos(b.a),s=Math.sin(b.a);[[2.75,.05],[-2.75,.15],[3.5,-.15],[-3.55,-.1],[.9,.42],[-.5,.45]].forEach(([u,v],k)=>{if(hash2(i*3.1+k,7)>(k<4?.55:.5))return;const x=b.x+u*c+v*s,z=b.z-u*s+v*c,y=GND.walk(x,z);if(y<.1||y>.3)return;const P=OCC.circ(x,z,.31);if(OCC.hit(P,y+.05,y+1.9,'blrpstmxhnuqc',.0)||onLane(x,z,.4))return;OCC.put(P,y,y+1.9,'q');const h=hash2(i,k*5.3);this.st.push({x,z,y,a:b.a+(h-.5)*1.1,c:h*7919%n|0,an:hash2(k,i)<.55?2:1,sd:hash2(i+.5,k),t0:h*20,sh:k>3})})})},
  grid(){this.eg=NAV.E.filter(e=>'ABCD'.includes(e.t)&&e.L>16).map(e=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<e.p.length;i+=3){a=Math.min(a,e.p[i]);c=Math.max(c,e.p[i]);b=Math.min(b,e.p[i+1]);d=Math.max(d,e.p[i+1])}return{e,x:(a+c)/2,z:(b+d)/2,r:Math.hypot(c-a,d-b)/2}})},
  ok(x,z,r){const h=GND.walk(x,z);if(h<.1||h>.3||inMed(x,z))return false;for(let k=0;k<14;k++){const q=k<12?r:r*.5;if(Math.abs(GND.walk(x+Math.cos(k*.5236)*q,z+Math.sin(k*.5236)*q)-h)>.03)return false}return this.free(x,z,r,h)},
  free(x,z,r,h){const P=OCC.circ(x,z,r);return!OCC.hit(P,h+.05,h+2.25,'blrpstmxhnuqagw',0)&&!OCC.hit(P,h+.05,h+1.95,'c',0)},
  // 一段路一側：找最長的淨空走道（逐公尺動態規劃，每步橫移不超過 0.3 m）
  side(e,sd){const g=this.gen(e,sd);let r;while(!(r=g.next()).done);return r.value},
  *gen(e,sd){const key=e.i*2+(sd>0?1:0);let S=this.side_.get(key);if(S)return S;S={loops:[],st:[]};this.side_.set(key,S);const ds=1.2,n=Math.floor((e.L-4)/ds);if(n<9)return S;const K=20,V=new Uint8Array(n*K),Ln=new Uint16Array(n*K),at=(i,k)=>{const q=eAt(e,2+i*ds),o=(e.w+1.0+k*.3)*sd;return[q[0]+q[3]*o,q[2]+q[4]*o]};
    // 先查整格的人行道高度（橫向每 0.3 m），再以鄰格判斷 0.9 m 內是否都在人行道上，省去逐點查六次
    const K2=K+6,H=new Float32Array(n*K2),X=new Float32Array(n*K2),Z=new Float32Array(n*K2);for(let i=0;i<n;i++){const q=eAt(e,2+i*ds);for(let k=0;k<K2;k++){const o=(e.w+1.0+(k-3)*.3)*sd,j=i*K2+k;X[j]=q[0]+q[3]*o;Z[j]=q[2]+q[4]*o;H[j]=GND.walk(X[j],Z[j])}if(i%6===5)yield}
    for(let i=0;i<n;i++){for(let k=0;k<K;k++){const j=i*K2+k+3,h=H[j];if(h<.1||h>.3)continue;const f=q=>Math.abs(H[q]-h)<.03;if(!f(j-3)||!f(j+3)||!f(j-2)||!f(j+2)||i&&!f(j-K2)||i<n-1&&!f(j+K2)||inMed(X[j],Z[j]))continue;V[i*K+k]=this.free(X[j],Z[j],this.CR,h)?1:0}if(i%4===3)yield}
    for(let i=n-1;i>=0;i--)for(let k=0;k<K;k++)if(V[i*K+k]){let m=0;if(i<n-1)for(let d=-1;d<=1;d++){const j=k+d;if(j>=0&&j<K)m=Math.max(m,Ln[(i+1)*K+j])}Ln[i*K+k]=m+1}
    for(let i=0;i<n-8;){let bk=-1,bl=0;for(let k=0;k<K;k++)if(Ln[i*K+k]>bl){bl=Ln[i*K+k];bk=k}if(bl<9){i++;continue}
      const O=[bk];for(let j=1;j<bl;j++){let k=O[j-1],b=-1,bv=-1;for(const d of[0,1,-1]){const q=k+d;if(q<0||q>=K)continue;const v=Ln[(i+j)*K+q];if(v>bv){bv=v;b=q}}O.push(b)}
      let F=O.slice();for(let w=0;w<3;w++)F=F.map((v,j)=>j&&j<bl-1?(F[j-1]+v*2+F[j+1])/4:v);
      const p=[];for(let j=0;j<bl;j++){let q=at(i+j,F[j]);if(!this.ok(q[0],q[1],this.CR))q=at(i+j,O[j]);p.push([q[0],GND.walk(q[0],q[1]),q[1]])}
      // 相鄰點之間也要淨空，否則在該處截斷
      let a=0;const cut=b=>{const w=q=>OCC.hit(OCC.circ(p[q][0],p[q][2],this.LANE+.38),.1,2,'w',0);while(b-a>=8&&w(a))a++;while(b-a>=8&&w(b))b--;if(b-a>=8)S.loops.push(this.loop(p.slice(a,b+1),e,sd,S.loops.length))};for(let j=1;j<bl;j++){if([.25,.5,.75].some(t=>!this.ok(lerp(p[j-1][0],p[j][0],t),lerp(p[j-1][2],p[j][2],t),this.CR-.02))){cut(j-1);a=j}}cut(bl-1);i+=bl+1;yield}
    // 店門口站著的人：避開走道
    const nr=(x,z)=>S.loops.some(l=>l.p.some(q=>Math.hypot(q[0]-x,q[2]-z)<1.55));for(let s=6;s<e.L-6;s+=7){const h=hash2(e.i+s,sd*9);if(h>.34)continue;for(let o=e.w+6.5;o>e.w+1;o-=.4){const q=eAt(e,s),x=q[0]+q[3]*o*sd,z=q[2]+q[4]*o*sd;if(!this.ok(x,z,.47)||nr(x,z)||onLane(x,z,.6))continue;const an=hash2(s,e.i)<.6?2:1;S.st.push({x,z,y:GND.walk(x,z),a:Math.atan2(-q[3]*sd,-q[4]*sd)+(hash2(s,sd)-.5)*1.6,c:h*7919%this.nC()|0,an,sd:hash2(s,e.i+3),t0:h*30});OCC.put(OCC.circ(x,z,.31),.1,2,'q');break}}
    return S},
  nC(){return this.C?.length||8},
  loop(p,e,sd,k){const s=[0];for(let i=1;i<p.length;i++)s.push(s[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][2]-p[i-1][2]));const L=s.at(-1),R=this.LANE,tot=2*L+TAU*R,h=hash2(e.i*1.3+k,sd*4.1);for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],d=Math.hypot(b[0]-a[0],b[2]-a[2])||1,w=R+.32,nx=-(b[2]-a[2])/d*w,nz=(b[0]-a[0])/d*w;OCC.put([[a[0]+nx,a[2]+nz],[b[0]+nx,b[2]+nz],[b[0]-nx,b[2]-nz],[a[0]-nx,a[2]-nz]],a[1],a[1]+2,'w')}for(const q of[p[0],p.at(-1)])OCC.put(OCC.circ(q[0],q[2],R+.32),q[1],q[1]+2,'w');const den=(({A:1.15,B:1,C:.8,D:.6})[e.t]||.6)*(.35+h*1.2),nn=Math.min(Math.floor(tot/2.4),Math.round(tot/9*den));const sl=Math.floor(tot/2.1),use=new Set(),P=[];for(let i=0;P.length<nn&&i<nn*5;i++){const q=hash2(i*7.7+k,e.i+sd)*sl|0;if(use.has(q))continue;use.add(q);P.push({u:q*(tot/sl)+hash2(i,e.i)*.3,c:hash2(i*3.3,e.i*.7+sd)*this.nC()|0,sd:hash2(i+.25,e.i+k),o:[0,0]})}
    let cx=0,cz=0;for(const q of p){cx+=q[0]/p.length;cz+=q[2]/p.length}return{p,s,L,tot,v:1.0+h*.28,P,cx,cz,r:L/2+2}},
  // u：沿環狀走道的弧長 → 位置與行進方向
  at(l,u,o){const R=this.LANE,A=PI*R;let d=1,s=u;if(u>l.L&&u<l.L+A||u>2*l.L+A){const e=u<l.L+A,t=(u-(e?l.L:2*l.L+A))/R,a=l.p[e?l.p.length-1:0],b=l.p[e?l.p.length-2:1];let tx=a[0]-b[0],tz=a[2]-b[2];const q=Math.hypot(tx,tz)||1;tx/=q;tz/=q;const nx=-tz,nz=tx,c=Math.cos(t),w=Math.sin(t);o.x=a[0]+(nx*c+tx*w)*R;o.z=a[2]+(nz*c+tz*w)*R;o.y=a[1];o.tx=tx*c-nx*w;o.tz=tz*c-nz*w;return o}
    if(u>=l.L+A){d=-1;s=l.L-(u-l.L-A)}let a=0,b=l.s.length-1;while(b-a>1){const m=a+b>>1;l.s[m]<=s?a=m:b=m}const P=l.p[a],Q_=l.p[b],D=l.s[b]-l.s[a]||1,t=clamp((s-l.s[a])/D),tan=(i,j)=>{const x=l.p[j][0]-l.p[i][0],z=l.p[j][2]-l.p[i][2],q=Math.hypot(x,z)||1;return[x/q,z/q]};const g=tan(Math.max(0,a-1),b),h=tan(a,Math.min(l.p.length-1,b+1));let tx=lerp(g[0],h[0],t),tz=lerp(g[1],h[1],t);const q=Math.hypot(tx,tz)||1;tx/=q;tz/=q;o.x=lerp(P[0],Q_[0],t)-tz*R*d;o.z=lerp(P[2],Q_[2],t)+tx*R*d;o.y=lerp(P[1],Q_[1],t);o.tx=tx*d;o.tz=tz*d;return o},
  put(c,lod,x,y,z,a,row,sd){const g=this.G[c][lod];if(g.n>=g.mx)return;const i=g.n++,A=g.m.instanceMatrix.array,k=i*16,s=.965+(sd*17.7%1)*.07,cs=Math.cos(a)*s,sn=Math.sin(a)*s;A[k]=cs;A[k+1]=0;A[k+2]=-sn;A[k+3]=0;A[k+4]=0;A[k+5]=s;A[k+6]=0;A[k+7]=0;A[k+8]=sn;A[k+9]=0;A[k+10]=cs;A[k+11]=0;A[k+12]=x;A[k+13]=y;A[k+14]=z;A[k+15]=1;const X=g.xa.array,j=i*4;X[j]=row[0];X[j+1]=row[1];X[j+2]=row[2];X[j+3]=sd;return s},
  row(c,an,ph){const F=this.F,b=(c*4+an)*F,f=(ph-Math.floor(ph))*F,i=Math.floor(f)%F;return[b+i,b+(i+1)%F,f-Math.floor(f)]},
  // 檢查行人是否被活動車輛（玩家車、對手車、失控車流）撞上
  hitBy(x,y,z,movers){
    if(!movers?.length)return null;
    for(const m of movers){
      const dx=x-m.x,dz=z-m.z;
      if(Math.abs(dx)>m.hz+1||Math.abs(dz)>m.hz+1||Math.abs(y-m.y)>1.8)continue;
      const al=dx*m.fx+dz*m.fz,lt=dx*m.fz-dz*m.fx;
      if(Math.abs(al)<m.hz+.26&&Math.abs(lt)<m.hx+.26)return m;
    }
    return null;
  },
  // 將行人切換為 3D 關節布娃娃拋飛（可供 PPL 內部或外部直接調用）
  knock(p,x,y,z,yaw,ovx,ovz,hitter,opt={}){
    if(p){p.ko=this.T+18;if(p.o){p.o[0]=0;p.o[1]=0}}
    const sd=p?.sd??opt.sd??Math.random();
    const scale=opt.scale??(.965+(sd*17.7%1)*.07);
    const umb=opt.wet&&this.UC?this.UC[sd*997%this.UC.length|0]:opt.umbrella??null;
    const h=hitter||{};
    const hx=h.x??h.p?.x,hz=h.z??h.p?.z;
    const hvx=h.vx??h.v?.x??0,hvz=h.vz??h.v?.z??0;
    const r=typeof RAGDOLL!=='undefined'?RAGDOLL.spawnPed({x,y,z,yaw,ovx,ovz,hvx,hvz,hx,hz,scale,sd,walkPh:opt.walkPh||0,umbrella:umb,topCol:opt.topCol,botCol:opt.botCol,pack:opt.pack??(sd>.72?1:0)}):null;
    if(h.isPlayer){
      if(typeof AUD!=='undefined'&&AUD.hit)AUD.hit(.28,2);
      if(typeof CAM!=='undefined')CAM.sh=Math.min(1,(CAM.sh||0)+.18);
    }
    return r;
  },
  movers(){
    const L=this._mv??=[];L.length=0;
    const cars=typeof GAME!=='undefined'?(GAME.all?.length?GAME.all:(GAME.car?[GAME.car]:[])):[];
    for(const c of cars){
      if(!c?.p||!c.d||c.spd<1.4)continue;
      const fl=Math.hypot(c.f.x,c.f.z)||1;
      L.push({x:c.p.x,y:c.p.y-c.hcg,z:c.p.z,fx:c.f.x/fl,fz:c.f.z/fl,hx:c.d.hx,hz:c.d.hz,vx:c.v.x,vz:c.v.z,isPlayer:c===GAME.car});
    }
    if(typeof TRF!=='undefined'&&TRF.a)for(const a of TRF.a){
      if(a.mode!==2)continue;
      const sp=Math.hypot(a.vx||0,a.vz||0);if(sp<1.4)continue;
      L.push({x:a.down?a.bp.x:a.x,y:a.down?a.bp.y-.36:a.y,z:a.down?a.bp.z:a.z,fx:a.fx,fz:a.fz,hx:a.D.hx,hz:a.D.trl?a.D.trl.cabHz:a.D.hz,vx:a.vx||0,vz:a.vz||0,isPlayer:false});
    }
    return L;
  },
  step(dt,cam){if(!this.G)return;this.T+=dt;const c=cam.position,R1=this.R1;_pf??=V3();cam.getWorldDirection(_pf);
    if((this.tk=(this.tk||0)-1)<=0||Math.hypot(c.x-this.lx,c.z-this.lz)>30){this.tk=40;this.lx=c.x;this.lz=c.z;this.act=[];this.q=[];for(const g of this.eg){const d=Math.hypot(g.x-c.x,g.z-c.z)-g.r;if(d>R1+20)continue;for(const sd of[1,-1]){const S=this.side_.get(g.e.i*2+(sd>0?1:0));S?S.loops.length+S.st.length&&this.act.push(S):this.q.push([d,g.e,sd])}}this.q.sort((a,b)=>b[0]-a[0])}
    // 走道分時鋪設，每幀最多約 1.5 ms
    if(this.q.length||this.g_){const t0=performance.now();do{if(!this.g_){const[,e,sd]=this.q.pop();this.g_=this.gen(e,sd)}const r=this.g_.next();if(r.done){this.act.push(r.value);this.g_=null}}while((this.q.length||this.g_)&&performance.now()-t0<1.5)}
    for(const g of this.G)g[0].n=g[1].n=0;const U_=this.U;U_.n=0;const wet=U.uRain.value>.04,car=GAME.car,o=_po,ng=GAME.tod<6||GAME.tod>23.3?.3:1,see=(x,y,z)=>{const dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz);return d>R1||dx*_pf.x+dz*_pf.z<-14?0:d};
    const cx=car?.p.x??1e9,cz=car?.p.z??1e9,mv=dt>0?this.movers():null;
    // 車子靠近時以有限步速讓開；高速衝撞閃避不及則觸發布娃娃
    const dodge=(p,x,z)=>{const dx=x-cx,dz=z-cz,d=Math.hypot(dx,dz)||1;const w=d<3.1?3.1-d:0;p.o??=[0,0];const k=1-Math.exp(-dt*(w?8:1.6)),lim=Math.max(dt*4.2,.01);const d0=(dx/d*w-p.o[0])*k,d1=(dz/d*w-p.o[1])*k,dl=Math.hypot(d0,d1),sc=dl>lim?lim/dl:1;p.o[0]+=d0*sc;p.o[1]+=d1*sc};
    for(const S of this.act){for(const l of S.loops){if(Math.hypot(l.cx-c.x,l.cz-c.z)>R1+l.r)continue;for(const p of l.P){if(ng<1&&p.sd>ng||p.ko>this.T)continue;const dist=p.u+l.v*this.T;this.at(l,dist%l.tot,o);const d=see(o.x,o.y,o.z);if(!d)continue;if(d<60)dodge(p,o.x,o.z);const ch=this.C[p.c],an=wet?3:0,a=Math.atan2(o.tx,o.tz),X=o.x+p.o[0],Z=o.z+p.o[1];const hit=mv&&d<55?this.hitBy(X,o.y,Z,mv):null;if(hit){this.knock(p,X,o.y,Z,a,o.tx*l.v,o.tz*l.v,hit,{wet,walkPh:dist/ch.stride*TAU});continue}const s=this.put(p.c,d<this.R0?0:1,X,o.y,Z,a,this.row(p.c,an,dist/ch.stride),p.sd);if(wet&&s&&U_.n<U_.mx){const i=U_.n++,A=U_.m.instanceMatrix.array,k=i*16,cs=Math.cos(a),sn=Math.sin(a),h=ch.hand;A.fill(0,k,k+16);A[k]=A[k+10]=cs;A[k+2]=-sn;A[k+8]=sn;A[k+5]=A[k+15]=1;A[k+12]=X+(h[0]*cs+h[2]*sn)*s;A[k+13]=o.y+Math.max(h[1]*s,ch.h*s-.16);A[k+14]=Z+(-h[0]*sn+h[2]*cs)*s;U_.xa.array.set(this.UC[p.sd*997%this.UC.length|0],i*4)}}}
      if(!wet)for(const p of S.st)this.idle(p,see,ng,dodge,0,mv)}
    for(const p of this.st)this.idle(p,see,ng,dodge,wet&&!p.sh,mv);
    for(const g of this.G)for(const q of g){q.m.count=q.n;q.m.visible=q.n>0;if(q.n){q.m.instanceMatrix.needsUpdate=true;q.xa.needsUpdate=true}}U_.m.count=U_.n;U_.m.visible=U_.n>0;if(U_.n){U_.m.instanceMatrix.needsUpdate=true;U_.xa.needsUpdate=true}},
  idle(p,see,ng,dodge,no,mv){if(no||ng<1&&p.sd>ng||p.ko>this.T)return;const d=see(p.x,p.y,p.z);if(!d)return;if(d<60)dodge(p,p.x,p.z);const X=p.x+(p.o?.[0]||0),Z=p.z+(p.o?.[1]||0);const hit=mv&&d<55?this.hitBy(X,p.y,Z,mv):null;if(hit){this.knock(p,X,p.y,Z,p.a,0,0,hit);return}this.put(p.c,d<this.R0?0:1,X,p.y,Z,p.a,this.row(p.c,p.an,this.T/6.5+p.t0),p.sd)}};
let _pf=null;const _po={x:0,y:0,z:0,tx:0,tz:1};
