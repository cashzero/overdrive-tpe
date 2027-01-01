// ───────── 小巨蛋、北藝中心、永樂市場、捷運內湖站 CITYLINK、江南街社區與凱旋酒店：依正射影像與街景重做 ─────────
// 平面取自正射影像（cvK 為「影像像素→遊戲公尺」），整體等比縮小放進遊戲的街廓；樓高接近實際。
// 可重用元件（b 為 KB，尺寸公尺）：
//   cvRing(P,s,t)        輪廓往脊線收攏的一圈（曲面屋頂用）；cvShell 逐層疊瓦的金屬曲面屋頂
//   cvTower(b,D,P,y0,y1,{…}) 住宅／飯店塔樓：真的有陽台、深色直條與頂部框架
//   cvDeck 高架平台＋玻璃欄杆＋柱列；cvStripes 條紋鋪面；cvTreeBench 樹穴圍椅；cvPalm 高瘦的棕櫚（種在綠地上）
{const D=(k,w,h,f,s)=>ltDef(k,w,h,f,s),ser='"Noto Serif TC","Times New Roman",serif',one=(k,w,h,t,col,o={})=>D(k,w,h,(g,W,H)=>ltFit(g,t,W/2,H*.54,W*.97,H*(o.k||.84),{col,...o}),o.s||.6);
 one('cv_yongle',900,150,'永樂布業商場','#b3221c',{ff:ser,wt:900});one('cv_market',480,120,'永樂市場','#b3221c',{ff:ser,wt:900});D('cv_poster',520,560,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#cdb58d');q.addColorStop(1,'#8d6f4c');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<4;i++){const x=w*(.03+i*.245),W=w*.215,t=h*(.30-.05*(i%2)),b=h*.80;g.fillStyle=['#7d5a3c','#8c6a48','#6d4e36','#84613f'][i];g.fillRect(x,t,W,b-t);g.fillStyle='#a98a62';g.beginPath();g.moveTo(x,t);g.quadraticCurveTo(x+W/2,t-h*.13,x+W,t);g.fill();g.fillStyle='#d9c49c';for(const y of[t+4,t+(b-t)*.34,t+(b-t)*.66])g.fillRect(x-3,y,W+6,5);g.fillStyle='#3b2a1e';for(let r=0;r<2;r++)for(let k=0;k<3;k++){const X=x+W*(.10+k*.30),Y=t+(b-t)*(.10+r*.33);g.fillRect(X,Y+10,W*.2,h*.075);g.beginPath();g.arc(X+W*.1,Y+10,W*.1,PI,0);g.fill()}g.fillRect(x+W*.1,b-h*.12,W*.8,h*.12)}g.fillStyle='#6b5238';g.fillRect(0,h*.80,w,h*.2);g.fillStyle='rgba(235,215,175,.25)';for(let k=0;k<9;k++)g.fillRect(0,h*(.81+k*.021),w,2);ltFit(g,'大稻埕',w*.80,h*.93,w*.32,h*.09,{col:'#efe0be',ff:ser})},.45);
 one('cv_opera',560,110,'大稻埕戲苑','#2c2b29',{ff:ser});
 D('cv_city',900,300,(g,w,h)=>{g.fillStyle='#d8437f';g.fillRect(0,0,w,h);g.fillStyle='#e76a9a';for(let i=0;i<7;i++){g.beginPath();g.arc(w*(.06+i*.16),h*(.2+.6*(i%2)),h*.34,0,TAU);g.fill()}ltFit(g,'CITYLINK',w*.40,h*.46,w*.66,h*.46,{col:'#ffffff',wt:900});ltFit(g,'內湖店',w*.40,h*.82,w*.4,h*.2,{col:'#ffffff'});g.fillStyle='#ffffff';g.beginPath();g.arc(w*.86,h*.5,h*.3,0,TAU);g.fill();g.fillStyle='#d8437f';g.beginPath();g.arc(w*.86,h*.5,h*.17,0,TAU);g.fill()},.6);
 one('cv_cl',620,110,'CITYLINK','#f4f4f2',{wt:900});one('cv_mrt',420,110,'捷運內湖站','#f4f4f2');
 one('cv_sen',520,120,'凱 旋 酒 店','#5b4a34',{ff:ser});
 one('cv_pac',900,120,'臺北表演藝術中心','#e9ecec',{wt:700});}
const cvBar=(b,A,B,r=.12,n=6)=>b.tube([A,B],r,n);
// 輪廓 P 往脊線 s（函式：點→脊線上的點）收攏 t（0–1）
const cvRing=(P,s,t)=>P.map(p=>{const c=s(p);return[lerp(p[0],c[0],t),lerp(p[1],c[1],t)]});
// 疊瓦金屬曲面：S=[[t,y]…] 由下而上，每層下緣外凸 e
function cvShell(b,P,s,S,o={}){const{col='#b9bdbe',r=.36,pr=1.5,e=.004}=o,n=P.length;for(let k=0;k<S.length-1;k++){const A=cvRing(P,s,S[k][0]-e),B=cvRing(P,s,S[k+1][0]);b.c(k%2?col:o.col2||col,r).t(8,pr);let u=0;for(let i=0;i<n;i++){const j=(i+1)%n;b.quad([A[i][0],S[k][1],A[i][1]],[A[j][0],S[k][1],A[j][1]],[B[j][0],S[k+1][1],B[j][1]],[B[i][0],S[k+1][1],B[i][1]],u);u+=Math.hypot(A[j][0]-A[i][0],A[j][1]-A[i][1])}}const T_=S.at(-1);if(T_[0]<.995)b.cap(cvRing(P,s,T_[0]),T_[1]);return b}
// 高架平台：板、欄杆、柱
function cvDeck(b,D,P,y,o={}){const{th=.5,col='#a9aba7',cs=7,cr=.28,rail=1,no=[]}=o;b.c(col,.8).t(2,1.8).prism(P,y-th,y,{bot:1});if(rail)ktSides(P).forEach((s,i)=>{if(no.includes(i))return;const ry=-Math.atan2(s.d[1],s.d[0]);D.push(s.a[0]+s.d[0]*s.l/2-s.n[0]*.12,y,s.a[1]+s.d[1]*s.l/2-s.n[1]*.12,ry);D.c('#a8c0c4',.1).t(14,.1).box(0,.06,0,s.l-.1,.95,.05);D.c('#cfd4d5',.35).t(8).box(0,1.0,0,s.l,.07,.09);D.pop()});for(const s of ktSides(P)){const n=Math.max(1,Math.round(s.l/cs));for(let i=0;i<n;i++){const t=(i+.5)/n*s.l,x=s.a[0]+s.d[0]*t-s.n[0]*.9,z=s.a[1]+s.d[1]*t-s.n[1]*.9;b.c('#8f918e',.75).t(0).cyl(x,.12,z,cr,cr,y-th-.1,10);b.zone(b.rect(x,z,.8,.8),0,y)}}return b}
// 條紋鋪面：在多邊形 P 內鋪寬 w、間距 g 的直條（沿 v 方向），以掃描線裁切
function cvStripes(L,b,P,w,g,col,o={}){const y=o.y??.158,B=OCC.bb(P);b.c(col,.85).t(2,1.5);for(let u=Math.ceil(B[0]/g)*g;u<B[2];u+=g){const cut=x=>{const o=[];for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length];if((a[0]>x)!==(c[0]>x))o.push(a[1]+(c[1]-a[1])*(x-a[0])/(c[0]-a[0]))}return o.sort((a,c)=>a-c)},A=cut(u),C=cut(u+w);if(A.length!==C.length)continue;for(let k=0;k+1<A.length;k+=2)b.quad([u,y,A[k+1]],[u+w,y,C[k+1]],[u+w,y,C[k]],[u,y,A[k]])}return b}
// 樹穴與八角木圍椅
function cvTreeBench(b,D,L,u,v,o={}){const{r=1.6,k=0,s=95,col='#7a4a34'}=o,O=ngon(8,r,PI/8).map(p=>[p[0]+u,p[1]+v]);b.c('#5a4a38',.95).t(0).cap(ktOff(O,-.5),.2);for(const q of ktSides(O)){const ry=-Math.atan2(q.d[1],q.d[0]),x=q.a[0]+q.d[0]*q.l/2-q.n[0]*.25,z=q.a[1]+q.d[1]*q.l/2-q.n[1]*.25;D.c('#6b6c69',.7).t(0).box(x,.15,z,.16,.34,.4,ry);D.c(col,.65).t(0);for(const e of[-.17,0,.17])D.box(x-q.n[0]*e,.49,z-q.n[1]*e,q.l-.04,.05,.14,ry)}for(const q of ktSides(O)){const m=[q.a[0]+q.d[0]*q.l/2-q.n[0]*.25,q.a[1]+q.d[1]*q.l/2-q.n[1]*.25];ktTight(b,ktW2(m[0],m[1],-Math.atan2(q.d[1],q.d[0]),xyR(0,0,q.l-.3,.36)),0,.55)}L.tree(u,v,k,s);return b}
// 塔樓：P 平面（同 prism 順序），每面依寬度分格；bal＝有陽台的格、dk＝深色直條的格（以格號 % per 判斷）
function cvTower(b,D,P,y0,y1,o={}){const{fh=3.3,bay=3.4,col='#b3b1aa',dk='#34373a',gl='#25343c',per=4,bal=[1],dark=[3],rail='#8fa9ad',wall='tile',frame=0}=o,n=Math.round((y1-y0)/fh),h=(y1-y0)/n,tx=wall==='tile'?[25,.55]:[2,1.6];b.c(col,.7).t(...tx).prism(P,y0,y1,{cap:0});b.c('#8c8d89',.9).t(0).cap(P,y1-.4);
  ktSides(P).forEach((s,si)=>{if(s.l<2.4)return;const m=Math.max(1,Math.round(s.l/bay)),w=s.l/m,ry=Math.atan2(s.n[0],s.n[1]);for(let i=0;i<m;i++){const t=(i+.5)*w,k=(i+si)%per;b.push(s.a[0]+s.d[0]*t,0,s.a[1]+s.d[1]*t,ry);D.push(s.a[0]+s.d[0]*t,0,s.a[1]+s.d[1]*t,ry);
      if(dark.includes(k)){b.c(dk,.6).t(8,1.2).box(0,y0,.03,w*.9,y1-y0+.5,.5)}
      for(let f=0;f<n;f++){const y=y0+f*h;if(bal.includes(k)){b.c('#20282d',.15).t(14,.5).box(0,y+.12,.03,w*.84,h-.5,.06);b.c(col,.7).t(0).box(0,y-.16,.62,w*.96,.22,1.3,0,{bot:1});for(const e of[-1,1])b.box(e*(w*.48-.08),y,.62,.14,h-.2,1.2);D.c(rail,.15).t(14,.3).box(0,y+.10,1.2,w*.9,.92,.05);D.c('#c9cdcd',.4).t(8).box(0,y+1.02,1.2,w*.94,.07,.08)}
        else{const q=dark.includes(k)?.32:.03;b.c('#d5d5d0',.6).t(0).box(0,y+.72,q,w*.62+.16,h*.56+.16,.12);b.c(gl,.12).t(14,.3).box(0,y+.8,q+.06,w*.62,h*.56,.06);D.c('#d5d5d0',.5).t(0).box(0,y+.8,q+.1,.06,h*.56,.05)}}
      b.pop();D.pop()}});
  xyParapet(b,P,y1-.4,1.5,o.par||col);
  if(frame){const Q=ktOff(P,-.6);b.c('#5a5f62',.5).t(8,1);for(const s of ktSides(Q)){const m=Math.max(1,Math.round(s.l/3.6)),ry=-Math.atan2(s.d[1],s.d[0]);for(let i=0;i<=m;i++)b.box(s.a[0]+s.d[0]*s.l*i/m,y1,s.a[1]+s.d[1]*s.l*i/m,.3,frame,.3,ry);b.box(s.a[0]+s.d[0]*s.l/2,y1+frame,s.a[1]+s.d[1]*s.l/2,s.l+.3,.35,.35,ry)}}
  return b}
