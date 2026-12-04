// World-clock samples: turning away never restarts a jet or impact cloud.
const random=n=>{const v=Math.sin(n*127.1+71.7)*43758.5453;return v-Math.floor(v);};
const fract=n=>n-Math.floor(n);
const jetMetrics=new WeakMap();
function metricsFor(jet){
 let m=jetMetrics.get(jet);
 if(!m){
  const dx=jet.end.x-jet.start.x,dy=jet.end.y-jet.start.y,d=Math.hypot(dx,dy)||1;
  const sdx=jet.end.x-jet.control.x,sdy=jet.end.y-jet.control.y,sd=Math.hypot(sdx,sdy)||1;
  m={
   nozzleBias:fract(Math.sin(jet.start.x*19.3+jet.start.y*41.7+jet.end.x*11.1)*43758.5453),
   axisX:dx/d,axisY:dy/d,splashAxisX:sdx/sd,splashAxisY:sdy/sd,
   csx:jet.control.x-jet.start.x,csy:jet.control.y-jet.start.y,csh:jet.control.height-jet.start.height,
   ecx:jet.end.x-jet.control.x,ecy:jet.end.y-jet.control.y,ech:jet.end.height-jet.control.height
  };
  jetMetrics.set(jet,m);
 }
 return m;
}
export function spraySeed(i){return {phase:random(i+1),angle:random(i+53)*Math.PI*2,size:.55+random(i+9)*.85,rate:1.15+random(i+27)*.8,spread:random(i+90),lod:random(i+114)};}

// Keep the shaded core from disappearing below a pixel at small render targets.
// This changes only the billboard footprint, with strict world-size caps.
// It adds neither emissive light nor a brightness compensation that shimmers.
export function sprayFootprint(width,length,depth,projectionY,renderHeight){
 const pixelWorld=2*Math.max(0,depth)/Math.max(1,projectionY*renderHeight);
 return Math.max(1,Math.min(2.8,.065/width,.10/length,Math.max(1,2.5*pixelWorld/width)));
}

export function sprayDrop(jet,seed,time,impactHeight,splash=false,out=null){
 const m=metricsFor(jet),nozzleBias=m.nozzleBias;
 const t=fract(time*seed.rate+seed.phase),fade=Math.min(1,t*16,(1-t)*10);
 // A packet keeps its launch direction for its entire flight. Only a hidden
 // lifetime wrap changes the next packet; camera turns cannot reseed it.
 const emitted=time-t/seed.rate,packet=emitted*2.17+jet.start.y*1.9+jet.start.x*.73+nozzleBias*5.1;
 const angle=seed.angle+Math.sin(packet)*.85,sinA=Math.sin(angle),cosA=Math.cos(angle);
 let x,y,height,vx,vy,vh,width,length,alpha;
 if(!splash){
  const omt=1-t,ja=omt*omt,jb=2*omt*t,jc=t*t;
  const px=jet.start.x*ja+jet.control.x*jb+jet.end.x*jc,py=jet.start.y*ja+jet.control.y*jb+jet.end.y*jc,pHeight=jet.start.height*ja+jet.control.height*jb+jet.end.height*jc;
  const {axisX,axisY}=m;
  // Narrow at the real nozzle, then a broad, uneven breakup envelope. The
  // central jet remains readable; satellite drops do not line up as beads.
  const spread=(.008+t*t*.46)*seed.spread,spreadRate=.92*t*seed.spread;
  const sway=Math.sin(packet*1.37)*.12,arch=Math.sin(Math.PI*t),archRate=Math.PI*Math.cos(Math.PI*t);
  const across=sinA*spread+sway*arch;
  const acrossRate=sinA*spreadRate+sway*archRate;
  const along=cosA*spread*.26,alongRate=cosA*spreadRate*.26;
  const lift=Math.sin(angle*1.7)*.065*seed.spread;
  x=px-axisY*across+axisX*along;y=py+axisX*across+axisY*along;
  height=pHeight+(impactHeight-.12)*jc+lift*arch;
  vx=2*(omt*m.csx+t*m.ecx)-axisY*acrossRate+axisX*alongRate;
  vy=2*(omt*m.csy+t*m.ecy)+axisX*acrossRate+axisY*alongRate;
  vh=2*(omt*m.csh+t*m.ech)+2*t*(impactHeight-.12)+lift*archRate;
  // Intermittent short filaments tear into smaller round drops, rather than
  // giving every particle the same pale circular silhouette.
  const ligament=seed.spread>.68?ja:0;
  // Rounder, slightly heavier beads: long thin ligaments read as drawn lines.
  width=seed.size*(.014+seed.spread*.012);
  length=seed.size*(.019+ligament*.022+omt*.008);
  const pulseSin=Math.sin(packet*2.1),pulse=.68+.32*pulseSin*pulseSin;
  alpha=fade*pulse*(.48+seed.spread*.42);
 }else{
  // Gravity-driven fan at the actual jet landing; follows incoming momentum.
  const speed=.35+seed.spread*.65;
  vx=m.splashAxisX*speed+cosA*.55;
  vy=m.splashAxisY*speed+sinA*.55;
  const launch=.85+seed.spread*1.25,age=t*2*launch/9.8;
  x=jet.end.x+vx*age;y=jet.end.y+vy*age;
  height=impactHeight+launch*age-4.9*age*age;vh=launch-9.8*age;
  width=seed.size*.022;length=seed.size*(.02+Math.abs(vh)*.008);
  alpha=fade*(1-t*.35)*.86;
 }
 if(out){out.x=x;out.y=y;out.height=height;out.vx=vx;out.vy=vy;out.vh=vh;out.width=width;out.length=length;out.alpha=alpha;out.t=t;return out;}
 return {x,y,height,vx,vy,vh,width,length,alpha,t};
}

export function impactCloud(jet,index,time,impactHeight,out=null){
 const phase=fract(time*(.56+random(index+17)*.18)+random(index+4));
 const direction=Math.sign(jet.end.x-jet.control.x),travel=phase*.24,sinP=Math.sin(Math.PI*phase);
 const x=jet.end.x+direction*travel,y=jet.end.y+Math.sin(index*2.399)*travel*.6;
 const height=impactHeight+.09+phase*.13,width=.23+phase*.43,tall=.12+phase*.20,alpha=sinP*sinP*.65;
 if(out){out.x=x;out.y=y;out.height=height;out.width=width;out.tall=tall;out.alpha=alpha;out.phase=phase;return out;}
 return {x,y,height,width,tall,alpha,phase};
}
