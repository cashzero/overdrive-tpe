// ───────── 車輛模型與材質 ─────────
const CARS=Object.fromEntries(Object.entries(FLEET).filter(([,d])=>d.play));
const PAINTS=['#c0140f','#e9edf0','#0b57c4','#121417','#d9a21c','#1f7a4d','#e2571e','#6d2bb5','#8f959b','#0fa3a8','#f0c8d2','#3b4a35'];
// ───────── 車牌 ─────────
// 2012 年起的新式號牌：汽車 380×160、機車 260×140（公釐）。字形依實車照片重畫，
// 單位為公釐，字身 43×90；不用 I、O，配發號碼不含 4。
const PGL={0:'M5.2 20Q5.2 5.2 21.5 5.2Q37.8 5.2 37.8 20V70Q37.8 84.8 21.5 84.8Q5.2 84.8 5.2 70Z',1:'M21.5 0V90',2:'M5.2 27V20Q5.2 5.2 21.5 5.2Q37.8 5.2 37.8 21V24Q37.8 32 32.5 41L7 84.8H43',3:'M1 5.2H35L18.5 38Q37.8 38 37.8 57V67Q37.8 84.8 21.5 84.8Q5.2 84.8 5.2 68V63',4:'M31 90V2L5 63H43',5:'M40 5.2H8.6L6.8 41Q12 34 22 34Q37.8 34 37.8 51V67Q37.8 84.8 21.5 84.8Q5.2 84.8 5.2 69V65',6:'M33 0L9.5 44Q5.2 52 5.2 62V66Q5.2 84.8 21.5 84.8Q37.8 84.8 37.8 66V61Q37.8 43 22 43Q12 43 7.4 51',7:'M1 5.2H37L15 90',8:'M21.5 5.2Q35.6 5.2 35.6 18V29Q35.6 42 21.5 42Q7.4 42 7.4 29V18Q7.4 5.2 21.5 5.2ZM21.5 42Q37.8 42 37.8 57V69Q37.8 84.8 21.5 84.8Q5.2 84.8 5.2 69V57Q5.2 42 21.5 42Z',9:'M10 90L33.5 46Q37.8 38 37.8 28V24Q37.8 5.2 21.5 5.2Q5.2 5.2 5.2 24V29Q5.2 47 21 47Q31 47 35.6 39',
A:'M5 90L18.6 4H24.4L38 90M10.5 65H32.5',B:'M9.5 0V90M1 5.2H24Q35.6 5.2 35.6 17V30Q35.6 42 24 42H9.5M24 42Q37.8 42 37.8 56V70Q37.8 84.8 24 84.8H1',C:'M37.8 28V20Q37.8 5.2 21.5 5.2Q5.2 5.2 5.2 20V70Q5.2 84.8 21.5 84.8Q37.8 84.8 37.8 70V62',D:'M9.5 0V90M1 5.2H22Q37.8 5.2 37.8 22V68Q37.8 84.8 22 84.8H1',E:'M42 5.2H5.2V84.8H42M5.2 44H34',F:'M42 5.2H5.2V90M5.2 44H34',G:'M37.8 27V20Q37.8 5.2 21.5 5.2Q5.2 5.2 5.2 20V70Q5.2 84.8 21.5 84.8Q37.8 84.8 37.8 70V50H22',H:'M5.2 0V90M37.8 0V90M5.2 45H37.8',J:'M37.5 0V68Q37.5 84.8 21.3 84.8Q5.2 84.8 5.2 68V61',K:'M5.2 0V90M37.5 0L6 56M17 39L37.5 90',L:'M5.2 0V84.8H42',M:'M4.6 90V0M38.4 90V0M6 3L21.5 48L37 3',N:'M5.2 90V0M37.8 90V0M7 3L36 87',P:'M5.2 90V5.2H23Q37.8 5.2 37.8 20V33Q37.8 48 23 48H5.2',Q:'M5.2 20Q5.2 5.2 21.5 5.2Q37.8 5.2 37.8 20V70Q37.8 84.8 21.5 84.8Q5.2 84.8 5.2 70ZM23 62L41 90',R:'M5.2 90V5.2H23Q37.8 5.2 37.8 20V32Q37.8 46 23 46H5.2M20 46L37.8 90',S:'M37.8 25V20Q37.8 5.2 21.5 5.2Q5.2 5.2 5.2 20V26Q5.2 36 14 41L29 49Q37.8 54 37.8 64V70Q37.8 84.8 21.5 84.8Q5.2 84.8 5.2 70V65',T:'M0 5.2H43M21.5 5.2V90',U:'M5.2 0V68Q5.2 84.8 21.5 84.8Q37.8 84.8 37.8 68V0',V:'M4.8 0L21.5 86L38.2 0',W:'M4.6 0V90M38.4 0V90M6 87L21.5 42L37 87',X:'M5 0L38 90M38 0L5 90',Y:'M4.8 0L21.5 47L38.2 0M21.5 47V90',Z:'M2 5.2H36.4L6.6 84.8H41'};
// 底色、字色、上下帶色、上排字色；n＝車流圖集的列數
const PTY={car:{bg:'#eef2f1',fg:'#17191c',pre:'ABCD',n:3},ev:{bg:'#eef2f1',fg:'#17191c',e:'#17191c',pre:'E',p2:'AB',n:1},evg:{bg:'#eef2f1',fg:'#17191c',band:'#1f7a4c',e:'#f2f5f2',pre:'E',p2:'A',n:1},taxi:{bg:'#eef2f1',fg:'#c9231b',pre:'T',p2:'DE',n:1},truck:{bg:'#1c7a4a',fg:'#f2f5f2',pre:'K',p2:'LPR',n:1},bus:{bg:'#1c7a4a',fg:'#f2f5f2',pre:'K',p2:'KF',n:2},ebus:{bg:'#eef2f1',fg:'#1c7a4a',band:'#1c7a4a',e:'#f2f5f2',pre:'E',p2:'AL',n:1},
 bike:{bg:'#eef2f1',fg:'#17191c',pre:'MNP',s:1,n:2},ebike:{bg:'#eef2f1',fg:'#17191c',e:'#17191c',pre:'E',p2:'MNPQR',s:1,n:1}};
