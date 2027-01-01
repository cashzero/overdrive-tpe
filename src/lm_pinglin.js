// ───────── 坪林市區、北勢溪，以及北宜、陽金沿線的房屋細部 ─────────
// 資料由 data/work/pl_1231（不進 git）產生：公路 1:1 線形、街道、河面、房屋輪廓與屋頂色（國土測繪中心分棟建物框、正射影像）。
// M.pl：TW 市區里程範圍、B 坪林橋起訖里程、WL 攔河堰上下游水位、rv 河面、weir 堰、st 街道、br 舊橋與拱橋、pads 平台、mus 茶業博物館、fork 叉路口綠島
const plRib=()=>WD.rib.filter(q=>q.t==='M'&&q.n==='北宜公路').sort((a,b)=>b.s.at(-1)-a.s.at(-1))[0];
ltDef('pl_biz',620,150,(g,w,h)=>{g.fillStyle='#c22a1d';ltFit(g,'坪林商圈',w/2,h/2+6,w-20,132,{ls:14})});
ltDef('pl_mus',900,170,(g,w,h)=>{g.fillStyle='#3b2c20';ltFit(g,'坪林茶業博物館',w/2,h/2+4,w-20,128,{ls:10})});
// 茶行直式招牌：街景 2026-05 北宜路八段的配色與用語
const PL_SG=[['坪林包種茶','#1f6b45','#fff'],['文山包種茶','#8c1d1d','#ffe9b0'],['茶葉・茶油','#f2c414','#a3161a'],['茶莊','#7a1f3d','#fff'],['土雞・溪魚','#c4301c','#fff36b'],['茶葉蛋・茶香腸','#165a8c','#fff'],['手工茶餐','#efe6d0','#5a3a1c'],['名茶直售','#0f6e6a','#fff']];
PL_SG.forEach(([t,b,c],i)=>ltDef('pl_s'+i,120,520,(g,w,h)=>{g.fillStyle=b;g.fillRect(0,0,w,h);g.strokeStyle=c;g.lineWidth=5;g.strokeRect(8,8,w-16,h-16);g.fillStyle=c;const n=t.length,p=(h-50)/n;[...t].forEach((k,j)=>ltFit(g,k,w/2,25+p*(j+.5)+4,w-34,Math.min(86,p*.94)))},.5));

// 市區、河岸不長樹；河灘改裸地，河南岸與東岸平地是茶園
{const v0=lmView;lmView=function(){v0();const P=M.pl,C=WD.coverPx;if(!P||!C||!plRib())return;const W=WD.coverW;/* 北勢溪到新店溪：河床與岸邊不長樹 */for(const q of M.stream||[])for(let i=0;i<q.p.length;i++){const[x,z,,hw]=q.p[i],r=hw+6;for(let j=Math.floor(-r/4);j<=r/4+1;j++)for(let k=Math.floor(-r/4);k<=r/4+1;k++)if(Math.hypot(k*4,j*4)<=r)C[(((z+j*4-M.b[1])/4|0)*W+((x+k*4-M.b[0])/4|0))*4+3]=0}const set=(x,z,r,f)=>{for(let j=Math.floor(-r/4);j<=r/4+1;j++)for(let i=Math.floor(-r/4);i<=r/4+1;i++){const X=x+i*4,Z=z+j*4;if(Math.hypot(i*4,j*4)>r+1)continue;const k=(((Z-M.b[1])/4|0)*W+((X-M.b[0])/4|0))*4;if(k>=0&&k<C.length)f(k)}},
  lawn=k=>{C[k+3]=0},bare=lawn,tea=lawn,/* 底色已寫在 M.cover，這裡只清掉樹 */
  walk=(L,st,f)=>{for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/st));for(let k=0;k<=n;k++)f(lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n))}};
  for(const T_ of[[[2650,5972],[2930,5958],[2960,5992],[2890,6030],[2660,6034]],[[3262,5760],[3322,5640],[3362,5640],[3352,5716],[3290,5800]],[[3080,5985],[3180,5975],[3190,6015],[3090,6030]]])for(let z=5600;z<6050;z+=4)for(let x=2640;x<3380;x+=4)if(ktIn(T_,x,z))set(x,z,1,tea);
  for(const s of P.st)walk(s.p,4,(x,z)=>set(x,z,s.w/2+8,lawn));const r=plRib();for(let s=P.TW[0]-10;s<P.TW[1]+10;s+=4){const q=mtAtS(r,s);set(q[0],q[2],20,lawn)}
  for(const b of M.bld)if(b[10]===3){let x=0,z=0;const c=b[6],n=c.length/2;for(let i=0;i<c.length;i+=2){x+=c[i]/n/10;z+=c[i+1]/n/10}set(x,z,9+Math.sqrt(Math.abs(T.ShapeUtils.area(Array.from({length:n},(_,i)=>new T.Vector2(c[i*2]/10,c[i*2+1]/10)))))*.5,lawn)}
  for(const q of P.pads)for(let z=5400;z<6100;z+=4)for(let x=2600;x<3400;x+=4)if(ktIn(q.p,x,z))set(x,z,7,lawn);
  for(const R of P.rv){walk([...R,R[0]],4,(x,z)=>set(x,z,9,bare));const b=OCC.bb(R);for(let z=b[1];z<b[3];z+=4)for(let x=b[0];x<b[2];x+=4)if(ktIn(R,x,z))set(x,z,1,bare)}}}

// 溪石：六角亂石，露出水面的部分顏色較淺
function plRock(D,x,y,z,s,col,h){const n=6,q=Array.from({length:n},(_,i)=>.68+.5*hash2(h+i,s*7)),P=[];for(const[t,k]of[[-.5,.95],[.1,1.08],[.42,.82],[.62,.45]])P.push(q.map((v,i)=>{const a=i/n*TAU+h;return[x+Math.cos(a)*s*k*v,y+t*s*(.62+.3*q[(i+2)%n]),z+Math.sin(a)*s*k*q[(i+3)%n]]}));D.c(col,.92).t(0);for(let k=0;k<3;k++)for(let i=0;i<n;i++){const j=(i+1)%n;D.quad(P[k][j],P[k][i],P[k+1][i],P[k+1][j])}for(let i=1;i<n-1;i++)D.tri(P[3][0],P[3][i+1],P[3][i])}
// 大茶壺（坪林的標誌）：與原本的茶壺同一組輪廓，直徑約 7 m，外層以 push 縮放
function plPot(b,CL='#4a1f15'){b.c(CL,.38).t(0);b.lathe(0,0,0,[[2.0,0],[2.3,.15],[3.2,1.1],[3.55,2.3],[3.3,3.4],[2.5,4.2],[1.7,4.5],[1.75,4.75]],36,{smooth:1});b.lathe(0,4.65,0,[[1.95,0],[1.9,.2],[1.2,.75],[.4,.95],[.3,1.1],[.55,1.4],[.5,1.7],[0,1.95]],28,{smooth:1});b.tube([[3.0,1.4,0],[4.2,1.9,0],[4.9,2.9,0],[5.3,4.1,0],[5.7,4.7,0]],[.85,.62,.46,.36,.34],16);const H=[];for(let i=0;i<=14;i++){const t=i/14*PI;H.push([-2.7-Math.sin(t)*2.6,2.2+Math.cos(t)*1.75,0])}b.tube(H,.34,12)}

