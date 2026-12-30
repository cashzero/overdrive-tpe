// ── 國道設施：ETC 門架、CMS、出口立牌、出口倒數牌、路肩開放告示、里程牌、警告與速限牌、CCTV
// 位置與內容在 hwy_data.js（官方座標＋街景逐段抄錄，由 tools/hwy_table.py 產生）；牌面排進 guide.js 的圖集，桁架與立柱共用 guide.js 的元件
// 特殊牌面寫成 "%名稱:參數:參數"，直接併入圖集；一般綠牌沿用 guide.js 的寫法
const HC={g:'#0b6b3e',w:'#f2f5f1',k:'#17181a',y:'#f3c316',f:'#d3e021',o:'#ee9414',r:'#b01c26',b:'#1650b0'};
const HB=(()=>{
  const box=(g,x,y,w,h,bg,bd,t=3,r=6)=>{g.fillStyle=bd;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();g.fillStyle=bg;g.beginPath();g.roundRect(x+t,y+t,w-2*t,h-2*t,Math.max(1,r-t));g.fill()};
  const tx=(g,A,s,x,y,z,max,col,w=700)=>{g.textBaseline='middle';g.fillStyle=col;A.fit(g,s,x,y,z,w,max)};
  const spr=(g,A,s,x,y,z,max,col)=>{g.textBaseline='middle';g.fillStyle=col;A.spread(g,s,x,y,z,700,max)};
  // 直排：{1} 梅花盾牌、[109] 方牌、^v<> 箭頭，其餘逐字
  const tok=s=>s.match(/\{[^}]+\}|\[[^\]]+\]|\d+|./gu)||[];
  const col=(g,A,s,x,y0,y1,z,c)=>{const T_=tok(s),h=(y1-y0)/T_.length,k=Math.min(z,h*.94);T_.forEach((t,i)=>{const y=y0+h*(i+.5);if(t[0]==='{')A.shield(g,['n',t.slice(1,-1)],x,y,k*1.12);else if(t[0]==='['&&t.length>1)A.shield(g,['c',t.slice(1,-1)],x,y,k*1.05);else if('^v<>↗↖'.includes(t))A.arrow(g,t,x,y,k*1.05,c);else tx(g,A,t,x,y,k,k*1.2,c)})};
  const flower=(n=60)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,r=.415+.085*Math.abs(Math.cos(2.5*(a-PI/2)));return[.5+Math.cos(a)*r,.5+Math.sin(a)*r]});
  const circle=(n=28)=>Array.from({length:n},(_,i)=>[.5+Math.cos(i/n*TAU)*.5,.5+Math.sin(i/n*TAU)*.5]);
  return{
    // 出口立牌：橘色出口編號＋出口 EXIT ↗
    exit:tab=>({w:1.9,h:tab?2.42:1.92,draw(g,A,W,H,M){let y=0;if(tab){y=.5*M;box(g,0,0,W,y+4,HC.o,HC.k,3,4);tx(g,A,tab,W/2,y*.53,.36*M,W*.9,HC.k)}box(g,0,y,W,H-y,HC.g,HC.w,4,8);spr(g,A,'出口',W/2,y+.42*M,.50*M,W*.8,HC.w);tx(g,A,'EXIT',W/2,y+.90*M,.36*M,W*.7,HC.w);A.arrow(g,'↗',W/2,y+1.44*M,.72*M)}}),
    // 出口倒數牌：300／200／100 m，斜紋一道代表 100 m
    cnt:d=>({w:.8,h:1.95,draw(g,A,W,H,M){box(g,0,0,W,H,HC.g,HC.w,3,5);tx(g,A,d,W/2,.24*M,.34*M,W*.86,HC.w);tx(g,A,'m',W/2,.52*M,.28*M,W*.6,HC.w);g.save();g.beginPath();g.rect(3,.7*M,W-6,H-.7*M-3);g.clip();g.fillStyle=HC.w;const n=+d/100;for(let i=0;i<n;i++){const y=H-.34*M-i*.40*M;g.beginPath();g.moveTo(0,y+.12*M);g.lineTo(W,y-.16*M);g.lineTo(W,y+.03*M);g.lineTo(0,y+.31*M);g.fill()}g.restore()}}),
    // 路肩通行起點／終點：紅底直排＋白色時段牌。參數：S 或 E、車種（可空）、時段牌（/ 分牌、, 分行）
    sho:(k,lim,pl='')=>{const P=pl?pl.split('/').map(p=>p.split(',')):[],ph=P.map(p=>p.length*.29+.12);return{w:.98,h:2.2+ph.reduce((a,b)=>a+b+.05,0),draw(g,A,W,H,M){const h=2.2*M;box(g,0,0,W,h,HC.r,HC.r,1,4);g.strokeStyle=HC.w;g.lineWidth=2.5;g.strokeRect(5,5,W-10,h-10);const s='路肩通行'+(k==='E'?'終點':'起點');if(lim){col(g,A,s,W*.71,.12*M,h-.12*M,.40*M,HC.w);col(g,A,lim,W*.29,.12*M,h-.12*M,.40*M,HC.w)}else col(g,A,s,W/2,.12*M,h-.12*M,.46*M,HC.w);let y=h;P.forEach((p,i)=>{g.fillStyle='#6d7274';g.fillRect(0,y,W,.05*M);y+=.05*M;const q=ph[i]*M;box(g,0,y,W,q,HC.w,HC.k,2,3);p.forEach((t,j)=>tx(g,A,t,W/2,y+q*(j+.54)/p.length,.27*M,W*.88,HC.k));y+=q})}}},
    // 里程牌：整公里大牌、百公尺小牌、門架上的里程
    km:n=>({w:.95,h:.52,draw(g,A,W,H,M){box(g,0,0,W,H,HC.g,HC.w,3,4);tx(g,A,n,W/2,H*.54,.36*M,W*.84,HC.w)}}),
    kms:n=>({w:.46,h:.24,draw(g,A,W,H,M){box(g,0,0,W,H,HC.g,HC.w,1.5,2);tx(g,A,n,W/2,H*.55,.19*M,W*.9,HC.w)}}),
    gk:n=>({w:1.55,h:.56,draw(g,A,W,H,M){box(g,0,0,W,H,HC.g,HC.w,3,4);tx(g,A,n,W/2,H*.54,.42*M,W*.88,HC.w)}}),
    // ETC 門架上的藍底牌：ETC／收費區＋里程
    ekm:(t,n)=>({w:1.5,h:1.18,draw(g,A,W,H,M){box(g,0,0,W,H,'#d9dcd8','#8b9092',2,2);g.fillStyle='#1f5fc0';g.fillRect(.08*M,.08*M,W-.16*M,.46*M);g.fillRect(.08*M,.62*M,W-.16*M,.48*M);tx(g,A,t,W/2,.32*M,.36*M,W*.8,HC.w);tx(g,A,n,W/2,.87*M,.40*M,W*.84,HC.w)}}),
    // 緊急電話標誌、白底附牌（一字一列）
    tel:()=>({w:.6,h:.78,draw(g,A,W,H,M){box(g,0,0,W,H,HC.b,HC.w,2,4);g.fillStyle=HC.w;g.fillRect(.11*M,.11*M,W-.22*M,.46*M);g.save();g.translate(W/2,.34*M);g.rotate(-.35);g.strokeStyle=HC.k;g.lineCap='round';g.lineWidth=.07*M;g.beginPath();g.arc(.07*M,0,.13*M,PI*.62,PI*1.38);g.stroke();g.lineWidth=.10*M;for(const y of[-.13,.13]){g.beginPath();g.moveTo(.02*M,y*M);g.lineTo(.07*M,y*M);g.stroke()}g.restore();tx(g,A,'SOS',W/2,.67*M,.13*M,W*.8,HC.w)}}),
    wh:s=>({w:.44,h:[...s].length*.29+.14,draw(g,A,W,H,M){box(g,0,0,W,H,HC.w,HC.k,2,3);col(g,A,s,W/2,.06*M,H-.06*M,.27*M,HC.k)}}),
    // 紅框警告三角牌
    tri:k=>({w:1.25,h:1.10,out:[[.03,0],[.97,0],[1,.04],[.52,1],[.48,1],[0,.04]],draw(g,A,W,H,M){g.fillStyle='#c02430';g.fillRect(0,0,W,H);const c=W/2,p=(x,y)=>[c+x*W,H*y];g.fillStyle=HC.w;g.beginPath();[[0,.21],[.36,.90],[-.36,.90]].forEach(([x,y],i)=>i?g.lineTo(...p(x,y)):g.moveTo(...p(x,y)));g.fill();g.fillStyle=g.strokeStyle=HC.k;const B=(x,y,w,h)=>g.fillRect(c+x*W-w*W/2,H*y,w*W,h*H);
      if(k==='merge'||k==='mergel'){const s=k==='merge'?1:-1;B(0,.46,.05,.40);g.beginPath();[[0,.34],[.07,.49],[-.07,.49]].forEach(([x,y],i)=>i?g.lineTo(...p(x,y)):g.moveTo(...p(x,y)));g.fill();g.lineWidth=.045*W;g.beginPath();g.moveTo(...p(.11*s,.86));g.lineTo(...p(.10*s,.76));g.lineTo(...p(0,.62));g.stroke()}
      else if(k==='cam'){B(0,.60,.28,.22);B(0,.55,.10,.06);g.fillStyle=HC.w;g.beginPath();g.arc(c,H*.71,.058*W,0,TAU);g.fill();g.fillStyle=HC.k;g.beginPath();g.arc(c,H*.71,.034*W,0,TAU);g.fill();g.lineWidth=.018*W;for(const a of[-.55,0,.55]){g.beginPath();g.moveTo(c+Math.sin(a)*.09*W,H*.55-Math.cos(a)*.03*H);g.lineTo(c+Math.sin(a)*.17*W,H*.55-Math.cos(a)*.13*H);g.stroke()}}
      else if(k==='tun'){g.beginPath();g.arc(c,H*.62,.155*W,PI,0);g.lineTo(c+.155*W,H*.84);g.lineTo(c-.155*W,H*.84);g.fill();g.fillStyle=HC.w;g.beginPath();g.arc(c,H*.73,.045*W,PI,0);g.lineTo(c+.045*W,H*.84);g.lineTo(c-.045*W,H*.84);g.fill()}
      else if(k==='sig'){B(0,.42,.15,.44);for(const[y,q]of[[.50,'#d8262c'],[.64,'#e8b21c'],[.78,'#1c9a5a']]){g.fillStyle=q;g.beginPath();g.arc(c,H*y,.052*W,0,TAU);g.fill()}}}}),
    spd:n=>({w:.92,h:.92,out:circle(),draw(g,A,W,H){g.fillStyle='#c4202c';g.fillRect(0,0,W,H);g.fillStyle=HC.w;g.beginPath();g.arc(W/2,H/2,W*.375,0,TAU);g.fill();tx(g,A,n,W/2,H*.53,W*.46,W*.64,HC.k,900)}}),
    min:n=>({w:.92,h:.92,out:circle(),draw(g,A,W,H){g.fillStyle=HC.w;g.fillRect(0,0,W,H);g.fillStyle=HC.b;g.beginPath();g.arc(W/2,H/2,W*.465,0,TAU);g.fill();tx(g,A,n,W/2,H*.53,W*.46,W*.68,HC.w,900)}}),
    // 路線編號盾牌與方位牌
    shl:n=>({w:1.0,h:1.0,out:flower(),draw(g,A,W,H){g.fillStyle=HC.g;g.fillRect(0,0,W,H);A.shield(g,['n',n],W/2,H/2,W*.86)}}),
    dirp:(z,e)=>({w:.78,h:.52,draw(g,A,W,H,M){box(g,0,0,W,H,HC.w,HC.k,2,3);tx(g,A,z,W/2,H*.36,.27*M,W*.8,HC.k);tx(g,A,e,W/2,H*.79,.15*M,W*.84,HC.k)}}),
    // 燈桿直牌：底色代碼、直排內容（| 分行，右行在前）、下方白色小牌
    vt:(c,s,sub)=>{const C=s.split('|'),n=Math.max(...C.map(t=>tok(t).length)),w=C.length>1?.92:.62,h=Math.max(1.2,n*.40+.2);return{w,h:h+(sub?.26:0),draw(g,A,W,H,M){const q=h*M,fg=c==='g'||c==='r'||c==='b'?HC.w:HC.k;box(g,0,0,W,q,HC[c],fg,2.5,4);C.forEach((t,i)=>col(g,A,t,W*(C.length-i-.5)/C.length*(C.length>1?.92:1)+(C.length>1?W*.04:0),.1*M,q-.1*M,.38*M,fg));if(sub){box(g,0,q,W,H-q,HC.w,HC.k,2,2);tx(g,A,sub,W/2,q+(H-q)*.54,.17*M,W*.92,HC.k)}}}},
    // 隧道名牌
    tun:(n,l)=>({w:2.7,h:.86,draw(g,A,W,H,M){box(g,0,0,W,H,HC.w,HC.k,3,3);tx(g,A,n,W/2,H*.36,.38*M,W*.92,HC.k);tx(g,A,l,W/2,H*.78,.24*M,W*.8,HC.k)}}),
    // 出口鼻端：黑底橘色反光片菱形標
    chk:()=>({w:.72,h:.72,out:[[.5,0],[1,.5],[.5,1],[0,.5]],draw(g,A,W,H){g.fillStyle='#17181a';g.fillRect(0,0,W,H);g.fillStyle='#f09a18';for(let i=0;i<3;i++)for(let j=0;j<3;j++){const u=(i-1)*.235,v=(j-1)*.235;g.beginPath();g.arc(W*(.5+(u-v)*.7071),H*(.5+(u+v)*.7071),W*.084,0,TAU);g.fill()}}}),
    // 車道管制燈（綠色向下箭頭）與可變速限
    lsg:()=>({w:.66,h:.66,draw(g,A,W,H){g.fillStyle='#0b0d0e';g.fillRect(0,0,W,H);A.arrow(g,'v',W/2,H/2,W*.74,'#35f08c')}}),
    led:n=>({w:.92,h:.92,out:circle(),draw(g,A,W,H){g.fillStyle='#0d0e0f';g.fillRect(0,0,W,H);g.strokeStyle='#ff3a22';g.lineWidth=W*.07;g.setLineDash([3,2]);g.beginPath();g.arc(W/2,H/2,W*.40,0,TAU);g.stroke();g.setLineDash([]);tx(g,A,n,W/2,H*.53,W*.44,W*.6,'#ffb326',900)}}),
    // 圖形預告牌：距離、盾牌或地名（由遠到近）
    diag:(d,far,near,tab)=>({w:3.1,h:2.7,tab,draw(g,A,W,H,M){box(g,0,0,W,H,HC.g,HC.w,4,9);const x=.42*M;g.fillStyle=HC.w;g.fillRect(x-.09*M,.42*M,.18*M,1.75*M);A.arrow(g,'^',x,.42*M,.62*M);[[far,.78],[near,1.56]].forEach(([t,y])=>{const m=t.match(/^(\{([^}]+)\}|\[([^\]]+)\])?(.*)$/);g.save();g.strokeStyle=HC.w;g.lineWidth=.13*M;g.beginPath();g.moveTo(x,(y+.42)*M);g.lineTo(x+.36*M,y*M);g.lineTo(x+.56*M,y*M);g.stroke();g.restore();const s=m[2]||m[3];if(s)A.shield(g,m[2]?['n',m[2]]:['c',m[3]],x+1.10*M,y*M,.50*M);A.arrow(g,'>',x+.70*M,y*M,.40*M);const x0=x+(s?1.45:1.0)*M,cx=(x0+W-.1*M)/2,mx=W-x0-.14*M;spr(g,A,m[4],cx,(y-.12)*M,.42*M,mx,HC.w);tx(g,A,ZHEN[m[4]]||'',cx,(y+.27)*M,.22*M,mx,HC.w,600)});tx(g,A,d,W*.34,H-.27*M,.38*M,W*.6,HC.w)}}),
  }})();
