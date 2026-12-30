// ── 指示標誌：牌面內容與版面依街景抄錄（資料在 signs_data.js），出口編號與目的地對過 OSM
// 牌面字串："編號 名稱@列/列/列"，列內以 | 分欄。欄的寫法：
//   ^ v < > ↗ ↖   箭頭          x            出口 EXIT
//   {1}文字       國道梅花盾牌   <5>文字      省道盾牌      [106]文字  市縣道方牌
//   2km / 500m    出口距離       文字~1.6     右側標公里數  文字>  文字^  <文字  箭頭與文字同列
// 開頭 ! 為市區快速道路（拼音各字大寫）、# 為直式牌、= 為跨越道路的路名牌
const ZHEN={烏來:'Wulai',土城:'Tucheng',高速公路:'FREEWAY',快速公路:'EXPWY',汐止:'Xizhi',南港:'Nangang',石碇:'Shiding',宜蘭:'Yilan',安坑:'Ankeng',新店:'Xindian',木柵:'Muzha',萬里:'Wanli',內湖:'Neihu',五堵:'Wudu',五股:'Wugu',基隆:'Keelung',基隆港:'Keelung Port',桃園:'Taoyuan',中和:'Zhonghe',右線:'RIGHT LANE','1公里或右線':'EXIT 1km / RIGHT LANE',永和:'Yonghe',深坑:'Shenkeng',台北:'Taipei',臺北:'Taipei',台北市區:'Downtown Taipei',士林:'Shilin',北投:'Beitou',淡水:'Tamsui',大直:'Dazhi',三重:'Sanchong',蘆洲:'Luzhou',板橋:'Banqiao',新莊:'Xinzhuang',松山:'Songshan',社子:'Shezi',萬華:'Wanhua',景美:'Jingmei',中央研究院:'Academia Sinica',南港經貿園區:'NanGang Business Park',內湖科技園區:'NeiHu Technology Park',新明路:'XinMing Rd.',洛陽停車場:'LuoYang Parking Lot',中和交流道:'ZhongHe I.C.',陽明山:'Yangmingshan',故宮:'Gugong',圓山:'Yuanshan',天母:'Tianmu',東湖:'Donghu',西湖:'Xihu',林口:'Linkou','三重(忠孝橋)':'SanChong (ZhongXiao Brdg)','三重(中興橋)':'SanChong (ZhongXing Brdg)','中和(華中橋)':'ZhongHe (HuaZhong Brdg)',水源快速道路:'ShuiYuan Expwy.',建國高架道路:'JianGuo Expwy.',金山南路:'JinShan S. Rd.',松山機場:'Songshan Airport',公館:'Gongguan',信義:'Xinyi',忠孝橋:'Zhongxiao Brdg',中興橋:'Zhongxing Brdg',華江橋:'Huajiang Brdg',華中橋:'Huazhong Brdg',中正橋:'Zhongzheng Brdg',永福橋:'Yongfu Brdg',福和橋:'Fuhe Brdg',樹林:'Shulin',市政中心:'Taipei City Hall',堤頂交流道:'TiDing Interchange','永和(中正橋)':'YongHe (ZhongZheng Brdg)','永和(永福橋)':'YongHe (YongFu Brdg)',北:'NORTH',南:'SOUTH',東:'EAST',西:'WEST'};
// 市區牌的拼音逐字大寫（DaZhi、FuXing）
const SYL=/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(iang|iong|uang|ang|eng|ing|ong|ian|iao|uai|uan|ai|ei|ao|ou|an|en|in|un|ia|ie|iu|ua|uo|ui|ue|er|a|o|e|i|u)/;
const cityEn=s=>s.replace(/[A-Za-z']+/g,w=>{if(w.length<4||/^(Rd|St|Blvd|Sec|FREEWAY|EXIT|Civic|Taipei|Park|Port|Business|Parking|Lot|Bridge|Brdg|Airport|Freeway|Roosevelt|Keelung|Expy|Viaduct|Elevated|Tunnel|Underpass|MacArthur|Academia|Sinica|Downtown|NORTH|SOUTH|EAST|WEST)$/.test(w)||/[a-z][A-Z]/.test(w))return w;let q=w.toLowerCase().replace(/'/g,''),o='';while(q){let m=null;const all=[];for(let n=Math.min(6,q.length);n>0;n--){const t=q.slice(0,n),r=t.match(SYL);if(r&&r[0].length===n){const rest=q.slice(n);if(!rest||/^[bpmfdtnlgkhjqxrzcsyw]/.test(rest)&&(()=>{let z=rest,g=0;while(z&&g++<6){const k=z.match(SYL);if(!k)return false;z=z.slice(k[0].length)}return true})()){m=t;break}}}if(!m)return w;o+=m[0].toUpperCase()+m.slice(1);q=q.slice(m.length)}return o});
const PXM=76;
class SignAtlas{constructor(){this.W=2048;this.m=new Map();this.L=[];this.t=mkC(8,8).getContext('2d')}
  font(g,z,w=700){g.font=`${w} ${z}px ${F_B}`}
  wid(s,z,w=700){this.font(this.t,z,w);return this.t.measureText(s).width}
  // 解析成 {tab,style,rows:[[cell…]…]}
  parse(src){let s=src,st='h';if('!#='.includes(s[0])){st=s[0];s=s.slice(1)}let tab='';const k=s.indexOf('@');if(k>=0){tab=s.slice(0,k);s=s.slice(k+1)}
    const rows=s.split('/').map(r=>r.split('|').map(c=>{const o={src:c};if(c==='x'||c==='y'){o.k='exit';o.nx=c==='y';return o}if(/^[\^v<>↗↖]$/.test(c)){o.k='arr';o.a=c;return o}let m=c.match(/^([\d.]+)(km|m)$/);if(m){o.k='dist';o.d=m[1];o.u=m[2];return o}
      o.k='txt';o.sh=[];while((m=c.match(/^(\{([^}]+)\}|<([^>]+)>|\[([^\]]+)\])/))){o.sh.push(m[2]?['n',m[2]]:m[3]?['p',m[3]]:['c',m[4]]);c=c.slice(m[0].length)}
      if(c[0]==='*'){o.blue=1;c=c.slice(1)}m=c.match(/^([<↖])/);if(m){o.l=m[1];c=c.slice(1)}m=c.match(/([>^↗])$/);if(m){o.r=m[1];c=c.slice(0,-1)}m=c.match(/~([\d.]+)$/);if(m){o.km=m[1];c=c.slice(0,m.index)}
      o.zh=c;let e=c.split('·').map(t=>ZHEN[t]||romOf(t)||(t.match(/^(.+)段$/)?romOf(t):'')).filter(Boolean).join(' · ');if(st!=='h'&&e)e=cityEn(e);o.en=e;if(!c)o.k='sh';return o}));return{st,tab,rows}}
  // 尺寸（公尺）
  size(p){const Z=.56,mw=c=>{if(c.k==='arr')return.9;if(c.k==='exit')return c.nx?2.6:1.5;if(c.k==='dist')return 2.3;const n=[...c.zh].length;let w=Math.max(n*Z*(n<3?1.35:1.04),this.wid(c.en,27*1)/PXM*1);w+=c.sh.length*.62;if(c.k==='sh')w=c.sh.length*.8;if(c.l||c.r)w+=.85;if(c.km)w+=.75;return w};
    const rh=r=>{const k=r[0].k;return Math.max(...r.map(c=>c.k==='arr'?.66:c.k==='exit'?.44:c.k==='dist'?.52:c.k==='sh'?.70:c.en?.98:.70))};
    if(p.st==='#'){const cols=p.rows,n=Math.max(...cols.map(r=>r.reduce((a,c)=>a+(c.k==='arr'?1.0:(c.sh?.length||0)*.66+[...c.zh].length*.5+(c.en?.36:.1)),0)));return{w:cols.length*.86+.16,h:n+.3,cw:cols.map(()=>.86)}}
    const nc=Math.max(...p.rows.map(r=>r.length)),cw=Array(nc).fill(0);for(const r of p.rows)if(r.length===nc)r.forEach((c,i)=>cw[i]=Math.max(cw[i],mw(c)+.34));let W=cw.reduce((a,b)=>a+b,0);const one=Math.max(0,...p.rows.filter(r=>r.length<nc).map(r=>r.reduce((a,c)=>a+mw(c)+.34,0)));if(one>W){cw.forEach((v,i)=>cw[i]=v*one/W);W=one}W=Math.max(W+.2,p.st==='='?3.2:1.9);const hs=p.rows.map(rh);return{w:W,h:hs.reduce((a,b)=>a+b,0)+.26,hs,cw,nc}}
  get(src,M=PXM){let q=this.m.get(src);if(q)return q;if(src[0]==='%')return this.raw(src,M);const p=this.parse(src),z=this.size(p);q={src,M,p,...z,tab:p.tab,tw:0,th:0};if(p.tab){q.tw=Math.max(1.2,this.wid(p.tab,34)/PXM+.3);q.th=.52}q.avH=(p.st==='='||p.st==='#')&&AVE[p.rows[0][0].zh]?(p.st==='#'?.34:.42):0;q.pw=Math.ceil(Math.max(q.w,q.tw)*M);q.ph=Math.ceil((q.h+q.avH)*M);q.pt=q.tab?Math.ceil(q.th*M):0;this.m.set(src,q);this.L.push(q);return q}
  // 排進圖集：先收集全部牌面，再依高度排架
  pack(){const S=[...this.L].sort((a,b)=>b.ph-a.ph);let x=2,y=2,h=0;for(const q of S){const t=q.ph+q.pt+(q.pt?4:0);if(x+q.pw+4>this.W){x=2;y+=h+4;h=0}q.x=x;q.y=y;x+=q.pw+4;h=Math.max(h,t)}this.H=Math.max(64,Math.ceil((y+h+4)/64)*64);this.cv=mkC(this.W,this.H);const g=this.cv.getContext('2d');g.fillStyle='#0a5a36';g.fillRect(0,0,this.W,this.H);for(const q of S)this.draw(g,q);return this.cv}
  uv(q,part){const X=q.x+1,W=this.W,H=this.H;if(part==='tab'){const y=q.y+q.ph+4;return[X/W,1-(y+q.pt-1)/H,(q.x+q.tw*q.M-1)/W,1-(y+1)/H]}return[X/W,1-(q.y+q.ph-1)/H,(q.x+q.w*q.M-1)/W,1-(q.y+1)/H]}
  arrow(g,a,x,y,s,col='#f2f5f1'){const R={'^':0,'v':PI,'<':-PI/2,'>':PI/2,'↗':PI*.30,'↖':-PI*.30}[a];g.save();g.translate(x,y);g.rotate(R);g.fillStyle=col;g.beginPath();[[0,-.5],[.36,-.10],[.36,.06],[.12,-.14],[.12,.5],[-.12,.5],[-.12,-.14],[-.36,.06],[-.36,-.10]].forEach(([u,v],i)=>i?g.lineTo(u*s,v*s):g.moveTo(u*s,v*s));g.closePath();g.fill();g.restore()}
  shield(g,[k,n],x,y,s){g.save();g.translate(x,y);if(k==='n'){g.fillStyle='#f4f6f3';g.beginPath();for(let i=0;i<5;i++){const a=-PI/2+i*TAU/5;g.moveTo(Math.cos(a)*s*.26+s*.25,Math.sin(a)*s*.26);g.arc(Math.cos(a)*s*.26,Math.sin(a)*s*.26,s*.25,0,TAU)}g.fill();g.fillStyle='#0b6b3e';g.beginPath();g.arc(0,0,s*.27,0,TAU);g.fill();g.fillStyle='#f4f6f3';g.beginPath();g.arc(0,0,s*.245,0,TAU);g.fill();g.fillStyle='#111'}
    else if(k==='p'){g.fillStyle='#f4f6f3';const q=(r)=>{g.beginPath();g.moveTo(-r,-r*.86);g.quadraticCurveTo(0,-r*1.12,r,-r*.86);g.quadraticCurveTo(r*1.05,r*.35,0,r*1.08);g.quadraticCurveTo(-r*1.05,r*.35,-r,-r*.86);g.fill()};q(s*.48);g.fillStyle='#123f9c';q(s*.43);g.fillStyle='#fff'}
    else{g.fillStyle='#f4f6f3';g.fillRect(-s*.55,-s*.38,s*1.1,s*.76);g.strokeStyle='#111';g.lineWidth=2;g.strokeRect(-s*.50,-s*.33,s,s*.66);g.fillStyle='#111'}
    const z=s*(n.length>2?.30:n.length>1?.34:.46);g.font=`900 ${z}px ${F_B}`;g.textAlign='center';g.textBaseline='middle';g.fillText(n,0,z*.06);g.restore()}
  spread(g,s,x,y,z,w,max){const c=[...s],n=c.length;this.font(g,z,w);g.textAlign='center';let gap=n===2?z*1.42:n===3?z*1.16:z*1.04;if((n-1)*gap+z>max)gap=(max-z)/Math.max(1,n-1);if(gap<z*.92){z*=Math.max(.6,gap/(z*.95));this.font(g,z,w)}c.forEach((t,i)=>g.fillText(t,x+(i-(n-1)/2)*gap,y));return(n-1)*gap+z}
  fit(g,s,x,y,z,w,max){while(this.wid(s,z,w)>max&&z>9)z-=1;this.font(g,z,w);g.textAlign='center';g.fillText(s,x,y)}
  draw(g,q){if(q.rd){g.save();g.beginPath();g.rect(q.x-2,q.y-2,q.pw+4,q.ph+4);g.clip();g.translate(q.x,q.y);q.rd(g,this,q.w*q.M,q.h*q.M,q.M);g.restore();this.tabDraw(g,q);return}const M=q.M,p=q.p,X=q.x,Y=q.y,W=q.w*M,H=q.h*M,white='#f2f5f1',green=p.st==='h'?'#0b6b3e':'#0c7446';g.save();g.fillStyle='#f0f3ee';g.fillRect(X-2,Y-2,q.pw+4,q.ph+4);g.fillStyle=green;const r=.09*M,b=.05*M;g.beginPath();g.roundRect(X+b,Y+b,W-2*b,H-2*b,r);g.fill();g.fillStyle=g.strokeStyle=white;g.textBaseline='middle';
    if(q.avH){const y=Y+H,av=p.st==='#'?AVE[p.rows[0][0].zh].replace(/^.*◀ | ▶.*$/g,''):AVE[p.rows[0][0].zh];g.fillStyle='#f0f3ee';g.fillRect(X,y,W,q.avH*M);g.fillStyle='#14171a';this.fit(g,av,X+W/2,y+q.avH*M*.52,.30*M,700,W*.94);g.fillStyle=white}
    if(p.st==='#'){let x=X+.08*M;for(const r of p.rows){const cw=.86*M;let y=Y+.16*M;for(const c of r){if(c.k==='arr'){this.arrow(g,c.a,x+cw/2,Y+H-.56*M,.72*M);continue}for(const t of c.sh){this.shield(g,t,x+cw/2,y+.33*M,.58*M);y+=.66*M}for(const t of[...c.zh]){this.font(g,.46*M,700);g.textAlign='center';g.fillText(t,x+cw/2,y+.25*M);y+=.5*M}if(c.en){this.fit(g,c.en,x+cw/2,y+.12*M,.21*M,600,cw*.94);y+=.36*M}else y+=.1*M}x+=cw}g.restore();this.tabDraw(g,q);return}
    let y=Y+.13*M;const nc=q.nc;p.rows.forEach((r,ri)=>{const h=q.hs[ri]*M;let x=X+.1*M;const wd=r.length===nc?q.cw:[q.w-.2];const sc=r.length===nc?(q.w-.2)/q.cw.reduce((a,b)=>a+b,0):1;r.forEach((c,ci)=>{const w=wd[ci]*sc*M,cx=x+w/2;
        if(ci&&!(c.zh==='南'||c.zh==='北')){g.fillRect(x-1.5,y,3,h)}
        if(c.k==='arr')this.arrow(g,c.a,cx,y+h*.5,h*.86);
        else if(c.k==='exit'){this.font(g,.30*M,700);g.textAlign='center';g.fillText(c.nx?'下次出口':'出口',cx-(c.nx?.62:.42)*M,y+h*.55);this.font(g,.23*M,700);g.fillText(c.nx?'NEXT EXIT':'EXIT',cx+(c.nx?.68:.42)*M,y+h*.56)}
        else if(c.k==='dist'){this.font(g,.30*M,700);g.textAlign='center';g.fillText('出口',cx-.72*M,y+h*.52);this.font(g,.46*M,700);g.fillText(c.d,cx,y+h*.52);this.font(g,.30*M,700);g.fillText(c.u==='km'?'公里':'公尺',cx+.74*M,y+h*.52)}
        else if(c.k==='sh'){c.sh.forEach((s,i)=>this.shield(g,s,cx+(i-(c.sh.length-1)/2)*.8*M,y+h*.5,.62*M))}
        else{let x0=x+.10*M,x1=x+w-.10*M;if(c.blue){g.fillStyle='#1650b0';g.fillRect(x+.03*M,y+.02*M,w-.06*M,h-.05*M);g.fillStyle=white}if(c.l){this.arrow(g,c.l,x0+.34*M,y+h*.5,.62*M);x0+=.76*M}if(c.r){this.arrow(g,c.r,x1-.34*M,y+h*.5,.62*M);x1-=.76*M}if(c.km){this.font(g,.19*M,600);g.textAlign='center';g.fillText('公里',x1-.26*M,y+h*.18);this.font(g,.26*M,700);g.fillText(c.km,x1-.30*M,y+h*.44);x1-=.66*M}
          c.sh.forEach(s=>{this.shield(g,s,x0+.27*M,y+h*(c.en?.38:.5),.52*M);x0+=.58*M});const m=(x0+x1)/2;if(c.en){this.spread(g,c.zh,m,y+h*.36,.54*M,700,x1-x0);this.fit(g,c.en,m,y+h*.80,.29*M,600,x1-x0)}else this.spread(g,c.zh,m,y+h*.53,.50*M,700,x1-x0)}
        x+=w});
      // 各方向之間的隔線
      const nx=p.rows[ri+1];if(nx&&r.some(c=>c.l||c.r)&&nx.some(c=>c.l||c.r))g.fillRect(X+.12*M,y+h-1.5,W-.24*M,3);y+=h});g.restore();this.tabDraw(g,q)}
  tabDraw(g,q){if(!q.tab)return;const M=q.M,X=q.x,Y=q.y+q.ph+4,w=q.tw*M,h=q.pt;g.save();g.fillStyle='#1b1a14';g.fillRect(X,Y,w,h);g.fillStyle='#ee9414';g.fillRect(X+3,Y+3,w-6,h-6);g.fillStyle='#17150f';g.textBaseline='middle';this.fit(g,q.tab,X+w/2,Y+h*.54,.40*M,700,w*.92);g.restore()}}