// ── 北勢溪：堰上游是平靜深潭，下游水淺、石頭多
// 水面材質；aP＝水紋座標（河段用 [離中心, 沿河里程]，水紋才會順著彎道流）、aF＝[淺灘, 堰面]、wr 堰的位置、wn 水流方向
function plWater(g,wr,wn){const m=addMesh(g.build(),patch(new T.MeshStandardMaterial({roughness:.1,metalness:0}),{key:'plrv',nosvf:1,u:{uWr:{value:new T.Vector4(...wr)},uWn:{value:new T.Vector2(...wn)}},vp:'attribute vec2 aF,aP;varying vec2 vF,vP;',vb:'vF=aF;vP=aP;',fp:'varying vec2 vF,vP;uniform vec4 uWr;uniform vec2 uWn;float gFo;',
   map:`vec2 p=vP;vec2 fl=vec2(uWn)*uTime;float far_=length(vWP-cameraPosition);float a0=texture2D(uNoise,p*.021-fl*.006).r,a1=texture2D(uNoise,p*.083-fl*.021).g,a2=texture2D(uNoise,mat2(.8,.6,-.6,.8)*p*.19-fl*.040).b*.6+texture2D(uNoise,mat2(.34,.94,-.94,.34)*p*.43-fl*.07).g*.4;
    float dw=dot(vWP.xz-uWr.xy,uWn);float sh=vF.x*smoothstep(.44,.64,a0*.7+texture2D(uNoise,p*.0085).g*.45);
    vec3 dp=mix(vec3(.013,.034,.024),vec3(.026,.052,.031),a0);vec3 lo=mix(vec3(.030,.040,.024),vec3(.066,.064,.040),a1);vec3 c=mix(dp,lo,sh*.75);
    float rif=sh*smoothstep(.66,.84,a2*.66+a1*.36);float wf=vF.x*smoothstep(13.,.5,dw)*step(-.5,dw)*smoothstep(.34,.62,a2*.6+a1*.5);gFo=clamp(rif*.7+wf,0.,1.);
    if(vF.y>.5){float st=texture2D(uNoise,vec2(dot(p,vec2(-uWn.y,uWn.x))*.35,vWP.y*.10+uTime*.32)).r;gFo=mix(.35,1.,smoothstep(.36,.62,st));}
    float ct=clamp(-vF.y,0.,1.);gFo*=1.-ct;c=mix(mix(c,vec3(.013,.041,.040),ct),vec3(.62,.67,.66),gFo*.85);diffuseColor.rgb=c;`,/* ct：接近市區的河段，水色與倒影漸變成市區河水的做法 */lp:'reflectedLight.indirectSpecular*=1.-uRefl*clamp(-vF.y,0.,1.);',out:'{float ct=clamp(-vF.y,0.,1.)*uRefl;if(ct>.03)gl_FragColor.a=.62-.6*ct;}',rough:'roughnessFactor=mix(.09,.75,gFo);',
   norm:`{vec2 q=vP;vec2 f=vec2(uWn)*uTime;float k=smoothstep(260.,20.,length(vWP-cameraPosition));vec2 b=texture2D(uNoise,q*.11-f*.03).rg+texture2D(uNoise,q*.37-f*.07).gb*.6-.8;normal=normalize(normal+(viewMatrix*vec4(b.x,0.,b.y,0.)).xyz*(.04+.06*vF.x)*k);}`}),{ro:0});m.userData.noH=1;}
// 坪林以下到新店溪：M.stream＝[{p:[[x,z,水位,半寬]…]}]，由上游往下游。河谷開挖在 hf.bin（data/work/bs_0101）
function plStream(){for(const q of M.stream||[]){const P=q.p,g=new GB({position:3,normal:3,aF:2,aP:2}),O=[-1,-.55,0,.55,1],n=P.length;let s=0,pv=null;
    for(let i=0;i<n;i++){const[x,z,y,hw]=P[i],a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l,sl=(a[2]-b[2])/l,e=Math.hypot(1,sl);if(i)s+=Math.hypot(x-P[i-1][0],z-P[i-1][1]);
      /* 兩側多鋪 6 m 藏進岸坡；坡度大的河段水淺、浪花多 */const W=hw+6,sh=clamp(.25+sl*26),v=O.map(o=>g.v({position:[x+nx*o*W,y,z+nz*o*W],normal:[dx/l*sl/e,1/e,dz/l*sl/e],aF:[sh,-clamp((i-n*.8)/(n*.15))],aP:[o*W,s]}));
      if(pv)for(let k=0;k<4;k++)g.quad(pv[k],pv[k+1],v[k+1],v[k]);pv=v}
    plWater(g,[1e7,1e7,1e7,1e7],[0,1]);
    // 溪石：坪林往下游 900 m，接續橋下的河灘
    const D=new KB(0,0,0),r=RNG(417);for(let i=0;i<Math.min(150,n-1);i++)for(let k=0;k<5;k++){const[x,z,y,hw]=P[i],a=P[i+1],l=Math.hypot(a[0]-x,a[1]-z)||1,o=(r()<.5?-1:1)*hw*r.r(.72,1.1),t=r.r(0,l),s_=r()<.08?r.r(1,1.8):r()<.4?r.r(.5,.95):r.r(.22,.5);if(r()<.35)continue;plRock(D,x+(a[0]-x)/l*t-(a[1]-z)/l*o,y-.05+(Math.abs(o)>hw*.95?.3:0),z+(a[1]-z)/l*t+(a[0]-x)/l*o,s_,['#8c877b','#a19b8d','#77736a','#6a675f'][r.i(0,3)],i*5+k)}D.done(520)}}
