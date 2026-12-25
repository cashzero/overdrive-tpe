// ───────── 車輛模型與材質 ─────────
const CARS=Object.fromEntries(Object.entries(FLEET).filter(([,d])=>d.play));
const PAINTS=['#c0140f','#e9edf0','#0b57c4','#121417','#d9a21c','#1f7a4d','#e2571e','#6d2bb5','#8f959b','#0fa3a8','#f0c8d2','#3b4a35'];
// ───────── 車牌 ─────────
// 2012 年起的新式號牌：汽車 380×160、機車 260×140（公釐）。字形依實車照片重畫，
// 單位為公釐，字身 43×90；不用 I、O，配發號碼不含 4。
const PGL={0:'M5.2 20Q5.2 5.2 21.5 5.2Q37.8 5.2 37.8 20V70Q37.8 84.8 21.5 84.8Q5.2 84.8 5.2 70Z',1:'M21.5 0V90',2:'M5.2 27V20Q5.2 5.2 21.5 5.2Q37.8 5.2 37.8 21V24Q37.8 32 32.5 41L7 84.8H43',3:'M1 5.2H35L18.5 38Q37.8 38 37.8 57V67Q37.8 84.8 21.5 84.8Q5.2 84.8 5.2 68V63',4:'M31 90V2L5 63H43',5:'M40 5.2H8.6L6.8 41Q12 34 22 34Q37.8 34 37.8 51V67Q37.8 84.8 21.5 84.8Q5.2 84.8 5.2 69V65',6:'M33 0L9.5 44Q5.2 52 5.2 62V66Q5.2 84.8 21.5 84.8Q37.8 84.8 37.8 66V61Q37.8 43 22 43Q12 43 7.4 51',7:'M1 5.2H37L15 90',8:'M21.5 5.2Q35.6 5.2 35.6 18V29Q35.6 42 21.5 42Q7.4 42 7.4 29V18Q7.4 5.2 21.5 5.2ZM21.5 42Q37.8 42 37.8 57V69Q37.8 84.8 21.5 84.8Q5.2 84.8 5.2 69V57Q5.2 42 21.5 42Z',9:'M10 90L33.5 46Q37.8 38 37.8 28V24Q37.8 5.2 21.5 5.2Q5.2 5.2 5.2 24V29Q5.2 47 21 47Q31 47 35.6 39',
A:'M5 90L18.6 4H24.4L38 90M10.5 65H32.5',B:'M9.5 0V90M1 5.2H24Q35.6 5.2 35.6 17V30Q35.6 42 24 42H9.5M24 42Q37.8 42 37.8 56V70Q37.8 84.8 24 84.8H1',C:'M37.8 28V20Q37.8 5.2 21.5 5.2Q5.2 5.2 5.2 20V70Q5.2 84.8 21.5 84.8Q37.8 84.8 37.8 70V62',D:'M9.5 0V90M1 5.2H22Q37.8 5.2 37.8 22V68Q37.8 84.8 22 84.8H1',E:'M42 5.2H5.2V84.8H42M5.2 44H34',F:'M42 5.2H5.2V90M5.2 44H34',G:'M37.8 27V20Q37.8 5.2 21.5 5.2Q5.2 5.2 5.2 20V70Q5.2 84.8 21.5 84.8Q37.8 84.8 37.8 70V50H22',H:'M5.2 0V90M37.8 0V90M5.2 45H37.8',J:'M37.5 0V68Q37.5 84.8 21.3 84.8Q5.2 84.8 5.2 68V61',K:'M5.2 0V90M37.5 0L6 56M17 39L37.5 90',L:'M5.2 0V84.8H42',M:'M4.6 90V0M38.4 90V0M6 3L21.5 48L37 3',N:'M5.2 90V0M37.8 90V0M7 3L36 87',P:'M5.2 90V5.2H23Q37.8 5.2 37.8 20V33Q37.8 48 23 48H5.2',Q:'M5.2 20Q5.2 5.2 21.5 5.2Q37.8 5.2 37.8 20V70Q37.8 84.8 21.5 84.8Q5.2 84.8 5.2 70ZM23 62L41 90',R:'M5.2 90V5.2H23Q37.8 5.2 37.8 20V32Q37.8 46 23 46H5.2M20 46L37.8 90',S:'M37.8 25V20Q37.8 5.2 21.5 5.2Q5.2 5.2 5.2 20V26Q5.2 36 14 41L29 49Q37.8 54 37.8 64V70Q37.8 84.8 21.5 84.8Q5.2 84.8 5.2 70V65',T:'M0 5.2H43M21.5 5.2V90',U:'M5.2 0V68Q5.2 84.8 21.5 84.8Q37.8 84.8 37.8 68V0',V:'M4.8 0L21.5 86L38.2 0',W:'M4.6 0V90M38.4 0V90M6 87L21.5 42L37 87',X:'M5 0L38 90M38 0L5 90',Y:'M4.8 0L21.5 47L38.2 0M21.5 47V90',Z:'M2 5.2H36.4L6.6 84.8H41'};
// 底色、字色、上下帶色、上排字色；n＝車流圖集的列數
const PTY={car:{bg:'#eef2f1',fg:'#17191c',pre:'ABCD',n:3},ev:{bg:'#eef2f1',fg:'#17191c',e:'#17191c',pre:'E',p2:'AB',n:1},evg:{bg:'#eef2f1',fg:'#17191c',band:'#1f7a4c',e:'#f2f5f2',pre:'E',p2:'A',n:1},taxi:{bg:'#eef2f1',fg:'#c9231b',pre:'T',p2:'DE',n:1},truck:{bg:'#1c7a4a',fg:'#f2f5f2',pre:'K',p2:'LPR',n:1},bus:{bg:'#1c7a4a',fg:'#f2f5f2',pre:'K',p2:'K',n:1},
 bike:{bg:'#eef2f1',fg:'#17191c',pre:'MNP',s:1,n:2},ebike:{bg:'#eef2f1',fg:'#17191c',e:'#17191c',pre:'E',p2:'MNPQR',s:1,n:1}};
