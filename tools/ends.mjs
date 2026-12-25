// 一體成形的車頭、車尾。外皮從中線繞過轉角接到車側，燈具與進氣口是外皮上的開孔，
// 三個細節層共用同一份輪廓，只改變取樣誤差。
import {wrapSkin,outline,thin,inset,ccw,tessellate,mix,sat,smooth,within,sideOf} from './surface.mjs';
import {altis} from './altis_ends.mjs';
import {cross} from './cross_ends.mjs';
import {cars} from './end_data.mjs';
const {abs,min,max,sin,cos,hypot,PI}=Math;
export const endSpecs={altis,cross,...cars};
export const sides=[-1,1];

export function endKit({hi,far,mesh}){
  const lod=(a,b,c)=>hi?a:far?c:b;
  const fit={tol:lod(.0011,.0032,.016),bend:lod(.045,.34,1.1),least:lod(.006,.032,.12),longest:lod(.3,.42,.9)};
  const slack=lod(.0007,.0022,.011);
  // 貼在外皮上的零件離表面的高度，需大於該層的取樣誤差。
  const up=(k,n=0)=>lod(k,.0075+n*.004,.02+n*.006);
  const paint=(k,q,h,s,p)=>{const v=typeof k==='function'?k(q,h,s,p):k;return typeof v==='number'?[.012,.015,.018,v]:v};
  // 兩側各輸出一份，右側鏡射並翻轉繞向。
  const emit=(count,at,idx,only=0)=>{
    for(const s of only?[only]:sides){
      const P=[],N=[],A=[];
      for(let i=0;i<count;i++){const v=at(i,s);P.push(s*v.p[0],v.p[1],v.p[2]);N.push(s*v.n[0],v.n[1],v.n[2]);A.push(...v.a)}
      const tri=[];
      for(let i=0;i<idx.length;i+=3){
        const [a,b,c]=[idx[i],idx[i+1],idx[i+2]];
        // 以實際幾何決定繞向，讓正面朝外。
        const [x,y,z]=[a,b,c].map(j=>P.slice(j*3,j*3+3)),n=[a,b,c].reduce((m,j)=>m.map((v,k)=>v+N[j*3+k]),[0,0,0]);
        const u=y.map((v,k)=>v-x[k]),w=z.map((v,k)=>v-x[k]);
        const d=(u[1]*w[2]-u[2]*w[1])*n[0]+(u[2]*w[0]-u[0]*w[2])*n[1]+(u[0]*w[1]-u[1]*w[0])*n[2];
        if(abs(d)<1e-14)continue;
        tri.push(...(d>0?[a,b,c]:[a,c,b]));
      }
      mesh(P,N,A,tri);
    }
  };
  const lift=(v,o)=>v.p.map((x,i)=>x+o*v.n[i]);
  const line=(pts,o={})=>thin(outline(pts,o.closed??true,.004),(o.slack??1)*slack,o.longest??lod(.1,.2,.5),o.closed??true);
  // 曲面上的一塊。loops[0] 是外框，其餘是開孔；off 為離曲面的高度，可隨位置改變。
  const panel=(k,skin,loops,o={})=>{
    const off=typeof o.off==='function'?o.off:()=>o.off??0;
    const surf=o.off===undefined?skin.point:(q,h)=>{const v=skin.point(q,h);return {p:lift(v,off(q,h)),n:v.n}};
    // 折線帶用固定格子建面，自由三角網只負責帶外，折痕才不會被拆成鋸齒。
    const holes=[],bites=[];
    if(!far)for(const f of o.folds||[]){
      const path=thin(f.line,hi?.0009:.003,hi?f.step??.035:.11,false),rows=(hi?f.rows:f.near).map(d=>shift(path,d)),n=path.length;
      // 走到中線的折線直接從外框切入，左右兩側才會共用中線上的點。
      const mid=abs(path[n-1][0])<1e-6;
      if(mid)for(const r of rows)r[n-1][0]=0;
      const back=[...rows].reverse(),open=[...rows.at(-1)].reverse();
      if(mid){
        const loop=[...open,...back.slice(1,-1).map(r=>r[0]),...rows[0]];
        bites.push(loop[0][1]>loop.at(-1)[1]?loop:loop.reverse());
      }else holes.push([...rows[0],...rows.slice(1,-1).map(r=>r[n-1]),...open,...back.slice(1,-1).map(r=>r[0])]);
      const out=rows.flat().map(x=>({...surf(...x),q:x})),idx=[];
      for(let j=0;j<rows.length-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i;idx.push(a,a+1,a+n,a+1,a+n+1,a+n)}
      emit(out.length,(i,s)=>({...out[i],a:paint(k,...out[i].q,s,out[i].p)}),idx);
    }
    bites.sort((a,b)=>b[0][1]-a[0][1]);
    // 與車側網格共用的接縫也要保護，不然中間多出的點會讓兩片鈑金露縫。
    const seam=[],rim=loops[0];
    for(const at of skin.joins||[])rim.forEach((b,i)=>{const a=rim[(i||rim.length)-1];if(abs(a[0]-at)<1e-6&&abs(b[0]-at)<1e-6)seam.push([a,b])});
    const guard=[...holes,...bites,...seam];
    loops=[[...loops[0],...bites.flat()],...loops.slice(1),...holes];
    const seeds=hi&&o.seeds||[],quiet=o.quiet;
    const m=tessellate(loops,surf,{...fit,...o,seeds,quiet,guard});
    emit(m.pts.length,(i,s)=>({...m.at(i),a:paint(k,...m.pts[i],s,m.at(i).p)}),m.idx);
    return m.idx.length/3*2;
  };
  // 沿輪廓掃出斷面。profile 每列是 [往內距離, 往下深度, 法線傾斜 0–1]。
  const sweep=(k,skin,path,profile,o={})=>{
    const closed=o.closed??true,p=closed?ccw(path):path,n=p.length,m=profile.length;
    const rows=profile.map(([a])=>a?(closed?inset(p,a):shift(p,a)):p);
    const tilt=i=>{
      const a=skin.point(...p[i]),e=.004,[q,h]=(closed?inset(p,e):shift(p,e))[i],b=skin.point(q,h);
      const d=b.p.map((x,j)=>x-a.p[j]),l=hypot(...d)||1;return d.map(x=>x/l);
    };
    const tilts=p.map((_,i)=>tilt(i)),out=[];
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const v=skin.point(...rows[j][i]),t=profile[j][2]??0,n=v.n.map((x,c)=>x*(1-abs(t))+t*tilts[i][c]),l=hypot(...n);
      out.push({p:lift(v,-profile[j][1]),n:n.map(x=>x/l),q:rows[j][i],u:i/(n-(closed?0:1)),v:j/(m-1)});
    }
    const idx=[];
    for(let j=0;j<m-1;j++)for(let i=0;i<(closed?n:n-1);i++){
      const a=j*n+i,b=j*n+(i+1)%n;idx.push(a,b,a+n,b,b+n,a+n);
    }
    emit(out.length,(i,s)=>({...out[i],a:paint(typeof k==='function'?(q,h,s,p)=>k(q,h,s,p,out[i].u,out[i].v):k,...out[i].q,s,out[i].p)}),idx);
  };
  const shift=(p,d)=>p.map((b,i)=>{
    const a=p[max(0,i-1)],c=p[min(p.length-1,i+1)],l=hypot(c[0]-a[0],c[1]-a[1])||1e-9;
    return [b[0]-d*(c[1]-a[1])/l,b[1]+d*(c[0]-a[0])/l];
  });
  // 開放路徑上的帶狀面，v 為橫向 0–1。
  const ribbon=(k,skin,path,width,o={})=>{
    const w=typeof width==='function'?width:()=>width,m=o.across??1,total=path.length-1,at=o.at??0,crown=o.crown??0;
    const rows=[];for(let j=0;j<=m;j++)rows.push(path.map((p,i)=>shift(path,(j/m-.5+at)*w(i/total))[i]));
    const out=[];
    rows.forEach((r,j)=>r.forEach(([q,h],i)=>{const v=skin.point(q,h);out.push({p:lift(v,(o.off??.003)+crown*sin(PI*j/m)),n:v.n,q:[q,h],u:i/total,v:j/m})}));
    const n=path.length,idx=[];
    for(let j=0;j<m;j++)for(let i=0;i<n-1;i++){const a=j*n+i;idx.push(a,a+1,a+n,a+1,a+n+1,a+n)}
    emit(out.length,(i,s)=>({...out[i],a:paint(typeof k==='function'?()=>k(out[i].u,out[i].v,s):k,0,0,s)}),idx,o.only);
  };
  // 兩條邊線之間的長條，例如鍍鉻飾條、導光體。橫向取樣固定，弧面用真正的法線。
  const strip=(k,skin,A,B,o={})=>{
    const a=outline(A,false,.006),b=outline(B,false,.006),m=o.across??lod(4,2,1),crown=hi?o.crown??0:0,off=o.off??.003;
    const arc=l=>{const r=[0];for(let i=1;i<l.length;i++)r.push(r[i-1]+hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));return r};
    const ra=arc(a),rb=arc(b),at=(l,r,t)=>{const x=t*r.at(-1);let i=1;while(i<l.length-1&&r[i]<x)i++;const f=(x-r[i-1])/(r[i]-r[i-1]||1);return [mix(l[i-1][0],l[i][0],f),mix(l[i-1][1],l[i][1],f)]};
    // 依兩條邊線的弦高決定縱向取樣。
    const probe=Array.from({length:97},(_,i)=>i/96),ts=[0];
    const far2=(l,r,t0,t1,t)=>{const p=at(l,r,t0),q=at(l,r,t1),x=at(l,r,t),d=hypot(q[0]-p[0],q[1]-p[1]);return d<1e-6?0:abs((q[0]-p[0])*(x[1]-p[1])-(q[1]-p[1])*(x[0]-p[0]))/d};
    for(let i=0;i<96;){let j=i+1;while(j<96){const t0=probe[i],t1=probe[j+1];if((t1-t0)*max(ra.at(-1),rb.at(-1))>lod(.07,.2,.5))break;let bad=false;for(let c=i+1;c<=j&&!bad;c++)bad=max(far2(a,ra,t0,t1,probe[c]),far2(b,rb,t0,t1,probe[c]))>slack*1.3;if(bad)break;j++}ts.push(probe[j]);i=j}
    const out=[],n=ts.length;
    for(let j=0;j<=m;j++)for(const t of ts){
      const p=at(a,ra,t),q=at(b,rb,t),v=j/m,x=[mix(p[0],q[0],v),mix(p[1],q[1],v)],w=hypot(q[0]-p[0],q[1]-p[1])||1e-6;
      const s=skin.point(...x),e=.003,y=skin.point(x[0]+(q[0]-p[0])/w*e,x[1]+(q[1]-p[1])/w*e),d=y.p.map((c,i)=>(c-s.p[i])/e);
      const c=min(crown,w*.32),slope=c*PI*cos(PI*v)/w,nn=s.n.map((c,i)=>c-d[i]*slope),l=hypot(...nn);
      out.push({p:lift(s,off+c*sin(PI*v)),n:nn.map(c=>c/l),q:x,u:t,v});
    }
    const idx=[];for(let j=0;j<m;j++)for(let i=0;i<n-1;i++){const p=j*n+i;idx.push(p,p+1,p+n,p+1,p+n+1,p+n)}
    emit(out.length,(i,s)=>({...out[i],a:paint(typeof k==='function'?()=>k(out[i].u,out[i].v,s):k,0,0,s)}),idx,o.only);
    if(hi&&o.wall){
      const edge=[...ts.map(t=>at(a,ra,t)),...[...ts].reverse().map(t=>at(b,rb,t))].filter((p,i,l)=>{const q=l[(i+l.length-1)%l.length];return hypot(p[0]-q[0],p[1]-q[1])>1e-4});
      sweep(o.wall[0],skin,edge,[[0,-off,-.7],[-.0006,o.wall[1],-.95]]);
    }
  };
  // 凸起或凹槽內的實體，例如導光條：頂面加上往下的側壁。
  const solid=(top,side,skin,path,high,low,o={})=>{
    panel(top,skin,[path],{off:high,tol:.004,bend:.6,...o});
    if(hi)sweep(side,skin,path,[[0,-high,-.7],[-(o.flare??.001),-low,-.95]]);
  };
  // 板件縫。36 mm 寬的帶子帶橫向座標，縫寬由 shader 濾波；近、遠景用窄黑線。
  const seam=(skin,pts,o={})=>{
    if(far)return;
    const path=line(pts,{closed:false,slack:.8,longest:hi?o.longest??.045:.12});
    if(hi)ribbon((u,v)=>[v,o.side??0,0,24],skin,path,.036,{across:2,off:o.off??.0050,only:o.only});
    else ribbon([.02,.022,.026,3],skin,path,.008,{off:up(0)+(o.lift??0),only:o.only});
  };
  // 沿折線排成平行的點列，讓折痕清楚又不必整片加密。
  const along=(pts,offs,step=.05)=>{
    if(!hi)return [];
    const path=pts,out=[];
    let run=0,last=-step;
    for(let i=0;i<path.length;i++){
      if(i)run+=hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);
      if(run-last<step&&i<path.length-1)continue;
      last=run;
      const a=path[max(0,i-1)],b=path[min(path.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1]);
      for(const o of offs)out.push([path[i][0]-o*(b[1]-a[1])/l,path[i][1]+o*(b[0]-a[0])/l,.0025]);
    }
    return out;
  };
  const disc=(q,h,r,n=12)=>Array.from({length:n},(_,i)=>[q+r*cos(2*PI*i/n),h+r*sin(2*PI*i/n)]);
  // 跨越中線、不鏡射的貼片，例如車名字樣。
  const decal=(skin,at,k,off=.004,n=8,m=2)=>{
    const P=[],N=[],A=[],I=[];
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const [q,h]=at(i/n,j/m),v=skin.point(q,h);P.push(...lift(v,off));N.push(...v.n);A.push(...paint(k(i/n,j/m)));
      if(i<n&&j<m){const a=j*(n+1)+i,b=a+n+1;skin.end>0?I.push(a,a+1,b,b,a+1,b+1):I.push(a,a+1,b,b,a+1,b+1)}
    }
    mesh(P,N,A,I);
  };
  // 開放路徑上的立面，由 high(q) 落到外皮上。
  const rimWall=(k,skin,path,high)=>{
    const n=path.length,out=[],idx=[],up2=shift(path,.004);
    for(const f of [1,0])for(let i=0;i<n;i++){
      const [q,h]=path[i],v=skin.point(q,h),w=skin.point(...up2[i]),t=w.p.map((x,j)=>x-v.p[j]),l=hypot(...t)||1;
      out.push({p:lift(v,f?high(q,h):-.001),n:t.map((x,j)=>.9*x/l*(t[1]<0?-1:1)+.35*v.n[j])});
    }
    for(let i=0;i<n-1;i++)idx.push(i,i+1,i+n,i+1,i+n+1,i+n);
    emit(out.length,(i,s)=>({...out[i],a:paint(k)}),idx);
  };
  // 保桿下緣往車底收的深色擋板。
  const apron=(k,skin,foot,deep,drop,lip=0)=>{
    const n=lod(18,10,5),out=[],idx=[],last=skin.span*.98;
    // lip：下緣再往下一段後退的黑色飾板。
    if(lip){
      const low=[],tri=[];
      for(let i=0;i<=n;i++){
        const q=last*i/n,v=skin.point(q,foot(q)),l=hypot(v.n[0],v.n[2])||1,f=min(1,(1-i/n)*5);
        for(const [a,b] of [[.004,0],[.012,.01*f],[.03,lip*f]])low.push({p:[max(0,v.p[0]-a*v.n[0]/l),v.p[1]-b,v.p[2]-a*v.n[2]/l],n:[v.n[0]/l,-.25,v.n[2]/l]});
        if(i<n)for(const j of [0,1]){const a=i*3+j;tri.push(a,a+3,a+1,a+1,a+3,a+4)}
      }
      emit(low.length,(i,s)=>({...low[i],a:paint(k)}),tri);
    }
    for(let i=0;i<=n;i++){
      const q=last*i/n,v=skin.point(q,foot(q)),l=hypot(v.n[0],v.n[2])||1;
      out.push({p:v.p,n:[v.n[0]*.5,-.85,v.n[2]*.5]});
      out.push({p:[max(0,v.p[0]-deep*.55*v.n[0]/l),v.p[1]-drop*(1-i/n),v.p[2]-deep*v.n[2]/l],n:[0,-1,0]});
      if(i<n){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}
    }
    emit(out.length,(i,s)=>({...out[i],a:paint(k)}),idx);
  };
  // 折面的交界線上，法線一律取自指定的一側（dh 為上移或下移的距離）。
  const oneSide=(skin,poly,dh)=>({...skin,point(q,h){
    const v=skin.point(q,h);return abs(sideOf(poly,q,h)[0])<.0032?{p:v.p,n:skin.point(q,h+dh).n}:v;
  }});
  const M=(a,b)=>hi?a:b;
  // 到輪廓邊緣的距離寫進材質座標，供導光體做圓邊。
  const pillow=(path,w,k)=>(q,h)=>[sat(within(path,q,h)/w),0,-1,k];
  return {paint,shift,oneSide,rimWall,up,strip,disc,decal,apron,inset,along,M,pillow,lod,hi,far,fit,panel,sweep,ribbon,solid,seam,line,emit,slack,lift};
}

