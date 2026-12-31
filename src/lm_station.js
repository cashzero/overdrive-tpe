// ───────── 臺北車站特定區：臺北車站與站前廣場、機捷 A1、新光摩天大樓、亞洲廣場、凱撒、壽德、天成、京站、臺灣博物館與館前路；大直橋 ─────────
// 輪廓與樓層依 OSM，立面依實景照片。街廓比實際小，車站縮為 .65 並維持實際長寬比的方向；大樓高度照實際
// 街廓座標：STX 車站（+z 朝忠孝西路）、SKX 忠孝西路南側（原點為街廓東北角，-x 往西、+z 往南）、QSX 京站
const STX=ktXf(-1867.3,-176.7,-0.2967),SKX=ktXf(-1857,-49.8,-0.3229),QSX=ktXf(-1860,-345,-0.2443);
const R4=(x0,z0,x1,z1)=>[[x0,z1],[x1,z1],[x1,z0],[x0,z0]];
ktSite(SKX,R4(31,3,52,26));ktSite(SKX,R4(76,1,86,8));ktSite(SKX,R4(141,1,164,16));ktSite(QSX,R4(-36,-26,28,24));
// 館前路西側與新光後方：交給街屋產生器，臨路 11–14 樓（OSM），後排 3–7 樓
{const v0=lmView,B=[[-130,5,-97,22,14,5,3],[-130,26,-97,54,12,9,3],[-130,58,-97,83,11,3,3],[-130,87,-97,108,12,5,3],[-128,111,-97,130,11,9,3],[-150,5,-135,40,11,5,1],[-147,44,-135,62,6,2,2],[-144,65,-135,84,5,1,2],[-140,87,-134,104,3,0,2],
  [-78,90,-61,117,9,9,3],[-58,90,-45,117,5,1,3],[-37,90,-22,117,7,2,3],[-19,90,-4,117,4,1,3]];
  lmView=function(){v0();const s=(x,z)=>ktW(SKX,x,z).map(v=>Math.round(v*10));for(const[x0,z0,x1,z1,f,st,e]of B)M.bld.push([f,f>7?370:325,st,f>7?1:2,0,e===3?(x0<-90?'3123':'3131'):'2121',[...s(x1,z1),...s(x0,z1),...s(x0,z0),...s(x1,z0)]])}}
// ── 臺北車站
function lmStation(){try{LB.X=STX;stHall();stPlaza();LB.X=SKX;stTowers();LB.X=QSX;stQsq()}finally{LB.X=null}}
function stHall(){const b=new KB(0,0,0),D=new KB(0,0,0),W=100,Z=50,TL='#7f6a5e',TD='#64534a',GL='#14191b',WH='#ddd9cf',RF='#a8532c';
  b.c('#8f8780',.8).t(2,1.6).prism(b.rect(0,0,W+9,Z+9),0,.45);for(const s of[0,PI]){b.push(0,0,0,s);b.c('#857d76',.85).t(2,.9).steps(0,0,Z/2+5.1,30,.45,1.2,3);b.pop()}
  // 底層柱廊：深色退縮牆、入口燈光
  b.c('#3a302b',.7).t(2,1.6).prism(b.rect(0,0,W-9,Z-9),.45,9.6,{cap:0});b.c('#1a2022',.15).t(1,2.4);for(let f=0;f<4;f++){const w=f%2?Z:W,q=(f%2?W:Z)/2;b.push(0,0,0,f*PI/2);b.box(0,.45,q-4.6,w-22,5.2,.3);b.c('#ffe0b0').t(7,1.1).box(0,8.7,q-2.4,w-6,.1,.5);b.c('#c9b7a4',.6).t(0).box(0,5.9,q-4.4,w-14,.8,.3);b.c('#1a2022',.15).t(1,2.4);b.pop()}
  b.c(TL,.65).t(2,.7);ktPiers(b,b.rect(0,0,W-1.6,Z-1.6),.45,9.6,4.2,1.35,1.6);b.c(TD,.65).prism(b.rect(0,0,W+.6,Z+.6),9.4,10.7,{bot:1});
  // 上部四層：細密格柵＋水平樓板帶
  const P=b.rect(0,0,W-1.4,Z-1.4);ktFloors(b,P,10.7,25.4,3.68,{col:TL,gl:GL,f:.32,e:.75,tp:.6,gt:0,gr:.35});b.c(TL,.65).t(2,.7);ktPiers(b,b.rect(0,0,W-.8,Z-.8),10.7,25.4,8.4,1.2,1.5);
  D.c(TD,.65).t(0);ktPiers(D,P,10.7,25.4,1.4,.28,1.1);
  for(let f=0;f<4;f+=2){b.push(0,0,0,f*PI/2);for(const x of[-38,-23,23,38]){b.c(TL,.65).t(2,.7).box(x,9.4,Z/2+1.1,5.4,1.5,2.2);b.c(TD,.6).t(0).box(x,9.0,Z/2+1,4.4,.5,1.8)}b.pop()}
  // 大屋簷：斜底板、白色封檐板、凹曲四坡、淺色戧脊
  const E=b.rect(0,0,W+12.5,Z+11),I=b.rect(0,0,W-1,Z-1),T1=b.rect(0,0,52,22),y0=26.6,y1=38.4;for(let k=0;k<4;k++){const n=(k+1)%4;b.c('#5c463d',.8).t(2,1.4).quad([E[k][0],25.9,E[k][1]].map((v,i)=>v),[E[n][0],25.9,E[n][1]],[I[n][0],24.6,I[n][1]],[I[k][0],24.6,I[k][1]]);}
  for(let k=0;k<4;k++){const n=(k+1)%4;b.c('#5c463d',.8).t(2,1.4).quad([I[k][0],24.6,I[k][1]],[I[n][0],24.6,I[n][1]],[E[n][0],25.9,E[n][1]],[E[k][0],25.9,E[k][1]])}b.c(WH,.6).t(0).prism(E,25.9,27.0,{cap:0});b.c('#bdb7ab',.6).prism(ktOff(E,.12),26.55,26.8,{bot:1});
  {const f=t=>.66*t+.34*t*t,M_=10;for(let k=0;k<4;k++){const n=(k+1)%4,L=[];for(let i=0;i<=M_;i++){const t=i/M_,q=(A,B)=>[lerp(A[0],B[0],t),y0+.3+(y1-y0)*f(t),lerp(A[1],B[1],t)];L.push([q(E[k],T1[k]),q(E[n],T1[n])])}for(let i=0;i<M_;i++){const u=Math.hypot(L[i][0][0]-E[k][0],L[i][0][2]-E[k][1]);b.c(RF,.5).t(18,.62).quad(L[i][0],L[i][1],L[i+1][1],L[i+1][0],u)}b.c('#cbb4a6',.55).t(0).bar(L.map(p=>p[0]),.7,.35)}}
  // 屋頂天窗：白色女兒牆、五道鋸齒玻璃
  b.c('#8796ab',.5).t(2,2.2).prism(ktOff(T1,1),y1-.8,y1+4.2,{cap:0});b.c('#a9adae',.5).t(0).prism(ktOff(T1,1.15),y1+3.7,y1+4.2,{bot:1,cap:0}).cap(ktOff(T1,-.1),y1+3.2);for(let i=0;i<6;i++){const x=-22.5+i*9;b.c('#8f9a9d',.45).t(8,.9).quad([x-4,y1+3.2,9],[x+3.4,y1+6.0,9],[x+3.4,y1+6.0,-9],[x-4,y1+3.2,-9]);b.c('#d7dad9',.5).t(0).quad([x+3.4,y1+3.2,9],[x+3.4,y1+3.2,-9],[x+3.4,y1+6,-9],[x+3.4,y1+6,9]);b.tri([x-4,y1+3.2,9],[x+3.4,y1+3.2,9],[x+3.4,y1+6,9]).tri([x+3.4,y1+3.2,-9],[x-4,y1+3.2,-9],[x+3.4,y1+6,-9])}
  for(const s of[0,PI]){b.push(0,0,0,s);b.c('#e6e2d8',.5).t(0).box(0,19.4,Z/2+.7,23,4.2,.35);b.text('station',0,21.5,Z/2+.95,21,0,.5);b.pop()}
  b.wall(b.rect(0,0,W+2,Z+2),0,26);b.zone(b.rect(0,0,W+12.5,Z+11),24,45);b.done();D.done(620)}
