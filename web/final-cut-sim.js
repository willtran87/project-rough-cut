import {createEngineMotion,advanceEngineMotion} from './final-cut-engine-motion.js';
import {clamp,wrap,distance,LANES,SECTORS,WALLS,BREAKABLES,BREAKERS,PUMP,BELL,NOTE,TELEMETRY_STAKES,PAVILION_OVERRIDE,DISPATCH_FILE,DISPATCH_KEEP,BALL_BASKETS,SWALE,CHECKPOINTS,RIG,MOVEMENT,inside,isCut,move,lineClear,concealed,refuge,laneFor,rigContact,inPotBunker} from './final-cut-course.js';
import {restoreCrossings,advanceCrossings,crossingState} from './final-cut-crossings.js';
import {movementStartScale} from './movement-response.js';
import {capturePresentation} from './final-cut-defeat.js';
import {RIG_WHEELS,sweptRigHit,rigHit,rigWallHit} from './final-cut-rig.js?v=20261210-experience-gaps';
import {planHeadland,advanceHeadland} from './final-cut-headland.js';
import {cuttingMotion} from './final-cut-drive.js';
import {FIELD_EDGE_X,AMBUSH,planAmbush,ambushPath,advanceAmbushTravel,ambushMotion,attackWarning,ambushTell,findHydrantTarget,rememberNoise,heardPlayer,wetFooting,seesPlayer,observedPlayer} from './final-cut-ambush.js?v=20261210-experience-gaps';
import {createDrama,dramaSnapshot,queueJoeLine,advanceDrama} from './final-cut-drama.js';
import {createSchedule,scheduleSnapshot,nextScheduledStrip,consumeScheduledStrip,cutPlan} from './final-cut-schedule.js';
import {normalizeStationReceipt} from './night-order-receipt.js';
import {createAnnouncement,announcementSnapshot,advanceAnnouncement,championshipBoard} from './final-cut-announcement.js';
import {createUnease,uneaseSnapshot,advanceUnease} from './final-cut-unease.js';
import {BALL_CAPACITY,restoreBallState,ballSnapshot,ballAction,advanceBalls,freshAim} from './final-cut-balls.js?v=20261210-experience-gaps';
import {mow,mowManeuver,restoreCutAreas} from './final-cut-mowing.js';
import {recordPlantTravel} from './final-cut-plant-contact.js?v=20261210-experience-gaps';
import {advanceWheelTravel,advanceWheelFilm} from './final-cut-wheel-travel.js';
import {evidenceFields,restoreFacts,runFacts} from './final-cut-outcome.js';
import {createArrival,arrivalSpawn,advanceArrival,arrivalSnapshot,upgradeArrivalMotion,openingSequenceActive} from './final-cut-arrival.js';
import {OVERLOOK_ACCESS,OPENING_RIG,groundHeight} from './final-cut-arrival-layout.js';
import {BASINS,FAIRWAY_HYDRANTS,BASIN_TIMING,BREAKER} from './final-cut-basin-layout.js';
import {createBasins,basinSnapshot,stageOf,swaleArmed,ruptureHydrant,advanceValveCrank,advanceBasins,basinUnder,valveActions,createBlackout,throwBreaker,breakerReady,blackedOut} from './final-cut-basins.js';
import {FINISH_HITS,EXPLODE_AT,RADIO_DELAY,radioPosition,finisherActive,finisherPending,ROAD_EXIT,EXIT_END,upgradeEndingMotion,createEnding,advanceEnding,restoreEnding,endingSnapshot,wreckFromSave,collapsePose} from './final-cut-ending.js';
export {MOVEMENT} from './final-cut-course.js';
import {difficultyOf,shiftModeOf,tuning} from './final-cut-difficulty.js';

export function createRun(saved={},route='direct'){
 const cp=clamp(saved.checkpoint|0,0,2),won=saved.won===true||cp===2;
 const actualRoute=['garage','drain','direct'].includes(saved.route)?saved.route:route,arrival=createArrival(saved.arrival,actualRoute,cp>0||saved.openingSeen===true,cp>0||(!saved.arrival&&saved.openingSeen===true)),spawn=cp?CHECKPOINTS[cp]:arrivalSpawn(arrival,actualRoute);
 const facts=restoreFacts(saved.runFacts,cp);
 const seed=clamp(saved.seed|0,0,2),schedule=createSchedule(saved.schedule,seed,cp);
 const basins=createBasins(saved.basins,won);
 const r={version:1,mode:'briefing',route:actualRoute,arrival,crossings:restoreCrossings(saved.crossings),time:0,elapsed:facts.elapsed,runId:facts.id,captures:facts.captures,masteryEligible:facts.eligible,checkpoint:cp,player:{pitch:0,...spawn,speed:0,walk:0,rearAngle:0},
  rig:{...OPENING_RIG,phase:'waiting',age:0,lane:0,direction:-1,deployment:0,speed:0,steering:0,passSerial:0,evidence:'mowing schedule',path:[],distance:0,reelAngle:0,seen:false,wingsBroken:0,reedStalk:false,stalkStageMask:0,reversedThisPass:false,bunkerFlush:null},
  cut:Array.isArray(saved.cut)?[...new Set(saved.cut.filter(id=>SECTORS.some(s=>s.id===id)))]:[],pump:saved.pump===true||cp>=1,water:basins.swale.level,gauge:0,basins,blackout:createBlackout(),won,completed:won&&saved.completed===true,
  cutAreas:restoreCutAreas(saved.cutAreas),cutRevision:0,broken:Array.isArray(saved.broken)?[...new Set(saved.broken.filter(id=>BREAKABLES.some(b=>b.id===id)))]:[],breakTimes:{},openingSeen:cp>0||saved.openingSeen===true,opening:{ceremony:cp===0&&saved.openingSeen!==true,closePass:false,firstCut:false,silenceAt:null},
  ...evidenceFields(saved),priorEvidence:clamp(Number(saved.priorEvidence)||0,0,3),...restoreBallState(saved),lure:null,bellCooldown:0,saveSerial:0,events:[],message:'',messageTime:0,dialogue:'',dialogueTime:0,
  stats:{crossings:facts.crossings,nearMisses:0,lures:0,balls:facts.balls,ballRedirects:facts.ballRedirects,wait:0,floods:0,slips:0},drama:createDrama(saved.drama),stationReceipt:normalizeStationReceipt(saved.stationReceipt,actualRoute),announcement:createAnnouncement(saved.announcement,cp>0),unease:createUnease(saved.unease),failure:null,seed,schedule,attempt:1};
 r.stage=stageOf(r);
 r.stats.floods=r.stage>=2?3:r.stage;
 r.recordChoice=['filed','kept'].includes(saved.recordChoice)?saved.recordChoice:null;r.broadcastOverride=saved.broadcastOverride===true;
 r.telemetryCooldown=[0,0,0];r.slideCooldown=0;r.wasCrouch=false;r.player.slide=0;
 if(cp===1){r.rig.x=30;r.rig.y=50;r.rig.lane=1;r.rig.phase='announce';r.rig.deployment=0;}
 if(cp===0&&r.openingSeen)r.rig.phase='announce';
 r.ending=createEnding();
 if(r.won){const wreck=wreckFromSave(saved.ending);r.rig={...r.rig,...wreck,phase:'disabled',deployment:1,wingsBroken:2};r.water=1;r.stage=2;restoreEnding(r,saved.ending||{age:EXIT_END});r.rig.phase=r.ending.age<7?'bogged':'disabled';r.rig.age=r.ending.age;r.mode=r.completed?'complete':'briefing';}
 r.rig.wingsBroken=r.won?2:r.stage;
 r.rig.strained=r.stage>=1&&!r.won;r.rig.rattled=0;r.rig.stalked=false;
 r.engine=createEngineMotion(saved.engine,r);
 if(difficultyOf(saved.difficulty)!=='standard')r.difficulty=difficultyOf(saved.difficulty);
 if(shiftModeOf(saved.shiftMode)!=='standard'){r.shiftMode=shiftModeOf(saved.shiftMode);if(r.shiftMode==='sprint'&&cp===0){r.pump=true;r.checkpoint=1;}}
 return r;
}

