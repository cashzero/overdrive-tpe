// ───────── 地標共用元件：石材／筒瓦／浮雕／綠籬材質，中式屋頂、斗栱、欄杆、拱門、牌樓、灌木、草葉 ─────────
// 做新地標先看這裡有沒有能用的。用法都是 b＝主體、D＝細部（遠處不畫），兩者同座標；尺寸一律公尺。
//   new KB(x,z,轉角)          LB 加上本檔材質：t(17,皮高)白石砌 t(18,瓦壟寬)筒瓦 t(19,1)圖集 t(20)草坪 t(21)廣場拼花 t(22,0–3)葉片（黃金榕、綠、紅花、粉紅花）
//   b.pic(名稱,四角)          浮雕圖集：fret 回紋、rail 雲紋、door 銅門、dan 丹陛、gable 山花與各匾額（tools/cks_tex.py 產生）
//   ktSides(多邊形)→ktTiles   任意多邊形的翹角瓦面＋戧脊走獸；ktEave 檐口、椽子、斗栱；ktKou 沿邊排斗栱
//   ktXie 歇山頂、ktRidge 正脊鴟吻、ktRail 望柱欄杆、ktArch 拱門牆、ktRing 拱圈浮雕、ktGate 牌樓（任意間數）
//   ktPalace                  整座殿堂：台基階梯、柱列、額枋、斗栱、屋頂（hip 廡殿 xie 歇山，加 2 為重檐）；配色 KTP。零件可單用：ktPodium ktCols ktBeam ktBand ktHip ktPlaque
//   ktGrade 地形整平（蓋地形前登記）、ktSite 清掉佔用基地的一般建物、ktH 取地面高、ktDrape 順坡鋪路、ktWater 水池、ktPav 攢尖亭、ktWall 瓦頂圍牆、ktRedGate 紅柱牌樓、ktFlag 旗桿
//   閩南廟宇：ktTai 屋頂（燕尾脊、剪黏花帶、龍、寶塔；硬山或歇山）、ktTaiCol 石柱／龍柱、ktTaiFace 廟門牆面、ktTaiHall 整座殿、ktTaiGate 山門；配色 KTP.tai
//   ktTunnel 拱門城座（可穿透）
//   現代樓房：ktOff 多邊形外擴、ktFloors 逐層樓板帶＋玻璃、ktPiers 沿邊立柱、ktSign 圖集招牌、ktWalk 拱頂連廊、ktPave 多邊形鋪面
//   ktSkip 跳過某座標的舊模型（舊函式一次蓋多棟時用）、ktMedian 替某條路加中央分隔島、ktNoMedian 拿掉實際沒有的分隔島
//   ktWin 拱窗／方窗（外框、窗櫺）、ktArcade 連續拱廊、ktExit 捷運出口、ktDisc 圓盤景觀燈、ktAd 彩色看板（tools/ads_tex.py，最後呼叫 ktAdDone）、ktClip 修剪過的榕樹
//   ktLion 獅子、ktPom 盆景樹
//   新增材質 t(23,肋距)直條烤漆鋼板、t(24,石板高)石材橫帶、t(25,格寬)方格面磚（負值＝棋盤格鋪面）
//   新增材質 t(26,樓高×10＋柱間/10)玻璃帷幕（有室內與窗簾；粗糙度欄＝樓板帶比例）、t(27,同左)開窗牆（粗糙度欄＝窗寬比＋窗高比/10）、t(28,格寬)金屬花格網；包裝成 xyG／xyW，和高樓元件一起放在 src/lm_xinyi.js
//   新增材質 t(29,週期)灰白波浪拼花鋪面；日治時期廠房元件（瓦頂 syRoof、格子窗 syWin、開窗牆 syRow、山牆 syGable）在 src/lm_songyan.js
//   材質 t(30,節段長)橋梁鋼構漆面（在 LKSH，LB 也能用）：褪色、雨痕、鏽斑、接縫螺栓；正值沿 u 分節、負值沿 v 分節（直立構件）
//   停車場、賣場、廣場：見 src/lm_lot.js（KLot 基地：車格、機車格、綠籬、樹、標線、車道斜坡；收費亭、燈桿、推車、自行車、立體招牌 ltText）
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
else if(ty>22.5&&ty<23.5){ // 直條烤漆鋼板：pr=肋距；遠處收斂為素面
 float k=smoothstep(pr*.36,pr*.12,px.x),kn=smoothstep(pr*.17,pr*.05,px.x),f=fract(u.x/pr)-.5,q=abs(f),h=smoothstep(.20,.30,q);c*=mix(.96,mix(.80,1.05,h),k);tn.x=-sign(f)*(smoothstep(.19,.23,q)-smoothstep(.27,.31,q))*.75*kn;
 float sm=bx(mod(u.x,pr*24.)-pr*12.,.02,px.x);c*=1.-.35*sm;float sk=texture2D(uNoise,vec2(u.x*.31,u.y*.014)).r*.6+texture2D(uNoise,vec2(u.x*1.4,u.y*.03+.4)).g*.4;c*=mix(1.,.86,smoothstep(.52,.78,sk)*.6);c*=mix(.94,1.03,gr);mt=.12;}
else if(ty>23.5&&ty<24.5){ // 石材橫帶：pr=石板高，每五皮夾兩道深褐細線
 vec2 g=vec2(pr*2.4,pr),q=vec2(u.x+step(.5,fract(floor(u.y/pr)*.5))*pr*1.2,u.y),id=floor(q/g),p=mod(q,g);float j=max(bx(p.x,.010,px.x),bx(p.y,.012,px.y));float kf=smoothstep(pr*1.1,pr*.25,px.y);
 c*=mix(1.,.90+.17*h21(id),kf);c*=mix(.90,1.05,gr);float m=mod(u.y,pr*5.),w=pr*.085;float bn=clamp(bx(m-pr*.10,w,px.y)+bx(m-pr*.90,w,px.y),0.,1.),mid=bx(m-pr*.5,pr*.40,px.y);c=mix(c,c*vec3(.90,.80,.75),mid*.55);c=mix(c,vec3(.205,.105,.078),bn*.82);c*=1.-.38*j*kf;
 float sk=texture2D(uNoise,vec2(u.x*.19,u.y*.011)).r;c*=mix(1.,.86,smoothstep(.54,.78,sk)*.6);tn.xy=(vec2(h21(id+5.),h21(id+8.))-.5)*.016*kf;}
else if(ty>24.5&&ty<25.5){ // 方格面磚（對縫）：pr=格寬；pr<0 為棋盤格鋪面
 float w=abs(pr);vec2 id=floor(u/w),p=mod(u,w);float j=max(bx(p.x,w*.012+.004,px.x),bx(p.y,w*.012+.004,px.y)),kf=smoothstep(w*.9,w*.25,max(px.x,px.y));c*=mix(1.,.93+.12*h21(id),kf);
 if(pr<0.){float ch=mod(id.x+id.y,2.);c*=mix(vec3(.80),mix(vec3(.62,.61,.60),vec3(1.),ch),kf);}
 c*=mix(.88,1.06,gr);c*=1.-.42*j;}
else if(ty>25.5&&ty<27.5){ // 26 玻璃帷幕、27 石材／預鑄板開窗：pr=樓高×10 取整＋柱間/10（42.15＝4.2 m、1.5 m）；粗糙度欄改放 26 樓板帶比例、27 窗寬比＋窗高比/10（.56＝寬 .5、高 .6）
 float fh=floor(pr)*.1,cw=fract(pr)*10.,a=vC.a;vec2 g=vec2(cw,fh),id=floor(u/g),p=mod(u,g);float h=h21(id+.5),hf=h21(vec2(floor(id.x/4.),id.y)+3.);bool gl=ty<26.5;
 vec3 N=normalize(vN_),Tx=normalize(vec3(N.z+1e-5,0.,-N.x)),V=normalize(vWP-cameraPosition),d=vec3(dot(V,Tx),V.y,max(-dot(V,N),.02));
 // 室內：天花燈管、樓板、隔間、背牆（視差求交，遠處收斂為平均值）
 float nb=gl?max(1.,floor(5.4/cw+.5)):1.;vec2 rc=vec2(cw*nb,fh),rp=mod(u,rc),ri=floor(u/rc);float rh=h21(ri+7.),dp=5.+4.*rh;
 float tx_=(d.x>0.?rc.x-rp.x:rp.x)/max(abs(d.x),1e-3),ty_=(d.y>0.?rc.y-rp.y:rp.y)/max(abs(d.y),1e-3),tz=dp/d.z,t=min(min(tx_,ty_),tz);vec3 q=vec3(rp,0.)+d*t;
 vec3 iv;if(t==ty_&&d.y>0.){float st=bx(mod(q.x,2.4)-1.2,.16,.03)*step(.6,mod(q.z,2.4));iv=vec3(.42,.42,.40)+vec3(1.9,1.85,1.7)*st;}else if(t==ty_)iv=vec3(.20,.17,.14);else if(t==tz)iv=mix(vec3(.46,.43,.38),vec3(.24,.27,.30),step(.55,rh))*(.7+.5*h21(floor(q.xy*vec2(.8,1.))+ri));else iv=vec3(.36,.35,.33);
 iv*=.25+.75*exp(-q.z*.30);float ki=smoothstep(rc.x*.42,rc.x*.10,px.x)*smoothstep(fh*.45,fh*.12,px.y);iv=mix(vec3(.24,.235,.22),iv,ki);
 // 窗簾
 float bl=step(.62,h)*fract(h*37.)*.62,bd=smoothstep(-.02,.02,p.y-fh*(1.-bl))*ki;iv=mix(iv,vec3(.62,.60,.55),bd*.85);
 float lit=step(.46,hf)*step(.18,h),nt=uNight*mix(.55,1.5,h)*mix(1.,.6,step(.75,hf));vec3 lc=mix(vec3(1.,.80,.54),vec3(.86,.93,1.),step(.62,rh));
 if(gl){float sp=clamp(a,0.,.9)*fh;float s_=bx(p.y-sp*.5,sp*.5,px.y);float mu=clamp(bx(p.x,.035,px.x)+bx(p.x-cw,.035,px.x),0.,1.),tr=clamp(bx(p.y-sp,.045,px.y)+bx(p.y,.045,px.y)+bx(p.y-fh,.045,px.y),0.,1.),ln=max(mu,tr);
  vec3 tint=c;float vis=(1.-s_)*(1.-ln);c=mix(tint*mix(.80,1.12,h),tint*.72,s_);c*=mix(.94,1.05,gr);rR=mix(.055,.20,s_);float shp=step(abs(a-.04),.006);/* 樓板帶 .04＝一樓店面，較透明 */mt=mix(.80,.42,shp);c*=mix(1.,.62,shp);c=mix(c,vec3(.36,.38,.385),ln*.9);rR=mix(rR,.36,ln);tn.xy=(vec2(h,h21(id+7.))-.5)*.011*(1.-ln);
  em=iv*mix(tint*1.4+.10,vec3(.95,.90,.80),shp)*mix(.17,.42,shp)*vis*(1.-uNight)+iv*lc*lit*vis*nt;}
 else{vec2 hs=vec2(floor(a*10.)*.1*cw,fract(a*10.)*fh)*.5;vec2 pc=p-g*vec2(.5,.52),e=hs-abs(pc);float in_=clamp(e.x/px.x+.5,0.,1.)*clamp(e.y/px.y+.5,0.,1.),i2=clamp((e.x-.07)/px.x+.5,0.,1.)*clamp((e.y-.07)/px.y+.5,0.,1.);
  float jn=max(bx(p.x,.012,px.x),bx(p.y,.012,px.y));vec3 wc=c*mix(.86,1.06,gr)*(.94+.10*h21(id+11.))*(1.-.30*jn);float stn=texture2D(uNoise,vec2(u.x*.21,u.y*.012)).r;wc*=mix(1.,.86,smoothstep(.5,.78,stn)*.7);
  wc*=1.-.30*bx(pc.y+hs.y+.10,.09,px.y)*step(abs(pc.x),hs.x+.1);float sh=max(smoothstep(.42,.0,e.y)*step(0.,pc.y),smoothstep(.22,.0,hs.x-pc.x));float vis=i2;vec3 gc=vec3(.20,.245,.265)*(.7+.5*h);gc*=1.-.55*sh;
  c=mix(wc,mix(vec3(.12,.12,.115),gc,vis),in_);rR=mix(.72,mix(.5,.08,vis),in_);mt=.72*vis;tn.xy=(vec2(h,h21(id+7.))-.5)*.012*vis;em=iv*.10*vis*(1.-.5*sh)*(1.-uNight)+iv*lc*lit*vis*nt;}
 if(N.y>.97){c=vec3(.40,.40,.385)*mix(.82,1.08,gr);rR=.88;mt=0.;tn.xy=vec2(0.);em=vec3(0.);} // 朝上的面當作屋面
}
else if(ty>27.5&&ty<28.5){ // 金屬沖孔／花格網：pr=格寬，底下透出暗色玻璃
 vec2 g=vec2(pr,pr*.866),q=vec2(u.x+mod(floor(u.y/g.y),2.)*pr*.5,u.y),id=floor(q/g),p=(mod(q,g)-g*.5)/pr;float k=smoothstep(pr*.6,pr*.16,max(px.x,px.y)),r=.20+.20*h21(id),o=smoothstep(r+.05,r-.05,length(p+(vec2(h21(id+3.),h21(id+5.))-.5)*.18));o=mix(.34,o,k);
 vec3 bc=c;c=mix(bc*mix(.88,1.08,gr),bc*.13+vec3(.012,.015,.017),o);rR=mix(.42,.12,o);mt=.62;em=vec3(1.,.78,.48)*o*.55*uNight*step(.35,h21(floor(u/6.)));}
