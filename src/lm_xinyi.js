// ───────── 信義計畫區高樓、臺北市政府、臺北大巨蛋：依街景、衛星圖與實景照片重做 ─────────
// 高樓共用元件（其他地方也能用；b 為 KB，尺寸公尺）：
//   xyG(b,色,樓高,柱間,樓板帶) 玻璃帷幕材質（看得到室內）；xyW(b,色,樓高,柱間,窗寬比,窗高比) 開窗牆；xyM 金屬板；xyS 石板
//   xyP 統一多邊形方向；xyMix 兩個輪廓內插（收分的高樓取某高度的平面）；xyRot 旋轉平面；xyRR 圓角矩形
//   xyFins 沿斜面的直向鰭片；xyBands 每層水平飾帶；xyScreen 屋頂鏤空玻璃屏；xyPlant 屋頂機房；xyShop 一樓店面；xyCanopy 玻璃雨遮
//   xyWall 碰撞牆（不清掉周圍的樹）；xyDeck 空橋落地平台與樓梯
const xyG=(b,c,fh=4.2,cw=1.5,sp=.24)=>b.c(c,sp).t(26,Math.round(fh*10)+cw/10),xyW=(b,c,fh=3.8,cw=3.6,w=.5,h=.55)=>b.c(c,w+h/10).t(27,Math.round(fh*10)+cw/10);
const xyM=(b,c,r=.4,pr=1)=>b.c(c,r).t(8,pr),xyS=(b,c,pr=1.2,r=.68)=>b.c(c,r).t(2,pr),xyV=(b,c,pr=.5,r=.5)=>b.c(c,r).t(23,pr);
const xyP=P=>{let A=0;for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length];A+=a[0]*c[1]-c[0]*a[1]}return A>0?[...P].reverse():P};
const xyMix=(P,Q,t)=>P.map((p,i)=>[lerp(p[0],Q[i][0],t),lerp(p[1],Q[i][1],t)]);
const xyRot=(P,a,cx=0,cz=0,x=0,z=0)=>P.map(([u,v])=>{const c=Math.cos(a),s=Math.sin(a);u-=cx;v-=cz;return[cx+x+u*c+v*s,cz+z-u*s+v*c]});
const xyAt=(P,x,z)=>P.map(p=>[p[0]+x,p[1]+z]);
const xyR=(x,z,w,d)=>[[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2],[x-w/2,z-d/2]];
const xyRR=(x,z,w,d,r,n=5)=>{const o=[];for(const[sx,sz,a]of[[-1,1,PI],[1,1,PI/2],[1,-1,0],[-1,-1,-PI/2]])for(let i=0;i<=n;i++){const t=a-i/n*PI/2;o.push([x+sx*(w/2-r)+Math.cos(t)*r,z+sz*(d/2-r)+Math.sin(t)*r])}return xyP(o)};
// 四角退縮的方形：n 為每階深度，k 階
const xyCr=(h,n,k=2)=>{const o=[];for(let q=0;q<4;q++){const a=q*PI/2,c=Math.cos(a),s=Math.sin(a),C=[];for(let i=k;i>0;i--)C.push([h-i*n,h-(k-i)*n],[h-i*n,h-(k-i+1)*n]);C.push([h,h-k*n]);for(const[x,z]of C)o.push([x*c+z*s,-x*s+z*c])}return xyP(o)};
function xyBeam(b,A,B,n,w,d){const t=[n[1]*w/2,-n[0]*w/2],p=(q,s,e)=>[q[0]+t[0]*s+n[0]*e,q[1],q[2]+t[1]*s+n[1]*e];b.quad(p(A,-1,d),p(A,1,d),p(B,1,d),p(B,-1,d));b.quad(p(A,1,d),p(A,1,0),p(B,1,0),p(B,1,d));return b.quad(p(A,-1,0),p(A,-1,d),p(B,-1,d),p(B,-1,0))}
function xyFins(b,P,Q,y0,y1,sp,w,d,o={}){for(let i=0;i<P.length;i++){const j=(i+1)%P.length,p=P[i],q=P[j],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz);if(l<(o.min??2.4)||o.side&&!o.side(p,q,i))continue;const n=Math.max(1,Math.round(l/sp)),N=[-dz/l,dx/l],e=o.edge?0:1;for(let k=e;k<=n-e;k++){const s=k/n,a=xyMix(p.map(v=>[v,0]),q.map(v=>[v,0]),s).map(v=>v[0]),c=[lerp(Q[i][0],Q[j][0],s),lerp(Q[i][1],Q[j][1],s)];xyBeam(b,[a[0],y0,a[1]],[c[0],y1,c[1]],N,w,d)}}return b}
function xyBands(b,P,Q,y0,y1,fh,h,e,o={}){for(let y=y0+(o.s??fh);y<y1-.1;y+=fh)b.prism(ktOff(xyMix(P,Q,(y-y0)/(y1-y0)),e),y,y+h,{bot:1});return b}
function xyScreen(b,P,Q,y0,y1,t=.4){b.prism(P,y0,y1,{top:Q,cap:0});const p=ktOff(P,-t),q=ktOff(Q,-t);b.prism([...p].reverse(),y0,y1,{top:[...q].reverse(),cap:0});for(let i=0;i<Q.length;i++){const j=(i+1)%Q.length;b.quad([Q[i][0],y1,Q[i][1]],[Q[j][0],y1,Q[j][1]],[q[j][0],y1,q[j][1]],[q[i][0],y1,q[i][1]])}return b}
function xyPlant(b,x,z,w,d,y,h=4){xyV(b,'#8d9395',.35,.55).prism(xyR(x,z,w,d),y,y+h,{cap:0});b.c('#a5a7a4',.85).t(0).cap(xyR(x,z,w,d),y+h-.5);const n=Math.max(1,Math.floor(w/5));for(let i=0;i<n;i++)b.c('#c3c7c7',.5).cyl(x-w/2+(i+.5)*w/n,y+h-.5,z,Math.min(1.5,d*.3),Math.min(1.5,d*.3),1.1,12);return b}
function xyParapet(b,P,y,h=1.2,c='#c9ccca'){b.c(c,.6).t(0);xyScreen(b,P,P,y,y+h,.35);return b}
// 一樓店面：高玻璃、深色框、燈帶與門楣
function xyShop(b,P,y,h,o={}){xyG(b,o.gl||'#53686c',h,o.cw||2.6,.04).prism(P,y,y+h,{cap:0});b.c(o.fr||'#2c3032',.45).t(8,1);xyFins(b,P,P,y,y+h,o.sp||7.8,.42,.30,{edge:1});b.prism(ktOff(P,.32),y+h-.55,y+h,{bot:1});b.c('#ffe9c6').t(7,1.5).prism(ktOff(P,.36),y+h-.62,y+h-.55,{cap:0,bot:1});return b}
function xyCanopy(b,x,y,z,w,d,ry=0,c='#dfe3e4'){b.push(x,y,z,ry);xyM(b,c,.35,1.2).box(0,0,0,w,.42,d,0,{bot:1});b.c('#fff0d2').t(7,1.8);for(let i=0;i<Math.round(w/4);i++)b.box(-w/2+2+i*(w-4)/Math.max(1,Math.round(w/4)-1),-.05,0,.5,.05,d*.7,0,{bot:1});return b.pop()}
const xyWall=(b,P,y0,y1)=>ktTight(b,P,y0,y1);
// 空橋落地：平台、欄杆、折返樓梯與電梯塔（y 為橋面高）
function xyDeck(b,x,z,ry,o={}){const{w=5.2,l=8,y=7.3,lift=1,st=1}=o;b.push(x,0,z,ry);xyM(b,'#dce1e2',.4,1.2).box(0,y,-l/2,w,.55,l,0,{bot:1});for(const s of[-1,1]){b.c('#7aa0a8',.1).t(1,2.6).box(s*(w/2-.08),y+.55,-l/2,.1,1.15,l-.2);b.c('#4e585c',.4).t(8).box(s*(w/2-.08),y+1.7,-l/2,.14,.08,l-.2)}
  b.c('#c9cfd0',.4).t(8).box(-w/2+.6,.14,-l+.7,.45,y-.14,.45).box(w/2-.6,.14,-l+.7,.45,y-.14,.45);if(lift){xyG(b,'#7b979c',3.6,1.1,.06).box(0,.14,-l-1.3,2.7,y+3.6,2.6);xyM(b,'#aeb5b7').box(0,y+3.74,-l-1.3,3,.35,2.9)}
  if(st){b.push(w/2+1.3,.14,-l/2-.2,0);b.c('#a9aaa6',.8).t(0);b.steps(0,0,0,2.2,y+.3,l+3,22);b.pop()}return b.pop()}
// ── 招牌
{const D=(k,w,h,f)=>ltDef(k,w,h,f),ser='"Noto Serif TC","Times New Roman",serif',one=(k,w,h,t,col,o={})=>D(k,w,h,(g,W,H)=>ltFit(g,t,W/2,H*.54,W*.97,H*(o.k||.86),{col,...o}));
 D('xy_hall',900,220,(g,w,h)=>{ltFit(g,'臺　北　市　政　府',w/2,h*.33,w*.96,h*.50,{col:'#c08a3c',ff:ser});ltFit(g,'TAIPEI  CITY  HALL',w/2,h*.80,w*.8,h*.30,{col:'#d8cfc4',wt:700})});
 one('xy_dome',900,130,'TAIPEI DOME','#f4f5f3',{ff:'"Arial Narrow",Arial,sans-serif',ls:4});one('xy_dome_c',620,130,'臺北大巨蛋','#f4f5f3');
 one('xy_breeze',560,130,'Breeze','#d8352c',{ff:'Georgia,serif',st:'italic',wt:700});one('xy_nanshan',620,110,'微風南山 atré','#e9e6e0');
 D('xy_vieshow',700,240,(g,w,h)=>{for(const[i,c]of['#e23b2e','#f0a21d','#4aa84a','#2f7fd0'].entries()){g.fillStyle=c;g.beginPath();const x=w*.39+i*w*.055;g.moveTo(x,h*.06);g.lineTo(x+w*.05,h*.06);g.lineTo(w*.5+(i-1.5)*9+8,h*.44);g.lineTo(w*.5+(i-1.5)*9-8,h*.44);g.fill()}ltFit(g,'VIESHOW',w/2,h*.68,w*.94,h*.40,{col:'#f3f5f6',wt:700,ls:6});ltFit(g,'CINEMAS 威秀影城',w/2,h*.92,w*.6,h*.13,{col:'#dfe5ea',wt:600})});
 one('xy_att',420,110,'ATT 4 FUN','#f3f3f1',{st:'italic'});
 D('xy_skm',820,130,(g,w,h)=>{g.fillStyle='#f3f1ec';g.beginPath();g.arc(h*.5,h*.5,h*.4,0,7);g.fill();ltFit(g,'越',h*.5,h*.54,h*.6,h*.56,{col:'#c0211c',ff:ser});ltFit(g,'新光三越  SHIN KONG MITSUKOSHI',w*.57,h*.54,w*.8,h*.62,{col:'#f3f1ec',wt:800})});
 one('xy_a8',160,130,'A8','#f3f1ec');one('xy_a11',190,130,'A11','#f3f1ec');
 for(const k of[1,2])D('xy_ban'+k,150,720,(g,w,h)=>{const G=g.createLinearGradient(0,0,0,h);G.addColorStop(0,'#c8231d');G.addColorStop(1,'#8e1210');g.fillStyle=G;g.fillRect(0,0,w,h);[...(k===1?'新光三越':'信義新天地')].forEach((c,i,A)=>ltFit(g,c,w/2,h*(.12+.76*(i+.5)/A.length),w*.72,w*.72,{col:'#f6dfa6',ff:ser}))});
 one('xy_w',220,200,'W','#e0342c',{ff:'Arial,sans-serif',wt:700});one('xy_uni',620,110,'統一時代百貨','#f3f4f3');one('xy_uit',620,110,'統一國際大樓','#e9ecee');
 one('xy_bella',620,110,'BELLAVITA','#3a3631',{ff:ser,ls:12,wt:600});one('xy_cathay',620,120,'國泰置地廣場','#eef1ef');one('xy_cfc',620,110,'國泰金融中心','#d9c9a4',{ff:ser});
 D('xy_hyatt',900,230,(g,w,h)=>{ltFit(g,'台 北 君 悅 酒 店',w/2,h*.28,w*.62,h*.36,{col:'#3d4247',ff:ser});ltFit(g,'GRAND  |  HYATT',w/2,h*.74,w*.95,h*.42,{col:'#7a2f28',wt:600,ls:10})});
 one('xy_twtc',900,110,'臺北世界貿易中心','#e6d7b0',{ff:ser});D('xy_ticc',900,190,(g,w,h)=>{ltFit(g,'臺北國際會議中心',w/2,h*.30,w*.8,h*.42,{col:'#e8ded6',ff:ser});ltFit(g,'TAIPEI INTERNATIONAL CONVENTION CENTER',w/2,h*.76,w*.96,h*.2,{col:'#e8ded6',wt:700})});
 one('xy_cpc',620,110,'台灣中油','#c8332a');one('xy_feds',620,110,'遠東百貨 信義 A13','#c7282a');one('xy_lm',620,120,'LE MERIDIEN','#e9e6df',{ff:ser,wt:600,ls:10});one('xy_gc',620,120,'GARDEN CITY','#f3f4f2',{wt:700,ls:6});one('xy_101',240,120,'101','#e9efee',{wt:700});}