function plRiver(){const P=M.pl,g=new GB({position:3,normal:3,aF:2,aP:2}),[a,c]=[P.weir[0],P.weir.at(-1)],l=Math.hypot(c[0]-a[0],c[1]-a[1]);let nx=-(c[1]-a[1])/l,nz=(c[0]-a[0])/l;const inn=(R,x,z)=>ktIn(R,x,z);if(!inn(P.rv[1],(a[0]+c[0])/2+nx*6,(a[1]+c[1])/2+nz*6)){nx=-nx;nz=-nz}
  P.rv.forEach((R,k)=>{const V=R.slice(0,-1).map(p=>new T.Vector2(p[0],-p[1])),id=R.slice(0,-1).map(p=>g.v({position:[p[0],P.WL[k],p[1]],normal:[0,1,0],aF:[k,0],aP:[p[0],p[1]]}));for(const[i,j,m]of T.ShapeUtils.triangulateShape(V,[])){const s=(V[j].x-V[i].x)*(V[m].y-V[i].y)-(V[m].x-V[i].x)*(V[j].y-V[i].y);s>0?g.ix.push(id[i],id[j],id[m]):g.ix.push(id[i],id[m],id[j])}});
  {const e=.9,q=[[a[0],P.WL[0]+.02,a[1]],[c[0],P.WL[0]+.02,c[1]],[c[0]+nx*2.6,P.WL[1]-.05,c[1]+nz*2.6],[a[0]+nx*2.6,P.WL[1]-.05,a[1]+nz*2.6]].map(p=>g.v({position:p,normal:[nx*.5,.8,nz*.5],aF:[1,1],aP:[p[0],p[2]]}));const s=(c[0]-a[0])*nz-(c[1]-a[1])*nx;s<0?g.quad(q[0],q[1],q[2],q[3]):g.quad(q[3],q[2],q[1],q[0])}
  plWater(g,[a[0],a[1],c[0],c[1]],[nx,nz]);
  // 攔河堰
  const b=new KB(0,0,0),D=new KB(0,0,0);b.c('#8d8a80',.85).t(17,.9).bar([[a[0]-nx*.9,P.WL[1]-3,a[1]-nz*.9],[c[0]-nx*.9,P.WL[1]-3,c[1]-nz*.9]],1.7,P.WL[0]-P.WL[1]+2.94);
  // 溪石：下游岸邊與淺灘
  const r=RNG(908),R=P.rv[1],B=OCC.bb(R),br=mtAtS(plRib(),(P.B[0]+P.B[1])/2);let n=0;for(let i=0;i<16000&&n<900;i++){const x=r.r(Math.max(B[0],br[0]-430),B[2]),z=r.r(B[1],B[3]);if(!ktIn(R,x,z))continue;const d=ktDist(R,x,z),sh=sfF(x*.03,z*.03);if(d>5&&sh<.56||r()>(d<4?.95:d<7?.5:.6))continue;const s=r()<.07?r.r(1,1.9):r()<.4?r.r(.5,.95):r.r(.22,.5);n++;plRock(D,x,P.WL[1]-.05+(d<4?.3:0),z,s,['#8c877b','#a19b8d','#77736a','#6a675f'][r.i(0,3)],i)}
  b.done();D.done(520)}