export function readSave(raw){try{const s=JSON.parse(raw);if(!s||s.version!==1||!Number.isInteger(s.checkpoint)||s.checkpoint<0||s.checkpoint>2)return null;return snapshot(createRun({...s,arrival:upgradeArrivalMotion(s.arrival),ending:upgradeEndingMotion(s.ending),runFacts:s.runFacts||{eligible:false}}));}catch{return null;}}
export function snapshot(r){return {version:1,engine:{...r.engine},checkpoint:r.checkpoint,route:r.route,arrival:arrivalSnapshot(r),crossings:{...r.crossings},drama:dramaSnapshot(r),stationReceipt:r.stationReceipt?{...r.stationReceipt,stations:[...r.stationReceipt.stations]}:null,announcement:announcementSnapshot(r),unease:uneaseSnapshot(r),pump:r.pump,basins:basinSnapshot(r),recordChoice:r.recordChoice,...(r.broadcastOverride?{broadcastOverride:true}:{}),won:r.won,completed:r.completed,ending:endingSnapshot(r),cut:[...r.cut],cutAreas:(r.cutAreas||[]).map(a=>({...a})),broken:[...(r.broken||[])],openingSeen:r.openingSeen,...evidenceFields(r),...ballSnapshot(r),priorEvidence:r.priorEvidence,runFacts:runFacts(r),seed:r.seed,schedule:scheduleSnapshot(r),...(r.difficulty&&r.difficulty!=='standard'?{difficulty:r.difficulty}:{}),...(r.shiftMode&&r.shiftMode!=='standard'?{shiftMode:r.shiftMode}:{})};}

function event(r,type,data={}){r.events.push({type,time:r.time,...data});if(r.events.length>24)r.events.shift();}
function say(r,text,t=4,descriptive=false){r.message=text;r.messageTime=t;r.messageDescriptive=descriptive?text:'';}
function phase(r,name){if(name==='disengage'&&r.rig.phase==='pass'&&r.rig.evidence==='observed player')queueJoeLine(r,'missed');r.rig.phase=name;r.rig.age=0;event(r,'phase',{phase:name});}

// Until Joe is down the usual ball rules still apply: carry three, recover
// landed balls from the ground, refill at a shelter basket.
function finisherBallAction(r,view){
 if(!finisherPending(r)||r.ballAim.active)return null;
 return (r.ballCount<BALL_CAPACITY?BALL_BASKETS:[]).find(a=>{
  const d=distance(r.player,a),angle=wrap(Math.atan2(a.x-r.player.x,a.y-r.player.y)-view);
  return d<=2.3&&(d<.5||Math.abs(angle)<1.05)&&lineClear(r.player,a);
 })||ballAction(r);
}
export function nearbyAction(r){
 const view=r.player.yaw+r.player.rearAngle;
 if(r.won){
  if(r.mode!=='aftermath')return null;
  if(distance(r.player,ROAD_EXIT)<2.5)return ROAD_EXIT;
  const hasRecords=!!(r.loadLimit||r.groundskeeper||r.crewLogs||r.legacyCrew||r.priorEvidence);
  const canOverride=hasRecords&&!r.broadcastOverride&&!r.ending.secured&&(r.loadLimit||r.groundskeeper)&&(r.priorEvidence>0||r.crewLogs>0||r.legacyCrew);
  const canDispatch=hasRecords&&!r.recordChoice&&r.ending.secured;
  return [canOverride&&PAVILION_OVERRIDE,canDispatch&&DISPATCH_FILE,canDispatch&&DISPATCH_KEEP].filter(Boolean).find(a=>{
   const d=distance(r.player,a),angle=wrap(Math.atan2(a.x-r.player.x,a.y-r.player.y)-view);
   return d<=2.4&&(d<.6||Math.abs(angle)<1.1);
  })||finisherBallAction(r,view);
 }
 if(r.mode!=='playing'||r.ballAim.active)return null;
 const stakes=r.arrival.open?TELEMETRY_STAKES.filter(s=>(r.telemetryCooldown?.[s.lane]||0)<=r.time):[];
 const breakers=r.arrival.open&&breakerReady(r)?BREAKERS:[];
 return [!r.arrival.requested&&groundHeight(r.player)>=3.6&&OVERLOOK_ACCESS,!r.pump&&PUMP,!r.loadLimit&&NOTE,BELL,...(r.arrival.open?valveActions(r):[]),...breakers,...stakes,...(r.ballCount<BALL_CAPACITY?BALL_BASKETS:[])].filter(Boolean).find(a=>{
  const d=distance(r.player,a),angle=wrap(Math.atan2(a.x-r.player.x,a.y-r.player.y)-view);
  return d<=2.3&&(d<.5||Math.abs(angle)<1.05)&&lineClear(r.player,a);
 })||ballAction(r);
}

// Joe answers a records action in person while he stands, and over his radio
// once he is gone, keying it again if it had gone quiet. Between the burst and
// the radio landing there is nobody to answer.
function joeReply(r,id){
 const e=r.ending;
 if(!e?.exploded)return queueJoeLine(r,id);
 if(!e.radioSpoken||!queueJoeLine(r,id,{radio:true}))return false;
 if(e.radioClosed){e.radioClosed=false;const rp=radioPosition(e);event(r,'joe-radio-open',{x:rp.x,y:rp.y});}
 return true;
}
function interact(r){
 const a=nearbyAction(r);if(!a)return;
 if(a.id.startsWith('telemetry-')){
  (r.telemetryCooldown??=[0,0,0])[a.lane]=r.time+25;
  r.lure={x:a.x,y:LANES[a.lane],source:'telemetry ping',time:r.time,trap:false};r.stats.lures++;
  event(r,'telemetry-ping',{lane:a.lane,x:a.x,y:a.y});
  say(r,'Moisture stake spoofed. Joe’s cab panel logs an alert on that strip.',4);return;
 }
 if(a.id==='scoreboard-override'){
  r.broadcastOverride=true;r.recordChoice='filed';r.saveSerial++;
  event(r,'scoreboard-override',{x:a.x,y:a.y});joeReply(r,'board-override');
  say(r,'Override engaged! The 18th championship board lights up with the drainage warnings and Joe’s night order.',6);return;
 }
 if(a.id==='dispatch-file'){
  r.recordChoice='filed';r.saveSerial++;
  event(r,'dispatch-file',{x:a.x,y:a.y});joeReply(r,'records-filed');
  say(r,'Records locked in the insurer night-drop box. Follow the road sign to leave.',5);return;
 }
 if(a.id==='dispatch-keep'){
  r.recordChoice='kept';r.saveSerial++;
  event(r,'dispatch-keep',{x:a.x,y:a.y});joeReply(r,'records-kept');
  say(r,'Records sealed in your coat. Follow the road sign to leave.',5);return;
 }
 if(a.id.startsWith('balls-')){r.ballCount=BALL_CAPACITY;r.saveSerial++;say(r,'Three practice balls. Hold Chip to aim; hit hydrants, the bell, stakes, breakers, or Joe’s cab.',4);event(r,'ball-refill',{id:a.id});return;}
 if(a.id==='recover-ball'){r.balls=r.balls.filter(b=>b.id!==a.ballId);r.ballCount++;r.saveSerial++;say(r,'Golf ball recovered.',2);event(r,'ball-recovered');return;}
 if(a.id==='course-access'){r.arrival.requested=true;r.saveSerial++;event(r,'course-access-request',{x:a.x,y:a.y});say(r,'Out in the dark across the 18th, an engine turns over…',4);return;}
 if(a.id.startsWith('valve-'))return;
 if(a.id==='breaker'||a.id==='breaker-north'){throwBreaker(r,a);event(r,'blackout',{id:a.id,x:a.x,y:a.y});queueJoeLine(r,'blackout');say(r,'Every floodlight drops! He heard the breaker — relocate while the stadium is dark.',5);return;}
 if(a.id==='road'){r.completed=true;r.mode='complete';r.saveSerial++;event(r,'complete');return;}
 if(a.id==='pump'){
  r.pump=true;r.checkpoint=Math.max(r.checkpoint,1);r.saveSerial++;event(r,'pump');
  say(r,'Pump primed — both Fairway Hydrants are pressurized! Stand in line with a glowing hydrant (or clang it) to bait Joe into smashing it.',7);
 }else if(a.id==='record'){
  r.evidence=true;r.loadLimit=true;r.saveSerial++;event(r,'evidence');say(r,'LOAD LIMIT: No heavy machinery on saturated turf. Record secured.',5);
 }else if(r.bellCooldown<=0){
  const armed=swaleArmed(r)&&r.water>=.95;
  r.lure={x:BELL.x,y:74,source:'groundskeeping bell',time:r.time,trap:armed};r.bellCooldown=3;r.stats.lures++;event(r,'bell');
  say(r,armed?'The bell calls him across the flooded swale! Stay clear on the west bank.':'The bell calls him to the far fairway. Rupture both Fairway Hydrants first so the swale can hold him.',5);
 }
}