const plateType=d=>d.taxi?'taxi':d.bike?(d.ev?'ebike':'bike'):d.body==='bus'?'bus':d.heavy?'truck':d.ev?'ev':'car';
const PLT='ABCDEFGHJKLMNPQRSTUVWXYZ',PDG='012356789';
function randPlate(ty,R){const t=PTY[ty],p=s=>s[R()*s.length|0];return p(t.pre)+p(t.p2||PLT)+p(PLT)+'-'+p(PDG)+p(PDG)+p(PDG)+p(PDG)}
// 自訂號碼：電動車一律 E 開頭，非電動車不得使用 E 字頭；回傳 {s} 或 {e:說明}
function checkPlate(str,d){const s=String(str).toUpperCase().replace(/[^A-Z0-9]/g,'');if(!/^[A-Z]{3}\d{4}$/.test(s))return{e:'請輸入三個英文字母加四個數字'};if(/[IO]/.test(s))return{e:'車牌不使用字母 I 和 O'};if(d.ev&&s[0]!=='E')return{e:'電動車的車牌以 E 開頭'};if(!d.ev&&s[0]==='E')return{e:'E 開頭只發給電動車'};return{s:s.slice(0,3)+'-'+s.slice(3)}}
function plateOf(id){const d=FLEET[id],o=typeof PRO!=='undefined'&&PRO.d?.plate?.[id];if(o&&checkPlate(o.s,d).s)return{s:checkPlate(o.s,d).s,ty:d.ev&&o.g?'evg':plateType(d)};let h=7;for(const c of id)h=h*31+c.charCodeAt(0)|0;return{s:randPlate(plateType(d),RNG(h>>>0)),ty:plateType(d)}}
const flower=(g,x,y,r,f,s)=>{g.beginPath();for(let i=0;i<5;i++){const a=i*TAU/5-PI/2;g.moveTo(x+Math.cos(a)*r*.55+r*.5,y+Math.sin(a)*r*.55);g.arc(x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.55,r*.5,0,TAU)}g.fillStyle=f;g.fill();g.strokeStyle=s;g.lineWidth=.6;g.stroke();g.beginPath();g.arc(x,y,r*.28,0,TAU);g.stroke()};
// 在 (x,y,w,h) 畫一面車牌
function drawPlate(g,x,y,w,h,str,ty){const t=PTY[ty],W=t.s?260:380,H=t.s?140:160,dk=t.bg[1]!=='e';g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);g.scale(w/W,h/H);
  g.fillStyle='#14171a';g.fillRect(0,0,W,H);g.fillStyle=t.bg;g.beginPath();g.roundRect(1,1,W-2,H-2,11);g.fill();
  if(t.band){g.save();g.clip();g.fillStyle=t.band;g.fillRect(0,0,W,36);g.fillRect(0,H-27,W,27);g.restore()}
  // 壓邊：外緣凸起的一圈
  g.lineWidth=2.2;g.strokeStyle='rgba(20,30,34,.30)';g.beginPath();g.roundRect(6.4,6.4,W-12.8,H-12.8,8);g.stroke();g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1.6;g.beginPath();g.roundRect(4.2,4.2,W-8.4,H-8.4,9);g.stroke();
  const fy=H*.885,ls=t.band||dk?'rgba(255,255,255,.38)':'rgba(70,90,100,.35)';flower(g,W*.26,fy,t.s?6:7,t.band||dk?'rgba(255,255,255,.12)':'rgba(120,175,215,.55)',ls);flower(g,W*.505,fy,t.s?6:7,'rgba(255,255,255,.14)',ls);flower(g,W*.75,fy,t.s?6:7,t.band||dk?'rgba(255,255,255,.12)':'rgba(120,175,215,.55)',ls);
  // 長孔與螺絲
  for(const u of[.25,.75]){const cx=W*u,cy=H*.115,k=u<.5?1:-1;g.fillStyle='#15181b';g.beginPath();g.roundRect(cx-13,cy-4,26,8,4);g.fill();const bx=cx-7*k;g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(bx+.8,cy+1.4,7.6,0,TAU);g.fill();const q=g.createRadialGradient(bx-2,cy-2.5,.5,bx,cy,7.2);q.addColorStop(0,'#f4f6f6');q.addColorStop(.55,'#aeb4b6');q.addColorStop(1,'#666d70');g.fillStyle=q;g.beginPath();g.arc(bx,cy,7,0,TAU);g.fill();g.fillStyle='#3c4144';g.beginPath();g.arc(bx,cy,2.3,0,TAU);g.fill()}
  if(t.e){g.fillStyle=t.e;g.font=`700 ${t.s?21:25}px "Noto Sans TC",sans-serif`;g.textAlign='center';g.textBaseline='middle';[...'電動車'].forEach((c,i)=>g.fillText(c,W*(.5+(i-1)*(t.s?.09:.118)),H*.125))}
  // 壓印字：亮邊、暗邊、本色
  const kx=t.s?.70:1,ky=t.s?.72:1,y0=t.s?41:40,A=str.replace('-',''),cw=t.s?33:49,x0=t.s?11:11,dt=t.s?12:17;const X=i=>x0+i*cw+(i>2?dt:0);
  const pass=(dx,dy,c,lw)=>{g.strokeStyle=g.fillStyle=c;for(let i=0;i<7;i++){const G=A[i];g.save();g.translate(X(i)+dx,y0+dy);g.scale(kx,ky);g.beginPath();g.rect(-2,0,48,90);g.clip();g.lineWidth=lw*('MW'.includes(G)?.86:1);g.lineJoin='miter';g.miterLimit=2.2;g.lineCap='butt';g.stroke(PGP[G]??=new Path2D(PGL[G]));g.restore()}const s=t.s?6:8;g.fillRect(X(3)-dt/2-cw*.06-s/2+dx,y0+45*ky-s/2+dy,s,s)};
  pass(1.3,1.6,'rgba(0,0,0,.26)',11.6);pass(-1,-1.2,dk?'rgba(255,255,255,.30)':'rgba(255,255,255,.95)',11.6);pass(0,0,t.fg,10.4);
  g.restore()}
const PGP={};
const plateTex=(w,h,f)=>{const c=mkC(w,h);f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=GL.aniso||4;return t};
// 車流共用圖集：每型一到數列，每列 8 面
const PAT={cols:8,rows:0,o:{}};for(const k in PTY){PAT.o[k]=[PAT.rows*8,PTY[k].n*8];PAT.rows+=PTY[k].n}
function plateAtlas(){const R=RNG(98703);return plateTex(2048,PAT.rows*108,g=>{for(const k in PTY){const[a,n]=PAT.o[k];for(let i=0;i<n;i++)drawPlate(g,(a+i)%8*256,((a+i)/8|0)*108,256,108,randPlate(k,R),k)}})}
// Six shared decals, then badge, model name and plate per vehicle.
const LABEL_ROWS=6+Object.keys(FLEET).length*3;
// Negative aW is the sleeve's blend weight between the torso and the grip.
// The bike repurposes the first brake matrix for a body-space fork transform.
// Share the exact same deformation between the shaded and depth passes.
const CAR_MOVE=`
 if(aW>.5)transformed=(uWM[int(aW-.5)]*vec4(position,1.)).xyz;
 else if(aW<0.)transformed=mix(position,(uWM[4]*vec4(position,1.)).xyz,-aW);`;
const CARV=`attribute vec4 aM;attribute float aW;varying vec4 vM;varying vec3 vLp;varying float vWh;uniform mat4 uWM[8];`;
// A shallow crown across broad painted door panels gives the environment a
// smooth transition from pavement to sky. Keep the wheel and glass normals.
const CAR_PANEL=`
 if(aM.w<.24||abs(aM.w-15.)<.24||abs(aM.w-24.)<.24){
   float side=smoothstep(.76,.98,abs(objectNormal.x));
   float roll=.24*smoothstep(.44,.91,position.y)-.042;
   objectNormal.y+=side*roll*(1.-smoothstep(1.02,1.32,position.y));
 }`;
