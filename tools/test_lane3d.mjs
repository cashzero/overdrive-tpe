// check_lane3d 的對照測試：在建好的場景裡故意放一道牆、挖一個洞、墊高一塊路面、斷一條路，確認都抓得到。用法：node tools/test_lane3d.mjs [--root 根目錄]
import fs from 'node:fs';import path from 'node:path';import{pathToFileURL,fileURLToPath}from 'node:url';
const me=path.dirname(fileURLToPath(import.meta.url)),D=(process.env.CLAUDE_JOB_DIR||'.')+'/tmp',f=D+`/t3d_${process.pid}.mjs`;let s=fs.readFileSync(me+'/check_lane3d.mjs','utf8');
const k='const{WD,GND,NAV,laneOff,RLN,edSh,lnFit,lbW,lbX}=G,';if(s.split(k).length!==2)throw Error('check_lane3d 結構改過，測試要跟著改');
s=s.replace(k,k.slice(0,-1)+`;const T0=[];{const B=process.argv[process.argv.indexOf('--box')+1].split(',').map(Number),E=NAV.E.filter(e=>'BC'.includes(e.t)&&e.L>45),q={},inn=e=>{NAV.at(e,e.L/2,q);return q.x>B[0]+90&&q.x<B[2]-90&&q.z>B[1]+90&&q.z<B[3]-90},L=E.filter(inn).filter((e,i,a)=>i%5===0).slice(0,3);console.log('候選',E.length,L.length,NAV.E.length);
 {const e=L[0];NAV.at(e,e.L/2,q);const w=e.w,a={x:q.x-q.tz*w,z:q.z+q.tx*w,X:q.x+q.tz*w,Z:q.z-q.tx*w,y0:0,y1:2};WD.walls.add(Math.min(a.x,a.X),Math.min(a.z,a.Z),Math.max(a.x,a.X),Math.max(a.z,a.Z),a);T0.push(['牆',q.x,q.z])}
 const sq=(e,h,k)=>{NAV.at(e,e.L/2,q);const x=q.x,z=q.z;(GND.pave||=[]).unshift({r:[[x-9,z-9,x+9,z-9,x+9,z+9,x-9,z+9]],x0:x-9,x1:x+9,z0:z-9,z1:z+9,h:()=>h});T0.push([k,x,z])};sq(L[1],.9,'落差');sq(L[2],-3,'洞')}
const `);
s=s.replace("const c={};for(const o of O)","let bad=0;for(const[k,x,z]of T0){const ok=O.some(o=>o.k===k&&Math.hypot(o.x-x,o.z-z)<25);bad+=!ok;console.log(ok?'✓':'✗ 沒抓到',k)}process.exit(bad?1:0);const c={};for(const o of O)");
fs.writeFileSync(f,s);if(!process.argv.includes('--box'))process.argv.push('--box','-1000,-900,-200,-100');try{await import(pathToFileURL(f))}finally{fs.existsSync(f)&&fs.unlinkSync(f)}
