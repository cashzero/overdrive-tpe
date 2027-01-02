// ───────── 道路：車道座標路面、標線標字、孔蓋、緣石側溝、分隔島 ─────────
// 尺寸依「道路交通標誌標線號誌設置規則」；配置與磨損參考台北實景
const RF={DY:1,DC:2,EDGE:4,GREEN:8,BOX:16,BUS:32,DITCH:64,DECK:128,MT:256,NOSTOP:512,OW:1024,CF:2048,HWY:4096,YL:8192,AX:16384,SV:32768/* 橋面：路肩逐點給定；市區道路的 32768／65536 是路邊停車格 */};
// 路名去掉方位與段，方便整條路共用設定
const RNB=n=>n.replace(/[東西南北]路(.段)?$/,'路');
const BUSR=new Set(['南京路','民權路','信義路','羅斯福路','仁愛路']);
const RDG=`
precision highp sampler2DArray;uniform sampler2DArray tR;float gPud,gWet,gWa;
${BMPF}
float bx(float d,float h,float p){return clamp((min(d+p*.5,h)-max(d-p*.5,-h))/p,0.,1.);}
float dsh(float x,float P,float D,float p){float a=x-p*.5,b=x+p*.5;return clamp((floor(b/P)*D+min(mod(b,P),D)-floor(a/P)*D-min(mod(a,P),D))/p,0.,1.);}
vec4 asph(vec2 p){vec4 a=texture(tR,vec3(p*.52,0.));vec4 b=texture(tR,vec3(mat2(.788,-.616,.616,.788)*p*.41+.37,0.));b.xy=(b.xy-.5)*mat2(.788,-.616,.616,.788)+.5;return mix(a,b,smoothstep(.3,.7,texture2D(uNoise,p*.09).g));}
vec3 msk(vec2 p){return texture(tR,vec3(p,1.)).rgb;}
float tone0(vec2 p){return mix(.115,.185,smoothstep(.3,.7,texture2D(uNoise,p*.0045).r))*(.88+.24*texture2D(uNoise,p*.031+.4).g);}
void wet3(vec3 p,float up,float bias){vec2 u=wUv(p);float hm=texture2D(uHm,u).r;float open=1.-smoothstep(2.2,3.2,hm-p.y);float n=texture2D(uNoise,p.xz*.017).r*.55+texture2D(uNoise,p.zx*.071+.3).g*.45+bias;gWet=uWet*open*up;gPud=smoothstep(.70-.13*uWet,.79-.12*uWet,n)*gWet;gWa=gWet*(.10+.62*gPud);}
vec3 concC(float t,float st,float l){return vec3(1.,.985,.945)*t*(.60+.60*st+.45*(l-.5));}
float flk(float cov,float wr,float f){return cov*smoothstep(wr-.035,wr+.035,f+.036);}
vec3 stoneL(float l){return vec3(smoothstep(.66,.92,l)*.20);}
float retro(vec3 p){vec3 v=p-uHLp;float d=length(v);float a=dot(v/d,uHLd);float r=uHLi*smoothstep(.80,.985,a)/(1.+d*d*.0016);return .52*r/(1.+.35*r);}
const vec3 PW=vec3(.70,.70,.675),PY=vec3(.70,.41,.035),PR=vec3(.50,.062,.045);
`;
const RDTX=()=>({tR:{value:TX.rd}});
const RNRM=`{vec2 b=rN*(1.-gPud);normal=normalize(normal+(viewMatrix*vec4(b.x,0.,b.y,0.)).xyz);}`+RIP;
// 路口與未分車道的底面
function baseRoadMat(){return patch(new T.MeshStandardMaterial({roughness:.9}),{key:'rd0',u:RDTX(),fp:RDG,
 map:`
#define BK ${BK_.st.toFixed(2)}
vec2 wsh=vec2(0.),bgr=vec2(0.);float bh=0.;{vec3 V=vWP-cameraPosition;float dd=length(V);if(dd<120.){V/=dd;vec3 n=normalize(cross(dFdx(vWP),dFdy(vWP)));float fd=1.-smoothstep(55.,120.,dd),k=1./max(abs(dot(V,n)),.018);bh=bmp(vWP.xz,BK)*fd;wsh=-V.xz*clamp(bh*k*1.6,-.11*dd,.11*dd);bh=bmp(vWP.xz+wsh,BK)*fd;bgr=vec2(bmp(vWP.xz+wsh+vec2(.12,0.),BK),bmp(vWP.xz+wsh+vec2(0.,.12),BK))*fd;bgr=(bgr-bh)/.12;}}vec2 wp=vWP.xz+wsh;vec4 as=asph(wp);vec3 mk=msk(wp*.97),ck=msk(wp*.137+.21);float tn=tone0(wp)*(.86+.28*ck.b);float cr=ck.r*smoothstep(.35,.75,texture2D(uNoise,wp*.009+.2).g);
  vec3 rc=vec3(tn)*vec3(1.,.985,.955)*(.16+1.68*as.a)+stoneL(as.a);rc*=1.-.58*cr;diffuseColor.rgb=rc;wet3(vWP,1.,0.);diffuseColor.rgb*=mix(1.,.55,gWet*(.6+.4*gPud));diffuseColor.rgb*=1.+clamp(bh*7.,-.24,.17);vec2 rN=(as.xy*2.-1.)*1.15-bgr*6.5;float rR=.70+.28*as.z;`,
 rough:'roughnessFactor=rR;'+WET_ROUGH,norm:RNRM,lp:WET_LP,out:WET_OUT})}
const LANEM=`
float o=vR.x,s=vR.y;
#define BK ((int(vK.w+.5)&4096)!=0?${BK_.hw.toFixed(2)}:(int(vK.w+.5)&128)!=0?${BK_.xw.toFixed(2)}:${BK_.st.toFixed(2)})
vec2 wsh=vec2(0.),bgr=vec2(0.);float bh=0.;{vec3 V=vWP-cameraPosition;float dd=length(V);if(dd<120.){V/=dd;vec3 n=normalize(cross(dFdx(vWP),dFdy(vWP)));float fd=1.-smoothstep(55.,120.,dd),k=1./max(abs(dot(V,n)),.018);bh=bmp(vWP.xz,BK)*fd;wsh=-V.xz*clamp(bh*k*1.6,-.11*dd,.11*dd);bh=bmp(vWP.xz+wsh,BK)*fd;bgr=vec2(bmp(vWP.xz+wsh+vec2(.12,0.),BK),bmp(vWP.xz+wsh+vec2(0.,.12),BK))*fd;bgr=(bgr-bh)/.12;}}{vec2 a=dFdx(vWP.xz),b=dFdy(vWP.xz);float D=a.x*b.y-a.y*b.x;if(abs(D)>1e-12){vec2 q=vec2(wsh.x*b.y-wsh.y*b.x,a.x*wsh.y-a.y*wsh.x)/D;o+=clamp(q.x*dFdx(vR.x)+q.y*dFdy(vR.x),-.9,.9);s+=clamp(q.x*dFdx(vR.y)+q.y*dFdy(vR.y),-.9,.9);}}
int fl=int(vK.w+.5);
#define FL(b) ((fl&(b))!=0)
#define DKL FL(8192)
#define DKS (DKL||FL(128)&&FL(32768))
float hw=vR.z,sd=DKS?floor(-vK.x*1024.+.5)/1024.:floor(vR.w*1024.+.5)/1024.,ao=abs(o),m=DKS?0.:vK.x,nl=vK.y,lw=vK.z;
float shw=DKS?vR.w:FL(128)&&FL(1024)&&nl>1.5?clamp(hw*2.-nl*lw-1.45,0.,2.6):0.;float al=DKL?o+hw-.725:FL(1024)?o+shw*.5+nl*lw*.5:ao;
bool rt=o>0.;float sg=rt?1.:0.,q=FL(1024)?(FL(2048)&&al<lw?s-vX.x:vX.y-s):rt?vX.y-s:s-vX.x;float po=length(vec2(dFdx(vR.x),dFdy(vR.x)))+1e-4,ps=length(vec2(dFdx(vR.y),dFdy(vR.y)))+1e-4,pm_=max(po,ps);
vec2 wp=vWP.xz+wsh;vec4 as=asph(wp);vec3 mk=msk(wp*.97),ck=msk(vec2(o,s)*.155+sd*vec2(3.7,9.1));float nz=texture2D(uNoise,wp*.21).r;
float ef=smoothstep(0.,3.5,min(s-vX.z,vX.w-s));if(FL(256))ef=1.;if(FL(128))ef=smoothstep(0.,16.,min(s-vX.x,vX.y-s)); // 橋面落地端：鋪面漸漸融進路口底面，不留方塊接縫
// 逐段重鋪：深淺新舊不同
float sc=s/78.+sd*17.,si=floor(sc),h1=h21(vec2(si+sg*41.,sd*97.)),h2=h21(vec2(si*1.7+sg*13.,sd*53.));
float xy_=max(smoothstep(730.,780.,wp.x)*smoothstep(1340.,1280.,wp.x)*smoothstep(160.,205.,wp.y)*smoothstep(630.,585.,wp.y),smoothstep(740.,820.,wp.x)*smoothstep(2060.,1980.,wp.x)*smoothstep(-2176.,-2096.,wp.y)*smoothstep(-1276.,-1356.,wp.y)*.75);
float age=mix(smoothstep(.3,.7,texture2D(uNoise,wp*.0045).r),h1,ef);float tn=mix(tone0(wp),mix(.088,.205,h1*h1*.6+h1*.4)*(.90+.18*texture2D(uNoise,wp*.031+.4).g),ef);
if(FL(128))tn=mix(tn,mix(.118,.160,h1),smoothstep(.4,3.,vWP.y));else if(xy_>.01)tn=mix(tn,mix(.098,.138,h1),xy_*.62);
float li=clamp(floor((al-m)/lw),0.,nl-1.),lc=m+(li+.5)*lw,x=al-lc;float wt=exp(-pow((abs(x)-.80)/.30,2.))*ef,oil=exp(-x*x/.13)*ef;
tn*=(.86+.28*ck.b)*(.95+.10*h21(vec2(li+si*3.+sg*7.,sd*31.)));tn*=1.+.075*wt-(.05+.20*smoothstep(46.,6.,q)*step(-1.,q))*oil*(.6+.8*mk.b);
float rR=.70+.28*as.z-.10*wt;float cr=ck.r*smoothstep(.18,.80,age+(nz-.5)*.7)*(.75+.5*wt)*(1.-.62*xy_);
float seam=0.;
// 鋪設縱縫、橫向接縫
{float k=clamp(floor((al-m)/lw+.5),0.,nl);float w=.02*(nz-.5);if(k>0.&&k<nl)seam=max(seam,bx(al-(m+k*lw)+.24+w,.011,po)*.75);float f=(sc-si)*78.;seam=max(seam,bx(f-.02+w,.016,ps)*.9*ef);}
if(!FL(128)){ // 挖補、管溝
 float cs=s/21.+sd*41.;vec2 c=vec2(floor(cs),sg+sd*57.);float h=h21(c);if(h<.40){float a=h21(c*1.7+3.),b=h21(c*2.3+9.),d=h21(c*3.1+5.);vec2 v=abs(vec2(ao-(m+1.1+max(hw-m-2.8,0.)*h21(c*4.7)),(fract(cs)-.25-.5*a)*21.))-vec2(mix(.40,1.25,d),mix(.45,3.4,b*b));float D=max(v.x,v.y)+(mk.b-.5)*.03;float in_=smoothstep(pm_,-pm_,D)*ef;tn=mix(tn,tn*mix(.50,1.32,step(.42,d)*.6+.4*d),in_);cr*=1.-in_;seam=max(seam*(1.-in_),bx(D,.017,pm_)*ef);rR-=.03*in_;}
 float c2=s/97.+sd*23.;vec2 e=vec2(floor(c2)+7.,sg+sd*83.);float g=h21(e);if(g<.46){float a=h21(e*1.9+1.),b=h21(e*2.9+4.);float f=(fract(c2))*97.;float L0=6.+30.*a,L1=L0+14.+40.*b;vec2 v=vec2(abs(ao-(m+.9+max(hw-m-2.5,0.)*h21(e*3.7)))-.40,max(L0-f,f-L1));float D=max(v.x,v.y)+(mk.b-.5)*.025;float in_=smoothstep(pm_,-pm_,D)*ef;tn=mix(tn,tn*mix(.55,1.25,b),in_);cr*=1.-.8*in_;seam=max(seam,bx(D,.015,pm_)*ef);}
 float c3=s/64.+sd*61.;vec2 t=vec2(floor(c3)+19.,sd*71.);if(h21(t)<.34){float D=abs((fract(c3)-.2-.6*h21(t*1.3))*64.+(mk.b-.5)*.05)-.36;float in_=smoothstep(ps,-ps,D)*ef;tn=mix(tn,tn*mix(.52,1.2,h21(t*2.1)),in_);cr*=1.-in_;seam=max(seam,bx(D,.016,ps)*ef);}
}
vec3 rc=vec3(tn)*vec3(1.,.985,.955)*(.16+1.68*as.a)+stoneL(as.a)*(.4+.6*age);rc*=1.-.60*cr;rc=mix(rc,vec3(.022),seam*.8);rR=mix(rR,.45,seam*.5);
rc*=1.+clamp(bh*7.,-.24,.17);vec2 rN=(as.xy*2.-1.)*1.15-bgr*6.5;float W=0.,Y=0.,R_=0.,G=0.;float inl=step(max(vX.x,vX.z)-.01,s)*step(s,min(vX.y,vX.w)+.01);float hE=h21(vec2(floor(s/46.+sd*29.)+sg*17.,sd*131.));
// 公車專用道：混凝土板
if(FL(32)&&ao>m-.1&&ao<m+lw){float k=ef;float j=max(bx(mod(s,5.)-2.5,.010,ps),bx(ao-m-lw*.5,.0,po));vec3 cc=concC(.285*(.86+.28*h21(vec2(floor(s/5.),sg))),ck.b,as.a);cc*=1.-.30*oil-.12*wt*mk.b;cc*=1.-.60*max(j,.7*ck.r*step(.80,h21(vec2(floor(s/5.)*1.3,sg+3.))));rc=mix(rc,cc,k);rR=mix(rR,.80,k);rN*=mix(1.,.35,k);}
if(FL(128)){ // 橋面伸縮縫
 float f=s-vX.w;float J=bx(f,.17,ps);rc=mix(rc,concC(.24,ck.b,as.a),bx(f,.42,ps));rc=mix(rc,vec3(.030),J);rc=mix(rc,vec3(.20,.20,.21),max(bx(f-.17,.022,ps),bx(f+.17,.022,ps)));
 {float opn=mod(floor(vX.z/(rt?2.:1.)+.01),2.);float yl_=FL(8192)&&!rt?1.-opn:0.,eo_=ao-hw+.85+(rt?shw:0.),E_=mix(bx(eo_,.075,po),bx(eo_,.10,po)*dsh(s,6.,3.,ps),opn);W=max(W,E_*(1.-yl_));Y=E_*yl_;}if(FL(1))Y=bx(ao-.10,.052,po);Y=max(Y,m>.1?bx(ao-m-.35,.06,po):0.);if(nl>1.5){float b=clamp(floor((al-m)/lw+.5),1.,nl-1.);W=max(W,DKL&&b*lw>hw*2.-shw-2.65?0.:FL(16384)&&b>nl-1.5?bx(al-m-b*lw,.13,po)*dsh(s,6.,2.,ps):bx(al-m-b*lw,.055,po)*dsh(s,10.,4.,ps));}if(vX.z>3.5){W=0.;Y=0.;}
 rc=mix(rc,rc*.78+vec3(.012,.011,.008),smoothstep(hw-.8,hw-.1,ao)*(.4+.6*mk.b)*ef);}
else if(FL(256)){ // 山路：雙黃線、白邊線、混凝土路肩與洩水格柵
 float cw_=hw-.62;Y=bx(ao-.10,.052,po);float rd=step(hE,.16);float ed=bx(ao-cw_+.10,.075,po);W=ed*(1.-rd);R_=ed*rd;
 float sh=smoothstep(cw_-po,cw_+po,ao+(nz-.5)*.05);vec3 cc=concC(.21,ck.b,as.a);cc*=1.-.7*bx(mod(s,3.)-1.5,.012,ps);float gr=bx(mod(s+sd*18.,18.)-9.,.42,ps)*bx(ao-hw+.32,.20,po);float bar=dsh(s,.060,.030,ps);cc=mix(cc,mix(vec3(.012),vec3(.13,.12,.11),bar),gr);
 float ms=smoothstep(.45,.75,ck.b*.6+nz*.5+(ao-hw)*.5)*(1.-gr);cc=mix(cc,mix(vec3(.05,.085,.025),vec3(.10,.085,.05),mk.b)*(.6+.8*as.a),ms*.85);rc=mix(rc,cc,sh*step(.5,vX.w));}
else{
 if(FL(1))Y=max(Y,bx(ao-.10,.052,po)*inl);if(FL(2))Y=max(Y,bx(o,.05,po)*dsh(s,10.,4.,ps)*inl);if(m>.5)Y=max(Y,bx(ao-m-.05,.062,po)*inl);
 if(FL(1024)){float b=clamp(floor(al/lw+.5),1.,nl-1.);if(FL(2048)&&b<1.5)Y=max(Y,bx(abs(al-lw)-.10,.05,po)*inl);else W=max(W,bx(al-b*lw,.055,po)*mix(dsh(s,10.,4.,ps),1.,step(q,34.)*step(0.,q))*inl);}else if(nl>1.5){float b=clamp(floor((ao-m)/lw+.5),1.,nl-1.);float d=ao-(m+b*lw);float bl=FL(16)?step(4.8,q)+step(q,-.1):1.;float nr=step(q,34.)*step(0.,q);float dbl=bx(abs(d)-.10,.05,po);
  float ln=nl>2.5?mix(bx(d,.05,po)*dsh(s,10.,4.,ps),dbl,nr):bx(d,.05,po)*mix(dsh(s,10.,4.,ps),1.,nr);if(FL(32)&&b<1.5)ln=dbl;W=max(W,ln*bl*inl);
  if(h2>.70&&nr<.5){float gh=bx(d-.42*(h1>.5?1.:-1.),.075,po)*dsh(s+4.6,10.,4.,ps)*ef;rc=mix(rc,vec3(.034)*(.7+.6*as.a),gh*.75);}}
 if(FL(4)){float ed=bx(ao-(hw-.69),.075,po)*inl;float pk_=vR.x>0.?(FL(32768)?0.:1.):(FL(65536)?0.:1.);float rd=max(step(q,11.)*step(-1.,q),step(hE,.30)*pk_),yl=(1.-rd)*step(hE,.72)*pk_;R_=max(R_,ed*rd);Y=max(Y,ed*yl);W=max(W,ed*(1.-rd)*(1.-yl));}
 if(abs(q)<60.){float a0=m>.5?m+.16:FL(1)?.20:.0,a1=hw-.62;float ar=smoothstep(a0-po,a0+po,ao)*smoothstep(a1+po,a1-po,ao);W=max(W,bx(q-.175,.175,ps)*ar);
  if(FL(16)){float ib=nl>2.5?m+lw:a0;float ib2=ib+.05,o2=hw-.80;float ir=smoothstep(ib2-.1-po,ib2-.1+po,ao)*smoothstep(o2+.05+po,o2+.05-po,ao),qr=step(.2,q)*step(q,4.7);W=max(W,bx(q-4.65,.10,ps)*ir);W=max(W,max(bx(ao-ib2,.055,po),bx(ao-o2,.055,po))*qr);}}
 if(FL(64)){ // 巷道：兩側水溝蓋板
  float d=hw-ao;float in_=smoothstep(.50+po,.50-po,d);float k=floor(s/.62);vec3 cc=concC(.27*(.85+.3*h21(vec2(k,sd*40.+sg))),ck.b,as.a);cc*=1.-.8*max(bx(fract(s/.62)*.62-.31,.012,ps),bx(d-.49,.014,po));float gr=step(h21(vec2(k*1.7,sd*70.+sg)),.09);float bar=dsh(s,.055,.027,ps)*step(.09,d)*step(d,.42);cc=mix(cc,mix(vec3(.012),vec3(.15,.145,.14),bar),gr);cc*=1.-.55*smoothstep(.14,.0,d)*(.5+.5*mk.b);rc=mix(rc,cc,in_*ef);rR=mix(rR,.82,in_);
  float ed=bx(d-.60,.05,po)*inl;float rd=step(hE,.34)+step(q,6.)*step(0.,q);if(FL(8)&&rt){float g=smoothstep(.55-po,.55+po,d)*smoothstep(1.80+po,1.80-po,d);G=g*inl;W=max(W,max(bx(d-1.85,.075,po),bx(d-.55,.05,po))*inl);}else{R_=max(R_,ed*min(rd,1.));W=max(W,ed*(1.-min(rd,1.))*step(hE,.78));}}
}
float wr=clamp(.05*h2+(.05+.16*h2)*wt*mk.b+.50*smoothstep(.62,.92,ck.b*.7+nz*.35)*h2,0.,.55)*(1.-.58*xy_);W=flk(W,wr,mk.g);Y=flk(Y,wr*.9,mk.g);R_=flk(R_,wr*1.15+.04,mk.g);G=flk(G,wr*.8,mk.g)*.9;
float dt=(.74+.34*mk.b)*(.80+.40*as.a);rc=mix(rc,vec3(.062,.215,.115)*dt,G);rc=mix(rc,PR*dt,R_);rc=mix(rc,PY*dt,Y);rc=mix(rc,PW*dt,W);float PA=max(max(W,Y),R_);rR=mix(rR,.58,max(PA,G*.6));rN*=1.-.55*PA;
diffuseColor.rgb=rc;wet3(vWP,1.,.045*wt+.06*smoothstep(hw-1.6,hw-.6,ao)-.02*PA);diffuseColor.rgb*=mix(1.,.55,gWet*(.6+.4*gPud)*(1.-.45*PA));`;
// 分匯流槽化線：匝道與主線車道邊線之間的三角區，白色外框＋人字斜紋（尖端朝來車／匯流點）
// 比照出口處理的主線分流：汐五高架南下由國道1號平面分出（街景有槽化線、水桶與防撞桿）；兩側護欄一分開高架就爬升，中間沒有鋪面（WD.fill），以槽化區末端當鼻端
const SPLIT_=(r,e)=>!e&&r.n==='汐五高架';
function goreMarks(lnw){const g=new CGB({position:3,normal:3,color:3});let n=0;const wy=.78;
  const strip=(a,b,c,d,G)=>G.quad(...[a,b,c,d].map(p=>G.v({position:p,normal:[0,1,0],color:[wy,wy,wy*.98]})));
  const up=(a,b,c,d,G)=>{const k=(b[0]-a[0])*(d[2]-a[2])-(b[2]-a[2])*(d[0]-a[0]);k<0?strip(a,b,c,d,G):strip(d,c,b,a,G)};
  const ALL=[],SEEN=[];for(const r of WD.rib){if(M.mj?.includes(r.ri))continue;/* 中央匝道接口自己畫槽化線（M.mj） */const L=r.s.at(-1);for(const e of[0,1]){if(r.t!=='R'&&!SPLIT_(r,e)||M.mj?.includes(r.ri+'_'+e)/* 這一端和對向併成一片橋面，不是分岔 */)continue;const S=[];
    for(let u=.4;u<Math.min(L*.6,220);u+=.5){const s=e?L-u:u,q=ribAt(r,s),w=ribW(r,s);let h=null;for(const o of[0,w+.6,-w-.6]){h=GND.rib(q.x-q.tz*o,q.z+q.tx*o,q.y,1.2,r);if(h&&!h.s.r.fill&&XWY(h.s.r.t))break;h=null}if(!h&&S.length)h={s:{r:S.M}};if(!h){if(S.length)break;continue}
      const M_=S.M??=h.s.r,m=ribNear(M_,q.x,q.z),c=ribAt(M_,m.s),sp=m.d-w-ribW(M_,m.s);if(sp>.25&&!GND.rib(q.x+(c.x-q.x)*(w+sp/2)/m.d,q.z+(c.z-q.z)*(w+sp/2)/m.d,(q.y+c.y)/2,.6,null)?.s.r.fill)break;const wr=w-.85,wm=ribW(M_,m.s)-.85-((q.x-c.x)*-c.tz+(q.z-c.z)*c.tx>0?hwSh(M_,m.s):0),gap=m.d-wr-wm;if(gap<.3||m.d<.5){if(S.length&&gap<.1)S.length=0;continue}
      const f=wr/m.d,k=1-wm/m.d,y=Math.max(q.y,c.y)+(r.jo?.[e]?.036:.016)/* 這一端匝道面高出主線 2 cm，槽化線要再高過它 */,P=t=>[q.x+(c.x-q.x)*t,y,q.z+(c.z-q.z)*t];S.push([u,P(f),P(k),gap])}
    // 鼻端前沒取到樣的一段：兩側邊線順著原方向延伸到端牆，人字紋一路畫到水桶前
    const nf=e||S.length<8?null:(WD.fill||[]).find(f=>!f[1]&&f[5]?.ri===r.ri);if(nf){const f=nf[5],q=S.at(-1),p=S.at(-7),d=(f.x-(q[1][0]+q[2][0])/2)*f.tx+(f.z-(q[1][2]+q[2][2])/2)*f.tz;
      if(d>.9&&d<16){const ext=(j,k)=>{const l=((q[j][0]-p[j][0])*f.tx+(q[j][2]-p[j][2])*f.tz)||1,t=k/l,x=q[j][0]+(q[j][0]-p[j][0])*t,z=q[j][2]+(q[j][2]-p[j][2])*t,y=lerp(q[j][1],f.y+.016,k/d);return[x,(GND.rib(x,z,y,.5,null)?.y??y-.016)+.016,z]};
        for(let k=.5;k<d-.35;k+=.5){const A=ext(1,k),B=ext(2,k);S.push([q[0]+k,A,B,Math.hypot(B[0]-A[0],B[2]-A[2])])}}}
    if(S.length>=8){ALL.push([r,e,S]);(WD.goreS??={})[r.ri+','+e]=S}}}
  // 兩條匝道互相算出同一塊槽化區時只畫較長的那組，不然兩個方向的斜紋會疊成 X 形
  ALL.sort((a,b)=>b[2].length-a[2].length);
  for(const [r,e,S] of ALL){{const mid=q=>[(q[1][0]+q[2][0])/2,q[1][1],(q[1][2]+q[2][2])/2];for(const q of S){const c=mid(q);q[4]=SEEN.some(p=>Math.hypot(p[0]-c[0],p[2]-c[2])<1.2&&Math.abs(p[1]-c[1])<1)}SEEN.push(...S.filter(q=>!q[4]).map(mid));if(S.filter(q=>!q[4]).length<8)continue;(WD.goreP??=[]).push([r.n,e,S[0][1],S.at(-1)[1],S.at(-1)[3],S.length]);const G=g.g(S[0][1][0],S[0][1][2]),mix_=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];n++;
    for(let i=1;i<S.length;i++){const a=S[i-1],b=S[i];if(b[0]-a[0]>1.1||a[4]||b[4])continue;for(const t of[0,1]){const x=q=>.15/q[3],A=t?mix_(a[2],a[1],x(a)):a[1],B=t?a[2]:mix_(a[1],a[2],x(a)),C=t?b[2]:mix_(b[1],b[2],x(b)),D=t?mix_(b[2],b[1],x(b)):b[1];up(A,B,C,D,G)}}
    // 人字紋：每 2.1 m 一道、寬 0.5 m，中線往匝道分開的方向後退
    const at=(u,t)=>{const f=clamp((u-S[0][0])/.5,0,S.length-1.001),i=f|0,k=f-i,p=mix_(S[i][1],S[i][2],t),q=mix_(S[i+1][1],S[i+1][2],t);return mix_(p,q,k)},E=S.at(-1)[0];
    for(let u=S[0][0]+.8;u<E-.8;u+=2.1){const i=clamp(Math.round((u-S[0][0])/.5),0,S.length-1);if(S[i][3]<.55||S[i][4])continue;const d=Math.min(S[i][3]*.62,2.4);if(u+d*.55+.5>E)continue;for(const e0 of[.03,.97]){const m=6;for(let j=0;j<m;j++){const t0=lerp(e0,.5,j/m),t1=lerp(e0,.5,(j+1)/m),o0=d*(1-j/m),o1=d*(1-(j+1)/m);if(u+o0+.5>E)continue;const Q=[at(u+o0,t0),at(u+o1,t1),at(u+o1+.5,t1),at(u+o0+.5,t0)];if(!e&&u>E-18)for(const p of Q)p[1]=Math.max(p[1],(GND.rib(p[0],p[2],p[1],.4,null)?.y??-1e9)+.016);/* 鼻端前縫裡的鋪面可能比兩側連線高 */up(...Q,G)}}}}}
  // 主線外側的槽化區只畫在剩餘鋪面內，不佔用直行車道。
  for(const [id,start,end,lanes] of M.paintHatches||[]){
    const r=WD.rib.find(q=>q.ri===id);
    if(!r)continue;
    const at=(s,f)=>{
      const q=ribAt(r,s),w=ribW(r,s),lo=-w+.725+3.5*lanes,hi=w-.85-hwSh(r,s);
      const o=lerp(lo,Math.max(lo,hi),f);
      return [q.x-q.tz*o,q.y+.02+(q.bk||0)*o,q.z+q.tx*o];
    };
    const p=at(start,0),G=g.g(p[0],p[2]);
    for(let s=start;s<end;s+=.5){
      const t=Math.min(s+.5,end);
      up(at(s,0),at(s,.055),at(t,.055),at(t,0),G);
    }
    for(let s=start;s+1.8<end;s+=2.2)
      up(at(s,0),at(s+.4,0),at(s+1.8,1),at(s+1.4,1),G);
  }
  const mt=patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.62,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-14}),{key:'gmk',base:'vWP.y'});for(const q of g.m.values())if(q.n)addMesh(q.build(),mt,{ro:1});WD.goreN=n}
