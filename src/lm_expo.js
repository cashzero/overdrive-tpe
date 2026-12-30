// ───────── 花博公園（一）：圓山園區（爭艷館、長廊廣場折板大棚、流行館、集食行樂、圓山公園）、臺北市立美術館、美術園區工地與影像遮蔽區圍籬 ─────────
// 配置取自 2024 年正射影像，立面照街景與照片。基地座標 u 朝東、v 朝南。
// 流行館、北美館為實際尺寸；遊戲的玉門街到中山北路只有約 110 m（實地約 300 m），爭艷館減少重複開間（實地 164×190 m → 105×130 m），看台高度、開間與屋頂照實際。
// 美術園區正在擴建、其東側在正射影像上被遮蔽：兩塊都用工地圍籬包住，裡面不自行編造
{const petal=(g,x,y,r)=>{const C=['#e8412f','#f3a21d','#f6d33a','#6fb63f','#2e8ec9','#c13a8a'];C.forEach((c,i)=>{const a=-PI/2+i/6*TAU;g.fillStyle=c;g.beginPath();g.ellipse(x+Math.cos(a)*r*.52,y+Math.sin(a)*r*.52,r*.50,r*.25,a+.5,0,TAU);g.fill()})};
ltDef('ex_logo',640,190,(g,w,h)=>{petal(g,88,h/2,84);ltFit(g,'花博公園',412,h*.36,430,112,{col:'#fff'});ltFit(g,'TAIPEI EXPO PARK',412,h*.80,430,56,{col:'#fff',ff:LT_AR})});
ltDef('ex_gate',1000,300,(g,w,h)=>{petal(g,110,h*.48,98);ltFit(g,'花博公園',370,h*.38,330,96,{col:'#f1efe9'});ltFit(g,'TAIPEI EXPO PARK',370,h*.74,330,46,{col:'#f1efe9',ff:LT_AR});ltFit(g,'圓山',660,h*.38,210,96,{col:'#e0402c'});ltFit(g,'YUANSHAN GATE',660,h*.74,220,32,{col:'#e0402c',ff:LT_AR});ltFit(g,'2',880,h*.52,220,300,{col:'#e0402c',ff:LT_AR})})}
for(const t of['CROSS','LINK','NEXT'])ltDef('ex_'+t,460,110,(g,w,h)=>ltFit(g,t,w/2,h/2,w*.9,92,{col:'#26282a',ff:LT_AR,ls:12}));
ltDef('ex_16a',620,120,(g,w,h)=>ltFit(g,'TAIPEI',w/2,h/2,w*.96,112,{col:'#f2f6f8',ff:LT_AR,ls:26}));ltDef('ex_16b',480,130,(g,w,h)=>ltFit(g,'2016',w/2,h/2,w*.96,122,{col:'#f2f6f8',ff:LT_AR,ls:20}));
ltPlate('ex_maji','MAJI² 集食行樂','#2a2622','#f4e6c2',{w:520,h:96});
// 流行館外牆：寶特瓶磚，棕銅底、深淺交錯的菱形短線
ltDef('ex_poli',512,512,(g,w,h)=>{const R=RNG(5),C=['#75563c','#836444','#937450','#5c4431','#4a392c','#a08460','#69503a'];g.fillStyle='#6b5039';g.fillRect(0,0,w,h);for(let j=0;j<32;j++)for(let i=0;i<32;i++){const x=i*16+(j&1?8:0),y=j*16,d=Math.sin((i+j*.5)*.9)+Math.sin((i-j*.5)*.9);g.fillStyle=C[Math.floor(clamp((d+2)/4+R.r(-.3,.3),0,.99)*C.length)];g.beginPath();g.moveTo(x+8,y);g.lineTo(x+16,y+8);g.lineTo(x+8,y+16);g.lineTo(x,y+8);g.fill();if(R()<.34){g.strokeStyle=R()<.5?'#2f231a':'#c39a5c';g.lineWidth=2.4;g.beginPath();g.moveTo(x+3,y+4);g.lineTo(x+12,y+13);g.stroke()}}});
ltDef('tf_name',900,150,(g,w,h)=>{ltFit(g,'臺北市立美術館',w/2,h*.38,w*.96,86,{col:'#2b2d2f'});ltFit(g,'TAIPEI FINE ARTS MUSEUM',w/2,h*.82,w*.96,34,{col:'#2b2d2f',ff:LT_AR,wt:700})});

