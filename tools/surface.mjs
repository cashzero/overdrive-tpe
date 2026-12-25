// 車頭、車尾共用的曲面與三角網工具。
// 曲面以 (q,h) 為座標：q 從車身中線沿保桿外緣往側面量，h 是離地高度，單位都是公尺。
// 轉過轉角之後 q 直接接上車側，所以燈具、折線可以連續繞到葉子板。
const {abs,min,max,sin,cos,sqrt,hypot,PI,sign}=Math;
export const mix=(a,b,t)=>a+(b-a)*t,sat=t=>min(1,max(0,t)),smooth=t=>sat(t)**2*(3-2*sat(t));

// 依測站內插，斜率以前後站估算，不會在站與站之間過衝。
export function track(rows){
  const n=rows.length,d=rows.map((p,i)=>{
    if(!i||i===n-1)return 0;
    const a=(p[1]-rows[i-1][1])/(p[0]-rows[i-1][0]),b=(rows[i+1][1]-p[1])/(rows[i+1][0]-p[0]);
    return a*b<=0?0:2*a*b/(a+b);
  });
  d[0]=(rows[1][1]-rows[0][1])/(rows[1][0]-rows[0][0]);
  d[n-1]=(rows[n-1][1]-rows[n-2][1])/(rows[n-1][0]-rows[n-2][0]);
  return x=>{
    if(x<=rows[0][0])return rows[0][1];
    if(x>=rows[n-1][0])return rows[n-1][1];
    let i=0;while(rows[i+1][0]<x)i++;
    const [x0,y0]=rows[i],[x1,y1]=rows[i+1],h=x1-x0,t=(x-x0)/h,s=t*t*(3-2*t);
    return mix(y0,y1,s)+t*(1-t)*h*((1-t)*d[i]-t*d[i+1]);
  };
}

// 平面折線距離。回傳到線段的最短距離與所在側（左為正）。
export function sideOf(line,q,h){
  let best=9,side=1,along=0,run=0,at=0;
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,d]=line[i],l=hypot(c-a,d-b),t=sat(((q-a)*(c-a)+(h-b)*(d-b))/(l*l));
    const r=hypot(q-a-t*(c-a),h-b-t*(d-b));
    if(r<best-1e-9){best=r;side=(c-a)*(h-b)-(d-b)*(q-a)>=0?1:-1;at=run+t*l}
    run+=l;
  }
  along=at/run;
  return [best*side,along];
}
export const inside=(poly,q,h)=>{
  let r=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[c,d]=poly[j];
    if((b>h)!==(d>h)&&q<(c-a)*(h-b)/(d-b)+a)r=!r;
  }
  return r;
};
// 封閉輪廓的有號距離，內側為正。
export const within=(poly,q,h)=>{
  const d=abs(sideOf([...poly,poly[0]],q,h)[0]);
  return inside(poly,q,h)?d:-d;
};