// 站前廣場：粉紅地磚、拱頂連廊、玻璃燈柱、地下街出口、植栽帶；最西側機捷 A1 站
function stPlaza(){const b=new KB(0,0,0),D=new KB(0,0,0),G=new KB(0,0,0),iv=STX.clone().invert(),q=M.sites.station[1],P=[];for(let i=0;i<q.length;i+=2)P.push(ktW(iv,q[i]/10,q[i+1]/10));
  ktPave(b,P,.13,'#9b8077',2.4);b.c('#c0ada0',.8).t(2,1.2);for(let x=-190;x<96;x+=12)if(x<-62||x>58){const z=ktIn(P,x+1,24)&&ktIn(P,x+1,-24);if(z)b.quad([x,.145,24],[x+1.1,.145,24],[x+1.1,.145,-24],[x,.145,-24])}for(const z of[-12,0,12])b.quad([-182,.146,z+.5],[-60,.146,z+.5],[-60,.146,z-.5],[-182,.146,z-.5]);
  b.c('#4d4c4a',.9).t(2,3).quad([60,.15,26],[70,.15,26],[70,.15,-26],[60,.15,-26]);
  ktWalk(b,D,[[-60,19],[-148,19]],{});ktWalk(b,D,[[-104,15.4],[-104,-21]],{});
  for(const x of[-74,-90,-120,-136]){const z=7;b.c('#4b4340',.5).t(2,1).box(x,0,z,2.4,1,2.4);b.c('#8fa3a4',.12).t(1,1.2).box(x,1,z,1.5,11.5,1.5);b.c('#3a3432',.4).t(0);for(const s of[-1,1])for(const e of[-1,1])b.box(x+s*.8,1,z+e*.8,.34,12.4,.34);b.box(x,12.9,z,2.3,.6,2.3);b.wall(b.rect(x,z,2.4,2.4),0,13)}
  for(const[x,z]of[[-82,-9],[-128,-9],[-158,8]]){b.c('#8a7a70',.7).t(2,1).box(x,0,z,9,.9,5);b.c('#7f979a',.12).t(1,1.5).box(x,.9,z,8.6,3.1,4.6);b.c('#c9c9c4',.5).t(0).box(x,4,z,9.6,.4,5.6);b.wall(b.rect(x,z,9,5),0,4.4)}
  for(const[x0,z0,x1,z1]of[[-146,-24,-110,-15],[-98,-24,-62,-15],[-146,-5,-139,14],[-70,-5,-63,14],[73,-24,80,-8],[73,-3,80,16]]){const w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2;b.c('#8f7d72',.75).t(2,.9);for(const s of[-1,1])b.box(x,0,z+s*d/2,w+.6,.6,.5).box(x+s*w/2,0,z,.5,.6,d+.6);b.c('#56692f',.95).t(20,1).quad([x0,.16,z1],[x1,.16,z1],[x1,.16,z0],[x0,.16,z0]);G.c('#e8f0dc',.8).t(22,1).box(x,.35,z1-.8,w-1,.75,.9);ktFl(G,w>20?2:3).box(x,.35,z0+1,w-1.4,.55,1.2)}
  b.c('#e2ded4',.5).t(0).box(64,3.1,14,4.6,.25,22);for(const z of[5,14,23])b.c('#8b8a86',.5).cyl(65.6,0,z,.1,.1,3.1,8);
  // A1 站：白色金屬板與玻璃的長方盒
  {const X=-214,Z=-2,WT='#d9dcdd';b.push(X,0,Z);b.c('#b9b8b4',.7).t(2,2).prism(b.rect(0,0,54,26),0,.35);b.c('#7f9296',.12).t(1,1.9).prism(b.rect(-7,0,34,19),.35,8.4,{cap:0});b.c(WT,.4).t(8,1.6).prism(b.rect(-7,0,37,22),8.4,10.6,{bot:1}).box(-25,.35,0,1.2,8.2,22);b.c('#7f9296',.12).t(1,1.9).prism(b.rect(17,0,14,17),.35,5.6,{cap:0});b.c(WT,.4).t(8,1.6).prism(b.rect(17.5,0,17,20),5.6,7.2,{bot:1});b.c(WT,.45).t(0);ktPiers(b,b.rect(-7,0,35,20),.35,8.4,5.7,.4,.5);ktSign(b,'a1',-7,9.5,11.16,11.2,1.8,0,{bg:'#4a2a72'});b.wall(b.rect(-7,0,37,22),0,10.6);b.wall(b.rect(18.8,0,14.2,19),0,7);b.pop()}
  b.done();D.done(420);G.done(420);ktTrees(P,[[-146,-24,-110,-15,8.5],[-98,-24,-62,-15,8.5],[73,-24,80,16,8]],{seed:1989,s0:70,s1:95})}
