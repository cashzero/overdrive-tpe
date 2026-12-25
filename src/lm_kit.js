// ───────── 地標共用元件：石材／筒瓦／浮雕／綠籬材質，中式屋頂、斗栱、欄杆、拱門、牌樓、灌木、草葉 ─────────
// 做新地標先看這裡有沒有能用的。用法都是 b＝主體、D＝細部（遠處不畫），兩者同座標；尺寸一律公尺。
//   new KB(x,z,轉角)          LB 加上本檔材質：t(17,皮高)白石砌 t(18,瓦壟寬)筒瓦 t(19,1)圖集 t(20)草坪 t(21)廣場拼花 t(22,0–3)葉片（黃金榕、綠、紅花、粉紅花）
//   b.pic(名稱,四角)          浮雕圖集：fret 回紋、rail 雲紋、door 銅門、dan 丹陛、gable 山花與各匾額（tools/cks_tex.py 產生）
//   ktSides(多邊形)→ktTiles   任意多邊形的翹角瓦面＋戧脊走獸；ktEave 檐口、椽子、斗栱；ktKou 沿邊排斗栱
//   ktXie 歇山頂、ktRidge 正脊鴟吻、ktRail 望柱欄杆、ktArch 拱門牆、ktRing 拱圈浮雕、ktGate 牌樓（任意間數）
//   ktPalace                  整座殿堂：台基階梯、柱列、額枋、斗栱、屋頂（hip 廡殿 xie 歇山，加 2 為重檐）；配色 KTP。零件可單用：ktPodium ktCols ktBeam ktBand ktHip ktPlaque
//   ktGrade 地形整平（蓋地形前登記）、ktSite 清掉佔用基地的一般建物、ktH 取地面高、ktDrape 順坡鋪路、ktWater 水池、ktPav 攢尖亭、ktWall 瓦頂圍牆、ktRedGate 紅柱牌樓、ktFlag 旗桿
//   ktBush＋ktCone／ktBall 修剪灌木、ktGrass 近景草葉
const ktTex={a:{value:null},n:{value:null}};
async function ktLoad(){try{for(const[k,f,srgb]of[['a','cks_a',1],['n','cks_n',0]]){const im=await createImageBitmap(new Blob([await asset('tex/'+f+'.webp')],{type:'image/webp'}),{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'});const t=new T.Texture(im);t.flipY=false;if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=Math.max(8,GL.aniso||1);t.needsUpdate=true;ktTex[k].value=t}}catch(e){console.error('cks tex',e)}}
// 材質編號接在 LKSH 之後
const KTSH=LKSH.replace(/diffuseColor\.rgb=c\*mix\(1\.,\.72,uWet[\s\S]*$/,m=>`
if(ty>16.5&&ty<17.5){ // 白石砌：pr=每皮高，長短錯縫
 float ro=floor(u.y/pr),w=pr*(2.2+1.6*h21(vec2(ro,3.)));vec2 g=vec2(w,pr),q=vec2(u.x+h21(vec2(ro,9.))*w,u.y),id=floor(q/g),p=mod(q,g);float j=max(bx(p.x,.012,px.x)*.7,bx(p.y,.016,px.y));
 c*=mix(1.,.90+.15*h21(id+ro),smoothstep(pr*.9,pr*.15,px.y));float st=texture2D(uNoise,u*vec2(.11,.9)/max(pr,.4)+h21(id)*3.).r;c*=mix(vec3(1.),vec3(.90,.87,.81),smoothstep(.52,.80,st)*.6);{float sk=texture2D(uNoise,vec2(u.x*.23,u.y*.012)).r*.6+texture2D(uNoise,vec2(u.x*1.1,u.y*.03+.4)).g*.4;c*=mix(vec3(1.),vec3(.80,.785,.74),smoothstep(.50,.74,sk)*.62);float cr=texture2D(uNoise,u*vec2(.35,2.6)).b;c*=mix(vec3(1.),vec3(.83,.80,.73),smoothstep(.62,.80,cr)*.55*smoothstep(.12,.03,px.y));c*=mix(.80,1.,smoothstep(0.,1.5,vWP.y+1.2*texture2D(uNoise,u*.21).r-.5));}
 c*=mix(.90,1.05,gr);c*=1.-.46*j;tn.xy=(vec2(h21(id+5.),h21(id+8.))-.5)*.018;}
else if(ty>17.5&&ty<18.5){ // 筒瓦：pr=瓦壟寬
 float w=pr,a=u.x/w,k=smoothstep(w*.55,w*.14,px.x),s=sin(a*6.28318),hp=.5+.5*cos(a*6.28318);c*=mix(.80,mix(.38,1.18,smoothstep(.05,.8,hp)),k);
 float kv=smoothstep(w*.8,w*.2,px.y),rw=fract(u.y/(w*1.5));c*=mix(1.,mix(.72,1.05,smoothstep(0.,.14,rw)),kv);c*=mix(1.,.86+.28*h21(floor(vec2(a+.5,u.y/(w*1.5)))),k*kv);c*=mix(.84,1.10,gr);tn.x=-s*.85*k;rR=mix(.66,.40,hp*k);}
else if(ty>18.5&&ty<19.5){ // 浮雕圖集
 vec3 a=texture2D(tCA,u).rgb,n=texture2D(tCN,u).rgb;c*=a;tn.xy=(n.rg*2.-1.)*pr;c*=.55+.9*n.b;}
else if(ty>19.5&&ty<20.5){ // 草坪
 vec3 a=texture2D(tD,vWP.xz/2.4).rgb*.6+texture2D(tD,vWP.zx/3.9+.3).rgb*.4;float l=dot(a,vec3(.3,.5,.2));c*=(.35+2.1*l)*mix(.80,1.18,gr);}
else if(ty>20.5&&ty<21.5){ // 廣場小方石拼花：u 為園區公尺
 vec2 g=vec2(.6),id=floor(u/g),p=mod(u,g)-g*.5;vec2 a=abs(p);float j=clamp(bx(a.x-.3,.03,px.x)+bx(a.y-.3,.03,px.y),0.,1.);
 vec2 m=abs(mod(u+pr,28.)-14.);float r=max(m.x,m.y),d=length(m);float b=step(.5,fract(r/4.6))*step(r,11.6);float f=step(d,6.9)*step(.5,fract(d/1.3));b=mix(b,f,step(d,6.9));float ln=smoothstep(.45,.35,abs(r-13.6));
 c*=mix(1.,.74,b*.8);c=mix(c,vec3(.66,.65,.61),ln*.8);c*=(.90+.16*h21(id))*mix(.84,1.08,gr);c*=1.-.42*j;}
else if(ty>21.5){ // 修剪綠籬、花叢：葉片貼圖三向投影
 vec3 an=abs(vN_);vec2 p=an.y>.62?vWP.xz:an.x>an.z?vWP.zy:vWP.xy;vec3 hu=vec3(p*.80,floor(pr+.5));vec3 ha=texture(tHA,hu).rgb,hb=texture(tHB,hu).rgb;float vr=texture2D(uNoise,vWP.xz*.11).r;
 c=ha*ha*c*mix(.70,1.35,vr)*mix(.42,1.,smoothstep(0.,.7,vWP.y));tn.xy=(hb.rg*2.-1.)*.95;rR=.72;}
`+m);
let _ktm=null;const ktMat=()=>_ktm??=(()=>{const px=new T.DataTexture(new Uint8Array([128,128,128,255]),1,1);px.needsUpdate=true;ktTex.a.value=ktTex.n.value=px;ktLoad();const m=lkMk();const nm=`{vec3 N=normalize(vN_)*faceDirection,p0=dFdx(vWP),p1=dFdy(vWP);vec2 s0=dFdx(vU.xy),s1=dFdy(vU.xy);vec3 a=cross(p1,N),b=cross(N,p0);vec3 Tn=a*s0.x+b*s1.x,Bn=a*s0.y+b*s1.y;float iv=inversesqrt(max(max(dot(Tn,Tn),dot(Bn,Bn)),1e-20));normal=normalize((viewMatrix*vec4(normalize(Tn*iv*tn.x+Bn*iv*tn.y+N),0.)).xyz);}`;
  return patch(m,{key:'ktm',nosvf:1,u:{...RDTX(),tCA:ktTex.a,tCN:ktTex.n,tD:{value:TX.grassD},tHA:{value:TX.hgA},tHB:{value:TX.hgB}},vp:'attribute vec4 aC,aU;varying vec4 vC,vU;varying vec3 vN_;',vb:'vC=aC;vU=aU;vN_=mat3(modelMatrix)*normal;',fp:'precision highp sampler2DArray;uniform sampler2DArray tHA,tHB;varying vec4 vC,vU;varying vec3 vN_;uniform sampler2D tCA,tCN,tD;'+RDG,map:KTSH,rough:'roughnessFactor=mix(rR,rR*.7,uWet);',norm:nm,emi:'metalnessFactor=mt;totalEmissiveRadiance+=em;'})})();
// 圖集區塊 [u0,v0,u1,v1]（v 向上）
const KTA=((f)=>({fret:f(0,0,2048,256),rail:f(4,262,508,506),door:f(0,512,1100,2042),dan:f(1112,512,1636,2048),name:f(1648,512,2048,1072),gable:f(1648,1080,2048,1380),music:f(1648,1400,1848,1680),drama:f(1848,1400,2048,1680),plaza:f(1650,1702,2046,1818)}))((a,b,c,d)=>[a/2048,1-d/2048,c/2048,1-b/2048]);
class KB extends LB{
  done(vis=0){const m=super.done(vis,ktMat());m.castShadow=true;const e=this.M.elements;m.userData.kb=e[12].toFixed(1)+','+e[14].toFixed(1);/* 同一棟的主體與細部，重疊檢查用 */return m}
  // 指定 uv 的四邊形（法線由三點求得）
  q4(P,U){const[a,b,c,d]=P,e=c.map((v,i)=>v-a[i]),f=d.map((v,i)=>v-b[i]);const n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];this.g.quad(...P.map((p,i)=>this.v(p,n,U[i][0],U[i][1])));return this}
  // 圖集貼面
  pic(k,P,pr=1){const r=KTA[k];this.c('#ffffff',.62).t(19,pr);return this.q4(P,[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]])}
}
const ktFl=(G,st)=>{G.c('#ffffff',.8).t(22,st);G.k=st===2?[3.4,1.5,1.5,.8]:st===3?[2.6,1.7,2.1,.8]:[1.5,1.6,1.2,.8];return G};
const KTW='#e6e3da',KTB='#0c1435';
// 石欄杆：望柱、扶手、雲紋欄板。P=[x,y,z] 折線；閉合時頭尾同點
function ktRail(b,P,o={}){const h=o.h||1.25,sp=o.sp||3.1;
  for(let i=0;i<P.length-1;i++){const a=P[i],e=P[i+1],dx=e[0]-a[0],dy=e[1]-a[1],dz=e[2]-a[2],l=Math.hypot(dx,dz);if(l<.3)continue;const n=Math.max(1,Math.round(l/sp)),ry=-Math.atan2(dz,dx),nx=-dz/l,nz=dx/l;
    for(let k=0;k<=n;k++){if(k===n&&(i<P.length-2||o.close))break;const t=k/n,x=a[0]+dx*t,y=a[1]+dy*t,z=a[2]+dz*t;b.c('#e2dcca',.6).t(0).box(x,y,z,.34,h*1.0,.34,ry);b.lathe(x,y+h,z,[[.12,0],[.21,.07],[.21,.42],[.13,.52],[0,.54]],6)}
    for(let k=0;k<n;k++){const f=(t,d,u)=>[a[0]+dx*t+nx*d,a[1]+dy*t+u,a[2]+dz*t+nz*d],t0=(k+.17/sp)/n,t1=(k+1-.17/sp)/n;b.c('#e2dcca',.6).t(0).bar([f(t0,0,h*.80),f(t1,0,h*.80)],.24,.20);for(const m of[.33,.67])b.bar([f(lerp(t0,t1,m)-.045/n,0,h*.60),f(lerp(t0,t1,m)+.045/n,0,h*.60)],.14,h*.21);
      const lo=.06,hi=h*.61;b.pic('rail',[f(t0,.08,lo),f(t1,.08,lo),f(t1,.08,hi),f(t0,.08,hi)],.9);b.pic('rail',[f(t1,-.08,lo),f(t0,-.08,lo),f(t0,-.08,hi),f(t1,-.08,hi)],.9);b.c('#e2dcca',.6).t(0).quad(f(t0,.08,hi),f(t1,.08,hi),f(t1,-.08,hi),f(t0,-.08,hi))}}
  return b}
// 屋頂的四周（多邊形）：每邊 a→b 自外側看由左至右
function ktSides(P){const n=P.length,S=P.map((a,i)=>{const b=P[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);return{a,b,l,d:[dx/l,dz/l],n:[-dz/l,dx/l]}});
  S.forEach((s,i)=>{const m=(q,r)=>{const k=1+q.n[0]*r.n[0]+q.n[1]*r.n[1];return[(q.n[0]+r.n[0])/k,(q.n[1]+r.n[1])/k]};s.ma=m(S[(i+n-1)%n],s);s.mb=m(s,S[(i+1)%n])});
  S.in=(s,t,d)=>[lerp(s.a[0]-s.ma[0]*d,s.b[0]-s.mb[0]*d,t),lerp(s.a[1]-s.ma[1]*d,s.b[1]-s.mb[1]*d,t)];return S}
const ktE=s=>Math.pow(Math.abs(2*s-1),3);
// 瓦面：深度 0→q，y(d) 為離檐口 d 處的高
function ktTiles(b,S,y,q,Y,cu,o={}){const NS=o.ns||16,NT=o.nt||9;b.c(o.col,.4).t(18,o.tw||.55);
  for(const s of S){const R=[];let v=0;const V=[];for(let i=0;i<=NT;i++){const t=i/NT,d=q*t*.9995,r=[];for(let j=0;j<=NS;j++){const u=j/NS,p=S.in(s,u,d),e=ktE(u)*Math.pow(1-t,2.4);r.push([p[0]+(o.fl||0)*e*lerp(s.ma[0],s.mb[0],u),y+Y(d)+cu*e,p[1]+(o.fl||0)*e*lerp(s.ma[1],s.mb[1],u)])}if(i)v+=Math.hypot(q/NT,Y(d)-Y(q*(t-1/NT)));V.push(v);R.push(r)}b.grid(R,(k,i,p)=>[p[0]*s.d[0]+p[2]*s.d[1],-V[k]])}
  // 戧脊與走獸
  if(o.ridge!==0){const w=o.rw||.6;for(const s of S){const L=[];for(let i=0;i<=NT;i++){const t=i/NT,d=q*t*.9995,p=S.in(s,1,d),e=Math.pow(1-t,2.4);L.push([p[0]+(o.fl||0)*e*s.mb[0],y+Y(d)+cu*e-.06,p[1]+(o.fl||0)*e*s.mb[1]])}b.c(o.rc||o.col,.4).t(0).bar(L,w,w*1.15);
      const at=t=>{const i=Math.min(NT-1,t*NT|0),f=t*NT-i;return L[i].map((v,k)=>lerp(v,L[i+1][k],f))};for(let m=0;m<(o.beast??5);m++){const p=at((.03+m*.045)*(o.bs||1));b.lathe(p[0],p[1]+w*1.1,p[2],[[w*.28,0],[w*.34,w*.35],[w*.16,w*.75],[w*.24,w*1.0],[0,w*1.25]],6)}
      const p=at((.05+(o.beast??5)*.045)*(o.bs||1));b.box(p[0],p[1]+w*.9,p[2],w*.7,w*1.9,w*1.3,Math.atan2(s.mb[0],s.mb[1]))}}
  return b}
// 檐下：滴水、連檐、底板、椽子、斗栱。ov=出檐深，ys=牆頂高，yo=檐口高
function ktEave(b,D,S,yo,ov,cu,o={}){const{rise=ov*.26,th=.42,col=KTB,wh='#d6d3c9',sof='#6b6a64',nb=4,hb,fl=0,rs=.8,lay=4,cc=wh,bw=1,corner=1}=o,NS=14;
  for(const s of S){const P=(t,d,u)=>{const p=S.in(s,t,d),e=ktE(t)*clamp(1-d/ov);return[p[0]+fl*e*lerp(s.ma[0],s.mb[0],t),yo+u+cu*e,p[1]+fl*e*lerp(s.ma[1],s.mb[1],t)]};
    const sf=d=>-th*1.75+rise*(d/ov);
    for(let j=0;j<NS;j++){const t0=j/NS,t1=(j+1)/NS,u0=(t0-.5)*s.l;b.c(col,.4).t(18,o.tw||.55).quad(P(t0,.04,-th),P(t1,.04,-th),P(t1,0,.02),P(t0,0,.02),u0);b.c(o.fa||wh,.6).t(0).quad(P(t0,.30,-th*1.75),P(t1,.30,-th*1.75),P(t1,.22,-th*.95),P(t0,.22,-th*.95));b.c(sof,.8).quad(P(t0,ov,sf(ov)),P(t1,ov,sf(ov)),P(t1,.30,sf(.30)),P(t0,.30,sf(.30)))}
    const nr=Math.max(3,Math.round(s.l/rs));D.c(o.rf||'#b9b7ae',.7).t(0);for(let k=0;k<nr;k++){const t=(k+.5)/nr,m=ov*.62,a=P(t,.12,-th*1.75-.10),e=P(t,m,sf(m)-.20),w=.20*(o.rk||1);D.bar([[a[0],a[1]-w*.6,a[2]],[e[0],e[1]-w*.6,e[2]]],w,w)}
    // 角梁
    {const a=P(1,.05,-th*1.9-.35),e=P(1,ov,sf(ov)-.35);D.c(wh,.6).bar([a,e],.62*bw,.55)}
    if(hb){const ry=Math.atan2(s.n[0],s.n[1]),zz=k=>k/lay*ov*.72,cl=(x,z,yb,r,sc)=>{D.push(x,yb,z,r);const u=hb/(lay+.4);D.t(0);for(let k=0;k<lay;k++){const y=k*u,o1=zz(k+1)*sc;D.c(o.cd||'#a19f97',.8).box(0,y,(o1-1.1)/2,.46*bw,u*.66,Math.max(.4,o1-.4));D.c(cc,.7).box(0,y,o1-.1,.46*bw,u*.66,.85);for(const[z,w,c]of[[.05,(.9+k*.50)*bw,o.cd||'#a19f97'],[o1,(.72+k*.34)*bw,cc]]){D.c(c,.7).box(0,y+u*.34,z,w*1.5,u*.36,.36*bw);for(const e of[-1,1])D.box(e*w*.66,y+u*.70,z,.44*bw,u*.30,.48*bw)}}D.pop()};
      const yb=yo+sf(ov*.26)-hb-.05;for(let k=0;k<nb;k++){const t=(k+.5)/nb*(corner?.86:1)+(corner?.07:0),p=S.in(s,t,ov);cl(p[0],p[1],yb,ry,1)}if(corner){const p=S.in(s,1,ov);cl(p[0],p[1],yb,Math.atan2(s.mb[0],s.mb[1]),Math.hypot(...s.mb)*1.02)}}}
  return b}
// 帶半圓拱門的牆：cx 為拱心，r 半徑，ys 起拱高；zf(y) 為牆面 z
function ktArch(b,x0,x1,y0,y1,cx,r,ys,zf,o={}){const N=o.n||18,A=[];for(let i=0;i<=N;i++){const a=PI-i/N*PI;A.push([cx+Math.cos(a)*r,ys+Math.sin(a)*r])}const p=(x,y)=>[x,y,zf(y)],Q=(a,c,d,e)=>b.q4([p(...a),p(...c),p(...d),p(...e)],[a,c,d,e]);
  b.c(o.col||KTW,.55).t(17,o.pr||.7);if(cx-r>x0)Q([x0,y0],[cx-r,y0],[cx-r,ys],[x0,ys]);if(x1>cx+r)Q([cx+r,y0],[x1,y0],[x1,ys],[cx+r,ys]);Q([x0,ys],[cx-r,ys],[cx-r,y1],[x0,y1]);Q([cx+r,ys],[x1,ys],[x1,y1],[cx+r,y1]);for(let i=0;i<N;i++)Q(A[i],A[i+1],[A[i+1][0],y1],[A[i][0],y1]);return A}
// 拱圈浮雕框（面朝 +z）與門洞內壁
function ktRing(b,cx,r,ys,y0,z,w,z1,o={}){const N=o.n||22,L=[];if(ys>y0)L.push([cx-r,y0,-1,0]);for(let i=0;i<=N;i++){const a=PI-i/N*PI;L.push([cx+Math.cos(a)*r,ys+Math.sin(a)*r,Math.cos(a),Math.sin(a)])}if(ys>y0)L.push([cx+r,y0,1,0]);const f=KTA.fret,rep=o.rep||w*8;let s=0;
  for(let i=0;i<L.length-1;i++){const a=L[i],c=L[i+1],l=Math.hypot(c[0]-a[0],c[1]-a[1])*(1+w/2/r*(a[2]!==c[2]?1:0)),O=(q,k)=>[q[0]+q[2]*w*k,q[1]+q[3]*w*k];const a1=O(a,1),c1=O(c,1);
    b.c('#ffffff',.6).t(19,1).q4([[a[0],a[1],z],[c[0],c[1],z],[c1[0],c1[1],z],[a1[0],a1[1],z]].map(p=>p),[[s/rep,f[1]],[(s+l)/rep,f[1]],[(s+l)/rep,f[3]],[s/rep,f[3]]]);
    b.c(KTW,.6).t(0).quad([a1[0],a1[1],z],[c1[0],c1[1],z],[c1[0],c1[1],z-(o.d||1.6)],[a1[0],a1[1],z-(o.d||1.6)]);b.c(o.ic||'#cfccc2',.6).quad([c[0],c[1],z],[a[0],a[1],z],[a[0],a[1],z1],[c[0],c[1],z1]);s+=l}
  return b}
const ktBlk=(b,x0,x1,y0,y1,z0,z1,o)=>b.prism([[x0,z1],[x1,z1],[x1,z0],[x0,z0]],y0,y1,o);
// 正脊與兩端鴟吻
function ktRidge(b,x0,x1,y,z,k=1,rc='#a2601a'){b.c(rc,.6).t(0).bar([[x0,y-.1,z],[x1,y-.1,z]],.85*k,1.25*k);for(const[X,s]of[[x0,-1],[x1,1]]){b.push(X,y+.9*k,z,s>0?0:PI);b.box(-.3*k,-.9*k,0,1.7*k,2.3*k,1.0*k);b.loft(-.2*k,1.2*k,0,[[0,.75*k,.42*k,3,0],[.7*k,.85*k,.42*k,3,.1*k],[1.4*k,.6*k,.36*k,3,-.15*k],[2.0*k,.35*k,.3*k,3,-.5*k],[2.3*k,.1*k,.1*k,3,-.7*k]],10);b.pop()}return b}
// 歇山頂：檐口 w×d，q 為披檐深，H 全坡高；山花貼圖集、紅色博風板
function ktXie(b,D,o){const{cz=0,w,d,y,H,q,ov,cu,k=1,col,rc,brd='#a3190e',eave={}}=o;b.push(0,0,cz);D.push(0,0,cz);const h=d/2,Y=v=>H*(.50*(v/h)+.50*(v/h)*(v/h)),S=ktSides(b.rect(0,0,w,d));ktTiles(b,S,y,q,Y,cu,{col,rc,tw:.7,fl:1.2,nt:5,rw:.6*k,bs:1.6,beast:4});ktEave(b,D,S,y,ov,cu,{fl:1.2,...eave,hb:0});
    const g=w/2-q,z0=h-q;for(const s of[1,-1]){b.push(0,0,0,s>0?0:PI);const R=[];const N=9;let v=0;const V=[];for(let i=0;i<=N;i++){const e=lerp(q,h*.9995,i/N);if(i)v+=Math.hypot((h-q)/N,Y(e)-Y(e-(h-q)/N));V.push(v);R.push([-g-.9,-g/2,g/2,g+.9].map(X=>[X,y+Y(e),h-e]))}b.c(col,.4).t(18,.7).grid(R,(k,i,p)=>[p[0],-V[k]]);b.pop();
      // 山花與紅色博風板
      const X=s*(g-.1),A=[],n=10;for(let i=-n;i<=n;i++){const zz=z0*i/n,e=h-Math.abs(zz);A.push([zz,y+Y(Math.min(e,h))])}const r=KTA.gable,yb=y+Y(q),yt=y+H;b.c('#ffffff',.6).t(19,1);const uv=(zz,yy)=>[lerp(r[0],r[2],clamp((-s*zz/z0+1)/2)),lerp(r[1],r[3],clamp((yy-yb)/(yt-yb)))];for(let i=0;i<2*n;i++){const p=A[i],c=A[i+1],P=[[X,yb-.3,p[0]],[X,yb-.3,c[0]],[X,c[1],c[0]],[X,p[1],p[0]]];if(s>0)P.reverse();b.g.quad(...P.map(v=>b.v(v,[s,0,0],...uv(v[2],v[1]))))}
      b.c(brd,.42).t(0);for(const m of[-1,1]){const L=[];for(let i=0;i<=n;i++){const zz=m*z0*(1-i/n)*1.02;L.push([s*(g+.75),y+Y(Math.min(h,h-Math.abs(zz)))-1.15*k,zz])}for(let i=0;i<n;i++){const p=L[i],c=L[i+1],t=.42*k;b.hex([[p[0]-t,p[1],p[2]],[p[0]+t,p[1],p[2]],[c[0]+t,c[1],c[2]],[c[0]-t,c[1],c[2]]].sort(()=>0),[[p[0]-t,p[1]+1.1*k,p[2]],[p[0]+t,p[1]+1.1*k,p[2]],[c[0]+t,c[1]+1.1*k,c[2]],[c[0]-t,c[1]+1.1*k,c[2]]])}b.c(rc,.6).bar(L.map(v=>[v[0]-s*.1,v[1]+1.15*k,v[2]]),.7*k,.55*k);b.c(brd,.42)}}
    ktRidge(b,-g-.6,g+.6,y+H,0,k,rc);b.pop();D.pop()}
// 沿一邊排斗栱（矩形殿堂用）
function ktKou(D,S,yb,ov,h,nb,P=KTP.palace){const s=S[0],ry=Math.atan2(s.n[0],s.n[1]),lay=3,u=h/(lay+.3);for(let k=0;k<nb;k++){const t=(k+.5)/nb,L=s.l-2*ov,x=s.a[0]-s.ma[0]*ov+s.d[0]*L*t,z=s.a[1]-s.ma[1]*ov+s.d[1]*L*t;D.push(x,yb,z,ry);for(let i=0;i<lay;i++){const y=i*u,o1=(i+1)/lay*ov*.62;D.c(P.sof,.75).t(0).box(0,y,(o1-1)/2,.42,u*.6,Math.max(.4,o1-.4));D.c(P.cell,.6).box(0,y,o1-.1,.44,u*.6,.7);for(const[zz,w]of[[.05,1.5+i*.35],[o1,1.3]]){D.c(zz<.1?'#1f3f49':i%2?P.kou:P.alt||'#2f5f7d',.65);D.box(0,y+u*.3,zz,w,u*.42,.34);for(const e of[-1,1])D.box(e*w*.45,y+u*.7,zz,.46,u*.32,.46)}}D.pop()}}
// ── 殿堂零件（兩廳院、圓山飯店、故宮、廟宇等同類建築共用）
// 配色：tile 瓦、ridge 脊、col 柱、trim 封檐與博風、beam 額枋、hi 線腳、kou 斗栱、in 深處、wall 牆、base 台基
const KTP={palace:{tile:'#b5711f',ridge:'#a65a18',col:'#8e1c10',trim:'#a3190e',beam:'#3c6f63',hi:'#a9b8a4',cell:'#8fae9c',kou:'#4d7a6d',raf:'#4f7d70',sof:'#24443c',in:'#1a332d',wall:'#b7a283',base:'#cfccc2',step:'#77736a'}};
const ktEv=(P,k=1)=>({col:P.tile,tw:.7*k,rf:P.raf,cd:P.in,wh:P.raf,cc:P.kou,sof:P.sof,fa:P.trim,rk:1.2*k,rs:1.0*k,lay:4,th:.5*k,hb:0,fl:1.2*k});
// 台基、正面階梯與欄杆：w×d 為台基底，sw 階梯半寬，run 階梯深
function ktPodium(b,D,o){const{w,d,h,sw=0,run=h*1.8,P=KTP.palace,rail=1}=o,z=d/2;b.c(P.base,.65).t(17,.8).prism(b.rect(0,0,w,d),0,h,{top:b.rect(0,0,w-.6,d-.6)});b.c('#bdb9ad',.7).t(2,1.2).cap(b.rect(0,0,w-1,d-1),h+.03);
  if(sw){b.c(P.step,.85).t(2,1.2).steps(0,0,z+run/2-.6,sw*2,h,run,Math.max(3,Math.round(h/.21)));for(const s of[-1,1]){b.c(P.base,.65).t(17,.8);const X=s*(sw+.6),w=.6,z0=z+run-.6,z1=z-.6,q=(x,y,z)=>[x,y,z];b.quad(q(X+w,0,z0),q(X+w,0,z1),q(X+w,h+.2,z1),q(X+w,.2,z0));b.quad(q(X-w,0,z1),q(X-w,0,z0),q(X-w,.2,z0),q(X-w,h+.2,z1));b.quad(q(X-w,.2,z0),q(X+w,.2,z0),q(X+w,h+.2,z1),q(X-w,h+.2,z1));b.quad(q(X-w,0,z0),q(X+w,0,z0),q(X+w,.2,z0),q(X-w,.2,z0));if(rail)ktRail(D,[[X,.2,z0-.3],[X,h+.1,z1]])}}
  if(rail){const X=w/2-1,Z=d/2-1;ktRail(D,sw?[[-sw-.6,h,Z],[-X,h,Z],[-X,h,-Z],[X,h,-Z],[X,h,Z],[sw+.6,h,Z]]:[[-X,h,Z],[-X,h,-Z],[X,h,-Z],[X,h,Z],[-X,h,Z]],{close:!sw})}return b}
// 四面柱列：nx、nz 為間數，skip 為正中省略的柱數（留出大門）
function ktCols(b,o){const{w,d,y0,y1,nx,nz,skip=0,r=.62,P=KTP.palace}=o,k=r/.62,col=(x,z)=>{b.c('#a5a196',.7).t(0).lathe(x,y0,z,[[k,0],[k,.3*k],[.78*k,.55*k]],12);b.c(P.col,.38).lathe(x,y0+.5*k,z,[[r,0],[r*.97,y1-y0-.5*k]],14)};
  for(let i=0;i<=nx;i++){if(Math.abs(i-nx/2)<skip)continue;for(const s of[-1,1])col(lerp(-w/2,w/2,i/nx),s*d/2)}for(let i=1;i<nz;i++)for(const s of[-1,1])col(s*w/2,lerp(-d/2,d/2,i/nz));return b}
// 額枋彩畫帶
function ktBeam(b,o){const{w,d,y,h=1.7,P=KTP.palace}=o,u=h*1.7;b.c(P.beam,.55).t(0).prism(b.rect(0,0,w,d),y,y+h,{bot:1});b.c(P.hi,.6);for(const a of[h*.07,h*.84])b.prism(b.rect(0,0,w+.12,d+.12),y+a,y+a+h*.09,{cap:0});b.c(P.cell,.55);for(const[l,e,f]of[[w,d,0],[d,w,1]]){const n=Math.max(1,Math.round(l/u));for(let i=0;i<n;i++)for(const s of[-1,1]){const a=(i+.5)/n*l-l/2,c=s*(e/2+.02);f?b.box(c,y+h*.32,a,.1,h*.36,u*.52):b.box(a,y+h*.32,c,u*.52,h*.36,.1)}}return b}
// 斗栱帶：w×d 為檐口外緣，ov 出檐深，sp 間距
function ktBand(b,D,o){const{cz=0,w,d,ov,y,h,sp=3,P=KTP.palace}=o,S=ktSides(b.rect(0,cz,w,d));for(const s of S){const Z=[s];Z.in=S.in;ktKou(D,Z,y,ov,h,Math.max(2,Math.round(s.l/sp)),P)}return b}
// 廡殿頂或下層披檐：q＝d/2 為整座廡殿，較小就是披檐
function ktHip(b,D,o){const{cz=0,w,d,y,H,ov,cu,k=1,P=KTP.palace}=o,q=o.q||d/2,full=!o.q,Y=v=>H*(.5*(v/q)+.5*(v/q)*(v/q));b.push(0,0,cz);D.push(0,0,cz);const S=ktSides(b.rect(0,0,w,d));ktTiles(b,S,y,q,Y,cu,{col:P.tile,rc:P.ridge,tw:.7*k,rw:.6*k,fl:1.2*k,nt:full?12:7,beast:5,bs:full?.7:1});ktEave(b,D,S,y,ov,cu,ktEv(P,k));if(full)ktRidge(b,-(w/2-q),w/2-q,y+H,0,1.1*k,P.ridge);b.pop();D.pop();return b}
// 直式匾額（圖集名稱）
function ktPlaque(b,name,x,y,z,w,h,tilt=.16){b.pushM(new T.Matrix4().makeRotationX(tilt).setPosition(x,y,z));b.c('#7a4f1c',.4).t(0).box(0,0,0,w,h,.4);b.pic(name,[[-w/2,0,.42],[w/2,0,.42],[w/2,h,.42],[-w/2,h,.42]]);return b.pop()}
// 整座殿堂：w×d 為柱列外緣，y0 台基高，hc 柱高，roof＝hip|xie|hip2|xie2；k 為構件粗細，body(b,y0,y1) 可換成自訂牆面
function ktPalace(b,D,o){const{w,d,y0=5.4,hc=10,nx=12,nz=7,skip=1,sw=13,k=1,roof='hip2',P=KTP.palace,ov=7.4*k,H=Math.min(w,d)*.36}=o,y1=y0+hc,bh=1.7*k,kh=2.6*k,W=w+ov*2-.8*k,Z=d+ov*2-.8*k,ye=y1+5.4*k,two=/2$/.test(roof),xs=/^xie/.test(roof);
  if(o.pod!==0)ktPodium(b,D,{w:w+12*k,d:d+14*k,h:y0,sw,run:9.6*k,P});
  if(o.body)o.body(b,y0,y1);else{const iw=w-9*k,id=d-9*k,s=(w-2*k)/nx,hh=(y1-y0)*.74;b.c(P.wall,.75).t(2,1.6).prism(b.rect(0,0,iw,id),y0,y1+k,{cap:0});for(const f of[0,PI]){b.push(0,y0,0,f);for(let i=0;i<nx;i++){const x=(i+.5-nx/2)*s;if(Math.abs(x)+s*.45>iw/2)continue;const dr=Math.abs(x)<s*1.6;b.c(P.col,.5).t(0).box(x,dr?0:hh*.36,id/2,s*.86,dr?hh:hh*.64,.24);b.c('#6e1a12',.5).t(10,Math.max(.6,s*.2)).box(x,dr?.1:hh*.4,id/2+.04,s*.74,dr?hh-.3:hh*.56,.24)}b.pop()}}
  ktCols(b,{w:w-2*k,d:d-2*k,y0,y1,nx,nz,skip,r:.62*k,P});ktBeam(b,{w:w-k,d:d-k,y:y1,h:bh,P});b.c(P.in,.85).t(0).prism(b.rect(0,0,w-1.4*k,d-1.4*k),y1+bh-.2,ye+.8*k);
  if(o.roofs===0)return{y1,ye,W,Z,ov};
  ktBand(b,D,{w:W,d:Z,ov,y:y1+bh,h:kh,sp:3*k,P});const top=(W,Z,y,ov,hh)=>xs?ktXie(b,D,{w:W,d:Z,y,H:hh,q:Math.min(Z*.24,9*k),ov,cu:2*k,k,col:P.tile,rc:P.ridge,brd:P.trim,eave:ktEv(P,k)}):ktHip(b,D,{w:W,d:Z,y,H:hh,ov,cu:2*k,k,P});
  if(!two)top(W,Z,ye,ov,H);else{const q=12*k,w2=w-12*k,d2=d-12*k,h1=6.2*k,yb=y1+9*k,yu=y1+17.4*k,o2=6.3*k;ktHip(b,D,{w:W,d:Z,y:ye,H:h1,q,ov,cu:2*k,k,P});b.c(P.col,.6).t(10,1.8*k).prism(b.rect(0,0,w2,d2),yb,y1+14.2*k,{cap:0});b.c(P.in,.85).t(0).prism(b.rect(0,0,w2,d2),y1+14*k,yu+2*k);ktBeam(b,{w:w2+.6*k,d:d2+.6*k,y:y1+12.4*k,h:1.5*k,P});ktBand(b,D,{w:w2+13*k,d:d2+13*k,ov:o2,y:y1+13.9*k,h:2.3*k,sp:3*k,P});top(w2+13*k,d2+13*k,yu,o2,H)}
  return{y1,ye,W,Z,ov}}
// ── 牌樓：n 間，P=[柱心 x…]，B=[[x,跨距,拱半徑,起拱,牆頂]…]
function ktGate(x,z,ry,P,B,o={}){const TL=o.tile||'#101d5a',TR=o.rc||'#0c1644';const b=new KB(x,z,ry,0),D=new KB(x,z,ry,0),W=KTW,k=o.k||1,dz=1.5*k;
  for(const p of P){const h=Math.max(...B.filter(q=>Math.abs(Math.abs(q[0]-p)-q[1]/2)<.6*k).map(q=>q[4]))-1.2*k,w=3.4*k;b.c(W,.55).t(17,.6*k).prism(b.rect(p,0,w+.7*k,5.2*k),.0,h,{top:b.rect(p,0,w-.3*k,3.7*k)});b.c('#dedacd',.55).t(0).box(p,h-.02,0,w+.5*k,.5*k,4.2*k).box(p,0,0,w+1.4*k,1.1*k,12.4*k);
    for(const s of[-1,1]){b.push(p,0,0,s>0?0:PI);b.c(W,.55).t(17,.8*k).prism([[-1.1*k,2.6*k],[1.1*k,2.6*k],[1.1*k,1.5*k],[-1.1*k,1.5*k]],1.1*k,6.2*k,{top:[[-1.0*k,1.9*k],[1.0*k,1.9*k],[1.0*k,1.5*k],[-1.0*k,1.5*k]]});
      // 抱鼓石（渦卷）
      for(const[zz,yy,r]of[[4.5,2.55,1.45],[2.9,4.1,.95]]){b.pushM(new T.Matrix4().makeRotationZ(-PI/2).setPosition(-1.05*k,yy*k,zz*k));b.c('#e6e2d6',.55).t(0).lathe(0,0,0,[[0,0],[r*.82*k,0],[r*.86*k,.10*k],[r*k,.12*k],[r*k,1.98*k],[r*.86*k,2.0*k],[r*.82*k,2.1*k],[0,2.1*k]],22);for(const y of[-.03,2.13]){b.c('#8f8c82',.7);const L=[];for(let i=0;i<=26;i++){const a=i/26*TAU*1.9,q=r*k*(.70-.58*i/26);L.push([Math.cos(a)*q,y*k,Math.sin(a)*q])}for(let i=0;i<26;i++){const A=L[i],C=L[i+1],w=.055*k,f=(p,s)=>{const l=Math.hypot(p[0],p[2])||1;return[p[0]*(1+s*w/l),p[1],p[2]*(1+s*w/l)]};y<0?b.quad(f(A,1),f(C,1),f(C,-1),f(A,-1)):b.quad(f(A,-1),f(C,-1),f(C,1),f(A,1))}}b.pop()}
      b.pop()}
    b.wall(b.rect(p,0,w+1.2*k,12*k),0,h-.5*k)}
  for(const[cx,sp,r,ys,yT,rh]of B){const w=sp-2.6*k,x0=cx-w/2,x1=cx+w/2;for(const s of[1,-1]){b.push(cx,0,0,s>0?0:PI);ktArch(b,-w/2,w/2,.0,yT,0,r,ys,()=>dz,{pr:.6*k});ktRing(b,0,r,ys,1.1*k,dz+.22*k,1.15*k,0,{d:.24*k,n:20,rep:9.2*k,ic:'#d8d4c8'});
      if(o.panel){b.c(o.panel,.6).t(0);const N=16,y1=ys+r+1.3*k,X=w/2-.5*k;for(let i=0;i<N;i++){const f=q=>{const a=PI-q/N*PI,e=r+1.2*k;return[Math.cos(a)*e,ys+Math.sin(a)*e]},A=f(i),C=f(i+1);if(Math.max(Math.abs(A[0]),Math.abs(C[0]))<X)b.quad([A[0],A[1],dz+.06],[C[0],C[1],dz+.06],[C[0],y1,dz+.06],[A[0],y1,dz+.06])}}
      // 額枋浮雕帶
      const y=ys+r+1.6*k,h=Math.min(1.9*k,yT-y-.4*k);if(h>.6*k){b.c('#e4e0d4',.55).t(0).box(0,y-.12*k,dz,w-.8*k,h+.24*k,.3*k);const m=Math.max(1,Math.round((w-1.4*k)/(h*2.1)));for(let i=0;i<m;i++){const a=lerp(-w/2+.7*k,w/2-.7*k,i/m),c=lerp(-w/2+.7*k,w/2-.7*k,(i+1)/m);b.pic('rail',[[a,y,dz+.17*k],[c,y,dz+.17*k],[c,y+h,dz+.17*k],[a,y+h,dz+.17*k]],1)}}b.pop()}
    b.c('#dedacd',.55).t(0).box(cx,yT-.02,0,w+.4*k,.35*k,3.5*k);
    // 樓頂：廡殿藍瓦、白斗栱
    const W2=w+(o.wx??4.7)*k,Dp=8.4*k,yo=yT+3.0*k,q=Dp/2,H=rh*k,S=ktSides(b.push(0,0,0).pop().rect(cx,0,W2,Dp)),Y=d=>H*(.45*(d/q)+.55*(d/q)*(d/q)),cu=.9*k;
    ktTiles(b,S,yo,q,Y,cu,{col:TL,rc:TR,tw:.42*k,rw:.36*k,fl:.6*k,nt:7,ns:12,beast:4,bs:2});ktEave(b,D,S,yo,2.55*k,cu,{hb:2.3*k,nb:Math.max(3,Math.round(W2/(2.6*k))),fl:.6*k,rs:.62*k,th:.30*k,lay:4,bw:.62*k,rk:.7*k,rise:.55*k,wh:'#e0dac8',cc:'#ddd6c2',sof:'#57534a',cd:'#8d8777',col:TL,tw:.42*k,corner:1});
    const hr=W2/2-q;b.c(TR,.4).t(0).bar([[cx-hr,yo+H-.05,0],[cx+hr,yo+H-.05,0]],.45*k,.75*k);for(const s of[-1,1]){b.push(cx+s*hr,yo+H+.5*k,0,s>0?0:PI);b.box(-.15*k,-.5*k,0,.95*k,1.25*k,.56*k);b.loft(-.1*k,.6*k,0,[[0,.44*k,.25*k,3,0],[.45*k,.5*k,.25*k,3,.08*k],[.9*k,.36*k,.22*k,3,-.12*k],[1.25*k,.2*k,.18*k,3,-.34*k],[1.4*k,0,0,3,-.42*k]],8);b.pop()}}
  if(o.text){const q=B.find(v=>v[0]===0),y=q[3]+q[2]+(q[4]-q[3]-q[2])*.56;for(const s of[1,-1]){b.push(0,0,0,s>0?0:PI);b.c('#ece8dc',.55).t(0).box(0,y-1.9,dz+.1,11.6,3.8,.42);b.c('#cdc8b8',.6).box(0,y-1.6,dz+.3,10.9,3.2,.26);b.pic('plaza',[[-4.6,y-1.38,dz+.585],[4.6,y-1.38,dz+.585],[4.6,y+1.38,dz+.585],[-4.6,y+1.38,dz+.585]],0);b.pop()}}
  b.done();D.done(900);return b}
// 修剪灌木：P=[[高,半徑]…]，輪廓帶起伏；st 為葉片樣式
function ktBush(b,x,z,P,st,col='#e8f0dc'){const n=14,sd=hash2(x,z)*50,R=[];for(let k=0;k<P.length;k++){const[y,r]=P[k],q=[];for(let i=0;i<=n;i++){const a=i/n*TAU,w=1+.07*Math.sin(a*3+sd+y*2.1)+.06*Math.sin(a*5-sd+y*3.7)+.05*Math.sin(a*8+sd*2+y*5.3);q.push([x+Math.sin(a)*r*w,y*(1+.04*Math.sin(a*2+sd)),z+Math.cos(a)*r*w])}R.push(q)}b.c(col,.8).t(22,st).grid(R);return b}
const ktCone=(h,r)=>[[0,r*.72],[h*.08,r*.96],[h*.2,r*1.04],[h*.36,r*.96],[h*.52,r*.80],[h*.68,r*.58],[h*.82,r*.36],[h*.93,r*.16],[h,0]],ktBall=(r)=>[[0,r*.6],[r*.3,r*.93],[r*.7,r*1.04],[r*1.1,r*.94],[r*1.42,r*.68],[r*1.62,r*.36],[r*1.7,0]];
// 草坪近景草葉：每叢 26 葉，隨距離縮短
function ktGrass(L){const R=RNG(77),P=[],N=[],I=[];for(let i=0;i<44;i++){const x=R.r(-.62,.62),z=R.r(-.62,.62),a=R()*TAU,w=.011+R()*.012,h=.07+R()*.09,l=R.r(-.05,.05),m=R.r(-.05,.05),b=P.length/3;P.push(x-Math.cos(a)*w,0,z-Math.sin(a)*w,x+Math.cos(a)*w,0,z+Math.sin(a)*w,x+l,h,z+m);for(let k=0;k<3;k++)N.push(l*3,1,m*3);I.push(b,b+1,b+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',nrm4(N));g.setIndex(I);
  const m=patch(new T.MeshStandardMaterial({roughness:.85,side:T.DoubleSide}),{key:'ckgrass',nosvf:1,u:{tD:{value:TX.grassD}},vp:'varying float vH;',vb:'{vec3 ip=vec3(instanceMatrix[3]);float d=distance(ip.xz,cameraPosition.xz);vH=position.y/.15;transformed.y*=1.-smoothstep(20.,31.,d);transformed.x+=sin(uTime*1.6+ip.x*.7+ip.z*.4)*.10*position.y;}',fp:'varying float vH;uniform sampler2D tD;',map:'{vec3 a=texture2D(tD,vWP.xz/2.4).rgb*.6+texture2D(tD,vWP.zx/3.9+.3).rgb*.4;float l=dot(a,vec3(.3,.5,.2)),q=h21(floor(vWP.xz*9.));diffuseColor.rgb=mix(vec3(.080,.135,.026),vec3(.175,.215,.055),q)*(.45+1.5*l)*mix(.45,1.35,vH);}',norm:'normal*=faceDirection;',lp:'reflectedLight.indirectSpecular*=.2;'});
  new Inst(g,m,L,{dist:31,max:2400,cell:16})}

// ── 基地：地形整理與清除一般建物（在 buildTerrain 之前生效）
const KTG=[],KTS=[];
const ktIn=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const ktDist=(P,x,z)=>{let m=1e9;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1));m=Math.min(m,Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t))}return m};
// X＝基地座標轉世界；P 為基地座標多邊形；y(u,v) 回傳世界高度；m 為外緣順接寬
const ktGrade=(X,P,y,m=16)=>KTG.push({X,P,y,m}),ktSite=(X,P)=>KTS.push({X,P});
const ktXf=(x,z,ry,k)=>new T.Matrix4().makeRotationY(ry).setPosition(x,0,z).scale(V3(k,k,k));
const ktW=(X,u,v)=>{const e=X.elements;return[e[0]*u+e[8]*v+e[12],e[2]*u+e[10]*v+e[14]]};
const ktH=(u,v)=>{const X=LB.X,p=ktW(X,u,v);return GND.terr(p[0],p[1])/X.elements[5]};
{const f0=lmFlat,v0=lmView;lmFlat=function(){f0();const h=GND.hf,G=M.g;for(const q of KTG){const W=q.P.map(p=>ktW(q.X,p[0],p[1])),iv=q.X.clone().invert(),b=OCC.bb(W);for(let j=Math.ceil((b[1]-q.m-M.b[1])/G);j<=(b[3]+q.m-M.b[1])/G;j++)for(let i=Math.ceil((b[0]-q.m-M.b[0])/G);i<=(b[2]+q.m-M.b[0])/G;i++){const x=M.b[0]+i*G,z=M.b[1]+j*G,k=j*M.gx+i;if(h[k]<-.3)continue;const d=ktIn(W,x,z)?0:ktDist(W,x,z);if(d>=q.m)continue;const l=ktW(iv,x,z),t=d/q.m;h[k]=lerp(q.y(l[0],l[1]),h[k],t*t*(3-2*t))}}};
 lmView=function(){v0();const S=KTS.map(q=>q.P.map(p=>ktW(q.X,p[0],p[1])));M.bld=M.bld.filter(b=>{const c=b[6];let x=0,z=0;for(let i=0;i<c.length;i+=2){x+=c[i];z+=c[i+1]}x/=c.length*5;z/=c.length*5;return!S.some(P=>ktIn(P,x,z)||ktDist(P,x,z)<4)})}}
// 折線圓滑化
const ktSm=(P,n=2)=>{for(;n--;){const o=[P[0]];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];if(i)o.push([lerp(a[0],b[0],.25),lerp(a[1],b[1],.25)]);if(i<P.length-2)o.push([lerp(a[0],b[0],.75),lerp(a[1],b[1],.75)])}o.push(P.at(-1));P=o}return P};
// 順著地面鋪路：P 為基地座標折線，w 寬；cb 為路緣石
function ktDrape(b,P,w,o={}){const L=[];P=ktSm(P,o.sm??2);for(let i=0;i<P.length-1;i++){const a=P[i],c=P[i+1],n=Math.max(1,Math.ceil(Math.hypot(c[0]-a[0],c[1]-a[1])/2.2));for(let k=0;k<n;k++)L.push([lerp(a[0],c[0],k/n),lerp(a[1],c[1],k/n)])}L.push(P.at(-1));const N=6,lf=o.lift??.16;let A=0;const V=[],R=L.map((p,i)=>{const a=L[Math.max(0,i-1)],c=L[Math.min(L.length-1,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,nx=-(c[1]-a[1])/l,nz=(c[0]-a[0])/l;if(i)A+=Math.hypot(p[0]-L[i-1][0],p[1]-L[i-1][1]);V.push(A);return Array.from({length:N+1},(_,k)=>{const q=(k/N-.5)*w,x=p[0]+nx*q,z=p[1]+nz*q;return[x,ktH(x,z)+lf,z]})});
  b.c(o.col||'#4a4a4a',o.r??.9).t(o.t??2,o.pr??3).grid(R,(k,i)=>[(i/N-.5)*w,V[k]]);if(o.cb!==0){b.c('#bdb9ad',.75).t(0);for(const k of[0,N])b.bar(R.map(r=>[r[k][0],r[k][1]-.1,r[k][2]]),.32,.28)}
  if(o.zone!==0)for(let i=0;i<L.length-1;i+=4){const j=Math.min(L.length-1,i+4),a=R[i],c=R[j];b.zone([[a[0][0],a[0][2]],[a[N][0],a[N][2]],[c[N][0],c[N][2]],[c[0][0],c[0][2]]],a[3][1]-1,a[3][1]+5)}return b}
// 水面與石砌池緣
function ktWater(b,P,y,o={}){const A=T.ShapeUtils.area(P.map(p=>new T.Vector2(p[0],-p[1])));const Q=A<0?[...P].reverse():P;b.c(o.col||'#2f4038',o.r??.16).t(0).cap(Q,y);if(o.rim!==0){b.c(o.rc||'#c9c5b9',.7).t(0);b.bar([...Q,Q[0]].map(p=>[p[0],y-.25,p[1]]),o.rw||.9,o.rh||.5)}b.zone(Q,-.5,2);return b}
// 攢尖亭：n 邊、柱圈半徑 r、柱高 h
function ktPav(b,D,o){const{n=6,r=4,h=4.4,k=.42,y=0,P=KTP.palace,H=r*.85,base=.7}=o,g=(q,a=PI/n)=>ngon(n,q,a),ov=2.2*k*2,yo=y+base+h+1.6*k,Q=g(r+ov);b.c(P.base,.65).t(17,.5).prism(g(r+1),y,y+base);
  for(const[x,z]of g(r-.2)){b.c(P.col,.4).t(0).cyl(x,y+base,z,.42*k*1.3,.40*k*1.3,h,10)}b.c(P.beam,.55).t(0).prism(g(r+.1),y+base+h-.9*k,y+base+h+.6*k,{cap:0});b.c(P.hi,.6).prism(g(r+.16),y+base+h-.2*k,y+base+h+.05*k,{cap:0});b.c(P.in,.85).prism(g(r-.1),y+base+h-.1,yo+.4*k,{bot:1});
  const S=ktSides(Q),q=(r+ov)*Math.cos(PI/n)*.995,Y=d=>H*(.35*(d/q)+.65*(d/q)*(d/q));ktTiles(b,S,yo,q,Y,1.5*k,{col:P.tile,rc:P.ridge,tw:.7*k,rw:.6*k,fl:.9*k,nt:8,ns:8,beast:3,bs:2});ktEave(b,D,S,yo,ov,1.5*k,{...ktEv(P,k),fl:.9*k,hb:1.3*k,nb:3,lay:3,bw:.7*k});b.c(P.ridge,.4).t(0).lathe(0,yo+H-.1,0,[[.9*k,0],[.7*k,.6*k],[1.1*k,1.3*k],[.8*k,2.1*k],[.25*k,2.7*k],[0,3.4*k]],12);b.wall(g(r+.6),y,y+h);return b}
// 瓦頂圍牆：P 為基地折線，順地面高
function ktWall(b,P,o={}){const{h=2.4,col='#e9e6dd',tile='#a8641c',ridge='#8f5216',sp=10,band='#8f8f88'}=o;for(let i=0;i<P.length-1;i++){const a=P[i],c=P[i+1],l=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.max(1,Math.round(l/sp)),ry=-Math.atan2(c[1]-a[1],c[0]-a[0]),s=l/n;for(let k=0;k<n;k++){const t=(k+.5)/n,x=lerp(a[0],c[0],t),z=lerp(a[1],c[1],t),y=ktH(x,z);b.push(x,y,z,ry);b.c(col,.75).t(0).box(0,.4,0,s,h-.4,.45);b.c(band,.75).t(17,.4).box(0,-1.2,0,s,1.7,.6);b.c(tile,.4).t(18,.32);b.quad([-s/2,h,.85],[s/2,h,.85],[s/2,h+.6,0],[-s/2,h+.6,0]);b.quad([s/2,h,-.85],[-s/2,h,-.85],[-s/2,h+.6,0],[s/2,h+.6,0]);b.c('#cfcabd',.7).t(0).quad([-s/2,h-.02,-.85],[s/2,h-.02,-.85],[s/2,h-.02,.85],[-s/2,h-.02,.85]);b.c(ridge,.4).box(0,h+.52,0,s,.32,.34);b.wall(b.rect(0,0,s,.6),0,h);b.pop()}}return b}
// 紅柱牌樓：P 柱心，B=[[x,跨距,檐口高]…]
function ktRedGate(x,z,ry,P,B,o={}){const y=o.y||0,k=o.k||1,C=o.P||KTP.palace,b=new KB(x,z,ry,y),D=new KB(x,z,ry,y);for(const p of P){const h=Math.max(...B.filter(q=>Math.abs(Math.abs(q[0]-p)-q[1]/2)<.7).map(q=>q[2]));b.c('#c9c5b9',.65).t(17,.5).box(p,-.6,0,1.9*k,1.8*k,3.6*k);b.c(C.col,.4).t(0).cyl(p,1.0*k,0,.62*k,.58*k,h-1*k,16);for(const s of[-1,1])b.bar([[p,1.0*k,s*2.5*k],[p,4.4*k,s*.6*k]],.34*k,.34*k);b.wall(b.rect(p,0,2*k,3.8*k),0,h)}
  for(const[cx,sp,h]of B){b.push(cx,0,0);D.push(cx,0,0);const w=sp-.6*k;ktBeam(b,{w,d:.9*k,y:h-3.4*k,h:1.0*k,P:C});ktBeam(b,{w,d:1.0*k,y:h-1.2*k,h:1.2*k,P:C});b.c('#7c1710',.5).t(0).box(0,h-2.4*k,0,w-.4*k,1.2*k,.5*k);const W2=sp+3.4*k,d=5.6*k;ktBand(b,D,{w:W2,d,ov:2.4*k,y:h,h:1.3*k,sp:1.7*k,P:C});ktHip(b,D,{w:W2,d,y:h+1.7*k,H:2.3*k,ov:2.4*k,cu:.8*k,k:.45*k,P:C});b.pop();D.pop()}
  if(o.text)for(const s of[1,-1]){const q=B.find(v=>v[0]===0);b.text(o.text,0,q[2]-1.8*k,s*.62*k,o.tw||8,s>0?0:PI)}b.done();D.done(900);return b}
// 旗桿與國旗
function ktFlag(b,x,z,h,w=3.6){const y=ktH(x,z);b.c('#bdb9ad',.7).t(17,.5).box(x,y,z,2.4,1.5,2.4);b.c('#d9dcdd',.3).t(8).cyl(x,y+1.5,z,.13,.07,h,10);b.lathe(x,y+1.5+h,z,[[0,0],[.18,.12],[0,.3]],8);const H=w*2/3,N=8,f=u=>[x+.1+u*w*.93,Math.sin(u*5.2)*.22*u],Y=y+1.2+h-H;for(const s of[1,-1])for(let i=0;i<N;i++){const a=f(i/N),c=f((i+1)/N),q=(y0,y1,col,e)=>{b.c(col,.8).t(0);const A=[a[0],y0,z+a[1]+e*s],B=[c[0],y0,z+c[1]+e*s],C=[c[0],y1,z+c[1]+e*s],E=[a[0],y1,z+a[1]+e*s];s>0?b.quad(A,B,C,E):b.quad(B,A,E,C)};if(i<N/2){q(Y,Y+H/2,'#b3121f',0);q(Y+H/2,Y+H,'#14246e',0)}else q(Y,Y+H,'#b3121f',0)}{const c=f(.25),R=H*.13;for(const s of[1,-1]){b.push(c[0],Y+H*.75,z+c[1]+s*.05,s>0?0:PI);b.c('#f2f2ee',.7);for(let i=0;i<12;i++){const a=i/12*TAU;b.tri([Math.cos(a-.2)*R,Math.sin(a-.2)*R,0],[Math.cos(a+.2)*R,Math.sin(a+.2)*R,0],[Math.cos(a)*R*1.75,Math.sin(a)*R*1.75,0])}extr(b,Array.from({length:16},(_,i)=>[Math.cos(i/16*TAU)*R,Math.sin(i/16*TAU)*R]),.01);b.pop()}}return b}
// 園區換樹：清掉多邊形內的樹，再依配置重種（A 為 [u0,v0,u1,v1,間距,種類]，種類 2 欒樹）
function ktTrees(P,A,o={}){const X=LB.X,W=P.map(p=>ktW(X,p[0],p[1])),T0=M.trees,O=[];for(let i=0;i<T0.length;i+=4)if(!ktIn(W,T0[i]/10,T0[i+1]/10))O.push(T0[i],T0[i+1],T0[i+2],T0[i+3]);const R=RNG(o.seed||7),no=o.no||[];for(const[x0,z0,x1,z1,g,k=2]of A)for(let x=x0+g/2;x<x1;x+=g)for(let z=z0+g/2;z<z1;z+=g){const u=x+R.r(-.3,.3)*g,v=z+R.r(-.3,.3)*g;if(no.some(f=>f(u,v)))continue;const q=ktW(X,u,v);O.push(Math.round(q[0]*10),Math.round(q[1]*10),k,R.i(o.s0||78,o.s1||118))}M.trees=O}