let _lm=null;
function laneMat(){return _lm??=patch(new T.MeshStandardMaterial({roughness:.9,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4}),{key:'lane',base:'vWP.y',u:RDTX(),vp:'attribute vec4 aR,aK,aX;varying vec4 vR;flat varying vec4 vK,vX;',vb:'vR=aR;vK=aK;vX=aX;',fp:'varying vec4 vR;flat varying vec4 vK,vX;'+RDG,map:LANEM,rough:'roughnessFactor=rR;'+WET_ROUGH,norm:RNRM,emi:'totalEmissiveRadiance+=diffuseColor.rgb*(W+Y+R_)*retro(vWP)*.55;',lp:WET_LP,out:WET_OUT})}
const LG=()=>new GB({position:3,normal:3,aR:4,aK:4,aX:4});
// 沿線帶狀路面
function ribbonGeo(g,P,N,S,hw,K,X,sd,na=4,skip,_,wp){const n=P.length;for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[2]-a[2])||1,gy=(b[1]-a[1])/l,k=Math.hypot(1,gy);const nr=[-gy*(b[0]-a[0])/l/k,1/k,-gy*(b[2]-a[2])/l/k];
  const h=Array.isArray(hw)?hw[i]:hw;for(let j=0;j<=na;j++){const o=lerp(-h,h,j/na),O_=wp?wp(i,o):o;g.v({position:[P[i][0]+N[i][0]*O_,P[i][1]+(typeof X==='function'&&P[i][3]||0)*o,P[i][2]+N[i][1]*O_],normal:nr,aR:[o,S[i],h,Array.isArray(sd)?sd[i]:sd],aK:K,aX:typeof X==='function'?X(i):X})}
  if(i&&!(skip&&skip(i)))for(let j=0;j<na;j++){const c=g.n-(na+1)+j,p=c-(na+1);g.ix.push(p,p+1,c+1,p,c+1,c)}}}
const edgeN=e=>e.vn??=e.s.map((_,k)=>{const p=e.p,n=e.s.length,a=Math.max(0,k-1),b=Math.min(n-1,k+1);let dx=p[b*3]-p[a*3],dz=p[b*3+1]-p[a*3+1];const l=Math.hypot(dx,dz)||1;return[-dz/l,dx/l]});
const eAt=(e,s)=>{const V=edgeN(e);s=clamp(s,0,e.L);let k=0,b=e.s.length-1;while(b-k>1){const m=k+b>>1;e.s[m]<=s?k=m:b=m}const t=clamp((s-e.s[k])/((e.s[k+1]-e.s[k])||1)),p=e.p,q=V[k],r=V[k+1];const nx=lerp(q[0],r[0],t),nz=lerp(q[1],r[1],t),l=Math.hypot(nx,nz)||1;return[lerp(p[k*3],p[k*3+3],t),lerp(p[k*3+2],p[k*3+5],t),lerp(p[k*3+1],p[k*3+4],t),nx/l,nz/l]};
const CS_=e=>e.dm?[[-e.dm.m,e.dm.h],[e.dm.m,e.dm.h],...(e.dm.bi&&e.m>.5?[[0,e.m]]:[])]:[[0,e.lk[0]]];      // 各分隔島：中心、半寬
const laneK=e=>{const t=e.t,m=e.m,n=RLN(e);if(e.dm&&e.dm.bus)return[0,1,e.dm.c-.7,RF.EDGE|RF.DY|RF.BUS];if(e.dm&&e.dm.bi)return[m,e.dm.nc,(e.dm.c-m-.7)/e.dm.nc,RF.EDGE|(m?0:RF.DY)|RF.BOX];if(e.dm)return e.dm.cf?[0,4,(e.dm.c*2-1)/4,RF.EDGE|RF.OW|RF.CF]:[0,1,e.dm.c-.7,RF.EDGE|RF.DY|RF.BUS];if(e.ow)return[0,n,(e.w*2-1)/n,RF.EDGE|RF.OW];let f=0;if('ABCD'.includes(t))f|=RF.EDGE|(m?0:RF.DY)|(n>1?RF.BOX:0);if(BUSR.has(RNB(e.n))&&n>2&&!M.nobus?.includes(e.i))f|=RF.BUS;if(t==='E')f|=RF.EDGE|(hash2(e.i,3)<.45?RF.DC:0);if(t==='F')f|=RF.DITCH|(hash2(e.i,5)<.5?RF.GREEN:0);return[m,n,(e.w-m-.7)/n,f]};
// ── 貼花：標字、箭頭、孔蓋
const DGL={慢:0,停:1,公:2,車:3,專:4,用:5,禁:6,行:7,機:8,左:9,彎:10,待:11,轉:12,區:13,讓:14,優:15,先:16,右:17,直:18,高:19,架:20,往:21,大:23,台:24,北:25,宜:26,路:27,學:29,校:30,臨:31,moto:48,bike:49,ped:50,yield:52,dia:47,up:42,left:43,right:44,upleft:45,upright:46};for(let i=0;i<10;i++)DGL[i]=32+i;
const DSZ=[1.3,1.3,1.3,1.3,1.3,1.3,.8,.8,1.6,1.6,1,3,2,.6,.6,1.4];
// 對角線行人穿越道：實地是兩條交叉的走道，只畫白色邊線（2026-12-31 衛星圖逐口核對）。
// 市府路×松高路實地也有，但遊戲裡和基隆路併成同一個五岔路口，沒有完整的四個轉角，所以不畫
const XDIAG=[['市府路','松壽路'],['松智路','松壽路'],['松智路','松高路'],['松仁路','松壽路']];
function diagCross(DP){for(const[ra,rb]of XDIAG){const n=PLACE.jn(ra,rb);if(!n)continue;
  // 四個轉角＝相鄰兩條枕木紋內側邊的交點；只有一條時取它的端點
  const C=[[],[],[],[]];let f=null;for(const[x,z,a,w]of M.cw){const X=x/10,Z=z/10,dx=n.x-X,dz=n.z-Z;if(Math.hypot(dx,dz)>34)continue;const tx=Math.cos(a),tz=Math.sin(a),sg=dx*tx+dz*tz>0?1:-1;f??=[tx,tz];for(const sd of[-1,1]){const px=X-tz*sd*w/20+tx*sg*1.9,pz=Z+tx*sd*w/20+tz*sg*1.9,u=(px-n.x)*f[0]+(pz-n.z)*f[1],v=-(px-n.x)*f[1]+(pz-n.z)*f[0];C[u>0?(v>0?0:3):v>0?1:2].push([px,pz,-tz,tx])}}
  const K=C.map(l=>{for(let i=1;i<l.length;i++){const p=l[0],q=l[i],d=p[2]*q[3]-p[3]*q[2];if(Math.abs(d)<.5)continue;const t=((q[0]-p[0])*q[3]-(q[1]-p[1])*q[2])/d;return[p[0]+p[2]*t,p[1]+p[3]*t]}return l[0]});
  if(K.some(p=>!p)){PLACE.miss('對角線穿越道轉角 '+ra+'×'+rb);continue}
  const D=[[K[0],K[2]],[K[1],K[3]]].map(([p,q])=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return{p,l,x:(q[0]-p[0])/l,z:(q[1]-p[1])/l}}),[A,B]=D,dt=A.x*B.z-A.z*B.x,t=((B.p[0]-A.p[0])*B.z-(B.p[1]-A.p[1])*B.x)/dt,cx=A.p[0]+A.x*t,cz=A.p[1]+A.z*t,H=1.5;
  for(const[d,o]of[[A,B],[B,A]]){const k=-d.x*o.z+d.z*o.x,e=(cx-d.p[0])*d.x+(cz-d.p[1])*d.z,c=d.x*o.x+d.z*o.z;for(const s of[-H,H]){const g=[(H-s*c)/k,(-H-s*c)/k].sort((a,b)=>a-b);
    for(const[r,sg,mx]of[[g[1],1,d.l-e],[g[0],-1,e]]){const P=v=>[cx-d.z*s+d.x*v,cz+d.x*s+d.z*v];let v=r;while(Math.abs(v)<mx+1.2){const q=P(v+sg*.15);if(GND.walk(...q)>.05)break;v+=sg*.1}const L=Math.abs(v-r);if(L<.5)continue;const q=P((r+v)/2);DP.add(q[0],.0125,q[1],Math.atan2(d.z,d.x),L,.20,-1,0,.18)}}}}}
class Decals{constructor(){this.m=new Map()}
  g(x,z){const k=(x+4096>>8)+','+(z+8192>>8);let g=this.m.get(k);if(!g)this.m.set(k,g=new GB({position:3,normal:3,aU:4,aT:4}));return g}
  // 中心、行進方向角 a（文字頂端朝前）、長（沿行進）、寬；o＝只畫 60 cm 格子的一部分時，該部分中心在格內的 [橫, 縱]
  add(x,y,z,a,len,wid,cell,col=0,wear=.25,o){const c=Math.cos(a),s=Math.sin(a),e=cell<64?.04:0,H=len/2+e,W=wid/2+e,g=this.g(x,z),nr=[0,1,0];const V=[[-W,-H],[W,-H],[W,H],[-W,H]].map(([u,v])=>g.v({position:[x+c*v-s*u,y,z+s*v+c*u],normal:nr,aU:o?[u+o[0],v+o[1],.3,.3]:[u,v,wid/2,len/2],aT:[cell,col+clamp(wear,0,.98),a,hash2(x,z)]}));g.quad(V[0],V[1],V[2],V[3])}
  // 沿車道：s 為中心里程、o 為橫向（+右），d=±1 行進方向
  on(e,s,o,d,len,wid,cell,col,wear,dy=.012){if(e.lb){const a=lbW(e,s,o-.5),b=lbW(e,s,o+.5);if(b-a<.72)return;o=(a+b)/2}const E=typeof e==='function'?e:s=>eAt(e,s),h=len/2,p=E(s-h),q=E(s+h),m=E(s);const ax=p[0]+p[3]*o,az=p[2]+p[4]*o,bx=q[0]+q[3]*o,bz=q[2]+q[4]*o;const a=Math.atan2(bz-az,bx-ax)+(d<0?PI:0);if(Math.abs(p[1]-q[1])<.01&&Math.abs(m[1])<.01){this.add(m[0]+m[3]*o,m[1]+dy,m[2]+m[4]*o,a,len,wid,cell,col,wear);return}
    const e_=cell<64?.04:0,W=wid/2+e_,H=len/2+e_,g=this.g(m[0],m[2]);const n=6,ix=[];for(let i=0;i<=n;i++){const v=lerp(-H,H,i/n),r=E(s+v*d);for(const u of[-W,W]){const oo=o+u*d;ix.push(g.v({position:[r[0]+r[3]*oo,r[1]+dy,r[2]+r[4]*oo],normal:[0,1,0],aU:[u,v,wid/2,len/2],aT:[cell,col+clamp(wear??.25,0,.98),a,.5]}))}if(i){const k=ix.length-4;g.quad(ix[k],ix[k+1],ix[k+3],ix[k+2])}}}
  build(mat,ro){for(const q of this.m.values()){const g=q.build(),c=g.boundingSphere;WD.lod.push({m:addMesh(g,mat,{ro}),x:c.center.x,z:c.center.z,r:c.radius+Q.det*.4})}this.m.clear()}}
