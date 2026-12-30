// ───────── 中正紀念堂園區：主堂、兩廳院、自由廣場牌樓、大忠門與大孝門、花園 ─────────
// 取代 landmarks.js 的 lmCks。輪廓與尺寸依 OSM（台基 124×125 m、高 14.5 m、正面梯寬 40 m、牌樓長 72 m），
// 材質與通用構件在 lm_kit.js。其餘高度與細部依實景照片比例量得。建物用實際公尺，整組再乘 .75；園區內的距離隨地圖縮短。
const CKX=[-844,531],CKG=[-1082,-930],CKE=-766; // CKG＝中軸花園（瞻仰大道）起訖、CKE＝東牆； 主堂中心（園區座標：x 沿主軸、z 橫向）
// ── 主堂
function ckHall(){const b=new KB(CKX[0],CKX[1],-PI/2),D=new KB(CKX[0],CKX[1],-PI/2),W=KTW,Y0=14.5;
  // 三層台基
  const tier=[[62,0,5],[51,5,10],[40,10,Y0]];for(const[h,y0,y1]of tier){b.c(W,.55).t(17,.85).prism(b.rect(0,0,h*2,h*2),y0,y1,{top:b.rect(0,0,h*2-1.2,h*2-1.2)});b.c('#d9d5c8',.55).t(0).prism(b.rect(0,0,h*2-.7,h*2-.7),y1-.42,y1+.04,{bot:1})}
  b.c('#b9b5a9',.8).t(2,1.3).quad([-39,Y0+.07,39],[39,Y0+.07,39],[39,Y0+.07,-39],[-39,Y0+.07,-39]);
  // 正面雙梯夾丹陛、側面單梯
  const flight=(ry,z0,z1,parts,cheek,n)=>{b.push(0,0,0,ry);D.push(0,0,0,ry);const run=z0-z1,ya=z=>Y0*(z0-z)/run;for(const[x0,x1]of parts){b.c('#6f6c64',.85).t(2,1.2);b.steps((x0+x1)/2,0,(z0+z1)/2,x1-x0,Y0,run,n)}
    for(const x of cheek){b.c(W,.55).t(17,.85);const w=.85;b.quad([x+w,0,z0],[x+w,0,z1],[x+w,Y0+.28,z1],[x+w,.28,z0]);b.quad([x-w,0,z1],[x-w,0,z0],[x-w,.28,z0],[x-w,Y0+.28,z1]);b.quad([x-w,0,z0],[x+w,0,z0],[x+w,.28,z0],[x-w,.28,z0]);b.quad([x-w,.28,z0],[x+w,.28,z0],[x+w,Y0+.28,z1],[x-w,Y0+.28,z1]);ktRail(D,[[x,.28,z0-.4],[x,Y0+.28,z1]]);
      // 抱鼓石
      b.c('#e2dcca',.6).t(0);b.pushM(new T.Matrix4().makeRotationZ(-PI/2).setPosition(x+.3,1.0,z0+.25));b.lathe(0,0,0,[[.0,-.62],[.72,-.62],[.72,.02],[0,.02]],14);b.pop();b.box(x,0,z0+.35,.8,.45,2.0)}
    b.pop();D.pop()};
  flight(0,85,39,[[7.6,18],[-18,-7.6]],[-18.8,-6.8,6.8,18.8],84);for(const s of[-1,1])flight(s*PI/2,78,39,[[-6.2,6.2]],[-7,7],72);
  // 丹陛浮雕斜面
  {const f=(x,z)=>[x,Y0*(85-z)/46+.1,z];{const q=KTA.dan;b.c('#dcd8cc',.6).t(19,1).q4([f(-6,85),f(6,85),f(6,39),f(-6,39)],[[q[0],q[1]],[q[2],q[1]],[q[2],q[3]],[q[0],q[3]]])}b.c(W).t(0).quad([-6,0,85],[6,0,85],f(6,85),f(-6,85))}
  // 欄杆：各層四周，遇梯開口
  for(const[h,,y]of tier){const e=h-.95,fr=19.9,sd=8,Z=[[[-fr,y,e],[-e,y,e],[-e,y,sd]],[[-e,y,-sd],[-e,y,-e],[e,y,-e],[e,y,-sd]],[[e,y,sd],[e,y,e],[fr,y,e]]];for(const L of Z)ktRail(D,L)}
  ktRail(D,[[-6.8,Y0,38.4],[6.8,Y0,38.4]]);
  // 側面台基的拱形入口
  for(const s of[-1,1]){b.push(0,0,0,s*PI/2);for(const x of[-13.5,13.5]){ktRing(b,x,2.7,2.0,0,62.5,.8,61.4,{n:12,d:1.2});b.c('#14110e',.5).t(0);const A=[[x+2.7,0],[x+2.7,2]];for(let i=1;i<=12;i++){const a=i/12*PI;A.push([x+Math.cos(a)*2.7,2+Math.sin(a)*2.7])}A.push([x-2.7,0]);const c=[x,1.4,62.02];for(let i=0;i<A.length;i++){const p=A[i],q=A[(i+1)%A.length];b.tri(c,[p[0],p[1],62.02],[q[0],q[1],62.02])}}b.pop()}
  // 堂體：中段內縮、四角斜收角墩
  const yT=40.6,zf=y=>27.6-3.2*(y-Y0)/(yT-Y0),wm=(x)=>x;for(let k=0;k<4;k++){b.push(0,0,0,k*PI/2);if(k===0)ktArch(b,-24.4,24.4,Y0,yT,0,6,Y0+10.2,zf);else{b.c(W,.55).t(17,.7).q4([[-24.4,Y0,zf(Y0)],[24.4,Y0,zf(Y0)],[24.4,yT,zf(yT)],[-24.4,yT,zf(yT)]],[[-24.4,Y0],[24.4,Y0],[24.4,yT],[-24.4,yT]])}
    // 牆頂壓條
    b.c('#dcd8cb',.55).t(0).box(0,yT-.5,zf(yT)-.55,49.6,.55,1.5);
    // 角墩（此面右端）
    const T0=[[14.2,31],[31,31],[31,14.2],[14.2,14.2]],T1=[[14.6,27],[27,27],[27,14.6],[14.6,14.6]];b.c(W,.55).t(17,.7).prism(T0,Y0,35.4,{top:T1});b.c('#d5d1c4',.6).t(17,1.1);ktBlk(b,14.1,27.6,35.4,37.3,14.1,27.6);b.c('#c9c5b8',.6).t(0);ktBlk(b,14.3,27.3,35.1,35.4,14.3,27.3,{bot:1});
    // 壓頂轉角回紋塊
    b.c('#dcd8cb',.6).t(0);for(const[x,z]of[[26.7,27.75],[27.75,26.7]])b.box(x,35.75,z,x>z?.3:1.5,1.2,x>z?1.5:.3);b.pop()}
  b.c('#cfcbbe',.7).t(2,1.5);b.cap(b.rect(0,0,48.8,48.8),yT+.02);
  // 大門：浮雕拱圈、銅門、門檻
  const dz=23.4;ktRing(b,0,6,Y0+10.2,Y0,28.3,2.05,dz,{d:4.2,n:28,rep:16.4});{const r=KTA.door,N=24,c=[0,Y0+6,dz+.05],uv=(x,y)=>[lerp(r[0],r[2],(x+6)/12),lerp(r[1],r[3],(y-Y0)/16.2)];const A=[[-6,Y0],[6,Y0]];for(let i=0;i<=N;i++){const a=i/N*PI;A.push([Math.cos(a)*6,Y0+10.2+Math.sin(a)*6])}b.c('#ffffff',.38).t(19,1.1);for(let i=0;i<A.length;i++){const p=A[i],q=A[(i+1)%A.length];b.g.quad(...[c,[p[0],p[1],dz+.05],[q[0],q[1],dz+.05],[q[0],q[1],dz+.05]].map(v=>b.v(v,[0,0,1],...uv(v[0],v[1]))))}}
  b.c('#8d897d',.7).t(2,1).box(0,Y0,28.6,16.4,.22,1.8);
  // 八角重檐
  const oc=R=>ngon(8,R,-PI/8),roof=(R,yo,ys,ov,q,h,cu,hb,nb)=>{const S=ktSides(oc(R)),Y=d=>h*(.46*(d/q)+.54*(d/q)*(d/q));ktTiles(b,S,yo,q,Y,cu,{col:KTB,rc:'#090e26',tw:.62,rw:.72,fl:1.0,nt:12,bs:q>20?.8:1.6});ktEave(b,D,S,yo,ov,cu,{hb,nb,fl:1.0,rs:.74,th:.55,lay:5,bw:1.05,rise:ov*.30})};
  b.c('#6e6d67',.85).t(0).prism(oc(26.4),yT,46.2,{cap:0});roof(34,44.6,yT,7.2,9.6,5.0,2.5,4.4,4);
  b.c('#6e6d67',.85).t(0).prism(oc(24.0),48.6,56,{cap:0});roof(30.4,54.0,49,6.2,26.4,15.6,2.4,4.2,4);
  // 寶頂
  b.c('#090e26',.4).t(0).lathe(0,68.7,0,[[3.2,0],[3.1,.7],[2.7,1.0]],20);b.c('#7a3a16',.5).t(2,.40).lathe(0,69.6,0,[[2.75,0],[2.7,.25],[2.15,.75],[1.75,1.35],[1.66,1.75],[1.8,2.05],[2.3,2.55],[2.62,3.2],[2.72,3.95],[2.6,4.6],[2.25,5.15],[1.7,5.4],[1.5,5.45],[1.4,5.75],[.6,5.9],[0,5.92]],32,{smooth:1});b.c('#5a5a58',.4).t(0).cyl(0,75.5,0,.09,.04,2.4,6);
  // 直式匾額：白石框、紅底金字，微向前傾
  {const m=new T.Matrix4().makeRotationX(.13).setPosition(0,36.1,28.6);b.pushM(m);b.c('#caa06a',.5).t(0).box(0,0,0,5.5,7.5,.8);b.c('#6b6860',.8).box(0,3,-2.6,.5,.5,2.6);b.pic('name',[[-2.75,0,.82],[2.75,0,.82],[2.75,7.5,.82],[-2.75,7.5,.82]],1.1);b.pop()}
  // 台基四周綠籬
  b.c('#e8f0dc',.8).t(22,1);for(const[x,z,w,d]of[[-42,64.4,44,1.5],[42,64.4,44,1.5],[0,-64.4,130,1.5],[-64.4,37,1.5,54],[-64.4,-37,1.5,54],[64.4,37,1.5,54],[64.4,-37,1.5,54]])b.box(x,0,z,w,1.35,d);
  b.wall(b.rect(0,0,124,124),0,18);b.wall(b.rect(0,73.5,39,24),0,8);for(const s of[-1,1])b.wall(b.rect(s*70,0,17,15),0,6);b.done();D.done(1100)}
