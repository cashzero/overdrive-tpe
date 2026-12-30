// ───────── 國父紀念館園區、圓山大飯店與山坡、國民革命忠烈祠、北安路沿線 ─────────
// 尺寸依 OSM 輪廓與實景照片；各基地以公尺建模，再整組縮放（國父 .70、圓山 .75、忠烈祠 .62）放進遊戲街廓
const SYX=ktXf(780,357,0,.70),GRX=ktXf(-1302,-2616,-.375,.75),MTX=ktXf(-609,-2531,.166,.62);
// 圓山：平台高 17 m（世界），中軸花園較低，前庭低端 10.2 m，接圓山隧道上方的聯外車道
const GRY=(u,v)=>{if(v<58)return 17;const t=clamp((v-58)/92),a=lerp(17,10.2,clamp((v-58)/76)),c=v<84?lerp(17,12.2,(v-58)/26):lerp(12.2,10.2,clamp((v-84)/50));const q=clamp((Math.abs(u)-28)/12);return lerp(c,a,q*q*(3-2*q))};
ktGrade(GRX,[[-60,-34],[60,-34],[60,62],[52,100],[40,150],[-30,152],[-58,100]],GRY,16);ktSite(GRX,[[-75,-45],[75,-45],[88,40],[75,150],[-60,165],[-75,60]]);
// 八二三紀念公園與央廣所在：清掉虛構樓房
ktSite(new T.Matrix4(),[[-1240,-2596],[-1190,-2636],[-1140,-2645],[-1140,-2557],[-1171,-2531],[-1206,-2531],[-1240,-2546]]);
ktGrade(MTX,[[-50,4],[50,4],[50,-212],[-50,-212]],()=>0,18);ktSite(MTX,[[-54,4],[54,4],[54,-215],[-54,-215]]);
// 北安路沿線：俱樂部、央廣、海軍、七海園區、軍事博物館，多為 2–4 層（OSM building:levels 與街廓用途），不是一般住宅
LMV.push([-756,-2635,-436,-2385,3],[-597.7,-2686.5,-402.7,-2491.5,4],[-326.6,-2565.9,-206.6,-2420.9,3],[-348.8,-2673.6,-228.8,-2583.6,4]);
const KTC='#a39f93',KTC2='#8f8b80';
// ── 國父紀念館
function syHall(){const b=new KB(0,0,0),D=new KB(0,0,0),Y0=2.4,YE=12.6,YT=28,E=50,I=27,hw=16.5,TL='#c07a1e';
  b.c(KTC,.75).t(17,1.2).prism(b.rect(0,0,92,92),0,Y0,{top:b.rect(0,0,91.6,91.6)});b.c('#8d897e',.75).t(2,1.6).cap(b.rect(0,0,91,91),Y0+.02);b.c('#77736a',.85).t(2,1.2).steps(0,0,46+3.4,34,Y0,7,14);for(const s of[-1,1]){b.c('#77736a',.85).t(2,1.2).steps(s*49,0,0,12,Y0,6,14,s*PI/2);b.c(KTC,.7).t(0).box(s*18,0,49.4,1.2,Y0+.9,7.4)}
  // 牆：磚紅面磚、混凝土壁柱；正面中央三層高玻璃門廳
  b.c('#5e2a1e',.8).t(4).prism(b.rect(0,0,74,74),Y0,YE+3,{cap:0});b.c(KTC2,.8).t(0).prism(b.rect(0,0,74.6,74.6),YE-2.2,YE-.4,{cap:0});
  for(let k=0;k<4;k++){b.push(0,Y0,0,k*PI/2);for(let i=0;i<=10;i++){const x=-37+i*7.4;if(k||Math.abs(x)>17)b.c(KTC,.75).t(0).box(x,0,37.1,1.0,YE-Y0-1,.7)}b.c(KTC,.75).box(0,0,37.1,74.4,1.0,.6);b.pop()}
  b.c(KTC2,.8).t(0).prism(b.rect(0,37,33,3),Y0,YT-3.4,{cap:0});b.c('#1c1a17',.18).t(10,2.6).box(0,Y0,38.4,29,18.6,.3);b.c('#5e4a30',.45).t(0);for(let i=0;i<=8;i++)b.box(-14.5+i*3.625,Y0,38.8,.36,17.5,.4);for(const y of[4.4,8.6,13])b.box(0,Y0+y,38.8,29,.4,.4);
  b.c('#14110e',.4).box(0,Y0+15.6,48.3,12.6,2.5,.4);b.text('sys',0,Y0+16.85,48.72,11);
  // 柱：四面混凝土柱列，正面中央六根通高
  const col=(x,z,h,r)=>{b.c(KTC,.7).t(0).lathe(x,Y0,z,[[r*1.12,0],[r*1.02,h*.3],[r*.86,h]],14);b.box(x,Y0+h-.8,z,r*2.9,.9,r*2.9)};
  for(let k=0;k<4;k++){b.push(0,0,0,k*PI/2);for(let i=0;i<13;i++){const x=-43+i*86/12;if(k===0&&Math.abs(x)<hw+1)continue;if(i<12)col(x,43,YE-Y0+.3+(k?0:Math.pow(clamp(1-(Math.abs(x)-hw)/20),2.2)*5),.85)}b.pop()}for(const x of[-14,-8.6,-3.2,3.2,8.6,14])col(x,47,19.2,1.0);
  // 大屋頂：四面凹曲、翼角高翹、頂為平台；正面中央整片掀起
  const sm=t=>t*t*(3-2*t),lift=(k,x)=>{if(k)return 0;const a=Math.abs(x);return a<hw?10.2+.8*Math.pow(a/hw,2):12.2*Math.pow(clamp(1-(a-hw)/27),2.5)},prof=t=>.30*t+.70*t*t,cu=u=>5.4*Math.pow(Math.abs(u),7);
  const XS=[];for(let i=0;i<=12;i++)XS.push(-1+i/12*(1-hw/E));for(const q of[-.98,-.7,-.35,0,.35,.7,.98])XS.push(q*hw/E);for(let i=0;i<=12;i++)XS.push(hw/E+i/12*(1-hw/E));
  for(let k=0;k<4;k++){b.push(0,0,0,k*PI/2);const P=(u,t,dy=0)=>{const e=Math.abs(u),x0=u*(E+4*Math.pow(e,8)*Math.pow(1-t,2)),mid=k===0&&e*E<hw-.01?5.6:0,x=lerp(x0,u*I,t),z=lerp(E+4*Math.pow(e,8)+mid,I,t),l=lift(k,u*E);return[x,YE+l+cu(u)*Math.pow(1-t,1.35)+(YT-YE-l)*prof(t)+dy,z]},cl=p=>[p[0],Math.min(p[1],YT+4),p[2]];const NT=12;
    const seg=k?[XS]:[XS.slice(0,13),XS.slice(13,20),XS.slice(20)];
    for(const S of seg){const R=[];for(let i=0;i<=NT;i++)R.push(S.map(u=>cl(P(u,i/NT))));b.c(TL,.42).t(18,.62).grid(R,(q,i,p)=>[p[0],-q*2.9]);
      for(let j=0;j<S.length-1;j++){const a=P(S[j],0),c=P(S[j+1],0),dn=(p,h,z=0,w=1)=>[p[0]*w,p[1]-h,p[2]-z];b.c(KTC,.8).t(0);b.quad(dn(a,1.5),dn(c,1.5),dn(c,-.35),dn(a,-.35));b.quad(dn(a,-.35),dn(c,-.35),dn(c,-.35,.9),dn(a,-.35,.9));b.quad(dn(a,-.35,.9),dn(c,-.35,.9),dn(c,.2,.9),dn(a,.2,.9));
        // 底板與放射肋
        const iz=p=>[p[0]*.76,p[1]-1.2+(p[1]>YE+7?0:.6),37.4];b.c('#77736a',.9).quad(iz(a),iz(c),dn(c,1.5),dn(a,1.5))}}
    b.c(KTC2,.85).t(0);for(let i=0;i<=26;i++){const u=-.96+i*1.92/26,p=P(u,.0);b.bar([[u*E*.80,p[1]-1.9,38.5],[p[0]*.995,p[1]-1.75,p[2]-.5]],.42,.62)}
    // 翼角與掀起處的混凝土脊，端部上翹成角
    const rib=(u,w,h)=>{const L=[];for(let i=0;i<=NT;i++){const p=P(u,i/NT);L.push([p[0],Math.min(p[1],YT+4)-.3+Math.pow(1-i/NT,9)*1.7,p[2]])}b.c(KTC,.8).t(0).bar(L,w,h);const p=L[0];b.box(p[0],p[1]-1.4,p[2],w*1.25,3.0,1.3,u>.9?PI/4:0)};rib(1,1.7,1.5);if(k===0)for(const s of[-1,1])rib(s*hw/E*1.0,1.7,1.7);b.pop()}
  // 平屋頂與女兒牆
  b.c('#b06a50',.85).t(2,3).cap(b.rect(0,0,I*2,I*2),YT-.1);b.c('#d8d4c8',.75).t(0).box(0,YT-.08,0,12,.2,9);for(let k=0;k<4;k++){b.push(0,0,0,k*PI/2);b.c('#e6e3da',.7).box(0,YT-.3,I,I*2+.8,1.9,.8);b.c(KTC,.8).box(I,YT-.3,I,1.6,3.2,1.6);b.pop()}
  b.wall(b.rect(0,0,92,92),0,18);b.zone(b.rect(0,49,38,9),0,20);b.done();D.done(900)}