const cvPalm=(L,u,v,s=100)=>L.tree(u,v,1,s);

// ───────── 臺北小巨蛋：北面扇形藍玻璃大廳＋透鏡狀深灰挑檐，後方疊瓦銀色場館，東側兩座白頂附屬館 ─────────
const CVA=new KLot(337,-404,0,[[-65,70],[71,70],[71,-68],[-65,-80]],{seed:21});
function lmArena(){const L=CVA;L.open();const b=L.kb(),D=L.kb(),K=.195,X=(x,y)=>[(x-700)*K,(y-780)*K],C=X(650,760),pt=(a,r)=>[C[0]+Math.sin(a)*r,C[1]-Math.cos(a)*r];
  // 地坪：灰白花崗石廣場，臨路磚紅帶，南側草坪
  L.pave(b,L.P,'#b3afa6',2,1.7);L.pave(b,[[-65,-74],[71,-62],[71,-68],[-65,-80]],'#8f5f52',2,.8,.157);L.pave(b,[[-65,70],[71,70],[71,58],[-65,58]],'#6d8a48',20,1,.17);
  // 基座：西、南側灰石板圓弧牆，上緣一圈水平窗
  const BS=xyP([[515,600],[470,660],[440,725],[430,790],[436,850],[450,905],[478,960],[515,1002],[560,1031],[605,1047],[650,1054],[700,1054],[745,1047],[795,1028],[840,1000],[880,968],[920,925],[960,880],[985,830],[1008,790],[1008,668],[850,668],[850,600]].map(p=>X(...p)));
  b.c('#a3a5a2',.7).t(2,2.2).prism(BS,.1,9.6,{cap:0});b.c('#8d908f',.85).t(0).cap(BS,9.2);b.c('#c2c4c2',.6).t(0).prism(ktOff(BS,.25),9.2,9.9,{cap:0,bot:1});b.c('#2f5a70',.1).t(1,2.4).prism(ktOff(BS,.05),6.2,8.4,{cap:0});b.c('#7d8182',.5).t(8).prism(ktOff(BS,.12),6.0,6.25,{bot:1}).prism(ktOff(BS,.12),8.35,8.6,{bot:1});
  for(const s of ktSides(BS)){if(s.l<2)continue;const n=Math.round(s.l/2.6);for(let i=0;i<n;i++){const t=(i+.5)/n*s.l;D.c('#7d8182',.5).t(0).box(s.a[0]+s.d[0]*t,6.2,s.a[1]+s.d[1]*t,.12,2.2,.22,-Math.atan2(s.d[1],s.d[0]))}}
  // 場館：北端隨大廳弧線，南端半圓；牆身往內收的疊瓦金屬板
  const H=[];for(let i=0;i<=26;i++){const a=lerp(-.68,.87,i/26);H.push(pt(a,253*K))}H.push(X(797,652),X(800,700),X(800,760),X(800,820));for(let i=0;i<=22;i++){const a=i/22*PI,q=X(645,880);H.push([q[0]+Math.cos(a)*155*K,q[1]+Math.sin(a)*155*K])}H.push(X(490,820),X(490,760),X(490,700),X(490,640));const HP=xyP(H),z0=X(0,690)[1],z1=X(0,880)[1],sx=X(645,0)[0],sp=p=>[lerp(sx,p[0],p[1]<z0-18?.35:0),clamp(p[1],z0,z1)],S=[];
  for(let y=8;y<25.5;y+=1.6)S.push([-.012*Math.sin(PI*(y-8)/17)+.10*Math.pow((y-8)/17.6,3),y]);for(let i=0;i<=9;i++){const t=i/9;S.push([lerp(.10,.97,t),25.6+6.2*(1-Math.pow(1-t,2.3))])}
  cvShell(b,HP,sp,S,{col:'#b4b9bb',col2:'#a9aeb1',pr:1.7,e:.005});
  for(const t of[.30,.62]){const Q=cvRing(HP,sp,t),y=25.6+6.2*(1-Math.pow(1-(t-.1)/.87,2.3));D.c('#7f8587',.5).t(0).bar([...Q,Q[0]].map(p=>[p[0],y+.02,p[1]]),.35,.12)}
  // 大廳玻璃：下窄上寬往外傾，藍灰斜柱與橫框
  const A0=.838,N=38,rb=258*K+1,rt=258*K+7.4,yT=24.4,g=(a,y)=>{const r=lerp(rb,rt,y/yT);const p=pt(a,r);return[p[0],y,p[1]]};
  for(let i=0;i<N;i++){const a=lerp(-A0,A0,i/N),c=lerp(-A0,A0,(i+1)/N);b.c('#2f6f90',.08).t(1,2.6).quad(g(c,.2),g(a,.2),g(a,yT),g(c,yT),i*1.4)}
  for(const y of[4.4,9.2,14,18.8])for(let i=0;i<N;i++){const p=g(lerp(-A0,A0,i/N),y),q=g(lerp(-A0,A0,(i+1)/N),y);b.c('#41607c',.45).t(8,1).bar([p,q],.3,.28)}
  const col=(a0,y0,a1,y1,r=.34)=>{const p=g(a0,y0),q=g(a1,y1),o=(v,a)=>[v[0]+Math.sin(a)*.7,v[1],v[2]-Math.cos(a)*.7];b.tube([o(p,a0),o(q,a1)],r,9)};b.c('#4f6c88',.4).t(8,1);for(let i=0;i<=19;i++){const a=lerp(-A0,A0,i/19);col(a,.2,a,yT)}for(const s of[-1,1])for(const k of[0,2]){const a=s*(A0-k*.088),c=s*(A0-(k+1)*.088);col(a,.2,c,yT,.26);col(c,.2,a,yT,.26)}
  for(const s of[-1,1]){const p=pt(s*A0,rb),q=pt(s*A0,225*K),P=pt(s*A0,rt),A=[[p[0],.2,p[1]],[q[0],.2,q[1]],[q[0],yT+1,q[1]],[P[0],yT+1,P[1]]];b.c('#6d7f8c',.4).t(8,1.4);s>0?b.quad(A[1],A[0],A[3],A[2]):b.quad(...A)}
  // 挑檐：中央厚、兩端收尖的透鏡
  const Y=27.4,ro=313*K+1.2,ri=228*K,E=A0+.035,M_=44,th=a=>.35+3.5*Math.pow(Math.max(0,Math.cos(a/E*PI/2)),.75);for(let i=0;i<M_;i++){const a=lerp(-E,E,i/M_),c=lerp(-E,E,(i+1)/M_),f=(t,r,y)=>{const p=pt(t,r);return[p[0],y,p[1]]};b.c('#4d5358',.42).t(8,2.2).quad(f(c,ro,Y-th(c)),f(a,ro,Y-th(a)),f(a,ro,Y),f(c,ro,Y));b.c('#6b7074',.6).t(8,2.4).quad(f(c,ro,Y),f(a,ro,Y),f(a,ri,Y+.5),f(c,ri,Y+.5));b.c('#34393d',.6).t(8,1.6).quad(f(a,ro,Y-th(a)),f(c,ro,Y-th(c)),f(c,rt-.6,yT),f(a,rt-.6,yT));if(i%3===1)D.c('#fff0d6').t(7,1.3).box(...f((a+c)/2,(ro+rt)/2,Y-th(a)*.62-1.35),.5,.1,.5)}
  for(const s of[-1,1]){const f=(r,y)=>{const p=pt(s*E,r);return[p[0],y,p[1]]};const A=[f(ro,Y-th(E)),f(ri,Y-2.2),f(ri,Y+.5),f(ro,Y)];b.c('#4d5358',.42).t(8,2);s>0?b.quad(A[1],A[0],A[3],A[2]):b.quad(...A)}
  // 入口：台階、門廳、看板柱
  for(let i=-3;i<=3;i++){const a=i*.17,p=pt(a,rb+.9);b.push(p[0],.15,p[1],PI-a);b.c('#20272c',.2).t(14,.4).box(0,0,0,5.6,3.3,.5);b.c('#8fa0ac',.4).t(8,1).box(0,3.3,.6,6.4,.34,2.2,0,{bot:1});for(const e of[-1.4,0,1.4])D.push(p[0],.15,p[1],PI-a).c('#c3cbd0',.35).t(8).box(e,0,.3,.08,3.2,.08).pop();b.pop()}
  {const p=pt(0,rb+3.1);b.text('arena',p[0],5.6,p[1],15,PI,1.4)}
  // 東側附屬館（冰上樂園、副館）：白色緩拱屋頂
  for(const[x0,y0,x1,y1,h]of[[830,668,1005,918,18.6],[862,592,1005,652,16.4]]){const[u0,v0]=X(x0,y0),[u1,v1]=X(x1,y1),P=R4(u0,v0,u1,v1);b.c('#b3b5b2',.6).t(8,2.2).prism(P,9.2,h,{cap:0});b.c('#8f9493',.6).t(24,.8).prism(ktOff(P,.1),h-3,h,{cap:0});const m=12,f=i=>h+1.9*Math.sin(i/m*PI);for(let i=0;i<m;i++){const a=lerp(u0-.6,u1+.6,i/m),c=lerp(u0-.6,u1+.6,(i+1)/m);b.c('#dfe0dc',.55).t(8,2.4).quad([a,f(i),v1+.6],[c,f(i+1),v1+.6],[c,f(i+1),v0-.6],[a,f(i),v0-.6])}for(const s of[1,-1]){b.push((u0+u1)/2,0,s>0?v1+.55:v0-.55,s>0?0:PI);const w=(u1-u0)/2+.6;b.c('#c9cbc7',.6).t(0);extr(b,[[-w,h-.7],[w,h-.7],...Array.from({length:m+1},(_,i)=>[lerp(w,-w,i/m),h+1.9*Math.sin(i/m*PI)])],.3);b.pop()}
    b.c('#24323a',.12).t(14,.3);for(let i=0;i<5;i++)b.box(u1+.03,11.2,lerp(v0,v1,(i+.5)/5),.1,3,(v1-v0)/5*.6)}
  ktFans(b,...(p=>[p[0],9.2,p[1]])(X(812,760)),1,6,{p:2.6});
  // 廣場：車阻、旗桿燈、樹
  for(let i=0;i<14;i++){const u=-60+i*9.6;D.c('#d8a43a',.55).t(0).cyl(u,.15,-72.5+(u+65)*.088,.07,.07,.85,8)}for(const u of[-44,-26,14,34,56])ktLotLamp(D,u,-66+(u+65)*.088,PI/2,7.5);
  for(const[u,v]of[[-58,-52],[-60,-40],[-59,-28],[46,-52],[58,-50],[46,-38],[60,-38],[66,-24]])cvTreeBench(b,D,L,u,v,{s:78,r:1.35,col:'#8b8e8c'});
  L.hedge([[-62,60],[-20,60],[24,60],[68,60]],1,.8,1,.16);
  ktTight(b,ktOff(BS,.1),0,12);ktTight(b,ktOff(HP,.1),0,32);ktTight(b,xyP([...Array.from({length:13},(_,i)=>pt(lerp(-A0,A0,i/12),rb+.4)),pt(A0,200*K),pt(-A0,200*K)]),0,26);
  b.zone(xyP([...Array.from({length:13},(_,i)=>pt(lerp(-E,E,i/12),ro)),pt(E,ri),pt(-E,ri)]),22,29);b.done();D.done(700)}