function decalMat(iron){const m=new T.MeshStandardMaterial({roughness:.6,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-14,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor});
 const F='varying vec4 vU;flat varying vec4 vT;'+RDG;const base={vp:'attribute vec4 aU,aT;varying vec4 vU;flat varying vec4 vT;',vb:'vU=aU;vT=aT;',lp:WET_LP,base:'vWP.y'};
 if(iron)return patch(m,{...base,key:'dcI',u:{...RDTX(),tI:{value:TX.irA},tJ:{value:TX.irB}},fp:F+'uniform sampler2DArray tI,tJ;',map:`vec2 wp=vWP.xz;vec3 iu=vec3(vU.xy/(2.*vU.zw)+.5,vT.x-64.);vec4 a_=texture(tI,iu),b_=texture(tJ,iu);diffuseColor=vec4(a_.rgb*a_.rgb*(.9+.2*vT.w),a_.a*(1.-.9*step(60.,-vViewPosition.z)*0.));if(a_.a<.01)discard;wet3(vWP,1.,-.02);diffuseColor.rgb*=mix(1.,.6,gWet);`,rough:'roughnessFactor=b_.b;'+WET_ROUGH,
  norm:`{vec2 b=(b_.rg*2.-1.)*1.25*(1.-gPud);float c=cos(vT.z),s_=sin(vT.z);vec2 w=vec2(-s_*b.x+c*b.y,c*b.x+s_*b.y);normal=normalize(normal+(viewMatrix*vec4(w.x,0.,w.y,0.)).xyz);}`,emi:'metalnessFactor=smoothstep(.56,.44,b_.b)*.45*step(vT.x,71.5);'});
 return patch(m,{...base,key:'dcP',u:{...RDTX(),tM:{value:TX.rdm}},fp:F+'uniform sampler2D tM;',map:`vec2 l=vU.xy,hs=vU.zw,wp=vWP.xz;float cell=vT.x,ci=floor(vT.y),we=fract(vT.y);vec2 px=vec2(length(vec2(dFdx(l.x),dFdy(l.x))),length(vec2(dFdx(l.y),dFdy(l.y))))+1e-4;vec4 as=asph(wp);vec3 mk=msk(wp*.97);float bg=msk(wp*.155).b;float A=bx(l.x,hs.x,px.x)*bx(l.y,hs.y,px.y);
  vec2 uv=clamp(l/(2.*hs)+.5,.004,.996);float d_=texture2D(tM,(vec2(mod(cell,8.),7.-floor(cell/8.))+uv)/8.).r;
  if(cell>-.5){float w=clamp(length(vec2(dFdx(d_),dFdy(d_))),.004,.45);A*=clamp((d_-.5)/w+.5,0.,1.);}
  else if(cell<-1.5&&cell>-2.5){vec2 e=hs-abs(l);float br=1.-smoothstep(.20-pxm(px),.20+pxm(px),min(e.x,e.y));float p2=pxm(px)*1.4142;float r=max(bx(mod(l.x+l.y,2.1)-1.05,.0707,p2),bx(mod(l.x-l.y,2.1)-1.05,.0707,p2));A*=max(br,r);}
  else if(cell<-2.5){vec2 e=hs-abs(l);float br=1.-smoothstep(.15-pxm(px),.15+pxm(px),min(e.x,e.y));A*=max(br,dsh((l.y+abs(l.x)*1.)*.7071,.5,.2,pxm(px)));}
  float wr=clamp(we*.13+.50*we*smoothstep(.50,.86,bg),0.,.60);A=flk(A,wr,mk.g);vec3 pc=ci<.5?PW:ci<1.5?PY:ci<2.5?PR:ci<3.5?vec3(.062,.215,.115):vec3(.03);diffuseColor=vec4(pc*(.74+.34*mk.b)*(.80+.40*as.a),A);if(A<.004)discard;wet3(vWP,1.,-.02);diffuseColor.rgb*=mix(1.,.75,gWet);vec2 rN=(as.xy*2.-1.)*.4;`.replace(/pxm\(px\)/g,'max(px.x,px.y)'),rough:'roughnessFactor=.58;'+WET_ROUGH,norm:RNRM,emi:'totalEmissiveRadiance+=diffuseColor.rgb*retro(vWP)*.55;'})}
// ── 緣石與側溝
const KERBM=`
float u=vP.x,p=vP.y,pc=floor(vP.z+.5),md=vP.w;vec2 wp=vWP.xz;float pu=length(vec2(dFdx(u),dFdy(u)))+1e-4,pp=length(vec2(dFdx(p),dFdy(p)))+1e-4;vec4 as=asph(wp+vWP.y*3.1);vec3 mk=msk(vec2(u*.9,p*1.7+u*.13)),ck=msk(vec2(u,p*2.+wp.x*.05)*.21);float nz=texture2D(uNoise,vec2(u*.17,wp.x*.03)).r;
float gw=md>.5?.16:.585;vec3 kc;float rR=.84;vec2 rN=(as.xy*2.-1.)*.35;
if(p<gw){ // 側溝收邊帶
 kc=concC(.31,ck.b,as.a);float sl=mod(u,2.4)-1.2;kc*=1.-.72*bx(sl,.009,pu);kc*=1.-.30*smoothstep(.25,.0,gw-p)*(.4+mk.b);kc*=1.-.45*ck.r*step(.6,h11(floor(u/2.4)));
 if(md<.5){float g=bx(mod(u,15.)-7.5,.42,pu)*bx(p-.30,.185,pp);float bar=max(dsh(u,.050,.022,pu),bx(p-.30,.012,pp));kc=mix(kc,mix(vec3(.010),vec3(.145,.135,.125)*(.7+.6*mk.b),bar),g);float fr=bx(mod(u,15.)-7.5,.455,pu)*bx(p-.30,.22,pp)-g;kc=mix(kc,vec3(.10,.095,.09),clamp(fr,0.,1.)*.8);rR=mix(rR,.55,g*bar);
  float gs=smoothstep(.62,.85,ck.b*.55+nz*.45+smoothstep(.12,.0,gw-p)*.25);kc=mix(kc,vec3(.055,.085,.025)*(.6+.9*as.a),gs*.75);}
 float eg=smoothstep(.035,.0,p-(mk.b-.4)*.05);kc=mix(kc,vec3(.095)*(.5+as.a),eg);
}else{ // 緣石
 float jl=1.0;float j=bx(mod(u,jl)-jl*.5,.005,pu);kc=concC(md>.5?.37:.38,ck.b,as.a)*(.90+.18*h11(floor(u/jl)+3.));kc*=1.-.48*j;float fp=p-gw;kc*=1.-.38*smoothstep(.07,.0,fp)*(.5+mk.b);
 float wr=.03+.46*smoothstep(.48,.88,ck.b)+.20*smoothstep(.05,.0,abs(fp-.13));float a=pc>.5?flk(1.,wr,mk.g):0.;float dt=(.72+.36*mk.b)*(.8+.4*as.a);vec3 pt=pc<1.5?PR:pc<2.5?PY:(fract((u+fp)*1.6)<.5?PY:vec3(.03));if(fp>.30)a=0.;kc=mix(kc,pt*dt,a);rR=mix(rR,.58,a);
 if(md>.5){float sc=smoothstep(.60,.74,texture2D(uNoise,vec2(u*.11,fp*.9+3.)).r*.62+mk.b*.42)*smoothstep(.02,.05,fp)*smoothstep(.21,.12,fp);kc=mix(kc,vec3(.030,.029,.028),sc*.72);kc=mix(kc,vec3(.52,.51,.48),smoothstep(.62,.80,mk.g*.6+nz*.4)*.30*smoothstep(.10,.24,fp)*(1.-a));}
 float ms=smoothstep(.50,.80,ck.b*.5+nz*.45+smoothstep(md>.5?.22:.30,.40,fp)*.22)*(md>.5?.85:.35)*(1.-a);kc=mix(kc,mix(vec3(.055,.085,.022),vec3(.11,.115,.05),mk.b)*(.6+.8*as.a),ms);}
diffuseColor.rgb=kc;wet3(vWP,smoothstep(.55,.8,vN.y),p<gw?.07:0.);diffuseColor.rgb*=mix(1.,.6,gWet*(.6+.4*gPud));`;
let _km=null;const kerbMat=()=>_km??=patch(new T.MeshStandardMaterial({roughness:.85,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8}),{key:'kerb',u:RDTX(),vp:'attribute vec4 aP;varying vec4 vP;varying vec3 vN;',vb:'vP=aP;vN=normal;',fp:'varying vec4 vP;varying vec3 vN;'+RDG,map:KERBM,rough:'roughnessFactor=rR;'+WET_ROUGH,norm:RNRM,lp:WET_LP,out:WET_OUT});
// 斷面：[離緣石線距離(+向路面), 高, 法線外向分量, 法線上向分量, 沿斷面里程]
const PROF=[[[.585,.012,0,1,0],[.012,.006,0,1,.573],[.012,0,1,.05,.585],[.002,.112,.94,.3,.70],[-.034,.150,.45,.9,.752],[-.17,.156,0,1,.89]],
 [[.16,.010,0,1,0],[.0,.006,0,1,.16],[.0,0,1,.05,.16],[-.012,.095,.93,.36,.257],[-.048,.162,.70,.71,.333],[-.115,.198,.28,.96,.41],[-.27,.205,0,1,.565]]];
function kerbRun(g,R_,kind,hF,cF,u0){ // R_: [{x,z,nx,nz,u,brk}] 連續折線
  const pf=PROF[kind],m=pf.length;let last=-1,lc=null;for(let i=0;i<R_.length;i++){const p=R_[i],h=hF?hF(p.u):1;const c0=i<R_.length-1?cF(p.u+.01,R_[i+1].u-.01,p):lc;
   const row=c=>{const b=g.n;for(let k=0;k<m;k++){const[d,y,no,nu,pp]=pf[k];const hh=k>=(kind?3:3)?h:1;let NO=no,NU=nu;if(h<.95&&k>2){NO=lerp(.25,no,h);NU=lerp(1,nu,h)}const l=Math.hypot(NO,NU);g.v({position:[p.x+p.mx*d,y*hh+(1-hh)*.012,p.z+p.mz*d],normal:[p.nx*NO/l,NU/l,p.nz*NO/l],aP:[u0+p.u,pp,c,kind]})}return b};
   if(i===0){last=row(c0);lc=c0;continue}const cur=row(lc);for(let k=0;k<m-1;k++){if(k===1)continue;g.ix.push(last+k,cur+k,cur+k+1,last+k,cur+k+1,last+k+1)}last=i<R_.length-1&&c0!==lc?row(c0):cur;lc=c0}}
function pipR(rs,x,z){let c=false;for(const r of rs)for(let i=0,n=r.length,j=n-2;i<n;j=i,i+=2){const zi=r[i+1],zj=r[j+1];if((zi>z)!==(zj>z)&&x<(r[j]-r[i])*(z-zi)/(zj-zi)+r[i])c=!c}return c}
const bbox=f=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let q=0;q<f.length;q+=2){x0=Math.min(x0,f[q]);x1=Math.max(x1,f[q]);z0=Math.min(z0,f[q+1]);z1=Math.max(z1,f[q+1])}return{x0,x1,z0,z1}};
const ON={m:new Map(),at(x,z){const l=this.m.get(((x-M.b[0])/M.tl|0)*1000+((z-M.b[1])/M.tl|0));if(!l)return false;const X=x*10,Z=z*10;for(const p of l)if(X>=p.x0&&X<=p.x1&&Z>=p.z0&&Z<=p.z1&&pipR(p.r,X,Z))return true;return false}};
const tlEdge=(v,o)=>Math.abs((v-o)/M.tl-Math.round((v-o)/M.tl))*M.tl<.06;
// 沿環走訪面向車道的邊；isR(x,z) 判斷外側是否為路面
function ringWalk(r,sg,cb,isR){const n=r.length/2,P=[];for(let i=0;i<n;i++)P.push([r[i*2]/10,r[i*2+1]/10]);let u=0;const S=[];for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.01){S.push(null);continue}const nx=(b[1]-a[1])/l*sg,nz=-(b[0]-a[0])/l*sg;const tb=(tlEdge(a[0],M.b[0])&&tlEdge(b[0],M.b[0])&&Math.abs(a[0]-b[0])<.08)||(tlEdge(a[1],M.b[1])&&tlEdge(b[1],M.b[1])&&Math.abs(a[1]-b[1])<.08);
   const f=!tb&&(isR?isR((a[0]+b[0])/2+nx*.35,(a[1]+b[1])/2+nz*.35):true);S.push({a,b,l,nx,nz,u,f,tb});u+=l}
  const L=S.filter(Boolean);if(!L.length)return;const N=L.length;let st=L.findIndex((q,i)=>q.f&&!L[(i+N-1)%N].f);const closed=st<0&&L[0].f;if(st<0){if(!closed)return;st=0}
  let run=[];const flush=c=>{if(run.length)cb(run,c);run=[]};for(let k=0;k<N;k++){const q=L[(st+k)%N];if(q.f)run.push(q);else flush(false)}flush(closed)}
function runPts(run,closed,step=5,cuts=[]){const O=[];let u=0;const n=run.length;const mit=(a,b)=>{let mx=a.nx+b.nx,mz=a.nz+b.nz;const l=Math.hypot(mx,mz);if(l<.3)return[b.nx,b.nz,b.nx,b.nz];mx/=l;mz/=l;const k=Math.min(1.7,1/Math.max(.3,mx*b.nx+mz*b.nz));return[mx*k,mz*k,mx,mz]};
  for(let i=0;i<n;i++){const q=run[i],pv=i?run[i-1]:closed?run[n-1]:null;const M0=pv?mit(pv,q):[q.nx,q.nz,q.nx,q.nz];O.push({x:q.a[0],z:q.a[1],mx:M0[0],mz:M0[1],nx:M0[2],nz:M0[3],u,q});const ts=[];const k=Math.ceil(q.l/step);for(let j=1;j<k;j++)ts.push(q.l*j/k);for(const c of cuts)if(c>u+.02&&c<u+q.l-.02)ts.push(c-u);ts.sort((a,b)=>a-b);for(const t of ts)O.push({x:lerp(q.a[0],q.b[0],t/q.l),z:lerp(q.a[1],q.b[1],t/q.l),mx:q.nx,mz:q.nz,nx:q.nx,nz:q.nz,u:u+t,q});u+=q.l}
  const e=run[n-1],M1=closed?mit(e,run[0]):[e.nx,e.nz,e.nx,e.nz];O.push({x:e.b[0],z:e.b[1],mx:M1[0],mz:M1[1],nx:M1[2],nz:M1[3],u,q:e});O.L=u;return O}
const at2=(O,u)=>{let a=0,b=O.length-1;while(b-a>1){const m=a+b>>1;O[m].u<=u?a=m:b=m}const p=O[a],q=O[b],t=clamp((u-p.u)/((q.u-p.u)||1));const nx=lerp(p.nx,q.nx,t),nz=lerp(p.nz,q.nz,t),l=Math.hypot(nx,nz)||1;return{x:lerp(p.x,q.x,t),z:lerp(p.z,q.z,t),nx:nx/l,nz:nz/l}};
// ── 人行道鋪面
function walkMat(){return patch(new T.MeshStandardMaterial({roughness:.85}),{key:'walk2',u:{...RDTX(),tWA:{value:TX.wkA},tWB:{value:TX.wkB}},vp:'varying vec3 vN;',vb:'vN=normal;',fp:'varying vec3 vN;uniform sampler2DArray tWA,tWB;'+RDG,
 map:`vec2 wp=vWP.xz;bool sf=vN.y<.5;vec3 mk=msk(wp*.61),ck=msk(wp*.093);vec4 as=asph(sf?vec2(wp.x+wp.y,vWP.y):wp);vec2 zc=floor(wp/vec2(118.,94.)+.31);float zh=h21(zc);float ly=zh<.34?0.:zh<.56?1.:zh<.80?2.:3.;vec3 wu=vec3(wp*(ly>2.5?.40:.5),ly);vec3 wa=texture(tWA,wu).rgb;vec3 wb=texture(tWB,wu).rgb;vec3 rc=wa*wa;
  rc*=.74+.42*ck.b;float gum=smoothstep(.80,.86,texture(tR,vec3(wp*.37,1.)).g)*.18;rc*=1.-gum;rc=mix(rc,vec3(.05,.075,.022)*(.6+.8*as.a),smoothstep(.66,.88,ck.b*.6+texture2D(uNoise,wp*.05).r*.5)*.45);
  {float xy=smoothstep(735.,765.,wp.x)*smoothstep(1305.,1275.,wp.x)*smoothstep(168.,195.,wp.y)*smoothstep(618.,592.,wp.y);
   if(xy>.01&&!sf){vec2 g=vec2(1.2,.6),q=vec2(wp.x+mod(floor(wp.y/g.y),2.)*.6,wp.y),id=floor(q/g),p=mod(q,g);vec2 px=vec2(fwidth(wp.x),fwidth(wp.y))+1e-4;float j=max(bx(p.x,.008,px.x),bx(p.y,.008,px.y));float bd=step(.88,fract((wp.x+wp.y)*.085));vec3 gr=mix(vec3(.36,.355,.34),vec3(.22,.23,.245),bd)*(.88+.18*h21(id))*(.86+.22*ck.b)*(1.-.42*j);rc=mix(rc,gr,xy);}}
  if(sf)rc=concC(.30,ck.b,as.a);
  diffuseColor.rgb=rc;wet3(vWP,sf?0.:1.,-.03);diffuseColor.rgb*=mix(1.,.60,gWet*(.6+.4*gPud));vec2 rN=sf?vec2(0.):(wb.rg*2.-1.)*.9;float rR=sf?.85:wb.b;`,rough:'roughnessFactor=rR;'+WET_ROUGH,norm:RNRM,lp:WET_LP,out:WET_OUT})}
function lawnMat(){return patch(new T.MeshStandardMaterial({roughness:.95,userData:{lawn:1}}),{key:'lawn',u:{...RDTX(),tD:{value:TX.grassD},tN:{value:TX.grassN}},fp:'uniform sampler2D tD,tN;'+RDG,map:`vec2 wp=vWP.xz;vec3 a=texture2D(tD,wp/2.2).rgb*.6+texture2D(tD,wp.yx/3.7+.3).rgb*.4;vec3 mk=msk(wp*.4);float l=dot(a,vec3(.3,.5,.2));float dr=smoothstep(.50,.78,mk.b*.6+texture2D(uNoise,wp*.07).r*.45);diffuseColor.rgb=mix(mix(vec3(.105,.185,.030),vec3(.16,.22,.045),texture2D(uNoise,wp*.02).g)*(.25+2.3*l),vec3(.115,.085,.052)*(.4+1.6*l),dr*.75);wet3(vWP,1.,-.2);diffuseColor.rgb*=mix(1.,.72,gWet);vec2 rN=(texture2D(tN,wp/2.2).rg*2.-1.)*.8;`,rough:'roughnessFactor=mix(.95,.6,gWet);',norm:RNRM})}
// 花色：把貼圖上的紅／粉紅花換成黃、白、紫、桃
const FLR=`float flM(vec3 c){return smoothstep(.06,.20,max(c.r,c.b)-c.g);}vec3 flr(vec3 c,float v){float m=flM(c);float l=clamp(max(c.r,c.b)*1.25,.25,1.1);vec3 t=v<1.5?vec3(.98,.74,.07):v<2.5?vec3(.95,.94,.90):v<3.5?vec3(.50,.22,.72):vec3(.92,.26,.52);return mix(c,t*l,m);}`;
// 分隔島植床：露土、樹皮屑、落葉、蔓花生
function bedMat(){return patch(new T.MeshStandardMaterial({roughness:.95}),{key:'bed',u:{...RDTX(),tHA:{value:TX.hgA},tHB:{value:TX.hgB}},fp:'uniform sampler2DArray tHA,tHB;float h2_(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.85);}'+RDG,map:`vec2 wp=vWP.xz;vec4 as=asph(wp*1.7);vec3 mk=msk(wp*.8);float n=texture2D(uNoise,wp*.11).r,n2=texture2D(uNoise,wp*1.7).g;
  vec3 rc=vec3(.125,.083,.050)*(.30+1.55*as.a)*(.62+.72*n2);{vec2 c=wp*mat2(.8,.6,-.6,.8)/vec2(.085,.034);float k=h2_(floor(c));rc=mix(rc,vec3(.20,.125,.070)*(.4+1.1*k),step(.55,k)*.65*smoothstep(.5,.35,abs(fract(c.y)-.5)));}
  float cv=smoothstep(.47,.60,n*.72+mk.b*.30);vec3 ha=texture(tHA,vec3(wp*1.35,1.)).rgb,hb=texture(tHB,vec3(wp*1.35,1.)).rgb;vec3 gc=ha*ha*vec3(2.3,2.5,1.5);{vec2 c=wp/.17,i=floor(c);vec2 o=vec2(h2_(i),h2_(i+7.))*.6+.2;float d=length(fract(c)-o);gc=mix(gc,vec3(.80,.55,.03),step(h2_(i+3.),.17)*smoothstep(.17,.11,d));}rc=mix(rc,gc,cv);
  {vec2 c=wp/.21,i=floor(c);float a=h2_(i+11.)*6.28;vec2 o=vec2(h2_(i+5.),h2_(i+9.))*.5+.25,q=fract(c)-o;q=vec2(q.x*cos(a)+q.y*sin(a),(q.y*cos(a)-q.x*sin(a))*2.1);float k=h2_(i+2.);rc=mix(rc,mix(vec3(.26,.13,.04),vec3(.42,.27,.05),h2_(i+4.)),step(k,.34)*smoothstep(.21,.16,length(q)));}
  diffuseColor.rgb=rc;wet3(vWP,1.,-.2);diffuseColor.rgb*=mix(1.,.65,gWet);vec2 rN=mix((as.xy*2.-1.)*1.3,(hb.rg*2.-1.)*.9,cv);`,rough:'roughnessFactor=mix(.96,.6,gWet);',norm:RNRM})}
