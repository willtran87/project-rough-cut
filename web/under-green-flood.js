// Shared simulation/presentation clock. A retry starts dry; pause freezes it.
// The repeating flood cycle is modulated by completed objectives: each
// relief opened backs water into the drain, raising the standing floor and
// making later floods arrive faster and hold longer. The 66 s period never
// changes, so every consumer stays analytic and a phase never jumps.
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const FLOOD_START=32,FLOOD_PERIOD=66,FLOOD_BASE_PEAK=.38,FLOOD_MAX_DEPTH=.40;
// Each objective: pipes groan for STEP_WARNING s, then the floor climbs over STEP_RISE s.
export const FLOOD_STEP={warning:2.5,rise:7};
// Joe wades in heavy boots: he loses this fraction of the player's flood slowdown.
export const JOE_FLOOD_DRAG=.5;
export function floodPace(depth=0){return 1-.26*Math.max(0,Math.min(1,depth/FLOOD_BASE_PEAK));}
// Standing floor and cycle peak for a progression level (0 = none, 2 = both reliefs).
export function floodBounds(level=0){
 const L=clamp(level,0,2);
 return {level:L,floor:.12*Math.min(L,1)+.10*clamp(L-1,0,1),peak:Math.min(FLOOD_MAX_DEPTH,FLOOD_BASE_PEAK+.01*L)};
}
function cycleShape(L){
 const warn=6-.75*L,rise=8-L,high=9+5*L,fall=10-L;
 return {warn,rise,high,fall,lowStart:warn+rise+high+fall};
}
export function floodState(elapsed=0,level=0,stepWarning=0){
 const {level:L,floor,peak}=floodBounds(level),shape=cycleShape(L),trough=floor>.006?'low':'dry';
 const age=elapsed-FLOOD_START;
 if(age<0)return {phase:trough,depth:floor,warning:stepWarning,stepWarning,cycle:-1,speedScale:floodPace(floor),floor,peak,level:L,t:0,lowStart:shape.lowStart};
 const cycle=Math.floor(age/FLOOD_PERIOD),t=age-cycle*FLOOD_PERIOD,{warn,rise,high,lowStart}=shape;
 const phase=t<warn?'warning':t<warn+rise?'rising':t<warn+rise+high?'high':t<lowStart?'falling':trough;
 const fill=t<warn?0:t<warn+rise?smooth((t-warn)/rise):t<warn+rise+high?1:t<lowStart?1-smooth((t-warn-rise-high)/shape.fall):0;
 const depth=floor+(peak-floor)*fill;
 return {phase,depth,warning:Math.max(phase==='warning'?smooth(t/warn):0,stepWarning),stepWarning,cycle,speedScale:floodPace(depth),floor,peak,level:L,t,lowStart};
}
// Progression is read from the attempt's own completion times, so a retry,
// checkpoint fixture or time jump always presents the matching water level.
function stepsOf(r){
 const steps=[];
 if(r?.headgate)steps.push(r.headgateAt??-Infinity);
 if(r?.bypass)steps.push(r.bypassAt??-Infinity);
 return steps;
}
const stepScale=r=>r?.difficulty==='steady'?.5:1;
export function floodLevel(r){
 const now=r?.time??0,scale=stepScale(r);let level=0;
 for(const at of stepsOf(r))level+=smooth((now-at-FLOOD_STEP.warning)/FLOOD_STEP.rise)*scale;
 return level;
}
export function floodTarget(r){return stepsOf(r).length*stepScale(r);}
export function floodStepWarning(r){
 const now=r?.time??0;let warning=0;
 for(const at of stepsOf(r)){
  const age=now-at;if(!(age>=0&&age<FLOOD_STEP.warning+FLOOD_STEP.rise))continue;
  warning=Math.max(warning,age<FLOOD_STEP.warning?smooth(age/FLOOD_STEP.warning):1-smooth((age-FLOOD_STEP.warning)/FLOOD_STEP.rise));
 }
 return warning;
}
export function floodFor(r){return floodState(r?.elapsed||0,floodLevel(r),floodStepWarning(r));}
export function joeFloodPace(state){return 1-JOE_FLOOD_DRAG*(1-state.speedScale);}
// A bank's crossing recommendation must allow for water still rising while
// the player crosses; do not promise a window using today's faster pace.
export function floodCrossingScale(elapsed,level=0,target=level){
 const state=floodState(elapsed,level),bounds=floodBounds(Math.max(level,target));
 if(state.phase==='warning'||state.phase==='rising'||state.phase==='high')return floodPace(bounds.peak);
 return Math.min(state.speedScale,floodPace(bounds.floor));
}
export function floodCrossingScaleFor(r){return floodCrossingScale(r?.elapsed||0,floodLevel(r),floodTarget(r));}
