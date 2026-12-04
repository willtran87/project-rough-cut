import {WALLS,BELL,LANES,SECTORS,ROUGH_ISLANDS,clamp,wrap,refuge,inside,isCut,lineClear,breakableOccludes,wingWreckOccludes,concealed,segmentBox,inPotBunker} from './final-cut-course.js';
import {rigWallHit} from './final-cut-rig.js?v=20261204-transitions';
import {AMBUSH_CORRIDOR_X} from './final-cut-route-layout.js';
import {advanceRollingTravel} from './final-cut-travel.js';
import {BLACKOUT,VALVES,FAIRWAY_HYDRANTS} from './final-cut-basin-layout.js';
import {basinById} from './final-cut-basins.js';
import {tuning} from './final-cut-difficulty.js';

export const FIELD_EDGE_X=25.5;
export const AMBUSH={travelSpeed:28,travelAcceleration:26,cutSpeed:13.6,cutAcceleration:11.5,warning:1.45,lateWarning:1.22,reedWarning:1.18,lift:.24};
// Continuous reed screens flank the outer service roads beyond the stadium apron.
export const AMBUSH_REEDS=[
 {id:'west',x:-29.8,y:58,w:3.2,d:76,h:5.5},
 {id:'east',x:29.8,y:58,w:3.2,d:76,h:5.5},
 {id:'south',x:AMBUSH_CORRIDOR_X,y:33,w:11.5,d:3.4,h:5.3},
 {id:'north',x:AMBUSH_CORRIDOR_X,y:83.5,w:11.5,d:3.4,h:5.3},
 // Screen the far service connection, leaving the public-road opening clear.
 {id:'north-road-west',x:-23.5,y:96.8,w:41,d:2.6,h:5.2},
 {id:'north-road-east',x:23.5,y:96.8,w:41,d:2.6,h:5.2},
];

// On-field passes show a clear 1.05s–1.45s headlight lock-on; Reed Stalks give
// a 1.18s violent reed-shaking tell after the silent engine prowl.
export function attackWarning(r){
 const j=r.rig,stage=r.stage||0;
 if(j?.reedStalk)return AMBUSH.reedWarning*tuning(r).warning;
 const base=stage>=2?1.05:stage===1?1.25:r.pump?1.35:AMBUSH.warning;
 return Math.max(.85,base)*tuning(r).warning;
}

export function ambushTell(r){
 const j=r.rig,a=j.attack;if(!a||(a.inArena&&!j.reedStalk)||j.phase!=='announce'||r.won)return null;
 const reed=AMBUSH_REEDS.find(p=>p.id===a.entry);if(!reed)return null;
 return {entry:a.entry,x:reed.x,y:a.axis==='y'?reed.y:a.from.y,age:j.age,duration:attackWarning(r),strength:.45+.55*Math.sin(Math.min(1,j.age/attackWarning(r))*Math.PI/2)};
}