function select(r){
 const j=r.rig;
 j.seen=seesPlayer(r);const observed=j.seen?r.player:observedPlayer(r),noise=heardPlayer(r);
 const scheduled=nextScheduledStrip(r);
 let lane=scheduled.lane,source='mowing schedule',trap=false,hydrant=null,aimTarget=null;
 const swaleReady=swaleArmed(r)&&r.water>=.95;
 if(r.lure&&r.time-r.lure.time<50){
  aimTarget={x:r.lure.x,y:r.lure.y};
  lane=laneFor(r.lure);source=r.lure.source;
  trap=source==='groundskeeping bell'&&swaleReady;
  hydrant=!trap?findHydrantTarget(r,source,r.lure):null;
  if(source==='golf ball'){r.stats.ballRedirects++;r.saveSerial++;event(r,'ball-selected',{lane});queueJoeLine(r,'distraction');}
  else if(source==='hydrant clang'||source==='telemetry ping')queueJoeLine(r,'distraction');
  r.lure=null;
 }else if(r.hydrantBait&&r.time-r.hydrantBait.time<12){
  aimTarget={x:r.hydrantBait.x,y:r.hydrantBait.y};
  hydrant=findHydrantTarget(r,'observed player',r.hydrantBait);
  if(hydrant){lane=laneFor(hydrant);source='observed player';}
  r.hydrantBait=null;
 }else if(!scheduled.opening&&observed&&observed.y>19){
  aimTarget={x:observed.x,y:observed.y};
  lane=laneFor(observed);source='observed player';
  trap=swaleReady&&observed.x<2.5&&Math.abs(observed.y-74)<5.8;
  hydrant=!trap?findHydrantTarget(r,source,observed):null;
 }else if(!scheduled.opening&&noise&&noise.y>19){
  aimTarget={x:noise.x,y:noise.y};
  lane=laneFor(noise);source=noise.source==='hydrant'?'hydrant clang':'running footsteps';
  hydrant=findHydrantTarget(r,source,noise);
 }
 if(hydrant)r.hydrantBait=null;
 consumeScheduledStrip(r,scheduled);

 // Anti-camping: if Joe spotted you inside a sunken bunker and you stayed in it, he aims his central wheels directly through it.
 const curBunker=inPotBunker(r.player);
 j.bunkerFlush=!trap&&!hydrant&&curBunker&&r.lastBunkerSight?.id===curBunker.id&&r.time-r.lastBunkerSight.time<9?curBunker.id:null;

 const side=trap?1:(j.x>=0?1:-1);j.lane=lane;j.direction=-side;j.evidence=source;j.trapApproach=trap;j.path=[];j.reversedThisPass=false;
 if(trap&&source==='observed player'){
  event(r,'visual-lure',{x:r.player.x,y:r.player.y});
  say(r,'Joe saw you across the flooded swale! His final charge is set — clear the swale strip!',6);
 }
 if(j.passSerial>0){
  j.attack=planAmbush(r,lane,source,trap,scheduled.opening,hydrant,aimTarget);
  const lockedHydrant=j.attack.hydrant?FAIRWAY_HYDRANTS.find(h=>h.id===j.attack.hydrant):null;
  if(j.bunkerFlush&&curBunker&&j.attack.inArena){
   j.attack.from.y=curBunker.y;j.attack.to.y=curBunker.y;j.attack.axis='x';
   j.attack.yaw=Math.atan2(j.attack.to.x-j.attack.from.x,0);
   say(r,'Joe spotted you in the sand bunker — his central wheels will crush it! Relocate behind him!',4);
  }else if(lockedHydrant){
   event(r,'hydrant-lock',{id:lockedHydrant.id,x:lockedHydrant.x,y:lockedHydrant.y});
   say(r,`Joe locked onto the ${lockedHydrant.shortName}! Slide clear or duck into the adjacent sand bunker!`,4.5);
  }
  j.direction=j.attack.axis==='y'?Math.sign(j.attack.to.y-j.attack.from.y):Math.sign(j.attack.to.x-j.attack.from.x);
  if(j.attack.reedStalk){j.stalkStageMask=(j.stalkStageMask||0)|(1<<r.stage);j.lastStalkAt=r.time;j.reedStalk=true;}
  else j.reedStalk=false;
  j.path=ambushPath(j,j.attack);j.turnPlan=null;j.arenaTurn=null;j.travel=null;j.travelSpeed=0;
  phase(r,'turn');return;
 }
 j.reedStalk=false;
 if(Math.sign(j.x)!==side)j.path.push({x:Math.sign(j.x)*30,y:99},{x:side*30,y:99});
 j.path.push({x:side*30,y:trap?SWALE.y:LANES[lane]});j.turnPlan=planHeadland(j,side,trap?SWALE.y:LANES[lane]);phase(r,'turn');
}

function followPath(j,dt,stage=0){
 if(j.attack)return advanceAmbushTravel(j,dt,stage);
 if(j.turnPlan){const result=advanceHeadland(j,dt,pose=>!rigWallHit(pose,WALLS));if(result===true){j.path=[];j.turnPlan=null;}return result;}
 const target=j.path[0];if(!target)return true;
 const d=distance(j,target),heading=Math.atan2(target.x-j.x,target.y-j.y),turn=clamp(wrap(heading-j.yaw),-dt*.95,dt*.95),yaw=wrap(j.yaw+turn);
 const stride=Math.min(d,Math.abs(wrap(heading-yaw))<.08?4.6*dt:0),next={...j,yaw,x:j.x+Math.sin(heading)*stride,y:j.y+Math.cos(heading)*stride};
 if(rigWallHit(next,WALLS))return 'blocked';
 j.yaw=yaw;j.x=next.x;j.y=next.y;j.speed=stride/dt;j.distance+=stride;
 if(d<.04)j.path.shift();return j.path.length===0;
}