// ── 台北 101 塔身（商場與廣場在 landmarks.js 的 lm101）
function xy101(){const b=new KB(1000,603,0),D=new KB(1000,603,0),GL_='#7fa79b',GD='#6b9488',ST='#b4bebc',S2='#8f9a99',cr=(h,n)=>xyCr(h,n);
  const B0=cr(30.5,2.6),B1=cr(24.4,2.2),HB=104.5,hb=y=>30.5-6.1*y/HB;
  xyG(b,GL_,4.2,1.5,.20).prism(B0,0,HB,{top:B1,cap:0});xyM(D,ST,.34);xyBands(D,B0,B1,0,HB,4.18,.34,.14);xyFins(D,B0,B1,0,HB,3,.16,.24);xyM(b,ST,.34,1.2);for(const y of[20.9,41.8,62.7,83.6])b.prism(ktOff(xyMix(B0,B1,y/HB),.4),y,y+1,{bot:1});
  for(let q=0;q<4;q++){b.push(0,0,0,q*PI/2);D.push(0,0,0,q*PI/2);xyM(D,'#c3ccca',.3);for(let i=0;i<9;i++){const y=66+i*3.4,w=26-i*1.7;D.box(0,y,hb(y)+.1,w,.85,.75)}
    // 古錢：外突圓鼓、環面與方孔
    b.push(0,108.6,20.5);b.pushM(new T.Matrix4().makeRotationX(PI/2));xyV(b,'#a9b3b2',.55,.42).cyl(0,0,0,6.9,6.9,8.6,48,0);xyM(b,'#c5cdcc',.3,.8).lathe(0,8.6,0,[[7.25,-.5],[7.25,.35],[5.7,.35],[5.7,-.1]],48);b.c('#6f8a86',.3).t(8,1.2).lathe(0,8.45,0,[[5.75,0],[0,.02]],48);b.pop();xyM(b,'#d3dad8',.3);for(const s of[-1,1])b.box(s*2.15,-2.5,8.75,.75,5,.5).box(0,s*2.15-.38,8.75,5.05,.76,.5);b.pop();
    // 塔基四角銀色收邊
    xyM(b,ST,.32);xyBeam(b,[29.2,0,27.9],[23.3,HB,22.2],[Math.SQRT1_2,Math.SQRT1_2],1.1,.5);b.pop();D.pop()}
  xyM(b,ST,.34,1.2).prism(cr(25.3,2.3),HB,HB+1.4,{bot:1});xyV(b,'#58635f',.6,.5).prism(cr(24.0,2.2),HB+1.4,HB+7.4,{cap:0});xyM(b,ST,.34,1.2).prism(cr(24.9,2.3),HB+7.4,HB+8.9,{bot:1});
  // 八節花斗：下窄上寬，簷口銀邊中央微拱，中央如意、四角扣件
  for(let m=0;m<8;m++){const y=113.4+m*33.4,A=cr(21.5,2.2),C=cr(25.6,2.6),h=31.4,at=v=>lerp(21.5,25.6,v/h);xyG(b,m%2?GL_:GD,h/8,1.5,.20).prism(A,y,y+h,{top:C,cap:0});xyM(D,ST,.34);xyBands(D,A,C,y,y+h,h/8,.32,.13);xyFins(D,A,C,y,y+h-1,3,.15,.22,{min:8});
    xyM(b,ST,.32,1.2).prism(cr(26.3,2.65),y+h,y+h+.75,{bot:1});xyV(b,'#4a5553',.5,.5).prism(cr(22.4,2.3),y+h+.75,y+33.4,{cap:0});b.c('#e6fff4').t(7,1.5).prism(cr(26.1,2.6),y+h-.16,y+h,{cap:0});
    for(let q=0;q<4;q++){b.push(0,y,0,q*PI/2);xyM(b,'#c0c9c7',.3);const L=[];for(let i=0;i<=14;i++){const s=i/7-1;L.push([s*21,h-1.0+1.5*(1-s*s),26.2])}b.bar(L,1.1,.95);
      // 如意：兩側雲頭、中央圓扣、垂帶
      b.c('#d2d9d7',.3).t(8,.8).box(0,h-.6,26.6,7.4,1.15,1.2);b.push(0,h,25.9);b.pushM(new T.Matrix4().makeRotationX(PI/2));for(const[x,r]of[[-3.4,1.35],[3.4,1.35],[0,1.7]])b.cyl(x,0,0,r,r,1.9,18).cyl(x,1.9,0,r*.55,r*.55,.35,14);b.pop();b.pop();b.quad([-.75,h-6.4,26.05],[.75,h-6.4,26.05],[.75,h,27.3],[-.75,h,27.3]);b.box(0,h-7,25.6,1.7,1.7,1.1);
      // 角部兩根豎管與扣件
      for(const[u,v]of[[1.25,1.25],[2.3,.35],[.35,2.3]]){const a=at(0),c=at(h);xyM(b,S2,.34).tube([[a-u*2.2+.6,0,a-v*2.2+.6],[c-u*2.6+.6,h,c-v*2.6+.6]],.36,6)}for(const[u,v]of[[22.6,26.0],[26.0,22.6]])b.c('#d2d9d7',.3).t(8,.8).box(u,h-2.6,v,2.1,3.2,2.1);b.pop()}}
  // 頂部：兩層退縮平台、上寬下窄的塔樓、圓盤與天線
  let y=380.6;xyM(b,ST,.32,1.2).prism(cr(21.4,2.1),y,y+2.4);xyG(b,GD,4.4,1.5,.16).prism(cr(17.6,1.9),y+2.4,y+7,{cap:0});xyM(b,ST,.32,1.2).prism(cr(18.4,1.9),y+7,y+8,{bot:1});xyG(b,GD,4.2,1.5,.16).prism(cr(14.6,1.6),y+8,y+12,{cap:0});xyM(b,ST,.32,1.2).prism(cr(15.3,1.6),y+12,y+13,{bot:1});
  for(const[h0,r]of[[y+2.4,20.6],[y+8,17.6]]){xyM(D,'#c0c9c7',.35);const P=xyCr(r,2);for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];D.bar([[p[0],h0+1.15,p[1]],[q[0],h0+1.15,q[1]]],.1,.1)}xyFins(D,P,P,h0,h0+1.2,2.4,.09,.09,{edge:1,min:0})}
  const T0=cr(9.3,1.2),T1=cr(10.7,1.35);xyG(b,GL_,4.1,1.5,.2).prism(T0,y+13,y+46,{top:T1,cap:0});xyM(D,ST,.34);xyBands(D,T0,T1,y+13,y+46,4.1,.34,.13);xyFins(D,T0,T1,y+13,y+46,2,.14,.2,{min:4});
  xyM(b,ST,.32,1).prism(cr(11.6,1.4),y+46,y+47,{bot:1});xyV(b,'#3c4748',.5,.45).prism(cr(10.4,1.3),y+47,y+52.6,{cap:0});xyM(b,ST,.32,1).prism(cr(11.2,1.4),y+52.6,y+53.6,{bot:1});for(let q=0;q<4;q++){b.push(0,y,0,q*PI/2);b.c('#d2d9d7',.3).t(8,.8).box(0,44.4,11.3,3.6,2,1.2).box(10.4,43.6,10.4,1.9,3.4,1.9).box(9.2,10.6,9.2,1.9,3.2,1.9);b.pop()}
  b.c('#ff9a3c').t(7,3).prism(cr(10.75,1.35),y+45.3,y+46,{cap:0});
  xyV(b,'#4d5859',.6,.45).cyl(0,y+53.6,0,6.6,6.0,6.6,28,0);xyM(b,'#aeb8b7',.32,.8).lathe(0,y+60.2,0,[[6.0,0],[9.2,1.5],[9.7,2.4],[9.7,3.4],[8.4,4.1],[5.2,4.5],[3.6,6.8],[2.8,9.2],[2.5,9.4],[2.35,34],[2.0,34.2]],32);
  for(let i=0;i<11;i++)b.lathe(0,y+94+i*1.75,0,[[1.6,0],[2.55-.05*i,.25],[2.55-.05*i,1.05],[1.6,1.3]],18);b.lathe(0,y+94,0,[[1.6,0],[1.5,20],[1.0,21.5],[.8,29],[.12,33.2],[0,33.4]],14);b.c('#ff3a22').t(7,8).cyl(0,y+127.4,0,.32,.32,.7,8);
  b.done();D.done(1000)}

