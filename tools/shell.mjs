// Shared longitudinal sections, curved cabin sides and wheel wells.
const {PI,abs,max,min,sqrt,cos}=Math;
const mix=(a,b,t)=>a+(b-a)*t, sat=x=>min(1,max(0,x));
const seq=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const sides=[-1,1], paint=0,black=[.004,.006,.009,3];

// Cubic interpolation keeps adjacent panels tangent at the measured sections.
export function curve(rows,col){
  const slope=rows.map((p,i)=>{
    const a=rows[max(i-1,0)],b=rows[min(i+1,rows.length-1)];
    return (b[col]-a[col])/(b[0]-a[0]);
  });
  return z=>{
    let i=0;
    while(i<rows.length-2&&rows[i+1][0]<z)i++;
    const a=rows[i],b=rows[i+1],h=b[0]-a[0],t=sat((z-a[0])/h);
    return mix(a[col],b[col],t*t*(3-2*t))+t*(1-t)*h*((1-t)*slope[i]-t*slope[i+1]);
  };
}

export function shell({sculptFront=false,d,patch,lod,sections,belt,roof,floor,width,bend,ridge,low,lip,
                       trim,archWidth,skirtHeight,incline,railLimits,square=false,archPow=2,lowerTrim,underbody,cut=null,lean=()=>0}){
  const {hz:Z,r:R,wh}=d;
  const body=(s,z,y,o=0)=>[s*(width(z,y)+o),y,bend(z,width(z,y),y)];
  const face=(s,x,y,o=0)=>[x,y,bend(s*Z,x,y)+s*o];
  const edge=z=>max(0,roof(z)-belt(z)-.052);
  const rail=z=>width(z,belt(z))-(incline+lean(z))*edge(z);
  const cabin=(s,z,t,o=0)=>{
    const h=edge(z);
    const x=rail(z)+h*(1-t)*(incline+lean(z)+.147*t),y=belt(z)+t*h;
    return [s*(x+o),y,bend(z,x,y)];
  };
  const crown=(z,u,o=0)=>{
    const x=rail(z)*u,shoulder=belt(z)+edge(z);
    const y=mix(roof(z),shoulder,u*u)+ridge(z,u);
    return [x,y+o,bend(z,x,y)];
  };
  const arcHeight=t=>square?min(.967,.326+1.78*(1-abs(t))):max(0,1-abs(t)**archPow)**(1/archPow);
  const arch=z=>{
    const t=min(...wh.map(w=>abs(z-w[2])))/lip;
    return t>=1?floor(z):R+lip*arcHeight(t);
  };
  const n=cut?lod(cut.sill?28:20,cut.sill?14:10,6):lod(28,13,6),m=lod(14,7,3);
  // 一體式車頭車尾的車型，車側改由自適應網格處理，這裡只剩平順的車頂與座艙。
  const stations=[...sections.map(p=>p[0]),...(cut?[...cut.deck,...seq(lod(22,12,3),u=>mix(...cut.deck,u))]:seq(lod(44,16,1),u=>mix(-Z,Z,u)))];
  if(!cut)for(const [,,z] of wh)stations.push(z-lip-.001,...seq(n,u=>z-lip*.999999*cos(PI*u)),z+lip+.001);
  const zs=[...new Set(stations)].sort((a,b)=>a-b).filter((z,i,a)=>!cut||z>=cut.deck[0]&&z<=cut.deck[1]&&!(i&&z-a[i-1]<.004));
  const sample=(t,rows=zs)=>{
    const p=t*(rows.length-1),i=min(rows.length-2,Math.floor(p));
    return mix(rows[i],rows[i+1],p-i);
  };
  const rails=zs.filter((z,i)=>z>=railLimits[0]&&z<=railLimits[1]&&
    (edge(z)>0||edge(zs[i-1]??z)>0||edge(zs[i+1]??z)>0));
  // Use consistent normals across the wheel cutouts, where vertex rows bunch up.
  for(const s of sides){
    const dir=[s,0,0];
    if(!cut)patch(paint,zs.length-1,m,(u,v)=>{
      const z=sample(u);return body(s,z,mix(arch(z),belt(z),v));
    },dir,(u,v)=>{
      const z=sample(u),y=mix(arch(z),belt(z),v),e=.002;
      const [a,,b]=body(s,z+e,y),[c,,f]=body(s,z-e,y);
      const [g,,h]=body(s,z,y+e),[i,,j]=body(s,z,y-e);
      const nx=b-f,ny=((h-j)*(a-c)-(g-i)*nx)/(2*e),nz=c-a;
      const k=s/Math.hypot(nx,ny,nz);
      return [k*nx,k*ny,k*nz];
    });
    for(const [,,center] of wh){
      const arc=(u,v)=>[center-(lip+v*archWidth)*cos(PI*u),R+(lip+v*archWidth)*arcHeight(cos(PI*u))];
      patch(trim,n,2,(u,v)=>body(s,...arc(u,v),cut&&trim===0?.005-.0045*v*v:.011-.009*v*v),dir);
      patch(black,n,1,(u,v)=>body(s,...arc(u,0),.011-v*.345),[0,-1,0]);
      for(const a of [-1,1])patch(trim,2,1,(u,v)=>body(s,center+a*(lip+archWidth*u),mix(cut?.foot(center,a)??low,R+lip*arcHeight(1),v),cut?.004-.003*u:.013-.003*u),dir);
      patch(black,n,1,(u,v)=>{
        const [z,y]=arc(u,0);
        return [s*.633,mix(low,y,v),z];
      },dir);
    }
    const back=wh[1][2]+lip,front=wh[0][2]-lip;
    patch(trim,lod(16,10,4),lod(4,3,1),(u,v)=>{
      const z=mix(back,front,u),y=cut?.sill?mix(cut.sill,cut.skirt(z),v):low+v*(skirtHeight-.025*u);
      return body(s,z,y,.012);
    },dir);
    patch(paint,rails.length-1,cut?lod(4,2,1):lod(6,3,2),(u,v)=>cabin(s,sample(u,rails),v),dir);
    lowerTrim?.(s,dir,body);
  }
  underbody();
  patch(paint,cut?lod(18,12,8):lod(36,20,9),zs.length-1,(u,v)=>crown(sample(v),u*2-1),[0,1,0]);
  if(!cut)for(const s of sides){
    const end=s*Z;
    const hatch=s<0&&d.body==='suv';
    // Resolve the tight creases of the boot and pressed bumpers only at hero detail.
    const detailed=(s<0||sculptFront)&&lod(true,false,false);
    patch(paint,detailed?86:hatch?lod(62,36,18):lod(48,26,12),detailed?54:hatch?lod(36,21,10):m,(u,v)=>{
      const y=mix(floor(end),belt(end),v);
      return face(s,(u*2-1)*width(end,y),y);
    },[0,0,s]);
  }

  return {body,face,cabin,edge,crown,arch,rail};
}