// ── 新光摩天大樓：13 層退縮裙樓（朝車站）、角隅內縮的塔身、層層收分的塔冠
function stTowers(){skTower();skPlaza();ktHotel();skCosmos()}
const skNotch=(r,n,m=1)=>{const a=r-n,c=r-n*2*m;return[[-c,r],[c,r],[c,r-n*.5],[a,r-n*.5],[a,a],[r-n*.5,a],[r-n*.5,c],[r,c],[r,-c],[r-n*.5,-c],[r-n*.5,-a],[a,-a],[a,-(r-n*.5)],[c,-(r-n*.5)],[c,-r],[-c,-r],[-c,-(r-n*.5)],[-a,-(r-n*.5)],[-a,-a],[-(r-n*.5),-a],[-(r-n*.5),-c],[-r,-c],[-r,c],[-(r-n*.5),c],[-(r-n*.5),a],[-a,a],[-a,r-n*.5],[-c,r-n*.5]]};
function skTower(){const b=new KB(-59.8,0,0),D=new KB(-59.8,0,0),PK='#958581',LT='#b1adab',DK='#806b67',GL='#7c868c';
  b.c('#8a817b',.8).t(2,1.8).prism(R4(-18.3,4,18.5,84),0,.3);
  // 裙樓：棕、米石板相間；正中一道玻璃帶
  for(const[w,z0,y0,y1]of[[36.4,8,.3,42],[34,10,42,46.5],[30.5,12,46.5,51],[25,14.5,51,57]]){const P=R4(-w/2,z0,w/2,46);ktFloors(b,P,y0,y1,3.2,{col:'#6c5c57',gl:'#978a82',f:.52,e:.06,gt:2,gp:1.15,gr:.55,tp:1.15});b.c('#8f7d70',.7).t(2,1.4).cap(P,y1);b.c('#a89a8b',.6).t(0).prism(ktOff(P,.18),y1-.5,y1+.25,{bot:1,cap:0})}
  b.push(0,0,8,PI);for(let y=12.4;y<41;y+=3.2)b.c('#a3b1b5',.3).t(1,1.7).box(0,y,.05,11,1.25,.12);for(let y=43;y<50;y+=3.2)b.c('#a3b1b5',.3).t(1,1.7).box(0,y,-3.9,9,1.5,.2);
  b.c('#463a36',.5).t(2,1.2).box(0,.3,.1,26,8.6,.5);b.c('#141a1d',.12).t(1,2).box(0,.3,.4,22,5.4,.3);b.c('#b98f3a',.35).t(0).box(0,6.0,.6,23,.25,.5);ktSign(b,'skl',0,7.6,.62,14.5,2.0,0,{bg:'#4a3a34'});b.c('#b98f3a',.3).t(0).push(0,35.4,.2);extr(b,Array.from({length:24},(_,i)=>[Math.cos(i/24*TAU)*2.2,Math.sin(i/24*TAU)*.95]),.25);b.pop();ktSign(b,'mits',-13.4,14,.35,5.2,1.7);b.pop();
  // 塔身
  const Z=61;b.push(0,0,Z);D.push(0,0,Z);const S=skNotch(14.8,2.9);b.c('#6c5c57',.65).t(2,1.2).prism(b.rect(0,0,36,34),.3,16,{});ktFloors(b,S,.3,186,3.72,{col:PK,gl:GL,f:.56,e:.14,gt:1,gp:1.9,gr:.2,tp:1.25,r:.6});
  // 每面中央凸窗帶
  for(let f=0;f<4;f++){b.push(0,0,0,f*PI/2);const P=[[-5.8,15.5],[5.8,15.5],[5.8,14.2],[-5.8,14.2]];for(let y=20,i=0;y<180;y+=3.72,i++){b.c(LT,.55).t(2,1.25).prism(P,y+.2,y+1.9,{bot:1});b.c('#76828a',.22).t(1,1.5).prism(P.map(p=>[p[0]*.97,p[1]-.12]),y+1.9,y+3.92,{cap:0})}b.c(DK,.6).t(2,1.2).box(0,180,14.6,12.6,7.5,2.2);b.c('#d8dadb',.4).t(0);for(const x of[-3.7,0,3.7])b.box(x,181.5,15.8,3,1.7,.15).box(x,184.3,15.8,3,1.2,.15);b.pop()}
  // 塔冠：六層收分，每層一道淺色壓頂
  let y=186;for(const[r,h,n]of[[13.2,8,2.6],[11.6,7,2.3],[9.8,7,2],[7.7,8,1.6],[5.4,9,1.2]]){ktFloors(b,skNotch(r,n),y,y+h,3.6,{col:DK,gl:'#8f827e',f:.6,e:.1,gt:2,gp:1.2,gr:.5,tp:1.2});b.c('#b3a29e',.55).t(0).prism(ktOff(skNotch(r,n),.45),y+h-.7,y+h,{bot:1});for(const[u,v]of[[1,1],[1,-1],[-1,1],[-1,-1]])b.c(DK,.6).box(u*(r-n*.9),y+h,v*(r-n*.9),1.2,2.4,1.2);y+=h}
  b.c(DK,.55).t(2,1).prism(b.rect(0,0,6.4,6.4),y,y+3);b.c('#7a5a56',.5).t(0).prism(b.rect(0,0,9,9),y+3,y+3.4,{bot:1}).prism(b.rect(0,0,8.8,8.8),y+3.4,y+6.4,{top:b.rect(0,0,.8,.8)});b.c('#c9b08a',.35).lathe(0,y+6.2,0,[[.5,0],[.35,1],[.6,1.5],[.2,2.2],[.1,7.5],[0,7.6]],10);b.c('#ff3a22').t(7,6).cyl(0,y+13.7,0,.22,.22,.6,8);
  b.wall(b.rect(0,0,36,34),0,16);b.wall(b.rect(0,0,31.4,31.4),16,186);b.pop();D.pop();b.wall(R4(-18.4,7,18.4,46),0,57);b.done();D.done(500)}