// ── 兩廳院。xs=1 音樂廳（前後雙脊歇山），0 戲劇院（重檐廡殿）
function ckHouse(x,z,ry,xs){const b=new KB(x,z,ry),D=new KB(x,z,ry),W=72,Dp=xs?46:42,P=KTP.palace;
  // 殿身：米色牆、金色飾板、深色玻璃門
  const body=(b,y0,y1)=>{const iw=W-9,id=Dp-9,pan=(u,z,w)=>{b.c('#8f7a56',.6).t(0).box(u,2.6,z-.05,w,3.7,.22);b.c('#b98a2c',.35).box(u,2.95,z+.05,w-.7,3.0,.24)};b.c(P.wall,.75).t(2,1.6).prism(b.rect(0,0,iw,id),y0,y1+4,{cap:0});
    for(let k=0;k<4;k++){b.push(0,y0,0,k*PI/2);if(k%2){const n=xs?5:4;for(let i=0;i<n;i++)pan((i-(n-1)/2)*6.2,iw/2,3.4)}else{b.c('#1b1712',.25).t(10,2.0).box(0,0,id/2-.1,18,8.4,.35);b.c(P.col,.45).t(0).box(0,8.4,id/2,19.2,.6,.5);for(const e of[-1,1]){b.c(P.col,.45).t(0).box(e*9.3,0,id/2,.7,8.8,.5);for(const u of[14,20.5,27])pan(e*u,id/2,3.7)}}b.pop()}};
  const q=ktPalace(b,D,{w:W,d:Dp,body,roof:'hip2',H:15.2,roofs:xs?0:1}),y1=q.y1;
  if(xs){ // 後殿通長歇山＋前殿抬高的歇山，共用下檐
    const X=o=>ktXie(b,D,{col:P.tile,rc:P.ridge,brd:P.trim,eave:ktEv(P),...o});ktBand(b,D,{w:q.W,d:q.Z,ov:q.ov,y:y1+1.7,h:2.6});X({cz:-6,w:q.W,d:q.Z-12,y:q.ye,H:17.5,q:9,ov:q.ov,cu:2,k:1.05});
    b.c(P.beam,.55).t(0).prism(b.rect(0,8.6,47.2,17.8),y1+1.5,y1+10.2);ktBand(b,D,{cz:8.6,w:60,d:30.6,ov:6.2,y:y1+4.6,h:2.4});X({cz:9.2,w:60,d:32.6,y:y1+8,H:16.4,q:7.2,ov:6.2,cu:1.9});ktPlaque(b,'music',0,y1+3.2,Dp/2+5.2,3.1,4.3)}
  else ktPlaque(b,'drama',0,y1+1,Dp/2+4.4,3.1,4.3);
  b.wall(b.rect(0,0,W+12,Dp+14),0,20);b.wall(b.rect(0,Dp/2+11.4,27.6,9),0,3);b.done();D.done(1000)}
