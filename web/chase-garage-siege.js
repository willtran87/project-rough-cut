// The garage is a refuge only for as long as it takes to lock it. A player who
// gets inside and waits is punished: Joe backs off and rams the two entrance
// bollards, and the second hit shears them so the mower can drive in.
import {angleDelta,clamp,distance} from './back-nine-course.js';
import {emitCourseCue} from './back-nine-course-fx.js';

export const SIEGE_HITS=2,SIEGE_FIRST_WAIT=2.2,SIEGE_NEXT_WAIT=2.8;
const MOUTH={x:-23,y:797.2},BACK_Y=791.6,BOLLARDS={x:-23,y:800};
export const createSiege=()=>({phase:'none',timer:0,hits:0,hitAt:-99,breachedAt:null,serial:0});
export const garageBreached=run=>run?.siege?.breachedAt!=null;
/** True while the player stands in the bay, the same test that parks Joe at the mouth. */
export const playerInBay=actor=>actor.y>800&&Math.abs(actor.x+23)<5.5;

function steer(j,yaw,rate,dt){j.yaw+=clamp(angleDelta(yaw,j.yaw),-rate*dt,rate*dt);}

/**
 * Drives Joe while the siege owns him. Returns null when it does not (normal
 * pursuit continues), otherwise {contact} for the caller's damage rules.
 */
export function stepGarageSiege(run,dt,actor,chaseMove){
 const s=run.siege,j=run.joe;if(!s||run.mode!=='driving')return null;
 const inside=playerInBay(actor);
 if(s.breachedAt!==null){
  // Inside with him, or leaving a bay the route planner still treats as shut.
  if(!inside&&j.y<798.5)return null;
  const target=inside?actor:{x:-23,y:794},before={x:j.x,y:j.y,yaw:j.yaw};
  steer(j,Math.atan2(target.x-j.x,target.y-j.y),1.9,dt);
  const aligned=Math.abs(angleDelta(Math.atan2(target.x-j.x,target.y-j.y),j.yaw))<.7;
  j.mode='charging';j.speed+=((aligned?8.5:2.5)-j.speed)*(1-Math.exp(-dt*4));j.route=[];j.repath=0;
  return {contact:!!(chaseMove(j,dt,1.65,actor,'mower',before)&2),incoming:j.speed};
 }
 if(!inside){if(s.phase!=='none'){s.phase='none';s.timer=0;}return null;}
 if(s.phase==='none'){
  if(distance(j,MOUTH)>2.6)return null;
  s.phase='wait';s.timer=s.hits?SIEGE_NEXT_WAIT:SIEGE_FIRST_WAIT;
 }
 const before={x:j.x,y:j.y,yaw:j.yaw};j.route=[];j.repath=0;
 if(s.phase==='wait'){
  j.mode='watching';j.speed=Math.max(0,j.speed-dt*8);steer(j,0,1.6,dt);
  s.timer-=dt;if(s.timer<=0){s.phase='backoff';s.timer=2.4;}
  return {contact:false,incoming:0};
 }
 if(s.phase==='backoff'){
  // Reverse square to the doorway so the charge meets both posts at once.
  j.mode='watching';steer(j,Math.atan2((MOUTH.x-j.x)*.6,8),1.2,dt);j.speed+=(-5.5-j.speed)*(1-Math.exp(-dt*5));
  const hit=chaseMove(j,dt,1.65,actor,'mower',before);s.timer-=dt;
  if(j.y<=BACK_Y||s.timer<=0||hit&1){s.phase='charge';s.timer=2.6;j.speed=0;}
  return {contact:!!(hit&2),incoming:j.speed};
 }
 // charge
 j.mode='charging';steer(j,Math.atan2(MOUTH.x-j.x,Math.max(1,MOUTH.y+3-j.y)),1.4,dt);j.speed=Math.min(13.5,Math.max(0,j.speed)+dt*10);
 const incoming=j.speed,hit=chaseMove(j,dt,1.65,actor,'mower',before);s.timer-=dt;
 if((hit&1&&j.y>795.6)||s.timer<=0){
  s.hits++;s.hitAt=run.time;s.serial++;j.speed=0;
  const power=clamp(incoming/13.5,.5,1);
  emitCourseCue(run.courseFX,'metal',BOLLARDS,power);
  if(s.hits>=SIEGE_HITS){
   s.breachedAt=run.time;s.phase='breached';
   run.message='The bollards shear off. He is coming in!';run.messageTime=3.5;
   run.events.push({type:'garage-breach',time:run.time});
  }else{
   s.phase='wait';s.timer=SIEGE_NEXT_WAIT;
   run.message='He rams the bollards. They will not hold again · lock the shutter!';run.messageTime=3.2;
   run.events.push({type:'garage-ram',hits:s.hits,time:run.time});
  }
 }
 return {contact:!!(hit&2),incoming};
}