// 併入圖集：q.out 是非矩形牌面的外框（0–1，左下為原點）
SignAtlas.prototype.raw=function(src,M=PXM){const[n,...a]=src.slice(1).split(':'),p=HB[n](...a),t=p.tab||'',tw=t?Math.max(1.2,this.wid(t,34)/PXM+.3):0,q={src,M,p:{st:'%'},w:p.w,h:p.h,out:p.out,tab:t,tw,th:t?.52:0,avH:0,pw:Math.ceil(Math.max(p.w,tw)*M),ph:Math.ceil(p.h*M),pt:t?Math.ceil(.52*M):0,rd:p.draw};this.m.set(src,q);this.L.push(q);return q};

// 官方座標處的 CMS 訊息（即時訊息的句型；兩行、每行約 8 字）
const HMSG=[['保持安全車距','依速限行駛','#ffb326','#35f08c'],['開車不分心','平安回家','#35f08c','#ffb326'],['汐止系統','出口壅塞','#ff3a22','#ffb326'],['注意路況','小心駕駛','#ffb326','#ffb326'],['請開頭燈','保持車距','#ffb326','#35f08c'],['勿疲勞駕駛','勿酒後開車','#ff3a22','#ffb326'],['慢速車請勿','占用內側車道','#ffb326','#ffb326'],['木柵出口壅塞','請小心駕駛','#ff3a22','#ffb326'],['高架五股約19分','平面五股約25分','#35f08c','#ffb326'],['裝載貨物','嚴密覆蓋綑牢','#ffb326','#35f08c']];