// ── 臺北南山廣場：兩片如合掌的帷幕板、中央退縮白色格柵、鏤空塔冠；微風南山疊盒裙樓；信義威秀與 ATT 4 FUN
function xyNanshan(){const b=new KB(1102,612.5,0),D=new KB(1102,612.5,0);xyS(b,'#bab8b1',1.5,.74).slab(-2,-6,84,110,.14);
  const X=6,Z=17,H=272,HR=247;b.push(X,0,Z);D.push(X,0,Z);
  const L0=[[5.4,29],[17.2,29],[17.6,28.6],[17.6,-28.6],[17.2,-29],[5.4,-29]],L1=[[5.4,23],[7.2,23],[11,19.2],[11,-19.2],[7.2,-23],[5.4,-23]],DK='#66737a';
  for(const s of[-1,1]){const f=P=>xyP(P.map(([x,z])=>[x*s,z])),P=f(L0),Q=f(L1),a=xyMix(P,Q,216/H),c=xyMix(P,Q,HR/H),A5=xyMix(P,Q,5.6/H);
    xyG(b,'#7f979d',5.6,2.6,.05).prism(P,0,5.6,{top:A5,cap:0});xyG(b,DK,4.2,1.5,.22).prism(A5,5.6,216,{top:a,cap:0});xyG(b,'#a3b0b1',4.2,1.5,.12).prism(a,216,HR,{top:c});xyG(b,'#b3c0c0',4.2,1.5,.03);xyScreen(b,c,Q,HR,H,.35);
    D.c('#dde3e4',.35).t(8,1);xyFins(D,A5,a,5.6,216,3.05,.2,.34,{edge:1,min:4});xyFins(D,a,Q,216,H,3.05,.16,.26,{edge:1,min:2});xyBands(D.c('#87959b',.4),A5,a,5.6,216,4.2,.26,.12);xyBands(D,a,Q,216,H,4.2,.16,.1);
    b.c('#c9d1d3',.32).t(8,1);for(const i of s>0?[1,2,3,4]:[1,2,3,4]){const n=P[i],q=Q[i],l=Math.hypot(...n);xyBeam(b,[n[0],0,n[1]],[q[0],H,q[1]],[n[0]/l,n[1]/l],.5,.3)}xyM(b,'#c9d1d3',.32).prism(ktOff(Q,.25),H-.6,H,{cap:0});
    // 塔冠鋼架
    b.c('#dfe4e4',.35).t(8);for(let i=-3;i<=3;i++){const z=i*6;b.tube([[s*5.6,HR,z],[s*5.6,H-2,z*.97]],.22,6);b.tube([[s*5.6,H-3,z],[s*10.4,H-3,z*.94]],.18,6)}}
  // 中央槽：白色水平格柵
  const C0=xyR(0,0,10.8,50),C1=xyR(0,0,10.8,41);xyG(b,'#46575f',4.2,1.5,.2).prism(C0,0,250,{top:C1});D.c('#e6e9e8',.4).t(8,1);for(let y=5.6;y<248;y+=2.1){const q=lerp(25,20.5,y/250);for(const s of[-1,1])D.box(0,y,s*(q+.25),10.8,y%4.2<2?.55:1.05,.5)}
  b.c('#dfe4e4',.35).t(8);for(const z of[-19,-6.5,6.5,19])b.tube([[-5.6,H-3,z],[5.6,H-3,z]],.28,6);for(const z of[-19,-6.5,6.5])b.tube([[-5.6,H-3,z],[5.6,H-3,z+12.7]],.18,6);xyPlant(b,0,0,8,26,250,6);b.c('#ff3a22').t(7,7).cyl(5.6,H-1.6,0,.28,.28,.7,8);
  xyCanopy(b,0,5.4,31.5,16,5);xyCanopy(b,20.5,5.4,2,6,18);b.pop();D.pop();
  // 微風南山：三層金屬花格盒，逐層轉向
  const BR='#6a625c',P1=xyP([[-38,-35],[36,-35],[36,-14.5],[-13.5,-14.5],[-13.5,5],[-38,5]]);xyShop(b,ktOff(P1,-1.6),.14,5.4,{gl:'#6c7f82'});b.c(BR,.4).t(28,.95).prism(P1,5.6,12.6,{bot:1});xyM(b,'#4b4541',.5).prism(ktOff(P1,.15),5.35,5.75,{bot:1});
  xyG(b,'#6d8a92',2.6,2.2,.06).prism(ktOff(P1,-2.2),12.6,15.2);const P2=xyRot(xyR(-3,-25.2,66,18.5),.045,-3,-25.2);b.c(BR,.4).t(28,.95).prism(P2,15,20.6,{bot:1});xyG(b,'#6d8a92',2.6,2.2,.06).prism(ktOff(P2,-2),20.6,23);
  const P3=xyRot(xyR(-8,-25.6,46,18),-.12,-8,-25.6),P4=xyRot(xyR(-9.5,-25.6,49,17.5),-.12,-9.5,-25.6);b.c(BR,.4).t(28,1.15).prism(P3,22.8,34.4,{bot:1,top:P4});{b.push(-9.5,0,-25.6,-.12);xyG(b,'#5f8f98',3.8,2.2,.05).box(-24.9,24.2,0,.5,9,14.6);xyM(b,'#4b4541').box(0,34.4,0,49.4,.5,18);b.pop()}
  ktFl(D,1);for(let i=0;i<22;i++)D.lathe(-35+i*3.1,12.8,-34.2,[[.55,0],[.8,.5],[.62,1.3],[.2,2]],7);ktFl(D,0);for(let i=0;i<16;i++)D.lathe(-30+i*3.1,20.9,-33.4,[[.5,0],[.75,.45],[.5,1.1],[0,1.7]],7);
  ltText(b,'xy_breeze',-27,9.2,-35.35,11,PI,1);ltText(b,'xy_nanshan',-12,9.2,-35.35,13,PI,.9);ltText(b,'xy_breeze',-38.35,9.2,-16,11,-PI/2,1);ltText(b,'xy_breeze',24,17.8,-36.2+.9,9,PI,1);
  // 信義威秀：白牆紅藍橫帶、中央藍色招牌塊
  const V=[-13,-60.5,36,-41],VR=[[V[0],V[3]],[V[2],V[3]],[V[2],V[1]],[V[0],V[1]]];xyShop(b,ktOff(VR,-.8),.14,5);xyV(b,'#dfe2e2',1.2,.5).prism(VR,5.1,21,{bot:1});for(const[y,h,c]of[[5.1,1.2,'#c3262b'],[10.6,2.0,'#27478f'],[13.4,.9,'#c3262b'],[20.2,1.4,'#c3262b']])b.c(c,.5).t(8,1.4).prism(ktOff(VR,.22),y,y+h,{bot:1});
  b.c('#1f3f8c',.45).t(8,1.6).box(12,6.4,-61,23,9.6,1.6);for(const x of[1.4,22.6])b.box(x,16,-61,1.8,14,1.6);b.box(12,28.4,-61,23,1.8,1.6);b.c('#c3262b',.4).t(8).box(12,5.8,-61,23.8,.6,1.9);ltText(b,'xy_vieshow',12,11.2,-61.88,17,PI,1.1);
  // 立面招牌裝置：紅色梭形、鍍鉻橫桿、羅盤圓盤與桅杆
  b.push(12,21.4,-61.6,PI);{const L=[];for(let i=0;i<=20;i++){const u=i/20*2-1;L.push([u*21,-2.7*(1-u*u)])}for(let i=19;i>0;i--){const u=i/20*2-1;L.push([u*21,2.7*(1-u*u)])}b.c('#c0231f',.35).t(8,2.4);extr(b,L,.9);b.push(0,0,.9);xyM(b,'#cfd5d7',.18);b.push(0,0,.5);b.pushM(new T.Matrix4().makeRotationZ(PI/2));b.cyl(0,-13,0,.42,.42,26,12);for(const y of[-9,-6.4,5.6,8.2])b.cyl(0,y,0,.72,.72,.8,14);b.pop();b.pop();b.pushM(new T.Matrix4().makeRotationX(PI/2));b.c('#25292c',.35).t(8).cyl(0,0,0,3.1,3.1,.9,32);xyM(b,'#d5dadc',.18).lathe(0,.9,0,[[3.2,-.9],[3.2,.2],[2.7,.2],[2.7,-.1]],32);b.pop();xyM(b,'#dfe4e5',.18);for(let i=0;i<8;i++){b.pushM(new T.Matrix4().makeRotationZ(i*PI/4));const l=i%2?1.6:2.6;b.quad([-.32,.3,1],[.32,.3,1],[.03,l,1.05],[-.03,l,1.05]);b.pop()}b.cyl(0,2.6,.2,.34,.26,9.4,12).lathe(0,12,.2,[[.1,0],[1,.6],[1.25,1.5],[1,2.4],[.1,3]],18,{smooth:1});b.pop()}b.pop();
  for(const x of[-6.8,30.4])b.t(11,.7).box(x,6.6,-60.8,8.4,5.6,.3);xyPlant(b,14,-51,30,10,21,3.4);
  // ATT 4 FUN：深色鋼構、挑出平屋頂、廣告牆
  const A=xyP([[-38,-41],[-14.5,-41],[-14.5,-60.5],[-38,-60.5]]);xyShop(b,ktOff(A,-1.2),.14,6,{fr:'#1f2224'});xyG(b,'#4f646c',4.4,2.4,.16).prism(ktOff(A,-.4),6.2,23,{cap:0});b.c('#25282b',.42).t(8,1.4);xyFins(b,A,A,6.2,23,5.9,.7,.5,{edge:1});for(const y of[6,11.6,17.4])b.prism(ktOff(A,.55),y,y+.7,{bot:1});b.prism(ktOff(A,2.1),23,24.1,{bot:1});b.t(11,.8).box(-26.2,10.6,-61.2,17,7.6,.25);ltText(b,'xy_att',-26.2,20.9,-61.35,12,PI,1.1);xyPlant(b,-26,-51,14,10,24.1,3);
  lmBed(b,-33,24,5,9);lmBed(b,33,20,7,4.5);lmMrtEntry(b,-32,46,0,'#d62828','ex_101');
  xyWall(b,xyR(X,Z,35.6,58.4),0,40);xyWall(b,P1,0,24);xyWall(b,VR,0,22);xyWall(b,A,0,24);b.zone(b.rect(-2,-6,84,110),0,280);b.done();D.done(900);ltDone(1500);ktAdDone()}

// ── 臺北市政府：南北長脊與兩道東西橫翼（雙十平面），西側褐色門廳
function xyHall(){const b=new KB(1002,455,0),D=new KB(1002,455,0),TN='#b3a590',TL_='#bdb09b',BR='#8f746b';xyS(b,'#bdb8ac',1.6,.76).slab(0,0,72,132,.14);
  // 廣場：分格石材與深色拼帶
  xyS(b,'#a39d92',1.1,.78);for(const z of[-48,-20,20,48])b.box(-29,.14,z,13.6,.03,2.2);b.c('#cfc9bc',.75).t(25,-1.4).box(-31,.15,0,9.6,.03,36);
  const tan=(P,y0,y1,cw=3.4)=>{xyS(b,TL_,1.5,.7).prism(P,y0,y0+5.2,{cap:0});xyW(b,TN,3.9,cw,.7,.5).prism(P,y0+5.2,y1,{cap:0});b.c('#b3ada0',.9).t(0).cap(P,y1);b.c(TL_,.7).t(2,1.8);xyScreen(b,ktOff(P,.18),ktOff(P,.18),y1-1.5,y1+1.3,.5)};
  tan(xyR(9,0,17,122),.14,40);for(const s of[-1,1]){tan(xyR(5,s*29,57,18),.14,45.5);
    // 橫翼兩端：大面預鑄板實牆與窄條窗
    for(const e of[-1,1]){const x=e<0?-24.4:34.4,R=e<0?-PI/2:PI/2;b.push(x,0,s*29,R);b.c(TL_,.7).t(25,3.23).box(0,.14,-.35,19.4,48,2.1);b.c('#b3ada0',.9).t(0).box(0,48.1,-.35,19.4,.2,2.1);xyG(b,'#6d7b80',3.9,1.1,.3).box(6.6,6,.78,2.2,37,.12);D.c('#a48f6c',.75).t(0);for(let i=1;i<6;i++)D.box(-9.7+i*3.23,.3,.72,.07,47.4,.06);for(let i=1;i<12;i++)D.box(0,i*4,.72,19.3,.07,.06);b.pop()}
    // 橫翼上段後退、翼間矮棟
    tan(xyR(7,s*29,40,13),45.5,50.5);tan(xyR(25,s*10.4,15,19),.14,22);tan(xyR(27,s*47,17,17),.14,26);b.c(TL_,.7);
    tan(xyR(-7,s*49,14,18),.14,17)}
  // 屋頂：機房、停機坪、空調
  tan(xyR(9,0,14,20),40,52);b.c('#8d8f8c',.85).t(0).cyl(9,52,0,8.6,8.6,.5,32);b.c('#e8e6de',.7).lathe(9,52.52,0,[[7.6,0],[7,.03]],32).box(7.4,52.52,0,.6,.05,5.4).box(10.6,52.52,0,.6,.05,5.4).box(9,52.52,0,3,.05,.6);for(const s of[-1,1]){xyPlant(b,9,s*52,10,8,40,3.2);xyPlant(b,20,s*29,8,8,45.5,3)}
  // 西側門廳：褐色花崗石量體，三開口、四根圓柱
  b.push(-12,0,0,-PI/2);D.push(-12,0,0,-PI/2);const w=35,h=24.5,f=11;b.c(BR,.55).t(25,1.25);b.prism(xyP([[-w/2,f],[-w/2+5,f],[-w/2+5,-12],[-w/2,-12]]),.14,h,{cap:0});b.prism(xyP([[w/2-5,f],[w/2,f],[w/2,-12],[w/2-5,-12]]),.14,h,{cap:0});b.prism(xyR(0,-.5,25.2,23),14.6,h,{bot:1,cap:0});b.c('#a9a49a',.9).t(0).cap(xyR(0,-.5,w,23),h);b.c('#7c645d',.55).t(25,1.25);xyScreen(b,xyR(0,-.5,w+.3,23.3),xyR(0,-.5,w+.3,23.3),h-.5,h+1.1,.5);
  xyG(b,'#4a5355',5,2.4,.06).box(0,.14,1.4,25,14.5,.6);b.c('#5b4c48',.6).t(2,1).box(0,.14,6,25,.32,9.4);b.c('#7a625b',.32).t(9,1);for(const x of[-9.2,-3.1,3.1,9.2]){b.lathe(x,.46,8.4,[[1.45,0],[1.45,.5],[1.08,.75],[1.0,13.2],[1.3,13.7],[1.3,14.2]],22)}b.c('#ffe8bf').t(7,1.8);for(const x of[-6,0,6])for(const z of[4,7.6])b.box(x,14.42,z,1.4,.1,1.4,0,{bot:1});
  ltText(b,'xy_hall',0,20.1,f+.06,21,0,.5);ktFl(D,0);for(let i=0;i<15;i++){const x=-15.4+i*2.2;D.lathe(x,h+.5,f-1.6,[[.55,0],[.62,.8],[.42,2],[0,3.1]],7)}
  for(const x of[-3.4,0,3.4]){b.c('#dfe2e2',.3).t(8).cyl(x,h,f-4,.11,.06,10,8);const c=x===0?'#c4122a':x<0?'#2c62a6':'#3f8f55';b.c(c,.7).t(0);const N=6;for(let i=0;i<N;i++){const u=i/N*2.9,v=(i+1)/N*2.9,g=q=>Math.sin(q*2.4+x)*.16,A=[x+.1+u,h+7.7,f-4+g(u)],B=[x+.1+v,h+7.7,f-4+g(v)],C=[B[0],h+9.6,B[2]],E=[A[0],h+9.6,A[2]];b.quad(A,B,C,E);b.quad(B,A,E,C)}if(x===0)b.c('#16357c',.7).box(1,h+8.68,f-4.04,1.6,.95,.42)}
  for(const s of[-1,1])ktLion(b,s*15.2,.9,f+2.2,0,{k:1.15,col:'#d9d3c6',dk:'#a59f92',s});b.c('#b8b2a5',.7).t(2,.8);for(const s of[-1,1])b.box(s*15.2,.14,f+2.2,2.2,.78,3);b.steps(0,.0,f+2.2,24,.46,2.6,3);b.pop();D.pop();
  for(const z of[-59,59])lmBed(b,-22,z,18,4);for(const z of[-41,41])lmBed(b,-31.5,z,4.6,8);
  // 空橋：東側接松智路、南側接松壽路
  xyDeck(b,40.2,1,PI/2,{l:6.8,lift:0,st:0});xyDeck(b,12,67,0,{l:6.6,lift:0,st:0});
  xyWall(b,xyR(9,0,17,122),0,52);for(const s of[-1,1]){xyWall(b,xyR(5,s*29,61,20),0,50);xyWall(b,xyR(25,s*10.4,15,19),0,22);xyWall(b,xyR(27,s*47,17,17),0,26);xyWall(b,xyR(-7,s*49,14,18),0,17);xyWall(b,xyR(-17.5,s*15,11,5),0,24)}xyWall(b,xyR(-9,0,6,35),0,24);
  b.zone(b.rect(0,0,72,132),0,260);b.done();D.done(700);ltDone(1100)}