// 叢生植栽：四片交叉葉卡
function plantGeo(){if(WD.plG)return WD.plG;const P=[],N=[],U_=[],I=[];for(let k=0;k<4;k++){const a=k/4*TAU+.3,cx=Math.cos(a),sz=Math.sin(a),ln=.34,b=P.length/3;for(const[u,v]of[[-.5,0],[.5,0],[.5,1],[-.5,1]]){const o=.05+v*ln;P.push(-sz*u+cx*o,v*.94,cx*u+sz*o);N.push(cx*.45,.85,sz*.45);U_.push(u+.5,v)}I.push(b,b+1,b+2,b,b+2,b+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',nrm4(N));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(U_),2));g.setIndex(I);return WD.plG=g}
// ── 綠籬：修剪成形的連續體＋近景葉卡
const HGP=(()=>{const b=.5,P=[[-b,0],[-b-.02,.42],[-b+.03,.78],[-b+.12,.95],[-b+.30,1.0],[0,1.015],[b-.30,1.0],[b-.12,.95],[b-.03,.78],[b+.02,.42],[b,0]];return P})();
const UVIA=/^(市民大道|鄭州路)/;      // 整條在高架橋下、中央帶有花台的道路
class Hedges{constructor(){this.m=new Map();this.c=[];this.p=[];this.b=[[],[]]}
  // 叢生植栽／修剪球：先查佔用再登記
  tuft(x,z,y,cell,s,sy,v=0){if(!medPad(x,z,.36))return;const h=hash2(x*7.1,z*5.3);this.p.push({x,z,y,a:h*40,s:s*(.85+.3*h),sy:sy*(.82+.36*hash2(z,x)),e:[cell+16*v,h*.8-.1,0,0]})}
  ball(x,z,y,r,st){this.b[st].push({x,z,y,a:hash2(x,z)*TAU,s:r,sy:r*(.92+.16*hash2(z,x))});OCC.put(OCC.circ(x,z,r),y,y+r*1.75,'h')}
  g(x,z){const k=(x+4096>>8)+','+(z+8192>>8);let g=this.m.get(k);if(!g)this.m.set(k,g=new GB({position:3,normal:3,aH:4}));return g}
  // pts: [{x,z,nx,nz}] 每 ~1m；w 寬、h 高、y 底、st 樣式
  run(pts,w,h,y,st){let u1_=0;const n=pts.length;if(n<3)return;const g=this.g(pts[0].x,pts[0].z),m=HGP.length;let u=0;const rows=[];const GT=HGP.reduce((a,q,t)=>t?a+Math.hypot((q[0]-HGP[t-1][0])*w,(q[1]-HGP[t-1][1])*h):0,0);const NR=[];{let gv=0;for(let j=0;j<m;j++){const a=HGP[Math.max(0,j-1)],c=HGP[Math.min(m-1,j+1)];let no=-(c[1]-a[1])*h,nu=(c[0]-a[0])*w;const l=Math.hypot(no,nu)||1;no/=l;nu/=l;if(j)gv+=Math.hypot((HGP[j][0]-HGP[j-1][0])*w,(HGP[j][1]-HGP[j-1][1])*h);NR.push([no,nu,gv])}}const push=(p,k,ku)=>{const b=g.n;for(let j=0;j<m;j++){const d=HGP[j][0],q=HGP[j][1];const r=(hash2(p.x*3.1+j,p.z*2.7)-.5)*.07,r2=(hash2(p.z*3.3+j*2,p.x*1.9)-.5)*.05*(q>.1?1:0);const lp=q>.05?(Math.sin(p.x*3.9+p.z*4.7)+Math.sin(p.x*2.1-p.z*2.9+1.7)*.8+Math.sin(d*5+p.x*1.3+p.z*1.1))*.028:0;const D=d*w*(k*.55+.45)*(k>0?1:0)*(1+lp)+r*(q>.05?1:0)*Math.min(1,w*1.4),H=q*h*(k>0?.55+.45*k:0)*(1+lp)+r2*(k>0?1:0)*Math.min(1,h*2);const no=NR[j][0],nu=NR[j][1],gv=NR[j][2];const e=(1-k)*.8*ku;const tx=p.nz,tz=-p.nx;const N=[p.nx*no+tx*e,nu+.05,p.nz*no+tz*e],L=Math.hypot(N[0],N[1],N[2]);N[0]/=L;N[1]/=L;N[2]/=L;g.v({position:[p.x+p.nx*D,(p.y??y)+H,p.z+p.nz*D],normal:N,aH:[k<1?(ku<0?.6:u1_)+ku*(w/2-Math.abs(D)):u,k<1?H:Math.min(gv,GT-gv),st,Math.atan2(tz,tx)]})}rows.push(b)};
   const lerpP=(a,b,t)=>({x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t),nx:a.nx,nz:a.nz});push(pts[0],0,-1);u+=.02;push(lerpP(pts[0],pts[1],.02),.35,-1);u+=.18;push(lerpP(pts[0],pts[1],.2),.75,-1);u+=.4;push(lerpP(pts[0],pts[1],.55),1,0);for(let i=1;i<n-1;i++){const pv=i===1?lerpP(pts[0],pts[1],.55):pts[i-1];u+=Math.hypot(pts[i].x-pv.x,pts[i].z-pv.z);push(pts[i],1,0)}u1_=u+.3;const A=pts[n-2],B=pts[n-1];for(const[t,k]of[[.45,1],[.8,.75],[.98,.35],[1,0]]){u+=.3;push(lerpP(A,B,t),k,1)}
   for(let i=1;i<rows.length;i++)for(let j=0;j<m-1;j++){const a=rows[i-1]+j,b=rows[i]+j;g.ix.push(a,a+1,b+1,a,b+1,b)}
   for(const p of pts)OCC.put(OCC.circ(p.x,p.z,w*.56),p.y??0,(p.y??y)+h,'h');if(h>.34)for(const[i,j]of[[0,1],[n-1,n-2]]){const p=pts[i],q=pts[j],l=Math.hypot(q.x-p.x,q.z-p.z)||1,k=.30/l;this.c.push({x:lerp(p.x,q.x,k),z:lerp(p.z,q.z,k),y:p.y??y,a:Math.atan2(p.nx,p.nz),s:.62,sy:h*.97,sz:w*.82,e:[st,hash2(p.x,p.z),0,0]})}for(let i=1;i<n-1;i++){const p=pts[i];if(h>.34)this.c.push({x:p.x,z:p.z,y:p.y??y,a:Math.atan2(p.nx,p.nz)-PI/2,s:w,sy:h,sz:1,e:[st,hash2(p.x,p.z),0,0]})}}
  build(){const mt=patch(new T.MeshStandardMaterial({roughness:.6}),{key:'hedge',u:{tHA:{value:TX.hgA},tHB:{value:TX.hgB}},vp:'attribute vec4 aH;varying vec4 vH;varying vec3 vN;',vb:'vH=aH;vN=normal;\n#ifdef USE_INSTANCING\nvN=mat3(instanceMatrix)*normal;\n#endif\n',fp:'precision highp sampler2DArray;uniform sampler2DArray tHA,tHB;varying vec4 vH;varying vec3 vN;'+FLR,map:'float hs_=floor(vH.z+.5),hv_=hs_>3.5?hs_-3.:0.;if(hs_>3.5)hs_=mod(hs_,2.)<.5?2.:3.;vec3 hu=vec3(vH.xy*.95,hs_);vec3 ha=texture(tHA,hu).rgb;if(hv_>.5){vec3 h1=texture(tHA,hu+vec3(.37,.21,0.)).rgb,h3=texture(tHA,hu+vec3(.71,.58,0.)).rgb;ha=flM(h1)>.5?h1:flM(h3)>.5?h3:ha;ha=flr(ha,hv_);}vec3 hb=texture(tHB,hu).rgb;float vr=texture2D(uNoise,vWP.xz*.09).r;diffuseColor.rgb=ha*ha*mix(.75,1.35,vr)*1.5*mix(.55,1.,smoothstep(.0,.35,vH.y));',rough:'roughnessFactor=mix(.62,.36,uWet);',
    norm:'{vec3 N=normalize(vN),Tn=normalize(vec3(cos(vH.w),0.,sin(vH.w)));vec3 Bn=normalize(cross(Tn,N));vec2 b=hb.rg*2.-1.;normal=normalize((viewMatrix*vec4(N*max(hb.b*2.-1.,.35)+Tn*b.x*.9+Bn*b.y*.9,0.)).xyz);}',lp:'reflectedLight.indirectSpecular*=.4;'});
   for(const q of this.m.values()){const g=q.build(),c=g.boundingSphere;WD.lod.push({m:addMesh(g,mt,{cast:1}),x:c.center.x,z:c.center.z,r:c.radius+Q.det*.4})}this.m.clear();
   // 修剪球（黃金榕、七里香）：不規則球面
   const bl=st=>{const g=new GB({position:3,normal:3,aH:4}),R2=RNG(9+st),nu=18,nv=9,rw=[];for(let j=0;j<=nv;j++){const f=j/nv*PI*.80,r=[];for(let i=0;i<=nu;i++){const a=i%nu/nu*TAU,k=1+.035*Math.sin(a*3+f*4)+.03*Math.sin(a*5-f*6+1)+.02*Math.sin(a*8+f*9);const n=[Math.sin(f)*Math.cos(a),Math.cos(f),Math.sin(f)*Math.sin(a)];r.push(g.v({position:[n[0]*k,.86+n[1]*k*.90,n[2]*k],normal:n,aH:[i/nu*2.6,f*.55+.6,st,a+PI/2]}))}rw.push(r)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)g.ix.push(rw[j][i],rw[j][i+1],rw[j+1][i+1],rw[j][i],rw[j+1][i+1],rw[j+1][i]);return g.build()};
   // 葉卡：貼著輪廓面外翻
   const R=RNG(5),V=[],N=[],Uv=[],I=[];for(let i=0;i<30;i++){const t=R()*.92+.04;let acc=0;const seg=[];for(let k=1;k<HGP.length;k++)seg.push(Math.hypot(HGP[k][0]-HGP[k-1][0],(HGP[k][1]-HGP[k-1][1])*.7));const tot=seg.reduce((a,b)=>a+b);let d=t*tot,k=0;while(d>seg[k]&&k<seg.length-1){d-=seg[k];k++}const f=d/seg[k],a=HGP[k],b=HGP[k+1];const cx=lerp(a[0],b[0],f),cy=lerp(a[1],b[1],f);let no=-(b[1]-a[1])*.7,nu=b[0]-a[0];const l=Math.hypot(no,nu);no/=l;nu/=l;const z=(R()-.5)*1.05,w=.20+R()*.08,hh=.26+R()*.10,ya=R()*TAU;const up=V3(no*.9+(R()-.5)*.7,nu*.9+.35,(R()-.5)*.8).normalize();const rt=V3(Math.cos(ya),.0,Math.sin(ya)).cross(up).normalize();const o=V3(cx-no*.10,cy*1.-nu*.10,z);const b0=V.length/3;for(const[p,q]of[[-1,0],[1,0],[1,1],[-1,1]]){V.push(o.x+rt.x*w*p+up.x*hh*q,o.y+rt.y*w*p/.7+up.y*hh*q/.7,o.z+rt.z*w*p+up.z*hh*q);const nn=V3(no,nu,0).multiplyScalar(.8).addScaledVector(up,.5).normalize();N.push(nn.x,nn.y,nn.z);Uv.push((p+1)/2,q)}I.push(b0,b0+1,b0+2,b0,b0+2,b0+3)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(V),3));g.setAttribute('normal',nrm4(N));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(Uv),2));g.setIndex(I);
   new Inst(g,cardMat(),this.c,{dist:Q.det*.36,max:1300,extra:1,cell:16});
   new Inst(plantGeo(),cardMat(),this.p,{dist:Q.det*.40,max:1500,extra:1,cell:16});for(const k of[0,1])new Inst(bl(k),mt,this.b[k],{dist:Q.det*1.1,max:160,cast:1})}}
let _cm=null;const cardMat=()=>_cm??=patch(new T.MeshStandardMaterial({roughness:.55,side:T.DoubleSide,alphaTest:.45,map:TX.pl}),{key:'pcard',vp:'attribute vec4 aX;varying vec4 vX_;',vb:'vX_=aX;transformed.x+=sin(uTime*1.7+instanceMatrix[3].x*.7+position.z*3.)*.012*uv.y*(1.+aX.z*6.);',fp:'varying vec4 vX_;'+FLR,map:'{vec2 u=vMapUv;float c=floor(vX_.x+.5),fv=floor(c/16.);c-=fv*16.;if(vX_.z>.5)u=u;u=(vec2(mod(c,4.),2.-floor(c/4.))+clamp(u,.01,.99))/vec2(4.,3.);vec4 t=texture2D(map,u);if(fv>.5)t.rgb=flr(t.rgb,fv);diffuseColor=vec4(t.rgb*(.75+.6*vX_.y)*1.45,t.a);}',rough:'roughnessFactor=mix(.62,.40,uWet);',norm:'normal*=faceDirection;',lp:'reflectedLight.indirectSpecular*=.22;'});
// ── 主流程
// 中央公車專用道的月台：放在停止線前的側月台島上，同一條路同方向至少隔 190 公尺；登錄占地讓綠籬、路燈讓開
const BUSL=24;
function busStations(isMed){const O=WD.busSt=[],near={};
  for(const e of NAV.E){const D=e.dm;if(!D||!D.bus)continue;for(const d of[1,-1])for(let bk=0;bk<=48;bk+=8){const s0=d>0?e.L-e.tb-9-BUSL/2-bk:e.ta+9+BUSL/2+bk;if(e.L-e.ta-e.tb<BUSL+22+bk)break;let ok=1;const at=s=>{const q=eAt(e,s);return[q[0]+q[3]*D.m*d,q[2]+q[4]*D.m*d,q]};
    for(let u=-BUSL/2-1;u<=BUSL/2+1;u+=1){const p=at(s0+u);if(!isMed(p[0],p[1])){ok=0;break}}if(!ok)continue;const a=at(s0-BUSL/2),b=at(s0+BUSL/2),p=[(a[0]+b[0])/2,(a[1]+b[1])/2],cl=Math.hypot(b[0]-a[0],b[1]-a[1]);let dv=0;for(let u=-BUSL/2;u<=BUSL/2;u+=2){const c=at(s0+u);dv=Math.max(dv,Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/cl)}if(dv>.1)continue; // 彎道上放不下直月台，往後找直的地方
    const L=near[e.n+d]??=[];if(L.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<190))break;const r=-Math.atan2((b[1]-a[1])*d,(b[0]-a[0])*d),R=OCC.rect(p[0],p[1],r,-BUSL/2,BUSL/2,-.72,.78);if(OCC.hit(R,.1,3.1,'lrp'))continue;
    L.push(p);OCC.put(R,.1,3.1,'l');O.push({x:p[0],z:p[1],y:.15,a:r});break}}
  // 忠孝西路臺北車站前：北側人行道上的長月台（街景 J153）
  for(const e of NAV.E){if(e.n!=='忠孝西路'||!'ABC'.includes(e.t))continue;const m=eAt(e,e.L/2);if(m[0]<-2112)continue;const d=eAt(e,e.L/2+1)[0]<m[0]?1:-1,o=(e.w+1.5)*d,at=s=>{const q=eAt(e,s);return[q[0]+q[3]*o,q[2]+q[4]*o]};
    for(let s=e.ta+20;s<e.L-e.tb-20;s+=28){const a=at(s-BUSL/2),b=at(s+BUSL/2),p=[(a[0]+b[0])/2,(a[1]+b[1])/2],r=-Math.atan2((b[1]-a[1])*d,(b[0]-a[0])*d),R=OCC.rect(p[0],p[1],r,-BUSL/2,BUSL/2,-.72,.78);if(OCC.hit(R,.1,3.1,'lrpb'))continue;OCC.put(R,.1,3.1,'l');O.push({x:p[0],z:p[1],y:.15,a:r})}}}
// 只裁標線網格。逐半平面扣掉路口，斜交時保留沒有進入交會區的車道。
function clipLanePaint(g,first,polygons){
  const ix=g.ix,src=ix.a.slice(first,ix.length);
  ix.length=first;
  function intersect(i,j,t){
    const vertex={};
    for(const k of g.K){
      const w=g.at[k],d=g.d[k],values=[];
      for(let u=0;u<w;u++)values.push(lerp(d[i*w+u],d[j*w+u],t));
      vertex[k]=values;
    }
    return g.v(vertex);
  }
  function subtract(poly,mask,out){
    let inside=poly;
    for(let k=0;k<mask.length;k+=2){
      const x=mask[k],z=mask[k+1],dx=mask[(k+2)%mask.length]-x,dz=mask[(k+3)%mask.length]-z;
      const dist=i=>dx*(g.d.position[3*i+2]-z)-dz*(g.d.position[3*i]-x);
      const left=[],right=[];
      let i=inside.at(-1),a=dist(i);
      for(const j of inside){
        const b=dist(j);
        if((a<0)!==(b<0)){
          const cut=intersect(i,j,a/(a-b));
          left.push(cut);right.push(cut);
        }
        (b<0?right:left).push(j);
        i=j;a=b;
      }
      if(right.length>=3)out.push(right);
      if(left.length<3)return;
      inside=left;
    }
  }
  for(let i=0;i<src.length;i+=3){
    let parts=[[src[i],src[i+1],src[i+2]]];
    for(const mask of polygons){
      const next=[];
      for(const part of parts)subtract(part,mask,next);
      parts=next;
      if(!parts.length)break;
    }
    for(const part of parts)for(let j=2;j<part.length;j++)ix.push(part[0],part[j-1],part[j]);
  }
}