export function heardPlayer(r){const n=r.lastNoise;return n&&r.time-n.time<9?n:null;}
export const reedsOcclude=(a,b)=>AMBUSH_REEDS.some(p=>segmentBox(a,b,p));
export function seesPlayer(r){
 const dark=(r.blackout&&r.blackout.until>r.time)||r.shiftMode==='blackout';
 const range=(r.rig.rattled||0)>0?7.5:refuge(r.player)?9:dark?BLACKOUT.sight:90;
 // Standing in a sunken bunker keeps your head visible; crouching in sand hides you from far sight unless Joe is close.
 // Tall intact false-cover structures and severed cutting wings also hide you!
 const bunkered=inPotBunker(r.player)&&r.player.crouch&&Math.hypot(r.rig.x-r.player.x,r.rig.y-r.player.y)>11;
 return !concealed(r)&&!bunkered&&lineClear(r.rig,r.player)&&!breakableOccludes(r,r.rig,r.player)&&!wingWreckOccludes(r,r.rig,r.player)&&!reedsOcclude(r.rig,r.player)&&Math.hypot(r.rig.x-r.player.x,r.rig.y-r.player.y)<range;
}
export function observedPlayer(r){return r.lastSight&&r.time-r.lastSight.time<8?r.lastSight:null;}
export function rememberNoise(r){
 const muffled=(SECTORS.some(s=>inside(r.player,s))||ROUGH_ISLANDS.some(s=>inside(r.player,s)))&&!isCut(r,r.player);
 if(r.player.speed>(muffled?5.45:5)&&!(r.player.slide>0)&&!refuge(r.player))r.lastNoise={x:r.player.x,y:r.player.y,time:r.time};
 if(seesPlayer(r)){
  r.lastSight={x:r.player.x,y:r.player.y,time:r.time};
  const b=inPotBunker(r.player);
  if(b)r.lastBunkerSight={id:b.id,x:b.x,y:b.y,time:r.time};
  if(r.pump&&(r.stage||0)<2){
   for(const h of FAIRWAY_HYDRANTS){
    if(r.basins[h.id]?.state!=='spent'&&Math.hypot(r.player.x-h.x,r.player.y-h.y)<3.8){
     r.hydrantBait={id:h.id,x:h.x,y:h.y,time:r.time};break;
    }
   }
  }
 }
}

// Active pursuit sweeps across open fairway turf in Phase 2+ (clear of unbaited hydrants and far staging bank).
export const OPEN_FIELD_SWEEPS=[
 {id:'gap-44',east:{x:FIELD_EDGE_X,y:44},west:{x:-FIELD_EDGE_X,y:44}},
 {id:'diag-mid',east:{x:FIELD_EDGE_X,y:44},west:{x:-FIELD_EDGE_X,y:50}},
 {id:'diag-upper',east:{x:FIELD_EDGE_X,y:66},west:{x:-FIELD_EDGE_X,y:50}},
 {id:'diag-cross',east:{x:FIELD_EDGE_X,y:50},west:{x:-FIELD_EDGE_X,y:66}},
];

const FIELD_SOLIDS=()=>WALLS;
function lineDistance(p,a,b){
 const dx=b.x-a.x,dy=b.y-a.y,len2=dx*dx+dy*dy;
 const t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/len2,0,1);
 return Math.hypot(p.x-(a.x+dx*t),p.y-(a.y+dy*t));
}
function sweepAttack(spec,fromEast,edge=FIELD_EDGE_X){
 const scale=edge/FIELD_EDGE_X,e={x:spec.east.x*scale,y:spec.east.y},w={x:spec.west.x*scale,y:spec.west.y};
 return fromEast?{entry:'east',from:e,to:w}:{entry:'west',from:w,to:e};
}
export function clearAttack(a,r=null){
 const length=Math.hypot(a.to.x-a.from.x,a.to.y-a.from.y),yaw=Math.atan2(a.to.x-a.from.x,a.to.y-a.from.y),solids=FIELD_SOLIDS(r);
 const wb=r?.stage||0;
 for(let d=0;d<=length;d+=.4){const t=d/length;if(rigWallHit({x:a.from.x+(a.to.x-a.from.x)*t,y:a.from.y+(a.to.y-a.from.y)*t,yaw,deployment:1,wingsBroken:wb,phase:'pass',steering:0},solids))return false;}
 return true;
}