else if(ty>28.5&&ty<29.5){ // 波浪拼花鋪面：pr=波浪週期（公尺），灰白相間的石板
 vec2 w=vWP.xz;float s=w.y+2.3*sin(w.x*.115+.6)+.9*sin(w.x*.31+w.y*.07),f=fract(s/pr),wd=.30+.14*sin(w.x*.083+floor(s/pr)*2.1),aw=max(fwidth(s)/pr,.012),bn=smoothstep(0.,aw,f)*smoothstep(wd+aw,wd,f);
 vec2 g=vec2(.9,.45),q=vec2(w.x+step(.5,fract(floor(w.y/g.y)*.5))*.45,w.y),id=floor(q/g),p=mod(q,g);float j=max(bx(p.x,.010,px.x),bx(p.y,.010,px.y)),kf=smoothstep(.5,.1,max(px.x,px.y));
 c=mix(c,c*vec3(.50,.51,.53),bn);c*=mix(1.,.93+.12*h21(id),kf)*mix(.88,1.07,gr);c*=1.-.35*j*kf;}
else if(ty>21.5){ // 修剪綠籬、花叢：葉片貼圖三向投影
 vec3 an=abs(vN_);vec2 p=an.y>.62?vWP.xz:an.x>an.z?vWP.zy:vWP.xy;vec3 hu=vec3(p*.80,floor(pr+.5));vec3 ha=texture(tHA,hu).rgb,hb=texture(tHB,hu).rgb;float vr=texture2D(uNoise,vWP.xz*.11).r;
 c=ha*ha*c*mix(.70,1.35,vr)*mix(.42,1.,smoothstep(0.,.7,vWP.y));tn.xy=(hb.rg*2.-1.)*.95;rR=.72;}