async function buildRoads(){
  const R=RNG(2718),DP=WD.dcP=new Decals(),DI=WD.dcI=new Decals(),mr=baseRoadMat(),mw=walkMat();
  const tileOf=(i,j)=>i*1000+j,reg=(map,k,v)=>{let l=map.get(k);if(!l)map.set(k,l=[]);l.push(v)};
  for(const[i,j,ps]of M.road)for(const r of ps)reg(ON.m,tileOf(i,j),{r,...bbox(r[0])});
  for(const[i,j,ps]of M.walk)for(const r of ps)reg(GND.pl,tileOf(i,j),{r,...bbox(r[0]),h:.15});
  WD.med=[];for(const[t,rs]of M.med){const p={r:rs,...bbox(rs[0]),h:.2,t};WD.med.push(p);const tl=M.tl;for(let i=(p.x0/10-M.b[0])/tl|0;i<=((p.x1/10-M.b[0])/tl|0);i++)for(let j=(p.z0/10-M.b[1])/tl|0;j<=((p.z1/10-M.b[1])/tl|0);j++)reg(GND.pl,tileOf(i,j),p)}
  const isMed=(x,z)=>GND.walk(x,z)>.18,isWalk=(x,z)=>{const w=GND.walk(x,z);return w>.1&&w<.18};
  // 號誌路口的停止線
  const SG=new Set(M.sig.map(q=>q[1]+'_'+(q[2]!==0?1:0)));
  const ends=e=>{const f=k=>{const tr=k?e.tb:e.ta;if(SG.has(e.i+'_'+k)&&e.L>tr+14)return tr+7.02;if(tr>.5&&'CEF'.includes(e.t)&&e.L>tr+12)return tr+(e.t==='F'?1.1:2.2);return 0};return[f(0),f(1)]};
  // 1. 車道帶
  const PKS=new Map();for(const q of M.pkst||[]){if(!PKS.has(q[0]))PKS.set(q[0],new Set());PKS.get(q[0]).add(q[1])}
  const ch=new Map(),lg=(x,z)=>{const k=(x+4096>>8)+','+(z+8192>>8);let g=ch.get(k);if(!g)ch.set(k,g=LG());return g};
  for(const e of NAV.E){if(SLICE.due())await SLICE.yield();e.flat=true;for(let k=2;k<e.p.length;k+=3)if(e.p[k]!==0){e.flat=false;break}if(!'ABCDEF'.includes(e.t))continue;const S0=e.ta,S1=e.L-e.tb;e.rs0=S0;e.rs1=S1;if(S1-S0<(S0||e.tb?3:.3))continue;const K=e.lk=laneK(e);if(/圓環/.test(e.n))K[3]&=~RF.EDGE;for(const q of PKS.get(e.i)||[])K[3]|=q>0?32768:65536;const [qa,qb]=e.st=e.ow?[0,ends(e)[1]]:ends(e);const sA=qa?qa:-1e5,sB=qb?e.L-qb:1e5,sd=e.sd=(e.i*.61803)%1;
    const cuts=M.paintCuts?.[e.i];
    const paint=lg(eAt(e,S0)[0],eAt(e,S0)[2]),first=paint.ix.length;
    const S=[S0];for(const s of e.lb?[...new Set([...e.s,...e.lb.s])].sort((a,b)=>a-b):e.s)if(s>S.at(-1)+(e.lb?.3:0)&&s>S0+.6&&s<S1-.6)S.push(s);S.push(S1);const P=[],N=[],LB=e.lb,wM=LB?(i,o)=>lbW(e,S[i],o):undefined;for(const s of S){const q=eAt(e,s);P.push([q[0],q[1],q[2]]);N.push([q[3],q[4]])}if(e.dm){const g=paint,X=[sA,sB,S0,S1],D=e.dm,c=(D.a+D.b)/2,h=(D.b-D.a)/2;ribbonGeo(g,P,N,S,D.c,K,X,sd,LB?48:2,undefined,undefined,wM);if(D.bi)for(const k of[-1,1]){const fw=k>0,Q=P.map((p,i)=>[p[0]+N[i][0]*c*k,p[1],p[2]+N[i][1]*c*k]);ribbonGeo(g,fw?Q:Q.reverse(),fw?N:N.map(n=>[-n[0],-n[1]]).reverse(),fw?S:S.map(s=>e.L-s).reverse(),h,[0,D.sn,(h*2-1)/D.sn,RF.EDGE|RF.OW|RF.BOX|(PKS.get(e.i)?.has(k)?32768:0)],fw?[-1e5,sB,S0,S1]:[-1e5,qa?e.L-qa:1e5,e.L-S1,e.L-S0],(sd+.31*k+1)%1,LB?28:2,undefined,undefined,LB?fw?(i,o)=>lbW(e,S[i],c+o)-c:(i,o)=>-c-lbW(e,S[S.length-1-i],-c-o):undefined)}else for(const k of[-1,1])ribbonGeo(g,P.map((p,i)=>[p[0]+N[i][0]*c*k,p[1],p[2]+N[i][1]*c*k]),N,S,h,[0,D.sn,(h*2-1)/D.sn,RF.EDGE|RF.OW|RF.BOX|(PKS.get(e.i)?.has(k)?(k>0?32768:65536):0)],X,(sd+.31*k+1)%1,2)}
    else ribbonGeo(paint,P,N,S,e.w,K,[sA,sB,S0,S1],sd,LB?Math.ceil(e.w*3):2,undefined,undefined,wM);
    if(cuts)clipLanePaint(paint,first,Object.values(cuts));
  }
  batch([...ch.values()].map(g=>g.build()),laneMat(),{ro:-3});if(FOCUS.flush)await FOCUS.flush();else if(SLICE.due())await SLICE.yield();
  // 2. 底面與人行道（在行人穿越道處切出無障礙坡道；FOCUS.on 時依鏡頭距離由近到遠分批即時顯示）
  const grpEmit=async(list,fn,mat,opt)=>{
    if(FOCUS.on){const B=new Map(),tl=M.tl;for(const item of list){const[i,j]=item,k=(i>>1)+','+(j>>1);let q=B.get(k);if(!q)B.set(k,q={x:M.b[0]+((i|1)+.5)*tl,z:M.b[1]+((j|1)+.5)*tl,a:[]});q.a.push(item)}
      const todo=[...B.values()];let ver=-1,wave=0;
      while(todo.length){if(ver!==FOCUS.ver){ver=FOCUS.ver;todo.sort((a,b)=>FOCUS.dist2(a.x,a.z)-FOCUS.dist2(b.x,b.z))}
        const take=wave<2?12:wave<5?28:56;const gs=[];for(const q of todo.splice(0,take)){const g=new GB({position:3,normal:3});for(const[,,ps]of q.a)fn(ps,g);if(g.n)gs.push(g.build());if(SLICE.due())await SLICE.yield()}
        if(gs.length)batch(gs,mat,opt);wave++;if(FOCUS.flush)await FOCUS.flush()}return}
    const C=new Map();for(const[i,j,ps]of list){const k=(i>>1)+','+(j>>1);let g=C.get(k);if(!g)C.set(k,g=new GB({position:3,normal:3}));fn(ps,g);if(SLICE.due())await SLICE.yield()}
    batch([...C.values()].map(g=>g.n?g.build():null),mat,opt)};
  await grpEmit(M.road,(ps,g)=>ringsGeo(ps,0,g,null),mr,{ro:2});{const g=new GB({position:3,normal:3});ringsGeo(M.runway,.004,g);addMesh(g.build(),mr,{ro:2})}
  // 坡道位置：斑馬線兩端
  const NT=new Map();WD.ramps=[];for(const[x,z,a,w]of M.cw){const X=x/10,Z=z/10,A=a+PI/2,c=Math.cos(A),s=Math.sin(A);for(const sd of[-1,1]){let h=null;for(let o=w/20-1.2;o<w/20+3.4;o+=.08){const px=X+c*o*sd,pz=Z+s*o*sd;if(isWalk(px,pz)){h=[px,pz];break}}if(!h)continue;const l=GND.pl.get(((h[0]-M.b[0])/M.tl|0)*1000+((h[1]-M.b[1])/M.tl|0));let bd=.5,br=null,bu=0,bl=0;if(l)for(const p of l)if(!p.t)for(const r of p.r){let u=0;const n=r.length;for(let i=0;i<n;i+=2){const ax=r[i]/10,az=r[i+1]/10,bx_=r[(i+2)%n]/10,bz=r[(i+3)%n]/10,L=Math.hypot(bx_-ax,bz-az)||1e-6;const t=clamp(((h[0]-ax)*(bx_-ax)+(h[1]-az)*(bz-az))/L/L),d=Math.hypot(ax+(bx_-ax)*t-h[0],az+(bz-az)*t-h[1]);if(d<bd){bd=d;br=r;bu=u+t*L}u+=L}if(br===r)bl=u}
    if(!br||bu<1.6||bu>bl-1.6)continue;let q=NT.get(br);if(!q)NT.set(br,q=[]);if(q.every(k=>Math.abs(k-bu)>3.2))q.push(bu)}}
  const HW=1.25,DPH=1.15;
  // 導盲磚：一塊 30 cm，只鋪在人行道上；人行道窄或斜向收邊時少鋪，不可伸到草地、廣場或車道
  const tactile=m=>{const ia=Math.atan2(m.nz,m.nx),D=DPH+.02,P=(d,v)=>[m.x-m.nx*d-m.nz*v,m.z-m.nz*d+m.nx*v],ok=(d,v)=>[[.01,.01],[.29,.01],[.29,.29],[.01,.29],[.15,.15]].every(([a,b])=>isWalk(...P(d+a,v+b)));
    // 60 cm 一格（2×2 塊）：整格放得下就整格畫，否則逐塊畫；d 為離坡道內緣、v 為橫向的起點
    const put=(d,v,h,c)=>{if(h.every(q=>q)){const[x,z]=P(d+.3,v+.3);DI.add(x,.158,z,ia,.6,.6,c);return}for(let i=0;i<4;i++)if(h[i]){const a=(i>>1)*.3,b=(i&1)*.3,[x,z]=P(d+a+.15,v+b+.15);DI.add(x,.158,z,ia,.3,.3,c,0,.25,[b-.15,.15-a])}};
    const row=[];for(let i=0;i<8;i++){const v=-1.2+i*.3,a=ok(D,v);row.push([a,a&&ok(D+.3,v)])}if(row.filter(q=>q[0]).length<4)return;
    for(let i=0;i<8;i+=2)put(D,-1.2+i*.3,[row[i][0],row[i+1][0],row[i][1],row[i+1][1]],77);
    let n=0;while(n<6&&ok(D+.6+n*.3,-.3)&&ok(D+.6+n*.3,0))n++;if(n<2||!row[3][1]||!row[4][1])return;for(let i=0;i<n;i+=2)put(D+.6+i*.3,-.3,[1,1,i+1<n,i+1<n],78)};
  const cutRing=(r,sg,us,g)=>{const n=r.length/2,P=[];let u=0;for(let i=0;i<n;i++){const a=[r[i*2]/10,r[i*2+1]/10],b=[r[(i*2+2)%(n*2)]/10,r[(i*2+3)%(n*2)]/10],l=Math.hypot(b[0]-a[0],b[1]-a[1]);P.push({x:a[0],z:a[1],u,nx:(b[1]-a[1])/(l||1)*sg,nz:-(b[0]-a[0])/(l||1)*sg,l,b});u+=l}
    const at=q=>{let k=0;while(k<n-1&&P[k+1].u<=q)k++;const p=P[k],t=(q-p.u)/(p.l||1);return{x:lerp(p.x,p.b[0],t),z:lerp(p.z,p.b[1],t),nx:p.nx,nz:p.nz}};const O=[];let i=0;us.sort((a,b)=>a-b);
    for(const c of us){const a=c-HW,b=c+HW;while(i<n&&P[i].u<a-.02){O.push(P[i].x,P[i].z);i++}const q=[a];while(i<n&&P[i].u<=b+.02){if(P[i].u>a+.1&&P[i].u<b-.1)q.push(P[i].u);i++}for(const v of[a+.35,b-.35])q.push(v);q.push(b);q.sort((x,y)=>x-y);const mid=at(c),A=at(a),B=at(b);let ok=1;const o=q.map(at),inn=q.map((v,k)=>({x:o[k].x-mid.nx*DPH,z:o[k].z-mid.nz*DPH}));
      O.push(A.x,A.z);for(const p of inn)O.push(p.x,p.z);O.push(B.x,B.z);
      // 坡面
      const row=o.map((p,k)=>{const t=clamp(Math.min(q[k]-a,b-q[k])/.35);return[g.v({position:[p.x,.15-.128*t,p.z],normal:[mid.nx*.10,.995,mid.nz*.10]}),g.v({position:[inn[k].x,.151,inn[k].z],normal:[mid.nx*.10,.995,mid.nz*.10]})]});for(let k=1;k<row.length;k++){const[e,f]=row[k-1],[h,m]=row[k];sg>0?g.quad(e,f,m,h):g.quad(e,h,m,f)}
      tactile(mid);WD.ramps.push({x:mid.x,z:mid.z,nx:mid.nx,nz:mid.nz})}
    while(i<n){O.push(P[i].x,P[i].z);i++}return O.map(v=>v*10)};
  const sgn=(r,outer)=>{const m=r.length;let ar=0;for(let i=0,j=m-2;i<m;j=i,i+=2)ar+=r[j]*r[i+1]-r[i]*r[j+1];return(ar>0?1:-1)*(outer?1:-1)};
  await grpEmit(M.walk,(ps,g)=>ringsGeo(ps.map(rs=>rs.map((r,k)=>NT.has(r)?cutRing(r,sgn(r,k===0),NT.get(r),g):r)),.15,g,-.02),mw);
  // 3. 緣石、側溝
  const nearE=(x,z)=>{let b=null,bd=3.2;const l=NAV.sh.at(x,z);if(l)for(const s of l){if(!'ABCDEF'.includes(s.e.t))continue;const dx=x-s.x,dz=z-s.z,t=clamp(dx*s.tx+dz*s.tz,0,s.l),d=Math.hypot(dx-s.tx*t,dz-s.tz*t)-s.w;if(d<bd){bd=d;b={e:s.e,s:s.s0+t,o:dx*-s.tz+dz*s.tx}}}return b};
  const PKH=new Hash(16);for(let i=0;i<(M.park||[]).length;i+=5){const x=M.park[i]/10,z=M.park[i+1]/10;PKH.add(x-5,z-5,x+5,z+5,[x,z,M.park[i+3]===2||M.park[i+3]===3?4.6:3.4])}const paint=(x,z)=>{if(PKH.at(x,z)?.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]))return 0;const n=nearE(x,z);if(!n)return 1;const e=n.e,[qa,qb]=e.st||[0,0];if(e.t==='E'&&hash2(e.i,17)<.5)return 0;const ds=n.o>0?(qb?e.L-n.s:99):(qa?n.s:99),d2=Math.min(n.s,e.L-n.s);if(d2<Math.max(e.ta,e.tb)+6||ds<20)return 1;const h=hash2(Math.floor(n.s/38)+(n.o>0?77:0),e.i);return h<.30?1:h<.44?2:0};
  WD.nose=[];const NZ=[];for(const e of NAV.E){if(!e.lk||!(e.lk[0]>.5||e.dm))continue;for(const[c,m]of CS_(e))for(const d of[1,-1]){const eA=s=>{const q=eAt(e,s);q[0]+=q[3]*c;q[2]+=q[4]*c;return q};let s=d>0?e.ta:e.L-e.tb,hit=null;for(let k=0;k<26;k+=.25){const q=eA(s+d*k);if(isMed(q[0],q[2])){hit={q,k};break}}if(hit&&(d>0?e.ta:e.tb)>3){const q=eA(s+d*(hit.k+.9));const o={ns:e.dm,x:q[0],z:q[2],y:.2,a:Math.atan2(-q[4]*d,q[3]*d),fx:q[4]*d,fz:-q[3]*d,nx:q[3],nz:q[4],m};NZ.push(o);if(e.t!=='D')WD.nose.push(o)}}}
  const NH=new Hash(16);for(const o of NZ)NH.add(o.x-o.m-6,o.z-o.m-6,o.x+o.m+6,o.z+o.m+6,o);const nosed=(x,z)=>{for(const o of NH.at(x,z)||[]){const dx=x-o.x,dz=z-o.z,f=dx*o.fx+dz*o.fz,l=Math.abs(dx*o.nx+dz*o.nz);if(f<3.6&&f>-3.5&&l<o.m+.6)return 1}return 0};
  WD.lod??=[];const km=kerbMat();const KG=new Map(),kg=(x,z)=>{const k=Math.floor(x/256)+','+Math.floor(z/256);let g=KG.get(k);if(!g)KG.set(k,g=new GB({position:3,normal:3,aP:4}));return g};
  for(const[i,j,ps]of M.walk){for(const rs of ps)rs.forEach((r,ri)=>{const sg=sgn(r,ri===0),us=NT.get(r)||[];ringWalk(r,sg,(run,cl)=>{const cuts=[];const base=run[0].u,tot=run.reduce((a,q)=>a+q.l,0),per=run.length&&r.length?1:1;const loc=[];for(const c of us){let v=null,acc=0;for(const q of run){if(c>=q.u-.01&&c<=q.u+q.l+.01){v=acc+c-q.u;break}acc+=q.l}if(v!=null)loc.push(v)}for(const c of loc)cuts.push(c-HW,c-HW+.35,c,c+HW-.35,c+HW);const P=runPts(run,cl,6,cuts);const hF=loc.length?u=>{let h=1;for(const c of loc)h=Math.min(h,1-clamp((HW-Math.abs(u-c))/.35)*.88);return h}:null;
     kerbRun(kg(P[0].x,P[0].z),P,0,hF,(u,u1,p)=>{for(const c of loc)if(u>c-HW-.1&&u<c+HW)return 0;return paint(p.x+p.nx*.5,p.z+p.nz*.5)},hash2(base,r[0])*40)},(x,z)=>ON.at(x,z))});if(SLICE.due())await SLICE.yield()}
  for(const p of WD.med){p.r.forEach((r,ri)=>ringWalk(r,sgn(r,ri===0),(run,cl)=>{const O=runPts(run,cl,.5),cut=[];for(let i=1;i<O.length;i++)if(nosed(O[i].x,O[i].z)!==nosed(O[i-1].x,O[i-1].z))cut.push((O[i].u+O[i-1].u)/2);const P=runPts(run,cl,8,cut);kerbRun(kg(P[0].x,P[0].z),P,1,null,(u,u1)=>{const q=at2(O,(u+u1)/2);return nosed(q.x,q.z)?3:0},hash2(r[0],r[1])*40)}));if(SLICE.due())await SLICE.yield()}
  for(const g of KG.values()){const b=g.build(),m=addMesh(b,km,{ro:-2});const c=b.boundingSphere.center;WD.lod.push({m,x:c.x,z:c.z,r:b.boundingSphere.radius})}
  if(FOCUS.flush)await FOCUS.flush();
  // 4. 分隔島面
  const bd=new GB({position:3,normal:3});const inset=(r,sg,d)=>{const n=r.length/2,P=[];for(let i=0;i<n;i++){const x=r[i*2]/10,z=r[i*2+1]/10;if(!P.length||Math.hypot(x-P.at(-1)[0],z-P.at(-1)[1])>.03)P.push([x,z])}const m=P.length,o=[];for(let i=0;i<m;i++){const a=P[(i+m-1)%m],b=P[i],c=P[(i+1)%m],l1=Math.hypot(b[0]-a[0],b[1]-a[1])||1,l2=Math.hypot(c[0]-b[0],c[1]-b[1])||1;const n1=[(b[1]-a[1])/l1*sg,-(b[0]-a[0])/l1*sg],n2=[(c[1]-b[1])/l2*sg,-(c[0]-b[0])/l2*sg];let mx=n1[0]+n2[0],mz=n1[1]+n2[1];const l=Math.hypot(mx,mz)||1;mx/=l;mz/=l;const k=d*Math.min(1.8,1/Math.max(.3,mx*n2[0]+mz*n2[1]));o.push((b[0]-mx*k)*10,(b[1]-mz*k)*10)}return o};
  {const gr=new GB({position:3,normal:3}),pv=new GB({position:3,normal:3});for(const p of WD.med)ringsGeo([p.r.map((r,k)=>inset(r,sgn(r,k===0),.17))],.192,p.t==='D'?pv:p.t==='A'?bd:gr,null);
   // 島頭鋪面
   for(const o of WD.nose){const rw=[],F=o.m>3?2.6:1.3;for(let f=-1.1;f<=F+.01;f+=.2){const h=[-1,1].map(sd=>{let w=0;while(w<o.m+1&&isMed(o.x+o.fx*f+o.nx*w*sd,o.z+o.fz*f+o.nz*w*sd))w+=.05;return(w-.24)*sd});if(h[0]>-.12||h[1]<.12)continue;rw.push(h.map(w=>pv.v({position:[o.x+o.fx*f+o.nx*w,.2005,o.z+o.fz*f+o.nz*w],normal:[0,1,0]})))}const up=o.fx*o.nz-o.fz*o.nx>0;for(let i=1;i<rw.length;i++)up?pv.quad(rw[i-1][0],rw[i-1][1],rw[i][1],rw[i][0]):pv.quad(rw[i-1][0],rw[i][0],rw[i][1],rw[i-1][1])}
   if(gr.n)addMesh(gr.build(),lawnMat());if(pv.n)addMesh(pv.build(),mw)}
  if(FOCUS.flush)await FOCUS.flush();
  // 5. 標字、箭頭、停等區、待轉區、孔蓋（箭頭依 OSM 的 turn:lanes 與轉向限制，M.trn 由內到外每車道一碼）
  const ARR={l:43,s:42,r:44,a:45,b:46},TRN=M.trn||{};
  const word=(e,q,o,d,s0,ws,len=2.2,wid=1.05,gap=.75,col=0,wr=.3)=>{const n=ws.length;for(let i=0;i<n;i++){const qq=q+(i+.5)*(len+gap);const s=d>0?s0-qq:s0+qq;DP.on(e,s,o*d,d,len,wid,DGL[ws[i]],col,wr)}};
  for(const e of NAV.E){if(SLICE.due())await SLICE.yield();const t=e.t;if(!e.lk||!'ABCDEF'.includes(t))continue;const[m,n,lw,f]=e.lk,len=e.rs1-e.rs0;
    if(e.dm&&e.dm.bi){for(const d of[1,-1]){const st=d>0?e.st[1]:e.st[0];if(!st)continue;const s0=d>0?e.L-st:st,T_=TRN[e.i+'_'+(d>0?1:0)],N1=e.dm.o.length-1,wr=.2+.4*hash2(e.i,7);for(const back of[11.5,41])if(len>back+24)e.dm.o.forEach((o,i)=>{const h=T_&&T_[i],c=h?ARR[h]:i===0?43:i===N1?46:42;if(c)DP.on(e,d>0?s0-back:s0+back,o*d,d,5,1.5,c,0,wr)})}}
    else if(e.dm){const D=e.dm,O=D.o,N1=O.length-1,s1=e.st[1]?e.L-e.st[1]:e.rs1-3,s0=e.rs0+(e.st[0]?9:3),T_=TRN[e.i+'_1'],wr=.2+.4*hash2(e.i,7),bo=D.cf?-D.c+D.c/4*1.1:0;
      const wd=(s,o,d,ws,wid,c)=>ws.forEach((w,i)=>DP.on(e,s+(1.5-i)*3.1*d,o,d,2.4,wid,DGL[w],c,wr)),BW=['公','車','專','用'];
      if(e.st[1])for(const back of[11.5,41])if(s1-back>s0+4)O.forEach((o,i)=>{const h=T_&&T_[i],c=i===0?(h==='s'?42:h==='l'?43:45):i===N1?(h==='s'?42:h==='r'?44:46):42;DP.on(e,s1-back,o,1,5,1.5,c,0,wr)});
      for(let s=s0+20;s<s1-52;s+=62){if(D.cf){wd(s+9,bo,-1,BW,1.35,0);DP.on(e,s-1,bo,-1,2.5,1.0,47,0,wr);wd(s+23,-1.5,1,['禁','行','機','車'],1.15,1)}else for(const d of[1,-1]){const o=d*D.c*.5;wd(s+9,o,d,BW,1.35,0);DP.on(e,s+9-9*d,o,d,2.5,1.0,47,0,wr)}}}
     else if(e.ow){for(let s=e.rs0+12;s<e.rs1-8;s+=30)for(let i=0;i<n;i++)DP.on(e,s,laneOff(e,i),1,5,1.5,42,0,.3)}
     if(e.ow&&!e.dm)continue;
    if(!e.dm)for(const d of[1,-1]){const st=d>0?e.st[1]:e.st[0];const s0=d>0?e.L-st:st,room=len-(st||0)-(d>0?e.st[0]:e.st[1])-2,sig=SG.has(e.i+'_'+(d>0?1:0)),wr=.15+.55*hash2(e.i*3+d,7);const S=q=>d>0?s0-q:s0+q,lc=i=>m+(i+.5)*lw;
     if(st&&sig&&n>1){if(room>12)for(let i=n>2?1:0;i<n;i++)DP.on(e,S(2.45),lc(i)*d,d,2.5,1.75,48,0,wr);
       if(room>26){for(let i=0;i<n;i++){const bus=(f&RF.BUS)&&i===0;if(bus)continue;const T_=TRN[e.i+'_'+(d>0?1:0)],h=T_&&T_[T_.length===n?i:Math.round(i*(T_.length-1)/Math.max(1,n-1))],c=h?h==='c'?(i<n/2?43:44):ARR[h]:n>2?(i===0||(i===1&&f&RF.BUS)?43:i===n-1?46:42):(i===0?45:46);if(!c)continue;DP.on(e,S(11.5),lc(i)*d,d,5,1.5,c,0,wr);if(room>70)DP.on(e,S(41),lc(i)*d,d,5,1.5,c,0,wr+.1)}
         if(n>2&&!(f&RF.BUS)&&room>40)word(e,17,lc(0),d,s0,'機行禁車'.length?['禁','行','機','車']:[],2.3,1.15,.8,1,wr);
         if(f&RF.BUS&&room>40){word(e,9,lc(0),d,s0,['公','車','專','用'],2.4,1.35,.8,0,wr);DP.on(e,S(26),lc(0)*d,d,2.5,1.0,47,0,wr);if(room>95){word(e,48,lc(0),d,s0,['公','車','專','用'],2.4,1.35,.8,0,wr);DP.on(e,S(66),lc(0)*d,d,2.5,1.0,47,0,wr)}}}
       // 機慢車待轉區：斑馬線前方
       if('ABD'.includes(t)){const q0=6.05,q1=8.05,ow=e.w-.95,iw=ow-3.1,c=(ow+iw)/2,md=-(q0+q1)/2;const L=(q,o,l,w)=>DP.on(e,S(q),o*d,d,l,w,-1,0,wr);L(-q0,c,.15,3.25);L(-q1,c,.15,3.25);L(md,iw,2,.15);L(md,ow,2,.15);for(let i=0;i<3;i++)DP.on(e,S(md),(iw+.62+i*.93)*d,d,1.15,.72,DGL['待轉區'[i]],0,wr)}}
     else if(st&&t==='E'){if(room>9)DP.on(e,S(2.2),(e.w*.5-.25)*d,d,2.4,1.35,DGL.停,0,wr)}
     else if(st&&t==='F'){if(room>9)DP.on(e,S(1.9),((f&RF.GREEN)&&d>0?-.15:.05)*d,d,2.0,1.15,DGL.停,0,wr)}
     // 速限、慢
     const en=d>0?e.st[0]:e.st[1];const E=q=>d>0?en+q:e.L-en-q;if(en&&len>95&&n>1){const v=t==='C'?'40':'50',i=n>2?1:0;[...v].forEach((k,j)=>DP.on(e,E(24),(lc(i)+(j-.5)*.92)*d,d,2.6,.72,DGL[k],1,wr))}
     if(t==='E'&&len>60&&R()<.35)DP.on(e,E(len*.42),(e.w*.5-.25)*d,d,2.6,1.4,DGL.慢,0,wr);if(t==='E'&&len>45&&R()<.2){[...'30'].forEach((k,j)=>DP.on(e,E(18),(e.w*.5-.25+(j-.5)*.85)*d,d,2.3,.66,DGL[k],1,wr))}
     if(f&RF.GREEN&&d>0)for(let s=e.rs0+7;s<e.rs1-5;s+=16)DP.on(e,s,e.w-1.18,R()<.5?1:-1,1.5,.85,50,0,wr);
     // 胎痕、油漬
     if(st&&n>1&&R()<.5)DI.on(e,S(4+R()*16),lc(R()*n|0)*d,d,6,1.9,75,0,.2);if(st)for(let i=0;i<n;i++)if(R()<.5)DI.on(e,S(1+R()*7),(lc(i)+R()*.3-.15)*d,d,1.2+R(),1+R()*.6,74,0,.2)}
    // 孔蓋：沿管線走向成串
    let s=e.rs0+3+R()*14;while(s<e.rs1-3){const sd=R()<.5?-1:1;const inn=(t==='E'||t==='F')?0:m+.9,out=Math.max(inn+.2,e.w-1.45);const o=sd*lerp(inn,out,R());const r=R();const c=r<.20?0:r<.38?1:r<.50?2:r<.60?3:r<.72?4:r<.80?5:r<.93?6:r<.97?8:9;const z=DSZ[c],k=(c===8||c===9)?R.r(.8,1.8):1;DI.on(e,s,o,R()<.5?1:-1,z*k,z*(k>1?R.r(.7,1.2):1),64+c,0,.2);if(c<8){const q=eAt(e,s),x=q[0]+q[3]*o,Z=q[2]+q[4]*o,h=hash2(x,Z);if(h<.75){const r=z*.42;GND.mh.add(x-r-.3,Z-r-.3,x+r+.3,Z+r+.3,{x,z:Z,r,d:.008+.022*h})}}if(c===6&&R()<.5)DI.on(e,s+R.r(.7,1.4),o+R.r(-.5,.5),1,.8,.8,70,0,.2);s+=(t==='F'?9:12)+R()*(t==='F'?18:22)}
    if('ABCDE'.includes(t))for(let s=e.rs0+12+R()*40;s<e.rs1-10;s+=55+R()*70){const sd=R()<.5?-1:1,o=sd*(e.w+(t==='E'?.62:.95)),q=eAt(e,s);if(isWalk(q[0]+q[3]*o,q[2]+q[4]*o))DI.add(q[0]+q[3]*o,.158,q[2]+q[4]*o,Math.atan2(-q[3],q[4])+(sd>0?PI/2:-PI/2),.8,.8,R()<.6?71:68)}
    if(R()<.8)for(let s=e.rs0+R()*30;s<e.rs1;s+=18+R()*60)DI.on(e,s,(R()-.5)*1.6*e.w,1,2+R()*1.6,1.4+R()*.8,76,0,.2);
    // 落葉：路樹旁的側溝
    if('ABC'.includes(t))for(let s=e.rs0+R()*12;s<e.rs1;s+=7+R()*(t==='B'?9:22)){const sd=R()<.5?-1:1;DI.on(e,s,sd*(R()<.7?e.w-.25-R()*.3:m>1?m-.1:e.w-.3),R()<.5?1:-1,1.2+R()*.8,1.0+R()*.5,79,0,.2)}}
  // 枕木紋：寬 .40、淨距 .45（信義計畫區 9 處路口衛星圖核對過，全是白色、沒有綠底）
  for(const[x,z,a,w]of M.cw){const X=x/10,Z=z/10,A=a+PI/2,W=w/10,cs=Math.cos(A),sn=Math.sin(A),inXY=PLACE.zn(X,Z)===1,g=!inXY&&hash2(x,z)<.10,wr=inXY?.10:.15+.6*hash2(z,x),n=Math.floor((W-1.5)/.85);if(g)DP.add(X,.0105,Z,a,3.2,W-1.3,-1,3,wr*.8);for(let i=0;i<n;i++){const o=(i-(n-1)/2)*.85;DP.add(X+cs*o,.012,Z+sn*o,a,3.2,.40,-1,0,wr)}}
  diagCross(DP);
  // 路口導引線、巷口網狀線
  for(let v=0;v<NAV.N.length;v++){const A=NAV.adj[v];if(A.length<3)continue;const big=A.filter(q=>q.e.lk&&'ABD'.includes(q.e.t));
    for(let i=0;i<big.length;i++)for(let j=i+1;j<big.length;j++){const a=big[i].e,b=big[j].e;if(a.t!==b.t||!a.st)continue;const pe=(e)=>{const at=e.a===v;const tr=at?e.ta:e.tb;return{tr,q:eAt(e,at?tr+.8:e.L-tr-.8),d:at?1:-1}};const p=pe(a),q=pe(b);if(p.tr<5||q.tr<5)continue;const ta=[p.q[4]*p.d,-p.q[3]*p.d],tb=[q.q[4]*q.d,-q.q[3]*q.d];if(ta[0]*tb[0]+ta[1]*tb[1]>-.93)continue;const[m,n,lw]=a.lk;
      if((a.dm&&a.dm.o.length)!==(b.dm&&b.dm.o.length))continue;const os=a.dm?(a.dm.cf?[0,3,12.55]:a.dm.bi?[a.m,a.dm.a]:[0,9.3]):Array.from({length:n},(_,k)=>m+k*lw);for(const sd of[-1,1])for(let k=0;k<os.length;k++){const o=os[k];const ax=p.q[0]+p.q[3]*p.d*o*sd,az=p.q[2]+p.q[4]*p.d*o*sd,bx_=q.q[0]-q.q[3]*q.d*o*sd,bz=q.q[2]-q.q[4]*q.d*o*sd;const L=Math.hypot(bx_-ax,bz-az),an=Math.atan2(bz-az,bx_-ax);if(L<8||L>48)continue;for(let s=.5;s<L-.4;s+=1)DP.add(lerp(ax,bx_,s/L),.012,lerp(az,bz,s/L),an,.5,.10,-1,(a.dm&&a.dm.cf?k===1&&sd*p.d<0:!k)?1:0,.45)}}
    const sm=A.filter(q=>'EF'.includes(q.e.t)&&q.e.lk),bg=A.filter(q=>'ABCD'.includes(q.e.t)&&q.e.lk);if(sm.length&&bg.length&&hash2(v,9)<.34&&!M.sig.some(q=>q[0]===v)){const e=bg[0].e,g=eAt(e,e.a===v?.3:e.L-.3),f=eAt(sm[0].e,sm[0].e.a===v?6:sm[0].e.L-6);const sd=(f[0]-g[0])*g[3]+(f[2]-g[2])*g[4]>0?1:-1;const m=e.lk[0],c=(m+.35+e.w-.85)/2;DP.add(g[0]+g[3]*c*sd,.0115,g[2]+g[4]*c*sd,Math.atan2(-g[3],g[4]),sm[0].e.w*2+1.5,e.w-.85-m-.35,-2,1,.3)}}
  // 路邊停車格：平行、斜停、垂直
  {const P=M.park||[],Z={1:[6,2],2:[5,2.5],3:[5,2.5],5:[5,2.5],7:[5,2.5]};for(let i=0;i<P.length;i+=5){const k=P[i+3],q=Z[k];if(!q)continue;const x=P[i]/10,z=P[i+1]/10,a=P[i+2]/1000,c=Math.cos(a),s=Math.sin(a),[l,w]=q,dy=k===5||k===7?drvY(x,z):null;for(const d of[-1,1]){DP.add(x-s*d*w/2,dy!==null?dy+.016:k===5?.165:.012,z+c*d*w/2,a,l,.1,-1,0,.35);if(k===1)DP.add(x+c*d*l/2,.012,z+s*d*l/2,a+PI/2,w,.1,-1,0,.35)}}}
  // 人行道機車格
  for(const L of WD.lots||[]){for(const q of L.mk)DP.add(...q);for(const q of L.on||[])DP.on(...q)}for(const g of WD.rdMesh||[])addMesh(g.build(),mr,{ro:-1});
  {const sc=M.scoot;let g=[];const fl=()=>{if(g.length>2){const a=g[0],b=g.at(-1),L=Math.hypot(b[0]-a[0],b[1]-a[1]),t=Math.atan2(b[1]-a[1],b[0]-a[0]),c=Math.cos(t),s=Math.sin(t),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;for(const o of[-1.02,1.02])DP.add(mx-s*o,GND.walk(mx,mz)+.012,mz+c*o,t,L+1,.06,-1,0,.5);for(let i=0;i<=g.length;i++){const q=i<g.length?g[i]:b,k=i<g.length?-.475:.475;DP.add(q[0]+c*k,GND.walk(mx,mz)+.012,q[1]+s*k,t,.06,2.04,-1,0,.5)}}g=[]};for(let i=0;i<sc.length;i+=3){const p=[sc[i]/10,sc[i+1]/10];if(g.length&&Math.hypot(p[0]-g.at(-1)[0],p[1]-g.at(-1)[1])>1.3)fl();g.push(p)}fl()}
  // 6. 綠籬與島頭設施
  const HD=new Hedges(),EDG=[];WD.medTr=[];WD.busRail=[];busStations(isMed);const SH=new Hash(8);for(let i=0;i<M.scoot.length;i+=3)SH.add(M.scoot[i]/10-1.3,M.scoot[i+1]/10-1.3,M.scoot[i]/10+1.3,M.scoot[i+1]/10+1.3,1);for(let i=0;i<M.stops.length;i+=3)SH.add(M.stops[i]/10-5,M.stops[i+1]/10-5,M.stops[i]/10+5,M.stops[i+1]/10+5,1);for(const r of WD.ramps)SH.add(r.x-3,r.z-3,r.x+3,r.z+3,1);
  const styleOf=(e,k)=>{const h=hash2(k,e.i*1.3);return ['仁愛路','敦化路'].includes(RNB(e.n))?(h<.45?0:h<.72?1:h<.88?2:3):(h<.30?0:h<.70?1:h<.82?2:3)};
  // 沿車道軸取樣，回傳島內可種植的連續區間（端點離島頭約 1.3 m）
  const strict=(x,z)=>{const l=NAV.sh.at(x,z);if(l)for(const s of l){if(!'ABCDE'.includes(s.e.t)||Math.abs(s.y)>1.2)continue;const dx=x-s.x,dz=z-s.z,t=dx*s.tx+dz*s.tz,d=Math.abs(dz*s.tx-dx*s.tz);if(t>=0&&t<=s.l&&d>s.e.m+.1&&d<s.w-.3&&!(s.e.dm&&Math.abs(d-s.e.dm.m)<s.e.dm.h+.15))return true}return false}; // 只看離中線距離：彎道處分隔島多邊形會略伸進車道
  const PST=(M.drive||[]).filter(q=>q[0]==='post').flatMap(q=>drv3(q[1]));
  const spans=(e,o,w,cls)=>{const L=[];let a=null;for(let s=0;s<=e.L;s+=.5){const q=eAt(e,s),x=q[0]+q[3]*o,z=q[2]+q[4]*o,f=eAt(e,Math.min(e.L,s+1.3)),b=eAt(e,Math.max(0,s-1.3));const nm=isMed(x,z)&&isMed(x+q[3]*w*.5,z+q[4]*w*.5)&&isMed(x-q[3]*w*.5,z-q[4]*w*.5),ed=nm&&isMed(f[0]+f[3]*o,f[2]+f[4]*o)&&isMed(b[0]+b[3]*o,b[2]+b[4]*o);const ok=ed&&!PST.some(p=>Math.abs(p[0]-x)<1.6&&Math.abs(p[1]-z)<1.6)&&!(WD.shut||[]).some(k=>Math.abs(k.x-x)+Math.abs(k.z-z)<28&&Math.abs((x-k.x)*k.tx+(z-k.z)*k.tz)<18)&&!strict(x-q[3]*w*.5,z-q[4]*w*.5)&&!strict(x+q[3]*w*.5,z+q[4]*w*.5)&&!onLane(x-q[3]*w*.5,z-q[4]*w*.5,.1)&&!onLane(x+q[3]*w*.5,z+q[4]*w*.5,.1)&&!OCC.hit(OCC.circ(x,z,w*.62+.30),.05,1.3,cls);if(ok){if(!a){a={a:s,b:s,na:!nm||!L.length||1};L.push(a)}a.b=s}else a=null}return L.filter(q=>q.b-q.a>2)};
  const line=(e,o,a,b,st=.7)=>{const n=Math.max(3,Math.round((b-a)/st)),P=[];for(let i=0;i<=n;i++){const q=eAt(e,a+(b-a)*i/n);P.push({x:q[0]+q[3]*o,z:q[2]+q[4]*o,nx:q[3],nz:q[4]})}return P};
  const FC=[[2,2,0],[4,2,1],[5,3,2],[6,2,3],[7,3,4],[3,3,0]]; // [籬樣式, 卡片格, 花色]
  // 矮花圃：低籬打底，上面種滿花叢
  const flower=(e,o,a,b,w,h,k)=>{if(b-a<1.4)return;const[st,cell,v]=FC[k%6];HD.run(line(e,o,a,b),w,h,.18,st);const rows=w>.7?[-.30,0,.30]:w>.4?[-.18,.18]:[0];for(let s=a+.35,i=0;s<b-.25;s+=.42,i++)for(const r of rows){const q=eAt(e,s+(i%2?.12:-.12)),oo=o+r*w+(hash2(s*3,r+o)-.5)*.10,ot=oo+Math.sign(o)*.36;if(o&&!isMed(q[0]+q[3]*ot,q[2]+q[4]*ot))continue;HD.tuft(q[0]+q[3]*oo,q[2]+q[4]*oo,.17+h*.42,cell,.46,h*1.35,v)}};
  const IX=/仁愛|中山|忠孝|信義|市府|松仁/;
  for(const e of NAV.E){if(SLICE.due())await SLICE.yield();if(!e.lk)continue;for(const[C0,m]of CS_(e)){if(!(m>.5))continue;let rd=e.i*3.7+C0;const ht=(s,A)=>{for(const n of A)if(Math.abs(s-n)<25)return 0;return 1}; // 島頭 25 m 內植栽不得高於 50 cm
     if(e.t!=='D'&&m<3){
      // 窄島：花圃 → 綠籬與樹穴交替
      for(const C of[C0]){rd=e.i*3.7+C;for(const S of spans(e,C,.92,'lr')){if(e.n==='忠孝西路')continue;if(e.dm?.bus&&e.n==='重慶北路'){for(let s=S.a+1.5;s<S.b-1.4;s+=3){const q=eAt(e,s);WD.busRail.push({x:q[0]+q[3]*C,z:q[2]+q[4]*C,y:.15,a:-Math.atan2(q[4],q[3])+PI/2})}continue}let a=S.a+.9,b=S.b-.9;if(b-a<2)continue;const ends=[S.a,S.b],fk=hash2(rd,S.a)*6|0;const fl=Math.min(6.5,(b-a)*.3);if(b-a>9){flower(e,C,a,a+fl,.84,.24,fk);flower(e,C,b-fl,b,.84,.24,fk);a+=fl+.15;b-=fl+.15}else{flower(e,C,a,b,.84,.24,fk);continue}
       let k=0,st=1;while(b-a>1.5){const left=b-a;let len=e.dm?.k?5+hash2(rd+k,7)*1.5:7.5+hash2(rd+k,7)*4.5;if(left-len<5.5)len=left;if(k%3===0)st=IX.test(e.n||'')&&hash2(rd,k)<.6?2:styleOf(e,k*7+1);const t=ht(a+len/2,ends),h=t?(st===2?.52:.60+.08*hash2(k,rd)):.40;HD.run(line(e,C,a,a+len),t?.86:.80,h,.18,st);a+=len;if(b-a<4)break;
        // 樹穴：露土，兩側地被與修剪球
        const g=2.7,c=a+g/2,q=eAt(e,c);e.dm?.bus||e.n==='忠孝西路'||WD.medTr.push([q[0]+q[3]*C,q[2]+q[4]*C,e.i,e.dm?.k??(e.n==='中山南路'?1:null)]);const y=.185,r=hash2(rd+k,3);const P=(f,o)=>{const w=eAt(e,c+f);o+=C;return[w[0]+w[3]*o,w[2]+w[4]*o]};if(r<.38){const sd=r<.19?1:-1,[x,z]=P(sd*.92,0);HD.ball(x,z,y,.36,r<.26?0:1);const[u,v]=P(-sd*.95,.12);HD.tuft(u,v,y,7,.62,.42)}else{const c0=r<.6?11:r<.8?7:6;for(const[f,o]of[[-.98,.2],[-.85,-.22],[.92,-.18],[.99,.22]]){const[x,z]=P(f,o);HD.tuft(x,z,y,c0,.62,c0===7?.40:.46)}}
        a+=g;k++}}}}
     else if(e.t!=='D'){
      // 寬島：臨車道花帶＋內側綠籬，中間草皮
      for(const o0 of[-1,1]){const o=C0+o0*(m-1.18);for(const S of spans(e,o,.95,'lr')){let a=S.a+2.1,b=S.b-2.1,k=0;const ends=[S.a,S.b];while(b-a>3){let len=11+hash2(rd+k,o)*13;if(b-a-len<6)len=b-a;const t=ht(a+len/2,ends),st=IX.test(e.n||'')&&hash2(rd+o0,k)<.5?2:styleOf(e,k*5+(o0>0?2:4)),r=hash2(k+o,rd+5);HD.run(line(e,o,a,a+len),.92,t?(st===2?.52:.66):.42,.18,st);if(r<.62)flower(e,C0+o0*(m-.47),a+.2,a+len-.2,.27,.20,r*9.7|0);a+=len+(hash2(k,rd+o)<.4?1.6:.25);k++}}}
      // 島心：修剪球與草叢群，避開樹與設施
      for(let s=e.ta+9+hash2(rd,1)*8;s<e.L-e.tb-8;s+=11+hash2(s,rd)*12){const w=m-2.6;if(w<.6)break;const o=(hash2(rd,s)-.5)*2*(w-.4),n=2+(hash2(s,3)*3|0),kd=hash2(s,rd+1);for(let i=0;i<n;i++){const q=eAt(e,s+i*.95+hash2(i,s)*.3),oo=C0+o+(hash2(s,i)-.5)*.9,x=q[0]+q[3]*oo,z=q[2]+q[4]*oo;if(!medPad(x,z,.7)||OCC.hit(OCC.circ(x,z,.50),.1,1,'blrpstmxhnu',0))continue;if(kd<.45)HD.ball(x,z,.18,.36+.10*hash2(x,z),i&1);else{HD.tuft(x,z,.185,kd<.7?7:kd<.85?6:11,.85,.6);OCC.put(OCC.circ(x,z,.40),.18,.7,'h')}}}}
     else for(const o0 of[-1,1]){
      // 高架橋下：耐陰地被的矮收邊植槽；市民大道、鄭州路照街景是臨車道一路不斷的混凝土花台，種密實灌木
      const UV=UVIA.test(e.n||''),W=UV?1.5:1.0,KH=UV?.30:.13,KY=UV?.335:.250,o=o0*(m-(UV?1.30:1.32));for(const S of spans(e,o,UV?1.6:1.2,'blrpstmxhnu')){let a=S.a+(UV?.5:1.2),k=0;const b=S.b-(UV?.5:1.2);while(b-a>5){let len=9+hash2(rd+k,o)*8;if(b-a-len<6)len=b-a;const cell=[11,6,4,7][hash2(rd+k,o+9)*4|0],P=line(e,o,a,a+len,2);
        for(let i=1;i<P.length;i++){const p=P[i-1],q=P[i],v=(c,t)=>bd.v({position:[c.x+c.nx*W/2*t,KY-.03,c.z+c.nz*W/2*t],normal:[0,1,0]}),A=[v(p,-1),v(p,1),v(q,1),v(q,-1)];(q.x-p.x)*p.nz-(q.z-p.z)*p.nx<0?bd.quad(...A):bd.quad(A[0],A[3],A[2],A[1]);const l=Math.hypot(q.x-p.x,q.z-p.z),mx=(p.x+q.x)/2,mz=(p.z+q.z)/2,an=-Math.atan2(q.z-p.z,q.x-p.x);for(const t of[-1,1])EDG.push([PG.box(l+.01,KH,UV?.14:.10,0,0,0).rotateY(an).translate(mx+p.nx*(W/2+.05)*t,KY-.0,mz+p.nz*(W/2+.05)*t),'#a5a198',.9]);if(i===1||i===P.length-1){const c=i===1?p:q,d=i===1?-1:1,ux=(q.x-p.x)/l*d,uz=(q.z-p.z)/l*d;EDG.push([PG.box(UV?.14:.10,KH,W+(UV?.24:.2),0,0,0).rotateY(an).translate(c.x+ux*.05,KY-.0,c.z+uz*.05),'#a5a198',.9])}OCC.put(OCC.rect(mx,mz,an,-l/2-.05,l/2+.05,-W/2-.1,W/2+.1),.15,.8,'h')}
        if(UV){const st=hash2(rd+k,o+4)<.7?1:0;if(len>4)HD.run(line(e,o,a+.3,a+len-.3),1.18,.50+.16*hash2(k,rd),KY-.05,st)}else for(let s=a+.35,i=0;s<a+len-.25;s+=.48,i++)for(const r of[-.27,.27]){const q=eAt(e,s+(r>0?.12:-.12)),oo=o+r+(hash2(s,r)-.5)*.14;HD.tuft(q[0]+q[3]*oo,q[2]+q[4]*oo,.235,cell,.80,cell===7?.46:.60)}
        a+=UV?len+.02:len+2+hash2(k,o)*3;k++}}}
    }if(!((e.dm?e.dm.h:e.lk[0])>.5))continue;
    // 人行道植栽帶
    if('AB'.includes(e.t)||(e.t==='C'&&hash2(e.i,21)<.3))for(const sd of[-1,1]){if((M.nohg||[]).some(q=>q[0]===e.i&&q[1]===sd))continue;/* M.nohg＝[[路段,側]…]：街景看過、路緣沒有綠籬的一側 */const o=sd*(e.w+1.08);let run=[],L=0,st=0,skip=0;const fl=()=>{if(run.length>4)HD.run(run,.80,.50,.14,st);run=[]};for(let s=e.rs0;s<=e.rs1;s+=1){if(skip>0){skip--;continue}if(L<=0){fl();if(hash2(s,e.i+sd)<.52){skip=5+R()*14|0;continue}L=6+R()*13|0;st=styleOf(e,s|0)}L--;const q=eAt(e,s),x=q[0]+q[3]*o,z=q[2]+q[4]*o;if(isWalk(x,z)&&isWalk(x+q[3]*.5*sd,z+q[4]*.5*sd)&&!strict(x-q[3]*.5,z-q[4]*.5)&&!strict(x+q[3]*.5,z+q[4]*.5)&&!SH.at(x,z)&&!OCC.hit(OCC.circ(x,z,1.05),.05,2.4,'lr'))run.push({x,z,nx:q[3],nz:q[4]});else fl()}fl()}}
  for(const[w,h,st,q]of M.hedge||[]){let run=[];const fl=()=>{if(run.length>4)HD.run(run,w,h,.15,st);run=[]};for(let i=0;i+3<q.length;i+=2){const x=q[i],z=q[i+1],dx=q[i+2]-x,dz=q[i+3]-z,l=Math.hypot(dx,dz)||1,n=Math.max(1,Math.round(l));for(let j=0;j<n;j++){const X=x+dx*j/n,Z=z+dz*j/n;if(onLane(X,Z,w*.5+.1)||GND.walk(X,Z)<.1||OCC.hit(OCC.circ(X,Z,w*.62),.05,1.3,'blrpstm'))fl();else run.push({x:X,z:Z,nx:-dz/l,nz:dx/l})}}fl()}
  for(const f of WD.airHedges||[])f(HD);for(const L of WD.lots||[])for(const f of L.hd)f(HD);HD.build();if(bd.n)addMesh(bd.build(),bedMat());if(EDG.length)addMesh(PG.merge(EDG),propMat(),{cast:0});
  // 橋面上的標線：沿行進方向逐點取橋面高，貼著坡度
  const onDeck=(X,Z,a,l,w,c,k,Y,wr)=>{const C=Math.cos(a/1000),S=Math.sin(a/1000);DP.on(s=>{const x=X+C*s,z=Z+S*s,q=GND.rib(x,z,Y,1.2);return[x,q?q.y:Y,z,-S,C]},0,0,1,l,w,c,k,wr,.024)};
  // 匝道落地口的停止線、箭頭、讓路線、槽化線（街景並排比對後補上）
  for(const[x,z,a,l,w,c,k,y]of M.mouth||[]){const X=x/100,Z=z/100;if(y!==undefined){onDeck(X,Z,a,l/100,w/100,c,k,y/100,.18);continue}const q=GND.rib(X,Z,.4,1.);DP.add(X,(q?Math.max(q.y,0)+.02:0)+.012,Z,a/1000,l/100,w/100,c,k,.18)}
  // 車道縮減標線（設置規則第 188 條之 1）：要結束的車道上畫斜箭頭，貼著橋面坡度；附圖外框 2.2×4.35 m 在 3 m 車道裡太大，等比縮成與其他箭頭同寬 1.5 m
  for(const[x,z,a,c,y]of M.drop||[])onDeck(x/100,z/100,a,2.97,1.5,c,0,y/100,.2);
  buildBusBayMarks();
  DP.build(decalMat(0),-6);DI.build(decalMat(1),-5)}