// ── 橋
function plBridges(){const P=M.pl,r=plRib(),b=new KB(0,0,0),D=new KB(0,0,0),G=new KB(0,0,0),[s0,s1]=P.B,L=s1-s0,w=r.w;
  // 坪林橋：混凝土梁橋，藍色波浪欄杆（街景 2026-10）
  const N=Math.round(L/3),Q=Array.from({length:N+1},(_,i)=>mtAtS(r,lerp(s0-3,s1+3,i/N))),sec=(C,o)=>b.sweep(Q,C,o);
  b.c('#8f8b82',.88).t(17,1.1);sec([[-6.5,-.95],[6.5,-.95],[6.5,-.32],[-6.5,-.32]],{cap:1});for(const o of[-3.9,-1.3,1.3,3.9])b.sweep(Q,[[o-.35,-2.1],[o+.35,-2.1],[o+.35,-.74],[o-.35,-.74]],{cap:1});
  for(const sd of[-1,1]){const O=(a,c)=>sd>0?[a,c]:[-c,-a];let[u,v]=O(w-.06,6.3);b.c('#5b5b59',.92).t(0);sec([[u,-.36],[v,-.36],[v,-.03],[u,-.03]]);[u,v]=O(6.2,6.6);b.c('#a89c86',.85).t(17,.6);sec([[u,-.5],[v,-.5],[v,.46],[u,.46]],{cap:1});
    for(let i=0;i<N;i++){const a=Q[i],c=Q[i+1],o=6.4*sd,m=(q,k)=>[q[0]+q[3]*(o+k),q[2]+q[4]*(o+k)];b.wall(sd>0?[m(a,-.2),m(c,-.2),m(c,.2),m(a,.2)]:[m(a,-.2),m(a,.2),m(c,.2),m(c,-.2)],Math.min(a[1],c[1])+.02,Math.max(a[1],c[1])+1.25)}
    const M_=Math.round(L/2.4);for(let i=0;i<=M_;i++){const q=mtAtS(r,lerp(s0-3,s1+3,i/M_)),x=q[0]+q[3]*6.4*sd,z=q[2]+q[4]*6.4*sd,ry=-Math.atan2(-q[3],q[4]),big=i%6===0;D.c(big?'#7b7468':'#2f4a6e',.6).t(0).box(x,q[1]+.4,z,big?.34:.09,big?1.05:.86,big?.34:.09,ry);if(big)plRock(D,x,q[1]+1.5,z,.26,'#9a9488',i)}
    [['#2c6aa3',.62],['#58a8b8',.78],['#a9c9cf',.94],['#2f7f94',1.10]].forEach(([c,h],k)=>{const W=[];const m=Math.round(L/.6);for(let i=0;i<=m;i++){const s=lerp(s0-3,s1+3,i/m),q=mtAtS(r,s);W.push([q[0]+q[3]*6.4*sd,q[1]+h+Math.sin(s*2.1+k*1.7)*.055,q[2]+q[4]*6.4*sd])}D.c(c,.45).t(0).bar(W,.05,.075)})}
  for(const t of[.13,.32,.5,.68,.87]){const q=mtAtS(r,lerp(s0,s1,t)),gy=GND.terr(q[0],q[2]),y0=Math.min(gy,P.WL[1])-1.5,ry=-Math.atan2(q[4],q[3]);if(q[1]-gy<2.6)continue;b.c('#938f86',.88).t(17,1).box(q[0],y0,q[2],8.2,q[1]-2.75-y0,1.5,ry);b.box(q[0],q[1]-2.8,q[2],10.6,.72,1.9,ry);b.zone(b.rect(0,0,.1,.1),0,.1)}
  b.zone(Q.map(q=>[q[0]+q[3]*6.6,q[2]+q[4]*6.6]).concat([...Q].reverse().map(q=>[q[0]-q[3]*6.6,q[2]-q[4]*6.6])),Q[0][1]-2.8,Q[0][1]-.8);
  // 坪林拱橋：淺藍色下承式鋼拱
  {const s=P.st.filter(q=>q.n==='坪林拱橋')[0];if(s){const A=s.p[0],C=s.p.at(-1),l=Math.hypot(C[0]-A[0],C[1]-A[1]),tx=(C[0]-A[0])/l,tz=(C[1]-A[1])/l,nx=-tz,nz=tx,yb=(A[2]+C[2])/2,hw=s.w/2,at=(t,o,y)=>[lerp(A[0],C[0],t)+nx*o,y,lerp(A[1],C[1],t)+nz*o],yd=t=>lerp(A[2],C[2],t),t0=.13,t1=.87,BL='#79b2dd',H=13.5,h=u=>4*u*(1-u)*H;
    for(const sd of[-1,1]){const X=[],n=36;for(let i=0;i<=n;i++){const u=i/n,p=at(lerp(t0,t1,u),sd*(hw+.95-h(u)/H*1.5),yd(u)-.6+h(u));X.push([...p,nx,nz])}G.c(BL,.4).t(0).sweep(X,[[-.42,-.6],[.42,-.6],[.42,.6],[-.42,.6]],{cap:1});
      for(let i=3;i<n-2;i+=3){const p=X[i],q=at(lerp(t0,t1,i/n),sd*(hw+.95),yd(i/n));if(p[1]-q[1]>1.4)G.c('#a9cbe4',.4).tube([[q[0],q[1],q[2]],[p[0],p[1]-.5,p[2]]],.055,6)}
      const E=[at(t0-.02,sd*(hw+.95),yd(t0)),at(t1+.02,sd*(hw+.95),yd(t1))];G.c(BL,.42).sweep([[...E[0],nx,nz],[...E[1],nx,nz]],[[-.36,-1.35],[.36,-1.35],[.36,.16],[-.36,.16]],{cap:1});
      for(const e of[at(t0,sd*(hw+.95),yd(t0)),at(t1,sd*(hw+.95),yd(t1))])b.c('#9aa0a0',.85).t(17,.9).box(e[0],e[1]-1.5,e[2],3.4,3.0,1.5,-Math.atan2(tz,tx));
      // 欄杆：灰綠色橫桿；兩端停在橫交街道的路緣外，不可伸進路口
      const hit=u=>{const p=at(u,sd*(hw+.3),0);return P.st.some(q=>q!==s&&q.p.some((c,i)=>{if(!i)return 0;const a=q.p[i-1],dx=c[0]-a[0],dz=c[1]-a[1],t=clamp(((p[0]-a[0])*dx+(p[2]-a[1])*dz)/(dx*dx+dz*dz||1));return Math.hypot(a[0]+dx*t-p[0],a[1]+dz*t-p[2])<q.w/2+1.2}))};let ra=0,rb=1;while(ra<.3&&hit(ra))ra+=.004;while(rb>.7&&hit(rb))rb-=.004;
      for(const y of[.42,.78,1.12])D.c('#7d8f88',.5).t(0).bar([at(ra,sd*(hw+.25),yd(ra)+y),at(rb,sd*(hw+.25),yd(rb)+y)],.06,.06);const m=Math.round(l*(rb-ra)/2.2);for(let i=0;i<=m;i++){const u=lerp(ra,rb,i/m),p=at(u,sd*(hw+.25),yd(u));D.box(p[0],p[1]-.1,p[2],.07,1.28,.07)}
      const a=at(ra,sd*hw+.02*sd,0),c=at(rb,sd*hw+.02*sd,0),a2=at(ra,sd*(hw+.4),0),c2=at(rb,sd*(hw+.4),0),W=[a,c,c2,a2].map(p=>[p[0],p[2]]);b.wall(sd>0?W:W.reverse(),yb-1,yb+1.3)}
    for(let i=0;i<5;i++){const u=.26+i*.12,p=at(lerp(t0,t1,u),0,yd(u)-.35+h(u));G.c(BL,.42).t(0).box(p[0],p[1],p[2],.5,.42,2*(hw+.95-h(u)/H*1.5),-Math.atan2(tz,tx))}
    b.c('#8f8b82',.88).t(17,1.1);{const E=[at(0,0,yd(0)),at(1,0,yd(1))];b.sweep(E.map(p=>[...p,nx,nz]),[[-hw-.3,-.95],[hw+.3,-.95],[hw+.3,-.10],[-hw-.3,-.10]],{cap:1})}
    for(const t of[t0,t1]){const p=at(t,0,yd(t)),y0=Math.min(GND.terr(p[0],p[2]),P.WL[0])-2;b.box(p[0],y0,p[2],2.2,p[1]-1-y0,2*hw+3.4,-Math.atan2(tz,tx))}}}
  // 坪林舊橋：多跨混凝土拱，現為人行橋
  {const s=P.br.filter(q=>q.n==='坪林舊橋')[0];if(s){const A0=s.p[0],C0=s.p.at(-1),l0=Math.hypot(C0[0]-A0[0],C0[1]-A0[1]),e=5/l0,A=[lerp(A0[0],C0[0],-e),lerp(A0[1],C0[1],-e)],C=[lerp(A0[0],C0[0],1+e),lerp(A0[1],C0[1],1+e)],l=l0+10,ux=(C[0]-A[0])/l,uz=(C[1]-A[1])/l,y=Math.max(96.2,Math.min(GND.terr(A[0],A[1]),GND.terr(C[0],C[1]))+.25),n=6,sp=l/n,hw=1.9;
    b.push(A[0],y,A[1],-Math.atan2(uz,ux));D.push(A[0],y,A[1],-Math.atan2(uz,ux));b.c('#a39d90',.9).t(17,.9);const yb=P.WL[1]-y-1.5;
    for(let k=0;k<n;k++){const x0=k*sp+1.1,x1=(k+1)*sp-1.1,m=14,Y=i=>{const u=2*i/m-1;return-1.1-4.4*(1-Math.sqrt(Math.max(0,1-u*u)))};for(let i=0;i<m;i++){const xa=lerp(x0,x1,i/m),xb=lerp(x0,x1,(i+1)/m),ya=Y(i),yc=Y(i+1);b.quad([xa,ya,hw],[xb,yc,hw],[xb,-.02,hw],[xa,-.02,hw]).quad([xb,yc,-hw],[xa,ya,-hw],[xa,-.02,-hw],[xb,-.02,-hw]).quad([xa,ya,-hw],[xb,yc,-hw],[xb,yc,hw],[xa,ya,hw])}
      if(k)b.box(k*sp,yb,0,2.2,-yb-.02,2*hw)}
    b.box(.55,yb,0,1.1,-yb-.02,2*hw).box(l-.55,yb,0,1.1,-yb-.02,2*hw);b.c('#b4ada0',.88).t(2,1.2).box(l/2,-.03,0,l,.1,2*hw+.2);
    for(const sd of[-1,1]){b.c('#c0b9ab',.85).t(0).box(l/2,.92,sd*hw,l,.16,.26).box(l/2,.07,sd*hw,l,.16,.3);const m=Math.round(l/1.5);for(let i=0;i<=m;i++)D.c('#b9b2a4',.88).t(0).box(l*i/m,.2,sd*hw,i%4?.16:.34,i%4?.74:1.15,.22);b.wall(b.rect(l/2,sd*hw,l,.3),-.4,1.1)}
    b.zone(b.rect(l/2,0,l,3.9),-6,-.1);b.pop();D.pop()}}
  b.done();G.done();D.done(360)}

