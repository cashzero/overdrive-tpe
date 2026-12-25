// 速克達的前盾、龍頭罩與尾殼。每一片都是由中線繞到側面的曲面，
// 燈具開孔、折線與三個細節層沿用汽車車端的做法。
import {wrapSkin,track} from './surface.mjs';
import {endKit} from './ends.mjs';
import {drawEnd,relief} from './end_build.mjs';
import {scooters} from './scooter_data.mjs';
const mix=(a,b,t)=>a+(b-a)*t,seq=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const clad=[.027,.031,.035,3],black=[.006,.008,.011,3];

export function scooterBody({id,d,hi,far,mesh,patch,line,label,oval,steer}){
  const data=scooters[id],kit=endKit({hi,far,mesh}),{lod}=kit;
  const shell=(end,f,width,outline)=>{
    const p=f.power??2.4;
    const skin=wrapSkin({end,start:f.start,depth:track(f.depth),power:()=>p,width,press:relief({creases:f.creases}),deck:()=>9,top:()=>9,roll:()=>[0,0],ref:[f.ref??f.depth[2][0]]});
    skin.joins=[];
    // 曲率半徑小，燈面與燈座要多留一點間距；折線範圍短，不另排格子。
    f={...f,creases:f.creases?.map(o=>({...o,fold:false})),parts:f.parts.map(o=>o.cell?{off:.001,wall:0,tol:.001,far:o.k==='head',...o}:o.lamp?{tol:.001,...o,deep:.008,soft:.020}:o.tube?{off:-.001,...o}:o)};
    // 世界座標 z 對應的沿面距離，超過車體中央仍連續。
    skin.at=z=>skin.span+f.start-end*z;
    const rim=outline(skin,f),name=end>0?'front':'rear';
    drawEnd({kit,skins:{[name]:skin},deck(){},d,patch,label,oval,line,frame:()=>rim,inRoll:()=>()=>false,rollRows:()=>[]},name,f);
    return skin;
  };
  // 封住背面的深色內襯；gap 為往內縮的距離。
  const liner=(skin,at,h0,h1,dir,bulge=0,k=clad)=>patch(k,lod(16,8,3),lod(14,8,4),(u,v)=>{
    const h=mix(h0,h1,v),p=skin.place(at(h),h),t=2*u-1;
    return [t*(p[0]-.002),p[1],p[2]+bulge*(1-t*t)];
  },dir);

  // 前盾：下緣繞過前輪，兩側收到腳踏板。
  const s=data.shield,back=track(s.back),top=s.width.at(-1)[0],foot=s.nose.at(-1)[1],w=track(s.width);
  const shield=shell(1,s,(z,h)=>w(h),skin=>[...s.nose,...seq(lod(16,8,4),t=>{const h=mix(foot,top-.018,t);return [skin.at(back(h)),h]}),...seq(6,t=>[skin.at(back(top))*(1-t),top-.018*(1-t)**2]).slice(1)]);
  liner(shield,h=>shield.at(back(h)),foot,top-.018,[0,0,-1],-.030);
  // 前輪後方的內土除，藏在前盾開口裡。
  patch(black,lod(12,6,3),lod(10,6,3),(u,v)=>{const h=mix(foot,s.nose[0][1]+.03,v);return [(2*u-1)*(w(h)-.040),h,back(h)+.018+.045*v]},[0,0,1]);
  patch(black,lod(12,6,3),2,(u,v)=>{const t=2*u-1,a=shield.place(Math.abs(t)*.075,s.nose[0][1]+.016);return [Math.sign(t)*a[0]*.94,a[1],mix(a[2]-.008,back(a[1])+.05,v)]},[0,-1,0]);

  // 尾殼：側面一路往前包到座墊下方。
  const r=data.tail,wide=track(r.side),up=track(r.top),low=track(r.low),z0=r.side.at(-1)[0],zr=-r.depth.at(-1)[1];
  const girth=(z,h)=>{const t=Math.min(1,Math.max(0,(h-low(z))/(up(z)-low(z))));return wide(z)*(1-.13*(2*t-1.05)**2-.05*(1-t)**3)};
  const cut=r.split&&track(r.split);
  const run=(skin,f,n)=>seq(n,t=>{const q=mix(0,skin.at(z0),t),z=q<skin.span?skin.place(q,.7)[2]:z0-(skin.at(z0)-q);return [q,f(z)]});
  const tail=shell(-1,r,girth,(skin,f)=>{
    const n=lod(26,14,7);
    if(cut){const l=run(skin,cut,18);f.bands=[{l,k:'clad',off:.003}]}
    return [...run(skin,low,n),...run(skin,up,n).reverse()];
  });
  // 底面與座墊下的封板。
  for(const [f,dir,k] of [[low,-1,black],[up,1,black]])patch(k,2,lod(20,10,5),(u,v)=>{
    const q=mix(0,tail.at(z0),v),z=q<tail.span?tail.place(q,.7)[2]:z0-(tail.at(z0)-q),p=tail.place(q,f(z));
    return [(2*u-1)*p[0],p[1],p[2]];
  },[0,dir,0]);

  // 龍頭罩跟著把手轉。
  steer(2);
  const c=data.cowl,cw=track(c.width),lo=c.width[0][0],hiY=c.width.at(-1)[0],rear=c.start-.01;
  const cowl=shell(1,c,(z,h)=>cw(h),skin=>[[0,lo],...seq(5,t=>[skin.at(rear)*t,lo]).slice(1),...seq(lod(10,6,4),t=>[skin.at(rear),mix(lo,hiY,t)]).slice(1),...seq(5,t=>[skin.at(rear)*(1-t),hiY]).slice(1)]);
  liner(cowl,()=>cowl.at(rear),lo,hiY,[0,0,-1],-.035);
  patch(clad,lod(12,6,3),3,(u,v)=>{const t=2*u-1,q=cowl.at(rear)*Math.abs(t),p=cowl.place(q,hiY);return [Math.sign(t)*p[0],hiY+.004*v*(1-t*t),mix(p[2],rear-.03,v)]},[0,1,0]);
  steer(0);
  // 牌照支架由尾燈下緣往下伸。
  const under=tail.point(0,low(zr)+.01).p;
  patch(clad,lod(8,5,3),lod(8,5,3),(u,v)=>{const t=2*u-1;return [t*mix(.062,.082,v),mix(under[1]+.012,.40,v),mix(under[2]+.045,-d.hz+.034,v)-.010*(1-t*t)]},[0,0,-1]);
  return data;
}