// 控制點 [q,h] 之間走平滑曲線；[q,h,r] 是轉折點，r 為倒角半徑（0 為尖角）。
export function outline(pts,closed=true,step=.004){
  const n=pts.length,out=[],at=i=>pts[(i+n)%n],hard=p=>p.length>2;
  const spans=closed?n:n-1;
  const ends=[];
  // 先把轉折點換成倒角前後兩點。
  const list=[];
  for(let i=0;i<n;i++){
    const p=at(i);
    if(!hard(p)||!p[2]||!closed&&(!i||i===n-1)){list.push(p);continue}
    const a=at(i-1),b=at(i+1),la=hypot(a[0]-p[0],a[1]-p[1]),lb=hypot(b[0]-p[0],b[1]-p[1]);
    const r=min(p[2],la*.47,lb*.47);
    const u=[mix(p[0],a[0],r/la),mix(p[1],a[1],r/la)],v=[mix(p[0],b[0],r/lb),mix(p[1],b[1],r/lb)];
    const e=[...u,0],f=[...v,0];e.arc=[u,p,v];
    list.push(e,f);
  }
  const m=list.length,get=i=>closed?list[(i+m)%m]:list[min(m-1,max(0,i))];
  for(let i=0;i<(closed?m:m-1);i++){
    const p1=get(i),p2=get(i+1);
    if(p1.arc){
      const [u,p,v]=p1.arc,k=5;
      for(let j=0;j<k;j++){const t=j/k;out.push([(1-t)**2*u[0]+2*t*(1-t)*p[0]+t*t*v[0],(1-t)**2*u[1]+2*t*(1-t)*p[1]+t*t*v[1]])}
      continue;
    }
    const p0=hard(p1)?p1:get(i-1),p3=hard(p2)?p2:get(i+2),l=hypot(p2[0]-p1[0],p2[1]-p1[1]);
    // 兩端都是轉折點就是直線，不需要細分。
    const k=hard(p1)&&hard(p2)?max(1,Math.ceil(l/.06)):max(2,Math.ceil(l/step));
    const slope=(a,b,c,j)=>{
      const x=hypot(b[0]-a[0],b[1]-a[1]),y=hypot(c[0]-b[0],c[1]-b[1]);
      if(x<1e-9)return null;if(y<1e-9)return null;
      return ((b[j]-a[j])/x*y+(c[j]-b[j])/y*x)/(x+y);
    };
    for(let j=0;j<k;j++){
      const t=j/k,s=t*t*(3-2*t);
      out.push([0,1].map(c=>{
        const chord=(p2[c]-p1[c])/l;
        let a=slope(p0,p1,p2,c),b=slope(p1,p2,p3,c);
        if(a===null&&b===null)a=b=chord;else if(a===null)a=1.5*chord-.5*b;else if(b===null)b=1.5*chord-.5*a;
        return mix(p1[c],p2[c],s)+t*(1-t)*l*((1-t)*a-t*b);
      }));
    }
  }
  if(!closed)out.push(list[m-1].slice(0,2));
  return out;
}
// 依弦高簡化，低細節層用較大的誤差。
export function thin(line,tol,longest=.09,closed=true){
  const pts=closed?[...line,line[0]]:line,keep=[0];
  let i=0;
  while(i<pts.length-1){
    let j=i+1;
    while(j<pts.length-1){
      const a=pts[i],b=pts[j+1],l=hypot(b[0]-a[0],b[1]-a[1]);
      if(l>longest)break;
      let bad=false;
      for(let k=i+1;k<=j&&!bad;k++)bad=(l<1e-6?9:abs((b[0]-a[0])*(pts[k][1]-a[1])-(b[1]-a[1])*(pts[k][0]-a[0]))/l)>tol;
      if(bad)break;
      j++;
    }
    keep.push(j);i=j;
  }
  if(closed)keep.pop();
  return keep.map(k=>pts[k]);
}
const area=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2;
export const ccw=p=>area(p)<0?[...p].reverse():p;
// 往輪廓內側平移，角落以平均法線收邊。
export function inset(poly,d){
  const p=ccw(poly),n=p.length;
  return p.map((b,i)=>{
    const a=p[(i+n-1)%n],c=p[(i+1)%n],l=hypot(b[0]-a[0],b[1]-a[1])||1e-9,m=hypot(c[0]-b[0],c[1]-b[1])||1e-9;
    const u=[-(b[1]-a[1])/l,(b[0]-a[0])/l],v=[-(c[1]-b[1])/m,(c[0]-b[0])/m];
    const k=1/max(.45,1+u[0]*v[0]+u[1]*v[1]);
    return [b[0]+d*(u[0]+v[0])*k,b[1]+d*(u[1]+v[1])*k];
  });
}