const CARF=`varying vec4 vM;varying vec3 vLp;varying float vWh;uniform vec3 uP1,uP2;uniform vec4 uLt;uniform vec2 uTn;uniform samplerCube uCube;uniform float uCubeK,uDirt;uniform sampler2D uLabels,uPlate,uLed;uniform float uLedLen[8];flat varying float vPv;float cK,cCoat,cCoatR,cR,cMt,cH;vec3 cE;
bool isC(float a){return abs(cK-a)<.24;}
// The opaque body under each window stays closed for shadows and depth.
// Trace the view ray inside a small cabin in vehicle coordinates so headrests,
// upholstery, pillars and dash have parallax without another transparent draw.
// Glazing stores half-width, belt height and first seat Z in the colour slots.
varying vec3 vCabRay;
float cabSeat(vec3 p,vec3 ray,vec3 center,vec3 size){
  vec3 q=(center-p)/size,d=ray/size;
  float t=max(0.,dot(d,q)/dot(d,d));
  vec3 v=q-t*d;
  // Squared cushions, with a highlight on the upper piping.
  float r=dot(v*v,v*v);
  return (1.-smoothstep(.72,1.15,r))*step(.006,t)*(.84+.15*v.y);
}
// 字幕機：視線穿過玻璃後與燈板平面求交，所以燈箱有深度；燈點依時間逐格更新。
float ledAt(vec2 c,float row,float lod){return textureLod(uLed,vec2(c.x,row*LEDROW+2.+c.y)/vec2(textureSize(uLed,0)),lod).r;}
vec3 ledBoard(vec3 plane,vec2 size,float kind,out vec3 base){
  vec3 ray=normalize(vCabRay),q;vec2 p;
  if(kind<1.5){
    q=vLp+ray*max(0.,(plane.x-vLp.z)/(abs(ray.z)<.001?.001:ray.z));
    p=vec2(kind<.5?q.x:-q.x,q.y-plane.y);
  }else{
    float s=sign(vLp.x);
    q=vLp+ray*max(0.,(s*plane.x-vLp.x)/(abs(ray.x)<.001?.001:ray.x));
    p=vec2(-s*(q.z-plane.z),q.y-plane.y);
  }
  vec2 a=abs(p)-size;
  float frame=max(a.x,a.y);
  // 燈箱內壁與燈板鋁框。
  base=mix(vec3(.034,.037,.041),vec3(.006),smoothstep(.006,.012,frame));
  if(frame>0.)return vec3(0.);
  float pitch=size.y/9.;
  vec2 cell=vec2(p.x+size.x,size.y-p.y)/pitch-1.;
  float cols=floor(2.*size.x/pitch)-2.;
  float px=max(length(dFdx(cell)),length(dFdy(cell))),blur=smoothstep(.45,1.1,px),lod=clamp(log2(max(px,1.)),0.,3.);
  vec2 dotUv=fract(cell)-.5;
  float bead=mix(smoothstep(.47,.29,length(dotUv)),.48,blur);
  base=mix(vec3(.007),vec3(.047,.034,.022),bead);
  if(cell.x<0.||cell.x>cols||cell.y<0.||cell.y>16.)return vec3(0.);
  vec2 c=mix(floor(cell)+.5,cell,blur);
  float id=mod(max(vPv,0.),LEDN),row=id*2.,area=cols-LEDNUM-3.,lit=0.;
  if(c.x<LEDNUM)lit=ledAt(c,row,lod);
  else if(c.x>LEDNUM+3.){
    float x=c.x-LEDNUM-3.,now=uTime+vPv*1.37,run=uLedLen[int(row)+1]+116.;
    float t=mod(now,6.+run/42.);
    if(t<6.){
      x-=floor((area-uLedLen[int(row)])*.5);
      if(x>0.&&x<uLedLen[int(row)])lit=ledAt(vec2(x+LEDNUM+4.,c.y),row,lod);
    }else{
      x+=floor((t-6.)*42.)-area;
      if(x>0.&&x<uLedLen[int(row)+1])lit=ledAt(vec2(x,c.y),row+1.,lod);
    }
  }
  // 琥珀色燈珠，中心較亮；斜看時亮度略降。
  float face=kind<1.5?abs(ray.z):abs(ray.x);
  return vec3(1.,.37,.035)*lit*bead*(3.4+1.6*uNight)*mix(.35,1.,smoothstep(.15,.7,face));
}
vec3 cabinTint(){
  vec3 ray=normalize(vCabRay);
  float w=vM.x;
  vec3 p=vLp-vec3(0.,vM.y,vM.z);
  bool bus=w>1.13,commercial=vM.z>.53;
  float roof=bus?1.38:commercial?.8:.49;
  // Opposite glass and pillar shadows. Choose the outgoing wall, including
  // at grazing angles where a ray is parallel to one pair of windows.
  float back=bus?-9.52:commercial&&vM.z>1.1?-.39:-1.48;
  float tx=(w-sign(ray.x)*p.x)/max(abs(ray.x),.0001);
  float tz=((ray.z>0.?1.03:-back)-sign(ray.z)*p.z)/max(abs(ray.z),.0001);
  vec3 exitPoint=p+ray*max(.0,min(tx,tz));
  float opposite=smoothstep(.0,.086,exitPoint.y)*(1.-smoothstep(roof-.16,roof,exitPoint.y));
  float pillar=bus?abs(fract(exitPoint.z/1.229)-.5):abs(exitPoint.z+.146);
  opposite*=tx<tz?smoothstep(.048,.091,pillar):1.-smoothstep(w*.69,w*.97,abs(exitPoint.x));
  float dash=0.,seats=0.,headrests=0.;

  float gap=bus?.74:w*.5;
  float y=bus?.43:commercial?.402:.271;
  for(int i=0;i<2;i++){
    float x=(i==0?gap:-gap);
    float z=0.;
    if(bus){
      // Seat rows are fixed to the aisle, independent of the pane containing the ray.
      float crossZ=p.z+ray.z*clamp((x-p.x)*ray.x/max(.001,ray.x*ray.x),0.,2.8);
      z=clamp(floor((crossZ+.42)/.84)*.84,-9.24,0.);
    }
    vec3 front=vec3(x,y,z);
    headrests=max(headrests,cabSeat(p,ray,front,vec3(.128,.097,.078)));
    seats=max(seats,cabSeat(p,ray,front-vec3(.0,.318,-.047),vec3(.228,.319,.128)));
    if(back<-.8){
      vec3 rear=front+vec3(.0,bus?0.:-.045,bus?-.84:-.931);
      headrests=max(headrests,cabSeat(p,ray,rear,vec3(.12,.084,.072)));
      seats=max(seats,cabSeat(p,ray,rear-vec3(.0,.314,-.038),vec3(.245,.329,.113)));
    }
  }
  if(ray.y<-.01){
    vec3 q=p-ray*(p.y-.054)/ray.y;
    dash=smoothstep(.526,.578,q.z)*(1.-smoothstep(.941,1.061,q.z))*step(.054,p.y);
  }
  // Interior edge lighting stays subdued under tinted glass.
  vec3 tint=mix(vec3(.016,.025,.034),vec3(.048,.074,.093),opposite);
  tint=mix(tint,vec3(.009,.014,.018),seats);
  tint=mix(tint,vec3(.005,.008,.012),headrests);
  tint=mix(tint,vec3(.047,.055,.059),dash*.83);
  if(!bus && abs(ray.z)>.05){
    vec2 mirror=p.xy+ray.xy*((.582-p.z)/ray.z)-vec2(.0,roof-.123);
    float frame=max(abs(mirror.x)-.12,abs(mirror.y)-.034);
    if((.582-p.z)*ray.z>0.)tint=mix(tint,vec3(.007,.011,.017),1.-smoothstep(-.004,.004,frame));
    // Left-hand-drive steering wheel, just above the dash.
    vec2 wheel=p.xy+ray.xy*((.497-p.z)/ray.z)-vec2(gap,.018);
    float ring=abs(length(wheel*vec2(1.,1.12))-.164);
    if((.497-p.z)*ray.z>0.&&wheel.y>0.)tint=mix(tint,vec3(.007,.01,.011),1.-smoothstep(.011,.022,ring));
  }
  tint*=1.-.34*smoothstep(roof-.2,roof,p.y);
  float fade=1.-smoothstep(19.,38.,length(vCabRay));
  return mix(vec3(.011,.022,.029),tint,fade);
}
void carM(inout vec3 col){cK=vM.a;cCoat=0.;cCoatR=.18;cR=.6;cMt=0.;cH=0.;cE=vec3(0.);
 // Palette colours arrive in linear sRGB. Keep pearl whites and dark solids
 // mostly dielectric while giving silver paint a broader metallic reflection.
 if(isC(0.)||isC(15.)||isC(.5)||isC(24.)||isC(30.)){
   col=(isC(0.)||isC(24.)||isC(30.))?uP1:isC(15.)?uP2:vec3(.75,.23,.03);
   float peak=max(max(col.r,col.g),col.b);
   float chroma=(peak-min(min(col.r,col.g),col.b))/max(peak,.01);
   float silver=(1.-smoothstep(.09,.33,chroma))*smoothstep(.055,.23,peak)*(1.-smoothstep(.54,.82,peak));
   cMt=.055+.38*silver+.105*chroma;
   cR=mix(.41,.32,silver);
   cCoat=1.;cCoatR=mix(.155,.105,uWet);
   col=col*.90+.009*(1.-smoothstep(.02,.21,peak));
   #ifndef CARI
   if(isC(30.)){
     float open=smoothstep(.12,1.,vM.x);
     float shade=mix(.24,.96,open)*(.91-.22*vM.y);
     col*=shade;cCoat*=shade;cMt*=shade;cR=mix(.58,cR,open);
   }
   if(isC(24.)){
     // Integrate the 5.2 mm gap over the pixel footprint on the 36 mm strip.
     float px=max(.018,fwidth(vM.x)*(1.+.32*vM.y)),d=abs(vM.x-.5);
     float cover=clamp((.072+.5*px-d)/px,0.,1.)-clamp((.5*px-.072-d)/px,0.,1.);
     cover*=1.-smoothstep(.65,1.6,px);
     col=mix(col,vec3(.005,.006,.008),cover);
     cCoat*=1.-cover;cMt*=1.-cover;cR=mix(cR,.6,cover);
   }
   #endif
 }else if(isC(1.)){col=vM.x>.5?cabinTint():vec3(.011,.022,.029);cR=.105;}
 else if(isC(2.)){col=vec3(.68,.70,.73);cR=.13;cMt=1.;
}
 else if(isC(3.)){col=vM.rgb*.9+.004;cR=.55;}
 #ifndef CARI
 else if(isC(27.)){ // Satin and polished faces of grille jewellery.
   col=vec3(.64,.682,.736);cMt=.85;cR=.2;cCoat=1.;cCoatR=.108;
 }
 else if(isC(29.)&&vM.z<-.5){ // 蜂巢水箱罩：vM.xy 為沿車身的公尺座標，相鄰兩列錯開半格。
   vec2 p=vM.xy/vec2(.110,.0300);
   float r0=floor(p.y),a=max(fwidth(p.y),.002),w=0.,lift=0.;
   for(int i=-1;i<2;i++){
     float r=r0+float(i),x=fract(p.x+.5*mod(r,2.));
     float f=3.4*(abs(x-.5)-.25)*2.,y=r+.5+.43*clamp(f,-1.,1.),d=abs(p.y-y),b=mix(.10,.23,smoothstep(.75,1.,abs(f)));
     w=max(w,1.-smoothstep(b-a,b+a,d));lift=max(lift,1.-smoothstep(.3*b,1.3*b,d));
   }
   float k=1.-smoothstep(.25,.7,a);w=mix(.3,w,k);cH=.0042*lift*k;
   col=mix(vec3(.003,.004,.005),vec3(.105,.112,.122),w);cR=.27;cMt=.55*w;cCoat=.35*w;cCoatR=.12;
 }
 else if(isC(28.)||isC(29.)){
   // Diamond links in physical space. Keep the lattice stable as it
   // recedes, including where the bumper turns round the fender.
   vec2 p=vLp.xy/vec2(.038,.046);
   vec2 g=vec2(p.x+p.y,p.x-p.y);
   vec2 width=max(fwidth(g),vec2(.001));
   vec2 d=abs(fract(g+.5)-.5);
   vec2 line=1.-smoothstep(vec2(.064)-.52*width,vec2(.064)+.52*width,d);
   float wire=mix(max(line.x,line.y),.23,smoothstep(.28,.85,max(width.x,width.y)));
   col=mix(vec3(.002,.003,.005),vec3(.048,.057,.069)*(isC(28.)?1.:.56),wire);
   cR=.33;cMt=.28;cCoat=.25*wire;
 }
 else if(isC(31.)){ // 燈罩或亮面飾板後方的深色零件。清漆層沿用外皮法線，反光不會在零件邊緣斷開。
   col=vM.rgb;cR=.44;cMt=.1;cCoat=1.;cCoatR=.05;
 }
 else if(isC(32.)||isC(22.)&&vM.z<-.5){ // 燈內的鍍銀反射片，vM.z 為橫紋數；22 號會隨方向燈亮。
   float a=vM.y*abs(vM.z),k=1.-smoothstep(.22,.6,fwidth(a));
   cH=.00055*k*cos(a*6.2831853);
   col=vec3(.42,.45,.48)*(.55+.45*vM.y);cR=.24;cMt=.82;cCoat=1.;cCoatR=.05;
   if(isC(22.))cE=vec3(1.,.3,.02)*(vLp.x>0.?uTn.x:uTn.y)*(4.+3.*cos(a*6.2831853)*k);
 }
 else if(isC(5.)&&vM.z<-.5){ // 紅色導光體，vM.y 為橫向 0–1。
   float e=sin(3.1415927*clamp(vM.y,0.,1.));
   col=vec3(.62,.006,.008)*(.45+.55*e);cR=.24;cCoat=1.;cCoatR=.05;
   cE=vec3(1.,.006,.003)*(.4+.6*e)*(.13*(1.-uNight)+uLt.y*.62+uLt.z*2.);
 }
 else if(isC(18.)&&vM.z<-.5){ // 白色導光體。
   float e=sin(3.1415927*clamp(vM.y,0.,1.));
   col=vec3(.70,.74,.79)*(.5+.5*e);cR=.18;cMt=.45;cCoat=1.;cCoatR=.05;
   cE=vec3(.86,.93,1.)*e*(.42+uLt.x*2.6);
 }
 else if(isC(25.)){ // Smoked carrier behind the optics, with a polished inner lip.
   float edge=min(min(vM.x,1.-vM.x),min(vM.y,1.-vM.y));
   float lip=1.-smoothstep(.01,.073,edge);
   col=mix(vec3(.009,.014,.021),vec3(.124,.139,.161),lip);
   cR=.23;cMt=.64;cCoat=1.;cCoatR=.082;
 }
 else if(isC(26.)){ // Alternating flutes in the metallised reflector bowl.
   float a=vM.x*vM.z;
   float flute=cos(a*6.2831853)*(1.-smoothstep(.22,.73,fwidth(a)));
   col=vec3(.485,.531,.582)*(.86+.42*flute)*(.58+.42*vM.y);
   cR=.163;cMt=.88;cCoat=.65;cCoatR=.11;
 }
 else if(isC(4.)&&vM.z>.5){
   vec2 uv=vM.xy*2.-1.;
   float r=length(uv),bulb=step(1.5,vM.z)*(1.-step(2.5,vM.z));
   float rim=smoothstep(.67,.99,r),core=1.-smoothstep(.14,.8,r);
   vec3 tint=mix(vec3(.811,.926,1.),vec3(1.,.791,.482),bulb);
   col=mix(vec3(.024,.046,.081),vec3(.147,.22,.285),rim)+bulb*.31;
   cMt=.46;cR=.094;cCoat=1.;cCoatR=.065;
   cE=tint*(.081*core+uLt.x*(3.6+10.5*core)*(1.-.68*rim));
 }
 #endif
 else if(isC(4.)){col=vec3(.55);cR=.12;cMt=.2;cCoat=1.;cE=vec3(1.,.96,.88)*(uLt.x*11.+.25);}
 else if(isC(5.)&&vM.z>.5){
   // Juniper's hidden light bar illuminates the reflector below its lip.
   float falloff=smoothstep(.0,.92,vM.y);
   col=mix(vec3(.055,.061,.071),vec3(.024,.019,.02),falloff);
   cR=.33;cMt=.22;cCoat=.48;cCoatR=.19;
   cE=vec3(1.,.009,.002)*falloff*(uLt.y*.63+uLt.z*1.34);
 }
 else if(isC(5.)){// Moulded light guides retain a red edge in daylight.
   col=vec3(.48,.009,.006);cR=.19;cCoat=1.;cCoatR=.115;
   cE=vec3(1.,.006,.002)*(.104*(1.-uNight)+uLt.y*.47+uLt.z*1.86);}
 else if(isC(8.)){float s=vLp.x>0.?uTn.x:uTn.y;col=vM.z<-.5?mix(vec3(.34,.36,.39),vec3(.5,.2,.03),min(s,1.)):vec3(.5,.2,.03);cR=.2;cCoat=1.;cE=vec3(1.,.38,.03)*(s*5.);}
 else if(isC(9.)){col=vec3(.57,.59,.62);cR=.30;cMt=.86;}
 else if(isC(10.)){col=vec3(.105,.113,.122);cR=.31;cMt=.74;}
 else if(isC(11.)){col=vec3(.021,.022,.023);cR=mix(.82,.57,uWet);}
 else if(isC(12.)){col=vec3(.35,.03,.02);cR=.4;}
 else if(isC(13.)){col=vec3(.03);cR=.8;}
 else if(isC(14.)){col=vec3(.75);cR=.4;}
 else if(isC(16.)&&vM.z<-.5){ // 車牌：反光膜底、壓印字
   vec2 uv=clamp(vM.xy,.004,.996);if(vPv>-.5)uv=vec2((mod(vPv,8.)+uv.x)/8.,1.-(floor(vPv/8.+.01)+1.-uv.y)/${PAT.rows}.);
   col=texture2D(uPlate,uv).rgb;cR=.36;
   if(vLp.z<0.)cE=col*vec3(.48,.49,.52)*uLt.y*(.31+.69*uv.y);
 }
 else if(isC(17.)&&vM.z>49.5){
   if(vM.z<50.5)cE=ledBoard(vec3(BUSF),vec2(BUSFS),0.,col);
   else if(vM.z<51.5)cE=ledBoard(vec3(BUSR),vec2(BUSRS),1.,col);
   else cE=ledBoard(vec3(BUSS),vec2(BUSSS),2.,col);
   cR=.10;
 }
 else if(isC(16.)||isC(17.)){
   vec2 uv=vec2(vM.x,1.-(vM.z+mix(.96,.04,vM.y))/${LABEL_ROWS}.);
   // Crests occupy a square in the middle of a wide plate row. A full-row
   // sample would select a coarse mip and erase thin horizontal strokes.
   if(vM.z>5.5&&mod(floor(vM.z+.5),3.)<.5)uv.x=.5+(uv.x-.5)*.1875;
   vec2 limit=vec2(4.)/vec2(textureSize(uLabels,0));
   vec4 tag=textureGrad(uLabels,uv,clamp(dFdx(uv),-limit,limit),clamp(dFdy(uv),-limit,limit));
   if(tag.a<.35)discard;
   col=tag.rgb;cR=.33;if(isC(17.))cE=col*(.55+uNight*1.8);
 }
 else if(isC(18.)){col=vec3(.83,.89,.96);cR=.1;cE=col*(1.4+uLt.x*2.);}
 else if(isC(19.)){col=vec3(.27,.006,.006);cE=vec3(1.,.004,.001)*uLt.z*2.05;}
 #ifndef CARI
 else if(isC(20.)){ // Silvered mirror behind a slightly blue glass surface.
   col=vec3(.77,.845,.902);cMt=1.;cR=.05;cCoat=1.;cCoatR=.06;
 }
 else if(isC(21.)){ // Prismatic reflector behind a polished red lens.
   vec2 cell=vM.xy*vec2(28.,7.);
   vec2 contrast=1.-smoothstep(vec2(.2),vec2(.64),fwidth(cell));
   vec2 flute=contrast*cos(6.2831853*cell);
   float edge=smoothstep(0.,.16,min(vM.y,1.-vM.y));
   float k=.45+.43*edge+.14*flute.x+.09*flute.y;
   col=vec3(.47,.007,.004)*k;cMt=.24;cR=.24;cCoat=1.;cCoatR=.082;
   cE=vec3(.068,.001,.0005)*k*(.36+uLt.y+.7*uLt.z);
 }
 else if(isC(22.)){ // Clear indicator with an amber source.
   float s=vLp.x>0.?uTn.x:uTn.y;
   col=vec3(.54,.56,.59);cMt=.58;cR=.23;cCoat=1.;cCoatR=.093;
   if(vM.z>.5){
     float a=vM.x*14.;
     float rib=cos(a*6.2831853)*(1.-smoothstep(.2,.69,fwidth(a)));
     float y=abs(vM.y-.5);
     float edge=smoothstep(.28,.49,y);
     col=mix(vec3(.64,.43,.207),vec3(.193,.215,.237),edge)*(.82+.34*rib);
     cMt=.7;cCoatR=.084;
     s*=1.+.29*rib-.617*edge;
   }
   cE=vec3(1.,.29,.017)*s*7.;
 }
 else if(isC(23.)){ // Rear-window heater wires, filtered to pixel width.
   col=cabinTint();cR=.105;
   float y=(vLp.y+vLp.z*.33)*13.;
   float width=max(.012,fwidth(y));
   float line=1.-smoothstep(.0,width*.63,abs(fract(y)-.5));
   float fade=1.-smoothstep(.26,.82,width);
   col=mix(col,vec3(.084,.047,.024),fade*line*min(1.,.035/width));
 }
 #endif
 float dirt=uDirt*(1.-smoothstep(.10,.77,vLp.y))*.62;
 col=mix(col,vec3(.10,.085,.065),dirt);
 cR=mix(cR,.83,dirt);cMt*=1.-dirt;cCoat*=1.-dirt;cCoatR=mix(cCoatR,.63,dirt);
}
`;
// Share one physical material per draw. Only painted panels and lamp lenses
// have a clear layer. Preserve Three's normal-derivative specular filtering.
// 燈內起伏只影響底層，外層清漆維持燈罩的平順反光。
const CAR_RELIEF=`
{
 float hx=dFdx(cH),hy=dFdy(cH);
 if(abs(hx)+abs(hy)>1e-9){
   vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);
   float det=dot(sx,r1);
   normal=normalize(abs(det)*normal-sign(det)*(hx*r1+hy*r2));
 }
}
`;
const CAR_FINISH=`
material.clearcoat=cCoat;
material.clearcoatRoughness=min(cCoatR+geometryRoughness,1.);
`;
// Supply radiance before the physical BRDF, so metals retain their tint,
// direct highlights obey shadow maps, and the clear layer conserves energy.
const CAR_ENV=`
{
 vec3 R=transformDirectionByInverseViewMatrix(reflect(-geometryViewDir,geometryNormal),viewMatrix);
 if(uCubeK>.5){
   // Render-target cube cameras already use WebGL face orientation.
   radiance=textureLod(uCube,R,clamp(7.*material.roughness,.8,7.)).rgb;
   // Box-filtered mip levels lack the wide lobe of a rough surface.
   radiance=mix(radiance,iblIrradiance*RECIPROCAL_PI,smoothstep(.13,.85,material.roughness));
   if(cCoat>0.)clearcoatRadiance=textureLod(uCube,R,clamp(7.*material.clearcoatRoughness,.8,7.)).rgb;
 }else{
   // The shared sky PMREM has no road. Attenuate its lower hemisphere.
   float spread=.035+.48*material.roughness*material.roughness;
   radiance*=mix(.32,1.,smoothstep(-spread,spread+.055,R.y));
   clearcoatRadiance*=mix(.20,1.,smoothstep(-.04,.09,R.y));
 }
 float ground=mix(.72,1.,smoothstep(.12,.72,vLp.y));
 iblIrradiance*=mix(ground,1.,step(.5,vWh));
}
`;
function carMaterial(inst,useCube=false){const u={uP1:{value:new T.Color('#c0140f')},uP2:{value:new T.Color('#111')},uLt:{value:new T.Vector4()},uTn:{value:new T.Vector2()},uCube:{value:useCube?GL.cube.texture:null},uCubeK:useCube?GL.cubeReady:{value:0},uDirt:{value:0},uLabels:{value:TX.labels},uLed:{value:TX.led},uLedLen:{value:LED.len},uPlate:{value:inst?TX.plates:null},uTrack:{value:.75},uWM:{value:Array.from({length:8},()=>new T.Matrix4())}};
  if(inst)delete u.uWM;
  const m=new T.MeshPhysicalMaterial({roughness:.5,metalness:0,clearcoat:1,clearcoatRoughness:.155});m.userData.u=u;
  const V=inst?{vp:'attribute vec4 aM;attribute vec3 aH;uniform float uTrack;attribute vec4 aI1,aI2;varying vec4 vM;varying vec3 vLp;varying float vWh;varying vec3 vIc;varying vec4 vIl;flat varying float vPv;',
     vn:`if(aH.z<0.){
       float c=cos(aI2.x),s=sin(aI2.x);
       objectNormal=mix(objectNormal,vec3(c*objectNormal.x+s*objectNormal.z,objectNormal.y,-s*objectNormal.x+c*objectNormal.z),-aH.z);
     }else if(aH.z>.5){float spin=aH.z>2.5?0.:aI1.w;float cw=cos(spin),sw=sin(spin);objectNormal.yz=mat2(cw,sw,-sw,cw)*objectNormal.yz;if(aH.z>1.5){float c=cos(aI2.x),s=sin(aI2.x);objectNormal=vec3(c*objectNormal.x+s*objectNormal.z,objectNormal.y,-s*objectNormal.x+c*objectNormal.z);}}`,
     vb:`vM=aM;vLp=position;vWh=aH.z;vIc=aI1.rgb;vPv=floor(aI2.y/8.+.01);vIl=vec4(aI2.y-vPv*8.,aI2.z,aI2.w,0.);
       if(aH.z<0.){
         vec3 pivot=vec3(0.,aH.x,aH.y),q=position-pivot;
         float c=cos(aI2.x),s=sin(aI2.x);
         transformed=mix(position,pivot+vec3(c*q.x+s*q.z,q.y,-s*q.x+c*q.z),-aH.z);
       }else if(aH.z>.5){vec3 q=transformed-vec3(0.,aH.x,aH.y);float a=aH.z>2.5?0.:aI1.w,c=cos(a),s=sin(a);q.yz=vec2(c*q.y-s*q.z,s*q.y+c*q.z);if(aH.z>1.5){float cx=sign(position.x)*uTrack;q.x-=cx;float c2=cos(aI2.x),s2=sin(aI2.x);q=vec3(c2*q.x+s2*q.z,q.y,-s2*q.x+c2*q.z);q.x+=cx;}transformed=q+vec3(0.,aH.x,aH.y);}`}
   :{vp:CARV+'flat varying float vPv;',vn:`if(aW>.5){int wi=int(aW-.5);objectNormal=mat3(uWM[wi])*objectNormal;}
      else if(aW<0.)objectNormal=mix(objectNormal,mat3(uWM[4])*objectNormal,-aW);`,
      vb:`vPv=-1.;vM=aM;vLp=position;vWh=aW;`+CAR_MOVE};
  let fp=LED_CONST+CARF;if(inst)fp=LED_CONST+'#define CARI\n'+CARF.replace('uniform vec3 uP1,uP2;uniform vec4 uLt;uniform vec2 uTn;','varying vec3 vIc;varying vec4 vIl;\n#define uP1 vIc\n#define uP2 vec3(.03)\n#define uLt vec4(vIl.x,vIl.x,vIl.y,0.)\n#define uTn vec2(vIl.z>1.9?1.:vIl.z>.5?vIl.z-.5:0.,vIl.z>1.9?1.:vIl.z<-.5?-vIl.z-.5:0.)\n');
  // Rigid instance transforms. Transpose the rotation to take the camera
  // back to the unrotated body, independent of steering and suspension.
  V.vp+='\nvarying vec3 vCabRay;\n';
  V.vb+='\nmat4 cabModel='+(inst?'modelMatrix*instanceMatrix':'modelMatrix')+
    ';vCabRay=position-(cameraPosition-cabModel[3].xyz)*mat3(cabModel);\n';
  V.vn=CAR_PANEL+V.vn;
  patch(m,{key:'car'+(inst?'I':''),u,...V,nosvf:1,fp,map:'carM(diffuseColor.rgb);',rough:'roughnessFactor=cR;',norm:inst?'':CAR_RELIEF,emi:'metalnessFactor=cMt;totalEmissiveRadiance+=cE;',physical:CAR_FINISH,ibl:CAR_ENV,out:'gl_FragColor.a=1.;'});return m}
