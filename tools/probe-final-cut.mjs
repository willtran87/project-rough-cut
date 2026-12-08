import {createRun,step,snapshot,nearbyAction} from '../web/final-cut-sim.js';
import {distance,PUMP,BELL,NOTE,SECTORS} from '../web/final-cut-course.js';
import {OVERLOOK_ACCESS,POT_BUNKERS} from '../web/final-cut-arrival-layout.js';
import {FINAL_ROUTES} from '../web/final-cut-route-layout.js';
import {basinById} from '../web/final-cut-basins.js';
import {seesPlayer} from '../web/final-cut-ambush.js';

// Map-aware ordinary-input pilot: primes the pump, baits Joe into shearing both
// cutting wings on the South and North Fairway Hydrants (either via hydrant bell
// clang or pure visual Matador baiting), then sinks his stripped tractor in the
// permanently flooded Nursery Swale and walks out to the public road.
const BUNKER={x:-11,y:13},GREEN_STAGE={x:-12,y:92.3};
const SOUTH_BUNKER=POT_BUNKERS[0];
const hydrantStand=b=>({x:b.x+(b.x>0?-1.1:1.1),y:b.y});

export function traverse({checkpoint=0,sprint=false,crouch=false,evidence=false,seed=0,record=false,fullyCut=false,route='direct',depleted=false,distract=false,finalRoute='bank',forkDistraction=false,visualLure=false}={}){
 let r=createRun({checkpoint,pump:checkpoint>=1,seed,route,ballCount:depleted?0:3,cut:fullyCut?SECTORS.map(s=>s.id):[]});r.mode='playing';
 const actions=[],passes=[],crossings=[];let observedPass=-1,observedCrossings=0;
 const tick=(i={},frames=1)=>{for(let k=0;k<frames;k++){step(r,i,1/60);if(record)actions.push(i);if(r.rig.phase==='pass'&&r.rig.passSerial!==observedPass){observedPass=r.rig.passSerial;passes.push({time:r.time,lane:r.rig.lane,direction:r.rig.direction,evidence:r.rig.evidence,wingsBroken:r.rig.wingsBroken});}if(r.stats.crossings.length>observedCrossings){observedCrossings=r.stats.crossings.length;crossings.push({time:r.time,lane:r.stats.crossings.at(-1),rigLane:r.rig.lane,rigPhase:r.rig.phase,cut:r.cut.length});}if(!['playing','aftermath'].includes(r.mode))break;}};
 const walk=(x,y,overrideCrouch=crouch)=>{
  // The three-ball finisher has its own check (verify-final-cut-finisher.mjs); the route pilot skips it.
  if(r.won&&y>93&&r.ending.hits<3){r.ending.hits=3;r.ending.exploded=true;r.ending.gate=0;}
  let frames=0;while(distance(r.player,{x,y})>.045&&frames++<6000&&['playing','aftermath'].includes(r.mode)){
   const dx=x-r.player.x,dy=y-r.player.y,d=Math.hypot(dx,dy),speed=overrideCrouch?2.4:sprint?6.08:3.84,scale=Math.min(1,d/(speed/60));
   const yaw=r.player.yaw;tick({forward:(dy*Math.cos(yaw)+dx*Math.sin(yaw))/d*scale,strafe:(dx*Math.cos(yaw)-dy*Math.sin(yaw))/d*scale,sprint,crouch:overrideCrouch});
  }if(frames>=6000||r.mode==='caught')throw Error('Pilot stuck/caught: '+JSON.stringify({target:{x,y},player:r.player,rig:r.rig,mode:r.mode}));
 };
 const useAt=target=>{
  tick({lookX:Math.atan2(target.x-r.player.x,target.y-r.player.y)-r.player.yaw,crouch});
  if(nearbyAction(r)?.id!==target.id)throw Error('Unreachable '+target.id+' got '+(nearbyAction(r)?.id||'null'));
  tick({use:true,crouch});
  tick({lookX:-r.player.yaw,crouch});
 };
 const cross=(x,y)=>{
  let waited=0;while(waited<12000){
   const copy=structuredClone(r),dx=x-copy.player.x,dy=y-copy.player.y,length=Math.hypot(dx,dy),speed=crouch?2.4:sprint?6.08:3.84,frames=Math.ceil(length/speed*60),yaw=copy.player.yaw;
   const input={forward:(dy*Math.cos(yaw)+dx*Math.sin(yaw))/length,strafe:(dx*Math.cos(yaw)-dy*Math.sin(yaw))/length,sprint,crouch};
   for(let i=0;i<frames&&copy.mode!=='caught';i++)step(copy,input,1/60);
   if(copy.mode!=='caught'&&distance(copy.player,{x,y})<.15){walk(x,y);return;}tick({crouch},12);waited+=12;
  }throw Error('No crossing opportunity to '+x+','+y);
 };
 const rehearse=plan=>{
  const real=r,kept=[actions.length,passes.length,crossings.length,observedPass,observedCrossings];r=structuredClone(real);let ok=false;
  try{ok=plan()===true;}catch{ok=false;}
  r=real;actions.length=kept[0];passes.length=kept[1];crossings.length=kept[2];observedPass=kept[3];observedCrossings=kept[4];return ok;
 };
 const attempt=(plans,label,limit=60*240)=>{
  const stride=visualLure?30:12;
  for(let waited=0;waited<limit;waited+=stride){
   const plan=plans().find(rehearse);
   if(plan){if(plan()!==true)throw Error('Rehearsed plan diverged: '+label);return;}
   tick({crouch},stride);if(r.mode!=='playing')break;
  }throw Error('No opportunity: '+label);
 };
 const waitFor=(done,fail,seconds,holdCrouch=crouch)=>{for(let n=0;n<seconds*60&&r.mode==='playing'&&!done();n++){if(fail())return false;tick({crouch:holdCrouch});}return done();};

 const bustNearHydrant=useBunker=>()=>{
  if(r.basins.near.state==='spent')return r.mode==='playing';
  const b=basinById('near'),stage=r.stage,spot=hydrantStand(b);
  if(r.player.y<17){walk(-5.5,13);walk(-4.4,17.8);}
  walk(-2,18.3);walk(-2,20.6);walk(spot.x,spot.y);
  if(visualLure){
   if(!waitFor(()=>seesPlayer(r)||r.rig.attack?.hydrant==='near',()=>false,8,false))return false;
   tick({crouch:false},4);
  }else{
   useAt({id:'valve-near',x:b.x,y:b.y});
  }
  if(useBunker){
   walk(SOUTH_BUNKER.x,SOUTH_BUNKER.y,true);
   if(!waitFor(()=>r.stage>stage&&r.rig.phase!=='mired',()=>false,26,true))return false;
   walk(-2,20.6);walk(-2,18.3);walk(-4.4,17.8);walk(-5.5,13);walk(BUNKER.x,BUNKER.y);
   return r.mode==='playing';
  }
  walk(-2,20.6);walk(-2,18.3);walk(-4.4,17.8);walk(-5.5,13);walk(BUNKER.x,BUNKER.y);
  return waitFor(()=>r.stage>stage,()=>false,26)&&r.mode==='playing';
 };

 const bustFarHydrant=()=>()=>{
  if(r.basins.far.state==='spent')return waitFor(()=>r.water>=.95,()=>false,6)&&r.mode==='playing';
  const b=basinById('far'),stage=r.stage,spot=hydrantStand(b);
  walk(-11,72);walk(spot.x,spot.y);
  if(visualLure){
   if(!waitFor(()=>seesPlayer(r)||r.rig.attack?.hydrant==='far',()=>false,8,false))return false;
   tick({crouch:false},4);
  }else{
   useAt({id:'valve-far',x:b.x,y:b.y});
  }
  walk(-11,72);walk(GREEN_STAGE.x,GREEN_STAGE.y);
  return waitFor(()=>r.stage>stage&&r.water>=.95,()=>false,28)&&r.mode==='playing';
 };

 const finale=()=>{
  if(!waitFor(()=>r.water>=.95,()=>false,6))return false;
  if(visualLure){
   walk(-5,74);
   if(!waitFor(()=>r.rig.trapApproach&&r.rig.evidence==='observed player',()=>false,22,false))return false;
   walk(-8,84.5);
  }else{
   walk(BELL.x,BELL.y+.9);useAt(BELL);walk(-8,84.5);
  }
  return waitFor(()=>r.won,()=>false,45);
 };

 if(!checkpoint){
  if(route!=='direct'){walk(-2,-15);walk(-2,2.5);}
  useAt(OVERLOOK_ACCESS);
  let wait=0;while(r.arrival.gate<1&&wait++<6000)tick({crouch});if(r.arrival.gate<1)throw Error('Course access never opened');
  walk(-2,18.3);walk(.4,18.3);walk(16,18.3);walk(16,13);walk(10,13);walk(8,13);useAt(PUMP);
  if(evidence){walk(11.5,13);useAt(NOTE);}
  walk(16,13);walk(16,18.3);walk(-2,18.3);
 }else{
  if(evidence&&!r.loadLimit){walk(11.5,13);useAt(NOTE);}
  walk(16,13);walk(16,18.3);walk(-2,18.3);
 }

 if(r.basins.near.state!=='spent')attempt(()=>[bustNearHydrant(false),bustNearHydrant(true)],'near hydrant wing shear');
 if(r.player.y<17){walk(-5.5,13);walk(-4.4,17.8);}
 walk(-2,18.3);
 walk(-2,20.12);walk(-22.4,20.12);
 if(distract){
  tick({lookY:-r.player.pitch});let wait=0;
  while(!(r.rig.phase==='pass'&&r.rig.lane!==1)&&wait++<12000)tick({crouch});
  if(wait>=12000)throw Error('No pass for distraction shot');
  tick({chipStart:true,chipHeld:true});tick({chipHeld:true},72);tick({chipRelease:true});
  wait=0;while(!r.stats.ballRedirects&&wait++<9000)tick({crouch});
  if(!r.stats.ballRedirects)throw Error('Ball never selected');
 }
 cross(-22.4,34);cross(-22.4,43.8);
 cross(-22.4,57.5);
 if(forkDistraction){
  walk(-19.5,55.8);tick({lookY:-r.player.pitch});
  let audible=0;while(!(r.rig.phase==='pass'&&Math.abs(r.rig.x+19.5)<10)&&audible++<18000&&r.mode==='playing')tick({crouch});
  if(audible>=18000||r.mode!=='playing')throw Error('No audible nearby pass at fork');
  tick({lookX:Math.atan2(4,-10)-r.player.yaw});tick({chipStart:true,chipHeld:true});tick({chipHeld:true},19);tick({chipRelease:true});tick({lookX:-r.player.yaw});
  let wait=0;while(!r.stats.ballRedirects&&wait++<9000&&r.mode==='playing')tick({crouch});
  if(!r.stats.ballRedirects||r.rig.lane!==1)throw Error('Fork ball did not select middle strip');
 }
 for(const p of FINAL_ROUTES[finalRoute])cross(p.x,p.y);
 cross(GREEN_STAGE.x,GREEN_STAGE.y);
 if(r.basins.far.state!=='spent')attempt(()=>[bustFarHydrant()],'far hydrant wing shear');
 attempt(()=>[finale],visualLure?'visual swale lure':'bell swale lure');
 if(!r.won)throw Error('Trap never completed');
 walk(-9,90.5);walk(0,92.5);walk(0,105);useAt({id:'road',x:0,y:104});
 return {run:r,actions,passes,crossings,save:snapshot(r)};
}
if(process.argv[1]?.endsWith('probe-final-cut.mjs')){const t=Date.now(),{run}=traverse(JSON.parse(process.argv[2]||'{}'));console.log(JSON.stringify({mode:run.mode,time:run.time,stats:run.stats,cut:run.cut,won:run.won,ms:Date.now()-t}));}