// 亞洲廣場大樓：深棕花崗石，正面深凹、兩側圓弧窗塔，頂部柱廊；凱撒、壽德在公園路口東側
function skPlaza(){const b=new KB(-21,0,0),D=new KB(-21,0,0),BR='#6d5047',GL='#262d30';b.c('#8a817b',.8).t(2,1.8).prism(R4(-19,4,19,84),0,.3);
  ktFloors(b,R4(-16,7,16,80),.3,30,4.2,{col:BR,gl:GL,f:.62,e:.15,tp:1.2});b.c('#7a5f55',.6).t(2,1.3).cap(R4(-16,7,16,80),30);b.c('#8a6d62',.6).t(0).prism(ktOff(R4(-16,7,16,80),.5),29.2,30.4,{bot:1,cap:0});
  b.push(0,0,7,PI);b.c('#31393c',.12).t(1,1.3).loft(0,12,-.6,[[0,9,2.6,2.6],[11,9,2.6,2.6]],24);b.c('#141a1d',.12).t(1,2).box(0,.3,.1,26,5,.4);b.c('#ffe9c4').t(7,.9).box(0,5.5,.4,27,.7,.3);b.pop();
  // 塔樓：U 形
  const U=[[-15.5,78],[15.5,78],[15.5,10],[8,10],[8,17],[-8,17],[-8,10],[-15.5,10]];ktFloors(b,U,30,93,3.5,{col:BR,gl:GL,f:.5,e:.18,tp:1.1});b.c('#5b423a',.65).t(2,1.2);ktPiers(b,U,30,93,6.8,1.1,.9);
  for(const x of[-11.7,11.7])for(let y=30;y<92;y+=3.5){b.c('#7d5f54',.6).t(2,1).loft(x,y,9.6,[[0,2.9,1.9,2.4],[1.5,2.9,1.9,2.4]],16);b.c('#3b4649',.12).t(1,1.2).loft(x,y+1.5,9.6,[[0,2.8,1.75,2.4],[2.02,2.8,1.75,2.4]],16)}
  b.c(BR,.6).t(2,1.3).prism(R4(-16.4,9.2,16.4,78.8),93,95.5,{bot:1});ktPiers(b,R4(-15.6,10,15.6,78),95.5,99,4.4,1.2,1.2);b.c('#3d2f2a',.7).prism(R4(-13,13,13,75),95.5,99,{cap:0});b.c('#7d6055',.6).prism(R4(-16.8,8.8,16.8,79.2),99,101,{bot:1});b.c('#77746d',.8).box(0,101,44,16,4,30);
  b.wall(R4(-16.5,6.5,16.5,80.5),0,101);b.done();D.done(500)}
function ktHotel(){ // 凱撒：深石基座拱窗、白色格子牆；壽德：深色玻璃帷幕夾橘棕側牆
  {const b=new KB(38,14.5,PI),W=32,Z=34,P=b.rect(0,0,W,Z),WT='#d6d4cd';b.c('#5d5a55',.65).t(17,.9).prism(P,0,13);for(let f=0;f<4;f++){const w=W,q=Z/2-(f%2?1:0)+(f%2?-.0:0),r=(f%2?W:Z)/2,l=f%2?Z:W;b.push(0,0,0,f*PI/2);const n=5;for(let i=0;i<n;i++){const x=(i-(n-1)/2)*l/n;b.c('#6f6b65',.6).t(0);b.push(x,6.2,r);extr(b,[[-2.4,0],[2.4,0],...Array.from({length:13},(_,j)=>[Math.cos(j/12*PI)*2.4,2.6+Math.sin(j/12*PI)*2.2])],.18);b.c('#5f8088',.1).t(1,1.2);b.push(0,.25,.1);extr(b,[[-2,0],[2,0],...Array.from({length:13},(_,j)=>[Math.cos(j/12*PI)*2,2.4+Math.sin(j/12*PI)*1.8])],.14);b.pop();b.pop();b.c('#1a2022',.12).t(1,1.6).box(x,.3,r+.05,l/n-1.2,4.6,.14)}b.pop()}b.c('#77736c',.6).t(0).prism(ktOff(P,.5),12.4,13.4,{bot:1});
    ktFloors(b,b.rect(0,0,W-1,Z-1),13.4,65,3.23,{col:WT,gl:'#4d5a5e',f:.5,e:.22,tp:1.6,gp:1.5});b.c(WT,.6).t(0);ktPiers(b,b.rect(0,0,W-1,Z-1),13.4,65,4.4,.6,.7);b.c('#c4c1b8',.6).prism(ktOff(b.rect(0,0,W-1,Z-1),.6),65,66.2,{bot:1});b.box(0,66.2,-4,20,4.2,16);ktSign(b,'caesar',0,10.9,Z/2+.75,11,1.75,0,{bg:'#8a1420'});b.wall(P,0,66);b.done()}
  {const b=new KB(80.5,5,PI),W=36,Z=19;b.c('#403a36',.6).t(2,1.3).prism(b.rect(0,0,W,Z),0,9);b.c('#141a1d',.12).t(1,1.8).box(0,.3,Z/2,W-6,5,.3);ktFloors(b,b.rect(0,0,W-7,Z-1),9,70,3.4,{col:'#33302e',gl:'#1f2527',f:.36,e:.08,tp:1.5,r:.35});b.c('#7d6550',.6).t(2,1.4);for(const s of[-1,1])b.box(s*(W/2-2),9,0,3.8,63.5,Z);b.c('#3a3532',.6).box(0,70,0,W-8,2.6,Z-1);b.wall(b.rect(0,0,W,Z),0,72);b.done()}}