// ── 水池：[中心x,中心z,半長,半寬,相位]
const CKP=[[-1030,474.5,20,8.4,.6],[-1040,587.5,18,8,2.1]],ckPond=(x,z,k)=>CKP.some(q=>((x-q[0]+q[2]*.18)/(q[2]*1.35))**2+((z-q[1])/(q[3]*1.15))**2<k*k);
// ckWX：中山南路人行道內緣（園區座標；道路和園區主軸差約 8°）
const ckWX=z=>-1253.5+.1424*(z-450);
// ── 園區地面、花園、圍牆
function ckPark(){const b=new KB(0,0,0),G=new KB(0,0,0),flat=(x0,z0,x1,z1,y)=>b.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]);const HX=CKX[0];
  const pave=(x0,z0,x1,z1,y=.13,pr=0)=>{b.c('#8e8c85',.82).t(21,pr);b.g.quad(...[[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]].map(p=>b.v(p,[0,1,0],p[0],p[2])))};const path=(x0,z0,x1,z1,y=.10)=>{b.c('#8b877d',.85).t(2,1.2);flat(x0,z0,x1,z1,y)};
  b.c('#56692f',.95).t(20,1);flat(-1214,440,CKE,622,.05);
  pave(-1216,498,-1082,564,.13,8);pave(CKG[0],517,CKG[1],545,.13,8);path(CKG[1],494,CKG[1]+24,568,.12);for(const s of[-1,1])path(CKG[0],531+s*43.4-2.2,CKG[1],531+s*43.4+2.2,.09);
  // 主堂四周步道、側門步道
  path(CKG[1],452,CKE-2,464);path(CKG[1],598,CKE-2,610);path(CKG[1],464,CKG[1]+12,598,.09);path(HX-9,440,HX+9,454,.14);path(HX-9,606,HX+9,622,.14);
  // 緣石
  b.c('#c9c5b9',.7).t(0);for(const s of[-1,1])b.box((CKG[0]+CKG[1])/2,0,531+s*14.4,CKG[1]-CKG[0],.42,.5);
  // 花園：毛氈花壇（草坪、綠籬卷草、紅花）與修剪龍柏
  for(const s of[-1,1]){const zc=531+s*26;G.c('#e8f0dc',.8).t(22,1);for(const zz of[-10.6,10.6])G.box((CKG[0]+CKG[1])/2,0,zc+zz,CKG[1]-CKG[0]-2,1.0,.9);for(const x of[CKG[0]+1.4,CKG[1]-1.4])G.box(x,0,zc,.9,1.0,20);
    for(let i=0;i<4;i++){const cx=CKG[0]+19+i*38;for(const m of[-1,1]){const L=[];for(let k=0;k<=40;k++){const t=k/40,a=t*TAU*1.35+(m>0?0:PI),r=4.3*(1-t*.8);L.push([cx+Math.cos(a)*r*3.5*m,.05,zc+m*4.6+Math.sin(a)*r*.95])}G.c('#ffffff',.8).t(22,m>0?0:1).bar(L,.8,.62)}for(const w of[-6,0,6])ktBush(G,cx+w,zc,[[0,1.6],[.42,1.6],[.62,1.1],[.72,0]],2,'#ffffff');for(const w of[-1,1])ktBush(G,cx+16.6,zc+w*4.4,ktBall(.95),0,'#ffffff')}
    for(let i=0;i<44;i++){const x=CKG[0]+3+i*3.39;ktBush(G,x,zc+s*13.0,ktCone(4.2+hash2(x,s)*.9,1.15),1,'#c9d8bd')}
    // 梯前與步道旁的球形、錐形灌木、花帶
    for(let i=0;i<8;i++){const x=CKG[1]+19.8+(i%2)*2,z=531+s*(38.6+i*3.1);ktBush(G,x,z,i%2?ktBall(1.15):ktCone(3.7,1.15),i%2?(i%4===1?0:1):1)}
    G.c('#ffffff',.8).t(22,2);for(const q of[[CKG[1]+2,33,1.6,10],[CKG[1]+2,47,1.6,10]])G.box(q[0]+6.5,.05,531+s*q[1],q[2],.55,q[3]);G.t(22,3).box(CKG[1]+15.5,.05,531+s*40,1.6,.5,22);
    // 自由廣場兩側的燈
    for(const x of[-1200,-1184,-1084,-1045,-1007,-969,-934]){const z=531+s*(x<-1090?31:12);b.c('#455558',.4).t(8).lathe(x,0,z,[[.42,0],[.32,1.1],[.19,1.4],[.14,6.2],[.5,6.5]],8);b.c('#fff1bc').t(7,1.5).box(x-.7,6.5,z,.7,1.0,.7).box(x+.7,6.5,z,.7,1.0,.7);b.c('#2d3a3c',.5).t(0).box(x,6.45,z,2.4,.14,.5)}}
  // 近景草葉：避開建物、鋪面與步道
  {const L=[],e=LB.X.elements,X=[[HX-67,464,HX+67,598],[-1037,493,-1011,569],[-1175,438,-1085,500],[-1175,562,-1085,624],[-1217,490,CKG[1],572],[CKG[0],485,CKG[1],491],[CKG[0],571,CKG[1],577],[CKG[1]-1,451,CKE,465],[CKG[1]-1,597,CKE,611],[CKG[1]-1,463,CKG[1]+13,599],[CKG[1]-1,493,CKG[1]+25,569],[HX-10,438,HX+10,624]];const g=1.45,D_=RNG(5);for(let x=-1203;x<CKE-2;x+=g)for(let z=441;z<621;z+=g){if(ckPond(x,z,1.1)||X.some(q=>x>q[0]&&x<q[2]&&z>q[1]&&z<q[3]))continue;L.push({x:e[0]*x+e[8]*z+e[12],y:.045,z:e[2]*x+e[10]*z+e[14],a:D_()*TAU,s:1,sy:.7+D_()*.6})}ktGrass(L)}
  // 藍瓦白牆：避開大忠門（北）與大孝門（南）
  const W=(z,x0,x1,s)=>{if(x1-x0<2)return;b.push(0,0,z);const n=Math.max(1,Math.round((x1-x0)/16)),l=(x1-x0)/n;for(let i=0;i<n;i++){const x=x0+l*(i+.5);b.c('#e9e6dd',.7).t(0).box(x,.5,0,l,2.3,.45);b.c('#8f8f88',.7).t(2,.8).box(x,0,0,l,.55,.62);const S=ktSides(b.rect(x,0,l+.1,1.9));b.c('#101d5a',.4).t(18,.3);b.quad([x-l/2,2.72,.95],[x+l/2,2.72,.95],[x+l/2,3.35,0],[x-l/2,3.35,0]);b.quad([x+l/2,2.72,-.95],[x-l/2,2.72,-.95],[x-l/2,3.35,0],[x+l/2,3.35,0]);b.c('#cfcabd',.7).t(0).quad([x-l/2,2.7,-.95],[x+l/2,2.7,-.95],[x+l/2,2.7,.95],[x-l/2,2.7,.95]);b.c('#0c1644',.4).box(x,3.28,0,l,.3,.34);
      const o=[];for(let k=0;k<6;k++){const a=k/6*TAU+PI/6;o.push([Math.cos(a)*.62,Math.sin(a)*.62])}for(const f of[1,-1]){b.push(x,1.65,0,f>0?0:PI);b.c('#cfcabd',.6).t(0);extr(b,o.map(p=>[p[0]*1.25,p[1]*1.25]),.27);b.c('#2b3c46',.4);extr(b,o,.30);b.pop()}}b.wall([[x0,.3],[x1,.3],[x1,-.3],[x0,-.3]],0,3);b.pop()};
  const WL=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);b.push((p[0]+q[0])/2,0,(p[1]+q[1])/2,-Math.atan2(q[1]-p[1],q[0]-p[0]));W(0,-l/2,l/2,1);b.pop()};
  // 中山南路側：牌樓前鋪面接到人行道，兩旁白牆沿人行道
  b.c('#8b877d',.85).t(2,1.2).quad([ckWX(578)+.5,.09,578],[-1213,.09,578],[-1213,.09,484],[ckWX(484)+.5,.09,484]);
  WL([-1240,439],[ckWX(452)+2.5,452]);WL([ckWX(452)+2.5,452],[ckWX(482)+2.5,482]);WL([ckWX(580)+2.5,580],[ckWX(602)+2.5,602]);WL([ckWX(602)+2.5,602],[-1206,625]);
  W(439,-1240,-1145.5,1);W(439,-1057.5,HX-15,1);W(439,HX+15,CKE,1);W(625,-1206,-1145.5,-1);W(625,-1057.5,HX-15,-1);W(625,HX+15,CKE,-1);b.push(CKE,0,531,PI/2);W(0,-89.5,89.5,1);b.pop();
  // 牆角方亭、雲漢池（北）與光華池（南）：拱橋、池畔亭
  const pav=(x,z,o)=>{b.push(x,.1,z);G.push(x,.1,z);ktPav(b,G,{k:.34,P:{...KTP.palace,tile:'#16276e',ridge:'#0c1644'},...o});b.pop();G.pop()};for(const s of[-1,1])pav(CKE-6,531+s*85,{n:4,r:3.1,h:4.2});
  for(const q of CKP){const O=[];for(let i=0;i<28;i++){const a=i/28*TAU,e=1+.13*Math.sin(a*3+q[4])+.07*Math.sin(a*5+1);O.push([q[0]+Math.cos(a)*q[2]*e,q[1]+Math.sin(a)*q[3]*e])}ktWater(b,O,.16,{col:'#33483a',rc:'#8d897c',rw:.7,rh:.42});
    b.c('#8b877d',.8).t(2,1);for(let i=0;i<9;i++){const u=i/8-.5,v=(i+1)/8-.5,Y=t=>.45+1.5*(1-4*t*t);if(i<8)b.quad([q[0]+3-1.1,Y(u),q[1]+u*q[3]*2.7],[q[0]+3-1.1,Y(v),q[1]+v*q[3]*2.7],[q[0]+3+1.1,Y(v),q[1]+v*q[3]*2.7],[q[0]+3+1.1,Y(u),q[1]+u*q[3]*2.7])}
    for(const e of[-1.15,1.15]){const L=[];for(let i=0;i<=8;i++){const u=i/8-.5;L.push([q[0]+3+e,.45+1.5*(1-4*u*u),q[1]+u*q[3]*2.7])}b.c('#d8d4c6',.6).t(0).bar(L,.22,.75)}
    pav(q[0]-q[2]*1.45,q[1],{n:6,r:2.7,h:3.6})}
  b.done();G.done(700);
  // 樹：清掉園區內原本隨機的樹，依實際配置重種（兩側與牌樓後方成林，中軸淨空）
  const m=LB.X.elements,wd=(x,z)=>[m[0]*x+m[8]*z+m[12],m[2]*x+m[10]*z+m[14]],iv=new T.Matrix4().copy(LB.X).invert().elements,T0=M.trees,o=[];for(let i=0;i<T0.length;i+=4){const X=T0[i]/10,Z=T0[i+1]/10,x=iv[0]*X+iv[8]*Z+iv[12],z=iv[2]*X+iv[10]*Z+iv[14];if(x>ckWX(z)+.6&&x<CKE+3&&z>437&&z<627)continue;o.push(T0[i],T0[i+1],T0[i+2],T0[i+3])}
  const R=RNG(1980),put=(x0,z0,x1,z1,g)=>{g*=.86;for(let x=x0+g/2;x<x1;x+=g)for(let z=z0+g/2;z<z1;z+=g){const a=x+R.r(-.3,.3)*g,c=z+R.r(-.3,.3)*g;if(ckPond(a,c,1.5))continue;const q=wd(a,c);o.push(Math.round(q[0]*10),Math.round(q[1]*10),2,R.i(80,118))}};
  put(-1203,443,-1177,492,9.5);put(-1203,570,-1177,620,9.5);
  put(-1243,446,-1206,482,9);put(-1226,582,-1206,602,9);
  // 兩側樹林：沿牆成林、環池疏植，靠中軸留草坪
  for(const[z0,z1]of[[443,466],[596,619]])put(-1078,z0,HX-14,z1,9.5);put(HX+13,442,CKE-12,451,9.5);put(HX+13,611,CKE-12,620,9.5);put(CKE-14,466,CKE-3,596,9);
  M.trees=o}