const LYS=new KLot(-1603,-1885,0,[[-43,-175],[-43,-138],[-40.6,-131],[-56.5,20],[-66.5,103],[-69,129.5],[-66.5,132],[54.7,133],[56.4,130.7],[56.4,-73.5],[57,-89.5],[59.4,-115.3],[63.2,-140],[68.3,-163],[71.8,-175]],{seed:210});
// ── 爭艷館：舊中山足球場看台環，中央為展館
function exArena(b,D,G,L){const U0=-53,U1=52,V0=-12,V1=118,RC=34,RG=ktRound(U0,V0,U1,V1,RC,5.2),n=RG.length,W1='#eeece5',at=(i,d)=>{const q=RG[(i+n)%n];return[q.x-q.nx*d,q.z-q.nz*d]};
  L.pave(b,RG.map((_,i)=>at(i,15.5)),'#a39a88',2,1.4,.19);
  const E=i=>{const q=RG[(i+n)%n],m=RG[(i+1)%n],x=(q.x+m.x)/2,z=(q.z+m.z)/2;return x>12||false};
  // 看台台階剖面 [距外牆, 高]
  const ST=[[0,9.5],[3.2,9.5]];for(let k=0;k<9;k++)ST.push([3.2+k*1.35,9.5-(k+1)*.82],[3.2+(k+1)*1.35,9.5-(k+1)*.82]);const dn=ST.at(-1);
  for(let i=0;i<n;i++){const a=RG[i],c=RG[(i+1)%n],w=Math.hypot(c.x-a.x,c.z-a.z),mx=(a.x+c.x)/2,mz=(a.z+c.z)/2,ry=Math.atan2(c.z-a.z<0||c.x-a.x!==0?-(c.z-a.z):0,c.x-a.x),east=E(i);
    // 外牆：下層柱廊與鐵捲門、上層橘牆拱窗、白色檐口與欄杆
    b.c(W1,.75).t(2,2.6);ktStrat(b,RG,i,0,.1,0,10.2);
    b.push(mx,0,mz,ry);
    b.c('#3a3b3a',.5).t(23,.22).box(0,.2,.0,w-1.1,3.1,.05);b.c(W1,.7).t(0).box(-w/2,0,.10,.72,10.2,.5).box(0,3.5,.16,w,.42,.5).box(0,9.3,.18,w,.5,.7);b.c('#c18a5a',.85).t(2,1.1).box(0,3.95,.02,w-.74,5.3,.06);
    ktWin(b,0,5.35,.08,3.5,.85,{fr:'#f3f1ea',gl:'#5a5148',mu:'#f3f1ea',nx:1,s:.32,sill:1,key:0});
    b.c('#f3f1ea',.65).t(0);{const c0=6.2,sp=(t,r0,r1)=>b.tube([[Math.cos(t)*r0,c0+Math.sin(t)*r0,.14],[Math.cos(t)*r1,c0+Math.sin(t)*r1,.14]],.05,4);for(let k=1;k<7;k++)sp(k/7*PI,.6,1.74);const hp=(r,n)=>b.tube(Array.from({length:n+1},(_,k)=>[Math.cos(k/n*PI)*r,c0+Math.sin(k/n*PI)*r,.14]),.05,4);hp(.6,6);hp(1.2,8);for(const x of[-1.17,-.58,0,.58,1.17])b.box(x,5.35,.14,.08,.85,.06)}
    D.push(mx,0,mz,ry);D.c(W1,.7).t(0).box(0,10.95,-.1,w,.14,.26).box(0,9.8,-.1,w,.18,.3);for(let k=0;k<7;k++)D.box((k-3)*w/7,9.95,-.1,.17,1.0,.17);D.box(-w/2,9.8,-.1,.42,1.5,.42);D.pop();b.pop();
    // 看台
    for(let k=0;k<ST.length-1;k++){const p=ST[k],q=ST[k+1];if(p[0]===q[0]){b.c('#8e8a80',.85).t(0);ktStrat(b,RG,i,p[0],q[1],p[0],p[1],1)}else{b.c(k===0?'#b8b3a7':(i%4===0?'#c2beb3':['#7e8a66','#8b9470','#a49c86'][(k+i*3)%3]),.9).t(2,1.2);ktStrat(b,RG,i,p[0],p[1],q[0],q[1])}}
    b.c('#c9c6bd',.8).t(2,1.6);ktStrat(b,RG,i,dn[0],.1,dn[0],dn[1],1);
    // 東半環屋面：上下兩段藍白彩繪
    if(east){const cs=['#a9c6dd','#9dbcd8','#b9d3e4','#8fb1d0'];b.c(cs[i%4],.5).t(23,.6);ktStrat(b,RG,i,-.7,12.2,8.2,10.6);b.c('#dce9ef',.5);ktStrat(b,RG,i,-.7,11.9,-.7,12.2);b.c('#c3dbe6',.5).t(23,.6);ktStrat(b,RG,i,8.0,8.3,15.4,6.0);b.c('#7d8f98',.6).t(0);ktStrat(b,RG,i,8.2,8.2,8.2,10.6,1);ktStrat(b,RG,i,15.4,2.1,15.4,6.0,1);D.c('#dfe6e8',.5).t(0);for(const d of[0,8]){const p=at(i,d);D.box(p[0],9.4,p[1],.22,d?1.2:2.7,.22)}}
    // 西北、北側旗桿
    if(!east&&mz<34){const p=at(i,-.02);D.c('#d5d9da',.35).t(8).cyl(p[0]-RG[i].nx*.3,10.4,p[1]-RG[i].nz*.3,.07,.05,6.4,6)}}
  // 環頭收邊
  for(let i=0;i<n;i++)if(E(i)!==E(i-1)){const f=(d,y)=>{const p=at(i,d);return[p[0],y,p[1]]};b.c('#dce9ef',.5).t(0);for(const s of[0,1]){const Q=[f(-.7,9.5),f(8.2,6),f(8.2,10.6),f(-.7,12.2)],Z=[f(8.2,4),f(15.4,2),f(15.4,6),f(8.0,8.3)];b.quad(...(s?Q:[...Q].reverse()));b.quad(...(s?Z:[...Z].reverse()))}}
  ktTight(b,RG.map(q=>[q.x,q.z]),0,12.2);
  // 屋面大字：由北往南讀，字頭朝東
  const flat=(k,u,v,y,w,sl)=>{b.pushM(new T.Matrix4().makeBasis(V3(0,0,1),V3(Math.cos(sl),Math.sin(sl),0),V3(-Math.sin(sl),Math.cos(sl),0)).setPosition(u,y,v));ltText(b,k,0,0,.05,w,0,.05);b.pop()};
  flat('ex_16a',U1-11.6,34,7.2,24,.31);flat('ex_16b',U1-3.6,64,11.55,20,.18);
  // 西看台長棚：橘紅屋脊帶、酒紅與淺綠相間的屋面
  {const x0=U0-1.6,v0=V0+RC-4,v1=V1-RC+4,m=9,s=(v1-v0)/m;b.c('#e2702a',.45).t(23,.5).quad([x0,15.6,v0],[x0,15.6,v1],[x0+4.2,15.2,v1],[x0+4.2,15.2,v0]);b.c('#b5551c',.5).t(0).quad([x0,14.9,v0],[x0,14.9,v1],[x0,15.6,v1],[x0,15.6,v0]);for(let i=0;i<m;i++){b.c(i%3===1?'#c3cfbf':'#5b2a38',.5).t(23,.5).quad([x0+4.2,15.2,v0+i*s],[x0+4.2,15.2,v0+(i+1)*s],[x0+14.5,14.0,v0+(i+1)*s],[x0+14.5,14.0,v0+i*s])}
   b.c('#a9a69e',.7).t(0).quad([x0,14.8,v1],[x0,14.8,v0],[x0+14.5,13.7,v0],[x0+14.5,13.7,v1]);b.c('#d9d6cd',.6);for(const v of[v0,v1])b.bar([[x0,14.7,v],[x0+14.5,13.6,v]],.4,.9);b.bar([[x0+14.5,13.4,v0],[x0+14.5,13.4,v1]],.3,.7);for(let i=0;i<=m;i++){b.box(x0+3.4,9.3,v0+i*s,.45,5.8,.45);b.box(x0+11.5,4.6,v0+i*s,.35,9.4,.35)}ktTight(b,b.rect(x0+7,(v0+v1)/2,14.6,v1-v0),11,15.7)}
  // 展館：淺青灰鋼板
  {const P=L.rc(-28,14,18,92),A=L.rc(-10,92,26,99.6);b.c('#c3cec6',.55).t(23,.5).prism(P,.1,10.5,{cap:0}).prism(A,.1,7.5,{cap:0});b.c('#b4c8bb',.5).t(23,.7).quad([-28.4,10.6,92.4],[-5,11.8,92.4],[-5,11.8,13.6],[-28.4,10.6,13.6]).quad([-5,11.8,92.4],[18.4,10.6,92.4],[18.4,10.6,13.6],[-5,11.8,13.6]);b.c('#b4c8bb',.5).t(23,.7).cap(ktOff(A,.3),7.6);b.c('#8f9d94',.6).t(0);for(const z of[13.6,92.4])b.prism([[-28.4,z+.05],[18.4,z+.05],[18.4,z-.05],[-28.4,z-.05]],10.0,10.6);for(let i=0;i<9;i++){b.c('#a88f86',.6).t(0).box(-5,11.83,18+i*9,40,.05,.35)}ktFans(b,-14,11.3,40,2,1,{p:2.4,h:1});ktFans(b,8,11.3,66,1,2,{p:2.4,h:1});b.c('#26343a',.12).t(14,.3).box(-5,.2,99.7,20,4,.1);ktCanopy(b,-5,4.4,99.6,24,2.4,'#dfe3e0',.5)}}