function buildGuide(){const AT=new SignAtlas(),JOB=[],tiles=new Map(),G=(x,z)=>{const k=(x+8192>>9)+','+(z+8192>>9);let q=tiles.get(k);if(!q)tiles.set(k,q=new GB({position:3,normal:3,aU:4}));return q};
  const mk=(x,y,z,a)=>{const c=Math.cos(a),s=Math.sin(a),b=G(x,z),P=(u,v,w)=>[x+u*c+w*s,y+v,z-u*s+w*c],N=(u,v,w)=>[u*c+w*s,v,-u*s+w*c];
    const face=(p,n,k,uv)=>b.quad(...p.map((q,i)=>b.v({position:P(...q),normal:N(...n),aU:uv?[uv[i][0],uv[i][1],k,0]:[0,0,k,0]})));
    const front=(x0,x1,y0,y1,w,k,uv)=>face([[x0,y0,w],[x1,y0,w],[x1,y1,w],[x0,y1,w]],[0,0,1],k,uv&&[[uv[0],uv[1]],[uv[2],uv[1]],[uv[2],uv[3]],[uv[0],uv[3]]]);
    const box=(x0,x1,y0,y1,z0,z1,k=0,nf=0)=>{if(!nf)front(x0,x1,y0,y1,z1,k);face([[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],[0,0,-1],k);face([[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],[1,0,0],k);face([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[-1,0,0],k);face([[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],[0,1,0],k);face([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],[0,-1,0],k)};
    const tube=(p,q,r0,r1,k=0,m=12)=>{const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d);d.forEach((v,i)=>d[i]/=l);const e=Math.abs(d[1])>.9?[1,0,0]:[0,1,0],u=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]],ul=Math.hypot(...u);u.forEach((v,i)=>u[i]/=ul);const v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];const ids=[];for(let i=0;i<=m;i++){const t=i/m*TAU,n=[0,1,2].map(j=>u[j]*Math.cos(t)+v[j]*Math.sin(t));ids.push([b.v({position:P(...p.map((w,j)=>w+n[j]*r0)),normal:N(...n),aU:[0,0,k,0]}),b.v({position:P(...q.map((w,j)=>w+n[j]*r1)),normal:N(...n),aU:[0,0,k,0]})])}for(let i=0;i<m;i++)b.quad(ids[i][0],ids[i+1][0],ids[i+1][1],ids[i][1])};
    // 牌面：x0 左緣、y0 下緣、w 前後位置、sc 縮放；貼圖座標等圖集排好後才寫入
    const board=(q,x0,y0,w=0,sc=1)=>{JOB.push(()=>{const W=q.w*sc,H=(q.h+q.avH)*sc;if(q.out)return poly(q,x0,y0,W,H,w);box(x0,x0+W,y0,y0+H,w-.03,w+.03,0,1);front(x0,x0+W,y0,y0+H,w+.03,1,AT.uv(q));if(q.tab){const tw=q.tw*sc,th=q.th*sc,x1=x0+W;box(x1-tw,x1,y0+H,y0+H+th,w-.025,w+.025,0,1);front(x1-tw,x1,y0+H,y0+H+th,w+.025,1,AT.uv(q,'tab'))}
        for(const f of[.2,.8])box(x0+W*f-.04,x0+W*f+.04,y0+.1,y0+H-.1,w-.11,w-.03)})};
    // 圓形、三角、盾牌等異形牌：依外框擠出 4 mm 以上的鋁板
    const poly=(q,x0,y0,W,H,w)=>{const t=AT.uv(q),O=q.out,n=O.length,z=w+.025,A=O.map(([u,v])=>[x0+u*W,y0+v*H]),uv=(u,v)=>[lerp(t[0],t[2],u),lerp(t[1],t[3],v),1,0],F=O.map(([u,v],i)=>b.v({position:P(...A[i],z),normal:N(0,0,1),aU:uv(u,v)})),B=A.map(p=>b.v({position:P(...p,w),normal:N(0,0,-1),aU:[0,0,0,0]})),c=b.v({position:P(x0+W/2,y0+H*.4,z),normal:N(0,0,1),aU:uv(.5,.4)}),d=b.v({position:P(x0+W/2,y0+H*.4,w),normal:N(0,0,-1),aU:[0,0,0,0]});for(let i=0;i<n;i++){const j=(i+1)%n;b.ix.push(c,F[i],F[j],d,B[j],B[i]);const e=[A[j][1]-A[i][1],A[i][0]-A[j][0]],l=Math.hypot(...e)||1;face([[...A[i],w],[...A[j],w],[...A[j],z],[...A[i],z]],[e[0]/l,e[1]/l,0],0)}box(x0+W/2-.03,x0+W/2+.03,y0+H*.12,y0+H*.8,w-.06,w)};
    // 桁架橫梁：前後兩片，上下弦加斜桿
    const truss=(xa,xb,ya,yb,za,zb)=>{for(const y of[ya,yb])for(const z of[za,zb])tube([xa,y,z],[xb,y,z],.065,.065,0,8);const n=Math.max(2,Math.round((xb-xa)/1.9)),h=(xb-xa)/n;for(let i=0;i<n;i++){const u=xa+i*h,v=u+h,m=(u+v)/2;for(const z of[za,zb]){tube([u,ya,z],[m,yb,z],.032,.032,0,6);tube([m,yb,z],[v,ya,z],.032,.032,0,6)}tube([u,yb,za],[v,yb,zb],.028,.028,0,6);tube([u,ya,za],[v,ya,zb],.028,.028,0,6)}for(const x of[xa,xb]){tube([x,ya,za],[x,yb,za],.05,.05,0,6);tube([x,ya,zb],[x,yb,zb],.05,.05,0,6)}};
    return{board,box,tube,truss,P}};
  let nH=0,nA=0;const miss=[],gPts=[];
  const up=(h,s)=>{ // 往上游找：里程不足時接到前一段主線
    for(let k=0;k<5&&s<1.5;k++){const a=h.p[0];let q=null;for(const g of WD.rib)if(g!==h&&DECK2(g.t)){const e=g.p.at(-1);if(Math.hypot(e[0]-a[0],e[2]-a[2])<9&&Math.abs(e[1]-a[1])<2)q=g}if(!q)return null;h=q;s+=q.s.at(-1)}return[h,s]};
  for(const[road,X,Z,hd,L,sw]of GSIGN){if(HWO.some(o=>Math.hypot(o[0]-X,o[1]-Z)<4))continue;let B=null;const md=sw===-1;const hx=Math.sin(hd*PI/180),hz=-Math.cos(hd*PI/180);if(sw>0)B={h:{t:'S',sf:1,n:road,w:sw,p:[[X-hx*40,0,Z-hz*40],[X+hx*40,0,Z+hz*40]],s:[0,80]},c:{s:40}};else for(const h of WD.rib)if((DECK2(h.t)||h.t==='R')&&h.n===road){const c=ribNear(h,X,Z);if(!c||c.d>60)continue;const q=ribAt(h,c.s);if(q.tx*hx+q.tz*hz<.5)continue;if(!B||c.d<B.c.d)B={h,c}}
    if(!B){miss.push([road,X,Z,'找不到主線']);continue}
    for(const[ty,back,ps]of L){const Q=ps.map(t=>AT.get(t));let ok=false;
      for(const d of[0,6,-5,12,-10,18,25,33,42,52,64,78,95,115,140]){const at=up(B.h,B.c.s-back-d);if(!at||at[1]>at[0].s.at(-1)-1)continue;const[h,s]=at,q=ribAt(h,s),w=Math.max(ribW(h,s-3),ribW(h,s),ribW(h,s+3)),b0=h.sf?.80:0;if(h.sf&&Math.abs(d)>12)break;if(h.tn){let i=0;while(i<h.s.length-2&&h.s[i+1]<s)i++;if(h.tn[i])continue}
        const a=Math.atan2(-q.tx,-q.tz),R=[Math.cos(a),-Math.sin(a)],o=w+.22,sum=Q.reduce((t,p)=>t+p.w,0)+(Q.length-1)*.35,hm=Math.max(...Q.map(p=>p.h+p.avH+p.th)),yb=h.sf?4.95:5.35;
        // 佔用範圍（牌面高度帶）與立柱
        let x0,x1,cols;if(ty==='G'){x0=-o;x1=o;cols=[-o,o]}else if(ty==='R'){x1=o+.1;x0=Math.max(-o,o-sum-.8);cols=[o]}else if(ty==='L'){x0=-o-.1;x1=Math.min(o,-o+sum+.8);cols=[-o]}else{x0=o;x1=o+.05+Q[0].w;cols=[o]}
        const pt=(u,v)=>[q.x+R[0]*u,q.z+R[1]*u],y=q.y,lo=ty==='P'||ty==='p'?2.0:4.9,hi=yb+hm*(h.sf?Math.min(1,(2*o+1.2)/sum):1)+.3,zone=OCC.rect(q.x,q.z,a,x0-.3,x1+.3,-.75,.3);
        const pp=[];for(let u=x0;u<=x1+.01;u+=(x1-x0)/8)pp.push(pt(u));if(GND.deckIn(pp,y+1.6,y+hi+(h.sf?.1:.6),null)||OCC.hit(zone,y+lo,y+hi,'blpas',.02))continue;
        const cl=ty==='P'||ty==='p'?[0,1,2,3,4,5,6].map(k=>x0-.35+(x1-x0+.7)*k/6):cols.flatMap(u=>[u,u-.4,u+.4]).filter(u=>Math.abs(u)>w&&!(md&&u<0));if(cl.some(u=>[-1.1,-.6,0,.4,.9].some(v=>{const c=pt(u);return GND.rib(c[0]+q.tx*v,c[1]+q.tz*v,y,1.6,h)})))continue;if(cols.some(u=>{if(md&&u<0)return false;const c=pt(u);return GND.rib(c[0],c[1],y,1.3,h)||y<4.6&&!md&&onLane(c[0],c[1],.5)||OCC.hit(OCC.circ(c[0],c[1],.3),y+.96-b0,y+hi,'blpas',.01)}))continue;
        const m=mk(q.x,y,q.z,a);
        if(ty==='P'||ty==='p'){const p=Q[0],sc=1,wl=xsAt(h,s,1),yy=wl>='0'&&wl<='9'?1.1+NWH[+wl]:2.15;m.tube([o,.95,0],[o,yy+p.h+p.avH+.1,0],.07,.06,0,12);m.board(p,o-.1,yy,.13,sc)}
        else{const sc=Math.min(1,(ty==='G'?2*o+1.2:2*o-1)/sum),yt=h.sf?5.35:5.75,yu=Math.max(yt+1.1,Math.min(7.6,yb+hm*sc*.62));
          for(const u of cols){m.box(u-.2,u+.2,.93-b0,1.0-b0,-.62,.12);for(const v of ty==='G'?[-.5,0]:[-.25])m.tube([u,.96-b0,v],[u,yu+.12,v],ty==='G'?.10:.17,ty==='G'?.10:.13,0,12);if(ty==='G')for(let t=1.3-b0;t<yu-1;t+=1.35)m.tube([u,t,-.5],[u,t+1.1,0],.035,.035,0,6)}
          m.truss(ty==='R'?x0:-o,ty==='L'?x1:o,yt,yu,-.5,0);
          // 直行牌平均分布、出口牌靠右；單側懸臂則依序排列
          let u;if(ty==='G'){const free=2*o+.6-sum*sc,g=Math.max(.35*sc,free/(Q.length+.4));u=-o-.3+(Q.length>1?Math.min(g*.6,free*.5):free);const end=o+.45,tot=Q.reduce((t,p)=>t+p.w*sc,0);const gap=Q.length>1?Math.max(.12,(end-u-tot)/(Q.length-1)):0;for(const p of Q){m.board(p,u,yb-(p.h-Math.min(...Q.map(t=>t.h)))*.25*sc,.16,sc);u+=p.w*sc+gap}}
          else{u=ty==='R'?o-.3-sum*sc:-o+.3;for(const p of Q){m.board(p,u,yb,.16,sc);u+=(p.w+.35)*sc}}}
        OCC.put(zone,y+lo,y+hi,'a');for(const u of cols){const c=pt(u);OCC.put(OCC.circ(c[0],c[1],.25),y+.95-b0,y+hi,'a')}gPts.push([q.x,q.z]);nH++;ok=true;break}
      if(!ok)miss.push([road,X,Z,ty,back,ps.at(-1)])}}
  // ── 高快速道路 CMS 可變資訊看板（門架鋼構併入 tiles，LED 顯示箱與動態點陣螢幕獨立分塊繪製）
  {
    const MSGS=[
      ['國1南下 圓山－台北 車多','請依序行駛 保持安全車距',['#ff8c1a','#2ef276']],
      ['國3北上 木柵－南港 順暢','往國5雪隧 車流正常',['#2ef276','#ffbb24']],
      ['市民高架 往西 光復－建國 壅塞','建議提前改道 忠孝東路',['#ff3b28','#ffbb24']],
      ['建國高架 往南 忠孝－辛亥 順暢','速限 70 公里 請勿超速',['#2ef276','#ffbb24']],
      ['汐五高架 堤頂－環北 順暢','天雨路滑 請減速慢行',['#2ef276','#ffbb24']],
      ['環東大道 往西 基隆路出口 車多','請提前靠右 變換車道',['#ff8c1a','#ffbb24']],
      ['新生高架 往北 圓山段 順暢','夜間行車 請開亮頭燈',['#2ef276','#ffbb24']],
      ['洲美快速 往北 大度路 順暢','保持車距 勿疲勞駕駛',['#2ef276','#ffbb24']]
    ];
    const cmsC=mkC(1024,2048),cg=cmsC.getContext('2d');
    cg.fillStyle='#050708';cg.fillRect(0,0,1024,2048);
    cg.textAlign='center';cg.textBaseline='middle';
    MSGS.forEach(([l1,l2,[c1,c2]],i)=>{
      const y=i*128;
      cg.fillStyle='#06080a';cg.fillRect(0,y,1024,128);
      cg.strokeStyle='#182026';cg.lineWidth=3;cg.strokeRect(10,y+8,1004,112);
      cg.fillStyle=c1;cg.font=`900 44px ${F_B}`;cg.fillText(l1,512,y+44);
      cg.fillStyle=c2;cg.font=`700 34px ${F_B}`;cg.fillText(l2,512,y+92);
    });
    // 國道官方位置的看板：兩行短訊息，左右兩欄排在下半張
    HMSG.forEach(([l1,l2,c1,c2],i)=>{const x=(i%2)*512,y=1024+(i>>1)*200;[[l1,c1,58],[l2,c2,142]].forEach(([t,c,v])=>{let z=76;do cg.font=`900 ${z}px ${F_B}`;while(cg.measureText(t).width>484&&(z-=2)>30);cg.fillStyle=c;cg.fillText(t,x+256,y+v)})});
    const cmsTx=TX.cms=new T.CanvasTexture(cmsC);cmsTx.colorSpace=T.SRGBColorSpace;cmsTx.anisotropy=GL.aniso;
    const cTiles=new Map(),cG=(x,z)=>{const k=(x+8192>>9)+','+(z+8192>>9);let q=cTiles.get(k);if(!q)cTiles.set(k,q=new GB({position:3,normal:3,aU:4}));return q};
    const cmsPts=[],led=(F,x0,yb,bw,bh,z,mi)=>{const{q,a}=F,g=cG(q.x,q.z),cs=Math.cos(a),sn=Math.sin(a),ph=hash2(q.x,q.z)*10,fc=(p,n,k,uv,h=ph)=>g.quad(...p.map((v,j)=>g.v({position:[q.x+v[0]*cs+v[2]*sn,q.y+v[1],q.z-v[0]*sn+v[2]*cs],normal:[n[0]*cs+n[2]*sn,n[1],-n[0]*sn+n[2]*cs],aU:uv?[uv[j][0],uv[j][1],k,h]:[0,0,k,h]}))),bx=(a,b,c,d,e,f)=>{fc([[a,c,f],[b,c,f],[b,d,f],[a,d,f]],[0,0,1],0);fc([[b,c,e],[a,c,e],[a,d,e],[b,d,e]],[0,0,-1],0);fc([[b,c,f],[b,c,e],[b,d,e],[b,d,f]],[1,0,0],0);fc([[a,c,e],[a,c,f],[a,d,f],[a,d,e]],[-1,0,0],0);fc([[a,d,f],[b,d,f],[b,d,e],[a,d,e]],[0,1,0],0);fc([[a,c,e],[b,c,e],[b,c,f],[a,c,f]],[0,-1,0],0)};
      bx(x0,x0+bw,yb,yb+bh,z-.42,z);bx(x0-.04,x0+bw+.04,yb+bh,yb+bh+.07,z-.42,z+.16);const i=mi%HMSG.length,u0=(i%2)*.5,v1=1-(1024+(i>>1)*200)/2048,m=.1;fc([[x0+m,yb+m,z+.012],[x0+bw-m,yb+m,z+.012],[x0+bw-m,yb+bh-m,z+.012],[x0+m,yb+bh-m,z+.012]],[0,0,1],1,[[u0,v1-200/2048],[u0+.5,v1-200/2048],[u0+.5,v1],[u0,v1]]);
      for(const[x,h]of[[x0+.35,0],[x0+bw-.35,1]]){bx(x-.16,x+.16,yb+bh+.07,yb+bh+.39,z-.25,z-.02);fc([[x-.12,yb+bh+.11,z-.01],[x+.12,yb+bh+.11,z-.01],[x+.12,yb+bh+.35,z-.01],[x-.12,yb+bh+.35,z-.01]],[0,0,1],2,[[0,0],[1,0],[1,1],[0,1]],ph+h)}cmsPts.push([q.x,q.y,q.z,q.tx,q.tz,F.h.n])},msgFor=n=>/國道1/.test(n)?0:/國道3/.test(n)?1:/市民/.test(n)?2:/建國/.test(n)?3:/汐五/.test(n)?4:/環東/.test(n)?5:/新生/.test(n)?6:7;
    buildHwy({AT,mk,up,gPts,led});
    for(const r of WD.rib){
      if(!DECK2(r.t)||r.fill||/^國道|^汐五/.test(r.n))continue; // 國道的看板用官方座標，在 hwy.js
      const L=r.s.at(-1);if(L<340)continue;
      const step=Math.max(420,L/2.6);
      for(let s0=160;s0<L-140;s0+=step){
        for(const d of[0,25,-25,50,-50,80]){
          const s=s0+d;if(s<90||s>L-90)continue;
          let si=0;while(si<r.s.length-2&&r.s[si+1]<s)si++;
          if(r.tn&&(r.tn[si]||r.tn[si+1]))continue;
          const q=ribAt(r,s),qa=ribAt(r,s-18),qb=ribAt(r,s+18);
          if(qa.tx*qb.tx+qa.tz*qb.tz<.985)continue; // 直線段才放
          if(q.y-GND.terr(q.x,q.z)<1.8)continue;
          if(gPts.some(p=>Math.hypot(p[0]-q.x,p[1]-q.z)<110)||cmsPts.some(p=>Math.hypot(p[0]-q.x,p[1]-q.z)<420))continue;
          const w=Math.max(ribW(r,s-3),ribW(r,s),ribW(r,s+3)),a=Math.atan2(-q.tx,-q.tz),R_=[Math.cos(a),-Math.sin(a)],o=w+.22;
          const pt=u=>[q.x+R_[0]*u,q.z+R_[1]*u],y=q.y,yb=5.45,bh=1.54,bw=Math.min(2*o-1.1,7.6),hi=yb+bh+.55;
          const zone=OCC.rect(q.x,q.z,a,-o-.3,o+.3,-.8,.45);
          const pp=[];for(let u=-o;u<=o+.01;u+=o/4)pp.push(pt(u));
          if(GND.deckIn(pp,y+1.6,y+hi+.6,null)||OCC.hit(zone,y+4.9,y+hi,'blpas',.02))continue;
          const cols=[-o,o];
          if(cols.flatMap(u=>[u,u-.4,u+.4]).filter(u=>Math.abs(u)>w).some(u=>[-1.1,-.6,0,.4,.9].some(v=>{const c=pt(u);return GND.rib(c[0]+q.tx*v,c[1]+q.tz*v,y,1.6,r)})))continue;
          if(cols.some(u=>{const c=pt(u);return GND.rib(c[0],c[1],y,1.3,r)||y<4.6&&onLane(c[0],c[1],.5)||OCC.hit(OCC.circ(c[0],c[1],.32),y+.96,y+hi,'blpas',.01)}))continue;
          // 門架雙柱＋桁架橫梁
          const m=mk(q.x,y,q.z,a),yt=5.75,yu=7.02;
          for(const u of cols){m.box(u-.22,u+.22,.93,1.0,-.62,.12);for(const v of[-.5,0])m.tube([u,.96,v],[u,yu+.12,v],.11,.10,0,12);for(let t=1.3;t<yu-1;t+=1.35)m.tube([u,t,-.5],[u,t+1.1,0],.035,.035,0,6)}
          m.truss(-o,o,yt,yu,-.5,0);
          // LED 箱體與螢幕（aU.z: 0 黑鋁箱體、1 LED螢幕、2 閃爍琥珀警示燈）
          const cg2=cG(q.x,q.z),cs=Math.cos(a),sn=Math.sin(a),P_=(u,v,z_)=>[q.x+u*cs+z_*sn,y+v,q.z-u*sn+z_*cs],N_=(u,v,z_)=>[u*cs+z_*sn,v,-u*sn+z_*cs];
          const fc=(p,n,k,uv,ph=0)=>cg2.quad(...p.map((z,j)=>cg2.v({position:P_(...z),normal:N_(...n),aU:uv?[uv[j][0],uv[j][1],k,ph]:[0,0,k,ph]})));
          const bx=(x0,x1,y0,y1,z0,z1,k=0)=>{fc([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[0,0,1],k);fc([[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],[0,0,-1],k);fc([[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],[1,0,0],k);fc([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[-1,0,0],k);fc([[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],[0,1,0],k);fc([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],[0,-1,0],k)};
          const hw=bw/2,mi=msgFor(r.n),v0=1-(mi+1)/16,v1=1-mi/16,ph=hash2(q.x,q.z)*10;
          bx(-hw,hw,yb,yb+bh,-.18,.24,0); // 主箱體
          bx(-hw-.04,hw+.04,yb+bh,yb+bh+.08,-.18,.34,0); // 頂部遮雨眉
          // LED 顯示面
          fc([[-hw+.18,yb+.14,.252],[hw-.18,yb+.14,.252],[hw-.18,yb+bh-.14,.252],[-hw+.18,yb+bh-.14,.252]],[0,0,1],1,[[0,v0],[1,v0],[1,v1],[0,v1]],ph);
          // 兩側頂角琥珀色警示閃燈（高公局 CMS 標配）
          for(const sx of[-hw+.14,hw-.14])fc([[sx-.11,yb+bh+.10,.25],[sx+.11,yb+bh+.10,.25],[sx+.11,yb+bh+.32,.25],[sx-.11,yb+bh+.32,.25]],[0,0,1],2,[[0,0],[1,0],[1,1],[0,1]],ph+(sx>0?1:0));
          OCC.put(zone,y+4.9,y+hi,'a');for(const u of cols){const c=pt(u);OCC.put(OCC.circ(c[0],c[1],.28),y+.95,y+hi,'a')}
          cmsPts.push([q.x,q.y,q.z,q.tx,q.tz,r.n]);break;
        }
      }
    }
    const cmsMat=patch(new T.MeshStandardMaterial({roughness:.52}),{
      key:'cms',nosvf:1,u:{tCm:{value:cmsTx}},
      vp:'attribute vec4 aU;varying vec4 vU;',vb:'vU=aU;',
      fp:'varying vec4 vU;uniform sampler2D tCm;',
      map:`{float k=floor(vU.z+.5);
        if(k<.5)diffuseColor.rgb=vec3(.06,.065,.07);
        else if(k<1.5)diffuseColor.rgb=vec3(.018,.020,.022);
        else diffuseColor.rgb=vec3(.12,.07,.01);}`,
      emi:`{float k=floor(vU.z+.5);
        if(k>.5&&k<1.5){
          vec3 c=texture2D(tCm,vU.xy).rgb;
          vec2 g=fract(vU.xy*vec2(160.,384.))-.5;
          float dotm=.45+.55*smoothstep(.46,.22,length(g));
          totalEmissiveRadiance+=c*dotm*mix(2.8,5.0,uNight);
        }else if(k>1.5){
          float r=length(vU.xy*2.-1.),bk=step(.5,fract(uTime*1.35+vU.w*.5));
          float m=smoothstep(.95,.35,r)*bk;
          totalEmissiveRadiance+=vec3(1.,.58,.05)*m*mix(4.5,8.5,uNight);
        }}`
    });
    for(const q of cTiles.values())if(q.n){const g=q.build(),c=g.boundingSphere;WD.lod.push({m:addMesh(g,cmsMat,{cast:1}),x:c.center.x,z:c.center.z,r:c.radius+Q.det*1.4})}
    WD.cmsN=cmsPts.length;WD.cmsPts=cmsPts;
  }
  // 幹道路口前：直行在上、右轉、左轉，各方向隔線（台北市牌面格式）
  const RN=M.names;for(const e of NAV.E){if(!'ABCD'.includes(e.t)||!e.lk||e.L<62)continue;const inXY=e.p[0]>720&&e.p[0]<1350&&e.p[1]>160&&e.p[1]<620,inNH=e.p[0]>760&&e.p[0]<2950&&e.p[1]>-2276&&e.p[1]<-640;for(const d of[1,-1]){if(e.one&&d<0||hash2(e.i*1.7,d*3+5)>(inXY?.95:inNH?.82:e.t==='C'?.30:.60))continue;const v=d>0?e.b:e.a,tr=d>0?e.tb:e.ta;const q0=eAt(e,d>0?e.L-.5:.5),hx=q0[4]*d,hz=-q0[3]*d;let L_=null,R_=null,U_=null;for(const k of NAV.adj[v]){if(k.e===e||!k.e.n||!'ABCDM'.includes(k.e.t))continue;const at=k.e.a===v,w=eAt(k.e,at?Math.min(k.e.L,8):Math.max(0,k.e.L-8)),n=NAV.N[v];if(k.e.one&&!at)continue;let ux=w[0]-n.x,uz=w[2]-n.z;const l=Math.hypot(ux,uz)||1;ux/=l;uz/=l;const c=ux*hx+uz*hz,sd=-hz*ux+hx*uz;const pick=o=>!o||k.e.w>o.w?k.e:o;if(c>.72)U_=pick(U_);else if(c>-.7&&sd>0)R_=pick(R_);else if(c>-.7)L_=pick(L_)}
      const bad=/匝道|交流道/,cell=o=>o&&!bad.test(o.n)?o.n:null,u_=cell(U_),r_=cell(R_),l_=cell(L_);if([u_,r_,l_].filter(Boolean).length<2||![L_,R_].some(o=>o&&'AB'.includes(o.t)))continue;
      const src='!'+[u_&&u_+'^',r_&&r_+'>',l_&&'<'+l_].filter(Boolean).join('/');
      for(const back of[44,50,38,56,32,64,27,74,22]){const s=d>0?e.L-tr-back:tr+back;if(s<9||s>e.L-9)continue;const q=eAt(e,s),nx=q[3]*d,nz=q[4]*d,dx=nz,dz=-nx;let ok=false;for(const eo of[.75,1.1,1.6]){const x=q[0]+nx*(e.w+eo),z=q[2]+nz*(e.w+eo),a=Math.atan2(-dx,-dz),y=GND.walk(x,z);if(y<.1||y>.18)continue;const po=OCC.circ(x,z,.42),zone=OCC.rect(x,z,a,-(eo+5.3),.2,-.25,.25);if(GND.deckIn([-7,-5,-3,-1.5,0,.6].map(u=>[x+u*Math.cos(a),z-u*Math.sin(a)]),1,9.6)||OCC.hit(po,.1,8,'blrpastmxhnc',.005)||OCC.hit(zone,4.9,8.4,'blrpagc',.005))continue;const VW=[8,20,32,44].map((f,i)=>[OCC.rect(x-dx*f,z-dz*f,a,-(eo+4.5),-(eo+.7),-6,6),5.5-i*1.0,7.5-i*.9]);if(VW.some(q=>OCC.hit(...q,'cbBgl',.15)))continue;for(const q of VW)OCC.put(...q,'v');
        const p=AT.get(src,52),sc=Math.min(1,4.4/p.w,3.0/p.h),W=p.w*sc,H=p.h*sc,yb=8.25-H-.1,cx=-(eo+.55+W/2),m=mk(x,y,z,a);m.box(-.26,.26,0,.03,-.26,.26);m.tube([0,0,0],[0,8.3,0],.17,.12,0,14);m.board(p,cx-W/2,yb,.02,sc);for(const u of[yb+H*.22,yb+H*.80])m.tube([.02,u,-.16],[cx-W*.4,u,-.16],.07,.055,0,10);OCC.put(po,0,8.4,'p');OCC.put(zone,4.9,8.4,'a');WD.colS.push([{x,z},.2,null]);(WD.guideA??=[]).push([x,z,dx,dz,src,e.n]);nA++;ok=true;break}if(ok)break}}}
  const cv=AT.pack();for(const f of JOB)f();const tx=TX.guide=new T.CanvasTexture(cv);tx.anisotropy=GL.aniso;tx.colorSpace=T.SRGBColorSpace;
  const mt=patch(new T.MeshStandardMaterial({roughness:.5}),{key:'guide',u:{tGd:{value:tx}},vp:'attribute vec4 aU;varying vec4 vG;',vb:'vG=aU;',fp:'varying vec4 vG;uniform sampler2D tGd;',map:'float gk=floor(vG.z+.5);diffuseColor.rgb=gk<.5?vec3(.36,.38,.385):gk<1.5?texture2D(tGd,vG.xy).rgb:gk<2.5?vec3(.45,.47,.47):gk<3.5?vec3(.03,.035,.04):gk<4.5?vec3(.80,.50,.03):vec3(.78,.16,.03);',rough:'roughnessFactor=gk<.5?.42:gk<1.5?.38:gk<2.5?.55:.35;',emi:'if(gk<.5)metalnessFactor=.6;else if(gk<1.5)totalEmissiveRadiance+=diffuseColor.rgb*(.42*uNight+uHLi*smoothstep(.70,.98,dot(normalize(vWP-uHLp),uHLd))*1.2/(1.+dot(vWP-uHLp,vWP-uHLp)*.0012));'});
  for(const q of tiles.values()){const g=q.build(),c=g.boundingSphere;WD.lod.push({m:addMesh(g,mt,{cast:1}),x:c.center.x,z:c.center.z,r:c.radius+Q.det*.9})}WD.guide=[nH,nA,AT.L.length,AT.H];WD.guideMiss=miss;if(miss.length)console.warn('路標未放置',JSON.stringify(miss))}
