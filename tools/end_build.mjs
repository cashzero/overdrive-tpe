// 以資料描述的車頭、車尾。每台車只提供由照片反推的 (q,h) 輪廓與零件清單，
// 開孔合併、塗裝分界、折面與三個細節層都在這裡處理。座標定義見 surface.mjs。
import {track,sat,smooth,mix,sideOf,within,inside,outline,thin,tessellate} from './surface.mjs';
import {optic,compactOptic} from './optics.mjs';
import {crest} from './crest.mjs';
const {abs,min,max,sin,cos,PI,hypot}=Math;

// 具名材質：[近看, 中景, 遠景]。中、遠景不可使用 20 號以上的材質。
const flat=(r,g,b)=>[[r,g,b,31],[r,g,b,3],[r,g,b,3]];
const turnFar=[.5,.5,-1,8];
const mats={
  paint:[0,0,0],chrome:[2,2,2],satin:[27,2,9],alloy:[9,9,9],gun:[10,10,10],glass:[1,1,1],
  dark:[[.004,.005,.007,3],[.004,.005,.007,3],[.004,.005,.007,3]],
  clad:[[.029,.035,.041,3],[.029,.035,.041,3],[.029,.035,.041,3]],
  silver:[[.40,.42,.44,3],[.40,.42,.44,3],[.40,.42,.44,3]],
  black:[[.006,.007,.009,31],1,1],gloss:[[.017,.019,.022,31],1,1],smoke:[[.012,.012,.014,31],1,1],
  grey:flat(.055,.06,.068),steel:flat(.20,.21,.23),
  clear:[[.30,.32,.34,31],9,9],white:flat(.62,.64,.66),
  red:[[.19,.004,.006,31],[.26,.005,.008,3],[.26,.005,.008,3]],
  wine:[[.085,.003,.005,31],[.11,.004,.006,3],[.11,.004,.006,3]],
  tail:[5,5,5],drl:[18,18,18],head:[4,4,4],turn:[turnFar,turnFar,turnFar],amber:[[.42,.13,.012,31],8,8],stop:[19,19,19],
  blue:flat(.010,.03,.16)
};
const wallOf={tail:[.16,.003,.004,31],drl:[.20,.215,.23,31],chrome:2,satin:27};

// ───────── 多邊形布林運算 ─────────
let Lib;
export const useClipper=lib=>{Lib=lib};
const SCALE=2e7;
function clip(kind,a,b){
  if(!a.length)return [];
  if(!b.length&&kind!=='or')return kind==='and'?[]:a;
  const C=Lib,c=new C.Clipper(C.Clipper.ioPreserveCollinear),io=r=>r.map(([q,h])=>({X:Math.round(q*SCALE),Y:Math.round(h*SCALE)}));
  // 開孔一律轉成逆時針，避免描點方向不同而互相抵銷。
  const turn=r=>{const x=io(r);if(!C.Clipper.Orientation(x))x.reverse();return x};
  if(kind==='or')c.AddPaths([...a,...b].map(turn),C.PolyType.ptSubject,true);
  else{
    // 開孔略微越過中線，外框的中線邊才會真的被切開。
    // 用加點的方式越過，斜線與中線的交點才不會偏移而露縫。
    const past=b.map(r=>r.flatMap(([q,h],i)=>{
      const on=j=>abs(r[(j+r.length)%r.length][0])<1e-6;if(!on(i))return [[q,h]];
      const a=on(i-1),z=on(i+1),out=[-.02,h];return a&&z?[out]:a?[out,[0,h]]:z?[[0,h],out]:[[0,h]];
    }));
    c.AddPaths(a.map(io),C.PolyType.ptSubject,true);c.AddPaths(past.map(turn),C.PolyType.ptClip,true);
  }
  const out=new C.Paths(),T=C.ClipType,F=C.PolyFillType;
  c.Execute({or:T.ctUnion,not:T.ctDifference,and:T.ctIntersection}[kind],out,kind==='or'?F.pftNonZero:F.pftEvenOdd,F.pftNonZero);
  return out.map(r=>r.map(p=>[p.X/SCALE,p.Y/SCALE])).map(tidy).filter(r=>r.length>2&&abs(area(r))>2e-6);
}
const tidy=r=>r.filter(([q,h],i)=>{const [a,b]=r[(i+r.length-1)%r.length];return hypot(q-a,h-b)>2e-6});
const area=r=>r.reduce((s,[a,b],i)=>{const [c,d]=r[(i+1)%r.length];return s+a*d-c*b},0)/2;
const isIn=(rings,q,h)=>rings.reduce((n,r)=>n+(inside(r,q,h)?1:0),0)%2===1;