// ── 叉路口綠島：坪林商圈招牌與大茶壺（街景 2026-01）
function plFork(){const f=M.pl.fork,r=plRib(),b=new KB(0,0,0),D=new KB(0,0,0),G=new KB(0,0,0);if(!f)return;let k=0,bd=1e9;for(let s=M.pl.TW[0];s<M.pl.B[0];s+=1){const q=mtAtS(r,s),d=Math.hypot(q[0]-f[0],q[2]-f[1]);if(d<bd){bd=d;k=s}}const q=mtAtS(r,k),ry=Math.atan2(-q[4],-q[3])+PI/2,w=clamp(f[4]*.5,1.3,2.4),y=f[2];
  // 局部 +x 沿公路往東（來車由西邊看到招牌）
  const tx=q[4],tz=-q[3],a=-Math.atan2(tx*(mtAtS(r,k+3)[0]-q[0])+tz*(mtAtS(r,k+3)[2]-q[2])<0?-tz:tz,tx*(mtAtS(r,k+3)[0]-q[0])+tz*(mtAtS(r,k+3)[2]-q[2])<0?-tx:tx);
  for(const e of[b,D,G])e.push(f[0],y,f[1],a);const E=Array.from({length:24},(_,i)=>{const t=-i/24*TAU;return[3.2+Math.cos(t)*4.6,Math.sin(t)*w]});b.c('#b9b5aa',.8).t(17,.6).prism(E,-.6,.42);ktFl(G,1);G.prism(E.map(p=>[(p[0]-3.2)*.9+3.2,p[1]*.84]),.3,.62);for(let i=0;i<7;i++)ktBush(G,-.2+i*1.15,(i%2?-.5:.5)*w*.8,ktBall(.42+.12*(i%3)).map(e=>[e[0],e[1]+.45]),i%3,i%2?'#d7e6b8':'#e8b9a0');
  b.c('#7b6a55',.9).t(17,.8).prism(E.map(p=>[(p[0]-3.2)*.32+1.1,p[1]*.6]),.4,1.35);b.push(1.1,1.33,0,PI,.27);plPot(b);b.pop();
  b.c('#5a1f18',.6).t(0);for(const u of[-w*.72,w*.72])b.box(4.1,.4,u,.16,3.1,.16);b.box(4.1,2.55,0,.14,1.0,w*2);ltText(b,'pl_biz',4.0,3.05,0,w*1.8,-PI/2,.8);ltText(b,'pl_biz',4.2,3.05,0,w*1.8,PI/2,.8);ktTight(b,E,-.5,3.4);for(const e of[b,D,G])e.pop();b.done();G.done(260)}

// ── 茶業博物館：白牆、灰黑瓦的閩式院落；輪廓依分棟建物框
function plMuseum(){const P=M.pl,pd=P.pads.find(q=>q.n==='mus');if(!pd||!P.mus?.length)return;const b=new KB(0,0,0),D=new KB(0,0,0),y=pd.y;let mx=null;
  {const H=[];for(const q of P.mus){const[x,z,w,d,a]=q.r;for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const X=u*(w/2+4),Z=v*(d/2+4);H.push([x+X*Math.cos(a)+Z*Math.sin(a),z-X*Math.sin(a)+Z*Math.cos(a)])}}H.sort((a,c)=>a[0]-c[0]||a[1]-c[1]);const cr=(o,a,c)=>(a[0]-o[0])*(c[1]-o[1])-(a[1]-o[1])*(c[0]-o[0]),hf=A=>{const o=[];for(const p of A){while(o.length>1&&cr(o.at(-2),o.at(-1),p)<=0)o.pop();o.push(p)}o.pop();return o},Q=[...hf(H),...hf([...H].reverse())];ktPave(b,Q,y+.10,'#a59c8c',1.4,2);b.c('#8f8b82',.9).t(17,.8).prism(Q.slice().reverse(),y-2.5,y+.08,{cap:0})}
  for(const q of P.mus){const[x,z,w,d,a]=q.r;if(!mx||w*d>mx.r[2]*mx.r[3])mx=q;const h=w*d>300?7.2:4.1;b.push(x,y,z,a);D.push(x,y,z,a);b.c('#d9d5ca',.88).t(0).prism(b.rect(0,0,w-1.2,d-1.2),-1.5,h);b.c('#7d7468',.9).t(4).prism(b.rect(0,0,w-1.1,d-1.1),-1.5,.95,{cap:0});
    syRoof(b,-w/2+.4,-d/2+.4,w/2-.4,d/2-.4,h,Math.min(d,w)*.26,{ov:.9,col:'#3c3d3f',tw:.3,fc:'#4a3a2c'});
    for(const sd of[-1,1]){const n=Math.max(2,Math.floor(w/3.4));for(let i=0;i<n;i++)for(let f=0;f<(h>6?2:1);f++){const u=(i+.5)/n*(w-1.6)-(w-1.6)/2;D.c('#4b3524',.6).t(0).box(u,1.0+f*3.3,sd*(d/2-.58),1.7,1.75,.12);D.c('#20282a',.15).box(u,1.12+f*3.3,sd*(d/2-.54),1.42,1.5,.1);for(const e of[-.35,0,.35])D.c('#4b3524',.6).box(u+e,1.12+f*3.3,sd*(d/2-.48),.06,1.5,.05)}}
    ktTight(b,b.rect(0,0,w-1.2,d-1.2),-1.5,h+2);b.pop();D.pop()}
  {const[x,z,w,d,a]=mx.r,r=plRib();let q=null,bd=1e9;for(let s=M.pl.B[1];s<M.pl.B[1]+400;s+=2){const p=mtAtS(r,s),e=Math.hypot(p[0]-x,p[2]-z);if(e<bd){bd=e;q=p}}const v=(q[0]-x)*Math.sin(a)+(q[2]-z)*Math.cos(a)>0?1:-1;b.push(x,y,z,a+(v<0?PI:0));b.c('#cfc6b2',.8).t(0).box(0,5.0,d/2-.55,9.4,1.7,.18);ltText(b,'pl_mus',0,5.85,d/2-.4,8.6,0,.3);b.pop()}
  b.done();D.done(420)}

// ── 國小、國中操場
function plField(){const b=new KB(0,0,0);for(const q of M.pl.pads){if(q.n==='mus')continue;const[x,z,w,d,a]=q.r,st=(L,R,n=14)=>{const o=[];for(let i=0;i<=n;i++){const t=PI/2-i/n*PI;o.push([L+Math.cos(t)*R,Math.sin(t)*R])}for(let i=0;i<=n;i++){const t=-PI/2-i/n*PI;o.push([-L+Math.cos(t)*R,Math.sin(t)*R])}return o},R=d*.40,L=Math.max(2,w/2-R-2);b.push(x,q.y,z,a);
  b.c('#9a4238',.92).t(0).prism(st(L,R),-.6,.10);b.c(q.n==='elem'?'#8d7a4c':'#5f7f3e',.95).t(q.n==='elem'?0:20,1).cap(st(L,R*.66),.115);const cw=q.n==='elem'?[Math.min(26,L*1.7),R*.95]:[Math.min(24,L*1.2),R*.8];b.c(q.n==='elem'?'#34549a':'#3f7d5c',.85).t(0).cap(b.rect(0,0,...cw),.14);b.c('#e8e8e2',.8);const X=cw[0]/2-.6,Z=cw[1]/2-.6;b.bar([[-X,.142,-Z],[X,.142,-Z],[X,.142,Z],[-X,.142,Z],[-X,.142,-Z]],.08,.006).bar([[0,.142,-Z],[0,.142,Z]],.08,.006);for(let k=1;k<4;k++){const S=st(L,R-k*R*.34/4);b.bar([...S,S[0]].map(p=>[p[0],.102,p[1]]),.06,.006)}
  for(const s of[-1,1]){b.c('#c7ccce',.5).cyl(s*(X+1),.1,0,.09,.09,3.2,10).box(s*(X+.3),2.7,0,.06,1.05,1.8);b.c('#d2472c',.5).box(s*(X-.05),2.95,0,.45,.04,.45)}b.zone(st(L,R),0,2.6);b.pop()}b.done()}