// ── 松智路東側街廓：統一國際大樓、臺北天空塔、新光三越 A8／A11、香堤大道
function xyCore(){const b=new KB(1107,456,0),D=new KB(1107,456,0);xyS(b,'#bdb9b0',1.4,.74).slab(0,0,76,130,.14);b.c('#8f8b84',.8).t(25,1.1).box(-1,.14,0,12.5,.03,128);b.c('#b5a78e',.75).t(25,-1.1).box(-1,.17,0,4,.02,120);
  // 統一國際大樓：藍玻璃、每層白色水平帶、框架塔冠
  {const c=[-22.5,-42],P=xyR(c[0],c[1],25,34),Q=ktOff(P,-.6);xyShop(b,xyR(c[0],c[1],25.5,40),.14,6);xyS(b,'#dcdedb',1.3,.5).prism(xyR(c[0],c[1],26.5,41),6,21);xyG(b,'#6d8390',4.6,1.6,.14).prism(xyR(c[0],c[1],22,41.5),6.8,19.6,{cap:0}).prism(xyR(c[0],c[1],27,30),6.8,19.6,{cap:0});
   xyG(b,'#647f90',4.1,1.55,.16).prism(Q,21,146);xyM(b,'#e6eaea',.36,1.3);for(let y=25.1;y<146;y+=4.1)b.prism(ktOff(Q,.42),y-.95,y,{bot:1});for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]])b.box(c[0]+x*11.7,21,c[1]+z*16.2,1.8,133,1.8);
   xyM(b,'#e6eaea',.36,1.3);for(const y of[149.5,153])xyScreen(b,ktOff(P,.1),ktOff(P,.1),y,y+1,1);xyFins(D,P,P,146,153,3,.3,.5);xyPlant(b,c[0],c[1],15,22,146,5);ltText(b,'xy_uit',c[0]-13.4,17,c[1]-8,10,-PI/2,.7);xyWall(b,xyR(c[0],c[1],27.4,41.8),0,40)}
  // 臺北天空塔：圓角帷幕板，斜切塔冠為鏤空金屬網，中段設備層凹縫
  {const x=-22.5,z=33,f=(k,o=0)=>xyRR(x,z,24*k+o,46*k+o,6.5*k,5),P0=f(1),PM=f(.985),P1=f(.945),GR='#9aae72';xyShop(b,ktOff(P0,-.9),.14,7,{gl:'#75896a'});
   xyG(b,GR,4.4,1.5,.2).prism(P0,7.2,138,{top:PM,bot:1});xyV(b,'#4c5548',.6,.5).prism(ktOff(PM,-1),138,142,{cap:0});xyG(b,GR,4.4,1.5,.2).prism(PM,142,250,{top:P1,cap:1});xyM(b,'#cfd6cc',.33);for(const y of[7,137.4,141.6])b.prism(ktOff(PM,.35),y,y+.7,{bot:1});
   xyM(D,'#cdd6c4',.34);xyBands(D,P0,PM,7.2,138,4.4,.24,.1);xyBands(D,PM,P1,142,250,4.4,.24,.1);xyFins(D,P0,PM,7.2,138,1.55,.16,.4,{edge:1,min:.8});xyFins(D,PM,P1,142,250,3.05,.14,.24,{edge:1,min:.8});xyM(b,'#c3cbbd',.35);xyFins(b,P0,xyMix(P0,PM,.4),7.2,58,3.05,.5,.85,{edge:1,min:3});
   const top=p=>264+(p[1]-(z-23))/46*18;{const n=P1.length;for(const[Q,sg]of[[P1,1],[ktOff(P1,-.35),-1]]){xyG(b,'#a9b2a0',4.4,1.5,.03);let u=0;for(let i=0;i<n;i++){const p=Q[i],q=Q[(i+1)%n],l=Math.hypot(q[0]-p[0],q[1]-p[1]),A=[p[0],250,p[1]],B=[q[0],250,q[1]],C=[q[0],top(q)-1.2,q[1]],E=[p[0],top(p)-1.2,p[1]];sg>0?b.quad(A,B,C,E,u):b.quad(B,A,E,C,u);u+=l}}
    b.c('#ccd4c8',.34).t(8);for(let i=0;i<n;i++){const p=P1[i],q=P1[(i+1)%n],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz),m=Math.max(1,Math.round(l/1.5));for(let k=0;k<m;k++){const w=[p[0]+dx*k/m,p[1]+dz*k/m];xyBeam(b,[w[0],249.6,w[1]],[w[0],top(w),w[1]],[-dz/l,dx/l],.3,.6)}}for(let y=254;y<280;y+=4.4)for(let i=0;i<n;i++){const p=P1[i],q=P1[(i+1)%n];if(top(p)>y+.6&&top(q)>y+.6)b.bar([[p[0],y,p[1]],[q[0],y,q[1]]],.3,.3)}}
   xyM(b,'#dce2da',.32);for(let i=0;i<P1.length;i++){const p=P1[i],q=P1[(i+1)%P1.length];b.tube([[p[0],top(p),p[1]],[q[0],top(q),q[1]]],.34,6)}xyPlant(b,x,z,12,26,250,8);b.c('#ff3a22').t(7,7).cyl(x,282.5,z+21.4,.28,.28,.7,8);
   xyG(b,'#88a06c',4.6,2.2,.1).prism(xyR(-9.6,34,3.6,36),.14,13);xyWall(b,f(1,1.2),0,40);xyWall(b,xyR(-9.6,34,3.6,36),0,14)}
  // 新光三越 A8：褐灰橫帶立面，外罩紅色鋼架與屋頂格柵
  {const c=[21.5,-36],P=xyR(c[0],c[1],24.5,47),R='#c42a24';xyShop(b,ktOff(P,-1),.14,6);b.c('#86706a',.5).t(24,1.9).prism(P,6,32,{bot:1});xyG(b,'#5e6f74',5.2,2.4,.2).prism(xyR(c[0],c[1],25.1,33),8,30,{cap:0}).prism(xyR(c[0],c[1],17,47.6),8,30,{cap:0});xyV(b,'#5b5350',.7,.5).prism(xyR(c[0],c[1],22,42),32,35.4);
   b.c(R,.45).t(8,1.6);const X=[-14.3,14.3],Zs=[-25.2,-15.1,-5,5,15.1,25.2];for(const x of X)for(const z of Zs)b.box(c[0]+x,.14,c[1]+z,1,39,1);for(const x of[-7,0,7])for(const z of[-25.2,25.2])b.box(c[0]+x,.14,c[1]+z,.9,39,.9);for(const y of[12,20.4,28.8,38.2])xyScreen(b,xyR(c[0],c[1],29.4,51.2),xyR(c[0],c[1],29.4,51.2),y,y+.8,.7);
   for(const x of X)for(const z of Zs)for(const y of[12,20.4,28.8])D.c(R,.45).t(8).box(c[0]+x*.93,y+.1,c[1]+z,2,.5,.5);b.c(R,.45).t(8);for(let i=0;i<=16;i++)b.box(c[0],39,c[1]-25+i*3.125,30.4,.7,.35);b.box(c[0]-12,38.6,c[1],.7,.5,51).box(c[0]+12,38.6,c[1],.7,.5,51);
   ltText(b,'xy_skm',c[0],25,c[1]-25.85,18,PI,1.1);ltText(b,'xy_a8',c[0]-14.95,25,c[1]-20,5.5,-PI/2,1.2);ltText(b,'xy_ban1',c[0]-14.95,17,c[1]+20.2,2.9,-PI/2,.7);ltText(b,'xy_ban2',c[0]-14.95,17,c[1]+10,2.9,-PI/2,.7);xyPlant(b,c[0],c[1],14,24,35.4,2.6);xyWall(b,xyR(c[0],c[1],29.8,51.6),0,40)}
  // 新光三越 A11：粉褐石柱、內凹鋼構玻璃正面、往南挑高的黑色屋簷
  {const c=[21.5,36],w=28,d=48,PK='#b08d84',K='#33363a';xyShop(b,xyR(c[0],c[1]-1,w-1.5,d-3),.14,5.8);b.c(PK,.55).t(25,1.2).prism(xyR(c[0],c[1]-2.5,w,d-5),5.8,30,{bot:1});xyG(b,'#5f7479',5.6,2.4,.26).prism(xyR(c[0],c[1]-3,w+.5,d-14),8.4,28,{cap:0});
   xyG(b,'#70868a',5.6,2.2,.26).box(c[0],5.8,c[1]+21.7,w-9,28.5,.7);for(const s of[-1,1]){b.c(PK,.55).t(25,1.2).box(c[0]+s*(w/2-2.4),.14,c[1]+22.4,4.8,33,5);ltText(b,'xy_ban'+(s<0?1:2),c[0]+s*(w/2-2.4),20,c[1]+25.05,4,0,.8)}
   xyM(b,K,.42,1.3);for(const x of[-7.6,0,7.6])b.box(c[0]+x,.14,c[1]+24.4,.9,33,.9);for(const y of[6,11.8,17.6,23.4]){b.box(c[0],y,c[1]+23.4,w-9.4,.55,3);for(let i=0;i<4;i++)D.c('#a9b0b2',.4).t(8).box(c[0],y+1+i*.55,c[1]+24.8,w-9.8,.1,.12)}
   xyM(b,K,.42,1.3);{const A=[[-16.5,31.2,-24],[16.5,31.2,-24],[16.5,38.2,29.4],[-16.5,38.2,29.4]].map(p=>[c[0]+p[0],p[1],c[1]+p[2]]),B=A.map(p=>[p[0],p[1]+1.3,p[2]]);b.quad(B[3],B[2],B[1],B[0]);b.quad(A[0],A[1],A[2],A[3]);for(let i=0;i<4;i++){const j=(i+1)%4;b.quad(A[j],A[i],B[i],B[j])}}b.c('#b7bfc1',.4).t(8);for(const x of[-13.6,-4.6,4.6,13.6])for(const z of[-20,-7,6,19]){const y=31.2+(z+24)/53.4*7;b.box(c[0]+x,29.8,c[1]+z,.5,y-29.8,.5)}
   xyCanopy(b,c[0],7,c[1]+26.2,17,4,0,'#3a3e42');ltText(b,'xy_skm',c[0],35.2,c[1]+28.9,17,0,1.1);ltText(b,'xy_a11',c[0]-14.35,24,c[1]+14,6,-PI/2,1.2);b.t(11,.4).box(c[0]-14.45,10,c[1]-8,.25,12,20);xyM(b,K).box(c[0]-14.3,9.5,c[1]-8,.3,13,21);xyWall(b,xyR(c[0],c[1],w+1,d+2),0,34)}
  // 香堤大道：花岩座椅、燈桿、旗幟、花台；空橋落地
  for(const z of[-52,-34,-16,16,34,52])for(const s of[-1,1]){b.c('#9a6f62',.6).t(2,.7).box(-1+s*4.1,.14,z,1.1,.62,3.4);b.c('#2e3337',.45).t(8).box(-1+s*5.3,.14,z+5,.16,6,.16);b.c('#fff0c8').t(7,1.9).box(-1+s*4.8,5.9,z+5,1.1,.14,.32);ltText(D,'xy_ban'+(s<0?1:2),-1+s*4.75,4,z+5.02,.62,0,.3);ltText(D,'xy_ban'+(s<0?1:2),-1+s*4.75,4,z+4.98,.62,PI,.3)}
  lmBed(b,-1,-24,4,5);lmBed(b,-1,25,4,5);xyDeck(b,-38,0,-PI/2,{l:7.5,st:1});xyDeck(b,-1.5,-65.4,PI,{l:5,st:0});xyDeck(b,0,64.6,0,{l:5,w:5,st:0});b.wall(xyR(-22.5,.4,16,7.6),0,8);
  b.zone(b.rect(0,0,76,130),0,282);b.done();D.done(900);ltDone(1500)}