function deploy(j,target){
 if((j.wingsBroken||0)>=2){j.deployment=target;return true;}
 if(target===j.deployment)return true;
 if(rigWallHit({...j,deployment:target},WALLS))return false;
 j.deployment=target;return true;
}

function blockedRig(r){r.rig.turnPlan=null;r.rig.arenaTurn=null;r.rig.reverse=false;event(r,'blocked-pass');queueJoeLine(r,'blocked');phase(r,'disengage');}

const singleWall=[null];
function smashBreakables(r){
 if(r.broken.length>=BREAKABLES.length)return;
 const j=r.rig;
 for(let i=0;i<BREAKABLES.length;i++){
  const b=BREAKABLES[i];
  if(Math.abs(j.x-b.x)>=6+b.w/2||Math.abs(j.y-b.y)>=6+b.d/2||r.broken.includes(b.id))continue;
  singleWall[0]=b;
  if(rigWallHit(j,singleWall)){
   r.broken.push(b.id);r.breakTimes[b.id]=r.time;
   event(r,'break-prop',{id:b.id,kind:b.kind,cover:!!b.cover,x:b.x,y:b.y});
   if(openingSequenceActive(r)&&b.id==='hospitality-table'){
    say(r,'Timber splinters under his reels — wooden furniture shatters, only stone holds!',3.4,true);
   }else if(b.cover&&distance(r.player,b)<16&&!openingSequenceActive(r)){
    say(r,`CRASH! Joe plows straight through the ${b.name||'wooden cover'} — only stone stops him!`,4);
   }
  }
 }
}