function syPark(){const b=new KB(0,0,0),G=new KB(0,0,0),fl=(x0,z0,x1,z1,y)=>b.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]);
  const pave=(x0,z0,x1,z1,y=.1,col='#827f77',pr=1.6)=>{b.c(col,.85).t(2,pr);fl(x0,z0,x1,z1,y)};
  // 館周環道與映池廣場、中軸步道
  pave(-66,-52,66,-46);pave(-66,-46,-46,60);pave(46,-46,66,60);pave(-66,46,66,112,.09);for(const s of[-1,1])pave(s*19-3.5,112,s*19+3.5,142,.09,'#96928a');pave(-66,136,66,142,.1,'#96928a');
  // 館基四周的草皮、綠籬、修剪龍柏
  b.c('#56692f',.95).t(20,1);for(const q of[[-60,-51,60,-46.4],[-52,-46,-46.4,46],[46.4,-46,52,46],[-52,46.4,-19.5,55],[19.5,46.4,52,55]])fl(...q,.16);G.c('#e8f0dc',.8).t(22,1);for(const s of[-1,1]){G.box(s*36,0,55.3,33,.95,.9);G.box(s*52.3,0,4,.9,.95,102);for(let i=0;i<4;i++)ktBush(G,s*(23+i*8.6),51,i%2?ktBall(1.2):ktCone(4.4,1.25),i%2?0:1);for(let i=0;i<9;i++)ktBush(G,s*49.4,-40+i*10,ktCone(3.8+hash2(i,s)*.8,1.1),1);ktFl(G,2).box(s*36,.1,53.4,30,.5,1.9);ktFl(G,3).box(s*36,.1,48.4,30,.5,1.6);G.c('#e8f0dc',.8).t(22,1)}
  // 映池（OSM 輪廓）
  const PD=[[-25.4,84.9],[-16.9,83.9],[-7.5,83.7],[3.6,84.1],[11.9,84.9],[20,86.4],[20.3,88.8],[22.1,90.7],[27.3,91.8],[28.1,99.9],[27.7,110.6],[26.4,118.6],[20.7,119.8],[18.7,123.9],[9.8,124.8],[.5,124.9],[-8.9,124.5],[-17.1,123.9],[-26.7,122.4],[-27.3,119.7],[-30.7,117],[-34.1,116.6],[-34.8,108.5],[-34.5,97.8],[-33.2,89.8],[-27.4,88.7]].map(p=>[(p[0]+3.4)*.90,(p[1]-104.3)*.72+88]);
  b.c('#56692f',.95).t(20,1);fl(-42,64,42,111,.14);ktWater(b,PD,.42,{col:'#34423a',rw:1.5,rh:.45});for(const s of[-1,1]){G.c('#e8f0dc',.8).t(22,1);G.box(0,0,88+s*22.9,83.4,.75,.7);G.box(s*41.6,0,88,.7,.75,45);ktFl(G,2);G.box(0,.1,88+s*21.6,80,.55,1.7);G.box(s*40.3,.1,88,1.7,.55,42);ktFl(G,3);G.box(0,.1,88+s*19.9,74,.48,1.5);G.box(s*38.6,.1,88,1.5,.48,38);G.c('#e8f0dc',.8).t(22,0);G.box(0,0,88+s*18.7,70,.42,.6)}for(const s of[-1,1])for(const e of[-1,1]){ktBush(G,s*35,88+e*16.2,ktCone(4.2,1.4),1);ktBush(G,s*31,88+e*16.8,ktBall(1.1),0);ktBush(G,s*35.6,88+e*12,ktBall(1.2),1)}
  // 中軸花壇：弧形花帶、草坪、旗桿
  b.c('#56692f',.95).t(20,1);fl(-15,113,15,135.5,.15);G.c('#e8f0dc',.8).t(22,0);G.box(0,.05,113.4,30,.6,.8);G.box(0,.05,135.2,30,.6,.8);for(const s of[-1,1])G.box(s*15,.05,124.3,.8,.6,22);for(const[r,st]of[[10,2],[7.6,3],[4.6,2]]){const L=[];for(let i=0;i<=24;i++){const a=i/24*TAU;L.push([Math.sin(a)*r*1.15,.08,124+Math.cos(a)*r*.86])}ktFl(G,st).bar(L,1.5,.5)}
  ktFlag(b,0,124,21);b.wall(b.rect(0,124,2.6,2.6),0,3);
  // 國父銅像小廣場（館西側）
  {const x=-92,z=-8;pave(x-13,z-13,x+13,z+13,.12,'#a5a196',1);b.c('#c9c5b9',.65).t(17,.6).box(x,0,z,8,.6,8).box(x,.6,z,5,.5,5);b.c('#6b3f32',.4).t(9,1).box(x,1.1,z,2.6,3.2,2.6);b.push(x,4.3,z,PI/2);b.c('#3b352b',.42).t(0).loft(0,0,0,[[0,.95,.75,2.6],[.5,.92,.72,2.6],[2.2,.72,.55,2.4],[3.0,.78,.50,2.4],[3.7,.70,.42,2.3],[3.95,.26,.24,2]],18);b.lathe(0,3.95,.02,[[.20,0],[.30,.14],[.34,.36],[.28,.60],[.12,.74],[0,.78]],14);for(const s of[-1,1])b.bar([[s*.72,3.5,.02],[s*.86,2.5,.12],[s*.62,1.85,.42]],.3,.3);b.pop();b.wall(b.rect(x,z,5,5),0,6);G.c('#e8f0dc',.8).t(22,1);for(const s of[-1,1]){G.box(x,0,z+s*12.6,25,.9,.8);G.box(x+s*12.6,0,z+s*7,.8,.9,11)}}
  // 翠湖、島、翠亨亭與步橋（湖岸線依 OSM，位置配合縮短的街廓）
  {const Q=(x,z)=>[(x+124)*.62-131,(z-172)*.62+96],S=[[-188,153.5],[-189,150],[-184,145],[-177,143.5],[-175,137.5],[-168,135.2],[-161,135.3],[-148,141],[-132.5,147.4],[-121,151],[-108,152],[-103,154],[-96,157],[-88,150.6],[-85,144.4],[-80,143.4],[-74,147],[-64,149],[-57,151],[-55.4,154],[-55.3,167],[-57.5,175.3],[-54.9,181.5],[-61,197.3],[-66.3,203.5],[-78,208.7],[-94.9,210],[-107,203],[-119,200.3],[-128,201],[-136.5,199.7],[-145.8,205],[-158,206.7],[-166,209.4],[-177,205.4],[-189,194],[-194,181],[-193,169],[-190,161]].map(p=>Q(...p));
    ktWater(b,S,.16,{col:'#2f4430',rc:'#8d897e',rw:1.1,rh:.55});const R=RNG(31);b.c('#8a857a',.9).t(0);for(let i=0;i<S.length;i++){const a=S[i],c=S[(i+1)%S.length];for(let k=0;k<3;k++){const t=(k+R())/3,r=.5+R()*.6;b.lathe(lerp(a[0],c[0],t),-.05,lerp(a[1],c[1],t),[[r,0],[r*.95,r*.4],[r*.5,r*.8],[0,r*.9]],6,{ry:R()*6})}}
    const isl=(x,z,rx,rz)=>{const p=Q(x,z),P=Array.from({length:14},(_,i)=>{const a=-i/14*TAU;return[p[0]+Math.sin(a)*rx,p[1]+Math.cos(a)*rz]}).reverse();b.c('#8a857a',.9).t(0).prism(P,.02,.42,{cap:0});b.c('#56692f',.95).t(20,1).cap(P,.42);return p};for(const[x,z]of[[-157.5,179],[-182.6,176],[-101.7,191.5]]){const p=isl(x,z,2.6,2.8);ktBush(G,p[0],p[1],[[.3,1.4],[1.2,1.9],[2.4,1.7],[3.2,.9],[3.6,0]],1)}const p=isl(-118.6,183.3,6.4,5.4);
    b.push(p[0],.4,p[1]);D_.push(p[0],.4,p[1]);ktPav(b,D_,{n:4,r:3.5,h:3.3,k:.36});b.pop();D_.pop();
    const br=(A)=>{for(let i=0;i<A.length-1;i++){const a=A[i],c=A[i+1],dx=c[0]-a[0],dz=c[1]-a[1],l=Math.hypot(dx,dz),ry=-Math.atan2(dz,dx);b.c('#b9b5a9',.75).t(2,1).box((a[0]+c[0])/2,.62,(a[1]+c[1])/2,l+1.6,.32,2.0,ry);const nx=-dz/l*.9,nz=dx/l*.9;for(const s of[-1,1]){b.c('#c9c5b9',.7).t(0).bar([[a[0]+nx*s,1.72,a[1]+nz*s],[c[0]+nx*s,1.72,c[1]+nz*s]],.14,.14);const n=Math.max(1,Math.round(l/1.8));for(let k=0;k<=n;k++)b.box(lerp(a[0],c[0],k/n)+nx*s,.9,lerp(a[1],c[1],k/n)+nz*s,.14,.85,.14,ry)}}};
    br([Q(-113.5,149.5),Q(-113.5,161),Q(-117,161),Q(-117,175)]);br([Q(-121,191),Q(-121,196),Q(-126.5,196),Q(-126.5,203.5)])}
  // 光復國小：四樓校舍
  {const wg=(x,z,w,d)=>{b.c('#c9b697',.75).t(5,33+.42).prism(b.rect(x,z,w,d),0,14.6);b.c('#a55a3c',.75).t(0);for(const y of[3.5,7.1,10.7])b.prism(b.rect(x,z,w+.5,d+.5),y,y+.6,{cap:0});b.c('#8f8b80',.8).t(0).prism(b.rect(x,z,w+.6,d+.6),14.4,15.5);b.c('#9a958a',.85).t(2,2).cap(b.rect(x,z,w-.6,d-.6),15.0);b.wall(b.rect(x,z,w,d),0,15)};wg(-148,-42,72,11);wg(-178.5,-13,11,46);wg(-117.5,-13,11,46);b.c('#8f4a35',.9).t(2,3);fl(-171,-34,-125,8,.12);b.c('#d9d4c6',.8).t(0);for(const s of[-1,1])b.box(-148+s*16,.12,-13,.14,.03,34)}
  // 園路
  for(const L of[[[-66,64],[-86,62],[-108,66],[-136,62],[-176,68],[-186,90]],[[-66,64],[-78,82],[-80,104],[-96,122],[-132,124],[-168,122],[-186,100]],[[-66,20],[-76,30],[-98,28],[-124,34],[-176,34]],[[66,-30],[84,-20],[98,10],[92,46],[104,80],[92,112],[66,138]],[[84,-20],[118,-26]],[[92,46],[118,40]]])ktDrape(b,L,3.2,{col:'#9a968c',pr:.8,lift:.12});
  for(const[x,z]of[[-62,58],[62,58],[-45,112],[45,112],[-62,-20],[62,-20],[-98,58],[96,60],[-21,140],[21,140]]){b.c('#3c4644',.4).t(8).lathe(x,0,z,[[.36,0],[.28,.9],[.13,1.2],[.10,6.4],[.3,6.6]],8);b.c('#fff1cc').t(7,1.4).lathe(x,6.6,z,[[.28,0],[.52,.4],[.46,.95],[0,1.2]],10)}
  b.done();G.done(620);D_.done(700);
  const inQ=(x0,z0,x1,z1)=>(u,v)=>u>x0&&u<x1&&v>z0&&v<z1,lake=(u,v)=>{const x=(u+131)/41.5,z=(v-96)/21;return x*x+z*z<1.25},ring=(u,v)=>u>-108&&u<-76&&v>-24&&v<8;
  ktTrees([[-200,-60],[190,-60],[150,75],[142,155],[-206,155]],[[-112,-52,-70,34,9],[-186,38,-70,60,9.5],[-200,60,-186,140,9],[-186,124,-70,140,8.5],[-84,70,-68,124,8.5],[70,-52,122,60,9],[70,60,112,142,9.5],[122,-52,150,20,10]],{no:[lake,ring,inQ(-186,-52,-110,16)],seed:1972});
  {const L=[],R=RNG(5);for(let x=-198;x<112;x+=2)for(let z=36;z<142;z+=2){if(lake(x,z)||x>-67&&x<67)continue;const q=ktW(LB.X,x,z);if(OCC.hit(OCC.circ(q[0],q[1],.75),0,1,'l'))continue;L.push({x:q[0],y:.045,z:q[1],a:R()*TAU,s:1,sy:.7+R()*.6})}ktGrass(L)}}