const plateType=d=>d.taxi?'taxi':d.bike?(d.ev?'ebike':'bike'):d.body==='bus'||d.body==='coach'?(d.ev?'ebus':'bus'):d.heavy?'truck':d.ev?'ev':'car';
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
const LABEL_BASE=6+Object.keys(FLEET).length*3;
const SIDE_LABELS=Object.values(FLEET).filter(d=>d.sideText);
const LABEL_ROWS=LABEL_BASE+3*SIDE_LABELS.length;
const sideRow=d=>LABEL_BASE+3*SIDE_LABELS.indexOf(d)+1;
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
const CARF=`varying vec4 vM;varying vec3 vLp;varying float vWh;uniform vec3 uP1,uP2;uniform vec4 uLt;uniform vec2 uTn;uniform samplerCube uCube;uniform float uCubeK,uDirt;uniform sampler2D uLabels,uPlate,uLed;uniform vec2 uLedMeta[LED_CNT];uniform vec2 uLedPool;uniform float uLedPick;uniform vec4 uBusF,uBusR,uBusS;uniform float uBusSH;flat varying float vPv;float cK,cCoat,cCoatR,cR,cMt,cH;vec3 cE;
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
// 字幕機：視線穿過玻璃後與燈板平面求交，所以燈箱有深度；支援多色點陣 LED、分車種路線池與跑馬燈。
vec3 ledAt(vec2 c,float row,float lod){return textureLod(uLed,vec2(c.x,row*LEDROW+3.+c.y)/vec2(textureSize(uLed,0)),lod).rgb;}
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
  base=mix(vec3(.032,.035,.040),vec3(.005),smoothstep(.006,.012,frame));
  if(frame>0.)return vec3(0.);
  float pitch=size.y/10.;
  vec2 cell=vec2(p.x+size.x,size.y-p.y)/pitch-1.;
  float cols=floor(2.*size.x/pitch)-2.;
  float px=max(length(dFdx(cell)),length(dFdy(cell))),blur=smoothstep(.45,1.1,px),lod=clamp(log2(max(px,1.)),0.,2.5);
  vec2 dotUv=fract(cell)-.5;
  float bead=mix(smoothstep(.49,.26,length(dotUv)),.54,blur);
  base=mix(vec3(.006),vec3(.036,.033,.030),bead);
  if(cell.x<0.||cell.x>cols||cell.y<0.||cell.y>18.)return vec3(0.);
  vec2 c=mix(floor(cell)+.5,cell,blur);
  float id=uLedPick>-.5?clamp(floor(uLedPick+.5),0.,LEDN-1.):uLedPool.x+mod(max(vPv,0.),max(uLedPool.y,1.));
  int ii=int(id+.1);
  float row=floor(id+.1)*2.;
  vec2 meta=uLedMeta[ii];
  float numW=meta.x,msgW=meta.y;
  float nCols=min(numW,cols*.46),gap=2.5,area=max(cols-nCols-gap,12.);
  vec3 lit=vec3(0.);
  if(c.x<nCols){
    lit=ledAt(vec2(c.x*(numW/max(nCols,1.)),c.y),row,lod);
  }else if(c.x>nCols+gap){
    float x=c.x-nCols-gap,phase=uLedPick>-.5?0.:vPv*1.73+kind*.65;
    float run=msgW+area+14.,t=mod(uTime+phase,5.5+run/44.);
    if(t<5.5){
      float dstStart=numW+4.,dstSpan=max(LEDSTATIC-dstStart,12.);
      float sx=area>=dstSpan?x-(area-dstSpan)*.5:x*(dstSpan/area);
      if(sx>0.&&sx<dstSpan)lit=ledAt(vec2(dstStart+sx,c.y),row,lod);
    }else{
      float sx=x+floor((t-5.5)*44.)-area;
      if(sx>0.&&sx<msgW)lit=ledAt(vec2(sx,c.y),row+1.,lod);
    }
  }
  // 彩色點陣燈珠，斜看時亮度略降。
  float face=kind<1.5?abs(ray.z):abs(ray.x);
  return lit*bead*(3.6+1.8*uNight)*mix(.38,1.,smoothstep(.12,.68,face));
}
vec3 cabinTint(){
  vec3 ray=normalize(vCabRay);
  float w=vM.x;
  vec3 p=vLp-vec3(0.,vM.y,vM.z);
  bool bus=w>1.13||vM.z>1.85,commercial=vM.z>.53;
  bool highCoach=bus&&vM.y>1.40;
  float roof=highCoach?1.62:bus?(w>1.13?1.44:1.12):commercial?.8:.49;
  // Opposite glass and pillar shadows. Choose the outgoing wall, including
  // at grazing angles where a ray is parallel to one pair of windows.
  float back=bus?-(vM.z*2.+.45):commercial&&vM.z>1.1?-.39:-1.48;
  float tx=(w-sign(ray.x)*p.x)/max(abs(ray.x),.0001);
  float tz=((ray.z>0.?1.03:-back)-sign(ray.z)*p.z)/max(abs(ray.z),.0001);
  vec3 exitPoint=p+ray*max(.0,min(tx,tz));
  float opposite=smoothstep(.0,.086,exitPoint.y)*(1.-smoothstep(roof-.16,roof,exitPoint.y));
  float pillar=bus?abs(fract(exitPoint.z/(highCoach?1.42:1.229))-.5):abs(exitPoint.z+.146);
  opposite*=tx<tz?smoothstep(.048,.091,pillar):1.-smoothstep(w*.69,w*.97,abs(exitPoint.x));
  float dash=0.,seats=0.,headrests=0.;

  float gap=bus?(w>1.13?.74:.60):w*.5;
  float y=highCoach?.62:bus?.44:commercial?.402:.271;
  float pitchZ=highCoach?.92:.84;
  for(int i=0;i<2;i++){
    float x=(i==0?gap:-gap);
    float z=0.;
    if(bus){
      // Seat rows are fixed to the aisle, independent of the pane containing the ray.
      float crossZ=p.z+ray.z*clamp((x-p.x)*ray.x/max(.001,ray.x*ray.x),0.,2.8);
      z=clamp(floor((crossZ+pitchZ*.5)/pitchZ)*pitchZ,back+.3,0.);
    }
    vec3 front=vec3(x,y,z);
    headrests=max(headrests,cabSeat(p,ray,front,vec3(highCoach?.16:.128,highCoach?.13:.097,.078)));
    seats=max(seats,cabSeat(p,ray,front-vec3(.0,highCoach?.37:.318,-.047),vec3(highCoach?.26:.228,highCoach?.38:.319,.128)));
    if(back<-.8){
      vec3 rear=front+vec3(.0,bus?0.:-.045,bus?-pitchZ:-.931);
      headrests=max(headrests,cabSeat(p,ray,rear,vec3(highCoach?.15:.12,highCoach?.12:.084,.072)));
      seats=max(seats,cabSeat(p,ray,rear-vec3(.0,highCoach?.36:.314,-.038),vec3(highCoach?.27:.245,highCoach?.38:.329,.113)));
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
 else if(isC(25.)){ // Smoked carrier behind the optics, with a polished inner lip.
   float edge=min(min(vM.x,1.-vM.x),min(vM.y,1.-vM.y));
   float lip=1.-smoothstep(.01,.073,edge);
   col=mix(vec3(.009,.014,.021),vec3(.124,.139,.161),lip);
   cR=.23;cMt=.64;cCoat=1.;cCoatR=.082;
 }
 else if(isC(26.)){
   // 反射碗的壓紋依鏡面分區，亮帶橫過碗底，避免整圈放射狀明暗線。
   float a=6.2831853*vM.x;
   vec2 uv=vec2(cos(a),sin(a))*(1.-.64*vM.y);
   float row=uv.y*5.,band=cos(6.2831853*row)*(1.-smoothstep(.21,.55,fwidth(row)));
   float silver=.38+.29*smoothstep(-.24,.47,uv.y)+.16*band;
   float lamp=step(18.,vM.z);
   col=vec3(.76,.84,.92)*silver*mix(.58,1.,lamp);
   cH=.00034*band;cR=.21;cMt=.80;cCoat=.87;cCoatR=.075;
   cE=vec3(1.,.79,.48)*uLt.x*lamp*(.21+.82*vM.y)*(.92+.08*band);
 }
 #endif
 else if(isC(4.)&&vM.z>.5){
   // 近景透鏡和車流簡化面共用光色，只有簡化面要補畫外圈與反射碗。
   float shape=vM.z-10.*step(10.,vM.z);
   bool reduced=shape>3.5,panel=shape>6.5;
   float kind=shape-(reduced?3.:0.);
   bool bulb=abs(kind-2.)<.25,led=abs(kind-3.)<.25;
   vec2 uv=vM.xy*2.-1.,q=abs(uv);
   float r=length(uv);
   if(reduced&&led)r=pow(pow(q.x,5.)+pow(q.y,5.),.2);
   if(panel)r=abs(uv.y);
   float opening=reduced&&!panel?(bulb?.30:led?.74:.66):1.;
   float d=r/opening,edge=smoothstep(.70,1.,d);
   float core=1.-smoothstep(.1,led?1.:.86,d);
   float glint=1.-smoothstep(.0,.21,abs(uv.y-.24*opening+.22*uv.x*uv.x));
   vec3 hue=bulb?vec3(1.,.77,.46):vec3(.83,.92,1.);
   vec3 glass=bulb?vec3(.33,.26,.16):led?vec3(.068,.092,.123):vec3(.018,.035,.057);
   col=glass*(.55+.45*edge)+hue*(.085*glint+.022*core);
   cMt=.32;cR=.14;cCoat=1.;cCoatR=.063;
   float light=(led?2.5+3.6*core:1.8+7.6*core)*(1.-.8*edge);
   if(reduced&&!panel){
     float rim=smoothstep(.85,.93,r)*(1.-smoothstep(.96,1.02,r));
     float surround=smoothstep(opening-.03,opening+.06,r);
     float silver=.065+.24*rim+.072*uv.y;
     if(bulb){
       float band=cos(uv.y*31.416)*(1.-smoothstep(.04,.1,fwidth(uv.y)));
       silver=(.25+.13*uv.y+.075*band)*(1.-smoothstep(.84,.94,r))+.085*rim;
       cR=.29;cMt=.65;cCoat=.42;cCoatR=.2;
       col*=.38;
     }
     vec3 reflector=vec3(.76,.84,.92)*silver;
     col=mix(col,reflector,surround);
     light=mix(light,bulb?.78*(1.-smoothstep(.62,.98,r)):.0,surround);
   }
   cE=hue*uLt.x*light;
 }
 else if(isC(4.)){col=vec3(.20,.23,.26);cR=.18;cMt=.43;cCoat=1.;cE=vec3(1.,.94,.85)*uLt.x*3.5;}
 else if((isC(5.)||isC(18.))&&vM.z<-.5){
   float v=clamp(vM.y,0.,1.),edge=sin(3.1415927*v);
   float rib=vM.x*36.;
   float groove=cos(6.2831853*rib)*(1.-smoothstep(.2,.52,fwidth(rib)));
   float guide=(.28+.72*edge)*(.95+.05*groove);
   cR=.19;cCoat=1.;cCoatR=.068;
   if(isC(5.)){
     col=vec3(.36,.004,.006)*(.42+.58*guide);
     cE=vec3(1.,.008,.002)*guide*(uLt.y*.42+uLt.z*2.45);
   }else{
     col=vec3(.54,.62,.70)*(.32+.68*guide);cMt=.38;
     cE=vec3(.83,.92,1.)*guide*(.46+uLt.x*1.14);
   }
 }
 else if(isC(5.)&&vM.z>.5){
   // Juniper's hidden light bar illuminates the reflector below its lip.
   float falloff=smoothstep(.0,.92,vM.y);
   col=mix(vec3(.055,.061,.071),vec3(.024,.019,.02),falloff);
   cR=.33;cMt=.22;cCoat=.48;cCoatR=.19;
   cE=vec3(1.,.009,.002)*falloff*(uLt.y*.63+uLt.z*1.34);
 }
 else if(isC(5.)){// Moulded light guides retain a red edge in daylight.
   col=vec3(.48,.009,.006);cR=.19;cCoat=1.;cCoatR=.115;
   cE=vec3(1.,.006,.002)*(uLt.y*.34+uLt.z*2.1);}
 #ifdef CARI
 else if(isC(34.)){
   // 琥珀色旋轉警示燈。鏡面朝向由圓罩的角度與時間決定，獨立於煞車和方向燈。
   float a=uTime*7.54+vPv*2.4+vM.z;
   float beam=pow(max(0.,dot(vM.xy,vec2(cos(a),sin(a)))),8.);
   col=vec3(.85,.214,.009);cR=.2;cCoat=1.;
   cE=vec3(1.,.31,.012)*(.26+beam*4.5);
 }
 #endif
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
   if(vM.z<50.5)cE=ledBoard(vec3(uBusF.x,uBusF.y,0.),uBusF.zw,0.,col);
   else if(vM.z<51.5)cE=ledBoard(vec3(uBusR.x,uBusR.y,0.),uBusR.zw,1.,col);
   else cE=ledBoard(uBusS.xyz,vec2(uBusS.w,uBusSH),2.,col);
   cR=.09;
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
 else if(isC(18.)){col=vec3(.45,.52,.59);cR=.16;cCoat=1.;cE=col*(.65+uLt.x*1.9);}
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
   // 被動反光片只反射入射光，與煞車及尾燈的電路分離。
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
function carMaterial(inst,useCube=false,drum=null){const u={uP1:{value:new T.Color('#c0140f')},uP2:{value:new T.Color('#111')},uLt:{value:new T.Vector4()},uTn:{value:new T.Vector2()},uCube:{value:useCube?GL.cube.texture:null},uCubeK:useCube?GL.cubeReady:{value:0},uDirt:{value:0},uLabels:{value:TX.labels},uLed:{value:TX.led},uLedMeta:{value:LED.meta},uLedPool:{value:new T.Vector2(0,LED_ROUTES.length)},uLedPick:{value:-1},uBusF:{value:new T.Vector4(BUS_SIGN.front[0],BUS_SIGN.front[1],BUS_SIGN.front[3],BUS_SIGN.front[4])},uBusR:{value:new T.Vector4(BUS_SIGN.rear[0],BUS_SIGN.rear[1],BUS_SIGN.rear[3],BUS_SIGN.rear[4])},uBusS:{value:new T.Vector4(BUS_SIGN.side[0],BUS_SIGN.side[1],BUS_SIGN.side[2],BUS_SIGN.side[3])},uBusSH:{value:BUS_SIGN.side[4]},uPlate:{value:inst?TX.plates:null},uTrack:{value:.75},uWM:{value:Array.from({length:8},()=>new T.Matrix4())}};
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
  // 攪拌筒繞斜軸旋轉。角度取遊戲時間和各車車牌，停等時不隨車輪停止。
  // 33 號只標記筒體，轉換完頂點與法線後仍用普通塗裝材質。
  if(drum){
    u.uDrum={value:new T.Vector3(drum.y,drum.z,drum.slope)};
    V.vp+=`
      uniform vec3 uDrum;
      vec3 spinDrum(vec3 p){
        vec3 axis=normalize(vec3(0.,uDrum.z,-1.));
        float a=uTime*(2.8*6.2831853/60.)+floor(aI2.y/8.+.01)*2.4;
        return p*cos(a)+cross(axis,p)*sin(a)+axis*dot(axis,p)*(1.-cos(a));
      }`;
    V.vn+='\nif(aM.w==33.)objectNormal=spinDrum(objectNormal);';
    V.vb+=`
      if(aM.w==33.){
        vec3 origin=vec3(0.,uDrum.xy);
        transformed=origin+spinDrum(position-origin);
        vLp=transformed;vM.w=3.;
      }`;
  }
  // Rigid instance transforms. Transpose the rotation to take the camera
  // back to the unrotated body, independent of steering and suspension.
  V.vp+='\nvarying vec3 vCabRay;\n';
  V.vb+='\nmat4 cabModel='+(inst?'modelMatrix*instanceMatrix':'modelMatrix')+
    ';vCabRay=position-(cameraPosition-cabModel[3].xyz)*mat3(cabModel);\n';
  // 檢視器可以關閉車漆的額外法線修飾，直接觀察網格的反光連續性。
  const inspect=carMaterial.inspect;
  let out='gl_FragColor.a=1.;';
  if(inspect){
    u.uZebra=inspect.enabled;
    V.vp+='\nuniform bool uZebra;\n';
    fp+='\nuniform bool uZebra;\n';
    V.vn='if(!uZebra){'+CAR_PANEL+'}'+V.vn;
    out+=inspect.fragment;
  }else V.vn=CAR_PANEL+V.vn;
  patch(m,{key:'car'+(inst?'I':'')+(drum?'Drum':'')+(inspect?'Inspect':''),u,...V,nosvf:1,fp,map:'carM(diffuseColor.rgb);',rough:'roughnessFactor=cR;',norm:inst?'':CAR_RELIEF,emi:'metalnessFactor=cMt;totalEmissiveRadiance+=cE;',physical:CAR_FINISH,ibl:CAR_ENV,out});return m}
function carDepth(u,inst){const d=new T.MeshDepthMaterial({depthPacking:T.BasicDepthPacking});d.onBeforeCompile=s=>{if(u.uWM)s.uniforms.uWM=u.uWM;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aW;uniform mat4 uWM[8];').replace('#include <begin_vertex>','#include <begin_vertex>\n'+CAR_MOVE)};d.customProgramCacheKey=()=>'cardepth';return d}
// 車庫與車流共用 GLB、車身座標、車牌及徽章貼圖。
const CARLIB={},TRL={},TRK=FLEET;
const PARK_MODELS=Object.keys(FLEET).filter(id=>FLEET[id].parkable).map(id=>'park_'+id);
const PARK_COLORS=['#d23a2e','#e9e9e6','#22262b','#3a6fb0','#d7b13a','#6e7478','#7ec0b8'];
const BUS_COLS={
  bus:    ['#0a7c7a','#164b8a','#b32624','#d46418','#1c6e44'],
  ebus:   ['#0e8896','#1a8f58','#db6818','#1b5299','#c4282b'],
  minibus:['#1a7d6b','#1e5aa0','#c89a42','#b82924','#d4691c'],
  coach:  ['#144a8e','#0d7a47','#c8381c','#c87414','#6e2248','#2c5d7c'],
  coach3: ['#163a6b','#8f1c2c','#146b54','#2c6a8e','#353c48']
};
for(const [id,d] of Object.entries(FLEET)){
  d.cols=BUS_COLS[id]?BUS_COLS[id]:(d.taxi||d.body==='garbage')?[d.col]:d.body==='semi'?[d.col,'#1a4278','#b5221d','#235c54','#c9ced3','#2a3038']:
    d.heavy||d.body==='pickup'||d.body==='van'?[d.col,'#efefeb','#295b94']:
    [d.col,d.col,'#eeeef0','#fafaf8','#282a2c','#aeb5ba','#464950','#233651'];
}
const gltfL=()=>{if(!GL.gl){GL.gl=new T.GLTFLoader();GL.gl.setMeshoptDecoder(T.MeshoptDecoder)}return GL.gl};
const parseGLB=async n=>{const b=await asset('cars/'+n+'.glb');return new Promise((r,j)=>gltfL().parse(b,'',r,j))};

// 公車與國道客運多色點陣 LED 行先板：依車種分池，不寫死單一路線，字型以 Canvas 2x 超取樣點陣化。
// 每筆格式：[路線編號, 目的地, 跑馬燈訊息, 編號色, 目的地色]
const LED_POOLS={
  city:[
    ['忠孝幹線','蘆洲','往蘆洲\u3000經由 市府轉運站・忠孝復興・台北車站・三重\u3000上下車請刷卡','#36f278','#ffbe2e'],
    ['信義幹線','捷運昆陽站','往捷運昆陽站\u3000經由 中正紀念堂・大安森林公園・台北101\u3000上下車請刷卡','#36f278','#ffbe2e'],
    ['仁愛幹線','五福新村','往五福新村\u3000經由 仁愛敦化・仁愛圓環・台北車站\u3000上下車請刷卡','#36f278','#ffbe2e'],
    ['南京幹線','南港高工','往南港高工\u3000經由 台北車站・松江南京・小巨蛋・麥帥一橋\u3000上下車請刷卡','#36f278','#ffbe2e'],
    ['299','永春高中','往永春高中\u3000經由 新莊・台北車站・忠孝敦化・國父紀念館\u3000上下車請刷卡','#ff5538','#ffbe2e'],
    ['307','板橋前站','往板橋前站\u3000經由 民生國中・小巨蛋・松江南京・台北車站\u3000上下車請刷卡','#ff9d1c','#ffbe2e'],
    ['262','民生社區','往民生社區\u3000經由 永和・中正橋・台北車站・忠孝復興\u3000上下車請刷卡','#ff9d1c','#ffbe2e'],
    ['232','松山車站','往松山車站\u3000經由 三重・忠孝橋・台北車站・忠孝復興\u3000上下車請刷卡','#ff9d1c','#ffbe2e'],
    ['605','台北車站','往台北車站\u3000經由 汐止・南港・松山・忠孝東路\u3000上下車請刷卡','#ff9d1c','#ffbe2e'],
    ['902','麟光','往麟光\u3000經由 榮總・天母・大直・松山機場・敦化南北路\u3000上下車請刷卡','#ff9d1c','#ffbe2e']
  ],
  ebus:[
    ['和平幹線','萬芳社區','往萬芳社區\u3000經由 師大・科技大樓・木柵\u3000純電動低地板公車','#36f278','#f2f7ff'],
    ['承德幹線','捷運市政府','往捷運市政府\u3000經由 北投・士林・圓山・台北車站\u3000純電動公車','#36f278','#f2f7ff'],
    ['內湖幹線','衡陽路','往衡陽路\u3000經由 東湖・內湖科技園區・大直・民權東路\u3000上下車請刷卡','#36f278','#f2f7ff'],
    ['敦化幹線','麟光新村','往麟光新村\u3000經由 建國北路・松山機場・敦化南北路\u3000上下車請刷卡','#36f278','#f2f7ff'],
    ['松江新生幹線','復興南路','往復興南路\u3000經由 行天宮・松江南京・台大\u3000上下車請刷卡','#36f278','#f2f7ff'],
    ['民生幹線','圓環','往圓環\u3000經由 民生社區・民生東路・台北車站\u3000上下車請刷卡','#36f278','#f2f7ff'],
    ['紅5','陽明山','往陽明山\u3000經由 捷運劍潭站・仰德大道・文化大學\u3000上下車請刷卡','#ff4a4a','#ffbe2e'],
    ['藍1','台北車站','往台北車站\u3000經由 汐止・南港展覽館・信義路\u3000上下車請刷卡','#44c2ff','#f2f7ff']
  ],
  mini:[
    ['小15','擎天崗','往擎天崗\u3000經由 捷運劍潭站・仰德大道・冷水坑\u3000上下車請刷卡','#ff9d1c','#ffbe2e'],
    ['小18','聖人瀑布','往聖人瀑布\u3000經由 捷運士林站・故宮博物院・至善路\u3000上下車請刷卡','#ff9d1c','#ffbe2e'],
    ['紅30','故宮博物院','往故宮博物院\u3000經由 捷運士林站・科學教育館\u3000上下車請刷卡','#ff4a4a','#ffbe2e'],
    ['市民小巴1','風櫃嘴','往風櫃嘴\u3000經由 捷運劍潭站・至善路・平等里\u3000上下車請刷卡','#36f278','#ffbe2e'],
    ['108','陽明山遊園','陽明山遊園公車\u3000經由 陽明書屋・竹子湖・小油坑・擎天崗','#44c2ff','#f2f7ff'],
    ['藍5','吳興街','往吳興街\u3000經由 捷運市政府・世貿中心・台北醫學大學','#44c2ff','#ffbe2e']
  ],
  coach:[
    ['1819','桃園機場','台北轉運站 → 桃園國際機場 第一・第二航廈\u3000直達車\u3000請繫安全帶','#ff5238','#f4f8ff'],
    ['1815','金山青年活動中心','台北車站 → 國道1號 → 萬里・野柳・金山\u3000請繫安全帶','#ff9d1c','#ffbe2e'],
    ['1800','基隆車站','市府轉運站 → 國道1號 → 基隆車站\u3000直達車\u3000請繫安全帶','#36f278','#ffbe2e'],
    ['1915','宜蘭・羅東','台北轉運站 → 國道3號甲線 → 礁溪・宜蘭・羅東\u3000請繫安全帶','#ff9d1c','#f4f8ff'],
    ['1960','桃園機場','市府轉運站 → 建國高架 → 國道1號 → 桃園國際機場\u3000請繫安全帶','#44c2ff','#f4f8ff'],
    ['1619','台中朝馬','台北轉運站 → 國道1號 → 台中朝馬・台中車站\u3000請繫安全帶','#36f278','#ffbe2e'],
    ['1610','高雄車站','台北轉運站 → 國道1號 → 岡山・楠梓・高雄車站\u3000請繫安全帶','#36f278','#ffbe2e'],
    ['9005','桃園市府','市府轉運站 → 內湖・堤頂 → 國道1號 → 桃園市政府\u3000請繫安全帶','#ff9d1c','#ffbe2e'],
    ['9025','中壢車站','松山機場 → 台北大學 → 國道1號 → 中壢車站\u3000請繫安全帶','#ff9d1c','#ffbe2e'],
    ['1579','八斗子・海科館','台北圓山 → 南京東路 → 國道1號 → 基隆祥豐・海科館\u3000請繫安全帶','#ff5238','#ffbe2e'],
    ['1816','桃園車站','台北車站 → 啟聰學校 → 國道1號 → 桃園火車站\u3000請繫安全帶','#ff9d1c','#ffbe2e'],
    ['1728','新竹清大','台北轉運站 → 國道1號 → 龍潭・清華大學・新竹轉運站\u3000請繫安全帶','#44c2ff','#f4f8ff']
  ]
};
const LED_ROUTES=[],LED_POOL_RANGE={};
for(const [k,list] of Object.entries(LED_POOLS)){
  LED_POOL_RANGE[k]=[LED_ROUTES.length,list.length];
  for(const r of list)LED_ROUTES.push(r);
}
// 一個像素對應一顆 LED。每條路線兩列：靜態列（路線編號＋置中目的地）與捲動跑馬燈列。
const LED={w:1024,row:24,staticW:148,meta:LED_ROUTES.map(()=>new T.Vector2(36,360))};
const LED_CONST=`#define LEDROW ${LED.row.toFixed(4)}\n#define LEDSTATIC ${LED.staticW.toFixed(4)}\n#define LEDN ${LED_ROUTES.length.toFixed(4)}\n#define LED_CNT ${LED_ROUTES.length}\n`;
function ledTexture(){
  const h=LED_ROUTES.length*2*LED.row,D=new Uint8Array(LED.w*h*4);
  const S=2,cv=mkC(LED.w*S,LED.row*S),g=cv.getContext('2d');
  const font=`700 30px ${typeof F_B!=='undefined'?F_B:'"Noto Sans TC","Microsoft JhengHei",sans-serif'}`;
  const measure=(str)=>{g.font=font;return (g.measureText?.(str)?.width??str.length*26)/S};
  const rasterRow=(rowIdx,drawFn)=>{
    g.clearRect(0,0,cv.width,cv.height);
    drawFn();
    const img=g.getImageData?.(0,0,cv.width,cv.height)?.data;
    if(!img)return;
    const baseY=rowIdx*LED.row;
    for(let y=0;y<LED.row;y++)for(let x=0;x<LED.w;x++){
      let r=0,gr=0,b=0,a=0;
      for(let dy=0;dy<S;dy++)for(let dx=0;dx<S;dx++){
        const k=((y*S+dy)*cv.width+(x*S+dx))*4,al=img[k+3]/255;
        if(al>0){r+=img[k]*al;gr+=img[k+1]*al;b+=img[k+2]*al;a+=al}
      }
      const cov=a/(S*S);
      if(cov<.32)continue;
      const lit=Math.min(1,Math.max(0,(cov-.32)/.42));
      const inv=a>0?1/(a*255):0,o=((baseY+y)*LED.w+x)*4;
      D[o]=Math.min(255,Math.round(Math.pow(r*inv,1.7)*lit*255));
      D[o+1]=Math.min(255,Math.round(Math.pow(gr*inv,1.7)*lit*255));
      D[o+2]=Math.min(255,Math.round(Math.pow(b*inv,1.7)*lit*255));
      D[o+3]=255;
    }
  };
  const drawFit=(str,x0,maxW,col,center=false)=>{
    g.font=font;g.fillStyle=col;g.textBaseline='middle';g.textAlign='left';
    const rawW=measure(str),sc=rawW>maxW?maxW/rawW:1,usedW=rawW*sc;
    const ox=center?x0+(maxW-usedW)*.5:x0;
    g.save();g.translate(ox*S,LED.row*S*.52);g.scale(sc,1);g.fillText(str,0,0);g.restore();
    return usedW;
  };
  const drawMsg=(str,toCol)=>{
    g.font=font;g.textBaseline='middle';g.textAlign='left';
    const parts=str.split(/(直達車|純電動低地板公車|純電動公車|國道1號|國道3號甲線|請繫安全帶|上下車請刷卡|經由|→)/g);
    let x=2;
    for(const p of parts){
      if(!p)continue;
      const hi=/^(直達車|純電動|國道|→)/.test(p)?'#44f584':/^(請繫安全帶|上下車請刷卡|經由)$/.test(p)?'#ff8a24':toCol;
      g.fillStyle=hi;g.fillText(p,x*S,LED.row*S*.52);
      x+=measure(p);
      if(x>=LED.w-6)break;
    }
    return Math.min(x+4,LED.w-4);
  };
  LED_ROUTES.forEach(([no,to,msg,noCol,toCol],i)=>{
    const rawNo=measure(no),numW=Math.max(24,Math.min(60,Math.ceil(rawNo)+3));
    const dstStart=numW+4,dstSpan=LED.staticW-dstStart-2;
    rasterRow(i*2,()=>{
      drawFit(no,1,numW-2,noCol,true);
      drawFit(to,dstStart,dstSpan,toCol,true);
    });
    let msgW=320;
    rasterRow(i*2+1,()=>{msgW=drawMsg(msg,toCol)});
    LED.meta[i].set(numW,Math.ceil(msgW));
  });
  const t=new T.DataTexture(D,LED.w,h,T.RGBAFormat,T.UnsignedByteType);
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
    if(b==='Audi'){g.lineWidth=2.6;for(const x of [-24,-8,8,24])oval(x,0,10.5,11)}
    else if(b==='Toyota'){oval(0,0,32,26);oval(0,0,9,25);oval(0,-12,26,10)}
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
      const str=d.series==='macan'?'GTS':d.series==='carrera'?'911':b.toUpperCase();
      if(!d.heavy)oval(0,0,29,26);
      g.fillStyle='#e9ecf0';g.font='bold '+(str.length>3?27:42)+'px Arial';g.fillText(str,0,2,56);
    }
    g.restore();
    // 中文車斗字樣佔三列，避免複雜筆畫在小尺寸的車標貼圖中糊成一塊。
    if(d.sideText){
      g.save();g.translate(192,sideRow(d)*64+32);g.scale(1,3);
      g.fillStyle='#102d45';g.font='500 52px "Noto Sans TC",sans-serif';
      g.fillText(d.sideText,0,0,362);g.restore();
    }else text(first+1,d.series==='x1'||d.series==='x3'?d.series.toUpperCase():b==='Tesla'?'T E S L A':b==='Lexus'?'L E X U S':d.series==='focus'?'FOCUS':d.series==='altis'&&d.id!=='altis'&&i!==Object.keys(FLEET).indexOf('altis')?'ALTIS':d.n.slice(b.length+1).toUpperCase(),'#dee1e5',null,50);
    const prefix=d.bike?(d.ev?'EQA':'MKT'):d.heavy?'KPA':d.ev?'EAC':['BKE','AHD','BCF','BJT'][i%4];
    const number=1000+(4287+i*1373)%9000;
    text(first+2,prefix+'-'+number,d.heavy?'#fff':'#14161a',d.heavy?'#167249':'#f8f9f3');
  });
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,GL.aniso);return t;
}

