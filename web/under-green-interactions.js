import {interactionEligible} from './interaction-rules.js';
import {sluiceObstruction,sluiceObstructionMessage,SLUICE_COMMITMENT} from './under-green-sluice.js';
import {HEADGATE,LEVER,NOTE,SLUICE,distance,lineClear,gateBlocks,keeperInside} from './under-green-course.js';
import {validateInteractions,freezeAuthored} from './under-green-authoring.js';

export const STATION_WORK_BEATS=3;
export const STATION_WORK=freezeAuthored({
 headgate:{seconds:3.6,verb:'TURNING',beat:'TURN',short:'Headgate wheel'},
 bypass:{seconds:4.2,verb:'PULLING',beat:'LATCH',short:'Pump bypass'}
});

/** @type {import('./under-green-authoring.js').InteractionDefinition[]} */
export const INTERACTIONS=freezeAuthored([
 {id:'headgate',target:HEADGATE,name:'headgate wheel',label:'Open the headgate valve',detail:'Hold Use across three turns to vent upstream headgate pressure.'},
 {id:'bypass',target:LEVER,name:'pump lever',label:'Redirect the irrigation',detail:'Hold Use across three latches to drain the onward channel.'},
 {id:'note',target:NOTE,name:'record',label:'Take the groundskeeper’s record',detail:'Read it safely in Pause.'},
 {id:'gate',target:SLUICE,name:'sluice release',label:'Close the keeper’s sluice',detail:'Keep Joe outside and the threshold clear. Stay inside until the barrier seals.'}
].map(control=>({...control,height:control.target.height??1.15,reach:1.8,feedbackReach:3.2,facing:.82})));
validateInteractions(INTERACTIONS);

function visibleWithin(run,control,reach=control.reach,useRear=true){
 return interactionEligible(run.player,control.target,{
  reach,height:control.height,facing:control.facing,yaw:run.player.yaw+(useRear?run.player.rearAngle||0:0),
  blocked:(a,b)=>!lineClear(a,b,0,gateBlocks(run.gate,run.player.eyeHeight??1.65))
 });
}

export function bodyFacingControl(run,control,reach=control.reach+.25){
 return visibleWithin(run,control,reach,false);
}

export function controlEnabled(run,id){
 if(id==='headgate')return !run.headgate;
 if(id==='bypass')return !run.bypass;
 if(id==='note')return !run.evidence;
 return Boolean(run.headgate)&&run.bypass&&keeperInside(run.player);
}
const enabled=controlEnabled;

export function nearbyAction(run){
 if(run.finished)return null;
 const activeWork=run.work?INTERACTIONS.find(c=>c.id===run.work.id&&enabled(run,c.id)&&bodyFacingControl(run,c)):null;
 const control=activeWork||INTERACTIONS.find(c=>enabled(run,c.id)&&visibleWithin(run,c));
 if(!control)return null;
 // Report a queried interlock at the visible control. Do not broadcast hidden
 // occupancy before Use or carry this transient information into a save.
 const obstruction=control.id==='gate'&&run.sluiceBlocked&&sluiceObstruction(run);
 if(obstruction)return {id:'gate',label:'Sluice blocked',detail:sluiceObstructionMessage(obstruction)};
 return {id:control.id,label:control.id==='gate'&&run.closing?'Sluice closing…':control.label,detail:control.id==='gate'&&run.closing?SLUICE_COMMITMENT:control.detail};
}

export function formatControlPrompt(run,action,useKey){
 if(!action)return '';
 const spec=STATION_WORK[action.id];
 if(spec&&run.work?.id===action.id){
  const pct=Math.round(run.work.progress/run.work.duration*100);
  return `${spec.verb} ${pct}% · ${spec.beat} ${run.work.beats}/${STATION_WORK_BEATS} · RELEASE ${useKey} TO DUCK`;
 }
 if(spec&&!run.closing&&action.label!=='Sluice blocked'){
  const banked=Math.min(STATION_WORK_BEATS-1,run.stationBeats?.[action.id]||0);
  const saved=banked>0?` (${banked}/${STATION_WORK_BEATS} SAVED)`:'';
  return `HOLD ${useKey} · ${action.label}${saved}`;
 }
 return `${useKey} · ${action.label}`;
}

// Failed Use is explained only on request. A wider reach may identify a visible
// control, but never enables it or reveals one through cover/behind the camera.
function unavailableReason(run){
 const control=INTERACTIONS.find(c=>visibleWithin(run,c,c.feedbackReach));
 if(!control)return 'Face a control and move within reach.';
 if(distance(run.player,control.target)>control.reach)return `Move closer to the ${control.name}.`;
 if(control.id==='headgate'&&run.headgate)return 'The headgate relief valve is already open.';
 if(control.id==='bypass'&&run.bypass)return 'The bypass is already open. Follow the drained onward route.';
 if(control.id==='note'&&run.evidence)return 'The groundskeeper’s record is already kept. Read it in Pause.';
 if(control.id==='gate'){
  if(!run.headgate&&!run.bypass)return 'Open the north headgate valve and the red pump-house bypass before sealing this sluice.';
  if(!run.headgate)return 'Open the north headgate valve before sealing this sluice.';
  if(!run.bypass)return 'Open the red pump-house bypass before sealing this sluice.';
  if(!keeperInside(run.player))return 'Step fully inside the keeper’s room, then face the release.';
 }
 return 'Face a control and move within reach.';
}

export function interactionFeedback(run){
 if(run.finished||!['playing','aftermath'].includes(run.mode))return null;
 // An accepted operation remains the player's current task while they glance
 // back at the moving gate. No unseen occupancy is disclosed by this reminder.
 if(run.closing)return {kind:'interaction',priority:85,text:SLUICE_COMMITMENT};
 const action=nearbyAction(run);
 // The requested interlock or active closure needs an actionable answer.
 // Ordinary motor captions must not hide it; strikes and water recovery win.
 if(action)return {kind:'interaction',priority:action.id==='gate'&&run.sluiceBlocked&&sluiceObstruction(run)?85:50,text:action.detail};
 if(run.useFeedbackUntil>run.time)return {kind:'interaction',priority:55,text:unavailableReason(run)};
 return null;
}