// ── 路邊公車停靠區路面標線：長方形白框＋「公車停靠區」拉長標字
function buildBusBayMarks(){
  if(!M.stops||!M.stops.length)return;
  const cv=mkC(256,1024),g=cv.getContext('2d');
  g.clearRect(0,0,256,1024);g.strokeStyle='#ffffff';g.fillStyle='#ffffff';g.lineWidth=11;g.lineCap='square';g.lineJoin='miter';
  // 外框：長方形（四邊都是白實線，長邊與車道平行）
  g.strokeRect(12,12,232,1000);
  // 框內五字「公車停靠區」：由上往下順行排列（頂端朝前），字體適度縱向拉長貼近道路標字比例
  g.textAlign='center';g.textBaseline='middle';
  const chs=['公','車','停','靠','區'];
  chs.forEach((ch,i)=>{
    g.save();
    g.translate(132,232+i*140);
    g.scale(1.0,1.38);
    g.font=`900 84px ${F_B}`;
    g.fillText(ch,0,0);
    g.restore();
  });
  const tx=TX.busBay=new T.CanvasTexture(cv);tx.anisotropy=GL.aniso;tx.wrapS=tx.wrapT=T.ClampToEdgeWrapping;
  const C=new CGB({position:3,normal:3,uv:2,aW:1});let cnt=0;
  for(let i=0;i<M.stops.length;i+=3){
    const sx=M.stops[i]/10,sz=M.stops[i+1]/10;
    const nr=NAV.nearest(sx,sz,0,e=>'ABCD'.includes(e.t)&&e.lk&&e.flat,13);
    if(!nr)continue;
    const e=nr.e,sd=nr.lat>=0?1:-1,d=e.ow?1:sd;
    if(e.ow&&sd<0)continue; // 單行道只有右側靠站
    const W=Math.min(2.65,Math.max(2.1,(e.dm?(e.dm.b-e.dm.a)/e.dm.sn:e.lk[2])*.88));
    const o=sd*(e.w-.72-W*.5);
    const limIn=e.dm?e.dm.a:e.m;
    if(Math.abs(o)-W*.5<limIn+.08)continue;
    const sMin=Math.max(e.rs0+1.5,(d<0&&e.st?.[0]?e.st[0]+1.8:e.rs0+1.5));
    const sMax=Math.min(e.rs1-1.5,(d>0&&e.st?.[1]?e.L-e.st[1]-1.8:e.rs1-1.5));
    const halfL=Math.min(7.2,(sMax-sMin)*.48);
    if(halfL<4.8)continue;
    const sc=clamp(nr.s,sMin+halfL,sMax-halfL);
    // 避開人行道與分隔島
    const qm=eAt(e,sc),mx=qm[0]+qm[3]*o,mz=qm[2]+qm[4]*o;
    if(GND.walk(mx,mz)>.05||inMed(mx,mz))continue;
    const gb=C.g(mx,mz),seg=8,wr=.16+.34*hash2(sx,sz),rows=[];
    for(let k=0;k<=seg;k++){
      const v=k/seg,s=sc+(v-.5)*2*halfL*d,q=eAt(e,s);
      // 順行方向 d=+1 時，左緣為 o - W/2、右緣為 o + W/2；d=-1 時行進右側為 o - W/2 (更負=靠外側)
      const oL=o-W*.5*d,oR=o+W*.5*d;
      const a=gb.v({position:[q[0]+q[3]*oL,.013,q[2]+q[4]*oL],normal:[0,1,0],uv:[0,v],aW:[wr]});
      const b=gb.v({position:[q[0]+q[3]*oR,.013,q[2]+q[4]*oR],normal:[0,1,0],uv:[1,v],aW:[wr]});
      rows.push([a,b]);
      if(k){const p=rows[k-1];gb.quad(p[0],p[1],b,a);gb.quad(a,b,p[1],p[0])}
    }
    cnt++;
  }
  if(!cnt)return;
  const mat=patch(new T.MeshStandardMaterial({roughness:.58,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-14,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}),{
    key:'busbay',base:'vWP.y',u:{...RDTX(),tBB:{value:tx}},
    vp:'attribute float aW;varying vec2 vBU;varying float vBW;',
    vb:'vBU=uv;vBW=aW;',
    fp:'varying vec2 vBU;varying float vBW;uniform sampler2D tBB;'+RDG,
    map:`vec2 wp=vWP.xz;float a=texture2D(tBB,vBU).a;vec4 as=asph(wp);vec3 mk=msk(wp*.97);float bg=msk(wp*.155).b;
      float wr=clamp(vBW*.15+.48*vBW*smoothstep(.50,.86,bg),0.,.58);a=flk(a,wr,mk.g);
      if(a<.005)discard;
      vec3 pc=PW*(.76+.32*mk.b)*(.82+.38*as.a);diffuseColor=vec4(pc,a);
      wet3(vWP,1.,-.02);diffuseColor.rgb*=mix(1.,.74,gWet);vec2 rN=(as.xy*2.-1.)*.35;`,
    rough:'roughnessFactor=.58;'+WET_ROUGH,norm:RNRM,
    emi:'totalEmissiveRadiance+=diffuseColor.rgb*retro(vWP)*.55;',lp:WET_LP,out:WET_OUT
  });
  for(const gb of C.m.values())if(gb.n){const g=gb.build(),c=g.boundingSphere;WD.lod.push({m:addMesh(g,mat,{ro:-6}),x:c.center.x,z:c.center.z,r:c.radius+Q.det*.5})}
  WD.busBayN=cnt;
}
// 島頭：靠右行駛標誌、黃黑反光柱、彈性防撞桿、行人坡道石墩
function buildStreetFurniture(){
  const ar=(()=>{const s=new T.Shape();const c=.045;[[-.14,.17],[-.14+c,.17+c*.4],[.10,-.05],[.15,.03],[.19,-.17],[-.01,-.15],[.05,-.10]].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));return new T.ShapeGeometry(s)})();
  const sign=PG.merge([[PG.cyl(.032,.032,2.35,0,0,0,14),'#9aa0a2',.4],[PG.cyl(.30,.30,.012,0,0,0,36).rotateX(PI/2).translate(0,2.0,.038),'#0b49a8',.42],[new T.RingGeometry(.275,.30,40).translate(0,2.0,.052),'#eef1f3',.45],[ar.translate(0,2.0,.054).scale(1.05,1,1),'#f4f6f7',.45],[PG.cyl(.305,.305,.01,0,0,0,36).rotateX(PI/2).translate(0,2.0,.026),'#8d9496',.4],...Array.from({length:7},(_,i)=>[PG.cyl(.072,.072,.13,0,.05+i*.13,0,18),i%2?'#111214':'#e6a80c',.5]),[PG.cyl(.11,.09,.05,0,0,0,18),'#7d7f7c',.8]]);
  const pm=propMat('fur',{side:T.DoubleSide,emi:'totalEmissiveRadiance+=vC.rgb*uHLi*smoothstep(.80,.985,dot(normalize(vWP-uHLp),uHLd))*.9/(1.+dot(vWP-uHLp,vWP-uHLp)*.0016);'});
  const clr=(x,z,q,h,k='blrptsmx')=>!OCC.hit(OCC.circ(x,z,q),.05,h,k,.005);WD.nose=WD.nose.filter(s=>clr(s.x,s.z,.32,2.4));
  const NS=WD.nose.filter(s=>!s.ns);for(const q of M.drive||[])if(q[0]==='nose')NS.push({x:q[1],z:q[2],y:q[3],a:Math.atan2(q[4],q[5])});new Inst(sign,pm,NS,{dist:Q.det*1.3,max:80,cast:1});for(const s of NS)WD.colS.push([s,.10,'post']);
  const prof=[[.11,0],[.11,.02],[.065,.045],[.046,.06],[.043,.45],[.043,.80],[.036,.84],[.0,.85]].map(p=>new T.Vector2(...p));const dl=PG.merge([[new T.LatheGeometry(prof,20),'#f2a21a',.5],...[.45,.59,.73].map(y=>[PG.cyl(.0445,.0445,.085,0,y-.0425,0,20,1),'#f3f4ee',.3])]);
  const D=[],B=[];for(const s of WD.nose){const n=s.m>3?5:3;for(let i=0;i<n;i++){const t=(i-(n-1)/2)*(s.m>3?1.2:.62),b=-1.22-(1-Math.abs(t)/(s.m>3?3:1))*.42;const x=s.x+s.fx*b+s.nx*t,z=s.z+s.fz*b+s.nz*t;if(clr(x,z,.11,.75))D.push({x,z,y:0,a:0})}}
  // 高架出口鼻端與車道分隔線上的防撞桿（橘黃色，間距約 2.6 m）
  const lnw=(r,s)=>{let i=0;while(i<r.s.length-2&&r.s[i+1]<s)i++;const n=Array.isArray(r.ln)?r.ln[Math.min(i+1,r.ln.length-1)]:r.ln||(r.t==='J'?3:r.t==='K'?2:1);return Math.min(ribW(r,s)-hwSh(r,s)/2-.45,n===1?1.95:n*(n===2&&r.t==='R'?3.6:3.5)/2)};
  // 街景讀到的其餘位置在 M.posts：['g',橋面,端(1＝匯入端),最多幾支] 匯入口槽化線、['c',橋面,起,迄,間距,離左緣（省略＝中心線）] 雙向匝道的雙黃線或主線的車道線、['x',橋面] 實地沒有
  const PT=M.posts||[];for(const r of WD.rib){if(r.t!=='R'||r.ramp!==1||PT.some(p=>p[0]==='x'&&p[1]===r.ri))continue;let last=null,k=0;const L=[];for(let s=.5;s<Math.min(r.s.at(-1)-2,150);s+=.65){const q=ribAt(r,s),h=GND.rib(q.x-q.tz*0,q.z,q.y,1.5,r)||GND.rib(q.x+q.tz*(ribW(r,s)+.6),q.z-q.tx*(ribW(r,s)+.6),q.y,1.5,r)||GND.rib(q.x-q.tz*(ribW(r,s)+.6),q.z+q.tx*(ribW(r,s)+.6),q.y,1.5,r);if(!h||!DECK2(h.s.r.t))continue;const m=ribNear(h.s.r,q.x,q.z),c=ribAt(h.s.r,m.s),g=m.d-ribW(r,s)-ribW(h.s.r,m.s);if(g>-.95)break;const wr=lnw(r,s),wm=lnw(h.s.r,m.s)-hwSh(h.s.r,m.s)/2*((q.x-c.x)*-c.tz+(q.z-c.z)*c.tx>0?1:-1),gap=m.d-wr-wm;if(gap<.45||Math.abs(q.y-c.y)>.45)continue;const f=(wr+gap/2)/m.d;L.push({x:q.x+(c.x-q.x)*f,z:q.z+(c.z-q.z)*f,y:Math.max(q.y,c.y)+.016,s})}
    for(let i=L.length-1;i>=0&&k<9;i--)if(last===null||last-L[i].s>=2.6){last=L[i].s;k++;D.push({x:L[i].x,z:L[i].z,y:L[i].y,a:0,dk:1,ri:r.ri})}}
  WD.postN=PT.map(p=>{const r=WD.rib.find(r=>r.ri===p[1]);if(!r)return[...p,-1];if(p[0]!=='c')return p;let n=0;for(let s=p[2];s<=Math.min(p[3],r.s.at(-1)-.5);s+=p[4]){const q=ribAt(r,s),o=p[5]===undefined?0:p[5]-ribW(r,s);D.push({x:q.x-q.tz*o,z:q.z+q.tx*o,y:q.y,a:0,dk:1});n++}return[...p,n]});
  // 街景所見的車道分隔桿：水源快速道路、汐五高架各 1 處（水源南段那排在往基隆路出口的分隔線上，由出口鼻端處理）
  for(const[n,x,z]of[['水源快速道路',-1518.3,1593.6],['汐五高架',4591.4,-1610.2]])for(const r of WD.rib){if(r.n!==n)continue;const m=ribNear(r,x,z);if(!m||m.d>9)continue;const w=lnw(r,m.s),k=Math.round(w*2/3.55);if(k<2)continue;for(let s=m.s-18;s<=m.s+18;s+=3){if(s<1||s>r.s.at(-1)-1)continue;const q=ribAt(r,s),o=-w+w*2/k;D.push({x:q.x-q.tz*o,z:q.z+q.tx*o,y:q.y,a:0,dk:1})}}
  // 導桿不得插進護欄
  for(let i=D.length-1;i>=0;i--){const d=D[i];if(d.dk&&(WD.walls.at(d.x,d.z)||[]).some(s=>{if(d.y+1<s.y0||d.y>s.y1)return false;const a=s.X-s.x,b=s.Z-s.z,t=clamp(((d.x-s.x)*a+(d.z-s.z)*b)/(a*a+b*b||1));return Math.hypot(d.x-s.x-a*t,d.z-s.z-b*t)<.8}))D.splice(i,1)}
  goreMarks(lnw);
  // 國道出口：中線那一排拿掉，改由 crashBarrels 從水桶往來車方向排成細長的 V 形
  for(const[k,S]of Object.entries(WD.goreS||{})){const[ri,e]=k.split(',').map(Number),r=WD.rib.find(q=>q.ri===ri);if(e||!r)continue;const q=S[S.length>>1],m=GND.rib(q[2][0]+(q[2][0]-q[1][0])/q[3]*1.5,q[2][2]+(q[2][2]-q[1][2])/q[3]*1.5,q[2][1],1.5,r)?.s.r;if(m&&HWY(m))for(let i=D.length-1;i>=0;i--)if(D[i].dk&&D[i].ri===ri)D.splice(i,1)}
  const CB=crashBarrels(pm,new Set(PT.filter(p=>p[0]==='x').map(p=>p[1])));D.push(...CB.posts);
  WD.gorePost=D.filter(d=>d.dk).length;
  // 匯入口槽化線：沿中線從鼻端往匯流方向放
  for(const p of PT){if(p[0]!=='g')continue;const S=WD.goreS?.[p[1]+','+p[2]]||[];let last=null,k=0;for(let i=S.length-1;i>=0&&k<p[3];i--){const q=S[i];if(q[3]<.3||last!==null&&last-q[0]<3.2)continue;last=q[0];k++;D.push({x:(q[1][0]+q[2][0])/2,z:(q[1][2]+q[2][2])/2,y:q[1][1],a:0,dk:1})}WD.postN.push(['g',p[1],p[2],k])}
  new Inst(dl,pm,D,{dist:Q.det*.9,max:200,cast:1});for(const s of D)WD.colS.push([s,.05,'post']);
  // 石墩車阻
  const bp=[[.0,.62],[.07,.612],[.115,.575],[.128,.53],[.118,.50],[.118,.47],[.135,.45],[.14,.10],[.165,.07],[.165,0]].reverse().map(p=>new T.Vector2(...p));for(const r of WD.ramps){if(hash2(r.x,r.z)<.45)continue;for(const v of[-.95,0,.95]){const x=r.x-r.nx*.95-r.nz*v,z=r.z-r.nz*.95+r.nx*v;if(clr(x,z,.7,.65)&&!onLane(x,z,.15)){B.push({x,z,y:.10,a:0});OCC.put(OCC.circ(x,z,.18),0,.85,'p')}}}
  new Inst(PG.merge([[new T.LatheGeometry(bp,22),'#8f8b83',.88]]),propMat(),B,{dist:Q.det*.9,max:260,cast:1});for(const s of B)WD.colS.push([s,.15,'post']);
  CB.draw(); // 水桶須在石墩之後建立：檢查工具依建立順序命名
  // 路面反光貓眼（反光路面標記）：雙黃線、分隔島邊、高快速道路與山路
  buildCatEyes(lnw)}
