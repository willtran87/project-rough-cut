import {distance,solid,lineClear,WATERS,waterState,inWater,gateBlocks,wrap,move} from './under-green-course.js';
import {JOE_RADIUS,weaponClear,turnJoe,settleWeapon} from './under-green-clearance.js';
import {TRIMMER,authoredTrimmerPose,trimmerContact} from './under-green-trimmer.js';
import {strikeQuery} from './under-green-strike-surfaces.js';

// A player walking directly toward the visible blade can otherwise pass Joe
// during a late windup. Prepare from fresh observed motion, then commit to the
// same stationary sweep. This changes preparation distance, never blade reach.
export function approachingStrike(joe,player,velocity,windup,gate=0){
 if(!velocity)return false;
 const dx=player.x-joe.x,dy=player.y-joe.y,gap=Math.hypot(dx,dy);
 if(gap<=1.55||gap>8||-(dx*velocity.x+dy*velocity.y)/gap<.5)return false;
 const yaw=Math.atan2(dx,dy);
 const turnSeconds=Math.max(0,Math.abs(wrap(yaw-joe.yaw))-.12)/2.4;
 for(const fraction of [1/6,1/3,1/2,2/3,5/6]){
  const age=TRIMMER.sweepSeconds*fraction,horizon=turnSeconds+windup+age;
  const predicted={...player,x:player.x+velocity.x*horizon,y:player.y+velocity.y*horizon};
  const strike={...joe,yaw,phase:'sweep',age,weaponPose:null,weaponBlocked:false};
  // Aim for the body's centre rather than forecasting a marginal edge graze.
  // Small steering changes can still beat the committed swing naturally.
  if(trimmerContact(strike,predicted,.12)&&lineClear(player,predicted,.3,gateBlocks(gate,1.8)))return true;
 }
 return false;
}

// A blocked blade earns its full recovery. Only then may Joe walk to a nearby
// stance based on the player he can currently see. This is not a strike lunge.
// physical: test the planted strike against the forged blade outline (the rule
// the live swing uses) instead of the broad carrying capsule.
export function clearAttackFrom(position,target,gate=0,physical=false){
 const yaw=Math.atan2(target.x-position.x,target.y-position.y);
 const joe={...position,yaw,weaponPose:null,weaponBlocked:false};
 if(physical){
  // The planted strike only has to reach the visible player before its blade
  // meets scenery: a clear windup, then the sweep up to first player contact.
  const query=strikeQuery(joe,gate);
  for(const age of [0,.2,.4,.6,.95])if(query(authoredTrimmerPose({...joe,phase:'windup',age})))return false;
  for(let i=0;i<=12;i++){const age=TRIMMER.sweepSeconds*i/12;if(query(authoredTrimmerPose({...joe,phase:'sweep',age})))return false;if(trimmerContact({...joe,phase:'sweep',age},target))return true;}
  return false;
 }
 for(const [phase,ages] of [['windup',[0,.2,.4,.6,.95]],['sweep',Array.from({length:13},(_,i)=>TRIMMER.sweepSeconds*i/12)],['recover',[0,.4,.8,TRIMMER.recoverSeconds]]]){
  for(const age of ages){const pose=authoredTrimmerPose({...joe,phase,age});if(!weaponClear(joe,gate,pose))return false;}
 }
 return true;
}