export function findHydrantTarget(r,source,target){
 if(!r.pump||(r.stage||0)>=2)return null;
 if(r.lure?.hydrant){
  const h=basinById(r.lure.hydrant);
  if(h&&!h.final&&r.basins[h.id]?.state!=='spent')return h;
 }
 if(r.hydrantBait&&r.time-r.hydrantBait.time<12){
  const h=basinById(r.hydrantBait.id);
  if(h&&!h.final&&r.basins[h.id]?.state!=='spent')return h;
 }
 const active=FAIRWAY_HYDRANTS.filter(h=>r.basins[h.id]?.state!=='spent');
 if(!active.length)return null;
 const pt=r.lure&&['golf ball','hydrant clang'].includes(source)?r.lure:target;
 if(!pt)return null;
 let best=null,bestScore=Infinity;
 for(const h of active){
  const dy=Math.abs(pt.y-h.y),dx=Math.abs(pt.x-h.x);
  if(dy<3.8&&dx<8.5){
   const score=dy+dx*.15;
   if(score<bestScore){bestScore=score;best=h;}
  }
 }
 return best;
}

export function planAmbush(r,lane,source,trap,stripOnly=false,hydrant=null,aimTarget=null){
 const j=r.rig,target=aimTarget||(j.seen?r.player:source==='observed player'?observedPlayer(r):heardPlayer(r));
 const fromEast=j.x>=0,stage=r.stage||0;
 // Long-range Matador alignment: if you line an active hydrant directly up between Joe and yourself, he charges it!
 if(!stripOnly&&!trap&&!hydrant&&r.pump&&stage<2&&target&&target.y>20.5){
  for(const h of FAIRWAY_HYDRANTS){
   if(r.basins[h.id]?.state==='spent')continue;
   if(Math.abs(target.y-h.y)<2.2&&(fromEast?target.x<h.x+1.5:target.x>h.x-1.5)){hydrant=h;break;}
  }
 }
 const specialLure=stripOnly||trap||!!hydrant||['groundskeeping bell','golf ball','hydrant clang'].includes(source);
 const stageFirstStalk=((j.stalkStageMask||0)&(1<<stage))===0;
 const lostTrackStalk=stage===1&&(r.time-(j.lastStalkAt??-99))>28&&!j.seen&&(!r.lastSight||r.time-r.lastSight.time>7.5);
 const canStalk=!specialLure&&stage>=1&&(stageFirstStalk||lostTrackStalk)&&!refuge(r.player)&&r.player.y>22&&(source==='observed player'||source==='running footsteps'||j.passSerial>=3);
 const outerTravel=canStalk||(trap&&j.x<0)||Math.abs(j.x)>28.5;
 const startEdge=outerTravel?30:FIELD_EDGE_X,endEdge=FIELD_EDGE_X;

 const eastStrip=y=>({entry:'east',from:{x:startEdge,y},to:{x:-endEdge,y}});
 const westStrip=y=>({entry:'west',from:{x:-startEdge,y},to:{x:endEdge,y}});
 let entry=fromEast?'east':'west',custom=null;

 if(hydrant){
  const dir=fromEast?-1:1,wingSide=stage===0?-1:1;
  const chargeY=clamp(hydrant.y+dir*wingSide*2.15,24,86);
  custom=fromEast?eastStrip(chargeY):westStrip(chargeY);
 }else if(trap){
  // Always cross the Nursery Swale from East to West so Joe hits the saturated
  // swale at x=+8 before reaching the west bank or Grounds Bell at x<0.
  custom={entry:'east',from:{x:outerTravel?30:FIELD_EDGE_X,y:74},to:{x:-FIELD_EDGE_X,y:74}};
 }else if(!specialLure&&target&&target.y>20.5){
  if((canStalk||Math.abs(j.x)>28.5)&&j.x>0&&target.x>AMBUSH_CORRIDOR_X-5.25&&target.y>31&&target.y<85){
   entry=j.passSerial%2?'north':'south';
  }else if(Math.abs(target.x)<=20.2){
   // Full-course pursuit: Joe covers EVERY row & false-cover obstacle across the fairway (y = 22..91.7)!
   const minY=stage>=2?22.2:stage===1?23.8:25.2,maxY=stage>=2?89.8:stage===1?88.2:88.0;
   let passY=clamp(target.y,minY,maxY);
   if(r.pump&&stage<2)for(const h of FAIRWAY_HYDRANTS)if(r.basins[h.id]?.state!=='spent'&&Math.abs(passY-h.y)<(stage===0?5.6:3.9))passY=clamp(h.y+(passY>=h.y?1:-1)*(stage===0?5.7:4.0),minY,maxY);
   if(stage>=2&&r.water>=.95&&Math.abs(passY-74)<6.5)passY=passY<74?67.2:80.8;
   if(stage>=1&&j.passSerial%2===1&&Math.abs(target.x)<16.5&&Math.abs(j.y-passY)>3.5){
    const yFrom=clamp(passY+clamp(j.y-passY,-7.5,7.5),minY,maxY);
    const tHit=clamp((fromEast?startEdge-target.x:target.x+startEdge)/(startEdge+endEdge),.2,.8);
    const yTo=clamp(yFrom+(passY-yFrom)/tHit,minY,maxY);
    const cand=fromEast?{entry:'east',from:{x:startEdge,y:yFrom},to:{x:-endEdge,y:yTo}}:{entry:'west',from:{x:-startEdge,y:yFrom},to:{x:endEdge,y:yTo}};
    const hitsUnbaited=(r.pump&&stage<2&&FAIRWAY_HYDRANTS.some(h=>r.basins[h.id]?.state!=='spent'&&lineDistance(h,cand.from,cand.to)<(stage===0?5.6:3.9)))||(stage>=2&&r.water>=.95&&lineDistance({x:8,y:74},cand.from,cand.to)<7);
    custom=hitsUnbaited?(fromEast?eastStrip(passY):westStrip(passY)):cand;
   }else{
    custom=fromEast?eastStrip(passY):westStrip(passY);
   }
  }
 }
 if(entry==='north'||entry==='south'){if(j.y<43)entry='south';else if(j.y>68)entry='north';}
 if(specialLure&&!trap)entry=fromEast?'east':'west';

 let a=custom||(entry==='east'?eastStrip(LANES[lane]):entry==='west'?westStrip(LANES[lane]):entry==='north'?{entry,from:{x:AMBUSH_CORRIDOR_X,y:85},to:{x:AMBUSH_CORRIDOR_X,y:31}}:{entry,from:{x:AMBUSH_CORRIDOR_X,y:31},to:{x:AMBUSH_CORRIDOR_X,y:85}});
 if(!trap&&!hydrant&&!clearAttack(a,r))a=fromEast?eastStrip(LANES[lane]):westStrip(LANES[lane]);
 const yaw=Math.atan2(a.to.x-a.from.x,a.to.y-a.from.y);
 const axis=a.from.y===a.to.y?'x':a.from.x===a.to.x?'y':'seg';
 return {...a,yaw,axis,source,hydrant:hydrant?.id||null,reedStalk:canStalk,inArena:!outerTravel,lockedAt:r.time};
}