// 沒有指定圓角的點，轉折夠急就當成小圓角的硬邊，其餘以平滑曲線通過。
const corners=(p,closed)=>p.map((x,i)=>{
  if(closed&&abs(x[0])<1e-9)return [0,x[1],0];
  if(x.length>2||!closed&&(!i||i===p.length-1))return x;
  const a=p[(i+p.length-1)%p.length],b=p[(i+1)%p.length],u=[x[0]-a[0],x[1]-a[1]],v=[b[0]-x[0],b[1]-x[1]],l=hypot(...u)*hypot(...v)||1;
  return (u[0]*v[0]+u[1]*v[1])/l<.82?[...x,min(.04,max(.006,.3*min(hypot(...u),hypot(...v))))]:x;
});

// ───────── 折面 ─────────
const table=v=>typeof v==='number'?()=>v:typeof v==='function'?v:track(v);
const ease={line:t=>t,round:t=>1-(1-t)**2,soft:t=>smooth(t)};
// 由中線起算的折線往另一側鏡射一段，中線兩邊的距離才會連續。
// 折線只需保留轉折點，距離計算會快很多。
const fine=(p,step)=>thin(outline(mirrored(p),false,step),.0004,.6,false);
const mirrored=p=>abs(p[0][0])<1e-9?[...p.slice(1,4).reverse().map(([q,h,...r])=>[-q,h,...r]),p[0],...p.slice(1)]:p;
export function relief(f){
  // step：折線一側整面高低差；dent：封閉範圍內的凹陷；crease：沿線的稜；bump：局部鼓起。
  const fade=o=>{
    const a=o.fq&&track([[o.fq[0],0],[o.fq[1],1]]),b=o.fh;
    return (q,h)=>(o.fq?smooth((q-o.fq[0])/(o.fq[1]-o.fq[0])):1)*(b?smooth((h-b[0])/(b[1]-b[0])):1);
  };
  const list=[];
  for(const o of f.steps||[]){
    const l=fine(o.l,.02),d=table(o.d),e=ease[o.ease||'line'],w=o.w??.024,s=o.up?1:-1,k=fade(o),far=max(...l.map(p=>p[0]));
    // 折線末端以外沒有明確的內外側，先收到零。
    const end=far>.05?q=>1-smooth((q-far+.09)/.09):()=>1;
    list.push((q,h)=>{if(q>=far)return 0;const t=sideOf(l,q,h)[0]*s;return t<=0?0:d(q)*e(sat(t/w))*k(q,h)*end(q)});
  }
  for(const o of f.dents||[]){
    const bowl=o.fold===false,half=fine(o.l,.014),back=half.map(([q,h])=>[-q,h]).reverse(),l=bowl?[...half,...back,half[0]]:half,poly=bowl?l.slice(0,-1):[...l,...(o.close||[])],d=table(o.d),e=ease[o.ease||(o.fold===false?'soft':'round')],w=(o.w??.028)*(o.fold===false?1.5:1),k=fade(o);
    const q0=min(...poly.map(p=>p[0])),q1=max(...poly.map(p=>p[0])),h0=min(...poly.map(p=>p[1])),h1=max(...poly.map(p=>p[1]));
    list.push((q,h)=>q<q0||q>q1||h<h0||h>h1||!inside(poly,q,h)?0:-d(q)*e(sat(abs(sideOf(l,q,h)[0])/w))*k(q,h));
  }
  for(const o of f.creases||[]){
    const l=fine(o.l,.02),d=table(o.d),w=o.w??.03,k=fade(o);
    list.push((q,h)=>{const t=sideOf(l,q,h)[0]/w;return abs(t)>2.6?0:d(q)*Math.exp(-t*t)*k(q,h)});
  }
  for(const o of f.bumps||[])list.push((q,h)=>{const a=(q-o.at[0])/o.r[0],b=(h-o.at[1])/o.r[1],r=a*a+b*b;return r>7?0:o.d*Math.exp(-r)});
  return (q,h)=>list.reduce((s,g)=>s+g(q,h),0);
}

