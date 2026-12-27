// Local longitudinal and vertical distances follow the painted door surface.
// The second channel separates side gaps from the boot and hood in GLB checks.
const {PI,sin,cos,abs,sign}=Math;
const black=[.004,.005,.007,3],shadow=[.029,.032,.035,3],paint=0,metal=27;
const gap=(u,v)=>[v,1,0,24],pow=(x,e)=>sign(x)*abs(x)**e;

const gapWidth=.022,gapOffset=.0025;
export function doorGap(patch,s,body,path,horizontal=false,normal=null){
  const coords=(u,v)=>{
    const [z,y]=path(u),d=(v-.5)*(normal?gapWidth:.036);
    return [z+(horizontal?0:d),y+(horizontal?d:0)];
  };
  patch(gap,normal?48:32,4,(u,v)=>body(s,...coords(u,v),normal?gapOffset:.006),
    [s,0,0],normal&&((u,v)=>normal(s,...coords(u,v))));
}

// Carry the shut line past the beltline to the bottom of the window seal.
export function doorTop(patch,s,cabin,z,window){
  patch(gap,5,4,(u,v)=>{
    const x=z+(v-.5)*gapWidth,p=cabin(s,x,0,gapOffset),q=window(x,0,gapOffset);
    return p.map((a,i)=>a+(q[i]-a)*u);
  },[s,0,0]);
}

export function doorPull(patch,s,body,z,y,finish,{flush=false,compact=false,utility=false}={}){
  const len=compact?.084:utility?.091:.098,dir=[s,0,0];
  const point=(a,b,o)=>body(s,z+len*a,y+b+.003*a,o);
  if(flush){
    const plate=(mat,w,h,o)=>patch(mat,24,4,(u,v)=>{
      const q=2*u-1,t=q*(1-.047*(2*v-1)**4);
      return point(w*t,(v-.5)*h*(1+.571*Math.exp(-((q+.657)**2)/.102)),o+.002*sin(PI*v));
    },dir);
    plate(black,1,.031,.007);
    plate(finish,.972,.023,.011);
    return;
  }
  // Concentric rounded lips and a shadowed finger pocket, then a separate
  // arched grip. Return its ends to the door skin instead of floating caps.
  const pocket=(mat,r0,r1,a,b)=>patch(mat,24,3,(u,v)=>{
    const r=r0+(r1-r0)*v,t=2*PI*u,e=utility?.48:.85;
    return point(r*.846*pow(cos(t),e),r*.039*pow(sin(t),e)-.006,a+(b-a)*v);
  },dir);
  pocket(utility?shadow:paint,1.17,.941,.002,.012);
  if(utility){
    pocket(shadow,.941,.797,.012,.008);
    pocket(black,.797,0,.008,.007);
  }else{
    // Radius and vertical position drive the paint shadow under the grip.
    pocket((u,v)=>[1-v,sin(2*PI*u)*(1-v),0,30],.941,0,.012,.005);
  }
  const grip=(u,v)=>{
    const a=u*2-1,t=2*PI*v,h=.013+.004*a*a;
    return point(a,.003+.005*(1-a*a)+h*pow(cos(t),.75),
      .012+.022*(1-a**6)+.011*pow(sin(t),.7));
  };
  // Split the tube so both the inner and outer faces wind outwards.
  for(const side of [0,1])patch(finish,16,6,(u,v)=>grip(u,(side+v)*.5),[s*(1-side*2),0,0]);
  for(const edge of [0,1])patch(finish,12,1,(u,v)=>{
    const p=grip(edge,u),c=point(edge*2-1,.003,.012);
    return p.map((x,i)=>x+(c[i]-x)*v);
  },[0,0,edge*2-1]);
  patch(black,2,6,(u,v)=>{
    const p=grip(.164+.014*u,.5*v);p[0]+=s*.001;return p;
  },dir);
  if(!utility)patch(finish===paint?metal:black,4,2,(u,v)=>{
    const p=grip(.804+.052*u,.202+.096*v);p[0]+=s*.001;return p;
  },dir);
}
