// ───────── 地標：建模工具＋台北 101、中正紀念堂、總統府、圓山飯店、台北車站、國父紀念館、北門、南山、新光 ─────────
const LTX={R:{},g:null};
const LMK={st:[],fp:[],fpy:[],fpo:[],no:0,sl:[],step(dt,c){for(const f of this.st)f(dt,c)}};
const LKSH=`
float ty=floor(vU.z+.5),pr=vU.w;vec2 u=vU.xy;vec3 c=vC.rgb;float rR=vC.a,mt=0.;vec3 tn=vec3(0.,0.,1.),em=vec3(0.);vec2 px=vec2(length(vec2(dFdx(u.x),dFdy(u.x))),length(vec2(dFdx(u.y),dFdy(u.y))))+1e-4;float gr=texture2D(uNoise,vec2(u.x*.043,u.y*.021)+vWP.xz*.003).r,g2=texture2D(uNoise,u*.31).g,far_=length(vWP-cameraPosition);
if(ty<.5){c*=mix(.86,1.08,gr)*mix(.95,1.05,g2);}
else if(ty<1.5){ // 玻璃帷幕：pr=樓高，豎框 1.5m
 float fh=pr;vec2 g=vec2(1.5,fh);vec2 id=floor(u/g);vec2 p=mod(u,g);float mu=bx(p.x-.75,.045,px.x)*0.+clamp(bx(p.x,.04,px.x)+bx(p.x-1.5,.04,px.x),0.,1.);float sp=bx(p.y-.42,.42,px.y);float tr=clamp(bx(p.y-.86,.05,px.y)+bx(p.y,.05,px.y)+bx(p.y-fh,.05,px.y),0.,1.);float h=h21(id),hf=h21(vec2(floor(id.x/5.),id.y));
 c=mix(c*(.62+.35*h),c*1.35,sp);rR=mix(.07+.05*h,.22,sp);mt=.86;tn.xy=(vec2(h,h21(id+7.))-.5)*.020;float ln=max(mu,tr);c=mix(c,vec3(.42,.45,.46),ln);rR=mix(rR,.34,ln);
 float on=step(.52,hf)*step(.22,h)*(1.-sp)*(1.-ln);em=vec3(1.,.83,.58)*mix(.35,1.25,h)*on*uNight*mix(1.,.72,step(.8,hf));}
else if(ty<2.5){ // 石板
 vec2 g=vec2(1.2,.6)*pr;float ro=floor(u.y/g.y);vec2 q=vec2(u.x+mod(ro,2.)*g.x*.5,u.y);vec2 id=floor(q/g),p=mod(q,g);float j=max(bx(p.x,.006,px.x),bx(p.y,.006,px.y));c*=.90+.16*h21(id);c*=mix(.80,1.06,gr);c*=mix(.93,1.06,texture2D(uNoise,u*vec2(.6,1.9)+h21(id)*9.).r);c*=1.-.45*j;}
else if(ty<3.5){ // 琉璃筒瓦：u 橫向、v 沿坡
 float w=pr;float a=fract(u.x/w);float s=sin(a*6.28318);float k=smoothstep(w*.42,w*.12,px.x);float hp=.5+.5*cos(a*6.28318);c*=mix(1.,mix(.42,1.22,hp),k);float rw=fract(u.y/(w*1.25)+step(.5,a)*.0);c*=mix(1.,mix(.72,1.05,smoothstep(.0,.16,rw)),smoothstep(w*.5,w*.14,px.y));c*=mix(.88,.84+.30*h21(floor(vec2(u.x/w,u.y/(w*1.25)))),k);c*=mix(.72,1.08,gr);tn.x=-s*.95*k;rR=mix(.40,.30,hp);}
else if(ty<4.5){ // 紅磚
 vec2 g=vec2(.23,.068);float ro=floor(u.y/g.y);vec2 q=vec2(u.x+mod(ro,2.)*g.x*.5,u.y);vec2 id=floor(q/g),p=mod(q,g);float k=smoothstep(.030,.010,px.y);float j=max(bx(p.x,.006,px.x),bx(p.y,.006,px.y))*k;c*=mix(1.,.74+.52*h21(id),k);c*=mix(.84,1.10,gr);c=mix(c,vec3(.36,.33,.29),max(j*.75,.10*(1.-k)));tn.xy=vec2(0.);}
else if(ty<5.5){ // 牆面開窗：格 pr
 float fh=floor(pr)*.1,cw=fract(pr)*10.;vec2 g=vec2(cw,fh);vec2 id=floor(u/g),p=mod(u,g)-g*.5;vec2 hs=vec2(cw*.34,fh*.30);vec2 e=hs-abs(p);float in_=clamp(e.x/px.x+.5,0.,1.)*clamp(e.y/px.y+.5,0.,1.);float fr=in_*(1.-clamp((e.x-.07)/px.x+.5,0.,1.)*clamp((e.y-.07)/px.y+.5,0.,1.));fr=max(fr,in_*bx(p.x,.035,px.x));float h=h21(id+floor(vWP.xz*.002));vec3 wc=c*mix(.82,1.06,gr)*(1.-.35*smoothstep(.0,.35,-(p.y+hs.y))*smoothstep(hs.x+.1,hs.x-.1,abs(p.x))*g2);float sill=bx(p.y+hs.y+.07,.07,px.y)*step(abs(p.x),hs.x+.12);wc=mix(wc,c*1.18,sill);vec3 gl=vec3(.035,.05,.058)*(.6+.8*h);float sh=clamp((hs.y-p.y)/.45,0.,1.);gl*=mix(.35,1.,sh);c=mix(wc,mix(gl,vec3(.20,.19,.17),fr),in_);rR=mix(rR,mix(.10,.5,fr),in_);em=vec3(1.,.80,.50)*in_*(1.-fr)*step(.45,h)*(.4+h)*uNight;}
else if(ty<6.5){ // 樑枋彩繪
 float L=pr*4.;float a=fract(u.x/L),b=fract(u.y/pr);float k=smoothstep(pr*.5,pr*.08,px.x);vec3 bl=vec3(.020,.075,.20),gn=vec3(.020,.17,.115),gd=vec3(.62,.38,.07),rd=vec3(.36,.035,.022);float m=abs(a-.5)*2.;vec3 q=m<.42?rd:m<.70?bl:gn;float cl=length(vec2((fract(u.x/pr*1.)-.5),(b-.5)));float ring=smoothstep(.06,.02,abs(cl-.27));q=mix(q,gd,ring*.9);q=mix(q,vec3(.72,.66,.52),smoothstep(.12,.07,cl)*.8);float ed=max(smoothstep(.10,.06,b),smoothstep(.90,.94,b));q=mix(q,gd,ed);q=mix(q,gd,smoothstep(.035,.01,min(abs(m-.42),abs(m-.70))));c=mix(vec3(.10,.10,.085),q,k)*mix(.8,1.1,gr);rR=.5;}
else if(ty<7.5){em=pr<0.?c*abs(pr)*mix(.75,1.15,uNight):c*pr*mix(.06,1.,uNight);c*=pr<0.?.22:.6;}
else if(ty<8.5){ // 金屬板
 vec2 g=vec2(1.2,2.4)*pr;vec2 id=floor(u/g),p=mod(u,g);float j=max(bx(p.x,.012,px.x),bx(p.y,.012,px.y));c*=.90+.14*h21(id);c*=mix(.86,1.04,gr);c*=1.-.6*j;mt=.72;tn.xy=(vec2(h21(id+3.),h21(id+9.))-.5)*.03;}
else if(ty<9.5){ // 白大理石
 float v1=abs(texture2D(uNoise,u*vec2(.09,.13)+texture2D(uNoise,u*.05).rg*.7).r-.5);c*=mix(.80,1.03,smoothstep(.0,.07,v1));vec2 g=vec2(1.8,.9)*pr;vec2 p=mod(vec2(u.x+mod(floor(u.y/g.y),2.)*g.x*.5,u.y),g);c*=1.-.32*max(bx(p.x,.007,px.x),bx(p.y,.007,px.y));c*=mix(.82,1.05,gr);}
else if(ty<10.5){ // 格扇門窗
 vec2 g=vec2(pr,pr*2.6);vec2 p=mod(u,g);vec2 e=min(p,g-p);float f=1.-clamp((e.x-.06)/px.x+.5,0.,1.)*clamp((e.y-.07)/px.y+.5,0.,1.);f=max(f,bx(p.y-g.y*.34,.07,px.y));float up=step(g.y*.34,p.y);vec2 q=mod(u,.17)-.085;float la=max(bx(q.x,.014,px.x),bx(q.y,.014,px.y))*up;float gls=up*(1.-la)*(1.-f);c=mix(c*(.75+.25*up),vec3(.055,.045,.03),gls*smoothstep(.2,.03,px.x));em=vec3(1.,.68,.32)*gls*uNight*.8;rR=.45;}
else if(ty<11.5){ // LED 看板
 vec2 q=floor(u*3.);float t=uTime*.25+pr;float w=.5+.5*sin(q.x*.21+t*2.1+sin(q.y*.4+t));vec3 a=mix(vec3(.05,.25,1.),vec3(1.,.12,.45),w),b=mix(vec3(0.,.8,.7),vec3(1.,.55,.05),.5+.5*sin(t*.7+q.x*.05));vec3 l=mix(a,b,smoothstep(.35,.65,texture2D(uNoise,q*.012+vec2(t*.06,-t*.03)).r));vec2 d=fract(u*3.)-.5;float dt=mix(1.,smoothstep(.42,.25,length(d))*1.6,smoothstep(.25,.08,px.x));c=vec3(.02);em=l*dt*mix(.55,1.5,uNight);rR=.3;}
else if(ty<12.5){ // 摩天輪燈條：u=角度比例 v=半徑比例
 float a=u.x,q=u.y,t=uTime*.22;float ph=floor(mod(t*.35,3.));float k=ph<.5?fract(a*3.+q*.6-t):ph<1.5?fract(q*1.6-t*1.4):fract(abs(fract(a*6.)-.5)*1.2+q-t);vec3 h=clamp(abs(fract(k+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);h=mix(vec3(1.),h,.82);em=h*pr*uNight;rR=.5;}
else if(ty<13.5){ // 硫磺噴氣口
 float e=u.y;float m=texture2D(uNoise,vWP.xz*.035).r+.5*texture2D(uNoise,vWP.xz*.17).g-.25;if(m+pr*.0+vC.a*0.<e*1.25-.05)discard;float y=smoothstep(.42,.72,texture2D(uNoise,vWP.xz*.11).b);c=mix(mix(vec3(.42,.38,.32),vec3(.60,.56,.49),g2),vec3(.66,.55,.10),y*.8);c*=mix(.62,1.1,texture2D(uNoise,vWP.xz*.6).r);rR=.95;}
else if(ty<14.5){ // 車窗
 c=vec3(.02,.028,.032);rR=.08;em=vec3(1.,.93,.78)*pr*uNight;}
else if(ty<15.5){ // 自由廣場石材拼花，所有色帶共用同一個鋪面
 vec2 p=vWP.xz-vec2(-1105.,531.);
 float d=length(p),aa=max(.012,fwidth(d)),z=abs(p.y);
 vec3 stone=vec3(.62,.58,.51),slate=vec3(.115,.14,.16),rust=vec3(.38,.18,.11);
 float edge=min(abs(z-5.5),abs(z-29.));
 c=mix(stone,vec3(.39,.33,.27),1.-smoothstep(5.-aa,5.+aa,z));
 c=mix(c,slate,1.-smoothstep(.22-aa,.22+aa,edge));
 if(d<22.){
   float a=atan(p.y,p.x+.00001),ray=abs(sin(a*6.));
   float petal=d-(17.-ray*8.),w=max(.02,fwidth(petal));
   vec3 inlay=mix(stone,slate,smoothstep(-w,w,petal));
   inlay=mix(inlay,rust,1.-smoothstep(.55-w,.55+w,abs(petal+1.)));
   inlay=mix(inlay,stone,smoothstep(17.5-aa,17.5+aa,d));
   inlay=mix(inlay,rust,1.-smoothstep(.42-aa,.42+aa,abs(d-19.)));
   inlay=mix(inlay,slate,1.-smoothstep(.36-aa,.36+aa,abs(d-20.4)));
   inlay=mix(inlay,slate,1.-smoothstep(4.-aa,4.+aa,d));
   c=mix(c,inlay,1.-smoothstep(20.95-aa,20.95+aa,d));
 }
 vec2 tile=abs(fract(p/1.65+.5)-.5)*1.65;
 c*=(.89+.1*gr+.08*h21(floor(p/1.65+.5)))*(1.-.4*bx(min(tile.x,tile.y),.014,aa));}
else if(ty<16.5){ // 花台：葉片與小簇花朵，遠處收斂為平均色
 vec2 p=vWP.xz+vWP.y*vec2(.83,1.17);
 vec3 leaf=texture2D(uNoise,p*.095).rgb;
 float bud=smoothstep(.55,.69,leaf.r+.18*(leaf.g-.5));
 vec3 foliage=vec3(.055,.132,.025)*(.35+leaf.b*1.2);
 c=mix(foliage,c,pr*mix(bud,.29,smoothstep(24.,72.,far_)));
 c*=.64+.7*leaf.g;tn.xy=(leaf.rg-.5)*.58;}
diffuseColor.rgb=c*mix(1.,.72,uWet*(.4+.6*step(.3,vN_.y)));`;
const LA={position:3,normal:3,aC:4,aU:4};
let _lkm=null;const lkMat=()=>_lkm??=lkMk(),lkMk=o=>patch(new T.MeshStandardMaterial({roughness:.8,...o}),{key:'lmk',nosvf:1,u:RDTX(),vp:'attribute vec4 aC,aU;varying vec4 vC,vU;varying vec3 vN_;',vb:`vC=aC;vU=aU;
#ifdef USE_INSTANCING
vN_=mat3(modelMatrix)*mat3(instanceMatrix)*normal;
#else
vN_=mat3(modelMatrix)*normal;
#endif
`,fp:'varying vec4 vC,vU;varying vec3 vN_;'+RDG,map:LKSH,rough:'roughnessFactor=mix(rR,rR*.7,uWet);',
 norm:`{vec3 N=normalize(vN_)*faceDirection,p0=dFdx(vWP),p1=dFdy(vWP);vec2 s0=dFdx(vU.xy),s1=dFdy(vU.xy);vec3 a=cross(p1,N),b=cross(N,p0);vec3 Tn=a*s0.x+b*s1.x,Bn=a*s0.y+b*s1.y;float iv=inversesqrt(max(max(dot(Tn,Tn),dot(Bn,Bn)),1e-12));normal=normalize((viewMatrix*vec4(normalize(Tn*iv*tn.x+Bn*iv*tn.y+N),0.)).xyz);}`,emi:'metalnessFactor=mt;totalEmissiveRadiance+=em;'});
class LB{
  constructor(x=0,z=0,ry=0,y=0){this.g=new GB(LA);this.M=new T.Matrix4().makeRotationY(ry).setPosition(x,y,z);if(LB.X)this.M.premultiply(LB.X);/* 整組地標的旋轉、縮放 */this.S=[];this.k=[1,1,1,.8];this.ty=0;this.pr=1;this.W=[]}
  c(hex,r=.8){const k=new T.Color(hex);this.k=[k.r,k.g,k.b,r];return this}
  t(ty,pr=1){this.ty=ty;this.pr=pr;return this}
  push(x=0,y=0,z=0,ry=0,s=1){this.S.push(this.M.clone());this.M.multiply(new T.Matrix4().makeRotationY(ry).setPosition(x,y,z));if(s!==1)this.M.scale(V3(s,s,s));return this}
  pop(){this.M=this.S.pop();return this}
  v(p,n,u,v){const e=this.M.elements;const P=[e[0]*p[0]+e[4]*p[1]+e[8]*p[2]+e[12],e[1]*p[0]+e[5]*p[1]+e[9]*p[2]+e[13],e[2]*p[0]+e[6]*p[1]+e[10]*p[2]+e[14]];let N=[e[0]*n[0]+e[4]*n[1]+e[8]*n[2],e[1]*n[0]+e[5]*n[1]+e[9]*n[2],e[2]*n[0]+e[6]*n[1]+e[10]*n[2]];const l=Math.hypot(...N)||1;N=N.map(q=>q/l);return this.g.v({position:P,normal:N,aC:this.k,aU:[u,v,this.ty,this.pr]})}
  quad(a,b,c,d,u0=0,v0=0){const s=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],L=p=>Math.hypot(...p),x=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];let n=x(s(c,a),s(d,b));const l=L(n)||1;n=n.map(q=>q/l);const eu=s(b,a),lu=L(eu)||L(s(c,d))||1,E=(L(eu)?eu:s(c,d)).map(q=>q/lu),F=x(n,E),pr=p=>{const w=s(p,a);return[u0+w[0]*E[0]+w[1]*E[1]+w[2]*E[2],v0+w[0]*F[0]+w[1]*F[1]+w[2]*F[2]]};this.g.quad(...[a,b,c,d].map(p=>this.v(p,n,...pr(p))));return this}
  tri(a,b,c){return this.quad(a,b,c,c)}
  box(x,y,z,w,h,d,ry=0,o={}){this.push(x,y,z,ry);this.prism([[-w/2,d/2],[w/2,d/2],[w/2,-d/2],[-w/2,-d/2]],0,h,o);return this.pop()}
  // pts 由正面左→右→後（俯視順時針），pts2 為頂面
  prism(pts,y0,y1,o={}){const Q=o.top||pts.map(([x,z])=>[x*(o.s??1),z*(o.s??1)]),n=pts.length;let u=o.u0||0;for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n],P=Q[i],R=Q[(i+1)%n];if(Math.hypot(q[0]-p[0],q[1]-p[1])>1e-4||Math.hypot(R[0]-P[0],R[1]-P[1])>1e-4)this.quad([p[0],y0,p[1]],[q[0],y0,q[1]],[R[0],y1,R[1]],[P[0],y1,P[1]],o.cu?-Math.hypot(q[0]-p[0],q[1]-p[1])/2:u,o.v0??0);u+=Math.hypot(q[0]-p[0],q[1]-p[1])}
    if(o.cap!==0)this.cap(Q,y1,1);if(o.bot)this.cap(pts,y0,-1);return this}
  cap(Q,y,s=1){const V=Q.map(([x,z])=>new T.Vector2(x,-z));const id=Q.map(([x,z])=>this.v([x,y,z],[0,s,0],x,z));for(const[a,b,c]of T.ShapeUtils.triangulateShape(V,[]))s>0?this.g.ix.push(id[a],id[b],id[c]):this.g.ix.push(id[a],id[c],id[b]);return this}
  lathe(x,y,z,pf,n=24,o={}){this.push(x,y,z,o.ry||0);const m=pf.length;let pv=0;for(let k=0;k<m-1;k++){const[a,b]=[pf[k],pf[k+1]],dr=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dr,dy);if(l<1e-5)continue;const A=[],B=[];for(let i=0;i<=n;i++){const t=i/n*TAU,sx=Math.sin(t),cz=Math.cos(t);let na,nb;if(o.smooth){const f=(p,q)=>{const r=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[(q[1]-p[1])/r,-(q[0]-p[0])/r]},s0=f(pf[Math.max(0,k-1)],k?pf[k]:pf[1]),s1=f(a,b),s2=f(k<m-2?pf[k+1]:pf[k],k<m-2?pf[k+2]:pf[k+1]);na=[s0[0]+s1[0],s0[1]+s1[1]];nb=[s1[0]+s2[0],s1[1]+s2[1]]}else na=nb=[dy/l,-dr/l];const U=t*Math.max(a[0],b[0]);A.push(this.v([sx*a[0],a[1],cz*a[0]],[sx*na[0],na[1],cz*na[0]],U,pv));B.push(this.v([sx*b[0],b[1],cz*b[0]],[sx*nb[0],nb[1],cz*nb[0]],U,pv+l))}for(let i=0;i<n;i++)this.g.quad(A[i],A[i+1],B[i+1],B[i]);pv+=l}return this.pop()}
  cyl(x,y,z,r0,r1,h,n=16,cap=1){return this.lathe(x,y,z,cap?[[r0,0],[r1,h],[0,h]]:[[r0,0],[r1,h]],n)}
  // 折線方管（脊、扶手）
  bar(P,w,h){for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,nx=-dz/l*w/2,nz=dx/l*w/2;const A=[[a[0]+nx,a[1],a[2]+nz],[b[0]+nx,b[1],b[2]+nz],[b[0]+nx,b[1]+h,b[2]+nz],[a[0]+nx,a[1]+h,a[2]+nz]],B=[[b[0]-nx,b[1],b[2]-nz],[a[0]-nx,a[1],a[2]-nz],[a[0]-nx,a[1]+h,a[2]-nz],[b[0]-nx,b[1]+h,b[2]-nz]];this.quad(...A);this.quad(...B);this.quad(A[3],A[2],B[3],B[2]);if(!i)this.quad(B[1],A[0],A[3],B[2]);if(i===P.length-2)this.quad(A[1],B[0],B[3],A[2])}return this}
  // 中式屋頂：檐口 W×D、升起 H、正脊長 R（0 為攢尖）；cv 凹曲、cu 翼角起翹
  roof(x,y,z,W,D,H,R,o={}){const{cv=.42,cu=H*.16,tw=.34,col='#c8860f',rc,sof='#6d1c12',th=.32,out=.5,orn=1,gab=0,ns=20,nt=9}=o;this.push(x,y,z,o.ry||0);const hw=W/2,hd=D/2,hr=R/2;const f=t=>(1-cv)*t+cv*t*t,E=(s)=>Math.pow(Math.abs(2*s-1),3.2);
    // 四面：[檐角A,檐角B,頂A,頂B,檐向]
    const F=[[[-hw,hd],[hw,hd],[-hr,0],[hr,0],[1,0]],[[hw,hd],[hw,-hd],[hr,0],[hr,0],[0,-1]],[[hw,-hd],[-hw,-hd],[hr,0],[-hr,0],[-1,0]],[[-hw,-hd],[-hw,hd],[-hr,0],[-hr,0],[0,1]]];const P=(k,s,t)=>{const q=F[k],a=q[0],b=q[1],c=q[2],d=q[3];const e=E(s)*Math.pow(1-t,3),ex=(a[0]+(b[0]-a[0])*s),ez=(a[1]+(b[1]-a[1])*s),tx=c[0]+(d[0]-c[0])*s,tz=c[1]+(d[1]-c[1])*s;return[lerp(ex*(1+e*out/hw*.8),tx,t),H*f(t)+cu*e,lerp(ez*(1+e*out/hd*.8),tz,t)]};
    for(let k=0;k<4;k++){const ed=F[k][4],row=[];this.c(col,.36).t(3,tw);for(let i=0;i<=nt;i++){const r=[];for(let j=0;j<=ns;j++){const s=j/ns,t=i/nt,p=P(k,s,t),a=P(k,Math.min(1,s+.01),t),b=P(k,Math.max(0,s-.01),t),c=P(k,s,Math.min(1,t+.01)),d=P(k,s,Math.max(0,t-.01));const e=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],g=[c[0]-d[0],c[1]-d[1],c[2]-d[2]];let n=[e[1]*g[2]-e[2]*g[1],e[2]*g[0]-e[0]*g[2],e[0]*g[1]-e[1]*g[0]];if(n[1]<0||Math.hypot(...n)<1e-9)n=Math.hypot(...n)<1e-9?[0,1,0]:n.map(v=>-v);const dep=Math.hypot(t*(Math.abs(ed[0])?hd:hw-hr),p[1]);r.push(this.v(p,n,p[0]*ed[0]+p[2]*ed[1],-dep))}row.push(r)}for(let i=0;i<nt;i++)for(let j=0;j<ns;j++)this.g.quad(row[i][j],row[i][j+1],row[i+1][j+1],row[i+1][j]);
      // 檐口封板、勾頭滴水帶、底面與椽條
      for(let j=0;j<ns;j++){const a=P(k,j/ns,0),b=P(k,(j+1)/ns,0),dn=(p,h)=>[p[0],p[1]-h,p[2]];this.c(rc||col,.4).t(3,tw);this.quad(dn(a,th*.55),dn(b,th*.55),b,a,(a[0]*ed[0]+a[2]*ed[1]));this.c('#1d5b46',.5).t(6,Math.max(.35,th));const sh=(p,q)=>[p[0]*(1-q/hw),p[1],p[2]*(1-q/hd)];const a1=dn(sh(a,.25),th*.55),b1=dn(sh(b,.25),th*.55),a2=dn(sh(a,.25),th*1.5),b2=dn(sh(b,.25),th*1.5);this.quad(a2,b2,b1,a1,j*W/ns);this.c(sof,.8).t(0);const inn=o.inn??.72;const c=[a[0]*inn,-th*1.5+H*.02,a[2]*inn],d=[b[0]*inn,-th*1.5+H*.02,b[2]*inn];this.quad(c,d,b2,a2)}}
    // 脊
    const rh=o.rh??Math.max(.35,H*.075),rw=rh*.8,rk=rc||col;this.c(rk,.42).t(0);if(R>0){const N=10,L=[];for(let i=0;i<=N;i++){const s=i/N;L.push([lerp(-hr,hr,s),H-.05+rh*.75*Math.pow(Math.abs(2*s-1),4),0])}this.bar(L,rw,rh*1.5);if(orn)for(const sd of[-1,1]){this.push(sd*hr,H+rh*1.6,0,sd>0?0:PI);const q=rh*1.15;this.box(-q*.1,-q*.4,0,q*1.1,q*1.3,rw*1.1);this.bar([[-q*.3,q*.8,0],[-q*.1,q*1.5,0],[-q*.7,q*2.0,0]],rw*.55,q*.35);this.pop()}}
    for(let k=0;k<4;k++){const L=[];for(let i=0;i<=nt;i++){const p=P(k,1,i/nt);L.push([p[0],p[1]-.03,p[2]])}this.bar(L,rw*.8,rh);if(orn){const e=P(k,1,.02),g=P(k,1,.10);for(let m=0;m<4;m++){const p=P(k,1,.05+m*.045);this.cyl(p[0],p[1]+rh,p[2],rh*.28,rh*.10,rh*.8,7)}}}
    return this.pop()}
  // 台階：正面 +z
  steps(x,y,z,w,h,d,n,ry=0){this.push(x,y,z,ry);for(let i=0;i<n;i++){const a=h*i/n,b=h*(i+1)/n,z0=d/2-d*i/n,z1=d/2-d*(i+1)/n;this.quad([-w/2,a,z0],[w/2,a,z0],[w/2,b,z0],[-w/2,b,z0]);this.quad([-w/2,b,z0],[w/2,b,z0],[w/2,b,z1],[-w/2,b,z1])}for(const s of[-1,1]){const a=[s*w/2,0,d/2],b=[s*w/2,0,-d/2],c=[s*w/2,h,-d/2];s>0?this.tri(a,b,c):this.tri(b,a,c)}return this.pop()}
  // 望柱欄杆
  bal(P,h=1.1,sp=2.4){for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dz),n=Math.max(1,Math.round(l/sp)),ry=-Math.atan2(dz,dx);for(let k=0;k<=n;k++){if(k===n&&i<P.length-2)break;const t=k/n,x=a[0]+dx*t,y=a[1]+dy*t,z=a[2]+dz*t;this.box(x,y,z,.24,h*1.02,.24,ry);this.lathe(x,y+h*1.02,z,[[.09,0],[.14,.06],[.14,.2],[.05,.30],[0,.32]],8)}const off=(q,o)=>[q[0],q[1]+o,q[2]];this.bar([off(a,h*.80),off(b,h*.80)],.16,.12);this.bar([off(a,h*.10),off(b,h*.10)],.12,h*.42)}return this}
  pushM(m){this.S.push(this.M.clone());this.M.multiply(m);return this}
  hex(a,b){for(let i=0;i<4;i++){const j=(i+1)%4;this.quad(a[i],a[j],b[j],b[i])}this.quad(b[0],b[1],b[2],b[3]);return this.quad(a[3],a[2],a[1],a[0])}
  grid(R,uv){ // R[k][i] 位置格，法線以差分求得；k 往上、i 由左至右（自外側看）
    const K=R.length,N=R[0].length,cl=Math.hypot(...R[K>>1][0].map((v,q)=>v-R[K>>1][N-1][q]))<1e-3;const id=R.map((r,k)=>{let u=0;return r.map((p,i)=>{const a=r[i?i-1:cl?N-2:0],b=r[i<N-1?i+1:cl?1:N-1],c=R[k?k-1:0][i],d=R[k<K-1?k+1:K-1][i];const e=b.map((v,q)=>v-a[q]),f=d.map((v,q)=>v-c[q]);let n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];if(Math.hypot(...n)<1e-9)n=[0,f[1]<0?-1:1,0];if(i)u+=Math.hypot(...p.map((v,q)=>v-r[i-1][q]));const w=uv?uv(k,i,p):[u,p[1]];return this.v(p,n,w[0],w[1])})});for(let k=0;k<K-1;k++)for(let i=0;i<N-1;i++)this.g.quad(id[k][i],id[k][i+1],id[k+1][i+1],id[k+1][i]);return this}
  // 超橢圓放樣：S=[[y,rx,rz,e,ox,oz]…]
  loft(x,y,z,S,n=48,o={}){this.push(x,y,z,o.ry||0);const f=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),2/e);const ring=([yy,rx,rz,e=2,ox=0,oz=0])=>Array.from({length:n+1},(_,i)=>{const t=i/n*TAU;return[ox+f(Math.sin(t),e)*rx,yy,oz+f(Math.cos(t),e)*rz]});let A=0;const vv=S.map((s,k)=>k?A+=Math.hypot(s[0]-S[k-1][0],s[1]-S[k-1][1]):0);const R=S.map(ring);if(o.flat){for(let k=0;k<S.length-1;k++){A=vv[k];this.grid([R[k],R[k+1]],(q,i)=>[i/n*TAU*(o.r||S[0][1]),vv[k+q]])}}else this.grid(R,(k,i)=>[i/n*TAU*(o.r||S[0][1]),vv[k]]);return this.pop()}
  // 沿折線掃掠凸斷面；P=[x,y,z,nx,nz]，C=[o,h]
  sweep(P,C,o={}){const cx=C.reduce((a,c)=>a+c[0],0)/C.length,cy=C.reduce((a,c)=>a+c[1],0)/C.length;let A=0;for(let i=0;i<C.length;i++){const j=(i+1)%C.length;A+=C[i][0]*C[j][1]-C[j][0]*C[i][1]}const Q=A<0?C:[...C].reverse();const at=(p,c)=>[p[0]+p[3]*c[0],p[1]+c[1],p[2]+p[4]*c[0]];let u=0;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];for(let k=0;k<Q.length;k++){const c=Q[k],d=Q[(k+1)%Q.length];this.quad(at(a,c),at(b,c),at(b,d),at(a,d),u)}u+=Math.hypot(b[0]-a[0],b[2]-a[2])}
    if(o.cap)for(const[p,s]of[[P[0],1],[P.at(-1),-1]]){const m=at(p,[cx,cy]);for(let k=0;k<Q.length;k++){const c=at(p,Q[k]),d=at(p,Q[(k+1)%Q.length]);s>0?this.tri(m,c,d):this.tri(m,d,c)}}return this}
  tube(P,rs,n=12){const R=P.map((p,k)=>{const a=P[Math.max(0,k-1)],b=P[Math.min(P.length-1,k+1)];const t=V3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),u=Math.abs(t.y)>.9?V3(1,0,0):V3(0,1,0),s=V3().crossVectors(u,t).normalize(),w=V3().crossVectors(t,s),r=Array.isArray(rs)?rs[k]:rs;return Array.from({length:n+1},(_,i)=>{const g=-i/n*TAU,c=Math.cos(g)*r,d=Math.sin(g)*r;return[p[0]+s.x*c+w.x*d,p[1]+s.y*c+w.y*d,p[2]+s.z*c+w.z*d]})});return this.grid(R)}
  text(k,x,y,z,w,ry=0,em=0,h){const q=LTX.R[k];if(!q)return this;const H=h||w/q[4];this.push(x,y,z,ry);const e=this.M.elements,P=[[-w/2,-H/2],[w/2,-H/2],[w/2,H/2],[-w/2,H/2]].map(([a,b])=>[e[0]*a+e[4]*b+e[12],e[1]*a+e[5]*b+e[13],e[2]*a+e[6]*b+e[14]]);const n=[e[8],e[9],e[10]],U=[[q[0],1-q[3]],[q[2],1-q[3]],[q[2],1-q[1]],[q[0],1-q[1]]];LTX.g.quad(...P.map((p,i)=>LTX.g.v({position:p,normal:n,aU:[...U[i],em]})));return this.pop()}
  // 碰撞牆（與 prism 同向的多邊形）
  wall(pts,y0,y1){const e=this.M.elements,G=pts.map(([x,z])=>[e[0]*x+e[8]*z+e[12],e[2]*x+e[10]*z+e[14]]);y0=y0*e[5]+e[13];y1=y1*e[5]+e[13];OCC.put(G,y0,y1,'l');LMK.fp.push(G);LMK.fpy.push([y0,y1]);LMK.fpo.push(LMK.no);for(let i=0;i<G.length;i++){const a=G[i],b=G[(i+1)%G.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.05)continue;WD.walls.add(a[0],a[1],b[0],b[1],{x:a[0],z:a[1],X:b[0],Z:b[1],nx:-dz/l,nz:dx/l,y0:y0-1,y1})}return this}
  zone(pts,y0,y1){const e=this.M.elements;OCC.put(pts.map(([x,z])=>[e[0]*x+e[8]*z+e[12],e[2]*x+e[10]*z+e[14]]),y0*e[5]+e[13],y1*e[5]+e[13],'l');return this}
  slab(x,z,w,d,h=.14){const e=this.M.elements;LMK.sl.push(this.rect(x,z,w,d).map(([x,z])=>[e[0]*x+e[8]*z+e[12],e[2]*x+e[10]*z+e[14]]));return this.prism(this.rect(x,z,w,d),0,h)}
  rect(x,z,w,d){return[[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2],[x-w/2,z-d/2]]}
  done(vis=0,mat){LMK.no++;const g=this.g.build(),m=addMesh(g,mat||lkMat(),mat?{}:{cast:1}),b=g.boundingSphere;if(vis)(WD.lod??=[]).push({m,x:b.center.x,z:b.center.z,r:b.radius+vis-Q.det*2.6});return m}}
// 地標基地整平、遮擋視線的樓房限高（於地形與建物生成前呼叫）
const LMF=[[-1283,-2670,-1167,-2596,14.6],[63,-3852,231,-3600,.0],[-1745,-1939,-1609,-1843,.0]];
function lmFlat(){const h=GND.hf,G=M.g;for(const[x0,z0,x1,z1,y]of LMF)for(let j=Math.ceil((z0-M.b[1])/G);j<=(z1-M.b[1])/G;j++)for(let i=Math.ceil((x0-M.b[0])/G);i<=(x1-M.b[0])/G;i++)h[j*M.gx+i]=y}
const LMV=[[-1413.9,-2622.7,-1083.9,-2416.7,4],[-1932,164,-1842,224,6]];
function lmView(){M.bld=M.bld.filter(b=>{const c=b[6];let x=0,z=0;for(let i=0;i<c.length;i+=2){x+=c[i];z+=c[i+1]}x/=c.length*5;z/=c.length*5;for(const[a,q,A,Q,f]of LMV)if(x>a&&x<A&&z>q&&z<Q){if(b[4]>0)return false;b[0]=Math.min(b[0],f)}return true})}
const ngon=(n,r,a0=0,sx=1,sz=1)=>Array.from({length:n},(_,i)=>{const a=a0+i/n*TAU;return[Math.sin(a)*r*sx,Math.cos(a)*r*sz]});
const extr=(b,pts,d,y=0)=>{ // 平面輪廓（xy）往 +z 擠出
  const V=pts.map(p=>new T.Vector2(...p));const f=(z,s)=>{const id=pts.map(([x,q])=>b.v([x,q+y,z],[0,0,s],x,q));for(const[p,q,r]of T.ShapeUtils.triangulateShape(V,[])){const c=(pts[q][0]-pts[p][0])*(pts[r][1]-pts[p][1])-(pts[q][1]-pts[p][1])*(pts[r][0]-pts[p][0]);(c>0)===(s>0)?b.g.ix.push(id[p],id[q],id[r]):b.g.ix.push(id[p],id[r],id[q])}};f(d,1);let A=0;for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length];A+=p[0]*q[1]-q[0]*p[1]}for(let i=0;i<pts.length;i++){let p=pts[i],q=pts[(i+1)%pts.length];if(A<0)[p,q]=[q,p];b.quad([p[0],p[1]+y,d],[p[0],p[1]+y,0],[q[0],q[1]+y,0],[q[0],q[1]+y,d])}};
// ── 台北 101
function lm101(){const b=new LB(1000,603,0);const cr=(h,n)=>{const o=[];for(let k=0;k<4;k++){const a=k*PI/2,c=Math.cos(a),s=Math.sin(a);for(const[x,z]of[[h-2*n,h],[h-2*n,h-n],[h-n,h-n],[h-n,h-2*n],[h,h-2*n]])o.push([x*c+z*s,-x*s+z*c])}return o};
  const GL_='#56706a',ST='#929b98';
  // 101 廣場花崗石鋪面、階梯景觀花台與紅底 LOVE 雕塑
  b.c('#c2beb5',.72).t(2,1.5).slab(0,1,79,110,.14);
  b.c('#8d908d',.65).t(2,1.2).box(0,.14,55.5,52,.03,1.2).box(0,.14,-53.5,50,.03,1.2);
  // 台北 101 經典紅色「LOVE」雕塑（松智路側開放廣場，朝東）
  {b.push(35.2,.14,10,PI/2);
    b.c('#2c3034',.55).t(2,.8).box(0,0,0,5.2,.52,2.6);b.c('#44494e',.45).t(0).box(0,.52,0,4.6,.18,2.1);
    const R_='#c81e1a',RS='#9a1512';
    // 下排 V、E（高 1.75m）
    b.push(0,.70,0);
    // V
    b.c(R_,.32).t(0).box(-1.25,0,0,.44,1.75,.56,-.22).box(-.55,0,0,.44,1.75,.56,.22);
    // E
    b.box(.42,0,0,.42,1.75,.56).box(1.05,0,0,1.15,.36,.56).box(.95,.72,0,.95,.32,.56).box(1.05,1.39,0,1.15,.36,.56);
    // 上排 L、傾斜 O
    b.push(0,1.76,0);
    b.box(-1.35,0,0,.42,1.75,.56).box(-.78,0,0,1.15,.36,.56);
    b.push(.95,.90,0);b.pushM(new T.Matrix4().makeRotationZ(-.42));
    b.c(R_,.32).box(-.62,-.78,0,.38,1.56,.56).box(.62,-.78,0,.38,1.56,.56).box(0,.44,0,1.52,.36,.56).box(0,-.78,0,1.52,.36,.56);
    b.c(RS,.4).box(0,-.17,0,.48,.62,.42);
    b.pop();b.pop();b.pop();b.pop();
    b.c('#ffe2b4').t(7,1.4).box(0,.53,1.12,4.0,.06,.08).box(0,.53,-1.12,4.0,.06,.08);
    b.wall(b.rect(0,0,5.4,2.8),0,4.5);b.pop();}
  // 東西兩側廣場花台與現代景觀矮燈柱
  for(const z of[-14,16])lmBed(b,-35.0,z,5.2,12);
  lmBed(b,35.2,-13,5.0,13);
  for(const x of[-35.2,35.6])for(const z of[-24,2,26]){
    b.c('#2e3438',.45).t(8).box(x,.14,z,.24,4.2,.24);
    b.c('#fff0cc').t(7,1.8).box(x,3.6,z,.28,.55,.28);
  }
  // 基座塔身 1–25F：向內斜收
  b.c(GL_,.1).t(1,4.2).prism(cr(30.5,2.6),0,105,{top:cr(24.2,2.2),cap:1,cu:1});b.c(ST,.35).t(8,1).prism(cr(24.9,2.2),105,108.5);b.prism(cr(23.2,2.2),108.5,113);
  for(const y of[21,42,63,84])b.c(ST,.35).t(8,1).prism(cr(30.7-6.3*y/105,2.5),y,y+.9,{top:cr(30.65-6.3*(y+.9)/105,2.5)});
  // 八節如意斗（含轉角斜撐與分色眉燈）
  const cloud=[];for(let i=0;i<=40;i++){const t=i/40*PI;const r=1+.24*Math.cos(t*6);cloud.push([Math.cos(t)*4.6*r,Math.sin(t)*3.2*r])}cloud.push([-2.2,-1.4],[0,-2.6],[2.2,-1.4]);
  for(let m=0;m<8;m++){const y=113+m*33.6;b.c(GL_,.1).t(1,4.2).prism(cr(21.4,2.1),y,y+30.6,{top:cr(25.8,2.5),cu:1});b.c(ST,.32).t(8,1).prism(cr(26.6,2.55),y+30.6,y+32.0,{bot:1});b.prism(cr(24.6,2.4),y+32,y+33.6);
    b.c(m%2?'#ffd9a0':'#d8f6e8').t(7,1.8).prism(cr(26.75,2.55),y+30.42,y+30.66,{cap:0});
    for(let k=0;k<4;k++){b.push(0,y,0,k*PI/2);b.c('#aeb8b6',.3).t(8,.8);b.push(0,3.4,21.7);extr(b,cloud,1.3);b.pop();b.box(0,0,21.6,9.5,.7,1.6);b.c(ST,.32);for(const s of[-1,1])b.quad([s*6.4-.35,2,21.9],[s*6.4+.35,2,21.9],[s*6.4+.35,30.6,26.1],[s*6.4-.35,30.6,26.1]);for(const s of[-1,1]){b.push(s*20.8,29.8,24.6,s*PI/4);b.box(0,0,0,2.8,1.6,2.8);b.pop()}b.pop()}}
  // 古錢幣
  for(let k=0;k<4;k++){b.push(0,96,0,k*PI/2);b.c('#b9bdb6',.3).t(8,.6);for(let i=0;i<40;i++){const a=i/40*TAU,c=(i+1)/40*TAU,R=6.4,r=4.6,z=25.6,P=(t,q,w)=>[Math.sin(t)*q,Math.cos(t)*q+7,w];b.quad(P(c,R,z+1),P(a,R,z+1),P(a,r,z+1),P(c,r,z+1));b.quad(P(a,R,z-1),P(a,R,z+1),P(c,R,z+1),P(c,R,z-1));b.quad(P(a,r,z+1),P(a,r,z-1),P(c,r,z-1),P(c,r,z+1))}for(const[x,y,w,h]of[[0,8.9,5.4,1.1],[0,4,5.4,1.1],[-2.2,5,1.1,4],[2.2,5,1.1,4]])b.box(x,y,25.6,w,h,1.5);b.pop()}
  // 頂部觀景層與塔尖
  let y=381.8;b.c(ST,.3).t(8,1).prism(cr(21.5,2.1),y,y+3);b.c(GL_,.1).t(1,4.2).prism(cr(18.6,2),y+3,y+13,{cu:1});b.c(ST,.3).t(8,1).prism(cr(19.4,2),y+13,y+14.4);b.c(GL_,.1).t(1,4.2).prism(cr(13.4,1.6),y+14.4,y+27,{cu:1});b.c(ST,.3).t(8,1).prism(cr(14.2,1.6),y+27,y+28.2);b.c(GL_,.1).t(1,4.2).prism(cr(9.6,1.3),y+28.2,y+58,{top:cr(8.6,1.2),cu:1});b.c(ST,.3).t(8,1).prism(cr(9.8,1.3),y+58,y+60);
  b.c('#ff9a3c').t(7,3.4);b.prism(cr(8.75,1.2),y+52,y+57.8,{top:cr(8.7,1.2),cap:0});b.c('#c3cac8',.28).t(8,.7).lathe(0,y+60,0,[[6.2,0],[5.6,3],[4.4,3.2],[4.1,9],[3.1,9.3],[2.9,18],[2.0,18.4],[1.8,30],[1.2,30.4],[1.0,46],[.55,46.5],[.4,60],[.05,66]],20);b.c('#ff3a22').t(7,8).cyl(0,y+126,0,.35,.35,.9,8);
  // 裙樓商場（強化側面玻璃帷幕與香檳金立面飾條）
  b.c('#a8aca6',.6).t(2,1.6);b.prism(b.rect(0,38,78,34),0,29);b.c('#5b7f78',.1).t(1,5.6).prism(b.rect(0,55.4,70,1.4),1.5,27.5);b.c(GL_,.1).t(1,5.6).prism(b.rect(0,40,62,20),29,37,{top:b.rect(0,38,50,12)});b.c('#a8aca6',.6).t(2,1.6);b.prism(b.rect(0,-38,76,28),0,24);b.c('#5b7f78',.1).t(1,5.6).prism(b.rect(0,-52.6,62,1.2),1.5,22.5);
  for(const s of[-1,1]){b.c('#547470',.1).t(1,4.8).box(s*38.9,1.5,38,.7,25,26);b.c('#d3b886',.35).t(8).box(s*39.3,26.6,38,.4,1.1,28);b.c('#547470',.1).t(1,4.8).box(s*37.9,1.5,-38,.7,20.5,22)}
  b.c('#c9cec9',.35).t(8,1);for(const s of[-1,1])b.box(s*24,0,57.5,3,33,3.4);b.box(0,29,57.4,51,3.2,3.2);b.c('#ffe6bf').t(7,1.5).box(0,28.6,57.6,45,.35,2);for(const s of[1,-1]){b.push(0,9.2,s>0?58.4:-54.2,s>0?0:PI);b.c('#d3d8d4',.3).t(8,1).box(0,0,0,28,.5,6,0,{bot:1});b.c('#ffe9c9').t(7,2.4).box(0,-.12,0,25,.12,5,0,{bot:1});b.pop()}
  // 南北入口：挑簷拉桿、香檳色豎向遮陽片與玻璃門
  for(const side of [1,-1]){
    const front=side===1;
    b.push(0,0,front?56.1:-53.2,front?0:PI);
    const trim='#d3b886',ink='#153333',top=front?27.5:22.5;
    for(const s of [-1,1]){
      for(let i=0;i<5;i++){
        const x=s*(14.8+i*1.54);
        b.c(trim,.35).t(8).box(x,.1,.41,.32,top-1-i*.65,.92,s*.27);
      }
      for(const x of [6,12]){
        b.c('#889792',.32).t(8).tube([[x*s,9.65,front?4.9:3.6],[x*s,14,0]],.082,6);
      }
    }
    b.c(ink,.35).t(0).box(0,0,.15,27,8.95,.52);
    for(let i=-4;i<=4;i++){
      const x=i*2.92;
      b.c('#4c6966',.1).t(1,4.25).box(x,.12,.52,2.75,8.55,.25);
      b.c(trim,.32).t(8).box(x,0,.69,.11,4.15,.14);
      for(const s of [-1,1])b.box(x+s*.18,.95,.81,.055,1.25,.1);
    }
    b.c(trim,.32).t(8).box(0,8.61,.55,27.5,.31,.64)
      .box(0,9.06,front?5.3:3.9,28,.29,.22);
    b.c('#ac9361',.36).t(8).box(0,19,.35,24,4.52,.84);
    b.c(ink).t(0).box(0,19.16,.84,23.7,4.2,.16);
    b.text('mall',0,21.26,1.0,23.5,0,1.1);
    b.pop();
  }
  b.wall(b.rect(0,1.5,78,107),0,40);
  b.wall(b.rect(0,56,70,2),0,28);
  b.wall(b.rect(0,-53,62,2),0,22);
  for(const s of [-1,1])b.wall(b.rect(s*24,58.1,3,2.2),0,33);
  b.zone(b.rect(0,1,80,110),0,260);
  b.done()}
// ── 臺北南山廣場（雙手合十摺面塔冠＋微風南山鑽石副館）、新光摩天大樓
function lmTowers(){let b=new LB(1102,612.5,0);
  b.c('#c4c2ba',.72).t(2,1.5).slab(-2,-6,84,110,.14);
  const P=(w,d)=>[[-w,d],[w,d],[w+4,d-7],[w+4,-d+7],[w,-d],[-w,-d],[-w-4,-d+7],[-w-4,d-7]];
  // 主塔身：斜切玻璃帷幕＋銀白鋁格柵豎肋
  b.c('#55737d',.09).t(1,4.3).prism(P(20,25),0,192,{top:P(16.2,20.2),cu:1});
  b.c('#c7cfd2',.28).t(8,1.1);
  for(let i=-3;i<=3;i++){const x=i*5.2;b.bar([[x,20,25.2],[x*.81,192,20.4]],.48,.65);b.bar([[x,20,-25.2],[x*.81,192,-20.4]],.48,.65)}
  for(const s of[-1,1])for(const e of[-1,1])b.bar([[s*20.1,0,e*25.3],[s*16.2,192,e*20.4]],1.1,1.1);
  // 雙手合十不對稱摺面雙峰塔冠（北高 272m、南低 244m）
  b.c('#688a95',.08).t(1,4.2).prism(P(16.0,8.8).map(([x,z])=>[x,z-10.2]),192,272,{top:P(5.2,1.6).map(([x,z])=>[x,z-2.6]),cu:1});
  b.c('#5b7c88',.08).t(1,4.2).prism(P(15.6,8.2).map(([x,z])=>[x,z+10.0]),192,244,{top:P(6.4,1.8).map(([x,z])=>[x,z+3.6]),cu:1});
  b.c('#dde4e6',.28).t(8,1);
  for(const s of[-1,1]){b.bar([[s*16,192,-19],[s*5.2,272,-4.2]],.9,.9);b.bar([[s*15.6,192,18.2],[s*6.4,244,5.4]],.9,.9)}
  b.c('#fff2d6').t(7,2.0);
  for(const s of[-1,1]){b.quad([s*11-1.1,192,-18.8],[s*11+1.1,192,-18.8],[s*4.2+.4,271,-4.1],[s*4.2-.4,271,-4.1]);b.quad([s*11-1.1,192,18.0],[s*11+1.1,192,18.0],[s*4.8+.4,243,5.3],[s*4.8-.4,243,5.3])}
  b.c('#ff3a22').t(7,7).cyl(0,272.2,-2.6,.28,.28,.7,8);
  // 微風南山裙樓＋北側鑽石幾何藝文副館＋LED 看板
  b.c('#e3e6e2',.48).t(2,1.5).prism(b.rect(0,4,76,82),0,21);
  b.c('#52707a',.09).t(1,4.8).prism(b.rect(0,4,77.2,64),2.2,18.5,{cap:0}).prism(b.rect(0,4,62,82.8),2.2,18.5,{cap:0});
  b.c('#d8dde0',.32).t(8,1).box(-39.2,7.8,4,3.4,.55,34).c('#fff1d4').t(7,2.0).box(-39.2,7.62,4,2.8,.12,30);
  b.t(11,1.3).box(-38.6,13.5,-16,.24,5.2,18);
  // 鑽石摺面副館（北側面對松壽路）
  b.push(-6,0,-46);
  const dm=[[-26,12],[22,12],[28,-4],[18,-14],[-18,-14],[-30,-2]];
  b.c('#e9eceb',.42).t(8,1.3).prism(dm,0,15,{top:dm.map(([x,z])=>[x*.78,z*.74])});
  b.c('#6a8b94',.08).t(1,4.2).prism(dm.map(([x,z])=>[x*.79,z*.75]),2,13.2,{cap:0});
  b.c('#fff2d4').t(7,1.4).prism(dm.map(([x,z])=>[x*.79,z*.75]),14.8,15.1,{cap:0});
  b.wall(dm,0,16);b.pop();
  lmBed(b,-34,42,8,5);lmBed(b,28,-48,14,4.5);
  // 捷運台北 101／世貿站東側玻璃入口（信義路側，避開大樓與人行道）
  lmMrtEntry(b,-32,46,0,'#d62828','ex_101');
  b.wall(b.rect(0,4,78,84),0,40);b.zone(b.rect(-2,-6,84,110),0,280);b.done();
  b=new LB(-1990,-52,-.262);const o8=(r,c)=>[[-r+c,r],[r-c,r],[r,r-c],[r,-r+c],[r-c,-r],[-r+c,-r],[-r,-r+c],[-r,r-c]];b.c('#b08d82',.55).t(5,38+.32).prism(o8(20,4),0,176,{});b.c('#4b6670',.1).t(1,3.8);for(let k=0;k<4;k++){b.push(0,0,0,k*PI/2);b.box(0,46,20.1,13,130,1.2);b.pop()}b.c('#a3827a',.5).t(2,1.4).prism(o8(21,4),0,6).prism(o8(20.6,4),44,47).prism(o8(20.6,4),174,178);b.c('#b08d82',.55).t(5,38+.32).prism(o8(17,3.6),178,206);b.c('#a3827a',.5).t(2,1.4).prism(o8(17.6,3.6),206,208);b.c('#5b7c86',.12).t(1,3.6).prism(o8(14.5,3),208,236,{top:o8(1.6,.5)});b.c('#cfd4d2',.3).t(8,.6).lathe(0,235,0,[[1.6,0],[.9,3],[.35,3.2],[.2,15],[0,15.2]],12);b.c('#ffd49a').t(7,2.6);for(let k=0;k<4;k++){b.push(0,0,0,k*PI/2);b.quad([-.4,208.2,14.7],[.4,208.2,14.7],[.2,235,1.8],[-.2,235,1.8]);b.box(0,206.2,17.9,30,.4,.4);b.pop()}b.c('#ff3a22').t(7,8).cyl(0,250,0,.3,.3,.8,8);b.wall(o8(21.5,4),0,40);b.done()}
// ── 台北捷運現代鋼構玻璃挑簷出入口（信義區沿線：紅線信義線、藍線板南線）
function lmMrtEntry(b,x,z,ry,lineCol='#d62828',signKey='ex_101'){
  nhEnsureTex();
  b.push(x,.14,z,ry);
  // 花崗石基座平台、三面石材低牆與頂蓋收邊
  b.c('#6a6e72',.78).t(2,.85).box(0,0,.1,6.5,.12,7.6);
  b.c('#767b80',.72).t(2,.8).box(-2.95,.12,0,.44,1.15,7.3).box(2.95,.12,0,.44,1.15,7.3).box(0,.12,-3.48,6.34,1.15,.44);
  b.c('#a8adb2',.52).t(0).box(-2.95,1.27,0,.52,.10,7.42).box(2.95,1.27,0,.52,.10,7.42).box(0,1.27,-3.48,6.44,.10,.52);
  // 下沉入口深通道、入口平齊地坪、右側逐級下沉石梯＋斜降扶手、左側電扶梯金屬護板與黑扶手帶
  b.c('#101417',.92).t(0).box(0,.04,-.45,5.3,.06,6.1).box(0,.08,-3.18,5.2,2.4,.14);
  b.c('#9a9e9e',.72).t(2,.6).box(0,.06,3.15,5.3,.08,.72);
  const stC=['#8b8e90','#787b7e','#66696c','#54575a','#44474a','#35383b','#272a2d'];
  for(let i=0;i<7;i++){
    const zz=2.55-i*.58;
    b.c(stC[i],.78).t(0).box(1.24,.08,zz,2.52,.08-.006*i,.52);
    b.c('#cfd4d8',.42).box(1.24,.16-.006*i,zz+.24,2.52,.015,.04);
  }
  b.c('#cfd4d8',.28).t(8).tube([[.02,1.06,3.1],[.02,.62,-2.2]],.045,6).tube([[2.54,1.06,3.1],[2.54,.62,-2.2]],.045,6);
  for(const zz of[2.9,1.1,-.7,-2.1]){b.cyl(.02,.10,zz,.035,.035,.78,6);b.cyl(2.54,.10,zz,.035,.035,.78,6)}
  b.c('#4d545a',.55).t(8).box(-1.35,.09,.45,2.2,.06,5.0);
  for(const ex of[-2.35,-.32]){
    b.c('#9aa2a8',.32).t(8).box(ex,.10,.55,.13,.82,4.9);
    b.c('#1c2024',.45).t(0).box(ex,.92,.55,.16,.10,4.95);
  }
  // 三面強化玻璃帷幕牆＋深灰鋁框立柱與橫檔
  b.c('#688a96',.08).t(1,1.6);
  for(const s of[-1,1])b.box(s*2.94,1.35,-.15,.10,2.15,6.8);
  b.box(0,1.35,-3.46,5.88,2.15,.10);
  b.c('#2f363c',.38).t(8,.8);
  for(const s of[-1,1]){
    for(const q of[-3.4,-1.7,0,1.7,3.35]){
      const topY=3.48+(q+3.4)/6.75*.88;
      b.box(s*2.94,1.32,q,.18,topY-1.32,.18);
    }
    b.box(s*2.94,2.42,-.1,.16,.10,6.85);
  }
  for(const qx of[-1.5,0,1.5])b.box(qx,1.32,-3.46,.14,2.16,.16);
  b.box(0,2.42,-3.46,5.9,.10,.14);
  // 懸臂斜挑鋼構玻璃屋頂（主斜梁、橫肋、半反光玻璃蓋板、白色收邊框、雙道嵌燈）
  const ry0=3.42,ry1=4.42;
  for(const s of[-1,1]){
    b.c('#2b3136',.36).t(8,.8).tube([[s*2.94,ry0,-3.55],[s*2.94,ry1,3.75]],.13,8);
    b.c('#2b3136',.36).tube([[s*2.94,2.55,1.9],[s*2.94,ry1-.1,3.55]],.07,6);
  }
  for(let i=0;i<=5;i++){
    const t=i/5,zq=lerp(-3.55,3.75,t),yq=lerp(ry0,ry1,t);
    b.c('#384046',.38).t(8).box(0,yq-.06,zq,6.55,.14,.14);
  }
  b.c('#6a8f9a',.07).t(1,1.8).quad([-3.45,ry0+.08,-3.75],[3.45,ry0+.08,-3.75],[3.45,ry1+.08,3.95],[-3.45,ry1+.08,3.95]);
  b.c('#dce1e4',.32).t(8).quad([-3.45,ry0+.02,-3.75],[-3.45,ry1+.02,3.95],[3.45,ry1+.02,3.95],[3.45,ry0+.02,-3.75]);
  b.c('#e4e8ea',.32).t(8).box(0,ry1-.06,3.88,7.0,.24,.22).box(0,ry0-.04,-3.68,7.0,.22,.22);
  for(const s of[-1,1])b.c('#e4e8ea',.32).tube([[s*3.45,ry0+.06,-3.68],[s*3.45,ry1+.06,3.88]],.10,6);
  // 門楣招牌箱（線路色飾條＋高清雙語站名與出口號）
  b.c('#1f252a',.42).t(8).box(0,3.62,3.42,5.9,.76,.24);
  b.c(lineCol,.38).t(0).box(0,3.56,3.44,5.94,.12,.26);
  nhText(b,signKey,0,4.02,3.56,5.55,0,1.25,.70);
  // 內頂雙道嵌入式暖白條燈
  b.c('#fff2d4').t(7,2.4);
  for(const lx of[-1.65,1.65])b.tube([[lx,ry0-.06,-2.9],[lx,ry1-.12,3.1]],.07,6);
  // 經典臺北捷運獨立識別立柱（Pylon：炭灰柱身、北捷標誌、線路發光色帶、雙語站名）
  b.c('#242a30',.42).t(8).box(3.72,0,2.85,.66,4.55,.36);
  b.c('#6a6e72',.7).t(2,.7).box(3.72,0,2.85,.78,.22,.48);
  b.c('#dfe4e6',.35).t(0).box(3.72,4.52,2.85,.70,.08,.40);
  nhText(b,'mrt_logo',3.72,4.08,3.05,.58,0,1.1,.52);
  b.c(lineCol,.32).t(7,1.4).box(3.72,3.38,2.85,.70,.36,.39);
  b.c('#0070bd',.32).t(7,1.1).box(3.72,2.92,2.85,.70,.24,.39);
  b.c('#1ca370',.32).t(7,1.0).box(3.72,2.62,2.85,.70,.16,.39);
  b.wall(b.rect(0,0,7.8,7.8),0,4.5);
  b.pop();
}
// ── 信義計畫區核心：臺北市政府與市民廣場、新光三越信義新天地／香堤大道／威秀影城、信義空橋系統
function lmXinyiCore(){
  // 1. 臺北市政府與市民廣場（坐落市府路東側，正面朝西正對仁愛路軸線 z=373）
  {const b=new LB(1002,455,0);
    b.c('#c6c1b6',.72).t(2,1.6).slab(0,0,72,132,.14);
    // 市民廣場拼花石帶（西半部面對仁愛路與市府路，保持開闊視覺軸線）
    b.c('#949088',.75).t(2,1.1).box(-18,.15,0,26,.04,96);
    b.c('#d8d3c8',.68).t(2,1.2).box(-18,.16,0,18,.04,24);
    for(const z of[-54,54])lmBed(b,-18,z,24,4.6);
    for(const z of[-32,32])lmBed(b,-26,z,10,4.2);
    // 廣場三支升旗台旗桿與現代光柱
    b.c('#d4d0c6',.65).t(2,1).box(-29,.14,0,2.4,.55,14);
    for(const z of[-4.5,0,4.5]){
      b.c('#c8cdcf',.3).t(8).cyl(-29,.69,z,.12,.06,15.5,10);
      b.c(z===0?'#c8102e':'#1a5296',.7).t(0).box(-27.8,14.5,z,2.2,1.4,.06);
    }
    for(const z of[-42,-20,20,42]){
      b.c('#2c3236',.45).t(8).box(-31,.14,z,.28,5.6,.28);
      b.c('#fff2d2').t(7,1.9).box(-31,4.8,z,.34,.75,.34);
    }
    // 臺北市政府大樓（雙十形對稱立體量體，暖粉灰花崗石＋水平深色玻璃帶）
    const GR='#bfa69a',GR2='#a88e82',GL='#384e57',TR='#dad5cc';
    b.push(14,0,0);
    // 台基與正門寬大花崗石階梯（朝西面對市民廣場）
    b.c('#b8b2a6',.7).t(2,1.2).prism(b.rect(0,0,40,116),0,1.4);
    b.steps(-22.5,0,0,26,1.4,5.5,6,-PI/2);
    // 雙十形主體：中央核心（52m）＋南北雙翼（42m）＋四角退縮翼（34m）
    b.c(GR,.62).t(2,1.4).prism(b.rect(0,0,34,42),1.4,52);
    b.c(GL,.1).t(1,4.0).prism(b.rect(0,0,34.8,36),5.4,48,{cap:0});
    for(let y=8;y<=48;y+=4.2)b.c(GR2,.55).t(2,1).prism(b.rect(0,0,35.4,42.6),y,y+.95,{cap:0});
    // 挑高中央門廳柱廊與玻璃中庭（正面朝西）
    b.c(TR,.55).t(2,1).box(-18.8,1.4,0,3.2,17,24);
    b.c('#2b4049',.08).t(1,4.5).box(-17.3,1.4,0,.9,15.6,18);
    for(const z of[-10,-5,5,10])b.c(TR,.55).t(2,1).box(-20.2,1.4,z,1.3,16,1.3);
    b.c(TR,.5).t(8,1).box(-20.4,16.8,0,4.2,1.8,26).c('#ffe8be').t(7,1.8).box(-20.4,16.6,0,3.2,.14,22);
    // 南北對稱雙翼＋次翼（呈現「雙十」對稱輪廓）
    for(const s of[-1,1]){
      b.c(GR,.62).t(2,1.4).prism(b.rect(2,s*36,30,36),1.4,42);
      b.c(GL,.1).t(1,4.0).prism(b.rect(2,s*36,30.8,28),5.4,38.5,{cap:0});
      for(let y=8;y<=38;y+=4.2)b.c(GR2,.55).t(2,1).prism(b.rect(2,s*36,31.3,36.6),y,y+.9,{cap:0});
      b.c(GR,.62).t(2,1.4).prism(b.rect(4,s*52,24,14),1.4,34);
      b.c(GL,.1).t(1,4.0).prism(b.rect(4,s*52,24.8,10),5.4,31,{cap:0});
      // 西側翼廊挑出（形成市政廣場半圍合）
      b.c(GR,.62).t(2,1.4).prism(b.rect(-14,s*39,14,18),1.4,28);
      b.c(GL,.1).t(1,4.0).prism(b.rect(-14,s*39,14.6,12),4.5,25,{cap:0});
    }
    // 屋頂女兒牆冠冕與暖白夜間光帶
    b.c(TR,.5).t(8,1.2).prism(b.rect(0,0,35.6,43),51.6,54.4).prism(b.rect(0,0,18,22),54.4,59);
    b.c('#ffe2ad').t(7,2.2).prism(b.rect(0,0,35.8,43.2),51.2,51.6,{cap:0});
    b.c('#c8cdcf',.3).t(8).cyl(0,59,0,.22,.08,11,8);
    b.wall(b.rect(0,0,41,116),0,52);
    b.wall(b.rect(-14,39,15,19),0,28);b.wall(b.rect(-14,-39,15,19),0,28);
    b.pop();
    b.zone(b.rect(0,0,72,132),0,260);
    b.done();
  }
  // 2. 新光三越信義新天地（A8／A9／A11）＋香堤大道廣場＋信義威秀影城
  {const b=new LB(1107,456,0);
    b.c('#cac4b8',.72).t(2,1.4).slab(0,0,76,130,.14);
    // 香堤大道十字徒步廣場（南北貫通 x=0、東西橫軸 z=0）與景觀雨棚／樹穴花台
    b.c('#8d8b84',.75).t(2,1.0).box(0,.15,0,14,.04,126).box(0,.15,0,72,.04,14);
    // 香堤廣場中央白色張力膜舞台雨棚
    b.c('#ecebe6',.55).t(8,1.2).prism([[-4.5,5],[4.5,5],[5.2,-5],[-5.2,-5]],4.6,5.0,{top:[[-3.2,3.6],[3.2,3.6],[3.6,-3.6],[-3.6,-3.6]]});
    b.c('#fff2d4').t(7,1.8).box(0,4.52,0,7.2,.08,7.2);
    b.c('#464c50',.4).t(8);for(const sx of[-3.6,3.6])for(const sz of[-4,4])b.cyl(sx,.14,sz,.14,.10,4.5,8);
    for(const z of[-46,-22,22,46]){
      b.c('#2e3337',.45).t(8).box(-5.2,.14,z,.24,4.8,.24).box(5.2,.14,z,.24,4.8,.24);
      b.c('#fff0c8').t(7,1.9).box(-5.2,4.1,z,.28,.65,.28).box(5.2,4.1,z,.28,.65,.28);
    }
    lmBed(b,0,-54,9.5,3.2);lmBed(b,0,54,9.5,3.2);
    // NW 館（新光三越 A8）：暖石材經典百貨＋圓角玻璃轉角
    {const x=-21.5,z=-36,w=25,d=52;
      b.c('#d4c8b4',.62).t(2,1.4).prism(b.rect(x,z,w,d),0,33);
      b.c('#55737b',.1).t(1,4.6).prism(b.rect(x,z,w+.7,d-12),1.5,29,{cap:0});
      b.c('#b8a48a',.55).t(2,1).prism(b.rect(x,z,w+1.2,d+1.2),32.5,34.2,{bot:1});
      b.c('#4e6f78',.08).t(1,4.6).cyl(x-w/2+4.5,0,z-d/2+4.5,5.0,5.0,35,20);
      b.c('#ffe2b0').t(7,1.8).prism(b.rect(x,z,w+1.3,d+1.3),32.1,32.45,{cap:0});
      b.wall(b.rect(x,z,w+1,d+1),0,34);
    }
    // NE 館（新光三越 A9／A4）：深古銅香檳金屬豎格柵精品館
    {const x=23,z=-36,w=28,d=54;
      b.c('#5c524a',.45).t(8,1.3).prism(b.rect(x,z,w,d),0,37);
      b.c('#48626b',.09).t(1,4.6).prism(b.rect(x,z,w+.6,d-8),2,33,{cap:0});
      b.c('#cfa972',.35).t(8,.9);
      for(let i=-5;i<=5;i++)b.box(x+w/2+.35,4,z+i*4.4,.35,31,.45).box(x-w/2-.35,4,z+i*4.4,.35,31,.45);
      b.c('#cfa972',.35).t(8,1).prism(b.rect(x,z,w+1.4,d+1.4),36.2,38,{bot:1});
      b.c('#ffdca0').t(7,2.0).prism(b.rect(x,z,w+1.5,d+1.5),35.8,36.15,{cap:0});
      b.wall(b.rect(x,z,w+1,d+1),0,38);
    }
    // SW 館（新光三越 A11）：現代時尚百貨＋松智松壽轉角大型曲面 3D LED 巨幕！
    {const x=-21.5,z=36,w=25,d=50;
      b.c('#3a4248',.48).t(8,1.4).prism(b.rect(x,z,w,d),0,33);
      b.c('#4d6a73',.09).t(1,4.5).prism(b.rect(x,z,w+.6,d-10),2,28,{cap:0});
      b.c('#d8dce0',.35).t(8,1).prism(b.rect(x,z,w+1.2,d+1.2),32.2,33.8,{bot:1});
      // 松智路×松壽路大型雙面轉角 LED 螢幕（極具信義區辨識度）
      b.t(11,0.4).box(x-w/2-.45,10,z+9,.25,13,20).box(x-2,10,z+d/2+.45,18,13,.25);
      b.c('#23272b',.5).t(8).box(x-w/2-.2,9.5,z+9,.3,14,21).box(x-2,9.5,z+d/2+.2,19,14,.3);
      b.c('#ffe2b4').t(7,2.0).box(x-w/2-.5,5.2,z,1.2,.18,42);
      b.wall(b.rect(x,z,w+1,d+1),0,34);
    }
    // SE 館（信義威秀影城 Vieshow）：低矮活潑影城量體＋彩色建築翼板＋大型電影 LED 螢幕
    {const x=23,z=36,w=28,d=52;
      b.c('#40464e',.5).t(8,1.3).prism(b.rect(x,z,w,d),0,23);
      b.c('#55737d',.1).t(1,4.4).prism(b.rect(x,z,w+.5,d-12),1.5,19.5,{cap:0});
      // 威秀標誌性彩翼造型與電影院挑簷
      const cols=['#e04832','#f0a41c','#2692c8','#8446b8'];
      for(let i=0;i<4;i++)b.c(cols[i],.4).t(8).box(x-9+i*6,21.5,z+d/2+.5,3.2,4.5,1.2);
      b.t(11,2.2).box(x,9.5,z+d/2+.55,22,10,.25).box(x+w/2+.55,10.5,z+4,.25,9.5,24);
      b.c('#d8dde0',.35).t(8).box(x,5.2,z+d/2+1.6,24,.45,3.2,0,{bot:1});
      b.c('#fff0c8').t(7,2.2).box(x,5.08,z+d/2+1.6,22,.12,2.6,0,{bot:1});
      b.wall(b.rect(x,z,w+1,d+1),0,24);
    }
    b.zone(b.rect(0,0,76,130),0,260);
    b.done();
  }
  // 3. 信義空橋系統（5 座跨街高架玻璃鋼構人行空橋，橋下淨空 7.3m，完全避開車道與路燈）
  {const b=new LB(0,0,0);
    const bridge=(x0,z0,x1,z1,w=4.4)=>{
      const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz),ry=Math.atan2(dx,dz),cx=(x0+x1)/2,cz=(z0+z1)/2;
      {const u=dx/L,v=dz/L,h=w/2+.35;OCC.put([[x0-v*h,z0+u*h],[x1-v*h,z1+u*h],[x1+v*h,z1-u*h],[x0+v*h,z0-u*h]],6.4,11.6,'l')} // 樹冠、招牌避開空橋
      b.push(cx,7.3,cz,ry);
      // 流線型白色鋼箱梁橋底與兩側弧腹板
      b.c('#dce1e2',.35).t(8,1.2).box(0,0,0,w,.58,L,0,{bot:1});
      b.c('#c2c8ca',.38).t(8,1).box(0,-.26,0,w*.76,.28,L-2.4,0,{bot:1});
      // 橋底暖白 LED 氣氛光帶（夜晚照亮信義路口）
      b.c('#fff0cf').t(7,2.2).box(-w*.36,-.04,0,.14,.08,L-2).box(w*.36,-.04,0,.14,.08,L-2);
      // 兩側通透藍綠玻璃欄杆＋銀灰鋼肋門架＋弧形遮陽頂棚
      for(const s of[-1,1]){
        b.c('#7aa0a8',.08).t(1,2.6).box(s*(w/2-.08),.58,0,.12,1.25,L);
        b.c('#4e585c',.35).t(8).box(s*(w/2-.06),1.82,0,.16,.10,L);
      }
      const nRib=Math.max(4,Math.round(L/4.2));
      b.c('#d4d9db',.35).t(8);
      for(let i=0;i<=nRib;i++){
        const z=-L/2+L*i/nRib;
        for(const s of[-1,1])b.box(s*(w/2-.10),.58,z,.18,2.95,.20);
        b.box(0,3.45,z,w+.9,.18,.22);
      }
      // 挑出遮陽玻璃頂棚
      b.c('#88a8b0',.12).t(1,3).box(0,3.62,0,w+1.1,.10,L+.4);
      b.c('#e4e8e8',.32).t(8).box(0,3.58,0,.35,.16,L+.4);
      // 空中淨空登錄 OCC（讓路燈與樹冠自動讓位給空橋，不影響路面 0..6.8m 行車）
      b.zone(b.rect(0,0,w+1.4,L+.4),6.8,11.4);
      b.pop();
    };
    bridge(1042,456,1068,456,4.6);  // 松智路北空橋（臺北市政府 ↔ 香堤大道）
    bridge(1039.6,603,1062.8,603,4.6);  // 松智路南空橋（台北 101 ↔ 微風南山）
    bridge(1014,522,1014,548,4.4);  // 松壽路西空橋（市政府南側 ↔ 台北 101 北側）
    bridge(1107,521,1107,551,4.6);// 松壽路東空橋（香堤大道／威秀 ↔ 微風南山）
    bridge(1123.5,378,1103.5,390,4.4);// 松高路空橋（國泰置地／微風信義 ↔ 香堤大道北端）
    b.done(1100);
  }
}
// ── 信義天際線代表建築：陶朱隱園、富邦 A25、國泰置地／W Taipei／BELLAVITA、君悅／世貿、臺北天空塔、象山六巨石
function lmXinyiSkyline(){
  // 1. 忠孝東路～松高路旗艦街廓：統一時代／W Taipei + 國泰置地廣場 + BELLAVITA 寶麗廣塲
  {const b=new LB(1097.4,342.4,0);b.push(0,0,0,0,.94);
    b.c('#c4c0b6',.72).t(2,1.5).slab(2,2,138,78,.14);
    // 國泰置地廣場（中央 212m 藍銀斜切階梯摩天大樓）
    {const x=4,z=-4;
      b.c('#4f7180',.08).t(1,4.2).prism(b.rect(x,z,36,34),0,152);
      b.c('#5b8090',.08).t(1,4.2).prism(b.rect(x-2,z,32,30),152,184).prism(b.rect(x-4,z,26,24),184,212);
      // 白色垂直鋁翼肋條與冠頂發光線
      b.c('#dce3e5',.3).t(8,1);
      for(let i=-4;i<=4;i++){b.box(x+i*4.2,18,z+17.2,.45,134,.55).box(x+i*4.2,18,z-17.2,.45,134,.55)}
      for(const[y,w,d,ox]of[[152,37,35,0],[184,33,31,-2],[212,27,25,-4]]){
        b.c('#e2e6e8',.32).t(8).prism(b.rect(x+ox,z,w,d),y-.8,y+.8);
        b.c('#d8f0ff').t(7,2.2).prism(b.rect(x+ox,z,w+.2,d+.2),y+.8,y+1.2,{cap:0});
      }
      b.c('#d8dcd8',.55).t(2,1.4).prism(b.rect(x,z+4,48,54),0,18);
      b.c('#4c6b77',.09).t(1,4.8).prism(b.rect(x,z+4,49,40),2,16,{cap:0}).prism(b.rect(x,z+4,38,54.8),2,16,{cap:0});
      b.wall(b.rect(x,z+4,49,55),0,40);
    }
    // 西側：統一時代百貨 & W Taipei（市府轉運站，深古銅銀格現代飯店塔＋階梯夢想廣場）
    {const x=-48,z=4;
      b.c('#3e4348',.45).t(8,1.3).prism(b.rect(x,z,34,48),0,22);
      b.c('#557078',.09).t(1,4.6).prism(b.rect(x,z,34.8,36),2,19,{cap:0});
      // 夢想廣場階梯退台與發光玻璃雨棚
      b.c('#d8d4ca',.6).t(2,1.2).steps(x,0,z+28,22,4.2,8,10);
      b.c('#465b63',.1).t(1,4.0).prism(b.rect(x,z-4,26,34),22,134);
      b.c('#d4d8da',.32).t(8,1);
      for(let y=28;y<=130;y+=12)b.prism(b.rect(x,z-4,26.8,34.8),y,y+.7,{cap:0});
      b.c('#c4a0ff').t(7,2.0).prism(b.rect(x,z-4,27,35),133,134.2,{cap:0});
      b.t(11,1.8).box(x,12,z+24.4,18,7.5,.24);
      b.wall(b.rect(x,z,36,52),0,40);
    }
    // 東側：BELLAVITA 寶麗廣塲（松仁路×松高路歐式暖砂岩巴洛克宮殿＋銅綠穹頂）
    {const x=50,z=10;
      const SD='#d6c3a5',SD2='#c2ac8c',RF='#384047';
      b.c(SD,.68).t(2,1.2).prism(b.rect(x,z,36,48),0,24);
      b.c(SD2,.65).t(2,1).prism(b.rect(x,z,37.2,49.2),0,5.2).prism(b.rect(x,z,37.4,49.4),23.2,24.6,{bot:1});
      // 歐式拱廊開窗與暖金燈飾
      for(let i=-3;i<=3;i++){
        const zz=z+i*6.2;
        b.c('#24201c',.6).t(10,1.2).box(x+18.3,1,zz,.4,4.2,3.4).box(x-18.3,1,zz,.4,4.2,3.4);
        b.c('#32424a',.12).t(1,4.2).box(x+18.2,8.5,zz,.35,12,3.2).box(x-18.2,8.5,zz,.35,12,3.2);
      }
      // 曼薩爾深灰斜屋頂＋轉角歐式銅綠圓頂閣樓
      b.c(RF,.55).t(3,.45).prism(b.rect(x,z,37,49),24.6,31,{top:b.rect(x,z,27,39)});
      b.c('#557569',.42).t(8,.8).lathe(x+14,24.6,z+19,[[5.4,0],[5.2,2.4],[4.2,5.6],[2.2,8.0],[.5,9.4],[0,10.2]],20,{smooth:1});
      b.c('#ffe2a8').t(7,1.4).prism(b.rect(x,z,37.5,49.5),23.0,23.25,{cap:0});
      b.wall(b.rect(x,z,38,50),0,32);
    }
    // 捷運市政府站入口（面對忠孝東路，板南線藍色識別）
    lmMrtEntry(b,-12,-34,PI,'#0070bd','ex_cityhall');
    b.zone(b.rect(2,2,140,80),0,240);
    b.done();
  }
  // 2. 西側世貿與君悅街廓：台北君悅酒店（北）＋台北世貿一館／TICC（南）
  {const b=new LB(894,603,0);
    b.c('#c2beb4',.75).t(2,1.5).slab(6,-32,54,42,.14);
    b.c('#c2beb4',.75).t(2,1.5).slab(-4,23,72,54,.14);
    // 台北君悅酒店（松壽路×市府路，暖香檳米白階梯對稱豪華酒店＋噴泉迎賓車道）
    {const x=8,z=-31;
      const ST='#d9ceb8',ST2='#c2b59c';
      b.c(ST,.62).t(2,1.4).prism(b.rect(x,z,46,34),0,16);
      b.c(ST,.58).t(5,36+.34).prism(b.rect(x,z-2,38,24),16,74);
      b.c(ST,.58).t(5,36+.34).prism(b.rect(x,z-2,24,18),74,86);
      b.c(ST2,.55).t(2,1).prism(b.rect(x,z-2,39,25),73,75,{bot:1}).prism(b.rect(x,z-2,25,19),85.2,87,{bot:1});
      b.c('#4c6a73',.1).t(1,4.2).box(x,18,z+10.2,14,54,.6).box(x,18,z-14.2,14,54,.6);
      // 挑簷迎賓門廊
      b.c('#e5dcc8',.45).t(8).box(x,5.2,z-19,18,.6,5.5,0,{bot:1});
      b.c('#ffe5b4').t(7,2.0).box(x,5.08,z-19,15,.12,4.4,0,{bot:1});
      b.wall(b.rect(x,z,48,36),0,86);
    }
    // 台北世貿中心一館 & 台北國際會議中心 TICC（標誌性斜向階梯倒金字塔退縮量體）
    {const x=-4,z=24;
      b.c('#dcd9d0',.65).t(2,1.5).prism(b.rect(x+8,z,46,46),0,24);
      b.c('#557078',.12).t(1,4.8).prism(b.rect(x+8,z,47,36),4,21,{cap:0});
      for(const y of[9,14,19,23.2])b.c('#e6e3da',.55).t(8,1.2).prism(b.rect(x+8,z,47.8,46.8),y,y+.95,{cap:0});
      b.c('#b84434',.55).t(0).prism(b.rect(x+8,z,48,47),24,25.2);
      // TICC 會議中心斜坡大屋面量體（西側靠基隆路）
      const tPts=[[-16,22],[14,22],[14,-22],[-16,-22]];
      b.c('#d8d4ca',.62).t(2,1.4).prism(tPts.map(([u,v])=>[x-16+u,z+v]),0,32,{top:[[-12,18],[12,18],[12,-14],[-12,-14]].map(([u,v])=>[x-16+u,z+v])});
      b.c('#4c6872',.1).t(1,4.4).box(x-16,6,z+20.5,24,22,1.2);
      b.wall(b.rect(x,z,68,48),0,32);
    }
    b.zone(b.rect(6,-32,56,44),0,180);b.zone(b.rect(-4,23,74,56),0,180);
    b.done();
  }
  // 3. 松仁路東側建築群：富邦信義 A25 總部與富邦美術館、陶朱隱園（90° 螺旋綠建築）、臺北天空塔
  {const b=new LB(1176,449.5,0);
    // 富邦信義 A25 總部（Renzo Piano 銀白陶瓷豎肋錐形摩天樓＋富邦美術館，北移避開南側 E4475 巷道）
    b.c('#c6c3ba',.72).t(2,1.5).slab(0,0,56,108,.14);
    // 主塔（南半部，高 232m，細密白色垂直肋條＋發光頂部燈籠冠）
    const tx=2,tz=14;
    b.c('#76939c',.08).t(1,4.1).prism(b.rect(tx,tz,38,38),0,196,{top:b.rect(tx,tz,33,33),cu:1});
    b.c('#9bb4bc',.09).t(1,4.1).prism(b.rect(tx,tz,33,33),196,232,{top:b.rect(tx,tz,29,29),cu:1});
    b.c('#e6eae8',.32).t(8,1);
    for(let k=0;k<4;k++){
      b.push(tx,0,tz,k*PI/2);
      for(let i=-4;i<=4;i++)b.bar([[i*4.2,12,19.2],[i*3.4,228,15.0]],.42,.55);
      b.pop();
    }
    b.c('#fff5de').t(7,2.4).prism(b.rect(tx,tz,31.2,31.2),216,230,{top:b.rect(tx,tz,29.5,29.5),cap:0});
    b.c('#e6eae8',.35).t(8).prism(b.rect(tx,tz,30.2,30.2),231.5,233.5);
    // 富邦美術館（北半部白色懸挑幾何量體＋廣場雕塑）
    b.c('#ecebe6',.48).t(2,1.8).prism(b.rect(0,-34,38,32),0,19);
    b.c('#e4e5e2',.42).t(8,1.5).prism(b.rect(-2,-34,42,28),14,22,{bot:1});
    b.c('#55737c',.09).t(1,4.6).box(-21.2,2,-34,.5,11,22).box(0,2,-50.2,28,11,.5);
    // 廣場球形金屬公共藝術
    b.c('#d0a85c',.22).t(8,.6).lathe(-14,.14,-10,[[0,0],[2.2,.8],[3.2,2.4],[3.2,4.0],[2.2,5.6],[0,6.4]],20,{smooth:1});
    lmBed(b,-20,36,8,16);
    b.wall(b.rect(tx,tz,40,40),0,40);b.wall(b.rect(0,-34,42,32),0,22);
    b.zone(b.rect(0,0,56,108),0,260);
    b.done();
  }
  // 4. 陶朱隱園（Tao Zhu Yin Yuan：世界著名 90° 雙翼旋轉螺旋綠建築，避開南側 E4474 巷道）
  {const b=new LB(1297,450,0);
    b.c('#c4c0b6',.72).t(2,1.5).slab(0,0,66,106,.14);
    // 基地環狀森林花園基座
    b.c('#b4b0a6',.75).t(2,1.2).prism(ngon(24,29),0,2.8);
    b.c('#466a32',.85).t(16,.35).prism(ngon(24,27.5),2.8,3.6);
    // 中央圓形核心筒（貫穿全塔，高 94m）
    b.c('#cfd5d6',.35).t(8,1.2).cyl(0,2.8,0,6.8,6.8,91.5,24);
    b.c('#4a6972',.09).t(1,4.2).cyl(0,4,0,7.05,7.05,86,24,0);
    // 20 層螺旋旋轉雙翼（每層旋轉 4.5°，總計 90° DNA 雙螺旋！）
    const NF=20,FH=4.3;
    for(let f=0;f<NF;f++){
      const y=3.6+f*FH,a=f*(PI/2)/NF;
      b.push(0,y,0,a);
      // 懸挑雙翼白色流線樓板＋退縮深綠玻璃帷幕
      const slab=[[-24.5,6.8],[24.5,6.8],[26.5,2.2],[26.5,-2.2],[24.5,-6.8],[-24.5,-6.8],[-26.5,-2.2],[-26.5,2.2]];
      const glass=[[-19.5,5.6],[19.5,5.6],[21.0,1.8],[21.0,-1.8],[19.5,-5.6],[-19.5,-5.6],[-21.0,-1.8],[-21.0,1.8]];
      b.c('#e6e8e6',.38).t(8,1.2).prism(slab,0,.62,{bot:1});
      b.c('#3e5d64',.08).t(1,3.9).prism(glass,.62,FH-.05,{cap:0});
      // 每層雙翼外緣標誌性空中樹冠綠植陽台（立體綠意層層旋轉而上！）
      for(const s of[-1,1]){
        b.c('#3f6c2e',.82).t(16,.42).box(s*22.6,.62,0,4.6,1.35,10.8);
        b.c('#6ea03c',.82).t(16,.55).loft(s*23.4,1.7,0,[[0,2.2,4.6],[1.2,1.8,3.6],[2.1,.6,1.2],[2.2,0,0]],8);
      }
      if(f%4===0)b.c('#ffe7bc').t(7,1.4).prism(slab,.12,.36,{cap:0});
      b.pop();
    }
    // 頂部巨型空腹鋼桁架（Vierendeel Megatruss）＋停機坪
    b.push(0,3.6+NF*FH,0,PI/2);
    b.c('#d6dcde',.3).t(8,1).box(0,0,0,50,5.2,9.2);
    b.c('#4d6b73',.1).t(1,4).box(0,.8,0,46,3.6,9.5);
    b.c('#ffe8bc').t(7,2.2).box(0,5.2,0,50.4,.45,9.6);
    b.pop();
    for(const z of[-44,44])lmBed(b,0,z,44,5.5);
    b.wall(ngon(16,29),0,40);b.zone(b.rect(0,0,66,106),0,140);
    b.done();
  }
  // 5a. 臺北天空塔（The Sky Taipei 綠竹摺疊塔身）＋北棟金融塔（E4476 巷道以北）
  {const b=new LB(1289,551,0);
    b.c('#c4c0b6',.72).t(2,1.5).slab(0,0,100,34,.14);
    // 臺北天空塔（西側靠近松仁路，246m 摺疊竹節綠銀玻璃塔身）
    {const x=-22,z=0;
      const fl=(w,d)=>{const p=[];for(let i=-3;i<=3;i++)p.push([i*w/3,d+(i%2?1.0:0)]);for(let i=3;i>=-3;i--)p.push([w+(i%2?1.0:0),i*d/3]);for(let i=3;i>=-3;i--)p.push([i*w/3,-d-(i%2?1.0:0)]);for(let i=-3;i<=3;i++)p.push([-w-(i%2?1.0:0),i*d/3]);return p.map(([u,v])=>[x+u,z+v])};
      b.c('#4e756d',.08).t(1,4.2).prism(fl(15,13.5),0,140,{cu:1});
      b.c('#5c857b',.08).t(1,4.2).prism(fl(13.5,12),140,204,{cu:1});
      b.c('#6c968b',.08).t(1,4.2).prism(fl(11,10),204,246,{top:fl(8.5,8),cu:1});
      b.c('#d8e2de',.3).t(8,1);
      for(const[y,sw,sd]of[[140,15,13.5],[204,13.5,12],[246,8.5,8]]){
        b.prism(fl(sw+.4,sd+.4),y-.7,y+.7);
        b.c('#d6ffe8').t(7,2.4).prism(fl(sw+.55,sd+.55),y+.7,y+1.1,{cap:0});
        b.c('#d8e2de',.3).t(8,1);
      }
      b.c('#dce0dc',.55).t(2,1.4).prism(b.rect(x,z,40,32),0,16);
      b.wall(b.rect(x,z,41,33),0,40);
    }
    // 東側北金融塔（158m）
    {const x=24,z=0;
      b.c('#4a6270',.09).t(1,4.1).prism(b.rect(x,z,30,26),0,158);
      b.c('#d0d4d6',.35).t(8,1.1).prism(b.rect(x,z,36,32),0,15);
      b.c('#ffe6bc').t(7,1.8).prism(b.rect(x,z,30.4,26.4),157.5,158.3,{cap:0});
      b.wall(b.rect(x,z,37,33),0,40);
    }
    b.zone(b.rect(0,0,100,34),0,260);
    b.done();
  }
  // 5b. 信義金融雙塔＋捷運象山站入口（E4476 巷道以南，面對信義路五段）
  {const b=new LB(1289,601,0);
    b.c('#c4c0b6',.72).t(2,1.5).slab(0,0,100,48,.14);
    {const x=24,z=-2;
      b.c('#4a6270',.09).t(1,4.1).prism(b.rect(x,z,32,34),0,136);
      b.c('#d0d4d6',.35).t(8,1.1).prism(b.rect(x,z,38,40),0,15);
      b.c('#ffe6bc').t(7,1.8).prism(b.rect(x,z,32.4,34.4),135.5,136.3,{cap:0});
      b.wall(b.rect(x,z,39,41),0,40);
    }
    {const x=-14,z=-4;
      b.c('#556c78',.09).t(1,4.1).prism(b.rect(x,z,28,30),0,118);
      b.c('#d8dcd8',.42).t(8,1.2).prism(b.rect(x,z,34,34),0,14);
      b.c('#d8f0ff').t(7,1.8).prism(b.rect(x,z,28.4,30.4),117.5,118.3,{cap:0});
      b.wall(b.rect(x,z,35,35),0,40);
    }
    // 捷運象山站玻璃挑簷入口（南側面對信義路五段）
    lmMrtEntry(b,-38,14,0,'#d62828','ex_xiangshan');
    b.zone(b.rect(0,0,100,48),0,220);
    b.done();
  }
  // 6. 象山六巨石與木棧觀景平台（俯瞰台北 101 與信義天際線）
  {const gx=1756.7,gz=720.1,gy=GND.terr(gx,gz);
    const b=new LB(gx,gz,Math.atan2(1001.5-gx,603-gz),gy);
    // 懸挑木棧觀景平台＋鋼構支腳＋欄杆
    b.c('#5c4632',.8).t(0).box(0,.8,2,14,.35,9);
    b.c('#484e52',.5).t(8);
    for(const sx of[-6,0,6])for(const sz of[-1.5,5.5])b.cyl(sx,-5,sz,.22,.22,6,8);
    b.c('#7c5c3e',.75).t(0).bal([[-6.8,1.15,6.2],[6.8,1.15,6.2]],1.1,2.2).bal([[-6.8,1.15,-2.2],[-6.8,1.15,6.2]],1.1,2.2).bal([[6.8,1.15,-2.2],[6.8,1.15,6.2]],1.1,2.2);
    b.c('#ffe6b4').t(7,1.5).box(0,2.15,6.2,12,.08,.08);
    // 象山標誌性六巨石（不規則風化砂岩群）
    for(const[rx,rz,sx,sy,sz]of[[-9,-4,3.4,3.8,2.8],[-4,-7,4.2,4.8,3.6],[3,-8,3.8,4.2,3.2],[9,-5,3.2,3.4,2.6],[11,1,2.8,2.8,2.4],[-10,2,2.6,3.0,2.4]]){
      b.c('#968b78',.92).t(2,1.8).loft(rx,-2,rz,[[0,sx*1.1,sz*1.1,2.2],[sy*.45,sx,sz,2.4],[sy*.85,sx*.72,sz*.68,2.2],[sy,sx*.2,sz*.2,2]],10);
    }
    b.wall(b.rect(0,0,26,18),-2,6);
    b.done(1400);
  }
}
// 石砌花台，葉叢輪廓和花色固定，併入各景點的靜態網格
function lmBed(b,x,z,w,d){
  b.c('#aba79b').t(2).box(x,0,z,w,.44,d);
  b.c('#dedace').t(0).box(x,.44,z,w+.1,.13,d+.1);
  b.c('#406032').t(16,0).box(x,.57,z,w-.28,.29,d-.28);
  const n=Math.ceil(w/1.65),step=(w-.4)/n;
  for(let i=0;i<n;i++){
    const X=x+(i-(n-1)/2)*step,h=.48+.24*hash2(i,x);
    b.c('#99bc4c').t(16,.25).loft(X,.72,z,[[0,step*.61,d*.46],[h*.69,step*.52,d*.39],[h,step*.22,d*.25],[h+.02,0,0]],8);
    for(const s of [-1,1]){
      b.c(i%5<3?'#ed5286':'#ffbf60').t(16).loft(X,.78,z+s*d*.34,[[0,step*.6,.32],[.31,step*.43,.24],[h*.75,0,0]],6);
    }
  }
  b.wall(b.rect(x,z,w,d),0,1.3);
}
function lmPlazaGardens(b){
  for(const side of [-1,1])for(const x of [-1190,-1160,-1044,-1014]){
    b.push(x,0,531+side*34.6);
    lmBed(b,0,0,24,4);
    for(const u of [-10,10]){
      b.c('#455558',.4).t(8).lathe(u,.83,0,[[.42,0],[.32,1.1],[.19,1.4],[.14,5.8],[.37,6],[.37,6.25]],8);
      b.c('#fff1bc').t(7,1.5).cyl(u,7.08,0,.43,.62,1.08,8);
      b.c('#214374').t(3,.18).lathe(u,8.16,0,[[.81,0],[.81,.14],[.21,.55],[.1,.83],[0,.85]],8);
    }
    b.pop();
  }
}
// ── 自由廣場：紀念堂、兩廳院、牌樓、廣場
function lmCks(){ // 園區主軸依 OSM 斜 27°（信義路、愛國東路同向），街廓較窄所以整組縮成 .75
  LB.X=new T.Matrix4().makeRotationY(-.3054).setPosition(-1521,0,720).scale(V3(.75,.75,.75)).multiply(new T.Matrix4().makeTranslation(1057.5,0,-531));try{lmCks_()}finally{LB.X=null}}
function lmCks_(){let b=new LB(-1342.8,767,-PI/2);const W='#e9e8e3',BL='#123f86';
  // 三層台基（正面朝西）
  b.c(W,.5).t(9,1);for(const[s,y0,y1]of[[78,0,4.2],[64,4.2,8.4],[52,8.4,12.6]])b.prism(b.rect(0,-5,s,s*.88),y0,y1,{top:b.rect(0,-5,s-1,s*.88-1)});b.c('#dcdad3',.6).t(0);b.steps(0,0,41,17,14,34,89);
  b.c(W).t(9).box(0,12.6,18.5,19.6,1.4,11);
  for(const s of[-1,1]){b.c(W,.5).t(9,1);b.bal([[s*9.2,1,57.6],[s*9.2,14.2,24.5]],1.15,2.4);b.prism([[s*9.2-.6,58],[s*9.2+.6,58],[s*9.2+.6,24],[s*9.2-.6,24]],0,1)}
  for(const[s,y]of[[78,4.2],[64,8.4],[52,12.6]]){const h=s/2-.9,d=s*.44+.1;b.c(W,.5).t(9,1);b.bal([[-10.5,y,d-6],[-h,y,d-6],[-h,y,-d-4.2],[h,y,-d-4.2],[h,y,d-6],[10.5,y,d-6]],1.1,2.6)}
  // 堂體：下寬上窄
  b.c(W,.45).t(9,1.3).prism(b.rect(0,-6,37,37),12.6,38,{top:b.rect(0,-6,33.5,33.5)});b.c('#e2e0d8',.5).t(9,1).prism(b.rect(0,-6,38.6,38.6),12.6,15.4);b.c('#d8d5cb',.5).prism(b.rect(0,-6,34.6,34.6),37,39);
  // 大門與拱券
  b.c('#2a1c12',.5).t(10,1.5);b.push(0,14,11.2);const ar=[];for(let i=0;i<=16;i++){const a=i/16*PI;ar.push([Math.cos(a)*5,11+Math.sin(a)*5])}ar.push([-5,0],[5,0]);extr(b,ar,.9);b.c('#c8a24e',.35).t(0);for(let i=0;i<16;i++){const a=i/16*PI,c=(i+1)/16*PI,f=(t,r)=>[Math.cos(t)*r,11+Math.sin(t)*r,1.1];b.quad(f(c,5.7),f(c,5),f(a,5),f(a,5.7))}b.pop();
  b.c('#ad8642',.4).t(0).box(0,31.3,11.42,14.6,3.4,1.6);
  b.text('cks',0,33,12.3,14.2);
  b.c('#28231e').t(0).box(0,14,12.14,9.8,2.7,.12);
  b.c('#79502c',.45).t(0);
  for(const s of [-1,1]){
    b.box(s*4.92,14,12.22,.32,11,.3);
    for(const x of [1.2,2.45,3.7])b.box(s*x,14,12.17,.13,11,.15);
  }
  for(const y of [16,23,25])b.box(0,y,12.18,9.85,.15,.16);
  for(let k=1;k<4;k++){b.push(0,0,-6,k*PI/2);b.c('#23303c',.2).t(10,1.4).box(0,20,17.6,5,10,.6);b.pop()}
  // 八角重檐藍琉璃
  const oct=(y,r0,r1,h,cu)=>{const n=8;for(let k=0;k<n;k++){const a0=(k-.5)/n*TAU,a1=(k+.5)/n*TAU,NS=10,NT=8,row=[];b.c(BL,.3).t(3,.42);for(let i=0;i<=NT;i++){const t=i/NT,r=[];for(let j=0;j<=NS;j++){const s=j/NS,e=Math.pow(Math.abs(2*s-1),3)*Math.pow(1-t,3),R=lerp(r0,r1,t)*(1+e*.035),A=[Math.sin(a0),Math.cos(a0)],B=[Math.sin(a1),Math.cos(a1)],x=lerp(A[0],B[0],s)*R,z=lerp(A[1],B[1],s)*R,yy=y+h*(.52*t+.48*t*t)+cu*e;const m=(a0+a1)/2,sl=h/(r0-r1)*(.52+.96*t);r.push(b.v([x,yy,z],[Math.sin(m)*sl,1,Math.cos(m)*sl],(s-.5)*R*.765,-t*(r0-r1)*1.4))}row.push(r)}for(let i=0;i<NT;i++)for(let j=0;j<NS;j++)b.g.quad(row[i][j],row[i][j+1],row[i+1][j+1],row[i+1][j]);const L=[];for(let i=0;i<=NT;i++){const t=i/NT,R=lerp(r0,r1,t)*(1+Math.pow(1-t,3)*.035);L.push([Math.sin(a1)*R,y+h*(.52*t+.48*t*t)+cu*Math.pow(1-t,3)-.05,Math.cos(a1)*R])}b.c('#0f3572',.35).t(0).bar(L,.7,.75);const e=L[0];b.cyl(e[0],e[1]+.6,e[2],.4,.12,1.5,8);
      b.c('#d9d3c2',.5).t(6,1.1);const f=(a,R,yy)=>[Math.sin(a)*R,yy,Math.cos(a)*R];b.quad(f(a0,r0*.965,y-1.1),f(a1,r0*.965,y-1.1),f(a1,r0*1.0,y+.15),f(a0,r0*1.0,y+.15));b.c('#8a2418',.7).t(0);b.quad(f(a0,r0*.70,y-.9),f(a1,r0*.70,y-.9),f(a1,r0*.965,y-1.1),f(a0,r0*.965,y-1.1))}};
  b.push(0,0,-6);b.c('#ddd8ca',.5).t(6,1.6).prism(ngon(8,16.2,-PI/8),39,42.4);oct(42.4,23.5,14.2,8.4,1.7);b.c(W,.5).t(9,1).prism(ngon(8,14,-PI/8),50.4,55);b.c('#ddd8ca',.5).t(6,1.4).prism(ngon(8,14.3,-PI/8),53.6,55.6);oct(55.6,19.4,1.3,16.5,1.6);b.c('#e0a92e',.25).t(8,.5).lathe(0,71.6,0,[[1.6,0],[1.9,.6],[1.1,1.4],[1.7,2.4],[.9,3.6],[1.2,4.4],[.35,5.6],[.12,8],[0,8.2]],16,{smooth:1});b.pop();
  b.wall(b.rect(0,-5,78,68.6),0,20);b.wall(b.rect(0,41,19.6,34),0,12);b.done();
  // 國家音樂廳（北）與國家戲劇院（南）
  for(const[x,z,ry,W2,rf]of[[-1105,470,0,68,1],[-1104,589,PI,66,0]]){b=new LB(x,z,ry);const D=rf?44:38;b.c('#dcd9d0',.6).t(9,1).prism(b.rect(0,0,W2+16,D+16),0,2.2).prism(b.rect(0,0,W2+10,D+10),2.2,4.4);b.bal([[-6,4.4,D/2+4.6],[-W2/2-4.6,4.4,D/2+4.6],[-W2/2-4.6,4.4,-D/2-4.6],[W2/2+4.6,4.4,-D/2-4.6],[W2/2+4.6,4.4,D/2+4.6],[6,4.4,D/2+4.6]],1.1,2.6);b.steps(0,0,D/2+10.5,20,4.4,10,14);
    b.c('#d9cdb2',.7).t(2,1).prism(b.rect(0,0,W2-8,D-8),4.4,20);b.c('#7d1f14',.5).t(10,1.7);for(const s of[1,-1]){b.push(0,4.4,0,s>0?0:PI);b.box(0,0,D/2-3.9,W2-16,10,.5);b.pop()}
    // 紅柱列、額枋
    b.c('#a32414',.42).t(0);const nx=Math.round(W2/6);for(let i=0;i<=nx;i++)for(const s of[-1,1])b.lathe(lerp(-W2/2+1,W2/2-1,i/nx),4.4,s*(D/2-1),[[1.0,0],[1.0,.35],[.72,.6],[.68,11.6],[.85,12]],14);for(let i=1;i<7;i++)for(const s of[-1,1])b.lathe(s*(W2/2-1),4.4,lerp(-D/2+1,D/2-1,i/7),[[1.0,0],[1.0,.35],[.72,.6],[.68,11.6],[.85,12]],14);b.c('#1c5a48',.5).t(6,1.4).prism(b.rect(0,0,W2,D),16,18.6);b.c('#1c5a48',.5).t(6,.8).prism(b.rect(0,0,W2+3,D+3),18.4,19.4);
    b.roof(0,19.4,0,W2+15,D+15,8,W2-10,{col:'#d99516',rc:'#c07f10',cu:2.2,tw:.42,th:.55,orn:0,inn:.82});b.c('#8f2113',.5).t(10,1.6).prism(b.rect(0,0,W2-16,D-18),23,30);b.c('#1c5a48',.5).t(6,1.2).prism(b.rect(0,0,W2-14,D-16),28.6,30.6);b.roof(0,30.6,0,W2+2,D+2,rf?13:15,rf?W2*.42:W2*.5,{col:'#d99516',rc:'#c07f10',cu:2.6,tw:.42,th:.55,inn:.78});b.c('#5a1d10',.5).t(0).box(0,20.2,D/2+7.7,15,3.4,.4);b.text(rf?'music':'drama',0,21.9,D/2+7.95,13.6);b.wall(b.rect(0,0,W2+16,D+16),0,20);b.wall(b.rect(0,D/2+10.5,20,10),0,3);b.done()}
  // 自由廣場牌樓：五間六柱十一樓
  b=new LB(-1620,767,-PI/2);const px=[-36,-22.5,-8.6,8.6,22.5,36];for(const x of px){const c=Math.abs(x)<10?3.6:Math.abs(x)<25?3.2:2.8,h=Math.abs(x)<10?20:Math.abs(x)<25?16:12.5;b.c(W,.5).t(9,1).box(x,0,0,c+2,2.6,7).box(x,2.6,0,c,h-2.6,3.6);b.wall(b.rect(x,0,c+2,7),0,20)}
  for(const[x,w,h0,h,rh]of[[0,17.2,15,20,5.2],[-15.5,13.9,11.6,16,4.4],[15.5,13.9,11.6,16,4.4],[-29.2,13.5,8.6,12.5,3.8],[29.2,13.5,8.6,12.5,3.8]]){b.c(W,.5).t(9,1).box(x,h0,0,w,h-h0,2.6);b.c('#1b4f9a',.5).t(6,1.3).box(x,h0+1.1,0,w-3.4,1.5,2.8);b.c(W,.5).t(9,1);const ar=[];const r=(w-3.4)/2;for(let i=0;i<=14;i++){const a=i/14*PI;ar.push([Math.cos(a)*r,h0-2.4+Math.sin(a)*2.4])}ar.push([-r-.05,h0+.1],[r+.05,h0+.1]);b.push(x,0,-1.3);extr(b,ar,2.6);b.pop();b.c('#1b4f9a',.5).t(6,1).box(x,h,0,w-1,1.2,3.4);b.roof(x,h+1.2,0,w+2.6,8,rh,w-3,{col:BL,rc:'#0f3572',cu:1.0,tw:.36,th:.35,sof:'#c9c4b6'})}
  for(const[x,h]of[[-22.5,17.4],[22.5,17.4],[-36,13.8],[36,13.8],[-8.6,21.4],[8.6,21.4]]){b.c(W,.5).t(9,1).box(x,h-1.4,0,4.4,2.2,3.2);b.roof(x,h+.8,0,6.6,6.6,3,2.6,{col:BL,rc:'#0f3572',cu:.7,tw:.36,th:.3,sof:'#c9c4b6',ns:8,nt:6})}
  b.c('#e9e8e3',.5).t(0).box(0,16.6,1.5,10,2.7,.3);b.text('plaza',0,17.95,1.82,9.6);b.text('plaza',0,17.95,-1.62,9.6,PI);
  // 保留西側牌樓前跨道視線，不在車道上設牆
  b.zone(b.rect(0,18,30,33),3,15);
  b.done();
  // 廣場鋪面、藍瓦白牆
  b=new LB(0,0,0);b.t(15).quad([-1212,.05,563],[-985,.05,563],[-985,.05,499],[-1212,.05,499]);
  lmPlazaGardens(b);
  for(const[z,s,vz,R]of[[0,1,-94,[[-200,-88],[0,128]]],[0,-1,94,[[-136,-88],[0,192]]]])for(const[u0,u1]of R){b.push(-1057.5,0,531+vz);for(let x=u0;x<u1;x+=16){b.c('#efeee9',.7).t(0).box(x+8,0,z,16,2.7,.45);b.c('#8f8f88',.7).box(x+8,0,z,16,.5,.6);b.c('#e9e8e3',.6);b.roof(x+8,2.7,z,16.6,1.7,.7,16,{col:BL,rc:'#0f3572',cu:0,tw:.26,th:.14,orn:0,ns:6,nt:3,rh:.2});b.c('#38526e',.5).t(0).lathe(x+8,1.2,z+s*-.24,[[0,0]],3)}b.wall([[u0,.3],[u1,.3],[u1,-.3],[u0,-.3]],0,3);b.pop()}b.done(900)}
// ── 總統府：紅磚白飾帶、中央高塔（正面朝東）
function lmPres(){const b=new LB(-2189,372,PI/2),RD='#a4503a',WH='#ddd5c4';const L=130,D=74;
  b.push(0,0,0,0,.75); // 街廓由凱達格蘭大道、貴陽街圍成，縮到街廓內
  const wing=(x,z,w,d)=>{b.c('#bdb5a4',.7).t(2,1.2).prism(b.rect(x,z,w+.8,d+.8),0,1.6);b.c(RD,.85).t(4).prism(b.rect(x,z,w,d),1.6,21.6);for(const y of[1.6,5.6,6.6,10.4,11.4,15.2,16.2,20])b.c(WH,.7).t(0).prism(b.rect(x,z,w+.3,d+.3),y,y+.42,{cap:1});b.c(WH,.7).t(2,1).prism(b.rect(x,z,w+1.6,d+1.6),21.2,22.4,{bot:1});b.c(RD,.85).t(4).prism(b.rect(x,z,w+.4,d+.4),22.4,23.8);b.c(WH,.7).t(0).prism(b.rect(x,z,w+.9,d+.9),23.8,24.2)};
  wing(0,D/2-9,L,18);wing(0,-D/2+9,L,18);for(const s of[-1,0,1])wing(s*(L/2-9),0,18,D);
  // 窗：拱窗三層＋白框
  const win=(x,y,z,ry,w,h,ar)=>{b.push(x,y,z,ry);b.c(WH,.65).t(0);const o=.28;b.box(-w/2-o/2,0,0,o,h,.35).box(w/2+o/2,0,0,o,h,.35).box(0,-.35,0,w+1,.35,.55);if(ar){for(let i=0;i<8;i++){const a=i/8*PI,c=(i+1)/8*PI,f=(t,r,q)=>[Math.cos(t)*r,h+Math.sin(t)*r,q];b.quad(f(c,w/2+o,.18),f(c,w/2,.18),f(a,w/2,.18),f(a,w/2+o,.18))}b.box(0,h+w/2-.1,.05,.5,.7,.4)}else b.box(0,h,0,w+1,.45,.5);b.c('#1a2126',.12).t(5,Math.round(h*10/2)+.13);b.k=[.02,.03,.035,.12];b.t(0);const g=[[-w/2,0],[w/2,0],[w/2,h]];if(ar)for(let i=1;i<=8;i++){const a=i/8*PI;g.push([Math.cos(a)*w/2,h+Math.sin(a)*w/2])}else g.push([-w/2,h]);extr(b,g,.04);b.c('#ffd9a0').t(7,.55);b.quad([-w*.4,.15,.07],[w*.4,.15,.07],[w*.4,h*.9,.07],[-w*.4,h*.9,.07]);b.c('#e6e0d2',.6).t(0);b.box(0,0,.09,.08,h,.06).box(0,h*.5,.09,w,.08,.06);b.pop()};
  for(let i=0;i<30;i++){const x=-L/2+2.6+i*4.3;if(Math.abs(x)<12)continue;for(const[y,h,a]of[[2.6,2.3,0],[7.4,1.7,1],[12.2,1.7,1],[17,2.2,0]]){win(x,y,D/2+.05,0,1.7,h,a);win(x,y,-D/2-.05,PI,1.7,h,a)}}for(let i=0;i<16;i++){const z=-D/2+4+i*4.4;for(const[y,h,a]of[[2.6,2.3,0],[7.4,1.7,1],[12.2,1.7,1],[17,2.2,0]]){win(L/2+.05,y,z,PI/2,1.7,h,a);win(-L/2-.05,y,z,-PI/2,1.7,h,a)}}
  // 角樓
  for(const s of[-1,1])for(const e of[-1,1]){b.push(s*(L/2-5),0,e*(D/2-5));b.c(RD,.85).t(4).prism(ngon(8,6.6,PI/8),0,27);for(const y of[6,11,16,21,26])b.c(WH,.7).t(0).prism(ngon(8,6.9,PI/8),y,y+.5);b.c('#5f6f63',.5).t(0).lathe(0,27,0,[[6.9,0],[6.6,.8],[5.2,2.8],[2.8,4.2],[.9,4.9],[.5,6.2],[0,7]],16,{smooth:1});b.pop()}
  // 中央門廊與高塔
  b.push(0,0,D/2);b.c(RD,.85).t(4).prism(b.rect(0,1,24,8),1,28);for(const y of[6,11,16,21,26.6])b.c(WH,.7).t(0).prism(b.rect(0,1,24.6,8.6),y,y+.6);b.c(WH,.65).t(2,1);for(const x of[-8,-4.6,4.6,8])b.lathe(x,1,8.6,[[.75,0],[.75,.5],[.55,.8],[.5,8.2],[.72,8.8]],16);b.box(0,9.8,7,20,1.5,6);b.c(WH,.7).t(0).prism(b.rect(0,7,20.6,7),0,1).steps(0,0,12.4,14,1,3,5);for(const x of[-6.3,0,6.3])win(x,12,5.1,0,2.6,5.4,1);b.c('#2a1c14',.6).t(10,1.3).box(0,1,5.1,7,6,.3);b.pop();
  b.push(0,0,D/2-10);b.c(RD,.85).t(4).prism(b.rect(0,0,12,12),20,46);for(const y of[24,28,32,36,40,44])b.c(WH,.7).t(0).prism(b.rect(0,0,12.5,12.5),y,y+.7);for(const[x,z]of[[-1,1],[1,1],[1,-1],[-1,-1]])b.c(WH,.7).t(2,1).box(x*5.4,20,z*5.4,1.7,26.6,1.7);for(let k=0;k<4;k++){b.push(0,0,0,k*PI/2);for(const x of[-2.6,0,2.6]){win(x,25,6.05,0,1.1,2.4,1);win(x,33,6.05,0,1.1,2.4,1);win(x,41,6.05,0,1.1,2,1)}b.pop()}b.c(WH,.7).t(2,1).prism(b.rect(0,0,14,14),46,47.2,{bot:1});b.c(RD,.85).t(4).prism(b.rect(0,0,9.4,9.4),47.2,55);for(const y of[49,52])b.c(WH,.7).t(0).prism(b.rect(0,0,9.8,9.8),y,y+.6);b.c(WH,.7).prism(b.rect(0,0,10.6,10.6),54.4,55.4);b.c('#5f6f63',.5).lathe(0,55.4,0,[[5.2,0],[4.6,1.4],[2.4,2.6],[.8,3.2],[.25,3.6],[.12,11],[0,11]],12);b.c('#c8102e',.7).box(1.5,63.6,0,2.8,1.8,.05);b.pop();
  b.wall(b.rect(0,0,L+3,D+4),0,26);b.wall(b.rect(0,D/2+7,21,8),0,12);b.zone(b.rect(0,D/2+17,L+6,20),.4,30);b.pop();b.done()}
// ── 圓山大飯店
function lmGrand(){const b=new LB(-1225,-2633,0,15),RD='#a52a16',GD='#d08a14';const W=84,D=34;b.c('#8f8672',.85).t(2,1).prism(b.rect(0,2,W+24,D+24),-17,.6);b.c('#c9bda4',.7).t(2,1.2).prism(b.rect(0,2,W+22,D+22),0,5);b.c('#e6e0d2',.6).t(9,1).bal([[-9,5,D/2+12.4],[-W/2-10.4,5,D/2+12.4],[-W/2-10.4,5,-D/2-8.4],[W/2+10.4,5,-D/2-8.4],[W/2+10.4,5,D/2+12.4],[9,5,D/2+12.4]],1.1,2.6);b.steps(0,0,D/2+16,18,5,8,14);
  b.c('#d8c4a0',.7).t(2,1).prism(b.rect(0,0,W-6,D-6),5,58);
  // 樓層陽台、紅柱、格扇
  for(let f=0;f<11;f++){const y=9.6+f*4.3;b.c('#8f2412',.5).t(6,.8).prism(b.rect(0,0,W+.4,D+.4),y-.5,y+.3,{bot:1});b.c('#e7dcc4',.6).t(0);const h=W/2-.1,d=D/2-.1;for(const e of[.95])b.bar([[-h,y+e,d],[h,y+e,d],[h,y+e,-d],[-h,y+e,-d],[-h,y+e,d]],.14,.12);b.c(RD,.5).t(10,.6);for(let k=0;k<4;k++){const w=k%2?D:W,q=k%2?W/2:D/2;b.push(0,y+.3,0,k*PI/2);b.quad([-w/2,0,q-.05],[w/2,0,q-.05],[w/2,.65,q-.05],[-w/2,.65,q-.05]);b.c('#c9512c',.5).t(10,1.15);b.quad([-w/2+3,0,q-2.95],[w/2-3,0,q-2.95],[w/2-3,3.4,q-2.95],[-w/2+3,3.4,q-2.95]);b.c(RD,.5).t(10,.6);b.pop()}}
  b.c(RD,.42).t(0);for(let i=0;i<=16;i++)for(const s of[-1,1])b.lathe(lerp(-W/2+.6,W/2-.6,i/16),5,s*(D/2-.6),[[.95,0],[.95,.5],[.62,.8],[.56,51.6]],12);for(let i=1;i<7;i++)for(const s of[-1,1])b.lathe(s*(W/2-.6),5,lerp(-D/2+.6,D/2-.6,i/7),[[.95,0],[.95,.5],[.62,.8],[.56,51.6]],12);
  b.c('#1c5a48',.5).t(6,1.5).prism(b.rect(0,0,W+1,D+1),55,58.2);b.c('#1c5a48',.5).t(6,.9).prism(b.rect(0,0,W+4,D+4),57.8,59);b.roof(0,59,0,W+17,D+17,8.5,W-4,{col:GD,rc:'#b87510',cu:2.6,tw:.46,th:.6,orn:0,inn:.84});b.c('#c9512c',.5).t(10,1.4).prism(b.rect(0,0,W-14,D-11),62.5,70);b.c('#1c5a48',.5).t(6,1.3).prism(b.rect(0,0,W-12,D-9),68.6,71);b.roof(0,71,0,W+6,D+9,16,W*.56,{col:GD,rc:'#b87510',cu:3,tw:.46,th:.6,inn:.78});
  // 門廊
  b.c('#bd9038',.36).t(0).box(0,53.3,18.1,19.4,4.5,2.9);
  b.text('grand',0,55.55,19.64,19);
  b.push(0,5,D/2+6);b.c(RD,.42).t(0);for(const x of[-9,-3.4,3.4,9])b.lathe(x,0,4,[[.8,0],[.8,.4],[.55,.7],[.5,7]],12);b.c('#1c5a48',.5).t(6,1).box(0,6.6,1.5,21,1.6,9);b.roof(0,8.2,1.5,25,13.5,4.6,15,{col:GD,rc:'#b87510',cu:1.3,tw:.38,th:.4});b.pop();b.c('#ffcf8a').t(7,1.3);b.prism(b.rect(0,0,W+1.4,D+1.4),58.6,58.8,{cap:0});b.wall(b.rect(0,2,W+22,D+22),0,30);b.wall(b.rect(0,D/2+16,18,8),0,4);b.done()}
// ── 台北車站
function lmStation(){const b=new LB(-1890.5,-183.6,-.22);b.push(0,0,0,0,.8);const W=143,D=73,TL='#a8745a';b.c('#b3a393',.7).t(2,1.4).prism(b.rect(0,0,W+8,D+8),0,.5);b.c(TL,.6).t(5,42+.36).prism(b.rect(0,0,W,D),7.5,33);b.c('#8d5d48',.6).t(2,1).prism(b.rect(0,0,W-10,D-10),0,7.6,{cap:0});b.c('#c08d70',.55).t(2,1);const nx=20,nz=14;for(let i=0;i<=nx;i++)for(const s of[-1,1])b.box(lerp(-W/2+1,W/2-1,i/nx),0,s*(D/2-1),1.9,7.6,1.9);for(let i=1;i<nz;i++)for(const s of[-1,1])b.box(s*(W/2-1),0,lerp(-D/2+1,D/2-1,i/nz),1.9,7.6,1.9);b.c('#c99a7c',.55).t(2,1).prism(b.rect(0,0,W+1.6,D+1.6),7,9,{bot:1}).prism(b.rect(0,0,W+1.2,D+1.2),31.6,34,{bot:1});
  for(const x of[-W/2+8,W/2-8])for(const z of[-D/2+8,D/2-8])b.c(TL,.6).t(5,42+.36).prism(b.rect(x,z,17.5,17.5),0,36);
  // 斜屋頂（中央平頂天窗）
  const Rf='#a5532f';b.c('#8a4427',.5).t(3,.6);{const A=b.rect(0,0,W+10,D+10),B=b.rect(0,0,W*.52,D*.40),y0=35,y1=50;for(let k=0;k<4;k++){const a=A[k],c=A[(k+1)%4],d=B[(k+1)%4],e=B[k];const n=8;for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,f=t=>.62*t+.38*t*t,P=(p,q,t)=>[lerp(p[0],q[0],t),y0+(y1-y0)*f(t)+Math.pow(1-t,3)*0,lerp(p[1],q[1],t)];b.c(Rf,.42).t(3,.6);b.quad(P(a,e,t0),P(c,d,t0),P(c,d,t1),P(a,e,t1),k%2?a[1]:a[0])}b.c('#8a4427',.5).t(0).bar([[a[0],y0,a[1]],[lerp(a[0],e[0],.5),y0+15*.405,lerp(a[1],e[1],.5)],[e[0],y1,e[1]]],1.1,.9)}b.c('#8a4427',.5).t(0).prism(A,34,35,{bot:1}).prism(b.rect(0,0,W*.52+2,D*.4+2),y1-.2,y1+1.4);b.c('#7f9aa0',.12).t(1,2.6).prism(b.rect(0,0,W*.44,D*.32),y1+1,y1+6,{top:b.rect(0,0,W*.38,D*.05)})}
  for(const s of[1,-1]){b.push(0,0,0,s>0?0:PI);b.c('#5d7c84',.1).t(1,4).box(0,9,D/2+.2,34,20,1.2);b.c('#c99a7c',.55).t(2,1).box(-18,7.5,D/2+.6,2,25,2.2).box(18,7.5,D/2+.6,2,25,2.2);b.c('#e8e4da',.5).t(0).box(0,29,D/2+1.2,24,4.2,.5);b.text('station',0,31.1,D/2+1.72,23,0,.9);b.c('#ffe2b4').t(7,1.4).box(0,6.7,D/2-5,W-16,.12,.5);b.pop()}
  b.wall(b.rect(0,0,W+8,D+8),0,40);b.pop();b.done()}
// ── 國父紀念館
function lmSys(){const b=new LB(780,377,0),GD='#dba21c';const W=92;b.c('#cfc8b8',.7).t(2,1.4).prism(b.rect(0,0,W+18,W+18),0,1.6).prism(b.rect(0,0,W+8,W+8),1.6,3.2);b.steps(0,0,W/2+13,40,3.2,10,10);b.c('#b9a88c',.7).t(2,1.2).prism(b.rect(0,0,W-22,W-22),3.2,20);b.c('#5a1d14',.5).t(10,1.8);for(let k=0;k<4;k++){b.push(0,3.2,0,k*PI/2);b.box(0,0,W/2-11,W-34,11,.5);b.pop()}b.c('#cbbfa8',.6).t(2,1);for(let i=0;i<=13;i++)for(let k=0;k<4;k++){b.push(0,3.2,0,k*PI/2);const x=lerp(-W/2+2,W/2-2,i/13);b.box(x,0,W/2-2,1.8,15.4+(k===0?Math.max(0,1-Math.abs(x)/22)*6:0),1.8);b.pop()}
  b.c('#8a2c1b',.5).t(6,1.5).prism(b.rect(0,0,W-1,W-1),18,20.4);
  // 大屋頂：正面檐口翹起
  {const E=W/2+8,n=36,m=12,H=16,col=GD;for(let k=0;k<4;k++){b.push(0,20.4,0,k*PI/2);const lift=x=>k===0?Math.max(0,1-Math.pow(Math.abs(x)/19,2.4))*7.6:0;const P=(s,t)=>{const x=(2*s-1)*lerp(E,W*.17,t),e=Math.pow(Math.abs(2*s-1),4)*Math.pow(1-t,3);return[x*(1+e*.05),H*(.45*t+.55*t*t)+e*3+lift(x)*Math.pow(1-t,1.6),lerp(E*(1+e*.05),W*.17,t)]};const row=[];b.c(col,.34).t(3,.5);for(let i=0;i<=m;i++){const r=[];for(let j=0;j<=n;j++){const s=j/n,t=i/m,p=P(s,t),a=P(Math.min(1,s+.01),t),c=P(Math.max(0,s-.01),t),d=P(s,Math.min(1,t+.01)),f=P(s,Math.max(0,t-.01)),e=[a[0]-c[0],a[1]-c[1],a[2]-c[2]],g=[d[0]-f[0],d[1]-f[1],d[2]-f[2]];let N=[e[1]*g[2]-e[2]*g[1],e[2]*g[0]-e[0]*g[2],e[0]*g[1]-e[1]*g[0]];if(N[1]<0)N=N.map(v=>-v);r.push(b.v(p,N,p[0],-t*42))}row.push(r)}for(let i=0;i<m;i++)for(let j=0;j<n;j++)b.g.quad(row[i][j],row[i][j+1],row[i+1][j+1],row[i+1][j]);for(let j=0;j<n;j++){const a=P(j/n,0),c=P((j+1)/n,0),dn=(p,h,z=0)=>[p[0],p[1]-h,p[2]-z];b.c('#c98d14',.4).t(3,.5);b.quad(dn(a,.9),dn(c,.9),c,a,a[0]);b.c('#7a2a1a',.8).t(0);b.quad([a[0]*.84,-.6+lift(a[0])*.75,E*.84],[c[0]*.84,-.6+lift(c[0])*.75,E*.84],dn(c,.9),dn(a,.9))}const L=[];for(let i=0;i<=m;i++){const p=P(1,i/m);L.push(p)}b.c('#b97d10',.4).t(0).bar(L,1.1,1);b.pop()}b.c('#b97d10',.4).t(0).prism(b.rect(0,0,W*.34+2,W*.34+2),36,37.6);b.c(GD,.34).t(3,.5);b.roof(0,37.6,0,W*.34+3,W*.34+3,5,8,{col:GD,rc:'#b97d10',cu:.6,tw:.5,orn:0})}
  b.c('#3a1a10',.5).t(0).box(0,22.6,W/2+6.6,14,3.4,.5);b.text('sys',0,24.3,W/2+7.15,13);b.wall(b.rect(0,0,W+18,W+18),0,20);b.done()}
// ── 北門（承恩門）
function lmBeimen(){const b=new LB(-2222,-262,0),ST='#a99a84',RD='#a2614a';const W=18.5,D=11.5;b.c('#9a917f',.85).t(2,1).slab(0,0,44,36,.12);b.c(ST,.88).t(2,.9).prism(b.rect(0,0,W,D),0,5.6,{top:b.rect(0,0,W-.9,D-.9)});for(const s of[1,-1]){b.push(0,0,0,s>0?0:PI);const ar=[];for(let i=0;i<=16;i++){const a=i/16*PI;ar.push([Math.cos(a)*1.9,2.3+Math.sin(a)*1.7])}ar.push([-1.9,0],[1.9,0]);b.c('#14100c',.9).t(0);b.push(0,0,D/2-.36);extr(b,ar,.3);b.pop();b.c('#7e7362',.85);for(let i=0;i<14;i++){const a=i/14*PI,c=(i+1)/14*PI,f=(t,r)=>[Math.cos(t)*r,2.3+Math.sin(t)*r*.92,D/2-.02];b.quad(f(c,2.5),f(c,1.9),f(a,1.9),f(a,2.5))}b.c('#ddd6c4',.7).box(0,4.45,D/2-.35,2.4,.7,.15);b.pop()}
  b.c('#7e7362',.85).t(0).prism(b.rect(0,0,W-.4,D-.4),5.5,5.8);b.c(RD,.85).t(4).prism(b.rect(0,0,W-2.4,D-2.4),5.8,10.2);for(const s of[1,-1]){b.push(0,5.8,0,s>0?0:PI);for(const x of[-5,0,5]){b.c('#d8cfbb',.7).t(0).box(x,1,D/2-1.2,1.7,1.9,.16);b.c('#2b1a12',.7).t(10,.42).box(x,1.15,D/2-1.12,1.4,1.6,.12)}b.pop()}for(const s of[1,-1]){b.push(0,5.8,0,s*PI/2);b.c('#d8cfbb',.7).t(0);b.lathe(0,2.2,0,[[0,0]],3);b.pop()}
  b.c('#8a2c1b',.5).t(6,.6).prism(b.rect(0,0,W-2,D-2),9.8,10.6);b.roof(0,10.6,0,W+2,D+2.4,1.5,W-3,{col:RD,rc:'#8d3b27',cu:.5,tw:.24,th:.2,orn:0,inn:.8});b.c('#8a2c1b',.6).t(10,.7).prism(b.rect(0,0,W-5,D-5),11.2,12.9);b.c('#8a2c1b',.5).t(6,.5).prism(b.rect(0,0,W-4.6,D-4.6),12.5,13.1);b.roof(0,13.1,0,W-.6,D-.2,3.3,W*.56,{col:RD,rc:'#8d3b27',cu:.9,tw:.24,th:.22,rh:.42});b.text('north',0,4.8,D/2-.12,2.7);b.wall(b.rect(0,0,W,D),0,14);b.done()}
// ── 景福門（東門）：東門圓環中央島；土黃石城座、白欄杆、紅柱、綠琉璃瓦重檐（門洞朝東西）
function lmJingfu(){const b=new LB(-1846,452,PI/2),ST='#b7a583',GR='#486e5c',RG='#3a5a4b',W=16.5,D=11.5,P={col:GR,rc:RG,tw:.25,th:.22};b.c(ST,.88).t(2,.9).prism(b.rect(0,0,W,D),0,6,{top:b.rect(0,0,W-1.3,D-1.3)});
  for(const s of[1,-1]){b.push(0,0,0,s>0?0:PI);const ar=[];for(let i=0;i<=16;i++){const a=i/16*PI;ar.push([Math.cos(a)*1.9,2.3+Math.sin(a)*1.7])}ar.push([-1.9,0],[1.9,0]);b.c('#14100c',.9).t(0);b.push(0,0,D/2-.36);extr(b,ar,.3);b.pop();b.c('#8d7f66',.85);for(let i=0;i<14;i++){const a=i/14*PI,c=(i+1)/14*PI,f=(t,r)=>[Math.cos(t)*r,2.3+Math.sin(t)*r*.92,D/2-.02];b.quad(f(c,2.5),f(c,1.9),f(a,1.9),f(a,2.5))}b.c('#e6e1d4',.7).box(0,4.55,D/2-.5,2.4,.75,.2);b.pop()}
  b.c('#e4e0d6',.7).t(0).prism(b.rect(0,0,W-.7,D-.7),5.9,6.35);{const x=W/2-.7,z=D/2-.7,y=6.35;b.bal([[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z],[-x,y,z]],1.0,1.9)}
  b.c('#c9b58f',.75).t(2,1).prism(b.rect(0,0,W-6.4,D-5.6),6.35,9.6);for(const s of[1,-1]){b.push(0,6.35,0,s>0?0:PI);for(const x of[-3.1,0,3.1])b.c('#7a2317',.55).t(10,.6).box(x,0,(D-5.6)/2,1.7,2.6,.16);b.pop()}
  b.c('#a02a1c',.45).t(0);const X=W/2-2,Z=D/2-1.9;for(let i=0;i<6;i++)for(const s of[-1,1])b.cyl(lerp(-X,X,i/5),6.35,s*Z,.24,.24,3.3,12);for(const s of[-1,1])for(const z of[-Z/3,Z/3])b.cyl(s*X,6.35,z,.24,.24,3.3,12);
  b.c('#2c6b78',.5).t(6,.6).prism(b.rect(0,0,W-3.4,D-3.2),9.6,10.4,{bot:1});b.roof(0,10.4,0,W+1,D+1.2,1.5,W-4.4,{...P,cu:.7,orn:0,inn:.8});b.c('#a02a1c',.5).t(10,.7).prism(b.rect(0,0,W-6,D-5),11.2,12.5);b.c('#2c6b78',.5).t(6,.5).prism(b.rect(0,0,W-5.4,D-4.4),12.3,12.9);b.roof(0,12.9,0,W-1.6,D-1,3.2,W*.5,{...P,cu:1.1,rh:.45});b.wall(b.rect(0,0,W,D),0,16);b.done()}
// ── 人行天橋：位置依 OSM（tools/osm_footbridge.py），逐座以街景確認存在與形式、顏色
// [路名,x,z,形式 t 鋼桁架／g 鋼梁／c 混凝土／r 有頂蓋／a 拱,顏色]
const FBR=[
['環河南路',-3192,457,'g','#c9a63a'],
['羅斯福路',-697.2,1864.8,'g','#3f6fa0'],
['承德路',-1797,-1397.5,'t','#82968a'],
['民權西路',-1812.7,-1385.7,'t','#82968a'],
['樂群一路',751.4,-2297.3,'c','#b5b2aa'],
['中華路',-2358.6,-96.3,'r','#8b9092'],
['中山北路',-1524.9,-1947.7,'r','#b5574a'],
['中正路',-1593.2,-3267.9,'g','#a3c9b8'],
['康寧路',3749.7,-1884.9,'g','#4f97bb'],
['松隆路',1310.8,-79.7,'g','#b9ae98'],
['福國路',-1164.1,-3800.4,'c','#d3ccc6'],
['樂群一路',435.8,-2345.6,'c','#b5b2aa'],
['康定路',-2888.3,706.7,'c','#767e80'],
['向陽路',2831.5,-673.3,'c','#958b7c'],
['新台五路',5607.1,-1177.9,'g','#8a8f8f'],
['基隆路',1107.3,106,'a','#8fb8a0'],
['中華路',-2345,1258.4,'g','#b0a890'],
['環河北路',-2443.8,-2179.1,'g','#737b7d'],
['中坡北路',1916.6,-333.3,'g','#8f979a'],
['新台五路',5713.3,-1206.2,'r','#7f8686'],
['康寧路',3871.4,-1681,'g','#b98a4e'],
['重慶南路',-2072.6,784.3,'g','#bac3c3'],
['和平東路',-282.7,1063.1,'g','#5f8f72'],
['樂群一路',1069,-2330.2,'c','#b5b2aa']];
// 環河北路北上側：平面車道與快速道路匝道之間的鋼板牆（街景 J115）
function lmHuanWall(){const b=new LB();let n=0;for(const e of NAV.E){if(e.n!=='環河北路'||e.t!=='D'||!(e.m>10))continue;const q={},at=s=>{NAV.at(e,s,q);const k=-q.tz>0?1:-1,o=(e.m-1.5)*k;return[q.x-q.tz*o,q.z+q.tx*o]};
  for(let s=0;s+3<e.L;s+=3){const a=at(s),c=at(s+3),mx=(a[0]+c[0])/2,mz=(a[1]+c[1])/2;if(mz<-974||mz>-806||!medPad(a[0],a[1],.5)||!medPad(c[0],c[1],.5))continue;const ry=Math.atan2(c[0]-a[0],c[1]-a[1]),L=Math.hypot(c[0]-a[0],c[1]-a[1]),R=OCC.rect(mx,mz,ry,-.28,.28,-L/2,L/2);if(OCC.hit(R,0,3,'r'))continue;OCC.put(R,0,3.1,'l');
    b.push(mx,.12,mz,ry);b.c('#8f8c84',.9).t(2,1.2).box(0,0,0,.42,.55,L);b.c('#b3a988',.6).t(8,1.1).box(0,.55,0,.06,2.3,L);b.c('#86aab2',.45).t(0);for(const y of[.6,1.35,2.1,2.8])b.box(0,y,0,.16,.12,L);b.box(0,.5,-L/2+.06,.2,2.5,.14);b.wall(b.rect(0,0,.5,L),0,3);b.pop();n++}}
  if(n)b.done(600)}
// 重陽橋：斜張橋塔與鋼索
function lmChongyang(){const R=WD.rib.filter(r=>r.n==='重陽橋'&&r.t==='K');if(R.length<2)return;const A=R[0],cen=s=>{const p=ribAt(A,s),m=ribNear(R[1],p.x,p.z),q=ribAt(R[1],m.s);return{x:(p.x+q.x)/2,z:(p.z+q.z)/2,y:(p.y+q.y)/2,tx:p.tx,tz:p.tz}},CR='#d8c9a4';
  for(const[tx,tz]of[[-2636,-2778],[-2520,-2832]]){const m=ribNear(A,tx,tz);if(!m||m.d>30)continue;const c=cen(m.s),ry=Math.atan2(c.tx,c.tz),b=new LB(c.x,c.z,ry,0),D=c.y,H=D+36,X=13.75;
    b.c(CR,.8).t(2,2.2);for(const s of[-1,1]){b.prism([[s*X-1.5,2],[s*X+1.5,2],[s*X+1.5,-2],[s*X-1.5,-2]],-3,D-1.5).prism([[s*X-1.3,1.7],[s*X+1.3,1.7],[s*X+1.3,-1.7],[s*X-1.3,-1.7]],D-1.5,H,{top:[[s*X-1.05,1.35],[s*X+1.05,1.35],[s*X+1.05,-1.35],[s*X-1.05,-1.35]],cap:1});b.c('#c2b48f',.85).t(0).box(s*X,H,0,2.5,.5,3.1).c(CR,.8).t(2,2.2);b.wall(b.rect(s*X,0,3,4),-3,H)}
    b.box(0,D-4.6,0,X*2-2.4,2.2,3).box(0,H-13.6,0,X*2-2.2,2.4,2.4);b.zone(b.rect(0,0,X*2,3),D-4.7,D-2.2);b.zone(b.rect(0,0,X*2,2.6),H-13.8,H-11);
    b.c('#eef0ee',.35).t(0);for(const s of[-1,1])for(const d of[-1,1])for(let i=1;i<=5;i++){const q=cen(clamp(m.s+d*i*10.8,1,A.s.at(-1)-1)),dx=q.x-c.x,dz=q.z-c.z,z=dx*c.tx+dz*c.tz,x=dx*Math.cos(ry)-dz*Math.sin(ry)+s*12.35;b.tube([[s*(X-.2),H-3.2-(5-i)*2.1,d*1.2],[x,q.y+.35,z]],.085,8);b.box(x,q.y-.55,z,.5,1.1,.9)}
    for(const s of[-1,1])b.zone(b.rect(s*12.75,0,1.2,112),D+1.2,D+30);b.c('#ff3322').t(7,3);for(const s of[-1,1])b.cyl(s*X,H+.5,0,.2,.2,.45,10);b.done(0)}
}
// 重陽橋汽車道與機慢車道之間的矮護欄（立在兩條車道之間）
function lmShutCy(){const R=WD.rib.filter(r=>r.n==='重陽橋'&&r.t==='K');
  {const b=new LB();let n=0;for(const r of R){const P=[];for(let s=2;s<r.s.at(-1)-2;s+=4){const w=ribW(r,s);if(w*2<10.7){if(P.length>2)break;continue}const p=ribAt(r,s),o=-w+.725+7+.16;P.push([p.x-p.tz*o,p.y,p.z+p.tx*o,-p.tz,p.tx,s])}
      if(P.length<4)continue;b.c('#b9b5aa',.85).t(0).sweep(P,[[-.16,0],[.16,0],[.1,.5],[-.1,.5]],{cap:1});b.c('#d9b21c',.6);for(let i=1;i<P.length;i+=2)b.box(P[i][0],P[i][1]+.5,P[i][2],.09,.1,.09);
      for(let i=0;i<P.length-1;i++){const a=P[i],c=P[i+1],l=Math.hypot(c[0]-a[0],c[2]-a[2]);for(const s of[-1,1])WD.walls.add(a[0],a[2],c[0],c[2],{x:a[0]+a[3]*s*.12,z:a[2]+a[4]*s*.12,X:c[0]+c[3]*s*.12,Z:c[2]+c[4]*s*.12,nx:a[3]*s,nz:a[4]*s,y0:a[1]-.5,y1:a[1]+.55,bar:1})}n++}
    if(n)b.done(700)}}
// ── 捷運淡水信義線（紅線）圓山—北投高架段
function lmRedLine(){const L=redPts();if(!L)return;const LEN=L.at(-1)[5],atS=s=>{const S0=clamp(s,0,LEN-.01);let lo=0,hi=L.length-1;while(hi-lo>1){const m=(lo+hi)>>1;L[m][5]<=S0?lo=m:hi=m}const a=L[lo],c=L[hi],t=(S0-a[5])/((c[5]-a[5])||1);return a.map((v,k)=>lerp(v,c[k],t))};
  const SD=[-1,1].map(sd=>L.map(p=>[p[0]+p[3]*p[6]*sd,p[1],p[2]+p[4]*p[6]*sd,p[3],p[4],p[5]])),low=i=>L[i][1]<3.2&&!L[i][7];
  // 1. 梁：一般段兩座單軌箱梁，中間留縫；貼地段改為兩側擋土牆的路堤
  for(let k=0;k<L.length-1;k+=40){const e=Math.min(L.length-1,k+40),b=new LB(),cap={cap:k===0||e===L.length-1};
    for(let a=k;a<e;){let c=a;const lw=low(a)&&low(Math.min(a+1,e));while(c<e&&(low(c)&&low(Math.min(c+1,e)))===lw)c++;
      if(lw){const P=L.slice(a,c+1);b.c('#aaa79c',.88).t(2,1.6).sweep(P,[[-4.95,-3.4],[4.95,-3.4],[4.95,-.02],[-4.95,-.02]],{cap:1});b.c('#8b8982',.92).t(0).sweep(P,[[-.7,-.1],[.7,-.1],[.7,.02],[-.7,.02]],{cap:1});
        for(const s of[-1,1])for(let i=0;i<P.length-1;i+=3){const p=P[i],q=P[Math.min(P.length-1,i+3)],A=[p[0]+p[3]*s*5.05,p[2]+p[4]*s*5.05],B=[q[0]+q[3]*s*5.05,q[2]+q[4]*s*5.05],l=Math.hypot(B[0]-A[0],B[1]-A[1]);if(l<.1)continue;WD.walls.add(A[0],A[1],B[0],B[1],{x:A[0],z:A[1],X:B[0],Z:B[1],nx:p[3]*s,nz:p[4]*s,y0:-1,y1:p[1]+1.1,bar:1,th:.3})}}
      else for(const P0 of SD)b.c('#cbc6b8',.82).t(0).sweep(P0.slice(a,c+1),[[-1.0,-1.95],[1.0,-1.95],[1.38,-.5],[2.2,-.28],[2.2,0],[-2.2,0],[-2.2,-.28],[-1.38,-.5]],{cap:1});a=c}
    for(const j of[0,1]){const s=j?1:-1,P=SD[j].slice(k,e+1);
      b.c('#dedacf',.7).t(0).sweep(P,[[s*1.98,0],[s*2.2,0],[s*2.32,.25],[s*2.32,.95],[s*2.18,1.12],[s*1.98,1.12]],cap);b.c('#c4595f',.55).sweep(P,[[s*2.31,.50],[s*2.345,.50],[s*2.345,.80],[s*2.31,.80]],cap);
      b.c('#cbc6b8',.8).sweep(P,[[-s*2.2,0],[-s*2.02,0],[-s*2.02,.42],[-s*2.2,.42]],cap);b.c('#8d8a83',.9);for(const o of[-.74,.74])b.sweep(P,[[o-.32,0],[o+.32,0],[o+.32,.16],[o-.32,.16]]);
      b.c('#8a5a3e',.38);for(const o of[-.72,.72])b.sweep(P,[[o-.036,.16],[o+.036,.16],[o+.036,.32],[o-.036,.32]]);b.c('#d9cfae',.6).sweep(P,[[s*1.42,.16],[s*1.62,.16],[s*1.62,.44],[s*1.42,.44]])}
    b.done(1100)}
  // 南端隧道口
  {const p=L[2],q=L[5],a=Math.atan2(q[0]-p[0],q[2]-p[2]),b=new LB(p[0],p[2],a,0);b.c('#aaa79c',.88).t(2,1.6).box(0,5.2,-1.5,13,1.6,9).box(-5.95,0,-1.5,1.1,5.2,9).box(5.95,0,-1.5,1.1,5.2,9);b.c('#8f8c83',.9).t(0).box(0,6.8,-1.5,13.4,.35,9.4);b.c('#0b0d0e',.95).box(0,.45,-4.6,10.8,4.75,.2);for(const s of[-1,1])b.wall(b.rect(s*5.95,-1.5,1.1,9),0,5.2);b.wall(b.rect(0,-1.5,13,9),5.2,7.1);b.done()}
  // 2. 柱：每座梁一支溝紋圓柱，成對；過寬路口改用門架
  const near_=[],laneHit=(x,z,q)=>{NAV.sh.near(x,z,95,near_);return near_.some(g=>{if(!'ABCDEF'.includes(g.e.t)||Math.abs(g.y)>1.5)return false;const dx=x-g.x,dz=z-g.z,t=dx*g.tx+dz*g.tz,j=g.e.w>15?16:g.e.w>8?6:0;if(t<-q-j||t>g.l+q+j)return false;const d=Math.abs(dz*g.tx-dx*g.tz);return d<g.e.w+q&&d>g.e.m-q})};
  // 車站地面層的範圍（避開橫越的道路）：先算好，柱子才知道哪裡由站體承重
  const SS=M.red.st.map(q=>q[1]),HL=52,ROOM=[],RM={};for(const[k,s0]of M.red.st){const p=atS(s0),pa=atS(s0-30),pb=atS(s0+30),y=p[1],ry=Math.atan2(pb[0]-pa[0],pb[2]-pa[2]),RR=RM[k]=[];if(y<3)continue;const wx=(x,z)=>[p[0]+Math.cos(ry)*x+Math.sin(ry)*z,p[2]-Math.sin(ry)*x+Math.cos(ry)*z];
    for(let z=-36;z<36;z+=6){const fr=[-6.8,-3.4,0,3.4,6.8].every(x=>[0,2,4,6].every(d=>{const[a,c]=wx(x,z+d);return!laneHit(a,c,1.4)}))&&!OCC.hit(OCC.rect(...wx(0,z+3),ry,-6.8,6.8,-3,3),.2,5,'bgw');if(fr){if(RR.length&&RR.at(-1)[1]===z)RR.at(-1)[1]=z+6;else RR.push([z,z+6])}}
    for(let i=RR.length-1;i>=0;i--)if(RR[i][1]-RR[i][0]<12)RR.splice(i,1);const f=pb[5]>pa[5]?1:-1;for(const[a,c]of RR)ROOM.push([s0+a,s0+c])}
  {let b=new LB(),last=-99,cnt=0;const gaps=[];
    const col=(x,z,h,r)=>{const y0=Math.min(GND.terr(x,z),.1)-.4;b.push(x,y0,z,0);const H=h-y0;b.c('#c2bcad',.86).t(0).prism(ngon(20,r),0,Math.min(4.4,H-1.6)).c('#cdc8bb',.82).lathe(0,0,0,[[r*.94,0],[r*.94,H-1.5],[r*1.32,H-.35],[r*1.32,H]],20);b.c('#a39d8f',.9);for(let i=0;i<20;i+=2){const a=(i+.5)/20*TAU;b.box(Math.sin(a)*r*.99,.4,Math.cos(a)*r*.99,.09,Math.min(3.9,H-2.2),.05,a)}b.wall(ngon(8,r+.1),0,H);b.pop()};
    const ok=(x,z,r,h)=>!laneHit(x,z,r+.25)&&!OCC.hit(OCC.circ(x,z,r+.12),0,h-.4,'brpgl')&&!OCC.hit(OCC.circ(x,z,r),-1,1,'w');
    for(let s=24;s<LEN-20;s+=2){if(ROOM.some(q=>s>q[0]-2.2&&s<q[1]+2.2)){last=s;continue}if(s-last<27)continue;const p=atS(s);if([-9,-4,0,4,9].some(d=>{const q=atS(s+d);return q[1]<3.3&&!q[7]}))continue;const h=p[1]-1.95;if(h<.6)continue;const C=[-1,1].map(d=>[p[0]+p[3]*p[6]*d,p[2]+p[4]*p[6]*d]);
      if(C.every(c=>ok(c[0],c[1],.92,h))){for(const c of C)col(c[0],c[1],h,.92);if(last>0&&s-last>40)gaps.push([Math.round(last),Math.round(s)]);last=s;if(++cnt%14===0){b.done(900);b=new LB()}continue}
      if(s-last<36||p[1]<7)continue;
      for(const o of[8.4,10,12,14.5]){const Q=[-1,1].map(d=>[p[0]+p[3]*o*d,p[2]+p[4]*o*d]);if(!Q.every(c=>ok(c[0],c[1],.85,h-1.5)))continue;for(const c of Q)col(c[0],c[1],h-1.4,.85);b.push(p[0],h-1.5,p[2],Math.atan2(p[4],-p[3])+PI/2);b.c('#cdc8bb',.82).t(0).box(0,0,0,o*2+2.2,1.5,2);b.pop();if(last>0&&s-last>40)gaps.push([Math.round(last),Math.round(s)]);last=s;break}}
    b.done(900);LMK.redGap=gaps}
  // 3. 車站：依各站實地建築語彙分型（劍潭龍舟斜張頂、圓山雙弦鋼拱、北投雙波浪大棚、士林～奇岩歇山重簷採光氣樓、復興崗跨軌天橋穿堂）
  nhEnsureTex();
  for(const[k,s0]of M.red.st){
    const p=atS(s0),pa=atS(s0-30),pb=atS(s0+30),y=p[1],ry=Math.atan2(pb[0]-pa[0],pb[2]-pa[2]),b=new LB(p[0],p[2],ry,y);
    const jt=k==='rd_jian',yu=k==='rd_yuan',bt=k==='rd_beit',gd=y<3;
    OCC.put(OCC.rect(p[0],p[2],ry,-9.6,9.6,-HL-2.2,HL+2.2),gd?-1:y-2,y+(jt?23:12.5),'r');
    // ── 月台層：石材鋪面、中央深灰步道帶、黃色安全線與精細半高式月台門
    b.c('#b8b4aa',.8).t(2,1.2).box(0,-.42,0,7.8,1.64,HL*2);
    b.c('#94908a',.72).t(2,1.0).box(0,1.22,0,6.6,.03,HL*2-.4);
    b.c('#6f6e6b',.75).t(2,.8).box(0,1.24,0,2.8,.02,HL*2-4);
    for(const s of[-1,1]){
      b.c('#dfb418',.55).t(0).box(s*3.32,1.235,0,.32,.025,HL*2-.6);
      b.c('#d2d6d8',.32).t(8);
      for(let i=0;i<36;i++){const z=-HL+1.8+i*(HL*2-3.6)/35;b.box(s*3.74,1.22,z,.12,1.32,.46)}
      b.c('#6f8f9b',.09).t(1,1.1).box(s*3.74,1.34,0,.05,1.08,HL*2-3.2);
      b.c('#b8302a',.38).t(0).box(s*3.74,2.46,0,.20,.16,HL*2-2.2);
      b.c('#cfd4d6',.35).t(8).box(s*3.74,1.22,0,.18,.14,HL*2-2.4);
      // 月台門門頂微發光列車開門指示燈
      b.c('#ff5a4a').t(7,1.4);for(let i=0;i<16;i++)b.box(s*3.74,2.62,-HL+6+i*(HL*2-12)/15,.08,.07,.24);
    }
    // ── 月台內裝：雙面候車長椅、中央電扶梯／樓梯井、玻璃無障礙電梯塔、懸吊 PIDS 與站名牌
    for(const z of[-34,-14,14,34]){
      b.c('#4a4e52',.45).t(8).box(0,1.25,z,1.1,.42,3.4);
      b.c('#8d6546',.62).t(0).box(0,1.67,z,1.25,.08,3.6).box(0,1.74,z,.14,.42,3.4);
    }
    // 中央下通穿堂層的電扶梯／樓梯井（平面站由上方天橋下達，高架站往下連通）
    if(!gd){
      for(const ez of[-22,22]){
        b.c('#1a1f22',.88).t(0).box(0,1.23,ez,2.6,.06,9.2);
        b.c('#6a8b94',.1).t(1,1.2);for(const s of[-1,1])b.box(s*1.32,1.25,ez,.08,1.05,9.2);
        b.c('#cfd4d6',.32).t(8);for(const s of[-1,1])b.box(s*1.32,2.28,ez,.12,.08,9.4);
        b.box(0,1.25,ez+(ez>0?4.6:-4.6),2.72,1.08,.12);
      }
      // 透明玻璃無障礙電梯塔（貫穿地面層與月台層）
      const elH=Math.min(y+4.6,15.5);
      b.c('#628490',.09).t(1,1.8).box(0,1.25,0,2.4,3.8,2.4);
      b.c('#d0d5d8',.35).t(8);
      for(const sx of[-1.2,1.2])for(const sz of[-1.2,1.2])b.box(sx,1.25,sz,.16,3.95,.16);
      b.box(0,5.15,0,2.6,.18,2.6);
    }
    // 懸吊式雙面 PIDS 列車到站資訊顯示器與站名牌
    for(const pz of[-26,0,26]){
      b.c('#242a2e',.45).t(8).box(0,4.35,pz,2.7,.68,.24);
      for(const sx of[-1.0,1.0])b.cyl(sx,5.0,pz,.04,.04,1.0,6);
      for(const d of[0,PI])nhText(b,'pids_rd',0,4.69,pz+(d?-.13:.13),2.5,d,1.4,.58);
    }
    for(const sz of[-38,-12,12,38]){
      b.c('#2b3034',.45).t(8).box(0,4.55,sz,3.8,.84,.22);
      for(const sx of[-1.4,1.4])b.cyl(sx,5.35,sz,.04,.04,.8,6);
      for(const d of[0,PI])nhText(b,k,0,4.97,sz+(d?-.12:.12),3.6,d,1.2,.76);
    }
    // ── 月台結構柱、紅色主梁與照明燈帶
    if(!jt){
      b.c('#cfd3d2',.38).t(8);
      for(let i=0;i<13;i++){
        const z=-HL+4+i*(HL*2-8)/12;
        for(const s of[-1,1])b.cyl(s*2.15,1.22,z,.22,.22,4.7,10);
        b.c('#c9cecc',.42).box(0,5.82,z,16.4,.36,.36);
        if(!yu&&!bt&&!gd){
          // 淡水線經典外露紅色 V 形鋼構斜撐托架
          b.c('#b8302a',.4).t(0);
          for(const s of[-1,1]){
            b.tube([[s*2.15,4.2,z],[s*7.6,6.1,z]],.13,6);
            b.tube([[s*2.15,4.4,z],[s*4.5,6.0,z]],.10,6);
          }
        }
        b.c('#cfd3d2',.38).t(8);
      }
    }else{
      // 劍潭站：無柱大跨度空間，僅在中央留纖細吊點與弧形懸吊橫梁
      for(let i=0;i<13;i++){
        const z=-HL+4+i*(HL*2-8)/12;
        const e=Math.pow(Math.abs(z)/(HL+2),2.0),yh=6.2+e*4.6;
        b.c('#dfe3e4',.35).t(8).box(0,yh-.25,z,16.6,.28,.28);
      }
    }
    for(const s of[-1,1]){
      b.c('#b8302a',.4).t(0).box(s*8.2,5.38,0,.38,.92,HL*2+1.2);
      b.c('#8d221e',.45).box(s*8.2,5.28,0,.44,.12,HL*2+1.3).box(s*8.2,6.24,0,.44,.12,HL*2+1.3);
      b.c('#b8302a',.4).box(s*2.15,5.50,0,.36,.36,HL*2-6);
      b.c('#fff2d4').t(7,2.0).box(s*3.25,5.60,0,.24,.09,HL*2-8).t(0);
    }
    // ── 各站專屬屋頂建築造型
    const N=16,Z=HL+2.0;
    if(jt){
      // R15 劍潭站：標誌性龍舟吊橋斜張懸吊無柱屋頂＋雙高聳白色斜張塔架＋48 條放射狀拉索
      const NZ=20,rf=(t,z)=>{const u=t*2-1,c=1-u*u,e=Math.pow(Math.abs(z)/Z,2.05);return[u*lerp(9.5,7.8,e),6.25+3.1*c+e*5.6*(.38+.62*c)]};
      for(let j=0;j<NZ;j++){
        const z0=lerp(-Z,Z,j/NZ),z1=lerp(-Z,Z,(j+1)/NZ);
        for(let i=0;i<N;i++){
          const a=rf(i/N,z0),c=rf((i+1)/N,z0),d=rf((i+1)/N,z1),e=rf(i/N,z1);
          const sky=i>=6&&i<=9;
          b.c(sky?'#7ea3b0':'#eceee9',sky?.08:.36).t(sky?1:8,sky?1.4:.65).quad([a[0],a[1],z0],[e[0],e[1],z1],[d[0],d[1],z1],[c[0],c[1],z0]);
          b.c('#d8dcd9',.6).t(8,.5).quad([a[0],a[1]-.18,z0],[c[0],c[1]-.18,z0],[d[0],d[1]-.18,z1],[e[0],e[1]-.18,z1]);
        }
      }
      // 白色弧形外露鋼拱肋＋縱向懸吊鋼管＋端部斜撐吊桿（將紅色邊梁與上揚龍舟屋檐緊密拉結）
      b.c('#f0f2f0',.32).t(8);
      for(let j=0;j<=10;j++){
        const z=lerp(-Z+1.2,Z-1.2,j/10),R=[];
        for(let i=0;i<=N;i++){const q=rf(i/N,z);R.push([q[0]*1.015,q[1]+.20,z])}
        b.tube(R,.18,8);
        for(const s of[-1,1]){
          const ePt=rf(s>0?.95:.05,z);
          if(ePt[1]>6.5)b.tube([[s*8.2,6.2,z],[ePt[0],ePt[1]-.1,z]],.11,6);
        }
      }
      for(const t of[.12,.88]){const Lr=[];for(let j=0;j<=NZ;j++){const z=lerp(-Z,Z,j/NZ),q=rf(t,z);Lr.push([q[0],q[1]+.24,z])}b.c('#b8302a',.38).t(0).tube(Lr,.16,8)}
      // 兩座高聳白色斜張鋼塔（高至軌面上 22.2 m，雙傾柱＋三道橫聯梁＋頂部錨頭＋航空紅燈）
      for(const tz of[-HL*.56,HL*.56]){
        b.c('#f0f3f2',.32).t(8);
        for(const s of[-1,1]){
          b.tube([[s*3.4,1.25,tz],[s*2.75,11.5,tz],[s*2.0,21.8,tz]],[.42,.34,.24],12);
          b.c('#b8302a',.4).t(0).cyl(s*3.4,1.25,tz,.52,.48,1.8,12);
          b.c('#f0f3f2',.32).t(8);
        }
        b.box(0,14.5,tz,5.4,.36,.42).box(0,18.2,tz,4.7,.34,.40).box(0,21.3,tz,4.3,.55,.55);
        b.tube([[-2.7,14.6,tz],[2.3,18.2,tz]],.11,6).tube([[2.7,14.6,tz],[-2.3,18.2,tz]],.11,6);
        b.c('#ff3b28').t(7,6).cyl(0,21.9,tz,.14,.14,.36,8);
        // 放射狀斜張鋼索（每塔向南北各拉出 6 對，共 48 條）
        b.c('#e4e8ea',.35).t(0);
        for(const s of[-1,1]){
          for(const d of[-28,-22,-16,-10,-5,5,10,16,22,28]){
            const za=tz+d;if(Math.abs(za)>Z-1.5)continue;
            const q=rf(s>0?.88:.12,za);
            const hA=21.2-Math.abs(d)*.07;
            b.tube([[s*2.05,hA,tz],[q[0],q[1]+.24,za]],.065,6);
          }
        }
      }
      // 劍潭站夜間弧形暖白光帶
      b.c('#fff2d4').t(7,2.2);
      for(const s of[-1,1]){const Lg=[];for(let j=0;j<=12;j++){const z=lerp(-Z+2,Z-2,j/12),q=rf(s>0?.86:.14,z);Lg.push([q[0],q[1]-.24,z])}b.tube(Lg,.09,6)}
    }else if(yu){
      // R14 圓山站：大跨距白色雙弦鋼管圓拱桁架＋中央玻璃採光天窗＋兩端半圓玻璃拱端牆
      const rf=t=>{const u=t*2-1;return[u*9.5,6.15+3.95*Math.sqrt(Math.max(0,1-u*u*.95))]};
      for(let i=0;i<N;i++){
        const a=rf(i/N),c=rf((i+1)/N),sky=i>=6&&i<=9;
        b.c(sky?'#6c94a2':'#eaece8',sky?.08:.38).t(sky?1:8,sky?1.4:.6).quad([a[0],a[1],-Z],[a[0],a[1],Z],[c[0],c[1],Z],[c[0],c[1],-Z]);
        b.c('#d4d8d6',.65).t(8,.5).quad([a[0],a[1]-.20,-Z],[c[0],c[1]-.20,-Z],[c[0],c[1]-.20,Z],[a[0],a[1]-.20,Z]);
      }
      // 雙弦白色空間桁架拱肋（外拱＋內拱＋斜腹桿）
      b.c('#eff2f0',.32).t(8);
      for(let j=0;j<=9;j++){
        const z=lerp(-Z+1.2,Z-1.2,j/9),Ro=[],Ri=[];
        for(let i=0;i<=N;i++){const q=rf(i/N);Ro.push([q[0]*1.03,q[1]+.36,z]);Ri.push([q[0]*.99,q[1]-.30,z])}
        b.tube(Ro,.17,8);b.tube(Ri,.13,8);
        for(let i=1;i<N;i+=2)b.tube([Ri[i],Ro[i]],.07,5).tube([Ri[i],Ro[i+1]],.06,5);
      }
      // 南北兩端半圓拱形玻璃端牆與白色鋁框立柱
      for(const sz of[-1,1]){
        const zE=sz*(Z-.4);
        for(let i=1;i<N-1;i++){
          const a=rf(i/N),c=rf((i+1)/N);
          b.c('#628896',.09).t(1,1.6).quad(sz>0?[a[0],6.15,zE]:[c[0],6.15,zE],sz>0?[c[0],6.15,zE]:[a[0],6.15,zE],sz>0?[c[0],c[1],zE]:[a[0],a[1],zE],sz>0?[a[0],a[1],zE]:[c[0],c[1],zE]);
          b.c('#e4e7e6',.35).t(8).box(a[0],6.15,zE,.14,a[1]-6.15,.16);
        }
      }
    }else if(bt){
      // R22 北投站：雙波浪寬拱現代金屬大棚（淡水線＋新北投支線轉乘站）＋雙採光天窗＋管拱肋
      const rf=t=>{const u=t*2-1;const w1=Math.sin(t*PI),w2=.55*Math.cos(u*PI*1.5);return[u*9.8,6.2+3.1*w1+Math.max(0,w2)*.8]};
      for(let i=0;i<N;i++){
        const a=rf(i/N),c=rf((i+1)/N),sky=(i===4||i===5||i===10||i===11);
        b.c(sky?'#6d92a0':'#e2e5e2',sky?.08:.38).t(sky?1:8,sky?1.3:.6).quad([a[0],a[1],-Z],[a[0],a[1],Z],[c[0],c[1],Z],[c[0],c[1],-Z]);
        b.c('#cfd4d2',.65).t(8,.5).quad([a[0],a[1]-.20,-Z],[c[0],c[1]-.20,-Z],[c[0],c[1]-.20,Z],[a[0],a[1]-.20,Z]);
      }
      b.c('#eff2f0',.32).t(8);
      for(let j=0;j<=9;j++){
        const z=lerp(-Z+1.2,Z-1.2,j/9),R=[];
        for(let i=0;i<=N;i++){const q=rf(i/N);R.push([q[0]*1.02,q[1]+.22,z])}
        b.tube(R,.16,8);
      }
    }else{
      // R16–R21 士林/芝山/明德/石牌/唭哩岸/奇岩 & R23 復興崗：正統淡水線重簷歇山氣樓屋頂
      // 下層深出挑赭棕瓦楞大屋坡＋白色封檐板
      const eX=9.6,mX=2.8,eY=6.1,mY=8.35;
      for(const s of[-1,1]){
        b.c('#a86c46',.45).t(8,.52).quad(s>0?[mX,mY,-Z]:[-eX,eY,-Z],s>0?[mX,mY,Z]:[-eX,eY,Z],s>0?[eX,eY,Z]:[-mX,mY,Z],s>0?[eX,eY,-Z]:[-mX,mY,-Z]);
        b.c('#d8d4ca',.62).t(0).quad(s>0?[eX,eY-.20,-Z]:[-mX,mY-.20,-Z],s>0?[eX,eY-.20,Z]:[-mX,mY-.20,Z],s>0?[mX,mY-.20,Z]:[-eX,eY-.20,Z],s>0?[mX,mY-.20,-Z]:[-eX,eY-.20,-Z]);
        // 白色深封檐板與挑簷收口
        b.c('#e6e3da',.45).t(0).box(s*eX,eY-.26,0,.22,.42,Z*2+.2);
      }
      // 屋脊中央抬高通風採光氣樓（Clerestory Monitor）：兩側高窗帶＋夜間暖透光＋上層重簷小雙坡頂
      const cX=2.95,cY0=mY-.05,cY1=mY+1.45,cTop=mY+2.45;
      for(const s of[-1,1]){
        b.c('#5c7c88',.10).t(1,1.2).box(s*cX,cY0,0,.12,cY1-cY0,Z*2-3);
        b.c('#ffe7bc').t(7,.85).box(s*(cX-.08),cY0+.25,0,.06,cY1-cY0-.5,Z*2-4).t(0);
        b.c('#dcd9d0',.45).t(0);for(let i=0;i<15;i++)b.box(s*cX,cY0,-Z+2+i*(Z*2-4)/14,.18,cY1-cY0,.18);
        b.c('#9a5f3c',.45).t(8,.45).quad(s>0?[0,cTop,-Z+1]:[-cX-.6,cY1,-Z+1],s>0?[0,cTop,Z-1]:[-cX-.6,cY1,Z-1],s>0?[cX+.6,cY1,Z-1]:[0,cTop,Z-1],s>0?[cX+.6,cY1,-Z+1]:[0,cTop,-Z+1]);
        b.c('#e6e3da',.45).t(0).box(s*(cX+.55),cY1-.12,0,.18,.24,Z*2-1.8);
      }
      b.c('#dcd8ce',.45).t(0).box(0,cTop-.08,0,.44,.26,Z*2-1.6);
      // 兩端歇山封板
      for(const sz of[-1,1]){
        b.c('#d8d3c6',.6).t(0).box(0,eY,sz*(Z-.15),eX*2,.26,.3);
        b.c('#9a5f3c',.55).t(8,.5).box(0,mY,sz*(Z-1.4),cX*2+.2,1.5,.24);
      }
    }
    // ── 外部醒目大尺寸站名燈箱（寬 7.8 m，含真實站號徽章如 R15 劍潭）
    for(const s of[-1,1])for(const z of[-32,0,32]){
      b.c('#24292e',.45).t(8).box(s*8.40,5.32,z,.20,1.06,7.9);
      nhText(b,k,s*8.52,5.85,z,7.7,s*PI/2,1.25,.98);
    }
    // ── 地面層大廳（高架站）或跨軌高架穿堂天橋（復興崗平面站）
    if(gd){
      // R23 復興崗站：全新跨軌高架穿堂天橋（橫跨雙軌與月台上方）＋雙向玻璃電扶梯下達月台
      const by0=5.55,bh=4.4,bw=18.8,bd=18.0;
      b.c('#cfc9bc',.7).t(2,1.2).box(0,by0,0,bw,bh,bd);
      b.c('#557480',.1).t(1,2.0).box(0,by0+1.1,0,bw+.18,2.2,bd-3.2);
      for(const sz of[-1,1])b.c('#557480',.1).t(1,2.0).box(0,by0+1.1,sz*(bd/2+.06),bw-3.4,2.2,.12);
      b.c('#b8302a',.4).t(0).box(0,by0+.35,0,bw+.32,.56,bd+.32).box(0,by0+bh-.38,0,bw+.36,.42,bd+.36);
      // 天橋雙坡屋頂＋兩端落柱（立於軌道外緣 ±8.8 m，完全閃開列車與道路）
      for(const s of[-1,1]){
        b.c('#a86c46',.45).t(8,.5).quad(s>0?[0,by0+bh+1.7,-bd/2-.9]:[-bw/2-1.1,by0+bh,-bd/2-.9],s>0?[0,by0+bh+1.7,bd/2+.9]:[-bw/2-1.1,by0+bh,bd/2+.9],s>0?[bw/2+1.1,by0+bh,bd/2+.9]:[0,by0+bh+1.7,bd/2+.9],s>0?[bw/2+1.1,by0+bh,-bd/2-.9]:[0,by0+bh+1.7,-bd/2-.9]);
        b.c('#c4beb0',.75).t(2,1.0).box(s*8.85,0,0,1.2,by0+.1,bd-2);
        b.c('#557480',.1).t(1,1.6).box(s*8.85,1.2,0,1.32,3.4,bd-6);
        b.c('#b8302a',.4).t(0).box(s*8.85,4.6,0,1.45,.45,bd-3);
        nhText(b,k,s*(bw/2+.22),by0+3.55,0,6.6,s*PI/2,1.25,.88);
        nhText(b,'mrt_logo',s*9.52,3.6,bd/2-2.2,1.1,s*PI/2,1.1,1.0);
        // 下達島式月台的封閉玻璃斜向電扶梯通道
        for(let q=0;q<5;q++){
          const zz=s*(bd/2+1.2+q*2.1),yy=lerp(by0-.2,1.45,q/4);
          b.c('#cfd4d6',.45).t(8).box(0,yy,zz,3.2,.4,2.3);
          b.c('#688a96',.1).t(1,1.4).box(0,yy+.4,zz,3.0,2.3,2.2);
          b.c('#d8dcd9',.45).t(0).box(0,yy+2.7,zz,3.3,.22,2.3);
        }
      }
      b.c('#fff0d0').t(7,1.4).box(0,by0-.08,0,bw-2,.08,bd-2);
    }else{
      const hh=y-2.02,RR=RM[k];
      for(const[a,c]of RR){
        if(c-a<12)continue;const m=(a+c)/2,l=c-a;
        b.push(0,-y,m,0);
        // 基座花崗石＋暖米石材外牆（圓山／劍潭／北投採較淺現代石材，士林～奇岩採溫潤暖磚石）
        const wallC=(jt||yu||bt)?'#cbc6ba':'#b99a78';
        b.c('#76726a',.8).t(2,.8).box(0,0,0,13.4,1.1,l+.2);
        b.c(wallC,.72).t(2,.95).box(0,1.1,0,13.1,hh-1.1,l);
        b.c('#8d867a',.65).t(0).box(0,hh-.42,0,13.8,.42,l+.6);
        // 挑高落地鋁框玻璃大廳＋垂直建築壁柱節奏＋內部暖光
        b.c('#243840',.09).t(1,2.2);
        for(const s of[-1,1]){
          b.box(s*6.58,1.05,0,.12,3.1,l-2.6);
          if(hh>6.2)b.box(s*6.58,5.15,0,.12,Math.max(.6,hh-5.9),l-2.6);
        }
        b.c(wallC,.65).t(2,.8);
        const np=Math.max(2,Math.round(l/6.5));
        for(let i=0;i<=np;i++){const pz=-l/2+.6+i*(l-1.2)/np;for(const s of[-1,1])b.box(s*6.62,0,pz,.62,hh-.2,.72)}
        // 紅色水平識別帶＋現代玻璃出入口雨庇（位於 y=4.65 以上，完全高於 4.5 m 淨空）
        b.c('#b8302a',.4).t(0);
        for(const s of[-1,1])b.box(s*6.72,4.18,0,.16,.58,l-.6);
        if(hh>5.4){
          const cw=Math.min(l-4,11.5);
          for(const s of[-1,1]){
            b.c('#30363c',.4).t(8).box(s*7.22,4.68,0,1.15,.16,cw);
            b.c('#6a8e9a',.08).t(1,1.6).box(s*7.24,4.82,0,1.12,.08,cw-.4);
            b.c('#fff0d2').t(7,1.6).box(s*7.15,4.62,0,.45,.06,cw-1.4).t(0);
            nhText(b,k,s*7.82,4.78,0,Math.min(6.4,cw-.6),s*PI/2,1.25,.84);
            if(l>=18)nhText(b,'mrt_logo',s*6.82,3.05,l/2-2.2,1.05,s*PI/2,1.1,.95);
          }
        }else{
          for(const s of[-1,1])nhText(b,k,s*6.84,4.45,0,5.2,s*PI/2,1.2,.78);
        }
        b.wall(b.rect(0,0,13.4,l),0,hh);
        OCC.put(OCC.rect(...[p[0]+Math.sin(ry)*m,p[2]+Math.cos(ry)*m],ry,-6.95,6.95,-l/2-.4,l/2+.4),-1,hh,'r');
        b.pop();
      }
    }
    b.done(1100);
  }
  // 4. 列車：高運量 301/381 型不鏽鋼列車（藍帶紅細線、車頂空調、貫通風擋、頭尾燈與齊平車窗，4 節）
  const tc=new LB(),sec=[[-1.5,.32],[1.5,.32],[1.56,1.0],[1.56,2.5],[1.38,3.45],[.85,3.72],[-.85,3.72],[-1.38,3.45],[-1.56,2.5],[-1.56,1.0]],PZ=[[0,0,-11.5,-1,0],[0,0,11.5,-1,0]];
  tc.c('#d8dcde',.26).t(8,1.2).sweep(PZ,sec,{cap:1});
  tc.c('#23272a',.72).t(0).box(0,-.02,0,2.35,.40,21.2);
  // 車頂兩組空調機組與貫通橡膠風擋
  tc.c('#c2c7ca',.45).t(8).box(0,3.70,-5.2,1.75,.28,4.6).box(0,3.70,5.2,1.75,.28,4.6);
  tc.c('#1c2023',.8).t(0).box(0,.52,-11.58,2.1,2.75,.26).box(0,.52,11.58,2.1,2.75,.26);
  for(const s of[-1,1]){
    tc.c('#1a4e9c',.32).t(0).box(s*1.575,1.12,0,.04,.34,22.6);
    tc.c('#c9322c',.35).box(s*1.575,.98,0,.04,.10,22.6);
    // 齊平側窗帶（嚴格落在垂直側牆 y=1.52..2.42 內）與 4 組不鏽鋼對開滑門
    tc.c('#171e24',.09).t(14,1.3);
    for(let i=0;i<4;i++)tc.box(s*1.568,1.56,-8.1+i*5.4,.04,.86,2.55);
    tc.c('#c2c7ca',.28).t(8);
    for(let i=0;i<4;i++){
      const dz=-10.6+i*5.4+2.9;
      for(const d of[-.72,.72])tc.box(s*1.570,.60,dz+d,.04,1.98,1.34);
      tc.c('#171e24',.09).t(14,1.2).box(s*1.576,1.58,dz-.72,.04,.78,.92).box(s*1.576,1.58,dz+.72,.04,.78,.92);
      tc.c('#c2c7ca',.28).t(8);
    }
  }
  // 駕駛室前後擋風玻璃、路線 LED 顯示條、暖白頭燈與紅尾燈
  for(const s of[-1,1]){
    tc.c('#14191d',.09).t(14,.9).box(0,1.62,s*11.52,2.45,1.22,.06);
    tc.c('#ffae2b').t(7,1.4).box(0,2.92,s*11.54,1.35,.22,.05);
    tc.c('#fff4d8').t(7,2.2).box(-.92,1.18,s*11.55,.32,.20,.05).box(.92,1.18,s*11.55,.32,.20,.05);
    tc.c('#ff3224').t(7,1.8).box(-1.22,1.18,s*11.55,.16,.18,.05).box(1.22,1.18,s*11.55,.16,.18,.05);
  }
  tc.t(0);const NT=6,NC=4,im=new T.InstancedMesh(tc.g.build(),lkMat(),NT*NC);im.frustumCulled=false;im.castShadow=im.receiveShadow=true;GL.scene.add(im);
  const TR=Array.from({length:NT},(_,i)=>({s:lerp(SS[0],SS.at(-1),(i+.5)/NT),d:i%2?1:-1,v:0,w:0})),_m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(0,0,0,'YXZ'),one=V3(1,1,1),bx=[Math.min(...L.map(p=>p[0])),Math.max(...L.map(p=>p[0])),Math.min(...L.map(p=>p[2])),Math.max(...L.map(p=>p[2]))];
  LMK.st.push((dt,c)=>{if(c&&(c.x<bx[0]-900||c.x>bx[1]+900||c.z<bx[2]-900||c.z>bx[3]+900)){im.visible=false;return}im.visible=true;TR.forEach((t,k)=>{if(t.w>0)t.w-=dt;else{let nx=null;for(const s of SS)if((s-t.s)*t.d>1.5&&(nx===null||Math.abs(s-t.s)<Math.abs(nx-t.s)))nx=s;if(nx===null){t.d*=-1;t.w=6;return}const ds=Math.abs(nx-t.s),vm=Math.min(21,Math.sqrt(2*Math.max(0,ds-.4))+.5);t.v+=clamp(vm-t.v,-1.6*dt,1.05*dt);t.s+=t.v*t.d*dt;if(ds<1.6&&t.v<1.2){t.s=nx;t.v=0;t.w=8}}
    for(let j=0;j<NC;j++){const s=t.s+(j-1.5)*23.6,a=atS(s-8),b=atS(s+8),o=(a[6]+b[6])/2*t.d,x=(a[0]+a[3]*a[6]*t.d+b[0]+b[3]*b[6]*t.d)/2,z=(a[2]+a[4]*a[6]*t.d+b[2]+b[4]*b[6]*t.d)/2,dx=b[0]+b[3]*b[6]*t.d-a[0]-a[3]*a[6]*t.d,dz=b[2]+b[4]*b[6]*t.d-a[2]-a[4]*a[6]*t.d;_q.setFromEuler(_e.set(-Math.atan2(b[1]-a[1],Math.hypot(dx,dz)),Math.atan2(dx,dz),0));_m.compose(V3(x,(a[1]+b[1])/2+.30,z),_q,one);im.setMatrixAt(k*NC+j,_m)}});im.instanceMatrix.needsUpdate=true});
  // 行道樹讓位
  const rd=(x,z)=>{if(x<bx[0]-60||x>bx[1]+60||z<bx[2]-60||z>bx[3]+60)return 1e9;let m=1e9;for(let i=0;i<L.length;i+=3){const d=Math.hypot(L[i][0]-x,L[i][2]-z)-L[i][6]+2.5;if(d<m)m=d}return m},pn=LMK.near;LMK.near=(x,z)=>Math.min(pn?pn(x,z):1e9,rd(x,z))}
function lmFoot(){LMK.fb=[];for(const[n,X,Z,k,col]of FBR){let P=null,why='';
  for(const ds of[0,3,-3,6,-6,10,-10,14,-14,19,-19,24,-24,30,-30,37,-37,45,-45]){const q0=NAV.nearest(X,Z,0,e=>e.n===n&&'ABCD'.includes(e.t),45);if(!q0){why='無路';break}const q=NAV.nearest(q0.x+q0.tx*ds,q0.z+q0.tz*ds,0,e=>e.n===n&&'ABCD'.includes(e.t),30);if(!q)continue;
    // 局部座標：x 橫越道路、z 沿路；兩端墩柱落在人行道上
    const ry=Math.atan2(q.tx,q.tz),h=q.e.w+1.5,A=OCC.rect(q.x,q.z,ry,-h-1.3,h+1.3,-1.7,1.7);
    if(GND.deckIn([-1,-.75,-.5,-.25,0,.25,.5,.75,1].flatMap(t=>[-1.6,1.6].map(v=>{const c=OCC.rect(q.x,q.z,ry,h*t,h*t,v,v)[0];return c})),-1,11.5,null)){why='高架';continue}
    if(OCC.hit(A,4.9,10,'rl')){why='橋面撞物';continue}
    const side=[];for(const s of[-1,1]){let ok=0;const pc=OCC.rect(q.x,q.z,ry,s*h,s*h,0,0)[0];if(laneHit(OCC.circ(pc[0],pc[1],.42))||OCC.hit(OCC.circ(pc[0],pc[1],.5),0,5,'rl')){why='柱';break}
      for(const d of[1,-1]){const r=(a,b)=>{const u=[s*(h-.95),s*(h+.95)].sort((a,b)=>a-b),v=[d*a,d*b].sort((a,b)=>a-b);return OCC.rect(q.x,q.z,ry,u[0],u[1],v[0],v[1])};if(laneHit(r(1.7,11.6))){why='梯落車道';continue}if(OCC.hit(r(1.7,11.4),0,7.5,'rl')||GND.deckIn(r(1.7,11.4),-1,11,null)){why='梯撞物';continue}const e=r(12.4,12.4)[0];if(onLane(e[0],e[1],.2)){why='梯口在車道';continue}ok=d;break}
      if(!ok)break;side.push([s,ok])}
    if(side.length===2){P={q,ry,h,side};break}}
  LMK.fb.push([n,X,Z,P?1:0,P?'':why]);if(!P)continue;
  const{q,ry,h,side}=P,b=new LB(q.x,q.z,ry),H=5.56,T_=.45,L=2*h+2.4,W=2.5,rl=k==='c'?'#cfccc4':col;
  b.c(col,k==='c'?.85:.5).t(k==='c'?2:0,k==='c'?1.4:1);
  if(k==='c')b.box(0,H-.75,0,L,.75+T_-.05,W);else{for(const v of[-.85,.85])b.box(0,H-.7,v,L,.7,.22);for(let i=0,m=Math.round(L/4);i<=m;i++)b.box(-L/2+.15+(L-.3)*i/m,H-.55,0,.14,.4,1.5)}
  b.c('#a9a69d',.9).t(2,1).box(0,H,0,L,.16,W);
  const rail=(x0,y0,z0,x1,y1,z1)=>{const l=Math.hypot(x1-x0,z1-z0),m=Math.max(1,Math.round(l/1.5));b.c(rl,.5).t(0);for(let i=0;i<=m;i++){const t=i/m;b.box(lerp(x0,x1,t),lerp(y0,y1,t),lerp(z0,z1,t),.06,1.12,.06)}for(const o of[.12,.45,.78,1.1])b.bar([[x0,y0+o,z0],[x1,y1+o,z1]],.05,.05)};
  const D=H+.16,e=W/2-.06,xe=L/2-.06,gap=[];
  for(const s of[-1,1]){const sd=side.find(v=>v[0]===s)[1];gap.push([s,sd])}
  for(const v of[-1,1]){const a=gap.find(g=>g[0]===-1)[1]===v?-h+.98:-xe,c=gap.find(g=>g[0]===1)[1]===v?h-.98:xe;
    if(k==='t'){const m=Math.max(4,Math.round((c-a)/2.4)),w=(c-a)/m;b.c(col,.5).t(0);b.bar([[a,D+2.5,v*e],[c,D+2.5,v*e]],.2,.2);b.bar([[a,D+.05,v*e],[c,D+.05,v*e]],.2,.2);for(let i=0;i<=m;i++){b.box(a+w*i,D,v*e,.14,2.5,.14);if(i<m)b.bar(i%2?[[a+w*i,D+2.45,v*e],[a+w*(i+1),D+.1,v*e]]:[[a+w*i,D+.1,v*e],[a+w*(i+1),D+2.45,v*e]],.12,.12)}rail(a,D,v*(e-.1),c,D,v*(e-.1))}else rail(a,D,v*e,c,D,v*e);
    if(k==='a'){const Q_=[];for(let i=0;i<=20;i++){const t=i/20;Q_.push([lerp(-xe,xe,t),D+Math.sin(t*PI)*3.4,v*e])}b.c(col,.45).t(0).tube(Q_,.14,8);for(let i=2;i<=18;i+=2){const y=D+Math.sin(i/20*PI)*3.4;b.cyl(lerp(-xe,xe,i/20),D+1.1,v*e,.035,.035,y-D-1.1,6)}}}
  for(const s of[-1,1])rail(s*xe,D,-e,s*xe,D,e);
  if(k==='t'||k==='r'){b.c(k==='t'?col:'#5e676a',.5).t(k==='t'?0:8,.8);if(k==='r'){b.box(0,D+2.55,0,L,.14,W+.5);b.c(col,.5).t(0);for(let i=0,m=Math.round(L/4.5);i<=m;i++)for(const v of[-1,1])b.box(lerp(-xe+.1,xe-.1,i/m),D,v*(e-.04),.11,2.56,.11)}else for(let i=0,m=Math.round(L/2.4);i<=m;i++)b.box(lerp(-xe,xe,i/m),D+2.46,0,.1,.1,W-.1)}
  for(const[s,d]of side){b.c(k==='c'?'#b5b2aa':col,.7).t(k==='c'?2:0,1).cyl(s*h,0,0,.34,.34,H-.7,14).box(s*h,H-1.05,0,.7,.38,2.2);
    // 樓梯：沿人行道往下，中間一座平台
    b.push(s*h,0,0,d>0?0:PI);const z0=W/2,N=16,y1=D,st=(a,za,zb,ya,yb)=>{for(let i=0;i<a;i++){const y=lerp(ya,yb,(i+1)/a);b.box(0,y-.17,lerp(za,zb,(i+.5)/a),1.7,.17,(zb-za)/a+.03)}};b.c('#b3b0a7',.9).t(2,1);
    const zm=z0+4.3,zn=zm+1.2,ze=zn+4.3,ym=y1/2;st(N,z0,zm,y1,ym);b.box(0,ym-.17,(zm+zn)/2,1.7,.17,1.24);st(N,zn,ze,ym,.02);b.c(k==='c'?'#b5b2aa':col,.6).t(0);
    for(const u of[-.8,.8]){b.bar([[u,y1-.25,z0],[u,ym-.25,zm]],.12,.34);b.bar([[u,ym-.25,zm],[u,ym-.25,zn]],.12,.34);b.bar([[u,ym-.25,zn],[u,.1,ze-.25]],.12,.34)}
    b.cyl(0,0,(zm+zn)/2,.16,.16,ym-.3,10);for(const u of[-.82,.82]){rail(u,y1,z0,u,ym,zm);rail(u,ym,zm,u,ym,zn);rail(u,ym,zn,u,.05,ze)}
    b.wall(b.rect(0,(z0+ze)/2+1.6,1.7,ze-z0-3.2),0,D+1.1);b.zone(b.rect(0,z0+1.7,1.8,3.4),2,D+1.2);b.pop();b.wall(b.rect(s*h,0,.7,.7),0,H-.7)}
  b.zone(b.rect(0,0,L,W+.1),H-.75,D+(k==='t'||k==='r'?2.8:k==='a'?3.6:1.2));b.done()}}
// ── 防洪牆（OSM wall=flood_wall 的真實線形）：混凝土牆身、基座、扶壁柱、壓頂與伸縮縫；碰到車道、橋面、墩柱的節不立（疏散門開口）
function lmLevee(){const H=3.6;LMK.lev=[0,0];for(const p of M.lev||[]){let b=null,ox=0,oz=0,acc=0;for(let i=0;i<p.length-2;i+=2){const ax=p[i]/10,az=p[i+1]/10,X=p[i+2]/10,Z=p[i+3]/10,L=Math.hypot(X-ax,Z-az);if(L<.3)continue;const n=Math.ceil(L/6),tx=(X-ax)/L,tz=(Z-az)/L,l=L/n,ry=Math.atan2(-tz,tx);
  for(let k=0;k<n;k++){const x=ax+tx*l*(k+.5),z=az+tz*l*(k+.5),y=GND.terr(x,z);if(y<-1.2)continue;const R=(a,w)=>OCC.rect(x,z,ry,-l/2-a,l/2+a,-w,w);if(laneHit(R(.1,.75))||OCC.hit(R(.1,.55),-1,H+.4,'r')||OCC.hit(R(-.7,.36),0,H+.2,'l')||GND.deckIn(R(0,.6),-1,H+.7,null)){LMK.lev[1]++;continue}
    if(!b||Math.hypot(x-ox,z-oz)>110){b?.done();ox=x;oz=z;b=new LB(x,z,0)}const u=x-ox,v=z-oz,h=l/2+.02,y0=Math.min(y,0)-.3,P=(s,y)=>[u+tx*s,y,v+tz*s];
    b.c('#8d8a80',.92).t(2,1.6).bar([P(-h,y0),P(h,y0)],.42,H-y0);
    b.c('#7c7970',.94).t(2,1.4).bar([P(-h,y0),P(h,y0)],.64,.48-y0);
    b.c('#737168',.90).t(2,1.2).bar([P(-h,H-.32),P(h,H-.32)],.48,.10);
    b.c('#a4a197',.88).t(2,1.4).bar([P(-h,H),P(h,H)],.66,.18);
    acc+=l;if(acc>=18){acc%=18;b.c('#868379',.92).t(2,1.5).bar([P(-.32,y0),P(.32,y0)],.68,H+.02-y0)}
    const e=h-.24;b.wall([[u-tx*e+tz*.21,v-tz*e-tx*.21],[u+tx*e+tz*.21,v+tz*e-tx*.21],[u+tx*e-tz*.21,v+tz*e+tx*.21],[u-tx*e-tz*.21,v-tz*e+tx*.21]],0,H);b.zone([[u-tx*e+tz*.3,v-tz*e-tx*.3],[u+tx*e+tz*.3,v+tz*e-tx*.3],[u+tx*e-tz*.3,v+tz*e+tx*.3],[u-tx*e-tz*.3,v-tz*e+tx*.3]],0,H+.2);LMK.lev[0]++}}b?.done()}}
// ── 小巨蛋
function lmArena(){const b=new LB(350,-412,0);const S=(y,x,z,e=3)=>[y,x,z,e];b.c('#a9a59a',.75).t(2,1.6).slab(0,0,133,108,.18);b.c('#9fb4b8',.12).t(1,4.4).loft(0,0,0,[S(.1,54,41),S(9,54,41)],72,{flat:1});b.c('#c9ccca',.35).t(8,1.6).loft(0,0,0,[S(8.6,54,41),S(9.4,61,47.5),S(10.4,62.5,49)],72);b.c('#b9c0c2',.32).t(8,1.7).loft(0,0,0,[S(10.4,62.5,49),S(15,63.8,50.2),S(20,63.2,49.8),S(24.5,60.5,47.4),S(27,57,44.4)],72);b.c('#8f979a',.4).t(8,2).loft(0,0,0,[S(26.8,57.4,44.8),S(27.6,57,44.4),S(30.6,46,35,2.7),S(33.2,31,23,2.4),S(34.6,15,11,2),S(35,.1,.1,2)],72);
  for(const s of[0,PI]){b.push(0,0,0,s);b.t(11,s?1.7:0);const N=26,f=(t,r)=>[Math.sign(Math.sin(t))*Math.pow(Math.abs(Math.sin(t)),2/3)*(63.9+r),0,Math.pow(Math.abs(Math.cos(t)),2/3)*(50.3+r)];for(let i=0;i<N;i++){const a=f(lerp(-.62,.62,i/N),.35),c=f(lerp(-.62,.62,(i+1)/N),.35);b.quad([a[0],12.2,a[2]],[c[0],12.2,c[2]],[c[0],21.5,c[2]],[a[0],21.5,a[2]],a[0],12)}b.c('#20262a',.5).t(0);b.text('arena',0,24.6,50.0,17,0,1.6);b.c('#dfe3e2',.3).t(8,1).box(0,7.2,46,44,.6,12);b.c('#fff2d8').t(7,1.5).box(0,7.05,46,40,.14,9);b.c('#9aa2a4',.35).t(0);for(const x of[-20,-10,10,20])b.cyl(x,0,50.5,.32,.32,7.2,12);b.pop()}
  b.wall(ngon(20,1).map(([x,z])=>[Math.sign(x)*Math.pow(Math.abs(x),2/3)*54.5,Math.sign(z)*Math.pow(Math.abs(z),2/3)*41.5]),0,36);b.done()}
// ── 大巨蛋
function lmDome(){const b=new LB(767,192,0);const E=2.5;b.c('#a5a59f',.75).t(2,1.7).slab(0,0,148,118,.18);b.c('#7f9396',.12).t(1,4.6).loft(0,0,0,[[.1,60,46,E],[10,60,46,E]],80,{flat:1});b.c('#c6c9c8',.4).t(8,1.8).loft(0,0,0,[[9.6,60,46,E],[10.4,68,54,E],[11.6,69.5,55.4,E],[21,71,56.6,E],[31,69.4,55,E],[33,67,52.6,E]],80);b.c('#e2e4e2',.42).t(8,2.6);const R=[];for(let k=0;k<=12;k++){const a=k/12*PI/2;R.push([33+21*Math.sin(a),67.4*Math.cos(a)+.05,53*Math.cos(a)+.05,lerp(E,2,k/12)])}b.loft(0,0,0,R,80);
  b.c('#aeb5b6',.35).t(0);const top=(x,z)=>{const q=Math.pow(Math.pow(Math.abs(x)/67.4,2.25)+Math.pow(Math.abs(z)/53,2.25),1/2.25);return q>=1?33:33+21*Math.sqrt(1-q*q)};for(let i=-4;i<=4;i++){const x=i*13,zm=53*Math.pow(Math.max(0,1-Math.pow(Math.abs(x)/67.4,2.25)),1/2.25)*.995,L=[];for(let k=0;k<=24;k++){const z=lerp(-zm,zm,k/24);L.push([x,top(x,z)+.15,z])}b.bar(L,1.1,1.1)}
  const ring=(t,r)=>[Math.sign(Math.sin(t))*Math.pow(Math.abs(Math.sin(t)),2/E)*(66+r),Math.sign(Math.cos(t))*Math.pow(Math.abs(Math.cos(t)),2/E)*(52+r)];b.c('#d0d3d1',.4).t(8,1);for(let i=0;i<56;i++){const[x,z]=ring(i/56*TAU,0);b.cyl(x,0,z,.55,.55,10.6,10)}b.c('#ffe9c6').t(7,1.4).loft(0,0,0,[[9.55,62,48,E],[9.6,65,51,E]],80);b.t(11,.6);for(let i=0;i<20;i++){const a=ring(PI/2+lerp(-.42,.42,i/20),4.6),c=ring(PI/2+lerp(-.42,.42,(i+1)/20),4.6);b.quad([a[0]*1.012,14,a[1]],[c[0]*1.012,14,c[1]],[c[0]*1.012,28,c[1]],[a[0]*1.012,28,a[1]],i*2)}
  for(const s of[0,PI])b.push(0,0,0,s).text('dome',0,25,57.2,24,0,1.1).pop();b.wall(ngon(24,1).map(([x,z])=>[Math.sign(x)*Math.pow(Math.abs(x),2/E)*66.8,Math.sign(z)*Math.pow(Math.abs(z),2/E)*52.8]),0,50);b.done()}
// ── 大直摩天輪與商場
function lmWheel(){const b=new LB(555,-2642,0);/* 美麗華在敬業三路東側 */b.c('#b8b2a6',.75).t(2,1.6).slab(-20.5,0,181,112,.12);for(const[x,w,h,c]of[[-62,96,26,'#c4b39a'],[36,64,23,'#b9a894']]){b.push(x,0,-8);b.c(c,.7).t(2,1.6).prism(b.rect(0,0,w,64),0,h);b.c('#6f8489',.12).t(1,4.2);for(const s of[0,PI]){b.push(0,0,0,s);b.box(0,5.6,32,w-22,h-9,.8);b.pop()}b.c('#d9d2c2',.6).t(2,1.2);for(const s of[-1,1])for(const e of[-1,1])b.box(s*(w/2-5),0,e*28,11,h+3,9);b.prism(b.rect(0,0,w+1.6,65.6),h,h+1.2,{bot:1});b.c('#3a4246',.5).t(0).box(0,4.6,34,w-20,.5,5);b.c('#ffe4b8').t(7,1.6).box(0,4.45,34,w-24,.14,4);b.t(11,x>0?.9:.3).box(0,h-9,32.45,x>0?30:18,7,.2);b.wall(b.rect(0,0,w,64),0,h);b.pop()}
  // A 字支架
  b.push(-62,27,-8);b.c('#e3e6e6',.35).t(0);for(const s of[-1,1]){for(const e of[-1,1])b.tube([[e*17,0,s*8.5],[0,38,s*3.4]],[1.0,.62],12);b.tube([[-7.6,17,s*6.3],[7.6,17,s*6.3]],.35,8)}b.pushM(new T.Matrix4().makeRotationX(PI/2).setPosition(0,38,-4.2)).cyl(0,0,0,1.5,1.5,8.4,20).pop();b.pop();b.done();
  // 輪體（原點建模、每格轉動）
  const w=new LB();const R=34,N=48;for(const z of[-1.7,1.7])for(const[r,k]of[[R,.24],[R-3.4,.17]]){const P=[];for(let i=0;i<=96;i++){const a=i/96*TAU;P.push([Math.sin(a)*r,Math.cos(a)*r,z])}w.c('#eef1f1',.4).t(0);w.tube(P,k,7)}
  for(let i=0;i<N;i++){const a=i/N*TAU,s=Math.sin(a),c=Math.cos(a),a2=(i+.5)/N*TAU;w.c('#eef1f1',.4).t(0);for(const z of[-1.7,1.7]){w.tube([[s*1.4,c*1.4,z*1.3],[s*(R-3.4),c*(R-3.4),z]],.055,5);w.tube([[s*(R-3.4),c*(R-3.4),z],[Math.sin(a2)*R,Math.cos(a2)*R,z]],.075,5);w.tube([[Math.sin(a2)*R,Math.cos(a2)*R,z],[Math.sin(a+TAU/N)*(R-3.4),Math.cos(a+TAU/N)*(R-3.4),z]],.075,5)}w.tube([[s*R,c*R,-1.7],[s*R,c*R,1.7]],.12,6);
    // 燈條
    const e=[c,-s];w.k=[.5,.5,.5,.5];w.t(12,5.5);for(const z of[-1.86,1.86])for(let q=0;q<6;q++){const r0=lerp(4,R-.4,q/6),r1=lerp(4,R-.4,(q+1)/6),g=.10,V=(r,o)=>[s*r+e[0]*o,c*r+e[1]*o,z];const A=[V(r0,-g),V(r0,g),V(r1,g),V(r1,-g)];const O=z>0?A.reverse():A;const id=O.map((p,j)=>w.v(p,[0,0,Math.sign(z)],i/N,(z>0?[1,1,0,0][j]:[0,0,1,1][j])/6+q/6));w.g.quad(...id)}
    // 車廂
    w.c(['#c8322c','#e6b22a','#2a7ab8','#e9ecec'][i%4],.35).t(0);w.pushM(new T.Matrix4().makeRotationX(PI/2).setPosition(s*(R+2.1),c*(R+2.1),-1.5));w.lathe(0,0,0,[[0,0],[.9,.1],[1.45,.5],[1.55,1.1]],14,{smooth:1});w.t(14,.5).lathe(0,0,0,[[1.55,1.1],[1.55,2.0]],14);w.c('#e9ecec',.35).t(0).lathe(0,0,0,[[1.55,2.0],[1.45,2.6],[.9,2.95],[0,3.05]],14,{smooth:1});w.pop()}
  const g=w.g.build();g.computeBoundingSphere();const m=addMesh(g,lkMat(),{cast:1});m.position.set(493,65,-2650);m.updateMatrix();LMK.st.push((dt,c)=>{if(c&&Math.hypot(c.x-m.position.x,c.z-m.position.z)>2600)return;m.rotation.z-=dt*.012;m.updateMatrix()})}
// ── 北藝中心：波浪玻璃方塊、球劇場、兩側量體
function lmPac(){const b=new LB(-1307,-2963,0);b.push(0,0,0,0,.56);b.c('#aaa79e',.75).t(2,1.6).slab(0,0,94,108,.16);b.c('#8d8f8c',.6).t(2,1.4).prism(b.rect(0,0,44,44),0,12);const wave=(h)=>{const o=[],N=20,q=8;for(let k=0;k<4;k++){const a=k*PI/2,c=Math.cos(a),s=Math.sin(a);for(let i=0;i<N;i++)for(let j=0;j<q;j++){const t=(i+j/q)/N,x=-h+2*h*t,z=h+Math.abs(Math.sin((i+j/q)*PI))*1.05;o.push([x*c+z*s,-x*s+z*c])}}return o};b.c('#b4c6c6',.1).t(1,4.6).prism(wave(21.5),12,52);b.c('#c5c9c8',.4).t(8,1.4).prism(b.rect(0,0,45.4,45.4),51.8,53.4,{bot:1}).prism(b.rect(0,0,45,45),11.2,12.2,{bot:1});
  b.c('#b9bec0',.24).t(8,1.5);const sp=[];for(let i=0;i<=20;i++){const a=(i/20-.5)*PI;sp.push([Math.max(.01,Math.cos(a)*17),Math.sin(a)*17])}b.lathe(0,31,27,sp,56,{smooth:1});for(const[x,z,w,h,d,y]of[[33,0,24,22,34,15],[-33,-2,24,17,30,19],[0,-33,34,20,22,16]]){b.c('#9aa0a2',.4).t(8,.6);b.box(x,y,z,w,h,d);b.c('#6e7476',.4);b.box(x,y-.5,z,w+.6,.7,d+.6);b.box(x,y+h,z,w+.6,.6,d+.6)}
  b.c('#c9cccb',.4).t(0);for(const[x,z,X,Z]of[[-14,34,-10,24],[14,34,10,24],[40,12,32,8],[40,-12,32,-8],[-40,10,-32,6],[-40,-14,-32,-8]])b.tube([[X*1.05,0,Z*1.05],[x,18,z]],.85,14);b.steps(0,0,36,26,5,16,20);b.c('#ffe7bf').t(7,1.2).box(0,11.05,24,36,.12,4);b.text('pac',0,8.6,22.2,22,0,1.2);b.wall(b.rect(0,0,45,45),0,54);b.wall(b.rect(0,36,26,16),0,5);b.done()}
// ── 廟宇共用：三川殿、正殿、後殿、護龍
function lmTemple(x,z,ry,o){const b=new LB(x,z,ry);if(o.k)b.push(0,0,0,0,o.k);const{RF,RG,WL='#8d3a26',key,W=56}=o;b.c('#b3aa98',.8).t(2,1).slab(0,0,o.sw,o.sd,.14);
  const hall=(cx,cz,w,d,h,rh,dbl,R,lan)=>{b.push(cx,0,cz);b.c('#a39b8a',.8).t(2,.9).prism(b.rect(0,0,w+3,d+4),0,1);b.steps(0,0,d/2+2.6,Math.min(12,w*.4),1,1.6,5);b.c(WL,.7).t(4).prism(b.rect(0,0,w-2.4,d-4.4),1,1+h);b.c('#6a1c12',.5).t(10,1.1).box(0,1,d/2-2.1,w-6,h-1.2,.3);b.c('#8f897d',.6).t(0);const nx=Math.max(3,Math.round(w/4.6));for(let i=0;i<=nx;i++)for(const s of[-1,1]){const X=lerp(-w/2+.8,w/2-.8,i/nx);b.lathe(X,1,s*(d/2-.7),[[.55,0],[.55,.3],[.36,.5],[.40,1.2],[.34,2],[.40,2.8],[.34,3.6],[.40,4.4],[.36,h]].filter(q=>q[1]<=h),12)}b.c('#1c5a48',.5).t(6,.8).prism(b.rect(0,0,w,d),h,h+1.4);const P={col:RF,rc:RG,tw:.27,th:.26,rh:.55};
    if(dbl){b.roof(0,h+1.4,0,w+4,d+4.6,2.6,w-4,{...P,cu:1.2,orn:0});b.c(WL,.6).t(10,.8).prism(b.rect(0,0,w-5,d-5),h+2.4,h+5.6);b.c('#1c5a48',.5).t(6,.8).prism(b.rect(0,0,w-4,d-4),h+4.8,h+6);b.roof(0,h+6,0,w+1,d+1.4,rh,R,{...P,cu:1.7});orn(h+6+rh,R)}else{b.roof(0,h+1.4,0,w+3.4,d+4.4,rh,R,{...P,cu:1.3});orn(h+1.4+rh,R)}
    if(lan)for(let i=0;i<nx;i++){const X=lerp(-w/2+.8,w/2-.8,(i+.5)/nx);b.c('#d8321c').t(7,1.1).lathe(X,h-1.0,d/2+.9,[[.12,0],[.42,.18],[.52,.45],[.42,.72],[.12,.9]],12,{smooth:1});b.c('#caa040',.4).t(0).cyl(X,h-.1,d/2+.9,.13,.13,.12,8)}b.pop()};
  // 燕尾脊與剪黏
  const orn=(y,R)=>{for(const s of[-1,1]){const L=[];for(let i=0;i<=8;i++){const t=i/8;L.push([s*(R/2-3+t*4.6),y+.2+t*t*2.6,0])}b.c(RG,.4).t(0).bar(L,.42,.6);b.c('#2c7a66',.4).t(0).tube(Array.from({length:9},(_,i)=>{const t=i/8;return[s*(R*.28+Math.sin(t*9)*.35-t*2.2),y+.9+Math.sin(t*PI)*1.4+t*.5,Math.cos(t*9)*.25]}),[.10,.22,.28,.30,.28,.25,.2,.14,.05],8)}b.c('#1c5a48',.45).t(6,.62).box(0,y+.15,0,R*.86,.72,.46);b.c('#e0a92e',.35).t(0).lathe(0,y+.85,0,[[.5,0],[.55,.25],[.2,.5],[.34,.8],[.12,1.15],[0,1.6]],10)};
  for(const h of o.halls)hall(...h);for(const s of[-1,1])if(o.side){b.c(WL,.7).t(4).prism(b.rect(s*o.side[0],o.side[1],o.side[2],o.side[3]),.1,5);b.push(s*o.side[0],0,o.side[1],PI/2);b.roof(0,5,0,o.side[3]+2,o.side[2]+2.6,2.6,o.side[3]-1,{col:RF,rc:RG,cu:.5,tw:.27,th:.24,orn:0});b.pop();b.wall(b.rect(s*o.side[0],o.side[1],o.side[2],o.side[3]),0,6)}
  // 香爐、匾額
  const f=o.halls[0],fz=f[1]+f[3]/2;b.c('#b98a2a',.3).t(0).lathe(0,.14,f[1]-f[3]/2-7,[[.9,0],[.7,.4],[1.2,.9],[1.35,1.5],[1.2,1.9],[1.35,2]],18,{smooth:1});b.text(key,0,f[4]+.2,fz-.3,4.2,0,.25);for(const h of o.halls)b.wall(b.rect(h[0],h[1],h[2],h[3]),0,10);
  if(o.gate){const g=o.gate;b.push(0,0,g);b.c('#a39b8a',.7).t(2,.8);for(const X of[-9,-3.4,3.4,9]){b.box(X,0,0,1,6.4,1);b.wall(b.rect(X,0,1,1),0,7)}b.c('#1c5a48',.5).t(6,.8).box(0,5.4,0,20,1.5,1.3);b.roof(0,6.9,0,9.4,5,2.3,5,{col:RF,rc:RG,cu:.9,tw:.27,th:.24,rh:.4});for(const s of[-1,1])b.roof(s*7,6.4,0,6.6,4.4,1.8,3.4,{col:RF,rc:RG,cu:.8,tw:.27,th:.24,rh:.36});b.text(key,0,6.1,.72,3.6,0,.25);b.pop()}
  const hw=o.sw/2-.5,hd=o.sd/2-.5;b.c(WL,.8).t(4);const wl=(x0,z0,x1,z1)=>{const w=Math.abs(x1-x0)+.5,d=Math.abs(z1-z0)+.5;b.c(WL,.8).t(4).box((x0+x1)/2,0,(z0+z1)/2,w,2.4,d);b.c(RF,.4).t(3,.27).box((x0+x1)/2,2.4,(z0+z1)/2,w+.4,.3,d+.4);b.wall(b.rect((x0+x1)/2,(z0+z1)/2,w,d),0,3)};wl(-hw,hd,-11,hd);wl(11,hd,hw,hd);wl(-hw,-hd,hw,-hd);wl(-hw,-hd,-hw,hd);wl(hw,-hd,hw,hd);b.done()}
function lmTemples(){lmTemple(-1954.4,396.8,0,{key:'lungshan',sw:78,sd:93,RF:'#c2662c',RG:'#a9481f',gate:44,side:[33,-4,8,66],halls:[[0,17,52,12,5.6,4.2,0,40,1],[0,-11,30,21,6.6,5,1,17,1],[0,-37,52,11,5.4,4,0,40,0]]});
  lmTemple(-462,-916,0,{k:.82,key:'xingtian',sw:78,sd:65,RF:'#8f4a34',RG:'#74382a',WL:'#7d2f22',side:[34,-6,7,46],halls:[[0,24,54,12,6,4.4,0,42,1],[0,-10,36,24,7,5.4,1,22,1]]})}
// ── 故宮：台基、三段樓閣、牌樓
function lmNpm(){const b=new LB(33.5,-3815,.557),TL='#2f7a62',GD='#c9951c',WL='#d8c6a2';b.c('#b9b09c',.8).t(2,1.6).prism(b.rect(0,26,152,214),-14,.12);b.c('#c9bfa8',.7).t(2,1.3).prism(b.rect(0,-28,150,104),0,6).prism(b.rect(0,-38,132,78),6,12);b.c('#e6e2d6',.5).t(9,1);b.bal([[-11,6,23],[-74,6,23],[-74,6,-79],[74,6,-79],[74,6,23],[11,6,23]],1.1,3);b.bal([[-11,12,0],[-65,12,0],[-65,12,-76],[65,12,-76],[65,12,0],[11,12,0]],1.1,3);b.c('#d6cfbe',.7).t(2,1).steps(0,0,36,22,6,26,34).steps(0,6,11.6,22,6,24,34);
  const pav=(x,z,w,d,h,rh,R,dbl)=>{b.push(x,12,z);b.c(WL,.75).t(2,1.8).prism(b.rect(0,0,w,d),0,h);b.c('#46524a',.4).t(10,1.5);for(const s of[0,PI]){b.push(0,0,0,s);b.box(0,2,d/2,w*.72,h-6,.3);b.pop()}b.c('#9a3a22',.5).t(0);const nx=Math.round(w/5.5);for(let i=0;i<=nx;i++)for(const s of[-1,1])b.lathe(lerp(-w/2+.6,w/2-.6,i/nx),0,s*(d/2+1),[[.7,0],[.7,.4],[.46,.7],[.44,h]],12);b.c('#1c5a48',.5).t(6,1.1).prism(b.rect(0,0,w+3,d+3),h-1.2,h+.7);const P={col:TL,rc:GD,tw:.36,th:.4,orn:1};if(dbl){b.roof(0,h+.7,0,w+9,d+9,4,w-4,{...P,cu:1.5,orn:0});b.c(WL,.7).t(10,1.4).prism(b.rect(0,0,w-7,d-6),h+2,h+8);b.c('#1c5a48',.5).t(6,1.1).prism(b.rect(0,0,w-5.6,d-4.6),h+7,h+8.6);b.roof(0,h+8.6,0,w+2,d+3,rh,R,{...P,cu:1.8})}else b.roof(0,h+.7,0,w+8,d+8,rh,R,{...P,cu:1.4});b.pop()};
  pav(0,-42,50,30,15,9,24,1);for(const s of[-1,1]){b.c(WL,.75).t(5,48+.42).prism(b.rect(s*36,-44,28,20),12,23);b.push(s*36,23,-44);b.roof(0,0,0,30,24,4,26,{col:TL,rc:GD,tw:.36,th:.35,cu:0,orn:0});b.pop();pav(s*54,-42,18,22,11,5,7,0)}b.c('#12336e',.5).t(0).box(0,25.2,-25.4,10,2.4,.4);b.text('npm',0,26.4,-25.1,9.6,0,.3);
  // 牌樓
  b.push(0,0,121);for(const X of[-15,-5.2,5.2,15]){b.c('#e6e3da',.5).t(9,1).box(X,0,0,1.8,Math.abs(X)<6?12:9.4,1.8).box(X,0,0,2.6,1.6,4);b.wall(b.rect(X,0,2.6,4),0,13)}for(const[x,w,h]of[[0,10.4,10],[-10.1,9.8,7.6],[10.1,9.8,7.6]]){b.c('#e6e3da',.5).t(9,1).box(x,h-1.4,0,w,1.8,1.4);b.c('#1f5a86',.5).t(6,.9).box(x,h+.4,0,w,1.2,1.6);b.roof(x,h+1.6,0,w+1.8,5,2.3,w-3,{col:TL,rc:GD,cu:.7,tw:.3,th:.26,rh:.4})}b.text('gong',0,9.5,.72,6);b.text('gong',0,9.5,-.72,6,PI);b.pop();b.wall(b.rect(0,-28,148,104),0,12);b.wall(b.rect(0,36,22,26),0,5);b.done()}
// ── 西門紅樓、永樂市場、博物館、總圖、美術館
function lmOld(){let b=new LB(-2557,275,0);const RD='#a2523a',WH='#ddd3bf';b.c('#a9a294',.8).t(2,1.1).slab(-5,-4,72,68,.12);const O=(r)=>ngon(8,r,PI/8);b.push(0,0,14);b.c('#b6ab95',.7).t(2,1).prism(O(14.4),0,1);b.c(RD,.85).t(4).prism(O(13.6),1,12);for(const y of[1.6,3.4,5.8,6.8,8.8,10.6])b.c(WH,.7).t(0).prism(O(13.75),y,y+.38);b.c(WH,.7).t(0).prism(O(14.4),11.6,12.6,{bot:1});for(let k=0;k<8;k++){b.push(0,0,0,k*PI/4);const ap=13.6*Math.cos(PI/8);for(const[y,h]of[[2.2,2.8],[7.2,2.4]])for(const x of k===0&&y<3?[-3.6,3.6]:[-3,0,3]){b.c(WH,.65).t(0).box(x,y-.3,ap,1.7,.3,.4).box(x-.75,y,ap,.22,h,.3).box(x+.75,y,ap,.22,h,.3);b.t(14,.8).box(x,y,ap+.02,1.3,h,.1);for(let i=0;i<8;i++){const a=i/8*PI,c=(i+1)/8*PI,f=(t,r)=>[x+Math.cos(t)*r,y+h+Math.sin(t)*r,ap+.16];b.c(WH,.65).t(0).quad(f(c,.88),f(c,.62),f(a,.62),f(a,.88));b.t(14,.8).quad([x,y+h,ap+.1],f(a,.62),f(c,.62),f(c,.62))}}b.pop()}
  b.push(0,0,13.2);b.c(RD,.85).t(4).box(0,0,0,6,8.4,1.6);b.c(WH,.7).t(0);for(const s of[-1,1])b.box(s*2.5,0,.7,.8,8.4,.7);b.box(0,7.4,.5,7,.7,1.6);extr(b,[[-3.6,8.4],[3.6,8.4],[2.2,9.7],[0,11],[-2.2,9.7]],.9);b.c('#1a120c',.7).box(0,.6,.85,3,4.6,.2);b.text('redhouse',0,6.55,.98,3.6,0,.6);b.pop();b.c('#5a6064',.55).t(3,.45);const rf=(r0,r1,y,h)=>{for(let k=0;k<8;k++){const a=(k-.5)/8*TAU,c=(k+.5)/8*TAU;b.quad([Math.sin(a)*r0,y,Math.cos(a)*r0],[Math.sin(c)*r0,y,Math.cos(c)*r0],[Math.sin(c)*r1,y+h,Math.cos(c)*r1],[Math.sin(a)*r1,y+h,Math.cos(a)*r1])}};rf(14.9,3.2,12.6,5.4);b.c(WH,.7).t(0).prism(O(2.9),17.8,20);b.c('#5a6064',.55).t(0);rf(3.8,.1,20,2.2);b.wall(O(13.9),0,18);b.pop();
  for(const[x,z,w,d]of[[0,-14,12,32],[0,-16,50,12]]){b.c(RD,.85).t(4).prism(b.rect(x,z,w,d),0,7);for(const y of[1,2.6,4.6,6.4])b.c(WH,.7).t(0).prism(b.rect(x,z,w+.24,d+.24),y,y+.32);b.wall(b.rect(x,z,w,d),0,9);const lz=d>w;b.push(x,7,z,lz?PI/2:0);const L=lz?d:w,q=lz?w:d;b.c('#5a6064',.55).t(3,.45);for(const s of[1,-1])b.push(0,0,0,s>0?0:PI).quad([-L/2-.6,-.1,q/2+.8],[L/2+.6,-.1,q/2+.8],[L/2+.6,3.8,0],[-L/2-.6,3.8,0]).pop();b.c(RD,.85).t(4);for(const s of[1,-1])b.push(0,0,0,s*PI/2).tri([-q/2,0,L/2],[q/2,0,L/2],[0,3.6,L/2]).pop();b.pop()}for(let i=0;i<9;i++){if(Math.abs(i-4)<1.2)continue;b.c(WH,.65).t(0).box(-22+i*5.5,2.9,-9.95,1.9,3,.2);b.t(14,.9).box(-22+i*5.5,3.1,-9.9,1.5,2.6,.2)}b.done();
  // 永樂市場
  b=new LB(-2350,-820,PI/2);b.c('#c5a98c',.6).t(5,36+.34).prism(b.rect(0,-8,56,30),5,34);b.c('#8d8a82',.7).t(2,1.2).prism(b.rect(0,-8,55,29),0,5);b.c('#7a3f2c',.8).t(4);for(let i=0;i<=8;i++)b.box(-28+i*7,5,7.2,1.1,30.5,.9);b.c('#c5a98c',.6).t(2,1.2).prism(b.rect(0,-8,58,32),34,36.2,{bot:1});b.c(RD,.85).t(4).prism(b.rect(0,15,52,9),0,9);for(const y of[4.4,8.2])b.c(WH,.7).t(0).prism(b.rect(0,15,52.5,9.5),y,y+.5);for(let i=0;i<9;i++){const x=-22.4+i*5.6;b.c(WH,.7).t(0).box(x-2.8,0,19.6,.8,9.6,.5);if(i<9){b.t(14,.8).box(x,5.4,19.5,2.4,2.2,.12);b.c('#1a1512',.8).t(0).box(x,0,19.45,3.8,3.8,.14)}}b.c(RD,.85).t(4).box(0,9,19.2,13,3.4,.8);b.c(WH,.7).t(0);extr(b,[[-7,12.2],[7,12.2],[4.6,13.3],[0,14.6],[-4.6,13.3]].map(p=>p),.9);b.box(0,12,19.3,14,.5,1.2);b.text('yongle',0,10.6,19.65,9.4,0,.6);b.wall(b.rect(0,-1.5,56,43),0,34);b.done();
  // 國立臺灣博物館（面北）
  b=new LB(-1993,308,PI);const ST='#c6bda8';b.c('#a9a294',.75).t(2,1.2).prism(b.rect(0,3,80,30),0,.8);b.c(ST,.75).t(2,1.3).prism(b.rect(0,0,74,17),.8,13);b.c('#b3a993',.75).t(2,1).prism(b.rect(0,0,75,18),.8,3);b.c(ST,.7).t(2,1).prism(b.rect(0,0,76,19),12,13.6,{bot:1});for(let i=0;i<11;i++){const x=-34+i*6.8;if(Math.abs(x)<11)continue;for(const y of[4,8.4])for(const s of[0,PI])b.push(0,0,0,s).c('#ded6c4',.6).t(0).box(x,y-.3,8.6,2.1,3.7,.2).t(14,.7).box(x,y,8.72,1.5,3,.12).pop()}for(let i=0;i<=11;i++){const x=-37.4+i*6.8;b.c(ST,.7).t(2,1).box(x,3,8.7,.9,9,.5)}
  b.c('#d6cdb8',.6).t(0);for(let i=0;i<6;i++)b.lathe(-8.5+i*3.4,2.4,13.6,[[.85,0],[.85,.3],[.62,.5],[.52,9],[.8,9.4],[.8,9.7]],18);b.c(ST,.7).t(2,1).box(0,.8,12,21,1.6,8).box(0,12.1,12.2,21,1.7,7);b.push(0,0,12.2);b.push(0,0,2.9);extr(b,[[-10.9,13.8],[10.9,13.8],[0,18.2]],.8);b.pop();b.c('#6f7a72',.6).t(0);b.quad([-11,13.7,3.9],[0,18.3,3.9],[0,18.3,-9],[-11,13.7,-9]).quad([11,13.7,-9],[0,18.3,-9],[0,18.3,3.9],[11,13.7,3.9]);b.pop();b.steps(0,.0,18.2,20,2.4,4.6,9);b.text('museum',0,12.95,15.78,8,0,.2);b.c(ST,.7).t(2,1).prism(ngon(8,9.4,PI/8),13,18).lathe(0,18,0,[[7.6,0],[7.6,3.2],[8.1,3.3],[8.1,3.9]],32);b.c('#5f7a6e',.5).t(0).lathe(0,21.9,0,[[7.7,0],[7.3,2],[6.2,4.1],[4.4,5.8],[2.2,6.9],[1.1,7.1],[1.1,8.4],[.4,9],[0,10.4]],32,{smooth:1});b.wall(b.rect(0,3,80,30),0,20);b.zone(b.rect(0,20.5,22,6),0,3);b.done();
  // 臺大：總圖書館（面西）
  b=new LB(-392,1545,-1.1854);const BR='#9a6a4c';b.c('#a69c8a',.8).t(2,1.3).slab(0,4,120,62,.14);b.c(BR,.8).t(4).prism(b.rect(0,0,104,36),0,19);b.c('#c9b79c',.7).t(2,1);for(const y of[4.6,18.2])b.prism(b.rect(0,0,104.8,36.8),y,y+.9,{bot:1});for(let i=0;i<20;i++){const x=-49.4+i*5.2;if(Math.abs(x)<12)continue;b.c('#c9b79c',.7).t(0).box(x,6.2,18.1,2.9,11,.3);b.t(14,.8).box(x,6.6,18.22,2.2,10.2,.2);b.c('#1c1512',.8).t(0).box(x,.2,18.05,3.4,3.9,.2)}b.push(0,19,0);b.c('#7a4a35',.6);b.roof(0,.2,0,108,40,7,86,{col:'#7a4a35',rc:'#5f3828',cv:0,cu:0,tw:.34,th:.3,orn:0});b.pop();b.c(BR,.8).t(4).prism(b.rect(0,8,24,28),0,29);b.c('#c9b79c',.7).t(2,1).prism(b.rect(0,8,25,29),28.4,29.8,{bot:1}).prism(b.rect(0,8,24.6,28.6),19.6,20.4);for(const x of[-7.5,-2.5,2.5,7.5]){b.box(x,6.4,22.1,3.2,20.6,.4);b.t(14,1).box(x,6.8,22.3,2.3,19.6,.2);b.c('#c9b79c',.7).t(2,1)}b.push(0,29.8,8);b.roof(0,0,0,28,32,8,.5,{col:'#7a4a35',rc:'#5f3828',cv:0,cu:0,tw:.34,th:.3,orn:0});b.pop();b.text('library',0,5.5,22.4,17,0,.5);b.c('#c9b79c',.7).t(2,1).steps(0,0,26,30,.9,4,5);b.wall(b.rect(0,3,104,40),0,22);b.done();
  
  // 美術館：疊砌管狀量體
  b=new LB(-1436,-1905,0);b.push(0,0,0,0,.8);const WT='#e9ebe8';b.c('#a5a39c',.75).t(2,1.6).slab(0,0,128,88,.15);const tube=(x,y,z,w,h,d,ry)=>{b.push(x,y,z,ry);b.c(WT,.55).t(2,3.2).box(0,0,0,w,h,d);for(const s of[0,PI]){b.push(0,0,0,s);b.c('#5e7479',.1).t(1,3).box(0,.9,d/2+.02,w-1.8,h-1.8,.1);b.c(WT,.55).t(0).box(-w/2+.45,0,d/2+.6,.9,h,1.3).box(w/2-.45,0,d/2+.6,.9,h,1.3).box(0,h-.9,d/2+.6,w,.9,1.3).box(0,0,d/2+.6,w,.9,1.3);b.pop()}b.pop()};for(const x of[-24,0,24])tube(x,0,0,13,6.5,62,0);for(const z of[-20,0,20])tube(0,6.5,z,13,6.5,84,PI/2);for(const x of[-24,0,24])tube(x,13,-2,13,6.5,54,0);b.push(-57,0,30);b.c(WT,.5).t(0).box(0,0,0,13,2.4,.7);b.text('tfam',0,1.25,.37,12.4,0,.5);b.text('tfam',0,1.25,-.37,12.4,PI,.5);b.pop();b.wall(b.rect(0,0,84,62),0,20);b.done()}
// 臺大校門面向羅斯福路，斜向步道在椰林大道南緣收口
function lmNtu(){
  const x=-747,z=1689,dx=317,dz=-128.6,L=Math.hypot(dx,dz);
  const b=new LB(x,z,Math.atan2(-dx,-dz)),brick='#a0583c',stone='#e0d2b8';
  b.c('#b8ae9b').t(2,1.5).prism([[-6,14],[6,14],[6,-L],[-6,-L]],0,.05);
  b.zone(b.rect(0,(14-L)/2,12,L+14),0,1);
  b.zone(b.rect(0,16,38,25),3,9);
  for(const s of [-1,1]){
    for(let t=29;t<L-6;t+=11){
      const p=V3(s*8.6,0,-t).applyMatrix4(b.M);
      M.trees.push(Math.round(10*p.x),Math.round(10*p.z),1,94+Math.round(hash2(t,s)*10));
    }
    b.c('#b19f89').t(2).box(s*18,0,0,24,.48,2.8);
    b.wall(b.rect(s*18,0,24,2.8),0,3);
    b.c(brick).t(4).box(s*18,.48,0,23.5,1.35,1.25);
    b.c(stone).t(2).box(s*18,1.83,0,23.7,.21,1.5);
    for(const [u,h] of [[7.3,5.7],[18.5,3.9],[29,3.1]]){
      b.push(s*u,.48,0);
      b.c(brick).t(4).box(0,0,0,1.95,h-.5,2.1);
      b.c(stone).t(2).box(0,0,0,2.22,.56,2.38).box(0,h-.74,0,2.16,.26,2.32)
        .box(0,h-.48,0,2.55,.48,2.62,0,{s:.86});
      b.c('#354747',.3).t(8).box(0,h,0,.94,.17,.94).box(0,h+1.1,0,1,.32,1,0,{s:.34});
      b.c('#fff6d8').t(7,1.3).box(0,h+.17,0,.73,.93,.73);
      b.pop();
    }
    b.c(brick).t(4).box(s*12.9,1.98,0,9.25,1.92,1.36);
    b.c(stone).t(2).box(s*12.9,3.9,0,9.4,.24,1.66);
    b.text('ntu',s*12.9,2.95,.77,8.8);
    for(let i=0;i<18;i++)b.c('#344745',.5).t(0).box(s*(19.68+i*.48),2.04,0,.077,.92,.1);
    b.box(s*23.8,2.76,0,8.7,.12,.14);
    lmBed(b,s*20,3.3,19,2.2);
  }
  // 警衛室與紅瓦四坡屋頂
  b.push(-10.8,0,-6);
  b.c(brick).t(4).box(0,0,0,6,3.7,5.2);
  b.c('#54747a',.15).t(1,2.6).box(0,.94,0,6.12,2.35,5.32);
  b.c(stone).t(2).box(0,1.67,0,6.32,.14,5.48).box(0,3.55,0,6.66,.29,5.86,0,{bot:1});
  b.roof(0,3.84,0,7.7,6.8,1.85,2.8,{col:'#90422a',cu:0,cv:0,out:0,orn:0,ns:6,nt:2,th:.17,rh:.14});
  b.wall(b.rect(0,0,6.2,5.4),0,4);
  b.pop();
  b.done(600);
}

// 大安森林公園：西側入口、露天音樂台與扇形看台
function lmDaan(){
  const b=new LB(-485,798,-PI/2),stone='#c8c1ae',wood='#ac693e';
  // 西側留出一條穿過林帶的步道與舞台視線
  b.c('#cab99f').t(2,1.6).prism([[-4.5,115],[4.5,115],[4.5,46],[-4.5,46]],0,.055);
  b.zone(b.rect(0,104,19,56),0,10);
  b.zone(b.rect(17,114,17,16),3,9);
  b.push(17,0,106);
  b.c('#918b7d').t(2).box(0,0,0,18,.65,2.3);
  for(let i=-10;i<=10;i++){
    const h=4.3+Math.cos(i*.43)*.62;
    b.c(i%2?'#885435':'#a87543').t(0).box(i*.8,.65,0,.64,h,1.42);
  }
  b.c('#344b40').t(0).box(0,1.18,.8,14.3,2.92,.52);
  b.text('daan',0,2.64,1.14,13.7);
  b.wall(b.rect(0,0,18,2.3),0,5.5);
  lmBed(b,0,2.6,17,2.4);
  b.pop();
  // 三段拱殼向舞台前緣逐漸張開。外側為白色金屬板，內側為木質吸音板。
  b.c(stone).t(2).box(0,0,0,40,1.22,21);
  b.wall(b.rect(0,0,40,21),0,2);
  b.steps(0,0,12.1,22,1.22,3.2,7);
  b.wall(b.rect(0,12.1,22,3.2),0,1.22);
  b.c('#613b2b').t(0).box(0,1.22,-8.7,26,7.2,.92);
  for(let i=-19;i<=19;i++){
    const h=10.3-3.7*(i/19)**2;
    b.c(i%2?wood:'#c78750').t(0).box(i*.65,1.22,-8.1,.45,h,.5);
  }
  const arc=(j,t,r)=>Array.from({length:33},(_,i)=>{
    const a=i*PI/32,k=j+t;
    return [-(14+k*1.65+r)*Math.cos(a),1.2+(11+k*2.65+r)*Math.sin(a),-10+k*6.25+Math.sin(a)*k*1.45];
  });
  for(let j=0;j<3;j++){
    const back=arc(j,0,.42),front=arc(j,1,.92),inBack=arc(j,0,0),inFront=arc(j,1,.42);
    b.c('#eeeada',.5).t(8,1.4).grid([front,back]).grid([inFront,front]).grid([back,inBack]);
    b.c(['#9e603e','#b27648','#cf9258'][j]).t(2,.7).grid([inBack,inFront]);
    const rib=arc(j,1,.14);
    b.c('#444f50').t(8).tube(rib,.32,8);
    for(let i=2;i<32;i+=2)b.tube([inBack[i],rib[i]],.115,5);
    for(let i=6;i<=26;i+=4){
      const [x,y,z]=rib[i];
      b.c('#374344').t(0).box(x,y-.73,z,.68,.8,.72,0,{bot:1});
      b.c('#ffeabf').t(7,1.6).box(x,y-.78,z,.54,.1,.58,0,{bot:1});
    }
  }
  // 木座沿同心弧分成四區，各排與走道之間留缺口
  const seat=(r,a)=>[Math.sin(a)*r,Math.cos(a)*r];
  const fan=Array.from({length:41},(_,i)=>seat(46.5,i*.05-1));
  b.c('#bcab97').t(2,1.5).prism([...fan,[16,10],[-16,10]],0,.045);
  for(let i=-1;i<=1;i++){
    b.push(0,0,0,i*.48);
    b.c('#95857b').t(2).prism([[-1.9,46],[1.9,46],[.76,17],[-.76,17]],.045,.058);
    b.pop();
  }
  for(let section=-2;section<2;section++){
    const a=section*.48+.045;
    for(let row=0;row<7;row++){
      const r=19+row*3.5,h=.56+row*.14;
      const ring=(R,d)=>Array.from({length:7},(_,i)=>seat(R,a+.39*(d?1-i/6:i/6)));
      const P=ring(r+.42,0).concat(ring(r-.42,1));
      b.c('#8c918b').t(0).prism(P,0,h);
      b.c(wood).t(0).prism(P,h,h+.14);
      b.wall(P,0,h+.14);
    }
  }
  b.done(650);
}
// ── 松山機場：航廈、塔台、客機
function lmPlane(b,liv){b.c('#e9ecee',.28).t(0);b.pushM(new T.Matrix4().makeRotationX(PI/2));b.lathe(0,0,0,[[0,19],[.0,19]],24);b.lathe(0,0,0,[[.0,-20],[.35,-19.4],[.9,-15],[1.6,-10.5],[1.95,-7],[2,0],[2,12],[1.92,14.5],[1.6,16.8],[1.05,18.3],[.5,18.9],[0,19.1]],28,{smooth:1});b.pop();b.t(14,.35);for(const s of[-1,1])for(let z=-11;z<13;z+=.95)b.quad(...(s>0?[[1,0],[0,0],[0,1],[1,1]]:[[0,0],[1,0],[1,1],[0,1]]).map(([q,h])=>[s*1.985,.35+h*.42,z+q*.36]));b.quad([-1.0,.75,17.5],[1.0,.75,17.5],[.8,1.45,16.6],[-.8,1.45,16.6]);
  const wing=(s,y,z,L,c0,c1,sw,di,th)=>{const a=[[s*1.2,y,z+c0/2],[s*1.2,y,z-c0/2]],c=[[s*L,y+di,z+c0/2-sw],[s*L,y+di,z+c0/2-sw-c1]],u=(p,h)=>[p[0],p[1]+h,p[2]];const A=s>0?[a[0],c[0],c[1],a[1]]:[c[0],a[0],a[1],c[1]];b.hex(A,A.map((p,i)=>u(p,(Math.abs(p[0])<2?th:th*.35))))};b.c('#cfd4d7',.35).t(0);for(const s of[-1,1]){wing(s,-1.1,1.5,17,7.2,1.7,8.2,1.5,.7);wing(s,.6,-16.2,6.4,3.6,1.4,2.9,.5,.3);b.c('#e9ecee',.3);b.pushM(new T.Matrix4().makeRotationX(PI/2).setPosition(s*5.6,-1.9,3.2));b.lathe(0,0,0,[[.55,-2.4],[1.0,-1.2],[1.15,.6],[1.12,1.7],[.92,1.75],[.85,1.2],[0,1.1]],20,{smooth:1});b.pop();b.c('#cfd4d7',.35)}b.c(liv,.35);b.hex([[-.22,1.6,-12.6],[.22,1.6,-12.6],[.22,1.2,-18.8],[-.22,1.2,-18.8]],[[-.1,8,-17.2],[.1,8,-17.2],[.1,8,-19.8],[-.1,8,-19.8]]);b.c('#23282b',.6);for(const[x,z]of[[0,14.6],[-2.6,-1.2],[2.6,-1.2]]){b.box(x,-3.4,z,.22,2.2,.22);b.pushM(new T.Matrix4().makeRotationZ(PI/2).setPosition(x+.45,-3.2,z));b.cyl(0,0,0,.5,.5,.9,14);b.pop()}return b}
// ── 文湖線高架與列車（復興南北路分隔島）
function lmMrt(){const E=NAV.E.filter(e=>'D'===e.t&&/^復興[南北]路$/.test(e.n));if(!E.length)return;const q={},pts=[];for(const e of E){const n=Math.max(1,Math.round(e.L/4));for(let i=0;i<=n;i++){NAV.at(e,e.L*i/n,q);pts.push([q.x,q.z])}}pts.sort((a,b)=>a[1]-b[1]);
  const L=[];const Zn=-1660,Xn=27.6;for(let z=Zn;z<=905.0;z+=4){if(z<Zn+50){L.push([Xn,0,z]);continue}let x=0,w=0;for(const p of pts){const d=Math.abs(p[1]-z);if(d<22){const k=1-d/22;x+=p[0]*k;w+=k}}if(w)L.push([x/w,0,z])}const sm=t=>t*t*(3-2*t);for(const p of L)p[1]=10.6+6.9*sm(clamp(1.25-Math.abs(p[2]-36.4)/125,0,1));
  let S=0;for(let i=0;i<L.length;i++){const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[2]-a[2]);L[i][3]=-(b[2]-a[2])/l;L[i][4]=(b[0]-a[0])/l;if(i)S+=Math.hypot(L[i][0]-L[i-1][0],L[i][2]-L[i-1][2]);L[i][5]=S}LMK.mrt=L;
  const at=z=>{const f=clamp((z-L[0][2])/4,0,L.length-1.001),i=f|0,t=f-i,a=L[i],b=L[i+1];return a.map((v,k)=>lerp(v,b[k],t))};
  // 梁
  const CC='#b4b0a6';for(let k=0;k<L.length-1;k+=50){const P=L.slice(k,Math.min(L.length,k+51)),b=new LB(),c={cap:k===0||k+51>=L.length};b.c(CC,.85).t(0).sweep(P,[[-2.3,-2.1],[2.3,-2.1],[4.4,-.5],[4.4,0],[-4.4,0],[-4.4,-.5]],c);for(const s of[-1,1]){b.c('#bdb9af',.85).sweep(P,[[s*4.1,0],[s*4.45,0],[s*4.45,1.15],[s*4.1,1.15]],c);b.c('#8f8c84',.8);for(const o of[-.9,.9])b.sweep(P,[[s*2.05+o-.3,0],[s*2.05+o+.3,0],[s*2.05+o+.3,.28],[s*2.05+o-.3,.28]]);b.c('#5e6264',.5).sweep(P,[[s*4.0,.45],[s*4.09,.45],[s*4.09,.6],[s*4.0,.6]])}b.done()}
  // 中山國中站以北：跨過地下道引道、向東迴轉後鑽入地下（OSM 線形）
  {const R=[[155.6,-1606.4],[149.6,-1610.5],[130.6,-1624.5],[122.1,-1632],[113.6,-1639.5],[99.1,-1652],[86.6,-1663.5],[77.1,-1672.5],[68.6,-1680],[63.6,-1684.5],[57.6,-1688],[51.6,-1690.3],[46.6,-1691],[41.6,-1689.6],[37.1,-1687],[33.1,-1683],[30.6,-1678.5],[28.8,-1672],[27.8,-1665],[27.6,-1660]],D=[];for(let i=0;i<R.length-1;i++){const a=R[i],c=R[i+1],n=Math.max(1,Math.round(Math.hypot(c[0]-a[0],c[1]-a[1])/3));for(let k=0;k<n;k++)D.push([lerp(a[0],c[0],k/n),0,lerp(a[1],c[1],k/n)])}D.push([27.6,0,-1660]);for(let r=0;r<3;r++)for(let i=1;i<D.length-1;i++)for(const k of[0,2])D[i][k]=(D[i-1][k]+D[i][k]*2+D[i+1][k])/4;let s=0;D.forEach((p,i)=>{if(i)s+=Math.hypot(p[0]-D[i-1][0],p[2]-D[i-1][2]);p[5]=s});const h1=L[0][1];D.forEach((p,i)=>{const a=D[Math.max(0,i-1)],c=D[Math.min(D.length-1,i+1)],l=Math.hypot(c[0]-a[0],c[2]-a[2]);p[3]=-(c[2]-a[2])/l;p[4]=(c[0]-a[0])/l;p[1]=lerp(.4,h1,sm(clamp((p[5]-14)/(s-26),0,1)))});
    const b=new LB(),c={cap:1},hi=D.filter(p=>p[1]>2.7),k0=D.length-hi.length;b.c(CC,.85).t(0).sweep(hi,[[-2.3,-2.1],[2.3,-2.1],[4.4,-.5],[4.4,0],[-4.4,0],[-4.4,-.5]],c);const lo=D.slice(0,k0+1);b.c('#a7a49a',.85).t(2,1.4).sweep(lo,[[-4.45,-3.2],[4.45,-3.2],[4.45,0],[-4.45,0]],c);for(const s of[-1,1]){b.c('#bdb9af',.85).t(0).sweep(D,[[s*4.1,0],[s*4.45,0],[s*4.45,1.15],[s*4.1,1.15]],c);b.c('#8f8c84',.8);for(const o of[-.9,.9])b.sweep(D,[[s*2.05+o-.3,0],[s*2.05+o+.3,0],[s*2.05+o+.3,.28],[s*2.05+o-.3,.28]])}
    {const p=D[2],a=Math.atan2(D[0][0]-D[3][0],D[0][2]-D[3][2]);b.push(p[0],0,p[2],a);b.c('#a7a49a',.85).t(2,1.6).box(0,4.9,1.5,11,1.5,9).box(-5,0,1.5,1,4.9,9).box(5,0,1.5,1,4.9,9);b.c('#0b0d0e',.9).t(0).box(0,.4,4.6,9,4.5,.2);b.wall(b.rect(0,1.5,11,9),0,6.4);b.pop()}
    for(let i=0;i<D.length-1;i+=2){const a=D[i],d=D[Math.min(D.length-1,i+2)],w=4.7,y=Math.min(a[1],d[1]);OCC.put([[a[0]-a[3]*w,a[2]-a[4]*w],[d[0]-d[3]*w,d[2]-d[4]*w],[d[0]+d[3]*w,d[2]+d[4]*w],[a[0]+a[3]*w,a[2]+a[4]*w]],y<3?0:y-2.4,Math.max(a[1],d[1])+4.4,'r')}
    const E1=D[k0];if(k0>1){const g=[];for(let i=0;i<=k0;i++)g.push([D[i][0]+D[i][3]*4.5,D[i][2]+D[i][4]*4.5]);for(let i=k0;i>=0;i--)g.push([D[i][0]-D[i][3]*4.5,D[i][2]-D[i][4]*4.5]);for(let i=0;i<g.length;i++){const a=g[i],d=g[(i+1)%g.length],l=Math.hypot(d[0]-a[0],d[1]-a[1]);if(l>.05)WD.walls.add(a[0],a[1],d[0],d[1],{x:a[0],z:a[1],X:d[0],Z:d[1],nx:-(d[1]-a[1])/l,nz:(d[0]-a[0])/l,y0:-1,y1:3.6})}}
    const pier=(x,z,h,r)=>{b.push(x,0,z);b.c(CC,.85).t(0).lathe(0,.05,0,[[r,0],[r,h]],20);for(let i=0;i<4;i++)b.c(i%2?'#17181a':'#e0ab12',.6).cyl(0,.18+i*.32,0,r+.03,r+.03,.32,20,0);b.wall(ngon(8,r+.1),0,h);b.pop()};
    let last=-9;for(const p of D){if(p[1]<4.6||p[5]-last<20)continue;const z=p[2],x=p[0];if(x<37.6||NAV.nearest(x,z,0,e=>'ABCDEFT'.includes(e.t),12)?.d<6)continue;if(OCC.hit(OCC.circ(x,z,1.2),0,p[1]-2.3,'r'))continue;pier(x,z,p[1]-2.1,1.05);b.push(x,p[1]-3.5,z,Math.atan2(p[4],-p[3])+PI/2);b.c(CC,.85).t(0).box(0,0,0,4.6,1.4,2.1);b.pop();last=p[5]}
    // 地下道引道兩側的門架墩
    for(const z of[-1672,-1658,-1644]){const h=z<-1660?h1:L[0][1];const O=9.3;for(const o of[-O,O])pier(27.6+o,z,h-3.5,.7);b.c(CC,.85).t(0).box(27.6,h-3.5,z,O*2+1.6,1.4,1.7)}b.done()}
  // 墩柱：避開路口，間距 ≤ 28 m
  const b=new LB();let last=-1e9;const ps=[];for(const e of [...E].sort((a,b)=>{NAV.at(a,0,q);const u=q.z;NAV.at(b,0,q);return u-q.z})){NAV.at(e,0,q);const z0=q.z;NAV.at(e,e.L,q);const z1=q.z,f=z1>z0,lo=Math.min(z0,z1)+(f?e.ta:e.tb)+6.5,hi=Math.max(z0,z1)-(f?e.tb:e.ta)-6.5;for(let z=lo;z<=hi;z+=1)if(z-last>=24||(z===lo&&z-last>=16)){const p=at(z);if(z>L.at(-1)[2]-3||!medPad(p[0],p[2],1.35)||OCC.hit(OCC.circ(p[0],p[2],1.2),0,p[1]-2.2,'r'))continue;ps.push(z);last=z}}for(let i=0;i<L.length-1;i+=2){const a=L[i],c=L[Math.min(L.length-1,i+2)],w=4.7;OCC.put([[a[0]-a[3]*w,a[2]-a[4]*w],[c[0]-c[3]*w,c[2]-c[4]*w],[c[0]+c[3]*w,c[2]+c[4]*w],[a[0]+a[3]*w,a[2]+a[4]*w]],Math.min(a[1],c[1])-2.4,Math.max(a[1],c[1])+4.4,'r')}
  for(const z of ps){const p=at(z);b.push(p[0],0,p[2],Math.atan2(p[4],-p[3])+PI/2);const h=p[1]-2.1;b.c(CC,.85).t(0).lathe(0,.1,0,[[1.05,0],[1.05,h-2.4]],20);b.hex([[-1.05,h-2.4,.95],[1.05,h-2.4,.95],[1.05,h-2.4,-.95],[-1.05,h-2.4,-.95]],[[-2.5,h,1.15],[2.5,h,1.15],[2.5,h,-1.15],[-2.5,h,-1.15]]);for(let i=0;i<4;i++){b.c(i%2?'#17181a':'#e0ab12',.6).cyl(0,.18+i*.32,0,1.08,1.08,.32,20,0)}b.wall(ngon(8,1.15),0,h);b.pop()}b.done();
  // 車站（復興南北路段：大安、忠孝復興超高轉乘站、南京復興、中山國中）
  nhEnsureTex();
  const ST=[['br_daan',742.6,0],['br_zxfx',336.7,1],['br_njfx',-572.5,0],['br_zsgz',-1305.9,0]];
  for(const[k,z,hub]of ST){
    const p=at(z),y=p[1],ry=Math.atan2(at(z+20)[0]-at(z-20)[0],at(z+20)[2]-at(z-20)[2]),LL=hub?62:58;
    OCC.put(OCC.rect(p[0],p[2],ry,-11.8,11.8,-LL/2-2,LL/2+2),y-6,y+(hub?13:10.5),'r');
    const st=new LB(p[0],p[2],ry,y);
    mrtBrStation(st,k,{LL,hub,modern:0,sail:0,stCol:hub?'#cfd4d7':'#bfb9ae',conBot:-5.5});
    st.done(1100);
  }
  // 列車：4 節文湖線自動駕駛列車，兩向各兩列
  const g=mrtBrTrain(),NT=4,NC=4,im=new T.InstancedMesh(g,lkMat(),NT*NC);im.frustumCulled=false;im.castShadow=im.receiveShadow=true;GL.scene.add(im);const LEN=L.at(-1)[5],zs=z=>at(z)[5],SS=ST.map(q=>zs(q[1])).sort((a,b)=>a-b);
  const TR=Array.from({length:NT},(_,i)=>({s:lerp(SS[0],SS.at(-1),(i+.5)/NT),d:i%2?1:-1,v:0,w:0}));const _m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(0,0,0,'YXZ'),one=V3(1,1,1);const ps2=(s,o)=>{const S0=clamp(s,0,LEN-.1);let i=clamp(S0/LEN*(L.length-1)|0,0,L.length-2);while(i>0&&L[i][5]>S0)i--;while(i<L.length-2&&L[i+1][5]<S0)i++;const a=L[i],b=L[i+1],t=(S0-a[5])/(b[5]-a[5]);const v=a.map((q,k)=>lerp(q,b[k],t));return[v[0]+v[3]*o,v[1]+.28,v[2]+v[4]*o,Math.atan2(b[0]-a[0],b[2]-a[2]),-Math.atan2(b[1]-a[1],b[5]-a[5])]};
  LMK.st.push(dt=>{TR.forEach((t,k)=>{if(t.w>0){t.w-=dt}else{let nx=null;for(const s of SS)if((s-t.s)*t.d>1.5&&(nx===null||Math.abs(s-t.s)<Math.abs(nx-t.s)))nx=s;if(nx===null){t.d*=-1;t.w=6;return}const ds=Math.abs(nx-t.s),vm=Math.min(17,Math.sqrt(2*1.05*Math.max(0,ds-.4))+.5);t.v+=clamp(vm-t.v,-1.6*dt,1.1*dt);t.s+=t.v*t.d*dt;if(ds<1.6&&t.v<1.2){t.s=nx-t.d*0;t.v=0;t.w=9}}for(let j=0;j<NC;j++){const p=ps2(t.s+(j-1.5)*13.9,t.d*2.05);_q.setFromEuler(_e.set(p[4],p[3],0));_m.compose(V3(p[0],p[1],p[2]),_q,one);im.setMatrixAt(k*NC+j,_m)}});im.instanceMatrix.needsUpdate=true});
  // 分隔島樹木、雙臂燈讓位
  const dist=(x,z)=>{if(z<L[0][2]-6||z>L.at(-1)[2]+6)return 1e9;const p=at(z);return Math.abs((x-p[0])*p[3]+(z-p[2])*p[4])};LMK.near=dist;let side=1;for(let i=0;i<M.lamps.length;i+=4)if(M.lamps[i+3]===0){const x=M.lamps[i]/10,z=M.lamps[i+1]/10;if(dist(x,z)<4){const p=at(z);side=-side;const o=side*13.1;M.lamps[i]=Math.round((x+p[3]*o)*10);M.lamps[i+1]=Math.round((z+p[4]*o)*10);M.lamps[i+2]=Math.round(Math.atan2(-p[4]*side,-p[3]*side)*1000);M.lamps[i+3]=1}}}
// ── 文湖線共用列車（修正車窗齊平側牆，加流線前窗、藍棕雙色帶、車頂空調與頭尾燈）
function mrtBrTrain(){
  const c=new LB(),sec=[[-1.25,.55],[1.25,.55],[1.28,2.4],[1.14,3.32],[.82,3.62],[-.82,3.62],[-1.14,3.32],[-1.28,2.4]],PZ=[[0,0,-6.78,-1,0],[0,0,6.78,-1,0]];
  c.c('#eaecef',.28).t(8,1.2).sweep(PZ,sec,{cap:1});
  c.c('#24282c',.72).t(0).box(0,.20,0,2.14,.38,12.5);
  // 車頂空調機組與車端黑色連結風擋
  c.c('#cfd4d7',.42).t(8).box(0,3.60,-2.6,1.5,.24,3.2).box(0,3.60,2.6,1.5,.24,3.2);
  c.c('#1b1f23',.82).t(0).box(0,.68,-6.82,1.9,2.55,.16).box(0,.68,6.82,1.9,2.55,.16);
  for(const s of[-1,1]){
    // 經典北捷藍帶＋文湖棕橘細帶
    c.c('#1b5ca6',.32).t(0).box(s*1.285,1.12,0,.035,.26,13.45);
    c.c('#b86d2a',.36).box(s*1.285,.98,0,.035,.10,13.45);
    // 齊平連續深色車窗帶（嚴格落在 y=1.48..2.32 垂直側牆內，不再穿出車頂！）
    c.c('#161d23',.09).t(14,1.35);
    for(const wz of[-4.9,-1.65,1.65,4.9])c.box(s*1.282,1.48,wz,.035,.84,2.35);
    // 2 組銀灰對開滑門框線
    c.c('#cfd4d8',.32).t(8);
    for(const dz of[-3.25,3.25])c.box(s*1.284,.66,dz,.03,1.72,1.38);
    c.c('#161d23',.09).t(14,1.25);
    for(const dz of[-3.25,3.25])c.box(s*1.289,1.50,dz,.03,.78,1.02);
  }
  // 車頭尾全景擋風窗、橘色 LED 目的地顯示器、暖白頭燈與紅尾燈
  for(const s of[-1,1]){
    c.c('#14191e',.09).t(14,.9).box(0,1.55,s*6.79,2.08,1.12,.05);
    c.c('#ffaa28').t(7,1.4).box(0,2.78,s*6.80,1.25,.20,.04);
    c.c('#fff4d8').t(7,2.2).box(-.74,1.08,s*6.81,.28,.18,.04).box(.74,1.08,s*6.81,.28,.18,.04);
    c.c('#ff3224').t(7,1.8).box(-1.0,1.08,s*6.81,.14,.16,.04).box(1.0,1.08,s*6.81,.14,.16,.04);
  }
  return c.g.build();
}
// ── 文湖線共用精緻高架車站（4 種實地建築語彙：忠孝復興轉乘大站、木柵／復興初代圓拱站、內湖現代流線玻璃站、大湖公園白帆展翼地標站）
function mrtBrStation(b,k,o={}){
  const{LL=56,hub=0,modern=0,sail=0,stCol='#c2bdb3',conBot=-5.4}=o;
  const conTop=-1.95,conH=conTop-conBot,conL=LL-8;
  // 1. 船腹倒角懸空穿堂層（倒梯形斜收底部＋立面石材／金屬板＋鋁框連續帶狀窗＋底部結構橫梁與嵌燈）
  const pC=b.rect(0,0,19.4,conL),pBot=b.rect(0,0,15.6,conL-4);
  b.c('#8d8980',.78).t(2,1.2).prism(pBot,conBot,conBot+1.1,{top:pC,bot:1,cap:0});
  b.c(stCol,.62).t(modern||sail||hub?8:2,modern||sail?1.1:1.4).prism(pC,conBot+1.1,conTop,{});
  b.c('#7e7a72',.55).t(0).prism(b.rect(0,0,19.9,conL+.6),conTop-.28,conTop+.02,{bot:1});
  // 穿堂層底部結構橫梁與嵌入式暖白底燈
  b.c('#9e9a90',.72).t(0);
  for(let i=0;i<7;i++){const bz=lerp(-conL/2+3,conL/2-3,i/6);b.box(0,conBot-.06,bz,15.2,.18,.48)}
  b.c('#fff0d2').t(7,1.25);for(const lx of[-4.2,4.2])b.box(lx,conBot-.04,0,.26,.06,conL-10);
  // 穿堂層連續鋁框採光帶狀窗＋細密垂直鋁柱分割＋兩端斜切收口
  const winY=conBot+1.25,winH=Math.max(1.3,conH-1.75);
  b.c('#35505c',.09).t(1,2.0).box(0,winY,0,19.56,winH,conL-6);
  b.c('#d6dad9',.38).t(8);
  const ncw=Math.max(6,Math.round((conL-6)/4.2));
  for(let i=0;i<=ncw;i++){const wz=lerp(-(conL-6)/2,(conL-6)/2,i/ncw);for(const s of[-1,1])b.box(s*9.78,winY,wz,.16,winH+.08,.18)}
  for(const s of[-1,1])b.box(s*9.78,winY-.06,0,.22,.10,conL-5.6).box(s*9.78,winY+winH,0,.22,.10,conL-5.6);
  // 忠孝復興轉乘站：下掛雙層通透玻璃轉乘量體強化大站氣勢
  if(hub){
    b.c('#4a6e7c',.08).t(1,1.8).box(0,conBot+.5,0,20.1,conH-.6,conL-14);
    b.c('#e2e6e8',.34).t(8);
    for(let i=0;i<=8;i++){const wz=lerp(-(conL-14)/2,(conL-14)/2,i/8);for(const s of[-1,1])b.box(s*10.08,conBot+.4,wz,.22,conH-.4,.22)}
  }
  // 2. 側式雙月台、全高式透明玻璃月台門（文湖線特色！）、候車椅、懸吊 PIDS 與電扶梯口
  for(const s of[-1,1]){
    // 月台石材地板＋深灰走道帶＋黃色警示線
    b.c('#b8b4aa',.78).t(2,1.2).box(s*7.25,-.12,0,5.6,1.18,LL);
    b.c('#8d8b86',.72).t(2,.9).box(s*7.4,1.06,0,3.2,.025,LL-2);
    b.c('#dfb418',.55).t(0).box(s*4.76,1.07,0,.32,.025,LL-.6);
    // 全高式透明玻璃安全月台門（不鏽鋼直框＋玻璃門扇＋文湖棕頂條＋指示燈）
    b.c('#cfd4d6',.32).t(8).box(s*4.98,1.06,0,.14,.14,LL-4).box(s*4.98,3.62,0,.18,.34,LL-4);
    b.c('#8a5828',.42).t(0).box(s*4.98,3.72,0,.22,.14,LL-4);
    b.c('#6a8b96',.09).t(1,1.3).box(s*4.98,1.20,0,.06,2.42,LL-5);
    b.c('#cfd4d6',.32).t(8);
    for(let i=0;i<=12;i++){const pz=lerp(-LL/2+2.5,LL/2-2.5,i/12);b.box(s*4.98,1.15,pz,.14,2.55,.22)}
    b.c('#72ff9a').t(7,1.4);for(let i=0;i<4;i++)b.box(s*4.98,3.96,-19.5+i*13,.08,.07,.35);
    // 月台候車長椅＋下通穿堂層之電扶梯玻璃護欄口
    for(const bz of[-20,0,20]){
      b.c('#464a4e',.45).t(8).box(s*8.2,1.08,bz,.72,.40,3.0);
      b.c('#8c6648',.62).t(0).box(s*8.2,1.48,bz,.82,.07,3.15);
    }
    for(const ez of[-11,11]){
      b.c('#161b1e',.9).t(0).box(s*7.6,1.07,ez,1.9,.05,6.2);
      b.c('#688a96',.1).t(1,1.2).box(s*6.62,1.08,ez,.07,.98,6.2);
      b.c('#d4d8da',.32).t(8).box(s*6.62,2.06,ez,.10,.07,6.4);
    }
    // 懸吊式雙面 PIDS 到站螢幕＋站名小燈箱
    for(const pz of[-14,14]){
      b.c('#24292e',.45).t(8).box(s*6.8,4.35,pz,2.2,.60,.20);
      for(const d of[0,PI])nhText(b,'pids_br',s*6.8,4.65,pz+(d?-.11:.11),2.05,d,1.35,.50);
    }
    // 外牆立面：下段金屬腰板＋文湖棕色寬識別帶＋通透玻璃防風牆＋立體水平百葉＋結構立柱
    if(!sail){
      const panelCol=modern||hub?'#dfe4e6':'#ccd0ce';
      b.c(panelCol,.38).t(8,1.1).box(s*10.12,-1.85,0,.32,3.95,LL);
      b.c('#855427',.42).t(0).box(s*10.30,1.15,0,.12,.76,LL+.2);
      b.c('#5c391a',.48).box(s*10.32,1.08,0,.14,.08,LL+.25).box(s*10.32,1.90,0,.14,.08,LL+.25);
      // 上段玻璃幕牆與立體水平金屬百葉遮陽鰭
      b.c('#4f7380',.08).t(1,1.6).box(s*10.12,2.10,0,.14,hub?3.8:2.8,LL-2);
      b.c('#d8dcde',.34).t(8);
      for(const ly of[2.75,3.55,4.35])b.box(s*10.28,ly,0,.22,.08,LL-3);
      for(let i=0;i<9;i++){
        const Z=-LL/2+2.5+i*(LL-5)/8;
        b.box(s*10.0,1.05,Z,.36,hub?6.0:5.5,.36);
        b.box(s*6.15,1.05,Z,.26,hub?6.2:5.7,.26);
        if(modern||hub)b.tube([[s*10.0,4.8,Z],[s*11.4,6.4,Z]],.11,6);
      }
      // 外部醒目大型雙語站名燈箱（月台層正中＋兩側，穿堂層兩側）
      b.c('#23282d',.42).t(8).box(s*10.36,3.10,0,.18,1.18,8.8);
      nhText(b,k,s*10.48,3.69,0,8.6,s*PI/2,1.3,1.10);
      for(const sz of[-15,15]){
        b.c('#23282d',.42).t(8).box(s*9.88,conBot+2.45,sz,.18,.98,7.4);
        nhText(b,k,s*10.00,conBot+2.94,sz,7.2,s*PI/2,1.25,.90);
      }
    }
  }
  // 3. 屋頂造型（大湖公園白帆展翼 vs 內湖現代海鷗微翼 vs 復興／木柵圓拱空間桁架天窗）
  if(sail){
    // BR20 大湖公園站：世界知名白帆／海鷗展翼挑高玻璃鋼構站
    const N=20,NZ=16,Z=LL/2+4.5;
    // 雙曲展翼帆頂函數：中央宏偉高拱（高達 15.6 m），兩端優雅前伸展翼收束
    const wing=(t,z)=>{
      const u=t*2-1,au=Math.abs(u),arch=Math.sin(t*PI);
      const zn=z/Z,swell=Math.cos(zn*PI*.5),flare=Math.pow(Math.abs(zn),2.1);
      const hw=lerp(14.0,11.8,flare*.65);
      const y=6.3+6.2*arch*(.52+.48*swell)+3.1*Math.pow(1-au,1.8)*swell+flare*2.6*(1-.4*au);
      return[u*hw,y];
    };
    for(let j=0;j<NZ;j++){
      const z0=lerp(-Z,Z,j/NZ),z1=lerp(-Z,Z,(j+1)/NZ);
      for(let i=0;i<N;i++){
        const a0=wing(i/N,z0),c0=wing((i+1)/N,z0),a1=wing(i/N,z1),c1=wing((i+1)/N,z1);
        const sky=i>=8&&i<=11;
        b.c(sky?'#6c9eb0':'#f0f4f5',sky?.07:.30).t(sky?1:8,sky?1.4:1.1).quad([a0[0],a0[1],z0],[c0[0],c0[1],z0],[c1[0],c1[1],z1],[a1[0],a1[1],z1]);
        b.c('#dde4e6',.52).t(8,.9).quad([c0[0],c0[1]-.30,z0],[a0[0],a0[1]-.30,z0],[a1[0],a1[1]-.30,z1],[c1[0],c1[1]-.30,z1]);
      }
    }
    // 9 道外露白色流線鋼管主拱肋＋5 條縱向白色鋼管檩條＋兩側斜傾透明玻璃帷幕與 V 形斜交鋼柱（Diagrid）
    b.c('#e6ecee',.30).t(8);
    for(let j=0;j<=8;j++){
      const z=lerp(-Z+2.2,Z-2.2,j/8),rib=[];
      for(let i=0;i<=N;i++){const q=wing(i/N,z);rib.push([q[0]*1.008,q[1]+.20,z])}
      b.tube(rib,.24,8);
      // 兩側 V 形斜交鋼柱從月台外緣斜展支撐帆翼屋簷
      if(Math.abs(z)<=LL/2+1){
        for(const s of[-1,1]){
          const ePt=wing(s>0?.94:.06,z),mPt=wing(s>0?.80:.20,z);
          b.tube([[s*9.9,1.05,z],[ePt[0],ePt[1]-.1,z]],.22,8);
          b.tube([[s*9.9,1.05,z],[mPt[0],mPt[1]-.15,z]],.16,8);
        }
      }
    }
    for(const t of[.12,.30,.50,.70,.88]){
      const pur=[];for(let j=0;j<=NZ;j++){const z=lerp(-Z,Z,j/NZ),q=wing(t,z);pur.push([q[0],q[1]+.22,z])}
      b.tube(pur,.14,6);
    }
    // 大片通透斜傾藍灰玻璃帷幕立面（由月台外緣一路斜伸至帆翼檐口）＋鋁框橫檔＋文湖棕腰帶與大招牌
    for(const s of[-1,1]){
      const gz=LL/2+1;
      for(let j=0;j<10;j++){
        const z0=lerp(-gz,gz,j/10),z1=lerp(-gz,gz,(j+1)/10);
        const t0=wing(s>0?.94:.06,z0),t1=wing(s>0?.94:.06,z1);
        b.c('#5c8a9a',.07).t(1,1.8).quad(s>0?[s*10.0,1.05,z1]:[s*10.0,1.05,z0],s>0?[s*10.0,1.05,z0]:[s*10.0,1.05,z1],s>0?[t0[0],t0[1]-.15,z0]:[t1[0],t1[1]-.15,z1],s>0?[t1[0],t1[1]-.15,z1]:[t0[0],t0[1]-.15,z0]);
        // 斜交交叉鋼撐（Diagrid）
        b.c('#e6ecee',.32).t(8).tube([[s*10.0,1.05,z0],[t1[0],t1[1]-.15,z1]],.10,6).tube([[s*10.0,1.05,z1],[t0[0],t0[1]-.15,z0]],.10,6);
      }
      b.c('#e4eaec',.38).t(8,1.1).box(s*10.05,-1.85,0,.32,2.95,LL);
      b.c('#855427',.42).t(0).box(s*10.24,.58,0,.14,.56,LL+.2);
      // 招牌箱裝在斜玻璃下方的垂直立面與穿堂帶上，確保 100% 清晰不被斜玻璃遮擋
      b.c('#23282d',.42).t(8).box(s*10.30,-.42,0,.20,1.24,9.8);
      nhText(b,k,s*10.42,.20,0,9.6,s*PI/2,1.35,1.16);
      nhText(b,k,s*9.96,conBot+2.95,0,8.2,s*PI/2,1.3,.98);
    }
    // 大湖公園站夜間璀璨建築光帶（暖白洗牆＋冰藍帆脊光帶）
    b.c('#fff2d4').t(7,2.4);for(const s of[-1,1])b.box(s*7.4,7.2,0,.28,.12,LL-4);
    b.c('#bce8ff').t(7,2.2);
    const rGlow=[];for(let j=0;j<=12;j++){const z=lerp(-Z+4,Z-4,j/12),q=wing(.5,z);rGlow.push([0,q[1]-.35,z])}
    b.tube(rGlow,.18,6);
  }else{
    // 復興南北路／木柵／內湖標準站：外露白色空間桁架圓拱大屋頂＋中央藍灰玻璃採光天窗＋端牆拱框＋夜間槽燈
    const N=16,Z=LL/2+2.4,hw=modern?12.2:11.6,rh=hub?4.1:modern?3.3:2.85,baseY=hub?6.8:6.55;
    const f=t=>{
      const u=t*2-1;
      if(modern){
        // 內湖線現代海鷗微展翼流線拱頂（兩側輕巧上揚挑檐＋中央隆起天窗拱）
        const a=Math.sin(t*PI),tip=Math.pow(Math.abs(u),3.2)*.55;
        return[u*hw,baseY+rh*a+tip];
      }
      return[u*hw,baseY+rh*Math.sin(t*PI)];
    };
    for(let i=0;i<N;i++){
      const a=f(i/N),c=f((i+1)/N),sky=i>=6&&i<=9;
      b.c(sky?'#6b92a0':(modern||hub?'#e2e6e7':'#ced2d0'),sky?.08:.34).t(sky?1:8,sky?1.3:1.0).quad([a[0],a[1],Z],[c[0],c[1],Z],[c[0],c[1],-Z],[a[0],a[1],-Z]);
      b.c('#eaedea',.55).t(0).quad([c[0],c[1]-.26,Z],[a[0],a[1]-.26,Z],[a[0],a[1]-.26,-Z],[c[0],c[1]-.26,-Z]);
      for(const s of[1,-1])b.c('#cfd4d6',.4).t(8).quad(...(s>0?[a,c,c,a]:[c,a,a,c]).map((v,j)=>[v[0],v[1]-(j<2?.26:0),s*Z]));
    }
    // 外露白色管狀空間拱肋＋底部鋼拉桿＋中央天窗收邊框
    b.c('#eef2f2',.32).t(8);
    const nr=Math.round(LL/7.2);
    for(let j=0;j<=nr;j++){
      const z=lerp(-Z+1.2,Z-1.2,j/nr),R=[];
      for(let i=0;i<=N;i++){const q=f(i/N);R.push([q[0]*1.01,q[1]+.20,z])}
      b.tube(R,.16,8);
      // 內側水平鋼拉桿與中央豎桿
      if(j>0&&j<nr)b.tube([[-9.6,baseY+.35,z],[9.6,baseY+.35,z]],.07,6).tube([[0,baseY+.35,z],[0,baseY+rh-.3,z]],.07,6);
    }
    // 兩端弧形山牆玻璃遮雨楣與封檐邊梁
    for(const s of[-1,1])b.c('#dce0e2',.35).t(8).box(s*hw,baseY-.18,0,.22,.34,Z*2+.2);
    // 夜間暖白洗頂槽燈＋天窗柔和光帶
    b.c('#fff4dc').t(7,2.3);for(const s of[-1,1])b.box(s*7.2,baseY+.15,0,.26,.10,LL-6);
    if(hub){b.c('#d4eeff').t(7,1.6).box(0,baseY+rh-.35,0,.32,.12,LL-8)}
  }
}
// ── 臺北捷運全線雙語看板、站號徽章、PIDS 與內湖商圈圖集（2048×1280，4×10 格）
const NHTX={R:{},g:null};
function nhEnsureTex(){if(!NHTX.g)nhInitTex();return TX.nhT}
function nhInitTex(){
  // 站點資料：[key, 中文, 英文, 類型/主色, 次色/副標色, 站號1, 站號2, 轉乘色2, 出口號]
  const BR='#8b572a',BR2='#b8824c',RD='#c62d28',RD2='#e36862',BL='#0070bd',GR='#008659';
  const mrtItems=[
    ['nh_jiannan','劍南路','Jiannan Rd.',BR,BR2,'BR15'],
    ['nh_xihu','西湖','Xihu',BR,BR2,'BR16'],
    ['nh_gangqian','港墘','Gangqian',BR,BR2,'BR17'],
    ['nh_wende','文德','Wende',BR,BR2,'BR18'],
    ['nh_neihu','內湖','Neihu',BR,BR2,'BR19'],
    ['nh_dahu','大湖公園','Dahu Park',BR,BR2,'BR20'],
    ['nh_huzhou','葫洲','Huzhou',BR,BR2,'BR21'],
    ['br_daan','大安','Daan',BR,BR2,'BR09','R05',RD],
    ['br_zxfx','忠孝復興','Zhongxiao Fuxing',BR,BR2,'BR10','BL15',BL],
    ['br_njfx','南京復興','Nanjing Fuxing',BR,BR2,'BR11','G16',GR],
    ['br_zsgz','中山國中','Zhongshan Jr. High',BR,BR2,'BR12'],
    ['nh_kj','科技大樓','Technology Bldg.',BR,BR2,'BR08'],
    ['nh_lzl','六張犁','Liuzhangli',BR,BR2,'BR07'],
    ['nh_lg','麟光','Linguang',BR,BR2,'BR06'],
    ['rd_yuan','圓山','Yuanshan',RD,RD2,'R14'],
    ['rd_jian','劍潭','Jiantan',RD,RD2,'R15'],
    ['rd_shil','士林','Shilin',RD,RD2,'R16'],
    ['rd_zhi','芝山','Zhishan',RD,RD2,'R17'],
    ['rd_ming','明德','Mingde',RD,RD2,'R18'],
    ['rd_ship','石牌','Shipai',RD,RD2,'R19'],
    ['rd_qili','唭哩岸','Qilian',RD,RD2,'R20'],
    ['rd_qiyan','奇岩','Qiyan',RD,RD2,'R21'],
    ['rd_beit','北投','Beitou',RD,RD2,'R22'],
    ['rd_fux','復興崗','Fuxinggang',RD,RD2,'R23'],
    ['ex_101','台北101/世貿','Taipei 101 / WTC',RD,RD2,'R03',null,null,'4'],
    ['ex_cityhall','市政府','Taipei City Hall',BL,'#4da6e8','BL18',null,null,'2'],
    ['ex_xiangshan','象山','Xiangshan',RD,RD2,'R02',null,null,'2'],
  ];
  const otherItems=[
    ['nh_tech','內湖科技園區','NEIHU TECHNOLOGY PARK','#162836','#eef8fc','#3ec6d8'],
    ['nh_bihu','碧湖公園','BIHU PARK','#224b39','#fff0cc','#c8a962'],
    ['nh_dahupk','大湖公園','DAHU PARK','#224b39','#fff0cc','#c8a962'],
    ['nh_costco','COSTCO 好市多','WHOLESALE','#f4f5f6','#d31e24','#005daa'],
    ['nh_ikea','IKEA 宜家家居','NEIHU','#0051ba','#ffda1a','#ffda1a'],
    ['nh_carrefour','家樂福 Carrefour','內湖量販廣場','#f4f6f8','#004e9e','#e31837'],
    ['nh_citylink','CITYLINK 內湖店','NEIHU STATION','#262320','#ebd197','#c8a45c'],
    ['nh_media','內科媒體總部','BROADCAST CENTER','#152236','#ffffff','#49b6ff'],
  ];
  const W=2048,H=1280,CW=512,CH=128,COLS=4,cv=mkC(W,H),g=cv.getContext('2d');
  g.fillStyle='#24282c';g.fillRect(0,0,W,H);g.textBaseline='middle';
  NHTX.R={};NHTX.g=new GB({position:3,normal:3,aU:3});
  let idx=0;
  const reg=(k,ar=4)=>{const c=idx%COLS,r=idx/COLS|0,x=c*CW,y=r*CH;NHTX.R[k]=[(x+4)/W,(y+4)/H,(x+CW-4)/W,(y+CH-4)/H,ar];idx++;return[x,y]};
  // 1. 臺北捷運高解析站名招牌（含圓角站號徽章、轉乘雙徽章、出口黃牌）
  for(const[k,zh,en,col,ac,c1,c2,col2,ex]of mrtItems){
    const[x,y]=reg(k,4);
    g.fillStyle='#1f2429';g.fillRect(x+2,y+2,CW-4,CH-4);
    g.fillStyle=col;g.fillRect(x+2,y+CH-14,CW-4,12);
    g.fillStyle=ac;g.fillRect(x+2,y+2,CW-4,6);
    g.strokeStyle='rgba(255,255,255,0.18)';g.lineWidth=3;g.strokeRect(x+6,y+6,CW-12,CH-12);
    // 左側車站編號徽章
    let tx0=x+22;
    const badge=(code,bg,bx)=>{
      g.fillStyle=bg;g.fillRect(bx,y+22,74,72);
      g.strokeStyle='#ffffff';g.lineWidth=4;g.strokeRect(bx+2,y+24,70,68);
      g.fillStyle='#ffffff';g.textAlign='center';g.font=`800 26px ${F_B}`;
      g.fillText(code,bx+37,y+58);
    };
    badge(c1,col,tx0);tx0+=86;
    if(c2){badge(c2,col2,tx0);tx0+=86}
    // 右側出口黃色大標示（地下站用）
    let tx1=x+CW-20;
    if(ex){
      g.fillStyle='#f2c41a';g.fillRect(x+CW-102,y+18,86,84);
      g.fillStyle='#191c20';g.textAlign='center';g.font=`900 58px ${F_B}`;
      g.fillText(ex,x+CW-59,y+64);
      tx1=x+CW-114;
    }
    const cx=(tx0+tx1)/2,maxW=tx1-tx0-12;
    g.textAlign='center';g.fillStyle='#ffffff';
    let f=50;g.font=`800 ${f}px ${F_B}`;
    while(g.measureText(zh).width>maxW&&f>24){f-=2;g.font=`800 ${f}px ${F_B}`}
    g.fillText(zh,cx,y+48);
    g.fillStyle='#d8e0e6';let fe=22;g.font=`700 ${fe}px ${F_B}`;
    while(g.measureText(en).width>maxW&&fe>14){fe-=1;g.font=`700 ${fe}px ${F_B}`}
    g.fillText(en,cx,y+90);
  }
  // 2. 臺北捷運標誌（入口立柱與大廳用）
  {
    const[x,y]=reg('mrt_logo',1.15);
    g.fillStyle='#163a70';g.fillRect(x+2,y+2,CW-4,CH-4);
    g.fillStyle='#1ea57a';g.fillRect(x+2,y+CH-16,CW-4,14);
    g.strokeStyle='#ffffff';g.lineWidth=6;g.strokeRect(x+14,y+12,CW-28,CH-34);
    g.fillStyle='#36c2f0';g.fillRect(x+44,y+28,74,26);
    g.fillStyle='#2ad192';g.fillRect(x+70,y+58,74,26);
    g.fillStyle='#ffffff';g.textAlign='center';g.font=`900 44px ${F_B}`;
    g.fillText('台北捷運',x+318,y+48);
    g.font=`700 22px ${F_B}`;g.fillStyle='#cde6ff';
    g.fillText('METRO TAIPEI',x+318,y+86);
  }
  // 3. 列車到站資訊顯示器（PIDS：淡水信義線／文湖線）
  for(const[k,t1,m1,t2,m2,lc]of[
    ['pids_rd','往 淡水  Tamsui','2分','往 象山  Xiangshan','4分',RD],
    ['pids_br','往 南港展覽館','1分','往 動物園  Taipei Zoo','3分',BR],
  ]){
    const[x,y]=reg(k,4);
    g.fillStyle='#101418';g.fillRect(x+2,y+2,CW-4,CH-4);
    g.fillStyle=lc;g.fillRect(x+2,y+2,16,CH-4);
    g.strokeStyle='#3a424a';g.lineWidth=4;g.strokeRect(x+4,y+4,CW-8,CH-8);
    g.fillStyle='#242c33';g.fillRect(x+26,y+63,CW-42,2);
    g.textAlign='left';g.font=`800 32px ${F_B}`;
    g.fillStyle='#72f296';g.fillText(t1,x+34,y+36);
    g.fillStyle='#ffbe42';g.fillText(t2,x+34,y+94);
    g.textAlign='right';g.font=`900 34px ${F_B}`;
    g.fillStyle='#ffda58';g.fillText(m1,x+CW-24,y+36);
    g.fillStyle='#ffda58';g.fillText(m2,x+CW-24,y+94);
  }
  // 4. 內湖商圈與公園雙語看板（維持原有外觀）
  for(const[k,t,sub,bg,fg,ac]of otherItems){
    const[x,y]=reg(k,4);
    g.fillStyle=bg;g.fillRect(x+2,y+2,CW-4,CH-4);
    if(ac){g.fillStyle=ac;g.fillRect(x+2,y+CH-14,CW-4,10);g.strokeStyle=ac;g.lineWidth=4;g.strokeRect(x+6,y+6,CW-12,CH-12)}
    g.textAlign='center';g.fillStyle=fg;let f=52;g.font=`800 ${f}px ${F_B}`;
    while(g.measureText(t).width>CW-44&&f>22){f-=2;g.font=`800 ${f}px ${F_B}`}
    g.fillText(t,x+CW/2,y+CH*(sub?.42:.5));
    if(sub){g.font=`700 22px ${F_B}`;g.fillStyle=k==='nh_costco'?'#005daa':k==='nh_carrefour'?'#e31837':fg;g.fillText(sub,x+CW/2,y+CH*.78)}
  }
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=GL.aniso;tex.needsUpdate=true;TX.nhT=tex;return tex;
}
function nhText(b,k,x,y,z,w,ry=0,em=0,h){
  const q=NHTX.R[k];if(!q||!NHTX.g)return;
  const H=h||w/q[4];b.push(x,y,z,ry);
  const e=b.M.elements,P=[[-w/2,-H/2],[w/2,-H/2],[w/2,H/2],[-w/2,H/2]].map(([a,c])=>[e[0]*a+e[4]*c+e[12],e[1]*a+e[5]*c+e[13],e[2]*a+e[6]*c+e[14]]);
  const n=[e[8],e[9],e[10]],U=[[q[0],1-q[3]],[q[2],1-q[3]],[q[2],1-q[1]],[q[0],1-q[1]]];
  NHTX.g.quad(...P.map((p,i)=>NHTX.g.v({position:p,normal:n,aU:[...U[i],em]})));
  b.pop();
}
// ── 內湖文湖線高架捷運（劍南路→西湖→港墘→文德→內湖→大湖公園→葫洲）與列車
const NHA={sts:[
    ['nh_jiannan',520.5,-2790.7,0],
    ['nh_xihu',1150.6,-2635.2,0],
    ['nh_gangqian',1616.2,-2521.1,0],
    ['nh_wende',2219.2,-2384.3,0],
    ['nh_neihu',2721.7,-2641.1,0],
    ['nh_dahu',3167.1,-2638.1,1],
    ['nh_huzhou',3575.6,-1987,0],
],raw:[[238.0, -2618.0], [239.0, -2630.0], [240.0, -2641.9], [241.2, -2653.8], [242.7, -2665.7], [244.7, -2677.4], [247.4, -2689.0], [250.6, -2700.5], [254.4, -2711.8], [258.6, -2723.0], [263.3, -2734.0], [268.4, -2744.8], [273.9, -2755.4], [279.8, -2765.8], [286.1, -2775.9], [292.9, -2785.6], [300.4, -2794.9], [308.4, -2803.6], [317.0, -2811.7], [326.1, -2819.1], [335.8, -2825.5], [346.2, -2830.7], [357.1, -2834.7], [368.4, -2837.3], [380.0, -2838.6], [391.7, -2838.7], [403.4, -2837.7], [415.2, -2836.1], [427.0, -2834.2], [438.8, -2832.1], [450.6, -2830.0], [462.5, -2827.9], [474.3, -2825.8], [486.1, -2823.7], [497.9, -2821.6], [509.7, -2819.5], [521.5, -2817.4], [533.3, -2815.3], [545.1, -2813.2], [557.0, -2811.1], [568.8, -2809.0], [580.6, -2806.9], [592.4, -2804.8], [604.2, -2802.7], [616.0, -2800.6], [627.8, -2798.5], [639.7, -2796.4], [651.5, -2794.3], [663.3, -2792.1], [675.1, -2790.0], [686.9, -2787.7], [698.6, -2785.2], [710.3, -2782.5], [721.9, -2779.4], [733.4, -2776.1], [744.8, -2772.5], [756.2, -2768.8], [767.6, -2765.0], [779.0, -2761.2], [790.3, -2757.3], [801.7, -2753.4], [813.0, -2749.5], [824.4, -2745.6], [835.7, -2741.8], [847.1, -2737.9], [858.5, -2734.0], [869.8, -2730.1], [881.2, -2726.3], [892.5, -2722.4], [903.9, -2718.5], [915.3, -2714.7], [926.6, -2710.8], [938.0, -2706.9], [949.3, -2703.0], [960.7, -2699.1], [972.0, -2695.3], [983.4, -2691.4], [994.8, -2687.6], [1006.2, -2683.9], [1017.6, -2680.3], [1029.2, -2677.1], [1040.8, -2674.1], [1052.5, -2671.5], [1064.2, -2669.2], [1076.1, -2667.3], [1087.9, -2665.6], [1099.8, -2664.2], [1111.8, -2662.8], [1123.7, -2661.6], [1135.6, -2660.4], [1147.6, -2659.2], [1159.5, -2658.0], [1171.5, -2656.8], [1183.4, -2655.6], [1195.3, -2654.4], [1207.3, -2653.2], [1219.2, -2652.0], [1231.1, -2650.6], [1243.0, -2649.1], [1254.9, -2647.4], [1266.7, -2645.4], [1278.4, -2643.0], [1290.1, -2640.4], [1301.8, -2637.4], [1313.3, -2634.3], [1324.9, -2631.0], [1336.4, -2627.7], [1347.9, -2624.4], [1359.5, -2621.0], [1371.0, -2617.7], [1382.5, -2614.3], [1394.0, -2611.0], [1405.5, -2607.6], [1417.1, -2604.3], [1428.6, -2600.9], [1440.1, -2597.6], [1451.6, -2594.2], [1463.2, -2590.9], [1474.7, -2587.5], [1486.2, -2584.2], [1497.7, -2580.8], [1509.3, -2577.5], [1520.8, -2574.2], [1532.3, -2570.8], [1543.8, -2567.4], [1555.4, -2564.1], [1566.9, -2560.7], [1578.4, -2557.3], [1589.8, -2553.7], [1601.2, -2550.1], [1612.6, -2546.1], [1623.8, -2541.9], [1634.9, -2537.4], [1645.9, -2532.6], [1656.8, -2527.6], [1667.6, -2522.5], [1678.5, -2517.4], [1689.3, -2512.2], [1700.1, -2507.0], [1710.9, -2501.8], [1721.7, -2496.6], [1732.6, -2491.4], [1743.4, -2486.2], [1754.3, -2481.2], [1765.2, -2476.2], [1776.2, -2471.4], [1787.3, -2466.9], [1798.5, -2462.6], [1809.8, -2458.7], [1821.2, -2455.1], [1832.8, -2452.0], [1844.4, -2449.2], [1856.2, -2446.9], [1868.0, -2444.9], [1879.8, -2443.3], [1891.5, -2441.9], [1903.1, -2440.1], [1914.5, -2437.7], [1925.6, -2434.3], [1936.5, -2430.1], [1947.3, -2425.4], [1958.2, -2420.9], [1969.4, -2417.1], [1980.9, -2414.2], [1992.6, -2412.0], [2004.4, -2410.3], [2016.3, -2408.8], [2028.2, -2407.3], [2040.1, -2405.9], [2052.0, -2404.5], [2064.0, -2403.1], [2075.9, -2401.7], [2087.8, -2400.3], [2099.7, -2398.9], [2111.6, -2397.5], [2123.5, -2396.1], [2135.5, -2394.6], [2147.4, -2393.2], [2159.3, -2391.8], [2171.2, -2390.4], [2183.1, -2389.0], [2195.0, -2387.6], [2207.0, -2386.2], [2218.9, -2384.7], [2230.8, -2383.3], [2242.7, -2381.9], [2254.6, -2380.5], [2266.5, -2379.1], [2278.5, -2377.7], [2290.4, -2376.4], [2302.3, -2375.1], [2314.3, -2373.9], [2326.2, -2372.9], [2338.2, -2372.1], [2350.2, -2371.5], [2362.1, -2371.1], [2374.1, -2371.0], [2386.1, -2371.0], [2398.1, -2371.2], [2410.1, -2371.6], [2422.1, -2372.2], [2434.1, -2372.9], [2446.0, -2373.9], [2458.0, -2375.0], [2469.9, -2376.2], [2481.8, -2377.3], [2493.5, -2378.7], [2504.8, -2380.5], [2515.1, -2383.3], [2523.7, -2387.9], [2530.3, -2394.7], [2535.3, -2403.5], [2539.6, -2413.6], [2544.0, -2424.3], [2549.0, -2434.9], [2554.9, -2445.2], [2561.5, -2455.1], [2568.7, -2464.5], [2576.5, -2473.6], [2584.6, -2482.4], [2592.9, -2491.0], [2601.5, -2499.4], [2610.1, -2507.7], [2618.9, -2516.0], [2627.6, -2524.2], [2636.4, -2532.4], [2645.2, -2540.6], [2653.9, -2548.8], [2662.7, -2556.9], [2671.5, -2565.1], [2680.4, -2573.1], [2689.4, -2581.0], [2698.6, -2588.8], [2707.9, -2596.3], [2717.4, -2603.6], [2727.2, -2610.5], [2737.2, -2617.1], [2747.4, -2623.3], [2757.9, -2629.1], [2768.6, -2634.6], [2779.4, -2639.7], [2790.4, -2644.5], [2801.5, -2648.9], [2812.8, -2652.8], [2824.2, -2656.3], [2835.8, -2659.3], [2847.5, -2661.9], [2859.2, -2664.1], [2871.1, -2665.8], [2883.0, -2667.2], [2894.9, -2668.1], [2906.9, -2668.7], [2918.9, -2668.9], [2930.9, -2668.8], [2942.9, -2668.5], [2954.8, -2668.0], [2966.8, -2667.3], [2978.8, -2666.7], [2990.8, -2665.9], [3002.8, -2665.2], [3014.7, -2664.5], [3026.7, -2663.7], [3038.7, -2662.9], [3050.6, -2662.0], [3062.6, -2660.9], [3074.5, -2659.5], [3086.4, -2657.9], [3098.2, -2655.8], [3109.9, -2653.4], [3121.5, -2650.6], [3133.1, -2647.4], [3144.5, -2643.8], [3155.8, -2639.8], [3167.0, -2635.6], [3178.1, -2631.0], [3189.1, -2626.2], [3200.0, -2621.2], [3210.9, -2616.2], [3221.7, -2611.1], [3232.6, -2606.0], [3243.5, -2600.9], [3254.3, -2595.8], [3265.2, -2590.7], [3276.1, -2585.6], [3286.9, -2580.5], [3297.8, -2575.4], [3308.6, -2570.3], [3319.5, -2565.2], [3330.3, -2560.1], [3341.2, -2555.0], [3352.0, -2549.8], [3362.9, -2544.6], [3373.6, -2539.3], [3384.3, -2533.8], [3394.7, -2528.0], [3404.9, -2521.8], [3414.8, -2515.0], [3424.3, -2507.8], [3433.4, -2500.1], [3442.2, -2492.0], [3450.5, -2483.4], [3458.5, -2474.5], [3466.1, -2465.3], [3473.3, -2455.7], [3480.1, -2445.8], [3486.3, -2435.7], [3492.1, -2425.2], [3497.5, -2414.5], [3502.4, -2403.6], [3507.0, -2392.5], [3511.3, -2381.4], [3515.5, -2370.1], [3519.7, -2358.9], [3523.7, -2347.6], [3527.7, -2336.3], [3531.5, -2324.9], [3535.1, -2313.4], [3538.3, -2301.9], [3541.2, -2290.3], [3543.8, -2278.6], [3545.9, -2266.8], [3547.8, -2255.0], [3549.3, -2243.1], [3550.7, -2231.2], [3551.9, -2219.2], [3552.8, -2207.3], [3553.3, -2195.3], [3553.4, -2183.4], [3552.7, -2171.5], [3551.3, -2159.7], [3549.0, -2148.0], [3545.8, -2136.6], [3541.7, -2125.4], [3536.9, -2114.6], [3531.3, -2104.0], [3525.2, -2093.8], [3518.6, -2083.8], [3511.8, -2073.9], [3505.1, -2064.3], [3499.0, -2054.8], [3494.4, -2045.6], [3492.5, -2037.2], [3494.3, -2029.6], [3499.7, -2023.0], [3507.9, -2017.0], [3517.7, -2011.3], [3528.1, -2005.8], [3538.7, -2000.3], [3549.3, -1994.7], [3559.9, -1989.2], [3570.6, -1983.5], [3581.2, -1977.9], [3591.8, -1972.3], [3602.4, -1966.7], [3613.0, -1961.1], [3623.6, -1955.4], [3634.2, -1949.8], [3644.7, -1944.2], [3655.3, -1938.4], [3665.8, -1932.6], [3676.1, -1926.6], [3686.3, -1920.3], [3696.3, -1913.7], [3706.1, -1906.8], [3715.7, -1899.6], [3725.1, -1892.2], [3734.4, -1884.6], [3743.5, -1876.8], [3752.6, -1868.9], [3761.6, -1861.0], [3770.6, -1853.1], [3779.5, -1845.1], [3788.3, -1836.9], [3796.9, -1828.5], [3805.1, -1819.9], [3813.1, -1810.9], [3820.6, -1801.6], [3827.8, -1792.1], [3834.6, -1782.2], [3840.9, -1772.1], [3846.8, -1761.7], [3852.2, -1751.0], [3857.1, -1740.1], [3861.8, -1729.1]],y:[[0,.4],[14,.4],[215,11.2]],p0:1,st:"#d4d9dc",modern:1,nt:6,cam:c=>c.x<65.5||c.z>-1049.1};
const NHB={sts:[["nh_kj", -76.1, 985.0, 0], ["nh_lzl", 504.6, 1241.2, 0], ["nh_lg", 649.1, 1407.1, 0]],raw:[[-73.4, 905.0], [-73.8, 917.0], [-74.2, 929.0], [-74.6, 941.0], [-75.0, 953.0], [-75.4, 965.0], [-75.8, 977.0], [-76.2, 989.0], [-76.6, 1000.9], [-77.1, 1012.9], [-77.5, 1024.9], [-77.8, 1036.9], [-78.1, 1048.8], [-78.1, 1060.4], [-77.3, 1071.4], [-74.9, 1080.8], [-70.2, 1088.1], [-62.9, 1093.0], [-53.3, 1095.9], [-42.4, 1097.5], [-30.7, 1098.6], [-18.9, 1099.5], [-6.9, 1100.4], [5.1, 1101.3], [17.0, 1102.1], [29.0, 1103.0], [41.0, 1103.9], [52.9, 1104.8], [64.9, 1105.7], [76.9, 1106.5], [88.8, 1107.4], [100.8, 1108.3], [112.8, 1109.2], [124.7, 1110.1], [136.7, 1110.9], [148.7, 1111.8], [160.6, 1112.7], [172.6, 1113.6], [184.6, 1114.4], [196.5, 1115.3], [208.5, 1116.2], [220.5, 1117.1], [232.4, 1118.0], [244.4, 1118.9], [256.4, 1119.8], [268.3, 1121.0], [280.2, 1122.4], [292.1, 1124.1], [303.9, 1126.1], [315.7, 1128.4], [327.4, 1131.0], [339.0, 1134.2], [350.4, 1137.8], [361.8, 1141.6], [372.9, 1146.2], [383.7, 1151.2], [394.6, 1156.3], [405.4, 1161.6], [415.9, 1167.3], [426.2, 1173.5], [436.1, 1180.2], [445.9, 1187.2], [455.5, 1194.4], [464.7, 1202.1], [473.7, 1210.0], [482.5, 1218.2], [490.9, 1226.7], [499.2, 1235.4], [507.3, 1244.2], [515.3, 1253.2], [523.2, 1262.2], [531.0, 1271.3], [538.9, 1280.4], [546.8, 1289.4], [554.6, 1298.5], [562.5, 1307.5], [570.4, 1316.6], [578.3, 1325.6], [586.2, 1334.7], [594.0, 1343.7], [601.9, 1352.8], [609.8, 1361.8], [617.7, 1370.9], [625.5, 1379.9], [633.4, 1389.0], [641.3, 1398.0], [649.1, 1407.1], [656.8, 1416.3], [664.4, 1425.6], [671.7, 1435.1], [678.5, 1444.9], [684.8, 1455.0], [690.3, 1465.5], [694.9, 1476.3], [698.7, 1487.6], [701.7, 1499.1], [703.8, 1510.7], [705.3, 1522.6], [706.2, 1534.5], [706.6, 1546.4], [706.4, 1558.4], [705.8, 1570.3], [704.6, 1582.2], [703.0, 1594.0], [701.0, 1605.8], [698.5, 1617.5], [695.7, 1629.2], [692.9, 1640.8]],y:[[0,10.6],[70,11.2]],p1:1,st:"#c2bdb3",modern:0,nt:3,cam:c=>c.x<-900||c.x>1700||c.z<100||c.z>2600};
function lmNeihuMrt(){nhLine(NHA)}
function lmMuzhaMrt(){nhLine(NHB)}
function nhLine(C_){
  const RAW=C_.raw;
  // 轉角圓順（比照道路 r=16）
  const rnd=[RAW[0]];
  for(let i=1;i<RAW.length-1;i++){
    const a=RAW[i-1],b=RAW[i],c=RAW[i+1],la=Math.hypot(a[0]-b[0],a[1]-b[1]),lc=Math.hypot(c[0]-b[0],c[1]-b[1]),d=Math.min(18,la*.46,lc*.46);
    const s=[b[0]+(a[0]-b[0])*d/la,b[1]+(a[1]-b[1])*d/la],e=[b[0]+(c[0]-b[0])*d/lc,b[1]+(c[1]-b[1])*d/lc],n=Math.max(2,Math.round(d/5));
    for(let k=0;k<=n;k++){const t=k/n;rnd.push([(1-t)**2*s[0]+2*t*(1-t)*b[0]+t*t*e[0],(1-t)**2*s[1]+2*t*(1-t)*b[1]+t*t*e[1]])}
  }
  rnd.push(RAW.at(-1));
  // 等距 4m 取樣
  const L=[];let S=0;
  for(let i=0;i<rnd.length-1;i++){
    const a=rnd[i],c=rnd[i+1],dl=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.max(1,Math.round(dl/4));
    for(let k=0;k<n;k++){const t=k/n,x=lerp(a[0],c[0],t),z=lerp(a[1],c[1],t);if(L.length)S+=Math.hypot(x-L.at(-1)[0],z-L.at(-1)[2]);L.push([x,11.2,z,0,0,S])}
  }
  {const p=rnd.at(-1);S+=Math.hypot(p[0]-L.at(-1)[0],p[1]-L.at(-1)[2]);L.push([p[0],11.2,p[1],0,0,S])}
  for(let i=0;i<L.length;i++){
    const a=L[Math.max(0,i-1)],c=L[Math.min(L.length-1,i+1)],l=Math.hypot(c[0]-a[0],c[2]-a[2])||1;
    L[i][3]=-(c[2]-a[2])/l;L[i][4]=(c[0]-a[0])/l;
  }
  if(C_.p1){const i=L.findIndex((p,k)=>k>L.length*.6&&[-6,-3,0,3,6].some(o=>GND.terr(p[0]+p[3]*o,p[2]+p[4]*o)>10.2));if(i>0)L.length=Math.min(L.length,i+3)}      // 山坡蓋過軌面處設洞門
  const LEN=L.at(-1)[5];
  {const sm=t=>t*t*(3-2*t);for(const p of L){const Y=C_.y;let i=0;while(i<Y.length-2&&Y[i+1][0]<p[5])i++;const a=Y[i],c=Y[i+1];p[1]=lerp(a[1],c[1],sm(clamp((p[5]-a[0])/(c[0]-a[0]),0,1)))}}
  const atS=s=>{
    const S0=clamp(s,0,LEN-.01);let lo=0,hi=L.length-1;
    while(hi-lo>1){const m=(lo+hi)>>1;L[m][5]<=S0?lo=m:hi=m}
    const a=L[lo],c=L[hi],t=(S0-a[5])/((c[5]-a[5])||1);
    return a.map((v,k)=>lerp(v,c[k],t));
  };
  const nearS=(x,z)=>{let bi=0,bd=1e9;for(let i=0;i<L.length;i++){const d=Math.hypot(L[i][0]-x,L[i][2]-z);if(d<bd){bd=d;bi=i}}return L[bi][5]};
  // 1. 高架箱梁、隔音胸牆與導軌（每 50 段分塊）
  const CC='#b4b0a6';
  const kL=C_.p0?L.findIndex(p=>p[1]>2.7):0;
  for(let k=kL;k<L.length-1;k+=50){
    const P=L.slice(k,Math.min(L.length,k+51)),b=new LB(),cap={cap:k===kL||k+51>=L.length};
    b.c(CC,.85).t(0).sweep(P,[[-2.3,-2.1],[2.3,-2.1],[4.4,-.5],[4.4,0],[-4.4,0],[-4.4,-.5]],cap);
    for(const s of[-1,1]){
      b.c('#bdb9af',.85).t(0).sweep(P,[[s*4.1,0],[s*4.45,0],[s*4.45,1.15],[s*4.1,1.15]],cap);
      b.c('#8f8c84',.8);for(const o of[-.9,.9])b.sweep(P,[[s*2.05+o-.3,0],[s*2.05+o+.3,0],[s*2.05+o+.3,.28],[s*2.05+o-.3,.28]]);
      b.c('#7d5327',.5).sweep(P,[[s*4.42,.42],[s*4.50,.42],[s*4.50,.68],[s*4.42,.68]]);
    }
    b.done();
  }
  // 出土段：實體引道、洞口、圍牆
  if(C_.p0){const D=L.slice(0,kL+1),b=new LB(),c={cap:1};b.c('#a7a49a',.85).t(2,1.4).sweep(D,[[-4.45,-3.2],[4.45,-3.2],[4.45,0],[-4.45,0]],c);
    for(const s of[-1,1]){b.c('#bdb9af',.85).t(0).sweep(D,[[s*4.1,0],[s*4.45,0],[s*4.45,1.15],[s*4.1,1.15]],c);b.c('#8f8c84',.8);for(const o of[-.9,.9])b.sweep(D,[[s*2.05+o-.3,0],[s*2.05+o+.3,0],[s*2.05+o+.3,.28],[s*2.05+o-.3,.28]])}
    const p=D[2],a=Math.atan2(D[0][0]-D[3][0],D[0][2]-D[3][2]);b.push(p[0],0,p[2],a);b.c('#a7a49a',.85).t(2,1.6).box(0,4.9,1.5,11,1.5,9).box(-5,0,1.5,1,4.9,9).box(5,0,1.5,1,4.9,9);b.c('#0b0d0e',.9).t(0).box(0,.4,4.6,9,4.5,.2);b.wall(b.rect(0,1.5,11,9),0,6.4);b.pop();b.done();
    OCC.put(OCC.rect(p[0]+Math.sin(a)*1.5,p[2]+Math.cos(a)*1.5,a,-5.6,5.6,-4.6,4.6),-1,6.5,'r');
    const g=[];for(const p of D)g.push([p[0]+p[3]*4.5,p[2]+p[4]*4.5]);for(const p of [...D].reverse())g.push([p[0]-p[3]*4.5,p[2]-p[4]*4.5]);for(let i=0;i<g.length;i++){const a=g[i],d=g[(i+1)%g.length],l=Math.hypot(d[0]-a[0],d[1]-a[1]);if(l>.05)WD.walls.add(a[0],a[1],d[0],d[1],{x:a[0],z:a[1],X:d[0],Z:d[1],nx:-(d[1]-a[1])/l,nz:(d[0]-a[0])/l,y0:-1,y1:3.6})}}
  // 山壁洞門
  if(C_.p1){const p=L[L.length-3],e=L.at(-1),a=Math.atan2(e[0]-p[0],e[2]-p[2]),y=p[1],b=new LB(p[0],p[2],a,y);b.c('#a7a49a',.88).t(2,1.6).box(0,5,0,14,2.6,1.6).box(-5.8,-5,0,2.4,10,1.6).box(5.8,-5,0,2.4,10,1.6).box(0,-5,0,9.2,2.8,1.6);b.c('#8d8a82',.9).t(0).box(0,7.6,-.1,14.6,.4,2);b.c('#0b0d0e',.95).box(0,-2.2,1.0,9.2,7.2,.2);b.done();OCC.put(OCC.rect(p[0],p[2],a,-7.4,7.4,-1.3,1.3),y-5,y+8.1,'r')}
  // 登錄空中淨空 OCC（讓行道樹、路燈、招牌自動讓位）
  for(let i=0;i<L.length-1;i+=2){
    const a=L[i],c=L[Math.min(L.length-1,i+2)],w=4.7,y=Math.min(a[1],c[1]);
    OCC.put([[a[0]-a[3]*w,a[2]-a[4]*w],[c[0]-c[3]*w,c[2]-c[4]*w],[c[0]+c[3]*w,c[2]+c[4]*w],[a[0]+a[3]*w,a[2]+a[4]*w]],y<3?0:y-2.4,Math.max(a[1],c[1])+4.4,'r');
  }
  // 2. 橋墩：分隔島處立單柱帽梁墩，無分隔島處改立跨街門架墩（絕不落入行車道）
  {const b=new LB();let last=-99;
    const drawPier=(x,z,h,r,ry)=>{
      b.push(x,0,z,ry);b.c(CC,.85).t(0).lathe(0,.08,0,[[r,0],[r,h-2.3]],18);
      if(r>.95)b.hex([[-r,h-2.3,.92],[r,h-2.3,.92],[r,h-2.3,-.92],[-r,h-2.3,-.92]],[[-2.5,h,1.15],[2.5,h,1.15],[2.5,h,-1.15],[-2.5,h,-1.15]]);
      for(let i=0;i<4;i++)b.c(i%2?'#17181a':'#e0ab12',.6).cyl(0,.18+i*.32,0,r+.03,r+.03,.32,18,0);
      b.wall(ngon(8,r+.12),0,h);b.pop();
    };
    // 柱位離附近每一條車道都要有淨距（分隔島內除外）；車站範圍的門架柱移到站體外側
    const near_=[],laneHit=(x,z,q)=>{NAV.sh.near(x,z,30,near_);return near_.some(g=>{if(!'ABCDEF'.includes(g.e.t)||Math.abs(g.y)>1.5)return false;const dx=x-g.x,dz=z-g.z,t=dx*g.tx+dz*g.tz;if(t<-q||t>g.l+q)return false;const d=Math.abs(dz*g.tx-dx*g.tz);return d<g.e.w+q&&d>g.e.m-q})};
    const stS=C_.sts.map(q=>[q[1],q[2],q[3]?34:29]).map(([x,z,l])=>[nearS(x,z),l]);
    for(let s=18;s<LEN-16;s+=4){
      if(s-last<25)continue;
      const p=atS(s);if(p[1]<4.6||C_.p1&&GND.terr(p[0],p[2])>p[1]-3.2)continue;const h=p[1]-2.1,ry=Math.atan2(p[4],-p[3])+PI/2,inSt=stS.some(q=>Math.abs(s-q[0])<q[1]);
      if(medPad(p[0],p[2],1.25)&&!laneHit(p[0],p[2],1.1)&&!OCC.hit(OCC.circ(p[0],p[2],1.2),0,h-.5,'r')){
        drawPier(p[0],p[2],inSt?p[1]-5.45:h,1.02,ry);last=s;
      }else if(p[1]>9.5&&s-last>=30){
        // 嘗試跨街門架墩（柱位落在道路外側人行道，完全閃開車道）
        const o=inSt?11.7:9.8,ax=p[0]-p[3]*o,az=p[2]-p[4]*o,bx=p[0]+p[3]*o,bz=p[2]+p[4]*o;
        const nA=NAV.nearest(ax,az,0,e=>'ABCDEF'.includes(e.t),12),nB=NAV.nearest(bx,bz,0,e=>'ABCDEF'.includes(e.t),12);
        const okA=!laneHit(ax,az,1.0)&&(!nA||nA.d>nA.e.w+.6)&&!OCC.hit(OCC.circ(ax,az,1.0),0,h,'brp');
        const okB=!laneHit(bx,bz,1.0)&&(!nB||nB.d>nB.e.w+.6)&&!OCC.hit(OCC.circ(bx,bz,1.0),0,h,'brp');
        if(okA&&okB){
          drawPier(ax,az,h-1.2,.72,ry);drawPier(bx,bz,h-1.2,.72,ry);
          b.push(p[0],h-1.4,p[2],ry);b.c(CC,.85).t(0);if(inSt)for(const sd of[-1,1])b.box(sd*10.95,-2.0,0,1.9,1.2,1.4);else b.box(0,0,0,o*2+1.8,1.4,1.7);b.pop();
          last=s;
        }
      }
    }
    b.done();
  }
  // 3. 文湖線內湖／木柵高架車站（含大湖公園站標誌性白帆展翼玻璃鋼構頂）
  nhEnsureTex();
  const STS=C_.sts;
  const SS=[];
  for(const[k,tx,tz,sail]of STS){
    const s0=nearS(tx,tz);SS.push(s0);
    const p=atS(s0),pa=atS(s0-18),pb=atS(s0+18),y=p[1],ry=Math.atan2(pb[0]-pa[0],pb[2]-pa[2]);
    const LL=sail?68:56,b=new LB(p[0],p[2],ry,y);
    OCC.put(OCC.rect(p[0],p[2],ry,-12.2,12.2,-LL/2-2,LL/2+2),y-6,y+(sail?16.5:10.5),'r');
    mrtBrStation(b,k,{LL,hub:0,modern:!!C_.modern,sail:!!sail,stCol:C_.st,conBot:-5.4});
    b.done(1100);
  }
  SS.sort((a,b)=>a-b);
  // 4. 內湖／木柵段文湖線動態列車（4 節編組往返行駛）
  const tg=mrtBrTrain(),NT=C_.nt,NC=4,im=new T.InstancedMesh(tg,lkMat(),NT*NC);
  im.frustumCulled=false;im.castShadow=im.receiveShadow=true;GL.scene.add(im);
  const TR=Array.from({length:NT},(_,i)=>({s:lerp(SS[0],SS.at(-1),(i+.5)/NT),d:i%2?1:-1,v:0,w:0}));
  const _m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(0,0,0,'YXZ'),one=V3(1,1,1);
  const ps2=(s,o)=>{
    const p=atS(s),p1=atS(s+3),dx=p1[0]-p[0],dz=p1[2]-p[2],dy=p1[1]-p[1],dl=Math.hypot(dx,dz)||1;
    return[p[0]+p[3]*o,p[1]+.28,p[2]+p[4]*o,Math.atan2(dx,dz),-Math.atan2(dy,dl)];
  };
  LMK.st.push((dt,cam)=>{
    if(cam&&C_.cam(cam))return;
    TR.forEach((t,k)=>{
      if(t.w>0){t.w-=dt}else{
        let nx=null;for(const s of SS)if((s-t.s)*t.d>1.5&&(nx===null||Math.abs(s-t.s)<Math.abs(nx-t.s)))nx=s;
        if(nx===null){t.d*=-1;t.w=5;return}
        const ds=Math.abs(nx-t.s),vm=Math.min(18,Math.sqrt(2*1.1*Math.max(0,ds-.4))+.5);
        t.v+=clamp(vm-t.v,-1.6*dt,1.15*dt);t.s+=t.v*t.d*dt;
        if(ds<1.6&&t.v<1.2){t.s=nx;t.v=0;t.w=7}
      }
      for(let j=0;j<NC;j++){const p=ps2(t.s+(j-1.5)*13.9,t.d*2.05);_q.setFromEuler(_e.set(p[4],p[3],0));_m.compose(V3(p[0],p[1],p[2]),_q,one);im.setMatrixAt(k*NC+j,_m)}
    });
    im.instanceMatrix.needsUpdate=true;
  });
  // 5. 內湖段分隔島樹木與雙臂燈讓位（串接既有 LMK.near）
  const BX=[Math.min(...L.map(p=>p[0]))-60,Math.max(...L.map(p=>p[0]))+60,Math.min(...L.map(p=>p[2]))-60,Math.max(...L.map(p=>p[2]))+60];
  const nhDist=(x,z)=>{
    if(x<BX[0]||x>BX[1]||z<BX[2]||z>BX[3])return 1e9;
    let m=1e9;for(let i=0;i<L.length;i+=3){const d=Math.hypot(L[i][0]-x,L[i][2]-z);if(d<m)m=d}
    return m;
  };
  const prevNear=LMK.near;LMK.near=(x,z)=>Math.min(prevNear?prevNear(x,z):1e9,nhDist(x,z));
  let side=1;
  for(let i=0;i<M.lamps.length;i+=4)if(M.lamps[i+3]===0){
    const x=M.lamps[i]/10,z=M.lamps[i+1]/10;
    if(nhDist(x,z)<5.2){
      const p=atS(nearS(x,z));side=-side;const o=side*13.0;
      M.lamps[i]=Math.round((p[0]+p[3]*o)*10);M.lamps[i+1]=Math.round((p[2]+p[4]*o)*10);
      M.lamps[i+2]=Math.round(Math.atan2(-p[4]*side,-p[3]*side)*1000);M.lamps[i+3]=1;
    }
  }
}
// ── 大湖公園：標誌性錦帶橋拱橋、九曲橋與水榭涼亭、北岸入口廣場
function lmDahuPark(){
  // 1. 錦帶橋（橫跨大湖西側水道 z=-1850..-1780，南北橋頭穩固落於兩岸草坪，白色石拱＋望柱石欄杆＋夜間金光拱肋）
  {const b=new LB(3250,-2469,0),N=36,LEN=70,W=5.0,ST='#e4dfd4',ST2='#ccc5b6';
    const deckY=t=>.18+6.4*Math.sin(t*PI);
    const archY=t=>-2.2+7.9*Math.sin(t*PI);
    for(let i=0;i<N;i++){
      const t0=i/N,t1=(i+1)/N,z0=lerp(-LEN/2,LEN/2,t0),z1=lerp(-LEN/2,LEN/2,t1);
      const y0=deckY(t0),y1=deckY(t1),a0=Math.min(y0-.55,archY(t0)),a1=Math.min(y1-.55,archY(t1));
      // 橋面踏步與拱腹
      b.c(ST,.72).t(2,.9).quad([-W/2,y0,z0],[W/2,y0,z0],[W/2,y1,z1],[-W/2,y1,z1]);
      b.c(ST2,.75).t(2,.9).quad([W/2,a0,z0],[-W/2,a0,z0],[-W/2,a1,z1],[W/2,a1,z1]);
      // 兩側石砌橋身
      for(const s of[-1,1]){
        const X=s*W/2;
        const q=s>0?[[X,a0,z0],[X,a1,z1],[X,y1,z1],[X,y0,z0]]:[[X,a1,z1],[X,a0,z0],[X,y0,z0],[X,y1,z1]];
        b.c(ST,.68).t(2,1.0).quad(...q);
      }
    }
    // 兩側石雕望柱欄杆＋夜間暖光拱帶
    const railL=[],railR=[],glowL=[],glowR=[];
    for(let i=0;i<=20;i++){
      const t=i/20,z=lerp(-LEN/2,LEN/2,t),y=deckY(t),ay=Math.min(y-.55,archY(t));
      railL.push([-W/2+.22,y,z]);railR.push([W/2-.22,y,z]);
      if(i>1&&i<19){glowL.push([-W/2-.08,ay+.15,z]);glowR.push([W/2+.08,ay+.15,z])}
    }
    b.c('#ece8de',.58).t(9,.9).bal(railL,1.05,3.2).bal(railR,1.05,3.2);
    b.c('#ffe2a6').t(7,2.0).tube(glowL,.10,6).tube(glowR,.10,6);
    // 橋頭石墩台階（緊貼北岸 -1850 與南岸 -1780）
    for(const s of[-1,1]){
      b.c(ST2,.75).t(2,1).box(0,-2.2,s*(LEN/2+2.6),W+1.6,2.45,5.6);
      b.wall(b.rect(0,s*(LEN/2+2.4),W+1.8,5.4),0,2.2);
    }
    b.wall(b.rect(0,0,W+1,LEN),0,7.0);
    b.done(1100);
  }
  // 2. 九曲橋與水榭涼亭（大湖北岸伸入湖面）
  {const b=new LB(3312,-2498,0);
    const ZIG=[[0,-24],[0,-16],[-4.5,-11],[4.5,-5],[-3.5,2],[3.5,9],[0,16]];
    b.c('#cfc8b8',.78).t(2,.9);
    for(let i=0;i<ZIG.length-1;i++){
      const a=ZIG[i],c=ZIG[i+1],dx=c[0]-a[0],dz=c[1]-a[1],L=Math.hypot(dx,dz),ry=Math.atan2(dx,dz);
      b.push((a[0]+c[0])/2,0,(a[1]+c[1])/2,ry);
      b.box(0,.15,0,2.5,.28,L+.5);
      b.c('#9e9788',.8).box(0,-2.4,0,1.2,2.55,1.2);
      b.c('#e3ddd0',.6).bal([[-1.1,.42,-L/2],[-1.1,.42,L/2]],.78,2.2).bal([[1.1,.42,-L/2],[1.1,.42,L/2]],.78,2.2);
      b.pop();
    }
    // 湖心八角中式水榭涼亭
    b.push(0,0,21);
    b.c('#bfb8a8',.78).t(2,1).prism(ngon(8,6.8,PI/8),-2.4,.55).prism(ngon(8,6.0,PI/8),.55,1.0);
    b.c('#962d20',.55).t(0);
    for(let i=0;i<8;i++){const a=i/8*TAU+PI/8;b.cyl(Math.sin(a)*4.6,1.0,Math.cos(a)*4.6,.22,.20,4.2,10)}
    b.c('#1e5c47',.5).t(6,.7).prism(ngon(8,5.1,PI/8),4.9,5.55);
    b.roof(0,5.55,0,11.6,11.6,4.2,0,{col:'#2c6e58',rc:'#c89726',cu:1.2,tw:.3,th:.26});
    b.c('#ffd896').t(7,2.4).lathe(0,3.8,0,[[.15,0],[.55,.28],[.62,.62],[.45,.95],[.12,1.15]],12,{smooth:1});
    b.wall(ngon(8,6.8,PI/8),0,6);b.pop();
    b.done(700);
  }
  // 3. 大湖公園北岸入口景觀廣場（面成功路五段／大湖公園捷運站）
  {const b=new LB(3256,-2528,0);
    b.c('#c4beb0',.78).t(2,1.4).slab(0,0,52,18,.14);
    b.c('#8d877a',.75).t(2,1).box(0,.14,-6.2,14.5,3.2,1.4);
    b.c('#224b39',.6).t(0).box(0,.6,-6.95,12.6,2.2,.18);
    nhText(b,'nh_dahupk',0,1.72,-7.08,11.8,PI,.95);
    nhText(b,'nh_dahupk',0,1.72,-5.42,11.8,0,.95);
    lmBed(b,-18,-3,13,3.8);lmBed(b,18,-3,13,3.8);
    for(const x of[-22,-10,10,22]){b.c('#2d3336',.45).t(8).box(x,.14,5,.24,3.4,.24);b.c('#ffebc2').t(7,1.8).box(x,3.1,5,.32,.48,.32)}
    b.wall(b.rect(0,-6.2,14.8,1.8),0,3.4);
    b.done(600);
  }
}
// ── 碧湖公園：純白閱覽室（小白宮）、九曲橋與涼亭、文德路南入口廣場
function lmBihuPark(){
  // 1. 碧湖白色閱覽室（二層純白現代水岸建築，面向碧湖與文德路）
  {const b=new LB(2262,-2589,0),WH='#f0f2ef',GR='#364147';
    b.c('#c4beb2',.78).t(2,1.4).slab(0,4,52,32,.14);
    // 一樓純白基座與大面暖光玻璃窗
    b.c(WH,.55).t(2,1.6).prism(b.rect(0,0,30,15),0,4.4);
    b.c('#4f6a73',.1).t(1,4.2).box(0,.5,7.55,25,3.6,.2).box(0,.5,-7.55,25,3.6,.2).box(15.05,.5,0,.2,3.6,10).box(-15.05,.5,0,.2,3.6,10);
    // 二樓挑出觀景陽台與閱讀大廳
    b.c(WH,.5).t(8,1.3).box(0,4.3,0,34,.55,19);
    b.c(WH,.55).t(2,1.4).prism(b.rect(0,0,26,13),4.85,8.8);
    b.c('#55737d',.09).t(1,3.8).box(0,5.2,6.55,21,3.2,.2).box(0,5.2,-6.55,21,3.2,.2);
    b.c(WH,.48).t(8,1.2).box(0,8.8,0,33,.65,18);
    // 屋頂純白格柵遮陽棚＋二樓細柱與暖光挑簷
    b.c(GR,.45).t(0);
    for(let x=-13;x<=13;x+=2.6)b.box(x,9.45,0,.22,.28,15.5);
    for(const s of[-1,1])for(const x of[-14,-7,0,7,14])b.c(WH,.5).cyl(x,4.85,s*8.2,.18,.18,4.0,10);
    b.c('#fff0cf').t(7,1.8).box(0,4.22,8.1,28,.08,.18).box(0,4.22,-8.1,28,.08,.18);
    b.wall(b.rect(0,0,34,19),0,9.5);
    // 文德路側入口牌誌
    b.c('#8d877a',.75).t(2,1).box(0,.14,17.5,14,3.1,1.3);
    nhText(b,'nh_bihu',0,1.7,18.25,11.6,0,.95);
    nhText(b,'nh_bihu',0,1.7,16.75,11.6,PI,.95);
    lmBed(b,-15,15,12,3.8);lmBed(b,15,15,12,3.8);
    b.wall(b.rect(0,17.5,14.4,1.6),0,3.2);
    b.done(700);
  }
  // 2. 碧湖九曲橋與湖心涼亭（東岸伸入湖中）
  {const b=new LB(2386,-2656,0);
    const ZIG=[[22,0],[14,0],[9,-4.5],[2,4.5],[-5,-3.5],[-12,2.5]];
    b.c('#cfc8b8',.78).t(2,.9);
    for(let i=0;i<ZIG.length-1;i++){
      const a=ZIG[i],c=ZIG[i+1],dx=c[0]-a[0],dz=c[1]-a[1],L=Math.hypot(dx,dz),ry=Math.atan2(dx,dz);
      b.push((a[0]+c[0])/2,0,(a[1]+c[1])/2,ry);
      b.box(0,.15,0,2.4,.28,L+.5);
      b.c('#9e9788',.8).box(0,-2.4,0,1.1,2.55,1.1);
      b.c('#e3ddd0',.6).bal([[-1.05,.42,-L/2],[-1.05,.42,L/2]],.76,2.2).bal([[1.05,.42,-L/2],[1.05,.42,L/2]],.76,2.2);
      b.pop();
    }
    b.push(-16,0,2.5);
    b.c('#bfb8a8',.78).t(2,1).prism(ngon(8,6.2,PI/8),-2.4,.55).prism(ngon(8,5.4,PI/8),.55,1.0);
    b.c('#962d20',.55).t(0);
    for(let i=0;i<8;i++){const a=i/8*TAU+PI/8;b.cyl(Math.sin(a)*4.2,1.0,Math.cos(a)*4.2,.20,.18,4.0,10)}
    b.c('#1e5c47',.5).t(6,.7).prism(ngon(8,4.6,PI/8),4.7,5.3);
    b.roof(0,5.3,0,10.6,10.6,3.8,0,{col:'#b85b28',rc:'#d49a2a',cu:1.1,tw:.28,th:.24});
    b.c('#ffd896').t(7,2.4).lathe(0,3.6,0,[[.14,0],[.50,.26],[.56,.56],[.40,.88],[.12,1.05]],12,{smooth:1});
    b.wall(ngon(8,6.2,PI/8),0,6);b.pop();
    b.done(700);
  }
}
// ── 內湖科技園區核心門戶旗艦總部（瑞光路×港墘路：現代雙塔帷幕大樓＋水景廣場＋園區牌誌）
function lmNeihuTech(){
  const b=new LB(1770,-2385,0);
  b.c('#c2c4c0',.68).t(2,1.5).slab(0,0,110,80,.14);
  // 現代企業水景中庭與景觀植栽
  b.c('#8d9396',.55).t(2,1).box(-26,.14,24,26,.45,10);
  b.c('#244e5e',.08).t(0).box(-26,.54,24,24.4,.08,8.4);
  lmBed(b,24,30,28,5.2);lmBed(b,-36,-28,22,5.0);
  // 4 層弧形玻璃鋁板商辦裙樓
  b.c('#d8dee0',.42).t(8,1.3).prism(b.rect(4,-2,80,46),0,16);
  b.c('#486b7a',.08).t(1,4.0).prism(b.rect(4,-2,81,38),2.2,14.5,{cap:0}).prism(b.rect(4,-2,72,47),2.2,14.5,{cap:0});
  b.c('#dce2e4',.35).t(8).box(4,5.4,23.2,32,.65,4.8);
  b.c('#fff2d4').t(7,2.0).box(4,5.28,23.2,28,.12,3.8);
  // 主塔（西側 58m 藍銀水平遮陽翼片科技總部）
  {const x=-16,z=-4;
    b.c('#4b7082',.08).t(1,3.9).prism(b.rect(x,z,30,26),16,58);
    b.c('#dce3e6',.32).t(8,1.1);
    for(let y=20;y<=56;y+=3.9)b.prism(b.rect(x,z,31.2,27.2),y,y+.48,{cap:0});
    b.prism(b.rect(x,z,31.4,27.4),57.2,59.4);
    b.c('#6ce2ff').t(7,2.4).prism(b.rect(x,z,31.6,27.6),58.6,59.2,{cap:0});
  }
  // 副塔（東側 44m 暖灰石材＋深綠玻璃帷幕研發大樓）
  {const x=24,z=-6;
    b.c('#cfd3d2',.48).t(2,1.4).prism(b.rect(x,z,28,24),16,44);
    b.c('#3e5e68',.08).t(1,3.9).prism(b.rect(x,z,28.8,19),18,42,{cap:0}).prism(b.rect(x,z,22,24.8),18,42,{cap:0});
    b.c('#d8dee0',.35).t(8).prism(b.rect(x,z,29,25),43.4,45.2);
    b.c('#ffe8bc').t(7,1.8).prism(b.rect(x,z,29.2,25.2),44.6,45.0,{cap:0});
  }
  // 門戶地標立碑（面瑞光路與港墘路）
  b.push(-40,.14,32,-.45);
  b.c('#23323d',.42).t(8,1).box(0,0,0,15,4.2,1.2);
  b.c('#3ec6d8').t(7,1.8).box(0,4.2,0,15.2,.18,1.26);
  nhText(b,'nh_tech',0,2.2,.66,14.2,0,1.1);
  nhText(b,'nh_tech',0,2.2,-.66,14.2,PI,1.1);
  b.wall(b.rect(0,0,15.4,1.6),0,4.5);b.pop();
  b.wall(b.rect(4,-2,82,48),0,58);
  b.zone(b.rect(0,0,112,82),0,64);
  b.done(1100);
}
// ── 舊宗路大賣場聚落（Costco、IKEA＋內科媒體總部、家樂福）與捷運內湖站 CITYLINK
function lmNeihuRetail(){
  // 1. Costco 好市多內湖店風格倉儲賣場（舊宗路西側，嚴格落於基地 82×82 內）
  {const b=new LB(1716,-1246,-.56);
    b.c('#bab8b2',.78).t(2,1.6).slab(0,0,60,50,.14);
    b.c('#e5e7e6',.58).t(8,1.6).prism(b.rect(0,-2,50,38),0,11.5);
    // 經典紅＋深藍水平色帶
    b.c('#d31e24',.42).t(0).prism(b.rect(0,-2,50.5,38.5),9.4,10.5,{cap:0});
    b.c('#005daa',.42).t(0).prism(b.rect(0,-2,50.5,38.5),8.4,9.3,{cap:0});
    b.c('#c8ccce',.45).t(8).prism(b.rect(0,-2,51,39),11.5,12.8,{cap:0}); // 頂樓停車場女兒牆
    // 大型出入口遮雨棚與玻璃門
    b.c('#d31e24',.42).t(0).box(0,4.6,19.4,20,.9,5.2);
    b.c('#506872',.12).t(1,3.5).box(0,0,17.2,17,4.6,.3);
    b.c('#fff2d6').t(7,1.8).box(0,4.45,19.4,18,.12,4.4);
    for(const x of[-8.5,-3,3,8.5])b.c('#8d9396',.4).cyl(x,0,21.5,.22,.22,4.6,10);
    nhText(b,'nh_costco',0,7.1,17.45,17,0,1.25);
    nhText(b,'nh_costco',25.4,7.1,-2,17,PI/2,1.25);
    // 頂樓停車場投射燈柱
    for(const x of[-18,0,18])for(const z of[-12,8]){b.c('#6e7478',.4).cyl(x,11.5,z,.14,.10,5.2,8);b.c('#fff6df').t(7,2.2).box(x,16.7,z,.9,.24,.45)}
    b.wall(b.rect(0,-1,52,42),0,13);b.zone(b.rect(0,0,60,50),0,18);
    b.done(950);
  }
  // 2. IKEA 宜家家居藍黃大賣場＋相鄰媒體轉播塔（舊宗路東側，嚴格落於基地 86×76 內）
  {const b=new LB(2083,-1090,.58);
    b.c('#bab8b2',.78).t(2,1.6).slab(0,0,62,48,.14);
    // 經典北歐皇家藍巨盒＋亮黃招牌帶與展示落地窗
    b.c('#0051ba',.48).t(8,1.5).prism(b.rect(-5,0,46,38),0,13.5);
    b.c('#ffda1a',.42).t(0).prism(b.rect(-5,0,46.6,38.6),12.2,13.5,{cap:0}).box(-5,4.8,19.4,22,1.1,4.0);
    b.c('#4a6e7e',.09).t(1,4.4).box(-5,.2,19.1,24,9.0,.3).box(-28.1,.2,0,.3,8.5,20);
    b.c('#fff2d2').t(7,1.8).box(-5,4.68,19.4,20,.12,3.4);
    nhText(b,'nh_ikea',-5,10.6,19.45,18,0,1.35);
    nhText(b,'nh_ikea',-28.4,10.6,0,18,-PI/2,1.35);
    // 東側媒體中心角塔與屋頂衛星天線碟（致敬內湖三立／TVBS 媒體聚落）
    b.c('#354654',.45).t(8,1.2).prism(b.rect(23,-2,12,30),0,24);
    b.c('#5b8294',.09).t(1,3.8).box(23,3,13.2,8.5,18,.3);
    b.c('#49b6ff').t(7,2.2).prism(b.rect(23,-2,12.4,30.4),23.6,24.2,{cap:0});
    nhText(b,'nh_media',23,20.5,13.4,10.5,0,1.2);
    // 屋頂通訊鐵塔與雙拋物面衛星碟
    b.c('#d8dde0',.35).t(0);
    b.cyl(23,24,-2,.40,.12,16,10);b.c('#ff3b22').t(7,6).cyl(23,40,-2,.22,.22,.5,8);
    for(const z of[-11,6]){
      b.push(23,24,z,.6);b.c('#cfd4d6',.35).t(0).cyl(0,0,0,.22,.22,2.2,8);
      b.pushM(new T.Matrix4().makeRotationX(.65).setPosition(0,2.5,0));
      b.c('#eef2f2',.32).lathe(0,0,0,[[0,0],[1.2,.18],[2.2,.65],[2.6,1.1]],18,{smooth:1});
      b.pop();b.pop();
    }
    b.wall(b.rect(0,0,58,40),0,24);b.zone(b.rect(0,0,62,48),0,42);
    b.done(950);
  }
  // 3. 家樂福／量販廣場（舊宗路南側，嚴格落於基地 86×80 內）
  {const b=new LB(1897,-1370,-.52);
    b.c('#bdbab3',.78).t(2,1.6).slab(0,0,62,52,.14);
    b.c('#edf0f0',.55).t(8,1.5).prism(b.rect(0,0,52,40),0,12);
    b.c('#004e9e',.42).t(0).prism(b.rect(0,0,52.6,40.6),9.8,11.4,{cap:0});
    b.c('#e31837',.42).t(0).prism(b.rect(0,0,52.6,40.6),8.8,9.7,{cap:0});
    b.c('#557582',.1).t(1,4.2).box(0,.4,20.1,30,6.8,.3).box(-26.1,.4,0,.3,6.8,22);
    b.c('#004e9e',.38).t(8).box(0,4.8,21.6,22,.75,3.8);
    b.c('#fff2d6').t(7,1.8).box(0,4.68,21.6,19,.10,3.2);
    nhText(b,'nh_carrefour',0,7.8,20.4,18,0,1.25);
    nhText(b,'nh_carrefour',-26.4,7.8,0,18,-PI/2,1.25);
    b.wall(b.rect(0,0,54,42),0,13);b.zone(b.rect(0,0,62,52),0,16);
    b.done(950);
  }
  // 4. 捷運內湖站 CITYLINK 複合商場（成功路四段×金湖路）
  {const b=new LB(2405,-2440,0);
    b.c('#c4bfb4',.74).t(2,1.5).slab(0,0,68,64,.14);
    // 暖石材＋深銅鋁板商場裙樓
    b.c('#d4c5af',.62).t(2,1.4).prism(b.rect(0,2,58,48),0,18);
    b.c('#536f79',.09).t(1,4.2).prism(b.rect(0,2,58.8,36),2,16,{cap:0}).prism(b.rect(0,2,46,48.8),2,16,{cap:0});
    b.c('#383430',.45).t(8).box(0,4.8,-23.5,24,.65,4.5);
    b.c('#ffe8be').t(7,1.8).box(0,4.68,-23.5,21,.12,3.6);
    // 共構現代高塔與大型 LED 媒體看板
    b.c('#c7c0b4',.52).t(2,1.4).prism(b.rect(4,6,34,28),18,50);
    b.c('#4a6672',.09).t(1,3.8).prism(b.rect(4,6,34.8,22),20,48,{cap:0});
    b.c('#ffe4b4').t(7,1.8).prism(b.rect(4,6,35,29),49.4,50.0,{cap:0});
    b.t(11,1.4).box(-14,11.5,-22.25,16,6.2,.24);
    nhText(b,'nh_citylink',12,13.5,-22.35,17,PI,1.25);
    nhText(b,'nh_citylink',0,13.5,26.35,17,0,1.25);
    lmBed(b,-18,-27,16,3.8);lmBed(b,18,-27,16,3.8);
    b.wall(b.rect(0,2,60,50),0,50);b.zone(b.rect(0,0,70,66),0,54);
    b.done(1000);
  }
}
// ── 內湖門戶地標橋梁：大直橋紅色釣竿式斜張橋（民權大橋依街景是平直橋面，沒有拱）
// 橋梁地標跟著實際路網走：取橋上某點的中心線、方向與半寬
const lmDeck=(n,x,z)=>{const q=NAV.nearest(x,z,null,e=>e.n===n,260);if(!q)return null;const ry=Math.atan2(q.tx,q.tz);return{x:q.x,z:q.z,ry:Math.abs(ry)>PI/2?ry-Math.sign(ry)*PI:ry,h:q.e.w}};
function lmNeihuBridges(){
  // 1. 大直橋：鮮紅傾斜釣竿式鋼拱＋16 根白色斜拉鋼索（跨越基隆河，完全避開車道）
  {const D=lmDeck('大直橋',-87.5,-2400)||{x:-87.5,z:-2400,ry:-.025,h:7.3},E=D.h+1.9,b=new LB(D.x,D.z,D.ry),RD='#c8241d',WH='#eef1f2';
    // 主紅拱由橋面東側外緣斜向西上方優雅彎起至高 48m，完全位於車道上方淨空 >16m
    const N=36,P=[],GL=[];
    for(let i=0;i<=N;i++){
      const t=i/N,z=lerp(-57,57,t),arch=Math.sin(t*PI);
      const y=-1.6+49.5*Math.pow(arch,.88),x=E-11.5*Math.pow(arch,1.15);
      P.push([x,y,z]);if(i>2&&i<N-2)GL.push([x-.35,y-.85,z]);
    }
    b.c(RD,.36).t(8,1.2).tube(P,P.map((_,i)=>{const a=Math.sin(i/N*PI);return 1.05+.55*a}),14);
    // 拱頂暖白／紅光線條
    b.c('#ff9678').t(7,2.0).tube(GL,.14,6);
    // 16 根白色斜張鋼索（由主拱拉至橋面外側邊緣，完全不進入車道）
    b.c(WH,.35).t(0);
    for(let k=1;k<=16;k++){
      const u=k/17,idx=Math.round(lerp(4,N-4,u)),top=P[idx],zDeck=lerp(-52,52,u);
      b.tube([[top[0],top[1]-.4,top[2]],[E-.2,.4,zDeck]],.10,6);
    }
    // 兩端紅色鋼拱橋座
    for(const s of[-1,1])b.c(RD,.42).t(8).box(E,-2.8,s*57,2.8,4.0,5.2);
    OCC.put(OCC.rect(D.x,D.z,D.ry,E-1.8,E+1.8,-60.5,60.5),-.5,11,'l'); // 行道樹、路燈讓開拱腳與吊索
    b.done(1400);
  }
}
function lmNeihu(){
  const tex=nhEnsureTex();
  for(const f of[lmNeihuMrt,lmMuzhaMrt,lmRedLine,lmDahuPark,lmBihuPark,lmNeihuTech,lmNeihuRetail,lmNeihuBridges]){
    LMK.fn_=f.name;try{f()}catch(e){console.error('LMK '+f.name+' '+(e.stack||e))}
  }
  if(tex&&NHTX.g&&NHTX.g.n)addMesh(NHTX.g.build(),patch(new T.MeshStandardMaterial({roughness:.45}),{key:'nhtx',nosvf:1,u:{tT:{value:tex}},vp:'attribute vec3 aU;varying vec3 vU;',vb:'vU=aU;',fp:'varying vec3 vU;uniform sampler2D tT;',map:'diffuseColor.rgb=texture2D(tT,vU.xy).rgb;',emi:'totalEmissiveRadiance+=diffuseColor.rgb*vU.z*uNight;'}));
}
// ── 馬槽橋紅色鋼拱、小油坑噴氣、坪林茶壺、石牌、觀光標誌
function lmHills(){const rb=n=>WD.rib.filter(q=>q.t==='M'&&q.n===n).sort((a,b)=>b.s.at(-1)-a.s.at(-1))[0];const Y=rb('陽金公路'),B=rb('北宜公路');if(globalThis.MAPHARD&&!(Y&&B))return;const near=(r,p)=>{let k=0,d=1e9;r.p.forEach((q,i)=>{const e=Math.hypot(q[0]-p[0]/10,q[2]-p[1]/10);if(e<d){d=e;k=i}});return r.s[k]};
  // 鋼拱橋
  {const r=Y,s0=M.ext.sMC/10-51.5,s1=s0+104,b=new LB(),RD='#b02a1e',w=r.w+1.25,N=44;for(const sd of[-1,1]){const P=[],H=[];for(let i=0;i<=N;i++){const t=i/N,p=mtAtS(r,lerp(s0,s1,t)),h=-3.2+19*4*t*(1-t);P.push([p[0]+p[3]*sd*w,p[1]+h,p[2]+p[4]*sd*w,p[3],p[4]]);H.push(h)}b.c(RD,.42).t(0).sweep(P,[[-.5,-.75],[.5,-.75],[.5,.75],[-.5,.75]],{cap:1});for(let i=2;i<=N-2;i+=2){const q=P[i],y=q[1]-H[i];if(H[i]>1.6)b.box(q[0],y-.6,q[2],.22,H[i]+.2,.22,-Math.atan2(q[4],q[3]));else if(H[i]<-1.2)b.box(q[0],q[1],q[2],.5,-H[i]-.6,.5,-Math.atan2(q[4],q[3]))}const D=P.map((q,i)=>[q[0],q[1]-H[i],q[2],q[3],q[4]]);b.sweep(D,[[-.32,-1.9],[.32,-1.9],[.32,-.5],[-.32,-.5]],{cap:1})}
    for(let i=0;i<=N;i++){const t=i/N,p=mtAtS(r,lerp(s0,s1,t)),h=-3.2+19*4*t*(1-t),ry=-Math.atan2(p[4],p[3]);if(i%4===0){b.c('#8f2318',.5).box(p[0],p[1]-1.7,p[2],w*2,.9,.4,ry);if(h>6.6)b.c(RD,.42).box(p[0],p[1]+h-.35,p[2],w*2,.7,.5,ry)}}b.done(500)}
  // 小油坑
  {const[fx,fz]=[M.pois.fume[0]/10,M.pois.fume[1]/10],b=new LB(),n=26,R=44,x0=Math.round((fx-52-M.b[0])/8)*8+M.b[0],z0=Math.round((fz-52-M.b[1])/8)*8+M.b[1];const id=[];b.t(13);for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=x0+i*4,z=z0+j*4,e=4,y=GND.terr(x,z);const N=V3(GND.terr(x-e,z)-GND.terr(x+e,z),2*e,GND.terr(x,z-e)-GND.terr(x,z+e)).normalize();id.push(b.v([x,y+.09,z],[N.x,N.y,N.z],0,Math.hypot(x-fx,z-fz)/R))}for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;if(Math.hypot(x0+i*4+2-fx,z0+j*4+2-fz)>R*.8)continue;b.g.ix.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}OCC.put(ngon(16,R*.8+4).map(([x,z])=>[fx+x,fz+z]),-1e3,1e3,'l');const m=b.done();m.castShadow=false;LMK.clr=[ngon(14,30).map(([x,z])=>[fx+x,fz+z])];const V=[];for(let i=0;i<7;i++){const a=i*2.4,q=4+i*3.1,x=fx+Math.cos(a)*q,z=fz+Math.sin(a)*q;V.push([x,GND.terr(x,z)+.4,z,.6+hash2(i,3)])}let ac=0;LMK.st.push((dt,c)=>{if(!c||Math.hypot(c.x-fx,c.z-fz)>420)return;ac+=dt*16;while(ac>1){ac--;const v=V[Math.random()*V.length|0];FX.add({x:v[0],y:v[1],z:v[2],vx:1.6+Math.random()*1.6,vy:5.5*v[3]+Math.random()*2,vz:(Math.random()-.5)*1.2,s:.8,gs:3.6,life:3.4+Math.random()*2.2,a:.34*v[3],r:Math.random()*6,c:[1.35,1.35,1.3],kind:0})}})}
  // 平坦處搜尋
  const spot=(r,p,mn,mx,R)=>{const s0=near(r,p);let bst=null;for(let ds=-90;ds<=90;ds+=10)for(const sd of[-1,1])for(let o=mn;o<=mx;o+=3){const q=mtAtS(r,clamp(s0+ds,5,r.s.at(-1)-5));if(!q)continue;const x=q[0]+q[3]*o*sd,z=q[2]+q[4]*o*sd;let a=1e9,c=-1e9;for(let k=0;k<8;k++){const h=GND.terr(x+Math.cos(k*.785)*R,z+Math.sin(k*.785)*R);a=Math.min(a,h);c=Math.max(c,h)}if(mtOcc(x,z,r,-1e9)||OCC.hit(OCC.circ(x,z,R+1),a-6,c+12,'blrp'))continue;const v=(c-a)*2+Math.abs(c-q[1])*.8+Math.abs(ds)*.02+o*.05;if(!bst||v<bst.v)bst={v,x,z,y:a,Y:c,rx:q[0],rz:q[2],sd}}return bst};LMK.spot=spot;
  {const q=spot(B,M.pois.pinglin,13,40,6);if(q){const b=new LB(q.x,q.z,Math.atan2(q.rx-q.x,q.rz-q.z),q.Y);b.c('#9a9384',.85).t(2,1).prism(ngon(24,6.4),q.y-q.Y-1.5,.5).prism(ngon(24,4.6),.5,1.5);const CL='#7a3b22';b.c(CL,.38).t(0);b.lathe(0,1.5,0,[[2.0,0],[2.3,.15],[3.2,1.1],[3.55,2.3],[3.3,3.4],[2.5,4.2],[1.7,4.5],[1.75,4.75]],36,{smooth:1});b.lathe(0,6.15,0,[[1.95,0],[1.9,.2],[1.2,.75],[.4,.95],[.3,1.1],[.55,1.4],[.5,1.7],[0,1.95]],28,{smooth:1});b.tube([[3.0,2.9,0],[4.2,3.4,0],[4.9,4.4,0],[5.3,5.6,0],[5.7,6.2,0]],[.85,.62,.46,.36,.34],16);const H=[];for(let i=0;i<=14;i++){const t=i/14*PI;H.push([-2.7-Math.sin(t)*2.6,3.7+Math.cos(t)*1.75,0])}b.tube(H,.34,12);for(let i=0;i<5;i++){const a=-.9+i*.45;b.push(Math.sin(a)*5.4,.5,Math.cos(a)*5.4);b.lathe(0,0,0,[[.3,0],[.32,.1],[.62,.7],[.66,.95],[.58,.95],[.3,.25],[0,.2]],16,{smooth:1});b.pop()}b.wall(ngon(10,6.4),-1,6);b.done(300)}}
  {const q=spot(B,M.pois.shipai,8,26,3);if(q){const b=new LB(q.x,q.z,Math.atan2(q.rx-q.x,q.rz-q.z),q.Y);b.c('#8f8a7c',.9).t(2,.8).prism(b.rect(0,0,5,4),q.y-q.Y-1,.5).prism(b.rect(0,0,3.6,2.6),.5,1);b.c('#8d8a80',.8).t(0);const P=[[-1.1,1],[1.1,1],[1.18,3.2],[1.0,5.0],[.4,5.7],[-.5,5.55],[-1.05,4.8],[-1.15,3]];b.push(0,0,-.35);extr(b,P,.7);b.pop();b.quad([1.1,1,-.35],[-1.1,1,-.35],[-1.1,4.8,-.35],[1.1,4.8,-.35]);b.text('stele',0,3.1,.37,1.9);b.wall(b.rect(0,0,5,4),-1,5);b.done(200)}}
  // 棕底觀光標誌
  const b=new LB();const post=(r,p,key,ds=0,t_=0)=>{const s=clamp(near(r,p)+ds,8,r.s.at(-1)-8);const q=mtAtS(r,s),n=mtAtS(r,s+4);for(const sd of[1]){const L=mtLamp(r,s,sd);if(!L){if(t_<6)post(r,p,key,ds+(t_%2?-1:1)*(t_+1)*7,t_+1);continue}{const o=(r.w+L[0])*sd,c=OCC.circ(q[0]+q[3]*o,q[2]+q[4]*o,1.45);if(OCC.hit(c,L[1],L[1]+3.9,'blrp')){if(t_<6)post(r,p,key,ds+(t_%2?-1:1)*(t_+1)*7,t_+1);continue}OCC.put(c,L[1]-.5,L[1]+3.9,'p')}const o=(r.w+L[0])*sd,x=q[0]+q[3]*o,z=q[2]+q[4]*o,y=L[1];const dx=n[0]-q[0],dz=n[2]-q[2];b.push(x,y,z,Math.atan2(-dx,-dz));b.c('#8b9092',.45).t(0);b.cyl(-.95,-1,-.125,.05,.05,3.8,12).cyl(.95,-1,-.125,.05,.05,3.8,12);for(const u of[-.95,.95])for(const v of[2.12,2.62])b.box(u,v,-.118,.16,.05,.128);b.box(0,2.10,-.066,2.5,.04,.022).box(0,2.66,-.066,2.5,.04,.022);b.c('#6b3f1d',.5).box(0,1.95,-.03,2.62,.92,.05);b.text(key,0,2.41,.012,2.6,0,.12);b.pop()}};post(Y,M.pois.xiaoyou,'p_xiaoyou',-60);post(Y,M.pois.macao,'p_macao',-85);post(Y,M.pois.jinshan,'p_jinshan',-60);post(B,M.pois.pinglin,'p_pinglin',-80);post(B,M.pois.shipai,'p_shipai',-60);post(B,M.pois.jiuwan,'p_jiuwan',40);post(B,M.pois.toucheng,'p_toucheng',-60);b.done(120)}
async function buildLandmarks(ph){if(!ph){LTX.g=new GB({position:3,normal:3,aU:3});let tex=null;try{LTX.R=await asset('lmk.json','json');const im=await createImageBitmap(new Blob([await asset('tex/lmk.webp')],{type:'image/webp'}),{imageOrientation:'flipY',colorSpaceConversion:'none'});tex=new T.Texture(im);tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=GL.aniso;tex.needsUpdate=true;TX.lmkT=tex}catch(e){console.error('lmk text',e)}
  const LMK_POS={lm101:[1000,603],lmTowers:[1102,612],lmXinyiCore:[1002,455],lmXinyiSkyline:[1097,342],lmCks:[-1653,784],lmPres:[-2189,372],lmGrand:[-1225,-2633],lmChongyang:[-2500,-2750],lmShutCy:[-2500,-2750],lmStation:[-1890,-184],lmSys:[780,377],lmBeimen:[-2222,-262],lmJingfu:[-1846,452],lmArena:[350,-412],lmDome:[767,192],lmWheel:[555,-2642],lmPac:[-1307,-2963],lmTemples:[-1954,397],lmNpm:[172,-3829],lmOld:[-2557,275],lmNeihu:[2400,-2450],lmAirport:[200,-1850],lmNtu:[-747,1689],lmDaan:[-485,798]};
  const FNS=[lm101,lmTowers,lmXinyiCore,lmXinyiSkyline,lmCks,lmPres,lmGrand,lmHuanWall,lmChongyang,lmShutCy,lmStation,lmSys,lmBeimen,lmJingfu,lmFoot,lmLevee,lmArena,lmDome,lmWheel,lmPac,lmTemples,lmNpm,lmOld,lmMrt,lmNeihu,lmAirport,lmGate,lmNtu,lmDaan];
  const t0=performance.now(),tm={};
  if(FOCUS.on){const todo=FNS.slice();let doneN=0;while(todo.length){let bi=0,bd=Infinity;for(let i=0;i<todo.length;i++){const p=LMK_POS[todo[i].name],d=p?FOCUS.dist2(p[0],p[1]):9e6;if(d<bd){bd=d;bi=i}}const f=todo.splice(bi,1)[0],t=performance.now();LMK.fn_=f.name;try{f()}catch(e){console.error('LMK '+f.name+' '+(e.stack||e))}tm[f.name]=performance.now()-t|0;doneN++;if(FOCUS.flush&&(bd<4e6||doneN%4===0))await FOCUS.flush();else if(SLICE.due())await SLICE.yield()}}
  else{for(const f of FNS){const t=performance.now();LMK.fn_=f.name;try{f()}catch(e){console.error('LMK '+f.name+' '+(e.stack||e))}tm[f.name]=performance.now()-t|0;if(SLICE.due())await SLICE.yield()}}
  LMK.ms=performance.now()-t0|0;LMK.tm=tm;LMK.tex=tex;return}LMK.fn_='lmHills';try{lmHills()}catch(e){console.error('LMK lmHills '+(e.stack||e))}const tex=LMK.tex;
  if(tex&&LTX.g.n)addMesh(LTX.g.build(),patch(new T.MeshStandardMaterial({roughness:.5}),{key:'ltx',nosvf:1,u:{tT:{value:tex}},vp:'attribute vec3 aU;varying vec3 vU;',vb:'vU=aU;',fp:'varying vec3 vU;uniform sampler2D tT;',map:'diffuseColor.rgb=texture2D(tT,vU.xy).rgb;',emi:'totalEmissiveRadiance+=diffuseColor.rgb*vU.z*uNight;'}));
  // 清除地標範圍內的樹、路燈、機車
  const inP=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};const F=[...LMK.fp,...(LMK.clr||[])].map(P=>{const cx=P.reduce((a,p)=>a+p[0],0)/P.length,cz=P.reduce((a,p)=>a+p[1],0)/P.length;return P.map(([x,z])=>{const l=Math.hypot(x-cx,z-cz)||1;return[x+(x-cx)/l*5,z+(z-cz)/l*5]})}),bb=F.map(P=>[Math.min(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[0])),Math.max(...P.map(p=>p[1]))]);const hit=(x,z)=>{for(let i=0;i<F.length;i++){const q=bb[i];if(x>q[0]&&x<q[2]&&z>q[1]&&z<q[3]&&inP(F[i],x,z))return true}return LMK.near&&LMK.near(x,z)<5.2};
  const cut=(A,n)=>{const o=[];for(let i=0;i<A.length;i+=n)if(!hit(A[i]/10,A[i+1]/10))for(let k=0;k<n;k++)o.push(A[i+k]);return o};const n0=M.trees.length;M.trees=cut(M.trees,4);LMK.cut=(n0-M.trees.length)/4;if(WD.medTr)WD.medTr=WD.medTr.filter(t=>!hit(t[0],t[1]))}