// 出口鼻端的防撞水桶與防撞桿（posts 為桿位，draw 建立水桶）：橘色桶身、兩道白色反光帶；排法見 crashBarrels
// 出口槽化區的四邊形：畫線的每一格，加上末格到端牆之間沒畫線的一段（端牆處的車道邊線在路緣內 0.85 m）。q＝[左前,左後,右後,右前]
function goreQuads(){const L=[];for(const k in WD.goreS||{}){if(!k.endsWith(',0'))continue;const S=WD.goreS[k];for(let i=1;i<S.length;i++){const a=S[i-1],b=S[i];if(b[0]-a[0]<=1.1)L.push([a[1],b[1],b[2],a[2]])}
    const o=(WD.fill||[]).find(f=>!f[1]&&f[5]?.ri+',0'===k),q=S.at(-1);if(!o||!q)continue;const f=o[5],d=(f.x-q[1][0])*f.tx+(f.z-q[1][2])*f.tz;if(d<.1||d>16)continue;let nx=-f.tz,nz=f.tx;if((q[2][0]-q[1][0])*nx+(q[2][2]-q[1][2])*nz<0){nx=-nx;nz=-nz}const h=o[4]/2+.75;L.push([q[1],[f.x-nx*h,f.y,f.z-nz*h],[f.x+nx*h,f.y,f.z+nz*h],q[2]])}return L}
