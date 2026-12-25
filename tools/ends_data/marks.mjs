// 貼在引擎蓋或尾廂蓋上的廠徽，沿蓋板曲面走。
import {shield} from '../crest.mjs';
const {sin,PI,min}=Math,mix=(a,b,t)=>a+(b-a)*t;
export const onDeck=(c,end)=>(x,z,o=.006)=>[x,c.deckAt(end)(Math.abs(x),z*end)+o,z];
// 廠徽字母 T：上緣弧線加往下收尖的直幹，z 為上緣到尖端。
export function teslaT(c,z0,z1,w=.066){
  if(c.kit.far)return;
  const at=onDeck(c,1);
  for(const s of [-1,1]){
    c.patch(2,9,2,(u,v)=>at(s*w*u,z0+.012*u*u+.012*v,.008),[0,1,.4]);
    c.patch(2,6,3,(u,v)=>at(s*mix(.022,.002,v)*u,mix(z0+.018,z1,v),.009),[0,1,.4]);
  }
}
export function porsche(c,shift){
  if(!c.kit.hi)return;
  const at=onDeck(c,1);shield(c.patch,(z,u,o)=>at(u*.83,z+shift,o));
}
// 911 引擎蓋格柵：兩側直條與中央紅色煞車燈。
export function engineGrille(c,z0,z1,w){
  const at=onDeck(c,-1),{lod,far}=c.kit,dark=[.004,.005,.007,3];
  // 寬度跟著車頂收窄，格柵與葉片不超出蓋面。
  const half=v=>min(w,c.rail(mix(z0,z1,v))-.045);
  c.patch(dark,lod(36,20,10),lod(8,5,3),(u,v)=>{const x=(2*u-1)*half(v);return at(x,mix(z0,z1,v)+.045*(x/w)**4*(1-v),lod(.006,.012,.022))},[0,1,-.3]);
  if(far)return;
  for(let i=-11;i<=11;i++)if(i)c.patch(Math.abs(i)===1?19:10,2,8,(u,v)=>{
    const x=(i+.36*u-.18)*half(v)/11.8;return at(x,mix(z0+.012,z1-.010,v)+.045*(x/w)**4*(1-v),lod(.013,.018,.03)+.004*sin(PI*u));
  },[0,1,-.3]);
}