function skCosmos(){ // 天成大飯店：混凝土直肋、頂端拱形窗
  const b=new KB(146,9,PI),W=40,Z=27,P=b.rect(0,0,W,Z),CN='#8f8a80';b.c('#6d5a4e',.65).t(2,1.2).prism(P,0,9.5);b.c('#141a1d',.12).t(1,1.6).box(0,.3,Z/2,W-5,4.6,.3);b.c('#2a2f30',.15).t(1,1.3).prism(b.rect(0,0,W-1.6,Z-1.6),9.5,58,{cap:0});b.c(CN,.75).t(0);ktPiers(b,b.rect(0,0,W-1,Z-1),9.5,54,2.9,.95,1.1);b.t(2,1.4).prism(ktOff(P,.3),54.6,60,{bot:1});
  for(let f=0;f<4;f++){const l=f%2?Z-1:W-1,r=(f%2?W-1:Z-1)/2,n=Math.round(l/2.9),w=l/n;b.push(0,0,0,f*PI/2);b.c(CN,.75).t(0);for(let i=0;i<n;i++){const x=-l/2+(i+.5)*w,h=w/2-.3;for(let j=0;j<8;j++){const a=PI-j/8*PI,c=PI-(j+1)/8*PI;b.quad([x+Math.cos(a)*h,52.6+Math.sin(a)*h,r+.4],[x+Math.cos(c)*h,52.6+Math.sin(c)*h,r+.4],[x+Math.cos(c)*h,55,r+.4],[x+Math.cos(a)*h,55,r+.4])}}b.pop()}
  ktSign(b,'cosmos',0,57.3,Z/2+.55,20,3.2,0,{bg:'#5a5850'});b.c('#8a857b',.75).t(2,1.4).box(0,60,-3,16,4,12);b.wall(P,0,60);b.done()}
// ── 京站時尚廣場與臺北轉運站
function stQsq(){const b=new KB(0,0,0),D=new KB(0,0,0),P=[[-29,28],[33,25],[30,-28],[-40,-28]],GL='#3c5560',FR='#6f7678';b.c('#8a8682',.8).t(2,1.8).prism(ktOff(P,1.6),0,.25);b.c('#33383a',.5).t(2,1.6).prism(P,.25,6,{cap:0});b.c(GL,.1).t(1,2.2).prism(P,6,31,{cap:0});b.c('#c9ced0',.4).t(0).prism(ktOff(P,1.1),5.4,6.6,{bot:1}).prism(ktOff(P,.5),30,32,{bot:1});b.c(FR,.4);ktPiers(D,P,6.6,30,2.6,.18,.4);for(const y of[12,18,24])b.c(FR,.4).prism(ktOff(P,.16),y,y+.4,{bot:1});
  b.c('#141a1d',.12).t(1,2).box(2,.3,26.6,44,4.6,.3);ktSign(b,'qsq',2,8.6,27.9,17,2.7,.048,{bg:'#0d1012'});
  // 飯店棟：玻璃帷幕、白色立框、頂部鋼架
  b.push(4,0,14,.02);D.push(4,0,14,.02);const Q=b.rect(0,0,50,17);b.c(GL,.08).t(1,1.75).prism(Q,32,72,{cap:0});b.c('#77736f',.6).t(2,1.6).cap(Q,72);b.c('#b9bfc0',.4).t(0);ktPiers(b,Q,32,72,3.6,.5,.7);for(let y=35.4;y<72;y+=3.4)D.c('#59666b',.4).t(0).prism(ktOff(Q,.1),y,y+.35,{bot:1,cap:0});b.c('#5d6163',.4).t(0);ktPiers(b,ktOff(Q,.6),72,76,5,.35,.35);b.prism(ktOff(Q,1.2),76,76.7,{bot:1});b.pop();D.pop();
  // 住宅棟：紅棕磚面、圓弧頂架
  for(const x of[-25,-4,17]){const R=b.rect(x,-15,15,17);ktFloors(b,R,31,76,3.2,{col:'#8f6353',gl:'#353c3e',f:.45,e:.2,tp:.9});b.c('#7d5547',.7).t(2,.9);ktPiers(b,R,31,76,5,1,.9);b.c('#9a8f86',.6).t(0).lathe(x,76,-15,[[7,0],[7,3],[6.4,3.2]],20);for(let i=0;i<12;i++){const a=i/12*TAU;D.c('#8d9294',.4).box(x+Math.sin(a)*7.6,76,-15+Math.cos(a)*7.6,.25,5,.25)}b.lathe(x,81,-15,[[7.9,0],[7.9,.4],[7.2,.4],[7.2,0]],24)}
  b.wall(P,0,32);b.wall(b.rect(4,14,50,17),32,77);b.done();D.done(520)}