// ── 長廊廣場折板大棚：五片鋸齒折板，北緣尖端外挑，淺綠桁架斜柱成對撐起
function exCanopy(b,D,x0,v0,v1){const N=5,W=17.6,F=[[0,6.8,6.2,0],[5.2,6.6,6.1,0],[11.2,10.6,8.4,3.6],[19.4,12.2,9.2,9.2]],th=.95,CR=['#ece6cf','#f0ebd8'],ST=['#a8475a','#9db6c9','#d9d2b2'];
  for(let m=0;m<N;m++){const a=x0+m*W,n=(k,d=0)=>[a+F[k][0],F[k][1]+d,v0-F[k][3]],s=(k,d=0)=>[a+F[k][0],F[k][2]+d,v1];
    for(let k=0;k<3;k++){b.c(CR[k&1],.6).t(23,1.2).quad(s(k),s(k+1),n(k+1),n(k));b.c('#e3dcc0',.7).t(2,2.4).quad(n(k,-th),n(k+1,-th),s(k+1,-th),s(k,-th));b.c('#cfd6cc',.55).t(8,1.1).quad(n(k+1,-th),n(k,-th),n(k),n(k+1)).quad(s(k,-th),s(k+1,-th),s(k+1),s(k))}
    b.quad(n(0,-th),s(0,-th),s(0),n(0));b.quad(s(3,-th),n(3,-th),n(3),s(3));
    // 屋面彩色帶
    for(let q=0;q<5;q++){const t=.12+q*.18,k=q<2?0:q<3?1:2,f=(t0,z)=>{const A=n(k),B=n(k+1),C=s(k),E=s(k+1),p=A.map((v,i)=>lerp(v,B[i],t0)),r=C.map((v,i)=>lerp(v,E[i],t0));return p.map((v,i)=>lerp(v,r[i],z)+(i===1?.04:0))},u=k===0?t*1.6:k===1?.5:(t-.4)*1.7,z0=.15+.1*((q*7+m)%4),z1=z0+.38;D.c(ST[(q+m)%3],.6).t(0).quad(f(u,z1),f(u+.09,z1),f(u+.09,z0),f(u,z0))}
    // 屋面下的鋼梁
    D.c('#e9e4cf',.6).t(0);for(let k=0;k<3;k++)for(let q=0;q<3;q++){const t=(q+.5)/3,A=n(k,-th).map((v,i)=>lerp(v,n(k+1,-th)[i],t)),B=s(k,-th).map((v,i)=>lerp(v,s(k+1,-th)[i],t));D.bar([[A[0],A[1]-.42,A[2]+.3],[B[0],B[1]-.42,B[2]-.3]],.16,.44)}
    for(const z of[.2,.5,.8])for(let k=0;k<3;k++){const A=n(k,-th).map((v,i)=>lerp(v,s(k,-th)[i],z)),B=n(k+1,-th).map((v,i)=>lerp(v,s(k+1,-th)[i],z));D.tube([[A[0],A[1]-.3,A[2]],[B[0],B[1]-.3,B[2]]],.13,5)}
    // 桁架斜柱
    for(const v of[v0+3.5,v1-5]){const t=(v-v0)/(v1-v0),yb=.15,lat=(xa,xb,y1)=>{b.c('#9cc7b1',.5).t(0);const e=.42,P=[];for(const s2 of[-1,1])b.tube([[xa+s2*e*.7,yb,v],[xb+s2*e,y1,v]],.15,6);const n2=9;for(let i=1;i<n2;i++){const r=i/n2,x=lerp(xa,xb,r),y=lerp(yb,y1,r),w=lerp(e*.7,e,r);D.c('#b6d8c6',.5).t(0).box(x,y,v,w*2,.13,.13)}};
      lat(a+8,a+3.6,lerp(F[1][1],F[1][2],t)-th-.35);lat(a+8.8,a+15,lerp(11.4,8.9,t)-th-.35);b.c('#8d8b84',.8).t(0).box(a+8.4,.15,v,2.3,.35,1.0);ktTight(b,b.rect(a+8.4,v,2.3,1),0,2.4)}}
  ktTight(b,b.rect(x0+N*W/2+.9,(v0+v1)/2-1,N*W+1.8,v1-v0+2),5.6,12.2);return b}