// ───────── 臺北表演藝術中心：波浪玻璃方塊、黑色服務塔樓、銀色懸挑劇場盒與球劇場 ─────────
const CVP=new KLot(-1325,-2922,8,/* 東側退到基河路人行道外 */[[-40,60],[5.6,60],[11,53.5],[32.2,27.1],[40.2,15.8],[45.6,6.8],[46.8,4.3],[50,-10],[46,-62],[-34,-62],[-42,-20]],{seed:33});
function lmPac(){const L=CVP;L.open();const b=L.kb(),D=L.kb(),SV='#c3c8ca',BK='#262a31';
  L.pave(b,L.P,'#8b8d8a',2,1.5);cvStripes(L,b,[[-34,-61],[45,-61],[49,-10],[45.8,4],[39.5,15.5],[31.5,26.5],[16,46],[-20,46],[-20,-20],[-34,-20]],1.7,4.1,'#d6d5cd');
  // 北側草坡、南側樹帶
  L.island(b,ktSm([[-30,-60],[-8,-60],[-4,-54],[-12,-49],[-30,-50],[-30,-60]],2).slice(0,-1));L.island(b,ktSm([[6,-60],[38,-60],[40,-54],[22,-51],[6,-54],[6,-60]],2).slice(0,-1));L.island(b,[[-14,59],[5,59],[10.6,52],[-14,52]]);
  const wave=h=>{const o=[],N=19,q=6,[W,V]=h;for(let k=0;k<4;k++){const A=k&1?V:W,B=k&1?W:V,a=k*PI/2,c=Math.cos(a),s=Math.sin(a);for(let i=0;i<N;i++)for(let j=0;j<q;j++){const t=(i+j/q)/N;const x=-A+2*A*t,z=B+Math.abs(Math.sin((i+j/q)*PI))*.95;o.push([x*c+z*s,-x*s+z*c])}}return o};
  // 中央方塊：波浪玻璃，外掛密集水平遮陽
  const CW=20.5,CV=23.5,Y0=12.5,Y1=50;b.c('#7d959c',.1).t(1,3.4).prism(wave([CW,CV]),Y0,Y1);const Q=b.rect(0,0,CW*2+2.3,CV*2+2.3);b.c('#30383d',.45).t(8,1.4);for(let y=Y0+1.7;y<Y1-1;y+=1.75)b.prism(Q,y,y+.26,{bot:1});b.c('#4a5358',.45).prism(ktOff(Q,.1),Y0-.6,Y0+.5,{bot:1}).prism(ktOff(Q,.1),Y1-.4,Y1+.9);
  // 屋頂花園與天井
  b.c('#6f8f49',.95).t(20,1).cap(b.rect(0,0,CW*2-3,CV*2-3),Y1+.96);for(const[u,v,r]of[[-12,-14,4.6],[10,-17,3.2],[12,6,3.4],[-10,16,3],[4,18,4]])b.c('#c9c7bf',.8).t(0).cyl(u,Y1+.9,v,r,r,.16,18);b.c('#cdd0ce',.5).t(8).box(2,Y1+.9,0,9,.8,15);b.c('#1c2327',.3).t(1,3).box(2,Y1+1.7,0,7.6,.05,13.4);
  // 西側黑色波紋鋁板服務塔樓：一高一低，兩層溝縫
  xyV(b,BK,.42,.55);b.prism(R4(-29.5,-19,-20.2,14),.15,58.5);b.prism(R4(-39,-8,-31,23.5),.15,42).prism(R4(-39,-24,-31,-11),.15,47);b.c('#15181c',.6).t(0).prism(R4(-31.2,-22,-29.3,22),.15,40).prism(R4(-38,-11.2,-32,-7.8),.15,39);
  D.c('#30363d',.4).t(28,.55);for(const[u,v,w,y,h,ry]of[[-24.8,14.06,7,20,14,0],[-24.8,-19.06,7,28,20,PI],[-35,23.56,6,14,20,0],[-39.06,8,18,20,16,-PI/2],[-39.06,-17.5,10,26,16,-PI/2]])D.box(u,y,v,w,h,.06,ry);
  xyPlant(b,-24.8,-3,7,22,58.4,2.4);xyPlant(b,-35,8,6,20,41.9,2.6);
  // 懸挑劇場盒：底面往外斜升；A 近方塊側底高、B 外側底高
  const box=(u0,u1,vi,vo,ya,yb,yt)=>{const n=vo>vi?1:-1,a=n>0?[[u0,yb,vo],[u1,yb,vo],[u1,ya,vi],[u0,ya,vi]]:[[u0,ya,vi],[u1,ya,vi],[u1,yb,vo],[u0,yb,vo]],c=a.map(p=>[p[0],yt,p[2]]);b.c(SV,.34).t(8,3.2).hex(a,c);b.c('#9da3a6',.5).t(0).prism(b.rect((u0+u1)/2,(vi+vo)/2,u1-u0-.8,Math.abs(vo-vi)-.8),yt,yt+.35);for(let i=1;i<6;i++){const u=lerp(u0,u1,i/6);D.c('#98a0a4',.5).t(0).box(u,yb+.2,vo+n*.02,.07,yt-yb-.3,.05)}};
  box(-15.5,17.5,22.6,49,12.6,20.5,38);box(-24,3.5,-22.6,-48,12.6,21,37);
  b.c('#1b2126',.15).t(1,3).box(11.5,24,49.05,9,2.6,.3).box(17.55,25,40,.3,2.4,14);b.c('#1b2126',.15).box(-14,30,-48.05,9,3,.3).box(3.55,24,-40,.3,2.4,10);
  // 東側球劇場
  {const sp=[];for(let i=0;i<=22;i++){const a=(i/22-.5)*PI;sp.push([Math.max(.01,Math.cos(a)*15),Math.sin(a)*15])}b.c('#a7aeb1',.28).t(8,1.9).lathe(29.5,28,-4,sp,60,{smooth:1});b.c('#6f777b',.4).t(8).lathe(22.6,28,-4,[[13.4,-.5],[13.9,-.5],[13.9,.5],[13.4,.5]],48);for(const y of[-6.5,6.5]){const r=Math.sqrt(225-y*y)+.04;D.c('#80888b',.5).t(0).lathe(29.5,28+y,-4,[[r,-.09],[r+.05,0],[r,.09]],60)}}
  // 地面層：架高的大廳、斜柱、公共平台
  xyG(b,'#4d6066',4.2,2,.05).prism(R4(-17,-17,17,17),.15,9.4,{cap:0});b.c('#2b3036',.6).t(8,1.6).prism(b.rect(0,0,CW*2+1,CV*2+1),9.4,Y0,{bot:1});for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(Math.abs(i)+Math.abs(j)>2)D.c('#fff0d2').t(7,1.4).box(i*9,9.3,j*10,1.6,.08,1.6);
  b.c('#24282d',.45).t(8,1);for(const[u,v,U,V,y]of[[-12,30,-13,40,17.4],[13,30,15,41,17.7],[-19,-30,-21,-38,16.8],[0,-30,1.5,-39,17.2],[-18,20,-18,21,10],[18,20,18,21,10],[18,-20,18,-21,10],[24,-3,27,-3,14]]){b.tube([[u,.15,v],[U,y,V]],.72,12);ktTight(b,b.rect(u,v,1.6,1.6),0,8)}
  cvDeck(b,D,xyP([[-39.5,25],[-16,25],[-16,33],[-39.5,33]]),4.9,{cs:6});cvDeck(b,D,xyP([[-30,-46],[-20,-46],[-20,-25],[-30,-25]]),4.9,{cs:6,no:[0]});b.c('#a9aba7',.8).t(0).steps(-13.6,.15,29,4,4.75,8,16,PI/2);b.zone(R4(-17.8,26.8,-9.4,31.2),0,5);
  ktHelix(b,D,-28,45.5,{r0:3.6,r1:8.4,p:4.7,n:1.05,a0:PI*.4,col:'#7f817d',cn:9});
  ltText(b,'cv_pac',0,10.7,CV+.62,17,0,1.1);ltText(b,'cv_pac',CW+.62,10.7,14,13,PI/2,1.1);
  for(const[u,v]of[[-24,-55],[-14,-55],[14,-56],[24,-56],[34,-56],[-8,55.5],[0,55.5],[6.5,54.5]])L.tree(u,v,2,82);for(const[u,v]of[[44,-40],[44,-28],[28,24],[22.5,33]])cvTreeBench(b,D,L,u,v,{s:80,r:1.5,col:'#9a9c99'});
  for(const[u,v]of[[30,-46],[14,-46],[38,14],[11,49]])ktPost(D,u,v,4.6);
  xyWall(b,b.rect(0,0,35,35),0,9.4);xyWall(b,Q,9.4,51);xyWall(b,R4(-39.2,-24.2,-20,23.7),0,58);b.zone(R4(-15.5,22,17.5,49.2),12,39);b.zone(R4(-24,-48.2,3.5,-22),12,38);b.zone(ngon(16,15.2).map(p=>[p[0]+29.5,p[1]-4]),13,43);xyWall(b,ngon(14,15).map(p=>[p[0]+29.5,p[1]-4]),13,43);b.done();D.done(620);ltDone(900)}

