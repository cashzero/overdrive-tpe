// Shared longitudinal sections, curved cabin sides and wheel wells.
import {smooth} from './surface.mjs';
const {PI,abs,max,min,hypot,cos}=Math;
const mix=(a,b,t)=>a+(b-a)*t, sat=x=>min(1,max(0,x));
const unit=n=>{const l=hypot(...n);return n.map(x=>x/l)};
const lerp3=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
const mirror=(s,[x,y,z])=>[s*x,y,z];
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

export function shell({sculptFront=false,fall,roll,sizes,d,patch,lod,sections,belt,roof,floor,width,bend,ridge,low,lip,
                       trim,archWidth,skirtHeight,incline,railLimits,square=false,archPow=2,lowerTrim,underbody,cut=null,lean=()=>0}){
  const {hz:Z,r:R,wh}=d;
  const body=(s,z,y,o=0)=>[s*(width(z,y)+o),y,bend(z,width(z,y),y)];
  const face=(s,x,y,o=0)=>[x,y,bend(s*Z,x,y)+s*o];
  // 頂角在擋風玻璃兩端逐漸消失，與原來的引擎蓋、尾門斷面銜接。
  const blend=z=>smooth((roof(z)-belt(z)-.12)/.22)*
    (cut?smooth((z-cut.deck[0])/.28)*smooth((cut.deck[1]-z)/.28):1);
  const edge=z=>max(0,roof(z)-belt(z)-mix(.052,fall,blend(z)));
  const rail=z=>width(z,belt(z))-(incline+lean(z))*edge(z);
  const cabin=(s,z,t,o=0)=>{
    const h=edge(z);
    const x=rail(z)+h*(1-t)*(incline+lean(z)+.147*t),y=belt(z)+t*h;
    return [s*(x+o),y,bend(z,x,y)];
  };
  const cabinNormal=(z,t)=>{
    const e=.002,lo=min(t,1-e),a=cabin(1,z+e,t),b=cabin(1,z-e,t),c=cabin(1,z,lo+e),f=cabin(1,z,lo);
    const [p,q,r]=[0,1,2].map(i=>a[i]-b[i]),[x,y,w]=[0,1,2].map(i=>c[i]-f[i]);
    const n=[y*r-w*q,w*p-x*r,x*q-y*p],l=Math.hypot(...n)*(n[0]<0?-1:1);
    return edge(z)>.004?n.map(i=>i/l):[1,0,0];
  };
  // 腰線折角兩側共用的法線：座艙側面與車門側面的平均。
  const waistNormal=z=>{
    const e=.003,y=belt(z),p=(width(z+e,y)-width(z-e,y))/(2*e),q=(width(z,y)-width(z,y-2*e))/(2*e),l=Math.hypot(1,p,q);
    const n=cabinNormal(z,0),r=[n[0]+1/l,n[1]-q/l,n[2]-p/l],m=Math.hypot(...r);
    return r.map(i=>i/m);
  };
  // 門縫與車門用同一條法線場。腰線附近也要和座艙起點相接。
  const sideNormal=(s,z,y)=>{
    // 遠景網格無法表達毫米級折痕，以較寬的斷面求平均斜率。
    const e=lod(.003,.003,.085),p=(width(z+e,y)-width(z-e,y))/(2*e),q=(width(z,y+e)-width(z,y-e))/(2*e);
    const n=unit([1,-q,-p]),k=cut?.waist?cut.waist(z)*sat(1-(belt(z)-y)/.02):0;
    return mirror(s,k?unit(lerp3(n,waistNormal(z),k)):n);
  };
  const crown=(z,u,o=0)=>{
    const x=rail(z)*u,shoulder=belt(z)+edge(z);
    const y=mix(roof(z),shoulder,u*u)+ridge(z,u);
    return [x,y+o,bend(z,x,y)];
  };
  // 車頂與側窗上緣各退一段，以原頂角為二次貝茲控制點。
  const roofLimit=z=>1-roll*blend(z)/rail(z);
  const sideLimit=z=>1-min(.034,roll*.62)*blend(z)/max(.001,edge(z));
  const roofNormal=(z,u)=>{
    const e=.001;
    const [x,y]=crown(z,u+e),[a,b]=crown(z,u-e),[p,q]=crown(z+e,u),[r,t]=crown(z-e,u);
    return unit([b-y,x-a,((y-b)*(p-r)-(x-a)*(q-t))/(2*e)]);
  };
  const corner=(s,z,v)=>{
    const a=cabin(s,z,sideLimit(z)),b=crown(z,s),c=crown(z,s*roofLimit(z));
    return lerp3(lerp3(a,b,v),lerp3(b,c,v),v);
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
    for(const [ax,[,,center]] of wh.entries()){
      const {liner}=sizes[ax];
      const arc=(u,v)=>[center-(lip+v*archWidth)*cos(PI*u),R+(lip+v*archWidth)*arcHeight(cos(PI*u))];
      patch(trim,n,2,(u,v)=>body(s,...arc(u,v),cut&&trim===0?.005-.0045*v*v:.011-.009*v*v),dir);
      patch(black,n,1,(u,v)=>{
        const [z,y]=arc(u,0);
        return [s*mix(width(z,y)+.011,liner,v),y,z];
      },[0,-1,0]);
      for(const a of [-1,1])patch(trim,2,1,(u,v)=>body(s,center+a*(lip+archWidth*u),mix(cut?.foot(center,a)??low,R+lip*arcHeight(1),v),cut?.004-.003*u:.013-.003*u),dir);
      patch(black,n,1,(u,v)=>{
        const [z,y]=arc(u,0);
        return [s*liner,mix(low,y,v),z];
      },dir);
    }
    const back=wh[1][2]+lip,front=wh[0][2]-lip;
    patch(trim,lod(16,10,4),lod(4,3,1),(u,v)=>{
      const z=mix(back,front,u),y=cut?.sill?mix(cut.sill,cut.skirt(z),v):low+v*(skirtHeight-.025*u);
      return body(s,z,y,.012);
    },dir);
    patch(paint,rails.length-1,lod(5,3,1),(u,v)=>{
      const z=sample(u,rails);return cabin(s,z,v*sideLimit(z));
    },dir,(u,v)=>{
      const z=sample(u,rails),n=cabinNormal(z,v*sideLimit(z)),k=v===0&&cut?.waist?cut.waist(z):0;
      return mirror(s,k?unit(lerp3(n,waistNormal(z),k)):n);
    });
    patch(paint,rails.length-1,lod(5,3,1),(u,v)=>corner(s,sample(u,rails),v),[s,1,0],(u,v)=>{
      const z=sample(u,rails);
      return unit(lerp3(mirror(s,cabinNormal(z,sideLimit(z))),roofNormal(z,s*roofLimit(z)),v));
    });
    lowerTrim?.(s,dir,body);
  }
  underbody();
  patch(paint,cut?lod(18,12,8):lod(36,20,9),zs.length-1,(u,v)=>{
    const z=sample(v);return crown(z,(u*2-1)*roofLimit(z));
  },[0,1,0],(u,v)=>{
    const z=sample(v);return roofNormal(z,(u*2-1)*roofLimit(z));
  });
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

  return {body,face,cabin,edge,crown,arch,rail,sideNormal,roofLimit};
}