let D_=null;
function lmSys(){LB.X=new T.Matrix4().makeTranslation(10.5,0,0).multiply(SYX);try{syHall();D_=new KB(0,0,0);syPark()}finally{LB.X=null}}
// ── 圓山大飯店
const KGR={...KTP.palace,col:'#98161a',trim:'#8c1512',beam:'#3f6b5e',hi:'#d5d3c2',cell:'#8c9c84',kou:'#6f8a78',alt:'#93937f',raf:'#7c1a18',sof:'#5e1515',in:'#4a1212',tile:'#a87428',ridge:'#96601c'};
function grHotel(){const y=17/.75,b=new KB(0,0,0,0),D=new KB(0,0,0,0),W=104,Dp=44,P=KGR,F=11,fh=3.95,y0=y+5,yt=y0+F*fh,nx=16,nz=6;b.push(0,0,0);
  b.c('#b9b5a9',.7).t(17,1).prism(b.rect(0,0,W+10,Dp+10),y-6,y+.9);b.c('#a8a498',.7).t(2,1.5).cap(b.rect(0,0,W+9.4,Dp+9.4),y+.92);
  // 退縮的房間牆、落地窗
  b.c('#a98d78',.7).t(0).prism(b.rect(0,0,W-6.6,Dp-6.6),y,yt+3,{cap:0});b.c('#8d8478',.3).t(10,1.9);for(let k=0;k<4;k++){const w=k%2?Dp:W,q=(k%2?W:Dp)/2-3.25;b.push(0,0,0,k*PI/2);b.quad([-w/2+3.6,y+.9,q],[w/2-3.6,y+.9,q],[w/2-3.6,yt,q],[-w/2+3.6,yt,q]);b.pop()}
  // 各層：樓板彩繪邊、紅欄杆、拱形雀替
  for(let f=0;f<=F;f++){const Y=y0+f*fh;b.c('#b7b49f',.65).t(0).prism(b.rect(0,0,W+.2,Dp+.2),Y-1.0,Y,{bot:1});b.c('#4d7a6c',.6).prism(b.rect(0,0,W+.34,Dp+.34),Y-.74,Y-.34,{cap:0});if(f===F)break;for(let k=0;k<4;k++){const w=k%2?Dp:W,q=(k%2?W:Dp)/2,n=k%2?nz:nx;b.push(0,Y,0,k*PI/2);b.c('#cfcbbd',.55).t(0).box(0,.95,q-.15,w,.16,.2).box(0,.12,q-.15,w,.12,.16);D.push(0,Y,0,k*PI/2);D.c('#c9c5b7',.55).t(0);const m=n*7;for(let i=0;i<m;i++)D.box((i+.5)/m*w-w/2,.2,q-.15,.10,.78,.10);
      // 雀替（每間左右各一，成拱形）
      b.c('#c4c1ab',.6).t(0);for(let i=0;i<n;i++){const s=w/n,cx=(i+.5)*s-w/2,hh=fh-1.0;for(const e of[-1,1]){const X=cx+e*s/2,A=[[X,hh],[X,hh-1.2],[X-e*.5,hh-.95],[X-e*1.1,hh-.42],[X-e*1.9,hh-.14],[X-e*1.9,hh]],p=e>0?A:[...A].reverse();for(let j=1;j<p.length-1;j++)b.tri([p[0][0],p[0][1],q-.08],[p[j+1][0],p[j+1][1],q-.08],[p[j][0],p[j][1],q-.08])}}D.pop();b.pop()}}
  // 紅柱通高
  const col=(x,z)=>b.c(P.col,.42).t(0).lathe(x,y+.9,z,[[.95,0],[.95,.5],[.62,.8],[.58,yt-y-1]],12);for(let i=0;i<=nx;i++)for(const s of[-1,1])col(lerp(-W/2,W/2,i/nx),s*Dp/2);for(let i=1;i<nz;i++)for(const s of[-1,1])col(s*W/2,lerp(-Dp/2,Dp/2,i/nz));
  // 下檐、白石欄杆、上層歇山
  const ov=11;ktBeam(b,{w:W+.6,d:Dp+.6,y:yt,h:1.8,P});b.c(P.in,.8).t(0).prism(b.rect(0,0,W-.4,Dp-.4),yt+1.6,yt+12);ktBand(b,D,{w:W+ov*2,d:Dp+ov*2,ov,y:yt+1.8,h:4.4,sp:3.3,P});ktHip(b,D,{w:W+ov*2,d:Dp+ov*2,y:yt+6.4,H:5.2,q:ov+1.5,ov,cu:3.2,k:1.15,P});
  const yb=yt+11.4;b.c('#e6e3da',.6).t(17,.8).prism(b.rect(0,0,W+.4,Dp+.4),yb-.9,yb+.5);{const X=W/2-.3,Z=Dp/2-.3;ktRail(D,[[-X,yb+.5,Z],[X,yb+.5,Z],[X,yb+.5,-Z],[-X,yb+.5,-Z],[-X,yb+.5,Z]],{h:1.5,sp:4})}b.c('#e6e3da',.6).t(0).prism(b.rect(0,0,W-.4,Dp-.4),yb+1.6,yb+1.9,{cap:0});
  const w2=W-7,d2=Dp-7,o2=8.4,yu=yb+8.2;b.c(P.trim,.6).t(10,2).prism(b.rect(0,0,w2,d2),yb,yu+2);ktBand(b,D,{w:w2+o2*2,d:d2+o2*2,ov:o2,y:yu-4.6,h:4.4,sp:3.3,P});ktXie(b,D,{w:w2+o2*2,d:d2+o2*2,y:yu,H:16.5,q:15.5,ov:o2,cu:3,k:1.15,col:P.tile,rc:P.ridge,brd:'#a3190e',eave:ktEv(P,1.15)});
  // 門廊：兩層檐、紅底金字
  {const pw=52,pd=17,pz=Dp/2+8.5;b.push(0,y+.4,pz);D.push(0,y+.4,pz);b.c('#a8a498',.7).t(2,1.5).box(0,-.4,0,pw+4,.55,pd+3);for(const x of[-24.5,-15,-5.6,5.6,15,24.5]){b.c('#c9c5b9',.6).t(0).box(x,0,6.6,2,.7,2);b.c(P.col,.38).cyl(x,.7,6.6,.85,.8,6.0,16)}ktBeam(b,{w:pw,d:pd-2,y:6.4,h:1.3,P});ktBand(b,D,{w:pw+7,d:pd+5,ov:3.6,y:7.7,h:1.8,sp:2.3,P});ktHip(b,D,{w:pw+7,d:pd+5,y:10,H:2.1,q:5,ov:3.6,cu:1.1,k:.55,P});
    b.c('#7c1710',.5).t(0).prism(b.rect(0,0,pw-3,pd-5),10.6,15);b.c('#c79a33',.4);for(const yy of[11.9,14.6])b.box(0,yy,pd/2-2.4,pw-3.4,.14,.1);b.text('grand',0,13.3,pd/2-2.3,14);ktBeam(b,{w:pw-2.6,d:pd-4.6,y:14.9,h:.9,P});ktBand(b,D,{w:pw+3,d:pd+1,ov:3.4,y:15.8,h:1.6,sp:2.3,P});ktHip(b,D,{w:pw+3,d:pd+1,y:17.8,H:4.2,ov:3.4,cu:1.1,k:.55,P});b.pop();D.pop();for(const x of[-24.5,24.5])b.wall(b.rect(x,pz+6.6,2,2),y,y+8)}
  // 山花為藍底金飾（圖集），檐下夜間投光
  b.c('#ffcf8a').t(7,.9).prism(b.rect(0,0,W+1.4,Dp+1.4),yt+1.9,yt+2.05,{cap:0});b.wall(b.rect(0,0,W+10,Dp+10),y-6,yt+40);b.pop();b.done();D.done(1300)}
