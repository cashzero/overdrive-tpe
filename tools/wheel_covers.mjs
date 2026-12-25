// Tesla 兩款 19 吋輪圈蓋。
const {PI,cos,sin}=Math,mix=(a,b,t)=>a+(b-a)*t;
const alloy=9,gun=10,silver=[.42,.45,.49,3],smoke=[.055,.063,.071,3];

// Seven pairs of swept, two-tone vanes on the 19-inch Gemini cover.
export function gemini({s,cx,cy,z,half,rim,hi,ring,patch}){
  ring(alloy,[[rim,half],[rim-.007,half+.006],[rim-.018,half+.005],[rim-.022,half]]);
  ring(silver,[[.092,half+.013],[.039,half+.019],[0,half+.019]]);
  ring(gun,[[.039,half+.019],[.031,half+.02],[0,half+.02]]);
  for(let i=0;i<7;i++){
    const a=i*2*PI/7;
    function blade(mat,start,end,offset){
      patch(mat,hi?7:3,hi?3:1,(u,v)=>{
        const r=mix(.065,rim-.01,u),angle=a+mix(mix(...start,u),mix(...end,u),v);
        const x=cx+half+.015-.012*u*u+offset+.002*sin(PI*v);
        return [s*x,cy+r*cos(angle),z+r*sin(angle)];
      },[s,0,0]);
    }
    blade(smoke,[-.46,-.19],[.435,.462],0);
    blade(silver,[-.45,-.188],[.19,.095],.003);
    blade(alloy,[.236,.298],[.401,.433],.004);
  }
}

// 19-inch wheel covers. Each vane has a recessed graphite trailing edge.
export function crossflow({s,cx,cy,z,half,rim,hi,ring,patch}){
  ring(gun,[[rim,half],[rim*.97,half+.006],[rim*.91,half+.004],[rim*.86,half]]);
  for(let i=0;i<7;i++){
    const pt=(u,v,o)=>{
      const r=mix(.046,rim*.974,u),a=(i+.13*u)*2*PI/7+v*(.64-.29*u);
      return [s*(cx+half+.008+.013*sin(PI*u)+o),cy+r*cos(a),z+r*sin(a)];
    };
    for(const [k,a,b] of [[gun,-.56,-.21],[alloy,-.21,.19],[gun,.19,.52]]){
      patch(k,hi?8:3,hi?3:1,(u,v)=>pt(u,mix(a,b,v),.005*sin(PI*v)),[s,0,0]);
    }
    if(hi)patch(gun,7,3,(u,v)=>pt(u,.52+.41*v*u,-.006),[s,0,0]);
  }
  ring(gun,[[.052,half+.012],[.042,half+.022],[0,half+.022]]);
  ring(alloy,[[.038,half+.023],[.036,half+.024]]);
}