// ── 國立臺灣博物館與館前路（路軸正對博物館門廊）
function lmMuseum(){try{LB.X=SKX;stMuseum();stStreet()}finally{LB.X=null}}
function stMuseum(){const b=new KB(-87,160,PI),D=new KB(-87,160,PI),ST='#c3bcab',S2='#b6af9e',CU='#7e8e84',GR='#75736d';b.push(0,0,0,0,.9);D.push(0,0,0,0,.9);
  b.c(GR,.8).t(17,.7).prism(b.rect(0,0,75,18),0,1.7).prism(b.rect(0,-1,26,27),0,1.7);
  // 兩翼、角樓、中央棟
  const win=(x,y,z,w,h,ry=0)=>{b.push(x,y,z,ry);b.c(ST,.7).t(0).box(0,-.35,.08,w+.7,.3,.5).box(0,h,.05,w+.6,.35,.4);b.c('#20262a',.2).t(14,.8).box(0,0,.04,w,h,.12);b.c('#8f8a7c',.6).t(0).box(0,0,.12,.1,h,.08).box(0,h*.5,.12,w,.1,.08);b.pop()},corn=(P,y)=>{b.c(S2,.65).t(0).prism(ktOff(P,.35),y-1.5,y-1.1,{bot:1}).prism(ktOff(P,.75),y-.5,y,{bot:1})};
  for(const s of[-1,1]){const w=b.rect(s*21,0,17,14);b.c(ST,.75).t(17,.75).prism(w,1.7,12.2);corn(w,12.2);b.c(CU,.55).t(18,.8);const A=ktOff(w,.4);for(const z of[1,-1]){b.push(s*21,12.3,0,z>0?0:PI);b.quad([-8.9,0,7.3],[8.9,0,7.3],[8.9,2.4,0],[-8.9,2.4,0]);b.pop()}
    for(const z of[0,PI]){b.push(s*21,0,0,z);for(const x of[-6,-2,2,6]){win(x,3.0,7.05,1.5,2.7);win(x,7.7,7.05,1.5,2.3)}b.c('#c6c0b0',.7).t(0);for(const x of[-8,-4,0,4,8])b.lathe(x,1.9,7.3,[[.62,0],[.62,.3],[.52,.5],[.44,8.0],[.6,8.3],[.66,8.7]],12);b.pop()}
    const p=b.rect(s*33.4,0,9.4,17.4);b.c(ST,.75).t(17,.75).prism(p,1.7,14);corn(p,13.4);b.c(ST,.7).t(0);ktPiers(b,ktOff(p,-.5),14,15.1,1.6,.5,.5);b.prism(ktOff(p,-.1),15.0,15.4,{bot:1,cap:0});for(let i=0;i<4;i++){const r=1-i*.22;b.c('#7c8c82',.5).t(8,.9).prism(b.rect(s*33.4,0,6.8*r,12*r),14+i*.9,14.9+i*.9)}for(const z of[0,PI]){b.push(s*33.4,0,0,z);for(const x of[-2.4,2.4]){win(x,3,8.75,1.6,2.8);win(x,7.7,8.75,1.6,2.4)}b.pop()}for(const z of[-5,0,5]){win(s*38.12,3,z,1.6,2.8,s*PI/2);win(s*38.12,7.7,z,1.6,2.4,s*PI/2)}}
  const C=b.rect(0,-1,25,24);b.c(ST,.75).t(17,.8).prism(C,1.7,17);corn(C,17);b.c(CU,.55).t(18,.8).prism(ktOff(C,-1),17,18.4,{top:b.rect(0,-1,18,17)});b.c(ST,.72).t(17,.7).prism(b.rect(0,-1,17,16.4),17,21);corn(b.rect(0,-1,17,16.4),21.2);b.c(ST,.7).t(17,.6).prism(ngon(8,8.4,PI/8).map(p=>[p[0],p[1]-1]),21,23.2);
  // 穹頂：銅綠肋、玻璃
  {const R=7.3,N=9,y=23.2;b.c('#87978d',.45).t(8,.8);const pf=Array.from({length:N+1},(_,i)=>{const a=i/N*PI*.46;return[R*Math.cos(a),R*1.02*Math.sin(a)]});b.lathe(0,y,-1,pf,32,{smooth:1});b.c('#54685f',.5).t(0);for(let i=0;i<16;i++){const t=i/16*TAU;b.tube(pf.map(p=>[Math.sin(t)*(p[0]+.04),y+p[1],-1+Math.cos(t)*(p[0]+.04)]),.13,5)}for(const k of[0,3,6])b.lathe(0,y+pf[k][1],-1,[[pf[k][0]+.05,-.12],[pf[k][0]+.2,0],[pf[k][0]+.05,.12]],32);b.lathe(0,y+pf[N][1]-.1,-1,[[1.3,0],[1.3,1],[1.5,1.1],[.9,1.8],[.2,2.2],[.1,3.6],[0,3.6]],12)}
  // 門廊：六根多立克柱、山花、台階
  b.c(GR,.8).t(17,.7).prism(b.rect(0,14,22.5,7.5),0,1.7);b.c('#7d7b74',.85).t(2,.9).steps(0,0,20.4,23,1.7,5.4,9);for(let i=0;i<6;i++)b.c('#c9c3b3',.7).t(0).lathe(-9.3+i*3.72,1.7,16.2,[[.98,0],[.98,.35],[.86,.5],[.84,3],[.68,9.6],[.95,10.0],[1.0,10.2]],20).t(0).box(-9.3+i*3.72,11.9,16.2,2.0,.4,2.0);
  b.c(ST,.72).t(17,.8).box(0,12.3,14.2,21.6,2.3,6.4);b.c(S2,.65).t(0).box(0,14.6,14.2,22.8,.45,7.4);b.text('museum',0,13.4,17.45,9);{const T0=[[-11.4,15.05],[11.4,15.05],[0,19.3]];b.push(0,0,11);b.c(ST,.72).t(0);extr(b,T0,6.1);b.pop();b.c(S2,.65);b.push(0,0,16.6);extr(b,[[-12.2,14.9],[0,19.2],[0,20.1],[-12.2,15.8]],1.3);extr(b,[[0,19.2],[12.2,14.9],[12.2,15.8],[0,20.1]],1.3);b.pop();b.c(CU,.55).t(18,.8).quad([-11.9,15.1,17.8],[0,19.7,17.8],[0,19.7,5],[-11.9,15.1,5]).quad([0,19.7,17.8],[11.9,15.1,17.8],[11.9,15.1,5],[0,19.7,5]);D.c('#cfc9ba',.7).t(0);const el=(x,y,a,c,d)=>{D.push(x,y,17.05);extr(D,Array.from({length:14},(_,i)=>[Math.cos(i/14*TAU)*a,Math.sin(i/14*TAU)*c]),d);D.pop()};el(0,17,1.0,1.35,.4);el(0,17,.7,1,.55);for(const s of[-1,1])for(let i=0;i<6;i++){el(s*(1.7+i*1.15),16.25+(i%2)*.35-.02*i,.75-.05*i,.42-.04*i,.22);el(s*(1.5+i*1.1),16.95-i*.24,.42,.3-.02*i,.3)}}
  b.c('#20262a',.25).t(10,.8).box(0,1.7,11.1,3,5.6,.3);for(const x of[-5.6,5.6])win(x,2.6,11.05,1.8,3.4);for(const x of[-7.4,0,7.4])win(x,8.4,11.05,1.6,2.4);for(const s of[-1,1]){b.c('#5f5b54',.7).t(17,.6).box(s*13,0,20,2.4,2.2,3);D.c('#2c2f2e',.4).t(0).lathe(s*13,2.2,20,[[.4,0],[.18,.4],[.12,2.4],[.3,2.6]],8);D.c('#fff0cc').t(7,.9);for(const e of[-1,0,1])D.lathe(s*13+e*.6,4.6+(e?0:.5),20,[[0,0],[.28,.2],[.28,.4],[0,.6]],10)}
  b.wall(b.rect(0,0,77,18.5),0,14);b.wall(b.rect(0,3,26,29),0,20);b.pop();D.pop();b.done();D.done(420)}