function grLion(b,x,z,ry,o={}){const y=ktH(x,z),pd=o.ped!==0;b.push(x,y,z,ry);if(pd){b.c('#7d766a',.85).t(17,.6).box(0,-.5,0,3.8,1.1,4.8);b.c('#746d61',.85).box(0,.6,0,3.2,2.2,4.2);b.c('#847d70',.85).t(0).box(0,2.8,0,3.6,.4,4.6)}ktLion(b,0,pd?3.2:0,0,0,{k:.95,s:x<0?-1:1,...o});b.wall(b.rect(0,0,3.8,4.8),-.5,8);b.pop()}
function grPark(){const b=new KB(0,0,0),G=new KB(0,0,0),H=ktH;
  // 前庭與環形車道（OSM service 線形）、入口連絡
  
  // 大階梯：兩道白石梯夾中央花壇
  const yT=H(0,54)+.15,z0=57.5,z1=84,yB=H(17,z1)+.05;for(const s of[-1,1]){const x=s*18;b.c('#c2beb2',.7).t(2,1.4).steps(x,yB,(z0+z1)/2,17,yT-yB,z1-z0,44);for(const e of[-1,1]){const X=x+e*9;b.c('#d9d5c9',.65).t(17,.7);const q=(w,y,z)=>[X+w,y,z];b.quad(q(.5,yB-2,z1),q(.5,yB-2,z0),q(.5,yT+.2,z0),q(.5,yB+.2,z1));b.quad(q(-.5,yB-2,z0),q(-.5,yB-2,z1),q(-.5,yB+.2,z1),q(-.5,yT+.2,z0));b.quad(q(-.5,yB+.2,z1),q(.5,yB+.2,z1),q(.5,yT+.2,z0),q(-.5,yT+.2,z0));b.quad(q(-.5,yB-2,z1),q(.5,yB-2,z1),q(.5,yB+.2,z1),q(-.5,yB+.2,z1));ktRail(b,[[X,yB+.2,z1],[X,yT+.2,z0+.2]],{h:1.3})}ktDrape(b,[[x,84],[s*17,110],[s*15.5,134.2]],9.5,{col:'#c6c2b6',pr:1.2,sm:1,r:.7,lift:.14})}
  b.zone([[-30,56],[30,56],[24,146],[-24,146]].reverse(),0,22);b.zone([[-30,146],[30,146],[30,56],[-30,56]],0,22);
  // 中央花壇：層層綠籬與花帶、花圃橢圓
  for(let i=0;i<6;i++){const z=59+i*4.2,y=H(0,z)-.1;G.c('#e8f0dc',.8).t(22,i%2?1:0).box(0,y,z,16,1.1,1.5);ktFl(G,i%2?2:3).box(0,y,z+2,15,.55,1.9)}for(const s of[-1,1])for(let i=0;i<4;i++)ktBushY(G,s*6.8,61+i*6.2,ktCone(3+hash2(i,s),.95),1);
  for(const[z,rx,rz,st]of[[96,7.6,6.4,2],[112,7.4,7.2,3],[129,7.0,6.6,2]])for(let k=0;k<3;k++){const L=[],q=1-k*.3;for(let i=0;i<=22;i++){const a=i/22*TAU,u=Math.sin(a)*rx*q,v=z+Math.cos(a)*rz*q;L.push([u,H(u,v)+.05+k*.22,v])}(k?ktFl(G,st===2?3-k%2:2+k%2):G.c('#e8f0dc',.8).t(22,0)).bar(L,k?1.6:.9,.6)}for(const z of[104,120.5])for(const u of[-6,0,6])ktBushY(G,u,z,ktBall(1.0),u?1:0);
  // 階前石座與石獅
  {const y=H(0,141);b.c('#77736a',.8).t(2,1.5).prism(b.rect(0,138.6,13,4),y-1.5,y+.55).prism(b.rect(0,137.6,11.8,3),y+.55,y+1.0);b.c('#c79a33',.35).t(0).box(0,y+.02,140.65,3.6,.45,.06)}grLion(b,-8.6,138.2,0);grLion(b,8.6,138.2,0);
  // 南洋杉、修剪大榕球、前庭灌木
  for(const[u,v,h,r]of[[-38,58,19,3.2],[-39,70,14,2.6],[39,58,15,2.8],[32,55,11,2.2],[39,70,13,2.4]])ktBushY(G,u,v,ktCone(h,r),1,'#b9ccb0');for(const s of[-1,1])for(const[v,r]of[[92,3.6],[104,3.2],[117,3.0]])ktBushY(G,s*(v<100?29:27.5),v,ktBall(r),1,'#d4e2c4');for(const s of[-1,1])for(let i=0;i<7;i++)ktBushY(G,s*(24.6-i*.45),88+i*7.6,ktBall(.9),i%2);
  // 後側擋土牆
  ktWall(b,[[-60,-33],[60,-33]],{h:3,col:'#8d8576',tile:'#a8641c'});
  ktTrees([[2,190],[26,190],[26,150],[2,150]],[]);
  // 入口門樓
  b.done();G.done(700);ktRedGate(-4,168,.1,[-16.07,-4.47,4.47,16.07],[[0,8.94,13.5],[-10.27,11.6,11.2],[10.27,11.6,11.2]],{y:H(-4,168)+.1,k:.95,P:{...KGR,col:'#b01a18',beam:'#4a8a7c',kou:'#5f9486',tile:'#bd7820',ridge:'#a8611a'},text:'grand',tw:6.8});grBooth()}
