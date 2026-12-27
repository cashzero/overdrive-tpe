// Local mirror coordinates. z is the plane of the folded rim, increasing
// towards the nose. The glass has its own curvature inside the rubber seal.
const {PI,sin,cos,abs,sign}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
const power=(x,e)=>sign(x)*abs(x)**e;
const black=[.006,.008,.011,3],plastic=[.022,.027,.033,3],gun=10;
export function wingMirror(patch,id,s,root,x,y,z,tint=0){
  const truck=id==='townace'||id==='jspace',tesla=id==='modelY'||id==='model3';
  const sports=['m2','rs6','carrera','gr','model3','m3','mazda3'].includes(id);
  const tall=['cayenne','livina','x1','x3','macan','rav4','rav4xa30','rav4xa40','crv','crv4','crv5','glc','nx','wish','sienta','taxi'].includes(id);
  const square=['rav4','rav4xa30','crv4','wish','sienta','taxi','tiida1'].includes(id);
  const rounded=['cayenne','livina','macan','camry7','altis10','fit2','fit','glc','c300','tiida','yaris90'].includes(id);
  const swept=['x1','m2','rs6','altis','camry','focus','nx','yarisCross','kicks','m3'].includes(id);
  const slope=tesla?.33:sports?.29:truck?.095:.225;
  const w=truck?.093:tesla?.092:sports?.099:tall?.115:.108,h=truck?.121:tall?.081:sports?.059:tesla?.065:.069;
  const e=truck?.52:id==='carrera'?.91:square?.483:rounded?.822:tesla?.756:.657;
  const rise=truck?0:tall?.005:swept?.016:.011,depth=truck?.111:sports?.145:.158;
  const vec=(a,b,c)=>[s*(x+a),y+b+rise*a/w,z+c-slope*a+.081*b];
  // A tapered pedestal and a folding knuckle share their cross sections.
  const ax=s*root[0],ay=root[1],az=root[2];
  const arm=(u,t,r=1)=>{
    const a=2*PI*u;
    const foot=(1-t)**6,head=t**5;
    const dy=truck?-.045:-h*.45;
    return [s*mix(ax-.024,x-w*.29,t),
      mix(ay,y+dy,t)-.023*sin(t*PI)+r*(.016+.034*foot+.014*head)*cos(a),
      mix(az,z+.064,t)+r*(.034+.041*foot+.011*head)*sin(a)];
  };
  patch(black,20,14,arm,[0,-1,0]);
  for(const [a,b] of [[.095,.181],[.635,.711]])patch(plastic,20,2,(u,v)=>arm(u,mix(a,b,v),1.11),[0,-1,0]);
  // A rolled leading edge, a shadow gap and a narrow bevel around the aperture.
  const polar=(a,r,d)=>{
    const u=power(cos(a),e),v=power(sin(a),e);
    const xt=u*(1-.044*v*v)-(swept?.137:.074)*v*v;
    const yt=v*(1+(truck||square?0:tesla?.157:.09)*u)-(truck?.03:swept?.216:.129)*(1-u*u);
    return vec(w*xt*r,h*yt*r,d);
  };
  const rim=(k,r0,d0,r1,d1,dir)=>patch(k,48,2,(u,v)=>
    polar(u*2*PI,mix(r0,r1,v),mix(d0,d1,v)),dir);
  rim(black,1,.024,1.006,.009,[-s,0,0]);
  rim(plastic,1.006,.009,.972,0,[0,0,-1]);
  rim(black,.972,0,.881,.003,[0,0,-1]);
  rim(black,.881,.003,.865,.016,[s,0,0]);
  rim(black,.865,.016,.808,.019,[0,0,-1]);
  rim(gun,.84,.014,.826,.011,[0,0,-1]);
  // A single optical surface behind the asymmetric aperture. Bending by ring
  // index would bend reflections around the corners of the housing.
  const radius=truck?1.25:1.08;
  const glass=(u,v)=>{
    const p=polar(2*PI*u,v*.834,.008);
    const dx=s*p[0]-x,dy=p[1]-y;
    p[2]+=(dx*dx+dy*dy)/(2*radius);
    return p;
  };
  patch(20,48,8,glass,[0,0,-1],(u,v)=>{
    const [px,py]=glass(u,v);
    const nx=s*(-slope-.081*rise/w+(px*s-x)/radius);
    const ny=.081+(py-y)/radius;
    const length=Math.hypot(nx,ny,1);
    return [nx/length,ny/length,-1/length];
  });
  // The upper painted cap and lower textured shell meet along the same sweep.
  const cover=(a,t,o=0)=>{
    const r=cos(t*PI/2)**.8;
    const p=polar(a,r+o,.024+(depth-.024)*sin(t*PI/2)+o*.08);
    p[1]+=(sports?.023:.012)*sin(PI*t)*r;
    return p;
  };
  for(const top of [-1,1]){
    patch(top>0&&!truck?tint:plastic,28,12,(u,v)=>cover(top*PI*u,v),[0,top,1]);
  }
  if(!tesla&&!truck&&id!=='carrera'&&id!=='tiida1'){
    // Clear wraparound repeater. Its emissive component follows this side's turn signal.
    const strip=(u,v,o)=>cover((v-.5)*(.095+.098*sin(u*PI))*(1-.91*u**5),.043+(tall?.648:.734)*u,o);
    patch(black,24,3,(u,v)=>strip(u,v,.012),[s,0,1]);
    patch(22,24,4,(u,v)=>strip(.025+.943*u,.13+.74*v,.022),[s,0,1]);
  }
}