// 點是否落在槽化區內，且離兩側框線至少 m
const inQuad=(q,x,z,m)=>{let s=0;for(let j=0;j<4;j++){const u=q[j],v=q[(j+1)%4],l=Math.hypot(v[0]-u[0],v[2]-u[2]);if(l<1e-6)continue;const c=((v[0]-u[0])*(z-u[2])-(v[2]-u[2])*(x-u[0]))/l;if(j%2===0&&Math.abs(c)<m)return false;if(Math.abs(c)<1e-6)continue;if(s&&Math.sign(c)!==s)return false;s=Math.sign(c)}return true};
function crashBarrels(pm,noPost){const K=[],VP=[],LOG=[],GQ=goreQuads(),R8=[...Array(8)].map((_,i)=>[Math.cos(i*PI/4)*.325,Math.sin(i*PI/4)*.325]);let nT=0;
  // 底面取路面最高點；整顆在槽化區內、不碰護欄與其他物件才算放得下
  const seat=(s,o,top)=>{const Y=[[0,0],...R8].map(([a,b])=>GND.rib(s.x+a*1.7,s.z+b*1.7,s.y,.35,null)?.y??s.y),h=Math.max(...Y);s.y=Math.max(h+.03+.6*(h-Math.min(...Y)),.02+Math.max(...[[0,0],...R8].map(([a,b])=>top(s.x+a*1.05,s.z+b*1.05,6))));const N=GQ.filter(q=>Math.abs(q[0][1]-s.y)<1.4&&Math.hypot(q[0][0]-s.x,q[0][2]-s.z)<20);
    return R8.every(([a,b])=>N.some(q=>inQuad(q,s.x+a*1.1,s.z+b*1.1,.06)))&&!(WD.walls.at(s.x,s.z)||[]).some(w=>{if(s.y+.9<w.y0||s.y>w.y1)return false;const a=w.X-w.x,b=w.Z-w.z,t=clamp(((s.x-w.x)*a+(s.z-w.z)*b)/(a*a+b*b||1));return Math.hypot(s.x-w.x-a*t,s.z-w.z-b*t)<(Math.hypot((w.x+w.X)/2-o.x,(w.z+w.Z)/2-o.z)<.35?.42:.66)/* 端牆的線在牆面，側邊護欄的線在牆中心 */})&&!OCC.hit(OCC.circ(s.x,s.z,.3),s.y+.05,s.y+.9,'blpas',.02)};
  // 排法（街景逐處抄錄，資料在 hwy_data.js 的 HWP：[x,z,桿對數,間距,有無尖端單支,水桶數]，沒有的用一般值）：
  // 水桶貼著鼻端、前排並排；防撞桿從水桶兩側起，兩排沿槽化區往來車方向等距收攏成細長的 V，尖端一支
  const NOSE=[...WD.fill||[]];for(const r of WD.rib){const G=SPLIT_(r,0)&&WD.goreS?.[r.ri+',0'];if(!G||NOSE.some(f=>!f[1]&&f[5]?.ri===r.ri))continue;const C=G.map(q=>[(q[1][0]+q[2][0])/2,(q[1][1]+q[2][1])/2,(q[1][2]+q[2][2])/2,Math.max(.02,q[3]-1.5)]),a=C.at(-7),b=C.at(-1),l=Math.hypot(b[0]-a[0],b[2]-a[2])||1;
    NOSE.push([r.n,0,b,C.length,b[3],{x:b[0],y:b[1],z:b[2],tx:(b[0]-a[0])/l,tz:(b[2]-a[2])/l,ri:r.ri,mi:G.M.ri,S:C}])}
  const ROW={0:[],1:[1],2:[2],3:[2,1],4:[2,2],5:[3,2]},TB=typeof HWP==='undefined'?[]:HWP;
  for(const f of NOSE){const o=f[5],m=o&&WD.rib.find(r=>r.ri===o.mi);if(f[1]||!m)continue;let cf=null,cd=30;for(const q of TB){const d=Math.hypot(q[0]-o.x,q[1]-o.z);if(d<cd){cd=d;cf=q}}if(!cf&&!HWY(m))continue;
    const[np0,sp0,tip,nb]=cf?cf.slice(2):[5,2,1,2],S=o.S;nT++;let best=[];
    // S 是兩側橋面邊緣的中線，at(d)＝離端牆 d 公尺處 [x,y,z,縫寬]；超出起點就直線延伸
    const at=d=>{let i=S.length-1;while(i>1){const l=Math.hypot(S[i][0]-S[i-1][0],S[i][2]-S[i-1][2]);if(d<=l)break;d-=l;i--}const t=d/(Math.hypot(S[i][0]-S[i-1][0],S[i][2]-S[i-1][2])||1);return[0,1,2,3].map(j=>lerp(S[i][j],S[i-1][j],t))};
    // 縫裡的鋪面由一側橋面斜接到另一側：桶底、桿底依兩側高度內插
    const top=(x,z,D)=>{let c=null,bd=1e9;for(let d=0;d<D;d+=.4){const q=at(d),l=Math.hypot(q[0]-x,q[2]-z);if(l<bd){bd=l;c=q}}const h=(X,Z)=>GND.rib(X,Z,c[1],.6,null)?.y??c[1],v=(x-c[0])*-o.tz+(z-c[2])*o.tx,w=c[3]/2;if(w<=0||Math.abs(v)>=w)return h(x,z);const e=u=>h(c[0]-o.tz*u,c[2]+o.tx*u);return lerp(e(-w-.35),e(w+.35),(v+w)/(2*w))};
    // 端牆前依序放後排、前排；被鼻端側邊護欄擋住時整組往來車方向挪
    const RW_=ROW[nb],nr=RW_.length;for(const st of[.45,.60,.75,.9,1.2,1.6,2.0,2.5,3.0,3.6]){const L=[];RW_.forEach((n,k)=>{const at_=st+(nr-1-k)*.64,P=at(at_);for(let j=0;j<n;j++){const v=(j-(n-1)/2)*.68,s={x:P[0]-o.tz*v,y:P[1],z:P[2]+o.tx*v,a:hash2(P[0]+j,P[2])*TAU,d:at_};if(seat(s,o,top))L.push(s)}});
      if(L.length>best.length)best=L;if(best.length>=nb)break}
    K.push(...best);
    if(!cf&&noPost.has(o.ri))continue;
    // 槽化區中線：由鼻端往來車方向 [離端牆距離, x, z, 半寬]
    const G=WD.goreS?.[o.ri+',0'];if(!G)continue;const H=[];for(let i=G.length-1;i>=0;i--){const q=G[i],x=(q[1][0]+q[2][0])/2,z=(q[1][2]+q[2][2])/2,p=H.at(-1);if(p){H.push([p[0]+Math.hypot(x-p[1],z-p[2]),x,z,q[3]/2]);continue}
      /* 斜的鼻端：起點順著車道方向推回端牆，距離才不會沿斜線量 */const d=(o.x-x)*o.tx+(o.z-z)*o.tz;if(d>=.4)H.push([0,x+o.tx*d,z+o.tz*d,q[3]/2],[d,x,z,q[3]/2])}
    if(H.length<3)continue;const mid=d=>{let i=1;while(i<H.length-1&&H[i][0]<d)i++;const a=H[i-1],b=H[i],l=b[0]-a[0]||1,t=(d-a[0])/l;return{x:lerp(a[1],b[1],t),z:lerp(a[2],b[2],t),h:lerp(a[3],b[3],t),tx:(a[1]-b[1])/l,tz:(a[2]-b[2])/l}};
    // 最後一對在前排水桶兩側；槽化區不夠長時先縮間距、再減對數
    const FR=best.filter(s=>s.d===Math.max(...best.map(q=>q.d))),d0=FR.length?FR[0].d:.8,W=((FR.length||2)-1)*.34+.33+.42;let dM=d0;for(const q of H)if(q[0]>d0&&q[3]>=.42)dM=q[0];let np=np0,sp=Math.min(sp0,(dM-d0)/np);while(np>1&&sp<Math.min(1.3,sp0))sp=Math.min(sp0,(dM-d0)/--np);
    const b0=mid(d0),bx=FR.length?FR.reduce((a,s)=>a+s.x,0)/FR.length:o.x,bz=FR.length?FR.reduce((a,s)=>a+s.z,0)/FR.length:o.z,off=(bx-b0.x)*-b0.tz+(bz-b0.z)*b0.tx;
    const ok=(x,y,z)=>GQ.some(q=>Math.abs(q[0][1]-y)<1.4&&inQuad(q,x,z,.2))&&!(WD.walls.at(x,z)||[]).some(w=>{if(y+.8<w.y0||y>w.y1)return false;const a=w.X-w.x,b=w.Z-w.z,t=clamp(((x-w.x)*a+(z-w.z)*b)/(a*a+b*b||1));return Math.hypot(x-w.x-a*t,z-w.z-b*t)<(Math.hypot((w.x+w.X)/2-o.x,(w.z+w.Z)/2-o.z)<.35?.16:.40)})&&!best.some(s=>Math.hypot(s.x-x,s.z-z)<.42)&&!VP.some(p=>Math.hypot(p.x-x,p.z-z)<.3);
    let n=0;for(let j=tip?0:1;j<=np;j++){const d=d0+(np-j)*sp,q=mid(d),c=off*j/np,w=j?Math.max(.2,W*j/np):0;for(const sd of j?[-1,1]:[1])for(let v=w;v>=0;v-=.08){const u=clamp(c+v*sd,-q.h+.24,q.h-.24),x=q.x-q.tz*u,z=q.z+q.tx*u,y=top(x,z,d0+np*sp+2);if(ok(x,y,z)){VP.push({x,y:y+.01,z,a:0,dk:1,ri:o.ri});n++;break}if(!w)break}}
    LOG.push([Math.round(o.x),Math.round(o.z),best.length,nb,n,2*np0+tip,np,+sp.toFixed(2)])}
  const V=(...p)=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),28),g=PG.merge([[V([.325,0],[.325,.05],[.30,.07]),'#1b1c1d',.85],[V([.30,.07],[.305,.24],[.29,.25],[.29,.27],[.302,.28]),'#f08a12',.55],[V([.302,.28],[.300,.42]),'#f2f3ee',.32],[V([.300,.42],[.286,.43],[.286,.45],[.297,.46],[.295,.56]),'#f08a12',.55],[V([.295,.56],[.290,.70]),'#f2f3ee',.32],[V([.290,.70],[.276,.71],[.276,.73],[.286,.74],[.280,.86],[.295,.865],[.298,.90],[.285,.915],[.10,.935],[.0,.935]),'#f08a12',.55],[PG.cyl(.055,.055,.03,0,.93,0,16),'#cf7208',.6]]);
  return{posts:VP,draw(){new Inst(g,pm,K,{dist:Q.det*1.3,max:120,cast:1});for(const s of K){OCC.put(OCC.circ(s.x,s.z,.3),s.y,s.y+.94,'p');WD.colS.push([s,.31,'post'])}WD.barrel=[K.length,nT];WD.barrelL=LOG}}}
function buildCatEyes(lnw){
  // 梯形斜切鑄鋁殼體（12×10×2.2 cm）＋前後雙斜反光面（aC.a 標記：0.55 殼體、2.1 前反光 +Z、4.1 後反光 -Z）
  const base=(()=>{
    const w0=.062,w1=.046,d0=.052,d1=.028,h=.022,P=[],N=[],I=[];
    const V=[[ -w0,0, d0],[ w0,0, d0],[ w0,0,-d0],[-w0,0,-d0],[-w1,h, d1],[ w1,h, d1],[ w1,h,-d1],[-w1,h,-d1]];
    const fq=(a,b,c,d)=>{const k=P.length/3,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];
      let nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0],l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
      for(const p of[a,b,c,d]){P.push(...p);N.push(nx,ny,nz)}I.push(k,k+1,k+2,k,k+2,k+3)};
    fq(V[4],V[5],V[6],V[7]);fq(V[0],V[1],V[5],V[4]);fq(V[2],V[3],V[7],V[6]);fq(V[1],V[2],V[6],V[5]);fq(V[3],V[0],V[4],V[7]);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);return g;
  })();
  const lens=(z0,z1,s)=>{
    const w=.042,y0=.004,y1=.019,P=[[-w,y0,z0],[w,y0,z0],[w,y1,z1],[-w,y1,z1]],n=[0,.68,s*.73],g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(P.flat(),3));
    g.setAttribute('normal',new T.Float32BufferAttribute([...n,...n,...n,...n],3));
    g.setIndex(s>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]);return g;
  };
  const geo=PG.merge([[base,'#363a3e',.55],[lens(.050,.030,1),'#ffffff',.12,1],[lens(-.050,-.030,-1),'#ffffff',.12,2]]);
  // aX: rgb 反光色（白/黃/紅），w: 0 雙面反光，1 只朝 +Z（迎來車）反光
  const mat=patch(new T.MeshStandardMaterial({roughness:.35}),{
    key:'cateye',nosvf:1,
    vp:'attribute vec4 aC,aX;varying vec4 vC;flat varying vec4 vX;varying vec3 vWN;',
    vb:'vC=aC;vX=aX;vWN=normalize(mat3(instanceMatrix)*normal);',
    fp:'varying vec4 vC;flat varying vec4 vX;varying vec3 vWN;',
    map:`{float ek=floor(vC.a*.5);
      diffuseColor.rgb=ek<.5?vC.rgb:mix(vec3(.08),vX.rgb*.75,step(ek,1.5)+step(vX.w,.5));}`,
    rough:'roughnessFactor=mod(vC.a,2.);',
    emi:`{float ek=floor(vC.a*.5);
      if(ek>.5){
        float act_=ek<1.5?1.:(vX.w<.5?1.:0.);
        if(act_>.5){
          vec3 Lv=vWP-uHLp;float dl=length(Lv);vec3 Ld=Lv/max(dl,1e-4);
          vec3 Vd=normalize(cameraPosition-vWP);
          float face=smoothstep(-.05,.38,dot(normalize(vWN),Vd));
          float beam=smoothstep(.74,.985,dot(Ld,uHLd))*uHLi/(1.+dl*dl*.00085);
          float ambG=uNight*.48/(1.+dl*dl*.0005);
          totalEmissiveRadiance+=vX.rgb*face*(beam*1.85+ambG);
        }
      }}`
  });
  const C=[],YL=[1,.74,.08],WH=[.94,.97,1],RD=[1,.18,.08];
  const push=(x,y,z,tx,tz,col,oneway)=>{C.push({x,y:y+.003,z,a:Math.atan2(-tx,-tz),e:[col[0],col[1],col[2],oneway?1:0]})};
  // 1. 平面道路：雙黃線、分隔島旁黃貓眼、主要幹道車道分隔白貓眼
  for(const e of NAV.E){
    if(!'ABCDE'.includes(e.t)||!e.lk||!e.flat)continue;
    const [m,nl,lw,f]=e.lk,s0=e.rs0+7,s1=e.rs1-7;if(s1-s0<12)continue;
    const [qa,qb]=e.st||[0,0];
    if((f&RF.DY)&&!e.dm){
      for(let s=s0;s<=s1;s+=11){const q=eAt(e,s);if(GND.walk(q[0],q[2])<.05&&!inMed(q[0],q[2]))push(q[0],q[1],q[2],q[4],-q[3],YL,0)}
    }
    if(m>.5&&!e.dm){
      for(const sd of[-1,1])for(let s=s0;s<=s1;s+=13){
        const q=eAt(e,s),o=sd*(m+.18),x=q[0]+q[3]*o,z=q[2]+q[4]*o;
        if(GND.walk(x,z)<.05&&!inMed(x,z))push(x,q[1],z,q[4]*sd,-q[3]*sd,YL,1);
      }
    }
    if('ABD'.includes(e.t)&&nl>=2&&!e.dm&&!e.ow){
      const a0=Math.max(s0,qa+10),a1=Math.min(s1,e.L-qb-10);
      for(const sd of[-1,1])for(let k=1;k<nl;k++)for(let s=a0+5;s<=a1-5;s+=18){
        const q=eAt(e,s),o=sd*(m+k*lw),x=q[0]+q[3]*o,z=q[2]+q[4]*o;
        if(GND.walk(x,z)<.05&&!inMed(x,z))push(x,q[1],z,q[4]*sd,-q[3]*sd,WH,1);
      }
    }
  }
  // 2. 高快速道路與匝道：車道線白貓眼、內側黃貓眼、外側/匝道白與紅貓眼
  for(const r of WD.rib){
    if(r.fill)continue;
    const L=r.s.at(-1);
    if(XWY(r.t)){
      const isR=r.t==='R',isQ=r.t==='Q',st=isR?11:15;
      for(let s=6;s<L-6;s+=st){
        const q=ribAt(r,s),w=ribW(r,s),nx=-q.tz,nz=q.tx;
        if(r.js?.some(j=>j&&Math.abs(j.s-s)<1.2))continue;
        if(isQ){push(q.x,q.y,q.z,q.tx,q.tz,YL,0);continue}
        const sh=hwSh(r,s);
        let i=0;while(i<r.s.length-2&&r.s[i+1]<s)i++;
        const nl=Array.isArray(r.ln)?r.ln[Math.min(i+1,r.ln.length-1)]:r.ln||(r.t==='J'?3:r.t==='K'?2:1);
        const lw=nl===2&&isR?3.6:3.5;
        // 內側黃邊線
        const oL=-w+.82;
        if(!GND.rib(q.x+nx*(oL-.5),q.z+nz*(oL-.5),q.y,1.1,r))push(q.x+nx*oL,q.y,q.z+nz*oL,q.tx,q.tz,YL,1);
        // 外側邊線（匝道用橘紅/白加強，主線白）
        const oR=w-.82-sh;
        if(!GND.rib(q.x+nx*(oR+.5),q.z+nz*(oR+.5),q.y,1.1,r))push(q.x+nx*oR,q.y,q.z+nz*oR,q.tx,q.tz,isR?RD:WH,1);
        // 車道間白貓眼
        if(nl>=2&&!isR){
          const x0=DECK2(r.t)?-w+.725:-(nl*lw*.5+sh*.5);
          for(let k=1;k<nl;k++){
            const o=x0+k*lw;if(o>w-sh-.95)continue;
            push(q.x+nx*o,q.y,q.z+nz*o,q.tx,q.tz,WH,1);
          }
        }
      }
    }else if(r.t==='M'&&!r.mow){
      // 山路雙黃線：急彎處自動加密
      let s=5;
      while(s<L-5){
        const q=ribAt(r,s),q1=ribAt(r,Math.min(L,s+6));
        const turn=Math.abs(q.tx*q1.tz-q.tz*q1.tx);
        if(r.cut&&(s<r.cut[0]+2||s>r.cut[1]-2)){s+=2;continue}
        push(q.x,q.y,q.z,q.tx,q.tz,YL,0);
        s+=turn>.16?5.5:9.5;
      }
    }
  }
  new Inst(geo,mat,C,{dist:185,max:2000,extra:1,cell:32,noH:1});
  WD.catEyesN=C.length;
}