function stStreet(){const b=new KB(0,0,0),G=new KB(0,0,0),D=new KB(0,0,0),X0=-170,q=(x0,z0,x1,z1,y,c,pr=1.6,t=2)=>b.c(c,.85).t(t,pr).quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]);
  // 街區鋪面（西界沿中山南北向路緣斜切）、館前路車道與人行道、襄陽路
  const wx=z=>-168.5+.28*z;ktPave(b,[[wx(1),1],[-3,1],[-3,133],[wx(133),133]],.11,'#8d8883',1.6);q(-92.5,2,-81.5,133,.13,'#4b4b4a',4);q(wx(121)+4,121,-3,129,.14,'#4b4b4a',4);q(-94,133,-80,140,.13,'#8d8883');ktPave(b,[[-122,138],[-52,138],[-52,146],[-122,146]],.12,'#a39c8c',2);
  b.c('#c9c5ba',.7).t(0);for(const x of[-92.9,-81.1])b.box(x,0,61,.3,.26,118);b.c('#e6e4dc',.8);for(let z=8;z<118;z+=9)b.quad([-87.1,.14,z+4],[-86.9,.14,z+4],[-86.9,.14,z],[-87.1,.14,z]);
  for(let z=10;z<120;z+=11)for(const x of[-94.4,-79.6]){b.c('#77736c',.8).t(2,.7).box(x,0,z+5.5,1.1,.5,3);G.c('#e8f0dc',.8).t(22,1).box(x,.4,z+5.5,.8,.6,2.7);D.c('#33413f',.45).t(0).cyl(x,0,z,.09,.07,5,8);D.c('#fff0cc').t(7,1).lathe(x,5,z,[[0,0],[.3,.2],[.3,.5],[0,.75]],10)}
  // 博物館後方：圓形噴水池與草坪、紅柱涼亭
  b.push(-60,0,205);ktWater(b,ngon(24,9),.45,{col:'#3d6a66',rw:.8,rh:.6});b.c('#6f6b62',.9).t(0).loft(0,0,0,[[0,2.2,2,2.2],[.9,1.6,1.4,2],[1.6,.4,.4,2]],9);b.c('#dfe9ea',.2).lathe(0,1.5,0,[[.18,0],[.1,2.6],[0,3.4]],8);b.c('#a39c8c',.8).t(2,1.2).lathe(0,.02,0,[[12.4,0],[12.4,.09],[9.4,.09]],32);b.pop();const E=new KB(0,0,0);b.push(-30,0,196);E.push(-30,0,196);ktPav(b,E,{n:6,r:3.6,h:3.4,k:.36});b.pop();E.pop();E.done(420);
  for(let i=0;i<9;i++)Math.abs(i-4)>1&&ktBush(G,-121+i*8.5,146.3,i%2?ktBall(1):ktCone(3.2,1),1);ktFl(G,2).box(-110,.05,145,20,.5,1.2).box(-63,.05,145,20,.5,1.2);
  b.done();G.done(420);D.done(360);ktTrees([[4,0],[4,224],[-112,224],[-172,0]],[[-52,140,-8,186,9],[-124,178,-76,220,9.5],[-46,206,-6,222,9],[-44,186,-38,200,8]],{seed:228});
  {const o=[];for(let z=12.2;z<118;z+=11)for(const x of[-95.6,-78.4]){if(x>-90&&z>84&&z<92)continue;const p=ktW(SKX,x,z);o.push(Math.round(p[0]*10),Math.round(p[1]*10),2,58)}M.trees=M.trees.concat(o)}}