// ── 松仁路西側：寒舍艾美、遠東百貨信義 A13
function xyA13(){const b=new KB(1176,449.5,0),D=new KB(1176,449.5,0);xyS(b,'#bfbcb4',1.4,.74).slab(0,0,56,108,.14);
  {const P=xyR(0,-35,40,30),Q=xyR(0,-36,36,24);xyShop(b,ktOff(P,-.9),.14,6);b.c('#c6c4bd',.6).t(2,1.6).prism(P,6,17,{bot:1});xyG(b,'#5b7077',5,2.4,.1).prism(xyR(0,-35,30,30.5),8,15.5,{cap:0});xyW(b,'#c9cac6',3.6,2.4,.5,.7).prism(Q,17,88);b.c('#d8d9d5',.55).t(8,1.3);xyFins(b,Q,Q,17,88,4.8,.8,.5,{edge:1});for(let y=20.6;y<88;y+=7.2)b.prism(ktOff(Q,.28),y-.45,y,{bot:1});xyParapet(b,ktOff(Q,.5),88,1.6,'#d8d9d5');xyPlant(b,0,-36,20,12,88,5);xyCanopy(b,0,5.6,-52,16,5,0);ltText(b,'xy_lm',0,12,-50.36,14,PI,1);xyWall(b,P,0,40)}
  {// A13：沖孔板基座上疊放白色直紋圓角量體，中間凹縫與空中平台
   const W='#e6e8e8',vol=(P,y0,y1)=>{xyV(b,W,.62,.42).prism(P,y0,y1,{bot:1,cap:0});b.c('#9ea19d',.9).t(0).cap(P,y1-.6);xyM(b,'#f0f1f0',.35);xyScreen(b,ktOff(P,.12),ktOff(P,.12),y1-.8,y1+.5,.6)};
   const P=xyRR(0,20,46,60,3);xyShop(b,ktOff(P,-1.4),.14,6.2);b.c('#55585c',.42).t(28,1.35).prism(P,6.2,16.5,{bot:1});xyG(b,'#6f8a90',4.4,2.2,.08).prism(ktOff(P,-3),16.5,20);
   vol(xyRR(-9,5.5,24,29,5),18.6,48);vol(xyRR(11,1,17,19,4),19.6,42);vol(xyRR(6,33,31,30,6),20.6,38);vol(xyRR(-14,37,14,21,4),18.6,31);xyG(b,'#5e767d',4.4,1.6,.12).prism(xyR(4,18,26,26),20,45);xyM(b,W,.4).box(-21.3,28,33,.4,1,1);
   for(let i=0;i<4;i++)b.c('#4d5a60',.3).t(8).box(-21.05,24+i*5.2,2+(i%2)*3,.1,.8,9);for(const y of[27.5,30.6])b.c('#e6f0f0').t(7,1).box(21.55,y,34,.06,.32,16);b.c('#6f9246',.95).t(20).box(6,37.5,33,22,.25,20);xyPlant(b,4,17,14,10,45,3);
   for(const[z,w]of[[4,13],[30,13]]){xyM(b,'#2c2f33').box(23.1,7.8,z,.3,7.4,w+.6,0);b.t(11,.7).box(23.3,8.1,z,.12,6.7,w)}ltText(b,'xy_feds',21.62,35,34,13,PI/2,1.1);ltText(b,'xy_feds',-9,43,20.08,14,0,1.1);xyWall(b,P,0,40)}
  lmBed(b,-25,-14,4,8);lmBed(b,25,-14,4,8);b.zone(b.rect(0,0,56,108),0,140);b.done();D.done(700);ltDone(1300);ktAdDone()}
// ── 忠孝東路～松高路：統一時代＋W 飯店、國泰置地廣場、寶麗廣塲
function xyNorth(){const b=new KB(1097.4,342.4,0),D=new KB(1097.4,342.4,0);b.push(0,0,0,0,.94);D.push(0,0,0,0,.94);xyS(b,'#bebab2',1.5,.74).slab(2,2,138,78,.14);
  // W 飯店：圓角玻璃裙樓、錯縫石材上層、兩片錯位白板塔樓
  {const x=-48,z=2,P=xyP([...xyRR(x,z,36,52,9,7)]),U=xyR(x,z,35,51),WH='#dfe0de';xyShop(b,ktOff(P,-.8),.14,6);xyG(b,'#7d9b95',4.6,1.3,.1).prism(P,6,19.5,{bot:1,cap:1});xyM(b,'#d5dada',.35);for(const y of[6,10.5,15,19.5])b.prism(ktOff(P,.4),y,y+.9,{bot:1});xyFins(D,P,P,6.9,19.5,1.3,.12,.35,{edge:1,min:.8});
   xyW(b,'#c9c8c2',5,4.6,.7,.6).prism(U,20.4,31,{cap:1});D.c('#e8483c',.4).t(7,-.35);for(let i=0;i<9;i++)for(const s of[-1,1]){D.box(x+s*17.7,21.5+(i%2)*4.6,z-22+i*5.4,.25,4.2,.35);D.box(x-14+i*3.5,21.5+(i%2)*4.6,z+s*25.7,.35,4.2,.25)}
   const A=xyR(x+7,z-6,14,34),B=xyR(x-7.5,z+4,15,22);xyG(b,'#748893',3.7,1.5,.24).prism(ktOff(B,-.5),31,132);b.c(WH,.5).t(25,3.7).prism(xyR(x+7,z-6,14,34),31,146,{cap:1});xyG(b,'#637680',3.7,1.4,.3).prism(xyR(x+7,z-6,5.4,34.7),33,143,{cap:0}).prism(xyR(x+7,z-6,14.6,26),33,143,{cap:0});b.c(WH,.5).t(25,3.7).box(x-14.6,31,z+4,1.4,104,22.4).box(x-7.5,132,z+4,15.6,2.6,22.4);
   xyM(D,'#cfd6d8',.35);xyBands(D,ktOff(B,-.5),ktOff(B,-.5),31,132,3.7,.7,.18);b.c('#ff3a2e').t(7,1.5).box(x+7,143.6,z-6,14.7,.35,34.7);for(const[d,X,Z]of[[0,x+11,z+11.45],[PI,x+3,z-23.45]])ltText(b,'xy_w',X,139,Z,5,d,1.5);ltText(b,'xy_w',x-15.4,130,z+10,5,-PI/2,1.5);ltText(b,'xy_uni',x,25.8,z+25.95,13,0,1.1);ltText(b,'xy_uni',x,25.8,z-25.95,13,PI,1.1);xyPlant(b,x+7,z-6,8,16,146,3.6);
   xyWall(b,ktOff(P,.5),0,40)}
  // 國泰置地廣場：微凸立面、中央凹槽、密排銀白直柱
  {const x=4,z=-4,H=212,S=[[-17,14.4],[-16.2,16.2],[-9,17.3],[-1.6,17.7],[-1.6,15.6],[1.6,15.6],[1.6,17.7],[9,17.3],[16.2,16.2]],P=[];for(let q=0;q<4;q++){const c=[1,0,-1,0][q],s=[0,1,0,-1][q];for(const[u,v]of S.slice(1,-1))P.push([x+u*c+v*s,z-u*s+v*c])}const PP=xyP(P);
   const Bd=xyRR(x,z+4,48,56,10,6);xyShop(b,ktOff(Bd,-1),.14,6.4);xyG(b,'#8a989e',4.6,1.3,.12).prism(Bd,6.4,18.5,{bot:1});xyM(b,'#d9dfe1',.33);xyFins(b,Bd,Bd,6.4,18.8,1.9,.35,.7,{edge:1,min:1.2});b.prism(ktOff(Bd,.8),6.1,7,{bot:1}).prism(ktOff(Bd,.9),18.3,19.4,{bot:1});ktFl(D,1);for(let i=0;i<18;i++){const a=i/18*TAU;D.lathe(x+Math.sin(a)*21,19.4,z+4+Math.cos(a)*24.6,[[.7,0],[1,.6],[.8,1.4],[0,2]],7)}
   xyG(b,'#76878f',4.25,1.45,.22).prism(PP,19.4,H-3);xyM(b,'#dfe4e5',.34,1.4);xyFins(b,PP,PP,19.4,H+2.6,2.38,.92,.55,{edge:1,min:4});xyM(D,'#c6ced1',.36);xyBands(D,PP,PP,19.4,H-3,4.25,.8,.14);xyM(b,'#e3e7e8',.33);for(const y of[H-3.4,H+1.8])xyScreen(b,ktOff(PP,.62),ktOff(PP,.62),y,y+1,1);xyPlant(b,x,z,20,20,H-3,4);b.c('#dff2ff').t(7,1.8).prism(ktOff(PP,.1),H-1.2,H-.9,{cap:0});
   xyCanopy(b,x,6.4,z+35.6,22,7);ltText(b,'xy_breeze',x-13,13,z+32.95,11,0,1.2);ltText(b,'xy_cathay',x+10,13,z+32.95,12,0,1);ltText(b,'xy_cathay',x,13,z-24.95,14,PI,1);xyWall(b,ktOff(Bd,.6),0,40)}
  // 寶麗廣塲：灰米石材拱廊、退縮上層與弧形山牆
  {const x=50,z=10,SC='#bdb5a7',SD='#a9a194';b.push(x,.14,z);D.push(x,0,z);const wing=(w,d,y0,y1,n,m,arch)=>{for(let q=0;q<4;q++){const W=q%2?d:w,E=(q%2?w:d)/2,N=q%2?m:n;b.push(0,0,0,q*PI/2);D.push(0,0,0,q*PI/2);if(arch)ktArcade(b,D,-W/2,W/2,N,y0,y1,E,{r:W/N*.33,ys:y0+(y1-y0)*.52,dp:1.2,col:SC,tr:'#d5cec1'});else{b.c(SC,.7).t(17,.75);ktBlk(b,-W/2,W/2,y0,y1,E-1.2,E);for(let i=0;i<N;i++)ktWin(D,-W/2+W*(i+.5)/N,y0+1.3,E+.02,W/N*.44,(y1-y0)*.52,{arch:0,fr:'#d5cec1',gl:'#34444a'})}b.pop();D.pop()}};
   xyG(b,'#7a7666',5,2.4,.05).prism(xyR(0,0,31.4,45.4),0,7);wing(34,48,0,7.6,7,9,1);wing(34,48,7.6,13.6,7,9,0);wing(34,48,13.6,19.6,7,9,0);b.c('#d5cec1',.65).t(0);for(const y of[7.3,13.4,19.4])b.prism(xyR(0,0,35.4,49.4),y,y+.7,{bot:1});for(const y of[20.1])ktRail(D,[[-17.3,y,24.3],[17.3,y,24.3],[17.3,y,-24.3],[-17.3,y,-24.3],[-17.3,y,24.3]],{h:.95,col:'#cfc8bb',sp:3.4});
   b.c('#a5a7a2',.9).t(0).cap(xyR(0,0,34,48),20.05);xyG(b,'#7f9296',4,2,.08).prism(xyR(0,0,22.5,36.5),20,33);const up=(w,d,n,m)=>{for(let q=0;q<4;q++){const W=q%2?d:w,E=(q%2?w:d)/2,N=q%2?m:n;b.push(0,0,0,q*PI/2);D.push(0,0,0,q*PI/2);ktArcade(b,D,-W/2,W/2,N,20.1,32,E,{r:W/N*.32,ys:27.4,dp:.9,col:SC,tr:'#d9d2c5'});b.c(SC,.7).t(17,.75);b.push(0,32,E-1);const A=[];for(let i=0;i<=16;i++){const a=i/16*PI;A.push([Math.cos(a)*W*.22,Math.sin(a)*3.6])}extr(b,A,1.1);b.pop();b.c('#d9d2c5',.65).t(0);b.box(0,31.6,E-.1,W+1,.6,1.2);b.pop();D.pop()}};up(24,38,5,7);
   b.c('#59636a',.45).t(8,1.1).prism(xyR(0,0,22,36),32,36.4,{top:xyR(0,0,9,23)});xyG(b,'#9fb3b6',3,1.3,.03).prism(xyR(0,0,9,23),36.4,37.6);b.c('#cfc7b8',.6).t(0).box(0,19.5,24.4,15,2.5,.7).box(17.4,19.5,0,.7,2.5,15);ltText(b,'xy_bella',0,20.75,24.8,12.6,0,.4);ltText(b,'xy_bella',17.8,20.75,0,12.6,PI/2,.4);b.pop();D.pop();xyWall(b,xyR(x,z,35,49),0,34)}
  lmMrtEntry(b,-12,-34,PI,'#0070bd','ex_cityhall');b.zone(b.rect(2,2,140,80),0,240);b.pop();D.pop();b.done();D.done(900);ltDone(1500)}