// ───────── 永樂市場（永樂布業商場、大稻埕戲苑）：紅磚量體、石柱騎樓、轉角斜玻璃窗，白色高層與臨迪化街廣場 ─────────
const CVY=new KLot(-2350,-820,0,R4(-26.5,-31,26.5,31),{seed:47});
function lmYongle(){const L=CVY;L.open();const b=L.kb(),D=L.kb(),BR='#b8694a',GR='#a7a39a',LN='#c4c0b6';
  L.pave(b,L.P,'#a59f95',2,1.2);L.pave(b,R4(-26.5,-31,-14,31),'#b2a99b',25,-.6,.157);L.pave(b,R4(-14,-31,26.5,31),'#8f5645',2,.5,.158);
  // 平面：主體＋西南八角角樓＋東北圓角
  const BD=xyP([[-10,-25],[20,-25],[24,-21],[24,24],[-1,24],[-1,28],[-7,28],[-12.5,22.5],[-12.5,14.5],[-10,12]]),y1=5.2,OCT=ngon(8,8.2,PI/8).map(p=>[p[0]-5.6,p[1]+20.8]),UP=xyP([[-6,-22],[20,-22],[21,-21],[21,22],[2,22],[2,13],[-6,13]]);
  // 騎樓：花崗石方柱、紅磚襯、灰色石梁
  b.c('#4a3a33',.85).t(0).prism(ktOff(BD,-3.4),.15,y1,{cap:0});for(const s of ktSides(BD)){if(s.l<3)continue;const n=Math.max(1,Math.round(s.l/5.6)),ry=Math.atan2(s.n[0],s.n[1]);for(let i=0;i<=n;i++){const t=i/n*s.l,x=s.a[0]+s.d[0]*t-s.n[0]*.5,z=s.a[1]+s.d[1]*t-s.n[1]*.5;b.c(GR,.75).t(2,.7).box(x,.15,z,1.05,1.7,1.05,ry);b.c(BR,.85).t(4).box(x,1.85,z,.86,2.5,.86,ry);b.c(GR,.75).t(0).box(x,4.2,z,1.05,.5,1.05,ry);ktTight(b,ktW2(x,z,ry,b.rect(0,0,1,1)),0,y1)}
    for(let i=0;i<n;i++){const t=(i+.5)/n*s.l,x=s.a[0]+s.d[0]*t-s.n[0]*3.36,z=s.a[1]+s.d[1]*t-s.n[1]*3.36;b.push(x,.15,z,ry);if((i+Math.round(s.a[0]))%3===0){b.c('#8f9698',.5).t(23,.22).box(0,.05,0,3.9,3.3,.14)}else{b.c('#23292c',.15).t(14,.5).box(0,.05,0,3.9,3.3,.12);b.c('#ffe6b8').t(7,.6).box(0,3.4,0,3.9,.12,.2);const R=hash2(x,z),CC=['#a8483a','#c9a24e','#4f7a86','#7d5a8c','#5f8a54','#c98a9a'];for(let k=0;k<7;k++)D.push(x,.15,z,ry).c(CC[(R*97+k*5|0)%6],.9).t(0).cyl(-1.5+k*.5,.1,.42,.13,.13,1.5+.5*hash2(k,x),8).pop()}b.pop()}}
  b.c(LN,.7).t(2,1.6).prism(ktOff(BD,.35),y1-.2,y1+1.25,{bot:1});b.c('#8b867c',.7).t(0).prism(ktOff(BD,.5),y1+1.15,y1+1.45,{bot:1});
  // 二樓：露台石欄杆、磚牆木窗；三至五樓磚牆與橫窗
  const W2=ktOff(BD,-1.2);b.c(BR,.85).t(4).prism(W2,y1+1.4,10.4,{cap:0});for(const s of ktSides(BD)){if(s.l<3)continue;const p=(t,e=.0)=>[s.a[0]+s.d[0]*t+s.n[0]*e,y1+1.45,s.a[1]+s.d[1]*t+s.n[1]*e];ktRail(D,[p(.3,.1),p(s.l-.3,.1)],{h:1.0,sp:2.8,col:'#b0aba0'})}
  for(const s of ktSides(W2)){if(s.l<3)continue;const n=Math.max(1,Math.round(s.l/3.4)),ry=Math.atan2(s.n[0],s.n[1]);for(let i=0;i<n;i++){const t=(i+.5)/n*s.l;b.push(s.a[0]+s.d[0]*t,0,s.a[1]+s.d[1]*t,ry);b.c('#8d8a83',.7).t(0).box(0,7.0,.04,2.2,2.6,.1);b.c('#2b3a42',.12).t(14,.4).box(0,7.1,.1,1.95,2.4,.06);D.push(s.a[0]+s.d[0]*t,0,s.a[1]+s.d[1]*t,ry).c('#7a5a42',.6).t(0).box(0,7.1,.15,.07,2.4,.05).box(0,8.4,.15,1.95,.07,.05).pop();b.pop()}}
  b.c(LN,.7).t(0).prism(ktOff(W2,.4),10.2,10.9,{bot:1});const PD=xyP([[-8.6,-23.6],[20,-23.6],[22.6,-21],[22.6,22.6],[3,22.6],[3,13],[-8.6,13]]);b.c('#c17a55',.85).t(4).prism(PD,10.8,19.5,{cap:0});b.c('#8f8d87',.9).t(0).cap(PD,19.2);xyParapet(b,PD,19.2,1.1,'#b57250');
  for(const s of ktSides(PD)){if(s.l<4)continue;const n=Math.max(1,Math.round(s.l/6.6)),w=s.l/n,ry=Math.atan2(s.n[0],s.n[1]);for(let i=0;i<=n;i++){const t=i*w;b.c('#e0dbd0',.7).t(0).box(s.a[0]+s.d[0]*t,10.8,s.a[1]+s.d[1]*t,.9,9.4,.7,ry)}for(let i=0;i<n;i++){b.push(s.a[0]+s.d[0]*(i+.5)*w,0,s.a[1]+s.d[1]*(i+.5)*w,ry);for(const y of[11.9,15.6])ktStrip(b,0,y,w*.78,1.7,4,{fr:'#d9d4c8',gl:'#3c4e58'});b.pop()}}
  // 八角角樓：外傾深色玻璃與磚紅厚檐
  b.c('#24343f',.08).t(1,2.4).prism(ktOff(OCT,-.9),10.8,16,{top:ktOff(OCT,.2),cap:0});for(let i=0;i<8;i++){const a=ktOff(OCT,-.85),c=ktOff(OCT,.26),j=(i+1)%8;b.c('#2a2d30',.5).t(0);for(const t of[0,.25,.5,.75])b.bar([[lerp(a[i][0],a[j][0],t),10.8,lerp(a[i][1],a[j][1],t)],[lerp(c[i][0],c[j][0],t),16,lerp(c[i][1],c[j][1],t)]],.14,.1);for(const f of[.02,.36,.68]){const p=[lerp(a[i][0],c[i][0],f),lerp(10.8,16,f),lerp(a[i][1],c[i][1],f)],q=[lerp(a[j][0],c[j][0],f),lerp(10.8,16,f),lerp(a[j][1],c[j][1],f)];b.bar([p,q],.12,.12)}}
  b.c('#c98262',.8).t(4).prism(ktOff(OCT,.55),16,18,{bot:1});b.c('#9a9790',.8).t(0).prism(ktOff(OCT,.75),17.9,18.25,{bot:1});
  // 白色高層：橫向窄窗，西面大壁畫（歌仔戲人物為暗紅底）
  b.c('#dcdad4',.6).t(2,2.4).prism(UP,19.2,37,{cap:0});b.c('#92918c',.9).t(0).cap(UP,36.7);xyParapet(b,UP,36.7,1.2,'#d2d0c9');for(const s of ktSides(UP)){if(s.l<5)continue;const ry=Math.atan2(s.n[0],s.n[1]);b.push(s.a[0]+s.d[0]*s.l/2,0,s.a[1]+s.d[1]*s.l/2,ry);const face=s.n[0]<-.9&&s.l>20;for(let f=0;f<5;f++){if(face)ktStrip(b,s.l*.32,21+f*3.2,s.l*.24,1.1,4,{fr:'#c9c6bd'});else ktStrip(b,0,21+f*3.2,s.l*.82,1.1,Math.round(s.l/2.4),{fr:'#c9c6bd'})}if(face){for(const k of[-1,1]){b.c('#5b4a3a',.7).t(0).box(-s.l*.18+k*5.7,20.9,.1,11.1,12.2,.2);ltText(b,'cv_poster',-s.l*.18+k*5.7,27,.22,10.8,0,.25,11.8)}}b.pop()}
  xyPlant(b,10,-10,14,12,36.6,3.6);ktFans(b,8,36.7,10,3,2,{p:3});
  // 招牌
  {const s=(k,u,v,ry,w,y=5.85)=>ltSolid(b,k,u,y,v,w,ry,.55,.12,5);s('cv_yongle',-10.45,-10,-PI/2,12,5.5);s('cv_market',-10.4,4,-PI/2,4.6);s('cv_opera',-9.9,25.6,-PI/4,4.6);s('cv_yongle',11,24.45,0,12,5.5);s('cv_market',24.4,2,PI/2,4.6)}
  // 廣場：樹穴圍椅、盆栽、腳踏車、機車
  for(const v of[-24,-12,0,12])cvTreeBench(b,D,L,-20.5,v,{r:1.9,s:92,k:0});for(let i=0;i<6;i++){D.c('#a8623e',.8).t(0).lathe(-25.4,.15,-26+i*10,[[.32,0],[.46,.5],[.5,.55],[.42,.55]],10);ktFl(D,1);D.lathe(-25.4,.62,-26+i*10,[[.4,0],[.55,.3],[.42,.7],[0,.85]],8)}
  ktBikes(D,-19,27.5,0,7);L.scoot(-13.6,-27.4,12,{d:0,a:PI/2});for(const v of[-18,6,22])ktPost(D,-24.6,v,4.2);
  xyWall(b,ktOff(BD,-3.4),0,y1);xyWall(b,W2,y1,20);xyWall(b,UP,19,38);b.done();D.done(460);ltDone(700)}
{const a=lmOld;lmOld=function lmOld(){ktSkip(a,[[-2350,-820],[-392,1545]]);LMK.fn_='lmYongle';lmYongle();LMK.fn_='lmNtuLib';lmNtuLib()}}
// 沿多邊形每一面分格，在該格的座標系（+z 朝外）呼叫 f(w,i,m,si)
function cvCells(b,D,P,bay,f,mn=2.4){ktSides(P).forEach((s,si)=>{if(s.l<mn)return;const m=Math.max(1,Math.round(s.l/bay)),w=s.l/m,ry=Math.atan2(s.n[0],s.n[1]);for(let i=0;i<m;i++){const t=(i+.5)*w,x=s.a[0]+s.d[0]*t,z=s.a[1]+s.d[1]*t;b.push(x,0,z,ry);D.push(x,0,z,ry);f(w,i,m,si);b.pop();D.pop()}})}

