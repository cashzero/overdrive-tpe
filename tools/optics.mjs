// Each lamp follows its own body surface. The layers share the same aperture
// coordinates, including on hoods where the depth axis is vertical.
const {PI,sin,cos,abs,sign}=Math;
const black=[.004,.006,.009,3],alloy=9,gun=10;
const power=(v,e)=>sign(v)*abs(v)**e;
export const smoked=(u,v)=>[u,v,0,25];

// 材質 4 的第三通道描述光學結構。1–3 是近景透鏡、鹵素燈、矩陣燈，
// 4–6 是相應的車流簡化面，7 是異形散光罩。車流主燈加 10，供光暈定位。
const type=kind=>kind==='bulb'?2:kind==='matrix'?3:1;
const exponent=kind=>kind==='matrix'?.38:1;
export function compactOptic(kit,skin,x,y,rx,ry,kind,main=true,layer=1){
  const n=kit.far?8:12,e=exponent(kind),key=type(kind)+3+(main?10:0);
  const outline=Array.from({length:n},(_,i)=>{
    const a=i*2*PI/n;
    return [x+rx*power(cos(a),e),y+ry*power(sin(a),e)];
  });
  // 讓中心跟著燈座曲面隆起，避免只連接外圈的弦面穿入車身。
  const off=kit.up(0,layer),rise=Math.min(.009,.18*Math.min(rx,ry));
  const points=[[x,y],...outline].map(([q,h],i)=>{
    const v=skin.point(q,h);
    return {p:kit.lift(v,off+(i?0:rise)),n:v.n,a:[.5+.5*(q-x)/rx,.5+.5*(h-y)/ry,key,4]};
  });
  const idx=[];
  for(let i=0;i<n;i++)idx.push(0,i+1,(i+1)%n+1);
  kit.emit(points.length,i=>points[i],idx);
}

export function optic(patch,face,dir,x,y,rx,ry,o,kind='lens',segments=0){
  const led=kind==='matrix',bulb=kind==='bulb',e=exponent(kind);
  const n=segments||(led?16:32);
  const point=(u,r,h)=>{
    const a=2*PI*u,dx=power(cos(a),e),dy=power(sin(a),e);
    return face(x+rx*r*dx,y+ry*r*dy,o+h);
  };
  const ring=(mat,r0,h0,r1,h1)=>patch(mat,n,1,(u,v)=>point(u,r0+(r1-r0)*v,h0+(h1-h0)*v),dir);
  // 鹵素燈的反射碗佔據大部分開口，矩陣燈只留一圈窄框。
  const radius=bulb?.24:led?.80:.72,lip=bulb?.002:.004;
  ring(black,1.06,-.006,1,.002);
  ring(gun,1,.002,.967,.004);
  ring(alloy,.967,.004,.933,.004);
  const bowl=(u,v)=>[u,v,bulb?20:led?16:12,26];
  patch(bowl,n,bulb?3:1,(u,v)=>point(u,.933+(radius-.933)*v,.004-.006*v*(bulb?2-v:1)),dir);
  ring(black,radius,-.002,radius*.96,lip);
  ring(bulb?gun:alloy,radius*.96,lip,radius*.91,lip+.001);
  const rise=led?.0016:bulb?.004:Math.min(.009,.32*Math.min(rx,ry));
  patch((u,v)=>[.5+.5*v*cos(2*PI*u),.5+.5*v*sin(2*PI*u),type(kind),4],
    n,led?2:segments?4:6,(u,v)=>point(u,radius*.91*v,lip+.001+rise*(1-v*v)),dir);
}

// Return the edges of the casting into the body instead of leaving open
// sheets at grazing angles. Each wall is oriented away from the aperture.
export function housing(patch,face,o){
  const centre=face(.5,.5,o);
  for(const edge of [u=>[u,0],u=>[u,1],u=>[0,u],u=>[1,u]]){
    const mid=face(...edge(.5),o);
    const dir=mid.map((x,i)=>x-centre[i]);
    patch(black,24,1,(u,v)=>face(...edge(u),o*v),dir);
    patch(gun,24,1,(u,v)=>{
      const [a,b]=edge(u);
      return face(a+(.5-a)*.041*v,b+(.5-b)*.078*v,o+.002*v);
    },dir.map((x,i)=>x+face(.5,.5,.25)[i]-centre[i]));
  }
}

// Ribbed clear indicator with an amber reflector behind the central facets.
export const indicator=(u,v)=>[u,v,1,22];