// ── 流行館：船形平面，寶特瓶磚外牆，屋頂由南往北升高
function exPav(b,D,L){const P=[[21.2,-51.2],[24.5,-50.6],[29,-52.6],[32.4,-57],[57.4,-139.6],[56.4,-140.8],[30,-139.6],[24.6,-137.6],[21.2,-133.6],[20,-128],[20,-54]],y0=4.6,H=(u,v)=>lerp(15.4,25.6,clamp((-50-v)/90)),B=ktOff(P,-1.9);
  // 玻璃基座：內縮、外撐斜柱
  b.c('#46565a',.12).t(14,.6).prism(B,.1,y0+.4,{cap:0});b.c('#9aa1a2',.5).t(0).prism(ktOff(P,-1.6),.1,.5,{cap:0});for(const s of ktSides(P)){const m=Math.max(1,Math.round(s.l/2.4));for(let i=0;i<m;i++){const t=(i+.5)/m*s.l,u=s.a[0]+s.d[0]*t,v=s.a[1]+s.d[1]*t;D.c('#b9c0c1',.45).t(0).tube([[u-s.n[0]*1.75,.3,v-s.n[1]*1.75],[u-s.n[0]*.25,y0+.1,v-s.n[1]*.25]],.07,5)}}
  b.c('#8a8f8f',.6).t(0).cap(P,y0,-1);
  // 外牆：底色量體＋寶特瓶磚圖樣
  b.c('#665040',.55).t(0);ktSlope(b,P,y0,H,{cap:0});const Tt=7.2;for(const s of ktSides(P)){const m=Math.max(1,Math.round(s.l/Tt)),w=s.l/m,k=Math.min(1,w/Tt);for(let i=0;i<m;i++){const f=t=>[s.a[0]+s.d[0]*t+s.n[0]*.03,s.a[1]+s.d[1]*t+s.n[1]*.03],a=f(i*w),c=f((i+1)*w),ha=H(...a),hc=H(...c);for(let y=y0;y<Math.max(ha,hc)-.05;y+=Tt){const ya=Math.min(ha,y+Tt),yc=Math.min(hc,y+Tt);if(ya<y+.02&&yc<y+.02)break;const A=Math.max(ya,y),C=Math.max(yc,y);ltQuad(b,'ex_poli',[[a[0],y,a[1]],[c[0],y,c[1]],[c[0],C,c[1]],[a[0],A,a[1]]],[[0,0],[k,0],[k,(C-y)/Tt],[0,(A-y)/Tt]],.02)}}}
  // 屋頂：灰色金屬、褐色橫條、白色收邊
  ktLid(b,ktOff(P,-.5),(u,v)=>H(u,v)-.5,{col:'#aeb0ab',t:23,pr:.8,r:.6});b.c('#e9e9e4',.5).t(0);b.bar([...P,P[0]].map(([u,v])=>[u,H(u,v)-.35,v]),.7,.7);
  for(let i=0;i<13;i++){const v=-60-i*6,e0=20.8,e1=lerp(32.4,57.4,(-57-v)/82.6)-1.4;if(e1-e0>2)D.c('#8f7a5e',.7).t(0).bar([[e0,H(0,v)-.46,v],[e1,H(0,v)-.46,v+1.5]],1.5,.06)}
  ktTight(b,P,0,25.6);return P}