// ── 山區與坪林的房屋細部：浪板斜屋頂、頂樓加蓋、水塔、店面雨遮、下坡側基座
// 多邊形內縮（頂點沿兩側法線平均）；太窄就放棄
function ktInset(P,k){const n=P.length,a=T.ShapeUtils.area(P.map(p=>new T.Vector2(p[0],p[1]))),s=a<0?-1:1,Q=P.map((p,i)=>{const q=P[(i+n-1)%n],r=P[(i+1)%n],e=(u,v)=>{const x=v[0]-u[0],z=v[1]-u[1],l=Math.hypot(x,z)||1;return[-z/l*s,x/l*s]},m=e(q,p),o=e(p,r),d=1+m[0]*o[0]+m[1]*o[1],f=k/Math.max(.35,d);return[p[0]+(m[0]+o[0])*f,p[1]+(m[1]+o[1])*f]});return Math.abs(T.ShapeUtils.area(Q.map(p=>new T.Vector2(p[0],p[1]))))>Math.abs(a)*.4?Q:null}
function lmHillBld(){const G=new Map(),SG=M.pl?.TW?plRib():null;let n=0;const OK=new Set();for(const o of WD.blds)if(o.zn===3)OK.add(o.P[0][0]*1e4+o.P[0][1]);for(const B of M.bld){if(B[10]!==3)continue;const c=B[6],m=c.length/2,P=[];for(let i=0;i<m;i++)P.push([c[i*2]/10,c[i*2+1]/10]);if(!OK.has(P[0][0]*1e4+P[0][1]))continue;/* 沒放進遊戲的房屋不做細部 */const by=B[7]/10,fs=B[5],sh=/[23]/.test(fs),fh=B[1]/100,H=by+(sh?4.25:0)+(B[0]-(sh?1:0))*fh,k=(Math.floor(P[0][0]/420))+','+Math.floor(P[0][1]/420);let g=G.get(k);if(!g)G.set(k,g=[new KB(0,0,0),new KB(0,0,0)]);const[b,D]=g,cx=P.reduce((a,p)=>a+p[0],0)/m,cz=P.reduce((a,p)=>a+p[1],0)/m,h1=hash2(P[0][0],P[0][1]),h2_=hash2(P[0][1],P[0][0]+3),h3=hash2(cx,cz);
    const rc='#'+(B[8]||0x8a8a86).toString(16).padStart(6,'0'),A=Math.abs(T.ShapeUtils.area(P.map(p=>new T.Vector2(p[0],p[1])))),CW=[...P].reverse();
    // 基座
    let lo=1e9;for(let i=0;i<m;i++){const a=P[i],q=P[(i+1)%m];for(let t=0;t<1;t+=.34)lo=Math.min(lo,GND.terr(lerp(a[0],q[0],t),lerp(a[1],q[1],t)))}if(lo<by-.2){b.c('#8b877d',.9).t(17,.9);const q0=ktInset(CW,.05);if(q0&&!OCC.hit(q0,lo-.6,by-.24,'b',.015))b.prism(q0,lo-.6,by-.24);
      // 緊貼下坡鄰棟、整塊基座放不下時，改沿外牆逐段補牆腳，被鄰棟貼住的那段本來就看不到
      else for(let i=0;i<m;i++){const a=CW[i],q=CW[(i+1)%m],l=Math.hypot(q[0]-a[0],q[1]-a[1]);if(l<.5)continue;const tx=(q[0]-a[0])/l,tz=(q[1]-a[1])/l,c=Math.max(1,Math.round(l/2));for(let k=0;k<c;k++){const u=lerp(.06,l-.06,k/c),v=lerp(.06,l-.06,(k+1)/c),R=sg=>[[a[0]+tx*u-tz*.05*sg,a[1]+tz*u+tx*.05*sg],[a[0]+tx*v-tz*.05*sg,a[1]+tz*v+tx*.05*sg],[a[0]+tx*v-tz*.3*sg,a[1]+tz*v+tx*.3*sg],[a[0]+tx*u-tz*.3*sg,a[1]+tz*u+tx*.3*sg]],r0=R(1),r1=ktIn(CW,...r0[2])?r0:R(-1),y0=Math.min(GND.terr(r1[0][0],r1[0][1]),GND.terr(r1[1][0],r1[1][1]))-.5;if(y0>by-.5||OCC.hit(r1,y0,by-.24,'b',.015))continue;const V=r1.map(p=>new T.Vector2(p[0],p[1])),C0=CW.map(p=>new T.Vector2(p[0],p[1]));b.prism(T.ShapeUtils.area(V)*T.ShapeUtils.area(C0)>0?r1:r1.reverse(),y0,by-.24)}}}
    // 最長邊為屋脊方向的外接矩形
    let e=0,el=0;for(let i=0;i<m;i++){const q=P[(i+1)%m],l=Math.hypot(q[0]-P[i][0],q[1]-P[i][1]);if(l>el){el=l;e=i}}const q=P[(e+1)%m],ux=(q[0]-P[e][0])/el,uz=(q[1]-P[e][1])/el;let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const p of P){const u=(p[0]-cx)*ux+(p[1]-cz)*uz,v=-(p[0]-cx)*uz+(p[1]-cz)*ux;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}const W=u1-u0,d=v1-v0,ry=-Math.atan2(uz,ux),X=cx+ux*(u0+u1)/2-uz*(v0+v1)/2,Z=cz+uz*(u0+u1)/2+ux*(v0+v1)/2,rect=A/(W*d);
    b.push(X,0,Z,ry);D.push(X,0,Z,ry);const flat=rect<.8||A>700||h1>.80,rib=.22,up=h1<.30&&B[0]>1?2.2:0,y0=H+1.0+up,rs=Math.max(.5,Math.min(d*.17,1.6));
    // 屋頂不可插進隔壁較高的樓：先查占位，放不下就內縮，仍放不下維持平屋頂（水塔、天線由市區共用的屋頂設備擺放）
    let ins=-1;if(!flat)for(const k of[.02,.25,.55]){const c=Math.cos(ry),s=Math.sin(ry),R=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{const x=u*(W/2-k),z=v*(d/2-k);return[X+x*c+z*s,Z-x*s+z*c]});if(!OCC.hit(R,H+.05,y0+rs,'bl',.03)){ins=k;OCC.put(R,H-1,y0+rs,'l');break}}
    if(ins>=0){const hw=W/2-ins,hd=d/2-ins,one=h3<.3,p=one?[[-hd,y0+.02],[hd,y0+rs*.8]]:[[-hd,y0+.02],[0,y0+rs],[hd,y0+.02]];
      // 浪板頂面、底面、山牆；up 為頂樓加蓋，四周半截鐵皮
      for(let i=0;i<p.length-1;i++){const[z0,ya]=p[i],[z1,yb]=p[i+1];b.c(rc,.5).t(23,rib).quad([hw,ya,z0],[-hw,ya,z0],[-hw,yb,z1],[hw,yb,z1]);b.c('#5d5c58',.8).t(0).quad([-hw,ya-.06,z0],[hw,ya-.06,z0],[hw,yb-.06,z1],[-hw,yb-.06,z1])}
      for(const s of[-1,1]){const x=s*hw,F=p.map(v=>[x,v[1],v[0]]),lw=y0-.02;b.c('#a5a49c',.62).t(23,rib);for(let i=0;i<p.length-1;i++){const a=F[i],c_=F[i+1],o=[x,lw,a[2]],r=[x,lw,c_[2]];s>0?b.quad(r,o,a,c_):b.quad(o,r,c_,a)}}
      if(one){const z=hd,yy=p[1][1];b.quad([-hw,y0-.02,z],[hw,y0-.02,z],[hw,yy,z],[-hw,yy,z])}
      if(up){const cw=['#9aa6a0','#b3aa98','#8e9aa6','#a7a59c'][h2_*4|0],y1=y0-.02,yb=H+.98;for(const[a,c_,k_]of[[[-hw,hd],[hw,hd],0],[[hw,hd],[hw,-hd],1],[[hw,-hd],[-hw,-hd],0],[[-hw,-hd],[-hw,hd],1]]){const op=!k_&&h2_>.4;b.c(cw,.6).t(23,rib).quad([a[0],yb,a[1]],[c_[0],yb,c_[1]],[c_[0],op?yb+1:y1,c_[1]],[a[0],op?yb+1:y1,a[1]]);b.quad([c_[0]*.995,yb,c_[1]*.99],[a[0]*.995,yb,a[1]*.99],[a[0]*.995,op?yb+1:y1,a[1]*.99],[c_[0]*.995,op?yb+1:y1,c_[1]*.99])}const t=Math.max(1,Math.round(W/3));D.c('#7d8180',.5).t(0);for(let i=0;i<=t;i++)for(const s of[-1,1])D.box(lerp(-hw+.1,hw-.1,i/t),yb,s*(hd-.1),.1,y1-yb,.1)}}
    b.pop();D.pop();
    // 店面雨遮與直式招牌
    for(let i=0;i<m;i++){if(fs[i]!=='2'&&fs[i]!=='3')continue;const a=P[i],q=P[(i+1)%m],l=Math.hypot(q[0]-a[0],q[1]-a[1]);if(l<2.6)continue;const nx=(q[1]-a[1])/l,nz=-(q[0]-a[0])/l,mx=(a[0]+q[0])/2,mz=(a[1]+q[1])/2,r=Math.atan2(nx,nz);b.push(mx,by,mz,r);D.push(mx,by,mz,r);const hh=hash2(mx,mz),dp=1.5,C=['#2f7d5b','#3a6ea0','#a9a59b','#b04a36','#c9c4b6'][hh*5|0];
      const oc=(x0,x1,y0,y1,z1)=>{const c=Math.cos(r),s=Math.sin(r),R=[[x0,.08],[x1,.08],[x1,z1],[x0,z1]].map(([x,z])=>[mx+x*c+z*s,mz-x*s+z*c]);if(OCC.hit(R,by+y0,by+y1,'blrpta',.03)||laneHit(R,.02))return 0;OCC.put(R,by+y0,by+y1,'l');return 1};
      if(hh<.72&&oc(-l/2+.08,l/2-.08,2.7,3.14,dp)){const w=l/2-.1;b.c(C,.55).t(23,.2).quad([-w,2.95,dp],[w,2.95,dp],[w,3.14,.06],[-w,3.14,.06]);b.c('#6b6a66',.8).t(0).quad([w,2.92,dp],[-w,2.92,dp],[-w,3.10,.06],[w,3.10,.06]);D.c('#8a8d8c',.5).t(0).bar([[-w,2.88,dp],[w,2.88,dp]],.05,.09);for(const s of[-1,1])D.tube([[s*(w-.1),2.9,dp-.05],[s*(w-.1),2.72,.1]],.022,5)}
      if(M.pl&&SG&&cx>2700&&cx<3260&&cz>5500&&cz<6000&&hash2(mz,mx)<.34&&B[0]>1&&oc((l/2-.5)*(hh<.5?-1:1)-.1,(l/2-.5)*(hh<.5?-1:1)+.1,4,7.2,1.02)){const k='pl_s'+(hash2(mx+5,mz)*PL_SG.length|0),y=5.6,x=(l/2-.5)*(hh<.5?-1:1);D.c('#6f7374',.5).t(0).box(x,y-1.55,.62,.12,3.1,.76);for(const s of[-1,1])ltText(D,k,x+s*.066,y,.62,.72,s*PI/2,.9,3.05);D.box(x,y+1.2,.15,.06,.06,.3).box(x,y-1.2,.15,.06,.06,.3)}
      b.pop();D.pop()}
    n++}
  for(const[b,D]of G.values()){b.done(900);D.done(260)}WD.hillN=n;if(SG){plApron();plBank()}}