export function ambushPath(j,a){
 if(a.inArena)return [{...a.from}];
 const startSide=j.x<0?-1:1,endSide=a.entry==='west'?-1:1,outer=39;
 const points=[{x:startSide*outer,y:j.y}];
 if(startSide!==endSide)points.push({x:startSide*outer,y:101},{x:endSide*outer,y:101});
 points.push({x:endSide*outer,y:a.from.y},{...a.from});
 return points.filter((p,i)=>!i||Math.hypot(p.x-points[i-1].x,p.y-points[i-1].y)>.01);
}

// Quintic Bezier helper for visible, four-wheel-steered skid-turns inside the
// floodlit fairway apron (x within ±24.8, completely inside the reed screens).
const C5=[1,5,10,10,5,1],C4=[1,4,6,4,1],C3=[1,3,3,1];
function evalQuintic(pts,t){
 const u=1-t;let x=0,y=0,dx=0,dy=0,ddx=0,ddy=0;
 for(let i=0;i<6;i++){const w=C5[i]*u**(5-i)*t**i;x+=w*pts[i].x;y+=w*pts[i].y;}
 for(let i=0;i<5;i++){const w=5*C4[i]*u**(4-i)*t**i;dx+=w*(pts[i+1].x-pts[i].x);dy+=w*(pts[i+1].y-pts[i].y);}
 for(let i=0;i<4;i++){const w=20*C3[i]*u**(3-i)*t**i;ddx+=w*(pts[i+2].x-2*pts[i+1].x+pts[i].x);ddy+=w*(pts[i+2].y-2*pts[i+1].y+pts[i].y);}
 const ds=Math.max(1e-6,Math.hypot(dx,dy));
 return {x,y,yaw:Math.atan2(dx,dy),curvature:(dy*ddx-dx*ddy)/(ds*ds*ds)};
}
function sampleQuintic(pts,samples=72){
 const out=[];let dist=0;
 for(let i=0;i<=samples;i++){
  const p=evalQuintic(pts,i/samples);
  if(out.length)dist+=Math.hypot(p.x-out.at(-1).x,p.y-out.at(-1).y);
  out.push({...p,distance:dist,steering:clamp(Math.atan(1.55*p.curvature)/.7,-.65,.65)});
 }
 return out;
}