// 只在曲率需要的地方加點的 Delaunay 三角網。surf(q,h) 回傳 {p,n}。
export function tessellate(loops,surf,{tol=.0012,bend=.16,least=.012,limit=6000,seeds=[],quiet=()=>false,guard=[],longest=.34}={}){
  // guard 內的邊已有相鄰面共用，任何點都不可落進邊的直徑圓，否則邊會被切開而露縫。
  const spans=guard.flatMap(l=>l.slice(1).map((b,i)=>{const a=l[i];return [(a[0]+b[0])/2,(a[1]+b[1])/2,hypot(b[0]-a[0],b[1]-a[1])/2*1.02]}));
  const free=(q,h)=>spans.every(([x,y,r])=>hypot(q-x,h-y)>r);
  const pts=[],tris=new Set(),cache=[];
  const point=(q,h)=>{pts.push([q,h]);cache.push(null);return pts.length-1};
  const at=i=>cache[i]??=surf(...pts[i]);
  const circle=(a,b,c)=>{
    const [ax,ay]=pts[a],bx=pts[b][0]-ax,by=pts[b][1]-ay,cx=pts[c][0]-ax,cy=pts[c][1]-ay,d=2*(bx*cy-by*cx);
    if(abs(d)<1e-16)return {a,b,c,x:0,y:0,r:Infinity};
    const e=bx*bx+by*by,f=cx*cx+cy*cy,x=(cy*e-by*f)/d,y=(bx*f-cx*e)/d;
    return {a,b,c,x:x+ax,y:y+ay,r:x*x+y*y};
  };
  const L=30;for(const [q,h] of [[-L,-L],[L,-L],[0,L]])point(q,h);
  tris.add(circle(0,1,2));
  const insert=i=>{
    const [q,h]=pts[i],edges=new Map();
    for(const t of tris){
      const dx=q-t.x,dy=h-t.y;
      if(dx*dx+dy*dy<t.r*(1+1e-11)){
        tris.delete(t);
        for(const [a,b] of [[t.a,t.b],[t.b,t.c],[t.c,t.a]]){
          const k=a<b?a*1e6+b:b*1e6+a;
          if(edges.has(k))edges.set(k,null);else edges.set(k,[a,b]);
        }
      }
    }
    const fresh=[];
    for(const e of edges.values())if(e){const t=circle(e[0],e[1],i);tris.add(t);fresh.push(t)}
    return fresh;
  };
  // 輪廓加入極小的位移，避免四點共圓。
  // 相鄰開孔共用的頂點只能放一次，重複點會讓邊永遠接不回來。
  const seen=new Map(),once=(q,h)=>{const k=Math.round(q*1e7)+','+Math.round(h*1e7);if(!seen.has(k))seen.set(k,point(q,h));return seen.get(k)};
  const rings=loops.map(l=>l.map(([q,h])=>once(q,h)).filter((v,i,r)=>v!==r[(i+r.length-1)%r.length]));
  const order=[...new Set(rings.flat())];
  for(let i=order.length-1,s=7;i>0;i--){s=s*16807%2147483647;const j=s%(i+1);[order[i],order[j]]=[order[j],order[i]]}
  for(const i of order)insert(i);
  const hasEdge=(a,b)=>{for(const t of tris){if((t.a===a||t.b===a||t.c===a)&&(t.a===b||t.b===b||t.c===b))return true}return false};
  const recover=()=>{
    for(const r of rings)for(let pass=0;pass<6;pass++){
      let added=false;
      const keys=new Set();
      for(const t of tris)for(const [a,b] of [[t.a,t.b],[t.b,t.c],[t.c,t.a]])keys.add(a<b?a*1e6+b:b*1e6+a);
      for(let i=0;i<r.length;i++){
        const a=r[i],b=r[(i+1)%r.length];
        if(keys.has(a<b?a*1e6+b:b*1e6+a))continue;
        if(hypot(pts[a][0]-pts[b][0],pts[a][1]-pts[b][1])<.002)continue;
        const m=point((pts[a][0]+pts[b][0])/2,(pts[a][1]+pts[b][1])/2);
        insert(m);r.splice(i+1,0,m);i++;added=true;
      }
      if(!added)break;
    }
  };
  recover();
  const boundary=()=>rings.map(r=>r.map(i=>pts[i]));
  let polys=boundary();
  const isIn=(q,h)=>{let c=0;for(const p of polys)if(inside(p,q,h))c++;return c%2===1};
  const keep=t=>{
    if(t.a<3||t.b<3||t.c<3)return false;
    if(t.in===undefined)t.in=isIn((pts[t.a][0]+pts[t.b][0]+pts[t.c][0])/3,(pts[t.a][1]+pts[t.b][1]+pts[t.c][1])/3);
    return t.in;
  };
  const clear=(q,h,d)=>{for(let i=3;i<pts.length;i++)if(abs(pts[i][0]-q)<d&&abs(pts[i][1]-h)<d&&hypot(pts[i][0]-q,pts[i][1]-h)<d)return false;return true};
  for(const [q,h,gap=.002] of seeds)if(isIn(q,h)&&free(q,h)&&clear(q,h,gap))insert(point(q,h));
  // 誤差看兩件事：平面三角形離曲面多遠、內插法線與實際法線差多少。
  const judge=t=>{
    if(t.err!==undefined)return;
    t.err=0;
    const A=at(t.a),B=at(t.b),C=at(t.c),P=[pts[t.a],pts[t.b],pts[t.c]],V=[A,B,C];
    for(const w of [[1/3,1/3,1/3],[.5,.5,0],[0,.5,.5],[.5,0,.5]]){
      const q=w[0]*P[0][0]+w[1]*P[1][0]+w[2]*P[2][0],h=w[0]*P[0][1]+w[1]*P[1][1]+w[2]*P[2][1];
      const s=surf(q,h),f=[0,1,2].map(c=>w[0]*V[0].p[c]+w[1]*V[1].p[c]+w[2]*V[2].p[c]),n=[0,1,2].map(c=>w[0]*V[0].n[c]+w[1]*V[1].n[c]+w[2]*V[2].n[c]);
      const len=hypot(...n)||1,gap=abs(s.p.reduce((x,v,c)=>x+(v-f[c])*s.n[c],0)),dot=s.n.reduce((x,v,c)=>x+v*n[c]/len,0);
      const e=max(gap/tol,sqrt(max(0,2-2*dot))/bend);
      if(e>t.err){t.err=e;t.at=[q,h]}
    }
    const side=max(hypot(P[0][0]-P[1][0],P[0][1]-P[1][1]),hypot(P[1][0]-P[2][0],P[1][1]-P[2][1]),hypot(P[2][0]-P[0][0],P[2][1]-P[0][1]));
    if(side>longest&&t.err<side/longest){t.err=side/longest;t.at=[(P[0][0]+P[1][0]+P[2][0])/3,(P[0][1]+P[1][1]+P[2][1])/3]}
  };
  for(let pass=0;pass<40&&pts.length<limit;pass++){
    const work=[];
    for(const t of tris)if(keep(t)){judge(t);if(t.err>1)work.push(t)}
    if(!work.length)break;
    work.sort((a,b)=>b.err-a.err);
    let done=0;
    for(const t of work.slice(0,max(24,work.length>>1))){
      if(!tris.has(t))continue;
      const [q,h]=t.at;
      if(!isIn(q,h)||quiet(q,h)||!free(q,h)||!clear(q,h,least)){t.err=0;continue}
      insert(point(q,h));done++;
      if(pts.length>=limit)break;
    }
    if(!done&&!work.some(t=>t.err>1))break;
  }
  recover();polys=boundary();
  for(const t of tris)t.in=undefined;
  const idx=[];
  for(const t of tris)if(keep(t)){
    const [a,b,c]=[t.a,t.b,t.c],s=(pts[b][0]-pts[a][0])*(pts[c][1]-pts[a][1])-(pts[b][1]-pts[a][1])*(pts[c][0]-pts[a][0]);
    if(abs(s)<1e-10)continue;
    idx.push(...(s>0?[a,b,c]:[a,c,b]).map(i=>i-3));
  }
  return {pts:pts.slice(3),idx,rings:rings.map(r=>r.map(i=>pts[i])),at:i=>at(i+3)};
}

