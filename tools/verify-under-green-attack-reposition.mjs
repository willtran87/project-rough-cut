import fs from 'node:fs';
import assert from 'node:assert/strict';
import {step} from '../web/under-green-sim.js';
import {distance,solid} from '../web/under-green-course.js';
import {JOE_RADIUS,weaponClear} from '../web/under-green-clearance.js';
import {trimmerContact,trimmerPose} from '../web/under-green-trimmer.js';
import {strikeQuery} from '../web/under-green-strike-surfaces.js';
import {planAttackReposition} from '../web/under-green-attack-position.js';

const out='output/under-green/range-recovery';
fs.mkdirSync(out,{recursive:true});
const {fixtures,pocket,spots}=JSON.parse(fs.readFileSync('tools/fixtures/under-green-blocked-attack.json'));
const checks=[],results=[],tapes=[];
function checkedStep(r,input={}){
 const before={...r.joe};step(r,input);
 // Hidden Joe may exceed walking pace by paceScale (under-green-unseen.js), as in obstacle-pursuit.
 assert(distance(before,r.joe)<=2.1*Math.max(1,r.joe.paceScale??1)/60+.00001,'Reposition exceeds ordinary walking speed');
 assert(!solid(r.player,.3)&&!solid(r.joe,JOE_RADIUS),'Actor entered solid geometry');
 // A planted strike is solved against the blade's own outline (it may reach masonry
 // before recoiling); carrying, turning and walking keep the broad capsule.
 const planted=['windup','sweep','recover'].includes(r.joe.phase)||r.joe.strikeRetraction;
 assert(planted?!strikeQuery(r.joe,r.gate)(trimmerPose(r.joe)):weaponClear(r.joe,r.gate),'Weapon entered scenery');
}
for(const fixture of fixtures){
 const initial=structuredClone(fixture.final),still=structuredClone(initial),inputs=[];
 let planned=null,firstStep=null,attack=null,usedLongTurn=false;
 for(let n=0;n<720&&still.mode==='playing';n++){
  checkedStep(still);inputs.push({});
  usedLongTurn ||= !!still.joe.attackReposition?.turnDirection;
  if(!planned&&still.joe.attackReposition)planned={frame:n,plan:structuredClone(still.joe.attackReposition),position:{x:still.joe.x,y:still.joe.y}};
  if(planned&&firstStep===null&&distance(planned.position,still.joe)>.01)firstStep=n;
  if(firstStep!==null&&still.joe.phase==='sweep')attack=n;
 }
 assert(planned&&firstStep!==null&&attack!==null);
 assert.equal(still.mode,'caught','A stationary player no longer exploits endlessly blocked swings');
 assert(trimmerContact(still.joe,still.player),'Defeat still requires actual blade contact');
 assert(distance(initial.joe,still.joe)>.3,'Joe must visibly walk instead of changing only his weapon pose');
 const escape=structuredClone(initial);
 // Each fixture carries a searched ordinary-input escape: a short side step
 // past Joe's body, then the authored Range B dry route.
 const goals=fixture.escape;
 let goal=0;const escapeInputs=[];
 for(let n=0;n<1800&&goal<goals.length&&escape.mode==='playing';n++){
  const target=goals[goal],gap=distance(escape.player,target);
  if(gap<.08){goal++;continue;}
  const dx=(target.x-escape.player.x)/gap,dy=(target.y-escape.player.y)/gap,yaw=escape.player.yaw;
  const input={forward:dx*Math.sin(yaw)+dy*Math.cos(yaw),strafe:dx*Math.cos(yaw)-dy*Math.sin(yaw),crouch:fixture.row.stance==='crouch',sprint:fixture.row.stance==='sprint'};
  checkedStep(escape,input);escapeInputs.push(input);
 }
 assert.equal(goal,goals.length,'The physical dry route must remain available around Joe');
 assert.equal(escape.mode,'playing');assert.equal(escape.waterHits,initial.waterHits);
 if(fixture.stage==='turn-obstructed')assert(usedLongTurn,'A blocked shortest turn must use the clear rotation');
 results.push({stage:fixture.stage||'original',phase:fixture.row.phase,stance:fixture.row.stance,planned,firstStep,attack,usedLongTurn,standingSeconds:still.elapsed-initial.elapsed,escapeSeconds:escape.elapsed-initial.elapsed});
 if(!tapes.length){tapes.push({name:'stationary',initial,inputs,final:still},{name:'escape',initial,inputs:escapeInputs,final:escape});}
 if(fixture.stage==='turn-obstructed'&&!tapes.some(t=>t.name==='long-turn'))tapes.push({name:'long-turn',initial,inputs,final:still});
 if(fixture!==fixtures[0]&&!tapes.some(t=>t.name==='second-stationary'))tapes.push({name:'second-stationary',initial,inputs,final:still});
}
checks.push('Two Range B wall-blocked strike states (walk and sprint) produce a bounded physical reposition and a real blade-contact defeat for a stationary player');
checks.push('Both states have an ordinary-input dry escape at their original stance, with no additional water hit, solid overlap or weapon/scenery intersection');