// ───────── 單一車端 ─────────
export const drawEnd=(...a)=>build(...a);
function build(c,name,f){
  const {kit,skins,deck,d,patch,label,plate,oval,line,deckAt,windowMat}=c,{hi,far,lod,up,M}=kit,skin=skins[name],end=skin.end;
  const L=(p,closed=true,o)=>kit.line(corners(p,closed),{closed,...o});
  const mat=k=>typeof k==='string'?mats[k][hi?0:far?2:1]:k??0;
  // 兩端都在中線上的描線以中線封口，其餘頭尾相接。
  const isOpen=p=>abs(p[0][0])<1e-9&&abs(p.at(-1)[0])<1e-9;
  const ring=o=>{const a=abs(o[0][0])<1e-9,b=abs(o.at(-1)[0])<1e-9,p=a===b?o:a?[...o,[0,o.at(-1)[1]]]:[[0,o[0][1]],...o];return ringOf(p)};
  const ringOf=p=>isOpen(p)?L(p.map((x,i)=>i&&i<p.length-1?x:[0,x[1],0]),false):L(p);
  const parts=(f.parts||[]).filter(p=>!(p.hi&&!hi)&&!(p.near&&far));
  const holes=parts.filter(p=>p.hole!==false&&(p.lamp||p.mouth||p.hole)).map(p=>ring(p.lamp||p.mouth||p.pan)).map(p=>f.foot?p.map(([q,h])=>[q,h<table(f.foot)(q)+.014?table(f.foot)(q)-.05:h]):p);
  if(f.glass)holes.push(ring(f.glass.out));
  const open=clip('or',holes,[]);
  const outer=[c.frame(name)],bands=(f.bands||[]).map(b=>{
    if(b.p)return {...b,area:[ring(b.p)]};
    const l=L(b.l,false),a=l[0],z=l.at(-1);
    return {...b,edge:fine(b.l,.02),area:[[...l,[z[0]+1.2,z[1]],[z[0]+1.2,-1],[a[0],-1]]]};
  });
  // 貼到保桿下緣的飾板往下多畫一點再裁齊，避免留下極細的烤漆邊。
  const footAt=f.foot&&table(f.foot),under=p=>footAt?p.map(([q,h])=>[q,h<footAt(q)+.014?footAt(q)-.05:h]):p,trimmed=p=>footAt&&p.some(([q,h])=>h<footAt(q)+.014)?clip('and',[under(p)],outer):[p];
  // 折線帶：沿折線排成固定格子，自由三角網只負責帶外。
  const region=(k,rings,o={})=>{
    const off=typeof o.off==='function'?o.off:()=>o.off??0,base=o.skin||skin;
    const surf=o.off===undefined?base.point:(q,h)=>{const v=base.point(q,h);return {p:kit.lift(v,off(q,h)),n:v.n}};
    const guard=[],taken=[];
    if(!far)for(const g of o.folds||[]){
      const path=thin(outline(g.l,false,.006),hi?.0009:.003,hi?min(g.step??.04,.018):.12,false),rows=hi?g.rows??[-.022,-.010,-.003,.004,.013]:[-.022,.006];
      const shifted=rows.map(x=>kit.shift(path,x));
      for(const r of shifted)for(const i of [0,path.length-1])if(abs(path[i][0])<1e-6)r[i][0]=0;
      const free=(q,h)=>{const x=max(q,.004);if(!isIn(rings,x,h))return false;for(const r of [...rings,...taken])for(let i=0;i<r.length;i++){
        const [a,b]=r[i],[u,v]=r[(i+1)%r.length];if(abs(a)<1e-6&&abs(u)<1e-6)continue;
        const m=hypot(u-a,v-b)**2||1e-12,t=sat(((q-a)*(u-a)+(h-b)*(v-b))/m);if(hypot(q-a-t*(u-a),h-b-t*(v-b))<.005)return false}
        return !taken.some(r=>inside(r,q,h))};
      const ok=path.map((_,i)=>shifted.every(r=>free(...r[i])));
      for(let i=0;i<path.length;){
        if(!ok[i]){i++;continue}
        let j=i;while(j+1<path.length&&ok[j+1])j++;
        if(j-i>=2){
          const cut=shifted.map(r=>r.slice(i,j+1)),n=j-i+1,back=[...cut].reverse();
          const loop=[...cut[0],...cut.slice(1,-1).map(r=>r[n-1]),...[...cut.at(-1)].reverse(),...back.slice(1,-1).map(r=>r[0])];
          const pts=cut.flat().map(x=>({...surf(...x),q:x})),idx=[];
          for(let b=0;b<cut.length-1;b++)for(let a=0;a<n-1;a++){const m=b*n+a;idx.push(m,m+1,m+n,m+1,m+n+1,m+n)}
          kit.emit(pts.length,(i,s)=>({...pts[i],a:kit.paint(k,...pts[i].q,s,pts[i].p)}),idx);
          taken.push(loop);guard.push([...loop,loop[0]]);
        }
        i=j+1;
      }
    }
    if(taken.length)rings=clip('not',rings,taken);
    for(const at of skin.joins)for(const r of rings)r.forEach((b,i)=>{const a=r[(i||r.length)-1];if(abs(a[0]-at)<1e-6&&abs(b[0]-at)<1e-6)guard.push([a,b])});
    if(!rings.length)return;
    const m=tessellate(rings,surf,{...kit.fit,...o,seeds:hi&&o.seeds||[],guard});
    kit.emit(m.pts.length,(i,s)=>({...m.at(i),a:kit.paint(k,...m.pts[i],s,m.at(i).p)}),m.idx);
  };
  const folds=[...(f.steps||[]),...(f.dents||[]),...(f.creases||[])].filter(o=>o.fold!==false).map(o=>({
    l:(Array.isArray(o.fold)?o.fold:o.l).filter(p=>p[0]>=0),rows:o.rows??(o.w<.02?undefined:[-(o.w??.026)*(o.up?.25:1),-(o.w??.026)*(o.up?.1:.45),-.0035,.0045,(o.w??.026)*(o.up?1:.4)]),step:o.step}));
  const quiet=c.inRoll(name),seeds=c.rollRows(name);
  let rest=clip('not',outer,open);
  const areas=[];
  for(const b of bands){
    const mine=clip('and',rest,b.area);rest=clip('not',rest,b.area);
    areas.push({k:mat(b.k),rings:mine,edge:b.edge,dh:-.006,off:b.off});
  }
  areas.push({k:f.base?mat(f.base):0,rings:rest,edge:bands.find(b=>b.edge)?.edge,dh:.006});
  for(const a of areas)region(a.k,a.rings,{folds,quiet,seeds,off:a.off,skin:a.edge&&f.soft!==true?kit.oneSide(skin,a.edge,a.dh):undefined});
  deck(name);
  // 開孔翻邊：依外側是哪一種板件決定材質。
  if(hi)for(let r of open){
    if(area(r)<0)r=[...r].reverse();
    const n=r.length,tag=r.map((a,i)=>{
      const b=r[(i+1)%n],l=hypot(b[0]-a[0],b[1]-a[1]),x=(a[0]+b[0])/2+.003*(b[1]-a[1])/l,y=(a[1]+b[1])/2-.003*(b[0]-a[0])/l;
      if(abs(a[0])<1e-6&&abs(b[0])<1e-6)return -1;return areas.findIndex(z=>isIn(z.rings,x,y));
    });
    const sweep=(k,p,closed)=>{
      kit.sweep(k,skin,p,[[0,0,0],[.0012,.0013,.55],[.0018,.0075,.95]],{closed});
      kit.sweep(mat('dark'),skin,p,[[.0016,.0065,0],[.0085,.0078,0]],{closed});
    };
    if(tag.every(t=>t===tag[0])){if(tag[0]>=0)sweep(areas[tag[0]].k,r,true);continue}
    const from=tag.findIndex((t,i)=>t!==tag[(i+n-1)%n]);
    for(let i=0;i<n;){const t=tag[(from+i)%n];let j=i;while(j<n&&tag[(from+j)%n]===t)j++;
      if(t>=0)sweep(areas[t].k,Array.from({length:j-i+1},(_,m)=>r[(from+i+m)%n]),false);i=j}
  }
  // ── 零件 ──
  const size=p=>{const q=p.map(a=>a[0]),h=p.map(a=>a[1]),q0=min(...q),h0=min(...h),w=max(...q)-q0||1,t=max(...h)-h0||1;return [q=>sat((q-q0)/w),h=>sat((h-h0)/t)]};
  // 到輪廓的距離要忽略中線那一邊。
  const depthIn=p=>{const l=isOpen(p)?[[-p[1][0],p[1][1]],...p,[-p.at(-2)[0],p.at(-2)[1]]]:[...p,p[0]];return (q,h)=>abs(sideOf(l,q,h)[0])};
  const silverLens=[.18,.21,.24,3];
  const cellMat=(k,p)=>{
    const [u,v]=size(p);
    // 藏在飾板下的光條往下照亮的反射面，三層共用同一個漸層。
    if(k==='glow')return (q,h)=>[u(q),v(h),1,5];
    if(k==='head')return (q,h)=>[u(q),v(h),d.bike?7:14,4];
    if(k==='tail'||k==='drl')return (q,h)=>[u(q),v(h),-1,mats[k][0]];
    if(!hi)return {turn:turnFar,rev:silverLens,silver:silverLens,prism:mat('red'),amber:8}[k]??mat(k);
    return {turn:(q,h)=>[.5,v(h),-7,22],rev:(q,h)=>[.5,.6+.4*v(h),5,32],silver:(q,h)=>[.4,.2+.5*v(h),7,32],
      prism:(q,h)=>[q*6,h*8,0,21],amber:(q,h)=>[u(q),v(h),1,22]}[k]??mat(k);
  };
  for(const o of parts){
    const n=o.z??0;
    if(o.lamp){
      const p=ring(o.lamp),inner=hi&&!isOpen(p)?kit.inset(p,.0032):p,deep=o.deep??.016,dist=depthIn(inner);
      region(!hi&&o.k==='clear'?silverLens:mat(o.k||'smoke'),[inner],{off:hi?(q,h)=>-(.0022+deep*smooth(dist(q,h)/(o.soft??.018))):.002,tol:o.tol??.003,bend:.5});
    }else if(o.tube){
      const [a,b]=o.tube,k=o.k||'tail';
      const m=(k==='tail'||k==='drl')?(u,v)=>[u,v,-1,mats[k][0]]:mat(k);
      // 車流省去燈座凹槽，導光條要排在飾板之前，沿車頭轉角縮短取樣間距。
      kit.strip(m,skin,a,b,{off:up(o.off??-.0075,n+2),maxSpan:lod(.07,.082,.18),crown:o.crown??.003,wall:o.wall===0?undefined:[wallOf[k]??mat('dark'),.0185]});
    }else if(o.bar){
      const [a,b]=o.bar,k=o.k||'chrome',off=o.off??.003;
      kit.strip(mat(k),skin,a,b,{off:up(off,n),crown:o.crown??.004,wall:[wallOf[k]??mat(k),max(.004,-off+.012)],across:o.across&&lod(...o.across)});
    }else if(o.cell){
      if(far&&!o.far&&!['tail','turn','amber','prism','glow'].includes(o.k))continue;
      // 商用車以圓形燈格描述大燈。從未簡化的燈格取得前後層共用的中心。
      if(!hi&&o.k==='head'&&!d.bike){
        const xs=o.cell.map(p=>p[0]),ys=o.cell.map(p=>p[1]);
        const x=(min(...xs)+max(...xs))/2,y=(min(...ys)+max(...ys))/2;
        compactOptic(kit,skin,x,y,max(...xs)-x,max(...ys)-y,'lens',true,max(1,n));
        continue;
      }
      const p=ring(o.cell),off=o.off??-.008;
      region(cellMat(o.k,p),[p],{off:up(off,n+(['tail','turn','amber','drl','glow'].includes(o.k)?1:0)),tol:o.tol??.003,bend:.5});
      if(hi&&!isOpen(p)&&o.wall!==0)kit.sweep(mat(o.k==='tail'||o.k==='prism'?'wine':'grey'),skin,p,[[0,-off,-.6],[-.0012,-off+.0095,-.95]]);
    }else if(o.pan){
      const p=ring(o.pan),off=o.hole?hi?o.off??-.002:o.off>.002?.004:.001:up(o.off??.003,n);
      const deep=o.deep,dist=deep&&depthIn(p);
      region(mat(o.k),trimmed(p),{off:hi&&deep?(q,h)=>off-deep*smooth(dist(q,h)/(o.soft??.02)):off,tol:.003,bend:.4});
      if(hi&&!o.hole&&off>.002&&!isOpen(p))kit.sweep(mat(o.k),skin,p,[[0,-off,-.5],[-.001,.001,-.95]]);
    }else if(o.mouth){
      const p=ring(o.mouth),dist=depthIn(p),deep=o.deep??.045;
      region(mat('dark'),[p],{off:hi?(q,h)=>-(.004+deep*smooth(dist(q,h)/.03)):-.002,tol:.01,bend:9});
      const spans=h=>{const x=[];for(let i=0;i<p.length;i++){const [a,b]=p[i],[u,v]=p[(i+1)%p.length];if(abs(a)<1e-6&&abs(u)<1e-6)continue;if((b>h)!==(v>h))x.push(a+(u-a)*(h-b)/(v-b))}
        x.sort((a,b)=>a-b);if(x.length%2)x.unshift(0);return x};
      if(o.mesh&&hi)region(o.mesh==='hex'?(q,h)=>[q*(o.scale??1),h*(o.scale??1),-1,29]:(q,h)=>[q,h,0,28],[p],{off:o.meshOff??-.016,tol:.004,bend:.6});
      const bars=o.bars||(o.mesh&&!hi?{n:lod(0,5,2),k:'grey',w:.010}:null);
      if(bars){
        const hs=p.map(a=>a[1]),lo=min(...hs),top=max(...hs),count=typeof bars.n==='number'?lod(bars.n,Math.ceil(bars.n*.6),min(3,Math.ceil(bars.n*.34))):0,m=mat(bars.k||'grey'),w=bars.w??.012,at=bars.at?.02:0;
        const heights=bars.at&&hi?bars.at:Array.from({length:count||bars.at?.length||0},(_,i)=>mix(lo,top,(i+.55)/(count||bars.at.length)));
        for(const h of heights){
          const x=spans(h),rise=bars.rise??0;
          for(let i=0;i+1<x.length;i+=2){
            const a=x[i],b=x[i+1]-.004;if(b-a<.03)continue;
            const path=L(Array.from({length:4},(_,j)=>{const q=mix(a,b,j/3);return [q,h+rise*q]}),false,{longest:lod(.12,.25,.5)}),y=o.barOff??.012;
            kit.sweep(m,skin,path,hi?[[0,y+.008,-.55],[w*.36,y,0],[w*.78,y+.0015,.45],[w,y+.024,.8]]:[[0,-.004,0],[w*.9,-.006,.2]],{closed:false});
          }
        }
      }
    }else if(o.proj){
      const [q,h]=o.proj,[rx,ry]=o.r||[.034,.03],y=o.off??-.012;
      if(!hi){
        if(!far||o.main)compactOptic(kit,skin,q,h,rx,ry,o.k,!!o.main);
        continue;
      }
      for(const s of [-1,1]){
        const face=(a,b,z)=>{const v=skin.point(a,b);return [s*(v.p[0]+z*v.n[0]),v.p[1]+z*v.n[1],v.p[2]+z*v.n[2]]},dir=[s*.5,0,end];
        optic(patch,face,dir,q,h,rx,ry,y,o.k||'lens',o.seg??(o.k==='matrix'?12:20));
      }
    }else if(o.seam){
      kit.seam(skin,corners(o.seam,false),{side:o.side?1:0,...o.o});
    }else if(o.groove){
      if(!far)kit.ribbon(mat(o.k||'dark'),skin,L(o.groove,false),lod(o.w??.0055,max(.008,o.w??0),0),{off:hi?o.off??-.0015:up(0,1)});
    }else if(o.reflector){
      const ref=L(o.reflector.map(([q,h,r=.004])=>[q,h,r]),true,{longest:lod(.035,.2,.5)}),[u,v]=size(ref),dist=depthIn(ref),mid=ref.reduce((s,p)=>[s[0]+p[0]/ref.length,s[1]+p[1]/ref.length],[0,0]);
      region(hi?(q,h)=>[u(q),v(h),0,21]:[.30,.006,.009,3],[ref],{off:hi?(q,h)=>.0095+.0018*sat(dist(q,h)/.01):up(0),tol:hi?.0012:.003,seeds:[...ref.filter((_,i)=>i%2).map(p=>[mix(p[0],mid[0],.55),mix(p[1],mid[1],.55)]),mid]});
      if(hi)kit.sweep(mat('dark'),skin,ref,[[0,-.0095,-.6],[-.002,.003,-.9]]);
    }else if(o.sensor){
      if(hi)for(const [q,h] of o.sensor)for(const [k,r,y] of [[mat('grey'),.0112,.001],[mat(o.k||'paint'),.0092,.0016]])region(k,[kit.disc(q,h,r,12)],{off:y,tol:.01});
    }else if(o.pipe){
      if(far)continue;
      const [q,h,rx,ry=rx]=o.pipe,out=o.out??.02,v=skin.point(q,h);
      for(const s of [-1,1]){
        const seg=lod(28,12,6),e=o.e??1,at=(u,r,z)=>[s*v.p[0]+rx*r*Math.sign(cos(2*PI*u))*abs(cos(2*PI*u))**e,h+ry*r*Math.sign(sin(2*PI*u))*abs(sin(2*PI*u))**e,v.p[2]+end*z];
        const tube=(k,r0,z0,r1,z1,dir=[0,0,end])=>patch(k,seg,1,(u,t)=>at(u,mix(r0,r1,t),mix(z0,z1,t)),dir);
        tube(mat(o.k||'chrome'),1,-.10,1,out-.004,[0,0,end]);tube(mat(o.k||'chrome'),1,out-.004,.95,out);tube(mat(o.k||'chrome'),.95,out,.88,out-.003);
        tube(mat('gun'),.88,out-.003,.84,out-.09);tube(mat('dark'),.84,out-.06,0,out-.06);
      }
    }else if(o.fins){
      if(!far)for(const q of o.fins)kit.panel(mat(o.k||'dark'),skin,[L([[q-.006,o.h[0],0],[q+.006,o.h[0],0],[q+.004,o.h[1],0],[q-.004,o.h[1],0]])],{off:o.off??.018});
    }else if(o.badge){
      const [q0,q1,h0,h1]=o.badge;
      // 貼圖格為 6:1、字置中；照實車車標的字高約 3 公分、字形略寬。
      const mid=(q0+q1)/2,w=(o.w??.31)*Math.sign(q1-q0);
      if(!far)kit.decal(skin,(u,v)=>[mid+w*(u-.5),(h0+h1)/2+(v-.5)*(o.tall??.050)+(o.rise??0)*(u-.5)],(u,v)=>[u,v,31,16],up(.0065),24);
    }
  }
  if(f.glass)rearGlass(c,f,mat,ring,L);
  if(f.foot)kit.apron(mat('dark'),skin,c.footOf(name),f.under?.[0]??.32,f.under?.[1]??.025,f.under?.[2]??0);
  if(f.plate){
    const [y,out=.003]=[].concat(f.plate),zs=[-.075,-.04,0,.035,.07].flatMap(t=>[0,.1,.17].map(q=>skin.point(q,y+t).p[2]*end));
    const z=max(...zs)-(f.platePress??0)+out-.009;
    // 遠景的車身較粗，車牌往外推一點才不會被吃掉，但不超出車長。
    plate(end,y,end*(far?max(z,min(z+.022,d.hz-.022)):z),false);
  }
  if(f.crest){
    const [y,rx,ry,o=.003]=f.crest,z=end*max(...[-.8,-.4,0,.4,.8].map(t=>end*skin.point(0,y+t*ry).p[2]))+end*o;
    if(hi)crest({patch:end>0?patch:c.turned(z),label:end>0?label:(r,x,a,b,w,h)=>label(r,x,a,2*z-b,w,h,-1),d},y,z,[rx,ry],32);
    else if(!far){oval(mat('dark'),0,y,z-end*.004,rx,ry,.012);label(6,0,y,z+end*.0105,rx*1.98,ry*1.98,end)}
  }
}
// 掀背車後窗、雨刷與尾翼。
function rearGlass(c,f,mat,ring,L){
  const {kit,skins,patch,oval,line,deckAt,windowMat}=c,{hi,far,lod,up}=kit,skin=skins.rear,g=f.glass;
  const pane=ring(g.out),clear=ring(g.in);
  kit.panel(mat('dark'),skin,[pane],{off:hi?-.009:-.001,tol:lod(.003,.006,.02)});
  kit.panel(hi?[...windowMat.slice(0,3),23]:windowMat,skin,[clear],{off:up(-.0015),tol:lod(.003,.006,.02)});
  const on=(q,h,o)=>{const v=skin.point(q,h);return v.p.map((x,i)=>x+o*v.n[i])};
  if(g.wiper&&!far){
    const [h,q1,h1,q0=0]=g.wiper,hub=on(q0,h,.020);
    oval(mat('dark'),...hub,.034,.024,.024);
    const at=t=>on(mix(q0,q1,t),mix(h,h1,t)+.012*sin(PI*t),.034-.010*t);
    if(hi){line(mat('dark'),.0085,[hub,at(.25),at(.5),at(.68)]);line(mat('dark'),.0055,[.1,.32,.55,.78,1].map(t=>on(mix(q0,q1,t),mix(h,h1,t)+.006*sin(PI*t),.020)))}
    else line(mat('dark'),.012,[hub,at(.5),at(1)]);
  }
  const s=f.spoiler;if(!s)return;
  // 尾翼由車頂順接。tip 為後緣 [|z|,上 y,下 y]，half 半寬，sweep/fall 為兩端往前、往下的量。
  const {half,from,tip:[tz,ty,tb],sweep=.13,fall=.045,k='paint'}=s,roofY=(x,z)=>deckAt(-1)(abs(x),z);
  const trail=u=>[u*half,ty-fall*abs(u)**2.1,-tz+sweep*abs(u)**2.4],lip=u=>[u*(half-.012),tb-fall*.6*u*u,-tz-(s.rake??.015)+sweep*abs(u)**2.4];
  const top=(u,v)=>{const [x,y,z]=trail(u),x0=u*(half-(s.root??.018)),y0=roofY(x0,from)+.001;return [mix(x0,x,v),mix(y0,y,v**1.6)+.005*sin(PI*v),mix(-from,z,v)]};
  const under=(u,v)=>{const a=lip(u);return [a[0]*mix(1,.97,v),mix(a[1],tb-.012,v),mix(a[2],-tz+(s.under??.12),v)]};
  const nu=lod(26,14,6),m=mat(k);
  patch(m,nu,lod(8,4,2),(u,v)=>top(2*u-1,v),[0,1,-.2]);
  patch(m,nu,lod(4,2,1),(u,v)=>{const a=trail(2*u-1),b=lip(2*u-1);return [mix(a[0],b[0],v),mix(a[1],b[1],v),mix(a[2],b[2],v)-sin(PI*v)*.004]},[0,0,-1]);
  patch(s.kUnder?mat(s.kUnder):m,nu,2,(u,v)=>under(2*u-1,v),[0,-1,0]);
  for(const e of [-1,1])patch(m,lod(8,4,2),2,(u,v)=>{const a=top(e,u),b=under(e,1-u);return [mix(a[0],b[0],v),mix(a[1],min(a[1]-.004,b[1]),v),mix(a[2],b[2],v)]},[e,0,0]);
  const w=s.stop??.13;
  if(!far)line(19,.0075,Array.from({length:9},(_,i)=>{const x=-w+2*w*i/8,l=lip(x/half);return [x,l[1]+.006,l[2]-.003]}));
}

