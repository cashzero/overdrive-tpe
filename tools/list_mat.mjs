import {createRequire} from 'module';import {pathToFileURL} from 'url';
const S=process.argv[2],req=createRequire(S+'/npm/x.js');const imp=async m=>import(pathToFileURL(req.resolve(m)));
const {NodeIO}=await imp('@gltf-transform/core');const {ALL_EXTENSIONS}=await imp('@gltf-transform/extensions');
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
for(const f of process.argv.slice(3)){const d=await io.read(f);console.log('==',f);let B=[[9e9,9e9,9e9],[-9e9,-9e9,-9e9]];const L=[];
 for(const n of d.getRoot().listNodes()){const m=n.getMesh();if(!m)continue;const M=n.getWorldMatrix();for(const p of m.listPrimitives()){const a=p.getAttribute('POSITION'),v=[],b=[[9e9,9e9,9e9],[-9e9,-9e9,-9e9]];for(let i=0;i<a.getCount();i++){a.getElement(i,v);for(let k=0;k<3;k++){const q=M[k]*v[0]+M[4+k]*v[1]+M[8+k]*v[2]+M[12+k];b[0][k]=Math.min(b[0][k],q);b[1][k]=Math.max(b[1][k],q);B[0][k]=Math.min(B[0][k],q);B[1][k]=Math.max(B[1][k],q)}}
  L.push([n.getName(),p.getMaterial()?.getName(),(p.getIndices()?.getCount()||a.getCount())/3|0,b,p.getMaterial()?.getBaseColorTexture()?'TEX':''])}}
 const s=B[1].map((v,i)=>v-B[0][i]);console.log('size',s.map(v=>v.toFixed(2)).join(' '));for(const[n,m,t,b,x]of L)console.log(m,'|',n,t,x,b.map(r=>r.map((v,i)=>((v-B[0][i])/s[i]).toFixed(2)).join(',')).join(' .. '))}