// ── 大直橋：米白色單一曲塔立於南岸的中央縫，塔頂向北傾跨河；暗紅鋼索，北側八索、南側兩面背索（衛星圖、街景 2025-02）
// 位置與高度都取自橋面：兩向橋面之間的中央縫就是塔與鋼索的位置，塔立在南岸水邊往陸側 8 m
function lmDazhi(){const Q=WD.rib.filter(r=>r.t==='K'&&r.n==='大直橋').sort((a,b)=>b.p[0][2]-a.p[0][2]);if(Q.length!==2)return;const[NB,SB]=Q,n=NB.p.length,CR='#d3cdb9',RD='#6e2026';
  // 每一站：北上橋面左緣 a、南下橋面左緣 c（以最近點配對）、中點 m
  const ed=(r,i)=>{const w=r.wv?r.wv[i]:r.w;return[r.p[i][0]-r.nr[i][0]*w,r.p[i][1],r.p[i][2]-r.nr[i][1]*w]},ST=[];for(let i=0;i<n;i++){const a=ed(NB,i),q=ribNear(SB,a[0],a[2]),e=ribAt(SB,q.s),w=ribW(SB,q.s),c=[e.x+e.tz*w,e.y,e.z-e.tx*w];ST.push({a,c,m:a.map((v,k)=>(v+c[k])/2),s:NB.s[i]})}
  const at=s=>{let i=0;while(i<n-2&&ST[i+1].s<s)i++;const f=clamp((s-ST[i].s)/(ST[i+1].s-ST[i].s)),L=k=>ST[i][k].map((v,j)=>lerp(v,ST[i+1][k][j],f));return{a:L('a'),c:L('c'),m:L('m')}};
  const wet=ST.find(q=>GND.terr(q.m[0],q.m[2])<-1.2);if(!wet)return;const s0=wet.s-8,P0=at(s0).m,P1=at(s0+40).m,ry=Math.atan2(P1[0]-P0[0],P1[2]-P0[2]),b=new KB(P0[0],P0[2],ry,P0[1]),R=new KB(P0[0],P0[2],ry,P0[1]);
  const inv=new T.Matrix4().makeRotationY(ry).setPosition(P0[0],P0[1],P0[2]).invert(),lc=p=>{const v=V3(...p).applyMatrix4(inv);return[v.x,v.y,v.z]},mid=z=>lc(at(s0+z).m); // 塔座標：+z 沿橋向北
  const edge=(z,sd)=>{const r=sd>0?SB:NB,p=at(s0+z).m,q=ribNear(r,p[0],p[2]),e=ribAt(r,q.s),w=ribW(r,q.s)+3.3;return lc([e.x-e.tz*w,e.y,e.z+e.tx*w])}; // 橋面外緣
  // 塔身中心線：下段近直、上段急彎向北
  const C=[[0,0],[7,13],[13,23.5],[18.5,31.5],[24.5,38.5],[31,43.5],[37,46]],N=26,L=[];for(let i=0;i<=N;i++){const t=i/N*(C.length-1),k=Math.min(C.length-2,t|0),f=t-k,p=j=>C[clamp(j,0,C.length-1)],h=a=>{const v=[p(k-1)[a],p(k)[a],p(k+1)[a],p(k+2)[a]];return .5*(2*v[1]+(v[2]-v[0])*f+(2*v[0]-5*v[1]+4*v[2]-v[3])*f*f+(3*v[1]-v[0]-3*v[2]+v[3])*f*f*f)};L.push([h(0),h(1)])}
  const ring=i=>{const a=L[Math.max(0,i-1)],c=L[Math.min(N,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1]),tz=(c[0]-a[0])/l,ty=(c[1]-a[1])/l,t=i/N,w=lerp(1.0,.85,t),d=lerp(3.7,1.25,Math.pow(t,.8)),k=.3,p=L[i],f=(x,o)=>[x,p[1]-tz*o,p[0]+ty*o];return[f(-w+k,d),f(w-k,d),f(w,d-k),f(w,-d+k),f(w-k,-d),f(-w+k,-d),f(-w,-d+k),f(-w,d-k),f(-w+k,d)]};
  b.c(CR,.6).t(2,3.2);const S=[];for(let i=0;i<=N;i++)S.push(ring(i));for(let i=0;i<N;i++)for(let j=0;j<8;j++)b.quad(S[i][j],S[i][j+1],S[i+1][j+1],S[i+1][j]);{const e=S[N],m=[0,L[N][1],L[N][0]];b.c('#b9b29d',.6).t(0);for(let j=0;j<8;j++)b.tri(e[j],e[j+1],m)}
  b.c('#b9b4a3',.7).t(0).prism([[-1.15,6],[1.15,6],[1.15,-6],[-1.15,-6]],0,.75);b.c('#ff3a22').t(7,6).cyl(0,L[N][1]+1.3,L[N][0],.2,.2,.5,8);
  // 塔座：橋面下的混凝土墩，上寬下窄，立在南岸
  {const g=Math.min(GND.terr(P0[0],P0[2]),0)-P0[1]-1;b.c('#aaa595',.8).t(2,3).prism([[-1.2,2.6],[1.2,2.6],[1.2,-2.6],[-1.2,-2.6]],g,-.02,{top:[[-1.45,5.6],[1.45,5.6],[1.45,-5.6],[-1.45,-5.6]]});b.wall([[-1.2,2.6],[1.2,2.6],[1.2,-2.6],[-1.2,-2.6]],g,0)}
  // 中央縫鋪面：兩向橋面內緣之間的混凝土板，跟著橋面起伏
  b.c('#8f8c82',.9).t(2,2.4);for(let i=0;i<n-1;i++){const p=ST[i],q=ST[i+1],o=.41,w=k=>Math.hypot(k.a[0]-k.c[0],k.a[2]-k.c[2]);if(w(p)<1.3||w(q)<1.3)continue;const I=(k,u,y)=>{const f=o/w(k),e=u==='a'?k.a.map((v,j)=>lerp(v,k.c[j],f)):k.c.map((v,j)=>lerp(v,k.a[j],f));e[1]+=y;return lc(e)};b.quad(I(p,'c',.02),I(p,'a',.02),I(q,'a',.02),I(q,'c',.02));b.quad(I(p,'a',-.42),I(p,'c',-.42),I(q,'c',-.42),I(q,'a',-.42))}
  const tp=t=>{const f=t*N,i=Math.min(N-1,f|0);return[lerp(L[i][0],L[i+1][0],f-i),lerp(L[i][1],L[i+1][1],f-i)]};
  // 主索（中央雙索，錨在中央縫）與背索（錨在橋面兩側的外伸座）
  R.c(RD,.45).t(0);for(let i=0;i<8;i++){const p=tp(.985-i*.075),m=mid(79-i*8.2);for(const s of[-1,1])R.tube([[s*.5,p[1]-.7,p[0]+.3],[m[0]+s*.55,m[1]+.9,m[2]]],.13,6);b.c('#8f8a7c',.6).t(0).box(m[0],m[1]+.03,m[2],1.6,1,1.6)}
  for(let i=0;i<6;i++){const p=tp(.96-i*.085),z=-33.4+i*2.4;for(const s of[-1,1]){const e=edge(z,s);R.tube([[s*.7,p[1],p[0]-.8],[e[0],e[1]+.9,e[2]]],.14,6);b.c('#b9b4a3',.7).t(0).box(e[0],e[1]-1.3,e[2],.8,2.4,1.5).box(e[0]+(e[0]>0?-1:1)*1.55,e[1]-1.25,e[2],2.5,.75,1.1)}}
  b.wall([[-1.05,4.2],[1.05,4.2],[1.05,-4.2],[-1.05,-4.2]],0,8);b.done();R.done(900);
  // 橋名石（北端引道西側的平地）
  {const q=ST[n-2],e=SB.nr[1],w=SB.w+5.2,x=SB.p[1][0]+e[0]*w,z=SB.p[1][2]+e[1]*w;if(!laneHit(OCC.circ(x,z,2.4))&&!OCC.hit(OCC.circ(x,z,2.2),0,2.6,'rbl')){const k=new KB(x,z,Math.atan2(e[0],e[1]));k.c('#8f8b82',.85).t(17,.8).loft(0,0,0,[[0,2.6,.7,3],[1.6,2.5,.6,3],[2.4,1.6,.45,2.4],[2.7,.5,.3,2]],18);ktSign(k,'dazhi',0,1.15,.78,3.4,1.1,0,{bg:'#77736a'});k.wall(k.rect(0,0,5.2,1.5),0,2.6);k.done(500)}}}
// 舊函式各含多棟：跳過要換掉的那棟，再蓋新的
{const a=lmOld,c=lmNeihuBridges,d=lmTowers;lmTowers=function lmTowers(){ktSkip(d,[[-1990,-52]])};lmOld=function lmOld(){ktSkip(a,[[-1993,308]]);LMK.fn_='lmMuseum';lmMuseum()};lmNeihuBridges=function lmNeihuBridges(){const q=lmDeck('大直橋',-87.5,-2400);ktSkip(c,[[q?q.x:0,q?q.z:0]]);const n=LMK.fn_;LMK.fn_='lmDazhi';lmDazhi();LMK.fn_=n}}