// ───────── 捷運內湖站 CITYLINK：圓弧轉角、逐層植栽帶與直條格柵，上方三棟住宅／飯店 ─────────
const CVC=new KLot(2722,-2682,35.6,[[-36.5,37],[31,50.5],[31,33],[36,30],[36,-34],[-36.5,-34]],{seed:52});
function cvCity(){const L=CVC;L.open();const b=L.kb(),D=L.kb(),CO='#b9b6ae',BG='#c9bfae',front=u=>30+.2*u;
  L.pave(b,L.P,'#a8a49b',2,1.5);
  // 平面：正面沿成功路微斜，右前角為大圓弧
  const RR=17,cx=30-RR,cz=front(30)-RR-1.5,arc=(r,e=0)=>Array.from({length:15},(_,i)=>{const a=i/14*PI*.56-.06;return[cx+Math.sin(PI*.5*0+a)*r,cz+Math.cos(a)*r]}),BP=e=>xyP([[-30-e,front(-30)+e],...arc(RR+e),[30+e,-27-e],[-30-e,-27-e]]),P=BP(0),FH=4.6,H=5.2+FH*4;
  b.c('#c6c0b4',.7).t(2,1.8).prism(ktOff(P,-1.6),.15,H,{cap:0});b.c('#8f8e88',.9).t(0).cap(P,H);xyShop(b,ktOff(P,-1.2),.15,5.0,{gl:'#4a5a5e',sp:6.4});
  // 轉角與東側：每層水平板帶＋植栽槽＋細直條；正面左段為米色石材與橫長窗
  for(let f=0;f<4;f++){const y=5.2+f*FH;b.c(CO,.75).t(2,1.8).prism(P,y,y+1.25,{bot:1});b.prism(ktOff(P,-.5),y+1.24,y+1.26);b.c('#23282a',.4).t(1,2).prism(ktOff(P,-1.5),y+1.2,y+FH,{cap:0})}
  b.c(CO,.75).t(2,1.8).prism(P,H-.1,H+1.2,{bot:1,cap:0});b.prism([...ktOff(P,-.35)].reverse(),H-.1,H+1.2,{cap:0});
  const S=ktSides(P);S.forEach((s,si)=>{const ry=Math.atan2(s.n[0],s.n[1]),front_=s.n[1]>.9&&s.a[0]<0&&s.l>20;if(front_){const w=s.l*.62,x=s.a[0]+s.d[0]*w/2,z=s.a[1]+s.d[1]*w/2;b.push(x,0,z,ry);b.c(BG,.65).t(2,1.6).box(0,5.6,.16,w,H-4.4,.7);for(let f=0;f<4;f++){b.push(0,0,.5);ktStrip(b,1.2,8.2+f*FH,w*.74,1.5,8,{fr:'#8b8578',gl:'#26343a'});b.pop()}b.c('#3a332d',.5).t(0).box(-w/2+1.1,5.7,.56,.5,H-5,.2);b.pop();ltSolid(b,'cv_city',s.a[0]+s.d[0]*8.5+s.n[0]*.75,H-2.2,s.a[1]+s.d[1]*8.5+s.n[1]*.75,9,ry,1,.2,3);ltSolid(b,'cv_mrt',s.a[0]+s.d[0]*24,5.35,s.a[1]+s.d[1]*24+.8,7,ry,1,.12,2)}
    const m=Math.max(1,Math.round(s.l/.95));for(let i=0;i<m;i++){const t=(i+.5)/m*s.l,x=s.a[0]+s.d[0]*t-s.n[0]*.42,z=s.a[1]+s.d[1]*t-s.n[1]*.42;if(front_&&t<s.l*.62)continue;for(let f=0;f<4;f++){D.c('#d3d1ca',.5).t(0).box(x,6.45+f*FH,z,.12,FH-1.25,.3,ry)}}
    if(!(s.n[1]<-.9)&&!front_)for(let f=0;f<4;f++){ktFl(b,f&1?1:0);b.box(s.a[0]+s.d[0]*s.l/2-s.n[0]*.25,6.42+f*FH,s.a[1]+s.d[1]*s.l/2-s.n[1]*.25,s.l,.55,.5,ry)}});
  // 一樓招牌帶與大型看板
  {const s=S.reduce((a,c)=>c.l>a.l&&c.n[1]>.8?c:a,S[0]);}
  const E_=S.find(s=>s.n[0]>.95&&s.l>15);if(E_){const ry=PI/2,at=t=>[E_.a[0]+E_.d[0]*t+.35,E_.a[1]+E_.d[1]*t];const p=at(10);ltSolid(b,'cv_city',p[0],H-6,p[1],10,ry,1,.2,3);const q=at(24);ltSolid(b,'cv_cl',q[0],5.35,q[1],8,ry,1,.12,2)}
  {const a=.62,x=cx+Math.sin(a)*(RR+.3),z=cz+Math.cos(a)*(RR+.3);b.push(x,0,z,a);b.c('#e8e8e4',.5).t(0).box(0,H-9.6,.1,11,6.6,.5);b.pop();ltSolid(b,'cv_city',x+Math.sin(a)*.42,H-8.2,z+Math.cos(a)*.42,10.2,a,1.1,.1,2);const c=a+.02;ltSolid(b,'cv_cl',cx+Math.sin(c)*(RR+.36),5.3,cz+Math.cos(c)*(RR+.36),7,c,1.1,.1,2)}
  // 屋頂花園與三棟高樓
  L.island;b.c('#6c8b48',.95).t(20,1).cap(xyP([[-28,-3],[-8,-3],[-4,20],[-28,16]]),H+.06);for(const[u,v,r]of[[-24,4,1.4],[-18,9,1.1],[-12,3,1.3],[-22,13,1.2],[-10,13,1.5]])ktBush(D,u,v,ktBall(r).map(q=>[q[0]+H,q[1]]),1);
  const TW=(u,v,w,d,n,o)=>{const Q=xyP([[u-w/2+2,v+d/2],[u+w/2-2,v+d/2],[u+w/2-2,v+d/2-2],[u+w/2,v+d/2-2],[u+w/2,v-d/2+2],[u+w/2-2,v-d/2+2],[u+w/2-2,v-d/2],[u-w/2+2,v-d/2],[u-w/2+2,v-d/2+2],[u-w/2,v-d/2+2],[u-w/2,v+d/2-2],[u-w/2+2,v+d/2-2]]);cvTower(b,D,Q,H,H+n*3.3,{col:'#bdbab2',dk:'#3a3d40',frame:4.2,...o});xyPlant(b,u,v,w*.5,d*.4,H+n*3.3-.2,3.4);xyWall(b,Q,H,H+n*3.3)};
  TW(-19,-17,19,18,15,{per:4,bal:[1],dark:[3]});TW(16,-14,20,20,15,{per:3,bal:[1],dark:[2]});TW(11,13,19,16,16,{per:4,bal:[2],dark:[0]});
  // 地面：騎樓植栽、機車、樹
  for(let u=-32;u<14;u+=7.5){L.tree(u,front(u)+5.4,2,78);b.c('#5a4a38',.95).t(0).box(u,.12,front(u)+5.4,1.5,.05,1.5)}L.scoot(-34.8,-22,24,{d:PI/2,a:PI});for(const u of[-26,-10,6])ktPost(D,u,front(u)+3.2,4.6);
  for(const v of[-20,-8,4,16])cvTreeBench(b,D,L,33.4,v,{s:76,r:1.3,col:'#8d8f8d'});
  xyWall(b,ktOff(P,.1),0,H+1.2);b.done();D.done(620);ltDone(800)}