// 河岸街道：路緣高出河坡的地方補堤岸擋土牆與灰色金屬欄杆（街景 24.93640,121.71250）
function plBank(){const P=M.pl,b=new KB(0,0,0),D=new KB(0,0,0),all=[...P.st,...P.br],near=(x,z,me)=>all.some(s=>s!==me&&s.p.some((c,i)=>{if(!i)return 0;const a=s.p[i-1],dx=c[0]-a[0],dz=c[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1));return Math.hypot(a[0]+dx*t-x,a[1]+dz*t-z)<(s.w||3.8)/2+.35}));let len=0;
  for(const s of P.st){if(s.b)continue;const L=[];for(let i=1;i<s.p.length;i++){const a=s.p[i-1],c=s.p[i],n=Math.max(1,Math.round(Math.hypot(c[0]-a[0],c[1]-a[1])/1.1));for(let k=0;k<n;k++)L.push([0,1,2].map(j=>lerp(a[j],c[j],k/n)))}L.push(s.p.at(-1));const hw=s.w/2;
    for(const sd of[-1,1]){const pt=(i,o)=>{const n=drvN(L,i);return[L[i][0]+n[0]*sd*(hw+o),L[i][1]+n[1]*sd*(hw+o)]},ok=L.map((p,i)=>{const[x,z]=pt(i,.3),e=.1;return !near(x,z,s)&&p[2]-GND.terr(x,z)>.55&&!OCC.hit([[x-e,z-e],[x+e,z-e],[x+e,z+e],[x-e,z+e]],p[2]-.5,p[2]+1,'b',0)});
      for(let i=1;i<ok.length-1;i++)if(!ok[i]&&ok[i-1]){let k=i;while(k<ok.length&&!ok[k])k++;if(k<ok.length&&k-i<5&&!L.slice(i,k).some((_,u)=>near(...pt(i+u,.3),s)))for(let u=i;u<k;u++)ok[u]=true}
      for(let i=0;i<L.length;i++){if(!ok[i])continue;let k=i;while(k+1<L.length&&ok[k+1])k++;if(k-i<3){i=k;continue}const R=[];let hi=0;for(let u=i;u<=k;u++){const c=pt(u,.45),f=GND.terr(c[0],c[1]);R.push({a:pt(u,-.02),c,y:L[u][2],f:Math.min(f,L[u][2]-.4)-.7});hi=Math.max(hi,L[u][2]-f)}
        const Q=(p,q,r,t)=>sd>0?b.quad(p,q,r,t):b.quad(q,p,t,r);for(let u=1;u<R.length;u++){const p=R[u-1],q=R[u];b.c('#8f8b82',.9).t(17,.8);Q([q.c[0],q.f,q.c[1]],[p.c[0],p.f,p.c[1]],[p.c[0],p.y+.1,p.c[1]],[q.c[0],q.y+.1,q.c[1]]);b.c('#aaa69b',.85).t(0);Q([p.a[0],p.y+.1,p.a[1]],[q.a[0],q.y+.1,q.a[1]],[q.c[0],q.y+.1,q.c[1]],[p.c[0],p.y+.1,p.c[1]]);Q([p.a[0],p.y-.02,p.a[1]],[q.a[0],q.y-.02,q.a[1]],[q.a[0],q.y+.1,q.a[1]],[p.a[0],p.y+.1,p.a[1]])}
        if(hi>1){len+=(k-i)*1.1;const C='#8b9291',m=R.map((r,u)=>{const g=pt(i+u,.22);return[g[0],r.y+.1,g[1]]});D.c(C,.45).t(8);for(const[h,w]of[[1.05,.07],[.16,.045]])D.bar(m.map(g=>[g[0],g[1]+h,g[2]]),w,w);for(let u=0;u<m.length;u++){const g=m[u],q=m[Math.min(u+1,m.length-1)],r=-Math.atan2(q[2]-g[2],q[0]-g[0]);if(u%2===0||u===m.length-1)D.box(g[0],g[1]-.05,g[2],.08,1.14,.08,r);if(u<m.length-1)for(let e=1;e<5;e++)D.box(lerp(g[0],q[0],e/5),lerp(g[1],q[1],e/5)+.16,lerp(g[2],q[2],e/5),.025,.88,.025,r)}
          for(let u=0;u<R.length-1;u+=4){const v=Math.min(R.length-1,u+4),W=[pt(i+u,.05),pt(i+v,.05),pt(i+v,.4),pt(i+u,.4)];b.wall(sd>0?W:W.reverse(),Math.min(R[u].y,R[v].y)-1,Math.max(R[u].y,R[v].y)+1.2)}}
        i=k}}}
  WD.bankL=len;b.done(700);D.done(200)}