// ── 市府路西側：君悅酒店、世貿一館、國際會議中心
function xyWest(){const b=new KB(894,603,0),D=new KB(894,603,0);xyS(b,'#bfbbb2',1.5,.75).slab(6,-32,54,42,.14).slab(-4,23,72,54,.14);
  {// 君悅：V 形雙翼逐段退階、門廳挑空
   const x=8,z=-31,GR='#a8a099',GD='#8d8680';for(const s of[-1,1])for(let i=0;i<4;i++){const h=[88,83,77,70][i],a=s*.42;if(i)xyG(b,'#3f4346',3.3,1.4,.3).prism(xyR(x+s*(5.5+i*4.6+2.6),z+18.7-i*5.6,5,1.8),12,h-3,{cap:0});const cx=x+s*(5.5+i*4.6),cz=z+13.5-i*5.6,P=xyRot(xyR(cx,cz,12.4,9),-a*.0,cx,cz);xyW(b,GR,3.3,3.1,.9,.45).prism(P,12,h,{cap:0});b.c(GD,.8).t(0).cap(P,h);b.c(GR,.6).t(2,1.3);xyScreen(b,ktOff(P,.15),ktOff(P,.15),h-.8,h+1.4,.5)}
   xyG(b,'#4d4d50',3.3,1.4,.3).prism(xyR(x,z+11,11,9),12,80,{cap:0});b.c(GR,.6).t(2,1.3).prism(xyR(x,z+11,9.4,10),80,92);b.c(GR,.6).t(2,1.3);
   b.prism(xyR(x,z-2,47,30),6.2,13.4,{bot:1});xyShop(b,xyR(x,z+2,45,24),.14,6);b.c('#b5a79c',.6).t(25,1.5).prism(xyR(x,z-13.6,30,9),6.4,15.6,{bot:1});b.c('#a99b90',.55).t(2,.8);for(const u of[-13,-4.6,4.6,13])b.cyl(x+u,.14,z-16.6,.95,.95,6.4,18);b.c('#ffe3b0').t(7,1.8).box(x,6.3,z-14,26,.1,5,0,{bot:1});ltText(b,'xy_hyatt',x,11.4,z-18.16,17,PI,.6);
   ktFl(D,1);for(let i=0;i<14;i++)D.lathe(x-21+i*3.2,13.4,z-15.5,[[.8,0],[1.2,.7],[.9,1.6],[.2,2.3]],8);xyM(b,'#c8322b').box(x,92,z+11,5.6,1.6,.4);xyWall(b,xyR(x,z,47.4,35),0,40)}
  {// 世貿一館：粉色方塊層層退縮，綠色露台與玻璃中庭
   const x=9,z=24,PK='#b8a29b',H=[7.5,13,18.5,24],W=[45,38,30,22];for(let k=0;k<4;k++){const w=W[k],y0=k?H[k-1]:0,P=xyR(x,z,w,w+2);b.c(PK,.6).t(25,1.35).prism(P,y0,H[k],{cap:0});b.c('#5d8f5a',.9).t(20).cap(P,H[k]);b.c(PK,.6).t(25,1.35);for(let q=0;q<4;q++){b.push(x,0,z,q*PI/2);const E=w/2+(q%2?0:1),n=Math.max(2,Math.round(w/8));for(let i=0;i<n;i++){const u=-w/2+(i+.5)*w/n,o=(i+k)%2;b.c(PK,.6).t(25,1.35).box(u,y0,E+.3,w/n*.72,H[k]-y0+1.1+o*1.2,2.6);b.c('#4f8a55',.9).t(20).box(u,H[k]+1.1+o*1.2,E+.3,w/n*.72-.5,.06,2.1);xyG(b,'#4a5458',4.4,1.3,.2).box(u,y0+1.4,E+1.45,w/n*.44,H[k]-y0-1.6,.36)}b.pop()}}
   xyG(b,'#4a6470',2,2,.02).prism(xyR(x,z,17,17),24,31,{top:xyR(x,z,5,5)});b.push(x,0,z);for(let i=0;i<5;i++)xyG(b,'#39474f',2.6,1.5,.1).box(0,.14,20+i*1.5-1,18-i*2.2,20-i*3.4,3);b.c('#8d7f6a',.45).t(8,1.2).box(0,5.2,27.4-1.2,21,2.2,5.6,0,{bot:1});b.c('#a99b90',.5).t(2,.8);for(const u of[-9,-3,3,9])b.cyl(u,.14,28,.5,.5,5.1,14);ltText(b,'xy_twtc',0,6.3,29.05,16,0,.5);b.pop();xyWall(b,xyR(x,z,47.4,49.4),0,26)}
  {// 國際會議中心：粉褐條紋石材、角塔群、深凹入口
   const x=-27.5,z=23,A='#aa9187';b.c(A,.6).t(24,1.7).prism(xyR(x,z,20,46),0,26,{top:xyR(x,z,17,42),cap:0});b.c('#a4675a',.85).t(0).cap(xyR(x,z,17,42),26);for(const s of[-1,1])for(let i=0;i<4;i++){const cz=z-18+i*12;b.c(A,.6).t(24,1.7).prism(xyAt(xyRR(0,0,5,8.4,1.4,3),x+s*9.4,cz),0,i%3?24.5:19.5);xyG(b,'#4b5357',4.6,1.2,.3).box(x+s*12,3,cz,.24,15,2.4)}
   b.c(A,.6).t(25,1.3);for(const u of[-7,7])b.box(x+u,0,z+22.6,5.4,24,3.4);b.box(x,12.6,z+22.6,14,14.6,3.4,0,{bot:1});xyG(b,'#3f474b',5,1.4,.05).box(x,.1,z+21.4,9,12.5,.5);for(let i=0;i<7;i++)xyG(b,'#55696f',3,1,.1).box(x-6+i*2,15.2,z+24.36,.95,8.6,.16);b.c('#d9cbbd',.55).t(2,.7);for(const u of[-2.4,2.4])b.cyl(x+u,.14,z+23.4,.7,.7,12.5,16);ltText(b,'xy_ticc',x,25,z+24.42,11,0,.4);xyWall(b,xyR(x,z+.6,24.4,48.4),0,27)}
  b.zone(b.rect(6,-32,56,44),0,180);b.zone(b.rect(-4,23,74,56),0,180);b.done();D.done(700);ltDone(1100)}
// ── 松仁路東側：中油大樓（圓柱轉角）、國泰金融中心（銀色圓頂）
function xyEast(){const b=new KB(1297,450,0),D=new KB(1297,450,0);xyS(b,'#bfbbb1',1.5,.75).slab(0,0,66,106,.14);
  {const z=-32,TN='#b7a893',P=xyP([[-14,z+13],[27,z+13],[27,z-13],[-21,z-13],[-21,z+4]]),h=84;xyShop(b,ktOff(P,-1),.14,5.6);xyS(b,TN,1.4,.6).prism(P,5.6,14,{bot:1,cap:0});xyW(b,TN,3.75,3.3,.6,.6).prism(P,14,h);b.c('#c4b6a1',.6).t(2,1.5);for(const y of[13.6,h-7.8,h-.4])b.prism(ktOff(P,.4),y,y+.9,{bot:1});xyParapet(b,ktOff(P,.2),h,1.8,'#b7a893');
   xyG(b,'#6f868c',3.75,1.35,.26).cyl(-14.5,.14,z+6.5,9,9,h+7,36);xyM(b,'#cfd5d5',.35);for(const y of[5.6,14,h-7.5,h+4,h+6.6])b.lathe(-14.5,y,z+6.5,[[8.8,0],[9.4,0],[9.4,.8],[8.8,.8]],36);xyPlant(b,10,z,20,14,h,4.4);xyFins(D,P,P,14,h-1,6.6,.5,.32);ltText(b,'xy_cpc',10,h-4,z+13.15+.32,13,0,1);xyCanopy(b,8,5.2,z+15.6,14,4.4);xyWall(b,P,0,40);xyWall(b,ngon(12,9.6).map(([u,v])=>[u-14.5,v+z+6.5]),0,40)}
  {const z=22,BR='#84746a',B2='#73645b',LT='#a09286',cr=h=>xyCr(h,2.4),at=P=>xyAt(P,0,z);b.push(0,.14,z);D.push(0,0,z);
   for(let q=0;q<4;q++){const W=q%2?52:46,E=(q%2?46:52)/2,n=q%2?9:7;b.push(0,0,0,q*PI/2);D.push(0,0,0,q*PI/2);ktArcade(b,D,-W/2,W/2,n,0,9.4,E,{r:W/n*.30,ys:5.2,dp:1.3,col:BR,tr:LT});b.c(BR,.65).t(2,1.1);ktBlk(b,-W/2,W/2,9.4,15,E-1.2,E);for(let i=0;i<n;i++)ktWin(D,-W/2+W*(i+.5)/n,10.4,E+.02,W/n*.42,2.6,{arch:0,fr:LT,gl:'#2f383b'});b.c(LT,.6).t(0).box(0,9.1,E-.3,W+.7,.7,1).box(0,14.6,E-.3,W+1,.9,1.2);b.pop();D.pop()}
   xyG(b,'#7d7257',5,2.2,.05).prism(xyR(0,0,43,49),0,8);b.c('#6f8f4f',.95).t(20).cap(xyR(0,0,45,51),14.8);ktRail(D,[[-22.6,15.3,25.6],[22.6,15.3,25.6],[22.6,15.3,-25.6],[-22.6,15.3,-25.6],[-22.6,15.3,25.6]],{h:.95,col:LT,sp:3.6});
   for(const s of[-1,1])for(const e of[-1,1]){b.c(BR,.65).t(2,1).prism(xyAt(ngon(8,3.4,PI/8),s*19.6,e*22.6),14.6,19);b.c(LT,.6).t(0).prism(xyAt(ngon(8,3.7,PI/8),s*19.6,e*22.6),18.6,19.2,{bot:1});b.c('#8fa09a',.4).t(8,.7).lathe(s*19.6,19.2,e*22.6,[[3.2,0],[2.9,1.2],[2,2.4],[.8,3.1],[.15,3.3],[.1,4.6],[0,4.7]],18,{smooth:1})}
   const tier=(h,y0,y1)=>{const P=cr(h);xyW(b,BR,3.7,2.95,.6,.6).prism(P,y0,y1);b.c(B2,.62).t(2,1.1);xyFins(b,P,P,y0,y1,5.9,1,.42,{edge:1,min:8});b.c(LT,.6).t(0).prism(ktOff(P,.75),y1-.9,y1+.2,{bot:1})};b.c(BR,.65).t(2,1.2).prism(cr(18.4),14.8,19);b.c(LT,.6).t(0).prism(cr(18.8),18.6,19.4,{bot:1});tier(16.2,19.4,70);tier(14.6,70,77.4);tier(12.4,77.4,83);
   for(let q=0;q<4;q++){b.push(0,0,0,q*PI/2);b.c(LT,.6).t(0);for(const u of[-11,-3.7,3.7,11])b.box(u,70,15.2,1.1,2.6,1.1);b.pop()}
   b.c(LT,.6).t(2,1).cyl(0,83,0,9.6,9.6,2.2,32);xyG(b,'#6b6f66',4,1.6,.08).cyl(0,85.2,0,8.6,8.6,3.4,32,0);b.c(LT,.6).t(0);for(let i=0;i<16;i++){const a=i/16*TAU;b.box(Math.sin(a)*8.9,85.2,Math.cos(a)*8.9,.6,3.4,.6,a)}b.lathe(0,88.6,0,[[9,0],[9.9,.2],[9.9,.9],[9,1]],32);b.c('#b3bcae',.55).t(8,.9).lathe(0,89.5,0,Array.from({length:11},(_,i)=>{const a=i/10*PI/2;return[Math.max(.01,9*Math.cos(a)),5.6*Math.sin(a)]}),36,{smooth:1});b.c('#d8c48a',.3).t(0).lathe(0,95,0,[[.5,0],[.7,.4],[.2,1],[.08,5],[0,5]],10);
   ltText(b,'xy_cfc',-23.22,12.6,0,13,-PI/2,.6);b.pop();D.pop();xyWall(b,xyR(0,z,48,54),0,20)}
  lmBed(b,-28.6,-14,6,3.6);b.zone(b.rect(0,0,66,106),0,140);b.done();D.done(700);ltDone(1100)}
// ── 松仁路東側（信義路五段以北）：門形白石框樓、紅磚中庭樓、階梯式白遮陽板辦公樓、象山腳住宅塔
function xySouth(){let b=new KB(1289,551,0),D=new KB(1289,551,0);xyS(b,'#bfbbb1',1.5,.75).slab(0,0,100,34,.14);
  {const x=-26;b.c('#d9d8d2',.6).t(25,2.4);for(const s of[-1,1])b.box(x+s*13.2,.14,0,3.6,66,25);b.box(x,60,0,23,6.14,25,0,{bot:1});const P=xyR(x,0,22.8,22);xyShop(b,P,.14,6);xyG(b,'#3f5a6a',4,1.5,.2).prism(P,6.14,60,{cap:0});xyM(D,'#8d999d');xyBands(D,P,P,6.14,60,4,.4,.2);b.c('#c4c6c4',.5).t(8,1.2).box(x,18,0,3.2,42,24);xyCanopy(b,x,5.6,13.6,14,4);xyPlant(b,x,0,16,12,66.1,3.4);xyWall(b,xyR(x,0,30.4,25.6),0,40)}
  {const x=21,RB='#8f6351',pr=(P,h)=>{xyShop(b,ktOff(P,-.7),.14,5.4);xyW(b,RB,3.8,3.2,.6,.5).prism(P,5.4,h,{bot:1,cap:0});b.c('#8d8a83',.9).t(0).cap(P,h);b.c('#b57a5f',.65).t(0);for(let y=9.2;y<h;y+=11.4)b.prism(ktOff(P,.22),y-.3,y+.3,{bot:1});b.c(RB,.7).t(4);xyScreen(b,ktOff(P,.1),ktOff(P,.1),h-.8,h+1.3,.45)};pr(xyR(x-13,0,16,27),44);pr(xyR(x+13,0,16,27),52);pr(xyR(x,-6,10,14),30);xyW(b,RB,3.8,3.2,.6,.5).box(x,36.8,-1,10,11.4,20,0,{bot:1});xyG(b,'#5b7680',4,1.5,.12).box(x,.2,4,9.8,16,5);xyPlant(b,x+13,0,10,12,52,3);xyWall(b,xyR(x,0,42.6,27.6),0,40)}
  b.zone(b.rect(0,0,100,34),0,140);b.done();D.done(600);
  b=new KB(1289,601,0);D=new KB(1289,601,0);xyS(b,'#bfbbb1',1.5,.75).slab(0,0,100,48,.14);
  {// 住宅塔：石材直柱、角窗、逐段退縮的塔冠
   const x=26,z=-3,ST='#cfc4b0',pl=(h,y0,y1)=>{const P=xyAt(xyCr(h,3.2),x,z);xyW(b,'#6d645a',3.4,2.7,.8,.7).prism(P,y0,y1);b.c(ST,.65).t(2,1.3);xyFins(b,P,P,y0,y1+.8,5.4,1.7,.9,{edge:1,min:2.4});b.c('#ded5c4',.6).t(0);for(let y=y0+17;y<y1;y+=17)b.prism(ktOff(P,1),y,y+.6,{bot:1});b.prism(ktOff(P,1.15),y1,y1+1.1,{bot:1})};b.c(ST,.65).t(2,1.2).prism(xyR(x,z,38,38),0,12);xyG(b,'#5f6d6e',5,2.2,.06).prism(xyR(x,z,30,38.5),.2,10,{cap:0}).prism(xyR(x,z,38.5,30),.2,10,{cap:0});pl(15,12,122);pl(12.6,123,134);pl(9.4,135,143);xyPlant(b,x,z,9,9,144,4);xyWall(b,xyR(x,z,39,39),0,40)}
  {// 辦公樓：每層白色遮陽板，南面上段階梯退縮
   const x=-13,z=-4,W='#dfe1df';for(let i=0;i<13;i++){const y=6+i*4,k=Math.max(0,i-7)*2.1,P=xyR(x,z-k/2,30,32-k);xyG(b,'#4f6a75',4,1.5,.1).prism(P,y,y+4);b.c(W,.5).t(8,1.6).prism(ktOff(P,1.15),y+3.35,y+4.1,{bot:1});xyM(D,W,.5);xyFins(D,P,P,y,y+3.4,3.75,.16,1,{edge:1})}xyShop(b,xyR(x,z,29,31),.14,5.9);b.c(W,.5).t(25,2.6).box(x-16,.14,z-8,3,64,9);xyPlant(b,x,z-6,16,12,58.1,3.4);xyWall(b,xyR(x,z,34,34),0,40)}
  lmMrtEntry(b,-38,14,0,'#d62828','ex_xiangshan');b.zone(b.rect(0,0,100,48),0,200);b.done();D.done(700)}