// K：guide.js 交出的元件。HS 逐筆 [路名, x, z, 方位, 型式, 牌面…]
//   S／s 右側／左側單柱（多面由上往下疊）、D 右側雙柱大牌、G 跨越門架、R 右懸臂、C ETC 門架、V 門架 CMS、W 右側單柱 CMS、w 左側單柱 CMS、k 護欄上的百公尺牌、T 緊急電話箱、Y 測速照相桿
function buildHwy(K){const{AT,mk,up,gPts,miss,led}=K,ST=WD.hwy={n:{},pts:[],miss:[]};if(typeof HWS==='undefined')return;
  const ribOf=(road,X,Z,hd)=>{const hx=Math.sin(hd*PI/180),hz=-Math.cos(hd*PI/180);let B=null;for(const h of WD.rib)if((DECK2(h.t)||h.t==='R')&&!h.fill&&h.n===road){const c=ribNear(h,X,Z);if(!c||c.d>62)continue;const q=ribAt(h,c.s);if(q.tx*hx+q.tz*hz<.5)continue;if(!B||c.d<B.c.d)B={h,c}}return B};
  const tun=(h,s)=>{if(!h.tn)return false;let i=0;while(i<h.s.length-2&&h.s[i+1]<s)i++;return!!(h.tn[i]||h.tn[i+1])};
  const VIEW=(q,a,sd,x0,x1,y0,y1)=>{for(const[f,k]of[[7,1],[18,.8],[30,.6],[42,.4]])OCC.put(OCC.rect(q.x-q.tx*f,q.z-q.tz*f,a,lerp(x0,sd>0?x0-3:x0,1-k),lerp(x1,sd>0?x1-1.5:x1+3,1-k),-6,6),q.y+lerp(y0,2,1-k),q.y+lerp(y1,3.5,1-k),'v')};
  const D0=[0,5,-5,10,-10,16,-16,23,-23,31,-31,40,-40,52,-52],D1=[0,3,-3,6,-6,10,-10,15,-15,21,-21,28,-28,36,-36];
  const fr=(h,s,b)=>{const at=up(h,s);if(!at||at[1]>at[0].s.at(-1)-1||at[1]<.5)return null;const[r,u]=at;if(tun(r,u)||tun(r,Math.max(0,u-6)))return null;const q=ribAt(r,u),w=Math.max(ribW(r,u-3),ribW(r,u),ribW(r,u+3)),a=Math.atan2(-q.tx,-q.tz),R=[Math.cos(a),-Math.sin(a)];return{h:r,s:u,q,w,a,R,o:w+.22,pt:(u,v=0)=>[q.x+R[0]*u-q.tx*v,q.z+R[1]*u-q.tz*v]}};
  // 會被擋到的其他路面：同高度，或在下方但淨空不到 4.5 m（立柱與小牌從護欄頂 y＋0.93 起算）
  const RB_=(x,z,y,up,h)=>{const g=GND.rib(x,z,y,up,h);return g&&g.y>y-3.6?g:null},rbSpan=(F,u0,u1,v=0)=>{for(let u=u0,n=Math.max(1,Math.ceil((u1-u0)/.5)),i=0;i<=n;i++){const p=F.pt(lerp(u0,u1,i/n),v);if(RB_(p[0],p[1],F.q.y,.6,F.h)||RB_(p[0],p[1],F.q.y,2.2,F.h))return true}return false};
  let why='';const no=t=>{why=t;return false};
  const colOK=(F,u,y0,hi,r=.3)=>{const c=F.pt(u);if([-.7,0,.7].some(v=>{const p=F.pt(u,v);return RB_(p[0],p[1],F.q.y,.6,F.h)}))return no('柱在別條路上');if(F.q.y<4.6&&onLane(c[0],c[1],.5))return no('柱在平面車道');const o=OCC.hit(OCC.circ(c[0],c[1],r),y0,hi,'blpas',.01);return o?no('柱撞 '+o.k):true};
  const spanOK=(F,x0,x1,z0,z1,lo,hi)=>{const p=[];for(let u=x0;u<=x1+.01;u+=(x1-x0)/8||1)p.push(F.pt(u));if(GND.deckIn(p,F.q.y+.45,F.q.y+hi+.25,null))return no('上方有橋面');const o=OCC.hit(OCC.rect(F.q.x,F.q.z,F.a,x0,x1,z0,z1),F.q.y+lo,F.q.y+hi,'blpas',.02);return o?no('牌面撞 '+o.k):true};
  const wallH=(F,sd)=>{const c=xsAt(F.h,F.s,sd);return c>='0'&&c<='9'?NWH[+c]:0};
  const done=(F,ty,b)=>{ST.n[ty]=(ST.n[ty]||0)+1;ST.pts.push([+F.q.x.toFixed(1),+F.q.z.toFixed(1),+F.q.y.toFixed(1),Math.round(((Math.atan2(F.q.tx,-F.q.tz)*180/PI)+360)%360),ty,b||''])};
  // 單柱小牌
  const single=(F,sd,Q)=>{const y=F.q.y,wh_=wallH(F,sd),b0=Math.max(2.25,wh_?1.05+wh_:0),W=Math.max(...Q.map(q=>q.w)),H=Q.reduce((t,q)=>t+q.h+.07,0),x0=sd>0?F.o-.10:-F.o+.10-W,x1=x0+W,hi=b0+H+.1;
    if(!spanOK(F,x0,x1,-.25,.3,b0-.1,hi)||!colOK(F,sd*F.o,y+1,y+hi,.16))return false;
    if([x0,x1,(x0+x1)/2].some(u=>Math.abs(u)>F.w+.1&&(()=>{const c=F.pt(u);return GND.rib(c[0],c[1],y+b0-4.6,H+4.6,F.h)?.y>y+b0-4.6})()))return false;
    const m=mk(F.q.x,y,F.q.z,F.a),u=sd*F.o;m.box(u-.13,u+.13,.93,.98,-.13,.13);m.tube([u,.95,0],[u,b0+H,0],.057,.05,0,10);let t=b0+H-.02;for(const q of Q){t-=q.h;m.board(q,q.out?u-q.w/2+(sd>0?Math.max(0,q.w/2-.10):-Math.max(0,q.w/2-.10)):sd>0?x0:x1-q.w,t,.09);t-=.07}
    OCC.put(OCC.rect(F.q.x,F.q.z,F.a,x0,x1,-.2,.25),y+b0-.1,y+hi,'a');const c=F.pt(u);OCC.put(OCC.circ(c[0],c[1],.14),y+.95,y+hi,'a');VIEW(F.q,F.a,sd,x0,x1,b0,hi);return true};
  // 百公尺里程小牌：矮柱固定在護欄頂；有隔音牆的一側改貼在牆面上
  const plate=(F,Q)=>{const q=Q[0],c0=F.o+.16,wh_=wallH(F,1),b=wh_?1.5:1.12,y=F.q.y,zone=OCC.rect(F.q.x,F.q.z,F.a,c0-q.w/2,c0+q.w/2,-.08,.1);if(wh_||rbSpan(F,c0-q.w/2-.35,c0+q.w/2+.35))return false;if(OCC.hit(zone,y+b,y+b+q.h,'blpas',.01))return false;const m=mk(F.q.x,y,F.q.z,F.a);m.box(c0-.02,c0+.02,.94,b+q.h*.8,-.02,.02);m.board(q,c0-q.w/2,b,.07);OCC.put(zone,y+.95,y+b+q.h,'a');return true};
  // 緊急電話箱：橘紅色斜頂箱體、灰色基座，兩面藍底電話牌（aU.z＝5 為橘紅烤漆）
  const phone=F=>{const c=F.pt(F.o+.55),y=F.q.y,gy=GND.terr(...c),z=OCC.rect(c[0],c[1],F.a,-.45,.45,-.4,.4);if(wallH(F,1)||rbSpan(F,F.o,F.o+1.05)||OCC.hit(z,y+.5,y+2.3,'blpas',.01)||y<4.6&&onLane(c[0],c[1],.5))return false;const m=mk(F.q.x,y,F.q.z,F.a),u=F.o+.55,g0=gy-y>-2.2&&gy<y+.6?gy-y-.2:null;
    if(g0!==null)m.box(u-.24,u+.24,g0,1.05,-.2,.2);else{m.box(F.o-.05,u+.42,.93,1.05,-.36,.36);m.tube([F.o,.35,0],[u+.3,.95,0],.05,.05,0,8)}
    m.box(u-.38,u+.38,1.05,1.98,-.33,.30,5);m.box(u-.44,u+.44,1.98,2.05,-.40,.40,5);m.box(u-.27,u+.27,1.60,1.86,.30,.312,3);m.board(AT.get('%tel'),u-.3,1.08,.36,.62);OCC.put(z,y+.95,y+2.1,'a');return true};
  // 固定式測速照相：黃色圓桿、灰色機箱與鏡頭窗
  const spdcam=F=>{const u=F.o+.45,c=F.pt(u),y=F.q.y,gy=GND.terr(...c);if(gy<y-1.6||RB_(c[0],c[1],y,.6,F.h)||OCC.hit(OCC.circ(c[0],c[1],.35),gy+.05,y+3,'blpas',.01))return false;const m=mk(F.q.x,y,F.q.z,F.a);m.tube([u,gy-y-.2,0],[u,2.05,0],.13,.13,4,14);m.box(u-.16,u+.16,1.35,1.75,.02,.18,4);m.box(u-.42,u+.42,2.05,2.72,-.30,.30);m.box(u-.46,u+.46,2.72,2.77,-.34,.36);m.box(u-.10,u+.10,2.32,2.54,.30,.31,3);OCC.put(OCC.circ(c[0],c[1],.42),gy,y+2.8,'a');return true};
  // 雙柱大牌：第一柱在護欄上，第二柱落地；橋面高時改由懸臂托架承重
  const twin=(F,Q)=>{const p=Q[0],y=F.q.y,wh_=wallH(F,1),b0=Math.max(1.75,wh_?1.05+wh_:0),W=p.w,H=p.h+p.th,x0=F.o-.10,x1=x0+W,hi=b0+H+.1;if(!spanOK(F,x0-.05,x1+.1,-.3,.35,b0-.1,hi)||!colOK(F,F.o,y+1,y+hi,.18))return false;
    if([0,.25,.5,.75,1].some(k=>{const c=F.pt(lerp(F.w+.15,x1,k));return[-1,0,1].some(v=>GND.rib(c[0]+F.q.tx*v,c[1]+F.q.tz*v,y+b0-4.6,H+4.6,F.h)?.y>y+b0-4.6)}))return false;
    const m=mk(F.q.x,y,F.q.z,F.a),u=F.o,u2=x1-W*.2,c=F.pt(u2),gy=GND.terr(c[0],c[1])-y,land=gy>-7&&gy<.9&&!GND.rib(c[0],c[1],y,1.5,F.h)&&!onLane(c[0],c[1],.5)&&!OCC.hit(OCC.circ(c[0],c[1],.2),y+gy+.05,y+hi,'blpas',.01);
    m.box(u-.17,u+.17,.93,1.0,-.17,.17);m.tube([u,.95,0],[u,b0+H-.15,0],.085,.085,0,12);
    if(land){m.tube([u2,gy-.3,0],[u2,b0+H-.15,0],.085,.085,0,12);OCC.put(OCC.circ(c[0],c[1],.18),y+gy,y+hi,'a')}
    else{m.tube([u2,b0+.1,0],[u2,b0+H-.15,0],.07,.07,0,10);m.tube([u,b0+.16,0],[u2,b0+.16,0],.06,.06,0,10);m.tube([u,b0+H*.7,0],[u2,b0+H*.7,0],.06,.06,0,10);m.tube([u,1.12,0],[u2,b0+.12,0],.05,.05,0,10)}
    m.board(p,x0,b0,.13);OCC.put(OCC.rect(F.q.x,F.q.z,F.a,x0,x1,-.25,.3),y+b0-.1,y+hi,'a');const d=F.pt(u);OCC.put(OCC.circ(d[0],d[1],.2),y+.95,y+hi,'a');VIEW(F.q,F.a,1,x0,x1,b0,hi);return true};
  // 梯形格構柱：前後兩支方管，中間橫桿與斜桿
  const tower=(m,u,y0,y1,za,zb,r=.12)=>{m.box(u-.19,u+.19,y0-.04,y0+.05,za-.3,zb+.3);for(const z of[za,zb])m.box(u-r,u+r,y0,y1,z-r,z+r);let k=0;for(let y=y0+.5;y<y1-.55;y+=.95,k++){m.tube([u,y,za],[u,y,zb],.035,.035,0,6);m.tube([u,y,k%2?za:zb],[u,y+.95>y1-.2?y1-.1:y+.95,k%2?zb:za],.03,.03,0,6)}};
  // ETC 門架的牌：另掛綠牌時不再放藍底牌（街景）
  const EG=[],plates=(m,x0,x1,B,km,z=0,low=0)=>{const L=x1-x0;if(B.length){const tw=B.reduce((t,p)=>t+p.w,0)+.3*(B.length-1),sc=Math.min(1,(L-1)/tw);let u=x0+(L-tw*sc)*(B.length>1?.8:.5);for(const p of B){m.board(p,u,6.05,z+.42,sc);u+=(p.w+.3)*sc}}else[['ETC',.30],['收費區',.70]].forEach(([t,k])=>m.board(AT.get('%ekm:'+t+':'+km),x0+L*k-.75,low?5.72:7.05,z+.30))};
  // ETC 門架：兩道桁架夾檢修走道，車道上方掛辨識相機與感應天線；雙向共用時一座跨兩向、中央立柱
  const etc=(F,code,low)=>{const y=F.q.y,B=code.slice(2).map(t=>AT.get(t));
    // 對向已立的共構門架：只在自己這側補牌
    if(code[1]){const E=EG.find(e=>e.km===code[0]&&!e.used&&Math.hypot(e.F.q.x-F.q.x,e.F.q.z-F.q.z)<60);if(E){E.used=1;plates(mk(E.F.q.x,E.F.q.y,E.F.q.z,E.F.a+PI),-E.mid,-E.xl,B,code[0],1.75,E.low);return true}}let xl=-F.o,mid=null,other=null;
    if(code[1]){for(const h of WD.rib){if(h===F.h||!DECK2(h.t)||h.n!==F.h.n||h.fill)continue;const c=ribNear(h,F.q.x,F.q.z);if(!c||c.d>45||c.end)continue;const q=ribAt(h,c.s);if(q.tx*F.q.tx+q.tz*F.q.tz>-.9||Math.abs(q.y-y)>.7)continue;const la=(q.x-F.q.x)*F.R[0]+(q.z-F.q.z)*F.R[1],w=ribW(h,c.s),gap=-la-w-F.w;if(la>0||gap<.1||gap>5)continue;mid=-F.o-Math.max(0,gap/2-.22);xl=la-w-.22;other=h;break}}
    const xr=F.o,lo=5.0,hi=low?6.95:Math.max(8.2,...B.map(p=>6.05+p.h+p.th+.1)),za=-1.75,zb=0;if(!spanOK(F,xl-.3,xr+.3,za-.4,.5,lo,hi))return false;const cs=[xl,xr].concat(mid===null?[]:[mid]);
    for(const u of cs){for(const v of[za,zb]){const c=F.pt(u,v);if(u!==mid&&RB_(c[0],c[1],y,.6,u===xl&&other?other:F.h))return no('柱在別條路上');if(y<4.6&&u!==mid&&onLane(c[0],c[1],.4))return no('柱在平面車道');const o=OCC.hit(OCC.circ(c[0],c[1],.3),y+1,y+hi,'blpas',.01);if(o)return no('柱撞 '+o.k)}}
    const m=mk(F.q.x,y,F.q.z,F.a),yt=5.65,yu=6.75;for(const u of cs)tower(m,u,.95,yu+.1,za,zb,.13);
    for(const z of[za,zb]){m.box(xl,xr,yt-.07,yt+.07,z-.07,z+.07);m.box(xl,xr,yu-.07,yu+.07,z-.07,z+.07);const n=Math.round((xr-xl)/1.5),h=(xr-xl)/n;for(let i=0;i<n;i++){const u=xl+i*h;m.tube([u,i%2?yu:yt,z],[u+h,i%2?yt:yu,z],.034,.034,0,6);m.tube([u,yt,z],[u,yu,z],.026,.026,0,6)}
      if(!low){for(let i=0;i<=n;i+=2)m.tube([xl+i*h,yu,z],[xl+i*h,yu+1.05,z],.022,.022,0,6);for(const d of[.55,1.05])m.tube([xl,yu+d,z],[xr,yu+d,z],.022,.022,0,6)}}
    for(let u=xl;u<=xr+.01;u+=(xr-xl)/Math.round((xr-xl)/3))for(const v of[yt,yu])m.tube([u,v,za],[u,v,zb],.035,.035,0,6);m.box(xl+.1,xr-.1,yt+.06,yt+.10,za+.2,zb-.2,3); // 走道格柵
    const lanes=(x0,x1)=>{const n=Math.max(2,Math.round((x1-x0-1)/3.6)),d=(x1-x0)/n;for(let i=0;i<n;i++){const u=x0+d*(i+.5);
      m.box(u-.42,u+.42,low?yt+.2:yu+.12,low?yt+.88:yu+.80,zb+.10,zb+.24,2);m.box(u-.05,u+.05,yu-.05,yu+.2,zb+.02,zb+.12);        // 感應天線板
      for(const s of[-1,1]){m.box(u+s*.95-.13,u+s*.95+.13,yt-.36,yt-.10,zb-.05,zb+.42,2);m.box(u+s*.95-.09,u+s*.95+.09,yt-.32,yt-.14,zb+.42,zb+.44,3);m.box(u+s*.95-.04,u+s*.95+.04,yt-.12,yt,zb-.04,zb+.10)} // 前後車牌辨識相機
      m.box(u-.13,u+.13,yt-.36,yt-.10,za-.42,za+.05,2);m.box(u-.09,u+.09,yt-.32,yt-.14,za-.44,za-.42,3);
      if(i%2===0&&!low){m.tube([u+1.1,yu,za],[u+1.1,yu+1.55,za],.03,.03,0,6);m.box(u+.95,u+1.25,yu+1.5,yu+1.66,za-.12,za+.16,2)}}};
    lanes(mid===null?xl:mid,xr);if(mid!==null)lanes(xl,mid);plates(m,mid===null?xl:mid,xr,B,code[0],0,low);if(mid!==null)EG.push({F,xl,mid,km:code[0],used:0,low});
    {const u=xr+.55,c=F.pt(u,za);/* 柱旁控制箱 */if(!RB_(c[0],c[1],y,.6,F.h))m.box(xr+.16,xr+.62,1.2,2.2,za+.3,za+.9,2)}
    OCC.put(OCC.rect(F.q.x,F.q.z,F.a,xl-.3,xr+.3,za-.4,.5),y+lo,y+hi,'a');for(const u of cs)for(const v of[za,zb]){const c=F.pt(u,v);OCC.put(OCC.circ(c[0],c[1],.28),y+.95,y+hi,'a')}gPts.push([F.q.x,F.q.z]);return true};
  // CMS：門架式（檢修走道＋上方看板）與單柱懸臂式
  const cms=(F,ty,mi,km)=>{const y=F.q.y,G_=ty==='V',sd=ty==='w'?-1:1,bw=G_?5.0:3.9,bh=G_?1.75:1.55,yb=G_?7.25:5.55,x0=G_?-F.o:sd>0?F.o-bw-.35:-F.o,x1=G_?F.o:sd>0?F.o:-F.o+bw+.35,lo=5.0,hi=yb+bh+.5,cs=G_?[-F.o,F.o]:[sd*F.o];if(!spanOK(F,x0-.3,x1+.3,-1.1,.6,lo,hi))return false;if(cs.some(u=>!colOK(F,u,y+1,y+hi,.3)))return false;const m=mk(F.q.x,y,F.q.z,F.a);
    if(G_){for(const u of cs)tower(m,u,.95,6.85,-.95,0,.11);m.truss(-F.o,F.o,5.75,6.75,-.95,0);m.box(-F.o,F.o,6.80,6.86,-.85,-.05,3);for(const z of[-.95,0])for(const d of[.5,1.0])for(const[a,b]of[[-F.o,-bw/2-.1],[bw/2+.1,F.o]])if(b-a>.5)m.tube([a,6.8+d,z],[b,6.8+d,z],.02,.02,0,6);for(const u of[-F.o,-bw/2-.1,bw/2+.1,F.o])for(const z of[-.95,0])m.tube([u,6.8,z],[u,7.8,z],.022,.022,0,6);led(F,-bw/2,yb,bw,bh,.05,mi);if(km)m.board(AT.get('%gk:'+km),-F.o+.5,5.95,.1)}
    else{const u=cs[0],b=sd>0?F.o-bw-.35:-F.o+.35;m.box(u-.2,u+.2,.93,1.02,-.28,.28);m.tube([u,.95,0],[u,yb+bh+.1,0],.19,.16,0,14);for(const v of[yb+.3,yb+bh-.3])m.tube([u,v,0],[sd>0?b+.2:b+bw-.2,v,0],.075,.075,0,10);m.box(b,b+bw,yb-.12,yb-.06,.05,.75,3);for(const d of[b,b+bw/2,b+bw])m.tube([d,yb-.1,.72],[d,yb+.55,.72],.018,.018,0,6);led(F,b,yb,bw,bh,.18,mi);m.box(u-.22,u+.22,1.5,2.4,-.42,-.18,2)}
    OCC.put(OCC.rect(F.q.x,F.q.z,F.a,x0-.3,x1+.3,-1.1,.6),y+lo,y+hi,'a');for(const u of cs){const c=F.pt(u);OCC.put(OCC.circ(c[0],c[1],.3),y+.95,y+hi,'a')}gPts.push([F.q.x,F.q.z]);return true};
  // 門架與右懸臂的綠牌、車道管制燈
  const over=(F,ty,Q)=>{const y=F.q.y,sum=Q.reduce((t,p)=>t+p.w,0)+(Q.length-1)*.35,hm=Math.max(...Q.map(p=>p.h+p.th)),small=Q.every(p=>p.p.st==='%'),yb=small?5.85:5.35,o=F.o,x0=ty==='G'?-o:Math.max(-o,o-sum-.8),sc=Math.min(1,(ty==='G'?2*o+1.2:2*o-1)/sum),hi=yb+hm*sc+.3,cs=ty==='G'?[-o,o]:[o];if(!spanOK(F,x0-.3,o+.4,-.75,.3,4.9,hi)||cs.some(u=>!colOK(F,u,y+1,y+hi)))return false;const m=mk(F.q.x,y,F.q.z,F.a),yt=5.75,yu=Math.max(yt+.75,Math.min(7.6,yb+hm*sc*.62));
    for(const u of cs){m.box(u-.2,u+.2,.93,1.0,-.62,.12);for(const v of ty==='G'?[-.5,0]:[-.25])m.tube([u,.96,v],[u,yu+.12,v],ty==='G'?.10:.17,ty==='G'?.10:.13,0,12);if(ty==='G')for(let t=1.3;t<yu-1;t+=1.35)m.tube([u,t,-.5],[u,t+1.1,0],.035,.035,0,6)}m.truss(x0,o,yt,yu,-.5,0);
    let u=ty==='G'?0:o-.3-sum*sc;if(ty==='G'&&Q.length===1&&!small){m.board(Q[0],clamp(o*.12-sum*sc/2,-o+.4,o-sum*sc),yb,.16,sc)}else if(ty==='G'){const tot=Q.reduce((t,p)=>t+p.w*sc,0),gap=(2*o-tot)/(Q.length+(small?0:-.2)),g=small?gap:Math.min(gap,1.1);u=small?-o+g/2:o+.4-tot-g*(Q.length-1);for(const p of Q){m.board(p,u,yb,.16,sc);u+=p.w*sc+g}}else for(const p of Q){m.board(p,u,yb,.16,sc);u+=(p.w+.35)*sc}
    OCC.put(OCC.rect(F.q.x,F.q.z,F.a,x0-.3,o+.4,-.75,.3),y+4.9,y+hi,'a');for(const v of cs){const c=F.pt(v);OCC.put(OCC.circ(c[0],c[1],.25),y+.95,y+hi,'a')}gPts.push([F.q.x,F.q.z]);return true};
  const go=(road,X,Z,hd,ty,...ps)=>{if('SsD'.includes(ty)&&gPts.some(p=>p[2]===ps[0]&&Math.hypot(p[0]-X,p[1]-Z)<60))return;const B=ribOf(road,X,Z,hd);if(!B){ST.miss.push([road,X,Z,ty,'找不到主線']);return}const small='SskTY'.includes(ty),Q='SsDGRk'.includes(ty)?ps.map(t=>AT.get(t)):null;
    for(const low of ty==='C'?[0,1]:[0])for(const d of small?D1:D0){if(ty==='C'&&!low&&Math.abs(d)>31)continue;const F=fr(B.h,B.c.s-d);if(!F){why='隧道內或超出路段';continue}if('GRVC'.includes(ty)&&gPts.some(p=>Math.hypot(p[0]-F.q.x,p[1]-F.q.z)<(ty==='C'?9:22))){why='離其他門架太近';continue}
      if(ty==='S'||ty==='s'?single(F,ty==='S'?1:-1,Q):ty==='D'?twin(F,Q):ty==='k'?plate(F,Q):ty==='T'?phone(F):ty==='Y'?spdcam(F):ty==='C'?etc(F,ps,low):'VWw'.includes(ty)?cms(F,ty,ps[0],ps[1]):over(F,ty,Q)){done(F,ty,ps.join(' '));return true}}
    if(ty==='D'&&Q[0].w<5)return go(road,X,Z,hd,'R',...ps);ST.miss.push([road,X,Z,ty,ps[0],why])};
  // 大型門架先放，再放綠牌、告示與小牌，位置衝突時由小牌讓位
  const ORD='CVwWGRDTSsYk';for(const e of [...HWS].sort((a,b)=>ORD.indexOf(a[4])-ORD.indexOf(b[4])))go(...e);
  // 出口鼻端：護欄端牆上的立牌與黑橘菱形標；水桶與防撞桿在 road.js
  for(const f of WD.fill||[]){if(f[1]||!f[5])continue;const{x,y,z,tx,tz,ri,mi}=f[5],r=WD.rib.find(r=>r.ri===mi);if(!r)continue;const a=Math.atan2(-tx,-tz),m=mk(x,y,z,a),g=f[4],E=HWX.find(e=>Math.hypot(e[0]-x,e[1]-z)<70&&e[2]===r.n),he=f[5].he;
    if(E&&g>1.2){const q=AT.get('%exit:'+E[3]),b=2.15,RR=[r,WD.rib.find(h=>h.ri===ri)].filter(Boolean),bad=(u,v=0)=>{const X=x+Math.cos(a)*u,Z=z-Math.sin(a)*u;return RR.some(h=>{const c=ribNear(h,X,Z);return c&&!c.end&&c.d<ribW(h,c.s)-.02})},[sc,du]=(()=>{for(let k=Math.min(1,(g+.2)/q.w);k>.6;k-=.05)for(const d of[0,.12,-.12,.24,-.24,.36,-.36])if([-.5,-.25,0,.25,.5].every(t=>!bad(d+t*q.w*k)))return[k,d];return[.6,0]})(),W=q.w*sc,H=q.h*sc,zone=OCC.rect(x,z,a,du-W/2,du+W/2,-.4,.05),P=[-1,0,1].map(u=>[x+Math.cos(a)*(du+u*W/2),z-Math.sin(a)*(du+u*W/2)]);if(!GND.deckIn(P,y+1.6,y+5,null)&&!OCC.hit(zone,y+b,y+b+H,'blpas',.02)){for(const u of[-.55*sc,.55*sc])m.tube([du+u,he-.02,-.2],[du+u,b+H-.2,-.2],.07,.07,0,12);m.board(q,du-W/2,b,-.06,sc);OCC.put(zone,y+he,y+b+H,'a');ST.n.X=(ST.n.X||0)+1;ST.pts.push([+x.toFixed(1),+z.toFixed(1),+y.toFixed(1),Math.round(((Math.atan2(tx,-tz)*180/PI)+360)%360),'X',E[3]])}else ST.miss.push([r.n,x,z,'X',E[3]])}
    if(DECK2(r.t)&&g>.55){m.tube([0,he-.05,-.12],[0,he+.42,-.12],.03,.03,0,8);m.board(AT.get('%chk'),-.36,he+.22,-.05)}}
  if(ST.miss.some(m=>m[3]!=='k'))console.warn('國道設施未放置',JSON.stringify(ST.miss.filter(m=>m[3]!=='k')))}