function stanceCandidates(run){
 const j=run.joe,p=run.player,heading=Math.atan2(p.x-j.x,p.y-j.y),rings=[[],[]];
 const blocked=point=>solid(point,JOE_RADIUS,gateBlocks(run.gate,1.9))||WATERS.some(w=>waterState(w,run.time,run.bypass,run.bypassAt).danger&&inWater(point,w,JOE_RADIUS));
 const consider=(ring,target)=>{
  const gap=distance(target,p),travel=distance(j,target);
  if(gap<.95||gap>1.5||travel<.15||travel>2.5||blocked(target)||!lineClear(j,target,JOE_RADIUS,gateBlocks(run.gate,1.9)))return;
  // Check the whole short step for water and body clearance; the live mover
  // additionally checks the carried weapon and the player's changing position.
  const count=Math.ceil(travel/.1);
  if(Array.from({length:count},(_,i)=>({x:j.x+(target.x-j.x)*(i+1)/count,y:j.y+(target.y-j.y)*(i+1)/count})).some(point=>blocked(point)||distance(point,p)<Math.min(.75,distance(j,p))-.000001))return;
  rings[ring].push({target,travel});
 };
 for(const back of [0,.4,.7])for(const side of [-.55,.55,-.85,.85,0]){
  if(back===0&&side===0)continue;
  consider(0,{x:j.x-Math.sin(heading)*back+Math.cos(heading)*side,y:j.y-Math.cos(heading)*back-Math.sin(heading)*side});
 }
 // At normal attack distance a purely sideways/backward step increases the
 // gap beyond reach, leaving no candidates. Try nearby stances around the
 // observed target instead. The whole move stays clear of player and world;
 // this is an ordinary walking adjustment after the full blocked recovery.
 for(const radius of [1,1.1,1.25,1.45])for(let turn=1;turn<=10;turn++)for(const side of [-1,1]){
  const angle=side*turn*Math.PI/12;consider(1,{x:p.x-Math.sin(heading+angle)*radius,y:p.y-Math.cos(heading+angle)*radius});
 }
 return rings.map(ring=>ring.sort((a,b)=>a.travel-b.travel).map(c=>c.target));
}

export function planAttackReposition(run,{physical=false}={}){
 const p=run.player;let target=null;
 if(physical){const search=createStanceSearch(run);let result=null;while(!result)result=stepStanceSearch(run,search);target=result.found||null;}
 else for(const ring of stanceCandidates(run)){target=ring.find(t=>clearAttackFrom(t,p,run.gate));if(target)break;}
 return target?{target,observed:{x:p.x,y:p.y},started:run.time}:null;
}

// A watched pocket only ends for a stance Joe can actually walk to. The search
// replays the ordinary reposition mover (turn either way, carried-blade
// clearance, settled carry pose) and then the live facing turn on a copy of
// Joe. It is resumable: stepStanceSearch does one bounded unit of work per
// call (one strike-outline test, or one replayed frame) so the guard can
// spread it over frames instead of stalling the main thread. Fully deterministic.
export function createStanceSearch(run){
 const [near,around]=stanceCandidates(run);
 return {queue:[...near,...around],nearCount:near.length,checked:0,replay:null};
}
export function stepStanceSearch(run,search){
 const p=run.player;
 if(!search.replay){
  for(let n=0;n<1;n++){
   if(!search.queue.length)return {done:true};
   const target=search.queue.shift();search.checked++;
   if(clearAttackFrom(target,p,run.gate,true)){
    const joe=structuredClone(run.joe);joe.attackReposition={target,observed:{x:p.x,y:p.y},started:run.time};
    search.replay={target,joe,time:run.time,stage:'move',frames:0,idle:0,last:''};return null;
   }
  }
  return null;
 }
 const replay=search.replay,copy={...run,joe:replay.joe,time:replay.time},j=replay.joe,fail=()=>{search.replay=null;return null;};
 if(replay.stage==='move'){
  const moving=advanceAttackReposition(copy,true,1/60,2.1);settleWeapon(copy,1/60);replay.time+=1/60;replay.frames++;
  if(distance(j,replay.target)<.05){replay.stage='face';replay.frames=0;return null;}
  // A mover whose body, heading and carried pose stop changing is stuck for good
  // (the live one would only wait out its plan); drop it after 10 idle frames.
  const key=[j.x,j.y,j.yaw,j.weaponPose?.angle,j.weaponPose?.pitch].join();replay.idle=key===replay.last?replay.idle+1:0;replay.last=key;
  if(!moving||replay.idle>=10||replay.frames>=150)return fail();
  return null;
 }
 // He must then be able to face the player for the windup, as the live attack turn does.
 const heading=Math.atan2(p.x-j.x,p.y-j.y);
 if(Math.abs(wrap(heading-j.yaw))<=.12)return {found:replay.target};
 j.phase='turn';if(!turnJoe(j,heading,1/60,run.gate)||++replay.frames>90)return fail();
 settleWeapon(copy,1/60);return null;
}