// ── 富邦信義 A25：收分玻璃塔、四角外露斜撐（位置與方向取自 OSM 實際基地）
const XA=[1387.4,363.4,-.066];ktSite(ktXf(...XA),xyR(0,0,50,48));
function xyFubon(){const b=new KB(...XA),D=new KB(...XA),H=266;xyS(b,'#c4c2ba',1.5,.74);LMK.sl.push(xyR(0,0,48,46).map(p=>ktW(b.M,...p)));b.prism(xyR(0,0,48,46),0,.14);
  const P=xyCr(20.5,5,1),Q=xyCr(14.2,3.4,1),A=xyMix(P,Q,9/H),C=xyMix(P,Q,250/H);xyG(b,'#b0b9b9',9,2.4,.04).prism(P,.14,9,{top:A,cap:0});xyG(b,'#b3bdbd',4.4,1.5,.17).prism(A,9,250,{top:C});xyG(b,'#c2cbcb',4.4,1.5,.03);xyScreen(b,C,Q,250,H,.3);
  xyM(D,'#e4e9e9',.34);xyBands(D,A,C,9,250,4.4,.26,.14);xyFins(D,A,Q,9,H,3,.13,.3,{edge:1,min:5});b.c('#e6eaea',.35).t(8,1);for(let q=0;q<4;q++){b.push(0,0,0,q*PI/2);D.push(0,0,0,q*PI/2);const h=y=>lerp(20.5,14.2,y/H),n=y=>lerp(5,3.4,y/H),p0=y=>[h(y)-n(y),y,h(y)],p1=y=>[h(y),y,h(y)-n(y)];
    {const g=(p,e)=>y=>{const q=p(y);return[q[0]+e,y,q[2]+e]},A=g(p0,-1.1),B=g(p1,-1.1);xyG(b,'#46535a',4.4,1.6,.16).quad(A(.2),B(.2),B(H-1),A(H-1));b.c('#e6eaea',.35).t(8,1)}for(const p of[p0,p1])b.tube([p(0),p(H)],.6,8);for(let i=0;i<20;i++){const y=i*13.2,Y=Math.min(H-.5,y+13.2),m=y=>[(p0(y)[0]+p1(y)[0])/2+.1,y,(p0(y)[2]+p1(y)[2])/2+.1];if(i%2)b.tube([p0(y),p1(Y)],.42,6);else b.tube([p1(y),p0(Y)],.42,6);b.tube([p0(Y),p1(Y)],.28,6)}
    xyM(b,'#dfe4e4',.35).box(0,8.7,20.1,33,.7,1.2);b.pop();D.pop()}xyPlant(b,0,0,16,16,250,7);b.c('#fff5de').t(7,1.3).prism(ktOff(Q,-.6),H-2,H-1.7,{cap:0});b.c('#ff3a22').t(7,7).cyl(13,H,0,.28,.28,.7,8);xyCanopy(b,0,6,22.6,14,4);xyWall(b,P,0,40);b.zone(xyR(0,0,48,46),0,270);b.done();D.done(900)}
// ── 陶朱隱園：每層轉 4.5° 的雙翼住宅塔，翼間露出玻璃核心筒（位置取自 OSM 實際基地）
const XT=[1370.4,428.2,.42];ktSite(ktXf(...XT),ngon(20,34));
function xyTao(){const b=new KB(...XT),D=new KB(...XT),R=31.5;xyS(b,'#bdb9ae',1.5,.75);LMK.sl.push(ngon(28,R).map(p=>ktW(b.M,...p)));b.prism(ngon(28,R),0,.14);xyS(b,'#a8a396',1.1).prism(ngon(28,29.6),.14,2.4,{cap:0});b.c('#5f8246',.95).t(20).cap(ngon(28,29.6),2.4);b.c('#c9c5ba',.7).t(0);xyScreen(b,ngon(28,29.8),ngon(28,29.8),1.8,2.8,.5);
  // 樓板輪廓：兩片外寬內窄的翼，腰部露出核心筒
  const lobe=(f,o)=>{const w=1+.045*Math.sin(f*1.7),k=f<2?.96:f>12?1-.0032*(f-12)**2:1,H=[[5.2,6.4],[8.4,10.2],[14,12.2],[20.5,12.4*w],[24.8,9.6*w],[26.6,4.2],[26.6,-4.2],[24.8,-9.6],[20.5,-12.4],[14,-12.2],[8.4,-10.2],[5.2,-6.4]];return ktOff(xyP([...H,...H.map(([x,z])=>[-x,-z])].map(([x,z])=>[x*k,z*k])),o)};
  const NF=20,FH=4.25,Y0=4.6;xyG(b,'#6b8791',FH,1.3,.08).cyl(0,2.4,0,7.4,7.4,Y0+NF*FH+3.4,32,0);xyM(b,'#c6cdcd',.35);for(let f=0;f<=NF+1;f++)b.lathe(0,Y0+f*FH-.2,0,[[7.35,0],[7.65,0],[7.65,.4],[7.35,.4]],32);
  for(let f=0;f<NF;f++){const y=Y0+f*FH,a=f*(PI/2)/(NF-1);b.push(0,y,0,a);D.push(0,y,0,a);const S=lobe(f,0),k_=f>12?1-.0032*(f-12)**2:1;b.c('#bfc2bd',.5).t(0).prism(ktOff(S,-.9),-.5,-.05,{bot:1,cap:0,top:S});b.c('#cdd0cb',.45).prism(S,-.05,.5);b.c('#d8dbd6',.4).prism(ktOff(S,.1),.38,.62,{bot:1});xyG(b,'#7d8b90',1.1,1.4,.02).prism(ktOff(S,-.15),.62,1.5,{cap:0});xyG(b,'#4a5a60',FH,1.6,.02).prism(ktOff(S,-3),.75,FH-.55,{cap:0});
    b.c('#a9aca8',.5).t(8,1);for(const s of[-1,1])for(const[u,v]of[[12,9],[12,-9],[22,6.4],[22,-6.4]])b.box(s*u,.75,v,.8,FH-1.3,.8);
    // 陽台樹叢
    for(const s of[-1,1])for(let i=0;i<7;i++){const h=hash2(f*3+i,s+7),h2=hash2(i+11,f*s);if(h<.22)continue;const e=[[24.4,6.2],[25.2,0],[24.4,-6.2],[17.5,11],[17.5,-11],[11.5,10],[11.5,-10]][i].map(v=>v*k_),r=.7+.8*h2;ktFl(D,i%3===2?0:1);D.lathe(s*e[0],.8,s*e[1],[[r*.55,0],[r*.95,r*.6],[r*.8,r*1.3],[0,r*1.9]],7)}b.pop();D.pop()}
  // 屋頂：核心筒上的圓盤停機坪與鋼格架
  const yt=Y0+NF*FH;b.push(0,yt,0,PI/2);const S=lobe(NF-1,-1);b.c('#dcddd8',.45).t(0).prism(S,-.55,.7,{bot:1});xyM(b,'#bcc4c4',.4);for(const s of[-1,1])for(let i=0;i<5;i++)b.box(s*(10+i*3.6),.7,0,.35,3.2,17-i*1.4);b.pop();xyM(b,'#cfd6d6',.35).lathe(0,yt+3.6,0,[[7.4,0],[11.6,2.2],[12,2.4],[12,3.1],[0,3.12]],36);b.c('#e8e6de',.6).t(0).lathe(0,yt+6.74,0,[[9.6,0],[9,.03]],32).box(-1.8,yt+6.74,0,.6,.05,5.4).box(1.8,yt+6.74,0,.6,.05,5.4).box(0,yt+6.74,0,3,.05,.6);b.c('#cfd6d6',.35).t(8);for(let i=0;i<20;i++){const t=i/20*TAU,u=(i+.5)/20*TAU;b.tube([[Math.sin(t)*7.6,yt+3.4,Math.cos(t)*7.6],[Math.sin(u)*11.7,yt+5.8,Math.cos(u)*11.7]],.12,5)}
  ktFl(D,1);for(let i=0;i<26;i++){const t=i/26*TAU;D.lathe(Math.sin(t)*28.4,2.4,Math.cos(t)*28.4,[[.9,0],[1.3,.8],[1,1.8],[0,2.6]],7)}xyWall(b,ngon(16,30),0,40);b.zone(ngon(16,R),0,130);b.done();D.done(700)}

// ── 遠雄金融中心：褐色花崗石格子窗、轉角圓玻璃柱、淺色直柱階梯塔冠與深色圓頂（基地與方向取自 OSM）
const XF=[1007.5,345.7,-.586];ktSite(ktXf(...XF),[[-9,24],[9,24],[9,-18],[-9,-18]]);
const XFP=[[985.3,373.2],[978.4,368.6],[1009.2,322.1],[1028.6,335],[1003.4,373.1]].map(([x,z])=>{const c=Math.cos(XF[2]),n=Math.sin(XF[2]);x-=XF[0];z-=XF[1];return[x*c-z*n,x*n+z*c]}); // 基地（OSM）
function xyFarglory(){const b=new KB(...XF),D=new KB(...XF),BR='#85716a',DK='#6d5c56',LT='#b9b1a8',w=22.6,d=40,H=150;xyS(b,'#b7b2a8',1.4,.74);const LT_=xyP(XFP),PD=ktOff(LT_,-.8).map(([u,v])=>[u,Math.max(v,19)]);LMK.sl.push(LT_.map(p=>ktW(b.M,...p)));b.prism(LT_,0,.14);
  b.c(BR,.6).t(2,1.2).prism(PD,.14,11,{cap:0});b.c('#9a958c',.9).t(0).cap(PD,11);xyShop(b,xyR(0,0,w-.4,d-.4),.14,7.4);b.c(DK,.6).t(2,1.1).prism(xyR(0,0,w,d),7.4,12,{bot:1});
  const P=[[-w/2+3,d/2],[w/2-3,d/2],[w/2,d/2-3],[w/2,-d/2+3],[w/2-3,-d/2],[-w/2+3,-d/2],[-w/2,-d/2+3],[-w/2,d/2-3]],q=xyP(P);xyW(b,BR,3.9,2.5,.5,.6).prism(q,12,H,{cap:1});b.c(DK,.6).t(2,1.1);xyFins(b,q,q,12,H,2.5,.5,.35,{edge:1,min:6});for(const y of[11.6,50,89,128])b.prism(ktOff(q,.45),y,y+.7,{bot:1});
  xyG(b,'#6d8084',3.9,1.2,.24);for(const[sx,sz]of[[1,1],[-1,1],[1,-1],[-1,-1]])b.cyl(sx*(w/2-1.7),7.4,sz*(d/2-1.7),1.9,1.9,H+13,18);
  // 塔冠：四階，淺色直柱
  let y=H,k=0;for(const[a,c,h]of[[.94,.94,13],[.80,.84,10],[.66,.74,8]]){const Q=q.map(([u,v])=>[u*a,v*c]);xyG(b,'#4e585a',4,1.4,.2).prism(ktOff(Q,-.3),y,y+h);b.c(LT,.6).t(2,2);xyFins(b,Q,Q,y-2,y+h+1.4-k*.2,2,.95,.5,{edge:1,min:1.5});b.c(LT,.6).t(0).prism(ktOff(Q,.35),y+h-1.4,y+h-.5,{bot:1,cap:0});y+=h;k++}
  b.push(0,y,0);b.pushM(new T.Matrix4().makeScale(1,1,1.6));b.c('#5d6361',.45).t(8,1).lathe(0,0,0,[[7.6,0],[7.4,2.4],[6.4,5.6],[4.6,8.6],[2.6,10.8],[1.2,12]],28,{smooth:1});b.c(LT,.6).t(0);for(let i=0;i<12;i++){const t=i/12*TAU;b.push(0,0,0,t);b.bar([[0,.2,7.7],[0,2.5,7.5],[0,5.7,6.5],[0,8.7,4.7],[0,11.6,1.5]],.35,.3);b.pop()}b.pop();b.c('#7c7f79',.35).t(8,.8).lathe(0,11.6,0,[[1.5,0],[1.9,.5],[1,1.2],[.8,3],[1.9,3.8],[2.3,5],[1.9,6.2],[.6,7],[.28,8],[.2,14],[0,14.2]],16,{smooth:1});b.pop();
  xyWall(b,q,0,40);xyWall(b,PD,0,11);b.zone(LT_,0,210);b.done();D.done(700)}