export function planArenaTurn(j,a,stage=0){
 const side=Math.sign(a.from.x)||(j.x>=0?1:-1),outerX=side*27.2,midX=side*26.35;
 const y0=clamp(j.y,23,88),y1=clamp(a.from.y,23,88),dy=y1-y0;
 const s0x=Math.sin(j.yaw),s0y=Math.cos(j.yaw),e1x=Math.sin(a.yaw),e1y=Math.cos(a.yaw);
 const clampSide=x=>side>0?clamp(x,FIELD_EDGE_X,27.35):clamp(x,-27.35,-FIELD_EDGE_X);
 let samples=[];
 if(Math.abs(dy)>=6.5){
  const span=Math.min(5.5,Math.abs(dy)*.3),dirY=Math.sign(dy);
  samples=sampleQuintic([
   {x:j.x,y:y0},
   {x:clampSide(j.x+s0x*1.6),y:clamp(y0+s0y*1.6,22.5,89)},
   {x:outerX,y:clamp(y0+dirY*span,22.5,89)},
   {x:outerX,y:clamp(y1-dirY*span,22.5,89)},
   {x:clampSide(a.from.x-e1x*1.6),y:clamp(y1-e1y*1.6,22.5,89)},
   {x:a.from.x,y:y1},
  ],80);
 }else{
  // Tight teardrop hairpin on the floodlit apron when returning along the same or adjacent lane.
  const loopDir=y0>76?-1:1,yApex=clamp(y0+loopDir*8.2,23,88.5);
  const first=sampleQuintic([
   {x:j.x,y:y0},
   {x:clampSide(j.x+s0x*1.6),y:clamp(y0+s0y*1.6,22.5,89)},
   {x:outerX,y:clamp(y0+loopDir*2.8,22.5,89)},
   {x:outerX,y:clamp(yApex-loopDir*2.2,22.5,89)},
   {x:midX,y:clamp(yApex-loopDir*.8,22.5,89)},
   {x:midX,y:yApex},
  ],48);
  const second=sampleQuintic([
   {x:midX,y:yApex},
   {x:midX,y:clamp(yApex-loopDir*1.4,22.5,89)},
   {x:outerX,y:clamp(y1+loopDir*3.2,22.5,89)},
   {x:outerX,y:clamp(y1+loopDir*1.2,22.5,89)},
   {x:clampSide(a.from.x-e1x*1.6),y:clamp(y1-e1y*1.6,22.5,89)},
   {x:a.from.x,y:y1},
  ],48);
  const offset=first.at(-1).distance;
  samples=[...first,...second.slice(1).map(p=>({...p,distance:p.distance+offset}))];
 }
 const length=Math.max(.01,samples.at(-1).distance);
 const hairpin=Math.abs(dy)<6.5;
 const cruise=hairpin?(stage>=2?11.8:stage===1?8.4:7.6):(stage>=2?14.5:stage===1?11.2:9.6);
 const accel=hairpin?(stage>=2?11.5:8.2):(stage>=2?15.5:11.5);
 const peak=Math.min(cruise,Math.sqrt(accel*length)),ramp=peak/accel,duration=length/peak+ramp;
 return {samples,length,peak,accel,ramp,duration,time:0,travelled:0};
}

