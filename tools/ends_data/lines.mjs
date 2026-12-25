// 描線的小工具。線是 [q,h] 或 [q,h,圓角] 的陣列。
const {hypot}=Math;
export const rev=l=>[...l].reverse();
export const move=(l,dh,dq=0)=>l.map(([q,h,...r])=>[q&&q+dq,h+dh,...r]);
export const flip=l=>l.map(([q,h,...r])=>[-q,h,...r]);
// 依弧長取 n+1 點。
export function sample(l,n=12){
  const s=[0];for(let i=1;i<l.length;i++)s.push(s[i-1]+hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));
  return Array.from({length:n+1},(_,j)=>{const x=s.at(-1)*j/n;let i=1;while(i<l.length-1&&s[i]<x)i++;const t=(x-s[i-1])/(s[i]-s[i-1]||1);return [0,1].map(k=>l[i-1][k]+(l[i][k]-l[i-1][k])*t)});
}
// 兩條同向線之間的內插線，t=0 為 a、1 為 b。
export const between=(a,b,t,n=12)=>{const x=sample(a,n),y=sample(b,n);return x.map((p,i)=>p.map((v,k)=>v+(y[i][k]-v)*t))};
// 線上 t0 到 t1 的一段。
export const part=(l,t0,t1,n=8)=>{const x=sample(l,200);return Array.from({length:n+1},(_,i)=>x[Math.round(200*(t0+(t1-t0)*i/n))])};
// 圓形輪廓與圓環燈條。
export const circle=(q,h,rx,ry=rx,n=14)=>Array.from({length:n},(_,i)=>[q+rx*Math.cos(2*Math.PI*i/n),h+ry*Math.sin(2*Math.PI*i/n)]);
export const hoop=(q,h,rx,ry,t,from=0,to=2*Math.PI,n=20)=>[0,t].map(d=>Array.from({length:n+1},(_,i)=>{const a=from+(to-from)*i/n;return [q+(rx-d)*Math.cos(a),h+(ry-d)*Math.sin(a)]}));
