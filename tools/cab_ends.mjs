// 平頭車的車端：駕駛室整體沿用同一條轉角曲線，窗台以下改由車端引擎開孔與裝燈。
import {track} from './surface.mjs';
import {endKit} from './ends.mjs';
import {drawEnd,relief} from './end_build.mjs';
const {sin,cos,PI,hypot,abs,sign}=Math;
// zAt(h) 是中線的 z（以車端方向為正）；轉角深度固定，因此側面起點會跟著輪廓前後移動。
export function cabSkin({end,corner,power,wide,zAt,ref,press=()=>0}){
  const table=[[0,0]],w0=wide(ref),at=t=>{const s=sin(t),c=Math.max(0,cos(t)),r=(s**power+c**power)**(-1/power);return [r*s,r*c]};
  let run=0,last=[0,corner];
  for(let i=1;i<=500;i++){const t=i/500*PI/2,[a,b]=at(t),p=[a*w0,b*corner];run+=hypot(p[0]-last[0],p[1]-last[1]);table.push([run,t]);last=p}
  const span=run;
  const base=(q,h)=>{
    const s=q<0?-1:1;q=abs(q);
    const z=zAt(h)-corner;
    if(q>=span)return [s*wide(h),h,(z-q+span)*end];
    let i=0,j=500;while(j-i>1){const m=(i+j)>>1;if(table[m][0]<=q)i=m;else j=m}
    const [a,b]=at(table[i][1]+(table[j][1]-table[i][1])*(q-table[i][0])/(table[j][0]-table[i][0]));
    return [s*a*wide(h),h,(z+b*corner)*end];
  };
  const normal=(f,q,h,e)=>{
    const a=f(q+e,h),b=f(q-e,h),c=f(q,h+e),d=f(q,h-e),u=a.map((v,i)=>v-b[i]),v=c.map((v,i)=>v-d[i]);
    const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...n)*end;return n.map(x=>x/l);
  };
  const place=(q,h)=>{const p=base(q,h),d=press(abs(q),h);if(!d)return p;const n=normal(base,q,h,.002);return p.map((v,i)=>v+n[i]*d)};
  const point=(q,h)=>({p:place(q,h),n:normal(place,q,h,.0015)});
  const rim=()=>({h:9,down:0,into:0,low:9,high:9}),skin={end,span,place,point,rim,joins:[],trail:()=>[]};
  skin.over=skin;return skin;
}
// 商用車燈具與開口多為直邊小圓角；點數多的（圓形）維持平滑曲線。
const crisp=(p,r)=>p.length>12?p:p.map(x=>x.length>2?x:[...x,r]);
export function cabEnd(c,f,o){
  f={...f,creases:c.hi?f.creases:undefined,parts:f.parts.map(p=>{
    const x={...p};
    for(const [k,r] of [['lamp',.028],['mouth',.028],['cell',.016]])if(x[k])x[k]=crisp(x[k],r);
    for(const k of ['bar','tube'])if(x[k])x[k]=x[k].map(l=>crisp(l,.05));
    return x;
  })};
  const kit=endKit(c),name=o.end>0?'front':'rear',skin=cabSkin({...o,press:relief(f)}),q=skin.span+o.wrap;
  const g={...f,creases:f.creases?.map(x=>({...x,fold:false})),parts:f.parts.map(p=>p.cell?{far:p.k==='head',...p}:p)};
  drawEnd({...c,kit,skins:{[name]:skin},deck(){},frame:()=>[[0,o.low],[q,o.low],[q,o.high],[0,o.high]],inRoll:()=>()=>false,rollRows:()=>[]},name,g);
  return skin;
}