function lmExpoYs(){const L=LYS;L.open();L.clear([[20,136],[43,136],[43,126],[20,126]]);const b=L.kb(),D=L.kb(),G=L.kb(),rc=L.rc;
  L.pave(b,L.P,'#8f8e8b',2,.9);
  // 南側、西側、東側綠帶（行道樹、灌木），球場四周走道
  L.pave(b,[[-67.5,121],[-66.4,130.6],[54,131.6],[55,130],[55,121]],'#6a7f49',20,1,.2);
  exArena(b,D,G,L);exCanopy(b,D,-49,-44,-17.5);const PV=exPav(b,D,L);
  L.hedge([[-64,128.6],[22,129.6]],1.1,.9,0,.2);L.hedge([[42.5,129.8],[53,129.8]],1.1,.9,0,.2);L.trees(-62,125.4,20,126.4,8.5,0,95,115);L.trees(44,126.2,53,126.2,8,0,95,110);
  L.flower([[-60,122.6],[22,123.6]],7,{h:.6});
  // 園區大門牌：深棕木紋牆、立體字
  {const u=32,v=127.4;b.c('#3d312a',.75).t(0).box(u,.15,v,17,4.6,.66);for(let k=0;k<11;k++)b.c(['#43362d','#3a2e27','#4a3b31'][k%3],.75).box(u,.17+k*.418,v,17.04,.385,.72);b.c('#2a221d',.7).t(0).box(u,4.75,v,18,.3,1.5);ltSolid(b,'ex_gate',u,2.6,v+.38,14.6,0,.55,.14,5);ktTight(b,b.rect(u,v,17,.8),0,5);L.hedge([[23.4,129.4],[40.6,129.4]],1.2,.8,0,.2)}
  // 西北側綠牆：弧形，紅色波浪植栽帶、葉形圖案與園區標誌
  {const C=[-19,22],R=38.4,f=(a,r,y)=>[C[0]-Math.cos(a)*r,y,C[1]-Math.sin(a)*r],a0=.38,a1=1.42,N=26,hy=8.6,w0=t=>5.6+Math.sin(t*7.4)*.55+t*.6,w1=t=>7.1+Math.sin(t*7.4+.5)*.45+t*.5;
   for(let i=0;i<N;i++){const t0=i/N,t1=(i+1)/N,A=lerp(a0,a1,t0),B=lerp(a0,a1,t1),q=(ya0,ya1,yb0,yb1,r)=>b.quad(f(B,r,yb0),f(A,r,ya0),f(A,r,ya1),f(B,r,yb1)),S=r=>[f(A,r,0),f(B,r,0)];
     ktFl(b,1);b.k=[1.45,1.18,.9,.85];q(.15,w0(t0),.15,w0(t1),R);q(w1(t0),hy,w1(t1),hy,R);ktFl(b,1);b.k=[9.5,1.0,2.4,.8];q(w0(t0),w1(t0),w0(t1),w1(t1),R+.08);b.c('#e6e6df',.5).t(0);for(const w of[w0,w1])b.tube([[f(A,R+.1,w(t0))[0],w(t0),f(A,R+.1,0)[2]],[f(B,R+.1,0)[0],w(t1),f(B,R+.1,0)[2]]],.05,4);
     b.c('#5d6656',.9).t(2,1.2);b.quad(f(A,R-.8,.15),f(B,R-.8,.15),f(B,R-.8,hy),f(A,R-.8,hy));b.c('#b9b8ae',.8).t(0).quad(f(B,R+.1,hy),f(A,R+.1,hy),f(A,R-.8,hy),f(B,R-.8,hy))}
   for(const[a,s]of[[a0,1],[a1,-1]]){const P=[f(a,R,.15),f(a,R-.8,.15),f(a,R-.8,hy),f(a,R,hy)];b.quad(...(s>0?P:[...P].reverse()))}
   const G2=(a,k,y,w)=>{const p=f(a,R+.16,0);ltSolid(b,k,p[0],y,p[2],w,Math.atan2(-Math.cos(a),-Math.sin(a)),.5,.12,4)};G2(1.12,'ex_logo',3.4,8);
   // 葉形
   {const a=.76,p=f(a,R+.12,0);b.push(p[0],1.0,p[2],Math.atan2(-Math.cos(a),-Math.sin(a)));for(const[g,l]of[[.3,4.1],[-.3,4.1],[1.08,3],[-1.08,3]]){const Q=[],m=20;for(let i=0;i<=m;i++){const t=i/m*TAU,x=Math.sin(t)*l*.13*(1-.35*Math.cos(t)),y=l*(.52-.48*Math.cos(t));Q.push([x*Math.cos(g)+y*Math.sin(g),y*Math.cos(g)-x*Math.sin(g),.06])}D.push(p[0],1.0,p[2],Math.atan2(-Math.cos(a),-Math.sin(a)));D.c('#e9ebe2',.5).t(0).tube(Q,.05,4);D.pop();ktFl(b,0);b.k=[1.7,1.9,.9,.8];const V=Q.slice(0,m).map(q=>b.v([q[0],q[1],.03],[0,0,1],q[0],q[1]));for(let i=1;i<m-1;i++)b.g.ix.push(V[0],V[i+1],V[i],V[0],V[i],V[i+1])}b.pop()}
   for(let i=0;i<5;i++){const A=lerp(a0,a1,i/5),B=lerp(a0,a1,(i+1)/5),g=(a,r)=>{const p=f(a,r,0);return[p[0],p[2]]};ktTight(b,[g(A,R+.1),g(B,R+.1),g(B,R-.8),g(A,R-.8)],0,hy)}}
  // 長廊廣場：圓形花圃、欒樹、告示
  const bed=(u,v,r,c)=>{L.island(b,ngon(20,r).map(q=>[q[0]+u,q[1]+v]),{soil:1});[[r-.4,0,.3],[r-1.4,c,.42],[r-3.2,3,.55],[1.4,1,1]].forEach(([k,st,h])=>ktBed(b,ngon(26,k).map(q=>[q[0]+u,q[1]+v]),st,h,.26))};
  bed(-22,-68,6.5,2);L.tree(-34,-62,2,95);L.tree(-8,-62,2,95);L.tree(-36,-78,2,90);
  // 集食行樂：榕樹林、白帳篷、鐵皮棚屋與圓形紅磚廣場
  {const u=4,v=-76;L.pave(b,ngon(24,11).map(q=>[q[0]+u-2,q[1]+v+18]),'#a08c7e',2,.5,.18);b.push(u,.15,v);b.c('#f1f1ec',.55).t(0);for(const s of[-1,1])for(let i=0;i<5;i++)b.box(s*7.4,0,-10+i*5,.14,3,.14);b.quad([-7.8,3,10.4],[0,5.6,10.4],[0,5.6,-10.4],[-7.8,3,-10.4]).quad([0,5.6,10.4],[7.8,3,10.4],[7.8,3,-10.4],[0,5.6,-10.4]).tri([-7.8,3,10.4],[7.8,3,10.4],[0,5.6,10.4]).tri([7.8,3,-10.4],[-7.8,3,-10.4],[0,5.6,-10.4]);b.c('#d8dad4',.7).quad([-7.8,2.98,-10.4],[0,5.58,-10.4],[0,5.58,10.4],[-7.8,2.98,10.4]).quad([0,5.58,-10.4],[7.8,2.98,-10.4],[7.8,2.98,10.4],[0,5.58,10.4]);b.c('#c9ccc6',.6).box(0,0,-10,14.6,2.9,.06);b.pop();ktTight(b,b.rect(u,v,15.6,20.8),0,5.6);
   const shed=(u,v,ry,w,d,col,fr)=>{b.push(u,.15,v,ry);b.c(fr,.7).t(23,.24).box(0,0,-.4,w,3.2,d-1.6);b.c('#241f1b',.3).t(14,.3).box(0,.4,d/2-1.2,w-1,2.3,.06);b.c('#3a3a38',.6).t(0);for(let i=0;i<=Math.round(w/4);i++)b.box(-w/2+.15+i*(w-.3)/Math.round(w/4),0,d/2+1.2,.16,3.0,.16);b.c(col,.5).t(23,.5).quad([-w/2-.5,2.95,d/2+1.6],[w/2+.5,2.95,d/2+1.6],[w/2+.5,4.4,-d/2-.2],[-w/2-.5,4.4,-d/2-.2]);b.c('#77736a',.8).t(0).quad([w/2+.5,2.9,d/2+1.6],[-w/2-.5,2.9,d/2+1.6],[-w/2-.5,4.35,-d/2-.2],[w/2+.5,4.35,-d/2-.2]);b.c(fr,.7).quad([w/2+.5,2.95,-d/2-.2],[-w/2-.5,2.95,-d/2-.2],[-w/2-.5,4.4,-d/2-.2],[w/2+.5,4.4,-d/2-.2]);b.pop();ktTight(b,ktW2(u,v,ry,b.rect(0,.5,w+1,d+2.2)),0,4.4)};
   shed(-41.5,-92,PI/2,30,6.4,'#8fb39f','#5f5a50');shed(14.5,-60,-PI/2,17,5,'#9db8aa','#6d5f4a');b.c('#2a2622',.7).t(0).box(-36.7,3.5,-92,.3,1.5,8.6);ltText(b,'ex_maji',-36.5,4.25,-92,8,PI/2,.5);
   L.grove([[-31,-82],[-8,-82],[-8,-104],[-31,-104]],8,[0],[],{s0:100,s1:130});for(let i=0;i<5;i++)ktTable(D,-27+i*5,-106.4)}
  // 市集白帳篷
  {const tent=(u,v,n,ry=0)=>{for(let i=0;i<n;i++){const p=ktW2(u,v,ry,[[(i-(n-1)/2)*3.05,0]])[0];D.push(p[0],.15,p[1],ry);D.c('#c9cccb',.4).t(0);for(const x of[-1.4,1.4])for(const z of[-1.4,1.4])D.box(x,0,z,.05,2.3,.05);D.c('#f3f3ef',.6).prism(D.rect(0,0,3,3),2.25,2.5,{cap:0}).prism(D.rect(0,0,3,3),2.5,3.3,{s:.06});D.c('#e2ddd0',.7).box(0,.0,.6,2.4,.8,.7);D.pop()}ktTight(D,ktW2(u,v,ry,D.rect(0,0,n*3.05,3)),0,3.3)};tent(-26,-116,8);tent(-26,-124,8);tent(3,-124,5);tent(4,-112,5)}
  // 圓山公園：草坡、灰磚白邊曲線步道、燈柱
  L.pave(b,[[-42,-131],[14,-131],[17,-143],[62.6,-146],[67,-163],[70.6,-174.4],[-42.4,-174.4],[-42.4,-138.5]],'#6a7f49',20,1,.19);
  const WK=[[-41,-141],[-22,-139],[-4,-150],[20,-163],[44,-158],[66,-164]],W2=[[-12,-131],[-10,-138],[-16,-147],[-24,-158],[-22,-173.6]];ktPath(b,WK,5.2,{y:.225,ed:1});ktPath(b,W2,3.6,{y:.215,ed:.6});
  for(const[u,v]of[[-30,-143.4],[-8,-144.4],[8,-161],[32,-164.6],[54,-157.4],[-19,-164],[-34,-128],[12,-108],[-2,-52],[16,-46]])ktLampPk(D,u,v);
  L.grove([[-41,-145],[-27,-145],[-28,-173],[-41,-173]],7.5,[0,2],[],{});L.grove([[-14,-156],[14,-168],[40,-166],[66,-168],[69,-173.5],[-17,-173.5]],7.5,[0,0,2],[],{});L.grove([[24,-144.6],[60,-147.4],[62,-153],[40,-153]],7,[0,2]);
  // 流行館北側水池與欄杆
  {const P=[[2,-133],[15,-133],[15.6,-141],[40,-143.4],[40,-145.6],[8,-146.2]];ktWater(b,P,.24,{col:'#33473a'});D.c('#4a4f50',.5).t(0);const Q=[[2,-133],[15,-133],[15.6,-141]];D.bar(Q.map(p=>[p[0],1.15,p[1]+.3]),.06,.06);for(let i=0;i<12;i++){const p=[lerp(2,15,i/11),-132.7];D.box(p[0],.15,p[1],.05,1,.05)}ktTight(b,P,0,.3)}
  // 中山北路側人行廣場：流行館東面灌木、紅葉叢、YouBike、路樹
  L.hedge([[37,-62],[50,-105]],1.2,.8,0,.15);L.flower([[39,-60],[52,-104]],7,{h:.7});L.flower([[39.8,-60],[52.8,-104]],6,{h:.6});ktBikes(D,48,-66,PI/2,12);L.trees(46.5,-78,54,-108,8,0,80,95);L.trees(45,-30,53,-12,9,2,80,95);
  L.trees(53.9,28,53.9,116,8,0,85,100);L.hedge([[55.7,24],[55.7,117]],.8,1.1,0,.15);L.trees(-57.8,30,-65,112,8.5,0,85,100);L.hedge([[-58.4,28],[-66,112]],.9,.9,0,.15);
  b.done();D.done(900);G.done(700);ltDone(1300)}