export function advanceAttackReposition(run,sees,dt,speed){
 const j=run.joe,plan=j.attackReposition;if(!plan)return false;
 // Never follow a hidden player or chase a moving aim point through this step.
 if(!sees||distance(run.player,plan.observed)>1.5||run.time-plan.started>3.5||distance(j,plan.target)<.03){
  j.attackReposition=null;j.repath=0;return false;
 }
 j.phase='walk';
 const heading=Math.atan2(plan.target.x-j.x,plan.target.y-j.y);
 // The shortest turn can sweep the carried blade into the same wall that
 // blocked the strike. Try the other direction with the same bounded turn
 // speed; never rotate the tool through scenery to reach the new stance.
 let turned=false;
 if(plan.turnDirection){
  const remaining=((heading-j.yaw)*plan.turnDirection%(Math.PI*2)+Math.PI*2)%(Math.PI*2);
  turned=turnJoe(j,j.yaw+plan.turnDirection*Math.min(remaining,2.4*dt),dt,run.gate);
 }else if(!(turned=turnJoe(j,heading,dt,run.gate))){
  plan.turnDirection=-Math.sign(wrap(heading-j.yaw))||1;
  turned=turnJoe(j,j.yaw+plan.turnDirection*2.4*dt,dt,run.gate);
 }
 if(Math.abs(wrap(heading-j.yaw))>.22){
  j.phase='turn';
  if(!turned){
   j.tightTurn=true;j.walkBlocked=true;plan.stall=(plan.stall||0)+dt;
   if(plan.stall>.55){
    j.attackReposition=null;j.repath=0;
    const gap=distance(j,run.player);
    if(gap<2.4)j.coverHold={observed:{x:run.player.x,y:run.player.y},gate:run.gate,reach:Math.max(1.8,gap+.15)};
    return false;
   }
  }else plan.stall=0;
  return true;
 }
 delete plan.turnDirection;
 const amount=Math.min(speed*dt,distance(j,plan.target));
 // Existing body contact can be closer than the desired .75m clearance.
 // Permit a step that increases separation instead of trapping both actors.
 const clearance=Math.min(.75,distance(j,run.player));
 const gateClosed=gateBlocks(run.gate,1.9);
 const blocked=point=>solid(point,JOE_RADIUS,gateClosed)||distance(point,run.player)<clearance-.000001||!weaponClear({...j,...point},run.gate)||WATERS.some(w=>waterState(w,run.time,run.bypass,run.bypassAt).danger&&inWater(point,w,JOE_RADIUS));
 const count=Math.max(1,Math.ceil(amount/.05)),dx=Math.sin(j.yaw)*amount/count,dy=Math.cos(j.yaw)*amount/count;let traveled=0;
 for(let n=0;n<count;n++){const point={x:j.x+dx,y:j.y+dy};if(blocked(point))break;j.x=point.x;j.y=point.y;traveled+=Math.hypot(dx,dy);}
 j.speed=traveled/dt;j.walk+=traveled;
 if(traveled<=1e-5){
  j.tightTurn=true;j.walkBlocked=true;plan.stall=(plan.stall||0)+dt;
  if(plan.stall>.55){
   j.attackReposition=null;j.repath=0;
   const gap=distance(j,run.player);
   if(gap<2.4)j.coverHold={observed:{x:run.player.x,y:run.player.y},gate:run.gate,reach:Math.max(1.8,gap+.15)};
   return false;
  }
 }else plan.stall=0;
 return true;
}