// 組出前後外皮、車側、引擎蓋與尾廂蓋，並回傳給各車細部使用。
export function ends(spec,g){
  const {d,hi,far,mesh,width0,belt,roof,rail,edge,ridge,floor}=g;
  // 有輪拱飾板的車，鈑金開口略大於飾板內緣，邊界藏在飾板後面。
  const lip=g.lip+(spec.arch?.012:0),arch=z=>{
    const t=min(...d.wh.map(w=>abs(z-w[2])))/lip;return t>=1?floor(z):d.r+lip*(1-t**(spec.archPow??2))**(1/(spec.archPow??2));
  };
  const kit=endKit({hi,far,mesh}),Z=d.hz,{lod}=kit;
  const skins={};
  // 車側接縫的分點數，前後兩片共用；高車尾的肩線彎度大，要密一些。
  const joinRows=s=>lod(s.tall?11:5,3,2);
  // 蓋板的橫向比例以未收角的寬度為準，並在接縫處對齊車頂網格。
  const deckAt=end=>{
    const s=spec[end<0?'rear':'front'],lid=end*s.lid,rail0=z=>width0(z,belt(z))-(g.incline+(spec.lean?.(z)??0))*edge(z),k=rail(lid)/rail0(lid);
    return (x,z)=>{
    z*=end;const u=x/(rail0(z)*k);
    return mix(roof(z),belt(z)+edge(z),u*u)+ridge(z,u);
    };
  };
  for(const [name,end] of [['rear',-1],['front',1]]){
    const s=spec[name];
    skins[name]=wrapSkin({end,start:s.start,depth:s.depth,power:s.power,width:s.width?(z,h)=>s.width(z,h,g):width0,
      deck:deckAt(end),press:s.press,ref:s.ref,
      top:q=>{const z=end*(s.start+skins[name]?.span-q);return !s.tall&&skins[name]&&q>=skins[name].qOf(s.lid)?belt(z):NaN},
      roll:q=>s.roll(q,skins[name])});
    skins[name].joins=[skins[name].qOf(s.join)];
  }
  // 外皮的外框：下緣沿保桿、繞過輪拱，前緣是與車側相接的直線，上緣是圓角終點。
  // cuts 是從中線切入的開口，由上往下排，每條折線從上緣走到下緣。
  const frame=(name,cuts=[])=>{
    const s=spec[name],k=skins[name],end=k.end,[,,wz]=d.wh[end>0?0:1],step=lod(.02,.06,.2),out=[];
    const edgeQ=k.qOf(abs(wz)+lip),joinQ=k.qOf(s.join);
    for(let q=0;q<edgeQ-1e-6;q+=step)out.push([q,s.foot(q)]);
    out.push([edgeQ,s.foot(edgeQ)]);
    const base=out.length;
    for(let i=0,n=lod(22,10,5);i<=n;i++){
      const z=abs(wz)+lip*cos(PI*i/n*.98);
      if(z<=s.join)break;
      out.push([k.qOf(z),max(arch(end*z),s.foot(edgeQ))]);
    }
    out.push([joinQ,arch(end*s.join)]);
    const top=q=>{const r=k.rim(q);return r.into<1e-4?r.h:r.high};
    // 接縫上的分點與車側、座艙網格相同，三層都不會露縫。
    const waist=s.tall?belt(end*s.join):top(joinQ);
    for(let i=1,n=joinRows(s);i<=n;i++)out.push([joinQ,mix(arch(end*s.join),waist,i/n)]);
    if(s.tall)for(let i=1,n=lod(4,2,1);i<=n;i++)out.push([joinQ,mix(waist,top(joinQ),i/n)]);
    const crest=[];
    for(let i=1,n=Math.ceil(joinQ/lod(.03,.08,.22));i<=n;i++){const q=joinQ*(1-i/n);crest.push([q,top(q)])}
    out.push(...crest);
    // 下緣與上緣依弦高簡化，但保留四個角。
    return dedupe([...out,...cuts.flat()]);
  };
  // 沿著由中線走到輪拱的折線，把外框分成下半與上半；折線末端會落在輪拱上。
  const split=(name,path)=>{
    const f=frame(name),[,h]=path.at(-1),k=skins[name],from=k.qOf(abs(d.wh[k.end>0?0:1][2])+lip)*.97;
    const n=f.findIndex(([q,y],i)=>i&&q>from&&f[i-1][1]<h&&y>=h);
    const [a,b]=f[n-1],[c,e]=f[n],t=(h-b)/(e-b),end=[mix(a,c,t),h],cut=[...path.slice(0,-1),end];
    return {low:[...f.slice(0,n),...[...cut].reverse()],high:[end,...f.slice(n)],cut};
  };
  const dedupe=p=>p.filter(([q,h],i)=>{const [a,b]=p[(i+p.length-1)%p.length];return hypot(q-a,h-b)>1e-5});
  // 蓋板：外緣沿用外皮的上緣取樣點。
  // 上緣圓角的點列與外框取樣點對齊，圓角範圍內不另外加點。
  const crestStep=lod(.03,.08,.22);
  const rollRows=name=>{
    const out=[],k=skins[name],last=k.qOf(spec[name].join),n=Math.ceil(last/crestStep);
    for(let i=1;i<=n;i++){
      const q=max(.0015,last*(1-i/n)),r=k.rim(q);if(r.into<.004)continue;
      for(const t of [0,.28,.52,.76])out.push([q,r.low+(r.down+r.into)*t-(t?0:.002)]);
      out.push([q,r.low-.03]);
    }
    return out;
  };
  const inRoll=name=>(q,h)=>{const r=skins[name].rim(q);return r.into>.004&&h>r.low-.012};
  const deck=(name,k)=>{
    const s=spec[name],skin=skins[name],end=skin.end,f=deckAt(end),lidQ=skin.qOf(s.lid);
    const loop=[];
    const border=frame(name).filter(([q,h])=>q<=lidQ+1e-6&&abs(h-(r=>r.into<1e-4?r.h:r.high)(skin.rim(q)))<1e-6);
    const qs=[...new Set([...border.map(([q])=>q),lidQ,0])].sort((a,b)=>b-a);
    for(const q of qs){const r=skin.rim(q),p=skin.place(q,r.into<1e-4?r.h:r.high);loop.push([p[0],abs(p[2])])}
    const inner=s.deckTo??s.lid,x0=rail(end*inner);
    for(let i=0,n=lod(9,6,3);i<=n;i++)loop.push([x0*i/n,inner]);
    if(inner<s.lid)for(let i=1,n=lod(5,3,2);i<n;i++){const z=mix(inner,s.lid,i/n);loop.push([rail(end*z),z])}
    const surf={point:(x,z)=>{
      const e=.002,y=f(x,z),a=(f(x+e,z)-f(max(0,x-e),z))/(x<e?x+e:2*e),b=(f(x,z+e)-f(x,z-e))/(2*e)*end,l=hypot(a,1,b);
      return {p:[x,y,z*end],n:[x<1e-6?0:-a/l,1/l,-b/l]};
    }};
    kit.panel(k??0,surf,[dedupe(loop)],{longest:lod(.24,.4,.9)});
    return surf;
  };
  // 兩段外皮之間的車側，下緣沿門檻與輪拱。
  const flank=(k,foot)=>{
    const a=spec.rear.join,b=spec.front.join,step=lod(.12,.2,.5),bottom=[],top=[];
    const [fz,rz]=[d.wh[0][2],d.wh[1][2]],n=lod(18,8,4),lo=foot??floor;
    const arc=(c,from,to)=>{for(let i=0;i<=n;i++){const z=c-lip*cos(PI*i/n);if(z>=from&&z<=to)bottom.push([z,spec.arch?max(arch(z),lo(z)):arch(z)])}};
    bottom.push([-a,arch(-a)]);arc(rz,-a+.004,9);
    const c0=spec.arch?1:0;
    for(let i=c0;i<=6-c0;i++){const z=mix(rz+lip+(i?0:1e-4),fz-lip-(i<6?0:1e-4),i/6);bottom.push([z,lo(z)])}
    arc(fz,-9,b-.004);bottom.push([b,arch(b)]);
    const tall=(z,s)=>s.tall?belt(z):belt(z);
    for(let i=1,m=joinRows(spec.front);i<=m;i++)top.push([b,mix(arch(b),tall(b,spec.front),i/m)]);
    for(let i=1,m=Math.ceil((a+b)/step);i<=m;i++){const z=mix(b,-a,i/m);top.push([z,belt(z)])}
    for(let i=1,m=joinRows(spec.rear);i<m;i++)top.push([-a,mix(belt(-a),arch(-a),i/m)]);
    const surf={joins:[b,-a],point:(z,y)=>{
      const e=.003,x=width0(z,y),p=(width0(z+e,y)-width0(z-e,y))/(2*e),q=(width0(z,y+e)-width0(z,y-e))/(2*e),l=hypot(1,p,q);
      const n=[1/l,-q/l,-p/l],k=g.waist?g.waist(z)*sat(1-(belt(z)-y)/.02):0;
      if(!k)return {p:[x,y,z],n};
      const w=g.waistNormal(z),r=n.map((v,i)=>mix(v,w[i],k)),m=hypot(...r);
      return {p:[x,y,z],n:r.map(v=>v/m)};
    }};
    // 腰線附近用順著折線的格子，折痕才不會被三角網切成鋸齒。
    const folds=[],rows=lod([-.055,-.028,-.011,-.0025,.0025,.011,.026],[-.03,0,.022],[0]);
    if(!far)for(const l of g.creases||[]){
      let run=[],best=[];
      for(let i=0;i<=90;i++){
        const z=mix(b-.05,-a+.05,i/90),y=l(z),e=.004;
        const ok=y-.07>max(lo(z),arch(z))&&y+.045<belt(z)&&folds.every(f=>f.line.every(p=>hypot(p[0]-z,p[1]-y)>.125));
        if(ok)run.push([z,y]);if(!ok||i===90){if(run.length>best.length)best=run;run=[]}
      }
      if(best.length>12)folds.push({line:best,rows,near:rows,step:.05});
    }
    kit.panel(k??0,surf,[dedupe([...bottom,...top])],{longest:lod(.42,.6,1.2),folds});
    return surf;
  };
  g.probe?.({skins,frame});
  return {kit,skins,deckAt,frame,deck,flank,rollRows,inRoll,split};
}
export {wrapSkin,outline,thin,inset,ccw,tessellate,mix,sat,smooth};