function lmCks(){ // 園區主軸依 OSM 斜 27°（信義路、愛國東路同向），街廓較窄所以整組縮成 .75
  LB.X=new T.Matrix4().makeRotationY(-.3142).setPosition(-1718.4,0,612.1).scale(V3(.75,.75,.75)).multiply(new T.Matrix4().makeTranslation(1057.5,0,-531));
  try{for(const f of[ckHall,()=>ckHouse(-1130,470,0,1),()=>ckHouse(-1130,592,PI,0),
    ()=>ktGate(-1212,531,-PI/2,[-36,-22.5,-8.6,8.6,22.5,36],[[0,17.2,6.85,7.4,23.0,3.5],[-15.5,13.9,5.25,7.5,20.2,3.3],[15.5,13.9,5.25,7.5,20.2,3.3],[-29.2,13.5,4.7,7.0,17.4,3.1],[29.2,13.5,4.7,7.0,17.4,3.1]],{text:1}),
    ()=>ktGate(CKX[0],446,PI,[-11.5,-4.6,4.6,11.5],[[0,9.2,3.3,4.4,11.4,3.4],[-8,6.9,2.2,3.6,8.8,3.0],[8,6.9,2.2,3.6,8.8,3.0]],{k:.55}),
    ()=>ktGate(CKX[0],625,0,[-11.5,-4.6,4.6,11.5],[[0,9.2,3.3,4.4,11.4,3.4],[-8,6.9,2.2,3.6,8.8,3.0],[8,6.9,2.2,3.6,8.8,3.0]],{k:.55}),ckPark])f();
    // 牌樓前跨道視線保留，不在車道上設牆
    const b=new LB(-1212,531,-PI/2);b.zone(b.rect(0,18,30,33),3,15)}finally{LB.X=null}}
