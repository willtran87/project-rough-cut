import {floodFor,floodPace,joeFloodPace} from './under-green-flood.js';
import {unseenPace,joeCouldBeSeen} from './under-green-unseen.js';
import {JOE_RADIUS,weaponClear,turnJoe,recoverStrike,settleWeapon} from './under-green-clearance.js';
import {movementStartScale} from './movement-response.js';
import {sluiceObstruction,sluiceObstructionMessage,SLUICE_COMMITMENT} from './under-green-sluice.js';
import {planJoeRoute,crossingWait,visibleApproachTarget,visibleInterceptTarget,localSearchTarget,findUnstickTarget} from './under-green-navigation.js';
// Relentless pressure adds Joe's sharper hunting (louder sprint hearing, leading
// witnessed motion, faster replans, wider work-noise reach, surge giveaways).
// Steady and Standard keep the original senses; all difficulties share the
// stuck/clearance fixes and the objective-aware search.
const huntingBoost=r=>r.difficulty==='relentless';
import {planAttackReposition,advanceAttackReposition,approachingStrike,createStanceSearch,stepStanceSearch} from './under-green-attack-position.js';
import {updatePump} from './under-green-pump.js';
import {TRIMMER,trimmerContact,trimmerSegment} from './under-green-trimmer.js';
import {CHECKPOINT_LAYOUT} from './under-green-layout.js';
import {ARRIVAL,SEARCH_POINTS,BUNKER_INSPECTION,RANGE_INSPECTION} from './under-green-encounters.js';
import {observeEncounter} from './under-green-observation.js';
import {telemetrySnapshot} from './local-telemetry.js';
import {INTERACTIONS,STATION_WORK,STATION_WORK_BEATS,bodyFacingControl,controlEnabled,nearbyAction,interactionFeedback} from './under-green-interactions.js';
export {nearbyAction} from './under-green-interactions.js';
import {captureFailure} from './under-green-outcome.js';
import {observeLesson} from './under-green-lesson.js';
import {clamp,distance,wrap,WATERS,HEADGATE,LEVER,SLUICE,gateBlocks,waterState,inWater,waterLocal,waterPoint,keeperInside,solid,lineClear,sightClear,move,pathTo,district} from './under-green-course.js';
export const CHECKPOINTS=CHECKPOINT_LAYOUT;
// Level 1's foundation speeds converted through RCQuality.scale.meters (.16).
export const MOVEMENT={walk:24*.16,sprint:38*.16,crouch:15*.16,listen:15*.16};
// Planned pace before the optional start ramp. An idle ramp reports zero;
// guidance must still respect the active stance instead of assuming a walk.
export function movementPace(player){
 return (player.focus?MOVEMENT.listen:player.crouched?MOVEMENT.crouch:player.sprinting?MOVEMENT.sprint:MOVEMENT.walk)*(player.stumble>0?.45:1)*floodPace(player.floodDepth);
}
// Nonzero start indices are retained for isolated authoring/QA fixtures only.
// Player-facing entry, retry and replay always call this with a fresh start.
export function createRun(checkpoint=0,evidence=false,difficulty='standard',durable={}){
 checkpoint=clamp(checkpoint|0,0,3);const c=CHECKPOINTS[checkpoint];
 const bunkerRouteObserved=checkpoint>0&&durable.bunkerRouteObserved===true;
 const lessonCrossed=checkpoint>0||durable.lessonCrossed===true;
 return {version:3,mode:'briefing',checkpoint,time:c.time,elapsed:0,difficulty:['steady','standard','relentless'].includes(difficulty)?difficulty:'standard',player:{x:c.x,y:c.y,yaw:c.yaw,pitch:0,speed:0,walk:0,stumble:0,grace:2},joe:{x:c.joeX,y:c.joeY,yaw:0,speed:0,walk:0,phase:checkpoint?'walk':'absent',age:0,last:checkpoint?{x:c.x,y:c.y}:{...ARRIVAL.landing},seen:false,evidence:'none',evidenceAt:c.time,sawBunkerRoute:checkpoint===1&&bunkerRouteObserved,searchIndex:0,route:[],repath:0,search:0,attackYaw:0,attackSerial:0},bunkerRouteObserved,lessonCrossed,headgate:checkpoint>=2||durable.headgate===true,headgateAt:checkpoint>=2||durable.headgate===true?c.time-15:0,bypass:checkpoint>=2||durable.bypass===true,bypassAt:checkpoint>=2||durable.bypass===true?c.time-10:0,evidence,work:null,stationBeats:{...(durable.stationBeats||{})},gate:0,closing:false,waterHits:0,waterLock:0,message:lessonCrossed?'':'Cross on the chevron. Pressure blocks the channel and throws you back.',messageTime:lessonCrossed?0:5,events:[],saveSerial:0,steps:0,finished:false,reason:'',rear:false};
}
export function say(r,text,seconds=4,kind='event'){r.message=text;r.messageTime=seconds;r.messageKind=kind;}
// Save chapter completion and preferences, never an in-progress attempt.
export function snapshot(r){const completed=r.mode==='complete'||r.finished;return {version:4,unlocked:true,evidence:completed&&r.evidence===true,completed,difficulty:r.difficulty};}
export function readSave(raw){try{
 const s=JSON.parse(raw);if(!s||![1,2,3,4].includes(s.version))return null;
 return {completed:s.completed===true,evidence:s.completed===true&&s.evidence===true,difficulty:['steady','standard','relentless'].includes(s.difficulty)?s.difficulty:'standard'};
}catch{return null;}}
function hurtWater(r,w){
 if(r.waterLock>0||r.player.recovery)return;
 r.waterLock=1.8;r.waterHits++;r.player.stumble=.65;const protectedRecovery=inWater(r.player,w,-.1);if(protectedRecovery)r.player.grace=Math.max(r.player.grace,.85);
 const side=r.player.waterEntry?.[w.id]||(waterLocal(r.player,w).y<=0?-1:1);
 r.player.recovery={channel:w.id,target:waterPoint(w,waterLocal(r.player,w).x,side*(w.depth/2+1.1)),age:0,side,protected:protectedRecovery};
 say(r,w.lesson?'The surge pushes you back. Reach the striped bank, then try a green opening.':'The surge is pushing you back. Steer toward the dry bank; keep an escape route open.',3.6);
 if(huntingBoost(r)&&!['absent','enter'].includes(r.joe.phase)&&!r.joe.seen&&distance(r.joe,w)<26){
  r.joe.last={x:r.player.recovery.target.x,y:r.player.recovery.target.y};r.joe.evidence='footsteps';r.joe.evidenceAt=r.time;r.joe.search=0;r.joe.repath=0;r.joe.unstickTarget=null;
 }
 r.events.push({type:'water-hit',id:w.id,time:r.time,x:r.player.x,y:r.player.y});
}
function recoverPlayer(r,dt){
 const p=r.player,recovery=p.recovery;if(!recovery)return;
 recovery.age+=dt;
 // Bounded translation, swept against the same walls and Joe. No camera rotation.
 // Current acts along the channel. A fixed world-space target used to undo
 // every accepted sidestep and funnel the player back to the original lane.
 const water=WATERS.find(w=>w.id===recovery.channel),local=waterLocal(p,water);
 recovery.target=waterPoint(water,local.x,recovery.side*(water.depth/2+1.1));
 const remaining=(waterLocal(recovery.target,water).y-local.y)*recovery.side;
 const scale=Math.min(1,8*dt/Math.max(remaining,.001));
 if(remaining<=.05){p.recovery=null;if(recovery.protected)p.grace=Math.max(p.grace,.3);p.stumble=Math.min(p.stumble,.15);return;}
 // Ordinary movement can legitimately leave less than .75m between actors.
 // A current that increases that separation must still carry the player out;
 // demanding the full clearance in one step cancelled recovery in the jet.
 // Check each swept step against the current gap, never allowing it to shrink
 // below existing close contact or to pass through a body on the return path.
 const blockedByJoe=point=>!['absent','enter'].includes(r.joe.phase)&&distance(point,r.joe)<Math.min(.75,distance(p,r.joe))-.000001;
 const travelled=move(p,(recovery.target.x-p.x)*scale,(recovery.target.y-p.y)*scale,.3,gateBlocks(r.gate,p.crouched?1.25:1.8),blockedByJoe);
 if(Math.abs(waterLocal(p,water).x)>water.width/2+.4||recovery.age>1.2||travelled<.0001){
  p.recovery=null;if(recovery.protected)p.grace=Math.max(p.grace,.3);p.stumble=Math.min(p.stumble,.15);
 }
}
function perceive(r){
 const j=r.joe,p=r.player,d=distance(j,p),bearing=wrap(Math.atan2(p.x-j.x,p.y-j.y)-j.yaw),clear=sightClear(j,p,r.gate);
 j.approachVelocity=null;
 j.seen=clear&&d<34&&(d<3.5||Math.abs(bearing)<1.25);
 if(j.seen){
  const previous=j.previousSight;
  if(previous&&r.time-previous.time<.2){
   const elapsed=r.time-previous.time;
   if(elapsed>0){
    const velocity={x:(p.x-previous.x)/elapsed,y:(p.y-previous.y)/elapsed};
    // Reject teleport/fixture jumps; only actual observed on-foot travel can
    // justify anticipation. Lost sight discards this motion immediately.
    if(Math.hypot(velocity.x,velocity.y)<=MOVEMENT.sprint+.1){j.approachVelocity=velocity;if(Math.hypot(velocity.x,velocity.y)>.2){j.trailHeading=Math.atan2(velocity.x,velocity.y);j.trailAt=r.time;}}
   }
   if(Math.abs(p.x-previous.x)>.005&&p.y>BUNKER_INSPECTION.minimumY&&p.y<BUNKER_INSPECTION.maximumY&&p.x<BUNKER_INSPECTION.maximumX){
    const observed=p.x<previous.x;
    j.sawBunkerRoute=observed;
    // Route memory belongs to this attempt. A witnessed retreat cancels the
    // inference; an unseen retreat cannot. Every retry resets both memories.
    r.bunkerRouteObserved=observed;
   }
   if(p.x>RANGE_INSPECTION.minimumX&&p.y>RANGE_INSPECTION.minimumY&&p.y<RANGE_INSPECTION.maximumY){
    if(p.y<previous.y-.005)j.sawRangeRoute=true;
    // A witnessed retreat supersedes the route choice. Unseen movement does not.
    if(p.y>previous.y+.005)j.sawRangeRoute=false;
   }
  }
  j.previousSight={x:p.x,y:p.y,time:r.time};
 }
 const masked=WATERS.some(w=>distance(p,w)<10&&waterState(w,r.time,r.bypass,r.bypassAt).danger);
 const boost=huntingBoost(r);
 const hearing=(p.speed>4.5?(boost?16.5:14):p.speed>2.5?8:p.speed>.2?3:0)*(masked?.45:1);
 const heard=!p.focus&&d<hearing*(clear?1:boost&&p.speed>4.5?.55:.4);
 if(j.seen||heard){j.last={x:p.x,y:p.y};j.evidence=j.seen?'sight':'footsteps';j.evidenceAt=r.time;j.search=0;j.searchIndex=0;j.searchOrigin=null;return j.seen;}
 if(j.evidence!=='inspection')j.evidence='last-known';return false;
}
function selectNextInspectionPoint(r){
 const j=r.joe;
 j.inspectionVisited??={};
 if(j.inspectionIndex!==undefined)j.inspectionVisited[j.inspectionIndex]=r.time;
 let bestIdx=-1,bestScore=Infinity;
 for(let i=0;i<SEARCH_POINTS.length;i++){
  const pt=SEARCH_POINTS[i];
  if(!r.bypass&&pt.x>6)continue;
  if(i===j.inspectionIndex&&SEARCH_POINTS.length>1)continue;
  const age=Math.min(90,r.time-(j.inspectionVisited[i]??-120));
  let priority=0;
  if(!r.headgate){
   if(i===1)priority-=16;
   else if(i===5)priority-=15;
   else if(i===6)priority-=12;
   else if(i===0)priority-=8;
  }else if(!r.bypass){
   if(i===0)priority-=18;
   else if(i===4)priority-=14;
   else if(i===1)priority-=10;
  }else{
   if(i===2)priority-=18;
   else if(i===3)priority-=16;
   else if(i===1)priority-=12;
  }
  const score=distance(j,pt)*.45-age*.45+priority;
  if(score<bestScore){bestScore=score;bestIdx=i;}
 }
 if(bestIdx<0)bestIdx=((j.inspectionIndex??-1)+1)%SEARCH_POINTS.length;
 j.inspectionIndex=bestIdx;
 return SEARCH_POINTS[bestIdx];
}
function updateJoe(r,dt){
 const j=r.joe,p=r.player;j.age+=dt;j.speed=0;j.turnRate=0;
 if(j.phase==='absent'){if(p.y>ARRIVAL.triggerY){j.phase='enter';j.age=0;j.yaw=Math.atan2(ARRIVAL.landing.x-ARRIVAL.spawn.x,ARRIVAL.landing.y-ARRIVAL.spawn.y);j.weaponPose=null;r.events.push({type:'joe-enter'});}return;}
 if(j.phase==='enter'){
  const t=clamp((j.age-ARRIVAL.doorSeconds)/ARRIVAL.walkSeconds,0,1),nx=ARRIVAL.spawn.x+(ARRIVAL.landing.x-ARRIVAL.spawn.x)*t,ny=ARRIVAL.spawn.y+(ARRIVAL.landing.y-ARRIVAL.spawn.y)*t;
  j.yaw=Math.atan2(ARRIVAL.landing.x-ARRIVAL.spawn.x,ARRIVAL.landing.y-ARRIVAL.spawn.y);const moved=move(j,nx-j.x,ny-j.y,JOE_RADIUS,false,point=>!weaponClear({...j,...point},r.gate));j.walk+=moved;j.speed=moved/dt;
  if(j.age>=ARRIVAL.doorSeconds+ARRIVAL.walkSeconds){j.phase='walk';j.age=0;j.repath=0;}
  return;
 }
 if(r.finished){j.phase='blocked';return;}
 j.waterEntry??={};for(const w of WATERS)if(!inWater(j,w,.5))j.waterEntry[w.id]=waterLocal(j,w).y<=0?-1:1;
 const struck=WATERS.find(w=>waterState(w,r.time,r.bypass,r.bypassAt).danger&&inWater(j,w,j.phase==='water-recovery'?.6:.5));if(struck){j.progressAnchor=null;const sign=j.waterEntry?.[struck.id]||(waterLocal(j,struck).y<=0?-1:1);const target=waterPoint(struck,waterLocal(j,struck).x,sign*(struck.depth/2+.65)),scale=Math.min(1,2.1*dt/Math.max(.001,distance(j,target))),moved=move(j,(target.x-j.x)*scale,(target.y-j.y)*scale,JOE_RADIUS,gateBlocks(r.gate,1.9),point=>!weaponClear({...j,...point},r.gate));j.walk+=moved;j.speed=moved/dt;j.phase='water-recovery';j.repath=0;return;}
 const sees=perceive(r),d=distance(j,p);
 if(!sees&&j.sawBunkerRoute&&!j.bunkerInspectionUsed&&['last-known','inspection'].includes(j.evidence)&&r.time-j.evidenceAt>BUNKER_INSPECTION.afterSeconds){
  j.bunkerInspectionUsed=true;j.last={...BUNKER_INSPECTION.target};j.evidence='inspection';j.searchOrigin={...j.last};j.inspectionIndex=1;j.search=0;j.repath=0;j.unstickTarget=null;
  r.events.push({type:'joe-inspection',reason:'observed-bunker-route',time:r.time,x:j.last.x,y:j.last.y});
 }
 if(!sees&&j.sawRangeRoute&&!j.rangeInspectionUsed&&['last-known','inspection'].includes(j.evidence)&&r.time-j.evidenceAt>RANGE_INSPECTION.afterSeconds){
  j.rangeInspectionUsed=true;j.last={...RANGE_INSPECTION.target};j.evidence='inspection';j.searchOrigin={...j.last};j.inspectionIndex=3;j.search=0;j.repath=0;j.unstickTarget=null;
  r.events.push({type:'joe-inspection',reason:'observed-range-route',time:r.time,x:j.last.x,y:j.last.y});
 }
 if(j.phase==='windup'){j.progressAnchor=null;if(j.age>= (r.difficulty==='steady'?1.25:.95)){j.phase='sweep';j.age=0;j.attackYaw=j.yaw;j.attackSerial++;}return;}
 if(j.phase==='sweep'){
  j.progressAnchor=null;
  // The authored blade arcs from left to right; hit tests use the same arc
  // as the model, with swept substeps supplied by the fixed simulation rate.
  if(j.age>TRIMMER.sweepSeconds)recoverStrike(j);return;
 }
 // Joe wades the flood in heavy boots; he feels only part of the player's drag.
 const walkingSpeed=(r.difficulty==='steady'?1.65:r.difficulty==='relentless'?2.35:2.1)*joeFloodPace(floodFor(r));
 const speed=walkingSpeed*unseenPace(r,dt);
 if(j.phase==='recover'){j.progressAnchor=null;if(j.age>TRIMMER.recoverSeconds){
  if(j.recoveryBlocked&&sees){
   j.attackReposition=planAttackReposition(r);
   if(j.attackReposition)r.events.push({type:'joe-reposition',time:r.time,from:{x:j.x,y:j.y},target:{...j.attackReposition.target}});
   else if(distance(j,p)<1.8&&Math.hypot(j.approachVelocity?.x||0,j.approachVelocity?.y||0)<.2)j.coverHold={observed:{x:p.x,y:p.y},gate:r.gate};
  }
  j.phase='walk';j.age=0;j.recoveryFrom=null;
 }return;}
 // If solid cover leaves no reachable clear swing, do not endlessly repeat
 // the same blocked attack. Watch the witnessed opening until the player
 // moves or sight is lost. This preserves cover as an earned opportunity.
 if(j.coverHold){
  j.progressAnchor=null;
  if(!sees||distance(j,p)>(j.coverHold.reach??1.8)||distance(p,j.coverHold.observed)>.35||Math.abs(r.gate-j.coverHold.gate)>.05){j.coverHold=null;j.repath=0;}
  else{j.phase='guard';turnJoe(j,Math.atan2(p.x-j.x,p.y-j.y),dt,r.gate);
   // The watch is an opening, not a permanent refuge: after GUARD_SECONDS look for
   // a stance whose planted swing clears (the live strike's own outline test).
   j.coverHold.age=(j.coverHold.age||0)+dt;
   // The search is resumable and bounded per frame (attack-position.js), so a
   // long pocket search never stalls the frame; it runs while he keeps watching.
   if(j.coverHold.age>GUARD_SECONDS){const hold=j.coverHold,key=[j.x,j.y,j.yaw/.5,p.x,p.y].map(v=>Math.round(v*10)).join()+':'+r.gate;
    // A failed search is remembered against what it depended on (Joe's stance, the
    // player's place to ~0.1 m, the gate); it only reruns once one of them changes.
    if(!hold.search&&hold.failed===key){hold.age=0;}else{const result=hold.search?stepStanceSearch(r,hold.search):(hold.search=createStanceSearch(r),null);
    if(result?.found){j.coverHold=null;j.attackReposition={target:result.found,observed:{x:p.x,y:p.y},started:r.time};r.events.push({type:'joe-reposition',time:r.time,from:{x:j.x,y:j.y},target:{...result.found}});}
    else if(result?.done){hold.search=null;hold.age=0;hold.failed=key;}}}
   return;}
 }
 if(advanceAttackReposition(r,sees,dt,walkingSpeed)){j.progressAnchor=null;return;}
 const windup=r.difficulty==='steady'?1.25:.95;
 if(sees&&p.grace<=0&&(d<1.55||approachingStrike(j,p,j.approachVelocity,windup,r.gate))){const heading=Math.atan2(p.x-j.x,p.y-j.y),turned=turnJoe(j,heading,dt,r.gate);if(Math.abs(wrap(heading-j.yaw))>.12){
  // Scenery can stop the carried scythe from turning toward the player at all,
  // so no swing is ever thrown and the blocked-recovery path never runs. After
  // a short stall, use the same remedies: step to a clear stance, or guard.
  j.turnStall=turned?0:(j.turnStall||0)+dt;
  if(j.turnStall>.6){j.turnStall=0;j.attackReposition=planAttackReposition(r);
   if(j.attackReposition){r.events.push({type:'joe-reposition',time:r.time,from:{x:j.x,y:j.y},target:{...j.attackReposition.target}});j.phase='walk';return;}
   if(distance(j,p)<1.8)j.coverHold={observed:{x:p.x,y:p.y},gate:r.gate};}
  j.phase='turn';return;}j.turnStall=0;j.phase='windup';j.age=0;j.recoveryFrom=null;return;}
 // Fresh sight can cut the angle along freshly witnessed motion across clear
 // dry floor. Losing sight immediately returns to evidence-based pathfinding;
 // no hidden player position enters this shortcut.
 const gateClosed=gateBlocks(r.gate,1.9);
 if(j.unstickTarget&&(distance(j,j.unstickTarget)<.45||r.time>=(j.unstickUntil||0)||(sees&&d<1.8))){
  if(distance(j,j.unstickTarget)<.45)j.unstickTried=[];
  j.unstickTarget=null;j.repath=0;
 }
 const boost=huntingBoost(r);
 const direct=!j.unstickTarget&&sees&&!(j.steerPause>r.time)?(boost?visibleInterceptTarget(j,j.last,j.approachVelocity,gateClosed):visibleApproachTarget(j,j.last,gateClosed,1.02)):null;
 j.repath-=dt;
 if(boost&&sees&&j.plannedFor&&distance(j.plannedFor,j.last)>1.25&&j.repath>.25)j.repath=.25;
 if(direct){j.repath=0;j.route=[];j.investigateAt={...j.last};}
 // Mid-crossing he keeps his plan. Standing in a channel's fringe but out of the
 // bed, fresh evidence (moved over 1.2 m since the last plan) may replan; else a
 // stale destination there holds him searching between surges indefinitely.
 else if(!j.unstickTarget&&j.repath<=0&&!WATERS.some(w=>inWater(j,w,.6)&&(inWater(j,w)||!j.plannedFor||distance(j.plannedFor,j.last)<1.2))){
  j.repath=boost&&sees?.45:.8;
  const smoothMode=r.time<(j.unsmoothedUntil||0)?'grid':'wide';
  j.route=planJoeRoute(j,j.last,r.time,{speed:walkingSpeed,bypass:r.bypass,bypassAt:r.bypassAt,gate:gateClosed,smoothMode,avoidWaters:j.blockedCrossings});
  j.investigateAt=j.route.destination;j.plannedFor={...j.last};
 }
 if(!j.unstickTarget&&(distance(j,j.last)<1.2||!sees&&distance(j,j.investigateAt||j.last)<1.2)){
  j.progressAnchor=null;
  j.search+=dt;j.phase='search';
  const lookHeading=j.evidence!=='inspection'&&j.trailHeading!==undefined&&r.time-(j.trailAt??-Infinity)<8.5?j.trailHeading:null;
  if(lookHeading!==null&&j.search<.45)turnJoe(j,lookHeading,dt,r.gate,1.6);
  else turnJoe(j,j.yaw+dt*.75,dt,r.gate,.75);
  if(j.search>(j.evidence==='inspection'?1.1:.55)){
   j.searchOrigin??={...j.last};let point=null;
   if(j.evidence!=='inspection'&&r.time-(j.trailAt??-Infinity)<8.5)while(!point&&j.searchIndex<3){point=localSearchTarget(j.searchOrigin,j.trailHeading,j.searchIndex++,gateClosed);}
   if(!point){
    point=selectNextInspectionPoint(r);j.searchOrigin={...point};j.evidence='inspection';
   }
   j.last={...point};
   j.search=0;j.repath=0;
  }return;
 }
 let target=j.unstickTarget||direct||j.route[0];
 while(!j.unstickTarget&&!direct&&target&&distance(j,target)<(j.route[1]?.crossing?.12:.4)){j.route.shift();target=j.route[0];}
 if(!target){j.progressAnchor=null;j.phase=WATERS.some(w=>distance(j,w)<w.depth/2+2&&waterState(w,r.time,r.bypass,r.bypassAt).danger)?'water-wait':'search';return;}
 j.phase='walk';const angle=Math.atan2(target.x-j.x,target.y-j.y);let turned;
 // The shortest turn can swing the carried blade into scenery; then commit to
 // the other way round at the same rate, as the attack reposition mover does.
 if(j.walkTurnDirection){const remaining=((angle-j.yaw)*j.walkTurnDirection%(Math.PI*2)+Math.PI*2)%(Math.PI*2);turned=turnJoe(j,j.yaw+j.walkTurnDirection*Math.min(remaining,2.4*dt),dt,r.gate);if(!turned)j.walkTurnDirection=null;}
 else{turned=turnJoe(j,angle,dt,r.gate);if(!turned&&!j.walkLongTurnTried){j.walkLongTurnTried=true;j.walkTurnDirection=-Math.sign(wrap(angle-j.yaw))||1;turned=turnJoe(j,j.yaw+j.walkTurnDirection*2.4*dt,dt,r.gate);if(!turned)j.walkTurnDirection=null;}}
 const alignment=Math.abs(wrap(angle-j.yaw));
 const arcProbe={x:j.x+Math.sin(j.yaw)*.25,y:j.y+Math.cos(j.yaw)*.25};
 const canArcWalk=!target.crossing&&!j.walkTurnDirection&&turned&&alignment<=.38&&!solid(arcProbe,1.05,gateClosed)&&weaponClear({...j,...arcProbe},r.gate);
 if(alignment>.22&&!canArcWalk){
  j.phase='turn';
  if(!turned){
   // If wedged against a close wall/corner so neither rotation clears, ease a tiny step into open floor while keeping `phase = 'turn'`.
   j.pinchTime=(j.pinchTime||0)+dt;
   if(j.pinchTime>.16){
    const stepLen=Math.min(walkingSpeed*.6*dt,.032);
    let bestPt=null,bestClear=-1;
    for(let a=0;a<8;a++){
     const ang=j.yaw+Math.PI+a*Math.PI/4,pt={x:j.x+Math.sin(ang)*stepLen,y:j.y+Math.cos(ang)*stepLen};
     if(solid(pt,JOE_RADIUS,gateClosed)||distance(pt,p)<Math.min(.68,d)-1e-6||!weaponClear({...j,...pt},r.gate))continue;
     if(WATERS.some(w=>waterState(w,r.time,r.bypass,r.bypassAt).danger&&inWater(pt,w,.45)))continue;
     const canSpin=weaponClear({...j,...pt,yaw:wrap(j.yaw+.12)},r.gate)||weaponClear({...j,...pt,yaw:wrap(j.yaw-.12)},r.gate);
     const room=(canSpin?4:0)+(!solid(pt,1.1,gateClosed)?2:!solid(pt,.9,gateClosed)?1:0)-distance(pt,target)*.05;
     if(room>bestClear){bestClear=room;bestPt=pt;}
    }
    if(bestPt){j.x=bestPt.x;j.y=bestPt.y;j.turnDistance=(j.turnDistance||0)+stepLen*.65;}
   }
   walkStalled(r,sees,dt);
  }else{j.walkStall=0;j.pinchTime=0;}
  if(!j.progressAnchor||distance(j,j.progressAnchor)>.85)j.progressAnchor={x:j.x,y:j.y,time:r.time};
  else if(r.time-j.progressAnchor.time>1.35){j.progressAnchor={x:j.x,y:j.y,time:r.time};walkStalled(r,sees,.7);}
  return;
 }
 j.pinchTime=0;
 if(alignment<=.22){j.walkTurnDirection=null;j.walkLongTurnTried=false;}
 const crossing=target.crossing&&WATERS.find(w=>w.id===target.crossing);
 if(crossing&&!inWater(j,crossing,.55)){
  // Walk all the way up to the dry bank edge (`inWater(..., .82)`) before evaluating or holding for the cycle.
  if(inWater(j,crossing,.82)){
   const wait=crossingWait(crossing,r.time,distance(j,target)/walkingSpeed,r.bypass,r.bypassAt);
   if(!Number.isFinite(wait)){
    // At current flood-reduced walking speed this channel's safe window is too short; take the dry detour immediately.
    (j.blockedCrossings??={})[crossing.id]=r.time+28;
    j.route=planJoeRoute(j,j.last,r.time,{speed:walkingSpeed,bypass:r.bypass,bypassAt:r.bypassAt,gate:gateClosed,smoothMode:r.time<(j.unsmoothedUntil||0)?'grid':'wide',avoidWaters:j.blockedCrossings});
    j.investigateAt=j.route.destination;j.plannedFor={...j.last};j.repath=.6;
    return;
   }
   if(wait>0){j.progressAnchor=null;j.phase='water-wait';return;}
  }
 }
 const arcScale=alignment>.22?Math.max(.45,Math.cos(alignment)):1;
 let stride=Math.min(distance(j,target),speed*arcScale*dt),next={x:j.x+Math.sin(j.yaw)*stride,y:j.y+Math.cos(j.yaw)*stride};
 if(speed>walkingSpeed&&joeCouldBeSeen(r,next)){
  j.paceScale=1;j.hiddenSeconds=0;stride=Math.min(distance(j,target),walkingSpeed*arcScale*dt);next={x:j.x+Math.sin(j.yaw)*stride,y:j.y+Math.cos(j.yaw)*stride};
 }
 if(WATERS.some(w=>waterState(w,r.time,r.bypass,r.bypassAt).danger&&inWater(next,w,.45))){j.progressAnchor=null;j.phase='water-wait';return;}
 if(distance(next,p)<.65)return;
 // A wide tool must stop at contact, not slide one coordinate sideways.
 const count=Math.max(1,Math.ceil(stride/.05)),dx=(next.x-j.x)/count,dy=(next.y-j.y)/count;let traveled=0;
 for(let n=0;n<count;n++){const point={x:j.x+dx,y:j.y+dy};if(solid(point,JOE_RADIUS,gateClosed)||!weaponClear({...j,...point},r.gate))break;j.x=point.x;j.y=point.y;traveled+=Math.hypot(dx,dy);}
 j.speed=traveled/dt;j.walk+=traveled;
 if(!j.progressAnchor||distance(j,j.progressAnchor)>.85)j.progressAnchor={x:j.x,y:j.y,time:r.time};
 if(traveled>0){
  j.walkStall=0;
  if(r.time-j.progressAnchor.time>1.5){j.progressAnchor={x:j.x,y:j.y,time:r.time};walkStalled(r,sees,.7);}
 }else if(alignment>.22){
  j.phase='turn';j.walkBlocked=true;j.tightTurn=true;
  if(r.time-j.progressAnchor.time>1.35){j.progressAnchor={x:j.x,y:j.y,time:r.time};walkStalled(r,sees,.7);}
 }else{
  j.walkBlocked=true;j.tightTurn=true;walkStalled(r,sees,dt);
 }
}
// Body or scythe clearance can pin Joe in place just outside striking range,
// turning or stepping into the same scenery every frame. After a short stall,
// step to a clear stance, guard a close witnessed opening, or unstick cleanly.
const GUARD_SECONDS=2;
function walkStalled(r,sees,dt){
 const j=r.joe,p=r.player;j.walkStall=(j.walkStall||0)+dt;if(j.walkStall<=.38)return;j.walkStall=0;j.walkLongTurnTried=false;j.walkTurnDirection=null;
 if(sees){j.attackReposition=planAttackReposition(r);
  if(j.attackReposition){r.events.push({type:'joe-reposition',time:r.time,from:{x:j.x,y:j.y},target:{...j.attackReposition.target}});return;}
  const gap=distance(j,p);if(gap<2.4){j.coverHold={observed:{x:p.x,y:p.y},gate:r.gate,reach:Math.max(1.8,gap+.1)};return;}}
 // Clearing the route alone would repeat the same corner-clipped diagonal.
 // Step briefly to an open nearby corridor centre and fall back to grid-aligned
 // waypoints before resuming wide smoothing.
 if(sees)j.steerPause=r.time+1.8;
 j.unstickTried??=[];
 if(j.unstickTarget){j.unstickTried.push(j.unstickTarget);if(j.unstickTried.length>4)j.unstickTried.shift();}
 const escape=findUnstickTarget(j,j.last,r.time,{bypass:r.bypass,bypassAt:r.bypassAt,gate:gateBlocks(r.gate,1.9),weaponClearFn:cand=>weaponClear(cand,r.gate),avoid:j.unstickTried});
 if(escape){
  j.unstickTarget=escape;j.unstickUntil=r.time+2.2;
 }else{
  j.unstickTarget=null;j.unstickTried=[];
 }
 j.unsmoothedUntil=r.time+3.2;
 j.repath=0;j.route=[];
}
export function step(r,input={},dt=1/60){
 if(!['playing','aftermath'].includes(r.mode))return;dt=clamp(dt,0,1/30);r.time+=dt;r.elapsed+=dt;r.steps++;r.messageTime=Math.max(0,r.messageTime-dt);r.waterLock=Math.max(0,r.waterLock-dt);
 if(input.view)r.view={fov:input.view.fov,aspect:input.view.aspect};
 const p=r.player;p.floodDepth=floodFor(r).depth;p.grace=Math.max(0,p.grace-dt);p.stumble=Math.max(0,p.stumble-dt);r.rear=!!input.rear;
 if(!r.rear){p.yaw=wrap(p.yaw+(input.lookX||0));p.pitch=clamp(p.pitch-(input.lookY||0),-.85,.85);}
 p.crouched=!!input.crouch;p.focus=!!input.focus;p.sprinting=!!input.sprint&&!p.crouched&&!p.focus;
 const eye=p.crouched?1.12:1.65;p.eyeHeight=eye+((p.eyeHeight??1.65)-eye)*Math.exp(-dt*(input.reduced?30:18));
 if(r.rear&&!p.wasRear)p.rearDirection=Math.abs(input.strafe||0)>.2?Math.sign(input.strafe):-(p.rearDirection||1);
 p.wasRear=r.rear;p.rearAmount=(p.rearAmount||0)+((r.rear?1:0)-(p.rearAmount||0))*(1-Math.exp(-dt*(r.rear?13.5:10.5)));
 if(!r.rear&&p.rearAmount<.002)p.rearAmount=0;
 p.rearAngle=p.rearAmount*p.rearAmount*(3-2*p.rearAmount)*Math.PI*(p.rearDirection||-1);
 let f=clamp(input.forward||0,-1,1),s=clamp(input.strafe||0,-1,1),norm=Math.max(1,Math.hypot(f,s));f/=norm;s/=norm;
 const useHeld=Boolean(input.useHeld||input.use);
 const ramp=movementStartScale(p,s,f,dt,!!input.acceleration)*(r.work&&useHeld?.32:1);
 const speed=movementPace(p)*ramp,dx=(Math.sin(p.yaw)*f+Math.cos(p.yaw)*s)*speed*dt,dy=(Math.cos(p.yaw)*f-Math.sin(p.yaw)*s)*speed*dt;
 p.crossingSpeed=speed;const next={x:p.x+dx,y:p.y+dy};let traveled=0,contact=null;
 p.waterEntry??={};
 for(const w of WATERS){if(!inWater(p,w,.4))p.waterEntry[w.id]=waterLocal(p,w).y<=0?-1:1;if(waterState(w,r.time,r.bypass,r.bypassAt).danger&&inWater(p,w,.25))hurtWater(r,w);}
 // Recovery immunity suppresses repeated shove effects, never the physical
 // barrier. Test every swept substep so sprinting cannot tunnel through a jet.
 const blocked=point=>{
  const w=WATERS.find(w=>waterState(w,r.time,r.bypass,r.bypassAt).danger&&inWater(point,w,.3));
  if(!w)return false;
  if(p.recovery?.channel===w.id&&inWater(p,w,.3)){
   const from=waterLocal(p,w),to=waterLocal(point,w);
   // During a shove, allow lateral steering (including changing direction)
   // and retreat to the entry bank. Forward progress through a surge remains
   // blocked, and recovery never grants passage into another active outlet.
   if((to.y-from.y)*p.recovery.side>=-.00001)return false;
  }
  contact=w;return true;
 };
 if(r.joe.phase==='absent'||r.joe.phase==='enter'||distance(next,r.joe)>.65)traveled=move(p,dx,dy,.3,gateBlocks(r.gate,p.crouched?1.25:1.8),blocked);p.speed=traveled/dt;p.walk+=traveled;
 if(contact)hurtWater(r,contact);recoverPlayer(r,dt);
 if(observeLesson(r)&&r.messageTime<=0)say(r,'You cleared the channel. Follow the lamps; the next crossings use the same signals.',3);
 if(!r.work&&!r.closing&&(input.use||useHeld)){
  const a=nearbyAction(r);if(input.use)r.useFeedbackUntil=a?0:r.time+2;
  if(a?.id==='note'&&input.use){r.evidence=true;r.saveSerial++;say(r,'Groundskeeper’s record recovered. Read it in Pause.',4);r.events.push({type:'evidence'});}
  else if(a?.id==='gate'&&input.use){
   const obstruction=sluiceObstruction(r);r.sluiceBlocked=!!obstruction;
   if(obstruction)say(r,sluiceObstructionMessage(obstruction),4,'gate-response');
   else{r.closing=true;say(r,'The keeper’s sluice is closing. Stay inside until it seals.',3,'gate-response');r.events.push({type:'closing'});}
  }else if(a&&STATION_WORK[a.id]){
   const spec=STATION_WORK[a.id],banked=Math.min(STATION_WORK_BEATS-1,r.stationBeats?.[a.id]||0);
   r.work={id:a.id,progress:spec.seconds*banked/STATION_WORK_BEATS,duration:spec.seconds,beats:banked};
  }
 }else if(input.use&&r.closing){
  r.useFeedbackUntil=0;
 }
 if(r.work){
  const control=INTERACTIONS.find(c=>c.id===r.work.id),spec=STATION_WORK[r.work.id];
  const obstruction=r.work.id==='gate'?sluiceObstruction(r):null;
  const valid=control&&controlEnabled(r,r.work.id)&&bodyFacingControl(r,control,control.reach+.25)&&!p.recovery&&!obstruction;
  if(!useHeld||!valid){
   (r.stationBeats??={})[r.work.id]=r.work.beats;
   const saved=r.work.beats;r.work=null;
   if(obstruction){r.sluiceBlocked=true;say(r,sluiceObstructionMessage(obstruction),4,'gate-response');}
   else if(!p.recovery)say(r,saved?`${spec.short} paused — ${saved} of ${STATION_WORK_BEATS} beats saved. Hold Use to finish.`:`${spec.short} paused — hold Use through a beat to save progress.`,2.8);
  }else{
   r.work.progress=Math.min(r.work.duration,r.work.progress+dt);
   const targetBeats=Math.min(STATION_WORK_BEATS-1,Math.floor(r.work.progress/r.work.duration*STATION_WORK_BEATS+1e-6));
   while(r.work.beats<targetBeats){
    r.work.beats++;
    (r.stationBeats??={})[r.work.id]=r.work.beats;
    r.events.push({type:'station-beat',id:r.work.id,beat:r.work.beats,time:r.time});
    if(distance(r.joe,control.target)<42&&!['absent','enter'].includes(r.joe.phase)){
     r.joe.last={x:control.target.x,y:control.target.y};r.joe.evidence='pump-noise';r.joe.evidenceAt=r.time;r.joe.search=0;r.joe.repath=0;
    }
    say(r,`${spec.beat} ${r.work.beats} of ${STATION_WORK_BEATS} saved — the sound carries. Keep holding or duck to cover.`,2.4);
   }
   if(r.work.progress>=r.work.duration-1e-9){
    const doneId=r.work.id;if(r.stationBeats)delete r.stationBeats[doneId];r.work=null;
    if(doneId==='headgate'){
     r.headgate=true;r.headgateAt=r.time;r.saveSerial++;
     say(r,r.bypass?'Headgate relief open. Both locks are clear; reach the keeper’s sluice.':'Headgate relief open. Hydraulic lock cleared; redirect the pump-house bypass next.',4.5);r.events.push({type:'headgate'});
     if(distance(r.joe,HEADGATE)<(huntingBoost(r)?56:42)&&!['absent','enter'].includes(r.joe.phase)){r.joe.last={...HEADGATE};r.joe.evidence='pump-noise';r.joe.evidenceAt=r.time;r.joe.search=0;r.joe.repath=0;r.joe.unstickTarget=null;}
    }else if(doneId==='bypass'){
     r.bypass=true;r.bypassAt=r.time;r.saveSerial++;
     say(r,r.headgate?'Bypass open. The onward channel drains; return flow cuts off the approach.':'Bypass open. Open the north headgate valve before sealing the keeper’s sluice.',5);r.events.push({type:'bypass'});
     if(distance(r.joe,LEVER)<(huntingBoost(r)?56:42)&&!['absent','enter'].includes(r.joe.phase)){r.joe.last={...LEVER};r.joe.evidence='pump-noise';r.joe.evidenceAt=r.time;r.joe.search=0;r.joe.repath=0;r.joe.unstickTarget=null;}
    }else if(doneId==='gate'){
     r.closing=true;say(r,'The keeper’s sluice is closing. Stay inside until it seals.',3,'gate-response');r.events.push({type:'closing'});
     if(distance(r.joe,SLUICE)<(huntingBoost(r)?42:36)&&!['absent','enter'].includes(r.joe.phase)){r.joe.last={...SLUICE};r.joe.evidence='pump-noise';r.joe.evidenceAt=r.time;r.joe.search=0;r.joe.repath=0;r.joe.unstickTarget=null;}
    }
   }
  }
 }
 if(r.closing){
  const obstruction=sluiceObstruction(r);
  if(!keeperInside(p)||obstruction){
   r.closing=false;r.sluiceBlocked=!!obstruction;
   say(r,obstruction?`Closure stopped. ${sluiceObstructionMessage(obstruction)}`:'Closure cancelled. Get inside and use the release again.',4,'gate-response');
   r.events.push({type:'closure-cancelled',time:r.time});
  }else{
   r.gate=Math.min(1,r.gate+dt/1.4);
   if(r.gate>=1&&!r.finished){r.mode='aftermath';r.aftermathAge=0;r.finished=true;r.saveSerial++;say(r,'The sluice holds. You can breathe. Listen to the course above.',4.5);r.events.push({type:'secured',time:r.time});}
  }
 }
 if(!r.closing&&r.gate>0)r.gate=Math.max(0,r.gate-dt/1.1);
 updatePump(r,dt);updateJoe(r,dt);settleWeapon(r,dt);if(r.mode==='playing'&&p.grace<=0&&(r.joe.sweepContact||trimmerContact(r.joe,p))&&lineClear(r.joe,p,.05,gateBlocks(r.gate,1.9))){r.mode='caught';r.failure=captureFailure(r);r.reason=r.failure.cause;r.events.push({type:'caught',time:r.time});}observeEncounter(r,dt);if(r.mode==='aftermath'){r.aftermathAge+=dt;if(r.aftermathAge>=4.5){r.mode='complete';r.saveSerial++;r.events.push({type:'complete',time:r.time});}return;}if(r.mode!=='playing')return;
}
export function objective(r){
 if(r.finished)return 'The sluice holds. Look back if you want. Listen to the course above.';
 if(r.closing)return SLUICE_COMMITMENT;
 if(r.headgate&&r.bypass)return 'Reach the keeper’s room ahead of Joe. Keep him outside when you close the sluice.';
 const area=district(r.player);
 if(!r.bypass&&(area==='THE PUMP HOUSE'||r.work?.id==='bypass'||((r.stationBeats?.bypass||0)>0&&!(area==='THE NORTH HEADWORKS'&&!r.headgate)))){
  return area==='THE PUMP HOUSE'?'Before leaving: pull the red pump-house lever across three saved latches to drain the onward route.':'Follow the lamps through the bunker to the pump house and finish pulling the red bypass lever.';
 }
 if(!r.headgate){
  return area==='THE NORTH HEADWORKS'?'Spin the red headgate relief wheel across three saved turns to vent upstream sluice pressure.':'Reach the North Headworks beyond the north culvert and open the headgate relief valve.';
 }
 return area!=='THE PUMP HOUSE'?'Follow the lamps through the bunker to the pump. The service passage is shorter, but Joe uses it.':'Before leaving: pull the red pump-house lever across three saved latches to drain the onward route.';
}
export function diagnostics(r){return {mode:'under_green_'+r.mode,level:2,route:'drain',flood:floodFor(r),coordinateSystem:'Metres: +y north, +x east; yaw 0 faces +y. The course loops back through the maintenance junction.',district:district(r.player),objective:objective(r),checkpoint:r.checkpoint,lessonCrossed:r.lessonCrossed===true,seconds:r.time,elapsed:r.elapsed,player:{...r.player},joe:{x:r.joe.x,y:r.joe.y,yaw:r.joe.yaw,phase:r.joe.phase,speed:r.joe.speed,observed:r.joe.observed===true,paceScale:r.joe.paceScale||1,hiddenSeconds:r.joe.hiddenSeconds||0,evidence:r.joe.evidence,closingRate:r.joe.closingRate,seen:r.joe.seen,last:r.joe.last,age:r.joe.age,turnRate:r.joe.turnRate,weaponBlocked:r.joe.weaponBlocked,blade:trimmerSegment(r.joe),distance:distance(r.player,r.joe)},waters:WATERS.map(w=>({id:w.id,x:w.x,y:w.y,axis:w.axis||'y',width:w.width,depth:w.depth,...waterState(w,r.time,r.bypass,r.bypassAt)})),headgate:r.headgate===true,bypass:r.bypass,evidence:r.evidence,work:r.work?{...r.work}:null,stationBeats:{...(r.stationBeats||{})},gate:r.gate,closing:r.closing,aftermathAge:r.aftermathAge||0,waterHits:r.waterHits,action:nearbyAction(r),interactionFeedback:interactionFeedback(r),message:r.messageTime>0?r.message:'',reason:r.reason,failure:r.failure||null,telemetry:telemetrySnapshot(r.telemetry)};}
