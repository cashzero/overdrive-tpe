// Each lamp follows its own body surface. The layers share the same aperture
// coordinates, including on hoods where the depth axis is vertical.
const {PI,sin,cos,abs,sign}=Math;
const black=[.004,.006,.009,3],alloy=9,gun=10;
const power=(v,e)=>sign(v)*abs(v)**e;
export const smoked=(u,v)=>[u,v,0,25];

// A rolled surround, silvered bowl, inner retaining ring and convex lens.
// Material 4 keeps the original light switching. Its xy channels carry a
// continuous optical coordinate, avoiding a texture seam at the first spoke.
export function optic(patch,face,dir,x,y,rx,ry,o,kind='lens',segments=0){
  const led=kind==='matrix',bulb=kind==='bulb',e=led?.35:bulb?.74:1;
  const n=segments||(led?16:32);
  const point=(u,r,h)=>{
    const a=2*PI*u,dx=power(cos(a),e),dy=power(sin(a),e);
    return face(x+rx*r*dx,y+ry*r*dy,o+h);
  };
  const ring=(mat,r0,h0,r1,h1)=>patch(mat,n,1,(u,v)=>point(u,r0+(r1-r0)*v,h0+(h1-h0)*v),dir);
  const radius=bulb?.37:led?.7:.65;
  ring(black,1.11,-.006,1,.003);
  ring(alloy,1,.003,.943,.005);
  ring(gun,.943,.005,.891,.004);
  ring((u,v)=>[u,v,bulb?20:12,26],.891,.004,radius,-.002);
  ring(black,radius,-.002,radius*.97,.003);
  ring(alloy,radius*.97,.003,radius*.894,.004);
  patch((u,v)=>[.5+.5*v*cos(2*PI*u),.5+.5*v*sin(2*PI*u),bulb?2:led?3:1,4],
    n,led?3:segments?3:6,(u,v)=>point(u,radius*.895*v,.004+(led?.0025:.009)*(1-v*v)),dir);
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