function carDepth(u,inst){const d=new T.MeshDepthMaterial({depthPacking:T.BasicDepthPacking});d.onBeforeCompile=s=>{if(u.uWM)s.uniforms.uWM=u.uWM;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aW;uniform mat4 uWM[8];').replace('#include <begin_vertex>','#include <begin_vertex>\n'+CAR_MOVE)};d.customProgramCacheKey=()=>'cardepth';return d}
// 車庫與車流共用 GLB、車身座標、車牌及徽章貼圖。
const CARLIB={},TRL={},TRK=FLEET;
const PARK_MODELS=Object.keys(FLEET).filter(id=>FLEET[id].parkable).map(id=>'park_'+id);
const PARK_COLORS=['#d23a2e','#e9e9e6','#22262b','#3a6fb0','#d7b13a','#6e7478','#7ec0b8'];
for(const d of Object.values(FLEET)){
  d.cols=d.taxi||d.body==='bus'?[d.col]:d.heavy||d.body==='pickup'||d.body==='van'?
    [d.col,'#efefeb','#295b94']:[d.col,d.col,'#eeeef0','#fafaf8','#282a2c','#aeb5ba','#464950','#233651'];
}
const gltfL=()=>{if(!GL.gl){GL.gl=new T.GLTFLoader();GL.gl.setMeshoptDecoder(T.MeshoptDecoder)}return GL.gl};
const parseGLB=async n=>{const b=await asset('cars/'+n+'.glb');return new Promise((r,j)=>gltfL().parse(b,'',r,j))};

// 公車 LED 字幕機。路線與站名依維基百科 2026-12 所列，字形取自 GNU Unifont 16（SIL OFL 1.1）。
const LED_ROUTES=[['307', '板橋前站', '往板橋前站\u3000經由 民生國中・小巨蛋・南京復興站・松江南京站・台北車站\u3000上下車請刷卡'],
  ['307', '莊敬里', '往松山莊敬里\u3000經由 台北車站・松江南京站・南京復興站・小巨蛋・民生國中\u3000上下車請刷卡'],
  ['299', '新莊', '往新莊\u3000經由 永春站・國父紀念館・忠孝敦化站・台北車站・幸福站\u3000上下車請刷卡'],
  ['299', '永春高中', '往永春高中\u3000經由 幸福站・台北車站・忠孝敦化站・國父紀念館・永春站\u3000上下車請刷卡']];
const LED_GLYPHS='000000000182442464A52624224180000 2000000003C4242020C102040407E0000 3000000003C4242021C020242423C0000 7000000007E0202040404080808080000 9000000003C4242423E02020204380000 ・0000000000000000000000000300078007800300000000000000000000000000 上02000200020002000200020003F80200020002000200020002000200FFFE0000 下0000FFFE02000200020002000240022002100208020802000200020002000200 中01000100010001003FF8210821082108210821083FF821080100010001000100 京02000100FFFE000000001FF01010101010101FF0010011101108210445040200 刷00023FC2204220423FD22212221222123FD252525252525293421282020A0204 前101008100820FFFE00003E08224822483E48224822483E48220822082A282410 化0880088008841088109030A030C05080918012801480108210821082107E1000 北044004400440044404487C500460044004400440044004421C42E442443E0400 南01000100FFFE010001007FFC482444444FE4410441045FF44104410441144008 卡0200020003F8020002000200FFFE020002000240022002100208020002000200 台0200020004000820101020087FFC200400001FF010101010101010101FF01010 國00007FFC40A440947FFC40845E94529452A45EA4405446B4591440047FFC4004 孝020002083FD002200240FFFE010002003FE0104020805FFC8080008002800100 小0100010001000100010011101108110421042102410281020100010005000200 山01000100010001002108210821082108210821082108210821083FF800080000 巨00003FF82000200020003FF02010201020103FF020002000200020003FFC0000 幸010001003FF801000100FFFE082004403FF801000100FFFE0100010001000100 往08800840100027FC484008401040304057FC904010401040104010401FFE1000 復0900090011FE22004DFC090411FC310451FC908010FC11081290106011981606 忠010001003FF82108210821083FF8210801000100088848844812481287F00000 念01000100028004400A203118C1060FE000400080010008844892481287F00000 敦10200820FF20003E7E4442447E4400A47E28042808100F10F828084828841102 敬22202220FFA0223E40447F44414481A47D28452845107D10452801280A440482 新100008047F78004022401440FF7E084808487F4808482A484948888828881108 春010001007FFC01003FF80200FFFE082010102FE8C82608200FE0082008200FE0 松1010109010901088FC88112431243A225440544090881084110413FE11021000 板1008101C11E01100FD0011FC3144394455445528912811101110122812441482 橋101811E0104013FEFC88117432523870540055FC91041174115411741104110C 民00003FF82008200820083FF8208020803FFC20802040204024242814300C2004 永0200010000801F00010401087D9005A005400940092011102108C10605000200 江0000200017FC1040804040404840084010401040E040204020402FFE20000000 父044008201010200840240820082004400440028001000280044008203018C006 生01001100110011003FFC21004100810001003FF80100010001000100FFFE0000 由01000100010001003FF821082108210821083FF821082108210821083FF82008 福400023FE2000F9FC1104110421FC30006BFEAA22222223FE2222222223FE2202 站1020082008207E20003E04204420442025FC290429040F04F104410401FC0104 紀1000100021F824084408F808100821F84908FD00050001005502550280FE0000 經100011FE200028924924F248112420924800FDFE042000205420542083FE0000 興00002FEC48244BA4682C4BA44AA46AAC4BA44824FFFE00000820101020084004 莊04400440FFFE044000002420242024203C2007FE0420FC202420242025FC4400 蛋7FFC0104110011F81100290047FE81001FF0111011101FF0110001087FFC2004 請2020102003FEFC2001FC782003FE780001FC790449FC490449FC790449140108 車010001007FFC01003FF8210821083FF8210821083FF80100FFFE010001000100 里00003FF8210821083FF8210821083FF8010001003FF8010001000100FFFE0000 館0820081014FE128229047E7CA2443E44227C3E402040287E24422A42327E2042 高02000100FFFE00000FE0082008200FE000007FFC40044FE4482448244FE4400C';
// 一個像素對應一顆 LED。每條路線兩列：目的地（停留顯示）與跑馬燈；路線號碼放在目的地列的最前面。
const LED={w:1024,row:20,num:28,len:[]};
const ledFont=Object.fromEntries(LED_GLYPHS.split(' ').map(s=>[s[0],s.slice(1)]));
const LED_CONST=(()=>{
  const f=n=>Number(n).toFixed(4),o={LEDROW:LED.row,LEDNUM:LED.num,LEDN:LED_ROUTES.length};let s='';
  for(const k in o)s+=`#define ${k} ${f(o[k])}\n`;
  for(const [k,[at,y,z,w,h]] of [['F',BUS_SIGN.front],['R',BUS_SIGN.rear],['S',BUS_SIGN.side]])s+=`#define BUS${k} ${f(at)},${f(y)},${f(z)}\n#define BUS${k}S ${f(w)},${f(h)}\n`;
  return s;
})();
function ledTexture(){
  const h=LED_ROUTES.length*2*LED.row,D=new Uint8Array(LED.w*h);
  const write=(str,x,y,bold)=>{
    for(const c of str){
      const g=ledFont[c],w=g?g.length/4:c===' '?8:16;
      if(g)for(let r=0;r<16;r++){
        let b=parseInt(g.substr(r*w/4,w/4),16);if(bold)b=b<<1|b;
        for(let i=0;i<=w;i++)if(b>>i&1){const X=x+w-i;if(X<LED.w)D[(y+r)*LED.w+X]=255}
      }
      x+=w+(bold?1:0);
    }
    return x;
  };
  LED_ROUTES.forEach(([no,to,msg],i)=>{
    const y=i*2*LED.row+2;
    write(no,0,y,true);
    LED.len[i*2]=write(to,LED.num+4,y)-LED.num-4;LED.len[i*2+1]=write(msg,0,y+LED.row);
  });
  const t=new T.DataTexture(D,LED.w,h,T.RedFormat,T.UnsignedByteType);
  t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.unpackAlignment=1;t.needsUpdate=true;return t;
}
function fleetAtlas(){
  const c=mkC(384,Math.min(4096,LABEL_ROWS*56)),g=c.getContext('2d');
  g.scale(1,c.height/(64*LABEL_ROWS));
  g.textAlign='center';g.textBaseline='middle';
  function text(i,str,fg,bg,size=51){
    if(bg){g.fillStyle=bg;g.fillRect(0,i*64,384,64)}
    g.save();g.translate(192,i*64+32);
    const plate=i===1||i>=6&&i%3===2;
    if(plate)g.scale(1.56,1);
    g.fillStyle=fg;g.font='900 '+size+'px Arial,sans-serif';
    if(i>5&&i%3===1){g.lineWidth=7;g.strokeStyle='#242c33';g.strokeText(str,0,3,355)}
    if(plate){g.strokeStyle=fg;g.lineWidth=1.6;g.strokeText(str,0,1,217)}
    g.fillText(str,0,1,plate?217:355);g.restore();
  }
  text(1,'TDX-3186','#bc1622','#fff');
  text(3,'T A X I','#161912','#fff9d2');
  text(4,'台 北 市  3186','#8a2318','#ffbc08',43);
  Object.values(FLEET).forEach((d,i)=>{
    const b=d.n.split(' ')[0],first=6+i*3,y=first*64+32;
    g.save();g.translate(192,y);g.scale(.918,1);g.strokeStyle='#e0e4e9';g.lineWidth=3.8;
    const oval=(x,y,w,h)=>{g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);g.stroke()};
    if(b==='Mercedes-Benz'||b==='BMW')g.scale(1.31,1);
    else if(b==='Ford'||b==='Lexus')g.scale(1,.87);
    if(b==='Toyota'){oval(0,0,32,26);oval(0,0,9,25);oval(0,-12,26,10)}
    else if(b==='Mercedes-Benz'){oval(0,0,24,26);for(let a=0;a<6;a+=2){g.beginPath();g.moveTo(0,0);g.lineTo(23*Math.sin(a*PI/3),-24*Math.cos(a*PI/3));g.stroke()}}
    else if(b==='Honda'){g.beginPath();g.roundRect(-30,-24,60,48,12);g.stroke();g.font='900 48px Arial';g.fillStyle='#eef0f0';g.fillText('H',0,3)}
    else if(b==='Ford'){
      g.fillStyle='#143e85';oval(0,0,36,21);g.fill();g.fillStyle='#fff';g.font='italic bold 29px serif';g.fillText('Ford',0,1,59);
    }
    else if(b==='Mazda'){oval(0,0,31,25);g.beginPath();g.moveTo(-29,-12);g.lineTo(0,7);g.lineTo(29,-12);g.stroke()}
    else if(b==='BMW'){
      oval(0,0,25,26);
      for(let a=0;a<4;a++){
        g.beginPath();g.moveTo(0,0);g.arc(0,0,19,a*PI/2,(a+1)*PI/2);g.lineTo(0,0);
        g.fillStyle=a%2?'#169aed':'#fafafa';g.fill();
      }
    }else if(b==='Lexus'){
      oval(0,0,34,26);
      g.beginPath();g.moveTo(4,-25);g.lineTo(-16,5);g.quadraticCurveTo(-19,12,-10,12);
      g.lineTo(29,12);g.lineWidth=6;g.stroke();
    }else if(b==='Volkswagen'){
      oval(0,0,32,26);
      g.beginPath();g.moveTo(-15,-22);g.lineTo(0,-2);g.lineTo(15,-22);
      g.moveTo(-30,-9);g.lineTo(-13,19);g.lineTo(0,2);g.lineTo(13,19);g.lineTo(30,-9);g.stroke();
    }else if(b==='Nissan'){
      oval(0,0,26,24);g.fillStyle='#d4d9df';g.fillRect(-36,-10,72,20);
      g.fillStyle='#111419';g.font='900 16px sans-serif';g.fillText('NISSAN',0,1,66);
    }else if(b==='Tesla'){
      g.beginPath();g.moveTo(-33,-17);g.quadraticCurveTo(0,-30,33,-17);
      g.moveTo(-28,-9);g.quadraticCurveTo(0,-19,28,-9);g.stroke();
      g.fillStyle='#e9ecf0';g.beginPath();g.moveTo(-8,-14);g.lineTo(8,-14);g.lineTo(0,27);g.fill();
    }else{
      const str=b==='Porsche'?'911':b.toUpperCase();
      if(!d.heavy)oval(0,0,29,26);
      g.fillStyle='#e9ecf0';g.font='bold '+(str.length>3?27:42)+'px Arial';g.fillText(str,0,2,56);
    }
    g.restore();text(first+1,b==='Tesla'?'T E S L A':b==='Lexus'?'L E X U S':d.series==='focus'?'FOCUS':d.series==='altis'&&d.id!=='altis'&&i!==Object.keys(FLEET).indexOf('altis')?'ALTIS':d.n.slice(b.length+1).toUpperCase(),'#dee1e5',null,50);
    const prefix=d.bike?(d.ev?'EQA':'MKT'):d.heavy?'KPA':d.ev?'EAC':['BKE','AHD','BCF','BJT'][i%4];
    const number=1000+(4287+i*1373)%9000;
    text(first+2,prefix+'-'+number,d.heavy?'#fff':'#14161a',d.heavy?'#167249':'#f8f9f3');
  });
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,GL.aniso);return t;
}

