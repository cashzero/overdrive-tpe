// 雙腎格柵的單側輪廓。每根直柵上下端取自實際開孔，外側幾根隨框線縮短。
import {ccw,outline,inset,track} from '../surface.mjs';
import {crest} from '../crest.mjs';
export function kidney(mouth,count,width){
  const rim=ccw(outline(mouth)),outer=inset(rim,-width);
  const close=line=>[...line,line[0]].map(([x,y])=>[x,y,0]);
  const parts=[{mouth,deep:.051},{bar:[close(outer),close(rim)],k:'chrome',off:.005,crown:.005}];
  const xs=rim.map(p=>p[0]),left=Math.min(...xs),step=(Math.max(...xs)-left)/(count+1);
  for(let i=1;i<=count;i++){
    const x=left+step*i,ys=[];
    for(const [j,[x0,y0]] of rim.entries()){
      const [x1,y1]=rim[(j+1)%rim.length];
      if((x0>x)!==(x1>x))ys.push(y0+(x-x0)*(y1-y0)/(x1-x0));
    }
    const lo=Math.min(...ys),hi=Math.max(...ys);
    const blade=(dx,dy=0)=>[[x+dx,lo+dy],[x+dx,hi-dy]];
    parts.push({bar:[blade(-.011),blade(.011)],k:'gloss',off:-.004,crown:.006},
      {bar:[blade(-.004,.008),blade(.002,.008)],k:'satin',off:.003,crown:.002,near:true});
  }
  return parts;
}

// 沿車鼻量弧長，讓圓形車徽跨過引擎蓋折角時不被拉長。
export function roundel(c,h){
  if(c.kit.far)return;
  const skin=c.skins.front.over,steps=32,rows=[];
  let last,dist=0;
  for(let i=-steps;i<=steps;i++){
    const y=h+i*.002,p=skin.point(0,y).p;
    if(last)dist+=Math.hypot(p[1]-last[1],p[2]-last[2]);
    rows.push([dist,y]);last=p;
  }
  const height=track(rows),mid=rows[steps][0];
  const patch=(k,n,m,f)=>c.patch(k,n,m,(u,v)=>{
    const [x,y,z]=f(u,v),{p,n}=skin.point(Math.abs(x),height(mid+y));
    return [Math.sign(x)*(p[0]+z*n[0]),p[1]+z*n[1],p[2]+z*n[2]];
  },[0,1,1]);
  if(c.kit.hi)crest({patch,d:c.d},0,.001,[.044,.044],32);
  else patch((u,v)=>[u,v,6,16],4,4,(u,v)=>[(u-.5)*.089,(v-.5)*.089,.012]);
}