function updateRig(r,dt){
 const j=r.rig;j.age+=dt;j.speed=0;j.wingsBroken=r.won?2:r.stage;j.strained=r.stage>=1&&!r.won;j.rattled=Math.max(0,(j.rattled||0)-dt);
 if(j.phase==='waiting'){if(r.arrival.ready&&r.arrival.requested){phase(r,'reveal');say(r,'Across the dark 18th, something heavy waits on the east apron…',2.6,true);}return;}
 if(j.phase==='disabled')return;
 if(j.phase==='bogged'){
  if(j.age>7){phase(r,'disabled');say(r,'The tractor has gone dead, and Joe is climbing out. The road gate stays locked while he is standing.',6);}return;
 }
 if(j.phase==='mired'){
  // Staggered in the erupting hydrant geyser as the sheared wing rips free.
  if(j.age>=BASIN_TIMING.mire){
   event(r,'tear-free',{x:j.x,y:j.y});
   say(r,r.stage>=2?'Stripped down to the bare tractor, Joe guns the redlining engine! Bait him into the flooded Nursery Swale!':`Down to one cutting wing, Joe wrenches free — faster and sharper! Bait his right wing into the ${standingHydrantName(r)}!`,6);
   phase(r,'pass');
  }return;
 }
 if(j.phase==='reveal'){
  if(!deploy(j,clamp((j.age-3.65)/3.8,0,1))){blockedRig(r);return;}
  if(j.age>2.65&&!j.ignited){j.ignited=true;event(r,'rig-ignition',{x:j.x,y:j.y});say(r,'A cab lamp snaps on in the dark — Joe sits at the wheel.',1.4,true);}
  if(j.age>3.65&&!j.spoken){j.spoken=true;j.markersLit=true;queueJoeLine(r,'opening');event(r,'rig-headlamps',{x:j.x,y:j.y});event(r,'reveal');say(r,'Headlamps flare and the cutting wings groan wide!',2.2,true);}
  for(const [bi,bt]of [4.8,5.55,6.3,7.05].entries())if(j.age>=bt&&!((j.bankMask||0)&(1<<bi))){j.bankMask=(j.bankMask||0)|(1<<bi);event(r,'floodlight-bank',{bank:bi});if(bi===0)say(r,'Tower by tower, the championship floodlights slam on!',3.2,true);}
  if(j.age>6.4)j.reelAngle=wrap((j.reelAngle||0)-dt*13*clamp((j.age-6.4)/1.5,0,1));
  if(j.age>=8){r.openingSeen=true;r.saveSerial++;phase(r,'announce');}return;
 }
 const enterAmbush=()=>{
  if(j.attack&&j.reedStalk&&!j.stalked){
   j.stalked=true;phase(r,'stalk');
   say(r,'His headlamps cut out behind the reeds — low engine prowl! Watch for shaking reeds or chip a ball to flush him!',4.5);return;
  }
  phase(r,'announce');
  if(j.attack&&j.reedStalk)event(r,'grass-rustle',{entry:j.attack.entry,x:j.attack.from.x,y:j.attack.from.y});
 };
 if(j.phase==='stalk'){
  if(r.lure&&r.time-r.lure.time<2){
   j.stalked=false;phase(r,'announce');if(j.attack)event(r,'grass-rustle',{entry:j.attack.entry,x:j.attack.from.x,y:j.attack.from.y});
   say(r,`Your decoy flushes him! Reeds shake to the ${j.attack?.entry||'side'} — he commits early!`,4);return;
  }
  if(j.age>=2.1){j.stalked=false;phase(r,'announce');if(j.attack)event(r,'grass-rustle',{entry:j.attack.entry,x:j.attack.from.x,y:j.attack.from.y});}
  return;
 }
 if(j.phase==='reverse-warn'){
  j.reverse=true;
  if(j.age>=.75)phase(r,'reverse');
  return;
 }
 if(j.phase==='reverse'){
  j.reverse=true;
  const revSpeed=8.8,step=revSpeed*dt,nx=j.x-Math.sin(j.yaw)*step,ny=j.y-Math.cos(j.yaw)*step;
  if(Math.abs(nx)>24.3||ny<21||ny>90||rigWallHit({...j,x:nx,y:ny},WALLS)){mowManeuver(r,j.x,j.y,true);j.mowAnchorX=j.mowAnchorY=null;j.reverse=false;phase(r,'disengage');return;}
  const prevX=j.x,prevY=j.y;
  j.x=nx;j.y=ny;j.speed=revSpeed;j.distance-=step;j.reelAngle=wrap((j.reelAngle||0)+9*dt);
  const done=j.age>=.95;
  mowManeuver(r,prevX,prevY,done);
  smashBreakables(r);
  if(done){j.mowAnchorX=j.mowAnchorY=null;j.reverse=false;phase(r,'disengage');}
  return;
 }
 if(j.phase==='turn'){
  if(!deploy(j,Math.max(0,j.deployment-dt*1.4))){blockedRig(r);return;}
  const prevX=j.x,prevY=j.y;
  const result=followPath(j,dt,r.stage);
  if(j.attack?.inArena)mowManeuver(r,prevX,prevY,!!result);
  smashBreakables(r);
  if(result==='blocked'){j.mowAnchorX=j.mowAnchorY=null;blockedRig(r);}
  else if(result){j.mowAnchorX=j.mowAnchorY=null;j.stalked=false;if(j.attack)enterAmbush();else phase(r,'align');}
  return;
 }
 if(j.phase==='align'){
  const target=j.attack?.yaw??j.direction*Math.PI/2,rate=j.attack?2.6:.85,yaw=wrap(j.yaw+clamp(wrap(target-j.yaw),-dt*rate,dt*rate));
  if(rigWallHit({...j,yaw},WALLS)){blockedRig(r);return;}j.yaw=yaw;
  if(Math.abs(wrap(target-j.yaw))<.015){j.yaw=target;enterAmbush();}return;
 }
 if(j.phase==='announce'){
  const warn=j.attack?attackWarning(r):1.8*tuning(r).announce;
  if(!deploy(j,clamp(j.deployment+dt/Math.max(.35,warn*.85),0,1))){blockedRig(r);return;}
  if(j.passSerial===0)j.reelAngle=wrap((j.reelAngle||0)-15*dt);
  if(j.age>=warn){j.cutStartX=j.x;phase(r,'pass');j.passSerial++;event(r,'commit',{lane:j.lane,direction:j.direction,entry:j.attack?.entry,inArena:!!j.attack?.inArena});if(j.passSerial===1&&!j.attack)say(r,'Triple cutting decks tear across the first row!',3.8,true);}
  return;
 }
 if(j.phase==='pass'){
  const under=basinUnder(r);
  const halfSwale=!!under&&under.basin.final&&under.level>=BASIN_TIMING.wetAt&&under.level<.95;
  const stageBoost=1+.13*r.stage;
  const pace=dt*(halfSwale?.45:1)*(j.attack?stageBoost*tuning(r).charge:1);
  const openingApron=!j.attack&&Math.abs((j.cutStartX||0)-OPENING_RIG.x)<.02;
  const motion=j.attack?ambushMotion(j,pace):openingApron?ambushMotion({x:j.x,y:j.y,attack:{from:{x:OPENING_RIG.x,y:26},to:{x:-FIELD_EDGE_X,y:26}}},pace):{...cuttingMotion(j.x,j.direction,pace,j.cutStartX),y:j.y};
  const dx=motion.x-j.x,dy=motion.y-j.y;
  if(rigWallHit({...j,x:motion.x,y:motion.y},WALLS)){blockedRig(r);return;}
  const beforePass={...j},previousX=j.x,previousY=j.y;
  j.x=motion.x;j.y=motion.y;j.speed=motion.speed;j.distance+=Math.hypot(dx,dy);j.reelAngle=wrap((j.reelAngle||0)-(openingApron?16:8+r.stage*2)*dt);
  for(const id of mow(r,previousX,previousY)){event(r,'cut',{id});if(!r.opening.firstCut){r.opening.firstCut=true;r.opening.silenceAt=r.time;event(r,'ceremony-stop');}}
  smashBreakables(r);
  if(!r.opening.closePass&&refuge(r.player)?.id==='bunker'&&j.lane===0&&distance(j,r.player)<13){r.opening.closePass=true;event(r,'protected-pass');say(r,'The stone holds. Watch the open ground behind his reels.',4);}

  // Matador Hydrant Rupture: smashing a pressurized Fairway Hydrant shears off a cutting wing!
  if(r.pump&&!r.won){
   for(const h of FAIRWAY_HYDRANTS){
    if(r.basins[h.id]?.state==='spent')continue;
    if(sweptRigHit(h,h,beforePass,j,.52)){
     ruptureHydrant(r,h,event);
     j.wingsBroken=r.stage;j.strained=true;j.miredBasin=h.id;
     phase(r,'mired');
     event(r,'mired',{id:h.id,stage:r.stage,x:h.x,y:h.y});
     queueJoeLine(r,r.stage>=2?'mired-second':'mired-first');
     say(r,r.stage>=2?'CRASH! Second wing torn off — the Nursery Swale overflows! Bait his tractor into the swale!':'CRASH! Left wing sheared off! Mainline geyser erupts — Nursery Swale at 50%!',6);
     return;
    }
   }
  }

  if(halfSwale&&j.slipped!=='swale:'+j.passSerial){
   j.slipped='swale:'+j.passSerial;r.stats.slips++;event(r,'slip',{id:'swale',x:j.x,y:j.y});queueJoeLine(r,'slip');
   say(r,'The Nursery Swale is only half-flooded! His tires slip, then bite — smash the second Fairway Hydrant first!',4.5);
  }
  const afterUnder=basinUnder(r);
  if(afterUnder&&afterUnder.basin.final&&swaleArmed(r)&&afterUnder.level>=.95){
   r.won=true;r.checkpoint=2;j.wingsBroken=2;j.strained=false;j.reedStalk=false;
   r.ending=createEnding({wheelBase:-j.distance/RIG_WHEELS[0].radius,reelBase:j.reelAngle},j);
   r.saveSerial++;phase(r,'bogged');r.mode='aftermath';event(r,'victory');queueJoeLine(r,'bogging');
   say(r,'The flooded swale swallows the tractor! You did it.',5);return;
  }
  // Phase 3 Mid-Fairway Brake-Check: if Joe thunders close past you in the open fairway, he slams the brakes and reverses!
  if(!motion.done&&!r.won&&r.stage>=2&&!j.reversedThisPass&&!j.trapApproach&&Math.abs(j.x)<19.5&&!refuge(r.player)&&!inPotBunker(r.player)){
   const pdx=r.player.x-j.x,pdy=r.player.y-j.y,sn=Math.sin(j.yaw),cs=Math.cos(j.yaw);
   const fwd=pdx*sn+pdy*cs,lat=pdx*cs-pdy*sn;
   if(fwd<-2.4&&fwd>-8.5&&Math.abs(lat)<2.6){
    j.reversedThisPass=true;phase(r,'reverse-warn');
    event(r,'reverse-alarm',{x:j.x,y:j.y,midFairway:true});
    say(r,'Brake check! Backup alarm in the fairway — get off his track!',2.5);return;
   }
  }
  if(motion.done){
   if(!j.attack)j.x=openingApron?-FIELD_EDGE_X:j.direction*RIG.headland;
   r.saveSerial++;
   // Phase 3 Reverse Slam: if the player tailgates right behind his stripped tractor, sound the backup alarm!
   if(!r.won&&r.stage>=2&&!j.reversedThisPass&&!refuge(r.player)&&!inPotBunker(r.player)){
    const pdx=r.player.x-j.x,pdy=r.player.y-j.y,sn=Math.sin(j.yaw),cs=Math.cos(j.yaw);
    const fwd=pdx*sn+pdy*cs,lat=pdx*cs-pdy*sn;
    if(fwd<-1.8&&fwd>-11.5&&Math.abs(lat)<2.5){
     j.reversedThisPass=true;phase(r,'reverse-warn');
     event(r,'reverse-alarm',{x:j.x,y:j.y});
     say(r,'Backup alarm! Clear behind his tractor!',2.4);return;
    }
   }
   phase(r,'disengage');
  }
  return;
 }
 if(j.phase==='disengage'){
  const liftRate=j.wingsBroken>=2?4:(j.attack?1/AMBUSH.lift:.65);
  if(!deploy(j,Math.max(0,j.deployment-dt*liftRate))){
   const stride=.8*dt,back={...j,x:j.x-Math.sin(j.yaw)*stride,y:j.y-Math.cos(j.yaw)*stride};
   const fwd={...j,x:j.x+Math.sin(j.yaw)*stride,y:j.y+Math.cos(j.yaw)*stride};
   if(!rigWallHit(back,WALLS)){j.x=back.x;j.y=back.y;j.speed=.8;j.distance-=stride;}
   else if(!rigWallHit(fwd,WALLS)){j.x=fwd.x;j.y=fwd.y;j.speed=.8;j.distance+=stride;}
   else if((j.clearanceStuck=(j.clearanceStuck||0)+dt)>1.2)j.deployment=0;
   if(!j.clearanceWarning){j.clearanceWarning=true;say(r,j.speed?'Joe is backing clear of the stone. Keep away from the central vehicle.':'The wing is tight against the stone. Joe is holding the rig.',4);}
   if(j.deployment>0){j.age=0;return;}
  }
  j.clearanceWarning=false;j.clearanceStuck=0;
  const pause=j.wingsBroken>=2?.14:(j.attack?AMBUSH.lift:.55);
  if(j.age>=pause)select(r);
 }
}

