import {doorGap,doorPull,doorTop} from './door.mjs';
import {optic,indicator,housing,smoked} from './optics.mjs';
import {deck,lampEdges,rearPanel,ruby} from './rear.mjs';
import {wingMirror} from './wing_mirror.mjs';
// 2024 Performance. The boot lid separates the rear glass from the carbon lip.
import {curve,shell} from './shell.mjs';
const {PI,sin,abs,min,max,exp}=Math;
const mix=(a,b,t)=>a+(b-a)*t,sat=x=>min(1,max(0,x)),bell=t=>exp(-t*t);
const seq=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const sides=[-1,1],paint=0,chrome=2,head=4,tail=5,turn=8,gun=10,drl=18;
const black=[.004,.006,.009,3],clad=[.021,.025,.031,3],red=[.22,.003,.004,3];

export function model3({d,hi,far,patch,line,box,oval,plate,label}){
  const {hz:Z,hx:X,hy:Y,r:R,wh}=d,low=.131,lip=R+.033;
  const lod=(a,b,c)=>hi?a:far?c:b;
  const windowMat=far?1:[X-.081,.863,-.045,1];
  const sections=[
    [-Z,.923,.923],[-2.319,.963,.985],[-2.243,.97,.979],[-2.076,.974,.994],
    [-1.934,.975,1.035],[-1.701,.976,1.117],[-1.298,.952,1.257],
    [-.939,.919,1.363],[-.606,.894,1.419],[-.334,.877,Y],[-.073,.858,1.406],
    [.226,.845,1.326],[.62,.831,1.158],[1.013,.826,.961],[1.21,.825,.879],
    [1.431,.816,.816],[1.783,.793,.731],[2.017,.749,.671],[2.188,.659,.606],
    [2.318,.548,.531],[Z,.485,.485]
  ];
  const roof=curve(sections,2),belt=curve(sections,1);
  const floor=z=>low+.064*sat((-z-1.91)/.45);
  const width=(z,y)=>X-.052+.049*max(...wh.map(w=>bell((z-w[2])/.538)))
    -.027*bell((belt(z)-y)/.076)-.022*bell((y-.39+.042*z)/.123)
    -.055*sat((low+.237-y)/.237)**1.6-.087*sat((abs(z)-1.795)/.565)**2;
  const panel=hi?rearPanel('model3',.923):null;
  const bend=(z,x,y)=>{
    const f=z>0,q=sat((abs(z)-1.89)/(Z-1.89));
    const recess=f?.035*sat((.29-y)/.14)+.022*sat((y-.388)/.089)
      :.099*sat((.467-y)/.276)+(hi?panel.inset(x,y):.033*bell((y-.612)/.137));
    return z-Math.sign(z)*q**1.7*(recess+(f?.278:.199)*(abs(x)/.832)**3.6);
  };
  const ridge=(z,u)=>.096*sin(PI*abs(u))*bell((abs(u)-.804)/.17)*bell((z-1.858)/.46)*sat((Z-z)/.15);
  const {body,face,crown,cabin,edge,arch}=shell({d,lod,patch,sections,belt,roof,floor,width,bend,ridge,low,lip,
    trim:paint,archWidth:.017,skirtHeight:.081,incline:.411,railLimits:[-2.076,1.21],
    underbody:()=>box(black,0,.184,0,1.382,.09,3.772)});
  const pano=(u,v,o)=>crown(mix(-1.974+.209*u*u,1.142-.115*u*u,v),u*(.898+.039*bell((v-.6)/.245)),o);
  patch(black,lod(26,14,8),lod(48,24,13),(u,v)=>pano(2*u-1,v,.007),[0,1,0]);
  patch(windowMat,lod(26,14,8),lod(48,24,13),(u,v)=>pano((2*u-1)*.982,.01+.973*v,.013),[0,1,0]);
  if(!far){
    for(const v of [.446,.681])line(black,.008,seq(26,u=>pano(2*u-1,v,.015)));
    line(19,.011,seq(12,t=>pano(.544*t-.272,.046,.022)));
    line(gun,.019,seq(36,t=>crown(-2.315+.073*(2*t-1)**4,(2*t-1)*.916,.017)));
    // Front emblem on the sloping nose.
    for(const s of sides){
      patch(chrome,9,2,(u,v)=>crown(2.246+.014*u*u-.01*v,s*.068*u,.008),[0,1,1]);
      patch(chrome,6,3,(u,v)=>crown(2.247+.073*v,s*.019*u*(1-v),.009),[0,1,1]);
    }
    label(31,0,.842,-Z-.008,.473,.051,-1);
  }
  const across=lod(38,22,12);
  const lower=(end,k,w,a,b,o)=>patch(k,across,4,(u,v)=>face(end,(2*u-1)*w,mix(a,b,v),o),[0,0,end]);
  lower(1,black,.48,.178,.308,.011);
  lower(1,gun,.731,.145,.185,.014);
  lower(-1,clad,.728,.196,.398,.012);
  if(hi)for(let i=0;i<3;i++)lower(1,clad,.479,.209+.036*i,.218+.036*i,.016);
  for(const s of sides){
    const dir=[s,0,0],rear=[s*.45,0,-1];
    const win=(z,v,o)=>{
      const h=edge(z),base=.015+.102*sat((-z-.841)/.708)**2;
      return cabin(s,z,mix(base,max(base+.001,h-.045),v)/max(.001,h),o);
    };
    patch(black,lod(42,24,13),5,(u,v)=>win(mix(-1.53,1.038,u),v,.009),dir);
    for(const [a,b] of [[-1.481,-1.076],[-1.035,-.22],[-.132,1.012]]){
      patch(windowMat,lod(17,10,6),5,(u,v)=>win(mix(a,b,u)-.088*v*u,.052+.893*v,.016),dir);
    }
    if(!far){
      for(const [a,b] of [[-1.05,-.84],[-.177,-.156],[.986,.941]]){
        if(hi)doorTop(patch,s,cabin,a,win);
        if(hi)doorGap(patch,s,body,t=>{
          const z=mix(a,b,t)-.04*sin(t*PI);
          return [z,max(arch(z)+.025,mix(belt(z),.216,t))];
        });
        else line(clad,.004,seq(18,t=>{
          const z=mix(a,b,t)-.04*sin(t*PI);
          return body(s,z,max(arch(z)+.025,mix(belt(z),.216,t)),.004);
        }));
      }
      for(const a of [-.945,-.074])if(hi)doorPull(patch,s,body,a+.091,belt(a)-.061,10,{flush:true});
      else patch(black,10,2,(u,v)=>body(s,a+.183*u,belt(a)-.072+(.021+.016*(1-u)**3)*v,.006),dir);
      patch(black,6,1,(u,v)=>body(s,1.015+.137*u,.728+.013*u+.055*v*u,.009),dir);
      if(hi)wingMirror(patch,'model3',s,win(.79,.1,.017),.962,.959,.672);
      else{
        line(black,.023,[win(.79,.1,.017),[s*.957,.928,.732]]);
        oval(black,s*.96,.956,.735,.099,.059,.088);
        oval(paint,s*.96,.974,.747,.1,.046,.082);
        oval(chrome,s*.96,.953,.656,.077,.04,.012);
      }
      line(black,.003,seq(22,t=>crown(mix(1.082,2.219,t),s*(.797-.247*t),.004)));
      for(const x of [.207,.442,.598]){
        const z=face(-1,x,.295)[2];
        box(gun,s*x,.28,z+.028,.021,.148,.119);
      }
    }
    const eye=(u,v,o)=>{
      const z=2.28-.249*u**1.65+(.051+.086*sin(PI*u))*(v-.5);
      return crown(z,s*(.473+.506*u+.031*(v-.5)),o);
    };
    const n=lod(20,12,7),front=[s*.43,1,1];
    patch(black,n,4,(u,v)=>eye(u,v,.011),front);
    if(hi)housing(patch,eye,.011);
    patch(hi?smoked:gun,n,3,(u,v)=>eye(.041+.921*u,.121+.712*v,.016),front);
    if(hi){
      for(const t of [.194,.322,.45,.578])optic(patch,eye,front,t,.51,.052,.197,.023,'matrix');
    }else patch(head,n,2,(u,v)=>eye(.19+.416*u,.419+.301*v,.024),front);
    patch(drl,n,1,(u,v)=>eye(.025+.906*u,.077+.132*v,.027),front);
    const intake=(u,v,o)=>face(1,s*(.517+.201*u+.051*v),.204+.021*u+(.089+.129*u*u)*v,o);
    patch(black,12,4,(u,v)=>intake(u,v,.012),[s*.6,0,1]);
    patch(gun,9,1,(u,v)=>intake(.121+.849*u,.287+.115*v,.021),[s*.6,0,1]);
    patch(hi?indicator:turn,6,1,(u,v)=>eye(.747+.184*u,.52+.196*v,.025),front);
    const lens=(u,v,o)=>face(-1,s*(.367+.422*u),.811+.047*u+(.103+.094*sin(PI*u*.79))*(v-.5),o);
    patch(black,n,4,(u,v)=>lens(u,v,.012),rear);
    if(hi)lampEdges(patch,lens,s,.52,.012);
    patch(hi?ruby:red,hi?32:n,hi?9:4,(u,v)=>lens(.021+.952*u,.049+.877*v,.017),rear);
    patch(tail,n,2,(u,v)=>lens(.034+.902*u,.707+.15*v,.023),rear);
    patch(tail,n,1,(u,v)=>lens(.315+.611*u,.12+.117*v,.023),rear);
    patch(tail,3,4,(u,v)=>lens(.85+.085*u,.185+.584*v,.024),rear);
    patch(hi?22:turn,8,1,(u,v)=>lens(.23+.546*u,.386+.122*v,.028),rear);
    patch(hi?ruby:red,10,2,(u,v)=>body(s,-Z+.481*u,.809+.137*u+(.105-.091*u)*v,.012),dir);
    patch(tail,10,1,(u,v)=>body(s,-Z+.481*u,.887+.063*u+.017*v,.017),dir);
    patch(hi?ruby:red,12,3,(u,v)=>face(-1,s*(.503+.182*u),.423+.033*u+.02*v,.016),rear);
  }
  if(hi){
    deck({id:'model3',patch,face,oval,d},panel);
    patch(gun,46,2,(u,v)=>face(-1,(2*u-1)*.68,.366+.013*v+.024*(2*u-1)**6,.022),[0,0,-1]);
  }
  plate(1,.373,Z+.011);plate(-1,.605,hi?face(-1,0,.605,.012)[2]:-Z+.02);
}