// ── 臺北大巨蛋：起伏挑簷的金屬圓頂、忠孝東路玻璃店面、光復南路波浪玻璃商場
function xyDome(){const b=new KB(767,192,0),D=new KB(767,192,0),cx=10,cz=3,RX=61.5,RZ=50.5,E=2.35;b.c('#bab9b4',.8).t(29,7).slab(0,3.4,148,111.2,.18);b.c('#9b968c',.8).t(25,1.4).box(0,.18,56.6,146,.03,4.4);
  const se=(t,k=1,e=0)=>{const s=Math.sin(t),c=Math.cos(t);return[cx+Math.sign(s)*Math.pow(Math.abs(s),2/E)*(RX*k+e),cz+Math.sign(c)*Math.pow(Math.abs(c),2/E)*(RZ*k+e)]},N=112,ring=(k,e)=>Array.from({length:N},(_,i)=>se(i/N*TAU,k,e));
  // t：0 朝南、π/2 朝東。接縫高度：東側、西側壓低，南北向上掠起（照東北側俯視照片與忠孝東路街景）
  const seam=t=>25.5+5.2*Math.cos(2*t+.5)+2.2*Math.sin(t+.6);
  // 底層：玻璃店面、外斜柱、環廊
  const G0=ring(.90,0);xyG(b,'#7fa79d',5.4,2.2,.05).prism(G0,.18,11.5,{cap:0});b.c('#c8ccca',.5).t(8,1.4).prism(ring(.955,0),5.6,6.5,{bot:1});b.c('#a7aca9',.55).t(2,1.6);for(let i=0;i<48;i++){const a=se(i/48*TAU,.925),c=se(i/48*TAU,.985);b.tube([[a[0],.18,a[1]],[c[0],11.8,c[1]]],.62,8)}b.c('#ffe9c6').t(7,1.3).prism(ring(.95,0),11.1,11.2,{bot:1,cap:0});
  b.c('#3b3a37',.6).t(0);for(let i=-7;i<=7;i++){const p=se(i*.075,.905);b.push(p[0],0,p[1],Math.atan2(Math.sin(i*.075)*1.1,Math.cos(i*.075)));b.c('#4a453e',.6).t(0).box(0,3.6,.15,3.6,1.1,.3);b.c(i%3?'#e9c98c':'#f3f0e6').t(7,.7).box(0,3.85,.32,2.6,.5,.03);b.pop()}
  // 下層外殼：水平長條金屬板，向外鼓出後收到接縫
  const NB=8,band=[];for(let k=0;k<=NB;k++){const v=k/NB,r=[];for(let i=0;i<=N;i++){const t=i/N*TAU,y=lerp(11.4,seam(t),v),b_=1+.055*Math.sin(v*PI*.62+.12),p=se(t,b_*.985);r.push([p[0],y,p[1]])}band.push(r)}b.c('#c9c4b9',.44).t(8,1.9).grid(band);b.c('#8d9290',.5).t(0).prism(ring(.99,0).map(p=>p),11.2,11.5,{bot:1});
  // 東南與北側的水平開口帶
  const sh=(t,v,e)=>{const w=1+.055*Math.sin(v*PI*.62+.12),p=se(t,w*.985,e);return[p[0],lerp(11.4,seam(t),v),p[1]]};
  // 水平格柵縫：整圈細縫，東北側最密
  b.c('#6b7173',.55).t(0);for(const v of[.16,.32,.48,.64,.80,.92])for(let i=0;i<N;i++){const t_=i/N*TAU;if(v>.3&&v<.75&&t_>.1&&t_<1.34)continue;const A=sh(i/N*TAU,v,.05),B=sh((i+1)/N*TAU,v,.05);b.quad(A,B,[B[0],B[1]+.24,B[2]],[A[0],A[1]+.24,A[2]])}
  // 南面兩層露台：內凹玻璃、樓板邊、欄杆與貫穿的斜柱
  for(const[v,h]of[[.04,3.3],[.38,2.9],[.64,2.0]]){const a0=v<.2?-1.05:v<.5?-.14:.16,a1=1.34,n=v<.2?60:40,dq=q=>.25+1.45*Math.min(1,6*Math.min(q,1-q));for(let i=0;i<n;i++){const t0=lerp(a0,a1,i/n),t1=lerp(a0,a1,(i+1)/n),g=q=>h*Math.min(1,5*Math.min(q,1-q)),A=sh(t0,v,.22),B=sh(t1,v,.22),h0=g(i/n),h1=g((i+1)/n);xyG(b,'#4c5a5c',3.4,2.2,.02).quad(A,B,[B[0],B[1]+h1,B[2]],[A[0],A[1]+h0,A[2]]);
     const A2=sh(t0,v,dq(i/n)),B2=sh(t1,v,dq((i+1)/n));A2[1]=A[1];B2[1]=B[1];b.c('#dcdad2',.45).t(8,1.6);b.quad([A2[0],A2[1]-.7,A2[2]],[B2[0],B2[1]-.7,B2[2]],B2,A2);b.quad(A2,B2,B,A);b.quad([A[0],A[1]-.7,A[2]],[B[0],B[1]-.7,B[2]],[B2[0],B2[1]-.7,B2[2]],[A2[0],A2[1]-.7,A2[2]]);D.c('#7d9296',.2).t(1,2).quad([A2[0],A2[1],A2[2]],[B2[0],B2[1],B2[2]],[B2[0],B2[1]+1,B2[2]],[A2[0],A2[1]+1,A2[2]])}}
  for(const[a0,a1]of[[2.2,2.95]])for(const v of[.30,.62]){const L=[],n=26;for(let i=0;i<=n;i++){const t=lerp(a0,a1,i/n),y=lerp(11.4,seam(t),v),w=1+.055*Math.sin(v*PI*.62+.12),p=se(t,w*.985,.12);L.push([p[0],y,p[1]])}for(let i=0;i<n;i++){const A=L[i],B=L[i+1],h=2.1*Math.min(1,4*Math.min((i+.5)/n,1-(i+.5)/n));xyG(b,'#54696b',3,1.8,.02).quad(A,B,[B[0],B[1]+h,B[2]],[A[0],A[1]+h,A[2]]);xyM(b,'#e3e6e5',.35);b.quad([A[0],A[1]-.35,A[2]],[B[0],B[1]-.35,B[2]],[B[0],B[1],B[2]],A)}}
  // 上層屋頂：接縫處外挑成簷，往上收成淺圓頂
  const H=50,roof=[],NR=16;for(let k=0;k<=NR;k++){const a=k/NR*PI/2,r=[];for(let i=0;i<=N;i++){const t=i/N*TAU,y0=seam(t)+1.1,c=Math.pow(Math.cos(a),.92),p=se(t,(1+.055*Math.sin(PI*.62+.12))*.985*c,1.7*c);r.push([p[0],y0+(H-y0)*Math.pow(Math.sin(a),1.18),p[1]])}roof.push(r)}b.c('#99958c',.46).t(8,1.7).grid(roof);
  {const lip=roof[0],inn=band[NB];b.c('#d9d6cd',.42).t(8,2);for(let i=0;i<N;i++){const A=lip[i],B=lip[i+1],a=inn[i],c=inn[i+1],dn=p=>[p[0],p[1]-.8,p[2]];b.quad(dn(A),dn(B),B,A);b.quad(a,c,dn(B),dn(A))}}
  // 屋面接縫：平行拱線與中央透光區邊線
  const sy=(x,z)=>{const q=Math.pow(Math.pow(Math.abs(x-cx)/(RX*1.02),E)+Math.pow(Math.abs(z-cz)/(RZ*1.02),E),1/E);if(q>.985)return null;const t=Math.atan2((x-cx)/RX,(z-cz)/RZ),a=Math.acos(Math.min(1,Math.pow(q,1/.92))),y0=seam(t)+1.1;return y0+(H-y0)*Math.pow(Math.sin(a),1.18)};
  b.c('#85827a',.45).t(0);for(let i=-8;i<=8;i++){const L=[];for(let k=-30;k<=30;k++){const x=cx+i*6.6,z=cz+k*1.7,y=sy(x,z);if(y!=null)L.push([x,y+.04,z])}if(L.length>2)b.bar(L,.22,.2)}b.c('#cfd1cb',.45).t(0);{const L=[];for(let i=0;i<=60;i++){const t=i/60*TAU,x=cx-6+Math.sin(t)*34,z=cz+4+Math.cos(t)*28;L.push([x,(sy(x,z)??H)+.05,z])}b.bar(L,.45,.22)}
  // 字：南側偏西
  {const s='xy_dome',t=-.42,n=16;const q=(u)=>{const T_=lerp(t-.20,t+.20,u),v=.80,w=(1+.055*Math.sin(v*PI*.62+.12))*.985,p=se(T_,w,.45);return[p[0],lerp(11.4,seam(T_),v),p[1]]};for(let i=0;i<n;i++){const A=q(i/n),B=q((i+1)/n);ltQuad(b,s,[[A[0],A[1]-1.7,A[2]],[B[0],B[1]-1.7,B[2]],[B[0],B[1]+1.7,B[2]+.05],[A[0],A[1]+1.7,A[2]+.05]],[[i/n,0],[(i+1)/n,0],[(i+1)/n,1],[i/n,1]],1.1)}}
  // 商場：沿光復南路，南端圓角與波浪立面，白、淺綠、粉紅直條玻璃
  {const W=[[-73,-50],[-73,42]],wav=[];for(let i=0;i<=14;i++){const v=i/14;wav.push([-49+3.2*Math.sin(v*PI*2.2+.4),lerp(44,-50,v)])}const c=[];for(let i=0;i<=8;i++){const a=PI-i/8*PI;c.push([-61.5+Math.cos(a)*11.5,44+Math.sin(a)*9.5])}const P=xyP([[-73,-50],...c,...wav.slice(1)]);
   xyShop(b,ktOff(P,-1.4),.18,7,{gl:'#86a7a0'});xyG(b,'#a9bdb9',4.7,1.2,.1).prism(P,7.2,30,{bot:1});xyM(b,'#e4e8e6',.4);for(let y=7.2;y<31;y+=4.56)b.prism(ktOff(P,.4),y,y+.7,{bot:1});const T2=ktOff(P,-2);xyG(b,'#7ea0ab',4.5,1.3,.06).prism(T2,30.5,39);xyM(b,'#e4e8e6',.4).prism(ktOff(T2,.5),38.6,39.4,{bot:1});
   for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(l/1.45)),Nn=[-(q[1]-p[1])/l,(q[0]-p[0])/l];for(let k=0;k<n;k++)for(let f=0;f<5;f++){const h=hash2(i*17+k,f*5+3);if(h<.42)continue;const s=(k+.5)/n,x=lerp(p[0],q[0],s),z=lerp(p[1],q[1],s),y=7.95+f*4.56;D.c(h<.66?'#e9ecea':h<.84?'#b9d3cb':'#d49a93',.4).t(0);xyBeam(D,[x,y,z],[x,y+3.75,z],Nn,.62,.16)}}
   for(const[z,y]of[[-34,16.5],[-18,25.7],[-2,16.5],[14,25.7],[28,16.5]]){xyG(b,'#8fb0a8',4.4,1.4,.05).box(-73.6,y,z,2.4,4.2,5.4);b.c('#7fa79b',.4).t(8).box(-73.8,y-.3,z,2.9,.4,6,0,{bot:1})}
   ktFl(D,1);for(let i=0;i<15;i++)D.lathe(-70.2,30.4,-46+i*6,[[.7,0],[1,.6],[.8,1.4],[0,2]],7);for(let i=0;i<9;i++)D.lathe(-60,39.2,-42+i*9,[[.9,0],[1.3,.8],[1,1.7],[0,2.4]],7);b.c('#6f9246',.95).t(20).cap(ktOff(T2,-1.2),39.2);xyPlant(b,-61,-30,12,22,39,3.4);ltText(b,'xy_gc',-61.5,34.5,44+9.5-1.88,11,0,1.1);xyWall(b,P,0,38)}
  for(const[x,z]of[[62,-50],[66,48]])lmBed(b,x,z,12,6);
  xyWall(b,ngon(28,1).map(([x,z])=>se(Math.atan2(x,z),.99)),0,50);b.done();D.done(700);ltDone(1500)}
// 南山廣場在 OSM 裡另有一筆 62 層的重複量體，改成鄰棟相同的樓高
{const v0=lmView;lmView=function(){for(const b of M.bld)if(b[0]>=55){const c=b[6];if(Math.hypot(c[0]/10-1167.6,c[1]/10-613.5)<3)b[0]=17}v0()}}