// 側窗：輪廓與窗柱都由側面照片描出，[z,y] 座標。玻璃是輪廓內縮後再扣掉窗柱。
function sideGlass(c,g){
  const {kit,cabin,belt,edge,skins,windowMat}=c,{hi,far,lod,up}=kit,rear=skins.rear,at=rear.joins[0],join=rear.start+rear.span-at;
  const place=(z,y)=>z<-join?rear.place(rear.qOf(z),y):cabin(1,z,(y-belt(z))/max(.05,edge(z)));
  const surf={point(z,y){
    const e=.002,p=place(z,y),a=place(z+e,y),b=place(z-e,y),u=place(z,y+e),v=place(z,y-e);
    const s=a.map((x,i)=>x-b[i]),t=u.map((x,i)=>x-v[i]),n=[t[1]*s[2]-t[2]*s[1],t[2]*s[0]-t[0]*s[2],t[0]*s[1]-t[1]*s[0]],l=hypot(...n)*(n[0]<0?-1:1);
    return {p,n:n.map(x=>x/l)};
  }};
  const mat=k=>typeof k==='string'?mats[k][hi?0:far?2:1]:k,frame=kit.line(corners(g.dlo.map(p=>p.length>2?p:[...p]),true)),fit={tol:lod(.003,.006,.02),longest:lod(.24,.4,.8)};
  kit.panel(mat(g.k||'dark'),surf,[frame],{off:up(.004,0),...fit});
  const rim=g.rim??.020,inner=kit.inset(frame,area(frame)>0?rim:-rim),posts=(g.posts||[]).map(([a,b,w=.05])=>{
    const l=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-u[1]*w/2,u[0]*w/2],p=[a[0]-.2*u[0],a[1]-.2*u[1]],q=[b[0]+.2*u[0],b[1]+.2*u[1]];
    return [[p[0]+n[0],p[1]+n[1]],[q[0]+n[0],q[1]+n[1]],[q[0]-n[0],q[1]-n[1]],[p[0]-n[0],p[1]-n[1]]];
  });
  for(const r of clip('not',[inner],posts))kit.panel(windowMat,surf,[r],{off:up(.0075,1),...fit});
  if(!far&&g.trim){
    const t=typeof g.trim==='string'?{k:g.trim}:g.trim,p=t.l?kit.line(t.l,{closed:false}):[...frame,frame[0]];
    kit.ribbon(mat(t.k),surf,p,t.w??.012,{off:up(.008,1),across:lod(2,1,1),crown:.003});
  }
  for(const o of g.panels||[])if(!far)kit.panel(mat(o.k),surf,[kit.line(o.p)],{off:up(.006,1),...fit});
}