// 從中線繞過轉角到車側的外皮。depth(h)、power(h) 是各高度的車端位置與轉角方正程度，
// deck(x,z) 是上緣蓋板的高度；上緣以圓角收進蓋板。
export function wrapSkin({end,start,depth,power,width,deck,top,press=()=>0,roll,ref=[.6]}){
  // 參考高度的弧長表，讓 q 接近實際公尺。
  const n0=power(ref[0]),d0=depth(ref[0])-start,w0=width(end*start,ref[0]);
  const table=[[0,0]];
  let last=null,run=0;
  const angle=t=>{const s=sin(t),c=cos(t),r=(s**n0+c**n0)**(-1/n0);return [w0*r*s,d0*r*c]};
  for(let i=0;i<=600;i++){
    const t=i/600*PI/2,p=angle(t);
    if(last)run+=hypot(p[0]-last[0],p[1]-last[1]);
    table[i]=[run,t];last=p;
  }
  const span=run;
  const theta=q=>{
    let a=0,b=600;
    while(b-a>1){const m=(a+b)>>1;if(table[m][0]<=q)a=m;else b=m}
    return mix(table[a][1],table[b][1],(q-table[a][0])/(table[b][0]-table[a][0]));
  };
  const flat=(q,h)=>{
    if(q>=span){const z=start-(q-span);return [width(end*z,h),h,z]}
    const t=theta(q),s=sin(t),c=cos(t),n=power(h),r=(s**n+max(c,0)**n)**(-1/n);
    const z=start+(depth(h)-start)*r*c;
    return [width(end*z,h)*r*s,h,z];
  };
  const wall=(q,h)=>{
    const s=q<0?-1:1;q=abs(q);
    const p=flat(q,h),d=press(q,h,p);
    const e=.002,a=flat(max(0,q-e),h),b=flat(q+e,h),l=hypot(b[0]-a[0],b[2]-a[2])||1;
    const nx=-(b[2]-a[2])/l,nz=(b[0]-a[0])/l;
    return [s*(p[0]+d*nx),h,p[2]+d*nz,s*nx,nz];
  };
  const qOf=z=>span+start-abs(z),rims=new Map();
  const rim=q=>{
    const k=Math.round(abs(q)*1e6);
    if(rims.has(k))return rims.get(k);
    let h=top?.(abs(q))??NaN;
    if(!(h>0)){h=.9;for(let i=0;i<12;i++){const p=wall(abs(q),h);h=mix(h,deck(p[0],p[2]),.8)}}
    const [down,into]=roll(abs(q));
    const r={h,down,into,low:h-down,high:h+into};
    rims.set(k,r);return r;
  };
  const place=(q,h)=>{
    const r=rim(q);
    if(r.into<1e-4||h<=r.low){const p=wall(q,min(h,r.h));return [p[0],p[1],p[2]*end]}
    const t=sat((h-r.low)/(r.down+r.into)),a=wall(q,r.low),c=wall(q,r.h);
    const bx=c[0]-c[3]*r.into,bz=c[2]-c[4]*r.into,b=[bx,deck(abs(bx),bz),bz];
    const o=[0,1,2].map(i=>(1-t)**2*a[i]+2*t*(1-t)*c[i]+t*t*b[i]);
    return [o[0],o[1],o[2]*end];
  };
  const point=(q,h)=>{
    const e=.0012,p=place(q,h),r=rim(q);
    const hi=min(h+e,r.into<1e-4?r.h:r.high),lo=hi-2*e;
    const a=place(q+e,h),b=place(q-e,h),c=place(q,hi),d=place(q,lo);
    const u=a.map((v,i)=>v-b[i]),v=c.map((v,i)=>v-d[i]);
    let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    // 對稱折線在中線有轉折，橫向分量在 6 公分內平順歸零，反光才不會出現直紋。
    if(q<.06)n[0]*=smooth(q/.06);
    const l=hypot(...n)*end;
    return {p,n:n.map(x=>x/l)};
  };
  // 上緣之後繼續往內走到蓋板上，供橫跨兩者的板縫使用。
  const reach=(q,h)=>{
    const r=rim(q),m=h-r.high;if(m<=0)return place(q,h);
    const c=wall(q,r.h),x=c[0]-c[3]*(r.into+m),z=c[2]-c[4]*(r.into+m);
    return [x,deck(abs(x),z),z*end];
  };
  const over={end,span,rim,point(q,h){
    const e=.0015,p=reach(q,h),u=reach(q+e,h).map((v,i)=>v-reach(q-e,h)[i]),d=reach(q,h-2*e),v=reach(q,h+e).map((v,i)=>v-d[i]);
    const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...n)*end;
    return {p,n:n.map(x=>x/l)};
  }};
  // 俯視折線 [x,|z|] 由蓋板往車端逐點反求 (q,h)，走到圓角下半部為止。
  const trail=plan=>{
    let q=qOf(plan[0][1]),h=rim(q).high+.1;const out=[];
    for(const [x,z] of plan){
      let ok=false;
      for(let i=0;i<50;i++){
        const at=(q,h)=>{const p=reach(q,h);return [p[0]-x,p[2]*end-z]},e=2e-4,r=at(q,h),a=at(q+e,h),b=at(q,h+e);
        if(hypot(...r)<2e-4){ok=true;break}
        const m=[(a[0]-r[0])/e,(b[0]-r[0])/e,(a[1]-r[1])/e,(b[1]-r[1])/e],D=m[0]*m[3]-m[1]*m[2];
        const dq=(r[0]*m[3]-r[1]*m[1])/D,dh=(r[1]*m[0]-r[0]*m[2])/D,k=min(1,.02/hypot(dq,dh));q-=dq*k;h-=dh*k;
      }
      const r=rim(q);if(!ok||h<r.low+(r.down+r.into)*.3)break;
      out.push([q,h]);
    }
    return out;
  };
  return {place,point,rim,over,trail,span,start,end,wall,qOf};
}