// Convert quantized attributes once. Hero wheels are local to their pivots;
// instanced traffic keeps absolute positions and a per-vertex rotation axis.
function fleetGeo(o,d,player){
  const s=o.geometry,p=s.attributes.position,q=s.attributes.normal,a=s.attributes._mat,w=s.attributes._wheel;
  const n=p.count,P=new Float32Array(n*3),N=new Int8Array(n*4),A=new Float32Array(n*4);
  const H=new Float32Array(n*(player?1:3)),v=V3(),nm=new T.Matrix3().getNormalMatrix(o.matrixWorld);
  const row=6+3*Object.values(FLEET).indexOf(d);
  const labels={0:-1,1:-1,2:-1,6:row,31:row+1};
  for(let i=0;i<n;i++){
    const wi=w.getX(i);
    v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
    if(wi>10&&d.bike){
      // _WHEEL 11..110 encodes 1..100% fork influence, in bind pose.
      const weight=(10-wi)*.01;
      if(player)H[i]=weight;
      else H.set([d.wh[0][1],d.wh[0][2],weight],i*3);
    }else if(wi){
      const [x,y,z]=d.wh[((wi-1)%4)>>1];
      if(player){v.x-=wi%2?x:-x;v.y-=y;v.z-=z;H[i]=wi}
      else H.set([y,z,d.bike&&wi===2?3:wi<3?2:1],i*3);
    }
    P.set([v.x,v.y,v.z],i*3);
    v.fromBufferAttribute(q,i).applyMatrix3(nm).normalize();N.set([v.x*127,v.y*127,v.z*127,0],i*4);
    const k=a.getW(i),b=a.getZ(i);
    A.set([a.getX(i),a.getY(i),k===16?(labels[b]??b):b,k],i*4);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,4,true));
  g.setAttribute('aM',new T.BufferAttribute(A,4));g.setAttribute(player?'aW':'aH',new T.BufferAttribute(H,player?1:3));
  g.setIndex(s.index);g.computeBoundingSphere();if(player)g.boundingSphere.radius+=1;
  return g;
}
function fleetLamp(g,d){
  const {position:p,aM:a}=g.attributes;
  function center(k){
    const b=new T.Box3(),v=V3();
    for(let i=0;i<p.count;i++)if(a.getW(i)===k&&(d.bike||p.getX(i)>.1))b.expandByPoint(v.fromBufferAttribute(p,i));
    const c=b.getCenter(v);return [d.bike?0:c.x,c.y,k===4?b.max.z:b.min.z];
  }
  return {h:center(4),t:center(5)};
}
async function loadFleetCar(id){
  const d=FLEET[id],{scene}=await parseGLB(id);scene.updateMatrixWorld(true);
  const meshes={};scene.traverse(o=>{if(o.isMesh)meshes[o.name]=o});
  const near=fleetGeo(meshes.near,d,false),far=fleetGeo(meshes.far,d,false);
  const lamp=fleetLamp(near,d);
  TRL[id]={g:[near,far],lamp};
  if(d.parkable)TRL['park_'+id]={
    g:[fleetGeo(meshes.standNear,d,false),fleetGeo(meshes.standFar,d,false)],parked:true
  };
  if(d.play){
    const C=d.wh.flatMap(([x,y,z])=>[V3(x,y,z),V3(-x,y,z)]);
    CARLIB[id]={hi:fleetGeo(meshes.hero,d,true),lo:fleetGeo(meshes.near,d,true),C,lamp};
  }
}
class CarView{constructor(id,o={}){const lib=CARLIB[id];this.id=id;this.def=CARS[id];this.C=lib.C;this.mat=carMaterial(false,!!GL.cube&&o.cube!==false);this.u=this.mat.userData.u;const dm=carDepth(this.u);this.root=new T.Group();this.hi=new T.Mesh(lib.hi,this.mat);this.lo=new T.Mesh(lib.lo,this.mat);for(const m of[this.hi,this.lo]){m.castShadow=true;m.receiveShadow=true;m.customDepthMaterial=dm;this.root.add(m)}this.lo.visible=false;this.setPlate(o.plate||plateOf(id),o.pw);this.setPaint(o.col||this.def.col,o.c2||this.def.c2);GL.scene.add(this.root);this.spin=[0,0,0,0]}
  setPlate(p,w=1024){this.u.uPlate.value?.dispose();this.u.uPlate.value=plateTex(w,Math.round(w*(FLEET[this.id].bike?.55:.4)),g=>drawPlate(g,0,0,g.canvas.width,g.canvas.height,p.s,p.ty))}
  setPaint(a,b){this.u.uP1.value.set(a);if(b)this.u.uP2.value.set(b)}
  // w: 每輪 {sus 相對行程, st 轉向, sp 轉角}
  wheels(w){
    const E=this._e??=new T.Euler(),matrices=this.u.uWM.value;
    for(let i=0;i<4;i++){
      const c=this.C[i],y=c.y+w[i].sus;
      E.set(this.def.bike&&i===1?0:w[i].sp,w[i].st,0,'YXZ');
      matrices[i].makeRotationFromEuler(E).setPosition(c.x,y,c.z);
      // Hero-only calipers ride on the uprights and never spin with the disc.
      if(!this.def.bike)matrices[i+4].makeRotationY(w[i].st).setPosition(c.x,y,c.z);
    }
    if(this.def.bike){
      const c=this.C[1];
      matrices[4].copy(matrices[1]).multiply(this._bind??=new T.Matrix4().makeTranslation(-c.x,-c.y,-c.z));
    }
  }
  dispose(){this.root.removeFromParent();this.hi.customDepthMaterial.dispose();this.u.uPlate.value?.dispose();this.mat.dispose()}}