// ───────── 江南街住宅街廓與凱旋酒店（原「內湖科技園區雙塔」不存在，改回街景上的樣子）─────────
const CVN=new KLot(1772.5,-2385.5,0,R4(-57,-42.5,57,42.5),{seed:63});
const CVNB=[[-54,-39,-40,-28,5,1],[-39.8,-39,-26,-28,5,3],[-25.8,-39,-11,-28,7,9],[-10.8,-39,4,-28,5,1],[4.2,-39,18,-28,5,0],[-54,-13,-41,-1,7,5],[-40.8,-13,-28,-1,5,3],[-27.8,-13,-14,-1,5,1],[-13.8,-13,-1,-1,7,9],[-54,1,-41,13,5,0],[-40.8,1,-28,13,5,1],[-27.8,1,-14,13,5,3],[-13.8,1,-1,13,5,1],[-54,28,-40,39.5,5,3],[-39.8,28,-25,39.5,7,5],[-24.8,28,-11,39.5,5,1],[-10.8,28,3,39.5,5,0]];
{const v0=lmView;lmView=function(){v0();CVNB.forEach(([u0,v0,u1,v1,f,st],i)=>{const s=(u,v)=>CVN.w(u,v).map(q=>Math.round(q*10));M.bld.push([f,f>5?370:325,st,0,0,v1<-20||v0>0&&v0<20?'2101':'0121',[...s(u1,v1),...s(u0,v1),...s(u0,v0),...s(u1,v0)],0,[0x9f9a9a,0x8d8b86,0x7a7f84,0xa59c90,0x86807a][i%5],0,2])})}}
function lmNeihuTech(){const L=CVN;L.open();const b=L.kb(),D=L.kb(),AS='#6d6f6e';
  L.pave(b,L.P,'#9a968d',2,1.3);for(const R of[R4(-57,-25.5,20,-16.5),R4(-57,15.5,20,24.5),R4(20,-42.5,27,42.5)])L.pave(b,R,AS,0,1,.156,.95);
  // 巷道：路邊停車、機車與單向箭頭
  L.row(-52,-23.6,10,{d:0,f:.8,p:6.2,ty:6});L.scoot(-52,16.9,40,{d:0});L.scoot(2.5,-26.9,16,{d:0});for(const v of[-19,21.8])L.arrow(-6,v,0,'up');L.dash(23.5,-40,23.5,40);
  for(let u=-50;u<18;u+=11){L.tree(u,26.3,0,68);D.c('#77736a',.9).t(0).box(u,.12,26.3,1.1,.06,1.1)}
  // 中央鄰里小綠地
  L.island(b,R4(3,-12,17,12));for(const[u,v]of[[6,-9],[14,-8],[6,8],[14,9],[10,0]])L.tree(u,v,0,88);L.hedge([[4.2,-11],[15.8,-11]],.6,.6,1,.27);L.hedge([[4.2,11],[15.8,11]],.6,.6,1,.27);for(const v of[-4,4])D.push(15.2,.25,v,-PI/2),D.c('#7a5236',.65).t(0),[.42,.42,.42].forEach((y,k)=>D.box(0,y,-.18+k*.18,1.8,.05,.15)),D.box(0,.72,-.34,1.8,.3,.05),D.c('#4b4f52',.5).box(-.7,0,-.1,.08,.42,.4).box(.7,0,-.1,.08,.42,.4),D.pop();
  // 凱旋酒店：灰白石材基座、拱門、二樓石造線板陽台，上方深色窗帶住宅式高樓
  {const Q=xyP([[30,28],[33,31],[50,31],[53,28],[53,-6],[30,-6]]),ST='#c6c1b6',H=13,FR='#dcd7cb';b.c('#8b8981',.8).t(2,1.2).prism(ktOff(Q,1.6),.1,1.05);b.c(ST,.72).t(17,.85).prism(Q,1.05,H,{cap:0});for(const[y,e,h]of[[4.9,.25,.5],[8.4,.7,.35],[8.75,1.1,.4],[12.4,.5,.6],[13,.9,.35]])b.c(FR,.68).t(0).prism(ktOff(Q,e),y,y+h,{bot:1});
    cvCells(b,D,Q,4.4,(w,i,m,si)=>{if(w<3)return;ktWin(b,0,1.9,.02,w*.52,1.7,{fr:FR,gl:'#1c2529',mu:'#2f2a25'});b.c('#242d32',.12).t(14,.4).box(0,5.8,.03,w*.6,2.2,.1);b.c(FR,.7).t(0).box(0,5.6,.06,w*.7,.16,.3);b.c('#242d32',.12).t(14,.4).box(0,9.6,.03,w*.6,2.4,.1);for(let k=0;k<Math.round(w/.4);k++)D.c(FR,.7).t(0).box(-w/2+(k+.5)*w/Math.round(w/.4),9.15,.9,.13,.75,.13);D.box(0,9.9,.9,w,.12,.24)},3);
    cvTower(b,D,ktOff(Q,-1.2),H,H+43,{fh:3.3,bay:3.7,col:'#a9a7a1',dk:'#2c3034',per:3,bal:[1],dark:[2],frame:3.6});xyPlant(b,41,12,11,12,H+42.8,3.2);
    // 南面主入口：圓拱、門廊台階
    b.push(41.5,0,31);b.c(FR,.68).t(17,.6).box(0,1.05,.5,9,6.4,1.2);b.c('#2a211b',.4).t(10,.7).box(0,1.1,1.08,3.4,3.7,.16);b.c(FR,.68).t(0).box(0,4.8,1.16,4.4,.35,.4).box(-1.95,1.1,1.14,.4,3.7,.3).box(1.95,1.1,1.14,.4,3.7,.3);b.c('#8b8981',.8).t(0).steps(0,0,3.6,6.4,1.05,2.6,6);b.pop();ltText(b,'cv_sen',41.5,6.2,32.14,6.4,0,.6);
    for(const[u,v]of[[31.5,39.2],[36.5,39.2],[46.5,39.2],[51.5,39.2]])cvPalm(L,u,v,76);ktBed(b,[[30,34.5],[37,34.5],[37,37],[30,37]].reverse(),1,.5,.2);ktBed(b,[[46,34.5],[53,34.5],[53,37],[46,37]].reverse(),1,.5,.2);for(const u of[34,49])ktLotLamp(D,u,41.4,PI/2,5);
    xyWall(b,ktOff(Q,1.2),0,H+44)}
  L.row(54.8,-36,4,{d:PI/2,f:.8,p:5.8,ty:6});L.pave(b,R4(29,-41,50,-9),AS,0,1,.157,.95);L.row(31,-38.4,7,{d:0,f:.75,back:-1});L.row(31,-11.6,7,{d:0,f:.75,back:1});for(const u of[29.2,50])L.hedge([[u,-40],[u,-10]],.6,.7,0,.157);
  b.done();D.done(420);ltDone(500)}
{const a=lmNeihuRetail;lmNeihuRetail=function lmNeihuRetail(){a();LMK.fn_='lmCityLink';cvCity()}}