// The rig moved this step if it travelled, turned or swung its wings; wheel
// steering alone does not count.
function rigStill(a,b){return Math.abs(b.x-a.x)<1e-6&&Math.abs(b.y-a.y)<1e-6&&Math.abs(wrap(b.yaw-a.yaw))<1e-6&&Math.abs((b.deployment||0)-(a.deployment||0))<1e-6;}
function capture(r,contact){
 r.captures++;r.masteryEligible=false;r.checkpoint=r.pump?1:0;
 r.ballAim=freshAim();
 r.mode='caught';r.saveSerial++;r.failure=capturePresentation(r,contact);event(r,'capture',{kind:r.failure.kind,part:contact.id});
}

function stepFixed(r,i,dt){
 r.time+=dt;r.elapsed+=dt;r.messageTime=Math.max(0,r.messageTime-dt);r.dialogueTime=Math.max(0,r.dialogueTime-dt);r.bellCooldown=Math.max(0,r.bellCooldown-dt);
 r.slideCooldown=Math.max(0,(r.slideCooldown||0)-dt);
 const p=r.player;p.slide=Math.max(0,(p.slide||0)-dt);
 if(!i.rear){p.yaw=wrap(p.yaw+(i.lookX||0));p.pitch=clamp(p.pitch+(i.lookY||0),-1.1,1.1);}
 p.rearAngle+=((i.rear?Math.PI:0)-p.rearAngle)*Math.min(1,dt*12);
 const crouchEdge=!!i.crouch&&!r.wasCrouch;r.wasCrouch=!!i.crouch;
 if(crouchEdge&&i.sprint&&!i.focus&&!r.won&&p.speed>MOVEMENT.walk*1.15&&r.slideCooldown<=0){p.slide=.5;r.slideCooldown=2.6;event(r,'turf-slide',{x:p.x,y:p.y});}
 p.crouch=!!i.crouch||p.slide>0;p.focus=!!i.focus&&!(p.slide>0);
 const mownSlide=isCut(r,p)?1.15:1,sandDrag=inPotBunker(p)&&!(p.slide>0)?.82:1;
 const baseSpeed=p.slide>0?MOVEMENT.sprint*mownSlide*(.94+.36*(p.slide/.5)):(p.focus?MOVEMENT.listen:p.crouch?MOVEMENT.crouch:i.sprint?MOVEMENT.sprint:MOVEMENT.walk);
 const speed=baseSpeed*i.motionScale*(wetFooting(r)?.78:1)*sandDrag;
 const lockOpen=openingSequenceActive(r);
 let f=lockOpen?0:(i.forward||0),s=lockOpen?0:(i.strafe||0),length=Math.hypot(f,s);if(length>1){f/=length;s/=length;}
 const before={x:p.x,y:p.y},beforeRig={...r.rig};p.speed=move(p,(Math.sin(p.yaw)*f+Math.cos(p.yaw)*s)*speed*dt,(Math.cos(p.yaw)*f-Math.sin(p.yaw)*s)*speed*dt,r.won,r.broken,r.ending.gate,r.arrival.gate)/dt;p.walk+=p.speed*dt;
 if(p.speed<.1)r.stats.wait+=dt;
 rememberNoise(r);
 for(let k=0;k<LANES.length;k++)if(before.y<LANES[k]+6&&p.y>=LANES[k]+6&&!r.stats.crossings.includes(k)){r.stats.crossings.push(k);r.saveSerial++;event(r,'crossing',{lane:k});}
 const cancelChip=i.use&&r.ballAim.active;if(i.use&&!cancelChip&&!lockOpen)interact(r);
 {const act=!r.won&&r.mode==='playing'&&!r.ballAim.active&&!lockOpen?nearbyAction(r):null;
  const valveAct=act?.id?.startsWith('valve-')?act:null;
  const res=advanceValveCrank(r,valveAct?.basin||null,false,!!i.use&&!cancelChip&&!lockOpen,dt,event);
  if(res?.blocked)say(r,res.blocked,4);
  else if(res?.clanged){
   const b=res.clanged;queueJoeLine(r,'valve');
   say(r,`Clang! The ${b.shortName} bell rings out — step clear or slide into the sand bunker before Joe hits it!`,5);
  }
 }
 advanceBalls(r,lockOpen?{...i,chipStart:false,chipHeld:false,chipRelease:false,cancelChip:true}:{...i,cancelChip},dt,event,say);
 advanceBasins(r,dt,event);
 advanceArrival(r,dt);updateRig(r,dt);recordPlantTravel(r,beforeRig);advanceCrossings(r,event);
 const j=r.rig,target=j.phase==='turn'&&j.path[0]?Math.atan2(j.path[0].x-j.x,j.path[0].y-j.y):j.phase==='align'?(j.attack?.yaw??j.direction*Math.PI/2):j.yaw;
 const steer=clamp(wrap(target-j.yaw)*.65,-.65,.65),steering=(j.steering||0)+clamp(steer-(j.steering||0),-dt*1.8,dt*1.8);
 if(!j.turnPlan&&!(j.attack&&j.phase==='turn')&&steering!==j.steering&&(r.won||!rigWallHit({...j,steering},WALLS)))j.steering=steering;
 if(!['bogged','disabled'].includes(beforeRig.phase)){
  advanceWheelTravel(r,beforeRig,dt);
  if(j.phase==='mired'){const churn=(8-j.age*1.4)*dt;j.wheelTravel=j.wheelTravel.map((d,k)=>d+churn*(k%2?1:.82));advanceWheelFilm({...r,won:false},RIG_WHEELS.map(()=>churn),dt);}
  if(r.won){r.ending.wheelBases=j.wheelTravel.map((d,k)=>wrap(-d/RIG_WHEELS[k].radius));r.ending.wheelFilm=j.wheelFilm.map(f=>({...f}));}
 }
 let contact=!r.won&&sweptRigHit(before,p,beforeRig,r.rig);
 const bunkerCover=inPotBunker(p);
 if(contact&&bunkerCover&&p.crouch){
  if(contact.kind==='cutting-bank'){
   contact=null;
   if(j.bunkerPass!==bunkerCover.id+':'+j.passSerial){
    j.bunkerPass=bunkerCover.id+':'+j.passSerial;
    r.stats.nearMisses=(r.stats.nearMisses||0)+1;
    event(r,'bunker-overpass',{id:bunkerCover.id,x:p.x,y:p.y});
    say(r,'Spinning blades roar inches over the bunker lip! Move out behind his wake.',4);
   }
  }else if(j.bunkerFlush!==bunkerCover.id){
   contact=null;
  }
 }
 // A rig that has not moved this step is solid but harmless: walking into a
 // parked, lining-up or mired machine stops the player instead of catching
 // them. A player already touching it may still step away.
 if(contact&&rigStill(beforeRig,r.rig)){
  if(!rigHit(before,r.rig)){p.x=before.x;p.y=before.y;}
  contact=null;
 }
 if(contact&&bunkerCover)contact={...contact,bunker:bunkerCover.id,flushed:j.bunkerFlush===bunkerCover.id};
 if(contact&&!WALLS.some(w=>inside(p,w,.05))&&lineClear(p,r.rig))capture(r,contact);
 if(r.won){
  const spin=collapsePose(r.ending.age).wheelSpin;advanceEnding(r,dt);
  const e=r.ending;e.announced??=e.hits;
  if(e.hits>e.announced){
   e.announced=e.hits;queueJoeLine(r,'struck-'+e.hits);
   if(e.hits>=FINISH_HITS)say(r,`Third ball, square ${e.hitZone==='head'?'on the head':e.hitZone==='gut'?'in the gut':'in the chest'}! Joe pitches onto the grass — step back, he’s swelling up!`,4.2);
   else say(r,`Direct hit! Joe reels back — ${FINISH_HITS-e.hits} more to finish him.`,3.5);
  }
  if(e.exploded&&!e.explodeAnnounced){
   e.explodeAnnounced=true;
   if(!e.secured)say(r,'POP! Joe bursts into a shower of fresh grass clippings — and the road gate swings open!',6);
  }
  if(e.radioSpoken&&!e.radioQueued){
   e.radioQueued=true;
   const heardCount=r.drama.heard.filter(id=>id.startsWith('aftermath-office-')).length;
   const pick=!r.drama.heard.includes('aftermath-office-1')?1:((heardCount+(r.seed||0))%4)+1;
   queueJoeLine(r,'aftermath-office-'+pick);
  }
  if(e.radioQueued&&!e.radioClosed&&e.downAge>=EXPLODE_AT+RADIO_DELAY+.35&&!r.drama.active&&!r.drama.pending){
   e.radioClosed=true;
   const rp=radioPosition(e);
   event(r,'joe-radio-close',{x:rp.x,y:rp.y});
  }
  if(finisherActive(r)){
   // He never moves or attacks: he just stands there and manages the player.
   if(!e.taunt.started){e.taunt.started=true;say(r,'Joe is out of the machine and still talking. Hold Chip to aim and hit him with three golf balls.',6);}
   e.taunt.timer-=dt;
   if(e.taunt.timer<=0&&!r.drama.active&&!r.drama.pending){queueJoeLine(r,'taunt-'+(e.taunt.index%TAUNT_LINES+1));e.taunt.index++;e.taunt.timer=5.5;}
  }
  if(e.secured&&!e.spoke){
   e.spoke=true;
   if(r.broadcastOverride)say(r,'Behind you, Joe’s own safety violations blaze across the 18th scoreboard, above the grass where he fell.',5.5);
   else if(r.recordChoice==='filed')say(r,'Nobody behind the gate is left to stop the insurer lockbox being opened.',4.5);
   else if(r.recordChoice==='kept')say(r,'You button the originals into your coat. Nobody behind the gate is watching.',4.5);
  }
  const churn=collapsePose(r.ending.age).wheelSpin-spin;advanceWheelFilm(r,RIG_WHEELS.map(w=>churn*w.radius),dt);
 }
 advanceEngineMotion(r,dt);
 advanceDrama(r,dt);
 const hasAction=!!nearbyAction(r);
 advanceAnnouncement(r,dt,hasAction);
 advanceUnease(r,dt,hasAction,i);
}