// 由資料組出 passenger.mjs 需要的車端規格。
export function endsFrom(data){
  const side=(name)=>{
    const f=data[name],roll=f.round||[.02,.03];let press;
    const deep=track(f.depth),s={...f,depth:f.tall?deep:h=>max(deep(h),f.start+.04),power:table(f.power),foot:table(f.foot),press:(q,h)=>(press??=relief(f))(q,h),
      roll:(q,k)=>{const t=smooth((k.qOf(f.join+(f.tall?.005:.03))-q)/(f.rollFade??(f.tall?.14:.25)));return [table(roll[0])(q)*t,table(roll[1])(q)*t]}};
    if(f.tall)s.width=(z,h,g)=>{
      const y=max(z,-f.join),b=g.belt(y),e=g.edge(y),k=g.incline+(lean(y)??0),t=(h-b)/e,w=.004+.066*smooth((-z-f.join)/.1);
      const low=()=>g.width0(z,min(h,b))+(h>b?(h-b)*(g.width0(z,b)-g.width0(z,b-.01))/.01:0),high=()=>g.width0(y,b)-k*e+e*(1-t)*(k+.147*t);
      return h<b-w?low():h>b+w?high():mix(low(),high(),smooth((h-b+w)/(2*w)));
    };
    return s;
  };
  const [amount,from,length]=data.lean||[0,0,1],lean=z=>amount*smooth((-z-from)/length);
  const taper=data.taper||[];
  return {
    rear:side('rear'),front:side('front'),lean,paintArch:data.paintArch,arch:data.arch,archPow:data.archPow,sill:data.sill,skirt:data.skirt&&track(data.skirt),
    // taper 每列是 [端, 起點 |z|, 長度, 起始高度, 高度範圍, 收窄量]。
    taper:(z,y)=>taper.reduce((s,[e,a,l,h,t,v])=>s+v*smooth((e*z-a)/l)*smooth((y-h)/t),0),
    stations(s,g){data.stations?.(s,g)},
    draw(c){
      c.footOf=n=>data[n].foot&&table(data[n].foot);
      build(c,'rear',data.rear);build(c,'front',data.front);
      const flank=c.flank(0,data.sill?()=>data.sill+.012:undefined);
      // 車側飾板與軌道，[z,y] 座標。
      for(const o of data.flank||[])if(!(o.near&&c.kit.far)){
        const m=typeof o.k==='string'?mats[o.k][c.kit.hi?0:c.kit.far?2:1]:o.k;
        if(o.p)c.kit.panel(m,flank,[c.kit.line(corners(o.p,true))],{off:o.off??.004,tol:.004});
        else c.kit.ribbon(m,flank,c.kit.line(corners(o.l,false),{closed:false}),o.w??.014,{off:o.off??.003});
      }
      if(data.fuel)c.kit.seam(flank,outline(data.fuel,false,.014),{only:data.fuelSide??1,side:1});
      if(data.hoodSeam&&!c.kit.far){
        const {low,plan}=data.hoodSeam,skin=c.skins.front,on=skin.trail(outline(plan,false,.02)).reverse();
        c.kit.seam(skin.over,corners([...low,...on],false),{longest:.03,off:.006,lift:.006});
      }
      if(data.trunkSeam&&!c.kit.far){
        const {low,plan}=data.trunkSeam,skin=c.skins.rear,on=skin.trail(outline(plan,false,.02)).reverse();
        c.kit.seam(skin.over,[...low,...on],{longest:.03,off:.005,lift:.004});
      }
      if(data.shape?.glass)sideGlass(c,data.shape.glass);
      data.extra?.(c);
    }
  };
}