// ───────── 北門廣場：灰石板與土色碎石地坪、草坪樹列；鐵道部廳舍、三井倉庫；東北側雙子星工地以圍籬圍住 ─────────
// 座標軸同北門（+z 朝忠孝西路，-z 朝市民大道）
const CVB=new KLot(-2222,-262,-17,[[-54.5,40.7],[111.8,41.1],[77.4,-71.7],[4.1,-61.9],[-44.1,-55.5],[-42.2,-45.6],[-79.4,-34.3]],{seed:91});
function cvBeimen(){const L=CVB;L.open();const b=L.kb(),D=L.kb(),RB='#9a5a44',ST='#bdb6a7';
  L.pave(b,L.P,'#9b9993',25,1.6);const E=(cx,cz,rx,rz,n=40)=>ngon(n,1).map(p=>[p[0]*rx+cx,p[1]*rz+cz]);L.pave(b,E(0,0,24,20),'#b09a78',0,1,.156,.96);L.pave(b,R4(-3.6,-34,3.6,40.4),'#8c8a85',2,1.1,.16);L.pave(b,R4(-9.4,-8,9.4,8),'#8d8b86',2,1.3,.163);
  // 草坪、樹、綠籬、大石
  const LW=[ktSm([[-50,37],[-14,37],[-12,30],[-20,20],[-40,18],[-56,24],[-52,37],[-50,37]],2).slice(0,-1),ktSm([[14,37],[50,37],[56,30],[46,20],[24,19],[12,30],[14,37]],2).slice(0,-1),ktSm([[-66,8],[-40,6],[-34,-6],[-42,-22],[-66,-26],[-70,-10],[-66,8]],2).slice(0,-1),ktSm([[34,8],[70,10],[74,-8],[66,-24],[40,-20],[32,-8],[34,8]],2).slice(0,-1)];
  for(const P of LW)L.island(b,xyP(P),{curb:'#97938a'});
  for(const[u,v,k]of[[-46,31,0],[-37,24,2],[-28,32,0],[-20,28,2],[20,31,0],[30,26,2],[41,31,0],[49,27,2],[-62,-2,0],[-52,-14,0],[-46,0,2],[-60,-20,2],[42,2,0],[54,-12,0],[64,4,2],[66,-10,0],[46,-12,2]])L.tree(u,v,k,88+((u*7+v)|0)%16);
  for(const[a,c]of[[-48,-16],[16,50]])L.hedge([[a,38.6],[c,38.6]],1,.8,1,.16);for(const[u,v,r]of[[-24,23.5,.9],[-41,20.5,.7],[27,22.6,1.0],[37.5,-16,.9],[-38,-12,.8]]){b.c('#8e867a',.95).t(2,2.6).loft(u,.2,v,[[0,r*1.2,r,2.4],[r*.6,r*1.05,r*.9,2.4],[r*1.05,r*.6,r*.5,2.2],[r*1.25,.1,.1,2]],9)}
  for(const s of[-1,1])for(const v of[12.5,26])D.push(s*7.4,.15,v,s*PI/2),D.c('#8f8b83',.8).t(2,1).box(0,0,0,2.4,.44,.6),D.pop();for(const[u,v]of[[-9,34],[9,34],[-14,-16],[14,-16],[-26,4],[26,4]])ktPost(D,u,v,4.6);for(let i=-3;i<=3;i++)D.c('#5d6063',.5).t(8).cyl(i*1.15,.15,40,.08,.08,.8,8);
  for(const s of[-1,1])for(const k of[0,1]){const u=s*(6+k*2.4),v=39.2;b.c('#6f6a60',.8).t(0).lathe(u,.15,v,[[.42,0],[.6,.5],[.68,.62],[.55,.62]],14);D.c('#5b4a38',.9).cyl(u,.7,v,.06,.05,.8,6);ktBush(D,u,v,ktBall(.42).map(q=>[q[0]+1.35,q[1]]),1);ktTight(b,xyR(u,v,1.2,1.2),0,1.6)}
  // ── 鐵道部廳舍：一樓紅磚、石造基座腰帶，二樓白灰泥露木構，兩端與中央山牆
  {b.push(-13,0,-44);D.push(-13,0,-44);const W=50,Z=13,y0=.8,y1=5.2,y2=9.6,TM='#4b3a30',PL='#d8d2c4';b.c(ST,.8).t(17,.5).prism(xyR(0,0,W+.5,Z+.5),.1,y0);b.c(RB,.88).t(4).prism(xyR(0,0,W,Z),y0,y1,{cap:0});b.c(PL,.85).t(0).prism(xyR(0,0,W,Z),y1,y2,{cap:0});b.c(ST,.75).t(0).prism(xyR(0,0,W+.4,Z+.4),y1-.25,y1+.2,{bot:1});
    const face=(w,n,o={})=>{const s=w/n;for(let i=0;i<n;i++){const x=(i+.5)*s-w/2;ktWin(b,x,1.7,.02,1.5,2.0,{fr:ST,gl:'#232b2c',mu:'#3f5a48',s:.26});b.c('#232b2c',.14).t(14,.4).box(x,y1+1.1,.03,1.7,2.1,.08);D.c('#3f5a48',.6).t(0);for(const e of[-.85,-.28,.28,.85])D.box(x+e,y1+1.1,.1,.09,2.1,.06);D.box(x,y1+1.05,.1,1.8,.1,.08).box(x,y1+2.5,.1,1.8,.09,.06).box(x,y1+3.15,.1,1.8,.1,.08)}
        b.c(TM,.75).t(0);for(let i=0;i<=n;i++)b.box(-w/2+i*s,y1+.2,.05,.24,y2-y1-.2,.12);for(const y of[y1+.75,y1+3.5])b.box(0,y,.05,w,.2,.12);for(let i=0;i<n;i++){const x=-w/2+i*s;for(const e of[0,1])b.bar([[x+(e?s-.1:.1),y1+.3,.08],[x+(e?s-.95:.95),y1+.8,.08]],.14,.1)}};
    for(const[u,v,ry,w,n]of[[0,Z/2,0,W,14],[0,-Z/2,PI,W,14],[W/2,0,PI/2,Z,4],[-W/2,0,-PI/2,Z,4]]){b.push(u,0,v,ry);D.push(u,0,v,ry);face(w,n);b.pop();D.pop()}
    syRoof(b,-W/2,-Z/2,W/2,Z/2,y2,4.6,{hip:1,ov:.9,col:'#5d5a56',tw:.3});
    // 突出的山牆：中央較大
    for(const[u,w,d,h]of[[0,9.5,3.2,4.4],[-20.5,7.2,1.8,3.6],[20.5,7.2,1.8,3.6]]){const z=Z/2+d;b.c(ST,.8).t(17,.5).box(u,.1,Z/2+d/2,w+.4,y0-.1,d+.4);b.c(RB,.88).t(4).prism(R4(u-w/2,Z/2-1,u+w/2,z),y0,y1,{cap:0});b.c(PL,.85).t(0).prism(R4(u-w/2,Z/2-1,u+w/2,z),y1,y2,{cap:0});b.c(ST,.75).box(u,y1-.25,Z/2+d/2,w+.4,.45,d+.4);b.push(u,0,z);D.push(u,0,z);if(d>3){b.c(RB,.88);ktWin(b,-3.1,1.7,.02,1.3,2,{fr:ST,gl:'#232b2c',mu:'#3f5a48'});ktWin(b,3.1,1.7,.02,1.3,2,{fr:ST,gl:'#232b2c',mu:'#3f5a48'});ktWin(b,0,.85,.02,2.4,2.3,{fr:ST,gl:'#2b211a',mu:'#4b3a30',s:.45,sill:0});b.c('#aaa499',.8).t(2,1).steps(0,.15,1.4,4.6,.6,1.4,4)}else for(const x of[-1.7,1.7])ktWin(b,x,1.7,.02,1.4,2,{fr:ST,gl:'#232b2c',mu:'#3f5a48'});
      const m=d>3?3:2,s=w/m;for(let i=0;i<m;i++){const x=(i+.5)*s-w/2;b.c('#232b2c',.14).t(14,.4).box(x,y1+1.1,.03,1.7,2.1,.08);D.c('#3f5a48',.6).t(0);for(const e of[-.85,0,.85])D.box(x+e,y1+1.1,.1,.09,2.1,.06);D.box(x,y1+1.05,.1,1.8,.1,.08).box(x,y1+3.15,.1,1.8,.1,.08)}
      b.c(PL,.85).t(0);extr(b,[[-w/2,y2-.05],[w/2,y2-.05],[0,y2+h]],.06);b.c(TM,.75);for(const y of[y1+.75,y1+3.5,y2])b.box(0,y,.06,w,.22,.14);for(let i=-3;i<=3;i++){const x=i*w/7.2;b.box(x,y2,.07,.2,h*(1-Math.abs(x)/(w/2))-.1,.12)}for(let i=0;i<=m;i++)b.box(-w/2+i*s,y1+.2,.05,.24,y2-y1-.2,.12);for(const e of[-1,1])b.bar([[e*(w/2+.7),y2-.55,.3],[0,y2+h+.18,.3]],.22,.42);b.pop();D.pop();syRoof(b,u-w/2,Z/2-4.5,u+w/2,z,y2,h,{ov:.7,oe:.35,col:'#5d5a56',tw:.3})}
    for(const[u,v]of[[-14,-2],[14,-2],[-6,-3]]){b.c(RB,.88).t(4).box(u,y2+2,v,1.3,4.2,1.0);b.c(ST,.75).t(0).box(u,y2+6.1,v,1.6,.3,1.3)}ktTight(b,xyR(0,0,W+.5,Z+.5),0,15);ktTight(b,R4(-5.2,Z/2,5.2,Z/2+3.5),0,14);b.pop();D.pop();L.hedge([[-37,-33.6],[-20,-33.6]],.9,.8,1,.16);L.hedge([[-6,-33.6],[11,-33.6]],.9,.8,1,.16);for(const u of[-34,-24,-2,8])L.tree(u,-30.6,2,78)}
  // ── 三井物產舊倉庫：兩層紅磚、一樓圓拱騎樓、三角山牆
  {b.push(98.6,0,32.6);D.push(98.6,0,32.6);const W=15,Z=12.5,BK='#a4543c';b.c('#8f8b83',.8).t(2,1).prism(xyR(0,0,W+.3,Z+.3),.1,.35);b.push(0,.2,0);D.push(0,.2,0);ktArcade(b,D,-W/2,W/2,4,0,4.7,Z/2,{ys:2.4,r:1.32,dp:.8,col:BK,tr:'#8f4733',ba:0,st:0,pr:.42});b.pop();D.pop();b.c(BK,.88).t(4).prism(R4(-W/2,-Z/2,W/2,Z/2-3.2),.3,4.9,{cap:0}).prism(xyR(0,0,W,Z),4.85,8.8,{cap:0});b.c('#6a5140',.8).t(0).quad([-W/2,4.86,Z/2-3.2],[W/2,4.86,Z/2-3.2],[W/2,4.86,Z/2],[-W/2,4.86,Z/2]);for(const s of[-1,1])b.c(BK,.88).t(4).box(s*(W/2-.4),.3,Z/2-1.9,.8,4.6,2.6);
    b.c('#4a372a',.6).t(10,.6);for(const x of[-5.4,-1.8,1.8,5.4])b.box(x,.35,Z/2-3.16,1.8,3,.1);b.push(0,0,Z/2);for(const x of[-5.4,-1.8,1.8,5.4])ktWin(b,x,5.9,.02,1.3,1.5,{fr:'#8f4733',gl:'#232b2c',mu:'#4a372a',s:.2});b.c('#8f4733',.8).t(0).box(0,4.8,.06,W,.3,.2).box(0,8.6,.1,W+.3,.3,.4);b.pop();for(const s of[-1,1]){b.push(s*W/2,0,0,s*PI/2);for(const x of[-4,0,4])ktWin(b,x,5.9,.02,1.3,1.5,{fr:'#8f4733',gl:'#232b2c',mu:'#4a372a',s:.2});for(const x of[-4,-.5])ktWin(b,x,1.4,.02,1.3,1.7,{fr:'#8f4733',gl:'#232b2c',mu:'#4a372a',s:.2});b.c(BK,.88).t(4);b.push(0,0,-.34);extr(b,[[-Z/2,8.8],[Z/2,8.8],[Z/2,9.3],[0,12.3],[-Z/2,9.3]],.34);b.pop();b.c('#8f4733',.8).t(0).bar([[-Z/2-.1,9.35,-.1],[0,12.45,-.1],[Z/2+.1,9.35,-.1]],.5,.3);b.pop()}syRoof(b,-W/2,-Z/2,W/2,Z/2,8.8,3.2,{ov:.35,oe:-.4,col:'#5a5753',tw:.3});ktTight(b,xyR(0,-1.6,W,Z-3.2),0,12);ktTight(b,xyR(0,0,W,Z),4.8,12);for(let i=0;i<=4;i++)ktTight(b,xyR(-W/2+i*W/4,Z/2-.4,1,1),0,5);b.pop();D.pop()}
  for(const u of[70,80,90])cvTreeBench(b,D,L,u,24,{s:82,r:1.4,col:'#8b8d8b'});L.scoot(62,37.6,20,{d:0});
  // ── 雙子星 D1 工地：只做街景可見的圍籬與碎石地，不編造內容
  {const P=xyP([[36.8,-30.1],[79.5,-43.1],[72.5,-67],[27.5,-59]]);L.pave(b,P,'#8a7d69',2,2.8,.16);ktHoard(b,D,P,{h:3,p:6,panels:['steel','steel','green'],gate:[[0,.5,8]],lamp:3})}
  b.done();D.done(480)}
{const a=lmBeimen;lmBeimen=function lmBeimen(){a();LMK.fn_='cvBeimen';cvBeimen()}}