export function step(r,input={},dt=1/60){
 if(!['playing','aftermath'].includes(r.mode)||!Number.isFinite(dt)||dt<=0)return;
 const n=Math.max(1,Math.ceil(Math.min(dt,.25)*120)),delta=Math.min(dt,.25)/n;
 const motionScale=movementStartScale(r.player,input.strafe||0,input.forward||0,Math.min(dt,.25),!!input.acceleration);
 for(let k=0;k<n&&['playing','aftermath'].includes(r.mode);k++)stepFixed(r,{...input,motionScale,lookX:(input.lookX||0)/n,lookY:(input.lookY||0)/n,use:k===0&&input.use,useHeld:input.useHeld??input.use,chipStart:k===0&&input.chipStart,chipRelease:k===n-1&&input.chipRelease},delta);
}

const TAUNT_LINES=10;
export function objective(r){
 if(r.won){
  if(finisherPending(r)){
   if(r.ending.age<EXIT_END)return 'The tractor is sinking. Keep back while Joe is climbing out of the cab.';
   if(!finisherActive(r))return 'Joe is on foot. He is walking to the road gate, so get your golf balls ready.';
   if(!r.ballCount&&r.balls.every(b=>b.landed))return `Finish Joe at the road gate. Recover a golf ball from the ground or refill at a shelter basket. Hits: ${r.ending.hits} of ${FINISH_HITS}.`;
   return `Finish Joe at the road gate. Hold Chip to aim and hit him with golf balls. Hits: ${r.ending.hits} of ${FINISH_HITS}.`;
  }
  if(!r.ending.exploded)return 'Joe is down — stand clear! The road gate to the public road unlocks once he is finished.';
  const hasRecords=!!(r.loadLimit||r.groundskeeper||r.crewLogs||r.legacyCrew||r.priorEvidence);
  if(r.ending.secured)return hasRecords&&!r.recordChoice?'You are safe on the public side. Lock your records in the insurer box on the left, seal them in your coat on the right, or follow the road sign.':'You are safe. Follow the road sign to leave, or look back.';
  const canOverride=hasRecords&&!r.broadcastOverride&&(r.loadLimit||r.groundskeeper)&&(r.priorEvidence>0||r.crewLogs>0||r.legacyCrew);
  return canOverride?'Reach the public road. You can key the scoreboard override beside the exit gate first.':'Reach the public road.';
 }
 if(!r.arrival.reached)return 'Follow the service walk up to the protected overlook.';
 if(!r.arrival.requested)return r.player.y>6.5?'Return up the ramp to the overlook. Use the amber ROUND post to start the final round.':'Start the final round when ready. Use the amber ROUND post on the overlook.';
 if(!r.arrival.open)return 'Stay behind the rail. It opens after the first pass clears the walk.';
 if(!r.pump)return 'Cross behind the mower. Reach the pump shelter and prime the pump.';
 return hydrantObjective(r);
}

// Either hydrant can break first, so the second bait is named from the
// hydrant still standing.
function standingHydrantName(r){return FAIRWAY_HYDRANTS.find(h=>r.basins[h.id]?.state!=='spent')?.shortName||'remaining hydrant';}
function hydrantObjective(r){
 const j=r.rig;
 if(j.phase==='mired')return r.stage>=2?'The Nursery Swale is flooded. Get to its west bank by the 18th green while Joe wrenches free.':`The left wing is gone. Move toward the ${standingHydrantName(r)} while Joe wrenches free.`;
 if(j.trapApproach&&['turn','align','announce','pass'].includes(j.phase))return 'Stay on the west bank of the Nursery Swale. Joe’s final pass crosses the flooded ground.';
 if(r.stage===0){
  return 'Bait Joe into smashing a glowing Fairway Hydrant. Stand in line with it, tap Use to clang it, or chip a ball at it. Wings broken: 0 of 2.';
 }
 if(r.stage===1){
  return `Bait Joe’s right wing into the ${standingHydrantName(r)}. Dodge to his broken left side when he charges. Wings broken: 1 of 2.`;
 }
 return 'Sink the tractor in the flooded Nursery Swale. Stand on its west bank or ring the Grounds Bell.';
}