// 公園燈柱（白罩、深色桿）與戶外桌椅
function ktLampPk(D,u,v,h=4.6,col='#59615f'){D.push(u,.15,v);D.c(col,.5).t(0).cyl(0,0,0,.14,.10,.9,8).cyl(0,.9,0,.06,.055,h-1.5,8);D.c('#f7f3e6',.4).t(7,.9).lathe(0,h-.6,0,[[.10,0],[.24,.18],[.26,.42],[.14,.56]],10);D.c(col,.5).t(0).lathe(0,h-.06,0,[[.30,0],[.08,.18],[0,.24]],10);D.pop();ktTight(D,D.rect(u,v,.3,.3),0,h);return D}
function ktTable(D,u,v){D.push(u,.15,v);D.c('#7a4f31',.7).t(0).box(0,.72,0,1.6,.06,.8).box(0,.42,.75,1.6,.05,.32).box(0,.42,-.75,1.6,.05,.32);D.c('#4d5253',.5);for(const x of[-.6,.6])D.box(x,0,0,.07,.72,.6).box(x,0,.75,.06,.42,.24).box(x,0,-.75,.06,.42,.24);D.pop();ktTight(D,D.rect(u,v,1.7,1.9),0,.8);return D}

// ───────── 臺北市立美術館：白色長方管狀量體井字交疊，端部挑出、大片玻璃；西側青綠玻璃廊、北側石板廣場 ─────────
const LTF=new KLot(-1428,-2026,-13,[[58,69.6],[58,-70.6],[38,-75.4],[32.2,-77.6],[-54.4,-77.6],[-61.7,-23.7],[-61.7,46.3],[-58.6,69.6]],{seed:211});
function lmTfam(){const L=LTF;L.open();const b=L.kb(),D=L.kb(),rc=L.rc,WH='#e9ebe7',GL_='#4f6a70';
  L.pave(b,L.P,'#8f948c',2,2.2);
  // 廣場上的淺色石帶
  for(const u of[-47,-32,-17])L.pave(b,rc(u-.6,-77,u+.6,-14),'#c5b8a4',2,.6,.175);L.pave(b,rc(-54,-64.6,36,-63.4),'#c5b8a4',2,.6,.18);
  // 地面層：玻璃與白牆
  const g0=[[-31,37],[34,37],[34,-14],[-31,-14]];b.c(GL_,.12).t(1,3.4).prism(g0,.1,4.6,{cap:0});b.c('#8c8780',.9).t(2,2).cap(g0,4.6);for(const[u0,u1]of[[-31,-22],[-4,9],[24,34]])for(const v of[37.06,-14.06])b.c(WH,.55).t(2,2.4).box((u0+u1)/2,.1,v,u1-u0,4.4,.3);ktTight(b,g0,0,4.6);
  // 管狀量體：ax 0 東西向、1 南北向；兩端內凹玻璃
  const tube=(u0,v0,u1,v1,y0,y1,ax)=>{const P=rc(u0,v0,u1,v1),h=y1-y0;b.c(WH,.5).t(2,3.2);const S=ktSides(P);S.forEach((s,i)=>{const end=ax?i%2===0:i%2===1;if(!end)b.quad([s.a[0],y0,s.a[1]],[s.b[0],y0,s.b[1]],[s.b[0],y1,s.b[1]],[s.a[0],y1,s.a[1]]);else{b.push((s.a[0]+s.b[0])/2,y0,(s.a[1]+s.b[1])/2,Math.atan2(s.n[0],s.n[1]));const w=s.l,q=1.5;b.c(WH,.5).t(0);const fr=(a,c,d,e)=>b.quad([a,d,0],[c,d,0],[c,e,0],[a,e,0]);fr(-w/2,-w/2+.55,0,h);fr(w/2-.55,w/2,0,h);fr(-w/2+.55,w/2-.55,0,.6);fr(-w/2+.55,w/2-.55,h-.8,h);b.quad([-w/2+.55,.6,0],[-w/2+.55,.6,-q],[-w/2+.55,h-.8,-q],[-w/2+.55,h-.8,0]).quad([w/2-.55,.6,-q],[w/2-.55,.6,0],[w/2-.55,h-.8,0],[w/2-.55,h-.8,-q]).quad([-w/2+.55,.6,0],[w/2-.55,.6,0],[w/2-.55,.6,-q],[-w/2+.55,.6,-q]).quad([-w/2+.55,h-.8,-q],[w/2-.55,h-.8,-q],[w/2-.55,h-.8,0],[-w/2+.55,h-.8,0]);b.c('#38505a',.08).t(1,2.4).quad([-w/2+.55,.6,-q],[w/2-.55,.6,-q],[w/2-.55,h-.8,-q],[-w/2+.55,h-.8,-q]);b.pop();b.c(WH,.5).t(2,3.2)}});b.c('#cfd1cc',.6).t(2,2.4).cap(P,y0,-1);const I=ktOff(P,-.45);b.c('#857d76',.92).t(2,2.6).cap(I,y1-.55);b.c(WH,.5).t(0).prism(I.slice().reverse(),y1-.55,y1,{cap:0});for(let i=0;i<4;i++){const j=(i+1)%4;b.quad([P[i][0],y1,P[i][1]],[P[j][0],y1,P[j][1]],[I[j][0],y1,I[j][1]],[I[i][0],y1,I[i][1]])}ktTight(b,P,y0,y1)};
  // 中層
  tube(-34,-7.6,38,-1.4,4.5,10,0);tube(-35,22,37,28,4.5,10,0);tube(-31,-24,-25,34,4.5,9.95,1);tube(29.6,-22,35.4,38,4.5,9.95,1);tube(-.4,-15,4.9,37,4.5,9.95,1);
  // 上層
  tube(-39.5,-9,44,-.4,10,16.8,0);tube(-41,20.6,43,29.4,10,16.8,0);tube(-32,-33,-24,41,9.95,16.7,1);tube(28.6,-30,36.4,46,9.95,16.7,1);tube(-1,-15,5.6,38,9.95,16.72,1);
  // 北側大展廳
  {const P=rc(-10,-52.5,16,-15.2),A=rc(-16,-53,-10,-16.4),B=rc(16,-52,22,-16),C=rc(-11.4,-57,18,-52.5);b.c(WH,.5).t(2,3.2).prism(P,.1,18.6,{cap:0}).prism(A,.1,17,{cap:0}).prism(B,.1,17,{cap:0}).prism(C,.1,18,{cap:0});for(const[Q,y]of[[P,18.6],[A,17],[B,17],[C,18]]){const I=ktOff(Q,-.4);b.c('#857d76',.92).t(2,2.6).cap(I,y-.5);b.c(WH,.5).t(0).prism(I.slice().reverse(),y-.5,y,{cap:0});for(let i=0;i<4;i++){const j=(i+1)%4;b.quad([Q[i][0],y,Q[i][1]],[Q[j][0],y,Q[j][1]],[I[j][0],y,I[j][1]],[I[i][0],y,I[i][1]])}ktTight(b,Q,0,y)}ktFans(b,-6,18.2,-54.6,2,1,{p:2.2,h:.9});b.c(GL_,.12).t(1,3).box(3,.4,-57.03,18,5,.06)}
  for(const[u,v]of[[32,-26],[-31,34],[0,34],[-4,12]])ktFans(b,u,16.3,v,1,1,{p:2.4,h:.9});
  // 西側量體旁的挑空方盒
  b.c(WH,.5).t(2,3.2).prism(rc(-44,6,-32.2,14.6),.1,8.6,{cap:0});b.c('#857d76',.9).cap(rc(-44,6,-32.2,14.6),8.5);ktTight(b,rc(-44,6,-32.2,14.6),0,8.6);
  // 青綠玻璃廊
  {const P=[[-49,-5],[-52,22],[-56.4,60],[-43.4,63],[-21,65],[-20.6,57.4],[-42.6,53.6],[-43,42],[-45.4,22],[-45.4,-5]],Q=[...P].reverse(),A=T.ShapeUtils.area(P.map(p=>new T.Vector2(p[0],-p[1])))>0?P:Q;b.c('#4f6f69',.08).t(1,2.4).prism(A,.1,4.9,{cap:0});b.c('#7fa59b',.12).t(1,1.9).cap(ktOff(A,.6),5.15);b.c('#5f8f84',.4).t(0).prism(ktOff(A,.6),4.85,5.15,{cap:0});b.c('#dfe5e1',.5).t(0);b.bar([...ktOff(A,.62),ktOff(A,.62)[0]].map(p=>[p[0],4.8,p[1]]),.14,.42);for(const s of ktSides(A)){const m=Math.max(1,Math.round(s.l/4));for(let i=0;i<m;i++)D.c('#dfe5e1',.5).t(0).box(s.a[0]+s.d[0]*s.l*i/m,.1,s.a[1]+s.d[1]*s.l*i/m,.16,4.8,.16)}for(const v of[2,12,22,32,42,52]){const c=lerp(-49.6,-55.6,(v+5)/65);D.c('#dfe5e1',.5).box(c+3.4,5.15,v,7,.1,.12)}ktTight(b,A,0,5.3)}
  // 東側附屬棟、庭園、車道與停車
  b.c('#c9b7a0',.8).t(2,1.4).prism(rc(42.4,17.5,55,38.6),.1,4.6,{cap:0});b.c('#d8cbb8',.85).t(2,2).cap(rc(42.4,17.5,55,38.6),4.6);ktTight(b,rc(42.4,17.5,55,38.6),0,4.6);
  L.island(b,rc(44.6,-28,56.6,12));L.grove(rc(46,-26,55,10),6.5,[0,2],[],{s0:70,s1:90});L.island(b,rc(38,47,57,54));L.hedge([[39,50.5],[56,50.5]],1.2,.9,0,.3);
  // 紅色雕塑
  {b.c('#c9211f',.4).t(0);b.push(29,.15,-57,.5);b.tube([[-3.2,0,0],[-1.4,3.6,.4],[1.2,2.1,-.2],[3.4,0,.6]],.38,8).tube([[-1.4,3.6,.4],[.4,5.4,0],[2.6,3.4,-.9],[2.2,0,-2.2]],.38,8);b.pop();ktTight(b,b.rect(29,-57.4,7.4,4),0,5.6)}
  // 館名牆、路側綠帶與行道樹
  b.c('#eeeeea',.6).t(0).box(-51.5,.15,-24,.5,2.1,14);for(const[s,r]of[[-.27,-PI/2],[.27,PI/2]])ltText(b,'tf_name',-51.5+s,1.35,-24,12.6,r,.3);ktTight(b,rc(-51.8,-31,-51.2,-17),0,2.3);
  L.hedge([[-60.4,-18],[-60.6,44]],1.0,.8,0,.15);L.hedge([[-54.4,-68],[-58.4,-36]],1.0,.8,0,.15);L.trees(-58.6,-14,-59.2,44,7.6,2,90,110);L.trees(-51.8,-70,-55.4,-38,8,2,90,110);L.island(b,[[-40.6,51.4],[-12,55.6],[-12,43.6],[-22,42.6],[-40.6,44]]);L.grove([[-38,50],[-14,53.6],[-14,45.6],[-38,46]],6,[0],[],{s0:85,s1:105});L.trees(-14,61,50,61,8.5,0,85,105);L.hedge([[-16,66.6],[54,66.6]],1.2,.9,0,.15);
  // 旗桿、燈柱
  D.c('#c9cdce',.35).t(8);for(let i=0;i<6;i++){const v=-60+i*4.4;D.cyl(-43,.15,v,.08,.05,9,8);D.c(['#c8302a','#2f6fb0','#e6e6e0'][i%3],.7).t(0).box(-42.4,5.6,v,1.1,3.2,.03);D.c('#c9cdce',.35).t(8);ktTight(D,D.rect(-42.8,v,1.6,.3),0,9)}for(const[u,v]of[[-36,-70],[-20,-70],[26,-70],[30,-44]])ktLampPk(D,u,v);
  b.done();D.done(900);ltDone(1200)}