export function advanceArenaTurn(j,dt,stage=0){
 if(!j.arenaTurn)j.arenaTurn=planArenaTurn(j,j.attack,stage);
 const t=j.arenaTurn;t.time=Math.min(t.duration,t.time+dt);
 const rem=t.duration-t.time,rd=t.peak*t.ramp/2;
 const speed=t.time<t.ramp?t.accel*t.time:rem<t.ramp?t.accel*rem:t.peak;
 const dist=t.time<t.ramp?t.accel*t.time*t.time/2:rem<t.ramp?t.length-t.accel*rem*rem/2:rd+(t.time-t.ramp)*t.peak;
 const s=t.samples;let lo=0,hi=s.length-1;
 while(hi-lo>1){const m=(lo+hi)>>1;if(s[m].distance<dist)lo=m;else hi=m;}
 const a=s[lo],b=s[hi],u=clamp((dist-a.distance)/Math.max(1e-9,b.distance-a.distance),0,1);
 const nx=a.x+(b.x-a.x)*u,ny=a.y+(b.y-a.y)*u,nyaw=wrap(a.yaw+wrap(b.yaw-a.yaw)*u),nsteer=a.steering+(b.steering-a.steering)*u;
 if(rigWallHit({...j,x:nx,y:ny,yaw:nyaw,phase:'turn',deployment:0},WALLS))return 'blocked';
 j.x=nx;j.y=ny;j.yaw=nyaw;j.steering=nsteer;j.speed=speed;j.travelSpeed=speed;
 j.distance+=Math.max(0,dist-t.travelled);t.travelled=dist;j.reverse=false;
 if(t.time>=t.duration){
  Object.assign(j,{...j.attack.from,yaw:j.attack.yaw,speed:0,steering:0,arenaTurn:null});
  j.path=[];return true;
 }
 return false;
}

export function advanceAmbushTravel(j,dt,stage=0){
 if(j.attack?.inArena)return advanceArenaTurn(j,dt,stage);
 return advanceRollingTravel(j,dt);
}

export function ambushMotion(j,dt){
 const a=j.attack,dx=a.to.x-a.from.x,dy=a.to.y-a.from.y,length=Math.hypot(dx,dy),accel=AMBUSH.cutAcceleration;
 const peak=Math.min(AMBUSH.cutSpeed,Math.sqrt(accel*length)),ramp=peak/accel,rd=peak*ramp/2,duration=length/peak+ramp;
 const progress=clamp(((j.x-a.from.x)*dx+(j.y-a.from.y)*dy)/length,0,length);
 const t=progress<rd?Math.sqrt(2*progress/accel):progress<=length-rd?ramp+(progress-rd)/peak:duration-Math.sqrt(2*(length-progress)/accel);
 const time=Math.min(duration,t+dt),remaining=duration-time;
 const speed=time<ramp?accel*time:remaining<ramp?accel*remaining:peak;
 const travel=time<ramp?accel*time*time/2:remaining<ramp?length-accel*remaining*remaining/2:rd+(time-ramp)*peak;
 return {x:a.from.x+dx*travel/length,y:a.from.y+dy*travel/length,speed,done:time>=duration};
}
export function wetFooting(r){return r.water>.25&&r.player.x>2&&r.player.x<14&&r.player.y>68&&r.player.y<80&&!refuge(r.player);}
