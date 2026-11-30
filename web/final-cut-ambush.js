import {WALLS,BELL,LANES,SECTORS,clamp,wrap,refuge,inside,isCut,lineClear,concealed,segmentBox} from './final-cut-course.js';
import {rigWallHit} from './final-cut-rig.js?v=20261129-nowalls1';
import {AMBUSH_CORRIDOR_X} from './final-cut-route-layout.js';
import {advanceRollingTravel} from './final-cut-travel.js?v=20261129-nowalls1';
import {BLACKOUT,VALVES} from './final-cut-basin-layout.js';
import {tuning} from './final-cut-difficulty.js';

export const AMBUSH={travelSpeed:28,travelAcceleration:26,cutSpeed:13.6,cutAcceleration:11.5,warning:.95,lateWarning:.82,lift:.24};
// Continuous reed screens flank the entire open fairway on both sides.
// These are fixed world locations, never grass spawned around the camera.
export const AMBUSH_REEDS=[
 {id:'west',x:-27.8,y:58,w:3.2,d:76,h:5.5},
 {id:'east',x:27.8,y:58,w:3.2,d:76,h:5.5},
 {id:'south',x:AMBUSH_CORRIDOR_X,y:33,w:11.5,d:3.4,h:5.3},
 {id:'north',x:AMBUSH_CORRIDOR_X,y:83.5,w:11.5,d:3.4,h:5.3},
 // Screen the far service connection, leaving the public-road opening clear.
 {id:'north-road-west',x:-23.5,y:96.8,w:41,d:2.6,h:5.2},
 {id:'north-road-east',x:23.5,y:96.8,w:41,d:2.6,h:5.2},
];
// Each time the machine is held he gives a little less warning.
export function attackWarning(r){return Math.max(.72,(r.pump?AMBUSH.lateWarning:AMBUSH.warning)-.08*(r.stage||0))*tuning(r).warning;}
export function ambushTell(r){
 const j=r.rig,a=j.attack;if(!a||j.phase!=='announce'||r.won)return null;
 const reed=AMBUSH_REEDS.find(p=>p.id===a.entry);
 return {entry:a.entry,x:reed.x,y:a.axis==='y'?reed.y:a.from.y,age:j.age,duration:attackWarning(r),strength:.45+.55*Math.sin(Math.min(1,j.age/attackWarning(r))*Math.PI/2)};
}
export function heardPlayer(r){const n=r.lastNoise;return n&&r.time-n.time<9?n:null;}
export const reedsOcclude=(a,b)=>AMBUSH_REEDS.some(p=>segmentBox(a,b,p));
// With the floodlights down he sees only what his own lamps reach; a direct ball strike on his canopy briefly breaks his long-range lock.
export function seesPlayer(r){
 const dark=(r.blackout&&r.blackout.until>r.time)||r.shiftMode==='blackout';
 const range=(r.rig.rattled||0)>0?7.5:refuge(r.player)?9:dark?BLACKOUT.sight:90;
 return !concealed(r)&&lineClear(r.rig,r.player)&&!reedsOcclude(r.rig,r.player)&&Math.hypot(r.rig.x-r.player.x,r.rig.y-r.player.y)<range;
}
export function observedPlayer(r){return r.lastSight&&r.time-r.lastSight.time<8?r.lastSight:null;}
export function rememberNoise(r){
 const muffled=SECTORS.some(s=>inside(r.player,s))&&!isCut(r,r.player);
 if(r.player.speed>(muffled?5.45:5)&&!(r.player.slide>0)&&!refuge(r.player))r.lastNoise={x:r.player.x,y:r.player.y,time:r.time};
 if(seesPlayer(r))r.lastSight={x:r.player.x,y:r.player.y,time:r.time};
}
// Multi-lane & diagonal sweeps across the entire open fairway and far 18th green (y = 26..88).
export const OPEN_FIELD_SWEEPS=[
 {id:'gap-38',east:{x:30,y:38},west:{x:-30,y:38}},
 {id:'gap-44',east:{x:30,y:44},west:{x:-30,y:44}},
 {id:'gap-61',east:{x:30,y:61.5},west:{x:-30,y:61.5}},
 {id:'far-87',east:{x:30,y:87},west:{x:-30,y:87}},
 {id:'mid-south',east:{x:30,y:44},west:{x:-30,y:26}},
 {id:'mid-north',east:{x:30,y:38},west:{x:-30,y:50}},
 {id:'upper-gap',east:{x:30,y:61.5},west:{x:-30,y:66}},
 {id:'far-diag',east:{x:30,y:88.5},west:{x:-30,y:87.2}},
];
const FIELD_SOLIDS=()=>[...WALLS,...VALVES,{...BELL,w:.4,d:.4,h:2}];
function lineDistance(p,a,b){
 const dx=b.x-a.x,dy=b.y-a.y,len2=dx*dx+dy*dy;
 const t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/len2,0,1);
 return Math.hypot(p.x-(a.x+dx*t),p.y-(a.y+dy*t));
}
function sweepAttack(spec,fromEast){
 return fromEast?{entry:'east',from:{...spec.east},to:{...spec.west}}:{entry:'west',from:{...spec.west},to:{...spec.east}};
}
export function clearAttack(a){
 const length=Math.hypot(a.to.x-a.from.x,a.to.y-a.from.y),yaw=Math.atan2(a.to.x-a.from.x,a.to.y-a.from.y),solids=FIELD_SOLIDS();
 for(let d=0;d<=length;d+=.4){const t=d/length;if(rigWallHit({x:a.from.x+(a.to.x-a.from.x)*t,y:a.from.y+(a.to.y-a.from.y)*t,yaw,deployment:1,phase:'pass',steering:0},solids))return false;}
 return true;
}
export function planAmbush(r,lane,source,trap,stripOnly=false){
 const j=r.rig,target=j.seen?r.player:source==='observed player'?observedPlayer(r):heardPlayer(r),east={entry:'east',from:{x:30,y:LANES[lane]},to:{x:-30,y:LANES[lane]}};
 const west={entry:'west',from:east.to,to:east.from},fromEast=j.x>=0;
 const basinActive=r.basins&&Object.entries(r.basins).some(([id,b])=>id!=='swale'&&['filling','full'].includes(b.state));
 const specialLure=stripOnly||trap||basinActive||['groundskeeping bell','golf ball','telemetry ping'].includes(source);
 let entry=fromEast?'east':'west',custom=null;
 if(!specialLure&&target){
  if(j.x>0&&target.x>AMBUSH_CORRIDOR_X-5.25&&target.y>31&&target.y<85)entry=j.passSerial%2?'north':'south';
  else{
   // Pick whichever lane or intermediate/diagonal sweep passes closest to the player,
   // breaking ties in favor of the main lane so standard lane targets stay crisp.
   const baseDist=Math.abs(target.y-LANES[lane]);
   let best=null,bestDist=baseDist-.8;
   for(const s of OPEN_FIELD_SWEEPS){
    const d=lineDistance(target,s.west,s.east);
    if(d<bestDist){bestDist=d;best=s;}
   }
   if(best)custom=sweepAttack(best,fromEast);
  }
 }else if(!specialLure&&source==='mowing schedule'){
  // Modulo 9 is coprime to 2 and 4; mixes straight hollow strips, corridor runs,
  // intermediate half-lanes, and diagonals while keeping every hollow reachable.
  const m=j.passSerial%9;
  if(j.x>0&&m===2)entry='north';
  else if(j.x>0&&m===5)entry='south';
  else if(m===3||m===7)custom=sweepAttack(OPEN_FIELD_SWEEPS[j.passSerial%OPEN_FIELD_SWEEPS.length],fromEast);
 }
 // Use the nearby end of the eastern corridor instead of driving its full
 // length just to alternate. Mid-course departures retain the variation.
 if(entry==='north'||entry==='south'){if(j.y<43)entry='south';else if(j.y>68)entry='north';}
 if(specialLure)entry=fromEast?'east':'west';
 let a=custom||(entry==='east'?east:entry==='west'?west:entry==='north'?{entry,from:{x:AMBUSH_CORRIDOR_X,y:85},to:{x:AMBUSH_CORRIDOR_X,y:31}}:{entry,from:{x:AMBUSH_CORRIDOR_X,y:31},to:{x:AMBUSH_CORRIDOR_X,y:85}});
 // Attack the swale from whichever headland Joe is already on (fast 2-3s U-turn!).
 if(trap)a=fromEast?{entry:'east',from:{x:30,y:74},to:{x:-30,y:74}}:{entry:'west',from:{x:-30,y:74},to:{x:30,y:74}};
 if(!trap&&!clearAttack(a))a=fromEast?east:west;
 const yaw=Math.atan2(a.to.x-a.from.x,a.to.y-a.from.y);
 const axis=a.from.y===a.to.y?'x':a.from.x===a.to.x?'y':'seg';
 return {...a,yaw,axis,source,lockedAt:r.time};
}
export function ambushPath(j,a){
 const startSide=j.x<0?-1:1,endSide=a.entry==='west'?-1:1,outer=39;
 const points=[{x:startSide*outer,y:j.y}];
 if(startSide!==endSide)points.push({x:startSide*outer,y:101},{x:endSide*outer,y:101});
 points.push({x:endSide*outer,y:a.from.y},{...a.from});
 return points.filter((p,i)=>!i||Math.hypot(p.x-points[i-1].x,p.y-points[i-1].y)>.01);
}
// Curved, heading-matched service travel; corners never own a stop/pivot.
export const advanceAmbushTravel=(j,dt)=>advanceRollingTravel(j,dt);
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