export function threat(r){
 // Sides are from the player's view (as the audio pans him), not the map.
 const j=r.rig,p=r.player,view=(p.yaw||0)+(p.rearAngle||0),across=(j.x-p.x)*Math.cos(view)-(j.y-p.y)*Math.sin(view),side=across<0?'left':'right';
 if(r.won){
  if(finisherActive(r))return `JOE IS ON FOOT · STANDING AT THE ROAD GATE · HITS ${r.ending.hits}/${FINISH_HITS}`;
  if(!finisherPending(r))return r.ending.exploded?'JOE IS DOWN · THE ROAD GATE IS OPEN':'JOE IS DOWN · ROAD GATE LOCKED';
  return j.phase==='bogged'?'THE TRACTOR IS SINKING':'THE ENGINE HAS DIED · JOE IS CLIMBING OUT';
 }
 if(j.phase==='mired')return r.stage>=2?'SECOND WING SHEARED · SWALE FLOODED':'WING SHEARED · GEYSER ERUPTING';
 if(j.phase==='reverse-warn'||j.phase==='reverse')return 'BACKUP ALARM · REVERSING BEHIND TRACTOR';
 if(blackedOut(r)&&!['announce','pass'].includes(j.phase))return 'FLOODLIGHTS DOWN · HE SEES ONLY WHAT IS CLOSE';
 const tell=ambushTell(r);if(tell)return `REEDS SHAKING · ${tell.entry.toUpperCase()} · ${j.trapApproach?'FLOODED SWALE':'GET CLEAR'}`;
 if(j.attack?.hydrant&&['announce','pass'].includes(j.phase))return `${j.phase==='announce'?'LOCKED ON HYDRANT':'CHARGING HYDRANT'} · DODGE CLEAR · RIG ON YOUR ${side.toUpperCase()}`;
 if(j.trapApproach&&['announce','pass'].includes(j.phase))return `${j.phase==='announce'?'LOCKED ON':'CHARGING'} · FLOODED SWALE · FROM YOUR ${side.toUpperCase()}`;
 if(j.attack&&j.phase==='pass')return `${r.stage>=2?'TRACTOR CHARGE':r.stage===1?'ONE-WING CHARGE':'MOWING SWEEP'} FROM ${j.attack.entry.toUpperCase()}`;
 if(j.phase==='stalk')return r.player.focus&&j.attack?.entry?`ENGINE IDLING BEHIND ${j.attack.entry.toUpperCase()} REEDS · CHIP BALL OR SLIDE CLEAR`:'HEADLAMPS OFF IN REEDS · HOLD LISTEN OR CHIP A BALL TO FLUSH HIM';
 if(j.reedStalk&&['turn','align'].includes(j.phase))return r.player.focus&&j.attack?.entry?`PROWLING TOWARD ${j.attack.entry.toUpperCase()} REED BANK · WATCH THAT GAP`:'JOE VANISHED INTO THE REEDS · WATCH AND LISTEN';
 if(j.clearanceWarning)return j.speed?'CUTTERS INACTIVE · JOE IS BACKING CLEAR':'CUTTERS INACTIVE · JOE IS HOLDING THE RIG';
 if(j.phase==='disengage')return j.wingsBroken>=2?'TRACTOR BRAKING':'WINGS LIFTING · SAFE WAKE';
 if(j.phase==='align')return 'LINING UP ON APRON · WATCH HIS HEADLIGHTS';
 if(['announce','pass'].includes(j.phase))return `${j.phase==='announce'?'HEADLIGHTS LOCKED':'CUTTING'} · ${['NEAR','MIDDLE','FAR'][j.lane]} STRIP · FROM YOUR ${side.toUpperCase()}`;
 if(j.phase==='waiting')return !r.arrival.reached?'SERVICE WALK · FOLLOW THE RAMP':r.arrival.requested?'JOE IS STARTING THE MACHINE · STAY BEHIND THE RAIL':r.player.y>6.5?'GATE LOCKED · USE THE OVERLOOK POST ABOVE':'THE OVERLOOK IS SAFE · BEGIN WHEN READY';
 if(j.phase==='reveal')return 'THE CUTTING WINGS ARE OPENING';
 return j.wingsBroken>=2?'TRACTOR WHIPPING AROUND':'SKID-TURNING ON FAIRWAY APRON';
}

export function threatEssential(r){
 const j=r.rig;if(r.won)return finisherActive(r)||(r.ending.hits>=FINISH_HITS&&!r.ending.exploded);
 return j.phase==='waiting'||j.phase==='align'||j.phase==='announce'||j.phase==='stalk'||j.phase==='mired'||j.phase==='reverse-warn'||j.phase==='reverse'||blackedOut(r)||!!j.clearanceWarning||!!ambushTell(r)||!!j.reedStalk||!!j.attack?.hydrant||(!!j.trapApproach&&['announce','pass'].includes(j.phase));
}

export function diagnostics(r){return {mode:'final_cut_'+r.mode,coordinates:'metres; x east, y towards road; yaw 0 north',seconds:+r.time.toFixed(2),engine:{...r.engine},player:{...r.player,inBunker:inPotBunker(r.player)?.id||null},arrival:{...r.arrival,joe:{...r.arrival.joe}},rig:{...r.rig,travel:r.rig.travel?{time:r.rig.travel.time,distance:r.rig.travel.distance,duration:r.rig.travel.route.duration,length:r.rig.travel.route.length}:null,arenaTurn:r.rig.arenaTurn?{time:r.rig.arenaTurn.time,duration:r.rig.arenaTurn.duration,length:r.rig.arenaTurn.length}:null,turnPlan:r.rig.turnPlan?{segment:r.rig.turnPlan.index,segments:r.rig.turnPlan.segments.length,at:r.rig.turnPlan.at,speed:r.rig.turnPlan.speed,shift:r.rig.turnPlan.shift}:null,path:r.rig.path.map(p=>({...p}))},ambush:{tell:ambushTell(r),noise:heardPlayer(r),wetFooting:wetFooting(r)},objective:objective(r),action:nearbyAction(r),shelter:refuge(r.player)?.name||null,cut:[...r.cut],cutAreas:r.cutAreas,broken:r.broken,opening:r.opening,crossings:crossingState(r),openingSeen:r.openingSeen,pump:r.pump,water:r.water,stage:r.stage,basins:Object.fromEntries(BASINS.map(b=>[b.id,{...r.basins[b.id]}])),blackout:{...r.blackout,active:blackedOut(r)},won:r.won,completed:r.completed,broadcastOverride:!!r.broadcastOverride,shiftMode:r.shiftMode||'standard',ending:r.ending,checkpoint:r.checkpoint,route:r.route,cutPlan:{...cutPlan(r),...r.schedule},...evidenceFields(r),priorEvidence:r.priorEvidence,runFacts:runFacts(r),balls:r.ballCount,ballAim:{active:r.ballAim.active,power:r.ballAim.power,target:r.ballAim.plan?.target,blocked:r.ballAim.plan?.blocked,bellHit:!!r.ballAim.plan?.bellHit,hydrantHit:r.ballAim.plan?.hydrantHit||null,stakeHit:r.ballAim.plan?.stakeHit??null,breakerHit:r.ballAim.plan?.breakerHit||null,cabAim:!!r.ballAim.plan?.cabAim,ricochet:!!r.ballAim.plan?.ricochet,rolled:!!r.ballAim.plan?.rolled,reason:r.ballAim.plan?.reason},worldBalls:r.balls.map(b=>({id:b.id,x:b.x,y:b.y,z:b.z,age:b.age,landed:b.landed})),failure:r.failure,stationReceipt:r.stationReceipt,announcement:{...r.announcement,board:championshipBoard(r)},unease:{...r.unease},drama:{phase:r.drama.phase,pressure:r.drama.pressure,heard:r.drama.heard,active:r.drama.active,pending:r.drama.pending},stats:r.stats};}