// 牌樓中間門洞的收費亭（白牆黃瓦）與兩側石獅（街景）
function grBooth(){const b=new KB(-4,168,.1,ktH(-4,168)+.1),D=new KB(-4,168,.1,ktH(-4,168)+.1);b.push(0,-.15,0,0,1/.75);D.push(0,-.15,0,0,1/.75);ktBooth(b,D,0,-.4,PI,{L:6.4,col:'#d9b04a'});ktPav(b,D,{n:4,r:1.25,h:2.35,k:.2,y:.15,P:{...KGR,base:'#bdb9ae',col:'#eceae2',tile:'#d3a02c',ridge:'#6f7678'}});b.pop();D.pop();for(const s of[-1,1]){b.c('#a9a499',.8).t(17,.5).box(s*4.47,-.4,3.5,1.9,1.5,3);b.wall(b.rect(s*4.47,3.5,1.9,3),-.4,3.6);ktLion(b,s*4.47,1.1,3.5,0,{k:.55,col:'#8d897f',s})}b.done();D.done(420)}
const ktBushY=(G,x,z,P,st,col)=>{G.push(0,ktH(x,z)-.12,0);ktBush(G,x,z,P,st,col);G.pop()};
// 八二三紀念公園與中央廣播電臺（世界座標，尺寸 .75）
function gr823(){LB.X=ktXf(-1218,-2572,0,.75);const b=new KB(0,0,0),G=new KB(0,0,0);const C=(r,z=0)=>Array.from({length:29},(_,i)=>[Math.sin(i/28*TAU)*r,z+Math.cos(i/28*TAU)*r]);ktDrape(b,C(19),3,{col:'#a5a196',pr:.8,sm:0,cb:0});for(const L of[[[0,19],[2,34]],[[-13.4,13.4],[-20,30]],[[13.4,-13.4],[34,-26]]])ktDrape(b,L,3,{col:'#a5a196',pr:.8,sm:0});
  b.push(0,ktH(0,0),0);b.c('#b9b5a9',.7).t(17,.6).prism(ngon(8,7),-.3,.5).prism(ngon(8,5),.5,1.1);b.c('#d2cec2',.6).t(9,1).prism(b.rect(0,0,3.4,1.6),1.1,9.2,{top:b.rect(0,0,2.7,1.2)});b.c('#6b3f32',.5).t(0).box(0,1.1,0,4.4,1.5,2.4);b.wall(ngon(8,3),0,9);b.pop();for(let i=0;i<10;i++){const a=i/10*TAU+.3;ktBushY(G,Math.sin(a)*10,Math.cos(a)*10,i%2?ktBall(1):ktCone(3,1),i%2?0:1);G.push(0,ktH(0,0),0);ktFl(G,2+i%2).box(Math.sin(a+.31)*8.4,-.05,Math.cos(a+.31)*8.4,3.4,.5,1.2,a+.31);G.pop()}b.done();G.done(500);
  LB.X=ktXf(-1159,-2607,-.16,.75);const c=new KB(0,0,0),wg=(x,z,w,d,h=14.4)=>{const y=0;c.c('#d5cfc0',.7).t(5,33+.42).prism(c.rect(x,z,w,d),y,h);c.c('#8a4a35',.75).t(0);for(const q of[3.6,7.2,10.8])if(q<h)c.prism(c.rect(x,z,w+.4,d+.4),q-.25,q+.25,{cap:0});c.c('#bdb9ad',.75).prism(c.rect(x,z,w+.8,d+.8),h-.2,h+.9);c.c('#8f8b80',.85).t(2,2).cap(c.rect(x,z,w-.6,d-.6),h+.92);c.wall(c.rect(x,z,w,d),0,h)};wg(0,0,17,46);wg(-15,17,15,13);c.c('#b4b8ba',.4).t(8).cyl(0,15,-14,.35,.12,24,8);for(const y of[20,26,32])c.box(0,y,-14,3.2,.14,.14).box(0,y,-14,.14,.14,3.2);c.done()}
