import {createRun,step,snapshot,nearbyAction} from '../web/final-cut-sim.js';
import {distance,PUMP,BELL,NOTE,SECTORS} from '../web/final-cut-course.js';
import {ACCESS} from '../web/final-cut-arrival-layout.js';
import {FINAL_ROUTES} from '../web/final-cut-route-layout.js';
import {basinById} from '../web/final-cut-basins.js';

// Map-aware pilot: every position is earned with ordinary movement inputs,
// including holding Use for 3.4s at exposed fairway valves.
const BUNKER={x:-11,y:13},SHELTER={x:10,y:13},GREEN_STAGE={x:-12,y:77.5};
const valveSpot=b=>({x:b.valve.x,y:b.valve.y+(b.valve.y>b.y?.7:-.7)});
const HOLD_ROUTES={
 near:{from:BUNKER,waypoints:[{x:-5.5,y:13},{x:-4.4,y:17.8},{x:-2,y:18.3},{x:-2,y:20.6}]},
 middle:{from:GREEN_STAGE,waypoints:[{x:-14,y:68}]},
 far:{from:GREEN_STAGE,waypoints:[]},
};
export function traverse({checkpoint=0,sprint=false,crouch=false,evidence=false,seed=0,record=false,fullyCut=false,route='direct',depleted=false,distract=false,finalRoute='bank',forkDistraction=false,visualLure=false}={}){
 let r=createRun({checkpoint,pump:checkpoint>=1,seed,route,ballCount:depleted?0:3,cut:fullyCut?SECTORS.map(s=>s.id):[]});r.mode='playing';const actions=[],passes=[],crossings=[];let observedPass=-1,observedCrossings=0;
 const tick=(i={},frames=1)=>{for(let k=0;k<frames;k++){step(r,i,1/60);if(record)actions.push(i);if(r.rig.phase==='pass'&&r.rig.passSerial!==observedPass){observedPass=r.rig.passSerial;passes.push({time:r.time,lane:r.rig.lane,direction:r.rig.direction,evidence:r.rig.evidence});}if(r.stats.crossings.length>observedCrossings){observedCrossings=r.stats.crossings.length;crossings.push({time:r.time,lane:r.stats.crossings.at(-1),rigLane:r.rig.lane,rigPhase:r.rig.phase,cut:r.cut.length});}if(!['playing','aftermath'].includes(r.mode))break;}};
 const walk=(x,y)=>{
  let frames=0;while(distance(r.player,{x,y})>.045&&frames++<6000&&['playing','aftermath'].includes(r.mode)){
   const dx=x-r.player.x,dy=y-r.player.y,d=Math.hypot(dx,dy),speed=crouch?2.4:sprint?6.08:3.84,scale=Math.min(1,d/(speed/60));
   const yaw=r.player.yaw;tick({forward:(dy*Math.cos(yaw)+dx*Math.sin(yaw))/d*scale,strafe:(dx*Math.cos(yaw)-dy*Math.sin(yaw))/d*scale,sprint,crouch});
  }if(frames>=6000||r.mode==='caught')throw Error('Pilot stuck/caught: '+JSON.stringify({target:{x,y},player:r.player,rig:r.rig,mode:r.mode}));
 };
 const useAt=(target)=>{
  tick({lookX:Math.atan2(target.x-r.player.x,target.y-r.player.y)-r.player.yaw});
  if(nearbyAction(r)?.id!==target.id)throw Error('Unreachable '+target.id);
  if(target.id.startsWith('valve-')){
   const id=target.id.slice(6);let guard=0;
   tick({use:true,useHeld:true});
   while(!['filling','full'].includes(r.basins[id].state)&&r.mode==='playing'&&guard++<320)tick({useHeld:true});
   if(r.mode==='caught'||!['filling','full'].includes(r.basins[id].state))throw Error('Valve crank interrupted: '+id);
  }else{
   tick({use:true});
  }
  tick({lookX:-r.player.yaw});
 };
 const cross=(x,y)=>{
  let waited=0;while(waited<12000){
   const copy=structuredClone(r),dx=x-copy.player.x,dy=y-copy.player.y,length=Math.hypot(dx,dy),speed=crouch?2.4:sprint?6.08:3.84,frames=Math.ceil(length/speed*60),yaw=copy.player.yaw;
   const input={forward:(dy*Math.cos(yaw)+dx*Math.sin(yaw))/length,strafe:(dx*Math.cos(yaw)-dy*Math.sin(yaw))/length,sprint,crouch};
   for(let i=0;i<frames&&copy.mode!=='caught';i++)step(copy,input,1/60);
   if(copy.mode!=='caught'&&distance(copy.player,{x,y})<.15){walk(x,y);return;}tick({},12);waited+=12;
  }throw Error('No crossing opportunity to '+x+','+y);
 };
 const rehearse=plan=>{
  const real=r,kept=[actions.length,passes.length,crossings.length,observedPass,observedCrossings];r=structuredClone(real);let ok=false;
  try{ok=plan()===true;}catch{ok=false;}
  r=real;actions.length=kept[0];passes.length=kept[1];crossings.length=kept[2];observedPass=kept[3];observedCrossings=kept[4];return ok;
 };
 const attempt=(plans,label,limit=60*240)=>{
  for(let waited=0;waited<limit;waited+=12){
   const plan=plans().find(rehearse);
   if(plan){if(plan()!==true)throw Error('Rehearsed plan diverged: '+label);return;}
   tick({},12);if(r.mode!=='playing')break;
  }throw Error('No opportunity: '+label);
 };
 const waitFor=(done,fail,seconds)=>{for(let n=0;n<seconds*60&&r.mode==='playing'&&!done();n++){if(fail())return false;tick();}return done();};
 const hold=(b,refugeBase)=>()=>{
  const stage=r.stage,spot=valveSpot(b),cfg=HOLD_ROUTES[b.id];
  for(const p of cfg.waypoints)walk(p.x,p.y);walk(spot.x,spot.y);useAt({id:'valve-'+b.id,x:b.valve.x,y:b.valve.y});
  for(const p of [...cfg.waypoints].reverse())walk(p.x,p.y);walk(refugeBase.x,refugeBase.y);
  return waitFor(()=>r.stage>stage,()=>['draining','dry'].includes(r.basins[b.id].state),28)&&r.mode==='playing';
 };
 const swale=basinById('swale');
 const finale=()=>{
  const spot=valveSpot(swale);walk(spot.x,spot.y);useAt({id:'valve-swale',x:swale.valve.x,y:swale.valve.y});
  if(visualLure){
   walk(-5,74);if(!waitFor(()=>r.rig.trapApproach&&r.rig.evidence==='observed player',()=>!['filling','full'].includes(r.basins.swale.state),20))return false;
   walk(-8,84.5);
  }else{walk(BELL.x,BELL.y+.9);useAt(BELL);walk(-8,84.5);}
  return waitFor(()=>r.won,()=>!['filling','full'].includes(r.basins.swale.state),60);
 };
 if(!checkpoint){
  if(route!=='direct'){walk(-2,-15);walk(-2,-2);}
  walk(-2,17.3);useAt(ACCESS);
  // Prime the pump in the arrival-side pump shelter while behind the entry rail.
  walk(.4,18.3);walk(16,18.3);walk(16,13);walk(10,13);walk(8,13);useAt(PUMP);
  if(evidence){walk(11.5,13);useAt(NOTE);}
  walk(16,13);walk(16,18.3);walk(-2,18.3);
  let wait=0;while(r.arrival.gate<1&&wait++<6000)tick();if(r.arrival.gate<1)throw Error('Course access never opened');
  walk(-4.4,17.8);walk(-5.5,13);walk(BUNKER.x,BUNKER.y);
 }else{
  if(evidence&&!r.loadLimit){walk(11.5,13);useAt(NOTE);}
  walk(16,13);walk(16,18.3);walk(-2,18.3);walk(-4.4,17.8);walk(-5.5,13);walk(BUNKER.x,BUNKER.y);
 }
 if(r.basins.near.state==='dry')attempt(()=>[hold(basinById('near'),BUNKER)],'fairway hold near');
 walk(-5.5,13);walk(-4.4,17.8);walk(-2,18.3);
 walk(-2,20.12);walk(-22.4,20.12);
 if(distract){tick({lookY:-r.player.pitch});let wait=0;while(!(r.rig.phase==='pass'&&r.rig.lane!==1)&&wait++<12000)tick();if(wait>=12000)throw Error('No pass for distraction shot');tick({chipStart:true,chipHeld:true});tick({chipHeld:true},72);tick({chipRelease:true});wait=0;while(!r.stats.ballRedirects&&wait++<9000)tick();if(!r.stats.ballRedirects)throw Error('Ball never selected');}
 cross(-22.4,34);cross(-22.4,42);
 cross(-22.4,57.5);
 if(forkDistraction){walk(-19.5,55.8);tick({lookY:-r.player.pitch});let audible=0;while(!(r.rig.phase==='pass'&&r.rig.lane>=1&&Math.abs(r.rig.x+19.5)<8)&&audible++<18000&&r.mode==='playing')tick();if(audible>=18000||r.mode!=='playing')throw Error('No audible nearby pass at fork');tick({lookX:Math.atan2(4,-10)-r.player.yaw});tick({chipStart:true,chipHeld:true});tick({chipHeld:true},19);tick({chipRelease:true});tick({lookX:-r.player.yaw});let wait=0;while(!r.stats.ballRedirects&&wait++<9000&&r.mode==='playing')tick();if(!r.stats.ballRedirects||r.rig.lane!==1)throw Error('Fork ball did not select middle strip');}
 for(const p of FINAL_ROUTES[finalRoute])cross(p.x,p.y);
 walk(GREEN_STAGE.x,GREEN_STAGE.y);
 while(r.stage<2)attempt(()=>['far','middle'].map(basinById).filter(b=>r.basins[b.id].state==='dry').map(b=>hold(b,GREEN_STAGE)),'fairway hold '+(r.stage+1));
 attempt(()=>[finale],visualLure?'visual swale lure':'bell swale lure');
 if(!r.won)throw Error('Trap never completed');
 walk(-9,90.5);walk(0,92.5);walk(0,105);useAt({id:'road',x:0,y:104});
 return {run:r,actions,passes,crossings,save:snapshot(r)};
}
if(process.argv[1]?.endsWith('probe-final-cut.mjs')){const t=Date.now(),{run}=traverse(JSON.parse(process.argv[2]||'{}'));console.log(JSON.stringify({mode:run.mode,time:run.time,stats:run.stats,cut:run.cut,won:run.won,ms:Date.now()-t}));}