// Former pocket (owner decision, Nov 28): with the scythe carry and turn rules unchanged, the
// range island stood where the carried blade could not turn past it, so a still player at this
// connector spot was guarded forever. The island now sits 0.3 m west (under-green-layout.js); the
// guard must time out into the reachable-stance search, find a stance, and catch the still player.
const held=structuredClone(pocket.final);let searchFrames=0,guardFrames=0,heldPlanned=false;
for(let n=0;n<1800&&held.mode==='playing';n++){checkedStep(held);if(held.joe.phase==='guard')guardFrames++;if(held.joe.coverHold?.search)searchFrames++;heldPlanned||=!!held.joe.attackReposition;}
assert.equal(held.mode,'caught','A still player at the former Range B pocket is no longer permanently safe');assert(trimmerContact(held.joe,held.player));assert(heldPlanned,'Capture follows a reposition');
const pocketEscape=structuredClone(pocket.final);let pocketGoal=0;
for(let n=0;n<1800&&pocketGoal<pocket.escape.length&&pocketEscape.mode==='playing';n++){const target=pocket.escape[pocketGoal],gap=distance(pocketEscape.player,target);if(gap<.08){pocketGoal++;continue;}const dx=(target.x-pocketEscape.player.x)/gap,dy=(target.y-pocketEscape.player.y)/gap,yaw=pocketEscape.player.yaw;checkedStep(pocketEscape,{forward:dx*Math.sin(yaw)+dy*Math.cos(yaw),strafe:dx*Math.cos(yaw)-dy*Math.sin(yaw),crouch:pocket.row.stance==='crouch',sprint:pocket.row.stance==='sprint'});}
assert.equal(pocketGoal,pocket.escape.length);assert.equal(pocketEscape.mode,'playing');
results.push({stage:'former-pocket',pocket:false,phase:pocket.row.phase,stance:pocket.row.stance,searchSeconds:searchFrames/60,guardSeconds:guardFrames/60,caughtAfter:held.elapsed-pocket.final.elapsed});
checks.push('The former Range B connector pocket now ends: the guard searches, finds a reachable stance and the still player is caught; the dry escape stays open');
// The two other still-player spots in the connector (owner: no permanently safe spot) were
// unreachable while the landing was 3.25 m deep; it is now 4.55 m (under-green-layout.js).
for(const spot of spots){
 const still=structuredClone(spot.final);let planned=false;
 for(let n=0;n<2400&&still.mode==='playing';n++){checkedStep(still);planned||=!!still.joe.attackReposition;}
 assert.equal(still.mode,'caught',`Still player at ${spot.where} must be caught`);assert(trimmerContact(still.joe,still.player));
 results.push({stage:'connector-spot',where:spot.where,stance:spot.row.stance,planned,caughtAfter:still.elapsed-spot.final.elapsed});
}
checks.push('Both remaining connector spots (16.25, 28.38) and (14.88, 28.00): a still player is caught by blade contact');

const r=structuredClone(fixtures[0].final);
for(let i=0;i<300&&!r.joe.attackReposition;i++)checkedStep(r);
assert(r.joe.attackReposition);
const paused=structuredClone(r);paused.mode='paused';const before=structuredClone(paused);for(let i=0;i<120;i++)step(paused);assert.deepEqual(paused,before);
const hidden=[{x:0,y:5},{x:-24,y:37}].map(position=>{
 const run=structuredClone(r);Object.assign(run.player,position);
 for(let i=0;i<30;i++)checkedStep(run);
 assert(!run.joe.seen&&!run.joe.attackReposition);return run;
});
const decisions=({closingRate,previousGap,...joe})=>joe;
assert.deepEqual(decisions(hidden[0].joe),decisions(hidden[1].joe),'Hidden player locations must not steer repositioning');
checks.push('Pause freezes the step; loss of sight cancels the local plan and two hidden player locations yield identical enemy decisions');
fs.writeFileSync(out+'/reposition.json',JSON.stringify({passed:true,checks,results,limits:['Two retained standard-pressure fixtures plus one documented pocket, not a complete map/pressure audit.','In the Range B connector pocket a still player is guarded, not caught (scythe geometry limit).','The escape pilot uses authored waypoints and complete knowledge, not human cue recognition.']},null,2));
fs.writeFileSync(out+'/reposition-tapes.json',JSON.stringify(tapes));
console.log(JSON.stringify({passed:true,checks,results},null,2));