// ── 國民革命忠烈祠
const KMT={...KTP.palace,col:'#b01a18',beam:'#41766a',kou:'#6d9a8a',tile:'#bd7820',ridge:'#a8611a',wall:'#d9d4c6',trim:'#2f5f52'},KMG={...KMT,tile:'#2f6a5c',ridge:'#28574c',trim:'#28574c'};
function mtShrine(){const X=LB.X;
  const pal=(x,z,ry,o)=>{const A=new KB(x,z,ry),D=new KB(x,z,ry);ktPalace(A,D,{P:KMT,...o});A.wall(A.rect(0,0,o.w+10*o.k,o.d+11*o.k),0,o.y0+o.hc);A.done();D.done(900)};
  pal(0,-184.5,0,{w:53,d:23,y0:2.8,hc:8.4,nx:11,nz:4,k:.78,sw:12,roof:'hip2',H:9.5});
  pal(0,-126,0,{w:25,d:10,y0:1.6,hc:6.2,nx:5,nz:2,k:.52,sw:6,roof:'hip2',H:5.2});
  for(const s of[-1,1])pal(s*35.5,-149.5,-s*PI/2,{w:22,d:9,y0:1.2,hc:5,nx:5,nz:2,k:.46,sw:4,roof:'xie',H:5});
  // 鐘樓、鼓樓
  for(const s of[-1,1]){const A=new KB(s*31,-97,0),D=new KB(s*31,-97,0);ktPav(A,D,{n:6,r:4.4,h:6.2,k:.5,P:KMG,base:1.2,H:4.4});if(s>0)A.c('#5a5038',.4).t(0).lathe(0,3.4,0,[[1.0,0],[.95,.3],[.7,1.5],[.3,1.9],[0,2]],14);else{A.c('#8c1512',.5).t(0).lathe(0,3,0,[[0,0],[.8,.1],[1.1,.9],[.8,1.7],[0,1.8]],16)}A.done();D.done(700)}
  const b=new KB(0,0,0),G=new KB(0,0,0),fl=(x0,z0,x1,z1,y)=>b.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]);
  b.c('#a9a69c',.8).t(2,1.8);fl(-49,-208,49,2,.1);b.c('#8f7f70',.85).t(2,1.2);for(const s of[-1,1])fl(s*3.2-.5,-118,s*3.2+.5,-2,.13);
  // 廣場兩側草坪、鐘鼓樓前草坪
  for(const s of[-1,1])for(const[z0,z1]of[[-68,-14],[-116,-78]]){const x0=s>0?17:-45,x1=s>0?45:-17;b.c('#56692f',.95).t(20,1);fl(x0,z0,x1,z1,.17);G.c('#e8f0dc',.8).t(22,1);for(const z of[z0,z1])G.box((x0+x1)/2,0,z,28.6,.8,.7);for(const x of[x0,x1])G.box(x,0,(z0+z1)/2,.7,.8,z1-z0);for(let i=0;i<5;i++)ktBush(G,s*18.8,lerp(z0+4,z1-4,i/4),i%2?ktBall(1.1):ktCone(4.2,1.2),i%2?0:1)}
  // 迴廊
  const cor=(x0,z0,x1,z1)=>{const l=Math.hypot(x1-x0,z1-z0),ry=-Math.atan2(z1-z0,x1-x0),A=b;A.push((x0+x1)/2,0,(z0+z1)/2,ry);A.c('#cfccc2',.65).t(17,.5).box(0,0,0,l,.7,6.4);A.c('#d9d4c6',.75).t(0).box(0,.7,0,l,4,.4);const n=Math.max(1,Math.round(l/4));for(let i=0;i<=n;i++)for(const s of[-1,1])A.c(KMT.col,.4).t(0).cyl(-l/2+l*i/n,.7,s*2.5,.26,.25,3.7,10);A.c(KMT.beam,.55).t(6,.5).box(0,4.0,2.5,l,.7,.4).box(0,4.0,-2.5,l,.7,.4);A.c(KMT.tile,.4).t(18,.36);for(const s of[1,-1])A.quad([-s*l/2,4.6,s*4],[s*l/2,4.6,s*4],[s*l/2,6.6,0],[-s*l/2,6.6,0]);A.c(KMT.sof,.8).t(0);A.quad([-l/2,4.55,-4],[l/2,4.55,-4],[l/2,4.55,4],[-l/2,4.55,4]);A.c(KMT.ridge,.45).box(0,6.45,0,l,.5,.5);A.wall(A.rect(0,0,l,6.4),0,4);A.pop()};
  for(const s of[-1,1]){cor(s*19,-126,s*38.6,-126);cor(s*38.6,-129.4,s*38.6,-134.5);cor(s*38.6,-164.5,s*38.6,-198)}
  // 入口側的平房、園牆
  ktWall(b,[[-19,0],[-49,0],[-49,-206],[49,-206],[49,0],[19,0]],{h:2.6,tile:'#a8641c'});
  for(const x of[-13,13])for(const z of[-8,-40,-74]){b.c('#c9c5b9',.65).t(0).lathe(x,0,z,[[.55,0],[.55,.5],[.28,.8],[.24,3.0],[.6,3.2],[.6,3.4]],8);b.c('#fff1cc').t(7,1.2).box(x,3.4,z,.7,.8,.7);b.c('#c9c5b9',.65).t(0).lathe(x,4.2,z,[[.75,0],[.3,.4],[0,.8]],6)}
  b.done();G.done(620);
    ktGate(0,-1,0,[-13.6,-5,5,13.6],[[0,10,3.5,3.4,12.6,3.3],[-9.3,8.6,2.6,2.7,9.6,2.7],[9.3,8.6,2.6,2.7,9.6,2.7]],{k:.72,tile:'#25564a',rc:'#1f473d',panel:'#8c1f18'});
  ktTrees([[-54,6],[-18,6],[-18,34],[18,34],[18,6],[54,6],[54,-214],[-54,-214]],[[21,-66,43,-16,10],[-43,-66,-21,-16,10],[21,-88,43,-79,9],[-43,-88,-21,-79,9],[21,-115,43,-105,9],[-43,-115,-21,-105,9]],{seed:1969})}
function lmGrand(){ktDrives();try{LB.X=GRX;grHotel();grPark();gr823();LB.X=MTX;LMK.fn_='lmMart';mtShrine()}finally{LB.X=null}}