// 車底接觸陰影
let BLOB=null;function buildBlob(){const g=new T.PlaneGeometry(1,1);g.rotateX(-PI/2);const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-24,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){vec2 d=max(abs(u)-vec2(.62,.80),0.)/vec2(.38,.20);float k=1.-smoothstep(0.,1.,length(d));gl_FragColor=vec4(vec3(1.-.80*k*k),1.);}'});BLOB=new T.InstancedMesh(g,m,90);BLOB.frustumCulled=false;BLOB.count=0;BLOB.renderOrder=5;BLOB.userData.noH=1;GL.scene.add(BLOB)}
// 反射用動態立方體貼圖：每幀更新一面
function initCube(){if(!Q.cube)return;GL.cubeReady={value:0};GL.cube=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});GL.cubeCam=new T.CubeCamera(.6,1600,GL.cube);GL.cubeCam.coordinateSystem=GL.r.coordinateSystem;GL.cubeCam.updateCoordinateSystem();GL.cubeF=0}
function stepCube(pos,hide,all){if(!GL.cube)return;const r=GL.r,cc=GL.cubeCam;if(cc.coordinateSystem!==r.coordinateSystem){cc.coordinateSystem=r.coordinateSystem;cc.updateCoordinateSystem()}cc.position.copy(pos);cc.updateMatrixWorld(true);hide.forEach(h=>h.visible=false);const ws=U.uRefl.value,sh=r.shadowMap.autoUpdate;U.uRefl.value=0;r.shadowMap.autoUpdate=false;const rev=r.capabilities.reversedDepthBuffer;for(const c of cc.children)if(c.reversedDepth!==rev){c._reversedDepth=rev;c.updateProjectionMatrix()}
  for(let k=0;k<(all?6:1);k++){const f=GL.cubeF;GL.cube.texture.generateMipmaps=f===5;r.setRenderTarget(GL.cube,f);r.setClearColor(0,1);r.clear();r.render(GL.scene,cc.children[f]);GL.cubeF=(f+1)%6;if(f===5)GL.cubeReady.value=1}
  U.uRefl.value=ws;r.shadowMap.autoUpdate=sh;hide.forEach(h=>h.visible=true)}