// Convert quantized attributes once. Hero wheels are local to their pivots;
// instanced traffic keeps absolute positions and a per-vertex rotation axis.
function fleetGeo(o,d,player,axles=d.wh,noSteer=false){
  const s=o.geometry,p=s.attributes.position,q=s.attributes.normal,a=s.attributes._mat,w=s.attributes._wheel;
  // 近看車漆時保留 GLB 的法線精度，避免緩弧反光被再次量化成階梯。
  // 車流仍使用四位元組法線，與聯結車合併網格的格式一致。
  const precise=player&&o.name==='hero',scale=precise?32767:127;
  const n=p.count,P=new Float32Array(n*3),N=precise?new Int16Array(n*4):new Int8Array(n*4),A=new Float32Array(n*4);
  const H=new Float32Array(n*(player?1:3)),v=V3(),nm=new T.Matrix3().getNormalMatrix(o.matrixWorld);
  const row=6+3*Object.values(FLEET).indexOf(d);
  const labels={0:-1,1:-1,2:-1,6:row,31:d.sideText?sideRow(d):row+1};
  for(let i=0;i<n;i++){
    const wi=w.getX(i);
    v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
    if(wi>10&&d.bike){
      // _WHEEL 11..110 encodes 1..100% fork influence, in bind pose.
      const weight=(10-wi)*.01;
      if(player)H[i]=weight;
      else H.set([axles[0][1],axles[0][2],weight],i*3);
    }else if(wi){
      const [x,y,z]=axles[player?(((wi-1)%4)>>1):((wi-1)>>1)];
      if(player){v.x-=wi%2?x:-x;v.y-=y;v.z-=z;H[i]=wi}
      else H.set([y,z,noSteer?1:d.bike&&wi===2?3:wi<3?2:1],i*3);
    }
    P.set([v.x,v.y,v.z],i*3);
    v.fromBufferAttribute(q,i).applyMatrix3(nm).normalize();N.set([v.x*scale,v.y*scale,v.z*scale,0],i*4);
    const k=a.getW(i),b=a.getZ(i);
    const labelV=k===16&&b===31&&d.sideText?3*a.getY(i)-1:a.getY(i);
    A.set([a.getX(i),labelV,k===16?(labels[b]??b):b,k],i*4);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,4,true));
  g.setAttribute('aM',new T.BufferAttribute(A,4));g.setAttribute(player?'aW':'aH',new T.BufferAttribute(H,player?1:3));
  g.setIndex(s.index);g.computeBoundingSphere();if(player)g.boundingSphere.radius+=1;
  return g;
}
function mergePartGeo(cab,trl,cabOff,trlOff,trlCol){
  const c0=new T.Color(trlCol),n1=cab.attributes.position.count,n2=trl.attributes.position.count,n=n1+n2;
  const P=new Float32Array(n*3),N=new Int8Array(n*4),A=new Float32Array(n*4),H=new Float32Array(n*3);
  const copy=(g,off,v0,bake)=>{
    const p=g.attributes.position.array,nm=g.attributes.normal.array,a=g.attributes.aM.array,h=g.attributes.aH.array,m=p.length/3;
    P.set(p,v0*3);N.set(nm,v0*4);A.set(a,v0*4);H.set(h,v0*3);
    for(let i=0;i<m;i++){
      const j=v0+i;
      P[j*3+2]+=off;
      if(H[j*3+2]>.5)H[j*3+1]+=off;
      if(!bake&&A[j*4+3]===1&&A[j*4]>.5)A[j*4+2]+=off;
      if(bake&&A[j*4+3]===0){A[j*4]=c0.r;A[j*4+1]=c0.g;A[j*4+2]=c0.b;A[j*4+3]=3}
    }
  };
  copy(cab,cabOff,0,false);copy(trl,trlOff,n1,true);
  const i1=cab.index.array,i2=trl.index.array,I=new Uint32Array(i1.length+i2.length);
  I.set(i1,0);for(let i=0;i<i2.length;i++)I[i1.length+i]=i2[i]+n1;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,4,true));
  g.setAttribute('aM',new T.BufferAttribute(A,4));g.setAttribute('aH',new T.BufferAttribute(H,3));
  g.setIndex(new T.BufferAttribute(I,1));g.computeBoundingSphere();return g;
}
function fleetLamp(g,d){
  // 使用車流近景的發光面。主燈優先，避免下方霧燈拉低光暈與照路光源。
  const {position:p,aM:a}=g.attributes,idx=g.index.array;
  const tri=new T.Triangle(),mid=V3(),point=V3();
  function center(k){
    let weight=0,primary=false;
    const mean=V3(),faces=[];
    for(let j=0;j<idx.length;j+=3){
      const i=idx[j];
      if(a.getW(i)!==k)continue;
      const main=k===4&&a.getZ(i)>10;
      if(primary&&!main)continue;
      tri.setFromAttributeAndIndices(p,i,idx[j+1],idx[j+2]);
      tri.getMidpoint(mid);
      if(!d.bike&&mid.x<.1)continue;
      const area=tri.getArea();
      if(area<1e-10)continue;
      if(main&&!primary){primary=true;faces.length=0;weight=0;mean.setScalar(0)}
      faces.push(j);
      mean.addScaledVector(mid,area);weight+=area;
    }
    if(!weight)throw Error(d.n+' 缺少發光面 '+k);
    mean.divideScalar(weight);
    if(d.bike)mean.x=0;
    // 多顆主燈挑選最靠近發光重心的透鏡中央，位置和遠景共用。
    if(primary){
      let best=Infinity;
      for(const j of faces)for(let t=0;t<3;t++){
        const i=idx[j+t];
        if(Math.abs(a.getX(i)-.5)>.001||Math.abs(a.getY(i)-.5)>.001)continue;
        const distance=point.fromBufferAttribute(p,i).distanceToSquared(mean);
        if(distance<best){best=distance;mid.copy(point)}
      }
      if(best<Infinity)return mid.toArray();
    }
    // C 形光條中央可能是空的，將重心投回最近的發光三角面。
    let best=Infinity;
    const anchor=V3();
    for(const j of faces){
      tri.setFromAttributeAndIndices(p,idx[j],idx[j+1],idx[j+2]);
      tri.closestPointToPoint(mean,point);
      const dist=point.distanceToSquared(mean);
      if(dist<best){best=dist;anchor.copy(point)}
    }
    return [d.bike?0:anchor.x,anchor.y,anchor.z];
  }
  return {h:center(4),t:center(5)};
}
// 依連通元件找出機車網格裡的騎士，回傳 頂點編號→是否為騎士。
function bikeRiderMask(geo,d,player){
  const p=geo.attributes.position,am=geo.attributes.aM;
  const aw=player?geo.attributes.aW:null,ah=player?null:geo.attributes.aH;
  const idx=geo.index.array,nv=p.count,par=new Int32Array(nv);
  for(let i=0;i<nv;i++)par[i]=i;
  const find=x=>{while(par[x]!==x){par[x]=par[par[x]];x=par[x]}return x};
  const unite=(a,b)=>{a=find(a);b=find(b);if(a!==b)par[b]=a};
  for(let i=0;i<idx.length;i+=3){unite(idx[i],idx[i+1]);unite(idx[i+1],idx[i+2])}
  const comps=new Map(),fy=d.wh[0][1],fz=d.wh[0][2];
  for(let i=0;i<nv;i++){
    const r=find(i);
    let c=comps.get(r);
    if(!c)comps.set(r,c={x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,z0:1e9,z1:-1e9,w0:1e9,w1:-1e9,denim:false,mat3:true});
    const pv=player?aw.getX(i):ah.getZ(i);
    let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    if(player&&pv===2){y+=fy;z+=fz}
    if(x<c.x0)c.x0=x;if(x>c.x1)c.x1=x;
    if(y<c.y0)c.y0=y;if(y>c.y1)c.y1=y;
    if(z<c.z0)c.z0=z;if(z>c.z1)c.z1=z;
    if(pv<c.w0)c.w0=pv;if(pv>c.w1)c.w1=pv;
    const mk=am.getW(i);
    if(Math.abs(mk-3)>.24)c.mat3=false;
    else{const cr=am.getX(i),cg=am.getY(i),cb=am.getZ(i);if(cr>.015&&cr<.040&&cg>.036&&cg<.058&&cb>.078&&cb<.112)c.denim=true}
  }
  const rider=new Set(),steerVal=player?2:3;
  for(const [r,c] of comps){
    const cx=(c.x0+c.x1)*.5,wx=c.x1-c.x0,wz=c.z1-c.z0;
    const isSleeve=c.w0<-.001;
    const isGlove=c.w0>steerVal-.5&&c.w1<steerVal+.5&&c.mat3&&c.y0>.95&&c.y1<1.10&&c.z0>.33&&c.z1<.48&&Math.abs(cx)>.19&&Math.abs(cx)<.31&&wx<.16;
    const isBody=c.w0>-.5&&c.w1<.5&&(
      (c.y1>.975&&c.z1<.28)||
      c.denim||
      (c.y0>.71&&c.y1>.76&&c.z0>-.45&&c.z1<.16&&wz<.50)||
      (c.y0>.215&&c.y1>.255&&c.y1<.39&&c.z0>-.05&&c.z1<.27&&Math.abs(cx)>.06&&Math.abs(cx)<.215&&wx<.18)
    );
    if(isSleeve||isGlove||isBody)rider.add(r);
  }
  return i=>rider.has(find(i));
}
// 分離出純空車幾何（保留前後輪、龍頭轉向與燈具）；騎士部分由 crash.js 綁骨架使用。
function stripBikeRider(geo,d,player){
  const p=geo.attributes.position,nm=geo.attributes.normal,am=geo.attributes.aM;
  const aw=player?geo.attributes.aW:null,ah=player?null:geo.attributes.aH;
  const idx=geo.index.array,nv=p.count,isRider=bikeRiderMask(geo,d,player);
  const map=new Int32Array(nv).fill(-1),kept=[];
  let cnt=0;
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i],b=idx[i+1],c=idx[i+2];
    if(isRider(a))continue;
    for(const v of [a,b,c])if(map[v]<0)map[v]=cnt++;
    kept.push(map[a],map[b],map[c]);
  }
  const P=new Float32Array(cnt*3),N=new nm.array.constructor(cnt*4),A=new Float32Array(cnt*4);
  const hs=player?1:3,H=new Float32Array(cnt*hs);
  const pa=p.array,na=nm.array,aa=am.array,ha=(player?aw:ah).array;
  for(let i=0;i<nv;i++){
    const j=map[i];if(j<0)continue;
    P[j*3]=pa[i*3];P[j*3+1]=pa[i*3+1];P[j*3+2]=pa[i*3+2];
    N[j*4]=na[i*4];N[j*4+1]=na[i*4+1];N[j*4+2]=na[i*4+2];N[j*4+3]=na[i*4+3];
    A[j*4]=aa[i*4];A[j*4+1]=aa[i*4+1];A[j*4+2]=aa[i*4+2];A[j*4+3]=aa[i*4+3];
    for(let k=0;k<hs;k++)H[j*hs+k]=ha[i*hs+k];
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(P,3));
  g.setAttribute('normal',new T.BufferAttribute(N,4,true));
  g.setAttribute('aM',new T.BufferAttribute(A,4));
  g.setAttribute(player?'aW':'aH',new T.BufferAttribute(H,hs));
  g.setIndex(kept);g.computeBoundingSphere();if(player)g.boundingSphere.radius+=1;
  return g;
}
async function loadFleetCar(id){
  const d=FLEET[id],{scene}=await parseGLB(id);scene.updateMatrixWorld(true);
  const meshes={};scene.traverse(o=>{if(o.isMesh)meshes[o.name]=o});
  if(d.trl){
    const cabWh=d.wh.slice(0,3).map(([x,y,z])=>[x,y,z-d.trl.cabOff]);
    const trlWh=d.wh.slice(3).map(([x,y,z])=>[x,y,z-d.trl.trlOff]);
    const cab=[fleetGeo(meshes.cabNear,d,false,cabWh,false),fleetGeo(meshes.cabFar,d,false,cabWh,false)];
    const parts={cab:{g:cab,track:cabWh[0][0]}};
    const types=d.trl.types||[{id:'dry',cols:d.trl.cols}];
    for(const t of types){
      parts['trl_'+t.id]={g:[fleetGeo(meshes['trl_'+t.id+'_Near'],d,false,trlWh,true),fleetGeo(meshes['trl_'+t.id+'_Far'],d,false,trlWh,true)],track:0};
    }
    const first=parts['trl_'+types[0].id].g;
    const near=mergePartGeo(cab[0],first[0],d.trl.cabOff,d.trl.trlOff,types[0].cols[0]);
    const far=mergePartGeo(cab[1],first[1],d.trl.cabOff,d.trl.trlOff,types[0].cols[0]);
    const lamp=fleetLamp(near,d);
    TRL[id]={g:[near,far],lamp,parts};
    return;
  }
  const near=fleetGeo(meshes.near,d,false),far=fleetGeo(meshes.far,d,false);
  const lamp=fleetLamp(near,d);
  TRL[id]={g:[near,far],lamp};if(meshes.mid)TRL[id].g.push(fleetGeo(meshes.mid,d,false)); // g[2]：停放時的中間級
  if(d.bike)TRL[id].bare=[stripBikeRider(near,d,false),stripBikeRider(far,d,false)];
  if(d.parkable)TRL['park_'+id]={
    g:[fleetGeo(meshes.standNear,d,false),fleetGeo(meshes.standFar,d,false),fleetGeo(meshes.standMid,d,false)],parked:true
  };
  if(d.play){
    const C=d.wh.flatMap(([x,y,z])=>[V3(x,y,z),V3(-x,y,z)]);
    const hi=fleetGeo(meshes.hero,d,true),lo=fleetGeo(meshes.near,d,true);
    CARLIB[id]={hi,lo,C,lamp,...(d.bike?{bare:stripBikeRider(lo,d,true)}:{})};
  }
}
class CarView{constructor(id,o={}){const lib=CARLIB[id];this.id=id;this.def=CARS[id];this.C=lib.C;this.mat=carMaterial(false,!!GL.cube&&o.cube!==false);this.u=this.mat.userData.u;const dm=carDepth(this.u);this.root=new T.Group();this.hi=new T.Mesh(lib.hi,this.mat);this.lo=new T.Mesh(lib.lo,this.mat);for(const m of[this.hi,this.lo]){m.castShadow=true;m.receiveShadow=true;m.customDepthMaterial=dm;this.root.add(m)}this.lo.visible=false;if(lib.bare){this.bare=new T.Mesh(lib.bare,this.mat);this.bare.castShadow=true;this.bare.receiveShadow=true;this.bare.customDepthMaterial=dm;this.bare.visible=false;this.root.add(this.bare)}this.setPlate(o.plate||plateOf(id),o.pw);this.setPaint(o.col||this.def.col,o.c2||this.def.c2);GL.scene.add(this.root);this.spin=[0,0,0,0]}
  setPlate(p,w=1024){this.u.uPlate.value?.dispose();this.u.uPlate.value=plateTex(w,Math.round(w*(FLEET[this.id].bike?.55:.4)),g=>drawPlate(g,0,0,g.canvas.width,g.canvas.height,p.s,p.ty))}
  setPaint(a,b){this.u.uP1.value.set(a);if(b)this.u.uP2.value.set(b)}
  // w: 每輪 {sus 相對行程, st 轉向, sp 轉角}
  wheels(w){
    const E=this._e??=new T.Euler(),matrices=this.u.uWM.value,visLim=this.def.bike?.78:.62;
    for(let i=0;i<4;i++){
      const c=this.C[i],y=c.y+w[i].sus,st=clamp(w[i].st,-visLim,visLim);
      E.set(this.def.bike&&i===1?0:w[i].sp,st,0,'YXZ');
      matrices[i].makeRotationFromEuler(E).setPosition(c.x,y,c.z);
      // Hero-only calipers ride on the uprights and never spin with the disc.
      if(!this.def.bike)matrices[i+4].makeRotationY(st).setPosition(c.x,y,c.z);
    }
    if(this.def.bike){
      const c=this.C[1];
      matrices[4].copy(matrices[1]).multiply(this._bind??=new T.Matrix4().makeTranslation(-c.x,-c.y,-c.z));
    }
  }
  dispose(){this.root.removeFromParent();this.hi.customDepthMaterial.dispose();this.u.uPlate.value?.dispose();this.mat.dispose()}}