// ───────── 美術園區工地（北美館擴建）與影像遮蔽區 ─────────
const LCS=new KLot(-1435,-1850,0,[[66.6,-139.4],[59.8,-139.4],[49,-92.8],[-65.6,-119.2],[-66.1,-70],[-66.1,90.9],[-66,95.8],[66.6,100]],{seed:212});
const LSC=new KLot(-1285,-1900,0,[[-82.3,152.2],[-52.6,154.2],[-51.9,152.3],[62.6,157.6],[63.4,159.6],[70.8,159.8],[74.8,155],[78.6,151.2],[78.6,-20],[77.4,-27],[74.4,-43],[70.2,-62.5],[63.3,-80.6],[51.8,-104],[36.2,-125.5],[18.2,-136.7],[-34,-160.4],[-79.6,-160.4]],{seed:213,keep:1});
ktCut(LSC.X,LSC.P,2.4);
// 裸土地面：網格逐頂點深淺變化
function ktDirt(b,P,y=.17,g=3){const B=OCC.bb(P),nx=Math.ceil((B[2]-B[0])/g),nz=Math.ceil((B[3]-B[1])/g),id=new Map(),A=[.243,.174,.104],C=[.36,.275,.18],n2=(u,v)=>{const i=Math.floor(u),j=Math.floor(v),f=u-i,h=v-j,q=(a,c)=>hash2(a+.5,c+.5);return lerp(lerp(q(i,j),q(i+1,j),f*f*(3-2*f)),lerp(q(i,j+1),q(i+1,j+1),f*f*(3-2*f)),h*h*(3-2*h))},V=(i,j)=>{const k=i*4096+j;let r=id.get(k);if(r===undefined){const u=B[0]+i*g,v=B[1]+j*g,t=clamp(n2(u/23,v/23)*.6+n2(u/7+9,v/7)*.4+(hash2(u,v)-.5)*.16);b.c('#87745a',.95).t(0);b.k=[...A.map((a,q)=>lerp(a,C[q],t)),.95];id.set(k,r=b.v([u,y,v],[0,1,0],u,v))}return r};for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const c=[[0,1],[1,1],[1,0],[0,0]];if(!c.every(q=>ktIn(P,B[0]+(i+q[0])*g,B[1]+(j+q[1])*g)))continue;b.g.ix.push(V(i,j+1),V(i+1,j+1),V(i+1,j),V(i,j+1),V(i+1,j),V(i,j))}return b}
function lmExpoCs(){for(const L of[LCS,LSC]){const b=L.kb(),D=L.kb();
    if(L===LCS){L.open();L.pave(b,ktOff(L.P,-.2),'#87745a',0);ktDirt(b,ktOff(L.P,-1));const F=ktOff(L.P,-.25);ktHoard(b,D,F,{panels:['ex_CROSS','green','ex_LINK','green','ex_NEXT','green'],gate:[[4,.42,9]]})}
    else{const F=ktOff(L.P,-.25),S=ktSides(F);for(const s of S){const q=(t,d)=>[s.a[0]+s.d[0]*t+s.n[0]*d,s.a[1]+s.d[1]*t+s.n[1]*d];L.clear([q(-1,1.5),q(s.l+1,1.5),q(s.l+1,-3.4),q(-1,-3.4)]);/* 圍籬腳的地面 */const G=[q(0,.2),q(s.l,.2),q(s.l,-2),q(0,-2)];L.floor(G);L.pave(b,G,'#8f8b80',2,2.4,.15)}ktHoard(b,D,F,{h:3,panels:['steel','steel','steel','green'],p:4.8})}
    b.done();D.done(700)}ltDone(900)}