// Parked variants share the commuter bikes' asset and badge atlas.
async function loadTraffic(){
  TX.labels=fleetAtlas();TX.led=ledTexture();TX.plates=plateAtlas();
  await Promise.all(Object.keys(FLEET).map(loadFleetCar));
  for(const id of [...Object.keys(FLEET),...PARK_MODELS]){
    const t=TRL[id],max=t.parked?700:64;
    t.mat=carMaterial(true);
    t.mat.userData.u.uTrack.value=t.parked?0:FLEET[id].wh[0][0];
    t.im=t.g.map(g=>{
      const a=new T.InstancedBufferAttribute(new Float32Array(max*4),4);
      const b=new T.InstancedBufferAttribute(new Float32Array(max*4),4);
      g.setAttribute('aI1',a);g.setAttribute('aI2',b);
      const m=new T.InstancedMesh(g,t.mat,max);
      m.count=0;m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;
      m.userData.noH=1;GL.scene.add(m);
      return {m,a,b,max};
    });
  }
}
// 收集每幀要畫的車流實例
const TRQ={begin(){for(const k in TRL)for(const i of TRL[k].im)i.m.count=0},
  add(id,M,col,spin,steer,head,brake,turn,dist,pv=0){const t=TRL[id];const p=t.pl??=PAT.o[plateType(FLEET[id.replace('park_','')])];const l=dist>(t.parked?22:38)?1:0,i=t.im[l],n=i.m.count;if(n>=i.max)return;i.m.setMatrixAt(n,M);i.a.setXYZW(n,col.r,col.g,col.b,spin);i.b.setXYZW(n,steer,head+8*(p[0]+pv%p[1]),brake,turn);i.m.count=n+1},
  end(){for(const k in TRL)for(const i of TRL[k].im){i.m.visible=i.m.count>0;if(i.m.count){i.m.instanceMatrix.needsUpdate=i.a.needsUpdate=i.b.needsUpdate=true}}}};