// 車底接觸陰影
let BLOB=null;function buildBlob(){const g=new T.PlaneGeometry(1,1);g.rotateX(-PI/2);const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-24,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){vec2 d=max(abs(u)-vec2(.62,.80),0.)/vec2(.38,.20);float k=1.-smoothstep(0.,1.,length(d));gl_FragColor=vec4(vec3(1.-.80*k*k),1.);}'});BLOB=new T.InstancedMesh(g,m,120);BLOB.frustumCulled=false;BLOB.count=0;BLOB.renderOrder=5;BLOB.userData.noH=1;GL.scene.add(BLOB)}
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
    const t=TRL[id],max=t.parked?700:180;
    const mkInst=(g,mat,cap=max)=>{
      const a=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);
      const b=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);
      g.setAttribute('aI1',a);g.setAttribute('aI2',b);
      const m=new T.InstancedMesh(g,mat,cap);
      m.count=0;m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;
      m.userData.noH=1;GL.scene.add(m);
      return {m,a,b,max:cap};
    };
    const fd=t.parked?null:FLEET[id];
    t.mat=carMaterial(true,false,fd?.drum);
    t.mat.userData.u.uTrack.value=t.parked?0:fd.wh[0][0];
    if(fd?.busSign){
      const u=t.mat.userData.u,{front:F,rear:R,side:S}=fd.busSign;
      u.uBusF.value.set(F[0],F[1],F[3],F[4]);
      u.uBusR.value.set(R[0],R[1],R[3],R[4]);
      u.uBusS.value.set(S[0],S[1],S[2],S[3]);
      u.uBusSH.value=S[4];
      const pool=LED_POOL_RANGE[fd.ledPool||'city'];
      if(pool)u.uLedPool.value.set(pool[0],pool[1]);
    }
    t.im=t.g.map(g=>mkInst(g,t.mat));
    if(t.bare)t.bareIm=t.bare.map(g=>mkInst(g,t.mat,48));
    if(t.parts)for(const p of Object.values(t.parts)){
      p.mat=carMaterial(true);p.mat.userData.u.uTrack.value=p.track;
      p.im=p.g.map(g=>mkInst(g,p.mat));
    }
  }
}
// 停放的車輛沒有動作、數量又多，近景只留給緊鄰鏡頭的幾台，其餘改用中間級（汽車車身與近景差約 4 mm）。
// [近景, 中間級] 的最遠距離（公尺），再遠用遠景；依序為汽車、機車。
const PARK_LOD=[[8,28],[6,20]];
const parkLod=(t,dist)=>{const [a,b]=PARK_LOD[+!!t.parked];return dist<a?0:dist<b?2:1};
// 收集每幀要畫的車流實例；park 為停放中的車輛
const TRQ={begin(){for(const k in TRL){for(const i of TRL[k].im)i.m.count=0;if(TRL[k].bareIm)for(const i of TRL[k].bareIm)i.m.count=0;if(TRL[k].parts)for(const p of Object.values(TRL[k].parts))for(const i of p.im)i.m.count=0}},
  add(id,M,col,spin,steer,head,brake,turn,dist,pv=0,park=0){const t=TRL[id];const p=t.pl??=PAT.o[plateType(FLEET[id.replace('park_','')])];const l=(park||t.parked)&&t.im[2]?parkLod(t,dist):dist>38?1:0,i=t.im[l],n=i.m.count;if(n>=i.max)return;i.m.setMatrixAt(n,M);i.a.setXYZW(n,col.r,col.g,col.b,spin);i.b.setXYZW(n,steer,head+8*(p[0]+pv%p[1]),brake,turn);i.m.count=n+1},
  addBare(id,M,col,spin,steer,head,brake,turn,dist,pv=0){const t=TRL[id];const arr=t.bareIm||t.im;const p=t.pl??=PAT.o[plateType(FLEET[id])];const l=dist>38?1:0,i=arr[l],n=i.m.count;if(n>=i.max)return;i.m.setMatrixAt(n,M);i.a.setXYZW(n,col.r,col.g,col.b,spin);i.b.setXYZW(n,steer,head+8*(p[0]+pv%p[1]),brake,turn);i.m.count=n+1},
  addPart(id,pk,M,col,spin,steer,head,brake,turn,dist,pv=0){const t=TRL[id],pt=t.parts[pk];const p=t.pl??=PAT.o[plateType(FLEET[id])];const l=dist>44?1:0,i=pt.im[l],n=i.m.count;if(n>=i.max)return;i.m.setMatrixAt(n,M);i.a.setXYZW(n,col.r,col.g,col.b,spin);i.b.setXYZW(n,steer,head+8*(p[0]+pv%p[1]),brake,turn);i.m.count=n+1},
  end(){const flush=a=>{for(const i of a){i.m.visible=i.m.count>0;if(i.m.count){i.m.instanceMatrix.needsUpdate=i.a.needsUpdate=i.b.needsUpdate=true}}};for(const k in TRL){flush(TRL[k].im);if(TRL[k].bareIm)flush(TRL[k].bareIm);if(TRL[k].parts)for(const p of Object.values(TRL[k].parts))flush(p.im)}}};