// 街道、路肩到房屋之間的騎樓前鋪面：貼到牆邊為止，碰到別條路或河岸就收掉；老街（坪林街）是石板
function plApron(){const P=M.pl,r=plRib(),b=new KB(0,0,0),MX=3.4,S=P.st.filter(s=>!s.b),dl=(L,x,z)=>{let m=1e9;for(let i=1;i<L.length;i++){const a=L[i-1],c=L[i],dx=c[0]-a[0],dz=c[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1));m=Math.min(m,Math.hypot(a[0]+dx*t-x,a[1]+dz*t-z))}return m},H=[];for(let s=P.TW[0]-6;s<P.TW[1]+6;s+=3){const q=mtAtS(r,s);H.push([q[0],q[2],q[1]])}
  const lines=S.filter(s=>['坪林街','國中路','水柳腳路'].includes(s.n)).map(s=>({L:s.p,w:s.w/2,me:s,t:s.n==='坪林街'?2:17}));lines.push({L:H.filter((_,i)=>P.TW[0]-6+i*3>P.ap[0]&&P.TW[0]-6+i*3<P.ap[1]),w:r.w+2.65,me:null,t:17,dy:-.035});
  const bad=(x,z,y,me)=>{const e=.06;if(OCC.hit([[x-e,z-e],[x+e,z-e],[x+e,z+e],[x-e,z+e]],y+.3,y+1,'b',0))return 1;for(const s of S)if(s!==me&&dl(s.p,x,z)<s.w/2+.1)return 1;if(me&&dl(H,x,z)<r.w+2.75)return 1;return Math.abs(GND.terr(x,z)-y)>.75||P.rv.some(R=>ktDist(R,x,z)<3)};
  for(const q of lines){const L=[];for(let i=1;i<q.L.length;i++){const a=q.L[i-1],c=q.L[i],n=Math.max(1,Math.round(Math.hypot(c[0]-a[0],c[1]-a[1])/.75));for(let k=0;k<n;k++)L.push([0,1,2].map(j=>lerp(a[j],c[j],k/n)))}b.c(q.t===2?'#8f887a':'#9a968c',.9).t(q.t,q.t===2?1.1:1.6);
    for(const sd of[-1,1]){let pr=null;const O=L.map((p,i)=>{const n=drvN(L,i);let o=0;for(let k=.25;k<=MX;k+=.25){if(bad(p[0]+n[0]*sd*(q.w+k),p[1]+n[1]*sd*(q.w+k),p[2],q.me))break;o=k}return o});L.forEach((p,i)=>{const n=drvN(L,i),o=Math.min(O[Math.max(0,i-1)],O[i],O[Math.min(L.length-1,i+1)])-.05,y=p[2]-.02+(q.dy||0),at=k=>[p[0]+n[0]*sd*(q.w+k),0,p[1]+n[1]*sd*(q.w+k)],c=o>.3?[0,.5,1].map(f=>{const v=at(f*(o-.04)-(f?0:.06));v[1]=f?Math.max(y-.05*f,GND.terr(v[0],v[2])+.03):y;return v}):null;
      if(c){const e=at(o-.04+.02);e[1]=c[2][1]-.7;c.push(e)}if(pr&&c)for(let k=0;k<3;k++)sd>0?b.quad(pr[k+1],c[k+1],c[k],pr[k]):b.quad(pr[k],c[k],c[k+1],pr[k+1]);pr=c})}}
  b.done(420).userData.soil=1}

// 街道盡頭：路照實地做到這裡，先以紐澤西護欄封住（日後延長 M.pl.st 即可）
function plEnds(){for(const q of M.pl.end||[]){const[x,z,y,tx,tz,w]=q,k={x,y,z,nx:-tz,nz:tx,tx,tz,w,n:'',jb:1};shutNJ(k);for(const d of[-1,1]){const a=[x+tz*w,z-tx*w],c=[x-tz*w,z+tx*w];WD.walls.add(a[0],a[1],c[0],c[1],{x:a[0]+tx*.3*d,z:a[1]+tz*.3*d,X:c[0]+tx*.3*d,Z:c[1]+tz*.3*d,nx:tx*d,nz:tz*d,y0:y-1,y1:y+1.1,bar:1})}}}

function lmPinglin(){if(!M.pl||!plRib())return;const X=LB.X;LB.X=null;for(const f of[plRiver,plStream,plBridges,plFork,plMuseum,plField,plEnds]){LMK.fn_=f.name;try{f()}catch(e){console.error('LMK '+f.name+' '+(e.stack||e))}}LB.X=X}