`+m);
let _ktm=null;const ktMat=()=>_ktm??=(()=>{const px=new T.DataTexture(new Uint8Array([128,128,128,255]),1,1);px.needsUpdate=true;ktTex.a.value=ktTex.n.value=px;ktLoad();const m=lkMk();const nm=`{vec3 N=normalize(vN_)*faceDirection,p0=dFdx(vWP),p1=dFdy(vWP);vec2 s0=dFdx(vU.xy),s1=dFdy(vU.xy);vec3 a=cross(p1,N),b=cross(N,p0);vec3 Tn=a*s0.x+b*s1.x,Bn=a*s0.y+b*s1.y;float iv=inversesqrt(max(max(dot(Tn,Tn),dot(Bn,Bn)),1e-20));normal=normalize((viewMatrix*vec4(normalize(Tn*iv*tn.x+Bn*iv*tn.y+N),0.)).xyz);}`;
  return patch(m,{key:'ktm',nosvf:1,u:{...RDTX(),tCA:ktTex.a,tCN:ktTex.n,tD:{value:TX.grassD},tHA:{value:TX.hgA},tHB:{value:TX.hgB}},vp:'attribute vec4 aC,aU;varying vec4 vC,vU;varying vec3 vN_;',vb:'vC=aC;vU=aU;vN_=mat3(modelMatrix)*normal;',fp:'precision highp sampler2DArray;uniform sampler2DArray tHA,tHB;varying vec4 vC,vU;varying vec3 vN_;uniform sampler2D tCA,tCN,tD;'+RDG,map:KTSH,rough:'roughnessFactor=mix(rR,rR*.7,uWet);',norm:nm,emi:'metalnessFactor=mt;totalEmissiveRadiance+=em;'})})();
// 圖集區塊 [u0,v0,u1,v1]（v 向上）
const KTA=((f)=>({fret:f(0,0,2048,256),rail:f(4,262,508,506),door:f(0,512,1100,2042),dan:f(1112,512,1636,2048),name:f(1648,512,2048,1072),gable:f(1648,1080,2048,1380),music:f(1648,1400,1848,1680),drama:f(1848,1400,2048,1680),plaza:f(1650,1702,2046,1818),jing:f(1648,1824,2048,1924),cut:f(1648,1932,2048,2044),north:f(1100,300,1500,440),skl:f(516,262,1012,342),cosmos:f(516,344,1012,424),a1:f(516,426,1012,506),qsq:f(1536,262,2032,342),caesar:f(1536,344,2032,424),dazhi:f(1536,426,1782,506),mits:f(1784,426,2032,506)}))((a,b,c,d)=>[a/2048,1-d/2048,c/2048,1-b/2048]);
class KB extends LB{
  done(vis=0){const m=super.done(vis,ktMat());m.castShadow=true;const e=this.M.elements;m.userData.kb=e[12].toFixed(1)+','+e[14].toFixed(1);/* 同一棟的主體與細部，重疊檢查用 */return m}
  // 指定 uv 的四邊形（法線由三點求得）
  q4(P,U){const[a,b,c,d]=P,e=c.map((v,i)=>v-a[i]),f=d.map((v,i)=>v-b[i]);const n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];this.g.quad(...P.map((p,i)=>this.v(p,n,U[i][0],U[i][1])));return this}
  // 圖集貼面
  pic(k,P,pr=1,col='#ffffff'){const r=KTA[k];this.c(col,.62).t(19,pr);return this.q4(P,[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]])}
}
const ktFl=(G,st)=>{G.c('#ffffff',.8).t(22,st);G.k=st===2?[3.4,1.5,1.5,.8]:st===3?[2.6,1.7,2.1,.8]:[1.5,1.6,1.2,.8];return G};
const KTW='#e6e3da',KTB='#0c1435';
// 石欄杆：望柱、扶手、雲紋欄板。P=[x,y,z] 折線；閉合時頭尾同點
function ktRail(b,P,o={}){const h=o.h||1.25,C=o.col||'#e2dcca',sp=o.sp||3.1;
  for(let i=0;i<P.length-1;i++){const a=P[i],e=P[i+1],dx=e[0]-a[0],dy=e[1]-a[1],dz=e[2]-a[2],l=Math.hypot(dx,dz);if(l<.3)continue;const n=Math.max(1,Math.round(l/sp)),ry=-Math.atan2(dz,dx),nx=-dz/l,nz=dx/l;
    for(let k=0;k<=n;k++){if(k===n&&(i<P.length-2||o.close))break;const t=k/n,x=a[0]+dx*t,y=a[1]+dy*t,z=a[2]+dz*t;b.c(C,.6).t(0).box(x,y,z,.34,h*1.0,.34,ry);b.lathe(x,y+h,z,[[.12,0],[.21,.07],[.21,.42],[.13,.52],[0,.54]],6)}
    for(let k=0;k<n;k++){const f=(t,d,u)=>[a[0]+dx*t+nx*d,a[1]+dy*t+u,a[2]+dz*t+nz*d],t0=(k+.17/sp)/n,t1=(k+1-.17/sp)/n;b.c(C,.6).t(0).bar([f(t0,0,h*.80),f(t1,0,h*.80)],.24,.20);for(const m of[.33,.67])b.bar([f(lerp(t0,t1,m)-.045/n,0,h*.60),f(lerp(t0,t1,m)+.045/n,0,h*.60)],.14,h*.21);
      const lo=.06,hi=h*.61;b.pic('rail',[f(t0,.08,lo),f(t1,.08,lo),f(t1,.08,hi),f(t0,.08,hi)],.9,o.col||'#ffffff');b.pic('rail',[f(t1,-.08,lo),f(t0,-.08,lo),f(t0,-.08,hi),f(t1,-.08,hi)],.9,o.col||'#ffffff');b.c(C,.6).t(0).quad(f(t0,.08,hi),f(t1,.08,hi),f(t1,-.08,hi),f(t0,-.08,hi))}}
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
      if(o.beast===0)continue;const p=at((.05+(o.beast??5)*.045)*(o.bs||1));b.box(p[0],p[1]+w*.9,p[2],w*.7,w*1.9,w*1.3,Math.atan2(s.mb[0],s.mb[1]))}}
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
function ktXie(b,D,o){const{cz=0,w,d,y,H,q,ov,cu,k=1,col,rc,brd='#a3190e',eave={}}=o;b.push(0,0,cz);D.push(0,0,cz);const h=d/2,Y=v=>H*(.50*(v/h)+.50*(v/h)*(v/h)),S=ktSides(b.rect(0,0,w,d));ktTiles(b,S,y,q,Y,cu,{col,rc,tw:o.tw||.7,fl:o.fl??1.2,nt:5,rw:.6*k,bs:1.6,beast:4});ktEave(b,D,S,y,ov,cu,{fl:o.fl??1.2,...eave,hb:0});
    const g=w/2-q,z0=h-q;for(const s of[1,-1]){b.push(0,0,0,s>0?0:PI);const R=[];const N=9;let v=0;const V=[];for(let i=0;i<=N;i++){const e=lerp(q,h*.9995,i/N);if(i)v+=Math.hypot((h-q)/N,Y(e)-Y(e-(h-q)/N));V.push(v);R.push([-g-.9,-g/2,g/2,g+.9].map(X=>[X,y+Y(e),h-e]))}b.c(col,.4).t(18,o.tw||.7).grid(R,(k,i,p)=>[p[0],-V[k]]);b.pop();
      // 山花與紅色博風板
      const X=s*(g-.1),A=[],n=10;for(let i=-n;i<=n;i++){const zz=z0*i/n,e=h-Math.abs(zz);A.push([zz,y+Y(Math.min(e,h))])}const r=KTA.gable,yb=y+Y(q),yt=y+H;b.c('#ffffff',.6).t(19,1);const uv=(zz,yy)=>[lerp(r[0],r[2],clamp((-s*zz/z0+1)/2)),lerp(r[1],r[3],clamp((yy-yb)/(yt-yb)))];for(let i=0;i<2*n;i++){const p=A[i],c=A[i+1],P=[[X,yb-.3,p[0]],[X,yb-.3,c[0]],[X,c[1],c[0]],[X,p[1],p[0]]];if(s>0)P.reverse();b.g.quad(...P.map(v=>b.v(v,[s,0,0],...uv(v[2],v[1]))))}
      b.c(brd,.42).t(0);for(const m of[-1,1]){const L=[];for(let i=0;i<=n;i++){const zz=m*z0*(1-i/n)*1.02;L.push([s*(g+.75),y+Y(Math.min(h,h-Math.abs(zz)))-1.15*k,zz])}for(let i=0;i<n;i++){const p=L[i],c=L[i+1],t=.42*k;b.hex([[p[0]-t,p[1],p[2]],[p[0]+t,p[1],p[2]],[c[0]+t,c[1],c[2]],[c[0]-t,c[1],c[2]]].sort(()=>0),[[p[0]-t,p[1]+1.1*k,p[2]],[p[0]+t,p[1]+1.1*k,p[2]],[c[0]+t,c[1]+1.1*k,c[2]],[c[0]-t,c[1]+1.1*k,c[2]]])}b.c(rc,.6).bar(L.map(v=>[v[0]-s*.1,v[1]+1.15*k,v[2]]),.7*k,.55*k);b.c(brd,.42)}}
    ktRidge(b,-g-.6,g+.6,y+H,0,k,rc);b.pop();D.pop()}
// 沿一邊排斗栱（矩形殿堂用）
function ktKou(D,S,yb,ov,h,nb,P=KTP.palace){const s=S[0],ry=Math.atan2(s.n[0],s.n[1]),lay=3,u=h/(lay+.3);for(let k=0;k<nb;k++){const t=(k+.5)/nb,L=s.l-2*ov,x=s.a[0]-s.ma[0]*ov+s.d[0]*L*t,z=s.a[1]-s.ma[1]*ov+s.d[1]*L*t;D.push(x,yb,z,ry);for(let i=0;i<lay;i++){const y=i*u,o1=(i+1)/lay*ov*.62;D.c(P.sof,.75).t(0).box(0,y,(o1-1)/2,.42,u*.6,Math.max(.4,o1-.4));D.c(P.cell,.6).box(0,y,o1-.1,.44,u*.6,.7);for(const[zz,w]of[[.05,1.5+i*.35],[o1,1.3]]){D.c(zz<.1?P.back||'#1f3f49':i%2?P.kou:P.alt||'#2f5f7d',.65);D.box(0,y+u*.3,zz,w,u*.42,.34);for(const e of[-1,1])D.box(e*w*.45,y+u*.7,zz,.46,u*.32,.46)}}D.pop()}}
// ── 殿堂零件（兩廳院、圓山飯店、故宮、廟宇等同類建築共用）
// 配色：tile 瓦、ridge 脊、col 柱、trim 封檐與博風、beam 額枋、hi 線腳、kou 斗栱、in 深處、wall 牆、base 台基
const KTP={palace:{tile:'#b5711f',ridge:'#a65a18',col:'#8e1c10',trim:'#a3190e',beam:'#3c6f63',hi:'#a9b8a4',cell:'#8fae9c',kou:'#4d7a6d',raf:'#4f7d70',sof:'#24443c',in:'#1a332d',wall:'#b7a283',base:'#cfccc2',step:'#77736a'}};
const ktEv=(P,k=1)=>({col:P.tile,tw:.7*k,rf:P.raf,cd:P.in,wh:P.raf,cc:P.kou,sof:P.sof,fa:P.trim,rk:1.2*k,rs:1.0*k,lay:4,th:.5*k,hb:0,fl:1.2*k});
// 台基、正面階梯與欄杆：w×d 為台基底，sw 階梯半寬，run 階梯深
function ktPodium(b,D,o){const{w,d,h,sw=0,run=h*1.8,P=KTP.palace,rail=1}=o,z=d/2;b.c(P.base,.65).t(17,.8).prism(b.rect(0,0,w,d),0,h,{top:b.rect(0,0,w-.6,d-.6)});b.c('#bdb9ad',.7).t(2,1.2).cap(b.rect(0,0,w-1,d-1),h+.03);
  if(sw){b.c(P.step,.85).t(2,1.2).steps(0,0,z+run/2-.6,sw*2,h,run,Math.max(3,Math.round(h/.21)));for(const s of[-1,1]){b.c(P.base,.65).t(17,.8);const X=s*(sw+.6),w=.6,z0=z+run-.6,z1=z-.6,q=(x,y,z)=>[x,y,z];b.quad(q(X+w,0,z0),q(X+w,0,z1),q(X+w,h+.2,z1),q(X+w,.2,z0));b.quad(q(X-w,0,z1),q(X-w,0,z0),q(X-w,.2,z0),q(X-w,h+.2,z1));b.quad(q(X-w,.2,z0),q(X+w,.2,z0),q(X+w,h+.2,z1),q(X-w,h+.2,z1));b.quad(q(X-w,0,z0),q(X+w,0,z0),q(X+w,.2,z0),q(X-w,.2,z0));if(rail)ktRail(D,[[X,.2,z0-.3],[X,h+.1,z1]],{col:P.rail})}}
  if(rail){const X=w/2-1,Z=d/2-1;ktRail(D,sw?[[-sw-.6,h,Z],[-X,h,Z],[-X,h,-Z],[X,h,-Z],[X,h,Z],[sw+.6,h,Z]]:[[-X,h,Z],[-X,h,-Z],[X,h,-Z],[X,h,Z],[-X,h,Z]],{col:P.rail,close:!sw})}return b}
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
      if(o.panel){b.c(o.panel,.6).t(0);const N=20,y1=ys+r+1.45*k,X=w/2-.25*k,R=r+1.2*k,f=x=>ys+Math.sqrt(Math.max(0,R*R-x*x));for(let i=0;i<N;i++){const a=lerp(-X,X,i/N),c=lerp(-X,X,(i+1)/N);b.quad([a,f(a),dz+.06],[c,f(c),dz+.06],[c,y1,dz+.06],[a,y1,dz+.06])}}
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
function ktGrass(L){if(typeof GRASS!=='undefined'&&GRASS.N)return;/* 近景草葉已由 grass.js 統一處理，低畫質才用這個 */const R=RNG(77),P=[],N=[],I=[];for(let i=0;i<44;i++){const x=R.r(-.62,.62),z=R.r(-.62,.62),a=R()*TAU,w=.011+R()*.012,h=.07+R()*.09,l=R.r(-.05,.05),m=R.r(-.05,.05),b=P.length/3;P.push(x-Math.cos(a)*w,0,z-Math.sin(a)*w,x+Math.cos(a)*w,0,z+Math.sin(a)*w,x+l,h,z+m);for(let k=0;k<3;k++)N.push(l*3,1,m*3);I.push(b,b+1,b+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',nrm4(N));g.setIndex(I);
  const m=patch(new T.MeshStandardMaterial({roughness:.85,side:T.DoubleSide}),{key:'ckgrass',nosvf:1,u:{tD:{value:TX.grassD}},vp:'varying float vH;',vb:'{vec3 ip=vec3(instanceMatrix[3]);float d=distance(ip.xz,cameraPosition.xz);vH=position.y/.15;transformed.y*=1.-smoothstep(20.,31.,d);transformed.x+=sin(uTime*1.6+ip.x*.7+ip.z*.4)*.10*position.y;}',fp:'varying float vH;uniform sampler2D tD;',map:'{vec3 a=texture2D(tD,vWP.xz/2.4).rgb*.6+texture2D(tD,vWP.zx/3.9+.3).rgb*.4;float l=dot(a,vec3(.3,.5,.2)),q=h21(floor(vWP.xz*9.));diffuseColor.rgb=mix(vec3(.080,.135,.026),vec3(.175,.215,.055),q)*(.45+1.5*l)*mix(.45,1.35,vH);}',norm:'normal*=faceDirection;',lp:'reflectedLight.indirectSpecular*=.2;'});
  new Inst(g,m,L,{dist:31,max:2400,cell:16})}

// ── 基地：地形整理與清除一般建物（在 buildTerrain 之前生效）
const KTG=[],KTS=[];
const ktIn=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const ktDist=(P,x,z)=>{let m=1e9,m2=1e18;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)),ex=x-a[0]-dx*t,ez=z-a[1]-dz*t,d2=ex*ex+ez*ez;if(d2>m2)continue;m2=d2*1.000001+1e-12;m=Math.min(m,Math.hypot(ex,ez))}return m};
// X＝基地座標轉世界；P 為基地座標多邊形；y(u,v) 回傳世界高度；m 為外緣順接寬
const ktGrade=(X,P,y,m=16,deep=0)=>KTG.push({X,P,y,m,deep}),ktSite=(X,P)=>KTS.push({X,P});
const ktXf=(x,z,ry,k=1)=>new T.Matrix4().makeRotationY(ry).setPosition(x,0,z).scale(V3(k,k,k));
const ktW=(X,u,v)=>{const e=X.elements;return[e[0]*u+e[8]*v+e[12],e[2]*u+e[10]*v+e[14]]};
const ktH=(u,v)=>{const X=LB.X,p=ktW(X,u,v);return GND.terr(p[0],p[1])/X.elements[5]};
{const f0=lmFlat,v0=lmView;lmFlat=function(){f0();const h=GND.hf,G=M.g;for(const q of KTG){const W=q.P.map(p=>ktW(q.X,p[0],p[1])),iv=q.X.clone().invert(),b=OCC.bb(W);for(let j=Math.ceil((b[1]-q.m-M.b[1])/G);j<=(b[3]+q.m-M.b[1])/G;j++)for(let i=Math.ceil((b[0]-q.m-M.b[0])/G);i<=(b[2]+q.m-M.b[0])/G;i++){const x=M.b[0]+i*G,z=M.b[1]+j*G,k=j*M.gx+i;if(h[k]<-.3&&!q.deep)continue;const d=ktIn(W,x,z)?0:ktDist(W,x,z);if(d>=q.m)continue;const l=ktW(iv,x,z),t=d/q.m;h[k]=lerp(q.y(l[0],l[1]),h[k],t*t*(3-2*t))}}};
 lmView=function(){v0();const S=KTS.map(q=>q.P.map(p=>ktW(q.X,p[0],p[1]))),SB=S.map(P=>OCC.bb(P));M.bld=M.bld.filter(b=>{const c=b[6];let x=0,z=0;for(let i=0;i<c.length;i+=2){x+=c[i];z+=c[i+1]}x/=c.length*5;z/=c.length*5;return!S.some((P,i)=>{const b=SB[i];return x>b[0]-4.1&&x<b[2]+4.1&&z>b[1]-4.1&&z<b[3]+4.1&&(ktIn(P,x,z)||ktDist(P,x,z)<4)})})}}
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

// ── 閩南廟宇
KTP.tai={door:'#8f1c14',tile:'#8a4a34',ridge:'#6b4032',col:'#8f1e18',trim:'#6f2422',beam:'#a8772c',hi:'#c9a04a',cell:'#7a1d14',kou:'#b07a30',alt:'#8c2a1c',back:'#5a1a10',raf:'#8c1f1a',sof:'#6a1512',in:'#3a120c',wall:'#9c4630',base:'#8f8d86',step:'#7d7b75',stone:'#8d8c86'};
const KTC5=['#4a7a6c','#a88a48','#8c4236','#4c6a88','#bdb7a4','#55785a','#7d766a','#8f8a7c'];
// 剪黏花團：一叢彩色花葉與向上的尖葉
function ktJian(D,x,y,z,k,sd=1){for(let i=0;i<13;i++){const a=hash2(sd,i),c=hash2(i,sd+3),e=hash2(sd+7,i);D.c(KTC5[(a*8)|0],.5).t(0);const X=x+(c-.5)*1.5*k,Y=y+(e*e-.1)*1.0*k,Z=z+(a-.5)*.6*k,r=(.10+.12*c)*k;i%3?D.lathe(X,Y,Z,[[0,-r],[r,-r*.3],[r*.8,r*.5],[0,r]],5):D.tube([[X,Y,Z],[X+(c-.5)*.5*k,Y+.35*k,Z+(a-.5)*.2*k],[X+(c-.5)*1.1*k,Y+(.55+.3*a)*k,Z+(a-.5)*.5*k]],[r*.8,r*.6,.01],4)}}
// 龍：沿 +x 前進，尾低頭高
function ktDragon(D,x,y,z,ry,k,col='#4a7f76'){D.push(x,y,z,ry);const N=16,P=[],R=[];for(let i=0;i<=N;i++){const t=i/N;P.push([(-2.1+4*t)*k,(.55+Math.sin(t*8.6+.6)*.52*(1-t*.3)+Math.pow(t,3)*1.5)*k,Math.sin(t*7)*.16*k]);R.push((.09+.27*Math.sin(Math.min(1,t*1.2)*2.6))*k)}D.c(col,.42).t(0).tube(P,R,8);
  D.c('#d0a032',.4);for(let i=1;i<N;i++){const p=P[i],q=P[i+1],h=R[i]*1.9;D.tri([p[0],p[1]+R[i]*.7,.0+p[2]],[q[0],q[1]+R[i]*.7,q[2]],[p[0]-.1*k,p[1]+R[i]+h,p[2]]).tri([q[0],q[1]+R[i]*.7,q[2]],[p[0],p[1]+R[i]*.7,p[2]],[p[0]-.1*k,p[1]+R[i]+h,p[2]])}
  const h=P[N];D.c(col,.42).loft(h[0]+.12*k,h[1]-.15*k,h[2],[[0,.2*k,.18*k,2],[.2*k,.42*k,.26*k,2.4,.08*k],[.42*k,.34*k,.25*k,2.2],[.6*k,.12*k,.14*k,2,-.1*k]],10);D.c('#b8382c',.45).box(h[0]+.48*k,h[1]-.1*k,h[2],.34*k,.1*k,.26*k);for(const s of[-1,1]){D.c('#e6dfcb',.45).tube([[h[0],h[1]+.35*k,h[2]+s*.12*k],[h[0]-.25*k,h[1]+.75*k,h[2]+s*.25*k],[h[0]-.15*k,h[1]+1.1*k,h[2]+s*.35*k]],[.06*k,.045*k,.01*k],5).tube([[h[0]+.45*k,h[1]+.15*k,h[2]+s*.15*k],[h[0]+.85*k,h[1]+.3*k,h[2]+s*.4*k],[h[0]+1.0*k,h[1]+.7*k,h[2]+s*.45*k]],[.035*k,.03*k,.005*k],4);for(const i of[4,10]){const p=P[i];D.c(col,.45).tube([[p[0],p[1],p[2]],[p[0]+.2*k,p[1]-.35*k,p[2]+s*.3*k],[p[0]+.42*k,p[1]-.5*k,p[2]+s*.38*k]],[.11*k,.08*k,.04*k],5)}}D.pop()}
// 屋頂：w×d 檐口外緣，y 檐口高，H 坡高；q>0 為歇山（四面披檐深），rise 為兩端起翹；mid 脊中央 pearl｜tower｜0
function ktTai(b,D,o){const{cx=0,cz=0,w,d,y,H,k=1,q=0,ov=2*k,rise=H*.24,cu=1.1*k,tl=1.7*k,P=KTP.tai,dragon=1,mid='pearl',base=y-1,gab=1,sd=1}=o,h=d/2,g=w/2-q,Y=e=>H*(.62*(e/h)+.38*(e/h)*(e/h)),L=(u,e)=>rise*Math.pow(Math.abs(u),2.3)*(q?clamp((e-q)/(h-q)):lerp(.8,1,e/h)),NX=14,NE=7,th=.34*k,tw=.42*k;b.push(cx,0,cz);D.push(cx,0,cz);
  if(q){const S=ktSides(b.rect(0,0,w,d));ktTiles(b,S,y,q,Y,cu,{col:P.tile,rc:P.ridge,tw,rw:.4*k,fl:.7*k,nt:5,ns:14,beast:0});ktEave(b,D,S,y,ov,cu,{...ktEv(P,k*.62),fl:.7*k,hb:0,rs:.7*k});for(const s of S){const p=S.in(s,1,.7*k);ktJian(D,p[0]+s.mb[0]*.3*k,y+cu+.6*k,p[1]+s.mb[1]*.3*k,k*.9,p[0]);D.c(P.trim,.45).t(0).tube([[p[0],y+cu*.8+.3*k,p[1]],[p[0]+s.mb[0]*1.3*k,y+cu+1.0*k,p[1]+s.mb[1]*1.3*k],[p[0]+s.mb[0]*1.5*k,y+cu+2.0*k,p[1]+s.mb[1]*1.5*k]],[.2*k,.16*k,.03*k],6)}}
  for(const s of[1,-1]){b.push(0,0,0,s>0?0:PI);D.push(0,0,0,s>0?0:PI);const R=[],V=[];let v=0;for(let i=0;i<=NE;i++){const e=lerp(q,h*.9995,i/NE);if(i)v+=Math.hypot((h-q)/NE,Y(e)-Y(e-(h-q)/NE));V.push(v);R.push(Array.from({length:NX+1},(_,j)=>{const u=j/NX*2-1;return[u*g,y+Y(e)+L(u,e),h-e]}))}b.c(P.tile,.42).t(18,tw).grid(R,(k,i,p)=>[p[0],-V[k]]);
    if(!q){const f=(u,e,dy)=>[u*g,y+Y(e)+L(u,e)+dy,h-e];for(let j=0;j<NX;j++){const u0=j/NX*2-1,u1=(j+1)/NX*2-1;b.c(P.tile,.42).t(18,tw).quad(f(u0,.03,-th*.7),f(u1,.03,-th*.7),f(u1,0,.02),f(u0,0,.02),u0*g);b.c(P.trim,.5).t(0).quad(f(u0,.2*k,-th*1.9),f(u1,.2*k,-th*1.9),f(u1,.14*k,-th*.7),f(u0,.14*k,-th*.7));b.c(P.sof,.8).quad(f(u0,ov,-th*2),f(u1,ov,-th*2),f(u1,.2*k,-th*1.7),f(u0,.2*k,-th*1.7))}const nr=Math.round(2*g/(.62*k));D.c(P.raf,.6).t(0);for(let i=0;i<nr;i++){const u=(i+.5)/nr*2-1;D.bar([f(u,.26*k,-th*2.2),f(u,ov*.95,-th*2.4)],.17*k,.17*k)}}
    b.pop();D.pop()}
  // 山牆與垂脊
  for(const s of[1,-1]){const e0=q?q*.96:.15*k,N=8;if(gab){const zz=q?h-q:h-ov*.8,X=s*(q?g-.25*k:g-.45*k),n=10;b.c(q?P.cell:P.wall,.75).t(q?6:4,1.1);const yb=q?y+Y(q)-.2:base;for(let i=0;i<n;i++){const a=lerp(-zz,zz,i/n),c=lerp(-zz,zz,(i+1)/n),t=v=>y+Y(h-Math.abs(v))+L(1,h-Math.abs(v))-.1*k,A=[[X,yb,a],[X,yb,c],[X,t(c),c],[X,t(a),a]];if(s>0)A.reverse();b.quad(...A)}}
    for(const m of[1,-1]){const Lr=[],Lt=[];for(let i=0;i<=N;i++){const e=lerp(e0,h,i/N);Lr.push([s*(g-.12*k),y+Y(e)+L(1,e)-.02,m*(h-e)]);Lt.push([s*(g+.04*k),y+Y(e)+L(1,e)-.5*k,m*(h-e)])}b.c(P.ridge,.45).t(0).bar(Lr,.46*k,.5*k);b.c(P.trim,.5).bar(Lt,.16*k,.55*k);const a=Lr[0],c=Lr[1],dz=m;D.c('#5f7a6e',.5).t(0).bar(Lr.map(p=>[p[0],p[1]+.5*k,p[2]]),.3*k,.1*k);ktJian(D,a[0],a[1]+.55*k,a[2]-dz*.5*k,k*.95,s*3+m+sd);ktJian(D,c[0],c[1]+.5*k,c[2],k*.6,s*5+m+sd);b.c(P.ridge,.45).tube([[a[0],a[1]+.2*k,a[2]],[a[0]+s*.12*k,a[1]+.35*k,a[2]+dz*.55*k],[a[0]+s*.2*k,a[1]+1.0*k,a[2]+dz*.95*k],[a[0]+s*.22*k,a[1]+1.55*k,a[2]+dz*.95*k]],[.22*k,.19*k,.1*k,.02*k],6)}}
  // 正脊：脊座、剪黏花帶、壓頂、燕尾
  {const n=16,A=[];for(let i=0;i<=n;i++){const u=i/n*2-1;A.push([u*g,y+H+L(u,h)-.12*k,0])}b.c(P.ridge,.45).t(0).bar(A,.62*k,.42*k);b.c(P.trim,.5).bar(A.map(p=>[p[0],p[1]+.42*k,0]),.4*k,.72*k);const up=A.map(p=>[p[0],p[1]+1.1*k,0]);b.c(P.ridge,.45).bar(up,.62*k,.26*k);
    const r=KTA.cut,rep=3.0*k;for(const s of[1,-1])for(let i=0;i<n;i++){const a=A[i],c=A[i+1],z=s*.215*k,U=t=>r[0]+(r[2]-r[0])*t,m=Math.max(1,Math.round((c[0]-a[0])/rep));for(let j=0;j<m;j++){const p=t=>[lerp(a[0],c[0],t),lerp(a[1],c[1],t)],p0=p(j/m),p1=p((j+1)/m),Q=[[p0[0],p0[1]+.43*k,z],[p1[0],p1[1]+.43*k,z],[p1[0],p1[1]+1.1*k,z],[p0[0],p0[1]+1.1*k,z]];if(s<0)Q.reverse();b.c('#ffffff',.5).t(19,1).q4(Q,s>0?[[U(0),r[1]],[U(1),r[1]],[U(1),r[3]],[U(0),r[3]]]:[[U(0),r[3]],[U(1),r[3]],[U(1),r[1]],[U(0),r[1]]])}}
    for(const s of[1,-1]){const e=s>0?up[n]:up[0];for(const zz of[-1,1]){const T0=[],rr=[];for(let i=0;i<=7;i++){const t=i/7;T0.push([e[0]+s*(tl*t-.5*k*(1-t)),e[1]+.1*k+tl*(.28*t+1.0*Math.pow(t,1.9)),zz*(.09+.22*t)*k]);rr.push(lerp(.24,.035,Math.pow(t,.8))*k)}b.c(P.ridge,.45).t(0).tube(T0,rr,6)}ktJian(D,e[0]-s*.9*k,e[1]+.3*k,0,k*.8,sd+s*2);if(dragon)ktDragon(D,s*g*.60,y+H+L(.6,h)+1.15*k,0,s>0?0:PI,k*(o.dk||.95),s*sd>0?'#4a7f76':'#8a6a3c')}
    if(P.fig)for(let i=0;i<9;i++){const u=(i-4)/4.6,j=Math.abs(i-4);if(j>.5)ktJian(D,u*g,y+H+L(u,h)+1.35*k,0,k*(.62+.25*hash2(i,sd)),sd*7+i)}
    if(mid==='pearl'){const Y0=y+H+1.2*k;D.c('#a8452c',.4).lathe(0,Y0,0,[[.24*k,0],[.1*k,.2*k],[.28*k,.42*k],[.34*k,.68*k],[.22*k,.92*k],[0,1.0*k]],12,{smooth:1});D.c('#d0a032',.4);for(const s of[-1,1])D.tube([[s*.4*k,Y0+.5*k,0],[s*.8*k,Y0+.9*k,0],[s*.6*k,Y0+1.6*k,0]],[.1*k,.08*k,.01*k],5)}
    if(mid==='tower'){const Y0=y+H+1.1*k;D.t(0);for(let i=0;i<6;i++){const r=(.62-.075*i)*k;D.c(i%2?'#b8883a':'#8c3a2a',.5).lathe(0,Y0+i*.55*k,0,[[r*.62,0],[r*.62,.36*k],[r*1.15,.36*k],[r*.7,.55*k]],8)}D.c('#c9a04a',.35).lathe(0,Y0+3.3*k,0,[[.14*k,0],[.05*k,.4*k],[0,1.2*k]],8)}}
  b.pop();D.pop();return b}
// 石柱：下段花崗石、上段紅；dr 為蟠龍柱
function ktTaiCol(b,D,x,z,y0,y1,r=.36,dr=0,P=KTP.tai){const h=y1-y0;b.c(P.stone,.75).t(0).lathe(x,y0,z,[[r*1.7,0],[r*1.7,.18],[r*1.35,.3],[r*1.55,.55],[r*1.05,.75]],10);b.c(dr?'#5b5f5c':P.stone,.7).lathe(x,y0+.7,z,[[r,0],[r,h*.6-.7]],12);b.c(P.col,.4).lathe(x,y0+h*.6,z,[[r*1.02,0],[r,h*.4]],12);if(dr){const L=[],R=[];for(let i=0;i<=26;i++){const t=i/26,a=t*TAU*2.3+x;L.push([x+Math.sin(a)*r*1.18,y0+.85+t*(h*.56-.6),z+Math.cos(a)*r*1.18]);R.push(r*(.2+.34*Math.sin(Math.min(1,t*1.15)*2.7)))}D.c('#4a504e',.6).t(0).tube(L,R,6);for(let i=0;i<9;i++){const a=i*2.4+x,yy=y0+1+i/9*(h*.52);D.c('#5f6664',.65).lathe(x+Math.sin(a)*r*.98,yy,z+Math.cos(a)*r*.98,[[0,-r*.4],[r*.42,0],[0,r*.45]],5)}}}
// 廟門牆面（朝 +z）：n 開間，door 列出開門的間；style stone｜wood
function ktTaiFace(b,D,o){const{cx=0,z,w,y0,h,n=5,door=[],style='stone',P=KTP.tai}=o,s=w/n,hd=h*.70;b.push(cx,y0,z);D.push(cx,y0,z);
  for(let i=0;i<n;i++){const x=(i+.5-n/2)*s,W=s*.9;if(door.includes(i)){b.c(style==='wood'?'#7a4a22':'#6f6e68',.7).t(0).box(x,0,.05,W,hd+.3,.3);b.c(P.door||'#8f1c14',.45).box(x,.15,.13,W*.74,hd-.1,.24);b.c('#7a0f0a',.6).box(x,.15,.26,.05,hd-.1,.02);if(P.stud!==0)D.c('#b8923c',.35).t(0);for(let a=0;a<(P.stud===0?0:6);a++)for(let c=0;c<7;c++){const px=x+((a+.5)/6-.5)*W*.68,py=.45+(c+.5)/7*(hd-.7);D.lathe(px,py,.27,[[.07,-.07],[.09,0],[0,.08]],5)}}
    else if(style==='wood'){b.c('#8a5626',.6).t(0).box(x,0,.05,W,hd+.3,.3);b.c('#a8682c',.5).t(10,Math.max(.5,W/3)).box(x,.1,.12,W*.92,hd,.24)}
    else{b.c('#8d8b84',.75).t(17,.6).box(x,0,.0,W,hd+.3,.3);b.c('#77756e',.75).t(0).box(x,.9,.1,W*.72,.12,.26).box(x,hd*.86,.1,W*.72,.12,.26);b.pic('rail',[[x-W*.36,1.0,.2],[x+W*.36,1.0,.2],[x+W*.36,hd*.86,.2],[x-W*.36,hd*.86,.2]],1.2,'#8f8d85')}
    b.c('#6f6e68',.7).t(0).box((i-n/2)*s,0,.12,s*.12,hd+.3,.34);
    b.pic('rail',[[x-s/2,hd+.35,.24],[x+s/2,hd+.35,.24],[x+s/2,h*.93,.24],[x-s/2,h*.93,.24]],1.1,'#b98a3c')}
  b.c('#6f6e68',.7).t(0).box(w/2,0,.12,s*.12,hd+.3,.34);b.c(P.cell,.6).box(0,hd+.28,.02,w,h-hd,.3);b.c(P.beam,.5).box(0,h*.93,.12,w,h*.07+.1,.34);b.pop();D.pop();return b}
// 一座殿：台基、牆身、前廊柱、額枋、斗栱、屋頂。w×d 為牆柱外緣；H 屋頂坡高；porch 前廊深；back 後面是否也有廊
function ktTaiHall(b,D,o){const{cx=0,cz=0,w,d,y0=.8,hc=5,H=4,n=5,door=[],style,k=.8,porch=2.2,back=1,dr=[],q=0,ovx=q?1.9*k:.7*k,ov=2.1*k,P=KTP.tai,roof={},text,tw=4,lan=1,base=1}=o,y1=y0+hc,kh=1.5*k,ye=y1+.75*k+kh;b.push(cx,0,cz);D.push(cx,0,cz);
  if(base){b.c(P.base,.75).t(17,.5).prism(b.rect(0,0,w+.6,d+1),0,y0);b.c('#a19f97',.75).t(2,.9).cap(b.rect(0,0,w+.5,d+.9),y0+.02)}
  const di=d-porch*(back?2:1),zc=back?0:-porch/2;b.c(P.wall,.8).t(4).prism(b.rect(0,zc,w-.3,di),y0,ye);ktTaiFace(b,D,{z:zc+di/2,w:w-.4,y0,h:hc,n,door,style,P});if(back){b.push(0,0,0,PI);D.push(0,0,0,PI);ktTaiFace(b,D,{z:di/2,w:w-.4,y0,h:hc,n,door:[n>>1],style:'wood',P});b.pop();D.pop()}
  for(const f of back?[1,-1]:[1]){const z=f*(d/2-.45);for(let i=0;i<=n;i++)ktTaiCol(b,D,lerp(-w/2+.45,w/2-.45,i/n),z,y0,y1,.40*k,f>0&&dr.includes(i),P);b.c(P.beam,.5).t(6,.55*k).box(0,y1-.55*k,z,w-.4,.95*k,.42*k);b.pic('rail',f>0?[[-w/2+.6,y1-1.05*k,z+.02],[w/2-.6,y1-1.05*k,z+.02],[w/2-.6,y1-.55*k,z+.02],[-w/2+.6,y1-.55*k,z+.02]]:[[w/2-.6,y1-1.05*k,z-.02],[-w/2+.6,y1-1.05*k,z-.02],[-w/2+.6,y1-.55*k,z-.02],[w/2-.6,y1-.55*k,z-.02]],1,'#b0803a');
    {const S=ktSides(b.rect(0,0,w+ov*2,d+ov*2)),Z=[S.find(s=>Math.sign(s.n[1])===f&&Math.abs(s.n[1])>.5)];Z.in=S.in;ktKou(D,Z,y1+.4*k,ov,kh+.35*k,n*2+1,P)}
    if(lan&&f>0)for(let i=0;i<n;i++){const x=(i+.5-n/2)*(w-.9)/n;D.c('#d8321c').t(7,.9).lathe(x,y1-1.35*k,z+.5*k,[[.1*k,0],[.34*k,.14*k],[.42*k,.38*k],[.34*k,.62*k],[.1*k,.78*k]],10,{smooth:1});D.c('#caa040',.4).t(0).cyl(x,y1-.6*k,z+.5*k,.03,.03,.5*k,4)}}
  if(text){const z=zc+di/2+.42;b.c('#1a1512',.5).t(0).box(0,y1-1.75*k,z-.1,tw+.5,tw*.26+.3,.2);b.text(text,0,y1-1.6*k+tw*.13,z+.04,tw)}
  ktTai(b,D,{w:w+ovx*2,d:d+ov*2,y:ye,H,k,q,ov,P,base:y0,...roof});b.wall(b.rect(0,0,w,d),0,ye);b.pop();D.pop();return ye}
// 山門：柱心 C，屋頂 R=[[x,w,y,H]…]
function ktTaiGate(x,z,ry,o){const{C,R,d=2.6,k=.6,text,tw=3,P=KTP.tai,r=.42}=o,b=new KB(x,z,ry,o.y||0),D=new KB(x,z,ry,o.y||0);for(const p of C){const h=Math.max(...R.filter(q=>Math.abs(p-q[0])<=q[1]/2).map(q=>q[2]));b.c('#a5a297',.7).t(17,.6).box(p,0,0,r*2,h-.5,r*2);b.c('#8f8d86',.7).t(0).box(p,0,0,r*2.8,.7,r*3.4);b.wall(b.rect(p,0,r*2,r*2),0,h)}
  R.forEach(([cx,w,y,H,q=0,lo=0],i)=>{b.c(P.beam,.5).t(6,.4).box(cx,y-1.5*k,0,w-.9*k,1.1*k,.6);b.pic('rail',[[cx-w/2+.5*k,y-1.5*k,.32],[cx+w/2-.5*k,y-1.5*k,.32],[cx+w/2-.5*k,y-.45*k,.32],[cx-w/2+.5*k,y-.45*k,.32]],1,'#b98a3c');b.pic('rail',[[cx+w/2-.5*k,y-1.5*k,-.32],[cx-w/2+.5*k,y-1.5*k,-.32],[cx-w/2+.5*k,y-.45*k,-.32],[cx+w/2-.5*k,y-.45*k,-.32]],1,'#b98a3c');const S=ktSides(b.rect(cx,0,w+.6*k,d+.4)),Z=[S.find(s=>s.n[1]>.5)],Y=[S.find(s=>s.n[1]<-.5)];Z.in=Y.in=S.in;for(const s of[Z,Y])ktKou(D,s,y-.45*k,1.1*k,1.0*k,Math.max(3,Math.round(w/1.2)),P);ktTai(b,D,{cx,w:w+1.0*k,d:d+1.4*k,y:y+.35*k,H,k,ov:1.1*k,q,P,base:y-.5*k,sd:i+1,mid:cx===0?'pearl':0,dk:.8})});
  if(text){const y=o.ty;for(const s of[1,-1]){b.c('#1a1512',.5).t(0).box(0,y-tw*.15,s*.36,tw+.3,tw*.3,.12);b.text(text,0,y,s*.45,tw,s>0?0:PI)}}b.done();D.done(700);return b}
// 拱門城座：w×d×h，拱半徑 r、起拱 ys，可穿透；tp 為頂部內收
function ktTunnel(b,o){const{w,d,h,r,ys,col,pr=.55,ring='#8d8a80',tp=0}=o,N=18;for(const s of[1,-1]){b.push(0,0,0,s>0?0:PI);ktArch(b,-w/2,w/2,0,h,0,r,ys,y=>d/2-tp*y/h,{col,pr,n:N});const L=[];for(let i=0;i<=N;i++){const a=PI-i/N*PI;L.push([Math.cos(a),Math.sin(a)])}b.c(ring,.8).t(0);const zz=d/2-tp*ys/h+.05;for(let i=0;i<N;i++){const p=L[i],q=L[i+1],f=(v,e)=>[v[0]*e,ys+v[1]*e,zz];b.quad(f(p,r),f(q,r),f(q,r+.42),f(p,r+.42))}b.pop();
    const X=s*w/2,A=[[X,0,d/2],[X,0,-d/2],[X,h,-d/2+tp],[X,h,d/2-tp]];b.c(col,.8).t(17,pr);s>0?b.quad(...A):b.quad(A[1],A[0],A[3],A[2]);b.wall(b.rect(s*(w/2+r)/2,0,w/2-r,d),0,h)}
  b.c(col,.85).t(17,pr);const z=d/2;for(const s of[1,-1]){const A=[[s*r,0,-z],[s*r,0,z],[s*r,ys,z],[s*r,ys,-z]];s<0?b.quad(A[1],A[0],A[3],A[2]):b.quad(...A)}for(let i=0;i<N;i++){const a=PI-i/N*PI,c=PI-(i+1)/N*PI,p=[Math.cos(a)*r,ys+Math.sin(a)*r],q=[Math.cos(c)*r,ys+Math.sin(c)*r];b.quad([p[0],p[1],z],[p[0],p[1],-z],[q[0],q[1],-z],[q[0],q[1],z])}return b}
// 盆景式修剪樹：樹幹加數團葉球
function ktPom(G,b,x,z,h,y=0){const s=hash2(x,z);b.c('#5a4632',.85).t(0).tube([[x,y,z],[x+.25*s,y+h*.4,z+.1],[x-.15,y+h*.8,z]],[.14,.11,.06],6);for(const[a,c,e,r]of[[0,1,0,.62],[.75,.66,.2,.44],[-.7,.55,-.2,.46],[.15,.42,.6,.36]]){G.push(0,y+h*c-.35,0);ktBush(G,x+a*h*.36,z+e*h*.36,[[0,0],[.06,r*h*.32],[.3,r*h*.40],[.55,r*h*.30],[.7,0]],1,'#dbe8c8');G.pop()}}
// 獅子（銅、石皆可）：蹲坐、前足踏球，捲鬃與頸鈴；s 決定左右哪隻腳踏球。原點在座面，高約 4.9 m
function ktLion(b,x,y,z,ry,o={}){const{k=1,col='#5f594f',dk='#3b372f',s=1}=o,C=(r=.75)=>b.c(col,r).t(0);b.push(x,y,z,ry,k);C();
  b.loft(0,0,-.75,[[0,1.15,1.25,2.3],[.7,1.3,1.35,2.2],[1.5,1.1,1.1,2.1,0,.3],[2.4,.95,.85,2,0,.75],[3.1,.6,.6,2,0,.95]],16);
  b.loft(0,1.1,.75,[[0,.55,.35,2],[.7,.85,.62,2],[1.4,.8,.62,2,0,-.05],[1.9,.5,.5,2,0,-.1]],14);
  for(const e of[-1,1]){b.loft(e*.98,0,-.75,[[0,.42,1.0,2.2,0,.15],[.55,.55,.95,2],[1.15,.42,.65,2,0,-.1],[1.5,0,0,2,0,-.1]],12);const up=e===s?.62:0;b.tube([[e*.62,2.2,.75],[e*.74,1.35,1.15],[e*.72,.45+up,1.35+up*.35]],[.42,.34,.30],10);b.lathe(e*.72,up-.02,1.52+up*.35,[[.40,0],[.46,.16],[.38,.38],[0,.5]],10);for(let i=-1;i<=1;i++)b.lathe(e*.72+i*.24,up,1.86+up*.35,[[.14,0],[.16,.1],[0,.26]],6);b.lathe(e*1.0,0,.55,[[.32,0],[.36,.14],[0,.36]],8)}
  C(.55);b.lathe(s*.72,0,1.75,[[0,0],[.3,.06],[.42,.28],[.42,.4],[.3,.62],[0,.7]],12,{smooth:1});C();
  b.loft(0,2.75,.62,[[0,.62,.6,2],[.35,1.0,.92,2.1,0,.08],[.9,1.08,.98,2.1,0,.1],[1.5,.92,.84,2.1,0,.05],[1.95,.5,.5,2],[2.12,0,0,2]],16);
  b.loft(0,3.0,1.55,[[0,.42,.28,2.3],[.16,.56,.42,2.4],[.26,.5,.36,2.4]],10);b.loft(0,3.5,1.5,[[0,.58,.44,2.4],[.24,.62,.48,2.4],[.46,.42,.36,2.2],[.56,0,0,2]],10);b.c(dk,.9).box(0,3.24,1.62,.9,.28,.5);C();b.lathe(0,3.82,1.86,[[.22,0],[.24,.12],[0,.24]],8);
  for(const e of[-1,1]){b.lathe(e*.42,4.02,1.42,[[.2,0],[.24,.14],[0,.34]],8);b.c(dk,.4).lathe(e*.42,4.05,1.6,[[.09,0],[.1,.08],[0,.18]],6);C();b.tube([[e*.2,4.3,1.38],[e*.5,4.42,1.3],[e*.78,4.3,1.05]],[.1,.13,.03],5);b.tube([[e*.86,4.1,.75],[e*1.12,4.38,.68],[e*1.05,4.62,.6]],[.2,.16,.03],6)}
  for(let j=0;j<5;j++){const yy=2.75+j*.42,r=[.98,1.14,1.14,1.0,.7][j],n=[11,13,13,11,8][j];for(let i=0;i<n;i++){const a=lerp(.95,TAU-.95,(i+(j%2)*.5)/(n-.5));b.lathe(Math.sin(a)*r,yy,.62+Math.cos(a)*r*.9,[[0,-.05],[.2,.04],[.25,.18],[.16,.34],[0,.4]],7)}}
  b.tube([[0,.5,-1.95],[0,1.3,-2.25],[0,2.3,-2.05],[0,2.9,-1.75]],[.2,.34,.4,.04],8);b.c('#8f7436',.45).lathe(0,2.35,1.42,[[0,0],[.2,.05],[.22,.24],[.1,.36],[0,.38]],10);b.pop();return b}
// ── 現代樓房。多邊形順序同 prism：正面左→右→後
function ktOff(P,e){const n=P.length,S=ktSides(P).map(s=>({a:[s.a[0]+s.n[0]*e,s.a[1]+s.n[1]*e],d:s.d}));return P.map((_,i)=>{const p=S[(i+n-1)%n],q=S[i],k=p.d[0]*q.d[1]-p.d[1]*q.d[0];if(Math.abs(k)<1e-3)return q.a;const t=((q.a[0]-p.a[0])*q.d[1]-(q.a[1]-p.a[1])*q.d[0])/k;return[p.a[0]+p.d[0]*t,p.a[1]+p.d[1]*t]})}
// 逐層：玻璃（或淺色石材）為底，每層外凸一圈樓板帶；f＝帶高比例，e＝外凸
function ktFloors(b,P,y0,y1,fh,o={}){const{col='#9a8f86',gl='#26323a',f=.45,e=.2,r=.65,gt=1,gp=1.5,gr=.14,t=2,tp=1.4}=o,n=Math.max(1,Math.round((y1-y0)/fh)),h=(y1-y0)/n,Q=ktOff(P,e);b.c(gl,gr).t(gt,gp).prism(P,y0,y1,{cap:0});b.c(col,r).t(t,tp);for(let i=0;i<n;i++){b.prism(Q,y0+i*h,y0+(i+f)*h,{bot:i?1:0})}b.prism(Q,y1-h*.12,y1,{bot:1});return b}
function ktPiers(b,P,y0,y1,sp,w,d,o={}){for(const s of ktSides(P)){const n=Math.max(1,Math.round(s.l/sp)),ry=-Math.atan2(s.d[1],s.d[0]);for(let i=o.in?1:0;i<n;i++){const t=(i+(o.mid?.5:0))/n*s.l;b.box(s.a[0]+s.d[0]*t,y0,s.a[1]+s.d[1]*t,w,y1-y0,d,ry)}}return b}
// 圖集招牌：中心 (x,y,z)、寬 w、高 h，附背板
function ktSign(b,k,x,y,z,w,h,ry=0,o={}){b.push(x,y,z,ry);b.c(o.bg||'#2a2826',.6).t(0).box(0,-h/2-.12,-.12,w+.24,h+.24,.2);b.pic(k,[[-w/2,-h/2,0],[w/2,-h/2,0],[w/2,h/2,0],[-w/2,h/2,0]],.4);b.pop();return b}
function ktPave(b,P,y,col,pr=1.6,t=2){const A=T.ShapeUtils.area(P.map(p=>new T.Vector2(p[0],-p[1])));b.c(col,.85).t(t,pr).cap(A<0?[...P].reverse():P,y);return b}
// 拱頂連廊：折線 P，粉色金屬拱頂、白拱肋、成對立柱
function ktWalk(b,D,P,o={}){const{w=5,h=3.5,col='#b58a80',sp=6,post='#8c7468'}=o,N=8,R=w/2;for(let i=0;i<P.length-1;i++){const a=P[i],c=P[i+1],dx=c[0]-a[0],dz=c[1]-a[1],l=Math.hypot(dx,dz),m=Math.max(1,Math.round(l/sp));b.push(a[0],0,a[1],-Math.atan2(dz,dx));D.push(a[0],0,a[1],-Math.atan2(dz,dx));const A=k=>{const t=k/N*PI;return[h+.35+Math.sin(t)*R*.42,Math.cos(t)*(R+.5)]};
  for(let k=0;k<N;k++){const p=A(k),q=A(k+1);b.c(col,.5).t(8,.8).quad([0,p[0],p[1]],[l,p[0],p[1]],[l,q[0],q[1]],[0,q[0],q[1]]);b.c('#d8cfc6',.7).t(0).quad([l,p[0]-.1,p[1]],[0,p[0]-.1,p[1]],[0,q[0]-.1,q[1]],[l,q[0]-.1,q[1]])}
  for(const s of[-1,1])b.c('#d5cdc4',.6).t(0).box(l/2,h,s*R,l,.4,.35);for(let j=0;j<=m;j++){const x=lerp(.4,l-.4,j/m);for(const s of[-1,1]){b.c(post,.7).t(2,.8).box(x,0,s*R,.55,h,.55);b.wall([[x-.3,s*R+.3],[x+.3,s*R+.3],[x+.3,s*R-.3],[x-.3,s*R-.3]],0,h)}for(let k=0;k<N;k++){const p=A(k),q=A(k+1);D.c('#d5cdc4',.6).t(0).bar([[x,p[0]+.02,p[1]],[x,q[0]+.02,q[1]]],.3,.14)}}b.pop();D.pop()}return b}
// 舊函式一次蓋多棟時，跳過座標落在 P（[x,z]，容許 r 公尺）的那幾棟
function ktSkip(f,P,r=4){const L=LB;LB=class extends L{static get X(){return L.X}static set X(v){L.X=v}constructor(x,z,ry,y){super(x,z,ry,y);this.no_||=P.some(p=>Math.hypot(p[0]-x,p[1]-z)<r)}done(...a){return this.no_?this:super.done(...a)}wall(...a){return this.no_?this:super.wall(...a)}zone(...a){return this.no_?this:super.zone(...a)}text(...a){return this.no_?this:super.text(...a)}};try{f()}finally{LB=L}}
// 替某條路加中央分隔島：n 路名、w 島寬、z0–z1 為島的世界 z 範圍（只支援近南北向的直線路段）；路網建立前執行
const KTM=[],ktMedian=(n,w,x0,x1,z0,z1)=>KTM.push({n,w,x0,x1,z0,z1});
// 拿掉某條路（世界座標範圍內）不存在的分隔島
const KTN=[],ktNoMedian=(n,x0,x1,z0,z1)=>KTN.push({n,x0,x1,z0,z1});
{const f=NAV.init;NAV.init=function(){for(const q of KTN){const I=(x,z)=>x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1;for(const e of M.edges)if(e&&M.names[e[3]]===q.n&&e[9]&&I(e[7][0]/10,e[7][1]/10)&&I(e[7].at(-3)/10,e[7].at(-2)/10))e[9]=0;M.med=M.med.filter(g=>!g[1].every(o=>{for(let i=0;i<o.length;i+=2)if(!I(o[i]/10,o[i+1]/10))return false;return true}))}for(const q of KTM)for(const e of M.edges){if(!e||M.names[e[3]]!==q.n)continue;const p=e[7];if(!(p[0]/10>q.x0&&p[0]/10<q.x1&&Math.min(p[1],p.at(-2))/10<q.z0&&Math.max(p[1],p.at(-2))/10>q.z1))continue;e[9]=q.w*10;const X=z=>lerp(p[0],p.at(-3),(z*10-p[1])/(p.at(-2)-p[1])),h=q.w*5,a=q.z0,c=q.z1;M.med.push(['C',[[X(a)-h,a*10,X(a)+h,a*10,X(c)+h,c*10,X(c)-h,c*10].map(Math.round)]])}return f.call(this)}}

// ── 街區小品
function ktWin(b,x,y,z,w,h,o={}){const{arch=1,fr='#d9d1c2',gl='#1b2225',mu='#38322c',s=.24,d=.16,sill=1,nx=2,key=1}=o,r=w/2,N=8;b.push(x,y,z);const A=(q,e=0)=>arch?Array.from({length:N+1},(_,i)=>[Math.cos(i/N*PI)*q,h+Math.sin(i/N*PI)*q]):[[q,h+e],[-q,h+e]];
  b.c(gl,.14).t(0);{const P=[[-r,0],[r,0],...A(r)],V=P.map(p=>b.v([p[0],p[1],.03],[0,0,1],p[0],p[1]));for(let i=1;i<P.length-1;i++)b.g.ix.push(V[0],V[i],V[i+1])}
  b.c(mu,.6);for(let i=1;i<nx;i++)b.box(-r+i*w/nx,0,.05,.07,h+(arch?r*.9:0),.05);for(let k=1;k<=Math.max(1,Math.round(h/1.1));k++)b.box(0,k*h/Math.max(1,Math.round(h/1.1))-.03,.05,w,.06,.05);
  b.c(fr,.7);if(s){for(const e of[-1,1])b.box(e*(r+s/2),0,d/2,s,h,d);if(arch){const I=A(r),O=A(r+s);for(let i=0;i<N;i++)b.quad([I[i][0],I[i][1],d],[O[i][0],O[i][1],d],[O[i+1][0],O[i+1][1],d],[I[i+1][0],I[i+1][1],d]);for(let i=0;i<N;i++)b.quad([O[i][0],O[i][1],d],[O[i][0],O[i][1],0],[O[i+1][0],O[i+1][1],0],[O[i+1][0],O[i+1][1],d]);if(key)b.box(0,h+r-.05,d*.7,.34,s+.25,d*1.4)}else b.box(0,h,d/2,w+s*2.6,s*1.3,d*1.3);if(sill)b.box(0,-.24,d*.8,w+s*2.8,.24,d*1.7)}b.pop();return b}
// 連續拱廊：x0–x1 分 n 間、立面在 z、柱深 dp；欄杆 ba、柱身白帶 st
function ktArcade(b,D,x0,x1,n,y0,y1,z,o={}){const{r,ys,dp=1.6,col='#8c4233',tr='#d9d1c2',ba=.95,st=1,pr=.5}=o,s=(x1-x0)/n;for(let i=0;i<n;i++){const a=x0+i*s,c=a+s/2,q=r??s*.36;ktArch(b,a,a+s,y0,y1,c,q,ys,()=>z,{n:10,col,pr});b.c(tr,.7).t(0);b.push(c,0,z);const N=10;for(let k=0;k<N;k++){const f=(t,u)=>[Math.cos(t)*u,ys+Math.sin(t)*u,.09],p=k/N*PI,g=(k+1)/N*PI;b.quad(f(p,q),f(p,q+.3),f(g,q+.3),f(g,q));b.quad(...[[p,0],[g,0],[g,-dp],[p,-dp]].map(([t,e])=>[Math.cos(t)*q,ys+Math.sin(t)*q,e]).reverse())}b.box(0,ys+q-.05,.1,.4,.5,.3);b.pop();
   if(ba){D.c(tr,.7).t(0).box(c,y0+ba-.12,z-.35,q*2,.16,.3).box(c,y0,z-.35,q*2,.14,.3);const m=Math.round(q*2/.42);for(let k=0;k<m;k++)D.box(c-q+(k+.5)*q*2/m,y0+.14,z-.35,.15,ba-.26,.15)}}
  for(let i=0;i<=n;i++){const X=x0+i*s,w=s-2*(r??s*.36);b.c(col,.8).t(17,pr).box(X,y0,z-dp/2-.02,w,ys-y0+.2,dp);if(st){b.c(tr,.7).t(0);for(let y=y0+.7;y<ys;y+=1.3)b.box(X,y,z-dp/2+.04,w+.08,.34,dp)}}return b}
// 捷運出口：米白圓角頂棚、玻璃側牆＋鋁框分割、階梯與電扶梯入口、站口識別燈條；開口朝 +z
function ktExit(b,x,z,ry,k,o={}){const{w=6.4,d=9}=o;b.push(x,0,z,ry);
  // 石材基座低牆與頂緣壓石
  b.c('#c9c3b2',.6).t(2,1).box(-w/2+.2,0,0,.4,1.1,d).box(w/2-.2,0,0,.4,1.1,d).box(0,0,-d/2+.2,w,1.1,.4);
  b.c('#b0aa9a',.55).t(0).box(-w/2+.2,1.1,0,.46,.08,d+.06).box(w/2-.2,1.1,0,.46,.08,d+.06).box(0,1.1,-d/2+.2,w+.06,.08,.46);
  // 三面玻璃幕牆＋銀灰不鏽鋼窗框立柱與橫檔
  b.c('#729498',.1).t(1,1.6);for(const s of[-1,1])b.box(s*(w/2-.2),1.16,0,.11,2.06,d-.3);b.box(0,1.16,-d/2+.2,w-.3,2.06,.11);
  b.c('#444b50',.35).t(8);for(const s of[-1,1]){for(let i=0;i<=4;i++)b.box(s*(w/2-.2),1.16,-d/2+.25+i*(d-.5)/4,.16,2.08,.14);b.box(s*(w/2-.2),2.2,0,.15,.08,d-.35)}
  for(const qx of[-w/4,0,w/4])b.box(qx,1.16,-d/2+.2,.14,2.08,.16);b.box(0,2.2,-d/2+.2,w-.35,.08,.15);
  // 米白圓角流線大頂棚＋雙道暖白嵌燈
  b.c('#ded6bf',.48).t(0);b.loft(0,3.2,0,[[0,w/2+.5,d/2+.7,5],[.25,w/2+.8,d/2+1,5],[.9,w/2+.8,d/2+1,5],[1.15,w/2+.4,d/2+.6,5]],28);b.cap(b.rect(0,0,w+1.2,d+1.6),4.32);
  // 內部下沉入口：入口平齊地坪、右側逐級下沉踏階（由淺入深視覺）＋斜降不鏽鋼扶手、左側電扶梯與深邃通道口
  b.c('#101316',.92).t(0).box(0,.02,-.2,w-.9,.05,d-.8).box(0,.05,-d/2+.52,w-1.0,2.5,.16);
  b.c('#a4a096',.72).t(2,.7).box(0,.04,d/2-.35,w-1.0,.08,.75);
  const stC=['#8f8c84','#7c7972','#696660','#56544f','#454340','#363532','#282826'];
  for(let i=0;i<7;i++){
    const zz=d/2-1.0-i*.62;
    b.c(stC[i],.78).t(0).box(w*.21,.05,zz,w*.42,.08-.006*i,.56);
    b.c('#cfd2d4',.45).box(w*.21,.13-.006*i,zz+.26,w*.42,.015,.04);
  }
  b.c('#cfd4d6',.3).t(8).tube([[0,1.02,d/2-.3],[0,.58,-d/2+1.2]],.045,6).tube([[w*.41,1.02,d/2-.3],[w*.41,.58,-d/2+1.2]],.045,6);
  for(const zz of[d/2-.5,1.2,-1.2,-d/2+1.4]){b.cyl(0,.06,zz,.035,.035,.78,6);b.cyl(w*.41,.06,zz,.035,.035,.78,6)}
  b.c('#4b5258',.55).t(8).box(-w*.23,.05,.4,w*.38,.06,d*.62);
  for(const ex of[-w*.41,-.05]){b.c('#9aa0a4',.35).t(8).box(ex,.06,.5,.11,.78,d*.62);b.c('#1b1f23',.45).t(0).box(ex,.84,.5,.14,.09,d*.64)}
  // 入口側角捷運藍綠雙色識別小燈柱（保持在原碰撞範圍內）
  b.c('#24292e',.45).t(8).box(w/2-.2,0,d/2-.22,.42,3.2,.42);
  b.c('#1c6b52',.35).t(7,1.1).box(w/2-.2,2.45,d/2-.22,.46,.32,.46);
  b.c('#1f5fae',.35).t(7,1.2).box(w/2-.2,2.08,d/2-.22,.46,.32,.46);
  // 內頂雙道暖白格柵條燈
  b.c('#fff2d2').t(7,1.1);for(const lx of[-w*.22,w*.22])b.box(lx,3.12,0,.36,.08,d-1.8);
  if(k){ktAd(b,k,0,3.72,d/2+1.03,w*.98,w*.98*.155,0,1.1)}
  b.wall(b.rect(0,0,w,d),0,4.3);b.pop();return b}
// 西門圓盤景觀燈
function ktDisc(D,x,z,h=13,s=1){D.push(x,0,z);D.c('#cfd3d2',.35).t(8).cyl(0,0,0,.16,.1,h,8);for(let i=0;i<6;i++){const y=h*(.52+.09*i),a=i*2.4+s,q=1.1+.35*(i%3),X=Math.sin(a)*q,Z=Math.cos(a)*q;D.c('#cfd3d2',.35).t(8).tube([[0,y-.7,0],[X*.6,y-.35,Z*.6],[X,y,Z]],.05,5);D.c('#e9ebe6',.4).t(0).lathe(X,y,Z,[[0,-.05],[.85,.02],[.88,.1],[.3,.26],[0,.28]],16);D.c('#fff4d8').t(7,.7).lathe(X,y-.07,Z,[[0,0],[.5,.02],[0,.04]],12)}D.wall(D.rect(0,0,.4,.4),0,4);D.pop();return D}
// 修剪成平頂的榕樹
function ktClip(G,b,x,z,o={}){const{r=2.6,h=2.1,t=1.5}=o,s=hash2(x,z)*6;b.c('#6b5a48',.9).t(0);for(let i=0;i<3;i++){const a=s+i*2.1;b.tube([[x+Math.sin(a)*.12,0,z+Math.cos(a)*.12],[x+Math.sin(a+.6)*.35,h*.55,z+Math.cos(a+.6)*.35],[x+Math.sin(a)*r*.45,h+.35,z+Math.cos(a)*r*.45]],[.2,.15,.09],6)}ktBush(G,x,z,[[h,r*.5],[h+t*.12,r*.92],[h+t*.4,r*1.04],[h+t*.75,r*.95],[h+t*.96,r*.6],[h+t,0]],1,'#cfe0bd');return b}
// 彩色看板：另一張圖集，夜間自發光；P 為寬 w、高 h 的面，朝 +z；flat＝平鋪地面
const KTD=(q=>Object.fromEntries(Object.entries(q).map(([k,[x,y,w,h]])=>[k,[x/2048,1-(y+h)/1024,(x+w)/2048,1-y/1024]])))({movie:[0,0,512,340],boba:[512,0,512,340],ktv:[1024,0,512,340],xmd:[1536,0,512,340],party:[0,340,700,110],midtown:[700,340,500,110],fresa:[1200,340,848,110],ex6:[0,450,900,140],ex1:[900,450,900,140],nworld:[1800,450,248,140],honglou:[0,590,400,150],police:[400,590,500,150],rent:[900,590,560,150],shop:[1460,590,588,150],rainbow:[0,740,2048,284]});
let KTAG=null;const ktAdT={value:null};
function ktAd(b,k,x,y,z,w,h,ry=0,em=1,flat=0){KTAG??=new GB({position:3,normal:3,aU:3});const r=KTD[k];b.push(x,y,z,ry);const e=b.M.elements,q=(a,c,d)=>[e[0]*a+e[4]*c+e[8]*d+e[12],e[1]*a+e[5]*c+e[9]*d+e[13],e[2]*a+e[6]*c+e[10]*d+e[14]],P=(flat?[[-w/2,0,h/2],[w/2,0,h/2],[w/2,0,-h/2],[-w/2,0,-h/2]]:[[-w/2,-h/2,0],[w/2,-h/2,0],[w/2,h/2,0],[-w/2,h/2,0]]).map(p=>q(...p)),n=flat?[0,1,0]:[e[8],e[9],e[10]],U=[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]];KTAG.quad(...P.map((p,i)=>KTAG.v({position:p,normal:n,aU:[...U[i],em]})));b.pop();return b}
// 圓柱面看板：半徑 r，角度 a0→a1（0 朝 +z、往 +x 增加）
function ktAdCyl(b,k,x,y,z,r,a0,a1,h,em=1){const N=12,R=KTD[k];KTAG??=new GB({position:3,normal:3,aU:3});const e=b.M.elements,q=(a,c,d)=>[e[0]*a+e[4]*c+e[8]*d+e[12],e[1]*a+e[5]*c+e[9]*d+e[13],e[2]*a+e[6]*c+e[10]*d+e[14]];for(let i=0;i<N;i++){const f=t=>lerp(a0,a1,t),A=f(i/N),B=f((i+1)/N),v=(a,Y,u,w)=>KTAG.v({position:q(x+Math.sin(a)*r,y+Y,z+Math.cos(a)*r),normal:[e[0]*Math.sin(a)+e[8]*Math.cos(a),0,e[2]*Math.sin(a)+e[10]*Math.cos(a)],aU:[lerp(R[0],R[2],u),w?R[3]:R[1],em]});KTAG.quad(v(A,0,i/N,0),v(B,0,(i+1)/N,0),v(B,h,(i+1)/N,1),v(A,h,i/N,1))}return b}
// 西門、街角大樓各呼叫一次：貼圖只在第一次讀取，之後共用（單檔版 asset() 讀完即刪，再讀會失敗，也會把看板蓋回灰色暫用圖）
function ktAdDone(){if(!KTAG)return;if(!ktAdT.value){const px=new T.DataTexture(new Uint8Array([90,90,90,255]),1,1);px.needsUpdate=true;ktAdT.value=px;(async()=>{try{const im=await createImageBitmap(new Blob([await asset('tex/ads.webp')],{type:'image/webp'}),{imageOrientation:'flipY',colorSpaceConversion:'none'}),t=new T.Texture(im);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=GL.aniso;t.generateMipmaps=true;t.needsUpdate=true;ktAdT.value=t}catch(e){console.error('ads',e)}})()}addMesh(KTAG.build(),patch(new T.MeshStandardMaterial({roughness:.45,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),{key:'ktad',nosvf:1,u:{tT:ktAdT},vp:'attribute vec3 aU;varying vec3 vU;',vb:'vU=aU;',fp:'varying vec3 vU;uniform sampler2D tT;',map:'diffuseColor.rgb=texture2D(tT,vU.xy).rgb;',emi:'totalEmissiveRadiance+=diffuseColor.rgb*vU.z*(uNight+.06);'}));KTAG=null}

// ── 場內車道（飯店、園區這類不在路網斷面內的鋪面）：資料在 M.drive，由 tools/drive_kit.py 產生，座標為世界公尺。
//   種類另有 band 變寬路段、isle 分隔島／三角島、byk 黃黑路緣、shut 封閉護欄、cab 號誌控制箱；sig 雙臂號誌、lamp 雙臂路燈、tree 樹由 props.js 畫，nose 島頭標誌由 road.js 畫（青雲路口）
//   鋪面用與道路相同的柏油材質並登記 GND.pave（可行駛）；標線與車格由 road.js 的磨損標線畫；綠籬用原生 Hedges
const drvY=(x,z)=>{for(const p of GND.pave||[])if(p.drv&&x>p.x0&&x<p.x1&&z>p.z0&&z<p.z1&&GND.pip(p.r,x,z))return p.h(x,z);return null};
const drv3=A=>{const o=[];for(let i=0;i+2<A.length;i+=3)o.push([A[i],A[i+1],A[i+2]]);return o};
// 沿中心線取高度
const drvAt=(m,x,z)=>{let b=1e18,y=0;for(let i=1;i<m.length;i++){const a=m[i-1],c=m[i],dx=c[0]-a[0],dz=c[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)),d=(x-a[0]-dx*t)**2+(z-a[1]-dz*t)**2;if(d<b){b=d;y=lerp(a[2],c[2],t)}}return y};
const drvN=(P,i)=>{const a=P[Math.max(0,i-1)],c=P[Math.min(P.length-1,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1;return[-(c[1]-a[1])/l,(c[0]-a[0])/l]};
function ktDrives(){const DV=M.drive;if(!DV?.length)return;const X0=LB.X;LB.X=null;const L={mk:[],on:[],hd:[]};(WD.lots??=[]).push(L);const b=new KB(0,0,0),D=new KB(0,0,0),so=new KB(0,0,0)/* 草坡、植栽土面：綠籬與路燈本來就種在上面 */,g=new GB({position:3,normal:3}),BD=[],SH=[];let gn=0;
  const pave=(R,h)=>{const xs=R.map(p=>p[0]),zs=R.map(p=>p[1]);(GND.pave||=[]).push({drv:1,r:[R.flat()],x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs),h})};
  for(const q of DV){const k=q[0];
    if(k==='flat'){const y=q[1],P=[];for(let i=0;i<q[2].length;i+=2)P.push([q[2][i],q[2][i+1]]);const V=P.map(p=>new T.Vector2(p[0],-p[1])),id=P.map(p=>g.v({position:[p[0],y,p[1]],normal:[0,1,0]}));for(const[a,c,d]of T.ShapeUtils.triangulateShape(V,[])){if(q[3])b.zone([P[a],P[c],P[d]],y+.05,y+4.6);/* q[3]＝1：凹形場地逐三角形登記，不擋到凹處的房屋 */const s=(V[c].x-V[a].x)*(V[d].y-V[a].y)-(V[d].x-V[a].x)*(V[c].y-V[a].y);s>0?g.ix.push(id[a],id[c],id[d]):g.ix.push(id[a],id[d],id[c])}gn++;pave(P,()=>y);
      const S=T.ShapeUtils.area(V)<0?[...P].reverse():P;b.c('#8f8b82',.9).t(17,.8).prism(S,y-1.4,y-.012,{cap:0});if(!q[3])b.zone(P,y+.05,y+4.6)}
    else if(k==='strip'){const w=q[1]/2,P=drv3(q[2]),E=P.map((p,i)=>{const n=drvN(P,i);return[[p[0]-n[0]*w,p[2],p[1]-n[1]*w],[p[0]+n[0]*w,p[2],p[1]+n[1]*w]]});let l=0;
      for(let i=1;i<P.length;i++){const[a0,a1]=E[i-1],[c0,c1]=E[i],dl=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])||1,n=[-(P[i][0]-P[i-1][0])/dl*(P[i][2]-P[i-1][2])/dl,1,-(P[i][1]-P[i-1][1])/dl*(P[i][2]-P[i-1][2])/dl],v=p=>g.v({position:p,normal:n});if(q[3])b.c('#b9b5aa',.78).t(q[3],1.5).quad(a0,a1,c1,c0);/* 石板等鋪面，不畫柏油 */else g.quad(v(a0),v(a1),v(c1),v(c0));
        b.c('#8f8b82',.9).t(17,.8);const dn=p=>[p[0],p[1]-1.4,p[2]],up=p=>[p[0],p[1]-.012,p[2]];b.quad(dn(c0),dn(a0),up(a0),up(c0));b.quad(dn(a1),dn(c1),up(c1),up(a1));
        const A=P[i-1],C=P[i],dx=C[0]-A[0],dz=C[1]-A[1],d2=dx*dx+dz*dz||1;pave([a0,c0,c1,a1].map(p=>[p[0],p[2]]),(x,z)=>lerp(A[2],C[2],clamp(((x-A[0])*dx+(z-A[1])*dz)/d2,-.2,1.2)));l+=dl;if(l>8||i===P.length-1){l=0}
        b.zone([a0,a1,c1,c0].map(p=>[p[0],p[2]]),Math.min(A[2],C[2])+.05,Math.max(A[2],C[2])+4.6)}}
    else if(k==='band'){// 寬度逐點變化的柏油路段：[左x,左z,右x,右z,高]×n；整段登記成一片可行駛面，高度由斷面線內插
      const V=[];for(let i=0;i+4<q[1].length;i+=5)V.push(q[1].slice(i,i+5));const v=(p,o)=>g.v({position:[p[o],p[4],p[o+1]],normal:[0,1,0]});b.c('#8f8b82',.9).t(17,.8);
      for(let i=1;i<V.length;i++){const a=V[i-1],c=V[i],n=(c[0]-a[0])*(a[3]-a[1])-(c[1]-a[1])*(a[2]-a[0])<0,P=[v(a,0),v(a,2),v(c,2),v(c,0)];n?g.quad(P[3],P[2],P[1],P[0]):g.quad(...P);for(const o of[0,2]){const A=[a[o],a[4],a[o+1]],C=[c[o],c[4],c[o+1]],d=p=>[p[0],p[1]-1.4,p[2]],u=p=>[p[0],p[1]-.012,p[2]];(o===0)===n?b.quad(d(A),d(C),u(C),u(A)):b.quad(d(C),d(A),u(A),u(C))}b.zone([[a[0],a[1]],[a[2],a[3]],[c[2],c[3]],[c[0],c[1]]],Math.min(a[4],c[4])+.05,Math.max(a[4],c[4])+4.6)}
      gn++;const m=V.map(p=>[(p[0]+p[2])/2,(p[1]+p[3])/2,p[4]]);pave([...V.map(p=>[p[0],p[1]]),...V.map(p=>[p[2],p[3]]).reverse()],(x,z)=>drvAt(m,x,z));BD.push(m)}
    else if(k==='isle'){// 分隔島、三角島：[高, 0 草皮／1 混凝土, [x,z,路面高]×n]；路緣石收邊，車子可以壓上去
      const h=q[1],A=drv3(q[3]),P=T.ShapeUtils.area(A.map(p=>new T.Vector2(p[0],-p[1])))<0?A.reverse():A,n=P.length,W=h>.1?.17:0,I=ktOff(P.map(p=>[p[0],p[1]]),-W),t=(p,y)=>[p[0],p[2]+y,p[1]];
      for(let i=0;i<n;i++){const j=(i+1)%n,a=P[i],c=P[j];b.c('#8d897e',.86).t(17,.7).quad(t(a,-.1),t(c,-.1),t(c,h),t(a,h));if(W)b.quad(t(a,h),t(c,h),[I[j][0],c[2]+h,I[j][1]],[I[i][0],a[2]+h,I[i][1]])}
      const V=I.map(p=>new T.Vector2(p[0],-p[1])),o=q[2]?b:so;q[2]?b.c('#a5a196',.88).t(17,1.1):so.c('#56683a',.95).t(20,1);for(const f of T.ShapeUtils.triangulateShape(V,[])){const[u,v,w]=f.map(i=>[I[i][0],P[i][2]+h-(q[2]?0:.03),I[i][1]]);(v[0]-u[0])*(w[2]-u[2])-(v[2]-u[2])*(w[0]-u[0])<0?o.tri(u,v,w):o.tri(u,w,v)}
      const C=P.reduce((s,p)=>[s[0]+p[0]/n,s[1]+p[1]/n,0],[0,0,0]);pave(P.map(p=>[p[0],p[1]]),(x,z)=>{let m=1e9,y=C[2];for(const p of P){const d=(p[0]-x)**2+(p[1]-z)**2;if(d<m){m=d;y=p[2]}}return y+h})}
    else if(k==='byk'){// 黃黑相間的路緣（島頭）：斜紋貼在路緣石的立面與頂面
      const h=q[1],P=drv3(q[2]),S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const at=s=>{s=clamp(s,0,S.at(-1));let i=1;while(i<P.length-1&&S[i]<s)i++;const f=(s-S[i-1])/((S[i]-S[i-1])||1),n0=drvN(P,i-1),n1=drvN(P,i);return[lerp(P[i-1][0],P[i][0],f),lerp(P[i-1][1],P[i][1],f),lerp(P[i-1][2],P[i][2],f),lerp(n0[0],n1[0],f),lerp(n0[1],n1[1],f)]},pt=(s,y,o)=>{const p=at(s);return[p[0]+p[3]*o,p[2]+y,p[1]+p[4]*o]};
      const f=(A)=>{for(const z of[A,[A[1],A[0],A[3],A[2]]])b.quad(...z)};for(let s=0,i=0;s<S.at(-1);s+=.32,i++){b.c(i%2?'#1c1c1b':'#d9a312',.6).t(0);const e=s+.32;f([pt(s,-.02,-.006),pt(e,-.02,-.006),pt(e+.16,h+.006,-.006),pt(s+.16,h+.006,-.006)]);f([pt(s+.16,h+.006,-.006),pt(e+.16,h+.006,-.006),pt(e+.16,h+.006,.17),pt(s+.16,h+.006,.17)])}}
    else if(k==='shut'){const o={x:q[1],y:q[3],z:q[2],nx:-q[5],nz:q[4],tx:q[4],tz:q[5],w:q[6],n:'',jb:q[7],hd:q[9]||0/* 後方加施工圍籬，圍起的深度 m */},W=o.w+(q[8]||0)/* 兩側草坡一併擋住 */,X=o.nx*W,Z=o.nz*W;if(!WD.shutSt)shutStreets();SH.push(o);for(const d of[-1,1])WD.walls.add(o.x-Math.abs(X)-1,o.z-Math.abs(Z)-1,o.x+Math.abs(X)+1,o.z+Math.abs(Z)+1,{x:o.x-X+o.tx*.3*d,z:o.z-Z+o.tz*.3*d,X:o.x+X+o.tx*.3*d,Z:o.z+Z+o.tz*.3*d,nx:o.tx*d,nz:o.tz*d,y0:o.y-(q[8]?6:1),y1:o.y+(q[8]?6:1.1),bar:1})}
    else if(k==='cab'){// 號誌控制箱：灰色箱體＋黃黑斜紋混凝土基座（青雲路口街景）
      b.push(q[1],q[3],q[2],q[4]);b.c('#a09c91',.88).t(17,.9).box(0,-.2,0,1.25,.62,.72);for(const[x,z,w,r]of[[0,.364,1.25,0],[0,-.364,1.25,PI],[.629,0,.72,PI/2],[-.629,0,.72,-PI/2]]){b.push(x,0,z,r);const m=Math.round(w/.2);for(let i=0;i<m;i++){const a=-w/2+i*w/m,c=a+w/m;b.c(i%2?'#1c1c1b':'#d9a312',.6).t(0).quad([a,.02,0],[c,.02,0],[Math.min(c+.12,w/2),.4,0],[Math.min(a+.12,w/2),.4,0])}b.pop()}
      b.c('#8794a0',.5).t(0).box(-.24,.42,0,.62,.92,.5).box(.33,.42,0,.5,.8,.46);b.c('#6f7b86',.5).box(-.24,1.34,0,.68,.05,.56).box(.33,1.22,0,.56,.05,.52);b.c('#5d6871',.45).box(-.24,.5,.254,.012,.78,.012).box(.33,.5,.234,.012,.66,.012).box(-.16,.86,.262,.03,.12,.03).box(.4,.8,.242,.03,.12,.03);b.wall([[-.64,.38],[.64,.38],[.64,-.38],[-.64,-.38]],-.2,1.4);b.pop()}
    else if(k==='line')drvLine(L,drv3(q[5]),q[1],q[2],q[3],q[4]);
    else if(k==='mark')L.mk.push([q[1],q[3]+.016,q[2],q[4],q[5],q[6],typeof q[7]==='string'?DGL[q[7]]:q[7],q[8],.3]);
    else if(k==='park')M.park.push(q[1]*10,q[2]*10,q[3]*1000,q[5]??5,q[4]);
    else if(k==='wall'){// 水泥矮牆＋紅色欄杆（圓山大飯店聯外車道實景）；q[2] 可改欄杆顏色
      const P=drv3(q[1]),RC=q[2]||'#b3231c';b.c('#a9a59a',.88).t(17,.9);for(let i=1;i<P.length;i++){const A=P[i-1],C=P[i],m=drvN(P,i-1),n=drvN(P,i),o=(p,n,d,y)=>[p[0]+n[0]*d,y,p[1]+n[1]*d],gy=(p,n)=>Math.min(p[2]-.3,GND.terr(p[0]+n[0]*.3,p[1]+n[1]*.3)-.5);
        b.c('#a9a59a',.88).t(17,.9);b.quad(o(C,n,-.14,C[2]-.3),o(A,m,-.14,A[2]-.3),o(A,m,-.14,A[2]+.55),o(C,n,-.14,C[2]+.55));b.quad(o(A,m,.14,gy(A,m)),o(C,n,.14,gy(C,n)),o(C,n,.14,C[2]+.55),o(A,m,.14,A[2]+.55));b.quad(o(A,m,.14,A[2]+.55),o(C,n,.14,C[2]+.55),o(C,n,-.14,C[2]+.55),o(A,m,-.14,A[2]+.55));
        b.wall([o(A,m,-.14,0),o(C,n,-.14,0),o(C,n,.14,0),o(A,m,.14,0)].map(p=>[p[0],p[2]]),Math.min(A[2],C[2])-.6,Math.max(A[2],C[2])+1);b.zone([o(A,m,-.3,0),o(C,n,-.3,0),o(C,n,3.4,0),o(A,m,3.4,0)].map(p=>[p[0],p[2]]),Math.min(A[2],C[2])-.6,Math.max(A[2],C[2])+2.4);D.c(RC,.45).t(0).tube([[A[0],A[2]+.92,A[1]],[C[0],C[2]+.92,C[1]]],.045,6)}
      for(const e of[P[0],P.at(-1)])b.c('#b5b1a6',.85).t(0).box(e[0],e[2]-.6,e[1],.42,1.75,.42);let s=0;for(let i=0;i<P.length;i++){if(i)s+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(s>2.2||!i){s=0;D.c(RC,.45).t(0).cyl(P[i][0],P[i][2]+.5,P[i][1],.04,.04,.44,6)}}}
    else if(k==='grass'){const A=q[1],V=[];for(let i=0;i+4<A.length;i+=5)V.push(A.slice(i,i+5));so.c('#56683a',.95).t(20,1);const p=(v,t)=>[lerp(v[0],v[2],t),v[4]-.15+.04*Math.sin(PI*t),lerp(v[1],v[3],t)];const up=(a,c,d,e)=>{const s=(c[0]-a[0])*(e[2]-a[2])-(c[2]-a[2])*(e[0]-a[0]);s<0?so.quad(a,c,d,e):so.quad(e,d,c,a)};for(let i=1;i<V.length;i++)for(let j=0;j<4;j++)up(p(V[i-1],j/4),p(V[i],j/4),p(V[i],(j+1)/4),p(V[i-1],(j+1)/4))}
    else if(k==='port'){// 隧道洞口後方的覆土草坡：由洞口牆頂接到平台，兩端順坡放到原地面
      for(const t of WD.tunPortals||[]){if(Math.hypot(t.x-q[1],t.z-q[2])>q[3])continue;const l=[-t.nz,t.nx],P=(o,d,y,g)=>{const x=t.x+l[0]*o-t.nx*d,z=t.z+l[1]*o-t.nz*d,h=GND.terr(x,z);return[x,g?h-.3:Math.max(y,Math.min(h+.05,9.9)),z]},Y=t.y+1.5,E=13.05,up=(a,c,d,e)=>{(c[0]-a[0])*(e[2]-a[2])-(c[2]-a[2])*(e[0]-a[0])<0?so.quad(a,c,d,e):so.quad(e,d,c,a)};so.c('#56683a',.95).t(20,1);
        for(let i=0;i<6;i++){const o0=-E+i*E/3,o1=o0+E/3;up(P(o0,.9,Y),P(o1,.9,Y),P(o1,3.6,Y+.6),P(o0,3.6,Y+.6));up(P(o0,3.6,Y+.6),P(o1,3.6,Y+.6),P(o1,7,9.85),P(o0,7,9.85))}
        for(const s of[-1,1])for(const[d0,y0,d1,y1]of[[-.4,Y,3.6,Y+.6],[3.6,Y+.6,7,9.85]]){const f=(d,y)=>[P(s*E,d,y),P(s*(E+3.2),d,y*.62),P(s*(E+7.5),d,0,1)],A=f(d0,y0),C=f(d1,y1);up(A[0],C[0],C[1],A[1]);up(A[1],C[1],C[2],A[2])}
        // 坡面種灌木叢（高矮、疏密不一），不露出整片素面
        for(let i=0;i<54;i++){const u=hash2(i*1.7+t.x,3.1),v=hash2(i*2.3+t.z,7.7),o=(u*2-1)*(E+1.5),d=1.9+v*4.4,r=.55+.75*hash2(i,t.x),g=P(o,d,d<3.6?lerp(Y,Y+.6,(d-.9)/2.7):lerp(Y+.6,9.85,(d-3.6)/3.4));if((M.drive||[]).some(w=>w[0]==='wall'&&(W=>W.some((c,k)=>{if(!k)return false;const e=W[k-1],lx=c[0]-e[0],lz=c[1]-e[1],q=clamp(((g[0]-e[0])*lx+(g[2]-e[1])*lz)/(lx*lx+lz*lz||1)),X=(m,n,u,w)=>(u[0]-m[0])*(w[1]-m[1])-(u[1]-m[1])*(w[0]-m[0]),G=[g[0],g[2]],Tt=[t.x,t.z];return Math.hypot(e[0]+lx*q-g[0],e[1]+lz*q-g[2])<r+.45||X(e,c,c,G)*X(e,c,c,Tt)<0&&X(Tt,G,G,e)*X(Tt,G,G,c)<0}))(drv3(w[1]))))continue;b.push(g[0],g[1]-.25,g[2],0);ktBush(b,0,0,ktBall(r).map(e=>[e[0]*.72,e[1]]),i%3?1:0,['#8fa673','#a9bd86','#7d9464'][i%3]);b.pop()}}}
    else if(k==='slab'){const P=[];for(let i=0;i<q[2].length;i+=2)P.push([q[2][i],q[2][i+1]]);const S=T.ShapeUtils.area(P.map(p=>new T.Vector2(p[0],-p[1])))<0?[...P].reverse():P;b.c('#c6c2b6',.7).t(2,1.2).prism(S,q[1]-.6,q[1]);b.zone(P,q[1]-.3,q[1]+4)}
    else if(k==='vine'){// 爬藤防汛牆（新生北路三段沿河段實景）：水泥牆，朝路面與頂部長滿藤蔓；q[1] 牆高
      const h=q[1],P=drv3(q[2]);for(let i=1;i<P.length;i++){const A=P[i-1],C=P[i],l=Math.hypot(C[0]-A[0],C[1]-A[1]),ry=-Math.atan2(C[1]-A[1],C[0]-A[0]),x=(A[0]+C[0])/2,z=(A[1]+C[1])/2,y=(A[2]+C[2])/2;if(OCC.hit(OCC.rect(x,z,-ry,-l/2,l/2,-.5,.5),y+.1,y+h,'blp',.02))continue;
        b.push(x,y,z,ry);b.c('#9c988d',.88).t(17,.9).box(0,-1.2,0,l+.02,h+1.2,.32);const j=hash2(x,z);ktFl(b,1);b.k=[1+.25*j,1.05+.2*j,.85,.9];b.box(0,.25,.26,l+.04,h-.12+.22*j,.26+.12*j);b.box(0,h-.12,.02,l+.04,.30+.16*j,.72);if(j>.72){ktFl(b,3);b.box((j-.86)*l,h*.35,.42,l*.34,h*.5,.10)}b.pop();
        const n=drvN(P,i-1);b.wall([[A[0]-n[0]*.18,A[1]-n[1]*.18],[C[0]-n[0]*.18,C[1]-n[1]*.18],[C[0]+n[0]*.45,C[1]+n[1]*.45],[A[0]+n[0]*.45,A[1]+n[1]*.45]],y-.5,y+h)}}
    else if(k==='curb'){const P=drv3(q[3]),J=P.map((p,i)=>{const n=drvN(P,i);return[p[0]+n[0]*.14,p[2]-.12,p[1]+n[1]*.14]});b.c('#b9b5aa',.8).t(17,.6).bar(J,.26,.30);
      // 路緣石後方的土坡：由石頂接到原地面，不留縫
      for(let i=1;i<P.length;i++){const m=drvN(P,i-1),n=drvN(P,i),A=P[i-1],C=P[i],o=(p,n,d,y)=>[p[0]+n[0]*d,y,p[1]+n[1]*d],t=(p,n)=>Math.min(p[2]-.07,GND.terr(p[0]+n[0]*1.9,p[1]+n[1]*1.9)-.25);so.c('#56683a',.95).t(20,1).quad(o(A,m,.24,A[2]-.05),o(C,n,.24,C[2]-.05),o(C,n,1.35,C[2]-.05),o(A,m,1.35,A[2]-.05));so.quad(o(A,m,1.35,A[2]-.05),o(C,n,1.35,C[2]-.05),o(C,n,1.9,t(C,n)),o(A,m,1.9,t(A,m)))}
      if(q[1])drvLine(L,P.map((p,i)=>{const n=drvN(P,i);return[p[0]-n[0]*.16,p[1]-n[1]*.16,p[2]]}),.12,2,0,0);
      if(q[2]>=0)L.hd.push(H=>{const Q=[];P.forEach((p,i)=>{const n=drvN(P,i);Q.push({x:p[0]+n[0]*.95,z:p[1]+n[1]*.95,y:p[2]+.06,nx:n[0],nz:n[1]})});const R=[Q[0]];for(let i=1;i<Q.length;i++){const a=Q[i-1],c=Q[i],m=Math.max(1,Math.round(Math.hypot(c.x-a.x,c.z-a.z)));for(let j=1;j<=m;j++){const t=j/m;R.push({x:lerp(a.x,c.x,t),z:lerp(a.z,c.z,t),y:lerp(a.y,c.y,t),nx:lerp(a.nx,c.nx,t),nz:lerp(a.nz,c.nz,t)})}}H.run(R.length>6?R.slice(1,-1):R,.85,.62,0,q[2])})}}
  // 車流路網線的高度對齊鋪面（路網資料只到 10 公分）
  if(BD.length)for(const e of NAV.E)if(e.t==='M'){let c=0;for(let k=0;k<e.p.length;k+=3){const x=e.p[k],z=e.p[k+1];if(GND.rib(x,z,e.p[k+2],2))continue;let y=1e9;/* 路網線在分隔島中央：取最低的那一層，不取島面 */for(const p of GND.pave)if(p.drv&&x>p.x0&&x<p.x1&&z>p.z0&&z<p.z1&&GND.pip(p.r,x,z))y=Math.min(y,p.h(x,z));if(Math.abs(y-e.p[k+2])<1){e.p[k+2]=y;c=1}}if(c)for(const s of new Set([...NAV.sh.m.values()].flat()))if(s.e===e){s.y=NAV.at(e,s.s0+.01,{}).y;s.y1=NAV.at(e,s.s0+s.l-.01,{}).y}}
  if(gn)(WD.rdMesh??=[]).push(g);b.done();D.done(520);so.done().userData.soil=1;/* 護欄自成模型，要等上面的合併模型收尾後才畫 */const f0=LMK.fn_;LMK.fn_='lmShut';for(const o of SH)shutNJ(o);LMK.fn_='lmHoard';for(const o of SH)if(o.hd)shutHoard(o);LMK.fn_=f0;LB.X=X0}
// 橫跨路面的施工圍籬：紐澤西護欄後方圍一圈鋼板，前後都看得到正面；高架、平面道路都能用（局部 +z 朝來車）
function shutHoard(q){const ry=Math.atan2(-q.tx,-q.tz),b=new KB(q.x,q.z,ry,q.y),D=new KB(q.x,q.z,ry,q.y),w=q.w+.2,z0=-1.15,z1=z0-q.hd;b.c('#77736a',.95).t(17,.8).box(0,.0,(z0+z1)/2,w*2-.3,.05,q.hd-.3);const n=LMK.fp.length;ktHoard(b,D,[[-w,z0],[w,z0],[w,z1],[-w,z1]],{h:2.4,p:2.4,y:0,lamp:2,panels:['steel']});for(let i=n;i<LMK.fp.length;i++)LMK.fp[i].shut=1;/* 立在封閉的路面上，重疊檢查略過 */b.done(420);D.done(260)}
// 順坡標線：每段不超過 3 公尺，貼著坡面
function drvLine(L,P,w,col,on,offl){const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const E=s=>{s=clamp(s,0,S.at(-1));let i=1;while(i<P.length-1&&S[i]<s)i++;const t=(s-S[i-1])/((S[i]-S[i-1])||1),a=P[i-1],c=P[i],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1;return[lerp(a[0],c[0],t),lerp(a[2],c[2],t),lerp(a[1],c[1],t),-(c[1]-a[1])/l,(c[0]-a[0])/l]},T_=S.at(-1);
  for(let s=0;s<T_-.05;s+=on?on+offl:3){const e=Math.min(T_,s+(on||3));L.on.push([E,(s+e)/2,0,1,e-s+(on?0:.02),w,-1,col,.35,.016])}}
