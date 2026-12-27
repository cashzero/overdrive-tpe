// Millimetre-scale front emblems, with a dark backing and a rolled metal
// perimeter. Dimensions here are half-width and half-height, in metres.
const {PI,sin,cos,abs,sign}=Math;
const mix=(a,b,t)=>a+(b-a)*t,spow=(x,p)=>sign(x)*abs(x)**p;
const black=[.002,.004,.007,3],metal=27,chrome=2,dir=[0,0,1];
export function crest({patch,label,d},y,z,size,round=48){
  const brand=d.n.split(' ')[0];
  let [w,h,p=1]=({
    Toyota:[.084,.056],Honda:[.073,.058,.5],Mazda:[.083,.068],
    Volkswagen:[.069,.069],BMW:[.046,.046],Lexus:[.096,.067],
    Nissan:[.068,.068],Ford:[.093,.041],CMC:[.085,.034]
  })[brand]||[.072,.054];
  if(size)[w,h]=size;
  const point=(a,b,c)=>[w*a,y+h*b,z+c];
  const ring=(k,r0,r1,z0,z1,rx=1,ry=1,dy=0,e=p)=>patch(k,round,1,(u,v)=>{
    const a=2*PI*u,r=mix(r0,r1,v);
    return point(rx*r*spow(cos(a),e),dy+ry*r*spow(sin(a),e),mix(z0,z1,v));
  },dir);
  const ribbon=(f,n=8)=>patch(metal,n,4,(u,v)=>{
    const [a,b]=f(u,v);return point(a,b,.009+.003*sin(PI*v));
  },dir);
  const stroke=(a,b,c,e,t)=>{
    const len=Math.hypot(c-a,e-b);
    ribbon((u,v)=>[mix(a,c,u)+t*(v-.5)*(e-b)/len,mix(b,e,u)-t*(v-.5)*(c-a)/len],2);
  };
  if(brand==='Audi'){
    // 四個相交的金屬環，共用車頭與行李廂蓋的局部座標。
    for(const i of [-1.5,-.5,.5,1.5])patch(metal,round,6,(u,v)=>{
      const a=2*PI*u,r=h*(1-.116*v);
      return [i*(w-h)/1.5+r*cos(a),y+r*sin(a),z+.004+.003*sin(PI*v)];
    },dir);
    return;
  }
  if(brand==='CMC'){
    label(6,0,y,z+.006,2*w,2*h,1);
    return;
  }
  ring(black,1.072,1,-.021,.002);
  ring(metal,1,.955,.002,.008);
  ring(chrome,.955,.886,.008,.008);
  ring(brand==='Ford'?[.004,.021,.112,3]:black,.894,0,.004,.007);
  if(brand==='Toyota'){
    ring(metal,1,.668,.009,.012,.302,.888);
    ring(metal,1,.755,.009,.012,.876,.421,.381);
  }else if(brand==='Honda'){
    for(const s of [-1,1])ribbon((u,v)=>[s*(.41+.159*u-.174*sin(PI*u)+v*(.159-.066*u)),mix(-.848,.852,u)]);
    ribbon((u,v)=>[(u-.5)*.814,(v-.5)*.279-.013]);
  }else if(brand==='Mercedes-Benz'){
    // Three tapering arms, each split along a raised centre ridge.
    for(let j=0;j<3;j++){
      const a=PI/2+j*2*PI/3,c=cos(a),s=sin(a);
      patch(chrome,6,4,(u,v)=>{
        const r=mix(0,.93,u),t=(v-.5)*mix(.30,.035,u);
        return point(r*c-t*s,r*s+t*c,.008+.007*(1-abs(2*v-1)));
      },dir);
    }
  }else if(brand==='Volkswagen'){
    for(const s of [-1,1]){
      stroke(0,.057,s*.371,.849,.136);
      stroke(0,-.102,s*.363,-.842,.127);
      stroke(s*.363,-.842,s*.822,.329,.132);
    }
  }else if(brand==='Lexus'){
    ribbon((u,v)=>[.161-.602*u+.164*v+.023*u**4,.865-1.216*u]);
    ribbon((u,v)=>[mix(-.415,.763,u),-.428+.187*v+.071*(2*u-1)**6]);
  }else if(brand==='Mazda'){
    for(const s of [-1,1])ribbon((u,v)=>[s*.861*u,-.411+.895*u**.54+v*(.371-.253*u)]);
  }else if(brand==='Nissan'){
    // The horizontal wordmark crosses the metal ring.
    label(6,0,y,z+.012,.166,.138,1);
  }else if(brand==='Ford'){
    label(6,0,y,z+.012,2*w,2*h,1);
  }else if(brand==='BMW'){
    ring(metal,.714,.668,.008,.008);
    for(let j=0;j<4;j++)patch(j%2?[.014,.221,.633,3]:[.901,.917,.927,3],12,2,(u,v)=>{
      const a=PI*(u+j)/2;
      return point(.663*v*cos(a),.663*v*sin(a),.009);
    },dir);
  }
}

// The G80 kidneys have a rolled upper brow, vertical centre spine, and
// horizontal blades with a dark return underneath each leading edge.
export function kidneys(patch,face){
  for(const s of [-1,1]){
    const surface=(u,v,o)=>{
      const a=spow(cos(2*PI*u),.376)*v,b=spow(sin(2*PI*u),.385)*v;
      const x=.247+.219*a-.016*b-.012*a*b;
      return face(1,s*x,.486+.231*b+.014*a,o);
    };
    patch(black,64,8,(u,v)=>surface(u,v,.012),dir);
    for(const [a,b,h,z,k] of [[1.073,1.021,.006,.026,10],[1.021,.961,.026,.035,1],[.961,.92,.035,.015,10]])
      patch(k,64,2,(u,v)=>surface(u,mix(a,b,v),mix(h,z,v)),dir);
    for(let j=-4;j<=4;j++){
      const t=j/4;
      patch(10,22,4,(u,v)=>{
        const x=.247-.013*t+(u-.5)*(.401-.021*t-.053*t**6);
        return face(1,s*x,.486+.046*j+.019*(u-.5)+.014*(v-.5),.022+.008*sin(PI*v));
      },dir);
    }
  }
}

export function shield(patch,crown){
  const pos=(u,v,o)=>{
    const width=.04*(1-(1-v)**3.1);
    return crown(2.151-.094*v+.005*(2*u-1)**2,width*(u*2-1)/.83,o);
  };
  const gold=[.734,.427,.108,3];
  const piece=(k,a,b,c,d,o)=>patch(k,8,6,(u,v)=>pos(mix(a,b,u),mix(c,d,v),o),[0,1,0]);
  piece(black,0,1,0,1,.007);
  piece(gold,.038,.962,.037,.966,.009);
  for(let j=0;j<4;j++){
    const x=j<2?.082:.527,v=.137+(j%2)*.368;
    for(let i=0;i<3;i++)piece(j===1||j===2?[.34,.008,.005,3]:black,x,x+.389,v+.096*i,v+.096*i+.042,.011);
  }
  piece(black,.317,.683,.314,.679,.013);
  piece(gold,.366,.634,.352,.632,.014);
  piece(black,.19,.81,.839,.901,.011);
}
